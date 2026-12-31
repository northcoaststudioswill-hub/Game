'use strict';
/* SECOND CHANCE - world: Halloran Alley, Ferry Street, the ferry landing and the quay, Gantry Wharf and its cold store, and the rooftops.
   Everything is boxes and ramps: one list of solids serves walking, walls, and the camera. */
(function () {
  const G = SC.gfx, W = SC.world = { solids: [], dyn: [], interacts: [], pickups: [], crates: [], lamps: [], hallLights: [], ladders: {}, barrels: [], collect: [] };
  const STEP = SC.T.step;
  let batch;

  /* ---------- collision ---------- */
  function solid(x0, z0, x1, z1, y0, y1, o) {
    const s = Object.assign({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, y1, on: true, cam: true, ramp: null }, o || {});
    W.solids.push(s); return s;
  }
  W.solid = solid;
  W.topAt = function (s, x, z) {
    if (!s.ramp) return s.y1;
    const t = s.ramp.axis === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0);
    return SC.lerp(s.ramp.a, s.ramp.b, SC.clamp(t, 0, 1));
  };
  W.ground = function (x, z, feet) {
    let g = 0; const L = W.solids;
    for (let i = 0; i < L.length; i++) {
      const s = L[i]; if (!s.on || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      const t = W.topAt(s, x, z); if (t <= feet + STEP && t > g) g = t;
    }
    return g;
  };
  W.collide = function (p, r, feet, h) {
    const L = W.solids;
    for (let it = 0; it < 2; it++) for (let i = 0; i < L.length; i++) {
      const s = L[i]; if (!s.on || s.y0 >= feet + h) continue;
      if (p.x < s.x0 - r || p.x > s.x1 + r || p.z < s.z0 - r || p.z > s.z1 + r) continue;
      const cx = SC.clamp(p.x, s.x0, s.x1), cz = SC.clamp(p.z, s.z0, s.z1);
      if (W.topAt(s, cx, cz) <= feet + STEP) continue;
      const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; }
      else {
        const a = p.x - s.x0, b = s.x1 - p.x, c = p.z - s.z0, e = s.z1 - p.z, m = Math.min(a, b, c, e);
        if (m === a) p.x = s.x0 - r; else if (m === b) p.x = s.x1 + r; else if (m === c) p.z = s.z0 - r; else p.z = s.z1 + r;
      }
    }
  };
  /* Distance along a ray to the first thing in the way. The camera uses this to stay out of walls. */
  /* the camera's rays pass through railings and fences (cam: false); with all set, nothing does */
  W.ray = function (ox, oy, oz, dx, dy, dz, max, all) {
    let best = max; const L = W.solids;
    for (let i = 0; i < L.length; i++) {
      const s = L[i]; if (!s.on || (!s.cam && !all)) continue;
      const y1 = s.ramp ? Math.max(s.ramp.a, s.ramp.b) : s.y1;
      let t0 = 0, t1 = best, a, b, inv;
      if (Math.abs(dx) < 1e-6) { if (ox < s.x0 || ox > s.x1) continue; } else { inv = 1 / dx; a = (s.x0 - ox) * inv; b = (s.x1 - ox) * inv; if (a > b) { const q = a; a = b; b = q; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
      if (Math.abs(dy) < 1e-6) { if (oy < s.y0 || oy > y1) continue; } else { inv = 1 / dy; a = (s.y0 - oy) * inv; b = (y1 - oy) * inv; if (a > b) { const q = a; a = b; b = q; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
      if (Math.abs(dz) < 1e-6) { if (oz < s.z0 || oz > s.z1) continue; } else { inv = 1 / dz; a = (s.z0 - oz) * inv; b = (s.z1 - oz) * inv; if (a > b) { const q = a; a = b; b = q; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
      if (s.ramp) {
        let hit = -1;
        for (let k = 0; k <= 6; k++) { const t = t0 + (t1 - t0) * k / 6, y = oy + dy * t; if (y <= W.topAt(s, ox + dx * t, oz + dz * t) && y >= s.y0) { hit = t; break; } }
        if (hit < 0) continue; t0 = hit;
      }
      if (t0 < best) best = t0;
    }
    return best;
  };
  /* what is underfoot, for the sound of it */
  W.surface = (x, y, z) => W.inLethe(x, y, z) || W.inLoft(x, y, z) || (x > 46 && y < 2) ? 'wood' : (y > 2 && y < 6.2 && x > 6 && z < 6) || (W.inside(x, z) && y > 3 && y < 7) ? 'metal'
    : W.inside(x, z) && y < 3 ? 'conc' : y > 6 ? 'gravel' : 'wet';
  /* is this point inside something the camera cannot see through (or within m of it)? */
  W.inSolid = function (x, y, z, m, all) {   // all: count the solids the camera sees through too (grilles, rails)
    const L = W.solids; m = m || 0;
    for (let i = 0; i < L.length; i++) {
      const s = L[i]; if (!s.on || !s.cam && !all || x <= s.x0 - m || x >= s.x1 + m || z <= s.z0 - m || z >= s.z1 + m || y <= s.y0 - m) continue;
      if (y < (s.ramp ? W.topAt(s, x, z) : s.y1) + m) return true;
    }
    return false;
  };
  /* false over the river: east of the quay, off the boardwalk and the pier */
  W.dry = (x, z, y) => !(x > 46 && y < 2 && !(x < 52 && z > 4 && z < 18) && !(z > 10.5 && z < 13.5) && !(x > 61 && z > 7 && z < 17) && !(x < 50 && z > -11 && z <= 4));
  W.underRoof = (x, y, z) => (x > -32 && x < 6 && z > -20 && z < 6 && y < 8.4) || W.inLethe(x, y, z) || W.inLoft(x, y, z);
  W.inLoft = (x, y, z) => x > 22 && x < 31.7 && z > -40 && z < -22.3 && y > 7 && y < 10.9;
  W.inLethe = (x, y, z) => x > -25.2 && x < -3.6 && z > 19 && z < 32 && y < 3.4;
  W.inside = (x, z) => x > -31.4 && x < 5.4 && z > -19.4 && z < 5.4;

  /* ---------- building helpers ---------- */
  /* box by its corners; adds the picture and the solid together */
  function B(mat, x0, z0, x1, z1, y0, y1, color, o) {
    o = o || {};
    if (o.vis !== false) batch.box(mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), color, o);
    return o.col === false ? null : solid(x0, z0, x1, z1, y0, y1, o.s);
  }
  /* box by its centre, may be turned; no solid unless asked */
  function D(mat, x, y, z, w, h, d, color, o) { batch.box(mat, x, y, z, w, h, d, color, o); }
  function cyl(mat, x, y, z, rt, rb, h, color, o) {
    o = o || {}; const g = new THREE.CylinderGeometry(rt, rb, h, o.seg || 8);
    batch.add(mat, g, G.mx(x, y, z, o.ry, o.rx, o.rz), color, o.outline === undefined ? 0.05 : o.outline); g.dispose();
  }
  /* like building(), but the ground floor has rooms carved out of it: holes = [[x0, z0, x1, z1], ...] */
  function buildingRooms(x0, z0, x1, z1, h, color, base, holes) {
    B('win', x0, z0, x1, z1, 3.4, h - 0.06, color, { snap: true, outline: 0.12, col: false });
    B('flat', x0 - 0.2, z0 - 0.2, x1 + 0.2, z1 + 0.2, 3.3, 3.62, 0x15151f, { outline: 0, col: false });
    B('roof', x0, z0, x1, z1, h - 0.06, h, 0x5a6088, { outline: 0, col: false });
    solid(x0, z0, x1, z1, 3.4, h);
    const u = a => Array.from(new Set(a)).sort((p, q) => p - q), xs = [x0, x1], zs = [z0, z1];
    holes.forEach(r => { xs.push(r[0], r[2]); zs.push(r[1], r[3]); });
    const X = u(xs), Z = u(zs), inside = (r, x, z) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
      const cx = (X[i] + X[i + 1]) / 2, cz = (Z[j] + Z[j + 1]) / 2; if (holes.some(r => inside(r, cx, cz))) continue;
      const near = holes.some(r => X[i] <= r[2] + 0.01 && X[i + 1] >= r[0] - 0.01 && Z[j] <= r[3] + 0.01 && Z[j + 1] >= r[1] - 0.01);
      B('brick', X[i], Z[j], X[i + 1], Z[j + 1], 0, 3.4, base, { outline: near ? 0 : 0.1 });
    }
  }
  /* the Meridian: solid up to the top floor, then a room carved out of the top floor, then the roof slab */
  const MER = { x0: -2, z0: -46, x1: 32, z1: -22, h: 11, fy: 7.6, room: [22, -40, 31.6, -22.4], holes: [[22, -40, 31.6, -22.4], [27.4, -22.4, 28.6, -22], [31.6, -34.2, 32, -31.8]] };
  function meridian() {
    const m = MER, col = 0x5a6690, base = 0x3a4468;
    B('brick', m.x0, m.z0, m.x1, m.z1, 0, 3.4, base, { outline: 0.1, col: false });
    B('win', m.x0, m.z0, m.x1, m.z1, 3.4, m.fy, col, { snap: true, outline: 0.12, col: false });
    B('flat', m.x0 - 0.2, m.z0 - 0.2, m.x1 + 0.2, m.z1 + 0.2, 3.3, 3.62, 0x15151f, { outline: 0, col: false });
    solid(m.x0, m.z0, m.x1, m.z1, 0, m.fy);
    const u = a => Array.from(new Set(a)).sort((p, q) => p - q), xs = [m.x0, m.x1], zs = [m.z0, m.z1];
    m.holes.forEach(r => { xs.push(r[0], r[2]); zs.push(r[1], r[3]); });
    const X = u(xs), Z = u(zs), inside = (r, x, z) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
      const cx = (X[i] + X[i + 1]) / 2, cz = (Z[j] + Z[j + 1]) / 2; if (m.holes.some(r => inside(r, cx, cz))) continue;
      const near = m.holes.some(r => X[i] <= r[2] + 0.01 && X[i + 1] >= r[0] - 0.01 && Z[j] <= r[3] + 0.01 && Z[j + 1] >= r[1] - 0.01);
      B('win', X[i], Z[j], X[i + 1], Z[j + 1], m.fy, m.h - 0.12, col, { snap: true, outline: near ? 0 : 0.12 });
    }
    B('roof', m.x0, m.z0, m.x1, m.z1, m.h - 0.12, m.h, 0x5a6088, { outline: 0.06 });
  }
  function building(x0, z0, x1, z1, h, color, base) {
    B('win', x0, z0, x1, z1, 3.4, h - 0.06, color, { snap: true, outline: 0.12, col: false });
    B('brick', x0 - 0.04, z0 - 0.04, x1 + 0.04, z1 + 0.04, 0, 3.4, base, { outline: 0.1, col: false });
    B('flat', x0 - 0.2, z0 - 0.2, x1 + 0.2, z1 + 0.2, 3.3, 3.62, 0x15151f, { outline: 0, col: false });
    B('roof', x0, z0, x1, z1, h - 0.06, h, 0x5a6088, { outline: 0, col: false });
    solid(x0, z0, x1, z1, 0, h);
  }
  function parapet(x0, z0, x1, z1, y, gaps, color) {
    // along the four edges of a roof; gaps: [{side:'n'|'s'|'e'|'w', a, b}]
    const t = 0.35, h = 0.75, c = color || 0x3a3f5c;
    const edge = (side, a, b) => {
      const gs = (gaps || []).filter(g => g.side === side).sort((p, q) => p.a - q.a); let from = a;
      const put = (u, v) => { if (v - u < 0.2) return;
        if (side === 'n') B('concrete', u, z0, v, z0 + t, y, y + h, c, { outline: 0.05 });
        if (side === 's') B('concrete', u, z1 - t, v, z1, y, y + h, c, { outline: 0.05 });
        if (side === 'w') B('concrete', x0, u, x0 + t, v, y, y + h, c, { outline: 0.05 });
        if (side === 'e') B('concrete', x1 - t, u, x1, v, y, y + h, c, { outline: 0.05 }); };
      gs.forEach(g => { put(from, g.a); from = g.b; }); put(from, b);
    };
    edge('n', x0, x1); edge('s', x0, x1); edge('w', z0, z1); edge('e', z0, z1);
  }
  function slabWithHoles(mat, x0, z0, x1, z1, y0, y1, color, holes, glass) {
    const xs = [x0, x1], zs = [z0, z1];
    holes.concat(glass).forEach(h => { xs.push(h[0], h[2]); zs.push(h[1], h[3]); });
    const u = a => Array.from(new Set(a)).sort((p, q) => p - q);
    const X = u(xs).filter(v => v >= x0 && v <= x1), Z = u(zs).filter(v => v >= z0 && v <= z1);
    const within = (h, cx, cz) => cx > h[0] && cx < h[2] && cz > h[1] && cz < h[3];
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
      const cx = (X[i] + X[i + 1]) / 2, cz = (Z[j] + Z[j + 1]) / 2;
      if (holes.some(h => within(h, cx, cz))) continue;
      if (glass.some(h => within(h, cx, cz))) {
        B('glass', X[i], Z[j], X[i + 1], Z[j + 1], y1 - 0.12, y1, 0xffffff, { outline: 0 });
        [[X[i], Z[j], X[i + 1], Z[j] + 0.15], [X[i], Z[j + 1] - 0.15, X[i + 1], Z[j + 1]], [X[i], Z[j], X[i] + 0.15, Z[j + 1]], [X[i + 1] - 0.15, Z[j], X[i + 1], Z[j + 1]], [cx - 0.07, Z[j], cx + 0.07, Z[j + 1]]]
          .forEach(f => B('flat', f[0], f[1], f[2], f[3], y0, y1 + 0.04, 0x15151f, { outline: 0, col: false }));
      } else B(mat, X[i], Z[j], X[i + 1], Z[j + 1], y0, y1, color, { outline: 0 });
    }
  }
  function ramp(mat, x0, z0, x1, z1, y0, a, b, axis, color, o) {
    o = o || {};
    solid(x0, z0, x1, z1, y0, Math.max(a, b), Object.assign({ ramp: { axis, a, b } }, o.s || {}));
    const len = axis === 'x' ? x1 - x0 : z1 - z0, wid = axis === 'x' ? z1 - z0 : x1 - x0, rise = b - a, L = Math.hypot(len, rise), ang = Math.atan2(rise, len);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cy = (a + b) / 2 - 0.09;
    if (axis === 'x') D(mat, cx, cy, cz, L, 0.18, wid, color, { rz: ang, outline: 0.05 });
    else D(mat, cx, cy, cz, wid, 0.18, L, color, { rx: -ang, outline: 0.05 });
    if (o.steps) { // tread lines so it reads as a stair
      const n = Math.round(len / 0.5);
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = SC.lerp(a, b, t) + 0.02;
        if (axis === 'x') D('flat', x0 + len * t, y, cz, 0.08, 0.05, wid, 0x15151f, { rz: ang, outline: 0 });
        else D('flat', cx, y, z0 + len * t, wid, 0.05, 0.08, 0x15151f, { rx: -ang, outline: 0 }); }
    }
  }
  /* handrails along both long sides of a ramp, so nobody is knocked off a bridge */
  function rails(x0, z0, x1, z1, a, b, axis) {
    const len = axis === 'x' ? x1 - x0 : z1 - z0, ang = Math.atan2(b - a, len), L = Math.hypot(len, b - a), top = Math.max(a, b) + 1.2, lo = Math.min(a, b) - 0.6;
    [axis === 'x' ? z0 : x0, axis === 'x' ? z1 : x1].forEach(e => {
      if (axis === 'x') { solid(x0, e - 0.06, x1, e + 0.06, lo, top, { cam: false }); D('flat', (x0 + x1) / 2, (a + b) / 2 + 0.95, e, L, 0.07, 0.07, 0x8d94ac, { rz: ang, outline: 0.02 });
        for (let i = 0; i <= 4; i++) { const t = i / 4; D('flat', x0 + len * t, SC.lerp(a, b, t) + 0.48, e, 0.06, 0.95, 0.06, 0x23232e, { outline: 0.015 }); } }
      else { solid(e - 0.06, z0, e + 0.06, z1, lo, top, { cam: false }); D('flat', e, (a + b) / 2 + 0.95, (z0 + z1) / 2, 0.07, 0.07, L, 0x8d94ac, { rx: -ang, outline: 0.02 });
        for (let i = 0; i <= 2; i++) { const t = i / 2; D('flat', e, SC.lerp(a, b, t) + 0.48, z0 + len * t, 0.06, 0.95, 0.06, 0x23232e, { outline: 0.015 }); } }
    });
  }
  const signTex = {};
  function sign(text, x, y, z, ry, w, h, color, bg) {
    const key = text + color + bg;
    const t = signTex[key] || (signTex[key] = G.canvasTex(512, Math.round(512 * h / w), (g, cw, ch) => {
      g.fillStyle = bg || '#0b0d12'; g.fillRect(0, 0, cw, ch); g.strokeStyle = color; g.globalAlpha = 0.45; g.lineWidth = 3; g.strokeRect(9, 9, cw - 18, ch - 18); g.globalAlpha = 1;
      g.font = '700 ' + Math.round(ch * 0.5) + 'px "Avenir Next Condensed", "Futura", "Century Gothic", "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const sp = text.split('').join('\u200a'), tw = g.measureText(sp).width, sc = Math.min(1, (cw - 70) / tw); g.translate(cw / 2, ch / 2 + 3); g.scale(sc, 1);
      g.shadowColor = color; g.shadowBlur = 18; g.fillStyle = color; g.fillText(sp, 0, 0); g.shadowBlur = 6; g.fillText(sp, 0, 0);
    }));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    m.position.set(x, y, z); m.rotation.y = ry; G.scene.add(m);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, h + 0.25, 0.16), G.outlineMat.clone()); back.material.side = THREE.FrontSide;
    back.position.set(x - Math.sin(ry) * 0.1, y, z - Math.cos(ry) * 0.1); back.rotation.y = ry; G.scene.add(back);
    return m;
  }

  /* ---------- props ---------- */
  function dumpster(x, z, alongZ, color) {
    const w = alongZ ? 1.5 : 2.6, d = alongZ ? 2.6 : 1.5;
    B('container', x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.15, 1.35, color || 0x2f7d5b);
    D('flat', x, 1.42, z, w + 0.1, 0.12, d + 0.1, 0x15151f, { outline: 0.03 });
  }
  function car(x, z, alongX, color) {
    const L = 4.5, Wd = 1.9, w = alongX ? L : Wd, d = alongX ? Wd : L, ry = alongX ? 0 : Math.PI / 2;
    solid(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0, 1.45);
    D('flat', x, 0.72, z, L, 0.62, Wd, color, { ry, outline: 0.07 });
    D('flat', x - (alongX ? 0.25 : 0), 1.27, z + (alongX ? 0 : 0.25), 2.4, 0.56, Wd - 0.22, color, { ry, outline: 0.07 });
    D('flat', x - (alongX ? 0.25 : 0), 1.27, z + (alongX ? 0 : 0.25), 2.1, 0.4, Wd - 0.16, 0x19224a, { ry, outline: 0 });
    D('flat', x - (alongX ? 0.25 : 0), 1.27, z + (alongX ? 0 : 0.25), 2.44, 0.4, Wd - 0.6, 0x19224a, { ry, outline: 0 });
    [[1.4, 0.95], [1.4, -0.95], [-1.4, 0.95], [-1.4, -0.95]].forEach(p => {
      const px = alongX ? p[0] : p[1], pz = alongX ? p[1] : p[0];
      cyl('flat', x + px, 0.36, z + pz, 0.36, 0.36, 0.26, 0x15151f, { rx: alongX ? Math.PI / 2 : 0, rz: alongX ? 0 : Math.PI / 2, seg: 10, outline: 0.03 });
    });
    [[2.26, 0.6, 0xffe9a0], [2.26, -0.6, 0xffe9a0], [-2.26, 0.6, 0xff3b30], [-2.26, -0.6, 0xff3b30]].forEach(p => {
      D('glow', x + (alongX ? p[0] : p[1]), 0.78, z + (alongX ? p[1] : p[0]), alongX ? 0.06 : 0.4, 0.16, alongX ? 0.4 : 0.06, p[2], { outline: 0 });
    });
  }
  function lamp(x, z, dx, dz) {
    solid(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0, 6, { cam: false });
    cyl('flat', x, 3, z, 0.07, 0.11, 6, 0x23232e, { outline: 0.03 }); cyl('flat', x, 0.3, z, 0.18, 0.22, 0.6, 0x23232e, { outline: 0.03 });
    D('flat', x + dx * 0.9, 5.95, z + dz * 0.9, dx ? 1.9 : 0.1, 0.1, dz ? 1.9 : 0.1, 0x23232e, { outline: 0.03 });
    const lx = x + dx * 1.7, lz = z + dz * 1.7;
    D('flat', lx, 5.82, lz, 0.6, 0.2, 0.6, 0x23232e, { outline: 0.04 }); D('glow', lx, 5.7, lz, 0.44, 0.08, 0.44, 0xffe9a0, { outline: 0 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.7, 20, 1, true), new THREE.MeshBasicMaterial({ map: G.tex.shaft, color: 0xffd9a0, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
    cone.position.set(lx, 2.85, lz); cone.renderOrder = 6; G.scene.add(cone);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({ map: G.tex.glow, color: 0xffd9a0, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(lx, 0.2, lz); pool.renderOrder = 3; G.scene.add(pool);
    G.addLamp(lx, 5.2, lz, 0xffe0bc, 1.15, 12.5);
    W.lamps.push({ cone, pool });
  }
  function container(x, z, alongX, color, y) {
    y = y || 0; const w = alongX ? 6 : 2.5, d = alongX ? 2.5 : 6;
    B('container', x - w / 2, z - d / 2, x + w / 2, z + d / 2, y, y + 2.6, color, { outline: 0.07 });
  }
  function crateStatic(x, z, s, y, color) { y = y || 0; B('crate', x - s / 2, z - s / 2, x + s / 2, z + s / 2, y, y + s, color || 0xb98a55, { outline: 0.05 }); }
  let crateMat;
  /* crates that break when hit */
  function crate(x, z, s, y, loot) {
    crateMat = crateMat || G.toon({ map: G.tex.crate, color: 0xd9a05f });
    y = y || 0; const m = G.inked(new THREE.BoxGeometry(s, s, s), crateMat, 0.05);
    m.position.set(x, y + s / 2, z); G.scene.add(m);
    const c = { m, x, z, y, s, hp: 2, loot: loot || null, alive: true, sol: solid(x - s / 2, z - s / 2, x + s / 2, z + s / 2, y, y + s) };
    W.crates.push(c); return c;
  }
  function acUnit(x, z, y) {
    B('metal', x - 1, z - 0.7, x + 1, z + 0.7, y, y + 1.3, 0x8d94ac, { outline: 0.06 });
    cyl('flat', x, y + 1.34, z, 0.5, 0.5, 0.08, 0x23232e, { seg: 10, outline: 0 });
  }
  function waterTower(x, z, y) {
    solid(x - 1.9, z - 1.9, x + 1.9, z + 1.9, y, y + 7);
    [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(p => D('flat', x + p[0], y + 1.5, z + p[1], 0.2, 3, 0.2, 0x23232e, { outline: 0.03 }));
    cyl('wood', x, y + 4.4, z, 2.1, 2.1, 2.9, 0xa5683a, { seg: 12, outline: 0.07 });
    const g = new THREE.ConeGeometry(2.4, 1.3, 12); batch.add('flat', g, G.mx(x, y + 6.5, z), 0x3a3f5c, 0.07); g.dispose();
  }
  function fireEscape(x, z0, z1, side, y0, floors) {
    for (let f = 0; f < floors; f++) {
      const y = y0 + f * 3.3;
      D('metal', x + side * 0.7, y, (z0 + z1) / 2, 1.3, 0.1, z1 - z0, 0x23232e, { outline: 0.04 });
      // the landings are solid to the camera (and to anyone who drops onto one): it goes over or under, never through
      solid(Math.min(x, x + side * 1.36), z0, Math.max(x, x + side * 1.36), z1, y - 0.06, y + 0.62);
      D('flat', x + side * 1.32, y + 0.55, (z0 + z1) / 2, 0.06, 0.06, z1 - z0, 0x23232e, { outline: 0.025 });
      for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / 4) D('flat', x + side * 1.32, y + 0.3, z, 0.06, 0.55, 0.06, 0x23232e, { outline: 0.02 });
      if (f < floors - 1) D('flat', x + side * 0.7, y + 1.65, z0 + 0.6 + (f % 2) * (z1 - z0 - 1.2), 0.5, 3.4, 0.07, 0x23232e, { rx: 0.25 * (f % 2 ? -1 : 1), outline: 0.03 });
    }
  }
  function barrelFire(x, z) {
    solid(x - 0.4, z - 0.4, x + 0.4, z + 0.4, 0, 1, { cam: false });
    cyl('metal', x, 0.5, z, 0.42, 0.38, 1, 0x7a4a3a, { seg: 9, outline: 0.05 });
    const fl = [];
    for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.burst, color: i ? 0xff7a1f : 0xffe14a, transparent: true, depthWrite: false, fog: false })); s.position.set(x, 1.25 + i * 0.12, z); G.scene.add(s); fl.push(s); }
    let ember = 0;
    W.dyn.push((t, dt) => { fl.forEach((s, i) => { const k = 0.8 + 0.25 * Math.sin(t * (9 + i * 3) + i); s.scale.set(k * (1 - i * 0.2), k * 1.25 * (1 - i * 0.2), 1); s.material.rotation = Math.sin(t * 7 + i) * 0.3; });
      // sparks going up off the fire, only where somebody can see them
      ember -= dt || 0; if (ember <= 0 && G.camera.position.distanceToSquared(fl[0].position) < 600) { ember = SC.rand(0.06, 0.16);
        G.fx.spawn({ tex: G.tex.glow, pos: new THREE.Vector3(x + SC.rand(-0.25, 0.25), 1.35, z + SC.rand(-0.25, 0.25)), size: SC.rand(0.06, 0.12), grow: 0.02, life: SC.rand(0.9, 1.6), color: SC.pick([0xffb050, 0xff7a20, 0xffe08a]), add: true, hold: 0.5,
          vel: new THREE.Vector3(SC.rand(-0.35, 0.35), SC.rand(1.1, 2.0), SC.rand(-0.35, 0.35)) }); } });
  }

  /* a ladder on a wall: (x, z) on the wall face, (nx, nz) the outward normal, climbing from y0 to top */
  function ladder(id, x, z, nx, nz, y0, top, ex, ez) {
    const tx = nz, tz = -nx, cx = x + nx * 0.07, cz = z + nz * 0.07, h = top - y0 + 1.1;
    [-1, 1].forEach(sd => D('metal', cx + tx * 0.3 * sd, y0 + h / 2, cz + tz * 0.3 * sd, nx ? 0.08 : 0.08, h, nx ? 0.08 : 0.08, 0x23232e, { outline: 0.025 }));
    for (let y = y0 + 0.35; y < top + 0.9; y += 0.38) D('flat', cx, y, cz, nx ? 0.06 : 0.62, 0.05, nx ? 0.62 : 0.06, 0x8d94ac, { outline: 0.015 });
    W.ladders[id] = { id, x: x + nx * 0.42, z: z + nz * 0.42, nx, nz, y0, y1: top, ex, ez, yaw: Math.atan2(-nx, -nz) };
  }

  /* doors and gates that open: a mesh and a solid that switches off */
  function door(id, geo, mat, x, y, z, sol, open) {
    const m = G.inked(geo, mat, 0.05); m.position.set(x, y, z); G.scene.add(m);
    const d = { id, m, sol, k: 0, to: 0, from: m.position.clone(), open };
    W.doors[id] = d; return d;
  }
  W.openDoor = function (id, instant) { const d = W.doors[id]; d.to = 1; d.sol.on = false; if (instant) { d.k = 1; d.m.position.copy(d.from).add(d.open); } };

  /* ---------- the level ---------- */
  W.build = function () {
    batch = new G.Batch(); W.doors = {};
    const ASPH = 0x4b5386, WALK = 0x868eb4;
    // ground
    D('asphalt', -4.5, -0.25, 0, 101, 0.5, 116, ASPH, { outline: 0 });
    // ----- south side: Halloran Alley between two tenements -----
    // the west tenement, with the Lethe carved out of its ground floor: the bar, the back room, two doorways
    buildingRooms(-46, 18, -3.5, 50, 11, 0x9a566a, 0x6e3a4e, [[-18, 19, -3.9, 32], [-25, 26, -18.4, 32], [-18.4, 28, -18, 29.4], [-3.9, 25.4, -3.5, 26.6], [-6.7, 18, -5.3, 19]]);
    building(3.5, 18, 46, 50, 9, 0x5a76a4, 0x3c5078);
    B('brick', -3.5, 46, 3.5, 50, 0, 6.5, 0x6e3a4e, { outline: 0.1 });
    sign('LETHE', -3.38, 4.6, 23.5, Math.PI / 2, 3.4, 1.3, '#19d3c5', '#0b0d24');
    sign('ROOMS', 3.38, 5.2, 29, -Math.PI / 2, 3, 1.1, '#ff5a1f', '#0b0d24');
    sign('NO WAY OUT', 0, 4.2, 45.9, Math.PI, 5, 1.1, '#ffe14a', '#8a1f24');
    fireEscape(-3.5, 30, 36, 1, 3.6, 2); fireEscape(3.5, 22, 28, -1, 3.6, 2);
    dumpster(-2.5, 29, true); dumpster(2.55, 38.5, true, 0x3c5078);
    crateStatic(-2.7, 43.6, 1.1); crateStatic(-2.75, 43.5, 0.8, 1.1, 0xd9a05f); crateStatic(2.6, 44.2, 1.2);
    crate(2.75, 31.5, 0.9, 0, 'hp'); crate(2.7, 32.5, 0.9); crate(-2.8, 24.2, 0.9, 0, 'meter');
    [[1.2, 40.8, 2.2, 1.3], [-1.4, 33, 1.6, 2.4], [1.6, 25.5, 2.4, 1.2]].forEach(p => D('flat', p[0], 0.012, p[1], p[2], 0.02, p[3], 0x2c3a78, { outline: 0, ry: 0.4 }));
    for (let z = 21; z < 46; z += 3.1) { D('flat', -3.3, 0.5, z, 0.3, 1, 0.5, 0x15151f, { outline: 0.03 }); }
    D('metal', -3.3, 1.4, 41, 0.25, 2.6, 1.4, 0x3c5078, { outline: 0.04 }); D('metal', 3.3, 1.3, 35, 0.25, 2.4, 1.3, 0x6e3a4e, { outline: 0.04 });
    cyl('flat', 3.25, 5, 41.5, 0.12, 0.12, 8, 0x23232e, { outline: 0.03 }); cyl('flat', -3.25, 5.5, 26.6, 0.12, 0.12, 11, 0x23232e, { outline: 0.03 });

    // ----- Ferry Street -----
    B('concrete', -40, 16, -3.5, 18, 0, 0.15, WALK, { outline: 0 }); B('concrete', 3.5, 16, 46, 18, 0, 0.15, WALK, { outline: 0 });
    B('concrete', -40, 6, 16, 8, 0, 0.15, WALK, { outline: 0 }); B('concrete', 20, 6, 46, 8, 0, 0.15, WALK, { outline: 0 });
    for (let x = -37; x < 40; x += 6) D('flat', x, 0.012, 12, 2.6, 0.02, 0.22, 0xe8e2c8, { outline: 0 });
    for (let x = -2.6; x <= 2.7; x += 1.3) D('flat', x, 0.012, 17, 0.7, 0.02, 2.2, 0xe8e2c8, { outline: 0 });
    B('wood', -41, 6, -40, 18, 0, 4.6, 0xb98a55, { outline: 0.08 });
    building(-46, 6, -41, 18, 8, 0x4a5078, 0x343b5c);
    sign('ROAD CLOSED', -39.9, 2.6, 12, Math.PI / 2, 6, 1.4, '#07070d', '#ffe14a');

    car(-15, 9.6, true, 0x9c2f3f); car(24, 10.4, true, 0x3f7a7a);   /* at the south kerb: in the north lane it sat across the lookout's run for the roofs */ car(-31, 14.4, true, 0xd9dde6);
    lamp(-24, 16.9, 0, -1); lamp(-6, 7.1, 0, 1); lamp(12, 16.9, 0, -1); lamp(30, 7.1, 0, 1);
    cyl('flat', 5.6, 0.55, 16.7, 0.18, 0.22, 0.8, 0xc22a2a, { outline: 0.04 }); cyl('flat', 5.6, 1, 16.7, 0.24, 0.18, 0.14, 0xc22a2a, { outline: 0.03 });
    solid(5.35, 16.45, 5.85, 16.95, 0, 1, { cam: false });
    B('metal', -10.6, 16.3, -9.5, 17.5, 0.15, 2.6, 0x3c5078, { outline: 0.06 }); D('flat', -10.05, 1.6, 16.28, 0.8, 1.4, 0.04, 0x9fd7ff, { outline: 0 });
    B('flat', -29, 6.3, -25, 6.5, 0.15, 2.6, 0x23232e, { outline: 0.05 }); D('flat', -27, 2.66, 7, 4.3, 0.12, 1.6, 0x23232e, { outline: 0.04 }); solid(-29.15, 6.2, -24.85, 7.8, 2.58, 2.76);
    D('wood', -27, 0.6, 6.9, 3, 0.1, 0.5, 0xb98a55, { outline: 0.03 });
    barrelFire(35.5, 9.2); barrelFire(-36, 15);
    crate(33.2, 16.6, 1, 0.15, 'hp'); crate(-37.5, 8.6, 1, 0.15); crate(-36.4, 8.4, 1, 0.15, 'meter');
    // the wrecked courier bike
    D('flat', 9.3, 0.42, 15.0, 1.5, 0.12, 0.14, 0xc22a2a, { ry: 0.5, rz: 0.2, outline: 0.03 });
    cyl('flat', 8.7, 0.38, 14.7, 0.36, 0.36, 0.07, 0x15151f, { rx: 1.3, ry: 0.5, seg: 10, outline: 0.03 }); cyl('flat', 10, 0.3, 15.4, 0.36, 0.36, 0.07, 0x15151f, { rx: 1.5, ry: 0.2, seg: 10, outline: 0.03 });
    D('flat', 8.4, 0.3, 15.9, 0.6, 0.3, 0.45, 0x7a5a2c, { ry: -0.4, outline: 0.04 });

    // ----- north side: tall blocks at each end, warehouse, yard -----
    building(-46, -46, -32, 6, 13, 0x6f5c98, 0x473a6c);
    building(32, -46, 46, -11, 6, 0x3f7a7a, 0x2a5458);   // kept low, so the Meridian's top floor can see the river
    building(32, -6, 46, 6, 6, 0x46707c, 0x2a4c58);     // and cut in two by Salt Lane, the way in from the quay
    building(-46, -54, 46, -46, 15, 0x4a5078, 0x343b5c);
    // yard fence and gate
    B('metal', 6, 5.7, 16, 6, 0, 3.2, 0x8d94ac, { outline: 0.05 }); B('metal', 20, 5.7, 32, 6, 0, 3.2, 0x8d94ac, { outline: 0.05 });
    D('flat', 16.1, 1.8, 5.85, 0.3, 3.6, 0.4, 0x23232e, { outline: 0.04 }); D('flat', 19.9, 1.8, 5.85, 0.3, 3.6, 0.4, 0x23232e, { outline: 0.04 });
    sign('GANTRY WHARF', 11, 4.1, 6.05, 0, 7, 1.3, '#e8e2d0', '#101216');
    const metalMat = G.toon({ map: G.tex.metal, color: 0xb5613a });
    door('gate', new THREE.BoxGeometry(3.8, 3, 0.16), metalMat, 18, 1.5, 5.85, solid(16, 5.7, 20, 6, 0, 3.2), new THREE.Vector3(3.9, 0, -0.25));
    // yard dressing
    container(27, -1.6, true, 0xb5613a); container(27, -1.6, true, 0x3f6b55, 2.6); container(9.3, -15, false, 0x3c5078);
    container(28.4, -14, false, 0x9c2f3f); container(21, -18.4, true, 0xc9a063);
    crateStatic(13, 3.6, 1.3); crateStatic(14.2, 3.9, 1); crateStatic(13.2, 3.7, 0.9, 1.3, 0xd9a05f);
    crate(23, 3.8, 1, 0, 'hp'); crate(30.6, -13, 1, 0, 'meter'); crate(14, -17.6, 1, 0, 'hp'); crate(15.1, -17.9, 1);
    // forklift
    B('flat', 12.4, -1.2, 14.2, 0.2, 0.2, 1.3, 0xffb52e, { outline: 0.06 }); D('flat', 13.1, 1.75, -0.5, 1.2, 0.9, 1.2, 0x23232e, { outline: 0.04 }); solid(12.5, -1.1, 13.7, 0.1, 1.3, 2.2);
    D('flat', 14.4, 1.2, -0.5, 0.12, 2.4, 1.1, 0x23232e, { outline: 0.03 }); D('flat', 14.95, 0.25, -0.5, 1, 0.07, 0.9, 0x8d94ac, { outline: 0.02 });
    lamp(8, -19.4, 1, 0); lamp(31.4, 3.6, -1, 0);

    // warehouse shell
    const WH = 0x7d86a8, RUST = 0xb5613a;
    B('metal', -32, 5.4, 6, 6, 0, 8.4, WH, { outline: 0.1 });                 // south
    B('metal', -32, -20, 6, -19.4, 0, 8.4, WH, { outline: 0.1 });             // north
    B('metal', -32, -19.4, -31.4, 5.4, 0, 8.4, WH, { outline: 0 });           // west
    B('metal', 5.4, -19.4, 6, -9, 0, 8.4, WH, { outline: 0 }); B('metal', 5.4, -4, 6, 5.4, 0, 8.4, WH, { outline: 0 });
    B('metal', 5.4, -9, 6, -4, 4.2, 8.4, WH, { outline: 0 });
    D('flat', 5.7, 2.1, -9.1, 0.8, 4.2, 0.3, RUST, { outline: 0.04 }); D('flat', 5.7, 2.1, -3.9, 0.8, 4.2, 0.3, RUST, { outline: 0.04 }); D('flat', 5.7, 4.3, -6.5, 0.8, 0.3, 5.5, RUST, { outline: 0.04 });
    B('flat', -32.06, 5.94, 6.06, 6.06, 0, 1.1, RUST, { outline: 0, col: false });
    sign('COLD STORE', 6.08, 6, -6.5, Math.PI / 2, 5.4, 1.2, '#e8e2d0', '#101216');
    door('shutter', new THREE.BoxGeometry(0.2, 4.2, 5), G.toon({ map: G.tex.metal, color: 0xc9a063 }), 5.7, 2.1, -6.5, solid(5.4, -9, 6, -4, 0, 4.2), new THREE.Vector3(0, 4.0, 0));
    B('concrete', -31.4, -19.4, 5.4, 5.4, 0, 0.03, 0x7c82a2, { outline: 0, col: false });
    // roof with skylights and the stair hatch
    slabWithHoles('roof', -32, -20, 6, 6, 8, 8.4, 0x5a6088, [[-20, -19.4, -12.5, -16.8], [-28, -3, -24, 2]], [[-8, -6.5, -3, -1.5], [-18, -9, -13, -4], [-3, -16, 2, -12]]);
    skylight(-28, -3, -24, 2, 8.4);
    parapet(-32, -20, 6, 6, 8.4, [{ side: 'n', a: -27.2, b: -24.8 }, { side: 'n', a: -20.2, b: -12.3 }]);
    // stairwell: partition wall, bulkhead on the roof, roof door
    B('metal', -22, -17, -12.5, -16.8, 4, 8.4, WH, { vis: false, s: { cam: false } });
    D('flat', -17.25, 7.15, -16.9, 10.5, 0.1, 0.1, RUST, { rz: 0.434, outline: 0.03 }); D('flat', -17.25, 6.6, -16.9, 10.5, 0.07, 0.07, 0x23232e, { rz: 0.434, outline: 0.02 });
    for (let x = -21.5; x < -12.6; x += 1.5) D('flat', x, 4 + (x + 22) * 0.463 + 0.5, -16.9, 0.08, 1, 0.08, 0x23232e, { outline: 0.02 });
    B('metal', -20.2, -17, -12.5, -16.8, 8.4, 10.6, RUST, { outline: 0.05 }); B('metal', -20.2, -19.4, -20, -16.8, 8.4, 10.6, RUST, { outline: 0.05 });
    B('metal', -20.2, -20, -12.5, -19.4, 8.4, 10.6, RUST, { outline: 0.05 });
    B('roof', -20.4, -20.1, -12.3, -16.6, 10.6, 10.8, 0x3a3f5c, { outline: 0.05 });
    door('hatch', new THREE.BoxGeometry(0.16, 2.2, 2.4), G.toon({ map: G.tex.metal, color: 0x3f6b55 }), -12.5, 9.5, -18.1, solid(-12.7, -19.4, -12.3, -17, 8.4, 10.6), new THREE.Vector3(0, 0, 2.5));
    // mezzanine office and stairs
    B('wood', -31.4, -19.4, -22, 5.4, 3.7, 4, 0x8a6a48, { outline: 0.05 });
    [[-22.3, -12], [-22.3, -3], [-22.3, 2]].forEach(p => B('flat', p[0] - 0.2, p[1] - 0.2, p[0] + 0.2, p[1] + 0.2, 0, 3.7, 0x23232e, { outline: 0.04 }));
    B('flat', -22.12, -17, -22, 2.3, 4, 5, 0x23232e, { outline: 0.03 }); D('flat', -22.06, 5.05, -7.35, 0.16, 0.1, 19.4, RUST, { outline: 0.03 });
    ramp('wood', -22, 2.4, -14, 5.0, 0, 4, 0, 'x', 0x8a6a48, { steps: true });
    ramp('wood', -22, -19.4, -12.5, -17, 3.6, 4, 8.4, 'x', 0x8a6a48, { steps: true });
    B('wood', -30.5, -9.6, -27.6, -7.9, 4, 4.85, 0x6e4a2c, { outline: 0.05 });                // desk
    D('flat', -29, 4.92, -8.8, 0.7, 0.06, 0.5, 0xece6d6, { ry: 0.2, outline: 0.02 }); cyl('flat', -30, 5.1, -8.3, 0.12, 0.16, 0.5, 0x3f6b55, { outline: 0.03 });
    D('glow', -30, 5.42, -8.3, 0.34, 0.2, 0.34, 0xffe9a0, { outline: 0 });
    B('metal', -31.3, -16, -30.4, -12, 4, 5.9, 0x3c5078, { outline: 0.05 }); B('metal', -31.3, -2, -30.4, 3, 4, 5.9, 0x3c5078, { outline: 0.05 });
    crateStatic(-24, -18.4, 1.1, 4); crateStatic(-29, 4.4, 1.2, 4);
    // floor: racks, pillars, crates
    const rack = (x0, z0, x1, z1) => { B('flat', x0, z0, x1, z1, 0, 0.25, 0x23232e, { outline: 0.03 }); solid(x0, z0, x1, z1, 0, 4.6);
      for (let y = 1.5; y < 4.7; y += 1.5) D('metal', (x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, 0.1, z1 - z0, 0x3c5078, { outline: 0.03 });
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 3) { D('flat', x, 2.3, z0 + 0.06, 0.12, 4.6, 0.12, RUST, { outline: 0.025 }); D('flat', x, 2.3, z1 - 0.06, 0.12, 4.6, 0.12, RUST, { outline: 0.025 }); }
      const rnd = SC.seeded(Math.abs(x0 * 31 + z0 * 7) | 0);
      for (let y = 0.25; y < 3.5; y += 1.5) for (let x = x0 + 0.8; x < x1 - 0.5; x += 1.5) if (rnd() < 0.7) { const s = 0.7 + rnd() * 0.5; D('crate', x, y + s / 2 + (y > 0.3 ? 0.05 : 0), (z0 + z1) / 2, s, s, Math.min(s, z1 - z0 - 0.1), rnd() < 0.5 ? 0xb98a55 : 0xd9a05f, { outline: 0.03 }); }
    };
    rack(-10, -15.2, 2, -14); rack(-8, 0.4, 3.5, 1.6); rack(-19.5, -13.6, -13, -12.4);
    [[-11, -7.5], [-1, -7.5], [-11, 3], [-1, -17]].forEach(p => B('concrete', p[0] - 0.3, p[1] - 0.3, p[0] + 0.3, p[1] + 0.3, 0, 8, 0x7c82a2, { outline: 0.04 }));
    crateStatic(3.6, -17.6, 1.6); crateStatic(3.9, -15.9, 1.2); crateStatic(3.7, -17.5, 1, 1.6, 0xd9a05f); crateStatic(-20.6, 0.6, 1.4); crateStatic(-25, -2, 1.3); crateStatic(-27.5, -14, 1.5);
    crate(-4.6, 4.4, 1, 0, 'hp'); crate(-5.7, 4.5, 1); crate(-18.6, -17.8, 1, 0, 'meter'); crate(2.6, 3.4, 1, 0, 'hp'); crate(-29.6, -18, 1, 0, 'hp');
    // the breaker for the hall lamps, on the wall by the shutter
    D('metal', 5.22, 1.5, -11.6, 0.3, 1.2, 0.9, 0xb89238, { outline: 0.05 }); D('flat', 5.04, 1.5, -11.6, 0.06, 0.5, 0.12, 0x15151f, { outline: 0 });
    // hanging lamps (real lights: the hall is all shadow otherwise)
    [[-4.5, -9.5], [-15.5, -1], [-26, -8]].forEach((p, i) => {
      cyl('flat', p[0], 7.2, p[1], 0.02, 0.02, 1.8, 0x15151f, { outline: 0 }); cyl('flat', p[0], 6.2, p[1], 0.2, 0.7, 0.4, 0x23232e, { seg: 10, outline: 0.04 });
      D('glow', p[0], 5.98, p[1], 0.5, 0.06, 0.5, 0xffe9a0, { outline: 0 });
      const l = new THREE.PointLight(0xffd9a0, i === 2 ? 22 : 40, 20, 1.6); l.position.set(p[0], i === 2 ? 6.6 : 5.6, p[1]); G.scene.add(l); l.userData.base = l.intensity; W.hallLights.push(l);
    });

    // ----- back alley and the cut between the north blocks -----
    crate(-30.6, -21, 1, 0, 'hp'); crate(-6, -44.6, 1, 0, 'meter'); crate(-4.9, -44.8, 1, 0, 'hp');
    dumpster(-6.2, -30, true, 0x473a6c); D('flat', -6, 0.012, -38, 3, 0.02, 2, 0x2c3a78, { outline: 0, ry: 0.3 });
    fireEscape(-10, -42, -37, 1, 3.6, 2);

    // ----- rooftops -----
    building(-32, -46, -10, -22, 9, 0x8a6048, 0x5c3c2c);                           // block C (9 m)
    meridian();                                                                       // the Meridian (11 m), with Josie's room on the top floor
    ramp('wood', -27, -22.3, -25, -19.7, 8.2, 9, 8.4, 'z', 0xb98a55); rails(-27, -22.3, -25, -19.7, 9, 8.4, 'z'); // plank: warehouse -> C
    parapet(-32, -46, -10, -22, 9, [{ side: 's', a: -27.2, b: -24.8 }, { side: 'e', a: -35.8, b: -32.7 }]);
    ramp('wood', -10.3, -35.5, -1.7, -33, 8.6, 9, 11, 'x', 0xb98a55); rails(-10.3, -35.5, -1.7, -33, 9, 11, 'x'); // scaffold bridge: C -> Meridian
    [[-8, -35.6], [-4, -35.6], [-8, -32.9], [-4, -32.9]].forEach(p => D('flat', p[0], 4.8, p[1], 0.14, 10, 0.14, 0x23232e, { outline: 0.03 }));
    D('flat', -6, 5, -35.6, 5.8, 0.1, 0.1, 0x23232e, { rz: 0.7, outline: 0.02 }); D('flat', -6, 5, -32.9, 5.8, 0.1, 0.1, 0x23232e, { rz: -0.7, outline: 0.02 });
    parapet(-2, -46, 32, -22, 11, [{ side: 'w', a: -35.8, b: -32.7 }]);
    waterTower(-28, -42, 9); acUnit(-22, -25.4, 9); acUnit(-13.5, -43.6, 9); acUnit(-18, -43.6, 9);
    B('glass', -21.5, -37.5, -18, -34, 9, 9.9, 0xffffff, { outline: 0 }); B('flat', -21.7, -37.7, -17.8, -33.8, 9, 9.3, 0x23232e, { outline: 0.04, col: false });
    B('brick', -30.5, -31.5, -29.3, -30.3, 9, 11.6, 0x5c3c2c, { outline: 0.05 });
    // pigeon loft
    B('wood', -30.8, -28, -28.6, -25.4, 9, 10.9, 0x8a6a48, { outline: 0.05 }); D('flat', -29.7, 10.98, -26.7, 2.6, 0.12, 3, 0x23232e, { outline: 0.03 });
    D('flat', -28.56, 10, -26.7, 0.04, 1.2, 1.8, 0x15151f, { outline: 0 });
    // billboard over the north edge of C
    [-23, -13].forEach(x => D('flat', x, 11.5, -45.4, 0.25, 5, 0.25, 0x23232e, { outline: 0.03 }));
    sign('EVERYBODY PAYS', -18, 13, -45.3, 0, 12, 3, '#ffe14a', '#8a1f24');
    // Meridian roof: the arena
    acUnit(27, -43.5, 11); acUnit(29.6, -24.6, 11); waterTower(1.2, -43, 11);
    B('brick', 14, -45.6, 15.2, -44.4, 11, 13.8, 0x3a4468, { outline: 0.05 });
    [6, 24].forEach(x => D('flat', x, 14, -45.6, 0.3, 6, 0.3, 0x23232e, { outline: 0.03 }));
    sign('MERIDIAN', 15, 15.6, -45.5, 0, 17, 3.2, '#ff3b30', '#0b0d24');
    crate(30, -34, 1, 11, 'hp'); crate(0.6, -24, 1, 11, 'hp'); crate(30, -40, 1, 11, 'meter');
    crate(-12, -24, 1, 9, 'hp'); crate(-30.6, -36, 1, 9, 'meter');

    // ----- v0.6: inside the Lethe -----
    const OAK = 0x6e4a2c, DARK = 0x3a2414;
    B('wood', -18, 19, -3.9, 32, 0, 0.03, 0x7a5434, { outline: 0, col: false }); B('wood', -25, 26, -18.4, 32, 0, 0.03, 0x5c3c22, { outline: 0, col: false });
    B('flat', -18, 19, -3.9, 32, 3.28, 3.4, 0x2a1a10, { outline: 0, col: false }); B('flat', -25, 26, -18.4, 32, 3.28, 3.4, 0x2a1a10, { outline: 0, col: false });
    for (let x = -16; x < -4; x += 3) D('wood', x, 3.18, 25.5, 0.25, 0.2, 13, DARK, { outline: 0.02 });
    [[-18, 19.05, -6.7, 19.25], [-5.3, 19.05, -3.9, 19.25], [-18, 31.75, -3.9, 31.95], [-17.95, 19, -17.75, 32], [-4.15, 19, -3.95, 32]].forEach(r => B('wood', r[0], r[1], r[2], r[3], 0, 1.05, OAK, { outline: 0, col: false }));
    // the bar: counter, back bar, bottles, a mirror
    B('wood', -15.5, 29.5, -7.4, 30.3, 0, 1.08, OAK, { outline: 0.04 }); D('wood', -11.45, 1.13, 29.9, 8.4, 0.1, 1.0, DARK, { outline: 0.03 });
    D('flat', -11.45, 0.18, 29.42, 8.1, 0.06, 0.06, 0xc9a063, { outline: 0 });
    B('wood', -15.5, 31.3, -7.4, 31.75, 0, 1.0, DARK, { outline: 0.03 });
    [1.35, 1.95, 2.55].forEach(y => D('wood', -11.45, y, 31.55, 8.1, 0.06, 0.4, DARK, { outline: 0.02 }));
    D('glass', -11.45, 1.95, 31.72, 7.6, 1.6, 0.02, 0xffffff, { outline: 0 });
    const brnd = SC.seeded(55), bottle = [0xffb52e, 0x3f6b55, 0x8a1f24, 0x9fd7ff, 0xc9a063, 0xece6d6];
    [1.38, 1.98, 2.58].forEach(y => { for (let x = -15.2; x < -7.6; x += 0.32) if (brnd() < 0.78) { const h = 0.22 + brnd() * 0.18; D('glow', x, y + h / 2 + 0.03, 31.5 + (brnd() - 0.5) * 0.12, 0.1, h, 0.1, SC.pick(bottle), { outline: 0 }); } });
    for (let x = -14.8; x < -7.8; x += 1.35) { cyl('flat', x, 0.38, 28.9, 0.04, 0.06, 0.76, 0x23232e, { outline: 0.015 }); cyl('flat', x, 0.8, 28.9, 0.26, 0.24, 0.1, 0x8a1f24, { seg: 10, outline: 0.025 }); solid(x - 0.2, 28.7, x + 0.2, 29.1, 0, 0.85, { cam: false }); }
    // booths under the front windows
    [-15.2, -10.4].forEach(x => {
      B('wood', x - 1.3, 19.25, x + 1.3, 19.7, 0, 1.3, 0x8a1f24, { outline: 0.03 }); B('wood', x - 1.3, 19.7, x + 1.3, 20.25, 0, 0.5, 0x8a1f24, { outline: 0.03 });
      B('wood', x - 1.1, 20.5, x + 1.1, 21.35, 0, 0.78, OAK, { outline: 0.03 });
      B('wood', x - 1.3, 21.6, x + 1.3, 22.15, 0, 0.5, 0x8a1f24, { outline: 0.03 }); B('wood', x - 1.3, 22.15, x + 1.3, 22.6, 0, 1.3, 0x8a1f24, { outline: 0.03 });
      D('glow', x + 0.5, 0.86, 20.9, 0.14, 0.14, 0.14, 0xffd76a, { outline: 0 });
    });
    // the pool table, the jukebox, the photo wall
    B('wood', -12.4, 24.2, -9.6, 25.8, 0, 0.82, DARK, { outline: 0.04 }); D('flat', -11, 0.84, 25, 2.5, 0.04, 1.3, 0x2f7d5b, { outline: 0 });
    [[-11.6, 24.9, 0xffe14a], [-10.8, 25.3, 0xc22a2a], [-10.4, 24.7, 0xece6d6]].forEach(b => cyl('glow', b[0], 0.92, b[1], 0.06, 0.06, 0.1, b[2], { seg: 8, outline: 0 }));
    D('flat', -11.2, 0.92, 24.5, 1.4, 0.04, 0.04, 0xc9a063, { ry: 0.3, outline: 0.01 });
    B('wood', -17.75, 21.9, -17.15, 23.1, 0, 1.55, 0x8a1f24, { outline: 0.04 });
    D('glow', -17.12, 1.1, 22.5, 0.04, 0.7, 0.9, 0xffb52e, { outline: 0 }); D('glow', -17.12, 1.62, 22.5, 0.04, 0.22, 1.0, 0x19d3c5, { outline: 0 });
    const prnd = SC.seeded(61);
    for (let i = 0; i < 11; i++) { const z = 24.2 + (i % 4) * 0.85 + prnd() * 0.15, y = 1.4 + Math.floor(i / 4) * 0.62 + prnd() * 0.1;
      D('flat', -17.72, y, z, 0.03, 0.46, 0.6, 0x15151f, { outline: 0 }); D('flat', -17.69, y, z, 0.03, 0.36, 0.5, prnd() < 0.5 ? 0xd9cfa8 : 0xb9b09a, { outline: 0 }); }
    // lamps over the bar, a sign behind it
    [-14, -9.5, -6].forEach(x => { cyl('flat', x, 2.95, 27.4, 0.02, 0.02, 0.6, 0x15151f, { outline: 0 }); cyl('flat', x, 2.55, 27.4, 0.12, 0.4, 0.3, 0x3f6b55, { seg: 10, outline: 0.03 }); D('glow', x, 2.38, 27.4, 0.32, 0.04, 0.32, 0xffe9a0, { outline: 0 }); });
    // the front windows on Ferry Street, from both sides
    [-15.2, -10.4].forEach(x => {
      D('glow', x, 1.75, 17.95, 2.2, 1.5, 0.04, 0xffb06a, { outline: 0 }); D('flat', x, 1.75, 17.92, 0.08, 1.5, 0.06, 0x15151f, { outline: 0 }); D('flat', x, 1.0, 17.9, 2.4, 0.12, 0.12, 0x15151f, { outline: 0.02 });
      D('glow', x, 1.75, 19.27, 2.2, 1.5, 0.03, 0x1a2456, { outline: 0 }); D('flat', x, 1.75, 19.3, 0.08, 1.5, 0.05, 0x15151f, { outline: 0 });
    });
    // the back room: crates, a cot, a safe
    crateStatic(-24.3, 26.7, 0.9); crateStatic(-24.4, 27.7, 0.8); crateStatic(-24.3, 26.8, 0.7, 0.9, 0xd9a05f);
    B('wood', -21.6, 30.9, -19.2, 31.8, 0, 0.45, 0x5c3c22, { outline: 0.03 }); D('flat', -20.4, 0.5, 31.35, 2.2, 0.08, 0.8, 0x6f8fb0, { outline: 0.02 });
    B('metal', -24.9, 30.2, -24.0, 31.2, 0, 1.1, 0x3a3f5c, { outline: 0.04 }); D('flat', -23.96, 0.62, 30.7, 0.04, 0.2, 0.2, 0xc9a063, { outline: 0 });
    cyl('flat', -21.7, 3.0, 29, 0.01, 0.01, 0.5, 0x15151f, { outline: 0 }); D('glow', -21.7, 2.7, 29, 0.12, 0.16, 0.12, 0xffe9a0, { outline: 0 });

    // ----- v0.7: Josie's room, the top floor of the Meridian -----
    {
      const fy = MER.fy, R = MER.room, FL = 0x5c4a3a;
      B('wood', R[0], R[1], R[2], R[3], fy, fy + 0.03, FL, { outline: 0, col: false });
      B('flat', R[0], R[1], R[2], R[3], 10.7, 10.88, 0x23232e, { outline: 0, col: false });
      for (let z = R[1] + 2; z < R[3]; z += 3.2) D('flat', (R[0] + R[2]) / 2, 10.6, z, R[2] - R[0], 0.18, 0.22, 0x15151f, { outline: 0.02 });
      // the arched window over the river, the one in the photograph
      solid(31.66, -34.2, 31.8, -31.8, fy, 10.9, { cam: false });
      D('glass', 31.72, fy + 1.6, -33, 0.03, 2.6, 2.4, 0xffffff, { outline: 0 });
      D('flat', 31.74, fy + 1.6, -33, 0.06, 2.6, 0.12, 0x15151f, { outline: 0 }); D('flat', 31.74, fy + 1.4, -33, 0.06, 0.1, 2.4, 0x15151f, { outline: 0 });
      for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI, r = 1.2; D('flat', 31.74, fy + 2.9 + Math.sin(a) * r * 0.55, -33 + Math.cos(a) * r, 0.08, 0.16, 0.34, 0x15151f, { rx: a - Math.PI / 2, outline: 0 }); }
      [[-34.3], [-31.7]].forEach(z => D('flat', 31.74, fy + 1.6, z[0], 0.1, 3.4, 0.16, 0x15151f, { outline: 0.02 }));
      // a chair facing it, a crate for a table, a mug
      D('wood', 30.1, fy + 0.45, -33, 0.55, 0.08, 0.55, 0x8a1f24, { outline: 0.02 }); D('wood', 29.85, fy + 0.85, -33, 0.06, 0.8, 0.55, 0x8a1f24, { outline: 0.02 });
      [[0.22, 0.22], [0.22, -0.22], [-0.22, 0.22], [-0.22, -0.22]].forEach(o => D('flat', 30.1 + o[0], fy + 0.22, -33 + o[1], 0.05, 0.44, 0.05, 0x23232e, { outline: 0 }));
      solid(29.75, -33.35, 30.45, -32.65, fy, fy + 0.5, { cam: false });
      crateStatic(30.8, -34.6, 0.6, fy, 0xd9a05f); cyl('flat', 30.8, fy + 0.68, -34.6, 0.07, 0.06, 0.14, 0xece6d6, { seg: 8, outline: 0.015 });
      // a mattress on the floor, a blanket in red
      B('wood', 22.3, -39.6, 24.3, -36.4, fy, fy + 0.3, 0xd9cfa8, { outline: 0.03 }); D('flat', 23.3, fy + 0.33, -37.4, 1.9, 0.05, 1.8, 0x8a1f24, { outline: 0.015 });
      // the desk and the radio
      B('wood', 22.2, -28.6, 23.2, -26.4, fy, fy + 0.78, 0x6e4a2c, { outline: 0.03 });
      D('flat', 22.6, fy + 0.98, -27.5, 0.5, 0.38, 0.9, 0x3a2414, { outline: 0.02 }); D('glow', 22.87, fy + 1.0, -27.5, 0.02, 0.16, 0.55, 0xffb52e, { outline: 0 });
      cyl('flat', 22.6, fy + 1.55, -27.85, 0.01, 0.01, 0.8, 0x15151f, { outline: 0 });
      // her own case board on the north wall: sixty names, string, crosses
      D('flat', 27, fy + 1.7, -39.95, 6.2, 2.2, 0.06, 0x8a6a48, { outline: 0.03 });
      const nr = SC.seeded(83);
      for (let i = 0; i < 60; i++) { const x = 24.25 + (i % 12) * 0.5, y = fy + 0.78 + Math.floor(i / 12) * 0.42;
        D('flat', x, y, -39.9, 0.38, 0.27, 0.02, nr() < 0.5 ? 0xece6d6 : 0xd9cfa8, { outline: 0 }); if (nr() < 0.55) D('flat', x, y, -39.88, 0.33, 0.04, 0.01, 0xc22a2a, { rz: 0.6, outline: 0 }); }
      for (let i = 0; i < 6; i++) D('flat', 27 + (nr() - 0.5) * 4, fy + 1.7 + (nr() - 0.5) * 1.2, -39.86, 1.5 + nr(), 0.03, 0.01, 0xc22a2a, { rz: (nr() - 0.5) * 2, outline: 0 });
      // the way in: a window on the south side, and a ladder up to it from the yard
      D('flat', 28, fy + 2.6, -22.05, 1.5, 0.12, 0.12, 0x15151f, { outline: 0.02 });
    }
    ladder('loft', 28, -22, 0, 1, 0, MER.fy, 28, -23.7);
    // the way up from her room: a ladder on the west wall to a hatch in the roof
    ladder('mer', 22, -31, 1, 0, MER.fy, 11, 20.8, -31);
    D('flat', 22.5, 10.68, -31, 1.0, 0.04, 1.3, 0x07070d, { outline: 0 });
    solid(22.0, -31.7, 23.1, -30.3, 11, 12, { cam: false });
    [[22.05, -31.65, 23.05, -31.55], [22.05, -30.45, 23.05, -30.35], [22.95, -31.65, 23.05, -30.35]].forEach(r => B('metal', r[0], r[1], r[2], r[3], 11, 11.9, 0x3a3f4c, { outline: 0.03, col: false }));
    D('metal', 23.2, 11.75, -31, 0.08, 1.2, 1.3, 0x3a3f4c, { rz: -0.5, outline: 0.03 });

    // ----- v0.7: the Cut, behind the warehouse -----
    barrelFire(-4.2, -36.6);
    B('metal', -9.3, -26.6, -8.3, -25.6, 0, 0.9, 0x8d94ac, { outline: 0.03 }); D('flat', -8.8, 0.95, -26.1, 1.1, 0.05, 1.1, 0x23232e, { outline: 0.02 });
    [[-9.2, -26.5], [-8.4, -26.5], [-9.2, -25.7], [-8.4, -25.7]].forEach(p => cyl('flat', p[0], 0.1, p[1], 0.08, 0.08, 0.05, 0x15151f, { rz: Math.PI / 2, outline: 0 }));
    D('flat', -2.06, 1.2, -38, 0.08, 2.4, 1.3, 0x3a2414, { outline: 0.03 });
    for (let i = 0; i < 6; i++) D('flat', -2.14, 1.0 + i * 0.07, -38.3 + i * 0.12, 0.05, 0.07, 0.12, 0x8d94ac, { rz: 0.4, outline: 0 });
    sign('MERCY FEEDS', -2.08, 3.4, -30.5, -Math.PI / 2, 4.2, 1.0, '#ece6d6', '#8a1f24');
    [[-9.4, -33], [-9.4, -34.2], [-8.8, -33.6]].forEach((p, i) => crateStatic(p[0], p[1], 0.6, i === 2 ? 0.6 : 0, 0x6e4a2c));
    B('flat', -9.9, -24.8, -8.9, -22.6, 0, 0.12, 0x6f8fb0, { outline: 0.02 });

    // ----- v0.6: Ferry Street shopfronts -----
    const shop = (x0, x1, glowCol, awn) => {
      const cx = (x0 + x1) / 2, w = x1 - x0;
      D('glow', cx, 1.6, 17.95, w - 0.6, 1.6, 0.04, glowCol, { outline: 0 });
      for (let x = x0 + 0.3; x <= x1 - 0.29; x += (w - 0.6) / 3) D('flat', x, 1.6, 17.92, 0.1, 1.6, 0.06, 0x15151f, { outline: 0 });
      D('flat', cx, 0.75, 17.9, w - 0.4, 0.14, 0.14, 0x15151f, { outline: 0.02 }); D('flat', cx, 2.45, 17.9, w - 0.4, 0.14, 0.14, 0x15151f, { outline: 0.02 });
      if (awn) { for (let i = 0; i < Math.round(w / 0.8); i++) D('flat', x0 + 0.4 + i * 0.8, 3.0, 17.35, 0.8, 0.08, 1.3, i % 2 ? 0xece6d6 : awn, { rx: -0.35, outline: 0.02 });
        solid(x0, 16.7, x1, 18.0, 2.72, 3.25); }   // overhead: people walk under it, the camera does not look down through it
    };
    shop(8, 16, 0xffd76a, 0xc22a2a); shop(20, 30, 0xb9e0ff, 0x3f6b55); shop(34, 42, 0xd8ffd0, 0x2f6b8a);
    for (let x = 20.5; x < 29.6; x += 0.4) D('flat', x, 1.6, 17.86, 0.04, 1.6, 0.04, 0x23232e, { outline: 0 });
    D('glow', 38, 3.6, 17.9, 0.3, 0.9, 0.05, 0x2fd06a, { outline: 0 }); D('glow', 38, 3.6, 17.9, 0.9, 0.3, 0.05, 0x2fd06a, { outline: 0 });
    // the Lethe's front door on Ferry Street
    D('flat', -6.75, 1.25, 17.92, 0.14, 2.5, 0.16, 0x15151f, { outline: 0.02 }); D('flat', -5.25, 1.25, 17.92, 0.14, 2.5, 0.16, 0x15151f, { outline: 0.02 }); D('flat', -6, 2.55, 17.92, 1.64, 0.14, 0.16, 0x15151f, { outline: 0.02 });
    D('wood', -6.62, 1.2, 18.5, 0.08, 2.4, 0.95, 0x3a2414, { ry: 0.25, outline: 0.03 });                                // the door, standing open
    D('flat', -6, 2.95, 17.4, 2.2, 0.08, 1.1, 0x2a1a10, { rx: -0.3, outline: 0.03 }); solid(-7.1, 16.85, -4.9, 17.95, 2.7, 3.2);
    sign('THE LETHE', -9.2, 3.95, 17.9, Math.PI, 3.6, 0.9, '#19d3c5', '#0b0d12');
    // Ruth's shop, boarded up
    D('flat', -30, 1.6, 17.95, 6, 1.6, 0.04, 0x1a2040, { outline: 0 });
    for (let i = 0; i < 5; i++) D('wood', -30 + (i - 2) * 1.15, 1.6 + (i % 2 ? 0.2 : -0.15), 17.88, 1.3, 0.22, 0.06, 0xb98a55, { rz: (i % 2 ? 0.5 : -0.45), outline: 0.02 });
    D('flat', -30, 2.95, 17.35, 6.4, 0.08, 1.2, 0x6f8fb0, { rx: -0.35, outline: 0.03 }); solid(-33.2, 16.75, -26.8, 17.95, 2.7, 3.2);

    // ----- v0.6: Ferry Landing -----
    const PLANK = 0xa5734a, PILE = 0x4a3020;
    B('wood', 46, 4, 52, 18, -1.1, 0, PLANK, { outline: 0.05, col: false });
    B('wood', 52, 10.5, 61, 13.5, -0.4, 0, PLANK, { outline: 0.04, col: false }); B('wood', 61, 7, 65, 17, -0.4, 0, PLANK, { outline: 0.05, col: false });
    for (let x = 53; x < 61; x += 2) [10.5, 13.5].forEach(z => cyl('flat', x, -0.9, z, 0.16, 0.18, 1.6, PILE, { outline: 0.02 }));
    [[61, 7], [65, 7], [61, 17], [65, 17], [63, 7], [63, 17], [65, 12]].forEach(p => cyl('flat', p[0], -0.7, p[1], 0.2, 0.22, 2.2, PILE, { outline: 0.02 }));
    const fence = (x0, z0, x1, z1) => {
      solid(Math.min(x0, x1) - 0.06, Math.min(z0, z1) - 0.06, Math.max(x0, x1) + 0.06, Math.max(z0, z1) + 0.06, -1, 1.6, { cam: false });
      const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0);
      D('flat', (x0 + x1) / 2, 0.95, (z0 + z1) / 2, 0.08, 0.08, L, 0x8d94ac, { ry, outline: 0.015 });
      D('flat', (x0 + x1) / 2, 0.5, (z0 + z1) / 2, 0.05, 0.05, L, 0x8d94ac, { ry, outline: 0.01 });
      const n = Math.max(1, Math.round(L / 1.6)); for (let i = 0; i <= n; i++) { const t = i / n; D('flat', x0 + (x1 - x0) * t, 0.5, z0 + (z1 - z0) * t, 0.09, 1.0, 0.09, 0x23232e, { outline: 0.015 }); }
    };
    fence(50, 4, 52, 4); fence(46, 18, 52, 18); fence(52, 4, 52, 10.5); fence(52, 13.5, 52, 18);
    fence(52, 10.5, 61, 10.5); fence(52, 13.5, 61, 13.5); fence(61, 7, 61, 10.5); fence(61, 13.5, 61, 17);
    fence(61, 7, 65, 7); fence(61, 17, 65, 17); fence(65, 7, 65, 17);
    [[48, 4.3], [51.7, 6], [51.7, 16.5], [55, 10.8], [58, 13.2], [64.7, 9]].forEach(p => cyl('flat', p[0], 0.3, p[1], 0.18, 0.22, 0.6, 0x23232e, { outline: 0.02 }));
    // the ticket booth, the bait shack, a crane over the water
    B('wood', 47.2, 14.6, 49.6, 17.4, 0, 2.6, 0x3f6b55, { outline: 0.05 }); B('roof', 47, 14.4, 49.8, 17.6, 2.6, 2.8, 0x23232e, { outline: 0.04 });
    D('glow', 48.4, 1.6, 14.56, 1.4, 0.8, 0.04, 0xffd76a, { outline: 0 });
    sign('FERRY \u00b7 NO SERVICE', 48.4, 3.25, 14.5, Math.PI, 3.2, 0.7, '#ece6d6', '#3f6b55');
    B('wood', 48.4, 4.4, 51.6, 7.4, 0, 2.5, 0x8a6a48, { outline: 0.05 }); B('roof', 48.2, 4.2, 51.8, 7.6, 2.5, 2.7, 0x3a3f5c, { outline: 0.04 });
    sign('BAIT', 50, 3.1, 7.62, 0, 2, 0.6, '#ffe14a', '#8a1f24');
    // the quay: planks along the river from the landing up to Salt Lane
    B('wood', 46, -11, 50, 4, -1.1, 0, PLANK, { outline: 0.05, col: false });
    fence(50, 4, 50, -11); fence(46, -11, 50, -11);
    for (let z = -10; z < 4; z += 3.5) cyl('flat', 50, -0.9, z, 0.16, 0.18, 1.8, PILE, { outline: 0.02 });
    [[49.6, 1.2], [49.6, -5.4]].forEach(p => cyl('flat', p[0], 0.3, p[1], 0.18, 0.22, 0.6, 0x23232e, { outline: 0.02 }));
    [[49.3, -9.9, 0], [48.5, -10.1, 0], [49.2, -10, 0.7]].forEach(p => crateStatic(p[0], p[1], 0.7, p[2], 0x3a3f5c));
    D('wood', 49.2, 0.18, -2.2, 0.9, 0.36, 2.6, 0x3a2414, { ry: 0.12, outline: 0.03 });                      // an upturned skiff
    sign('SALT LANE', 46.08, 3.5, -3.3, Math.PI / 2, 3.4, 0.8, '#e8e2d0', '#101216');
    lamp(49.7, -3.4, -1, 0);
    // Salt Lane itself: a slot between two sheds, one lamp, somebody's rubbish
    dumpster(37.2, -10.1, false, 0x39414a); crateStatic(44.4, -10.3, 0.9); crateStatic(44.5, -10.2, 0.6, 0.9, 0x6e4a2c);
    D('flat', 40.6, 0.012, -8.3, 2.6, 0.02, 1.6, 0x1c2230, { outline: 0, ry: 0.3 });
    cyl('flat', 34.2, 2.6, -6.12, 0.1, 0.1, 5.2, 0x23232e, { outline: 0.02 }); cyl('flat', 43.6, 2.2, -10.88, 0.09, 0.09, 4.4, 0x23232e, { outline: 0.02 });
    D('flat', 39.5, 3.3, -6.1, 0.9, 0.12, 0.3, 0x23232e, { outline: 0.02 }); D('glow', 39.5, 3.18, -6.25, 0.5, 0.1, 0.3, 0xffe9a0, { outline: 0 });
    W.laneLamp = [39.5, 3.1, -6.6];
    // where the satchel was dumped
    D('flat', 41.6, 0.14, -6.7, 0.55, 0.16, 0.4, 0x7a5a2c, { ry: 0.4, outline: 0.03 }); D('flat', 41.1, 0.06, -6.9, 0.32, 0.03, 0.22, 0xf4f1e6, { ry: -0.3, outline: 0.015 });
    const cx0 = 49.5, cz0 = 11.8;
    [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach(o => D('metal', cx0 + o[0], 4, cz0 + o[1], 0.22, 8, 0.22, 0x59605c, { outline: 0.03 }));
    solid(cx0 - 1.1, cz0 - 1.1, cx0 + 1.1, cz0 + 1.1, 0, 8.4, { cam: false });
    D('metal', cx0, 8.2, cz0, 2.2, 0.5, 2.2, 0x59605c, { outline: 0.04 }); D('flat', cx0 + 0.3, 8.9, cz0, 1.4, 0.9, 1.2, 0x23232e, { outline: 0.04 });
    D('metal', cx0 + 5.5, 9.1, cz0, 12, 0.35, 0.5, 0x59605c, { rz: 0.12, outline: 0.04 });
    cyl('flat', cx0 + 10.5, 6.7, cz0, 0.02, 0.02, 4.6, 0x15151f, { outline: 0 }); D('flat', cx0 + 10.5, 4.4, cz0, 0.4, 0.5, 0.25, 0x23232e, { outline: 0.03 });
    // benches facing the river
    [[51, 8.7], [51, 15.3]].forEach(p => { D('wood', p[0], 0.45, p[1], 0.5, 0.08, 1.8, PLANK, { outline: 0.02 }); D('wood', p[0] - 0.22, 0.8, p[1], 0.08, 0.5, 1.8, PLANK, { outline: 0.02 });
      solid(p[0] - 0.3, p[1] - 0.9, p[0] + 0.3, p[1] + 0.9, 0, 0.5, { cam: false }); });
    lamp(46.6, 12.8, 1, 0); lamp(60.6, 16.6, -1, 0);
    // the flood board on the last post of the landing: HIGH WATER, MARCH 1938, and the names under it
    D('wood', 64.82, 1.25, 12, 0.08, 1.3, 1.0, 0x5d4a36, { outline: 0.02 });
    sign('HIGH WATER \u00b7 1938', 64.76, 1.72, 12, -Math.PI / 2, 0.95, 0.24, '#e8e2d0', '#2c3440');
    D('flat', 64.76, 1.32, 12, 0.012, 0.035, 0.9, 0x8a1f24, { outline: 0 });
    for (let i = 0; i < 5; i++) D('flat', 64.76, 1.12 - i * 0.12, 12, 0.012, 0.03, 0.62 - (i % 2) * 0.14, 0xd8d0bc, { outline: 0 });
    // the strongbox on the end of the pier
    B('metal', 63.8, 7.6, 64.8, 8.4, 0, 0.7, 0x3c5078, { outline: 0.04 }); D('flat', 64.3, 0.72, 8.0, 1.04, 0.06, 0.84, 0xffb52e, { outline: 0 });

    // ----- v0.2: ladders, the tenement roofs and the plank between them -----
    ladder('alleyW', -3.5, 37.8, 1, 0, 0, 11, -5.3, 37.8);
    ladder('alleyE', 3.5, 20.8, -1, 0, 0, 9, 5.3, 20.8);
    ladder('yard', 25.2, -0.35, 0, 1, 0, 5.2, 25.2, -1.7);
    ladder('streetE', 6.6, 18, 0, -1, 0, 9, 6.6, 19.6);
    ladder('streetW', -38, 18, 0, -1, 0, 11, -38, 19.6);   // the fire escape Brother Cask's men keep pulled up
    parapet(-46, 18, -3.5, 50, 11, [{ side: 'e', a: 37.0, b: 38.6 }, { side: 'e', a: 43.2, b: 44.8 }, { side: 'n', a: -38.7, b: -37.3 }], 0x5c3c4e);
    parapet(3.5, 18, 46, 50, 9, [{ side: 'w', a: 20.0, b: 21.6 }, { side: 'w', a: 43.2, b: 44.8 }, { side: 'n', a: 5.9, b: 7.3 }], 0x2f3f62);
    ramp('wood', -4.3, 43.3, 4.3, 44.7, 8.5, 11, 9, 'x', 0xb98a55); rails(-4.3, 43.3, 4.3, 44.7, 11, 9, 'x');
    [[-3.3, 43.25], [-3.3, 44.75], [3.3, 43.25], [3.3, 44.75]].forEach(p => D('flat', p[0], 6.5, p[1], 0.12, 13, 0.12, 0x23232e, { outline: 0.02 }));
    // west roof: laundry, a stair hut, a water tower
    waterTower(-32, 30, 11); acUnit(-11, 21.5, 11); acUnit(-24, 47.6, 11);
    B('brick', -42, 40, -37, 45.5, 11, 13.6, 0x5c3c4e, { outline: 0.06 }); B('roof', -42.2, 39.8, -36.8, 45.7, 13.6, 13.8, 0x3a3f5c, { outline: 0.05 });
    D('flat', -36.94, 12.2, 42.7, 0.06, 2.2, 1.2, 0x3f6b55, { outline: 0.03 });
    [[-23, 35.4], [-11, 35.4], [-23, 41], [-11, 41]].forEach(p => { solid(p[0] - 0.1, p[1] - 0.1, p[0] + 0.1, p[1] + 0.1, 11, 13.2, { cam: false }); D('flat', p[0], 12.1, p[1], 0.1, 2.2, 0.1, 0x23232e, { outline: 0.02 }); });
    [35.4, 41].forEach(z => D('flat', -17, 13.1, z, 12, 0.03, 0.03, 0xece6d6, { outline: 0.01 }));
    const rnd = SC.seeded(77), cloth = [0xece6d6, 0x8a1f24, 0x6f8fb0, 0xffe14a, 0x3f6b55, 0xc9a063];
    for (let x = -22; x < -11.5; x += 1.15) [35.4, 41].forEach(z => { if (rnd() < 0.78) { const w = 0.6 + rnd() * 0.4, h = 0.5 + rnd() * 0.6; D('flat', x, 13.05 - h / 2, z, w, h, 0.03, SC.pick(cloth), { outline: 0.02, rz: (rnd() - 0.5) * 0.1 }); } });
    [[-28, 24], [-8, 46]].forEach(p => B('brick', p[0] - 0.6, p[1] - 0.6, p[0] + 0.6, p[1] + 0.6, 11, 12.8, 0x6e3a4e, { outline: 0.05 }));
    // east roof: antennas, a chimney, a water tower
    waterTower(36, 40, 9); acUnit(13, 31, 9); acUnit(27, 46.5, 9);
    [[16, 24], [30, 28], [20, 40]].forEach(p => { D('flat', p[0], 10.4, p[1], 0.07, 2.8, 0.07, 0x23232e, { outline: 0.02 });
      [0.9, 0.6, 0.35].forEach((w, i) => D('flat', p[0], 11 + i * 0.35, p[1], w * 1.6, 0.04, 0.04, 0x23232e, { outline: 0.015, ry: 0.3 })); });
    B('brick', 10.5, 43, 11.7, 44.2, 9, 10.9, 0x3c5078, { outline: 0.05 });
    // the Lethe's side door, where Otis takes the air
    D('flat', -3.38, 1.25, 24.7, 0.08, 2.4, 1.2, 0x3a2414, { outline: 0.03 }); D('flat', -3.3, 1.2, 24.25, 0.08, 0.08, 0.12, 0xc9a063, { outline: 0 });
    D('flat', -3.48, 2.55, 26.0, 0.12, 0.1, 1.4, 0x15151f, { outline: 0.02 });
    D('glow', -3.38, 2.62, 26.0, 0.05, 0.12, 1.4, 0xffd76a, { outline: 0 }); D('flat', -3.2, 2.85, 26.0, 0.5, 0.06, 1.7, 0x23232e, { outline: 0.02 });
    // back of the warehouse office: a gap in the stacks where something was hidden
    crateStatic(-31.2, 4.9, 0.7, 4, 0xd9a05f);

    if (SC.detail) SC.detail('block', W.kit);   // what is on the walls and the floors (detail.js)
    W.statics = batch.build(G.scene); batch = null;
    buildVan();
    // neon, windows, fires: the eight nearest of these light whatever stands near them
    const L = G.addLamp;
    L(-2.4, 4.4, 23.5, 0x19d3c5, 0.9, 8); L(2.4, 5.0, 29, 0xff5a1f, 0.8, 8); L(0, 4.0, 44.6, 0xffc23a, 0.5, 7);                      // LETHE, ROOMS, NO WAY OUT
    L(-2.6, 2.5, 26, 0xffe6c0, 0.6, 5.5);                                                                                           // the side door
    L(-9.2, 3.6, 16.8, 0x19d3c5, 0.7, 8); L(-6, 2.4, 17.0, 0xffe2c0, 0.6, 5.5); L(-12.8, 1.8, 17.0, 0xffe2c0, 0.55, 6);              // THE LETHE on Ferry Street, its door, its windows
    L(12, 1.8, 16.6, 0xffe6c0, 0.8, 7); L(25, 1.8, 16.6, 0xb9e0ff, 0.8, 7); L(38, 1.9, 16.6, 0x8fe8a0, 0.8, 7);                    // the shops
    L(-14, 2.2, 27.4, 0xffe6c8, 1.0, 7.5); L(-9.5, 2.2, 27.4, 0xffe6c8, 1.0, 7.5); L(-6, 2.2, 27.4, 0xffe6c8, 1.0, 7.5); L(-11, 2.6, 22.5, 0xffc98a, 0.9, 8); L(-20, 2.4, 29.5, 0xffd9a0, 0.6, 6); L(-14, 1.2, 20.9, 0xffd76a, 0.6, 4.5); L(-16.6, 1.3, 22.5, 0xffb52e, 0.7, 4.5); L(-21.7, 2.5, 29, 0xffe9a0, 0.6, 5); // inside the Lethe
    L(48.4, 1.7, 14.0, 0xffe6c0, 0.6, 5.5); L(57.8, 1.6, 15.2, 0xffe6c0, 0.45, 5);                                                    // the ticket booth, the tug
    L(W.laneLamp[0], W.laneLamp[1], W.laneLamp[2], 0xffe2b0, 1.3, 10);                                                              // Salt Lane's one lamp
    L(11, 3.9, 6.9, 0xe8e2d0, 0.5, 7);                                                                                              // GANTRY WHARF
    L(35.5, 1.2, 9.2, 0xff8a2a, 1.2, 7, 0.5); L(-36, 1.2, 15, 0xff8a2a, 1.2, 7, 0.5); L(-4.2, 1.2, -36.6, 0xff8a2a, 1.2, 7, 0.5);  // barrel fires
    L(15, 15.2, -44.6, 0xff3b30, 0.55, 20); L(-18, 12.4, -43.8, 0xffc23a, 0.8, 14);                                                  // MERIDIAN, EVERYBODY PAYS
    L(22.9, 8.6, -27.5, 0xffb52e, 0.7, 5); L(30.6, 9.2, -33, 0x9fb8d8, 0.6, 6);                                                     // her radio, her window
    L(-30, 5.5, -8.3, 0xffe9a0, 1.1, 6.5);                                                                                          // the desk lamp
    W.van.lamps = [L(4.3, 0.9, 17.6, 0xfff0c0, 1.2, 7), L(-4.3, 0.9, 17.6, 0xff2a20, 1.1, 6), L(0, 2.0, 19.6, 0xff2a20, 0.35, 6)]; W.van.lamps.forEach(l => { l.on = false; });
    buildRiver();
    buildPuddles();
    barrel(6.2, 9.4); barrel(-22, 15.8, 0.15); barrel(17, -12.5); barrel(24.6, -6.2); barrel(10.8, -4.4);
    barrel(-6, -12.2); barrel(-19.6, -6.4); barrel(-20, -30, 9); barrel(6.5, -26, 11); barrel(26, -40.6, 11); barrel(16.5, -27, 11);
  };

  /* ---------- the Long Night van, backed across the mouth of the alley: how they meant to carry him out ---------- */
  function buildVan() {
    const g = new THREE.Group(), body = G.toon({ color: 0x2c3038 }), dark = G.toon({ color: 0x14161b }), part = (geo, mat, x, y, z, t) => { const m = G.inked(geo, mat, t === undefined ? 0.04 : t); m.position.set(x, y, z); g.add(m); return m; };
    part(new THREE.BoxGeometry(4.5, 2.5, 2.2), body, -1.05, 1.75, 0); part(new THREE.BoxGeometry(1.9, 1.7, 2.1), body, 2.3, 1.35, 0); part(new THREE.BoxGeometry(6.6, 0.3, 2.0), dark, 0, 0.5, 0);
    part(new THREE.BoxGeometry(0.9, 0.7, 1.9), new THREE.MeshBasicMaterial({ color: 0x0c1016 }), 2.75, 1.75, 0, 0);
    [[-2.2, 1.02], [-2.2, -1.02], [2.2, 1.02], [2.2, -1.02]].forEach(p => { const w = part(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12), dark, p[0], 0.42, p[1], 0.03); w.rotation.x = Math.PI / 2; });
    const name = G.canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#d8d4c6'; c.font = '700 44px Georgia, serif'; c.textAlign = 'center'; c.fillText('LONG NIGHT HOLDINGS', w / 2, 62); c.font = '400 24px Georgia, serif'; c.fillText('CANAL STREET', w / 2, 100); });
    [1.11, -1.11].forEach(z => { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ map: name, transparent: true })); p.position.set(-1.05, 2.1, z); p.rotation.y = z > 0 ? 0 : Math.PI; g.add(p); });
    [[3.27, 0.7, 0xfff0c0], [3.27, -0.7, 0xfff0c0], [-3.32, 0.8, 0xff2a20], [-3.32, -0.8, 0xff2a20]].forEach(p => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.34), new THREE.MeshBasicMaterial({ color: p[2], fog: false })); m.position.set(p[0], 0.95, p[1]); g.add(m); });
    g.position.set(0, 0, 17.6); G.scene.add(g);
    W.van = { g, sol: solid(-3.5, 16.5, 3.5, 18.7, 0, 3.1) };
    W.setVan(false);
  }
  W.setVan = function (on) { if (!W.van || W.van.on === on) return; W.van.on = on; W.van.g.visible = on; W.van.sol.on = on; if (W.van.lamps) W.van.lamps.forEach(l => { l.on = on; }); };

  /* ---------- the office skylight: one pane that can be put through ---------- */
  function skylight(x0, z0, x1, z1, y) {
    const g = new THREE.Group(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ink = new THREE.MeshBasicMaterial({ color: 0x15151f });
    const pane = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0), new THREE.MeshBasicMaterial({ color: 0x9fd7ff, transparent: true, opacity: 0.28, depthWrite: false })); pane.position.set(cx, y - 0.06, cz); pane.renderOrder = 5; g.add(pane);
    const bar = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.44, d), ink); m.position.set(x, y - 0.18, z); G.scene.add(m); return m; };
    bar(x1 - x0, 0.15, cx, z0 + 0.075); bar(x1 - x0, 0.15, cx, z1 - 0.075); bar(0.15, z1 - z0, x0 + 0.075, cz); bar(0.15, z1 - z0, x1 - 0.075, cz);
    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, z1 - z0), ink); mid.position.set(cx, y - 0.18, cz); g.add(mid);
    G.scene.add(g);
    W.sky = { g, sol: solid(x0, z0, x1, z1, y - 0.4, y), x: cx, y, z: cz, broken: false };
  }
  W.breakSkylight = function (quiet) {
    const s = W.sky; if (!s || s.broken) return; s.broken = true; s.g.visible = false; s.sol.on = false;
    if (!quiet) { const p = new THREE.Vector3(s.x, s.y, s.z); for (let i = 0; i < 5; i++) G.fx.puff(p.clone().add(new THREE.Vector3(SC.rand(-1.4, 1.4), -0.4 - i * 0.7, SC.rand(-1.6, 1.6))), 2, 0.5, 0xcfe6ff); SC.audio && SC.audio.sfx('glass'); }
  };
  W.hallDark = function (on) { W.hallLights.forEach(l => { l.intensity = l.userData.base * (on ? 0.07 : 1); }); W.dark = !!on; };

  /* ---------- standing water: it has been raining since before he died ---------- */
  function buildPuddles() {
    const texs = [5, 11].map(seed => G.canvasTex(128, 128, (g, w, h) => {
      const rnd = SC.seeded(seed), blob = () => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = rnd() * 6.3, r = rnd() * 16; g.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r * 0.7, 26 + rnd() * 18, 18 + rnd() * 14, rnd() * 3, 0, 7); } };
      g.clearRect(0, 0, w, h); g.lineJoin = 'round';
      blob(); g.strokeStyle = 'rgba(7,7,13,0.85)'; g.lineWidth = 5; g.stroke(); g.fillStyle = 'rgba(14,18,54,0.78)'; g.fill();
      g.save(); g.clip(); g.fillStyle = 'rgba(96,118,214,0.32)'; g.beginPath(); g.ellipse(52, 50, 40, 15, -0.3, 0, 7); g.fill();
      g.strokeStyle = 'rgba(214,226,255,0.75)'; g.lineWidth = 2.2; g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const x = 30 + rnd() * 60, y = 40 + rnd() * 46, l = 8 + rnd() * 16; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 3, x + l, y); g.stroke(); }
      g.restore();
    }));
    const mats = texs.map(t => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    [[1.0, 38.9, 3.2, 2.2, 0.3], [-0.9, 30.6, 2.3, 1.6, 1.2], [1.6, 23.2, 2.7, 1.7, -0.4],
      [-26, 13.6, 3.8, 2.4, 0.1], [-12, 10, 3.2, 2.1, 2.8], [2, 13.9, 3.6, 2.3, 0.5], [14, 9.7, 3, 1.9, -0.2], [25, 13.8, 3.8, 2.5, 3.3], [37, 10.4, 3.2, 2.1, 0.4],
      [12.5, -3, 3.6, 2.3, 0.9], [22, -13, 3.2, 2.1, -0.6], [29.5, -9.4, 2.7, 1.9, 2.2], [-11, 33, 2.8, 1.9, 0.2, 11]
    ].forEach((p, i) => { const m = new THREE.Mesh(geo, mats[i % 2]); m.position.set(p[0], (p[5] || 0) + 0.03, p[1]); m.scale.set(p[2], 1, p[3]); m.rotation.y = p[4]; m.renderOrder = 2; G.scene.add(m); });
  }

  /* ---------- the river: dark water, ink-stroke ripples, a tug that rides the swell ---------- */
  function buildRiver() {
    const t = G.canvasTex(256, 256, (g, w, h) => {
      const rnd = SC.seeded(71); g.fillStyle = '#0d1436'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const y = rnd() * h, x = rnd() * w, l = 20 + rnd() * 50; g.strokeStyle = rnd() < 0.7 ? 'rgba(90,110,180,0.55)' : 'rgba(200,215,255,0.5)'; g.lineWidth = 1.5 + rnd() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
    }, true);
    t.repeat.set(30, 30);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 220), new THREE.MeshBasicMaterial({ map: t }));
    water.rotation.x = -Math.PI / 2; water.position.set(146, -0.9, 10); G.scene.add(water);
    const glint = new THREE.Mesh(new THREE.PlaneGeometry(6, 90), new THREE.MeshBasicMaterial({ color: 0xfff2c4, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    glint.rotation.x = -Math.PI / 2; glint.position.set(96, -0.85, 10); glint.rotation.z = 0.12; G.scene.add(glint);
    const tug = new THREE.Group(), red = G.toon({ color: 0x8a1f24 }), cream = G.toon({ color: 0xece6d6 }), ink = G.toon({ color: 0x23232e });
    const part = (geo, mat, x, y, z) => { const m = G.inked(geo, mat, 0.04); m.position.set(x, y, z); tug.add(m); return m; };
    part(new THREE.BoxGeometry(8.5, 1.4, 2.8), red, 0, -0.2, 0); part(new THREE.BoxGeometry(8.6, 0.25, 2.9), ink, 0, 0.55, 0);
    part(new THREE.BoxGeometry(2.6, 1.6, 2.0), cream, 0.8, 1.45, 0); part(new THREE.BoxGeometry(2.9, 0.15, 2.3), ink, 0.8, 2.3, 0);
    part(new THREE.CylinderGeometry(0.3, 0.35, 1.4, 10), ink, -0.6, 2.9, 0);
    for (let i = 0; i < 3; i++) part(new THREE.BoxGeometry(0.45, 0.45, 0.04), new THREE.MeshBasicMaterial({ color: 0xffd76a, fog: false }), 0.2 + i * 0.6, 1.55, 1.02);
    tug.position.set(57.5, -0.55, 16.4); G.scene.add(tug);
    const nm = G.canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#ece6d6'; g.font = 'italic 900 36px Impact, sans-serif'; g.textAlign = 'center'; g.fillText('PERSEVERANCE', w / 2, 44); });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshBasicMaterial({ map: nm, transparent: true })); plate.position.set(-1.6, -0.25, 1.42); tug.add(plate);
    W.dyn.push(tt => { tug.position.y = -0.55 + Math.sin(tt * 0.9) * 0.08; tug.rotation.z = Math.sin(tt * 0.7) * 0.02; tug.rotation.x = Math.sin(tt * 0.55) * 0.015; t.offset.x = tt * 0.004; t.offset.y = Math.sin(tt * 0.2) * 0.01; });
  }

  /* ---------- drums of lamp oil: hit one and step back ---------- */
  let drumMat, bandMat;
  function barrel(x, z, y) {
    y = y || 0;
    drumMat = drumMat || G.toon({ color: 0xc22a2a }); bandMat = bandMat || G.toon({ color: 0xffe14a });
    const g = new THREE.CylinderGeometry(0.42, 0.42, 1.1, 10), m = G.inked(g, drumMat.clone(), 0.04);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.435, 0.18, 10), bandMat); band.position.y = 0.1; m.add(band);
    const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.437, 0.437, 0.05, 10), G.outlineMat); lbl.position.y = 0.1; lbl.scale.set(1, 1, 1); m.add(lbl); lbl.position.y = 0.21;
    m.position.set(x, y + 0.55, z); G.scene.add(m);
    const b = { m, x, y, z, alive: true, fuse: 0, sol: solid(x - 0.42, z - 0.42, x + 0.42, z + 0.42, y, y + 1.1, { cam: false }) };
    W.barrels.push(b); return b;
  }
  W.lightBarrel = function (b, t) { if (b.alive && !b.fuse) { b.fuse = t || 0.45; SC.audio && SC.audio.sfx('fuse'); } };
  W.explode = function (b) {
    if (!b.alive) return; b.alive = false; b.sol.on = false; b.m.removeFromParent();
    const FX = G.fx, p = new THREE.Vector3(b.x, b.y + 0.6, b.z), R = 3.4;
    FX.ring(new THREE.Vector3(b.x, b.y, b.z), 0xff5a1f, 0.6, R, 0.5); FX.ring(new THREE.Vector3(b.x, b.y, b.z), 0xffe14a, 0.3, R * 0.7, 0.4);
    FX.burst(p, 0xff7a1f, 3.2); FX.burst(p, 0xffffff, 2); FX.puff(p, 6, 1.4, 0x3a3f5c);
    FX.spawn({ tex: G.tex.ink, pos: new THREE.Vector3(b.x, b.y + 0.05, b.z), ground: true, size: 3.6, life: 6, alpha: 0.8, rot: Math.random() * 6, hold: 0.8 });
    p.y += 1.6; FX.word('KA-BOOM!', p, '#ff7a1f', 2.4); FX.light(p, 0xff7a1f, 160, 0.6);
    SC.cam.shake(0.8); SC.time.hitstop = Math.max(SC.time.hitstop, 0.06); SC.audio && SC.audio.sfx('boom'); SC.emit('flash', '#ff7a1f');
    for (const e of SC.enemies) { if (!e.hittable() || Math.abs(e.pos.y - b.y) > 2.5) continue; const dx = e.pos.x - b.x, dz = e.pos.z - b.z, d = Math.hypot(dx, dz) || 0.01;
      if (d < R + e.r) { e.hit(d < 1.8 ? 46 : 32, dx / d, dz / d, { heavy: true, power: true, blast: true }); e.burn = 2.5; SC.player.stats.blasts = (SC.player.stats.blasts || 0) + 1; } }
    const pl = SC.player, pd = SC.dist2(pl.pos.x, pl.pos.z, b.x, b.z);
    if (pd < 2.6 && Math.abs(pl.pos.y - b.y) < 2) SC.hitPlayer(16, b.x, b.z, true);
    for (const c of W.crates) if (c.alive && SC.dist2(c.x, c.z, b.x, b.z) < R && Math.abs(c.y - b.y) < 2) W.breakCrate(c);
    for (const o of W.barrels) if (o !== b && SC.dist2(o.x, o.z, b.x, b.z) < R + 0.6 && Math.abs(o.y - b.y) < 2) W.lightBarrel(o, 0.2);
  };

  /* ---------- things worth finding: Tally's IOUs, Ruth's locket ---------- */
  let noteMat, sealMat, goldMat;
  W.addCollectible = function (o) {
    noteMat = noteMat || new THREE.MeshBasicMaterial({ color: 0xf4f1e6, fog: false }); sealMat = sealMat || new THREE.MeshBasicMaterial({ color: 0xc22a2a, fog: false });
    goldMat = goldMat || new THREE.MeshBasicMaterial({ color: 0xffc23a, fog: false });
    let m;
    if (o.kind === 'match') { m = G.inked(new THREE.BoxGeometry(0.26, 0.05, 0.38), new THREE.MeshBasicMaterial({ color: 0x8a1f24, fog: false }), 0.03); const st = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.052, 0.07), noteMat); st.position.z = -0.12; m.add(st); }
    else if (o.kind === 'locket') { m = G.inked(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 14), goldMat, 0.03); m.rotation.x = Math.PI / 2; const gem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 8), sealMat); m.add(gem); }
    else { m = G.inked(new THREE.BoxGeometry(0.46, 0.04, 0.32), noteMat, 0.03); const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 8), sealMat); seal.position.set(0.1, 0.03, 0.06); m.add(seal); }
    const hold = new THREE.Group(); hold.add(m); hold.position.set(o.x, o.y + 0.75, o.z); (W.areaRoot || G.scene).add(hold);
    const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.burst, color: o.kind === 'locket' ? 0xffc23a : 0xffffff, transparent: true, depthWrite: false, fog: false }));
    glint.scale.set(0.9, 0.9, 1); hold.add(glint);
    const c = Object.assign({ hold, glint, t: Math.random() * 6 }, o); W.collect.push(c); return c;
  };

  /* ---------- interactables, pickups, crates ---------- */
  W.addInteract = function (o) {
    const it = Object.assign({ r: 2.1, on: true, y: 0, label: 'LOOK' }, o);
    if (it.marker) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: it.marker === 'clue' ? G.tex.mark : it.marker === 'climb' ? G.tex.up : G.tex.alert, transparent: true, depthWrite: false, fog: false }));
      s.scale.set(0.9, 0.9, 1); s.position.set(it.x, it.y + (it.mh || 1.7), it.z); s.visible = false; (W.areaRoot || G.scene).add(s); it.spr = s;
    }
    W.interacts.push(it); return it;
  };
  W.nearestInteract = function (p) {
    let best = null, bd = 1e9;
    for (const it of W.interacts) {
      if (!it.on || (it.when && !it.when())) continue;
      if (Math.abs(p.y - it.y) > 2.2) continue;
      const d = SC.dist2(p.x, p.z, it.x, it.z), k = d + (it.minor ? 0.8 : 0); if (d < it.r && k < bd) { bd = k; best = it; }   // the story wins a tie with an optional lead
    }
    return best;
  };
  /* the nearest thing worth a glance: further out than you can use it from */
  W.lookable = function (p) {
    let best = null, bd = 6.5;
    for (const it of W.interacts) {
      if (!it.on || (it.when && !it.when())) continue;
      if (Math.abs(p.y - it.y) > 2.2) continue;
      const d = SC.dist2(p.x, p.z, it.x, it.z); if (d < bd) { bd = d; best = it; }
    }
    return best;
  };
  const pickMat = {};
  W.dropScrip = function (x, y, z, amount) {
    const m = pickMat.scrip || (pickMat.scrip = new THREE.MeshBasicMaterial({ color: 0xffe14a, fog: false }));
    const n = Math.min(amount, 4);
    for (let i = 0; i < n; i++) {
      const o = G.inked(new THREE.BoxGeometry(0.34, 0.03, 0.2), m, 0.025);
      const px = x + SC.rand(-0.7, 0.7), pz = z + SC.rand(-0.7, 0.7); o.position.set(px, y + 0.7, pz); o.rotation.x = 0.5; G.scene.add(o);
      W.pickups.push({ kind: 'scrip', val: Math.round(amount / n * (i + 1)) - Math.round(amount / n * i), o, x: px, y, z: pz, t: Math.random() * 6, delay: 0.5 });
    }
  };
  W.dropPickup = function (kind, x, y, z) {
    const col = kind === 'hp' ? 0xff3b6b : 0xffffff;
    const m = pickMat[kind] || (pickMat[kind] = new THREE.MeshBasicMaterial({ color: col, fog: false }));
    const o = G.inked(new THREE.OctahedronGeometry(0.24), kind === 'hp' ? m : m.clone(), 0.035);
    o.position.set(x, y + 0.7, z); G.scene.add(o);
    W.pickups.push({ kind, o, x, y, z, t: Math.random() * 6 });
  };
  /* put the level back as it was at the start: doors shut, crates whole, nothing lying around */
  W.reset = function () {
    for (const k in W.doors) { const d = W.doors[k]; d.k = d.to = 0; d.sol.on = true; d.m.position.copy(d.from); }
    if (W.sky) { W.sky.broken = false; W.sky.g.visible = true; W.sky.sol.on = true; } if (W.hallLights.length) W.hallDark(false);
    for (const c of W.crates) { if (!c.alive) { c.alive = true; c.sol.on = true; (W.areaRoot || G.scene).add(c.m); } c.hp = 2; }
    while (W.pickups.length) G.scene.remove(W.pickups.pop().o);
    for (const b of W.barrels) { if (!b.alive) { b.alive = true; b.sol.on = true; (W.areaRoot || G.scene).add(b.m); } b.fuse = 0; b.m.material.emissive.setScalar(0); }
  };
  W.breakCrate = function (c) {
    if (!c.alive) return; c.alive = false; c.sol.on = false; c.m.removeFromParent();
    const p = new THREE.Vector3(c.x, c.y + c.s / 2, c.z);
    G.fx.puff(p, 5, 1); G.fx.word(SC.pick(['KRAK!', 'SMASH!', 'KRUNCH!']), p, '#ffb52e', 1.2);
    if (c.loot) W.dropPickup(c.loot, c.x, c.y, c.z);
    W.dropScrip(c.x, c.y, c.z, 2 + (Math.random() * 2 | 0));
    SC.audio && SC.audio.sfx('crate');
  };
  W.update = function (dt, t) {
    for (const k in W.doors) {
      const d = W.doors[k];
      if (d.k !== d.to) { d.k = Math.min(d.to, d.k + dt * 0.9); d.m.position.copy(d.from).addScaledVector(d.open, SC.smooth(d.k)); }
    }
    for (let i = 0; i < W.dyn.length; i++) W.dyn[i](t, dt);
    for (const it of W.interacts) if (it.spr) {
      const vis = !!(it.on && (!it.when || it.when())) && SC.cam.mode === 'follow' && G.camera.position.distanceToSquared(it.spr.position) > 7; it.spr.visible = vis;
      if (vis) { it.spr.position.y = it.y + (it.mh || 1.7) + Math.sin(t * 3 + it.x) * 0.1; const k = 0.85 + Math.sin(t * 6 + it.z) * 0.06; it.spr.scale.set(k, k, 1); }
    }
    const pl = SC.player;
    for (const b of W.barrels) if (b.alive && b.fuse > 0) {
      b.fuse -= dt; b.m.material.emissive.setRGB((t * 16 | 0) % 2 ? 0.9 : 0.2, (t * 16 | 0) % 2 ? 0.7 : 0.1, 0);
      if (b.fuse <= 0) W.explode(b);
    }
    for (const c of W.collect) {
      const on = c.avail(); c.hold.visible = on; if (!on) continue;
      c.t += dt; c.hold.position.y = c.y + 0.75 + Math.sin(c.t * 2.4) * 0.1; c.hold.children[0].rotation.y = c.t * 1.8;
      const k = 0.6 + Math.max(0, Math.sin(c.t * 4)) * 0.6; c.glint.scale.set(k, k, 1); c.glint.material.rotation = c.t;
      if (pl.control && SC.dist2(pl.pos.x, pl.pos.z, c.x, c.z) < 0.95 && Math.abs(pl.pos.y - c.y) < 1.6) {
        G.fx.burst(c.hold.position, c.kind === 'locket' ? 0xffc23a : 0xffffff, 1.6); SC.audio && SC.audio.sfx('clue'); c.take(c);
      }
    }
    for (let i = W.pickups.length - 1; i >= 0; i--) {
      const p = W.pickups[i]; p.t += dt; p.o.position.y = p.y + 0.7 + Math.sin(p.t * 3) * 0.12; p.o.rotation.y = p.t * 2.5;
      if (p.delay > 0) { p.delay -= dt; continue; }
      if (p.kind === 'meter') p.o.material.color.set(SC.PATHS[pl.path || 'ember'].color);
      const d = SC.dist2(pl.pos.x, pl.pos.z, p.x, p.z);
      if (d < 3.2 && Math.abs(pl.pos.y - p.y) < 2.4) { const k = Math.min(1, dt * 7 / Math.max(0.3, d)); p.x += (pl.pos.x - p.x) * k; p.z += (pl.pos.z - p.z) * k; p.o.position.x = p.x; p.o.position.z = p.z; }
      if (d < 0.8 && Math.abs(pl.pos.y - p.y) < 2.4) {
        if (p.kind === 'scrip') { SC.story.addScrip(p.val); SC.audio && SC.audio.sfx('coin'); G.fx.burst(p.o.position, 0xffe14a, 0.6); }
        else { if (p.kind === 'hp') pl.heal(22); else pl.gain(30);
          G.fx.burst(p.o.position, p.kind === 'hp' ? 0xff3b6b : SC.PATHS[pl.path || 'ember'].color, 1.2); SC.audio && SC.audio.sfx('pickup'); }
        G.scene.remove(p.o); W.pickups.splice(i, 1);
      }
    }
  };
  /* ---------- areas (Part Two): one place at a time, swapped whole at a doorway ----------
     An area is { build(K), spawns, exits, inside, underRoof, dry, surface }. Everything its build adds to the scene is
     caught in one group, so leaving the area takes all of it away: geometry, lamps, people, markers, solids. */
  W.kit = { solid, B, D, cyl, building, buildingRooms, parapet, slabWithHoles, ramp, rails, sign, dumpster, car, lamp, container, crateStatic, crate,
    acUnit, waterTower, fireEscape, barrelFire, door, ladder, barrel, batch: () => batch };
  const BLOCK = { inside: W.inside, underRoof: W.underRoof, dry: W.dry, surface: W.surface, inLethe: W.inLethe, inLoft: W.inLoft };
  W.AREAS = { block: Object.assign({ whole: true, build: () => W.build(), spawns: {}, exits: [] }, BLOCK) };
  W.areaId = null; W.areaRoot = null;
  W.capture = function (fn) {   // run fn with everything it adds to the scene put in the current area instead
    const root = W.areaRoot; if (!root) return fn();
    G.scene.add = function () { return root.add.apply(root, arguments); };
    try { return fn(); } finally { delete G.scene.add; }
  };
  W.loadArea = function (id, populate) {
    const def = W.AREAS[id]; if (!def) throw new Error('no area ' + id);
    if (SC.clearEnemies) SC.clearEnemies();
    if (W.areaRoot) { G.scene.remove(W.areaRoot); G.dispose(W.areaRoot); }
    if (SC.humanoids) { const live = h => { let o = h.group; while (o.parent) o = o.parent; return o === G.scene; }; SC.humanoids = SC.humanoids.filter(live); }   // let the last place's people go
    for (const p of W.pickups) p.o.removeFromParent();
    [W.solids, W.dyn, W.interacts, W.pickups, W.crates, W.lamps, W.hallLights, W.barrels, W.collect, G.lamps].forEach(a => { a.length = 0; });
    for (const k in W.ladders) delete W.ladders[k];
    W.doors = {}; W.sky = null; W.van = null; W.dark = false;
    Object.assign(W, { inside: () => false, underRoof: () => false, dry: () => true, inLethe: () => false, inLoft: () => false, surface: () => 'wet' });
    ['inside', 'underRoof', 'dry', 'surface', 'inLethe', 'inLoft'].forEach(k => { if (def[k]) W[k] = def[k]; });
    W.limits = def.limits || null;   // the edge of the world: Part One's block has its own, other areas are walled
    // Friday's own people live in the scene for good; outside Friday's act they must not stand about in other places
    (SC.humanoids || []).forEach(h => { if (h.act === 'friday') { if (SC.act !== 'friday') h.group.visible = false; else if (h.alwaysOn) h.group.visible = true; } });
    W.areaRoot = new THREE.Group(); W.areaRoot.name = 'area:' + id; G.scene.add(W.areaRoot); W.areaId = id; W.area = def;
    W.capture(() => {
      if (def.whole) def.build(W.kit, W);
      else { batch = new G.Batch(); try { def.build(W.kit, W); if (SC.detail) SC.detail(id, W.kit); W.statics = batch.build(W.areaRoot); } finally { batch = null; } }
      if (populate) populate(def);
      if (SC.life) SC.life(id);   // the street going on around him: traffic, a cat, pigeons, rats (life.js)
      if (SC.cases) SC.cases(id);   // the night's side cases, and Teddy Ashgrove (cases.js)
      if (SC.leads) SC.leads(id);   // the big case's leads in this place (leads.js)
      if (SC.extras) SC.extras(id);   // matchbooks, rush jobs, ambushes (extras.js)
      if (SC.thoughts) SC.thoughts(id);   // places that matter to Dez: stand still and he thinks out loud (thoughts.js)
      if (SC.mouth) W.dyn.push((t, dt) => SC.mouth(dt));   // and his mouth, after a fight (thoughts.js)
    });
    return def;
  };
})();
