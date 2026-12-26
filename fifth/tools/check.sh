#!/bin/bash
# Leader's gate: parse every source file and look for code swallowed by a // comment (JS and shader strings alike).
cd "$(dirname "$0")/.."; bad=0; for f in $(find game/src -name '*.js'); do node --check --input-type=module < "$f" 2>/dev/null || { echo "PARSE $f"; bad=1; }; done
grep -nE '//[^"'"'"'`]*[;}] *(else|if|for|const|let|return|float|vec[234]|gl_|[a-zA-Z_.]+ *[-+*/]?=)[^=]' -r game/src --include=*.js | grep -v "http" | cut -c1-200 && echo "^ look: code behind a comment?"; exit $bad
