'use strict';
// Starhaven (3D): the ruin in the Umbra. Every island there is a piece of one place that was broken: floors laid with a
// star and a ring of moons, cracked across; the stumps of a railing; crystal grown down from the undersides. Round the
// Climb the great stair itself still winds up out of the dark, in pieces, too far off to reach. A lamp stands on each
// shard where the light holds, and wakes when she gets there; and a spark of Caelum's light goes ahead of her to the
// next one. Nothing here is ground: it is all scenery on the islands that umbra.js lays out.
(function (S) {
  const R = S.ruin = { lamps: [], wisp: null }, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o), glass = () => S.gfx.mat('#140c24', { emissive: '#1e1038', ei: 0.7, flat: true });
  let floorTex = null;
  function floor() {   // the floor's inlay: a star of eight points in two rings, moons between, tiles, and the cracks
    if (floorTex) return floorTex; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); g.strokeStyle = '#cbb8ff'; g.fillStyle = '#cbb8ff';
    const ring = (r, w, a) => { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.stroke(); };
    ring(238, 5, 0.75); ring(226, 1.5, 0.5); ring(168, 2, 0.5); ring(160, 5, 0.6); ring(62, 3, 0.7);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, r = i % 2 ? 112 : 156, b = 0.2; g.globalAlpha = i % 2 ? 0.28 : 0.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); g.lineTo(Math.sin(a + s * b * 2) * 60, -Math.cos(a + s * b * 2) * 60); g.closePath(); if (s > 0) g.fill(); else { g.lineWidth = 2; g.stroke(); } } }
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * 6.2832, x = Math.sin(a) * 197, y = -Math.cos(a) * 197; g.globalAlpha = 0.65; if (i % 2) { g.beginPath(); g.arc(x, y, 3.5, 0, 6.3); g.fill(); } else { g.lineWidth = 4; g.beginPath(); g.arc(x, y, 12, a - 0.4, a + 3.4); g.stroke(); } }
    g.globalAlpha = 0.3; g.lineWidth = 1.5; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; g.beginPath(); g.moveTo(Math.sin(a) * 168, -Math.cos(a) * 168); g.lineTo(Math.sin(a) * 226, -Math.cos(a) * 226); g.stroke(); }
    g.globalAlpha = 0.9; g.strokeStyle = '#ffffff'; for (const [a0, n] of [[0.6, 9], [2.7, 11], [4.4, 7]]) { let a = a0, r = 244; g.lineWidth = 3; g.beginPath(); g.moveTo(Math.sin(a) * r, -Math.cos(a) * r); for (let k = 0; k < n; k++) { r -= 22; a += (S.rnd(k + a0 * 9) - 0.5) * 0.34; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.stroke(); }
    floorTex = new THREE.CanvasTexture(c); floorTex.colorSpace = THREE.SRGBColorSpace; floorTex.anisotropy = 4; return floorTex;
  }
  let floorMat = null;
  // one island: g is its group, its top at y 0; r its radius. seed varies it; open: how wide to leave the ways on and off (north and south)
  R.island = function (g, r, seed, open) {
    floorMat = floorMat || new THREE.MeshBasicMaterial({ map: floor(), transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending });
    const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 40), floorMat); f.rotation.x = -Math.PI / 2; f.rotation.z = seed * 1.7; f.position.y = 0.014; f.renderOrder = 1; g.add(f);
    const n = Math.max(3, Math.round(r * 2.2)), P = (a, k) => [Math.sin(a) * r * k, Math.cos(a) * r * k];
    for (let i = 0; i < n; i++) {   // the railing, what is left of it: posts, some whole with a ball on top, some snapped off, leaning
      const a = (i + 0.5 + S.rnd(seed + i) * 0.5) / n * 6.2832, off = Math.abs(Math.atan2(Math.sin(a * 2), Math.cos(a * 2))) / 2; if (off < (open == null ? 0.7 : open)) continue;   // clear at the north and the south
      const [x, z] = P(a, 0.9), whole = S.rnd(seed * 3 + i * 7) > 0.55, h = whole ? 0.72 : 0.18 + S.rnd(i + seed) * 0.3, p = M(new THREE.CylinderGeometry(0.05, 0.085, h, 6), '#241640', { mat: glass(), inkCol: '#8a6aff', inkW: 0.7 }); p.position.set(x, h / 2, z); p.rotation.set((S.rnd(i * 5 + seed) - 0.5) * 0.3, 0, (S.rnd(i * 3 + seed) - 0.5) * 0.3); g.add(p);
      if (whole) { const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), S.gfx.glow('#c8b0ff')); b.position.set(x, h + 0.07, z); g.add(b); } }
    for (let i = 0; i < 2 + r; i++) { const a = S.rnd(seed * 7 + i * 3) * 6.2832, [x, z] = P(a, 0.86 + S.rnd(i) * 0.1), s = 0.09 + S.rnd(seed + i * 9) * 0.12, b = M(new THREE.BoxGeometry(s * 1.6, s, s * 1.2), '#241640', { mat: glass(), inkCol: '#6a4ad8', inkW: 0.5 }); b.position.set(x, s * 0.3, z); b.rotation.set(S.rnd(i) * 0.6, a * 3, S.rnd(i * 2) * 0.5); g.add(b); }   // rubble
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + seed, d = r * (0.42 + S.rnd(i + seed * 5) * 0.22), h = r * (0.55 + S.rnd(i * 3 + seed) * 0.8), c = M(new THREE.ConeGeometry(r * 0.26, h, 5), '#0e0818', { mat: glass(), inkCol: '#6a4ad8', inkW: 0.8 }); c.rotation.set(Math.PI + Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14); c.position.set(Math.sin(a) * d, -0.45 - h / 2, Math.cos(a) * d); g.add(c); }   // crystal under it, in a cluster
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + seed * 2, h = r * 0.5, c = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 + r * 0.03, 0), S.gfx.glow('#8a6aff')); c.scale.y = 2.6; c.position.set(Math.sin(a) * r * 0.6, -0.7 - S.rnd(i + seed) * h, Math.cos(a) * r * 0.6); g.add(c); }   // and light caught in it
  };
  // a lamp where the light holds: a crooked post and a star in a ring; dark until she comes
  function lamp(p, a) {
    const g = new THREE.Group(); g.position.set(p.x + Math.sin(a) * p.r * 0.74, p.top, p.z + Math.cos(a) * p.r * 0.74); g.rotation.y = a + Math.PI; S.gfx.scene.add(g);
    const post = M(new THREE.CylinderGeometry(0.045, 0.08, 1.9, 6), '#241640', { mat: glass(), inkCol: '#8a6aff', inkW: 0.8 }); post.position.y = 0.95; g.add(post);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 5, 20), S.gfx.glow('#8a6aff')); ring.position.y = 2.12; g.add(ring);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), new THREE.MeshBasicMaterial({ color: '#3a2a68' })); star.scale.y = 1.6; star.position.y = 2.12; star.userData.noBatch = true; g.add(star);
    const gl = S.gfx.glowSprite('#ffe2a0', 1.7, 0); gl.position.y = 2.12; g.add(gl); const pool = S.decor.pool(Math.min(2.2, p.r * 1.1), '#ffd890', 0); pool.position.set(0, 0.03, Math.min(1.1, p.r * 0.5)); g.add(pool);
    const L = { p, g, star, gl, pool, k: 0, on: false }; g.visible = false; R.lamps.push(L); return L;
  }
  R.light = function (p) { const L = R.lamps.find(q => q.p === p); if (!L || L.on) return; L.on = true; const at = V(L.g.position.x, p.top + 2.1, L.g.position.z); S.fx.burst(at, ['#ffe2a0', '#ffffff', '#c8b0ff'], 16, 2.2, 0.16, { life: 0.8, grav: 1.5 }); S.fx.shockwave(V(p.x, p.top + 0.05, p.z), '#ffe2a0', p.r * 1.5, 0.8); S.audio.sfx('chime'); };
  // round the Climb: the great stair, winding up out of the dark, whole in places, gone in others
  R.build = function (U) {
    const UZ = U.UZ, C = { x: 0.6, z: UZ + 70 }, steps = [], edges = [], posts = [], balls = [], N = 168;
    for (let i = 0; i < N; i++) { const at = i % 34; if (at > 25) continue; const lo = at > 20 || at < 2 ? 1 : 0;   // at the end of each run the steps are slipping away
      const a = i / N * Math.PI * 2 * 1.9 + 0.5, r = 21, y = -20 + i * 0.29 - lo * S.rnd(i) * 1.6, x = C.x + Math.sin(a) * r, z = C.z + Math.cos(a) * r, rx = lo * (S.rnd(i * 3) - 0.5) * 0.7, rz = lo * (S.rnd(i * 7) - 0.5) * 0.7;
      steps.push({ x, y, z, ry: a, rx, rz }); edges.push({ x: x - Math.sin(a) * 2.45, y: y + 0.2, z: z - Math.cos(a) * 2.45, ry: a, rx, rz });
      if (i % 3 === 0 && !lo) { posts.push({ x: x - Math.sin(a) * 2.2, y: y + 0.85, z: z - Math.cos(a) * 2.2, ry: a }); balls.push({ x: x - Math.sin(a) * 2.2, y: y + 1.6, z: z - Math.cos(a) * 2.2 }); } }
    const I = S.decor.inst, parts = R.parts = [];
    parts.push(I(new THREE.BoxGeometry(1.62, 0.34, 5), '#20143c', steps, { emissive: '#22123e', ei: 0.8, flat: true, inkW: 0.8, cast: false }));
    parts.push(I(new THREE.BoxGeometry(1.6, 0.05, 0.06), '#8a6aff', edges, { mat: S.gfx.glow('#9a7aff'), ink: false, cast: false }));
    parts.push(I(new THREE.CylinderGeometry(0.06, 0.09, 1.4, 5), '#20143c', posts, { emissive: '#22123e', ei: 0.8, ink: false, cast: false }));
    parts.push(I(new THREE.OctahedronGeometry(0.13, 0), '#c8b0ff', balls, { mat: S.gfx.glow('#c8b0ff'), ink: false, cast: false }));
    // the pillars that held it, snapped at every height
    const cols = [], caps = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 + 0.3, r = 27 + (i % 3) * 3, h = 16 + S.rnd(i * 5) * 22, y = -30 + S.rnd(i * 3) * 8, x = C.x + Math.sin(a) * r, z = C.z + Math.cos(a) * r, t = (S.rnd(i) - 0.5) * 0.12; cols.push({ x, y: y + h / 2, z, sy: h, rz: t, rx: t }); for (const k of [0.25, 0.5, 0.75]) caps.push({ x, y: y + h * k, z, rz: t, rx: t }); }
    parts.push(I(new THREE.CylinderGeometry(1.15, 1.3, 1, 9), '#1a1032', cols, { emissive: '#1c1038', ei: 0.8, flat: true, inkW: 1.2, cast: false }));
    parts.push(I(new THREE.CylinderGeometry(1.42, 1.42, 0.3, 9), '#8a6aff', caps, { mat: S.gfx.glow('#5a40b8'), ink: false, cast: false }));
    // treads of the stair she is on, small, drifting between one shard and the next, below the way
    const bits = []; for (let i = -1; i < 7; i++) { const A = i < 0 ? { x: 0, z: UZ + 48, r: 3.8, top: 0 } : U.PLATS[i], B = U.PLATS[i + 1], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz), gap = d - A.r - B.r, n = Math.max(2, Math.round(gap / 0.9)); for (let k = 0; k < n; k++) { const u = (A.r + gap * (k + 0.5) / n) / d, s = (k + i) % 2 ? 1 : -1; bits.push({ x: A.x + dx * u + s * (dz / d) * 0.75, y: S.lerp(A.top, B.top, u) - 1.1 - S.rnd(i * 7 + k) * 0.5, z: A.z + dz * u - s * (dx / d) * 0.75, ry: Math.atan2(dx, dz) + (S.rnd(k + i) - 0.5), rx: (S.rnd(k * 3 + i) - 0.5) * 0.8, rz: (S.rnd(k * 5 + i) - 0.5) * 0.8, s: 0.6 + S.rnd(i + k * 9) * 0.5 }); } }
    parts.push(I(new THREE.BoxGeometry(0.62, 0.12, 0.3), '#241640', bits, { emissive: '#3a2070', ei: 0.8, flat: true, inkW: 0.5, cast: false }));
    lamp(U.PLATS[2], 2.2); lamp(U.PLATS[4], -2.2); lamp(U.CELLS, 0.9);
    const w = R.wisp = new THREE.Group(); w.userData.dyn = true; w.add(S.gfx.glowSprite('#ffffff', 0.5, 1)); w.add(S.gfx.glowSprite('#b89aff', 1.7, 0.7)); w.visible = false; S.gfx.scene.add(w);
    R.show(false);
  };
  R.show = function (on) { for (const m of R.parts || []) m.visible = on; for (const L of R.lamps) L.g.visible = on; };
  let moteT = 0;
  R.tick = function (dt, t) {
    const U = S.umbra, p = S.actors.player; if (!R.parts || !p) return;
    for (const L of R.lamps) { L.k = S.damp(L.k, L.on ? 1 : 0, 4, dt); L.star.rotation.y += dt * (0.4 + L.k); L.star.material.color.set('#3a2a68').lerp(_gold, L.k); L.gl.material.opacity = L.k * (0.75 + Math.sin(t * 3.1 + L.p.z) * 0.1); L.pool.material.opacity = L.k * 0.3; }
    // his light, ahead of her: it waits over the next shard, and goes on when she lands there
    const w = R.wisp, on = p.climb && !p.plat && p.pos.y > -4 && S.world.inUmbra(p.pos.z) && !(U.dark && U.dark.on); if (!on) { w.visible = false; return; }
    const nx = U.PLATS.slice(0, 8).find(q => q.z > p.pos.z + 1.2 && !q.gone) || U.SUMMIT, tx = nx.x + Math.sin(t * 1.3) * 0.5, tz = nx.z + Math.cos(t * 1.7) * 0.5, ty = nx.top + 1.55 + Math.sin(t * 2.3) * 0.22;
    if (!w.visible) { w.visible = true; w.position.set(p.pos.x, p.pos.y + 1.4, p.pos.z); } w.position.x = S.damp(w.position.x, tx, 2.6, dt); w.position.y = S.damp(w.position.y, ty, 2.6, dt); w.position.z = S.damp(w.position.z, tz, 2.6, dt);
    moteT -= dt; if (moteT < 0) { moteT = 0.07; S.fx.mote(w.position.clone(), '#b89aff', 0.16, 0.7); }
  };
  const _gold = new THREE.Color('#fff0c0');
})(window.SH);
