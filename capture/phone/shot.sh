#!/usr/bin/env bash
# Screenshot the phone over adb: capture/phone/shot.sh <name>  ->  capture/raw/phone/<name>.png
set -euo pipefail
name="${1:?usage: $0 <name>}"
adb="${ADB:-$HOME/Android/Sdk/platform-tools/adb}"
out="$(dirname "$0")/../raw/phone/$name.png"
mkdir -p "$(dirname "$out")"
"$adb" exec-out screencap -p > "$out"
echo "saved $out"
