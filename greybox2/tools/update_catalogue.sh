#!/bin/sh
# The catalogue's update path, step 3: check the scan lines, pack the data, build, rewrite CATALOG.md, test.
# (Step 1 is node tools/rescan.js, step 2 the scan jobs in catalogue/RESCAN.md.)
set -e
cd "$(dirname "$0")/.."
node tools/catalogue_check.js
node tools/import_library.js
python3 build.py
node tools/catalogue.js
node tests/run.js 58 59 60
echo "Catalogue updated. Look at pictures of anything new, then: node tools/rescan.js --mark"
