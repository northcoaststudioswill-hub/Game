#!/bin/bash
# The only way into game/src/art: tried first, copied only when it may go in.   bash tools/put-art.sh <folder> <file.js>   (Juno)
cd "$(dirname "$0")/.." || exit 1
out=$(timeout 110 node tools/try-art.mjs "$1" 2>&1 | tail -1); echo "$out"
[[ "$out" == "may go in"* ]] && cp "$1/$2" "game/src/art/$2" && echo "copied $2" || { echo "NOT copied"; exit 1; }
