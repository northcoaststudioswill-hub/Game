// DAY AND NIGHT (Knox). The clock of the country, lying down, the eight seconds in which the world runs, and the morning.
import { createNights } from './nights.js';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, LYING = 2, NIGHT = 9, DAWN = 1.4, FAST = 600;
export default function create(G) {
  const S = G.save.data, given = +(G.params?.get('day') || 0), D = { t: .16, n: S.day || 1, phase: 'day', night: false, k: 0, lie: 0, rate: 1, load: 0, km: 0, get size() { return 1 + (1 - Math.exp(-(D.n - 1) / 5)); }, get evening() { return clamp((D.t - .72) / .2); }, lieDown, wake, step, ready, NIGHT, nights: null, last: null, news: [], carry: null, over: null };
  let T = 0, from = null, woke = 0, flooded = 0, was = null, tired = false, called = false; const EV = (n, o = {}) => G.events.emit(n, o);
  function ready() { const world = G.world || { stamp() {} }; D.nights = createNights({ data: S, world, emit: EV }); if (D.nights.list.length) { D.nights.replay(); G.world?.load?.(S.world); G.green?.load?.(S.green); G.folk?.load?.(S.folk); const l = D.nights.list.at(-1); D.last = l; rise(l); } }
  // he wakes at the foot of himself, on the side where the ground is dry and gentle
  function rise(s) { const H = G.hill.H; let best = null; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = s.w * 2.1 * (s.len > 1 ? 1.2 : 1), x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r, wet = G.world?.water?.(x, z) || 0, h = G.world?.height ? (y => y)(G.world.height(x, z)) : 0, h2 = G.world?.height ? G.world.height(x + Math.sin(a) * 20, z + Math.cos(a) * 20) : 0, c = wet * 30 + Math.abs(h2 - h) * .4 - Math.cos(a) * 1.5; if (!best || c < best.c) best = { c, x, z, a }; } H.x = best.x; H.z = best.z; H.vx = H.vz = 0; H.h = .2; if ('hv' in H) H.hv = 0; G.eye?.lookFrom?.({ x: s.x, z: s.z }); }
  function riders() { return (G.things?.list || []).filter(t => t.on || t.b?.on); }
  function lieDown() {
    if (D.phase !== 'day') return null; const H = G.hill.H, J = G.input, r = riders(); was = { x: H.x, z: H.z, h: H.h, sx: aim.x, sz: aim.z, up: J.up.down, down: J.down.down, load: D.load, n: D.n };
    D.phase = 'lying'; D.lie = 1; T = 0; const s = D.nights.begin(was, r.map(t => ({ kind: t.kind, dx: +(t.pos.x - H.x).toFixed(1), dz: +(t.pos.z - H.z).toFixed(1) })), D.carry); D.carry = null; D.last = s; D.guests = r; from = { x: H.x, z: H.z }; EV('lie', { x: s.x, z: s.z, kind: s.kind, night: s, riders: r }); return s;
  }
  function wake(k) { if (D.phase !== 'day' || D.carry) return null; const s = D.nights.wake(k); if (!s) return null; D.carry = s; D.lie = 0; woke = 1.2; const H = G.hill.H; H.x = s.x; H.z = s.z; H.vx = H.vz = 0; H.h = 3; return s; }
  const aim = { x: 0, z: 0 }, aimAt = J => { const y = G.eye?.yaw || 0, s = Math.sin(y), k = Math.cos(y); aim.x = s * J.stick.y - k * J.stick.x; aim.z = k * J.stick.y + s * J.stick.x; D.aim = aim; };
  const still = () => { const J = G.input, s = J.stick; s.x = s.y = 0; if ('len' in s) s.len = 0; for (const b of [J.up, J.down]) { b.down = b.pressed = b.released = false; } };
  function step(dt) {
    if (D.phase === 'day') {
      const H = G.hill.H, J = G.input, v = Math.hypot(H.vx, H.vz); let w = 0; for (const t of riders()) w += t.b?.m || 1; D.km += v * dt / 1000; D.load += w * v * dt / 1000 * 2;
      const e0 = D.evening; D.t += dt / (given || (D.n === 1 ? 500 : 420)); /* the first evening comes at minute five (Hana) */ if (!e0 && D.evening > 0) EV('evening', { n: D.n }); const quiet = Math.hypot(J.stick.x, J.stick.y) < .3, both = J.up.down && J.down.down && v < (D.lie > .02 ? 9 : 4.2), want = both || (D.evening > .05 && J.down.down && quiet && v < 4); aimAt(J); if (!both) aim.x = aim.z = 0; D.lie = clamp(D.lie + (want ? dt / 1.1 : -dt * 2.5)); woke = Math.max(0, woke - dt); if (woke) D.lie = 0; const old = !D.carry && D.lie > 0 ? D.nights.at(H.x, H.z) : null; D.over = old; /* on the middle of an old hill both buttons wake HIM: he gets up with everything on him (only while the day is young enough to carry him somewhere) */ if (D.lie >= 1 && old && both && Math.hypot(H.x - old.x, H.z - old.z) < old.w * .7 && D.t < .95) wake(D.nights.list.indexOf(old)); else if (D.lie >= 1 || D.t > 1.12) lieDown(); else if (both && D.lie > 0) { J.stick.x = J.stick.y = 0; if ('len' in J.stick) J.stick.len = 0; } /* while he lies down the stick stretches him, it does not run */ return;
    }
    still(); T += dt;
    if (D.phase === 'lying') { D.t = Math.max(D.t, .82) + dt * .06; const H = G.hill.H, u = clamp(T / LYING), e = u * u * (3 - 2 * u); H.vx = H.vz = 0; if (from) { H.x = from.x + (D.last.x - from.x) * e; H.z = from.z + (D.last.z - from.z) * e; } /* he slides into the bed while he yawns */ if (T >= LYING) { T = 0; flooded = 0; D.flood = 0; D.phase = 'night'; D.night = true; D.k = 0; D.rate = FAST; for (const t of D.guests || []) EV('settle', { thing: t, night: D.last }); EV('night', { on: true, night: D.last }); } }
    else if (D.phase === 'night') { D.k = clamp(T / NIGHT); D.t = 1 + D.k * .16; D.nights.grow(D.k / .55); D.flood = D.k; if (D.k > .2 && !flooded) { flooded = 1; EV('flood', { night: D.last }); } /* the water itself: world/index.js reads D.k (Moss) */ if (D.k >= 1) {  T = 0; D.phase = 'dawn'; D.night = false; D.rate = 1; D.n++; D.t = 0; S.day = D.n; rise(D.last); D.news = news(); EV('night', { on: false, night: D.last }); } }
    else if (D.phase === 'dawn') { D.t = T / DAWN * .1; if (T >= DAWN) { D.phase = 'day'; D.lie = 0; D.load = 0; D.km = 0; EV('morning', { n: D.n, night: D.last, news: D.news }); save(); } }
  }
  // what the morning has to say: only what is really there
  function news() { const s = D.last, W = G.world, o = []; if (!W) return o; let wet = 0, green = 0, n = 0; for (let i = 0; i < 60; i++) { const a = i * 2.4, r = Math.sqrt(i / 60) * s.w * 2.6, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; n++; if ((W.water?.(x, z) || 0) > .15) wet++; green += (W.green || G.green?.at)?.(x, z) || 0; } if (wet / n > .06) o.push({ what: 'water', share: wet / n }); if (green / n > .15) o.push({ what: 'green', share: green / n }); const homes = (G.folk?.homes || []).filter(h => Math.hypot(h.x - s.x, h.z - s.z) < s.w * 1.7); if (homes.length) o.push({ what: 'homes', n: homes.length }); return o; }
  function save() { S.world = G.world?.save?.(); S.green = G.green?.save?.(); S.folk = G.folk?.save?.(); G.save.write(); }
  return D;
}
