// Cozy things to do around town, and a daily Cozy Card that ties them together.
//  • Sit on any bench in the valley (a little rest heals you).
//  • Feed the porcelain ducks on the park pond.
//  • Have a picnic on the blanket in the park (better together).
//  • Stargaze through the brass telescope at the Ridge Overlook and fill in your star chart.
//  • Water the town's flowerbeds (Town Hall pays a small thank-you).
// Each morning the Cozy Card offers four little things to do; finish the card for a reward and a streak.
import * as THREE from 'three';
import { PROPS, PLACES } from '../world/layout.js';
import { propBaseY } from '../world/world.js';
import { createProp } from '../gen/props.js';
import { M } from '../render/materials.js';
import { part, group, sphere, cyl, roundedBox, lathe, cone } from '../gen/geo.js';
import { rng, fmtMoney, dampAngle, nWord } from '../core/util.js';

const POND = { x: -31, z: 40, r: 3.4 };
const PICNIC = { x: -13, z: 64, rot: 0.5 };
const SCOPE = { x: -96.5, z: -159.5, rot: Math.PI + 0.4 };

export const CONSTELLATIONS = [
  ['The Teacup', 'Seven stars in a curl, like steam off a morning cup. Sailors say it points to home.'],
  ['The Lantern Fox', 'A bright red star for an eye and a tail that sweeps towards the island.'],
  ['Mossback\'s Shell', 'A slow ring of faint stars. It takes all year to cross the sky, and it\'s never late.'],
  ['The Glasshorn', 'Two long, glittering horns over the ridge. Brightest in Mist.'],
  ['The Driftwing', 'Wide wings of pale stars. When it\'s overhead the Spires hum a little louder.'],
  ['The Kettle', 'Four squat stars and a spout. Rosalind swears it whistles on clear nights.'],
  ['The Singing Spire', 'A thin line of blue-white stars standing straight up from the mountains.'],
  ['The Anchor', 'Low over the sea. Fishers set out when it touches the water.'],
  ['The Sleeping Cat', 'A curled-up cluster with one twitching star for a tail.'],
  ['The Brass Key', 'A small, sharp key of stars. Marguerite drew it in the margin of every notebook.'],
  ['The Harbour Bell', 'Three stars in a bell shape that ring – twinkle – together.'],
  ['Marguerite\'s Compass', 'Eight stars around a bright centre. It wasn\'t on any chart until she named it.'],
];

const TASKS = {
  bench: { icon: '🪑', text: 'Sit on a bench for a while' },
  ducks: { icon: '🦆', text: 'Feed the ducks on the park pond' },
  picnic: { icon: '🧺', text: 'Have a picnic in the park' },
  stars: { icon: '🔭', text: 'Stargaze from the Ridge Overlook (after dark)' },
  flowers: { icon: '🌷', text: 'Water 3 of the town\'s flowerbeds', need: 3 },
  diner: { icon: '🍲', text: 'Serve 5 guests at Tidewater Kitchen', need: 5 },
  fish: { icon: '🎣', text: 'Catch a fish' },
  forage: { icon: '🍄', text: 'Forage 3 things', need: 3 },
  cook: { icon: '🍳', text: 'Cook a meal at a stove' },
  match: { icon: '🎾', text: 'Play a match at the community park' },
  animals: { icon: '🐑', text: 'Pet 3 animals at the animal park', need: 3 },
  swing: { icon: '🛝', text: 'Have a go on the park swings' },
  icecream: { icon: '🍦', text: 'Treat yourself to an ice cream at the park' },
  party: { icon: '🎉', text: 'Host a party and send everyone home happy' },
  hangout: { icon: '🤝', text: 'Take a resident out for the day' },
  gift: { icon: '🎁', text: 'Give a gift to a resident or traveller' },
  agility: { icon: '🐾', text: 'Run the pet agility course at the park' },
  concert: { icon: '💃', text: 'Dance with a resident at the bandstand evening' },
  petshow: { icon: '🎀', text: 'Enter the Valley Pet Show' },
  capsule: { icon: '🎁', text: 'Try the capsule machine at the park' },
  craft: { icon: '🔨', text: 'Craft something at a workbench' },
  donate: { icon: '📋', text: 'Chip in to a town project' },
  museum: { icon: '🏛️', text: 'Donate something new to the Archive Galleries' },
  market: { icon: '🧺', text: 'Sell something at your Market Day stall' },
  kite: { icon: '🪁', text: 'Fly a kite' },
  job: { icon: '📌', text: 'Finish an odd job from the Help Wanted board' },
  honey: { icon: '🍯', text: 'Collect honey from your hives' },
  pottery: { icon: '🏺', text: 'Throw a pot on the wheel' },
  castle: { icon: '🏰', text: 'Build a sandcastle on the beach' },
  paint: { icon: '🎨', text: 'Paint the view at an easel' },
  wish: { icon: '🌠', text: 'Catch a falling star tonight' },
  cuddle: { icon: '🤗', text: 'Cuddle your pet' },
  slide: { icon: '🛝', text: 'Go down the park slide' },
  golf: { icon: '⛳', text: 'Finish a round of mini-golf' },
  balloon: { icon: '🎈', text: 'Take the balloon ride' },
  busk: { icon: '🎵', text: 'Busk a tune at the park' },
};

export class Cozy {
  constructor(game) {
    this.game = game; this.seated = new Map();
    const W = game.world, H = (x, z) => W.height(x, z);
    // ---- benches
    this.benches = [];
    PROPS.forEach(([type, x, z, rot], i) => {
      if (type !== 'bench' && type !== 'deckChair') return;
      const solo = type === 'deckChair'; // a deck chair holds one: the other of you takes the next one along
      const b = { i, x, z, rot, y: propBaseY(H, type, x, z, rot) + 0, solo, ...(solo ? { seatY: 0.33, recline: 0.42 } : {}) }; this.benches.push(b);
      game.interactions.add({ id: 'bench' + i, pos: { x: x + Math.sin(rot) * 0.9, y: b.y, z: z + Math.cos(rot) * 0.9 }, r: 1.7, prio: 0.15,
        label: (p) => (p.emote === 'bench' || p.mode !== 'foot' || p.carry || (solo && game.players.some((q) => q && q !== p && q.emote === 'bench' && q.benchAt && q.benchAt.b === b)) ? null : solo ? 'Lie back in the deck chair' : 'Sit on the bench'), act: (p) => this.sit(p, b) });
    });
    // ---- duck pond
    const pg = group(game.scene, { p: [POND.x, H(POND.x, POND.z) - 0.02, POND.z], name: 'pond' });
    part(pg, cyl(POND.r + 0.45, POND.r + 0.6, 0.22, 40), M('stone', 'stone'), { p: [0, 0.02, 0] });
    part(pg, cyl(POND.r, POND.r, 0.06, 40), M('glass', '#7FB8C4'), { p: [0, 0.12, 0], cast: false });
    part(pg, cyl(POND.r - 0.2, POND.r - 0.2, 0.04, 40), M('ceramic', '#4E8A95'), { p: [0, 0.07, 0], cast: false });
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; const lp = part(pg, cyl(0.32, 0.32, 0.02, 16), M('vegetation', 'moss'), { p: [Math.cos(a) * (POND.r - 0.8), 0.16, Math.sin(a) * (POND.r - 1)], cast: false }); if (i % 2) part(pg, sphere(0.07, 8, 6), M('ceramic', 'rose'), { p: [lp.position.x, 0.2, lp.position.z] }); }
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 2.2; part(pg, cyl(0.03, 0.03, 0.9, 5), M('vegetation', 'fern'), { p: [Math.cos(a) * (POND.r + 0.2), 0.5, Math.sin(a) * (POND.r + 0.2)], r: [0.1, 0, 0.08 * (i % 3 - 1)] }); }
    W.col.add({ type: 'circle', x: POND.x, z: POND.z, r: POND.r + 0.3, y0: -2, y1: H(POND.x, POND.z) + 0.3 });
    this.pondY = H(POND.x, POND.z) + 0.14;
    this.ducks = [];
    for (let i = 0; i < 4; i++) {
      const d = group(game.scene, { name: 'duck' }), baby = i === 3, s = baby ? 0.6 : 1;
      part(d, sphere(0.2 * s, 14, 10), M('porcelain', i === 0 ? 'white' : baby ? 'butter' : 'cream'), { s: [1, 0.75, 1.35] });
      part(d, sphere(0.12 * s, 12, 10), M('porcelain', i === 1 ? 'moss' : i === 0 ? 'white' : baby ? 'butter' : 'cream'), { p: [0, 0.2 * s, 0.17 * s] });
      part(d, cone ? cone(0.05 * s, 0.12 * s, 8) : sphere(0.05 * s), M('enamel', 'mustard'), { p: [0, 0.18 * s, 0.3 * s], r: [Math.PI / 2, 0, 0] });
      for (const sx of [-1, 1]) part(d, sphere(0.022 * s, 6, 5), M('ink'), { p: [sx * 0.07 * s, 0.24 * s, 0.25 * s] });
      part(d, sphere(0.1 * s, 8, 6), M('porcelain', i === 0 ? 'white' : 'cream'), { p: [0, 0.08 * s, -0.24 * s], s: [0.8, 0.6, 1] });
      this.ducks.push({ g: d, a: i * 1.6, r: 1 + i * 0.5, sp: 0.25 + i * 0.05, yaw: 0, x: POND.x, z: POND.z, target: null, t: Math.random() * 10 });
    }
    game.interactions.add({ id: 'ducks', pos: () => this.pondEdge(), r: 2.4, prio: 0.3, label: () => (this.data.ducks === this.game.state.day ? 'The ducks are full (come back tomorrow)' : 'Toss breadcrumbs to the ducks'), act: (p) => this.feed(p) });
    // ---- picnic blanket
    const pic = createProp('picnic', {}); pic.position.set(PICNIC.x, H(PICNIC.x, PICNIC.z) + 0.01, PICNIC.z); pic.rotation.y = PICNIC.rot; game.scene.add(pic);
    game.interactions.add({ id: 'picnic', pos: { x: PICNIC.x, y: H(PICNIC.x, PICNIC.z), z: PICNIC.z }, r: 2.0, prio: 0.3, label: (p) => (p.emote === 'sit' ? null : 'Sit down for a picnic'), act: (p) => this.picnic(p) });
    // ---- telescope
    const sc = createProp('telescope', {}); sc.position.set(SCOPE.x, H(SCOPE.x, SCOPE.z) - 0.05, SCOPE.z); sc.rotation.y = SCOPE.rot; game.scene.add(sc);
    W.col.add({ type: 'circle', x: SCOPE.x, z: SCOPE.z, r: 0.45, y0: H(SCOPE.x, SCOPE.z) - 1, y1: H(SCOPE.x, SCOPE.z) + 1.6 });
    game.interactions.add({ id: 'telescope', pos: { x: SCOPE.x - Math.sin(SCOPE.rot) * 0.9, y: H(SCOPE.x, SCOPE.z), z: SCOPE.z - Math.cos(SCOPE.rot) * 0.9 }, r: 1.6, prio: 0.4, label: () => (this.night() ? 'Look through the telescope' : 'Brass telescope (best after dark)'), act: (p) => this.stargaze(p) });
    // the lookout telescopes in quiet corners of the valley work the same way
    PROPS.forEach(([type, x, z, rot], i) => {
      if (type !== 'telescope') return;
      game.interactions.add({ id: 'scope' + i, pos: { x: x - Math.sin(rot) * 0.9, y: H(x, z), z: z - Math.cos(rot) * 0.9 }, r: 1.6, prio: 0.4, label: () => (this.night() ? 'Look through the telescope' : 'Look through the telescope · stars after dark'), act: (p) => (this.night() ? this.stargaze(p) : this.lookout(p, x, z, rot)) });
    });
    // the wayside signposts can be read: the nearest places, which way and how far
    PROPS.forEach(([type, x, z], i) => {
      if (type !== 'signpost') return;
      game.interactions.add({ id: 'sign' + i, pos: { x, y: H(x, z), z }, r: 1.4, prio: 0.05, label: () => 'Read the signpost', act: (p) => this.readSign(p, x, z) });
    });
    // ---- flowerbeds in town
    this.beds = [];
    PROPS.forEach(([type, x, z, rot], i) => {
      if (type !== 'flowerbed' || Math.hypot(x, z) > 80) return;
      const b = { i, x, z }; this.beds.push(b);
      game.interactions.add({ id: 'bed' + i, pos: { x, y: H(x, z), z }, r: 2.0, prio: 0.1, label: () => (this.data.watered[i] === this.game.state.day ? null : 'Water the flowers'), act: (p) => this.water(p, b) });
    });
    // ---- card hooks
    game.bus.on('newDay', () => this.deal());
    game.bus.on('fishCaught', () => this.tick('fish'));
    game.bus.on('forage', () => this.tick('forage'));
    game.bus.on('dinerShift', ({ served }) => this.tick('diner', served));
  }
  get data() {
    const st = this.game.state;
    const d = st.cozy || (st.cozy = { day: -1, card: [], prog: {}, done: {}, stars: {}, streak: 0, cards: 0, watered: {}, ducks: -1, meals: 0 });
    if (d.day !== st.day) this.deal(d);
    return d;
  }
  night() { const h = this.game.state.hour; return h >= 20 || h < 5; }
  // ------------------------------------------------------------ card
  deal(d0) {
    const st = this.game.state, d = d0 || this.data;
    if (d.day === st.day) return;
    if (d.day >= 0 && d.card.length && !d.complete) d.streak = 0;
    const r = rng(st.day * 977 + 3), pets = this.game.pets && this.game.pets.data.owned.length > 0, pool = Object.keys(TASKS).filter((k) => (k !== 'diner' || (st.diner && st.diner.owned)) && ((k !== 'agility' && k !== 'cuddle') || pets) && (k !== 'concert' || [4, 6].includes((st.day - 1) % 7)) && (k !== 'honey' || (st.cottage && st.cottage.hives && st.cottage.hives.some(Boolean))) && (k !== 'kite' || (st.pastimes && st.pastimes.kite)) && (k !== 'market' || (st.day - 1) % 7 === 3) && (k !== 'petshow' || (pets && (st.day - 1) % 7 === 5)) && (k !== 'wish' || (this.game.collect && this.game.collect.tonight())));
    d.card = []; while (d.card.length < 4) { const k = pool.splice(Math.floor(r() * pool.length), 1)[0]; d.card.push(k); }
    d.day = st.day; d.prog = {}; d.done = {}; d.complete = false; d.meals = (st.stats && st.stats.meals) || 0;
  }
  tick(id, n = 1) {
    const g = this.game, d = this.data, T = TASKS[id];
    g.bus.emit('activity', { id, p: g.actor });
    if (!d.card.includes(id) || d.done[id]) return;
    d.prog[id] = (d.prog[id] || 0) + n;
    if (d.prog[id] < (T.need || 1)) { g.toast(null, `${T.icon} Cozy card: ${d.prog[id]}/${T.need}`); return; }
    d.done[id] = true; g.audio.sfx('chime');
    const left = d.card.filter((k) => !d.done[k]).length;
    if (left) { g.toast(null, `${T.icon} Cozy card: "${T.text}" ✓ · ${left} to go`); return; }
    d.complete = true; d.streak++; d.cards++;
    const pay = 100 + Math.min(d.streak, 7) * 20;
    g.state.funds += pay; g.audio.sfx('discover');
    g.banner(null, '🧡 Cozy card complete', `A lovely day in Wildborough. +${fmtMoney(pay)}${d.streak > 1 ? ` · ${d.streak}-day streak` : ''}`);
  }
  // ------------------------------------------------------------ benches
  sit(p, b) {
    const g = this.game;
    if (g.emotes) g.emotes.stop(p);
    const c = g.world.col.near(b.x, b.z, 0.5, 'world').find((k) => k.type === 'box' && Math.abs(k.x - b.x) < 0.05 && Math.abs(k.z - b.z) < 0.05);
    if (c) g.world.col.remove(c);
    // the bench is long enough for two: if your partner is already sitting here, they shuffle along and you sit beside them
    const q = g.partnerOf(p), mate = !b.solo && q && q.emote === 'bench' && q.benchAt && (q.benchAt.b === b || q.benchAt.b.of === b) ? q : null;
    let seat = b;
    if (mate) {
      const sx = Math.cos(b.rot), sz = -Math.sin(b.rot), side = (p.pos.x - b.x) * sx + (p.pos.z - b.z) * sz >= 0 ? 1 : -1;
      mate.benchAt.b = { ...b, x: b.x - sx * 0.48 * side, z: b.z - sz * 0.48 * side, of: b };
      seat = { ...b, x: b.x + sx * 0.48 * side, z: b.z + sz * 0.48 * side, of: b };
    }
    p.vel.set(0, 0, 0); p.emote = 'bench'; p.benchAt = { b: seat, c, t: 0, healT: 0 };
    p.pos.set(seat.x + Math.sin(b.rot) * 0.1, b.y, seat.z + Math.cos(b.rot) * 0.1); p.yaw = b.rot;
    if (mate) { p.ch.face.expression = mate.ch.face.expression = 'happy'; p.exprT = mate.exprT = 2; return; }
    p.ch.face.expression = 'happy'; p.exprT = 2;
  }
  /** Sit on a seat indoors or out: b = { x, z, rot, y, out }. The seat's collider is switched off while you sit. */
  sitAt(p, b, c2) {
    const g = this.game; if (g.emotes) g.emotes.stop(p);
    if (c2) c2.enabled = false;
    p.vel.set(0, 0, 0); p.emote = 'bench'; p.benchAt = { b, c2, t: 0, healT: 0 };
    p.pos.set(b.x + Math.sin(b.rot) * 0.1, b.y, b.z + Math.cos(b.rot) * 0.1); p.yaw = b.rot;
    p.ch.face.expression = 'happy'; p.exprT = 2;
  }
  standUp(p) {
    const s = p.benchAt; if (!s) return; p.benchAt = null;
    if (s.c) this.game.world.col.add(s.c);
    if (s.c2) s.c2.enabled = true;
    const b = s.b, out = b.out || 0.85; p.pos.x = b.x + Math.sin(b.rot) * out; p.pos.z = b.z + Math.cos(b.rot) * out;
  }
  // ------------------------------------------------------------ ducks
  pondEdge() {
    let best = null, bd = Infinity;
    for (const p of this.game.players) if (p && p.loc === 'world') { const d = Math.hypot(p.pos.x - POND.x, p.pos.z - POND.z); if (d < bd) { bd = d; best = p; } }
    if (!best || bd > 12) return { x: POND.x + POND.r + 0.9, y: this.pondY, z: POND.z };
    const a = Math.atan2(best.pos.z - POND.z, best.pos.x - POND.x);
    return { x: POND.x + Math.cos(a) * (POND.r + 0.9), y: this.pondY, z: POND.z + Math.sin(a) * (POND.r + 0.9) };
  }
  feed(p) {
    const g = this.game, d = this.data;
    const a = Math.atan2(p.pos.z - POND.z, p.pos.x - POND.x);
    for (const [i, dk] of this.ducks.entries()) { dk.target = { x: POND.x + Math.cos(a + (i - 1.5) * 0.25) * (POND.r - 0.7), z: POND.z + Math.sin(a + (i - 1.5) * 0.25) * (POND.r - 0.7) }; dk.happy = 6; }
    p.anim.play('tool', 0.8); g.audio.sfx('tick', p.pos);
    if (d.ducks === g.state.day) { g.toast(p, 'The ducks paddle over anyway. Quack.'); return; }
    d.ducks = g.state.day; g.toast(p, '🦆 Quack quack! The ducks gobble up the crumbs.'); this.tick('ducks');
  }
  // ------------------------------------------------------------ picnic
  picnic(p) {
    const g = this.game;
    if (g.emotes) g.emotes.stop(p);
    // if your partner is already on the blanket, sit down beside them rather than on top of them
    const mate = g.partnerOf && g.partnerOf(p), on = mate && mate.emote === 'sit' && Math.hypot(mate.pos.x - PICNIC.x, mate.pos.z - PICNIC.z) < 2.5;
    const ax = Math.cos(PICNIC.rot), az = -Math.sin(PICNIC.rot), side = on && ((mate.pos.x - PICNIC.x) * ax + (mate.pos.z - PICNIC.z) * az) > 0 ? -1 : 1;
    const px = on ? PICNIC.x + ax * 0.5 * side : PICNIC.x + (Math.random() - 0.5) * 0.4, pz = on ? PICNIC.z + az * 0.5 * side : PICNIC.z + (Math.random() - 0.5) * 0.3;
    if (on) { mate.pos.x = PICNIC.x - ax * 0.5 * side; mate.pos.z = PICNIC.z - az * 0.5 * side; }
    p.pos.set(px, g.world.height(PICNIC.x, PICNIC.z) + 0.03, pz); p.vel.set(0, 0, 0);
    p.emote = 'sit'; p.yaw = PICNIC.rot + Math.PI; p.ch.face.expression = 'happy'; p.exprT = 3;
    p.rec.health = p.rec.maxHealth;
    const q = g.partnerOf && g.partnerOf(p), both = q && q.emote === 'sit' && Math.hypot(q.pos.x - PICNIC.x, q.pos.z - PICNIC.z) < 2.5;
    g.toast(p, both ? '🧺 A picnic for two. Sandwiches, lemonade and nowhere to be.' : '🧺 You spread out on the blanket. The world can wait a minute.');
    this.tick('picnic');
  }
  // ------------------------------------------------------------ stars
  /** A wayside signpost: the two nearest places worth walking to, told from where you stand. */
  readSign(p, x, z) {
    const NAMES = { plaza: 'Town square', park: 'The park', beach: 'The beach', pier: 'The pier', meadow: 'Old meadow', forestEdge: 'Forest edge', ruinsView: 'Ruins lookout', highmeadow: 'High meadow', cliffs: 'The cliffs', forest: 'Deep forest', coast: 'West coast', ruins: 'Old ruins', home: 'Home', lighthouse: 'Lighthouse Point', commons: 'Community park' };
    const near = Object.entries(PLACES).filter(([k]) => NAMES[k]).map(([k, [px, pz]]) => ({ k, dx: px - x, dz: pz - z, d: Math.hypot(px - x, pz - z) })).filter((o) => o.d > 25).sort((a, b) => a.d - b.d).slice(0, 2);
    const way = (o) => { let a = Math.atan2(o.dx, o.dz) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < 0.8 ? '↑ ahead' : Math.abs(a) > 2.35 ? '↓ behind you' : a > 0 ? '← to your left' : '→ to your right'; };
    const m = (d) => (d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1)} km`);
    this.game.toast(p, `🪧 ${near.map((o) => `${NAMES[o.k]} ${m(o.d)}, ${way(o)}`).join(' · ')}`);
  }
  /** Daytime at a lookout telescope: whatever lies that way, in a line. */
  lookout(p, x, z, rot) {
    const g = this.game, fx = Math.sin(rot), fz = Math.cos(rot);
    let best = null, bd = -1;
    for (const [k, [px, pz]] of Object.entries(PLACES)) { const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz); if (d < 30) continue; const dot = (dx * fx + dz * fz) / d; if (dot > bd) { bd = dot; best = k; } }
    p.anim.play('lens', 1.4);
    const SEEN = { plaza: 'the fountain in the plaza, and someone waving from the café', park: 'the park, with a dog chasing its own tail', beach: 'the beach, gulls lined up along the tide line', pier: 'the end of the pier and a fishing line glinting', meadow: 'the old meadow stones in the long grass', forestEdge: 'the dark edge of the forest', ruinsView: 'the ruins, much bigger than they look from the path', raceStart: 'the start line, flags stirring', highmeadow: 'goats on the high meadow, unbothered', cliffs: 'the cliffs and the white water below', forest: 'treetops, and a hawk circling over them', coast: 'waves rolling in along the coast', ruins: 'the gate in the ruins, standing on its own', island: 'the obelisk on the island, catching the light', home: 'Brightwater, looking tidy from up here', lighthouse: 'the lighthouse, and its keeper on the gallery', commons: 'the commons, where somebody is having a picnic' };
    g.toast(p, `🔭 You can see ${best && bd > 0.3 ? SEEN[best] || 'a long way' : 'a long way across the valley'}.`);
  }
  stargaze(p) {
    const g = this.game, d = this.data;
    if (!this.night()) { g.toast(p, 'Too bright to see any stars. Come back after 8 in the evening.'); return; }
    if (g.weather && g.weather.now.rain > 0.3) { g.toast(p, 'Clouds over everything tonight. Try another night.'); return; }
    const k = Math.floor(rng(g.state.day * 61 + 5)() * CONSTELLATIONS.length), [name, lore] = CONSTELLATIONS[k];
    p.anim.play('lens', 1.4);
    const first = !d.stars[k]; d.stars[k] = true;
    const n = Object.keys(d.stars).length;
    if (first) { g.state.funds += 40; g.audio.sfx('discover'); }
    g.banner(p, `🔭 ${name}`, `${lore}${first ? ` · New on your star chart (${n}/${CONSTELLATIONS.length}) · +${fmtMoney(40)}` : ' · Already on your chart.'}`);
    if (first && n === CONSTELLATIONS.length) g.toast(null, '✨ Your star chart is complete – every constellation over Wildborough!', 'big');
    this.tick('stars');
  }
  // ------------------------------------------------------------ flowers
  water(p, b) {
    const g = this.game, d = this.data;
    d.watered[b.i] = g.state.day; p.anim.play('tool', 0.8); g.audio.sfx('pickup', p.pos);
    g.state.funds += 5; g.toast(p, `🌷 The flowers perk right up. Town Hall says thanks · +${fmtMoney(5)}`);
    if (g.tools && g.tools.ring) g.tools.ring({ pos: new THREE.Vector3(b.x, g.world.height(b.x, b.z) + 0.4, b.z) }, '#9CC069', 1.2);
    this.tick('flowers');
  }
  // ------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game, d = this.data;
    // the cook task watches the meals counter
    const meals = (g.state.stats && g.state.stats.meals) || 0; if (meals > d.meals) { d.meals = meals; this.tick('cook'); }
    for (const p of g.players) {
      if (!p) continue;
      if (p.benchAt && p.emote !== 'bench') { this.standUp(p); continue; }
      if (p.emote === 'bench') {
        const s = p.benchAt; if (!s) { p.emote = null; continue; }
        const b = s.b; p.pos.set(b.x + Math.sin(b.rot) * 0.1, b.y, b.z + Math.cos(b.rot) * 0.1); p.vel.set(0, 0, 0); p.yaw = b.rot;
        s.t += dt; s.healT += dt;
        if (s.healT > 6) { s.healT = 0; if (p.rec.health < p.rec.maxHealth) p.rec.health++; }
        if (s.t > 5 && !s.counted) { s.counted = true; this.tick('bench'); }
      }
    }
    // ducks paddle in lazy circles, or swim over for crumbs
    const near = g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - POND.x, p.pos.z - POND.z) < 70);
    if (!near) return;
    for (const dk of this.ducks) {
      dk.t += dt;
      let tx, tz;
      if (dk.target && dk.happy > 0) { dk.happy -= dt; tx = dk.target.x; tz = dk.target.z; if (dk.happy <= 0) dk.target = null; }
      else { dk.a += dk.sp * dt / dk.r; tx = POND.x + Math.cos(dk.a) * dk.r; tz = POND.z + Math.sin(dk.a) * dk.r * 0.8; }
      const dx = tx - dk.x, dz = tz - dk.z, dd = Math.hypot(dx, dz);
      if (dd > 0.05) { const sp = Math.min(dd, (dk.target ? 1.2 : 0.5) * dt); dk.x += dx / dd * sp; dk.z += dz / dd * sp; dk.yaw = dampAngle(dk.yaw, Math.atan2(dx, dz), 4, dt); }
      dk.g.position.set(dk.x, this.pondY + 0.09 + Math.sin(dk.t * 2.3) * 0.015, dk.z);
      dk.g.rotation.set(dk.target && dd < 0.2 ? Math.max(0, Math.sin(dk.t * 9)) * 0.5 : 0, dk.yaw, Math.sin(dk.t * 1.7) * 0.05);
    }
  }
  /** Device tab rows. */
  rows() {
    const g = this.game, d = this.data, rows = [];
    d.card.forEach((k, i) => { const T = TASKS[k]; rows.push({ head: i === 0 ? `Cozy card · ${d.complete ? 'complete!' : `${d.card.filter((x) => d.done[x]).length}/4 done`}${d.streak ? ` · ${d.streak}-day streak` : ''}` : undefined, label: `${d.done[k] ? '✅' : T.icon} ${T.text}`, sub: T.need && !d.done[k] ? `${d.prog[k] || 0}/${T.need}` : d.done[k] ? 'Done' : '', right: d.done[k] ? '✓' : '' }); });
    rows.push({ label: 'Finish all four for a reward', sub: `${fmtMoney(100 + Math.min(d.streak + 1, 7) * 20)} today · a new card every morning · ${d.cards} cards finished` });
    const n = Object.keys(d.stars).length;
    rows.push({ head: `Star chart ${n}/${CONSTELLATIONS.length}`, label: CONSTELLATIONS.map(([nm], i) => (d.stars[i] ? nm : '···')).join(' · '), sub: 'Look through the brass telescope at the Ridge Overlook after dark. A different constellation rises each night.' });
    const D = g.diner;
    if (D) {
      const dd = D.data;
      rows.push({ head: 'Tidewater Kitchen', label: dd.owned ? `${D.levelName()} · reputation ${dd.rep}` : `For sale by the harbour road · ${fmtMoney(800)}`, sub: dd.owned ? `${nWord(dd.shifts, 'shift')} · ${nWord(dd.served, 'guest')} · ${fmtMoney(dd.earned)} taken · larder ${dd.larder.fresh} fresh` : 'Take it over and run order-rush shifts for coins and tips.', fn: () => { p_pin(g, D); } });
    }
    if (g.park) rows.push(...g.park.rows());
    rows.push({ head: 'Around town', label: '🪑 Benches · 🦆 Park pond · 🧺 Picnic blanket · 🔭 Overlook telescope · 🌷 Flowerbeds', sub: 'Little things to do whenever you like.' });
    return rows;
  }
}
function p_pin(g, D) {
  const b = g.world.buildings.diner;
  for (const p of g.players) if (p) p.rec.pin = { x: b.door.x, z: b.door.z, name: 'Tidewater Kitchen' };
  g.toast(null, '📍 Tidewater Kitchen pinned on your compass.');
}
