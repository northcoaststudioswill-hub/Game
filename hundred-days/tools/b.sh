#!/bin/sh
cd /home/user/Game/hundred-days && npx esbuild src/lab/lab.js --bundle --outfile=dist/lab.bundle.js --format=iife --log-level=warning
