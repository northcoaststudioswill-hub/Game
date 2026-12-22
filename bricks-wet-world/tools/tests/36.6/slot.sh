#!/bin/bash
# slot.sh <seconds> <cmd...>: runs one browser job in the first free of 3 slots, killed after <seconds>
D=/tmp/claude-0/s/082809106407/scratchpad/det;T=$1;shift
while true;do for i in 1 2 3;do exec 9>"$D/.slot$i";if flock -n 9;then exec timeout "$T" "$@" 9>&9;fi;done;sleep 1;done
