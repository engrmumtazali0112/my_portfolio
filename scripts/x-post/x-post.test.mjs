// Run with: node --test scripts/x-post/x-post.test.mjs
// Every X response here is faked, so no test can reach X.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approvalState, countChars, estimateCost, fingerprint, listSlugs, loadPost, validatePost } from './lib/content.mjs';
import { blockReason } from './lib/ledger.mjs';
import { XApiError, chooseAuth, createClient, oauth1Header, redact } from './lib/x-client.mjs';
import { publish } from './post-to-x.mjs';

const OAUTH1 = { X_API_KEY: 'key', X_API_SECRET: 'secret', X_ACCESS_TOKEN: 'token', X_ACCESS_TOKEN_SECRET: 'token-secret' };
const samplePost = () => ({ slug: 'sample', handle: 'someone', tweets: [{ text: 'one' }, { text: 'two' }, { text: 'three' }] });
const approve = (post) => ({ ...post, approval: { sha256: fingerprint(post) } });
const fakeClient = (overrides = {}) => {
  const sent = [];
  return {
    sent,
    username: async () => 'Someone',
    uploadImage: async () => 'media-1',
    createTweet: async (payload) => { sent.push(payload); return `id-${sent.length}`; },
    ...overrides,
  };
};
const reply = (status, body) => new Response(JSON.stringify(body), { status });

test('characters are counted by the rules X publishes', () => {
  assert.equal(countChars('https://example.com/a/very/long/path?with=query'), 23);
  assert.equal(countChars('(https://example.com).'), 26);
  assert.equal(countChars('👨‍👩‍👧‍👦'), 2);
  assert.equal(countChars('🙋🏽'), 2);
  assert.equal(countChars('cafe\u0301'), 4);
  assert.equal(countChars('日本'), 4);
  assert.equal(countChars('a — b – “c”'), 11);
});

test('every post file in the repo is valid', () => {
  for (const slug of listSlugs()) assert.deepEqual(validatePost(loadPost(slug)), [], slug);
});

test('validation catches long text, too many images and bad paths', () => {
  const problems = validatePost({
    handle: 'someone',
    tweets: [
      { text: 'x'.repeat(281) },
      { text: 'ok', images: Array(5).fill({ path: 'missing.png' }) },
      { text: 'ok', images: [{ path: '../outside.png' }] },
    ],
  }).join('\n');
  assert.match(problems, /281 characters/);
  assert.match(problems, /5 images/);
  assert.match(problems, /not found/);
  assert.match(problems, /outside the repository/);
});

test('post names cannot escape the posts folder', () => {
  assert.throws(() => loadPost('../package'));
});

test('a post with a link costs more', () => {
  assert.ok(estimateCost({ tweets: [{ text: 'https://a.co' }] }) > estimateCost({ tweets: [{ text: 'a' }] }));
});

test('nothing is sent without approval of the current content', () => {
  const post = samplePost();
  assert.equal(blockReason(post, {}), 'not approved');
  const approved = approve(post);
  assert.equal(blockReason(approved, {}), null);
  const edited = { ...approved, tweets: [{ text: 'edited' }] };
  assert.equal(approvalState(edited), 'changed since approval');
  assert.equal(blockReason(edited, {}), 'changed since approval');
});

test('the ledger stops repeats and unclear runs, and lets a partial thread resume', () => {
  const post = approve(samplePost());
  const entry = (status, extra) => ({ sample: { status, sha256: post.approval.sha256, tweets: [], ...extra } });
  assert.equal(blockReason(post, entry('posted')), 'already posted');
  assert.equal(blockReason(post, entry('partial')), null);
  for (const status of ['claimed', 'sending', 'uncertain']) assert.match(blockReason(post, entry(status)), /check the X profile/);
  assert.equal(blockReason(post, entry('claimed', { claimId: '7' }), { claimId: '7' }), null);
  assert.ok(blockReason(post, entry('claimed', { claimId: '7' }), { claimId: '8' }));
  assert.ok(blockReason(post, entry('claimed', { claimId: null }), { claimId: null }));
  assert.match(blockReason(post, entry('partial', { sha256: 'old' })), /changed after/);
});

test('notBefore holds a post back', () => {
  const post = { ...approve(samplePost()), notBefore: '2030-01-01T00:00:00Z' };
  assert.match(blockReason(post, {}, { now: new Date('2029-12-31') }), /scheduled/);
  assert.equal(blockReason(post, {}, { now: new Date('2030-01-02') }), null);
});

test('a thread is chained and recorded', async () => {
  const client = fakeClient();
  const entry = { tweets: [] };
  await publish(samplePost(), client, entry, () => {});
  assert.deepEqual(client.sent.map((payload) => payload.reply?.in_reply_to_tweet_id), [undefined, 'id-1', 'id-2']);
  assert.equal(entry.status, 'posted');
  assert.equal(entry.url, 'https://x.com/someone/status/id-1');
});

test('a resumed thread skips what is already live', async () => {
  const client = fakeClient();
  await publish(samplePost(), client, { tweets: ['old-1', 'old-2'] }, () => {});
  assert.deepEqual(client.sent, [{ text: 'three', reply: { in_reply_to_tweet_id: 'old-2' } }]);
});

test('a refusal can be retried but a lost answer cannot', async () => {
  for (const [status, expected] of [[403, 'partial'], [503, 'uncertain'], [null, 'uncertain']]) {
    const entry = { tweets: [] };
    const client = fakeClient({ createTweet: async () => { throw new XApiError('failed', { status }); } });
    await assert.rejects(publish(samplePost(), client, entry, () => {}));
    assert.equal(entry.status, expected);
  }
});

test('the wrong account stops the run before anything is sent', async () => {
  const client = fakeClient({ username: async () => 'other' });
  await assert.rejects(publish(samplePost(), client, { tweets: [] }, () => {}), /belong to @other/);
  assert.equal(client.sent.length, 0);
});

test('OAuth 1.0a signing matches the worked example in the X documentation', () => {
  const header = oauth1Header(
    'POST',
    `https://api.x.com/1.1/statuses/update.json?include_entities=true&status=${encodeURIComponent('Hello Ladies + Gentlemen, a signed OAuth request!')}`,
    {
      X_API_KEY: 'xvz1evFS4wEEPTGEFPHBog',
      X_API_SECRET: 'kAcSOqF21Fu85e7zjz7ZN2U4ZRhfV3WpwPAoE3Z7kBw',
      X_ACCESS_TOKEN: '370773112-GmHxMAgYyLbNEtIKZeRNFsMKPR9EyMZeS9weJAEb',
      X_ACCESS_TOKEN_SECRET: 'LswwdoUaIvS8ltyTt5jkRh4J50vUPVVHtR2YPi5kE',
    },
    { nonce: 'kYjzVBB8Y0ZFabxSWbWovY3uYSQ2pTgmZeNu2VS4cg', timestamp: 1318622958 },
  );
  assert.match(header, /oauth_signature="Ls93hJiZbQ3akF3HF3x1Bz8%2FzU4%3D"/);
});

test('OAuth 2.0 saves the replacement token before calling the API', async () => {
  const events = [];
  const fetchImpl = async (url, options) => {
    events.push(new URL(url).pathname);
    if (url.endsWith('/oauth2/token')) return reply(200, { access_token: 'access', refresh_token: 'new-refresh' });
    assert.equal(options.headers.Authorization, 'Bearer access');
    return reply(200, { data: { username: 'someone' } });
  };
  const client = await createClient({ X_CLIENT_ID: 'id', X_REFRESH_TOKEN: 'old' }, { fetchImpl, saveToken: (token) => events.push(token) });
  assert.equal(await client.username(), 'someone');
  assert.deepEqual(events, ['/2/oauth2/token', 'new-refresh', '/2/users/me']);
});

test('credentials are chosen by what is set and hidden from output', () => {
  assert.equal(chooseAuth({}), null);
  assert.equal(chooseAuth(OAUTH1), 'oauth1');
  assert.equal(chooseAuth({ ...OAUTH1, X_CLIENT_ID: 'id', X_REFRESH_TOKEN: 'r' }), 'oauth2');
  assert.equal(redact('failed with token-secret', { X_ACCESS_TOKEN_SECRET: 'token-secret' }), 'failed with [hidden]');
});
