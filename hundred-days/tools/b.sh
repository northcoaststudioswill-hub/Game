#!/bin/sh
cd "$(dirname "$0")/.." && npx esbuild src/lab/lab.js --bundle --outfile=dist/lab.bundle.js --format=iife --log-level=warning
