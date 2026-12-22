// THE STREETS: everything between the districts. Scrap City's roads used to be bare asphalt; now they
// read as streets people live on. Lamps on curved arms, parked cars you can ollie onto, street trees,
// bus shelters, hydrants, bins, newspaper boxes, wooden power poles with sagging wires, street-name
// signs, concrete barriers that grind like ledges, a pay lot (Lot 9) north of the Galleria, the
// Spoke & Spatula diner by the construction site, a half-court in the south-east corner, bollards
// and loading doors along the quay, and shopfronts round the edge of town.
// Nothing here sits on a route, a goal, a pickup or a puzzle lane: the qa bot streets.txt checks it.
import THREE from './three.js';
import { puffGeo, leafMat } from './scenery.js';
import { boxGeo, mergeGeos } from './builder.js';
import * as TX from './textures.js';
import { toon } from './materials.js';
import { carGeos, carMats } from './detail.js';
import { MOUTHS } from './districts.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildStreets(ctx) {
  const { B, M, scene, cw, ground, hdr, poolMat } = ctx;
  const props = []; // [name, x, z, radius]: what streets.txt checks against routes and pickups
  const note = (name, x, z, r) => props.push({ name, x, z, r });
  // tops a board can spin on (post spins in js/player.js): hydrants, bins and bollards
  const posts = cw.posts || (cw.posts = []);
  const post = (x, y, z, kind) => posts.push({ x, y, z, kind });
  // local offset (lx, lz) under a yaw, the same convention as the builder and the colliders
  const at = (x, z, yaw, lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];

  const C = {
    pole: toon(0x5a4636), wire: toon(0x1d1a22), green: toon(0x2f6b4a), red: toon(0xc23b30), blue: toon(0x2e5fa8),
    leaf: [leafMat(0x6fae4c), leafMat(0x4f9850), leafMat(0x93bf52)], trunk: toon(0x6b4a33), chrome: toon(0xcfd4da), tyre: toon(0x1c1b20),
    glassDark: toon(0x1e2a3a), paint: [toon(0xd8483a), toon(0x3f7fc4), toon(0xf0c33c), toon(0x5fae7b), toon(0xe8e1d0), toon(0x8a5ac8)],
    signGreen: toon(0x2f7a4a), head: hdr(0xffe6b0, 2.6), tail: hdr(0xff3030, 1.6), amber: hdr(0xffb040, 2.2),
    court: toon(0x3a6f8f), courtLine: toon(0xf2efe6),
  };
  const pools = [];
  const pool = (x, z, r = 6.5) => { const g = new THREE.CircleGeometry(r, 20); g.rotateX(-Math.PI / 2); g.translate(x, 0.045, z); pools.push(g); };

  // ---------------------------------------------------------------- kit
  // street lamp on a curved arm, the head reaching over the road (yaw: the way the arm points)
  const lamp = (x, z, yaw, h = 6.4) => {
    B.cyl(x, 0, z, 0.11, h, M.dark, { seg: 8, cr: 0.16 });
    B.add(new THREE.CylinderGeometry(0.2, 0.26, 0.6, 8), M.dark, x, 0.3, z); // foot
    const [ax, az] = at(x, z, yaw, 0, 0.8), [hx, hz] = at(x, z, yaw, 0, 1.7);
    B.add(new THREE.BoxGeometry(0.09, 0.09, 1.7), M.dark, ax, h - 0.05, az, yaw);
    B.add(new THREE.BoxGeometry(0.42, 0.16, 0.7), M.dark, hx, h - 0.1, hz, yaw);
    B.add(new THREE.BoxGeometry(0.34, 0.05, 0.6), M.lamp, hx, h - 0.2, hz, yaw);
    pool(hx, hz); note('lamp', x, z, 0.4);
  };
  // a parked car: body and cabin are solid (ollie onto the hood, then the roof), windows, wheels, lights
  let carN = 0;
  const car = (x, z, yaw, paint) => {
    const k = carN++, p = paint ?? C.paint[k % C.paint.length];
    // the model: js/detail.js (rounded body, glasshouse, lathed wheels, lamps, plates)
    const hatch = k % 3 === 1, G = carGeos(hatch ? 'hatch' : 'sedan'), CM = carMats(hdr);
    for (const [part, m] of [['paint', p], ['glass', CM.glass], ['chrome', CM.chrome], ['dark', CM.dark], ['head', CM.head], ['tail', CM.tail], ['plate', CM.plate], ['tyre', CM.tyre], ['hub', CM.hub]]) B.add(G[part], m, x, 0, z, yaw);
    cw.add({ type: 'box', x, z, y0: 0, y1: 1.02, hx: 0.95, hz: 2.15, yaw });
    const [cx, cz] = at(x, z, yaw, 0, hatch ? -0.55 : -0.15);
    cw.add({ type: 'box', x: cx, z: cz, y0: 1.02, y1: 1.64, hx: 0.83, hz: hatch ? 1.5 : 1.1, yaw });
    note('car', x, z, 2.3);
  };
  // a street tree in an iron grate: solid trunk, leaves you can fly through
  let treeN = 0;
  const tree = (x, z, s = 1) => {
    const k = treeN++;
    B.add(new THREE.BoxGeometry(1.4, 0.04, 1.4), M.dark, x, 0.03, z);
    B.cyl(x, 0, z, 0.16 * s, 2.6 * s, C.trunk, { seg: 7, rTop: 0.11 * s, cr: 0.3 });
    for (let i = 0; i < 4; i++) { // a crown of soft lumps
      const a = k * 2.1 + i * 1.9, r = [1.25, 0.95, 0.9, 0.8, 0.7][i] * s, o = i ? 0.85 * s : 0;
      B.add(puffGeo(r, k * 5 + i, 0.86, i ? 1 : 2), C.leaf[(k + (i > 2 ? 1 : 0)) % 3], x + Math.cos(a) * o, (3.15 + [0, 0.1, 0.45, 0.8, 1.05][i]) * s, z + Math.sin(a) * o, a);
    }
    note('tree', x, z, 0.4);
  };
  const hydrant = (x, z) => {
    B.cyl(x, 0, z, 0.19, 0.62, C.red, { seg: 10, cr: 0.24 });
    B.add(new THREE.SphereGeometry(0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), C.red, x, 0.62, z);
    B.add(new THREE.CylinderGeometry(0.08, 0.08, 0.56, 8), C.red, x, 0.42, z, 0, 0, Math.PI / 2);
    B.add(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 10), C.red, x, 0.08, z);
    note('hydrant', x, z, 0.3); post(x, 0.62, z, 'hydrant');
  };
  const bin = (x, z) => {
    B.cyl(x, 0, z, 0.34, 0.92, C.green, { seg: 12 });
    B.add(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 12), M.dark, x, 0.96, z);
    note('bin', x, z, 0.4); post(x, 0.92, z, 'bin');
  };
  const newsbox = (x, z, yaw, mat = C.blue) => {
    B.box(x, 0, z, 0.55, 1.0, 0.48, mat, { yaw, uv: 1 });
    const [fx, fz] = at(x, z, yaw, 0, 0.25); B.add(new THREE.BoxGeometry(0.4, 0.3, 0.02), C.glassDark, fx, 0.72, fz, yaw);
    note('newsbox', x, z, 0.4);
  };
  const cone = (x, z) => {
    B.add(new THREE.ConeGeometry(0.2, 0.62, 10), M.hazard, x, 0.35, z);
    B.add(new THREE.BoxGeometry(0.46, 0.05, 0.46), M.trimRed, x, 0.025, z);
  };
  // a concrete road barrier: the top grinds like a ledge
  const barrierGeo = (() => {
    const s = new THREE.Shape([[-0.31, 0], [0.31, 0], [0.31, 0.08], [0.13, 0.3], [0.1, 0.8], [-0.1, 0.8], [-0.13, 0.3], [-0.31, 0.08]].map(([a, b]) => new THREE.Vector2(a, b)));
    return s;
  })();
  const barrier = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0);
    const g = new THREE.ExtrudeGeometry(barrierGeo, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 3, u.getY(i) / 3);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    B.add(g, M.concrete, cx, 0, cz, yaw);
    // red-and-white reflector band near the top
    B.add(new THREE.BoxGeometry(0.21, 0.08, len - 0.1), M.hazard, cx, 0.66, cz, yaw);
    cw.add({ type: 'box', x: cx, z: cz, y0: 0, y1: 0.8, hx: 0.31, hz: len / 2, yaw });
    cw.addRail([V3(x0 + (x1 - x0) * 0.02, 0.82, z0 + (z1 - z0) * 0.02), V3(x1 - (x1 - x0) * 0.02, 0.82, z1 - (z1 - z0) * 0.02)], { name: 'Barrier' });
    note('barrier', cx, cz, len / 2);
  };
  // a bus shelter facing (yaw) the road: the bench grinds, the roof edge grinds, the back is glass
  const shelter = (x, z, yaw, line) => {
    B.box(x, 2.4, z, 4.4, 0.14, 1.7, M.dark, { yaw, uv: 1 });
    const [bx, bz] = at(x, z, yaw, 0, -0.7);
    B.box(bx, 0, bz, 4.0, 2.4, 0.08, M.glass, { yaw, tags: {} });
    for (const sx of [-2.05, 2.05]) for (const sz of [-0.75, 0.7]) { const [px, pz] = at(x, z, yaw, sx, sz); B.add(new THREE.BoxGeometry(0.1, 2.4, 0.1), M.dark, px, 1.2, pz, yaw); }
    const [nx, nz] = at(x, z, yaw, 0, -0.35);
    B.box(nx, 0, nz, 3.0, 0.46, 0.45, M.wood, { yaw, uv: 1 });
    const [r0x, r0z] = at(x, z, yaw, -1.45, -0.13), [r1x, r1z] = at(x, z, yaw, 1.45, -0.13);
    cw.addRail([V3(r0x, 0.48, r0z), V3(r1x, 0.48, r1z)], { name: 'Bus Bench' });
    const [e0x, e0z] = at(x, z, yaw, -2.15, 0.86), [e1x, e1z] = at(x, z, yaw, 2.15, 0.86);
    cw.addRail([V3(e0x, 2.56, e0z), V3(e1x, 2.56, e1z)], { name: 'Shelter Roof' });
    // the stop sign on a pole at the kerb end, and an ad in the end panel
    const [sx, sz] = at(x, z, yaw, 2.6, 0.9);
    B.add(new THREE.CylinderGeometry(0.05, 0.05, 2.8), M.dark, sx, 1.4, sz);
    ctx.sign(line, '#2e5fa8', '#fff', sx, 2.55, sz, 0.9, 0.5, yaw);
    const [ax, az] = at(x, z, yaw, 0, -0.66);
    ctx.sign('MOXIE COLA · IT BOUNCES BACK', '#ff4fa3', '#fff', ax, 1.4, az, 3.4, 1.4, yaw);
    note('shelter', x, z, 2.4);
  };
  // wooden power pole; wires() strings sagging cables between the crossbars
  const poleTops = [];
  const pole = (x, z, yaw, h = 8.5) => {
    B.cyl(x, 0, z, 0.15, h, C.pole, { seg: 8, rTop: 0.12, cr: 0.2 });
    B.add(new THREE.BoxGeometry(2.2, 0.14, 0.14), C.pole, x, h - 0.5, z, yaw);
    for (const s of [-1, 0, 1]) { const [ix, iz] = at(x, z, yaw, s * 0.95, 0); B.add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 6), M.white, ix, h - 0.35, iz); }
    const [tx, tz] = at(x, z, yaw, 0, 0.3); B.add(new THREE.CylinderGeometry(0.28, 0.28, 0.8, 10), M.metal, tx, h - 1.6, tz); // transformer can
    poleTops.push({ x, z, yaw, h }); note('pole', x, z, 0.3);
    return poleTops.length - 1;
  };
  const wireGeos = [];
  const sag = (a, b, droop) => {
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(a.clone().lerp(b, t).add(V3(0, -droop * 4 * t * (1 - t), 0))); }
    wireGeos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.025, 4));
  };
  const wires = (i, j) => {
    const p = poleTops[i], q = poleTops[j];
    for (const s of [-1, 0, 1]) {
      const [ax, az] = at(p.x, p.z, p.yaw, s * 0.95, 0), [bx, bz] = at(q.x, q.z, q.yaw, s * 0.95, 0);
      sag(V3(ax, p.h - 0.3, az), V3(bx, q.h - 0.3, bz), 0.5 + Math.hypot(bx - ax, bz - az) * 0.025);
    }
  };
  // a green street-name sign: two blades on a post
  const streetSign = (x, z, a, b) => {
    B.add(new THREE.CylinderGeometry(0.05, 0.05, 3.3), M.dark, x, 1.65, z);
    ctx.sign(a, '#2f7a4a', '#fff', x, 3.05, z + 0.03, 1.7, 0.32, 0, false, { frame: false });
    ctx.sign(a, '#2f7a4a', '#fff', x, 3.05, z - 0.03, 1.7, 0.32, Math.PI, false, { frame: false });
    ctx.sign(b, '#2f7a4a', '#fff', x + 0.03, 2.7, z, 1.7, 0.32, Math.PI / 2, false, { frame: false });
    ctx.sign(b, '#2f7a4a', '#fff', x - 0.03, 2.7, z, 1.7, 0.32, -Math.PI / 2, false, { frame: false });
    note('streetsign', x, z, 0.2);
  };
  const dumpster = (x, z, yaw, mat = C.green) => {
    B.box(x, 0, z, 2.0, 1.25, 1.2, mat, { yaw, uv: 1 });
    B.add(new THREE.BoxGeometry(2.06, 0.08, 1.26), M.dark, x, 1.29, z, yaw, -0.06);
    const [a0x, a0z] = at(x, z, yaw, -0.95, 0.6), [a1x, a1z] = at(x, z, yaw, 0.95, 0.6);
    cw.addRail([V3(a0x, 1.27, a0z), V3(a1x, 1.27, a1z)], { name: 'Dumpster' });
    note('dumpster', x, z, 1.2);
  };
  const line = (x, z, w, d, yaw = 0, mat = M.white, y = 0.016) => B.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat, x, y, z, yaw);

  // ---------------------------------------------------------------- RUST AVENUE (the west edge, z -78..46)
  ground(-126, -118.5, -78, 46, ctx.pavers, 0.007, 4);
  line(-118.5, -16, 0.3, 124, 0, M.white, 0.02); // kerb
  for (let z = -74; z < 44; z += 8) line(-109, z, 0.25, 3); // centre dashes
  for (const z of [-62, -38, -14, 10, 34]) lamp(-118, z, Math.PI / 2);
  for (const z of [-50, -26, 22, 40]) tree(-122.5, z);
  shelter(-121.6, -2, Math.PI / 2, 'BUS 7');
  hydrant(-119.2, -44); hydrant(-119.2, 28);
  bin(-119.3, 4.5); newsbox(-119.4, 6.2, Math.PI / 2); newsbox(-119.4, 7.0, Math.PI / 2, C.red);
  for (const [z, yaw] of [[-55, Math.PI], [-31, 0], [14.5, Math.PI], [28, 0]]) car(-115.6, z, yaw);
  car(-103, -20, Math.PI);
  { const a = pole(-124.2, -70, 0), b = pole(-124.2, -42, 0), c = pole(-124.2, -14, 0), d = pole(-124.2, 14, 0), e = pole(-124.2, 42, 0); wires(a, b); wires(b, c); wires(c, d); wires(d, e); }
  streetSign(-119.5, -60, 'RUST AVE', 'CANAL ST');
  streetSign(-119.5, 44, 'RUST AVE', 'PLAYGROUND WAY');

  // ---------------------------------------------------------------- LOT 9 (pay lot north of the Galleria)
  {
    const lx0 = -98, lx1 = -62, lz0 = -58, lz1 = -33;
    // bays: two rows facing a planted island; stalls 2.8 m wide
    for (let x = lx0 + 1; x <= lx1 - 1; x += 2.8) { line(x, lz0 + 3, 0.14, 5.4); line(x, lz1 - 3, 0.14, 5.4); }
    line((lx0 + lx1) / 2, lz0 + 5.7, lx1 - lx0 - 2, 0.14); line((lx0 + lx1) / 2, lz1 - 5.7, lx1 - lx0 - 2, 0.14);
    for (let x = lx0 + 2.4; x <= lx1 - 2; x += 2.8) { // concrete wheel stops at the head of each stall
      if (Math.abs(x + 89.4) < 2.4) continue; // the two crates at (-90,-55) stay reachable
      B.box(x, 0, lz0 + 0.9, 1.6, 0.14, 0.24, M.concreteDark, { uv: 1, collide: false });
      B.box(x, 0, lz1 - 0.9, 1.6, 0.14, 0.24, M.concreteDark, { uv: 1, collide: false });
    }
    // the island: a long brick planter whose kerbs grind, three trees and two tall light masts
    const iz = (lz0 + lz1) / 2;
    B.box(-80, 0, iz, 30, 0.45, 2.2, M.brick, { uv: 2 });
    B.add(new THREE.BoxGeometry(29.6, 0.05, 1.9), M.grass, -80, 0.46, iz);
    cw.addRail([V3(-94.8, 0.47, iz - 1.1), V3(-65.2, 0.47, iz - 1.1)], { name: 'Lot Curb' });
    cw.addRail([V3(-94.8, 0.47, iz + 1.1), V3(-65.2, 0.47, iz + 1.1)], { name: 'Lot Curb' });
    note('island', -80, iz, 1.5);
    for (const x of [-92, -80, -68]) { B.add(new THREE.BoxGeometry(1, 0.01, 1), M.dark, x, 0.47, iz); tree(x, iz, 0.9); }
    for (const x of [-86, -74]) {
      B.cyl(x, 0.45, iz, 0.12, 8.5, M.dark, { seg: 8 });
      for (const s of [-1, 1]) { B.add(new THREE.BoxGeometry(0.5, 0.14, 1.0), M.dark, x, 8.9, iz + s * 0.6); B.add(new THREE.BoxGeometry(0.4, 0.05, 0.8), M.lamp, x, 8.82, iz + s * 0.6); pool(x, iz + s * 5, 7.5); }
    }
    // parked cars, a few stalls left empty
    let k = 0;
    for (let x = lx0 + 2.4; x <= lx1 - 2; x += 2.8) {
      k++;
      if (Math.abs(x + 89.4) < 3) continue;
      if ([1, 4, 5, 8, 11].includes(k)) car(x, lz0 + 3.1, Math.PI + (k % 3 - 1) * 0.04);
      if ([2, 3, 7, 9, 12].includes(k)) car(x, lz1 - 3.1, (k % 3 - 1) * 0.04);
    }
    // the pay booth and its barrier arm on the east side, the sign by the entrance
    B.box(-59.5, 0, -40, 2.0, 2.5, 2.0, M.trimCream, { uv: 1 });
    B.box(-59.5, 2.5, -40, 2.5, 0.2, 2.5, M.trimRed, { uv: 1, collide: false });
    B.add(new THREE.BoxGeometry(2.04, 0.8, 1.4), C.glassDark, -59.5, 1.5, -40);
    B.add(new THREE.BoxGeometry(0.12, 0.12, 4.8), M.hazard, -60.4, 1.0, -43.35, 0, 0.12);
    note('booth', -59.5, -40, 1.6);
    ctx.sign('LOT 9 · PAY & DISPLAY', '#f2c230', '#1d1b1a', -61.5, 3.6, -31.9, 5.2, 0.9, 0);
    B.add(new THREE.CylinderGeometry(0.06, 0.06, 3.2), M.dark, -63.6, 1.6, -32); B.add(new THREE.CylinderGeometry(0.06, 0.06, 3.2), M.dark, -59.4, 1.6, -32);
  }

  // ---------------------------------------------------------------- RIVET ROAD (between the Galleria and the Playground)
  // (the Rivet Bros. van drives this road at z 39 and turns up Rust Avenue at x -109: js/traffic.js)
  barrier(-100, 36.5, -90, 36.5); barrier(-86, 36.5, -76, 36.5); barrier(-72, 36.5, -64, 36.5);
  for (const x of [-102, -88]) { cone(x, 35.2); cone(x + 1.2, 35.0); }
  for (const x of [-110, -90, -72]) lamp(x, 30.6, 0);
  car(-108, 44.4, Math.PI / 2); car(-97, 44.4, -Math.PI / 2); car(-79, 44.4, Math.PI / 2);
  { const a = pole(-114, 46.8, Math.PI / 2), b = pole(-94, 46.8, Math.PI / 2), c = pole(-74, 46.8, Math.PI / 2); wires(a, b); wires(b, c); }
  streetSign(-60, 44.5, 'RIVET RD', 'GUTTER ST');

  // ---------------------------------------------------------------- the plaza's south edge and GUTTER STREET to the junkyard
  for (const x of [-24, -12, 24]) tree(x, 32.5);
  for (const x of [-46, -26, 30]) lamp(x, 40.8, Math.PI);
  // a line of short bollards along the plaza's south edge and a couple of bins: spots for post spins
  for (const x of [-20, -16, 12, 16]) { B.cyl(x, 0, 29.4, 0.2, 0.7, M.concreteDark, { seg: 10 }); B.add(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 10), M.yellow, x, 0.56, 29.4); note('bollard', x, 29.4, 0.3); post(x, 0.7, 29.4, 'bollard'); }
  bin(-27, -2); bin(27.5, 25);
  bin(-8, 31.8); newsbox(-6.6, 31.8, 0); newsbox(-5.9, 31.8, 0, C.red); hydrant(18.5, 31.6);
  shelter(-38, 32.2, 0, 'BUS 3');
  dumpster(-23.2, 46, Math.PI / 2); dumpster(-23.2, 49, Math.PI / 2, C.blue);
  streetSign(-19.6, 40.4, 'GUTTER ST', 'CLANK RD');
  { const a = pole(-50, 41.4, Math.PI / 2), b = pole(-22, 41.4, Math.PI / 2); wires(a, b); }

  // ---------------------------------------------------------------- the SPOKE & SPATULA diner (by the construction site)
  {
    const x0 = 52, x1 = 66, z0 = 51, z1 = 61, h = 4.2;
    B.aabb(x0, x1, 0, h, z0, z1, M.trimCream, { uv: 3 });
    B.aabb(x0 - 0.25, x1 + 0.25, h, h + 0.3, z0 - 0.25, z1 + 0.25, M.trimTeal, { uv: 2 });
    for (const [a, b] of [[x0 + 0.4, x1 - 0.4]]) cw.addRail([V3(a, h + 0.32, z0 - 0.2), V3(b, h + 0.32, z0 - 0.2)], { name: 'Diner Roof' });
    // the long window band and the door, chrome strip, a red awning you can bounce on
    B.add(new THREE.BoxGeometry(11, 1.3, 0.06), hdr(0xffd9a0, 1.25), 58.5, 2.0, z0 - 0.04);
    B.add(new THREE.BoxGeometry(1.2, 2.3, 0.08), C.glassDark, 53.6, 1.15, z0 - 0.05);
    B.add(new THREE.BoxGeometry(x1 - x0, 0.14, 0.08), C.chrome, (x0 + x1) / 2, 0.9, z0 - 0.05);
    B.ramp(59, z0 - 0.8, 6.5, 0.8, 2.9, 3.35, 0, M.trimRed, { uv: 1 });
    // the roof sign on two legs, and the wheel-and-spatula logo
    B.add(new THREE.BoxGeometry(0.15, 1.4, 0.15), M.dark, 55, h + 0.95, z0 + 1); B.add(new THREE.BoxGeometry(0.15, 1.4, 0.15), M.dark, 63, h + 0.95, z0 + 1);
    ctx.sign('SPOKE & SPATULA · DINER', '#1a1030', '#ffd23f', 59, h + 1.9, z0 + 0.92, 10, 1.3, Math.PI, true);
    (cw.flickers ||= []).push(ctx.sign('OPEN ALL NITE', '#ff4fa3', '#fff', 61.5, 2.0, z0 - 0.09, 3.4, 0.6, Math.PI, true));
    // a kitchen vent on the roof (it steams: js/ambient.js)
    B.add(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 10), M.metal, 63, h + 0.6, 58); B.add(new THREE.CylinderGeometry(0.4, 0.3, 0.16, 10), M.metal, 63, h + 0.95, 58);
    // crates up the east side to the roof
    B.box(67.2, 0, 57, 1.4, 1.1, 1.4, M.wood, { uv: 1 }); B.box(67.2, 0, 59.2, 1.4, 2.4, 1.4, M.wood, { uv: 1 });
    note('diner', 59, 56, 7.5);
    car(55, 44.5, 0.06); car(63.8, 45, -0.05); // (clear of Ladle at the diner door)
    lamp(50.5, 47, Math.PI / 2); lamp(67.6, 47.5, -Math.PI / 2);
    dumpster(51, 58.5, Math.PI / 2, C.blue);
    B.box(64.5, 0, 49.6, 0.9, 0.95, 0.5, M.trimCream, { uv: 1, yaw: 0.25 }); // sandwich board
    note('board', 64.5, 49.6, 0.5);
  }

  // ---------------------------------------------------------------- the half-court (south-east corner)
  {
    const cx = 116.5, cz = 46, w = 15, d = 26;
    ground(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, C.court, 0.014, 6);
    line(cx, cz - d / 2 + 0.05, w, 0.12, 0, C.courtLine, 0.02); line(cx, cz + d / 2 - 0.05, w, 0.12, 0, C.courtLine, 0.02);
    line(cx - w / 2 + 0.05, cz, 0.12, d, 0, C.courtLine, 0.02); line(cx + w / 2 - 0.05, cz, 0.12, d, 0, C.courtLine, 0.02);
    const key = new THREE.RingGeometry(3.6, 3.75, 24, 1, 0, Math.PI); key.rotateX(-Math.PI / 2); B.add(key, C.courtLine, cx, 0.02, cz - d / 2 + 6, Math.PI);
    line(cx - 2.4, cz - d / 2 + 3, 0.12, 6, 0, C.courtLine, 0.02); line(cx + 2.4, cz - d / 2 + 3, 0.12, 6, 0, C.courtLine, 0.02);
    // hoop
    B.cyl(cx, 0, cz - d / 2 - 0.6, 0.12, 3.6, M.dark, { seg: 8 });
    B.add(new THREE.BoxGeometry(1.8, 1.1, 0.08), M.white, cx, 3.5, cz - d / 2 + 0.6);
    B.add(new THREE.TorusGeometry(0.24, 0.025, 6, 16).rotateX(Math.PI / 2), M.trimRed, cx, 3.05, cz - d / 2 + 0.95);
    B.add(new THREE.BoxGeometry(0.08, 0.08, 1.2), M.dark, cx, 3.6, cz - d / 2);
    note('hoop', cx, cz - d / 2 - 0.6, 0.3);
    // bleacher: two steps, both lips grind
    B.box(cx - w / 2 - 1.3, 0, cz + 2, 1.2, 0.5, 9, M.wood, { uv: 1 }); B.box(cx - w / 2 - 0.4, 0, cz + 2, 0.6, 0.95, 9, M.wood, { uv: 1 });
    cw.addRail([V3(cx - w / 2 - 1.85, 0.52, cz - 2.4), V3(cx - w / 2 - 1.85, 0.52, cz + 6.4)], { name: 'Bleacher' });
    cw.addRail([V3(cx - w / 2 - 0.7, 0.97, cz - 2.4), V3(cx - w / 2 - 0.7, 0.97, cz + 6.4)], { name: 'Bleacher' });
    note('bleacher', cx - w / 2 - 1, cz + 2, 4.6);
    lamp(cx + w / 2 + 1, cz - 8, -Math.PI / 2); lamp(cx + w / 2 + 1, cz + 8, -Math.PI / 2);
    ctx.sign('RIM CITY COURTS', '#2e5fa8', '#fff', 124.7, 3.2, cz, 6, 1, -Math.PI / 2);
    tree(110.5, 64); tree(122, 64);
  }
  // the far south-east and south-west corners: trees and lamps so the walk to the docks isn't bare
  for (const [x, z] of [[112, 101.5], [123, 102], [-122, 106], [-112, 118]]) tree(x, z);
  for (const [x, z, y] of [[118, 100, Math.PI], [-118, 112, 0]]) lamp(x, z, y);

  // ---------------------------------------------------------------- the quay: bollards and loading doors
  for (const x of [-112, -100, -88, -76, -44, -32, -20, 20, 32, 44, 76, 88, 100, 112]) {
    B.cyl(x, 0, -88.9, 0.22, 0.75, M.dark, { seg: 10 });
    B.add(new THREE.SphereGeometry(0.24, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.dark, x, 0.75, -88.9);
    note('bollard', x, -88.9, 0.3); post(x, 0.75, -88.9, 'bollard');
  }
  for (const [x, label] of [[-96, 'BAY 1'], [-66, 'BAY 2'], [-8, 'BAY 3'], [12, 'BAY 4'], [58, 'BAY 5'], [96, 'BAY 6']]) {
    B.add(boxGeo(5, 4, 0.12, 2), M.metal, x, 2, -89.96);
    for (let i = 1; i < 8; i++) B.add(new THREE.BoxGeometry(5, 0.05, 0.05), M.dark, x, i * 0.5, -89.88);
    B.add(new THREE.BoxGeometry(5.6, 0.3, 0.3), M.hazard, x, 4.15, -89.85);
    ctx.sign(label, '#f2c230', '#1d1b1a', x, 4.8, -89.94, 1.6, 0.5, 0);
    B.add(new THREE.BoxGeometry(0.5, 0.3, 0.3), C.amber, x + 3, 4.4, -89.8);
  }

  // ---------------------------------------------------------------- shopfronts round the edge of town (one atlas, one draw)
  {
    const names = [['BOLT & NUT HARDWARE', '#f2c230', '#1d1b1a'], ['LUCKY SUDS LAUNDRY', '#3ff2d6', '#1a1030'], ['NOODLE NOOK', '#ff4fa3', '#fff'], ['TAPE DECK RECORDS', '#1a1030', '#ffd23f'],
      ['KWIK FIX REPAIRS', '#2e5fa8', '#fff'], ['DONUT ORBIT', '#ff8a2f', '#1a1030'], ['GRIP & GRIND SKATE', '#1d1b1a', '#3ff2d6'], ['24HR CHEMIST', '#2f7a4a', '#fff'],
      ['CUTZ BARBERS', '#b8433a', '#fff'], ['BOWL-O-RAMA', '#8a5ac8', '#ffd23f'], ['PIXEL PAWN', '#1a1030', '#ff4fa3'], ['SPRING ROLL KING', '#f2c230', '#b8433a'],
      ['THE RUSTY ANCHOR', '#2a2530', '#ffd23f'], ['SOCK HOP SHOES', '#3f7fc4', '#fff'], ['MEGA MART', '#d8483a', '#fff'], ['SCRAP CITY POST', '#2e5fa8', '#ffd23f']];
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024; const g2 = cv.getContext('2d');
    names.forEach(([t, bg, fg], i) => { const img = TX.signTexture(t, bg, fg, 512, 128).image; g2.drawImage(img, (i % 2) * 512, Math.floor(i / 2) * 128); });
    const atlas = new THREE.CanvasTexture(cv); atlas.colorSpace = THREE.SRGBColorSpace;
    const signGeos = [], fronts = [];
    let n = 0;
    const front = (x, z, yaw) => {
      if (Math.abs(x) > 129 && MOUTHS.some((m) => Math.sign(x) === m.sx && Math.abs(z - m.z) < 12)) return; // a district tunnel's mouth is here
      const i = n++ % names.length, g = new THREE.PlaneGeometry(6, 1.5), u = g.attributes.uv;
      for (let k = 0; k < u.count; k++) u.setXY(k, ((i % 2) + u.getX(k)) / 2, 1 - (Math.floor(i / 2) + 1 - u.getY(k)) / 8);
      const [sx, sz] = at(x, z, yaw, 0, 0.5);
      g.rotateY(yaw); g.translate(sx, 4.4, sz); signGeos.push(g);
      // awning, lit window, door
      const [ax, az] = at(x, z, yaw, 0, 0.8);
      B.add(new THREE.BoxGeometry(7, 0.12, 1.6), [M.trimRed, M.trimTeal, M.trimCream, M.yellow][i % 4], ax, 3.3, az, yaw, -0.25);
      const [wx, wz] = at(x, z, yaw, -1.2, 0.06); B.add(new THREE.BoxGeometry(3.4, 1.8, 0.06), hdr(0xffd9a0, 1.1), wx, 1.6, wz, yaw);
      const [dx, dz] = at(x, z, yaw, 2.0, 0.06); B.add(new THREE.BoxGeometry(1.3, 2.4, 0.06), C.glassDark, dx, 1.2, dz, yaw);
      fronts.push([x, z]);
    };
    for (let x = -112; x <= 112; x += 28) front(x, 129.9, Math.PI);
    for (let z = -112; z <= 112; z += 28) { front(129.9, z, -Math.PI / 2); front(-129.9, z, Math.PI / 2); }
    const sm = new THREE.Mesh(mergeGeos(signGeos), new THREE.MeshBasicMaterial({ map: atlas, color: new THREE.Color(1.5, 1.5, 1.5) }));
    sm.matrixAutoUpdate = false; scene.add(sm);
  }

  // ---------------------------------------------------------------- merged extras: light pools and wires
  if (pools.length) { const m = new THREE.Mesh(mergeGeos(pools), poolMat); m.renderOrder = 2; m.matrixAutoUpdate = false; scene.add(m); }
  if (wireGeos.length) {
    const m = new THREE.Mesh(mergeGeos(wireGeos.map((g) => { g.deleteAttribute('uv'); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; })), C.wire);
    m.matrixAutoUpdate = false; scene.add(m);
  }
  return { props };
}
