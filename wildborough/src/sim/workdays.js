// Workdays: what residents actually do with themselves. "At work" used to mean standing at a point and waving your hands.
//  · Trades. Everyone has jobs to be getting on with, at real spots, with the right thing in their hands: Rosalind casts off
//    the pier, Pim takes parcels round to people's doors, Teddy wipes and serves his tables, Oona is under a bonnet, Dash is
//    running laps. They do one for a while, then go on to the next. Stop them for a word and they pick up where they left off.
//  · Meals. At mealtimes they sit down at a café table and have one.
//  · Something of their own. Each has a thing they're working on (data/goals.js) that moves on a step every morning. You can
//    ask how it's going; a kind word helps it along. When it's finished the town hears about it. Kit's machine and Juno's
//    pumpkin stand in the world and grow.
//  · Early closing. One afternoon a week two people shut up shop and spend it together: a kite, a game of chess, a rod each.
// This only ever runs people a player could see, and gives way to anything else that wants them (events, outings, errands…).
import * as THREE from 'three';
import { createProp } from '../gen/props.js';
import { part, group, sphere, cyl, torus, capsule, roundedBox, lathe, bakeStatic } from '../gen/geo.js';
import { M } from '../render/materials.js';
import { holdProp } from '../gen/character.js';
import { firstName } from '../core/names.js';
import { festivalOn } from './festivals.js';
import { WORLD, PROPS } from '../world/layout.js';
import { GOALS, ANY_GOALS, TOGETHER, JOIN } from '../data/goals.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const hyp = Math.hypot, TAU = Math.PI * 2, CLOSE = 14, OPEN = 18; // early closing runs from two till six
const MACHINE = [31.5, 32.5], PATCH = [-12.5, 49.5]; // where Kit builds, and where the pumpkin grows
const WORDS = { pour: 'giving the plants a drink', sweep: 'sweeping up', write: 'making a note or two' };

/** "the flying machine", "my flying machine", but just "counting every nest". */
const the = (name, w = 'the') => (/^\w+ing /.test(name) ? name : `${w} ${name}`);

export class Workdays {
  constructor(game) {
    this.game = game; this.t = 0; this.taken = new Map(); this.cache = {}; this.marks = {};
    game.bus.on('newDay', () => this.morning());
  }
  get D() { const st = this.game.state; return st.workdays || (st.workdays = { goals: {}, joined: {} }); }
  // ------------------------------------------------------------------ something of their own
  defs(id) { return GOALS[id] || ANY_GOALS; }
  goal(id) {
    const G = this.D.goals; if (!G[id]) { const n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0); G[id] = { i: n % this.defs(id).length, s: n % 2, help: -1, asked: [-1, -1] }; }
    const r = G[id], d = this.defs(id)[r.i % this.defs(id).length]; return { r, d, done: r.s >= d.steps.length };
  }
  morning() {
    const g = this.game, day = g.state.day;
    for (const n of g.npcs.list) {
      const { r, d, done } = this.goal(n.id);
      if (done) { if (day - r.end >= 3) { r.i = (r.i + 1) % this.defs(n.id).length; r.s = 0; r.end = undefined; } continue; } // a few days' rest on their laurels
      if (day <= 1) continue;
      r.wait = (r.wait || 0) + (r.help === day - 1 ? 2 : 1) + (r.aid === day - 1 ? 2 : 0) + (r.both === day - 1 ? 1 : 0); if (r.wait < 3) continue; // a step every third day; sooner with a kind word or a hand, and by morning with a friend's help or both of yours
      r.wait = 0; r.s++; if (r.s >= d.steps.length) this.finish(n, r, d);
    }
    this.showMarks();
  }
  finish(n, r, d) {
    const g = this.game, own = !GOALS[n.id], text = own ? `${firstName(n.def)} ${d.done}` : d.done; r.end = g.state.day;
    if (g.chronicle) g.chronicle.note('🏅', text);
    g.npcs.remember(n.id, `I finished ${the(d.name, 'my')}`, { own: true }); g.npcs.rememberAll(text.charAt(0).toLowerCase() === 't' ? text.charAt(0).toLowerCase() + text.slice(1) : text, (o) => o.id !== n.id && Math.random() < 0.3);
    if (g.lives) { g.lives.lift(n.id, 0.3, `I finally finished ${the(d.name, 'my')}`, d.then); g.lives.friendsOf(n.id, 0.05, `${firstName(n.def)} finished ${the(d.name, 'that')}`); }
    if (d.seen === 'machine') this.flight = { day: g.state.day, n };
  }
  /** "How's the … coming along?" for the talk menu. */
  option(p, n) {
    const { r, d, done } = this.goal(n.id), day = this.game.state.day; if (r.asked[p.slot] === day) return null;
    return { label: done ? `🏅 Ask about ${the(d.name)}` : `💭 How's ${the(d.name)} coming along?`, fn: () => {
      const g = this.game; r.asked[p.slot] = day; n.talkLine = 3; n.anim.play(done ? 'celebrate' : 'gesture', 1.4); n.ch.face.expression = 'happy'; n.exprT = 2;
      const kind = !done && r.help !== day; if (kind) r.help = day;
      g.npcs.befriend(n.id, p.slot, 0.2); if (g.lives) g.lives.lift(n.id, 0.05, kind ? `${p.name} asked after ${the(d.name, 'my')}` : undefined);
      p.dialog.text = done ? d.then : `${d.steps[Math.min(r.s, d.steps.length - 1)]} ${kind ? pick(['It helps, being asked.', 'Thank you for asking. I\'ll do a bit extra tonight.', 'Nobody ever asks! I\'ll get on with it.']) : 'You two are good to me.'}`;
      g.dialogue.npcOptions(p);
    } };
  }
  /** What they'd say they were doing, if you walked up right now. */
  doing(n) { const J = n.job; return J && J.phase === 'do' ? J.s.doing || WORDS[J.s.act] || null : null; }
  opener(n) {
    const w = this.doing(n); if (!w || Math.random() > 0.45) return null;
    return pick([`You've caught me ${w}.`, `Don't mind me, I'm just ${w}.`, `Oh! I was miles away, ${w}.`]);
  }
  /** Something to tell a neighbour about their own project or someone else's. */
  news(a) {
    const o = Math.random() < 0.5 ? a : pick(this.game.npcs.list), { r, d, done } = this.goal(o.id); if (done && this.game.state.day - r.end > 3) return null;
    const nm = firstName(o.def), t = [['💭', '🛠️', '✨'], () => (o === a ? (done ? d.then : d.steps[r.s]) : done ? `${GOALS[o.id] ? d.done : `${nm} ${d.done}`}!` : pick([`How's ${nm} getting on with ${the(d.name)}?`, `${nm} was up half the night over ${the(d.name)}.`]))];
    return t;
  }
  // ------------------------------------------------------------------ things you can watch grow
  showMarks() {
    const g = this.game, H = g.world.height;
    for (const id of ['kit', 'juno']) {
      const n = g.npcs.byId[id], { r, d } = this.goal(id), k = n && d.seen ? r.s : -1, old = this.marks[id]; if (old && old.k === k) continue;
      if (old) { g.scene.remove(old.o); g.world.col.remove && old.c && g.world.col.remove(old.c); this.marks[id] = null; }
      if (k < 0 || (d.seen === 'machine' && r.end !== undefined && !this.flight) || (d.seen === 'pumpkin' && r.end !== undefined)) { this.marks[id] = { k, o: new THREE.Group() }; continue; }
      const [x, z] = d.seen === 'machine' ? MACHINE : PATCH, o = d.seen === 'machine' ? machine(k) : pumpkin(k); o.position.set(x, H(x, z), z); if (d.seen === 'machine') o.rotation.y = 0.5; g.scene.add(o);
      const c = g.world.col.add({ type: 'circle', x, z, r: d.seen === 'machine' ? 0.95 : 0.25 + k * 0.13, y0: H(x, z) - 1, y1: H(x, z) + 1 });
      this.marks[id] = { k, o, c };
    }
  }
  /** The day it's finished: the first time you're near and it's light, up she goes, once round the plaza and home. */
  fly(dt) {
    const F = this.flight, g = this.game, m = this.marks.kit; if (!F) return;
    if (g.state.day > F.day + 1 || !m || !m.o.children.length) { this.flight = null; this.showMarks(); return; }
    const [x, z] = MACHINE, y = g.world.height(x, z);
    if (F.t === undefined) {
      const near = g.players.find((p) => p && p.loc === 'world' && !p.dialog && hyp(p.pos.x - x, p.pos.z - z) < 45); if (!near || g.state.hour < 8.5 || g.state.hour > 18.5) return;
      F.t = 0; g.toast(null, '🛩️ Kit\'s flying machine is moving. By itself. On purpose!', 'big');
      for (const n of g.npcs.list) if (n.visible && n.lod === 0 && !n.anim.action) { n.anim.play('scan', 3); n.ch.face.expression = 'surprised'; n.exprT = 4; }
    }
    F.t += dt; const T = 26, k = Math.min(1, F.t / T), o = m.o, a = k * TAU, up = Math.sin(Math.min(1, Math.min(k, 1 - k) * 5) * Math.PI / 2), px = o.position.x, pz = o.position.z;
    // a loop that starts and ends where it stands, out over the plaza and back
    const cx = x + (6 - x) * 0.55, cz = z + (10 - z) * 0.55, a0 = Math.atan2(x - cx, z - cz), R = hyp(x - cx, z - cz);
    o.position.set(cx + Math.sin(a0 + a) * R, y + up * 11 + Math.sin(F.t * 2.1) * 0.35 * up, cz + Math.cos(a0 + a) * R);
    if (k < 1) { o.rotation.set(-0.12 * up * (k < 0.2 ? 1 : k > 0.8 ? -1 : 0), Math.atan2(o.position.x - px, o.position.z - pz), 0.28 * up, 'YXZ'); const pr = o.getObjectByName('prop'); if (pr) pr.rotation.z += dt * 28; }
    else {
      this.flight = null; o.rotation.set(0, 0.5, 0);
      g.toast(null, '🛩️ Down in one piece! Kit is running in circles.', 'big'); g.audio.sfx('goal', o.position);
      for (const n of g.npcs.list) if (n.visible && n.lod === 0 && n.loc === 'world') { n.anim.play('celebrate', 1.6); n.ch.face.expression = 'happy'; n.exprT = 3; }
      if (g.lives) for (const n of g.npcs.list) if (n.lod === 0) g.lives.lift(n.id, 0.04, 'I saw Kit\'s machine fly', 'It went right over my head!');
    }
  }
  // ------------------------------------------------------------------ early closing
  /** Whose afternoon off it is (nobody's on fair day: they're all at the fair). */
  today(day = this.game.state.day) { const d = ((day % 7) + 7) % 7; return festivalOn(day) ? null : TOGETHER[d === 2 && Math.floor(day / 7) % 2 ? 3 : d]; }
  entry(n, h) {
    if (h < CLOSE || h >= OPEN || this.game.state.day < 2) return null; const T = this.today(); if (!T || !T.pair.includes(n.id)) return null;
    const B = this.game.npcs, o = B.byId[T.pair[0] === n.id ? T.pair[1] : T.pair[0]]; if (!o || o.away || B.rec(o.id).employer || (this.game.gatherings && this.game.gatherings.part(o, h))) return null;
    const c = this.off || (this.off = {}); if (c.T !== T) { c.T = T; c.e = [CLOSE, T.place, 'leisure']; } return c.e;
  }
  // ------------------------------------------------------------------ where the jobs are
  front(id, out, side = 0) { const b = this.game.world.buildings[id], f = b.doorFace; return { x: b.door.x + Math.sin(f) * out + Math.cos(f) * side, z: b.door.z + Math.cos(f) * out - Math.sin(f) * side, yaw: f }; }
  near(types, x, z, r) { return PROPS.filter((q) => types.includes(q[0]) && hyp(q[1] - x, q[2] - z) < r); }
  /** A place to stand beside something, facing it, on whichever side is clear. */
  beside(x, z, d, from) {
    const W = this.game.world, a0 = from ? Math.atan2(from.x - x, from.z - z) : 0;
    for (const k of [0, 1, -1, 2, -2, 3, -3, 4]) { const a = a0 + k * Math.PI / 4, sx = x + Math.sin(a) * d, sz = z + Math.cos(a) * d; if (!W.col.resolve({ x: sx, z: sz }, 0.36, W.height(sx, sz), 1.6, 'world')) return { x: sx, z: sz, yaw: a + Math.PI }; }
    return { x: x + Math.sin(a0) * d, z: z + Math.cos(a0) * d, yaw: a0 + Math.PI }; // hemmed in: settle() finds the nearest clear step
  }
  seats(x, z, r) {
    const H = this.game.world.height, out = [];
    this.near(['cafeTable'], x, z, r).forEach(([, tx, tz, rot]) => { for (const a of [0.4, 0.4 + Math.PI]) { const w = rot + a, sx = tx + Math.sin(w) * 0.85, sz = tz + Math.cos(w) * 0.85; out.push({ x: tx + Math.sin(w) * 1.75, z: tz + Math.cos(w) * 1.75, yaw: w + Math.PI, seat: { x: sx, z: sz, y: H(tx, tz) + 0.07 }, table: [tx, tz] }); } });
    return out;
  }
  /** The jobs for one resident at one place, worked out once (the ones that move about are worked out fresh each time). */
  jobs(n, place, act) {
    const k = `${n.id}|${place}|${act}`, C = this.cache; if (!C[k]) C[k] = this.build(n, place, act).filter((s) => s && (s.live || (Number.isFinite(s.x) && this.settle(s))) && (!s.from || this.settle(s.from)));
    return C[k];
  }
  /** Shift a spot onto the nearest clear bit of ground, if there is any. */
  settle(s) {
    const W = this.game.npcs.ways; if (!W) return true; const c = (x, z) => W.cell(Math.round(x * 2), Math.round(z * 2)) !== null; if (c(s.x, s.z)) return true;
    for (const r of [0.5, 0.8, 1.1, 1.5]) for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; if (c(x, z)) { s.x = x; s.z = z; return true; } }
    return false;
  }
  build(n, place, act) {
    const g = this.game, W = g.world, P = W.places[place], out = []; if (!P) return out;
    const B = P.building, L = (o, x) => { if (o) out.push({ ...o, ...x }); }, F = (o, s) => this.front(B, o, s), door = B ? F(1.7) : null;
    const pourAt = (types, r, words) => { for (const [, x, z] of this.near(types, P.x, P.z, r)) L(this.beside(x, z, types[0] === 'hedge' ? 1.1 : 1.0, P), { act: 'pour', prop: 'wateringCan', rot: [0.8, 0, 0], doing: words, dur: [8, 14] }); };
    const note = (s, words) => L(s, { act: 'write', prop: 'notebook', side: 'L', level: true, doing: words, dur: [10, 18] });
    const wipeTables = (words) => { for (const q of this.seats(P.x, P.z, 14)) if (q.table) L(this.beside(q.table[0], q.table[1], 1.05, { x: q.table[0] + Math.cos(q.yaw), z: q.table[1] - Math.sin(q.yaw) }), { act: 'wipeT', prop: 'cloth', doing: words, dur: [6, 10] }); };
    const bring = (tx, tz, prop, words, end = 'interact') => L(this.beside(tx, tz, 1.3, door), { from: door, chest: prop, act: end, doing: words, dur: [1.4, 2] });
    if (act === 'eat') { for (const s of this.seats(P.x, P.z, 16)) L(s, { act: 'sip', prop: 'mug', level: true, doing: 'having a bite and a cup of something', dur: [40, 90], meal: true });
      if (B) for (const s of [-2.2, 2.2, -3.4, 3.4]) { const f = F(2.2, s); L({ x: f.x, z: f.z, yaw: f.yaw }, { act: 'sip', prop: 'mug', level: true, doing: 'having a cup of something', dur: [20, 35], last: true }); } return out; }
    if (act === 'leisure') return this.leisure(n);
    if (act === 'sit') return out; // benches are looked after by townlife.js
    switch (n.id) {
      case 'hollis': note(F(3, 2.2), 'going over the figures for the hall roof'); note(F(3.4, -2.6), 'practising a speech on nobody');
        for (const [x, z, y] of [[9, -25, -0.15], [-8, -22, 0.1]]) L({ x: x + Math.sin(y) * 1.15, z: z + Math.cos(y) * 1.15, yaw: y + Math.PI }, { act: 'hammer', prop: 'hammer', doing: 'pinning up a notice', dur: [6, 9] });
        pourAt(['flowerbed'], 10, 'watering the hall flowerbeds'); break;
      case 'oona': case 'kit':
        if (place === 'museum') { note(F(3, 1.8), 'sketching how an old mechanism fits together'); L(F(2.6, -2.2), { act: 'tinker', prop: 'wrench', doing: 'persuading a two-thousand-year-old hinge', dur: [10, 16] }); break; }
        for (const [, x, z, r] of this.near(['workbench'], P.x, P.z, 14)) { const s = n.id === 'kit' ? 0.55 : -0.55; L({ x: x + Math.sin(r) * 0.95 + Math.cos(r) * s, z: z + Math.cos(r) * 0.95 - Math.sin(r) * s, yaw: r + Math.PI }, { act: n.id === 'kit' ? 'tinker' : 'hammer', prop: n.id === 'kit' ? 'wrench' : 'hammer', doing: n.id === 'kit' ? 'seeing what this bit does' : 'knocking a dent out of a wing', dur: [12, 20] }); }
        if (n.id === 'oona') { L(null); out.push({ live: () => this.bonnet(P), act: 'tinker', prop: 'wrench', lean: true, doing: 'finding out why she rattles', dur: [14, 24] }, { live: () => this.bonnet(P, 1), act: 'scrub', prop: 'cloth', doing: 'giving the Pebble a polish', dur: [8, 14] }); }
        else { out.push({ live: () => (this.goal('kit').d.seen && !this.goal('kit').done ? this.beside(MACHINE[0], MACHINE[1], 1.55, P) : null), act: 'hammer', prop: 'hammer', doing: 'building something. You\'ll see', dur: [16, 26], w: 2 }); note(F(4, -3), 'doing sums about wings'); }
        break;
      case 'ilse': note(F(2.6, 1.6), 'copying an inscription before it flakes'); L(F(1.5, -2.4), { flip: true, act: 'lens', prop: 'lens', doing: 'looking at the stonework', dur: [8, 13] });
        for (const [, x, z] of this.near(['crate'], P.x, P.z, 9)) L(this.beside(x, z, 0.95, door), { act: 'tinker', prop: 'brush', doing: 'brushing the soil off a find', dur: [14, 22] }); break;
      case 'teddy': wipeTables('wiping down the tables'); for (const q of this.seats(P.x, P.z, 14)) bring(q.table[0], q.table[1], 'tray', 'bringing out an order'); break;
      case 'bettina': wipeTables('wiping off the crumbs'); for (const q of this.seats(P.x, P.z, 12)) bring(q.table[0], q.table[1], 'loaves', 'setting out the loaves while they\'re warm'); break;
      case 'fennel': for (const [, x, z] of this.near(['crate', 'barrel'], P.x, P.z, 9)) { bring(x, z, 'parcelBox', 'moving the stock about until it looks accidental'); note(this.beside(x, z, 1.1, P), 'counting the stock'); }
        L(F(1.3, 2.4), { flip: true, act: 'scrub', prop: 'cloth', doing: 'polishing the window', dur: [8, 13] }); break;
      case 'pim': for (const id of ['hall', 'museum', 'cafe', 'store', 'garage', 'bakery', 'inn', 'res1', 'res2']) { if (!W.buildings[id]) continue; const f = this.front(id, 1.1); L({ x: f.x, z: f.z, yaw: f.yaw + Math.PI }, { from: door, chest: 'parcelBox', act: 'interact', doing: 'on my rounds', dur: [1.6, 2.4], far: true, call: true }); }
        note(F(2.4, 1.8), 'sorting the afternoon post'); break;
      case 'marlo': L(F(1.3, 2.6), { flip: true, act: 'scrub', prop: 'cloth', doing: 'polishing the windows', dur: [8, 13] }); note(F(3, -2.2), 'trying to rhyme something with "harbour"'); pourAt(['flowerbed'], 12, 'watering the window beds'); wipeTables('laying the tables for supper'); break;
      case 'juno': if (place === 'meadow') { for (const [dx, dz] of [[-4, 2], [3, 5], [1, -4], [6, -1]]) L({ x: P.x + dx, z: P.z + dz, yaw: dx }, { act: 'pat', doing: 'tucking in some seedlings', dur: [10, 16] }); note({ x: P.x - 2, z: P.z - 3, yaw: 1 }, 'noting what\'s come into flower'); break; }
        out.push({ live: () => (this.goal('juno').d.seen && !this.goal('juno').done ? this.beside(PATCH[0], PATCH[1], 1.25, P) : null), act: 'pour', prop: 'wateringCan', rot: [0.8, 0, 0], doing: 'giving my pumpkin its elevenses', dur: [10, 15], w: 2 });
        pourAt(['flowerbed'], 14, 'watering the park beds'); for (const [, x, z] of this.near(['hedge'], P.x, P.z, 14)) L(this.beside(x, z, 1.1, P), { act: 'tinker', prop: 'cloth', doing: 'taking the dead leaves off', dur: [9, 14] });
        for (const [, x, z] of this.near(['flowerbed'], P.x, P.z, 14)) L(this.beside(x, z, 1.05, { x: P.x + 3, z: P.z }), { act: 'pat', doing: 'weeding', dur: [9, 14] }); break;
      case 'rosalind': if (place === 'pier') { for (const [x, z, y] of [[30.5, 129.6, Math.PI / 2], [30.55, 126.5, Math.PI / 2], [29.45, 123.5, -Math.PI / 2]]) L({ x, z, yaw: y }, { act: 'fish', prop: 'rod', rot: [2.3, 0, 0], fish: true, doing: 'waiting on a bite', dur: [35, 60] }); L({ x: 30, z: 119, yaw: 0.4 }, { act: 'tinker', prop: 'cloth', doing: 'untangling a line. Don\'t ask', dur: [12, 18] }); }
        else { const s = this.shore(P); if (s) for (const d of [-3, 3]) L({ x: s.x + d, z: s.z, yaw: s.yaw }, { act: 'fish', prop: 'rod', rot: [2.3, 0, 0], fish: true, doing: 'trying it from the shore', dur: [35, 60] }); this.comb(P, L); } break;
      case 'sable': out.push({ live: () => this.beast(n), act: 'lens', prop: 'lens', doing: 'watching the herd. Quietly', dur: [12, 20] }, { live: () => this.beast(n), act: 'write', prop: 'notebook', side: 'L', level: true, doing: 'counting who\'s here today', dur: [12, 18] }); note({ x: P.x + 2, z: P.z + 3, yaw: 2 }, 'writing up this morning\'s tracks'); L({ x: P.x - 3, z: P.z + 1, yaw: 0 }, { act: 'toss', every: 1.6, doing: 'putting out a bit of feed', dur: [7, 10] }); break;
      case 'dash': { const c = [[-6, 5], [-8, 14], [4, 16], [12, 10], [9, 3], [2, 2]].map(([a, b]) => ({ x: P.x + a, z: P.z + b })); L({ x: c[0].x, z: c[0].z, yaw: 0 }, { run: c, laps: 3, doing: 'doing laps', dur: [1, 1], w: 2 }); L({ x: P.x + 2, z: P.z + 3, yaw: 3 }, { act: 'stretch', every: 2.2, doing: 'limbering up', dur: [7, 11] }); note({ x: P.x - 2, z: P.z + 3, yaw: 2.6 }, 'writing down my times'); break; }
      default: { // settlers and anyone else: honest odd jobs round the door
        if (B) { L(F(2, 1.6), { flip: true, act: 'sweep', prop: 'broom', rot: [0.6, 0, 0], doing: 'sweeping up', dur: [9, 14] }); note(F(2.8, -1.8), 'making a list'); L(F(1.3, 2.4), { flip: true, act: 'scrub', prop: 'cloth', doing: 'polishing the window', dur: [8, 13] }); pourAt(['flowerbed', 'planter'], 9, 'watering the flowers'); }
        else { note({ x: P.x + 2, z: P.z + 2, yaw: 2 }, 'taking it all down'); pourAt(['flowerbed'], 14, 'watering the flowers'); L({ x: P.x - 2, z: P.z + 1, yaw: 0 }, { act: 'lens', prop: 'lens', doing: 'having a good look at things', dur: [8, 13] }); }
      }
    }
    for (const s of out) if (s.flip) s.yaw += Math.PI; // facing the wall rather than the street
    return out;
  }
  bonnet(P, side = 0) { const v = this.game.vehicles.list.find((o) => o.type === 'car' && !o.traffic && !o.occ.some(Boolean) && Math.abs(o.speed) < 0.1 && hyp(o.x - P.x, o.z - P.z) < 20); if (!v) return null; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), a = side ? 1.45 : v.spec.hl + 0.55; return side ? { x: v.x + c * a, z: v.z - s * a, yaw: v.yaw - Math.PI / 2 } : { x: v.x + s * a, z: v.z + c * a, yaw: v.yaw + Math.PI }; }
  beast(n) {
    let best = null, bd = 45; for (const c of this.game.wildlife.list) { if (!c.visible || c.loc !== 'world' || c.pos.y < 0.3) continue; const d = hyp(c.pos.x - n.pos.x, c.pos.z - n.pos.z); if (d < bd) { bd = d; best = c; } }
    if (!best) return null; const d = Math.max(bd, 0.1), k = Math.min(1, 6 / d), x = best.pos.x + (n.pos.x - best.pos.x) * k, z = best.pos.z + (n.pos.z - best.pos.z) * k; return this.game.world.height(x, z) > 0.4 ? { x, z, yaw: Math.atan2(best.pos.x - x, best.pos.z - z), watch: best } : null;
  }
  /** The last dry step before the water, looking out. */
  shore(P) { const H = this.game.world.height; for (let r = 1; r < 26; r += 0.5) { if (H(P.x, P.z + r) < 0.35) return { x: P.x, z: P.z + r - 0.6, yaw: 0 }; } return null; }
  comb(P, L) { for (const [dx, dz] of [[-5, 1], [0, 3], [5, 0], [2, -2]]) if (this.game.world.height(P.x + dx, P.z + dz) > 0.35) L({ x: P.x + dx, z: P.z + dz, yaw: dx + dz }, { act: 'pat', doing: 'looking for shells', dur: [6, 10] }); }
  leisure(n) {
    const T = this.today(), g = this.game, P = g.world.places[T.place], i = T.pair.indexOf(n.id), out = [], L = (o, x) => { if (o) out.push({ ...o, doing: T.what, dur: [60, 110], pal: true, ...x }); }; if (!P || i < 0) return out;
    if (T.kind === 'comb') for (const k of [0, 1.6]) L({ x: P.x + (i ? 1.1 : -1.1), z: P.z + k, yaw: i ? -1 : 1 }, { act: 'pat', dur: [14, 24] });
    else if (T.kind === 'table' || T.kind === 'chess') { // the first table where both of them can get to a chair
      const all = this.seats(P.x, P.z, 16), ways = g.npcs.ways, from = P.building ? this.front(P.building, 2.5) : P; let s = null;
      for (let k = 0; k + 1 < all.length && !s; k += 2) if ([all[k], all[k + 1]].every((c) => this.settle(c) && (!ways || ways.find(from.x, from.z, c.x, c.z)))) s = all[k + i];
      L(s, T.kind === 'chess' ? { act: 'think', every: 5, board: i === 0 } : { act: 'sip', prop: 'mug', level: true }); }
    else if (T.kind === 'kite') { const s = { x: P.x + (i ? 1.6 : 0), z: P.z + (i ? -1.2 : 0), yaw: 0.6 }; L(s, i ? { act: 'scan', every: 4 } : { act: 'kite', prop: 'spool', px: 0.13, kite: true }); }
    else if (T.kind === 'sketch') { const q = this.near(['flowerbed'], P.x, P.z, 14)[0]; if (q) L(this.beside(q[1], q[2], 1.6 + i * 0.1, { x: P.x + (i ? 6 : -2), z: P.z + (i ? -2 : 6) }), { act: 'write', prop: 'notebook', side: 'L', level: true }); }
    else if (T.kind === 'fish') L({ x: i ? 30.55 : 29.45, z: 127.5, yaw: i ? Math.PI / 2 : -Math.PI / 2 }, { act: 'fish', prop: 'rod', rot: [2.3, 0, 0], fish: true });
    return out;
  }
  /** Where the timetable sends them on an afternoon off. */
  dest() { const T = this.today(), P = this.game.world.places[T.place]; return { x: P.x, z: P.z, loc: 'world', wander: 1.5 }; }
  // ------------------------------------------------------------------ doing them
  can(n) {
    if (n.loc !== 'world') return !!this.game.homelife && this.game.homelife.can(n);
    const g = this.game, a = n.entry && n.entry[2];
    return n.visible && n.loc === 'world' && n.lod === 0 && !n.away && !n.companion && !n.eventDest && !n.poi && !n.errand && !n.chore && !n.greet && !n.escort && !n.umb && (a === 'work' || a === 'eat' || a === 'leisure' || a === 'gather' || a === 'hobby') && !g.npcs.rec(n.id).employer;
  }
  /** What there is to do at whatever's on (sim/gatherings.js), for as long as they have the same part in it. */
  events(n) {
    const G = this.game.gatherings, c = G.part(n), k = c && `${this.game.state.day}|${c.s.id}|${c.role}|${G.ceremony()}`; if (!c) return [];
    if (n.partKey !== k) { n.partKey = k; n.partJobs = G.jobs(n).filter((s) => this.settle(s)); } return n.partJobs;
  }
  choose(n) {
    const low = n.loc === 'world' && n.entry[2] !== 'leisure' && (n.entry[2] !== 'gather' || !this.game.gatherings.busy(n) || (this.game.gatherings.part(n) || {}).role === 'audience') && this.game.moods && this.game.moods.isBlue(n.id) ? this.game.moods.jobs(n) : null; // a bad day: never mind work, find a bench
    const all = low && low.length ? low : n.loc !== 'world' ? this.game.homelife.jobs(n) : n.entry[2] === 'gather' ? this.events(n) : n.entry[2] === 'hobby' ? this.game.habits.jobs(n) : this.game.works ? [...this.jobs(n, n.entry[1], n.entry[2]), ...this.game.works.jobs(n)] : this.jobs(n, n.entry[1], n.entry[2]), ok = [], wet = n.loc === 'world' && this.game.weather && this.game.weather.now.rain > 0.2; if (wet) return null;
    for (const s of all) {
      if ((s.bad || 0) >= 2 || (s === n.lastJob && all.length > 1)) continue; const at = s.live ? s.live() : s; if (!at) continue;
      if (this.busy(at, n)) continue; for (let k = 0; k < (s.w || 1) * (s.last ? 1 : 3); k++) ok.push([s, at]);
    }
    if (!ok.length && n.entry[2] === 'gather') for (const s of all) s.bad = 0; // a part to play: keep trying, however thick the crowd
    const first = ok.filter(([s]) => s.meal); return ok.length ? pick(first.length ? first : ok) : null;
  }
  busy(at, n) {
    for (const [o, q] of this.taken) if (o !== n && hyp(q.x - at.x, q.z - at.z) < 0.8) return true;
    return !!at.seat && this.game.players.some((p) => p && p.loc === n.loc && hyp(p.pos.x - at.seat.x, p.pos.z - at.seat.z) < 0.8);
  }
  start(n, [s, at]) {
    if (n.loc !== 'world') { n.insideSeat = null; if (n.activity === 'sit') n.activity = 'home'; }
    const J = n.job = { s, at, entry: n.entry, phase: s.from ? 'fetch' : 'go', t: 0, best: 1e9, bestT: 0, dur: s.dur[0] + Math.random() * (s.dur[1] - s.dur[0]) }; this.taken.set(n, at); n.lastJob = s;
    this.walk(n, s.from || at);
    // nobody close enough to see them get there: they've been at it a while already
    if (n.fresh) { n.fresh = false; if (!s.from && !s.run) { n.pos.set(at.x, 0, at.z); this.arrive(n, J); J.t = Math.random() * J.dur * 0.6; return; } } // you've just walked in: they were already at it
    const g = this.game, far = n.loc === 'world' && !g.players.some((p) => p && p.loc === 'world' && (hyp(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 30 || hyp(p.pos.x - at.x, p.pos.z - at.z) < 24));
    if (far && !s.run && !s.from) { n.pos.set(at.x, g.groundAt(at.x, at.z, Math.max(0, g.world.height(at.x, at.z)) + 3, 'world'), at.z); this.arrive(n, J); J.t = Math.random() * J.dur * 0.7; }
  }
  walk(n, to, yaw) { n.dest = { x: to.x, z: to.z, loc: n.loc, faceYaw: yaw !== undefined ? yaw : to.yaw, job: true }; n.job.d = n.dest; n.wpt = null; n.navT = 0; n.job.best = 1e9; n.job.bestT = n.job.t; }
  give(n, J) {
    const s = J.s; if (J.obj || !s.prop || n.umb) return; if (n.ch.held) holdProp(n.ch, null);
    const o = J.obj = createProp(s.prop); holdProp(n.ch, o, s.side || 'R'); if (s.rot) o.rotation.set(...s.rot); if (s.px) o.position.x = s.px;
  }
  arrive(n, J) {
    const s = J.s, at = J.at, g = this.game; J.phase = 'do'; J.t = 0; J.k = 0; n.speed = 0; n.yaw = at.yaw !== undefined ? at.yaw : n.yaw;
    if (J.load) { J.load.parent && J.load.parent.remove(J.load); J.load = null; n.anim.stopAction('bear'); }
    this.give(n, J); if (s.hold) { J.load = createProp(s.hold); J.load.position.set(0, 0.0, 0.42); n.ch.J.chest.add(J.load); }
    if (at.seat) { n.dest = null; J.d = null; n.activity = 'sit'; n.pos.set(at.seat.x, at.seat.y, at.seat.z); if (at.iseat) n.insideSeat = at.iseat; }
    if (s.fish) this.cast(n, J); if (s.kite) this.kiteUp(n, J);
    if (s.board) { const o = J.extra = chess(); o.position.set(at.table[0], g.world.height(at.table[0], at.table[1]) + 0.8, at.table[1]); o.rotation.y = at.yaw; g.scene.add(o); }
    if (s.run) { J.phase = 'run'; J.i = 1; J.n = s.run.length * s.laps; this.walk(n, s.run[1 % s.run.length]); }
    // a parcel at the door: whoever's in calls out
    if (s.call && g.reactions && n.lod === 0 && Math.random() < 0.7) g.reactions.say(n, pick(['Post!', 'Parcel for you!', 'Sign here! …Never mind, I\'ll sign.', 'Mind, it\'s fragile. Probably.']), 2.2);
  }
  /** Let go of whatever they were doing. `settle`: nothing else has taken them over, so send them back to their timetable. */
  end(n, settle = true) {
    const J = n.job; if (!J) return; n.job = null; this.taken.delete(n); const g = this.game;
    if (J.obj && n.ch.held === J.obj) holdProp(n.ch, null); else if (J.obj && J.obj.parent) J.obj.parent.remove(J.obj);
    if (J.load && J.load.parent) J.load.parent.remove(J.load);
    if (J.extra) { g.scene.remove(J.extra); } if (J.line) { g.scene.remove(J.line); J.line.geometry.dispose(); }
    for (const a of [J.s.act, 'bear']) if (a && n.anim.action === a) n.anim.stopAction(a);
    if (J.phase === 'do' && J.at.seat) { n.pos.set(J.at.x, n.loc === 'world' ? g.world.height(J.at.x, J.at.z) : 0, J.at.z); if (n.entry) n.activity = n.loc === 'world' ? n.entry[2] : 'home'; if (J.at.iseat && n.insideSeat === J.at.iseat) n.insideSeat = null; }
    if (J.s.run || J.s.quick) n.boost = 0;
    if (settle && (!n.dest || n.dest === J.d) && n.entry && n.visible) n.dest = n.loc === 'world' ? g.npcs.destination(n, n.entry) : { x: n.pos.x, z: n.pos.z, loc: n.loc };
  }
  step(n, dt) {
    const J = n.job, s = J.s, g = this.game;
    // stopped for a word: they hold on to what they've got and wait
    if (n.talkingTo || n.chatWith || n.waitT > 0) { if (s.act && n.anim.action === s.act && J.phase === 'do' && s.act !== 'fish' && s.act !== 'sip') n.anim.stopAction(s.act); this.after(n, J); return; }
    if (J.d && n.dest !== J.d) { this.end(n, false); return; } // somebody sent them elsewhere
    J.t += dt;
    if (J.phase === 'do') {
      if (J.at.seat) { n.pos.set(J.at.seat.x, J.at.seat.y, J.at.seat.z); n.yaw = J.at.yaw; n.speed = 0; }
      if (J.at.watch) n.yaw += Math.atan2(Math.sin(Math.atan2(J.at.watch.pos.x - n.pos.x, J.at.watch.pos.z - n.pos.z) - n.yaw), Math.cos(Math.atan2(J.at.watch.pos.x - n.pos.x, J.at.watch.pos.z - n.pos.z) - n.yaw)) * Math.min(1, dt * 2);
      if (s.act) { if (s.every) { J.k -= dt; if (J.k <= 0 && !n.anim.action) { J.k = s.every * (0.8 + Math.random() * 0.5); n.anim.play(s.act, Math.min(2.4, s.every * 0.7)); } } else if (!n.anim.action || n.anim.action === s.act) n.anim.keep(s.act, 0.5); }
      this.after(n, J); if (J.t > J.dur) { if (g.lives) g.lives.lift(n.id, 0.004); this.end(n); if (n.loc !== 'world') g.homelife.finished(n, s); else if (n.entry[2] === 'gather') g.gatherings.finished(n, s); }
      return;
    }
    // on the way (with something in their arms, if they fetched it)
    const to = J.d, dd = hyp(n.pos.x - to.x, n.pos.z - to.z); let left = dd; if (n.way && n.way.f.length) { const f = n.way.f, i = Math.min(n.way.i, f.length - 1); left = hyp(f[i][0] - n.pos.x, f[i][1] - n.pos.z); for (let k = i + 1; k < f.length; k++) left += hyp(f[k][0] - f[k - 1][0], f[k][1] - f[k - 1][1]); }
    // getting nearer by the way they're walking, not as the crow flies: the long way round isn't being stuck
    if (J.way !== n.way && (J.ways = (J.ways || 0) + 1) < 8) { J.way = n.way; J.best = left; J.bestT = J.t; } if (left < J.best - 0.5) { J.best = left; J.bestT = J.t; }
    if (J.load) n.anim.keep('bear', 0.4); if (s.quick) n.boost = 1.5; n.boost = J.phase === 'run' ? 2.3 : n.boost;
    if (J.t - J.bestT > 7) { s.bad = (s.bad || 0) + 1; this.end(n); return; }
    if (dd > (J.phase === 'run' ? 1.4 : 0.62)) return;
    if (J.phase === 'fetch') { J.load = createProp(s.chest); J.load.position.set(0, -0.08, 0.4); n.ch.J.chest.add(J.load); J.phase = 'go'; this.walk(n, J.at); }
    else if (J.phase === 'go') this.arrive(n, J);
    else { J.i++; if (J.i >= J.n) { n.boost = 0; this.end(n); n.anim.play('stretch', 1.6); if (g.lives) g.lives.bubble(n, '⏱️', 2); } else this.walk(n, s.run[J.i % s.run.length]); }
  }
  /** Small things that go with a job: cups held level, the float on the water, the kite on its string. */
  after(n, J) {
    const s = J.s, q = this._q || (this._q = new THREE.Quaternion()), e = this._e || (this._e = new THREE.Euler()), v = this._v || (this._v = new THREE.Vector3());
    if (s.level && J.obj && J.obj.parent) { J.obj.parent.getWorldQuaternion(q); J.obj.quaternion.setFromEuler(e.set(s.act === 'write' ? 0.5 : 0, n.yaw, 0, 'YXZ')).premultiply(q.invert()); }
    if (J.line) {
      const pos = J.line.geometry.attributes.position, b = J.extra.position; if (J.obj) J.obj.localToWorld(v.set(0, s.kite ? 0 : 1.65, 0));
      if (s.fish) { const T = this.t + n.pos.x; b.y = WORLD.seaLevel + Math.sin(T * 2.2) * 0.03; if (T % 17 < 1.1) { b.y -= 0.1 + Math.sin(T * 22) * 0.03; if (!J.bit) { J.bit = true; if (this.game.lives) this.game.lives.bubble(n, pick(['🐟', '❗', '👢', '🐟']), 1.8); } } else J.bit = false; }
      else { const T = this.t; b.set(n.pos.x + Math.sin(n.yaw + Math.sin(T * 0.4) * 0.3) * 13, n.pos.y + 12 + Math.sin(T * 0.7) * 1.4, n.pos.z + Math.cos(n.yaw + Math.sin(T * 0.4) * 0.3) * 13); J.extra.rotation.set(-0.5, n.yaw, Math.sin(T * 1.3) * 0.3, 'YXZ'); }
      for (let i = 0; i < 8; i++) { const k = i / 7; pos.setXYZ(i, v.x + (b.x - v.x) * k, v.y + (b.y - v.y) * k - Math.sin(k * Math.PI) * (s.kite ? 0.9 : 0.4), v.z + (b.z - v.z) * k); } pos.needsUpdate = true;
    }
  }
  string(J) { const g = this.game; J.line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 8 }, () => new THREE.Vector3())), this.lineM || (this.lineM = new THREE.LineBasicMaterial({ color: '#F4EBD6', transparent: true, opacity: 0.8 }))); J.line.frustumCulled = false; g.scene.add(J.line); }
  cast(n, J) { const g = this.game, y = J.at.yaw; let d = 6; while (d > 2.5 && g.world.height(n.pos.x + Math.sin(y) * d, n.pos.z + Math.cos(y) * d) > WORLD.seaLevel - 0.3) d += d < 10 ? 1 : -9; J.extra = createProp('bobber', {}); J.extra.position.set(n.pos.x + Math.sin(y) * d, WORLD.seaLevel, n.pos.z + Math.cos(y) * d); g.scene.add(J.extra); this.string(J); }
  kiteUp(n, J) { const g = this.game; J.extra = g.pastimes.kiteMesh(['#D46A4C', '#E8B84B']); J.extra.scale.setScalar(1.8); g.scene.add(J.extra); this.string(J); }
  /** Two friends on an afternoon off wave you over, once each time. */
  welcome() {
    const g = this.game, T = this.today(), a = T && g.npcs.byId[T.pair[0]], b = T && g.npcs.byId[T.pair[1]]; if (!a || !b || !a.job || !b.job || !a.job.s.pal || !b.job.s.pal || a.job.phase !== 'do' || b.job.phase !== 'do') return;
    if (g.bonds && this.palDay !== g.state.day) { this.palDay = g.state.day; g.bonds.nudge(a.id, b.id, 4, `an afternoon ${T.what.replace(/ with my \w+$/, '')}`); }
    for (const p of g.players) { if (!p || p.loc !== 'world' || p.dialog || p.mode !== 'foot' || this.D.joined[p.slot] === g.state.day || hyp(p.pos.x - a.pos.x, p.pos.z - a.pos.z) > 5) continue;
      this.D.joined[p.slot] = g.state.day; const n = Math.random() < 0.5 ? a : b; if (g.reactions) g.reactions.say(n, pick(JOIN[T.kind]), 3.4); for (const o of [a, b]) { g.npcs.befriend(o.id, p.slot, 0.15); if (g.lives) g.lives.lift(o.id, 0.03); } }
  }
  update(dt) {
    const g = this.game; if (!g.started) return; this.t += dt; if (!this.shown) { this.shown = true; this.showMarks(); }
    this.scan = (this.scan || 0) - dt; const scan = this.scan <= 0; if (scan) this.scan = 0.5;
    for (const n of g.npcs.list) {
      if (n.job) { if (n.job.entry !== n.entry || !this.can(n)) this.end(n, !n.eventDest && n.visible && !n.poi && !n.companion); else this.step(n, dt); continue; }
      if (!scan || n.talkingTo || n.chatWith || n.anim.action === 'celebrate' || !this.can(n) || (n.jobT || 0) > this.t) continue;
      const c = this.choose(n); if (c) this.start(n, c); else n.jobT = this.t + 3;
    }
    if (scan) this.welcome();
    this.fly(dt);
  }
  load() { for (const n of this.game.npcs.list) this.end(n); this.flight = null; this.cache = {}; this.showMarks(); if (this.game.works) this.game.works.load(); if (this.game.habits) this.game.habits.load(); if (this.game.notice) this.game.notice.load(); }
}

// ------------------------------------------------------------------ the things that grow
function machine(k) {
  const g = new THREE.Group(), w = M('wood', 'honey'), b = M('brass');
  part(g, capsule(0.24, 1.3, 6, 16), k > 0 ? M('enamel', 'teal') : w, { p: [0, 0.75, 0], r: [Math.PI / 2, 0, 0], s: k > 0 ? 1 : [0.55, 1, 0.55] });
  for (const z of [-0.5, 0, 0.5]) part(g, torus(0.27, 0.025, 8, 22), b, { p: [0, 0.75, z] });
  if (k < 1) for (const s of [-1, 1]) part(g, roundedBox(0.08, 0.6, 0.08, 0.02), w, { p: [0, 0.3, s * 0.55] }); // up on blocks
  if (k >= 1) { for (const s of [-1, 1]) { part(g, torus(0.24, 0.055, 8, 22), M('ceramic', 'charcoal'), { p: [s * 0.45, 0.29, 0.3], r: [0, Math.PI / 2, 0] }); part(g, sphere(0.07, 10, 8), b, { p: [s * 0.45, 0.29, 0.3] }); } part(g, cyl(0.025, 0.025, 0.9, 8), b, { p: [0, 0.29, 0.3], r: [0, 0, Math.PI / 2] }); part(g, cyl(0.03, 0.03, 0.5, 8), w, { p: [0, 0.5, 0.3] }); part(g, sphere(0.1, 10, 8), M('ceramic', 'charcoal'), { p: [0, 0.1, -0.8] }); part(g, cyl(0.02, 0.02, 0.55, 6), b, { p: [0, 0.38, -0.78] }); }
  if (k >= 2) { for (const y of [0.98, 1.6]) { part(g, roundedBox(3.1, 0.05, 0.62, 0.025), M('ceramic', 'cream'), { p: [0, y, 0.2] }); for (const x of [-1.5, 1.5]) part(g, roundedBox(0.12, 0.056, 0.64, 0.02), M('ceramic', 'coral'), { p: [x, y, 0.2] }); } for (const x of [-1.1, -0.45, 0.45, 1.1]) for (const z of [0, 0.42]) part(g, cyl(0.016, 0.016, 0.6, 6), w, { p: [x, 1.29, z] }); part(g, roundedBox(1.0, 0.04, 0.36, 0.02), M('ceramic', 'coral'), { p: [0, 0.86, -0.85] }); part(g, roundedBox(0.04, 0.44, 0.34, 0.02), M('ceramic', 'coral'), { p: [0, 1.08, -0.88] }); }
  if (k >= 3) { const p = group(g, { p: [0, 0.75, 0.98], name: 'prop' }); for (const a of [0, 1, 2]) part(p, roundedBox(0.09, 0.5, 0.025, 0.012), w, { p: [Math.sin(a * TAU / 3) * 0.25, Math.cos(a * TAU / 3) * 0.25, 0], r: [0, 0, -a * TAU / 3] }); part(p, sphere(0.075, 12, 8), b); bakeStatic(p); p.userData.keep = true; }
  return bakeStatic(g);
}
function pumpkin(k) {
  const g = new THREE.Group(), r = 0.1 + k * 0.17, leaf = M('vegetation', 'fern');
  part(g, lathe([[0.95, -0.05], [0.88, 0.06], [0.6, 0.1], [0.001, 0.12]], 30, 'patch'), M('stone', 'clay'));
  for (let i = 0; i < 6 + k; i++) { const a = i * 2.4, d = 0.35 + (i % 3) * 0.2; part(g, sphere(0.15, 10, 6), leaf, { p: [Math.sin(a) * d, 0.17 + (i % 2) * 0.05, Math.cos(a) * d], s: [1, 0.3, 1.2], r: [0.2, a, 0] }); }
  if (k > 0) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; part(g, sphere(r * 0.62, 12, 9), M('enamel', '#D9813A'), { p: [Math.sin(a) * r * 0.55, 0.07 + r * 0.6, Math.cos(a) * r * 0.55], s: [0.85, 1.05, 0.85] }); } part(g, cyl(0.035, 0.05, 0.14 + r * 0.2, 7), M('wood', 'moss'), { p: [0, 0.1 + r * 1.25, 0], r: [0.2, 0, 0.25] }); }
  if (k > 2) { part(g, cyl(0.02, 0.02, 0.7, 6), M('wood', 'honey'), { p: [0.75, 0.35, 0.3] }); part(g, roundedBox(0.4, 0.22, 0.03, 0.02), M('ceramic', 'cream'), { p: [0.75, 0.62, 0.32] }); part(g, sphere(0.05, 10, 6), M('ceramic', 'coral'), { p: [0.75, 0.62, 0.34], s: [1, 1, 0.3] }); }
  return bakeStatic(g);
}
function chess() {
  const g = new THREE.Group(); part(g, roundedBox(0.44, 0.03, 0.44, 0.01), M('wood', 'rust'));
  for (let i = 0; i < 16; i++) { const x = i % 4, z = Math.floor(i / 4); if ((x + z) % 2) part(g, roundedBox(0.095, 0.006, 0.095, 0.002, 1), M('ceramic', 'cream'), { p: [(x - 1.5) * 0.1, 0.017, (z - 1.5) * 0.1], cast: false }); }
  [[-1.5, -1.5], [-0.5, -1.5], [0.5, -0.5], [1.5, -1.5], [-0.5, 1.5], [0.5, 1.5], [1.5, 0.5], [-1.5, 0.5]].forEach(([x, z], i) => { const m = M('ceramic', i < 4 ? 'ink' : 'white'); part(g, cyl(0.014, 0.026, 0.07, 10), m, { p: [x * 0.1, 0.05, z * 0.1] }); part(g, sphere(0.019, 10, 8), m, { p: [x * 0.1, 0.095, z * 0.1] }); });
  return bakeStatic(g);
}
