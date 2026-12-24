// Things to climb on, put up in the plaza for a test and taken away again (eval in the page). For tools/flow.cjs and tools/climb.cjs ("init").
//   __gym.box(x, z, hw, hd, h, yaw)   a house of nothing, h high       .bar(ax, az, bx, bz, y)    .pole(x, z, y1)
//   __gym.cloth(x, z, hw, hd, y, up)  .beam(ax, az, bx, bz, y, w)       .stop(x, z, y, hx, hz, T)  something stopped, that falls T seconds after it is stood on
//   __gym.empty()                     nobody about, no stalls' cloth    .clear()                   all of it away
(() => {
  const G = __api.G, T = __api.THREE, W = G.world, F = W.field, R = W.routes, keep = { high: null }, V = (x, y, z) => new T.Vector3(x, y, z); let put = [];
  const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.8 }), mesh = (g, c, at, yaw = 0) => { const m = new T.Mesh(g, mat(c)); m.position.copy(at); m.rotation.y = yaw; m.castShadow = m.receiveShadow = true; G.scene.add(m); m.updateMatrixWorld(true); put.push(() => G.scene.remove(m)); return m; };
  const back = (list, q) => put.push(() => { const i = list.indexOf(q); if (i >= 0) list.splice(i, 1); });
  window.__gym = {
    empty() { for (const c of G.citizens) { c.busy = true; c.update = () => {}; c.body.setVisible(false); c.state = 'inside'; c.awake = false; c.body.pos.set(900, 0, 900); } },
    clear() { for (const f of put.reverse()) f(); put = []; if (keep.high) { F.high.set(keep.high); F.low.set(keep.low); F.in.set(keep.in); } },
    box(x, z, hw, hd, h, yaw = 0, c = '#a98f73') {
      if (!keep.high) { keep.high = F.high.slice(); keep.low = F.low.slice(); keep.in = F.in.slice(); } const s = { x: x + Math.sin(yaw) * hd, z: z + Math.cos(yaw) * hd, c: Math.cos(yaw), s: Math.sin(yaw), hw, depth: hd * 2, h };
      F._box(s, (i) => { F.high[i] = Math.max(h, F.in[i] ? F.high[i] : 0); F.in[i] = 1; }); W.solids.push(s); back(W.solids, s); mesh(new T.BoxGeometry(hw * 2, h, hd * 2), c, V(x, h / 2, z), yaw); return s;
    },
    bar(ax, az, bx, bz, y) { const q = { a: V(ax, y, az), b: V(bx, y, bz), kind: 'rail' }; R.bars.push(q); back(R.bars, q); const m = mesh(new T.CylinderGeometry(0.032, 0.032, q.a.distanceTo(q.b) + 0.2, 8), '#b98f5e', V((ax + bx) / 2, y, (az + bz) / 2)); m.quaternion.setFromUnitVectors(V(0, 1, 0), q.b.clone().sub(q.a).normalize()); m.updateMatrixWorld(true); return q; },
    pole(x, z, y1) { const q = { x, z, y0: 0, y1, r: 0.055 }; R.poles.push(q); back(R.poles, q); mesh(new T.CylinderGeometry(0.055, 0.055, y1, 10), '#957242', V(x, y1 / 2, z)); return q; },
    cloth(x, z, hw, hd, y, up = 1.9, yaw = 0) { const q = { x, z, hw, hd, yaw, y, up }; R.bounces.push(q); back(R.bounces, q); mesh(new T.BoxGeometry(hw * 2, 0.02, hd * 2), '#c0553c', V(x, y, z), yaw); return q; },
    beam(ax, az, bx, bz, y, w = 0.3) { const q = { a: V(ax, y, az), b: V(bx, y, bz), w, kind: 'beam' }; R.spans.push(q); R.beams.push(q); back(R.spans, q); back(R.beams, q); if (!keep.high) { keep.high = F.high.slice(); keep.low = F.low.slice(); keep.in = F.in.slice(); }
      const L = q.a.distanceTo(q.b), yaw = Math.atan2(bx - ax, bz - az); F._box({ x: bx, z: bz, c: Math.cos(yaw), s: Math.sin(yaw), hw: Math.max(0.19, w / 2), depth: L }, (i) => { F.high[i] = Math.max(F.high[i], y); }); mesh(new T.BoxGeometry(w, 0.2, L), '#8a6a48', V((ax + bx) / 2, y - 0.1, (az + bz) / 2), yaw); return q; },
    stop(x, z, y, hx = 0.35, hz = 0.35, T1 = 1.5) { let t = 0, on = true; const m = mesh(new T.BoxGeometry(hx * 2, 0.1, hz * 2), '#9aa0a3', V(x, y - 0.05, z)), q = { id: 'gym', pos: m.position, half: { x: hx, y: 0.05, z: hz }, taken: () => on, wake: () => { if (!t) t = G.time0 = performance.now(); } }; q.tick = () => { if (t && performance.now() - t > T1 * 1000) { on = false; m.position.y -= 0.1; m.updateMatrixWorld(true); } }; R.stopped.push(q); back(R.stopped, q); return q; },
  };
})();
