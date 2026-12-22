// Gatherings: who goes to the town's events, and what they do there. Every event used to give residents a nudge toward it, and
// their timetable pulled them straight home again: a fair averaged less than one visitor. Now an event is part of the day. Each
// has parts to play (the Mayor judging, rivals minding their entries, traders behind their stalls, owners with their pets) and
// visitors who come for a couple of hours in their own time, look round, have a cup of something, clap, dance and go home.
//  · Fairs: entry tables you can walk round, scores that climb through the day, and at six the town gathers for the results.
//  · Market Day: four traders and their customers, who leave with something under their arm.
//  · Lantern Night: everyone holds a paper lantern, and one by one they let them go. You can send one up too.
//  · Pet Show and concerts: an audience that claps in the right places.
//  · A car broken down by the road has its owner standing beside it.
// The parts are played by sim/workdays.js, the same way people do their jobs.
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, sphere, cyl, torus, capsule, cone, roundedBox, lathe, bakeStatic } from '../gen/geo.js';
import { createProp } from '../gen/props.js';
import { PROPS } from '../world/layout.js';
import { festivalOn } from './festivals.js';
import { weekday, BX, BZ } from './bandstand.js';
import { firstName } from '../core/names.js';
import { rng } from '../core/util.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot, TAU = Math.PI * 2;
const PX = 6, PZ = 10, BOOTH = { x: 17, z: 3 }, OUT = Math.atan2(PX - BOOTH.x, PZ - BOOTH.z); // the way the judge's booth faces
const TABLES = [2.42, 2.92, 3.42, 3.92]; // bearings of the four entry tables from the fountain
const TRADERS = { fennel: ['Curiosities! Some of them real!', 'Everything must go. Not cheaply.'], rosalind: ['Plaice! Fresh as a slap!', 'Landed this morning, still cross.'], juno: ['Lettuces! They\'ve had a lovely life.', 'Smell that. Go on.'], bettina: ['Buns! Warm ones!', 'Last of the seed loaf!'] };
const GOODS = { fennel: 'parcel', rosalind: 'parcel', juno: 'honeyJar', bettina: 'parcel' };
const OWNERS = ['bettina', 'hollis', 'kit'];
const LOOKING = ['having a look round the fair', 'deciding which one I\'d vote for', 'not touching anything'];

export class Gatherings {
  constructor(game) {
    this.game = game; this.t = 0; this.sky = []; this.bits = []; this.cache = null; this.sayT = 6; this.sent = [-1, -1];
    game.interactions.add({ id: 'lantern_up', noAnim: true, pos: () => (game.events && game.events.festival ? { x: PX, y: 4.2, z: PZ } : null), r: 14, prio: 0.05,
      label: (p) => (this.sent[p.slot] === game.state.day ? null : '🏮 Send up a paper lantern'), act: (p) => this.sendUp(p) });
  }
  // ------------------------------------------------------------------ who's going to what, worked out once a day
  shows() {
    const g = this.game, day = g.state.day, key = `${day}|${g.npcs.list.length}`; if (this.cache && this.cache.key === key) return this.cache.list;
    const r = rng(day * 313 + 11), list = [], all = g.npcs.list.map((n) => n.id).sort(() => r() - 0.5), W = weekday(day), F = festivalOn(day);
    // w: where to hang about between things (not in the fountain, on the stage or in the fire)
    const off = (g.workdays && g.workdays.today(day)) || { pair: [] }; // two people with the afternoon to themselves
    const show = (id, x, z, h0, h1, on) => { const w = { fair: [-1, 8], market: [0, 0], lanterns: [-1, 8], petshow: [0, 8], concert: [0, 8], bonfire: [-7, -5], evening: [0, 8] }[id], s = { id, x, z, wx: x + w[0], wz: z + w[1], h0, h1, on, cast: {} }; list.push(s); return s; };
    const role = (s, id, name, spans, at) => { if (!g.npcs.byId[id] || s.cast[id]) return; s.cast[id] = { role: name, spans, x: at ? at.x : s.wx, z: at ? at.z : s.wz, e: [Math.floor(s.h0), 'plaza', 'gather'] }; };
    // who's having whom round for supper: settled first, so it isn't only whoever's left over (and Marlo has an inn to run)
    const B = g.bonds, pairs = [], busy = new Set(['marlo']), quiet = day % 5 && W !== 4 && W !== 6 && !(g.evenings && g.evenings.tonight(day));
    if (B) for (const home of ['res1', 'res2', 'res3'].sort(() => r() - 0.5)) {
      if (pairs.length >= (quiet ? 2 : 1)) break; const live = g.npcs.list.filter((n) => n.def.home === home).map((n) => n.id), host = live.filter((id) => !busy.has(id)).sort((a, b) => (a === 'teddy') - (b === 'teddy') || r() - 0.5)[0]; if (!host) continue;
      const guest = all.filter((id) => !busy.has(id) && !live.includes(id) && !live.some((o) => B.rivals(id, o)) && B.get(host, id) > 0).sort((a, b) => B.get(host, b) - B.get(host, a) + (r() - 0.5) * 40)[0]; if (!guest) continue;
      busy.add(host); busy.add(guest); pairs.push({ home, host, guest });
    }
    const free = all.filter((id) => !busy.has(id)); // for the evening's events
    if (F) {
      const s = show('fair', PX, PZ, 9, 18.5), end = [17.25, 18.45]; s.f = F; role(s, 'hollis', 'judge', [[8.8, 18.45]], { x: BOOTH.x + Math.sin(OUT) * 2.6, z: BOOTH.z + Math.cos(OUT) * 2.6 });
      const away = F.id === 'derby' ? { x: 30, z: 121 } : null; F.rivals.forEach(([id], i) => { role(s, id, 'rival', [[9, 17.25], end], away); if (s.cast[id]) s.cast[id].i = i; });
      if (F.id === 'derby' || F.id === 'frost') ['bettina', 'teddy'].forEach((id, i) => { role(s, id, 'treats', [[9, 17.25], end]); if (s.cast[id] && s.cast[id].role === 'treats') s.cast[id].i = i; });
      for (const id of all) { const a = 9.2 + r() * 2.4; role(s, id, 'visitor', [[a, a + 3.2 + r() * 3], end]); }
    } else if (W === 3) { // Market Day (sim/market.js)
      const s = show('market', PX, PZ + 6, 8, 14); Object.keys(TRADERS).forEach((id, i) => { role(s, id, 'trader', [[7.8, 14]]); if (s.cast[id]) s.cast[id].i = i; });
      let early = 5; for (const id of all.filter((x) => !s.cast[x]).slice(0, 10)) { const a = early-- > 0 ? 8.1 + r() * 0.4 : 8.2 + r() * 3.6; role(s, id, 'shopper', [[a, a + 1.8 + r()]]); }
    }
    if (W === 5 && !F) { const s = show('petshow', BX, BZ, 10, 16); OWNERS.forEach((id, i) => { role(s, id, 'owner', [[9.8, 16]]); if (s.cast[id]) s.cast[id].i = i; }); let early = 5; for (const id of all.filter((x) => !off.pair.includes(x) && !s.cast[x]).slice(0, 10)) { const a = early-- > 0 ? 9.9 : 10 + r() * 3.4; role(s, id, 'audience', [[a, a + 1.8 + r()]]); } }
    if (W === 4 || W === 6) { const s = show('concert', BX, BZ, 18, 21, () => g.park.band.isConcertTime()); for (const id of free.slice(0, 9)) role(s, id, 'audience', [[17.8 + r() * 0.5, 21]]); }
    if (day % 5 && W !== 4 && W !== 6 && g.evenings && g.evenings.tonight(day)) { const q = g.evenings.spot, s = show('bonfire', q.x, q.z, 19, 23, () => g.evenings.on()); let k = 0; for (const id of free) if (k < 7 && g.npcs.byId[id].def.look.animationPersonality !== 'elderly') { role(s, id, 'fireside', [[19.2 + r() * 0.8, 22.5]]); k++; } }
    if (day % 5 === 0) { const s = show('lanterns', PX, PZ, 19, 23), C = list.find((q) => q.id === 'concert'); for (const id of free.slice().reverse().slice(0, 10)) { const a = C && C.cast[id] ? 21 : 18.8 + r() * 0.5; role(s, id, 'lantern', [[a, 22.4 + r() * 0.5]]); } }
    // the rest of the evening: friends round for supper, and the usual faces at the inn
    const out = new Set(); for (const s of list) for (const [id, c] of Object.entries(s.cast)) if (c.spans.some(([, b]) => b > 19)) out.add(id);
    const E = show('evening', PX, PZ, 19, 23); out.add('marlo');
    for (const q of pairs) { const b = g.world.buildings[q.home]; for (const [id, name] of [[q.host, 'host'], [q.guest, 'guest']]) { out.add(id); role(E, id, name, [[name === 'host' ? 18.6 : 19.1, 22.3]], b.door); const c = E.cast[id]; if (c) { c.home = q.home; c.with = name === 'host' ? q.guest : q.host; if (name === 'host') c.e = [18, q.home, 'sleep']; } } }
    const inn = [], left = (id) => { const h = g.npcs.byId[id].def.home; return !/^res/.test(h) || g.npcs.list.some((n) => n.def.home === h && n.id !== id && !inn.includes(n.id) && (!out.has(n.id) || (E.cast[n.id] && E.cast[n.id].home === h))); }; // somebody stays in at every house
    for (const id of all) { if (inn.length >= 5 || out.has(id) || ['agnes', 'bettina'].includes(id) || !left(id)) continue; inn.push(id); role(E, id, 'regular', [[19 + r() * 0.9, 21.6 + r() * 1.2]]); if (E.cast[id]) E.cast[id].e = [19, 'inn', 'eat']; }
    this.cache = { key, list }; return list;
  }
  /** The part someone has in something that's on right now, or null. */
  part(n, h = this.game.state.hour) {
    const b = this.game.events && this.game.events.breakdown; // stuck by the roadside with a steaming bonnet
    for (const s of this.shows()) { const c = s.cast[n.id]; if (c && c.role === 'regular' && this.game.interiors && this.game.interiors.visiting(n.def.home)) continue; // you're round at theirs: they're not going anywhere
      if (c && (!s.on || s.on()) && c.spans.some(([a, z]) => h >= a && h < z)) { c.s = s; return c; } }
    if (b && b.npc === n.id && h >= 9 && h < 16 && !b.leaving) { const c = b.part || (b.part = { role: 'stranded', x: b.x, z: b.z, e: [9, 'plaza', 'gather'], s: { id: 'breakdown', x: b.x, z: b.z, b } }); return c; }
    return null;
  }
  entry(n, h) { const c = this.part(n, h); return c ? c.e : null; }
  dest(n) { const c = this.part(n); if (c && c.home) return { x: c.x, z: c.z, loc: 'world', hide: true }; return c ? { x: c.x, z: c.z, loc: 'world', wander: 2.5 } : { x: PX, z: PZ + 6, loc: 'world', wander: 3 }; }
  /** People with a part to play aren't for borrowing (market customers, onlookers…). */
  busy(n) { const c = this.part(n); return !!c && c.s.id !== 'evening' && !['fireside', 'visitor', 'shopper', 'audience', 'lantern'].includes(c.role); }
  ceremony() { const f = this.game.festivals; return !!(f && f.fair && this.game.state.hour >= 17.25); }
  // ------------------------------------------------------------------ what there is to do
  table(i) { const a = TABLES[i], R = 9.2; return { x: PX + Math.sin(a) * R, z: PZ + Math.cos(a) * R, yaw: a + Math.PI }; }
  jobs(n) {
    const c = this.part(n); if (!c) return []; const s = c.s, out = [], L = (x, z, yaw, o) => out.push({ x, z, yaw, dur: [12, 24], ...o });
    const mug = { act: 'sip', prop: 'mug', level: true, dur: [18, 30] }, round = (n0, R0, R1, a0, a1, x, z) => Array.from({ length: n0 }, (_, i) => { const a = a0 + (a1 - a0) * i / (n0 - 1), R = i % 2 ? R0 : R1; return [x + Math.sin(a) * R, z + Math.cos(a) * R, a + Math.PI]; });
    if (s.id === 'breakdown') { const b = s.b, y = b.root.rotation.y, f = (d, w) => [b.x + Math.sin(y) * d + Math.cos(y) * w, b.z + Math.cos(y) * d - Math.sin(y) * w]; const at = f(2.9, 0), by = f(0.6, -1.7); L(at[0], at[1], y + Math.PI, { act: 'tinker', doing: 'trying to look as though I know what this is', dur: [14, 24] }); L(by[0], by[1], y - Math.PI / 2, { act: 'scan', every: 3, doing: 'hoping somebody with a wrench comes by', dur: [12, 20] }); return out; }
    if (s.id === 'fair') {
      if (this.ceremony()) { // everybody faces the booth
        if (c.role === 'judge') { L(BOOTH.x + Math.sin(OUT) * 1.7, BOOTH.z + Math.cos(OUT) * 1.7, OUT, { act: 'write', prop: 'notebook', side: 'L', level: true, doing: 'adding up. Twice', dur: [40, 60] }); return out; }
        for (const [x, z, y] of round(18, 5.0, 6.7, OUT - 0.95, OUT + 0.95, BOOTH.x, BOOTH.z)) L(x, z, y, { act: 'nod', every: 5, doing: 'waiting for the results', dur: [60, 80] }); return out;
      }
      if (c.role === 'judge') {
        L(BOOTH.x + Math.sin(OUT) * 1.7 + Math.cos(OUT) * 0.9, BOOTH.z + Math.cos(OUT) * 1.7 - Math.sin(OUT) * 0.9, OUT, { act: 'gesture', every: 3.5, doing: 'keeping order, and an eye on the cake', dur: [16, 26] });
        if (this.entries(s.f)) for (let i = 0; i < 4; i++) { const T = this.table(i); L(T.x + Math.sin(T.yaw) * 1.35, T.z + Math.cos(T.yaw) * 1.35, T.yaw + Math.PI, { act: 'write', prop: 'notebook', side: 'L', level: true, doing: 'judging. Impartially', dur: [10, 16], judge: i }); } return out;
      }
      if (c.role === 'rival' && s.f.id === 'derby') { [[30.55, 116.5, 1], [29.45, 119.5, -1], [30.55, 122.5, 1], [29.45, 125.5, -1]].forEach(([x, z, k], i) => { if (i === c.i) L(x, z, k * Math.PI / 2, { act: 'fish', prop: 'rod', rot: [2.3, 0, 0], fish: true, doing: 'winning the derby, if you\'d stop talking', dur: [60, 90] }); }); return out; }
      if (c.role === 'rival' && s.f.id === 'frost') { const r = rng(this.game.state.day * 7 + c.i); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = 17 + r() * 22, x = PX + Math.sin(a) * d, z = PZ + Math.cos(a) * d; L(x, z, r() * TAU, { act: pick(['scan', 'pat', 'scan']), every: 1.8, doing: 'hunting for lanterns. Don\'t look where I\'m looking', dur: [4, 7], quick: true }); } return out; }
      if (c.role === 'rival' || c.role === 'treats') { const T = this.table(c.i); L(T.x - Math.sin(T.yaw) * 1.15, T.z - Math.cos(T.yaw) * 1.15, T.yaw, { act: c.role === 'treats' ? 'gesture' : pick(['gesture', 'hips', 'wipe']), every: 4, doing: c.role === 'treats' ? 'keeping everyone fed' : 'minding my entry. That one. The good one', dur: [40, 70] }); return out; }
      for (let i = 0; i < 4; i++) { if (!this.entries(s.f) && i > 1) continue; const T = this.table(i); for (const w of [-0.75, 0.75]) L(T.x + Math.sin(T.yaw) * 1.4 + Math.cos(T.yaw) * w, T.z + Math.cos(T.yaw) * 1.4 - Math.sin(T.yaw) * w, T.yaw + Math.PI, { act: pick(['think', 'nod', 'point']), every: 2.8, doing: pick(LOOKING), dur: [8, 14], w: 2 }); }
      for (const [x, z, y] of round(6, 5.4, 6.2, 0.2, 5.4, PX, PZ)) L(x, z, y + Math.PI, { ...mug, doing: 'having a sit-down without the sitting' });
      for (const [x, z, y] of round(4, 7.4, 7.9, 4.3, 5.6, PX, PZ)) L(x, z, y, { act: 'dance', every: 2.6, doing: 'dancing. There\'s music if you listen', dur: [9, 14] });
      return out;
    }
    if (s.id === 'market') {
      const S = PROPS.filter((q) => q[0] === 'stall' && hyp(q[1] - PX, q[2] - PZ) < 14).slice(0, 4), names = Object.keys(TRADERS);
      if (c.role === 'trader') { const q = S[c.i]; if (q) L(q[1] - Math.sin(q[3]) * 1.15, q[2] - Math.cos(q[3]) * 1.15, q[3], { act: 'gesture', every: 3.6, doing: 'selling. Are you buying?', dur: [50, 80] }); return out; }
      S.forEach((q, i) => { for (const w of [-0.5, 0.5]) L(q[1] + Math.sin(q[3]) * 1.35 + Math.cos(q[3]) * w, q[2] + Math.cos(q[3]) * 1.35 - Math.sin(q[3]) * w, q[3] + Math.PI, { act: pick(['think', 'nod', 'point']), every: 2.6, doing: 'just browsing', dur: [8, 15], buy: names[i] }); });
      for (const [x, z, y] of round(4, 5.3, 6, 3.6, 5.6, PX, PZ)) L(x, z, y + Math.PI, { ...mug, doing: 'recovering from the prices' }); return out;
    }
    if (s.id === 'petshow' && c.role === 'owner') { const a = [-0.75, 0, 0.75][c.i]; L(BX + Math.sin(a) * 4.5, BZ + Math.cos(a) * 4.5, a + Math.PI, { act: pick(['wave', 'point']), every: 3.4, doing: 'being calm on my pet\'s behalf', dur: [30, 50] }); return out; }
    if (s.id === 'petshow' || s.id === 'concert') { for (const [x, z, y] of round(15, 6.1, 7.6, -1.35, 1.35, BX, BZ)) L(x, z, y, s.id === 'concert' && hyp(x - BX, z - BZ) < 7 ? { act: 'sway', doing: 'listening. I love this one', dur: [18, 34] } : { act: 'clap', every: 4.5, doing: s.id === 'concert' ? 'listening. I love this one' : 'picking a favourite', dur: [18, 34] }); return out; }
    if (s.id === 'lanterns') { for (const [x, z, y] of round(14, 5.8, 7.6, 0, TAU * 13 / 14, PX, PZ)) L(x, z, y, { act: 'bear', hold: 'paperLantern', doing: 'thinking of something to wish for', dur: [9, 20], release: true, w: 2 }); for (const [x, z, y] of round(5, 9, 9.6, 2, 4.4, PX, PZ)) L(x, z, y, { act: 'dance', every: 2.8, doing: 'dancing by lantern light', dur: [8, 14] }); return out; }
    return out;
  }
  entries(f) { return f.id === 'blossom' || f.id === 'supper'; }
  /** A job came to its end (sim/workdays.js): the lantern goes up, the shopper takes something home, the judge says something. */
  finished(n, s) {
    const g = this.game, near = g.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 40); if (!near) return;
    if (s.release) { this.lanternFrom(n.pos.x + Math.sin(n.yaw) * 0.4, n.pos.y + 1.4, n.pos.z + Math.cos(n.yaw) * 0.4); n.anim.play('scan', 2.4); n.ch.face.expression = 'happy'; n.exprT = 3; if (g.reactions && Math.random() < 0.3) g.reactions.say(n, pick(['Up you go.', 'That one\'s for my gran.', 'I\'m not telling you what I wished.', 'Look at it! Look at it go!']), 3); }
    if (s.buy && Math.random() < 0.6 && g.lives) { const T = g.npcs.byId[s.buy]; n.anim.play('interact', 0.8); if (T && T.job && T.job.phase === 'do') T.anim.play('interact', 0.8); g.lives.carry(n, GOODS[s.buy], 60); g.lives.bubble(n, pick(['🧺', '😊', '🍞']), 1.8); }
    if (s.judge !== undefined && g.reactions && Math.random() < 0.7) g.reactions.say(n, pick(['Hm. HM.', 'Remarkable. I shall write "remarkable".', 'Is it meant to lean?', 'I am giving nothing away.', 'May I try a corner?']), 2.8);
  }
  // ------------------------------------------------------------------ the entry tables (built with the fair)
  dress(root, f) {
    const g = this.game, H = g.world.height, cols = [];
    for (let i = 0; i < (this.entries(f) ? 4 : 2); i++) {
      const T = this.table(i), y = Math.max(H(T.x, T.z), g.world.col.topAt(T.x, T.z, 5, 'world')), o = entryTable(f.colors[i % f.colors.length], this.entries(f) ? f.id : 'treats', i); o.position.set(T.x, y, T.z); o.rotation.y = T.yaw; root.add(o);
      cols.push(g.world.col.add({ type: 'box', x: T.x, z: T.z, hx: 0.85, hz: 0.4, rot: T.yaw, y0: y - 1, y1: y + 0.95 }));
    }
    return cols;
  }
  // ------------------------------------------------------------------ results: everyone round the booth, third, second, first
  results(S, done) { this.cer = { t: 0, k: 0, S, done }; }
  runResults(dt) {
    const C = this.cer; if (!C) return; const g = this.game, f = g.festivals; C.t += dt; const J = g.npcs.byId.hollis, nm = (s) => (s.us ? 'Team Brightwater' : s.name), [a, b, c] = C.S;
    const steps = [[0.4, 'Friends! Neighbours! I have counted twice.'], [4, `In third place… ${nm(c)}!`, c], [8, `Second… and it was close… ${nm(b)}!`, b], [12.2, 'And the winner…'], [15, `${nm(a)}!`, a, true]];
    while (C.k < steps.length && C.t >= steps[C.k][0]) {
      const [, line, who, win] = steps[C.k++]; if (g.reactions && J && J.visible) { g.reactions.say(J, line, 3.6); J.anim.play(win ? 'celebrate' : 'gesture', 1.6); }
      for (const p of g.players) if (p && p.loc === 'world' && hyp(p.pos.x - BOOTH.x, p.pos.z - BOOTH.z) < 30) { g.caption(p, `${f.today ? f.today.icon : '🏅'} Mayor Hollis: “${line}”`); if (who && who.us) p.anim.play('celebrate', 1.6); }
      if (!who) continue; const N = !who.us && g.npcs.byId[who.id];
      this.clap(BOOTH.x, BOOTH.z, 16, win ? 3.4 : 2.2, N); if (N && N.visible) { N.anim.play('celebrate', win ? 2.6 : 1.6); N.ch.face.expression = win ? 'laugh' : 'happy'; N.exprT = 4; if (g.lives) g.lives.lift(N.id, win ? 0.25 : 0.1, win ? `I won the ${f.today ? f.today.name : 'fair'}` : undefined); }
      if (win) { g.audio.sfx('fanfare'); const ps = who.us ? g.players.filter((p) => p && p.loc === 'world' && hyp(p.pos.x - BOOTH.x, p.pos.z - BOOTH.z) < 30).map((p) => p.pos) : N ? [N.pos] : []; for (const q of [...ps, { x: BOOTH.x + Math.sin(OUT) * 3, y: 4.2, z: BOOTH.z + Math.cos(OUT) * 3 }]) this.confetti(q.x, q.y + 2.6, q.z); }
    }
    if (C.t > 17.5) { this.cer = null; C.done(); }
  }
  /** Everyone in earshot claps. */
  clap(x, z, r, secs, but) { const g = this.game; for (const n of g.npcs.list) if (n !== but && n.visible && n.loc === 'world' && !n.talkingTo && !n.umb && hyp(n.pos.x - x, n.pos.z - z) < r && n.id !== 'hollis') { n.anim.play('clap', secs + Math.random() * 0.8); n.ch.face.expression = 'happy'; n.exprT = secs; } g.audio.sfx('cheer', { x, y: 4, z }); }
  confetti(x, y, z) {
    const N = 70, m = new THREE.InstancedMesh(this.cg || (this.cg = new THREE.PlaneGeometry(0.09, 0.05)), this.cm || (this.cm = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), N), c = new THREE.Color(), P = [];
    for (let i = 0; i < N; i++) { m.setColorAt(i, c.set(['#D46A4C', '#E8B84B', '#387D78', '#F6EEDC', '#C9A2C9', '#7FB8D8'][i % 6])); P.push([x, y, z, (Math.random() - 0.5) * 4.5, 2 + Math.random() * 3.2, (Math.random() - 0.5) * 4.5, Math.random() * 9]); }
    m.frustumCulled = false; this.game.scene.add(m); this.bits.push({ m, P, t: 0 });
  }
  // ------------------------------------------------------------------ paper lanterns
  lanternFrom(x, y, z) { if (this.sky.length > 22) return; const o = createProp('paperLantern'); o.position.set(x, y, z); this.game.scene.add(o); this.sky.push({ o, t: 0, x, y, z, a: Math.random() * TAU }); }
  sendUp(p) {
    const g = this.game, day = g.state.day; if (this.sent[p.slot] === day) return; this.sent[p.slot] = day; const o = g.partnerOf && g.partnerOf(p);
    p.vel.set(0, 0, 0); p.anim.play('celebrate', 1.4); this.lanternFrom(p.pos.x + Math.sin(p.yaw) * 0.5, p.pos.y + 1.6, p.pos.z + Math.cos(p.yaw) * 0.5); g.audio.sfx('chime', p.pos);
    if (o && this.sentT !== undefined && this.t - this.sentT < 12 && this.sent[o.slot] === day) { g.toast(null, '🏮🏮 Two lanterns, side by side, all the way up.', 'big'); if (g.together) g.together.grow(30); }
    else g.toast(p, `🏮 ${pick(['Up it goes. You make a wish and keep it to yourself.', 'It wobbles, thinks about it, and floats away over the roofs.', 'The whole plaza watches yours go.'])}`);
    this.sentT = this.t; for (const n of g.npcs.list) if (n.visible && n.lod === 0 && n.loc === 'world' && !n.anim.action && hyp(n.pos.x - p.pos.x, n.pos.z - p.pos.z) < 9) { n.anim.play('scan', 2); g.npcs.befriend(n.id, p.slot, 0.1); }
  }
  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.game; if (!g.started) return; this.t += dt; this.runResults(dt);
    for (const L of this.sky.slice()) { L.t += dt; const k = L.t; L.o.position.set(L.x + Math.sin(k * 0.35 + L.a) * 1.1 + k * 0.32, L.y + k * 0.95 + Math.sin(k * 0.9) * 0.15, L.z + Math.cos(k * 0.3 + L.a) * 1.1); L.o.rotation.y = k * 0.3; if (k > 42) { L.o.scale.setScalar(Math.max(0.01, 1 - (k - 42) / 6)); if (k > 48) { g.scene.remove(L.o); this.sky.splice(this.sky.indexOf(L), 1); } } }
    for (const C of this.bits.slice()) {
      C.t += dt; const o = this._o || (this._o = new THREE.Object3D()); C.P.forEach((q, i) => { q[4] = Math.max(-0.9, q[4] - 5.5 * dt); q[3] *= 1 - dt * 0.9; q[5] *= 1 - dt * 0.9; q[0] += q[3] * dt + Math.sin(C.t * 3 + q[6]) * 0.006; q[1] += q[4] * dt; q[2] += q[5] * dt; o.position.set(q[0], q[1], q[2]); o.rotation.set(C.t * 5 + q[6], C.t * 3 + q[6] * 2, 0); o.updateMatrix(); C.m.setMatrixAt(i, o.matrix); }); C.m.instanceMatrix.needsUpdate = true;
      if (C.t > 5.5) { g.scene.remove(C.m); C.m.dispose(); this.bits.splice(this.bits.indexOf(C), 1); }
    }
    // the noise of it: calls from the stalls, news of the scores, a word from somebody stranded
    this.sayT -= dt; if (this.sayT > 0 || this.cer) return; this.sayT = 7 + Math.random() * 7; const R = g.reactions; if (!R) return;
    const heard = (n, d) => n && n.visible && n.loc === 'world' && !n.talkingTo && n.job && n.job.phase === 'do' && g.players.some((p) => p && p.loc === 'world' && !p.dialog && hyp(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < d);
    for (const s of this.shows()) {
      if (s.id === 'market') { const id = pick(Object.keys(TRADERS)), n = g.npcs.byId[id]; if (s.cast[id] && n && this.part(n) === s.cast[id] && heard(n, 20)) { R.say(n, pick(TRADERS[id]), 3); return; } }
      if (s.id === 'fair' && g.festivals.fair && !this.ceremony()) { const J = g.npcs.byId.hollis; if (heard(J, 26) && Math.random() < 0.5) { const S = g.festivals.standings(); R.say(J, pick([`${S[0].us ? 'Brightwater' : S[0].name} in front! ${S[1].us ? 'Brightwater' : S[1].name} close behind!`, 'Results at six o\'clock sharp!', 'Form an orderly crowd!']), 3.4); return; } }
    }
    const b = g.events.breakdown, o = b && g.npcs.byId[b.npc]; if (b && heard(o, 18) && b.called !== g.state.day) { b.called = g.state.day; o.anim.play('wave', 1.6); R.say(o, pick(['Hello! You don\'t have a wrench, do you?', 'It just went "clonk" and stopped.', 'I\'ve tried asking it nicely.']), 3.6); }
  }
}

// ------------------------------------------------------------------ an entry table: cloth, rosette and whatever's on show
function entryTable(color, kind, i) {
  const g = new THREE.Group(), cloth = M('ceramic', color), b = M('brass');
  part(g, roundedBox(1.7, 0.05, 0.8, 0.02), M('wood', 'honey'), { p: [0, 0.88, 0] }); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, cyl(0.03, 0.035, 0.86, 8), M('wood', 'clay'), { p: [x * 0.76, 0.43, z * 0.32] });
  part(g, roundedBox(1.74, 0.02, 0.84, 0.01), cloth, { p: [0, 0.915, 0] }); part(g, roundedBox(1.74, 0.3, 0.02, 0.01), cloth, { p: [0, 0.77, 0.42] });
  for (let k = 0; k < 9; k++) part(g, cyl(0.095, 0.095, 0.02, 14), k % 2 ? M('ceramic', 'cream') : cloth, { p: [-0.77 + k * 0.193, 0.62, 0.425], r: [Math.PI / 2, 0, 0], cast: false });
  part(g, cyl(0.1, 0.1, 0.02, 18), M('ceramic', 'cream'), { p: [0, 0.78, 0.44], r: [Math.PI / 2, 0, 0], cast: false }); part(g, sphere(0.05, 10, 6), b, { p: [0, 0.78, 0.455], s: [1, 1, 0.4], cast: false }); for (const s of [-1, 1]) part(g, roundedBox(0.045, 0.16, 0.01, 0.004, 1), M('ceramic', 'coral'), { p: [s * 0.035, 0.67, 0.445], r: [0, 0, s * 0.2], cast: false });
  const top = 0.93, pot = (x, z, c, s = 1) => part(g, lathe([[0.001, 0], [0.09, 0], [0.12, 0.16], [0.135, 0.16], [0.135, 0.19], [0.1, 0.19], [0.001, 0.17]], 18, 'fairpot'), M('ceramic', c), { p: [x, top, z], s });
  if (kind === 'blossom') {
    const cs = [['coral', 'butter'], ['lilac', 'white'], ['rose', 'cream'], ['sky', 'butter']][i];
    [-0.55, 0, 0.55].forEach((x, k) => { const s = k === 1 ? 1.35 : 1; pot(x, 0, k % 2 ? 'teal' : 'terracotta', s); for (let j = 0; j < (k === 1 ? 11 : 7); j++) { const a = j * 2.4, d = Math.sqrt(j) * 0.052 * s, hh = top + (0.42 - d * 0.7) * s + (k === 1 ? 0.06 : 0); part(g, cyl(0.007, 0.007, 0.24 * s, 5), M('ceramic', 'moss'), { p: [x + Math.sin(a) * d * 0.7, hh - 0.12 * s, Math.cos(a) * d * 0.7], cast: false }); part(g, sphere(0.045 * s, 10, 7), M('ceramic', cs[j % 2]), { p: [x + Math.sin(a) * d, hh, Math.cos(a) * d], s: [1, 0.7, 1] }); part(g, sphere(0.018 * s, 7, 5), M('ceramic', 'mustard'), { p: [x + Math.sin(a) * d, hh + 0.028 * s, Math.cos(a) * d], cast: false }); } for (let j = 0; j < 5; j++) part(g, sphere(0.06 * s, 8, 5), M('vegetation', 'fern'), { p: [x + Math.sin(j * 1.26) * 0.09 * s, top + 0.2 * s, Math.cos(j * 1.26) * 0.09 * s], s: [1, 0.5, 1] }); });
  } else {
    // supper and treats: a pot or a tall cake in the middle, plates either side
    if (i % 2) { let y = top + 0.01; part(g, cyl(0.2, 0.12, 0.03, 22), M('porcelain', 'white'), { p: [0, y + 0.04, 0] }); y += 0.055; for (let k = 0; k < 3 + i; k++) { const r = 0.17 - k * 0.022; part(g, cyl(r, r, 0.06, 24), M('ceramic', k % 2 ? 'blush' : '#D9A760'), { p: [0, y + 0.03, 0] }); part(g, torus(r, 0.012, 6, 24), M('ceramic', 'white'), { p: [0, y + 0.06, 0], r: [Math.PI / 2, 0, 0], cast: false }); y += 0.066; } part(g, sphere(0.03, 10, 8), M('enamel', 'coral'), { p: [0, y + 0.02, 0] }); }
    else { part(g, lathe([[0.001, 0], [0.17, 0], [0.21, 0.07], [0.2, 0.2], [0.215, 0.21], [0.001, 0.21]], 26, 'fairstew'), M('enamel', 'midnight'), { p: [0, top, 0] }); part(g, lathe([[0.215, 0], [0.14, 0.05], [0.001, 0.07]], 26, 'fairlid'), M('enamel', 'teal'), { p: [0, top + 0.215, 0] }); part(g, sphere(0.03, 10, 8), b, { p: [0, top + 0.3, 0] }); for (const s of [-1, 1]) part(g, torus(0.04, 0.012, 6, 14), b, { p: [s * 0.22, top + 0.13, 0], r: [0, 0, 0] }); }
    for (const s of [-1, 1]) { part(g, cyl(0.17, 0.12, 0.02, 24), M('porcelain', 'white'), { p: [s * 0.54, top + 0.012, 0] }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; part(g, sphere(0.05, 10, 7), M('ceramic', (k + i) % 2 ? '#DDA458' : '#B9743A'), { p: [s * 0.54 + Math.sin(a) * 0.085, top + 0.05, Math.cos(a) * 0.085], s: [1, 0.7, 1] }); } part(g, sphere(0.05, 10, 7), M('ceramic', 'cream'), { p: [s * 0.54, top + 0.09, 0], s: [1, 0.7, 1] }); }
  }
  return bakeStatic(g);
}
