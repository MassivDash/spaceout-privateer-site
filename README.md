# Spaceout Privateer — promo site

Static [Astro](https://astro.build) site for the game, served at https://privateer.spaceout.pl. Plan: [`PLAN.md`](PLAN.md).

## Setup

```bash
nvm use        # Node 24, from .nvmrc
npm install
```

## Develop

```bash
npm run dev      # http://localhost:4321
npm run check    # type and template checks
npm run build    # static site in dist/
npm run preview  # serve dist/
npm run fonts    # re-subset the game fonts to WOFF2 (after a font change)
scripts/lighthouse.sh http://localhost:4321   # mobile Lighthouse against a running preview
```

Site copy that isn't game data (pitch, features, story cast, store links, support contact) is in
`src/data/site.ts`. Set `playStoreUrl`, `appStoreUrl`/`appStoreId` and `supportEmail` there when they exist.

## Radio

The site plays the game's cockpit radio: `npm run sync` reads its playlist (`GameAudio.RADIO_PLAYLIST`) and each
sector host's lines (`radio.json`, intro, banter and pirate stories), re-encodes the songs to AAC and copies the host
clips into `public/media/radio/`. Lines that name a left-out place or mention drinking are skipped. The player
(`src/components/SpaceRadio.astro`) loads nothing until someone presses a `[data-radio]` control, and keeps playing
across page changes.

## Footage

`capture/SHOTLIST.md` has the shot list and the scripts: phone screenshots and recordings over adb, Godot Movie Maker
runs of the exported build, and `capture/process.sh` to encode clips and screenshots for the site. Raw footage stays
in `capture/raw/` (gitignored).

## Game art and facts

The game repo (`../spacout_privateer`, or `GAME_DIR=...`) is read-only from here. `npm run sync` copies the files
listed in `sync.manifest.json` (re-encoding PNGs to the dest format, long side capped at `maxImageSide`), deletes
ones dropped from the manifest, and rebuilds `src/data/game.json` from the game's catalogs. Pages read it through
`src/data/game.ts`. If the game's catalog shapes change, the sync stops with the reason and writes nothing; update
`scripts/lib/facts.mjs`. Commit the synced files and `sync.lock.json`. Everything in the manifest is published.

## Deploy

Copy `.env.deploy.example` to `.env.deploy` (gitignored) and fill in the MyDevil user, host and web directory, then:

```bash
npm run deploy -- --dry-run   # build and show what rsync would change
npm run deploy                # build and upload
```

Without `.env.deploy`, `npm run rsync:site` uploads whatever is in `dist/` now to privateer.spaceout.pl (add
`-- --dry-run` to preview). It deletes anything else in that folder and doesn't build or set the version, so run
`npm run sync:version && npm run build` first.

Every `npm run deploy` first runs `npm run sync:version`, which sets `src/data/version.json` to the game's newest published
release (needs `gh` signed in) and stops the deploy if it can't. Deploy after each game release, and commit the file
when it changes.

`public/.htaccess` sets long caching for `/_astro/*`, no-cache for HTML, and compression.
