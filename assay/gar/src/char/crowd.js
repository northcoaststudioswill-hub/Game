// The rank and file. A House has forty on its roll and the game cannot sculpt forty bodies, so one
// cadet is built and the rest of the line are copies: the same geometry on a skeleton of their own,
// with their own wear (grime, blood, the glow of a wind-up) so each can be hit and read separately.
import * as THREE from 'three';
import { clone as cloneGraph } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeMaterial, wearState } from '../render/materials.js';
import { light } from './lod.js';

const sig = (g) => Object.keys(g.attributes).sort().map(k => k + g.attributes[k].itemSize).join(',');

// Fewer draw calls for a body that will be on screen ten times over: skinned pieces that share a
// material become one mesh, and so do the rigid parts that hang from the same bone.
export function lighten(c) {
  const sk = c.skeleton, groups = new Map();
  for (const m of c.meshes) {
    if (Array.isArray(m.material) || m.name === 'head' || !m.geometry.index) continue;
    const key = m.material.uuid + '|' + sig(m.geometry);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    let geo = null;
    try { geo = mergeGeometries(list.map(m => m.geometry), false); } catch { geo = null; }
    if (!geo) continue;
    const m = new THREE.SkinnedMesh(geo, list[0].material);
    m.name = list[0].name + '+'; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    c.root.add(m); m.bind(sk, new THREE.Matrix4());
    for (const o of list) { c.root.remove(o); o.geometry.dispose(); c.meshes.splice(c.meshes.indexOf(o), 1); }
    c.meshes.push(m);
  }
  // rigid parts: the pieces of a hilt, the locks of a head of hair
  const rigid = new Map();
  c.root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material) || o.children.length || !o.parent || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const bit = o.geometry.boundingSphere.radius < 0.055;   /* too small to throw a shadow of its own (lod.js): gathered with its like */
    const key = o.parent.uuid + '|' + o.material.uuid + '|' + bit;
    if (!rigid.has(key)) rigid.set(key, []);
    rigid.get(key).push(o);
  });
  for (const list of rigid.values()) {
    if (list.length < 2) continue;
    const parts = list.map(o => { o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix); return g; });
    // a piece with no uv is given none to speak of: noughts, which is what the shader was reading for it anyway. (For want of it on the
    // blade itself nothing on a sword was ever gathered: thirteen pieces to each, a hundred to a battle)
    if (parts.some(g => g.attributes.uv)) for (const g of parts) if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    // only what every part carries can be merged
    const common = Object.keys(parts[0].attributes).filter(k => parts.every(g => g.attributes[k] && g.attributes[k].itemSize === parts[0].attributes[k].itemSize));
    if (!common.includes('position') || !common.includes('normal')) continue;
    // an attribute the shader reads must not vanish from some of the parts
    if (parts.some(g => Object.keys(g.attributes).some(k => !common.includes(k)))) continue;
    let geo = null;
    try { geo = mergeGeometries(parts, false); } catch { geo = null; }
    if (!geo) continue;
    const m = new THREE.Mesh(geo, list[0].material);
    m.name = (list[0].name || 'part') + '+'; m.castShadow = list[0].castShadow && list[0].geometry.boundingSphere.radius >= 0.055; m.receiveShadow = list[0].receiveShadow;
    list[0].parent.add(m);
    for (const o of list) { o.parent.remove(o); o.geometry.dispose(); }
  }
  let n = 0, tris = 0;
  c.root.traverse(o => { if (o.isMesh) { n++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
  c.info = { ...c.info, meshes: n, tris: Math.round(tris) };
  c.own = new Set(Object.values(c.mat));
  return light(c);
}

// The same for somebody with a name, who is seen close and dressed by the scenes. Nothing about the look changes, only how many
// times the phone is asked: a hundred and twenty pieces became some thirty, and each is asked for again by every shadow. Left as
// they are: what a scene swaps, hides or moves (hands, a crown, the head, the blade as a whole, the ram's piston, wheel and needle).
export function join(c) {
  const flipped = (g) => { const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } };
  const merge = (list) => { try { return mergeGeometries(list, false); } catch { return null; } };
  const by = (map, key, m) => { if (!map.has(key)) map.set(key, []); map.get(key).push(m); };
  const fixed = /^(hand|crown|head|eye)/, plain = THREE.Object3D.prototype.onBeforeRender;
  const skins = new Map();
  for (const m of c.meshes) if (m.isSkinnedMesh && !Array.isArray(m.material) && !fixed.test(m.name) && m.geometry.index && m.visible && m.parent === c.root && m.onBeforeRender === plain && !m.children.length) by(skins, m.material.uuid + '|' + sig(m.geometry), m);
  for (const list of skins.values()) {
    if (list.length < 2) continue; const geo = merge(list.map(m => m.geometry)); if (!geo) continue;
    const m = new THREE.SkinnedMesh(geo, list[0].material); m.name = list[0].name + '+'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    c.root.add(m); m.bind(c.skeleton, new THREE.Matrix4());
    for (const o of list) { c.root.remove(o); o.geometry.dispose(); } c.meshes = c.meshes.filter(o => !list.includes(o)); c.meshes.push(m);
  }
  // what something else holds on to stays where it hangs, and is what the pieces under it are gathered on
  const held = new Set(c.skeleton.bones); held.add(c.root);
  const hold = (o, d) => { if (!o || typeof o !== 'object') return; if (o.isObject3D) held.add(o); else if (d && !ArrayBuffer.isView(o)) for (const v of Object.values(o)) hold(v, d - 1); };
  hold(c.sockets, 2); hold(c.ram, 1); hold(c.eyes, 1);
  const rigid = new Map();
  (function walk(o) { for (const m of o.children) { if (!m.visible) continue; if (m.isMesh && !m.isSkinnedMesh && !held.has(m) && !m.children.length && !Array.isArray(m.material) && !fixed.test(m.name) && m.onBeforeRender === plain && m.geometry.index) {
    let a = m.parent; while (!held.has(a)) a = a.parent; by(rigid, [a.uuid, m.material.uuid, sig(m.geometry), m.castShadow].join('|'), [m, a]); } else walk(m); } })(c.root);
  for (const list of rigid.values()) {
    if (list.length < 2) continue; const [m0, at] = list[0];
    const geo = merge(list.map(([m]) => { const M = new THREE.Matrix4(); for (let o = m; o !== at; o = o.parent) { o.updateMatrix(); M.premultiply(o.matrix); } const g = m.geometry.clone().applyMatrix4(M); if (M.determinant() < 0) flipped(g); return g; })); if (!geo) continue;
    const m = new THREE.Mesh(geo, m0.material); m.name = (m0.name || 'part') + '+'; m.castShadow = m0.castShadow; m.receiveShadow = m0.receiveShadow; at.add(m);
    for (const [o] of list) { o.parent.remove(o); o.geometry.dispose(); }
  }
  return light(c);
}

// Another man of the same build. Shares every geometry with `c`; owns its bones, materials and wear.
export function cloneCharacter(c) {
  const t0 = performance.now();
  const root = cloneGraph(c.root);
  const map = new Map();
  (function walk(a, b) { map.set(a, b); for (let i = 0; i < a.children.length; i++) walk(a.children[i], b.children[i]); })(c.root, root);
  // wear of his own, starting from the template's
  const wear = wearState();
  for (const k in c.wear) {
    const v = c.wear[k].value, w = wear[k]; if (!w) continue;
    if (Array.isArray(v)) w.value = v.map(x => (x && x.clone ? x.clone() : x));
    else if (v && v.clone) w.value = v.clone();
    else w.value = v;
  }
  const made = new Map();
  const remake = (m) => {
    if (!m.userData || !m.userData.kind) return m;
    let n = made.get(m);
    if (!n) {
      n = makeMaterial(m.userData.kind, m.userData.opts, wear);
      // the face: his own drawn face (a copy wears the template's resting face, and keeps it when the template's changes)
      if (m.userData.face) { const f = m.userData.face, base = c.expr?.cache.get('base'); n.userData.face = { ...f, uFaceLine: { value: base ? base.line : f.uFaceLine.value }, uFaceMask: { value: base ? base.mask : f.uFaceMask.value }, uHlC: { value: f.uHlC.value.clone() }, uHlR: { value: f.uHlR.value.clone() } }; }
      if (m.userData.jaw) { n.userData.jaw = { ...m.userData.jaw, uJaw: { value: 0 } }; if (n.userData.face) n.userData.face.uJaw = n.userData.jaw.uJaw; }
      n.color.copy(m.color); n.side = m.side; n.transparent = m.transparent; n.opacity = m.opacity; n.depthWrite = m.depthWrite; n.envMapIntensity = m.envMapIntensity;
      if (m.emissive) { n.emissive.copy(m.emissive); n.emissiveIntensity = m.emissiveIntensity; }
      made.set(m, n);
    }
    return n;
  };
  // one skeleton for the whole body
  const bones = Object.fromEntries(Object.entries(c.bones).map(([k, b]) => [k, map.get(b)]));
  const skeleton = new THREE.Skeleton(c.skeleton.bones.map(b => map.get(b)), c.skeleton.boneInverses.map(m => m.clone()));
  // a copy of someone mid-move stands back at rest: his rig is measured from it, and a half turn copied as a quaternion comes
  // back with x and z turned over, which put the copy head down under the floor
  root.position.set(0, 0, 0); root.rotation.set(0, 0, 0);
  for (const [n, p, q] of c.rest || []) { bones[n].position.copy(p); bones[n].quaternion.copy(q); }
  const meshes = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    o.material = Array.isArray(o.material) ? o.material.map(remake) : remake(o.material);
    if (o.isSkinnedMesh) { o.bind(skeleton, o.bindMatrix); o.frustumCulled = false; meshes.push(o); }
  });
  const sockets = {};
  for (const [k, s] of Object.entries(c.sockets)) sockets[k] = s.isObject3D ? map.get(s) : { ...s, group: map.get(s.group), tip: map.get(s.tip), base: map.get(s.base) };
  const mat = Object.fromEntries(Object.entries(c.mat).map(([k, m]) => [k, made.get(m) || m]));
  return light({
    rest: c.rest, def: c.def, J: c.J, root, bones, skeleton, meshes, mat, wear, eyes: c.eyes ? c.eyes.map(e => map.get(e)) : null, gear: c.gear,
    sockets, cape: c.cape, ram: null, own: new Set(made.values()), info: { ...c.info, ms: Math.round(performance.now() - t0), copy: true },
  });
}

// His own head on a body they share (OURS): the hair of another of them (`from`, a body made as this one was), and the skull a little
// longer or broader than the next man's. The geometry is the one already there, so it costs nothing to draw or to keep
export function headOf(c, from, wide = 1, tall = 1) {
  const head = c.bones.head, src = from && from.bones.head, top = (h) => h.children.filter(o => { let y = false; o.traverse(m => { if (m.isMesh && /^hair/.test(m.name)) y = true; }); return y; });
  if (src && from !== c && from.def.hair.style && !c.def.hair.band && !from.def.hair.band) {
    const mine = top(head), theirs = top(src), M = c.mat.hairM || c.mat.hairS, size = (d) => d.height * (d.build?.head ?? 1);
    if (mine.length && theirs.length && M) {
      for (const o of mine) head.remove(o);
      for (const o of theirs) { const g = o.clone(true); g.traverse(m => { if (m.isMesh) m.material = M; }); g.scale.multiplyScalar(size(c.def) / size(from.def)); head.add(g); }
      const a = c.mat.face?.userData.face, b = from.mat.face?.userData.face; if (a && b) a.uHlR.value.copy(b.uHlR.value);
    }
  }
  head.scale.set(wide, tall, 1 + (wide - 1) * 0.5);
}
