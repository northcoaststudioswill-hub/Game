// Build: bundle the lab with esbuild, then inline it into one self-contained HTML file
// (dist/lab.html) that runs from file://, an artifact viewer or a phone with no server.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
mkdirSync('dist', { recursive: true });
const minify = !process.argv.includes('--dev');
await build({ entryPoints: ['src/lab/lab.js'], bundle: true, format: 'iife', minify, outfile: 'dist/lab.bundle.js', logLevel: 'warning', legalComments: 'none' });
const js = readFileSync('dist/lab.bundle.js', 'utf8').replace(/<\/script/gi, '<\\/script');
const html = readFileSync('index.html', 'utf8').replace('<script src="dist/lab.bundle.js"></script>', () => `<script>${js}</script>`);
writeFileSync('dist/lab.html', html);
console.log(`dist/lab.html ${(html.length / 1024).toFixed(0)} KiB`);
