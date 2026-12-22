// THE PLAZA, FILLED IN: Scrap City's central square was a lot of bare paving round a fountain. Now every
// open patch is part of a line, the way the old Underground levels were built (RESEARCH.md: "every object
// is part of a line"):
//   · a market row of three stalls on the west side: the counters grind, the awnings are landable;
//   · two long planters by Moe's corner with ledges on both sides, a gap between them to ollie;
//   · a low manual pad and a picnic-table pair south of the fountain;
//   · a food cart and a phone booth (both solid: ollie onto the booth's roof);
//   · a long two-step granite ledge in the open west half;
//   · more benches round the edges.
// Everything here is noted in cw.streetProps, so streets.txt checks it stays off pickups, locals and
// starts, and a piece only goes down if its footprint is clear of anything already solid.
import THREE from './three.js';
import { puffGeo, leafMat } from './scenery.js';
import { toon } from './materials.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildPlaza(ctx) {
  const { B, M, cw, hdr, sign } = ctx;
  const props = cw.streetProps || (cw.streetProps = []);
  const skipped = cw.plazaSkipped = [];
  const note = (name, x, z, r) => props.push({ name, x, z, r });
  const at = (x, z, yaw, lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
  // is a rectangle (local half sizes hx, hz under yaw) clear of every solid thing already built?
  const clear = (x, z, yaw, hx, hz) => {
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const [px, pz] = at(x, z, yaw, hx * i / 2, hz * j / 2);
      for (const c of cw.colliders) {
        if (c.y1 < 0.2 || c.y0 > 2.2 || c.type === 'ramp' && c.y1 - c.y0 < 0.25) continue;
        if ((c.hx > 60 || c.hz > 60) && c.y1 < 0.5) continue; // the ground slabs
        const [lx, lz] = c.toLocal(px, pz); if (c.inside(lx, lz)) return false;
      }
    }
    return true;
  };
  const put = (name, x, z, yaw, hx, hz, fn) => {
    if (!clear(x, z, yaw, hx + 0.3, hz + 0.3)) { skipped.push(`${name}@${x},${z}`); return; }
    fn(); note(name, x, z, Math.max(hx, hz));
  };
  const wood = toon(0x9a6a3e), stripeA = toon(0xe8e1d0), cart = toon(0x3f8fb8);
  const awn = [toon(0xd8483a), toon(0x2f8a5a), toon(0xe0a43a)];
  const bush = [leafMat(0x6fae4c), leafMat(0x4f9850)];

  // a market stall facing +z (local): counter that grinds, a striped awning you can land on, crates
  const stall = (x, z, yaw, k, label) => put('stall', x, z, yaw, 1.9, 1.3, () => {
    B.box(x, 0, z, 3.6, 1.0, 1.0, wood, { yaw, uv: 1 });
    const [f0x, f0z] = at(x, z, yaw, -1.7, 0.52), [f1x, f1z] = at(x, z, yaw, 1.7, 0.52);
    cw.addRail([V3(f0x, 1.04, f0z), V3(f1x, 1.04, f1z)], { name: 'Stall Counter' });
    B.add(new THREE.BoxGeometry(3.7, 0.06, 0.12), M.pipe, (f0x + f1x) / 2, 1.02, (f0z + f1z) / 2, yaw);
    for (const sx of [-1.75, 1.75]) { const [px, pz] = at(x, z, yaw, sx, -0.9); B.add(new THREE.BoxGeometry(0.1, 2.5, 0.1), M.dark, px, 1.25, pz, yaw); }
    for (let s = 0; s < 6; s++) { const [ax, az] = at(x, z, yaw, -1.6 + s * 0.64, -0.15); B.add(new THREE.BoxGeometry(0.64, 0.05, 2.0), s % 2 ? stripeA : awn[k % 3], ax, 2.35, az, yaw, -0.22); }
    const [ax, az] = at(x, z, yaw, 0, -0.15);
    cw.add({ type: 'box', x: ax, z: az, y0: 2.1, y1: 2.42, hx: 1.9, hz: 0.95, yaw });
    for (const sx of [-1.1, 0, 1.1]) { const [cx, cz] = at(x, z, yaw, sx, -0.05); B.add(new THREE.BoxGeometry(0.7, 0.35, 0.5), [toon(0xf0c33c), toon(0xd8483a), toon(0x5fae7b)][(k + Math.round(sx)) & 2 ? 1 : (k % 3)], cx, 1.18, cz, yaw); }
    const [sx, sz] = at(x, z, yaw, 0, 0.55); sign(label, '#1a1030', '#ffd23f', sx, 2.0, sz, 2.6, 0.36, yaw, false);
  });
  // a long concrete planter with bushes; both long top edges grind
  const planter = (x, z, yaw, len) => put('planter', x, z, yaw, 0.7, len / 2, () => {
    B.box(x, 0, z, 1.4, 0.55, len, M.concrete, { yaw, uv: 2 });
    B.add(new THREE.BoxGeometry(1.1, 0.04, len - 0.3), M.dirt, x, 0.56, z, yaw);
    for (const sx of [-0.66, 0.66]) { const [a, b] = [at(x, z, yaw, sx, -len / 2 + 0.2), at(x, z, yaw, sx, len / 2 - 0.2)]; cw.addRail([V3(a[0], 0.58, a[1]), V3(b[0], 0.58, b[1])], { name: 'Planter Ledge' }); }
    for (let s = -len / 2 + 1; s < len / 2 - 0.5; s += 1.6) { const [bx, bz] = at(x, z, yaw, 0, s); B.add(puffGeo(0.6, Math.round(s * 7) + 20, 0.86, 1), bush[Math.round(s) & 1], bx, 0.9, bz, s); }
  });
  // a park bench: the seat grinds
  const bench = (x, z, yaw) => put('bench', x, z, yaw, 1.0, 0.3, () => {
    B.box(x, 0.42, z, 2.0, 0.08, 0.5, wood, { yaw, uv: 1 });
    const [bx, bz] = at(x, z, yaw, 0, -0.22); B.add(new THREE.BoxGeometry(2.0, 0.42, 0.06), wood, bx, 0.75, bz, yaw, 0.15);
    for (const sx of [-0.85, 0.85]) { const [lx, lz] = at(x, z, yaw, sx, 0); B.add(new THREE.BoxGeometry(0.08, 0.42, 0.5), M.dark, lx, 0.21, lz, yaw); }
    cw.add({ type: 'box', x, z, y0: 0, y1: 0.5, hx: 1.0, hz: 0.27, yaw });
    const [a, b] = [at(x, z, yaw, -0.95, 0.1), at(x, z, yaw, 0.95, 0.1)]; cw.addRail([V3(a[0], 0.52, a[1]), V3(b[0], 0.52, b[1])], { name: 'Bench' });
  });
  // a low manual pad: metal-edged, both edges grind
  const pad = (x, z, yaw, len) => put('manual pad', x, z, yaw, 1.1, len / 2, () => {
    B.box(x, 0, z, 2.2, 0.3, len, M.concreteDark, { yaw, uv: 2 });
    for (const sx of [-1.08, 1.08]) { const [a, b] = [at(x, z, yaw, sx, -len / 2 + 0.1), at(x, z, yaw, sx, len / 2 - 0.1)]; cw.addRail([V3(a[0], 0.32, a[1]), V3(b[0], 0.32, b[1])], { name: 'Manual Pad' }); B.add(new THREE.BoxGeometry(0.06, 0.05, len), M.pipe, (a[0] + b[0]) / 2, 0.31, (a[1] + b[1]) / 2, yaw); }
  });
  // a picnic table: the table top's long edges grind
  const picnic = (x, z, yaw) => put('picnic table', x, z, yaw, 1.0, 0.9, () => {
    B.box(x, 0.72, z, 2.0, 0.07, 0.8, wood, { yaw, uv: 1 });
    for (const sz of [-0.72, 0.72]) { const [sx, szz] = at(x, z, yaw, 0, sz); B.box(sx, 0.42, szz, 2.0, 0.06, 0.3, wood, { yaw, uv: 1, collide: false }); }
    for (const sx of [-0.8, 0.8]) { const [lx, lz] = at(x, z, yaw, sx, 0); B.add(new THREE.BoxGeometry(0.08, 0.72, 1.6), M.dark, lx, 0.36, lz, yaw); }
    cw.add({ type: 'box', x, z, y0: 0, y1: 0.79, hx: 1.0, hz: 0.42, yaw });
    for (const sz of [-0.38, 0.38]) { const [a, b] = [at(x, z, yaw, -0.95, sz), at(x, z, yaw, 0.95, sz)]; cw.addRail([V3(a[0], 0.8, a[1]), V3(b[0], 0.8, b[1])], { name: 'Picnic Table' }); }
  });
  // a food cart with an umbrella; solid
  const foodCart = (x, z, yaw) => put('food cart', x, z, yaw, 1.0, 0.6, () => {
    B.box(x, 0.35, z, 1.9, 0.75, 1.0, cart, { yaw, uv: 1 });
    for (const sx of [-0.7, 0.7]) { const [wx, wz] = at(x, z, yaw, sx, 0.52); B.add(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 12).rotateX(Math.PI / 2), M.dark, wx, 0.3, wz, yaw); }
    B.add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), M.dark, x, 1.9, z);
    B.add(new THREE.ConeGeometry(1.3, 0.5, 8, 1, true), awn[1], x, 2.75, z);
    B.add(new THREE.BoxGeometry(0.5, 0.18, 0.4), hdr(0xffd060, 1.4), x, 1.2, z);
    const [sx, sz] = at(x, z, yaw, 0, 0.51); sign('HOT BOLTS', '#ffd23f', '#b8433a', sx, 0.75, sz, 1.4, 0.3, yaw, false);
  });
  // a phone booth: solid; its roof holds Kip
  const booth = (x, z, yaw) => put('phone booth', x, z, yaw, 0.55, 0.55, () => {
    B.box(x, 0, z, 1.0, 2.3, 1.0, toon(0xc23b30), { yaw, uv: 1 });
    const [gx, gz] = at(x, z, yaw, 0, 0.51); B.add(new THREE.PlaneGeometry(0.7, 1.4), M.glass, gx, 1.25, gz, yaw);
    B.box(x, 2.3, z, 1.1, 0.1, 1.1, M.dark, { yaw, uv: 1 });
    const [sx, sz] = at(x, z, yaw, 0, 0.52); sign('PHONE', '#c23b30', '#fff3dc', sx, 2.1, sz, 0.8, 0.2, yaw, true);
  });

  // a long two-step granite ledge: both top edges and the low step grind
  const ledge = (x, z, yaw, len) => put('ledge', x, z, yaw, 1.0, len / 2, () => {
    B.box(x, 0, z, 1.2, 0.6, len, M.concreteDark, { yaw, uv: 2 });
    const [lx, lz] = at(x, z, yaw, 0.9, 0); B.box(lx, 0, lz, 0.6, 0.3, len, M.concrete, { yaw, uv: 2 });
    for (const [sx, y] of [[-0.58, 0.62], [0.58, 0.62], [1.18, 0.32]]) { const [a, b] = [at(x, z, yaw, sx, -len / 2 + 0.1), at(x, z, yaw, sx, len / 2 - 0.1)]; cw.addRail([V3(a[0], y, a[1]), V3(b[0], y, b[1])], { name: 'Granite Ledge' }); }
  });
  // ---- the market row, west side of the plaza, facing the fountain
  stall(-55, -1.5, 0, 0, 'FIX-IT STALL');
  stall(-49.5, -1.5, 0, 1, 'BOLTS & BITS');
  stall(-44, -1.5, 0, 2, 'FRESH TAPES');
  // ---- two planters by Moe's corner (a gap between them to ollie)
  planter(-21, -21.2, Math.PI / 2, 6);
  planter(-21, -17.4, Math.PI / 2, 6);
  // ---- south of the fountain: a manual pad, picnic tables, benches
  pad(-12, 22.5, Math.PI / 2, 7);
  picnic(13.5, 25.5, 0); picnic(18, 22.5, 0.2);
  bench(-2.5, 25.8, Math.PI); bench(2.0, 25.8, Math.PI);
  // ---- a long ledge in the open west half
  ledge(-21, 3, 0, 9);
  // ---- the food cart and the phone booth
  foodCart(13.5, 9.6, -Math.PI / 2); // off the way to the skatepark's bank (it used to stand right in front of the deck)
  booth(-33.5, 3.5, Math.PI / 2);
  // ---- benches round the plaza's edge
  bench(-30, -6, Math.PI / 2);
  return { skipped };
}
