/* NATURE: trees, rocks and plants, low-poly and seeded so no two match, drawn in batches (one draw call per shape
   variant however many there are), and scattered by biome.

     { "type": "plant", "kind": "oak", "at": [x, z] | [x, y, z], "seed": 3, "size": 1.2, "yaw": 0 }
     { "type": "scatter", "biome": "forest", "area": [x0, z0, x1, z1], "density": 1, "seed": 1,
       "keep": [[x0, z0, x1, z1], ...] }                                   whole patches of a biome

   Kinds: oak, round, birch, pine, snowpine, palm, dead, bush, berrybush, rock, boulder, outcrop, pebbles, cactus,
   mushroom, bigmushroom, reeds, flowers, fern, stump, log, crystal. Trunks, rocks and cacti are solid (she bumps into
   them and can stand on boulders); leaves, bushes and flowers are not. Each kind comes in a few shapes; the seed picks
   the shape, the turn and a little size, so a row of oaks is a row of different oaks.
   Biomes: forest, pine, snow, beach, desert, meadow, swamp, cave, park, rocky. A scatter keeps off water, cliffs, paths
   (floor areas that are not grass), buildings and the `keep` boxes, keeps a little space between plants, puts rocks on
   slopes and trees on flatter ground. On hills, rock outcrops grow out of steep ground. Everything sits on the land.
   kit.plant(kind, x, z, opts), kit.scatter(biome, area, opts) -> how many, kit.biomes(), kit.plantKinds(),
   kit.natureStats() -> { plants, batches }. */
GB.module('nature', { needs: ['render', 'level'], uses: ['terrain', 'hero', 'links'] }, (gb) => {
  const L = gb.level, T = THREE;
  // ---- seeded numbers
  const rngOf = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  // ---- building shapes: parts are { geo, color } merged into one geometry with a colour per vertex
  const tmpC = new T.Color(), tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpE = new T.Euler(), tmpS = new T.Vector3(), tmpP = new T.Vector3();
  function part(geo, color, at, rot, scale, shade) {
    geo = geo.index ? geo.toNonIndexed() : geo;
    tmpE.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0); tmpQ.setFromEuler(tmpE);
    tmpS.set(scale ? scale[0] : 1, scale ? scale[1] : 1, scale ? scale[2] : 1); tmpP.set(at ? at[0] : 0, at ? at[1] : 0, at ? at[2] : 0);
    geo.applyMatrix4(tmpM.compose(tmpP, tmpQ, tmpS));
    return { geo, color, shade: shade === undefined ? 0.12 : shade };
  }
  function merge(parts, rnd) {
    let n = 0; for (const p of parts) n += p.geo.attributes.position.count;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    for (const p of parts) {
      const a = p.geo.attributes.position, base = new T.Color(p.color);
      for (let i = 0; i < a.count; i += 3) {   // one colour per face, a little varied, darker low down
        const j = (rnd() - 0.5) * p.shade, y = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3;
        tmpC.copy(base).offsetHSL(j * 0.15, 0, j - (y < 0.3 ? 0.04 : 0));
        for (let k = 0; k < 3; k++) { pos[o] = a.getX(i + k); pos[o + 1] = a.getY(i + k); pos[o + 2] = a.getZ(i + k); col[o] = tmpC.r; col[o + 1] = tmpC.g; col[o + 2] = tmpC.b; o += 3; }
      }
      p.geo.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  }
  // a lump: a ball pushed in and out by smooth waves (the same point always moves the same way, so no cracks)
  function lump(r, detail, rough, rnd, squash) {
    const g = new T.IcosahedronGeometry(r, detail), a = g.attributes.position, w = [];
    for (let i = 0; i < 4; i++) w.push([rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, 1.5 + rnd() * 2.5]);
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y = a.getY(i), z = a.getZ(i); let k = 1;
      for (const q of w) k += rough * 0.25 * Math.sin(x / r * q[3] + q[0]) * Math.sin(y / r * q[3] + q[1]) * Math.sin(z / r * q[3] + q[2]);
      a.setXYZ(i, x * k, y * k * (squash || 1), z * k);
    }
    return g;
  }
  const cyl = (r0, r1, h, seg) => { const g = new T.CylinderGeometry(r1, r0, h, seg || 6, 1); g.translate(0, h / 2, 0); return g; };
  const cone = (r, h, seg) => { const g = new T.ConeGeometry(r, h, seg || 7, 1); g.translate(0, h / 2, 0); return g; };
  const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
  const BARK = ['#6b4a32', '#5e4330', '#7a5638'], LEAF = ['#4f9a3c', '#5aa844', '#3f8a3a', '#68b04a'], DARK = ['#2f6b3e', '#356f40', '#2b5f3a'];
  // each kind: (rnd) -> { parts, solid: [radius, height] or null, hide (bushes hide) }
  const KINDS = {
    oak: (r) => {
      const h = 2.2 + r() * 1.2, lean = (r() - 0.5) * 0.15, P = [part(cyl(0.28, 0.2, h, 6), pick(r, BARK), null, [lean, 0, lean])], c = pick(r, LEAF);
      const n = 3 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) { const a = i / n * 6.28 + r(), d = i ? 0.6 + r() * 0.5 : 0; P.push(part(lump(1 + r() * 0.5, 1, 0.8, r, 0.85), c, [Math.cos(a) * d, h + 0.6 + r() * 0.7, Math.sin(a) * d])); }
      return { parts: P, solid: [0.3, h] };
    },
    round: (r) => {
      const h = 1.6 + r() * 0.8, P = [part(cyl(0.18, 0.14, h, 6), pick(r, BARK))];
      P.push(part(lump(1.1 + r() * 0.4, 1, 0.5, r), pick(r, LEAF), [0, h + 0.8, 0]));
      return { parts: P, solid: [0.2, h] };
    },
    birch: (r) => {
      const h = 3 + r() * 1.5, P = [part(cyl(0.13, 0.09, h, 6), '#e8e4da', null, [(r() - 0.5) * 0.1, 0, (r() - 0.5) * 0.1], null, 0.25)];
      for (let i = 0; i < 3; i++) P.push(part(lump(0.7 + r() * 0.3, 1, 0.7, r, 1.2), pick(r, ['#9cc84a', '#b0d050', '#88b844']), [(r() - 0.5) * 0.8, h - 0.4 + i * 0.6, (r() - 0.5) * 0.8]));
      return { parts: P, solid: [0.14, h] };
    },
    pine: (r, snow) => {
      const h = 0.8 + r() * 0.4, tiers = 3 + Math.floor(r() * 3), w = 1.4 + r() * 0.6, P = [part(cyl(0.2, 0.15, h + 1, 6), pick(r, BARK))], c = pick(r, DARK);
      let y = h;
      for (let i = 0; i < tiers; i++) {
        const k = 1 - i / (tiers + 0.5), th = 1.4 + r() * 0.4;
        P.push(part(cone(w * k, th, 7), c, [0, y, 0], [0, r() * 6.28, 0]));
        if (snow) P.push(part(cone(w * k * 0.72, th * 0.5, 7), '#f4f8fc', [0, y + th * 0.52, 0], [0, r() * 6.28, 0], null, 0.04));
        y += th * 0.62;
      }
      return { parts: P, solid: [0.22, h + 1] };
    },
    palm: (r) => {
      const segs = 6, h = 3.2 + r() * 1.4, bend = 0.5 + r() * 0.6, P = []; let x = 0, y = 0;
      for (let i = 0; i < segs; i++) { const t = i / segs, dx = bend * (2 * t + 1 / segs) / segs * 1.2; P.push(part(cyl(0.17 - t * 0.05, 0.15 - t * 0.05, h / segs + 0.05, 6), i % 2 ? '#8a6a48' : '#9a7a52', [x, y, 0], [0, 0, -Math.atan2(dx, h / segs)])); x += dx; y += h / segs; }
      const n = 6 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) { const a = i / n * 6.28 + r() * 0.4, len = 1.6 + r() * 0.6, g = new T.ConeGeometry(0.32, len, 4, 1); g.rotateZ(-Math.PI / 2); g.translate(len / 2, 0, 0); g.scale(1, 0.25, 1); P.push(part(g, pick(r, ['#4f9a3c', '#5fae48']), [x, y, 0], [0, a, -0.5 - r() * 0.3])); }
      P.push(part(lump(0.22, 0, 0.3, r), '#6a4a2a', [x, y - 0.15, 0]));
      return { parts: P, solid: [0.2, h] };
    },
    dead: (r) => {
      const h = 2.4 + r() * 1.2, P = [part(cyl(0.22, 0.1, h, 5), '#6e6258', null, [(r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2], null, 0.2)];
      for (let i = 0; i < 4; i++) { const a = r() * 6.28, y = h * (0.45 + r() * 0.45), l = 0.7 + r() * 0.8; P.push(part(cyl(0.08, 0.03, l, 4), '#6e6258', [0, y, 0], [Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9])); }
      return { parts: P, solid: [0.22, h] };
    },
    bush: (r, berry) => {
      const P = [], n = 2 + Math.floor(r() * 3), c = pick(r, LEAF);
      for (let i = 0; i < n; i++) P.push(part(lump(0.45 + r() * 0.3, 1, 0.7, r, 0.8), c, [(r() - 0.5) * 0.9, 0.35 + r() * 0.15, (r() - 0.5) * 0.9]));
      if (berry) for (let i = 0; i < 7; i++) { const a = r() * 6.28; P.push(part(new T.IcosahedronGeometry(0.07, 0), '#d43a4a', [Math.cos(a) * 0.55, 0.3 + r() * 0.5, Math.sin(a) * 0.55], null, null, 0.05)); }
      return { parts: P, solid: null, hide: true };
    },
    rock: (r) => ({ parts: [part(lump(0.4 + r() * 0.3, 1, 1.1, r, 0.65 + r() * 0.25), pick(r, ['#8c8478', '#7f7a72', '#938a7c']), [0, 0.12, 0], null, [1 + r() * 0.4, 1, 1], 0.16)], solid: [0.45, 0.45] }),
    boulder: (r) => ({ parts: [part(lump(1.1 + r() * 0.6, 1, 1, r, 0.7 + r() * 0.2), pick(r, ['#8c8478', '#857f75', '#7a746a']), [0, 0.5, 0], null, [1 + r() * 0.5, 1, 1], 0.16)], solid: [1.1, 1.5] }),
    outcrop: (r) => { const P = []; for (let i = 0; i < 3; i++) P.push(part(lump(0.9 + r() * 0.7, 1, 1.2, r, 1.2), pick(r, ['#8c8478', '#7a746a']), [(r() - 0.5) * 1.4, 0.2 + i * 0.3, (r() - 0.5) * 1.4], [r() * 0.5, r() * 6, r() * 0.5], null, 0.18)); return { parts: P, solid: [1.2, 1.8] }; },
    pebbles: (r) => { const P = []; for (let i = 0; i < 5; i++) P.push(part(lump(0.1 + r() * 0.1, 0, 0.6, r, 0.6), pick(r, ['#9a9284', '#857d70', '#a69e90']), [(r() - 0.5) * 1, 0.04, (r() - 0.5) * 1])); return { parts: P, solid: null }; },
    cactus: (r) => {
      const h = 1.6 + r() * 1.4, c = pick(r, ['#4f8a46', '#5a9a50']), P = [part(cyl(0.26, 0.24, h, 8), c, null, null, null, 0.08), part(new T.SphereGeometry(0.24, 8, 4, 0, 6.29, 0, 1.6), c, [0, h, 0])];
      for (let i = 0; i < 1 + Math.floor(r() * 2); i++) { const s = i ? -1 : 1, y = h * (0.35 + r() * 0.3), l = 0.5 + r() * 0.5; P.push(part(cyl(0.14, 0.14, 0.45, 6), c, [0, y, 0], [0, 0, s * 1.57])); P.push(part(cyl(0.14, 0.13, l, 6), c, [s * 0.45, y, 0])); P.push(part(new T.SphereGeometry(0.13, 6, 3, 0, 6.29, 0, 1.6), c, [s * 0.45, y + l, 0])); }
      return { parts: P, solid: [0.3, h] };
    },
    mushroom: (r, big) => {
      const k = big ? 2.5 + r() * 1.5 : 0.5 + r() * 0.3, cap = pick(r, ['#d44a3a', '#c8a050', '#8a5ad0', '#4ac0b0']), P = [part(cyl(0.12 * k, 0.09 * k, 0.6 * k, 7), '#ece4d0', null, null, null, 0.05)];
      P.push(part(new T.SphereGeometry(0.42 * k, 9, 5, 0, 6.29, 0, 1.5), cap, [0, 0.55 * k, 0], [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3], [1, 0.55, 1], 0.06));
      return { parts: P, solid: big ? [0.15 * k, 0.6 * k] : null };
    },
    reeds: (r) => { const P = []; for (let i = 0; i < 9; i++) { const h = 0.8 + r() * 0.8; P.push(part(cone(0.04, h, 3), pick(r, ['#7a9a48', '#8aa850', '#a0a858']), [(r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7], [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3])); if (r() < 0.4) P.push(part(cyl(0.05, 0.05, 0.22, 5), '#6a4a2a', [(r() - 0.5) * 0.05, h * 0.75, 0])); } return { parts: P, solid: null, hide: true }; },
    flowers: (r) => { const P = [], c = pick(r, ['#f4d040', '#f07a9a', '#ffffff', '#a07af0', '#f09040']); for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 1.1, z = (r() - 0.5) * 1.1, h = 0.3 + r() * 0.25; P.push(part(cyl(0.02, 0.02, h, 3), '#4f9a3c', [x, 0, z])); P.push(part(new T.IcosahedronGeometry(0.11, 0), c, [x, h, z], null, [1, 0.5, 1], 0.05)); } return { parts: P, solid: null }; },
    fern: (r) => { const P = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + r(), l = 1 + r() * 0.4, g = new T.ConeGeometry(0.24, l, 3, 1); g.rotateZ(-Math.PI / 2); g.translate(l / 2, 0, 0); g.scale(1, 0.35, 1); P.push(part(g, pick(r, ['#3f8a3a', '#4f9a3c', '#5aa844']), [0, 0.1, 0], [0, a, 0.55 + r() * 0.3])); } return { parts: P, solid: null, hide: true }; },
    stump: (r) => ({ parts: [part(cyl(0.38, 0.32, 0.45 + r() * 0.3, 7), pick(r, BARK)), part(new T.CylinderGeometry(0.3, 0.3, 0.02, 7), '#c8a878', [0, 0.5, 0], null, null, 0.04)], solid: [0.35, 0.6] }),
    log: (r) => { const l = 2 + r() * 1.5, g = cyl(0.25, 0.22, l, 7); g.rotateZ(Math.PI / 2); g.translate(l / 2, 0.22, 0); return { parts: [part(g, pick(r, BARK))], solid: [0.5, 0.45] }; },
    crystal: (r) => { const P = [], c = pick(r, ['#a8e0ff', '#c0a8ff', '#a8ffe0']); for (let i = 0; i < 4; i++) P.push(part(new T.OctahedronGeometry(0.2 + r() * 0.2, 0), c, [(r() - 0.5) * 0.6, 0.3 + r() * 0.3, (r() - 0.5) * 0.6], [r() * 0.5, r() * 6, r() * 0.5], [1, 2.2 + r(), 1], 0.1)); return { parts: P, solid: [0.35, 0.8], glow: true }; }
  };
  const BUILD = Object.assign({}, KINDS, {
    snowpine: (r) => KINDS.pine(r, true), berrybush: (r) => KINDS.bush(r, true), bigmushroom: (r) => KINDS.mushroom(r, true)
  });
  const VARIANTS = 4;
  // ---- batches: one InstancedMesh per kind and shape, rebuilt when plants come and go
  const MAT = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), GLOW = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x335577 });
  const BATCH = {}, PLANTS = [];
  let dirty = false;
  function batch(kind, v) {
    const key = kind + ':' + v;
    if (BATCH[key]) return BATCH[key];
    const r = rngOf(hashStr(key)), b = BUILD[kind](r);
    const geo = merge(b.parts, r); geo.computeBoundingBox(); const bb = geo.boundingBox;
    return (BATCH[key] = { key, kind, geo, top: bb.max.y, rad: Math.max(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z), solid: b.solid, hide: !!b.hide, glow: !!b.glow, list: [], mesh: null, cap: 0 });
  }
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  function rebuild() {
    dirty = false;
    for (const B of Object.values(BATCH)) {
      if (B.mesh && B.cap < B.list.length) { gb.render.scene.remove(B.mesh); B.mesh.dispose(); B.mesh = null; }
      if (!B.mesh && B.list.length) {
        B.cap = Math.max(16, B.list.length * 2);
        B.mesh = new T.InstancedMesh(B.geo, B.glow ? GLOW : MAT, B.cap); B.mesh.castShadow = B.kind !== 'pebbles' && B.kind !== 'flowers'; B.mesh.receiveShadow = true;
        B.mesh.userData.nature = B.kind; gb.render.scene.add(B.mesh);
      }
      if (!B.mesh) continue;
      B.list.forEach((p, i) => setM(p, i));
      B.mesh.count = B.list.length; B.mesh.instanceMatrix.needsUpdate = true; B.mesh.computeBoundingSphere();
    }
  }
  // plants between the camera and the hero step out of the way (shrunk to nothing until the view is clear)
  const TALL = /oak|round|birch|pine|palm|dead|bigmushroom|boulder|outcrop|bush|cactus|crystal/, ZERO = new T.Matrix4().makeScale(0, 0, 0);
  function setM(P, i) { Q.setFromAxisAngle(UP, P.yaw); if (P.tilt) Q.premultiply(P.tilt); S.setScalar(P.size); V.set(P.x, P.y, P.z); P.B.mesh.setMatrixAt(i, P.hid ? ZERO : M4.compose(V, Q, S)); }
  function clearView() {
    const h = gb.hero && gb.hero.hero, cam = gb.render.camera; if (!h || !h.state) return;
    const cx = cam.position.x, cz = cam.position.z, hx = h.state.pos.x, hz = h.state.pos.z, dx = hx - cx, dz = hz - cz, l2 = dx * dx + dz * dz || 1;
    for (const B of Object.values(BATCH)) {
      if (!B.mesh || !TALL.test(B.kind)) continue;
      let ch = false;
      B.list.forEach((P, i) => {
        const t = ((P.x - cx) * dx + (P.z - cz) * dz) / l2, px = cx + dx * t - P.x, pz = cz + dz * t - P.z;
        const hide = t > -0.15 && t < 0.9 && px * px + pz * pz < (B.rad * P.size + 0.4) * (B.rad * P.size + 0.4) && cam.position.y + (h.state.pos.y + 1 - cam.position.y) * t < P.y + B.top * P.size + 1 + 2 * (1 - t);   // a margin: the view spreads below the line to her
        if (hide !== !!P.hid) { P.hid = hide; setM(P, i); ch = true; }
      });
      if (ch) B.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  gb.phase('camera', () => { if (dirty) rebuild(); if (PLANTS.length) clearView(); });   // after the camera has moved (kits run after core)
  const ground = (x, z) => (L.base ? Math.max(L.base(x, z), L.heightAt ? L.heightAt(x, z) : 0) : 0);
  function plantAt(kind, x, z, o) {
    o = o || {};
    if (!BUILD[kind]) kind = 'oak';
    const seed = o.seed !== undefined ? o.seed : hashStr(kind + x.toFixed(1) + ',' + z.toFixed(1)), r = rngOf(seed * 7 + 3);
    const B = batch(kind, Math.floor(r() * VARIANTS)), size = (o.size || 1) * (0.82 + r() * 0.4), yaw = o.yaw !== undefined ? o.yaw : r() * 6.28;
    let y = o.y !== undefined ? o.y : ground(x, z), tilt = null;
    if (o.y === undefined && L.terrain && L.terrain.on) {   // lean rocks with the slope, sink them a little
      const g = L.gradAt(x, z), sl = Math.hypot(g[0], g[1]);
      if (/rock|boulder|outcrop|pebbles/.test(kind)) { tilt = new T.Quaternion().setFromAxisAngle(V.set(g[1], 0, -g[0]).normalize(), Math.min(0.6, Math.atan(sl) * 0.7)); y -= Math.min(0.6, sl * 0.4) * size; }
      else y -= Math.min(0.3, sl * 0.25);
    }
    const P = { kind, B, x, y, z, yaw, size, tilt, solid: null };
    if (B.solid && o.solid !== false) {
      const rr = B.solid[0] * size, h = B.solid[1] * size;
      P.solid = { x0: x - rr, x1: x + rr, z0: z - rr, z1: z + rr, y0: y - 0.3, y1: y + h, ramp: null, climb: false, mesh: null, surface: /rock|boulder|outcrop|crystal/.test(kind) ? 'concrete' : 'wood', plant: kind };
      L.solids.push(P.solid);
    }
    B.list.push(P); PLANTS.push(P); dirty = true;
    return P;
  }
  function unplant(P) {
    const i = PLANTS.indexOf(P); if (i >= 0) PLANTS.splice(i, 1);
    const j = P.B.list.indexOf(P); if (j >= 0) P.B.list.splice(j, 1);
    if (P.solid) { const k = L.solids.indexOf(P.solid); if (k >= 0) L.solids.splice(k, 1); }
    dirty = true;
  }
  // ---- biomes: [kind, weight, where] where: 'flat' (gentle ground), 'steep' (slopes), 'wet' (by the water), 'any'
  const BIOMES = {
    forest: { density: 0.09, mix: [['oak', 5, 'flat'], ['round', 2, 'flat'], ['birch', 2, 'flat'], ['bush', 3, 'any'], ['berrybush', 1, 'flat'], ['fern', 3, 'any'], ['rock', 2, 'any'], ['stump', 0.7, 'flat'], ['log', 0.5, 'flat'], ['mushroom', 0.8, 'flat'], ['flowers', 1, 'flat'], ['boulder', 0.5, 'steep']] },
    pine: { density: 0.08, mix: [['pine', 8, 'any'], ['rock', 2, 'any'], ['boulder', 1, 'steep'], ['fern', 2, 'flat'], ['stump', 0.6, 'flat'], ['log', 0.4, 'flat'], ['bush', 1, 'flat']] },
    snow: { density: 0.06, mix: [['snowpine', 8, 'any'], ['dead', 1, 'flat'], ['rock', 2, 'any'], ['boulder', 1, 'steep'], ['crystal', 0.5, 'any'], ['log', 0.4, 'flat']] },
    beach: { density: 0.03, mix: [['palm', 5, 'flat'], ['rock', 2, 'any'], ['pebbles', 2, 'any'], ['bush', 1, 'flat'], ['reeds', 1, 'wet']] },
    desert: { density: 0.025, mix: [['cactus', 5, 'flat'], ['rock', 3, 'any'], ['boulder', 1, 'any'], ['dead', 1, 'flat'], ['pebbles', 2, 'any']] },
    meadow: { density: 0.05, mix: [['flowers', 6, 'flat'], ['bush', 2, 'any'], ['round', 1, 'flat'], ['oak', 0.6, 'flat'], ['rock', 1, 'any'], ['fern', 1, 'any']] },
    swamp: { density: 0.07, mix: [['dead', 4, 'any'], ['reeds', 5, 'wet'], ['mushroom', 2, 'flat'], ['bush', 2, 'any'], ['log', 1, 'flat'], ['fern', 2, 'any'], ['round', 1, 'flat']] },
    cave: { density: 0.05, mix: [['mushroom', 4, 'any'], ['bigmushroom', 1.5, 'flat'], ['crystal', 2, 'any'], ['rock', 3, 'any'], ['boulder', 1, 'any'], ['pebbles', 2, 'any']] },
    park: { density: 0.03, mix: [['round', 4, 'flat'], ['oak', 2, 'flat'], ['bush', 4, 'any'], ['flowers', 4, 'flat'], ['rock', 0.5, 'any']] },
    rocky: { density: 0.05, mix: [['rock', 5, 'any'], ['boulder', 3, 'any'], ['outcrop', 1, 'steep'], ['pebbles', 3, 'any'], ['bush', 1, 'flat'], ['pine', 1, 'flat']] }
  };
  // something sticking up out of the ground here (a wall, a house), as opposed to the ground itself being a block
  function blockedAt(x, z, pad, floorY) {
    for (const s of L.solids) if (!s.plant && x > s.x0 - pad && x < s.x1 + pad && z > s.z0 - pad && z < s.z1 + pad && s.y1 - s.y0 > 0.3 && s.y1 > (floorY === undefined ? -1e9 : floorY) + 0.3 && s.y0 < (floorY === undefined ? 1e9 : floorY) + 3) return true;
    return false;
  }
  const topAt = (x, z) => { const g = L.groundAt(x, z, 80, 0, 200); return g; };
  // floor areas that are not grass are paths, plazas and such: keep off them
  let keepCache = null, keepT = -1;
  function KEEP_AREAS() {
    const list = (gb.game && gb.game.things) || [], n = list.length + gb.placed().length;
    if (keepCache && keepT === n) return keepCache;
    keepCache = []; keepT = n;
    for (const q of list.concat(gb.placed().map((r) => r.spec))) if (q && q.area && ['garden', 'square', 'house', 'fence', 'building', 'interior'].includes(q.type)) keepCache.push(q.area);
    return keepCache;
  }
  function onPath(x, z) {
    if (gb.links && gb.links.onRoad(x, z, 0.8)) return true;
    // gardens, squares, houses and fenced yards in the game file, placed yet or not (they may come after the scatter)
    for (const q of KEEP_AREAS()) if (x > q[0] - 0.8 && x < q[2] + 0.8 && z > q[1] - 0.8 && z < q[3] + 0.8) return true;
    for (const r of gb.placed()) { const s = r.spec; if (s.type !== 'floor' || !s.area || !s.material || /grass|meadow|flowers|soil|sand|snow/.test(s.material)) continue; const a = s.area; if (x > a[0] - 0.6 && x < a[2] + 0.6 && z > a[1] - 0.6 && z < a[3] + 0.6) return s.material === 'water' ? 'water' : true; }
    return false;
  }
  function scatter(biome, area, o) {
    o = o || {};
    const Bm = BIOMES[biome] || BIOMES.forest, rnd = rngOf((o.seed || 1) * 9973 + hashStr(biome)), made = [];
    const [x0, z0, x1, z1] = area, dens = Bm.density * (o.density === undefined ? 1 : o.density), n = Math.round((x1 - x0) * (z1 - z0) * dens);
    const total = Bm.mix.reduce((a, q) => a + q[1], 0), keep = o.keep || [], terr = L.terrain && L.terrain.on;
    const near = new Map(), cellK = (x, z) => Math.floor(x / 2) + ',' + Math.floor(z / 2);
    const tooClose = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of near.get((Math.floor(x / 2) + i) + ',' + (Math.floor(z / 2) + j)) || []) if (Math.hypot(q[0] - x, q[1] - z) < r + q[2]) return true; return false; };
    for (let t = 0; t < n * 3 && made.length < n; t++) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
      let w = rnd() * total, q = Bm.mix[0]; for (const m of Bm.mix) { w -= m[1]; if (w <= 0) { q = m; break; } }
      const kind = q[0], big = /oak|pine|palm|birch|boulder|outcrop|dead|round|bigmushroom/.test(kind), room = big ? 1.6 : 0.6;
      if (keep.some((k) => x > k[0] && x < k[2] && z > k[1] && z < k[3])) continue;
      const g = topAt(x, z), onBlock = !!(g.solid && !g.solid.plant && !g.solid.ramp);
      if (onBlock && g.solid.y1 - g.solid.y0 > 0.8) continue;   // ground made of slabs (an island's layers) yes, roofs of buildings no
      if (g.y < -5) continue;   // a pit or the void (a sky course)
      if (!onBlock && ((L.inWater && L.inWater(x, z)) || (L.inPit && L.inPit(x, z)))) continue;   // on a block above the water is fine
      if (onBlock && (g.solid.x1 - g.solid.x0 < 1.5 || g.solid.z1 - g.solid.z0 < 1.5)) continue;   // not on posts and ledges
      const sl = terr ? Math.hypot(...L.gradAt(x, z)) : 0, wet = terr && L.terrain.water && L.heightAt(x, z) < L.WATER_Y + 0.6;
      if (q[2] === 'flat' && sl > 0.45) continue;
      if (q[2] === 'steep' && terr && sl < 0.5) continue;
      if (q[2] === 'wet' && terr && L.terrain.water && !wet) continue;
      if (sl > (terr ? L.terrain.maxSlope : 9) && !/rock|boulder|outcrop/.test(kind)) continue;
      const path = onPath(x, z);
      if (blockedAt(x, z, big ? 1.2 : 0.3, g.y) || (path && !(path === 'water' && onBlock && g.y > 0.2)) || tooClose(x, z, room)) continue;   // a water floor is the sea: only on blocks above it
      made.push(plantAt(kind, x, z, { seed: Math.floor(rnd() * 1e9), y: onBlock ? g.y : undefined }));
      const k = cellK(x, z); if (!near.has(k)) near.set(k, []); near.get(k).push([x, z, room]);
    }
    return made;
  }
  // rock outcrops on steep ground (hills with cliffs), done when the land is made
  function outcrops(seed, amount) {
    if (!L.terrain || !L.terrain.on) return [];
    const T0 = L.terrain, rnd = rngOf((seed || 1) * 31 + 7), made = [], x0 = T0.x0, z0 = T0.z0, x1 = T0.x0 + T0.nx * T0.cell, z1 = T0.z0 + T0.nz * T0.cell;
    const n = Math.round((x1 - x0) * (z1 - z0) * 0.02 * (amount === undefined ? 1 : amount));
    for (let t = 0; t < n * 4 && made.length < n; t++) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), sl = Math.hypot(...L.gradAt(x, z));
      if (sl < 0.75 || (L.inWater && L.inWater(x, z)) || blockedAt(x, z, 0.5)) continue;
      if (made.some((p) => Math.hypot(p.x - x, p.z - z) < 3)) continue;
      made.push(plantAt(sl > 1.1 ? 'outcrop' : 'boulder', x, z, { seed: Math.floor(rnd() * 1e9), size: 0.7 + rnd() * 0.6 }));
    }
    return made;
  }
  // ---- things
  const xzOf = (a) => (a.length >= 3 ? [a[0], a[2], a[1]] : [a[0], a[1], undefined]);
  gb.thing('plant', { label: 'Plant', fields: { kind: Object.keys(BUILD) },
    place: (s) => { const q = xzOf(s.at || [0, 0]); return plantAt(s.kind || 'oak', q[0], q[1], { seed: s.seed, size: s.size, yaw: s.yaw, y: q[2] || undefined, solid: s.solid }); },
    remove: (P) => unplant(P) });
  gb.thing('scatter', { label: 'Nature patch', fields: { biome: Object.keys(BIOMES) },
    place: (s) => ({ list: scatter(s.biome || 'forest', s.area || [-10, -10, 10, 10], s) }),
    remove: (h) => { for (const P of h.list) unplant(P); } });
  gb.thing('outcrops', { label: 'Rock outcrops', place: (s) => ({ list: outcrops(s.seed, s.amount) }), remove: (h) => { for (const P of h.list) unplant(P); } });
  gb.on('terrain', () => {   // the land changed: put everything back on it
    for (const P of PLANTS) { if (P.solid) { const d = ground(P.x, P.z) - P.y; P.y += d; P.solid.y0 += d; P.solid.y1 += d; } else P.y = ground(P.x, P.z); }
    dirty = true;
  });
  const hidden = (x, z, r) => PLANTS.some((P) => P.B.hide && Math.hypot(P.x - x, P.z - z) < (r || 0.7) * P.size);
  return { PLANTS, BIOMES, BUILD, plantAt, unplant, scatter, outcrops, rngOf, hidden,
    kit: {
      plant: (kind, x, z, o) => gb.kit.place(Object.assign({ type: 'plant', kind, at: [x, z] }, o || {})),
      scatter: (biome, area, o) => { const h = gb.kit.place(Object.assign({ type: 'scatter', biome, area }, o || {})); return h && h.list ? h.list.length : 0; },
      biomes: () => Object.keys(BIOMES), plantKinds: () => Object.keys(BUILD),
      natureStats: () => ({ plants: PLANTS.length, batches: Object.values(BATCH).filter((B) => B.list.length).length })
    } };
});
