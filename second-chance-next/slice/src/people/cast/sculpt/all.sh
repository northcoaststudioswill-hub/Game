#!/bin/sh
# every body again, three at a time: about a minute
cd "$(dirname "$0")" && printf '%s\n' ${@:-otis tally teddy iggy halt heavy heavy_b shoes red} | xargs -P 3 -I{} sh -c 'node {}.mjs | tail -1'
