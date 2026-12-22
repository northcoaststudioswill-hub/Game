// Character definitions. Anatomy, face, hair, palette, gear and movement are all data:
// a new cadet is a new entry here, not new code.
//
// Canon sources: sootborn/docs/STORY_BIBLE.md (v0.92). Where canon gives no physical description
// the design is provisional and marked so; it can change without touching the builder.

export const KAEL = { worn: 0.6,
  name: 'Kael', canon: 'Gilded Kael Brennick, cadet of House Violet under a bought name. Day nineteen.',
  height: 1.86,                 // the Gilding wired his long bones for height
  build: { shoulders: 0.212, chest: 1.06, waist: 0.92, hipW: 0.96, depth: 1.02, muscle: 1.1, thigh: 1.05, calf: 1.05, neckW: 1.06, hand: 1.14, head: 1.12, torso: 0.96, leg: 1.06, arm: 1.0 },   // long bones: the Gilding's height is in the legs
  skin: '#c8976d', lip: '#a8705c',
  expressive: true,             // his face changes with the moment (char/expression.js)
  face: {
    // open, level, a little wary: a furnace hand's face under a bought name
    jaw: 1.06, chin: 1.02, cheek: 1.05, narrow: 0.98, faceLen: 1.0, eyeSize: 1.04, eyeSpacing: 1.0, eyeTilt: 3, eyeSharp: 0.55,
    lidOpen: 0.68, nose: 1.02, mouth: 1.02, brow: 0.0, browAsym: 3, browAngle: 1.3, browArch: 0.6, browThick: 1.25, smile: 0.05,
    iris: '#dca63a', irisSize: 0.56, browCol: '#6a4718',
  },
  smudge: [-0.047, 0.058, 0.078, 0.017],   // the same soot smudge on the same cheek
  hair: { style: 'swept', color: '#d9a63c', streak: '#2a1d16', part: -1, band: true, bandAt: 1.56, seed: 11, volume: 0.3, line: 0.2 },   // the band sits low on the brow, where the fringe leaves it showing
  palette: { plate: '#dccaa2', gilt: '#d4a446', cloth: '#593c9e', under: '#281f48', leather: '#3d2a1e', glove: '#2f231c', boot: '#2b2019', bronze: '#9a6636', steel: '#c8ccd2' },
  palms: 1,                     // the valve burns he would not let the Gilding take
  gloved: true,                 // the valve burns stay; gloves hide them
  gear: {
    cuirass: {}, gorget: { high: 0.028 }, fauld: 3, pauldron: { size: 1.12, lames: 2 }, tassetLen: 0.3, belt: true, sash: { len: 0.2, w: 0.055 },
    sword: { len: 0.82, width: 0.027, guard: 0.15, hook: 0.2 }, ram: 'L', washer: true,   // canon (bible v0.66): the blade shows its hook from the Assay on
    cape: { w: 0.32, len: 0.56, color: '#593c9e', hem: '#d2a34a', lining: '#2a1f5e' },
  },
  // he learned from a furnace before he learned their forms
  move: { cadence: 1.0, stride: 1.06, stance: 1.15, guardHigh: 0.85, lean: 6, bounce: 1.1, anticipation: 0.9, recovery: 1.15, turn: 1.25, formal: 0.2, confidence: 0.85, nerves: 0.1 },
};

// Captain Vant, House Teal. Canon: captains Teal at the Ford; later Dockmaster; remembers the Assay fondly.
// Appearance is PROVISIONAL: canon gives none. Tall, long-necked, upright; a formally trained duellist.
export const VANT = { worn: 0.15,
  name: 'Vant', canon: 'Captain Vant of House Teal. Appearance provisional.', provisional: true,
  height: 1.9,
  build: { shoulders: 0.194, chest: 0.95, waist: 0.86, hipW: 0.9, depth: 0.95, muscle: 0.88, thigh: 0.95, calf: 0.95, neckW: 0.92, neck: 1.15, hand: 1.04, head: 1.08, torso: 1.02, leg: 1.05, arm: 1.03 },
  skin: '#e3bea0', lip: '#b98276',
  face: {
    // long, narrow, composed: narrow eyes under high arched brows, a long nose, a thin mouth
    jaw: 0.93, chin: 1.08, cheek: 1.1, narrow: 0.95, faceLen: 1.05, eyeSize: 0.9, eyeSpacing: 0.96, eyeTilt: 6, eyeSharp: 0.95,
    lidOpen: 0.5, nose: 1.16, mouth: 0.86, brow: 0.0012, browAsym: 0, browAngle: 0.5, browArch: 1.2, browThick: 0.8, smile: 0.0, lash: 0.85,
    iris: '#e0c26c', irisSize: 0.5, browCol: '#3a2a20',
  },
  hair: { style: 'tied', color: '#4a3324', seed: 5, line: 0.1 },
  palette: { plate: '#f2ede1', gilt: '#cdb27c', cloth: '#23807a', under: '#1c3a39', leather: '#30302c', glove: '#2b2d2a', boot: '#252522', bronze: '#8f7a5a', steel: '#d6dade', accent: '#23807a' },
  gloved: true,
  gear: {
    cuirass: { sun: false }, gorget: { high: 0.048 }, fauld: 2, pauldron: { size: 1.14, lames: 1, mat: 'accent' }, tassetLen: 0.36, fauldMat: 'accent',
    sword: { len: 0.92, width: 0.022, guard: 0.17, guardMat: 'steel', gripMat: 'cloth' },
    tabard: { len: 0.22, w: 0.088 },
  },
  move: { cadence: 0.92, stride: 1.0, stance: 0.9, guardHigh: 1.1, lean: 1, bounce: 0.6, anticipation: 1.15, recovery: 0.95, turn: 0.9, formal: 1.0, confidence: 0.95, nerves: 0.05 },
};

// Vant as he is met at the Ford (OURS): the captain's short teal cape, which nobody else in teal wears. Kept off VANT,
// because the Veys, the Wardens and Teal's line are built from him.
export const CAPTAIN = { ...VANT, expressive: true, gear: { ...VANT.gear, cape: { w: 0.3, len: 0.62, color: '#1d6a66', hem: '#cdb27c', lining: '#12302f' } } };

// Lucan Aurel, Celestine's son: on the ridge at the Ford, watching. Gold cloak lined in blue, a circlet, finned pauldrons.
export const LUCAN = { worn: 0.04,
  name: 'Lucan', canon: 'Lucan Aurel. The High Auditor had a son. Watching from the ridge.',   // his look is canon (bible, v0.69): crown of five with a blue stone, gilt collar, blue tabard hemmed in gilt, gold cloak lined dark blue
  height: 1.88,
  build: { shoulders: 0.204, chest: 1.0, waist: 0.88, hipW: 0.92, depth: 0.98, muscle: 1.0, thigh: 1.0, calf: 1.0, neckW: 1.0, hand: 1.08, head: 1.1, torso: 1.0, leg: 1.04, arm: 1.0 },
  skin: '#e6c3a2', lip: '#b8806e',
  // the High Auditor's son: fine-boned, heavy-lidded, sure of the room
  face: { jaw: 0.95, chin: 1.04, cheek: 1.1, narrow: 0.96, faceLen: 1.02, eyeSize: 1.02, eyeSpacing: 0.98, eyeTilt: 4, eyeSharp: 0.7, lidOpen: 0.56, nose: 0.98, mouth: 0.95, brow: 0.0006, browAsym: 0, browAngle: 0.2, browArch: 0.9, browThick: 0.95, smile: 0.3, lash: 1.2, iris: '#6f9fd8', irisSize: 0.54, browCol: '#a8802e' },
  hair: { style: 'tail', tie: 'gilt', color: '#e8c873', seed: 23, line: 0.1, crown: { rays: 5, span: 1.15, stone: '#3f6fd0' } },
  palette: { stone: '#2f62cc', plate: '#f3ecda', gilt: '#e0b452', cloth: '#2f55a6', under: '#24345c', leather: '#3a2c22', glove: '#2c2620', boot: '#231d18', bronze: '#a77a42', steel: '#d8dcdf', accent: '#d6a842' },
  gloved: true,
  gear: { cuirass: { stone: true }, gorget: { high: 0.05, m: 'gilt' }, fauld: 2, pauldron: { size: 1.12, lames: 1, fin: true }, sash: { len: 0.3, w: 0.075 }, tassetLen: 0.32, sword: { len: 0.86, width: 0.024, guard: 0.16 }, cape: { w: 0.4, len: 0.95, color: '#d6a842', hem: '#2a3f74', lining: '#1e2c58', flare: 1.5 } },
  move: { cadence: 0.9, stride: 1.0, stance: 1.0, guardHigh: 1.0, lean: 0, bounce: 0.5, anticipation: 1.0, recovery: 1.0, turn: 1.0, formal: 1.0, confidence: 1.0, nerves: 0 },
};
// Cadets watching from the tree line. Faces and names are not canon; they are the crowd.
export const TEAL_CADET = { ...VANT, name: 'Teal cadet', canon: 'A Teal cadet, watching.', height: 1.78, skin: '#d9ae8c',
  face: { jaw: 1.04, chin: 0.96, cheek: 1.0, narrow: 1.0, faceLen: 0.97, eyeSize: 1.08, eyeSpacing: 1.02, eyeTilt: 0, eyeSharp: 0.25, lidOpen: 0.8, nose: 0.94, mouth: 1.05, brow: 0.0008, browAngle: -0.2, browArch: 0.8, browThick: 1.3, smile: 0.2, iris: '#5d7f6a', irisSize: 0.55, browCol: '#2c2018' }, hair: { style: 'crop', color: '#3a2a1e', seed: 41 }, gear: { cuirass: { plackart: false, sun: false }, gorget: false, fauld: 1, pauldron: { size: 0.9, lames: 0, mat: 'accent' }, tabard: { len: 0.2, w: 0.085 } } };
export const VIOLET_CADET = { ...KAEL, name: 'Violet cadet', canon: 'A Violet cadet, watching.', height: 1.72, smudge: null, palms: null, skin: '#b98a66', face: { jaw: 0.98, chin: 1.0, cheek: 1.08, narrow: 0.97, faceLen: 0.99, eyeSize: 1.0, eyeSpacing: 1.0, eyeTilt: 5, eyeSharp: 0.75, lidOpen: 0.62, nose: 0.96, mouth: 0.98, brow: 0.0, browAsym: 0, browAngle: 0.8, browArch: 0.9, browThick: 1.0, smile: 0.1, lash: 1.15, iris: '#8a5f36', irisSize: 0.55, browCol: '#3a2418' }, hair: { style: 'pinned', color: '#5a3a26', seed: 52 }, gear: { cuirass: { plackart: false }, gorget: false, fauld: 1, pauldron: { size: 0.9, lames: 0 }, cape: null, tabard: { len: 0.2, w: 0.085 } } };

// Edric Sorrel, Clerk of the Count, fourth ring of the Spire, nine years after the furnace: the same man
// out of plate. Canon gives the name, the post and the gloves. The clothes are PROVISIONAL.
export const CLERK = { ...KAEL, worn: 0.15, name: 'Clerk Sorrel', canon: 'Kael as Edric Sorrel, Clerk of the Count, the night before the Stair. Dress provisional.', provisional: true,
  // A clerk of the Accredited, dressed in layers (ours): a dark shirt and trousers, the pale gilt-trimmed robe canon gives
  // the Accredited, an ink-blue mantle and sash, and the plate of an office, not a war: a gorget, one pauldron, bracers, greaves.
  palette: { ...KAEL.palette, plate: '#efe8d6', cloth: '#2c3444', coat: '#e6dcc4', mantle: '#2c3444', under: '#1f1d24', trouser: '#24222a', glove: '#2a211b', boot: '#211a15', leather: '#3a2a1e' },
  gear: { plate: false, belt: true, sleeves: { bell: 0.004 }, robe: { len: 0.4, open: 0.16 }, mantle: { point: 0.035 }, sash: { len: 0.14, w: 0.05 },
    gorget: {}, pauldron: { side: 'L', size: 0.86, lames: 1 }, vambrace: {}, greave: {}, poleyn: {}, kit: ['book', 'keys', 'pouch'], washer: true },
  move: { ...KAEL.move, stance: 1.0, lean: 0, bounce: 0.5, formal: 0.2, nerves: 0.05 } };

// Dorian Aldane, sixteen, the youngest in the Assay. Canon: he shared his bread on the lift; somebody loved him
// enough to pay for lessons; he is paired with Kael on the first night and carried out by the other door.
// Canon gives no description: everything below is PROVISIONAL. Not yet sorted into a House, so no House colour.
export const DORIAN = { ...VANT, worn: 0.5, name: 'Dorian', canon: 'Dorian Aldane, sixteen. The Pairing, the first night. Appearance provisional.', provisional: true, expressive: true,
  height: 1.7, skin: '#e0b894', lip: '#b98070',
  build: { ...VANT.build, shoulders: 0.19, chest: 0.96, muscle: 0.9, neckW: 0.94, neck: 1.0, head: 1.04 },
  face: { jaw: 0.94, chin: 0.96, cheek: 1.1, narrow: 1.02, faceLen: 0.95, eyeSize: 1.12, eyeSpacing: 1.0, eyeTilt: -2, eyeSharp: 0.2, lidOpen: 0.86, nose: 0.92, mouth: 0.96, brow: 0.0015, browAngle: -1.2, browArch: 1.0, browThick: 0.95, smile: 0.0, iris: '#6a7f9a', irisSize: 0.58, browCol: '#5a4028' },
  hair: { style: 'crop', color: '#7a5634', seed: 23 },
  palette: { plate: '#e8e1d0', gilt: '#c9ad74', cloth: '#a3967c', under: '#3a3936', leather: '#3a2c22', glove: '#2c2620', boot: '#231d18', bronze: '#8f7a5a', steel: '#d6dade', accent: '#8c8a84' },
  gear: { cuirass: { plackart: false, sun: false }, gorget: false, fauld: 1, pauldron: { size: 1.02, lames: 0 }, tassetLen: 0.28, sword: { len: 0.84, width: 0.022, guard: 0.16 },
    // (OURS) an undyed tabard, because no House has him yet; plate cut for somebody wider; the pouch the bread came out of
    tabard: { len: 0.2, w: 0.08 }, belt: true, kit: [['pouch', 0.8]] },
  move: { ...VANT.move, formal: 0.8, confidence: 0.35, nerves: 0.6, tremble: 1 },
};
export const CHARACTERS = { KAEL, VANT, LUCAN, TEAL_CADET, VIOLET_CADET, DORIAN };
