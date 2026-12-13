#!/usr/bin/env bash
# Turn raw captures into site media.
#   capture/process.sh clip <raw video> <name> [start s] [length s]
#       -> public/media/<name>.webm (AV1) + .mp4 (H.264) + .jpg poster, 1280 wide, no audio, ready to loop
#   capture/process.sh shot <raw png> <name>
#       -> src/assets/media/shots/<name>.webp (shown in the gallery)
#   capture/process.sh store <raw png> <name>
#       -> capture/store/<name>-{play,iphone69,ipad13}.png at store sizes (cropped to fill)
set -euo pipefail
cd "$(dirname "$0")/.."
cmd="${1:-}"; src="${2:-}"; name="${3:-}"
[[ -n "$cmd" && -f "$src" && -n "$name" ]] || { sed -n 2,9p "$0"; exit 2; }

case "$cmd" in
  clip)
    start="${4:-0}"; len="${5:-12}"
    mkdir -p public/media
    vf="scale=1280:-2:flags=lanczos,fps=30"
    ffmpeg -y -ss "$start" -t "$len" -i "$src" -an -vf "$vf" -c:v libsvtav1 -crf 38 -preset 6 -pix_fmt yuv420p public/media/"$name".webm
    ffmpeg -y -ss "$start" -t "$len" -i "$src" -an -vf "$vf" -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart public/media/"$name".mp4
    ffmpeg -y -ss "$start" -i "$src" -frames:v 1 -vf "scale=1280:-2" -q:v 4 public/media/"$name".jpg
    ls -la public/media/"$name".*
    ;;
  shot)
    mkdir -p src/assets/media/shots
    ffmpeg -y -i "$src" -vf "scale='min(2560,iw)':-2" -c:v libwebp -quality 90 src/assets/media/shots/"$name".webp
    ;;
  store)
    mkdir -p capture/store
    for spec in play:1920x1080 iphone69:2868x1320 ipad13:2752x2064; do
      size="${spec#*:}"; w="${size%x*}"; h="${size#*x}"
      ffmpeg -y -loglevel error -i "$src" -vf "scale=$w:$h:force_original_aspect_ratio=increase,crop=$w:$h" capture/store/"$name"-"${spec%%:*}".png
    done
    ls capture/store/"$name"-*
    ;;
  *) sed -n 2,9p "$0"; exit 2 ;;
esac
