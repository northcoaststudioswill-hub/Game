// ---------------------------------------------------------------- the figure: Tender and the crews, built to the reference sheets
// The old suited body was a rig of barrels and plates. The sheets (docs/reference/tender: Salvage, Cordon, Helmet) draw
// a person in clothes: a baggy olive jumpsuit gathered at the cuffs, a harness and a filter pack, cargo pockets, knee
// pads, laced boots; or a fitted navy tunic piped in gold. This builds that, to the sheets' measurements (1 px of the
// turnaround = 2.03 mm; she stands 1.72 m to the top of her skull), as cloth lofted over the same joints the old body
// used, so every pose and animation still drives it. Geometry is built once per outfit and shared by everyone wearing it.
//   lofts    rings of a rounded-square section stacked along a limb, with gathers where cloth bunches
//   ribbons  straps, zips and piping laid along the surface
//   hard     buckles, studs, pads, the pack and the helmet: flat-faced, so the ink pass draws their edges
const FIG = { scale: 1.06, hip: .9, legX: .101, thigh: .37, shin: .415, sole: .09, chestY: .21, shY: .248, shX: .13, clavX: .06, neckY: .32, headY: .045, upper: .22, fore: .2, toeY: -.07, toeZ: .1,
  head: .846, headUp: .158, headZ: -.012, helm: .87 }; // her head against her height, from the sheets: eight and a half heads tall
const FM = { cloth: 0, dark: 1, acc: 2, metal: 3, grey: 4, skin: 5, glass: 6, shell: 7 };
const _fm = new THREE.Matrix4(), _fe = new THREE.Euler(), _fq = new THREE.Quaternion(), _fv = new THREE.Vector3(), _fs = new THREE.Vector3();
const FV = (x, y, z) => new THREE.Vector3(x, y, z);
function fPlace(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { _fm.compose(_fv.set(x, y, z), _fq.setFromEuler(_fe.set(rx, ry, rz)), _fs.set(sx, sy, sz)); g.applyMatrix4(_fm); return g; }
function fFlat(g) { const f = g.index ? g.toNonIndexed() : g; f.computeVertexNormals(); return f; }
function fBox(w, h, d, x, y, z, rx, ry, rz) { return fPlace(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
// shade a piece (vertex colour): pockets and flaps a touch darker than the cloth they sit on, so they read
function fTint(g, v) { const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(v), 3)); return g; }
function fCyl(r0, r1, h, seg, x, y, z, rx, ry, rz) { return fPlace(fFlat(new THREE.CylinderGeometry(r0, r1, h, seg)), x, y, z, rx, ry, rz); }
// put a piece made facing +Z (y up) onto a surface: p is the point, n the outward normal
function fOn(g, p, n, spin = 0) { const z = n.clone().normalize(), up = Math.abs(z.y) > .95 ? FV(0, 0, -1) : FV(0, 1, 0), x = up.clone().cross(z).normalize(), y = z.clone().cross(x);
  if (spin) g.rotateZ(spin); _fm.makeBasis(x, y, z).setPosition(p); g.applyMatrix4(_fm); return g; }
const fK = k => [k[0], k[1], k[2] ?? k[1], k[3] || 0, k[4] || 0];
// the ring of a loft at a height (keys in either order)
function fAt(keys, y) { const K = keys.map(fK), up = K[K.length - 1][0] > K[0][0]; if (!up) K.reverse();
  if (y <= K[0][0]) return K[0]; for (let i = 0; i < K.length - 1; i++) if (y <= K[i + 1][0]) { const t = (y - K[i][0]) / (K[i + 1][0] - K[i][0] || 1); return K[i].map((v, k) => v + (K[i + 1][k] - v) * t); } return K[K.length - 1]; }
// a point on a loft's skin and its outward normal: by angle (0 is her left, 90 degrees is forward) or by x on the front/back
function fRingAt(keys, n, y, a, grow = 0) { const [, rx, rz, cx, cz] = fAt(keys, y), c = Math.cos(a), s = Math.sin(a), e = 2 / n, px = Math.sign(c) * Math.pow(Math.abs(c), e), pz = Math.sign(s) * Math.pow(Math.abs(s), e);
  const nr = FV(Math.sign(c) * Math.pow(Math.abs(c), 2 - e) / rx, 0, Math.sign(s) * Math.pow(Math.abs(s), 2 - e) / rz).normalize(); return { p: FV(cx + rx * px, y, cz + rz * pz).addScaledVector(nr, grow), n: nr }; }
function fSurf(keys, n, y, x, front = 1, grow = 0) { const [, rx, rz, cx, cz] = fAt(keys, y), u = Math.min(.985, Math.abs((x - cx) / rx)), w = Math.pow(1 - Math.pow(u, n), 1 / n);
  const nr = FV(Math.sign(x - cx) * Math.pow(u, n - 1) / rx, 0, front * Math.pow(w, n - 1) / rz).normalize(); return { p: FV(x, y, cz + front * rz * w).addScaledVector(nr, grow), n: nr }; }
// rounding off the end of a loft: extra rings closing in over a height h (negative closes downward)
function fDome(k, h, flat = 1) { const K = fK(k); return [[.42, .9], [.75, .66], [.93, .36], [1, .002]].map(([t, r]) => [K[0] + h * t, K[1] * r * flat + K[1] * (1 - flat) * r, K[2] * r, K[3], K[4]]); }
// the loft. keys: [y, rx, rz, cx, cz] in order along the limb. o: seg, sub, n (2 round .. 4 square), mod(a, y) a radius
// multiplier (gathers), a0/a1 for a partial sweep, grow, flat, inv
// a lighter cut of the same figure, for the people who come in numbers: fewer facets round each loft, fewer rings along it
let FQ = 1;
const fq = (n, lo = 6) => FQ === 1 ? n : Math.max(lo, Math.round(n * FQ));
function fLoft(keys, o = {}) {
  const K = keys.map(fK), seg = fq(o.seg || 14, 8), sub = fq(o.sub || 1, 1), n = o.n || 2, full = o.a0 === undefined, a0 = full ? 0 : o.a0, a1 = full ? Math.PI * 2 : o.a1, gr = o.grow || 0, rings = [];
  for (let i = 0; i < K.length - 1; i++) for (let s = 0; s < sub; s++) rings.push(K[i].map((v, k) => v + (K[i + 1][k] - v) * s / sub)); rings.push(K[K.length - 1]);
  const R = rings.length, W = seg + 1, pos = new Float32Array(R * W * 3), uv = new Float32Array(R * W * 2), col = new Float32Array(R * W * 3), idx = [], e = 2 / n;
  let flip = rings[R - 1][0] < rings[0][0]; if (o.inv) flip = !flip;
  for (let i = 0; i < R; i++) { const [y, rx, rz, cx, cz] = rings[i];
    for (let j = 0; j < W; j++) { const a = a0 + (a1 - a0) * j / seg, c = Math.cos(a), s = Math.sin(a), m = o.mod ? o.mod(a, y) : 1, p = i * W + j;
      pos[p * 3] = cx + (rx + gr) * m * Math.sign(c) * Math.pow(Math.abs(c), e); pos[p * 3 + 1] = y; pos[p * 3 + 2] = cz + (rz + gr) * m * Math.sign(s) * Math.pow(Math.abs(s), e);
      uv[p * 2] = j / seg * (o.ur || 2); uv[p * 2 + 1] = y * (o.vr || 3); const sh = o.mod ? Math.max(.74, Math.min(1.04, 1 + (m - 1) * 3.2)) : 1; col[p * 3] = col[p * 3 + 1] = col[p * 3 + 2] = sh; } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < seg; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (full) { const N = g.attributes.normal; for (let i = 0; i < R; i++) { const a = i * W, b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return o.flat ? fFlat(g) : g;
}
// a patch standing off a loft's skin (a wrapped pocket, a plate): angle a0 to a1, height y0 up to y1, raised by grow, edges turned in
function fShell(keys, n, a0, a1, y0, y1, grow, o = {}) {
  const na = fq(o.na || 6, 2), ny = o.ny || 2, e = 2 / n, cols = [[a0, -.005]], rows = [[y1, -.005]], pos = [], idx = [];
  for (let i = 0; i <= na; i++) cols.push([a0 + (a1 - a0) * i / na, grow]); cols.push([a1, -.005]); for (let i = 0; i <= ny; i++) rows.push([y1 + (y0 - y1) * i / ny, grow]); rows.push([y0, -.005]);
  const W = cols.length;
  for (const [y, gy] of rows) { const K = fAt(keys, y); for (const [a, ga] of cols) { const g = Math.min(gy, ga), c = Math.cos(a), sn = Math.sin(a); pos.push(K[3] + (K[1] + g) * Math.sign(c) * Math.pow(Math.abs(c), e), y, K[4] + (K[2] + g) * Math.sign(sn) * Math.pow(Math.abs(sn), e)); } }
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < W - 1; c++) { const a = r * W + c, b = a + 1, d = a + W, f = d + 1; idx.push(a, b, d, b, f, d); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); if (o.flat) g = g.toNonIndexed(); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2).fill(.5), 2)); return o.tint ? fTint(g, o.tint) : g; }
// a band of tape round a loft between two heights
function fBand(keys, y0, y1, grow, o = {}) { const k = []; const st = o.steps || 2; for (let i = 0; i <= st; i++) k.push(fAt(keys, y0 + (y1 - y0) * i / st)); return fLoft(k, { ...o, grow }); }
// a loft that runs front to back instead of up and down (boots): keys [z, rx, ry, cx, cy]
function fLoftZ(keys, o) { return fLoft(keys.map(k => { const K = fK(k); return [K[0], K[1], K[2], K[3], -K[4]]; }), o).rotateX(Math.PI / 2); }
// a strap: a flat ribbon of width w and thickness t along points, each with the surface normal it lies on
function fRibbon(pts, nrm, w, t, lift = 0) {
  const N = pts.length, pos = [], idx = [], T = i => pts[Math.min(N - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
  for (let i = 0; i < N; i++) { const n = nrm[i].clone().normalize(), sd = T(i).cross(n).normalize(), p = pts[i].clone().addScaledVector(n, lift), top = p.clone().addScaledVector(n, t);
    const Lb = p.clone().addScaledVector(sd, -w / 2), Rb = p.clone().addScaledVector(sd, w / 2), Lt = top.clone().addScaledVector(sd, -w / 2), Rt = top.clone().addScaledVector(sd, w / 2);
    for (const v of [Lt, Rt, Rb, Rt, Lb, Lt]) pos.push(v.x, v.y, v.z); } // 0,1 top; 2,3 right wall; 4,5 left wall
  for (let i = 0; i < N - 1; i++) { const a = i * 6, b = a + 6; idx.push(a, a + 1, b, a + 1, b + 1, b, a + 2, b + 2, a + 3, a + 3, b + 2, b + 3, a + 4, a + 5, b + 4, a + 5, b + 5, b + 4); }
  const e = (N - 1) * 6; idx.push(4, 2, 5, 2, 3, 5, e + 4, e + 5, e + 2, e + 2, e + 5, e + 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2).fill(.5), 2)); return g;
}
// a solid from two rings of four corners (top and bottom), every face flat and facing out
function fPrism(top, bot) { const P = [...top, ...bot], c = P.reduce((a, p) => a.add(p), FV(0, 0, 0)).multiplyScalar(1 / 8), pos = [];
  const quad = (a, b, d, e) => { const n = b.clone().sub(a).cross(d.clone().sub(a)), m = a.clone().add(b).add(d).add(e).multiplyScalar(.25).sub(c), f = n.dot(m) < 0; for (const v of f ? [a, d, b, a, e, d] : [a, b, d, a, d, e]) pos.push(v.x, v.y, v.z); };
  quad(P[0], P[1], P[2], P[3]); quad(P[4], P[5], P[6], P[7]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(P[i], P[j], P[j + 4], P[i + 4]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2).fill(.5), 2)); return g; }
// a stud or a rivet, standing on a surface
function fStud(p, n, r = .0055, h = .005, seg = 6) { return fOn(fCyl(r, r * 1.1, h, seg, 0, 0, 0, Math.PI / 2), p.clone().addScaledVector(n, h / 2), n); }
// gathers: cloth bunched round a limb between two heights, f folds round it
const fGather = (y0, y1, amp, f, ph = 0) => (a, y) => { const w = 1 - Math.abs((y - (y0 + y1) / 2) / ((y1 - y0) / 2)); return w <= 0 ? 1 : 1 + amp * w * (Math.sin(a * f + ph + y * 40) * .7 + Math.sin(a * (f - 3) + 1.3) * .3); };
// collect pieces by joint and material, then weld each joint into one mesh with a group per material
function figKit() { const J = {}; return { J, put(j, mi, g) { (J[j] || (J[j] = [])).push([g, mi]); return g; },
  done() { const out = {}; for (const j in J) out[j] = figMerge(J[j]); return out; } }; }
function figMerge(list) { list = list.map(([g, mi]) => [g.index ? g.toNonIndexed() : g, mi]).sort((a, b) => a[1] - b[1]);
  let n = 0; for (const [g] of list) n += g.attributes.position.count; const D = list.some(([g]) => g.userData.dull) ? new Float32Array(n) : null;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3).fill(1), out = new THREE.BufferGeometry(); let o = 0, cur = -1, st = 0;
  for (const [g, mi] of list) { const A = g.attributes, c = A.position.count; P.set(A.position.array, o * 3); N.set(A.normal.array, o * 3); if (A.uv) U.set(A.uv.array, o * 2); if (A.color) C.set(A.color.array, o * 3); if (D && g.userData.dull) D.fill(1, o, o + c);
    if (mi !== cur) { if (cur >= 0) out.addGroup(st, o - st, cur); cur = mi; st = o; } o += c; }
  out.addGroup(st, o - st, cur);
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.BufferAttribute(U, 2)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (D) out.setAttribute('dull', new THREE.BufferAttribute(D, 1)); return out; }

// ---- pieces that more than one outfit wears
// a bellows pocket with a studded flap, made facing +Z with its back on the surface
function figPocket(put, j, fr, w, h, d, fh, mi = FM.cloth) {
  const on = g => fOn(g, fr.p, fr.n);
  put(j, mi, fTint(on(fBox(w, h, d, 0, 0, d / 2)), .9)); put(j, mi, on(fBox(w + .01, fh, d + .007, 0, h / 2 - fh / 2 + .006, (d + .007) / 2)));
  put(j, mi, fTint(on(fBox(w + .004, .006, d + .003, 0, h / 2 - fh + .003, (d + .003) / 2)), .5)); put(j, mi, fTint(on(fBox(w + .008, h + .006, .004, 0, -.001, .002)), .55)); // the flap's shadow, a dark welt round the pocket
  put(j, mi, fTint(on(fBox(.004, h - fh, .003, 0, -fh / 2, d + .0005)), .7)); // one box pleat
  for (const x of [-w / 2 + .014, w / 2 - .014]) put(j, FM.metal, on(fCyl(.0055, .006, .005, 6, x, h / 2 - fh + .017, d + .009, Math.PI / 2)));
}
// a cargo pocket wrapped round a limb: a welt, a bellows body with two pleats, a flap with a shadow under it and two studs
function figWrapPocket(put, j, keys, n, a0, a1, top, h, fh, d, mi = FM.cloth) {
  put(j, mi, fShell(keys, n, a0 - .04, a1 + .04, top - h - .005, top + .004, .003, { tint: .55 })); put(j, mi, fShell(keys, n, a0, a1, top - h, top - fh * .4, d, { tint: .9, na: 8 }));
  put(j, mi, fShell(keys, n, a0 - .02, a1 + .02, top - fh - .007, top - fh + .004, d + .003, { tint: .5 })); put(j, mi, fShell(keys, n, a0 - .035, a1 + .035, top - fh, top, d + .006, { na: 8 }));
  for (const t of [1 / 3, 2 / 3]) { const a = a0 + (a1 - a0) * t; put(j, mi, fShell(keys, n, a - .03, a + .03, top - h + .004, top - fh, d + .003, { tint: .8, na: 2 })); }
  for (const a of [a0 + .14, a1 - .14]) { const q = fRingAt(keys, n, top - fh + .017, a, d + .008); put(j, FM.metal, fStud(q.p, q.n, .006, .005)); }
}
// laced boots: the shaft rides the shin, the foot the ankle, the cap the toes
function figBoots(put, s) {
  const L = s > 0 ? 'l' : 'r', sh = [[-.288, .06, .068, 0, -.004], [-.32, .058, .067, 0, -.004], [-.38, .056, .066, 0, -.003], [-.445, .056, .07, 0, 0]], D = FM.dark, kn = L + 'Knee', an = L + 'Ankle', to = L + 'Toe';
  put(kn, D, fLoft(sh, { seg: 12, n: 2.3 })); put(kn, D, fBand(sh, -.288, -.303, .0045, { seg: 12, n: 2.3, steps: 1 })); put(kn, D, fLoft([[-.2885, .064, .072, 0, -.004], [-.2875, .01, .01, 0, -.004]], { seg: 12, n: 2.3 }));
  for (let i = 0; i < 5; i++) { const y = -.312 - i * .024, f = fRingAt(sh, 2.3, y, Math.PI / 2, .0005); // laces: a cross per pair of eyelets
    for (const r of [-.5, .5]) put(kn, FM.grey, fOn(fBox(.05, .0045, .004, 0, 0, .002), f.p, f.n, r));
    for (const x of [-.022, .022]) put(kn, FM.metal, fStud(f.p.clone().add(FV(x, .011, -.003)), f.n, .004, .003, 5)); }
  put(an, D, fLoftZ([[-.086, .0003, .0003, 0, -.034], [-.082, .032, .03, 0, -.034], [-.07, .05, .044, 0, -.028], [-.03, .058, .058, 0, -.012], [.02, .06, .052, 0, -.018], [.065, .063, .042, 0, -.028], [.104, .064, .037, 0, -.033]], { seg: 12, n: 2.6 }));
  put(an, D, fBox(.13, .007, .196, 0, -.0665, .011)); put(an, FM.grey, fBox(.124, .0225, .192, 0, -.0787, .011)); // welt and sole
  put(an, FM.grey, fBox(.124, .006, .072, 0, -.087, -.048)); // the heel block
  for (let i = 0; i < 2; i++) for (const r of [-.5, .5]) put(an, FM.grey, fBox(.046, .0045, .004).rotateZ(r).rotateX(-1.15).translate(0, .018 - i * .011, .043 + i * .022));
  put(to, D, fLoftZ([[-.006, .064, .037, 0, .037], [.04, .063, .036, 0, .036], [.066, .054, .03, 0, .031], [.078, .032, .018, 0, .026], [.082, .0003, .0003, 0, .024]], { seg: 12, n: 2.6 }));
  put(to, D, fBox(.13, .007, .09, 0, .0035, .04)); put(to, FM.grey, fBox(.124, .0225, .086, 0, -.0087, .04)); put(to, FM.grey, fBox(.124, .006, .06, 0, -.017, .048));
}
// the harness and the filter pack (they come off together): padded shoulder straps, a chest strap on a side-release buckle
function figHarness(put, CH, n, slim) {
  const j = 'pack', D = FM.dark, S = (y, x, f = 1, g = 0) => fSurf(CH, n, y, x, f, g), pz = -fAt(CH, .14)[2] + fAt(CH, .14)[4] - .012;
  for (const s of [-1, 1]) { const x = s * .084, pts = [], nr = [], addS = (y, f) => { const q = S(y, x, f); pts.push(q.p); nr.push(q.n); };
    addS(.125, 1); addS(.17, 1); addS(.215, 1); addS(.252, 1); const top = fAt(CH, .262);
    for (const [y, z, ny, nz] of [[.281, .052, .55, .83], [.299, .024, .9, .42], [.305, -.006, 1, 0], [.299, -.036, .9, -.42], [.281, -.064, .55, -.83]]) { pts.push(FV(x, y, z + top[4])); nr.push(FV(0, ny, nz)); }
    addS(.252, -1); pts.push(FV(x, .215, pz + .004)); nr.push(FV(0, .1, -1));
    put(j, D, fRibbon(pts, nr, .052, .011, .001));
    const lo = [[.13, .09], [.09, .112], [.05, .13], [.012, .14]].map(([y, ax]) => S(y, s * ax, 1)); put(j, D, fRibbon(lo.map(q => q.p), lo.map(q => q.n), .026, .006, .001)); // the strap carries on down to the pack's foot
    const bk = [[.012, .14, 1], [.0, .146, 1]].map(([y, ax, f]) => S(y, s * ax, f)); bk.push({ p: FV(s * .135, -.002, -.03), n: FV(s, 0, -.2) }, { p: FV(s * .105, -.004, pz + .01), n: FV(s * .5, 0, -.85) });
    put(j, D, fRibbon(bk.map(q => q.p), bk.map(q => q.n), .026, .006, .001));
    const aj = S(.222, x, 1, .012); put(j, FM.grey, fOn(fBox(.054, .034, .006, 0, 0, .003), aj.p, aj.n)); put(j, D, fOn(fBox(.04, .018, .008, 0, 0, .004), aj.p, aj.n)); // ladder adjusters
  }
  const cs = [-.084, -.045, 0, .045, .084].map(x => S(.222, x, 1)); put(j, D, fRibbon(cs.map(q => q.p), cs.map(q => q.n), .03, .006, .012));
  const c = S(.222, 0, 1, .017); put(j, D, fOn(fBox(.056, .04, .014, 0, 0, .007), c.p, c.n)); put(j, FM.grey, fOn(fBox(.02, .026, .016, -.008, 0, .008), c.p, c.n)); put(j, FM.grey, fOn(fBox(.006, .03, .016, .014, 0, .008), c.p, c.n)); // the buckle: a body and its prongs
  // the pack: a grey filter unit with chamfered corners, slats up top, a grille below, slots down each side
  const w = slim ? .16 : .176, h = slim ? .25 : .295, d = slim ? .07 : .09, cy = .14, ch = .022, G = FM.grey, sh = new THREE.Shape();
  [[-w / 2 + ch, -h / 2], [w / 2 - ch, -h / 2], [w / 2, -h / 2 + ch], [w / 2, h / 2 - ch], [w / 2 - ch, h / 2], [-w / 2 + ch, h / 2], [-w / 2, h / 2 - ch], [-w / 2, -h / 2 + ch]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
  const body = fFlat(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false })); body.translate(0, cy, pz - d); put(j, G, body); const zb = pz - d; // zb: the face you see from behind
  put(j, G, fBox(w - .03, h - .03, .008, 0, cy, zb - .004)); put(j, D, fBox(.108, .062, .006, 0, cy + h * .27, zb - .009)); // a raised lid, the intake recess
  for (let i = 0; i < 5; i++) put(j, G, fBox(.1, .0055, .008, 0, cy + h * .27 - .024 + i * .012, zb - .011));
  put(j, D, fBox(.1, .066, .006, 0, cy - h * .27, zb - .009)); for (let i = 0; i < 8; i++) put(j, G, fBox(.0055, .058, .008, -.042 + i * .012, cy - h * .27, zb - .011));
  for (const s of [-1, 1]) { for (const y of [.06, -.06]) put(j, D, fBox(.006, .07, d * .5, s * (w / 2 + .001), cy + y, zb + d * .5)); for (const y of [.125, -.125]) put(j, FM.metal, fStud(FV(s * (w / 2 - .024), cy + (slim ? y * .85 : y), zb - .008), FV(0, 0, -1), .005, .004)); }
  put(j, G, fBox(.07, .016, d * .55, 0, cy + h / 2 + .008, zb + d * .5)); put(j, FM.acc, fBox(.018, .008, .004, w / 2 - .045, cy + h * .44, zb - .009)); // a carry lug, a status light
}
// gloves' cuffs (the hands themselves are jointed and built with the body)
function figCuffs(put, mi) { for (const L of ['l', 'r']) { put(L + 'Wrist', mi, fLoft([[.016, .039], [.012, .044], [-.026, .046, .04], [-.03, .04, .034]], { seg: 10, n: 2.4 })); put(L + 'Wrist', FM.grey, fBand([[.016, .044], [-.03, .046, .04]], .002, -.012, .003, { seg: 10, n: 2.4, steps: 1 })); } }

// ---- the salvage issue (Salvage turnaround): olive coverall, harness, pockets, knee pads, doubled bands
function figSalvage() {
  const K = figKit(), put = K.put, C = FM.cloth, D = FM.dark, A = FM.acc, ME = FM.metal, n = 2.7;
  const PEL = [[-.1, .002, .002], [-.094, .05, .06], [-.07, .1, .095], [-.03, .16, .114, 0, -.003], [0, .192, .12, 0, -.004], [.07, .187, .115, 0, -.004], [.13, .163, .105], [.175, .148, .1], [.215, .14, .096]];
  const CH = [[-.055, .138, .094], [-.014, .151, .102], [.03, .153, .104, 0, .002], [.1, .147, .105, 0, .004], [.17, .145, .105, 0, .005], [.225, .145, .099, 0, .002], [.262, .14, .09, 0, -.002], [.286, .118, .078, 0, -.005], [.303, .078, .068, 0, -.007]];
  // hips and seat, bloused a little over the belt
  put('spine', C, fLoft(PEL, { seg: 18, sub: 2, n, mod: fGather(.11, .225, .016, 9) }));
  put('spine', D, fBand(PEL, .157, .207, .007, { seg: 18, n })); // the belt
  const bf = fSurf(PEL, n, .182, 0, 1, .008); put('spine', ME, fOn(fBox(.062, .054, .008, 0, 0, .004), bf.p, bf.n)); put('spine', D, fOn(fBox(.042, .034, .01, 0, 0, .005), bf.p, bf.n)); put('spine', ME, fOn(fBox(.006, .05, .012, .004, 0, .006), bf.p, bf.n));
  for (const x of [-.082, -.052, .052, .082]) { const q = fSurf(PEL, n, .182, x, 1, .007); put('spine', D, fOn(fBox(.013, .052, .007, 0, 0, .0035), q.p, q.n)); }
  for (const a of [.12, Math.PI - .12, -1.1, Math.PI + 1.1, -Math.PI / 2]) { const q = fRingAt(PEL, n, .182, a, .007); put('spine', D, fOn(fBox(.014, .052, .007, 0, 0, .0035), q.p, q.n)); }
  for (const s of [-1, 1]) { const q = fSurf(PEL, n, .078, s * .078, -1); put('spine', C, fTint(fOn(fBox(.108, .06, .004, 0, 0, .002), q.p, q.n), .55)); put('spine', C, fOn(fBox(.104, .056, .009, 0, 0, .0045), q.p, q.n)); // seat pockets: a flap and two studs
    for (const x of [-.036, .036]) put('spine', ME, fOn(fCyl(.005, .0055, .005, 6, x, -.012, .011, Math.PI / 2), q.p, q.n)); }
  const zp = [.215, .17, .1, .03, -.03].map(y => fSurf(PEL, n, y, 0, 1)); put('spine', D, fRibbon(zp.map(q => q.p), zp.map(q => q.n), .02, .002, .0005)); put('spine', ME, fRibbon(zp.map(q => q.p), zp.map(q => q.n), .007, .0035, .0005));
  // the chest, and a tall zipped collar
  put('chest', C, fLoft([...CH, ...fDome(CH[CH.length - 1], .012)], { seg: 18, sub: 2, n, mod: fGather(-.07, .06, .016, 9, 1) }));
  const COL = [[.286, .084, .078, 0, -.007], [.33, .079, .074, 0, -.008], [.362, .076, .071, 0, -.008]];
  put('chest', C, fLoft(COL, { seg: 16, n: 2.2 })); put('chest', C, fTint(fLoft([[.365, .07, .065, 0, -.008], [.3, .064, .059, 0, -.008]], { seg: 16, n: 2.2, inv: true }), .55)); put('chest', C, fLoft([[.362, .076, .071, 0, -.008], [.3655, .07, .065, 0, -.008]], { seg: 16, n: 2.2 }));
  const zc = [-.05, 0, .06, .12, .18, .24, .282].map(y => fSurf(CH, n, y, 0, 1)); for (const y of [.292, .33, .364]) zc.push(fRingAt(COL, 2.2, y, Math.PI / 2));
  put('chest', D, fRibbon(zc.map(q => q.p), zc.map(q => q.n), .02, .002, .0005)); put('chest', ME, fRibbon(zc.map(q => q.p), zc.map(q => q.n), .007, .0035, .0005));
  const zt = fRingAt(COL, 2.2, .343, Math.PI / 2, .004); put('chest', ME, fOn(fBox(.011, .024, .005, 0, 0, .0025), zt.p, zt.n));
  for (const s of [-1, 1]) figPocket(put, 'chest', fSurf(CH, n, .113, s * .058, 1), .086, .134, .027, .044);
  figHarness(put, CH, n, false);
  for (const s of [-1, 1]) { const L = s > 0 ? 'l' : 'r';
    // sleeves: dropped shoulders, a full forearm gathered into a buttoned cuff
    const UP = [[0, .072], [-.07, .073], [-.16, .068], [-.228, .063]], FO = [[0, .066], [-.06, .07, .071], [-.112, .068], [-.148, .06], [-.163, .048], [-.167, .0445], [-.202, .043]];
    put(L + 'Arm', C, fLoft([...fDome(UP[0], .058).reverse(), ...UP, ...fDome(UP[3], -.055)], { seg: 14, n: 2.15, mod: fGather(-.3, -.16, .03, 8, s) }));
    put(L + 'Arm', A, fBand(UP, -.098, -.131, .0035, { seg: 14, n: 2.15 })); put(L + 'Arm', A, fBand(UP, -.151, -.184, .0035, { seg: 14, n: 2.15 }));
    put(L + 'Fore', C, fLoft([...fDome(FO[0], .055).reverse(), ...FO, [-.205, .03]], { seg: 14, sub: 2, n: 2.15, mod: (a, y) => fGather(-.19, -.1, .07, 9, s)(a, y) * fGather(-.06, .06, .028, 7, 2)(a, y) }));
    const bt = fRingAt(FO, 2.15, -.185, s > 0 ? 0 : Math.PI, 0); put(L + 'Fore', ME, fStud(bt.p, bt.n, .0055, .004));
    // legs: baggy, straight, gathered into an elastic cuff over the boot
    const TH = [[.01, .086, .1], [-.06, .102, .113, -s * .005], [-.18, .097, .109, -s * .002], [-.3, .091, .101], [-.37, .089, .098]], SHN = [[0, .089, .098], [-.08, .092, .101], [-.2, .0915, .1], [-.25, .089, .096], [-.276, .081, .085], [-.286, .074, .078], [-.31, .072, .076]];
    put(L + 'Leg', C, fLoft([[.075, .0005, .0005], [.07, .03, .04], [.055, .056, .07], [.035, .074, .088], ...TH, ...fDome(TH[4], -.07)], { seg: 16, n: 2.5, mod: fGather(-.46, -.27, .028, 8, s * 2) }));
    put(L + 'Knee', C, fLoft([...fDome(SHN[0], .07).reverse(), ...SHN, [-.314, .05]], { seg: 16, sub: 2, n: 2.5, mod: (a, y) => fGather(-.31, -.2, .06, 10, s)(a, y) * fGather(-.07, .07, .025, 7, 1)(a, y) }));
    put(L + 'Knee', A, fBand(SHN, -.152, -.181, .0035, { seg: 16, n: 2.5 })); put(L + 'Knee', A, fBand(SHN, -.208, -.238, .0035, { seg: 16, n: 2.5 }));
    figWrapPocket(put, L + 'Leg', TH, 2.5, s > 0 ? -.3 : Math.PI - 1.38, s > 0 ? 1.38 : Math.PI + .3, -.036, .2, .056, .017); // the cargo pocket, wrapped round the outside of the thigh
    // the knee pad: two black plates split across the knee, corners clipped, four rivets
    const R = fAt(SHN, 0), cols = [-47, -41, -22, 0, 22, 41, 47], rows = [[.118, -.004, .5], [.112, .014, .5], [.088, .022, .98], [.03, .026, 1], [.02, .021, 1], [.01, .026, 1], [-.044, .022, .98], [-.074, .014, .52], [-.08, -.004, .52]];
    const pp = [], pi = [], PT = (th, y, g, sp) => { const a = Math.PI / 2 + th * sp * Math.PI / 180, e = 2 / 2.5, c = Math.cos(a), sn = Math.sin(a); return [(R[1] + g) * Math.sign(c) * Math.pow(Math.abs(c), e), y, (R[2] + g) * Math.sign(sn) * Math.pow(Math.abs(sn), e)]; };
    rows.forEach(([y, g, sp]) => cols.forEach((th, ci) => pp.push(...PT(th, y, ci === 0 || ci === 6 ? -.004 : g * (ci === 3 ? 1.25 : 1), sp))));
    for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < 6; c++) { const a = r * 7 + c, b = a + 1, d = a + 7, e = d + 1; pi.push(a, b, d, b, e, d); }
    const pad = new THREE.BufferGeometry(); pad.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pp), 3)); pad.setIndex(pi); const padF = fFlat(pad); padF.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(padF.attributes.position.count * 2).fill(.5), 2)); put(L + 'Knee', D, padF);
    for (const [th, y] of [[-27, .082], [27, .082], [-28, -.042], [28, -.042]]) { const p = PT(th, y, .023, 1), nn = FV(p[0] / R[1], 0, p[2] / R[2]).normalize(); put(L + 'Knee', FM.grey, fStud(FV(...p), nn, .006, .004)); }
    figBoots(put, s);
  }
  figCuffs(put, D);
  return K.done();
}

// ---- the Cordon uniform (Cordon turnaround): a fitted navy tunic piped in gold, slim trousers, the same boots
// plain: the same cut with the rank taken off it, for people who are not in anything: a jacket with a placket, a belt and two
// pocket flaps, trousers in their second colour
// male: the same again, cut flatter through the chest and wider at the shoulder
function figCordon(plain, male) {
  const K = figKit(), put0 = K.put, C = FM.cloth, A = FM.acc, n = 2.5, LG = plain ? FM.dark : C, VEST = plain === 'v', // 'v': shirt-sleeves rolled to the elbow under a waistcoat in the second colour
    put = (j, mi, g) => plain && mi === A ? g : put0(j, mi, g);
  const PEL = [[-.095, .045, .055], [-.06, .128, .094], [0, .152, .104, 0, -.003], [.08, .14, .096], [.15, .124, .088]];
  const SK = [[.03, .163, .107, 0, -.002], [.085, .15, .1, 0, -.002], [.15, .127, .089], [.21, .12, .084]]; // the tunic's skirt, flaring over the hips
  const CH = [[-.055, .119, .083], [0, .121, .085], [.08, .132, .094, 0, .005], [.16, .137, .101, 0, .009], [.212, .137, .095, 0, .004], [.246, .131, .086, 0, -.001], [.274, .102, .073, 0, -.005], [.296, .07, .065, 0, -.007]];
  if (male) [[.127, .086], [.131, .088], [.142, .093], [.148, .096], [.147, .093], [.137, .086], [.104, .073], [.07, .065]].forEach(([x, z], i) => { CH[i][1] = x; CH[i][2] = z; CH[i][3] = 0; CH[i][4] = [0, 0, .001, .001, 0, -.002, -.005, -.007][i]; });
  put('spine', LG, fLoft(VEST ? PEL.map(k => k[0] < .1 && k[0] > -.09 ? [k[0], k[1] * 1.13, k[2] * 1.04, k[3] || 0, k[4] || 0] : k) : PEL, { seg: 16, sub: 2, n })); /* no skirt over them: the hips come out to meet the thighs */ if (!VEST) { put('spine', C, fLoft(SK, { seg: 18, sub: 2, n })); put('spine', C, fLoft([[.03, .163, .107, 0, -.002], [.026, .155, .1, 0, -.002], [.07, .14, .094, 0, -.002]], { seg: 18, n, inv: true })); }
  put('spine', A, fBand(SK, .03, .04, .0025, { seg: 18, n, steps: 1 })); // gold at the hem
  put('chest', VEST ? FM.dark : C, fLoft([...CH, ...fDome(CH[CH.length - 1], .012)], { seg: 18, sub: 2, n }));
  const COL = [[.288, .066, .064, 0, -.007], [.345, .061, .059, 0, -.008]];
  if (plain) { const fr = [-.05, 0, .06, .12, .18, .24, .28].map(y => fSurf(CH, n, y, 0, 1)), sk = [.21, .15, .09, .032].map(y => fSurf(SK, n, y, 0, 1));
    put('chest', VEST ? FM.dark : C, fTint(fRibbon(fr.map(e => e.p), fr.map(e => e.n), VEST ? .02 : .03, .004, .0005), .84)); if (!VEST) put('spine', C, fTint(fRibbon(sk.map(e => e.p), sk.map(e => e.n), .03, .004, .0005), .84));
    put('spine', FM.dark, fBand(SK, .172, .2, .004, { seg: 18, n, steps: 1 })); const bq = fSurf(SK, n, .186, 0, 1, .004); put('spine', FM.grey, fOn(fBox(.034, .026, .008, 0, 0, .004), bq.p, bq.n));
    if (!VEST) for (const s of [-1, 1]) { const c = Math.PI / 2 - s * .85; put('spine', C, fShell(SK, n, c - .3, c + .3, .08, .13, .005, { na: 3, ny: 1, tint: .84 })); } }
  put('chest', C, fLoft(COL, { seg: 16, n: 2.1 })); put('chest', C, fLoft([[.345, .061, .059, 0, -.008], [.348, .056, .054, 0, -.008], [.3, .054, .052, 0, -.008]], { seg: 16, n: 2.1, inv: true })); put('chest', C, fLoft([[.345, .061, .059, 0, -.008], [.348, .056, .054, 0, -.008]], { seg: 16, n: 2.1 }));
  put('chest', A, fBand(COL, .335, .3455, .002, { seg: 16, n: 2.1, steps: 1 }));
  // piping: down the front, the princess seams front and back, along each shoulder
  const pipe = (j, q, w = .0065) => put(j, A, fRibbon(q.map(e => e.p), q.map(e => e.n), w, .003, .0005));
  pipe('chest', [...[-.05, 0, .06, .12, .18, .24, .28].map(y => fSurf(CH, n, y, 0, 1)), ...[.292, .32, .346].map(y => fRingAt(COL, 2.1, y, Math.PI / 2))]); pipe('spine', [.21, .15, .09, .032].map(y => fSurf(SK, n, y, 0, 1)));
  for (const s of [-1, 1]) for (const f of [1, -1]) {
    pipe('chest', [[.246, .116], [.2, .11], [.14, .099], [.07, .09], [0, .087], [-.05, .089]].map(([y, x]) => fSurf(CH, n, y, s * x, f)));
    pipe('spine', [[.21, .087], [.15, .092], [.09, .102], [.032, .114]].map(([y, x]) => fSurf(SK, n, y, s * x, f))); }
  for (const s of [-1, 1]) { const L = s > 0 ? 'l' : 'r';
    put('chest', A, fRibbon([FV(s * .066, .3, -.006), FV(s * .1, .285, -.006), FV(s * .14, .268, -.006), FV(s * .165, .252, -.006)], [FV(s * .3, 1, 0), FV(s * .45, 1, 0), FV(s * .5, 1, 0), FV(s * .7, 1, 0)], .008, .004, .001));
    const UP = [[0, .051, .053], [-.1, .05, .052], [-.235, .044, .046]], FO = [[0, .045, .046], [-.1, .041, .043], [-.17, .038, .04], [-.21, .039, .041]];
    put(L + 'Arm', C, fLoft([...fDome(UP[0], plain ? .026 : .04).reverse(), ...UP, ...fDome(UP[2], -.045)], { seg: 12, n: 2.1 }));
    for (const z of [-.016, 0, .016]) put(L + 'Arm', A, fBox(.005, .034, .0065, s * .0515, -.016, z)); // three bars high on the sleeve
    put(L + 'Fore', VEST ? FM.skin : C, fLoft([...fDome(FO[0], .045).reverse(), ...(VEST ? FO.map(k => [k[0], k[1] * .9, k[2] * .9]) : FO), [-.213, .028]], { seg: 12, n: 2.1 })); if (VEST) put(L + 'Fore', C, fLoft([[.03, .049, .05], [-.012, .05, .051], [-.03, .046, .047]], { seg: 12, n: 2.1 })); // the roll at the elbow
    put(L + 'Fore', A, fBand(FO, -.164, -.17, .0022, { seg: 12, n: 2.1, steps: 1 })); put(L + 'Fore', A, fBand(FO, -.178, -.184, .0022, { seg: 12, n: 2.1, steps: 1 }));
    const TH = [[.01, .078, .09], [-.06, .08, .09], [-.2, .072, .078], [-.37, .063, .066]], SHN = [[0, .063, .067], [-.12, .061, .066], [-.25, .057, .062], [-.3, .056, .061]];
    put(L + 'Leg', LG, fLoft([[.07, .02, .03], [.055, .055, .07], [.035, .072, .084], ...TH, ...fDome(TH[3], -.055)], { seg: 14, n: 2.3 }));
    put(L + 'Knee', LG, fLoft([...fDome(SHN[0], .055).reverse(), ...SHN, [-.304, .04]], { seg: 14, n: 2.3 }));
    figBoots(put, s);
    put(L + 'Wrist', FM.skin, fLoft([[.02, .03, .026], [-.01, .031, .024]], { seg: 10, n: 2.2 }));
    // boarding kit, worn with the helmet: a shoulder plate
    if (!plain) put(L + 'ArmKit', FM.shell, fLoft([[.058, .02, .02], [.04, .058, .058], [-.03, .066, .066], [-.07, .064, .064]], { seg: 8, n: 2.2, flat: true, grow: .004, a0: s > 0 ? -1.75 : Math.PI - 1.75, a1: s > 0 ? 1.75 : Math.PI + 1.75 })); }
  if (!plain) figHarness(put, CH, n, true);
  return K.done();
}

// ---- helmets (Helmet turnaround), in the head joint's space: the collar ring is y 0, her eyes are at y .14
// convict: olive dome, an orange band, a bolted brow plate, a slit in a flat faceplate, an angular muzzle with a five-slot
// grille, slatted ear units, a rubber neck seal in three ribs. cordon: the same dome, a wide plate under a raked brow, a crest.
function figHelmet(style) {
  const K = figKit(), put = K.put, S = FM.shell, D = FM.dark, n = 2.1, H = Math.PI / 2;
  const DM = [[.012, .116, .15, 0, -.02], [.06, .132, .165, 0, -.016], [.12, .14, .175, 0, -.013], [.18, .137, .172, 0, -.013], [.235, .123, .156, 0, -.014], [.28, .1, .128, 0, -.016], [.31, .073, .094, 0, -.018], [.327, .043, .055, 0, -.018], [.333, .0005, .0005, 0, -.018]];
  put('helm', S, fLoft(DM, { seg: 24, sub: 3, n })); put('helm', D, fLoft([[.0125, .116, .15, 0, -.02], [.0115, .02, .02, 0, -.02]], { seg: 24, n }));
  put('helm', S, fBand(DM, .004, .05, .007, { seg: 24, n })); // the rim
  const F = (y, x, g = 0) => fSurf(DM, n, y, x, 1, g), B = (y, x, g = 0) => fSurf(DM, n, y, x, -1, g), bolt = (q, r = .0052) => put('helm', S, fTint(fStud(q.p, q.n, r, .004), .5));
  for (const a of [-.5, -1.1, -Math.PI + 1.1, -Math.PI + .5]) bolt(fRingAt(DM, n, .028, a, .008));
  if (style === 'cordon') {
    put('helm', FM.glass, fShell(DM, n, H - 1.05, H + 1.05, .1, .186, .006, { na: 10, ny: 2 })); // a wide clean plate
    put('helm', S, fShell(DM, n, H - 1.2, H + 1.2, .186, .214, .016, { na: 6, ny: 1, flat: true })); put('helm', S, fBox(.24, .012, .05, 0, .186, .152, .25)); // the raked brow
    put('helm', S, fPrism([FV(-.095, .096, .158), FV(.095, .096, .158), FV(.118, .096, .08), FV(-.118, .096, .08)], [FV(-.06, .008, .17), FV(.06, .008, .17), FV(.09, .008, .07), FV(-.09, .008, .07)])); // a clean chin guard
    const cr = [.215, .26, .3, .327].map(y => F(y, 0)).concat([.327, .3, .25, .18].map(y => B(y, 0))), nr = cr.map((q, i) => i === 3 || i === 4 ? FV(0, 1, 0) : q.n.clone().add(FV(0, .6, 0)).normalize());
    put('helm', S, fRibbon(cr.map(q => q.p), nr, .026, .022, -.004)); put('helm', FM.acc, fRibbon(cr.map(q => q.p), nr, .008, .005, .018)); // the low crest, piped in gold
    put('helm', FM.acc, fBand(DM, .05, .058, .009, { seg: 24, n, steps: 1 }));
    for (const s of [-1, 1]) put('helm', S, fShell(DM, n, s > 0 ? -.75 : Math.PI - .35, s > 0 ? .35 : Math.PI + .75, .07, .17, .012, { na: 3, ny: 1, flat: true })); // flat cheek plates
  } else if (style === 'work') { // the rigger's lid, for people who are paid to be out there: a wide window, a hard brow with a lamp on it, a filter can on each cheek
    put('helm', FM.glass, fShell(DM, n, H - 1.16, H + 1.16, .112, .198, .007, { na: 10, ny: 2 })); // the window, wrapped well round
    put('helm', S, fShell(DM, n, H - 1.3, H + 1.3, .198, .226, .021, { na: 8, ny: 1, flat: true })); // the brow over it
    put('helm', S, fShell(DM, n, H - 1.3, H + 1.3, .084, .112, .017, { na: 8, ny: 1, flat: true })); // the sill under it
    for (const s of [-1, 1]) put('helm', S, fShell(DM, n, H + s * 1.23 - .07, H + s * 1.23 + .07, .112, .198, .017, { na: 1, ny: 1, flat: true })); // the frame's sides
    for (const [y, a] of [[.212, H - 1.1], [.212, H + 1.1], [.098, H - 1.1], [.098, H + 1.1], [.212, H - .4], [.212, H + .4]]) bolt(fRingAt(DM, n, y, a, .022));
    put('helm', FM.acc, fBand(DM, .24, .262, .003, { seg: 24, n })); // a band you can see across a yard
    const lq = F(.262, 0), ln = FV(0, .22, 1).normalize(); // the lamp: a block on the brow, its lens the colour of the window
    put('helm', S, fOn(fBox(.074, .044, .05, 0, 0, .012), lq.p, ln)); put('helm', FM.glass, fOn(fBox(.054, .026, .006, 0, 0, .039), lq.p, ln)); put('helm', D, fOn(fBox(.082, .008, .058, 0, .026, .014), lq.p, ln));
    put('helm', S, fPrism([FV(-.098, .086, .166), FV(.098, .086, .166), FV(.122, .086, .075), FV(-.122, .086, .075)], [FV(-.066, .006, .186), FV(.066, .006, .186), FV(.09, .006, .06), FV(-.09, .006, .06)])); // the jaw guard
    for (let i = 0; i < 3; i++) put('helm', D, fBox(.05, .005, .004, 0, .03 + i * .017, .182 - i * .0045)); // three slots to breathe through
    for (const s of [-1, 1]) { const ax = FV(s * Math.sin(.55), 0, Math.cos(.55)); // filter cans, turned out from the jaw
      put('helm', S, fCyl(.031, .034, .046, 10, s * .088, .05, .146, H, 0, -s * .55)); put('helm', D, fCyl(.023, .023, .006, 10, s * .088 + ax.x * .025, .05, .146 + ax.z * .025, H, 0, -s * .55));
      put('helm', S, fCyl(.047, .05, .022, 12, s * .136, .13, -.024, 0, 0, H)); put('helm', D, fCyl(.03, .03, .006, 12, s * .149, .13, -.024, 0, 0, H)); } // ear cups
    put('helm', S, fShell(DM, n, -H - .7, -H + .7, .03, .13, .012, { na: 4, ny: 1, flat: true })); // the neck guard
  } else {
    put('helm', FM.acc, fBand(DM, .2, .232, .003, { seg: 24, n })); // the orange band
    put('helm', S, fShell(DM, n, H - .72, H + .72, .243, .314, .011, { na: 4, ny: 2, flat: true })); // the bolted brow plate
    put('helm', S, fShell(DM, n, -H - .55, -H + .55, .262, .312, .009, { na: 3, ny: 1, flat: true })); // and its twin at the back
    for (const [y, a] of [[.256, H - .5], [.256, H + .5], [.302, H - .42], [.302, H + .42], [.274, -H - .36], [.274, -H + .36]]) { const q = fRingAt(DM, n, y, a, .011); q.n.add(FV(0, .5, 0)).normalize(); bolt(q); }
    // the faceplate: a bolted plate wrapped round the front with the slit in it
    put('helm', S, fShell(DM, n, H - 1.02, H + 1.02, .098, .197, .016, { na: 6, ny: 2, flat: true }));
    put('helm', FM.glass, fShell(DM, n, H - .74, H + .74, .129, .158, .0175, { na: 6, ny: 1 }));
    put('helm', S, fShell(DM, n, H - .8, H + .8, .158, .168, .025, { na: 6, ny: 1, flat: true })); put('helm', S, fShell(DM, n, H - .8, H + .8, .119, .129, .025, { na: 6, ny: 1, flat: true }));
    for (const s of [-1, 1]) put('helm', S, fShell(DM, n, H + s * .77 - .04, H + s * .77 + .04, .119, .168, .025, { na: 1, ny: 1, flat: true }));
    for (const [y, a] of [[.186, H - .9], [.186, H + .9], [.11, H - .9], [.11, H + .9]]) bolt(fRingAt(DM, n, y, a, .017));
    // the muzzle: a wedge running forward and down to the chin, its cheeks raked back; a grille plate on its face
    const mt = .1, mb = .004, zt = .178, zb = .214;
    put('helm', S, fPrism([FV(-.078, mt, zt), FV(.078, mt, zt), FV(.122, mt, .075), FV(-.122, mt, .075)], [FV(-.05, mb, zb), FV(.05, mb, zb), FV(.088, mb, .06), FV(-.088, mb, .06)]));
    const gn = FV(0, zb - zt, mt - mb).normalize(), gp = FV(0, (mt + mb) / 2 - .004, (zt + zb) / 2 + .001);
    put('helm', S, fOn(fBox(.084, .058, .006, 0, 0, .003), gp, gn)); for (let i = 0; i < 5; i++) put('helm', D, fOn(fBox(.0075, .04, .003, -.026 + i * .013, 0, .0068), gp, gn));
    for (const [x, y] of [[-.035, .023], [.035, .023], [-.035, -.023], [.035, -.023]]) put('helm', S, fTint(fOn(fCyl(.0032, .0036, .004, 5, x, y, .008, H), gp, gn), .5));
    for (const s of [-1, 1]) { // ear units: a rounded block on each side, slatted
      put('helm', S, fPlace(fLoft([[0, .068, .072], [.03, .064, .068], [.037, .05, .054], [.0375, .0005, .0005]], { seg: 16, n: 3.4 }), s * .128, .122, -.03, 0, 0, s * -H));
      for (let i = 0; i < 4; i++) put('helm', D, fBox(.004, .008, .066, s * .1655, .097 + i * .017, -.03)); }
  }
  // the glass knows where the face behind it is, so someone with a name can be seen through it (09e)
  for (const [g, mi] of K.J.helm) if (mi === FM.glass) { const P = g.attributes.position, U = g.attributes.uv; if (P.count > 40 || style !== 'work') for (let i = 0; i < P.count; i++) U.setXY(i, clamp(.5 + P.getX(i) / .232, .04, .96), clamp(.592 + (P.getY(i) - .143) / .22, .04, .96)); }
  // the neck seal: three ribs of black rubber (neck space, under the helmet)
  for (const [y, r] of [[-.004, .1], [.021, .105], [.046, .099]]) put('seal', D, fPlace(new THREE.TorusGeometry(r, .0155, fq(8, 5), fq(22, 14)), 0, y, -.014, H, 0, 0, 1, 1.12, 1));
  put('seal', FM.metal, fLoft([[.056, .104, .128, 0, -.016], [.066, .11, .138, 0, -.018]], { seg: 20, n }));
  return K.done();
}
const FIG_GEO = {};
// 'salvage' | 'cordon' | 'civ' | 'helm' (convict) | 'helmC' (Cordon) | 'helmW' (work crews); a trailing '~' asks for the lighter cut
function figGeo(kind) { if (FIG_GEO[kind]) return FIG_GEO[kind]; const lite = kind.endsWith('~'), k = lite ? kind.slice(0, -1) : kind; FQ = lite ? .6 : 1;
  let g; try { const M = /M$/.test(k), kk = M ? k.slice(0, -1) : k; g = kk === 'cordon' ? figCordon(undefined, M) : kk === 'civ' ? figCordon('j', M) : kk === 'civV' ? figCordon('v', M) : k === 'salvage' ? figSalvage() : figHelmet(k === 'helmC' ? 'cordon' : k === 'helmW' ? 'work' : 'convict'); } finally { FQ = 1; }
  return FIG_GEO[kind] = g; }
