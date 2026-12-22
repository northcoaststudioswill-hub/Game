// Lives: what makes residents people with days of their own, and what makes your part in those days show.
//  · Mood. Every resident carries a mood (0–1) that drifts back toward their own temperament each morning and moves
//    with what happens to them: help with a request or a daily ask, a gift they love (or don't), a birthday, a new
//    town project, a festival, rain on the washing, a bump in the street, a car roaring past. It shows: a spring in
//    the step or a slump, a smile or a long face while they stand about, a hummed tune, a little dance when they're
//    over the moon, and it colours what they tell you when you stop to talk.
//  · Errands. Most days a resident pops out between their usual haunts: a loaf from the bakery, the paper from
//    Fennel & Co., a parcel from the depot – or a visit to a friend, wherever that friend is, for a natter. They
//    step inside, come back out carrying what they went for, and carry it about for a while.
//  · Noticing each other. Residents glance at whoever passes; friends who cross in the street nod or wave.
//  · Your deeds travel. Residents you've helped come over to thank you, good friends walk up to say hello, someone
//    you've bumped about or nearly run over keeps their distance until you wave sorry, and what you did turns up in
//    the town's gossip when two residents stop to talk.
// Everything here yields to any other system that takes a resident over (events, outings, onlookers, reactions).
import { makeBubble, setBubble } from './bubbles.js';
import { holdProp } from '../gen/character.js';
import { createProp } from '../gen/props.js';
import { festivalOn } from './festivals.js';
import { firstName } from '../core/names.js';
import { clamp, dist, rng } from '../core/util.js';

const FREE = new Set(['stroll', 'sit', 'eat']);
const SUNNY = ['sunny', 'optimistic', 'warm', 'kind', 'excitable', 'charming', 'chatty', 'cocky'];
const GLUM = ['worried', 'blunt', 'stubborn', 'wry', 'nostalgic', 'quiet', 'shy'];
const RAIN_LOVERS = { juno: 'the garden needed that rain', sable: 'the meadow smells wonderful after rain', rosalind: 'the fish bite in the wet' };
// shops a resident might pop into: [building, what they come out with, words for it]
const SHOPS = [['bakery', 'parcel', 'a loaf from Bettina'], ['store', 'newspaper', 'the paper'], ['store', 'honeyJar', 'a jar of honey'], ['depot', 'parcel', 'a parcel from the depot']];
// opening up: shopkeepers sweep their doorstep when their working day starts
const SWEEPERS = new Set(['bakery', 'store', 'cafe', 'inn', 'garage', 'depot', 'diner', 'museum']);
const GRIP = { broom: [0.6, 0, 0], wateringCan: [0.8, 0, 0] };
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const lc1 = (s) => String(s || 'something').replace(/^(The|A|An) /, (w) => w.toLowerCase()); // "The Moonscale Ray" → "the Moonscale Ray"

export class Lives {
  constructor(game) {
    this.game = game; this.t = 0; this.tick = 0; this.glanceT = 0; this.passed = new Map();
    const b = game.bus, g = game;
    b.on('newDay', () => this.morning());
    b.on('questDone', ({ p, npc, title }) => { this.lift(npc, 0.25, `you helped me with ${lc1(title)}`, `${p.name} helped me with ${lc1(title)}. Wasn't that kind?`); this.thank(npc, p, 'request', title); this.friendsOf(npc, 0.05, `you helped ${firstName(npc)}`); this.spread(npc, p, true, `helped ${firstName(npc)} with ${lc1(title)}`); });
    b.on('askDone', ({ p, npc }) => { this.lift(npc, 0.15, 'you brought just what I needed', `${p.name} brought me just what I needed today.`); this.thank(npc, p, 'ask'); this.spread(npc, p, true, `helped ${firstName(npc)} out`); });
    b.on('giftGiven', ({ p, id, taste }) => { if (!g.npcs.byId[id]) return; if (taste === 'loved') { this.lift(id, 0.15, 'someone gave me exactly what I love', `${p.name} gave me a present – my favourite, too!`); this.thank(id, p, 'gift'); this.spread(id, p, true, `gave ${firstName(id)} a lovely present`); } else if (taste === 'nice') this.lift(id, 0.06); else this.lift(id, -0.02); });
    b.on('friendLevel', ({ id }) => this.lift(id, 0.08, 'I\'ve made a good friend'));
    b.on('projectBuilt', ({ name }) => { for (const n of g.npcs.list) this.lift(n.id, 0.1, `the new ${String(name || 'project').toLowerCase()}`, `Have you been to the new ${String(name || 'project').toLowerCase()} yet?`); });
    b.on('residentBumped', ({ p, n, k }) => { this.lift(n.id, -0.04 * Math.min(3, k || 1), 'people keep barging into me', `${p.name} keeps barging into me. Honestly!`); if (k >= 2) { this.wary(n, p); if (k === 2) this.spread(n.id, p, false, `keeps barging into ${firstName(n.id)}`); } });
    b.on('residentScared', ({ p, n }) => { this.lift(n.id, -0.08, 'someone nearly ran me over', `${p.name} nearly ran me over! I had to jump.`); this.wary(n, p); this.spread(n.id, p, false, `nearly ran ${firstName(n.id)} over`); });
    b.on('residentForgave', ({ p, n }) => { const W = this.rec(n.id).wary; if (W && p) W[p.slot] = -1; this.lift(n.id, 0.03); });
  }
  get D() { const st = this.game.state; return st.lives || (st.lives = { day: -1, plans: {} }); }
  rec(id) { return this.game.npcs.rec(id); }
  mood(id) { const r = this.rec(id); if (r.mood === undefined) r.mood = this.base(id); return r.mood; }
  /** Each resident's own temperament, nudged up by how well the town is doing. */
  base(id) {
    const g = this.game, def = g.npcs.byId[id] && g.npcs.byId[id].def, tr = (def && def.traits) || [];
    let b = 0.58 + (tr.some((t) => SUNNY.includes(t)) ? 0.08 : 0) - (tr.some((t) => GLUM.includes(t)) ? 0.05 : 0);
    if (g.standing) b += Math.min(0.1, g.standing.level() * 0.02);
    return clamp(b, 0.35, 0.85);
  }
  /** Move a resident's mood; `why` is how they'd tell you about it, `talk` how they'd tell a neighbour. */
  lift(id, n, why, talk) {
    if (!this.game.npcs.byId[id]) return; const r = this.rec(id);
    r.mood = clamp(this.mood(id) + n, 0.05, 1);
    if (why && Math.abs(n) >= 0.04) r.moodWhy = { text: why, talk: talk || '', day: this.game.state.day, up: n > 0 };
  }
  friendsOf(id, n, why) { const B = this.game.bonds; if (!B) return; for (const o of this.game.npcs.list) if (o.id !== id && B.get(id, o.id) > 30) this.lift(o.id, n, why); }
  thank(id, p, kind, title) {
    if (!p || !this.game.npcs.byId[id]) return; const r = this.rec(id), T = r.thanks || (r.thanks = []);
    T.unshift({ slot: p.slot, kind, title: title || '', day: this.game.state.day }); T.length = Math.min(3, T.length);
  }
  /** Word travels: a resident's close friends hear what you did for (or to) them, warm to you (or cool), and say so. */
  spread(id, p, good, what) {
    const g = this.game, B = g.bonds; if (!B || !p) return;
    for (const o of g.npcs.list) {
      if (o.id === id || B.get(id, o.id) < 30) continue;
      g.npcs.remember(o.id, `${p.name} ${what}`);
      const r = this.rec(o.id), H = r.heard || (r.heard = []); H.unshift({ slot: p.slot, what, good, day: g.state.day }); H.length = Math.min(3, H.length);
      if (good) g.npcs.befriend(o.id, p.slot, 0.08); else g.npcs.befriend(o.id, p.slot, -0.03);
    }
  }
  /** Someone who's heard about you (and hasn't said so yet) mentions it when you pass. */
  heardLine(n, p) {
    const r = this.rec(n.id), H = r.heard, day = this.game.state.day; if (!H) return null;
    const i = H.findIndex((x) => x.slot === p.slot && day - x.day <= 3); if (i < 0) return null;
    const x = H.splice(i, 1)[0];
    return x.good ? pick([`I hear you ${x.what}. That was good of you.`, `You're the one who ${x.what}, aren't you? Thank you.`, `Word gets round – you ${x.what}!`])
      : pick([`I hear you ${x.what}. Do be careful.`, `Hm. Someone told me you ${x.what}.`, `You're the one who ${x.what}? Gently does it.`]);
  }
  /** Two residents who chatted rub off on each other a little; a good friend can lift a low mood. */
  chatted(a, b, secs) {
    if (secs < 4) return; const ma = this.mood(a.id), mb = this.mood(b.id), B = this.game.bonds, bond = B ? B.get(a.id, b.id) : 0;
    const k = bond > 30 ? 0.18 : bond < -25 ? -0.05 : 0.08;
    this.lift(a.id, (mb - ma) * k); this.lift(b.id, (ma - mb) * k);
    for (const [x, y, mx] of [[a, b, ma], [b, a, mb]]) if (mx < 0.42 && bond > 30) this.lift(x.id, 0.06, `a chat with ${firstName(y.id)} cheered me up`, `${firstName(y.id)} always cheers me up.`);
  }
  wary(n, p) { if (!p) return; const r = this.rec(n.id), W = r.wary || (r.wary = [-1, -1]); W[p.slot] = this.game.state.day; }
  isWary(n, p) { const W = this.rec(n.id).wary; return !!W && W[p.slot] === this.game.state.day; }
  // ------------------------------------------------------------------ the morning
  morning() {
    const g = this.game, day = g.state.day, bd = g.calendar ? g.calendar.birthdayOn(day) : [], fest = festivalOn(day);
    for (const n of g.npcs.list) {
      const r = this.rec(n.id), m = this.mood(n.id); r.mood = m + (this.base(n.id) - m) * 0.5;
      if (r.moodWhy && day - r.moodWhy.day > 1) r.moodWhy = null;
      if (bd.includes(n.id)) this.lift(n.id, 0.2, 'it\'s my birthday', 'It\'s my birthday today, you know.');
      if (fest) this.lift(n.id, 0.08, `it's ${fest.name || 'festival day'}`);
    }
    this.plan(day);
  }
  /** Today's errands: an hour inside one of their free spells, and somewhere to go. */
  plan(day) {
    const g = this.game, D = this.D; D.day = day; D.plans = {}; D.swept = {};
    for (const n of g.npcs.list) {
      const r = rng(day * 131 + [...n.id].reduce((a, c) => a + c.charCodeAt(0), 0) * 7), sch = n.def.schedule || [], wins = [];
      for (let i = 0; i < sch.length; i++) { const [h, place, act] = sch[i], h2 = sch[i + 1] ? sch[i + 1][0] : 24; if (FREE.has(act) && h2 - h >= 1) wins.push([h, h2, place]); }
      if (!wins.length || r() < 0.15) continue;
      const k = n.def.look.animationPersonality === 'elderly' || r() < 0.6 ? 1 : 2, list = [];
      for (let j = 0; j < k; j++) {
        const [h, h2, place] = pick(wins, r), at = h + 0.3 + r() * Math.max(0.2, h2 - h - 0.9);
        if (list.some((e) => Math.abs(e.h - at) < 1.2)) continue;
        if (r() < 0.4 && g.bonds) { const fr = g.bonds.best(n.id, 3).filter((o) => g.bonds.get(n.id, o) > 10); if (fr.length) { list.push({ h: at, kind: 'visit', to: pick(fr, r) }); continue; } }
        const opts = SHOPS.filter(([b, item]) => b !== n.def.work && b !== n.def.home && b !== place && (item !== 'newspaper' || at < 13));
        if (opts.length) { const [b, item, words] = pick(opts, r); list.push({ h: at, kind: 'shop', to: b, item, words }); }
      }
      if (list.length) D.plans[n.id] = list.sort((a, b) => a.h - b.h);
    }
  }
  load() { if (this.D.day !== this.game.state.day) this.plan(this.game.state.day); }
  // ------------------------------------------------------------------ helpers
  free(n) {
    const g = this.game;
    return n.visible && n.loc === 'world' && !n.away && !n.companion && !n.eventDest && !n.talkingTo && !n.chatWith && !n.errand && n.entry && FREE.has(n.entry[2]) && !(g.npcs.rec(n.id).employer && g.state.hour >= 8 && g.state.hour < 17);
  }
  send(n, x, z, faceYaw, tag) {
    const g = this.game; if (n.poi && g.townLife) g.townLife.stop(n, false);
    n.eventDest = { x, z, loc: 'world', faceYaw, [tag]: true }; n.dest = n.eventDest; n.wpt = null;
  }
  release(n, tag) { if (n.eventDest && n.eventDest[tag]) { n.eventDest = null; n.boost = 0; this.game.npcs.resume(n); } }
  front(bid, out = 1.4) { const b = this.game.world.buildings[bid]; if (!b || !b.door) return null; const f = b.doorFace || 0; return { x: b.door.x + Math.sin(f) * out, z: b.door.z + Math.cos(f) * out, yaw: f + Math.PI }; }
  bubble(n, emoji, secs = 2) {
    if (!n.lifeB) { n.lifeB = makeBubble(0.55); n.lifeB.position.set(0, 2.3, 0); n.ch.root.add(n.lifeB); }
    setBubble(n.lifeB, emoji); n.lifeBT = secs;
  }
  carry(n, item, secs) {
    if (n.umb || n.ch.held) return; const o = createProp(item); o.scale.setScalar(1.1);
    holdProp(n.ch, o, 'L'); n.carry = o; n.carryItem = item; n.carryT = secs;
  }
  drop(n) { if (n.carry) { if (n.ch.held === n.carry) holdProp(n.ch, null); n.carry = null; } }
  // ------------------------------------------------------------------ errands
  startErrand(n, e) {
    const g = this.game;
    if (e.kind === 'visit') {
      const f = g.npcs.byId[e.to]; if (!f || !f.visible || f.loc !== 'world' || f.away || f.companion || f.talkingTo) return false;
      n.errand = { e, f, phase: 'visit', t: 0 }; this.send(n, f.pos.x, f.pos.z, undefined, 'errand'); return true;
    }
    const fr = this.front(e.to); if (!fr) return false;
    n.errand = { e, phase: 'go', t: 0, fr }; this.send(n, fr.x, fr.z, fr.yaw, 'errand'); return true;
  }
  endErrand(n, ok) {
    const E = n.errand; if (!E) return; n.errand = null;
    if (!n.visible && E.phase === 'inside') { n.visible = true; n.ch.root.visible = n.lod < 2; }
    this.release(n, 'errand');
    if (ok && E.e.kind === 'shop' && E.e.item) this.carry(n, E.e.item, 50 + Math.random() * 60);
    if (ok) this.lift(n.id, 0.02);
  }
  runErrand(n, dt) {
    const g = this.game, E = n.errand; E.t += dt;
    // someone else took them over (an event, an outing, a schedule change while they were inside): let it go
    const lost = E.phase === 'inside' ? n.visible : (!n.eventDest || !n.eventDest.errand || n.away || n.companion);
    if (lost || E.t > 120) { this.endErrand(n, false); return; }
    if (E.phase === 'go') {
      if (dist(n.pos.x, n.pos.z, E.fr.x, E.fr.z) < 1.3) { E.phase = 'door'; E.k = 0; n.anim.play('interact', 1); }
    } else if (E.phase === 'door') {
      E.k += dt; if (E.k > 0.9) { E.phase = 'inside'; E.k = 4 + Math.random() * 6; n.visible = false; n.ch.root.visible = false; }
    } else if (E.phase === 'inside') {
      E.k -= dt; if (E.k <= 0) { const b = g.world.buildings[E.e.to]; n.visible = true; n.ch.root.visible = n.lod < 2; if (b) n.pos.set(E.fr.x, g.world.height(E.fr.x, E.fr.z), E.fr.z); n.yaw = E.fr.yaw + Math.PI; this.endErrand(n, true); }
    } else if (E.phase === 'visit') {
      const f = E.f;
      if (!f.visible || f.loc !== 'world' || f.away || f.companion || f.talkingTo) { this.endErrand(n, false); return; }
      const d = dist(n.pos.x, n.pos.z, f.pos.x, f.pos.z);
      if (d > 2.2) { const k = 1.5 / Math.max(d, 0.01); n.eventDest.x = f.pos.x + (n.pos.x - f.pos.x) * k; n.eventDest.z = f.pos.z + (n.pos.z - f.pos.z) * k; }
      else if (!n.chatWith && !f.chatWith && g.chatter) { g.chatter.start(n, f); E.phase = 'chat'; E.k = 0; n.anim.play('wave', 1.1); f.anim.play('wave', 1.1); f.ch.face.expression = 'happy'; f.exprT = 1.5; this.lift(f.id, 0.04); }
    } else if (E.phase === 'chat') {
      E.k += dt; n.eventDest.x = n.pos.x; n.eventDest.z = n.pos.z;
      if (!n.chatWith && E.k > 1) this.endErrand(n, true);
    }
  }
  // ------------------------------------------------------------------ chores and rituals
  morningRitual(n) {
    const fr = this.front(n.def.home, 1.6); if (!fr || n.eventDest || n.chore) return;
    const r = Math.random();
    if (r < 0.45 && !n.umb && !n.ch.held && !(this.game.weather && this.game.weather.now.rain > 0.25)) this.startChore(n, { at: fr, yaw: fr.yaw + Math.PI * 0.6, prop: 'wateringCan', action: 'pour', dur: 6 + Math.random() * 4, pre: 'stretch' });
    else if (r < 0.8) { n.anim.play('stretch', 1.6); n.ch.face.expression = 'sleepy'; n.exprT = 2; this.bubble(n, '🥱', 1.8); }
  }
  startChore(n, c) {
    n.chore = { ...c, phase: 'go', t: 0 }; this.send(n, c.at.x, c.at.z, c.yaw, 'chore');
  }
  endChore(n) {
    const C = n.chore; if (!C) return; n.chore = null;
    if (C.obj && n.ch.held === C.obj) holdProp(n.ch, null);
    if (n.anim.action === C.action) n.anim.stopAction(C.action);
    this.release(n, 'chore');
  }
  runChore(n, dt) {
    const C = n.chore; C.t += dt;
    if (!n.eventDest || !n.eventDest.chore || n.talkingTo || n.away || n.companion || !n.visible || n.umb || C.t > 70) { this.endChore(n); return; }
    if (C.phase === 'go') {
      if (dist(n.pos.x, n.pos.z, C.at.x, C.at.z) < 1.1) {
        C.phase = 'do'; C.k = C.dur + (C.pre ? 1.6 : 0);
        if (C.pre) { n.anim.play(C.pre, 1.5); n.ch.face.expression = 'sleepy'; n.exprT = 1.6; }
      }
    } else {
      C.k -= dt;
      if (C.k <= C.dur && !C.obj && !n.ch.held) { const o = createProp(C.prop); const gr = GRIP[C.prop]; holdProp(n.ch, o, 'R'); if (gr) o.rotation.set(gr[0], gr[1], gr[2]); C.obj = o; }
      if (C.obj) n.anim.keep(C.action, 0.6);
      if (C.k <= 0) { this.endChore(n); this.lift(n.id, 0.01); }
    }
  }
  // ------------------------------------------------------------------ the player, as residents see them
  player(n, dt) {
    const g = this.game, ps = g.players.filter((p) => p && p.loc === 'world' && p.mode !== 'vehicle' && !p.dialog);
    const R = g.reactions; if (!R || n.lod !== 0) return;
    for (const p of ps) {
      const d = dist(n.pos.x, n.pos.z, p.pos.x, p.pos.z);
      // wary: someone who knocked them about today keeps their distance until you wave sorry
      if (this.isWary(n, p) && p.anim.action === 'wave' && d < 9 && !n.talkingTo) { // a wave says sorry
        this.game.bus.emit('residentForgave', { p, n }); n.anim.play('wave', 1.1); n.ch.face.expression = 'happy'; n.exprT = 1.4;
        R.say(n, pick(['Oh, go on then. Apology accepted.', 'Alright, alright – friends again.', 'Ha. I can\'t stay cross with you.'])); continue;
      }
      if (this.isWary(n, p) && d < 3.2 && !n.talkingTo && !n.chatWith && !n.eventDest) {
        const k = 4.5 / Math.max(d, 0.3), x = p.pos.x + (n.pos.x - p.pos.x) * k, z = p.pos.z + (n.pos.z - p.pos.z) * k;
        n.ch.face.expression = 'angry'; n.exprT = 1.6;
        if (!n.waryT || this.t - n.waryT > 20) { n.waryT = this.t; R.say(n, pick(['I\'ll keep my distance today, thanks.', 'Oh – it\'s you again.', 'Mind where you\'re going this time!', 'Hmph.'])); }
        this.send(n, x, z, Math.atan2(p.pos.x - x, p.pos.z - z), 'wary'); n.waryHold = 3;
        continue;
      }
      // come over: to say thank you, or because you're good friends and it's been a while
      if (n.greet || !this.free(n) || d > 14 || d < 2.5 || p.menuOpen || p.photo) continue;
      const r = this.rec(n.id), day = g.state.day, th = (r.thanks || []).find((x) => x.slot === p.slot && day - x.day <= 4);
      const fr = r.friendship[p.slot] || 0, G = r.greetDay || (r.greetDay = [-1, -1]);
      if (G[p.slot] === day) continue;
      if (!th && !(fr >= 6 && Math.random() < 0.02)) continue;
      G[p.slot] = day;
      n.greet = { p, th, t: 0, phase: 'go' };
      if (th) r.thanks.splice(r.thanks.indexOf(th), 1);
      return;
    }
  }
  runGreet(n, dt) {
    const g = this.game, G = n.greet, p = G.p, R = g.reactions; G.t += dt;
    const d = dist(n.pos.x, n.pos.z, p.pos.x, p.pos.z);
    const gone = !p || p.loc !== 'world' || d > 20 || n.talkingTo || n.away || n.companion || (n.eventDest && !n.eventDest.greet);
    if (gone || G.t > 25) { n.greet = null; this.release(n, 'greet'); return; }
    if (G.phase === 'go') {
      if (d > 1.9) { const k = 1.5 / Math.max(d, 0.01); this.send(n, p.pos.x + (n.pos.x - p.pos.x) * k, p.pos.z + (n.pos.z - p.pos.z) * k, Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z), 'greet'); n.boost = d > 6 ? 1.6 : 1; }
      else { G.phase = 'say'; G.k = 0; n.yaw = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); this.send(n, n.pos.x, n.pos.z, n.yaw, 'greet');
        const name = p.name, th = G.th;
        const line = th ? (th.kind === 'request' ? pick([`${name}! Thank you again for ${th.title ? '“' + th.title + '”' : 'your help'}.`, `I told everyone what you did for me, ${name}.`, `There you are! I still can't believe you did that for me.`])
          : th.kind === 'ask' ? pick([`${name}! That was just what I needed. Thank you!`, `You saved my day yesterday, you know.`, 'Thanks again – you\'re a star.']) : pick([`${name}! I'm still smiling about that gift.`, 'I put it somewhere I\'ll see it every day.', 'You really know me, don\'t you?']))
          : (n.mood > 0.7 && this.rec(n.id).moodWhy && this.rec(n.id).moodWhy.up && !/\byou\b/.test(this.rec(n.id).moodWhy.text) && this.rec(n.id).moodWhy.day >= g.state.day - 1) ? `${name}! Guess what – ${this.rec(n.id).moodWhy.text}!`
          : pick([`${name}! I was hoping I'd run into you.`, `There you are! How's Brightwater?`, `Hello, you! Got a minute later?`, `${name}! Fancy seeing you here.`]);
        n.anim.play(th ? 'celebrate' : 'wave', 1.3); n.ch.face.expression = 'happy'; n.exprT = 2; if (R) R.say(n, line, 3.2); this.bubble(n, th ? '💛' : '👋', 1.6);
        if (g.state.settings.captions) g.caption(p, `💬 ${firstName(n.def)}: “${line}”`);
        g.npcs.befriend(n.id, p.slot, 0.05);
      }
    } else { G.k += dt; if (G.k > 3.2) { n.greet = null; this.release(n, 'greet'); } }
  }
  // ------------------------------------------------------------------ what they tell you
  /** A line about how they're feeling (once a day each), folded into what they open a conversation with. */
  moodLine(n, p, line) {
    const r = this.rec(n.id), m = this.mood(n.id), w = r.moodWhy, day = this.game.state.day, S = r.moodSaid || (r.moodSaid = [-1, -1]);
    if (S[p.slot] === day || !w || day - w.day > 1) return null;
    if (w.up && m > 0.7) { S[p.slot] = day; return `${pick(['I\'m in fine spirits today', 'What a day I\'m having', 'I can\'t stop smiling'])} – ${w.text}. ${line}`; }
    if (!w.up && m < 0.42) { S[p.slot] = day; return `${pick(['Bit of a grey day, honestly', 'I\'m not quite myself today', 'Don\'t mind me, I\'m out of sorts'])} – ${w.text}. ${line}`; }
    return null;
  }
  /** Talk to someone who's cross with you and they say so, then let it go: talking it over clears the air. */
  waryLine(n, p) {
    if (!this.isWary(n, p)) return null;
    this.rec(n.id).wary[p.slot] = -1; this.lift(n.id, 0.03);
    return pick([`You nearly flattened me earlier, you know. …Well, you came to talk, so let's say no more.`, `I'm still a bit rattled, ${p.name}. But thank you for stopping – that counts for something.`, 'Oh, it\'s you. Hm. Alright, I suppose I can\'t stay cross with you all day.']);
  }
  icon(n) { const m = this.mood(n.id); return m > 0.78 ? ' · 😄' : m > 0.62 ? ' · 🙂' : m < 0.32 ? ' · 😞' : m < 0.45 ? ' · 😕' : ''; }
  /** Gossip about something the players did lately, if this resident has heard of anything. */
  gossip(a) {
    const g = this.game, day = g.state.day, names = g.players.filter(Boolean).map((p) => p.name).filter(Boolean);
    if (!names.length) return null;
    const ms = (this.rec(a.id).memories || []).filter((m) => day - m.day <= 3 && !m.own && names.some((nm) => m.text.includes(nm)));
    if (!ms.length) return null;
    const m = pick(ms), t = [['🗞️', '👀', '💛'], () => pick([`Did you hear? ${cap(m.text)}.`, `They're saying ${m.text}.`, `${cap(m.text)} – can you imagine?`, `I heard ${m.text}. Good for them.`])];
    t.gossip = true; return t;
  }
  /** What's put them in a good (or bad) mood today, told to a neighbour. */
  news(a) {
    const wd = this.game.workdays && Math.random() < 0.5 && this.game.workdays.news(a); if (wd) return wd;
    const w = this.rec(a.id).moodWhy; if (!w || !w.talk || this.game.state.day - w.day > 1) return null;
    const t = [w.up ? ['😊', '💛', '✨'] : ['😤', '😞', '💢'], () => w.talk]; t.gossip = true; return t;
  }
  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.game; if (!g.started) return;
    this.t += dt; this.tick -= dt; this.glanceT -= dt;
    const h = g.state.hour, list = g.npcs.list, D = this.D;
    if (D.day !== g.state.day) this.plan(g.state.day);
    // rain: most residents grumble a little when it starts; a few are glad of it
    const raining = !!(g.weather && g.weather.now.rain > 0.3);
    if (raining && !this.wasRain) for (const n of list) { if (RAIN_LOVERS[n.id]) this.lift(n.id, 0.06, RAIN_LOVERS[n.id]); else if (n.loc === 'world' && n.visible) this.lift(n.id, -0.04, 'I got caught in the rain'); }
    if (raining && !this.wasRain) { let said = 0; for (const n of list) if (n.visible && n.loc === 'world' && n.lod === 0 && !n.talkingTo && !RAIN_LOVERS[n.id]) { n.rushT = 8 + Math.random() * 6; if (said < 2 && g.reactions && Math.random() < 0.6) { said++; g.reactions.say(n, pick(['Ooh – rain!', 'Here it comes!', 'Not on my hair!', 'Run for it!'])); n.ch.face.expression = 'surprised'; n.exprT = 1.2; } } }
    this.wasRain = raining;
    for (const n of list) {
      // per-frame bits: bubbles, carried things, the wary step-back, the errand and greeting walks
      if (n.lifeBT !== undefined) { n.lifeBT -= dt; if (n.lifeBT <= 0) { setBubble(n.lifeB, null); n.lifeBT = undefined; } }
      if (n.carry) { n.carryT -= dt; if (n.carryT <= 0 || n.ch.held !== n.carry || !n.visible) this.drop(n); }
      if (n.waryHold !== undefined) { n.waryHold -= dt; if (n.waryHold <= 0) { n.waryHold = undefined; this.release(n, 'wary'); } }
      if (n.errand) this.runErrand(n, dt);
      if (n.greet) this.runGreet(n, dt);
      if (n.chore) this.runChore(n, dt);
      n.mood = this.mood(n.id);
      // pace: a spring in the step when happy, a trudge when low or late at night, a dash when the rain starts
      if (n.rushT > 0) n.rushT -= dt;
      n.pace = (0.85 + n.mood * 0.3) * (h >= 21.5 || h < 6.5 ? 0.88 : 1) * (n.rushT > 0 ? 1.45 : 1);
    }
    if (this.tick > 0) return; this.tick = 0.25;
    for (const n of list) {
      // errands due now
      const pl = D.plans[n.id];
      // the rhythm of the day: a stretch and a yawn (and the plants watered) on the way out in the morning,
      // and the doorstep swept when the shop opens
      const act = n.entry && n.entry[2];
      if (n.prevAct === 'sleep' && act !== 'sleep' && act !== 'gather' && h < 11.5 && n.visible && n.loc === 'world' && n.lod === 0) this.morningRitual(n);
      n.prevAct = act;
      if (act === 'work' && SWEEPERS.has(n.entry[1]) && h < n.entry[0] + 0.7 && !(D.swept || (D.swept = {}))[n.id] && n.visible && n.loc === 'world' && n.lod === 0 && !n.eventDest && !n.talkingTo && !n.chatWith && !n.umb && !n.ch.held && !n.chore) {
        const fr = this.front(n.entry[1], 1.9); D.swept[n.id] = true;
        if (fr) this.startChore(n, { at: fr, yaw: fr.yaw + Math.PI, prop: 'broom', action: 'sweep', dur: 10 + Math.random() * 6 });
      }
      if (pl && !n.errand && !n.greet && !n.chore) for (const e of pl) { if (e.done || h < e.h) continue; if (h > e.h + 1.5) { e.done = true; continue; } if (this.free(n) && this.startErrand(n, e)) e.done = true; break; }
      if (!n.visible || n.lod > 0) continue;
      this.player(n, 0.25);
      // mood shows on the face while they stand about, and in a hummed tune or a little dance
      const m = n.mood, still = n.speed < 0.2;
      if (n.exprT === undefined && !n.talkingTo && !n.chatWith) {
        const late = h >= 22 || h < 6, ex = n.ch.face.expression, want = late && still ? 'sleepy' : m > 0.72 ? 'happy' : m < 0.34 && still ? 'sad' : 'neutral';
        if ((ex === 'neutral' || ex === 'happy' || ex === 'sad' || ex === 'sleepy') && ex !== want) n.ch.face.expression = want;
      }
      if (!n.talkingTo && !n.chatWith && !(n.say && n.sayT > 0) && n.lifeBT === undefined) {
        if ((h >= 22 || h < 6) && !n.anim.action && Math.random() < 0.008) { this.bubble(n, '🥱', 1.8); if (still && !n.umb) n.anim.play('stretch', 1.4); }
        else if (m > 0.75 && Math.random() < 0.012) this.bubble(n, pick(['🎵', '🎶']), 2.2);
        else if (m < 0.3 && still && Math.random() < 0.01) { this.bubble(n, '💭', 2); n.anim.play('shrug', 1.4); }
        else if (m > 0.88 && still && !n.anim.action && !n.umb && Math.random() < 0.006) { n.anim.play('dance', 1.6); this.bubble(n, '✨', 1.6); }
      }
    }
    // glances and passing hellos between residents (cheap: a couple of times a second, near players only)
    if (this.glanceT > 0) return; this.glanceT = 0.5;
    const vis = list.filter((n) => n.visible && n.lod === 0 && n.loc === 'world');
    for (const n of vis) {
      let best = null, bd = 5;
      for (const o of vis) { if (o === n) continue; const d = dist(n.pos.x, n.pos.z, o.pos.x, o.pos.z); if (d < bd) { const a = Math.atan2(o.pos.x - n.pos.x, o.pos.z - n.pos.z) - n.yaw, w = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(w) < 1.3) { bd = d; best = [o, w]; } } }
      if (!(n.waitT > 0)) n.glanceAt = best && !n.chatWith && !n.talkingTo ? best[0] : null;
      if (best && bd < 3 && g.bonds && n.speed > 0.4 && !n.chatWith) {
        const o = best[0], k = n.id < o.id ? n.id + o.id : o.id + n.id, last = this.passed.get(k) || -99;
        if (this.t - last > 90 && g.bonds.get(n.id, o.id) > 15 && !n.anim.action && !o.anim.action) {
          this.passed.set(k, this.t); const warm = g.bonds.get(n.id, o.id) > 40;
          n.anim.play(warm ? 'wave' : 'nod', 1.1); o.anim.play(warm ? 'wave' : 'nod', 1.1);
          if (warm) { n.ch.face.expression = 'happy'; n.exprT = 1.2; o.ch.face.expression = 'happy'; o.exprT = 1.2; }
        }
      }
    }
  }
}
