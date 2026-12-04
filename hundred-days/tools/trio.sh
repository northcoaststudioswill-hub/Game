#!/bin/sh
# Render the three presets at a camera: tools/trio.sh name yaw y dist ty [extra-eval]
N=$1; Y=$2; CY=$3; DI=$4; TY=$5; X=${6:-0}
S='[["eval","'"$X"'"],["eval","cam('$Y','$CY','$DI','$TY')"],["wait",700],["view","_ilse"],["eval","__api.loadPreset(\"brann\");'"$X"'"],["wait",700],["view","_brann"],["eval","__api.loadPreset(\"casimir\");'"$X"'"],["wait",700],["view","_cas"]]'
/home/user/Game/hundred-days/tools/v.sh "" $N "$S"
cd /tmp/claude-0/s/294831860602/scratchpad/lab && for f in ilse brann cas; do convert ${N}_$f.png -gravity center -crop ${7:-560}x760+0+0 +repage ${N}_c$f.png; done; montage ${N}_cilse.png ${N}_cbrann.png ${N}_ccas.png -tile 3x1 -geometry +2+2 $N.png; rm ${N}_c*.png
