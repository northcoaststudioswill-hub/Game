// Software renderer for Wildborough's interiors: builds each room with the real game code, then draws the
// three.js meshes with a small z-buffer rasterizer (flat colour + simple light), from the in-game room camera.
// No WebGL, no textures, no shadows: it shows layout, scale, clipping and floating, not final look.
// usage: node --import ./reg.mjs render.mjs [roomId,...] → /home/user/wbshots/<room>_<view>.rgb + .json
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const fs = await import('node:fs');
const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { CollisionWorld } = await import(W + '/world/collision.js');
const { Interiors, INTERIORS } = await import(W + '/world/interiors.js');
const { Interactions } = await import(W + '/game/interact.js');
const { BUILDINGS } = await import(W + '/world/layout.js');
const { createProp } = await import(W + '/gen/props.js');
const state = { day: 7, hour: 12, flags: {}, npcs: {}, property: { decor: {} } };
const buildings = {}; for (const b of BUILDINGS) buildings[b.id] = { def: b, door: { x: b.x, z: b.z + 5 }, doorFace: 0, y: 0 };
const scene = new THREE.Scene(), col = new CollisionWorld(), IA = new Interactions();
const g = { state, started: true, scene, players: [], world: { col, buildings, height: () => 0 }, interactions: IA, audio: { sfx() {} }, toast() {}, caption() {}, bus: { emit() {}, on() {} },
  npcs: { list: [], rec: () => ({ friendship: [0, 0] }), befriend() {}, remember() {}, resume() {} }, cozy: { sitAt() {}, standUp() {} }, together: { grow() {} }, partnerOf: () => null, device: { open() {} } };
const I = new Interiors(g); g.interiors = I;
// the rooms other systems furnish themselves: galleries in the museum, the diner's dining room, the house's furniture, workshop machines
for (const [file, cls, after] of [['/sim/galleries.js', 'Galleries'], ['/sim/diner.js', 'Diner', (o) => o.load && o.load()], ['/sim/homedecor.js', 'HomeDecor', (o) => o.load && o.load()], ['/sim/houses.js', 'Houses', (o) => o.load && o.load()]]) {
  try { const m = await import(W + file); const o = new m[cls](g); g[cls[0].toLowerCase() + cls.slice(1)] = o; if (after) after(o); console.log('built', cls); } catch (e) { console.log('skipped', cls, '-', String(e.message).slice(0, 90)); }
}
for (const t of ['researchDesk', 'fabricator', 'forge']) I.setModule(t, true);
const want = process.argv[2] ? process.argv[2].split(',') : Object.keys(I.list);
const OUT = '/home/user/wbshots'; fs.mkdirSync(OUT, { recursive: true });
const WD = +(process.env.WD || 480), HT = +(process.env.HT || 320), FOV = +(process.env.FOV || 55);
// a stand-in person (1.7 m capsule) for scale, in the player's colour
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
const meta = {};
for (const id of want) {
  const it = I.list[id]; if (!it) continue;
  for (const other of Object.values(I.list)) other.root.visible = other === it;
  const { w, d, h } = it.def, ox = it.origin.x, oz = it.origin.z;
  const pA = person('#E07A4F'), pB = person('#4F8FE0'); it.root.add(pA, pB);
  const views = { door: { at: [0, d / 2 - 2.2], yaw: 0, pitch: 0.62 }, mid: { at: [0.2 * w, 0.1 * d], yaw: Math.PI * 0.8, pitch: 0.7 }, back: { at: [-0.15 * w, -0.25 * d], yaw: -0.45, pitch: 0.55 } };
  for (const [vn, V] of Object.entries(views)) {
    pA.position.set(V.at[0], 0, V.at[1]); pB.position.set(V.at[0] + 0.9, 0, V.at[1] + 0.3);
    const cam = new THREE.PerspectiveCamera(FOV, WD / HT, 0.1, 200), tx = ox + V.at[0], ty = 1.45, tz = oz + V.at[1], dist = 6.4, cp = Math.cos(V.pitch);
    cam.position.set(tx + Math.sin(V.yaw) * cp * dist, Math.min(ty + Math.sin(V.pitch) * dist + 0.4, it.ceiling + 1.8), tz + Math.cos(V.yaw) * cp * dist);
    cam.lookAt(tx, ty + 0.35, tz); I.cutaway(id, cam.position);
    fs.writeFileSync(`${OUT}/${id}_${vn}.rgb`, draw(scene, cam));
  }
  it.root.remove(pA, pB);
  meta[id] = it.def.name;
  for (const k in it.sides) for (const m of it.sides[k]) m.visible = true;
}
fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify({ W: WD, H: HT, rooms: meta }));
console.log('rendered', Object.keys(meta).join(','));
