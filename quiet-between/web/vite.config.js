// The Quiet Between: Vite build, step one.
// The game's source is the prototype's src/ parts, plus lifted modules in ../game/ (tools/stitch.cjs).
// The prototype's src/ parts (engine, systems, levels) in manifest order. This config
// stitches them into one virtual module, exactly as prototype/build.js does, so nothing in the game changes. Later
// steps lift parts out into real modules one at a time; each lifted part simply leaves the manifest and gets imported.
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

import { createRequire } from 'node:module';
const { stitch, LEVELS } = createRequire(import.meta.url)('../tools/stitch.cjs');
const PROTO = path.resolve(__dirname, '../prototype');
const SRC = path.join(PROTO, 'src');
const GAME_ID = 'virtual:qb-game', RESOLVED = '\0' + GAME_ID;


function qbGame() {
  return {
    name: 'qb-game',
    resolveId(id) { return id === GAME_ID ? RESOLVED : null; },
    load(id) { if (id !== RESOLVED) return null; const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8')); for (const p of manifest) this.addWatchFile(path.join(SRC, p)); return stitch('vite').game; },
    // the page is the prototype's own index.html, with its script tag pointed at the Vite entry
    transformIndexHtml: { order: 'pre', handler() { return fs.readFileSync(path.join(PROTO, 'index.html'), 'utf8').replace('<script type="module" src="game.js"></script>', '<script type="module" src="/main.js"></script>'); } },
    handleHotUpdate({ file, server }) { if (file.startsWith(SRC) || file.startsWith(LEVELS) || file.startsWith(path.resolve(__dirname, '../game'))) { server.ws.send({ type: 'full-reload' }); return []; } },
  };
}

// Nine hundred recordings are nine hundred requests, and more files than a page can be published with in one go. So the build
// lays them end to end in packs of about 700 KB, neighbours together, and index.json says where each one is ("at").
// The names carry a hash, so a new build never mixes with an old one still in somebody's cache.
function packAudio(limit = 700e3) {
  return { name: 'qb-pack-audio', apply: 'build', closeBundle() {
    const dir = path.resolve(__dirname, 'dist/audio'), file = path.join(dir, 'index.json'); if (!fs.existsSync(file)) return;
    const idx = JSON.parse(fs.readFileSync(file, 'utf8')), at = {}, groups = { voice: Object.values(idx.voice).map(v => v[0]), effort: Object.values(idx.effort || {}).flat() };
    for (const n of Object.keys(idx.sfx)) { const k = /^(\w\w)-/.exec(n); (groups['s-' + (k ? k[1] : 'all')] ||= []).push(...idx.sfx[n].f); }
    let packs = 0; for (const [g, files] of Object.entries(groups)) { let cur = [], size = 0, i = 0;
      const flush = () => { if (!cur.length) return; const b = Buffer.concat(cur.map(c => c[1])), name = `pack-${g}-${String(i++).padStart(2, '0')}-${crypto.createHash('sha1').update(b).digest('hex').slice(0, 8)}.mp3`; let o = 0; for (const [f, d] of cur) { at[f] = [name, o, d.length]; o += d.length; } fs.writeFileSync(path.join(dir, name), b); packs++; cur = []; size = 0; };
      for (const f of new Set(files)) { if (at[f]) continue; const d = fs.readFileSync(path.join(dir, f)); if (size && size + d.length > limit) flush(); cur.push([f, d]); size += d.length; } flush(); }
    for (const f of Object.keys(at)) fs.unlinkSync(path.join(dir, f)); idx.at = at; fs.writeFileSync(file, JSON.stringify(idx)); console.log(`audio: ${Object.keys(at).length} recordings in ${packs} packs`);
  } };
}

export default defineConfig({
  base: './', // relative paths, so the built folder works on any static host or as a claude.ai artifact
  plugins: [qbGame(), packAudio()],
  resolve: { alias: [{ find: /^three$/, replacement: path.join(PROTO, 'vendor/three.module.min.js') }, { find: /^three\/addons\/(.*)$/, replacement: path.join(PROTO, 'vendor/addons/$1') }, { find: /^@pixiv\/three-vrm$/, replacement: path.join(PROTO, 'vendor/three-vrm.module.min.js') }] },
  publicDir: path.join(PROTO, 'assets'), // models and other assets, copied as they are
  server: { port: 5173, fs: { allow: [path.resolve(__dirname, '..')] } },
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 2000, target: 'es2022' },
});
