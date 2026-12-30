#!/usr/bin/env node
// Posts a file from scripts/x-post/posts to X. See scripts/x-post/README.md.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import {
  MAX_CHARS, approvalState, countChars, estimateCost, fingerprint, listSlugs, loadPost, resolveImage, validatePost,
} from './lib/content.mjs';
import { blockReason, readLedger, writeLedger } from './lib/ledger.mjs';
import { checkAuthSetup, chooseAuth, createClient, loadEnv, redact } from './lib/x-client.mjs';

const USAGE = `Usage: node scripts/x-post/post-to-x.mjs (--post <name> | --next) [action]

  --dry-run   show the exact payload and send nothing (default)
  --approve   record your approval of the current text and images
  --live      send an approved post
  --claim     reserve a post for this workflow run (used by GitHub Actions)`;

/** Builds the body for POST /2/tweets. */
export function buildPayload(tweet, mediaIds, replyTo) {
  return {
    text: tweet.text,
    ...(mediaIds.length && { media: { media_ids: mediaIds } }),
    ...(replyTo && { reply: { in_reply_to_tweet_id: replyTo } }),
  };
}

function printPreview(post, env) {
  console.log(`Post:      ${post.slug}\nAccount:   @${post.handle}\nApproval:  ${approvalState(post)}`);
  console.log(`Sign-in:   ${chooseAuth(env) ?? 'no credentials set'}`);
  post.tweets.forEach((tweet, index) => {
    const images = tweet.images ?? [];
    console.log(`\n--- Tweet ${index + 1} of ${post.tweets.length}${index ? ' (reply)' : ''}: ${countChars(tweet.text)}/${MAX_CHARS} characters, ${images.length} image(s)`);
    console.log(tweet.text);
    for (const image of images) console.log(`  [image] ${image.path}\n          alt: ${image.alt ?? '(none)'}`);
    const payload = buildPayload(tweet, images.map((_, i) => `<image ${i + 1} id>`), index ? `<tweet ${index} id>` : null);
    console.log(`  POST /2/tweets ${JSON.stringify(payload)}`);
  });
  console.log(`\nEstimated X API charge: about $${estimateCost(post).toFixed(2)} (X lists no price for image uploads)`);
}

/** Sends the tweets not yet sent. `save` stores the ledger entry before and after every create. */
export async function publish(post, client, entry, save) {
  const username = await client.username();
  if (username.toLowerCase() !== post.handle.toLowerCase()) {
    throw new Error(`These credentials belong to @${username}, but the post is for @${post.handle}.`);
  }
  for (let index = entry.tweets.length; index < post.tweets.length; index += 1) {
    const tweet = post.tweets[index];
    const mediaIds = [];
    for (const image of tweet.images ?? []) mediaIds.push(await client.uploadImage(resolveImage(image.path), image.alt));
    entry.status = 'sending';
    save();
    try {
      entry.tweets.push(await client.createTweet(buildPayload(tweet, mediaIds, entry.tweets.at(-1))));
    } catch (error) {
      entry.status = error.refused ? 'partial' : 'uncertain';
      save();
      throw error;
    }
    entry.status = index + 1 === post.tweets.length ? 'posted' : 'partial';
    if (index === 0) entry.url = `https://x.com/${post.handle}/status/${entry.tweets[0]}`;
    if (entry.status === 'posted') entry.postedAt = new Date().toISOString();
    save();
  }
}

function findNext(ledger, claimId) {
  for (const slug of listSlugs()) {
    const post = loadPost(slug);
    const reason = validatePost(post)[0] ?? blockReason(post, ledger, { claimId });
    if (!reason) return post;
    console.log(`Skipping ${slug}: ${reason}`);
  }
  return null;
}

const setOutput = (name, value) => {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
};

async function main() {
  const { values: args } = parseArgs({
    options: {
      post: { type: 'string' }, next: { type: 'boolean' }, 'dry-run': { type: 'boolean' },
      live: { type: 'boolean' }, approve: { type: 'boolean' }, claim: { type: 'boolean' }, help: { type: 'boolean' },
    },
  });
  if (args.help) return console.log(USAGE);
  if (Boolean(args.post) === Boolean(args.next)) throw new Error(USAGE);
  if (['dry-run', 'live', 'approve', 'claim'].filter((name) => args[name]).length > 1) throw new Error('Choose one action.');
  if (args.next && args.approve) throw new Error('Approve one named post at a time with --post.');

  const env = loadEnv();
  const ledger = readLedger();
  const claimId = process.env.GITHUB_RUN_ID ?? null;
  const post = args.next ? findNext(ledger, claimId) : loadPost(args.post);
  if (!post) return console.log('Nothing is approved and waiting to be sent.');

  const problems = validatePost(post);
  if (problems.length) throw new Error(`${post.slug} is not ready:\n- ${problems.join('\n- ')}`);

  if (args.approve) {
    printPreview(post, env);
    const saved = JSON.parse(readFileSync(post.file, 'utf8'));
    saved.approval = { sha256: fingerprint(post), at: new Date().toISOString() };
    writeFileSync(post.file, `${JSON.stringify(saved, null, 2)}\n`);
    return console.log('\nApproved. Any change to the text or images cancels this approval.');
  }
  if (!args.live && !args.claim) {
    printPreview(post, env);
    const reason = blockReason(post, ledger, { claimId });
    return console.log(`\nDry run only: nothing was sent. ${reason ? `A live run would stop: ${reason}.` : 'This post is ready to send.'}`);
  }

  const reason = blockReason(post, ledger, { claimId });
  if (reason) throw new Error(`Not sending ${post.slug}: ${reason}.`);
  checkAuthSetup(env);
  const entry = { ...ledger[post.slug], sha256: post.approval.sha256, tweets: [...(ledger[post.slug]?.tweets ?? [])] };
  ledger[post.slug] = entry;
  const save = () => writeLedger(ledger);

  entry.status = 'claimed';
  entry.claimId = claimId;
  save();
  if (args.claim) {
    setOutput('post', post.slug);
    return console.log(`Reserved ${post.slug} for this run.`);
  }

  try {
    await publish(post, await createClient(env), entry, save);
  } catch (error) {
    // Still "claimed" means no create request was made, so the post can go back in the queue.
    if (entry.status === 'claimed') {
      if (entry.tweets.length) entry.status = 'partial';
      else delete ledger[post.slug];
    } else if (entry.status === 'partial' && entry.tweets.length === 0) {
      delete ledger[post.slug];
    }
    save();
    throw new Error(redact(error.message, env));
  }
  console.log(`Posted: ${entry.url}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
