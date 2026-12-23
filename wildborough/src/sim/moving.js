// Moving day: some mornings a resident has something big outside their door (a sofa, a piano, a wardrobe) that has
// to go round to a friend's house. It takes two to carry: grab an end each and walk it there together, keeping in
// step (too far apart and it slips). On your own, the resident takes the other end and leads the way.
import { createProp } from '../gen/props.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const first = (n) => n.def.name.replace(/^(Mayor|Doctor|Dr\.|Professor|Old|Captain|Granny|Auntie)\s+/, '').split(' ')[0];
const ITEMS = [
  { prop: 'sectional', name: 'sofa', s: 0.9 }, { prop: 'piano', name: 'piano', s: 1 }, { prop: 'wardrobeF', name: 'wardrobe', s: 0.9 },
  { prop: 'bookcase', name: 'bookcase', s: 0.95 }, { prop: 'dresser', name: 'dresser', s: 1 }, { prop: 'armchair', name: 'big armchair', s: 1.2 },
];
const ASK = ['My {item} is going to {to}\'s, but I can\'t lift it alone. Would you take an end?', 'Help! I promised {to} this {item} and it weighs a ton. Grab an end?', 'Any chance of a hand? This {item} needs to go round to {to}\'s place.'];
const THANKS = ['We did it! My back thanks you.', 'Perfect. {to} is going to love it.', 'You\'re both stars. I owe you a cup of tea.', 'There! Not a scratch on it.'];
const SLIP = ['Whoa, it slipped! Set down in one piece, luckily.', 'Thump. Down it goes. Pick up an end each and try again.'];
const STRETCH = 3.6;

export class Moving {
  constructor(game) { this.game = game; this.t = 0; this.obj = null; this.held = []; this.npcHold = null; this.waitT = 0; }
  get J() { const st = this.game.state; return st.moving || null; }
  /** Morning: maybe someone has a big thing to move today. */
  roll() {
    const g = this.game, st = g.state, B = g.world.buildings;
    if (st.moving && st.moving.day === st.day) return;
    this.clear(); st.moving = { day: st.day, none: true };
    if (Math.random() > 0.6) return;
    const homes = g.npcs.list.filter((n) => n.def.home && B[n.def.home] && B[n.def.home].door);
    for (let k = 0; k < 8; k++) {
      const n = pick(homes); if (!n) return;
      const friends = Object.keys(n.def.relations || {}).map((id) => g.npcs.list.find((m) => m.id === id)).filter((m) => m && m.def.home && m.def.home !== n.def.home && B[m.def.home]);
      const cands = (friends.length ? friends : homes.filter((m) => m !== n && m.def.home !== n.def.home)).filter((m) => { const a = B[n.def.home].door, b = B[m.def.home].door, d = Math.hypot(a.x - b.x, a.z - b.z); return d > 20 && d < 90; });
      if (!cands.length) continue;
      const to = pick(cands), A = B[n.def.home], D = B[to.def.home], it = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      const x = A.door.x + Math.sin(A.doorFace) * 2.6, z = A.door.z + Math.cos(A.doorFace) * 2.6;
      const tx = D.door.x + Math.sin(D.doorFace) * 2.6, tz = D.door.z + Math.cos(D.doorFace) * 2.6;
      st.moving = { day: st.day, npc: n.id, to: to.id, item: ITEMS.indexOf(it), x, z, yaw: A.doorFace, tx, tz, done: false, asked: false };
      this.show(); return;
    }
  }
  show() {
    const g = this.game, J = this.J; if (!J || J.none || this.obj) return;
    const it = ITEMS[J.item]; this.obj = createProp(it.prop, {}); this.obj.scale.setScalar(it.s); g.scene.add(this.obj); this.place();
    g.interactions.add({ id: 'moving', pos: () => (this.J && !this.J.done && !this.J.none && this.held.length < 2 ? { x: this.obj.position.x, y: this.obj.position.y, z: this.obj.position.z } : null), r: 2.2, prio: 0.7, noAnim: true,
      label: (p) => (p.carry || p.mode !== 'foot' || this.held.includes(p) ? null : this.held.length ? `🛋️ Take the other end with ${this.held[0].name}` : `🛋️ Lift one end of the ${it.name}`), act: (p) => this.lift(p) });
  }
  place() { const J = this.J, o = this.obj; if (!o || !J) return; o.position.set(J.x, this.game.world.height(J.x, J.z) + (this.held.length || this.npcHold ? 0.5 : 0), J.z); o.rotation.y = J.yaw; }
  clear() {
    const g = this.game; for (const p of this.held.slice()) this.release(p);
    if (this.npcHold) this.npcLetGo();
    const n = this.npc(); if (n && g.lives) g.lives.release(n, 'moving');
    if (this.obj && this.obj.parent) this.obj.parent.remove(this.obj); this.obj = null; g.interactions.remove('moving');
  }
  npc() { const J = this.J; return J && this.game.npcs.list.find((n) => n.id === J.npc); }
  to() { const J = this.J; return J && this.game.npcs.list.find((n) => n.id === J.to); }
  lift(p) {
    const g = this.game, J = this.J; if (!J || J.done || p.carry || this.held.length >= 2) return;
    p.carry = { prop: 'liftEnd', drop: (q) => this.setDown(q) }; this.held.push(p); p.anim.play('carry', Infinity);
    if (this.held.length === 2) { if (this.npcHold) this.npcLetGo(); g.toast(null, `🛋️ Lifted! Walk it round to ${first(this.to())}'s together. Keep in step.`); }
    else { const q = g.partnerOf(p); this.waitT = q && q.loc === p.loc && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 25 ? 6 : 0.1; if (this.waitT > 1) g.toast(null, `🛋️ ${p.name} has one end. ${q.name}, grab the other!`); }
  }
  release(p) { this.held = this.held.filter((q) => q !== p); if (p.carry && p.carry.prop === 'liftEnd') { p.carry = null; p.anim.stopAction('carry'); } }
  /** Someone let go (or a pair stretched too far): the thing goes down where it is. */
  setDown(p, slipped) {
    const g = this.game; this.slipT = 0; this.slipWarned = false; for (const q of this.held.slice()) this.release(q); if (this.npcHold) this.npcLetGo();
    this.place(); if (slipped) { g.audio.sfx('thud', this.obj.position); g.toast(null, '🛋️ ' + pick(SLIP)); } else if (p) g.toast(p, `🛋️ You set the ${ITEMS[this.J.item].name} down.`);
  }
  npcTake() {
    const g = this.game, n = this.npc(); if (!n || !n.visible || (n.loc || 'world') !== 'world' || n.talkingTo || n.away) return false;
    if (n.eventDest && !n.eventDest.moving) return false;
    if (Math.hypot(n.pos.x - this.J.x, n.pos.z - this.J.z) > 14) return false;
    this.npcHold = n; if (g.lives) { g.lives.release(n, 'moving'); g.lives.send(n, n.pos.x, n.pos.z, undefined, 'moving'); } n.boost = 2.2;
    if (g.reactions) g.reactions.say(n, `I'll take this end. This way, to ${first(this.to())}'s!`, 3.5);
    return true;
  }
  npcLetGo() { const n = this.npcHold; this.npcHold = null; if (!n) return; n.boost = 0; if (this.game.lives) this.game.lives.release(n, 'moving'); }
  /** Carrying is slow, and slower still when the ends pull apart. Hooked into the player's top speed. */
  // Two of you on one piece of furniture: when you drift apart, the piece pulls each end gently towards the other, so
  // one of you snagging a fence post or a lamp at a corner is tugged round it instead of the sofa crashing down at once.
  // Heading deliberately away from your partner isn't tugged: pulling apart on purpose still sets it down.
  tug(p, tx = 0, tz = 0) {
    if (this.held.length < 2 || !this.held.includes(p)) { if (this.held.length < 2) this.trails = null; return null; }
    // footprints: where each of you has just been, a step at a time
    const T = this.trails || (this.trails = new Map()), mine = T.get(p) || T.set(p, []).get(p), e = mine[mine.length - 1];
    if (!e || Math.hypot(e[0] - p.pos.x, e[1] - p.pos.z) > 0.35) { mine.push([p.pos.x, p.pos.z]); if (mine.length > 24) mine.shift(); }
    const o = this.held.find((q) => q !== p); const dx = o.pos.x - p.pos.x, dz = o.pos.z - p.pos.z, d = Math.hypot(dx, dz);
    if (d < 2.4) return null; const sp = Math.hypot(tx, tz), J = this.J, away = -(tx * dx + tz * dz) / d, pull = Math.min(2.6, (d - 2.4) * 2.2); this.off = this.off || new Map(); this.off.set(p, sp > 0.5 ? away / sp : 0);
    // at arm's length you can't outrun it: whoever's nearer the door leads, the other is drawn along after them. (Both hauling dead away from each other: nobody goes anywhere, and in the end it drops.)
    const apart = (this.off.get(p) || 0) > 0.9 && (this.off.get(o) || 0) > 0.9, leads = Math.hypot(p.pos.x - J.tx, p.pos.z - J.tz) < Math.hypot(o.pos.x - J.tx, o.pos.z - J.tz); let drawn = sp < 0.3;
    if (sp > 0.5 && away / sp > 0.3) { if (d < STRETCH - 0.7) return null; const k = Math.min(1, (d - STRETCH + 0.7) / 0.5) * away; if (apart) return [dx / d * k * 0.9, dz / d * k * 0.9]; if (leads) return [dx / d * k * 0.75, dz / d * k * 0.75]; drawn = true; }
    else if (!leads && d > STRETCH - 0.6) drawn = true;
    // just holding on: head for your partner, or if a wall is in the way, for their latest footprint you can walk straight to, so
    // you go round the corner they went round (you used to be dragged at the wall and stop dead)
    const f = T.get(o);
    if (drawn && f && f.length > 1 && !this.canWalk(p, o.pos.x, o.pos.z)) {
      let at = 0, m = 1e9; f.forEach((q, k) => { const a = Math.hypot(q[0] - p.pos.x, q[1] - p.pos.z); if (a < m) { m = a; at = k; } }); // how far along their steps you are: never go back
      let q = f[Math.min(f.length - 1, m < 0.5 ? at + 1 : at)]; for (let k = f.length - 1; k > at; k -= 2) if (this.canWalk(p, f[k][0], f[k][1])) { q = f[k]; break; }
      const x = q[0] - p.pos.x, z = q[1] - p.pos.z, L = Math.hypot(x, z); if (L > 0.15) return [x / L * pull - tx, z / L * pull - tz];
    }
    return drawn ? [dx / d * pull - tx, dz / d * pull - tz] : [dx / d * pull, dz / d * pull];
  }
  /** Can you walk straight from where you stand to (x, z)? */
  canWalk(p, x, z) {
    const col = this.game.world.col, dx = x - p.pos.x, dz = z - p.pos.z, n = Math.ceil(Math.hypot(dx, dz) / 0.4), q = this._q || (this._q = { x: 0, z: 0 });
    for (let i = 1; i < n; i++) { q.x = p.pos.x + dx * i / n; q.z = p.pos.z + dz * i / n; if (col.resolve(q, 0.3, Math.max(this.game.world.height(q.x, q.z), p.pos.y - 0.4), 1.7, 'world')) return false; }
    return true;
  }
  pace(p) {
    if (!this.held.includes(p)) return 1;
    const other = this.held.find((q) => q !== p) || this.npcHold; if (!other) return 0.4;
    const d = Math.hypot(other.pos.x - p.pos.x, other.pos.z - p.pos.z);
    return d > 3 ? 0.35 : 0.7;
  }
  deliver() {
    const g = this.game, J = this.J, n = this.npc(), to = this.to(), who = this.held.slice(), two = who.length > 1, it = ITEMS[J.item];
    for (const q of who) this.release(q); if (this.npcHold) this.npcLetGo();
    J.done = true; J.x = J.tx; J.z = J.tz; this.place(); if (n && g.lives) g.lives.release(n, 'moving');
    g.addFunds(two ? 90 : 60); g.audio.sfx('goal', this.obj.position);
    for (const q of who) { if (n) g.npcs.befriend(n.id, q.slot, 0.5); if (to) g.npcs.befriend(to.id, q.slot, 0.2); q.rec.journal.unshift({ day: g.state.day, text: `Carried ${n ? first(n) : 'a neighbour'}'s ${it.name} round to ${to ? first(to) : 'a friend'}'s.` }); q.anim.play('celebrate', 1.2); }
    if (n) { n.anim.play('celebrate', 1.4); if (g.reactions) g.reactions.say(n, pick(THANKS).replace('{to}', to ? first(to) : 'they'), 4); if (g.memory) g.memory.add(n.id, 'carry', who.map((q) => q.slot), { what: it.name }); g.npcs.remember(n.id, `${who.map((q) => q.name).join(' and ')} carried my ${it.name} to ${to ? first(to) : 'my friend'}'s`); }
    if (to && g.reactions && to.visible && Math.hypot(to.pos.x - J.tx, to.pos.z - J.tz) < 20) setTimeout(() => g.reactions.say(to, `For me? Oh, a ${it.name}! Thank you!`, 3.5), 1600);
    g.toast(null, `🛋️ Delivered! +◈${two ? 90 : 60}${two ? ' · teamwork' : ''}`);
    if (two && g.together) g.together.grow(50);
    if (g.chronicle) g.chronicle.note('🛋️', `${who.map((q) => q.name).join(' and ')} helped carry a ${it.name} across town.`, true);
  }
  update(dt) {
    const g = this.game; if (!g.started) return;
    const st = g.state, J = this.J;
    if ((!J || J.day !== st.day) && st.hour >= 8) { this.roll(); return; }
    if (!J || J.none) return;
    if (!this.obj) this.show();
    if (J.done) return;
    if (st.hour >= 18 && !this.held.length) { J.done = true; J.none = true; this.clear(); return; } // packed off by evening
    const n = this.npc();
    // the owner waits by it, and asks when you come near
    if (n && !this.npcHold && g.lives) {
      const wx = J.x + Math.cos(J.yaw) * 1.8, wz = J.z - Math.sin(J.yaw) * 1.8;
      if (n.eventDest && n.eventDest.moving) { if (this.held.length > 1) { n.eventDest.x = wx; n.eventDest.z = wz; n.eventDest.faceYaw = Math.atan2(J.x - wx, J.z - wz); n.boost = 1.6; } } // walks alongside while you two carry
      else if (g.lives.free(n) && Math.hypot(n.pos.x - wx, n.pos.z - wz) > 2) g.lives.send(n, wx, wz, J.yaw, 'moving');
    }
    if (!J.asked && n) { const p = g.players.find((q) => q && q.loc === 'world' && Math.hypot(q.pos.x - J.x, q.pos.z - J.z) < 9); if (p) { J.asked = true; const it = ITEMS[J.item]; if (g.reactions) g.reactions.say(n, pick(ASK).replace('{item}', it.name).replace('{to}', first(this.to())), 5); if (g.lives) g.lives.bubble(n, '🛋️', 4); } }
    // carried ends drop if someone wanders off or changes mode
    for (const p of this.held.slice()) if (!p.carry || p.carry.prop !== 'liftEnd' || p.mode !== 'foot' || p.loc !== 'world') { this.setDown(p); return; }
    if (this.held.length === 1 && !this.npcHold) { this.waitT -= dt; if (this.waitT <= 0 && !this.npcTake()) this.waitT = 2; }
    const A = this.held[0], Bq = this.held[1] || this.npcHold;
    if (!A || !Bq) { if (A) { this.obj.position.y = g.world.height(J.x, J.z) + 0.15; } return; }
    // the resident leads the way, a couple of steps ahead of you towards the friend's door
    if (this.npcHold) {
      const n2 = this.npcHold, dx = J.tx - A.pos.x, dz = J.tz - A.pos.z, L = Math.hypot(dx, dz) || 1;
      if (n2.eventDest && n2.eventDest.moving) { n2.eventDest.x = A.pos.x + dx / L * 2.3; n2.eventDest.z = A.pos.z + dz / L * 2.3; n2.eventDest.faceYaw = Math.atan2(dx, dz); }
      else if (!n2.eventDest && g.lives) g.lives.send(n2, A.pos.x + dx / L * 2.3, A.pos.z + dz / L * 2.3, Math.atan2(dx, dz), 'moving');
      else { this.setDown(null, true); return; }
      if (n2.lod === 0) n2.anim.keep('carry', 0.3);
    }
    const ex = Bq.pos.x - A.pos.x, ez = Bq.pos.z - A.pos.z, d = Math.hypot(ex, ez);
    // past the stretch it starts to slip: a second to close up again (with a warning) before it falls
    if (d > STRETCH + (this.npcHold ? 2.5 : 0)) {
      this.slipT = (this.slipT || 0) + dt;
      if (!this.slipWarned && !this.npcHold) { this.slipWarned = true; g.toast(null, '🛋️ It\'s slipping! Close up!'); for (const q of this.held) g.input && g.input.rumble && g.input.rumble(q.source, 0.2, 80); }
      if (this.slipT > (this.npcHold ? 1.1 : 3)) { this.slipT = 0; this.slipWarned = false; this.setDown(null, true); return; }
    } else { this.slipT = 0; if (d < STRETCH - 0.8) this.slipWarned = false; }
    // both of you hauling dead away from each other, and keeping it up: that's how you put it down in a temper
    const O = this.off, both = this.held.length === 2 && O && d > STRETCH - 1 && this.held.every((q) => (O.get(q) || 0) > 0.9); this.apartT = both ? (this.apartT || 0) + dt : 0; if (this.apartT > 2.5) { this.apartT = 0; this.setDown(null, true); return; }
    J.x = (A.pos.x + Bq.pos.x) / 2; J.z = (A.pos.z + Bq.pos.z) / 2; if (d > 0.3) J.yaw = Math.atan2(ex, ez) + Math.PI / 2;
    this.place();
    if (Math.hypot(J.x - J.tx, J.z - J.tz) < 3) this.deliver();
  }
  rows() {
    const J = this.J; if (!J || J.none || J.done || J.day !== this.game.state.day) return [];
    const n = this.npc(), to = this.to(); if (!n || !to) return [];
    return [{ label: `🛋️ ${first(n)} needs a ${ITEMS[J.item].name} carried to ${first(to)}'s`, sub: 'It\'s outside their front door. Take an end each; on your own, they\'ll take the other end.' }];
  }
}
