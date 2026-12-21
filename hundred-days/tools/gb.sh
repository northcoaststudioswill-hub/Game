#!/bin/sh
cd "$(dirname "$0")/.." && npx esbuild src/game/game.js --bundle --outfile=dist/game.bundle.js --format=iife --log-level=warning
