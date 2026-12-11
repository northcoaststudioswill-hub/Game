// Archive Galleries: donate what you catch, find and grow to Professor Ilse at the Marrow Archive.
//  • Three galleries: the Tide Aquarium (every fish), the Finds Case (forage and seasonal finds) and the Harvest
//    Tables (garden, orchard and animal-park produce). Each donation appears as an exhibit straight away: fish swim
//    in the long tank, finds sit under glass, produce goes on the tables beside a little brass placard.
//  • Ilse pays a small stipend and warms to you; completing a gallery earns a one-off keepsake for your home.
//  • The Catalogue tab lists every gallery with what's missing and where to look.
import * as THREE from 'three';
import { ITEMS } from '../data/items.js';
import { FISH } from '../data/fish.js';
import { FURNITURE } from './homedecor.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, cone } from '../gen/geo.js';
import { icon } from '../ui/icons.js';

export const GALLERIES = {
  fish: { name: 'Tide Aquarium', icon: '🐟', reward: 'deskTank', items: ['fish', 'snapper', 'ray', 'eel', 'petalperch', 'sunfish', 'amberjack', 'icefin', 'moonscale'] },
  finds: { name: 'Finds Case', icon: '🐚', reward: 'specimenDome', items: ['mushroom', 'glowcap', 'herb', 'wildflower', 'seashell', 'seaglass', 'feather', 'clover', 'blossom', 'pearl', 'chestnut', 'frostberry'] },
  harvest: { name: 'Harvest Tables', icon: '🧺', reward: 'harvestBasket', items: ['berries', 'glowmoss', 'honey', 'lanternbloom', 'strawbell', 'sunmelon', 'squash', 'frostkale', 'egg', 'milk', 'wool', 'truffle'] },
};
export const GALLERY_IDS = Object.keys(GALLERIES);
const ALL = GALLERY_IDS.flatMap((g) => GALLERIES[g].items);
const GALLERY_OF = Object.fromEntries(GALLERY_IDS.flatMap((g) => GALLERIES[g].items.map((k) => [k, g])));
const WHERE = {
  fish: 'off the pier, any time', snapper: 'the south-west shore by day', ray: 'anywhere after dark', eel: 'any water in rain or fog',
  petalperch: 'in Bloom, by day', sunfish: 'the south-west shore in Sunhigh', amberjack: 'under the pier in Ember', icefin: 'anywhere in Mist', moonscale: 'around the island obelisk at night',
  mushroom: 'the forest floor', glowcap: 'deep in the forest', herb: 'meadows everywhere', wildflower: 'meadows everywhere', seashell: 'the beaches', seaglass: 'the beaches',
  feather: 'high on the cliffs', clover: 'from the animal park rabbits', blossom: 'meadows in Bloom', pearl: 'beaches in Sunhigh', chestnut: 'woods in Ember', frostberry: 'hedges in Mist',
  berries: 'the Glow Garden', glowmoss: 'the Glow Garden', honey: 'Honeyclover in the Glow Garden', lanternbloom: 'the Glow Garden (slow!)', strawbell: 'a Bloom crop',
  sunmelon: 'a Sunhigh crop', squash: 'an Ember crop', frostkale: 'a Mist crop', egg: 'the animal park hens', milk: 'the animal park goats', wool: 'the animal park sheep', truffle: 'the animal park pig',
};
const LINES = [
  'Oh, look at that. I\'ll write the label myself.', 'Into the collection it goes – the town thanks you.', 'Marguerite would have loved this one.',
  'The schoolchildren will press their noses to the glass for this.', 'Wonderful. I\'d nearly given up hoping for one.', 'Exactly the specimen I needed.',
];

// little exhibit models, built from the item's icon shape and colours
export function exhibit(k) {
  const it = ITEMS[k], [shape, c1, c2] = it.icon, g = new THREE.Group(), a = M('ceramic', c1, 'ex'), b = M('ceramic', c2, 'ex');
  if (shape === 'fish') {
    const body = part(g, sphere(0.16, 14, 10), a, {}); body.scale.set(1.6, 0.85, 0.45);
    part(g, cone(0.1, 0.16, 8), b, { p: [-0.3, 0, 0], r: [0, 0, Math.PI / 2] }).scale.set(1, 1, 0.3);
    part(g, cone(0.05, 0.1, 6), b, { p: [0.02, 0.14, 0] }).scale.set(1, 1, 0.3);
    for (const s of [-1, 1]) part(g, sphere(0.025, 6, 5), M('ink'), { p: [0.17, 0.04, s * 0.06] });
    if (k === 'ray' || k === 'moonscale') part(g, sphere(0.06, 8, 6), glowM(c2, 'exglow'), { p: [0, 0.02, 0], cast: false }).scale.set(2.4, 0.5, 0.9);
  } else if (shape === 'mushroom') {
    part(g, cyl(0.04, 0.05, 0.14, 8), b, { p: [0, 0.07, 0] }); const cap = part(g, sphere(0.11, 12, 8), k === 'glowcap' ? glowM(c2, 'exglow') : a, { p: [0, 0.15, 0] }); cap.scale.set(1, 0.6, 1);
    part(g, cyl(0.025, 0.03, 0.09, 6), b, { p: [0.09, 0.045, 0.03] }); part(g, sphere(0.06, 10, 6), a, { p: [0.09, 0.1, 0.03] }).scale.set(1, 0.6, 1);
  } else if (shape === 'herb' || shape === 'leaf') {
    for (let i = 0; i < 5; i++) { const an = i * 1.26; part(g, sphere(0.06, 8, 6), i % 2 ? b : a, { p: [Math.cos(an) * 0.05, 0.08 + i * 0.025, Math.sin(an) * 0.05], r: [0.5, an, 0] }).scale.set(0.5, 1.4, 0.25); }
  } else if (shape === 'flower') {
    part(g, cyl(0.008, 0.008, 0.22, 4), M('vegetation', 'fern'), { p: [0, 0.11, 0] });
    for (let i = 0; i < 5; i++) { const an = i * 1.26; part(g, sphere(0.035, 8, 6), a, { p: [Math.cos(an) * 0.04, 0.23, Math.sin(an) * 0.04] }); }
    part(g, sphere(0.025, 8, 6), b, { p: [0, 0.24, 0] });
  } else if (shape === 'shell') {
    for (let i = 0; i < 4; i++) part(g, torus(0.09 - i * 0.02, 0.025 - i * 0.004, 6, 16), i % 2 ? b : a, { p: [0, 0.04 + i * 0.03, 0], r: [Math.PI / 2, 0, 0] });
  } else if (shape === 'glass' || shape === 'crystal') {
    part(g, new THREE.OctahedronGeometry(0.11, 0), M('glass', c1), { p: [0, 0.12, 0] }).scale.set(1, 1.3, 0.8);
  } else if (shape === 'feather') {
    part(g, cyl(0.006, 0.006, 0.3, 4), M('porcelain', 'bone'), { p: [0, 0.14, 0], r: [0, 0, 0.3] });
    part(g, sphere(0.06, 10, 6), a, { p: [-0.02, 0.17, 0], r: [0, 0, 0.3] }).scale.set(0.6, 2.2, 0.15);
  } else if (shape === 'berry') {
    for (let i = 0; i < 6; i++) { const an = i * 1.05; part(g, sphere(0.045, 8, 6), i === 5 ? b : a, { p: [Math.cos(an) * 0.05 * (i < 5), 0.05 + (i === 5) * 0.06, Math.sin(an) * 0.05 * (i < 5)] }); }
  } else if (shape === 'orb') {
    part(g, sphere(0.09, 14, 10), k === 'lanternbloom' ? glowM(c1, 'exglow') : a, { p: [0, 0.09, 0] });
    if (k === 'wool') { part(g, sphere(0.07, 10, 8), a, { p: [0.07, 0.07, 0.02] }); part(g, sphere(0.06, 10, 8), b, { p: [-0.06, 0.06, 0.03] }); }
    if (k === 'egg') g.children[0].scale.set(0.8, 1.05, 0.8);
  } else if (shape === 'jar') {
    part(g, cyl(0.07, 0.075, 0.16, 12), M('glass', c1), { p: [0, 0.08, 0] }); part(g, cyl(0.075, 0.075, 0.03, 12), M('brass'), { p: [0, 0.175, 0] });
  } else if (shape === 'gourd') {
    const s = part(g, sphere(0.13, 14, 10), a, { p: [0, 0.1, 0] }); s.scale.set(1.15, 0.85, 1); part(g, cyl(0.015, 0.02, 0.06, 6), M('vegetation', 'fern'), { p: [0, 0.22, 0] });
    for (let i = 0; i < 6; i++) part(g, sphere(0.005, 4, 3), b, { p: [Math.cos(i) * 0.145, 0.1, Math.sin(i) * 0.145] });
  } else {
    part(g, roundedBox(0.14, 0.14, 0.14, 0.03), a, { p: [0, 0.07, 0] });
  }
  return g;
}

const ORIGIN_OF = (game) => game.interiors.get('museum');

export class Galleries {
  constructor(game) {
    this.game = game; this.t = 0; this.fish = []; this.slots = {};
    const mu = ORIGIN_OF(game); if (!mu) return;
    const root = this.root = group(mu.root, { name: 'galleries' }), col = game.world.col, O = mu.origin;
    const add = (c) => col.add({ ...c, x: c.x + O.x, z: c.z + O.z, loc: 'museum' });
    // ---- the Tide Aquarium along the right wall
    const ax = 5.95, az0 = -3.0, az1 = 2.6, L = az1 - az0, zc = (az0 + az1) / 2;
    part(root, roundedBox(0.95, 0.8, L, 0.06), M('wood', 'midnight'), { p: [ax, 0.4, zc] });
    part(root, roundedBox(1.0, 0.06, L + 0.06, 0.02), M('brass'), { p: [ax, 0.82, zc] });
    part(root, roundedBox(0.88, 1.15, L - 0.08, 0.02), new THREE.MeshStandardMaterial({ color: '#8FD3D8', transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false }), { p: [ax, 1.42, zc], cast: false });
    part(root, roundedBox(0.84, 0.1, L - 0.12, 0.02), M('porcelain', 'sand'), { p: [ax, 0.9, zc], cast: false });
    for (let i = 0; i < 7; i++) { const z = az0 + 0.4 + i * (L - 0.8) / 6; part(root, cyl(0.012, 0.018, 0.5 + (i % 3) * 0.2, 4), M('vegetation', i % 2 ? 'fern' : 'moss'), { p: [ax + 0.25 * ((i % 3) - 1), 1.15 + (i % 3) * 0.1, z], cast: false }); }
    for (const s of [-1, 1]) { part(root, roundedBox(0.06, 0.06, L + 0.06, 0.02), M('brass'), { p: [ax + s * 0.47, 2.02, zc] }); part(root, roundedBox(1.0, 0.06, 0.06, 0.02), M('brass'), { p: [ax, 2.02, zc + s * (L / 2)] }); }
    part(root, roundedBox(0.04, 0.32, 1.7, 0.03), M('enamel', 'teal'), { p: [ax - 0.5, 0.5, zc], cast: false });
    this.tank = { x: ax, z0: az0 + 0.35, z1: az1 - 0.35 };
    add({ type: 'box', x: ax, z: zc, hx: 0.5, hz: L / 2, y0: -1, y1: 2.1 });
    // ---- the Finds Case along the left wall: a long glass-topped cabinet, two rows of six
    const fx = -5.95, fz0 = -2.9, fz1 = 2.5, FL = fz1 - fz0, fzc = (fz0 + fz1) / 2;
    part(root, roundedBox(0.95, 0.95, FL, 0.06), M('wood', 'honey'), { p: [fx, 0.475, fzc] });
    part(root, roundedBox(0.9, 0.04, FL - 0.06, 0.02), M('porcelain', 'cream'), { p: [fx, 0.97, fzc], cast: false });
    part(root, roundedBox(0.92, 0.36, FL - 0.04, 0.02), new THREE.MeshStandardMaterial({ color: '#E8F4F2', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false }), { p: [fx, 1.16, fzc], cast: false });
    for (const s of [-1, 1]) { part(root, roundedBox(0.04, 0.04, FL + 0.02, 0.01), M('brass'), { p: [fx + s * 0.47, 1.35, fzc] }); part(root, roundedBox(0.96, 0.04, 0.04, 0.01), M('brass'), { p: [fx, 1.35, fzc + s * FL / 2] }); }
    part(root, roundedBox(0.9, 0.01, FL - 0.04, 0.005), new THREE.MeshStandardMaterial({ color: '#E8F4F2', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false }), { p: [fx, 1.34, fzc], cast: false });
    add({ type: 'box', x: fx, z: fzc, hx: 0.5, hz: FL / 2, y0: -1, y1: 1.4 });
    GALLERIES.finds.items.forEach((k, i) => { const r = Math.floor(i / 6), c = i % 6; this.slots[k] = { x: fx + (r ? 0.2 : -0.2), y: 0.99, z: fz0 + 0.45 + c * (FL - 0.9) / 5, s: 1.1 }; });
    // ---- the Harvest Tables in the middle of the room
    for (const s of [-1, 1]) {
      const tx = s * 2.1, tz = 0.7;
      part(root, roundedBox(1.9, 0.08, 1.1, 0.03), M('wood', 'clay'), { p: [tx, 0.78, tz] });
      part(root, roundedBox(1.7, 0.7, 0.9, 0.04), M('enamel', s < 0 ? 'moss' : 'mustard'), { p: [tx, 0.38, tz] });
      part(root, roundedBox(1.92, 0.04, 0.3, 0.02), M('porcelain', 'cream'), { p: [tx, 0.82, tz + 0.42], cast: false });
      add({ type: 'box', x: tx, z: tz, hx: 0.98, hz: 0.58, y0: -1, y1: 0.86 });
    }
    GALLERIES.harvest.items.forEach((k, i) => { const t = i < 6 ? -1 : 1, j = i % 6, r = Math.floor(j / 3), c = j % 3; this.slots[k] = { x: t * 2.1 - 0.6 + c * 0.6, y: 0.82, z: 0.45 + r * 0.45, s: 1.25 }; });
    // ---- donation lectern by the door
    const lx = 2.6, lz = 3.6;
    part(root, cyl(0.16, 0.24, 1.0, 10), M('wood', 'midnight'), { p: [lx, 0.5, lz] });
    part(root, roundedBox(0.6, 0.06, 0.45, 0.03), M('wood', 'honey'), { p: [lx, 1.05, lz], r: [-0.35, 0, 0] });
    part(root, roundedBox(0.5, 0.01, 0.34, 0.01), M('porcelain', 'cream'), { p: [lx, 1.09, lz], r: [-0.35, 0, 0], cast: false });
    part(root, torus(0.07, 0.015, 6, 14), M('brass'), { p: [lx, 1.2, lz - 0.1], r: [Math.PI / 2, 0, 0] });
    add({ type: 'circle', x: lx, z: lz, r: 0.3, y0: -1, y1: 1.1 });
    game.interactions.add({ id: 'gallery_donate', loc: 'museum', pos: () => ({ x: O.x + lx, y: 0, z: O.z + lz - 0.8 }), r: 1.7, prio: 0.4, label: (p) => { const n = this.donatable(p).length; return `🏛️ Donate to the galleries${n ? ` · ${n} new` : ''}`; }, act: (p) => this.open(p) });
    for (const [id, x, z, gal] of [['gal_fish', ax - 1.0, zc, 'fish'], ['gal_finds', fx + 1.0, fzc, 'finds'], ['gal_harvest', 0, 1.9, 'harvest']]) game.interactions.add({ id, loc: 'museum', pos: () => ({ x: O.x + x, y: 0, z: O.z + z }), r: 1.6, prio: 0.2, label: () => { const G = GALLERIES[gal]; return `${G.icon} ${G.name} · ${this.count(gal)}/${G.items.length}`; }, act: (p) => this.view(p, gal) });
    this.objs = {};
  }
  get data() { const st = this.game.state, d = st.galleries || (st.galleries = {}); d.given = d.given || {}; d.done = d.done || {}; return d; }
  load() { for (const k of Object.keys(this.data.given)) this.show(k); }
  count(gal) { return GALLERIES[gal].items.filter((k) => this.data.given[k]).length; }
  total() { return ALL.filter((k) => this.data.given[k]).length; }
  have(p, k) { return this.game.kitchen ? this.game.kitchen.have(p, k) : p.rec.inv[k] || 0; }
  donatable(p) { return ALL.filter((k) => !this.data.given[k] && this.have(p, k) > 0); }
  show(k) {
    if (!this.root || this.objs[k]) return;
    const gal = GALLERY_OF[k], o = exhibit(k);
    if (gal === 'fish') {
      const i = GALLERIES.fish.items.indexOf(k), f = { o, k, ph: i * 1.7, y: 1.15 + (i % 4) * 0.17, sp: 0.25 + (i % 3) * 0.08, xo: ((i % 3) - 1) * 0.2 };
      o.scale.setScalar(k === 'moonscale' ? 1.25 : 0.9); this.root.add(o); this.fish.push(f);
    } else {
      const s = this.slots[k]; o.position.set(s.x, s.y, s.z); o.scale.setScalar(s.s); o.rotation.y = (s.x * 3 + s.z * 5) % 6.28; this.root.add(o);
      const plq = part(this.root, roundedBox(0.16, 0.012, 0.06, 0.005), M('brass'), { p: [s.x + (gal === 'finds' ? 0.17 : 0), s.y + 0.006, s.z + (gal === 'finds' ? 0 : 0.17)], cast: false }); o.userData.plaque = plq;
    }
    this.objs[k] = o;
  }
  update(dt) {
    this.t += dt; if (!this.fish.length) return;
    const g = this.game; if (!g.players.some((p) => p && p.loc === 'museum')) return;
    const T = this.tank, span = (T.z1 - T.z0) / 2, mid = (T.z0 + T.z1) / 2;
    for (const f of this.fish) {
      const u = this.t * f.sp + f.ph, z = mid + Math.sin(u) * span, dir = Math.cos(u) >= 0 ? 1 : -1;
      f.o.position.set(T.x + f.xo + Math.sin(u * 1.7) * 0.08, f.y + Math.sin(u * 2.3) * 0.05, z);
      f.o.rotation.set(0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, Math.sin(this.t * 6 + f.ph) * 0.08);
    }
  }
  // ------------------------------------------------------------------ dialogs
  open(p, sel = 0) {
    const g = this.game, list = this.donatable(p), tot = this.total();
    const opts = list.map((k) => ({ label: `${icon(ITEMS[k].icon, 18)} ${ITEMS[k].name}`, hint: `${GALLERIES[GALLERY_OF[k]].icon} ${GALLERIES[GALLERY_OF[k]].name} · new!`, fn: () => { this.donate(p, k); this.open(p); } }));
    if (list.length > 1) opts.unshift({ label: `🏛️ Donate all ${list.length} new finds`, hint: 'One of each goes to the archive', fn: () => { for (const k of list) this.donate(p, k, true); g.dialogue.say(p, 'Professor Ilse Marrow', [`${list.length} new exhibits! I'll be up all night writing labels – happily.`], () => this.open(p)); } });
    for (const gal of GALLERY_IDS) opts.push({ label: `${GALLERIES[gal].icon} ${GALLERIES[gal].name}`, hint: `${this.count(gal)}/${GALLERIES[gal].items.length}${this.data.done[gal] ? ' · complete ★' : ''}`, fn: () => this.view(p, gal, () => this.open(p)) });
    opts.push({ label: 'Done', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Archive Galleries', sub: `${tot}/${ALL.length} exhibits`, sel: Math.min(sel, opts.length - 1), options: opts,
      text: list.length ? `You're carrying ${list.length} thing${list.length > 1 ? 's' : ''} the archive doesn't have yet (pack and pantry count). Donations are one of each – you keep the rest.` : 'Nothing new in your pack or pantry today. Fish, forage and harvest anything you haven\'t donated, then bring one here.' };
  }
  view(p, gal, back) {
    const g = this.game, G = GALLERIES[gal], d = this.data;
    const opts = G.items.map((k) => ({ label: d.given[k] ? `${icon(ITEMS[k].icon, 18)} ${ITEMS[k].name}` : '◻ ???', hint: d.given[k] ? `donated day ${d.given[k]}` : `try ${WHERE[k]}`, fn: () => { p.dialog.text = d.given[k] ? (FISH[k] ? FISH[k].text : ITEMS[k].desc) : `Not in the collection yet. Ilse's note: "Look ${WHERE[k]}."`; } }));
    opts.push({ label: back ? 'Back' : 'Done', fn: () => (back ? back() : g.dialogue.close(p)) });
    p.dialog = { kind: 'shop', title: G.name, sub: `${this.count(gal)}/${G.items.length}`, sel: 0, options: opts, text: `Complete the ${G.name} and Ilse has a keepsake for you: ${FURNITURE[G.reward].name}.` };
  }
  donate(p, k, quiet) {
    const g = this.game, d = this.data;
    if (d.given[k] || this.have(p, k) < 1) return;
    if (g.pantry) g.pantry.take(p, k, 1); else p.give(k, -1);
    d.given[k] = g.state.day; this.show(k);
    const gal = GALLERY_OF[k], G = GALLERIES[gal];
    g.addFunds(10, 'Archive stipend'); if (g.npcs) { g.npcs.befriend('ilse', p.slot, 3); }
    if (g.cozy) g.cozy.tick('museum');
    g.audio.sfx('chime');
    if (!quiet) g.toast(p, `🏛️ ${ITEMS[k].name} → ${G.name}. “${LINES[(this.total() + k.length) % LINES.length]}”`);
    if (this.count(gal) === G.items.length && !d.done[gal]) {
      d.done[gal] = g.state.day; const dec = g.homeDecor, st = dec && dec.data;
      if (st) st.stored[G.reward] = (st.stored[G.reward] || 0) + 1;
      g.banner(null, `${G.name} complete!`, `Ilse gives you a keepsake: ${FURNITURE[G.reward].name} (in Brightwater's storage).`);
      g.addFunds(250, `${G.name} complete`); if (g.npcs) g.npcs.remember('ilse', `Finished the ${G.name} with you`);
      if (GALLERY_IDS.every((x) => d.done[x])) { g.banner(null, 'The Archive is complete!', 'Every gallery full. Ilse is naming the new wing after you.'); g.addFunds(500, 'Archive patron'); }
    }
  }
  /** Catalogue rows. */
  rows() {
    const d = this.data, rows = [];
    rows.push({ head: 'Archive Galleries', label: `🏛️ ${this.total()}/${ALL.length} exhibits donated`, bar: this.total() / ALL.length, sub: 'Bring one of anything new to the lectern inside the Marrow Archive (open 8 am – 9 pm).' });
    for (const gal of GALLERY_IDS) { const G = GALLERIES[gal]; rows.push({ label: `${G.icon} ${G.name} ${this.count(gal)}/${G.items.length}${d.done[gal] ? ' ★' : ''}`, bar: this.count(gal) / G.items.length, sub: G.items.map((k) => (d.given[k] ? '✓ ' + ITEMS[k].name : `◻ ??? (${WHERE[k]})`)).join(' · ') }); }
    return rows;
  }
}
