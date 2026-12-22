// Home life: what goes on behind the doors once people are in. Residents used to sit in a chair until you left. Now they cook,
// read by the fire, work at whatever they're working on, water the plants, play the piano at the inn; Marlo brings the tray round.
//  · Some evenings a friend comes to supper (sim/gatherings.js decides who: people who get on, never people who don't).
//  · There's supper on the stove at each house, and enough for you both.
//  · From the street you can tell who's in: a house has its windows lit while somebody's up, and they go out one by one.
// The doing itself is sim/workdays.js, the same as people's jobs. This only runs a room somebody is standing in.
import { windowLights } from '../gen/building.js';
import { Paths } from '../world/paths.js';
import { firstName } from '../core/names.js';
import { rng } from '../core/util.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot, PI = Math.PI, BED = 22.4;
// what there is to do in each room: [x, z, facing, act, extra]. `who`: only them. Seats come from the room itself.
const STIR = { act: 'stir', prop: 'spoon', dur: [16, 28], cook: true };
const ROOMS = {
  res1: [[4.6, -3.0, PI / 2, { ...STIR, doing: 'seeing to supper' }], [0.6, -3.0, PI, { act: 'write', prop: 'notebook', side: 'L', level: true, doing: 'inking in a footpath', who: 'agnes', dur: [20, 34], w: 2 }], [0.6, -3.0, PI, { act: 'write', prop: 'notebook', side: 'L', level: true, doing: 'answering letters', who: 'hollis', dur: [16, 28] }],
    [-1.2, -3.1, PI, { act: 'point', every: 2.6, doing: 'finding us on the globe', dur: [9, 14] }], [3.6, -3.3, PI, { act: 'point', every: 3, doing: 'choosing something to read', dur: [7, 11] }], [4.7, -0.8, PI / 2, { act: 'wipeT', prop: 'cloth', doing: 'dusting. Reluctantly', dur: [8, 13] }],
    [0.1, -3.0, PI, { act: 'toss', every: 2, doing: 'feeding the fish. They know my step', who: 'rosalind', dur: [8, 12], w: 2 }], [-2.2, 3.0, 2.4, { act: 'gesture', every: 2.8, doing: 'trying the speech on the furniture', who: 'hollis', dur: [12, 20] }]],
  res2: [[-4.5, 1.6, -PI / 2, { ...STIR, doing: 'keeping an eye on supper' }], [-3.6, -2.9, PI, { act: 'hammer', prop: 'hammer', doing: 'fixing the toaster. Again', who: 'oona', dur: [16, 28], w: 2 }], [-3.2, -2.9, PI, { act: 'tinker', prop: 'wrench', doing: 'tuning the radio', who: 'dash', dur: [10, 16] }],
    [3.6, -3.2, PI, { act: 'scrub', prop: 'cloth', doing: 'polishing the trophies', who: 'dash', dur: [12, 20], w: 2 }], [4.4, -2.0, PI / 2, { act: 'toss', every: 1.8, doing: 'giving the bird its supper', who: 'sable', dur: [9, 14], w: 2 }], [-4.3, 3.3, -2.0, { act: 'pour', prop: 'wateringCan', rot: [0.8, 0, 0], doing: 'watering the plants', dur: [8, 12] }], [0.6, -3.3, PI, { act: 'think', every: 3.4, doing: 'looking at that picture', dur: [7, 11] }]],
  res3: [[4.6, -3.2, PI / 2, { ...STIR, doing: 'making far too much supper' }], [-3.6, -2.8, PI, { act: 'tinker', prop: 'wrench', doing: 'nearly inventing something', who: 'kit', dur: [18, 30], w: 2 }], [4.3, -1.6, PI / 2, { act: 'pour', prop: 'wateringCan', rot: [0.8, 0, 0], doing: 'having a word with the ferns', who: 'juno', dur: [9, 14], w: 2 }],
    [-4.3, 3.2, -2.0, { act: 'pour', prop: 'wateringCan', rot: [0.8, 0, 0], doing: 'watering the big one', dur: [8, 12] }], [1.0, -2.4, PI, { act: 'sway', doing: 'listening to that record again', dur: [12, 20] }], [1.9, -2.0, 3.6, { act: 'dance', every: 2.8, doing: 'dancing in my socks', dur: [9, 14] }], [3.6, -3.2, PI, { act: 'point', every: 3, doing: 'choosing something to read', dur: [7, 11] }]],
  inn: [[6.2, -2.4, PI / 2, { act: 'piano', doing: 'playing requests', dur: [26, 40], song: true, guests: true, w: 2, stool: [6.65, -2.4] }], [5.0, -1.4, 1.9, { act: 'sway', doing: 'singing along', dur: [14, 24], guests: true }], [4.9, -3.6, 0.9, { act: 'clap', every: 3.4, doing: 'enjoying the music', dur: [12, 20], guests: true }], [-5.9, 3.9, -2.0, { act: 'warm', doing: 'getting warm', dur: [12, 20], guests: true }],
    [-4, -4.55, 0, { act: 'wipeT', prop: 'cloth', doing: 'polishing the same bit of counter', who: 'marlo', dur: [10, 16] }], [-2.9, -4.55, 0, { act: 'write', prop: 'notebook', side: 'L', level: true, doing: 'doing the books. There\'s a poem in the margin', who: 'marlo', dur: [10, 16] }],
    ...[[1.7, 1.5, PI / 2], [3.5, 3.6, PI], [-4.2, 2.0, -PI / 2], [6.2, 3.4, PI / 2]].map(([x, z, y]) => [x, z, y, { from: [-4, -2.5], chest: 'tray', act: 'interact', doing: 'bringing a tray round', who: 'marlo', dur: [1.6, 2.4], serve: true }])],
};
const SEATED = [{ act: 'read', prop: 'book', level: true, doing: 'reading. It was just getting good', dur: [30, 60] }, { act: 'sip', prop: 'mug', level: true, doing: 'having a quiet cup of tea', dur: [24, 44] }];
const CARDS = { act: 'think', every: 4.5, doing: 'losing at cards', dur: [30, 60] };
const HELLO = { host: ['Come in, come in! Mind the rug.', 'You found us! Shoes wherever.', 'There\'s supper, if you\'re hungry.'], caller: ['Oh, are you here for supper too?', 'You two as well! It\'s a party.'] };
const TUNES = [[0, 4, 7, 12, 7, 4, 5, 9, 12, 9, 5, 4], [7, 7, 9, 7, 12, 11, 7, 7, 9, 7, 14, 12], [0, 2, 4, 5, 7, 7, 9, 9, 7, 5, 4, 2]];

export class Homelife {
  constructor(game) {
    this.game = game; this.t = 0; this.scanT = 0; this.ways = {}; this.rooms = {}; this.pot = {}; this.said = {}; this.note = 0; this.noteT = 0;
    // supper: on the stove from half past seven
    for (const id of ['res1', 'res2', 'res3']) game.interactions.add({ id: 'supper_' + id, loc: id, noAnim: false, pos: () => { const q = this.stove(id); return q && this.supperOn(id) ? { x: q[0], y: 0, z: q[1] } : null; }, r: 1.7, prio: 0.6,
      label: (p) => (this.ate(p, id) ? null : '🍲 Help yourself to supper'), act: (p) => this.supper(p, id) });
  }
  get D() { const st = this.game.state; return st.homelife || (st.homelife = { ate: {} }); }
  room(id) { return this.game.interiors.list[id]; }
  way(loc) { return this.ways[loc] || (this.ways[loc] = new Paths(this.game.world, loc)); }
  stove(id) { const s = ROOMS[id].find((q) => q[3].cook), o = this.room(id).origin; return [o.x + s[0], o.z + s[1]]; }
  supperOn(id) { const h = this.game.state.hour; return h >= 19 && h < 22.8 && this.game.npcs.list.some((n) => n.inside === id); }
  ate(p, id) { return this.D.ate[p.slot + id] === this.game.state.day; }
  supper(p, id) {
    const g = this.game, day = g.state.day; if (this.ate(p, id)) return; this.D.ate[p.slot + id] = day; const here = g.npcs.list.filter((n) => n.inside === id), o = g.partnerOf && g.partnerOf(p);
    p.vel.set(0, 0, 0); p.holdFor('bowl', 3.4); p.anim.play('sip', 3.2); g.audio.sfx('pickup', p.pos); if (p.heal) p.heal(20);
    for (const n of here) { g.npcs.befriend(n.id, p.slot, 0.2); if (g.lives) g.lives.lift(n.id, 0.03); } const h = pick(here.filter((n) => n.insideRole === 'host').concat(here)); if (h && g.reactions) g.reactions.say(h, pick(['There\'s more! There\'s always more.', 'Too much pepper? Be honest. No, don\'t.', 'It\'s my gran\'s. She\'d have liked you.', 'Take the good spoon.']), 3.2);
    if (o && o.loc === id && this.ate(o, id) && this.lastAte !== undefined && this.t - this.lastAte < 25) { g.toast(null, `🍲 Supper at ${this.room(id).def.name}, all round one pot.`, 'big'); if (g.together) g.together.grow(35); } else g.toast(p, '🍲 Hot, a bit lumpy, and exactly right.');
    this.lastAte = this.t; if (g.memory) for (const n of here) if (n.insideRole === 'host') g.memory.add(n.id, 'supper', [p.slot]); g.bus.emit('supper', { p, id }); if (h) g.npcs.remember(h.id, `${p.name} had supper with us`, { w: 2 });
  }
  /** Is this someone we look after: in a room with one of you, with nothing else claiming them? */
  can(n) { return n.visible && !!n.inside && n.inside === n.loc && n.lod === 0 && !n.away && !n.companion && !n.eventDest && !!n.insideRole && this.game.players.some((p) => p && p.loc === n.loc); }
  /** The spots in a room, in world terms, each checked to be somewhere a person can stand. */
  spots(id) {
    if (this.rooms[id]) return this.rooms[id]; const it = this.room(id), o = it.origin, W = this.way(id), out = [];
    const clear = (x, z) => { for (const r of [0, 0.35, 0.6, 0.9]) for (let k = 0; k < (r ? 10 : 1); k++) { const a = k / 10 * PI * 2, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (W.cell(Math.round(X * 2), Math.round(Z * 2)) !== null) return [X, Z]; } return null; };
    for (const [x, z, yaw, s] of ROOMS[id] || []) { const c = clear(o.x + x, o.z + z); if (!c) continue; const from = s.from && clear(o.x + s.from[0], o.z + s.from[1]); if (s.from && !from) continue; out.push({ ...s, x: c[0], z: c[1], yaw, from: from ? { x: from[0], z: from[1] } : undefined, ...(s.stool ? { seat: { x: o.x + s.stool[0], z: o.z + s.stool[1], y: 0 }, seatY: 0.5 } : {}) }); }
    for (const q of it.seats) { const c = clear(q.x + Math.sin(q.rot) * 0.55, q.z + Math.cos(q.rot) * 0.55) || clear(q.x, q.z); if (c) out.push({ x: c[0], z: c[1], yaw: q.rot, seat: { x: q.x, z: q.z, y: 0 }, seatY: 0.5, iseat: q, dur: [20, 40] }); }
    return (this.rooms[id] = out);
  }
  jobs(n) {
    const id = n.inside, h = this.game.state.hour, out = [], home = !!ROOMS[id] && id !== 'inn', late = h >= 21.6 || h < 5, stove = this.game.npcs.list.some((o) => o !== n && o.inside === id && o.job && o.job.s.cook);
    for (const s of this.spots(id)) {
      if (s.who && s.who !== n.id) continue; if (s.guests && n.insideRole === 'keeper') continue; if (s.cook && (n.insideRole === 'caller' || stove || h < 17.5 || h > 20.8)) continue; if (s.cook) { out.push({ ...s, meal: true }); continue; } if (n.insideRole === 'caller' && !s.iseat && Math.random() < 0.6) continue;
      if (s.iseat) { if (n.insideRole === 'keeper' || this.game.interiors.seatTaken(s.iseat) && n.insideSeat !== s.iseat) continue; const table = id === 'inn' && Math.abs(s.seat.x - this.room(id).origin.x - 3.5) < 1.2, k = table && Math.random() < 0.5 ? CARDS : SEATED[Math.random() < (home && !table ? 0.6 : 0.25) ? 0 : 1]; out.push({ ...k, ...s, dur: k.dur, w: home ? 2 : 3 }); }
      else if (!(late && (s.act === 'hammer' || s.act === 'piano' || s.act === 'dance'))) out.push(s);
    }
    if (n.insideRole === 'keeper' && !out.length) { const q = { x: n.pos.x, z: n.pos.z, yaw: n.yaw }; out.push({ ...q, act: 'gesture', every: 3.5, doing: 'minding the shop', dur: [14, 24] }, { ...q, act: 'write', prop: 'notebook', side: 'L', level: true, doing: 'writing up the day', dur: [12, 20] }); }
    return out;
  }
  /** A job indoors came to its end. */
  finished(n, s) {
    const g = this.game; if (s.song) { for (const o of g.npcs.list) if (o !== n && o.inside === n.inside && !o.talkingTo) { o.anim.play('clap', 2 + Math.random()); o.ch.face.expression = 'happy'; o.exprT = 2.4; } this.tune = undefined; }
    if (s.serve) { const o = g.npcs.list.find((q) => q !== n && q.inside === n.inside && hyp(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 2.6); if (o && !o.anim.action) o.anim.play('nod', 1); if (g.reactions && Math.random() < 0.5) g.reactions.say(n, pick(['There we are.', 'Careful, it\'s hot.', 'On the house. Don\'t tell the house.']), 2.2); }
  }
  // ------------------------------------------------------------------ lights in the windows
  up(id) {
    const g = this.game, h = g.state.hour, N = g.npcs.list, late = h >= BED || h < 5.5; if (g.players.some((p) => p && p.loc !== 'world' && this.room(p.loc) && this.room(p.loc).bid === id)) return true;
    // each house has its own bedtime, give or take
    const r = rng(g.state.day * 17 + [...id].reduce((a, c) => a + c.charCodeAt(0), 0))(), bed = BED - 0.6 + r * 1.3; if (h >= bed || h < 5.3 + r) return id === 'inn' && h < 24 && h > 12;
    const b = g.world.buildings[id], it = b && this.room(b.def.interior); if (N.some((n) => n.def.home === id && !n.away && (!n.visible || n.inside === id) && n.entry && n.entry[1] === id)) return true;
    if (g.gatherings && N.some((n) => { const c = g.gatherings.part(n); return c && c.home === id; })) return true;
    return !!(it && !it.def.visit && !it.def.house && id !== 'home' && !late && g.interiors.isOpen(it.id)) || (['home', 'seaview', 'meadow', 'manor'].includes(id) && h < 22.5);
  }
  update(dt) {
    const g = this.game; if (!g.started) return; this.t += dt; this.scanT -= dt; for (const k in this.ways) this.ways[k].update(dt);
    if (this.scanT <= 0) {
      this.scanT = 0.5; for (const [id, W] of windowLights) W.want = this.up(id) ? 1 : 0.05;
      // hello, as you come in; and a yawn when it gets late
      for (const p of g.players) { if (!p || p.loc === 'world') continue; const id = p.loc, key = p.slot + id; if (!ROOMS[id] || id === 'inn' || this.said[key] === g.state.day) continue; const n = g.npcs.list.find((q) => q.inside === id && q.insideRole === 'host') || g.npcs.list.find((q) => q.inside === id); if (!n) continue; this.said[key] = g.state.day; n.anim.play('wave', 1.2); n.ch.face.expression = 'happy'; n.exprT = 2; if (g.reactions) g.reactions.say(n, pick(HELLO[n.insideRole === 'caller' ? 'caller' : 'host']), 3.4); }
      if (g.state.hour > 21.8 && g.lives) for (const n of g.npcs.list) if (n.inside && n.lod === 0 && ROOMS[n.inside] && n.inside !== 'inn' && Math.random() < 0.02) { g.lives.bubble(n, '🥱', 1.8); n.ch.face.expression = 'sleepy'; n.exprT = 3; }
    }
    for (const W of windowLights.values()) W.m.userData.lit = (W.m.userData.lit ?? 1) + ((W.want ?? 1) - (W.m.userData.lit ?? 1)) * Math.min(1, dt * 1.5);
    // the piano
    const n = g.npcs.list.find((q) => q.inside === 'inn' && q.job && q.job.phase === 'do' && q.job.s.song), ears = n && !n.talkingTo && g.players.some((p) => p && p.loc === 'inn'); if (!ears) return;
    if (this.tune === undefined) { this.tune = Math.floor(Math.random() * TUNES.length); this.note = 0; } this.noteT -= dt; if (this.noteT > 0) return; this.noteT = 0.34; const T = TUNES[this.tune], s = T[this.note++ % T.length];
    g.audio.tone(262 * 2 ** (s / 12), 0.55, { type: 'triangle', vol: 0.05 }); if (this.note % 3 === 1) g.audio.tone(131 * 2 ** (s / 12), 0.9, { type: 'sine', vol: 0.045 });
  }
}
