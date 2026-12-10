/* LINKS: what joins places together: roads that follow the land, bridges over water, fences with gates.

     { "type": "road", "from": [x, z], "to": [x, z], "width": 3, "material": "cobble" }
     { "type": "road", "pts": [[x, z], [x, z], ...], "material": "dirt", "straight": true }
     { "type": "bridge", "from": [x, z], "to": [x, z], "width": 3 }
     { "type": "fence", "area": [x0, z0, x1, z1] | "pts": [[x, z], ...], "gate": [x, z] | true, "style": "wood" }
     { "type": "launchpad", "at": [x, z], "to": [x, y, z] | [x, z], "height": 4 }

   A road with from/to finds its way round walls, cliffs and steep hills (kits/nav); with pts (or straight) it goes
   where it is told. It is a strip of its material laid over the ground, eased round corners, with its sound
   underfoot. Where it crosses water it becomes a bridge by itself (a plank deck with rails, a small arch, solid to
   walk on). Trees and rocks (kits/nature) keep off roads. Fences: wood (posts and two rails), picket (white),
   stone (a low wall) or hedge. An area fence goes all the way round; a gate (a point, or true for the side
   nearest a road) leaves a gap with a gate that swings open when someone comes near. She can vault a low
   fence; foes, pets and path-finding go round by the gate.
   A launch pad throws whoever steps on it (players) in an arc to `to` (over a gap, up a cliff, onto a roof);
   event 'launched' (c, to). kit.launchpad(at, to, opts), kit.road(from, to, opts), kit.fence(area | pts, opts), kit.bridge(from, to, opts), kit.onRoad(x, z). */
GB.module('links', { needs: ['render', 'level'], uses: ['nav', 'materials', 'sound', 'hero', 'character'] }, (gb) => {
  const T = THREE, L = gb.level, R = gb.render;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ROADS = [];   // { pts, hw } for onRoad
  const GATES = [];
  const mat = (name, tint) => {
    const m = gb.materials && gb.materials.material ? gb.materials.material(name) : null;
    if (m && !tint) return m;
    const c = m ? m.clone() : new T.MeshLambertMaterial();
    if (tint !== undefined) c.color = new T.Color(tint);
    return c;
  };
  const groundY = (x, z) => (L.base ? L.base(x, z) : 0);
  const wet = (x, z) => !!L.inWater(x, z);

  // ---- a line: corners eased (Chaikin), then a point every half metre
  function smoothLine(pts, n) {
    let p = pts.map((q) => [q[0], q[1]]);
    for (let k = 0; k < (n === undefined ? 2 : n) && p.length > 2; k++) {
      const o = [p[0]];
      for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; o.push([lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)], [lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75)]); }
      o.push(p[p.length - 1]); p = o;
    }
    return p;
  }
  function densify(pts, step) {
    const o = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / step));
      for (let k = 1; k <= n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
    }
    return o;
  }
  // the side direction (left normal) at each point
  function sides(p) {
    return p.map((_, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      return [-dz / l, dx / l];
    });
  }

  // ---- boxes merged into one mesh (posts, rails, planks), each turned by its own yaw
  function boxes(list, material) {
    const pos = [], nor = [], uv = [];
    const v = new T.Vector3(), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), nm = new T.Matrix3();
    for (const b of list) {
      const g = new T.BoxGeometry(b.w, b.h, b.d).toNonIndexed();
      const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      e.set(0, b.yaw || 0, 0); q.setFromEuler(e); m4.compose(v.set(b.x, b.y + b.h / 2, b.z), q, new T.Vector3(1, 1, 1)); nm.getNormalMatrix(m4);
      const big = Math.max(b.w, b.d), p = new T.Vector3(), n = new T.Vector3();
      for (let i = 0; i < P.count; i++) {
        p.fromBufferAttribute(P, i).applyMatrix4(m4); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(U.getX(i) * big, U.getY(i) * Math.max(b.h, 0.3));
      }
      g.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    const mesh = new T.Mesh(geo, material); mesh.castShadow = true; mesh.receiveShadow = true;
    R.scene.add(mesh); L.levelMeshes.push(mesh);
    return mesh;
  }
  // solids along a line from a to b: one box when it runs along x or z, else small squares
  function lineSolids(a, b, hw, y0, y1, out, extra) {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    if (len < 1e-3) return;
    const push = (s) => { Object.assign(s, extra || {}); L.solids.push(s); out.push(s); };
    if (Math.abs(dx) < 1e-3 || Math.abs(dz) < 1e-3) {
      push({ x0: Math.min(a[0], b[0]) - hw, x1: Math.max(a[0], b[0]) + hw, z0: Math.min(a[1], b[1]) - hw, z1: Math.max(a[1], b[1]) + hw, y0: typeof y0 === 'function' ? y0(0.5) : y0, y1: typeof y1 === 'function' ? y1(0.5) : y1, ramp: null });
      return;
    }
    const step = Math.max(0.3, hw * 1.4), n = Math.ceil(len / step), r = Math.max(hw, step * 0.55);
    for (let k = 0; k <= n; k++) { const t = k / n, x = a[0] + dx * t, z = a[1] + dz * t; push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0: typeof y0 === 'function' ? y0(t) : y0, y1: typeof y1 === 'function' ? y1(t) : y1, ramp: null }); }
  }
  function dropAll(h) {
    for (const s of h.solids || []) { const i = L.solids.indexOf(s); if (i >= 0) L.solids.splice(i, 1); }
    for (const m of h.meshes || []) { const j = L.levelMeshes.indexOf(m); if (j >= 0) L.levelMeshes.splice(j, 1); if (m.parent) m.parent.remove(m); R.dispose(m); }
    for (const r of h.regions || []) { const q = gb.sound ? gb.sound.SURF_REGIONS.indexOf(r) : -1; if (q >= 0) gb.sound.SURF_REGIONS.splice(q, 1); }
    if (h.road) { const i = ROADS.indexOf(h.road); if (i >= 0) ROADS.splice(i, 1); }
    for (const g of h.gates || []) { const i = GATES.indexOf(g); if (i >= 0) GATES.splice(i, 1); }
  }

  // ---- bridges: a plank deck from bank to bank, a small arch, rails both sides
  function bridgeOver(p, i0, i1, width, h) {
    const a = p[i0], b = p[i1], ya = groundY(a[0], a[1]), yb = groundY(b[0], b[1]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), arch = Math.min(1.2, len * 0.04), hw = width / 2;
    const deckAt = (t) => Math.max(lerp(ya, yb, t) + 0.1 + arch * Math.sin(Math.PI * t), t > 0.15 && t < 0.85 ? L.WATER_Y + 0.45 : -1e9);
    const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(len / 0.6)), planks = [], rails = [];
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), y = deckAt(t);
      planks.push({ x, y: y - 0.12, z, w: width, h: 0.12, d: len / n * 0.94, yaw });
    }
    const side = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len], posts = Math.max(2, Math.round(len / 2));
    for (const sgn of [-1, 1]) for (let k = 0; k <= posts; k++) {
      const t = k / posts, x = lerp(a[0], b[0], t) + side[0] * sgn * (hw - 0.08), z = lerp(a[1], b[1], t) + side[1] * sgn * (hw - 0.08);
      rails.push({ x, y: deckAt(t) - 0.1, z, w: 0.12, h: 1.1, d: 0.12, yaw });
      if (k < posts) {
        const t2 = (k + 0.5) / posts, x2 = lerp(a[0], b[0], t2) + side[0] * sgn * (hw - 0.08), z2 = lerp(a[1], b[1], t2) + side[1] * sgn * (hw - 0.08);
        rails.push({ x: x2, y: deckAt(t2) + 0.85, z: z2, w: 0.1, h: 0.1, d: len / posts + 0.05, yaw });
      }
    }
    // piles down into the water under the middle
    for (const t of [0.33, 0.66]) if (len > 6) for (const sgn of [-1, 1]) {
      const x = lerp(a[0], b[0], t) + side[0] * sgn * (hw - 0.3), z = lerp(a[1], b[1], t) + side[1] * sgn * (hw - 0.3), y = deckAt(t);
      const bed = L.heightAt ? Math.min(L.heightAt(x, z), L.WATER_Y - 1) : L.WATER_Y - 1;
      rails.push({ x, y: bed, z, w: 0.25, h: y - 0.12 - bed, d: 0.25, yaw });
    }
    h.meshes.push(boxes(planks, mat('planks')), boxes(rails, mat('planks', 0x9a7a55)));
    lineSolids(a, b, hw * 0.92, (t) => deckAt(t) - 0.35, (t) => deckAt(t), h.solids, { surface: 'wood', bridge: true });
    return { a, b, deckAt };
  }
  function bridge(s) {
    const h = { solids: [], meshes: [], regions: [] };
    bridgeOver([s.from, s.to], 0, 1, s.width || 3, h);
    return h;
  }

  // ---- roads: the line, the strip over the ground, bridges where it is wet
  function roadLine(s) {
    if (s.pts && s.pts.length > 1) return s.pts;
    if (!s.from || !s.to) return null;
    if (!s.straight && gb.nav && gb.nav.path) { const p = gb.nav.path(s.from, s.to); if (p && p.length > 1) return p; }
    return [s.from, s.to];
  }
  function road(s) {
    const h = { solids: [], meshes: [], regions: [] }, line = roadLine(s);
    if (!line) return h;
    const width = s.width || 3, hw = width / 2, p = densify(smoothLine(line, s.corners === false ? 0 : 2), 0.5), sd = sides(p);
    const isWet = p.map((q) => wet(q[0], q[1]) || wet(q[0] + sd[0][0] * 0, q[1]));
    // spans of water: a bridge each, a point onto the bank at both ends
    const spans = [];
    for (let i = 0; i < p.length; i++) if (isWet[i]) { let j = i; while (j + 1 < p.length && isWet[j + 1]) j++; spans.push([Math.max(0, i - 2), Math.min(p.length - 1, j + 2)]); i = j; }
    const onBridge = new Uint8Array(p.length);
    for (const sp of spans) { bridgeOver(p, sp[0], sp[1], s.bridgeWidth || Math.max(2.4, width), h); for (let k = sp[0] + 1; k < sp[1]; k++) onBridge[k] = 1; }
    // the strip: two vertices per point, draped on the ground under each edge
    const pos = [], uv = [], idx = [];
    let run = 0, vi = 0, prev = -1;
    for (let i = 0; i < p.length; i++) {
      if (i) run += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      if (onBridge[i]) { prev = -1; continue; }
      for (const sgn of [-1, 1]) {
        const x = p[i][0] + sd[i][0] * hw * sgn, z = p[i][1] + sd[i][1] * hw * sgn;
        pos.push(x, Math.max(groundY(x, z), groundY(p[i][0], p[i][1]) - 0.4) + 0.035, z); uv.push(sgn < 0 ? 0 : width, run);
      }
      if (prev >= 0) idx.push(prev, prev + 1, vi, prev + 1, vi + 1, vi);
      prev = vi; vi += 2;
    }
    if (idx.length) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx); geo.computeVertexNormals();
      const m = new T.Mesh(geo, mat(s.material || 'cobble')); m.receiveShadow = true; m.renderOrder = 1;
      if (m.material.polygonOffset !== undefined) { m.material = m.material.clone(); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.polygonOffsetUnits = -2; }
      R.scene.add(m); L.levelMeshes.push(m); h.meshes.push(m);
    }
    // its sound underfoot: a small square every 2 m
    if (gb.sound && gb.sound.SURF_REGIONS) {
      const surf = { cobble: 'gravel', dirt: 'gravel', gravel: 'gravel', planks: 'wood', stone: 'concrete', concrete: 'concrete', sand: 'gravel' }[s.material || 'cobble'] || 'gravel';
      for (let i = 0; i < p.length; i += 4) if (!onBridge[i]) { const r = { x0: p[i][0] - hw * 0.8, x1: p[i][0] + hw * 0.8, z0: p[i][1] - hw * 0.8, z1: p[i][1] + hw * 0.8, surface: surf }; gb.sound.SURF_REGIONS.push(r); h.regions.push(r); }
    }
    h.road = { pts: p, hw, x0: Math.min(...p.map((q) => q[0])) - hw, x1: Math.max(...p.map((q) => q[0])) + hw, z0: Math.min(...p.map((q) => q[1])) - hw, z1: Math.max(...p.map((q) => q[1])) + hw };
    ROADS.push(h.road);
    h.length = run; h.bridges = spans.length;
        return h;
  }
  function onRoad(x, z, pad) {
    const m = pad || 0;
    for (const r of ROADS) {
      if (x < r.x0 - m || x > r.x1 + m || z < r.z0 - m || z > r.z1 + m) continue;
      for (let i = 0; i < r.pts.length; i += 1) if (Math.hypot(r.pts[i][0] - x, r.pts[i][1] - z) < r.hw + m) return true;
    }
    return false;
  }

  // ---- fences
  const STYLE = {
    wood: { post: 0x8b6a48, rail: 0x9c7b55, h: 1.1, gap: 2.2, mat: 'planks' },
    picket: { post: 0xf4f1ea, rail: 0xf4f1ea, h: 0.9, gap: 2, mat: 'plaster', pickets: true },
    stone: { post: 0x9a958c, rail: 0x9a958c, h: 0.8, gap: 3, mat: 'stone', wall: true },
    hedge: { post: 0x4f7a3a, rail: 0x4f7a3a, h: 1.3, gap: 3, mat: 'hedge', wall: true, thick: 0.7 }
  };
  function nearestRoadPoint(x, z) {
    let best = null, bd = 1e9;
    for (const r of ROADS) for (const q of r.pts) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; best = q; } }
    return best;
  }
  function fence(s) {
    const st = STYLE[s.style] || STYLE.wood, H = s.height || st.h, h = { solids: [], meshes: [], regions: [], gates: [] };
    let pts = s.pts, closed = false;
    if (s.area) { const [x0, z0, x1, z1] = s.area; pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; closed = true; }
    if (!pts || pts.length < 2) return h;
    const segs = [];
    for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) segs.push([pts[i], pts[(i + 1) % pts.length]]);
    // the gate: on the segment nearest the point asked for (or the nearest road, or the middle of the first side)
    let gate = null;
    if (s.gate) {
      let g = Array.isArray(s.gate) ? s.gate : null;
      if (!g) { const c = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]); g = nearestRoadPoint(c[0], c[1]) || [segs[0][0][0] * 0.5 + segs[0][1][0] * 0.5, segs[0][0][1] * 0.5 + segs[0][1][1] * 0.5]; }
      let best = 1e9;
      segs.forEach((sg, k) => {
        const [a, b] = sg, dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, t = clamp(((g[0] - a[0]) * dx + (g[1] - a[1]) * dz) / l2, 0, 1);
        const d = Math.hypot(a[0] + dx * t - g[0], a[1] + dz * t - g[1]), len = Math.sqrt(l2);
        if (d < best && len > 2.6) { best = d; gate = { k, t: clamp(t, 1.3 / len, 1 - 1.3 / len), len }; }
      });
    }
    const parts = [], thick = st.thick || 0.12;
    for (let k = 0; k < segs.length; k++) {
      const [a, b] = segs[k], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const pieces = gate && gate.k === k ? [[0, gate.t - 1.1 / len], [gate.t + 1.1 / len, 1]] : [[0, 1]];
      for (const pc of pieces) {
        const A = [lerp(a[0], b[0], pc[0]), lerp(a[1], b[1], pc[0])], B = [lerp(a[0], b[0], pc[1]), lerp(a[1], b[1], pc[1])];
        const l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 0.05) continue;
        const yaw = Math.atan2(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(l / st.gap));
        if (st.wall) {
          for (let i = 0; i < Math.max(1, Math.round(l / 1)); i++) {
            const m = Math.max(1, Math.round(l / 1)), t = (i + 0.5) / m, x = lerp(A[0], B[0], t), z = lerp(A[1], B[1], t);
            parts.push({ x, y: groundY(x, z) - 0.2, z, w: thick, h: H + 0.2, d: l / m + 0.02, yaw });
          }
        } else {
          for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(A[0], B[0], t), z = lerp(A[1], B[1], t); parts.push({ x, y: groundY(x, z) - 0.15, z, w: 0.14, h: H + 0.15, d: 0.14, yaw }); }
          for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n, x = lerp(A[0], B[0], t), z = lerp(A[1], B[1], t), gy = groundY(x, z);
            for (const ry of st.pickets ? [0.3, 0.65] : [0.4, 0.85]) parts.push({ x, y: gy + ry * H, z, w: 0.06, h: 0.09, d: l / n + 0.06, yaw });
            if (st.pickets) for (let j = 1; j < Math.round(l / n / 0.25); j++) {
              const tt = (i + j / Math.round(l / n / 0.25)) / n, px = lerp(A[0], B[0], tt), pz = lerp(A[1], B[1], tt);
              parts.push({ x: px + Math.cos(yaw) * 0.05, y: groundY(px, pz), z: pz - Math.sin(yaw) * 0.05, w: 0.03, h: H * 0.95, d: 0.09, yaw });
            }
          }
        }
        lineSolids(A, B, Math.max(0.08, thick / 2), (t) => groundY(lerp(A[0], B[0], typeof t === 'number' ? t : 0.5), lerp(A[1], B[1], typeof t === 'number' ? t : 0.5)) - 0.1,
          (t) => groundY(lerp(A[0], B[0], t), lerp(A[1], B[1], t)) + H, h.solids, { fence: true });
      }
    }
    h.meshes.push(boxes(parts, mat(st.mat, st.wall ? undefined : st.rail)));
    // the gate leaf: hinged at one side of the gap, swings open when someone comes near (no solid: it never blocks)
    if (gate) {
      const [a, b] = segs[gate.k], len = gate.len, t0 = gate.t - 1.1 / len, hx = lerp(a[0], b[0], t0), hz = lerp(a[1], b[1], t0), gy = groundY(hx, hz);
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]), pivot = new T.Group(); pivot.position.set(hx, gy, hz); pivot.rotation.y = yaw;
      const leafH = st.wall ? Math.min(H, 1.1) : H * 0.95, leafMat = mat(st.pickets ? 'plaster' : 'planks', st.wall ? 0x8b6a48 : st.rail);
      for (const ry of [0.25, 0.7]) { const r = new T.Mesh(new T.BoxGeometry(0.05, 0.1, 2.1), leafMat); r.position.set(0, ry * leafH, 1.05); pivot.add(r); }
      for (let j = 0; j < 6; j++) { const r = new T.Mesh(new T.BoxGeometry(0.04, leafH * 0.9, 0.12), leafMat); r.position.set(0.04, leafH * 0.45 + 0.05, 0.15 + j * 0.36); pivot.add(r); }
      pivot.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      R.scene.add(pivot); h.meshes.push(pivot);
      const mid = [lerp(a[0], b[0], gate.t), lerp(a[1], b[1], gate.t)], g = { pivot, yaw, mid, open: 0 };
      GATES.push(g); h.gates.push(g); h.gate = g;
    }
    return h;
  }
  // gates swing open (away from whoever comes) and close again behind them
  gb.phase('camera', (dt) => {
    if (!GATES.length) return;
    const who = [];
    if (gb.hero && gb.hero.hero) who.push(gb.hero.hero);
    if (gb.character && gb.character.ALL) for (const c of gb.character.ALL) if (c !== (gb.hero && gb.hero.hero)) who.push(c);
    for (const g of GATES) {
      let near = false;
      for (const c of who) { const p = c.state && c.state.pos; if (p && Math.hypot(p.x - g.mid[0], p.z - g.mid[1]) < 2.6) { near = true; break; } }
      g.open = clamp(g.open + (near ? 2.5 : -1.2) * dt, 0, 1);
      g.pivot.rotation.y = g.yaw + g.open * 1.75;
    }
  });


  // ---- launch pads: step on one and fly in an arc to where it points (over gaps, up cliffs, onto roofs)
  const PADS = [], FLYING = new Map();
  function launchpad(s) {
    const a = s.at.length === 2 ? [s.at[0], null, s.at[1]] : s.at.slice(), b = s.to.length === 2 ? [s.to[0], null, s.to[1]] : s.to.slice();
    if (a[1] === null || a[1] === 0) a[1] = groundY(a[0], a[2]);
    if (b[1] === null) b[1] = L.groundAt(b[0], b[2], 200, 0.3, 400).y;
    const h = { solids: [], meshes: [], regions: [], pad: null };
    const g = new T.Group(), ring = new T.Mesh(new T.CylinderGeometry(0.9, 1, 0.18, 24), mat('metal', 0x5d6670)),
      top = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 0.04, 24), new T.MeshBasicMaterial({ color: s.color || 0x37d0ff }));
    ring.position.y = 0.09; top.position.y = 0.2; g.add(ring, top);
    const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), arrow = new T.Mesh(new T.ConeGeometry(0.3, 0.5, 3), new T.MeshBasicMaterial({ color: 0xffffff }));
    arrow.rotation.x = Math.PI / 2; arrow.position.set(0, 0.24, 0.25); const turn = new T.Group(); turn.rotation.y = yaw; turn.add(arrow); g.add(turn);
    g.position.set(a[0], a[1], a[2]); R.scene.add(g); h.meshes.push(g);
    const dist = Math.hypot(b[0] - a[0], b[2] - a[2]), peak = Math.max(a[1], b[1]) + (s.height || Math.max(2.5, dist * 0.35));
    h.pad = { a, b, peak, top, cool: 0, time: 0 };
    PADS.push(h.pad);
    return h;
  }
  function flight(P) {
    // up to the peak and down to the target: time up and time down under gravity
    const g = 18, up = Math.sqrt(2 * (P.peak - P.a[1]) / g), down = Math.sqrt(2 * (P.peak - P.b[1]) / g);
    return { g, up, down, T: up + down, vy: g * up };
  }
  gb.phase('react', (dt) => {
    if (!PADS.length && !FLYING.size) return;
    const who = [];
    if (gb.hero && gb.hero.hero) who.push(gb.hero.hero);
    if (gb.character && gb.character.ALL) for (const c of gb.character.ALL) if (c !== (gb.hero && gb.hero.hero) && c.player >= 0) who.push(c);
    for (const P of PADS) {
      P.cool = Math.max(0, P.cool - dt);
      P.top.material.color.setHSL(0.53, 0.8, 0.5 + 0.15 * Math.sin(performance.now() / 160));
      if (P.cool > 0) continue;
      for (const c of who) {
        const p = c.state && c.state.pos; if (!p || FLYING.has(c)) continue;
        if (Math.hypot(p.x - P.a[0], p.z - P.a[2]) < 0.95 && Math.abs(p.y - P.a[1]) < 0.6) { FLYING.set(c, { P, t: 0, f: flight(P) }); P.cool = 0.6; if (gb.sound && gb.sound.sfx) gb.sound.sfx('boing', 1, p); gb.emit('launched', c, P.b); }
      }
    }
    for (const [c, F] of FLYING) {
      F.t += dt; const st = c.state, P = F.P, k = Math.min(1, F.t / F.f.T);
      const x = lerp(P.a[0], P.b[0], k), z = lerp(P.a[2], P.b[2], k), y = P.a[1] + F.f.vy * F.t - 0.5 * F.f.g * F.t * F.t;
      st.pos.x = x; st.pos.z = z; st.pos.y = Math.max(y, F.t > F.f.up ? P.b[1] : -1e9);
      st.vel.x = (P.b[0] - P.a[0]) / F.f.T; st.vel.z = (P.b[2] - P.a[2]) / F.f.T; st.vel.y = F.f.vy - F.f.g * F.t;
      st.grounded = false; if (st.vel.x || st.vel.z) st.yaw = Math.atan2(st.vel.x, st.vel.z);
      if (k >= 1) { st.pos.y = P.b[1] + 0.02; st.vel.x *= 0.3; st.vel.z *= 0.3; st.vel.y = -1; FLYING.delete(c); }
    }
  });

  gb.thing('road', { label: 'Road', fields: { material: ['cobble', 'dirt', 'stone', 'planks', 'sand', 'concrete'] }, place: road, remove: dropAll });
  gb.thing('bridge', { label: 'Bridge', place: bridge, remove: dropAll });
  gb.thing('fence', { label: 'Fence', fields: { style: Object.keys(STYLE) }, place: fence, remove: dropAll });
  gb.thing('launchpad', { label: 'Launch pad', place: launchpad, remove: (h) => { const i = PADS.indexOf(h.pad); if (i >= 0) PADS.splice(i, 1); dropAll(h); } });

  return {
    onRoad, ROADS, GATES, PADS,
    kit: {
      road: (from, to, o) => gb.place(Object.assign({ type: 'road', from, to }, o || {})),
      bridge: (from, to, o) => gb.place(Object.assign({ type: 'bridge', from, to }, o || {})),
      fence: (where, o) => gb.place(Object.assign({ type: 'fence' }, Array.isArray(where[0]) ? { pts: where } : { area: where }, o || {})),
      onRoad: (x, z) => onRoad(x, z),
      launchpad: (at, to, o) => gb.place(Object.assign({ type: 'launchpad', at, to }, o || {})),
      flying: () => FLYING.size,
      fenceStyles: () => Object.keys(STYLE)
    }
  };
});
