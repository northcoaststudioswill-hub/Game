#!/usr/bin/env node
// Build: stitch src/ (in manifest order) into game.js, then make the single-file build with Three inlined.
// Edit the files in src/, never game.js. Run: node build.js   (from quiet-between/prototype)
const fs = require('fs'), path = require('path'), here = __dirname;
const manifest = JSON.parse(fs.readFileSync(path.join(here, 'src/manifest.json'), 'utf8'));
const game = manifest.map(p => fs.readFileSync(path.join(here, 'src', p), 'utf8')).join('');
fs.writeFileSync(path.join(here, 'game.js'), game);
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8'), three = fs.readFileSync(path.join(here, 'vendor/three.module.min.js'));
const map = `<script type="importmap">{"imports":{"three":"data:text/javascript;base64,${three.toString('base64')}"}}</script>`;
const inline = game.replace("import * as THREE from './vendor/three.module.min.js';", "import * as THREE from 'three';").replace(/<\/script>/g, '<\\/script>');
const tag = '<script type="module" src="game.js"></script>'; if (!html.includes(tag)) throw new Error('index.html has no game.js script tag');
fs.writeFileSync(path.join(here, 'play-single-file.html'), html.replace(tag, () => `${map}\n<script type="module">\n${inline}\n</script>`));
console.log(`game.js: ${manifest.length} parts, ${game.split('\n').length} lines · play-single-file.html rebuilt`);
