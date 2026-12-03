# Handoff invite-and-set-password

## Next action

The operator tests on the preview (or on production after the merge), ticks **Ready to
merge** on https://github.com/k0d0minio/english-with-jamie/pull/12, then says
`release triage/invite-and-set-password`.

Preview: https://english-with-jamie-git-claude-login-and-invite-cca57b-kodominio.vercel.app/teach/accounts
(behind Vercel sign-in).

## Decisions

- 2026-12-03, Jamie in chat: "the sign in was not working last meeting so i need to be able
  to login as an admin and invite a new student without any hassle".
- 2026-12-03, Jamie in chat, on the lane: "Spine, spec first". Spec approved ticked.

## What changed

- `src/actions/accounts.ts`: `inviteAccount` (replaces `createAccount`) and
  `setAccountPassword`. Both call `requireRole("teacher")` first.
- `src/lib/password.ts` + `src/lib/wordlist.ts`: four words from the EFF short word list
  (1,295 words, CC BY 3.0 US) and two digits, from `crypto.randomInt`. About 48 bits, a
  little under the "about 50" in the spec. Neon Auth limits the rate of sign-in tries.
- `src/app/teach/accounts/`: the invite form (no password field), "Set password" on each
  row (asks to confirm first), and `sign-in-message.tsx` with the copy button.
- `setAccountPassword` reads `neon_auth.account` after the call. If Neon Auth saved no
  password (older Better Auth versions do nothing for a user without a password account),
  the page shows an error and no message. Better Auth 1.7.29 makes the account.
- The two files `sign-in-message.tsx` and `wordlist.ts` are not in the spec's `touches:`.

## Acceptance criteria

- Invite form has Name and Email and no Password: met (code).
- Invite makes a student and shows the message with copy: met in code, not run.
- Password not on the page after a reload: met (it is only in the action's reply).
- New student signs in with the copied password: not verified.
- "Set password" on each row, shown one time with copy: met in code, not run.
- Teacher signs in after Set password on own row: not verified.
- Existing email gives a clear error, no change: met in code (Neon Auth refuses the create).
- Magic-link form on `/login` stays: met (not changed).
- A student cannot call either action: met (`requireRole("teacher")`).

## Not verified

- Nothing ran against Neon Auth: the preview is behind Vercel sign-in and the agent does
  not sign in with a password. CI (lint, typecheck, Vercel build) is green.
- "Also email a sign-in link": no test inbox. It cannot work on the preview, because the
  preview host is not a Neon Auth trusted origin.

## How to test

Sign in, open Accounts, and click Set password on your own row: copy the password, sign
out, and sign in with your email and that password. Then invite a test student with a name
and an email, and sign in as that student in a private window with the copied message.

## Blockers

- Ready to merge is not ticked.

## Do not touch

- none
