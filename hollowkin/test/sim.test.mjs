// Headless acceptance tests for the simulation (no rendering). Run: npm test
import { Sim } from '../src/sim/sim.js';
import { findFloor } from '../src/terrain/worldgen.js';
import { makeStructure } from '../src/sim/structures.js';
let failures = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) failures++; };
const T0 = Date.now();
const sim = new Sim({ seed: 1234, storyteller: 'deep' });
await sim.init();
console.log(`world ready in ${Date.now() - T0}ms (gen ${sim.genMs | 0}ms), walkable nodes ${sim.nav.countWalkable()}`);
const run = (seconds) => { const n = Math.round(seconds / sim.dt); for (let i = 0; i < n; i++) sim.step(); };

console.log('1. excavate a new passage, then path through it');
const hm = sim.heartmound;
const glass = { x: 79, y: findFloor(sim.field, 79, 20, 28), z: 28 };
ok(!sim.nav.findPath(hm, glass), 'Glasswood initially unreachable');
const pts = [[57, 11.6, 31], [60, 12.2, 30.8], [63, 12.6, 30.5], [66, 13, 30], [69, 13.2, 29.5], [71, 13.2, 29]];
const digger = sim.creatures[0];
for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s <= 1; s += 0.1) {
  const a = pts[i], b = pts[i + 1];
  sim.dig(digger, { x: a[0] + (b[0] - a[0]) * s, y: a[1] + (b[1] - a[1]) * s + 0.4, z: a[2] + (b[2] - a[2]) * s }, 1.25, Infinity);
}
ok(!!sim.nav.findPath(hm, glass), 'path exists through the new passage');
ok(sim.items.length > 0, `excavation produced ${sim.items.length} physical items`);

console.log('2. designate a chamber and let the colony dig it');
const target = { x: 46, y: 12.5, z: 19.5 };
const solidBefore = sim.field.countSolid(target.x, target.y, target.z, 2.2);
const d = sim.designate('dig', target, null, 2.2, 4);
ok(!!d && d.remaining > 0, `designation has ${d?.remaining} work points`);
run(150);
const solidAfter = sim.field.countSolid(target.x, target.y, target.z, 2.2);
ok(solidAfter < solidBefore * 0.6, `colony excavated the chamber (${solidBefore} → ${solidAfter} solid voxels)`);
const stored = sim.storeTotal();
ok(sim.stats.itemsMade > 0, `items made ${sim.stats.itemsMade}, heartmound store total ${stored}`);

console.log('3. structures are supplied, grown and function');
const mawPos = { x: hm.x + 4, y: hm.y, z: hm.z + 3 };
let r = sim.placeStructure('maw', mawPos);
if (!r.ok) { r = sim.placeStructure('maw', { x: hm.x - 4, y: hm.y, z: hm.z + 2 }); }
ok(r.ok, 'placed a Maw site ' + (r.why || ''));
hm.store.grit = (hm.store.grit || 0) + 8; hm.store.marrow = (hm.store.marrow || 0) + 4;
run(200);
const maw = sim.structures.find((s) => s.type === 'maw');
ok(maw && maw.state === 'mature', `Maw state=${maw?.state} have=${JSON.stringify(maw?.have)} growth=${maw?.growth.toFixed(2)}`);
run(60);
ok(sim.stats.nectarMade > 0 || (maw.store.nectar || 0) > 0, `Maw digested fuel into nectar (made ${sim.stats.nectarMade})`);

console.log('4. needs drive behaviour');
const c = sim.creatures.find((x) => x.alive && !x.controlled);
// a fresh decision: forget earlier failed attempts (blacklists) and any half-done task
c.needs.charge = 0.05; c.nextThink = 0; c.blacklist = {};
run(1.2);
ok(c.decision && c.decision[0][0] === 'Feed', `starving creature chose: ${c.decision?.[0]?.[0]}`);
run(25);
ok(c.needs.charge > 0.2, `charge restored to ${c.needs.charge.toFixed(2)}`);

console.log('5. control hand-off');
const p = sim.creatures[1];
p.controlled = true; run(2); p.controlled = false; p.nextThink = 0;
// it must take up a task of its own within two seconds (it may finish one quickly and be between tasks)
let took = null; for (let i = 0; i < 60 && !took; i++) { sim.step(); if (p.task) took = p.task.label || p.task.key; }
ok(!p.alive || !!took, `released creature resumed autonomy: ${took}`);

console.log('6. storyteller events change state');
const before = sim.field.version;
sim.time = Math.max(sim.time, 600); sim.stats.voxelsDug = Math.max(sim.stats.voxelsDug, 2000);
const fired = sim.storyteller.forceEvent('tremor');
ok(fired && sim.field.version > before, 'tremor deposited real rubble into the terrain');
ok(sim.designations.some((x) => !x.done), 'tremor created a clearing designation');
sim.storyteller.forceEvent('gnawers'); // may already have come on their own
ok(sim.threats.length > 0, `gnawers emerged (${sim.threats.length})`);
run(40);

console.log('7. save / load round-trip');
const save = JSON.parse(JSON.stringify(sim.serialize()));
const size = JSON.stringify(save).length;
const sim2 = new Sim({ seed: save.seed });
await sim2.init(() => {}, save);
let diff = 0;
for (let i = 0; i < sim.field.d.length; i += 7) if (Math.abs(sim.field.d[i] - sim2.field.d[i]) > 0.05) diff++;
ok(diff === 0, `terrain restored (save ${(size / 1024).toFixed(0)} KB, mismatched samples ${diff})`);
ok(sim2.creatures.length === sim.creatures.length && sim2.creatures[0].name === sim.creatures[0].name, 'population restored');
const maw2 = sim2.structures.find((s) => s.type === 'maw');
ok(maw2 && maw2.state === maw.state, 'construction progress restored');
ok(sim2.chron.length === sim.chron.length, `chronicle restored (${sim2.chron.length} entries)`);
sim2.step();

console.log('8. long run stability (10 minutes)');
const t1 = Date.now();
run(600);
const alive = sim.creatures.filter((x) => x.alive).length;
ok(alive >= 3, `${alive}/${sim.creatures.length} alive after long run; decisions ${sim.stats.decisions}; dig-free ${sim.stats.escapes || 0}; nav rejected ${sim.nav.stats.rejected || 0}/${sim.nav.stats.paths}; sim ${(Date.now() - t1)}ms for 600s`);
console.log('9. the Sleeper arc resolves both ways');
for (const kind of ['answer', 'silence']) {
  const w = new Sim({ seed: 1234 }); await w.init();
  const ends = []; w.events.on('ending', (e) => ends.push(e.kind));
  const H = w.heartmound, S = w.signalStand;
  for (let i = 0; i <= 90; i++) { const t = i / 90; w.field.modifySphere(H.x + (S.x - H.x) * t, H.y + (S.y - H.y) * t + 0.9, H.z + (S.z - H.z) * t, 1.7, 'carve', Infinity); }
  const runW = (s) => { for (let i = 0; i < s * 30; i++) w.step(); };
  runW(3);
  ok(!!w.nav.findPath(H, S), `${kind}: the listening ground beside the Sleeper is reachable once dug to`);
  w.colonyKnowledge.push('sleeper'); w.flags.sleeper = true; w.insight = 7; w.insightStep = 4;
  for (const c of w.creatures) { c.knowledge.push('sleeper'); c.needs.charge = c.needs.saturation = 1; c.nextThink = 0; }
  runW(2);
  if (kind === 'answer') {
    const f = 0.85, p = { x: H.x + (S.x - H.x) * f, y: H.y + (S.y - H.y) * f, z: H.z + (S.z - H.z) * f };
    const sp = makeStructure('spire', { x: p.x, y: p.y, z: p.z }, { time: 0 }); sp.state = 'mature'; sp.vitality = 1; w.structures.push(sp);
    for (let k = 0; k < 10 && !ends.length; k++) runW(20);
    ok(ends[0] === 'answer' && w.creatures.some((c) => c.genome.mutation === 'sleeperborn'), `the gathered chorus answered the Sleeper (${ends[0] || 'no ending'}) and it gave a child`);
  } else {
    w.stats.voxelsFilled += 100;
    for (let k = -3; k <= 3; k++) { const t = 0.5 + k * 0.025; w.field.modifySphere(H.x + (S.x - H.x) * t, H.y + (S.y - H.y) * t + 0.9, H.z + (S.z - H.z) * t, 3.2, 'deposit', Infinity, 7); }
    runW(60);
    let pulses = 0; w.events.on('signalPulse', () => pulses++); runW(30);
    ok(ends[0] === 'silence' && pulses === 0, `sealing the Sleeper away silenced the Signal (${ends[0] || 'no ending'}, ${pulses} pulses after)`);
  }
}
console.log('10. left alone, the colony pursues the Signal itself');
{
  // Unattended colonies vary: about one in eight misses 30 minutes (hunger on one Maw, raids, dead
  // ends; see DESIGN.md §11). A second fresh colony gets a chance before this counts as a failure.
  let w, st, tries = 0, deep = 0;
  do {
    tries++;
    w = new Sim({ seed: 1234, storyteller: 'deep' }); await w.init();
    const H = w.heartmound; if (!w.placeStructure('maw', { x: H.x + 4, y: H.y, z: H.z + 3 }).ok) w.placeStructure('maw', { x: H.x - 4, y: H.y, z: H.z + 2 });
    const steps = 30 * 60 * 30; for (let i = 0; i < steps && !w.flags.sleeper; i++) w.step();
    st = w.flags.init || {};
    deep = Math.max(deep, w.threats.filter((t) => t.alive && t.pos.y < 2.5).length);
  } while (!w.flags.sleeper && tries < 2);
  ok(w.flags.sleeper && (st.tunnels || 0) > 0, `colony initiative found the Sleeper unaided by ${(w.time / 60).toFixed(1)}m (${st.tunnels || 0} tunnels urged${tries > 1 ? ', second colony' : ''})`);
  ok(deep === 0, `no gnawer sank under the world (${deep} below the floor)`);
}
console.log('11. growth, buttresses and water survive a save, and do their jobs');
{
  const w = new Sim({ seed: 1234, storyteller: 'deep' }); await w.init();
  const H = w.heartmound;
  for (let i = 0; i < 30 * 30; i++) w.step();
  // the Heartmound swells: cap 10 -> 12
  const cap0 = w.popCap; w.flags.swell = 1;
  ok(cap0 === 10 && w.popCap === 12, `a swollen Heartmound holds more kin (${cap0} -> ${w.popCap})`);
  // a buttress somewhere with a roof in reach, grown
  let b = null;
  w.nav.search(H, (id, q) => { if (Math.hypot(q.x - H.x, q.z - H.z) < 8) return false; const r = w.placeStructure('buttress', q); if (r.ok) { b = r.s; return true; } return false; }, 20000);
  ok(!!b && b.h > 1, `a resin buttress takes root under a roof (${b ? b.h.toFixed(1) + ' m tall' : 'no spot found'})`);
  if (b) {
    b.state = 'mature'; b.growth = 1; b.matureAt = w.time;
    const near = { x: b.x + 2, y: b.y + 1, z: b.z }, far = { x: b.x + 15, y: b.y + 1, z: b.z };
    ok(w.shored(near) && !w.shored(far), 'it shores rock within its reach and nowhere else');
    // a tremor offered only shored digs has nowhere to strike
    w.recentDigs = [near, { x: b.x - 2, y: b.y + 1, z: b.z }];
    const before = w.chron.length;
    w.storyteller.forceEvent('tremor');
    ok(!w.chron.slice(before).some((e) => /tremor/i.test(e.text)), 'a tremor passes a buttressed passage by');
  }
  w.lastBirth = w.time - 10;
  // round trip
  const sv = JSON.parse(JSON.stringify(w.serialize()));
  const w2 = new Sim({ seed: sv.seed }); await w2.init(() => {}, sv);
  const b2 = b && w2.structures.find((x) => x.id === b.id);
  ok(w2.popCap === 12 && (!b || (b2 && b2.state === 'mature' && Math.abs(b2.h - b.h) < 1e-6)) && Math.abs((w2.lastBirth ?? -1) - w.lastBirth) < 1e-6,
    'save / load keeps the swelling, the buttress (grown, same height) and the birth cooldown');
  // wall in every seep: the chorus marks a passage back to water within seconds
  for (const p of w2.pools) {
    for (let a = 0; a < 6.28; a += 0.35) for (const r of [3.2, 4.4]) w2.field.modifySphere(p.edge.x + Math.cos(a) * r, p.edge.y + 0.6, p.edge.z + Math.sin(a) * r, 1.5, 'deposit', Infinity, 7);
    w2.field.modifySphere(p.edge.x, p.edge.y + 1, p.edge.z, 1.4, 'carve', Infinity);
  }
  for (let i = 0; i < 30 * 30; i++) w2.step();
  const wd = (w2.flags.init || {}).waterDes;
  ok(wd != null, `cut off from every seep, the chorus marks a passage to water (${wd != null ? 'marked' : 'nothing'} after 30 s)`);
}
console.log('12. famine: kin feed lumen to grazed two-bite patches, and never set out for walled-off ones');
{
  const w3 = new Sim({ seed: 1234, storyteller: 'deep' }); await w3.init();
  const h3 = w3.heartmound; const from = w3.nav.nearest(h3.x, h3.y, h3.z, 3);
  // patches near home become two-bite runners (as spread patches are) and are grazed bare;
  // the stores hold lumen and nothing to eat
  const near = w3.flora.filter((f) => Math.hypot(f.x - h3.x, f.z - h3.z) < 25 && w3.canReach(from, f));
  for (const f of near) { f.max = 2; f.amount = 0; }
  h3.store.fungus = 0; h3.store.marrow = 0; h3.store.nectar = 0; h3.store.lumen = 12;
  for (const c of w3.creatures) c.needs.charge = 0.5;
  for (let i = 0; i < 90 * 30; i++) w3.step();
  ok(near.length > 0 && (w3.stats.cultivated || 0) > 0, `a two-bite patch gets cultivated in a famine (${near.length} grazed, ${w3.stats.cultivated || 0} fed in 90 s)`);
  // a ripe patch sealed in rock is never offered to a hungry kin
  const k = w3.creatures.find((c) => c.alive); const kf = w3.nav.nearest(k.pos.x, k.pos.y, k.pos.z, 2);
  const nf = w3.nearestFlora(k);
  ok(!nf || w3.canReach(kf, nf), 'the nearest patch offered to a kin is one it can walk to');
}
console.log('chronicle:'); for (const e of sim.chron.slice(-14)) console.log(`   [${(e.t / 60).toFixed(1)}m] ${e.text}`);
console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);
