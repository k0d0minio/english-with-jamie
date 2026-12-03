# Invite a student and set passwords from the accounts page

- complexity: standard
- lane: spine

## Problem

Sign-in failed in the lesson of 2026-11-26. The admin and the student have no password
(no credential account in `neon_auth`), so the magic link is their only way in, and it
depends on an email that arrives in time. To make a new account, the teacher must type a
password, and the site sends no email. Jamie said in chat on 2026-12-03: "the sign in was
not working last meeting so i need to be able to login as an admin and invite a new
student without any hassle".

## Acceptance criteria

- [ ] On `/teach/accounts`, the teacher invites a student with a name and an email only.
- [ ] After the invite, the page shows one time a message to copy: the site address, the email and a password.
- [ ] The teacher can set a new password for each account in the list, the teacher's own account too.
- [ ] The magic-link form on `/login` stays.
