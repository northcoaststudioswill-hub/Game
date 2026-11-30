#!/usr/bin/env node
// Prototype build (no npm needed): stitch src/ into game.js, copy the lifted levels next to it, and make the single
// file with Three and every lifted level inlined. The Vite build (../web) uses the same stitch. Run: node build.js
const fs = require('fs'), path = require('path'), here = __dirname, { stitch, LEVELS, SYSTEMS, systemModules } = require('../tools/stitch.cjs');
const { game, mods, names, parts } = stitch('proto');
fs.writeFileSync(path.join(here, 'game.js'), game);
fs.rmSync(path.join(here, 'levels'), { recursive: true, force: true }); fs.mkdirSync(path.join(here, 'levels'));
for (const m of mods) fs.copyFileSync(path.join(LEVELS, m + '.js'), path.join(here, 'levels', m + '.js'));
fs.rmSync(path.join(here, 'systems'), { recursive: true, force: true }); fs.mkdirSync(path.join(here, 'systems'));
for (const m of systemModules()) fs.copyFileSync(path.join(SYSTEMS, m + '.js'), path.join(here, 'systems', m + '.js'));
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8'), b64 = f => fs.readFileSync(f).toString('base64');
const imports = { three: `data:text/javascript;base64,${b64(path.join(here, 'vendor/three.module.min.js'))}` };
for (const m of mods) imports[`qb-level/${m}.js`] = `data:text/javascript;base64,${b64(path.join(LEVELS, m + '.js'))}`;
const inline = game.replace(/const QB_SYSTEMS = \{[\s\S]*?\n\};/, 'const QB_SYSTEMS = {}; // the single file carries no assets, so no asset-driven systems').replace("import * as THREE from './vendor/three.module.min.js';", "import * as THREE from 'three';").replace(/<\/script>/g, '<\\/script>');
const tag = '<script type="module" src="game.js"></script>'; if (!html.includes(tag)) throw new Error('index.html has no game.js script tag');
fs.writeFileSync(path.join(here, 'play-single-file.html'), html.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/, '').replace(tag, () => `<script type="importmap">${JSON.stringify({ imports })}</script>\n<script type="module">\n${inline}\n</script>`));
console.log(`game.js: ${parts} parts, ${names} names in the context · lifted levels: ${mods.join(', ') || 'none'} · play-single-file.html rebuilt`);
