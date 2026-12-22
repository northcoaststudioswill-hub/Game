#!/bin/sh
# Render the three presets side by side in the lab: tools/trio.sh name yaw y dist ty [extra-eval]  -> <shots>/name.png
R=$(cd "$(dirname "$0")/.." && pwd); D=${SHOTS:-/tmp/claude-0/s/294831860602/scratchpad/shots/$(basename "$(dirname "$R")")}
N=$1; C='["eval","cam('"$2,$3,$4,$5"')"]'; X=${6:-0}
S='[["eval","'"$X"'"],'$C',["wait",700],["view","_ilse"],["eval","__api.loadPreset(\"brann\");'"$X"'"],'$C',["wait",700],["view","_brann"],["eval","__api.loadPreset(\"casimir\");'"$X"'"],'$C',["wait",700],["view","_cas"]]'
sh "$R/tools/v.sh" "" $N "$S"
cd "$D" && montage ${N}_ilse.png ${N}_brann.png ${N}_cas.png -gravity center -crop 560x700+0+0 +repage -tile 3x1 -geometry +2+2 $N.png
