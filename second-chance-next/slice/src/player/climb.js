/* PLAYER: getting over, up, down and off things. Nothing here needs a special button: run at something low and he vaults it, keep
   pushing at something higher and he climbs it, walk off an edge and he drops, turn your back on one (step aside over nothing) and
   he hangs by his hands first. Ladders are 'use', or keep walking into one.
   Everything is worked out from world.ground / world.ray / the same solids his feet use, so no place has to be marked up. */
import { turnTo } from '../core/game.js';
import { FEEL } from './feel.js';
const smooth = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
export function makeClimb(game, P, feet) {
  const { world, bus, input } = game, b = P.body, ghost = { x: 0, y: 0, z: 0, r: 0.24, h: 1.75 };
  const ob = { kind: '', top: 0, x: 0, z: 0, tx: 0, ty: 0, tz: 0, still: false, d: 0 }, edge = { x: 0, z: 0, nx: 0, nz: 0, d: 0, drop: 0 };
  const m = { kind: '', t: 0, dur: 1, x0: 0, y0: 0, z0: 0, ax: 0, ay: 0, az: 0, tx: 0, ty: 0, tz: 0, dx: 0, dz: 0, bump: 0, hx: 0, hy: 0, hz: 0, keep: 0, yaw0: 0 };
  const top = (x, z, y) => world.ground(x, z, y - 0.38);                      // the highest thing at or below y
  const room = (x, y, z, h = 1.75) => { ghost.x = x; ghost.y = y; ghost.z = z; ghost.h = h; return !world.solids.push(ghost, 0.06); };
  const C = {
    ladder: null, rung: 0, flip: false, nx: 0, nz: 1, ob, edge, armed: false, mean: 0, hx: 0, hz: 0,
    /* is what he has come down on a stretched thing, that takes the worst of it? */
    canvas(x, y, z) { const S = world.solids, d = S.d; for (let i = 0; i < S.n; i++) { const q = i * 9; if (S.off[i] || Math.abs(d[q + 4] - y) > 0.01 || d[q + 4] - d[q + 1] > 0.09) continue; const a = x - d[q], c = z - d[q + 2]; if (Math.abs(a * d[q + 6] - c * d[q + 7]) <= d[q + 3] && Math.abs(a * d[q + 7] + c * d[q + 6]) <= d[q + 5]) return true; } return false; },
    lowering: () => m.kind === 'lower',
    /* ---------- what is in the way, going (dx, dz)? null, or ob: 'vault' or 'mantle' */
    ahead(dx, dz, reach) {
      const y = b.y, low = world.ray(b.x, y + 0.42, b.z, dx, 0, dz, reach), d = low < reach ? low : world.ray(b.x, y + 1, b.z, dx, 0, dz, reach); if (d >= reach) return null;
      const ex = b.x + dx * (d + 0.03), ez = b.z + dz * (d + 0.03), t = top(ex, ez, y + FEEL.mantle[1]), h = t - y; if (!(h > FEEL.vault[0] - 0.02)) return null;
      let deep = 0; for (let s = 0.08; s <= 2.2; s += 0.08) { if (top(ex + dx * s, ez + dz * s, t + 0.02) < t - 0.06) break; deep = s; }
      ob.top = t; ob.x = ex; ob.z = ez; ob.d = d;
      if (h <= FEEL.vault[1] && deep <= FEEL.vault[2]) for (let far = 0.6; far < 1.3; far += 0.3) {
        const x = ex + dx * (deep + far), z = ez + dz * (deep + far), g = top(x, z, y + 0.65); if (!(Math.abs(g - y) <= 0.66) || !room(x, g, z) || !room(ex + dx * deep / 2, t + 0.12, ez + dz * deep / 2, 0.95)) continue;
        /* nowhere to run on to, beyond? Then he goes over it like a careful man */
        ob.kind = 'vault'; ob.tx = x; ob.ty = g; ob.tz = z; ob.still = !(top(x + dx * 0.9, z + dz * 0.9, g + 0.3) > g - 0.7); return ob;
      }
      if (h >= FEEL.mantle[0] && deep >= 0.5) { const s = Math.min(0.55, deep - 0.12), x = ex + dx * s, z = ez + dz * s; if (Math.abs(top(x, z, t + 0.02) - t) < 0.06 && room(x, t, z)) { ob.kind = 'mantle'; ob.tx = x; ob.ty = t; ob.tz = z; ob.still = false; return ob; } }
      return null;
    },
    over(o, dx, dz, speed) {
      m.kind = o.kind; m.t = 0; m.x0 = b.x; m.y0 = b.y; m.z0 = b.z; m.hx = o.x + dx * 0.14; m.hy = o.top; m.hz = o.z + dz * 0.14; m.tx = o.tx; m.ty = o.ty; m.tz = o.tz; m.dx = dx; m.dz = dz; m.yaw0 = b.yaw; const h = o.top - b.y;
      if (o.kind === 'vault') { const far = Math.hypot(o.tx - b.x, o.tz - b.z); m.dur = o.still ? 0.62 : Math.max(0.36, Math.min(0.55, far / Math.max(3.6, speed))); m.bump = Math.max(0.12, o.top - (feet.real() ? 0.5 : 0.34) - Math.max(b.y, o.ty));   /* his feet go round it, tucked up; his hips clear it */ m.keep = o.still ? 0 : Math.max(3.2, Math.min(speed, far / m.dur)); feet.buzz('hand'); }
      else { m.dur = h < 1.35 ? 0.5 : 0.62 + (h - 1.35) * 0.18; m.ax = o.x - dx * 0.3; m.az = o.z - dz * 0.3; m.ay = Math.max(b.y, o.top - 1.25); m.keep = 1.6; feet.buzz('catch'); }
      b.vx = b.vz = b.vy = 0; m.dur = Math.round(m.dur * 60) / 60; b.state = 'over'; bus.emit('player.over', o.kind, h); C.overStep(1 / 60);
    },
    overStep(dt) {
      m.t += dt; const k = Math.min(1, m.t / m.dur + 1e-9);
      if (m.kind === 'vault') { const e = m.keep ? k * (0.9 + 0.1 * k) : smooth(k); b.x = lerp(m.x0, m.tx, e); b.z = lerp(m.z0, m.tz, e); b.y = lerp(m.y0, m.ty, smooth(k)) + m.bump * Math.sin(Math.PI * Math.min(1, k * 1.04 + 0.02 * (1 - k))); b.yaw += turnTo(b.yaw, Math.atan2(m.dx, m.dz)) * 0.3; feet.strike('vault', 0.08, k, m.dur); feet.hands(k < 0.6 ? 'L' : '', m.hx, m.hy, m.hz, m.dx, m.dz, 0.06); }
      else if (m.kind === 'mantle') {
        const up = 0.42; b.yaw += turnTo(b.yaw, Math.atan2(m.dx, m.dz)) * 0.3;
        if (k < up) { const u = k / up, q = Math.min(1, u * 2.2); b.x = lerp(m.x0, m.ax, q); b.z = lerp(m.z0, m.az, q); b.y = lerp(m.y0, m.ay, smooth(u)); } else { const u = (k - up) / (1 - up); b.y = lerp(m.ay, m.ty, smooth(Math.min(1, u * 1.5))); const q = smooth(Math.max(0, Math.min(1, u * 1.3 - 0.3))); b.x = lerp(m.ax, m.tx, q); b.z = lerp(m.az, m.tz, q); } feet.strike('mantle', 0.1, k, m.dur); feet.hands(k < 0.72 ? 'both' : '', m.hx, m.hy, m.hz, m.dx, m.dz);
      } else { /* lower: out over the edge, turning, then down to the ends of his arms */
        const q = smooth(Math.min(1, k * 1.7)); b.x = lerp(m.x0, m.tx, q); b.z = lerp(m.z0, m.tz, q); b.y = lerp(m.y0, m.ty, smooth(Math.max(0, k * 1.55 - 0.55))); b.yaw = m.yaw0 + turnTo(m.yaw0, Math.atan2(m.dx, m.dz)) * smooth(Math.min(1, k * 1.8)); feet.strike('lower', 0.12, k); if (k > 0.35) feet.hands('both', C.hx * -0.35 + m.tx, C.hy, C.hz * -0.35 + m.tz, m.dx, m.dz, 0.14);
      }
      if (k < 1) return; b.x = m.tx; b.y = m.ty; b.z = m.tz;
      if (m.kind === 'lower') { b.state = 'hang'; C.armed = false; C.mean = 0; feet.buzz('catch'); return; }
      feet.hands(''); b.state = 'walk'; b.vx = m.dx * m.keep; b.vz = m.dz * m.keep; feet.landed(m.kind === 'vault' ? 3.4 : 1.5, m.kind === 'vault' && m.keep > 0);
    },
    /* ---------- edges. Is there nothing under him a step from here, this way? */
    drop(dx, dz, far, least) {
      let s = 0.06, g = 0; for (; s <= far; s += 0.06) { g = world.ground(b.x + dx * s, b.z + dz * s, b.y); if (b.y - g > least) break; } if (s > far || g < -1e3) return null; for (let i = 0, a = s - 0.06; i < 4; i++) { const m = (a + s) / 2; if (b.y - world.ground(b.x + dx * m, b.z + dz * m, b.y) > least) s = m; else a = m; } if (world.ray(b.x, b.y + 0.5, b.z, dx, 0, dz, s + 0.4) < s + 0.35) return null;
      /* which way the edge runs: feel for it either side */
      const px = -dz, pz = dx; let l = s, r = s; for (let i = 0; i < 2; i++) { const e = i ? 0.12 : -0.12; let q = 0; for (; q <= far + 0.3; q += 0.03) if (b.y - world.ground(b.x + dx * q + px * e, b.z + dz * q + pz * e, b.y) > least) break; if (i) r = q; else l = q; }
      const t = Math.atan2(r - l, 0.24), c = Math.cos(t), n = Math.sin(t); edge.nx = dx * c - px * n; edge.nz = dz * c - pz * n; edge.d = s; edge.x = b.x + dx * s; edge.z = b.z + dz * s; edge.drop = Math.min(99, b.y - g); return edge;
    },
    lower(e) { m.kind = 'lower'; m.t = 0; m.dur = 0.52; m.x0 = b.x; m.y0 = b.y; m.z0 = b.z; m.tx = e.x + e.nx * 0.27; m.tz = e.z + e.nz * 0.27; m.ty = b.y - FEEL.reach; m.dx = -e.nx; m.dz = -e.nz; m.yaw0 = b.yaw; C.hx = e.nx; C.hz = e.nz; C.hy = b.y; if (!room(m.tx, m.ty + 0.05, m.tz, 1.3)) return false; b.vx = b.vz = b.vy = 0; b.state = 'over'; bus.emit('player.over', 'lower', e.drop); return true; },
    /* falling past something he can get his hands to, and pushing at it */
    grasp(dx, dz) {
      const d = world.ray(b.x, b.y + 1.1, b.z, dx, 0, dz, 0.62); if (d >= 0.62) return false; const x = b.x + dx * (d + 0.05), z = b.z + dz * (d + 0.05), t = top(x, z, b.y + 2.15), h = t - b.y; if (!(h > 1.6)) return false; const s = top(x + dx * 0.4, z + dz * 0.4, t + 0.02); if (Math.abs(s - t) > 0.06 || !room(x + dx * 0.35, t, z + dz * 0.35, 1)) return false;
      C.hx = -dx; C.hz = -dz; C.hy = t; b.x += dx * (d - 0.27); b.z += dz * (d - 0.27); b.y = t - FEEL.reach; b.yaw = Math.atan2(dx, dz); b.vx = b.vz = b.vy = 0; b.state = 'hang'; C.armed = false; C.mean = 0; feet.buzz('catch'); game.cam.shake(0.25); bus.emit('player.over', 'catch', h); return true;
    },
    hang(dt, wx, wz, push, use, off) {
      feet.strike('hang', 0.15); feet.hands('both', b.x - C.hx * 0.35, C.hy, b.z - C.hz * 0.35, -C.hx, -C.hz); if (push < 0.2) C.armed = true; const out = (wx * C.hx + wz * C.hz) * push, side = (-wx * C.hz + wz * C.hx) * push; C.mean = C.armed && Math.abs(out) > 0.6 ? C.mean + dt : 0;
      if (use || (out < 0 && C.mean > 0.1)) { const dx = -C.hx, dz = -C.hz, x = b.x + dx * 0.75, z = b.z + dz * 0.75; if (Math.abs(top(x, z, C.hy + 0.05) - C.hy) < 0.06 && room(x, C.hy, z)) { ob.kind = 'mantle'; ob.top = C.hy; ob.x = b.x + dx * 0.3; ob.z = b.z + dz * 0.3; ob.tx = x; ob.ty = C.hy; ob.tz = z; C.over(ob, dx, dz, 0); } return; }
      if (off || (out > 0 && C.mean > 0.3)) { feet.hands(''); b.state = 'fall'; b.vy = -0.2; b.vx = C.hx * 0.5; b.vz = C.hz * 0.5; bus.emit('player.let_go'); return; }
      if (C.armed && Math.abs(side) > 0.35) { const s = Math.sign(side) * 0.85 * dt, x = b.x - C.hz * s, z = b.z + C.hx * s; if (Math.abs(top(x - C.hx * 0.4, z - C.hz * 0.4, C.hy + 0.05) - C.hy) < 0.06 && room(x, b.y + 0.1, z, 1.4)) { b.x = x; b.z = z; feet.speed(0.4); } }
    },
    /* ---------- ladders */
    mount(l, fast) {
      const y = (l.yaw || 0) * Math.PI / 180, up = b.y < l.top - 1; C.ladder = l; m.kind = up ? 'on' : 'down'; m.t = 0; m.dur = up ? FEEL.mount : FEEL.over; m.x0 = b.x; m.y0 = b.y; m.z0 = b.z; m.yaw0 = b.yaw; m.tx = l.at[0] + Math.sin(y) * 0.34; m.tz = l.at[2] + Math.cos(y) * 0.34; m.ty = up ? Math.max(b.y, l.at[1]) + (fast ? 0.45 : 0.18) : l.top - 0.62; m.dx = -Math.sin(y); m.dz = -Math.cos(y);
      b.vx = b.vz = b.vy = 0; b.state = 'climb'; C.rung = 0; C.flip = !up; C.nx = Math.sin(y); C.nz = Math.cos(y); feet.buzz('hand'); feet.rungs(l); bus.emit('player.climb', l.id); C.ladderStep(1 / 60, C.flip ? 1 : 0, false);
    },
    ladderStep(dt, iy, off) {
      const l = C.ladder, y = (l.yaw || 0) * Math.PI / 180, face = y + Math.PI; feet.speed(0); if (iy < 0.15 && iy > -0.15 && input.held('use')) iy = 1;   /* or hold the button that began it */ if (Math.abs(iy) < 0.15) C.flip = false; if (C.flip) iy = -iy;   // he walked off the top on to it: forward still means the way he was going, until the stick is let go
      if (m.kind === 'on' || m.kind === 'down') { m.t += dt; const k = Math.min(1, m.t / m.dur), e = smooth(k); b.x = lerp(m.x0, m.tx, m.kind === 'on' ? e : smooth(Math.min(1, k * 1.5))); b.z = lerp(m.z0, m.tz, m.kind === 'on' ? e : smooth(Math.min(1, k * 1.5))); b.y = lerp(m.y0, m.ty, m.kind === 'on' ? e : smooth(Math.max(0, k * 1.5 - 0.5))); b.yaw = m.yaw0 + turnTo(m.yaw0, face) * smooth(Math.min(1, k * 1.6)); if (m.kind === 'on') feet.strike('climb', 0.12); else feet.strike('lower', 0.12, Math.min(0.7, k)); if (k >= 1) m.kind = ''; return; }
      if (m.kind === 'top') { m.t += dt; const k = Math.min(1, m.t / FEEL.top), u = smooth(k); b.y = lerp(m.y0, l.top, smooth(Math.min(1, k * 1.5))); const q = smooth(Math.max(0, k * 1.35 - 0.35)); b.x = lerp(m.x0, m.tx, q); b.z = lerp(m.z0, m.tz, q); feet.strike('mantle', 0.12, 0.36 + u * 0.6, FEEL.top); if (k >= 1) { b.y = l.top; b.state = 'walk'; b.vx = m.dx * 1.6; b.vz = m.dz * 1.6; C.ladder = null; bus.emit('player.top', l.id); } return; }
      b.yaw = face; const low = l.at[1], slide = iy < -0.5 && input.held('step') && b.y > low + 0.4;
      if (off && !slide && iy > -0.5) { C.ladder = null; b.state = b.y > low + 0.25 ? 'fall' : 'walk'; b.vy = 0; b.vx = Math.sin(y) * 1.2; b.vz = Math.cos(y) * 1.2; bus.emit('player.let_go'); return; }
      const v = slide ? -FEEL.ladderSlide : iy > 0.15 ? iy * FEEL.ladderUp : iy < -0.15 ? iy * FEEL.ladderDown : 0, go = Math.min(1, Math.abs(v)), pull = slide || !go ? 1 : 0.62 + 0.76 * Math.abs(Math.sin(C.rung * Math.PI)); b.vy += (v * pull - b.vy) * Math.min(1, dt * (slide ? 9 : 22)); b.y += b.vy * dt;
      const was = Math.floor(C.rung); C.rung += b.vy * dt / 0.3; if (Math.floor(C.rung) !== was) { feet.buzz('rung'); bus.emit('player.rung', l.id, slide); } if (slide) feet.strike('ladder_slide', 0.12); else { feet.strike('climb', 0.12); feet.phase(C.rung * Math.PI); }
      if (b.y >= l.top - 0.62 && iy > 0.15) { m.kind = 'top'; m.t = 0; m.x0 = b.x; m.y0 = b.y; m.z0 = b.z; m.tx = l.at[0] - Math.sin(y) * 0.52; m.tz = l.at[2] - Math.cos(y) * 0.52; m.dx = -Math.sin(y); m.dz = -Math.cos(y); feet.buzz('hand'); }
      else if (b.y <= low + 0.02 && b.vy <= 0 && iy < -0.15) { const hit = -b.vy; b.y = low; b.vy = 0; b.state = 'walk'; C.ladder = null; feet.landed(slide ? 6 : hit, false); }
    }
  };
  return C;
}
