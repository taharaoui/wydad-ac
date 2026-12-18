# Historic subscribers (abonnés historiques)

Branch `feature/historic-subscribers`. Off the main site since the core-site cleanup; this branch restores it by reverting `b54d0e5`.

## Purpose

Honour supporters who have held season tickets for decades: their memories and their stories from the stands, on the Fans page (`/fans#historic-members`).

## Current state

- One block on `/fans`, marked "bientôt", with a single sentence, and the entry Fans > Abonnés historiques in the menu.
- No content, data, form or page behind it.

## What is missing

- The content: who the historic subscribers are, their testimonies and photos, gathered with the club.
- Consent for publishing names, photos and stories (law 09-08).
- A way to collect stories (a form, or entries in the admin), and a page or gallery to show them.
- Possibly a table in Supabase if stories are managed in the admin.

## How to run it

```bash
git checkout feature/historic-subscribers
npm install
npm run dev -w apps/web            # http://localhost:3000/fr/fans#historic-members
```

## Dependencies

- `/fans` on `main`, whose block list this block joins. `feature/fans-ultras` edits the same list: the two branches are independent, but whichever merges second needs a small conflict resolution in `src/app/[locale]/fans/page.tsx` and the `fans` messages.
- If subscribers get accounts, it would build on `feature/member-login`. Not needed for a first version.
- Database: no table yet. The menu row is still in `navigation_items`, hidden while `historic_subscribers` lists `/fans#historic-members` in `src/lib/retired-routes.ts`; this branch empties that list.

## To do

- [ ] Gather the first stories and photos with the club, with written consent
- [ ] Decide between a block on `/fans` and a page of its own
- [ ] If stories are managed in the admin: table, RLS, admin resource
- [ ] Remove the "bientôt" badge once there is content
- [ ] Merge into `main` (merge commit)
