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
```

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

`public/.htaccess` sets long caching for `/_astro/*`, no-cache for HTML, and compression.
