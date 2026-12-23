# Spaceout Privateer — promo site

Astro static site promoting the game. Plan and status: `PLAN.md`.

- The game lives in `../spacout_privateer` (Godot 4). It is **read-only from here**: read its art, models, design doc
  and catalogs, never edit or commit there. Bring files in only through `scripts/sync-game.mjs` and
  `sync.manifest.json`, and facts into `src/data/game.json` the same way; don't retype game numbers by hand.
- Performance is a feature: zero JS by default, islands `client:visible`, images via `astro:assets`, video lazy with
  posters, respect `prefers-reduced-motion`. Keep the Lighthouse budget in `PLAN.md` green.
- Look: the game's own UI on top of the spaceout.pl style. Titles in Paytone One with a Satisfy line under them
  (`SectionHead`, `Wordmark`), Open Sans for the rest; tokens from the game's `UiPalette`: hairline 4px panels, dark
  glass over art (`glass`, `hud-tag`), gold accent, uppercase buttons with the game's icons (`Icon`). No glow. One
  cover bar color per page, its text in Satisfy (`bars` in `src/data/site.ts`, the `Cover` component); dark by default for everyone, light via the header switch (`data-theme` on `<html>`, saved in `localStorage`).
- Spoilers stay out: story places and sectors go in `facts.excludePlaces`/`excludeSectors`, story names in
  `facts.offAirWords` (all in `sync.manifest.json`). Nothing from `assets/art/story`, `_midjourney` or the Keepers.
- Raw capture footage stays out of git; only encoded clips and posters are committed.
- Node 24 from `.nvmrc`: the shell starts on v16, so prefix node/npm commands with
  `source ~/.nvm/nvm.sh && nvm use &&`.
- Keep comments few and short.
