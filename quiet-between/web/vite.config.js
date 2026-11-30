// The Quiet Between: Vite build, step one.
// The game's source is the prototype's src/ parts, plus lifted modules in ../game/ (tools/stitch.cjs).
// The prototype's src/ parts (engine, systems, levels) in manifest order. This config
// stitches them into one virtual module, exactly as prototype/build.js does, so nothing in the game changes. Later
// steps lift parts out into real modules one at a time; each lifted part simply leaves the manifest and gets imported.
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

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

export default defineConfig({
  base: './', // relative paths, so the built folder works on any static host or as a claude.ai artifact
  plugins: [qbGame()],
  resolve: { alias: [{ find: /^three$/, replacement: path.join(PROTO, 'vendor/three.module.min.js') }, { find: /^three\/addons\/(.*)$/, replacement: path.join(PROTO, 'vendor/addons/$1') }, { find: /^@pixiv\/three-vrm$/, replacement: path.join(PROTO, 'vendor/three-vrm.module.min.js') }] },
  publicDir: path.join(PROTO, 'assets'), // models and other assets, copied as they are
  server: { port: 5173, fs: { allow: [path.resolve(__dirname, '..')] } },
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 2000, target: 'es2022' },
});
