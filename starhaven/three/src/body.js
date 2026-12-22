'use strict';
// Starhaven (3D): the body, one seamless skin. Instead of a torso and tubes joined at spheres, the body is the soft
// union of anatomical shapes (pelvis, waist, ribcage, a soft bust, shoulders, the neck and the slope to the
// shoulders, arms, hands and fingers, glutes, thighs, calves, feet), turned into one mesh (surface nets over a
// signed distance field), then skinned to the same joints the animation already moves: every point of skin is
// weighted to the bones of the part it belongs to, so a shoulder, an elbow, a hip and a knee bend smoothly. The
// outfit is painted onto the skin by region (sleeves, bracers, leggings, boots), and an outline bends with it.
(function (S) {
  const BD = S.body = {};
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  // ---- distance fields
  function sdCone(p, a, b, ra, rb) {   // a rounded cone from a (radius ra) to b (radius rb)
    const bax = b.x - a.x, bay = b.y - a.y, baz = b.z - a.z, pax = p.x - a.x, pay = p.y - a.y, paz = p.z - a.z;
    const l2 = bax * bax + bay * bay + baz * baz || 1e-9, h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / l2));
    const dx = pax - bax * h, dy = pay - bay * h, dz = paz - baz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h);
  }
  function sdEll(p, c, r) {   // an ellipsoid, axis-aligned
    const x = (p.x - c.x) / r.x, y = (p.y - c.y) / r.y, z = (p.z - c.z) / r.z, k0 = Math.sqrt(x * x + y * y + z * z);
    const k1 = Math.sqrt(x * x / (r.x * r.x) + y * y / (r.y * r.y) + z * z / (r.z * r.z)) || 1e-9; return k0 * (k0 - 1) / k1;
  }
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

  // ---- build the body for a figure whose joints are bones. d: the figure's measurements. Returns the skinned mesh.
  const V0 = new THREE.Vector3();
  BD.build = function (root, J, L, d) {
    root.updateMatrixWorld(true);
    const W = n => V().setFromMatrixPosition(J[n].matrixWorld), loc = (n, x, y, z) => V(x, y, z).applyMatrix4(J[n].matrixWorld);
    const { H, hipW, waist, shW, legR, armR, torsoLen, fem } = d, soft = fem ? 1 : 0;
    const P = [];   // the shapes: { f: distance function, bones: what may move it, part: what it is }
    const cone = (a, b, ra, rb, bones, part) => P.push({ f: p => sdCone(p, a, b, ra, rb), bones, part, a, b });
    const ell = (c, r, bones, part) => P.push({ f: p => sdEll(p, c, r), bones, part, a: c, b: c });
    const sp = W('spine'), hp = W('hips'), hd = W('head');
    // the trunk
    ell(V(hp.x, hp.y - H * 0.012, hp.z - H * 0.004), V(hipW * 1.28, H * 0.068, hipW * 0.95), ['hips', 'spine'], 'pelvis');
    for (const sd of [-1, 1]) ell(V(hp.x + sd * hipW * 0.48, hp.y - H * 0.03, hp.z - hipW * 0.42), V(hipW * 0.66, hipW * 0.72, hipW * 0.6), ['hips'], 'pelvis');   // glutes
    ell(V(sp.x, sp.y + torsoLen * 0.4, sp.z), V(waist * 1.1, torsoLen * 0.3, waist * 0.8), ['spine', 'hips'], 'trunk');   // a human waist, the ribs and hips flowing into it
    ell(V(sp.x, sp.y + torsoLen * 0.12, sp.z - H * 0.004), V((waist * 1.1 + hipW * 1.28) / 2, torsoLen * 0.18, hipW * 0.85), ['hips', 'spine'], 'trunk');   // the belly and the top of the hips
    ell(V(sp.x, sp.y + torsoLen * 0.72, sp.z - H * 0.004), V(shW * 0.8, torsoLen * 0.3, shW * 0.56), ['chest', 'spine'], 'trunk');
    if (soft) for (const sd of [-1, 1]) ell(V(sp.x + sd * shW * 0.3, sp.y + torsoLen * 0.66, sp.z + shW * 0.38), V(H * 0.03, H * 0.027, H * 0.024), ['chest'], 'trunk');   // a soft bust
    // the neck, and the slope from it to each shoulder
    cone(V(sp.x, sp.y + torsoLen * 0.9, sp.z - H * 0.004), V(hd.x, hd.y + H * 0.02, hd.z - H * 0.004), H * 0.037, H * 0.031, ['neck', 'chest'], 'neck');
    for (const sd of [-1, 1]) { const s = W('sh' + (sd < 0 ? 'R' : 'L')); cone(V(sp.x + sd * H * 0.02, sp.y + torsoLen * 0.95, sp.z - H * 0.008), V(s.x - sd * armR * 0.3, s.y + armR * 0.6, s.z - H * 0.004), H * 0.03, armR * 1.15, ['chest', 'neck'], 'trunk'); }
    // arms and hands
    const hk = J.handK || 1;   /* the hands are drawn larger than the old fingers assumed: their thickness scales with them */
    for (const n of ['R', 'L']) {
      const s = W('sh' + n), e = W('el' + n), w = W('wr' + n);
      ell(V(s.x, s.y + armR * 0.15, s.z), V(armR * 1.5, armR * 1.55, armR * 1.45), ['sh' + n, 'clav' + n, 'chest'], 'shoulder');   // the cap of the shoulder
      cone(s, e, armR * 1.32, armR * 0.98, ['sh' + n, 'el' + n], 'arm');
      cone(e, w, armR * 1.0, armR * 0.68, ['el' + n, 'wr' + n], 'fore');
      { const F = J['fingers' + n] || [], fb = i => V().setFromMatrixPosition(F[i].base.matrixWorld);   // the palm: a flat ellipsoid from the wrist to the knuckles, as wide as the knuckles
        if (F.length >= 2) { const k0 = fb(0), k1 = fb(F.length - 1), kc = k0.clone().add(k1).multiplyScalar(0.5), ay = kc.clone().sub(w), len = ay.length(); ay.normalize();
          const ax = k0.clone().sub(k1); ax.addScaledVector(ay, -ax.dot(ay)); const wid = ax.length(); ax.normalize(); const az = V().crossVectors(ax, ay).normalize();
          const c = w.clone().addScaledVector(ay, len * 0.55), r = V(Math.max(wid * 0.5 + armR * 0.16 * hk, armR * 0.45 * hk), len * 0.6, armR * 0.27 * hk), t = V();
          P.push({ f: q => { t.subVectors(q, c); return sdEll(t.set(t.dot(ax), t.dot(ay), t.dot(az)), V0, r); }, bones: ['wr' + n], part: 'hand', a: w, b: kc }); }
        else cone(w, loc('wr' + n, 0, -armR * 1.45, 0), armR * 0.62, armR * 0.58, ['wr' + n], 'hand'); }
      const F = J['fingers' + n] || []; F.forEach((f, i) => { const b = V().setFromMatrixPosition(f.base.matrixWorld), m = V().setFromMatrixPosition(f.mid.matrixWorld), fl = b.distanceTo(m), tip = V(0, -fl * 0.85, 0).applyMatrix4(f.mid.matrixWorld), fr = armR * (0.2 - i * 0.014) * hk;
        cone(b, m, fr, fr * 0.92, ['wr' + n, 'f' + n + i], 'finger'); cone(m, tip, fr * 0.9, fr * 0.75, ['f' + n + i, 'm' + n + i], 'finger'); });
      const T = J['thumb' + n]; if (T) { const b = V().setFromMatrixPosition(T.base.matrixWorld), m = V().setFromMatrixPosition(T.mid.matrixWorld), tip = V(0, -armR * 0.5 * hk, 0).applyMatrix4(T.mid.matrixWorld); cone(b, m, armR * 0.24 * hk, armR * 0.2 * hk, ['wr' + n, 't' + n], 'finger'); cone(m, tip, armR * 0.19 * hk, armR * 0.15 * hk, ['t' + n, 'tm' + n], 'finger'); }
    }
    // legs and feet
    for (const n of ['R', 'L']) {
      const h = W('hip' + n), k = W('knee' + n), a = W('ank' + n), t = W('toe' + n);
      cone(V(h.x, h.y + legR * 0.4, h.z), k, legR * (1.42 + soft * 0.12), legR * 0.95, ['hip' + n, 'knee' + n, 'hips'], 'thigh');
      cone(k, a, legR * 0.95, legR * 0.6, ['knee' + n, 'ank' + n], 'shin');
      ell(loc('knee' + n, 0, -(k.distanceTo(a)) * 0.3, -legR * 0.25), V(legR * 0.9, (k.distanceTo(a)) * 0.24, legR * 0.85), ['knee' + n], 'shin');   // the calf
      cone(a, t, legR * 0.62, legR * 0.5, ['ank' + n, 'toe' + n], 'foot'); cone(t, loc('toe' + n, 0, -legR * 0.05, legR * 0.85), legR * 0.48, legR * 0.36, ['toe' + n], 'foot');
    }
    // ---- surface nets over a set of shapes: a vertex in each cell the surface passes through, quads across each
    // crossing edge, normals from the field itself. The body at one size of cell; each hand again at a much finer one,
    // with a tighter blend, so the fingers stay fingers and do not melt into a mitt.
    const nets = (PS, cs, k, pad) => {
      const field = p => { let v = 1e9; for (const q of PS) v = smin(v, q.f(p), k); return v; };
      const box = new THREE.Box3(); for (const q of PS) { box.expandByPoint(q.a); box.expandByPoint(q.b); } box.expandByScalar(pad);
      const nx = Math.ceil((box.max.x - box.min.x) / cs) + 1, ny = Math.ceil((box.max.y - box.min.y) / cs) + 1, nz = Math.ceil((box.max.z - box.min.z) / cs) + 1;
      const val = new Float32Array(nx * ny * nz), id = (i, j, l) => i + nx * (j + ny * l), p = V(), pos = [], ix = [];
      const near = PS.map(q => ({ q, y0: Math.min(q.a.y, q.b.y) - pad, y1: Math.max(q.a.y, q.b.y) + pad }));   // only shapes near each slab are tested
      for (let j = 0; j < ny; j++) { const y = box.min.y + j * cs, list = near.filter(o => y > o.y0 && y < o.y1).map(o => o.q);
        for (let l = 0; l < nz; l++) for (let i = 0; i < nx; i++) { p.set(box.min.x + i * cs, y, box.min.z + l * cs); let v = 1e9; for (const q of list) v = smin(v, q.f(p), k); val[id(i, j, l)] = v; } }
      const vid = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), cid = (i, j, l) => i + (nx - 1) * (j + (ny - 1) * l);
      const corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
      for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const c = corner.map(([a, b, e]) => val[id(i + a, j + b, l + e)]); let mask = 0; for (let q = 0; q < 8; q++) if (c[q] < 0) mask |= 1 << q; if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, cnt = 0; for (const [a, b] of edges) { if ((c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]), A = corner[a], B = corner[b]; sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; cnt++; }
        vid[cid(i, j, l)] = pos.length / 3; pos.push(box.min.x + (i + sx / cnt) * cs, box.min.y + (j + sy / cnt) * cs, box.min.z + (l + sz / cnt) * cs);
      }
      const quad = (a, b, c, e, flip) => { if (a < 0 || b < 0 || c < 0 || e < 0) return; if (flip) ix.push(a, c, b, b, c, e); else ix.push(a, b, c, b, e, c); };
      for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const v0 = val[id(i, j, l)] < 0;
        if (v0 !== (val[id(i + 1, j, l)] < 0)) quad(vid[cid(i, j - 1, l - 1)], vid[cid(i, j, l - 1)], vid[cid(i, j - 1, l)], vid[cid(i, j, l)], !v0);
        if (v0 !== (val[id(i, j + 1, l)] < 0)) quad(vid[cid(i - 1, j, l - 1)], vid[cid(i - 1, j, l)], vid[cid(i, j, l - 1)], vid[cid(i, j, l)], !v0);
        if (v0 !== (val[id(i, j, l + 1)] < 0)) quad(vid[cid(i - 1, j - 1, l)], vid[cid(i, j - 1, l)], vid[cid(i - 1, j, l)], vid[cid(i, j, l)], !v0);
      }
      const nor = [], e = cs * 0.5;
      for (let v = 0; v < pos.length / 3; v++) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
        const gx = field(p.set(x + e, y, z)) - field(p.set(x - e, y, z)), gy = field(p.set(x, y + e, z)) - field(p.set(x, y - e, z)), gz = field(p.set(x, y, z + e)) - field(p.set(x, y, z - e)), gl = Math.hypot(gx, gy, gz) || 1;
        nor.push(gx / gl, gy / gl, gz / gl); }
      return { pos, ix, nor };
    };
    const isHand = q => q.part === 'hand' || q.part === 'finger', GT = S.gfx.T || { body: 150, hand: 520 }, parts = [nets(P.filter(q => !isHand(q)), H / GT.body, H * 0.012, H * 0.09)];
    for (const n of ['R', 'L']) { const HP = P.filter(q => isHand(q) && q.bones[0] === 'wr' + n); if (HP.length) parts.push(nets(HP, H / GT.hand, H * 0.0035, H * 0.012)); }
    const pos = [], ix = [], norA = []; for (const pt of parts) { const o = pos.length / 3; for (const i of pt.ix) ix.push(i + o); pos.push(...pt.pos); norA.push(...pt.nor); }
    const p = V();
    const n = pos.length / 3, nor = new Float32Array(norA), col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    // ---- bones: every joint is one; each point is weighted to the bones of the shape it belongs to, by distance
    const bones = []; root.traverse(o => { if (o.isBone) bones.push(o); });
    const bi = new Map(bones.map((b, i) => [b, i]));
    const named = nm => { if (J[nm]) return J[nm]; const m = /^([fmt]|tm)([RL])(\d?)$/.exec(nm); if (!m) return null; const F = J['fingers' + m[2]], T = J['thumb' + m[2]]; if (m[1] === 'f') return F && F[+m[3]].base; if (m[1] === 'm') return F && F[+m[3]].mid; if (m[1] === 't') return T && T.base; return T && T.mid; };
    const seg = b => { const a = V().setFromMatrixPosition(b.matrixWorld), kid = b.children.find(c => c.isBone); const z = kid ? V().setFromMatrixPosition(kid.matrixWorld) : V(0, -H * 0.04, 0).applyMatrix4(b.matrixWorld); return [a, z]; };
    const segs = new Map(bones.map(b => [b, seg(b)]));
    const skin = new THREE.Color(L.skin), top = new THREE.Color(L.top), legs = new THREE.Color(L.legs || L.top), boots = new THREE.Color(L.boots || L.legs), bracer = new THREE.Color(L.bracer || L.top);
    for (let v = 0; v < n; v++) {
      p.set(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]);
      let own = null, od = 1e9; for (const q of P) { const dd = q.f(p); if (dd < od) { od = dd; own = q; } }
      const cands = own.bones.map(named).filter(Boolean), ws = [];
      for (const b of cands) { const [a, z] = segs.get(b), abx = z.x - a.x, aby = z.y - a.y, abz = z.z - a.z, l2 = abx * abx + aby * aby + abz * abz || 1e-9, t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / l2));
        const dx = p.x - a.x - abx * t, dy = p.y - a.y - aby * t, dz = p.z - a.z - abz * t, dd = Math.sqrt(dx * dx + dy * dy + dz * dz) + H * 0.01; ws.push([bi.get(b), 1 / Math.pow(dd, 4)]); }
      ws.sort((x, y) => y[1] - x[1]); const top4 = ws.slice(0, 4), sum = top4.reduce((s, q) => s + q[1], 0) || 1;
      for (let q = 0; q < 4; q++) { si[v * 4 + q] = top4[q] ? top4[q][0] : 0; sw[v * 4 + q] = top4[q] ? top4[q][1] / sum : 0; }
      // the outfit, by part
      let c = skin; const pt = own.part;
      if (pt === 'trunk' || pt === 'shoulder' || pt === 'arm') c = top;
      if (pt === 'trunk' && L.open && p.y > W('spine').y + torsoLen * 0.82 && pos[v * 3 + 2] > W('spine').z) c = skin;
      if (pt === 'fore') { const [a, z] = [W('el' + (p.x < 0 ? 'R' : 'L')), W('wr' + (p.x < 0 ? 'R' : 'L'))], t = a.distanceTo(p) / (a.distanceTo(z) || 1); c = L.bracer && t > 0.3 ? bracer : top; }
      if (pt === 'pelvis' || pt === 'thigh') c = legs;
      if (L.tunic && !L.skirt && p.y > W('hips').y - H * (pt === 'pelvis' ? 0.05 : 0.075) && p.y < W('hips').y + H * 0.1 && (pt === 'pelvis' || c.equals(legs))) c = new THREE.Color(L.topD || L.top);   // under the tunic's top, the tunic's colour: nothing dark shows through at her waist
      if (pt === 'shin') { const kn = W('knee' + (p.x < 0 ? 'R' : 'L')), an = W('ank' + (p.x < 0 ? 'R' : 'L')), t = (kn.y - p.y) / ((kn.y - an.y) || 1); c = t > 0.4 ? boots : legs; }
      if (pt === 'foot') c = boots;
      col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); geo.setIndex(ix); geo.computeBoundingSphere();
    const mat = new THREE.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: S.gfx.gmapSkin }); S.gfx.rimify(mat, 0.4);
    const mesh = new THREE.SkinnedMesh(geo, mat), skel = new THREE.Skeleton(bones); mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false; mesh.userData.dyn = true;   /* the body takes no cast shadows: skin and clothes keep their drawn two tones, never a grey shadow-map patch */
    root.add(mesh); mesh.bind(skel);
    if (S.gfx.q.ink) { const ink = new THREE.SkinnedMesh(geo, BD.inkMat(0.75)); ink.frustumCulled = false; ink.userData.isInk = true; root.add(ink); ink.bind(skel, mesh.bindMatrix); }
    return mesh;
  };
  // the outline, for a skinned mesh: the same back-face shell as everything else, bent by the same bones
  const inks = {};
  BD.inkMat = function (w) {
    if (inks[w]) return inks[w];
    return (inks[w] = new THREE.ShaderMaterial({
      uniforms: { w: { value: w }, col: { value: new THREE.Color('#22162c') }, fogColor: { value: new THREE.Color() }, fogNear: { value: 30 }, fogFar: { value: 150 } },
      vertexShader: 'uniform float w; varying float vD;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){\n#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n vec4 mv = modelViewMatrix * vec4(transformed, 1.0); vec3 n = normalize(normalMatrix * objectNormal); float d = -mv.z; mv.xyz += n * w * clamp(d, 2.0, 40.0) * 0.0032; vD = d; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 col; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying float vD; void main(){ float f = smoothstep(fogNear, fogFar, vD); gl_FragColor = vec4(mix(col, fogColor, f), 1.0); }',
      side: THREE.BackSide }));
  };
})(window.SH);
