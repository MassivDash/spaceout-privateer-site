# Shot list

Raw captures go in `capture/raw/` (gitignored). Only processed clips (`public/media/`) and screenshots
(`src/assets/media/shots/`) are committed.

| # | Shot | Source | Use |
|---|---|---|---|
| 1 | Launch from Deepcut and cruise the Thorne belt | movie | hero loop (`hero-loop`) |
| 2 | Dogfight with a pirate wing, guns and missiles | movie + phone | home "dogfight" block, trailer |
| 3 | Trade office: buy low at Deepcut, sell at Alma | phone | home "trade" block, store shot |
| 4 | Bar: bartender rumour, patron job offer | phone | home "bars" block, store shot |
| 5 | Hangar ship shop, buying an upgrade | phone | ships page, store shot |
| 6 | Landing approach on a planet | movie | gallery, trailer |
| 7 | A story scene (Act 1 only, no spoilers) | phone | story page |
| 8 | Glorb | phone | story page (only once the user agrees it's not a spoiler) |
| 9 | Nav map and a sector jump | movie | world page, trailer |

## How

- **Phone (real touch UI, store shots):** plug in the phone with USB debugging on, then
  `capture/phone/shot.sh trade-office` or `capture/phone/record.sh dogfight-1` (Ctrl+C to stop).
- **Desktop movie mode (smooth, any resolution):** `capture/movie/record.sh cruise-thorne 2400x1080`, play, quit the game.
  Needs the exported Linux build from the game repo's `build_all.sh`.
- **iPhone:** Control Centre screen recording or side+volume screenshots, copied into `capture/raw/ios/`.

## Processing

```bash
capture/process.sh clip capture/raw/movie/cruise-thorne.avi hero-loop 30 12   # start 30 s, 12 s long
capture/process.sh shot capture/raw/phone/trade-office.png trade-office
capture/process.sh store capture/raw/phone/trade-office.png trade-office
```

A clip named `hero-loop` replaces the home page hero art automatically; screenshots in `src/assets/media/shots/`
appear in the gallery.
