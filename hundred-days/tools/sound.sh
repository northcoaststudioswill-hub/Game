#!/bin/sh
# Render the game's sound to WAV files, offline, with the code that plays it in the game.
#   tools/sound.sh list                                  what there is
#   tools/sound.sh check                                 the harmony on paper, with anything that breaks a rule
#   tools/sound.sh cue <name> out.wav '{"ch":5,"hour":8,"secs":60,"seed":3}'
#   tools/sound.sh instrument <name> out.wav '{"notes":[62,69]}'
#   tools/sound.sh foley <name,name|all> out.wav         voices "<line>" out.wav        turning out.wav '{"beats":14}'
#   tools/sound.sh scene out.wav '{"day":80,"hour":21,"pos":[3,7],"walk":1,"rain":1,"room":"tavern","speak":"Hello."}'
#   tools/sound.sh all <folder>                          every cue, chapter and ending
# Next to each WAV is a JSON of what was scheduled. NOBUILD=1 skips bundling.
cd "$(dirname "$0")/.." || exit 1
[ -n "$NOBUILD" ] || npx esbuild tools/sound.js --bundle --outfile=dist/sound.tool.js --format=iife --log-level=warning || exit 1
R="node tools/sound.cjs"; A=$2; O=$3; J=${4:-'{}'}
case "$1" in
  list) $R - names;; check) $R - check;; timing) $R - timing;;
  cue|instrument) $R "$O" "$1" "$A" "$J";;
  foley) [ "$A" = all ] && N='[]' || N="[\"$(echo "$A" | sed 's/,/","/g')\"]"; $R "$O" foley "$N" "$J";;
  voices) $R "$O" voices "$A" "$J";;
  scene|turning) $R "$A" "$1" "${3:-'{}'}";;
  all) for c in 1 2 3 4 5 6; do $R "$A/theme-ch$c.wav" cue world "{\"ch\":$c,\"secs\":75,\"seed\":2}"; done
    for c in title card sad warm rescue saved late lamp lamped winding lantern vigil tavern dance hands days spring nobody list shares need; do $R "$A/$c.wav" cue $c '{"secs":80,"ch":4}'; done;;
  *) sed -n 2,12p "$0";;
esac
