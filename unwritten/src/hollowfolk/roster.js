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
  head: { w: 0.20, h: 0.19, d: 0.185, eyeR: 0.029, eyeX: 0.042, cheek: 0.9, brow: 0.9, mouthW: 0.038 },
  arm: { upper: 0.12, fore: 0.155, r: 0.027, foreR: 0.024, wristR: 0.018, spread: 22 },
  hand: { fingers: 3, len: 0.054, r: 0.0102, palm: 0.040 },
  leg: { r: 0.036, shinR: 0.027, footL: 0.13, footW: 0.072 },
  palette: { base: '#6e9f9b', second: '#5a8b8c', inner: '#2e4d52', mark: '#47716f', face: '#86b2ab', iris: '#c9b07a', seam: '#cfd8c4', rough: 0.86, glaze: 0.25, seams: 0.25, marks: 'freckle', patch: 0.45, craze: 0.25 },
  temperament: { pace: 1.25, bounce: 1.2, sway: 0.8, gesture: 1.3, curiosity: 1.0, caution: 0.2 },
  voice: { pitch: 1.35, chambers: [620, 1480, 2600], breath: 0.35, bright: 0.8 },
};

export const ORU = {
  id: 'oru', name: 'Oru', seed: 11,
  // an elder memory singer: stooped, a long head, several small chambers instead of one, seams of old repairs
  legLen: 0.175, hipW: 0.052,
  torso: { w: 0.225, h: 0.32, d: 0.18, pear: 0.12, lean: 0.12, lump: 0.007, ridges: 3,
    hole: { rx: 0.033, ry: 0.044, ox: -0.012, oy: 0.04, tilt: -0.25, flare: 1.0 },
    extra: [{ x: 0.048, y: -0.05, rx: 0.022, ry: 0.027, tilt: 0.45 }, { x: -0.044, y: -0.07, rx: 0.017, ry: 0.020, tilt: -0.3 }, { x: 0.06, y: 0.065, rx: 0.013, ry: 0.016 }, { x: -0.01, y: -0.115, rx: 0.012, ry: 0.012 }] },
  neck: { len: 0.045, r: 0.032 },
  head: { w: 0.185, h: 0.20, d: 0.20, elong: 0.5, age: 1, eyeR: 0.024, eyeX: 0.041, cheek: 0.85, brow: 1.25, jaw: 0.9, mouthW: 0.036 },
  arm: { upper: 0.13, fore: 0.15, r: 0.025, foreR: 0.022, wristR: 0.017, spread: 18 },
  hand: { fingers: 4, len: 0.058, r: 0.0088, palm: 0.042 },
  leg: { r: 0.036, shinR: 0.027, footL: 0.13, footW: 0.074 },
  palette: { base: '#d6c39b', second: '#c29a5e', inner: '#6e4b2e', mark: '#a98450', face: '#e2d3ae', iris: '#5c7c72', seam: '#8f6036', rough: 0.9, glaze: 0.15, seams: 0.9, marks: 'speckle', patch: 0.55, craze: 1.0 },
  temperament: { pace: 0.6, bounce: 0.45, sway: 0.6, gesture: 0.8, curiosity: 0.6, caution: 0.4 },
  voice: { pitch: 0.78, chambers: [360, 920, 2050], breath: 0.6, bright: 0.45 },
};

export const BRANN = {
  id: 'brann', name: 'Brann', seed: 7,
  // a chamber sculptor: broad and heavy, thick limbs, one great chamber, a body patterned with repairs
  legLen: 0.2, hipW: 0.07,
  torso: { w: 0.315, h: 0.315, d: 0.225, pear: 0.2, lump: 0.008, ridges: 2,
    hole: { rx: 0.074, ry: 0.086, ox: -0.006, oy: -0.004, tilt: 0.12, flare: 0.7 } },
  neck: { len: 0.024, r: 0.052 },
  head: { w: 0.235, h: 0.19, d: 0.205, flat: 0.35, age: 0.35, furrow: 1, jaw: 1.3, eyeR: 0.025, eyeX: 0.047, cheek: 1.25, brow: 1.45, mouthW: 0.044 },
  arm: { upper: 0.12, fore: 0.14, r: 0.041, foreR: 0.038, wristR: 0.028, spread: 27 },
  hand: { fingers: 4, len: 0.05, r: 0.0135, palm: 0.052 },
  leg: { r: 0.053, shinR: 0.041, footL: 0.158, footW: 0.098 },
  palette: { base: '#b0603f', second: '#984f33', inner: '#46281d', mark: '#7a3d29', face: '#c0714f', iris: '#c9a35c', seam: '#dcbd93', rough: 0.9, glaze: 0.08, seams: 0.6, marks: 'bands', patch: 0.5, craze: 0.6 },
  gear: { harness: true },
  temperament: { pace: 0.72, bounce: 0.55, sway: 1.45, gesture: 0.9, curiosity: 0.3, caution: 0.9 },
  voice: { pitch: 0.62, chambers: [240, 700, 1650], breath: 0.3, bright: 0.35 },
};

export const ALL = [TAVI, ORU, BRANN];
