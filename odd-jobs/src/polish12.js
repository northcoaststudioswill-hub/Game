// ===== polish12.js (round 7): no new content. Make the existing world and play look and feel better. =====
// Buildings get floors of framed windows, sills, shutters, trims, steps and rooftop clutter; roads get clean
// markings that stop at junctions, crosswalks, edge lines and patches; the ground gets texture; trees get fuller;
// a gradient sky, slow clouds, far hills and an endless ground replace the flat backdrop; cars get bumpers, a roof
// panel and wheels that steer and spin; blob shadows when real shadows are off (phones); skid marks on drifts;
// a speed-aware camera; and the side-activity banners stack instead of overlapping on phones.
const P12 = { seed: 9137, lm: false, done: false, win: [], winDark: [], sill: [], frame: [], shut: [], skid: null, skidI: 0, sky: null, clouds: null, hills: null, blobs: 0 };
const r12 = () => { P12.seed = (P12.seed * 16807) % 2147483647; return (P12.seed - 1) / 2147483646; };
const shade12 = (c, k) => { const r = Math.min(255, ((c >> 16) & 255) * k) | 0, g = Math.min(255, ((c >> 8) & 255) * k) | 0, b = Math.min(255, (c & 255) * k) | 0; return (r << 16) | (g << 8) | b; };
const _m4a12 = new THREE.Matrix4(), _m4b12 = new THREE.Matrix4(), _q12 = new THREE.Quaternion(), _v12 = new THREE.Vector3(), _s12 = new THREE.Vector3(), _e12 = new THREE.Euler(), _c12 = new THREE.Color();
// record one box in a building's local frame (face angle a around Y) for instancing later
function rec12(list, g, lx, ly, lz, a, sx, sy, sz, col) {
  g.updateMatrix(); _e12.set(0, a, 0); _q12.setFromEuler(_e12); _m4a12.compose(_v12.set(lx, ly, lz), _q12, _s12.set(sx, sy, sz));
  _m4b12.multiplyMatrices(g.matrix, _m4a12); list.push({ m: _m4b12.clone(), col });
}
const SHUT12 = [0x3a6a50, 0x2a4a7a, 0x8a3a3a, 0x5a4a3a, 0x2f5f6f, 0x6a5a2a];
const AWN12 = [0xd84040, 0x2a7ad8, 0x30a060, 0xe0a020, 0x8a50c0, 0x20a0a8];
const _bld12 = building;
building = function (x, z, w, d, h, wall, roof, o = {}) {
  if (P12.done) return _bld12(x, z, w, d, h, wall, roof, o);
  const wantWin = o.windows !== false;
  const g = _bld12(x, z, w, d, h, wall, roof, Object.assign({}, o, { windows: false }));
  const lm = P12.lm, mb = inDome(x, z), house = !!o.pitched && (!mb || o.home20), dark = shade12(wall, 0.72), trim = shade12(wall, 1.12);
  // plinth band and corner trims give every block a base and edges
  box(w + 0.3, 0.7, d + 0.3, dark, 0, 0.35, 0, g);
  if (!o.pitched) for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.45, h, 0.45, trim, sx * (w / 2 + 0.05), h / 2, sz * (d / 2 + 0.05), g);
  // door frame and step
  if (o.door !== false) { const dx = o.doorX || 0, dw = o.pitched ? 1.6 : 2.2, fz = d / 2 + 0.285; box(dw + 0.5, 3.15, 0.12, dark, dx, 1.72, d / 2 + 0.17, g); box(dw + 1.0, 0.25, 1.1, 0xb8b0a4, dx, 0.12, d / 2 + 0.6, g); doorDetail23(g, o, dx, dw, fz, house);
    if (!lm && !house) { const a = new THREE.Mesh(geoBox, M(AWN12[(r12() * AWN12.length) | 0])); a.scale.set(Math.min(w - 1, 7), 0.16, 1.8); a.position.set(dx, 3.75, d / 2 + 0.85); a.rotation.x = 0.28; a.castShadow = true; g.add(a); } }
  // rooftop: chimneys on houses, AC units and vents on flat roofs
  if (o.pitched) box(1.0, 2.4, 1.0, 0x8a5040, w * 0.24, h + h * 0.42, -d * 0.12, g);
  else if (h > 5.5) { box(2.0, 1.1, 1.6, 0x9aa0a8, (r12() - 0.5) * (w - 4), h + 1.35, (r12() - 0.5) * (d - 4), g); if (r12() < 0.6) cyl(0.35, 1.4, 0x7a7f88, (r12() - 0.5) * (w - 3), h + 1.5, (r12() - 0.5) * (d - 3), g); }
  if (wantWin) {
    const floors = Math.max(1, Math.floor((h - 0.8) / 3.2)), dx = o.doorX || 0;
    const faces = [[0, d / 2, w], [Math.PI, -d / 2, w], [Math.PI / 2, w / 2, d], [-Math.PI / 2, -w / 2, d]];
    faces.forEach(([a, off, len], fi) => {
      const n = Math.max(1, Math.floor(len / 4.4));
      for (let f = 0; f < floors; f++) {
        const y = 2.3 + f * 3.2; if (y + 1.0 > h - 0.3) break;
        if (f === 0 && fi === 0 && lm) continue; // landmark storefronts already own the ground floor front
        if (f === 0 && fi === 0 && !house && !lm) { // shop window beside the door
          const sw = Math.min(5.5, w / 2 - 2.2); if (sw > 1.6) { const sx = dx + (dx > 0 ? -1 : 1) * (1.8 + sw / 2 + 0.3);
            rec12(P12.frame, g, sx, 1.95, d / 2 + 0.06, 0, sw + 0.4, 2.6, 0.12, dark); rec12(r12() < 0.8 ? P12.win : P12.winDark, g, sx, 1.95, d / 2 + 0.1, 0, sw, 2.2, 0.1); }
          continue; }
        for (let i = 0; i < n; i++) {
          const t = -len / 2 + (i + 0.5) * len / n; if (f === 0 && fi === 0 && Math.abs(t - dx) < 2.4) continue;
          // local position on face: rotate (t, off) by face angle
          const lx = fi < 2 ? (fi === 0 ? t : -t) : off, lz = fi < 2 ? off : (fi === 2 ? -t : t);
          const nx = Math.sin(a), nz = Math.cos(a);
          rec12(P12.frame, g, lx + nx * 0.06, y, lz + nz * 0.06, a, 1.85, 2.05, 0.12, dark);
          rec12(r12() < 0.65 ? P12.win : P12.winDark, g, lx + nx * 0.1, y, lz + nz * 0.1, a, 1.45, 1.65, 0.1);
          rec12(P12.sill, g, lx + nx * 0.18, y - 1.05, lz + nz * 0.18, a, 2.1, 0.18, 0.34, trim);
          if (house) { const sc = SHUT12[(Math.abs(x * 7 + z * 3) | 0) % SHUT12.length]; for (const s of [-1, 1]) { const ox = Math.cos(a) * s * 1.1, oz = -Math.sin(a) * s * 1.1; rec12(P12.shut, g, lx + ox + nx * 0.08, y, lz + oz + nz * 0.08, a, 0.45, 1.85, 0.1, sc); } }
        }
      }
    });
  }
  return g;
};
const _blm12 = buildLandmarks; buildLandmarks = function () { P12.lm = true; try { _blm12(); } finally { P12.lm = false; } };
function inst12(list, mat, geo, castShadow) {
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(geo || geoBox, mat, list.length); im.userData.noOutline = true; im.castShadow = !!castShadow; im.receiveShadow = true;
  list.forEach((e, i) => { im.setMatrixAt(i, e.m); if (e.col !== undefined) im.setColorAt(i, _c12.set(e.col)); });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); world.add(im); return im;
}
const WIN_DARK12 = new THREE.MeshLambertMaterial({ color: 0x2c3a4c });
const TRIM12 = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_RAMP });
function buildPolish12() {
  inst12(P12.frame, TRIM12); inst12(P12.win, WIN_MAT); inst12(P12.winDark, WIN_DARK12); inst12(P12.sill, TRIM12, null, true); inst12(P12.shut, TRIM12);
  P12.windows = P12.win.length + P12.winDark.length; P12.win = P12.winDark = P12.sill = P12.frame = P12.shut = []; P12.done = true;
  roads12(); ground12(); trees12(); backdrop12();
}
// ---- roads: markings that respect junctions ----
const INTER12 = [];
function inInter12(x, z, pad) { for (const I of INTER12) if (Math.abs(x - I.x) < ROAD_W / 2 + pad && Math.abs(z - I.z) < ROAD_W / 2 + pad) return true; return false; }
function roads12() {
  // drop the old dashes (they ran straight through junctions)
  const lm = M(0xf0e070), old = []; world.children.forEach(o => { if (o.isMesh && o.material === lm && o.geometry === geoBox && Math.abs(o.position.y - 0.07) < 0.001 && o.scale.y < 0.2) old.push(o); }); old.forEach(o => world.remove(o)); P12.oldDash = old.length;
  const V = ROADS.filter(r => r[0] === r[2]), H = ROADS.filter(r => r[1] === r[3]), h = ROAD_W / 2;
  for (const v of V) for (const r of H) { const x = v[0], z = r[1]; if (x > Math.min(r[0], r[2]) - h && x < Math.max(r[0], r[2]) + h && z > Math.min(v[1], v[3]) - h && z < Math.max(v[1], v[3]) + h && !INTER12.some(I => Math.abs(I.x - x) < 1 && Math.abs(I.z - z) < 1)) INTER12.push({ x, z }); }
  const dash = [], edge = [], zebra = [], patch = [], hole = [];
  const put = (list, x, y, z, a, sx, sy, sz, col) => { _e12.set(0, a, 0); _q12.setFromEuler(_e12); list.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q12.clone(), new THREE.Vector3(sx, sy, sz)), col }); };
  for (const [x1, z1, x2, z2] of ROADS) {
    const vert = x1 === x2; if (!vert && z1 !== z2) continue;
    const a0 = vert ? Math.min(z1, z2) : Math.min(x1, x2), a1 = vert ? Math.max(z1, z2) : Math.max(x1, x2);
    const at = (t, side) => vert ? [x1 + side, t] : [t, z1 + side];
    for (let t = a0 + 2; t < a1 - 2; t += 8) { const [px, pz] = at(t, 0); if (!inInter12(px, pz, 2)) put(dash, px, 0.12, pz, vert ? 0 : Math.PI / 2, 0.34, 0.03, 3); }
    for (const sd of [-1, 1]) for (let t = a0 - h + 2; t < a1 + h - 2; t += 4) { const [px, pz] = at(t, sd * (h - 0.55)); if (!inInter12(px, pz, 0.4)) put(edge, px, 0.12, pz, vert ? 0 : Math.PI / 2, 0.22, 0.03, 4.02); }
    for (let t = a0 + 10; t < a1 - 10; t += 26 + r12() * 30) { const [px, pz] = at(t, (r12() - 0.5) * 6); if (!inInter12(px, pz, 3)) put(patch, px, 0.105, pz, vert ? 0 : Math.PI / 2, 2 + r12() * 3, 0.01, 2 + r12() * 4, pick12([0x34373e, 0x41444b, 0x30333a])); }
    for (let t = a0 + 18; t < a1 - 18; t += 45 + r12() * 40) { const [px, pz] = at(t, (r12() < 0.5 ? -1 : 1) * 3); if (!inInter12(px, pz, 3)) put(hole, px, 0.11, pz, 0, 1.3, 0.04, 1.3); }
  }
  for (const I of INTER12) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (!onRoad(I.x + dx * 13, I.z + dz * 13, -2)) continue;
    const cx = I.x + dx * (h + 1.6), cz = I.z + dz * (h + 1.6);
    for (let s = -h + 1.3; s <= h - 1.2; s += 1.25) put(zebra, cx + (dx ? 0 : s), 0.12, cz + (dz ? 0 : s), dx ? Math.PI / 2 : 0, 0.6, 0.03, 2.6);
  }
  // sidewalks: rebuilt so they stop at crossing roads (they used to run across every junction, over the crosswalks)
  const swm = M(0xcfc8b8), oldSw = []; world.children.forEach(o => { if (o.isMesh && o.material === swm && Math.abs(o.scale.y - 0.14) < 0.001) oldSw.push(o); }); oldSw.forEach(o => world.remove(o));
  const walk = [], curb = [], SW = 4.6, SO = h + 0.2 + SW / 2;
  for (const R of ROADS) {
    const vert = R[0] === R[2]; if (!vert && R[1] !== R[3]) continue;
    const a0 = vert ? Math.min(R[1], R[3]) : Math.min(R[0], R[2]), a1 = vert ? Math.max(R[1], R[3]) : Math.max(R[0], R[2]);
    for (const sd of [-1, 1]) {
      const lane = (vert ? R[0] : R[1]) + sd * SO; let segs = [[a0 - h - SW, a1 + h + SW]];
      for (const O of ROADS) { if (O === R) continue; const ov = O[0] === O[2]; if (ov === vert) continue;
        const oc = ov ? O[0] : O[1], ob0 = (ov ? Math.min(O[1], O[3]) : Math.min(O[0], O[2])) - h, ob1 = (ov ? Math.max(O[1], O[3]) : Math.max(O[0], O[2])) + h;
        if (lane + SW / 2 < ob0 || lane - SW / 2 > ob1) continue; const c0 = oc - h, c1 = oc + h;
        segs = segs.flatMap(([u, v]) => (c1 <= u || c0 >= v) ? [[u, v]] : [[u, c0], [c1, v]].filter(([p, q]) => q - p > 0.5)); }
      for (const [u, v] of segs) { const m = (u + v) / 2, L = v - u;
        put(walk, vert ? lane : m, 0.07, vert ? m : lane, vert ? 0 : Math.PI / 2, SW, 0.14, L, 0xcfc8b8);
        const cl = (vert ? R[0] : R[1]) + sd * (h + 0.12); put(curb, vert ? cl : m, 0.09, vert ? m : cl, vert ? 0 : Math.PI / 2, 0.3, 0.18, L, 0xa49e94); }
    }
  }
  const wi = inst12(walk, TRIM12); if (wi) wi.castShadow = false; inst12(curb, TRIM12); P12.walks = walk.length; P12.oldWalks = oldSw.length;
  inst12(dash, M(0xf0d860)); inst12(edge, M(0xe8e8e0)); inst12(zebra, M(0xf2f2ea)); inst12(patch, TRIM12); inst12(hole, M(0x2a2b30), geoCyl);
  P12.marks = { dash: dash.length, edge: edge.length, zebra: zebra.length, inter: INTER12.length };
}
const pick12 = a => a[(r12() * a.length) | 0];
// ---- ground: patches and tufts so the grass is not one flat sheet ----
function ground12() {
  const patch = [], tuft = [], put = (list, x, y, z, a, sx, sy, sz, col) => { _e12.set(0, a, 0); _q12.setFromEuler(_e12); list.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q12.clone(), new THREE.Vector3(sx, sy, sz)), col }); };
  const zoneCols = (x, z) => inDome(x, z) ? [0x7fa652, 0x9cc068, 0x86ad58] : x < 40 ? [0xa8986a, 0xc6b884, 0x9a9064] : [0x64983f, 0x7cb252, 0x5c8e3a];
  for (let i = 0, n = 0; i < 1400 && n < 260; i++) {
    const x = -370 + r12() * 740, z = -270 + r12() * 540; if (inLake(x, z) || onRoad(x, z, 4)) continue;
    const s = 3 + r12() * 9; put(patch, x, 0.035, z, r12() * 3, s, 0.02, s * (0.6 + r12() * 0.6), pick12(zoneCols(x, z))); n++;
    if (r12() < 0.7) for (let k = 0; k < 4; k++) { const tx = x + (r12() - 0.5) * s, tz = z + (r12() - 0.5) * s; if (!onRoad(tx, tz, 4)) put(tuft, tx, 0.25, tz, 0, 0.35, 0.5 + r12() * 0.4, 0.35, x < 40 && !inDome(x, z) ? 0x9a8a50 : pick12([0x4a8a30, 0x5a9a38, 0x3f7a2c])); }
  }
  inst12(patch, TRIM12, geoCyl); inst12(tuft, TRIM12, geoCone);
}
// ---- trees: a second, offset crown makes them read as trees, not lollipops ----
function trees12() {
  const n = TREE_POS.length; if (!n) return;
  const cr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), TRIM12, n * 2); cr.castShadow = true;
  TREE_POS.forEach(([x, z, s, k], i) => {
    for (let j = 0; j < 2; j++) { const a = (i * 2.39 + j * 2.6), off = 1.2 * s;
      _m4a12.compose(_v12.set(x + Math.cos(a) * off, (4.7 + j * 1.6) * s, z + Math.sin(a) * off), _q12.setFromEuler(_e12.set(0, a, 0.4)), _s12.set(2.1 * s, 2.3 * s, 2.1 * s)); cr.setMatrixAt(i * 2 + j, _m4a12);
      cr.setColorAt(i * 2 + j, _c12.set(k === 2 ? (j ? 0x9a9a48 : 0x7a7a34) : k === 1 ? (j ? 0x56aa48 : 0x3a8034) : (j ? 0x8ab848 : 0x4f9030))); }
  });
  cr.instanceMatrix.needsUpdate = true; cr.instanceColor.needsUpdate = true; cr.computeBoundingSphere(); world.add(cr); addOutlines(cr, false);
}
// ---- sky dome, clouds, far hills and an endless ground ----
function backdrop12() {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(840, 32, 16), new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(0x4a8ee0) }, hor: { value: new THREE.Color(0x9fd0ff) }, glow: { value: new THREE.Color(0xffd8a0) }, sunDir: { value: new THREE.Vector3(0.4, 0.5, 0.3).normalize() }, gk: { value: 0.3 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 glow; uniform vec3 sunDir; uniform float gk; varying vec3 vD; void main(){ float h = clamp(vD.y, 0.0, 1.0); vec3 c = mix(hor, top, smoothstep(0.02, 0.6, h)); float s = max(dot(normalize(vD), sunDir), 0.0); c += glow * pow(s, 8.0) * gk; gl_FragColor = vec4(c, 1.0); }',
    side: THREE.BackSide, depthWrite: false, fog: false }));
  sky.renderOrder = -10; sky.frustumCulled = false; sky.userData.noOutline = true; scene.add(sky); P12.sky = sky;
  // endless ground under everything so the map edge never shows the void
  const far = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), M(0x6a9e46)); far.rotation.x = -Math.PI / 2; far.position.y = -0.06; far.receiveShadow = false; far.userData.noOutline = true; scene.add(far);
  // far hills: a ring of soft bumps, tinted toward the horizon by hand (fog would erase them)
  const segs = 72, geo = new THREE.BufferGeometry(), pos = [];
  for (let layer = 0; layer < 2; layer++) { const R = 560 + layer * 120, base = layer ? 0.55 : 1;
    for (let i = 0; i < segs; i++) { const a0 = i / segs * Math.PI * 2, a1 = (i + 1) / segs * Math.PI * 2, hh = a => (26 + 22 * Math.sin(a * 5 + layer * 2) + 14 * Math.sin(a * 11 + 1.3 + layer) + 8 * Math.sin(a * 23)) * base + 6;
      const p = (a, y) => [Math.cos(a) * R, y, Math.sin(a) * R]; pos.push(...p(a0, -2), ...p(a1, -2), ...p(a1, hh(a1)), ...p(a0, -2), ...p(a1, hh(a1)), ...p(a0, hh(a0))); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  const hills = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x8fb8a0, fog: false, side: THREE.DoubleSide })); hills.position.set(10, 0, 0); hills.renderOrder = -9; hills.userData.noOutline = true; scene.add(hills); P12.hills = hills;
  // clouds: one instanced batch, drifting as a slow carousel
  const cl = new THREE.Group(); cl.position.set(-10, 0, 0); scene.add(cl);
  const cm = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_RAMP, fog: false }), parts = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + r12() * 0.3, R = 330 + r12() * 200, y = 80 + r12() * 40, k = 3 + ((r12() * 3) | 0), big = 9 + r12() * 8;
    for (let j = 0; j < k; j++) parts.push([Math.cos(a) * R + (j - k / 2) * big * 0.9, y + r12() * 4, Math.sin(a) * R + (r12() - 0.5) * big, big * (0.7 + r12() * 0.5)]); }
  const ci = new THREE.InstancedMesh(geoSph, cm, parts.length); parts.forEach(([x, y, z, s], i) => { _m4a12.compose(_v12.set(x, y, z), _q12.identity(), _s12.set(s * 1.4, s * 0.62, s)); ci.setMatrixAt(i, _m4a12); });
  ci.instanceMatrix.needsUpdate = true; ci.computeBoundingSphere(); ci.frustumCulled = false; cl.add(ci); P12.clouds = cl; P12.cloudMat = cm;
}

// ---- night light: soft pools under street lamps and in front of headlights ----
const POOL_TEX12 = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
const POOL_MAT12 = new THREE.MeshBasicMaterial({ map: POOL_TEX12, color: 0xffd890, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const BEAM_MAT12 = new THREE.MeshBasicMaterial({ map: POOL_TEX12, color: 0xfff0c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
POOL_MAT12.visible = BEAM_MAT12.visible = false;
const BEAMS12 = new Set();
const POOL_GEO12 = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function lampPools12() {
  const lamps = PROPS.filter(p => p.type === 'lamp'); if (!lamps.length) return;
  const im = new THREE.InstancedMesh(POOL_GEO12, POOL_MAT12, lamps.length); im.userData.noOutline = true; im.userData.noMerge = true; im.renderOrder = 2; im.frustumCulled = false; world.add(im); P12.pools = { im, lamps };
  tickPools12(true);
}
function tickPools12() {
  const Pl = P12.pools; if (!Pl) return;
  Pl.lamps.forEach((p, i) => { const off = p.broken; _m4a12.compose(_v12.set(p.x, 0.19, p.z), _q12.identity(), _s12.set(off ? 0 : 11, 1, off ? 0 : 11)); Pl.im.setMatrixAt(i, _m4a12); });
  Pl.im.instanceMatrix.needsUpdate = true;
}
const _bw12 = buildWorld; buildWorld = function () { _bw12(); try { buildPolish12(); lampPools12(); } catch (e) { console.error('polish12', e); P12.done = true; } };
// sky follows the time of day
const SKYTOP_DAY12 = new THREE.Color(0x3f86e0), SKYTOP_NIGHT12 = new THREE.Color(0x050a1c), HILL12 = new THREE.Color(0x6f9a7c);
const _at12 = applyTime;
applyTime = function (h) {
  _at12(h); if (!P12.sky) return;
  const room = typeof IN7 !== 'undefined' && IN7.room; P12.sky.visible = P12.hills.visible = P12.clouds.visible = !room; if (room) return;
  const a = (h / 24) * Math.PI * 2 - Math.PI / 2, el = Math.sin(a), day = clamp((el + 0.15) / 0.5, 0, 1), dusk = clamp(1 - Math.abs(el) / 0.3, 0, 1);
  const U = P12.sky.material.uniforms; U.hor.value.copy(scene.fog.color); U.top.value.copy(SKYTOP_NIGHT12).lerp(SKYTOP_DAY12, day).lerp(scene.fog.color, 0.25 + dusk * 0.3);
  U.gk.value = 0.15 + dusk * 0.9; U.sunDir.value.set(Math.cos(a) * 0.9, Math.max(0.05, el), 0.35).normalize();
  P12.hills.material.color.copy(HILL12).multiplyScalar(0.25 + day * 0.75).lerp(scene.fog.color, 0.55);
  const night = 1 - day; POOL_MAT12.opacity = night * 0.5; BEAM_MAT12.opacity = night * 0.42; POOL_MAT12.visible = BEAM_MAT12.visible = night > 0.04;
  P12.cloudMat.color.setRGB(0.32 + day * 0.68, 0.36 + day * 0.64, 0.5 + day * 0.5).lerp(_c12.set(0xffb890), dusk * 0.35);
};
// ---- cars: bumpers, roof panel, wheels that steer and spin, blob shadows ----
const BLOB_MAT12 = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false });
const BLOB_GEO12 = new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2);
function blob12(parent, sx, sz, y) { const b = new THREE.Mesh(BLOB_GEO12, BLOB_MAT12); b.scale.set(sx, 1, sz); b.position.y = y || 0.16; b.renderOrder = 1; b.userData.sx = sx; b.userData.sz = sz; b.userData.noOutline = true; b.userData.noMerge = true; parent.add(b); P12.blobs++; return b; }
const _bcm12 = buildCarMesh;
buildCarMesh = function (otype, color) {
  const g = _bcm12(otype, color), type = VEH[otype].mesh || otype, body = g.userData.body, c = color ?? VEH[otype].col;
  const det = (w, h, d, col, x, y, z) => { const m = box(w, h, d, col, x, y, z, body); m.userData.noOutline = true; return m; };
  if (type === 'van' || type === 'yukon' || type === 'tow') { const L = type === 'van' ? 5.6 : 5; det(2.4, 0.32, 0.26, 0x2a2a30, 0, 0.72, L / 2 + 0.1); det(2.4, 0.32, 0.26, 0x2a2a30, 0, 0.72, -L / 2 - 0.1); }
  else if (type === 'hatch' || type === 'traffic' || type === 'cruiser') { det(2.18, 0.28, 0.26, 0x2a2a30, 0, 0.62, 2.18); det(2.18, 0.28, 0.26, 0x2a2a30, 0, 0.62, -2.18); if (type !== 'cruiser') det(1.86, 0.14, 2.0, c, 0, 2.36, -0.3); }
  // wheels: pivot (steer) > spin group > tyre + hub plate
  const W = g.userData.wheels; if (W) {
    const piv = W.map(w => { const r = w.scale.x / 2, side = Math.sign(w.position.x) || 1, p = new THREE.Group(); p.position.copy(w.position); g.add(p);
      const sp = new THREE.Group(); p.add(sp); g.remove(w); w.position.set(0, 0, 0); sp.add(w);
      const hub = box(0.08, r * 1.05, r * 0.42, 0xc8c8cc, side * 0.22, 0, 0, sp); hub.userData.noOutline = true; p.userData.r = r; p.userData.front = w.position.z > 0 || p.position.z > 0; p.userData.spin = sp; return p; });
    g.userData.wheels = piv;
  }
  const bb = new THREE.Box3().setFromObject(body), sx = Math.max(1, (bb.max.x - bb.min.x) * 0.62), sz = Math.max(1.5, (bb.max.z - bb.min.z) * 0.6);
  g.userData.blob12 = blob12(g, sx, sz);
  if (type !== 'float') { const bm = new THREE.Mesh(POOL_GEO12, BEAM_MAT12), fz = bb.max.z; bm.scale.set(5.5, 1, 11); bm.position.set(0, 0.2, fz + 5.2); bm.renderOrder = 2; bm.userData.noOutline = true; bm.userData.noMerge = true; g.add(bm); g.userData.beam12 = bm; bm.visible = false; bm.userData.on = 0; BEAMS12.add(bm); }
  return g;
};
// skid marks: one ring buffer of dark strips
function skid12(x, z, x0, z0) {
  if (!P12.skid) { P12.skid = new THREE.InstancedMesh(geoBox, new THREE.MeshBasicMaterial({ color: 0x18181c, transparent: true, opacity: 0.45, depthWrite: false }), 320); P12.skid.userData.noOutline = true; P12.skid.frustumCulled = false; P12.skid.renderOrder = 1;
    _m4a12.makeScale(0, 0, 0); for (let i = 0; i < 320; i++) P12.skid.setMatrixAt(i, _m4a12); world.add(P12.skid); }
  const dx = x - x0, dz = z - z0, len = Math.hypot(dx, dz); if (len < 0.05 || len > 3) return;
  _m4a12.compose(_v12.set((x + x0) / 2, 0.15, (z + z0) / 2), _q12.setFromEuler(_e12.set(0, Math.atan2(dx, dz), 0)), _s12.set(0.34, 0.01, len + 0.05));
  P12.skid.setMatrixAt(P12.skidI, _m4a12); P12.skidI = (P12.skidI + 1) % 320; P12.skid.instanceMatrix.needsUpdate = true;
}
const _dc12 = driveCar;
driveCar = function (c, dt, ctl, mods) {
  const imp = _dc12(c, dt, ctl, mods);
  const ud = c.mesh && c.mesh.userData, W = ud && ud.wheels, vF = c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw);
  if (W && W[0] && W[0].userData.spin) for (const p of W) { p.userData.spin.rotation.x += vF * dt / (p.userData.r || 0.55); if (p.userData.front) p.rotation.y = -(c.steer || 0) * 0.42; }
  if (ud && ud.blob12) { const b = ud.blob12, y = c.y || 0, k = 1 / (1 + y * 0.35); b.position.y = 0.16 - y; b.scale.set(b.userData.sx * k, 1, b.userData.sz * k); if (ud.beam12) { ud.beam12.position.y = 0.2 - y; ud.beam12.userData.on = 0.6; ud.beam12.visible = !c.dead5; } }
  if (c === car && !(c.air > 0.05)) {
    const sp = Math.hypot(c.vx, c.vz), hard = (ctl && (ctl.hand || ctl.brake > 0.5) && sp > 9) || c.drift > 4.5;
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), back = -(c.r || 2) * 0.68;
    const pts = [-0.92, 0.92].map(s => [c.x + fx * back + rx * s, c.z + fz * back + rz * s]);
    if (hard && c.skid12) pts.forEach((p, i) => skid12(p[0], p[1], c.skid12[i][0], c.skid12[i][1]));
    c.skid12 = hard ? pts : null;
  }
  return imp;
};
// blob shadows under people too
const _mr12 = makeRig;
makeRig = function (look) { const r = _mr12(look); try { const s = (look && look.s) || 1; blob12(r.root, 0.62 * s, 0.62 * s, 0.17); } catch (e) { } return r; };
const _aq12 = applyQuality;
applyQuality = function () { _aq12(); BLOB_MAT12.visible = !renderer.shadowMap.enabled; };
BLOB_MAT12.visible = !renderer.shadowMap.enabled;
// ---- camera: widen a little with speed and look ahead along the car's travel ----
const CAM12 = { lx: 0, lz: 0 };
const _uc12 = updateCamera;
updateCamera = function (dt) {
  _uc12(dt);
  if (P12.sky) P12.sky.position.copy(camera.position);
  if (P12.clouds) P12.clouds.rotation.y += dt * 0.0035;
  const base = window.innerWidth < window.innerHeight ? 78 : 62;
  const special = mode !== 'play' || (typeof IN7 !== 'undefined' && IN7.room) || (typeof CAMSHOT !== 'undefined' && CAMSHOT) || (typeof AERIAL !== 'undefined' && AERIAL);
  let tgt = base;
  if (!special && !P.onFoot && car) {
    const sp = Math.hypot(car.vx, car.vz), k = Math.min(1, dt * 2.5);
    tgt = base + clamp((sp - 10) * 0.32, 0, 9);
    CAM12.lx = lerp(CAM12.lx, car.vx * 0.16, k); CAM12.lz = lerp(CAM12.lz, car.vz * 0.16, k);
    { const g21 = gH21(car.x, car.z); camera.lookAt(car.x + CAM12.lx, 2.4 + g21 + ((car.y || 0) - g21) * 0.5, car.z + CAM12.lz); }
  } else { CAM12.lx *= 0.9; CAM12.lz *= 0.9; }
  if (Math.abs(camera.fov - tgt) > 0.05) { camera.fov = lerp(camera.fov, tgt, Math.min(1, dt * 3)); camera.updateProjectionMatrix(); }
};
// ---- HUD: side-activity banners share one stack, so they never sit on top of each other or the mission box ----
(function () {
  const st = document.createElement('style');
  st.textContent = '#stack12{position:fixed;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top));display:flex;flex-direction:column;align-items:center;gap:6px;z-index:31;pointer-events:none;width:min(560px,64vw)}' +
    '#stack12>div{position:static!important;left:auto!important;top:auto!important;right:auto!important;transform:none!important;max-width:100%!important;text-align:center}' +
    'body.phone #stack12{left:12px;right:142px;width:auto;transform:none;top:calc(160px + env(safe-area-inset-top))}' +
    'body.phone #stack12>div{font-size:13px!important;padding:5px 9px!important;line-height:1.25}' +
    '@media (orientation:landscape){body.phone #stack12{left:50%;right:auto;transform:translateX(-50%);width:44vw;top:calc(8px + env(safe-area-inset-top))}}';
  document.head.appendChild(st);
  const s = document.createElement('div'); s.id = 'stack12'; document.body.appendChild(s); P12.stack = s;
})();
const STACK_IDS12 = ['radio5', 'gig5', 'hud10'];
let stackT12 = 0;
function tickStack12(dt) {
  stackT12 -= dt; if (stackT12 > 0) return; stackT12 = 0.2;
  try { tickPools12(); for (const b of BEAMS12) { if (!b.parent || !b.parent.parent) { BEAMS12.delete(b); continue; } b.userData.on -= 0.2; if (b.userData.on <= 0) b.visible = false; } } catch (e) { }
  const s = P12.stack; if (!s) return;
  for (const id of STACK_IDS12) { const e = document.getElementById(id); if (e && e.parentNode !== s) s.appendChild(e); }
  const gig = document.getElementById('gig'); let top = '';
  if (gig && !gig.classList.contains('hide') && gig.getBoundingClientRect) { const r = gig.getBoundingClientRect(); if (r && r.height > 0) top = (r.bottom + 6) + 'px'; }
  if (s.style.top !== top) s.style.top = top;
}
const _uhr12 = updateHR; updateHR = function (dt) { _uhr12(dt); try { tickStack12(dt); } catch (e) { } };
window.__oj12 = { P12, INTER12, CAM12, tickStack12, cam: camera, BLOB_MAT12, car: () => car };
// pass 25: door panels, knob, kick plate and glass, porch light and house number (static, merged later)
function doorDetail23(g, o, dx, dw, fz, house) {
  g.userData.door24 = { dx, dw, fz, house };
  const nb = (w, h, dd, col, x, y, z, opts) => { const m = box(w, h, dd, col, x, y, z, g, opts); m.userData.noOutline = true; m.castShadow = false; return m; };
  const dc = o.doorC || 0x5a3a22, shade = c => { const k = new THREE.Color(c); k.multiplyScalar(0.7); return k.getHex(); };
  if (house) {
    for (const sx of [-1, 1]) { nb(dw * 0.32, 0.95, 0.02, shade(dc), dx + sx * dw * 0.22, 2.2, fz, null); nb(dw * 0.32, 0.8, 0.02, shade(dc), dx + sx * dw * 0.22, 0.95, fz, null); }
    const k = sph(0.07, 0xd8b040, dx + dw * 0.36, 1.5, fz + 0.05, g); k.userData.noOutline = true;
    nb(0.06, 0.18, 0.08, 0xc8a038, dx + dw * 0.36, 1.5, fz + 0.01, null);
    nb(0.26, 0.34, 0.2, 0x2a2a2a, dx + dw / 2 + 0.6, 2.55, fz - 0.05, null); nb(0.18, 0.24, 0.16, 0xfff0c0, dx + dw / 2 + 0.6, 2.53, fz + 0.01, { emissive: 0xffd080, emissiveIntensity: 0.5 });
    nb(0.36, 0.22, 0.03, 0xf4f0e6, dx - dw / 2 - 0.55, 2.4, fz - 0.06, null); nb(0.26, 0.1, 0.02, 0x2a2a3a, dx - dw / 2 - 0.55, 2.4, fz - 0.04, null);
  } else {
    nb(dw - 0.5, 1.5, 0.03, 0x2a3444, dx, 2.0, fz, null);
    nb(dw - 0.4, 0.06, 0.06, 0xc8c8cc, dx, 1.2, fz + 0.04, null);
    nb(dw - 0.2, 0.32, 0.02, 0xa8acb2, dx, 0.42, fz, null);
  }
}
