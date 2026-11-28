# Other sports

Branch `feature/other-sports`. Off the main site since the core-site cleanup; this branch restores it by reverting `4383999`.

## Purpose

Pages for the club's other sections: swimming (with water polo), handball, boxing, fencing and table tennis.

## Current state

- `/sections/swimming`, `/sections/handball`, `/sections/boxing` and `/sections/fencing` show each section's official Instagram account. The feed is read live, with a local snapshot from 23 Oct 2026 as fallback.
- Highlights retelling official posts; staff for swimming and handball; the swimming archives gallery.
- Water polo and table tennis only have "coming soon" placeholders (`/coming-soon/water-polo`, `/coming-soon/table-tennis`).
- Menu: Teams > Swimming (Swimming, Water polo), Handball, Boxing, Fencing, Table tennis.

## What is missing

- Official accounts or content for water polo and table tennis.
- Each section's approval of its texts, staff and highlights.
- Fixtures, results and rosters: today there is only the Instagram feed and highlights.
- A refreshed snapshot (photos in `public/images/sections/{key}`).
- News labels for these sports: the `news` messages have none, so an article tagged handball would show the raw key.

## How to run it

```bash
git checkout feature/other-sports
npm install
npm run dev -w apps/web            # http://localhost:3000/fr/sections/swimming
```

## Dependencies

- On `main`: the shared section page (`src/app/[locale]/sections/[sport]`, `src/lib/sections.ts`, `components/sections/`), used by the women's team and the Football School; Instagram reading (`src/lib/instagram.ts`) and the `/api/media` relay.
- Database, all still there: the `sport` values, `section_highlights` rows, the `swimming-archives` gallery, `supabase/seed.sql`, and the admin's sport options. Their seven menu rows are in `navigation_items`, hidden while `other_sports` lists their addresses in `src/lib/retired-routes.ts`; this branch empties that list.
- Independent of the other feature branches.

## To do

- [ ] Confirm with each section the texts, staff and highlights
- [ ] Find official sources for water polo and table tennis, or keep them out of the menu
- [ ] Refresh the Instagram snapshots
- [ ] Add news labels for handball, swimming, boxing and fencing
- [ ] Merge into `main` (merge commit)
