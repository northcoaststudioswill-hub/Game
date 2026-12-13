// The people of the back half of the Assay. Canon gives names, Houses and a line or two each; every look
// here is PROVISIONAL.
//  The Sisters Vey, House Teal: "they stand a hand apart and watch where a man would have to put his feet to
//    reach them both"; Ansa is the older, Oria the younger.
//  Corin Ashby, House Violet: keeps a slate; his father owes a debt; he lit the lamp on the ridge.
//  Halden Voss, the senior Assayer: ivory, a violet stole, a small crown; a halberd; a white cloak.
import { KAEL, VANT } from './defs.js';
import { CELESTINE, WARDEN, KESTREL } from './before.js';

export const ANSA = { ...VANT, name: 'Ansa Vey', canon: 'Ansa Vey, House Teal, the older sister. Look provisional.', provisional: true,
  height: 1.8, skin: '#e6c6a8', lip: '#b47a70',
  build: { ...VANT.build, shoulders: 0.178, chest: 0.92, waist: 0.8, hipW: 0.96, muscle: 0.86, neckW: 0.84, head: 1.05 },
  face: { jaw: 0.9, chin: 1.0, cheek: 1.12, narrow: 0.97, faceLen: 1.0, eyeSize: 1.0, eyeSpacing: 0.98, eyeTilt: 7, eyeSharp: 0.9, lidOpen: 0.52, nose: 0.96, mouth: 0.9, brow: 0.001, browAsym: 0, browAngle: 0.6, browArch: 1.1, browThick: 0.75, smile: 0.0, lash: 1.3, iris: '#62b0a4', irisSize: 0.52, browCol: '#2a211c' },
  hair: { style: 'tied', color: '#2e2622', seed: 31, line: 0.08 },
  gear: { ...VANT.gear, pauldron: { size: 1.0, lames: 1, mat: 'accent' }, sword: { len: 0.88, width: 0.02, guard: 0.16, guardMat: 'steel', gripMat: 'cloth' } },
  move: { ...VANT.move, cadence: 1.05, formal: 1, confidence: 0.95, nerves: 0 } };
export const ORIA = { ...ANSA, name: 'Oria Vey', canon: 'Oria Vey, House Teal, the younger sister. Look provisional.',
  height: 1.76, face: { ...ANSA.face, eyeSize: 1.08, lidOpen: 0.66, eyeSharp: 0.6, smile: 0.25, browAngle: -0.2 },
  hair: { style: 'tail', color: '#2e2622', seed: 47, line: 0.08 },
  move: { ...ANSA.move, confidence: 0.8, nerves: 0.2, bounce: 0.8 } };

export const CORIN = { ...KAEL, name: 'Corin Ashby', canon: 'Corin Ashby, House Violet. Look provisional.', provisional: true, expressive: false, smudge: null,
  height: 1.76, skin: '#dcb898', lip: '#b07e70',
  build: { ...KAEL.build, shoulders: 0.19, chest: 0.94, muscle: 0.86, neckW: 0.92, head: 1.06, hand: 1.0 },
  face: { jaw: 0.94, chin: 0.98, cheek: 1.06, narrow: 1.0, faceLen: 1.0, eyeSize: 1.04, eyeSpacing: 1.0, eyeTilt: -1, eyeSharp: 0.4, lidOpen: 0.78, nose: 1.0, mouth: 0.92, brow: 0.0016, browAsym: 2, browAngle: -1.0, browArch: 0.9, browThick: 0.9, smile: -0.1, iris: '#7a6a4a', irisSize: 0.52, browCol: '#4a3a2a' },
  hair: { style: 'crop', color: '#5a4630', seed: 61 },
  gear: { cuirass: { sun: false }, gorget: { high: 0.03 }, fauld: 2, pauldron: { size: 0.98, lames: 1 }, tassetLen: 0.3, belt: true, sword: { len: 0.84, width: 0.022, guard: 0.15 } },
  move: { ...KAEL.move, formal: 0.7, confidence: 0.4, nerves: 0.7, cadence: 1.1 } };

export const VOSS = { ...VANT, name: 'Assayer Voss', canon: 'Halden Voss, the senior Assayer: ivory, a violet stole, a small crown. Look provisional.', provisional: true,
  height: 1.96, skin: '#ecdccc', lip: '#b89088',
  build: { ...VANT.build, shoulders: 0.21, chest: 1.04, waist: 0.96, muscle: 0.95, neckW: 1.0, head: 1.06 },
  face: { jaw: 1.02, chin: 1.06, cheek: 1.0, narrow: 0.96, faceLen: 1.06, eyeSize: 0.9, eyeSpacing: 0.98, eyeTilt: 4, eyeSharp: 1.0, lidOpen: 0.44, nose: 1.14, mouth: 0.9, brow: 0.0004, browAsym: 0, browAngle: 1.0, browArch: 0.8, browThick: 0.9, smile: 0.2, iris: '#e8c25a', irisSize: 0.5, browCol: '#c8c2b4' },
  hair: { style: 'crop', color: '#e8e4dc', crown: true, seed: 83, line: 0.06 },
  palette: { plate: '#fbf8f0', gilt: '#e8c25a', cloth: '#f4f0e6', under: '#e6dfd0', leather: '#cfc2a8', glove: '#b8a47a', boot: '#d8cfbe', bronze: '#c09a50', steel: '#e4e6e8', accent: '#7a5ac8' },
  gear: { cuirass: { sun: false }, gorget: { high: 0.05 }, fauld: 2, fauldMat: 'cloth', pauldron: { size: 1.2, lames: 2, mat: 'accent' }, tassetLen: 0.4,
    sword: { len: 0.98, width: 0.03, guard: 0.1, guardMat: 'gilt', gripMat: 'cloth', halberd: true }, tabard: { len: 0.5, w: 0.1 },
    cape: { w: 0.38, len: 1.0, color: '#f6f2e8', hem: '#e8c25a', lining: '#e8e0d0', flare: 1.4 } },
  move: { ...VANT.move, cadence: 0.85, formal: 1, confidence: 1, nerves: 0, bounce: 0.3, stance: 1.05 } };

// The Auditor's Blade (the Pinning): canon gives only that he has stood behind her chair for thirty years and killed for her
// all that time. The look is OURS: older than every cadet, grey and close-cropped, in her ivory and gold, a long plain sword.
export const BLADE = { ...WARDEN, name: "The Auditor's Blade", canon: "The Auditor's Blade, her own champion: thirty years behind her chair. Look provisional.", provisional: true,
  height: 1.97, skin: '#d8b496', lip: '#a87a6a',
  build: { ...WARDEN.build, shoulders: 0.205, chest: 1.02, waist: 0.98, muscle: 0.9, neckW: 1.02, head: 1.04 },
  face: { ...WARDEN.face, jaw: 1.06, chin: 1.04, cheek: 0.94, faceLen: 1.06, eyeSize: 0.88, lidOpen: 0.4, eyeSharp: 1.0, nose: 1.1, mouth: 0.86, smile: -0.25, browAngle: 0.8, browThick: 1.0, iris: '#7a7a72', browCol: '#a8a49c' },
  hair: { style: 'crop', color: '#a8a49c', seed: 113, line: 0.04 },
  palette: { plate: '#ece6d8', gilt: '#d4b060', cloth: '#e6dcc4', under: '#cfc4ac', leather: '#8a7454', glove: '#6a5a44', boot: '#5a4c3c', bronze: '#b08a48', steel: '#d4d6d8', accent: '#d4b060' },
  gear: { cuirass: { sun: true }, gorget: { high: 0.06 }, fauld: 2, pauldron: { size: 1.1, lames: 2, mat: 'accent' }, tassetLen: 0.38,
    sword: { len: 1.02, width: 0.026, guard: 0.18, guardMat: 'gilt', gripMat: 'leather' } },
  move: { ...WARDEN.move, cadence: 0.9, formal: 1, confidence: 1, nerves: 0, bounce: 0.2, stance: 1.0 } };

export const ASSAY2 = { ansa: ANSA, oria: ORIA, corin: CORIN, voss: VOSS, blade: BLADE };

// The court on the dais at the Keep. Canon: High Auditor Celestine Aurel watches her son from the dais, with her
// Wardens. Her dress here is OURS: the pale robe of the Accredited, long, with a mantle and a gorget, and her crown.
export const AUDITOR = { ...CELESTINE, name: 'The High Auditor', canon: 'High Auditor Celestine Aurel, on the dais at the Keep. Dress provisional.', provisional: true,
  palette: { ...CELESTINE.palette, coat: '#f2ede4', mantle: '#e6dcc4', cloth: '#d4b060' },
  gear: { plate: false, belt: true, sleeves: { m: 'coat', bell: 0.02, from: -0.1, band: false, trim: true }, robe: { len: 0.9, open: 0.06, pleats: 11, arm: 0.06 }, mantle: { point: 0.05, drop: 0.15 }, sash: { len: 0.2, w: 0.055 }, gorget: {} } };
export const WARDEN_POST = { ...WARDEN, name: 'A Warden', gear: { ...WARDEN.gear, sword: { len: 1.2, width: 0.03, guard: 0.08, guardMat: 'steel', halberd: true } } };

// Kestrel Dray, four years before the fourth ring: the junior on the Array board who keeps the stack on Teal's island at
// night. Canon: an apprentice, a grey coat, no House. She does not give her name. The cut of the coat is ours.
export const KESTREL_STACK = { ...KESTREL, name: 'The apprentice', canon: 'Kestrel Dray as an apprentice at the vent stack, night twenty-five. Grey coat, no House. Look provisional.',
  palette: { ...KESTREL.palette, cloth: '#6c7078', coat: '#8a8d92', under: '#5a5e66', trouser: '#3c4048', mantle: '#6c7078' },
  gear: { plate: false, belt: true, trousers: {}, boots: {}, sleeves: { m: 'coat', from: -0.1 }, robe: { len: 0.3, open: 0.12, buttons: 4, arm: 0.06, trim: false }, kit: ['tools', 'book'] } };
