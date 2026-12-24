// The House behind him. The words count forty of Violet and thirty of Teal, and a phone cannot draw seventy skinned bodies:
// so a cadet is stood in a pose once, his surface gathered to a few thousand triangles with the colours painted on, and
// that figure is drawn as many times as there are people, one call for each pose. They are for the ranks at the back; the
// ones in front of them are still the full bodies of crowd.js. They breathe, lean and walk on the same stepped clock as everybody.
import * as THREE from 'three';
import { FACE } from './anatomy.js';
import { lightMany } from './lod.js';

const V = () => new THREE.Vector3(), _v = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(), _p = V(), _c = new THREE.Color(), PALE = new THREE.Color('#e9e7ec'), FAIR = new THREE.Color('#f9cdbb'), CHALK = new THREE.Color('#b9b2c4');   // plate is painted paler than the colour it is mixed from

// Plate has an inside as well as an outside, and gathered up together the two come through each other. So the inside is left out:
// what faces in toward the bone it hangs on. Fewer triangles, and the ones there are go to the side that is seen.
function outward(o, soles = false) {   /* soles: the undersides of the feet are seen (somebody lying down), and what is in there is kept */
  const S = o.isSkinnedMesh && o.skeleton, g = o.geometry, P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight; if (!S || !J) return null;
  const at = S.boneInverses.map(m => V().setFromMatrixPosition(_m.copy(m).invert())), ax = S.bones.map((b, i) => { const k = b.children.map(c => S.bones.indexOf(c)).find(j => j >= 0 && at[j].distanceTo(at[i]) > 0.05); return k === undefined ? null : at[k].clone().sub(at[i]); });
  const A = V(), B = V(), C = V(), N = V(), R = V();
  return (a, b, c) => {
    let j = J.getX(a), w = W.getX(a); if (W.getY(a) > w) { w = W.getY(a); j = J.getY(a); } if (W.getZ(a) > w) { w = W.getZ(a); j = J.getZ(a); } if (W.getW(a) > w) j = J.getW(a); if (soles && /^(foot|toe)/.test(S.bones[j].name)) return true;
    A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); C.fromBufferAttribute(P, c); N.crossVectors(_v.subVectors(B, A), _p.subVectors(C, A)); const L = N.length(); if (L < 1e-9) return false;
    R.copy(A).add(B).add(C).divideScalar(3).sub(at[j]); if (ax[j]) R.addScaledVector(ax[j], -Math.max(0, Math.min(1, R.dot(ax[j]) / ax[j].lengthSq()))); return N.dot(R) > -0.25 * L * R.length();
  };
}
// the same for a hood, which is a shell about the line up the middle of it
function outside(g) {
  g.computeBoundingBox(); const P = g.attributes.position, m = g.boundingBox.getCenter(V()), top = g.boundingBox.max.y - 0.13, A = V(), B = V(), C = V();
  return (a, b, c) => { A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); C.fromBufferAttribute(P, c); const n = V().crossVectors(_v.subVectors(B, A), _p.subVectors(C, A)), y = (A.y + B.y + C.y) / 3; return n.dot(_v.set((A.x + B.x + C.x) / 3 - m.x, y > top ? y - top : 0, (A.z + B.z + C.z) / 3 - m.z)) > 0; };
}
// The corners of a body gathered into small cubes, and one corner made for each at the middle of what it gathered: its place, the way
// it faces, its colour. Only corners that go with the same bone are gathered together (or one knee grows into the other), and
// where a plate has an edge the corner is made on the edge, so the plate keeps its outline and its gilt band (`edge`, in widths of the band).
const TINT = { plate: [PALE, 0.85], skin: [FAIR, 0.8] };
const EYE = [   /* what a face is at ten steps: [colour, how far in front, corners], for the left eye; the other is its mirror */
  ['#e9dfd3', 0.0035, [[-0.0145, 0], [-0.006, -0.0052], [0.006, -0.005], [0.0145, 0.002], [0.006, 0.0062], [-0.006, 0.0056]]],
  ['#2a1b15', 0.0042, [[-0.0052, -0.0044], [0.0052, -0.0044], [0.0062, 0.001], [0.0042, 0.006], [-0.0042, 0.006], [-0.0062, 0.001]]],
  ['#1b1210', 0.0048, [[-0.0155, 0.0008], [-0.005, 0.0054], [0.006, 0.006], [0.017, 0.0032], [0.0072, 0.0088], [-0.005, 0.0082]]],
  ['#3a271d', 0.0045, [[-0.015, 0.0148], [0.004, 0.0186], [0.0185, 0.0166], [0.004, 0.0216], [-0.0145, 0.0184]]]];
const SHUT = [['#2a1b15', 0.0044, [[-0.0155, -0.0006], [-0.0058, -0.005], [0.0058, -0.0052], [0.0168, -0.0004], [0.006, -0.0036], [-0.0056, -0.0034]]], ['#4a3427', 0.0045, [[-0.0145, 0.0154], [0.004, 0.0186], [0.018, 0.0168], [0.004, 0.0206], [-0.014, 0.0175]]]];
const LIPS = ['#a05a4c', 0.0035, [[-0.0135, 0.0004], [0, -0.0022], [0.0135, 0.0004], [0, 0.0016]]];
export function toneOf(o, mat) { const tone = _c.copy(mat.color), kind = mat.userData.kind; if (TINT[kind]) tone.lerp(...TINT[kind]); else if (/^tabard/.test(o.name)) tone.lerp(CHALK, 0.2); return tone; }
export function sift(c, { skip = null, cell = 0.034, iris = null, hood = false, only = null, fine = false, shut = false, flat = null } = {}) {   /* flat: a thing so thin that its two faces have to be kept apart */    /* fine: seen from close by: small cells where a plate ends and at the hands, larger ones across the plain of it; iris: a colour the eyes are lit in, whatever the light (an Assayer's) */
  const parts = [], EY = iris ? [['#8a6a34', ...EYE[0].slice(1)], [iris, ...EYE[1].slice(1)], ...EYE.slice(2)] : shut ? SHUT : EYE;
  c.root.traverse(o => {
    if (!o.isMesh || !o.visible || (only && o !== only)) return; for (let q = o; q && q !== c.root; q = q.parent) if (q === skip || !q.visible) return;
    if (hood && /^(hair|scalp|trouser|body)/.test(o.name)) return;   /* nothing of what is under a robe and a hood is ever seen */
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, E = g.attributes.tw, J = o.isSkinnedMesh && g.attributes.skinIndex, W = J && g.attributes.skinWeight, I = g.index, n = g.userData.lod ? g.userData.lod.full : I ? I.count : P.count, mats = [].concat(o.material);
    const face = o.name === 'head', hand = /^hand/.test(o.name), body = o.name === 'body', w = (face ? 0.42 : hand ? (fine ? 0.34 : 0.72) : o.name === 'hair' ? 1.05 : hood && /^(hood|stole)/.test(o.name) ? 0.55 : body ? 0.9 : !J ? 0.6 : 1) * cell, groups = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }];
    const bone = (i) => { let b = J.getX(i), v = W.getX(i); if (W.getY(i) > v) { v = W.getY(i); b = J.getY(i); } if (W.getZ(i) > v) { v = W.getZ(i); b = J.getZ(i); } if (W.getW(i) > v) b = J.getW(i); return b; };
    for (const G of groups) {
      const mat = mats[G.materialIndex] || mats[0], kind = mat.userData.kind, t = toneOf(o, mat).clone();
      const out = o.name === 'hood' ? outside(g) : J && !face && !hand && !body ? outward(o, shut) : null, cells = new Map(), list = [], tri = [], at = (i) => {
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i), rim = fine && E && E.getZ(i) > 0.5 ? (E.getX(i) < 0.35 ? 1 : E.getX(i) < 2.6 ? 2 : 3) : 0, u = rim === 1 || rim === 2 ? w * 0.5 : rim === 3 ? w * 1.2 : w;
        const k = (((((Math.round(x / u) + 1024) * 2048 + Math.round(y / u) + 1024) * 2048 + Math.round(z / u) + 1024) * 256 + (J ? bone(i) : 0)) * 4 + rim) * 8 + (flat ? (N.getX(i) > 0 ? 1 : 0) + (N.getY(i) > 0 ? 2 : 0) + (N.getZ(i) > 0 ? 4 : 0) : 0);
        let r = cells.get(k); if (!r) { r = { i, id: list.length, n: 0, p: [0, 0, 0], v: [0, 0, 0], c: [0, 0, 0], e: 0, m: 0, q: [0, 0, 0] }; cells.set(k, r); list.push(r); }
        const e = E && E.getZ(i) > 0.5 ? Math.max(0, Math.min(8, E.getX(i))) : 8; r.n++; r.e += e;
        r.p[0] += x; r.p[1] += y; r.p[2] += z; r.v[0] += N.getX(i); r.v[1] += N.getY(i); r.v[2] += N.getZ(i); r.c[0] += C ? C.getX(i) : 1; r.c[1] += C ? C.getY(i) : 1; r.c[2] += C ? C.getZ(i) : 1;
        if (e < 0.35) { r.m++; r.q[0] += x; r.q[1] += y; r.q[2] += z; } return r.id; };
      for (let i = G.start; i < Math.min(n, G.start + G.count); i += 3) { const q = [0, 1, 2].map(k => I ? I.getX(i + k) : i + k); if (out && !out(...q)) continue; const [a, b, d] = q.map(at); if (a !== b && b !== d && a !== d) tri.push(a, b, d); }
      // gathering can turn a small face over, and one that looks the wrong way is lit as its own back: black among the rest
      for (let i = 0; i < tri.length; i += 3) { const [A, B, D] = [list[tri[i]], list[tri[i + 1]], list[tri[i + 2]]], m = (q, k) => q.p[k] / q.n, ux = m(B, 0) - m(A, 0), uy = m(B, 1) - m(A, 1), uz = m(B, 2) - m(A, 2), vx = m(D, 0) - m(A, 0), vy = m(D, 1) - m(A, 1), vz = m(D, 2) - m(A, 2);
        if ((uy * vz - uz * vy) * (A.v[0] + B.v[0] + D.v[0]) + (uz * vx - ux * vz) * (A.v[1] + B.v[1] + D.v[1]) + (ux * vy - uy * vx) * (A.v[2] + B.v[2] + D.v[2]) < 0) { const q = tri[i + 1]; tri[i + 1] = tri[i + 2]; tri[i + 2] = q; } }
      if (tri.length) parts.push({ o, tri, mi: G.materialIndex || 0, t: [t.r, t.g, t.b], push: kind === 'plate' ? 0.003 : body ? -0.007 : 0, at: list.map(r => { const q = r.m ? r.q : r.p, m = r.m || r.n, l = Math.hypot(...r.v) || 1; return { i: r.i, p: q.map(v => v / m), v: r.v.map(v => v / l), c: [r.c[0] / r.n * t.r, r.c[1] / r.n * t.g, r.c[2] / r.n * t.b], e: r.m ? 0 : r.e / r.n }; }) });
    }
    if (face) {
      const O = c.mat.face?.userData.jaw?.uJawO.value, f = c.def.face || {}; if (!O) return;
      const put = (dx, dy, s, [col, z, pts], eye) => { const x = O.x + dx * O.w, y = O.y + dy * O.w; let best = -1, e = 1e9;
        for (let i = 0; i < P.count; i++) { if (P.getZ(i) < O.z) continue; const q = (P.getX(i) - x) ** 2 + (P.getY(i) - y) ** 2; if (q < e) { e = q; best = i; } }
        if (best < 0) return; const v = pts.map(([a, b]) => [a * s, b, z + 0.002]); if (s < 0) v.reverse(); const tri = []; for (let i = 2; i < v.length; i++) tri.push(0, i - 1, i); parts.push({ o, eye, mark: best, off: v, tri, col: _c.set(col).multiplyScalar(col === iris ? 2.4 : 1).toArray() }); };
      for (const s of [-1, 1]) EY.forEach((k, e) => put(s * FACE.eyeX * (f.eyeSpacing ?? 1), FACE.eyeY, s, k, e)); put(0, FACE.mouthY, 1, LIPS);
    }
  });
  return parts;
}
// the same body as it stands now, as one still figure at the origin
export function figure(c, parts) {
  c.root.updateMatrixWorld(true); const inv = c.root.matrixWorld.clone().invert(), pos = [], nor = [], col = [], edge = [], idx = [], hq = c.bones.head.getWorldQuaternion(new THREE.Quaternion()).premultiply(c.root.getWorldQuaternion(new THREE.Quaternion()).invert()), a = V(), b = V();
  for (const p of parts) {
    const base = pos.length / 3, M = _m.multiplyMatrices(inv, p.o.matrixWorld).clone();
    if (p.mark !== undefined) { p.o.getVertexPosition(p.mark, a).applyMatrix4(M); b.set(0, 0, 1).applyQuaternion(hq); for (const [x, y, z] of p.off) { _p.set(x, y, z).applyQuaternion(hq).add(a); pos.push(_p.x, _p.y, _p.z); nor.push(b.x, b.y, b.z); col.push(...p.col); edge.push(8); } }
    else for (const q of p.at) {
      a.fromArray(q.p); b.fromArray(q.v).multiplyScalar(0.01).add(a); if (p.o.isSkinnedMesh) { p.o.applyBoneTransform(q.i, a); p.o.applyBoneTransform(q.i, b); } a.applyMatrix4(M); b.applyMatrix4(M).sub(a).normalize();
      pos.push(a.x + b.x * p.push, a.y + b.y * p.push, a.z + b.z * p.push); nor.push(b.x, b.y, b.z); col.push(...(p.paint ? p.paint(q) : q.c)); edge.push(p.plain ? 8 : q.e);
    }
    for (const i of p.tri) idx.push(base + i);
  }
  const g = new THREE.BufferGeometry(), F = (n, v, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); F('position', pos, 3); F('normal', nor, 3); F('color', col, 3); F('edge', edge, 1); g.setIndex(idx);
  g.computeBoundingSphere(); return g;
}

// The same figure again in another stance, kept beside the first: only where each corner goes. Everybody in the ranks moves between
// the three of his own (a look along the line, the weight over on to the other leg), and it costs a phone two sums a corner.
export function also(g, slot, c, parts) { const h = figure(c, parts); g.setAttribute(slot, h.attributes.position); h.dispose(); return g; }
// where somebody is between his stances at a moment: [how far into the second, how far into the third]. Nobody does it when his neighbour does.
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, ease = (u) => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
export function drift(T, ph, still = 0.22) {
  const L = 3.6 + ph * 3.2, t = T + ph * 47, n = Math.floor(t / L), u = t - n * L, h = hash(n, ph), d = 0.9 + hash(ph, n) * (L - 2), w = ease(u / 0.55) * (1 - ease((u - d) / 0.6));
  return h < still ? [0, 0] : h < 0.5 + still * 0.5 ? [w, 0] : [0, w];
}
// A shadow for each of them, painted, not cast: seventy more bodies drawn for the light would cost a phone too much, and with
// none they hung over the ground. One soft shape (dark at the feet, a body's length, thinning to the head) laid away from the sun; one call for all.
function shadeMap() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), im = g.createImageData(64, 128), ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) {
    const x = Math.abs(i - 31.5) / 32, v = j / 127, soft = 0.12 + v * 0.3;   /* v: 0 behind the feet, 0.16 under them, 1 past the head */
    const w = v < 0.55 ? 0.34 + ss(0.2, 0.55, v) * 0.16 : 0.5 - ss(0.68, 0.8, v) * 0.27, body = (1 - ss(w - soft * 0.5, w + soft * 0.8, x)) * ss(0.06, 0.16, v) * (1 - ss(0.82, 0.99, v)) * (1 - 0.55 * v);
    im.data[(j * 64 + i) * 4 + 3] = 255 * body;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = false; return t;
}
// what a gathered figure is painted with
export function edgeMat(gilt = '0.56, 0.33, 0.08', sky = 0.8) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02, envMapIntensity: sky, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {   /* the gilt band along the edge of a plate, and the line cut beside it */
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float edge; attribute vec3 posB; attribute vec3 posC; attribute vec2 idle; varying float vEdge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = edge; if (idle.x + idle.y > 0.001) transformed += (posB - position) * idle.x + (posC - position) * idle.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEdge;').replace('#include <color_fragment>', `#include <color_fragment>
      { float aa = max(fwidth(vEdge), 0.05), b = 1.0 - smoothstep(1.0 - aa * 0.5, 1.0 + aa * 0.5, vEdge); diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.3 * (1.0 - smoothstep(1.2, 1.5 + aa, vEdge))), vec3(${gilt}), b); }`);
    if (sky > 1) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float lit = clamp(dot(outgoingLight, vec3(0.3, 0.55, 0.15)) / max(0.02, dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))) * 2.0, 0.0, 1.0);
      #if NUM_DIR_LIGHTS > 0
        outgoingLight += diffuseColor.rgb * mix(vec3(0.8, 0.9, 1.15), vec3(1.0), 0.3) * (1.0 - lit) * 0.16 * min(1.0, dot(directionalLights[0].color, vec3(0.33)));
      #endif
      }\n#include <opaque_fragment>`);   /* the side turned from the light keeps some of its colour, as it does on the bodies that move */
  };
  mat.customProgramCacheKey = () => 'ranks edge ' + gilt + sky;
  return mat;
}
// Everybody at once. people: [{ k: which figure, x, z, yaw, s: height, shade, ph, lift, to: [x, z, metres a second, seconds late] }]
export function makeRanks(scene, figs, { max = 80, shadows = false, height, sun = null, room = null, also = null } = {}) {
  const mat = edgeMat(), M = {};
  let who = [], t0 = 0, last = -1, now = 0, hit = [-9, 0], mind = null, was = null, since = -9;
  const put = (k, g) => { const m = new THREE.InstancedMesh(g, mat, max); m.name = 'ranks ' + k; m.count = 0; m.visible = false; m.frustumCulled = false; m.castShadow = shadows; m.receiveShadow = true; m.setColorAt(0, _c.set('#ffffff')); scene.add(m); M[k] = m; lightMany(m);
    if (g.attributes.posB) { m.idle = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2); g.setAttribute('idle', m.idle); } };
  for (const [k, g] of Object.entries(figs)) put(k, g);
  // laid flat, its near end at the feet. Where the real shadows reach (not on a phone) only the dark under the feet is wanted
  const flat = new THREE.PlaneGeometry(1, 1, 1, 1); flat.rotateX(-Math.PI / 2); flat.translate(0, 0, 0.5); { const p = flat.attributes.position, u = flat.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) + 0.5, p.getZ(i)); }
  const shade = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ map: shadeMap(), color: '#0b0a10', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), max + 40);
  shade.name = 'ranks shade'; shade.count = 0; shade.visible = false; shade.frustumCulled = false; shade.renderOrder = -1; scene.add(shade);
  const lay = (i, x, z, h) => {
    const S = sun?.(x, z) || { x: 0, y: 1, z: 0, I: 1 }, l = Math.hypot(S.x, S.z) || 1, dx = -S.x / l, dz = -S.z / l; let L = shadows ? 0.5 : Math.max(0.5, Math.min(2.7, h * l / Math.max(0.05, S.y))); if (room) L = Math.max(0.3, room(x, z, dx, dz, L));
    const y0 = height(x, z), len = L / 0.84, y1 = height(x + dx * L, z + dz * L);   /* it follows the slope it falls on */
    _e.set(-Math.atan2(y1 - y0, L), Math.atan2(dx, dz), 0, 'YXZ'); shade.setMatrixAt(i, _m.compose(_p.set(x - dx * len * 0.16, y0 - (y1 - y0) * 0.16 + 0.014, z - dz * len * 0.16), _q.setFromEuler(_e), _s.set(0.86, 1, len)));
  };
  const R = {
    // another House, out of the figures of one that is there: the same bodies in other colours (they share every corner; only the paint is new).
    // from, to: the letters the keys begin with; paint(r, g, b, x, y): the new colour of a corner, or null to leave it
    dye(from, to, paint) { for (const [k, g] of Object.entries(figs)) { if (!k.startsWith(from) || M[to + k.slice(from.length)]) continue; const h = new THREE.BufferGeometry(); for (const a in g.attributes) if (a !== 'color' && a !== 'idle') h.setAttribute(a, g.attributes[a]); h.setIndex(g.index); h.userData = { ...g.userData }; if (!h.userData.lod?.near.length) delete h.userData.lod; h.boundingSphere = g.boundingSphere;
      const C = g.attributes.color, P = g.attributes.position, c = new Float32Array(C.array); for (let i = 0; i < C.count; i++) { const q = paint(C.getX(i), C.getY(i), C.getZ(i), P.getX(i), P.getY(i)); if (q) c.set(q, i * 3); } h.setAttribute('color', new THREE.BufferAttribute(c, 3)); put(to + k.slice(from.length), h); } },
    figs, shade, get on() { return who.length; }, who: () => who,
    set(people, t = 0) { who = people; t0 = t; last = -1; R.tick(t); },
    clear() { who = []; for (const m of [shade, ...Object.values(M)]) { m.count = 0; m.visible = false; } },
    heed(at, t) { if (at !== mind) { was = mind && { x: mind.x, z: mind.z }; mind = at; since = t; } },   /* who they are listening to, or null: their heads come round to it, some before others */
    jolt(k = 1) { hit = [now, k]; },   /* something in front of them they felt: it goes back through the rows */
    tick(t) {
      now = t;
      if (!who.length) return; const f = Math.floor(t * 12); if (f === last) return; const lie = last === -1 || f % 12 === 0 || who.some(p => p.to); last = f;   /* shadows are laid when they are stood there, while they walk, and once a second */ const T = f / 12, n = {}; let ns = 0;
      for (const p of who) {
        let k = p.k, x = p.x, z = p.z, yaw = p.yaw, y = 0, lean = Math.sin(T * 0.9 + p.ph * 6.3) * 0.012, nod = Math.sin(T * 1.7 + p.ph * 9) * 0.007;
        if (p.to) { const [tx, tz, v, late = 0] = p.to, L = Math.hypot(tx - x, tz - z), d = Math.max(0, T - t0 - late) * v, u = Math.min(1, d / L), dx = (tx - x) / L, dz = (tz - z) / L; x += dx * L * u; z += dz * L * u; if (u > 0 && u < 1) { k = (p.walk || 'tw') + (Math.floor(((d / 1.25) + p.ph) * 4) % 4); yaw = Math.atan2(dx, dz); } }
        { const u = T - hit[0] - p.ph * 0.16; if (u > 0 && u < 0.7) { nod -= 0.075 * hit[1] * Math.exp(-u * 5) * (0.6 + p.ph); lean += 0.04 * hit[1] * Math.exp(-u * 5) * (p.ph - 0.5); } }
        if (p.lift) { const q = Math.max(0, Math.sin(T * p.lift + p.ph * 0.9)); y = q * 0.05; lean *= 2; }
        const m = M[k] || M[p.k]; if (!m) continue;
        // toward whoever is talking: the look along the line that this figure has in it, if it is that way, and the rest of him a little
        let hear = 0; if ((mind || was) && !p.to && !p.lift) { const v = Math.max(0, Math.min(1, (T - since - 0.15 - p.ph * 1.3) / 0.6)), e = v * v * (3 - 2 * v), toward = (o) => { if (!o) return 0; const g = Math.atan2(o.x - x, o.z - z) - yaw, r = Math.atan2(Math.sin(g), Math.cos(g)); return Math.abs(r) > 1.9 ? 0 : Math.max(-0.75, Math.min(0.75, r)); }; hear = toward(was) * (1 - e) + toward(mind) * e; yaw += hear * 0.2; } const i = n[m.name] = (n[m.name] ?? -1) + 1; if (i >= max) continue;
        if (lie && ns < max) lay(ns++, x, z, 1.75 * p.s);
        _e.set(nod, yaw, lean, 'YXZ'); m.setMatrixAt(i, _m.compose(_p.set(x, height(x, z) + y, z), _q.setFromEuler(_e), _s.set(p.s * (p.w || 1), p.s, p.s * (p.w || 1)))); m.setColorAt(i, _c.setScalar(p.shade || 1));
        if (m.idle) { const beat = m.geometry.userData.beat, d = drift(T, p.ph, m.geometry.userData.still); if (beat) d[0] = (1 - d[1]) * (0.5 + 0.5 * Math.sin(T * (p.lift || beat) + p.ph * (p.lift ? 0.9 : 6)) * (p.lift ? 1 : 0.6 + 0.4 * Math.sin(T * 0.7 + p.ph * 9))); if (m.geometry.userData.side && (mind || Math.abs(hear) > 0.02)) { const l = hear * m.geometry.userData.side; d[0] = Math.max(l > 0 ? Math.min(1, l * 1.35) : 0, d[0] * (mind ? 0.15 : 1)); d[1] *= 1 - d[0]; } m.idle.setXY(i, d[0], d[1]); }
      }
      for (const m of Object.values(M)) { m.count = Math.min(max, (n[m.name] ?? -1) + 1); m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; if (m.idle) m.idle.needsUpdate = true; }
      if (!lie) return; for (const q of also?.() || []) if (ns < max + 40) lay(ns++, q.x, q.z, 1.75);
      shade.count = ns; shade.visible = ns > 0; shade.instanceMatrix.needsUpdate = true; shade.material.opacity = Math.min(0.72, 0.34 + (sun?.(who[0].x, who[0].z).I ?? 1) * 0.16);
    },
  };
  return R;
}
