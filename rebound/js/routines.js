// ROUTINES: the named characters have lives. When Kip's about but not talking to them the skaters roll out, turn, pop
// something on the way back and look pleased about it; Cal gets carried away by his own music; Marquee drums up trade;
// Moe tests a doorbell. Come within a few metres and they're back on their spot, facing Kip, ready to talk: the place
// you talk to them (n.p) never moves.
import THREE from './three.js';
import { clamp } from './util.js';

const PI = Math.PI, ease = (t) => t * t * (3 - 2 * t), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const LAPS = { dot: { every: 6, spin: 1, up: 0.9 }, bramble: { every: 9, spin: 0.5, up: 1.1 }, fig: { every: 5, spin: 0, up: 0.7, flip: 1 }, penny: { every: 8, spin: 2, up: 0 }, bea: { every: 8, spin: 0.5, up: 0.6 } };
export class Routines {
  constructor(game) { this.g = game; this.t = 0; this.laps = 0; }
  update(dt) {
    const g = this.g, P = g.player.pos, cam = g.camera.position, off = g.dlg || g.cine?.on || g.talking || g.opening?.hush || g.state !== 'play', C = g.chatter; this.t += dt;
    for (const n of g.entities.npcs) {
      const m = n.m, d = Math.hypot(P.x - n.p.x, P.z - n.p.z), L = LAPS[n.id]; if (n.staged) { n.lap = null; if (m?.board && L?.flip) m.board.rotation.z = 0; continue; } // a scene has them: hands off
      if (m?.busy || Math.hypot(cam.x - n.p.x, cam.z - n.p.z) > 55) { if (n.lap) this.stop(n); continue; }
      if (L && m?.pose) {
        n.idleT = (n.idleT ?? 2 + Math.random() * 4) - dt; const racing = g.sessions?.active || g.skate?.active || g.crown?.active;
        if (!n.lap) { if (off || racing || n.idleT > 0 || d < 7.5 || d > 45) continue; const home = n.life?.home ?? n.g.rotation.y, f = new THREE.Vector3(Math.sin(home), 0, Math.cos(home)), lane = g.entrances.lane(n.p, f, 6); if (lane.l < 1.6) { n.idleT = 60; continue; } n.lap = { t: 0, d: lane.d, l: Math.min(4.6, lane.l), home, T: 3.6, L }; this.laps++; }
        const q = n.lap; q.t += dt * (d < 7.5 || off ? 2.6 : 1); const u = q.t / q.T; if (u >= 1 || (off && u > 0.9)) { this.stop(n); n.idleT = L.every + Math.random() * L.every; n.cheerT = d < 20 && Math.random() < 0.5 ? 0.9 : 0; continue; }
        // out for 45% of it, a turn, then back with something in the middle
        const out = u < 0.42, k = out ? ease(u / 0.42) : u < 0.52 ? 1 : 1 - ease((u - 0.52) / 0.48), yo = Math.atan2(q.d.x, q.d.z), back = clamp((u - 0.42) / 0.1, 0, 1), up = clamp((u - 0.62) / 0.24, 0, 1), air = up > 0 && up < 1 ? Math.sin(up * PI) : 0, end = clamp((u - 0.88) / 0.12, 0, 1);
        n.g.position.set(n.p.x + q.d.x * q.l * k, n.p.y + air * L.up, n.p.z + q.d.z * q.l * k); const y0 = u < 0.06 ? q.home + wrap(yo - q.home) * (u / 0.06) : yo + PI * ease(back), y1 = y0 + PI * 2 * L.spin * ease(up); n.g.rotation.y = y1 + wrap(q.home - y1) * ease(end); n.g.rotation.x = 0; m.pose.ride = clamp(Math.min(u, 1 - u) * 14, 0, 1); if (L.flip && m.board) m.board.rotation.z = air ? PI * 2 * ease(up) : 0;
        if (!q.pop && up > 0) { q.pop = 1; if (d < 24 && L.up) g.audio.tone(300, 560, 0.07, 'square', 0.025); } if (!q.land && up >= 1) { q.land = 1; if (d < 24 && L.up) { g.audio.noise(0.06, 500, 0.06, 'lowpass'); g.fx.dust?.(n.g.position.clone(), 3); } }
        continue;
      }
      if (off) continue; n.idleT = (n.idleT ?? 3 + Math.random() * 6) - dt; if (n.idleT > 0 || d < 5 || d > 26) continue; const v = clamp(1 - d / 26, 0, 1); n.idleT = 9 + Math.random() * 10;
      if (n.id === 'cal' || n.id === 'marquee') { n.cheerT = 1.4; if (n.id === 'marquee' && C && !C.quiet && !C.racing && !C.pool.some((b) => b.t > 0) && d < 17) C.say(n, C.pick('hawk', ['WHO wants to be KING?', 'The Concrete Crown! The ONLY crown!', 'You there! With knees! You look FAST!', 'Bring your board! Bring your nerve! Bring a bandage!']), 0, 1); }
      else if (n.id === 'moe') { const f = 520 + Math.floor(Math.random() * 5) * 62; g.audio.tone(f * 1.26, f * 1.25, 0.6, 'sine', 0.05 * v); g.audio.tone(f, f, 0.9, 'sine', 0.05 * v, 0.34); }
      else if (n.id === 'gully') { g.audio.tone(900, 500, 0.18, 'sawtooth', 0.025 * v); n.cheerT = 0.8; } else if (n.id === 'vex') g.audio.tone(620, 380, 0.2, 'sawtooth', 0.02 * v);
    }
  }
  stop(n) { n.lap = null; n.g.position.copy(n.p); n.g.rotation.x = 0; if (n.m?.pose) n.m.pose.ride = 0; if (n.m?.board && LAPS[n.id]?.flip) n.m.board.rotation.z = 0; }
}
