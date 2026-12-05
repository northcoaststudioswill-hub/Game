// The individuals. A definition is all it takes to make a new one: anatomy, pigment, temperament
// (how they move) and resonance (how they sound). Anything left out takes the species default
// (anatomy.js withDefaults).

export const TAVI = {
  id: 'tavi', name: 'Tavi', seed: 3,
  // a compact, light young adult: narrow torso, long arms, small round head, big eyes
  legLen: 0.19,
  torso: { w: 0.215, h: 0.29, d: 0.17, pear: 0.05, lump: 0.004,
    hole: { rx: 0.050, ry: 0.070, ox: 0.016, oy: -0.012, tilt: 0.32, flare: 0.9 } },
  neck: { len: 0.032, r: 0.034 },
  head: { w: 0.20, h: 0.19, d: 0.185, eyeR: 0.029, eyeX: 0.042, cheek: 0.9, brow: 0.9, mouthW: 0.030 },
  arm: { upper: 0.12, fore: 0.155, r: 0.027, foreR: 0.024, wristR: 0.018, spread: 22 },
  hand: { fingers: 3, len: 0.054, r: 0.0102, palm: 0.040 },
  leg: { r: 0.036, shinR: 0.027, footL: 0.13, footW: 0.072 },
  palette: { base: '#6e9f9b', second: '#5a8b8c', inner: '#2e4d52', mark: '#47716f', face: '#86b2ab', iris: '#c9b07a', seam: '#cfd8c4', rough: 0.86, glaze: 0.25, seams: 0.25, marks: 'freckle', patch: 0.45 },
  temperament: { pace: 1.25, bounce: 1.2, sway: 0.8, gesture: 1.3, curiosity: 1.0, caution: 0.2 },
  voice: { pitch: 1.35, chambers: [620, 1480, 2600], breath: 0.35, bright: 0.8 },
};
