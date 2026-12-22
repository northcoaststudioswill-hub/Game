// round 25: co-op touches on existing systems: outings your partner tags along on, a hello for the partner standing by,
// speech balloons hidden per split-screen view
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { Friends } = await import(W + '/sim/friends.js'); const { Reactions } = await import(W + '/sim/reactions.js'); const { Dialogue } = await import(W + '/ui/dialogue.js');
const fs = await import('fs');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const mk = (id, x, z) => { const n = { id, def: { id, name: id, look: {} }, pos: new THREE.Vector3(x, 0, z), yaw: 0, speed: 0, visible: true, lod: 0, loc: 'world', activity: 'stroll', played: [], anim: { action: null, play(a) { n.played.push(a); } }, ch: { root: { visible: true, add() {} }, face: { expression: 'neutral' } } }; return n; };
const pl = (slot, name, x, z) => ({ slot, name, pos: new THREE.Vector3(x, 0, z), yaw: 0, loc: 'world', mode: 'foot', anim: { action: null, play() {} }, rec: { journal: [], pin: null } });
const A = pl(0, 'Will', 0, 0), B = pl(1, 'Erin', 2, 0);
// outings
const gains = [], toasts = [], banners = [], mem = [];
const g = { state: { day: 4, hour: 12 }, players: [A, B], partnerOf: (p) => (p === A ? B : A), toast: (p, t) => toasts.push([p.name, t]), banner: (p, a, b) => banners.push([p.name, b]), audio: { sfx() {} }, dialogue: { close() {} },
  npcs: { rec: () => ({ friendship: [4, 4] }), befriend: (id, s, v) => gains.push([s, v]), remember: (id, t) => mem.push(t), resume() {} }, world: { buildings: {} } };
const F = Object.create(Friends.prototype); F.game = g; F.comps = []; g.state.friends = {};
const n = mk('bettina', 1, 1); n.def.name = 'Bettina Bun';
F.start(A, n, 'walk');
ok(toasts.some(([w, t]) => w === 'Erin' && /Will/.test(t) && /Come along/.test(t)), 'when you head out with someone, your partner hears about it and can tag along');
const c = F.comps[0]; F.end(c, 'done');
const forE = gains.filter(([s]) => s === 1), forW = gains.filter(([s]) => s === 0);
ok(forW.length === 1 && forE.length === 1 && forE[0][1] < forW[0][1] && forE[0][1] > 0, 'partner who came along gets friendship too, a bit less than the one who asked');
ok(B.rec.journal[0] && /Will/.test(B.rec.journal[0].text) && banners.some(([w]) => w === 'Erin') && /Will, Erin/.test(mem[mem.length - 1]), 'it goes in both journals, both get a thank-you, and they remember all three of you');
ok(g.state.friends.hang['bettina:1'] === 4, 'and it counts as the partner\'s outing for the day too');
gains.length = 0; B.pos.set(50, 0, 0); F.start(A, n, 'walk'); F.end(F.comps[0], 'done');
ok(gains.length === 1 && gains[0][0] === 0, 'a partner far away gets nothing from an outing they missed');
// a hello for the partner standing by
const said = []; const D = Object.create(Dialogue.prototype); B.pos.set(2, 0, 0);
const rec = { met: { 0: true }, memories: [], friendship: [4, 4] };
D.game = { state: { story: 0, day: 4, hour: 12 }, partnerOf: g.partnerOf, reactions: { say: (nn, t) => said.push(t) }, toast() {}, audio: { sfx() {} }, story: { onTalk: () => false }, npcs: { rec: () => rec, keepsake: () => null, befriend() {} }, lives: null };
D.npcOptions = () => {}; D.hearts = () => '';
const k = mk('kit', 0, 1.5); k.def.lines = { greet: ['Hello!'], work: ['Busy day.'] }; k.def.role = 'Mechanic';
D.open(A, k); k.talkingTo = null; A.dialog = null; D.open(A, k);
ok(said.length === 1 && /Erin|Both/.test(said[0]), 'your partner standing by gets a hello in a balloon, once a day (' + said[0] + ')');
// split-screen balloons
const R = Object.create(Reactions.prototype); const r1 = mk('r1', 0, 0); r1.say = { visible: true }; r1.sayT = 2; R.game = { npcs: { list: [r1] } };
const near = { position: new THREE.Vector3(1, 0, 0) }, far = { position: new THREE.Vector3(9, 0, 0) };
R.perView(near); const v1 = r1.say.visible; R.perView(far); const v2 = r1.say.visible;
ok(v1 === false && v2 === true, 'a balloon hides only in the view whose camera is right up close; your partner\'s view still shows it');
const gsrc = fs.readFileSync(W + '/game/game.js', 'utf8');
ok(gsrc.includes('this.reactions.perView(v.cam)'), 'each split-screen view sets balloons for its own camera before drawing');
const ls = fs.readFileSync(W + '/sim/lives.js', 'utf8') + fs.readFileSync(W + '/sim/asks.js', 'utf8');
ok(!ls.includes('n.say.visible') && ls.includes('n.sayT > 0'), 'other systems check whether someone is talking, not whether the last view showed it');
console.log(pass, 'pass', fail, 'fail');
