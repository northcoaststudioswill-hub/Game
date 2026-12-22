// Nobody may be hurt by something standing behind something else. When a big body is between the camera and you, or between the
// camera and whoever is about to strike, it opens up in dots there. batch.js does the opening; this decides where.
import * as THREE from 'three';
import { G, damp } from './gfx.js';
const v = new THREE.Vector3(),
  size = new THREE.Vector2(),
  k = [0, 0],
  at = [null, null];
// is o = { x, z, r, h } between the camera and (x, y, z)?
function covers(cam, o, x, y, z) {
  const c = cam.position,
    dx = x - c.x,
    dz = z - c.z,
    L = Math.hypot(dx, dz),
    f = ((o.x - c.x) * dx + (o.z - c.z) * dz) / L; // how far along the line of sight it stands
  if (f > L - 0.35 || f < 1) return false;
  const off = Math.abs((o.x - c.x) * dz - (o.z - c.z) * dx) / L;
  return off < o.r * 0.95 && c.y + ((y - c.y) * (f + o.r * 0.6)) / L < o.h;
}
function put(i, cam, q, on, dt, R) {
  k[i] = damp(k[i], on ? 1 : 0, on ? 13 : 7, dt);
  const s = G.uSee.value[i];
  if (k[i] < 0.03 || !q) return void (s.w = 0);
  const e = cam.matrixWorldInverse.elements;
  v.set(q.x, q.y, q.z);
  const depth = -(e[2] * v.x + e[6] * v.y + e[10] * v.z + e[14]);
  v.project(cam);
  s.set((v.x * 0.5 + 0.5) * size.x, (v.y * 0.5 + 0.5) * size.y, depth - 0.55, 0);
  s.w = (k[i] * R * size.y) / (2 * Math.tan((cam.fov * Math.PI) / 360) * depth);
}
// you: { x, z } or null. big: bodies that can hide somebody. foes: those about to strike
export function see(renderer, cam, you, big, foes, dt) {
  renderer.getDrawingBufferSize(size);
  let on = false;
  if (you) {
    on = big.some((o) => covers(cam, o, you.x, 0.8, you.z));
    at[0] = { x: you.x, y: 0.85, z: you.z };
  }
  put(0, cam, at[0], on, dt, 1.35);
  const f = foes.find((e) => big.some((o) => o.e !== e.e && o.r > e.r * 1.15 && covers(cam, o, e.x, 1, e.z)));
  if (f) at[1] = { x: f.x, y: 1, z: f.z };
  put(1, cam, at[1], !!f, dt, 1.2 + (f ? f.r * 0.5 : 0.3));
}
export const TALL = {
  abbot: 3,
  cook: 3.2,
  toad: 3.1,
  puppet: 2.6,
  first: 3,
  lamp: 3.4,
  reed: 3.2,
  moth: 3.2,
  shell: 1.9,
  urchin: 1.9,
  bell: 2.4,
};
export function seeFight(renderer, cam, sim, dt) {
  const big = [],
    foes = [];
  for (const e of sim.enemies) {
    if (e.st === 'dead' || e.off || e.y < -0.5) continue;
    if (e.r >= 0.7 || e.master) big.push({ e, x: e.x, z: e.z, r: Math.max(e.r, 0.8), h: TALL[e.k] || (e.master ? 2.8 : 2) });
    if (e.atk && (e.st === 'glint' || e.st === 'pre')) {
      const E = e.atk.s.echo;
      foes.push({ e, x: E ? e.ex : e.x, z: E ? e.ez : e.z, r: e.r });
    }
  }
  see(renderer, cam, sim.p, big, foes, dt);
}
