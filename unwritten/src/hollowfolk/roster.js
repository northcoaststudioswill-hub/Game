// The individuals. A definition is all it takes to make a new one: anatomy, pigment, temperament
// (how they move) and resonance (how they sound). Anything left out takes the species default
// (anatomy.js withDefaults).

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

// --- the Clay Shelf, on the terrace by the Bright Door

export const HANN = {
  id: 'hann', name: 'Hann', seed: 19,
  // a clay-digger: the biggest of them, low and round as a storage jar, short strong arms, a heavy jaw
  legLen: 0.17, hipW: 0.075,
  torso: { w: 0.33, h: 0.33, d: 0.26, pear: 0.28, lump: 0.009, ridges: 1,
    hole: { rx: 0.06, ry: 0.07, ox: 0.01, oy: -0.03, tilt: -0.1, flare: 0.8 },
    extra: [{ x: -0.07, y: 0.07, rx: 0.018, ry: 0.02, tilt: 0.3 }] },
  neck: { len: 0.02, r: 0.05 },
  head: { w: 0.22, h: 0.18, d: 0.2, flat: 0.2, age: 0.8, jaw: 1.35, eyeR: 0.022, eyeX: 0.046, cheek: 1.35, brow: 1.1, mouthW: 0.05 },
  arm: { upper: 0.11, fore: 0.13, r: 0.04, foreR: 0.037, wristR: 0.027, spread: 30 },
  hand: { fingers: 4, len: 0.052, r: 0.0135, palm: 0.054 },
  leg: { r: 0.055, shinR: 0.043, footL: 0.15, footW: 0.1 },
  palette: { base: '#b98a4e', second: '#a37440', inner: '#4d3420', mark: '#7c5a33', face: '#c99a5e', iris: '#8fb0a0', seam: '#e2cfa4', rough: 0.95, glaze: 0.05, seams: 0.5, marks: 'speckle', patch: 0.6, craze: 0.8 },
  temperament: { pace: 0.55, bounce: 0.7, sway: 1.6, gesture: 1.0, curiosity: 0.5, caution: 0.5 },
  voice: { pitch: 0.55, chambers: [220, 640, 1500], breath: 0.6, bright: 0.3 },
};

export const DARRA = {
  id: 'darra', name: 'Darra', seed: 23,
  // the youngest in the valley: small, quick, a big round head, long feet, a chamber still bright from the kiln
  legLen: 0.17,
  torso: { w: 0.19, h: 0.25, d: 0.16, pear: 0.06, lump: 0.003,
    hole: { rx: 0.046, ry: 0.058, ox: -0.01, oy: 0.0, tilt: 0.4, flare: 1.0 } },
  neck: { len: 0.03, r: 0.03 },
  head: { w: 0.215, h: 0.2, d: 0.2, eyeR: 0.033, eyeX: 0.044, cheek: 0.95, brow: 0.75, mouthW: 0.034 },
  arm: { upper: 0.11, fore: 0.14, r: 0.025, foreR: 0.022, wristR: 0.017, spread: 24 },
  hand: { fingers: 3, len: 0.05, r: 0.0098, palm: 0.036 },
  leg: { r: 0.033, shinR: 0.025, footL: 0.135, footW: 0.07 },
  palette: { base: '#c27a66', second: '#b06655', inner: '#4f2c25', mark: '#e0a58a', face: '#d18e78', iris: '#d9c07e', seam: '#f0d8c0', rough: 0.8, glaze: 0.4, seams: 0.15, marks: 'freckle', patch: 0.3, craze: 0.1 },
  temperament: { pace: 1.45, bounce: 1.5, sway: 0.7, gesture: 1.45, curiosity: 1.0, caution: 0.15 },
  voice: { pitch: 1.5, chambers: [700, 1650, 2900], breath: 0.25, bright: 0.95 },
};

export const UMU = {
  id: 'umu', name: 'Umu', seed: 31,
  // the chime-keeper: tall for one of them and thin, pale as unfired slip, a small chamber, a long neck
  legLen: 0.21, hipW: 0.05,
  torso: { w: 0.2, h: 0.32, d: 0.16, pear: 0.0, lean: 0.06, lump: 0.004,
    hole: { rx: 0.03, ry: 0.05, ox: 0.0, oy: 0.03, tilt: 0.0, flare: 1.2 } },
  neck: { len: 0.06, r: 0.027 },
  head: { w: 0.17, h: 0.21, d: 0.18, elong: 0.35, eyeR: 0.027, eyeX: 0.038, cheek: 0.7, brow: 0.8, mouthW: 0.03 },
  arm: { upper: 0.14, fore: 0.165, r: 0.022, foreR: 0.02, wristR: 0.015, spread: 16 },
  hand: { fingers: 4, len: 0.064, r: 0.0085, palm: 0.036 },
  leg: { r: 0.032, shinR: 0.024, footL: 0.125, footW: 0.065 },
  palette: { base: '#e3ddcc', second: '#cfc8b5', inner: '#5d5a52', mark: '#9db0b6', face: '#ece6d6', iris: '#5f7f8c', seam: '#b9a98a', rough: 0.82, glaze: 0.3, seams: 0.3, marks: 'bands', patch: 0.25, craze: 0.5 },
  temperament: { pace: 0.85, bounce: 0.5, sway: 0.5, gesture: 0.85, curiosity: 0.55, caution: 0.85 },
  voice: { pitch: 1.1, chambers: [520, 1300, 2700], breath: 0.7, bright: 0.6 },
};

export const ALL = [ORU, BRANN, HANN, DARRA, UMU];
