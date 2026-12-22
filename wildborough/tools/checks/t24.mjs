// round 24: the townsfolk with two players: one hello for the pair, waiting your turn to talk, both hear a chat,
// the person you're talking to keeps their eyes on you
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { Reactions } = await import(W + '/sim/reactions.js'); const { Together, pairLine } = await import(W + '/sim/together.js');
const { Dialogue } = await import(W + '/ui/dialogue.js'); const { Chatter } = await import(W + '/sim/chatter.js');
const fs = await import('fs');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const mk = (id, x, z) => { const n = { id, def: { id, name: id, look: {} }, pos: new THREE.Vector3(x, 0, z), yaw: 0, speed: 0, visible: true, lod: 0, loc: 'world', activity: 'stroll', played: [], anim: { action: null, play(a) { n.played.push(a); } }, ch: { root: { visible: true, add() {} }, face: { expression: 'neutral' } } }; return n; };
const pl = (slot, name, x, z) => ({ slot, name, pos: new THREE.Vector3(x, 0, z), vel: new THREE.Vector3(), yaw: Math.PI, loc: 'world', mode: 'foot', grounded: true, anim: { action: null }, rec: { health: 5 } });
// hellos that fit the hour
let night = 0, morn = 0; for (let i = 0; i < 200; i++) { const l = pairLine(23, { name: 'A' }, { name: 'B' }); if (/Morning|Afternoon|Evening/.test(l)) night++; if (/Evening|Afternoon/.test(pairLine(9))) morn++; }
ok(!night && !morn, 'pair hellos never say morning at midnight or evening at breakfast');
// together.pairHello counts once a day per resident
const state = { day: 3, hour: 10, together: { t: 99999, lv: 0, spots: {}, greet: { day: -1, ids: [] } }, settings: {} };
const fr = {}; const npcs = { list: [], rec: (id) => ({ friendship: [fr[id] || 0, fr[id] || 0] }), befriend: (id, s, v) => { fr[id] = (fr[id] || 0) + v; }, remember() {} };
const T = Object.create(Together.prototype); T.game = { state, npcs };
const A = pl(0, 'Will', 0, 0), B = pl(1, 'Erin', 1.5, 0), r = mk('rosa', 0, 3);
T.pairHello(r, A, B); const after1 = fr.rosa; T.pairHello(r, A, B);
ok(after1 > 0 && fr.rosa === after1 && state.together.greet.ids.includes('rosa'), 'a pair hello from someone counts towards being close pals once a day');
// street hellos: walking past together gets one hello for both
const said = []; const R = Object.create(Reactions.prototype); Object.assign(R, { t: 200, scanT: 0, dancers: [], helpers: [], lastHp: [5, 5] });
R.say = (n, text) => said.push([n.id, text]);
R.game = { state: { hour: 10, day: 3 }, npcs: { list: [], rec: () => ({ friendship: [4, 4] }), befriend() {} }, players: [A, B], partnerOf: (p) => (p === A ? B : A), together: T, weather: { now: { rain: 0 } }, world: { height: () => 0 }, lives: null };
const m = mk('mabel', 0, 3); m.yaw = Math.PI; R.game.npcs.list = [m]; fr.mabel = 4;
for (const p of [A, B]) R.around(p, 0.2);
ok(said.length === 1 && /two|both|Will and Erin|pair|visitors/.test(said[0][1]), 'walking past together: one hello for the pair of you, not two (' + (said[0] || [])[1] + ')');
ok(m.rx.greet[0] === 200 && m.rx.greet[1] === 200, 'and neither of you gets a second hello a moment later');
said.length = 0; B.pos.set(30, 0, 0); m.rx = null; for (const p of [A]) R.around(p, 0.2);
ok(said.length === 1 && !/two|both/.test(said[0][1]), 'on your own you get your own hello');
// waiting your turn with someone
const D = Object.create(Dialogue.prototype); const toasts = [];
D.game = { toast: (p, t) => toasts.push([p.name, t]), friends: { f: () => 4 }, npcs: { rec: () => ({ friendship: [0, 0] }) } };
B.pos.set(1.5, 0, 0); const k = mk('kit', 0, 2); k.talkingTo = A;
D.open(B, k);
ok(k.nextUp === B && k.played[0] === 'nod' && /nod/.test(toasts[0][1]) && /next/.test(toasts[0][1]), 'try to talk while your partner is: a nod, and a promise you are next');
k.talkingTo = null; D.farewell(A, k);
ok(k.glanceAt === B && k.waitT >= 3 && toasts[1][0] === 'Erin' && /Your turn/.test(toasts[1][1]) && k.nextUp === null, 'when they finish, they turn to whoever was waiting');
const k2 = mk('kit2', 0, 2); D.farewell(A, k2); ok(k2.glanceAt === A, 'with nobody waiting, they watch the one leaving go, as before');
// both of you hear an overheard line
const caps = []; const g = { scene: new THREE.Scene(), weather: { now: { rain: 0 } }, npcs: { list: [] }, players: [A, B], state: { hour: 12, story: 0, flags: {}, settings: { captions: true } }, caption: (p, t) => caps.push(p.name) };
const C = new Chatter(g); C.overT = 0; const x = mk('x', 0, 2), y = mk('y', 1, 2); C.start(x, y); C.chats[0].t = 2; C.update(0.1);
ok(caps.includes('Will') && caps.includes('Erin') && caps.length === 2, 'both of you standing there hear the same overheard line');
// source checks for the npcs.js parts (full update needs the whole game)
const src = fs.readFileSync(W + '/sim/npcs.js', 'utf8');
ok(src.includes('const lp = n.talkingTo && n.talkingTo.loc === n.loc ? n.talkingTo'), 'the person you are talking to keeps their eyes on you, even if your partner is closer');
ok(src.includes("players.find((q) => q.loc === n.loc && (q.anim.action === 'wave'"), 'either of you can wave and get a wave back, not just whoever is closest');
console.log(pass, 'pass', fail, 'fail');
