#!/usr/bin/env bash
# REBOUND QA suite. Bots use only a simulated Xbox controller or real touch events,
# never keyboard or mouse. Needs Node + Playwright (Chromium).
# Usage: qa/run-all.sh            (serves the game on :8123 itself)
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(dirname "$HERE")"
OUT="${OUT:-$(mktemp -d)}"; mkdir -p "$OUT"; cd "$OUT"
if ! curl -s -o /dev/null http://localhost:8123/index.html; then
  (cd "$ROOT" && python3 -m http.server 8123 >/dev/null 2>&1 &) ; sleep 1
fi
run() { echo "== $1"; shift; timeout 600 "$@" 2>&1 | grep -v '^$' | tail -12; }
# the single-file build (rebound.html) is what gets shared: rebuild it first, and test it from disk below
run "single-file build"        python3 "$ROOT/build.py"
run "floating geometry"        node "$HERE/env-floating.js"
run "solids & collectibles"    node "$HERE/env-solids.js"
run "camera inside walls"      env STEP=8 node "$HERE/camera.js"
for b in story school combo-goals specials replay gaps sessions pool grind-entry roof-pipes vert-air morph-momentum clip-fuzz playground-shop anim-pops sticky crystal boss docks gully neon lip bighalf trickbook runs spotgoals skate push grab skate-clip hover assist crown locals graphics ground sky opening controls rooftops streets ambient lore moves detail jump-climb deliveries gilt cine-clip story-path music spots areas letters firstday townsfolk reservoir photos tags diy places transfers travel rustway substation spillway garage drivein life freeway pier canyon hill cistern rivals yard shed flats poles newtricks powerslide hoops junkyard dev idle skeleton hoopfeel perf-budget; do
  run "bot: $b" node "$HERE/run-bot.js" "$HERE/bots/$b.txt"
done
run "desktop + Xbox start-up"  node "$HERE/desktop-gate.js"
run "pad UI 1366x768"          env W=1366 H=768 PFX=pad node "$HERE/pad-ui.js" "$HERE/flow-pad.js"
run "pad UI 1920x1080 (TV)"    env W=1920 H=1080 PFX=tv node "$HERE/pad-ui.js" "$HERE/flow-pad.js"
run "touch phone landscape"    env DEV="iPhone 13 landscape" PFX=phone node "$HERE/touch-ui.js" "$HERE/flow-touch.js"
run "touch tablet"             env DEV="iPad Pro 11 landscape" PFX=tab node "$HERE/touch-ui.js" "$HERE/flow-touch.js"
run "touch phone portrait"     env DEV="iPhone 13" PFX=phoneP node "$HERE/touch-ui.js" "$HERE/flow-touch.js"
run "touch small phone portrait" env DEV="iPhone SE" PFX=se node "$HERE/touch-ui.js" "$HERE/flow-touch.js"
run "touch tablet portrait"    env DEV="iPad Pro 11" PFX=tabP node "$HERE/touch-ui.js" "$HERE/flow-touch.js"
run "HUD overlays: TV (pad)"   env W=1920 H=1080 PFX=hudtv node "$HERE/pad-ui.js" "$HERE/flow-hud.js"
run "HUD overlays: SE portrait" env DEV="iPhone SE" PFX=hudse node "$HERE/touch-ui.js" "$HERE/flow-hud.js"
run "HUD overlays: SE landscape" env DEV="iPhone SE landscape" PFX=hudsel node "$HERE/touch-ui.js" "$HERE/flow-hud.js"
# rebound.html opened straight from disk (file://), no server: a physics bot and a phone touch flow
run "single file from disk: bot specials" env REBOUND_URL="file://$ROOT/rebound.html" node "$HERE/run-bot.js" "$HERE/bots/specials.txt"
run "single file from disk: touch phone portrait" env REBOUND_URL="file://$ROOT/rebound.html" DEV="iPhone 13" PFX=fileP node "$HERE/touch-ui.js" "$HERE/flow-touch.js"
echo "screenshots in $OUT"
