# Member login (connexion membre)

Branch `feature/member-login`. Off the main site since the core-site cleanup; this branch restores it by reverting `4e5dd22`.

## Purpose

Supporter accounts: sign in, create an account and a member area with account details and notification choices.

## Current state

- `/profile` is a static mock-up. The "Se connecter" and "Créer un compte" buttons do nothing, and the account details and notification toggles below them are greyed-out placeholders.
- No member authentication exists: no member table, no session and no sign-up flow.
- Links that come back with it: "Connexion" in the header, "Connexion" and "Espace membre" in the side menu, "Espace membre" in the footer. `NEXT_PUBLIC_MEMBER_AREA_URL` can point "Espace membre" elsewhere.
- Admin sign-in (`/admin/login`, `src/lib/admin/auth.ts`, the `/admin` session check in the middleware) is separate and stayed on `main`.

## What is missing

- Authentication: Supabase Auth, already used by the admin, is the natural choice. Supporters must never get admin rights (`admin_users` stays the only source of admin roles).
- A members table with row-level security, sign-up and sign-in pages, password reset, and a session check on the public site.
- Personal data compliance (law 09-08, CNDP declaration), consent and account deletion.
- The member area itself: account details, notification preferences, and links with Gold Membership and the newsletter.

## How to run it

```bash
git checkout feature/member-login
npm install
npm run dev -w apps/web            # http://localhost:3000/fr/profile
```

## Dependencies

- Supabase project (the same one as the CMS and admin).
- The Quiz Wydadi leaderboard waits for supporter accounts (`docs/ECOSYSTEM.md`).
- `/wydad-plus`, an unlinked subscription pricing page with inactive buttons, stays on `main` and would naturally join this work.
- Database: no table yet. The footer's "Espace membre" row is still in `navigation_items`, hidden while `member_login` lists `/profile` in `src/lib/retired-routes.ts`; this branch empties that list.
- Independent of the other feature branches.

## To do

- [ ] Choose the auth provider and design the members table and its RLS
- [ ] Sign-up, sign-in, reset and sign-out pages; session handling on the public site
- [ ] Member area: account details and notification preferences
- [ ] Privacy: consent, data export and deletion, CNDP declaration
- [ ] Decide what to do with `/wydad-plus`
- [ ] Tests for auth flows and RLS
- [ ] Merge into `main` (merge commit)
