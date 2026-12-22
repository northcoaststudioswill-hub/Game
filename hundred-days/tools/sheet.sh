#!/bin/sh
# A line-up in one picture: tools/sheet.sh name "{who:[0,1,2],clip:'walk',t:0.3,yaw:30,cam:[1.1,4,1]}" [more specs]  -> <shots>/name_N.jpg
R=$(cd "$(dirname "$0")/.." && pwd); D=${SHOTS:-/tmp/claude-0/s/294831860602/scratchpad/shots/$(basename "$(dirname "$R")")}
N=$1; shift; S='["wait",10]'; i=0
cd "$R" && npx esbuild tools/sheet.js --bundle --outfile=dist/sheet.bundle.js --format=iife --log-level=warning || exit 1
for a in "$@"; do i=$((i+1)); S="$S,[\"eval\",\"sheet($a)\"],[\"view\",\"_$i\"]"; done
PAGE=tools/sheet.html LAB= sh tools/g.sh "" "$N" "[$S]" 1600 900
j=0; while [ $j -lt $i ]; do j=$((j+1)); convert "$D/${N}_$j.png" -quality 88 "$D/${N}_$j.jpg"; done
