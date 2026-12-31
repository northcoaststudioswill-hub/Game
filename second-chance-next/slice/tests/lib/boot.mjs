/* A whole game in Node: no browser, no picture, no waiting. boot('start') gives you the same SCN a page has. */
import fs from 'node:fs'; import path from 'node:path'; import { createGame } from '../../src/core/game.js'; import { ROOT } from '../../tools/scan.mjs';
export function boot(at = 'start', o = {}) {
  const game = createGame({ headless: true, params: { seed: o.seed || 1147 }, storage: o.storage, readFile: async n => new Uint8Array(fs.readFileSync(path.join(ROOT, 'assets', n))) });
  if (o.settings) for (const k in o.settings) game.settings.set(k, o.settings[k]); if (at) game.hooks.goto(at); return game.hooks;
}
