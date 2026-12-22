'use strict';
// Starhaven (3D): what grows and lies about. Grass that leans with the wind, dry and brown where it stands up through
// Hollowmere's snow, green and thick on the Dawn's lawns, pale on the dunes of the bay; flowers with petals; stones with
// snow on them; shells. All of it instanced (a whole lawn is one draw), none of it solid, less of it on the lower
// graphics levels.
(function (S) {
  const Gn = S.garnish = { t: { value: 0 }, w: { value: 0.4 } }, V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), rnd = S.rnd;
  // a tuft: n thin blades fanned out from one root, each bent over at the tip
  const geos = {};
  function tuft(n, h, spread, wide) {
    const key = [n, h, spread, wide].join(); if (geos[key]) return geos[key]; const p = [], nm = [], ix = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + rnd(i * 3) * 0.8, l = h * (0.65 + rnd(i * 7) * 0.45), o = spread * (0.5 + rnd(i * 5) * 0.8), dx = Math.sin(a), dz = Math.cos(a), k = p.length / 3, w = wide * (0.8 + rnd(i) * 0.4);
      for (const [u, out] of [[0, 0.12], [0.55, 0.42], [1, 1]]) { const q = w * (1 - u); for (const s of u < 1 ? [-1, 1] : [0]) { p.push(dx * o * out + dz * q * s, l * u * (1 - out * 0.12), dz * o * out - dx * q * s); nm.push(dx * 0.3, 1, dz * 0.3); } }
      ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nm, 3)); g.setIndex(ix); return (geos[key] = g);
  }
  // a flower head: five petals, cupped, facing the sky; its yellow heart and its stalk are shapes of their own
  function petals() {
    if (geos.fl) return geos.fl; const p = [], nm = [], ix = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832, k = p.length / 3, at = (r, b, y) => { p.push(Math.sin(a + b) * r, y, Math.cos(a + b) * r); nm.push(Math.sin(a) * 0.25, 1, Math.cos(a) * 0.25); }; at(0.015, 0, 0); at(0.075, -0.52, 0.018); at(0.115, -0.24, 0.04); at(0.115, 0.24, 0.04); at(0.075, 0.52, 0.018); ix.push(k, k + 1, k + 2, k, k + 2, k + 3, k, k + 3, k + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nm, 3)); g.setIndex(ix); return (geos.fl = g);
  }
  Gn.petals = petals;
  // paint that sways: the higher up a blade, the further the wind takes it, in slow waves across the field
  const mats = {};
  function sway(col, k, flower) {
    const key = col + k; if (mats[key]) return mats[key]; const m = new THREE.MeshToonMaterial({ color: col, side: THREE.DoubleSide, gradientMap: S.gfx.gmap });
    m.onBeforeCompile = sh => { sh.uniforms.uGt = Gn.t; sh.uniforms.uGw = Gn.w; sh.vertexShader = 'uniform float uGt, uGw;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ vec3 gr = instanceMatrix[3].xyz; float gh = ' + (flower ? '0.3' : 'max(position.y, 0.0)') + ', gs = sin(uGt * 1.7 + gr.x * 0.35 + gr.z * 0.22) * 0.6 + sin(uGt * 3.1 + gr.x * 1.3 - gr.z * 0.9) * 0.25 + 0.35; transformed.x += gh * gs * uGw * ' + k.toFixed(2) + '; transformed.z += gh * gs * uGw * ' + (k * 0.45).toFixed(2) + '; }\n#endif'); };
    m.customProgramCacheKey = () => 'sway' + k + (flower ? 'f' : ''); return (mats[key] = m);
  }
  const inst = (geo, list, mat) => { if (!list.length) return null; const m = S.decor.inst(geo, '#ffffff', list, { mat, ink: false, cast: false }); m.receiveShadow = !!S.gfx.q.shadows; Gn.sets.push({ m, n: list.length }); return m; };
  Gn.sets = [];
  // scatter: tries n points in a box, keeps the ones that pass, in loose clumps
  function scatter(n, x0, x1, z0, z1, seed, ok, fn) { const out = []; for (let i = 0; i < n; i++) { const c = i % 5 ? i - i % 5 : i, cx = S.lerp(x0, x1, rnd(c * 3.31 + seed)), cz = S.lerp(z0, z1, rnd(c * 5.17 + seed * 2)), x = cx + (i % 5 ? (rnd(i * 7.7 + seed) - 0.5) * 2.2 : 0), z = cz + (i % 5 ? (rnd(i * 9.1 + seed) - 0.5) * 2.2 : 0); if (x < x0 || x > x1 || z < z0 || z > z1 || !ok(x, z)) continue; const it = fn(x, z, i); if (it) out.push(it); } return out; }
  const free = (x, z, r) => { const q = S.world.resolve(x, z, r); return Math.abs(q[0] - x) < 1e-6 && Math.abs(q[1] - z) < 1e-6; };
  function blooms(fl) { inst(petals(), fl, sway('#ffffff', 0.5, true)); inst(new THREE.SphereGeometry(0.026, 6, 4), fl.map(f => ({ x: f.x, y: f.y + 0.012 * f.s, z: f.z, s: f.s })), sway('#ffd040', 0.5, true)); inst(new THREE.CylinderGeometry(0.007, 0.01, 0.34, 3), fl.map(f => ({ x: f.x, y: f.y - 0.16, z: f.z })), S.gfx.mat('#5a9a58')); }
  Gn.meadow = function (grass, fl) { inst(tuft(7, 0.36, 0.2, 0.018), grass.filter((q, i) => i % 3), sway('#74a850', 0.55)); inst(tuft(6, 0.42, 0.18, 0.016), grass.filter((q, i) => i % 3 === 0), sway('#a8c860', 0.55)); blooms(fl); };   // grass and flowers laid out by whoever built the place
  // ---- a lawn: grass in two greens, and flowers standing in it on stalks
  Gn.lawn = function (x0, x1, z0, z1, H, ok, nGrass, nFlowers, seed) {
    const ok0 = ok; ok = (x, z) => ok0(x, z) && free(x, z, 0.12);   // never in a hedge, a plinth or a wall
    const g = c => scatter(nGrass, x0, x1, z0, z1, seed + c, ok, (x, z, i) => ({ x, y: H(x, z) - 0.02, z, ry: rnd(i) * 6.28, s: 0.75 + rnd(i * 3 + c) * 0.7 }));
    inst(tuft(6, 0.3, 0.17, 0.016), g(1), sway('#7cc070', 0.5)); inst(tuft(5, 0.24, 0.2, 0.018), g(2), sway('#b4dc84', 0.5));
    const cols = ['#ff8aa8', '#fff6e4', '#ffcf6a', '#c0a0ff', '#ff9a7a'], fl = scatter(nFlowers, x0, x1, z0, z1, seed + 9, ok, (x, z, i) => ({ x, y: H(x, z) + 0.2 + rnd(i * 5) * 0.14, z, ry: rnd(i) * 6.28, rx: (rnd(i * 3) - 0.5) * 0.7, rz: (rnd(i * 11) - 0.5) * 0.7, s: 0.85 + rnd(i * 13) * 0.7, c: cols[Math.floor(rnd((i - i % 5) * 1.7) * 5)] }));
    blooms(fl);
  };
  // ---- Hollowmere and the road through the wood: dry grass up through the snow, stones under caps of it, fallen cones and twigs
  Gn.snow = function () {
    const W = S.world, H = W.height, offRoad = (x, z) => Math.hypot(x, z) > 9 && !(x > 5 && x < 126 && Math.abs(z - W.roadZ(x)) < 2.5) && W.npathD(x, z) > 1.6 && !W.isCreek(x, z) && free(x, z, 0.35);
    const near = (x, z) => offRoad(x, z) && (x < 26 ? true : Math.abs(z - W.roadZ(x)) < 15 || W.npathD(x, z) < 8);
    const g = (n, c, s0) => scatter(n, -34, 132, -30, 44, 20 + c, near, (x, z, i) => ({ x, y: H(x, z) - 0.03, z, ry: rnd(i) * 6.28, s: s0 + rnd(i * 3 + c) * 0.8 }));
    inst(tuft(7, 0.36, 0.2, 0.013), g(1100, 1, 0.7), sway('#b89a72', 0.55)); inst(tuft(5, 0.5, 0.16, 0.011), g(520, 2, 0.7), sway('#d8c098', 0.6));
    const st = scatter(260, -34, 132, -30, 44, 51, near, (x, z, i) => ({ x, y: H(x, z) + 0.02, z, ry: rnd(i) * 6.28, rx: rnd(i * 5) * 0.4, s: 0.16 + Math.pow(rnd(i * 3), 3) * 0.55, sy: 0.7 }));
    S.decor.inst(new THREE.DodecahedronGeometry(1, 0), '#8a88a8', st, { flat: true, inkW: 0.7 }); S.decor.inst(new THREE.SphereGeometry(0.92, 8, 5, 0, 6.3, 0, 1.45), '#f6f8ff', st.map(q => ({ x: q.x, y: q.y + q.s * 0.2, z: q.z, ry: q.ry, s: q.s, sy: 0.62 })), { ink: false, cast: false });
    const tw = scatter(300, 26, 132, -26, 40, 77, near, (x, z, i) => ({ x, y: H(x, z) + 0.03, z, ry: rnd(i) * 6.28, rz: Math.PI / 2 + (rnd(i * 3) - 0.5) * 0.3, s: 0.6 + rnd(i * 7) * 0.9 }));
    S.decor.inst(new THREE.CylinderGeometry(0.012, 0.022, 0.6, 4), '#5a4038', tw.filter((q, i) => i % 3 === 0), { ink: false, cast: false }); S.decor.inst(new THREE.SphereGeometry(0.06, 6, 5), '#7a5238', tw.filter((q, i) => i % 3).map(q => ({ x: q.x, y: q.y + 0.02, z: q.z, ry: q.ry, rz: 1.3, s: q.s, sy: 1.6 })), { flat: true, inkW: 0.3, cast: false });
  };
  // ---- the bay: marram grass on the dunes behind the sand, shells and pebbles along it, reeds at the water's edge
  Gn.shore = function (TX, shoreR, seaAt, inTown) {
    const H = S.world.height, ring = (n, o0, o1, seed, fn) => { const out = []; for (let i = 0; i < n; i++) { const c = i - i % 4, a = rnd(c * 2.7 + seed) * 6.2832 + (rnd(i * 5 + seed) - 0.5) * 0.02, r = shoreR(a) + S.lerp(o0, o1, rnd(c * 3.9 + seed)) + (rnd(i * 7 + seed) - 0.5) * 2, lx = Math.cos(a) * r, z = 10 + Math.sin(a) * r; if (inTown(lx, z) || seaAt(lx, z) || !free(TX + lx, z, 0.3)) continue; const y = H(TX + lx, z); if (!(y > -1 && y < 6)) continue; out.push(fn(TX + lx, y, z, i)); } return out; };
    const g = (x, y, z, i) => ({ x, y: y - 0.03, z, ry: rnd(i) * 6.28, s: 0.8 + rnd(i * 3) * 0.9 });
    inst(tuft(8, 0.55, 0.26, 0.014), ring(1500, 7, 24, 5, g), sway('#a8b878', 0.6)); inst(tuft(6, 0.7, 0.22, 0.013), ring(900, 8, 26, 11, g), sway('#d8cc90', 0.6));
    S.decor.inst(new THREE.DodecahedronGeometry(0.11, 0), '#ffffff', ring(420, 1.5, 9, 23, (x, y, z, i) => ({ x, y: y + 0.02, z, ry: rnd(i) * 6, s: 0.5 + rnd(i * 5) * 1.3, sy: 0.55, c: ['#c8b8a8', '#a8a0a0', '#e0d4c4'][i % 3] })), { flat: true, ink: false, cast: false });
    S.decor.inst(new THREE.ConeGeometry(0.07, 0.13, 6, 1), '#ffffff', ring(260, 1.2, 6, 37, (x, y, z, i) => ({ x, y: y + 0.03, z, ry: rnd(i) * 6, rz: 1.4, s: 0.7 + rnd(i * 5) * 0.9, sz: 0.5, c: ['#ffe0d0', '#ffc0b0', '#fff4e4', '#d8c0e0'][i % 4] })), { flat: true, inkW: 0.25, cast: false });
  };
  let tier = -1;
  Gn.tick = function (dt, t) { Gn.t.value = t; Gn.w.value = S.damp(Gn.w.value, 0.25 + S.wind(t) * 0.9, 2, dt);
    if (S.gfx.tier !== tier) { tier = S.gfx.tier; const k = [0.35, 0.6, 1, 1, 1][tier || 0]; for (const s of Gn.sets) s.m.count = Math.ceil(s.n * k); } };
})(window.SH);
