# Ultras

Branch `feature/fans-ultras`. Off the main site since the core-site cleanup; this branch restores it by reverting `229e57b`.

## Purpose

Present the Wydad ultras and their place in the stands, on the Fans page (`/fans#ultras`).

## Current state

- One red block on `/fans` with a paragraph and a crest watermark, and the entry Fans > Ultras in the menu.
- The paragraph states facts that have no source in the repository: Ultras Winners founded in 2005, and named the world's best supporters by Ultras World in 2015 and 2019.

## What is missing

- Sources for every fact in the text, or a text limited to what can be sourced.
- Photos (tifos, stands) with the right to use them.
- The club's position: whether the site presents the groups officially.
- More than one paragraph, if the block should become a section of its own.

## How to run it

```bash
git checkout feature/fans-ultras
npm install
npm run dev -w apps/web            # http://localhost:3000/fr/fans#ultras
```

## Dependencies

- `/fans` on `main`, whose block list this block joins. `feature/historic-subscribers` edits the same list: the two branches are independent, but whichever merges second needs a small conflict resolution in `src/app/[locale]/fans/page.tsx` and the `fans` messages.
- The quiz question about the ultras group stayed in the quiz on `main`.
- Database: no table. The menu row is still in `navigation_items`, hidden while `ultras` lists `/fans#ultras` in `src/lib/retired-routes.ts`; this branch empties that list.

## To do

- [ ] Source the text, or rewrite it with only sourced facts
- [ ] Get photos with usage rights
- [ ] Confirm the club's position on presenting the groups
- [ ] Merge into `main` (merge commit)
