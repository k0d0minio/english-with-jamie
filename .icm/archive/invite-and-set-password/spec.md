# Spec: Invite a student and set passwords from the accounts page

- ticket: .icm/intake/triage/invite-and-set-password.md
- touches: src/actions/accounts.ts, src/app/teach/accounts/page.tsx, src/app/teach/accounts/new-account-form.tsx, src/app/teach/accounts/set-password-button.tsx, src/lib/password.ts
- complexity: standard

## Problem

Sign-in failed in the lesson of 2026-11-26. The admin and the student have no password, so
the magic link is their only way in. To make an account, the teacher must type a password
and give it to the student by hand. Jamie said in chat on 2026-12-03: "the sign in was not
working last meeting so i need to be able to login as an admin and invite a new student
without any hassle".

## Proposed change

1. **Invite in one step.** The "New account" card on `/teach/accounts` becomes "Invite a
   student". It asks for a name and an email. The role is student by default; a teacher
   role stays available in a small select. The server makes the password. After the
   invite, the card shows the invite message one time, with the copy button:

   > Hi <name>, your account for English with Jamie is ready.
   > Sign in at <site URL>/login
   > Email: <email>
   > Password: <password>

   A check box "Also email a sign-in link" (off by default) asks Neon Auth to send a magic
   link to the new address.
2. **Set a password.** Each row in the accounts table gets a "Set password" button. The
   server makes a new password for that account (better-auth admin `setUserPassword`) and
   shows it one time with the copy button. This also works on the teacher's own row: Jamie
   signs in one time with a magic link, sets a password, and then signs in with email and
   password.
3. **The password.** Four short words from a fixed list and two digits, joined with
   hyphens (example shape: `maple-river-stone-cloud-42`). It comes from the crypto random
   source, about 50 bits or more. It is easy to read aloud and to type.
4. Only a teacher can call the two actions. The server never logs a password and never
   stores it outside Neon Auth. The page does not keep it after a reload.

## Acceptance criteria

- [ ] On `/teach/accounts`, the invite form has Name and Email fields and no Password field.
- [ ] An invite makes a student account, and the card shows the invite message with the site URL, the email and the password, with a working copy button.
- [ ] After a reload, the password is not on the page.
- [ ] The new student signs in at `/login` with the email and the password from the message.
- [ ] Each account row has "Set password". It shows a new password one time, with a copy button.
- [ ] After "Set password" on the teacher's own row, the teacher signs in with email and that password.
- [ ] An email that already has an account gives a clear error, and no account is changed.
- [ ] The magic-link form on `/login` still works.
- [ ] A student cannot call either action (the server checks the teacher role).

## Out of scope

- A branded email sender, or an invite email that contains the password.
- A page where a user changes their own password.
- Deleting or banning accounts.
- Changes to the Neon Auth settings (sign-up stays off).

## Open questions

- The "Also email a sign-in link" box uses Neon's shared sender. That email can arrive late
  or in spam; the copied message is the main path. There is no test inbox, so this box is
  checked only up to the request.
- The Vercel preview host is not a Neon Auth trusted origin, so the magic link cannot be
  tried there. Invite and Set password can.
