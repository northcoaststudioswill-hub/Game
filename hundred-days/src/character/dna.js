/**
 * Character DNA: the complete, serializable description of a citizen's
 * physical form, finish, outfit, persona and condition.
 *
 * The simulation owns DNA; the renderer only reads it. A citizen's look is a
 * pure function of their DNA, so appearance changes (sold ornaments, cheap
 * replacement parts, a repaired face) are DNA edits followed by a rebuild.
 *
 * All numeric body/face values are multipliers around 1 (or 0..1 sliders)
 * and are clamped by `sanitizeDNA` so imported configs cannot produce
 * broken anatomy.
 */
import { makeRng } from '../core/rng.js';
import { castHead } from './casting.js';
import { dressCitizen, HAND_DRESSED } from './wardrobe.js';

export const DNA_VERSION = 1;

/** Slider metadata used by both the sanitizer and the Laboratory UI. */
export const BODY_RANGES = {
  height:    { min: 1.45, max: 2.0,  step: 0.01, label: 'Height (m)' },
  build:     { min: 0,    max: 1,    step: 0.01, label: 'Build (slender to broad)' },
  shoulders: { min: 0.8,  max: 1.3,  step: 0.01, label: 'Shoulder width' },
  torso:     { min: 0.85, max: 1.15, step: 0.01, label: 'Torso length' },
  arms:      { min: 0.88, max: 1.12, step: 0.01, label: 'Arm length' },
  legs:      { min: 0.88, max: 1.12, step: 0.01, label: 'Leg length' },
  hands:     { min: 0.8,  max: 1.25, step: 0.01, label: 'Hand size' },
  head:      { min: 0.9,  max: 1.12, step: 0.01, label: 'Head size' },
  hips:      { min: 0.8,  max: 1.25, step: 0.01, label: 'Hip width' },
  figure:    { min: 0,    max: 1,    step: 0.01, label: 'Figure (square to curved)' },
  belly:     { min: 0,    max: 1,    step: 0.01, label: 'Paunch' },
  posture:   { min: -1,   max: 1,    step: 0.01, label: 'Posture (slouch to upright)' },
};

export const FACE_RANGES = {
  width:      { min: 0.85, max: 1.15, step: 0.01, label: 'Face width' },
  length:     { min: 0.88, max: 1.12, step: 0.01, label: 'Face length' },
  jaw:        { min: 0.7,  max: 1.25, step: 0.01, label: 'Jaw width' },
  chin:       { min: 0.6,  max: 1.4,  step: 0.01, label: 'Chin prominence' },
  cheek:      { min: 0,    max: 1,    step: 0.01, label: 'Cheekbones' },
  eyeSize:    { min: 0.8,  max: 1.25, step: 0.01, label: 'Eye size' },
  eyeSpacing: { min: 0.85, max: 1.15, step: 0.01, label: 'Eye spacing' },
  browHeight: { min: -1,   max: 1,    step: 0.01, label: 'Brow height' },
  nose:       { min: 0.6,  max: 1.4,  step: 0.01, label: 'Nose length' },
  mouth:      { min: 0.8,  max: 1.2,  step: 0.01, label: 'Mouth width' },
  fullness:   { min: 0,    max: 1,    step: 0.01, label: 'Gaunt to full' },
  ridge:      { min: 0,    max: 1,    step: 0.01, label: 'Brow ridge' },
  lips:       { min: 0.5,  max: 1.6,  step: 0.01, label: 'Lip fullness' },
  noseWidth:  { min: 0.7,  max: 1.5,  step: 0.01, label: 'Nose width' },
  noseShape:  { min: -1,   max: 1,    step: 0.01, label: 'Nose (snub to hooked)' },
  eyeTilt:    { min: -1,   max: 1,    step: 0.01, label: 'Eye tilt' },
  hood:       { min: 0,    max: 1,    step: 0.01, label: 'Heavy lids' },
  lash:       { min: 0,    max: 1,    step: 0.01, label: 'Lashes' },
  browThick:  { min: 0.4,  max: 1.8,  step: 0.01, label: 'Brow weight' },
  browArch:   { min: -1,   max: 1,    step: 0.01, label: 'Brow arch' },
  cleft:      { min: 0,    max: 1,    step: 0.01, label: 'Cleft chin' },
};
/** The first ten sliders, in the order randomCitizen has always rolled them (so old seeds keep their names and clothes). */
const ROLLED_FACE = ['width', 'length', 'jaw', 'chin', 'cheek', 'eyeSize', 'eyeSpacing', 'browHeight', 'nose', 'mouth'];

export const PERSONA_RANGES = {
  confidence: { min: 0, max: 1, step: 0.01, label: 'Confidence' },
  vigor:      { min: 0, max: 1, step: 0.01, label: 'Vigor' },
  anxiety:    { min: 0, max: 1, step: 0.01, label: 'Anxiety' },
  discipline: { min: 0, max: 1, step: 0.01, label: 'Discipline' },
  grace:      { min: 0, max: 1, step: 0.01, label: 'Grace' },
  age:        { min: 0, max: 1, step: 0.01, label: 'Age (young to elder)' },
};

export const CONDITION_RANGES = {
  energy: { min: 0.05, max: 1, step: 0.01, label: 'Energy reserve' },
  legDamage: { min: 0, max: 1, step: 0.01, label: 'Left knee damage' },
  armDamage: { min: 0, max: 1, step: 0.01, label: 'Right arm damage' },
  wear: { min: 0, max: 1, step: 0.01, label: 'Material wear' },
};

export const METALS = ['brass', 'gold', 'copper', 'steel', 'iron', 'gunmetal'];
export const HAIR_STYLES = ['none', 'bob', 'swept', 'crest', 'braid', 'cropped', 'bun', 'curls', 'long', 'receding', 'tousled', 'pompadour', 'coronet', 'ponytail', 'cloud', 'wisps'];
const ROLLED_HAIR = HAIR_STYLES.slice(0, 6);
export const BEARD_STYLES = ['none', 'stubble', 'moustache', 'handlebar', 'goatee', 'full', 'long', 'muttons'];
export const HAIR_FINISH = ['lacquer', 'metal'];
export const MARKS = ['none', 'freckles', 'mole', 'scar'];
export const EARS = ['porcelain', 'brass'];
export const PAINT_STYLES = ['none', 'tears', 'filigree', 'soot', 'guild', 'rouge'];
export const REPAIR_STYLES = ['none', 'gold', 'brass', 'staples'];

/**
 * Garment catalog. `params` lists editable options (first entry is default).
 * The clothing module implements one builder per type.
 */
export const GARMENTS = {
  shirt:     { slot: 'under',  label: 'Shirt / blouse', params: { sleeve: ['long', 'rolled', 'short'], collar: ['high', 'open', 'band', 'ruff', 'low'], fit: ['regular', 'fitted', 'loose'], puff: ['no', 'yes'] } },
  waistcoat: { slot: 'mid',    label: 'Waistcoat / bodice', params: { cut: ['fitted', 'long', 'double', 'bodice'], lapel: ['no', 'yes'] } },
  jacket:    { slot: 'outer',  label: 'Jacket / coat', params: { cut: ['cropped', 'hip', 'frock', 'tailcoat', 'coat', 'courier', 'tunic', 'cardigan'], worn: ['closed', 'open'], lapel: ['plain', 'trim'], cuffs: ['plain', 'deep', 'fur'], edge: ['fine', 'wide'], patches: ['no', 'yes'], epaulets: ['no', 'yes'], yoke: ['no', 'yes'], belted: ['no', 'yes'] } },
  robe:      { slot: 'outer',  label: 'Scholar robe', params: { cut: ['full', 'open'], hood: ['no', 'yes'] } },
  trousers:  { slot: 'legs',   label: 'Trousers', params: { fit: ['fitted', 'loose', 'wide', 'breeches', 'shorts'], cuffs: ['no', 'yes'], stripe: ['no', 'yes'], patches: ['no', 'yes'] } },
  skirt:     { slot: 'legs2',  label: 'Skirt', params: { length: ['calf', 'knee', 'ankle'], cut: ['straight', 'full'], tiers: ['no', 'yes'] } },
  stockings: { slot: 'hose',   label: 'Stockings', params: {} },
  bib:       { slot: 'bib',    label: 'Dungaree bib', params: {} },
  braces:    { slot: 'braces', label: 'Braces', params: {} },
  apron:     { slot: 'over',   label: 'Work apron', params: { length: ['knee', 'calf'], bib: ['yes', 'no'] } },
  boots:     { slot: 'feet',   label: 'Boots and shoes', params: { height: ['calf', 'ankle', 'knee', 'shoe'], cuff: ['no', 'yes'], fasten: ['plain', 'laces', 'buckles'], toecap: ['no', 'yes'], slouch: ['no', 'yes'] } },
  gloves:    { slot: 'hands',  label: 'Gloves', params: { gauntlet: ['no', 'yes'] } },
  wraps:     { slot: 'wraps',  label: 'Forearm wraps', params: {} },
  scarf:     { slot: 'neck',   label: 'Scarf', params: { style: ['long', 'wrap'] } },
  cravat:    { slot: 'neck2',  label: 'Cravat', params: {} },
  belt:      { slot: 'waist',  label: 'Belt', params: { tools: ['no', 'yes'], keys: ['no', 'yes'], lantern: ['no', 'yes'], wide: ['no', 'yes'], low: ['no', 'yes'] } },
  sash:      { slot: 'sash',   label: 'Sash', params: { style: ['waist', 'baldric'] } },
  cape:      { slot: 'cape',   label: 'Cape / shawl', params: { style: ['shawl', 'half', 'poncho', 'long'], ragged: ['no', 'yes'], patches: ['no', 'yes'] } },
  bag:       { slot: 'bag',    label: 'Carried bag', params: { style: ['satchel', 'ledger', 'roll'] } },
  cane:      { slot: 'cane',   label: 'Walking stick', params: {} },
  hat:       { slot: 'head',   label: 'Hat', params: { style: ['cap', 'top', 'brimmed', 'beret', 'bowler', 'helmet', 'kerchief', 'shawl', 'turban', 'bonnet'] } },
  glasses:   { slot: 'eyes',   label: 'Spectacles', params: { style: ['round', 'half', 'square', 'monocle', 'goggles'] } },
  armor:     { slot: 'over2',  label: 'Plate harness', params: {} },
};
/** Optional looks any garment may carry: a pattern in a second colour, and what it is made of. */
export const PATTERNS = ['none', 'stripe', 'check', 'pin', 'tick', 'herring', 'dots', 'band'];
export const STUFFS = ['linen', 'cotton', 'wool', 'felt', 'velvet', 'silk', 'knit', 'leather', 'suede', 'polish'];

function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function clampGroup(obj, ranges, defaults) {
  const out = {};
  for (const k of Object.keys(ranges)) {
    const v = Number(obj?.[k]);
    out[k] = Number.isFinite(v) ? clamp(v, ranges[k].min, ranges[k].max) : defaults[k];
  }
  return out;
}
const HEX = /^#[0-9a-fA-F]{6}$/;
const col = (v, d) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : d);
const oneOf = (v, list) => (list.includes(v) ? v : list[0]);

export function defaultDNA() {
  return {
    version: DNA_VERSION,
    id: 'citizen',
    name: 'Unnamed Citizen',
    role: 'citizen',
    seed: 1,
    body: { height: 1.74, build: 0.4, shoulders: 1, torso: 1, arms: 1, legs: 1, hands: 1, head: 1, hips: 1, figure: 0.4, belly: 0, posture: 0 },
    face: { width: 1, length: 1, jaw: 1, chin: 1, cheek: 0.5, eyeSize: 1, eyeSpacing: 1, browHeight: 0, nose: 1, mouth: 1, fullness: 0.5, ridge: 0.35, lips: 1, noseWidth: 1, noseShape: 0, eyeTilt: 0.15, hood: 0.2, lash: 0.4, browThick: 1, browArch: 0.2, cleft: 0 },
    finish: {
      porcelain: '#efe8dc', gloss: 0.7, metal: 'brass', frame: '#3a3430',
      paint: 'none', paintColor: '#3b5b8c', blush: 0.25, lip: '#9c4a46', brow: '#3a2a22',
      cracks: 0, repairs: 'none', marks: 'none', ears: 'porcelain',
    },
    eyes: { iris: '#4fa3c7' },
    hair: { style: 'none', color: '#2a2220', beard: 'none', finish: 'lacquer' },
    outfit: [],
    persona: { confidence: 0.5, vigor: 0.5, anxiety: 0.3, discipline: 0.5, grace: 0.5, age: 0.3 },
    condition: { energy: 1, legDamage: 0, armDamage: 0, wear: 0.2 },
  };
}

/** Clamp and fill every field. Accepts partial / older / hostile input. */
export function sanitizeDNA(input) {
  const d = defaultDNA();
  const src = input && typeof input === 'object' ? input : {};
  const out = {
    version: DNA_VERSION,
    id: typeof src.id === 'string' ? src.id.slice(0, 40) : d.id,
    name: typeof src.name === 'string' ? src.name.slice(0, 60) : d.name,
    role: typeof src.role === 'string' ? src.role.slice(0, 30) : d.role,
    seed: Number.isFinite(src.seed) ? src.seed >>> 0 : d.seed,
    body: clampGroup(src.body, BODY_RANGES, d.body),
    face: clampGroup(src.face, FACE_RANGES, d.face),
    persona: clampGroup(src.persona, PERSONA_RANGES, d.persona),
    condition: clampGroup(src.condition, CONDITION_RANGES, d.condition),
  };
  const f = src.finish || {};
  out.finish = {
    porcelain: col(f.porcelain, d.finish.porcelain),
    gloss: clamp(Number(f.gloss ?? d.finish.gloss) || 0, 0, 1),
    metal: oneOf(f.metal, METALS),
    frame: col(f.frame, d.finish.frame),
    paint: oneOf(f.paint, PAINT_STYLES),
    paintColor: col(f.paintColor, d.finish.paintColor),
    blush: clamp(Number(f.blush ?? d.finish.blush) || 0, 0, 1),
    lip: col(f.lip, d.finish.lip),
    brow: col(f.brow, d.finish.brow),
    cracks: clamp(Number(f.cracks) || 0, 0, 1),
    repairs: oneOf(f.repairs, REPAIR_STYLES),
    marks: oneOf(f.marks, MARKS),
    ears: oneOf(f.ears, EARS),
  };
  out.eyes = { iris: col(src.eyes?.iris, d.eyes.iris) };
  out.hair = { style: oneOf(src.hair?.style, HAIR_STYLES), color: col(src.hair?.color, d.hair.color), beard: oneOf(src.hair?.beard, BEARD_STYLES), finish: oneOf(src.hair?.finish, HAIR_FINISH) };
  const seen = new Set();
  out.outfit = [];
  for (const g of Array.isArray(src.outfit) ? src.outfit : []) {
    const def = GARMENTS[g?.type];
    if (!def || seen.has(def.slot)) continue;
    seen.add(def.slot);
    const item = { type: g.type, color: col(g.color, '#6b5a48'), trim: col(g.trim, '#b08d57') };
    for (const [p, opts] of Object.entries(def.params)) item[p] = oneOf(g[p], opts);
    if (PATTERNS.includes(g.pattern) && g.pattern !== 'none') item.pattern = g.pattern;
    if (STUFFS.includes(g.stuff)) item.stuff = g.stuff;
    for (const k of ['alt', 'alt2', 'buttons', 'cuff', 'trim2', 'lining']) if (typeof g[k] === 'string' && HEX.test(g[k])) item[k] = g[k].toLowerCase();
    out.outfit.push(item);
  }
  return out;
}

export function hasGarment(dna, type) { return dna.outfit.find((g) => g.type === type); }

/* ------------------------------------------------------------------------ */
/* The three foundational characters (Phase A quality gate).                */
/* ------------------------------------------------------------------------ */

export const PRESETS = {
  ilse: sanitizeDNA({
    id: 'ilse', name: 'Ilse Varrow', role: 'Courier of the Commons', seed: 1117,
    body: { height: 1.7, build: 0.12, shoulders: 0.94, torso: 0.98, arms: 1.0, legs: 1.05, hands: 0.94, head: 1.02, hips: 0.98, figure: 0.85, belly: 0, posture: 0.3 },
    face: { width: 0.92, length: 1.04, jaw: 0.82, chin: 0.9, cheek: 0.75, eyeSize: 1.12, eyeSpacing: 1.02, browHeight: 0.3, nose: 0.9, mouth: 0.95, fullness: 0.42, ridge: 0.12, lips: 1.08, noseWidth: 0.82, noseShape: -0.35, eyeTilt: 0.3, hood: 0.22, lash: 0.65, browThick: 0.75, browArch: 0.6, cleft: 0 },
    finish: { porcelain: '#e4d0bc', gloss: 0.75, metal: 'copper', frame: '#3b2f2a', paint: 'tears', paintColor: '#355a8f', blush: 0.4, lip: '#b0605c', brow: '#2b211d', cracks: 0.1, repairs: 'gold' },
    eyes: { iris: '#5ab0d6' },
    hair: { style: 'bob', color: '#33232a' },
    outfit: HAND_DRESSED.ilse,
    persona: { confidence: 0.55, vigor: 0.8, anxiety: 0.35, discipline: 0.45, grace: 0.75, age: 0.25 },
    condition: { energy: 0.92, legDamage: 0, armDamage: 0, wear: 0.15 },
  }),
  brann: sanitizeDNA({
    id: 'brann', name: 'Brann Okafor-Hale', role: 'Mechanic, Iron Quarter', seed: 2203,
    body: { height: 1.8, build: 0.95, shoulders: 1.24, torso: 0.96, arms: 1.02, legs: 0.93, hands: 1.2, head: 1.0, hips: 1.06, figure: 0.08, belly: 0.55, posture: -0.2 },
    face: { width: 1.12, length: 0.96, jaw: 1.22, chin: 1.15, cheek: 0.3, eyeSize: 0.9, eyeSpacing: 0.96, browHeight: -0.4, nose: 1.1, mouth: 1.1, fullness: 0.68, ridge: 0.65, lips: 1.25, noseWidth: 1.35, noseShape: 0.05, eyeTilt: -0.15, hood: 0.3, lash: 0.05, browThick: 1.45, browArch: -0.1, cleft: 0 },
    finish: { porcelain: '#93644a', gloss: 0.35, metal: 'steel', frame: '#2b2c2e', paint: 'soot', paintColor: '#2a2522', blush: 0.05, lip: '#7b4a3a', brow: '#1d1a18', cracks: 0.55, repairs: 'staples', ears: 'brass' },
    eyes: { iris: '#e0a040' },
    hair: { style: 'cropped', color: '#2c2a2a', beard: 'full' },
    outfit: HAND_DRESSED.brann,
    persona: { confidence: 0.6, vigor: 0.55, anxiety: 0.25, discipline: 0.55, grace: 0.2, age: 0.55 },
    condition: { energy: 0.7, legDamage: 0.15, armDamage: 0, wear: 0.7 },
  }),
  casimir: sanitizeDNA({
    id: 'casimir', name: 'Casimir Vantreuil', role: 'Lord Assessor of Crown Hill', seed: 3301,
    body: { height: 1.83, build: 0.4, shoulders: 1.02, torso: 1.02, arms: 1, legs: 1.03, hands: 0.98, head: 1, hips: 0.95, figure: 0.15, belly: 0, posture: 0.85 },
    face: { width: 0.98, length: 1.08, jaw: 1.02, chin: 1.25, cheek: 0.85, eyeSize: 0.95, eyeSpacing: 0.98, browHeight: 0.15, nose: 1.22, mouth: 0.92, fullness: 0.22, ridge: 0.5, lips: 0.75, noseWidth: 0.85, noseShape: 0.55, eyeTilt: 0.1, hood: 0.4, lash: 0.12, browThick: 1.05, browArch: 0.35, cleft: 0.7 },
    finish: { porcelain: '#ebe4d8', gloss: 0.95, metal: 'gold', frame: '#3a2f24', paint: 'filigree', paintColor: '#c8a046', blush: 0.12, lip: '#b07a70', brow: '#6e675e', cracks: 0, repairs: 'none' },
    eyes: { iris: '#7a5cc4' },
    hair: { style: 'swept', color: '#e8e2d4' },
    outfit: HAND_DRESSED.casimir,
    persona: { confidence: 0.95, vigor: 0.45, anxiety: 0.1, discipline: 0.8, grace: 0.95, age: 0.6 },
    condition: { energy: 1, legDamage: 0, armDamage: 0, wear: 0.02 },
  }),
};

/* ------------------------------------------------------------------------ */
/* Procedural citizens: proves the system scales beyond hand-authored ones. */
/* ------------------------------------------------------------------------ */

const FIRST = ['Ada', 'Bastien', 'Corra', 'Dmitri', 'Elsbeth', 'Fen', 'Gaspard', 'Hollis', 'Ione', 'Jory', 'Kesh', 'Lunet', 'Marek', 'Nadia', 'Orrin', 'Pell', 'Quill', 'Rosamund', 'Saul', 'Tamsin', 'Ulric', 'Vesna', 'Wren', 'Yusuf', 'Zélie'];
const LAST = ['Ashgrove', 'Brindle', 'Coil', 'Dunmore', 'Ember', 'Fallow', 'Gearing', 'Hask', 'Ivory', 'Lattimer', 'Marrow', 'Norrell', 'Penwick', 'Quarry', 'Rook', 'Sallow', 'Tallis', 'Underhill', 'Voss', 'Whitlock'];
const FABRIC = ['#6b5a48', '#3f4a52', '#5a3d45', '#3d5a6c', '#7a6a3a', '#4a5a3a', '#8a8f86', '#2f3340', '#7b3a2e', '#a89a80', '#46303a', '#5c6670'];
const PORC = ['#efe8dc', '#f6f1e8', '#e2d9c8', '#d6cfc2', '#ece2d0', '#c9c3b8', '#f3ece6', '#ddd3cc'];
const IRIS = ['#4fa3c7', '#e0a040', '#7a5cc4', '#5ab07a', '#c75a4f', '#d0d070', '#6fc4c0'];

/** Social archetypes are starting points only; see brief section 4. */
export const ARCHETYPES = ['worker', 'aristocrat', 'soldier', 'scholar', 'elder', 'youth', 'outcast', 'merchant'];

export function randomCitizen(seed, archetype) {
  const r = makeRng(seed);
  const type = archetype || r.pick(ARCHETYPES);
  const d = defaultDNA();
  d.seed = seed >>> 0;
  d.id = 'c' + seed;
  d.name = r.pick(FIRST) + ' ' + r.pick(LAST);
  d.role = type;
  const b = d.body, f = d.face, p = d.persona, fin = d.finish;
  b.height = 1.62 + r.next() * 0.3; b.build = r.next(); b.shoulders = 0.9 + r.next() * 0.25;
  b.torso = 0.92 + r.next() * 0.16; b.arms = 0.95 + r.next() * 0.1; b.legs = 0.94 + r.next() * 0.12;
  b.hands = 0.9 + r.next() * 0.25; b.hips = 0.88 + r.next() * 0.25; b.posture = r.range(-0.4, 0.6);
  for (const k of ROLLED_FACE) {
    const rg = FACE_RANGES[k];
    f[k] = rg.min + (rg.max - rg.min) * (0.2 + 0.6 * r.next());
  }
  for (const k of Object.keys(p)) p[k] = r.next();
  fin.porcelain = r.pick(PORC); fin.gloss = 0.3 + r.next() * 0.6; fin.metal = r.pick(METALS);
  fin.paint = r.pick(PAINT_STYLES); fin.paintColor = r.pick(FABRIC); fin.blush = r.next() * 0.4;
  d.eyes.iris = r.pick(IRIS);
  d.hair.style = r.pick(ROLLED_HAIR); d.hair.color = r.pick(['#22191a', '#3b3632', '#e8e2d4', '#6a4a30', '#2a3340']);
  const c = d.condition;
  switch (type) {
    case 'aristocrat':
      fin.porcelain = '#fbf8f3'; fin.gloss = 0.95; fin.metal = r.pick(['gold', 'brass']); fin.paint = r.pick(['filigree', 'rouge']);
      p.confidence = 0.7 + r.next() * 0.3; p.grace = 0.7 + r.next() * 0.3; b.posture = 0.6 + r.next() * 0.4; c.wear = r.next() * 0.1;
      break;
    case 'worker':
      b.build = 0.6 + r.next() * 0.4; fin.metal = r.pick(['steel', 'iron', 'gunmetal']); fin.gloss = 0.3; fin.paint = r.pick(['none', 'soot']);
      c.wear = 0.4 + r.next() * 0.5; fin.cracks = r.next() * 0.6; fin.repairs = r.pick(['staples', 'brass']);
      break;
    case 'soldier':
      b.build = 0.5 + r.next() * 0.4; p.discipline = 0.75 + r.next() * 0.25; b.posture = 0.5 + r.next() * 0.5; fin.metal = 'gunmetal';
      break;
    case 'scholar':
      p.grace = 0.5 + r.next() * 0.3; p.vigor = 0.3 + r.next() * 0.3;
      break;
    case 'elder':
      p.age = 0.85 + r.next() * 0.15; b.posture = -0.4 - r.next() * 0.5; c.wear = 0.6 + r.next() * 0.3; fin.cracks = 0.4 + r.next() * 0.5; fin.repairs = r.pick(['gold', 'brass']);
      break;
    case 'youth':
      b.height = 1.45 + r.next() * 0.15; b.build = r.next() * 0.5; b.head = 1.08 + r.next() * 0.04; p.age = 0; p.vigor = 0.8 + r.next() * 0.2; c.wear = r.next() * 0.2; fin.paint = 'none';
      break;
    case 'outcast':
      c.wear = 0.8 + r.next() * 0.2; c.energy = 0.25 + r.next() * 0.35; fin.cracks = 0.6 + r.next() * 0.4; fin.repairs = 'staples'; fin.metal = 'iron'; p.anxiety = 0.6 + r.next() * 0.4; b.posture = -0.6;
      break;
    case 'merchant':
      p.confidence = 0.5 + r.next() * 0.4;
      break;
  }
  dressCitizen(d, type, d.seed);
  castHead(d, type, seed);
  return sanitizeDNA(d);
}

export function cloneDNA(d) { return sanitizeDNA(JSON.parse(JSON.stringify(d))); }
