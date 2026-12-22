// round 23: people sitting down stay sitting, rain chats happen under awnings, indoor regulars talk, spots aren't
// written off because someone stopped for a chat on the way
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { seated, settled } = await import(W + '/sim/npcs.js'); const { Chatter } = await import(W + '/sim/chatter.js'); const { TownLife } = await import(W + '/sim/townlife.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const mk = (id, x, z) => { const n = { id, def: { id, name: id, look: {} }, pos: new THREE.Vector3(x, 0, z), yaw: 0, speed: 0, visible: true, lod: 0, loc: 'world', activity: 'stroll', played: [], anim: { action: null, play(a) { n.played.push(a); } }, ch: { root: { visible: true }, face: { expression: 'neutral' } } }; return n; };
const bench = (n) => { n.activity = 'sit'; n.poi = { phase: 'do', s: { kind: 'bench' } }; return n; };
const shelter = (n) => { n.poi = { phase: 'do', s: { kind: 'shelter' } }; return n; };
// who counts as seated / settled
ok(seated(bench(mk('a', 0, 0))) && settled(bench(mk('a', 0, 0))), 'someone on a bench is seated');
const goer = mk('g', 0, 0); goer.activity = 'sit'; goer.poi = { phase: 'go', s: { kind: 'bench' } };
ok(!seated(goer) && !settled(goer), 'someone still walking to the bench is not');
const guest = mk('h', 0, 0); guest.activity = 'sit'; guest.insideSeat = {}; ok(seated(guest), 'a guest in a seat indoors is seated');
ok(!seated(shelter(mk('s', 0, 0))) && settled(shelter(mk('s', 0, 0))), 'someone under an awning is settled but standing');
// who is free to chat, and from where
const wx = { now: { rain: 0 } };
const g = { scene: new THREE.Scene(), weather: wx, npcs: { list: [] }, players: [], state: { hour: 12, story: 0, flags: {}, settings: {} } };
const C = new Chatter(g);
ok(C.free(mk('w', 0, 0)), 'dry weather: anyone out walking can stop for a chat');
wx.now.rain = 0.8;
ok(!C.free(mk('w', 0, 0)) && C.free(shelter(mk('s', 0, 0))), 'in the rain only people sheltering under an awning chat');
wx.now.rain = 0;
const g1 = mk('g1', 0, 0), g2 = mk('g2', 1, 0); for (const q of [g1, g2]) { q.activity = 'sit'; q.insideSeat = {}; q.inside = 'cafe'; q.loc = 'cafe'; }
ok(!C.free(g1), 'indoors, nobody chats when no player is there to see');
g.players = [{ loc: 'cafe', pos: new THREE.Vector3() }];
ok(C.free(g1) && C.reach(g1, g2), 'with a player inside, two regulars at the same table can talk');
const keeper = mk('k', 0, 0); keeper.loc = 'cafe'; keeper.inside = 'cafe'; keeper.activity = 'work'; ok(!C.free(keeper), 'the keeper behind the counter keeps working');
const far1 = bench(mk('f1', 0, 0)), far2 = bench(mk('f2', 3.5, 0));
ok(!C.reach(far1, far2), 'two people on benches 3.5 m apart do not call across to each other');
ok(C.reach(far1, mk('w', 3.5, 0)), 'someone walking by can stop to talk to a person on a bench');
ok(!C.reach(mk('a', 0, 0), g1), 'people in different places never chat');
// a chat with someone on a bench: they don't swivel on the seat, and the bubble sits over a seated head
const s1 = bench(mk('s1', 0, 0)), w1 = mk('w1', 1.5, 0); s1.yaw = 2; w1.yaw = 0; g.players = [];
C.start(s1, w1); const c = C.chats[0]; c.speaker = s1; c.turn = 5;
C.update(0.1);
ok(s1.yaw === 2 && w1.yaw !== 0, 'the seated one stays facing the way the bench faces; the other turns to them');
ok(Math.abs(c.bub.position.y - 1.95) < 0.06, 'the bubble floats over a seated head, not a standing one');
wx.now.rain = 0.8; C.update(0.1);
ok(!C.chats.length && !s1.chatWith && !w1.chatWith, 'when rain starts, a chat out in the open breaks up');
// rain or night: no 'lovely day' talk
const sunny = (h, rain) => { g.state.hour = h; wx.now.rain = rain; let n = 0; for (let i = 0; i < 300; i++) { const a = mk('a', 0, 0), b = mk('b', 1, 0); C.start(a, b); const cc = C.chats.pop(); if (cc.topic[0].includes('🌤️')) n++; } return n; };
ok(sunny(12, 0) > 0 && sunny(12, 0.8) === 0 && sunny(23, 0) === 0, 'fine-weather talk only on a fine day, in daylight');
// someone stopped on the way to a bench for a long chat doesn't get the bench marked unreachable
const T = new TownLife({ npcs: { list: [], destination: () => ({}), rec: () => ({ employer: true }) }, players: [], weather: wx }); T.spots = []; T.probeI = 0; T.petsAndPeople = () => {}; wx.now.rain = 0;
const n = mk('n', 0, 0); n.entry = ['x', 'park', 'sit']; const s = { kind: 'bench', x: 10, z: 0, seat: { x: 10, y: 0, z: 0 }, dur: [10, 20] }; const d = {};
n.dest = d; n.poi = { s, d, entry: n.entry, phase: 'go', t: 0, dur: 20 }; n.chatWith = mk('o', 1, 0); T.game.npcs.list = [n];
for (let i = 0; i < 300; i++) T.update(0.1);
ok(n.poi && !s.bad && n.poi.t === 0, 'thirty seconds chatting on the way to a bench: still going there, bench not written off');
n.chatWith = null; for (let i = 0; i < 80; i++) T.update(0.1);
ok(!n.poi && s.bad === 1, 'actually stuck for a while (no chat): they still give up on it as before');
console.log(pass, 'pass', fail, 'fail');
