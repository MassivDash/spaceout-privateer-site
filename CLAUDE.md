# Spaceout Privateer — promo site

Astro static site promoting the game. Plan and status: `PLAN.md`.

- The game lives in `../spacout_privateer` (Godot 4). It is **read-only from here**: read its art, models, design doc
  and catalogs, never edit or commit there. Bring files in only through `scripts/sync-game.mjs` and
  `sync.manifest.json`, and facts into `src/data/game.json` the same way; don't retype game numbers by hand.
- Performance is a feature: zero JS by default, islands `client:visible`, images via `astro:assets`, video lazy with
  posters, respect `prefers-reduced-motion`. Keep the Lighthouse budget in `PLAN.md` green.
- Raw capture footage stays out of git; only encoded clips and posters are committed.
- Node 24 from `.nvmrc`: the shell starts on v16, so prefix node/npm commands with
  `source ~/.nvm/nvm.sh && nvm use &&`.
- Keep comments few and short.
