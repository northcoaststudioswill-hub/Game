/**
 * Cheaper drawing for characters, set up once behind the loading screen:
 *   - every mesh gets a bounding sphere, so people behind the camera or outside the shadow area are culled
 *   - shadows come from merged, simplified copies on SHADOW_LAYER (one or two draws per person,
 *     not one per part), skinned by the same skeleton and pushed out by the same garment uniforms
 *   - crowd bodies get lighter versions of their mesh for the distances where the difference is
 *     about a pixel
 * Simplifying is vertex clustering: vertices of one bone that share a small cell collapse into one,
 * so parts never merge across joints and the animation is unchanged.
 */
import * as THREE from 'three';
import { SHADOW_LAYER } from './world.js';
import { lighten } from './lighten.js';

const MID = 10.5, FAR = 19, SLACK = 1.2; // metres from the camera
const BOUNDS = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 2); // roomy enough for someone lying down
const shadowMat = { one: new THREE.MeshBasicMaterial(), two: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }) };
// their own depth material: three's shared one is also used by things without bones, and changing over rebuilt its key 25 times a frame
const skinDepth = new THREE.MeshDepthMaterial({ colorWrite: false });
const NO_PUSH = 65535;

/** Merge skinned geometries, collapsing vertices closer than `cell`. look: keep normals and colours. */
function simplify(geos, cell0, { look = false, push = false, fine = null } = {}) {
  const names = ['position', 'skinIndex', 'skinWeight', ...(look ? ['normal', 'color', 'matp'] : []), ...(push ? ['pushMask', 'pushRest'] : [])];
  const out = Object.fromEntries(names.map((k) => [k, []])), index = [];
  let count = 0;
  for (const g of geos) {
    const A = g.attributes, P = A.position, n = P.count, map = new Int32Array(n), cells = new Map();
    for (let i = 0; i < n; i++) {
      const bone = A.skinIndex.getX(i), cell = cell0 * (fine?.[bone] || 1); // faces keep their eyes, brows and mouths
      let key = `${bone},${Math.round(P.getX(i) / cell)},${Math.round(P.getY(i) / cell)},${Math.round(P.getZ(i) / cell)}`;
      if (look) key += `,${Math.round(A.normal.getX(i))}${Math.round(A.normal.getY(i))}${Math.round(A.normal.getZ(i))},${Math.round(A.color.getX(i) * 4)}${Math.round(A.color.getY(i) * 4)}${Math.round(A.color.getZ(i) * 4)}`;
      if (push) key += `,${A.pushMask ? A.pushMask.getX(i) : 0}`;
      let v = cells.get(key);
      if (v === undefined) {
        v = count++; cells.set(key, v);
        for (const k of names) {
          const a = A[k];
          if (!a) { if (k === 'pushMask') out[k].push(NO_PUSH); else out[k].push(-1, -1, -1, -1); continue; }
          for (let c = 0; c < a.itemSize; c++) out[k].push(a.getComponent(i, c));
        }
      }
      map[i] = v;
    }
    const idx = g.index, m = idx ? idx.count : n, seen = new Set();
    for (let t = 0; t < m; t += 3) {
      const a = map[idx ? idx.getX(t) : t], b = map[idx ? idx.getX(t + 1) : t + 1], c = map[idx ? idx.getX(t + 2) : t + 2];
      if (a === b || b === c || a === c) continue;
      const lo = Math.min(a, b, c), k = lo === a ? `${a},${b},${c}` : lo === b ? `${b},${c},${a}` : `${c},${a},${b}`;
      if (seen.has(k)) continue;
      seen.add(k); index.push(a, b, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  for (const k of names) {
    const size = { skinIndex: 4, skinWeight: 4, matp: 4, pushMask: 1, pushRest: 4 }[k] || 3;
    geo.setAttribute(k, new THREE.BufferAttribute(k === 'skinIndex' ? new Uint16Array(out[k]) : new Float32Array(out[k]), size));
  }
  geo.setIndex(index);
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
  m.layers.set(SHADOW_LAYER);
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
  if (!char.lod) nearLevels(char);
  return levels;
}

/** Prepare a Body (both builds). */
export function prepareBody(body) {
  for (const b of [body.far, body.near]) if (b) { const levels = setup(b.char); if (levels) body.levels = levels; }
  body.level = 0;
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
  const h = b.cur.props.held, L = h.L, R = h.R;
  b.update(dt); mark(b);
  if (h.L !== L || h.R !== R) b.char.group.updateMatrixWorld(true);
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
const from = new THREE.Vector3();
const near = (o) => { const b = o.geometry.boundingBox, e = o.matrixWorld.elements; return b && !o.isSkinnedMesh && e[12] === 0 && e[14] === 0 ? b.distanceToPoint(from) : Math.hypot(e[12] - from.x, e[13] - from.y, e[14] - from.z); };
let stamp = 0; const seen = new WeakMap();
/** Call before each frame is drawn. */
export function sortFrom(camera) { from.copy(camera.position); stamp++; }
const depthOf = (i) => { let e = seen.get(i.object); if (!e) seen.set(i.object, (e = { s: -1, d: 0 })); if (e.s !== stamp) { e.s = stamp; e.d = near(i.object); } return e.d; };
export const nearFirst = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || depthOf(a) - depthOf(b) || a.material.id - b.material.id || a.id - b.id;
