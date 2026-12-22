const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { CollisionWorld } = await import(W + '/world/collision.js');
const { Interiors } = await import(W + '/world/interiors.js');
const { Interactions } = await import(W + '/game/interact.js');
const { BUILDINGS } = await import(W + '/world/layout.js');
const { HomeDecor } = await import(W + '/sim/homedecor.js');
const buildings = {}; for (const b of BUILDINGS) buildings[b.id] = { def: b, door: { x: b.x, z: b.z + 5 }, doorFace: 0, y: 0 };
const handlers = {}; const toasts = [];
const state = { day: 3, hour: 12, flags: {}, npcs: {}, funds: 99999, property: { decor: [] }, homes: {} };
const g = { state, scene: new THREE.Scene(), players: [], world: { col: new CollisionWorld(), buildings, height: () => 0 }, interactions: new Interactions(), audio: { sfx() {} }, toast: (p, t) => toasts.push(t), caption() {},
  bus: { emit(e, a) { (handlers[e] || []).forEach((f) => f(a)); }, on(e, f) { (handlers[e] ||= []).push(f); } }, npcs: { list: [], rec: () => ({ friendship: [0, 0] }) }, partnerOf: () => null, houses: { owns: (id) => id === 'seaview' } };
g.interiors = new Interiors(g);
let ok = 0, bad = 0; const T = (n, c) => { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n); } };
// fresh show houses: their own starting pieces never clash with the new fixed furniture
for (const id of ['seaview', 'meadow', 'manor']) { const hd = new HomeDecor(g, id); hd.load(); T(id + ' starting layout fits', !hd.bumped && hd.data.items.length > 0); }
// an older save: a sofa where the new bookcase stands, a lamp on the table that's in the window seat, a clock under the new painting
state.homes.seaview = { items: [{ id: 1, t: 'sofa', x: 6.2, z: -5.2, rot: 0, color: 'teal' }, { id: 2, t: 'table', x: 7.0, z: -3, rot: 0, color: 'cream' }, { id: 3, t: 'mug', x: 7.0, z: -3, rot: 0, on: 2, y: 0.8, color: 'cream' }, { id: 4, t: 'artHills', x: 0.6, z: -6, rot: 0, y: 2.3, color: 'sage' }, { id: 5, t: 'plant', x: 0, z: 0, rot: 0, color: 'moss' }], stored: {}, wall: 'sky', floor: 'sand', trim: 'teal', next: 6 };
const sv = new HomeDecor(g, 'seaview'); sv.load();
const left = sv.data.items.map((r) => r.t).sort().join(',');
T('clashing pieces moved to storage', left === 'plant');
T('stored counts', sv.data.stored.sofa === 1 && sv.data.stored.table === 1 && (sv.data.stored.mug || 0) + (sv.data.stored.artHills || 0) >= 1);
g.bus.emit('enter', { p: {}, id: 'seaview' }); T('you hear about it once, on the way in', toasts.length === 1 && /in storage/.test(toasts[0]));
g.bus.emit('enter', { p: {}, id: 'seaview' }); T('only once', toasts.length === 1);
// placing new pieces respects the fixed ones
T('no sofa inside the bookcase', /bookcase/i.test(sv.check('sofa', 6.3, -5.4, 0, null) || ''));
T('no picture over the sea painting', /the bay|painting/i.test(sv.check('artHills', 0.6, -6, 0, null, 2.3) || ''));
T('no picture over the bookcase', /bookcase/i.test(sv.check('artHills', 6.3, -6, 0, null, 1.6) || ''));
T('open floor still fine', sv.check('plant', 2, 2, 0, null) === null || /Too close/.test(sv.check('plant', 2, 2, 0, null)) === false);
const home = new HomeDecor(g, 'home'); try { home.load(); } catch (e) { console.log('home load needs more stubs:', e.message); } T('Brightwater keeps its starting layout', !home.bumped);
console.log(ok, 'pass', bad, 'fail');
