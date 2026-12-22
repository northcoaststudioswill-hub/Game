/**
 * Who wears what. Every archetype owns a palette and a silhouette (docs/ART.md), with several
 * outfits each; dressCitizen picks one from the seed and sets the build that goes with the trade.
 */
import { makeRng } from '../core/rng.js';

const CURVED = ['Ada', 'Corra', 'Elsbeth', 'Ione', 'Lunet', 'Nadia', 'Rosamund', 'Tamsin', 'Vesna', 'Wren', 'Zélie', 'Fen', 'Kesh'];
const SQUARE = ['Bastien', 'Dmitri', 'Gaspard', 'Jory', 'Marek', 'Orrin', 'Saul', 'Ulric', 'Yusuf'];

const BRASS = '#c9a45c', STEEL = '#a7adb3', LINEN = ['#dccfb4', '#cfc6b0', '#e6dcc6', '#c4bba6'];
const g = (type, color, trim, more = {}) => ({ type, color, trim, ...more });

/** Outfit builders: (r, curved) => garments. Neighbours in the roster get neighbours in the list. */
const WARDROBE = {
  worker: [
    // smith: rolled sleeves, long leather apron, tool belt
    () => [g('shirt', '#b5ab95', '#8a7f6a', { sleeve: 'rolled', collar: 'open', fit: 'loose', pattern: 'tick', alt: '#6d7a84' }), g('trousers', '#46525c', '#2f3941', { fit: 'loose' }), g('apron', '#7a3f22', '#5a2f1c', { length: 'calf' }), g('boots', '#33271f', '#6b4a30', { height: 'ankle', toecap: 'yes' }), g('belt', '#4a3020', STEEL, { tools: 'yes' }), g('hat', '#4a5660', '#39434c', { style: 'cap' })],
    // fitter in dungarees
    () => [g('shirt', '#a5583a', '#7c3f28', { sleeve: 'rolled', collar: 'band', fit: 'regular', pattern: 'check', alt: '#7a3a26' }), g('trousers', '#4d5d6b', '#39454f', { fit: 'wide', cuffs: 'yes', patches: 'yes', alt: '#8a5a3a' }), g('bib', '#4d5d6b', '#c79d63'), g('boots', '#3a2a20', '#7a5636', { height: 'ankle' }), g('bag', '#8a5c38', '#5a3a24', { style: 'roll' }), g('hat', '#8a4a2e', '#5c3020', { style: 'cap' })],
    // mender: short rust jacket, patched elbows, satchel of parts
    () => [g('shirt', '#cfc3aa', '#8a7f6a', { collar: 'band' }), g('trousers', '#56503f', '#3f3a2f', { fit: 'loose', patches: 'yes', alt: '#7f5a3c' }), g('jacket', '#9c4f2c', '#5f2f1c', { cut: 'hip', stuff: 'cotton', patches: 'yes', alt: '#5a6a76', alt2: '#b58a4a', buttons: '#8d9298' }), g('boots', '#2f2620', '#5b4a3a', { height: 'ankle' }), g('belt', '#4a3020', STEEL, { tools: 'yes', low: 'yes' }), g('hat', '#46525c', '#39434c', { style: 'cap' })],
    // carter: braces over a striped shirt, sleeves up
    () => [g('shirt', '#d8ccb2', '#8a7f6a', { sleeve: 'rolled', collar: 'open', fit: 'loose', pattern: 'stripe', alt: '#a9603f' }), g('trousers', '#3f4a54', '#2c353d', { fit: 'loose', cuffs: 'yes' }), g('braces', '#6b3f26', BRASS), g('boots', '#3a2a20', '#7a5636', { height: 'calf', fasten: 'laces' }), g('wraps', '#cbbd9d', '#9a8c6c'), g('hat', '#6b4a34', '#4a3324', { style: 'cap' })],
  ],
  merchant: [
    // market dame: ochre bodice over a full green skirt, ledger at the hip
    (r, c) => c ? [g('shirt', '#ece0c6', '#c9b88e', { collar: 'low', puff: 'yes' }), g('waistcoat', '#c08a2e', '#6d4a16', { cut: 'bodice', pattern: 'pin', alt: '#7d5718' }), g('skirt', '#24503d', '#c79a48', { length: 'ankle', cut: 'full', tiers: 'yes' }), g('apron', '#e3d6b8', '#b0a078', { bib: 'no', length: 'knee', stuff: 'linen' }), g('stockings', '#d9cba8', '#c08a2e'), g('boots', '#3a2618', '#7a5636', { height: 'shoe' }), g('bag', '#6d3f22', '#c79a48', { style: 'ledger' }), g('hat', '#24503d', '#c08a2e', { style: 'brimmed' })]
      : WARDROBE.merchant[1](r, c),
    // coat merchant: long ochre coat with green facings and deep cuffs, breeches, brimmed hat
    () => [g('shirt', '#ece0c6', '#c9b88e', { collar: 'high' }), g('waistcoat', '#234a3a', '#c9a24a', { cut: 'long', pattern: 'dots', alt: '#b08a3c' }), g('jacket', '#bd8a34', '#1f4636', { cut: 'coat', worn: 'open', lapel: 'trim', cuffs: 'deep', edge: 'wide', buttons: BRASS }), g('trousers', '#5a4526', '#3f3019', { fit: 'breeches' }), g('stockings', '#ded2b4', '#c9a24a', { pattern: 'band', alt: '#2b5a44' }), g('boots', '#2c1d14', BRASS, { height: 'shoe' }), g('cravat', '#efe6d0', BRASS), g('hat', '#1f4636', '#c08a2e', { style: 'brimmed' })],
    // cloth trader: green fur-collared coat, checked skirt or trousers, wide sash
    (r, c) => [g('shirt', '#e3d6b8', '#b0a078', { collar: 'high' }), ...(c ? [g('skirt', '#b27a2c', '#6d4a16', { length: 'calf', pattern: 'check', alt: '#7d5a20' }), g('stockings', '#5a4526', '#3f3019')] : [g('trousers', '#6d5a34', '#4a3d22', { fit: 'loose', pattern: 'check', alt: '#4e3f22' })]), g('waistcoat', '#cfa04a', '#6d4a16', { cut: 'fitted' }), g('jacket', '#2b5a44', '#7b5a3a', { cut: 'frock', worn: 'open', cuffs: 'fur', buttons: BRASS }), g('boots', '#3f2a1c', '#7a5636', { height: 'ankle' }), g('sash', '#c08a2e', '#6d4a16'), g('hat', '#8c5f24', '#2b5a44', { style: 'beret' })],
  ],
  scholar: [
    () => [g('shirt', '#e8dcc0', '#c4b48a', { collar: 'high' }), g('waistcoat', '#c9b78c', '#7a6a42', { cut: 'long' }), g('trousers', '#2a2f45', '#1c2030', { fit: 'fitted' }), g('robe', '#262c46', '#dccb9e', { cut: 'open', hood: 'yes' }), g('boots', '#1f1a1c', '#4a3a30', { height: 'shoe' }), g('bag', '#e0d2ac', '#5a3a24', { style: 'ledger' }), g('hat', '#262c46', '#dccb9e', { style: 'beret' })],
    () => [g('shirt', '#e8dcc0', '#c4b48a', { collar: 'high' }), g('trousers', '#2a2f45', '#1c2030', { fit: 'fitted' }), g('robe', '#1f2436', '#cdb97e', { cut: 'full' }), g('sash', '#d8c69c', '#7a6a42', { style: 'waist' }), g('boots', '#1f1a1c', '#4a3a30', { height: 'ankle' })],
    (r, c) => [g('shirt', '#efe6cf', '#c4b48a', { collar: 'high' }), g('waistcoat', '#2c3350', '#cdb97e', { cut: 'double' }), ...(c ? [g('skirt', '#33395a', '#cdb97e', { length: 'ankle', cut: 'straight' })] : [g('trousers', '#33395a', '#1c2030', { fit: 'loose' })]), g('jacket', '#c7b285', '#2c3350', { cut: 'cardigan', worn: 'open', patches: 'yes', alt: '#5a3a24', stuff: 'knit' }), g('boots', '#2a201c', '#4a3a30', { height: 'ankle' }), g('bag', '#5a3a24', '#3a2618', { style: 'satchel' })],
  ],
  soldier: [
    // day watch: double-breasted gunmetal tunic, steel shoulders, oxblood half cape, keys
    () => [g('shirt', '#3a3f45', '#2a2e33', { collar: 'band' }), g('trousers', '#3a4047', '#6b1f22', { fit: 'fitted', stripe: 'yes' }), g('jacket', '#4c545c', '#6b1f22', { cut: 'tunic', cuffs: 'deep', epaulets: 'yes', buttons: BRASS }), g('armor', '#7c858d', '#b08d57'), g('boots', '#1b1817', '#3a2c26', { height: 'knee' }), g('belt', '#2a1d18', BRASS, { keys: 'yes', wide: 'yes' }), g('gloves', '#4a2422', '#2a1614', { gauntlet: 'yes' }), g('cape', '#6b1f22', '#b08d57', { style: 'half' })],
    // night watch: long cape lined in oxblood, lantern at the belt, baldric
    () => [g('shirt', '#3a3f45', '#2a2e33', { collar: 'band' }), g('trousers', '#33383e', '#6b1f22', { fit: 'fitted' }), g('jacket', '#454d55', '#7a2626', { cut: 'tunic', cuffs: 'deep', buttons: STEEL }), g('sash', '#7a2626', '#b08d57', { style: 'baldric' }), g('boots', '#1b1817', '#3a2c26', { height: 'knee', fasten: 'buckles' }), g('belt', '#2a1d18', STEEL, { lantern: 'yes', keys: 'yes', wide: 'yes' }), g('cape', '#3a4148', '#7a2626', { style: 'long' })],
  ],
  elder: [
    () => [g('shirt', '#e2dccf', '#b8ae9c', { collar: 'high' }), g('waistcoat', '#8d83a8', '#5f5878', { cut: 'fitted', pattern: 'pin', alt: '#6f668c' }), g('trousers', '#565d44', '#3f4531', { fit: 'loose' }), g('jacket', '#69734d', '#4a5236', { cut: 'cardigan', worn: 'open', stuff: 'knit', patches: 'yes', alt: '#8d7a56', buttons: '#8a6a44' }), g('scarf', '#a79dbf', '#7d739a', { style: 'wrap' }), g('boots', '#4a3a2e', '#6b5a48', { height: 'shoe' }), g('cane', '#5a3a22', BRASS)],
    () => [g('shirt', '#d9d2e0', '#a79dbf', { collar: 'high', pattern: 'dots', alt: '#a79dbf' }), g('skirt', '#5c6644', '#8d83a8', { length: 'ankle', cut: 'full' }), g('cape', '#9d93b5', '#d8d0e2', { style: 'shawl', stuff: 'knit' }), g('stockings', '#8a8474', '#5f5878'), g('boots', '#4a3a2e', '#6b5a48', { height: 'shoe' }), g('cane', '#6a4a2c', STEEL)],
    () => [g('shirt', '#e2dccf', '#b8ae9c', { collar: 'band' }), g('trousers', '#6d6680', '#4d475e', { fit: 'breeches' }), g('stockings', '#d9d2c0', '#66704a'), g('jacket', '#8a80a6', '#66704a', { cut: 'frock', worn: 'open', lapel: 'trim' }), g('waistcoat', '#66704a', '#b9ae7a', { cut: 'long' }), g('boots', '#3c2f28', BRASS, { height: 'shoe' }), g('cane', '#3a2618', BRASS)],
  ],
  youth: [
    // runner: big patched jacket, shorts, striped stockings
    () => [g('shirt', '#e6d9b8', '#b8a67c', { collar: 'open', pattern: 'stripe', alt: '#5a93ad' }), g('trousers', '#6d5a3a', '#4a3d28', { fit: 'shorts', cuffs: 'yes' }), g('stockings', '#e3d3a8', '#a83a3a', { pattern: 'band', alt: '#a83a3a' }), g('jacket', '#d39a34', '#7a4a1c', { cut: 'cropped', worn: 'open', patches: 'yes', alt: '#4f86a0', alt2: '#6a9a4e', stuff: 'cotton', buttons: '#efe6d2' }), g('boots', '#5a3a24', '#c79a48', { height: 'ankle', toecap: 'yes' }), g('hat', '#4f86a0', '#33596b', { style: 'cap' })],
    // apprentice: braces, one trouser leg patched twice
    () => [g('shirt', '#6a9a4e', '#47703a', { sleeve: 'rolled', collar: 'band', fit: 'loose' }), g('trousers', '#4f6f86', '#33495a', { fit: 'wide', patches: 'yes', cuffs: 'yes', alt: '#d39a34' }), g('braces', '#a83a3a', BRASS), g('boots', '#6b4a30', '#3a2618', { height: 'ankle' }), g('scarf', '#d9b13f', '#a83a3a', { style: 'wrap' })],
    // pinafore: short full skirt, bright stockings, cropped waistcoat
    (r, c) => [g('shirt', '#efe4c8', '#b8a67c', { collar: 'high', puff: 'yes' }), g('waistcoat', '#a83a3a', '#d9b13f', { cut: 'fitted', stuff: 'felt' }), ...(c ? [g('skirt', '#4f86a0', '#d9b13f', { length: 'knee', cut: 'full', tiers: 'yes', pattern: 'check', alt: '#3a6880' })] : [g('trousers', '#4f86a0', '#33596b', { fit: 'breeches' })]), g('stockings', '#d9b13f', '#a83a3a', { pattern: 'band', alt: '#efe4c8' }), g('boots', '#5a3a24', '#c79a48', { height: 'ankle' })],
  ],
  aristocrat: [
    (r, c) => c ? [g('shirt', '#f4efe4', '#d8c48a', { collar: 'ruff', puff: 'yes' }), g('waistcoat', '#6e1c33', '#d8b35a', { cut: 'bodice', stuff: 'velvet' }), g('skirt', '#1f2747', '#d8b35a', { length: 'ankle', cut: 'full', tiers: 'yes', stuff: 'silk' }), g('jacket', '#1c2340', '#d8b35a', { cut: 'cropped', worn: 'open', edge: 'wide', cuffs: 'deep', cuff: '#6e1c33', stuff: 'velvet' }), g('stockings', '#f0e8d8', '#d8b35a'), g('boots', '#1b1420', '#d8b35a', { height: 'shoe' }), g('gloves', '#efe9dc', '#d8b35a')]
      : [g('shirt', '#f4efe4', '#d8c48a', { collar: 'high' }), g('waistcoat', '#c9b27a', '#8a6a2c', { cut: 'double', stuff: 'silk' }), g('jacket', '#6e1c33', '#d8b35a', { cut: 'tailcoat', worn: 'open', cuffs: 'deep', cuff: '#1f2747', stuff: 'velvet' }), g('sash', '#1f2747', '#d8b35a'), g('trousers', '#1f2747', '#d8b35a', { fit: 'breeches', stuff: 'silk' }), g('stockings', '#f0e8d8', '#d8b35a'), g('boots', '#141016', '#d8b35a', { height: 'shoe' }), g('cravat', '#f6f1e6', '#d8b35a'), g('gloves', '#efe9dc', '#d8b35a')],
    () => [g('shirt', '#f4efe4', '#d8c48a', { collar: 'high' }), g('waistcoat', '#6e1c33', '#d8b35a', { cut: 'long', stuff: 'silk', pattern: 'dots', alt: '#b98a3c' }), g('jacket', '#1c2340', '#d8b35a', { cut: 'frock', worn: 'open', edge: 'wide', cuffs: 'deep', cuff: '#6e1c33', stuff: 'velvet' }), g('trousers', '#d9d0bd', '#b8a070', { fit: 'breeches' }), g('stockings', '#f0e8d8', '#d8b35a'), g('boots', '#141016', '#d8b35a', { height: 'shoe' }), g('cravat', '#f6f1e6', '#d8b35a'), g('hat', '#1c2340', '#d8b35a', { style: 'top' })],
  ],
  outcast: [
    () => [g('shirt', '#b0a896', '#7d776b', { collar: 'open', fit: 'loose' }), g('trousers', '#5f5a53', '#4f4b44', { fit: 'wide', patches: 'yes', alt: '#8f897e' }), g('jacket', '#7d776b', '#5f5a53', { cut: 'coat', worn: 'open', patches: 'yes', alt: '#a39c8e', alt2: '#5f5a53', stuff: 'wool', buttons: '#6d6a66' }), g('sash', '#a39c8e', '#77726a'), g('wraps', '#b0a896', '#7d776b'), g('boots', '#4a443c', '#6b665d', { height: 'ankle', slouch: 'yes', stuff: 'suede' })],
    () => [g('shirt', '#a39c8e', '#7d776b', { collar: 'band', fit: 'loose' }), g('trousers', '#6b665d', '#4f4b44', { fit: 'loose', patches: 'yes', alt: '#8f897e' }), g('cape', '#8a8478', '#5f5a53', { style: 'poncho', ragged: 'yes', patches: 'yes', alt: '#a8a294' }), g('scarf', '#77726a', '#5f5a53', { style: 'wrap' }), g('wraps', '#b0a896', '#7d776b'), g('boots', '#4a443c', '#6b665d', { height: 'calf', slouch: 'yes', stuff: 'suede' })],
  ],
};

/** Builds by trade, as [low, high]. */
const BUILDS = {
  worker: { height: [1.70, 1.84], build: [0.62, 0.9], shoulders: [1.08, 1.2], hips: [0.98, 1.06], belly: [0, 0.35], posture: [-0.3, 0.1], arms: [1, 1.06], hands: [1.06, 1.2] },
  merchant: { height: [1.66, 1.78], build: [0.5, 0.85], shoulders: [0.95, 1.04], hips: [1.04, 1.16], belly: [0.45, 0.95], posture: [0, 0.4], legs: [0.95, 1] },
  scholar: { height: [1.72, 1.86], build: [0.05, 0.3], shoulders: [0.88, 0.96], hips: [0.92, 1], belly: [0, 0.1], posture: [-0.5, -0.1], legs: [1, 1.05] },
  soldier: { height: [1.78, 1.9], build: [0.45, 0.65], shoulders: [1.1, 1.2], hips: [0.94, 1], belly: [0, 0], posture: [0.6, 1], legs: [1.02, 1.07] },
  elder: { height: [1.6, 1.7], build: [0.2, 0.45], shoulders: [0.88, 0.96], hips: [1, 1.1], belly: [0.15, 0.45], posture: [-0.95, -0.65], legs: [0.95, 0.99] },
  youth: { height: [1.42, 1.56], build: [0.02, 0.25], shoulders: [0.86, 0.94], hips: [0.9, 0.98], belly: [0, 0], posture: [0, 0.4], legs: [0.98, 1.04], head: [1.1, 1.12] },
  aristocrat: { height: [1.78, 1.9], build: [0.2, 0.42], shoulders: [0.98, 1.06], hips: [0.92, 1], belly: [0, 0.2], posture: [0.7, 1], legs: [1.03, 1.08] },
  outcast: { height: [1.76, 1.88], build: [0.0, 0.2], shoulders: [0.94, 1.02], hips: [0.9, 1], belly: [0, 0], posture: [-0.7, -0.4], legs: [1.02, 1.06] },
};

export function dressCitizen(d, type, seed) {
  const r = makeRng((seed ^ 0x5eed) >>> 0), first = d.name.split(' ')[0];
  const fig = CURVED.includes(first) ? 0.75 + r.next() * 0.2 : SQUARE.includes(first) ? 0.08 + r.next() * 0.17 : 0.4 + r.next() * 0.3;
  const curved = fig > 0.5, b = d.body, B = BUILDS[type] || BUILDS.worker;
  for (const [k, [lo, hi]] of Object.entries(B)) b[k] = r.range(lo, hi);
  if (curved) { b.height -= 0.06; b.build *= 0.8; b.shoulders *= 0.95; b.hips *= 1.04; }
  if (type === 'youth') b.height = Math.max(1.45, b.height);
  b.figure = fig; b.torso = 0.97 + r.next() * 0.06; if (!B.head) b.head = 0.98 + r.next() * 0.05;
  const list = WARDROBE[type] || WARDROBE.worker;
  d.outfit = list[Math.floor(seed / 7919) % list.length](r, curved).filter(Boolean);
  // small personal differences in the linen
  const shirt = d.outfit.find((x) => x.type === 'shirt');
  if (shirt && !shirt.pattern && type !== 'soldier' && type !== 'outcast' && r.chance(0.4)) shirt.color = r.pick(LINEN);
  return d;
}

/** Dressed by hand: the courier, the mechanic and the lord. */
export const HAND_DRESSED = {
  ilse: [
    g('shirt', '#efe6d2', '#b8925a', { collar: 'high', fit: 'fitted' }),
    g('waistcoat', '#6a3558', '#c49a5a', { cut: 'fitted', pattern: 'herring', alt: '#542745' }),
    g('trousers', '#4a2b42', '#38202f', { fit: 'fitted' }),
    g('jacket', '#165a64', '#c49a5a', { cut: 'courier', yoke: 'yes', lining: '#7a3a62', cuffs: 'deep', cuff: '#6a3558', trim2: '#c49a5a', buttons: '#d0a660' }),
    g('belt', '#5a3a24', '#d0a660'),
    g('boots', '#6b4128', '#3f2718', { height: 'knee', cuff: 'yes', fasten: 'buckles' }),
    g('scarf', '#f0694c', '#ffd9a0', { style: 'long' }),
    g('bag', '#94602f', '#5a3a1e', { style: 'satchel' }),
  ],
  brann: [
    g('shirt', '#c2b79c', '#8a7f6a', { sleeve: 'rolled', collar: 'open', fit: 'loose', pattern: 'stripe', alt: '#7d8b94' }),
    g('trousers', '#3f4a52', '#2f3941', { fit: 'loose' }),
    g('apron', '#74401f', '#4f2b1a', { length: 'calf' }),
    g('boots', '#2b2420', '#6b4a30', { height: 'ankle', toecap: 'yes' }),
    g('belt', '#3a2a20', '#a7adb3', { tools: 'yes' }),
    g('hat', '#4a4640', '#5b5a52', { style: 'cap' }),
  ],
  casimir: [
    g('shirt', '#f4efe4', '#d8c48a', { collar: 'high' }),
    g('waistcoat', '#6e1c33', '#d8b35a', { cut: 'long', stuff: 'silk', pattern: 'pin', alt: '#a8523f' }),
    g('jacket', '#1b2140', '#d8b35a', { cut: 'tailcoat', worn: 'open', cuffs: 'deep', cuff: '#6e1c33', stuff: 'velvet', trim2: '#d8b35a' }),
    g('trousers', '#d9d0bd', '#b8a070', { fit: 'fitted' }),
    g('boots', '#141214', '#d8b35a', { height: 'knee' }),
    g('gloves', '#efe9dc', '#d8b35a'),
    g('cravat', '#f6f1e6', '#d8b35a'),
    g('sash', '#7c2340', '#d8b35a'),
  ],
};
