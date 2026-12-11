// Drop-in visits: friends pop round. While you're pottering about inside one of your homes in the daytime, a resident
// you're friendly with may ring the bell (at most once a day). They come in, look round – stopping at your furniture
// to say what they think – then make themselves comfortable on a seat. Talk to them for a cuppa and a natter, show
// off your favourite piece, or see them out. They leave better friends, remember the visit, and sometimes bring
// a little something.
import * as THREE from 'three';
import { createCharacter } from '../gen/character.js';
import { Animator } from '../anim/animator.js';
import { FURNITURE, SEATS } from './homedecor.js';
import { ITEMS } from '../data/items.js';
import { NPCS } from '../data/npcs.js';
import { makeBubble, setBubble } from './bubbles.js';
import { clamp, dampAngle } from '../core/util.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const HELLO = ['Only me! I was passing and thought I\'d pop in.', 'Hello! Is the kettle on?', 'Knock knock! I brought gossip.', 'I hope I\'m not interrupting – I wanted to see the place!'];
const LIKE = ['Ooh, I love the {f}.', 'Where did you find this {f}?', 'This {f} is gorgeous.', 'Now that\'s a proper {f}.', 'I\'ve wanted a {f} like this for ages.', 'The {f} really suits the room.'];
const ROOM = [[3, ['It\'s cosy! A bit bare, mind – you need somewhere to put your feet up.', 'Lovely bones, this place. It just wants a few more things in it.']],
  [6, ['What a comfortable home. I could stay all afternoon.', 'You\'ve made it feel lived-in already.']],
  [99, ['Honestly, this is the nicest house in Wildborough.', 'I\'m taking notes. My place looks like a shed next to this.']]];
const BYE = ['Thanks for having me!', 'I\'d better get on – this was lovely.', 'Same time next week?', 'Right, I\'ve kept you long enough!'];
const GIFTS = ['pastry', 'tea', 'honey', 'berries', 'wildflower', 'chestnut', 'strawbell', 'decor_plant', 'seashell'];
const _w = new THREE.Vector3();

export class DropIns {
  constructor(game) {
    this.game = game; this.v = null; this.indoorT = 0; this.cd = 0;
    game.interactions.add({ id: 'dropin', get loc() { return game.dropIns.v ? game.dropIns.v.loc : '-'; },
      pos: () => { const V = this.v; return V && V.shown && V.state !== 'leave' ? { x: V.o.x + V.pos.x, y: 0, z: V.o.z + V.pos.z } : null; }, r: 2.2, prio: 1.15,
      label: () => (this.v ? `Talk to ${this.v.P.first} (visiting)` : null), act: (p) => this.menu(p) });
  }
  get data() { const st = this.game.state; return st.dropins || (st.dropins = { last: -1, count: 0 }); }
  perDay() { const g = this.game; return (g.skills && g.skills.any('socialite')) || (g.standing && g.standing.level() >= 4) ? 2 : 1; }
  /** A friend free to call round: a resident (not a traveller) at friend level 2+, out and about, not busy. */
  caller(p) {
    const g = this.game, F = g.friends, out = [];
    for (const d of NPCS) {
      const n = g.npcs.byId[d.id]; if (!n || n.away || n.companion || n.eventDest || n.talkingTo || n.chatWith) continue;
      const f = F.f(d.id, p.slot); if (f >= 2 && !(g.npcs.rec(d.id).employer)) out.push([d.id, f]);
    }
    if (!out.length) return null;
    out.sort((a, b) => b[1] - a[1]); return pick(out.slice(0, 4))[0];
  }
  update(dt) {
    const g = this.game, h = g.state.hour;
    if (this.v) { this.step(dt); return; }
    const p = g.players.find((q) => q && g.houses && g.houses.decorAt(q.loc) && g.houses.owns(q.loc) && !q.menuOpen && !q.dialog && !q.build);
    this.indoorT = p ? this.indoorT + dt : 0; this.cd -= dt;
    if (!p || this.cd > 0 || this.indoorT < 35 || h < 10 || h > 19.5 || (this.data.last === g.state.day && (this.data.n || 1) >= this.perDay()) || (g.parties && g.parties.party)) return;
    if (Math.random() > dt * 0.012) return; // ~ once every minute and a half of pottering, at most once a day
    const id = this.caller(p); this.cd = 30; if (!id) return;
    this.start(p, id);
  }
  start(p, id) {
    const g = this.game, dec = g.houses.decorAt(p.loc), D = dec.D, P = g.friends.person(id), n = g.npcs.byId[id];
    this.data.n = this.data.last === g.state.day ? (this.data.n || 1) + 1 : 1; this.data.last = g.state.day; this.data.count++;
    const ch = createCharacter({ ...P.look, name: P.name }); dec.root.add(ch.root); ch.root.visible = false;
    const V = this.v = { id, P, n, p, loc: p.loc, dec, D, o: dec.home.origin.clone(), ch, anim: new Animator(ch), pos: new THREE.Vector3(0, 0, D.d / 2 - 0.5), yaw: Math.PI, speed: 0,
      state: 'wait', t: 2.2, shown: false, tour: [], seat: null, sitting: false, chatted: false, tea: false, shown_off: false, life: 150, bubble: makeBubble(0.7), stuck: 0 };
    V.bubble.position.set(0, 2.4, 0); ch.root.add(V.bubble);
    n.away = true;
    // three pieces to admire, nearest the door first
    const items = [...dec.items.values()].map((it) => it.rec).filter((r) => FURNITURE[r.t]);
    V.tour = items.sort(() => Math.random() - 0.5).slice(0, 3).sort((a, b) => b.z - a.z);
    g.audio.sfx('ring'); setTimeout(() => g.audio.sfx('ring'), 380);
    for (const q of g.players) if (q && q.loc === p.loc) g.toast(q, `🔔 Ding-dong! ${P.first} has popped round to say hello.`, 'big');
  }
  /** Walk in room-local coordinates; true when there. */
  walk(V, tx, tz, dt, spd = 1.35) {
    const dx = tx - V.pos.x, dz = tz - V.pos.z, d = Math.hypot(dx, dz); if (d < 0.35) { V.speed = 0; return true; }
    V.yaw = dampAngle(V.yaw, Math.atan2(dx, dz), 7, dt); V.speed += (spd - V.speed) * Math.min(1, dt * 4);
    const ox = V.pos.x, oz = V.pos.z; V.pos.x += Math.sin(V.yaw) * V.speed * dt; V.pos.z += Math.cos(V.yaw) * V.speed * dt;
    _w.set(V.o.x + V.pos.x, 0, V.o.z + V.pos.z); this.game.world.col.resolve(_w, 0.3, 0, 1.7, V.loc); V.pos.x = _w.x - V.o.x; V.pos.z = _w.z - V.o.z;
    V.pos.x = clamp(V.pos.x, -V.D.w / 2 + 0.5, V.D.w / 2 - 0.5); V.pos.z = clamp(V.pos.z, -V.D.d / 2 + 0.5, V.D.d / 2 - 0.4);
    for (const p of this.game.players) if (p && p.loc === V.loc) { const ex = V.o.x + V.pos.x - p.pos.x, ez = V.o.z + V.pos.z - p.pos.z, ed = Math.hypot(ex, ez); if (ed < 0.7 && ed > 0.01) { V.pos.x += ex / ed * (0.7 - ed); V.pos.z += ez / ed * (0.7 - ed); } }
    V.stuck = Math.hypot(V.pos.x - ox, V.pos.z - oz) < V.speed * dt * 0.3 ? V.stuck + dt : Math.max(0, V.stuck - dt);
    return V.stuck > 2.2; // boxed in: count it as arrived
  }
  host(V) { const g = this.game; return g.players.filter((q) => q && q.loc === V.loc); }
  say(V, text) { for (const q of this.host(V)) this.game.toast(q, `${V.P.first}: “${text}”`); }
  freeSeat(V) {
    for (const it of V.dec.items.values()) { const r = it.rec, f = SEATS[r.t]; if (f === undefined) continue; if (this.game.players.some((q) => q && q.loc === V.loc && Math.hypot(q.pos.x - (V.o.x + r.x), q.pos.z - (V.o.z + r.z)) < 0.8)) continue;
      return { x: r.x + Math.sin(r.rot) * f, z: r.z + Math.cos(r.rot) * f, rot: r.rot, front: { x: r.x + Math.sin(r.rot) * (f + 0.8), z: r.z + Math.cos(r.rot) * (f + 0.8) } }; }
    return null;
  }
  step(dt) {
    const g = this.game, V = this.v, here = this.host(V);
    if (!here.length && V.state !== 'leave') { this.end(true); return; } // everybody went out: they let themselves out
    V.life -= dt; V.t -= dt;
    let moving = false, talking = false, emoji = null;
    const hp = here[0], hx = hp.pos.x - V.o.x, hz = hp.pos.z - V.o.z;
    if (V.state === 'wait') { if (V.t <= 0) { V.state = 'enter'; V.shown = true; V.ch.root.visible = true; g.audio.sfx('door'); } }
    else if (V.state === 'enter') { moving = true; if (this.walk(V, 0, V.D.d / 2 - 2.2, dt)) { V.state = 'hello'; V.t = 2.4; V.anim.play('wave', 1.6); V.ch.face.expression = 'happy'; this.say(V, pick(HELLO)); } }
    else if (V.state === 'hello') { V.yaw = dampAngle(V.yaw, Math.atan2(hx - V.pos.x, hz - V.pos.z), 6, dt); emoji = '👋'; if (V.t <= 0) V.state = 'tour'; }
    else if (V.state === 'tour') {
      const r = V.tour[0];
      if (!r) { const rr = g.houses.rate(V.loc).score; this.say(V, pick(ROOM.find(([k]) => rr < k)[1])); V.state = 'settle'; }
      else {
        const off = 0.75 + (FURNITURE[r.t].r || 0.5), tx = r.x + Math.sin(r.rot) * off, tz = r.z + Math.cos(r.rot) * off;
        if (V.t > 0) { V.yaw = dampAngle(V.yaw, Math.atan2(r.x - V.pos.x, r.z - V.pos.z), 6, dt); emoji = V.t > 1.6 ? '😍' : null; if (V.t < 0.3) V.tour.shift(); }
        else { moving = true; if (this.walk(V, tx, tz, dt)) { V.t = 3.2; V.anim.play(Math.random() < 0.5 ? 'think' : 'watch', 2.4); V.ch.face.expression = 'happy'; if (Math.random() < 0.75) this.say(V, pick(LIKE).replace('{f}', FURNITURE[r.t].name.toLowerCase())); } }
      }
    }
    else if (V.state === 'settle') {
      const s = V.seat || (V.seat = this.freeSeat(V) || { none: true });
      if (s.none) { V.state = 'stand'; }
      else { moving = true; if (this.walk(V, s.front.x, s.front.z, dt)) { V.sitting = true; V.pos.set(s.x, 0, s.z); V.yaw = s.rot; V.state = 'sit'; } }
    }
    else if (V.state === 'sit' || V.state === 'stand') {
      if (V.state === 'stand') V.yaw = dampAngle(V.yaw, Math.atan2(hx - V.pos.x, hz - V.pos.z), 4, dt);
      talking = Math.hypot(hx - V.pos.x, hz - V.pos.z) < 3;
      if (Math.random() < dt * 0.08 && !V.anim.action) V.anim.play(pick(['nod', 'gesture', 'stretch']), 1.2);
      emoji = V.tea ? null : '🫖';
      if (V.life <= 0) this.leave();
    }
    else if (V.state === 'leave') {
      if (V.sitting) { V.sitting = false; V.pos.x += Math.sin(V.yaw) * 0.7; V.pos.z += Math.cos(V.yaw) * 0.7; }
      moving = true; if (this.walk(V, 0, V.D.d / 2 - 0.45, dt) || V.t < -12) { this.end(); return; }
    }
    setBubble(V.bubble, emoji, 'good');
    V.anim.update(dt, { state: V.sitting ? 'bench' : 'loco', speed: moving ? V.speed : 0, grounded: true, talking, seatY: 0.44 });
    V.ch.root.position.copy(V.pos); V.ch.root.rotation.y = V.yaw;
  }
  menu(p) {
    const g = this.game, V = this.v; if (!V) return; const name = V.P.first;
    const opts = [];
    opts.push({ label: '💬 Have a natter', disabled: V.chatted, hint: V.chatted ? 'You\'ve caught up.' : '', fn: () => { V.chatted = true; V.life += 25; p.anim.play('gesture', 1); V.anim.play('gesture', 1.4); V.ch.face.expression = 'laugh'; const mem = g.npcs.rec(V.id).memories || []; const m = mem.length ? mem[0] : null; g.toast(p, `${name}: “${m && m.text ? `You'll never guess – ${m.text.charAt(0).toLowerCase() + m.text.slice(1)}.` : pick(['The bakery\'s trying a new bun. Controversial.', 'Did you see the boats come in this morning?', 'I\'ve started knitting. Badly.'])}”`); g.friends.gain(V.id, p.slot, 0.15); g.dialogue.close(p); } });
    opts.push({ label: '🫖 Put the kettle on', disabled: V.tea, fn: () => { V.tea = true; V.life += 20; p.anim.play('interact', 1); g.audio.sfx('pickup', p.pos); V.ch.face.expression = 'happy'; g.toast(p, `☕ You make ${name} a cup of tea. “Perfect – milk, no sugar.”`); g.friends.gain(V.id, p.slot, 0.15); g.dialogue.close(p); } });
    const best = [...V.dec.items.values()].map((it) => it.rec).filter((r) => FURNITURE[r.t] && (FURNITURE[r.t].cost || 0) > 0).sort((a, b) => (FURNITURE[b.t].cost || 0) - (FURNITURE[a.t].cost || 0))[0];
    if (best) opts.push({ label: `✨ Show off your ${FURNITURE[best.t].name}`, disabled: V.shown_off, fn: () => { V.shown_off = true; p.anim.play('gesture', 1.2); V.anim.play('celebrate', 1.2); V.ch.face.expression = 'surprised'; g.toast(p, `${name}: “${pick(['No! That must have cost a fortune.', 'I\'m jealous. Properly jealous.', 'You have such good taste.'])}”`); g.friends.gain(V.id, p.slot, 0.1); g.dialogue.close(p); } });
    opts.push({ label: '👋 See them out', fn: () => { g.dialogue.close(p); this.leave(); } });
    opts.push({ label: 'Carry on', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: V.P.name, sub: 'Popped round for a visit', sel: 0, options: opts, text: `${name} is ${V.sitting ? 'making themselves comfortable' : 'having a look round'}.` };
  }
  leave() {
    const V = this.v; if (!V || V.state === 'leave') return;
    V.state = 'leave'; V.t = 0; V.anim.play('wave', 1.4); V.ch.face.expression = 'happy'; this.say(V, pick(BYE));
  }
  end(quiet) {
    const g = this.game, V = this.v; if (!V) return; this.v = null;
    V.ch.root.parent && V.ch.root.parent.remove(V.ch.root);
    V.n.away = false; g.npcs.resume(V.n, null);
    const p = V.p;
    g.friends.gain(V.id, p.slot, 0.2);
    g.bus.emit('dropIn', { p, id: V.id, tea: V.tea });
    g.npcs.remember(V.id, `I popped round to see ${p.name}'s place – ${V.tea ? 'they made me a lovely cup of tea' : 'what a nice home'}`, { own: true, w: 2 });
    if (!quiet) {
      g.audio.sfx('door');
      if (Math.random() < 0.4) { const k = pick(GIFTS.filter((x) => ITEMS[x])); if (k) { p.give(k, 1); g.toast(p, `🎁 ${V.P.first} left you a little something: ${ITEMS[k].name}.`); } }
    }
  }
}
