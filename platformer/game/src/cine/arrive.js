// ARRIVALS (Gil): every place says who it is in four seconds, and we see Tolly's FACE when he sees it. Three cuts, then the lens walks round him and he is yours.
// player/cinema.js asks shots(id, ctx) when a place begins; null = the old flight. Any button skips. Nothing here moves the player: only the lens, and how he stands (tolly.story).
import * as THREE from 'three';
import { act as ACTS, pose } from './acting.js';      // how he takes it is Lou's
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = t => { t = clamp(t); return t * t * (3 - 2 * t); }, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, out = t => 1 - (1 - clamp(t)) ** 3, PI = Math.PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// a = the first cut: where the lens stands and looks at its beginning and at its end [pos, look, pos, look, fov], b = the second. face = seconds he has for himself
const PLACES = {
  mesas: { a: [1.0, [34, 44, 34], [0, 40, -104], [27, 47, 26], [0, 46, -104], 46], b: [.8, [-7, 13, 128], [-1, 12, 96], [-4, 12.4, 122], [0, 8.8, 90], 44], face: 1.3 },
  wrecks: { a: [.95, [-96, 30, 34], [-10, 26, -2], [-88, 28, 28], [0, 28, -2], 46], b: [.8, [5.2, 12.7, 10.4], [18, 26.6, -1], [7.2, 12.5, 9.4], [18, 27.4, -1], 56], face: 1.35, side: -1, round: 1 },
  deep: { a: [.95, [0, 62, 150], [0, 34, 96], [0, 59.5, 146.5], [1, 30.5, 91], 50], b: [.8, [5, 31.4, 103], [13, 31, 88], [6.4, 31.6, 100], [15, 30.5, 84], 40], face: 1.3, from: .31 },
  cathedral: { a: [.8, [62, 74, 62], [0, 44, -66], [52, 70, 48], [0, 58, -70], 50], b: [.7, [0, 8, 3], [0, 34, -70], [0, 10, -8], [0, 72, -70], 56], face: 1.62, side: -1, round: 1, low: .27 },
  hermit: { a: [.85, [2.6, 1.5, 31.5], [0, 7, 0], [1.3, 1.2, 29.6], [0, 9, 0], 60], aUp: [.85, [1.9, 1.5, 33], [-1, 7, 0], [1, 1.2, 31.4], [-1, 9, 0], 60], b: [.7, [2.4, 2.4, 13.6], [0, 5, 0], [1.5, 1.9, 12.6], [0, 4.4, 1], 50], face: 1.42, act: 'brave', from: .98 },      // before the Hermit (Kit): the same bell, a thousand times too big. He takes heart
  peal: { a: [1.7, [13.5, 1.6, 8], [0, 7, 0], [12.5, 1.5, 7], [0, 60, 0], 66], face: 1.25 },      // the way up has no end, and he knows it
};
export function shots(id, G, { live0 } = {}) {
  const p = PLACES[id]; if (!p) return null; const act = id === 'peal' ? (s, S) => ACTS.brave(s + .98, S) : (s, S) => ACTS[p.act || id](s + (p.from || 0), S), sd = p.side || 1, P = G.player, A = p.a[0], B = A + (p.b ? p.b[0] : 0), F = B + p.face, D = F + 1.02, pos = V(), look = V(), h = V(), d = V(), T = () => G.chars.tolly; let fov = null, beat = -1, s0 = -1; void live0;
  const cut = ([, p0, l0, p1, l1, f], u) => { pos.set(...p0).lerp(d.set(...p1), u); look.set(...l0).lerp(d.set(...l1), u); fov = f + (G.camera.aspect < 1 ? 16 : 0); };
  const first = () => { const S = pose(); act(0, S); S.turn += p.round ? sd * (p.round - .42) : 0; return S; };
  const say = n => { if (n !== beat) { beat = n; G.events.emit('cine:beat', { id, n }); } };      // 0 the place, 1 the thing, 2 his face, 3 he is yours
  return {
    kind: 'intro', t: 0, face: B, dur: D, get fov() { return fov; }, pos, look,
    update(cam, t, live, liveLook) {
      const y = P.yaw, fx = Math.sin(y), fz = Math.cos(y), face = t >= B; if (t < A) { say(0); cut(G.camera.aspect < 1 && p.aUp || p.a, out(t / A) * .6 + t / A * .4); T().story = !p.b && t > B - .06 ? first() : null; return; } if (!face) { say(1); cut(p.b, ss((t - A) / (B - A)) * .5 + (t - A) / (B - A) * .5); /* he takes his place while nobody looks: he is posed before the lens is, so in the first picture of his face he would still stand as before (seen in the film) */ T().story = t > B - .06 ? first() : null; return; }
      const s = t - B, S = pose(); if (t < F) { act(s, S); if (s0 < s) ACTS.tell(id === 'peal' ? 'brave' : p.act || id, s0 + (id === 'peal' ? .98 : p.from || 0), s + (id === 'peal' ? .98 : p.from || 0), (n, e) => G.events.emit(n, e)); s0 = s; S.turn += p.round ? sd * (p.round - .42) * (1 - ss(seg(t, F - .2, F))) : 0; { const e = ss(seg(t, F - .22, F - .02)), N = pose(); for (const n of ['bell', 'y', 'sq', 'roll', 'pitch', 'look', 'lookX', 'kick']) S[n] = lerp(S[n], N[n], e); S.tilt = S.tilt.map(v => v * (1 - e)); if (e > .7) S.mitts = null; }      // he stands as he stands when you play, or his rope is thrown up at the handover
      T().story = S; } else { say(3); T().story = null; }
      // from the front, low, a little beside him; then half round him to where the game holds the lens
      /* a swing, not a blow: 1.3 s, and it begins while he still comes back to himself (Pip) */ const k = ss(seg(t, F - .26, D)), a0 = y + (p.round || .42) * sd, r0 = 3.5, h0 = .62; h.copy(P.pos); const lx = live.x - h.x, lz = live.z - h.z, r1 = Math.hypot(lx, lz), a1 = Math.atan2(lx, lz); let da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)); if (da * sd < 0) da += PI * 2 * sd; const a = a0 + da * k, r = lerp(r0 - .35 * out(s / 1.4), r1, k * k); pos.set(h.x + Math.sin(a) * r, lerp(h.y + h0, live.y, k), h.z + Math.cos(a) * r);
      const c = d.set(h.x, h.y + 1, h.z), dir = pos.clone().sub(c), L = dir.length(), g = G.physics.raycast(c, dir.divideScalar(L), L + .3); if (g && g.distance < L + .2) pos.copy(c).addScaledVector(dir, Math.max(1.6, g.distance - .3)); const gr = G.physics.groundAt(pos.x, pos.y + .4, pos.z, 4.4); if (gr && pos.y < gr.point.y + .35) pos.y = gr.point.y + .35;
      const hop = face && t < F ? Math.max(0, (T().story?.y ?? .88) - .9) : 0; look.set(h.x + fz * .12 * sd, h.y + 1.02 - (p.low || .13) + hop * 1.1, h.z - fx * .12 * sd).lerp(liveLook, ss(k)); const wide = 62 + (G.camera.aspect < 1 ? 14 : 0); if (t < F && beat < 2) { cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(); say(2); }      /* the crab looks for his place by the lens: so the lens first, then the call, and he is there in the same picture */ fov = lerp((p.round ? 33 : 36) + (G.camera.aspect < 1 ? 12 : 0), wide, k);
    },
    over() { fov = null; T().story = null; if (G.game.state === 'cutscene') G.game.setState('playing'); },
  };
}
