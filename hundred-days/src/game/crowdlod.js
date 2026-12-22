/**
 * Cheaper drawing for characters, set up once behind the loading screen:
 *   - every mesh gets a bounding sphere, so people behind the camera or outside the shadow area are culled
 *   - shadows come from merged, simplified copies on BODY_SHADOW (one or two draws per person,
 *     not one per part), skinned by the same skeleton and pushed out by the same garment uniforms
 *   - crowd bodies get lighter versions of their mesh for the distances where the difference is
 *     about a pixel
 * Simplifying is vertex clustering: vertices of one bone that share a small cell collapse into one,
 * so parts never merge across joints and the animation is unchanged.
 */
import * as THREE from 'three';
import { BODY_SHADOW } from './world.js';
import { lighten } from './lighten.js';

const MID = 10.5, FAR = 19, SLACK = 1.2; // metres from the camera
const BOUNDS = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 2); // roomy enough for someone lying down
const shadowMat = { one: new THREE.MeshBasicMaterial(), two: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }) };
// their own depth material: three's shared one is also used by things without bones, and changing over rebuilt its key 25 times a frame
const skinDepth = new THREE.MeshDepthMaterial({ colorWrite: false });
const NO_PUSH = 65535;

/** Merge skinned geometries, collapsing vertices closer than `cell`. look: keep normals and colours. */
export function simplify(geos, cell0, { look = false, push = false, fine = null } = {}) {
  const N = geos.reduce((n, g) => n + g.attributes.position.count, 0), T = geos.reduce((n, g) => n + (g.index ? g.index.count : g.attributes.position.count), 0);
  const size = 1 << Math.ceil(Math.log2(N + 1) + 1), head = new Int32Array(size).fill(-1), next = new Int32Array(N), key = new Int32Array(N * 5), src = new Int32Array(N), of = new Uint8Array(N), map = new Int32Array(N), R = Math.round;
  let count = 0;
  const index = new Uint32Array(T); let ni = 0;
  geos.forEach((g, gi) => {
    const A = g.attributes, P = A.position.array, S = A.skinIndex.array, L = A.normal, C = A.color, M = push ? A.pushMask : null, n = A.position.count;
    for (let i = 0; i < n; i++) {
      const bone = S[i * 4], cell = cell0 * (fine?.[bone] || 1); // faces keep their eyes, brows and mouths
      const x = R(P[i * 3] / cell), y = R(P[i * 3 + 1] / cell), z = R(P[i * 3 + 2] / cell);
      const f = look ? ((R(L.getX(i)) + 1) * 9 + (R(L.getY(i)) + 1) * 3 + R(L.getZ(i)) + 1) * 4096 + R(C.getX(i) * 4) * 256 + R(C.getY(i) * 4) * 16 + R(C.getZ(i) * 4) : M ? M.getX(i) : 0;
      let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(f, 40503) ^ Math.imul(bone, 6291469); h = (h ^ (h >>> 13)) & (size - 1);
      let v = head[h]; while (v >= 0 && !(key[v * 5] === x && key[v * 5 + 1] === y && key[v * 5 + 2] === z && key[v * 5 + 3] === f && key[v * 5 + 4] === bone)) v = next[v];
      if (v < 0) { v = count++; key[v * 5] = x; key[v * 5 + 1] = y; key[v * 5 + 2] = z; key[v * 5 + 3] = f; key[v * 5 + 4] = bone; next[v] = head[h]; head[h] = v; src[v] = i; of[v] = gi; }
      map[i] = v;
    }
    const ix = g.index?.array, m = ix ? ix.length : n;
    for (let t = 0; t < m; t += 3) { const a = map[ix ? ix[t] : t], b = map[ix ? ix[t + 1] : t + 1], c = map[ix ? ix[t + 2] : t + 2]; if (a !== b && b !== c && a !== c) { index[ni++] = a; index[ni++] = b; index[ni++] = c; } }
  });
  const k = ni;
  const geo = new THREE.BufferGeometry(), names = [['position', 3], ['skinIndex', 4], ['skinWeight', 4], ...(look ? [['normal', 3], ['color', 3], ['matp', 4]] : []), ...(push ? [['pushMask', 1], ['pushRest', 4]] : [])];
  for (const [name, w] of names) {
    const out = name === 'skinIndex' ? new Uint16Array(count * w) : new Float32Array(count * w);
    for (let v = 0; v < count; v++) { const a = geos[of[v]].attributes[name], i = src[v]; if (!a) { if (name === 'pushMask') out[v] = NO_PUSH; else out.fill(-1, v * w, v * w + w); } else for (let c = 0; c < w; c++) out[v * w + c] = a.array[i * a.itemSize + c]; }
    geo.setAttribute(name, new THREE.BufferAttribute(out, w));
  }
  geo.setIndex(new THREE.BufferAttribute(count < 65536 ? Uint16Array.from(index.subarray(0, k)) : index.slice(0, k), 1));
  return slim(geo);
}

/**
 * Pack a finished character mesh: the same picture from a little over half the memory and vertex traffic. Everything
 * that reads the numbers back goes through getX and friends, which unpack them.
 */
function slim(geo) {
  const A = geo.attributes, U8 = (a, k) => { const n = a.count, o = new Uint8Array(n * k); for (let i = 0; i < n; i++) for (let c = 0; c < a.itemSize; c++) o[i * k + c] = a.array[i * a.itemSize + c]; return new THREE.BufferAttribute(o, k); };
  const pack4 = (a, T, m) => { const n = a.count, w = a.itemSize, q = a.array, o = new T(n * 4); if (w === 4) for (let i = 0; i < n * 4; i++) o[i] = q[i] * m + 0.5; else for (let i = 0; i < n; i++) for (let c = 0; c < w; c++) o[i * 4 + c] = Math.round(q[i * w + c] * m); return new THREE.BufferAttribute(o, 4, true); };
  const conv = THREE.DataUtils.toHalfFloat, half = (a) => { const q = a.array, w = a.itemSize, o = new Uint16Array(q.length); for (let c = 0; c < w; c++) { let was = NaN, to = 0; for (let i = c; i < o.length; i += w) { const v = q[i]; if (v !== was) { was = v; to = conv(v); } o[i] = to; } } return new THREE.Float16BufferAttribute(o, w); };
  const isF = (a) => a && a.array instanceof Float32Array;
  if (isF(A.normal)) geo.setAttribute('normal', pack4(A.normal, Int16Array, 32767));
  if (isF(A.skinWeight)) geo.setAttribute('skinWeight', pack4(A.skinWeight, Uint16Array, 65535));
  if (A.skinIndex && !(A.skinIndex.array instanceof Uint8Array)) geo.setAttribute('skinIndex', U8(A.skinIndex, 4));
  for (const k of ['matp', 'pat', 'pushRest']) if (isF(A[k])) geo.setAttribute(k, half(A[k]));
  return geo;
}

/**
 * Near bodies carry three triangle lists: the full one for a close conversation, one for walking past, one for
 * across the way (lighten.js makes the lighter two in the background; until then the full list serves).
 */
const ERRORS = [0.0006, 0.0018];
function nearLevels(char) {
  const fine = char.rig.list.map((b) => (/^(jaw|lid|brow|eye)/.test(b.name) ? 1.8 : b.name === 'head' ? 1.4 : 1));
  char.thinAt = 0; char.thin = [];
  for (const m of char.meshes) if (m.geometry.index?.count > 900) lighten(m.geometry, ERRORS, fine, (lists) => {
    const t = { g: m.geometry, idx: [m.geometry.index, ...lists.map((a) => new THREE.BufferAttribute(a, 1))] };
    char.thin.push(t); if (char.thinAt) t.g.setIndex(t.idx[char.thinAt]);
  });
}
/** px: metres one screen pixel covers at one metre. The error allowed is always under half a pixel. */
function setThin(char, d, px) {
  if (!char.thin) return;
  const q = d * px, now = char.thinAt, l = q > (now >= 2 ? 0.0037 : 0.0041) ? 2 : q > (now >= 1 ? 0.0015 : 0.0018) ? 1 : 0;
  if (l === now) return;
  char.thinAt = l; for (const t of char.thin) t.g.setIndex(t.idx[l]);
}

function addShadow(char, geo, mat, depth) {
  const m = new THREE.SkinnedMesh(geo, mat);
  m.name = 'shadow'; m.castShadow = true; m.boundingSphere = BOUNDS;
  m.customDepthMaterial = depth || skinDepth;
  m.layers.set(BODY_SHADOW);
  m.bind(char.rig.skeleton, new THREE.Matrix4());
  char.group.add(m);
}

/** One character (hero or crowd build). Returns the crowd mesh's lighter geometries. */
function setup(char) {
  char.group.userData.managed = true; // its matrices are refreshed by pose() and move(), not by the renderer
  for (const m of char.meshes) { m.boundingSphere = BOUNDS; m.frustumCulled = true; }
  let levels = null;
  if (char.lod) {
    const m = char.meshes[0];
    const fine = char.rig.list.map((b) => (/^(jaw|lid|brow)/.test(b.name) ? 0.1 : b.name === 'head' ? 0.4 : 1));
    levels = [m.geometry, simplify([m.geometry], 0.02, { look: true, fine }), simplify([m.geometry], 0.034, { look: true, fine })];
    for (const g of levels) g.boundingSphere = BOUNDS;
    addShadow(char, levels[2], shadowMat.one);
  } else {
    const cast = char.meshes.filter((m) => m.castShadow);
    const cloth = cast.filter((m) => m.customDepthMaterial), body = cast.filter((m) => !m.customDepthMaterial);
    if (body.length) addShadow(char, simplify(body.map((m) => m.geometry), 0.01), shadowMat.one);
    if (cloth.length) addShadow(char, simplify(cloth.map((m) => m.geometry), 0.012, { push: true }), shadowMat.two, cloth[0].customDepthMaterial);
  }
  for (const m of char.meshes) m.castShadow = false;
  if (!char.lod) { nearLevels(char); for (const m of char.meshes) slim(m.geometry); } else slim(char.meshes[0].geometry);
  return levels;
}

/** Prepare a Body (both builds). */
export function prepareBody(body) {
  for (const b of [body.far, body.near]) if (b) { const levels = setup(b.char); if (levels) body.levels = levels; }
  body.level = 0;
}

/** Send a body's vertices, morphs and face to the graphics card before it is needed: one frame drawn far underground. */
export function upload(char) {
  const g = char.group, was = g.visible, y = g.position.y; g.visible = true; g.position.y = -60; g.updateMatrixWorld(true); for (const m of char.meshes) m.frustumCulled = false;
  return () => { g.visible = was; g.position.y = y; g.updateMatrixWorld(true); for (const m of char.meshes) m.frustumCulled = true; };
}

/** Pick the crowd mesh for a camera distance, with some slack so it doesn't flicker at the border. */
export function setLevel(body, d, px = 0.00086) {
  if (body.near && body.cur === body.near) setThin(body.near.char, d, px);
  if (!body.levels) return;
  const slack = (l) => (body.level >= l ? -SLACK : 0);
  const l = d > FAR + slack(2) ? 2 : d > MID + slack(1) ? 1 : 0;
  if (l !== body.level) { body.level = l; body.far.char.meshes[0].geometry = body.levels[l]; }
}

const mark = (b) => { b._x = b.pos.x; b._y = b.pos.y; b._z = b.pos.z; b._r = b.yaw; b._c = b.cur; };

/** Animate. The animator refreshes the whole bone tree; only a newly held prop needs another pass. */
export function pose(b, dt) {
  const h = b.cur.props.held, L = h.L, R = h.R, B = h.B;
  b.update(dt); mark(b);
  if (h.L !== L || h.R !== R || h.B !== B || h.B?.userData.wheel) b.char.group.updateMatrixWorld(true);
}

/** Between animation steps: carry the body along, and do nothing at all when it stands still. */
export function move(b) {
  if (b._x === b.pos.x && b._z === b.pos.z && b._y === b.pos.y && b._r === b.yaw && b._c === b.cur) return;
  b.sync(); b.char.group.updateMatrixWorld(true); mark(b);
}

/** Refresh everything else in the scene (hidden characters would otherwise cost thousands of matrices a frame). */
export function updateScene(scene) {
  for (const o of scene.children) if (!o.userData.managed && o.visible) o.updateMatrixWorld();
}

/**
 * Draw order for solid things: nearest first whatever they are made of, so what stands behind is never shaded.
 * (three.js groups by material instead; with a handful of materials the changes cost less than the overdraw.) City
 * chunks all sit at the origin, so they are measured to their box, once a frame.
 */
const from = new THREE.Vector3(), at = new THREE.Vector3();
const near = (o) => { const b = o.geometry.boundingBox, e = o.matrixWorld.elements; return b && !o.isSkinnedMesh && e[0] === 1 && e[5] === 1 ? b.distanceToPoint(at.set(from.x - e[12], from.y - e[13], from.z - e[14])) : Math.hypot(e[12] - from.x, e[13] - from.y, e[14] - from.z); };
let stamp = 0; const seen = new WeakMap();
/** Call before each frame is drawn. */
export function sortFrom(camera) { from.copy(camera.position); stamp++; }
const depthOf = (i) => { let e = seen.get(i.object); if (!e) seen.set(i.object, (e = { s: -1, d: 0 })); if (e.s !== stamp) { e.s = stamp; e.d = near(i.object); } return e.d; };
export const nearFirst = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || depthOf(a) - depthOf(b) || a.material.id - b.material.id || a.id - b.id;
