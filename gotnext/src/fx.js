// GOT NEXT — 0.39: big plays look big. Rings, flashes and sparks on top of the old ball-coloured bursts: a green lights the rim
// and throws sparks, a dunk sends a shockwave across the floor, a block pops a flash where the ball was, a steal flashes at
// the ball, ankles ring the floor under the man who fell. All pooled per game (MT.fx), stepped with the game.
'use strict';
function fxList() { return MT ? (MT.fx || (MT.fx = [])) : null; }
function fxRing(x, y, z, col, o) {
  const L = fxList(); if (!L) return; o = o || {}; const m = new THREE.Mesh(geo('fxRing', () => new THREE.RingGeometry(0.86, 1, 40)), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o.op || 0.9, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  m.position.set(x, y, z); if (!o.up) m.rotation.x = -Math.PI / 2; else if (o.face !== undefined) m.rotation.y = o.face; scene.add(m); L.push({ m, t: 0, dur: o.dur || 0.5, r0: o.r0 || 0.2, r1: o.r1 || 1.6, op: o.op || 0.9 });
}
function fxFlash(x, y, z, col, size, dur) { const L = fxList(); if (!L || typeof glow !== 'function') return; const s = glow(x, y, z, col, size || 1.4, scene, 0.95); s.material = s.material.clone(); L.push({ s, t: 0, dur: dur || 0.28, sz: size || 1.4 }); }
function fxSpark(x, y, z, col, n, sp) {
  const L = fxList(); if (!L || typeof glow !== 'function') return;
  for (let i = 0; i < (n || 10); i++) { const s = glow(x, y, z, Math.random() < 0.3 ? 0xffffff : col, 0.16, scene, 1); s.material = s.material.clone(); const a = Math.random() * 6.283, e = Math.random() * 1.2 + 0.2, v = (sp || 3) * (0.5 + Math.random() * 0.7); L.push({ s, t: 0, dur: 0.45 + Math.random() * 0.4, v: [Math.cos(a) * Math.cos(e) * v, Math.sin(e) * v + 1, Math.sin(a) * Math.cos(e) * v], spark: true }); }
}
function fxStep(dt) {
  const L = MT && MT.fx; if (!L || !L.length) return;
  for (let i = L.length - 1; i >= 0; i--) { const f = L[i]; f.t += dt; const u = Math.min(1, f.t / f.dur);
    if (f.m) { const r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - u, 2.2)); f.m.scale.setScalar(r); f.m.material.opacity = f.op * (1 - u); }
    else if (f.spark) { f.v[1] -= 7 * dt; f.s.position.x += f.v[0] * dt; f.s.position.y += f.v[1] * dt; f.s.position.z += f.v[2] * dt; f.s.material.opacity = (1 - u) * (0.6 + 0.4 * Math.sin(f.t * 40)); }
    else if (f.s) { f.s.scale.setScalar(f.sz * (1 + u * 0.8)); f.s.material.opacity = 0.95 * (1 - u); }
    if (u >= 1) { const o = f.m || f.s; scene.remove(o); if (o.material) o.material.dispose(); L.splice(i, 1); } }
}
// the moments
function fxGreen() { fxRing(0, HOOP_Y + 0.02, 0, 0x33ff88, { r0: 0.25, r1: 1.3, dur: 0.55 }); fxFlash(0, HOOP_Y, 0, 0x33ff88, 1.6, 0.35); fxSpark(0, HOOP_Y, 0, 0x33ff88, 14, 2.6); }
function fxDunk(p, big) { fxRing(p.x, 0.03, p.z, 0xffc531, { r0: 0.3, r1: big ? 4.2 : 2.8, dur: big ? 0.8 : 0.6 }); fxFlash(0, HOOP_Y, 0, 0xffd27a, big ? 2.6 : 1.8, 0.3); fxSpark(0, HOOP_Y, 0, 0xffc531, big ? 22 : 12, big ? 4 : 3); if (typeof puff === 'function') puff(p.x, p.z, 8, 1.6); }
function fxBlock(x, y, z) { fxFlash(x, y, z, 0x7de3ff, 1.6, 0.25); fxRing(x, y, z, 0x33e0ff, { up: true, face: Math.atan2(-x, -z), r0: 0.15, r1: 1.1, dur: 0.4 }); fxSpark(x, y, z, 0x7de3ff, 10, 3.2); }
function fxSteal(x, y, z) { fxFlash(x, y, z, 0xffffff, 1.1, 0.2); fxRing(x, 0.03, z, 0x7de3ff, { r0: 0.15, r1: 1.2, dur: 0.4 }); }
function fxAnkles(o) { fxRing(o.x, 0.03, o.z, 0xffc531, { r0: 0.2, r1: 1.8, dur: 0.6 }); fxSpark(o.x, 0.4, o.z, 0xffc531, 8, 2); }
