/* DEBRIS: thousands of tumbling chunks for one draw call, and stains where wet ones land. Chunks fall, bounce, slide
   to a stop on the ground and on block tops, then fade. Blasts throw dirt; breakables throw their own chunks; with
   "debris": { "foes": true } a beaten foe pops into cubes of its colours (a toy-like finish, not gore). Wet bursts
   (paint, mud, slime, juice) leave flat splats in a ring buffer.
   Game file: "debris": { "max": 3000, "stains": 1500, "foes": false, "life": 6 }.
   Kit: debrisBurst(x, y, z, n, { color | colors, size, speed, up, wet, from: {x, z} }), debrisCount(), stainCount().
   Things: { "type": "splatter", "at": [x, z], "color": "#c03", "n": 30 } (a burst when placed, e.g. a painted wall). */
GB.module('debris', { needs: ['render', 'level'], uses: ['health', 'enemies', 'levelkit'] }, (gb) => {
  const cfg = Object.assign({ max: 3000, stains: 1500, foes: false, life: 6 }, gb.config.debris || {});
  const { scene } = gb.render, L = gb.level, MAX = cfg.max, SMAX = cfg.stains;
  const box = new T.BoxGeometry(1, 1, 1), mesh = new T.InstancedMesh(box, new T.MeshStandardMaterial({ roughness: 0.8 }), MAX);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.count = 0; mesh.castShadow = true; mesh.frustumCulled = false; mesh.userData.noBatch = true; scene.add(mesh);
  const stainGeo = new T.CircleGeometry(1, 10); stainGeo.rotateX(-Math.PI / 2);
  const stains = new T.InstancedMesh(stainGeo, new T.MeshStandardMaterial({ roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, transparent: true, opacity: 0.9, depthWrite: false }), SMAX);
  stains.count = 0; stains.frustumCulled = false; stains.userData.noBatch = true; scene.add(stains);
  const P = [], col = new T.Color(), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s3 = new T.Vector3();
  let sNext = 0, sCount = 0;
  const groundY = (x, z, y) => L.groundAt(x, z, y + 0.05, 0, 0.3).y;
  function burst(x, y, z, n, o) {
    o = o || {}; const cols = o.colors || [o.color || '#8a7a66'], size = o.size || 0.12, sp = o.speed == null ? 4 : o.speed, up = o.up == null ? 3 : o.up;
    for (let i = 0; i < n; i++) {
      if (P.length >= MAX) P.shift();
      const a = Math.random() * Math.PI * 2, r = Math.random();
      let dx = Math.cos(a), dz = Math.sin(a);
      if (o.from) { const fx = x - o.from.x, fz = z - o.from.z, fl = Math.hypot(fx, fz) || 1; dx = dx * 0.5 + fx / fl; dz = dz * 0.5 + fz / fl; }
      P.push({ x: x + (Math.random() - 0.5) * 0.3, y: y + Math.random() * 0.3, z: z + (Math.random() - 0.5) * 0.3,
        vx: dx * sp * (0.4 + r), vy: up * (0.5 + Math.random()), vz: dz * sp * (0.4 + r), rx: Math.random() * 6, ry: Math.random() * 6, wx: (Math.random() - 0.5) * 14, wz: (Math.random() - 0.5) * 14,
        s: size * (0.5 + Math.random()), c: new T.Color(cols[i % cols.length]), t: 0, rest: false, wet: !!o.wet });
    }
  }
  function stain(x, y, z, r, c) {
    const i = sNext; sNext = (sNext + 1) % SMAX; sCount = Math.min(SMAX, sCount + 1); stains.count = sCount;
    m4.compose(v.set(x, y + 0.012 + (i % 7) * 0.0006, z), q.setFromEuler(e.set(0, Math.random() * 6, 0)), s3.set(r, 1, r * (0.6 + Math.random() * 0.5)));
    stains.setMatrixAt(i, m4); stains.setColorAt(i, c); stains.instanceMatrix.needsUpdate = true; if (stains.instanceColor) stains.instanceColor.needsUpdate = true;
  }
  gb.phase('physics', (dt) => {
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt;
      if (p.t > cfg.life) { P.splice(i, 1); continue; }
      if (p.rest) continue;
      p.vy -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.wx * dt; p.ry += p.wz * dt;
      const g = groundY(p.x, p.z, p.y + 0.4);
      if (p.y - p.s / 2 < g) {
        p.y = g + p.s / 2;
        if (p.wet) { stain(p.x, g, p.z, p.s * (1.5 + Math.random() * 2), p.c); P.splice(i, 1); continue; }
        if (Math.abs(p.vy) < 1.5) { p.rest = true; p.vy = 0; p.rx = Math.round(p.rx / (Math.PI / 2)) * Math.PI / 2; p.ry = Math.round(p.ry / (Math.PI / 2)) * Math.PI / 2; continue; }
        p.vy = -p.vy * 0.35; p.vx *= 0.6; p.vz *= 0.6; p.wx *= 0.5; p.wz *= 0.5;
      }
    }
  });
  gb.phase('render', () => {
    mesh.count = P.length;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], fade = Math.min(1, (cfg.life - p.t) / 1.2), s = p.s * fade;
      m4.compose(v.set(p.x, p.y - (1 - fade) * p.s * 0.5, p.z), q.setFromEuler(e.set(p.rx, p.ry, 0)), s3.set(s, s, s));
      mesh.setMatrixAt(i, m4); mesh.setColorAt(i, p.c);
    }
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  // the world's own bursts
  gb.on('blast', (x, z, r) => { const y = groundY(x, z, 50); burst(x, y + 0.1, z, Math.round(14 + (r || 1.5) * 8), { colors: ['#6b5a45', '#8a7a66', '#4a4038'], speed: 5, up: 6, size: 0.1 }); });
  gb.on('break', (id, mat) => {
    const B = (gb.levelkit && gb.levelkit.LK && gb.levelkit.LK.breaks || []).find((b) => b.id === id);
    if (B) burst(B.x, B.y + B.h / 2, B.z, 16, { colors: mat === 'glass' ? ['#cfe8f2', '#a8d0e0'] : mat === 'wood' ? ['#8a5a32', '#6e4526', '#a0703f'] : ['#9a9893', '#7a7874'], size: mat === 'glass' ? 0.06 : 0.1 });
  });
  const POPPED = new Set();
  gb.phase('pose', () => { for (const c of POPPED) { if (c.off || !c.hp || !c.hp.dead) { POPPED.delete(c); continue; } if (c.rig) c.rig.visible = false; } });
  const lookColors = (c) => { const k = c.look && c.look.colors; const out = k ? Object.values(k).filter((x) => typeof x === 'string' && x[0] === '#') : []; return out.length ? out.slice(0, 4) : ['#c8c0b0', '#8c7d6b', '#555a60']; };
  gb.on('died', (c, from) => {
    if (!cfg.foes || !c || !c.enemy || !c.state) return;
    const p = c.state.pos, f = from && from.state ? from.state.pos : null;
    burst(p.x, p.y + 0.9 * (c.K || 1), p.z, 60, { colors: lookColors(c), size: 0.11 * (c.K || 1), speed: 3.5, up: 4, from: f });
    POPPED.add(c);   // the body is gone, only the cubes are left
  });
  gb.thing('splatter', { label: 'Splatter', place: (s) => { const at = s.at || [0, 0], x = at[0], z = at[at.length - 1], y = at.length > 2 ? at[1] : groundY(x, z, 50) + 1.2; burst(x, y, z, s.n || 30, { color: s.color || '#c0303a', wet: true, speed: s.speed || 3, up: 2, size: s.size || 0.1 }); return { s }; }, remove: () => {} });
  return { burst, stain, kit: { debrisBurst: (x, y, z, n, o) => burst(x, y, z, n || 20, o), debrisCount: () => P.length, stainCount: () => sCount, debrisClear: () => { P.length = 0; sCount = 0; stains.count = 0; } } };
});
