#!/usr/bin/env bash
# Record the phone screen while you play; Ctrl+C to stop.
# capture/phone/record.sh <name>  ->  capture/raw/phone/<name>.mkv (scrcpy) or .mp4 (adb, 3-minute limit)
set -euo pipefail
name="${1:?usage: $0 <name>}"
adb="${ADB:-$HOME/Android/Sdk/platform-tools/adb}"
dir="$(dirname "$0")/../raw/phone"
mkdir -p "$dir"
if command -v scrcpy >/dev/null; then
  ADB="$adb" scrcpy --no-playback --no-audio --record "$dir/$name.mkv" --max-fps 60
else
  echo "scrcpy not found (sudo apt install scrcpy); falling back to adb screenrecord, max 3 minutes." >&2
  trap '"$adb" shell pkill -INT screenrecord || true; sleep 2; "$adb" pull "/sdcard/$name.mp4" "$dir/$name.mp4"; "$adb" shell rm "/sdcard/$name.mp4"' EXIT
  "$adb" shell screenrecord --bit-rate 20000000 "/sdcard/$name.mp4"
fi
