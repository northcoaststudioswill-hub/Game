// The Quiet Between: Vite build, step one.
// The game's source is still the prototype's src/ parts (engine, systems, levels) in manifest order. This config
// stitches them into one virtual module, exactly as prototype/build.js does, so nothing in the game changes. Later
// steps lift parts out into real modules one at a time; each lifted part simply leaves the manifest and gets imported.
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const PROTO = path.resolve(__dirname, '../prototype');
const SRC = path.join(PROTO, 'src');
const GAME_ID = 'virtual:qb-game', RESOLVED = '\0' + GAME_ID;

function stitch() {
  const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
  return manifest.map(p => fs.readFileSync(path.join(SRC, p), 'utf8')).join('')
    .replace("import * as THREE from './vendor/three.module.min.js';", "import * as THREE from 'three';");
}

function qbGame() {
  return {
    name: 'qb-game',
    resolveId(id) { return id === GAME_ID ? RESOLVED : null; },
    load(id) { if (id !== RESOLVED) return null; const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8')); for (const p of manifest) this.addWatchFile(path.join(SRC, p)); return stitch(); },
    // the page is the prototype's own index.html, with its script tag pointed at the Vite entry
    transformIndexHtml: { order: 'pre', handler() { return fs.readFileSync(path.join(PROTO, 'index.html'), 'utf8').replace('<script type="module" src="game.js"></script>', '<script type="module" src="/main.js"></script>'); } },
    handleHotUpdate({ file, server }) { if (file.startsWith(SRC)) { server.ws.send({ type: 'full-reload' }); return []; } },
  };
}

export default defineConfig({
  base: './', // relative paths, so the built folder works on any static host or as a claude.ai artifact
  plugins: [qbGame()],
  resolve: { alias: { three: path.join(PROTO, 'vendor/three.module.min.js') } },
  server: { port: 5173, fs: { allow: [path.resolve(__dirname, '..')] } },
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 2000, target: 'es2022' },
});
