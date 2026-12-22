// The people from before the Spire, for the memories Kael opens in his room (game/recall.js).
//
// Canon gives names, places and a few marks (Seren's band, Mara's bun and apron, Ivo's goggles, Celestine's white
// and gold and the scar at her hairline, the Wardens' steel and halberds, Brand's baton and beard, Ilse's grey).
// The colours below are the old game's (sootborn), carried over. Every build, face and cut of cloth is PROVISIONAL:
// ours, and free to change without touching the builder. The working clothes (vests, braces, neckerchiefs, sleeves
// rolled to the forearm) are ours too: Tier Six dresses for heat and grease.
import { KAEL, VANT } from './defs.js';

const civ = { plate: false, belt: true };   // working clothes: no plate, a belt. Out of plate the shirt is the `under` colour
const plain = { cadence: 1, stride: 1, stance: 1, guardHigh: 1, lean: 0, bounce: 0.6, anticipation: 1, recovery: 1, turn: 1, formal: 0.3, confidence: 0.7, nerves: 0.1 };

// Kael before the Gilding: a valve tech on Tier Six. Shorter (the Gilding lengthened his bones), dark-eyed,
// red-brown hair worn short and rough, bare hands. Canon colours from the old game.
export const KAEL_BEFORE = { ...KAEL, name: 'Kael', canon: 'Kael Brennick, valve tech, Tier Six, Crew Three. Before the Gilding. Look provisional.', provisional: true,
  height: 1.76, skin: '#c48a64', lip: '#9a6450',
  build: { ...KAEL.build, leg: 1.0, torso: 1.0, head: 1.08 },
  face: { ...KAEL.face, iris: '#4a3020', browCol: '#3a1c10', eyeSharp: 0.4, lidOpen: 0.74 },
  hair: { style: 'crop', cut: 'rough', color: '#6a2e18', seed: 31 },
  palette: { ...KAEL.palette, cloth: '#3d5a6a', under: '#3d5a6a', leather: '#3d2a1e', boot: '#2b2019' },
  gloved: false, gear: { ...civ, braces: true, cuffs: true },
  move: { ...KAEL.move, formal: 0.1, confidence: 0.9 } };

// Two years after the furnace, in Brand's pump room: Gilded now (the height, the gold, the eyes), in a work shirt,
// the ram on his arm and a plain blade. The hook comes later. No gloves: that is the point of the lesson.
export const KAEL_DRILL = { ...KAEL, name: 'Kael', canon: 'Kael, two and a half years after the furnace. The pit. No gloves. Dress provisional.', provisional: true,
  palette: { ...KAEL.palette, cloth: '#4e4842', under: '#4e4842' },
  gloved: false,
  gear: { ...civ, cuffs: true, ram: 'L', sword: { len: 0.8, width: 0.026, guard: 0.14 } } };

// Seren Holloway, Crew Three. Painter of suns. Canon colours, long dark hair under her band; build and face ours.
export const SEREN = { name: 'Seren', canon: 'Seren Holloway, Crew Three. Look provisional.', provisional: true,
  height: 1.68,
  build: { shoulders: 0.184, chest: 0.94, waist: 0.82, hipW: 1.02, depth: 0.94, muscle: 0.84, thigh: 1.0, calf: 0.96, neckW: 0.84, neck: 1.06, hand: 0.92, head: 1.05, torso: 0.98, leg: 1.02, arm: 0.98 },
  skin: '#9a6448', lip: '#7a463a',
  face: { jaw: 0.9, chin: 0.94, cheek: 1.08, narrow: 1.0, faceLen: 0.98, eyeSize: 1.1, eyeSpacing: 1.0, eyeTilt: 4, eyeSharp: 0.45, lidOpen: 0.76, nose: 0.94, mouth: 1.0, brow: 0.0006, browAsym: 2, browAngle: 0.6, browArch: 1.1, browThick: 0.9, smile: 0.3, lash: 1.35, iris: '#3a2418', irisSize: 0.58, browCol: '#1e1416' },
  hair: { style: 'long', color: '#1e1416', band: true, seed: 17, line: 0.12, len: 0.22 },
  palette: { plate: '#bdb4a2', gilt: '#c8a050', cloth: '#6a3a4a', under: '#6a3a4a', leather: '#3a2a20', glove: '#2f231c', boot: '#2a1f18', bronze: '#9a6636', steel: '#b8bcc2', scarf: '#c8a050' },
  gloved: false, gear: { ...civ, scarf: true, cuffs: true },
  move: { ...plain, confidence: 0.95 } };

// Mara: Crew Three's foreman. Grey hair in a bun, an apron. Older than all of them.
export const MARA = { name: 'Mara', canon: 'Mara, foreman of Crew Three. Look provisional.', provisional: true,
  height: 1.63,
  build: { shoulders: 0.19, chest: 1.0, waist: 0.98, hipW: 1.04, depth: 1.02, muscle: 0.92, thigh: 1.02, calf: 1.0, neckW: 0.96, hand: 1.02, head: 1.04, torso: 1.0, leg: 0.96, arm: 1.0 },
  skin: '#a86e4e', lip: '#80503e',
  face: { jaw: 1.0, chin: 0.98, cheek: 1.02, narrow: 1.0, faceLen: 1.02, eyeSize: 0.96, eyeSpacing: 1.0, eyeTilt: -2, eyeSharp: 0.3, lidOpen: 0.62, nose: 1.02, mouth: 0.96, brow: 0.0002, browAngle: -0.6, browArch: 0.8, browThick: 1.1, smile: -0.05, iris: '#3a2a1e', irisSize: 0.52, browCol: '#8a8478' },
  hair: { style: 'pinned', color: '#9a948a', seed: 61 },
  palette: { plate: '#bdb4a2', gilt: '#8a6a3a', cloth: '#8a7a62', under: '#5a4a3a', leather: '#3a2a20', glove: '#2f231c', boot: '#2a1f18', bronze: '#8a6236', steel: '#b8bcc2' },
  gloved: false, gear: { ...civ, cuffs: true, tabard: { len: 0.46, w: 0.12 } },   // the apron
  move: { ...plain, confidence: 0.9 } };

// Ivo: Crew Three. Fair hair, goggles pushed up on it. A leather vest.
export const IVO = { name: 'Ivo', canon: 'Ivo, Crew Three. Look provisional.', provisional: true,
  height: 1.8,
  build: { shoulders: 0.22, chest: 1.1, waist: 1.0, hipW: 1.0, depth: 1.08, muscle: 1.1, thigh: 1.08, calf: 1.06, neckW: 1.1, hand: 1.12, head: 1.06, torso: 1.0, leg: 0.98, arm: 1.0 },
  skin: '#d8a07a', lip: '#b07a62',
  face: { jaw: 1.1, chin: 1.0, cheek: 1.0, narrow: 1.02, faceLen: 0.98, eyeSize: 1.02, eyeSpacing: 1.02, eyeTilt: -3, eyeSharp: 0.2, lidOpen: 0.8, nose: 1.04, mouth: 1.06, brow: 0.001, browAngle: -1, browArch: 0.9, browThick: 1.2, smile: 0.2, iris: '#5a6a3a', irisSize: 0.55, browCol: '#a88030' },
  hair: { style: 'crop', cut: 'mop', color: '#c8a040', seed: 71, goggles: true },
  palette: { plate: '#bdb4a2', gilt: '#8a6a3a', cloth: '#5a6a3a', under: '#5a6a3a', leather: '#3a2a20', glove: '#2f231c', boot: '#2a1f18', bronze: '#8a6236', steel: '#b8bcc2' },
  gloved: false, gear: { ...civ, vest: true },
  move: { ...plain } };

// Tavi: Kael's little brother. Kael's colouring.
export const TAVI = { name: 'Tavi', canon: 'Tavi Brennick, Kael\'s brother. Look provisional.', provisional: true,
  height: 1.3,
  build: { shoulders: 0.17, chest: 0.9, waist: 0.92, hipW: 0.92, depth: 0.92, muscle: 0.75, thigh: 0.92, calf: 0.9, neckW: 0.86, hand: 0.9, head: 1.22, torso: 0.98, leg: 0.96, arm: 0.96 },
  skin: '#c48a64', lip: '#a06a54',
  face: { jaw: 0.88, chin: 0.9, cheek: 1.12, narrow: 1.02, faceLen: 0.92, eyeSize: 1.2, eyeSpacing: 1.02, eyeTilt: 0, eyeSharp: 0.15, lidOpen: 0.86, nose: 0.86, mouth: 0.92, brow: 0.0012, browAngle: -0.8, browArch: 1.0, browThick: 0.9, smile: 0.0, iris: '#4a3020', irisSize: 0.6, browCol: '#4a2214' },
  hair: { style: 'crop', cut: 'mop', color: '#6a2e18', seed: 13 },
  palette: { plate: '#bdb4a2', gilt: '#8a6a3a', cloth: '#6a5a40', under: '#6a5a40', leather: '#3a2a20', glove: '#2f231c', boot: '#2a1f18', bronze: '#8a6236', steel: '#b8bcc2' },
  gloved: false, gear: { ...civ, braces: true },
  move: { ...plain, nerves: 0.3 } };

// Crew Three, the rest of them: two cuts of working clothes, cloned for the back rows
export const CREW = [
  { ...IVO, name: 'Crew', canon: 'Crew Three.', height: 1.74, skin: '#b07a58', hair: { style: 'crop', color: '#2a1e16', seed: 81 }, palette: { ...IVO.palette, cloth: '#4a4038', under: '#5a4e44' }, face: { ...IVO.face, iris: '#3a2a1e', browCol: '#2a1e16', smile: 0 }, gear: { ...civ, vest: { m: 'cloth' }, cuffs: true } },
  { ...SEREN, name: 'Crew', canon: 'Crew Three.', height: 1.66, skin: '#8a5a40', hair: { style: 'tied', color: '#3a2a1e', seed: 83 }, palette: { ...SEREN.palette, cloth: '#3a4a52', under: '#465a64' }, face: { ...SEREN.face, smile: 0 }, gear: { ...civ, braces: true, cuffs: true } },
];

// High Auditor Celestine Aurel. Canon: white that has never known a smudge, gold, gloves, gold eyes, a tiny scar
// at the hairline, a crown: a gilt circlet with rays, the Authority's sun worn on the head.
export const CELESTINE = { name: 'Celestine', canon: 'High Auditor Celestine Aurel of the Array Authority. Look provisional.', provisional: true,
  height: 1.84,
  build: { shoulders: 0.19, chest: 0.94, waist: 0.82, hipW: 0.98, depth: 0.92, muscle: 0.82, thigh: 0.98, calf: 0.96, neckW: 0.86, neck: 1.14, hand: 0.98, head: 1.04, torso: 1.02, leg: 1.06, arm: 1.02 },
  skin: '#efd8c4', lip: '#c08a80',
  face: { jaw: 0.9, chin: 1.04, cheek: 1.12, narrow: 0.96, faceLen: 1.04, eyeSize: 1.0, eyeSpacing: 0.98, eyeTilt: 6, eyeSharp: 0.9, lidOpen: 0.52, nose: 1.0, mouth: 0.9, brow: 0.0014, browAsym: 0, browAngle: 0.4, browArch: 1.3, browThick: 0.7, smile: 0.18, lash: 1.4, iris: '#d8b040', irisSize: 0.54, browCol: '#b8a070' },
  hair: { style: 'tied', color: '#e2d2a8', crown: true, scar: { th: 0.3, ph: 1.22, dth: 0.05, dph: 0.17 }, seed: 7, line: 0.08 },
  palette: { plate: '#f4efe4', gilt: '#d4b060', cloth: '#f2ede4', under: '#e2dacb', leather: '#c8b89a', glove: '#a8905c', boot: '#d8cfbe', bronze: '#c09a50', steel: '#e0e2e4', accent: '#f2ede4' },
  gloved: true,
  gear: { plate: false, belt: true, tabard: { len: 0.95, w: 0.16 }, cape: { w: 0.36, len: 1.02, color: '#f2ede4', hem: '#d4b060', lining: '#e6dece' } },
  move: { ...plain, formal: 1, confidence: 1, nerves: 0, bounce: 0.3 } };

// A Warden of the Authority: steel rimmed in red, a halberd (the halberd is a prop the scene puts in his hand)
export const WARDEN = { ...VANT, name: 'Warden', canon: 'A Warden of the Array Authority. Look provisional.', provisional: true,
  height: 1.9, skin: '#c89a7a',
  hair: { style: 'crop', color: '#2a2420', seed: 91 },
  face: { ...VANT.face, lidOpen: 0.44, smile: -0.2, iris: '#4a4440', browCol: '#2a2420', eyeSharp: 1.0 },
  palette: { plate: '#8c9096', gilt: '#9a2a22', cloth: '#2e2e32', under: '#1e1e22', leather: '#2a2622', glove: '#1e1c1a', boot: '#1c1a18', bronze: '#6a5a4a', steel: '#9ca0a6', accent: '#7a2420' },
  gear: { cuirass: { sun: false }, gorget: { high: 0.05 }, fauld: 2, pauldron: { size: 1.12, lames: 1 }, tassetLen: 0.34 },
  move: { ...VANT.move, formal: 1, confidence: 1, nerves: 0 } };

// Brand: once a Warden; then, for three years, the man in the sealed pump room. Grey hair, a grey beard, a baton.
export const BRAND = { name: 'Brand', canon: 'Brand, who trained Kael in a sealed pump room. Look provisional.', provisional: true,
  height: 1.88,
  build: { shoulders: 0.225, chest: 1.12, waist: 1.04, hipW: 1.0, depth: 1.1, muscle: 1.15, thigh: 1.08, calf: 1.06, neckW: 1.16, hand: 1.14, head: 1.06, torso: 1.02, leg: 1.0, arm: 1.02 },
  skin: '#b88a6a', lip: '#94685a',
  face: { jaw: 1.14, chin: 1.04, cheek: 0.98, narrow: 1.02, faceLen: 1.04, eyeSize: 0.9, eyeSpacing: 1.0, eyeTilt: -4, eyeSharp: 0.8, lidOpen: 0.5, nose: 1.1, mouth: 0.94, brow: -0.0004, browAngle: -1.4, browArch: 0.6, browThick: 1.4, smile: -0.2, iris: '#5a5a58', irisSize: 0.5, browCol: '#7a7a78' },
  hair: { style: 'crop', cut: 'brush', color: '#8a8a8a', seed: 97, beard: true },
  palette: { plate: '#8c9096', gilt: '#6a5a4a', cloth: '#4a4e58', under: '#4a4e58', leather: '#2a2622', glove: '#1e1c1a', boot: '#1c1a18', bronze: '#6a5a4a', steel: '#5a5652', accent: '#4a4e58' },
  gloved: false,
  gear: { ...civ, vest: { m: 'cloth' }, cuffs: true, sword: { len: 0.56, width: 0.032, guard: 0.07, guardMat: 'leather', gripMat: 'leather' } },   // the baton
  move: { ...VANT.move, formal: 0.9, confidence: 1, nerves: 0, bounce: 0.4 } };

// Orin: Crew Three's oldest, forty years on the board (canon: "Forty years I've hung mine on that board"). Grey,
// a grey beard, slower in the shoulders. The look is ours.
export const ORIN = { ...BRAND, name: 'Orin', canon: 'Orin, Crew Three. Look provisional.', provisional: true,
  height: 1.72, skin: '#b88466', lip: '#94685a',
  build: { ...BRAND.build, shoulders: 0.205, chest: 1.04, waist: 1.08, muscle: 0.92, neckW: 1.02, hand: 1.12 },
  face: { ...BRAND.face, lidOpen: 0.56, eyeSharp: 0.3, browAngle: -0.4, browThick: 1.5, smile: 0.05, iris: '#4a3a2a', browCol: '#c8c4bc' },
  hair: { style: 'crop', color: '#bcb8b0', seed: 103, beard: true },
  palette: { ...MARA.palette, cloth: '#5a4c3c', under: '#4a4034' },
  gear: { ...civ, braces: true, cuffs: true },
  move: { ...plain, confidence: 0.85, bounce: 0.6 } };

// Ilse: the woman who made him an heir, at a table, in a pump room under Tier Six. Grey hair, a grey robe.
export const ILSE = { ...MARA, name: 'Ilse', canon: 'Ilse, who Gilded him. Look provisional.', provisional: true,
  height: 1.66, skin: '#d8b49a', lip: '#b08070',
  face: { ...MARA.face, eyeSharp: 0.7, lidOpen: 0.58, narrow: 0.98, iris: '#6a7a80', browCol: '#a8a49c', smile: -0.1 },
  hair: { style: 'pinned', color: '#b8b4ac', seed: 101 },
  palette: { ...MARA.palette, cloth: '#5a5660', under: '#5a5660' },
  gear: { ...civ, tabard: { len: 0.82, w: 0.14 } },   // the robe
  move: { ...plain, formal: 0.9, confidence: 1 } };

// Nell: she runs the Tier Six clinic (canon: the fever, the ward, the vents at second bell). A long apron over her
// clothes, hair pinned. Look ours.
export const NELL = { ...MARA, name: 'Nell', canon: 'Nell, the Tier Six clinic. Look provisional.', provisional: true,
  height: 1.7, skin: '#8a5a42', lip: '#6e4436',
  face: { ...MARA.face, eyeSharp: 0.4, lidOpen: 0.66, iris: '#2a1e16', browCol: '#1e1612', smile: 0 },
  hair: { style: 'pinned', color: '#1e1612', band: true, seed: 111 },
  palette: { ...MARA.palette, cloth: '#5e6a62', under: '#7a8478' },
  gear: { ...civ, tabard: { len: 0.7, w: 0.15 } },
  move: { ...plain, confidence: 0.8 } };

// Vale: the Authority's voice in the square (canon: "Kneel for High Auditor Celestine Aurel..."). Grey and white,
// gloved, no cape: Celestine's, a step down. Look ours.
export const VALE = { ...CELESTINE, name: 'Vale', canon: 'Vale, of the Array Authority. Look provisional.', provisional: true,
  height: 1.8, skin: '#e6ccb8',
  face: { ...CELESTINE.face, eyeSharp: 0.7, lidOpen: 0.5, iris: '#7a8088', smile: 0, browCol: '#6a5a4a' },
  hair: { style: 'swept', color: '#5a4a3a', seed: 121 },
  palette: { ...CELESTINE.palette, cloth: '#cfd0d0', under: '#a8aaae', gilt: '#a88a50' },
  gear: { plate: false, belt: true, tabard: { len: 0.9, w: 0.14 } },
  move: { ...CELESTINE.move } };

// The Night Tallyman: walks Bay Three every hour with a lantern (canon). A long grey coat; the lantern is a prop
// the scene hangs from his left hand. Look ours.
export const TALLYMAN = { ...IVO, name: 'Tallyman', canon: 'The Night Tallyman. Look provisional.', provisional: true,
  height: 1.78, skin: '#c8a088',
  face: { ...IVO.face, eyeSharp: 0.6, lidOpen: 0.5, smile: -0.15, iris: '#5a5a58', browCol: '#6a6a68' },
  hair: { style: 'crop', color: '#6a6a68', seed: 131 },
  palette: { ...IVO.palette, cloth: '#4a4c4e', under: '#3a3c3e', scarf: '#6a3a2a' },
  gear: { ...civ, scarf: true, tabard: { len: 0.78, w: 0.17 } },
  move: { ...plain, formal: 0.7, confidence: 0.6 } };

// Tier Six, for the square on the morning of the audit: two more cuts of working clothes
CREW.push(
  { ...MARA, name: 'Tier Six', canon: 'Tier Six.', height: 1.7, skin: '#9a6a4e', hair: { style: 'crop', color: '#6a645a', seed: 141 }, palette: { ...MARA.palette, cloth: '#5a4e3e', under: '#4e463a', scarf: '#8a6a3a' }, gear: { ...civ, scarf: true, cuffs: true } },
  { ...SEREN, name: 'Tier Six', canon: 'Tier Six.', height: 1.62, skin: '#c89070', hair: { style: 'pinned', color: '#4a2a1a', seed: 151 }, palette: { ...SEREN.palette, cloth: '#6a5040', under: '#7a6050' }, face: { ...SEREN.face, smile: 0, iris: '#4a3020' }, gear: { ...civ, vest: true } });

export const BEFORE = { kael: KAEL_BEFORE, kaelDrill: KAEL_DRILL, seren: SEREN, mara: MARA, ivo: IVO, tavi: TAVI, crewA: CREW[0], crewB: CREW[1], celestine: CELESTINE, warden: WARDEN, brand: BRAND, ilse: ILSE, nell: NELL, vale: VALE, tallyman: TALLYMAN, crewC: CREW[2], crewD: CREW[3], orin: ORIN };

// Their faces: everyone from before can change expression (char/expression.js), and each has a face they rest in
// when the scene asks nothing else of them. Which face is whose is ours, read from how canon writes them: Seren
// and Ivo easy among their own, Mara and Nell carrying the tier, Celestine amused by all of it, Brand and the
// Wardens expecting to be obeyed.
const REST = { seren: 'warm', mara: 'worry', ivo: 'warm', tavi: 'warm', crewB: 'warm', crewD: 'warm', celestine: 'cool', warden: 'stern', brand: 'stern', orin: 'warm', nell: 'worry', tallyman: 'stern' };
for (const [k, d] of Object.entries(BEFORE)) { d.expressive = true; if (REST[k]) d.rest = REST[k]; }

// ------------------------------------------------------------------ the fourth ring, as he remembers it
// Canon gives the old game's colours for each (sootborn CAST: porter1, porter2, clerk4, sable, wren, svc1 to
// svc3) and a few marks: the service wears a scarf of Authority ochre; the Accredited wear a pale robe with a gilt
// trim and a sash; Kestrel Dray's sash is blue. Builds, faces and the cut of the cloth are PROVISIONAL, ours.
// Dressed in layers (all ours): the service in a shirt with the sleeves rolled, a leather vest, loose trousers in
// turned boots, and the leather a working day asks for (a carrying pad on one shoulder, knee cops); the Accredited in
// the pale robe over a shirt, a mantle on the shoulders, and a little plate of office.
const svc = { ...civ, scarf: true, cuffs: true, sleeves: { to: 0.2, band: false }, trousers: {}, boots: {}, vest: { trimMat: 'bronze' }, poleyn: { m: 'leather' } };
// Told apart at a glance (ours): the younger porter long and stooped, a pad on his right shoulder; the older one short and
// broad, grey-bearded, a pad on his left, keys and a half apron.
export const PORTER1 = { ...IVO, name: 'A porter', canon: 'A porter on the fourth ring. Look provisional.', provisional: true, height: 1.83, skin: '#9a6448', lip: '#7a463a',
  build: { ...IVO.build, shoulders: 0.2, chest: 0.96, waist: 0.88, hipW: 0.92, depth: 0.94, muscle: 0.92, thigh: 0.94, calf: 0.94, neckW: 0.94, neck: 1.1, hand: 1.08, head: 1.0, torso: 1.02, leg: 1.06 },
  face: { ...IVO.face, jaw: 0.98, narrow: 0.95, faceLen: 1.05, nose: 1.1, smile: -0.05, lidOpen: 0.6, iris: '#3a2418', browCol: '#2a1a14' }, hair: { style: 'crop', color: '#2a1a14', seed: 201 },
  palette: { ...IVO.palette, cloth: '#8a8478', under: '#a39c8c', trouser: '#5e594f', leather: '#4a3e30', scarf: '#c9a23a', plate: '#6a5a44' },
  gear: { ...svc, pauldron: { side: 'R', mat: 'leather', lames: 0, size: 0.82 }, kit: ['pouch'] }, move: { ...plain, confidence: 0.4, formal: 0.6 } };
export const PORTER2 = { ...PORTER1, name: 'A porter', height: 1.66, skin: '#c08a6a', lip: '#a06a52',
  build: { ...IVO.build, shoulders: 0.226, chest: 1.14, waist: 1.14, hipW: 1.06, depth: 1.16, muscle: 1.08, neckW: 1.14, neck: 0.9, hand: 1.22, head: 1.06, leg: 0.92 },
  face: { ...IVO.face, jaw: 1.16, narrow: 1.05, faceLen: 0.96, nose: 1.12, smile: -0.1, lidOpen: 0.55, iris: '#4a3a2a', browCol: '#8a8a8a', browThick: 1.45 }, hair: { style: 'crop', color: '#8a8a8a', seed: 202, beard: true },
  palette: { ...PORTER1.palette, under: '#7d7a72', trouser: '#46423c', leather: '#3c3026' },
  gear: { ...svc, pauldron: { side: 'L', mat: 'leather', lames: 0, size: 0.82 }, apron: { bib: false, len: 0.1, w: 0.13 }, kit: ['keys'] } };
export const CLERK4 = { ...VALE, name: 'A clerk of the fourth ring', canon: 'A clerk of the fourth ring. Look provisional.', provisional: true, height: 1.76, skin: '#e0c0a0',
  hair: { style: 'swept', color: '#5a4a3a', seed: 203 }, palette: { ...VALE.palette, cloth: '#7a8496', coat: '#e8e0cc', mantle: '#d6ccb4', under: '#9aa0aa', trouser: '#6e7480', gilt: '#e8c25a', plate: '#efe8d6' },
  gear: { plate: false, belt: true, trousers: {}, sleeves: { bell: 0.018, m: 'coat', trim: true, band: false, from: -0.1 }, robe: { len: 0.82, open: 0.07, pleats: 11, arm: 0.06 }, mantle: { point: 0.05, drop: 0.15 }, sash: { len: 0.2, w: 0.055 }, gorget: {}, kit: ['book'] } };
export const SABLE = { ...SEREN, name: 'Sable', canon: 'Sable, who keeps a stall of greens on the fourth ring. Look provisional.', provisional: true, height: 1.66, skin: '#8a5a3e', lip: '#6e4436',
  face: { ...SEREN.face, smile: 0, eyeSharp: 0.7, lidOpen: 0.62, iris: '#2a1c14', browCol: '#1a1418' }, hair: { style: 'long', color: '#1a1418', seed: 204, line: 0.1, len: 0.2 },
  palette: { ...SEREN.palette, cloth: '#3a4a3a', coat: '#3a4a3a', mantle: '#c8a45a', under: '#b9ad94', trouser: '#2c342c', leather: '#5a4a34', scarf: '#c8a45a' },
  gear: { ...civ, cuffs: true, sleeves: { to: 0.2, band: false }, robe: { len: 0.7, open: 0.05, buttons: 0, trim: false, pleats: 13 }, mantle: { drop: 0.12, trim: false, open: true }, apron: { len: 0.02, w: 0.14 }, kit: ['purse'] }, move: { ...plain, confidence: 0.9 } };
export const KESTREL = { ...CELESTINE, name: 'Kestrel Dray', canon: 'Kestrel Dray, engineer, east manifold. Look provisional.', provisional: true, height: 1.7, skin: '#f0dcc8', lip: '#c08a80',
  face: { ...CELESTINE.face, eyeSharp: 0.4, lidOpen: 0.78, eyeSize: 1.08, smile: 0.05, iris: '#6a8aa8', browCol: '#a87038', browArch: 1.0 },
  hair: { style: 'crop', color: '#c88a4a', seed: 205 }, palette: { ...CELESTINE.palette, cloth: '#4a8ac8', coat: '#e8e4dc', under: '#4a8ac8', trouser: '#3c4a5c', gilt: '#e8c25a', glove: '#e8e4dc', leather: '#4a3a2a', bronze: '#a87a44' },
  gloved: false, gear: { plate: false, belt: true, trousers: {}, boots: { trim: true }, sleeves: { m: 'coat', from: -0.1 }, robe: { len: 0.12, open: 0.2, buttons: 3, arm: 0.06 }, sash: { len: 0.16, w: 0.05 }, vambrace: { m: 'bronze' }, poleyn: { m: 'bronze' }, pauldron: { side: 'R', mat: 'bronze', lames: 1, size: 0.8 }, kit: ['tools', 'pouch'] }, move: { ...plain, formal: 0.5, confidence: 0.8 } };
// Behind the line: the valve hand is the biggest man on the landing, bare forearms in bronze, a grizzled beard; the woman a
// round shape in a long white apron; the trimmer the smallest and the oldest, white-haired, bent, in a dark shoulder cape (ours).
export const VALVEHAND = { ...PORTER1, name: 'A valve hand', canon: 'A valve hand, behind the painted line. Look provisional.', height: 1.86, skin: '#8a5a3e',
  build: { ...IVO.build, shoulders: 0.236, chest: 1.18, waist: 1.06, hipW: 1.02, depth: 1.14, muscle: 1.22, neckW: 1.2, hand: 1.24, head: 1.03, arm: 1.03 },
  face: { ...IVO.face, jaw: 1.14, narrow: 1.03, faceLen: 1.03, eyeTilt: -4, lidOpen: 0.66, smile: 0.05, browThick: 1.4, iris: '#2e1e14', browCol: '#3a3230' },
  hair: { style: 'crop', color: '#4a4442', seed: 206, beard: true, goggles: true }, palette: { ...PORTER1.palette, cloth: '#5a5248', under: '#6e4a34', trouser: '#3e3a34', leather: '#2e2620', bronze: '#9a6c3c' },
  gear: { ...svc, vambrace: { m: 'bronze' }, apron: { bib: false, len: 0.06 }, kit: ['tools'] } };
export const PLATES = { ...MARA, name: 'A woman with plates', canon: 'A woman with plates, behind the painted line. Look provisional.', provisional: true, height: 1.6, skin: '#c08a6a',
  build: { ...MARA.build, chest: 1.08, waist: 1.12, hipW: 1.14, depth: 1.12, head: 1.05 },
  face: { ...MARA.face, jaw: 1.04, cheek: 1.12, faceLen: 0.96, eyeTilt: -3, lidOpen: 0.7, smile: 0.12, iris: '#4a3626', browCol: '#6a4a30' },
  hair: { style: 'pinned', color: '#6a3a1a', seed: 207, band: true }, palette: { ...MARA.palette, cloth: '#8a8478', coat: '#7c766a', under: '#b4ac9a', trouser: '#5e594f', leather: '#d8d0bc', scarf: '#c9a23a', gilt: '#c9a23a' },
  gear: { ...civ, scarf: true, cuffs: true, sleeves: { to: 0.2, band: false }, robe: { len: 0.6, open: 0.05, buttons: 0, trim: false }, apron: { len: 0.05, w: 0.14 } } };
export const TRIMMER = { ...PORTER2, name: 'A lamp trimmer', canon: 'A lamp trimmer, behind the painted line. Look provisional.', height: 1.6, skin: '#b07a5a',
  build: { ...IVO.build, shoulders: 0.186, chest: 0.9, waist: 0.9, hipW: 0.92, depth: 0.92, muscle: 0.8, thigh: 0.88, calf: 0.88, neckW: 0.82, hand: 1.06, head: 1.08, leg: 0.96 },
  face: { ...IVO.face, jaw: 0.94, narrow: 0.94, faceLen: 1.06, cheek: 0.94, nose: 1.16, eyeTilt: -6, lidOpen: 0.56, smile: 0.15, browThick: 1.5, iris: '#5a6a74', browCol: '#d8d0c0' },
  hair: { style: 'swept', color: '#d8d0c0', seed: 208, line: 0.2 }, palette: { ...PORTER1.palette, cloth: '#6a5a48', under: '#9a8c74', trouser: '#4a4034', mantle: '#4a3e30', leather: '#2e2620' },
  gear: { ...svc, mantle: { drop: 0.1, trim: false, clasp: false }, kit: ['tools', 'keys'] } };
// Kestrel on the ring, five years on: grease on the cheek she leans to a pipe with. Her apprentice self (assay2.js) is built from
// KESTREL and stays as she was.
export const KESTREL_RING = { ...KESTREL, rest: 'eager', smudge: [-0.045, 0.062, 0.078, 0.015] };
// the face each of them rests in (ours): the service keep theirs down on the ring and only ease on their own landing
Object.assign(PORTER1, { rest: 'lowered' }); Object.assign(PORTER2, { rest: 'lowered' }); Object.assign(CLERK4, { rest: 'polite' }); Object.assign(SABLE, { rest: 'cagey' });
Object.assign(VALVEHAND, { rest: 'plain' }); Object.assign(PLATES, { rest: 'warm' }); Object.assign(TRIMMER, { rest: 'warm' });
export const RING_CAST = { porter1: PORTER1, porter2: PORTER2, clerk4: CLERK4, sable: SABLE, kestrel: KESTREL_RING, svc1: VALVEHAND, svc2: PLATES, svc3: TRIMMER };

// ------------------------------------------------------------------ what they wear, in layers (OURS)
// Set here, after the ring's people are cut from the same patterns, so nobody up there changes with them. Cinderwell:
// sleeves rolled, loose trousers in turned boots, and one thing each that tells who it is across a square. Seren: a short
// leather vest, a yellow neckerchief, a painter's pouch. Mara: a long pale apron and the crew's keys. Ivo: a big vest under
// his goggles. Orin: braces and a shawl. Nell: a white apron to the shin. The Authority: robes to the ground, and gilt.
const dress = (d, gear, pal = {}) => { d.gear = gear; d.palette = { ...d.palette, ...pal }; };
const work = { ...civ, cuffs: true, sleeves: { to: 0.2, band: false }, trousers: {}, boots: {} };
dress(KAEL_BEFORE, { ...work, braces: true, kit: ['tools'] }, { trouser: '#38322c', under: '#46687a' });
dress(KAEL_DRILL, { ...work, ram: 'L', sword: KAEL_DRILL.gear.sword }, { trouser: '#2e2a28' });
dress(SEREN, { ...work, scarf: true, vest: { low: 0.02, gap: 0.03, trimMat: 'bronze' }, kit: ['pouch'] }, { trouser: '#3a2c30', under: '#7a4456', cloth: '#7a4456', leather: '#4a3222', scarf: '#d8a83c' });
dress(MARA, { ...work, apron: { len: 0.14, w: 0.15, m: 'coat' }, kit: ['keys'] }, { trouser: '#3c342c', coat: '#9c8c70', under: '#5c4e40' });
dress(IVO, { ...work, vest: { low: 0.09 }, scarf: true, kit: ['pouch', 'tools'] }, { trouser: '#3e3a2c', under: '#66743e', scarf: '#8a4a2a' });
dress(TAVI, { ...civ, braces: true, sleeves: { to: 0.55, band: false, bell: 0.008 }, trousers: { to: 0.5 }, boots: {} }, { trouser: '#40382c', under: '#8a7652' });
dress(ORIN, { ...work, braces: true, mantle: { drop: 0.1, trim: false, clasp: false, open: true }, kit: ['tools'] }, { trouser: '#383028', mantle: '#6c6250', under: '#544a3c' });
dress(NELL, { ...work, apron: { len: 0.24, w: 0.16, m: 'coat' }, kit: ['pouch'] }, { trouser: '#3a3e3a', coat: '#c8c4b4', under: '#667468' });
dress(ILSE, { plate: false, belt: true, sleeves: { m: 'coat', from: -0.1 }, robe: { len: 0.86, open: 0.06, pleats: 11, trim: false, buttons: 0 }, trousers: {}, apron: { len: 0.2, w: 0.13, m: 'mantle' }, kit: ['tools'] }, { coat: '#5e5a66', mantle: '#a09a98', trouser: '#3a3840', under: '#6a6670' });
dress(CELESTINE, { plate: false, belt: true, trousers: { m: 'coat' }, gorget: {}, sleeves: { bell: 0.026, m: 'coat', trim: true, band: false, from: -0.1 }, robe: { len: 0.97, open: 0.035, pleats: 13, flare: 1.42, buttons: 0, arm: 0.06 }, mantle: { point: 0.06, drop: 0.17 }, sash: { len: 0.36, w: 0.05 }, cape: { ...CELESTINE.gear.cape, w: 0.4, len: 1.1 } },
  { coat: '#f6f1e6', mantle: '#ece2cc', cloth: '#d0aa58' });
dress(VALE, { plate: false, belt: true, trousers: {}, boots: {}, gorget: {}, sleeves: { bell: 0.012, m: 'coat', trim: true, band: false, from: -0.1 }, robe: { len: 0.6, open: 0.08, pleats: 9, arm: 0.06, buttons: 5 }, mantle: { drop: 0.12, clasp: false } }, { coat: '#b4b6bc', mantle: '#8c9098', trouser: '#54585e', plate: '#d8d8d4', boot: '#2e2c2c' });
dress(BRAND, { ...work, vest: { m: 'cloth', low: 0.1, trim: false, arm: 0.093 }, sleeves: { to: 0.24, band: false }, vambrace: { m: 'leather' }, sword: BRAND.gear.sword }, { cloth: '#3a3e48', under: '#5a5e66', trouser: '#2a2a2e' });
dress(TALLYMAN, { ...civ, trousers: {}, boots: {}, scarf: true, sleeves: { m: 'coat', from: -0.1 }, robe: { len: 0.7, open: 0.07, pleats: 9, trim: false, buttons: 4 }, mantle: { drop: 0.14, trim: false }, kit: ['book', 'keys'] }, { coat: '#44474c', mantle: '#383a3e', trouser: '#2a2a2c' });
dress(CREW[0], { ...work, vest: { m: 'cloth', trim: false } }, { trouser: '#36302a', cloth: '#4e443a', under: '#62564a' });
dress(CREW[1], { ...work, braces: true }, { trouser: '#2e3438', under: '#4e626c' });
dress(CREW[2], { ...work, scarf: true, apron: { bib: false, len: 0.02 } }, { trouser: '#38322a', under: '#5a5042', leather: '#3e2e22' });
dress(CREW[3], { ...work, vest: { low: 0.04 } }, { trouser: '#403630', under: '#82705c' });

// The Warden who goes into the crew at Last Bell is Brand (canon: he struck Hollis for humming, and put the halberd down within
// the year). Nobody says so there. It is in the beard, the grey coming, and what his face does after (the look is OURS).
export const WARDEN_BRAND = { ...WARDEN, canon: 'The Warden who struck Hollis. Look provisional.', skin: BRAND.skin, lip: BRAND.lip, face: { ...BRAND.face, browCol: '#4a4846' }, hair: { style: 'crop', color: '#5e5c5a', seed: 97, beard: true }, expressive: true, rest: 'stern' };
BEFORE.wardenBrand = WARDEN_BRAND;

// ---------------- the years, and a face of one's own
// The Gilding is bought for this ("the Accredited live long": canon). Up there a woman of sixty-four has a girl's skin; below, the
// furnace air is in every face by thirty. So the lines are drawn on the people of Cinderwell and the service, by age, and on
// nobody Accredited: Celestine, Vale and the clerks have none. Ilse was struck off, and hers have begun. (Canon: who is old, who
// is Accredited. The amounts, the noses, freckles and scars are OURS.)
const own = (d, f) => { d.face = { ...d.face, ...f }; };
own(KAEL_BEFORE, { freckles: 0.8 });                       // his and his brother's: gone with the rest of his face at the Table
own(TAVI, { freckles: 1 });
own(SEREN, { noseW: 1.12, lips: 1.25 });
own(MARA, { age: 0.6, noseW: 1.06, hump: 0.7 });
own(IVO, { freckles: 0.55, noseW: 1.2, hump: 0.9 });
own(BRAND, { age: 0.65, hump: 1.7, noseW: 1.14, gaunt: 0.2, cut: [0.047, 0.118, 0.041, 0.093] });
own(ORIN, { age: 1, noseW: 1.2, hump: 0.8, gaunt: 0.35 });
own(ILSE, { age: 0.4, gaunt: 0.5, hump: 0.9, noseW: 0.94, lips: 0.8 });
own(NELL, { age: 0.3, noseW: 1.38, lips: 1.4 });
own(CELESTINE, { gaunt: 0.35, noseW: 0.92 }); own(VALE, { gaunt: 0.3, hump: 0.5, noseW: 0.95, lips: 0.85 });
own(TALLYMAN, { age: 0.6, gaunt: 0.7, hump: 0.4 });
own(WARDEN_BRAND, { age: 0.5, hump: 1.7, noseW: 1.14, cut: BRAND.face.cut });
own(PORTER1, { noseW: 1.35, lips: 1.35, gaunt: 0.3 }); own(PORTER2, { age: 0.75, noseW: 1.3, hump: 0.6 });
own(CLERK4, { noseW: 0.94, lips: 0.9, gaunt: 0.2 }); own(SABLE, { age: 0.28, noseW: 1.28, lips: 1.35 });
own(KESTREL, { freckles: 0.9, noseW: 1.02 }); own(KESTREL_RING, { freckles: 0.9, noseW: 1.02 });
own(VALVEHAND, { age: 0.55, noseW: 1.45, lips: 1.3, hump: 0.5 }); own(PLATES, { age: 0.45, noseW: 1.15, lips: 1.1 }); own(TRIMMER, { age: 1, hump: 1.2, gaunt: 0.4 });

// a valve burns whoever turns it: the crew have Kael's palms, less of them (the amounts are ours)
for (const [d, a] of [[MARA, 0.7], [ORIN, 0.9], [IVO, 0.6], [VALVEHAND, 0.8]]) d.palms = a;
