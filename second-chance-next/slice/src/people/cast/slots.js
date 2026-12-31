/* CAST: every number a body of mine is posed with. The first twenty go by the names poses in content files use; the rest are what those cannot say.
   Every pose in ../core/poses.js works here as well (shared(), below), so a blow or a fall is written once for everybody. Metres and radians, in the person's own space (feet at 0, facing +z).
   Left is +x. A limb with a target (w = 1) puts its hand or foot there and the elbow or knee follows; 0 goes back to plain angles. */
const names = ['hipY', 'hipRX', 'hipRY', 'spineX', 'spineY', 'headX', 'headY', 'sLX', 'sLZ', 'eL', 'sRX', 'sRZ', 'eR', 'tL', 'kL', 'tR', 'kR', 'roll', 'tLZ', 'tRZ',
  'hipX', 'hipZ', 'spineZ', 'neckX', 'headZ', 'clL', 'clR', 'clLY', 'clRY', 'sLY', 'sRY', 'wLX', 'wLY', 'wLZ', 'wRX', 'wRY', 'wRZ', 'tLY', 'tRY', 'aLX', 'aLZ', 'aRX', 'aRZ', 'level',       /* level: 1 when the legs are only angles and he has to be let down on to his feet; 2 when the pose has him on the floor or in the air */
  'fL', 'iL', 'uL', 'fR', 'iR', 'uR'];                      /* fingers, index, thumb: 0 as carved, 1 a fist, -0.4 spread flat */
export const LIMB = 8;                                      /* w x y z elbow, then how the hand or foot is turned: x y z */
for (const l of ['hL', 'hR', 'gL', 'gR']) for (const s of ['w', 'x', 'y', 'z', 'e', 'a', 'b', 'c']) names.push(l + s);
/* the face: jaw open, brow up and brow angry or sad on each side, lids (0 as carved, 1 shut, below 0 wide), low lids, corners of the mouth up and out */
names.push('jaw', 'bUL', 'bUR', 'bA', 'lid', 'low', 'moU', 'moR', 'moO', 'moP');
export const S = Object.fromEntries(names.map((n, i) => [n, i])), N = names.length;
/* { sLX: 0.4, handL: [x, y, z], turnL: [x, y, z], elbowL: a, footL: [...], stepL: [...], kneeL: a } to pairs of slot and number */
const LONG = { handL: 'hL', handR: 'hR', footL: 'gL', footR: 'gR' }, TURN = { turnL: 'hL', turnR: 'hR', stepL: 'gL', stepR: 'gR' }, BEND = { elbowL: 'hLe', elbowR: 'hRe', kneeL: 'gLe', kneeR: 'gRe' };
/* a pose of the shared kind (three angles for every joint, ../core/poses.js) as my numbers. arms: only the arms and the hands */
export function shared(T, J, Y, o, arms) {
  const a = (n, k) => T[J[n] * 3 + k]; for (let i = 0; i < 2; i++) { const L = i ? 'R' : 'L', d = i ? -1 : 1; o[S['s' + L + 'X']] = -a('sh' + L, 0); o[S['s' + L + 'Y']] = d * a('sh' + L, 1); o[S['s' + L + 'Z']] = d * a('sh' + L, 2); o[S['e' + L]] = -a('el' + L, 0); o[S['w' + L + 'X']] = a('ha' + L, 0); o[S['w' + L + 'Y']] = d * a('ha' + L, 1); o[S['w' + L + 'Z']] = d * a('ha' + L, 2); o[S['cl' + L]] = d * a('cl' + L, 2); o[S['cl' + L + 'Y']] = -d * a('cl' + L, 1); const g = T[Y + 1 + i], f = g < 0.18 ? 0.12 : 0.12 + (g - 0.18) * 1.05; o[S['f' + L]] = o[S['i' + L]] = f; o[S['u' + L]] = f * 0.8; o[S[(i ? 'hR' : 'hL') + 'w']] = 0; } if (arms) return;
  o[S.hipRX] = a('hips', 0); o[S.hipRY] = a('hips', 1); o[S.roll] = a('hips', 2); o[S.spineX] = a('spine', 0) + a('spine2', 0) + a('chest', 0); o[S.spineY] = a('spine', 1) + a('spine2', 1) + a('chest', 1); o[S.spineZ] = a('spine', 2) + a('spine2', 2) + a('chest', 2); const n = a('neck', 0), h = a('head', 0), H = (h + 0.9 * n) / 0.965; o[S.headX] = H; o[S.neckX] = n - 0.35 * H; o[S.headY] = a('neck', 1) + a('head', 1); o[S.headZ] = a('neck', 2) + a('head', 2);
  for (let i = 0; i < 2; i++) { const L = i ? 'R' : 'L', d = i ? -1 : 1; o[S['t' + L]] = -a('th' + L, 0); o[S['t' + L + 'Y']] = d * a('th' + L, 1); o[S['t' + L + 'Z']] = d * a('th' + L, 2); o[S['k' + L]] = a('shn' + L, 0); o[S['a' + L + 'X']] = a('ft' + L, 0); o[S['a' + L + 'Z']] = d * a('ft' + L, 2); o[S[(i ? 'gR' : 'gL') + 'w']] = 0; } o[S.hipY] = T[Y]; o[S.level] = 1;
}
export function pairs(d) {
  const out = []; for (const k in d) { if (k[0] === '_') continue; const v = d[k];
    if (LONG[k]) { const p = LONG[k]; if (!v) { out.push([S[p + 'w'], 0]); continue; } out.push([S[p + 'w'], 1], [S[p + 'x'], v[0]], [S[p + 'y'], v[1]], [S[p + 'z'], v[2]]); } else if (TURN[k]) { const p = TURN[k]; out.push([S[p + 'a'], v[0]], [S[p + 'b'], v[1]], [S[p + 'c'], v[2]]); } else if (BEND[k]) out.push([S[BEND[k]], v]);
    else if (S[k] !== undefined) out.push([S[k], v]); else throw new Error(`the body has no "${k}"`); } return out;
}
