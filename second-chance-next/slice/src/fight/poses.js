/* FIGHT: how it looks to hit somebody and to be hit. Still poses on the channels of people/poses.js; the figure travels between them, and the
   code in dez.js and men.js decides how fast. Forward is positive for arms and thighs; spineY above 0 brings his RIGHT shoulder forward.
   m_ is one of the men, d_ is Dez. */
const FLIP = { spineY: -1, hipRY: -1, headY: -1, roll: -1 }, SWAP = { sLX: 'sRX', sLZ: 'sRZ', eL: 'eR', tL: 'tR', kL: 'kR', tLZ: 'tRZ' }; for (const k of Object.keys(SWAP)) SWAP[SWAP[k]] = k;
export const mirror = p => Object.fromEntries(Object.entries(p).map(([k, v]) => [SWAP[k] || k, v * (FLIP[k] || 1)]));
const legs = { tL: 0.42, kL: 0.42, tR: -0.34, kR: 0.4, hipY: -0.06 };
/* ---------- the two men. _r is his right arm */
const MEN = {
  /* hands up, chin down: he can see you */
  m_guard: { ...legs, spineX: 0.2, spineY: 0.22, headX: 0.14, sLX: 1.2, sLZ: 0.14, eL: 1.95, sRX: 1.08, sRZ: 0.16, eR: 2.15 },
  m_block: { ...legs, hipY: -0.12, spineX: 0.36, headX: 0.42, sLX: 1.62, sLZ: -0.12, eL: 2.2, sRX: 1.58, sRZ: -0.1, eR: 2.25, kL: 0.62, kR: 0.6 },
  /* the big one: the whole arm goes back and out. It is a door opening */
  m_wind_r: { spineY: -0.98, hipRY: -0.34, spineX: -0.16, headX: 0.1, sRX: -0.55, sRZ: 1.42, eR: 1.15, sLX: 1.15, sLZ: 0.25, eL: 0.9, tL: 0.5, kL: 0.3, tR: -0.42, kR: 0.55, hipY: -0.08 },
  m_swing_r: { spineY: 0.72, hipRY: 0.3, spineX: 0.34, sRX: 1.5, sRZ: 0.18, eR: 0.22, sLX: 0.35, sLZ: 0.35, eL: 1.7, tL: 0.8, kL: 0.8, tR: -0.62, kR: 0.18, hipY: -0.15 },
  m_over_r: { spineY: 1.3, hipRY: 0.5, spineX: 0.72, headX: 0.2, sRX: 1.05, sRZ: -0.4, eR: 0.5, sLX: -0.45, sLZ: 0.7, eL: 0.9, tL: 0.95, kL: 1.15, tR: -0.7, kR: 0.4, hipY: -0.24, roll: -0.12 },
  /* the quick one: short, elbow tucked, all from the shoulder */
  m_quick_r: { spineY: -0.62, hipRY: -0.2, spineX: 0.14, headX: 0.16, sRX: 0.1, sRZ: 0.55, eR: 2.35, sLX: 1.35, sLZ: 0.1, eL: 1.35, tL: 0.5, kL: 0.55, tR: -0.35, kR: 0.5, hipY: -0.12 },
  m_straight_r: { spineY: 0.66, hipRY: 0.25, spineX: 0.26, sRX: 1.58, sRZ: 0.02, eR: 0.06, sLX: 1.0, eL: 2.2, tL: 0.7, kL: 0.62, tR: -0.58, kR: 0.16, hipY: -0.12 },
  /* both arms wide: he wants to hold you. Hit him */
  m_wide: { spineX: -0.14, headX: 0.12, sLX: 0.62, sLZ: 1.5, eL: 0.42, sRX: 0.62, sRZ: 1.5, eR: 0.42, tL: 0.4, kL: 0.4, tR: -0.3, kR: 0.35, hipY: -0.06 },
  m_hug: { spineX: 0.26, headX: 0.1, sLX: 1.32, sLZ: -0.02, eL: 1.02, sRX: 1.28, sRZ: -0.02, eR: 1.1, tL: 0.42, kL: 0.4, tR: -0.42, kR: 0.3, hipY: -0.08 },
  m_miss_hug: { spineX: 0.72, headX: 0.1, sLX: 1.0, sLZ: -0.3, eL: 1.7, sRX: 1.0, sRZ: -0.3, eR: 1.7, tL: 0.7, kL: 0.75, tR: -0.3, kR: 0.4, hipY: -0.16 },
  /* blind: hands out in front of him, feeling for a wall or a man */
  m_grope: { spineX: 0.12, headX: -0.06, sLX: 1.42, sLZ: 0.34, eL: 0.3, sRX: 1.02, sRZ: 0.42, eR: 0.62, tL: 0.3, kL: 0.4, tR: -0.2, kR: 0.42, hipY: -0.08 },
  m_grope_2: { spineX: 0.16, spineY: 0.3, headX: -0.02, sLX: 1.05, sLZ: 0.5, eL: 0.6, sRX: 1.45, sRZ: 0.3, eR: 0.28, tL: -0.18, kL: 0.4, tR: 0.3, kR: 0.4, hipY: -0.08 },
  m_match: { spineX: 0.12, headX: 0.2, sRX: 1.18, sRZ: -0.12, eR: 1.5, sLX: 1.02, sLZ: -0.2, eL: 1.75, tL: 0.12, tR: -0.1, kL: 0.15, kR: 0.15 },
  /* what a blow does */
  m_head: { spineX: -0.34, spineY: 0.45, headX: -0.55, headY: 0.4, sLX: 0.5, sLZ: 0.7, eL: 1.1, sRX: 0.2, sRZ: 0.6, eR: 0.9, tL: 0.55, kL: 0.55, tR: -0.1, kR: 0.65, hipY: -0.07, roll: 0.1 },
  m_gut: { spineX: 0.98, headX: 0.1, sLX: 0.95, sLZ: -0.12, eL: 1.75, sRX: 0.8, sRZ: -0.1, eR: 1.9, tL: 0.55, kL: 0.7, tR: -0.1, kR: 0.72, hipY: -0.17 },
  m_reel: { spineX: -0.42, headX: -0.5, sLX: 0.9, sLZ: 1.05, eL: 0.5, sRX: 0.6, sRZ: 1.2, eR: 0.7, tL: 0.85, kL: 0.6, tR: -0.12, kR: 0.7, hipY: -0.12, roll: 0.16 },
  m_wall: { spineX: -0.2, headX: -0.35, sLX: -0.2, sLZ: 0.95, eL: 0.4, sRX: -0.1, sRZ: 1.05, eR: 0.5, tL: 0.5, kL: 0.75, tR: 0.28, kR: 0.65, hipY: -0.16 },
  m_held: { spineX: -0.24, headX: -0.2, sLX: 1.1, sLZ: 0.3, eL: 1.7, sRX: 1.0, sRZ: 0.35, eR: 1.8, tL: 0.3, kL: 0.5, tR: -0.28, kR: 0.5, hipY: -0.04 },
  m_fly: { hipRX: 0.5, spineX: 0.5, sLX: 1.9, sLZ: 0.6, eL: 0.3, sRX: 1.7, sRZ: 0.7, eR: 0.3, tL: 0.2, kL: 0.9, tR: -0.3, kR: 1.0, hipY: -0.1 },
  m_floor: { hipRX: -1.36, hipY: -0.8, spineX: 0.2, headX: 0.35, sLX: 0.5, sLZ: 0.8, eL: 0.6, sRX: 0.9, sRZ: 0.3, eR: 1.5, tL: 0.75, kL: 1.15, tR: 0.2, kR: 0.5 },
  m_knee: { hipY: -0.44, spineX: 0.5, headX: 0.2, tL: 1.45, kL: 1.5, tR: -0.1, kR: 1.6, sLX: 0.9, eL: 0.5, sRX: 0.15, eR: 0.5, sRZ: 0.25 },
  /* finished: sitting in the wet with his legs out. The last one gets up again, and keeps his hands where you can see them */
  m_sit: { hipY: -0.8, hipRX: -0.18, spineX: 0.5, headX: 0.5, headY: 0.3, tL: 1.5, kL: 0.3, tR: 1.25, kR: 0.65, tLZ: 0.16, tRZ: 0.2, sLX: 0.15, sLZ: 0.24, eL: 0.35, sRX: 0.5, sRZ: 0.1, eR: 0.9, roll: 0.08 },
  m_spent: { spineX: 0.16, headX: 0.05, sLX: 0.85, sLZ: 0.42, eL: 1.7, sRX: 0.78, sRZ: 0.46, eR: 1.8, tL: 0.22, kL: 0.42, tR: -0.1, kR: 0.36, hipY: -0.05, roll: 0.05 },
  /* going through somebody else's things */
  m_rummage: { hipY: -0.42, spineX: 0.66, headX: 0.42, tL: 1.5, kL: 1.86, tR: 0.55, kR: 1.9, sLX: 0.95, eL: 0.5, sRX: 1.0, eR: 0.8, sLZ: 0.1, sRZ: 0.06 },
  m_hold_up: { spineX: 0.1, headX: 0.3, sLX: 1.35, eL: 1.15, sLZ: 0.12, sRX: 1.1, eR: 1.45, sRZ: 0.05, tL: 0.06, tR: -0.06 },
  /* a hand out, and somebody else's coat in it */
  m_coat: { hipRX: -0.06, spineX: -0.12, spineY: 0.42, headX: 0.12, sRX: 1.5, sRZ: 0.02, eR: 0.16, sLX: 1.25, sLZ: 0.05, eL: 0.5, tL: 0.72, kL: 0.5, tR: -0.36, kR: 0.72, hipY: -0.16 }
};
/* ---------- Dez */
const DEZ = {
  d_jab: { spineY: -0.6, hipRY: -0.22, spineX: 0.2, headX: 0.1, sLX: 1.6, sLZ: -0.02, eL: 0.04, sRX: 0.95, sRZ: 0.12, eR: 2.3, tL: 0.66, kL: 0.6, tR: -0.46, kR: 0.16, hipY: -0.09 },
  d_cross: { spineY: 0.78, hipRY: 0.3, spineX: 0.3, headX: 0.1, sRX: 1.62, sRZ: -0.02, eR: 0.04, sLX: 1.0, sLZ: 0.1, eL: 2.3, tL: 0.72, kL: 0.72, tR: -0.62, kR: 0.2, hipY: -0.12 },
  d_hook: { spineY: -1.05, hipRY: -0.4, spineX: 0.42, headX: -0.05, sLX: 1.05, sLZ: 0.62, eL: 1.45, sRX: 0.9, eR: 2.3, tL: 0.6, kL: 0.8, tR: -0.35, kR: 0.5, hipY: -0.2, roll: 0.1 },
  /* the one you earn: from under his arm, everything behind it */
  d_counter: { spineY: 1.1, hipRY: 0.5, spineX: 0.24, headX: -0.15, sRX: 1.85, sRZ: 0.12, eR: 1.15, sLX: 0.5, sLZ: 0.4, eL: 1.9, tL: 0.78, kL: 0.55, tR: -0.7, kR: 0.22, hipY: -0.06 },
  d_wind_jab: { spineY: 0.3, spineX: 0.2, sLX: 0.9, eL: 2.2, sRX: 0.95, eR: 2.3, tL: 0.5, kL: 0.55, tR: -0.32, kR: 0.4, hipY: -0.08 },
  d_wind_cross: { spineY: -0.45, spineX: 0.2, sRX: 0.5, sRZ: 0.35, eR: 2.35, sLX: 1.15, eL: 1.7, tL: 0.45, kL: 0.5, tR: -0.35, kR: 0.5, hipY: -0.1 },
  d_wind_hook: { spineY: 0.75, hipRY: 0.3, spineX: 0.34, sLX: 0.3, sLZ: 0.7, eL: 1.6, sRX: 1.0, eR: 2.2, tL: 0.55, kL: 0.8, tR: -0.3, kR: 0.7, hipY: -0.2 },
  d_wind_counter: { spineY: -0.7, hipRY: -0.3, spineX: 0.55, sRX: 0.1, sRZ: 0.35, eR: 1.9, sLX: 1.1, eL: 1.9, tL: 0.9, kL: 1.2, tR: -0.1, kR: 0.9, hipY: -0.3 },
  /* under the arm */
  d_slip_l: { hipY: -0.27, spineX: 0.52, spineY: 0.3, headX: -0.2, roll: -0.3, sLX: 1.35, eL: 2.1, sRX: 1.3, eR: 2.2, tL: 1.0, kL: 1.15, tR: 0.15, kR: 1.2, tLZ: 0.2 },
  d_slip_r: null,
  d_back: { hipY: -0.12, spineX: -0.2, headX: 0.25, sLX: 1.3, eL: 1.85, sRX: 1.05, eR: 2.2, tL: 0.85, kL: 0.5, tR: -0.15, kR: 0.75 },
  d_knee: { hipY: -0.44, spineX: 0.55, headX: 0.35, tL: 1.45, kL: 1.5, tR: -0.1, kR: 1.6, sLX: 0.95, eL: 0.45, sRX: 0.1, eR: 0.5, sRZ: 0.2 },
  d_head: { spineX: -0.32, spineY: -0.5, headX: -0.5, headY: -0.35, sLX: 0.6, sLZ: 0.45, eL: 1.7, sRX: 0.3, sRZ: 0.65, eR: 1.1, tL: 0.55, kL: 0.6, tR: -0.1, kR: 0.65, hipY: -0.08, roll: -0.08 },
  d_gut: { spineX: 0.88, headX: 0.15, sLX: 0.9, sLZ: -0.1, eL: 1.8, sRX: 0.8, sRZ: -0.1, eR: 1.9, tL: 0.55, kL: 0.75, tR: -0.1, kR: 0.75, hipY: -0.18 },
  d_blocked: { spineX: -0.08, spineY: 0.3, sLX: 1.15, sLZ: 0.6, eL: 1.3, sRX: 0.8, sRZ: 0.2, eR: 2.1, tL: 0.4, kL: 0.4, tR: -0.3, kR: 0.4, hipY: -0.05 },
  d_held: { spineX: -0.24, headX: -0.32, sLX: 0.35, sLZ: 0.3, eL: 1.5, sRX: 0.35, sRZ: 0.3, eR: 1.5, tL: 0.5, kL: 0.9, tR: 0.05, kR: 0.5, hipY: 0.02 },
  d_elbow: { spineY: -1.05, hipRY: -0.3, spineX: 0.1, headY: -0.5, sLX: -0.95, sLZ: 0.6, eL: 1.9, sRX: 1.0, eR: 1.9, tL: 0.4, kL: 0.4, tR: -0.35, kR: 0.4, hipY: -0.05 },
  /* running, and not getting anywhere */
  d_strain_a: { spineX: 0.52, headX: -0.25, sLX: -0.75, sLZ: 0.5, eL: 0.3, sRX: -0.6, sRZ: 0.55, eR: 0.3, tL: 1.15, kL: 1.0, tR: -0.5, kR: 0.35, hipRX: 0.16, hipY: -0.07 },
  d_strain_b: { spineX: 0.5, headX: -0.25, sLX: -0.6, sLZ: 0.55, eL: 0.3, sRX: -0.8, sRZ: 0.5, eR: 0.35, tL: -0.5, kL: 0.35, tR: 1.15, kR: 1.0, hipRX: 0.16, hipY: -0.04 },
  d_tear: { spineX: 0.75, headX: -0.4, sLX: 0.9, sLZ: 0.6, eL: 0.4, sRX: 0.5, sRZ: 0.8, eR: 0.5, tL: 1.3, kL: 0.9, tR: -0.75, kR: 0.6, hipRX: 0.18, hipY: -0.16 },
  /* sore, and then hardly standing: the only health there is to read */
  d_stand_1: { ...legs, spineX: 0.34, spineY: 0.2, headX: 0.1, sLX: 1.0, eL: 1.9, sLZ: 0.1, sRX: 0.42, eR: 1.75, sRZ: -0.16, roll: -0.07 },
  d_stand_2: { ...legs, hipY: -0.14, spineX: 0.62, headX: 0.12, headY: 0.15, sLX: 0.72, eL: 1.2, sLZ: 0.1, sRX: 0.5, eR: 1.8, sRZ: -0.2, roll: -0.13, kL: 0.65, kR: 0.7, tL: 0.55 },
  /* hands on him */
  d_reach: { spineX: 0.34, sLX: 1.42, sLZ: 0.12, eL: 0.2, sRX: 1.42, sRZ: 0.12, eR: 0.2, tL: 0.75, kL: 0.7, tR: -0.5, kR: 0.2, hipY: -0.12 },
  d_hold: { spineX: 0.12, headX: 0.05, sLX: 1.35, sLZ: 0.02, eL: 0.85, sRX: 1.35, sRZ: 0.02, eR: 0.85, tL: 0.42, kL: 0.4, tR: -0.4, kR: 0.35, hipY: -0.08 },
  d_shove: { spineX: 0.5, headX: -0.2, sLX: 1.5, sLZ: 0.05, eL: 0.02, sRX: 1.5, sRZ: 0.05, eR: 0.02, tL: 0.95, kL: 0.8, tR: -0.75, kR: 0.12, hipY: -0.18 },
  d_throw: { hipRY: -0.7, spineY: -1.0, spineX: 0.85, headX: -0.1, sLX: 0.5, sLZ: 0.35, eL: 0.6, sRX: 1.5, sRZ: -0.3, eR: 0.5, tL: 0.8, kL: 1.0, tR: 0.1, kR: 0.7, hipY: -0.26, roll: 0.12 },
  d_wind_bottle: { spineY: -0.7, spineX: -0.14, headX: -0.1, sRX: 2.5, sRZ: 0.3, eR: 1.25, sLX: 1.3, sLZ: 0.2, eL: 0.4, tL: 0.55, kL: 0.35, tR: -0.35, kR: 0.5, hipY: -0.05 },
  d_bottle: { spineY: 0.8, spineX: 0.45, sRX: 1.2, sRZ: -0.1, eR: 0.15, sLX: 0.3, sLZ: 0.4, eL: 1.2, tL: 0.8, kL: 0.8, tR: -0.6, kR: 0.2, hipY: -0.14 },
  d_flat: { hipRX: 1.42, hipY: -0.83, spineX: 0.06, headX: -0.1, headY: 0.6, sLX: 2.5, sLZ: 0.5, eL: 0.7, sRX: 0.1, sRZ: 0.5, eR: 0.6, tL: 0.05, kL: 0.35, tR: 0.0, kR: 0.05 }
};
DEZ.d_slip_r = mirror(DEZ.d_slip_l);
/* open hands: somebody feeling about, reaching, holding, or holding them up. Everything else is a fist */
const OPEN = /grope|wide|hug|spent|sit|floor|rummage|hold_up|reach|shove|flat|knee|reel|head|wall/, GRIP = /coat|d_hold|match|bottle/, FACE = [[/wind|swing|straight|quick|over|cross|jab|hook|counter|bottle|elbow|shove|throw|strain|tear/, 'angry'], [/grope|spent/, 'afraid'], [/head|gut|reel|wall|sit|floor|held|knee|flat|stand_2/, 'hurt'], [/./, 'set']];
export function addPoses(people) {
  /* a body with fingers and a face is told what to do with them; one without is not asked */
  const add = (n, p) => { const g = OPEN.test(n) ? 0.12 : GRIP.test(n) ? 0.8 : 1, q = { gripL: g, gripR: g, face: FACE.find(f => f[0].test(n))[1], ...p }; try { people.addPose(n, q); } catch (e) { people.addPose(n, p); } };
  for (const set of [MEN, DEZ]) for (const n in set) add(n, set[n]); for (const n in MEN) if (n.endsWith('_r')) add(n.slice(0, -1) + 'l', mirror(MEN[n]));
}
