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
const state = { day: 7, hour: 12, flags: {}, npcs: {} };
const buildings = {}; for (const b of BUILDINGS) buildings[b.id] = { def: b, door: { x: b.x, z: b.z + 5 }, doorFace: 0, y: 0 };
const scene = new THREE.Scene(), col = new CollisionWorld(), IA = new Interactions();
const g = { state, started: true, scene, players: [], world: { col, buildings, height: () => 0 }, interactions: IA, audio: { sfx() {} }, toast() {}, caption() {}, bus: { emit() {}, on() {} },
  npcs: { list: [], rec: () => ({ friendship: [0, 0] }), befriend() {}, remember() {}, resume() {} }, cozy: { sitAt() {}, standUp() {} }, together: { grow() {} }, partnerOf: () => null, device: { open() {} } };
const I = new Interiors(g); g.interiors = I;
// the rooms other systems furnish themselves: galleries in the museum, the diner's dining room, the house's furniture, workshop machines
for (const [file, cls, after] of [['/sim/galleries.js', 'Galleries'], ['/sim/diner.js', 'Diner', (o) => o.load && o.load()], ['/sim/homedecor.js', 'HomeDecor', (o) => o.load && o.load()]]) {
  try { const m = await import(W + file); const o = new m[cls](g); g[cls[0].toLowerCase() + cls.slice(1)] = o; if (after) after(o); console.log('built', cls); } catch (e) { console.log('skipped', cls, '-', String(e.message).slice(0, 90)); }
}
for (const t of ['researchDesk', 'fabricator', 'forge']) I.setModule(t, true);

const out = [];
for (const id of Object.keys(I.list)) {
  const it = I.list[id]; it.root.updateMatrixWorld(true);
  let meshes = 0, tris = 0, casters = 0, lights = 0, shadowLights = 0, inst = 0; const mats = new Set(), geos = new Set();
  const vis = (o) => { for (let q = o; q && q !== it.root.parent; q = q.parent) if (!q.visible) return false; return true; };
  it.root.traverse((o) => {
    if (o.isLight && vis(o)) { lights++; if (o.castShadow) shadowLights++; }
    if (!o.isMesh || !vis(o)) return;
    meshes++; if (o.isInstancedMesh) inst++; if (o.castShadow) casters++;
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.add(m.uuid)); geos.add(o.geometry.uuid);
    const g2 = o.geometry, c = g2.index ? g2.index.count : g2.attributes.position.count; tris += (c / 3) * (o.isInstancedMesh ? o.count : 1);
  });
  out.push([id, meshes, Math.round(tris), mats.size, geos.size, casters, lights, shadowLights, inst]);
}
out.sort((a, b) => b[1] - a[1]);
console.log('room meshes tris mats geos casters lights shadowLights instanced');
for (const r of out) console.log(r.join(' '));
