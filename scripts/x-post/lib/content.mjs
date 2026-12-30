// Reads, validates and fingerprints post files. No network access here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const POSTS_DIR = path.join(ROOT, 'scripts/x-post/posts');
export const MAX_CHARS = 280;
export const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_ALT_CHARS = 1000;
const IMAGE_TYPES = new Set(['.png', '.jpg', '.jpeg', '.webp']);

// US dollars per request, from https://docs.x.com/x-api/getting-started/pricing
// (read 2026-12-31). The page lists no price for uploading an image.
export const PRICES = { post: 0.015, postWithUrl: 0.2, altText: 0.005, userRead: 0.01 };

const URL_PATTERN = /https?:\/\/[^\s]+/gi;
const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });

export const hasUrl = (text) => text.search(URL_PATTERN) !== -1;

/** Counts characters the way X does: a link is 23, an emoji is 2. Write links with https://. */
export function countChars(text) {
  let total = 0;
  const rest = text.normalize('NFC').replace(URL_PATTERN, (match) => {
    const trailing = match.match(/[.,!?;:)'"\]]+$/)?.[0] ?? '';
    total += 23;
    return trailing;
  });
  for (const { segment } of segmenter.segment(rest)) {
    if (/\p{Emoji_Presentation}|\p{Emoji}\uFE0F/u.test(segment)) {
      total += 2;
      continue;
    }
    for (const char of segment) {
      const code = char.codePointAt(0);
      const single =
        code <= 4351 ||
        (code >= 8192 && code <= 8205) ||
        (code >= 8208 && code <= 8223) ||
        (code >= 8242 && code <= 8247);
      total += single ? 1 : 2;
    }
  }
  return total;
}

export const listSlugs = (dir = POSTS_DIR) =>
  readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => name.slice(0, -5))
    .sort();

export function loadPost(slug, dir = POSTS_DIR) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    throw new Error('Post names use lowercase letters, digits and hyphens only.');
  }
  const file = path.join(dir, `${slug}.json`);
  if (!existsSync(file)) {
    throw new Error(`No post named "${slug}". Available: ${listSlugs(dir).join(', ') || 'none'}`);
  }
  return { slug, file, ...JSON.parse(readFileSync(file, 'utf8')) };
}

export function resolveImage(relativePath) {
  const full = path.resolve(ROOT, relativePath);
  const inside = path.relative(ROOT, full);
  if (inside.startsWith('..') || path.isAbsolute(inside)) {
    throw new Error(`Image is outside the repository: ${relativePath}`);
  }
  return full;
}

/** Returns a list of problems. An empty list means the post is ready. */
export function validatePost(post) {
  const problems = [];
  if (!/^\w{1,15}$/.test(post.handle ?? '')) problems.push('"handle" must be an X username without the @.');
  if (post.notBefore && Number.isNaN(Date.parse(post.notBefore))) problems.push('"notBefore" is not a date.');
  if (!Array.isArray(post.tweets) || post.tweets.length === 0) {
    return [...problems, '"tweets" must list at least one tweet.'];
  }
  post.tweets.forEach((tweet, index) => {
    const label = `Tweet ${index + 1}`;
    if (typeof tweet.text !== 'string' || !tweet.text.trim()) {
      problems.push(`${label} has no text.`);
    } else {
      const count = countChars(tweet.text);
      if (count > MAX_CHARS) problems.push(`${label} is ${count} characters; the limit is ${MAX_CHARS}.`);
    }
    const images = tweet.images ?? [];
    if (images.length > MAX_IMAGES) problems.push(`${label} has ${images.length} images; the limit is ${MAX_IMAGES}.`);
    for (const image of images) {
      try {
        const full = resolveImage(image.path ?? '');
        if (!existsSync(full) || !statSync(full).isFile()) problems.push(`${label}: image not found: ${image.path}`);
        else if (!IMAGE_TYPES.has(path.extname(full).toLowerCase())) problems.push(`${label}: use PNG, JPG or WEBP: ${image.path}`);
        else if (statSync(full).size > MAX_IMAGE_BYTES) problems.push(`${label}: image is over 5 MB: ${image.path}`);
      } catch (error) {
        problems.push(`${label}: ${error.message}`);
      }
      if ((image.alt ?? '').length > MAX_ALT_CHARS) problems.push(`${label}: alt text is over ${MAX_ALT_CHARS} characters.`);
    }
  });
  return problems;
}

/** Fingerprint of everything readers will see, including the image files themselves. */
export function fingerprint(post) {
  const visible = {
    handle: post.handle,
    tweets: post.tweets.map((tweet) => ({
      text: tweet.text,
      images: (tweet.images ?? []).map((image) => ({
        alt: image.alt ?? '',
        sha256: createHash('sha256').update(readFileSync(resolveImage(image.path))).digest('hex'),
      })),
    })),
  };
  return createHash('sha256').update(JSON.stringify(visible)).digest('hex');
}

export function approvalState(post) {
  if (!post.approval?.sha256) return 'not approved';
  return post.approval.sha256 === fingerprint(post) ? 'approved' : 'changed since approval';
}

export function estimateCost(post) {
  return post.tweets.reduce((sum, tweet) => {
    const altTexts = (tweet.images ?? []).filter((image) => image.alt).length;
    return sum + (hasUrl(tweet.text) ? PRICES.postWithUrl : PRICES.post) + altTexts * PRICES.altText;
  }, PRICES.userRead);
}
