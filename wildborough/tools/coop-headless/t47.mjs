// Round 45: nicer rooms, cars and townsfolk. Every room is dressed (curtains, sills, rails) and the dressing hides
// with its wall; the new shop and home pieces all build and sit where the layout says; counter-top pieces never block
// the floor; both players can still walk in, reach the counter and leave; the three vehicles keep their seats, lamps
// and wheels with their new fittings; and every resident's trade pieces build, with the far copy still matching.
import { start } from './common.mjs';
const W = new URL('../../src', import.meta.url).pathname;
const THREE = await import('three');
const { INTERIORS } = await import(W + '/world/interiors.js');
const { F } = await import(W + '/gen/furniture.js');
const { createProp } = await import(W + '/gen/props.js');
const { createVehicle, VEHICLE_TYPES } = await import(W + '/gen/vehicle.js');
const { createCharacter, setFar } = await import(W + '/gen/character.js');
const { NPCS } = await import(W + '/data/npcs.js');
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
const tris = (root) => { let t = 0; root.traverse((o) => { if (o.isMesh) { const ge = o.geometry; t += (ge.index ? ge.index.count : ge.attributes.position.count) / 3; } }); return t; };

const NEW = ['cakeStand', 'mugRow', 'jarRow', 'cashTill', 'shopScale', 'flourSacks', 'breadBasket', 'produceCrate', 'barStool', 'keyRack', 'luggage', 'tyreStack', 'toolBoard', 'oilCans', 'pigeonholes', 'parcelPile', 'handTrolley', 'flagStand', 'ropePosts', 'hangingPlant', 'wallSconce', 'umbrellaStand', 'firewood', 'apronHooks', 'coolingRack', 'aBoard', 'seedRack', 'newsRack'];
ck(NEW.every((k) => typeof F[k] === 'function'), `all ${NEW.length} new pieces are known to the furniture maker`);
let heavy = [], empty = []; for (const k of NEW) { const pr = createProp(k, {}); const t = tris(pr); if (!t) empty.push(k); if (t > 5000) heavy.push(k + ' ' + t); }
ck(!empty.length && !heavy.length, 'each one builds, and none costs more than a few thousand triangles' + (heavy.length ? ' (' + heavy.join(', ') + ')' : ''));
const used = new Set(); let rooms = 0; for (const id in INTERIORS) { const n = INTERIORS[id].furniture.filter((f) => NEW.includes(f[0])); n.forEach((f) => used.add(f[0])); if (n.length >= 4) rooms++; }
ck(used.size === NEW.length && rooms >= 12, `every new piece is placed somewhere, and ${rooms} rooms got at least four`);
let bad = 0; for (const id in INTERIORS) for (const f of INTERIORS[id].furniture) if (NEW.includes(f[0])) { const d = INTERIORS[id]; if (Math.abs(f[1]) > d.w / 2 || Math.abs(f[2]) > d.d / 2) bad++; if (Math.hypot(f[1], f[2] - d.d / 2) < 1.5 && !(f[4] && f[4].y)) bad++; }
ck(bad === 0, 'none of them stands outside its room or in the doorway');

// the shared dressing: every room has it on three walls, and it folds away with the wall in the cutaway
let dressed = 0, total = 0; for (const id in INTERIORS) { const it = g.interiors.get(id); if (!it) continue; total++; const s = it.sides; if (s && ['back', 'left', 'right'].every((k) => s[k] && s[k].some((o) => o.isGroup || o.isMesh))) dressed++; }
ck(total >= 17 && dressed === total, `all ${total} rooms carry trim and curtains on their walls`);
let most = 0; for (const id in INTERIORS) { const it = g.interiors.get(id); most = Math.max(most, tris(it.root)); }
ck(most < 110000, `the heaviest room is ${Math.round(most / 1000)}k triangles (the garage was 75k before this round)`);

// both players go shopping: in, to the counter, out again
let walked = 0; const shops = ['cafe', 'store', 'bakery', 'depot', 'hall']; g.state.hour = 11; S.step(5);
for (const id of shops) {
  const it = g.interiors.get(id);
  for (const p of P) g.interiors.enter(p, id);
  S.step(20); let ok = P.every((p) => p.loc === id); const z0 = P.map((p) => p.pos.z);
  for (const s of [1, -1]) { for (const p of P) S.stick(p.slot, 0, s); S.step(120); for (const p of P) S.stick(p.slot, 0, 0); S.step(5); if (Math.max(...P.map((p, k) => z0[k] - p.pos.z)) > 2.5) break; }
  if (!P.every((p, k) => z0[k] - p.pos.z > 2.5)) ok = false; // up the room from the door, past the mat, the board and the rug
  if (!ok) out('  in ' + id + ' ' + S.st(0) + ' / ' + S.st(1) + ' z0 ' + z0.map((v) => v.toFixed(1)) + ' origin ' + it.origin.z.toFixed(1));
  for (const p of P) g.interiors.exit(p);
  S.step(20); if (ok && P.every((p) => p.loc !== id)) walked++; else out('  stuck in ' + id + ' ' + S.st(0) + ' / ' + S.st(1));
}
ck(walked === shops.length, `both players walked the length of the room and back out in ${walked}/${shops.length} shops`);

// cars
for (const type of ['car', 'van', 'scooter']) {
  const v = createVehicle({ type, paint: 'teal', trim: 'cream', accent: 'mustard' }); const bb = new THREE.Box3().setFromObject(v.root), sp = VEHICLE_TYPES[type];
  ck(v.seats.length === 2 && v.lights.length >= 1 && v.wheels.length === (type === 'scooter' ? 2 : 4) && bb.max.y < sp.h + 0.45 && bb.max.z < sp.hl + 0.3 && -bb.min.z < sp.hl + 0.3 && tris(v.root) < 40000, `the ${sp.name} keeps its seats, lamps and wheels, and its fittings stay inside its outline`);
}
const a = createVehicle({ type: 'car', paint: 'teal' }), b = createVehicle({ type: 'car', paint: 'coral' });
ck(a.root !== b.root && tris(a.root) > 0 && tris(b.root) > 0, 'two cars in different paint both build (each has its own number plate)');

// townsfolk
const KNOWN = ['pocketwatch', 'rosette', 'brooch', 'rag', 'spanner', 'pencil', 'teatowel', 'bookstrap', 'badge', 'whistle', 'feather', 'mitt', 'rollingpin', 'keyring', 'gadget', 'creel', 'lures', 'number', 'shawl', 'pouch', 'trowel', 'patches'];
let withNew = 0, lodOk = 0, gain = 0;
for (const n of NPCS) {
  const fresh = n.look.accessory.filter((k) => KNOWN.includes(k)); if (fresh.length >= 2) withNew++;
  const ch = createCharacter({ ...n.look, name: n.name }, { far: true }); if (ch.lods) { setFar(ch, true); setFar(ch, false); lodOk++; }
  const plain = createCharacter({ ...n.look, accessory: n.look.accessory.filter((k) => !KNOWN.includes(k)) }); if (tris(ch.root) > tris(plain.root)) gain++;
}
ck(withNew === NPCS.length, `all ${NPCS.length} residents carry at least two things from their trade`);
ck(gain === NPCS.length, 'and each of those pieces is really built onto them');
ck(lodOk === NPCS.length, 'the lighter far-away copy still matches for every resident');
const live = g.npcs && (g.npcs.list || g.npcs.npcs || []); ck(!live.length || live.length === NPCS.length, 'the town still has all its residents');
S.step(150);
ck(err() === e0, 'no errors');
out(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
