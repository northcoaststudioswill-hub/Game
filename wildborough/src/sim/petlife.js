// Pets with days of their own. When a resident is busy or indoors, their dog or cat goes about its business: visits a friend across town, tears
// round the square with whoever's up for it (yours too), naps in the sun, sits by the café looking thin, creeps up on pigeons. Now and then one
// pinches something and makes off with it; two of you can corner it, one is a chase.
// Your own pets notice who gets the attention: stroke somebody else's dog and yours will be there, being better at it. A bored dog brings the ball.
import * as THREE from 'three';
import { M } from '../render/materials.js';
import { firstName } from '../core/names.js';
import { makeBubble, setBubble } from './bubbles.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a);
const TEMPER = { Bun: { play: 1.4, beg: 2, pinch: 1.6 }, 'Sir Whiskers': { nap: 1.6, stalk: 1.2, pinch: 0.5 }, Sprocket: { play: 1.8, pinch: 1.8 }, Marmalade: { stalk: 1.6, nap: 1.2, pinch: 1 }, Skipper: { play: 1.5, visit: 1.6 }, Bramble: { visit: 1.4, play: 1.3, pinch: 1.2 }, Pudding: { nap: 2, beg: 1.8 } };
const PALS = { 'Marmalade|Sprocket': 0.7, 'Bun|Skipper': 0.6, 'Bramble|Sprocket': 0.5, 'Bun|Sir Whiskers': -0.7, 'Pudding|Skipper': 0.4, 'Bramble|Marmalade': -0.5 };
const SWAG = [['a sausage', '#B5533C', [2.2, 0.7, 0.7]], ['a bun', '#D9A05B', [1.3, 1, 1.3]], ['a glove', '#3E7C86', [1.6, 0.5, 1.2]], ['a sock', '#E7E0D0', [2, 0.6, 0.8]], ['somebody\'s list', '#FAF6EE', [1.7, 0.15, 1.3]], ['a paintbrush', '#C98A3C', [3, 0.35, 0.35]]];
const OI = ['Oi! {pet}! That\'s mine!', 'Come back with that, {pet}!', '{pet}! Drop it! DROP it!', 'I only put it down for a second!'];
const THANKS = ['You got it! It\'s a bit wet. It\'s fine. I\'ll boil it.', 'My hero. {pet}, I am very disappointed in you. Look at that face. I\'m not disappointed.', 'Thank you! That animal has more pockets than I do.', 'Back in one piece! Well. Two pieces. Thank you!'];

export class PetLife {
  constructor(game) { this.game = game; this.t = 0; this.tick = 0; this.chases = []; this.pinch = null; this.jel = {}; game.interactions.add({ id: 'pinched', pos: () => { const P = this.pinch; return P ? P.q.pos : null; }, r: 1.7, prio: 1, label: () => (this.pinch ? `Get ${this.pinch.what[0]} off ${this.pinch.q.name}` : null), act: (p) => this.caught(p) }); }
  get D() { const st = this.game.state; return st.petPals || (st.petPals = {}); }
  key(a, b) { return a < b ? `${a}|${b}` : `${b}|${a}`; }
  pals(a, b) { const k = this.key(a, b); return this.D[k] !== undefined ? this.D[k] : PALS[k] !== undefined ? PALS[k] : 0.2; }
  warm(a, b, n) { const k = this.key(a, b); this.D[k] = Math.max(-1, Math.min(1, Math.round((this.pals(a, b) + n) * 100) / 100)); }
  name(o) { return o.name || o.rec.name; }
  kind(o) { return o.kind || o.rec.look.kind; }
  bubble(q, e, s = 2) { if (!q.lb) { q.lb = makeBubble(0.5); q.lb.position.set(0, (q.view.height || 0.6) + 0.35, 0); q.view.root.add(q.lb); } setBubble(q.lb, e); q.lbT = s; }
  /** Is this resident's pet off the hook: its person settled somewhere, or indoors, in daylight, in the dry? */
  loose(q) { const g = this.game, n = g.npcs.byId[q.owner], h = g.state.hour; return !!n && h > 8 && h < 20 && !(g.weather && g.weather.now.rain > 0.3) && q.view.root.visible && !g.npcPets.lost(q) && (!n.visible || n.loc !== 'world' || n.away || n.speed < 0.2 || !!n.dest && hyp(n.dest.x - n.pos.x, n.dest.z - n.pos.z) < 14 && hyp(n.pos.x - q.pos.x, n.pos.z - q.pos.z) < 40); }
  /** Where a resident's pet wants to be instead of at heel, or null. Called by sim/npcpets.js every frame. */
  plan(q, dt) {
    const L = q.life; if (!L) return null; L.t -= dt; const over = () => { q.life = null; q.lifeCd = this.t + rnd(5, 16); return null; }; if (L.kind !== 'pinch' && (L.t < 0 || !this.loose(q))) return over();
    const at = (x, z) => hyp(x - q.pos.x, z - q.pos.z);
    if (L.kind === 'chase') return L.goal ? { x: L.goal.x, z: L.goal.z, spd: L.goal.spd, stop: 0.4, state: 'zoom', idle: L.pose || 'bow' } : { x: q.pos.x, z: q.pos.z, spd: 1, stop: 9, idle: L.pose || 'happy' };
    if (L.kind === 'visit') { const o = L.o; if (!this.loose(o) || o.life && o.life.kind !== 'chase') return over(); if (at(o.pos.x, o.pos.z) < 2) { q.life = null; this.meet(q, o); return null; } return { x: o.pos.x, z: o.pos.z, spd: 2.7, stop: 1.2, idle: 'sniff' }; }
    if (L.kind === 'stalk') { if (!L.b || L.b.mode !== 'ground') { q.state = 'pounce'; q.stateT = 0.8; return over(); } return { x: L.b.pos.x, z: L.b.pos.z, spd: 0.85, stop: 0.7, state: 'stalk', idle: 'pounce' }; }
    if (L.kind === 'pinch') return this.flee(q, L);
    const there = at(L.x, L.z) < 0.8; if (there && !L.there) { L.there = true; if (L.kind === 'beg') this.bubble(q, '🍖', 3); } if (there && L.kind === 'beg' && L.t < 6 && !L.fed) { L.fed = true; const n = this.game.npcs.list.find((x) => x.visible && x.loc === 'world' && !x.talkingTo && hyp(x.pos.x - q.pos.x, x.pos.z - q.pos.z) < 4.5); if (n) { if (!n.anim.action) n.anim.play('interact', 1); if (this.game.reactions && Math.random() < 0.6) this.game.reactions.say(n, pick(['Oh, go on then. One crust.', 'Don\'t look at me like that. Fine.', `You've eaten, ${q.name}. I SAW you eat.`]), 2.6); this.bubble(q, '😋', 2.4); L.pose = 'eat'; } else L.pose = 'lie'; }
    return { x: L.x, z: L.z, spd: q.kind === 'cat' ? 1.5 : 2, stop: 0.5, idle: L.pose };
  }
  /** Two pets come face to face with time on their hands. */
  meet(a, b) {
    const v = this.pals(this.name(a), this.name(b)), g = this.game; if (v < -0.2) { const c = this.kind(a) === 'cat' ? a : b, o = c === a ? b : a; if (!c.rec) { c.state = this.kind(c) === 'cat' ? 'hiss' : 'bark'; c.stateT = 1.6; } this.kind(c) === 'cat' ? g.pets.hiss() : g.pets.voice('dog', c.pos, 0.5, true); this.bubble(c, '💢', 1.8); if (!o.rec) { o.state = 'sit'; o.stateT = 3; } this.warm(this.name(a), this.name(b), 0.05); for (const x of [a, b]) x.lifeCd = this.t + 25; return; }
    this.chase(a, b);
  }
  chase(a, b) { const x = (a.pos.x + b.pos.x) / 2, z = (a.pos.z + b.pos.z) / 2, C = { a, b, x, z, t: rnd(11, 17), it: Math.random() < 0.5 ? a : b, ang: Math.random() * 6, swap: 0, dir: 1 }; for (const o of [a, b]) if (!o.rec) o.life = { kind: 'chase', t: 30 }; else { o.goal = null; o.settle = false; } this.chases.push(C); this.game.pets.voice(this.kind(a), a.pos, 0.6); this.bubble(a, '❗', 1.2); }
  runChase(C, dt) {
    const g = this.game, { a, b } = C; C.t -= dt; C.swap -= dt; const bad = (o) => (o.rec ? o.loc !== 'world' || o.task || o.loot || o.settle || o.agil || o.show : !o.life || o.life.kind !== 'chase' || !this.loose(o));
    if (C.t < 0 || bad(a) || bad(b)) { C.gone = true; for (const o of [a, b]) { if (o.rec) { if (!bad(o)) { o.goal = null; o.state = 'bow'; o.stateT = 1.6; o.rec.needs.fun = Math.min(1, o.rec.needs.fun + 0.25); } } else if (o.life && o.life.kind === 'chase') { o.life = null; o.lifeCd = this.t + rnd(14, 30); o.state = this.kind(o) === 'cat' ? 'loaf' : 'lie'; o.stateT = 5; } } if (C.t < 0) { this.warm(this.name(a), this.name(b), 0.08); this.bubble(a, '💛', 1.8); const m = a.rec ? a : b.rec ? b : null, o = m === a ? b : a; if (m && !o.rec && !(this.D.met || (this.D.met = {}))[this.key(this.name(a), this.name(b))]) { this.D.met[this.key(this.name(a), this.name(b))] = 1; const p = g.pets.leaderOf(m); if (p) g.toast(p, `🐾 ${m.rec.name} has made a friend: ${o.name}, ${firstName(o.owner)}'s ${o.kind}.`); if (g.chronicle) g.chronicle.note('🐾', `${m.rec.name} and ${o.name} are friends now.`, true); } } return; }
    const run = C.it === a ? b : a, it = C.it, d = hyp(a.pos.x - b.pos.x, a.pos.z - b.pos.z), away = Math.atan2(run.pos.x - C.x, run.pos.z - C.z); C.ang = away + C.dir * 0.95; if (Math.random() < dt * 0.35) C.dir = -C.dir;
    if (d < 1.05 && C.swap < 0) { C.it = run; C.swap = 1.1; C.dir = -C.dir; g.pets.voice(this.kind(run), run.pos, 0.4, true); this.bubble(run, pick(['😆', '❗', '🎵']), 1); }
    const go = (o, x, z, spd) => { if (o.rec) { if (o.state !== 'walk') { o.state = 'walk'; o.stateT = 0; } o.goal = { x, z, state: 'walk', spd, then: 'idle', hold: 0.05, far: true }; } else o.life.goal = { x, z, spd }; if (o.rec) o.zoom = 0.5; }; go(run, C.x + Math.sin(C.ang) * 3.7, C.z + Math.cos(C.ang) * 3.5, 4.4); if (C.swap < 0) go(it, run.pos.x + Math.sin(run.yaw) * 1.7, run.pos.z + Math.cos(run.yaw) * 1.7, 5.8); else go(it, it.pos.x, it.pos.z, 1);
  }
  // ------------------------------------------------------------------ thieves
  steal(q) {
    const g = this.game, W = g.world, n = g.npcs.list.filter((x) => x.visible && x.loc === 'world' && x.id !== q.owner && !x.away && x.lod === 0 && hyp(x.pos.x - q.pos.x, x.pos.z - q.pos.z) < 14).sort((a, b) => hyp(a.pos.x - q.pos.x, a.pos.z - q.pos.z) - hyp(b.pos.x - q.pos.x, b.pos.z - q.pos.z))[0]; if (!n || this.pinch) return false; const what = pick(SWAG);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 9), M('ceramic', what[1])); m.scale.set(...what[2]); m.castShadow = true; q.view.mouth.add(m); q.life = { kind: 'pinch', t: 75, hop: 0 }; this.pinch = { q, n, what, m, day: g.state.day }; q.stole = g.state.day; this.D.day = g.state.day;
    if (g.reactions) g.reactions.say(n, pick(OI).replace(/\{pet\}/g, q.name), 3.4); n.anim.play('hips', 1.6); n.ch.face.expression = 'surprised'; n.exprT = 2.4; g.pets.voice(q.kind, q.pos, 0.8); for (const p of g.players) if (p && p.loc === 'world' && hyp(p.pos.x - q.pos.x, p.pos.z - q.pos.z) < 40) g.toast(p, `🐾 ${q.name} has pinched ${what[0]} from ${firstName(n.def)}!${g.players.filter(Boolean).length > 1 ? ' Corner them between you.' : ' Catch them!'}`); return true;
  }
  flee(q, L) {
    const g = this.game, P = this.pinch; if (!P || P.q !== q || L.t < 0) { this.drop(q, true); return null; } const ps = g.players.filter((p) => p && p.loc === 'world' && p.mode === 'foot'), near = ps.map((p) => [p, hyp(p.pos.x - q.pos.x, p.pos.z - q.pos.z)]).sort((a, b) => a[1] - b[1]); L.tired = L.hop >= 4;
    if (near[0] && near[0][1] < 4.2 && !L.run && !L.tired) { // off again, away from whoever's closest, unless the other one is standing there
      let ang = Math.atan2(q.pos.x - near[0][0].pos.x, q.pos.z - near[0][0].pos.z); const o = near[1] && near[1][1] < 7 ? near[1][0] : null; if (o) { const b = Math.atan2(o.pos.x - q.pos.x, o.pos.z - q.pos.z); if (Math.cos(b - ang) > 0.35) { L.hop = 9; this.bubble(q, '😳', 2.4); return { x: q.pos.x, z: q.pos.z, spd: 1, stop: 9, idle: 'sit' }; } } // cornered!
      let to = null; for (let k = 0; k < 8 && !to; k++) { const a = ang + (k % 2 ? 1 : -1) * k * 0.35, x = q.pos.x + Math.sin(a) * 8, z = q.pos.z + Math.cos(a) * 8; if (g.world.height(x, z) > 0.4 && !g.world.col.resolve({ x, z }, 0.4, g.world.height(x, z), 0.8, 'world')) to = { x, z }; } L.run = to || { x: q.pos.x, z: q.pos.z }; L.hop++; g.pets.voice(q.kind, q.pos, 0.5, true); }
    if (L.run) { if (hyp(L.run.x - q.pos.x, L.run.z - q.pos.z) < 0.9 || (L.rt = (L.rt || 0) + 1 / 60) > 4) { L.run = null; L.rt = 0; this.bubble(q, '😏', 1.6); } else return { ...L.run, spd: q.kind === 'cat' ? 5.4 : 5, stop: 0.5, state: 'zoom', idle: 'bow' }; }
    return { x: q.pos.x, z: q.pos.z, spd: 1, stop: 9, idle: L.tired ? 'lie' : near[0] && near[0][1] < 9 ? 'bow' : 'sit' };
  }
  caught(p) {
    const g = this.game, P = this.pinch; if (!P) return; const { q, n, what } = P, o = g.partnerOf && g.partnerOf(p), both = o && o.loc === 'world' && hyp(o.pos.x - q.pos.x, o.pos.z - q.pos.z) < 9; p.anim.play('interact', 0.8); this.drop(q); q.state = q.kind === 'cat' ? 'nuzzle' : 'jumpup'; q.stateT = 1.8;
    for (const s of both ? [p, o] : [p]) { g.npcs.befriend(n.id, s.slot, 0.5); g.npcs.befriend(q.owner, s.slot, 0.15); if (g.memory) g.memory.add(n.id, 'swag', [p.slot, ...(both ? [o.slot] : [])], { what: `${what[0]} ${q.name} ran off with` }); } if (both && g.together) g.together.grow(15); g.addFunds(15, `${firstName(n.def)}'s thanks`);
    g.toast(null, `🐾 Got ${what[0]} back from ${q.name}${both ? ', between you' : ''}. ${firstName(n.def)} is very grateful.`); if (g.reactions && n.visible) g.reactions.say(n, pick(THANKS).replace(/\{pet\}/g, q.name), 3.6); g.audio.sfx('pickup', q.pos); g.bus.emit('petThief', { p, pet: q.name });
  }
  drop(q, ate) { const P = this.pinch; q.life = null; q.lifeCd = this.t + 40; if (P && P.q === q) { if (P.m.parent) P.m.parent.remove(P.m); this.pinch = null; if (ate) { q.state = 'lie'; q.stateT = 5; this.bubble(q, '😇', 2.4); } } }
  // ------------------------------------------------------------------ yours
  /** Somebody else is getting the attention. */
  jealous(p, but) {
    const g = this.game, P = g.pets; for (const o of P.list) { if (o === but || o.loc !== p.loc || o.task || o.loot || o.settle || P.leaderOf(o) !== p || o.rec.mode === 'stay' || (this.jel[o.rec.id] || 0) > this.t) continue; const d = hyp(o.pos.x - p.pos.x, o.pos.z - p.pos.z); if (d > 11) continue; const w = P.has(o.rec, 'independent') ? 0.25 : P.has(o.rec, 'loyal') || P.has(o.rec, 'cuddly') ? 0.95 : 0.6; if (Math.random() > w) continue;
      this.jel[o.rec.id] = this.t + 90; const cat = o.rec.look.kind === 'cat', a = p.yaw + 0.7; o.state = 'idle'; o.stateT = 0; o.goal = { x: p.pos.x + Math.sin(a) * 0.7, z: p.pos.z + Math.cos(a) * 0.7, state: 'walk', spd: 5, then: cat ? 'nuzzle' : 'jumpup', hold: 2.4 }; o.rec.needs.love = Math.max(0, o.rec.needs.love - 0.08); this.bubble(o, cat ? '🙄' : '🥺', 2.4); P.voice(o.rec.look.kind, o.pos, 0.6); g.toast(p, pick(cat ? [`🐈 ${o.rec.name} walks straight between you. An accident, clearly.`, `🐈 ${o.rec.name} would like it noted that ${o.rec.name} is also here.`] : [`🐕 ${o.rec.name} squeezes in. There is room for one dog, and it's ${o.rec.name}.`, `🐕 ${o.rec.name} saw that. ${o.rec.name} has a very good head for patting too.`])); return true; }
    return false;
  }
  /** A bored dog finds the ball and puts it in front of you. */
  fetchme() {
    const g = this.game, P = g.pets; for (const o of P.list) { if (o.rec.look.kind !== 'dog' || o.loc !== 'world' || o.task || o.loot || o.goal || o.settle || o.rec.mode === 'stay' || o.rec.needs.fun > 0.55 || (o.ballCd || 0) > this.t || !P.has(o.rec, 'playful') && Math.random() > 0.35) continue; const p = P.leaderOf(o); if (!p || p.loc !== 'world' || p.mode !== 'foot' || p.dialog || p.menuOpen || (p.speed || 0) > 2 || hyp(o.pos.x - p.pos.x, o.pos.z - p.pos.z) > 9 || Math.random() > 0.12) continue;
      o.ballCd = this.t + 150; P.setCarry(o, 'ball'); o.offer = this.t + 16; o.state = 'idle'; o.stateT = 0; o.goal = { x: p.pos.x + Math.sin(p.yaw) * 1.1, z: p.pos.z + Math.cos(p.yaw) * 1.1, state: 'walk', spd: 3.4, then: 'bow', hold: 6 }; P.voice('dog', o.pos, 0.6); g.toast(p, `🎾 ${o.rec.name} has brought you the ball. ${o.rec.name} is looking at the ball. ${o.rec.name} is looking at you.`); }
  }
  offered(o) { return (o.offer || 0) > this.t; }
  took(o) { o.offer = 0; this.game.pets.setCarry(o, null); }
  // ------------------------------------------------------------------ what next
  choose(q) {
    const g = this.game, T = TEMPER[q.name] || {}, all = g.npcPets.list.filter((o) => o !== q && this.loose(o) && !o.life && o.view.root.visible), D = (o) => hyp(o.pos.x - q.pos.x, o.pos.z - q.pos.z), opt = [], add = (w, f) => w > 0 && opt.push([w, f]);
    const yours = g.pets.list.filter((o) => o.loc === 'world' && !o.task && !o.loot && !o.goal && !o.settle && !o.agil && !o.show && o.rec.mode !== 'stay' && D(o) < 12 && this.pals(q.name, o.rec.name) > -0.2), mates = all.filter((o) => D(o) < 13 && this.pals(q.name, o.name) > -0.2);
    if (yours.length) add(2.4 * (T.play || 0.8), () => this.chase(q, pick(yours))); if (mates.length) add(1.8 * (T.play || 0.6), () => this.chase(q, pick(mates)));
    const far = all.filter((o) => D(o) >= 6 && D(o) < 48).sort((a, b) => this.pals(q.name, b.name) - this.pals(q.name, a.name))[0]; if (far && this.pals(q.name, far.name) > 0) add(1.4 * (T.visit || 1), () => { q.life = { kind: 'visit', o: far, t: 40 }; });
    const food = ['cafe', 'bakery'].map((b) => g.world.buildings[b]).filter(Boolean).map((b) => ({ x: b.door.x + Math.sin(b.doorFace) * 2.2 + rnd(-1, 1), z: b.door.z + Math.cos(b.doorFace) * 2.2 + rnd(-1, 1) })).filter((s) => hyp(s.x - q.pos.x, s.z - q.pos.z) < 45)[0]; if (food) add(1 * (T.beg || 0.6), () => { q.life = { kind: 'beg', ...food, t: 34, pose: q.kind === 'cat' ? 'sit' : 'beg' }; });
    add(1.1 * (T.nap || 0.8), () => { for (let k = 0; k < 8; k++) { const a = Math.random() * 6.28, r = rnd(3, 9), x = q.pos.x + Math.sin(a) * r, z = q.pos.z + Math.cos(a) * r, y = g.world.height(x, z); if (y > 0.4 && !g.world.terrain.isRoad(x, z) && !g.world.col.resolve({ x, z }, 0.4, y, 0.8, 'world')) { q.life = { kind: 'nap', x, z, t: rnd(24, 40), pose: Math.random() < 0.6 ? 'sleep' : q.kind === 'cat' ? 'loaf' : 'lie' }; return; } } });
    if (q.kind === 'cat' && g.life && g.life.groups) { let b = null, bd = 16; for (const G of g.life.groups) if (G.state === 'ground') for (const o of G.birds) if (o.mode === 'ground') { const d = hyp(o.pos.x - q.pos.x, o.pos.z - q.pos.z); if (d < bd) { bd = d; b = o; } } if (b) add(1.6 * (T.stalk || 1), () => { q.life = { kind: 'stalk', b, t: 24 }; }); }
    if (!this.pinch && this.D.day !== g.state.day && g.state.hour > 9.5 && g.players.some((p) => p && p.loc === 'world' && p.mode === 'foot' && !p.dialog && D(p) < 24)) add(0.5 * (T.pinch || 0), () => this.steal(q));
    let x = Math.random() * opt.reduce((a, b) => a + b[0], 0); for (const [w, f] of opt) { x -= w; if (x <= 0) { f(); return; } }
  }
  update(dt) {
    const g = this.game; if (!g.started || !g.pets || !g.npcPets) return; this.t += dt; for (const C of this.chases) this.runChase(C, dt); if (this.chases.length) this.chases = this.chases.filter((C) => !C.gone); if (this.pinch && !this.pinch.q.life) this.drop(this.pinch.q);
    for (const L of [g.npcPets.list, g.pets.list]) for (const q of L) if (q.lbT > 0) { q.lbT -= dt; if (q.lbT <= 0) setBubble(q.lb, null); } for (const o of g.pets.list) if (o.offer && o.offer < this.t) this.took(o);
    this.tick -= dt; if (this.tick > 0) return; this.tick = 1; this.fetchme(); for (const q of g.npcPets.list) { if (q.life || (q.lifeCd || 0) > this.t || !this.loose(q)) continue; if (Math.random() < 0.3) this.choose(q); }
  }
}
