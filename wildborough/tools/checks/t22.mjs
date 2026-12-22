// round 22: residents keep their distance, say goodbye, and follow you with their eyes
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { NPCs } = await import(W + '/sim/npcs.js'); const { Chatter } = await import(W + '/sim/chatter.js'); const { Dialogue } = await import(W + '/ui/dialogue.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const mk = (id, x, z, speed = 0) => ({ id, def: { id, name: id, look: {} }, pos: new THREE.Vector3(x, 0, z), speed, visible: true, lod: 0, loc: 'world', played: [], anim: { action: null, play(a) { this.owner.played.push(a); } }, ch: { face: { expression: 'neutral' } } });
const fix = (n) => { n.anim.owner = n; return n; };
// separation
let a = fix(mk('a', 0, 0, 1.3)), b = fix(mk('b', 0.3, 0, 0));
NPCs.prototype.separate.call({ list: [a, b] });
ok(Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) > 0.65 && b.pos.x === 0.3, 'a walker steps round someone standing still, who stays put');
a = fix(mk('a', 0, 0, 1.3)); b = fix(mk('b', 0.2, 0, 1.3)); NPCs.prototype.separate.call({ list: [a, b] });
ok(Math.abs(a.pos.x + 0.23) < 0.01 && Math.abs(b.pos.x - 0.43) < 0.01, 'two walkers share the step aside');
a = fix(mk('a', 0, 0, 0)); b = fix(mk('b', 0.3, 0, 0)); NPCs.prototype.separate.call({ list: [a, b] });
ok(a.pos.x === 0 && b.pos.x === 0.3, 'two seated or standing neighbours are left alone');
a = fix(mk('a', 0, 0, 1)); b = fix(mk('b', 0.3, 0, 0)); b.loc = 'cafe'; NPCs.prototype.separate.call({ list: [a, b] });
ok(a.pos.x === 0, 'residents in different places never push each other');
// goodbyes after a chat
const scene = new THREE.Scene(); const g = { scene, npcs: { list: [] }, players: [], state: { hour: 12, story: 0, flags: {}, settings: {} } };
const C = new Chatter(g);
const run = (rivals, t, pulled) => { const x = fix(mk('x', 0, 0)), y = fix(mk('y', 1.5, 0)); const c = { a: x, b: y, t, rivals, bub: new THREE.Object3D() }; C.chats.push(c); if (pulled) x.talkingTo = { name: 'P1', pos: new THREE.Vector3(0, 0, 2) }; C.end(c); return [x, y]; };
let [x, y] = run(false, 9);
ok(['wave', 'nod'].includes(x.played[0]) && ['wave', 'nod'].includes(y.played[0]) && x.ch.face.expression === 'happy', 'friends wave or nod each other off with a smile');
[x, y] = run(true, 6); ok(x.played[0] === 'shrug' && y.played[0] === 'shrug', 'rivals part with a shrug');
[x, y] = run(false, 2); ok(!x.played.length, 'a chat cut short right away has no goodbye');
[x, y] = run(false, 6, true); ok(y.waitT > 1.9 && y.glanceAt === x.talkingTo && y.played[0] === 'nod', 'when a player pulls one aside, the other waits and watches the player');
// goodbye after talking with a player
const D = Object.create(Dialogue.prototype); D.game = { friends: { f: (id, s) => (id === 'pal' ? 6 : 0) }, npcs: { rec: () => ({ friendship: [0, 0] }) } };
const p = { slot: 0, pos: new THREE.Vector3(0, 0, 3) };
const pal = fix(mk('pal', 0, 0)), stranger = fix(mk('stranger', 0, 0));
D.farewell(p, pal); D.farewell(p, stranger);
ok(pal.played[0] === 'wave' && pal.ch.face.expression === 'happy' && pal.waitT > 1.9 && pal.glanceAt === p, 'a good friend waves, smiles and watches you go');
ok(stranger.played[0] === 'nod' && stranger.ch.face.expression === 'neutral' && stranger.waitT >= 1.2, 'a newcomer gets a polite nod and a short pause');
const sitter = fix(mk('pal', 0, 0)); sitter.activity = 'sit'; D.farewell(p, sitter); ok(sitter.played[0] === 'wave' && sitter.waitT > 0, 'someone seated waves from their seat (an upper-body wave) and watches you go');
console.log(pass, 'pass', fail, 'fail');
