// New habits. Every few days a resident takes something up: a spell of it every other day, at a time and place you can find them.
//  · They're hopeless to start with, and get better. After a few goes they rope in a neighbour they hardly know, and get to know them.
//  · Some belong to a season and are put away when it's over; next year they carry on from where they left off.
//  · Join in: once a day each.
import { HOBBIES } from '../data/notice.js';
import { seasonOf } from './seasons.js';
import { festivalOn } from './festivals.js';
import { firstName } from '../core/names.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot, MAX = 5, KEEP = 26, FROM = [9.5, 16.2], LONG = 1.7;
export class Habits {
  constructor(game) { this.game = game; this.cache = {}; this.tick = 0; this.said = {}; game.bus.on('newDay', () => this.morning()); }
  get D() { const st = this.game.state; return st.habits || (st.habits = { list: [], next: 4, skill: {}, joined: {} }); }
  of(id) { return this.D.list.find((h) => h.id === id || h.pal === id) || null; }
  goes(h) { return this.D.skill[h.id + h.k] || 0; }
  level(h) { const n = this.goes(h); return n >= 7 ? 2 : n >= 3 ? 1 : 0; }
  today(h, day = this.game.state.day) { return (day - h.day) % 2 === 0 && day >= h.day; }
  morning() {
    const g = this.game, D = this.D, day = g.state.day, m = seasonOf(day); this.cache = {}; for (const h of D.list.slice()) {
      if (this.today(h, day - 1)) { D.skill[h.id + h.k] = this.goes(h) + 1; if (h.pal) { g.bonds.nudge(h.id, h.pal, 5, HOBBIES[h.k].name); g.npcs.remember(h.pal, `${firstName(h.id)} has got me ${HOBBIES[h.k].name}`, { own: true }); } if (g.lives) g.lives.lift(h.id, 0.04); }
      const H = HOBBIES[h.k], over = H.season !== undefined && H.season !== m; if (over || day - h.day > KEEP) { D.list.splice(D.list.indexOf(h), 1); if (g.chronicle) g.chronicle.note(H.icon, `${firstName(h.id)} has put ${H.name} away${over ? ' until next year' : '. For now'}.`, true); continue; }
      if (!h.pal && this.goes(h) >= 2 && !festivalOn(day)) this.rope(h);
    }
    if (day >= D.next && D.list.length < MAX) this.start();
  }
  start(id, k) {
    const g = this.game, D = this.D, day = g.state.day, m = seasonOf(day), busy = new Set(D.list.flatMap((h) => [h.id, h.pal])), used = new Set(D.list.map((h) => h.k)); id = id || pick(g.npcs.list.map((n) => n.id).filter((x) => !busy.has(x) && x !== D.last && !(g.moods && g.moods.isBlue(x)) && !g.npcs.rec(x).employer)); if (!id) return null;
    // Rosalind already fishes for a living, and so on
    const no = { rosalind: ['angling', 'shells'], dash: ['jog'], juno: ['leaves'], sable: ['birds'], agnes: ['sketch'], marlo: ['carols'] }[id] || [], all = Object.keys(HOBBIES).filter((x) => !used.has(x) && !no.includes(x) && (HOBBIES[x].season === undefined || HOBBIES[x].season === m)), inS = all.filter((x) => HOBBIES[x].season === m); k = k || pick(inS.length && Math.random() < 0.7 ? inS : all); if (!k) return null;
    const work = g.npcs.byId[id].def.schedule, ok = FROM.filter((h) => { let c = null; for (const e of work) if (h >= e[0]) c = e; return c && c[2] !== 'sleep'; }), h = { id, k, day, at: pick(ok.length ? ok : FROM), pal: null, slot: D.list.length }; D.list.push(h); D.last = id; D.next = day + 3 + Math.floor(Math.random() * 3); const H = HOBBIES[k];
    if (g.chronicle) g.chronicle.note(H.icon, `${firstName(id)} has taken up something new: ${H.name}.`); g.npcs.rememberAll(`${firstName(id)} has started ${H.name}`, (n) => n.id !== id && Math.random() < 0.3); return h;
  }
  /** Somebody they don't know very well yet. */
  rope(h) { const g = this.game, busy = new Set(this.D.list.flatMap((x) => [x.id, x.pal])), L = g.npcs.list.filter((n) => !busy.has(n.id) && !(g.moods && g.moods.isBlue(n.id)) && !g.npcs.rec(n.id).employer && !g.bonds.rivals(h.id, n.id) && g.bonds.get(h.id, n.id) < 40); const n = pick(L); if (!n) return; h.pal = n.id; if (g.chronicle) g.chronicle.note(HOBBIES[h.k].icon, `${firstName(h.id)} has talked ${firstName(n.id)} into ${HOBBIES[h.k].name} too.`, true); }
  // ------------------------------------------------------------------ the timetable (sim/npcs.js asks)
  entry(n, hour) { const h = this.of(n.id); if (!h || !this.today(h) || hour < h.at || hour >= h.at + LONG || festivalOn(this.game.state.day)) return null; if (this.game.moods && this.game.moods.isBlue(n.id)) return null; return this.cache['e' + h.k] || (this.cache['e' + h.k] = [h.at, HOBBIES[h.k].place, 'hobby']); }
  /** Where they do it: near the named place, somewhere there's dry, open room for two. */
  base(h) {
    const g = this.game, H = HOBBIES[h.k], P = g.world.places[H.place], key = 'b' + h.k + h.slot; if (H.fish) return { x: 30, z: 122.5 }; if (this.cache[key]) return this.cache[key]; const ok = (x, z) => { const y = g.world.height(x, z); return y > 0.45 && !g.world.terrain.isRoad(x, z) && !g.world.col.resolve({ x, z }, 0.45, y, 1.6, 'world'); };
    const at = [[6, 5], [-7, 6], [9, -6], [-10, -4], [3, 10], [0, -9], [12, 0], [-13, 1], [5, -12], [-5, -14]], n = at.length; for (let i = 0; i < n; i++) { const [dx, dz] = at[(i + h.slot) % n], b = { x: P.x + dx, z: P.z + dz }; if ([[-0.4, 0], [0.2, 2.2], [1.3, 0], [1.9, 2.2]].every(([a, c]) => ok(b.x + a, b.z + c))) return (this.cache[key] = b); }
    return { x: P.x, z: P.z };
  }
  dest(n) { const h = this.of(n.id); if (!h) return null; const s = this.jobs(n)[0], b = s || this.base(h); return { x: b.x, z: b.z, loc: 'world', wander: 0.6 }; }
  jobs(n) {
    const g = this.game, h = this.of(n.id); if (!h) return []; const key = h.k + n.id; if (this.cache[key]) return this.cache[key]; const H = HOBBIES[h.k], i = h.id === n.id ? 0 : 1, b = this.base(h), mk = (dx, dz, yaw) => ({ x: b.x + dx, z: b.z + dz, yaw, act: H.act, prop: H.prop, every: H.every, side: H.side, level: H.level, rot: H.rot, px: H.px, fish: H.fish, kite: H.kite && i === 0, doing: H.name, dur: [24, 40], hobby: true }), L = [];
    if (H.run) { const P = g.world.places[H.place], c = Array.from({ length: 9 }, (_, j) => { const a = j / 9 * Math.PI * 2, r = 12.5 + i * 1.3; return { x: P.x + Math.sin(a) * r, z: P.z + Math.cos(a) * r }; }).filter((q) => g.workdays.settle(q)); L.push({ x: c[0].x, z: c[0].z, yaw: 0, run: c, laps: 2, doing: H.name, dur: [1, 1], hobby: true }, { x: c[0].x + 1, z: c[0].z, yaw: 1, act: 'stretch', every: 2.4, doing: 'getting their breath back', dur: [8, 14], hobby: true }); }
    else if (H.fish) L.push(mk(i ? 0.6 : -0.6, i ? -2.2 : 1.6, i ? Math.PI / 2 : -Math.PI / 2)); // (a narrow pier: whoever's further out isn't in the way)
    else { const s = i ? 1.3 : -0.4; L.push(mk(s, 0, i ? -1.2 : 1.0), mk(s + 0.6, 2.2, i ? -0.6 : 0.5)); }
    if (i === 1 && H.kite) for (const s of L) { s.act = 'scan'; s.every = 4; s.prop = undefined; }
    const R = L.filter((s) => H.fish || (g.world.height(s.x, s.z) > 0.4 && g.workdays.settle(s))); if (g.npcs.ways) this.cache[key] = R; return R;
  }
  // ------------------------------------------------------------------ talking about it, and having a go
  option(p, n) {
    const h = this.of(n.id), st = this.game.state; if (!h || st.day < h.day) return null; const k = n.id + p.slot; if (this.said[k] === st.day) return null; const H = HOBBIES[h.k], g = this.game;
    return { label: `${H.icon} How's ${H.name === 'taking up fishing' ? 'the fishing' : H.name} going?`, fn: () => { this.said[k] = st.day; const o = h.id === n.id ? h.pal : h.id; p.dialog.text = `${H.how[this.level(h)]}${o ? ` ${pick([`${firstName(o)} comes too now. I didn't really know ${firstName(o)} before.`, `Me and ${firstName(o)}. Who'd have thought?`])}` : ''} ${h.at < 12 ? 'I go mid-morning' : 'I go around four'}, if you fancy it.`; n.ch.face.expression = 'happy'; n.exprT = 2.5; n.anim.play('gesture', 1.4); g.npcs.befriend(n.id, p.slot, 0.12); g.dialogue.npcOptions(p); } };
  }
  at(h) { const g = this.game, n = g.npcs.byId[h.id]; return n && n.job && n.job.s.hobby && n.job.phase !== 'go' && n.visible && n.loc === 'world' ? n : null; }
  label(p, h) { const n = this.at(h), H = HOBBIES[h.k]; if (!n || p.mode !== 'foot' || p.carry || (this.D.joined[h.id + p.slot] === this.game.state.day)) return null; return `${H.icon} Join in: ${H.name.replace(/^taking up /, '')} with ${firstName(h.id)}`; }
  join(p, h) {
    const g = this.game, D = this.D, n = this.at(h), H = HOBBIES[h.k], day = g.state.day; if (!n) return; D.joined[h.id + p.slot] = day; const q = g.partnerOf && g.partnerOf(p), two = !!q && D.joined[h.id + q.slot] === day; p.vel.set(0, 0, 0); p.yaw = H.act === 'scan' ? n.yaw : Math.atan2(n.pos.x - p.pos.x, n.pos.z - p.pos.z); const act = { kite: 'scan', fish: 'scan', write: 'think' }[H.act] || H.act || 'stretch'; p.anim.play(act, 2.6); p.ch.face.expression = 'happy'; p.exprT = 3; if (g.reactions) g.reactions.say(n, H.join, 4);
    n.ch.face.expression = 'laugh'; n.exprT = 3; g.audio.sfx('chime', p.pos); for (const id of [h.id, h.pal]) if (id) { g.npcs.befriend(id, p.slot, 0.35); if (g.lives) g.lives.lift(id, 0.06, `${p.name} joined in with ${H.name}`); } if (g.memory) g.memory.add(h.id, 'joined', two ? [0, 1] : [p.slot], { what: H.name }); if (two && g.together) g.together.grow(15); g.toast(p, `${H.icon} You have a go. ${firstName(h.id)} is delighted.${two ? ' Both of you, too!' : ''} Friendship +`);
  }
  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.game; if (!g.started) return; this.tick -= dt; if (this.tick > 0) return; this.tick = 0.7; const D = this.D;
    for (const h of D.list) { const id = 'hobby_' + h.id; if (!g.interactions.items.has(id)) g.interactions.add({ id, r: 2.6, prio: 0.4, noAnim: true, pos: () => { const c = this.of(h.id), n = c && c.id === h.id && this.at(c); return n ? n.pos : null; }, label: (p) => { const c = this.D.list.find((x) => x.id === h.id); return c ? this.label(p, c) : null; }, act: (p) => this.join(p, this.D.list.find((x) => x.id === h.id)) }); }
    for (const n of g.npcs.list) {
      if (!n.entry || n.entry[2] !== 'hobby' || n.loc !== 'world') { n.hobbyAt = null; continue; } const h = this.of(n.id); if (!h) continue; const H = HOBBIES[h.k];
      // it's a long walk to some of these, and nobody saw them set off: they're nearly there
      if (n.hobbyAt !== h.k + g.state.day) { n.hobbyAt = h.k + g.state.day; const d = n.dest; if (d && !n.eventDest && !n.companion && !n.talkingTo && hyp(n.pos.x - d.x, n.pos.z - d.z) > 30 && !g.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 40)) this.closer(n, d); }
      if (n.job && n.job.s.hobby && n.job.phase === 'do' && n.lod === 0 && !n.talkingTo && !n.chatWith && !(n.lifeBT > 0) && Math.random() < 0.05) { g.lives.bubble(n, H.sing ? pick(['🎵', '🎶']) : this.level(h) === 0 ? pick(['😅', '🤔', H.icon]) : pick([H.icon, '✨', '😊']), 2); if (Math.random() < 0.3 && g.reactions && h.id === n.id) g.reactions.say(n, H.sing ? pick(['La la LAAA!', 'Fa la la la… line?', '…and a something in a TREE!']) : this.level(h) === 0 ? pick(['Nearly!', 'Oops.', 'That\'s not right.', 'Again!']) : pick(['Ha! Yes!', 'Look at that!', 'Getting good, this.']), 2.2); }
    }
  }
  /** Pop them down on dry land a short walk off, where neither of you is looking. */
  closer(n, d) { const g = this.game, a0 = Math.atan2(n.pos.x - d.x, n.pos.z - d.z), W = g.npcs.ways; for (const r of [22, 26, 18]) for (const o of [0, 0.4, -0.4, 0.8, -0.8, 1.4, -1.4]) { const x = d.x + Math.sin(a0 + o) * r, z = d.z + Math.cos(a0 + o) * r, y = g.world.height(x, z); if (y < 0.5 || g.world.col.resolve({ x, z }, 0.5, y, 1.7, 'world') || g.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - x, p.pos.z - z) < 14) || (W && !W.find(x, z, d.x, d.z))) continue; n.pos.set(x, y, z); n.way = null; n.wpt = null; return true; } return false; }
  rows() { const g = this.game, L = this.D.list; if (!L.length) return []; return [{ label: '🌿 New habits about town', sub: L.map((h) => `${firstName(h.id)}${h.pal ? ` and ${firstName(h.pal)}` : ''}: ${HOBBIES[h.k].name}${this.today(h) ? `, today ${h.at < 12 ? 'mid-morning' : 'around four'} (${{ park: 'the park', beach: 'the beach', plaza: 'the plaza', cafe: 'the café', pier: 'the pier', meadow: 'the meadow' }[HOBBIES[h.k].place]})` : ''}`).join(' · ') }]; }
  load() { this.cache = {}; }
}
