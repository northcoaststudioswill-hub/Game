// whitcomb. The map as the rest of the game sees it: MAP, its dressing (pieces for view.addStatic), zone changes.
// Footprints and placement live in mapdata.js. Nothing here collides that is not in mapdata.js.
import * as D from './mapdata.js';
import { updateDoors } from './doors.js';
import { updateShrines } from './shrines.js';
import { initNodes, updateNodes } from './nodes.js';

const zoneInfo = D.ZONES.map(q => { const n = q.poly.length, x = q.poly.reduce((a, p) => a + p[0], 0) / n, z = q.poly.reduce((a, p) => a + p[1], 0) / n; return { id: q.id, name: q.name, x, z, r: Math.max(...q.poly.map(p => Math.hypot(p[0] - x, p[1] - z))), poly: q.poly, ground: q.ground }; });
const asBox = m => ({ x: (m.x1 + m.x2) / 2, z: (m.z1 + m.z2) / 2, hx: Math.hypot(m.x2 - m.x1, m.z2 - m.z1) / 2 + m.w, hz: m.w, ry: Math.atan2(-(m.z2 - m.z1), m.x2 - m.x1), h: m.h });
export const MAP = {
  bounds: { x0: D.BOUNDS.x0, x1: D.BOUNDS.x1, z0: D.BOUNDS.z0, z1: D.BOUNDS.z1 },
  spawn: { x: D.SPAWN.x, z: D.SPAWN.z, a: D.SPAWN.yaw },
  firstEcho: { x: D.FIRST_ECHO.x, z: D.FIRST_ECHO.z, a: D.FIRST_ECHO.yaw },
  enemies: D.SPAWNS.map(e => ({ id: e.id, kind: e.kind, x: e.x, z: e.z, a: e.yaw, leash: e.leash })),
  nodes: D.NODES.map(n => ({ id: n.id, type: n.kind, tier: n.amt, x: n.x, z: n.z, r: n.r })),
  arenas: Object.fromEntries(D.ARENAS.map(a => [a.id, { x: a.x, z: a.z, r: a.r, bossAt: a.bossAt, enter: a.enter, outside: a.outside, mouth: asBox(a.mouth) }])),
  shrines: D.SHRINES, doors: D.DOORS, plots: D.PLOTS, raidFrom: D.RAID_FROM, zones: zoneInfo, landmarks: D.LANDMARKS,
};
export const canBuild = D.canBuild, inArena = D.inArena;
export const zoneAt = (x, z) => { const q = D.zoneAt(x, z); return zoneInfo.find(i => i.id === q.id); };

let seed = 9; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, J = k => (R() - .5) * 2 * k;
const P = (shape, mat, x, y, z, sx, sy, sz, o = {}) => ({ shape, mat, x, y, z, sx, sy, sz, rx: 0, ry: 0, rz: 0, tall: y + sy / 2 > 2.2, ...o });
/** Walk a segment in steps of about `len`: fn(x, z, ry, stepLength, i). ry turns local +x along the segment. */
function along(s, len, fn) {
  const dx = s.x2 - s.x1, dz = s.z2 - s.z1, L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / len)), ry = Math.atan2(-dz, dx);
  for (let i = 0; i < n; i++) { const t = (i + .5) / n; fn(s.x1 + dx * t, s.z1 + dz * t, ry, L / n, i, -dz / L, dx / L); }
}
const dress = {
  rim(s, out) {
    along(s, 4.6, (x, z, ry, l, i, nx, nz) => {
      const h = 4 + R() * 5; out.push(P('rock', 'basalt', x, h * .32, z, l * 1.35, h, 4.2 + R() * 1.6, { ry: ry + J(.4) }));
      const q = D.inPoly(x + nx * 5, z + nz * 5, D.RIM) ? -1 : 1, H = 8 + R() * 8; out.push(P('rock', 'basalt', x + nx * q * 5.5, H * .3, z + nz * q * 5.5, l * 1.9, H, 7, { ry: J(3) }));
    });
  },
  tether(s, out) { // the elevator cable: three strands in clamps, half sunk, armour sprung off it
    along(s, 6.2, (x, z, ry, l, i, nx, nz) => {
      const y = 1.55 + J(.12), lay = { ry: ry + J(.02), rz: -Math.PI / 2 };
      out.push(P('cyl', 'tether', x, y, z, 2.9, l * 1.03, 2.9, { ...lay, tall: true }), P('cyl', 'cable', x + nx * .5, 3.35, z + nz * .5, 1.25, l * 1.03, 1.25, { ...lay, tall: true }), P('cyl', 'cable', x - nx * .75, 3.1, z - nz * .75, .9, l * 1.03, .9, { ...lay, tall: true }));
      const c = Math.cos(ry), k = -Math.sin(ry), ex = x + c * l / 2, ez = z + k * l / 2;
      out.push(P('box', 'bone', ex, 1.9, ez, .7, 3.9, 3.5, { ry, tall: true }), P('box', 'bone', ex, 3.95, ez, 1.05, .5, 2.4, { ry, tall: true }));
      if (R() < .55) { const q = R() < .5 ? 1 : -1; out.push(P('box', 'hull', x + nx * q * 1.75, 1.1, z + nz * q * 1.75, 2 + R() * 1.6, 2.4, .16, { ry, rx: q * (.35 + R() * .3) })); }
    });
  },
  hull(s, out) {
    along(s, 2.7, (x, z, ry, l, i, nx, nz) => {
      const h = s.h * (R() < .16 ? .5 : .82 + R() * .22), c = Math.cos(ry) * l / 2, k = -Math.sin(ry) * l / 2;
      out.push(P('box', R() < .2 ? 'bone' : 'hull', x, h / 2, z, l * .96, h, s.w * 1.1, { ry: ry + J(.03), rz: J(.015) }));
      out.push(P('box', 'steel', x + c, s.h * .54, z + k, .34, s.h * 1.08, s.w * 2 + .24, { ry }));
      if (R() < .6) out.push(P('box', 'steel', x, h * (.3 + R() * .4), z + (nz ? .02 : 0), l * .9, .16, s.w * 1.1 + .2, { ry }));
      if (R() < .3) out.push(P('box', 'hull', x + nx * (s.w + .7) * (R() < .5 ? 1 : -1), .12, z + nz * (s.w + .7), 1.2, .14, .9, { ry: J(3), rx: J(.15) }));
    });
  },
  ring(s, out) {
    along(s, 4, (x, z, ry, l) => {
      const c = Math.cos(ry) * l / 2, k = -Math.sin(ry) * l / 2;
      out.push(P('box', 'hull', x, .8, z, l, 1.6, s.w * 1.7, { ry }), P('box', 'bone', x, 1.72, z, l * 1.02, .28, s.w * 2.1, { ry }), P('box', 'steel', x + c, 1.4, z + k, .7, 2.8, s.w * 2.4, { ry }));
    });
  },
  shard(s, out) {
    along(s, 3, (x, z, ry, l) => {
      const h = s.h * (.7 + R() * .5), w = D.LANDMARKS[0], ox = x - w.x, oz = z - w.z, d = Math.hypot(ox, oz), lean = .22;
      const q = (Math.sin(ry) * ox + Math.cos(ry) * oz) / d > 0 ? 1 : -1; // lean the petals outward
      out.push(P('box', 'bone', x + ox / d * h * .1, h / 2, z + oz / d * h * .1, l * 1.04, h, .3, { ry, rx: q * lean, tall: true }), P('box', 'steel', x + ox / d * .55, h * .42, z + oz / d * .55, .22, h * .95, .5, { ry, rx: q * lean, tall: true }));
      if (R() < .5) out.push(P('box', 'bone', x - ox / d * (3 + R() * 3), .1, z - oz / d * (3 + R() * 3), 1 + R() * 1.6, .1, .8 + R(), { ry: J(3), rx: J(.08) }));
    });
  },
  wreck(s, out) {
    along(s, 3.4, (x, z, ry, l, i) => {
      out.push(P('box', i % 2 ? 'bone' : 'hull', x, 1, z, l * .98, 1.9 + R() * .5, 1.6, { ry: ry + J(.06), rz: J(.06) }), P('box', 'steel', x, 2.05, z, l * .5, .5, 1.1, { ry: ry + J(.2), rx: J(.2) }));
    });
  },
  rock(s, out) { out.push(P('rock', 'basalt', s.x, s.h * .36, s.z, s.r * 2.1, s.h * 1.25, s.r * 2.1, { ry: J(3) })); for (let i = 0; i < 3; i++) { const a = R() * 6.28, r = s.r + .3 + R() * .8, k = .4 + R() * .7; out.push(P('rock', 'basalt', s.x + Math.sin(a) * r, k * .25, s.z + Math.cos(a) * r, k, k, k, { ry: J(3) })); } },
  mast(s, out) {
    const h = s.h, lean = J(.05); out.push(P('cyl', 'steel', s.x, h / 2, s.z, s.r * .55, h, s.r * .55, { rz: lean, tall: true }), P('box', 'hull', s.x, .35, s.z, s.r * 2, .7, s.r * 2, { ry: J(1) }));
    for (let i = 0; i < (h > 10 ? 5 : 3); i++) out.push(P('box', 'bone', s.x, h * (.45 + i * .12), s.z, (h > 10 ? 4.4 : 2.6) - i * .5, .14, .14, { ry: s.x + i * (h > 10 ? .4 : 0), tall: true }));
    if (h > 10) out.push(P('box', 'lamp', s.x, h + .3, s.z, .5, .5, .5, { tall: true }));
  },
};

export function dressing() { // pure: pieces for the whole map, so tests can count them
  seed = 9; const out = [];
  for (const s of [...D.WALLS, ...D.ROCKS]) dress[s.kind](s, out);
  // the pod you came down in, cracked open toward the door
  out.push(P('cyl', 'bone', -4.5, .9, 82.5, 2.6, 4.2, 2.6, { ry: .5, rz: -Math.PI / 2 }), P('cyl', 'steel', -6.1, .9, 83.4, 2.9, .4, 2.9, { ry: .5, rz: -Math.PI / 2 }), P('box', 'hull', -1.6, .12, 82.2, 1.8, .12, 1.5, { ry: .7, rx: .1 }));
  // Splicer's gantry over the back of its ring; ballast stack behind Counterweight
  for (const x of [-76, -60]) out.push(P('box', 'steel', x, 5, -33, 1, 10, 1, { tall: true }));
  out.push(P('box', 'bone', -68, 10, -33, 19, 1.2, 1.4, { tall: true }), P('box', 'steel', -64, 8.4, -33, 2, 2.2, 2, { tall: true }), P('cyl', 'cable', -64, 5.6, -33, .16, 4, .16, { tall: true }));
  for (let i = 0; i < 4; i++) out.push(P('box', i % 2 ? 'hull' : 'bone', 27 + J(.4), 1.2 + i * 2.3, -86.5 + J(.3), 6.4 - i * .8, 2.2, 3.4, { ry: J(.12), tall: true }));
  // floor dressing: flat things only, so nothing you can see will stop you without being in mapdata
  for (const q of D.PLOTS) for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785, x = q.x + Math.sin(a) * q.r * .8, z = q.z + Math.cos(a) * q.r * .8; out.push(P('box', 'bone', x, .03, z, 1.6, .05, .14), P('box', 'bone', x, .03, z, .14, .05, 1.6)); }
  for (const s of D.SHRINES) out.push(P('cyl', 'hull', s.x, .03, s.z, 7, .08, 7), P('cyl', 'steel', s.x, .05, s.z, 5.6, .08, 5.6));
  for (const d of D.DOORS) for (const e of [d.far, d.near]) out.push(P('box', 'steel', e.x, .03, e.z, 5, .06, 3.4, { ry: d.yaw }));
  for (let i = 0; i < 420; i++) { const x = J(98), z = J(98); if (!D.inPoly(x, z, D.RIM)) continue; const k = .15 + R() * R() * .55; out.push(R() < .82 ? P('rock', 'basalt', x, k * .2, z, k * 1.6, k, k * 1.4, { ry: J(3) }) : P('box', R() < .5 ? 'hull' : 'bone', x, .06, z, .5 + R() * 1.4, .08, .3 + R() * .8, { ry: J(3), rx: J(.1) })); }
  // power cable from relay to relay: a thin line on the ground that always leads somewhere worth going
  const run = pts => { for (let i = 1; i < pts.length; i++) along({ x1: pts[i - 1][0], z1: pts[i - 1][1], x2: pts[i][0], z2: pts[i][1] }, 5, (x, z, ry, l) => out.push(P('box', 'cable', x, .05, z, l * 1.01, .1, .2, { ry }))); };
  run([[0, 73], [14, 77], [44, 73], [56, 66], [55, 50], [40, 41], [22, 40], [2, 50], [-6, 56]]); run([[-6, 56], [28, 24], [62, 6], [60, -14], [56, -32]]); run([[56, -32], [30, -44], [9, -48], [9, -56], [-6, -70], [-19, -72]]); run([[24, -44], [-20, -43], [-44, -42], [-46, -6], [-62, 6], [-67, 3]]);
  return out;
}

export function buildMap(view) {
  const CH = 44, chunks = new Map(); // chunked so the camera can cull
  for (const p of dressing()) { const k = Math.floor(p.x / CH) + ',' + Math.floor(p.z / CH); (chunks.get(k) || chunks.set(k, []).get(k)).push(p); }
  for (const list of chunks.values()) view.addStatic(list);
  initNodes(view);
}
export function updateMap(dt) { updateDoors(dt); updateShrines(dt); updateNodes(dt); } // main.js announces zone changes
