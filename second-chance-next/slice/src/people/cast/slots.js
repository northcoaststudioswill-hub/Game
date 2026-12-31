/* CAST: every number a body of mine is posed with. The first twenty are the ones in ../poses.js, by the same names, so any pose anybody
   writes for the game works here; the rest are what those twenty cannot say. Metres and radians, in the person's own space (feet at 0, facing +z).
   Left is +x. A limb with a target (w = 1) puts its hand or foot there and the elbow or knee follows; 0 goes back to plain angles. */
const names = ['hipY', 'hipRX', 'hipRY', 'spineX', 'spineY', 'headX', 'headY', 'sLX', 'sLZ', 'eL', 'sRX', 'sRZ', 'eR', 'tL', 'kL', 'tR', 'kR', 'roll', 'tLZ', 'tRZ',
  'hipX', 'hipZ', 'spineZ', 'neckX', 'headZ', 'clL', 'clR', 'clLY', 'clRY', 'sLY', 'sRY', 'wLX', 'wLY', 'wLZ', 'wRX', 'wRY', 'wRZ',
  'fL', 'iL', 'uL', 'fR', 'iR', 'uR'];                      /* fingers, index, thumb: 0 as carved, 1 a fist, -0.4 spread flat */
export const LIMB = 8;                                      /* w x y z elbow, then how the hand or foot is turned: x y z */
for (const l of ['hL', 'hR', 'gL', 'gR']) for (const s of ['w', 'x', 'y', 'z', 'e', 'a', 'b', 'c']) names.push(l + s);
/* the face: jaw open, brow up and brow angry or sad on each side, lids (0 as carved, 1 shut, below 0 wide), low lids, corners of the mouth up and out */
names.push('jaw', 'bUL', 'bUR', 'bA', 'lid', 'low', 'moU', 'moR', 'moO', 'moP');
export const S = Object.fromEntries(names.map((n, i) => [n, i])), N = names.length;
/* { sLX: 0.4, handL: [x, y, z], turnL: [x, y, z], elbowL: a, footL: [...], stepL: [...], kneeL: a } to pairs of slot and number */
const LONG = { handL: 'hL', handR: 'hR', footL: 'gL', footR: 'gR' }, TURN = { turnL: 'hL', turnR: 'hR', stepL: 'gL', stepR: 'gR' }, BEND = { elbowL: 'hLe', elbowR: 'hRe', kneeL: 'gLe', kneeR: 'gRe' };
export function pairs(d) {
  const out = []; for (const k in d) { if (k[0] === '_') continue; const v = d[k];
    if (LONG[k]) { const p = LONG[k]; if (!v) { out.push([S[p + 'w'], 0]); continue; } out.push([S[p + 'w'], 1], [S[p + 'x'], v[0]], [S[p + 'y'], v[1]], [S[p + 'z'], v[2]]); } else if (TURN[k]) { const p = TURN[k]; out.push([S[p + 'a'], v[0]], [S[p + 'b'], v[1]], [S[p + 'c'], v[2]]); } else if (BEND[k]) out.push([S[BEND[k]], v]);
    else if (S[k] !== undefined) out.push([S[k], v]); else throw new Error(`the body has no "${k}"`); } return out;
}
