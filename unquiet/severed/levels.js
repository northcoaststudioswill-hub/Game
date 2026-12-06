// UNQUIET: chapter one, the way to the north gate. Authored rooms, props and hazards.
// The arena is 12 m square (x and z from -6 to 6). Ode walks in from the south (0, 4.7);
// the north wall has two doors, at x = -3 and x = 3. Keep those approaches clear.
import * as THREE from './three.module.min.js';

export const DISTRICTS = [null,
  { name: 'THE QUIET MARKET', line: 'Find the gate. Make some noise.', floor: [.36, .34, .31], wall: [.27, .25, .22], sun: [.5, .46, .4], sky: [.11, .1, .1] },
  { name: 'THE HUSHED STAIR', line: 'Mind the hush pools. They drink sound.', floor: [.3, .32, .34], wall: [.22, .24, .27], sun: [.4, .44, .52], sky: [.09, .1, .13] },
  { name: 'THE BELLYARD', line: 'Listen for the bells. Let them ring on the Stilled.', floor: [.34, .31, .27], wall: [.26, .22, .18], sun: [.52, .42, .32], sky: [.11, .09, .08] },
  { name: 'THE LISTENING HALLS', line: 'The walls are listening back.', floor: [.26, .25, .3], wall: [.2, .19, .24], sun: [.36, .33, .48], sky: [.08, .07, .11] },
];
export const GATE = { name: "ORSOLO'S GATE", floor: [.22, .2, .28], wall: [.18, .16, .22], sun: [.34, .3, .44], sky: [.1, .1, .13] };

// f: Stilled, v: Lantern Moth, b: Bellwarden. Each room is a list of waves.
export const ROUTE = [null,
  { d: 1, lay: 'stalls', waves: [['f', 'f'], ['f', 'f', 'f']] },
  { d: 1, lay: 'fountain', waves: [['f', 'f', 'v'], ['f', 'f', 'f', 'v']] },
  { d: 2, lay: 'steps', waves: [['f', 'f', 'v', 'v'], ['f', 'f', 'f', 'v']] },
  { d: 2, lay: 'landing', waves: [['f', 'v', 'v', 'f'], ['f', 'f', 'b']] },
  { d: 3, lay: 'bells2', waves: [['f', 'f', 'b'], ['f', 'v', 'v', 'f', 'f']] },
  { d: 3, lay: 'bells3', waves: [['b', 'f', 'f', 'v'], ['b', 'f', 'f', 'v', 'v']] },
  { d: 4, lay: 'colonnade', waves: [['f', 'f', 'v', 'v', 'f'], ['b', 'v', 'v', 'f'], ['b', 'b', 'f', 'f']] },
  { boss: true },
];
export const ROOMS = ROUTE.length - 1;

let M = null;
function mats(c) {
  if (M) return M; const U = c.envU, S = (t) => c.surfMat(U(), t);
  M = { stone: S([.24, .23, .21]), wood: S([.3, .2, .12]), cloth: [S([.16, .42, .4]), S([.5, .22, .12]), S([.42, .38, .3])], bronze: S([.55, .4, .2]), dark: S([.12, .11, .13]), water: S([.12, .3, .32]) };
  return M;
}

// Each builder fills room: pillars [{x,z,r}], boxes [{x,z,w,d}], pools [{x,z,r}], bells [{x,z,...}] and adds meshes to room.g.
export function buildRoom(c, spec) {
  const g = new THREE.Group(), room = { g, pillars: [], boxes: [], pools: [], bells: [], deco: [] }, m = mats(c);
  const box = (x, z, w, d, h, mat = m.stone, solid = true, y = h / 2, kind = 7) => { const o = c.mesh(c.attrs(new THREE.BoxGeometry(w, h, d), kind), mat, x, y, z, g); if (solid) room.boxes.push({ x, z, w, d }); return o; };
  const pillar = (x, z, r = .46, h = 2.6, mat = m.stone) => { c.mesh(c.attrs(new THREE.CylinderGeometry(r * .9, r, h, 16)), mat, x, h / 2, z, g); room.pillars.push({ x, z, r }); };
  const crate = (x, z, s = .7) => { box(x, z, s, s, s, m.wood, true, s / 2, 2); };
  const stall = (x, z, w, d, ci, rot = 0) => {
    box(x, z, w, d, .9, m.wood, true, .45, 2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.mesh(c.attrs(new THREE.BoxGeometry(.08, 2, .08), 2), m.wood, x + sx * (w / 2 - .06), 1, z + sz * (d / 2 - .06), g);
    const aw = c.mesh(c.attrs(new THREE.BoxGeometry(w + .3, .05, d + .5), 2), m.cloth[ci], x, 2.05, z, g); aw.rotation.x = .18;
  };
  const pool = (x, z, r) => {
    const p = c.flat(c.discGeo, c.basic(0x241038, .85), x, z, r); p.renderOrder = 0; g.add(p);
    const rim = c.flat(c.ringGeo, c.basic(0x7a3cff, .55, true), x, z, r); g.add(rim); room.pools.push({ x, z, r, m: p, rim });
  };
  const bell = (x, z, phase) => {
    for (const s of [-1, 1]) { box(x + s * .95, z, .22, .22, 2.9, m.wood, true, 1.45, 2); }
    c.mesh(c.attrs(new THREE.BoxGeometry(2.2, .2, .24), 2), m.wood, x, 2.95, z, g);
    const piv = new THREE.Group(); piv.position.set(x, 2.85, z); g.add(piv);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(.18 + Math.pow(u, 2.2) * .5, -u * 1.1)); }
    const b = new THREE.Mesh(c.attrs(new THREE.LatheGeometry(pts, 18), 5), m.bronze); piv.add(b);
    room.pillars.push({ x, z, r: .55 });
    const tel = c.flat(c.ringGeo, c.basic(0xa24cff, 0), x, z, 3.4); g.add(tel);
    room.bells.push({ x, z, piv, tel, t: 3.5 + phase, per: 6.5, r: 3.4 });
  };
  const ear = (x, z, ry) => { // the Listening Halls: great carved ears set into the walls
    const e = new THREE.Mesh(c.attrs(new THREE.TorusGeometry(.6, .16, 8, 20, Math.PI * 1.6)), m.stone); e.position.set(x, 2.1, z); e.rotation.set(0, ry, .5); e.scale.set(1, 1.5, 1); e.renderOrder = -2; g.add(e);
    const ec = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), m.dark); ec.position.set(x, 2.1, z); e.renderOrder = -2; g.add(ec);
  };

  switch (spec.lay) {
    case 'stalls':
      stall(-3.6, -1.2, 2.2, 1, 0); stall(3.5, 1.4, 2.2, 1, 1); crate(-1.5, 2.3); crate(1.9, -2.6); crate(-4.8, 3.3, .8); crate(4.6, -3.9, .6);
      break;
    case 'fountain': {
      c.mesh(c.attrs(new THREE.CylinderGeometry(1.25, 1.35, .45, 24)), m.stone, 0, .22, -.6, g); room.pillars.push({ x: 0, z: -.6, r: 1.3 });
      const w = c.mesh(c.attrs(new THREE.CylinderGeometry(1.1, 1.1, .05, 24)), m.water, 0, .44, -.6, g); w.renderOrder = -1;
      c.mesh(c.attrs(new THREE.CylinderGeometry(.12, .16, 1.3, 8)), m.stone, 0, .9, -.6, g);
      stall(-4, 2.4, 1.8, 1, 2); crate(-4.1, -3.2); crate(4.2, 2.7); crate(4.6, 1.9, .55); crate(3.6, -1.5, .6);
      break;
    }
    case 'steps':
      for (let i = 0; i < 4; i++) box(-5.4, -4 + i * 2.6, 1.2, 2.4, .3 + i * .3, m.stone, true);
      pillar(-2.5, -2.6); pillar(.2, -.4); pillar(2.8, 1.8); pool(2.8, -2.3, 1.2); pool(-2.6, 1.9, 1.1);
      break;
    case 'landing':
      for (let i = 0; i < 4; i++) box(5.4, -4 + i * 2.6, 1.2, 2.4, .3 + (3 - i) * .3, m.stone, true);
      pillar(-3.6, -1); pillar(3.4, -1.2); pillar(-1.3, 2.3, .4); pool(0, -2.3, 1.5); pool(3.9, 3.1, 1);
      break;
    case 'bells2':
      bell(-3, -1.6, 0); bell(3, 1.2, 3.2); crate(-4.6, 3.2); crate(4.5, -3.8, .6);
      break;
    case 'bells3':
      bell(-3.5, -2.6, 0); bell(3.5, -2.6, 2.2); bell(0, 1, 4.4); crate(-4.8, 3.8, .6); crate(4.8, 3.6, .6);
      break;
    case 'colonnade':
      for (const x of [-2.4, 2.4]) for (const z of [-2.8, -.4, 2]) pillar(x, z, .44, 3.1);
      ear(-5.95, -2.4, Math.PI / 2); ear(-5.95, 2.2, Math.PI / 2); ear(0, -5.95, 0);
      break;
    case 'gate': {
      for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) pillar(x, z);
      // the gate itself: a tall arch of bars across the north wall
      box(0, -5.85, 6.2, .3, .5, m.dark, false, 3.35);
      for (let i = -6; i <= 6; i++) c.mesh(c.attrs(new THREE.CylinderGeometry(.05, .05, 3.1, 6)), m.dark, i * .25, 1.55, -5.8, g);
      for (const s of [-1, 1]) { box(s * 3.4, -5.7, .6, .6, 3.6, m.stone, false); c.mesh(new THREE.SphereGeometry(.2, 10, 8), c.basic(0xa24cff, .9, true), s * 3.4, 3.7, -5.7, g); }
      break;
    }
  }
  return room;
}

// is (x, z) clear of this room's solids, with margin r?
export function clearAt(room, x, z, r) {
  for (const p of room.pillars) if (Math.hypot(p.x - x, p.z - z) < p.r + r) return false;
  for (const b of room.boxes) if (Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r) return false;
  for (const p of room.pools) if (Math.hypot(p.x - x, p.z - z) < p.r) return false;
  return true;
}
// push a circle out of the room's pillars and boxes
export function pushOut(room, o, r) {
  for (const p of room.pillars) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz), m = r + p.r; if (d < m && d > 1e-4) { o.x = p.x + dx / d * m; o.z = p.z + dz / d * m; } }
  for (const b of room.boxes) {
    const cx = Math.max(b.x - b.w / 2, Math.min(o.x, b.x + b.w / 2)), cz = Math.max(b.z - b.d / 2, Math.min(o.z, b.z + b.d / 2)), dx = o.x - cx, dz = o.z - cz, d = Math.hypot(dx, dz);
    if (d < r) { if (d > 1e-4) { o.x = cx + dx / d * r; o.z = cz + dz / d * r; } else { const px = b.w / 2 - Math.abs(o.x - b.x), pz = b.d / 2 - Math.abs(o.z - b.z); if (px < pz) o.x += Math.sign(o.x - b.x || 1) * (px + r); else o.z += Math.sign(o.z - b.z || 1) * (pz + r); } }
  }
}
