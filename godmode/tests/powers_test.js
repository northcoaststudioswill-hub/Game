/* Headless test of the god's arsenal: every tool in TOOLS is used in a lived-in world and its effect checked,
   then a long soak fires random tools and checks the world stays sane.
   node godmode/tests/powers_test.js [seed]                                                            */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['core.js', 'world.js', 'sim.js', 'society.js', 'life.js', 'voyage.js', 'powers.js', 'prayers.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n');
const ctx = { console, Math, JSON };
vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={newSim,simStep,serialize,deserialize,useTool,TOOLS,getC,getB,firstB,adult,kin,SIM_DT,BELIEFS,setAt,popCap,POP_MAX,setPop};', ctx);
const A = ctx.API;
const seed = +(process.argv[2] || 7);
let fails = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fails++; };
const run = (S, secs) => { for (let i = 0; i < secs / A.SIM_DT; i++) A.simStep(S, A.SIM_DT); S.events.length = 0; };
const sane = S => S.citizens.every(c => isFinite(c.x) && isFinite(c.z) && isFinite(c.health) && c.b.every(isFinite) && isFinite(c.happy));

function world() {
  const S = A.newSim(seed, false);
  S.freeCycles = true;
  run(S, 600);       // ten minutes in: huts, beliefs, a few couples
  S.res.wood += 40; S.res.stone += 40;
  return S;
}
const S = world();
const adults = () => S.citizens.filter(c => A.adult(c) && !c.boat && c.isle === 0);
const use = (fam, k, t) => { const r = A.useTool(S, fam, k, t || {}); if (!r.ok && !r.msg) { const d = S.events.find(e => e.type === "deny"); if (d) r.msg = d.text; } S.events.length = 0; return r; };
console.log('world: ' + S.citizens.length + ' people, ' + S.buildings.length + ' buildings, year ' + Math.floor(S.t / 25));

// every tool is reachable from the first second: nothing is gated
const fresh = A.newSim(1, true);
fresh.freeCycles = true;
check(A.useTool(fresh, 'create', 'spire', { x: 6, z: 6 }).ok || A.useTool(fresh, 'create', 'spire', { x: -6, z: 5 }).ok || A.useTool(fresh, 'create', 'spire', { x: 5, z: -6 }).ok, 'the Spire can be placed in a brand new world');
const fd = A.useTool(fresh, 'create', 'dock', { x: 0, z: 0 });
check(fd.ok && fresh.tech.boats, 'placing a dock teaches a brand new world boats');

// BLESS
let a = adults()[0];
let r = use('bless', 'feast', { x: a.x, z: a.z });
check(r.ok && S.citizens.some(c => c.state === 'crowd' && c.tk === 'feast'), 'feast: food falls and people sit down together');
run(S, 46);
check(!S.citizens.some(c => c.state === 'crowd'), 'feast: the guests go home afterwards');
a = adults()[1]; a.sick = 30; a.madT = 0;
r = use('bless', 'heal', { x: a.x, z: a.z });
check(r.ok && !(a.sick > 0) && a.immune > 0, 'heal: cures the fever');
const trees = S.world.nodes.filter(n => n.type === 'tree' && !n.dead);
trees.slice(0, 5).forEach(n => { n.amount = 0; n.regrow = 99; });
r = use('bless', 'rain', { x: trees[0].x, z: trees[0].z });
check(r.ok && trees[0].amount === trees[0].max, 'rain: regrows trees');
const singles = adults().filter(c => !c.mate && !c.elder);
if (singles.length >= 2) {
  const [p, q] = singles; q.x = p.x + 1; q.z = p.z; q.isle = p.isle; q.set = p.set;
  const pairs0 = S.citizens.filter(c => c.mate).length;
  r = use('bless', 'love', { x: p.x, z: p.z });
  check(r.ok && S.citizens.filter(c => c.mate).length > pairs0, 'love: new couples form');
} else console.log('skip love (no singles)');
a = adults()[2]; const coin0 = a.coin;
r = use('bless', 'gift', { x: a.x, z: a.z });
check(r.ok && a.coin === coin0 + 5, 'gift: coin for everyone nearby');

// SMITE
a = adults()[3]; a.immune = 0; a.sick = 0;
r = use('smite', 'plague', { id: a.id });
check(r.ok && a.sick > 0, 'plague: the target falls sick');
const nbr = adults().find(c => c !== a); nbr.immune = 0; nbr.x = a.x + 0.8; nbr.z = a.z; nbr.isle = a.isle;
let spread = false;
for (let i = 0; i < 60 && !spread; i++) { run(S, 1); nbr.x = a.x + 0.8; nbr.z = a.z; if (nbr.sick > 0) spread = true; if (!A.getC(S, a.id)) break; }
check(spread, 'plague: it spreads to someone standing close');
let sickN = S.citizens.filter(c => c.sick > 0).length;
r = use('bless', 'heal', { x: a.x, z: a.z });
check(S.citizens.filter(c => c.sick > 0).length < sickN, 'plague: heal cures the sick nearby');
for (const c of S.citizens) { c.sick = 0; }
const st = S.sets[0]; S.res.food = 40;
r = use('smite', 'blight', { x: st.x + 1, z: st.z + 1 });
check(r.ok && S.res.food === 20, 'blight: half the stored food rots');
const hut = S.buildings.find(b => b.type === 'hut' && b.built);
r = use('smite', 'quake', { x: hut.x, z: hut.z });
check(r.ok && !hut.built && S.citizens.some(c => c.state === 'ko'), 'quake: knocks people down and cracks buildings');
run(S, 120);
check(hut.built || hut.progress > 0.5, 'quake: they rebuild what cracked');
const tree = S.world.nodes.find(n => n.type === 'tree' && !n.dead && n.amount > 0 && n.isle === 0 && Math.hypot(n.x, n.z) < 13);
r = use('smite', 'fire', { x: tree.x, z: tree.z });
check(r.ok && S.fires.length > 0, 'wildfire: the trees catch');
let fought = false;
for (let i = 0; i < 60 && S.fires.length; i++) { run(S, 1); if (S.citizens.some(c => c.state === 'douse')) fought = true; }
check(fought, 'wildfire: people run to fight it');
check(S.fires.length === 0, 'wildfire: it goes out within a minute');
a = adults()[4];
r = use('smite', 'madness', { id: a.id });
check(r.ok && a.state === 'mad', 'madness: they go mad');
run(S, 40);
check(!A.getC(S, a.id) || (!(a.madT > 0) && a.state !== 'mad'), 'madness: it wears off, or it killed them first (' + a.madT + ' ' + a.state + ' ' + (A.getC(S, a.id) ? 'alive' : 'dead') + ')');
const pop0 = S.citizens.length;
const far = S.world.nodes.find(n => n.type === 'rock' && n.isle === 0 && !n.dead) || { x: 8, z: 8 };
r = use('smite', 'meteor', { x: far.x + 1, z: far.z });
run(S, 3);
check(r.ok && S.meteors.length === 0, 'meteor: it falls and lands');
for (const f of S.fires) f.t = 0; run(S, 2);

// CREATE
a = adults()[0];
r = use('create', 'idol', { x: a.x + 3, z: a.z + 3, bel: 2 });
if (!r.ok) r = use('create', 'idol', { x: a.x - 3, z: a.z + 3, bel: 2 });
const idol = S.buildings.find(b => b.type === 'idol');
check(r.ok && idol && idol.built && idol.k === 2, 'idol: stands at once and holds an idea');
if (idol) {
  const v = adults().find(c => c.title !== 'leader'); v.b = [0.1, 0.1, 0.05, 0.1]; v.dom = -1;
  for (let i = 0; i < 40; i++) { v.x = idol.x + 1.5; v.z = idol.z; v.state = 'idle'; v.t = 5; run(S, 1); }
  check(v.b[2] > 0.2, 'idol: lingering near it changes what you believe (' + v.b[2].toFixed(2) + ')');
}
const shops0 = S.buildings.filter(b => b.type === 'shop').length;
let shopOk = false;
for (const [dx, dz] of [[5, 2], [-5, 3], [3, -6], [-4, -5], [6, 6], [-7, 1]]) { if (use('create', 'shop', { x: dx, z: dz }).ok) { shopOk = true; break; } }
const sh = S.buildings.filter(b => b.type === 'shop');
check(!shopOk || (sh.length > shops0 && A.getC(S, sh[sh.length - 1].owner)), 'shop: blueprint placed with an owner' + (shopOk ? '' : ' (no room; all three may exist)'));

// INSPIRE moods
const moods = ['joy', 'rage', 'terror', 'wonder', 'ambition', 'genius', 'doubt', 'mercy'];
for (const k of moods) {
  const c = adults().find(c => c.dom >= 0 && c.state !== 'ko') || adults()[0];
  const ins0 = S.res.insight;
  r = use('inspire', k, { id: c.id });
  const ok = r.ok && (k !== 'genius' || S.res.insight > ins0) && (k !== 'joy' || c.state === 'dance') && (k !== 'terror' || c.state === 'flee');
  check(ok, 'inspire ' + k + (r.msg ? ': ' + r.msg : ''));
  run(S, 3);
}
r = use('inspire', 'b2', { id: adults()[0].id });
check(r.ok && (adults()[0].inspired || adults()[0].b[3] > 0.6), 'inspire a belief still makes a prophet (or a Kin shrugs it off)');

// INTERVENE
a = adults().find(c => c.state !== 'ko');
const target = S.world.nodes.find(n => n.type === 'rock' && !n.dead && n.amount > 0 && n.isle === 0);
r = use('intervene', 'send', { id: a.id, x: target.x + 1, z: target.z });
check(r.ok && a.state === 'sent', 'send: they set off');
let arrived = false;
for (let i = 0; i < 30 && !arrived; i++) { run(S, 1); if (a.state !== 'sent') arrived = true; }
check(arrived, 'send: they arrive and get on with something (' + a.state + ')');
r = use('intervene', 'summon', { x: 0, z: 0 });
check(r.ok && S.citizens.filter(c => c.state === 'crowd').length >= 2, 'summon: people walk to one spot');
const rel0 = (() => { let s = 0; for (const c of S.citizens) for (const k in c.rel) s += c.rel[k]; return s; })();
run(S, 25);
const rel1 = (() => { let s = 0; for (const c of S.citizens) for (const k in c.rel) s += c.rel[k]; return s; })();
check(rel1 > rel0, 'summon: the meeting brings them closer');
r = use('intervene', 'scatter', { x: adults()[0].x, z: adults()[0].z });
check(r.ok && S.citizens.some(c => c.state === 'flee'), 'scatter: they run from the spot');
run(S, 4);
a = adults()[1];
r = use('intervene', 'exile', { id: a.id });
check(r.ok && a.state === 'hermit' && !a.fac && !a.job, 'exile: cast out of everything');

// FATE pairs
const fresh2 = () => adults().filter(c => c.state !== 'hermit' && c.state !== 'ko');
let [p, q] = fresh2().filter(c => !c.elder);
if (A.kin(p, q) || p.mate === q.id) q = fresh2().find(c => c !== p && !A.kin(p, c) && !c.elder && p.mate !== c.id);
r = use('fate', 'match', { id: p.id, id2: q.id });
check(r.ok && p.mate === q.id && q.mate === p.id, 'matchmake: a couple' + (r.msg ? ' (' + r.msg + ')' : ''));
[p, q] = fresh2().slice(2, 4);
r = use('fate', 'friend', { id: p.id, id2: q.id });
check(r.ok && p.rel[q.id] >= 0.7, 'befriend');
r = use('fate', 'feud', { id: p.id, id2: q.id });
check(r.ok && p.rel[q.id] <= -0.65 && q.rel[p.id] <= -0.65, 'feud');
r = use('fate', 'duel', { id: p.id, id2: q.id });
check(r.ok && p.state === 'fight' && q.state === 'fight', 'duel: they fight');
run(S, 15);
[p, q] = fresh2().slice(4, 6);
p.b = [0, 0, 0.9, 0]; p.dom = 2; q.b = [0.5, 0, 0, 0]; q.dom = 0;
const dist = () => p.b.reduce((s, v, k) => s + Math.abs(v - q.b[k]), 0), d0 = dist();
r = use('fate', 'mentor', { id: p.id, id2: q.id });
check(r.ok && q.state === 'learn', 'mentor: the apprentice follows');
run(S, 50);
check(dist() < d0 * 0.7, 'mentor: the apprentice comes to think like the teacher (' + d0.toFixed(2) + ' -> ' + dist().toFixed(2) + ')');
[p, q] = fresh2().slice(0, 2);
const pb = p.b.slice(), qb = q.b.slice(), pm = p.mem.length, qm = q.mem.length, pc = p.coin, qc = q.coin;
r = use('fate', 'swap', { id: p.id, id2: q.id });
check(r.ok && p.b[0] === qb[0] && q.b[0] === pb[0] && p.coin === qc && q.coin === pc && p.mem.length === qm + 1, 'swap souls: beliefs, coin and memories trade places');

// FATE groups: pull six people into a circle first
// a quiet spot nobody else is standing near
let G = { x: 3, z: 3 };
for (let i = 0; i < 400; i++) { const ang = i * 2.4, rr = 4 + (i % 9); const gx = Math.sin(ang) * rr, gz = Math.cos(ang) * rr; if (Math.hypot(gx, gz) < 14 && !S.citizens.some(c => Math.hypot(c.x - gx, c.z - gz) < 7)) { G = { x: gx, z: gz }; break; } }
const ring = fresh2().slice(0, 6);
ring.forEach((c, i) => { c.x = G.x + Math.sin(i) * 1.5; c.z = G.z + Math.cos(i) * 1.5; c.isle = 0; c.state = 'idle'; c.t = 30; });
const b01 = ring[0].rel[ring[1].id] || 0;
r = use('fate', 'bond', G);
check(r.ok && ring[0].rel[ring[1].id] >= Math.min(1, b01 + 0.29), 'bond: the circle grows close');
r = use('fate', 'unite', G);
const facs = new Set(ring.filter(c => A.getC(S, c.id) && A.adult(c)).map(c => c.fac));
check(r.ok && facs.size === 1 && [...facs][0], 'unite: one faith, one faction' + (r.msg ? ' (' + r.msg + ')' : ''));
ring.forEach((c, i) => { c.x = G.x + Math.sin(i) * 1.5; c.z = G.z + Math.cos(i) * 1.5; c.state = 'idle'; c.t = 30; c.b = i % 2 ? [0.9, 0, 0, 0] : [0, 0, 0, 0.9]; c.dom = i % 2 ? 0 : 3; });
const before = { cross: ring[0].rel[ring[1].id] || 0, same: ring[0].rel[ring[2].id] || 0 };
r = use('fate', 'divide', G);
check(r.ok && (ring[0].rel[ring[1].id] || 0) <= Math.max(-1, before.cross - 0.3) + 1e-9 && (ring[0].rel[ring[2].id] || 0) === before.same, 'divide: two camps that resent each other');
S.party = null; S.war = null;
r = use('fate', 'festival', { x: 0, z: 0 });
check(r.ok && S.party && S.citizens.some(c => c.state === 'dance'), 'festival: everyone dances');
run(S, 25); S.party = null;
// war needs two factions: everyone on the home island splits into two camps, far apart, and each camp unites
const camp = S.citizens.filter(c => A.adult(c) && !c.boat && c.set === 1 && c.isle === 0);
camp.forEach((c, i) => { const L = i % 2; c.x = (L ? 9 : -9) + Math.sin(i) * 1.2; c.z = Math.cos(i) * 1.2; c.state = 'idle'; c.t = 30; c.b = L ? [0.9, 0, 0, 0] : [0, 0, 0, 0.9]; c.dom = L ? 0 : 3; });
S.citizens.filter(c => !A.adult(c) && c.isle === 0).forEach(c => { c.x = 0; c.z = 3; });
const u1 = use('fate', 'unite', { x: 9, z: 0 }), u2 = use('fate', 'unite', { x: -9, z: 0 });
check(u1.ok && u2.ok, 'unite twice: two rival faiths (' + u1.msg + ' / ' + u2.msg + ')');
for (let i = 0; i < 120 && S.war; i++) run(S, 1);
r = use('fate', 'war', { x: 0, z: 0 });
check(r.ok && S.war, 'war: two factions go to war' + (r.msg ? ' (' + r.msg + ')' : ''));
run(S, 60);
check(!S.war, 'war: it ends');

// FATE omens
r = use('fate', 'eclipse', {});
check(r.ok && S.eclipseT > 0 && S.citizens.some(c => c.state === 'awe'), 'eclipse: everyone stops and stares');
run(S, 25);
check(S.eclipseT === 0, 'eclipse: the sun comes back');
const ins1 = S.res.insight;
r = use('fate', 'comet', {});
check(r.ok && S.res.insight > ins1, 'comet: insight');
const n1 = S.citizens.length;
r = use('fate', 'stranger', { x: 10, z: 0 });
const sgr = S.citizens[S.citizens.length - 1];
check(r.ok ? S.citizens.length === n1 + 1 && sgr.inspired && sgr.state === 'preach' : /FULL/.test(r.msg), 'stranger: walks out of the sea preaching' + (r.msg ? ' (' + r.msg + ')' : ''));

// every tool in the palette has an implementation
let missing = [];
for (const fam in A.TOOLS) for (const t of A.TOOLS[fam]) {
  const rr = A.useTool(S, fam, t.k, { x: 2, z: 2, id: adults()[0].id, id2: adults()[1].id, bel: 1 });
  S.events.length = 0;
  if (!rr || (rr.ok === false && /UNKNOWN/.test(rr.msg || ''))) missing.push(fam + ':' + t.k);
}
check(!missing.length, 'every tool answers (' + (missing.join(', ') || 'all') + ')');
check(sane(S), 'state is sane after the tour');

// save and reload with fires, sickness and idols in the world
use('smite', 'plague', { id: adults()[0].id });
const t2 = S.world.nodes.find(n => n.type === 'tree' && !n.dead && n.amount > 0 && n.isle === 0);
use('smite', 'fire', { x: t2.x, z: t2.z });
const idols = S.buildings.filter(b => b.type === 'idol').length;
const S2 = A.deserialize(A.serialize(S));
const idols2 = S2.buildings.filter(b => b.type === 'idol').length;
run(S2, 30);
check(sane(S2) && idols2 === idols && S2.god && S2.prayers, 'save and reload mid-plague and mid-fire (idols kept: ' + idols2 + '/' + idols + ')');

// soak: random tools for 20 minutes of island time
const fams = Object.keys(A.TOOLS);
let errs = 0;
const W = A.newSim(seed + 1, false); W.freeCycles = true;
for (let m = 0; m < 20 * 60; m++) {
  if (m % 4 === 0) {
    const fam = fams[(Math.random() * fams.length) | 0], L = A.TOOLS[fam], t = L[(Math.random() * L.length) | 0];
    if (t.mode === 'drag') continue;
    if (t.k === 'meteor' && Math.random() < 0.7) continue;
    const cs = W.citizens, c1 = cs[(Math.random() * cs.length) | 0], c2 = cs[(Math.random() * cs.length) | 0];
    const x = (Math.random() - 0.5) * 26, z = (Math.random() - 0.5) * 26;
    try { A.useTool(W, fam, t.k, { x: c1 && Math.random() < 0.6 ? c1.x : x, z: c1 && Math.random() < 0.6 ? c1.z : z, id: c1 && c1.id, id2: c2 && c2.id, bel: (Math.random() * 4) | 0 }); }
    catch (e) { errs++; if (errs < 4) console.log('  error in ' + fam + ':' + t.k + ': ' + e.stack.split('\n').slice(0, 3).join(' | ')); }
  }
  try { for (let i = 0; i < 20; i++) A.simStep(W, A.SIM_DT); } catch (e) { errs++; if (errs < 4) console.log('  error in step: ' + e.stack.split('\n').slice(0, 4).join(' | ')); }
  W.events.length = 0;
}
check(!errs, 'soak: 20 minutes of random tools without an error (' + errs + ')');
check(sane(W), 'soak: state is sane (' + W.citizens.length + ' alive, ' + W.stats.deaths + ' died, ' + W.buildings.length + ' buildings)');
console.log(fails ? 'FAILED ' + fails : 'ALL OK');
process.exit(fails ? 1 : 0);
