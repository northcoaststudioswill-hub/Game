// Bundles src/ into one self-contained index.html.
import { build } from 'esbuild';
import fs from 'node:fs';

const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const shell = fs.readFileSync('src/shell.html', 'utf8');
fs.writeFileSync('index.html', shell.replace('/*BUNDLE*/', () => js));
console.log('index.html', Math.round(fs.statSync('index.html').size / 1024) + ' KB');
