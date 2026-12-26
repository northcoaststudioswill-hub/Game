// THREE HANDS (Esme), plain numbers, no browser. Each gets S and writes only S.wish {x, z} and S.hold, like a thumb.
//   clumsy  sees everything a third of a second late, points up to 20 degrees wrong, closes and opens its hand 0.15 s off, sometimes simply hangs on too long
//   middle  0.2 s late, 8 degrees, 0.07 s off        good  0.1 s late, knows the hill        legs  never touches the button (MOSS's test)      masher  presses in its own beat
// node tools/hands.mjs [seconds 60] [seeds 5]   how far does each get, how long is it in the air, how often does it fall: does it pay to be good?
import { pathToFileURL, fileURLToPath } from 'url'; import path from 'path'; import fs from 'fs';
const H = Math.hypot, wr = a => Math.atan2(Math.sin(a), Math.cos(a)), cl = (v, a, b) => Math.min(b, Math.max(a, v));
export const KINDS = { good: { late: .1, aim: 0, press: .02, hang: 0 }, middle: { late: .2, aim: .14, press: .07, hang: .05 }, clumsy: { late: .33, aim: .35, press: .15, hang: .16 }, legs: { late: .15, aim: .1, press: 0, hang: 0, never: 1 }, masher: { late: .33, aim: .35, press: 0, hang: 0, beat: 1 } };
export function hand(kind = 'middle', seed = 1) {
  const K = KINDS[kind]; let r = seed * 48271 % 2147483647 || 1, wob = 0, held = 0, open = 0, due = 0, plan = 0, over = 0, was = false; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647, g2 = () => rnd() + rnd() - 1, eyes = [];
  return (S, dt) => {
    // what this hand sees is a little old
    const b = S.body, h = S.land.height; eyes.push([b.p.x, b.p.y, b.p.z, b.v.x, b.v.y, b.v.z, b.ground ? 1 : 0, S.moment?.t ?? null, S.good ?? 0]); const e = eyes.length > K.late / dt ? eyes.shift() : eyes[0], [x, y, z, vx, vy, vz, gr] = e, sp = H(vx, vz), v = H(sp, vy); wob += (-wob * .9 + g2() * 3) * dt;
    // where to: of nine ways ahead the one that falls most over the next 45 metres, kept downhill
    if ((plan -= dt) <= 0) { plan = .25; const now = sp > 1 ? Math.atan2(vx, vz) : Math.PI; let best = null, bs = -1e9; for (let k = -4; k <= 4; k++) { const a = now + k * .22, dx = Math.sin(a), dz = Math.cos(a); let s = 0; for (const d of [15, 30, 45]) s += (h(x, z) - h(x + dx * d, z + dz * d)) / d; s = s / 3 + .12 * -dz - Math.abs(k) * .006; if (s > bs) { bs = s; best = a; } } S.__way = best; }
    const a = S.__way + cl(wob * K.aim, -K.aim, K.aim); S.wish.x = Math.sin(a); S.wish.z = Math.cos(a);
    if (K.never) { S.hold = false; return; } if (K.beat) { S.hold = (S.t % 1.6) < .8; return; }
    held = S.hold ? held + dt : 0; open = S.hold ? 0 : open + dt; if (due > 0 && (due -= dt) <= 0) { S.hold = !S.hold; return; } if (due > 0) return; const soon = () => { due = Math.max(dt, K.press * (.5 + rnd())); if (due <= dt) { due = 0; S.hold = !S.hold; } };
    if (S.hold) { // let go where it carries farthest: from the ear (S.best) if there is one, otherwise when the way points up a good third
      const up = Math.atan2(vy, sp), t = e[7], full = t !== null && S.her?.planted ? t <= .06 && held > .12 : up > .5 && !gr; if (!was) over = K.hang * rnd() * 3; was = true; if (full && (over -= dt) <= 0) soon(); else if (held > 2.6 || (v < 3 && held > .5)) soon(); return; }
    was = false; if (open < .25) return; const L = S.her?.L || 13;
    if (gr) { // on the ground: fast enough, and in the hollow, where the land begins to rise
      const s0 = (h(x + vx * .1, z + vz * .1) - h(x, z)) / Math.max(.1, sp * .1), s1 = (h(x + vx * .5, z + vz * .5) - h(x + vx * .4, z + vz * .4)) / Math.max(.1, sp * .1); if (sp > 9 && s1 > s0 + .02 && s1 > -.06) soon(); return; }
    // falling: hang on as late as the circle still clears the meadow by a metre
    if (vy < -2) { const dx = vx / v, dy = vy / v, dz = vz / v, ux = -dy * vx / (sp || 1), uy = sp / v, uz = -dy * vz / (sp || 1), cx = x + ux * L, cy = y + uy * L, cz = z + uz * L; let low = 99; const th0 = Math.acos(cl(uy, -1, 1)); for (let q = 0; q < 1.2; q += .08) { const w = q * L, c = Math.cos(q), s = Math.sin(q), X = cx - ux * L * c + dx * L * s, Y = cy - uy * L * c + dy * L * s, Z = cz - uz * L * c + dz * L * s; low = Math.min(low, Y - h(X, Z)); } void th0; void dt; if (low < 2.2 && low > -3) soon(); }
  };
}
// ------------------------------------------------------------------ the count
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '../game/src'), has = f => fs.existsSync(path.join(src, f)), imp = f => import(pathToFileURL(path.join(src, f)).href); if (!has('sim/state.js') || !has('sim/body.js')) { console.log('sim/state.js or sim/body.js is not there yet'); process.exit(0); }
  const st = await imp('sim/state.js'), body = await imp('sim/body.js'), herM = has('sim/her.js') ? await imp('sim/her.js') : null, mom = await imp('sim/moment.js'), make = st.createState, SEC = +process.argv[2] || 60, N = +process.argv[3] || 5, rows = [];
  // stand-in for LOU's sim/her.js: she plants herself straight across my way, as far as the line is long
  const TIRE = +(process.env.TIRE || 1), RUN = +(process.env.RUN || 9), LL = +(process.env.LEN || 14);
  const plant = (S, dt) => { const h = S.her, b = S.body, v = b.v, sp = H(v.x, v.z), V = H(sp, v.y); if (b.ground && b.speed > 1) { h.n = 0; } if (!S.hold) h.shut = 0; if (S.hold && !h.planted && !h.shut && V > 1) { h.L = LL * TIRE ** (h.n || 0); if (h.L < 4) return; h.n = (h.n || 0) + 1; const k = sp > .2 ? -v.y / V / sp : 0, up = sp / V; h.planted = true; h.p = { x: b.p.x + v.x * k * h.L, y: b.p.y + up * h.L, z: b.p.z + v.z * k * h.L }; }
    else if (h.planted && (!S.hold || (Math.atan2(v.y, sp) > RUN && V * V < 5 * 20 * h.L))) { if (S.hold) h.shut = 1; h.planted = false; S.emit('go', { v: V, good: S.good }); } };
  const herStep = herM?.step || (herM?.createHer ? null : plant); if (!herM) console.log('(her.js is not there yet: a stand-in plants the line)');
  for (const kind of (process.env.HANDS || 'legs,masher,clumsy,middle,good').split(',')) { const R = { far: 0, air: 0, tumble: 0, let: 0, good: 0, best: 0, top: 0, gain: 0 }; for (let s = 1; s <= N; s++) { const S = make(); S.body.p.x = (s - (N + 1) / 2) * 14; S.body.p.y = S.land.height(S.body.p.x, 0); const M = mom.createMoment(S.land.height, { g: body.B.g }), her = herM?.createHer ? herM.createHer(S) : null, step = (S, dt) => { (her ? her.step : herStep)(S, dt); body.step(S, dt); M.step(S, dt); S.moment = M.best; }, H1 = hand(kind, s * 7), dt = 1 / 120, p0 = { ...S.body.p }; let from = null, down = false, gain = 0; S.on?.('go', () => { R.let++; R.good += S.good || 0; from = { ...S.body.p }; }); S.on?.('land', () => { if (from) R.best = Math.max(R.best, H(S.body.p.x - from.x, S.body.p.z - from.z)); from = null; }); S.on?.('tumble', () => R.tumble++); let T = 0; for (; T < SEC; T += dt) { H1(S, dt); step(S, dt); R.gain = Math.max(R.gain, S.gain); if (!S.body.ground) R.air += dt; R.top = Math.max(R.top, H(S.body.v.x, S.body.v.y, S.body.v.z)); if (S.body.p.y < 1.5 || S.body.p.z < -1230) break; } R.far += H(S.body.p.x - p0.x, S.body.p.z - p0.z) / T; }
    rows.push(kind); console.log(kind.padEnd(7), `${(R.far / N).toFixed(1)} m/s over the ground, in the air ${(100 * R.air / N / SEC).toFixed(0)}%, tumbles ${(R.tumble / N).toFixed(1)}, let go ${(R.let / N).toFixed(1)} times at ${(R.let ? R.good / R.let : 0).toFixed(2)}, longest flight ${R.best.toFixed(0)} m, fastest ${R.top.toFixed(0)} m/s, energy out of nothing ${R.gain.toFixed(3)}`); }
}
