#!/usr/bin/env node
// One-time OAuth 2.0 sign-in (Authorization Code with PKCE). Saves the refresh
// token to .env.x.local, which Git ignores. It never prints the token.
import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { loadEnv, redact, requestToken, saveRefreshToken } from './lib/x-client.mjs';

const REDIRECT = 'http://127.0.0.1:8739/callback';
const SCOPES = 'tweet.read tweet.write users.read media offline.access';
const env = loadEnv();
if (!env.X_CLIENT_ID) {
  console.error('Set X_CLIENT_ID (and X_CLIENT_SECRET for a confidential app) in .env.local first.');
  process.exit(1);
}

const verifier = randomBytes(48).toString('base64url');
const state = randomBytes(24).toString('base64url');
const query = new URLSearchParams({
  response_type: 'code', client_id: env.X_CLIENT_ID, redirect_uri: REDIRECT, scope: SCOPES, state,
  code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
});

const server = createServer(async (request, response) => {
  const url = new URL(request.url, REDIRECT);
  if (url.pathname !== '/callback') return response.writeHead(404).end();
  const finish = (status, message) => {
    response.writeHead(status, { 'Content-Type': 'text/plain', Connection: 'close' }).end(message);
    console.log(message);
    process.exitCode = status === 200 ? 0 : 1;
    server.close();
  };
  if (url.searchParams.get('state') !== state) return response.writeHead(400).end('Unexpected sign-in response.');
  if (!url.searchParams.get('code')) return finish(400, 'X did not grant access. Nothing was saved.');
  try {
    const tokens = await requestToken({
      grant_type: 'authorization_code', code: url.searchParams.get('code'), redirect_uri: REDIRECT, code_verifier: verifier,
    }, env);
    if (!tokens.refresh_token) throw new Error('X returned no refresh token.');
    saveRefreshToken(tokens.refresh_token, env);
    return finish(200, 'Signed in. The refresh token is saved in .env.x.local. You can close this tab.');
  } catch (error) {
    return finish(400, redact(error.message, env));
  }
});
server.listen(8739, '127.0.0.1', () => {
  console.log(`Sign in to X as the posting account, then open:\n\nhttps://x.com/i/oauth2/authorize?${query}\n`);
});
