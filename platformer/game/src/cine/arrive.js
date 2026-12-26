// ARRIVALS (Gil): every place says who it is in four seconds, and we see Tolly's FACE when he sees it. Three cuts, then the lens walks round him and he is yours.
// player/cinema.js asks shots(id, ctx) when a place begins; null = the old flight. Any button skips. Nothing here moves the player: only the lens, and how he stands (tolly.story).
import * as THREE from 'three';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = t => { t = clamp(t); return t * t * (3 - 2 * t); }, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, out = t => 1 - (1 - clamp(t)) ** 3, bump = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI), PI = Math.PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// a = the first cut: where the lens stands and looks at its beginning and at its end [pos, look, pos, look, fov], b = the second. face = seconds he has for himself
const PLACES = {
  mesas: { a: [1.1, [34, 44, 34], [0, 40, -104], [27, 47, 26], [0, 46, -104], 46], b: [.85, [-7, 13, 128], [-1, 12, 96], [-4, 12.4, 122], [0, 14, 90], 44], face: 1.3 },
  wrecks: { a: [1.0, [-96, 30, 34], [-10, 26, -2], [-88, 28, 28], [0, 28, -2], 46], b: [.9, [2, 13, 12], [18, 25, -1], [6, 12.6, 10], [18, 27, -1], 56], face: 1.35, side: -1, round: 1 },
  deep: { a: [1.0, [0, 62, 150], [0, 40, 96], [0, 56, 141], [2, 32, 84], 50], b: [.85, [5, 31.4, 103], [13, 31, 88], [6.4, 31.6, 100], [15, 30.5, 84], 40], face: 1.4 },
  cathedral: { a: [.9, [62, 74, 62], [0, 44, -66], [52, 70, 48], [0, 58, -70], 50], b: [.75, [0, 8, 3], [0, 34, -70], [0, 10, -8], [0, 72, -70], 56], face: 1.62, side: -1, round: 1 },
};
// how he takes it. t = seconds since we see his face. y .88 is standing
const ACT = {
  mesas(t, S) { const h = bump(t, .42, .72), h2 = bump(t, .78, 1.02); S.wide = lerp(.95, 1.35, ss(t / .25)); S.look = .05; S.happy = t > .42 ? 1 : 0; S.y = .88 + h * .5 + h2 * .26; S.sq = 1 + h * .12 - bump(t, .30, .42) * .2 - bump(t, .72, .80) * .16; S.roll = Math.sin(t * 9) * .06 * ss(t / .4); S.kick = h > .1 ? Math.sin(t * 34) * .4 : 0; },
  wrecks(t, S) { const hit = seg(t, .45, .5) * (1 - seg(t, .62, .9)); S.wide = t < .45 ? 1 : 1.3; S.look = t < .45 ? 0 : .075; S.lookX = t > .75 ? Math.sin(t * 5) * .03 : 0; S.sq = 1 - hit * .26; S.y = .88 - hit * .12; S.pitch = -.34 * ss(seg(t, .62, .9)); S.roll = t > .95 ? Math.sin((t - .95) * 46) * .09 * (1 - seg(t, .95, 1.4)) : 0; S.eyes = hit > .5 ? 0 : 1; },
  deep(t, S) { S.eyes = ss(seg(t, .28, .36)) * (t > .62 && t < .72 ? 0 : 1); S.wide = t > .72 ? 1.3 : .95; S.lookX = t < .72 ? 0 : Math.sin(seg(t, .74, 1.4) * PI * 2) * .075; S.look = .01; S.y = .88 - bump(t, .74, 1.5) * .05; S.sq = 1 - ss(seg(t, .72, .85)) * .09; S.roll = t > .8 ? Math.sin(t * 52) * .018 : 0; },
  cathedral(t, S) { const f = seg(t, .72, .98), up = ss(seg(t, 0, .7)), back = ss(seg(t, 1.28, 1.6)); S.wide = lerp(1, 1.38, up); S.look = .085 * up; S.pitch = -.42 * up - (f > 0 ? 1.0 * f * f : 0) + back * 1.42; S.y = .88 - .34 * f * f + bump(t, 1.28, 1.6) * .45 + back * .34; S.sq = 1 - bump(t, .98, 1.14) * .22; S.kick = f > .1 && back < .5 ? Math.sin(t * 26) * .45 : 0; S.eyes = t > .98 && t < 1.06 ? 0 : 1; },
};
export function shots(id, G, { live0 } = {}) {
  const p = PLACES[id]; if (!p) return null; const act = ACT[id], sd = p.side || 1, P = G.player, A = p.a[0], B = A + p.b[0], F = B + p.face, D = F + .75, pos = V(), look = V(), h = V(), d = V(), T = () => G.chars.tolly; let fov = null, beat = -1; void live0;
  const cut = ([, p0, l0, p1, l1, f], u) => { pos.set(...p0).lerp(d.set(...p1), u); look.set(...l0).lerp(d.set(...l1), u); fov = f + (G.camera.aspect < 1 ? 16 : 0); };
  const say = n => { if (n !== beat) { beat = n; G.events.emit('cine:beat', { id, n }); } };      // 0 the place, 1 the thing, 2 his face, 3 he is yours
  return {
    kind: 'intro', t: 0, dur: D, get fov() { return fov; }, pos, look,
    update(cam, t, live, liveLook) {
      const y = P.yaw, fx = Math.sin(y), fz = Math.cos(y), face = t >= B; if (t < A) { say(0); cut(p.a, out(t / A) * .6 + t / A * .4); T().story = null; return; } if (!face) { say(1); cut(p.b, ss((t - A) / (B - A)) * .5 + (t - A) / (B - A) * .5); T().story = null; return; }
      const s = t - B, S = { eyes: 1, wide: 1, look: 0, lookX: 0, happy: 0, y: .88, sq: 1, roll: 0, pitch: 0, boots: 1, boots2: 1, kick: 0 }; if (t < F) { say(2); act(s, S); S.turn = p.round ? sd * (p.round - .42) * (1 - ss(seg(t, F - .2, F))) : 0; T().story = S; } else { say(3); T().story = null; }
      // from the front, low, a little beside him; then half round him to where the game holds the lens
      const k = ss(seg(t, F - .12, D)), a0 = y + (p.round || .42) * sd, r0 = 3.5, h0 = .62; h.copy(P.pos); const lx = live.x - h.x, lz = live.z - h.z, r1 = Math.hypot(lx, lz), a1 = Math.atan2(lx, lz); let da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)); if (da * sd < 0) da += PI * 2 * sd; const a = a0 + da * k, r = lerp(r0 - .35 * out(s / 1.4), r1, k * k); pos.set(h.x + Math.sin(a) * r, lerp(h.y + h0, live.y, k), h.z + Math.cos(a) * r);
      const c = d.set(h.x, h.y + 1, h.z), dir = pos.clone().sub(c), L = dir.length(), g = G.physics.raycast(c, dir.divideScalar(L), L + .3); if (g && g.distance < L + .2) pos.copy(c).addScaledVector(dir, Math.max(1.6, g.distance - .3)); const gr = G.physics.groundAt(pos.x, pos.y + 2, pos.z, 6); if (gr && pos.y < gr.point.y + .35) pos.y = gr.point.y + .35;
      look.set(h.x + fz * .12 * sd, h.y + 1.02, h.z - fx * .12 * sd).lerp(liveLook, ss(k)); const wide = 62 + (G.camera.aspect < 1 ? 14 : 0); fov = lerp((p.round ? 33 : 36) + (G.camera.aspect < 1 ? 12 : 0), wide, k);
    },
    over() { fov = null; T().story = null; if (G.game.state === 'cutscene') G.game.setState('playing'); },
  };
}
