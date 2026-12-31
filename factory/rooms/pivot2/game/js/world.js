// world.js (hollis): the ground you stand on, collision, litter, and the instance pass. Light, sky, water: sky.js (Tull).
import * as THREE from 'three';
import * as S from './state.js';
import { groundAt, landAt, noise, PLACE } from './world-ground.js';
import { makeGround } from './ground.js';
import { define, Item, draw, warm, stats, material } from './batch.js';
import { Builder } from './models-rig.js';
import * as nodes from './nodes.js';
import * as pieces from './pieces.js';
export { groundAt, landAt, shoreZ, PLACE } from './world-ground.js';
export { stats } from './batch.js';
export { heightAt, floors, addSolid, removeSolid, collide } from './nav.js';   // Whitcomb's: one truth for ground, decks, floors and solids

const G = S.G;
export const propMaterial = material;
let ground;
export function init() { ground = makeGround(G.scene); nodes.init(); pieces.init(); litter(); warm(); draw(); }
export function update(dt) { nodes.update(dt); pieces.update(dt); draw(); }

function litter() { // small things, never solid: stones, heaved salt plates, sheet metal
  let sd = 91; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, spots = (n, f) => { for (let i = 0, g = 0; i < n && g < n * 30; g++) { const x = R() * 396 - 198, z = R() * 372 - 198, l = landAt(x, z); if (Object.values(PLACE).some(p => Math.hypot(x - p.x, z - p.z) < p.r * .7)) continue; if (f(x, z, l) !== false) i++; } };
  let B = new Builder(); B.jit = .25; B.paint('#8d857a'); B.glow = [-1, 0, 0]; B.loft([[-.4, .5, .45], [0, .6, .5, .05], [.35, .3, .28, -.06]], 6); define('stone', B.geometry(false), null, { range: 48, lod: 0, shadow: false });
  B = new Builder(); B.jit = .12; B.paint('#e2dccb'); B.glow = [-1, 0, 0]; for (let k = 0; k < 2; k++) B.xf(Math.sin(k * 2.2) * .5, k * .04, Math.cos(k * 2.2) * .5, k * 9 - 9, k * 47, 9 - k * 12).loft([[-.1, .62, .44], [.02, .64, .46, .03], [.05, .56, .39, .02]], 6); define('plate', B.geometry(false), null, { range: 55, lod: 16 });
  B = new Builder(); B.paint('#8a5a42').box(1.4, .05, 1, .8, .9, .3); B.paint('#6d7674').xf(.1, .05, .3).box(1.3, .06, .08); define('sheet', B.geometry(false), null, { range: 50, lod: 14 });
  spots(330, (x, z) => { const s = .1 + Math.pow(R(), 4) * .6; new Item('stone', x, groundAt(x, z) + s * .1, z, R() * 6.28, s); });
  spots(230, (x, z, l) => { if (l > .1 || noise(x * .05 + 11, z * .05) < .4) return false; const it = new Item('plate', x, groundAt(x, z) + .02, z, R() * 6.28, .3 + R() * R() * .9); it.rx = (R() - .5) * .4; it.rz = (R() - .5) * .4; });
  spots(90, (x, z) => { const it = new Item('sheet', x, groundAt(x, z) + .04, z, R() * 6.28, .4 + R() * .8); it.rx = R() * .6 - .3; it.rz = R() * .6 - .3; });
}

export function setHome() {}
export function setGate() {}
export { addGlow, removeGlow } from './sky.js';
