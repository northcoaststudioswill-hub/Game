// three.js r170 (MIT). The published page has no vendor/ folder, so the engine comes from a CDN: jsdelivr
// first, unpkg if that fails or stalls. Same file on both (npm three@0.170.0). Every module imports THREE
// from here, so one CDN being down or blocked no longer stops the game. Needs no import map, so older
// iPhones (before Safari 16.4) load it too. build.py swaps this file for the inlined vendor copy.
const FILE = '/three@0.170.0/build/three.module.min.js';
const SOURCES = ['https://cdn.jsdelivr.net/npm' + FILE, 'https://unpkg.com' + FILE];
const WAIT = 20000; // a source that hasn't answered by then counts as failed

const timeout = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('timed out')), ms));

let THREE = null;
const errs = [];
for (const url of SOURCES) {
  try {
    THREE = await Promise.race([import(url), timeout(WAIT)]);
    break;
  } catch (e) {
    errs.push(url.split('/')[2] + ': ' + (e && e.message || e));
  }
}
if (!THREE) throw new Error('Couldn\'t download the 3D engine (three.js). ' + errs.join('; '));

export default THREE;
