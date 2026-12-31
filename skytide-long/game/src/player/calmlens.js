// THE CALM LENS (Juno, after guest 2: 'whips round, sometimes twice in two seconds'). camera.js asks this only where a level says  lens: 'calm'  (THE SCALES); everywhere else nothing of it runs.
//   WHOEVER MOVES THE STICK DECIDES, everything else waits: zones, wall dodge and following turn the picture no faster than the thumb can follow without noticing; at rest they may, but never whip.
//   A ZONE COUNTS ONLY WHEN HE HAS ARRIVED IN IT: a hop over the edge between two storeys that look opposite ways turns nothing.
//   A HELD PICTURE (cam.focus: a pan, the porthole, her end) changes nothing about where his held stick leads. As soon as he lets go once, the picture and the stick are one again, and it is given back in the direction he holds.
//   ON A RAMP, stick held, it does not turn at all, not even squeezed against a wall: whoever points up it gets up it (guest 7: five times slid off beside it).
//   The glass stands neither in a floor nor in a rope.
import * as THREE from 'three';
export const T = { hand: .19, air: .25, tight: .9, rest: 1.6, wait: .45, stay: .5 };   // radians a second; seconds
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), H = Math.hypot;
export default function create(G) {
  let stick = 0, ramp = 0, zone = null, cand = null, t = 0, fresh = true; const push = new THREE.Vector3(), c = new THREE.Vector3();
  const held = () => Math.abs(G.input.move.x) + Math.abs(G.input.move.y) > .25;
  return {
    get held() { return stick > 0; }, reset() { fresh = true; stick = ramp = 0; },
    zone(z, p, real) { stick = held() ? T.wait : Math.max(0, stick - real); if (fresh) { zone = cand = z; t = 0; return z; } if (z !== cand) { cand = z; t = 0; } else t += real; if (zone !== cand && t > (p.grounded ? .12 : T.stay)) zone = cand; return zone; },
    leash(p, real, room) { if (p.grounded && p.groundNormal.y < .985 && p.groundNormal.y > .5) ramp = .35; else ramp = Math.max(0, ramp - real); if (stick > 0 && ramp) return 0; return (stick > 0 ? room < 2.4 ? T.tight : p.grounded ? T.hand : T.air : T.rest) * real; },
    aside(pos, yaw, real) {
      const S = G.scales; let x = 0, y = 0; if (S) {
        const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -fz, rz = fx;
        for (const r of S.ropes || []) for (const q of r?.items || []) { if (!q?.at || pos.y < q.y + .5) continue; const dx = q.at[0] - pos.x, dz = q.at[1] - pos.z, f = dx * fx + dz * fz, s = dx * rx + dz * rz; if (f < -.5 || f > 3.4 || Math.abs(s) > 1.1) continue; const k = (1.1 - Math.abs(s)) * clamp((3.4 - f) / 1.2, 0, 1); if (k > Math.abs(x)) x = s > 0 ? -k : k; }
        if (Math.abs(pos.x) < 12.4 && pos.z < 9 && pos.z > -20.4) for (const h of S.Y || []) { const d = pos.y - (h - .5); if (Math.abs(d) < .95 && h > 0) y = d >= 0 ? .95 - d : -.95 - d; }
        c.set(rx * x, y, rz * x);
      } else c.set(0, 0, 0);
      push.lerp(c, fresh ? 1 : 1 - Math.exp(-(Math.abs(y) > .01 ? 26 : 8) * real)); fresh = false; return push;
    },
  };
}
