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

let ok = 0, bad = 0; const T = (n, c) => { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n); } };
const caps = []; g.caption = (p, t) => caps.push(t); let fr = []; g.npcs.befriend = (id, s, a) => fr.push([id, s, a]); g.npcs.list = [];
g.economy = { isBuilt: (k) => k === 'bay' && state.flags.bayOn };
const p = { slot: 0 }; I.lookUnderCar(p); T('coupe gives a line', caps.length === 1 && caps[0].startsWith('🔧'));
T('no nod when Oona is out', fr.length === 0);
g.npcs.list = [{ id: 'oona', inside: 'garage' }]; I.lookUnderCar(p); T('nod from Oona when she is in', fr.length === 1 && fr[0][0] === 'oona');
I.lookUnderCar(p); T('once a day per player', fr.length === 1);
I.lookUnderCar({ slot: 1 }); T('partner gets their own nod', fr.length === 2 && fr[1][1] === 1);
state.day++; I.lookUnderCar(p); T('next day again', fr.length === 3);
state.flags.ownCar = true; state.flags.bayOn = true; const seen = new Set(); for (let i = 0; i < 300; i++) { caps.length = 0; I.lookUnderCar(p); seen.add(caps[0]); }
T('own car line can show', [...seen].some((c) => c.includes('Yours runs')));
T('Garage Bay line can show', [...seen].some((c) => c.includes('Bay at Brightwater')));
const inn = I.list.inn; T('inn has the window seat', inn.seats.length === 7 && inn.seats.some((s) => Math.abs(s.x - inn.origin.x - 7.35) < 0.01));
const ws = inn.seats.find((s) => Math.abs(s.x - inn.origin.x - 7.35) < 0.01), q = { x: ws.x, y: 0, z: ws.z };
const ia = IA.items.get('iseat_inn_6'); T('window seat can be sat in', !!ia);
const hall = I.list.hall; T('hall bench seats there', hall.seats.length >= 4);
T('garage car prompt exists', !!IA.items.get('garage_car'));
for (const [h, n] of [['seaview', 1], ['meadow', 1], ['manor', 2]]) T(h + ' has its seats and prompts', I.list[h].seats.length === n && IA.items.get(`iseat_${h}_0`));
console.log(ok, 'pass', bad, 'fail');
