// Helping: small things to do in town that you find by watching people go about their day. Nothing is announced;
// nothing goes in a list. You notice, and you lend a hand.
//  · Lend a hand. Someone sweeping their doorstep or watering their plants? Pick up the broom or the can and help.
//  · Carry it home. Someone coming back from the shops with their arms full? Offer to carry it, and walk them home.
//  · Lost and found. Now and then a resident drops something on their rounds – Oona's wrench, Juno's trowel, the
//    Mayor's paper. It glints where it fell, and before long they're looking for it ("Has anyone seen my…?").
//    Pick it up and give it back.
//  · Join in. Two neighbours stopped for a natter? Walk up and join in; they'll tell you what they were saying.
// Every kindness is remembered: friendship, a better mood, and word getting round (see sim/lives.js).
import { createProp } from '../gen/props.js';
import { makeBubble, setBubble } from './bubbles.js';
import { firstName } from '../core/names.js';
import { dist, rng } from '../core/util.js';

const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
// what each resident might drop: [prop, words]
const LOSE = {
  hollis: ['newspaper', 'newspaper'], oona: ['wrench', 'wrench'], ilse: ['brush', 'cleaning brush'], teddy: ['hammer', 'hammer'],
  fennel: ['honeyJar', 'jar of honey'], pim: ['parcel', 'parcel'], sable: ['spool', 'twine'], bettina: ['cloth', 'tea towel'],
  marlo: ['cloth', 'polishing cloth'], kit: ['spool', 'spool of wire'], rosalind: ['spool', 'fishing line'], dash: ['wrench', 'spanner'],
  agnes: ['brush', 'paintbrush'], juno: ['spade', 'trowel'],
};
const CARRY_WORDS = { parcel: 'parcel', newspaper: 'paper', honeyJar: 'honey' };
const GRIP = { broom: 'broom', wateringCan: 'wateringCan' };

export class Helping {
  constructor(game) {
    this.game = game; this.t = 0; this.scanT = 2; this.help = [null, null]; this.items = new Map(); this.askT = {};
    const I = game.interactions, me = this;
    for (const slot of [0, 1]) {
      // lend a hand with a chore
      I.add({ id: 'help_chore' + slot, noAnim: true, r: 2.6, prio: 1.2,
        pos: () => { const p = game.players[slot], n = p && me.choreNear(p); return n ? n.pos : null; },
        label: (p) => { if (p.slot !== slot) return null; const n = me.choreNear(p); return n ? (n.chore.action === 'sweep' ? `🧹 Help ${firstName(n.def)} sweep` : `🪴 Help ${firstName(n.def)} water`) : null; },
        act: (p) => me.lend(p) });
      // carry someone's shopping home
      I.add({ id: 'help_carry' + slot, noAnim: true, r: 2.6, prio: 1.1,
        pos: () => { const p = game.players[slot], n = p && me.carrierNear(p); return n ? n.pos : null; },
        label: (p) => { if (p.slot !== slot) return null; const n = me.carrierNear(p); return n ? `📦 Offer to carry ${firstName(n.def)}'s ${CARRY_WORDS[n.carryItem] || 'shopping'}` : null; },
        act: (p) => me.offerCarry(p) });
      // join a natter
      I.add({ id: 'help_chat' + slot, noAnim: true, r: 3, prio: 0.6,
        pos: () => { const p = game.players[slot], c = p && me.chatNear(p); return c ? me.mid(c) : null; },
        label: (p) => { if (p.slot !== slot) return null; const c = me.chatNear(p); return c ? `💬 Join ${firstName(c.a.def)} and ${firstName(c.b.def)}` : null; },
        act: (p) => me.joinChat(p) });
      // give back something someone lost
      I.add({ id: 'help_return' + slot, r: 2.6, prio: 1.4,
        pos: () => { const p = game.players[slot], n = p && me.ownerNear(p); return n ? n.pos : null; },
        label: (p) => { if (p.slot !== slot) return null; const n = me.ownerNear(p); return n ? `🎁 Give ${firstName(n.def)} back their ${me.F[slot].words}` : null; },
        act: (p) => me.giveBack(p) });
    }
    game.bus.on('newDay', () => this.newDay());
  }
  get D() { const L = this.game.state.lives || (this.game.state.lives = { day: -1, plans: {} }); return L.help || (L.help = { lost: [], found: [null, null], helped: {}, joined: {}, dropDay: -1 }); }
  get F() { return this.D.found; }
  free(n) { return n.visible && n.loc === 'world' && !n.away && !n.companion && !n.talkingTo && n.lod === 0; }
  // ------------------------------------------------------------------ finding things to help with
  choreNear(p) {
    if (this.help[p.slot] || p.mode !== 'foot' || p.carry) return null;
    let best = null, bd = 2.6;
    for (const n of this.game.npcs.list) { const C = n.chore; if (!C || C.phase !== 'do' || !C.obj || C.helper || !this.free(n)) continue; const d = dist(n.pos.x, n.pos.z, p.pos.x, p.pos.z); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  carrierNear(p) {
    if (p.mode !== 'foot' || p.carry || p.taskProp || this.escorting(p)) return null;
    let best = null, bd = 2.6;
    for (const n of this.game.npcs.list) { if (!n.carry || n.escort || n.eventDest || n.chatWith || !this.free(n) || !n.def.home) continue; const d = dist(n.pos.x, n.pos.z, p.pos.x, p.pos.z); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  chatNear(p) {
    const C = this.game.chatter; if (!C || p.mode !== 'foot') return null; let best = null, bd = 3;
    for (const c of C.chats) { if (c.joined || c.t < 1) continue; const m = this.mid(c), d = dist(m.x, m.z, p.pos.x, p.pos.z); if (d < bd) { bd = d; best = c; } }
    return best;
  }
  mid(c) { return { x: (c.a.pos.x + c.b.pos.x) / 2, y: c.a.pos.y, z: (c.a.pos.z + c.b.pos.z) / 2 }; }
  ownerNear(p) {
    const f = this.F[p.slot]; if (!f) return null; const n = this.game.npcs.byId[f.owner];
    return n && n.visible && n.loc === p.loc && !n.away && dist(n.pos.x, n.pos.z, p.pos.x, p.pos.z) < 2.6 ? n : null;
  }
  escorting(p) { return this.game.npcs.list.find((n) => n.escort && n.escort.p === p) || null; }
  // ------------------------------------------------------------------ lend a hand
  lend(p) {
    const n = this.choreNear(p); if (!n) return; const C = n.chore, g = this.game;
    C.helper = p; C.k = Math.min(C.k, 4.8);
    p.holdFor(GRIP[C.prop] || C.prop, 4.6); p.anim.keep(C.action, 4.4); p.yaw = n.yaw;
    this.help[p.slot] = { n, t: 4.4 };
    if (g.reactions) g.reactions.say(n, pick(['Oh! Many hands!', 'You don\'t have to – but thank you!', 'Grab a corner, then!', 'Well, aren\'t you kind.']));
    n.ch.face.expression = 'happy'; n.exprT = 2;
  }
  finishLend(p, n) {
    const g = this.game, k = n.id + ':' + p.slot, first = this.D.helped[k] !== g.state.day; this.D.helped[k] = g.state.day;
    if (g.reactions) g.reactions.say(n, pick(['Done in half the time. Thank you!', 'That was lovely of you.', 'You\'ve got the knack!', 'I owe you a cup of tea.']), 3);
    n.anim.play('celebrate', 1.1); n.ch.face.expression = 'happy'; n.exprT = 2;
    if (first) { g.npcs.befriend(n.id, p.slot, 0.25); if (g.lives) { g.lives.lift(n.id, 0.08, 'someone helped me with my chores', `${p.name} helped me with my chores this morning.`); g.lives.spread(n.id, p, true, `helped ${firstName(n.def)} with the chores`); } g.toast(p, `🤝 You helped ${firstName(n.def)}. Friendship +`); }
  }
  // ------------------------------------------------------------------ carry it home
  offerCarry(p) {
    const n = this.carrierNear(p), g = this.game; if (!n || !g.lives) return;
    const fr = g.lives.front(n.def.home, 1.6); if (!fr) return;
    const item = n.carryItem; g.lives.drop(n);
    p.holdFor(item, 180, null, true);
    n.escort = { p, item, t: 0, fr, wait: false };
    g.lives.send(n, fr.x, fr.z, fr.yaw, 'escort');
    n.anim.play('wave', 1.1); n.ch.face.expression = 'happy'; n.exprT = 2;
    if (g.reactions) g.reactions.say(n, pick(['Would you? Oh, bless you. This way!', 'My arms thank you! Follow me.', 'You\'re a treasure. It\'s just up the road.']), 3);
  }
  runEscort(n, dt) {
    const g = this.game, E = n.escort, p = E.p, L = g.lives; E.t += dt;
    const d = dist(n.pos.x, n.pos.z, p.pos.x, p.pos.z), home = dist(n.pos.x, n.pos.z, E.fr.x, E.fr.z);
    const lost = !p || p.loc !== 'world' || p.taskProp !== E.item || !n.eventDest || !n.eventDest.escort || n.talkingTo || n.away;
    if (lost || d > 26 || E.t > 150) { // gave up: they take it back with no hard feelings
      n.escort = null; L.release(n, 'escort'); if (p && p.taskProp === E.item) p.taskPropT = 0.001;
      if (n.visible && !n.away) { L.carry(n, E.item, 40); if (g.reactions) g.reactions.say(n, pick(['Never mind, I\'ll manage!', 'Oh – off you go then. Thanks anyway!'])); }
      return;
    }
    // wait for you if you fall behind
    if (d > 6 && !E.wait) { E.wait = true; n.eventDest.x = n.pos.x; n.eventDest.z = n.pos.z; n.yaw = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); n.anim.play('wave', 1); }
    else if (d < 3.5 && E.wait) { E.wait = false; n.eventDest.x = E.fr.x; n.eventDest.z = E.fr.z; }
    if (home < 1.3 && dist(p.pos.x, p.pos.z, E.fr.x, E.fr.z) < 4) {
      n.escort = null; p.taskPropT = 0.001; L.release(n, 'escort');
      const k = 'carry:' + n.id + ':' + p.slot, first = this.D.helped[k] !== g.state.day; this.D.helped[k] = g.state.day;
      n.yaw = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); n.anim.play('celebrate', 1.2); n.ch.face.expression = 'happy'; n.exprT = 2.2;
      if (g.reactions) g.reactions.say(n, pick(['Home sweet home. Thank you, dear!', 'You\'ve saved my poor arms!', 'Here – for your trouble. No arguing!']), 3);
      if (first) {
        g.npcs.befriend(n.id, p.slot, 0.35); g.addFunds(8 + Math.floor(Math.random() * 8), `A thank-you from ${firstName(n.def)}`);
        if (L) { L.lift(n.id, 0.1, 'someone carried my shopping home', `${p.name} carried my shopping all the way home!`); L.spread(n.id, p, true, `carried ${firstName(n.def)}'s shopping home`); }
      }
    }
  }
  // ------------------------------------------------------------------ join in
  joinChat(p) {
    const c = this.chatNear(p), g = this.game; if (!c) return; c.joined = true; c.dur = Math.max(c.dur, c.t + 6);
    const s = Math.random() < 0.5 ? c.a : c.b, o = s === c.a ? c.b : c.a, k = [c.a.id, c.b.id].sort().join('+') + ':' + p.slot;
    for (const n of [c.a, c.b]) { n.yaw = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); n.ch.face.expression = 'happy'; n.exprT = 1.6; }
    s.anim.play('wave', 1.1);
    const what = c.topic[1](), line = pick([`Oh, hello! We were just saying – ${what}`, `${p.name}! Settle something for us: ${what}`, `Pull up a cobble! ${what}`]);
    if (g.reactions) g.reactions.say(s, line.length > 70 ? line.slice(0, 67) + '…' : line, 3.4);
    if (g.state.settings.captions) g.caption(p, `💬 ${firstName(s.def)}: “${line}”`); else g.toast(p, `${firstName(s.def)}: “${line}”`);
    setTimeout(() => { if (o.visible && g.reactions) { o.anim.play('nod', 1); g.reactions.say(o, pick(['Ha! Don\'t encourage them.', 'Mm, quite right.', 'Always good to see you.', 'Ooh, what do you think?'])); } }, 1800);
    if (this.D.joined[k] !== g.state.day) { this.D.joined[k] = g.state.day; g.npcs.befriend(c.a.id, p.slot, 0.12); g.npcs.befriend(c.b.id, p.slot, 0.12); }
  }
  // ------------------------------------------------------------------ lost and found
  newDay() {
    const D = this.D; for (const L of D.lost) this.unshow(L); D.lost = []; D.found = [null, null];
  }
  show(L) {
    if (this.items.has(L.id)) return; const g = this.game, o = createProp(L.prop); o.scale.setScalar(1.6);
    o.rotation.set(L.prop === 'honeyJar' || L.prop === 'parcel' ? 0 : Math.PI / 2, L.rot || 0, 0);
    o.position.set(L.x, g.world.height(L.x, L.z) + 0.06, L.z);
    const b = makeBubble(0.5); setBubble(b, '✨'); b.position.set(0, 0.9 / 1.6, 0); o.add(b);
    g.scene.add(o); this.items.set(L.id, o);
    g.interactions.add({ id: 'lost_' + L.id, pos: { x: L.x, y: o.position.y, z: L.z }, r: 2, prio: 0.9, label: (p) => (this.F[p.slot] ? null : `✨ Pick up ${firstName(L.owner)}'s ${L.words}`), act: (p) => this.pickUp(p, L) });
  }
  unshow(L) { const o = this.items.get(L.id); if (o && o.parent) o.parent.remove(o); this.items.delete(L.id); this.game.interactions.remove('lost_' + L.id); }
  load() { for (const L of this.D.lost) this.show(L); }
  /** Once a day, someone out on their rounds drops something without noticing. */
  maybeDrop() {
    const g = this.game, D = this.D, day = g.state.day, h = g.state.hour; if (D.dropDay === day || h < 8 || h > 18) return;
    const r = rng(day * 977 + 5); if (r() > 0.75) { D.dropDay = day; return; }
    const cand = g.npcs.list.filter((n) => LOSE[n.id] && n.visible && n.loc === 'world' && n.lod === 0 && n.speed > 0.5 && !n.eventDest && !n.chatWith);
    if (!cand.length) return;
    const n = pick(cand), [prop, words] = LOSE[n.id]; D.dropDay = day;
    const L = { id: n.id + day, owner: n.id, prop, words, x: n.pos.x - Math.sin(n.yaw) * 1.2, z: n.pos.z - Math.cos(n.yaw) * 1.2, rot: Math.random() * 6, day, hour: h };
    D.lost.push(L); this.show(L);
  }
  pickUp(p, L) {
    const g = this.game, D = this.D; if (this.F[p.slot]) return;
    this.unshow(L); D.lost.splice(D.lost.indexOf(L), 1); this.F[p.slot] = { owner: L.owner, words: L.words, prop: L.prop };
    g.audio.sfx('pickup', p.pos); g.toast(p, `✨ You picked up ${firstName(L.owner)}'s ${L.words}. They'll want it back.`);
  }
  giveBack(p) {
    const g = this.game, f = this.F[p.slot], n = this.ownerNear(p); if (!f || !n) return; this.F[p.slot] = null;
    n.yaw = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); n.anim.play('celebrate', 1.3); n.ch.face.expression = 'laugh'; n.exprT = 2.2;
    const line = pick([`My ${f.words}! I've been looking everywhere. Thank you!`, `You found my ${f.words}! Where was it? Oh, I'd lose my head…`, `There it is! You're a marvel, ${p.name}.`]);
    if (g.reactions) g.reactions.say(n, line.length > 70 ? `My ${f.words}! Thank you!` : line, 3.2);
    g.toast(p, `🎁 ${firstName(n.def)}: “${line}” Friendship +`); g.audio.sfx('cheer', p.pos);
    g.npcs.befriend(n.id, p.slot, 0.5);
    if (g.lives) { g.lives.lift(n.id, 0.15, `someone found my ${f.words}`, `${p.name} found my ${f.words} – I'd have been lost without it.`); g.lives.thank(n.id, p, 'gift'); g.lives.spread(n.id, p, true, `found ${firstName(n.def)}'s ${f.words}`); }
  }
  /** Whoever lost something goes looking for it a while later (scanning about, asking anyone close). */
  looking(n) {
    const D = this.D, g = this.game, lostIt = D.lost.find((L) => L.owner === n.id && g.state.hour > L.hour + 0.6) || (D.found.find((f) => f && f.owner === n.id) && { words: D.found.find((f) => f && f.owner === n.id).words });
    if (!lostIt || n.chatWith || n.talkingTo || n.eventDest || n.anim.action) return;
    if (Math.random() < 0.25) { n.anim.play('scan', 1.8); if (g.lives) g.lives.bubble(n, '❓', 1.8); }
    const near = g.players.find((p) => p && p.loc === 'world' && dist(p.pos.x, p.pos.z, n.pos.x, n.pos.z) < 9);
    if (near && g.reactions && (this.askT[n.id] || -99) < this.t - 30) { this.askT[n.id] = this.t; g.reactions.say(n, pick([`Has anyone seen my ${lostIt.words}?`, `Now where did I put my ${lostIt.words}…`, `I had my ${lostIt.words} this morning!`]), 3); n.ch.face.expression = 'sad'; n.exprT = 1.5; }
  }
  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.game; if (!g.started) return; this.t += dt;
    for (const slot of [0, 1]) { const H = this.help[slot], p = g.players[slot]; if (!H) continue; H.t -= dt; if (H.t <= 0 || !p) { this.help[slot] = null; if (p && H.n.chore) H.n.chore.helper = null; if (p) this.finishLend(p, H.n); } }
    for (const n of g.npcs.list) if (n.escort) this.runEscort(n, dt);
    this.scanT -= dt; if (this.scanT > 0) return; this.scanT = 2;
    this.maybeDrop();
    for (const n of g.npcs.list) if (n.visible && n.lod === 0 && n.loc === 'world') this.looking(n);
  }
}
