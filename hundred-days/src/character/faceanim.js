/**
 * Drives a face each frame: the blended expression, this person's own resting face, blinks, speech,
 * and eyes that find what they look at with the lids following.
 */
import * as THREE from 'three';
import { EXPRESSIONS, FACE_KEYS } from './expressions.js';
import { MORPHS } from './headform.js';

const D2R = Math.PI / 180;
const X = new THREE.Vector3(1, 0, 0);
const e = new THREE.Euler(), inv = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3();
const target = Object.fromEntries(FACE_KEYS.map((k) => [k, 0]));

/** What the face does when nothing is asked of it: temperament, age and hard times, a little uneven. */
function restingFace(dna) {
  const p = dna.persona, c = dna.condition, f = dna.face;
  return {
    smile: 0.16 * (p.confidence - 0.4) + 0.12 * (0.5 - p.anxiety), frown: 0.25 * Math.max(0, p.discipline - 0.6) + 0.22 * Math.max(0, c.wear - 0.5),
    browTilt: 0.35 * (p.anxiety - 0.35) - 0.3 * Math.max(0, p.discipline - 0.6), browRaise: 0.15 * (p.grace - 0.5), furrow: 0.3 * Math.max(0, p.discipline - 0.55),
    lidU: -0.2 * f.hood - 0.06 * p.age,
  };
}

export function animateFace(an, weights, dt, talking) {
  const ch = an.char, B = ch.rig.bones, L = ch.layout, st = an.face;
  const rest = (an._rest ||= restingFace(ch.dna));
  for (const k of FACE_KEYS) target[k] = 0;
  let tot = 0;
  for (const n in weights) { const x = EXPRESSIONS[n] || EXPRESSIONS.neutral, wt = weights[n]; tot += wt; for (const k of FACE_KEYS) target[k] += x[k] * wt; }
  if (tot > 0) for (const k of FACE_KEYS) target[k] /= tot;
  const s = dt > 0 ? Math.min(1, dt * 9) : 1;
  for (const k of FACE_KEYS) st[k] += (target[k] - st[k]) * s;
  const F = (an.faceState ||= {});
  for (const k of FACE_KEYS) F[k] = st[k] + (rest[k] || 0) * (st.lidU > 0.15 ? 1 : 0);

  // blinks: quick to close, slower to open; now and then a double
  const bl = an.blink, energy = ch.dna.condition.energy;
  bl.t += dt;
  if (bl.t > bl.next) { bl.t = 0; bl.next = an.rng.next() < 0.16 ? 0.3 : 1.8 + an.rng.next() * 3.8; }
  const T = 0.2 + 0.12 * (1 - energy), x = bl.t / T;
  const shut = x < 1 ? (x < 0.35 ? x / 0.35 : 1 - (x - 0.35) / 0.65) : 0;
  const open = Math.max(0, F.lidU * (0.72 + 0.28 * Math.min(1, energy * 1.5)));

  // speech: syllable-rate jaw and lip motion
  let jaw = F.jaw;
  if (talking) {
    const t = an.time * 7.5, syl = Math.max(0, Math.sin(t) * 0.6 + Math.sin(t * 1.7 + 1) * 0.4), phrase = 0.55 + 0.45 * Math.sin(an.time * 1.3);
    // words need the lips: a smile stays in the eyes while they talk, so it never turns into a fixed grin
    F.smile *= 0.55; F.wide *= 0.6; F.lipUp *= 0.5;
    jaw = jaw * 0.6 + 0.24 * syl * (0.6 + 0.4 * phrase);
    F.pucker += 0.45 * Math.max(0, Math.sin(t * 0.9 + 2)); F.wide += 0.16 * Math.max(0, Math.sin(t * 1.3)); F.lipUp += 0.1 * syl;
    F.browRaise += 0.3 * Math.max(0, phrase - 0.6);
  }

  // eyes: the look target (what the head left over) plus small darting movements
  const sc = an.saccade, look = an.look;
  sc.t += dt;
  if (sc.t > sc.next) { sc.t = 0; sc.next = 0.5 + an.rng.next() * 2.4; sc.x = (an.rng.next() - 0.5) * 9; sc.y = (an.rng.next() - 0.5) * 5; }
  let ex = sc.x, ey = sc.y, turnIn = 0;
  if (look.target && look.weight > 0) {
    B.head.getWorldQuaternion(inv).invert();
    B.eye_L.getWorldPosition(a); a.add(B.eye_R.getWorldPosition(b)).multiplyScalar(0.5);
    b.copy(look.target).sub(a).applyQuaternion(inv);
    const lw = look.weight, dist = Math.max(0.25, b.length());
    ex = Math.max(-28, Math.min(28, Math.atan2(b.x, b.z) / D2R * 0.72)) * lw + sc.x * 0.22;
    ey = Math.max(-20, Math.min(22, -Math.atan2(b.y, Math.hypot(b.x, b.z)) / D2R)) * lw + sc.y * 0.22;
    turnIn = Math.min(6, Math.atan2(L.ex * L.W, dist) / D2R) * lw;
  }
  const g = an._gaze ||= { x: ex, y: ey, v: 0 }, gs = dt > 0 ? Math.min(1, dt * 22) : 1;
  g.x += (ex - g.x) * gs; g.y += (ey - g.y) * gs; g.v += (turnIn - g.v) * gs;
  B.eye_L.quaternion.setFromEuler(e.set(g.y * D2R, (g.x - g.v) * D2R, 0));
  B.eye_R.quaternion.setFromEuler(e.set(g.y * D2R, (g.x + g.v) * D2R, 0));

  const down = g.y * D2R;
  for (let i = 0; i < 2; i++) {
    const sd = i ? 'R' : 'L';
    const meet = Math.max(shut, 1 - Math.min(1, open / 0.22)); // shut lids meet on one line, wherever the lower one was
    const lo = L.lidBottom + (L.lidShut - L.lidBottom) * Math.max(F.lidD * 0.85, meet) - (down > 0 ? down * 0.35 : 0);
    let up = L.lidShut + (L.lidTop - L.lidShut) * Math.min(1.08, open) - down * 0.7 * Math.min(1, open * 1.6);
    up = Math.max(lo, up + (L.lidShut - up) * shut);
    B['lidU_' + sd].quaternion.setFromAxisAngle(X, -up);
    B['lidD_' + sd].quaternion.setFromAxisAngle(X, -Math.min(lo, L.lidShut + 0.06));
    // brow bones only carry the crowd head's brows; up close the brows are part of the mask
    const br = B['brow_' + sd], r = ch.rig.restOffsets['brow_' + sd];
    br.position.set(r[0], r[1] + F.browRaise * 0.1 * L.Hh, r[2]);
    br.quaternion.setFromEuler(e.set(0, 0, (i ? 1 : -1) * F.browTilt * 16 * D2R));
  }
  B.jaw.quaternion.setFromAxisAngle(X, Math.min(1, Math.max(0, jaw)) * 20 * D2R);
  F.browUp = F.browRaise;
  for (const m of ch.faceMeshes) for (let i = 0; i < MORPHS.length; i++) { const k = MORPHS[i]; m.morphTargetInfluences[i] = k === 'browUp' || k === 'browTilt' ? F[k] : Math.max(0, F[k]); }
  const U = ch.eyeMaterial?.userData.uniforms;
  if (U) U.uPupil.value += (F.pupil - U.uPupil.value) * Math.min(1, dt > 0 ? dt * 3 : 1);
}
