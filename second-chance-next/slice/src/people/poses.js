/* PEOPLE: poses for the stand-in body. A pose writes 20 numbers (radians, metres): it is given the figure's own time and how fast
   it is going, so a walk keeps step with the ground. Positive means forward for arms and thighs. Hands are a second layer on top. */
export const CH = { hipY: 0, hipRX: 1, hipRY: 2, spineX: 3, spineY: 4, headX: 5, headY: 6, sLX: 7, sLZ: 8, eL: 9, sRX: 10, sRZ: 11, eR: 12, tL: 13, kL: 14, tR: 15, kR: 16, roll: 17, tLZ: 18, tRZ: 19 }, NCH = 20;
const { hipY, hipRX, hipRY, spineX, spineY, headX, sLX, sLZ, eL, sRX, sRZ, eR, tL, kL, tR, kR, roll } = CH, sin = Math.sin, cos = Math.cos;
const stride = (o, p, a, arm, bend) => { const s = sin(p), c = cos(p); o[tL] = s * a; o[tR] = -s * a; o[kL] = Math.max(0, c) * a * bend + 0.08; o[kR] = Math.max(0, -c) * a * bend + 0.08; o[sLX] = -s * arm; o[sRX] = s * arm; o[hipRY] = s * a * 0.16; o[spineY] = -s * a * 0.3; };
export const POSES = {
  idle(o, t) { const b = sin(t * 1.7) * 0.012; o[spineX] = 0.03 + b; o[sLZ] = o[sRZ] = 0.1 + b; o[eL] = o[eR] = 0.22; o[tL] = 0.04; o[tR] = -0.04; o[hipY] = b * 0.3; },
  still(o) { o[sLZ] = o[sRZ] = 0.06; o[eL] = o[eR] = 0.1; },
  walk(o, t, f) { stride(o, f.phase, 0.42, 0.34, 1.1); o[spineX] = 0.05; o[sLZ] = o[sRZ] = 0.1; o[eL] = o[eR] = 0.35; o[hipY] = Math.abs(cos(f.phase)) * 0.02 - 0.02; },
  run(o, t, f) { stride(o, f.phase, 0.85, 0.8, 1.5); o[spineX] = 0.24; o[sLZ] = o[sRZ] = 0.14; o[eL] = o[eR] = 1.5; o[hipY] = Math.abs(cos(f.phase)) * 0.06 - 0.05; },
  climb(o, t, f) { const s = sin(f.phase); o[sLX] = 2.4 + s * 0.45; o[sRX] = 2.4 - s * 0.45; o[eL] = 0.7 + s * 0.4; o[eR] = 0.7 - s * 0.4; o[tL] = 0.9 - s * 0.5; o[tR] = 0.9 + s * 0.5; o[kL] = 1.3 - s * 0.4; o[kR] = 1.3 + s * 0.4; o[spineX] = 0.05; },
  guard(o, t) { const b = sin(t * 5) * 0.03; o[spineY] = 0.35; o[spineX] = 0.16; o[sLX] = 1.05 + b; o[sRX] = 0.85 - b; o[eL] = 1.9; o[eR] = 2.1; o[sLZ] = 0.2; o[sRZ] = 0.25; o[tL] = 0.35; o[tR] = -0.3; o[kL] = 0.35; o[kR] = 0.4; o[hipY] = -0.05 + b * 0.3; },
  punch(o) { o[spineY] = -0.5; o[spineX] = 0.28; o[sRX] = 1.6; o[eR] = 0.05; o[sLX] = 0.9; o[eL] = 2.1; o[tL] = 0.5; o[tR] = -0.5; o[kL] = 0.45; o[kR] = 0.2; o[hipY] = -0.06; },
  windup(o) { o[spineY] = 0.8; o[spineX] = -0.1; o[sRX] = -0.5; o[sRZ] = 0.9; o[eR] = 1.7; o[sLX] = 0.7; o[eL] = 1.4; o[tL] = 0.3; o[tR] = -0.3; o[kL] = 0.2; o[kR] = 0.3; },
  hurt(o) { o[spineX] = 0.6; o[headX] = 0.4; o[sLX] = 0.6; o[sRX] = 0.6; o[eL] = o[eR] = 1.6; o[tL] = 0.3; o[kL] = 0.5; o[kR] = 0.3; o[hipY] = -0.08; },
  down(o) { o[hipY] = -0.62; o[roll] = 0.1; o[spineX] = 0.35; o[headX] = 0.5; o[tL] = 1.5; o[tR] = 1.35; o[kL] = 0.35; o[kR] = 0.6; o[sLX] = 0.2; o[sRX] = 0.3; o[eL] = o[eR] = 0.6; o[hipRX] = 0; },
  lean(o, t) { o[hipRX] = -0.12; o[spineX] = 0.06; o[sLX] = o[sRX] = 0.45; o[eL] = o[eR] = 1.7; o[tL] = 0.12; o[tR] = 0.5; o[kR] = 0.9; o[hipY] = sin(t) * 0.004; },
  crouch(o) { o[hipY] = -0.4; o[spineX] = 0.5; o[tL] = 1.4; o[tR] = 0.7; o[kL] = 1.9; o[kR] = 1.9; o[sLX] = o[sRX] = 0.6; o[eL] = o[eR] = 0.8; },
  sit(o) { o[hipY] = -0.42; o[tL] = o[tR] = 1.45; o[kL] = o[kR] = 1.45; o[sLX] = o[sRX] = 0.45; o[eL] = o[eR] = 0.9; o[spineX] = 0.08; },
  look_down(o) { o[headX] = 0.55; o[spineX] = 0.18; o[sLZ] = o[sRZ] = 0.08; o[eL] = o[eR] = 0.25; },
  fall(o) { o[hipRX] = -0.5; o[spineX] = -0.25; o[sLX] = 0.8; o[sRX] = 1.1; o[sLZ] = 0.9; o[sRZ] = 0.7; o[eL] = o[eR] = 0.5; o[tL] = 0.5; o[kL] = 0.7; o[tR] = 0.1; o[kR] = 0.9; o[hipY] = -0.12; }
};
/* a pose may also be data: content/poses/<name>.json, or the "poses" of a minute: { "sRX": 0.7, "headX": 0.4 }. Channels it does not name are 0 */
export function addPose(name, d) { const k = Object.keys(d).filter(c => c[0] !== '_'), bad = k.find(c => CH[c] === undefined); if (bad) throw new Error(`pose ${name}: the body has no "${bad}". It has ${Object.keys(CH).join(' ')}`); POSES[name] = o => { for (let i = 0; i < k.length; i++) o[CH[k[i]]] = d[k[i]]; }; }
/* hands do something while a person talks, and stop when they are afraid */
export const HANDS = {
  none() {}, still(o) { o[sLX] = o[sRX] = 0; o[eL] = o[eR] = 0.12; o[sLZ] = o[sRZ] = 0.05; },
  work(o, t) { o[sLX] = 0.55 + sin(t * 4) * 0.08; o[sRX] = 0.6 + cos(t * 4) * 0.12; o[eL] = 1.15; o[eR] = 1.2 + sin(t * 4) * 0.12; },
  cup(o) { o[sLX] = 0.6; o[sRX] = 0.6; o[eL] = o[eR] = 1.55; o[sLZ] = o[sRZ] = -0.05; }, pockets(o) { o[sLX] = o[sRX] = -0.1; o[eL] = o[eR] = 0.55; o[sLZ] = o[sRZ] = 0.2; },
  open(o, t) { o[sRX] = 0.5 + sin(t * 2.2) * 0.1; o[eR] = 1.1; o[sRZ] = 0.35; }, point(o) { o[sRX] = 1.45; o[eR] = 0.05; }, watch(o) { o[sLX] = 0.75; o[eL] = 1.9; o[sLZ] = -0.2; }, umbrella(o) { o[sRX] = 0.75; o[eR] = 1.9; o[sRZ] = 0.05; }
};
