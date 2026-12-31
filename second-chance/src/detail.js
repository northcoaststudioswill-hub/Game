'use strict';
/* SECOND CHANCE - detail: what people have left on the walls and the floors. Each area is dressed once more after it is
   built, into the same batch, so it costs next to nothing to draw: pipes and drains, doorways, lit windows with somebody
   in them, bills, lamps with their light on the brick, planting on the Rise, panelling in the house, tablets and glass in
   the chapel. What moves is here too: laundry, hanging hooks and signs, steam, smoke, drips, moths and dust.
   Nearly all of it is on a wall or against one. Anything a man could walk into has a solid; nothing blocks the camera. */
(function () {
  const W = SC.world, G = SC.gfx, PI = Math.PI, v3 = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b) => a + Math.random() * (b - a);
  const IRON = 0x1f2228, INK = 0x101114, SOOT = 0x15161a, OAK = 0x3a2a1c, PALE = 0xd8d2c0, WARM = 0xffd59a;
  let K, Q, P, A;   // the kit, the glow quads, the bills and the candle flames of the area being dressed

  /* ---------- quads drawn together: light on a wall or a floor (additive), and paper pasted on one ---------- */
  const quads = () => ({ pos: [], nor: [], uv: [], col: [], idx: [] });
  const _c = new THREE.Color();
  function quad(q, c, u, v, n, w, h, color, k, uv) {   // centre, two unit axes, the normal, size, colour x strength, [u0, v0, u1, v1]
    const b = q.pos.length / 3, t = uv || [0, 0, 1, 1]; _c.set(color);
    [[-1, -1, t[0], t[1]], [1, -1, t[2], t[1]], [1, 1, t[2], t[3]], [-1, 1, t[0], t[3]]].forEach(s => {
      for (let i = 0; i < 3; i++) q.pos.push(c[i] + u[i] * s[0] * w / 2 + v[i] * s[1] * h / 2);
      q.nor.push(n[0], n[1], n[2]); q.uv.push(s[2], s[3]); q.col.push(_c.r * k, _c.g * k, _c.b * k); });
    q.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  function quadMesh(q, mat, order) {
    if (!q.pos.length) return; const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(q.col, 3)); g.setIndex(q.idx);
    const m = new THREE.Mesh(g, mat); if (order) m.renderOrder = order; G.scene.add(m); return m;
  }
  /* light on a surface, with no edge to it: the named glow is a disc, made for sprites */
  let softTex = null; const soft = () => softTex || (softTex = (() => { const t = G.canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 10; i++) { const u = i / 10; r.addColorStop(u, 'rgba(255,255,255,' + (Math.exp(-4.2 * u * u) * (1 - u * u)).toFixed(3) + ')'); } g.fillStyle = r; g.fillRect(0, 0, 128, 128); }); t.userData.keep = true; return t; })());
  const pool = (x, y, z, r, color, k) => quad(Q, [x, y + 0.03, z], [1, 0, 0], [0, 0, -1], [0, 1, 0], r * 2, r * 2, color, k || 0.12);

  /* ---------- a wall to hang things on ----------
     f: the way it faces ('n' is -z, 's' is +z, 'e' is +x, 'w' is -x); p: where its face is; y: the floor in front of it.
     put(mat, along, up, w, h, deep, colour, { r: turned on the wall, off: how far out it starts }) */
  function wall(f, p, y) {
    y = y || 0; const ns = f === 'n' || f === 's', s = f === 's' || f === 'e' ? 1 : -1;
    const N = ns ? [0, 0, s] : [s, 0, 0], U = ns ? [s, 0, 0] : [0, 0, -s];
    const at = (a, up, out) => ns ? [a, y + up, p + s * out] : [p + s * out, y + up, a];
    const put = (mat, a, up, w, h, d, col, o) => { o = o || {}; const c = at(a, up, (o.off === undefined ? 0.012 : o.off) + d / 2);
      if (ns) K.D(mat, c[0], c[1], c[2], w, h, d, col, { outline: 0, rz: o.r || 0 }); else K.D(mat, c[0], c[1], c[2], d, h, w, col, { outline: 0, rx: -(o.r || 0) }); };
    const w = { f, p, y, s, ns, at, put, yaw: f === 's' ? 0 : f === 'n' ? PI : f === 'e' ? PI / 2 : -PI / 2 };
    w.wash = (a, up, ww, h, color, k) => quad(Q, at(a, up, 0.05), U, [0, 1, 0], N, ww, h, color, k || 0.3);
    w.bill = (a, up, n, sc, r) => { sc = sc || 1; r = r || 0; const c = Math.cos(r), sn = Math.sin(r), u = [U[0] * c, sn, U[2] * c], v = [-U[0] * sn, c, -U[2] * sn], i = n % 8, x = (i % 4) / 4, yy = i < 4 ? 0.5 : 0;
      quad(P, at(a, up, 0.03), u, v, N, 0.62 * sc, 0.86 * sc, 0xffffff, 1, [x + 0.004, yy + 0.006, x + 0.246, yy + 0.494]); };
    w.solid = (a0, a1, d, y1) => ns ? K.solid(a0, Math.min(p, p + s * d), a1, Math.max(p, p + s * d), y, y + y1, { cam: false }) : K.solid(Math.min(p, p + s * d), a0, Math.max(p, p + s * d), a1, y, y + y1, { cam: false });
    return w;
  }
  /* a down-pipe with its brackets and a shoe at the foot */
  function pipe(w, a, y0, y1, col) { w.put('metal', a, (y0 + y1) / 2, 0.12, y1 - y0, 0.12, col || 0x2a2d33); for (let y = y0 + 0.5; y < y1; y += 1.6) w.put('metal', a, y, 0.24, 0.07, 0.15, SOOT); w.put('metal', a, y0 + 0.08, 0.2, 0.16, 0.24, SOOT); }
  function run(w, a0, a1, y, col, d) { w.put('metal', (a0 + a1) / 2, y, a1 - a0, d || 0.1, d || 0.1, col || 0x2a2d33, { off: 0.06 }); for (let a = a0 + 0.6; a < a1; a += 2.4) w.put('metal', a, y, 0.08, 0.2, 0.18, SOOT); }
  /* a window: frame, sill, glazing bars; lit ones have a curtain, and may have somebody behind it */
  function win(w, a, y, ww, h, lit, who) {
    w.put('flat', a, y, ww + 0.24, h + 0.24, 0.05, 0x24262b); w.put('flat', a, y - h / 2 - 0.16, ww + 0.44, 0.1, 0.2, 0x4a4844);
    w.put(lit ? 'glow' : 'flat', a, y, ww, h, 0.03, lit || 0x12151c, { off: 0.055 });
    if (lit) { w.put('flat', a - ww * 0.36, y, ww * 0.26, h, 0.02, 0x4a3428, { off: 0.088 }); w.wash(a, y, ww * 3.4, h * 2.8, lit, 0.2); }
    w.put('flat', a, y, 0.05, h, 0.03, INK, { off: 0.1 }); w.put('flat', a, y + h * 0.12, ww, 0.05, 0.03, INK, { off: 0.1 });
    if (lit && who) somebody(w, a, y, ww, h);
  }
  /* a front door, shut: panels, a knob, a light over it if anybody is in, a step */
  function doorway(w, a, h, col, lit) {
    w.put('flat', a, h / 2 + 0.08, 1.24, h + 0.16, 0.06, 0x24262b); w.put('wood', a, h / 2, 0.98, h, 0.05, col || 0x2a1c14, { off: 0.07 });
    [0.3, 0.72].forEach(k => [-0.22, 0.22].forEach(o => w.put('flat', a + o, h * k, 0.3, h * 0.3, 0.02, SOOT, { off: 0.115 }))); w.put('metal', a + 0.38, h * 0.48, 0.07, 0.07, 0.07, 0x8a7a4a, { off: 0.12 });
    w.put(lit ? 'glow' : 'flat', a, h + 0.32, 0.98, 0.3, 0.04, lit || 0x12151c, { off: 0.03 }); if (lit) w.wash(a, h + 0.3, 2.6, 1.6, lit, 0.2);
  }
  /* a shop shut for the night: a slatted shutter, a rail, a padlock */
  function shutter(w, a, ww, h, col) { w.put('flat', a, h / 2 + 0.05, ww + 0.26, h + 0.2, 0.05, SOOT); for (let y = 0.12; y < h; y += 0.2) w.put('metal', a, y, ww, 0.15, 0.05, col || 0x34383c, { off: 0.06 });
    w.put('metal', a, h + 0.14, ww + 0.3, 0.3, 0.26, 0x24262b); w.put('metal', a, 0.16, 0.12, 0.16, 0.08, 0x8a7a4a, { off: 0.12 }); }
  /* a lamp on a bracket, with its light on the wall behind it; real: it lights Dez too */
  function sconce(w, a, y, color, k, real) {
    w.put('metal', a, y + 0.22, 0.05, 0.05, 0.3, IRON); w.put('flat', a, y + 0.2, 0.26, 0.05, 0.26, IRON, { off: 0.18 }); w.put('glow', a, y, 0.16, 0.24, 0.16, color, { off: 0.23 });
    w.wash(a, y - 0.5, 4.6, 5.4, color, (k || 0.34) * 0.9); const c = w.at(a, 0, 0.9); pool(c[0], c[1], c[2], 1.7, color, (k || 0.34) * 0.4);
    if (real !== 0) { const l = w.at(a, y, 0.6); G.addLamp(l[0], l[1], l[2], color, real || 0.7, 6.5); }
  }
  function vent(w, a, y, steam) { w.put('metal', a, y, 0.7, 0.5, 0.1, 0x3a3e44); for (let i = -2; i <= 2; i++) w.put('flat', a, y + i * 0.09, 0.6, 0.03, 0.04, INK, { off: 0.1 }); if (steam) { const c = w.at(a, y, 0.25); puffs(c[0], c[1], c[2], w); } }
  function meter(w, a, y) { w.put('metal', a, y, 0.4, 0.55, 0.16, 0x4a4e54); w.put('glow', a, y + 0.1, 0.18, 0.12, 0.02, 0x8a8a78, { off: 0.18 }); w.put('metal', a, y + 1.2, 0.05, 1.9, 0.05, 0x2a2d33); }
  /* paper pasted one over another */
  function bills(w, a, y, n, seed) { const r = SC.seeded(seed); for (let i = 0; i < n; i++) w.bill(a + (i - (n - 1) / 2) * 0.7 + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.3, Math.floor(r() * 8), 0.85 + r() * 0.3, (r() - 0.5) * 0.12); }
  /* an old advertisement painted on the brick, nearly gone */
  function painted(w, a, y, ww, h, lines, color, op) {
    const t = G.canvasTex(512, Math.round(512 * h / ww), (g, cw, ch) => { g.clearRect(0, 0, cw, ch); g.fillStyle = color || '#cfc6ae'; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length;
      lines.forEach((s, i) => { let fs = ch / n * 0.78; g.font = '700 ' + fs + 'px Georgia, "Times New Roman", serif'; const m = g.measureText(s).width; if (m > cw * 0.94) { fs *= cw * 0.94 / m; g.font = '700 ' + fs + 'px Georgia, "Times New Roman", serif'; } g.fillText(s, cw / 2, ch * (i + 0.5) / n); });
      g.globalCompositeOperation = 'destination-out'; const r = SC.seeded(lines[0].length * 31 + n); for (let i = 0; i < 260; i++) { g.globalAlpha = 0.25 + r() * 0.6; g.fillRect(r() * cw, r() * ch, 2 + r() * 26, 1 + r() * 5); } g.globalAlpha = 1; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, h), G.toon({ map: t, transparent: true, opacity: op || 0.6, depthWrite: false })), c = w.at(a, y, 0.045); m.position.set(c[0], c[1], c[2]); m.rotation.y = w.yaw; G.scene.add(m);
  }
  const bin = (x, z, y) => { y = y || 0; K.cyl('metal', x, y + 0.4, z, 0.27, 0.23, 0.8, 0x4a4e54, { seg: 10, outline: 0.02 }); K.cyl('metal', x + 0.02, y + 0.84, z, 0.3, 0.3, 0.07, 0x3a3e44, { seg: 10, outline: 0.02, rz: 0.05 }); K.solid(x - 0.26, z - 0.26, x + 0.26, z + 0.26, y, y + 0.85, { cam: false }); };
  const sacks = (x, z, n, col) => { for (let i = 0; i < n; i++) K.cyl('flat', x + (i % 3) * 0.42 - 0.4, 0.2 + (i > 2 ? 0.34 : 0), z + (i % 2) * 0.1, 0.17, 0.25, 0.42, col || 0x6a5c44, { seg: 7, outline: 0.015, rz: (i % 2 - 0.5) * 0.3 }); };
  function manhole(x, z, y) { y = y || 0; K.cyl('metal', x, y + 0.012, z, 0.42, 0.42, 0.02, 0x23262b, { seg: 16, outline: 0 }); K.cyl('flat', x, y + 0.02, z, 0.34, 0.34, 0.015, 0x33373d, { seg: 16, outline: 0 }); [-0.16, 0, 0.16].forEach(o => K.D('flat', x + o, y + 0.03, z, 0.03, 0.01, 0.5, INK, { outline: 0 })); }
  function drain(x, z, alongZ, y) { y = y || 0; K.D('flat', x, y + 0.01, z, alongZ ? 0.4 : 0.9, 0.02, alongZ ? 0.9 : 0.4, INK, { outline: 0 }); for (let i = -3; i <= 3; i++) K.D('metal', x + (alongZ ? 0 : i * 0.12), y + 0.022, z + (alongZ ? i * 0.12 : 0), alongZ ? 0.38 : 0.04, 0.012, alongZ ? 0.04 : 0.38, 0x3a3e44, { outline: 0 }); }
  function litter(list, y) { const r = SC.seeded(Math.round(list[0][0] * 17 + 900)); list.forEach(p => { for (let i = 0; i < 5; i++) K.D('flat', p[0] + (r() - 0.5) * 1.5, (y || 0) + 0.014 + i * 0.001, p[1] + (r() - 0.5) * 1.1, 0.12 + r() * 0.2, 0.008, 0.08 + r() * 0.16, [0x8a8474, 0x5a564c, 0x6a5a40, 0x9a9484][i % 4], { outline: 0, ry: r() * 3 }); }); }
  function bench(x, z, ry, y, col) { y = y || 0; const c = Math.cos(ry || 0), s = Math.sin(ry || 0), at = (u, d) => [x + u * c + d * s, z - u * s + d * c], put = (m, u, up, d, w, h, dd, co) => { const p = at(u, d); K.D(m, p[0], y + up, p[1], w, h, dd, co, { ry: ry || 0, outline: 0.012 }); };
    put('wood', 0, 0.46, -0.1, 1.8, 0.06, 0.18, col || 0x4a3020); put('wood', 0, 0.46, 0.12, 1.8, 0.06, 0.18, col || 0x4a3020); put('wood', 0, 0.8, -0.24, 1.8, 0.16, 0.05, col || 0x4a3020); put('wood', 0, 0.62, -0.22, 1.8, 0.1, 0.05, col || 0x4a3020);
    [-0.78, 0.78].forEach(u => { put('metal', u, 0.23, 0, 0.07, 0.46, 0.44, IRON); put('metal', u, 0.66, -0.25, 0.07, 0.5, 0.06, IRON); }); const e = Math.abs(c) > 0.5 ? [0.92, 0.28] : [0.28, 0.92]; K.solid(x - e[0], z - e[1], x + e[0], z + e[1], y, y + 0.5, { cam: false }); }
  function ring(x, y, z, r, t, col, rx, ry) { const g = new THREE.TorusGeometry(r, t, 6, 16); K.batch().add('flat', g, G.mx(x, y, z, ry || 0, rx || 0, 0), col, 0); g.dispose(); }
  function ball(x, y, z, r, col, sy) { const g = new THREE.IcosahedronGeometry(r, 1); if (sy) g.scale(1, sy, 1); K.batch().add('flat', g, G.mx(x, y, z, x * 3 + z), col, 0); g.dispose(); }
  /* a line sagging between two points */
  function wire(a, b, sag, col, t) { const n = 8; let p = a; for (let i = 1; i <= n; i++) { const k = i / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(PI * k) * sag, a[2] + (b[2] - a[2]) * k], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy);
    K.D('flat', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, t || 0.025, t || 0.025, L + 0.02, col || SOOT, { outline: 0, ry: Math.atan2(dx, dz), rx: -Math.atan2(dy, h) }); p = q; } }

  /* ---------- what moves ---------- */
  const near = (x, y, z, d) => { const c = G.camera.position; return (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y) + (c.z - z) * (c.z - z) < d * d; };
  /* somebody in a lit window: a shape that crosses it, stops, and goes on */
  function somebody(w, a, y, ww, h) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x1c1410 })), hh = h * 0.8, hat = Math.random() < 0.35, r = 0.125, cy = hh * 0.69 + r * 0.9;
    const sh = [[-0.29, 0], [0.29, 0], [0.29, hh * 0.44], [0.24, hh * 0.56], [0.07, hh * 0.63], [0.06, hh * 0.69]];   // coat, shoulders, neck; then round the head
    for (let i = 0; i <= 10; i++) { const k = -1.1 + i / 10 * (PI + 2.2); if (hat && Math.sin(k) > 0.35) continue; sh.push([Math.cos(k) * r, cy + Math.sin(k) * r * 1.15]); }
    if (hat) sh.splice(6 + sh.slice(6).findIndex(q => q[0] < 0), 0, [0.22, cy + 0.05], [0.22, cy + 0.08], [0.12, cy + 0.09], [0.1, cy + 0.22], [-0.1, cy + 0.22], [-0.12, cy + 0.09], [-0.22, cy + 0.08], [-0.22, cy + 0.05]);
    sh.push([-0.06, hh * 0.69], [-0.07, hh * 0.63], [-0.24, hh * 0.56], [-0.29, hh * 0.44]);
    const s = new THREE.Shape(sh.map(p => new THREE.Vector2(p[0], p[1]))); m.geometry.dispose(); m.geometry = new THREE.ShapeGeometry(s); m.rotation.y = w.yaw; m.visible = false; G.scene.add(m);
    const st = { t: -R(1, 9), dir: 1, stop: R(-0.2, 0.2), hold: R(2, 6) }, e = Math.max(0.12, ww / 2 - 0.3);
    W.dyn.push((t, dt) => { st.t += dt || 0; if (st.t < 0) { m.visible = false; return; } const v = 0.5, T1 = (e + st.stop) / v, T2 = T1 + st.hold, T3 = T2 + (e - st.stop) / v; if (st.t > T3) { st.t = -R(5, 20); st.dir = -st.dir; st.stop = R(-0.3, 0.3) * e; st.hold = R(2, 7); return; }
      const u = st.t < T1 ? -e + v * st.t : st.t < T2 ? st.stop : st.stop + v * (st.t - T2), c = w.at(a + u * st.dir, y - h / 2, 0.095); m.visible = true; m.position.set(c[0], c[1], c[2]); });
  }
  function puffs(x, y, z, w, big) { let k = R(0, 0.6); W.dyn.push((t, dt) => { if (!dt || !G.fx) return; k -= dt; if (k > 0) return; k = big ? R(0.5, 0.9) : R(0.3, 0.6); if (!near(x, y, z, big ? 60 : 26)) return; const o = w ? (w.ns ? [0, w.s] : [w.s, 0]) : [0, 0];
    G.fx.spawn({ tex: G.tex.puff, pos: v3(x + R(-0.1, 0.1), y, z + R(-0.1, 0.1)), size: big ? 0.7 : 0.3, grow: big ? 2.8 : 1.2, life: big ? R(3, 4.4) : R(1.6, 2.4), color: 0xb8bcc4, alpha: big ? 0.15 : 0.18, vel: v3(o[0] * 0.5 + 0.14, big ? 0.7 : 0.5, o[1] * 0.5), hold: 0.3 }); }); }
  /* washing on a line between two walls: each piece swings from its pegs */
  function laundry(a, b, seed) {
    wire(a, b, 0.25); const r = SC.seeded(seed), L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.floor(L / 0.75)), ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), C = [0x9a968a, 0x6a6c74, 0x7a5a50, 0x8a8a92, 0x5a6470];
    // one mesh for the line: the bottom corners of each piece move, the pegs do not
    const q = quads(), ps = [], u = [(b[0] - a[0]) / L, 0, (b[2] - a[2]) / L], nn = [-u[2], 0, u[0]];
    for (let i = 0; i < n; i++) { const k = (i + 0.7) / (n + 0.4), w = 0.4 + r() * 0.25, h = 0.55 + r() * 0.5, c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(PI * k) * 0.25, a[2] + (b[2] - a[2]) * k];
      quad(q, [c[0], c[1] - h / 2, c[2]], u, [0, 1, 0], nn, w, h, C[Math.floor(r() * 5)], 1); ps.push([c, w, h, r() * 6]); }
    const m = quadMesh(q, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), at = m.geometry.attributes.position; m.frustumCulled = true;
    W.dyn.push(t => { if (!near(a[0], a[1], a[2], 45)) return; ps.forEach((p, i) => { const x = 0.1 * Math.sin(t * 1.3 + p[3]) + 0.05 * Math.sin(t * 3.1 + p[3] * 2), out = Math.sin(x) * p[2], dn = Math.cos(x) * p[2]; [-1, 1].forEach((sd, j) => at.setXYZ(i * 4 + j, p[0][0] + u[0] * sd * p[1] / 2 + nn[0] * out, p[0][1] - dn, p[0][2] + u[2] * sd * p[1] / 2 + nn[2] * out)); }); at.needsUpdate = true; }); }
  /* something hung from one point: a sign, a lantern, a hook on its chain */
  function swing(x, y, z, build, amt, sp, ry) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; build(g); bake(g); G.scene.add(g); const ph = x + z; W.dyn.push(t => { g.rotation.z = (amt || 0.05) * Math.sin(t * (sp || 1.4) + ph) + (amt || 0.05) * 0.4 * Math.sin(t * 2.7 + ph); }); return g; }
  const part = (g, geo, col, x, y, z, glow) => { const m = new THREE.Mesh(geo); m.position.set(x, y, z); m.userData.c = col; m.userData.glow = glow; g.add(m); return m; };
  /* a group of parts made into one mesh (two, if some of it is lit) */
  function bake(g) { const b = new G.Batch(); g.children.slice().forEach(m => { m.updateMatrix(); const geo = m.geometry; b.add(m.userData.glow ? 'glow' : 'flat', geo, m.matrix, m.userData.c, 0); g.remove(m); geo.dispose(); }); b.build(g).forEach(m => { m.castShadow = false; }); return g; }
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  function lantern(x, y, z, len, color) { swing(x, y, z, g => { part(g, bx(0.02, len, 0.02), SOOT, 0, -len / 2, 0); part(g, bx(0.22, 0.05, 0.22), IRON, 0, -len, 0); part(g, bx(0.15, 0.22, 0.15), color || WARM, 0, -len - 0.13, 0, true); part(g, bx(0.2, 0.04, 0.2), IRON, 0, -len - 0.26, 0); }, 0.06, 1.2); }
  function hook(x, y, z, len) { swing(x, y, z, g => { part(g, bx(0.035, len, 0.035), 0x3a3e44, 0, -len / 2, 0); part(g, bx(0.12, 0.2, 0.12), 0x4a4e54, 0, -len, 0); const h = part(g, new THREE.TorusGeometry(0.1, 0.022, 5, 10, 4.4), 0x6a6e74, 0, -len - 0.2, 0); h.rotation.z = 2.2; }, 0.05, 1.1); }
  /* a drip, and the ring it makes */
  function drip(x, y, z, y0) { const m = new THREE.Mesh(bx(0.02, 0.1, 0.02), new THREE.MeshBasicMaterial({ color: 0x9ab0c4 })); m.visible = false; G.scene.add(m); let t0 = -R(0.5, 3), v = 0; y0 = y0 || 0;
    W.dyn.push((t, dt) => { if (!dt) return; if (t0 < 0) { t0 += dt; if (t0 < 0) return; t0 = 0.0001; v = 0; m.position.set(x, y, z); m.visible = true; } v += 9.8 * dt; m.position.y -= v * dt; if (m.position.y > y0) return; m.visible = false; t0 = -R(1.2, 4);
      if (G.fx && near(x, y0, z, 18)) G.fx.spawn({ tex: G.tex.ring, pos: v3(x, y0 + 0.03, z), ground: true, size: 0.06, grow: 0.5, life: 0.5, color: 0x9ab0c4, alpha: 0.5, hold: 0.2 }); }); }
  /* specks in the air, one draw for all of them: moths round a lamp, dust in a lit room */
  function specks(list, color, size, move) { const n = list.length, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: G.tex.glow, transparent: true, opacity: 0.7, depthWrite: false, sizeAttenuation: true })); m.frustumCulled = false; G.scene.add(m);
    const step = t => { for (let i = 0; i < n; i++) { const p = move(list[i], t, i); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; } g.attributes.position.needsUpdate = true; }; step(0); W.dyn.push(step); }
  const moths = lamps => { const l = []; lamps.forEach(p => { for (let i = 0; i < 4; i++) l.push([p[0], p[1], p[2], R(0, 6), R(2.2, 4), R(0.2, 0.55)]); }); specks(l, 0xe8dcc0, 0.07, (q, t) => [q[0] + Math.sin(t * q[4] + q[3]) * q[5], q[1] + Math.sin(t * q[4] * 1.7 + q[3] * 2) * 0.22, q[2] + Math.cos(t * q[4] * 1.2 + q[3]) * q[5]]); };
  const dust = (box, n) => { const l = []; for (let i = 0; i < n; i++) l.push([R(box[0], box[3]), R(box[1], box[4]), R(box[2], box[5]), R(0, 6)]); const H = box[4] - box[1]; specks(l, 0xd8c8a8, 0.035, (q, t) => [q[0] + Math.sin(t * 0.2 + q[3]) * 0.6, box[1] + ((q[1] - box[1] + t * 0.05) % H), q[2] + Math.cos(t * 0.17 + q[3]) * 0.6]); };
  /* a candle, or a cluster: wax in the batch, one flame each that will not keep still */
  function candle(x, y, z, h, flame) { K.cyl('flat', x, y + h / 2, z, 0.035, 0.045, h, PALE, { seg: 6, outline: 0 }); if (!flame) return; A.push([x, y + h + 0.07, z, x * 5 + z]);
    K.D('glow', x, y + h + 0.05, z, 0.025, 0.08, 0.025, 0xffe0a0, { outline: 0 }); }
  function flames(l) { const n = l.length, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), c = new Float32Array(n * 3); l.forEach((p, i) => a.set(p.slice(0, 3), i * 3)); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ vertexColors: true, size: 0.42, map: soft(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.frustumCulled = false; G.scene.add(m);
    const step = t => { for (let i = 0; i < n; i++) { const k = 0.85 + 0.2 * Math.sin(t * 11 + l[i][3]) + 0.14 * Math.sin(t * 7.3 + l[i][3] * 2); c[i * 3] = k; c[i * 3 + 1] = k * 0.72; c[i * 3 + 2] = k * 0.4; } g.attributes.color.needsUpdate = true; }; step(0); W.dyn.push(step); }

  /* eight bills, printed once a place */
  let billTex = null;
  function billMat() {
    const cards = [['BOXING', 'SAT. NIGHT', 'TEN ROUNDS'], ['ROOMS', 'TO LET', 'NO QUESTIONS'], ['LOST', 'ONE GREY CAT', 'ANSWERS TO MAYOR'], ['DANCE', 'AT THE PIER', 'LADIES FREE'], ['RIVER ICE', 'DELIVERED DAILY', '5c A BLOCK'], ['TOWN BAND', 'SUNDAY', 'IF DRY'], ['MIND', 'THE STEP', 'BY ORDER'], ['PIANOS', 'BOUGHT & SOLD', 'WE CARRY']];
    billTex = G.canvasTex(1024, 704, (g, w, h) => { cards.forEach((c, i) => { const x = (i % 4) * 256, y = (i >> 2) * 352, r = SC.seeded(i * 97 + 5), dark = i % 3 === 2; g.fillStyle = dark ? '#3a2420' : ['#b8ae94', '#a8a08c', '#c0b69c'][i % 3]; g.fillRect(x, y, 256, 352);
      g.fillStyle = dark ? '#cfc4a8' : '#1c1a18'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillRect(x + 16, y + 16, 224, 4); g.fillRect(x + 16, y + 332, 224, 4);
      [[c[0], 74, 82], [c[1], 38, 236], [c[2], 26, 296]].forEach(l => { let fs = l[1]; g.font = '700 ' + fs + 'px Georgia, "Times New Roman", serif'; const m = g.measureText(l[0]).width; if (m > 216) { fs *= 216 / m; g.font = '700 ' + fs + 'px Georgia, "Times New Roman", serif'; } g.fillText(l[0], x + 128, y + l[2]); });
      g.globalAlpha = 0.75; for (let k = 0; k < 3; k++) { g.beginPath(); if (i % 2) g.arc(x + 80 + k * 48, y + 162, 18 + k * 5, 0, 7); else g.rect(x + 58 + k * 50, y + 190 - k * 16 - 40, 34, 40 + k * 16); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = 'rgba(20,16,12,0.22)'; for (let k = 0; k < 26; k++) g.fillRect(x + r() * 250, y + r() * 340, 1 + r() * 4, 8 + r() * 50); g.fillStyle = '#4a4038'; g.beginPath(); g.moveTo(x + 256, y + 352); g.lineTo(x + 256 - 20 - r() * 50, y + 352); g.lineTo(x + 256, y + 352 - 20 - r() * 40); g.fill(); }); });
    return G.toon({ map: billTex, color: 0x9a968c });
  }

  const D = {};
  /* ================= THE RISE: planted, railed and looked after by somebody nobody has met ================= */
  D.hill = function () {
    const LEAF = 0x26322a, LEAF2 = 0x2f3c30, STONE = 0x8a8478, URN = 0x9a9488, IVY = 0x2a3a2c, lane1 = z => 3.2 * (24 - z) / 16, lane2 = x => 3.2 + (x - 9) / 18 * 3.2, lane3 = x => 9.6 - (x - 7) / 20 * 3.2;
    /* ivy: small leaves, thick at the foot and thinning up; g = [first window along, lowest window up]: it is cut back from the glass */
    const ivy = (w, a0, a1, y0, y1, seed, g) => { const r = SC.seeded(seed), n = Math.round((a1 - a0) * (y1 - y0) * 9);
      for (let i = 0; i < n; i++) { const u = r(), a = a0 + u * (a1 - a0), top = (0.45 + 0.55 * Math.abs(Math.sin(u * 5 + seed))) * Math.sin(PI * (0.12 + 0.76 * u)), up = y0 + (y1 - y0) * top * Math.pow(r(), 1.25);
        if (g) { const da = Math.abs(((a - g[0] + 1.2 + 240) % 2.4) - 1.2), dy = Math.abs(((up - g[1] + 1.4 + 280) % 2.8) - 1.4); if (da < 0.74 && dy < 1.0) continue; }
        w.put('flat', a, up, 0.12 + r() * 0.17, 0.11 + r() * 0.15, 0.04 + r() * 0.08, [IVY, 0x35483a, 0x22302a, 0x3c5040][i % 4], { r: r() * 3 }); }
      for (let i = 0; i < 3; i++) { const a = a0 + (a1 - a0) * (0.25 + i * 0.25); if (!g || Math.abs(((a - g[0] + 1.2 + 240) % 2.4) - 1.2) > 0.6) w.put('flat', a, y0 + (y1 - y0) * 0.3, 0.05, (y1 - y0) * 0.6, 0.04, 0x2a221c, { r: (i - 1) * 0.05 }); } };
    const hedge = (x0, z0, x1, z1, y, h) => { K.B('flat', x0, z0, x1, z1, y, y + h, LEAF, { outline: 0.02, s: { cam: false } }); const r = SC.seeded(Math.round(x0 * 7 + z0 * 3)), n = Math.round(((x1 - x0) + (z1 - z0)) * 2.4); for (let i = 0; i < n; i++) K.D('flat', x0 + r() * (x1 - x0), y + h * (0.55 + r() * 0.5), z0 + r() * (z1 - z0), 0.3 + r() * 0.3, 0.16 + r() * 0.12, 0.3 + r() * 0.3, i % 2 ? LEAF2 : LEAF, { outline: 0, ry: r() * 3 }); };
    const urn = (x, y, z) => { K.B('concrete', x - 0.3, z - 0.3, x + 0.3, z + 0.3, y, y + 0.7, STONE, { outline: 0.02, s: { cam: false } }); K.cyl('flat', x, y + 0.78, z, 0.2, 0.26, 0.16, URN, { seg: 10, outline: 0 }); K.cyl('flat', x, y + 1.06, z, 0.36, 0.18, 0.42, URN, { seg: 10, outline: 0.02 }); K.cyl('flat', x, y + 1.29, z, 0.4, 0.4, 0.06, URN, { seg: 10, outline: 0 }); ball(x, y + 1.42, z, 0.32, LEAF2, 0.7); };
    /* a bare tree in a square of earth: a trunk, and boughs that fork twice */
    const tree = (x, y, z, h, seed) => { const r = SC.seeded(seed), bark = 0x2a2624; const limb = (p, a, tilt, L, th, d) => { const q = [p[0] + Math.sin(tilt) * Math.sin(a) * L, p[1] + Math.cos(tilt) * L, p[2] + Math.sin(tilt) * Math.cos(a) * L]; K.D('flat', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, th, L * 1.03, th, bark, { outline: 0, ry: a, rx: tilt }); if (d) for (let i = 0; i < 3; i++) limb(q, a + (i - 1) * 1.5 + (r() - 0.5), Math.min(1.35, tilt * 0.5 + 0.4 + r() * 0.45), L * (0.56 + r() * 0.16), th * 0.58, d - 1); };
      K.D('flat', x, y + 0.02, z, 1.3, 0.04, 1.3, 0x1c1814, { outline: 0 }); [[0, 0.68], [0, -0.68], [0.68, 0], [-0.68, 0]].forEach(o => K.D('concrete', x + o[0], y + 0.05, z + o[1], o[0] ? 0.1 : 1.46, 0.12, o[0] ? 1.46 : 0.1, STONE, { outline: 0 })); limb([x, y, z], r() * 6, 0.05, h, 0.2, 3); K.solid(x - 0.2, z - 0.2, x + 0.2, z + 0.2, y, y + h, { cam: false }); };
    const chimney = (x, y, z, smoke) => { K.D('brick', x, y + 0.7, z, 0.9, 1.4, 0.7, 0x3a3440, { outline: 0.03 }); [-0.22, 0.22].forEach(o => K.cyl('flat', x + o, y + 1.6, z, 0.12, 0.15, 0.45, 0x5a4038, { seg: 8, outline: 0 })); if (smoke) puffs(x, y + 1.9, z, null, true); };

    // the courtyard: setts, a drain, planting in the corners, a handcart left by the arch, house lamps
    for (let i = 0; i < 13; i++) K.D('flat', -6 + i, 0.022, 29, 0.05, 0.006, 9.8, 0x34312c, { outline: 0 }); for (let i = 0; i < 9; i++) K.D('flat', 0, 0.023, 25 + i, 13.6, 0.006, 0.05, 0x34312c, { outline: 0 });
    drain(-2.4, 31.4, false, 0.014); manhole(3.6, 27.2, 0.02); tree(-5.7, 0, 32.7, 2.2, 11); tree(5.7, 0, 25.6, 2.0, 12); urn(-2.4, 0, 33.7); urn(2.4, 0, 33.7);
    const cw = wall('e', -7, 0), ce = wall('w', 7, 0), l1w = wall('e', -3, 0), l1e = wall('w', 3, 0);
    doorway(cw, 28.8, 2.2, 0x2a1c14, WARM); sconce(cw, 31.2, 2.7, WARM, 0.3, 0.5); pipe(cw, 26.4, 0, 8.6); ivy(cw, 31.0, 34.2, 0, 6.5, 3, [25.2, 1.6]);
    doorway(ce, 31.2, 2.2, 0x1c2620); pipe(ce, 33.9, 0, 8.6); ivy(ce, 25.6, 28.4, 0, 5.6, 4, [25.2, 1.6]); sconce(ce, 28.8, 2.7, WARM, 0.3, 0.5); win(cw, 32.4, 7.2, 1.0, 1.4, 0xffcf90, true);
    K.B('wood', 4.3, 33.2, 6.2, 34.1, 0.4, 0.95, 0x4a3828, { outline: 0.02, s: { cam: false } }); ring(4.8, 0.42, 33.12, 0.4, 0.05, 0x23201c); ring(5.7, 0.42, 33.12, 0.4, 0.05, 0x23201c); K.D('wood', 3.8, 0.85, 33.65, 1.1, 0.06, 0.06, 0x4a3828, { outline: 0, rz: 0.25 });
    laundry([-6.9, 6.4, 25.6], [6.9, 6.2, 26.6], 8);

    // lane 1: handrails up both walls, down-pipes, window boxes, ivy, washing over it
    [l1w, l1e].forEach((w, i) => { for (let z = i ? 9 : 3; z < 23.6; z += 1.6) w.put('metal', z, Math.min(3.2, lane1(z)) + 0.95, 0.05, 0.05, 0.14, IRON); });
    [[-2.86], [2.86]].forEach(q => K.D('metal', q[0], 2.55, 16, 0.06, 0.06, 16.3, 0x34363c, { outline: 0, rx: Math.atan2(3.2, 16) }));
    pipe(l1w, 21.2, 0.5, 10.6); pipe(l1w, 9.2, 2.9, 10.6); pipe(l1e, 17.6, 1.2, 9.6); ivy(l1w, 11.0, 15.0, lane1(13), 8.5, 5, [3.2, 1.6]); ivy(l1e, 19.4, 23.4, 0.4, 7, 6, [9.2, 1.6]); sconce(l1w, 16.4, lane1(16.4) + 2.7, WARM, 0.3, 0.5); sconce(l1e, 10.4, lane1(10.4) + 2.7, WARM, 0.3, 0.5); sconce(l1w, 4.4, 5.9, WARM, 0.3, 0.6);
    laundry([-2.9, 8.2, 19.2], [2.9, 7.9, 18.6], 21); laundry([-2.9, 7.4, 13.0], [2.9, 7.7, 13.8], 22); bills(l1e, 15.2, lane1(15.2) + 1.6, 1, 31); win(l1w, 8.0, 7.2, 1.0, 1.4, 0xffcf90, true);
    // the first landing: trees in tubs, a drain; the city over the wall
    urn(-2.4, 3.2, 7.2); drain(1.6, 5.2, false, 3.2); manhole(4.2, 4.4, 3.2);
    { const w = wall('s', 2, 3.2); ivy(w, -2.8, 2.4, 0, 6, 9, [-1.8, 1.6]); pipe(w, 6.6, 0, 6); sconce(w, 4.2, 2.7, WARM, 0.3, 0.5); }

    // lane 2: the houses' fronts either side
    { const n = wall('s', 2), s = wall('n', 8); [9.4, 16.6, 26.2].forEach(x => pipe(n, x, lane2(x), 12.6)); [12.6, 19.8].forEach(x => pipe(s, x, lane2(x), 9.6)); ivy(n, 17.0, 21.4, lane2(18), 11.5, 13, [8.2, 1.6]); ivy(s, 24.0, 26.9, lane2(25), 9.4, 14, [4.2, 1.6]);
      sconce(n, 14.2, lane2(14.2) + 2.7, WARM, 0.3, 0.5); sconce(n, 23.8, lane2(23.8) + 2.7, WARM, 0.3, 0.5); sconce(s, 17.4, lane2(17.4) + 2.8, WARM, 0.3, 0); bills(s, 10.2, lane2(10.2) + 1.6, 1, 41); win(n, 22.6, 10.0, 1.0, 1.4, 0xffcf90, true);
      [[2.14], [7.86]].forEach(q => K.D('metal', 18, 5.75, q[0], 18.3, 0.06, 0.06, 0x34363c, { outline: 0, rz: Math.atan2(3.2, 18) })); laundry([15, 11, 2.1], [15.8, 10.8, 7.9], 23); }
    // the second landing: a bench for the view, a lookout's brazier, planting along the wall, bills on the guardhouse side
    bench(36.2, 1.4, -PI / 2, 6.4); bench(36.2, -5.2, -PI / 2, 6.4); drain(32, 7.3, false, 6.4); manhole(30.4, -10.6, 6.4); urn(28, 6.4, 7.3); urn(36.3, 6.4, -11.4); urn(36.3, 6.4, 4.0);
    { const w = wall('e', 27, 6.4); ivy(w, -5.8, -2.0, 0, 6.2, 15); sconce(w, 0.2, 2.7, WARM, 0.34, 0.8); pipe(w, 1.6, 0, 6.2); doorway(w, -1.2, 2.2, 0x2a1c14); }
    for (let i = 0; i < 6; i++) K.D('flat', 32, 6.408, -10 + i * 3.4, 9.8, 0.008, 0.06, 0x4a463e, { outline: 0 });
    // lane 3: ivy down the parapet, lamps by the doors
    { const s = wall('n', -6); [9.4, 16.6, 23.8].forEach(x => pipe(s, x, lane3(x), 12.6)); ivy(s, 11.8, 15.6, lane3(14), 12.8, 16, [8.2, 1.6]); sconce(s, 19, lane3(19) + 2.7, WARM, 0.3, 0.5); sconce(s, 14.2, lane3(14.2) + 2.7, WARM, 0.3, 0); K.D('metal', 17, 8.95, -6.14, 20.3, 0.06, 0.06, 0x34363c, { outline: 0, rz: -Math.atan2(3.2, 20) }); }

    // the top: flags laid to the gate, a dry fountain with the figure worn off it, clipped hedges, trees, seats at the edge
    const T = 9.6; for (let i = 0; i < 9; i++) K.D('concrete', 5.6 - i * 1.05, T + 0.018, -9.2 - Math.min(i, 8) * 0.12, 0.95, 0.02, 1.9, i % 2 ? 0x74706a : 0x7e7a72, { outline: 0, ry: 0.03 * (i % 3 - 1) }); for (let i = 0; i < 7; i++) K.D('concrete', -3, T + 0.03, -10.4 - i * 1.2, 1.9, 0.02, 1.08, i % 2 ? 0x74706a : 0x7e7a72, { outline: 0, ry: 0.03 * (i % 3 - 1) });
    { const x = -9.4, z = -9.6; K.cyl('concrete', x, T + 0.28, z, 2.0, 2.1, 0.56, STONE, { seg: 20, outline: 0.03 }); K.cyl('flat', x, T + 0.565, z, 1.75, 1.75, 0.02, 0x14161a, { seg: 20, outline: 0 }); K.cyl('concrete', x, T + 0.95, z, 0.3, 0.42, 1.1, STONE, { seg: 10, outline: 0.02 }); K.cyl('concrete', x, T + 1.55, z, 0.95, 0.3, 0.26, STONE, { seg: 16, outline: 0.02 });
      K.cyl('flat', x, T + 2.2, z, 0.24, 0.34, 1.1, URN, { seg: 8, outline: 0.02 }); K.D('flat', x, T + 2.75, z, 0.62, 0.3, 0.3, URN, { outline: 0 }); ball(x, T + 3.05, z, 0.17, URN); K.D('flat', x + 0.28, T + 2.5, z + 0.18, 0.14, 0.14, 0.5, URN, { outline: 0, rx: 0.4 }); [[-1.2, 0.6], [0.7, 1.1], [1.0, -0.9]].forEach(o => K.D('flat', x + o[0], T + 0.585, z + o[1], 0.22, 0.01, 0.16, 0x5a4a34, { outline: 0, ry: o[0] })); K.solid(x - 1.7, z - 1.7, x + 1.7, z + 1.7, T, T + 0.7, { cam: false }); K.solid(x - 0.4, z - 0.4, x + 0.4, z + 0.4, T, T + 3.2, { cam: false }); }
    hedge(-14.4, -15.1, -5.0, -14.5, T, 0.85); hedge(-1.0, -15.1, 6.6, -14.5, T, 0.85); hedge(-14.4, -14.4, -13.9, -9.4, T, 0.85); tree(-13.2, T, -2.6, 2.4, 41); tree(1.8, T, -12.6, 2.2, 42); tree(4.6, T, -1.4, 2.3, 43); tree(-6.4, T, -3.6, 2.1, 44);
    bench(-10, 1.1, PI, T); bench(-3, 1.1, PI, T); bench(3.2, 1.1, PI, T); drain(-0.6, -4.4, false, T + 0.014); gas3(0.2, T, -6.6); gas3(-9.6, T, -2.4);
    // the garden: lilies either side of the path, cones of yew, ivy up the front, lamps by the door, smoke from the chimneys
    [-4.35, -1.65].forEach((x, k) => { K.D('flat', x, T + 0.04, -17, 0.7, 0.06, 2.4, 0x1c1814, { outline: 0 }); const r = SC.seeded(60 + k); for (let i = 0; i < 9; i++) { const px = x + (r() - 0.5) * 0.45, pz = -18 + i * 0.25, h = 0.36 + r() * 0.2; K.D('flat', px, T + h / 2, pz, 0.025, h, 0.025, 0x3a5a30, { outline: 0 }); K.D('glow', px, T + h + 0.04, pz, 0.11, 0.09, 0.11, 0xb8b4a8, { outline: 0, ry: r() * 3 }); K.D('flat', px + 0.06, T + 0.12, pz, 0.16, 0.2, 0.03, 0x34502e, { outline: 0, ry: r() * 3 }); } });
    [-10.6, -7.4, 1.4, 4.6].forEach(x => { K.cyl('flat', x, T + 0.95, -17.2, 0.05, 0.62, 1.9, LEAF, { seg: 9, outline: 0.02 }); K.solid(x - 0.45, -17.65, x + 0.45, -16.75, T, T + 1.8, { cam: false }); });
    { const w = wall('s', -19, T); ivy(w, -12, -8.4, 0, 8.4, 17, [-10.5, 2.2]); ivy(w, 2.4, 6, 0, 7.6, 18, [2.5, 2.2]); [-4.55, -1.45].forEach(x => { w.put('concrete', x, 1.5, 0.34, 3, 0.34, URN); w.put('concrete', x, 3.05, 0.5, 0.16, 0.5, URN); }); w.put('concrete', -3, 3.3, 3.9, 0.34, 0.7, URN); w.put('concrete', -3, 4.2, 17.6, 0.18, 0.16, 0x5a5262); w.put('concrete', -3, 8.7, 18, 0.36, 0.3, 0x5a5262);
      [-11.7, 5.7].forEach(x => { for (let y = 0.3; y < 8.4; y += 0.9) w.put('flat', x, y, 0.55, 0.5, 0.06, 0x5a5262); }); for (let x = -10.5; x < 5; x += 2.6) if (Math.abs(x + 3) > 1) { w.put('flat', x, 3.12, 1.4, 0.12, 0.16, 0x5a5262); w.put('flat', x, 1.32, 1.4, 0.1, 0.2, 0x5a5262); [-0.72, 0.72].forEach(o => w.put('wood', x + o, 2.2, 0.28, 1.6, 0.05, 0x23262c)); }
      [-4.1, -1.9].forEach(x => { w.put('glow', x, 2.3, 0.14, 0.24, 0.14, WARM, { off: 0.2 }); w.wash(x, 2.2, 2.6, 3.2, WARM, 0.34); }); pool(-3, T + 0.3, -17.3, 2.4, WARM, 0.16); }
    chimney(-8.5, 19.5, -25, true); chimney(3.5, 19.5, -25); chimney(12, 13, -2, true); chimney(22, 13, -2); chimney(-11, 9, 29, true); chimney(16, 10, 16);
    // the wall along the garden's east side
    { const w = wall('w', 7, T); ivy(w, -30, -13, 0, 1.5, 19); }
    moths([[-5.5, 3.05, 26], [5.5, 3.05, 31], [-1.8, 6.25, 3.2], [35.8, 9.45, 6.6], [4.8, 12.65, -7.4]]);
    function gas3(x, y, z) { K.solid(x - 0.14, z - 0.14, x + 0.14, z + 0.14, y, y + 3.2, { cam: false }); K.cyl('metal', x, y + 1.6, z, 0.06, 0.09, 3.2, IRON, { outline: 0.02 }); K.D('flat', x, y + 3.25, z, 0.42, 0.06, 0.42, IRON, { outline: 0.02 }); K.D('glow', x, y + 3.05, z, 0.3, 0.36, 0.3, 0xffd9a0, { outline: 0 }); G.addLamp(x, y + 2.9, z, 0xffcf90, 0.9, 8); pool(x, y, z, 2.6, WARM, 0.1); }
  };

  /* ================= THE HOUSE ON THE RISE: papered, panelled, a fire nobody admits to lighting ================= */
  D.house = function () {
    const WOOD = 0x4a2e1e, TRIM = 0x5e3c28, GILT = 0x8a6e34, CLOTH = 0x4a1c20;
    const damask = G.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a3a44'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,96,104,0.32)'; [[64, 64], [192, 192], [64, 320], [192, -64], [-64, 192], [320, 64]].forEach(p => { g.save(); g.translate(p[0], p[1]); for (let k = 0; k < 2; k++) { g.scale(k ? -1 : 1, 1); g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(34, -30, 34, 6, 8, 20); g.bezierCurveTo(40, 14, 44, 44, 18, 48); g.bezierCurveTo(10, 40, 4, 36, 0, 54); g.closePath(); g.fill(); } g.restore(); }); g.fillStyle = 'rgba(20,12,20,0.35)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 1, h); }, true);
    const paper = (w, a, up, ww, h) => { const t = damask.clone(); t.needsUpdate = true; t.repeat.set(ww / 1.7, h / 1.7); const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, h), G.toon({ map: t })), c = w.at(a, up, 0.008); m.position.set(c[0], c[1], c[2]); m.rotation.y = w.yaw; m.receiveShadow = true; G.scene.add(m); };
    const panel = (w, a0, a1, h) => { const L = a1 - a0, c = (a0 + a1) / 2; w.put('wood', c, h / 2, L, h, 0.03, WOOD); w.put('wood', c, h + 0.03, L, 0.08, 0.09, TRIM); w.put('wood', c, 0.1, L, 0.2, 0.07, TRIM); const n = Math.max(1, Math.round(L / 1.1)); for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * L / n, pw = L / n - 0.22; w.put('wood', a, h * 0.55, pw, h * 0.62, 0.02, 0x3a2216, { off: 0.045 }); w.put('wood', a, h * 0.55, pw - 0.12, h * 0.5, 0.02, 0x54341f, { off: 0.06 }); } };
    const cornice = (w, a0, a1, y) => { const L = a1 - a0, c = (a0 + a1) / 2; w.put('wood', c, y, L, 0.2, 0.2, TRIM); w.put('wood', c, y - 0.16, L, 0.12, 0.1, WOOD); w.put('wood', c, 6.4, L, 0.06, 0.05, GILT); };
    const we = wall('e', -8), ww = wall('w', 8), wn = wall('n', 10), ws = wall('s', -10);
    [we, ww].forEach(w => { paper(w, 0, 4.85, 20, 7.3); panel(w, -10, 10, 1.2); cornice(w, -10, 10, 8.45); });
    [[-4.6, 6.8], [4.6, 6.8]].forEach(q => paper(wn, q[0], 4.85, q[1], 7.3)); paper(wn, 0, 5.75, 2.4, 5.5); panel(wn, -8, -1.3, 1.2); panel(wn, 1.3, 8, 1.2); cornice(wn, -8, 8, 8.45);
    // the front windows, long curtains, the fog outside; the door between them has a case now
    [-4.6, 4.6].forEach(x => { wn.put('wood', x, 3.7, 1.9, 4.2, 0.06, TRIM); wn.put('glow', x, 3.7, 1.6, 3.9, 0.03, 0x2a3044, { off: 0.07 }); wn.put('flat', x, 3.7, 0.07, 3.9, 0.04, INK, { off: 0.1 }); [2.6, 3.6, 4.6].forEach(y => wn.put('flat', x, y, 1.6, 0.05, 0.04, INK, { off: 0.1 })); wn.put('metal', x, 6.0, 3.0, 0.07, 0.07, GILT, { off: 0.2 }); wn.wash(x, 3.6, 5, 7, 0x6a7ca8, 0.14); quad(Q, [x, 0.04, 7.9], [1, 0, 0], [0, 0, -1], [0, 1, 0], 1.8, 3.2, 0x5a6c98, 0.22);
      [-1.12, 1.12].forEach(o => { const g = new THREE.Group(), ph = x + o; g.position.set(x + o, 5.96, 9.76); for (let k = 0; k < 4; k++) part(g, bx(0.17, 5.7, 0.1 + (k % 2) * 0.06), k % 2 ? CLOTH : 0x3a1418, (k - 1.5) * 0.16, -2.85, 0); bake(g); G.scene.add(g); W.dyn.push(t => { g.rotation.x = 0.012 * Math.sin(t * 0.8 + ph) + 0.006 * Math.sin(t * 1.9 + ph); }); }); });
    [-1.36, 1.36].forEach(x => wn.put('wood', x, 1.5, 0.24, 3.0, 0.16, TRIM)); wn.put('wood', 0, 3.05, 3.1, 0.26, 0.24, TRIM);
    // the fire, on the east wall: a stone surround, coals, a glass over it; two chairs drawn up
    { const z = -3.2; ww.put('concrete', z, 0.95, 2.6, 1.9, 0.34, 0x6a625c); ww.put('concrete', z, 1.96, 3.0, 0.14, 0.5, 0x7a726a); ww.put('flat', z, 0.62, 1.4, 1.16, 0.03, 0x0a0809, { off: 0.35 }); ww.put('metal', z, 0.24, 1.1, 0.12, 0.26, IRON, { off: 0.36 }); [-0.3, -0.05, 0.22].forEach((o, i) => ww.put('glow', z + o, 0.35 + (i % 2) * 0.05, 0.24, 0.13, 0.16, [0xff7a28, 0xd8481c, 0xff9a40][i], { off: 0.4 })); ww.solid(z - 1.3, z + 1.3, 0.5, 2); K.D('flat', 7.0, 0.02, z, 1.2, 0.03, 2.4, 0x4a4440, { outline: 0 });
      ww.put('wood', z, 3.5, 1.9, 2.4, 0.06, GILT); ww.put('flat', z, 3.5, 1.64, 2.14, 0.03, 0x2a2c38, { off: 0.075 }); ww.wash(z, 3.4, 1.5, 1.9, 0x8a90b0, 0.1); [-0.95, 0.95].forEach(o => { const c = ww.at(z + o, 2.04, 0.3); candle(c[0], c[1], c[2], 0.26, true); }); ww.put('wood', z, 2.2, 0.34, 0.36, 0.16, 0x2a1810, { off: 0.2 }); ww.put('glow', z, 2.24, 0.18, 0.18, 0.01, 0xb8ac90, { off: 0.37 });
      const l = G.addLamp(6.6, 0.8, z, 0xff8a3a, 1.2, 7, 0.45); pool(6.3, 0, z, 2.2, 0xff8a3a, 0.2); ww.wash(z, 0.8, 4, 3, 0xff7a30, 0.2);
      const fl = []; for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.burst, color: i ? 0xff7a1f : 0xffc04a, transparent: true, depthWrite: false, fog: false })); s.position.set(7.52, 0.5 + i * 0.05, z - 0.28 + i * 0.28); G.scene.add(s); fl.push(s); } W.dyn.push(t => fl.forEach((s, i) => { const k = 0.34 + 0.09 * Math.sin(t * (8 + i * 2.6) + i * 2); s.scale.set(k, k * 1.4, 1); s.material.rotation = Math.sin(t * 6 + i) * 0.25; }));
      [[-4.5, 0.5], [-1.8, -0.5]].forEach(q => { const x = 5.6, zz = q[0]; K.D('flat', x, 0.42, zz, 0.8, 0.24, 0.78, CLOTH, { outline: 0.02, ry: q[1] }); K.D('flat', x - 0.36, 0.86, zz + q[1] * 0.4, 0.16, 0.95, 0.8, 0x3a1418, { outline: 0.02, ry: q[1] }); [-0.4, 0.4].forEach(o => K.D('flat', x, 0.64, zz + o, 0.7, 0.2, 0.12, 0x3a1418, { outline: 0, ry: q[1] })); K.solid(x - 0.45, zz - 0.45, x + 0.45, zz + 0.45, 0, 0.6, { cam: false }); }); }
    // the west side: a case of pocket watches, each stopped; a runner of small pictures; a chest
    { const z = -4.4; we.put('wood', z, 0.95, 2.4, 1.9, 0.5, WOOD); we.solid(z - 1.2, z + 1.2, 0.5, 1.9); we.put('glow', z, 1.15, 2.16, 1.2, 0.02, 0x1e1a18, { off: 0.515 }); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const u = z - 0.9 + c * 0.36, y = 0.76 + r * 0.38; we.put('metal', u, y, 0.17, 0.17, 0.03, GILT, { off: 0.54, r: 0.78 }); we.put('glow', u, y, 0.11, 0.11, 0.01, 0xa89c80, { off: 0.572 }); we.put('flat', u, y + 0.02, 0.015, 0.05, 0.005, INK, { off: 0.584 }); } we.put('wood', z, 1.94, 2.5, 0.08, 0.56, TRIM); we.wash(z, 1.3, 2.6, 1.8, WARM, 0.12); [-0.8, 0.7].forEach(o => { const c = we.at(z + o, 1.98, 0.28); candle(c[0], c[1], c[2], 0.22, true); }); }
    const frame = (w, a, y, fw, fh, col) => { w.put('wood', a, y, fw + 0.16, fh + 0.16, 0.05, GILT); w.put('flat', a, y, fw, fh, 0.02, 0x1c1614, { off: 0.055 }); w.put('flat', a, y - fh * 0.22, fw, fh * 0.4, 0.01, col, { off: 0.076 }); w.put('flat', a + fw * 0.14, y + fh * 0.12, fw * 0.24, fh * 0.2, 0.01, 0x5a5648, { off: 0.076 }); };
    [[-2.4, 4.9, 0.7, 0.5, 0x2c3a34], [1.9, 5.0, 0.55, 0.7, 0x3a3028], [4.6, 4.7, 0.9, 0.6, 0x283040]].forEach(q => frame(we, q[0], q[1], q[2], q[3], q[4])); [[-0.9, 5.0, 0.6, 0.5, 0x3a3028], [3.4, 4.9, 0.9, 0.65, 0x2c3a34], [8.4, 4.4, 0.6, 0.8, 0x283040]].forEach(q => frame(ww, q[0], q[1], q[2], q[3], q[4]));
    we.solid(5.2, 6.4, 0.5, 0.55); we.put('wood', 5.8, 0.28, 1.2, 0.5, 0.5, 0x3a2216); we.put('metal', 5.8, 0.42, 1.24, 0.06, 0.53, GILT);
    // floor: the runner's border, a rug by the fire; ceiling: beams and a rose for the lamp
    [-1.2, 1.2].forEach(x => K.D('flat', x, 0.026, 3, 0.06, 0.006, 12.6, GILT, { outline: 0 })); K.D('flat', 5.2, 0.016, -3.2, 3.2, 0.02, 3.8, 0x2a2438, { outline: 0 }); [[5.2, -5.0, 3.0, 0.07], [5.2, -1.4, 3.0, 0.07], [3.7, -3.2, 0.07, 3.6], [6.7, -3.2, 0.07, 3.6]].forEach(q => K.D('flat', q[0], 0.03, q[1], q[2], 0.006, q[3], 0x7a5e34, { outline: 0 }));
    for (let z = -8; z < 10; z += 3) K.D('wood', 0, 8.48, z, 16, 0.24, 0.3, 0x2a1c16, { outline: 0 }); K.cyl('flat', 0, 8.56, 3, 0.9, 0.9, 0.08, 0x4a4044, { seg: 20, outline: 0 }); [0, 1.047, 2.094, 3.141, 4.189, 5.236].forEach(a => { K.D('metal', Math.sin(a) * 0.4, 6.22, 3 + Math.cos(a) * 0.4, 0.04, 0.04, 0.8, GILT, { outline: 0, ry: a }); K.D('glow', Math.sin(a) * 0.82, 6.36, 3 + Math.cos(a) * 0.82, 0.05, 0.2, 0.05, 0xffe0a8, { outline: 0 }); }); pool(0, 0, 3, 5.4, WARM, 0.07);
    // the walls behind the sconces, lit by them
    [[we, 0.5], [we, 7.5], [ww, 0.5], [ww, 7.5], [we, -6.9], [ww, -6]].forEach(q => q[0].wash(q[1], 2.7, 3.0, 4.2, WARM, 0.24));
    // the front of the study floor under the gallery, panelled; two lamps in the dark each side of the stair
    [[-8, -2.4], [2.4, 8]].forEach(q => { ws.put('wood', (q[0] + q[1]) / 2, 3.4, q[1] - q[0], 0.3, 0.12, TRIM); panel(ws, q[0] + 0.1, q[1] - 0.1, 2.9); }); sconce(ws, -5.2, 2.2, WARM, 0.26, 0.6); sconce(ws, 5.2, 2.2, WARM, 0.26, 0.6);
    // the study: a globe, a reading chair, a lectern, shelves' cornice, a carpet, papers let fall
    const Y = 3.6; K.D('flat', 0, Y + 0.03, -16.2, 7.4, 0.02, 5.2, 0x3a1a20, { outline: 0 }); [[0, -18.7, 7.2, 0.08], [0, -13.7, 7.2, 0.08], [-3.55, -16.2, 0.08, 5.0], [3.55, -16.2, 0.08, 5.0]].forEach(q => K.D('flat', q[0], Y + 0.044, q[1], q[2], 0.006, q[3], GILT, { outline: 0 }));
    { const x = -5.6, z = -12.2; [0, 2.09, 4.19].forEach(a => K.D('wood', x + Math.sin(a) * 0.24, Y + 0.3, z + Math.cos(a) * 0.24, 0.05, 0.64, 0.05, WOOD, { outline: 0 })); ball(x, Y + 0.92, z, 0.42, 0x4a5a58); K.batch().add('flat', new THREE.TorusGeometry(0.48, 0.025, 6, 20), G.mx(x, Y + 0.92, z, 0.4, 0, 0.4), GILT, 0); K.solid(x - 0.45, z - 0.45, x + 0.45, z + 0.45, Y, Y + 1.3, { cam: false }); }
    { const x = 6.3, z = -12.4; K.D('flat', x, Y + 0.42, z, 0.85, 0.26, 0.85, 0x2a3a30, { outline: 0.02, ry: 0.5 }); K.D('flat', x + 0.28, Y + 0.9, z + 0.2, 0.2, 1.0, 0.85, 0x223026, { outline: 0.02, ry: 0.5 }); K.solid(x - 0.45, z - 0.45, x + 0.5, z + 0.5, Y, Y + 0.7, { cam: false }); }
    { const r = SC.seeded(5); for (let i = 0; i < 9; i++) K.D('flat', -3 + r() * 6, Y + 0.05, -14.6 + r() * 1.8, 0.24, 0.006, 0.32, 0xb8ac90, { outline: 0, ry: r() * 3 }); } [[-7.4, -18.9], [7.4, -18.9], [-7.4, -13]].forEach((q, i) => { for (let k = 0; k < 5 + i; k++) K.D('flat', q[0] + (k % 2) * 0.05, Y + 0.09 + k * 0.13, q[1], 0.5, 0.12, 0.66, [0x3a1e1a, 0x1e2a22, 0x2a2230][k % 3], { outline: 0, ry: (k % 3 - 1) * 0.08 }); });
    [[-7.93], [7.93]].forEach(q => { K.D('wood', q[0], Y + 4.95, -15.4, 0.2, 0.16, 10.4, TRIM, { outline: 0 }); for (let z = -20.2; z < -10.4; z += 2.45) K.D('wood', q[0], Y + 2.5, z, 0.14, 4.9, 0.12, WOOD, { outline: 0 }); });
    const wb = wall('s', -20.8, Y); [[-5.5, 4.6], [5.5, 4.6]].forEach(q => { paper(wb, q[0], 2.5, q[1], 5); panel(wb, q[0] - q[1] / 2, q[0] + q[1] / 2, 1.1); frame(wb, q[0], 2.7, 1.0, 1.3, 0x3a3028); });
    dust([-7, 0.4, -8, 7, 6, 9], 46); dust([-6, 4, -20, 6, 7.6, -11], 26);
  };

  /* ================= THE LONG NIGHT CHAPEL: tablets and candles in the crypt, glass in the nave ================= */
  D.chapel = function () {
    const STN = 0x6a625a, CUT = 0x1a1714, n0 = wall('n', 0), s0 = wall('s', -30), e0 = wall('e', -10), w0 = wall('w', 20);
    /* a niche with a tablet in it: names worn past reading, candles in some */
    const niche = (w, a, lit) => { w.put('concrete', a, 1.7, 1.7, 2.4, 0.08, STN); w.put('flat', a, 1.66, 1.3, 2.1, 0.03, CUT, { off: 0.095 }); [-0.46, 0.46].forEach((o, i) => w.put('concrete', a + o, 2.98, 1.02, 0.34, 0.08, STN, { r: i ? -0.4 : 0.4 })); w.put('concrete', a, 2.98, 1.0, 0.3, 0.08, STN); w.put('concrete', a, 1.95, 0.86, 1.0, 0.03, 0x8a8478, { off: 0.12 }); for (let i = 0; i < 5; i++) w.put('flat', a, 2.3 - i * 0.16, 0.5 - (i % 2) * 0.14, 0.035, 0.01, 0x4a4640, { off: 0.15 }); w.put('concrete', a, 0.72, 1.5, 0.12, 0.34, STN);
      if (lit) { [-0.42, -0.24, 0.3].forEach((o, i) => { const c = w.at(a + o, 0.78, 0.2); candle(c[0], c[1], c[2], 0.16 + i * 0.07, i !== 1); }); w.wash(a, 1.5, 2.6, 3.0, 0xffb060, 0.4); const p = w.at(a, 0, 0.7); pool(p[0], 0, p[2], 1.5, 0xffb060, 0.16); const l = w.at(a, 1.4, 0.7); G.addLamp(l[0], l[1], l[2], 0xffb060, 0.6, 5, 0.2); } };
    [[-1, 1], [3.4, 0], [7, 1], [11.6, 0]].forEach(q => niche(n0, q[0], q[1])); [[-4.6, 0], [-0.4, 1], [3.8, 0], [8, 1], [12.2, 0], [16.4, 1]].forEach(q => niche(s0, q[0], q[1])); [[-8, 1], [-12, 0], [-16, 1], [-20.5, 0]].forEach(q => niche(e0, q[0], q[1])); [[-16, 0], [-20, 1], [-24, 0], [-28, 1]].forEach(q => niche(w0, q[0], q[1]));
    // pipes that weep, a gutter down the middle of the floor, damp, old iron
    run(e0, -29, -0.6, 4.3); run(e0, -29, -0.6, 4.55, 0x3a3028, 0.07); run(s0, -9.6, 19.6, 4.6, 0x3a3028); pipe(s0, -7, 0, 4.6); pipe(s0, 19, 0, 4.6); pipe(w0, -14.4, 0, 5.4); for (let z = -28.6; z < -1; z += 1.1) if (Math.abs((z + 40) % 4) > 0.3) K.D('flat', 13.4, 0.01, z, 0.28, 0.012, 1.0, 0x1c1a18, { outline: 0 }); drain(13.4, -12, true); drain(13.4, -24.4, true); SC.areaKit.puddles([[-5.5, -11.6, 1.8, 1.2], [1.5, -7, 1.5, 1.1], [9.4, -4.4, 2, 1.3], [-2, -28.4, 2.2, 1]]);
    drip(-5.5, 5.3, -11.6); drip(1.5, 5.3, -7); drip(-8.9, 4.2, -18.6); hook(8.5, 5.4, -12.4, 1.2); hook(1.2, 5.4, -12.2, 0.9); hook(-6, 5.4, -9, 1.1); hook(12.6, 5.4, -18, 1.0);
    // old pews broken up and stacked, and the tools for the crates
    [0, 1, 2].forEach(i => K.D('wood', 18.7 - i * 0.12, 0.25 + i * 0.42, -26.4 + i * 0.1, 0.9, 0.36, 2.6, 0x2e2016, { outline: 0.02, ry: i * 0.06 })); K.solid(18.1, -27.8, 19.4, -25, 0, 1.4, { cam: false }); w0.put('wood', -18, 1.0, 0.09, 1.9, 0.06, 0x4a3828, { r: 0.12 }); w0.put('metal', -18.12, 1.95, 0.4, 0.1, 0.08, IRON); sacks(-9.2, -24.4, 5); e0.solid(-24.9, -24.1, 1.2, 0.7);

    // the nave: long glass down the west side, an altar with its candles, pipes of an organ, lamps on chains
    const N = 6, ne = wall('e', -10, N), nn = wall('s', -30, N), ns = wall('n', 0, N), GL = [0x2c4260, 0x6a2420, 0x7a5828, 0x2a4c44, 0x42305a];
    [-5.4, -11.4, -17.4, -23.4].forEach((z, k) => { ne.put('concrete', z, 4.4, 2.1, 5.8, 0.1, 0x5a524a); for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) ne.put('glow', z + (c - 1) * 0.54, 1.9 + r * 0.68, 0.5, 0.64, 0.02, GL[(r * 2 + c * 3 + k) % 5], { off: 0.115 }); [-0.27, 0.27].forEach(o => ne.put('flat', z + o, 4.3, 0.05, 5.5, 0.03, INK, { off: 0.12 })); for (let r = 0; r < 9; r++) ne.put('flat', z, 1.56 + r * 0.68, 1.6, 0.05, 0.03, INK, { off: 0.12 }); ne.wash(z, 4.2, 4.4, 8, [0x5a7ab0, 0xb06a40, 0x7a6ab0, 0x5a9a88][k], 0.18); quad(Q, [-7.4, N + 0.05, z], [1, 0, 0], [0, 0, -1], [0, 1, 0], 2.4, 1.7, [0x5a7ab0, 0xb06a40, 0x7a6ab0, 0x5a9a88][k], 0.2); });
    [-2.4, -8.4, -14.4, -20.4, -26.4].forEach(z => { ne.put('brick', z, 4.4, 0.7, 8.8, 0.5, 0x564c44); K.D('wood', 0, 14.6, z, 19.6, 0.4, 0.4, 0x24180f, { outline: 0 }); }); for (let i = 0; i < 15; i++) { const h = 3.0 + 2.2 * Math.abs(Math.sin(i * 0.45 + 0.8)); nn.put('metal', -6.6 + i * 0.36, 3.2 + h / 2, 0.24, h, 0.24, 0x7a7468); nn.put('flat', -6.6 + i * 0.36, 3.5, 0.12, 0.08, 0.02, INK, { off: 0.26 }); } nn.put('wood', -4.1, 1.7, 6.0, 3.0, 0.7, 0x2e1e12);
    K.D('wood', 2.6, N + 0.55, -28.4, 3.2, 1.1, 1.0, 0x2e1e12, { outline: 0 }); K.D('flat', 2.6, N + 1.12, -28.3, 3.4, 0.05, 1.3, 0xb8b0a0, { outline: 0 }); K.D('flat', 2.6, N + 0.8, -27.72, 0.9, 0.62, 0.02, 0x7a1810, { outline: 0 }); [-1.3, -0.95, 0.95, 1.3].forEach((o, i) => candle(2.6 + o, N + 1.14, -28.4, 0.34 + (i % 2) * 0.12, true)); G.addLamp(2.6, N + 2, -27.4, 0xffc070, 0.9, 9); nn.wash(2.6, 2.4, 7, 6, 0xffb060, 0.3);
    K.D('flat', -0.6, N + 0.012, -14, 1.2, 0.015, 25, 0x4a1a1c, { outline: 0 }); [[-4.4, -8], [-4.4, -18], [4.6, -8], [4.6, -20]].forEach(q => lantern(q[0], 14.6, q[1], 4.6, 0xffc070)); [-7.6, 6.8].forEach(x => { ns.put('flat', x, 4.4, 1.0, 3.2, 0.03, 0x5a1c18); ns.put('metal', x, 6.05, 1.2, 0.06, 0.08, 0x8a7a4a); });

    // the vestry: boards half way up the brick, a high window, a hymn board, pegs, a radiator, a rug, candles on the desk
    const V = 6, vn = wall('n', 0, V), vs = wall('s', -14, V), vw = wall('w', 20, V), ve = wall('e', 10.2, V);
    const boards = (w, a0, a1) => { w.put('wood', (a0 + a1) / 2, 0.62, a1 - a0, 1.24, 0.03, 0x2e2016); w.put('wood', (a0 + a1) / 2, 1.27, a1 - a0, 0.07, 0.08, 0x3e2c1e); for (let a = a0 + 0.3; a < a1; a += 0.42) w.put('flat', a, 0.62, 0.025, 1.2, 0.01, 0x1a120c, { off: 0.045 }); }; boards(vn, 10.4, 19.8); boards(vs, 14.6, 19.8); boards(vw, -13.8, -4.2); boards(vw, -1.8, -0.2); boards(ve, -4.8, -0.2);
    vn.put('concrete', 16.6, 2.7, 1.5, 2.0, 0.08, 0x5a524a); vn.put('glow', 16.6, 2.7, 1.2, 1.7, 0.02, 0x33405a, { off: 0.09 }); [-0.3, 0, 0.3].forEach(o => vn.put('flat', 16.6 + o, 2.7, 0.04, 1.7, 0.02, INK, { off: 0.112 })); [-0.5, 0, 0.5].forEach(o => vn.put('flat', 16.6, 2.7 + o, 1.2, 0.04, 0.02, INK, { off: 0.112 })); vn.wash(16.6, 2.6, 3.8, 4.4, 0x7a90c0, 0.16);
    ve.put('wood', -2.6, 2.5, 0.8, 1.3, 0.05, 0x24180f); ['12', '40', '7'].forEach((t, i) => K.sign(t, 10.29, V + 2.86 - i * 0.36, -2.6, PI / 2, 0.5, 0.26, '#d8d2c0', '#1c140e')); vn.put('metal', 19.0, 0.45, 1.0, 0.75, 0.16, 0x5a564e); for (let i = 0; i < 6; i++) vn.put('metal', 18.6 + i * 0.16, 0.45, 0.09, 0.82, 0.2, 0x6a665c);
    vs.put('wood', 17.2, 2.7, 1.1, 1.3, 0.05, 0x4a3420); vs.put('flat', 17.2, 2.7, 0.9, 1.1, 0.02, 0x2a241e, { off: 0.055 }); vs.put('flat', 17.2, 2.8, 0.3, 0.42, 0.01, 0x6a5a48, { off: 0.076 }); sconce(vs, 15.8, 2.5, WARM, 0.3, 0.6); sconce(vw, -12.4, 2.4, WARM, 0.3, 0.6); bills(vn, 14.9, 2.4, 1, 71);
    K.D('flat', 12.6, V + 0.012, -5.6, 3.6, 0.016, 2.6, 0x3a1a1c, { outline: 0 }); [[-6.8], [-4.4]].forEach(z => K.D('flat', 12.6, V + 0.022, z[0], 3.4, 0.006, 0.07, 0x8a6e34, { outline: 0 })); candle(11.5, V + 0.82, -1.5, 0.22, true); candle(13.5, V + 0.82, -2.9, 0.16, true); for (let i = 0; i < 4; i++) K.D('flat', 13.5, V + 0.86 + i * 0.07, -1.5, 0.3, 0.06, 0.42, [0x3a1e1a, 0x1e2a22, 0x2a2230, 0x4a3a24][i], { outline: 0, ry: i * 0.1 });
    dust([-8, 7, -26, 8, 13, -2], 40); dust([10.6, 6.4, -13, 19.6, 10, -0.6], 18);
  };

  /* ================= CANAL STREET ================= */
  D.canal = function () {
    const n = wall('s', -16.26), s = wall('n', 16.26), F = SC.flags || {};
    // the north side: the cafe, the arches, the chapel, the terrace, the lock-keeper's
    [-42.5, -22.8].forEach(a => pipe(n, a, 0, 11.4)); doorway(n, -28.0, 2.3, 0x24302a); bills(n, -24.6, 1.7, 3, 101); sconce(n, -26.6, 2.6, WARM, 0.34, 0.6); meter(n, -37.6, 1.4); vent(n, -39.8, 2.5, true); painted(n, -40, 1.5, 3.2, 1.6, ['PALACE CAFE', 'SOUP & COFFEE'], '#b8b09a', 0.4);
    [[-40, 5.2, 0], [-35.6, 5.2, 0xffcf90, 1], [-29.4, 8.4, 0xffcf90], [-25, 5.2, 0xd8c8a0, 1]].forEach(q => win(n, q[0], q[1], 1.2, 1.7, q[2], q[3]));
    { const pr = wall('s', -16.3); bills(pr, -20.6, 1.7, 3, 102); bills(pr, -13.1, 1.6, 2, 103); sconce(pr, -19.5, 3.3, 0xffc98a, 0.4, 0); sconce(pr, -14.5, 3.3, 0xffc98a, 0.4, 0); pipe(pr, -22.0, 0, 6.8); }
    { const c = wall('s', -16.3); [-6.6, 7.0].forEach(a => { c.put('concrete', a, 5.0, 1.5, 3.6, 0.1, 0x4a4238); for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) c.put('glow', a + (k - 0.5) * 0.52, 3.7 + r * 0.64, 0.48, 0.6, 0.02, [0x4e2019, 0x5e4220, 0x2c2e48][(r + k * 2) % 3], { off: 0.12 }); c.wash(a, 5, 3.6, 6, 0xa05a30, 0.16); });
      [2.9, -1.9].forEach((a, i) => { c.put('wood', a, 1.65, 0.62, 0.9, 0.05, 0x2a1c14); c.put('flat', a, 1.65, 0.48, 0.74, 0.01, 0x5a5446, { off: 0.065 }); for (let k = 0; k < 6; k++) c.put('flat', a, 1.92 - k * 0.1, 0.36 - (k * 7 % 3) * 0.06, k ? 0.025 : 0.05, 0.005, INK, { off: 0.078 }); }); for (let x = -9.6; x < 12; x += 0.9) c.put('brick', x, 3.55, 0.55, 0.2, 0.09, 0x564c44); [-3.6, 4.6].forEach(a => c.put('brick', a, 0.25, 1.6, 0.5, 0.2, 0x4a4138)); candle(3.0, 0.33, -15.8, 0.2, true); candle(3.25, 0.33, -15.72, 0.13, true); candle(-1.9, 0.33, -15.74, 0.18, true); }
    [15, 20, 25].forEach((x, i) => { n.put('flat', x, 2.66, 0.9, 0.26, 0.03, i === 1 ? 0x12151c : 0x2a241c, { off: 0.05 }); n.put('metal', x + 0.72, 1.9, 0.24, 0.16, 0.02, 0x8a7a4a); }); sconce(n, 21.1, 2.5, WARM, 0.34, 0.6); sconce(n, 26.1, 2.5, WARM, 0.34, 0.6); pipe(n, 12.4, 0, 8.8); pipe(n, 29.4, 0, 8.8);
    [[17.5, 1.7, 0], [22.6, 1.7, 0xffcf90, 1], [27.4, 1.7, 0], [14.4, 5.4, 0xffcf90, 1], [18.6, 5.4, 0], [27, 5.4, 0xd8c8a0]].forEach(q => win(n, q[0], q[1], 1.1, 1.4, q[2], q[3])); [17.5, 27.4].forEach(x => { n.put('wood', x, 0.82, 1.3, 0.18, 0.24, OAK); for (let i = 0; i < 6; i++) K.D('flat', x - 0.5 + i * 0.2, 1.0, -16.12, 0.14, 0.2, 0.14, i % 2 ? 0x34483a : 0x7a4038, { outline: 0, ry: i }); });
    [[20.7, -15.6], [20.9, -15.5]].forEach(p => { K.cyl('flat', p[0], 0.46, p[1], 0.05, 0.06, 0.24, 0xb8b4a8, { seg: 8, outline: 0 }); }); bin(18.7, -15.8, 0.14); bin(28.4, -15.85, 0.14);
    ring(32.4, 1.7, -16.14, 0.36, 0.08, 0xa89c88); [0.4, 2.0, 3.5].forEach(a => n.put('flat', 32.4 + Math.sin(a) * 0.36, 1.7 + Math.cos(a) * 0.36, 0.14, 0.14, 0.19, 0x7a2420)); n.put('wood', 33.5, 1.6, 0.06, 2.6, 0.06, 0x5a4630, { r: 0.05 }); n.put('wood', 40.9, 1.7, 1.2, 1.5, 0.05, 0x24180f); K.sign('HIGH WATER 6.10', 40.9, 1.95, -16.16, 0, 1.0, 0.24, '#d8d2c0', '#1c1c20'); K.sign('LOW WATER 12.55', 40.9, 1.6, -16.16, 0, 1.0, 0.24, '#d8d2c0', '#1c1c20'); pipe(n, 42.4, 0, 6.3); [36.4, 37.0].forEach(x => K.cyl('flat', x, 0.3, -15.9, 0.18, 0.13, 0.3, 0x7a4a38, { seg: 8, outline: 0.01 }));
    // the gap beside the chapel: a lamp, washing, bins, a gate at the far end
    { const e = wall('e', -11.6), w = wall('w', -10); sconce(e, -19.4, 2.7, WARM, 0.36, 0.7); pipe(e, -24, 0, 6.8); pipe(w, -21.4, 0, 9); run(w, -34, -22, 2.9); vent(e, -27.6, 2.2, true); sconce(w, -29, 2.6, WARM, 0.3, 0.5); laundry([-11.6, 5.8, -20.6], [-10, 5.7, -20.9], 31); laundry([-11.6, 6.2, -25.6], [-10, 6.0, -25.2], 32); bin(-11.25, -22.4); bin(-11.25, -23.0); litter([[-10.8, -20], [-10.7, -26]]); drain(-10.8, -18.2, true); drip(-10.3, 6, -27, 0); }

    // the south side: the diner, the stand of iron under the el, the laundry, the rope works, a boat repairer
    [-42.4, -22.7].forEach(a => pipe(s, a, 0, 7.6)); s.put('glow', -32, 2.74, 13.4, 0.05, 0.05, 0xff9a50, { off: 0.1 }); s.put('glow', -32, 0.6, 13.4, 0.04, 0.05, 0xb06a38, { off: 0.1 }); s.wash(-32, 2.6, 15, 2.6, 0xff9a50, 0.24); sconce(s, -24.2, 2.6, WARM, 0.34, 0.6); vent(s, -23.6, 1.0, true); bin(-25.1, 15.9, 0.14); bin(-24.4, 15.95, 0.14); [[-39, 5.4, 0xffcf90, 1], [-34, 5.4, 0], [-28, 5.4, 0xd8c8a0], [-25, 5.4, 0]].forEach(q => win(s, q[0], q[1], 1.2, 1.6, q[2], q[3])); s.put('wood', -40.2, 1.5, 1.0, 1.3, 0.05, 0x24180f); K.sign('HASH 15c · PIE 10c', -40.2, 1.6, 16.16, PI, 0.9, 0.3, '#e8e2d0', '#15161a');
    { const u = wall('n', 19.46); painted(u, -17, 3.0, 7.4, 2.6, ['ORDWAY', 'ROPE · TAR · TWINE'], '#a89c84', 0.34); sconce(u, -13.8, 2.6, WARM, 0.36, 0.8); pipe(u, -21, 0, 6); bills(u, -19.2, 1.5, 3, 104); u.put('metal', -15.4, 1.2, 1.3, 2.2, 0.08, 0x2c3436); run(u, -20.8, -12.8, 4.9);
      K.crateStatic(-19.9, 18.7, 0.9); K.crateStatic(-20.0, 18.8, 0.7, 0.9, 0x8a6a48); sacks(-18.4, 18.9, 4); K.D('flat', -14.0, 0.06, 18.6, 0.9, 0.1, 1.5, 0x4a4438, { outline: 0, ry: 0.12 }); K.D('flat', -14.0, 0.14, 19.1, 0.5, 0.12, 0.3, 0x6a6454, { outline: 0 }); litter([[-16, 17.4], [-19, 16.6]]); drain(-17, 14.7); lantern(-17, 6.7, 17, 0.8); }
    pipe(s, -8.2, 0, 10.6); pipe(s, 9.6, 0, 10.6); vent(s, 5.4, 2.3, true); vent(s, -5.2, 2.3, true); bills(s, 7.6, 1.6, 2, 105); meter(s, -6.6, 1.3); sconce(s, 8.8, 2.7, 0xcfe6ff, 0.28, 0); s.wash(0, 1.6, 12, 5, 0xb8d0e8, 0.2); quad(Q, [0, 0.17, 14.6], [1, 0, 0], [0, 0, -1], [0, 1, 0], 11, 5, 0xb8d0e8, 0.16);
    [[-6, 5.6, 0xffcf90, 1], [-1.6, 5.6, 0], [3, 5.6, 0xd8c8a0, 1], [7.4, 5.6, 0], [-3.8, 8.6, 0], [1, 8.6, 0xffcf90], [5.4, 8.6, 0xffcf90, 1]].forEach(q => win(s, q[0], q[1], 1.15, 1.6, q[2], q[3]));
    swing(-7.4, 3.0, 15.7, g => { part(g, bx(1.0, 0.05, 0.05), IRON, 0, 0, 0); part(g, bx(0.86, 0.56, 0.05), 0x24303a, 0, -0.36, 0); part(g, bx(0.7, 0.06, 0.07), 0xcfe6ff, 0, -0.26, 0, true); part(g, bx(0.5, 0.06, 0.07), 0xcfe6ff, 0, -0.42, 0, true); }, 0.05, 1.3, PI / 2);
    pipe(s, 10.4, 0, 6.6); pipe(s, 29.6, 0, 6.6); sconce(s, 20, 2.7, WARM, 0.4, 0.8); bills(s, 12.6, 1.6, 3, 106); [[18.3, 15.85], [18.6, 15.5]].forEach((p, i) => { for (let k = 0; k < 3 - i; k++) ring(p[0], 0.24 + k * 0.14, p[1], 0.36, 0.08, 0x8a7a58, PI / 2); }); [[21.9, 15.8]].forEach(p => { K.cyl('wood', p[0], 0.5, p[1], 0.5, 0.5, 0.1, 0x5a4630, { seg: 14, outline: 0.01 }); K.cyl('flat', p[0], 0.32, p[1], 0.28, 0.28, 0.34, 0x8a7a58, { seg: 12, outline: 0 }); K.cyl('wood', p[0], 0.2, p[1], 0.5, 0.5, 0.1, 0x5a4630, { seg: 14, outline: 0.01 }); K.solid(p[0] - 0.42, p[1] - 0.42, p[0] + 0.42, p[1] + 0.42, 0, 0.56, { cam: false }); });
    s.put('metal', 24, 5.6, 0.2, 0.2, 1.7, IRON); hook(24, 5.5, 14.8, 1.7); [[13, 5.2, 0], [27.4, 5.2, 0xffcf90, 1]].forEach(q => win(s, q[0], q[1], 1.1, 1.4, q[2], q[3]));
    shutter(s, 35.2, 3.6, 2.7, 0x3a4040); K.sign('BOATS REPAIRED', 35.2, 3.62, 16.0, PI, 3.0, 0.42, '#d8d2c0', '#15161a'); sconce(s, 38.4, 2.7, WARM, 0.36, 0.7); pipe(s, 42.4, 0, 8.6); pipe(s, 30.6, 0, 8.6); [[32, 5.8, 0], [36.5, 5.8, 0xffcf90, 1], [40.5, 5.8, 0]].forEach(q => win(s, q[0], q[1], 1.2, 1.6, q[2], q[3])); bills(s, 40.6, 1.6, 2, 107);
    { const x = 40, z = 15.0; [-1.0, 1.0].forEach(o => K.D('wood', x + o, 0.4, z, 0.1, 0.55, 0.9, OAK, { outline: 0 })); [[0, 0.98, 0.5], [0.24, 0.9, 0.3], [-0.24, 0.9, 0.3], [0.44, 0.74, 0.2], [-0.44, 0.74, 0.2]].forEach(q => K.D('wood', x, q[1] - 0.06, z + q[0], 3.0 - Math.abs(q[0]) * 1.2, 0.1, q[2], 0x4a4030, { outline: 0, rx: q[0] * 1.3 })); K.D('wood', x, 1.0, z, 3.1, 0.1, 0.08, 0x2a2018, { outline: 0 }); K.solid(x - 1.5, z - 0.6, x + 1.5, z + 0.6, 0.1, 1.05, { cam: false }); }

    // along the water: seats with their backs to it, bollards, mooring rings, life-rings on posts; wires over the cut
    bench(1.5, 5.0, 0); bench(10.2, 5.0, 0); bench(33.4, 5.0, 0); bench(-33.6, -5.0, PI); bench(17.0, -5.0, PI);
    [-39, -20.6, -11, 5.6, 20.4, 40].forEach(x => [-3.98, 3.98].forEach(z => { K.cyl('metal', x, 0.2, z * 1.02, 0.13, 0.16, 0.36, 0x23262c, { seg: 8, outline: 0 }); ring(x + 0.7, -0.5, z - Math.sign(z) * 0.02, 0.14, 0.025, 0x4a4e54); }));
    [[7.2, 4.6], [-10, -4.6]].forEach(p => { K.D('wood', p[0], 0.8, p[1], 0.1, 1.6, 0.1, 0x4a4844, { outline: 0 }); ring(p[0], 1.35, p[1] + Math.sign(p[1]) * 0.1, 0.3, 0.07, 0xa89c88); });
    [[-12, 5.0], [6, 5.4], [35, 5.2]].forEach((p, i) => { wire([p[0], p[1] + 0.6, -14.5 + i * 0.3], [p[0] + 1.4, p[1], 15.2], 0.9, SOOT, 0.03); });
    [[-24, -11.2], [2.6, 10.6], [24.6, -10.8], [32, 10.6]].forEach(p => manhole(p[0], p[1])); [-30, -8, 11, 30].forEach(x => { drain(x, -13.7); drain(x + 2, 13.7); }); litter([[-39, -13], [11, 13.4], [38.6, -8.6], [-39.4, 8], [30, -13.4]]);
    // the fences at either end, pasted over; and what is painted high on the chapel's flank and the bank
    { const fw = wall('e', -40.6), fe = wall('w', 40.6); bills(fw, -13.4, 1.4, 2, 108); bills(fw, 7.2, 1.4, 3, 109); bills(fe, -12.6, 1.4, 3, 110); bills(fe, -7, 1.4, 2, 111); bills(fe, 14, 1.4, 1, 112); }
    chimneySmoke(-30, 13.4, -26); chimneySmoke(24, 10.4, -26); chimneySmoke(4, 12.6, 26);
    moths([[-36, 5.5, -6.9], [-4, 5.5, 6.9], [13, 5.5, -6.9], [-17, 6.2, 10]]);
    drip(-19.6, 6.7, 6.2); drip(-14.4, 6.7, -8.4); drip(-17.4, 6.7, 12.6);
  };
  function chimneySmoke(x, y, z) { puffs(x, y, z, null, true); }

  /* ================= UNDER THE ARCHES, AND BELL LANE ================= */
  D.market = function () {
    const w = wall('e', -7.2), e = wall('w', 7.2), LAMP = 0xffc98a;
    // both walls: a bank of pipes at the spring of the vault, conduit, and lamps on the brick between the stalls
    [w, e].forEach(q => { run(q, -58, 0.2, 3.7, 0x2e2a28, 0.14); run(q, -58, 0.2, 3.95, 0x3a3028, 0.08); [-1.4, -14.6, -37.6, -47.6, -57].forEach(z => pipe(q, z, 0, 3.7)); });
    [[w, -3.2], [w, -12.4], [w, -18.4], [w, -22.6], [w, -32], [w, -37], [w, -48.8], [w, -55.2], [e, -4.4], [e, -11.8], [e, -23], [e, -28], [e, -39.4], [e, -44], [e, -53.4]].forEach((q, i) => sconce(q[0], q[1], 2.7, LAMP, 0.38, i % 2 ? 0.6 : 0));
    // west: closed shops, their bills, buckets of flowers nobody has sold, carpets rolled against the wall
    shutter(w, -15.0, 3.4, 2.3, 0x3c3a36); shutter(w, -20.4, 3.0, 2.3, 0x2f3a3a); bills(w, -12.4 + 0.0, 1.3, 1, 201); bills(w, -17.6, 1.4, 1, 202); bills(w, -3.2, 1.3, 2, 203); bills(w, -39.2, 1.4, 1, 204);
    { const r = SC.seeded(33); for (let i = 0; i < 6; i++) { const x = -6.85 + (i % 2) * 0.45, z = -35.6 + i * 0.5; K.cyl('metal', x, 0.2, z, 0.19, 0.14, 0.4, 0x5a5e64, { seg: 8, outline: 0.01 }); for (let k = 0; k < 6; k++) { const a = r() * 6, o = r() * 0.16; K.D('flat', x + Math.sin(a) * o, 0.55 + r() * 0.1, z + Math.cos(a) * o, 0.02, 0.36, 0.02, 0x3a5030, { outline: 0 }); K.D('flat', x + Math.sin(a) * o * 1.5, 0.74 + r() * 0.12, z + Math.cos(a) * o * 1.5, 0.12, 0.09, 0.12, [0xb8b0a4, 0x8a4a48, 0xa8904a][(i + k) % 3], { outline: 0, ry: a }); } } w.solid(-35.9, -32.8, 0.75, 0.5); K.sign('FLOWERS', -7.14, 1.9, -34.4, PI / 2, 1.6, 0.36, '#ffd59a', '#15100c'); }
    for (let i = 0; i < 6; i++) K.cyl('flat', -6.95 + (i % 2) * 0.14, 1.05, -50.4 - i * 0.34, 0.14, 0.14, 2.1, [0x5a2a28, 0x3a4a44, 0x5a4a34, 0x34384a][i % 4], { seg: 8, outline: 0.01, rz: 0.1 + (i % 3) * 0.03 }); w.solid(-52.4, -50.1, 0.5, 1.6); bills(w, -54.0, 1.4, 1, 205); [[-6.7, -56.4], [-6.0, -57.2]].forEach(p => { K.cyl('wood', p[0], 0.45, p[1], 0.32, 0.32, 0.9, 0x5a4630, { seg: 10, outline: 0.02 }); [0.2, 0.7].forEach(y => K.cyl('metal', p[0], y, p[1], 0.335, 0.335, 0.05, IRON, { seg: 10, outline: 0 })); K.solid(p[0] - 0.3, p[1] - 0.3, p[0] + 0.3, p[1] + 0.3, 0, 0.9, { cam: false }); });
    // east: the paper stand, crates of greens, cages with one bird awake, keys cut while you wait, baskets
    { K.B('wood', 5.9, -4.0, 7.2, -1.2, 0, 1.0, 0x2e3a34, { outline: 0.02, s: { cam: false } }); for (let i = 0; i < 6; i++) K.D('flat', 6.2 + (i % 2) * 0.55, 1.05 + (i % 3) * 0.03, -3.6 + (i >> 1) * 0.9, 0.42, 0.08 + (i % 3) * 0.05, 0.6, 0xa8a08c, { outline: 0, ry: (i % 3 - 1) * 0.1 }); K.sign('LATE CITY FINAL', 7.12, 1.75, -2.6, -PI / 2, 2.0, 0.34, '#e8e2d0', '#15161a'); bills(e, -6.2, 1.4, 2, 206); }
    K.crateStatic(6.6, -9.4, 0.8, 0, 0x7a6244); K.crateStatic(6.6, -10.3, 0.8, 0, 0x8a6a48); K.crateStatic(6.65, -9.8, 0.7, 0.8, 0x7a6244); { const r = SC.seeded(44); for (let i = 0; i < 16; i++) ball(6.35 + r() * 0.5, 0.86 + (Math.abs(i % 8 - 4) < 2 ? 0.7 : 0), -10.6 + (i % 8) * 0.2, 0.1, i % 2 ? 0x44583a : 0x5a6a40); } shutter(e, -14, 2.6, 2.3, 0x3c3a36);
    { const cage = (x, y, z, bird) => { K.D('wood', x, y, z, 0.62, 0.05, 0.62, OAK, { outline: 0 }); K.D('wood', x, y + 0.6, z, 0.62, 0.04, 0.62, OAK, { outline: 0 }); for (let i = -2; i <= 2; i++) [[i * 0.14, 0.29], [i * 0.14, -0.29], [0.29, i * 0.14], [-0.29, i * 0.14]].forEach(o => K.D('flat', x + o[0], y + 0.3, z + o[1], 0.012, 0.58, 0.012, 0x6a665c, { outline: 0 })); K.D('wood', x, y + 0.26, z, 0.5, 0.02, 0.02, OAK, { outline: 0 });
        if (bird) { const g = new THREE.Group(); part(g, bx(0.08, 0.09, 0.14), 0xb89a4a, 0, 0.05, 0); part(g, bx(0.05, 0.02, 0.1), 0x8a7238, 0, 0.05, -0.11); bake(g); const h = new THREE.Group(); part(h, bx(0.06, 0.06, 0.06), 0xb89a4a, 0, 0, 0); part(h, bx(0.02, 0.015, 0.04), 0x5a4020, 0, 0, 0.045); bake(h); h.position.set(0, 0.12, 0.07); g.add(h); g.position.set(x, y + 0.27, z); G.scene.add(g); let nx = x, hop = 0, wait = 1; W.dyn.push((t, dt) => { wait -= dt || 0; h.rotation.y = Math.sin(t * 2.3) > 0.4 ? 0.7 : Math.sin(t * 1.1) > 0 ? -0.6 : 0; if (wait < 0) { wait = R(0.6, 3); nx = x + R(-0.17, 0.17); hop = 1; } if (hop > 0) { hop = Math.max(0, hop - (dt || 0) * 5); g.position.x += (nx - g.position.x) * 0.4; g.position.y = y + 0.27 + Math.sin(hop * PI) * 0.06; g.rotation.y = nx > x ? 0.9 : -0.9; } }); } };
      cage(6.75, 0.03, -24.6); cage(6.75, 0.03, -25.4); cage(6.75, 0.72, -25.0, true); cage(6.75, 0.72, -25.8, true); cage(6.75, 0.03, -26.2); cage(6.75, 1.4, -25.4); e.solid(-26.6, -24.2, 0.8, 1.5); K.sign('SONGBIRDS', 7.12, 2.45, -25.4, -PI / 2, 1.8, 0.34, '#ffd59a', '#15100c'); }
    shutter(e, -41.6, 3.2, 2.3, 0x34383c); K.sign('KEYS CUT', 6.9, 2.95, -41.6, -PI / 2, 1.9, 0.38, '#ffd59a', '#15100c'); bills(e, -38.2, 1.4, 1, 207); bills(e, -45.2, 1.4, 1, 208);
    [[6.7, -54.8, 0.36], [6.75, -55.6, 0.3], [6.1, -55.3, 0.26]].forEach(p => { K.cyl('wood', p[0], 0.28, p[1], p[2], p[2] * 0.75, 0.55, 0x6a5030, { seg: 10, outline: 0.02 }); K.solid(p[0] - 0.28, p[1] - 0.28, p[0] + 0.28, p[1] + 0.28, 0, 0.55, { cam: false }); }); bills(e, -56.6, 1.4, 1, 209);
    // over the aisle: strings of flags, lanterns, hams on hooks by the pies; from the vault, a drip or two
    [-9, -21.6, -32.6, -44.4, -54].forEach((z, i) => { wire([-6.4, 4.9, z], [6.4, 4.9, z + 0.8], 0.5); for (let k = 1; k < 15; k++) { const u = k / 15; K.D('flat', -6.4 + u * 12.8, 4.72 - Math.sin(PI * u) * 0.5, z + u * 0.8, 0.3, 0.26, 0.015, [0x6a2c28, 0x9a9078, 0x34484a, 0x7a6230][(k + i) % 4], { outline: 0, rz: 0.785 }); } });
    [[-3.6, -13], [3.4, -21.8], [-3.4, -34], [3.6, -44.6], [-3.4, -52.8]].forEach(p => lantern(p[0], 5.7, p[1], 1.8, LAMP)); [-49.8, -49.2, -47.2, -46.6].forEach(z => swing(4.5, 2.6, z, g => { part(g, bx(0.02, 0.4, 0.02), SOOT, 0, -0.2, 0); const h = part(g, new THREE.IcosahedronGeometry(0.16, 1), 0x7a4a38, 0, -0.56, 0); h.scale.set(0.85, 1.4, 0.85); }, 0.05, 1.2));
    puffs(4.7, 1.3, -48.2); puffs(-4.8, 1.4, -8.1); [[-1.2, -8], [3.0, -39], [-4.4, -47.6], [1.4, -56]].forEach(p => { drip(p[0], 6.2, p[1]); SC.areaKit.puddles([[p[0], p[1], 1.3, 0.9]]); });
    [-7, -27.6, -41, -54].forEach(z => drain(1.3, z, true)); litter([[-3.6, -11.4], [3.4, -14], [-3.8, -22.6], [3.2, -29], [-3.6, -40.6], [3.4, -46], [2.4, -55]]); sacks(-6.6, -23.0, 4); sacks(6.6, -30.0 + 0.7, 3, 0x7a6a4c);
    moths([[0, 4.2, -6], [0, 4.2, -34], [4, 2.3, -18]]);

    // Bell Lane: down-pipes, windows over it with people in them, washing across, bins, bills, a fire-bucket
    const lw = wall('e', -8.2), le = wall('w', 9.6), ln = wall('s', -74.4), ls = wall('n', -59.2);
    [-60.4, -73.6].forEach(z => pipe(lw, z, 0, 9)); pipe(le, -60, 0, 11.6); pipe(le, -72.6, 0, 11.6); pipe(ln, -7.4, 0, 9); pipe(ln, 8.8, 0, 9); [[lw, -66, 5.4, 0xffcf90, 1], [lw, -71, 5.4, 0], [lw, -61.8, 5.8, 0xd8c8a0], [ln, -4.4, 5.6, 0], [ln, -0.8, 5.6, 0xffcf90, 1], [ln, 6.6, 5.6, 0]].forEach(q => win(q[0], q[1], q[2], 1.1, 1.5, q[3], q[4])); doorway(ln, -4.4, 2.2, 0x24302a); sconce(ln, 0.6, 2.8, WARM, 0.4, 0.7); bills(ln, -1.6, 1.6, 2, 210); bills(ln, 6.4, 1.6, 3, 211); bills(le, -70.4 + 8.4, 1.6, 2, 212); vent(lw, -65.0, 1.2, true); meter(lw, -72.4, 1.4); bills(lw, -68.8 + 0.2, 1.9, 1, 213); bills(ls, -5.2, 1.6, 2, 214); sconce(ls, 4.2, 2.7, WARM, 0.36, 0.6);
    [-6.4, 5.0].forEach(x => { le.put('concrete', -61.4 + (x > 0 ? -10 : 0) - 0.6, 5.6, 1.3, 3.0, 0.08, 0x4a4238); }); laundry([-8.1, 6.6, -69.4], [9.5, 6.9, -68.8], 51); laundry([-8.1, 5.4, -62.6], [9.5, 5.8, -61.4], 52); bin(-7.8, -73.0); bin(9.2, -73.4); drain(-2, -73.9); manhole(2.6, -65.2); litter([[-7.2, -64], [8.6, -62], [0, -73.6]]); chimneySmoke(-2, 10, -78);
  };

  /* ================= FRIDAY'S BLOCK: the walls of the wharf, the lanes behind it, the hooks in the cold store ================= */
  D.block = function () {
    const COOL = 0xcfe0f0;
    // Ferry Street, south side: down-pipes, people at home over the shops, bills between the windows
    { const s = wall('n', 17.96); [-39.4, -19.8, -4.2, 4.2, 21, 44].forEach(x => pipe(s, x, 0.15, 9)); [[-36, 5.6, 0xffcf90, 1], [-31, 5.6, 0], [-26, 5.6, 0xd8c8a0, 1], [-21.6, 8.4, 0xffcf90], [-14, 5.6, 0xffcf90, 1], [-9, 5.6, 0], [-9.6, 8.4, 0xffcf90, 1], [8, 5.6, 0], [13, 5.6, 0xffcf90, 1], [18, 5.6, 0], [26, 5.6, 0xd8c8a0], [35, 5.6, 0xffcf90, 1], [40, 5.6, 0]].forEach(q => win(s, q[0], q[1], 1.2, 1.6, q[2], q[3])); bills(s, -38.6 + 0.0, 1.7, 1, 301); bills(s, -7.6, 1.8, 1, 302); bills(s, 43, 1.7, 1, 303); }
    // the cold store's long side on the street: a lamp or two, vents breathing, its name nearly gone
    { const n = wall('s', 6.06); [-31.4, -14.6, 5.4].forEach(x => pipe(n, x, 0.15, 8.2)); painted(n, -8, 4.4, 11, 2.4, ['GANTRY COLD STORE'], '#c8ccd0', 0.4); [-20.6, -11.4, 2.4].forEach(x => sconce(n, x, 3.2, COOL, 0.3, 0)); vent(n, -17.4, 2.2, true); vent(n, -3.4, 2.2, true); run(n, -14.4, 5.2, 6.9, 0x4a4e54, 0.16); bills(n, -22.9, 1.8, 2, 304); bills(n, -6.4, 1.8, 3, 305); meter(n, 1.0, 1.4); [-21, 0.4].forEach(x => drain(x, 8.3)); }
    { const y = wall('s', 6.0); bills(y, 8.4, 1.8, 3, 306); bills(y, 25, 1.7, 2, 307); }
    // the passage behind the cold store, and the Cut: lamps, pipes, bins, washing three floors up, a drip
    { const a = wall('n', -20), b = wall('s', -22), c = wall('e', -10), m = wall('w', -2), z0 = wall('s', -46); sconce(a, -24, 3.0, COOL, 0.32, 0.6); sconce(a, -6, 3.0, COOL, 0.32, 0.6); sconce(b, 12, 3.0, WARM, 0.32, 0.5); [-30.6, -16, -1].forEach(x => pipe(a, x, 0, 8.2)); [-28.6, -13.4, 4, 20].forEach(x => pipe(b, x, 0, 9)); vent(a, -11.4, 2.0, true); bills(b, -20.4, 1.6, 3, 308); bills(b, 8, 1.6, 2, 309); run(a, -31, -1, 4.6, 0x4a4e54, 0.14);
      win(b, -24.6, 5.6, 1.1, 1.5, 0xffcf90, true); win(b, -16.4, 5.6, 1.1, 1.5, 0); win(c, -26.4, 5.6, 1.1, 1.5, 0xffcf90, true); win(c, -32, 5.6, 1.1, 1.5, 0); win(m, -28, 5.6, 1.1, 1.5, 0xd8c8a0, true); win(m, -39.6, 5.6, 1.1, 1.5, 0); pipe(c, -23, 0, 9); pipe(m, -24.4, 0, 9); pipe(m, -42, 0, 9); sconce(m, -31, 2.9, WARM, 0.34, 0.6); sconce(c, -44.4, 2.9, WARM, 0.34, 0.6); doorway(m, -36, 2.2, 0x2a1c14); bills(z0, -6, 1.6, 4, 310); laundry([-10, 6.4, -30.4], [-2, 6.6, -30], 61); laundry([-10, 7.4, -39.4], [-2, 7.2, -40], 62); bin(-9.6, -34.4); bin(-9.6, -35.1); bin(-2.45, -26.4); manhole(-5.8, -24.2); drain(-6, -41, false); litter([[-8.6, -32], [-3.2, -39], [-6.4, -44.2], [-26, -21], [2, -21]]); drip(-9.4, 8.6, -28.8); }
    // Salt Lane, in from the quay
    { const n = wall('s', -11), s = wall('n', -6); pipe(n, 33, 0, 5.8); pipe(n, 45, 0, 5.8); pipe(s, 38, 0, 5.8); sconce(n, 36, 2.8, WARM, 0.34, 0.6); sconce(s, 43.4, 2.8, WARM, 0.34, 0.5); bills(n, 40, 1.6, 3, 311); bills(s, 35, 1.6, 2, 312); vent(s, 40.6, 1.0, true); win(n, 43, 4.8, 1.0, 1.2, 0xffcf90, true); win(n, 38.4, 4.8, 1.0, 1.2, 0); win(s, 34, 4.8, 1.0, 1.2, 0xd8c8a0); drain(38, -8.5); bin(33.0, -6.4); litter([[35, -10], [44, -7]]); laundry([39.6, 5.4, -11], [40, 5.5, -6], 63); }
    // the yard: what is painted on its east wall, a lamp, rope and pallets against it
    { const e = wall('w', 32); painted(e, -21, 4.0, 9, 2.2, ['GANTRY WHARF CO.'], '#b8c0c4', 0.4); sconce(e, -17, 3.0, COOL, 0.32, 0.5); pipe(e, -29, 0, 5.8); pipe(e, -12, 0, 5.8); [0, 1, 2, 3].forEach(i => K.D('wood', 31.2, 0.08 + i * 0.16, -25.4 + (i % 2) * 0.06, 1.2, 0.12, 1.2, 0x6a5438, { outline: 0.01 })); K.solid(30.6, -26, 31.8, -24.8, 0, 0.7, { cam: false }); [0, 1, 2].forEach(k => ring(31.2, 0.8 + k * 0.13, -25.4, 0.34, 0.075, 0x8a7a58, PI / 2)); drain(20, -12, true); manhole(12, 2.6); }
    // the alley he died in: wires, a drip, washing
    laundry([-3.4, 7.2, 33.2], [3.4, 7.6, 33.6], 64); laundry([-3.4, 8.2, 41.4], [3.4, 8.0, 42], 65); drip(-3.1, 7, 26.8); { const l = wall('e', -3.5), r = wall('w', 3.5); run(l, 27, 45, 3.1, 0x4a4e54); vent(r, 33.2, 2.3, true); bills(r, 24.4 - 3, 1.7, 1, 313); win(l, 40.4, 5.8, 1.0, 1.4, 0xffcf90, true); win(r, 37, 5.8, 1.0, 1.4, 0xd8c8a0, true); }
    // inside the cold store: hooks on their chains, frost along the foot of the walls, pipes, buckets of sand, orders
    [[-6, -9.6], [-8.6, -10.8], [-15, -5.4], [-17.6, -2.6], [-8, -4.6], [1.6, -7.4], [2.4, -11]].forEach((p, i) => hook(p[0], 8.0, p[1], 2.3 + (i % 3) * 0.5)); { const a = wall('n', 5.4), b = wall('s', -19.4), e = wall('w', 5.4), w = wall('e', -31.4); run(b, -12, 5.2, 5.6, 0x6a7078, 0.2); run(b, -12, 5.2, 5.95, 0x6a7078, 0.2); run(a, -12, 5.2, 5.6, 0x6a7078, 0.2); [-11.6, -5.4, 1].forEach(x => { pipe(b, x, 0, 7.8, 0x5a6068); }); run(e, -19, -10, 5.4, 0x6a7078, 0.16);
      [[a, -3.2, 'NO SMOKING'], [b, -8.4, 'SHUT THE DOOR'], [a, -9.4, 'HANDS IN, HANDS COUNTED']].forEach(q => { const c = q[0].at(q[1], 2.9, 0.06); K.sign(q[2], c[0], c[1], c[2], q[0].yaw, 2.4, 0.4, '#c8ccd0', '#1c2024'); }); [-0.8, -0.35, 0.1].forEach(o => { b.put('metal', -2.6 + o, 1.5, 0.05, 0.05, 0.2, IRON); K.cyl('flat', -2.6 + o, 1.28, -19.2, 0.15, 0.11, 0.3, 0x7a2420, { seg: 8, outline: 0.01 }); }); for (let x = -29; x < 5; x += 2.6) { a.put('flat', x, 0.12, 2.4, 0.2, 0.02, 0x9aa6b0); b.put('flat', x, 0.12, 2.4, 0.2, 0.02, 0x9aa6b0); } w.wash(-6, 6, 7, 4, WARM, 0.12); }
    { const lines = [[-31, 0.35, -18.6], [-14, 0.35, 4.6], [1, 0.35, -18.4]]; lines.forEach(p => { let k = R(0, 1); W.dyn.push((t, dt) => { if (!dt || !G.fx) return; k -= dt; if (k > 0) return; k = R(0.8, 1.5); if (!near(p[0], p[1], p[2], 24)) return; G.fx.spawn({ tex: G.tex.puff, pos: v3(p[0] + R(-2, 2), p[1], p[2]), size: 1.4, grow: 3.4, life: R(3, 4.5), color: 0xc0ccd8, alpha: 0.09, vel: v3(R(-0.2, 0.2), 0.03, p[2] > 0 ? -0.25 : 0.25), hold: 0.3 }); }); }); }
    chimneySmoke(14.6, 14, -45); chimneySmoke(-29.9, 11.8, -30.9); chimneySmoke(11.1, 11.1, 43.6); chimneySmoke(-28, 13, 24);
    moths([[-24, 5.5, 15.2], [12, 5.5, 15.2], [30, 5.5, 8.8]]);
  };

  /* ================= THE OWL DINER and THE HALL OF JUSTICE: a little more on the walls ================= */
  D.diner = function () {
    const n = wall('n', 5), e = wall('w', 9), w = wall('e', -9), s = wall('s', -5); [n, e, w].forEach(q => { const L = q.ns ? 18 : 10; q.put('wood', 0, 1.0, L, 0.08, 0.05, 0x5a3a28); q.put('flat', 0, 3.7, L, 0.12, 0.08, 0x3a3028); }); [[3.6, 2.4, 0], [5.2, 2.5, 3], [6.8, 2.4, 5]].forEach(q => { n.put('wood', q[0], q[1], 0.9, 1.1, 0.04, 0x2a1c12); n.bill(q[0], q[1], q[2], 1.05); }); w.put('wood', 0.9, 2.5, 0.9, 0.9, 0.05, 0x24180f); w.put('glow', 0.9, 2.5, 0.66, 0.66, 0.02, 0xc8c0a8, { off: 0.055 }); w.put('flat', 0.9, 2.6, 0.03, 0.24, 0.01, INK, { off: 0.08 }); w.put('flat', 1.0, 2.5, 0.2, 0.03, 0.01, INK, { off: 0.08 });
    { const g = new THREE.Group(); g.position.set(3.4, 3.5, 2.4); part(g, new THREE.CylinderGeometry(0.12, 0.12, 0.16, 8), 0x3a3a3c, 0, 0, 0); for (let i = 0; i < 4; i++) { const b = part(g, bx(1.0, 0.02, 0.18), 0x4a3828, Math.cos(i * PI / 2) * 0.6, -0.02, -Math.sin(i * PI / 2) * 0.6); b.rotation.y = i * PI / 2; } bake(g); G.scene.add(g); K.cyl('metal', 3.4, 3.74, 2.4, 0.03, 0.03, 0.34, IRON, { seg: 6, outline: 0 }); W.dyn.push((t, dt) => { g.rotation.y += (dt || 0) * 1.7; }); }
    puffs(-6.4, 2.1, 4.5); puffs(-3.6, 1.25, 1.3); [-6.8, -5.4, -1.2, 0.2].forEach(x => { K.cyl('metal', x + 0.4, 1.17, 1.05, 0.05, 0.05, 0.18, 0x9aa0a8, { seg: 8, outline: 0 }); K.cyl('glow', x + 0.56, 1.15, 1.05, 0.03, 0.035, 0.13, 0xb8b0a0, { seg: 6, outline: 0 }); }); [-3.2, -0.2, 2.8].forEach(z => { K.D('metal', 8.0, 0.88, z, 0.12, 0.2, 0.2, 0x9aa0a8, { outline: 0 }); }); s.put('metal', 7.4, 0.5, 1.3, 0.7, 0.14, 0x5a564e);
  };
  D.court = function () {
    const e = wall('w', 11.4), w = wall('e', -11.4), f = wall('n', 9.4), b = wall('s', -9.0), GILT = 0x8a7a4a;
    // plaster squares up the walls between the windows, a cornice, coffers overhead
    [[w, -2.6], [w, -5.6], [w, 3.1], [w, 8.4], [e, 3.1], [e, -2.6], [e, 8.4]].forEach(q => { q[0].put('flat', q[1], 4.9, 1.7, 5.1, 0.03, 0x5e5a52); [[0, 2.35, 1.7, 0.06], [0, 7.4, 1.7, 0.06], [-0.85, 4.9, 0.06, 5.1], [0.85, 4.9, 0.06, 5.1]].forEach(r => q[0].put('concrete', q[1] + r[0], r[1], r[2], r[3], 0.05, 0x8a8478)); }); [w, e].forEach(q => { q.put('concrete', -5, 8.75, 28.8, 0.3, 0.3, 0x8a8478); q.put('concrete', -5, 8.45, 28.8, 0.12, 0.16, 0x7a746a); }); f.put('concrete', 0, 8.75, 22.6, 0.3, 0.3, 0x8a8478);
    for (let z = -8; z < 9; z += 3.4) K.D('concrete', 0, 8.9, z, 22.6, 0.24, 0.5, 0x3a3836, { outline: 0 }); [-7.6, 0, 7.6].forEach(x => K.D('concrete', x, 8.9, -0.4, 0.5, 0.24, 19, 0x3a3836, { outline: 0 }));
    // men who sat here, in oils; a board of tonight's list; radiators; a brass spittoon by each bench; brass on the doors
    [[w, -2.6, 0x4a3c34], [e, -2.6, 0x3c4038], [e, 3.1, 0x46382e], [w, 8.4, 0x3a3c44]].forEach(q => { q[0].put('wood', q[1], 4.4, 1.4, 1.9, 0.06, 0x6a5020); q[0].put('flat', q[1], 4.4, 1.2, 1.7, 0.02, 0x1c1614, { off: 0.075 }); q[0].put('flat', q[1], 4.62, 0.32, 0.42, 0.01, 0x7a6a58, { off: 0.096 }); q[0].put('flat', q[1], 4.0, 0.8, 0.7, 0.01, q[2], { off: 0.096 }); q[0].put('metal', q[1], 3.32, 0.5, 0.12, 0.03, GILT); });
    f.put('wood', -5.6, 2.3, 2.6, 1.7, 0.06, 0x2a1c12); K.sign("TOMORROW'S LIST", -5.6, 2.95, 9.31, PI, 2.2, 0.26, '#d8c89a', '#15121a'); { const r = SC.seeded(12); for (let i = 0; i < 10; i++) f.put('flat', -6.55 + (i % 5) * 0.48, 2.5 - (i > 4 ? 0.56 : 0), 0.36, 0.46, 0.01, i % 3 ? 0xb8ac8e : 0xa89c80, { off: 0.075, r: (r() - 0.5) * 0.1 }); }
    [[f, 5.6], [f, 8.4], [e, -7.2]].forEach(q => { for (let i = 0; i < 9; i++) q[0].put('metal', q[1] - 0.64 + i * 0.16, 0.5, 0.1, 0.86, 0.2, 0x6a665c); q[0].put('metal', q[1], 0.12, 1.5, 0.08, 0.16, 0x4a4640); }); [[6.3, 4.0], [6.3, -1.4]].forEach(p => K.cyl('metal', p[0], 0.14, p[1], 0.17, 0.12, 0.28, GILT, { seg: 10, outline: 0.01 })); [-0.12, 0.12].forEach(x => K.D('metal', x, 1.4, 9.46, 0.05, 0.6, 0.08, GILT, { outline: 0 }));
    [-0.98, 0.98].forEach(x => K.D('flat', x, 0.026, 1.6, 0.06, 0.006, 14.6, 0x8a6e34, { outline: 0 })); [-9.4, -6.2].forEach(x => sconce(b, x > -7 ? -3.1 - 1.0 : x, 2.9, WARM, 0.3, 0.5)); [[-3.3, 0], [-2.1, 2]].forEach(q => b.bill(q[0], 1.7, q[1] ? 6 : 1, 0.8)); dust([-10, 0.6, -8, 10, 7, 8.6], 44);
  };

  /* dress the place now being built: called by the world once its own walls are up, while the batch is still open */
  SC.detail = function (id, kit) {
    if (!D[id]) return; K = kit; Q = quads(); P = quads(); A = []; const n0 = W.solids.length;
    D[id]();
    for (let i = n0; i < W.solids.length; i++) W.solids[i].detail = true;   // so a test can tell the dressing from the walls (tests/detail.js)
    quadMesh(Q, new THREE.MeshBasicMaterial({ map: soft(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 3);
    if (P.pos.length) { const m = billMat(); quadMesh(P, m).receiveShadow = true; }
    if (A.length) flames(A);
    K = Q = P = A = null;
  };
})();
