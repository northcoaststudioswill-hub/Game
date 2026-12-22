'use strict';
// Starhaven (3D): what hangs in the air of each place, round wherever the camera is. A soft point cloud that wraps
// round the camera as it moves: gold dust in the Ring's morning, slow dust turning in the Library's light, embers up
// off the wall's braziers, fireflies in the city at night, petals in the Dawnhold's gardens, the hearth's sparks in the
// Five's house. Few and faint (it is air, not weather), and fewer on the lower graphics levels.
(function (S) {
  const Air = S.air = {};
  const PROFILES = {
    ring:      { n: 70, col: '#ffe2a0', size: 0.06, op: 0.55, vy: 0.04, drift: 0.25, r: 11 },
    library:   { n: 90, col: '#fff0d0', size: 0.05, op: 0.45, vy: -0.015, drift: 0.12, r: 9 },
    wall:      { n: 50, col: '#ffb060', size: 0.07, op: 0.7, vy: 0.6, drift: 0.4, r: 12, glow: true },
    house:     { n: 30, col: '#ffc070', size: 0.05, op: 0.55, vy: 0.25, drift: 0.2, r: 6, glow: true },
    dawnhold:  { n: 60, col: '#ffc8d8', size: 0.09, op: 0.7, vy: -0.35, drift: 0.6, r: 14 },
    starNight: { n: 40, col: '#d8ff9a', size: 0.07, op: 0.8, vy: 0.02, drift: 0.5, r: 12, glow: true, blink: true },
    starDay:   { n: 50, col: '#fff4dc', size: 0.05, op: 0.4, vy: 0.03, drift: 0.2, r: 12 },
    umbra:     { n: 60, col: '#b8a0ff', size: 0.06, op: 0.6, vy: 0.22, drift: 0.25, r: 12, glow: true, blink: true },
    roofs:     { n: 30, col: '#c8c0ff', size: 0.05, op: 0.4, vy: 0.0, drift: 0.3, r: 14, blink: true } };
  let pts = null, cur = null, prof = null, seeds = null;
  function make(p) {
    if (pts) { S.gfx.scene.remove(pts); pts.geometry.dispose(); pts = null; }
    if (!p) return; const n = Math.round(p.n * [0, 0.4, 0.7, 1, 1][S.gfx.tier || 0]); if (!n) return;
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3); seeds = new Float32Array(n * 4);
    const c = S.gfx.camera.position;
    for (let i = 0; i < n; i++) { pos[i * 3] = c.x + (Math.random() * 2 - 1) * p.r; pos[i * 3 + 1] = c.y + (Math.random() * 2 - 1) * p.r * 0.5; pos[i * 3 + 2] = c.z + (Math.random() * 2 - 1) * p.r; seeds[i * 4] = Math.random() * 6.28; seeds[i * 4 + 1] = Math.random() * 6.28; seeds[i * 4 + 2] = 0.6 + Math.random() * 0.8; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color: p.col, size: p.size, transparent: true, opacity: p.op, depthWrite: false, sizeAttenuation: true, blending: p.glow ? THREE.AdditiveBlending : THREE.NormalBlending, fog: true });
    if (S.gfx.glowTexture) m.map = S.gfx.glowTexture();
    pts = new THREE.Points(g, m); pts.frustumCulled = false; S.gfx.scene.add(pts);
  }
  // which air for where she is, and the hour it is
  function pick() {
    const p = S.actors.player; if (!p) return null; const ar = S.world.areaAt(p.pos.x, p.pos.z), id = ar && ar.id, h = S.story.hourNow;
    if (id === 'starhaven') return S.story.step === 'hub' ? (h === 'starhaven' || h === 'night' ? 'starNight' : 'starDay') : null;
    return PROFILES[id] ? id : null;
  }
  Air.tick = function (dt) {
    const want = pick(); if (want !== cur) { cur = want; prof = PROFILES[want] || null; make(prof); }
    if (!pts || !prof) return; const a = pts.geometry.attributes.position.array, c = S.gfx.camera.position, t = S.now || 0, r = prof.r, n = a.length / 3;
    for (let i = 0; i < n; i++) { const k = i * 3, s0 = seeds[i * 4], s1 = seeds[i * 4 + 1], sp = seeds[i * 4 + 2];
      a[k] += Math.sin(t * 0.4 * sp + s0) * prof.drift * dt; a[k + 1] += prof.vy * sp * dt + Math.sin(t * 0.7 + s1) * 0.05 * dt; a[k + 2] += Math.cos(t * 0.35 * sp + s1) * prof.drift * dt;
      // wrap round the camera: what drifts out of the box comes back in on the far side
      for (const [o, rr] of [[0, r], [1, r * 0.5], [2, r]]) { const cc = o === 0 ? c.x : o === 1 ? c.y : c.z, d = a[k + o] - cc; if (d > rr) a[k + o] -= rr * 2; else if (d < -rr) a[k + o] += rr * 2; } }
    pts.geometry.attributes.position.needsUpdate = true;
    if (prof.blink) pts.material.opacity = prof.op * (0.6 + 0.4 * Math.sin(t * 1.3));
  };
})(window.SH);
