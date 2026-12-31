// THE FIRST TOWN (Gil; the picture is VERA's, the place PIP's). He comes OUT OF THE SEA, shoots up out of the harbour onto a raft moored there, and we see his face first and only then what he sees:
//   a leap out of the water, he lands, the raft dips, he looks up, his eyes grow; the lens goes round behind him and there lies the town, and above it a tower that wears a bell far too big for it, askew.
//   He tilts his own just as crooked. Both bells in one picture. Then he sets his straight with both hands, and he is yours. 3.7 s, any button skips.
import * as THREE from 'three';
import { pose, STAND } from './acting.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = t => { t = clamp(t); return t * t * (3 - 2 * t); }, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, out = t => 1 - (1 - clamp(t)) ** 3, bump = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI), back = k => { k = clamp(k); return 1 + 2.6 * (k - 1) ** 3 + 1.6 * (k - 1) ** 2; }, PI = Math.PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const GO = .10, OUT = .26, LAND = .84, SEE = 1.14, ROUND = 1.54, THERE = 2.57, LIKE = 2.47, FIX = 3.04, DUR = 3.8, BACK = 4.6, DEEP = 1.9, SIDE = -1;// he comes from BACK metres behind the middle of the raft and from DEEP under the water
export function act(t, S = pose()) {
  const air = t < LAND ? ss(seg(t, GO, GO + .12)) : 1 - ss(seg(t, LAND, LAND + .06)), see = ss(seg(t, SEE, SEE + .28)), like = ss(seg(t, LIKE, LIKE + .32)), fix = back(seg(t, FIX, FIX + .2)), hands = ss(seg(t, FIX - .22, FIX - .04)) * (1 - ss(seg(t, FIX + .28, FIX + .46))), end = 1 - ss(seg(t, DUR - .32, DUR - .04)), crook = t < FIX ? like : 1 - fix;
  S.eyes = t < LAND + .1 ? 1 : t < LAND + .18 ? 0 : 1; S.wide = lerp(1, 1.38, see) * (1 - .2 * seg(t, FIX, FIX + .05)); S.look = .085 * see * end; S.pitch = (.34 * air * (1 - seg(t, .45, LAND)) - .22 * see) * end; S.sq = 1 + .10 * air - .24 * bump(t, LAND, LAND + .2) + .08 * bump(t, FIX, FIX + .24);
  S.bell = -.10 * air + .16 * bump(t, LAND + .02, LAND + .24) - .16 * bump(t, LAND + .2, LAND + .44) + .09 * see * end; S.y = STAND + .07 * bump(t, FIX, FIX + .28); S.kick = t < LAND ? Math.sin(t * 30) * .5 * air : 0; S.tilt = [0, .38 * crook]; S.roll = -.09 * crook; S.happy = t > FIX + .1 ? 1 : 0; S.rope = .95;
  if (t < LAND && t > GO) S.mitts = [-1, 1].map(q => [q * .74, .92 + .06 * Math.sin(t * 24 + q), .14]);
  else if (hands > .02) { const y = .45 + S.bell; S.mitts = [-1, 1].map(q => [q * lerp(.4, .60, hands), lerp(.5, y - q * S.tilt[1] * .45, hands), lerp(.1, .06, hands)]); }
  return S;
}
export default function town(G) {
  const P = G.player, T = () => G.chars.tolly, rest = P.pos.clone(), yaw = P.yaw, ahead = V(Math.sin(yaw), 0, Math.cos(yaw)), pos = V(), look = V(), d = V(), h = V(), a = V(), b = V(), done = new Set(), once = (n, f) => { if (!done.has(n)) { done.add(n); f(); } }; let fov = null, there = false;
  const say = n => once('b' + n, () => G.events.emit('cine:beat', { id: 'town', n }));      // 0 the still water, 1 he lands, 2 he sees it, 3 he is yours; and 'cine:town' { step: 'out' | 'picture' | 'straight' }
  const fx = (kind, p, scale) => { try { G.fx?.burst?.(kind, p, { scale }); } catch (e) { /* a splash less */ } };
  // up steeply, over the edge, down: the highest point is late, so that one sees him hang there for a moment
  const sea = G.town?.water?.y ?? 0, H0 = sea - DEEP - rest.y, place = t => { const k = seg(t, GO, LAND), s = BACK * (1 - ss(k * .92 + .08 * k * k)); P.pos.copy(rest).addScaledVector(ahead, -s); P.pos.y = rest.y + H0 * (1 - k) ** 2 * (1 - k) + 3.0 * Math.sin(PI * k ** .85) * k ** .35; P.vel.set(0, 0, 0); P.yaw = yaw; };
  let first = true;
  return {
    kind: 'intro', t: 0, face: SEE, dur: DUR, get fov() { return fov; }, pos, look,
    update(cam, t, live, liveLook) {
      const up = G.camera.aspect < 1, wide = 62 + (up ? 14 : 0); if (t < LAND) { place(t); if (first) { first = false; T().story = act(0); T().reset?.(); T().frame?.(0, 0); /* otherwise he stands on the pier for one picture before he comes out of the sea */ } } else if (!there) { there = true; P.pos.copy(rest); P.vel.set(0, 0, 0); say(1); fx('splash', rest.clone(), .45); }
      say(0); if (t > GO && P.pos.y > sea - .3) once('out', () => { const q = P.pos.clone().setY(sea + .05); fx('splash', q, 1.3); fx('column', q, .6); G.events.emit('cine:town', { step: 'out' }); }); if (t > SEE) say(2); if (t > THERE) once('p', () => G.events.emit('cine:town', { step: 'picture' })); if (t > FIX) once('s', () => { G.events.emit('cine:town', { step: 'straight' }); G.events.emit('cine:bell', { step: 'up', who: 'town' }); }); if (t > DUR - .3) say(3);
      T().story = t < DUR - .02 ? act(t) : null;
      // 1 before him, low, a little beside him: the pier, the frame and its sheet of sea behind. He comes at us
      const r0 = (up ? 4.7 : 4.2) - .5 * out(seg(t, LAND, ROUND + .5)), a0 = yaw + .40 * SIDE, hop = t < LAND ? Math.max(0, P.pos.y - rest.y) * .35 : 0;
      // 2 round him, and stands behind him, he low and beside the middle, the pier leads into the town, the tower over everything
      const k = ss(seg(t, ROUND, THERE + .25)), side = up ? .5 : .95, bk = up ? 6.0 : 5.5, w1 = Math.atan2(-ahead.x * bk + -ahead.z * side * -1, -ahead.z * bk + ahead.x * side * -1), r1 = Math.hypot(bk, side); let da = Math.atan2(Math.sin(w1 - a0), Math.cos(w1 - a0)); if (da * SIDE < 0) da += 2 * PI * SIDE;
      const w = a0 + da * k, r = lerp(r0, r1, k ** 3); pos.set(rest.x + Math.sin(w) * r, rest.y + lerp(.66 + hop, up ? 2.5 : 2.15, k * k) + 1.35 * Math.sin(k * PI) ** 2, rest.z + Math.cos(w) * r);      /* over the mooring posts, not through them */
      h.set(rest.x, rest.y + .95 + hop, rest.z).lerp(P.pos, t < LAND ? .25 : 0); h.y = rest.y + .95 + hop; a.copy(rest).addScaledVector(ahead, 140); a.x = lerp(a.x, 0, .6); a.y = rest.y + (up ? 20 : 11); 
      /* the view: first he, then the tower; turned, not dragged, so that it never looks into the planks */ look.copy(h).sub(pos).normalize().lerp(b.copy(a).sub(pos).normalize(), ss(seg(k, .35, 1))).normalize().multiplyScalar(20).add(pos); fov = lerp(up ? 54 : 42, up ? 66 : 52, k);
      // 3 and softly into the lens of the game
      const e = ss(seg(t, FIX + .08, DUR)); if (e > 0) { d.copy(look).sub(pos).normalize(); b.copy(liveLook).sub(live).normalize(); pos.lerp(live, e); look.copy(d.lerp(b, e)).normalize().multiplyScalar(20).add(pos); fov = lerp(fov, wide, e); }
    },
    over() { fov = null; T().story = null; if (!there) { P.teleport(rest, yaw); T().reset?.(); } if (G.game.state === 'cutscene') G.game.setState('playing'); },
  };
}
