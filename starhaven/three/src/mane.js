'use strict';
// Starhaven (3D): the hair of everyone who is not Wren and wears it short, swept or loose (the men, the boys, Mirelle). It used
// to be a plain cap with a few straps hung on it, and the straps swung by their faces like a dog's ears. Now it grows: a scalp
// that follows the skull, with a proper hairline round the brow, the temples, the ears and the nape, and over it several dozen
// locks, each let grow from its root the way that head is combed, lying along the skull, lifting where there is body in it, and
// falling free at the ends. All of it is one shape and one draw. A style is: where the hairline runs, which way it is combed
// (flow), and rows of roots with their length, width and lift. Units: the head's own radius; +z is the face, +x its left.
(function (S) {
  const MN = S.mane = {}, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
  // the hairline: how low the hair comes at each place round the head, from the brow (0) to the nape (pi)
  const AZ = [0, 0.45, 0.85, 1.12, 1.32, 1.62, 1.95, 2.35, Math.PI], lineAt = (L, az) => { az = Math.min(Math.PI, Math.abs(az)); let i = 0; while (i < 7 && az > AZ[i + 1]) i++; return mix(L[i], L[i + 1], ss(0, 1, (az - AZ[i]) / (AZ[i + 1] - AZ[i]))); };
  const back = (d, f) => f.set(0, -1.25 * ss(0.3, -0.6, d.z), -0.12 - 0.88 * ss(-0.75, 0.15, d.z));   // combed back from the brow and down behind
  const whorl = (x, y, z) => { const w = V(x, y, z).normalize(); return (d, f) => f.copy(d).sub(w); };   // out from the crown, every way
  const STYLES = {
    // Caelum: long on top and swept back off the brow in one heavy wave from a side parting, tucked behind the ears, the ends
    // turning up at the nape; two thin strands have come loose over his left brow
    dusk: { line: [0.5, 0.48, 0.34, -0.06, -0.3, 0.04, -0.3, -0.55, -0.66], body: 0.075, flow: (d, f) => { back(d, f); f.x += (d.x < 0.22 ? -0.55 : 0.6) * ss(0.1, 0.7, d.z); }, rows: [
      { ring: [2.0, Math.PI], y: -0.42, n: 9, len: 0.85, w: 0.32, lift: 0.05, free: 0.4, flick: 0.5 }, { ring: [1.25, Math.PI], y: 0.0, n: 13, len: 1.15, w: 0.32, lift: 0.08, free: 0.25, flick: 0.45 }, { ring: [0.9, 2.6], y: 0.32, n: 10, len: 1.35, w: 0.34, lift: 0.1, free: 0.12, flick: 0.35 },
      { front: [-0.72, 0.72], n: 11, len: 1.75, w: 0.34, lift: 0.16, free: 0, puff: 0.1 }, { front: [-0.5, 0.5], up: 0.2, n: 7, len: 1.55, w: 0.35, lift: 0.2, free: 0, puff: 0.08 } ],
      loose: [[[0.3, 0.62, 0.72], [0.4, 0.42, 1.02], [0.5, 0.1, 1.0], [0.52, -0.16, 0.9], 0.075], [[0.2, 0.64, 0.75], [0.27, 0.42, 1.04], [0.33, 0.16, 1.02], [0.3, 0.0, 0.99], 0.055]] },
    // Rowan: a lion's head of it, gold, thrown back off a high brow with the light in it, thick behind the ears and down to his collar
    morning: { line: [0.54, 0.5, 0.36, -0.02, -0.3, 0.04, -0.32, -0.56, -0.68], body: 0.1, flow: (d, f) => { back(d, f); f.x += Math.sign(d.x || 1) * 0.42 * ss(0, 0.7, d.z); }, rows: [
      { ring: [1.85, Math.PI], y: -0.4, n: 10, len: 1.35, w: 0.39, lift: 0.07, free: 0.55, flick: 0.35, wave: 0.07 }, { ring: [1.3, Math.PI], y: -0.02, n: 13, len: 1.6, w: 0.39, lift: 0.12, free: 0.45, flick: 0.3, wave: 0.07 }, { ring: [0.95, 2.7], y: 0.32, n: 11, len: 1.7, w: 0.39, lift: 0.16, free: 0.35, flick: 0.3, wave: 0.06 },
      { front: [-0.74, 0.74], n: 12, len: 1.9, w: 0.37, lift: 0.2, free: 0, puff: 0.12, wave: 0.05 }, { front: [-0.5, 0.5], up: 0.2, n: 8, len: 1.7, w: 0.39, lift: 0.25, free: 0, puff: 0.1, wave: 0.05 } ] },
    // Vesper: drawn back hard from a widow's peak, not a hair out of place, into a short tail tied at the nape
    drawn: { line: [0.4, 0.52, 0.4, 0.02, -0.26, 0.08, -0.25, -0.48, -0.56], body: 0.045, tie: [0, -0.36, -0.98], flow: (d, f) => f.set(0, -0.36, -0.98).sub(d), rows: [
      { ring: [1.95, Math.PI], y: -0.4, n: 8, len: 0.7, w: 0.23, lift: 0.045 }, { ring: [1.2, Math.PI], y: 0.05, n: 12, len: 1.2, w: 0.23, lift: 0.055 }, { ring: [0.9, 2.4], y: 0.36, n: 10, len: 1.5, w: 0.24, lift: 0.06 }, { front: [-0.72, 0.72], n: 12, len: 2.0, w: 0.23, lift: 0.075, puff: 0.03 }, { front: [-0.45, 0.45], up: 0.22, n: 7, len: 1.7, w: 0.26, lift: 0.085 } ] },
    // Garrick, and the men who work: cropped close at the sides, rough on top, pushed forward and up off the brow
    crop: { line: [0.44, 0.42, 0.32, -0.1, -0.34, 0.06, -0.22, -0.42, -0.5], body: 0.05, flow: whorl(0, 0.82, -0.57), rows: [
      { ring: [1.7, Math.PI], y: -0.22, n: 11, len: 0.36, w: 0.25, lift: 0.04, free: 0.05 }, { ring: [1.05, Math.PI], y: 0.16, n: 13, len: 0.42, w: 0.26, lift: 0.055, free: 0.05 }, { ring: [0.8, Math.PI], y: 0.5, n: 11, len: 0.5, w: 0.29, lift: 0.09, stand: 0.25 },
      { ring: [0, 2.9], y: 0.78, n: 9, len: 0.5, w: 0.3, lift: 0.12, stand: 0.5 }, { front: [-0.62, 0.62], up: 0.14, n: 9, len: 0.42, w: 0.25, lift: 0.1, stand: 0.75 } ] },
    // Thane, and the neat: parted at the side, straight and fine, falling across the brow, over the tops of his ears, clean at the nape
    parted: { line: [0.46, 0.44, 0.32, -0.08, -0.24, 0.02, -0.26, -0.46, -0.54], body: 0.06, flow: (d, f) => { f.copy(d).sub(PART); f.x += d.x < -0.3 ? -0.5 : 0.75 * ss(-0.2, 0.7, d.z); }, rows: [
      { ring: [1.6, Math.PI], y: -0.18, n: 11, len: 0.5, w: 0.29, lift: 0.055, free: 0.12 }, { ring: [1.0, Math.PI], y: 0.22, n: 13, len: 0.75, w: 0.3, lift: 0.075, free: 0.1 }, { ring: [0.5, Math.PI], y: 0.58, n: 11, len: 0.85, w: 0.32, lift: 0.1, free: 0.05 },
      { front: [-0.3, 0.66], up: 0.2, n: 8, len: 0.86, w: 0.25, lift: 0.1, free: 0.28, fringe: 1 }, { front: [-0.62, -0.4], up: 0.12, n: 3, len: 0.7, w: 0.23, lift: 0.08, free: 0.2 }, { ring: [0, 1.4], y: 0.84, n: 6, len: 0.8, w: 0.32, lift: 0.11 } ] },
    // the harpist, the children: a soft tumble of it, every lock with its own idea, over the brow and the ears
    tumble: { line: [0.42, 0.4, 0.3, -0.1, -0.26, -0.02, -0.28, -0.5, -0.6], body: 0.08, flow: whorl(-0.1, 0.9, -0.4), jitter: 0.4, rows: [
      { ring: [1.7, Math.PI], y: -0.25, n: 11, len: 0.6, w: 0.32, lift: 0.07, free: 0.22, flick: 0.6, wave: 0.08 }, { ring: [1.0, Math.PI], y: 0.12, n: 13, len: 0.72, w: 0.33, lift: 0.1, free: 0.18, flick: 0.6, wave: 0.08 }, { ring: [0.6, Math.PI], y: 0.5, n: 11, len: 0.75, w: 0.35, lift: 0.13, free: 0.12, flick: 0.5, wave: 0.08 },
      { front: [-0.62, 0.62], up: 0.18, n: 9, len: 0.68, w: 0.27, lift: 0.11, free: 0.22, flick: 0.25, fringe: 1, wave: 0.05 }, { ring: [0, 2.8], y: 0.82, n: 8, len: 0.68, w: 0.35, lift: 0.16, flick: 0.4, stand: 0.15 } ] },
  };
  const PART = V(-0.42, 0.84, 0.2).normalize();
  const made = new Map();
  function grow(name, face) {   // the shape: points, normals and a shade for each lock
    const key = name + '|' + face; if (made.has(key)) return made.get(key); const T = STYLES[name], pos = [], nor = [], uv = [], sh = [], ix = [], d = V(), f = V(), n = V(), seed = [...name].reduce((s, c) => s * 7 + c.charCodeAt(0), 3) % 997; let rk = seed; const rnd = () => S.rnd(++rk * 1.37), skull = (q, lift) => { const p = S.head.surf(q, face), l = p.length(); return p.multiplyScalar((l + lift) / l); };
    // the scalp, up to the hairline; past it, tucked away inside the head
    { const g = new THREE.SphereGeometry(1, 34, 26), P = g.attributes.position; for (let i = 0; i < P.count; i++) { d.fromBufferAttribute(P, i).normalize(); const k = d.y - lineAt(T.line, Math.atan2(d.x, d.z)), p = skull(d, T.body * 0.75 * ss(0, 0.12, k)); if (k < 0) p.multiplyScalar(1 - 0.2 * ss(0, -0.05, k)); P.setXYZ(i, p.x, p.y, p.z); } g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); uv.push(i % 7 / 7, 0.5); sh.push(-0.6); } ix.push(...g.index.array); }
    const lay = (pts, w, tone, flat) => {   // one lock along its points: broad in the belly, drawn out to a point, a ridge along its back
      const m = pts.length - 1, o = pos.length / 3, t = V(), b = V(), c = V(), RING = [[1, 0], [0.5, 0.85], [-0.5, 0.85], [-1, 0], [0, -0.5]]; for (let i = 0; i <= m; i++) { const p = pts[i], u = i / m; t.subVectors(pts[Math.min(m, i + 1)], pts[Math.max(0, i - 1)]).normalize(); c.copy(p).normalize(); b.crossVectors(t, c).normalize(); c.crossVectors(b, t).normalize(); const ww = w * 0.5 * (0.5 + 0.5 * ss(0, 0.35, u)) * (1 - Math.pow(u, 2.6) * 0.95), th = ww * (flat || 0.36);
        for (const [x, y] of RING) { pos.push(p.x + b.x * x * ww + c.x * y * th, p.y + b.y * x * ww + c.y * y * th, p.z + b.z * x * ww + c.z * y * th); n.set(b.x * x * 0.75 + c.x * (y + 0.35), b.y * x * 0.75 + c.y * (y + 0.35), b.z * x * 0.75 + c.z * (y + 0.35)).normalize(); nor.push(n.x, n.y, n.z); uv.push(x * 0.5 + 0.5, 1 - u); sh.push(tone * (0.55 + 0.6 * ss(0, 0.6, u))); } }
      for (let i = 0; i < m; i++) for (let j = 0; j < 5; j++) { const a = o + i * 5 + j, q = o + i * 5 + (j + 1) % 5; ix.push(a, a + 5, q, q, a + 5, q + 5); } };
    for (const R of T.rows) for (let i = 0; i < R.n; i++) for (const side of R.ring && R.ring[1] < Math.PI && R.ring[0] > 0 || R.ring && R.ring[0] > 0 ? [1, -1] : [1]) {
      const k = R.n > 1 ? i / (R.n - 1) : 0.5; if (R.ring) { if (side < 0 && R.ring[1] === Math.PI && i === R.n - 1) continue; const cnt = R.ring[0] > 0 ? Math.ceil(R.n / 2) : R.n; if (i >= cnt) continue; const kk = cnt > 1 ? i / (cnt - 1) : 0, az = (R.ring[0] > 0 ? mix(R.ring[0], R.ring[1], kk) : (kk * 2 - 1) * R.ring[1]) * side + (rnd() - 0.5) * 0.12, y = Math.max(R.y + (rnd() - 0.5) * 0.08, lineAt(T.line, az) + 0.05), h = Math.sqrt(Math.max(0.02, 1 - y * y)); d.set(Math.sin(az) * h, y, Math.cos(az) * h); }
      else { const x = mix(R.front[0], R.front[1], k), az = Math.asin(S.clamp(x / 0.87, -1, 1)), y = Math.min(0.96, lineAt(T.line, az) + 0.045 + (R.up || 0) + (rnd() - 0.5) * 0.03), h = Math.sqrt(1 - y * y); d.set(Math.sin(az) * h, y, Math.cos(az) * h); }
      const M = 7, ds = R.len * (0.88 + rnd() * 0.24) / M, p = skull(d, -0.03), pts = [p.clone()], tan = V(), turn = (rnd() - 0.5) * (T.jitter || 0.14) * 2, ph = rnd() * 6; let was = null;
      for (let s = 1; s <= M; s++) { const u = s / M; d.copy(p).normalize(); T.flow(d, f); f.addScaledVector(d, -f.dot(d)); if (f.lengthSq() < 0.02 && was) f.copy(was); f.normalize(); n.crossVectors(d, f); f.addScaledVector(n, turn + (R.wave || 0) * 3 * Math.sin(ph + u * 5)).normalize(); if (was) f.lerp(was, 0.35).normalize(); was = f.clone(); tan.copy(f);
        const free = (R.free || 0) * ss(0.25, 1, u); tan.y -= free * 1.6; if (R.stand) tan.addScaledVector(d, R.stand * ss(0, 0.6, u) * 1.3); if (R.flick) tan.addScaledVector(d, R.flick * ss(0.6, 1, u) * 1.4); tan.normalize(); p.addScaledVector(tan, ds);
        // never into the skull, and kept to the height it should lie at: full where there is body in it, down to a point
        d.copy(p).normalize(); const want = (R.lift * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62 + 0.12) + (R.puff || 0) * Math.sin(Math.min(1, u * 1.7) * Math.PI)), L0 = S.head.surf(d, face).length(), l = p.length(), lie = L0 + want, hug = d.y > -0.62 || d.z > 0 ? 1 - free - (R.stand || 0) * ss(0, 0.5, u) - (R.flick || 0) * ss(0.7, 1, u) : 0; if (l < lie) p.multiplyScalar(lie / l); else if (hug > 0) p.multiplyScalar(mix(l, lie, hug * 0.85) / l);
        if (p.y < -0.6) { const r2 = Math.hypot(p.x, p.z), clear = 0.6; if (r2 < clear) { p.x *= clear / r2; p.z *= clear / r2; } }   /* clear of the neck */
        if (R.fringe && p.z > 0.4 && p.y < 0.08) p.y = 0.08 + (rnd() - 0.5) * 0.03;   /* out of his eyes */ pts.push(p.clone()); }
      { const q = rnd(); lay(pts, R.w * (0.88 + rnd() * 0.24), q < 0.3 ? 0.35 + rnd() * 0.5 : q < 0.6 ? -0.25 - rnd() * 0.3 : 0.05); } }
    for (const q of T.loose || []) { const c = new THREE.CatmullRomCurve3(q.slice(0, 4).map(a => V(...a))); lay(c.getPoints(8), q[4] * 1.8, 0.5, 0.5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.userData.tone = sh; g.setIndex(ix); g.computeBoundingSphere(); made.set(key, g); return g;
  }
  // who wears what: by name in LOOKS (hairStyle), and the old words for it
  MN.of = L => STYLES[L.hairStyle] ? L.hairStyle : L.hairStyle === 'swept' ? 'dusk' : L.hairStyle === 'short' ? 'crop' : L.hairStyle === 'messy' ? 'tumble' : null;
  // that shape in somebody's own colours: the lighter locks toward their light, the deeper ones toward their dark (hair, hairL, hairD)
  const dyed = new Map(); function dye(name, face, L) { const key = [name, face, L.hair, L.hairL, L.hairD].join(); if (dyed.has(key)) return dyed.get(key); const G = grow(name, face), g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(G.index); g.boundingSphere = G.boundingSphere;
    const A = new THREE.Color(L.hair), B = new THREE.Color(L.hairL || L.hair), D = new THREE.Color(L.hairD || L.hair), c = new Float32Array(G.userData.tone.length * 3); G.userData.tone.forEach((t, i) => { const T = t > 0 ? B : D, k = Math.min(1, Math.abs(t)); for (const [j, q] of [[0, 'r'], [1, 'g'], [2, 'b']]) c[i * 3 + j] = (A[q] + (T[q] - A[q]) * k) / Math.max(0.002, A[q]); }); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); dyed.set(key, g); return g; }
  const mats = {};
  MN.wear = function (J, L, r, face, hairMat, lock) {
    const name = MN.of(L); if (!name) return false; let m = mats[L.hair]; if (!m) { m = mats[L.hair] = hairMat(L.hair).clone(); m.onBeforeCompile = hairMat(L.hair).onBeforeCompile; m.vertexColors = true; }
    const mesh = new THREE.Mesh(dye(name, face, L), m); mesh.scale.setScalar(r); mesh.position.y = r * 0.95; mesh.castShadow = true; mesh.userData.keep = true; S.gfx.ink(mesh, 0.45); J.head.add(mesh); J.mane = mesh;
    if (name === 'drawn') { const t = STYLES.drawn.tie; const b = S.gfx.mesh(new THREE.TorusGeometry(r * 0.12, r * 0.045, 6, 12), L.trim || '#4a4a6a', { inkW: 0.4 }); b.position.set(0, r * (0.95 + t[1] * 1.12), r * t[2] * 1.1); b.rotation.x = 0.35; J.head.add(b);
      lock({ at: V(0, r * (0.95 + t[1] * 1.1), r * t[2] * 1.08), dir: V(0, -0.75, -0.65), len: r * 1.3, w0: r * 0.17, w1: r * 0.03, n: 7, stiff: 0.22, col: L.hair, weight: 0.6, flat: 0.8, taper: 1.6 }); }
    return true;
  };
  MN.STYLES = STYLES;
})(window.SH);
