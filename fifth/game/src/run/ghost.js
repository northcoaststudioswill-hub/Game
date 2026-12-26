// YESTERDAY'S YOU. (Knox)  A second glider that sets off beside you every morning and does what you always do.
//   real:  you have flown over this country before: it flies exactly that flight, centimetre for centimetre.
//   habit: new country: it flies the way you fly, as high as you like to be, on the side you like, as fast, folding as often. Learned from every flight you ever finished.
//   G.run.ghost = {on, mode, pos, vel, quat, bank, speed, folded, ahead (metres, > 0: it is in front)}
import * as THREE from 'three';
const clamp = THREE.MathUtils.clamp, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), KEEP = 10, HZ = 5;
export function createGhost(G) {
  const V = () => new THREE.Vector3(), g = { on: false, mode: '', pos: V(), vel: V(), quat: new THREE.Quaternion(), bank: 0, speed: 0, folded: 0, ahead: 0, habit: null }, eu = new THREE.Euler(); let rec = [], recT = 0, t = 0, play = null, i = 0, psi = 0, gam = 0, plan = 0, course = 0, passed = false, sum = null;
  const S = () => G.save.data, fresh = () => ({ high: 0, lowN: 0, n: 0, side: 0, v: 0, fold: 0, gam: 0 });
  // ---- learning: a little of today goes into what it knows about you
  function learn() { if (!sum || sum.n < 200) return; const o = { high: sum.high / sum.n, side: sum.side / sum.n, v: sum.v / sum.n, fold: sum.fold / sum.n }, h = S().habit; if (!h) S().habit = { ...o, flights: 1 }; else { const k = Math.max(.25, 1 / (h.flights + 1)); for (const q in o) h[q] += (o[q] - h[q]) * k; h.flights++; } }
  function keep() { if (rec.length < 40) return; const l = S().flights ||= []; l.push({ day: G.game.day, z0: rec[0][2], z1: rec[rec.length - 1][2], p: rec.map(r => r.map(v => Math.round(v * 10) / 10)) }); while (l.length > KEEP) l.shift(); }
  g.begin = start => {
    rec = []; recT = t = 0; sum = fresh(); passed = false; const F = G.flight, l = S().flights || []; g.on = false; const z = start.z; play = null; for (const f of l) if (f.z0 > z - 120 && f.z1 < z - 600) play = f;
    if (g.letter) play = g.letter;   /* somebody sent you their flight (Echo, ui/letter.js): {p, z0, z1} */
    if (play) { i = 0; while (i < play.p.length - 2 && play.p[i][2] > z - 5) i++; g.mode = 'real'; g.on = true; g.pos.set(...play.p[i]); }
    else if (S().habit) { g.mode = 'habit'; g.on = true; g.habit = { ...S().habit }; g.pos.set(start.x + (g.habit.side < 0 ? -16 : 16), G.flight.pos.y + 3, z - 25); psi = 0; gam = -.1; g.speed = 30; plan = 0; course = 0; }
  };
  g.finish = () => { keep(); learn(); g.on = false; };
  g.tick = dt => {
    const F = G.flight, H = G.land.height; t += dt; if ((recT -= dt) <= 0) { recT = 1 / HZ; rec.push([F.pos.x, F.pos.y, F.pos.z]); }
    if (F.agl < 60) { const lx = H(F.pos.x - 60, F.pos.z), rx = H(F.pos.x + 60, F.pos.z); sum.n++; sum.high += Math.min(40, F.agl); sum.side += clamp((rx - lx) / 30, -1, 1); sum.v += F.speed; sum.fold += F.folded > .5 ? 1 : 0; }
    if (!g.on) return; const old = g.pos.clone();
    if (play) { const f = i + dt * HZ, a = play.p[Math.floor(f)], b = play.p[Math.floor(f) + 1]; if (!b) { g.on = false; return; } i = f; const k = f % 1; g.pos.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); g.vel.copy(g.pos).sub(old).divideScalar(dt); g.speed += (g.vel.length() - g.speed) * Math.min(1, dt * 4); const p2 = Math.atan2(g.vel.x, -g.vel.z); g.bank += (clamp(wrap(p2 - psi) / dt * .9, -1.1, 1.1) - g.bank) * Math.min(1, dt * 3); psi = p2; gam = Math.asin(clamp(g.vel.y / Math.max(1, g.vel.length()), -1, 1)); }
    else { const h = g.habit, v = g.speed; if ((plan -= dt) <= 0) { plan = .6; let bc = 1e9; const toMid = clamp(-g.pos.x / 900, -.5, .5); for (let a = -.5; a <= .501; a += .25) { const q = psi + a, sn = Math.sin(q), cs = -Math.cos(q); let c = Math.abs(a) * 6 + Math.abs(q - toMid) * 14, h0 = H(g.pos.x, g.pos.z); for (const s of [1.5, 3, 4.5]) { const x = g.pos.x + sn * v * s, z = g.pos.z + cs * v * s; c += (H(x, z) - h0) * .3 - (H(x + 60, z) - H(x - 60, z)) * .1 * h.side; } if (c < bc) { bc = c; course = q; } } }
      const e = wrap(course - psi); g.bank += (clamp(e * 1.6, -.9, .9) - g.bank) * Math.min(1, dt * 2.5); psi += g.bank * dt * .8; const sn = Math.sin(psi), cs = -Math.cos(psi); let up = -9; for (const s of [.8, 1.6, 2.6]) up = Math.max(up, (H(g.pos.x + sn * v * s, g.pos.z + cs * v * s) + h.high - g.pos.y) / (v * s)); gam += (clamp(Math.atan(up), -.5, .45) - gam) * Math.min(1, dt * 2);
      g.speed = clamp(v + (-Math.sin(gam) * 9.8 + (h.v * (1 - clamp(g.ahead / 500, -.35, .4)) - v) * .3) * dt, 15, 80); /* beside you, not two kilometres in front */ g.folded += ((gam < -.18 && h.fold > .12 ? 1 : 0) - g.folded) * Math.min(1, dt * 6); g.vel.set(sn * Math.cos(gam), Math.sin(gam), cs * Math.cos(gam)).multiplyScalar(g.speed); g.pos.addScaledVector(g.vel, dt); g.pos.y = Math.max(g.pos.y, H(g.pos.x, g.pos.z) + 1.1); }
    g.quat.setFromEuler(eu.set(gam, -psi, -g.bank, 'YXZ')); const was = g.ahead; g.ahead = F.pos.z - g.pos.z; if (t > 4 && was !== 0 && Math.sign(was) !== Math.sign(g.ahead) && Math.abs(g.pos.x - F.pos.x) < 220) G.events.emit('ghost:pass', { ahead: g.ahead > 0, pos: g.pos });
  };
  return g;
}
