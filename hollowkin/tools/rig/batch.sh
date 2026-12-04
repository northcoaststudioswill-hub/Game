#!/usr/bin/env bash
# Headless survival batch: one unattended colony per world seed, run in parallel.
# usage: tools/rig/batch.sh [minutes=150] [tag=run]   -> prints one summary line per world
# A line reads: alive every 20 min, D <death times+causes>, brood/maw states, raids, deaths,
# births, escapes, ramps, ending, swell count, buttresses, grit in store, tremors.
set -u
cd "$(dirname "$0")"
MIN=${1:-150}; TAG=${2:-run}; mkdir -p out
for s in 1 2 3 4 5 6 7 8; do node survive.mjs "$MIN" "$s" > "out/${TAG}_$s.txt" 2>&1 & done
wait
for s in 1 2 3 4 5 6 7 8; do echo "world $s: $(tail -n 1 out/${TAG}_$s.txt)"; done
