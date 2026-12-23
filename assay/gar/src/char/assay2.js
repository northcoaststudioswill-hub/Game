// The people of the back half of the Assay. Canon gives names, Houses and a line or two each; every look
// here is PROVISIONAL.
//  The Sisters Vey, House Teal: "they stand a hand apart and watch where a man would have to put his feet to
//    reach them both"; Ansa is the older, Oria the younger.
//  Corin Ashby, House Violet: keeps a slate; his father owes a debt; he lit the lamp on the ridge.
//  Halden Voss, the senior Assayer: ivory, a violet stole, a small crown; a halberd; a white cloak.
import { KAEL, VANT } from './defs.js';
import { CELESTINE, WARDEN, KESTREL } from './before.js';

export const ANSA = { ...VANT, worn: 0.2, name: 'Ansa Vey', canon: 'Ansa Vey, House Teal, the older sister. Look provisional.', provisional: true,
  height: 1.8, skin: '#e6c6a8', lip: '#b47a70',
  build: { ...VANT.build, shoulders: 0.178, chest: 0.92, waist: 0.8, hipW: 0.96, muscle: 0.86, neckW: 0.84, head: 1.05 },
  face: { jaw: 0.9, chin: 1.0, cheek: 1.12, narrow: 0.97, faceLen: 1.0, eyeSize: 1.0, eyeSpacing: 0.98, eyeTilt: 7, eyeSharp: 0.9, lidOpen: 0.52, nose: 0.96, mouth: 0.9, brow: 0.001, browAsym: 0, browAngle: 0.6, browArch: 1.1, browThick: 0.75, smile: 0.0, lash: 1.3, iris: '#62b0a4', irisSize: 0.52, browCol: '#2a211c' },
  hair: { style: 'tied', color: '#2e2622', seed: 31, line: 0.08 },
  gear: { ...VANT.gear, pauldron: { size: 1.12, lames: 1, mat: 'accent', side: 'R' }, sword: { len: 0.88, width: 0.02, guard: 0.16, guardMat: 'steel', gripMat: 'cloth' } },
  move: { ...VANT.move, cadence: 1.05, formal: 1, confidence: 0.95, nerves: 0 } };
export const ORIA = { ...ANSA, name: 'Oria Vey', canon: 'Oria Vey, House Teal, the younger sister. Look provisional.',
  height: 1.76, face: { ...ANSA.face, eyeSize: 1.08, lidOpen: 0.66, eyeSharp: 0.6, smile: 0.25, browAngle: -0.2 },
  hair: { style: 'tail', tie: 'leather', color: '#2e2622', seed: 47, line: 0.08 },
  gear: { ...ANSA.gear, pauldron: { ...ANSA.gear.pauldron, side: 'L' } },   /* one pair of shoulders between the two of them (ours) */
  move: { ...ANSA.move, confidence: 0.8, nerves: 0.2, bounce: 0.8 } };

export const CORIN = { ...KAEL, worn: 0.4, name: 'Corin Ashby', canon: 'Corin Ashby, House Violet. Look provisional.', provisional: true, expressive: false, smudge: null,
  height: 1.75, skin: '#dcb898', lip: '#b07e70',
  build: { ...KAEL.build, shoulders: 0.18, chest: 0.9, waist: 0.86, muscle: 0.82, neckW: 0.88, head: 1.06, hand: 1.0 },
  face: { jaw: 0.94, chin: 0.98, cheek: 1.06, narrow: 1.0, faceLen: 1.0, eyeSize: 1.04, eyeSpacing: 1.0, eyeTilt: -1, eyeSharp: 0.4, lidOpen: 0.78, nose: 1.0, mouth: 0.92, brow: 0.0016, browAsym: 2, browAngle: -1.0, browArch: 0.9, browThick: 0.9, smile: -0.1, iris: '#7a6a4a', irisSize: 0.52, browCol: '#4a3a2a' },
  hair: { style: 'swept', color: '#4e3a28', part: 1, seed: 61, volume: 0.12, line: 0.08 },   /* combed flat, as if somebody were going to inspect it */
  gear: { cuirass: { sun: false }, gorget: { high: 0.044 }, fauld: 2, pauldron: { size: 0.84, lames: 0 }, tassetLen: 0.24, belt: true, kit: ['book', 'keys', 'purse', 'pouch'],   /* buttoned to the chin, narrow in the shoulder, and everything he keeps count of hung on him */ sword: { len: 0.84, width: 0.022, guard: 0.15 } },   /* the slate and the keys to the stores (ours) */
  move: { ...KAEL.move, formal: 0.7, confidence: 0.4, nerves: 0.7, cadence: 1.1 } };

export const VOSS = { ...VANT, worn: 0.03, name: 'Assayer Voss', canon: 'Halden Voss, the senior Assayer. Canon: a tall white hood with a gilt band and a stone and a small crown on it, gold eyes, ivory, a violet stole with tally marks. The harness is provisional.', provisional: true,
  height: 1.96, skin: '#ecdccc', lip: '#b89088',
  build: { ...VANT.build, shoulders: 0.21, chest: 1.04, waist: 0.96, muscle: 0.95, neckW: 1.0, head: 1.06 },
  face: { jaw: 1.02, chin: 1.06, cheek: 1.0, narrow: 0.96, faceLen: 1.06, eyeSize: 0.9, eyeSpacing: 0.98, eyeTilt: 4, eyeSharp: 1.0, lidOpen: 0.44, nose: 1.14, mouth: 0.9, brow: 0.0004, browAsym: 0, browAngle: 1.0, browArch: 0.8, browThick: 1.15, smile: 0.2, iris: '#e8c25a', irisSize: 0.5, browCol: '#8a7a62' },
  hair: { style: 'crop', color: '#e8e4dc', hood: { stone: '#7a5ac8' }, seed: 83, line: 0.06 },
  palette: { plate: '#fbf8f0', gilt: '#e8c25a', cloth: '#f4f0e6', under: '#e6dfd0', leather: '#cfc2a8', glove: '#b8a47a', boot: '#d8cfbe', bronze: '#c09a50', steel: '#e4e6e8', accent: '#7a5ac8', stole: '#6a48b8' },
  gear: { cuirass: { sun: false }, gorget: { high: 0.02 }, fauld: 2, fauldMat: 'cloth', pauldron: { size: 1.2, lames: 2, mat: 'accent' }, tassetLen: 0.4,
    sword: { len: 0.98, width: 0.03, guard: 0.1, guardMat: 'gilt', gripMat: 'cloth', halberd: true, butt: 0.5 }, tabard: false, stole: { len: 0.16 },
    cape: { w: 0.38, len: 1.0, color: '#f6f2e8', hem: '#e8c25a', lining: '#e8e0d0', flare: 1.4 } },
  move: { ...VANT.move, cadence: 0.85, formal: 1, confidence: 1, nerves: 0, bounce: 0.3, stance: 1.05 } };

// The Auditor's Blade (the Pinning): canon gives only that he has stood behind her chair for thirty years and killed for her
// all that time. The look is OURS: older than every cadet, grey and close-cropped, in her ivory and gold, a long plain sword.
export const BLADE = { ...WARDEN, worn: 0.4, name: "The Auditor's Blade", canon: "The Auditor's Blade, her own champion: thirty years behind her chair. Look provisional.", provisional: true,
  height: 1.97, skin: '#d8b496', lip: '#a87a6a',
  build: { ...WARDEN.build, shoulders: 0.205, chest: 1.02, waist: 0.98, muscle: 0.9, neckW: 1.02, head: 1.04 },
  face: { ...WARDEN.face, jaw: 1.06, chin: 1.04, cheek: 0.94, faceLen: 1.06, eyeSize: 0.88, lidOpen: 0.4, eyeSharp: 1.0, nose: 1.1, mouth: 0.86, smile: -0.25, browAngle: 0.8, browThick: 1.0, iris: '#7a7a72', browCol: '#a8a49c', age: 0.35, gaunt: 0.5, hump: 1, cut: [-0.052, 0.07, -0.036, 0.046] },
  hair: { style: 'crop', color: '#a8a49c', seed: 113, line: 0.04 },
  palette: { plate: '#ece6d8', gilt: '#d4b060', cloth: '#e6dcc4', under: '#cfc4ac', leather: '#8a7454', glove: '#6a5a44', boot: '#5a4c3c', bronze: '#b08a48', steel: '#d4d6d8', accent: '#d4b060' },
  gear: { cuirass: { sun: true }, gorget: { high: 0.06 }, fauld: 2, pauldron: { size: 1.1, lames: 2, mat: 'accent' }, tassetLen: 0.38,
    sword: { len: 1.02, width: 0.026, guard: 0.18, guardMat: 'gilt', gripMat: 'leather' } },
  move: { ...WARDEN.move, cadence: 0.9, formal: 1, confidence: 1, nerves: 0, bounce: 0.2, stance: 1.0 } };

// ------------------------------------------------------------------------------ the named of the camp
// House Violet's named cadets and the one Teal who stood the ford with them. Canon gives names, a House and a
// handful of lines each; every face, build, colour and prop here is OURS (provisional).
//  Petra Lune keeps the column on a slate, forty names in ruled lines: formal, upright, the book at her belt.
//  Oswin Hale, whose father finished ninth: splits wet wood with a blunt blade; broad, open, a working build.
//  Cassel Thorne, "elected captain on the lift. By acclaim": a fencing master since six; fine kit, a captain's
//    sash, the cloak he folds before he fights. Nobody has ever hit him in the mouth.
//  Merrow, late of House Teal: clever, watchful, stood the ford with Lune. Lean, narrow, quick eyes.
const VPAL = KAEL.palette;
export const PETRA = { ...KAEL, worn: 0.4, name: 'Petra Lune', canon: 'Petra Lune, House Violet. Keeps the column on a slate. Look provisional.', provisional: true, expressive: false, smudge: null,
  height: 1.74, skin: '#e2bea0', lip: '#b47a6c',
  build: { ...KAEL.build, shoulders: 0.176, chest: 0.9, waist: 0.8, hipW: 0.97, muscle: 0.84, neckW: 0.84, head: 1.04, hand: 0.96, thigh: 0.98, calf: 0.97 },
  face: { jaw: 0.9, chin: 1.04, cheek: 1.08, narrow: 0.98, faceLen: 1.02, eyeSize: 0.96, eyeSpacing: 0.98, eyeTilt: 2, eyeSharp: 0.8, lidOpen: 0.6, nose: 0.98, mouth: 0.88, brow: 0.0006, browAsym: 0, browAngle: 0.4, browArch: 0.7, browThick: 0.85, smile: -0.05, lash: 1.2, iris: '#5a6a8a', irisSize: 0.52, browCol: '#2a1e18' },
  hair: { style: 'tied', color: '#2c201a', seed: 131, line: 0.06 },
  palette: { ...VPAL, cloth: '#5a3f9c', accent: '#5a3f9c', mantle: '#3a2c66' },
  gear: { cuirass: { sun: false }, gorget: { high: 0.036 }, fauld: 2, pauldron: false, mantle: { drop: 0.13, over: 0.045, point: 0.02 }, tassetLen: 0.3, belt: true, kit: ['book', 'pouch'],   /* a clerk's short mantle, straight-edged and closed at the throat, where the others wear steel at the shoulder */
    sword: { len: 0.82, width: 0.02, guard: 0.15 } },
  move: { ...KAEL.move, stance: 0.95, lean: 0, bounce: 0.5, formal: 0.85, confidence: 0.8, nerves: 0.15, cadence: 0.95 } };
export const OSWIN = { ...KAEL, worn: 0.75, name: 'Oswin Hale', canon: 'Oswin Hale, House Violet. His father finished ninth. Look provisional.', provisional: true, expressive: false, smudge: null,
  height: 1.84, skin: '#d8a882', lip: '#ad7462',
  build: { ...KAEL.build, shoulders: 0.214, chest: 1.08, waist: 1.0, hipW: 1.0, depth: 1.06, muscle: 1.04, neckW: 1.1, head: 1.1, hand: 1.12, thigh: 1.06, calf: 1.04 },
  face: { jaw: 1.08, chin: 0.96, cheek: 1.02, narrow: 1.04, faceLen: 0.98, eyeSize: 1.02, eyeSpacing: 1.03, eyeTilt: -3, eyeSharp: 0.25, lidOpen: 0.76, nose: 1.06, mouth: 1.04, brow: 0.0014, browAsym: 3, browAngle: -0.8, browArch: 0.5, browThick: 1.2, smile: 0.15, iris: '#6a5a3e', irisSize: 0.54, browCol: '#5a3a1e' },
  hair: { style: 'crop', color: '#8a5a2c', seed: 137 },
  palette: { ...VPAL, cloth: '#5b409e', under: '#cdbfa2', trouser: '#3a3050', leather: '#6a4a30', scarf: '#5b409e' }, gloved: false,
  gear: { plate: false, belt: true, vest: { gap: 0.03 }, scarf: true, cuffs: true, sleeves: { from: -0.1, to: 0.2, m: 'under', band: false }, trousers: {}, boots: { trim: true }, greave: {}, kit: ['tools', 'pouch'],   /* the harness left in the tent: his sleeves rolled to split wood, his House's colour tied round his neck */
    sword: { len: 0.8, width: 0.03, guard: 0.13 } },
  move: { ...KAEL.move, stance: 1.05, lean: 3, bounce: 0.8, formal: 0.45, confidence: 0.5, nerves: 0.35, cadence: 0.95 } };
export const THORNE = { ...KAEL, worn: 0.1, name: 'Cassel Thorne', canon: 'Cassel Thorne, House Violet, elected captain on the lift. Look provisional.', provisional: true, expressive: false, smudge: null,
  height: 1.83, skin: '#ecd0b6', lip: '#bc8a7c',
  build: { ...KAEL.build, shoulders: 0.2, chest: 1.0, waist: 0.9, hipW: 0.94, muscle: 0.92, neckW: 0.96, neck: 1.08, head: 1.06, hand: 1.0 },
  face: { jaw: 0.98, chin: 1.12, cheek: 1.06, narrow: 0.97, faceLen: 1.04, eyeSize: 0.94, eyeSpacing: 0.97, eyeTilt: 3, eyeSharp: 0.7, lidOpen: 0.5, nose: 1.1, mouth: 0.9, brow: 0.0008, browAsym: 0, browAngle: 0.9, browArch: 1.1, browThick: 0.9, smile: 0.2, lash: 1.0, iris: '#7a9ac0', irisSize: 0.5, browCol: '#54432f' },
  hair: { style: 'tail', tie: 'leather', color: '#8a7660', seed: 139, line: 0.1 },   /* long and tied back, ash brown: the gold heads are Kael's and Lucan's, and nobody should be taken for either (ours) */
  palette: { ...VPAL, plate: '#ece0c4', gilt: '#e0b452', cloth: '#6a46b4', accent: '#e0b452', leather: '#4a3424', boot: '#2a1e18' },
  gear: { cuirass: { sun: false }, gorget: { high: 0.04 }, fauld: 3, pauldron: { size: 1.1, lames: 2, mat: 'accent' }, tassetLen: 0.32, belt: true, sash: { len: 0.24, w: 0.06 },
    cape: { w: 0.36, len: 0.86, color: '#6a46b4', hem: '#e0b452', lining: '#2c2058' },   /* "He takes off his cloak and folds it." */
    sword: { len: 0.9, width: 0.02, guard: 0.18, guardMat: 'gilt', gripMat: 'cloth' } },
  move: { ...KAEL.move, stance: 0.92, lean: -2, bounce: 0.55, guardHigh: 1.1, formal: 0.95, confidence: 0.9, nerves: 0.1, cadence: 0.9 } };
export const MERROW = { ...VANT, worn: 0.65, name: 'Merrow', canon: 'Merrow, late of House Teal. Stood the ford with Lune. Look provisional.', provisional: true,
  height: 1.79, skin: '#c99a76', lip: '#a06e5e',
  build: { ...VANT.build, shoulders: 0.186, chest: 0.92, waist: 0.84, muscle: 0.86, neckW: 0.9, head: 1.05 },
  face: { jaw: 0.92, chin: 1.0, cheek: 1.12, narrow: 0.95, faceLen: 1.03, eyeSize: 0.98, eyeSpacing: 0.96, eyeTilt: 5, eyeSharp: 0.85, lidOpen: 0.58, nose: 1.04, mouth: 0.92, brow: 0.0008, browAsym: 4, browAngle: 0.3, browArch: 1.2, browThick: 0.9, smile: 0.12, iris: '#4f8a7a', irisSize: 0.5, browCol: '#1e1814' },
  hair: { style: 'swept', color: '#1e1814', part: -1, seed: 149, volume: 0.2, line: 0.12 },
  gear: { ...VANT.gear, tabard: false, gorget: false, scarf: true, pauldron: { side: 'L', size: 1.0, lames: 1, mat: 'accent' }, belt: true, kit: ['pouch'] },   /* Teal's colour kept at the throat and on one shoulder, under a Violet standard */
  palette: { ...VANT.palette, plate: '#b9b4a6', scarf: '#1f5f5b', gilt: '#a89468' },
  move: { ...VANT.move, formal: 0.7, confidence: 0.75, nerves: 0.15, bounce: 0.7, cadence: 1.05 } };

// The rank and file of the Assayers: the ones in the gallery at the Pairing, and the two who carry the litter. Canon (the old game's
// drawing of them): a tall white hood with a gilt band and a stone, a face under it with gold eyes, a white robe widening to a gilt
// hem, a stole in each man's colour with his tallies on it, a cape over the shoulders, boots that burn blue. The face is OURS.
export const ASSAYER = { ...VOSS, name: 'An Assayer', canon: 'An Assayer of the Assay, watching. Hood, robe, stole and gold eyes are canon; the face is provisional.', height: 1.88, worn: 0.12,
  build: { ...VOSS.build, shoulders: 0.2, chest: 0.98, waist: 0.94, neckW: 0.94, head: 1.03 }, face: { ...VOSS.face, jaw: 0.96, lidOpen: 0.5, browAngle: 0.7, smile: -0.1 },
  hair: { ...VOSS.hair, hood: { stone: '#2aa6a0', crown: false } }, palette: { ...VOSS.palette, coat: '#ded8ca', mantle: '#f0ebdf', trouser: '#cfc8b8', cloth: '#f0ebdf', stole: '#8a857c' },
  gear: { plate: false, belt: true, trousers: { m: 'coat' }, sleeves: { bell: 0.07, m: 'coat', trim: true, band: false, from: -0.1 }, robe: { len: 0.98, open: 0.02, pleats: 15, flare: 1.8, buttons: 0, arm: 0.06 }, mantle: { point: 0.05, drop: 0.23 }, stole: { len: 0.02 } },
  move: { ...VOSS.move, cadence: 0.8, bounce: 0.1, stance: 0.9 } };
export const ASSAY2 = { ansa: ANSA, oria: ORIA, corin: CORIN, voss: VOSS, blade: BLADE };
export const FOLK_OWN = { petra: PETRA, oswin: OSWIN, thorne: THORNE, merrow: MERROW };

// The court on the dais at the Keep. Canon: High Auditor Celestine Aurel watches her son from the dais, with her
// Wardens. Her dress here is OURS: the pale robe of the Accredited, long, with a mantle and a gorget, and her crown.
export const AUDITOR = { ...CELESTINE, worn: 0.02, name: 'The High Auditor', canon: 'High Auditor Celestine Aurel, on the dais at the Keep. Dress provisional.', provisional: true,
  palette: { ...CELESTINE.palette, coat: '#f2ede4', mantle: '#e6dcc4', cloth: '#d4b060' },
  gear: { plate: false, belt: true, sleeves: { m: 'coat', bell: 0.02, from: -0.1, band: false, trim: true }, robe: { len: 0.9, open: 0.06, pleats: 11, arm: 0.06 }, mantle: { point: 0.05, drop: 0.15 }, sash: { len: 0.2, w: 0.055 }, gorget: {} } };
export const WARDEN_POST = { ...WARDEN, name: 'A Warden', gear: { ...WARDEN.gear, sword: { len: 1.2, width: 0.03, guard: 0.08, guardMat: 'steel', halberd: true, butt: 0.86 } } };

// Kestrel Dray, four years before the fourth ring: the junior on the Array board who keeps the stack on Teal's island at
// night. Canon: an apprentice, a grey coat, no House. She does not give her name. The cut of the coat is ours.
export const KESTREL_STACK = { ...KESTREL, name: 'The apprentice', canon: 'Kestrel Dray as an apprentice at the vent stack, night twenty-five. Grey coat, no House. Look provisional.',
  palette: { ...KESTREL.palette, cloth: '#8a8d92', coat: '#8a8d92', under: '#8a8d92', trouser: '#3c4048', mantle: '#6c7078', scarf: '#c8a24a' },
  gear: { plate: false, belt: true, trousers: {}, boots: {}, sleeves: { m: 'coat', from: -0.1 }, cuffs: true, robe: { len: 0.3, open: 0.12, buttons: 4, arm: 0.06, trim: false }, scarf: true, kit: ['tools', 'book', 'keys'] } };   /* a working coat, the cuffs turned back off the hands, a lamp-yellow scarf against the river */

// Told apart feature by feature (OURS): noses, lips and cheeks that belong to one person each. The heirs are nineteen and
// unmarked: no lines on any of them, which is the point of an heir.
const own = (d, f) => { d.face = { ...d.face, ...f }; };
own(CORIN, { noseW: 0.94, gaunt: 0.35, lips: 0.8, browThick: 0.8 });
own(OSWIN, { noseW: 1.25, lips: 1.15, freckles: 0.7, cheek: 1.12 });
own(PETRA, { noseW: 0.94, hump: 0.6, lips: 0.85, chin: 1.08 });
own(THORNE, { hump: 1.3, noseW: 0.92, gaunt: 0.4, lips: 0.8, chin: 1.14 });
own(MERROW, { noseW: 1.05, lips: 1.2, gaunt: 0.25 });
own(ANSA, { gaunt: 0.4, hump: 0.7, lips: 0.95 }); own(ORIA, { gaunt: 0, hump: 0.7, lips: 1.1 });
own(VOSS, { gaunt: 0.9, hump: 1.6, lips: 0.6 });

// the burns on the palms are a valve hand's: nobody raised above has them (they are all cut from Kael's pattern, so it is said here)
for (const d of [CORIN, PETRA, OSWIN, THORNE]) d.palms = null;
