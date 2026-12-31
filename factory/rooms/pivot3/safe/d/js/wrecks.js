// wrecks.js (whitcomb): what lies on the seabed when the sea is out. Drawn from the parts in map.js, so every plate you see is one you can walk into.
import { G } from './state.js';
import { WRECKS, wreckAt } from './map.js';
import { groundAt } from './world-ground.js';
import { Builder } from './models-rig.js';
import { material } from './batch.js';
import * as THREE from 'three';

const D = 57.2958; let sd = 31; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, J = k => (R() - .5) * 2 * k;
const PAINT = { hull: [['#7a2f28', '#22343c'], ['#2c5560', '#7a2f28'], ['#8a6a2c', '#22343c']], stack: ['#a4502e', '#2f6c74', '#c39a3a', '#7d8a8c', '#6d2f3a'], tram: ['#d8d2c0', '#2f7f86'] };
function plate(B, x, y, z, yaw, w, h, d, tilt = 0) { B.xf(x, y + h / 2, z, 0, yaw * D, tilt * D).box(w, h, d, 1, 1, .02); }
function hull(B, w, i) { // ribs, strakes, a torn keel; the plating leans out like a real side
  const [low, up] = PAINT.hull[i % 3];
  for (const q of w.parts) {
    const c = wreckAt(w, q.x, q.z), yaw = w.yaw + (q.yaw || 0), along = q.hz > q.hx, L = (along ? q.hz : q.hx) * 2, face = yaw + (along ? 0 : Math.PI / 2), n = Math.max(1, Math.round(L / 1.9)), cs = Math.cos(face), sn = Math.sin(face), g = groundAt(c.x, c.z) - .5, side = q.x < 0 ? 1 : -1, lean = along ? side * .17 : 0;
    for (let k = 0; k < n; k++) { const t = (k + .5) / n * L - L / 2, x = c.x + sn * t, z = c.z + cs * t, torn = R(), h = 3.7 * (torn < .16 ? .45 + R() * .3 : .92 + R() * .12); B.paint(low); plate(B, x, g, z, face, .3, h * .5, L / n * .985, lean); B.paint(up); plate(B, x - cs * lean * h * .5, g + h * .5, z + sn * lean * h * .5, face, .24, h * .5, L / n * .985, lean);
      B.paint('#3a3f42'); const X = c.x + sn * (t + L / n / 2), Z = c.z + cs * (t + L / n / 2); B.xf().strut([X, g, Z], [X - cs * lean * 4.6, g + 4.1 + R() * .7, Z + sn * lean * 4.6], .13, .08, 5); }
  }
  const at = (x, z) => { const c = wreckAt(w, x, z); return [c.x, groundAt(c.x, c.z), c.z]; }; B.paint('#2a2e30'); for (let k = -5; k < 6; k++) { const a = at(-3.4, k * 2.1), b = at(3.4, k * 2.1); if (R() < .75) B.xf().strut([a[0], a[1] + .1, a[2]], [b[0], b[1] + .1, b[2]], .12, .12, 4); }
  const m = at(1.2, 8.5); B.paint('#8d9496'); B.xf().strut([m[0], m[1] - .3, m[2]], [m[0] + 4, m[1] + 8.5, m[2] - 1.5], .24, .1, 6); B.strut([m[0] + 2, m[1] + 4.1, m[2] - .75], [m[0] + 4.2, m[1] + 3.6, m[2] + 1.6], .09, .06, 5); B.paint('#ffd08a', 1.5); B.xf(m[0] + 4, m[1] + 8.5, m[2] - 1.5).box(.3, .3, .3);
  const f = at(-6.6, -9); B.paint('#8d9496'); B.xf(f[0], f[1] + 1, f[2], 90, w.yaw * D + 90, 0).loft([[-.2, .3, .3], [.2, .3, .3]], 8); for (let k = 0; k < 4; k++) B.xf(f[0], f[1] + 1.1, f[2], k * 90 + 20, w.yaw * D, 0).box(.16, 2.2, .7, 1, 1, .1); // the screw
}
function stack(B, w) {
  w.parts.forEach((q, i) => { const c = wreckAt(w, q.x, q.z), yaw = w.yaw + (q.yaw || 0), g = groundAt(c.x, c.z) - .25, cs = Math.cos(yaw), sn = Math.sin(yaw), two = i === 0 || i === 3; for (let lv = 0; lv < (two ? 2 : 1); lv++) { const col = PAINT.stack[(i + lv * 2) % 5], y = g + lv * 2.65, a = yaw + lv * .16; B.paint(col); plate(B, c.x, y, c.z, a, 2.44, 2.6, 6, lv ? .03 : 0);
      const ca = Math.cos(a), sa = Math.sin(a); B.paint('#2a2e30'); for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const t = -2.6 + k * .65; plate(B, c.x + ca * s * 1.24 + sa * t, y + .16, c.z - sa * s * 1.24 + ca * t, a, .05, 2.26, .2); } B.paint('#d9a62a'); for (const s of [-1, 1]) plate(B, c.x + sa * s * 3.02, y + .3, c.z + ca * s * 3.02, a, 2.1, .16, .05); B.paint('#c9cdca'); for (const s of [-.4, .4]) plate(B, c.x + sa * 3.04 + ca * s, y + .2, c.z + ca * 3.04 - sa * s, a, .06, 2.2, .06); } });
}
function tram(B, w) {
  w.parts.forEach((q, i) => { const c = wreckAt(w, q.x, q.z), yaw = w.yaw + (q.yaw || 0), g = groundAt(c.x, c.z) - .3, roll = (i ? 14 : -7); B.paint(PAINT.tram[0]); B.xf(c.x, g + 1.4, c.z, 90, yaw * D, roll).loft([[-5, 1.05, .95], [-4.6, 1.4, 1.35], [4.6, 1.4, 1.35], [5, 1.05, .95]], 10); B.paint(PAINT.tram[1]); B.loft([[-4.4, 1.42, .3], [4.4, 1.42, .3]], 10, { cap: 0 });
    const cs = Math.cos(yaw), sn = Math.sin(yaw); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const t = -3.7 + k * 1.48; if (R() < .15) continue; const on = R() < .1; B.paint(on ? '#ffd08a' : '#12181b', on ? 1.2 : 0); plate(B, c.x + cs * s * 1.33 + sn * t, g + 1.55, c.z - sn * s * 1.33 + cs * t, yaw, .1, .62, 1.05); } B.paint('#3a3f42'); for (const t of [-3, 3]) plate(B, c.x + sn * t, g - .1, c.z + cs * t, yaw, 1.7, .5, 1.3); });
}
/** pure: geometry for all wrecks, one mesh each so the camera can cull them */
export function build() { sd = 31; return WRECKS.map((w, i) => { const B = new Builder(); B.jit = .05; ({ hull, stack, tram })[w.kind](B, w, i);
  B.paint('#6f7c80'); for (let k = 0; k < 9; k++) { const a = R() * 6.28, d = w.r * (.7 + R() * .6), x = w.x + Math.sin(a) * d, z = w.z + Math.cos(a) * d; plate(B, x, groundAt(x, z) - .03, z, R() * 6, .4 + R() * 1.3, .08, .3 + R() * .8, J(.25)); } return B.geometry(false); }); }
let done = false;
export function init() { if (done) return; done = true; for (const g of build()) { g.computeBoundingSphere(); const m = new THREE.Mesh(g, material()); m.castShadow = m.receiveShadow = true; m.name = 'wreck'; G.scene.add(m); } }
