// THE GREAT BELLS (Kit). It strikes three times: at 0, at .9, at 1.8 s (world/props.js). So there are three pictures, one on each stroke:
//   1  he hangs from it on his rope, and it swings, seen from the side: never into the black hole from below
//   2  the PLACE answers. The same picture in which it was shown to us on arrival (cine/arrive.js), now with a ring of light running over it, and the sea above sags towards the bell
//   3  his face, on the last stroke. Then ride/ride.js takes over, from his face
// The Cathedral does not come here for 2 and 3: its bell falls, combat/flood.js has its own scene. Any button: the rest goes six times as fast.
import * as THREE from 'three';
import { act } from './acting.js';      // how he takes it is Lou's
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = t => { t = clamp(t); return t * t * (3 - 2 * t); }, seg = (t, a, b) => clamp((t - a) / (b - a)), out = t => 1 - (1 - clamp(t)) ** 3, lerp = (a, b, k) => a + (b - a) * k, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// at = the side one came from, far = how far off the lens stands at most, sag = how far the sea comes down over the bell, lamps for the dark
export const PLACE = {
  mesas: { at: [34, 44, 34], far: 33, low: 2.5, fov: 56, sag: 9 },
  wrecks: { at: [-20, 34, 58], far: 46, fov: 56, sag: 9 },
  deep: { at: [0, 62, 150], far: 40, fov: 60, sag: 7, lamps: 7 },
};
export function bellShot(p, G, free) {
  const place = PLACE[G.game.levelId], bell = p.clone(), P = G.player, pos = V(), look = V(), a = V(), b = V(), h = V(), y0 = Math.atan2(P.pos.x - p.x, P.pos.z - p.z), B1 = .9, B2 = 1.8, up = G.camera.aspect < 1; let fov = null, cut = -1, sPrev = -.01, sea0 = null, fast = false;
  // the first picture: a ring of seats, the one that sees him and the bell best. Level with the rim or a little above it, never far below
  let best = 0, by = -1, el = .08, sg = 1; for (const e of [.02, .16, .32]) for (const o of [.55, .2, 1, 1.6, 2.3, 3]) for (const s of [1, -1]) { let f = 1; for (const w of [-.1, .15, .4]) { const y = y0 + (o + w) * s; a.set(Math.sin(y), e, Math.cos(y)).normalize(); for (const [q, hh] of [[0, 0], [1.4, -1], [-1.4, -1], [0, 1.4], [0, -4.6]]) { b.set(bell.x + a.z * q, bell.y + hh, bell.z - a.x * q).addScaledVector(a, 3); f = Math.min(f, (free(b, a, 8) + 3) / 11); } } const v = f - o * .05 - Math.abs(e - .1) * .15; if (v > by) { by = v; best = o * s; el = e; sg = s; } }
  // the second picture: from the side one came from, as far off and as free as this place allows, never above the sea
  const far = V(); if (place) { const top = (G.art.seaY ?? 1e3) - 5, f0 = Math.atan2(place.at[0] - bell.x, place.at[2] - bell.z); let bs = -1; for (const e of [.05, .18, .32]) for (let i = -6; i <= 6; i++) { const w = f0 + i * .3; a.set(Math.sin(w), e, Math.cos(w)).normalize(); let d = 99; for (const q of [-2.5, 0, 2.5]) { b.set(bell.x + a.z * q, bell.y - 2, bell.z - a.x * q).addScaledVector(a, 5); d = Math.min(d, free(b, a, place.far) + 5); } if (bell.y + a.y * d > top) d = Math.min(d, (top - bell.y) / Math.max(.02, a.y)); const v = d / place.far - Math.abs(i) * .05; if (v > bs) { bs = v; far.copy(bell).addScaledVector(a, Math.max(9, d - 1)); far.y -= 2 + (place.low || 0); } } }
  const R = Math.max(7, 11 * clamp(by + .1, .6, 1)), yaw = y0 + best;
  const hang = (t, y, deep = 5) => { const C = P.clapper, w = Math.sin(t * 3.4) * Math.exp(-t * .3) * .5, x = Math.sin(y), z = Math.cos(y); P.pos.set(bell.x + x * 1.6 + z * w * 3, bell.y - deep + Math.abs(w) * .8, bell.z + z * 1.6 - x * w * 3); { const g = G.physics.groundAt(P.pos.x, P.pos.y + 2, P.pos.z, 4); if (g && P.pos.y < g.point.y + .15) P.pos.y = g.point.y + .15; } P.yaw = y; P.facing.set(x, 0, z); C.state = 'latched'; C.target = null; C.pos.set(bell.x + x * .9, bell.y - 1.6, bell.z + z * .9); };
  // the hole through which one sees Tolly behind things belongs to play: it closes softly, and in that quarter of a second the great bell was glass
  if (G.art.U?.skSee) G.art.U.skSee.value = 0;
  const step = n => { if (n === cut) return; cut = n; G.events.emit('cine', { name: 'bell', step: ['swing', 'land', 'face'][n], id: G.game.levelId }); if (n === 1 && place) { const sea = G.art.seaY ?? bell.y + 14; G.art.pulse(bell, 40, 1.15, 150); G.fx.column?.(V(bell.x, bell.y + 2, bell.z), { height: Math.max(8, sea - bell.y - 1), radius: 5.5, life: 1.5 }); for (let i = 0; i < 3; i++) G.fx.ringWave?.(V(bell.x, bell.y - 3 - i, bell.z), Math.max(12, far.distanceTo(bell) - 3) * [.55, .78, 1][i],   /* they run out to the lens and not through it */ 0xffe7a0, { life: .75 + i * .1, normal: V(0, 1, 0), width: .16, delay: i * .1 }); for (let i = 0; i < (place.lamps || 0); i++) { const k = (i + 1) / place.lamps; b.set(place.at[0], 0, place.at[2]).lerp(h.copy(bell).setY(0), 1 - k); G.art.light(V(b.x + (i % 2 ? 9 : -9), bell.y - 6, b.z), 26, 2.4, '#ffcf8a', 1.2); } } };
  function end() { fov = null; if (G.chars.tolly) G.chars.tolly.story = null; if (sea0 !== null) { G.art.setSea(null); sea0 = null; } if (fast) { G.time.scale = 1; fast = false; } }
  return {
    kind: 'finish', t: 0, dur: 600, pos, look, get fov() { return fov; }, end,
    update(cam, t) {
      const y = yaw + sg * (.3 * ss(t / 3.4)); if (place || t < 1.7) hang(t, y, t < B2 ? 5 : 6.3); else if (P.clapper.state === 'latched') P.clapper.state = 'home';   /* the Cathedral's bell has torn off: he stands on the ledge now, flood.js holds him there */ if (t > .35 && G.input.any && !fast) { fast = true; G.time.scale = 6; }
      if (!place || t < B1) { step(0); const r = R * (1 - .12 * out(t / 1.4)); a.set(Math.sin(y), el, Math.cos(y)).normalize(); pos.copy(bell); pos.y -= 2.4; pos.addScaledVector(a, r); const g = G.physics.groundAt(pos.x, pos.y + 4, pos.z, 6); if (g && pos.y < g.point.y + .7) pos.y = g.point.y + .7; look.copy(bell); look.y -= 2.7; fov = place ? (up ? 76 : 60) : null; return; }
      if (t < B2) { step(1); const k = seg(t, B1, B2); pos.copy(far).lerp(bell, k * .07); look.copy(bell); look.y -= place.low ? 1 : 3; a.subVectors(bell, pos).setY(0).normalize(); look.x -= a.z * 5; look.z += a.x * 5; fov = place.fov + (up ? 18 : 0) - k * 3; sea0 ??= G.art.seaY; const s = G.art.U?.skCauP; if (s) s.value.w = sea0 - Math.max(0, Math.min(place.sag, sea0 - 4 - Math.max(far.y, bell.y + 3))) * out(k); return; }
      step(2); if (sea0 !== null) { G.art.setSea(null); sea0 = null; }
      // his face: he hangs there, it still hums in him, and he looks up
      const s = t - B2, S = act.free(.62 + s * 1.3); act.tell('free', .62 + sPrev * 1.3, .62 + s * 1.3, (n, e) => G.events.emit(n, e)); sPrev = s; S.look += .02; if (G.chars.tolly) G.chars.tolly.story = S;
      h.copy(P.pos); a.set(Math.sin(y + .32), .1, Math.cos(y + .32)); pos.copy(h).addScaledVector(a, 3.5 - .3 * out(s / .8)); pos.y += .12; look.set(h.x, h.y + 1.32, h.z); fov = up ? 52 : 42;
    },
    alive: () => G.game.state === 'cutscene' || G.game.state === 'clear',
  };
}
// THE CATHEDRAL'S BELL (combat/flood.js calls this): it has torn off, it has fallen, and what came up under it is as big as a house. We have seen him; now we see who is looking at him.
// Tolly on the ledge, 1.5 s: eyes, wide; two hands come up and pull the bell down until only two boots are left; the boots tremble. seat = where he stands, foe = what he looks at
export function fearShot(G, seat, foe) {
  const P = G.player, y = Math.atan2(foe.x - seat.x, foe.z - seat.z), a = V(), T = () => G.chars.tolly, sun = G.art.U?.skSun?.value;
  // never into the sun: at high its shafts drown him. The nearest seat from which it stands aside, and he turns with it, so we still have his face
  let off = -.38, bs = 9; if (sun && typeof sun.x === 'number') for (const o of [-.38, .38, -.7, .7, -1, 1, -1.25, 1.25]) { const f = -(Math.sin(y + o) * sun.x + Math.cos(y + o) * sun.z), v = Math.max(0, f - .15) * 2 + Math.abs(o) * .35; if (v < bs) { bs = v; off = o; } }
  return { off, frame(t, cam) { const g = G.physics.groundAt(P.pos.x, P.pos.y + 1, P.pos.z, 4); if (g) P.pos.y = g.point.y; P.clapper.state = 'home'; const w = y + off - Math.sign(off) * .38; P.yaw = w; P.facing.set(Math.sin(w), 0, Math.cos(w)); const S = act.hide(t); if (T()) T().story = S; a.set(Math.sin(y + off), 0, Math.cos(y + off)); cam.position.copy(P.pos).addScaledVector(a, 2.6 - .25 * out(t / 1.4)); cam.position.y += .6; cam.lookAt(P.pos.x, P.pos.y + .95, P.pos.z); }, end() { if (T()) T().story = null; } };
}
