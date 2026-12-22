#!/bin/sh
# usage: tools/v.sh "<query>" name '<steps>'   -> drive the Character Laboratory; shots go where g.sh puts them
PAGE=index.html LAB=1 sh "$(dirname "$0")/g.sh" "$@"
