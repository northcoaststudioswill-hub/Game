const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const fs = await import('node:fs'); const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { createWorld } = await import(W + '/world/world.js'); const { BUILDINGS } = await import(W + '/world/layout.js');
const scene = new THREE.Scene(); const w = createWorld(scene);
const WD = 480, HT = 270;
const person = (color) => { const gr = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.0, 4, 10), m); b.position.y = 0.85; gr.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshStandardMaterial({ color: '#E8C09A' })); h.position.y = 1.62; gr.add(h); return gr; };
const L = new THREE.Vector3(0.35, 0.85, 0.4).normalize();
function draw(root, cam) {
  const color = new Uint8Array(WD * HT * 3), depth = new Float32Array(WD * HT).fill(Infinity);
  for (let i = 0; i < WD * HT; i++) { color[i * 3] = 24; color[i * 3 + 1] = 28; color[i * 3 + 2] = 44; }
  cam.updateMatrixWorld(); const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  root.updateMatrixWorld(true);
  const v = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()], wv = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const visible = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  root.traverse((o) => {
    if (!o.isMesh || !visible(o)) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material; if (!mat || (mat.transparent && mat.opacity < 0.35)) return;
    const base = (mat.color || new THREE.Color('#ccc')).clone().convertLinearToSRGB(), em = mat.emissive ? mat.emissive.clone().convertLinearToSRGB().multiplyScalar(Math.min(1, mat.emissiveIntensity || 0)) : null;
    const geo = o.geometry, pos = geo.attributes.position, idx = geo.index, cnt = idx ? idx.count : pos.count;
    const inst = o.isInstancedMesh ? o.count : 1, im = new THREE.Matrix4(), mw = new THREE.Matrix4();
    for (let k = 0; k < inst; k++) {
      if (o.isInstancedMesh) { o.getMatrixAt(k, im); mw.multiplyMatrices(o.matrixWorld, im); } else mw.copy(o.matrixWorld);
      for (let t = 0; t < cnt; t += 3) {
        let behind = false;
        for (let j = 0; j < 3; j++) { const vi = idx ? idx.getX(t + j) : t + j; wv[j].fromBufferAttribute(pos, vi).applyMatrix4(mw); v[j].set(wv[j].x, wv[j].y, wv[j].z, 1).applyMatrix4(vp); if (v[j].w < 0.05) behind = true; }
        if (behind) continue;
        e1.subVectors(wv[1], wv[0]); e2.subVectors(wv[2], wv[0]); n.crossVectors(e1, e2); const nl = n.length(); if (nl < 1e-9) continue; n.divideScalar(nl);
        const toCam = new THREE.Vector3().subVectors(cam.position, wv[0]); if (n.dot(toCam) < 0) n.negate();
        const sh = 0.5 + 0.5 * Math.max(0, n.dot(L)) + 0.08 * n.y;
        let r = base.r * sh, gg = base.g * sh, b = base.b * sh; if (em) { r += em.r; gg += em.g; b += em.b; }
        const cr = Math.min(255, r * 255), cg = Math.min(255, gg * 255), cb = Math.min(255, b * 255);
        const sx = v.map((p) => (p.x / p.w * 0.5 + 0.5) * WD), sy = v.map((p) => (1 - (p.y / p.w * 0.5 + 0.5)) * HT), sz = v.map((p) => p.z / p.w);
        const minx = Math.max(0, Math.floor(Math.min(...sx))), maxx = Math.min(WD - 1, Math.ceil(Math.max(...sx))), miny = Math.max(0, Math.floor(Math.min(...sy))), maxy = Math.min(HT - 1, Math.ceil(Math.max(...sy)));
        if (minx > maxx || miny > maxy) continue;
        const area = (sx[1] - sx[0]) * (sy[2] - sy[0]) - (sx[2] - sx[0]) * (sy[1] - sy[0]); if (Math.abs(area) < 1e-6) continue;
        for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((sx[1] - px) * (sy[2] - py) - (sx[2] - px) * (sy[1] - py)) / area, w1 = ((sx[2] - px) * (sy[0] - py) - (sx[0] - px) * (sy[2] - py)) / area, w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = w0 * sz[0] + w1 * sz[1] + w2 * sz[2], i = y * WD + x; if (z < -1 || z > 1 || z >= depth[i]) continue;
          depth[i] = z; color[i * 3] = cr; color[i * 3 + 1] = cg; color[i * 3 + 2] = cb;
        }
      }
    }
  });
  return color;
}

// sky-ish background: patch draw's clear colour after the fact is hard, so leave it dark
const pts = []; const OUT = '/home/user/wbshots'; fs.mkdirSync(OUT, { recursive: true });
const want = process.argv[2] ? process.argv[2].split(',') : BUILDINGS.map((b) => b.id);
const pA = person('#E07A4F'), pB = person('#4F8FE0'); scene.add(pA, pB);
for (const id of want) {
  const b = w.buildings[id]; if (!b) continue;
  const f = b.doorFace, tx = b.door.x + Math.sin(f) * 4, tz = b.door.z + Math.cos(f) * 4, ty = w.height(tx, tz);
  w.vegCull.update([{ x: tx, z: tz }]); w.cullStatic([{ x: tx, z: tz }], 420);
  pA.position.set(tx, ty, tz); pB.position.set(tx + 0.9, w.height(tx + 0.9, tz), tz + 0.3);
  const cam = new THREE.PerspectiveCamera(55, WD / HT, 0.1, 400), dist = 10, pitch = 0.42, yaw = f;
  cam.position.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist, ty + 1.5 + Math.sin(pitch) * dist, tz + Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(b.door.x, ty + 2.2, b.door.z);
  fs.writeFileSync(`${OUT}/out_${id}.rgb`, draw(scene, cam)); console.log('drew', id);
}
fs.writeFileSync(`${OUT}/out_meta.json`, JSON.stringify({ W: WD, H: HT, ids: want }));
