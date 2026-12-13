#!/usr/bin/env bash
# Godot Movie Maker: play the exported Linux build and write every frame, never dropping one.
# capture/movie/record.sh <name> [WIDTHxHEIGHT]  ->  capture/raw/movie/<name>.avi
# Uses the game's exported build (never the game project, which stays untouched). GAME_BUILD overrides its path.
set -euo pipefail
name="${1:?usage: $0 <name> [2400x1080]}"
res="${2:-2400x1080}"
game="${GAME_BUILD:-$HOME/Git/spacout_privateer/build/linux/spaceout_privateer.x86_64}"
[[ -x "$game" ]] || { echo "error: no exported build at $game (run the game's build_all.sh, or set GAME_BUILD)" >&2; exit 1; }
out="$(cd "$(dirname "$0")/.." && pwd)/raw/movie/$name.avi"
mkdir -p "$(dirname "$out")"
echo "Recording to $out at $res, 60 fps. Play, then quit the game to finish the file."
"$game" --windowed --resolution "$res" --write-movie "$out" --fixed-fps 60
