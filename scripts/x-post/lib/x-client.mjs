// Credentials and calls for the official X API v2.
import { execFileSync } from 'node:child_process';
import { createHmac, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';
import { ROOT } from './content.mjs';

export const API = 'https://api.x.com';
export const TOKEN_FILE = path.join(ROOT, '.env.x.local');
const OAUTH1_NAMES = ['X_API_KEY', 'X_API_SECRET', 'X_ACCESS_TOKEN', 'X_ACCESS_TOKEN_SECRET'];
const OAUTH2_NAMES = ['X_CLIENT_ID', 'X_REFRESH_TOKEN'];
const SECRET_NAMES = [...OAUTH1_NAMES, ...OAUTH2_NAMES, 'X_CLIENT_SECRET', 'X_SECRETS_PAT'];

/** Shell variables win, then .env.x.local, .env.local and .env. Only X_* names are read. */
export function loadEnv() {
  const env = {};
  for (const name of ['.env', '.env.local', '.env.x.local']) {
    const file = path.join(ROOT, name);
    if (existsSync(file)) Object.assign(env, parseEnv(readFileSync(file, 'utf8')));
  }
  for (const [name, value] of Object.entries(process.env)) if (value) env[name] = value;
  return Object.fromEntries(Object.entries(env).filter(([name, value]) => name.startsWith('X_') && value));
}

export function chooseAuth(env) {
  if (OAUTH2_NAMES.every((name) => env[name])) return 'oauth2';
  if (OAUTH1_NAMES.every((name) => env[name])) return 'oauth1';
  return null;
}

export const missingCredentials = () =>
  `No complete set of X credentials. Set ${OAUTH2_NAMES.join(' and ')} (OAuth 2.0), or ${OAUTH1_NAMES.join(', ')} (OAuth 1.0a).`;

/** Removes every credential value from text that may be printed. */
export function redact(text, env) {
  return SECRET_NAMES.reduce(
    (result, name) => (env[name] ? result.split(env[name]).join('[hidden]') : result),
    String(text),
  );
}

const encode = (value) =>
  encodeURIComponent(value).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);

/** OAuth 1.0a header (HMAC-SHA1). JSON bodies are not part of the signature. */
export function oauth1Header(method, url, env, { nonce, timestamp } = {}) {
  const target = new URL(url);
  const oauth = {
    oauth_consumer_key: env.X_API_KEY,
    oauth_nonce: nonce ?? randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(timestamp ?? Math.floor(Date.now() / 1000)),
    oauth_token: env.X_ACCESS_TOKEN,
    oauth_version: '1.0',
  };
  const params = [...Object.entries(oauth), ...target.searchParams]
    .map(([key, value]) => `${encode(key)}=${encode(value)}`)
    .sort()
    .join('&');
  const base = [method.toUpperCase(), `${target.origin}${target.pathname}`, params].map(encode).join('&');
  const key = `${encode(env.X_API_SECRET)}&${encode(env.X_ACCESS_TOKEN_SECRET)}`;
  oauth.oauth_signature = createHmac('sha1', key).update(base).digest('base64');
  return `OAuth ${Object.entries(oauth).map(([k, v]) => `${encode(k)}="${encode(v)}"`).join(', ')}`;
}

export class XApiError extends Error {
  constructor(message, { status = null } = {}) {
    super(message);
    this.status = status;
    // A 4xx reply means X refused the request. Anything else may have gone through.
    this.refused = status !== null && status >= 400 && status < 500 && status !== 408;
  }
}

async function send(fetchImpl, label, url, options) {
  let response;
  let text;
  try {
    response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(60_000) });
    text = await response.text();
  } catch (error) {
    throw new XApiError(`${label}: no answer from X (${error.name}).`);
  }
  let body = {};
  try {
    body = JSON.parse(text);
  } catch {
    // Not JSON: the status code below is all there is to report.
  }
  if (!response.ok) {
    const detail = body.detail ?? body.error_description ?? body.errors?.[0]?.message ?? body.title ?? body.error ?? 'no details';
    throw new XApiError(`${label}: X answered ${response.status} (${detail}).`, { status: response.status });
  }
  return body;
}

export function requestToken(params, env, fetchImpl = fetch) {
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
  const body = new URLSearchParams(params);
  if (env.X_CLIENT_SECRET) {
    headers.Authorization = `Basic ${Buffer.from(`${env.X_CLIENT_ID}:${env.X_CLIENT_SECRET}`).toString('base64')}`;
  } else {
    body.set('client_id', env.X_CLIENT_ID);
  }
  return send(fetchImpl, 'Sign-in', `${API}/2/oauth2/token`, { method: 'POST', headers, body });
}

/** X replaces the refresh token on every use, so the new one must be kept before anything else. */
export function saveRefreshToken(token, env) {
  if (process.env.GITHUB_ACTIONS) {
    execFileSync('gh', ['secret', 'set', 'X_REFRESH_TOKEN', '--repo', process.env.GITHUB_REPOSITORY], {
      input: token,
      env: { ...process.env, GH_TOKEN: env.X_SECRETS_PAT },
      stdio: ['pipe', 'ignore', 'pipe'],
    });
    return;
  }
  const lines = existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, 'utf8').split(/\r?\n/) : [];
  const kept = lines.filter((line) => line && !line.startsWith('X_REFRESH_TOKEN='));
  writeFileSync(TOKEN_FILE, `${[...kept, `X_REFRESH_TOKEN=${token}`].join('\n')}\n`, { mode: 0o600 });
}

/** Fails before any token is used when a run could not store the replacement. */
export function checkAuthSetup(env) {
  const auth = chooseAuth(env);
  if (!auth) throw new Error(missingCredentials());
  if (auth === 'oauth2' && process.env.GITHUB_ACTIONS && !env.X_SECRETS_PAT) {
    throw new Error('OAuth 2.0 on GitHub Actions also needs the X_SECRETS_PAT secret. See scripts/x-post/README.md.');
  }
  return auth;
}

export async function createClient(env, { fetchImpl = fetch, saveToken = saveRefreshToken } = {}) {
  const auth = checkAuthSetup(env);
  let bearer = null;
  if (auth === 'oauth2') {
    const tokens = await requestToken({ grant_type: 'refresh_token', refresh_token: env.X_REFRESH_TOKEN }, env, fetchImpl);
    if (tokens.refresh_token) {
      try {
        saveToken(tokens.refresh_token, env);
      } catch {
        throw new Error('X replaced the refresh token but the new one could not be saved. Run authorize.mjs again and update X_REFRESH_TOKEN.');
      }
    }
    bearer = tokens.access_token;
  }
  const call = (label, method, route, body) => {
    const url = `${API}${route}`;
    const headers = { Authorization: bearer ? `Bearer ${bearer}` : oauth1Header(method, url, env) };
    if (body) headers['Content-Type'] = 'application/json';
    return send(fetchImpl, label, url, { method, headers, body: body && JSON.stringify(body) });
  };
  return {
    auth,
    username: async () => (await call('Account check', 'GET', '/2/users/me')).data.username,
    uploadImage: async (file, alt) => {
      const media = readFileSync(file).toString('base64');
      const { data } = await call('Image upload', 'POST', '/2/media/upload', { media, media_category: 'tweet_image' });
      if (alt) await call('Alt text', 'POST', '/2/media/metadata', { id: data.id, metadata: { alt_text: { text: alt } } });
      return data.id;
    },
    createTweet: async (payload) => {
      const id = (await call('Create post', 'POST', '/2/tweets', payload)).data?.id;
      if (!id) throw new XApiError('Create post: X answered without a post id.');
      return id;
    },
  };
}
