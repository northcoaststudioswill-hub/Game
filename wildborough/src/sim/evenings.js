// Evenings: on fine nights when the band isn't playing, a few friends light a bonfire on the beach after supper and sit
// round it until late – telling stories, laughing, singing along, toasting marshmallows. Nobody tells you it's on;
// you might hear someone mention it in the afternoon, see the glow from the road, or just wander down at dusk.
// Walk up and you're welcomed into the circle. The people there are whoever is free and gets on with each other,
// so it's different every night, and they talk about the town, each other and you.
import { createProp } from '../gen/props.js';
import { part, capsule } from '../gen/geo.js';
import { M } from '../render/materials.js';
import { weekday } from './bandstand.js';
import { firstName } from '../core/names.js';
import { dist, rng } from '../core/util.js';

const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const START = 19.5, END = 22.6, FREE = new Set(['stroll', 'sit', 'eat']);
const STORIES = [
  ['📖', '😂'], ['👻', '😱'], ['🐟', '🤥'], ['🌊', '⛵'], ['⭐', '🌙'], ['🎶', '🎵'],
];
const LINES = [
  'And THEN the goat climbed onto the roof of the hall!', 'They say the old lighthouse keeper still waves on foggy nights.',
  'It was THIS big. No – bigger!', 'Remember the summer the fountain froze?', 'Look – a shooting star!',
  'Who brought the marshmallows? …Who ate the marshmallows?', 'Sing the one about the fisherman\'s boots!', 'Best spot in the valley, this.',
];

export class Evenings {
  constructor(game) {
    this.game = game; this.t = 0; this.scanT = 1; this.fire = null; this.ring = []; this.storyT = 6; this.welcomed = [false, false];
    game.interactions.add({ id: 'evening_fire', r: 3.2, prio: 0.7, noAnim: true,
      pos: () => (this.fire ? this.spot : null),
      label: (p) => (this.fire && this.ring.length ? '🔥 Sit with everyone by the fire' : null),
      act: (p) => this.join(p) });
  }
  get spot() { const b = this.game.world.places.beach; return b ? { x: b.x + 2, y: this.game.world.height(b.x + 2, b.z), z: b.z } : null; }
  /** A bonfire tonight? Fine weather, not a band night, and (most nights) someone's up for it. */
  tonight(day = this.game.state.day) {
    if (day % 5 === 0) return false; // Lantern Night: everyone's at the plaza
    const w = weekday(day); if (w === 4 || w === 6) return false;
    return rng(day * 389 + 11)() < 0.7;
  }
  on() { const g = this.game, h = g.state.hour; return this.tonight() && h >= START && h < END && !(g.weather && g.weather.now.rain > 0.25); }
  light() {
    const g = this.game, s = this.spot; if (!s) return;
    const o = createProp('campfire'); o.position.set(s.x, s.y, s.z); g.scene.add(o); this.fire = o;
    // a log for everyone
    for (let i = 0; i < 6; i++) { const q = this.seat(i), l = part(o, capsule(0.15, 0.55, 5, 12), M('wood', 'clay'), { p: [q.x - s.x - Math.sin(q.yaw) * 0.02, g.world.height(q.x, q.z) - s.y + 0.14, q.z - s.z - Math.cos(q.yaw) * 0.02], r: [0, q.yaw, Math.PI / 2] }); l.rotation.order = 'YXZ'; }
    this.flames = o.getObjectByName('flames'); this.welcomed = [false, false];
  }
  douse() {
    const g = this.game; if (this.fire && this.fire.parent) this.fire.parent.remove(this.fire); this.fire = null;
    for (const n of this.ring) this.leave(n); this.ring = [];
  }
  leave(n) { n.evening = null; if (this.game.lives) this.game.lives.release(n, 'evening'); }
  /** Seats round the fire, filled as people arrive. */
  seat(i) { const s = this.spot, a = i * (Math.PI * 2 / 7) + 0.4; return { x: s.x + Math.sin(a) * 2.6, z: s.z + Math.cos(a) * 2.6, yaw: a + Math.PI }; }
  invite() {
    const g = this.game, L = g.lives; if (!L || this.ring.length >= 6) return;
    const taken = new Set(this.ring.map((n) => n.evening.i));
    const cand = g.npcs.list.filter((n) => !n.evening && n.visible && n.loc === 'world' && !n.away && !n.companion && !n.eventDest && !n.talkingTo && !n.chatWith && !n.errand && !n.chore && n.entry && (FREE.has(n.entry[2]) || ((g.gatherings && g.gatherings.part(n)) || {}).role === 'fireside'));
    if (!cand.length) return;
    // friends of whoever's already there come first
    const B = g.bonds, score = (n) => (this.ring.length && B ? this.ring.reduce((s, o) => s + B.get(n.id, o.id), 0) / this.ring.length : 0) + Math.random() * 30;
    const n = cand.sort((a, b) => score(b) - score(a))[0];
    if (this.ring.length && B && this.ring.some((o) => B.rivals(n.id, o.id))) return;
    let i = 0; while (taken.has(i)) i++;
    const s = this.seat(i); n.evening = { i, s, arrived: false }; L.send(n, s.x, s.z, s.yaw, 'evening'); n.eventDest.sit = true; this.ring.push(n);
    if (!g.players.some((p) => p && p.loc === 'world' && (dist(p.pos.x, p.pos.z, n.pos.x, n.pos.z) < 35 || dist(p.pos.x, p.pos.z, s.x, s.z) < 35))) n.pos.set(s.x, g.world.height(s.x, s.z), s.z); // nobody saw them arrive: they've been there a while
  }
  join(p) {
    const g = this.game, here = this.ring.filter((n) => n.evening.arrived);
    if (!here.length) { g.toast(p, '🔥 The fire\'s lit – people will be along soon.'); return; }
    const host = pick(here); host.anim.play('wave', 1.2); host.ch.face.expression = 'happy'; host.exprT = 2;
    if (g.reactions) g.reactions.say(host, pick([`${p.name}! Shuffle up, everyone.`, 'Come and get warm!', 'Just in time for the good bit.', 'Grab a log – there\'s room.']), 3);
    if (!this.welcomed[p.slot]) {
      this.welcomed[p.slot] = true;
      for (const n of here) { g.npcs.befriend(n.id, p.slot, 0.15); if (g.lives) g.lives.lift(n.id, 0.04); }
      g.toast(p, `🔥 An evening by the fire with ${here.map((n) => firstName(n.def)).join(', ')}. Friendship +`);
      if (g.lives) for (const n of here) if (g.memory) g.memory.add(n.id, 'fire', [p.slot]); if (g.lives) for (const n of here) g.npcs.remember(n.id, `${p.name} joined us round the bonfire`);
    }
    p.yaw = Math.atan2(this.spot.x - p.pos.x, this.spot.z - p.pos.z);
  }
  update(dt) {
    const g = this.game; if (!g.started || !g.lives) return; this.t += dt;
    if (this.flames) { const k = 1 + Math.sin(this.t * 11) * 0.08 + Math.sin(this.t * 17) * 0.05; this.flames.scale.set(1, k, 1); this.flames.rotation.y += dt * 0.6; }
    // keep the ring together (another system may take someone away)
    for (const n of this.ring.slice()) {
      const E = n.evening;
      if (!n.eventDest || !n.eventDest.evening || !n.visible || n.away) { n.evening = null; this.ring.splice(this.ring.indexOf(n), 1); continue; }
      if (!E.arrived && dist(n.pos.x, n.pos.z, E.s.x, E.s.z) < 1.2) { E.arrived = true; const o = this.ring.find((x) => x !== n && x.evening && x.evening.arrived); if (o) { o.anim.play('wave', 1); n.anim.play('wave', 1); } }
    }
    this.scanT -= dt; if (this.scanT > 0) return; this.scanT = 1;
    const on = this.on();
    if (on && !this.fire) this.light();
    if (!on && this.fire) { this.douse(); return; }
    if (!on) return;
    if (this.ring.length < 6 && Math.random() < 0.6) this.invite();
    // stories, laughter and the odd sing-song (only worth animating with someone close enough to see)
    const here = this.ring.filter((n) => n.evening.arrived && n.lod === 0); if (here.length < 2) return;
    this.storyT -= 1; if (this.storyT > 0) return; this.storyT = 5 + Math.random() * 6;
    const near = g.players.find((p) => p && p.loc === 'world' && dist(p.pos.x, p.pos.z, this.spot.x, this.spot.z) < 9);
    if (Math.random() < 0.2) { // a sing-song
      for (const n of here) { if (g.lives) g.lives.bubble(n, pick(['🎶', '🎵']), 3); if (n.mood > 0.6 && Math.random() < 0.5) n.anim.play('dance', 2.5); else n.anim.play('nod', 2); }
      if (near) g.caption(near, '🎶 Everyone round the fire is singing.');
      return;
    }
    const teller = pick(here), em = pick(STORIES);
    teller.anim.play(pick(['gesture', 'gesture', 'hips', 'think']), 2.2); if (g.lives) g.lives.bubble(teller, em[0], 2.2);
    setTimeout(() => { for (const n of here) if (n !== teller && n.visible) { n.ch.face.expression = Math.random() < 0.6 ? 'laugh' : 'surprised'; n.exprT = 1.6; if (Math.random() < 0.3) n.anim.play('celebrate', 0.9); } }, 1600);
    if (near && g.reactions) {
      const news = g.lives && (g.lives.gossip(teller) || g.lives.news(teller)), line = news ? news[1]() : pick(LINES);
      g.reactions.say(teller, line.length > 70 ? line.slice(0, 67) + '…' : line, 3.2);
      if (g.state.settings.captions) g.caption(near, `🔥 ${firstName(teller.def)}: “${line}”`);
    }
  }
}
