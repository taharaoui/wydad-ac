# Wydad Live

Branch `feature/wydad-live`. Off the main site since the core-site cleanup; this branch restores it by reverting `1639df8`.

## Purpose

A video hub for supporters: the club's official channel, recurring shows and partner creators, with live status and replays, at `/live`.

## Current state

- Pages: `/live` (hub), `/live/shows/[slug]`, `/live/creators/[slug]`, `/live/watch/[id]`.
- Code: `src/lib/live/` (types, providers, catalogue, `getLiveHub`, no React) and `src/components/live/parts.tsx`; messages under `live`.
- Real: the official channel (@WACofficiel), with its videos, view counts and live status from YouTube, checked every 2 minutes.
- Demo, labelled "Démo": four show formats, their schedule and sample episodes. The partner creator is an open seat until it is configured.
- Embeds: YouTube is used. Embed builders for Twitch and Kick are ready but unused.
- Links that come back with it: the top bar, Fans menu and footer entries, the Podcasts block on `/fans`, and the Wydad Live button on `/community`.

## What is missing

- Real shows and episodes: the catalogue is hard-coded in `src/lib/live/catalog.ts`.
- A partner creator: an agreement, then the environment variables below.
- Managing shows, episodes and creators from the admin: today it takes a code change.
- A decision on Twitch and Kick.

## How to run it

```bash
git checkout feature/wydad-live
npm install
npm run dev -w apps/web            # http://localhost:3000/fr/live
```

Optional, for the partner seat: `LIVE_PARTNER_NAME`, `LIVE_PARTNER_YOUTUBE_CHANNEL_ID` (`UC…`), `LIVE_PARTNER_URL`, `LIVE_PARTNER_AVATAR`.

## Dependencies

- On `main`: `src/lib/videos.ts` (official channel id and YouTube feed), `/fans`, `/community`.
- Database: no table of its own. Its three menu rows (bar, club footer, Fans menu) are still in `navigation_items`. They stay hidden while `wydad_live` lists `/live` in `src/lib/retired-routes.ts`; this branch empties that list.
- Independent of the other feature branches.

## To do

- [ ] Replace the demo shows and episodes with real ones, or hide the shows section until they exist
- [ ] Sign the partner creator and set the `LIVE_PARTNER_*` variables in Vercel
- [ ] Move shows, episodes and creators to tables managed in the admin
- [ ] Decide on Twitch and Kick, or remove their embed builders
- [ ] Check the hub on a phone and with a live stream running
- [ ] Merge into `main` (merge commit)
