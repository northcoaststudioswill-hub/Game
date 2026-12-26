// THE FRONT and what is behind it. (Knox)
//   storm: a wall of black cloud that comes up from behind and travels with you. Its EDGE carries, for as long as you dare to stay on it. Inside it rains, sinks, and lightning looks for something high.
//     G.air.storm = {on, z (the edge, metres), depth, edge 0..1 (how much you are on it), dark 0..1, rain 0..1, flash 0..1, met}      event strike {pos, near}
//   wave: behind the storm the air is smooth as glass and goes up like a hill nobody has seen. Once in a crossing it throws you so high that the sky is black at noon, with stars.
//     G.air.wave = {z, on, t, used}, G.air.black 0..1                                                                                events wave {on}, black {on}
import * as THREE from 'three';
const clamp = THREE.MathUtils.clamp, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const FRONT = { from: -20900, to: -27200, wave: -27600, deep: 380, height: 1700 };
export function createFront(G, A) {
  const v = new THREE.Vector3(), S = A.storm = { on: false, z: 0, depth: 1500, edge: 0, dark: 0, rain: 0, flash: 0, met: false, strikes: 0 }, W = A.wave = { z: FRONT.wave, on: false, t: 0, used: false, y0: 0, phase: '' }; A.black = 0; let next = 5, born = 0;
  return {
    start(z) { S.on = false; S.edge = S.dark = S.rain = S.flash = 0; S.met = false; S.strikes = 0; W.on = false; W.t = 0; W.phase = ''; W.used = false; A.black = 0; next = 5; born = 0; if (z < FRONT.from + 700 && z > FRONT.to + 1500) { S.z = z + 1100; } else S.z = null; },
    // what the storm and the wave do to the wind at p (added to out)
    wind(p, out) { if (S.on) { const d = S.z - p.z; /* > 0: the edge is behind me */ if (d > -150 && d < 700) { out.z -= 5 * (1 - Math.max(0, d) / 700); out.y += 7.5 * S.edge; } else if (d <= -150 && d > -S.depth) { out.y -= 1.6; out.x += Math.sin(G.time.t * 2.1) * 3.5; } } return out; },
    tick(dt) {
      const F = G.flight, p = F.pos, fly = G.game.state === 'fly'; S.flash = Math.max(0, S.flash - dt * 3.5);
      // ---- the storm: it comes from behind at your speed and a little more, waits when you are slow, and never leaves you alone on the plain
      if (!S.on && fly && p.z < FRONT.from && p.z > FRONT.to) { S.on = true; S.z = S.z ?? p.z + 1300; S.z = Math.max(S.z, p.z + 900); G.events.emit('storm', { on: true }); }
      if (S.on) { born = Math.min(1, born + dt * .15); const d = S.z - p.z, vz = Math.max(18, -F.vel.z), want = d > 900 ? vz + 26 : d > 250 ? vz + 17 : d > 60 ? vz + 7 : d > 0 ? vz + 2.5 : d > -500 ? vz + 1.5 : vz + 9; if (fly) S.z -= clamp(want, 16, 95) * dt;
        const on = (d < 170 && d > -90) ? 1 - Math.abs(d - 40) / 130 : 0; S.edge += (clamp(on, 0, 1) - S.edge) * Math.min(1, dt * 3); if (S.edge > .4 && !S.met) { S.met = true; G.events.emit('storm:edge', {}); } S.dark += (clamp((900 - d) / 900, 0, 1) * born - S.dark) * Math.min(1, dt); S.rain += ((d < 0 && d > -S.depth ? 1 : 0) - S.rain) * Math.min(1, dt * 1.5);
        if ((next -= dt) <= 0 && d < 700) { next = 2.5 + Math.random() * 5; const w = Math.random() * 6.283, r = 90 + Math.random() * 420, x = p.x + Math.sin(w) * r, z = Math.max(S.z + 20, p.z - 60 + Math.cos(w) * r); v.set(x, G.land.height(x, z), z); S.flash = 1; S.strikes++; G.events.emit('strike', { pos: v.clone(), near: Math.hypot(x - p.x, z - p.z) }); }
        if (d < -S.depth || p.z < FRONT.to - 100 || p.z > FRONT.from + 900) { S.on = false; G.events.emit('storm', { on: false }); } }
      else { S.dark = Math.max(0, S.dark - dt * .25); S.rain = Math.max(0, S.rain - dt * .4); S.edge = 0; }
      // ---- the wave: from side to side across the whole valley, nobody can miss it, and it comes once
      if (fly && !W.used && p.z < W.z && p.z > W.z - FRONT.deep) { W.used = W.on = true; W.t = 0; W.y0 = p.y; W.phase = 'up'; G.events.emit('wave', { on: true }); }
      if (W.on) { W.t += dt; const h = p.y - W.y0, top = FRONT.height; // up for about 24 s, a long quiet look, and then gently down again: some five kilometres further
        if (W.phase === 'up') { const c = 105 * sm(W.t / 5) * sm((top - h) / 500 + .12); push(F, c, dt, 1.4); if (h > top * .94 || W.t > 34) { W.phase = 'top'; W.t = 0; } }
        else if (W.phase === 'top') { push(F, 0, dt, 1); if (W.t > 16) { W.phase = 'down'; W.t = 0; } }
        else { push(F, -58 * sm(W.t / 6), dt, .8); if (F.agl < 150 || W.t > 60) { W.on = false; W.phase = ''; G.events.emit('wave', { on: false }); } }
        const was = A.black; A.black = sm((p.y - W.y0 - top * .45) / (top * .4)); if (was < .6 && A.black >= .6) G.events.emit('black', { on: true }); if (was >= .6 && A.black < .6) G.events.emit('black', { on: false }); } else A.black = Math.max(0, A.black - dt * .3);
    },
  };
  // carried: the whole mass of air moves, the glider in it keeps flying as it likes
  function push(F, c, dt) { F.pos.y += c * dt; F.speed += (34 - F.speed) * Math.min(1, dt * .5); }
}
