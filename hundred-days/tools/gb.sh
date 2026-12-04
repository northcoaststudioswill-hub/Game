#!/bin/sh
cd /home/user/Game/hundred-days && npx esbuild src/game/game.js --bundle --outfile=dist/game.bundle.js --format=iife --log-level=warning
