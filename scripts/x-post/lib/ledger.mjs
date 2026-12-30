// posted.json: what was sent, so nothing is sent twice.
//
// status  claimed    a run reserved the post and has not finished
//         sending    a create request was in flight
//         partial    some tweets are live and the next one was refused; safe to resume
//         uncertain  X may or may not have created the tweet; a person must check
//         posted     every tweet is live
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, approvalState } from './content.mjs';

export const LEDGER_FILE = path.join(ROOT, 'scripts/x-post/posted.json');

export const readLedger = (file = LEDGER_FILE) =>
  existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};

export const writeLedger = (ledger, file = LEDGER_FILE) =>
  writeFileSync(file, `${JSON.stringify(ledger, null, 2)}\n`);

/** Returns why this post must not be sent now, or null when it may be. */
export function blockReason(post, ledger, { now = new Date(), claimId = null } = {}) {
  const approval = approvalState(post);
  if (approval !== 'approved') return approval;
  if (post.notBefore && now < new Date(post.notBefore)) return `scheduled for ${post.notBefore}`;
  const entry = ledger[post.slug];
  if (!entry) return null;
  if (entry.status === 'posted') return 'already posted';
  if (entry.sha256 !== post.approval.sha256) return 'changed after part of it was sent';
  if (entry.status === 'partial') return null;
  if (entry.status === 'claimed' && claimId && entry.claimId === claimId) return null;
  return `an earlier run left it "${entry.status}"; check the X profile, then fix posted.json`;
}
