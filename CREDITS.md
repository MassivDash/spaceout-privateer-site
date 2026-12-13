# Credits

## Fonts

Copied from the game repo (`assets/fonts`); the site serves Latin subsets as WOFF2 (`npm run fonts`). Licence texts
are served with the site in `public/licenses/`.

| Font | File | Copyright | Licence |
|---|---|---|---|
| Paytone One | `src/assets/fonts/PaytoneOne-Regular.ttf` | Copyright 2011 The Paytone Project Authors (https://github.com/googlefonts/paytoneFont) | SIL Open Font License 1.1 (`public/licenses/OFL-1.1.txt`) |
| Satisfy | `src/assets/fonts/Satisfy-Regular.ttf` | Copyright (c) 2011 by Font Diner, Inc. | Apache License 2.0 (`public/licenses/Apache-2.0.txt`) |

## Game art

`src/assets/branding/boot_splash.png` and `icon.png` (from the game's `assets/branding`), the art in
`src/assets/game/` and the ship models in `public/models/` (synced from the game by `npm run sync`, see
`sync.manifest.json`) belong to Spaceout Privateer.

## Radio

The songs and host clips in `public/media/radio/` come from the game (`npm run sync` derives them from the cockpit
radio's playlist and `radio.json`): the songs are the game's own, re-encoded to AAC; the hosts' voices were made
with Qwen3-TTS (Apache-2.0).
