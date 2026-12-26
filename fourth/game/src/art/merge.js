// The fixed town as a handful of drawings: every wall, roof and awning goes into one mesh per block, its colour and pattern
// written into the vertices. The level's own meshes stay where they are for collision, they are only not drawn.
import * as THREE from 'three';
const CELL = 56;

export function createMerge(G, material) {
  const root = new THREE.Group();
  root.name = 'merged';
  G.scene.add(root);
  let hidden = [], added = [];
  function clear() {
    for (const c of [...root.children]) { root.remove(c); c.geometry.dispose(); }
    for (const o of hidden) o.visible = true;
    for (const o of added) { o.removeFromParent(); o.geometry.dispose(); }
    hidden = [];
    added = [];
  }
  const p = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  function write(b, P, N, C, k, M, m, u) {
    p.fromBufferAttribute(P, k).applyMatrix4(M);
    n.fromBufferAttribute(N, k).applyMatrix3(nm).normalize();
    b.pos.push(p.x, p.y, p.z);
    b.nor.push(n.x, n.y, n.z);
    b.col.push(m.color.r * (C ? C.getX(k) : 1), m.color.g * (C ? C.getY(k) : 1), m.color.b * (C ? C.getZ(k) : 1));
    b.b.push(u.mB.value.r, u.mB.value.g, u.mB.value.b);
    b.par.push(u.mPar.value.x, u.mPar.value.y, u.mPar.value.z, u.mPar.value.w);
    b.kind.push(u.mKind.value);
  }
  function mesh(b, side, cast) {
    const g = new THREE.BufferGeometry(), put = (name, a, size) => g.setAttribute(name, new THREE.Float32BufferAttribute(a, size));
    put('position', b.pos, 3); put('normal', b.nor, 3); put('color', b.col, 3); put('aB', b.b, 3); put('aPar', b.par, 4); put('aKind', b.kind, 1);
    const o = new THREE.Mesh(g, material('town', { color: '#ffffff', vertexColors: true, side, town: true }));
    o.castShadow = cast;
    o.receiveShadow = true;
    return o;
  }
  function build(level) {
    clear();
    const bins = new Map();
    level.root.updateMatrixWorld(true);
    // things that move: all parts of one toy become one mesh inside its group, so it still moves as it did
    const inv = new THREE.Matrix4(), rel = new THREE.Matrix4();
    for (const grp of level.root.children) {
      if (!grp.isGroup || grp.userData.still === false) continue;
      const parts = grp.children.filter(o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.visible && !o.children.length && o.material?.userData?.u && !o.material.userData.u.mOwn.value && o.material.userData.u.mKind.value !== 6 && !o.material.transparent && o.geometry.attributes.normal);
      if (parts.length < 2) continue;
      const b = { pos: [], nor: [], col: [], b: [], par: [], kind: [] };
      inv.copy(grp.matrixWorld).invert();
      for (const o of parts) {
        const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.index, m = o.material, u = m.userData.u, C = m.vertexColors ? g.attributes.color : null;
        rel.multiplyMatrices(inv, o.matrixWorld);
        nm.getNormalMatrix(rel);
        for (let i = 0, count = I ? I.count : P.count; i < count; i++) write(b, P, N, C, I ? I.getX(i) : i, rel, m, u);
        o.visible = false;
        hidden.push(o);
      }
      const o = mesh(b, THREE.DoubleSide, parts.some(q => q.castShadow));
      o.name = 'toy';
      grp.add(o);
      added.push(o);
    }
    for (const o of level.root.children) {
      const u = o.material?.userData?.u;
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || !u || u.mOwn.value || u.mKind.value === 6 || o.matrixAutoUpdate || o.material.transparent || o.userData.still === false) continue;
      const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, C = o.material.vertexColors ? g.attributes.color : null, I = g.index, count = I ? I.count : P.count, m = o.material;
      if (!N) continue;
      nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < count; i += 3) {
        const v = [0, 1, 2].map(k => I ? I.getX(i + k) : i + k);
        let cx = 0, cz = 0;
        for (const k of v) { p.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld); cx += p.x / 3; cz += p.z / 3; }
        const key = Math.floor(cx / CELL + .5) + ',' + Math.floor(cz / CELL + .5) + (m.side === THREE.DoubleSide ? 'd' : 'f') + (o.castShadow ? 's' : '');
        let b = bins.get(key);
        if (!b) bins.set(key, b = { side: m.side, cast: o.castShadow, pos: [], nor: [], col: [], b: [], par: [], kind: [] });
        for (const k of v) {
          write(b, P, N, C, k, o.matrixWorld, m, u);
        }
      }
      o.visible = false;
      hidden.push(o);
    }
    for (const b of bins.values()) {
      const o = mesh(b, b.side, b.cast);
      o.name = 'block';
      o.matrixAutoUpdate = false;
      root.add(o);
    }
  }
  return { root, build, clear };
}
