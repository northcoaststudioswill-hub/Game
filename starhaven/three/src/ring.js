'use strict';
// Starhaven (3D): Chapter 2 begins. The Training Ring, behind the Five's house (built far off, at x around RX):
// a ring of raked sand inside a rail fence, stands, straw men, a rack of practice blades, the Dusk House's banners;
// and north of it Garrick's glass pit, slabs of black glass hung over a drop, to be crossed against the clock.
// Garrick spars with her here. He teaches the parry the way she already moves: roll INTO his swing at the last
// moment and it is turned aside, he is thrown off balance, and her next cut is a counter.
// He lives in the actors' wolf list while they spar (kind 'spar', with this module as his rules), so lock-on,
// cuts and the boss bar all find him; out of the spar he is an ordinary NPC.
(function (S) {
  const RX = 1200, B = { x0: -17, x1: 17, z0: -18, z1: 58 };
  const R = S.ring = { RX, bounds: B, built: false, armed: false, parries: 0, counters: 0, phase: 0, PIT: { z0: 18.5, z1: 49 }, fallY: -7 };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  // the glass pit: slabs (local x, z, radius, top), from the start ledge to the bell
  R.SLABS = [[0, 21.5, 1.4, 0.2], [1.8, 25, 1.3, 0.8], [-1.2, 28.6, 1.3, 1.4], [1.4, 32, 1.2, 0.9], [-0.6, 35.6, 1.2, 1.6], [0.6, 42.4, 1.5, 1.2], [-1, 45.8, 1.3, 0.6]];
  R.BELL = { x: 0, z: 52, r: 2.6, top: 0 };   // the far ledge, and the bell to ring
  const inPit = (x, z) => z > R.PIT.z0 && z < R.PIT.z1;
  R.height = function (x, z) {
    if (S.tether && S.tether.active && S.tether.inside(x, z)) return S.tether.Y;   // up on the Five's roof
    const lx = x - RX; if (lx < B.x0 - 3 || lx > B.x1 + 3 || z < B.z0 - 3 || z > B.z1 + 3) return -12;
    if (!inPit(lx, z)) return 0;
    let h = -12; for (const [sx, sz, r, top] of R.SLABS) if (Math.hypot(lx - sx, z - sz) < r && top > h) h = top; return h;
  };
  // in the pit she is on the Climb's rules (jump, jump again, dash): the ground under her is the highest slab top
  // not above her; the slabs' sides are walls when she is below their top
  R.groundAt = function (x, z, y) {
    const lx = x - RX; if (!inPit(lx, z)) return y > -0.6 ? 0 : -Infinity;
    let g = -Infinity; for (const [sx, sz, r, top] of R.SLABS) if (Math.hypot(lx - sx, z - sz) < r && top <= y + 0.45 && top > g) g = top; return g;
  };
  R.pushOut = function (pos) {
    for (const [sx, sz, r, top] of R.SLABS) { if (pos.y > top - 0.3 || pos.y < top - 2.4) continue; const x = RX + sx, dx = pos.x - x, dz = pos.z - sz, d = Math.hypot(dx, dz), m = r + 0.3; if (d < m && d > 1e-4) { pos.x = x + dx / d * m; pos.z = sz + dz / d * m; } }
  };
  R.onFall = function (p) { if (!R.falling) { R.falling = true; S.story.event('pitFall'); } };
  R.blocked = function () { return false; };
  R.clamp = function (x, z) {   // the fence holds her in the ring's yard; the pit has its own rails
    if (S.tether && S.tether.active) return S.tether.clamp(x, z);
    let lx = x - RX; lx = S.clamp(lx, B.x0, B.x1); z = S.clamp(z, B.z0, B.z1);
    if (!R.pitOpen && z > 12.6) z = 12.6;   // the pit's gate stays shut until he opens it
    if (R.gateM) R.gateM.visible = !R.pitOpen;
    if (z > 12 && z < R.PIT.z0 + 0.5 && Math.abs(lx) > 3.2) lx = Math.sign(lx) * 3.2;   // the stair down to the pit's ledge
    if (inPit(lx, z)) lx = S.clamp(lx, -5, 5);
    if (z > R.PIT.z1) lx = S.clamp(lx, -4, 4);
    return [RX + lx, z];
  };

  // ---------------------------------------------------------------- the place
  R.build = function () {
    if (R.built) return; R.built = true; const scene = R.scene = new THREE.Group(); S.gfx.scene.add(scene);
    const put = (o, lx, z, r, y) => { o.position.set(RX + lx, y || 0, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    // the yard: flagstones, and the ring itself of raked sand
    { const g = new THREE.PlaneGeometry(40, 40); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, S.gfx.texMat('#8a8098', 'paving', 10, 10)); m.receiveShadow = true; put(m, 0, -0.5); m.position.y = -0.01; }
    { const g = new THREE.CircleGeometry(11, 48); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, S.gfx.texMat('#d8c09a', 'plaster', 6, 6)); m.receiveShadow = true; put(m, 0, 0, 0, 0.01);
      const rim = M(new THREE.TorusGeometry(11, 0.12, 6, 64), '#8a6a4a', { inkW: 0.6 }); rim.rotation.x = Math.PI / 2; put(rim, 0, 0, 0, 0.05);
      for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, rr = 2.5 + (i % 5) * 1.6, rk = M(new THREE.BoxGeometry(1.4, 0.02, 0.05), '#b89a74', { ink: false }); rk.rotation.y = a + 0.3; put(rk, Math.sin(a) * rr, Math.cos(a) * rr, 0, 0.025); } }   // rake marks
    // the rail fence, with a gap toward the house and one toward the pit
    const wood = S.gfx.texMat('#7a5a3e', 'shingle', 1, 1);
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; if (Math.abs(S.angDiff(a, Math.PI)) < 0.25 || Math.abs(S.angDiff(a, 0)) < 0.22) continue;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.2, 6), wood); post.castShadow = true; S.gfx.ink(post, 0.7); put(post, Math.sin(a) * 12.2, Math.cos(a) * 12.2, 0, 0.6);
      const a2 = (i + 1) / 40 * Math.PI * 2; if (Math.abs(S.angDiff(a2, Math.PI)) < 0.25 || Math.abs(S.angDiff(a2, 0)) < 0.22) continue;
      for (const y of [0.55, 1.0]) { const len = 2 * 12.2 * Math.sin(Math.PI / 40), rl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, len), wood); rl.rotation.y = (a + a2) / 2 + Math.PI / 2; S.gfx.ink(rl, 0.6); put(rl, Math.sin((a + a2) / 2) * 12.2 * Math.cos(Math.PI / 40), Math.cos((a + a2) / 2) * 12.2 * Math.cos(Math.PI / 40), (a + a2) / 2 + Math.PI / 2, y); } }
    // the yard's edge, where she stops: a low stone wall all round (her limit was an invisible box), and a gate across the
    // way to the pit until Garrick opens it
    { const sm = S.gfx.texMat('#6a6078', 'stone', 4, 1);
      for (const [x, z, w, d] of [[0, B.z0 - 0.35, B.x1 - B.x0 + 1.4, 0.5], [B.x0 - 0.35, (B.z0 + 12.6) / 2, 0.5, 12.6 - B.z0 + 0.7], [B.x1 + 0.35, (B.z0 + 12.6) / 2, 0.5, 12.6 - B.z0 + 0.7], [-(3.2 + B.x1) / 2 - 1.6, 12.95, B.x1 - 3.2 + 0.7, 0.5], [(3.2 + B.x1) / 2 + 1.6, 12.95, B.x1 - 3.2 + 0.7, 0.5]]) {
        const wl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, d), sm); wl.castShadow = true; wl.receiveShadow = true; S.gfx.ink(wl, 0.8); put(wl, x, z, 0, 0.45);
        const cap = M(new THREE.BoxGeometry(w + 0.1, 0.1, d + 0.1), '#8a8098', { ink: false }); put(cap, x, z, 0, 0.95); }
      R.gateM = new THREE.Group(); put(R.gateM, 0, 12.95, 0, 0); for (let i = -3; i <= 3; i++) { const bar = M(new THREE.BoxGeometry(0.08, 1.4, 0.08), '#5a4030', { ink: false }); bar.position.set(i * 0.5, 0.7, 0); R.gateM.add(bar); }
      for (const y of [0.35, 1.15]) { const r = M(new THREE.BoxGeometry(3.4, 0.1, 0.1), '#5a4030', { inkW: 0.5 }); r.position.set(0, y, 0); R.gateM.add(r); } }
    // stands along the west side, three steps of benches
    for (let s = 0; s < 3; s++) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5 + s * 0.5, 14), wood); st.castShadow = true; st.receiveShadow = true; S.gfx.ink(st, 0.8); put(st, -13.8 - s * 1.1, -1, 0, (0.5 + s * 0.5) / 2); }
    // straw men on posts, and a rack of practice blades
    const straw = (lx, z, r) => { const g = new THREE.Group(); put(g, lx, z, r);
      const pole = M(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 6), '#5a4030'); pole.position.y = 0.9; g.add(pole);
      const body = M(new THREE.CylinderGeometry(0.28, 0.32, 0.9, 8), '#d8b868', { inkW: 0.8 }); body.position.y = 1.15; g.add(body);
      const head = M(new THREE.SphereGeometry(0.2, 8, 6), '#d8b868', { inkW: 0.8 }); head.position.y = 1.78; g.add(head);
      const arm = M(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), '#5a4030'); arm.rotation.z = Math.PI / 2; arm.position.y = 1.35; g.add(arm);
      for (const y of [0.85, 1.45]) { const band = M(new THREE.TorusGeometry(0.3, 0.025, 4, 12), '#6a4a8a', { ink: false }); band.rotation.x = Math.PI / 2; band.position.y = y; g.add(band); } return g; };
    straw(7.5, -6, 0.6); straw(9, -2.5, 1.2); straw(-7.5, -7, -0.4);
    { const rack = new THREE.Group(); put(rack, 13.6, -7, -Math.PI / 2);
      for (const x of [-0.9, 0.9]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), wood); leg.position.set(x, 0.65, 0); rack.add(leg); }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.1), wood); bar.position.y = 1.2; rack.add(bar);
      for (let i = 0; i < 5; i++) { const bl = M(new THREE.BoxGeometry(0.06, 1.1, 0.03), '#c8a878', { inkW: 0.5 }); bl.position.set(-0.8 + i * 0.4, 0.62, 0.08); bl.rotation.z = 0.08; rack.add(bl); } }
    // ---- used every day: the sand raked in rings each morning and scuffed again by noon, lanterns strung from pole to
    // pole, the stands with cushions left on them, ivy up the house, a balcony where Rowan's letters get read
    { const D = S.decor, rnd = k => S.rnd(k + 1300);
      for (let i = 0; i < 9; i++) { const r0 = 2.2 + i * 1.05, a0 = rnd(i) * 6, ln = 4.2 + rnd(i + 20) * 1.8, m = new THREE.Mesh(new THREE.RingGeometry(r0, r0 + 0.05, 56, 1, a0, ln), new THREE.MeshBasicMaterial({ color: '#7a6248', transparent: true, opacity: 0.32, depthWrite: false })); m.rotation.x = -Math.PI / 2; put(m, 0, 0, 0, 0.024); }
      const sc = []; for (let i = 0; i < 70; i++) { const a = rnd(i + 40) * 6.28, r = 1.5 + rnd(i + 41) * 9.5; sc.push({ x: RX + Math.sin(a) * r, y: 0.02, z: Math.cos(a) * r, ry: rnd(i + 42) * 6, sx: 1 + rnd(i) * 1.5 }); } D.inst(new THREE.BoxGeometry(0.22, 0.012, 0.09), '#b89a72', sc, { ink: false, cast: false });
      const poles = [0.6, 2.0, 3.0, 4.2, 5.5].map(a => [Math.sin(a) * 14, Math.cos(a) * 14]), lan = ['#ff9a7a', '#ffd890', '#a8b8ff', '#ffc070'], pos = lan.map(() => []);
      poles.forEach(([x0, z0], i) => { const [x1, z1] = poles[(i + 1) % 5], pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14, p = V(RX + x0 + (x1 - x0) * u, 5.6 - Math.sin(u * Math.PI) * 1.5, z0 + (z1 - z0) * u); pts.push(p); if (k > 0 && k < 14 && k % 2) pos[(i + k) % 4].push({ x: p.x, y: p.y - 0.24, z: p.z }); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2a2034' }))); });
      pos.forEach((l, i) => D.inst(new THREE.SphereGeometry(0.15, 9, 7), lan[i], l.map(q => Object.assign(q, { sy: 1.25 })), { mat: S.gfx.glow(lan[i]), ink: false, cast: false }));
      for (let i = 0; i < 9; i++) { const s = i % 3, c = M(new THREE.BoxGeometry(0.5, 0.12, 0.5), ['#8a3a4a', '#3a4a8a', '#c89a4a', '#4a7a5a'][i % 4], { inkW: 0.4 }); put(c, -13.8 - s * 1.1, -6.5 + i * 1.35, rnd(i + 5), 0.56 + s * 0.5); }
      { const mg = M(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 8), '#c8b08a', { inkW: 0.3 }); put(mg, -13.7, 1.6, 0, 0.58); const ck = M(new THREE.SphereGeometry(0.2, 8, 6), '#6a5a8a', { inkW: 0.4 }); ck.scale.set(1.5, 0.35, 1.1); put(ck, -14.9, -4.2, 0.4, 1.07); }
      // the house: timbers over the stone, sills with flowers, shutters, ivy, a balcony over the door, chimneys
      for (let i = 0; i < 6; i++) { const t = M(new THREE.BoxGeometry(0.22, 8, 0.12), '#3a2a34', { inkW: 0.4 }); put(t, -8.8 + i * 3.52, -22.93, 0, 4); } for (const y of [3.7, 7.6]) { const t = M(new THREE.BoxGeometry(18, 0.24, 0.14), '#3a2a34', { inkW: 0.4 }); put(t, 0, -22.92, 0, y); }
      const fl = ['#e88aa8', '#f0d890', '#a8b0ff'].map(() => []), lf = []; for (let i = 0; i < 5; i++) for (const y of [2, 5.2]) { const x = -7 + i * 3.5; if (i === 2 && y === 2) continue; const s = M(new THREE.BoxGeometry(1.3, 0.2, 0.34), '#6a4434', { inkW: 0.5 }); put(s, x, -22.76, 0, y - 0.85); for (const sd of [-1, 1]) { const sh = M(new THREE.BoxGeometry(0.42, 1.44, 0.06), '#4a5a8a', { inkW: 0.4 }); put(sh, x + sd * 0.74, -22.86, 0, y); } for (let k = 0; k < 9; k++) { lf.push({ x: RX + x - 0.55 + k * 0.14, y: y - 0.68, z: -22.7 + rnd(k + i) * 0.12, s: 0.8 + rnd(k + 3), ry: k }); if (k % 2) fl[(k + i) % 3].push({ x: RX + x - 0.55 + k * 0.14, y: y - 0.56 + rnd(k) * 0.06, z: -22.62, s: 0.8 + rnd(k + 7) * 0.5 }); } }
      for (let i = 0; i < 190; i++) { const u = rnd(i + 80), h = rnd(i + 81) * (2.4 + 5.2 * Math.pow(1 - u, 1.6)); lf.push({ x: RX + 8.9 - u * 4.6, y: 0.2 + h, z: -22.86 + rnd(i + 82) * 0.1, s: 0.9 + rnd(i + 83) * 0.9, ry: i, rz: rnd(i + 84) * 3 }); }
      D.inst(new THREE.ConeGeometry(0.1, 0.2, 4), '#4a8a5a', lf, { ink: false, cast: false }); fl.forEach((l, i) => D.inst(new THREE.DodecahedronGeometry(0.075, 0), ['#e88aa8', '#f0d890', '#a8b0ff'][i], l, { ink: false, cast: false }));
      { const fb = M(new THREE.BoxGeometry(4.2, 0.22, 1.3), '#5a4a5e', { inkW: 0.6 }); put(fb, 0, -22.4, 0, 3.85); const rl = M(new THREE.BoxGeometry(4.2, 0.1, 0.1), '#8a7a96', { inkW: 0.4 }); put(rl, 0, -21.8, 0, 4.85); for (let k = 0; k <= 10; k++) { const b = M(new THREE.CylinderGeometry(0.035, 0.05, 0.9, 6), '#8a7a96', { ink: false }); put(b, -2 + k * 0.4, -21.8, 0, 4.4); } for (const x of [-1.8, 1.8]) { const c = M(new THREE.BoxGeometry(0.2, 0.7, 0.9), '#5a4a5e', { inkW: 0.4 }); put(c, x, -22.5, 0, 3.45); } }
      for (const x of [-6, 5.4]) { const c = M(new THREE.BoxGeometry(1.0, 3.4, 1.0), '#6a5868', { inkW: 0.7 }); put(c, x, -26, 0, 10.4); const p = M(new THREE.BoxGeometry(1.24, 0.2, 1.24), '#8a7a8a', { ink: false }); put(p, x, -26, 0, 12.1); for (const d of [-0.24, 0.24]) { const q = M(new THREE.CylinderGeometry(0.14, 0.17, 0.5, 8), '#8a5a4a', { ink: false }); put(q, x + d, -26, 0, 12.4); } }
      // beyond the wall, the roofs of the city going down the hill, lit
      { const T = S.town, z1 = R.PIT.z1, pit = (x, z) => Math.abs(x) < 13 && z > 15 && z < z1 + 9, yard = (x, z) => Math.abs(x) < 20.5 && z > -21 && z < 20, ter = (x, z) => Math.abs(x - 14) < 8.5 && Math.abs(z + 26) < 9, house = (x, z) => Math.abs(x) < 13 && z < -18 && z > -34;
        const gy = (X, z) => { const x = X - RX, r = Math.hypot(Math.max(0, Math.abs(x) - 20), z < 0 ? Math.max(0, -z - 30) : Math.max(0, z - 24)); return pit(x, z) ? -14 : yard(x, z) ? -0.5 : -0.12 - Math.min(9, r * 0.16) + (S.noise2(X * 0.05, z * 0.05) - 0.5) * Math.min(1.5, r * 0.1); };
        T.land(RX, 10, gy, 210, 210, { a: '#6a6490', b: '#4e4a74' });
        const keep = (X, z) => { const x = X - RX; return !(Math.abs(x) < 25 && z > -40 && z < 26) && !(Math.abs(x) < 17 && z >= 26 && z < z1 + 14) && Math.hypot(x, z - 10) < 92 && !ter(x, z) && !house(x, z); };
        const hs = T.rows(RX - 84, RX + 84, -72, 92, { y: (x, z) => gy(x, z) - 0.2, keep, step: 10.4, street: 19, seed: 3, s: 0.82, lit: 0.5, far: (x, z) => Math.hypot(x - RX, z - 5) > 56 }); T.houses(hs, { seed: 2 });
        const la = [], tr = []; for (let k = 0; k < 46; k++) { const a = k / 46 * 6.283, r = 27 + (k % 4) * 11, x = RX + Math.sin(a) * r * 1.05, z = 2 + Math.cos(a) * r, lx = x - RX; if (pit(lx, z) || Math.abs(lx) < 21 && z > -22 && z < 21 || ter(lx, z) || house(lx, z) || hs.some(h => Math.hypot(h.x - x, h.z - z) < 5)) continue; (k % 3 ? la : tr).push([x, gy(x, z), z, 0.8 + rnd(k) * 0.5]); } T.lamps(la); T.trees(tr); } }
    // the chalk board of the glass pit's times by the gate; barrels, a water trough, spare shields leaned on a post
    { const g = new THREE.Group(); put(g, 12.8, 2, -Math.PI / 2); const slate = M(new THREE.BoxGeometry(1.4, 1.0, 0.08), '#2a2a34', { inkW: 0.6 }); slate.position.y = 1.5; g.add(slate);
      for (const x of [-0.6, 0.6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), wood); leg.position.set(x, 0.6, 0); g.add(leg); }
      const c = document.createElement('canvas'); c.width = 256; c.height = 180; const cg = c.getContext('2d'); cg.fillStyle = '#2a2a34'; cg.fillRect(0, 0, 256, 180); cg.strokeStyle = '#e8e4f0'; cg.fillStyle = '#e8e4f0'; cg.font = '22px Georgia, serif';
      ['THE GLASS PIT', 'IRIS ... 4 goes', 'GARRICK ... 31.0', 'VESPER ... climbed', 'THANE ... declined'].forEach((t, i) => cg.fillText(t, 16, 32 + i * 32)); cg.beginPath(); cg.arc(214, 104, 14, 0, Math.PI * 2); cg.stroke();
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.9), new THREE.MeshBasicMaterial({ map: tx })); face.position.set(0, 1.5, 0.05); g.add(face); }
    for (const [x, z] of [[-11, -9], [-10.3, -9.4], [11.5, 7]]) { const br = M(new THREE.CylinderGeometry(0.32, 0.36, 0.85, 10), '#6a4a34', { inkW: 0.5 }); put(br, x, z, 0, 0.42); }
    { const tr = M(new THREE.BoxGeometry(1.8, 0.5, 0.6), '#5a4030', { inkW: 0.6 }); put(tr, 11.2, 4.8, 0.3, 0.25); const wa = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.45), S.gfx.glow('#6a8ac8', 0.7)); wa.rotation.x = -Math.PI / 2; put(wa, 11.2, 4.8, 0.3, 0.48); }
    for (let k = 0; k < 3; k++) { const sh = M(new THREE.CylinderGeometry(0.4, 0.4, 0.07, 14), ['#7a3a3a', '#3a4a7a', '#6a6a7a'][k], { inkW: 0.5 }); sh.rotation.set(Math.PI / 2 - 0.25, 0, 0.1 * k); put(sh, -10.5 + k * 0.5, 7.4, 0.42); }
    // the Five's house behind, its lit windows, and the city's towers beyond
    { const h = new THREE.Mesh(new THREE.BoxGeometry(18, 8, 6), S.gfx.texMat('#6a5a7a', 'stone', 4, 2)); h.castShadow = true; S.gfx.ink(h, 1.2); put(h, 0, -26, 0, 4);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(11.5, 4, 4), S.gfx.texMat('#3a2c58', 'shingle', 4, 2)); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.4; S.gfx.ink(roof, 1); put(roof, 0, -26, 0, 10);
      for (let i = 0; i < 5; i++) for (const y of [2, 5.2]) { const wdw = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), S.gfx.glow(i % 2 ? '#ffd27a' : '#ffc060')); put(wdw, -7 + i * 3.5, -22.95, 0, y); }
      const door = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.8), S.gfx.glow('#ffb860')); put(door, 0, -22.94, 0, 1.4); }
    for (const [lx, z, w, h] of [[-26, -40, 5, 26], [-12, -55, 6, 34], [10, -48, 5, 30], [28, -36, 6, 22], [30, 8, 5, 18], [-30, 14, 6, 20], [24, 60, 7, 24], [-24, 64, 6, 28]]) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.55, h, 8), S.gfx.texMat('#3a3458', 'stone', 2, 6)); S.gfx.ink(tw, 1.4); put(tw, lx, z, 0, h / 2);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(w * 0.6, h * 0.25, 8), S.gfx.texMat('#2a2048', 'shingle', 2, 2)); S.gfx.ink(cap, 1.2); put(cap, lx, z, 0, h + h * 0.125);
      for (let k = 0; k < 4; k++) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1), S.gfx.glow('#ffd890')); put(wl, lx, z + w * 0.5 + 0.02, 0, h * (0.3 + k * 0.15)); } }
    // banners of the Dusk House on tall poles round the ring, and lanterns
    const banTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#3a2a78'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#e8c070'; g.fillRect(0, 0, 64, 6); g.fillRect(0, 122, 64, 6);
      g.fillStyle = '#f4ecff'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? 7 : 18 + (i === 0 ? 6 : 0); g.lineTo(32 + Math.sin(a) * rr, 56 - Math.cos(a) * rr); } g.fill();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    for (const a of [0.6, 2.0, 3.0, 4.2, 5.5]) { const x = Math.sin(a) * 14, z = Math.cos(a) * 14;
      const pole = M(new THREE.CylinderGeometry(0.07, 0.08, 6, 6), '#2a2034'); put(pole, x, z, 0, 3);
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6, 1, 6), S.gfx.swayMat ? S.gfx.swayMat('#ffffff', { side: THREE.DoubleSide, amp: 0.1, map: banTex }) : new THREE.MeshBasicMaterial({ map: banTex, side: THREE.DoubleSide })); if (ban.material.map !== banTex && ban.material.uniforms === undefined) ban.material.map = banTex;
      ban.rotation.y = a + Math.PI; put(ban, x - Math.cos(a) * 0.6, z + Math.sin(a) * 0.6, a + Math.PI, 4.4);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), S.gfx.glow('#ffd890')); put(lamp, x, z, 0, 6.2); const gl = S.gfx.glowSprite ? S.gfx.glowSprite('#ffc070', 2.2, 0.55) : null; if (gl) put(gl, x, z, 0, 6.2); }
    { const deco = new THREE.Group(); scene.add(deco); const put = (o, lx, z, r, y) => { o.position.set(RX + lx, y || 0, z); if (r) o.rotation.y = r; deco.add(o); return o; };
    // ---- the yard lived in: the stands, barrels, trough and rack solid; hay stacked in a corner, a straw butt for
    // the bow with arrows in it, braziers either side of the way from the house, a weapons cart, puddles in the
    // flags where the sand gets swept, and moss and weeds along the wall's foot
    { const W = S.world, X = RX;
      W.box(X - 14.9, -1, 1.7, 7.05, 0, 1.5);   // the stands
      for (const [x, z] of [[-11, -9], [-10.3, -9.4], [11.5, 7]]) W.circle(X + x, z, 0.4, 1);
      W.box(X + 11.2, 4.8, 0.95, 0.35, 0.3, 0.6); W.box(X + 13.6, -7, 0.12, 1.05, -Math.PI / 2 + Math.PI / 2, 1.3); W.box(X + 12.8, 2, 0.12, 0.75, 0, 1.6);
      // hay
      for (const [x, z, y, r] of [[-15.2, -15.6, 0.3, 0.1], [-13.9, -15.7, 0.3, -0.05], [-15.1, -14.4, 0.3, 0.2], [-14.6, -15.2, 0.9, 0.5]]) {
        const h = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.8), S.gfx.texMat('#c8a858', 'shingle', 1, 1)); h.castShadow = true; S.gfx.ink(h, 0.6); put(h, x, z, r, y);
        for (const o of [-0.3, 0.3]) { const tw = M(new THREE.BoxGeometry(0.03, 0.62, 0.82), '#6a4a2a', { ink: false }); tw.position.set(o, 0, 0); h.add(tw); } }
      for (let k = 0; k < 14; k++) { const st = M(new THREE.BoxGeometry(0.4, 0.01, 0.03), '#d8b868', { ink: false }); st.rotation.y = S.rnd(k + 40) * 6; put(st, -14.4 + (S.rnd(k + 41) - 0.5) * 3, -14.2 + (S.rnd(k + 42) - 0.5) * 2, 0, 0.012); }
      W.box(X - 14.6, -15.1, 1.3, 1.1, 0, 1.2);
      // the straw butt, on its stand, arrows in it
      { const g = new THREE.Group(); put(g, 14.6, -14.4, -Math.PI * 0.75);
        for (const sd of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.6, 0.1), wood); leg.position.set(sd * 0.55, 0.7, -0.25); leg.rotation.x = -0.25; g.add(leg); }
        const butt = M(new THREE.CylinderGeometry(0.7, 0.7, 0.35, 18), '#d8b868', { inkW: 0.7 }); butt.rotation.x = Math.PI / 2 - 0.2; butt.position.y = 1.15; g.add(butt);
        ['#f4ecff', '#3a2a78', '#c84a4a', '#e8c070'].forEach((c, i) => { const ring = new THREE.Mesh(new THREE.CircleGeometry(0.62 - i * 0.15, 20), new THREE.MeshToonMaterial({ color: c })); ring.position.set(0, 1.15 + 0.035 * Math.sin(0.2) + 0.03, 0.18 + i * 0.002); ring.rotation.x = -0.2; g.add(ring); });
        for (let k = 0; k < 3; k++) { const ar = M(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 4), '#6a4a2a', { ink: false }); ar.rotation.x = Math.PI / 2 - 0.1; ar.position.set(-0.15 + k * 0.16, 1.1 + (k % 2) * 0.18, 0.5); g.add(ar);
          const fl = M(new THREE.BoxGeometry(0.06, 0.01, 0.12), '#e8e4f0', { ink: false }); fl.position.set(-0.15 + k * 0.16, 1.1 + (k % 2) * 0.18 + 0.03, 0.82); g.add(fl); } }
      W.circle(X + 14.6, -14.4, 0.8, 1.8);
      // braziers by the way to the house
      R.braziers = [];
      for (const sd of [-1, 1]) { const x = sd * 2.6, z = -14.2; const bowl = M(new THREE.CylinderGeometry(0.42, 0.22, 0.35, 10), '#3a3040', { inkW: 0.6 }); put(bowl, x, z, 0, 1.05);
        const stand = M(new THREE.CylinderGeometry(0.06, 0.1, 0.9, 6), '#2a2034', { inkW: 0.4 }); put(stand, x, z, 0, 0.45);
        for (let k = 0; k < 3; k++) { const ft = M(new THREE.BoxGeometry(0.06, 0.06, 0.5), '#2a2034', { ink: false }); ft.rotation.y = k * Math.PI * 2 / 3; put(ft, x, z, k * Math.PI * 2 / 3, 0.04); }
        const fl = S.gfx.flame ? S.gfx.flame(0.45, '#ffa040', '#fff0b0') : null; if (fl) { put(fl, x, z, 0, 1.3); R.braziers.push(fl); }
        if (S.gfx.glowSprite) put(S.gfx.glowSprite('#ff9040', 3, 0.5), x, z, 0, 1.5);
        W.circle(X + x, z, 0.45, 1.3); }
      // the weapons cart
      { const g = new THREE.Group(); put(g, -14.4, 10.2, 0.2);
        const bed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 1.2), wood); bed.position.y = 0.7; S.gfx.ink(bed, 0.6); g.add(bed);
        for (const sd of [-1, 1]) { const wh = M(new THREE.TorusGeometry(0.42, 0.07, 6, 14), '#4a3424', { inkW: 0.5 }); wh.position.set(0.3, 0.42, sd * 0.66); g.add(wh);
          for (let k = 0; k < 3; k++) { const sp = M(new THREE.BoxGeometry(0.04, 0.8, 0.04), '#4a3424', { ink: false }); sp.rotation.z = k * Math.PI / 3; sp.position.set(0.3, 0.42, sd * 0.66); g.add(sp); } }
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), wood); shaft.position.set(-1.8, 0.45, 0); shaft.rotation.z = -0.25; g.add(shaft);
        for (let k = 0; k < 6; k++) { const st = M(new THREE.BoxGeometry(0.05, 1.4, 0.05), k % 2 ? '#c8a878' : '#8a6a4a', { ink: false }); st.position.set(-0.8 + k * 0.32, 1.25, -0.2 + (k % 3) * 0.2); st.rotation.z = 0.25 - k * 0.08; g.add(st); }
        const sk = M(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 12), '#3a4a7a', { inkW: 0.4 }); sk.rotation.set(Math.PI / 2 - 0.4, 0, 0); sk.position.set(0.7, 1.15, 0.5); g.add(sk); }
      W.box(X - 14.4, 10.2, 1.2, 0.75, 0.2, 1.4); W.box(X - 15.9, 10.5, 0.8, 0.12, 0.2, 0.6);
      // puddles, moss and weeds
      for (const [x, z, sx, sz] of [[6, -15, 1.6, 0.9], [-7, -16.2, 1.1, 0.7], [15.6, -3, 0.8, 1.4], [-4, 11.6, 1.3, 0.5], [13.8, 11, 0.9, 0.6]]) {
        const pd = new THREE.Mesh(new THREE.CircleGeometry(1, 18), new THREE.MeshBasicMaterial({ color: '#3a3a6a', transparent: true, opacity: 0.55, depthWrite: false })); pd.rotation.x = -Math.PI / 2; pd.scale.set(sx, sz, 1); put(pd, x, z, 0, 0.015);
        const sh = new THREE.Mesh(new THREE.CircleGeometry(0.3, 10), new THREE.MeshBasicMaterial({ color: '#c8c8ff', transparent: true, opacity: 0.25, depthWrite: false })); sh.rotation.x = -Math.PI / 2; put(sh, x + sx * 0.3, z - sz * 0.2, 0, 0.02); }
      for (let k = 0; k < 60; k++) { const side = k % 3, u = S.rnd(k + 70);
        const x = side === 0 ? -17 + u * 34 : side === 1 ? B.x0 + 0.15 : B.x1 - 0.15, z = side === 0 ? B.z0 + 0.15 : -17 + u * 28;
        if (side === 0 && Math.abs(x) < 3.5) continue;
        const tf = M(new THREE.ConeGeometry(0.08 + S.rnd(k + 71) * 0.08, 0.2 + S.rnd(k + 72) * 0.25, 4), S.rnd(k + 73) > 0.5 ? '#3a5a3a' : '#4a6a4a', { ink: false }); put(tf, x, z, 0, 0.1);
        if (k % 4 === 0) { const ms = new THREE.Mesh(new THREE.CircleGeometry(0.4, 8), new THREE.MeshToonMaterial({ color: '#3a4a3a' })); ms.rotation.x = -Math.PI / 2; ms.scale.set(1.4, 0.5, 1); put(ms, x, z, 0, 0.012); } } }
    S.gfx.mergeStatic(deco); }
    // the glass pit: a stair down to the ledge, a dark drop, the slabs, the far ledge with its bell
    { const led = new THREE.Mesh(new THREE.BoxGeometry(7, 0.4, 4), S.gfx.texMat('#5a5070', 'stone', 2, 1)); led.receiveShadow = true; S.gfx.ink(led, 0.8); put(led, 0, 16.6, 0, -0.2);
      const drop = new THREE.Mesh(new THREE.PlaneGeometry(16, R.PIT.z1 - R.PIT.z0 + 2), new THREE.MeshBasicMaterial({ color: '#0a0614' })); drop.rotation.x = -Math.PI / 2; put(drop, 0, (R.PIT.z0 + R.PIT.z1) / 2, 0, -10);
      for (const sd of [-1, 1]) { const wall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 12, R.PIT.z1 - R.PIT.z0 + 4), S.gfx.texMat('#3a3050', 'stone', 2, 6)); S.gfx.ink(wall, 1); put(wall, sd * 6, (R.PIT.z0 + R.PIT.z1) / 2, 0, -4);
        for (let z = R.PIT.z0; z < R.PIT.z1; z += 6) { const lm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), S.gfx.glow('#9ad8ff')); put(lm, sd * 5.6, z, 0, 1.6); } }
      const glassM = S.gfx.mat('#2a2a5a', { emissive: '#3a3a9a', ei: 0.6 });
      R.SLABS.map(([sx, sz, r, top]) => { const g = new THREE.Group(); put(g, sx, sz, 0, top);
        const t = M(new THREE.CylinderGeometry(r, r * 0.92, 0.36, 8), '#2a2a5a', { mat: glassM, inkCol: '#9ad8ff', inkW: 1.3 }); t.position.y = -0.18; t.receiveShadow = true; g.add(t);
        const sh = M(new THREE.ConeGeometry(r * 0.9, 2.4, 8), '#14122e', { mat: S.gfx.mat('#14122e', { flat: true }), inkCol: '#4a4a9a' }); sh.rotation.x = Math.PI; sh.position.y = -1.56; g.add(sh); return g; });
      const far = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 8), S.gfx.texMat('#5a5070', 'stone', 2, 2)); far.receiveShadow = true; S.gfx.ink(far, 0.8); put(far, 0, R.PIT.z1 + 4, 0, -0.2);
      const frame = new THREE.Group(); put(frame, R.BELL.x, R.BELL.z + 1.6);
      for (const x of [-0.8, 0.8]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), wood); leg.position.set(x, 1.3, 0); frame.add(leg); }
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.2), wood); top.position.y = 2.6; frame.add(top);
      R.bell = M(new THREE.CylinderGeometry(0.18, 0.4, 0.55, 12, 1, true), '#e8c070', { inkW: 0.6, side: THREE.DoubleSide }); R.bell.position.y = 2.15; frame.add(R.bell); }
  };

  // ---------------------------------------------------------------- Garrick, sparring
  // circle her; wind up (a glint on the blade); a lunging cut. The last moment of the wind-up and the first of the cut
  // are open to a parry. Parried, he staggers and is open; struck plain, he blocks, unless he is open or it is a counter.
  // who: Garrick (the lessons and the spar), or Vesper after him: quicker, and half his wind-ups are feints (a violet
  // glint, then he pulls back; roll into one and he taps you while you are still rolling); the real ones glint white
  R.spar = function (lvl, who) {
    who = who || 'garrick'; const a = A(), n = a.npcs.find(q => q.id === who); const fig = S.rig.build(who); fig.group.position.copy(n.pos); S.gfx.scene.add(fig.group);
    if (!fig.J.sword) { const sw = M(new THREE.BoxGeometry(0.06, 1.0, 0.025), '#c8a878', { inkW: 0.5 }); sw.position.y = -0.45; const hold = new THREE.Group(); hold.add(sw); fig.J.gripR.add(hold); hold.rotation.x = -Math.PI / 2; fig.J.handR.turn.rotation.y = Math.PI; fig.J.handR.fixed = true;   /* his cuts were drawn with the blade below his fist: the hand is turned to hold it from there, thumb to the guard */ fig.J.sword = hold; }
    n.hidden = true; if (n.fig) n.fig.group.visible = false;
    const ves = who === 'vesper', w = { id: 'w' + a.wolves.length, kind: 'spar', mod: R, fig, g: fig.group, pos: n.pos.clone(), yaw: n.yaw, hp: ves ? 8 : 10, maxHp: ves ? 8 : 10, state: 'circle', t: 0, st: 0, aggro: true, aimY: 1.4, h: 1.9, size: 1.1, boss: lvl >= 2, name: lvl >= 2 ? who.toUpperCase() : null, lvl, swing: 0, who, quick: ves ? 0.72 : 1, feints: ves ? 0.5 : 0 };
    a.wolves.push(w); R.foe = w; if (w.boss) S.ui.boss(w); return w;
  };
  R.endSpar = function () {
    const w = R.foe; if (!w) return; w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); S.fx.unwarn(w); S.ui.boss(null);
    const n = A().npcs.find(q => q.id === (w.who || 'garrick')); n.hidden = false; if (n.fig) n.fig.group.visible = true; n.pos.copy(w.pos); n.yaw = w.yaw; R.foe = null; if (S.cam.lock === w) S.cam.lock = null;
  };
  R.updateFoe = function (w, dt) {
    const p = A().player, an = w.fig.anim; w.t += dt; const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 0.01, face = Math.atan2(dx, dz), el = w.t - w.st;
    const slow = w.lvl === 0 ? 1.7 : w.lvl === 1 ? 1.3 : 1;   // the first lessons, slow and plain; the spar, his real speed
    const wind = 0.85 * slow * (w.quick || 1) * S.diff().windup; let sp = 0; w.parryWin = false; an.mode = 'idle'; an.armed = true;
    if (w.state === 'circle') {   // round her, a little in and out, then in to strike
      w.yaw = S.dampAng(w.yaw, face, 8, dt); const tang = face + Math.PI / 2 * (Math.sin(w.t * 0.7) > 0 ? 1 : -1);
      let mx = Math.sin(tang) * 0.6 + dx / d * (d - 3) * 0.5, mz = Math.cos(tang) * 0.6 + dz / d * (d - 3) * 0.5; const m = Math.hypot(mx, mz) || 1; sp = Math.min(2.6, m * 2.2);
      w.pos.x += mx / m * sp * dt; w.pos.z += mz / m * sp * dt;
      if (el > (w.lvl >= 2 ? 1.1 * (w.quick || 1) : 1.8) + Math.random() * 0.02 && d < 4.2 && !R.hold) { w.state = 'windup'; w.st = w.t; w.isFeint = w.feints && !w.lastFeint && ((w.swing * 7 + 3) % 10) / 10 < w.feints; w.lastFeint = w.isFeint; S.fx.warn(w, wind); S.audio.sfx('draw'); }
    } else if (w.state === 'feintback') {   // the feint: he was never coming; he skips back and comes again, quick
      an.mode = 'idle'; if (el < 0.3) { w.pos.x -= Math.sin(w.yaw) * 4 * dt; w.pos.z -= Math.cos(w.yaw) * 4 * dt; }
      if (el > 0.45) { w.state = 'windup'; w.st = w.t + wind * 0.45; w.isFeint = false; S.fx.warn(w, wind * 0.55); S.audio.sfx('draw'); }
    } else if (w.state === 'windup') {   // the blade comes back, a glint runs along it
      w.yaw = S.dampAng(w.yaw, face, 10, dt); an.mode = 'attack'; an.k = Math.min(0.2, el / wind * 0.2); an.combo = w.swing % 2;
      if (el > wind - 0.3 - Math.min(0.25, Math.max(0, (R.swings || 0) - 3 * (R.parries || 0) - 4) * 0.03) && !w.isFeint) w.parryWin = true;   // the window opens a little wider for every swing she misses (nobody is stuck in the Ring for good)
      if (Math.random() < dt * 12 && w.fig.J.sword) S.fx.mote(V().setFromMatrixPosition(w.fig.J.sword.matrixWorld), w.isFeint ? '#a888ff' : '#ffffff', 0.04, 0.2);
      if (w.isFeint && el > wind * 0.8) { w.state = 'feintback'; w.st = w.t; S.fx.unwarn(w); w.swing++; R.feintCount = (R.feintCount || 0) + 1; if (p.state === 'roll') { const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw); p.inv = 0; A().hurtPlayer(fx, fz); S.story.event('sparFeint'); } }
      else if (el > wind) { w.state = 'strike'; w.st = w.t; w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('swing'); R.swings = (R.swings || 0) + 1; if (R.phase === 1 && !R.parries && R.swings % 7 === 0) S.ui.tip('Watch for the glint on his blade, then {dodge} toward him, not away.', 5000); }
    } else if (w.state === 'strike') {   // the cut, lunging in
      an.mode = 'attack'; an.k = 0.2 + Math.min(0.8, el / 0.4 * 0.8); an.combo = w.swing % 2; if (el < 0.12) w.parryWin = true;
      if (el < 0.22) { w.pos.x += Math.sin(w.yaw) * 7 * dt; w.pos.z += Math.cos(w.yaw) * 7 * dt; }
      if (!w.hitDone && el > 0.14) { w.hitDone = true; const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), front = (dx * fx + dz * fz) / d;
        if (d < 2.1 && front > 0.4 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry') {
          if (w.lvl === 0) { p.pos.x += fx * 0.8; p.pos.z += fz * 0.8; S.cam.shake(0.3); S.audio.sfx('thud'); S.story.event('sparHit'); }   // the first lesson only knocks her back
          else A().hurtPlayer(fx, fz); } }
      if (el > 0.42) { w.state = 'recover'; w.st = w.t; w.swing++; }
    } else if (w.state === 'recover') { an.mode = 'idle'; if (el > 0.55) { w.state = 'circle'; w.st = w.t; } }
    else if (w.state === 'stagger') {   // parried: thrown off balance, open
      an.mode = 'hurt'; an.k = Math.min(1, el / 0.3); w.pos.x += (w.kx || 0) * dt; w.pos.z += (w.kz || 0) * dt; w.kx *= 0.9; w.kz *= 0.9;
      if (el > 1.4) { w.state = 'circle'; w.st = w.t; }
    } else if (w.state === 'yield') { an.mode = 'idle'; an.armed = false; w.yaw = S.dampAng(w.yaw, face, 4, dt); }
    an.speed = sp; w.g.position.copy(w.pos); w.g.position.y = S.world.height(w.pos.x, w.pos.z); w.g.rotation.y = w.yaw;
    w.fig.update(dt, an);
    // keep him inside the ring
    const lx = w.pos.x - RX, lr = Math.hypot(lx, w.pos.z); if (lr > 10.4) { w.pos.x = RX + lx / lr * 10.4; w.pos.z = w.pos.z / lr * 10.4; }
  };
  R.onParry = function (w, p) {
    w.state = 'stagger'; w.st = w.t; S.fx.unwarn(w); const dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1; w.kx = dx / d * 3; w.kz = dz / d * 3;
    R.parries++; S.story.event('parry');
  };
  R.hurt = function (w, dmg, nx, nz, o) {
    o = o || {}; if (w.dead || w.state === 'yield') return false;
    const open = w.state === 'stagger' || w.state === 'recover';
    if (!open && !o.ctr) {   // he blocks a plain cut
      const p = A().player, at = V((w.pos.x + p.pos.x) / 2, 1.2, (w.pos.z + p.pos.z) / 2); S.fx.burst(at, ['#ffffff', '#ffd890'], 12, 4, 0.2, { life: 0.3 }); S.audio.sfx('clang'); S.cam.shake(0.2); A().hitstop = 0.05;
      const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 1; p.pos.x += dx / d * 0.4; p.pos.z += dz / d * 0.4; S.story.event('sparBlock'); return false; }
    if (o.ctr) { R.counters++; S.story.event('counter'); }
    if (w.lvl < 2) { S.fx.flash(w.g, 0.09); S.audio.sfx('thud'); return true; }   // in the lessons he takes it and nods
    w.hp -= dmg; S.fx.flash(w.g, 0.09); S.ui.boss(w); S.audio.sfx('thud');
    if (w.hp <= 0) { w.hp = 0; w.state = 'yield'; w.st = w.t; S.fx.unwarn(w); S.ui.boss(null); S.fx.slow(0.3, 0.6); S.story.event('sparDone'); }
    return true;
  };

  // ---------------------------------------------------------------- the glass pit, against the clock
  R.run = null;
  R.startRun = function () { const p = A().player; R.run = { t: 0, limit: 40 * (S.diff().gap || 1) }; R.falling = false; p.climb = true; p.plat = R; p.air = false; p.vy = 0; p.jumps = 0; };
  R.endRun = function () { const p = A().player; R.run = null; p.climb = false; p.plat = null; p.air = false; p.vy = 0; };
  R.tick = function (dt) {
    if (!R.built) return;
    if (R.bell) R.bell.rotation.z = Math.sin((S.now || 0) * 2) * (R.rung ? 0.3 * Math.max(0, 1 - ((S.now || 0) - R.rung) / 4) : 0.02);
    const run = R.run; if (!run || S.story.busy) return; const p = A().player;
    run.t += dt; const left = Math.max(0, run.limit - run.t), best = S.save.get().pitBest; S.ui.goal('Ring the bell across the glass · ' + left.toFixed(1) + 's' + (best ? ' · best ' + best.toFixed(1) + 's' : ''));
    if (left <= 0) { S.story.event('pitTime'); return; }
    if (!p.air && Math.hypot(p.pos.x - RX - R.BELL.x, p.pos.z - R.BELL.z) < R.BELL.r && p.pos.z > R.PIT.z1) { R.rung = S.now || 0; S.audio.sfx('chime'); const best = S.save.get().pitBest; R.lastTime = run.t; R.newBest = !best || run.t < best; if (R.newBest) S.save.put('pitBest', run.t); S.story.event('pitDone'); }
  };
})(window.SH);
