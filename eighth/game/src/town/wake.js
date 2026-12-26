// THE STREET THAT WAKES UP (Nia). Pure numbers, no three.js. Reads S.ev and S.lad, writes S.street, says what happens into S.ev. Seeded by itself, so it never disturbs the rule's own luck.
// One cause after the other, and always whoever is nearest to the bang: the cat, the light, the shutters, a nightcap, his neighbour, and at the third bang the policeman.
const H = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const W = { step: .42, look: 4.2, copSpeed: 2.1, copFrom: 23, small: { ping: .10, knock: .12, hit: .5, land: .25, scream: .2, pot: .35 }, wake: 1, most: 7, bed: 20, toss: 16 };
export function createWake(S, { seed = 1, far = [] } = {}) {
  let r = (seed * 7919) % 2147483647 || 7; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647, say = (n, d = {}) => S.ev.push({ t: +S.t.toFixed(2), n, ...d, street: true });
  const ws = S.windows, all = ws.concat(far.map(w => ({ ...w, gold: 0, lit: 0, h: -1 }))), home = ws.filter(w => w.h === 3 && w.y > 5)[0] || ws[0];
  const Z = S.street = { noise: 0, bangs: 0, at: 0, sleepers: [], queue: [], cat: { x: home.x + .9, y: home.y - 1, st: 'sleep', t: 0, dir: 1, to: null }, pots: ws.filter((w, i) => (i * 7) % 5 === 1).map(w => ({ x: w.x - .5, y: w.y - .95, vy: 0, st: 'sill', t: 0, w })), cop: { x: 0, z: 2.4, st: 'off', t: 0, yaw: 0, hold: false, look: 0, prey: -1 } };
  let seen = S.ev.length;
  const later = (t, f) => Z.queue.push({ t, f });
  const roof = w => w.y < 4 && (S.hits || []).some(h => (h.kind === 'awning' && Math.abs(h.x - w.x) < 1.7) || ((h.kind === 'butt' || h.kind === 'hay') && Math.abs(h.x - w.x) < .9));   // behind an awning nobody would see them
  const nearest = (x, y, n = 1) => all.filter(w => !w.asleep && !Z.sleepers.some(s => s.w === w)).sort((a, b) => H(a.x - x, (a.y - y) * .8) + (a.gold ? 1.2 : 0) + (roof(a) ? 9 : 0) - H(b.x - x, (b.y - y) * .8) - (b.gold ? 1.2 : 0) - (roof(b) ? 9 : 0)).slice(0, n);
  function rouse(w, x, d = 0) {   // the light first, then the shutters, then the head
    later(d, () => { w.lit = 1; w.gold = 0; Z.sleepers.push({ w, x: w.x, y: w.y, t: 0, open: 0, look: Math.sign(x - w.x) || 1, at: x, mood: rnd(), out: 0, n: Z.bangs }); say('lamp', { x: w.x, y: w.y, z: -2.6 }); });
    later(d + W.step, () => { const s = Z.sleepers.find(s => s.w === w); if (s) s.st = 'open'; say('shutter', { x: w.x, y: w.y, z: -2.6 }); });
    later(d + W.step * 2, () => { const s = Z.sleepers.find(s => s.w === w); if (s) { s.st = 'look'; s.t = 0; } say('grumble', { x: w.x, y: w.y, z: -2.4 }); });
  }
  function startle(x) { const c = Z.cat; if (c.st === 'jump' || c.st === 'run') return; c.st = 'jump'; c.t = 0; c.dir = Math.sign(c.x - x) || 1; say('cat', { x: c.x, y: c.y, z: -2.2 }); }
  function bang(x, y) {
    for (const w of ws) if (w.lit && roof(w) && !Z.sleepers.some(s => s.w === w)) w.lit = 0;
    Z.bangs++; Z.at = x; Z.noise = 1; startle(x); const n = Math.min(2, Z.bangs, Math.max(0, W.most - Z.sleepers.length)), up = ws.filter(w => w.lit && !Z.sleepers.some(s => s.w === w)), w = [...up, ...nearest(x, y ?? 4, 3).filter(w => !up.includes(w))].slice(0, Math.max(n, up.length)); w.forEach((q, i) => rouse(q, x, W.step + i * .55));
    // the ones who were up already come back to the window
    for (const s of Z.sleepers) if (s.st === 'back') { later(.5 + rnd() * .5, () => { s.st = 'look'; s.t = 0; s.at = x; }); }
    if (Z.bangs >= 2) call(1.8); }
  // somebody has sent for him: at the second bang, or a while after the first; and once a night he walks his round anyway
  function call(d0) { if (Z.cop.st !== 'off' || Z.called) return; Z.called = true; later(d0, () => { Z.called = false; const c = Z.cop, d = rnd() < .5 ? -1 : 1; c.x = clamp(S.lad.x + d * W.copFrom, -34, 40); c.z = 1.2; c.st = 'come'; c.t = 0; c.yaw = -d * Math.PI / 2; say('whistle', { x: c.x, y: 1.6, z: c.z }); say('cop', { st: 'come' }); }); }
  function step(dt) {
    for (; seen < S.ev.length; seen++) { const e = S.ev[seen]; if (e.street && e.n !== 'pot') continue; if (e.n === 'crash') { const a = S.lad.a[0], tip = S.lad.x + Math.sign(a || 1) * 9; bang(e.x ?? tip, 3); continue; } if (e.n === 'land' && Z.bangs && S.t - (Z.landed ?? -9) > 4 && Z.sleepers.length < W.most + 1) { Z.landed = S.t; const w = nearest(e.x ?? S.seats[e.seat]?.x ?? Z.at, 2.3)[0]; if (w && Math.abs(w.x - (e.x ?? w.x)) < 4) rouse(w, e.x ?? w.x, .15); continue; } const v = W.small[e.n]; if (!v) continue; const x = e.x ?? (e.seat !== undefined ? S.seats[e.seat].x : S.lad.x); Z.noise += v * clamp((e.v ?? 3) / 3, .4, 2); Z.at = x;
      if (Z.cat.st === 'sleep') { Z.cat.st = 'ear'; Z.cat.t = 0; Z.cat.dir = Math.sign(x - Z.cat.x) || 1; }
      if (Z.cop.st === 'help' && e.n !== 'scream') { Z.cop.st = 'hear'; Z.cop.t = 0; Z.cop.hold = false; Z.cop.at = x; say('cop', { st: 'hear' }); }
      if (Z.noise > W.wake) { Z.noise = .2; const w = nearest(x, 4, 1)[0]; if (w && Z.sleepers.length < W.most) rouse(w, x, .3); } }
    Z.noise = Math.max(0, Z.noise - dt * .07); for (let i = Z.queue.length - 1; i >= 0; i--) { const q = Z.queue[i]; if ((q.t -= dt) <= 0) { Z.queue.splice(i, 1); q.f(); } }
    for (const s of Z.sleepers) { s.t += dt; s.open += ((s.st ? 1 : 0) - s.open) * Math.min(1, dt * 7); const up = s.st === 'look'; s.out += ((up ? 1 : 0) - s.out) * Math.min(1, dt * (up ? 8 : 4));
      if (up) { const o = Z.sleepers.find(q => q !== s && q.st === 'look' && H(q.x - s.x, q.y - s.y) < 5); s.look = s.t < 1.8 || !o ? clamp((s.at - s.x) / 3, -1, 1) : Math.sign(o.x - s.x) || 0; s.vert = s.t < 1.8 ? -.5 : o ? clamp((o.y - s.y) / 3, -1, 1) : 0; if (s.t > W.look + s.mood * 2) { s.st = 'back'; s.t = 0; } } else if (s.st === 'back' && s.t > W.bed + s.mood * 14) { s.st = ''; s.t = 0; s.off = true; say('shutter', { x: s.x, y: s.y, z: -2.6 }); } else if (s.off && s.t > .6) { s.w.lit = 0; s.gone = true; } }
    if (Z.sleepers.some(s => s.gone)) Z.sleepers = Z.sleepers.filter(s => !s.gone);
    // whoever was woken twice pays them to go away: a coin out of the window, down to the ones who hold. It is meant kindly. One lets go
    Z.wait = (Z.wait ?? W.toss * .4) - dt; const L = S.lad, up = L.down <= 0 && S.seats.some(q => q.s > 5) && S.seats.filter(q => q.hold).length > 1; if (Z.wait < 0 && up) { const s = Z.sleepers.filter(s => (s.st === 'back' || s.st === 'look') && Math.abs(s.x - L.x) < 10 && s.y < 9).sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0]; if (s) { Z.wait = W.toss + rnd() * 8; s.st = 'look'; s.t = 1; s.at = L.x; s.toss = .9; say('grumble', { x: s.x, y: s.y, z: -2.4, pays: true }); } }
    if (Z.bangs === 1 && Z.cop.st === 'off') { if ((Z.fuse = (Z.fuse ?? 38) - dt) < 0) { Z.fuse = 60; call(0); } } if (!Z.round && S.t > 95) { Z.round = true; call(0); }
    for (const s of Z.sleepers) if (s.toss > 0 && (s.toss -= dt) <= 0) { const T = Math.sqrt(2 * (s.y - .4) / 9.8) + .25, x1 = L.x + (rnd() < .5 ? -1 : 1) * (2 + rnd() * .8), z0 = -2, z1 = 2 + rnd(); S.coins.push({ x: s.x, y: s.y - .3, z: z0, vx: (x1 - s.x) / T * .8, vy: (T * T * 4.9 - s.y + .5) / T, vz: (z1 - z0) / T * .85, t: 0 }); say('toss', { x: s.x, y: s.y, z: z0 }); s.arm = 1; }
    cat(dt); pots(dt); cop(dt);
  }
  function cat(dt) { const c = Z.cat; c.t += dt; if (c.st === 'ear' && c.t > 3) c.st = 'sleep'; else if (c.st === 'jump') { if (c.t > .7) { const to = ws.filter(w => H(w.x - c.x, w.y - 1 - c.y) > 1.5 && (w.x - c.x) * c.dir > -1).sort((a, b) => H(a.x - c.x, (a.y - 1 - c.y) * 2) - H(b.x - c.x, (b.y - 1 - c.y) * 2))[0]; if (to) { c.from = [c.x, c.y]; c.to = [to.x + .3, to.y - 1]; c.st = 'run'; c.t = 0; c.dir = Math.sign(c.to[0] - c.x) || 1; } else c.st = 'sit'; } }
    else if (c.st === 'run') { const k = Math.min(1, c.t / .55), e = k * k * (3 - 2 * k); c.x = c.from[0] + (c.to[0] - c.from[0]) * e; c.y = c.from[1] + (c.to[1] - c.from[1]) * e + Math.sin(k * Math.PI) * 1.1; if (k >= 1) { c.st = 'sit'; c.t = 0; const p = Z.pots.find(p => p.st === 'sill' && H(p.x - c.x, p.y - c.y) < 1.6); if (p) { p.st = 'rock'; p.t = 0; } } } else if (c.st === 'sit' && c.t > 9) c.st = 'sleep'; }
  function pots(dt) { for (const p of Z.pots) { if (p.st === 'sill' || p.st === 'broken') continue; p.t += dt; if (p.st === 'rock' && p.t > .8) { p.st = 'fall'; p.vy = 0; p.z = -2.1; } if (p.st === 'fall') { p.vy -= 9.8 * dt; p.y += p.vy * dt; if (p.y < .15) { p.y = 0; p.st = 'broken'; say('pot', { x: p.x, y: 0, z: -2, v: 4 }); } } } }
  function cop(dt) { const c = Z.cop, L = S.lad; if (c.st === 'off') return; if (c.st !== c.was) { c.was = c.st; c.t = 0; } c.t += dt; c.hold = false; /* Hana may lay him flat from outside */ const near = H(c.x - L.x, c.z - L.z);
    const go = (x, z, v) => { const dx = x - c.x, dz = z - c.z, d = H(dx, dz) || 1, m = Math.min(d, v * dt); c.x += dx / d * m; c.z += dz / d * m; c.v = d > .05 ? v : 0; c.yaw = Math.atan2(dx, dz); return d; };
    if (L.down > 0 && L.down < 2.75 && c.st !== 'flat' && (c.x - L.x) * Math.sign(L.a[0] || 1) > -.5 && Math.abs(c.x - L.x) < 14 && Math.abs(c.z - L.z) < 1.1) { c.st = 'flat'; c.t = 0; say('cop', { st: 'flat', x: c.x, y: 0, z: c.z }); return; }
    if (c.st === 'come') { go(L.down > 0 ? Z.at : L.x + (Math.sign(c.x - L.x) || 1) * 1.8, L.z + .6, W.copSpeed); if (near < 2.1 && L.down <= 0) { c.st = 'stare'; c.t = 0; c.side = Math.sign(c.x - L.x) || 1; say('cop', { st: 'stare' }); } if (c.t > 26) leave(); }
    else if (c.st === 'stare') { c.v = 0; c.yaw = Math.atan2(L.x - c.x, L.z - c.z); c.look = .3; if (c.t > 1.1) { if (L.holders > 0 && L.down <= 0 && S.seats.some(q => q.s >= 0)) { c.st = 'help'; c.t = 0; say('cop', { st: 'help' }); } else { c.st = 'chase'; c.t = 0; } } }
    else if (c.st === 'help') { c.hold = near < 2.4 && L.down <= 0; c.w = 3; c.px = clamp((L.a[0] + L.w[0] * .6) * 9, -1, 1); c.pz = 0; c.v = H(L.vx, L.vz); c.side ??= Math.sign(c.x - L.x) || 1; c.x += (L.x + c.side * 1.75 - c.x) * Math.min(1, dt * 7); c.z += (L.z + .1 - c.z) * Math.min(1, dt * 7); c.yaw = -c.side * 1.0; if (L.down > 0 || !S.seats.some(q => q.s >= 0)) { c.st = 'chase'; c.t = 0; } }
    else if (c.st === 'hear') { c.v = 0; c.yaw += (Math.atan2((c.at ?? L.x) - c.x, 1) - c.yaw) * Math.min(1, dt * 8); c.look = c.t < .8 ? -.4 : 1; if (c.t > 1.9) { c.st = 'chase'; c.t = 0; say('whistle', { x: c.x, y: 1.6, z: c.z }); } }
    else if (c.st === 'chase') { c.look = 0; const q = S.seats.filter(q => q.st === 'walk').sort((a, b) => H(a.x - c.x, a.z - c.z) - H(b.x - c.x, b.z - c.z))[0]; if (q) { c.prey = q.i; if (go(q.x, q.z, 4.4) < .9) { const v = q.pocket; q.pocket = 0; q.st = 'dizzy'; q.tm = 0; q.dz = 2.4; q.slot = undefined; q.caught = S.t; say('caught', { seat: q.i, v }); c.st = 'proud'; c.t = 0; c.v = 0; } } if (c.t > 9) leave(); }
    else if (c.st === 'proud') { if (c.t > 1.8) leave(); }
    else if (c.st === 'flat') { c.v = 0; if (c.t > 4.5) leave(); }
    else if (c.st === 'leave') { go(c.exit, -1.7, 2.6); if (c.t > 14) { c.st = 'off'; Z.bangs = 1; } }
  }
  function leave() { const c = Z.cop; c.st = 'leave'; c.t = 0; c.look = 0; c.exit = c.x + (rnd() < .5 ? -1 : 1) * 26; say('cop', { st: 'leave' }); }
  return Object.assign(Z, { step });
}
