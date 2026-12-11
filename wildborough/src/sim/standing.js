// Town standing: the long arc of Wildborough. Everything you do for the town – requests, contracts, parties,
// festivals, friendships, donations, projects, the story itself – adds to your reputation, and reputation climbs a
// ladder of standings. Each step opens something real (cheaper shops, more contract slots, more requests, faster
// friendships, busier businesses, friends dropping in twice a day) and the Mayor writes to say so. At the top the
// town puts up a statue of the two of you on the plaza.
import * as THREE from 'three';
import { createCharacter } from '../gen/character.js';
import { M } from '../render/materials.js';
import { part, cyl, roundedBox } from '../gen/geo.js';
import { fmtMoney } from '../core/util.js';
import { createProp } from '../gen/props.js';

export const STANDINGS = [
  { at: 0, name: 'Newcomer', icon: '🧳', perks: ['One resident request a day'] },
  { at: 15, name: 'Neighbour', icon: '🏡', perks: ['Two resident requests a day', 'Friendships grow 10% faster'] },
  { at: 50, name: 'Familiar Face', icon: '👋', perks: ['5% off in every shop and on furniture', 'The Gazette runs a column on you'] },
  { at: 120, name: 'Local', icon: '☕', perks: ['Three resident requests a day', 'A fourth contract slot', 'Your businesses earn 10% more'] },
  { at: 220, name: 'Town Favourite', icon: '💐', perks: ['10% off everywhere', 'Friends drop in twice a day', 'Residents post you little presents'] },
  { at: 350, name: 'Pillar of Wildborough', icon: '🏛️', perks: ['A statue on the plaza', 'Friendships grow 20% faster', '◈500 from the town purse'] },
];

export class Standing {
  constructor(game) {
    this.game = game; this.statue = null;
    game.bus.on('newDay', () => this.morning());
  }
  get st() { const s = this.game.state; if (s.reputation === undefined) s.reputation = 0; s.standing = s.standing || { seen: 0 }; return s; }
  rep() { return this.st.reputation || 0; }
  level(r = this.rep()) { let l = 0; STANDINGS.forEach((s, i) => { if (r >= s.at) l = i; }); return l; }
  name(l = this.level()) { return STANDINGS[l].name; }
  next() { const l = this.level(); return STANDINGS[l + 1] || null; }
  frac() { const l = this.level(), a = STANDINGS[l].at, n = STANDINGS[l + 1]; return n ? (this.rep() - a) / (n.at - a) : 1; }
  // ---- what each standing gives
  discount() { const l = this.level(); return l >= 4 ? 0.9 : l >= 2 ? 0.95 : 1; }
  friendMult() { const l = this.level(); return l >= 5 ? 1.2 : l >= 1 ? 1.1 : 1; }
  bizMult() { return this.level() >= 3 ? 1.1 : 1; }
  contractSlots() { return this.level() >= 3 ? 4 : 3; }
  asksPerDay() { const l = this.level(); return (l >= 3 ? 3 : l >= 1 ? 2 : 1) + (this.game.projects && this.game.projects.isBuilt('clocktower') ? 1 : 0); }
  /** Add reputation; levels are checked straight away. */
  add(n, why) {
    if (!n) return; const st = this.st, before = this.level();
    // a town's opinion builds over days, not in one busy afternoon: past 12 a day it counts for half, past 24 a quarter
    if (n > 0) { const T = st.standing.today && st.standing.today.day === this.game.state.day ? st.standing.today : (st.standing.today = { day: this.game.state.day, n: 0 });
      const raw = n; n = 0; for (let k = 0; k < raw; k += 0.5) { const step = Math.min(0.5, raw - k); n += step * (T.n < 12 ? 1 : T.n < 24 ? 0.5 : 0.25); T.n += step; } }
    st.reputation = Math.max(0, Math.round((st.reputation + n) * 10) / 10);
    if (why && n >= 3) this.game.toast(null, `🏛️ Standing +${Math.round(n)} · ${why}`);
    this.check(before);
  }
  check(before = this.st.standing.seen) {
    const g = this.game, st = this.st, l = this.level();
    if (l <= st.standing.seen) return;
    for (let k = st.standing.seen + 1; k <= l; k++) this.promote(k);
    st.standing.seen = l;
  }
  promote(k) {
    const g = this.game, S = STANDINGS[k];
    g.banner(null, `${S.icon} You're a ${S.name}`, S.perks.join(' · '));
    g.audio.sfx('fanfare');
    for (const p of g.players) if (p) { p.rec.journal.unshift({ day: g.state.day, text: `Wildborough thinks of us as ${/^[AEIOU]/.test(S.name) ? 'an' : 'a'} ${S.name}.` }); p.anim.play('celebrate', 1.4); }
    if (g.mail) g.mail.send({ from: 'Mayor Hollis', npc: 'hollis', subject: `${S.icon} ${S.name}`, text: `Dear neighbours,\n\nThe council met (that is, I had a cup of tea and thought about it) and it's official: Wildborough counts you as ${/^[AEIOU]/.test(S.name) ? 'an' : 'a'} ${S.name} now.\n\nWhat that means:\n${S.perks.map((x) => '• ' + x).join('\n')}\n\n${k >= 5 ? 'There\'s a statue. I wasn\'t joking about the statue.' : 'Keep doing what you\'re doing.'}\n\n– Hollis` });
    if (g.npcs) g.npcs.rememberAll(`the newcomers became ${S.name === 'Local' ? 'locals' : `${/^[AEIOU]/.test(S.name) ? 'an' : 'a'} ${S.name.toLowerCase()}`} – about time`, () => Math.random() < 0.5);
    if (k >= 5) { g.addFunds(500, 'The town purse'); this.raiseStatue(true); }
    this.decorate(k, true);
  }
  load() { this.st; this.check(); if (this.level() >= 5) this.raiseStatue(false); for (let k = 1; k <= this.level(); k++) this.decorate(k, false); }
  // ------------------------------------------------------------ the town shows it: things appear as your standing grows
  /** Place a prop on clear, off-road ground near (x, z): tries a little spiral; returns the prop or null. */
  put(type, cfg, x, z, yaw, r = 0.8, solid = true) {
    const g = this.game, W = g.world, col = W.col;
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, d = i ? 0.6 + i * 0.35 : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, h = W.height(px, pz);
      if (W.terrain.isRoad(px, pz) || h < 0.3 || col.resolve({ x: px, z: pz }, r, h, 2, 'world')) continue;
      const o = createProp(type, cfg); o.position.set(px, h, pz); o.rotation.y = yaw; g.scene.add(o);
      if (solid) col.add({ type: 'circle', x: px, z: pz, r, y0: h, y1: h + 2.5, loc: 'world' });
      return o;
    }
    return null;
  }
  decorate(k, announce) {
    const g = this.game, W = g.world; this.decor = this.decor || {}; if (this.decor[k]) return; this.decor[k] = true;
    const b = W.buildings && W.buildings.home; if (!b) return;
    const cx = b.def.x, cz = b.def.z, ox = b.door.x - cx, oz = b.door.z - cz, ol = Math.hypot(ox, oz) || 1, out = [ox / ol, oz / ol], tan = [out[1], -out[0]];
    const yaw = Math.atan2(out[0], out[1]), at = (side, fwd) => [b.door.x + tan[0] * side + out[0] * fwd, b.door.z + tan[1] * side + out[1] * fwd];
    const say = (t) => announce && g.toast(null, t, 'big');
    if (k === 1) { // Neighbour: someone left planters by your door
      for (const sd of [-2.6, 2.6]) { const [x, z] = at(sd, 1.4); this.put('planter', { color: sd < 0 ? 'terracotta' : 'teal', flower: sd < 0 ? 'coral' : 'butter' }, x, z, yaw, 1.05); }
      say('🌷 Someone has left planters either side of your door. Nobody will say who.');
    } else if (k === 2) { // Familiar Face: bunting across Brightwater and a welcome sign
      const ends = [-4.6, 4.6].map((sd) => { const [x, z] = at(sd, 2.8); return this.put('signpost', { arrows: [] }, x, z, yaw, 0.15); });
      if (ends[0] && ends[1]) { const A = ends[0].position, B = ends[1].position, bt = createProp('bunting', { to: [B.x - A.x, B.y - A.y, B.z - A.z], y0: 2.3, sag: 0.45, colors: ['coral', 'mustard', 'teal', 'cream', 'lilac'] }); bt.position.copy(A); g.scene.add(bt); }
      const [sx, sz] = at(5.5, 4.5); this.put('signpost', { arrows: ['mustard', 'teal'] }, sx, sz, yaw + 0.5, 0.3);
      say('🎏 The neighbours strung bunting across Brightwater. It\'s officially a Wildborough house now.');
    } else if (k === 3) { // Local: the market grows – two more stalls on the plaza, and more visitors come through
      const P = (W.places && W.places.plaza) || { x: 6, z: 10 }, px = P.x ?? P[0], pz = P.z ?? P[1];
      [[-13, 4, 'lilac'], [24, 15, 'sky'], [-12, 18, 'moss']].slice(0, 2).forEach(([dx, dz, c]) => this.put('stall', { color: c }, px + dx * 0.8, pz + dz * 0.8, Math.atan2(-dx, -dz), 1.4));
      say('🛍️ Two new stalls opened on the plaza – word about the town is getting round.');
    } else if (k === 4) { // Town Favourite: lamps and a bench at your gate
      for (const sd of [-3.8, 3.8]) { const [x, z] = at(sd, 3.2); this.put('lamppost', {}, x, z, yaw + (sd < 0 ? Math.PI : 0), 0.3); }
      const [x, z] = at(-5.6, 2.2); this.put('bench', { color: 'teal' }, x, z, yaw, 0.9);
      say('💡 The council put lamps and a bench outside Brightwater. "For the queue," says Hollis.');
    }
  }
  /** How much busier the roads and the plaza are (travellers, visitors) at this standing. */
  bustle() { const l = this.level(); return l >= 4 ? 0.55 : l >= 3 ? 0.7 : l >= 2 ? 0.85 : 1; }
  /** Town Favourite and up: now and then a resident who likes you posts a little present. */
  morning() {
    const g = this.game; if (this.level() < 4 || !g.mail || Math.random() > 0.35) return;
    const fr = (g.npcs ? g.npcs.list : []).filter((n) => g.friends && g.players.some((p) => p && g.friends.f(n.id, p.slot) >= 3));
    if (!fr.length) return; const n = fr[Math.floor(Math.random() * fr.length)];
    const items = ['pastry', 'tea', 'honey', 'wildflower', 'seaglass', 'feather', 'blossom', 'clover'];
    const it = items[Math.floor(Math.random() * items.length)];
    g.mail.send({ from: n.def.name, npc: n.id, subject: 'A little something', text: `Saw this and thought of you. No reason. Just because.\n\n– ${n.def.name.replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0]}`, gift: [it, 1] });
  }
  /** The statue: both players' figurines, glazed in brass, on a stone plinth near the fountain. */
  raiseStatue(announce) {
    const g = this.game; if (this.statue) return;
    const W = g.world, col = W.col, spots = [[6, -9], [-10, 10], [22, 10], [6, 29], [-8, -4], [20, -4]];
    let at = null; for (const [x, z] of spots) { if (W.terrain.isRoad(x, z)) continue; const t = { x, z }; if (!col.resolve(t, 1.6, W.height(x, z), 2, 'world')) { at = [x, z]; break; } }
    if (!at) at = spots[0];
    const [x, z] = at, y = Math.max(W.height(x, z), col.topAt(x, z, 20, 'world')), root = new THREE.Group(); root.position.set(x, y, z); root.rotation.y = Math.atan2(6 - x, 10 - z);
    part(root, cyl(1.25, 1.4, 0.5, 24), M('stone', 'ivory'), { p: [0, 0.25, 0] });
    part(root, cyl(1.05, 1.15, 0.6, 24), M('porcelain', 'ivory'), { p: [0, 0.8, 0] });
    part(root, roundedBox(1.2, 0.26, 0.04, 0.03), M('brass'), { p: [0, 0.8, 1.08] });
    const brass = M('enamel', '#B8862E');
    g.players.filter(Boolean).slice(0, 2).forEach((p, i, arr) => {
      const ch = createCharacter({ ...(p.rec.look || {}), name: 'statue' + i });
      ch.root.traverse((o) => { if (o.isMesh) { o.material = brass; o.castShadow = true; } });
      ch.root.position.set(arr.length > 1 ? (i ? 0.42 : -0.42) : 0, 1.1, 0); ch.root.rotation.y = arr.length > 1 ? (i ? -0.15 : 0.15) : 0;
      root.add(ch.root);
    });
    g.scene.add(root); this.statue = root;
    col.add({ type: 'circle', x, z, r: 1.4, y0: y, y1: y + 3, loc: 'world' });
    g.interactions.add({ id: 'statue', pos: { x, y, z }, r: 2.6, label: () => '🏛️ Read the plaque', act: (p) => { p.dialog = { kind: 'shop', title: 'The plaque', sub: STANDINGS[5].name, sel: 0, options: [{ label: 'Lovely', fn: () => g.dialogue.close(p) }], text: `“For ${g.players.filter(Boolean).map((q) => q.name).join(' and ')}, who came to look after a house and ended up looking after a town.” – the people of Wildborough` }; } });
    if (announce) g.toast(null, '🏛️ The town has put up a statue of you by the fountain.', 'big');
  }
  rows(p) {
    const l = this.level(), S = STANDINGS[l], n = this.next();
    const out = [{ head: 'Town standing', label: `${S.icon} ${S.name} · reputation ${Math.round(this.rep())}`, sub: n ? `${Math.round(this.frac() * 100)}% of the way to ${n.icon} ${n.name} (${n.at}). Next: ${n.perks.join(' · ')}` : 'The highest standing there is. Wildborough adores you.' }];
    out.push({ label: 'How to raise it', sub: 'Help with requests, finish contracts, throw good parties, become friends, donate to the Archive, fund town projects, go to festivals and follow the story.' });
    return out;
  }
}
