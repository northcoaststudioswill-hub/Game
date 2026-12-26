// SHE (Lou). At the other end of the line. Two things, kept strictly apart:
//   THE LAW (HANA's circle hangs on it): S.her {p, v, planted, L}. Close the hand and she plants herself ACROSS the way, one line length off, wings wide; she stands still in the air until it opens. No jerk, no push, nothing given.
//   THE PERSON, only for the eye and the ear: S.her.show {p, v, wing 0..1 (1 = braced against the pull), flap (phase), bank, pitch, roll (joy), look {x, y, z}, mood}. Nothing of it ever reaches the body.
// Order: her.step(S, dt), then body.step(S, dt). Plain numbers, no three, no Math.random.
// Moods: 'play' silly, ahead of you · 'brace' · 'joy' after a clean letting go · 'worry' after a fall, she comes down to you · 'tug' you stand about, she wants to go on · 'sees' there is something (S.wants)
import { createLeave } from './leave.js'; import { lineOf, grownOf } from './day.js';
// up: whoever closes the hand while he falls is set on his feet by her
// SHE GROWS (numbers in Hana's day.js): whoever is awake and every way down that is done make her bigger, at once. S.her.grown 0..1, L0 the length of the fresh line, size half her span in metres. Not one joule more, only longer swings
export const HER = { up: true, L: 18, lean: .3, least: 2.2, top: 2.5, tired: [1, .8, .55], steep: .6, tight: [1, .8, .64, .5, .4] };       // line; how far the stick lays the circle on its side at the moment of closing (rad); slower than this there is nothing to hang on to
// SHE TIRES (Esme, Hana): fresh from the ground the line has its whole length, the second time in the same flight .8, the third .55, then she cannot hold you. One step on the grass and she is fresh again.
// AND AT THE TOP OF THE SWING, when you nearly stand still up there, the line runs out: nobody swings backwards, nobody hangs there like washing. Too long is only high and slow.
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, H = Math.hypot, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// where she would have to stand now: straight across the way, on its upper side, laid over by the stick
export function across(b, w, L, o = {}) {
  const v = b.v, V = H(v.x, v.y, v.z) || 1e-6, fx = v.x / V, fy = v.y / V, fz = v.z / V; let hs = H(fx, fz); let hx = hs > .02 ? fx / hs : Math.sin(b.face), hz = hs > .02 ? fz / hs : Math.cos(b.face);
  let ux = -fy * hx, uy = hs, uz = -fy * hz;                                     // up, as seen from the way
  const sx = hz, sz = -hx, side = cl(-(w.x * hz - w.z * hx) * -1, -1, 1), a = side * HER.lean * cl(V / 8), c = Math.cos(a), s = Math.sin(a);   // sideways, level
  ux = ux * c + sx * s; uy = uy * c; uz = uz * c + sz * s; const l = H(ux, uy, uz) || 1; o.x = b.p.x + ux / l * L; o.y = b.p.y + uy / l * L; o.z = b.p.z + uz / l * L; return o;
}
// CAUGHT LATE (Hana): if the circle would go through the meadow, she stands closer, and it is a tighter one: more pull, not one joule more. But never tighter than 13 body weights (v * v / 260): at 50 m/s it was 24. So one may close the hand a man's height above the grass
const at = {}; function clears(S, b, L) { const v = b.v, V = H(v.x, v.y, v.z) || 1, X = v.x / V, Y = v.y / V, Z = v.z / V, ux = (at.x - b.p.x) / L, uy = (at.y - b.p.y) / L, uz = (at.z - b.p.z) / L; for (let q = .12; q < 1.7; q += .12) { const s = Math.sin(q) * L, c = (1 - Math.cos(q)) * L, y = b.p.y + Y * s + uy * c; if (y < S.land.height(b.p.x + X * s + ux * c, b.p.z + Z * s + uz * c) + .15) return false; if (Y * Math.cos(q) + uy * Math.sin(q) > .55) break; } return true; }
export function step(S, dt) {
  const h = S.her, b = S.body, p = b.p, v = b.v, me = h.show ||= born(S), sp = b.speed;
  if (S.last) { (S.leave ||= createLeave(S)).step(S, dt); return; }      // the last evening (leave.js)
  { const want = S.day ? lineOf(S.day) : HER.L; h.L0 = h.L0 === undefined ? want : damp(h.L0, want, 1.6, dt); h.grown = damp(h.grown ?? 0, S.day ? grownOf(S.day) : 0, 1.6, dt); if (S.t < .1 && S.day) { h.L0 = want; h.grown = grownOf(S.day); } h.size = 4.2 * (1 + 1.2 * h.grown); if (me.L1 !== undefined && want > me.L1 + .01) { me.swell = 1; S.emit('grow', { L: want }); } me.L1 = want; me.swell = Math.max(0, (me.swell || 0) - dt / .9); } if (h.grabs === undefined || b.ground && !h.planted) h.grabs = 0;
  // ---- the law
  const can = sp > HER.least && (HER.up || !(b.tumble > 0)) && h.grabs < HER.tired.length;
  if (S.hold && !h.planted && can && !h.used) { const full = h.L0 * HER.tired[h.grabs++]; h.L = full; across(b, S.wish, full, at); if (!b.ground && v.y < -2 && !clears(S, b, full)) for (const k of HER.tight) { h.L = Math.max(6.5, sp * sp / 260, h.L0 * k); if (h.L >= full) continue; across(b, S.wish, h.L, at); if (clears(S, b, h.L)) break; } h.p.x = at.x; h.p.y = at.y; h.p.z = at.z; h.planted = true; h.used = true; h.v.x = h.v.y = h.v.z = 0; h.held = 0; if (b.tumble > 0) { b.tumble = 0; me.worry = 0; S.emit('up', { v: sp }); } S.emit('plant', { v: sp }); }
  if (!S.hold) { h.used = false; if (h.planted) { h.planted = false; S.emit('go', { v: sp, good: S.good || 0, held: h.held }); if (h.held > .18 && S.good > .72) { me.joy = 1; } } }
  h.weak = S.hold && !h.planted && !b.ground ? 1 : 0; h.tired = b.ground ? 0 : h.planted ? (h.grabs - 1) / (HER.tired.length - 1) : h.grabs / HER.tired.length;
  if (h.planted) { h.held += dt; if (!b.ground && v.y > 0 && (sp < HER.top || v.y > sp * HER.steep) && h.held > .2) { h.planted = false; S.emit('slack', { v: sp, held: h.held }); } }
  if (h.planted) {
    const d = H(p.x - h.p.x, p.y - h.p.y, p.z - h.p.z); if (d < h.L - 1.2) { const k = 1 - Math.exp(-dt * 4); h.v.x = v.x * k * 8; h.v.z = v.z * k * 8; } else { h.v.x = h.v.z = 0; } h.p.x += h.v.x * dt; h.p.z += h.v.z * dt;
    const g = S.land.height(h.p.x, h.p.z) + 1.5; if (h.p.y < g) h.p.y = g; if (b.tumble > 0) { h.planted = false; } }
  else { h.v.x = v.x; h.v.y = v.y; h.v.z = v.z; h.L = h.L0; h.T = 0; }
  person(S, h, b, me, dt); if (!h.planted) { h.p.x = me.p.x; h.p.y = me.p.y; h.p.z = me.p.z; }      // slack: she is where one sees her
}
const born = S => ({ p: { x: S.body.p.x + 1, y: S.body.p.y + 7, z: S.body.p.z - 6 }, v: { x: 0, y: 0, z: 0 }, wing: .3, flap: 0, bank: 0, pitch: 0, roll: 0, joy: 0, look: { x: S.body.p.x, y: S.body.p.y, z: S.body.p.z - 30 }, mood: 'play', still: 0, glance: 0, t: 0, worry: 0, tug: 0, beat: 0 });
export function person(S, h, b, me, dt) {
  const p = b.p, v = b.v, sp = b.speed, t = me.t += dt, q = me.p, fast = cl(sp / 20); let tx, ty, tz, k, mood;
  me.still = b.ground && sp < 1 ? me.still + dt : 0; if (b.tumble > 0) me.fell = 6; else if (me.fell > 0) me.fell = sp > 4 || h.planted ? 0 : Math.max(0, me.fell - dt); if (b.tumble > 0) me.worry = 1.6; else me.worry = Math.max(0, me.worry - dt); if (me.joy > 0) me.joy = Math.max(0, me.joy - dt / .85);
  const fx = Math.sin(b.face), fz = Math.cos(b.face);
  if (h.planted) { tx = h.p.x; ty = h.p.y; tz = h.p.z; k = 15; mood = 'brace'; }
  else if (me.worry > 0 || me.fell && sp < 1.5) { // he has fallen: she comes down, once round him; if he stays sitting she stands still in the air before his face (Bo)
    const z = h.size / 4.2, sits = b.ground && sp < 1.5 && !(b.tumble > 0), far = (sits ? 1.7 : 2.6) * (.4 + z * .6) + z * .5, a = sits ? b.face : t * 2.1; tx = p.x + Math.sin(a) * far; tz = p.z + Math.cos(a) * far; ty = p.y + (sits ? 1.1 + .35 * z : 1.6 + 1.5 * z) + Math.sin(t * 5) * (sits ? .06 : .25); k = sits ? 5 : 3.4; mood = 'worry'; }
  else if (me.still > 1.6) { // she wants to go on: three little pulls ahead, then she waits and looks round
    const c = (me.still - 1.6) % 4.2, pull = c < 1.5 ? Math.abs(Math.sin(c / 1.5 * Math.PI * 3)) : 0; tx = p.x + fx * (4.5 + pull * 2.6); ty = p.y + 6.2 - pull * .7 + Math.sin(t * 2.2) * .4; tz = p.z + fz * (4.5 + pull * 2.6); k = 5; mood = 'tug'; const n = Math.floor(c / .5); if (c < 1.5 && n !== me.beat) { S.emit('tug', { n }); } me.beat = c < 1.5 ? n : -1; }
  else { // silly, ahead of him: she lurches from side to side, drops, catches herself; the faster he is the straighter she flies
    const s = 1 - .7 * fast, w1 = Math.sin(t * 1.7) * 2.6 + Math.sin(t * 3.9 + 1) * 1.1, w2 = Math.sin(t * 2.3 + 2) * 1.1 + Math.max(0, Math.sin(t * .9)) ** 6 * -2.4, big = h.size / 4.2 - 1, A = 9.5 + fast * 4.5 + big * 4, up = 7.2 + big * 2.6 + fast * 2 - cl(-v.y / 22) * 2; tx = p.x + fx * A + fz * w1 * s; ty = Math.max(p.y + up, S.land.height(p.x + fx * A, p.z + fz * A) + 4) + w2 * s; ty = Math.max(ty, p.y + 6.2 + Math.max(0, v.y) * .1); tz = p.z + fz * A - fx * w1 * s;       // AHEAD of him and only a little higher: one runs after her (Hana)
    k = 4.5 + fast * 5; mood = me.joy > 0 ? 'joy' : 'play'; }
  // she flies there: speed of the child plus a pull towards the place
  const ox = q.x, oy = q.y, oz = q.z, e = 1 - Math.exp(-k * dt); if (!h.planted) { q.x += b.v.x * dt * .9; q.y += b.v.y * dt * .6; q.z += b.v.z * dt * .9; } q.x += (tx - q.x) * e; q.y += (ty - q.y) * e; q.z += (tz - q.z) * e;
  if (!h.planted && mood !== 'worry' && mood !== 'tug') { const m = p.y + 5.6 + (h.size / 4.2 - 1) * 1.6; if (q.y < m) q.y += (m - q.y) * (1 - Math.exp(-14 * dt)); }      // never before him in the picture (Vera)
  const g = S.land.height(q.x, q.z) + 1.1; if (q.y < g) q.y = g; { const dx = q.x - p.x, dy = q.y - (p.y + 1.2), dz = q.z - p.z, d = H(dx, dy, dz), m = h.L0 * (h.planted ? 1.04 : .97); if (d > m) { q.x = p.x + dx / d * m; q.y = p.y + 1.2 + dy / d * m; q.z = p.z + dz / d * m; } }
  const ivx = (q.x - ox) / dt, ivy = (q.y - oy) / dt, ivz = (q.z - oz) / dt; me.v.x = damp(me.v.x, ivx, 12, dt); me.v.y = damp(me.v.y, ivy, 12, dt); me.v.z = damp(me.v.z, ivz, 12, dt);
  // what one sees of it: wings, beat, bank, look
  const V = H(me.v.x, me.v.z), climb = me.v.y, brace = h.planted ? cl(.55 + (h.T || 0) * .16) : 0; me.brake = damp(me.brake || 0, h.brake || 0, 20, dt); me.wing = damp(me.wing, h.planted ? brace : me.brake > .1 ? 1 : me.joy > 0 ? .15 : .45 + .25 * Math.sin(t * 1.3), h.planted ? 22 : 6, dt); me.flap += dt * (h.planted ? 9 + (h.T || 0) * 5 : cl(5 + climb * 1.1 + (V < 6 ? 5 : 0), 2, 15)) / Math.sqrt(h.size / 4.2); me.pitch = damp(me.pitch, h.planted ? .55 : cl(climb / Math.max(5, V + 3), -1, 1) * .7, 9, dt);
  if (!h.planted && V > 1) { const yaw = Math.atan2(me.v.x, me.v.z), d = Math.atan2(Math.sin(yaw - (me.yaw ?? yaw)), Math.cos(yaw - (me.yaw ?? yaw))); me.yaw = (me.yaw ?? yaw) + d * (1 - Math.exp(-7 * dt)); me.bank = damp(me.bank, cl(d * 2.2, -1.1, 1.1), 7, dt); } else if (h.planted) { const yaw = H(b.v.x, b.v.z) > 2 ? Math.atan2(b.v.x, b.v.z) : me.yaw ?? b.face /* the way he goes, not the line: that one turns over when he swings through under her, and the row of her kin hangs on this (Esme) */, d = Math.atan2(Math.sin(yaw - (me.yaw ?? yaw)), Math.cos(yaw - (me.yaw ?? yaw))); me.yaw = (me.yaw ?? yaw) + d * (1 - Math.exp(-6 * dt)); me.bank = damp(me.bank, 0, 8, dt); }
  me.roll = me.joy > 0 ? (1 - me.joy) ** 1.4 * Math.PI * 2 : 0;
  // her look: at what she has seen, else ahead; every few seconds quickly back to him, and always when she is worried or he stands about
  let see = null, bd = 140; for (const w of S.wants || []) { if (w.done) continue; const d = H(w.x - p.x, w.z - p.z); if (d < bd && (w.x - p.x) * fx + (w.z - p.z) * fz > -10) { bd = d; see = w; } } me.sees = see; me.glance = (me.glance + dt) % 5.3; const back = mood === 'worry' || mood === 'tug' && (me.still - 1.6) % 4.2 > 1.5 || !h.planted && me.glance > 4.6 || me.joy > .2; const L = back ? { x: p.x, y: p.y + 1.2, z: p.z } : see ? see : { x: q.x + fx * 30, y: q.y - 4, z: q.z + fz * 30 }; me.look.x = damp(me.look.x, L.x, 9, dt); me.look.y = damp(me.look.y, L.y ?? q.y, 9, dt); me.look.z = damp(me.look.z, L.z, 9, dt); if (mood === 'play' && see) mood = 'sees'; me.mood = mood;
}
export const createHer = S => ({ step: (_, dt) => step(S, dt) });
