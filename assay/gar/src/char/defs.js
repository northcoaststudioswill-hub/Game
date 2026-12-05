// Character definitions. Anatomy, face, hair, palette, gear and movement are all data:
// a new cadet is a new entry here, not new code.
//
// Canon sources: sootborn/docs/STORY_BIBLE.md (v0.92). Where canon gives no physical description
// the design is provisional and marked so; it can change without touching the builder.

export const KAEL = {
  name: 'Kael', canon: 'Gilded Kael Brennick, cadet of House Violet under a bought name. Day nineteen.',
  height: 1.86,                 // the Gilding wired his long bones for height
  build: { shoulders: 0.226, chest: 1.06, waist: 0.92, hipW: 0.96, depth: 1.02, muscle: 1.12, thigh: 1.05, calf: 1.05, neckW: 1.08, hand: 1.07, head: 1.0, torso: 0.96, leg: 1.05, arm: 1.0 },   // long bones: the Gilding's height is in the legs
  skin: '#c8976d', lip: '#a8705c',
  face: {
    jaw: 1.06, chin: 1.02, cheek: 1.05, narrow: 0.98, faceLen: 1.0, eyeSize: 1.05, eyeSpacing: 1.0, eyeTilt: 3,
    lidOpen: 0.68, nose: 1.02, mouth: 1.02, brow: 0.0006, browAsym: 3, browAngle: 1.2, browArch: 0.7, browThick: 1.15,
    iris: '#dca63a', irisSize: 0.56, brow_: 'dark gold', browCol: '#6a4718',
  },
  smudge: [-0.047, 0.058, 0.078, 0.017],   // the same soot smudge on the same cheek
  hair: { style: 'swept', color: '#d9a63c', streak: '#2a1d16', part: -1, band: true, seed: 11, volume: 0.3, line: 0.2 },
  palette: { plate: '#cfbf9f', gilt: '#d4a446', cloth: '#4b2a70', under: '#2d1b45', leather: '#3d2a1e', glove: '#2f231c', boot: '#2b2019', bronze: '#9a6636', steel: '#c8ccd2' },
  gloved: true,                 // the valve burns stay; gloves hide them
  gear: {
    cuirass: { off: 0.014 }, gorget: { high: 0.028 }, fauld: 3, pauldron: { size: 1.06, lames: 2 }, tassetLen: 0.3,
    sword: { len: 0.82, width: 0.027, guard: 0.15 }, ram: 'L', washer: true,
    cape: { w: 0.36, len: 0.6, color: '#4a1f66', hem: '#d2a34a' },
  },
  // he learned from a furnace before he learned their forms
  move: { cadence: 1.0, stride: 1.06, stance: 1.15, guardHigh: 0.85, lean: 6, bounce: 1.1, anticipation: 0.9, recovery: 1.15, turn: 1.25, formal: 0.2, confidence: 0.85, nerves: 0.1 },
};

// Captain Vant, House Teal. Canon: captains Teal at the Ford; later Dockmaster; remembers the Assay fondly.
// Appearance is PROVISIONAL: canon gives none. Tall, long-necked, upright; a formally trained duellist.
export const VANT = {
  name: 'Vant', canon: 'Captain Vant of House Teal. Appearance provisional.', provisional: true,
  height: 1.9,
  build: { shoulders: 0.204, chest: 0.95, waist: 0.86, hipW: 0.9, depth: 0.95, muscle: 0.88, thigh: 0.95, calf: 0.95, neckW: 0.92, neck: 1.15, hand: 0.96, head: 0.97, torso: 1.02, leg: 1.04, arm: 1.03 },
  skin: '#e3bea0', lip: '#b98276',
  face: {
    jaw: 0.92, chin: 1.12, cheek: 1.18, narrow: 0.95, faceLen: 1.03, eyeSize: 0.94, eyeSpacing: 0.97, eyeTilt: -2,
    lidOpen: 0.6, nose: 1.14, mouth: 0.9, brow: -0.0004, browAsym: 0, browAngle: -0.6, browArch: 0.4, browThick: 0.9,
    iris: '#e0c26c', irisSize: 0.5, browCol: '#3a2a20',
  },
  hair: { style: 'tied', color: '#4a3324', seed: 5, line: 0.1 },
  palette: { plate: '#f2ede1', gilt: '#cdb27c', cloth: '#1f6e69', under: '#1c3a39', leather: '#30302c', glove: '#2b2d2a', boot: '#252522', bronze: '#8f7a5a', steel: '#d6dade', accent: '#1f6e69' },
  gloved: true,
  gear: {
    cuirass: { off: 0.013 }, gorget: { high: 0.048 }, fauld: 2, pauldron: { size: 1.14, lames: 1, mat: 'accent' }, tassetLen: 0.36, fauldMat: 'accent',
    sword: { len: 0.92, width: 0.022, guard: 0.17, guardMat: 'steel', gripMat: 'cloth' },
    tabard: { len: 0.22, w: 0.088 },
  },
  move: { cadence: 0.92, stride: 1.0, stance: 0.9, guardHigh: 1.1, lean: 1, bounce: 0.6, anticipation: 1.15, recovery: 0.95, turn: 0.9, formal: 1.0, confidence: 0.95, nerves: 0.05 },
};

// Lucan Aurel, Celestine's son: on the ridge at the Ford, watching. Gold cloak lined in blue, a circlet, finned pauldrons.
export const LUCAN = {
  name: 'Lucan', canon: 'Lucan Aurel. The High Auditor had a son. Watching from the ridge.',
  height: 1.88,
  build: { shoulders: 0.218, chest: 1.0, waist: 0.88, hipW: 0.92, depth: 0.98, muscle: 1.0, thigh: 1.0, calf: 1.0, neckW: 1.0, hand: 1.0, head: 0.98, torso: 1.0, leg: 1.03, arm: 1.0 },
  skin: '#e6c3a2', lip: '#b8806e',
  face: { jaw: 0.98, chin: 1.08, cheek: 1.12, narrow: 0.95, faceLen: 1.04, eyeSize: 0.98, eyeSpacing: 0.98, eyeTilt: 2, lidOpen: 0.55, nose: 1.0, mouth: 0.95, brow: 0, browAsym: 0, browAngle: 0.3, browArch: 0.6, browThick: 0.9, iris: '#7fa6d6', irisSize: 0.5, browCol: '#c8a050' },
  hair: { style: 'tail', color: '#e8c873', seed: 23, band: true, line: 0.1 },
  palette: { plate: '#f3ecda', gilt: '#e0b452', cloth: '#d6a842', under: '#24345c', leather: '#3a2c22', glove: '#2c2620', boot: '#231d18', bronze: '#a77a42', steel: '#d8dcdf', accent: '#d6a842' },
  gloved: true,
  gear: { cuirass: { off: 0.013 }, gorget: { high: 0.04 }, fauld: 2, pauldron: { size: 1.12, lames: 1, fin: true }, tassetLen: 0.32, sword: { len: 0.86, width: 0.024, guard: 0.16 }, cape: { w: 0.4, len: 0.95, color: '#d6a842', hem: '#2a3f74', flare: 1.5 } },
  move: { cadence: 0.9, stride: 1.0, stance: 1.0, guardHigh: 1.0, lean: 0, bounce: 0.5, anticipation: 1.0, recovery: 1.0, turn: 1.0, formal: 1.0, confidence: 1.0, nerves: 0 },
};
// Cadets watching from the tree line. Faces and names are not canon; they are the crowd.
export const TEAL_CADET = { ...VANT, name: 'Teal cadet', canon: 'A Teal cadet, watching.', height: 1.78, hair: { style: 'crop', color: '#3a2a1e', seed: 41 }, gear: { cuirass: { off: 0.012 }, gorget: false, fauld: 1, pauldron: { size: 0.9, lames: 0, mat: 'accent' }, tabard: { len: 0.2, w: 0.085 } } };
export const VIOLET_CADET = { ...KAEL, name: 'Violet cadet', canon: 'A Violet cadet, watching.', height: 1.72, smudge: null, face: { ...KAEL.face, iris: '#8a6a3a', browAsym: 0 }, hair: { style: 'pinned', color: '#5a3a26', seed: 52 }, gear: { cuirass: { off: 0.012 }, gorget: false, fauld: 1, pauldron: { size: 0.9, lames: 0 }, cape: null } };

export const CHARACTERS = { KAEL, VANT, LUCAN, TEAL_CADET, VIOLET_CADET };
