// Together: the little things that make Wildborough a game for two.
//  • Time spent near each other grows your partnership, from "New partners" to "Kindred spirits". Each step adds a
//    small, gentle perk: a quicker stroll side by side, residents who greet you as a pair, hearts that come back
//    while you keep each other company.
//  • Places for two: eight weathered benches tucked away around the valley, each looking out over a view. Find one,
//    both sit down, and the moment plays out (sunrise, a lazy afternoon, sunset, stars, a rainy hush). The journal keeps
//    the places you've shared and drops a hint for the next one. Playing alone, you can still sit and take it in.
//  • Hop to your partner from the map when you've wandered far apart, and travel by waypost together.
//  • A hug, from the emote menu.
import * as THREE from 'three';
import { createProp } from '../gen/props.js';
import { M } from '../render/materials.js';
import { firstName } from '../core/names.js';
import { propBaseY } from '../world/world.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const LEVELS = [
  [0, 'New partners', ''],
  [300, 'Good company', 'Walking side by side, you both stroll a little quicker.'],
  [900, 'Close pals', 'Residents greet you as a pair, and like seeing you together.'],
  [2100, 'Inseparable', 'Keeping each other company slowly brings hearts back.'],
  [4200, 'Kindred spirits', 'A brisker stroll together, and hearts come back faster.'],
];
// x, z are where to start looking: the bench settles on dry, open ground nearby and turns to face the widest view
export const SPOTS = {
  lighthouse: { name: 'Lighthouse Point', x: 74, z: 128, hint: 'Out past the harbour, where the light turns at night.' },
  dunes: { name: 'Sunset Dunes', x: -34, z: 116, hint: 'On the sand west of the beach, where the day goes down.' },
  knoll: { name: 'Poppy Knoll', x: -132, z: 40, hint: 'A rise in the western meadow, red with flowers in summer.' },
  overlook: { name: 'Ruins Overlook', x: -60, z: -98, hint: 'Halfway up the mountain road, looking north to the old stones.' },
  cloudtop: { name: 'Cloudtop Meadow', x: -168, z: -106, hint: 'The high meadow, as close to the clouds as the valley gets.' },
  ledge: { name: 'Gull Ledge', x: -48, z: -134, hint: 'Up on the north cliffs, where the gulls nest.' },
  glade: { name: 'Mossy Glade', x: 146, z: -46, hint: 'Deep in the east forest, in a quiet clearing.' },
  tidepools: { name: 'Tidepool Rocks', x: -72, z: 130, hint: 'Down the south-west coast, among the rock pools.' },
};
const MOMENT = {
  dawn: ['The sky goes from grey to pink to gold, and the whole valley wakes up below you.', 'Mist lifts off the grass as the sun comes up. Somewhere a rooster gets going.'],
  day: ['Clouds drift over, slow as anything. Neither of you is in a hurry.', 'You watch the town go about its day from up here. It looks like a toy village.', 'A breeze, the smell of the sea, and nowhere to be.'],
  dusk: ['The sun sinks, the water turns to copper, and the first lamps come on in town.', 'Sunset. The sky does that thing where every colour shows up at once.'],
  night: ['Stars, more than you can count. One of them shoots across and you both point at once.', 'The valley is dark and quiet. Windows glow far below, and the sea whispers.'],
  rain: ['Rain patters on the bench and the leaves. It\'s oddly lovely, sitting out in it.', 'Soft rain, grey hills, a cosy kind of wet. You stay a while anyway.'],
};
const PAIR = ['Hello, you two!', 'There\'s the pair of you!', 'Ah, my two favourite visitors.', 'Always together, you two!', 'Look who it is – both of you!'];
/** A hello for the two of you that fits the hour (no 'morning' at midnight). */
export function pairLine(h, a, b) {
  const tod = h < 5 || h >= 22 ? null : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
  const L = [...PAIR, tod ? `${tod}, both of you!` : 'Out late, you two?'];
  if (a && b) L.push(`${tod || 'Hello'}, ${a.name} and ${b.name}!`);
  return pick(L);
}

export class Together {
  constructor(game) {
    this.game = game; this.t = 0; this.scanT = 0.5; this.greetCd = 8; this.timers = []; this.seated = {};
    this.benches = {};
    for (const [id, s] of Object.entries(SPOTS)) this.placeBench(id, s);
    // knocked flat: the toast says your partner can help you up, so they can. Walk over and press Interact.
    for (const slot of [0, 1]) game.interactions.add({ id: 'helpup' + slot, prio: 5, r: 2.2,
      pos: () => { const o = game.players[slot]; return o && o.mode === 'ko' && !o.helped ? o.pos : null; },
      label: (p) => { const o = game.players[slot]; return p.slot === slot || !o || p.loc !== o.loc || p.mode !== 'foot' ? null : `🤝 Help ${o.name} up`; },
      act: (p) => { const o = game.players[slot]; if (!o || o.mode !== 'ko' || o.helped) return;
        o.helped = p; o.koT = Math.min(o.koT, 0.9); p.vel.set(0, 0, 0); p.yaw = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); p.anim.play('interact', 1.0); game.audio.sfx('chime', o.pos); } });
  }
  get D() {
    const st = this.game.state;
    const d = st.together || (st.together = { t: 0, lv: 0, spots: {}, greet: { day: -1, ids: [] }, healT: 0 });
    if (!d.spots) d.spots = {}; if (!d.greet) d.greet = { day: -1, ids: [] };
    return d;
  }
  // ------------------------------------------------------------ partnership
  level() { const t = this.D.t; let lv = 0; LEVELS.forEach(([need], i) => { if (t >= need) lv = i; }); return lv; }
  levelName(lv = this.level()) { return LEVELS[lv][1]; }
  /** Both players here, on foot, in the same place, within r metres. */
  close(r = 10) {
    const ps = this.game.players.filter(Boolean); if (ps.length < 2) return null;
    const [a, b] = ps; if (a.loc !== b.loc) return null;
    return Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < r ? [a, b] : null;
  }
  grow(secs) {
    const D = this.D, before = this.level(); D.t += secs; const lv = this.level();
    if (lv > before) {
      D.lv = lv; const g = this.game;
      g.banner(null, `💞 ${LEVELS[lv][1]}`, LEVELS[lv][2]); g.audio.sfx('goal');
      for (const q of g.players) if (q) q.rec.journal.unshift({ day: g.state.day, text: `We're ${LEVELS[lv][1].toLowerCase()} now.` });
    }
  }
  /** Speed multiplier for a player: strolling side by side with your partner. Read by the player each frame. */
  pace(p) {
    const lv = this.level(); if (lv < 1 || p.mode !== 'foot' || p.carry) return 1;
    const q = this.game.partnerOf(p); if (!q || q.loc !== p.loc || q.mode !== 'foot' || q.speed < 1) return 1;
    if (Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) > 4.5) return 1;
    return lv >= 4 ? 1.15 : lv >= 3 ? 1.12 : 1.08;
  }
  // ------------------------------------------------------------ places for two
  /** Find dry, open ground near the nominal spot and the direction with the widest view (the lowest land around). */
  placeBench(id, s) {
    const g = this.game, H = g.world.height, col = g.world.col;
    let best = null;
    for (let r = 0; r <= 14 && !best; r += 2) for (let k = 0; k < (r ? 12 : 1) && !best; k++) {
      const a = k / 12 * Math.PI * 2, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r, y = H(x, z);
      if (y < 0.5) continue;
      const slope = Math.max(Math.abs(H(x + 1.2, z) - H(x - 1.2, z)), Math.abs(H(x, z + 1.2) - H(x, z - 1.2)));
      if (slope > 0.7) continue;
      if (col.near(x, z, 2.2, 'world').some((c) => !c.cover)) continue;
      best = { x, z, y };
    }
    if (!best) best = { x: s.x, z: s.z, y: H(s.x, s.z) };
    let rot = 0, low = Infinity;
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; let h = 0; for (const d of [14, 26, 40]) h += H(best.x + Math.sin(a) * d, best.z + Math.cos(a) * d); if (h < low) { low = h; rot = a; } }
    best.y = propBaseY(H, 'bench', best.x, best.z, rot) + 0.02; // sits on its lowest leg, like every other bench
    const o = createProp('bench', { color: 'sage' }); o.position.set(best.x, best.y - 0.03, best.z); o.rotation.y = rot; g.scene.add(o);
    // a little carved heart on a post beside it, so you know it's one of the special ones
    const post = new THREE.Group(), wood = M('wood', 'clay');
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 6), wood); pole.position.y = 0.55; post.add(pole);
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), M('enamel', 'blush'));
    heart.scale.set(1.2, 1, 0.5); heart.position.y = 1.15; post.add(heart);
    const ox = Math.cos(rot) * 1.25, oz = -Math.sin(rot) * 1.25; post.position.set(best.x + ox, H(best.x + ox, best.z + oz) - 0.02, best.z + oz); g.scene.add(post);
    const c = col.add({ type: 'box', x: best.x, z: best.z, hx: 0.95, hz: 0.35, rot, y0: best.y - 1, y1: best.y + 0.55, loc: 'world' });
    const seats = [-1, 1].map((sd) => ({ x: best.x + Math.cos(rot) * 0.45 * sd, z: best.z - Math.sin(rot) * 0.45 * sd, rot, y: best.y + 0.02, out: 0.9, spot: id }));
    this.benches[id] = { x: best.x, z: best.z, y: best.y, rot, o, post, heart, c, seats };
    g.interactions.add({ id: 'tg_' + id, pos: { x: best.x, y: best.y + 0.6, z: best.z }, r: 2.4, prio: 0.75, noAnim: true,
      label: (p) => this.label(p, id), act: (p) => this.sit(p, id) });
  }
  label(p, id) {
    if (p.benchAt && p.benchAt.b.spot === id) return null;
    const q = this.game.partnerOf(p), B = this.benches[id];
    if (this.free(id).length === 0) return null;
    if (q && q.benchAt && q.benchAt.b.spot === id) return `🪑 Sit beside ${q.name}`;
    return `🪑 Sit and look out from ${SPOTS[id].name}`;
  }
  free(id) { const taken = this.game.players.filter((q) => q && q.benchAt).map((q) => q.benchAt.b); return this.benches[id].seats.filter((s) => !taken.includes(s)); }
  sit(p, id) {
    const g = this.game, f = this.free(id); if (!f.length || !g.cozy) return;
    const B = this.benches[id], seat = f.sort((a, b) => Math.hypot(a.x - p.pos.x, a.z - p.pos.z) - Math.hypot(b.x - p.pos.x, b.z - p.pos.z))[0];
    g.cozy.sitAt(p, seat);
    const q = g.partnerOf(p);
    if (!this.seen(id)) g.toast(p, `🪑 ${SPOTS[id].name}`);
    if (q && !(q.benchAt && q.benchAt.b.spot === id)) g.toast(p, `There's room for ${q.name} too.`);
  }
  seen(id) { return !!this.D.spots[id]; }
  phase() { const g = this.game, h = g.state.hour; if (g.weather && g.weather.now.rain > 0.3) return 'rain'; return h >= 5 && h < 8 ? 'dawn' : h >= 17.5 && h < 20.5 ? 'dusk' : h >= 20.5 || h < 5 ? 'night' : 'day'; }
  moment(id, ps) {
    const g = this.game, D = this.D, day = g.state.day, rec = D.spots[id], two = ps.length > 1;
    const text = pick(MOMENT[this.phase()]);
    if (!rec) {
      D.spots[id] = { first: day, n: 1, last: day, two };
      const n = Object.keys(D.spots).length, all = Object.keys(SPOTS).length;
      g.banner(null, `💞 ${SPOTS[id].name}`, two ? `A place for two · ${n}/${all} shared` : `A quiet place · ${n}/${all} found`);
      g.caption(null, text); g.audio.sfx('discover');
      for (const q of ps) { q.rec.journal.unshift({ day, text: two ? `Sat at ${SPOTS[id].name} together. ${text}` : `Sat at ${SPOTS[id].name}. ${text}` }); q.rec.health = q.rec.maxHealth; }
      if (two) this.grow(150);
      g.addFunds(two ? 40 : 20, SPOTS[id].name);
      if (n === all) this.later(4, () => { g.banner(null, '💞 Every place for two', 'You\'ve sat at all eight benches. The valley has no secrets left from you.'); g.addFunds(300, 'Places for two'); g.state.flags.allSpots = true; });
      else this.later(4.5, () => { const nx = this.nextHint(); if (nx) g.toast(null, `📝 Next place: ${nx}`); });
      return;
    }
    if (rec.last === day) return;
    rec.last = day; rec.n++; if (two) rec.two = true;
    g.caption(null, text);
    for (const q of ps) q.rec.health = Math.min(q.rec.maxHealth, q.rec.health + 2);
    g.toast(null, `💞 ${SPOTS[id].name}${two ? ' together' : ''} · +♥♥`);
    if (two) this.grow(60);
  }
  nextHint() { const id = Object.keys(SPOTS).find((k) => !this.seen(k)); return id ? SPOTS[id].hint : null; }
  // ------------------------------------------------------------ hop and travel together
  hopWhy(p) {
    const g = this.game, q = g.partnerOf(p);
    if (!q) return 'Nobody to hop to';
    if (p.mode !== 'foot' || p.carry) return 'Get out of the vehicle and put cargo down first';
    if (q.mode !== 'foot' && q.mode !== 'swim') return `Wait until ${q.name} is on foot`;
    if (q.loc !== 'world' && !(g.interiors && g.interiors.get(q.loc))) return `${q.name} is somewhere you can't hop to`;
    if (q.loc === p.loc && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 25) return `${q.name} is right nearby`;
    return null;
  }
  hop(p) {
    const g = this.game, q = g.partnerOf(p), why = this.hopWhy(p);
    if (why) { g.toast(p, why + '.'); return; }
    if (g.emotes) g.emotes.stop(p);
    let x = q.pos.x - Math.sin(q.yaw) * 1.4, z = q.pos.z - Math.cos(q.yaw) * 1.4;
    if (q.loc === 'world' && g.world.height(x, z) < -0.6) { x = q.pos.x + 1; z = q.pos.z; }
    if (q.loc !== 'world' && q.outside) p.outside = { ...q.outside };
    g.tools.ring(p, '#F2A7B8', 4); g.audio.sfx('whoosh', p.pos);
    p.teleport(x, g.groundAt(x, z, q.pos.y + 2, q.loc), z, q.loc, q.yaw);
    g.tools.ring(p, '#F2A7B8', 4);
    const comp = g.wildlife && g.wildlife.companions && g.wildlife.companions[p.slot]; if (comp && q.loc === 'world') comp.pos.set(x + 1.5, comp.pos.y, z + 1);
    g.toast(p, `💞 Hopped over to ${q.name}.`); g.toast(q, `💞 ${p.name} hopped over to you.`);
  }
  /** A waypost trip takes a partner standing nearby along too. Called by the wayposts. */
  travelling(p, x, y, z) {
    const g = this.game, q = g.partnerOf(p);
    if (!q || q.loc !== p.loc || q.mode !== 'foot' || q.carry || q.dialog || q.menuOpen || q.benchAt) return;
    if (Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) > 8) return;
    if (g.emotes) g.emotes.stop(q);
    q.teleport(x + 1.4, y, z - 0.8, 'world', p.yaw);
    const comp = g.wildlife && g.wildlife.companions && g.wildlife.companions[q.slot]; if (comp) comp.pos.set(x + 2.5, y, z - 1.5);
    g.toast(q, `✦ You travel together with ${p.name}.`);
  }
  // ------------------------------------------------------------ hug
  hug(p, q) {
    const g = this.game, E = g.emotes;
    if (q.dialog && q.dialog.title === 'Emote') g.dialogue.close(q);
    for (const [a, b] of [[p, q], [q, p]]) { if (E) E.stop(a); a.yaw = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); a.vel.set(0, 0, 0); a.anim.play('hug', 1.8); a.ch.face.expression = 'happy'; a.exprT = 2.2; }
    // step in close
    const mx = (p.pos.x + q.pos.x) / 2, mz = (p.pos.z + q.pos.z) / 2, a = Math.atan2(q.pos.x - p.pos.x, q.pos.z - p.pos.z);
    p.pos.x = mx - Math.sin(a) * 0.32; p.pos.z = mz - Math.cos(a) * 0.32; q.pos.x = mx + Math.sin(a) * 0.32; q.pos.z = mz + Math.cos(a) * 0.32;
    this.later(0.6, () => { const at = new THREE.Vector3(mx, Math.max(p.pos.y, q.pos.y) + 2.1, mz); g.tools.ring({ pos: at }, '#F2A7B8', 1.4); for (const s of [p, q]) g.input.rumble(s.source, 0.25, 260); });
    const day = g.state.day;
    if (this.D.hugDay !== day) { this.D.hugDay = day; this.grow(30); this.later(0.9, () => { for (const s of [p, q]) { s.rec.health = Math.min(s.rec.maxHealth, s.rec.health + 1); g.toast(s, `🤗 A hug with ${s === p ? q.name : p.name}. +♥`); } }); }
    // residents who see it can't help smiling
    for (const n of g.npcs.list) if (n.visible && n.loc === p.loc && !n.talkingTo && Math.hypot(n.pos.x - mx, n.pos.z - mz) < 9 && Math.random() < 0.5) { n.ch.face.expression = 'happy'; n.exprT = 2; if (g.reactions && Math.random() < 0.4) g.reactions.say(n, pick(['Aww!', '🥰', 'How sweet!'])); }
  }
  later(t, fn) { this.timers.push({ t, fn }); }
  // ------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game;
    const due = [];
    for (const t of this.timers) { t.t -= dt; if (t.t <= 0) due.push(t); }
    if (due.length) { this.timers = this.timers.filter((t) => t.t > 0); for (const t of due) { try { t.fn(); } catch (e) { console.warn(e); } } }
    if (g.paused) return;
    this.t += dt; this.scanT -= dt; this.greetCd -= dt;
    const pair = this.close(10), lv = this.level();
    if (pair) {
      this.grow(dt);
      if (lv >= 3) { const D = this.D; D.healT = (D.healT || 0) + dt; if (D.healT > (lv >= 4 ? 30 : 45)) { D.healT = 0; for (const q of pair) if (q.rec.health < q.rec.maxHealth) q.rec.health++; } }
    }
    // the bench moment: everyone who's playing, sat at the same place
    const ps = g.players.filter(Boolean);
    const at = ps.length && ps.every((q) => q.benchAt && q.benchAt.b.spot) && ps.every((q) => q.benchAt.b.spot === ps[0].benchAt.b.spot) ? ps[0].benchAt.b.spot : null;
    if (at) { this.seated[at] = (this.seated[at] || 0) + dt; if (this.seated[at] > 1.6 && !this.seated.done) { this.seated.done = true; this.moment(at, ps); } }
    else this.seated = {};
    for (const [id, B] of Object.entries(this.benches)) { B.heart.rotation.y += dt * 0.6; B.c.enabled = !ps.some((q) => q.benchAt && q.benchAt.b.spot === id); }
    if (this.scanT > 0) return; this.scanT = 0.5;
    if (pair && this.greetCd <= 0) this.greet(pair, lv);
  }
  /** A resident who knows you spots the two of you together and says hello to you both. */
  greet(pair, lv) {
    const g = this.game, D = this.D, day = g.state.day, [a, b] = pair;
    if (Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) > 5 || a.mode !== 'foot' || b.mode !== 'foot' || a.dialog || b.dialog) return;
    if (D.greet.day !== day) D.greet = { day, ids: [] };
    const mx = (a.pos.x + b.pos.x) / 2, mz = (a.pos.z + b.pos.z) / 2;
    const n = g.npcs.list.find((n) => n.visible && n.loc === a.loc && !n.away && !n.companion && !n.talkingTo && !n.chatWith && !n.eventDest && !(g.lives && (g.lives.isWary(n, a) || g.lives.isWary(n, b))) && !D.greet.ids.includes(n.id)
      && Math.hypot(n.pos.x - mx, n.pos.z - mz) < 7 && (g.npcs.rec(n.id).friendship[0] || 0) + (g.npcs.rec(n.id).friendship[1] || 0) >= 1);
    if (!n) return;
    this.greetCd = 25;
    n.yaw = Math.atan2(mx - n.pos.x, mz - n.pos.z); n.anim.play('wave', 1.4); n.ch.face.expression = 'happy'; n.exprT = 1.8;
    const line = this.pairHello(n, a, b);
    if (g.reactions) { g.reactions.say(n, line, 3); if (g.reactions.rx) { const R = g.reactions.rx(n); for (const q of pair) R.greet[q.slot] = g.reactions.t; } } // no second hello a moment later
  }
  /** Saying hello to the two of you at once (the street hellos use this too, so you get one hello, not two in a row).
   *  The first one each day from each resident counts towards being close pals. */
  pairHello(n, a, b) {
    const g = this.game, D = this.D, day = g.state.day;
    if (D.greet.day !== day) D.greet = { day, ids: [] };
    if (!D.greet.ids.includes(n.id)) {
      D.greet.ids.push(n.id);
      if (this.level() >= 2) { for (const s of [0, 1]) g.npcs.befriend(n.id, s, 0.08); g.npcs.remember(n.id, `${a.name} and ${b.name}, out together again`); }
    }
    return pairLine(g.state.hour, a, b);
  }
  // ------------------------------------------------------------ device rows (map tab)
  rows(p) {
    const g = this.game, q = g.partnerOf(p), rows = [], D = this.D;
    if (q) {
      const why = this.hopWhy(p), far = q.loc === 'world' && p.loc === 'world' ? `${Math.round(Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z))}m away` : q.loc === p.loc ? 'in here with you' : `inside (${q.loc})`;
      rows.push({ head: 'Together', label: `👥 ${q.name} · ${far}`, sub: why ? 'Hop over to your partner when you\'re far apart.' : `Choose to hop over to ${q.name}.`, right: why ? '' : 'Hop', disabled: why || null, fn: why ? null : () => { g.device.close(p); this.hop(p); } });
      const lv = this.level(), nx = LEVELS[lv + 1];
      rows.push({ label: `💞 ${LEVELS[lv][1]}`, sub: (lv ? LEVELS.slice(1, lv + 1).map((l) => l[2]).join(' ') + ' ' : '') + (nx ? `Spend time near each other to become ${nx[1].toLowerCase()}.` : 'As close as two people get.'), bar: nx ? Math.min(1, (D.t - LEVELS[lv][0]) / (nx[0] - LEVELS[lv][0])) : 1 });
    }
    const found = Object.keys(SPOTS).filter((k) => this.seen(k)), all = Object.keys(SPOTS).length;
    rows.push({ head: q ? undefined : 'Places to sit and look out', label: `🪑 Places for two · ${found.length}/${all}`, sub: found.length ? found.map((k) => SPOTS[k].name).join(' · ') : 'Benches with a little heart post, tucked away around the valley. Sit down together.' });
    const nx = this.nextHint(); if (nx) rows.push({ label: '📝 A hint', sub: nx });
    return rows;
  }
}
