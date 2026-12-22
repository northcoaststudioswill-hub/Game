// Round 46: the drop-in opening. Camera cover, second looks before big spends, job markers, golf vs pickleball, planting prompt.
import { start } from './common.mjs';
const S = await start({}), g = S.g; let ok = 0, bad = 0; const T = (n, c, x = '') => { c ? ok++ : bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${n} ${c ? '' : x}`); };
const { CameraRig } = await import('../../src/game/camera.js'); const THREE = await import('three');
g.state.hour = 10; S.step(10); const [p, q] = [S.P(0), S.P(1)];
const said = []; const t0 = g.toast.bind(g); g.toast = (a, b, c) => { said.push(String(b)); return t0(a, b, c); };
// camera under awnings and porches
for (const id of ['cafe', 'bakery', 'diner', 'meadow', 'manor', 'home', 'inn']) {
  const b = g.world.buildings[id], f = b.doorFace, out = id === 'cafe' || id === 'bakery' || id === 'diner' ? 0.2 : 0.4, x = b.door.x + Math.sin(f) * out, z = b.door.z + Math.cos(f) * out, y = g.world.height(x, z); let low = true;
  for (let k = 0; k < 8; k++) { const r = new CameraRig(); r.yaw = k * Math.PI / 4; const fo = new THREE.Vector3(x, y + 1.15, z); for (let i = 0; i < 90; i++) r.update(1 / 30, null, fo, g.world, 'world', {}); const lid = g.world.col.coverAt(r.cam.position.x, r.cam.position.z, y + 0.5, 'world'); if (r.cam.position.y > lid) low = false; }
  T(`${id}: camera stays under the cover you stand beneath`, low && g.world.col.coverAt(x, z, y + 0.5, 'world') < y + 5);
}
{ const b = g.world.buildings.meadow, x0 = b.door.x, z0 = b.door.z; S.place(0, x0 + 1, z0 + 3); S.step(20); S.walk({ 0: { x: x0, z: z0 } }, { maxS: 8 }); T('cover never blocks walking to the door', Math.hypot(p.pos.x - x0, p.pos.z - z0) < 1.2, S.st(0)); }
// hives
const hive = g.interactions.items.get('hive0'), hp = typeof hive.pos === 'function' ? hive.pos() : hive.pos; g.state.funds = 900; S.place(0, hp.x + 1.2, hp.z); S.place(1, hp.x - 1.2, hp.z); S.step(10);
hive.act(p); T('a hive asks first', g.state.funds === 900 && p.dialog && /Beehive/.test(p.dialog.title)); hive.act(q); p.dialog.options[0].fn(); T('and costs its price once you say yes', g.state.funds === 750 && !p.dialog);
q.dialog.options[0].fn(); T('both saying yes buys one hive', g.state.funds === 750 && !q.dialog);
g.interactions.items.get('hive1').act(p); p.dialog.options[1].fn(); T('"Not now" keeps your money', g.state.funds === 750 && !g.state.cottage.hives[1] && !p.dialog);
hive.act(p); T('collecting still takes one press', !p.dialog && p.rec.inv.honey >= 1);
const car = g.vehicles.list.find((v) => v.forSale); g.state.funds = 700; g.vehicles.interact(car, p); T('the car asks first', g.state.funds === 700 && !car.owned && !!p.dialog); p.dialog.options[0].fn(); T('then it is yours', car.owned && g.state.funds === 100);
S.step(30);
// job markers
{ const J = g.jobs || Object.values(g).find((o) => o && o.active && o.drop && o.pin); 
  J.take(p, { id: 'water', giver: 'bettina', pay: 35 }); S.step(5); const pin = p.rec.pin; T('a job puts a marker up', !!pin && pin.job); said.length = 0; if (pin) S.place(0, pin.x + 2, pin.z + 2); S.step(600); T('standing by it is not announced over and over', said.filter((t) => /Arrived/.test(t)).length === 0, said.join('|'));
  g.nav.setPin(p, p.pos.x + 80, p.pos.z, 'My place'); S.step(300); T('your own pin is left alone', p.rec.pin && p.rec.pin.name === 'My place'); J.drop(0); T('dropping the job leaves your pin', p.rec.pin && p.rec.pin.name === 'My place'); g.nav.setPin(p, p.pos.x + 1, p.pos.z, 'Here'); said.length = 0; S.step(60); T('your own pin still says you arrived, once', said.filter((t) => /Arrived/.test(t)).length === 1); }
// golf and pickleball
{ const P = g.park, C = P.courts.pickle; S.place(1, P.golf.ox + 7, P.golf.oz + 12); g.state.funds = 200; P.golf.start(q); S.step(10); S.place(0, C.signPos.x + 1, C.signPos.z); S.step(5); C.menu(p); T('a partner mid-golf is not pulled onto the court', !p.dialog.options.some((o) => /against/.test(o.label)) && P.golf.rounds[1]); g.dialogue.close(p); P.golf.end(q, true); S.place(1, C.c.x - 12, C.c.z + 3); S.step(60); C.menu(p); T('but can be asked once free', p.dialog.options.some((o) => /against/.test(o.label)), p.dialog.options.map((o) => o.label).join('|')); p.dialog.options[0].fn(); S.step(30); T('match on', !!p.court); S.set(0, 'b', true); S.stick(0, 0, 1); S.step(40); S.set(0, 'b', false); T('sprinting (B) does not end it', !!p.court); S.place(0, C.c.x - C.c.L - 6, C.c.z); S.step(5); T('walking off does', !p.court); }
// planting prompt
{ S.stick(0, 0, 0); p.rec.inv.sapling = 1; S.place(0, -30, 60); S.step(90); let sp = null; for (const [x, z] of [[-30, 60], [60, -30], [-70, 60], [100, 90], [-20, 70], [90, 0]]) { S.place(0, x, z); S.step(90); if (g.groves.canPlant(p) === true && /Plant/.test(S.label(0))) { sp = [x, z]; break; } } T('standing still offers to plant', !!sp); let seen = 0; S.stick(0, 0, -1); S.step(20); for (let i = 0; i < 60; i++) { S.step(1); if (p.prompt && /^plant_/.test(p.prompt.it.id)) seen++; } S.stick(0, 0, 0); T('walking does not', seen === 0, String(seen)); }
// late riser
{ const n = g.npcs.byId.dash; g.state.hour = 9; S.step(30); said.length = 0; g.npcs.knock(p, 'res2'); T('nobody says "Evening!" at nine in the morning', !/Evening! Catch|late for visitors/.test(said.join(' ')), said.join('|')); }
T('no errors', !g.playtest.errors.length && !S.errors.length, JSON.stringify(g.playtest.errors.concat(S.errors).slice(0, 2)));
console.log(`t48: ${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
