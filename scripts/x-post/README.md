# Posting to X

Sends posts from `posts/*.json` to X through the official API v2. It needs Node 22 or newer and no packages. The site build does not include this folder.

## Commands

| Goal | Command |
| --- | --- |
| Preview, send nothing | `node scripts/x-post/post-to-x.mjs --post flow-by-avid-care --dry-run` |
| Approve the current text and images | `node scripts/x-post/post-to-x.mjs --post flow-by-avid-care --approve` |
| Send an approved post | `node scripts/x-post/post-to-x.mjs --post flow-by-avid-care --live` |
| Run the tests | `node --test scripts/x-post/x-post.test.mjs` |

Without `--live`, nothing is sent.

## Approval

`--approve` stores a fingerprint of the text, alt text and image files in the post file. The script and the scheduled workflow both refuse a post that has no approval, or that changed after it. Commit the post file after approving it so that the workflow sees the approval.

## Adding a post

Add `posts/<name>.json`. `flow-by-avid-care.json` is a working example.

- `handle`: the account it must go to. The script checks this against the credentials before sending.
- `tweets`: the first is the post, the rest are replies in order. Each has `text` and up to 4 `images` (`path` from the repo root, and `alt`).
- `notBefore`: optional date and time, such as `2027-01-12T14:00:00Z`.

Limits are 280 characters per tweet by X's counting (a link is 23, an emoji is 2) and 5 MB per image. Write links with `https://`.

## Credentials

Set one group in `.env.local` (Git ignores it), and the same names as GitHub Actions secrets for the workflow.

**OAuth 2.0.** X requires this for newly created apps.

1. In the [X Developer Console](https://console.x.com), create an app with read and write permission and the callback URL `http://127.0.0.1:8739/callback`. Buy credits.
2. Put `X_CLIENT_ID` and `X_CLIENT_SECRET` in `.env.local`.
3. Run `node scripts/x-post/authorize.mjs` and open the link it prints, signed in as the posting account. The refresh token is saved in `.env.x.local`.

X replaces the refresh token each time it is used, so use it in one place only: this computer or GitHub Actions. For Actions, copy it to the `X_REFRESH_TOKEN` secret and delete `.env.x.local`. Also add an `X_SECRETS_PAT` secret: a fine-grained GitHub token for this repository only, with "Secrets: read and write". The workflow uses it to store each replacement token. If a token is lost, run step 3 again.

**OAuth 1.0a.** Only for an older app that still has it enabled. Set `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN` and `X_ACCESS_TOKEN_SECRET`. X [retires it on 31 March 2027](https://docs.x.com/fundamentals/authentication/guides/v2-authentication-mapping).

## Cost

X charges prepaid credits: $0.015 per post, or $0.20 when it contains a link ([pricing](https://docs.x.com/x-api/getting-started/pricing), read 2026-12-31). The dry run prints an estimate.

## The scheduled workflow

`.github/workflows/x-auto-post.yml` runs on Tuesdays at 14:00 UTC once it is on `main`. It sends the first approved, unsent post by file name, at most one per run, and does nothing when none is waiting. To run it by hand, open Actions, "X Auto Post", "Run workflow". The mode is `dry-run` unless you change it.

Each live run commits `posted.json` to `main` twice, so the hosts that deploy `main` will redeploy the same site. The run fails if a branch rule blocks that push. GitHub also pauses schedules in public repositories after 60 days without activity.

## When a run stops partway

`posted.json` records every tweet as it goes out.

- `partial`: X refused a tweet. Fix the cause and run again; it continues from there.
- `claimed`, `sending` or `uncertain`: X may or may not have received the tweet, so the script will not retry. Look at the profile. If the tweet is there, add its id to `tweets`. Then set `status` to `partial` to continue, or `posted` if the thread is complete.
