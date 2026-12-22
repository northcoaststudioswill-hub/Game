// The rank and file. A House has forty on its roll and the game cannot sculpt forty bodies, so one
// cadet is built and the rest of the line are copies: the same geometry on a skeleton of their own,
// with their own wear (grime, blood, the glow of a wind-up) so each can be hit and read separately.
import * as THREE from 'three';
import { clone as cloneGraph } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeMaterial, wearState } from '../render/materials.js';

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
    const key = o.parent.uuid + '|' + o.material.uuid;
    if (!rigid.has(key)) rigid.set(key, []);
    rigid.get(key).push(o);
  });
  for (const list of rigid.values()) {
    if (list.length < 2) continue;
    const parts = list.map(o => { o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix); return g; });
    // only what every part carries can be merged
    const common = Object.keys(parts[0].attributes).filter(k => parts.every(g => g.attributes[k] && g.attributes[k].itemSize === parts[0].attributes[k].itemSize));
    if (!common.includes('position') || !common.includes('normal')) continue;
    // an attribute the shader reads must not vanish from some of the parts
    if (parts.some(g => Object.keys(g.attributes).some(k => !common.includes(k)))) continue;
    let geo = null;
    try { geo = mergeGeometries(parts, false); } catch { geo = null; }
    if (!geo) continue;
    const m = new THREE.Mesh(geo, list[0].material);
    m.name = (list[0].name || 'part') + '+'; m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow;
    list[0].parent.add(m);
    for (const o of list) { o.parent.remove(o); o.geometry.dispose(); }
  }
  let n = 0, tris = 0;
  c.root.traverse(o => { if (o.isMesh) { n++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
  c.info = { ...c.info, meshes: n, tris: Math.round(tris) };
  c.own = new Set(Object.values(c.mat));
  return c;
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
      if (m.userData.face) { const f = m.userData.face, base = c.expr?.cache.get('base'); n.userData.face = { ...f, uFaceLine: { value: base ? base.line : f.uFaceLine.value }, uFaceMask: { value: base ? base.mask : f.uFaceMask.value } }; }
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
  return {
    rest: c.rest, def: c.def, J: c.J, root, bones, skeleton, meshes, mat, wear, eyes: c.eyes ? c.eyes.map(e => map.get(e)) : null, gear: c.gear,
    sockets, cape: c.cape, ram: null, own: new Set(made.values()), info: { ...c.info, ms: Math.round(performance.now() - t0), copy: true },
  };
}
