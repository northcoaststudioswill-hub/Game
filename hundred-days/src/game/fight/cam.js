/**
 * The camera in a fight: behind her shoulder and a little to one side, so that both of them are in the picture and neither
 * is in front of the other. It drives the plaza's own camera (player.js), which knows about walls.
 *
 * Hers to move at any time: the right stick takes it, and it comes back when it has been left alone, or at once with LT.
 */
import * as THREE from 'three';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (r, dt) => 1 - Math.exp(-r * dt);
export class FightCam {
  constructor(F) { this.F = F; this.idle = 9; this.off = 0.34; this.side = 1; this.d = 4.4; this.p = 0.26; }
  begin() { const C = this.F.G.cam; this.F.G.world.clear = true; this.was = { dist: C.dist, pitch: C.pitch }; this.idle = 9; this.w = 0; this.d = Math.min(4.6, C.dist); this.p = C.pitch; }
  end() { const C = this.F.G.cam; this.F.G.world.clear = false; if (this.was) { C.dist = this.was.dist; C.pitch = clamp(this.was.pitch, 0.1, 0.4); this.was = null; } }
  view(dt, focus, I) {
    const F = this.F, C = F.G.cam, T = F.target, me = F.ilse.pos, hold = F.hands.guard, look = Math.abs(I.look.x) + Math.abs(I.look.y) > 1e-4; if (hold && look && Math.abs(I.look.x) > 0) I.look.x *= 0.25; this.idle = look && !hold ? 0 : this.idle + dt;
    const f = T && (T.live || F.asking) ? T : null, auto = f && (hold || (F.G.input.settings.lock !== 'off' && this.idle > (F.G.input.settings.lock === 'lots' ? 0.3 : 0.8) && !(f.kind === 'patient' && !f.opened))), big = f?.kind === 'lamplighter';
    this.w += ((f ? 1 : 0) - this.w) * ease(4, dt);
    if (f) {
      const dx = f.pos.x - me.x, dz = f.pos.z - me.z, d = Math.hypot(dx, dz), k = big ? 0.3 : clamp(0.42 - Math.max(0, d - 4) * 0.02, 0.25, 0.42) * (f.kind === 'patient' && !auto ? 0 : 1); this.k = (this.k ?? 0) + (k - (this.k ?? 0)) * ease(5, dt); focus.x += dx * this.k * this.w; focus.z += dz * this.k * this.w; focus.y += (big ? 0.75 : 0.05) * this.w;
      if (auto && d > 0.4) {
        // over whichever shoulder is nearer already
        const back = Math.atan2(-dx, -dz), r = wrap(C.yaw - back); if (Math.abs(r) > 0.06) this.side = Math.abs(r) < 2.6 ? Math.sign(r) : this.side; const want = back + this.side * this.off * clamp(1.5 - d * 0.12, 0.55, 1.15) * (C.camera.aspect < 1 ? 0.45 : 1), q = wrap(want - C.yaw); C.yaw += clamp(q * ease(hold ? 6.5 : 3.2, dt), -4.2 * dt, 4.2 * dt);
        this.p += ((F.phase === 'verdict' ? 0.16 : big ? 0.02 : F.foes.filter((x) => x.live).length > 1 ? 0.33 : 0.24) - this.p) * ease(3, dt); C.pitch += (this.p - C.pitch) * ease(3, dt);
      }
      let far = d; for (const o of F.foes) if (o.live) far = Math.max(far, Math.min(7, F.reach(o) * 0.8)); const ask = F.phase === 'verdict'; if (ask) { focus.y -= 0.35; C.pitch += (0.16 - C.pitch) * ease(3, dt); this.off += (0.95 - this.off) * ease(3, dt); } else this.off = 0.34; const want = ask ? 3.4 : big ? 7.4 : clamp(3.3 + far * 0.42, 3.7, 6.2); this.d += (want - this.d) * ease(2.4, dt);
    }
    C.dist = this.d; C.idle = 0.5; I.zoom = 0; return { moving: 0, yaw: F.ilse.B.yaw, near: 0, fall: 0.6 };
  }
  shake(camera, dt) { const s = this.F.fx?.shake || 0; if (s < 0.01 || !dt) return; const t = this.F.time, a = s * s * 0.07; camera.position.x += Math.sin(t * 91) * a; camera.position.y += Math.sin(t * 73 + 1) * a; camera.rotateZ(Math.sin(t * 57) * a * 0.12); camera.updateMatrixWorld(); }
}
void THREE;
