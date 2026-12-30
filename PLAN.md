# Spaceout Privateer — promo website plan

Static promo site for the game, built with Astro. Lives in its own repo; reads the game repo
(`../spacout_privateer`) as a read-only source of art, 3D models and facts.

## 1. Layout and access to the game repo

```
~/Git/spacout_privateer          game (Godot) — source of truth, never edited from here
~/Git/spaceout_privateer_site    this repo (Astro)
  scripts/sync-game.mjs          copies chosen art/models + extracts facts from the game
  sync.manifest.json             which game files the site uses, and under what name
  src/assets/game/               synced art (committed; Astro optimises it at build)
  src/data/game.json             synced facts: ships, commodities, factions, places
  public/models/                 synced .glb ships for the 3D viewer
  public/media/                  trailer clips, posters
  capture/                       capture scripts + raw footage (raw footage gitignored)
```

- **Claude project:** open a Claude Code session in `spaceout_privateer_site` and add `../spacout_privateer` as an
  additional directory, so sessions can read the design doc, catalogs and art. This repo's `CLAUDE.md` says the
  game repo is read-only from here.
- **No submodule, no symlinks.** The game's art is 612 MB; the site needs maybe 40 images. `sync-game.mjs` copies only
  what the manifest lists, so the site builds and deploys without the game checkout.
  Re-run it when art changes; the diff shows what moved.
- **Facts from the game, not retyped:** the sync script parses `ship_catalog.gd`, `faction_catalog.gd`, the commodity
  list and the "Rooms per place" table in `GAME_DESIGN_AND_PLAN.md` into `src/data/game.json`. Ship pages, stat bars
  and the world map read that file, so numbers on the site match the game.

## 2. Stack (fast first, flashy second)

- **Astro 7, `output: 'static'`**, zero JS by default; interactive bits are islands loaded `client:visible`.
- **Tailwind v4**, the spaceout.pl tokens in `src/styles/global.css`; self-hosted Open Sans (300/400/700, Latin
  subset WOFF2 by `npm run fonts`), Paytone One and Satisfy for titles.
- **Images:** `astro:assets` `<Picture>` → AVIF + WebP, responsive `srcset`, LQIP blur placeholders. Sharp does the
  conversion at build; no extra tools needed.
- **Video:** short loops as AV1 `.webm` + H.264 `.mp4` fallback, `muted autoplay loop playsinline`, poster frame,
  loaded only near the viewport. Full trailer as an embed (YouTube lite-embed) or self-hosted, clicked to play.
- **Flash, cheaply:**
  - Hero: a spaceout cover (black-and-white hangar art with one color bar) beside the pitch; the gameplay loop takes
    its place once filmed.
  - CSS scroll-driven animations (`animation-timeline: view()`) for reveals and parallax — no JS scroll libraries.
  - View Transitions between pages (Astro `<ClientRouter />`), ship card → ship page morph.
  - **3D hangar:** the game's own `.glb` ships (`assets/models/ships`) spinning in a Three.js island, loaded only when
    scrolled to, with a static render as poster. The only heavy JS on the site, and opt-in by scrolling.
  - **Look (2026-12-23):** the spaceout.pl house style via the `spaceout-ui` skill, replacing the first HUD look
    (scanlines, glow, starfield): paper/ink, no shadows (hairline-bordered 5 px cards), one cover bar color per page
    (home orange, ships blue, world green, story wine, gallery plum, press rust, download magenta). Covers show the
    game art in black and white; everywhere else the art keeps its color.
  - **Home hero:** a random sky (Ondine, Hallowmere, Umbral Verge, Meridian) in black and white with a random player
    ship in colour, picked together before paint; only the chosen sky downloads. The bar under it takes that sky's
    colour (`heroSkies` in `site.ts`, text at AA), with the ship and sky named; the stats sit on hairline dividers.
    Below, dogfight and jobs are full-width sections: dogfight shows three in-game screenshots edge to edge, jobs
    four bars; then a "How it plays" section of six screenshots. Captions and alt text live in `src/data/shots.ts`
    (marked `dogfight` for the strip); the gallery shows the full set.
  - **Theme:** dark for every visitor by default; a Dark/Light switch in the header (and mobile menu) stores the
    choice in `localStorage`. `data-theme` on `<html>` is set by an inline script before paint and carried across
    view transitions (`astro:before-swap`); `color-scheme` and `theme-color` follow it.
- **Budget (checked in CI with Lighthouse CI):** Lighthouse ≥ 95 mobile, LCP < 2.0 s on 4G, < 50 KB JS on the
  home page before the 3D island, hero poster < 150 KB.
- **Node 24** via nvm, pinned in `.nvmrc`. Claude's shell inherits a PATH with v16 first, so commands there run as
  `source ~/.nvm/nvm.sh && nvm use && …`.

## 3. Pages

| Page | Content |
|---|---|
| `/` | Hero loop, one-line pitch, 4 feature blocks (trade · dogfight · bars & jobs · story), ship carousel, gallery strip, download / beta CTA |
| `/ships` + `/ships/[id]` | One page per ship from `game.json`: 3D viewer, hangar art, stats, role |
| `/world` | Places and factions: hangar/bar art per place, faction blurbs |
| `/gallery` | Screenshots + clips, lightbox |
| `/story` | Spoiler-light setup, characters (portraits from `characters/`) |
| `/press` | Press kit: logo, icon, key art, screenshots zip, fact sheet |
| `/privacy` | Privacy policy — required by Google Play (ANDROID_RELEASE_PLAN 2.6) and the App Store, and later ads (4.3) |
| `/support` | Support URL + contact — App Store Connect requires one |
| `/app-ads.txt` | When ads land (ANDROID_RELEASE_PLAN 4.6) |
| `/download` | Google Play + App Store badges (official badge art, per Google's and Apple's badge rules); during beta: Play closed-test opt-in and TestFlight public link, plus the GitHub APK |

Plus Open Graph/Twitter cards (generated per ship), sitemap, favicon set from `assets/branding`, the iOS Smart App
Banner meta tag (`apple-itunes-app`) once there is an App Store id, and one platform-aware CTA (shows the store for
the visitor's phone first, both on desktop).

## 4. Screenshots and videos (Android and iOS)

Two sources, for two jobs:

**A. Real phone (authentic store shots, touch UI visible)** — `capture/phone/`
- adb is at `~/Android/Sdk/platform-tools/adb` (not on PATH yet). Install `scrcpy` (`sudo apt install scrcpy`).
- `capture/phone/shot.sh <name>`: `adb exec-out screencap -p > raw/<name>.png` while you play.
- `capture/phone/record.sh <name>`: `scrcpy --no-playback --record raw/<name>.mkv --max-fps 60` (no 3-min limit,
  better than `adb shell screenrecord`). You play; the script records.
- 2026-12-23: eighteen screenshots, six of them stations, from the game's working tree on top of `main` e9ac79d (new ship
  and station models and sizes, not yet committed there) (Godot 4.7.2 editor on Linux, 1920×1080, a scripted
  autoload in a scratch copy that stages ships near the player and keeps its hull topped up; saves kept apart).
- 2026-12-23, later: the eleven with ships or stations in them retaken with the game's smooth, blackened models and
  see-through cockpits; the ship viewer draws hulls with a copy of the game's shader (`src/lib/hull-material.ts`).
- 2026-12-29: all but the two Driftmarket bar shots retaken from the game's `main` c7ed56bc, which renamed places and ships;
  new: a Navy dreadnought and the Thorne belt (twenty in all). Same method, own `XDG_DATA_HOME`. Keep Pilgrims' Rest
  angles that show The Reliquary Forge out (story place). Ids and file names keep the game's old words on purpose.
- 2026-12-30: four big-screen shots (two 2076×2076, two 2048×1536) from the game's v0.6.1 code, run in windows of that
  size; shown uncropped by `BigScreens.astro` on the home page and in the gallery.
- Shot list (`capture/SHOTLIST.md`): launch & cruise, dogfight with pirates, trade office, bar + patron job, hangar
  ship shop, landing, story scene, Glorb, map/jump.

**B. Desktop movie mode (smooth, any resolution, for the hero loop and trailer)** — `capture/movie/`
- Godot's Movie Maker: run the Linux build windowed at a phone aspect (e.g. 2400×1080) with
  `--write-movie out.avi --fixed-fps 60`. Every frame is rendered, never dropped, regardless of machine speed —
  ideal for slow, beautiful flybys. Then ffmpeg → AV1/H.264 loops and posters.
- Uses the game as the player plays it (no capture-only code in `src/`, per the game's CLAUDE.md). If we want
  scripted camera flybys later, that's a game feature to discuss in the game repo, not a hack.

**C. iPhone / iPad** — `capture/ios/`
- From Linux there's no adb-style hook into an iPhone. Options, best first:
  - On the iPhone: Control Centre screen recording / side+volume screenshots, then copy the files into `raw/`.
  - With a Mac: QuickTime "New Movie Recording" with the iPhone as source, or the Xcode simulator
    (`xcrun simctl io booted screenshot|recordVideo`) at exact store sizes.
- The game looks the same on both platforms, so Movie Maker footage (B) serves the website for both; iOS-device
  captures are mainly for the App Store's own screenshots, where the status bar and notch area should look native.

**Store sizes** (landscape game): App Store needs 6.9" iPhone shots (2868×1320 or 2796×1290) and 13" iPad
(2752×2064) if the game runs on iPad; App Store previews are 15–30 s videos. Google Play takes 16:9 at ≥ 1080p and
a 1024×500 feature graphic. `capture/process.sh` exports each set from the same masters.

**Processing** — `capture/process.sh`: ffmpeg trims, crops to 16:9 / 9:16 / phone-frame, encodes
`webm (libsvtav1)` + `mp4 (libx264)`, extracts poster frames; screenshots get placed into a phone frame mock for
the store and press kit.

## 5. Hosting and deploy

- **URL:** `https://privateer.spaceout.pl` (Astro `site`, sitemap, canonical and OG URLs use it).
- **Host:** self-hosted on MyDevil; the site is plain static files, so no server-side setup beyond the subdomain.
- **Deploy:** `scripts/deploy.sh` = `npm run build` → `rsync -avz --delete --checksum dist/ <user>@<host>:<web dir>/`.
  Host, user and path come from a gitignored `.env.deploy`, not the repo. `--dry-run` flag to preview.
- **Caching:** hashed `/_astro/*` assets get a year-long immutable cache, HTML none — via an `.htaccess` in
  `public/` (MyDevil serves Apache-style config), plus gzip/brotli for text.
- Lighthouse budget checked locally (`npx lighthouse` against `astro preview`) before each deploy.
- Raw footage never goes in git; only encoded clips (< ~5 MB each).
- **Game link:** the main menu's website button points at `https://spaceout.pl`
  (`src/modules/main_menu/main_menu_screen.gd:13`). Change it to `https://privateer.spaceout.pl` in the game repo
  once the site is live; use `/privacy` as the privacy policy URL and `/support` as the support URL in both the Play
  Console and App Store Connect. Universal links (`/.well-known/apple-app-site-association`) and Android
  `assetlinks.json` can be served from here later if the game ever opens links.

## 6. Phases

1. [x] **Scaffold** — Astro + Tailwind on Node 24, layout/HUD styling, `deploy.sh` with a placeholder page live at
   privateer.spaceout.pl. *(Done: Astro 7.5. Goes live when `.env.deploy` is filled and `npm run deploy` is run.)*
2. [x] **Sync** — `sync.manifest.json` + `sync-game.mjs` (art + facts), first `game.json`. *(Done: 224 files,
   PNGs re-encoded to WebP; story art, `_midjourney` and the story-only places left out.)*
3. [x] **Home page** with art only (key art from hangars/bars/ships as hero until footage exists); privacy page.
   *(Done, plus `/support`, `/download` and a 404. Privacy text is a draft to review before the store listing.)*
4. [ ] **Capture** — phone scripts + Movie Maker run, shot list filmed, `process.sh`, hero loop in.
   *(Tooling done: `capture/` scripts, `SHOTLIST.md`; a `hero-loop` clip and `src/assets/media/shots/` are picked up
   automatically. Left: filming the shot list, which needs someone playing.)*
5. [x] **Ships + 3D hangar**, world, gallery, story, press kit.
6. [ ] **Polish** — OG images, Lighthouse budget green, reduced-motion pass, real-device test on the Redmi.
   *(Done: per-page OG images (ship art on ship pages), fonts subset to WOFF2, Lighthouse mobile 98–100 on every
   category (`scripts/lighthouse.sh`), reduced motion. Left: the real-device test, and home LCP is 2.3 s on
   uncompressed `astro preview`; recheck on the live server with compression.)*

7. [x] **Remaining sectors + restyle (2026-12-23)** — the rest of the game's sectors synced (shown as part of the game, not as new): Meridian, Sargasso Gulf and
   Hallowmere with nine places (hangars, four bars and bartenders, Castellan, Mags Dunleavy, Nadia Ferro), three
   goods, skies and place sprites; 28 places in 8 sectors (Candlemoor and Hallowmere shown closed to outsiders),
   Brother Tobit in the cast, the Verge's sky in the gallery. The Umbral Verge's places and radio and the other story
   places stay out (spoilers). Then the spaceout.pl restyle. Lighthouse mobile on `astro preview`: 98–100 performance, 100
   accessibility/best practices/SEO; home LCP 2.4 s uncompressed.

8. [x] **Game UI look and new copy (2026-12-23)** — Paytone One and Satisfy titles (synced from the game via the manifest),
   the game's palette, glass panels, tags and icons, a main-menu hero, a trade exchange panel; home page copy rewritten
   to sell the game. Supersedes the Helvetica headings of the earlier restyle.

9. [x] **New names and scale (2026-12-29)** — data, radio and copy synced to the renamed game; a home page section on how
   big and fast things are, its numbers from `scale` in `game.json` (ship classes, stations, asteroid fields).

## Open decisions

- Download CTA during beta: TestFlight + Play closed test only, or also the GitHub APK?
- Is the iOS build iPhone-only or iPhone + iPad (decides the iPad screenshot set)?
- How much story to show (spoilers)?
