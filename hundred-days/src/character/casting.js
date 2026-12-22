/**
 * Casting: heads for generated citizens. The people of the district are cast by hand, like a play;
 * anyone else gets a head from their archetype's wardrobe. Everything here is rolled separately from
 * randomCitizen's own dice, so names, builds and clothes of existing seeds never change.
 */
import * as THREE from 'three';
import { makeRng } from '../core/rng.js';

/** Glazes: the porcelain's own colour. */
export const GLAZE = {
  chalk: '#ded7ca', ivory: '#dfcbb0', rose: '#dfbca8', sand: '#d0ab82', honey: '#c99c72', tea: '#b98860', clay: '#b57752',
  umber: '#93644a', walnut: '#744c38', ebony: '#553a30', celadon: '#c3cdb9', ash: '#bdb7ad', moon: '#d3d8da',
};
const HAIR = { ink: '#1d191c', jet: '#26282e', walnut: '#3e2a20', chestnut: '#6b3f27', copper: '#a2512b', straw: '#c69a58', flax: '#dcc08c', ash: '#8b8580', silver: '#b9bcc0', snow: '#e9e6de', plum: '#4a2c3e', slate: '#46525e' };

/** Lip paint that belongs to the glaze: rouge 0 = bare, 1 = made up. */
export function lipFor(glaze, rouge = 0.3) {
  const g = new THREE.Color(glaze), l = g.clone().multiply(new THREE.Color('#d98a7c')).lerp(new THREE.Color('#9c2f38'), rouge * 0.75);
  return '#' + l.getHexString();
}

const hat = (style, color, trim) => ({ type: 'hat', style, color, trim });
const glasses = (style, color = '#c9a45c', trim = '#4a3326') => ({ type: 'glasses', style, color, trim });

/**
 * The people of the plaza. g glaze, r rouge, h [style, colour, finish], b beard, i iris, f face sliders,
 * m marks, e ears, w worn on the head.
 */
const CAST = {
  11919: { // Ione Gearing, worker: strong, freckled, sleeves up
    g: 'honey', r: 0.15, h: ['braid', HAIR.chestnut], i: '#7fae5a', m: 'freckles', w: [hat('cap', '#6b4a3a', '#3b2c24')],
    f: { width: 1.06, length: 0.97, jaw: 1.08, chin: 1.05, cheek: 0.7, eyeSize: 1.0, eyeSpacing: 1.06, nose: 0.92, noseWidth: 1.15, noseShape: -0.35, mouth: 1.12, lips: 1.05, fullness: 0.62, ridge: 0.25, browThick: 1.1, browArch: -0.1, lash: 0.35, eyeTilt: 0.1, hood: 0.15 } },
  19838: { // Fen Dunmore, worker: barrel head, broken nose, great ginger beard
    g: 'rose', r: 0.1, h: ['receding', HAIR.copper], b: 'full', i: '#5b8fb0', e: 'brass', w: [hat('cap', '#46505a', '#2c2824')],
    f: { width: 1.14, length: 0.93, jaw: 1.22, chin: 0.9, cheek: 0.35, eyeSize: 0.86, eyeSpacing: 0.96, nose: 1.0, noseWidth: 1.45, noseShape: -0.1, mouth: 1.0, lips: 0.85, fullness: 0.85, ridge: 0.75, browThick: 1.6, browArch: -0.4, lash: 0, eyeTilt: -0.25, hood: 0.35 } },
  27757: { // Fen Ember, merchant: quick, foxy, barely twenty
    g: 'ivory', r: 0.3, h: ['tousled', HAIR.copper], i: '#c98a2e', m: 'freckles', w: [hat('brimmed', '#8a7a52', '#5d3b32')],
    f: { width: 0.9, length: 1.0, jaw: 0.78, chin: 1.0, cheek: 0.75, eyeSize: 1.1, eyeSpacing: 1.0, nose: 0.86, noseWidth: 0.8, noseShape: -0.75, mouth: 1.1, lips: 0.85, fullness: 0.4, ridge: 0.12, browThick: 0.8, browArch: 0.7, lash: 0.5, eyeTilt: 0.75, hood: 0.05 } },
  35676: { // Dmitri Fallow, merchant: very tall, very grave, gold and spice
    g: 'walnut', r: 0.05, h: ['cropped', HAIR.jet], b: 'goatee', i: '#d9a43a', w: [hat('turban', '#2f5a4a', '#c9973a')],
    f: { width: 0.93, length: 1.1, jaw: 0.92, chin: 1.2, cheek: 0.9, eyeSize: 0.98, eyeSpacing: 0.95, nose: 1.3, noseWidth: 1.1, noseShape: 0.75, mouth: 1.0, lips: 1.25, fullness: 0.25, ridge: 0.5, browThick: 1.25, browArch: 0.45, lash: 0.2, eyeTilt: 0.2, hood: 0.5 } },
  43595: { // Lunet Sallow, merchant: apple cheeks, laughs first
    g: 'rose', r: 0.6, h: ['curls', HAIR.flax], i: '#4f9fc7', m: 'mole', w: [hat('bonnet', '#c9b98f', '#4f7a62')],
    f: { width: 1.1, length: 0.92, jaw: 0.96, chin: 0.85, cheek: 0.55, eyeSize: 1.14, eyeSpacing: 1.04, nose: 0.78, noseWidth: 0.95, noseShape: -0.9, mouth: 1.0, lips: 1.3, fullness: 0.95, ridge: 0.08, browThick: 0.65, browArch: 0.6, lash: 0.85, eyeTilt: 0.05, hood: 0.1 } },
  51514: { // Hollis Quarry, scholar: all nose and spectacles
    g: 'chalk', r: 0.0, h: ['receding', HAIR.silver], i: '#6f8f8a', w: [glasses('round')],
    f: { width: 0.87, length: 1.09, jaw: 0.76, chin: 0.75, cheek: 0.6, eyeSize: 1.02, eyeSpacing: 0.92, nose: 1.38, noseWidth: 0.85, noseShape: 0.6, mouth: 0.85, lips: 0.6, fullness: 0.12, ridge: 0.35, browThick: 1.2, browArch: 0.55, lash: 0.05, eyeTilt: -0.35, hood: 0.3 } },
  59433: { // Ulric Voss, scholar: a big soft man with a halo of grey curls
    g: 'umber', r: 0.05, h: ['cloud', HAIR.ash], b: 'moustache', i: '#8a5cc4', w: [glasses('square', '#2a1f1c')],
    f: { width: 1.12, length: 0.98, jaw: 1.1, chin: 0.8, cheek: 0.3, eyeSize: 0.95, eyeSpacing: 1.04, nose: 1.02, noseWidth: 1.4, noseShape: -0.1, mouth: 1.08, lips: 1.35, fullness: 0.9, ridge: 0.35, browThick: 1.4, browArch: 0.2, lash: 0.1, eyeTilt: -0.4, hood: 0.4 } },
  67352: { // Vesna Hask, day watch: carved from one piece
    g: 'sand', r: 0.15, h: ['braid', HAIR.walnut], i: '#5a9f8a', m: 'scar', w: [hat('helmet', '#5b6066', '#b08d57')],
    f: { width: 1.0, length: 1.04, jaw: 1.14, chin: 1.2, cheek: 0.95, eyeSize: 0.95, eyeSpacing: 1.0, nose: 1.1, noseWidth: 0.95, noseShape: 0.35, mouth: 1.0, lips: 0.95, fullness: 0.35, ridge: 0.45, browThick: 1.15, browArch: -0.35, lash: 0.35, eyeTilt: 0.35, hood: 0.25 } },
  75271: { // Rosamund Sallow, night watch: dark glaze, pale eyes, misses nothing
    g: 'ebony', r: 0.1, h: ['cropped', HAIR.ink], i: '#bfe0e6', e: 'brass', w: [hat('helmet', '#454b52', '#8c4a40')],
    f: { width: 0.96, length: 0.98, jaw: 0.98, chin: 1.05, cheek: 0.85, eyeSize: 1.1, eyeSpacing: 1.08, nose: 0.92, noseWidth: 1.25, noseShape: -0.2, mouth: 1.08, lips: 1.5, fullness: 0.5, ridge: 0.2, browThick: 0.85, browArch: 0.5, lash: 0.55, eyeTilt: 0.45, hood: 0.1 } },
  83190: { // Dmitri Lattimer, elder: beard to the third button
    g: 'ash', r: 0.0, h: ['wisps', HAIR.snow], b: 'long', i: '#6fa0c0',
    f: { width: 1.05, length: 1.04, jaw: 1.05, chin: 1.0, cheek: 0.6, eyeSize: 0.9, eyeSpacing: 0.97, nose: 1.28, noseWidth: 1.3, noseShape: 0.25, mouth: 1.0, lips: 0.7, fullness: 0.4, ridge: 0.7, browThick: 1.8, browArch: 0.1, lash: 0, eyeTilt: -0.6, hood: 0.55 } },
  91109: { // Kesh Dunmore, elder: thin as a clock hand, shawl and half-moon glasses
    g: 'tea', r: 0.1, h: ['bun', HAIR.silver], i: '#a07ad0', m: 'mole', w: [hat('shawl', '#7a6c8c', '#b6a27a'), glasses('half')],
    f: { width: 0.9, length: 1.06, jaw: 0.8, chin: 1.1, cheek: 1.0, eyeSize: 1.04, eyeSpacing: 1.0, nose: 1.15, noseWidth: 0.9, noseShape: 0.5, mouth: 0.95, lips: 0.7, fullness: 0.08, ridge: 0.2, browThick: 0.6, browArch: 0.8, lash: 0.3, eyeTilt: -0.2, hood: 0.35 } },
  99028: { // Bastien Rook, youth: ears, elbows and questions
    g: 'ivory', r: 0.1, h: ['tousled', HAIR.ink], i: '#4a90c0',
    f: { width: 0.97, length: 0.93, jaw: 0.84, chin: 0.8, cheek: 0.35, eyeSize: 1.2, eyeSpacing: 1.06, nose: 0.8, noseWidth: 0.95, noseShape: -0.6, mouth: 1.12, lips: 0.85, fullness: 0.55, ridge: 0.08, browThick: 1.1, browArch: 0.35, lash: 0.3, eyeTilt: 0.0, hood: 0 } },
  106947: { // Quill Dunmore, youth: round face, rounder hair
    g: 'clay', r: 0.15, h: ['cloud', HAIR.walnut], i: '#d9b23c', m: 'freckles',
    f: { width: 1.08, length: 0.9, jaw: 0.95, chin: 0.75, cheek: 0.4, eyeSize: 1.18, eyeSpacing: 1.1, nose: 0.76, noseWidth: 1.15, noseShape: -0.7, mouth: 0.95, lips: 1.2, fullness: 0.85, ridge: 0.05, browThick: 0.8, browArch: 0.5, lash: 0.5, eyeTilt: 0.2, hood: 0 } },
  114866: { // Tamsin Whitlock, youth: spectacles, plait, plans
    g: 'moon', r: 0.25, h: ['ponytail', HAIR.chestnut], i: '#5ab07a', w: [glasses('round', '#b56b4a')],
    f: { width: 0.94, length: 0.95, jaw: 0.8, chin: 0.9, cheek: 0.5, eyeSize: 1.16, eyeSpacing: 1.02, nose: 0.82, noseWidth: 0.78, noseShape: -0.4, mouth: 0.9, lips: 0.95, fullness: 0.5, ridge: 0.06, browThick: 0.7, browArch: 0.15, lash: 0.5, eyeTilt: 0.3, hood: 0.05 } },
  130704: { // Ulric Penwick, gentry: waxed, rouged and monocled at twenty-six
    g: 'chalk', r: 0.7, h: ['swept', HAIR.straw, 'metal'], b: 'handlebar', i: '#4fb0a0', m: 'mole', w: [hat('top', '#23283a', '#b0413c'), glasses('monocle')],
    f: { width: 0.97, length: 1.02, jaw: 0.92, chin: 0.7, cheek: 0.6, eyeSize: 1.02, eyeSpacing: 0.98, nose: 1.05, noseWidth: 0.78, noseShape: -0.3, mouth: 0.82, lips: 1.1, fullness: 0.6, ridge: 0.15, browThick: 0.7, browArch: 1.0, lash: 0.5, eyeTilt: 0.1, hood: 0.45 } },
  138623: { // Corra Brindle, drifter: a big frame gone hollow, watching from behind her hair
    g: 'ash', r: 0.0, h: ['long', HAIR.slate], i: '#9fc4a8', m: 'scar', e: 'brass',
    f: { width: 1.02, length: 1.05, jaw: 1.02, chin: 1.0, cheek: 1.0, eyeSize: 1.06, eyeSpacing: 1.02, nose: 1.08, noseWidth: 1.05, noseShape: 0.15, mouth: 1.02, lips: 0.95, fullness: 0.1, ridge: 0.35, browThick: 1.0, browArch: -0.2, lash: 0.3, eyeTilt: -0.45, hood: 0.5 } },
  /* the Low Water (game/quarter/people.js): glazes that have been mended, salvaged glass for eyes */
  200017: { // Marrow Tench, lock-keeper: a face like a mooring post, one brow that does all the talking
    g: 'clay', r: 0.05, h: ['cropped', HAIR.silver], i: '#7f9a86', m: 'scar', e: 'brass', w: [hat('cap', '#2f3532', '#c79a3c')],
    f: { width: 1.12, length: 1.06, jaw: 1.24, chin: 1.12, cheek: 0.8, eyeSize: 0.86, eyeSpacing: 1.06, nose: 1.16, noseWidth: 1.3, noseShape: 0.3, mouth: 1.16, lips: 0.72, fullness: 0.45, ridge: 0.6, browThick: 1.55, browArch: -0.25, lash: 0.05, eyeTilt: -0.3, hood: 0.5 } },
  200291: { // Jory Tench, lookout: all eyes, a front tooth's worth of grin, hair by candle
    g: 'tea', r: 0.2, h: ['tousled', HAIR.straw], i: '#4fb6b0', m: 'freckles', e: 'brass',
    f: { width: 0.98, length: 0.88, jaw: 0.8, chin: 0.72, cheek: 0.3, eyeSize: 1.28, eyeSpacing: 1.1, nose: 0.72, noseWidth: 1.0, noseShape: -0.95, mouth: 1.24, lips: 0.8, fullness: 0.6, ridge: 0.05, browThick: 0.95, browArch: 0.75, lash: 0.4, eyeTilt: 0.15, hood: 0 } },
  200443: { // Nettle Achterby, soup: broad, flushed with steam, gap for a laugh
    g: 'honey', r: 0.55, h: ['bun', HAIR.copper], i: '#6f9a3c', m: 'mole', w: [hat('kerchief', '#c79332', '#8a4a30')],
    f: { width: 1.16, length: 0.9, jaw: 1.04, chin: 0.86, cheek: 0.45, eyeSize: 0.98, eyeSpacing: 1.02, nose: 0.94, noseWidth: 1.35, noseShape: -0.35, mouth: 1.22, lips: 1.2, fullness: 1.0, ridge: 0.12, browThick: 1.0, browArch: 0.55, lash: 0.35, eyeTilt: -0.15, hood: 0.2 } },
  200618: { // Osric Thole, founder: singed, enormous whiskers, goggles for a hat
    g: 'umber', r: 0.0, h: ['none', HAIR.ash], b: 'muttons', i: '#d9793a', m: 'scar', e: 'brass', w: [glasses('goggles', '#8a7a5c', '#3a2a1e')],
    f: { width: 1.1, length: 1.0, jaw: 1.2, chin: 1.0, cheek: 0.4, eyeSize: 0.84, eyeSpacing: 0.98, nose: 1.26, noseWidth: 1.5, noseShape: 0.1, mouth: 1.1, lips: 0.8, fullness: 0.7, ridge: 0.8, browThick: 1.8, browArch: 0.3, lash: 0, eyeTilt: -0.45, hood: 0.45 } },
  200831: { // Mina Sexton, keeper of the hours: fine-boned, crazed glaze, a very level look
    g: 'celadon', r: 0.1, h: ['coronet', HAIR.snow], i: '#5d6fb0', w: [glasses('half', '#c9a45c')],
    f: { width: 0.88, length: 1.08, jaw: 0.78, chin: 0.98, cheek: 1.0, eyeSize: 1.08, eyeSpacing: 1.0, nose: 1.1, noseWidth: 0.78, noseShape: 0.3, mouth: 0.86, lips: 0.75, fullness: 0.05, ridge: 0.15, browThick: 0.5, browArch: 0.35, lash: 0.45, eyeTilt: 0.05, hood: 0.35 } },
  201104: { // Dob Farrow, bargee: long, damp and hopeful, a beard with things in it
    g: 'moon', r: 0.05, h: ['long', HAIR.walnut], b: 'full', i: '#4f8fa8', m: 'freckles', w: [hat('brimmed', '#3f4a44', '#b0803a')],
    f: { width: 0.92, length: 1.14, jaw: 0.9, chin: 0.9, cheek: 0.75, eyeSize: 1.06, eyeSpacing: 1.08, nose: 1.32, noseWidth: 1.0, noseShape: 0.45, mouth: 1.06, lips: 0.95, fullness: 0.15, ridge: 0.4, browThick: 1.1, browArch: 0.65, lash: 0.15, eyeTilt: -0.65, hood: 0.4 } },
};

const G = Object.keys(GLAZE), HC = Object.keys(HAIR);
const WARDROBE = {
  worker: { hair: ['cropped', 'braid', 'tousled', 'receding', 'bun', 'cloud'], hats: [['cap', 0.4], ['kerchief', 0.3]], glasses: [['goggles', 0.08]], beard: 0.55 },
  aristocrat: { hair: ['pompadour', 'swept', 'coronet', 'curls', 'bob'], hats: [['top', 0.35]], glasses: [['monocle', 0.25]], beard: 0.35 },
  soldier: { hair: ['cropped', 'braid', 'bun', 'crest'], hats: [['helmet', 0.75]], glasses: [], beard: 0.4 },
  scholar: { hair: ['receding', 'bun', 'cloud', 'long', 'swept', 'coronet'], hats: [], glasses: [['round', 0.35], ['square', 0.25], ['half', 0.2]], beard: 0.5 },
  elder: { hair: ['wisps', 'receding', 'bun', 'none', 'coronet'], hats: [['shawl', 0.35], ['kerchief', 0.2]], glasses: [['half', 0.35], ['round', 0.15]], beard: 0.7 },
  youth: { hair: ['tousled', 'ponytail', 'curls', 'bob', 'cloud', 'cropped'], hats: [['cap', 0.2], ['kerchief', 0.1]], glasses: [['round', 0.2]], beard: 0 },
  outcast: { hair: ['long', 'crest', 'none', 'tousled', 'receding'], hats: [['shawl', 0.4]], glasses: [], beard: 0.7 },
  merchant: { hair: ['curls', 'swept', 'pompadour', 'cropped', 'coronet', 'bun'], hats: [['bowler', 0.3], ['brimmed', 0.25], ['beret', 0.2], ['turban', 0.15]], glasses: [['round', 0.15]], beard: 0.5 },
};
const WORN = new Set(['hat', 'glasses']);

export function castHead(d, type, seed) {
  const r = makeRng((seed ^ 0x5bd1e995) >>> 0), f = d.face, fin = d.finish, c = CAST[seed];
  if (c) {
    Object.assign(f, c.f);
    fin.porcelain = GLAZE[c.g]; fin.lip = lipFor(fin.porcelain, c.r); fin.marks = c.m || 'none'; fin.ears = c.e || 'porcelain';
    d.hair = { style: c.h[0], color: c.h[1], finish: c.h[2] || 'lacquer', beard: c.b || 'none' };
    d.eyes.iris = c.i;
    d.outfit = d.outfit.filter((g) => !WORN.has(g.type)).concat(c.w || []);
    fin.blush = 0.15 + 0.5 * c.r;
  } else {
    if (d.eyes.iris === '#c75a4f') d.eyes.iris = '#b0703a'; // red glass reads as menace on a whole face
    const w = WARDROBE[type] || WARDROBE.worker, fem = r.next(), old = d.persona.age;
    // presentation runs along a line, not in two boxes; the ends are just easier to read
    f.ridge = Math.max(0, 0.75 - fem * 0.75 + r.range(-0.12, 0.12)); f.jaw *= 1.12 - 0.22 * fem; f.lips = 0.65 + 0.6 * fem * r.next() + 0.3 * r.next();
    f.lash = Math.max(0, fem * 0.9 - 0.1); f.browThick = 1.5 - 0.8 * fem + r.range(-0.15, 0.2); f.browArch = r.range(-0.5, 0.4) + 0.5 * fem;
    f.noseWidth = 0.75 + 0.7 * r.next() * r.next() + 0.15 * r.next(); f.noseShape = r.range(-1, 1); f.eyeTilt = r.range(-0.5, 0.7) - 0.4 * old; f.hood = 0.5 * r.next() + 0.2 * old;
    f.fullness = Math.min(1, Math.max(0, 0.2 + 0.5 * d.body.build + r.range(-0.2, 0.25))); f.cleft = r.chance(0.12) ? 0.8 : 0;
    fin.porcelain = GLAZE[r.pick(G)]; fin.lip = lipFor(fin.porcelain, type === 'aristocrat' ? 0.6 : 0.5 * fem * r.next()); fin.marks = r.pick(['none', 'none', 'none', 'freckles', 'mole', 'scar']); fin.ears = r.chance(0.2) ? 'brass' : 'porcelain';
    const col = old > 0.75 ? r.pick(['silver', 'snow', 'ash']) : r.pick(HC.filter((k) => !['silver', 'snow'].includes(k)));
    d.hair = { style: r.pick(w.hair), color: HAIR[col], finish: type === 'aristocrat' && r.chance(0.3) ? 'metal' : 'lacquer', beard: fem < 0.5 && r.chance(w.beard * 1.4) ? r.pick(old > 0.7 ? ['full', 'long', 'muttons', 'moustache', 'long'] : ['stubble', 'moustache', 'goatee', 'full', 'handlebar', 'muttons']) : 'none' };
    d.outfit = d.outfit.filter((g) => !WORN.has(g.type));
    const cloth = d.outfit[1]?.color || '#5a4a40';
    for (const [list, make] of [[w.hats, (s) => hat(s, s === 'helmet' ? '#5b6066' : cloth, '#b08d57')], [w.glasses, (s) => glasses(s, r.pick(['#c9a45c', '#8a8f94', '#b56b4a']))]]) { let x = r.next(); for (const [s, p] of list) { if ((x -= p) < 0) { d.outfit.push(make(s)); break; } } }
  }
  // brows belong to the hair, a shade deeper, unless the hair has gone white
  const b = new THREE.Color(d.hair.color).multiplyScalar(d.persona.age > 0.8 ? 0.85 : 0.6); if (b.getHSL({}).l > 0.4 && d.persona.age < 0.8) b.multiplyScalar(0.5);
  fin.brow = '#' + b.getHexString();
}
