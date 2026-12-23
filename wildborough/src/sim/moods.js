// Good days, bad days, and what residents make of each other (words: data/moods.js).
//  · Every two or three days something small spoils someone's day. They trudge, they sigh, they leave their work and go and sit on a bench.
//    A friend notices and comes over with something nice. Or you do: ask what's up and find the right thing to say, or dance near them.
//  · Other days someone's over the moon, and has to tell the first neighbour they see.
//  · Stories go round. Each time one's passed on it grows a bit, until it reaches whoever it's about, who is not having it.
//  · They stop and look at what their neighbours have made (sim/works.js), and the owner comes over to be proud about it.
import { BLUES, JOYS, TALES, GASP, GAWP, PROUD } from '../data/moods.js';
import { firstName } from '../core/names.js';
import { festivalOn } from './festivals.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot, near = (a, b) => hyp(a.pos.x - b.pos.x, a.pos.z - b.pos.z), LOW = 0.2;

export class Moods {
  constructor(game) { this.game = game; this.tick = 0; this.sighT = 6; this.lookT = 20; this.scene = null; this.danceT = 0; this.seen = {}; game.bus.on('newDay', () => this.morning()); }
  get D() { const st = this.game.state; return st.moods || (st.moods = { blue: null, joy: null, tale: null, nextBlue: 4, nextJoy: 3, nextTale: 5, had: [] }); }
  who(id) { return this.game.npcs.byId[id]; }
  /** Is this resident having a bad day, and is it still bad? */
  isBlue(id) { const b = this.D.blue; return !!b && b.id === id && !b.better && b.day === this.game.state.day; }
  isJoy(id) { const j = this.D.joy; return !!j && j.id === id && j.day === this.game.state.day; }
  about(b = this.D.blue) { return b ? BLUES[b.k] : null; }
  say(n, t, s = 3) { if (this.game.reactions && n.visible) this.game.reactions.say(n, t, s); }
  // ------------------------------------------------------------------ the morning
  morning() {
    const g = this.game, D = this.D, day = g.state.day; this.drop(); D.blue = null; D.joy = null; this.spreadQuietly(); if (D.tale && day - D.tale.day > 5) this.endTale(); if (festivalOn(day)) return;
    if (day >= D.nextBlue) this.startBlue(); if (day >= D.nextJoy) this.startJoy(); if (!D.tale && day >= D.nextTale) this.startTale();
  }
  ids(no = []) { const g = this.game, bd = g.calendar ? g.calendar.birthdayOn(g.state.day) : [], c = g.squabbles && g.squabbles.D.cur; return g.npcs.list.filter((n) => !g.npcs.rec(n.id).employer && !n.companion && !bd.includes(n.id) && !no.includes(n.id) && !(c && (c.a === n.id || c.b === n.id))).map((n) => n.id); }
  startBlue(id) {
    const g = this.game, D = this.D; let L = this.ids([D.joy && D.joy.id]); if (!id) { const G = g.gatherings, HB = g.habits, hob = (x) => { const h = HB && HB.of(x); return !!h && HB.today(h); }, needed = (x) => hob(x) || !!G && [9.5, 11, 12.5, 14].some((h) => { const c = G.part(this.who(x), h); return c && c.role !== 'audience'; }), idle = L.filter((x) => !needed(x)); if (idle.length) L = idle; const fresh = L.filter((x) => !D.had.slice(-7).includes(x)); id = pick(fresh.length ? fresh : L); } if (!id) return null;
    const own = BLUES.findIndex((b) => b.who === id), any = BLUES.map((b, i) => i).filter((i) => !BLUES[i].who && BLUES[i].not !== id), k = !D.had.includes(id) || Math.random() < 0.4 ? own : pick(any); D.had.push(id); if (D.had.length > 30) D.had.shift();
    D.blue = { id, k, day: g.state.day, at: 11 + Math.random() * 4, better: false, heard: [], no: [], by: [] }; D.nextBlue = g.state.day + 2 + Math.floor(Math.random() * 2); const r = g.npcs.rec(id); r.mood = LOW; r.moodWhy = null; return D.blue;
  }
  startJoy(id) { const g = this.game, D = this.D; id = id || pick(this.ids([D.blue && D.blue.id])); if (!id) return null; D.joy = { id, k: Math.floor(Math.random() * JOYS.length), day: g.state.day, told: [] }; D.nextJoy = g.state.day + 2 + Math.floor(Math.random() * 2); g.lives.lift(id, 0.5, `I can't stop thinking about ${JOYS[D.joy.k].what}`, JOYS[D.joy.k].tell); return D.joy; }
  startTale(id, o) { const g = this.game, D = this.D, L = this.ids(); o = o || pick(L); const T = TALES.find((t) => t.id === id) || pick(TALES.filter((t) => t.id !== D.lastTale)); if (!o || !T) return null; const a = pick(L.filter((x) => x !== o)); D.tale = { id: T.id, o, day: g.state.day, know: { [a]: 0 }, asked: [] }; D.lastTale = T.id; return D.tale; }
  // ------------------------------------------------------------------ having a bad day
  /** Something to do about it: a quiet seat not too far off (sim/workdays.js asks, before it offers them any work). */
  jobs(n) {
    const g = this.game, S = g.townLife && g.townLife.spots; if (!S) return []; const key = g.state.day + '|' + n.entry[1]; if (n.sulkDay !== key) { n.sulkDay = key; n.sulk = S.filter((s) => s.kind === 'bench' && s.seat && hyp(s.x - n.pos.x, s.z - n.pos.z) < 60).sort((a, b) => hyp(a.x - n.pos.x, a.z - n.pos.z) - hyp(b.x - n.pos.x, b.z - n.pos.z)).slice(0, 8).map((s) => ({ x: s.x, z: s.z, yaw: s.yaw, seat: s.seat, act: 'think', every: 9, doing: 'having a bit of a sit', dur: [70, 120], blue: true, spot: s })); }
    return n.sulk.filter((s) => !(g.townLife.busy && g.townLife.busy.has(s.spot)));
  }
  options(p, n, back) {
    const g = this.game, b = this.D.blue, out = [], T = this.D.tale;
    if (this.isBlue(n.id)) {
      const B = this.about(b); if (!b.heard.includes(p.slot)) out.push({ label: '💙 You look a bit down. What\'s up?', fn: () => { b.heard.push(p.slot); p.dialog.text = B.tell; n.ch.face.expression = 'sad'; n.exprT = 5; back(); } });
      else out.push({ label: '💛 Cheer them up…', fn: () => {
        p.dialog.text = 'It\'s silly. I know it\'s silly.'; const L = B.say.map((s, i) => [s, i]).filter(([, i]) => !b.no.includes(i)).sort(() => Math.random() - 0.5);
        p.dialog.options = [...L.map(([[line, ok, reply], i]) => ({ label: `“${line}”`, fn: () => { if (ok) this.cheered([p.slot]); else { b.no.push(i); n.anim.play('shrug', 1.3); n.ch.face.expression = 'sad'; n.exprT = 3; } back(); p.dialog.text = reply; } })), { label: '‹ Never mind', fn: () => { p.dialog.text = ''; back(); } }]; p.dialog.sel = 0;
      } });
    }
    if (T && T.o === n.id && !T.asked.includes(p.slot) && this.heardBy(p) !== undefined) { const F = TALES.find((t) => t.id === T.id), s = F.t[this.heardBy(p)].replace(/\{o\}/g, 'you'); out.push({ label: '🗞️ Is it true, what they\'re saying?', fn: () => { T.asked.push(p.slot); p.dialog.text = `They're saying WHAT? "${firstName(n.def)}…" No. NO. ${F.truth}`; n.anim.play('hips', 1.6); n.ch.face.expression = 'surprised'; n.exprT = 2.4; g.npcs.befriend(n.id, p.slot, 0.2); back(); g.toast(p, `🗞️ So that's what really happened. (They'd got as far as: “${s}”)`); } }); }
    return out;
  }
  /** Better now. slots: which of you did it (none: a friend, or it just wore off). */
  cheered(slots, pal) {
    const g = this.game, b = this.D.blue; if (!b || b.better) return; b.better = true; b.by = slots || []; const n = this.who(b.id), B = this.about(b), ps = g.players.filter((p) => p && b.by.includes(p.slot)), names = ps.map((p) => p.name).join(' and '); if (!n) return;
    const r = g.npcs.rec(b.id); r.mood = LOW; if (n.job && n.job.s.blue) n.job.dur = Math.min(n.job.dur, n.job.t + 5);
    if (ps.length) { g.lives.lift(b.id, 0.6, `${names} cheered me up`, `I was ever so low, and ${names} cheered me right up.`); for (const p of ps) { g.npcs.befriend(b.id, p.slot, 0.7); if (g.notice) g.notice.did(p, 'kind', 3); } if (g.memory) g.memory.add(b.id, 'cheer', b.by, { what: B.what }); if (g.chronicle) g.chronicle.note('💛', `${names} cheered ${firstName(n.def)} up. It was about ${B.what}.`, true); if (ps.length > 1 && g.together) g.together.grow(20); g.audio.sfx('chime', n.pos); g.toast(null, `💛 ${firstName(n.def)} feels a lot better.${ps.length > 1 ? ' That took the two of you.' : ''}`); this.beam(n); }
    else if (pal) { g.lives.lift(b.id, 0.45, `${firstName(pal.def)} came and sat with me`, `${firstName(pal.def)} noticed I was low. Came right over.`); g.lives.lift(pal.id, 0.05); g.bonds.nudge(b.id, pal.id, 7, 'a kind word on a bad day'); g.npcs.remember(b.id, `${firstName(pal.def)} cheered me up on a bad day`, { own: true }); }
    else g.lives.lift(b.id, 0.3);
  }
  beam(n) { if (!n.visible) return; n.ch.face.expression = 'laugh'; n.exprT = 3; g_bubble(this.game, n, '💛'); if (!(n.job && n.job.at && n.job.at.seat && n.job.phase === 'do')) n.anim.play('celebrate', 1.5); }
  /** A friend who's free, the closer the better. */
  pal() { const g = this.game, id = this.D.blue.id, L = g.npcs.list.filter((n) => n.id !== id && !g.bonds.rivals(id, n.id) && this.able(n)); return L.sort((x, y) => g.bonds.get(id, y.id) - g.bonds.get(id, x.id))[0] || null; }
  able(n) { const w = this.game.works; if (n.job && n.job.phase !== 'do') return false; /* halfway to something, arms full: let them get there */ return w.able(n) && w.idle(n, this.game.state.hour); }
  watched(n, r) { return this.game.players.some((p) => p && p.loc === 'world' && near(p, n) < r); }
  visit() {
    const g = this.game, b = this.D.blue, st = g.state; if (st.hour < b.at) return; const n = this.who(b.id), late = st.hour > b.at + 2.5;
    if (late && !(n.talkingTo)) { const f = pickPal(this); this.cheered(null, f); return; } // it happened, but not where you could see it
    if (g.weather && g.weather.now.rain > 0.3 || !n.visible || n.loc !== 'world' || n.talkingTo || n.chatWith || n.away || n.companion || (n.eventDest && !n.errand && !n.chore) || !this.watched(n, 55)) return; const f = this.pal(); if (!f) return; if (n.errand) g.lives.endErrand(n, false); if (n.chore) g.lives.endChore(n);
    const a = Math.atan2(f.pos.x - n.pos.x, f.pos.z - n.pos.z), sit = n.job && n.job.phase === 'do' && n.job.at.seat, y = sit ? n.job.at.yaw : a, gap = sit ? 1.25 : 0.9, x = n.pos.x + Math.sin(y) * gap, z = n.pos.z + Math.cos(y) * gap; if (!sit) { if (n.job) g.workdays.end(n); if (n.poi) g.townLife.stop(n, false); g.lives.send(n, n.pos.x, n.pos.z, a, 'mood'); }
    if (f.job) g.workdays.end(f); if (f.errand) g.lives.endErrand(f, false); if (f.chore) g.lives.endChore(f); f.chatWith = null; this.stepIn(f, x, z); if (!f.ch.held && !f.umb) g.lives.carry(f, this.about(b).item, 60); g.lives.send(f, x, z, y + Math.PI, 'mood'); f.boost = 1.35;
    this.scene = { kind: 'pal', n, f, t: 0, k: 0, x, z, sit };
  }
  /** From the far side of the valley, and nobody watching: they've already set off. */
  stepIn(n, x, z) { const g = this.game, d = hyp(n.pos.x - x, n.pos.z - z); if (d < 45 || (n.lod === 0 && this.watched(n, 40))) return; const t = Math.atan2(n.pos.x - x, n.pos.z - z); for (const r of [26, 22, 18, 14]) for (const o of [0, 0.4, -0.4, 0.9, -0.9]) { const X = x + Math.sin(t + o) * r, Z = z + Math.cos(t + o) * r, y = g.world.height(X, Z); if (y > 0.5 && !g.world.col.resolve({ x: X, z: Z }, 0.5, y, 1.7, 'world')) { n.pos.set(X, y, Z); return; } } }
  drop() { const S = this.scene; if (!S) return; this.scene = null; for (const n of [S.n, S.f]) if (n) { this.game.lives.release(n, 'mood'); n.boost = 0; } }
  play(dt) {
    const S = this.scene, g = this.game, { n, f } = S; S.t += dt; const lost = !n.visible || !f.visible || n.talkingTo || f.talkingTo || !f.eventDest || !f.eventDest.mood || (!S.sit && (!n.eventDest || !n.eventDest.mood)) || (S.sit && !(n.job && n.job.at.seat)) || (g.weather && g.weather.now.rain > 0.4);
    if (S.kind === 'pal' && !this.isBlue(n.id) && S.k < 3) { this.drop(); return; } // you got there first
    if (lost || S.t > 70) { this.drop(); return; }
    const to = (a, b) => { if (!(a.job && a.job.at && a.job.at.seat)) a.yaw += Math.atan2(Math.sin(Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z) - a.yaw), Math.cos(Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z) - a.yaw)) * Math.min(1, dt * 5); };
    if (S.k === 0) { if (near(n, f) < 1.5 || hyp(f.pos.x - S.x, f.pos.z - S.z) < 0.7) { S.k = 1; S.s = 0; f.boost = 0; this.say(f, S.kind === 'pal' ? this.about().pal[0] : S.kind === 'joy' ? S.J.tell : S.line[0], 3.6); f.anim.play(S.kind === 'joy' ? 'celebrate' : 'gesture', 1.6); if (S.kind !== 'pal') { f.ch.face.expression = 'happy'; f.exprT = 3; } } return; }
    S.s += dt; to(n, f); to(f, n);
    if (S.k === 1 && S.s > 3.4) { S.k = 2; this.say(n, S.kind === 'pal' ? this.about().pal[1] : S.kind === 'joy' ? pick(S.J.back) : S.line[1], 3.6); n.ch.face.expression = S.kind === 'pal' ? 'surprised' : 'happy'; n.exprT = 3; if (S.kind === 'pal' && f.carry) { const it = f.carryItem; g.lives.drop(f); if (!n.ch.held) g.lives.carry(n, it, 40); } else if (!S.sit) n.anim.play('nod', 1.2); }
    if (S.k === 2 && S.s > 6.6) { S.k = 3; if (S.kind === 'pal') { this.cheered(null, f); this.beam(n); f.ch.face.expression = 'happy'; f.exprT = 2; if (!S.sit && g.squabbles && !n.umb && !f.umb && near(n, f) < 2.4) g.squabbles.hug(n, f); for (const p of g.players) if (p && p.loc === 'world' && near(p, n) < 22) g.toast(p, `💛 ${firstName(f.def)} noticed ${firstName(n.def)} was having a bad day, and came over.`); } else { for (const o of [n, f]) { o.anim.play('celebrate', 1.4); o.ch.face.expression = 'laugh'; o.exprT = 2; } if (S.kind === 'joy') { g.lives.lift(n.id, 0.08, `${firstName(f.def)}'s good mood`, S.J.tell.length < 90 ? `Have you heard about ${firstName(f.def)}? It's ${S.J.what}!` : ''); g.bonds.nudge(n.id, f.id, 2); } else { g.lives.lift(f.id, 0.06, `${firstName(n.def)} liked what I made`); g.bonds.nudge(n.id, f.id, 2.5); } } }
    if (S.k === 3 && S.s > 9) this.drop();
  }
  // ------------------------------------------------------------------ having a good one
  tell() {
    const g = this.game, j = this.D.joy; if (!j || j.told.length >= 3 || (this.joyT || 0) > g.time) return; const f = this.who(j.id); if (!f || !this.able(f) || f.chatWith || !this.watched(f, 40)) return; const n = g.npcs.list.filter((o) => o !== f && !j.told.includes(o.id) && !this.isBlue(o.id) && this.able(o) && !o.chatWith && near(o, f) < 22 && !g.bonds.rivals(o.id, f.id)).sort((x, y) => near(x, f) - near(y, f))[0]; if (!n) return;
    this.joyT = g.time + 60; j.told.push(n.id); this.meet('joy', n, f, { J: JOYS[j.k] });
  }
  meet(kind, n, f, x) { const g = this.game; for (const o of [n, f]) { if (o.job) g.workdays.end(o); if (o.errand) g.lives.endErrand(o, false); if (o.chore) g.lives.endChore(o); if (o.poi) g.townLife.stop(o, false); } const a = Math.atan2(f.pos.x - n.pos.x, f.pos.z - n.pos.z), X = n.pos.x + Math.sin(a), Z = n.pos.z + Math.cos(a); g.lives.send(n, n.pos.x, n.pos.z, a, 'mood'); g.lives.send(f, X, Z, a + Math.PI, 'mood'); f.boost = 1.5; this.scene = { kind, n, f, t: 0, k: 0, x: X, z: Z, ...x }; }
  // ------------------------------------------------------------------ looking at what the neighbours have made
  admire() {
    const g = this.game, W = g.works, day = g.state.day; const things = [...Object.entries(W.grow).map(([id, e]) => [id, e]), ...Object.values(W.kept).filter((e) => e.K.y === undefined && !e.K.float).map((e) => [e.owner, e])].filter(([, e]) => e.o.children.length && this.game.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - e.spot.x, p.pos.z - e.spot.z) < 32)).sort(() => Math.random() - 0.5);
    for (const [owner, e] of things) { const n = g.npcs.list.find((o) => o.id !== owner && !this.isBlue(o.id) && !(o.entry && o.entry[2] === 'hobby') && this.seen[o.id + e.name] !== day && this.able(o) && !o.chatWith && hyp(o.pos.x - e.spot.x, o.pos.z - e.spot.z) < 24); if (!n) continue; const q = W.stand(e, 1) || W.stand(e, 2); if (!q) continue; this.seen[n.id + e.name] = day; for (const f of [n]) { if (f.job) g.workdays.end(f); if (f.errand) g.lives.endErrand(f, false); if (f.chore) g.lives.endChore(f); if (f.poi) g.townLife.stop(f, false); } g.lives.send(n, q.x, q.z, q.yaw, 'gawp'); this.look = { n, e, owner, q, t: 0, k: 0 }; return true; } return false;
  }
  gawp(dt) {
    const L = this.look, g = this.game, { n } = L; L.t += dt; if (!n.visible || n.talkingTo || !n.eventDest || !n.eventDest.gawp || L.t > 45) { g.lives.release(n, 'gawp'); this.look = null; return; }
    if (L.k === 0) { if (hyp(n.pos.x - L.q.x, n.pos.z - L.q.z) < 0.9) { L.k = 1; L.s = 0; n.anim.play('think', 2.2); } return; }
    L.s += dt; if (L.k === 1 && L.s > 2) { L.k = 2; this.say(n, pick(GAWP), 3.2); n.ch.face.expression = 'happy'; n.exprT = 2.5; }
    if (L.k === 2 && L.s > 5.4) { const o = this.who(L.owner); g.lives.release(n, 'gawp'); this.look = null; if (o && !this.isBlue(o.id) && !this.scene && this.able(o) && !o.chatWith && near(o, n) < 26 && !g.bonds.rivals(o.id, n.id)) this.meet('proud', n, o, { line: pick(PROUD) }); else if (o) g.lives.lift(o.id, 0.04, `${firstName(n.def)} stopped to look at what I made`); }
  }
  // ------------------------------------------------------------------ stories
  /** What a story sounds like by now, when these two stop for a chat; the listener goes away with a bigger one. (sim/chatter.js) */
  tale(a, b) {
    const T = this.D.tale; if (!T) return null; const F = TALES.find((t) => t.id === T.id), O = firstName(T.o), know = (n) => T.know[n.id] !== undefined; let from = know(a) ? a : know(b) ? b : null; if (!from) return null; const to = from === a ? b : a; if (know(to) || from.id === T.o) return null; const k = T.know[from.id];
    if (to.id === T.o) { if (k < 1) return null; const t = [['😳', '🙅', '💢'], () => `${F.truth}`]; t.gossip = true; t.speaker = to; t.stage = k; t.done = () => { this.say(to, F.truth, 3.6); to.anim.play('hips', 1.6); to.ch.face.expression = 'surprised'; to.exprT = 2.4; this.endTale(k); }; return t; }
    T.know[to.id] = Math.min(3, k + 1); const t = [k > 1 ? ['😱', '🗞️', '🤯'] : ['🗞️', '👀', '😮'], () => F.t[k].replace(/\{o\}/g, O)]; t.gossip = true; t.speaker = from; t.stage = k; t.gasp = pick(GASP[k]); return t;
  }
  overheard(p, topic) { const T = this.D.tale; if (T && topic.stage !== undefined) { T.ears = T.ears || {}; T.ears[p.slot] = Math.max(T.ears[p.slot] || 0, topic.stage); } }
  heardBy(p) { const T = this.D.tale; return T && T.ears ? T.ears[p.slot] : undefined; }
  /** Overnight it gets about without your help. */
  spreadQuietly() { const g = this.game, T = this.D.tale; if (!T) return; for (const [id, k] of Object.entries(T.know)) { const to = g.npcs.list.filter((n) => n.id !== T.o && T.know[n.id] === undefined && g.bonds.get(id, n.id) > -5); if (to.length && Math.random() < 0.7) T.know[pick(to).id] = Math.min(3, k + 1); } }
  endTale(k) { const g = this.game, D = this.D, T = D.tale; if (!T) return; const F = TALES.find((t) => t.id === T.id), O = firstName(T.o); D.tale = null; D.nextTale = g.state.day + 2 + Math.floor(Math.random() * 3); if (k !== undefined && g.chronicle) g.chronicle.note('🗞️', `${O} has cleared something up: “${F.truth}”`, true); }
  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.game, D = this.D; if (!g.started || !g.works) return; const b = D.blue;
    if (b && !b.better && b.day === g.state.day) { const r = g.npcs.rec(b.id); if (r.mood > LOW + 0.03) r.mood = LOW + 0.03; }
    if (this.scene) this.play(dt); if (this.look) this.gawp(dt); this.tick -= dt; if (this.tick > 0) return; this.tick = 0.5; const h = g.state.hour;
    if (b && !b.better && b.day === g.state.day) {
      const n = this.who(b.id); if (n && n.visible && n.loc === 'world') {
        this.sighT -= 0.5; if (this.sighT <= 0 && n.lod === 0 && !n.talkingTo && !n.chatWith && !this.scene) { this.sighT = 9 + Math.random() * 8; g_bubble(g, n, pick(['🌧️', '💭', '😞'])); if (Math.random() < 0.35) this.say(n, pick(['*sigh*', 'Hmm.', 'Oh well.', '*long sigh*']), 2); }
        // dancing near someone sad is very hard to be sad at
        const P = g.players.filter((p) => p && p.loc === 'world' && p.emote === 'dance' && near(p, n) < 5.5); this.danceT = P.length && !n.talkingTo ? this.danceT + 0.5 * P.length : 0; if (this.danceT >= 4) { this.danceT = 0; this.drop(); this.cheered(P.map((p) => p.slot)); this.say(n, P.length > 1 ? 'Both of you? In PUBLIC? Oh, stop it. Don\'t stop.' : 'What are you DOING? …Do the arms again.', 3.4); }
      }
      if (!this.scene && !b.better) this.visit();
    }
    if (!this.scene && h > 8 && h < 20 && !(g.weather && g.weather.now.rain > 0.3)) { this.tell(); if (!this.look && !this.scene) { this.lookT -= 0.5; if (this.lookT <= 0) this.lookT = this.admire() ? 35 + Math.random() * 25 : 6; } }
  }
  rows() {
    const out = [], b = this.D.blue, T = this.D.tale, g = this.game; if (b && !b.better && b.day === g.state.day && this.who(b.id)) { const O = firstName(this.who(b.id).def); out.push({ label: `💙 ${O} is having a bad day`, sub: b.heard.length ? `It's about ${this.about(b).what}. Find something kind to say, or go and dance near them.` : 'You could ask what\'s up. Or dance. Dancing works.' }); }
    if (T && T.ears) { const F = TALES.find((t) => t.id === T.id), k = Math.max(...Object.values(T.ears)), O = firstName(T.o); out.push({ label: `🗞️ “${F.t[k].replace(/\{o\}/g, O)}”`, sub: `${Object.keys(T.know).length} people have heard. Ask ${O} what really happened.` }); } return out;
  }
  load() { this.scene = null; this.look = null; }
}
function g_bubble(g, n, e) { if (g.lives) g.lives.bubble(n, e, 2.2); }
function pickPal(M) { const g = M.game, id = M.D.blue.id; return g.npcs.list.filter((n) => n.id !== id && !g.bonds.rivals(id, n.id)).sort((x, y) => g.bonds.get(id, y.id) - g.bonds.get(id, x.id))[0]; }
