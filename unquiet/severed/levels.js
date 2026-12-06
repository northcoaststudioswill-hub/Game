// UNQUIET: chapter one, the way to the north gate. Authored rooms, props, hazards and traps.
// The arena is 17 m square (x and z from -HALF to HALF). Ode walks in from the south (0, HALF - 1.3);
// the north wall has two doors, at x = -DOORX and x = DOORX. Keep those approaches clear.
import * as THREE from './three.module.min.js';
import { TAGS } from './lyrics.js';
export const HALF = 8.5, DOORX = 3.6;

export const DISTRICTS = [null,
  { name: 'THE QUIET MARKET', line: 'Find the gate. Make some noise.', floor: [.36, .34, .31], wall: [.27, .25, .22], sun: [.5, .46, .4], sky: [.11, .1, .1] },
  { name: 'THE HUSHED STAIR', line: 'Mind the hush pools. They drink sound.', floor: [.3, .32, .34], wall: [.22, .24, .27], sun: [.4, .44, .52], sky: [.09, .1, .13] },
  { name: 'THE BELLYARD', line: 'Listen for the bells. Let them ring on the Stilled.', floor: [.34, .31, .27], wall: [.26, .22, .18], sun: [.52, .42, .32], sky: [.11, .09, .08] },
  { name: 'THE LISTENING HALLS', line: 'The walls are listening back.', floor: [.26, .25, .3], wall: [.2, .19, .24], sun: [.36, .33, .48], sky: [.08, .07, .11] },
];
export const GATE = { name: "ORSOLO'S GATE", floor: [.22, .2, .28], wall: [.18, .16, .22], sun: [.34, .3, .44], sky: [.1, .1, .13] };

// f: Stilled, v: Lantern Moth, b: Bellwarden. Each room is a list of waves.
export const ROUTE = [null,
  { d: 1, lay: 'stalls', waves: [['f', 'f', 'f'], ['f', 'f', 'f', 'f']] },
  { d: 1, lay: 'fountain', waves: [['f', 'f', 'v'], ['f', 'f', 'f', 'v'], ['f', 'v', 'f']] },
  { d: 2, lay: 'steps', waves: [['f', 'f', 'v', 'v'], ['f', 'f', 'f', 'v', 'f']] },
  { d: 2, lay: 'landing', waves: [['f', 'v', 'v', 'f'], ['f', 'f', 'b', 'f']] },
  { d: 3, lay: 'bells2', waves: [['f', 'f', 'b'], ['f', 'v', 'v', 'f', 'f'], ['f', 'f', 'f']] },
  { d: 3, lay: 'bells3', waves: [['b', 'f', 'f', 'v'], ['b', 'f', 'f', 'v', 'v']] },
  { d: 4, lay: 'colonnade', waves: [['f', 'f', 'v', 'v', 'f'], ['b', 'v', 'v', 'f'], ['b', 'b', 'f', 'f']] },
  { boss: true },
];
export const ROOMS = ROUTE.length - 1;

let M = null;
function mats(c) {
  if (M) return M; const U = c.envU, S = (t) => c.surfMat(U(), t);
  M = { stone: S([.5, .48, .44]), wood: S([.42, .3, .2]), cloth: [S([.16, .42, .4]), S([.55, .22, .14]), S([.3, .26, .5])], bronze: S([.62, .44, .2]), dark: S([.12, .11, .13]), water: S([.1, .26, .3]),
    clay: S([.56, .34, .22]), burlap: S([.46, .38, .27]), porc: S([.86, .84, .79]), indigo: S([.18, .13, .34]), brass: S([.66, .5, .24]), wax: S([.85, .8, .66]) };
  return M;
}

// Each builder fills room: pillars [{x,z,r}], boxes [{x,z,w,d}], pools [{x,z,r}], bells, vents, ears, and adds meshes to room.g.
export function buildRoom(c, spec) {
  const g = new THREE.Group(), room = { g, pillars: [], boxes: [], pools: [], bells: [], vents: [], ears: [], drip: null, deco: [] }, m = mats(c), H = HALF;
  const box = (x, z, w, d, h, mat = m.stone, solid = true, y = h / 2, kind = 9) => { const o = c.mesh(c.attrs(new THREE.BoxGeometry(w, h, d), kind), mat, x, y, z, g); if (solid) room.boxes.push({ x, z, w, d }); return o; };
  const pillar = (x, z, r = .46, h = 2.6, mat = m.porc) => { c.mesh(c.attrs(new THREE.CylinderGeometry(r * .9, r, h, 24), 13), mat, x, h / 2, z, g); for (const [y, hh] of [[.12, .24], [h, .16]]) c.mesh(c.attrs(new THREE.BoxGeometry(r * 2.3, hh, r * 2.3), 9), m.stone, x, y, z, g); room.pillars.push({ x, z, r }); };
  const crate = (x, z, s = .7) => { const o = box(x, z, s, s, s, m.wood, true, s / 2, 10); o.rotation.y = (x * 7 + z * 3) % .4; };
  const stall = (x, z, w, d, ci) => {
    box(x, z, w, d, .9, m.wood, true, .45, 10);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.mesh(c.attrs(new THREE.BoxGeometry(.08, 2, .08), 10), m.wood, x + sx * (w / 2 - .06), 1, z + sz * (d / 2 - .06), g);
    const aw = c.mesh(c.attrs(new THREE.BoxGeometry(w + .3, .05, d + .5), 14), m.cloth[ci], x, 2.05, z, g); aw.rotation.x = .18;
    for (let i = 0; i < 3; i++) jar(x - w / 2 + .35 + i * .32, z + .1, .6 + (i % 2) * .25, .92);
    for (let i = 0; i < 4; i++) { const f = c.mesh(c.attrs(new THREE.SphereGeometry(.07, 8, 6), 3), m.cloth[(i + ci) % 3], x + w / 2 - .3 - i * .14, .97, z - .15 + (i % 2) * .1, g); f.scale.y = .8; } // spoiled fruit nobody sold
  };
  const pool = (x, z, r) => {
    const p = c.flat(c.discGeo, c.basic(0x241038, .85), x, z, r); p.renderOrder = 0; g.add(p);
    const rim = c.flat(c.ringGeo, c.basic(0x7a3cff, .55, true), x, z, r); g.add(rim); room.pools.push({ x, z, r, m: p, rim });
  };
  const bell = (x, z, phase) => {
    for (const s of [-1, 1]) { box(x + s * .95, z, .22, .22, 2.9, m.wood, true, 1.45, 10); }
    c.mesh(c.attrs(new THREE.BoxGeometry(2.2, .2, .24), 10), m.wood, x, 2.95, z, g);
    const piv = new THREE.Group(); piv.position.set(x, 2.85, z); g.add(piv);
    const b = new THREE.Mesh(c.attrs(new THREE.LatheGeometry(BELL, 24), 11), m.bronze); piv.add(b);
    room.pillars.push({ x, z, r: .55 });
    const tel = c.flat(c.ringGeo, c.basic(0xa24cff, 0), x, z, 3.4); g.add(tel);
    room.bells.push({ x, z, piv, tel, t: 3.5 + phase, per: 6.5, r: 3.4 });
  };
  // a Listening Hall ear: carved into a wall, it hears Ode strike and spits hush back
  const ear = (x, z, ry) => {
    const e = new THREE.Mesh(c.attrs(new THREE.TorusGeometry(.6, .16, 10, 24, Math.PI * 1.6), 13), m.porc); e.position.set(x, 2.1, z); e.rotation.set(0, ry, .5); e.scale.set(1, 1.5, 1); e.renderOrder = -2; g.add(e);
    const ec = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), c.basic(0x1a1030, .95)); ec.position.set(x, 2.1, z); ec.renderOrder = -1; g.add(ec);
    room.ears.push({ x: x + Math.sin(ry) * .5, z: z + Math.cos(ry) * .5, cd: 1 + rand() * 2, charge: 0, eye: ec });
  };
  // a hush vent: a street grate that breathes out the Cantors' quiet every few seconds
  const vent = (x, z, phase = 0) => {
    box(x, z, 1.2, 1.2, .06, m.dark, false, .03, 11);
    for (let i = -2; i <= 2; i++) c.mesh(c.attrs(new THREE.BoxGeometry(1.1, .05, .07), 11), m.brass, x, .07, z + i * .22, g);
    const glow = c.flat(c.discGeo, c.basic(0xa24cff, 0, true), x, z, 1.4); glow.position.y = .09; g.add(glow);
    room.vents.push({ x, z, r: 1.4, t: 2.5 + phase, per: 5.2, glow, puff: 0 });
  };
  const cart = (x, z, ry) => {
    const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; g.add(o);
    const P = (geo, px, py, pz, mat, kind = 10) => { const q = new THREE.Mesh(c.attrs(geo, kind), mat); q.position.set(px, py, pz); o.add(q); return q; };
    P(new THREE.BoxGeometry(1.6, .5, 1), 0, .75, 0, m.wood); for (const s of [-1, 1]) { const w = P(new THREE.CylinderGeometry(.42, .42, .08, 16), 0, .42, s * .55, m.wood); w.rotation.x = Math.PI / 2; }
    P(new THREE.BoxGeometry(1.4, .06, .06), 1.4, .7, .25, m.wood).rotation.z = .25; P(new THREE.BoxGeometry(1.4, .06, .06), 1.4, .7, -.25, m.wood).rotation.z = .25;
    for (let i = 0; i < 3; i++) P(new THREE.SphereGeometry(.26, 10, 8), -.4 + i * .4, 1.15, (i % 2) * .2 - .1, m.burlap, 3);
    room.pillars.push({ x, z, r: .85 });
  };
  const lanterns = (x0, z0, x1, z1) => { // a sagging line of paper lanterns, all of them dark but one
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector3(x0 + (x1 - x0) * u, 3.3 - Math.sin(u * Math.PI) * .6, z0 + (z1 - z0) * u)); }
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1a1612 })); g.add(ln);
    const lit = 2 + Math.floor(rand() * 4);
    for (let i = 1; i < 8; i++) { const p = pts[i * 2], on = i === lit;
      const l = c.mesh(c.attrs(new THREE.SphereGeometry(.16, 10, 8), 4), on ? m.wax : m.cloth[i % 3], p.x, p.y - .2, p.z, g); l.scale.y = 1.3;
      if (on) c.mesh(new THREE.SphereGeometry(.4, 8, 6), c.basic(0xffb060, .18, true), p.x, p.y - .2, p.z, g); }
  };
  const runner = (x, z, w, d, col) => { const r = c.mesh(c.attrs(new THREE.BoxGeometry(w, .02, d), 14), col, x, .012, z, g); r.renderOrder = -1; };

  // ---- dressing: the props that say which part of Halcyon this is ----
  const rand = seeded(spec.lay || 'gate');
  const jar = (x, z, s = 1, y0 = 0, mat = m.clay) => { const p = c.mesh(c.attrs(new THREE.LatheGeometry(JAR, 16), 5), mat, x, y0, z, g); p.scale.setScalar(s * .5); return p; };
  const sack = (x, z, s = 1) => { const o = c.mesh(c.attrs(new THREE.SphereGeometry(.32, 12, 8), 3), m.burlap, x, .2 * s, z, g); o.scale.set(s, .7 * s, s * .85); o.rotation.y = rand() * 3; };
  const ok = (x, z, r) => clearAt(room, x, z, r + .25) && Math.hypot(x, z - (H - 1.3)) > 1.9 && !(z < -H + 2.8 && Math.abs(Math.abs(x) - DOORX) < 1.7) && Math.hypot(x, z) > 1.4;
  const solidAt = (x, z, r) => room.pillars.push({ x, z, r });
  const onWall = (o, x, z, y, wall) => { // 'n': on the north wall, facing south; 'w': on the west wall, facing east
    if (wall === 'n') o.position.set(x, y, -H + .03); else { o.position.set(-H + .03, y, z); o.rotation.y = Math.PI / 2; } o.renderOrder = -1; g.add(o); return o; };
  const decal = (tex, w, h, x, z, y, wall, col = 0xb0aca2) => onWall(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: col })), x, z, y, wall);
  const NX = [-6.4, 0, 6.4], WZ = [-4.6, -1.6, 1.4, 4.4, 7]; // spots on the north and west walls, clear of the doors and pilasters
  function dress(d) {
    // grit and broken porcelain on every floor; the deeper in, the more of it
    const bits = [];
    for (let i = 0, n = [0, 50, 75, 70, 70, 100][d] || 0; i < n; i++) {
      const x = (rand() * 2 - 1) * (H - .3), z = (rand() * 2 - 1) * (H - .3); if (!ok(x, z, -.1)) continue;
      const sz = .03 + rand() * .07; bits.push([SHARD, new THREE.Matrix4().compose(new THREE.Vector3(x, .012, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand() * 3, 0)), new THREE.Vector3(sz * (1 + rand()), .02, sz))]);
    }
    if (bits.length) c.mesh(c.attrs(merged(bits), 6), d === 1 ? m.stone : m.porc, 0, 0, 0, g);
    // the Static were here: a teal sound wave, and a line from one of Saltwire's songs
    const wz = WZ.slice().sort(() => rand() - .5);
    if (d < 5) decal(tagTex(), 1.7, .85, 0, wz[0], .85 + rand() * .5, 'w', 0xffffff);
    const T = TAGS[d]; decal(lyricTex(T[Math.floor(rand() * T.length)]), 2.4, .6, 0, wz[1], 1.1 + rand() * .7, 'w', 0xffffff);
    if (d < 4) decal(noticeTex(Math.floor(rand() * NOTICES.length)), .7, .95, 0, wz[2], 1.6, 'w'); // the Cantors' notices, pasted over everything
    if (d === 1) { // the Quiet Market: shuttered windows, sacks and jars stacked by the walls, lanterns strung overhead
      for (const x of [-6.4, 6.4]) shutter(x, 0, 'n'); for (const z of [-4.6, 1.4, 5.8]) shutter(0, z, 'w');
      decal(bannerTex('market'), .9, 1.6, 0, 0, 2.1, 'n');
      corner(-H + .9, -H + .9); corner(-H + .9, H - .9); corner(H - .9, -H + .9); corner(H - .9, H - 1.2);
      lanterns(-H + .2, -H + .5, -DOORX - 1.3, -H + .5); lanterns(DOORX + 1.3, -H + .5, H - .2, -H + .5); lanterns(-H + .5, -H + 2, -H + .5, H - .4);
    } else if (d === 2) { // the Hushed Stair: Cantor banners, tall porcelain urns, stone arches that drip glaze
      for (const x of NX) decal(bannerTex('cantor'), .8, 1.9, x, 0, 1.9, 'n'); for (const z of [-3.1, 2.9]) decal(bannerTex('cantor'), .8, 1.9, 0, z, 1.9, 'w');
      for (const [x, z] of [[-H + .8, -H + .8], [H - .8, -H + .8], [-H + .8, H - .8], [H - .8, H - .8]]) if (ok(x, z, .3)) { jar(x, z, 1.5, 0, m.porc); solidAt(x, z, .35); }
      for (const [x, z] of [[-6.4, -H + .25], [6.4, -H + .25], [-H + .25, -3.1], [-H + .25, 2.9]]) { const st = c.mesh(c.attrs(new THREE.ConeGeometry(.12, .9, 7), 13), m.porc, x, 2.7, z, g); st.rotation.x = Math.PI; } // glaze running down from the cornice
      for (const s of [-1, 1]) runner(s * (H - .5), 0, .35, 2 * H - 1, m.water); // channels that carry the overflow away
    } else if (d === 3) { // the Bellyard: small bells on brackets, chains hung from the cornice, a cracked bell sunk in the yard
      for (const x of NX) wallBell(x, 0, 'n'); for (const z of WZ) wallBell(0, z, 'w');
      for (const x of [-5.4, 5.8]) chain(x, -H + .1); for (const z of [-3.1, 4.2]) chain(-H + .1, z);
      corner(-H + .9, -H + .9); corner(H - .9, -H + .9); corner(H - .9, H - 1.2);
      for (const [x, z] of [[H - 1.6, 1.4], [-H + 1.8, 5.6]]) if (ok(x, z, .8)) { const b = c.mesh(c.attrs(new THREE.LatheGeometry(BELL, 20), 11), m.bronze, x, .55, z, g); b.rotation.set(1.9, rand() * 3, .3); b.scale.setScalar(1.1); solidAt(x, z, .7); }
      for (let i = 0; i < 3; i++) { const x = (rand() * 2 - 1) * (H - 2), z = (rand() * 2 - 1) * (H - 2); if (ok(x, z, .3)) { const rp = c.mesh(c.attrs(new THREE.TorusGeometry(.28, .07, 6, 18), 3), m.burlap, x, .07, z, g); rp.rotation.x = Math.PI / 2; } }
    } else if (d === 4) { // the Listening Halls: kneeling Stilled carved in porcelain, candles, banners, a long runner
      for (const x of NX) decal(bannerTex('cantor'), .8, 1.9, x, 0, 2.6, 'n');
      for (const [x, z, ry] of [[-H + 1.4, -5.6, .8], [H - 1.4, -5.8, -.8], [-H + 1.4, 5.6, 2.3], [H - 1.6, 4.4, -2.3], [H - 1.4, -.6, -1.6]]) if (ok(x, z, .4)) { statue(x, z, ry); solidAt(x, z, .45); }
      for (let i = 0; i < 13; i++) { const x = -H + .3 + rand() * .4, z = -H + 1 + i * 1.2; if (ok(x, z, 0)) candle(x, z); }
      runner(0, 1, 2.2, 2 * H - 3, m.indigo);
    } else if (d === 5) { // Orsolo's gate: braziers, brass, banners, and the runner to his feet
      for (const x of [-6.4, 6.4]) decal(bannerTex('cantor'), 1, 2.4, x, 0, 2, 'n'); for (const z of [-4.6, 1.4, 5.8]) decal(bannerTex('cantor'), 1, 2.4, 0, z, 2, 'w');
      for (const [x, z] of [[-6.4, -6], [6.4, -6], [-6.4, 6], [6.4, 6]]) { brazier(x, z); solidAt(x, z, .4); }
      runner(0, 0, 3, 2 * H - 1, m.indigo);
    }
  }
  function shutter(x, z, wall) {
    const o = new THREE.Group(), fr = new THREE.Mesh(c.attrs(new THREE.BoxGeometry(1.1, 1.2, .06), 10), m.wood), hole = new THREE.Mesh(new THREE.PlaneGeometry(.8, .9), c.basic(0x050505, .92));
    hole.position.z = .04; o.add(fr); o.add(hole);
    for (const s of [-1, 1]) { const l = new THREE.Mesh(c.attrs(new THREE.BoxGeometry(.42, .95, .04), 10), m.wood); l.position.set(s * .62, 0, .14); l.rotation.y = s * .9; o.add(l); }
    const sill = new THREE.Mesh(c.attrs(new THREE.BoxGeometry(1.2, .08, .2), 9), m.stone); sill.position.set(0, -.62, .08); o.add(sill); onWall(o, x, z, 1.9, wall);
  }
  function corner(x, z) {
    if (!ok(x, z, .4)) return; const k = 3 + Math.floor(rand() * 3);
    for (let i = 0; i < k; i++) { const a = rand() * 6.3, r = rand() * .5, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (rand() < .5) sack(px, pz, .8 + rand() * .4); else jar(px, pz, .8 + rand() * .5); }
    solidAt(x, z, .7);
  }
  function wallBell(x, z, wall) {
    const o = new THREE.Group(), br = new THREE.Mesh(c.attrs(new THREE.BoxGeometry(.06, .06, .45), 11), m.brass); br.position.set(0, .3, .2); o.add(br);
    const b = new THREE.Mesh(c.attrs(new THREE.LatheGeometry(BELL, 16), 11), m.bronze); b.scale.setScalar(.3); b.position.set(0, .3, .42); o.add(b); onWall(o, x, z, 2.2, wall);
  }
  function chain(x, z) { const L = 4 + Math.floor(rand() * 6); for (let i = 0; i < L; i++) { const l = c.mesh(c.attrs(new THREE.TorusGeometry(.06, .016, 5, 10), 11), m.dark, x, 3.1 - i * .11, z, g); l.rotation.y = i % 2 ? Math.PI / 2 : 0; } }
  function statue(x, z, ry) {
    const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = ry; g.add(st);
    const P = (geo, px, py, pz, sx = 1, sy = 1, sz = 1, rx = 0) => { const o = new THREE.Mesh(c.attrs(geo, 13), m.porc); o.position.set(px, py, pz); o.scale.set(sx, sy, sz); o.rotation.x = rx; o.renderOrder = -2; st.add(o); };
    P(new THREE.BoxGeometry(.8, .2, .8), 0, .1, 0); P(new THREE.SphereGeometry(.26, 12, 10), 0, .42, -.05, 1, .8, 1.2);
    P(new THREE.SphereGeometry(.24, 12, 10), 0, .78, .05, 1, 1.35, .8, .5); P(new THREE.SphereGeometry(.13, 12, 10), 0, 1.08, .26, 1, 1.1, 1, .6);
    for (const sx of [-1, 1]) P(new THREE.CylinderGeometry(.06, .05, .5, 8), sx * .14, .78, .28, 1, 1, 1, -1.2);
  }
  function candle(x, z) {
    const h = .15 + rand() * .25; c.mesh(c.attrs(new THREE.CylinderGeometry(.04, .045, h, 8), 5), m.wax, x, h / 2, z, g);
    c.mesh(new THREE.SphereGeometry(.035, 6, 5), c.basic(0xffc070, .95, true), x, h + .05, z, g); c.mesh(new THREE.SphereGeometry(.14, 8, 6), c.basic(0xffa040, .14, true), x, h + .05, z, g);
  }
  function brazier(x, z) {
    c.mesh(c.attrs(new THREE.CylinderGeometry(.06, .12, 1, 8), 11), m.brass, x, .5, z, g); c.mesh(c.attrs(new THREE.CylinderGeometry(.38, .16, .3, 14), 11), m.bronze, x, 1.1, z, g);
    c.mesh(new THREE.SphereGeometry(.22, 10, 8), c.basic(0xb070ff, .9, true), x, 1.3, z, g); c.mesh(new THREE.SphereGeometry(.6, 10, 8), c.basic(0x7a3cff, .16, true), x, 1.35, z, g);
  }
  const steps = (side, rise) => { for (let i = 0; i < 5; i++) { const h = .3 + (rise ? i : 4 - i) * .28; box(side * (H - .75), -H + 1.2 + i * 3.1, 1.5, 2.9, h, m.stone, true); } };

  switch (spec.lay) {
    case 'stalls': // the first room: open, for learning to move. Stalls along the edges
      stall(-5, -2.4, 2.4, 1.1, 0); stall(5, 2, 2.4, 1.1, 1); stall(-5.2, 3.8, 2, 1, 2); stall(1.4, -4.8, 2.2, 1, 0);
      crate(-1.9, 2.9); crate(2.6, -2.2); crate(-7, 6.4, .8); crate(6.8, -6.4, .6); crate(7.3, -5.6, .5); crate(4.4, 5.4, .6);
      cart(-2.6, -6.4, .3);
      break;
    case 'fountain': {
      c.mesh(c.attrs(new THREE.CylinderGeometry(1.75, 1.9, .5, 36), 9), m.stone, 0, .25, -.8, g); room.pillars.push({ x: 0, z: -.8, r: 1.85 });
      const w = c.mesh(c.attrs(new THREE.CylinderGeometry(1.55, 1.55, .05, 36), 15), m.water, 0, .49, -.8, g); w.renderOrder = -1;
      c.mesh(c.attrs(new THREE.CylinderGeometry(.14, .2, 1.6, 12), 13), m.porc, 0, 1.1, -.8, g); c.mesh(c.attrs(new THREE.SphereGeometry(.28, 14, 10), 13), m.porc, 0, 1.95, -.8, g);
      stall(-5.6, 3.4, 2, 1, 2); stall(5.4, -3.6, 2.2, 1, 0); crate(-5.6, -3.6); crate(5.6, 3.4); crate(6.2, 4.3, .55); crate(4.8, -1, .6);
      cart(3.2, 5.2, -.4); vent(-3.6, -4.2, 0); vent(3.8, 1.8, 2.6); vent(-3, 3.2, 1.3);
      break;
    }
    case 'steps':
      steps(-1, true); pillar(-3.6, -3.8); pillar(.4, -.8); pillar(3.8, 2.6); pillar(-3, 4.2, .4);
      pool(3.9, -3.6, 1.4); pool(-1.8, 2.2, 1.2); pool(5.8, 5.6, .9);
      room.drip = { rate: 2.4 };
      break;
    case 'landing':
      steps(1, false); pillar(-5, -1.6); pillar(4.2, -1.8); pillar(-1.8, 3.4, .4); pillar(1.8, 3.4, .4);
      pool(0, -3.4, 1.8); pool(-5.6, 4.8, 1.1); pool(4.6, 4.4, 1);
      room.drip = { rate: 1.9 };
      break;
    case 'bells2':
      bell(-4, -2.4, 0); bell(4, 1.8, 3.2); crate(-6.4, 4.6); crate(6.2, -5.4, .6); crate(-1.2, 5.6, .6);
      break;
    case 'bells3':
      bell(-4.8, -3.6, 0); bell(4.8, -3.6, 2.2); bell(0, 1.8, 4.4); crate(-6.6, 5.4, .6); crate(6.6, 5.2, .6);
      vent(-5.6, 2.4, .8); vent(5.6, 2.4, 3.4);
      break;
    case 'colonnade':
      for (const x of [-3.3, 3.3]) for (const z of [-4.2, -.8, 2.6]) pillar(x, z, .44, 3.1);
      ear(-H + .05, -3.2, Math.PI / 2); ear(-H + .05, 3.4, Math.PI / 2); ear(0, -H + .05, 0); ear(-6.4, -H + .05, 0);
      vent(-6, .9, 1.4); vent(6, -2.4, 3.6);
      break;
    case 'gate': {
      for (const [x, z] of [[-4.2, -4.2], [4.2, -4.2], [-4.2, 4.2], [4.2, 4.2]]) pillar(x, z);
      // the gate itself: a tall arch of bars across the north wall
      box(0, -H + .15, 6.2, .3, .5, m.brass, false, 3.35, 11);
      for (let i = -12; i <= 12; i++) c.mesh(c.attrs(new THREE.CylinderGeometry(.05, .05, 3.1, 6), 11), m.brass, i * .25, 1.55, -H + .2, g);
      for (const s of [-1, 1]) { box(s * 3.4, -H + .3, .6, .6, 3.6, m.stone, false); c.mesh(new THREE.SphereGeometry(.2, 10, 8), c.basic(0xa24cff, .9, true), s * 3.4, 3.7, -H + .3, g); }
      break;
    }
  }
  dress(spec.lay === 'gate' ? 5 : spec.d);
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

/* ---------- shapes and painted cloth shared by the rooms ---------- */
const JAR = [[0, 0], [.25, .02], [.42, .25], [.45, .5], [.35, .75], [.18, .88], [.2, 1], [.25, 1.05]].map(([x, y]) => new THREE.Vector2(x, y));
const BELL = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return new THREE.Vector2(.18 + Math.pow(u, 2.2) * .5, -u * 1.1); });
const SHARD = new THREE.BoxGeometry(1, 1, 1);
// the same room always gets the same clutter
function seeded(str) {
  let h = 1779033703; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
  return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
// many small pieces as one mesh, so a floor of shards costs one draw
export function merged(list) {
  const pos = [], nor = [];
  for (const [g0, mt] of list) { const g = g0.toNonIndexed(); g.applyMatrix4(mt); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
const TEX = {};
function canvasTex(key, w, h, draw) { if (TEX[key]) return TEX[key]; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return TEX[key] = t; }
// the Cantors' seven-spoke sigil
function sigil(x, cx, cy, r, col, lw) {
  x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.stroke(); x.beginPath(); x.arc(cx, cy, r * .55, 0, 6.283); x.stroke();
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 - Math.PI / 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); }
}
function cloth(x, w, h) { for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * .06})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 1 + Math.random() * 3); } }
function bannerTex(kind) {
  return canvasTex('b' + kind, 128, 256, (x, w, h) => {
    const cut = () => { x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h - 24); x.lineTo(w / 2, h); x.lineTo(0, h - 24); x.closePath(); };
    cut(); x.save(); x.clip();
    if (kind === 'cantor') {
      x.fillStyle = '#2a1f4e'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a2c68'; x.fillRect(12, 0, w - 24, h);
      x.strokeStyle = '#b8903e'; x.lineWidth = 4; x.strokeRect(14, 8, w - 28, h - 40); sigil(x, w / 2, 96, 34, '#d0a850', 4);
      x.fillStyle = '#b8903e'; for (let i = 0; i < 5; i++) x.fillRect(w / 2 - 22 + i * 10, 160, 4, 40 - Math.abs(i - 2) * 8);
    } else {
      for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#c9bfa6' : '#8a3f2a'; x.fillRect(i * w / 6, 0, w / 6, h); }
      x.fillStyle = 'rgba(30,24,18,.75)'; x.beginPath(); x.arc(w / 2, 100, 36, 0, 6.283); x.fill(); x.strokeStyle = '#e8dcc0'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, 104, 18, .1, 3.04); x.stroke(); x.beginPath(); x.moveTo(w / 2 - 22, 98); x.lineTo(w / 2 + 22, 98); x.stroke();
    }
    cloth(x, w, h); const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(.2, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.restore();
    x.fillStyle = '#1a1410'; x.fillRect(0, 0, w, 6);
  });
}
// a line from a Saltwire song, sprayed in a hurry
function lyricTex(txt) {
  return canvasTex('ly' + txt, 512, 128, (x, w, h) => {
    x.font = '900 52px Impact, "Arial Narrow", sans-serif'; const tw = Math.min(w - 20, x.measureText(txt).width); x.save(); x.translate(w / 2, 82); x.rotate(-.03);
    x.shadowColor = 'rgba(63,214,200,.8)'; x.shadowBlur = 10; x.fillStyle = 'rgba(63,214,200,.92)'; x.fillText(txt, -tw / 2, 0, w - 20); x.shadowBlur = 0;
    x.strokeStyle = 'rgba(63,214,200,.8)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { const px = -tw / 2 + Math.random() * tw; x.beginPath(); x.moveTo(px, 6); x.lineTo(px, 14 + Math.random() * 26); x.stroke(); }
    x.restore();
  });
}
// the Cantors' notices: pasted everywhere, mostly torn
const NOTICES = [['HUSH', 'IS HEALTH'], ['A QUIET CITY', 'IS A KIND CITY'], ['REPORT ALL', 'HUMMING OUT', 'OF TUNE'], ['THE BELL', 'KNOWS YOUR', 'NAME']];
function noticeTex(i) {
  return canvasTex('n' + i, 128, 176, (x, w, h) => {
    x.fillStyle = '#d8d0bc'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1f4e'; x.fillRect(0, 0, w, 30); sigil(x, w / 2, 15, 11, '#d0a850', 2);
    x.fillStyle = '#2a1f4e'; x.font = '900 19px Impact, "Arial Narrow", sans-serif'; x.textAlign = 'center'; NOTICES[i].forEach((l, j) => x.fillText(l, w / 2, 62 + j * 24));
    cloth(x, w, h); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(w, h * .55); for (let k = 0; k < 8; k++) x.lineTo(w - k * 9 - Math.random() * 8, h * .55 + k * 9 + Math.random() * 10); x.lineTo(w, h); x.fill();
  });
}
// the Static's mark: a teal sound wave and two words, sprayed fast
function tagTex() {
  return canvasTex('tag', 256, 128, (x, w, h) => {
    x.strokeStyle = 'rgba(63,214,200,.9)'; x.lineCap = x.lineJoin = 'round'; x.shadowColor = 'rgba(63,214,200,.7)'; x.shadowBlur = 8; x.lineWidth = 7;
    x.beginPath(); x.moveTo(14, 64); for (let i = 0; i <= 40; i++) { const px = 14 + i * 5.6, a = Math.sin(i * .9) * (i > 8 && i < 30 ? 34 * Math.sin((i - 8) / 22 * Math.PI) : 4); x.lineTo(px, 64 + a); } x.stroke();
    x.shadowBlur = 0; x.lineWidth = 2.5; for (const px of [60, 118, 170]) { x.beginPath(); x.moveTo(px, 80); x.lineTo(px + 1, 80 + 18 + Math.random() * 22); x.stroke(); }
    x.fillStyle = 'rgba(230,224,200,.85)'; x.font = '900 26px Impact, "Arial Narrow", sans-serif'; x.save(); x.translate(150, 118); x.rotate(-.06); x.fillText('STAY LOUD', -10, 0); x.restore();
  });
}
