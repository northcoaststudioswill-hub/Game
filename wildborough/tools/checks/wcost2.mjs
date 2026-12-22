const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const { createWorld } = await import(new URL('../../src/world/world.js', import.meta.url).href);
const scene = new THREE.Scene(); const w = createWorld(scene); scene.updateMatrixWorld(true);
const st = w.root.children.find((c) => c.name === 'static');
const tri = (o) => { const g = o.geometry; return (g.index ? g.index.count : g.attributes.position.count) / 3; };
let meshes = 0, tris = 0; st.traverse((o) => { if (o.isMesh) { meshes++; tris += tri(o); } });
console.log('static chunks', st.children.length, 'meshes', meshes, 'tris', Math.round(tris));
// what a phone camera at a few town spots sees, and what the 68 m shadow box covers
const { BUILDINGS } = await import(new URL('../../src/world/layout.js', import.meta.url).href);
const spots = [['plaza', 6, 10], ...BUILDINGS.slice(0, 4).map((b) => [b.id, b.x, b.z + 10])];
const fr = new THREE.Frustum(), m = new THREE.Matrix4(), sph = new THREE.Sphere(), box = new THREE.Box3();
for (const [n, x, z] of spots) {
  const y = w.height(x, z) + 1.5;
  let best = 0, sh = 0;
  for (let yaw = 0; yaw < 6.28; yaw += 0.785) {
    const cam = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 900); cam.position.set(x + Math.sin(yaw) * 9, y + 5, z + Math.cos(yaw) * 9); cam.lookAt(x, y, z); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    fr.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let t = 0;
    st.traverse((o) => { if (!o.isMesh) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (fr.intersectsSphere(sph)) t += tri(o); });
    best = Math.max(best, t);
  }
  box.set(new THREE.Vector3(x - 34, -100, z - 34), new THREE.Vector3(x + 34, 200, z + 34));
  st.traverse((o) => { if (!o.isMesh || !o.castShadow) return; sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (box.intersectsSphere(sph)) sh += tri(o); });
  console.log(n.padEnd(10), 'camera sees up to', Math.round(best), 'shadow pass', Math.round(sh));
}
