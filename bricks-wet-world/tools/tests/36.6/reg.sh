#!/bin/bash
# reg.sh <page.html> <outdir> : whole town regression in parallel (3 slots). Compare outdir with det/reg_base
P=$(readlink -f "$1");O=$2;mkdir -p "$O";O=$(readlink -f "$O");S=/tmp/claude-0/s/082809106407/scratchpad;export NODE_PATH=$(npm root -g);cd $S/reg5
for t in audit errp world2 reach roadprops drive life2;do PAGE="file://$P?noopen" $S/det/slot.sh 400 node -r $S/det/fast.js $t.js 2>&1|grep -v "^\[pid" >"$O/$t.log" & done
cd ..;PAGE="file://$P" $S/det/slot.sh 400 node -r $S/det/fast.js mob3.js >"$O/mob3.log" 2>&1 &
PAGE="file://$P?noopen" OUT="$O/lay.json" $S/det/slot.sh 400 node -r $S/det/fast.js swarm/lay.js >"$O/lay.log" 2>&1 &
wait;tail -n 4 "$O"/*.log
