// UNQUIET: chapter one, the way to the north gate. Authored rooms, props, hazards and traps.
// The arena is 24 m square (x and z from -HALF to HALF). Ode walks in from the south (0, HALF - 1.3);
// the north wall has two doors, at x = -DOORX and x = DOORX. Keep those approaches clear.
import * as THREE from './three.module.min.js';
import { staveTex } from './fx.js';
import { TAGS } from './lyrics.js';
import { ROCKS } from './rocks.js';
export const HALF = 12, DOORX = 4.6;

export const DISTRICTS = [null,
  { name: 'THE QUIET MARKET', line: 'Find the gate. Make some noise.', floor: [.36, .34, .31], wall: [.27, .25, .22], sun: [.5, .46, .4], sky: [.11, .1, .1] },
  { name: 'THE HUSHED STAIR', line: 'Mind the hush pools. They drink sound.', floor: [.3, .32, .34], wall: [.22, .24, .27], sun: [.4, .44, .52], sky: [.09, .1, .13] },
  { name: 'THE BELLYARD', line: 'Listen for the bells. Let them ring on the Stilled.', floor: [.34, .31, .27], wall: [.26, .22, .18], sun: [.52, .42, .32], sky: [.11, .09, .08] },
  { name: 'THE LISTENING HALLS', line: 'The walls are listening back.', floor: [.26, .25, .3], wall: [.2, .19, .24], sun: [.36, .33, .48], sky: [.08, .07, .11] },
  null, // 5 is Orsolo's gate
  // chapter two: past the gate, into the inner city where the Cantors live
  { name: 'THE GLAZEWORKS', line: 'Where they fire the glaze. Keep out of the vats.', floor: [.34, .29, .26], wall: [.28, .22, .19], sun: [.6, .42, .3], sky: [.12, .08, .07] },
  { name: 'THE HONOURED GARDEN', line: 'Every stone is somebody. Some of them get up.', floor: [.27, .29, .27], wall: [.21, .23, .22], sun: [.4, .44, .46], sky: [.07, .09, .09] },
  { name: 'THE SEVEN SEATS', line: 'Where the Cantors sit. One seat is empty now.', floor: [.24, .22, .3], wall: [.19, .17, .25], sun: [.4, .34, .52], sky: [.08, .06, .12] },
];
export const SPIRE = { name: 'THE SPIRE', floor: [.3, .28, .36], wall: [.22, .2, .28], sun: [.46, .4, .6], sky: [.1, .08, .14] };
export const GATE = { name: "ORSOLO'S GATE", floor: [.22, .2, .28], wall: [.18, .16, .22], sun: [.34, .3, .44], sky: [.1, .1, .13] };

// f: Stilled, v: Lantern Moth, w: Kite, b: Bellwarden. One big room per district, four waves each, then the gate.
export const ROUTE = [null,
  { d: 1, lay: 'market', waves: [['f', 'f', 'f', 'f'], ['f', 'f', 'v', 'f', 'f'], ['f', 'v', 'f', 'f', 'v', 'f'], ['f', 'f', 'v', 'f', 'f', 'v', 'f', 'f']] },
  { d: 2, lay: 'stair', waves: [['f', 'f', 'v', 'f', 'f'], ['f', 'v', 'f', 'f', 'v', 'f'], ['f', 'f', 'v', 'f', 'v', 'f', 'f'], ['f', 'v', 'f', 'b', 'f', 'w', 'f', 'f']] },
  { d: 3, lay: 'yard', waves: [['f', 'f', 'b', 'v', 'f'], ['f', 'w', 'f', 'b', 'f', 'v'], ['b', 'f', 'f', 'v', 'f', 'v', 'f'], ['b', 'f', 'v', 'f', 'b', 'f', 'w', 'f', 'f']] },
  { d: 4, lay: 'halls', waves: [['f', 'f', 'w', 'b', 'f', 'v'], ['b', 'f', 'v', 'f', 'f', 'v', 'f'], ['b', 'f', 'w', 'v', 'b', 'f', 'v', 'f'], ['b', 'f', 'w', 'b', 'f', 'f', 'v', 'w', 'b']] },
  { boss: true }, // Orsolo's gate: the end of chapter one, the way into chapter two
  { d: 6, lay: 'kilns', waves: [['f', 'g', 'f', 'v', 'f', 'g'], ['b', 'f', 'g', 'v', 'n', 'w', 'f'], ['f', 'g', 'b', 'v', 'n', 'g', 'w', 'f'], ['b', 'f', 'g', 'v', 'b', 'f', 'g', 'w', 'f', 'v']] },
  { d: 7, lay: 'garden', waves: [['f', 'w', 'f', 'n', 'v', 'f'], ['f', 'w', 'b', 'f', 'n', 'f', 'v'], ['b', 'f', 'w', 'n', 'v', 'f', 'w', 'f'], ['b', 'w', 'n', 'v', 'b', 'f', 'w', 'f', 'v', 'f']] },
  { d: 8, lay: 'seats', waves: [['b', 'f', 'v', 'n', 'w', 'f'], ['b', 'f', 'v', 'b', 'n', 'w', 'f'], ['b', 'v', 'n', 'w', 'b', 'f', 'v', 'f'], ['b', 'n', 'w', 'b', 'v', 'f', 'w', 'b', 'n', 'v']] },
  { boss: true, final: true }, // the Spire: Hollis
];
export const ROOMS = ROUTE.length - 1;

let M = null;
function mats(c) {
  if (M) return M; const U = c.envU, S = (t) => c.surfMat(U(), t);
  M = { stone: S([.5, .48, .44]), wood: S([.42, .3, .2]), cloth: [S([.16, .42, .4]), S([.55, .22, .14]), S([.3, .26, .5])], bronze: S([.62, .44, .2]), dark: S([.12, .11, .13]), water: S([.1, .26, .3]),
    clay: S([.56, .34, .22]), burlap: S([.46, .38, .27]), porc: S([.86, .84, .79]), indigo: S([.18, .13, .34]), brass: S([.66, .5, .24]), wax: S([.85, .8, .66]),
    step: S([.42, .41, .4]), pale: S([.6, .58, .54]), iron: S([.2, .2, .22]), rope: S([.5, .42, .3]), timber: S([.33, .24, .17]) };
  return M;
}

// Each builder fills room: pillars [{x,z,r}], boxes [{x,z,w,d}], pools [{x,z,r}], bells, vents, ears, and adds meshes to room.g.
export function buildRoom(c, spec) {
  const g = new THREE.Group(), room = { g, pillars: [], boxes: [], pools: [], bells: [], vents: [], ears: [], graves: [], drip: null, deco: [], bossBells: [], hepta: [], puppets: [], turrets: [], lights: [], sway: [], breaks: [] }, m = mats(c), H = HALF;
  const light = (x, y, z, r, col, str, fl = 1) => room.lights.push({ x, y, z, r, c: new THREE.Color(col).multiplyScalar(str), fl, ph: x * 3.1 + z * 1.7 });
  const box = (x, z, w, d, h, mat = m.stone, solid = true, y = h / 2, kind = 9) => { const o = c.mesh(c.attrs(bevBox(w, h, d), kind), mat, x, y, z, g); if (solid) room.boxes.push({ x, z, w, d }); return o; };
  const pillar = (x, z, r = .46, h = 2.6, mat = m.porc) => { c.mesh(c.attrs(new THREE.CylinderGeometry(r * .9, r, h, 24), 13), mat, x, h / 2, z, g); for (const [y, hh] of [[.12, .24], [h, .16]]) c.mesh(c.attrs(new THREE.BoxGeometry(r * 2.3, hh, r * 2.3), 9), m.stone, x, y, z, g); room.pillars.push({ x, z, r }); };
  const crate = (x, z, s = .7) => { // planked box, corner posts, a band top and bottom, braced across the two faces you can see
    const o = box(x, z, s, s, s, m.wood, true, s / 2, 10); o.rotation.y = (x * 7 + z * 3) % .4;
    const e = s / 2 + .012, t = .065, fr = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) fr.push([UNIT, M4(a * (e - t / 2), 0, b * (e - t / 2), 0, 0, 0, t, s + .02, t)]);
    for (const yy of [-1, 1]) { fr.push([UNIT, M4(0, yy * (s / 2 - .04), e - .01, 0, 0, 0, s, .07, .025)]); fr.push([UNIT, M4(e - .01, yy * (s / 2 - .04), 0, 0, 0, 0, .025, .07, s)]); }
    fr.push([UNIT, M4(0, 0, e - .005, 0, 0, .78, .055, s * 1.18, .02)]); fr.push([UNIT, M4(e - .005, 0, 0, -.78, 0, 0, .02, s * 1.18, .055)]);
    const q = new THREE.Mesh(c.attrs(merged(fr), 10), m.timber); q.renderOrder = -2; o.add(q); };
  // a group placed at (x, z) and turned ry; P adds one part to it
  const grp = (x, z, ry = 0, y = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const P = (o, geo, mat, kind, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(c.attrs(geo, kind), mat); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.renderOrder = -2; o.add(q); return q; };
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const batch = (list, mat, kind) => list.length ? c.mesh(c.attrs(merged(list), kind), mat, 0, 0, 0, g) : null; // many small parts, one draw
  const stall = (x, z, w, d, ci, ry = 0) => { // a market stall; ry turns it (0 or a quarter turn), its counter stays solid
    const o = grp(x, z, ry), sw = Math.abs(Math.sin(ry)) > .5;
    P(o, bevBox(w, .9, d), m.wood, 10, 0, .45, 0); room.boxes.push({ x, z, w: sw ? d : w, d: sw ? w : d });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(o, new THREE.BoxGeometry(.08, 2, .08), m.wood, 10, sx * (w / 2 - .06), 1, sz * (d / 2 - .06));
    room.sway.push({ o: P(o, new THREE.BoxGeometry(w + .3, .05, d + .5), m.cloth[ci], 14, 0, 2.05, 0, .18), b: .18, a: .03, ph: x + z });
    for (let i = 0; i < 3; i++) P(o, new THREE.LatheGeometry(JAR, 16), m.clay, 5, -w / 2 + .35 + i * .32, .92, .1).scale.setScalar((.6 + (i % 2) * .25) * .5);
    for (let i = 0; i < 4; i++) P(o, new THREE.SphereGeometry(.07, 8, 6), m.cloth[(i + ci) % 3], 3, w / 2 - .3 - i * .14, .97, -.15 + (i % 2) * .1).scale.y = .8; // spoiled fruit nobody sold
  };
  const pool = (x, z, r) => {
    const p = c.flat(c.discGeo, c.basic(0x241038, .85), x, z, r); p.renderOrder = 0; g.add(p);
    const rim = c.flat(c.ringGeo, c.basic(0x7a3cff, .55, true), x, z, r); g.add(rim); light(x, .4, z, r + 1.4, 0x7a3cff, .4, 0); // violet on the floor means danger room.pools.push({ x, z, r, m: p, rim });
  };
  const bell = (x, z, phase, s = 1, r = 3.4) => { // s scales the frame; r is how far its toll reaches
    for (const k of [-1, 1]) { box(x + k * .95 * s, z, .22 * s, .22 * s, 2.9 * s, m.wood, true, 1.45 * s, 10); }
    c.mesh(c.attrs(new THREE.BoxGeometry(2.2 * s, .2 * s, .24 * s), 10), m.wood, x, 2.95 * s, z, g);
    if (s > 1.1) for (const k of [-1, 1]) { const br = c.mesh(c.attrs(new THREE.BoxGeometry(.14, 1.3, .14), 10), m.wood, x + k * .75 * s, 2.5 * s, z, g); br.rotation.z = k * .7; }
    const piv = new THREE.Group(); piv.position.set(x, 2.85 * s, z); g.add(piv);
    const b = new THREE.Mesh(c.attrs(new THREE.LatheGeometry(BELL, 24), 11), m.bronze); b.scale.setScalar(s); piv.add(b);
    room.pillars.push({ x, z, r: .55 });
    const tel = c.flat(c.ringGeo, c.basic(0xa24cff, 0), x, z, r); g.add(tel);
    room.bells.push({ x, z, piv, tel, t: 3.5 + phase, per: 6.5, r });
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
  const cart = (x, z, ry, tip = false) => { // a handcart; tipped, it lies on its side with its load spilled
    const o0 = grp(x, z, ry), o = new THREE.Group(); o0.add(o); if (tip) { o.rotation.x = Math.PI / 2; o.position.y = .5; o.position.z = -.3; }
    const Q = (geo, px, py, pz, mat, kind = 10) => P(o, geo, mat, kind, px, py, pz);
    Q(new THREE.BoxGeometry(1.6, .5, 1), 0, .75, 0, m.wood); for (const s of [-1, 1]) { const w = Q(new THREE.CylinderGeometry(.42, .42, .08, 16), 0, .42, s * .55, m.wood); w.rotation.x = Math.PI / 2; }
    Q(new THREE.BoxGeometry(1.4, .06, .06), 1.4, .7, .25, m.wood).rotation.z = .25; Q(new THREE.BoxGeometry(1.4, .06, .06), 1.4, .7, -.25, m.wood).rotation.z = .25;
    if (!tip) for (let i = 0; i < 3; i++) Q(new THREE.SphereGeometry(.26, 10, 8), -.4 + i * .4, 1.15, (i % 2) * .2 - .1, m.burlap, 3);
    else for (let i = 0; i < 4; i++) { const [sx, sz] = rot(x, z, ry, -.6 + i * .45, .7 + (i % 2) * .35); sack(sx, sz, .7 + (i % 3) * .15); }
    room.pillars.push({ x, z, r: .85 });
  };
  const lanterns = (x0, z0, x1, z1) => { // a sagging line of paper lanterns, all of them dark but one
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector3(x0 + (x1 - x0) * u, 3.3 - Math.sin(u * Math.PI) * .6, z0 + (z1 - z0) * u)); }
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1a1612 })); g.add(ln);
    const lit = 2 + Math.floor(rand() * 4);
    for (let i = 1; i < 8; i++) { const p = pts[i * 2], on = i === lit;
      const l = c.mesh(c.attrs(new THREE.SphereGeometry(.16, 10, 8), 4), on ? m.wax : m.cloth[i % 3], p.x, p.y - .2, p.z, g); l.scale.y = 1.3;
      if (on) { c.mesh(new THREE.SphereGeometry(.4, 8, 6), c.basic(0xffb060, .18, true), p.x, p.y - .2, p.z, g); light(p.x, p.y - .3, p.z, 3.6, 0xffa850, .8); } }
  };
  const runner = (x, z, w, d, col) => { const r = c.mesh(c.attrs(new THREE.BoxGeometry(w, .02, d), 14), col, x, .012, z, g); r.renderOrder = -1; };

  // ---- dressing: the props that say which part of Halcyon this is ----
  const rand = seeded(spec.lay === 'street' ? `st${spec.d}-${spec.v}-${spec.seed}` : spec.lay || 'gate');
  const jar = (x, z, s = 1, y0 = 0, mat = m.clay) => { const p = c.mesh(c.attrs(new THREE.LatheGeometry(JAR, 16), 5), mat, x, y0, z, g); p.scale.setScalar(s * .5); return p; };
  const sack = (x, z, s = 1) => { const o = c.mesh(c.attrs(new THREE.SphereGeometry(.32, 12, 8), 3), m.burlap, x, .2 * s, z, g); o.scale.set(s, .7 * s, s * .85); o.rotation.y = rand() * 3; };
  const ok = (x, z, r) => clearAt(room, x, z, r + .25) && Math.hypot(x, z - (H - 1.3)) > 1.9 && !(z < -H + 2.8 && Math.abs(Math.abs(x) - DOORX) < 1.7) && Math.hypot(x, z) > 1.4;
  const solidAt = (x, z, r) => room.pillars.push({ x, z, r });
  const onWall = (o, x, z, y, wall) => { // 'n': on the north wall, facing south; 'w': on the west wall, facing east
    if (wall === 'n') o.position.set(x, y, -H + .03); else { o.position.set(-H + .03, y, z); o.rotation.y = Math.PI / 2; } o.renderOrder = -1; g.add(o); return o; };
  const decal = (tex, w, h, x, z, y, wall, col = 0xb0aca2) => onWall(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: col })), x, z, y, wall);
  // spots on the north and west walls, clear of the doors and pilasters (WS: three more on the west wall, kept for banners and shutters)
  const NX = [-8, 0, 8], WZ = [-8.1, -2.1, 3.9, 9.9], WS = [-5.1, .9, 6.9];
  function dress(d) {
    // grit and broken porcelain on every floor; the deeper in, the more of it
    const bits = [];
    for (let i = 0, n = [0, 100, 150, 140, 140, 200, 160, 120, 150, 220][d] || 0; i < n; i++) {
      const x = (rand() * 2 - 1) * (H - .3), z = (rand() * 2 - 1) * (H - .3); if (!ok(x, z, -.1)) continue;
      const sz = .03 + rand() * .07; bits.push([SHARD, new THREE.Matrix4().compose(new THREE.Vector3(x, .012, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand() * 3, 0)), new THREE.Vector3(sz * (1 + rand()), .02, sz))]);
    }
    if (bits.length) c.mesh(c.attrs(merged(bits), 6), d === 1 ? m.stone : m.porc, 0, 0, 0, g);
    // the Static were here: a teal sound wave, and a line from one of the Static's songs
    const wz = WZ.slice().sort(() => rand() - .5);
    if (d < 5) { const ty = .85 + rand() * .5; decal(tagTex(), 1.7, .85, 0, wz[0], ty, 'w', 0xffffff); light(-H + .7, ty, wz[0], 2.6, 0x3fd6c8, .5, 0); } // the Static's paint still glows a little
    const T = TAGS[d]; decal(lyricTex(T[Math.floor(rand() * T.length)]), 2.4, .6, 0, wz[1], 1.1 + rand() * .7, 'w', 0xffffff);
    if (d < 4) decal(noticeTex(Math.floor(rand() * NOTICES.length)), .7, .95, 0, wz[2], 1.6, 'w'); // the Cantors' notices, pasted over everything
    if (d === 1) { // the Quiet Market: shuttered windows, sacks and jars stacked by the walls, lanterns strung overhead
      for (const x of [-8, 8]) shutter(x, 0, 'n'); for (const z of WS) shutter(0, z, 'w');
      decal(bannerTex('market'), .9, 1.6, 0, 0, 2.1, 'n');
      corner(-H + .9, -H + .9); corner(-H + .9, H - .9); corner(H - .9, -H + .9); corner(H - .9, H - 1.2);
      lanterns(-H + .2, -H + .5, -DOORX - 1.3, -H + .5); lanterns(DOORX + 1.3, -H + .5, H - .2, -H + .5); lanterns(-H + .5, -H + 2, -H + .5, H - .4);
    } else if (d === 2) { // the Hushed Stair: Cantor banners, tall porcelain urns, stone arches that drip glaze
      for (const x of NX) decal(bannerTex('cantor'), .8, 1.9, x, 0, 1.9, 'n'); for (const z of [WS[0], WS[2]]) decal(bannerTex('cantor'), .8, 1.9, 0, z, 1.9, 'w');
      for (const [x, z] of [[-H + .8, -H + .8], [H - .8, -H + .8], [-H + .8, H - .8], [H - .8, H - .8]]) if (ok(x, z, .3)) { jar(x, z, 1.5, 0, m.porc); solidAt(x, z, .35); }
      for (const [x, z] of [[-8, -H + .25], [8, -H + .25], [-H + .25, WS[0]], [-H + .25, WS[2]]]) { const st = c.mesh(c.attrs(new THREE.ConeGeometry(.12, .9, 7), 13), m.porc, x, 2.7, z, g); st.rotation.x = Math.PI; } // glaze running down from the cornice
      for (const s of [-1, 1]) runner(s * (H - .5), 0, .35, 2 * H - 1, m.water); // channels that carry the overflow away
    } else if (d === 3) { // the Bellyard: small bells on brackets, chains hung from the cornice, a cracked bell sunk in the yard
      for (const x of NX) wallBell(x, 0, 'n'); for (const z of WZ) wallBell(0, z, 'w');
      for (const x of [-7.4, 8.2]) chain(x, -H + .1); for (const z of [-4.4, 6.2]) chain(-H + .1, z);
      corner(-H + .9, -H + .9); corner(H - .9, -H + .9); corner(H - .9, H - 1.2);
      for (const [x, z] of [[H - 1.6, 2.4], [-H + 1.8, 9.2]]) if (ok(x, z, .8)) { const b = c.mesh(c.attrs(new THREE.LatheGeometry(BELL, 20), 11), m.bronze, x, .55, z, g); b.rotation.set(1.9, rand() * 3, .3); b.scale.setScalar(1.1); solidAt(x, z, .7); }
      for (let i = 0; i < 5; i++) { const x = (rand() * 2 - 1) * (H - 2), z = (rand() * 2 - 1) * (H - 2); if (ok(x, z, .3)) { const rp = c.mesh(c.attrs(new THREE.TorusGeometry(.28, .07, 6, 18), 3), m.burlap, x, .07, z, g); rp.rotation.x = Math.PI / 2; } }
    } else if (d === 4) { // the Listening Halls: kneeling Stilled carved in porcelain, candles, banners, a long runner
      for (const x of [-8, 8]) decal(bannerTex('cantor'), .8, 1.9, x, 0, 2.6, 'n'); // the middle of the north wall belongs to the altar's ear
      for (const [x, z, ry] of [[-H + 1.4, -8.2, .8], [H - 1.4, -8.4, -.8], [-H + 1.4, 8.4, 2.3], [H - 1.6, 9.2, -2.3], [H - 1.4, -.6, -1.6]]) if (ok(x, z, .4)) { statue(x, z, ry); solidAt(x, z, .45); }
      for (let i = 0; i < 19; i++) { const x = -H + .3 + rand() * .4, z = -H + 1 + i * 1.2; if (ok(x, z, 0)) candle(x, z); }
      runner(0, 1, 2.2, 2 * H - 3, m.indigo);
    } else if (d === 5) { // Orsolo's gate: braziers, brass, banners, and the runner to his feet
      for (const x of [-8, 8]) decal(bannerTex('cantor'), 1, 2.4, x, 0, 2, 'n'); for (const z of WS) decal(bannerTex('cantor'), 1, 2.4, 0, z, 2, 'w');
      for (const [x, z] of [[-8.6, -8.4], [8.6, -8.4], [-8.6, 8.4], [8.6, 8.4]]) { brazier(x, z); solidAt(x, z, .4); }
      runner(0, 0, 3, 2 * H - 1, m.indigo);
    } else if (d === 6) { // the Glazeworks: soot, chains, the Cantors' notices on the kiln walls
      for (const x of [-7.4, 8.2]) chain(x, -H + .1); for (const z of [-4.4, 6.2]) chain(-H + .1, z);
      for (const x of NX) decal(bannerTex('cantor'), .8, 1.9, x, 0, 2.2, 'n'); corner(H - .9, H - 1.2); corner(-H + .9, -H + .9);
    } else if (d === 7) { // the Honoured Garden: candles at the foot of the walls, banners for the honoured dead
      for (const x of NX) decal(bannerTex('cantor'), .8, 1.9, x, 0, 2.2, 'n');
      for (let i = 0; i < 12; i++) { const x = -H + .3 + rand() * .4, z = -H + 1.5 + i * 1.8; if (ok(x, z, 0)) candle(x, z); }
    } else if (d === 8 || d === 9) { // the Seven Seats and the Spire: banners everywhere, brass, the runner
      for (const x of [-8, 8]) decal(bannerTex('cantor'), 1, 2.4, x, 0, 2.2, 'n'); for (const z of WS) decal(bannerTex('cantor'), 1, 2.4, 0, z, 2.2, 'w');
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
  function chain(x, z, top = 3.1) { const L = 4 + Math.floor(rand() * 6); for (let i = 0; i < L; i++) { const l = c.mesh(c.attrs(new THREE.TorusGeometry(.06, .016, 5, 10), 11), m.dark, x, top - i * .11, z, g); l.rotation.y = i % 2 ? Math.PI / 2 : 0; } }
  function statue(x, z, ry, y0 = 0, s = 1) { // a Stilled, kneeling, glazed where it knelt
    const st = new THREE.Group(); statue.last = st; st.position.set(x, y0, z); st.rotation.y = ry; st.scale.setScalar(s); g.add(st);
    const P = (geo, px, py, pz, sx = 1, sy = 1, sz = 1, rx = 0) => { const o = new THREE.Mesh(c.attrs(geo, 13), m.porc); o.position.set(px, py, pz); o.scale.set(sx, sy, sz); o.rotation.x = rx; o.renderOrder = -2; st.add(o); };
    P(new THREE.BoxGeometry(.8, .2, .8), 0, .1, 0); P(new THREE.SphereGeometry(.26, 12, 10), 0, .42, -.05, 1, .8, 1.2);
    P(new THREE.SphereGeometry(.24, 12, 10), 0, .78, .05, 1, 1.35, .8, .5); P(new THREE.SphereGeometry(.13, 12, 10), 0, 1.08, .26, 1, 1.1, 1, .6);
    for (const sx of [-1, 1]) P(new THREE.CylinderGeometry(.06, .05, .5, 8), sx * .14, .78, .28, 1, 1, 1, -1.2);
  }
  function candle(x, z, y0 = 0) {
    if ((candle.n = (candle.n || 0) + 1) % 3 === 0) light(x, y0 + .5, z, 2.8, 0xffb060, .5); // candles light in threes: one light for each little group
    const h = .15 + rand() * .25; c.mesh(c.attrs(new THREE.CylinderGeometry(.04, .045, h, 8), 5), m.wax, x, y0 + h / 2, z, g);
    c.mesh(new THREE.SphereGeometry(.035, 6, 5), c.basic(0xffc070, .95, true), x, y0 + h + .05, z, g); c.mesh(new THREE.SphereGeometry(.14, 8, 6), c.basic(0xffa040, .14, true), x, y0 + h + .05, z, g);
  }
  function brazier(x, z) {
    c.mesh(c.attrs(new THREE.CylinderGeometry(.06, .12, 1, 8), 11), m.brass, x, .5, z, g); c.mesh(c.attrs(new THREE.CylinderGeometry(.38, .16, .3, 14), 11), m.bronze, x, 1.1, z, g);
    c.mesh(new THREE.SphereGeometry(.22, 10, 8), c.basic(0xb070ff, .9, true), x, 1.3, z, g); c.mesh(new THREE.SphereGeometry(.6, 10, 8), c.basic(0x7a3cff, .16, true), x, 1.35, z, g); light(x, 1.5, z, 4.4, 0x8a50ff, 1.1);
  }

  /* ---- architecture: the bigger pieces the rooms are built from ---- */
  const rot = (x, z, ry, lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)]; // a point in a turned group, in the room
  const pier = (x, z, h = 2.7, mat = m.stone) => { // a square stone pier with a plinth and a cap; collides as a circle so the crowd slides past
    box(x, z, .5, .5, h, mat, false); box(x, z, .72, .72, .24, mat, false, .12); box(x, z, .68, .68, .16, mat, false, h);
    room.pillars.push({ x, z, r: .38 });
  };
  const archTop = (x, z, span, h, alongZ = false, mat = m.stone) => { // the curve and keystone between two piers
    const o = grp(x, z, alongZ ? Math.PI / 2 : 0);
    P(o, new THREE.TorusGeometry(span / 2, .2, 8, 28, Math.PI), mat, 9, 0, h + .08, 0).scale.z = 1.25;
    P(o, new THREE.BoxGeometry(.32, .44, .52), mat, 9, 0, h + .08 + span / 2, 0);
  };
  const arch = (x, z, span = 2.6, h = 2.7, alongZ = false) => { // a lone arch, its opening across x (or across z)
    for (const k of [-1, 1]) pier(alongZ ? x : x + k * span / 2, alongZ ? z + k * span / 2 : z, h); archTop(x, z, span, h, alongZ);
  };
  const arcade = (z, xs, h = 2.7) => { // a row of piers along x at z, arched wherever the bay is narrow enough
    for (const x of xs) pier(x, z, h);
    for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1]; if (b - a < 3.6) archTop((a + b) / 2, z, b - a, h); }
  };
  const plinth = (x, z, w = 1.1, h = .7, mat = m.stone) => { box(x, z, w, w, h, mat, true); box(x, z, w + .16, w + .16, .1, mat, false, h + .05); box(x, z, w + .2, w + .2, .14, mat, false, .07); };
  const monument = (x, z, ry = 0, s = 1.15) => { // a glazed Stilled on a plinth, candles guttering at its feet
    plinth(x, z, 1.1, .7); statue(x, z, ry, .8, s);
    for (const [dx, dz] of [[-.8, .75], [.75, .8], [.82, -.6], [-.7, -.82], [.15, .9]]) candle(x + dx, z + dz);
    const wax = c.flat(c.discGeo, c.basic(0xe8dcb8, .25), x, z + .2, 1.05); wax.renderOrder = -1; g.add(wax); light(x, .7, z + .8, 2.8, 0xffb060, .4);
  };
  const slab = (x, z, w, d, lvl) => { // a terrace tier: a low paving slab with a pale nosing along its south edge
    const h = .055 * lvl; box(x, z, w, d, h, m.step, false, h / 2, 8); box(x, z + d / 2 - .07, w, .14, h + .012, m.pale, false, (h + .012) / 2, 9);
  };
  const balustrade = (x, z, len, alongZ = false, h = .95) => { // a low stone rail with turned balusters; solid
    const w = alongZ ? .34 : len, d = alongZ ? len : .34; box(x, z, w, d, .2, m.stone, true, .1); box(x, z, w + .06, d + .06, .12, m.pale, false, h);
    const n = Math.max(2, Math.floor(len / .32)), list = [], bal = new THREE.CylinderGeometry(.07, .09, h - .26, 8);
    for (let i = 0; i < n; i++) { const u = -len / 2 + .16 + i * (len - .32) / (n - 1); list.push([bal, M4(alongZ ? x : x + u, .2 + (h - .26) / 2, alongZ ? z + u : z)]); }
    batch(list, m.pale, 13);
    for (const k of [-1, 1]) box(alongZ ? x : x + k * len / 2, alongZ ? z + k * len / 2 : z, .4, .4, h + .2, m.stone, false);
  };
  const urn = (x, z, s = 1.3) => { box(x, z, .7, .7, .35, m.stone, false); jar(x, z, s, .35, m.porc); solidAt(x, z, .42); };
  const bridge = (x, z, len, w = 2) => { // a footbridge along z: planks, a gentle hump, rails, posts at the four corners
    const planks = [], pl = new THREE.BoxGeometry(w, .06, .26), n = Math.floor(len / .3);
    for (let i = 0; i < n; i++) { const u = -len / 2 + (i + .5) * len / n, y = .04 + Math.cos(u / len * Math.PI) * .07; planks.push([pl, M4(x, y, z + u, 0, (i % 3 - 1) * .015)]); }
    batch(planks, m.timber, 10);
    for (const k of [-1, 1]) {
      box(x + k * (w / 2 + .05), z, .08, len, .08, m.wood, false, .85, 10);
      for (let i = 0; i <= 4; i++) c.mesh(c.attrs(new THREE.BoxGeometry(.08, .8, .08), 10), m.wood, x + k * (w / 2 + .05), .42, z - len / 2 + i * len / 4, g);
      for (const e of [-1, 1]) { box(x + k * (w / 2 + .1), z + e * len / 2, .3, .3, 1, m.stone, false); solidAt(x + k * (w / 2 + .1), z + e * len / 2, .2); }
    }
  };
  const stump = (x, z, r, h) => { // a broken tower: a drum of courses, sheared off, rubble at its foot
    c.mesh(c.attrs(new THREE.CylinderGeometry(r * .94, r, h, 20), 9), m.stone, x, h / 2, z, g);
    c.mesh(c.attrs(new THREE.CylinderGeometry(r + .08, r + .14, .3, 20), 9), m.pale, x, .15, z, g);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + rand(), hh = .3 + rand() * .9; const t = c.mesh(c.attrs(new THREE.BoxGeometry(.5, hh, .4), 9), m.stone, x + Math.cos(a) * r * .72, h + hh / 2 - .05, z + Math.sin(a) * r * .72, g); t.rotation.y = -a; }
    const rub = [];
    for (let i = 0; i < 9; i++) { const a = rand() * 6.283, d = r + .3 + rand() * .7, s = .18 + rand() * .22; rub.push([ROCKS[i % 4], M4(x + Math.cos(a) * d, s * .3, z + Math.sin(a) * d, rand() * .6, rand() * 3, rand() * .4, s * 1.5, s * 1.05, s * 1.2)]); }
    batch(rub, m.stone, 9); solidAt(x, z, r + .05);
  };
  const brokenCol = (x, z, r = .42, h = 1.6) => { // a porcelain column snapped part-way up; the rest lies beside it
    c.mesh(c.attrs(new THREE.CylinderGeometry(r * .92, r, h, 20), 13), m.porc, x, h / 2, z, g); c.mesh(c.attrs(new THREE.BoxGeometry(r * 2.3, .24, r * 2.3), 9), m.stone, x, .12, z, g);
    const tip = c.mesh(c.attrs(new THREE.ConeGeometry(r * .9, .5, 20, 1, true), 13), m.porc, x, h + .2, z, g); tip.scale.set(1, 1, .6); tip.rotation.z = .4;
    const a = rand() * 6.283, dr = c.mesh(c.attrs(new THREE.CylinderGeometry(r * .9, r * .9, .9, 20), 13), m.porc, x + Math.cos(a) * (r + .6), r * .9, z + Math.sin(a) * (r + .6), g); dr.rotation.set(Math.PI / 2, 0, a + Math.PI / 2);
    solidAt(x, z, r); solidAt(x + Math.cos(a) * (r + .6), z + Math.sin(a) * (r + .6), r * .8);
  };
  const crates = (x, z) => { // a stack: three on the ground, one on top
    crate(x - .38, z - .3, .72); crate(x + .38, z - .25, .68); crate(x, z + .42, .7);
    const t = box(x, z, .62, .62, .62, m.wood, false, .72 + .31, 10); t.rotation.y = .5;
  };
  const shutterScreen = (x, z, alongZ = false) => { // two posts, a bar, and old window shutters hung off it to dry
    const o = grp(x, z, alongZ ? Math.PI / 2 : 0);
    for (const k of [-1, 1]) P(o, new THREE.BoxGeometry(.12, 2.4, .12), m.wood, 10, k * 1.2, 1.2, 0);
    P(o, new THREE.BoxGeometry(2.6, .1, .1), m.wood, 10, 0, 2.35, 0);
    for (let i = 0; i < 3; i++) { const s = P(o, new THREE.BoxGeometry(.66, 1.3, .05), i === 1 ? m.cloth[0] : m.wood, 10, -.76 + i * .76, 1.6, 0, (i - 1) * .12, 0, (i - 1) * .06); s.position.z = (i - 1) * .06; }
    room.boxes.push(alongZ ? { x, z, w: .3, d: 2.4 } : { x, z, w: 2.4, d: .3 });
  };
  const lamppost = (x, z) => { // an iron street lamp gone dark; one in three still holds a guttering wick
    c.mesh(c.attrs(new THREE.CylinderGeometry(.06, .09, 2.8, 8), 11), m.iron, x, 1.4, z, g); c.mesh(c.attrs(new THREE.BoxGeometry(.32, .12, .32), 11), m.iron, x, .06, z, g);
    c.mesh(c.attrs(new THREE.CylinderGeometry(.14, .2, .36, 6), 11), m.brass, x, 2.95, z, g); c.mesh(c.attrs(new THREE.ConeGeometry(.24, .2, 6), 11), m.iron, x, 3.22, z, g);
    if (rand() < .4) { c.mesh(new THREE.SphereGeometry(.32, 8, 6), c.basic(0xffb060, .2, true), x, 2.95, z, g); c.mesh(new THREE.SphereGeometry(.09, 8, 6), c.basic(0xffd8a0, .95, true), x, 2.95, z, g); light(x, 2.9, z, 4.8, 0xff9a48, .95); }
    solidAt(x, z, .16);
  };
  // where someone was selling when the hush came: the stool kicked over, the scale dropped, the fruit rolled away, a lamp still lit in the dust
  const leftStall = (x, z) => {
    const o = grp(x, z, rand() * 6.28);
    P(o, bevBox(.42, .06, .42), m.timber, 10, .2, .21, 0, 0, 0, 1.45); for (const [lx, lz] of [[-.15, -.15], [.15, -.15], [0, .16]]) P(o, new THREE.CylinderGeometry(.025, .03, .4, 6), m.timber, 10, .02, .2 + lx * .4, lz, 0, 0, 1.45).position.x = -.02;
    P(o, new THREE.CylinderGeometry(.02, .02, .9, 6), m.brass, 11, -.5, .04, .3, 0, 0, 1.5); for (const k of [-1, 1]) P(o, new THREE.CylinderGeometry(.16, .12, .04, 14), m.brass, 11, -.5 + k * .38, .03, .3 + k * .12, .25 * k);
    for (let i = 0; i < 7; i++) P(o, new THREE.SphereGeometry(.07, 8, 6), m.cloth[i % 3], 3, -.9 + rand() * 1.9, .06, -.7 + rand() * 1.4).scale.y = .8;
    P(o, new THREE.CylinderGeometry(.1, .12, .2, 8), m.iron, 11, .55, .1, -.45, 1.4, 0, .3); P(o, new THREE.SphereGeometry(.05, 6, 5), c.basic(0x9ffcf2, .95, true), 3, .62, .1, -.42);
    const [lx, lz] = rot(x, z, o.rotation.y, .55, -.45); light(lx, .35, lz, 2.4, 0x3fd6c8, .7); solidAt(x, z, .55);
  };
  // the Cantors' notices, pasted one over another on a board at the corner; a bucket of paste and its brush left under it
  const noticeBoard = (x, z) => {
    const o = grp(x, z, Math.PI / 4 + (rand() - .5) * .3);
    for (const k of [-1, 1]) P(o, bevBox(.12, 2.3, .12), m.timber, 10, k * .78, 1.15, 0);
    P(o, bevBox(1.75, 1.05, .07), m.wood, 10, 0, 1.55, 0); P(o, bevBox(1.9, .1, .22), m.timber, 10, 0, 2.14, .02);
    for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(new THREE.PlaneGeometry(.42, .56), new THREE.MeshBasicMaterial({ map: noticeTex(Math.floor(rand() * NOTICES.length)), transparent: true, depthWrite: false, color: 0xb0aca2 })); n.position.set(-.6 + i * .4 + (rand() - .5) * .1, 1.55 + (rand() - .5) * .25, .045); n.rotation.z = (rand() - .5) * .2; n.renderOrder = -1; o.add(n); }
    P(o, new THREE.CylinderGeometry(.17, .14, .3, 12), m.iron, 11, .3, .15, .35); P(o, new THREE.CylinderGeometry(.015, .015, .5, 5), m.timber, 10, .36, .35, .38, .35, 0, .3);
    solidAt(x, z, .55);
  };
  // a tall Cantor stele: narrow, plain, a brass band and the seven-spoke seal in porcelain near the top. Every square has one
  const obelisk = (x, z) => {
    box(x, z, .62, .62, .3, m.stone, false, .15); box(x, z, .46, .46, 3.9, m.pale, false, 2.1); c.mesh(c.attrs(new THREE.ConeGeometry(.34, .55, 4), 9), m.pale, x, 4.32, z, g).rotation.y = Math.PI / 4;
    box(x, z, .5, .5, .07, m.brass, false, 3.45, 11); box(x, z, .5, .5, .07, m.brass, false, .55, 11);
    const seal = [], sg = new THREE.TorusGeometry(.17, .022, 6, 20), sp = new THREE.BoxGeometry(.018, .12, .02);
    for (const [fx, fz, ry] of [[0, .235, 0], [.235, 0, Math.PI / 2]]) { seal.push([sg, M4(x + fx, 2.95, z + fz, 0, ry, 0)]); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; seal.push([sp, M4(x + fx + (ry ? 0 : Math.sin(a) * .1), 2.95 + Math.cos(a) * .1, z + fz + (ry ? Math.sin(a) * .1 : 0), ry ? -a : 0, ry, ry ? 0 : -a)]); } }
    batch(seal, m.porc, 13); solidAt(x, z, .42);
  };
  // the Hushed Stair: a Stilled knelt at a little porcelain altar, two candles, glaze run down and pooled
  const stairNiche = (x, z) => { const ry = rand() * 6.28, o = grp(x, z, ry);
    P(o, bevBox(.7, .7, .45), m.porc, 13, 0, .35, -.4); P(o, bevBox(.8, .06, .55), m.pale, 9, 0, .73, -.4);
    for (const k of [-1, 1]) { P(o, new THREE.CylinderGeometry(.035, .04, .22, 8), m.wax, 5, k * .25, .87, -.4); P(o, new THREE.SphereGeometry(.03, 6, 5), c.basic(0xffc070, .95, true), 3, k * .25, 1.0, -.4); }
    P(o, new THREE.CylinderGeometry(.42, .42, .012, 20), m.porc, 6, .15, .006, .05).scale.z = .6;
    const [sx, sz] = rot(x, z, ry, 0, .45); statue(sx, sz, ry + Math.PI, 0, .85); const [lx, lz] = rot(x, z, ry, 0, -.2); light(lx, 1, lz, 3, 0xffb060, .6); solidAt(x, z, .7); };
  // the Bellyard: a casting pit, the bronze still glowing in it, the tongs dropped, a mould split open
  const castPit = (x, z) => { const ring = [], seg = new THREE.BoxGeometry(.5, .22, .22);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; ring.push([seg, M4(x + Math.cos(a) * .85, .11, z + Math.sin(a) * .85, 0, -a + Math.PI / 2, 0)]); } batch(ring, m.stone, 9);
    const melt = c.flat(c.discGeo, c.basic(0xff7a2a, .92, true), x, z, .7); melt.position.y = .05; g.add(melt);
    for (const k of [-1, 1]) { const t = c.mesh(c.attrs(new THREE.BoxGeometry(1.1, .04, .05), 11), m.iron, x + 1.2, .03, z + k * .06, g); t.rotation.y = .4 + k * .08; }
    for (const k of [0, 1]) { const h = c.mesh(c.attrs(new THREE.LatheGeometry(BELL, 14, 0, Math.PI), 9), m.clay, x - 1.15 - k * .3, .3, z + .5 + k * .2, g); h.scale.setScalar(.5); h.rotation.set(1.4 + k * .3, k * 2, 0); }
    light(x, .5, z, 4, 0xff7a2a, 1.1); solidAt(x, z, .9); };
  // the Listening Halls: a lectern with the book of who said what, open, a candle burning down, a brass ear-horn to listen with
  const lectern = (x, z) => { const o = grp(x, z, rand() * 6.28);
    P(o, bevBox(.18, 1.05, .18), m.timber, 10, 0, .52, 0); P(o, bevBox(.6, .06, .5), m.timber, 10, 0, 1.07, 0, -.35);
    for (const k of [-1, 1]) P(o, new THREE.PlaneGeometry(.26, .36), m.pale, 5, k * .14, 1.12, .02, -.35 - Math.PI / 2, 0, k * .08);
    P(o, new THREE.CylinderGeometry(.03, .035, .16, 8), m.wax, 5, .28, 1.15, -.15); P(o, new THREE.SphereGeometry(.028, 6, 5), c.basic(0xffc070, .95, true), 3, .28, 1.26, -.15);
    P(o, new THREE.ConeGeometry(.2, .55, 14, 1, true), m.brass, 11, -.35, 1.25, -.1, 0, 0, 1.2);
    light(x, 1.4, z, 3, 0xffb060, .6); solidAt(x, z, .4); };
  // the Glazeworks: an open vat of white glaze, a ladle across it, the floor around it splashed
  const glazeVat = (x, z) => {
    c.mesh(c.attrs(new THREE.CylinderGeometry(.55, .5, .8, 20), 10), m.timber, x, .4, z, g); for (const y of [.15, .65]) c.mesh(c.attrs(new THREE.TorusGeometry(.53, .025, 6, 24), 11), m.iron, x, y, z, g).rotation.x = Math.PI / 2;
    c.mesh(c.attrs(new THREE.CylinderGeometry(.5, .5, .02, 20), 6), m.porc, x, .78, z, g); const ld = c.mesh(c.attrs(new THREE.CylinderGeometry(.02, .02, 1.2, 6), 11), m.iron, x + .1, .85, z, g); ld.rotation.z = 1.3;
    for (let i = 0; i < 4; i++) { const sp = c.flat(c.discGeo, c.basic(0xe8e4d8, .5), x + (rand() - .5) * 1.8, z + (rand() - .5) * 1.8, .12 + rand() * .2); sp.renderOrder = -1; g.add(sp); }
    solidAt(x, z, .6); };
  // the Honoured Garden: a grave someone still visits; a wreath gone brown and three candles
  const wreathGrave = (x, z) => { stele(x, z, rand() * 6.28, false); const w = c.mesh(c.attrs(new THREE.TorusGeometry(.24, .07, 8, 20), 3), m.burlap, x + .3, .07, z + .35, g); w.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) candle(x - .35 + i * .2, z + .45 + (i % 2) * .1); light(x, .5, z + .4, 2.8, 0xffb060, .55); };
  // the Seven Seats: a petition table, the scrolls nobody answered, the brass bell they ring for silence
  const petition = (x, z) => { const o = grp(x, z, rand() < .5 ? 0 : Math.PI / 2);
    P(o, bevBox(1.8, .08, .7), m.timber, 10, 0, .78, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) P(o, bevBox(.08, .74, .08), m.timber, 10, a * .8, .37, b * .28);
    for (let i = 0; i < 5; i++) P(o, new THREE.CylinderGeometry(.04, .04, .36, 8), m.pale, 5, -.6 + i * .28, .85, (rand() - .5) * .3, 0, rand(), Math.PI / 2);
    P(o, new THREE.LatheGeometry(BELL, 14), m.brass, 11, .7, .82, .1).scale.setScalar(.14); solidAt(x, z, .9); };
  const bench = (x, z, alongZ = false, len = 1.7) => { const w = alongZ ? .5 : len, d = alongZ ? len : .5; box(x, z, w, d, .1, m.stone, true, .45); for (const k of [-1, 1]) box(alongZ ? x : x + k * (len / 2 - .2), alongZ ? z + k * (len / 2 - .2) : z, .3, .3, .42, m.stone, false, .21); };
  const banner = (x, z, ry, w = .8, h = 2, top = 3.3) => { // a Cantor banner hung from a brass rod
    const o = grp(x, z, ry), mt = new THREE.MeshBasicMaterial({ map: bannerTex('cantor'), transparent: true, side: THREE.DoubleSide, color: 0xb8b0c8 });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); b.position.y = top - h / 2; b.renderOrder = -1; o.add(b);
    P(o, new THREE.CylinderGeometry(.03, .03, w + .2, 6), m.brass, 11, 0, top + .02, 0, 0, 0, Math.PI / 2);
  };
  const scaffold = (x, z, w, d, h) => { // poles, ledgers, braces, a ladder and a couple of plank decks; only the poles collide
    const W = [], pole = new THREE.CylinderGeometry(.06, .07, 1, 6), bar = new THREE.BoxGeometry(1, .06, .06), xs = [x - w / 2, x + w / 2], zs = [z - d / 2, z + d / 2];
    for (const px of xs) for (const pz of zs) { W.push([pole, M4(px, h / 2, pz, 0, 0, 0, 1, h, 1)]); solidAt(px, pz, .14); }
    for (let y = 1.2; y < h; y += 1.2) { for (const pz of zs) W.push([bar, M4(x, y, pz, 0, 0, 0, w + .2, 1, 1)]); for (const px of xs) W.push([bar, M4(px, y, z, 0, Math.PI / 2, 0, d + .2, 1, 1)]); }
    const br = Math.atan2(h - .6, w); for (const pz of zs) W.push([bar, M4(x, h / 2, pz, 0, 0, pz === zs[0] ? br : -br, Math.hypot(w, h - .6), 1, 1)]);
    for (let i = 0; i < Math.floor(h / .3); i++) W.push([bar, M4(xs[1] + .2, .25 + i * .3, z, 0, Math.PI / 2, 0, .5, 1, 1)]); // ladder rungs
    for (const k of [-.25, .25]) W.push([pole, M4(xs[1] + .2, h / 2, z + k, 0, 0, 0, .7, h, .7)]);
    batch(W, m.timber, 10);
    const pk = [], plank = new THREE.BoxGeometry(w + .3, .05, .28);
    for (const y of [h - .1]) for (let i = 0; i < Math.floor(d / .32); i++) if (i % 4 !== 2) pk.push([plank, M4(x, y, z - d / 2 + .16 + i * .32, 0, (rand() - .5) * .04)]);
    batch(pk, m.wood, 10);
    jar(x - w / 4, z, .9, h - .07); sack(x + w / 4, z + .2, .6);
  };
  const pulley = (x, z, side = 1, h = 4.2) => { // a gallows-post with a wheel, a rope, and a bronze counterweight swinging low
    c.mesh(c.attrs(new THREE.CylinderGeometry(.13, .17, h, 8), 10), m.timber, x, h / 2, z, g); c.mesh(c.attrs(new THREE.BoxGeometry(.5, .2, .5), 9), m.stone, x, .1, z, g);
    c.mesh(c.attrs(new THREE.BoxGeometry(1.3, .14, .14), 10), m.timber, x + side * .55, h - .1, z, g);
    const br = c.mesh(c.attrs(new THREE.BoxGeometry(.1, .9, .1), 10), m.timber, x + side * .3, h - .45, z, g); br.rotation.z = side * .75;
    const wh = c.mesh(c.attrs(new THREE.TorusGeometry(.2, .05, 6, 16), 11), m.iron, x + side * 1.05, h - .35, z, g); wh.rotation.y = Math.PI / 2;
    const wy = 1.3 + rand() * .8, rp = new THREE.LineBasicMaterial({ color: 0x4a3a26 });
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x + side * 1.25, h - .35, z), new THREE.Vector3(x + side * 1.25, wy + .3, z)]), rp));
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x + side * .85, h - .35, z), new THREE.Vector3(x + side * .4, .9, z + .05), new THREE.Vector3(x + side * .16, .9, z)]), rp));
    c.mesh(c.attrs(new THREE.CylinderGeometry(.22, .3, .55, 10), 11), m.bronze, x + side * 1.25, wy, z, g);
    const coil = c.mesh(c.attrs(new THREE.TorusGeometry(.28, .07, 6, 18), 3), m.rope, x - side * .5, .07, z + .3, g); coil.rotation.x = Math.PI / 2;
    solidAt(x, z, .26);
  };
  const shardBell = (x, z, s = 1, ry = 0) => { // a piece of a burst bell, big enough to crouch behind
    const o = grp(x, z, ry), q = P(o, new THREE.LatheGeometry(BELL, 16, 0, 2.4), m.bronze, 11, 0, .25 * s, 0, 1.75, 0, .2); q.scale.setScalar(1.35 * s); q.material.side = THREE.DoubleSide;
    P(o, new THREE.BoxGeometry(.5 * s, .14, .2 * s), m.bronze, 11, .7 * s, .07, .4 * s, 0, .8, .3);
    solidAt(x, z, .62 * s);
  };
  const dais = (x, z, w, d, steps = 2, mat = m.step) => { for (let i = 0; i < steps; i++) { const h = .07 * (i + 1); box(x, z, w - i * .7, d - i * .7, h, mat, false, h / 2, 8); box(x, z + (d - i * .7) / 2 - .06, w - i * .7, .12, h + .01, m.pale, false, (h + .01) / 2, 9); } };
  const wall = (x, z, w, d, h = 2.8, mat = m.stone) => { box(x, z, w, d, h, mat, true, h / 2, 9); box(x, z, w + .16, d + .16, .18, m.pale, false, h + .04); box(x, z, w + .1, d + .1, .26, mat, false, .13); };
  const pew = (x, z, len = 2) => { box(x, z, len, .45, .08, m.timber, true, .46, 10); box(x, z + .2, len, .06, .5, m.timber, false, .75, 10); for (const k of [-1, 1]) box(x + k * (len / 2 - .08), z, .08, .45, .46, m.timber, false, .23, 10); };

  // pieces shared by the district halls and the street chambers
  const kiln = (x, z, r) => {
    const d = c.mesh(c.attrs(new THREE.SphereGeometry(r, 24, 12, 0, 6.283, 0, 1.57), 9), m.clay, x, 0, z, g); d.scale.y = 1.25;
    c.mesh(c.attrs(new THREE.CylinderGeometry(r * .22, r * .26, 1.6, 12), 9), m.clay, x, r * 1.25 + .5, z, g);
    for (let i = 0; i < 3; i++) c.mesh(c.attrs(new THREE.TorusGeometry(r * (1 - i * .18), .05, 6, 28), 11), m.iron, x, .4 + i * .55 * r, z, g).rotation.x = Math.PI / 2;
    const mouth = c.mesh(new THREE.CircleGeometry(r * .32, 16, 0, Math.PI), c.basic(0xff7a3a, .95, true), x, .02, z + r * .99, g); mouth.renderOrder = 1;
    c.mesh(new THREE.SphereGeometry(r * .7, 10, 8), c.basic(0xff6a2a, .1, true), x, .4, z + r * 1.05, g); light(x, .7, z + r * 1.2, 4.6, 0xff7a3a, 1.25);
    solidAt(x, z, r * .98);
  };
  const stele = (x, z, ry, lit) => {
    const o = grp(x, z, ry); P(o, new THREE.BoxGeometry(.5, .8, .12), m.pale, 9, 0, .4, 0); P(o, new THREE.CylinderGeometry(.25, .25, .12, 14, 1, false, 0, Math.PI), m.pale, 9, 0, .8, 0, Math.PI / 2, 0, Math.PI / 2);
    if (lit) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(.05, .44), c.basic(0xb27bff, .9, true)); gl.position.set(0, .55, .065); o.add(gl); const gh = new THREE.Mesh(new THREE.PlaneGeometry(.24, .05), gl.material); gh.position.set(0, .62, .065); o.add(gh);
      const pl0 = c.flat(c.discGeo, c.basic(0xa24cff, .18, true), x + Math.sin(ry) * .55, z + Math.cos(ry) * .55, .55); g.add(pl0); room.graves.push({ x: x + Math.sin(ry) * .8, z: z + Math.cos(ry) * .8, cd: 2 + rand() * 4, mat: gl.material, pool: pl0 }); light(x + Math.sin(ry) * .4, .7, z + Math.cos(ry) * .4, 2.4, 0x9a5cff, .45, 0); }
    solidAt(x, z, .32);
  };
  const cypress = (x, z, h) => { c.mesh(c.attrs(new THREE.ConeGeometry(.55, h, 10), 13), m.porc, x, h / 2 + .2, z, g); c.mesh(c.attrs(new THREE.CylinderGeometry(.12, .14, .4, 8), 10), m.timber, x, .2, z, g); solidAt(x, z, .5); };
  // a great bell on a timber frame, rung by a Cantor from across the floor
  const bossBell = (x, z, s) => {
    for (const k of [-1, 1]) box(x + k * 1.05 * s, z, .26 * s, .26 * s, 3.4 * s, m.timber, true, 1.7 * s, 10);
    c.mesh(c.attrs(new THREE.BoxGeometry(2.5 * s, .26 * s, .3 * s), 10), m.timber, x, 3.45 * s, z, g);
    for (const k of [-1, 1]) { const br = c.mesh(c.attrs(new THREE.BoxGeometry(.16, 1.4, .16), 10), m.timber, x + k * .8 * s, 2.95 * s, z, g); br.rotation.z = k * .7; }
    const piv = new THREE.Group(); piv.position.set(x, 3.3 * s, z); g.add(piv); const b = new THREE.Mesh(c.attrs(new THREE.LatheGeometry(BELL, 24), 11), m.bronze); b.scale.setScalar(s * 1.2); piv.add(b);
    room.pillars.push({ x, z, r: .7 }); room.bossBells.push({ x, z, piv, sw: 0 });
  };
  /* ---------- floor plans: the chamber's outline. The arena's square stays underneath; wall mass fills what the plan leaves out.
     Walls stand tall to the north and west, and break down to a parapet on the open south and east, so nothing hides the floor. ---------- */
  const massH = (cx, cz) => (cx <= 1 && cz <= 1) || (cx > 0 && cz < -5) || (cx < -5 && cz > 0) ? 3.3 : 1.05;
  const WM = c.wallMat || m.stone;
  const coping = (x0, z0, x1, z1, h) => { const len = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0);
    c.mesh(c.attrs(bevBox(len + .12, .2, .34), 9), m.pale, (x0 + x1) / 2, h + .06, (z0 + z1) / 2, g).rotation.y = ry; c.mesh(c.attrs(bevBox(len + .06, .3, .3), 9), WM, (x0 + x1) / 2, .15, (z0 + z1) / 2, g).rotation.y = ry;
    if (h > 2) for (let u = 1.6; u < len - 1; u += 3.1) { const k = u / len, o = c.mesh(c.attrs(bevBox(.4, h, .24), 9), WM, x0 + (x1 - x0) * k, h / 2, z0 + (z1 - z0) * k, g); o.rotation.y = ry; } };
  const polyOf = pts => ({ poly: pts.map(([x, z], i) => { const [x1, z1] = pts[(i + 1) % pts.length]; let nx = z1 - z, nz = -(x1 - x), l = Math.hypot(nx, nz); nx /= l; nz /= l; if (nx * x + nz * z < 0) { nx = -nx; nz = -nz; } return { x, z, nx, nz }; }) });
  const planPoly = pts => { // a convex outline, corners in order; the origin is always inside it
    room.plan = polyOf(pts);
    const onEdge = (a, b) => (Math.abs(a[0]) === H && a[0] === b[0]) || (Math.abs(a[1]) === H && a[1] === b[1]), n = pts.length;
    let s = 0; while (s < n && !onEdge(pts[s], pts[(s + 1) % n])) s++;
    for (let i = 0; i < n;) { const a = (s + i) % n; if (onEdge(pts[a], pts[(a + 1) % n])) { i++; continue; }
      const chain = [pts[a]]; while (i < n && !onEdge(pts[(s + i) % n], pts[(s + i + 1) % n])) { chain.push(pts[(s + i + 1) % n]); i++; }
      const A = chain[0], B = chain[chain.length - 1], cx0 = Math.abs(A[0]) === H ? A[0] : B[0], cz0 = Math.abs(A[1]) === H ? A[1] : B[1], all = [...chain, [cx0, cz0]];
      const mx = all.reduce((t, p) => t + p[0], 0) / all.length, mz = all.reduce((t, p) => t + p[1], 0) / all.length, h = massH(mx, mz);
      const sh = new THREE.Shape(); all.forEach(([x, z], k) => k ? sh.lineTo(x, -z) : sh.moveTo(x, -z)); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); c.mesh(c.attrs(geo, 9), WM, 0, 0, 0, g);
      for (let k = 0; k < chain.length - 1; k++) coping(chain[k][0], chain[k][1], chain[k + 1][0], chain[k + 1][1], h); } };
  const planBlock = (x, z, w, d) => { const h = massH(x, z); box(x, z, w, d, h, WM, true, h / 2, 9); box(x, z, w + .14, d + .14, .2, m.pale, false, h + .06); box(x, z, w + .1, d + .1, .3, WM, false, .15); room.boxes[room.boxes.length - 1].plan = 1; (room.planBoxes = room.planBoxes || []).push({ x, z, w, d, plan: 1 });
    if (h > 2) for (const [px, pz, pw, pd] of [[x, z + d / 2 * Math.sign(-z || 1), w * .5, .2], [x + w / 2 * Math.sign(-x || 1), z, .2, d * .5]]) box(px, pz, pw, pd, h * .82, WM, false, h * .41); };
  const roundPts = () => { const R = 6.5, p = [], sn = v => Math.abs(Math.abs(v) - H) < 1e-6 ? Math.sign(v) * H : v; for (const [sx, sz, a0] of [[1, -1, -Math.PI / 2], [1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI]]) for (let k = 0; k <= 5; k++) { const a = a0 + k / 5 * Math.PI / 2; p.push([sn(sx * (H - R) + Math.cos(a) * R), sn(sz * (H - R) + Math.sin(a) * R)]); } return p; };
  // what each outline takes away: a polygon to stay inside, or blocks to stay out of. A hall uses these to test a plan before it builds one
  const SHAPE = { octagon: { pts: [[-7, -H], [7, -H], [H, -7], [H, 7], [7, H], [-7, H], [-H, 7], [-H, -7]] }, round: { pts: roundPts() }, funnel: { pts: [[-H, -H], [H, -H], [H, -2], [4.5, H], [-4.5, H], [-H, -2]] },
    taper: { pts: [[-7, -H], [7, -H], [H, 2], [H, H], [-H, H], [-H, 2]] }, cross: { blocks: [-1, 1].flatMap(sx => [-1, 1].map(sz => [sx * 9.7, sz * 9.7, 4.6, 4.6])) }, hall: { blocks: [-1, 1].map(sx => [sx * 9.9, 0, 4.2, 9]) } };
  const PLANS = {
    octagon: () => planPoly(SHAPE.octagon.pts),
    round: () => planPoly(SHAPE.round.pts),
    funnel: () => planPoly([[-H, -H], [H, -H], [H, -2], [4.5, H], [-4.5, H], [-H, -2]]),
    taper: () => planPoly([[-7, -H], [7, -H], [H, 2], [H, H], [-H, H], [-H, 2]]),
    cross: () => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) planBlock(sx * 9.7, sz * 9.7, 4.6, 4.6); },
    hall: () => { for (const sx of [-1, 1]) planBlock(sx * 9.9, 0, 4.2, 9); },
    steps: () => { const s = rand() < .5 ? -1 : 1; planBlock(s * 9, 9, 6, 6); planBlock(-s * 9.5, -9, 5, 6); }
  };
  const planFree = (x, z, r = .9) => (!room.plan || planIn(room.plan, x, z, r)) && !(room.planBoxes || []).some(b => Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r);
  switch (spec.lay) {

    case 'street': { // a street chamber on the way through a district: one of five shapes, built from that district's own pieces
      const d = spec.d, v = spec.v % 5, sx = rand() < .5 ? -1 : 1, J = () => (rand() - .5) * 1.1;
      // the chamber's outline: never the same as the last one, and only sometimes the plain square
      { const names = ['octagon', 'round', 'cross', 'funnel', 'taper', 'hall', 'steps', 'square'].filter(n => n !== spec.lastPlan), pick = spec.plan || names[Math.floor(rand() * names.length)]; room.planName = pick; if (PLANS[pick]) PLANS[pick](); }
      // one piece of a long barrier at (x, z), running along z if az; returns how long it is
      const seg = {
        1: (x, z, az) => { if (rand() < .65) stall(x, z, 2.2, 1.1, Math.floor(rand() * 3), az ? Math.PI / 2 : 0); else shutterScreen(x, z, az); return 2.5; },
        2: (x, z, az) => { balustrade(x, z, 2.4, az); return 2.6; },
        3: (x, z, az) => { for (let i = 0; i < 2; i++) box(x, z, az ? .3 : 2.5, az ? 2.5 : .3, .26, m.timber, i === 0, .13 + i * .26, 10); if (rand() < .4) crate(x + (az ? .5 : 0), z + (az ? 0 : .5), .55); return 2.7; },
        4: (x, z, az) => { wall(x, z, az ? .4 : 2.5, az ? 2.5 : .4, 2.4); return 2.5; },
        6: (x, z, az) => { box(x, z, az ? .8 : 2.4, az ? 2.4 : .8, .8, m.timber, true, .4, 10); for (let i = 0; i < 4; i++) statue(x + (az ? 0 : -.9 + i * .6), z + (az ? -.9 + i * .6 : 0), rand() * 6, .8, .5); return 2.6; },
        7: (x, z, az) => { for (let i = 0; i < 3; i++) stele(x + (az ? 0 : -.8 + i * .8), z + (az ? -.8 + i * .8 : 0), (az ? Math.PI / 2 : 0) + (rand() - .5) * .3, rand() < .25); return 2.5; },
        8: (x, z, az) => { if (az) wall(x, z, .4, 2.4, 1.6, m.indigo); else pew(x, z, 2.3); return 2.5; }
      }[d] || ((x, z, az) => { wall(x, z, az ? .4 : 2.5, az ? 2.5 : .4); return 2.5; });
      const barrier = (x0, z0, len, az) => { let u = -len / 2; while (u < len / 2 - .8) { const bx = az ? x0 : x0 + u + 1.25, bz = az ? z0 + u + 1.25 : z0; u += planFree(bx, bz, 1.3) ? seg(bx, bz, az) : 2.5; } };
      // a single round obstacle to hide behind
      const post0 = {
        1: (x, z) => { const r = rand(); if (r < .28) crates(x, z); else if (r < .48) cart(x, z, rand() * 3, rand() < .5); else if (r < .68) { lamppost(x, z); sack(x + .5, z + .3); } else if (r < .85) leftStall(x, z); else noticeBoard(x, z); },
        2: (x, z) => { const r = rand(); if (r < .45) brokenCol(x, z, .4, 1 + rand() * 1.6); else if (r < .75) urn(x, z, 1.2); else stairNiche(x, z); },
        3: (x, z) => { const r = rand(); if (r < .4) shardBell(x, z, .85, rand() * 6); else if (r < .75) pulley(x, z, rand() < .5 ? -1 : 1); else castPit(x, z); },
        4: (x, z) => { if (rand() < .3) { lectern(x, z); return; } pillar(x, z, .42, 3.1); if (rand() < .5) candle(x + .6, z); },
        6: (x, z) => { if (rand() < .4) { glazeVat(x, z); return; } crate(x, z, .7); jar(x + .55, z + .2, 1.1); jar(x - .2, z + .55, .8); solidAt(x, z, .6); },
        7: (x, z) => rand() < .35 ? wreathGrave(x, z) : cypress(x, z, 2.6 + rand()),
        8: (x, z) => { if (rand() < .35) { petition(x, z); return; } brazier(x, z); solidAt(x, z, .4); }
      }[d] || ((x, z) => pillar(x, z));
      // the big piece a chamber is built round
      const big0 = {
        1: (x, z) => { monument(x, z, rand() * 6, 1.2); obelisk(x, z - 1.75); lamppost(x - 1.4, z + 1); lamppost(x + 1.4, z + 1); },
        2: (x, z) => stump(x, z, 1.3, 1.8 + rand()),
        3: (x, z) => bell(x, z, rand() * 3, 1.15, 3.6),
        4: (x, z) => { dais(x, z, 3.4, 3.4, 2); brazier(x, z); solidAt(x, z, .5); for (const k of [-1, 1]) banner(x + k * 1.2, z - 1.4, 0, .6, 1.5, 2.6); },
        6: (x, z) => kiln(x, z, 1.6),
        7: (x, z) => { monument(x, z, rand() * 6, 1.15); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; candle(x + Math.cos(a) * 1.4, z + Math.sin(a) * 1.4); } },
        8: (x, z) => { dais(x, z, 3.6, 3, 3); const o = grp(x, z - .4, 0, .21); P(o, new THREE.BoxGeometry(.9, .5, .8), m.stone, 9, 0, .25, 0); P(o, new THREE.BoxGeometry(.9, 2, .14), m.indigo, 14, 0, 1.5, -.35); solidAt(x, z - .4, .6); }
      }[d] || ((x, z) => stump(x, z, 1.2, 2));
      // the district's hazard, or nothing in the market
      const haz0 = {
        2: (x, z) => pool(x, z, 1 + rand() * .3), 3: (x, z) => vent(x, z, rand() * 4), 4: (x, z) => rand() < .5 ? vent(x, z, rand() * 4) : pool(x, z, 1),
        6: (x, z) => rand() < .55 ? pool(x, z, 1.1) : vent(x, z, rand() * 4), 7: (x, z) => stele(x, z, rand() * 6, true), 8: (x, z) => vent(x, z, rand() * 4)
      }[d] || (() => {});
      // nothing is built inside the walls: pieces the outline has no room for are left out
      const post = (x, z) => { if (planFree(x, z, 1)) post0(x, z); }, big = (x, z) => { if (planFree(x, z, 2)) big0(x, z); else if (planFree(x * .55, z * .55, 2)) big0(x * .55, z * .55); }, haz = (x, z) => { if (planFree(x, z, 1.3)) haz0(x, z); };
      const X = x => x * sx;
      if (v === 0) { // lanes: two long barriers run north-south, staggered, three lanes between them
        barrier(X(-2.8 + J() * .4), -3 + J(), 8, true); barrier(X(3 + J() * .4), 2.6 + J(), 8, true);
        for (const [x, z] of [[-7.4, -5.6], [7.6, -2], [-7.8, 4.4], [7.2, 6.4], [-9.6, -.6]]) post(X(x + J()), z + J());
        haz(X(0), -5.2); haz(X(-7.2), 1.2); haz(X(7.6), 2.4);
      } else if (v === 1) { // crossroads: four blocks in the quarters, an open cross between them
        for (const [x, z] of [[-6.6, -5], [6.6, -5], [-6.6, 4.6], [6.6, 4.6]]) { big(X(x + J()), z + J()); post(X(x + (x < 0 ? -3 : 3)), z + (z < 0 ? -2.2 : 2.4)); }
        haz(X(0), 0); if (rand() < .6) { haz(X(-3.4), -.2); haz(X(3.4), -.2); }
      } else if (v === 2) { // the ring: one great piece in the middle, a ring of smaller ones round it
        big(X(J()), -1.2 + J());
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .45; const x = Math.sin(a) * 6.4, z = -1 + Math.cos(a) * 5.6; if (z > 6.6 && Math.abs(x) < 2.5) continue; post(X(x), z); }
        haz(X(-8.6), 7.4); haz(X(8.8), -8); haz(X(0), 4.6);
      } else if (v === 3) { // the wall: a barrier across the chamber with gaps where the doors line up
        barrier(X(-8.9), -.8, 4.6, false); barrier(X(0), -.8 + J() * .3, 4.8, false); barrier(X(8.9), -.8, 4.6, false);
        for (const [x, z] of [[-6, 5], [5.4, 6], [-2.2, 4.2], [2.6, -5.6], [-7, -6], [8, -5.2]]) post(X(x + J()), z + J());
        haz(X(-DOORX), 3.2); haz(X(DOORX), -4);
      } else { // the narrows: walls in from either side make the floor a switchback
        barrier(X(-6.6), -3.8 + J() * .4, 10, false); barrier(X(6.6), 3.4 + J() * .4, 10, false);
        big(X(7.2), -7.4); for (const [x, z] of [[-1.2, .2], [-8.6, 6.6], [1.6, -7.6], [9.8, 7.8]]) post(X(x + J()), z + J());
        haz(X(-6.4), 1); haz(X(3), 6.6); haz(X(-2.8), -6.8);
      }
      // fill the emptier corners with a few more of the district's pieces, wherever there's room
      for (let i = 0, n = 0; i < 40 && n < 5; i++) { const x = (rand() * 2 - 1) * (H - 2), z = (rand() * 2 - 1) * (H - 2.4); if (ok(x, z, 1.3) && Math.hypot(x, z) > 3.5 && Math.abs(x) > 1.6) { post(x, z); n++; } }
      // ears in the north wall where they belong
      if (d === 4 || d === 8) for (const x of [-8.6, 0]) if (rand() < .7) ear(X(x), -H + .05, 0);
      if (d === 2 || d === 6) room.drip = { rate: d === 2 ? 2.2 : 2.6 };
      if (d === 1) lanterns(-10.6, -6 + J(), 10.6, -5 + J());
      if (d === 4) for (const x of [-8, 8]) banner(x, -H + .25, 0, .7, 1.7, 3.1);
      break;
    }
    case 'market': { // the Quiet Market: an arcade along the north, a dry fountain plaza, stall lanes west, a toppled quarter east
      // the arcade: a covered walk in front of the shuttered houses, its bays opening onto the two doors
      arcade(-7.6, [-11.2, -8.6, -6.2, -3]); arcade(-7.6, [3, 6.2, 8.6, 11.2]);
      crates(-8.6, -10.4); bench(-10.6, -9.2, true, 1.5); sack(-7.2, -11.2); jar(-6.9, -10.9, 1.1);
      crates(9.4, -10.3); shutterScreen(10.6, -9.2, true); for (const [x, z] of [[7.2, -11.1], [7.6, -10.6], [8.1, -11.2]]) sack(x, z, 1);
      monument(0, -10.2, 0, 1.2); lamppost(-2.2, -9.2); lamppost(2.2, -9.2); // between the doors, the first Stilled anyone glazed
      // the plaza: an octagonal fountain gone dry, a Stilled at its heart still holding out a cup
      const F = [0, -2.6]; box(F[0], F[1], 9.4, 7.4, .02, m.pale, false, .01, 8);
      c.mesh(c.attrs(new THREE.CylinderGeometry(2.35, 2.5, .55, 8), 9), m.stone, F[0], .27, F[1], g); room.pillars.push({ x: F[0], z: F[1], r: 2.4 });
      c.mesh(c.attrs(new THREE.CylinderGeometry(2.5, 2.5, .1, 8), 9), m.pale, F[0], .58, F[1], g);
      const dry = c.mesh(c.attrs(new THREE.CylinderGeometry(2.05, 2.05, .04, 8), 9), m.dark, F[0], .56, F[1], g); dry.renderOrder = -1;
      c.mesh(c.attrs(new THREE.CylinderGeometry(.55, .7, 1.1, 8), 9), m.stone, F[0], .9, F[1], g); statue(F[0], F[1], Math.PI * .25, 1.45, 1.5);
      const cup = c.mesh(c.attrs(new THREE.CylinderGeometry(.22, .1, .16, 12), 13), m.porc, F[0] + .3, 3.05, F[1] + .3, g); cup.rotation.x = .3;
      for (const [x, z] of [[-3.4, -5.8], [3.4, -5.8], [-3.4, .6], [3.4, .6]]) lamppost(x, z);
      bench(0, 1.4); bench(0, -6.6);
      // the stall lanes: two rows run north-south, a lane of lanterns between them
      stall(-9.8, -4.2, 2.2, 1.1, 0, Math.PI / 2); stall(-9.8, -.4, 2.2, 1.1, 2, Math.PI / 2); stall(-9.8, 3.4, 2.2, 1.1, 1, Math.PI / 2);
      stall(-6, -2.4, 2.2, 1.1, 1, -Math.PI / 2); stall(-6, 1.4, 2.2, 1.1, 0, -Math.PI / 2); stall(-6, 5.2, 2.2, 1.1, 2, -Math.PI / 2);
      lanterns(-7.9, -6.6, -7.9, 6.8); crate(-7.6, -5.4, .6); crate(-8.2, 4.8, .55);
      // the south-west yard: where the carts were left when the hush came
      cart(-8.4, 8.6, .5, true); crates(-5, 9.8); crate(-10.8, 6.6, .6); for (const [x, z] of [[-6.4, 7.6], [-3.6, 8.6]]) sack(x, z, .9);
      // glazed monuments flank the way in from the south
      monument(-3.8, 4.4, -.3); monument(3.8, 4, .3);
      // the toppled quarter: stalls kicked over, carts on their sides, shutters hung across the gaps
      stall(6.8, -4.6, 2.4, 1.1, 2); stall(10.3, -4.6, 1.8, 1.1, 0);
      shutterScreen(6.2, -.4, true); shutterScreen(9.6, 1.2);
      cart(8.4, 4.8, 1.1, true); cart(5.2, 8.6, -.5); crates(10.6, -1.6); crates(5.4, 1.8); crate(10.4, 8.2, .65); crate(9.7, 8.7, .5);
      lanterns(5.4, -6.4, 11.4, -2.6); lanterns(3.4, 6.2, 11.6, 6.6);
      break;
    }
    case 'stair': { // the Hushed Stair: three terraces climb north to the doors; a canal of hush pools cuts the lower court, two bridges cross it
      // the terraces, lowest first, and the pale nosing of each riser
      slab(0, -.8, 2 * H, 4.8, 1); slab(0, -5.2, 2 * H, 4, 2); slab(0, -9.6, 2 * H, 4.8, 3);
      for (const s of [-1, 1]) for (let i = 1; i <= 2; i++) { box(s * 4.2, -3.2 + i * .4, 5.4, .1, .07, m.pale, false, .035, 9); box(s * DOORX, -7.2 + i * .4, 3.9, .1, .125, m.pale, false, .062, 9); } // extra treads where the stairs are
      balustrade(-8.4, -3.2, 2.4); balustrade(0, -3.2, 2.4); balustrade(8.4, -3.2, 2.4);
      urn(-6.8, -3.2, 1.1); urn(-2, -3.2, 1.1); urn(2, -3.2, 1.1); urn(6.8, -3.2, 1.1);
      balustrade(-9.4, -7.2, 2.4); balustrade(9.4, -7.2, 2.4);
      for (const x of [-6.75, -2.45, 2.45, 6.75]) balustrade(x, -8.4, 2.4, true); // the door stairs, railed on both sides
      stump(0, -9.6, 1.25, 2.6); urn(-10.6, -9.6, 1.4); brokenCol(10.4, -9.8, .4, 2.2);
      // the upper and middle terraces: snapped columns, a basin of hush
      brokenCol(-9.6, -5.2, .44, 1.4); pool(9.4, -5.2, 1.05); brokenCol(-3.4, -5.6, .36, 2.4); brokenCol(5.8, -5.4, .4, .9);
      brokenCol(-6.8, -.9, .42, 1.9); pillar(6.8, -1.2, .42, 2.9); pool(0, -.6, 1.25); brokenCol(-10.4, .2, .38, 1.1); brokenCol(10.2, -.3, .4, 2.5);
      // the canal: still water from wall to wall, hush gathered in it everywhere but under the bridges
      const CZ = 3.2; box(0, CZ, 2 * H, 2.6, .025, m.water, false, .012, 15);
      for (const k of [-1, 1]) box(0, CZ + k * 1.38, 2 * H, .16, .1, m.pale, false, .05);
      for (const x of [-10.5, -8, -1.25, 1.25, 8, 10.5]) pool(x, CZ, 1.45);
      for (const x of [-DOORX, DOORX]) { bridge(x, CZ, 3.6, 2); arch(x, CZ, 3, 2.9); }
      balustrade(0, CZ + 1.75, 2.8); balustrade(-9.2, CZ + 1.75, 2.8); balustrade(9.2, CZ + 1.75, 2.8);
      // the lower court: the stumps of the old bell towers, a column lying where it fell
      stump(-8.2, 8.6, 1.5, 2.2); stump(8.8, 7.4, 1.05, 1.4); pool(-4.6, 8.4, .9);
      for (const [x, i] of [[3.6, 0], [4.45, 1], [5.3, 2], [6.15, 3]]) { const d = c.mesh(c.attrs(new THREE.CylinderGeometry(.42, .42, .8, 20), 13), m.porc, x, .42, 9.8 + i * .04, g); d.rotation.set(0, 0, Math.PI / 2 + i * .03); solidAt(x, 9.8, .44); }
      urn(-2.4, 6, 1.2); urn(2.4, 6, 1.2); brokenCol(-10.8, 4.9 + 1.4, .34, .8);
      room.drip = { rate: 1.7 };
      break;
    }
    case 'yard': { // the Bellyard: a great bell on a ringing platform, three lesser frames each guarding a quarter
      dais(0, -1.6, 6.4, 6.4, 2);
      for (const x of [-2.9, 2.9]) for (const z of [-4.5, 1.3]) { c.mesh(c.attrs(new THREE.CylinderGeometry(.13, .16, 1.4, 8), 10), m.timber, x, .7, z, g); solidAt(x, z, .2); c.mesh(c.attrs(new THREE.SphereGeometry(.16, 10, 8), 11), m.brass, x, 1.5, z, g); }
      for (const [a, b] of [[[-2.9, -4.5], [2.9, -4.5]], [[-2.9, -4.5], [-2.9, 1.3]], [[2.9, -4.5], [2.9, 1.3]]]) { // rope rails round three sides; the south is open
        const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, 1.25 - Math.sin(u * Math.PI) * .22, a[1] + (b[1] - a[1]) * u)); }
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x5a4630 })));
      }
      bell(0, -1.6, 0, 1.35, 4.2);
      bell(-7.8, -6, 1.6); bell(8, -5.4, 3.2); bell(-7.6, 5.6, 4.8);
      // the scaffold the ringers climb, against the north wall between the doors, and another in the south-east
      scaffold(0, -11, 3.6, 1.4, 3.6); scaffold(8.6, 7, 3, 1.8, 3.4);
      for (const [x, z] of [[7.6, 9.1], [9.6, 9.3]]) crate(x, z, .6);
      // pulleys and their counterweights
      pulley(-10.6, .2, 1); pulley(10.6, -.6, -1); pulley(3.6, 6.6, -1);
      // what is left of the bells that burst
      shardBell(-10.2, -2.6, 1, .4); shardBell(4.8, 3.6, .9, 2.2); shardBell(-4.4, 9.2, .85, -1); shardBell(10.2, -2.8, .75, 1.3); shardBell(-2.6, 4.6, .7, 3.6); shardBell(1.9, -8, .7, .9);
      // timber for new frames, stacked and never used
      for (let i = 0; i < 3; i++) box(5.6, 10.6 - i * .02, 2.8, .26, .26, m.timber, false, .13 + i * .26, 10).rotation.y = i * .05;
      room.boxes.push({ x: 5.6, z: 10.6, w: 2.8, d: .3 });
      for (let i = 0; i < 2; i++) box(-10.6, -10.2 + i * .3, .26, 2.6, .26, m.timber, false, .13 + i * .26, 10); room.boxes.push({ x: -10.6, z: -10, w: .3, d: 2.6 });
      vent(-4.4, 2.6, .6); vent(5.4, 1.2, 2.4); vent(-1.6, 7, 3.8); vent(9.6, -9.6, 1.2);
      break;
    }
    case 'halls': { // the Listening Halls: a colonnaded nave to the altar, side chapels walled off to the west and east
      // the nave colonnades and the beam they carry, banners hung in every other bay
      const NZ = [-6.2, -3, .2, 3.4, 6.6];
      for (const x of [-3.6, 3.6]) {
        for (const z of NZ) pillar(x, z, .42, 3.3);
        if (x > 0) continue; // only the west colonnade carries a beam: an east one would hang between the camera and the nave
        box(x, .2, .5, 13.6, .34, m.stone, false, 3.55);
        for (let i = 0; i < 4; i++) banner(x, (NZ[i] + NZ[i + 1]) / 2, Math.PI / 2, .8, 1.8, 3.36);
      }
      // the altar on its dais, braziers either side, the great ear listening above it
      dais(0, -8.7, 5, 3.8, 3);
      box(0, -9.6, 2.4, 1, 1, m.porc, true, .71); box(0, -9.6, 2.6, 1.15, .1, m.stone, false, 1.25); box(0, -9.08, 1.2, .04, .9, m.indigo, false, .75, 14);
      for (let i = 0; i < 7; i++) candle(-1 + i * .33, -9.7, 1.3);
      brazier(-2, -7.4); solidAt(-2, -7.4, .4); brazier(2, -7.4); solidAt(2, -7.4, .4);
      ear(0, -H + .05, 0); banner(-1.6, -H + .25, 0, .7, 1.7, 3.1); banner(1.6, -H + .25, 0, .7, 1.7, 3.1);
      // the west chapels: walls run in from the side, each bay its own little shrine
      for (const z of [-6.6, -.6, 5.4]) wall(-10.3, z, 3.4, .4, 2.8);
      ear(-10.4, -6.6 + .26, 0); ear(-H + .05, .9, Math.PI / 2);
      monument(-10, -3.2, Math.PI / 2, 1.05); pool(-10, 2.6, 1.05); monument(-9.8, 9.4, 2.4, 1.1);
      for (const z of [-10, -9, -8]) statue(-9.2 + (z + 9) * .2, z - .4, Math.PI, 0, .9); solidAt(-9.2, -9.4, .9); // the NW chapel: three kneel facing the wall
      // the west aisle: a lectern, a brazier, candle stands
      box(-6.2, 2, .5, .4, 1.1, m.timber, true, .55, 10); const lb = box(-6.2, 2, .7, .5, .06, m.timber, false, 1.15, 10); lb.rotation.x = -.35;
      brazier(-6.4, -4); solidAt(-6.4, -4, .4); brazier(-6.2, 8.2); solidAt(-6.2, 8.2, .4);
      // the east chapels and the aisle of pews in front of them
      for (const z of [-4.2, 2.4]) wall(10.3, z, 3.4, .4, 2.8);
      ear(10.3, -4.2 - .26, Math.PI); ear(10.3, 2.4 + .26, 0);
      vent(9.8, -8, 1.2); pool(10.2, 6.4, 1); monument(10.2, -1, -Math.PI / 2, 1.05);
      for (const z of [-5.4, -3.4, -.4, 1.6, 4.4, 6.4]) pew(6.3, z, 2);
      // in the nave: a basin of hush and a grate, the runner between them
      pool(0, 2.6, 1); vent(0, -3.6, 2.4);
      for (const x of [-1.9, 1.9]) for (const z of [-1.4, 5.2]) { box(x, z, .5, .5, .8, m.stone, false); candle(x, z, .8); solidAt(x, z, .3); }
      break;
    }
    case 'kilns': { // the Glazeworks: three beehive kilns, vats of glaze, racks of figures waiting to be fired
      kiln(-7.2, -7.4, 2.1); kiln(7.4, -6.8, 1.8); kiln(-7.6, 5.6, 1.7);
      // the vats: glaze kept liquid, and it drinks sound like the hush pools
      for (const [x, z, r] of [[0, -2.2, 1.3], [-2.8, 2.8, 1], [3.6, 3.4, 1.15], [8.8, 1.4, 1]]) { pool(x, z, r); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; c.mesh(c.attrs(new THREE.BoxGeometry(.18, .3, .1), 10), m.timber, x + Math.cos(a) * (r + .05), .15, z + Math.sin(a) * (r + .05), g).rotation.y = -a; } }
      // racks: long tables of figures, unglazed and waiting
      for (const [x, z, len] of [[-2.6, -7.4, 3.2], [2.8, -9.2, 3], [5.2, 8.6, 3.4], [-1.4, 8.2, 2.6]]) { box(x, z, len, .8, .8, m.timber, true, .4, 10); for (let i = 0; i < Math.floor(len / .5); i++) statue(x - len / 2 + .3 + i * .5, z, Math.PI, .8, .28); }
      vent(-3.4, -4.2, .6); vent(4.2, -2.8, 2.2); vent(-9.4, .6, 1.4); vent(1.2, 5.8, 3.1);
      for (const [x, z] of [[9.6, 9.4], [-10, -1.8], [10.2, -9.8]]) { crate(x, z); crate(x + .75, z + .1, .6); }
      cart(9.4, 5.2, .4, true);
      // the chimneys: each kiln's stack goes up past the wall, black with old firings
      for (const [x, z, h] of [[-10.4, -10.3, 6.2], [10.4, -9.9, 5.6], [-10.5, 8.9, 5.2]]) { c.mesh(c.attrs(new THREE.CylinderGeometry(.42, .55, h, 12), 9), m.dark, x, h / 2, z, g); c.mesh(c.attrs(new THREE.TorusGeometry(.48, .07, 6, 18), 11), m.iron, x, h - .2, z, g).rotation.x = Math.PI / 2; solidAt(x, z, .55); }
      // the glaze trough: a long pale channel from the vats to the kilns, the glaze in it still faintly warm
      box(-4.6, -4.9, 5.2, .55, .22, m.porc, false, .11, 9); const tr = c.mesh(new THREE.PlaneGeometry(5, .35), c.basic(0xffb27a, .35, true), -4.6, .23, -4.9, g); tr.rotation.x = -Math.PI / 2; light(-4.6, .5, -4.9, 3.2, 0xff9a5a, .6);
      // the cooling yard: the fired ones, set out in rows on pallets, all facing the same way
      for (let r = 0; r < 2; r++) { box(7.6, -1.6 + r * 1.5, 3.4, .9, .12, m.timber, false, .06, 10); for (let i = 0; i < 5; i++) statue(6.2 + i * .7, -1.6 + r * 1.5, Math.PI, .12, .55); room.boxes.push({ x: 7.6, z: -1.6 + r * 1.5, w: 3.4, d: .8 }); }
      // the Cantors' orders over the kilns, and the clay waiting for the next ones
      banner(-.9, -H + .25, 0, .7, 2.2, 3.4); banner(.9, -H + .25, 0, .7, 2.2, 3.4);
      for (const [x, z] of [[-4.6, 10.1], [-5.3, 9.6], [-3.9, 9.4]]) sack(x, z, 1.1); jar(-9.6, 3, 1.2); jar(-9.2, 3.5, .9); jar(10.4, 7.6, 1.1);
      for (const x of [-1.8, 1.8]) { brazier(x, -9.4); solidAt(x, -9.4, .4); }
      break;
    }
    case 'garden': { // the Honoured Garden: rows of lit stones, porcelain cypresses, a tomb in the middle with its door glazed shut
      for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) { const x = -9.4 + i * 1.5 + (row % 2) * .4, z = -8.6 + row * 2.6; if (Math.abs(x + 5.6) < .9 && row === 1) continue; stele(x, z, (rand() - .5) * .3, (row * 6 + i) % 5 === 2); }
      for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) { const x = 5.4 + i * 1.6, z = 2.4 + row * 2.8; stele(x, z, Math.PI + (rand() - .5) * .3, (row + i) % 3 === 0); }
      for (const [x, z, h] of [[-10.6, 4.2, 3.4], [-10.4, 8.8, 3], [-6.6, 9.6, 3.6], [10.6, -3.6, 3.2], [6, -9.8, 3.4], [-2.4, -10.2, 2.8], [1.6, 9.4, 3.2]]) cypress(x, z, h);
      // the tomb: four columns and a roof, its door a sheet of glaze
      box(1.2, -4.6, 3.4, 3, .3, m.step, false, .15, 8); for (const [dx, dz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) pillar(1.2 + dx, -4.6 + dz, .28, 2.6, m.pale);
      box(1.2, -4.6, 3.4, 3, .3, m.stone, false, 2.75); box(1.2, -5.6, 2, .9, 2.3, m.stone, true, 1.15); c.mesh(new THREE.PlaneGeometry(1.2, 1.8), c.basic(0xe8e4ff, .55, true), 1.2, 1.05, -5.13, g);
      pool(-4.4, 1.6, 1); pool(3.4, 9.2, .9); monument(-1.6, 4.6, .5, 1); monument(9.8, -8.6, -.8, 1);
      // the paths: pale gravel between the rows, worn where the mourners walk every day
      runner(0, 1.5, 1.3, 2 * H - 3, m.pale); runner(-4.4, -2.4, 9.6, 1.1, m.pale); runner(5.6, 1, 8, 1.1, m.pale);
      // the lych gate at the way in: a roof on two posts, where the Honoured are carried through
      for (const k of [-1, 1]) pillar(k * 1.5, 8.2, .2, 2.5, m.timber); box(0, 8.2, 3.6, 1, .16, m.dark, false, 2.62); box(0, 8.2, 3.2, .7, .3, m.timber, false, 2.42);
      // mourners: they kneel at the lit stones, glazed where they knelt, and nobody moves them
      for (const [x, z, ry] of [[-8.2, -7.9, Math.PI], [-3.1, -2.4, Math.PI], [7, 4.6, 0], [-6.5, .6, Math.PI]]) if (ok(x, z, .4)) { statue(x, z, ry, 0, .8); solidAt(x, z, .35); }
      // the stone benches by the paths, and the dark lanterns strung along the south wall
      bench(-1.6, 5.2, true, 1.6); bench(4, -1.2); lanterns(-10.4, 10.4, -3.2, 10.4); lanterns(3.2, 10.4, 10.4, 10.4);
      for (let i = 0; i < 14; i++) { const x = (rand() * 2 - 1) * (H - 1.5), z = (rand() * 2 - 1) * (H - 1.5); if (ok(x, z, .2)) candle(x, z); }
      light(1.2, 1.6, -4.6, 5, 0xa24cff, .7);
      break;
    }
    case 'seats': { // the Seven Seats: seven thrones round a dais, Orsolo's in pieces; ears in the walls, two bells to call the council
      dais(0, -6.6, 11, 5.2, 3);
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * .36, x = Math.sin(a) * 4.6, z = -8.2 + (1 - Math.cos(a)) * 4.6 * .9, broken = i === 5;
        const o = grp(x, z, -a, .21); P(o, new THREE.BoxGeometry(.9, .5, .8), m.stone, 9, 0, .25, 0); P(o, new THREE.BoxGeometry(.9, .14, .8), m.indigo, 14, 0, .55, 0);
        if (!broken) { P(o, new THREE.BoxGeometry(.9, 2.2 - Math.abs(i - 3) * .2, .14), m.indigo, 14, 0, 1.6 - Math.abs(i - 3) * .1, -.35); P(o, new THREE.SphereGeometry(.13, 10, 8), m.brass, 11, 0, 2.8 - Math.abs(i - 3) * .2, -.35); }
        else { for (let k = 0; k < 4; k++) P(o, new THREE.BoxGeometry(.4, .14, .3), m.indigo, 14, (k - 1.5) * .4, .08, .9 + (k % 2) * .3, 0, k, .3); }
        solidAt(x, z, .6);
      }
      ear(-H + .05, -2.4, Math.PI / 2); ear(H - .05, -2.4, -Math.PI / 2); ear(-H + .05, 5.6, Math.PI / 2);
      bell(-7.6, 2.4, 0, 1.1, 3.4); bell(7.8, 4.8, 3, 1.1, 3.4);
      vent(0, 1.4, 1.2); vent(-4, 8.2, 2.6); vent(4.6, -1.4, .4);
      for (const z of [-.2, 3.2, 6.6]) { pew(-3.6, z, 2.4); pew(3.6, z, 2.4); }
      for (const [x, z] of [[-9.2, -9.6], [9.2, -9.6], [-9.6, 9.6], [9.6, 9.6]]) { brazier(x, z); solidAt(x, z, .4); }
      runner(0, 4, 2, 15, m.indigo);
      // a banner behind every seat, the broken one's torn down to the rod
      for (let i = 0; i < 7; i++) { const x = (i - 3) * .8; if (i === 5) { box(x, -H + .3, .6, .05, .05, m.brass, false, 3.9); continue; } banner(x, -H + .25, 0, .55, 2.6, 3.9); } // kept between the doors
      // the galleries either side, where the petitioners stand to be heard, and the Cantors' tables of petitions
      balustrade(-8.4, -3.4, 5, true); balustrade(8.4, -3.4, 5, true);
      for (const k of [-1, 1]) { box(k * 6.6, -4.8, .9, 2.4, .08, m.timber, true, .78, 10); for (const dz of [-.9, .9]) box(k * 6.6, -4.8 + dz, .8, .1, .74, m.timber, false, .37, 10);
        for (let i = 0; i < 4; i++) { const sc0 = c.mesh(c.attrs(new THREE.CylinderGeometry(.05, .05, .5, 8), 10), m.wax, k * 6.6 + (rand() - .5) * .4, .87, -5.7 + i * .55, g); sc0.rotation.z = Math.PI / 2; sc0.rotation.y = (rand() - .5) * .6; } }
      monument(-10, -6.8, Math.PI / 2, 1.1); monument(10, -6.8, -Math.PI / 2, 1.1);
      light(0, 2, -7.4, 6, 0xa24cff, .9);
      break;
    }
    case 'spire': { // the Spire: a round floor at the top of the city, a star of seven lines cut in it, strings hanging from the dark above
      const CZ = -1;
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39, x = Math.sin(a) * 8.4, z = CZ + Math.cos(a) * 8.4; if (Math.abs(x) < 6 && z > 6) continue; pillar(x, z, .5, 3.4); c.mesh(new THREE.SphereGeometry(.16, 10, 8), c.basic(0xb27bff, .9, true), x, 3.65, z, g); }
      dais(0, CZ, 4.4, 4.4, 3);
      // the star: seven points, each joined to the third along. Brass in the floor; the hum runs through it
      const pts = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + Math.PI; pts.push([Math.sin(a) * 8, CZ + Math.cos(a) * 8]); }
      for (let i = 0; i < 7; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 3) % 7], L = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, an = Math.atan2(x1 - x0, z1 - z0);
        const base = box(mx, mz, .12, L, .015, m.brass, false, .012, 11); base.rotation.y = an; base.renderOrder = -1;
        const glow = new THREE.Mesh(new THREE.PlaneGeometry(.9, L), c.basic(0xb27bff, .07, true)); glow.material.map = staveTex(L / 1.6); glow.material.needsUpdate = true; glow.rotation.set(-Math.PI / 2, 0, an); glow.position.set(mx, .03, mz); glow.renderOrder = 1; g.add(glow);
        room.hepta.push({ x0, z0, x1, z1, m: glow }); }
      for (const [x, z] of pts) { c.mesh(new THREE.CircleGeometry(.35, 20), m.indigo, x, .016, z, g).rotation.x = -Math.PI / 2; }
      // strings from the dark: most hang loose; some still hold a Stilled up like a puppet, toes off the floor
      for (let i = 0; i < 18; i++) { const x = (rand() * 2 - 1) * (H - 1), z = (rand() * 2 - 1) * (H - 1), pts2 = [new THREE.Vector3(x, 14, z), new THREE.Vector3(x + rand() - .5, 2.4 + rand() * 1.5, z)];
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts2), new THREE.LineBasicMaterial({ color: 0xb27bff, transparent: true, opacity: .35 }))); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .2, x = Math.sin(a) * 10.4, z = CZ + Math.cos(a) * 10, ry = Math.atan2(-x, CZ - z); if (z > 8 && Math.abs(x) < 4) continue;
        const o = grp(x, z, ry, .35 + rand() * .2); P(o, new THREE.CylinderGeometry(.2, .26, .95, 10), m.porc, 13, 0, .9, 0); P(o, new THREE.SphereGeometry(.17, 12, 10), m.porc, 13, 0, 1.55, .04);
        for (const k of [-1, 1]) { P(o, new THREE.CylinderGeometry(.05, .045, .7, 8), m.porc, 13, k * .27, .95, 0, 0, 0, k * .15); P(o, new THREE.CylinderGeometry(.06, .05, .75, 8), m.porc, 13, k * .11, .15, 0, .1 * k); }
        const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 1.7, 0), new THREE.Vector3(0, 14, 0)]), new THREE.LineBasicMaterial({ color: 0xb27bff, transparent: true, opacity: .6 })); o.add(ln);
        for (const k of [-1, 1]) o.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(k * .3, .65, 0), new THREE.Vector3(k * .2, 14, 0)]), ln.material));
        room.puppets.push({ x, z, o }); }
      for (const [x, z] of [[-3.6, -5.4], [3.6, -5.4], [-3.6, 3.4], [3.6, 3.4]]) { brazier(x, z); solidAt(x, z, .4); }
      // the edge: a low parapet of broken stone at the corners, and the city a long way down past it
      for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, x = Math.sin(a) * 11.6, z = CZ + Math.cos(a) * 11.4; if (Math.abs(x) > H - .3 || Math.abs(z) > H - .3 || (z > 8 && Math.abs(x) < 3)) continue; box(x, z, .7, .5, .35 + rand() * .3, m.stone, false).rotation.y = -a; }
      runner(0, 6.4, 2.4, 9, m.indigo);
      break;
    }
    case 'belfry': { // Vell's belfry: the top of the Bellyard, a timber deck under four great bells, ropes everywhere, scaffolds round the walls
      const planks = []; for (let i = 0; i < 22; i++) { const x = -H + .55 + i * 1.1; planks.push([new THREE.BoxGeometry(1.04, .04, 2 * H - .6), M4(x, .02, 0)]); }
      batch(planks, m.timber, 10);
      for (const z of [-6, 0, 6]) { const q = box(0, z, 2 * H - 1, .14, .02, m.iron, false, .045, 11); q.renderOrder = -1; } // iron straps across the deck
      const ringQ = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.9, 64), c.basic(0x9a7440, .85)); ringQ.rotation.x = -Math.PI / 2; ringQ.position.set(0, .05, -1); ringQ.renderOrder = -1; g.add(ringQ);
      const disc = c.mesh(new THREE.CircleGeometry(2.6, 48), c.basic(0x241a12, .55), 0, .045, -1, g); disc.rotation.x = -Math.PI / 2; disc.renderOrder = -1; // the old clapper well, boarded over
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = box(Math.sin(a) * 1.3, -1 + Math.cos(a) * 1.3, .08, 2.6, .02, m.timber, false, .06, 10); q.rotation.y = a; }
      bossBell(-8.4, -7.6, 1.1); bossBell(8.4, -7.6, 1.1); bossBell(-8.4, 6.2, 1.1); bossBell(8.4, 6.2, 1.1);
      // a bell-rope from each great bell, slack across the deck to a cleat
      for (const B of room.bossBells) { const ex = B.x * .55, ez = B.z * .6 - .6, pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(B.x + (ex - B.x) * u, 3.4 * (1 - u) * (1 - u) + .05 + Math.sin(u * Math.PI) * .2, B.z + (ez - B.z) * u)); }
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8a6a40 }))); c.mesh(c.attrs(new THREE.BoxGeometry(.3, .12, .12), 11), m.iron, ex, .08, ez, g); }
      // scaffolds against the east and west walls: posts, rails, a walkway nobody walks
      for (const sx of [-1, 1]) { const x = sx * (H - .7);
        for (const z of [-3.4, -.6, 2.2]) { box(x, z, .2, .2, 3, m.timber, true, 1.5, 10); }
        box(x, -.6, .9, 6.2, .1, m.timber, false, 2.6, 10); box(x - sx * .4, -.6, .06, 6.2, .06, m.timber, false, 3.1, 10);
        for (const z of [-3.4, -.6, 2.2]) { const br = box(x, z + .7, .08, 1.5, .08, m.timber, false, 1.9, 10); br.rotation.x = .75; } }
      // small bells hung along the north wall between the doors, and on the scaffold rail
      for (let i = -3; i <= 3; i++) { if (Math.abs(i) > 0 && Math.abs(i) < 3 && Math.abs(i * 1.2 - DOORX) < 1.3) continue; const x = i * 1.2, bb = c.mesh(c.attrs(new THREE.LatheGeometry(BELL, 14), 11), m.bronze, x, 3.1, -H + .45, g); bb.scale.setScalar(.38);
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 3.1, -H + .45), new THREE.Vector3(x, 3.9, -H + .45)]), new THREE.LineBasicMaterial({ color: 0x1a1612 }))); }
      // the deck's edge to the south: a broken rail, and the yard a long way down
      for (let i = 0; i < 9; i++) { const x = -H + 1.5 + i * 2.6; if (Math.abs(x) < 2.2) continue; box(x, H - .4, .16, .16, 1, m.timber, false, .5, 10); }
      box(-6.4, H - .4, 8.2, .1, .1, m.timber, false, .95, 10); box(6.4, H - .4, 8.2, .1, .1, m.timber, false, .95, 10);
      for (const [x, z] of [[-3.6, 8.8], [3.6, 8.8]]) { brazier(x, z); solidAt(x, z, .4); }
      for (const [x, z] of [[-H + 1.3, -H + 1.3], [H - 1.3, -H + 1.3]]) { crate(x, z, .8); crate(x + (x < 0 ? .9 : -.9), z, .6); }
      break;
    }
    case 'ears': { // Aurel's room: the oldest of the Listening Halls, round, with great porcelain ears all round its wall and a floor of cracked tiles that ring underfoot
      const fl = c.mesh(new THREE.CircleGeometry(6.4, 56), c.basic(0x1c2230, .4), 0, .012, 0, g); fl.rotation.x = -Math.PI / 2; fl.renderOrder = -1;
      for (let r = 1.6; r < 6.5; r += 1.6) { const q = new THREE.Mesh(new THREE.RingGeometry(r - .03, r + .03, 80), c.basic(0x6a8aa8, .22)); q.rotation.x = -Math.PI / 2; q.position.set(0, .014, 0); q.renderOrder = -1; g.add(q); }
      for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2, q = new THREE.Mesh(new THREE.PlaneGeometry(.05, 4.8), c.basic(0x6a8aa8, .16)); q.rotation.set(-Math.PI / 2, 0, an); q.position.set(Math.sin(an) * 4, .015, Math.cos(an) * 4); g.add(q); }
      ear(0, -H + .05, 0); ear(-H + .05, -4, Math.PI / 2); ear(H - .05, -4, -Math.PI / 2); ear(-H + .05, 4.5, Math.PI / 2); ear(H - .05, 4.5, -Math.PI / 2);
      room.turrets = [[-6.2, -5.6], [6.2, -5.6], [-6.2, 5.2], [6.2, 5.2]];
      for (const [x, z] of room.turrets) { const q = new THREE.Mesh(new THREE.RingGeometry(.72, .84, 24), c.basic(0x6a8aa8, .45)); q.rotation.x = -Math.PI / 2; q.position.set(x, .02, z); g.add(q); }
      for (const x of [-3.2, 3.2]) { brazier(x, 9.4); solidAt(x, 9.4, .4); }
      light(0, 2, -6.2, 7, 0x6a8aa8, .55); light(0, 1.2, 0, 7, 0x3fd6c8, .2);
      break;
    }
    case 'council': { // Ismay's room: the floor of the Seven Seats. Seven seats in a half ring to the north (built by the fight, lit by who still sits), a lectern, rows of petition benches
      const fl = c.mesh(new THREE.CircleGeometry(5, 56), c.basic(0x2a2238, .35), 0, .012, 0, g); fl.rotation.x = -Math.PI / 2; fl.renderOrder = -1;
      for (const r of [5.1, 8.9]) { const q = new THREE.Mesh(new THREE.RingGeometry(r - .06, r + .06, 96), c.basic(0xb08aff, .3)); q.rotation.x = -Math.PI / 2; q.position.set(0, .014, 0); q.renderOrder = -1; g.add(q); }
      for (let i = 0; i < 7; i++) { const an = Math.PI + (i - 3) * .42, x = Math.sin(an) * 7.2, z = Math.cos(an) * 7.2 + .6; const q = new THREE.Mesh(new THREE.RingGeometry(.7, .8, 28), c.basic(0x8a7ab0, .5)); q.rotation.x = -Math.PI / 2; q.position.set(x, .02, z); g.add(q); }
      room.seatPts = Array.from({ length: 7 }, (_, i) => { const an = Math.PI + (i - 3) * .42; return [Math.sin(an) * 7.2, Math.cos(an) * 7.2 + .6]; });
      for (const x of [-7.6, 7.6]) for (let r = 0; r < 2; r++) { box(x, 5 + r * 1.6, 3, .5, .45, m.timber, true, .22, 10); }
      for (const x of [-2.6, 2.6]) { brazier(x, 9.4); solidAt(x, 9.4, .4); }
      light(0, 2, -6.2, 7, 0xb08aff, .6); light(0, 1.2, 0, 7, 0x8a7ab0, .35);
      break;
    }
    case 'kilnyard': { // Corra's floor: the firing yard at the heart of the Glazeworks. A round firing floor, three kiln mouths she lights, chimneys all round
      const fl = c.mesh(new THREE.CircleGeometry(4.6, 56), c.basic(0x5a3424, .3), 0, .012, -.4, g); fl.rotation.x = -Math.PI / 2; fl.renderOrder = -1;
      for (const r of [4.7, 8]) { const q = new THREE.Mesh(new THREE.RingGeometry(r - .07, r + .07, 96), c.basic(0xff9a5a, .35)); q.rotation.x = -Math.PI / 2; q.position.set(0, .014, -.4); q.renderOrder = -1; g.add(q); }
      kiln(-9, -8.6, 1.9); kiln(9, -8.4, 1.8); kiln(-9.2, 7.6, 1.6); kiln(9.2, 7.4, 1.6);
      for (const [x, z, h] of [[-10.6, -3.6, 5.8], [10.6, -3, 6.2], [-10.5, 2.6, 5], [10.5, 2.2, 5.4]]) { c.mesh(c.attrs(new THREE.CylinderGeometry(.4, .52, h, 12), 9), m.dark, x, h / 2, z, g); solidAt(x, z, .55); }
      // where her own kilns will stand: three iron firing rings, cold for now
      room.turrets = [[-6, -5.2], [6, -5.2], [0, 6.4]];
      for (const [x, z] of room.turrets) { const q = c.mesh(new THREE.CircleGeometry(.8, 24), c.basic(0x1a1410, .55), x, .02, z, g); q.rotation.x = -Math.PI / 2; q.renderOrder = -1;
        const rr = new THREE.Mesh(new THREE.RingGeometry(.8, .92, 32), c.basic(0xff8a3a, .7)); rr.rotation.x = -Math.PI / 2; rr.position.set(x, .025, z); g.add(rr); }
      // the cooling rows: what she fired last, all facing the floor
      for (const x of [-6.6, 6.6]) { box(x, 1.2, 1, 3.4, .12, m.timber, false, .06, 10); for (let i = 0; i < 4; i++) statue(x, -.1 + i * .85, x < 0 ? Math.PI / 2 : -Math.PI / 2, .12, .6); room.boxes.push({ x, z: 1.2, w: .9, d: 3.4 }); }
      box(0, -H + 1.2, 4.4, .55, .22, m.porc, false, .11, 9); light(0, .6, -H + 1.3, 4, 0xff9a5a, .8);
      for (const x of [-2.6, 2.6]) { brazier(x, 9.2); solidAt(x, 9.2, .4); }
      light(0, 1.2, -.4, 7, 0xff8a4a, .5);
      break;
    }
    case 'tombs': { // Mereth's ground: the oldest part of the Honoured Garden, rings of blank stones round a great tomb, four lantern posts
      const CZ = -.6;
      const path = c.mesh(new THREE.CircleGeometry(3.2, 48), c.basic(0x8a8690, .22), 0, .012, CZ, g); path.rotation.x = -Math.PI / 2; path.renderOrder = -1;
      for (const r of [3.3, 7.2]) { const q = new THREE.Mesh(new THREE.RingGeometry(r - .08, r + .08, 96), c.basic(0xc8c4ba, .45)); q.rotation.x = -Math.PI / 2; q.position.set(0, .014, CZ); q.renderOrder = -1; g.add(q); }
      // the stones: an inner ring and an outer ring, none of them lit yet. Gaps left for walking
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .22; if (i % 7 === 3) continue; const x = Math.sin(a) * 5.1, z = CZ + Math.cos(a) * 5.1; if (z > 3 && Math.abs(x) < 1.6) continue; stele(x, z, Math.atan2(-x, CZ - z), false); }
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; const x = Math.sin(a) * 9.6, z = CZ + Math.cos(a) * 9.2; if (Math.abs(x) > H - .8 || Math.abs(z) > H - .8 || (z > 7 && Math.abs(x) < 2.2) || (z < -8 && Math.abs(Math.abs(x) - DOORX) < 1.8)) continue; stele(x, z, Math.atan2(-x, CZ - z), false); }
      // the great tomb against the north wall, between the doors: a slab with a figure lying on it, hands folded
      box(0, -H + 1.4, 3.2, 1.6, .9, m.pale, true, .45, 9); box(0, -H + 1.4, 3.4, 1.8, .12, m.stone, false, .96, 9);
      { const o = grp(0, -H + 1.4, Math.PI / 2, 1.02); P(o, new THREE.CylinderGeometry(.22, .26, 1.5, 10), m.porc, 13, 0, .15, 0, 0, 0, Math.PI / 2); P(o, new THREE.SphereGeometry(.2, 12, 10), m.porc, 13, -.95, .2, 0); }
      for (const k of [-1, 1]) { cypress(k * 2.4, -H + 1.2, 3.4); }
      for (let i = 0; i < 7; i++) candle(-1.5 + i * .5, -H + 2.4);
      // four lantern posts, where Mereth will light her stones
      room.turrets = [[-6.4, -4.6], [6.4, -4.6], [-6.4, 4.4], [6.4, 4.4]];
      for (const [x, z] of room.turrets) { const q = c.mesh(new THREE.CircleGeometry(.75, 24), c.basic(0x1a1820, .5), x, .02, z, g); q.rotation.x = -Math.PI / 2; q.renderOrder = -1;
        const rr = new THREE.Mesh(new THREE.RingGeometry(.75, .85, 32), c.basic(0xc8a050, .8)); rr.rotation.x = -Math.PI / 2; rr.position.set(x, .025, z); g.add(rr); }
      for (const [x, z] of [[-H + 1.2, 2], [H - 1.2, 2], [-H + 1.2, -6.4], [H - 1.2, -6.4]]) cypress(x, z, 2.8 + rand());
      for (const [x, z] of [[-3.4, 9.2], [3.4, 9.2]]) { brazier(x, z); solidAt(x, z, .4); }
      break;
    }
    case 'gate': { // Orsolo's court: a round listening floor before the north gate, the whole city kneeling round the edge to hear him
      const CZ = -1, inlay = (r, w, mat, op) => { const q = new THREE.Mesh(new THREE.RingGeometry(r - w, r + w, 96), mat); q.rotation.x = -Math.PI / 2; q.position.set(0, .014, CZ); q.renderOrder = -1; g.add(q); return q; };
      // the floor: a seal of indigo in the middle, three brass rings, twelve spokes between them
      const seal = c.mesh(new THREE.CircleGeometry(2.7, 48), m.indigo, 0, .012, CZ, g); seal.rotation.x = -Math.PI / 2; seal.renderOrder = -1;
      for (const r of [2.8, 6, 9.2]) inlay(r, .07, m.brass);
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = box(Math.sin(a) * 6, CZ + Math.cos(a) * 6, .1, 6.2, .02, m.brass, false, .012, 11); q.rotation.y = a; q.renderOrder = -1; }
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; c.mesh(new THREE.CircleGeometry(.22, 16), c.basic(0xa24cff, .75, true), Math.sin(a) * 1.6, .02, CZ + Math.cos(a) * 1.6, g).rotation.x = -Math.PI / 2; } // seven lights for seven Cantors
      // pillars round the court, each carrying a banner of the Seven
      for (const [x, z] of [[-5.8, -5.8], [5.8, -5.8], [-5.8, 5.8], [5.8, 5.8], [-9.4, -.4], [9.4, -.4]]) { pillar(x, z, .48, 3.2); banner(x, z + .52, 0, .6, 1.5, 3); }
      // the gate: bars of brass in a stone frame, two violet eyes over it, candles all along its foot
      box(0, -H + .15, 6.4, .3, .5, m.brass, false, 3.35, 11); box(0, -H + .3, 7.2, .7, .6, m.stone, false, 3.8);
      for (let i = -11; i <= 11; i++) c.mesh(c.attrs(new THREE.CylinderGeometry(.05, .05, 3.1, 6), 11), m.brass, i * .25, 1.55, -H + .2, g);
      for (const k of [-1, 1]) { box(k * 3.2, -H + .3, .7, .7, 4.1, m.stone, false); c.mesh(new THREE.SphereGeometry(.22, 10, 8), c.basic(0xa24cff, .9, true), k * 3.2, 4.3, -H + .3, g); statue(k * 2.2, -H + 1.2, 0, 0, 1.25); solidAt(k * 2.2, -H + 1.2, .6); }
      for (let i = 0; i < 9; i++) candle(-2 + i * .5, -H + .75);
      // the audience: kneeling Stilled all along both sides, every one of them turned to face the middle
      for (const side of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -8.2 + i * 3, x = side * (10.9 - (i % 2) * .35); statue(x, z, Math.atan2(-x, CZ - z), 0, .95); solidAt(x, z, .5); }
      // two great bells on frames in the corners by the gate: he rings them himself
      bossBell(-8.4, -8.6, 1.15); bossBell(8.4, -8.6, 1.15);
      for (const [x, z] of [[-3.4, 8.6], [3.4, 8.6]]) { brazier(x, z); solidAt(x, z, .4); }
      for (const x of [-8, 8]) banner(x, -H + .25, 0, .8, 2, 3.2);
      break;
    }
  }
  // a district hall takes an outline as well, but only one that swallows nothing the hall already put down, and leaves both doors and the way in clear
  if ((spec.hall || spec.fit) && !room.plan && !(room.planBoxes || []).length) { // boss arenas (spec.fit) too, with their fights' fixed points added to what must stay open
    const things = [[-4.6, -H + 1, 1.3], [4.6, -H + 1, 1.3], [0, H - 1.3, 1.3], ...room.pillars.map(p => [p.x, p.z, p.r + .35]), ...[...room.pools, ...room.bells, ...room.ears, ...(room.vents || []), ...(room.graves || []), ...(room.turrets || [])].filter(o => o.x != null).map(o => [o.x, o.z, (o.r || .5) + .35]),
      ...(room.hepta || []).flatMap(h => [[h.x0, h.z0, .9], [h.x1, h.z1, .9]]), ...(room.puppets || []).filter(q => q.x != null).map(q => [q.x * .84, q.z * .84, .9]), ...(room.bossBells || []).map(B => [B.x, B.z, 1.3]),
      ...(spec.lay === 'spire' ? Array.from({ length: 8 }, (_, i) => { const an = i / 8 * 6.283 + .39; return [Math.sin(an) * 7.2, -1 + Math.cos(an) * 7.2, 1.3]; }) : []), // where Hollis's anchors stand
      ...room.boxes.flatMap(b => [[b.x, b.z], [b.x - b.w / 2, b.z - b.d / 2], [b.x + b.w / 2, b.z - b.d / 2], [b.x - b.w / 2, b.z + b.d / 2], [b.x + b.w / 2, b.z + b.d / 2]].map(([x, z]) => [x, z, .35]))];
    const cut = pts => { const P = polyOf(pts); P.poly = P.poly.filter((e, i) => { const [x1, z1] = pts[(i + 1) % pts.length]; return !((Math.abs(e.x) === H && e.x === x1) || (Math.abs(e.z) === H && e.z === z1)); }); return P; }; // only the new walls count, not the arena's own
    const fits = n => { const S = SHAPE[n]; if (S.pts) { const P = cut(S.pts); return things.every(([x, z, r]) => planIn(P, x, z, r)); }
      return things.every(([x, z, r]) => !S.blocks.some(([bx, bz, w, d]) => Math.abs(x - bx) < w / 2 + r && Math.abs(z - bz) < d / 2 + r)); };
    const ok0 = (spec.plan ? [spec.plan] : Object.keys(SHAPE).filter(n => n !== spec.lastPlan)).filter(n => SHAPE[n] && fits(n));
    if (ok0.length) { const pick = ok0[Math.floor(rand() * ok0.length)]; room.planName = pick; PLANS[pick](); }
    else if (!spec.plan) { // nothing stock fits: cut back each free corner as deep as it will go, so the hall gets an outline of its own
      const C = [[-H, -H], [H, -H], [H, H], [-H, H]], cham = cs => C.flatMap(([x, z], i) => { const c = cs[i]; if (!c) return [[x, z]]; const [px, pz] = C[(i + 3) % 4], [nx, nz] = C[(i + 1) % 4];
        return [[x + Math.sign(px - x) * c, z + Math.sign(pz - z) * c], [x + Math.sign(nx - x) * c, z + Math.sign(nz - z) * c]]; });
      const sz = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) { if (rand() < .2) continue; for (const c of [7, 5.5, 4, 3]) { const t = [0, 0, 0, 0]; t[i] = c; const P = cut(cham(t)); if (things.every(([x, z, r]) => planIn(P, x, z, r))) { sz[i] = c; break; } } }
      if (sz.filter(Boolean).length >= 2) { room.planName = 'cut' + sz.map(c => c ? Math.round(c) : 0).join(''); planPoly(cham(sz)); }
    }
  }
  dress(spec.lay === 'gate' ? 5 : spec.lay === 'spire' ? 9 : spec.d);
  // things to break, in little clusters by the walls and in the open: a strike or a dash smashes them for a few glints, now and then a balm
  if (!['gate', 'spire', 'belfry', 'tombs', 'kilnyard', 'council', 'ears'].includes(spec.lay)) {
    const d = spec.d || 1, kind = { 1: 'pot', 2: 'urn', 3: 'crate', 4: 'urn', 6: 'pot', 7: 'lamp', 8: 'urn' }[d] || 'pot';
    const one = (x, z) => { let o;
      const k = kind === 'pot' && rand() < .4 ? 'crate' : kind;
      if (k === 'crate') { o = c.mesh(c.attrs(bevBox(.5, .5, .5), 10), m.wood, x, .25, z, g); o.rotation.y = rand(); }
      else if (k === 'lamp') { o = new THREE.Group(); o.position.set(x, 0, z); g.add(o); const b = new THREE.Mesh(c.attrs(new THREE.CylinderGeometry(.13, .16, .42, 6), 11), m.iron); b.position.y = .21; o.add(b); const f = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), c.basic(0xffc070, .9, true)); f.position.y = .3; o.add(f); }
      else o = jar(x, z, k === 'urn' ? 1.15 : .95 + rand() * .2, 0, k === 'urn' ? m.porc : m.clay);
      const pil = { x, z, r: .3 }; room.pillars.push(pil); room.breaks.push({ x, z, r: .38, o, pil }); };
    for (let c0 = 0, tries = 0; c0 < 3 + Math.floor(rand() * 2) && tries < 40; tries++) {
      let x = (rand() * 2 - 1) * (H - 1.2), z = (rand() * 2 - 1) * (H - 1.2); if (rand() < .6) { if (rand() < .5) x = -H + .9; else z = -H + .9; }
      if (!ok(x, z, .9)) continue; c0++;
      const k = 1 + Math.floor(rand() * 3); for (let i = 0; i < k; i++) { const a = rand() * 6.28, px = x + (i ? Math.cos(a) * .62 : 0), pz = z + (i ? Math.sin(a) * .62 : 0); if (i === 0 || clearAt(room, px, pz, .3)) one(px, pz); }
    }
  }
  // soft contact shade where each solid thing meets the floor: one instanced draw
  { const F = [...room.boxes.filter(b => b.w < 7 && b.d < 7).map(b => [b.x, b.z, b.w + .55, b.d + .55]), ...room.pillars.map(p => [p.x, p.z, p.r * 2.6 + .4, p.r * 2.6 + .4])];
    if (F.length) { const im = new THREE.InstancedMesh(AO_GEO, aoMat(), F.length), M = new THREE.Matrix4();
      F.forEach(([x, z, w, d], i) => { im.setMatrixAt(i, M.compose(new THREE.Vector3(x, .008, z), new THREE.Quaternion(), new THREE.Vector3(w, 1, d))); });
      im.renderOrder = -1; im.frustumCulled = false; g.add(im); } }
  return room;
}
// a box with its edges taken off, so stone and timber catch the light along them
const UNIT = new THREE.BoxGeometry(1, 1, 1);
export function bevBox(w, h, d) {
  const mn = Math.min(w, h, d); if (mn < .14) return new THREE.BoxGeometry(w, h, d);
  const b = Math.min(.045, mn * .12), s = new THREE.Shape(), hw = w / 2 - b, hh = h / 2 - b;
  s.moveTo(-hw, -hh); s.lineTo(hw, -hh); s.lineTo(hw, hh); s.lineTo(-hw, hh); s.lineTo(-hw, -hh);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 1 }); geo.translate(0, 0, -(d - 2 * b) / 2); return geo;
}
const AO_GEO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); let AO_M = null;
function aoMat() { if (AO_M) return AO_M; const t = canvasTex('ao', 64, 64, (x, w, h) => { x.filter = 'blur(7px)'; x.fillStyle = 'rgba(0,0,0,.85)'; x.beginPath(); x.roundRect ? x.roundRect(15, 15, 34, 34, 8) : x.rect(15, 15, 34, 34); x.fill(); });
  return AO_M = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: .55 }); }

// is (x, z) clear of this room's solids, with margin r?
// inside a convex floor plan, with r to spare
export function planIn(plan, x, z, r) { for (const e of plan.poly) if ((x - e.x) * e.nx + (z - e.z) * e.nz > -r) return false; return true; }
export function clearAt(room, x, z, r) {
  if (room.plan && !planIn(room.plan, x, z, Math.max(0, r))) return false;
  for (const p of room.pillars) if (Math.hypot(p.x - x, p.z - z) < p.r + r) return false;
  for (const b of room.boxes) if (Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r) return false;
  for (const p of room.pools) if (Math.hypot(p.x - x, p.z - z) < p.r) return false;
  return true;
}
// push a circle out of the room's pillars and boxes
export function pushOut(room, o, r, gap) { // gap: the player lined up with an open door, so the outline's north side lets them through
  if (room.plan) for (let k = 0; k < 2; k++) for (const e of room.plan.poly) { if (gap && e.nz < -.5) continue; const d = (o.x - e.x) * e.nx + (o.z - e.z) * e.nz + r; if (d > 0) { o.x -= e.nx * d; o.z -= e.nz * d; } }
  for (const p of room.pillars) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz), m = r + p.r; if (d < m && d > 1e-4) { o.x = p.x + dx / d * m; o.z = p.z + dz / d * m; } }
  for (const b of room.boxes) {
    const cx = Math.max(b.x - b.w / 2, Math.min(o.x, b.x + b.w / 2)), cz = Math.max(b.z - b.d / 2, Math.min(o.z, b.z + b.d / 2)), dx = o.x - cx, dz = o.z - cz, d = Math.hypot(dx, dz);
    if (d < r) { if (d > 1e-4) { o.x = cx + dx / d * r; o.z = cz + dz / d * r; } else if (b.plan) { if (Math.abs(b.x) > Math.abs(b.z) || (b.x && b.z && b.w / 2 - Math.abs(o.x - b.x) < b.d / 2 - Math.abs(o.z - b.z))) o.x = b.x - Math.sign(b.x) * (b.w / 2 + r); else o.z = b.z - Math.sign(b.z) * (b.d / 2 + r); } // a wall mass: always back toward the room
      else { const px = b.w / 2 - Math.abs(o.x - b.x), pz = b.d / 2 - Math.abs(o.z - b.z); if (px < pz) o.x += Math.sign(o.x - b.x || 1) * (px + r); else o.z += Math.sign(o.z - b.z || 1) * (pz + r); } }
  }
}

/* ---------- shapes and painted cloth shared by the rooms ---------- */
const JAR = [[0, 0], [.25, .02], [.42, .25], [.45, .5], [.35, .75], [.18, .88], [.2, 1], [.25, 1.05]].map(([x, y]) => new THREE.Vector2(x, y));
const BELL = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return new THREE.Vector2(.18 + Math.pow(u, 2.2) * .5, -u * 1.1); });
// grit: flat, many-sided chips rather than little boxes
const SHARD = new THREE.CylinderGeometry(.5, .5, 1, 5);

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
// a line from one of the Static's songs, sprayed in a hurry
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
