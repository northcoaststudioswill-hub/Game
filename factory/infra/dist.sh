#!/bin/bash
# dist.sh <n>: freeze a copy of team n's game for publishing, and print its file list
cd /home/user/Game/factory; rm -rf dist/team$1; mkdir -p dist/team$1; cp -r teams/team$1/game/. dist/team$1/; rm -rf dist/team$1/lab dist/team$1/test
cd dist/team$1; find . -type f ! -name capabilities.json | sed 's|^\./||' | sort | python3 -c "
import sys,json;n='$1';print(json.dumps([{'as':l.strip(),'path':f'/home/user/Game/factory/dist/team{n}/'+l.strip()} for l in sys.stdin]))"
