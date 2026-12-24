// In-page autopilot: plays a chapter with the same actions a player has (stick, sprint, strike, shove, dodge, use, choices).
// It never teleports, sets a story flag or hurts anything itself: it reads the state a player can see (objective, people,
// things to use, open doors), walks there round the walls, uses what has to be used, fights what comes, and picks a choice.
//   BOT.L        the log: objectives, lines, choices, downs, no-progress notes
//   BOT.stats()  downs, enemies fought, longest quiet stretches, and what it is trying to do
//   window.BOTCFG = { choice: 0 | 'last' | n, loot: how many bits of salvage to pick up first, lose: true to lose every fight once, slow: true to
//   hear every line out before moving on, novice: true for a first-time player }
window.BOT = (() => {
  const CFG = Object.assign({ choice: 0, loot: 3 }, window.BOTCFG || {}), L = [], M = QB.MISSION, $ = id => document.getElementById(id), now = () => QB.G.t || 0;
  const log = s => { L.push(`[${now().toFixed(1)}] ${s}`); };
  let lastObj = '', lastCap = '', lastHint = '', last = { t: 0, x: 0, z: 0 }, nextAtk = 0, side = 1, deaths = 0, deadT = null, nextUse = 0, unstick = 0, goalNote = '', waitNote = '', finished = '', stuckN = 0, choiceT = 0, slowT = 0;
  const seen = new Set(), beaten = new Set(), off = {}, uses = {}, quiet = [], S0 = now(); let ev = { t: S0, x: 0, z: 0, why: 'start' }, fightT = 0, looted = 0, prevT = now();
  const event = why => { const p = QB.player, d = now() - ev.t; if (d > 15) quiet.push({ from: Math.round(ev.t - S0), s: Math.round(d), after: ev.why, until: why, obj: lastObj }); ev = { t: now(), x: p.x, z: p.z, why }; };

  // ---- getting about: A* on a 0.4 m grid over the game's own collision test, then walk at the furthest point in a clear line
  const C = .4, R = .41; let plan = null;
  const free = (x, z, r = R) => QB.inWalk(x, z, r);
  const crateAt = (x, z) => (QB.crates || []).some(c => !c.gone && (c.y || 0) < 1 && Math.hypot(c.x - x, c.z - z) < (c.s || .8) * .62 + .36);
  const poolAt = (x, z) => (QB.POOLS || []).some(q => Math.hypot(q.x - x, q.z - z) < q.r + .35);
  const clear = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .2); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (!free(x, z) || (i > 2 && crateAt(x, z)) || (poolAt(x, z) && !poolAt(ax, az))) return false; } return true; };
  const bad = []; // spots where walking failed: avoided for a while
  function findPath(sx, sz, gx, gz, reach) {
    const key = (i, j) => (i + 4000) * 8000 + (j + 4000), I = v => Math.round(v / C); let si = I(sx), sj = I(sz);
    if (!free(si * C, sj * C)) { let b = null, bd = 9; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (free((si + i) * C, (sj + j) * C)) { const d = Math.hypot((si + i) * C - sx, (sj + j) * C - sz); if (d < bd) { bd = d; b = [si + i, sj + j]; } } if (b) [si, sj] = b; }
    const g = new Map(), from = new Map(), done = new Set(), heap = []; const h = (i, j) => Math.max(0, Math.hypot(i * C - gx, j * C - gz) - reach * .6);
    const put = (f, k, i, j) => { heap.push([f, k, i, j]); let n = heap.length - 1; while (n > 0) { const p = (n - 1) >> 1; if (heap[p][0] <= heap[n][0]) break; [heap[p], heap[n]] = [heap[n], heap[p]]; n = p; } };
    const take = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let n = 0; for (;;) { let c = 2 * n + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[n][0] <= heap[c][0]) break; [heap[c], heap[n]] = [heap[n], heap[c]]; n = c; } } return t; };
    const k0 = key(si, sj); g.set(k0, 0); put(h(si, sj), k0, si, sj); let best = [k0, h(si, sj) + .01, si, sj], got = false, n = 0;
    while (heap.length && n < 200000) { const [, k, i, j] = take(); if (done.has(k)) continue; done.add(k); n++; const hh = h(i, j); if (hh < best[1]) best = [k, hh, i, j]; if (hh <= 0.001 || Math.hypot(i * C - gx, j * C - gz) < Math.max(.3, reach * .75)) { best = [k, 0, i, j]; got = true; break; }
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const x = (i + a) * C, z = (j + b) * C, kk = key(i + a, j + b); if (done.has(kk) || !free(x, z)) continue; if (a && b && (!free(x, j * C) || !free(i * C, z))) continue;
        let w = Math.hypot(a, b) * C; if (crateAt(x, z)) w += 4; if (poolAt(x, z)) w += 8; if (!free(x, z, .62)) w += .25; for (const q of bad) if (q.until > now() && Math.hypot(q.x - x, q.z - z) < .7) w += 6;
        const ng = g.get(k) + w; if (ng < (g.get(kk) ?? 1e9)) { g.set(kk, ng); from.set(kk, [k, i, j]); put(ng + h(i + a, j + b) * 1.15, kk, i + a, j + b); } } }
    const pts = []; let c = [best[0], best[2], best[3]]; while (c) { pts.push([c[1] * C, c[2] * C]); c = from.get(c[0]); } pts.reverse(); return { pts, got, short: got ? 0 : best[1] };
  }
  function steer(tx, tz, sprint) { const p = QB.player, dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, y = QB.camYaw, m = d < .5 && !sprint ? Math.max(.45, d / .5) : 1;
    const fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
    QB.stick.x = (dx * rx + dz * rz) / d * m; QB.stick.y = (dx * fx + dz * fz) / d * m; QB.G.sprintHeld = !!sprint; }
  const running_ = () => !!(window.COS && COS.run && COS.run.on && now() % 6 > 1.5);
  function halt() { QB.stick.x = QB.stick.y = 0; QB.G.sprintHeld = false; }
  // walk to within `reach` of a point; true when there
  function go(x, z, reach = 1, hurry = true) { if (flying()) return fly(x, 7, z, Math.max(reach, 1.6), hurry);
    const p = QB.player, d = Math.hypot(x - p.x, z - p.z); if (d <= reach) { halt(); return true; }
    if (now() < unstick) { steer(p.x + Math.cos(stuckN * 2.4) * 3, p.z + Math.sin(stuckN * 2.4) * 3, false); return false; }
    if (!plan || Math.hypot(plan.x - x, plan.z - z) > .7 || now() - plan.t > 1.2 || !plan.pts.length) { plan = { x, z, t: now(), ...findPath(p.x, p.z, x, z, reach) }; }
    let k = 0; const P = plan.pts; for (let i = Math.min(P.length - 1, 45); i > 0; i--) if (clear(p.x, p.z, P[i][0], P[i][1])) { k = i; break; }
    if (!k) k = Math.min(1, P.length - 1); if (k > 1) P.splice(0, k - 1);
    const [tx, tz] = P[Math.min(1, P.length - 1)], td = Math.hypot(tx - p.x, tz - p.z);
    if (P.length <= 2 && td < .25) { halt(); if (!plan.got && plan.short > .5 && waitNote !== goalNote) { waitNote = goalNote; log(`  waiting: no way through to ${x.toFixed(1)},${z.toFixed(1)} yet (${plan.short.toFixed(1)} m short at ${p.x.toFixed(1)},${p.z.toFixed(1)})`); } return false; }
    steer(tx, tz, hurry && (!CFG.novice || running_()) && td > 3.2 && (p.stam === undefined || p.stam > .25)); return false; }
  // no floor (the Spine): look where she's going and push; round a thing in the way by going over it, under it or past it. y is where her middle should be
  const flying = () => (M === 'spine' || M === 'price') && QB.G.zeroG; let fly0 = { t: 0, d: 0, k: 0 };
  function fly(x, y, z, reach = 1.6, sprint = false) { const p = QB.player, dx = x - p.x, dy = y - (p.fy + 1), dz = z - p.z, d = Math.hypot(dx, dy, dz); if (d <= reach) { halt(); return true; }
    if (now() - fly0.t > 1.6) { const s = Math.hypot(p.x - (fly0.x || 0), p.fy - (fly0.y || 0), p.z - (fly0.z || 0)); fly0 = { t: now(), x: p.x, y: p.fy, z: p.z, k: s < 1 && d > reach + 1 ? (fly0.k || 0) + 1 : 0, n: (fly0.n || 0) + (s < 1 ? 1 : 0) }; }
    QB.camSet(Math.atan2(-dx, -dz), Math.max(-1.45, Math.min(1.45, -Math.asin(dy / d)))); QB.stick.y = d < 2.5 ? .6 : 1; QB.stick.x = 0; QB.G.sprintHeld = sprint && d > 9; if (fly0.k) { const a = fly0.n * 2.4; QB.camSet(Math.atan2(-dx, -dz) + Math.cos(a) * 1.3, Math.sin(a) * 1.2); } return false; }
  function note(s) { if (s !== goalNote) { goalNote = s; waitNote = ''; log('  ' + s); } }

  // ---- using things
  const HOLD = /^(seal|breaker|shutter)$/;
  const U = id => { const u = QB.USES.find(q => q.id === id); return u && (!u.can || u.can()) && !(off[id] > now()) ? u : null; };
  function use(u) { if (typeof u === 'string') u = U(u); if (!u) return false;
    const p = QB.player, d = Math.hypot(u.x - p.x, u.z - p.z), hold = HOLD.test(u.id); note('to use ' + u.id);
    const at = QB.useTarget() === u.id; if (flying() && !at) return fly(u.x, u.y === undefined ? 5 : u.y, u.z, .5), true; if (!(at && d < u.r * .8) && !go(u.x, u.z, Math.min(1, u.r * .6))) { if (!(at && plan && !plan.got)) return true; }
    halt(); if (hold) { QB.G.useHeld = true; event('holding ' + u.id); return true; }
    if (now() < nextUse || p.state !== 'idle') return true;
    if (!at) { const o = QB.useTarget(); if ((uses[u.id + '?'] = (uses[u.id + '?'] || 0) + 1) === 30) { log(`  can't reach ${u.id}: standing ${d.toFixed(1)} m off, the game offers ${o}`); off[u.id] = now() + 20; } nextUse = now() + .1; if (o && uses[u.id + '?'] > 8 && u.id !== o) QB.press('use'); return true; }
    uses[u.id] = (uses[u.id] || 0) + 1; log('USE ' + u.id + (uses[u.id] > 1 ? ' again' : '')); event('used ' + u.id); QB.press('use'); nextUse = now() + .8; if (uses[u.id] % 8 === 0) { log(`  ${u.id} used ${uses[u.id]} times with nothing to show for it`); off[u.id] = now() + 30; }
    return true; }
  const walk = (x, z, reach = 1.2, why) => { if (why) note('to ' + why); go(x, z, reach); return true; };
  // first of these that can be used now
  const any = (...ids) => { for (const id of ids) if (U(id)) return use(id); return false; };
  const PAD = () => walk(0, -1.2, 1.6, 'the pad');

  // ---- fighting
  // CFG.lose: stand there and lose the first try at every fight, then win it: finds what a restart throws away
  const lost = {}, lose = {};
  // CFG.novice: someone who has never played. Half a second behind, dodges one swing in three, taps slowly, stands about when the objective changes, seldom sprints
  const nov = {}; const roll = (e, odds) => { const k = e.state + '|' + Math.round(((now() - e.st) || 0) * 4); if (e.__rk !== k) { e.__rk = k; e.__rv = Math.random() < odds; } return e.__rv; };
  function fight(near, d) { const p = QB.player, e = near, E = QB.G.enc; if (CFG.lose && E && !E.done && !lost[E.id]) { const L0 = lose[E.id] = lose[E.id] || { t: now(), n: deaths }; if (deaths > L0.n) lost[E.id] = 1; else if (now() - L0.t > 60) { lost[E.id] = 1; log('  ' + E.id + ' could not put her down in a minute'); } else return halt(); } if (flying()) { if (M === 'price') { const m = QB.marker(); if (m && m.hit && !QB.enemies.some(q => q.alive && !q.riding && Math.hypot(q.x - p.x, q.y - p.fy, q.z - p.z) < 6)) return burnAt(m); LAMP.held = false; } return fightZ(e); } p.yaw = Math.atan2(e.x - p.x, e.z - p.z); const wind = e.T.windup || .4;
    const threat = QB.enemies.find(q => q.alive && q.state === 'windup' && Math.hypot(q.x - p.x, q.z - p.z) < 2.9 && q.st > (q.T.windup || .4) * .5) || QB.enemies.find(q => q.alive && q.chg && q.chg.t > .6 && Math.hypot(q.x - p.x, q.z - p.z) < 9);
    if (threat && now() > (fight.dodge || 0) && (!CFG.novice || roll(threat, .34))) { fight.dodge = now() + .5; const a = Math.atan2(threat.x - p.x, threat.z - p.z) + (threat.chg ? Math.PI / 2 : Math.PI); steer(p.x + Math.sin(a) * 3, p.z + Math.cos(a) * 3, false); QB.press('dodge'); return; }
    if (d > 1.45) { if (clear(p.x, p.z, e.x, e.z)) { if (now() < unstick) return steer(p.x + side * 3, p.z + .5, false); steer(e.x, e.z, d > 5 && !e.T.ranged); } else go(e.x, e.z, 1.2, d > 5); return; }
    halt(); if (now() > nextAtk) { QB.press(e.state === 'stagger' && e.hp > 16 ? 'shove' : 'atk'); nextAtk = now() + (CFG.novice ? .5 + Math.random() * .5 : .32); } }

  function burnAt(m) { const p = QB.player, L = LAMP, dx = m.x - p.x, dy = m.y - p.fy - 1, dz = m.z - p.z, d = Math.hypot(dx, dy, dz); note('to burn ' + (m.boat ? 'a lock' : 'an engine'));
    if (L.t !== m && !(L.on() && d < 40)) { L.held = false; const b = m.boat, a = b ? Math.atan2(m.x - b.x, m.z - b.z) : 0; if (b) return fly(m.x + (m.x - b.x) * 2.2, m.y + 3.5, m.z + (m.z - b.z) * 2.2, 1.2, true) && QB.camSet(Math.atan2(-dx, -dz), -Math.asin(dy / d)), true; }
    halt(); QB.camSet(Math.atan2(-dx, -dz), Math.max(-1.45, Math.min(1.45, -Math.asin(dy / d)))); if (L.on()) { if (p.st > .85) L.held = false; } else if (L.t === m && !L.hot && p.state === 'idle' && now() > nextAtk) { L.held = true; QB.press('lamp'); nextAtk = now() + 1; } return true; }
  // no floor: the nearest of them in three dimensions, out of the way of whatever's coming, and a push at the ones with a plate in front
  function fightZ() { const p = QB.player, D = e => Math.hypot(e.x - p.x, (e.y || 0) + (e.T.scale || 1) - p.fy - 1, e.z - p.z), L = QB.enemies.filter(e => e.alive && !e.fled && !(e.held > 0) && !e.riding).sort((a, b) => D(a) - D(b)), e = L[0]; if (!e) return halt(); const d = D(e);
    const threat = L.find(q => (q.state === 'windup' || q.state === 'strike' && q.st < .3) && D(q) < 7 && q.st > (q.T.windup || .4) * .6); if (threat && now() > (fight.dodge || 0) && (!CFG.novice || roll(threat, .34))) { fight.dodge = now() + .9; QB.stick.x = side; QB.stick.y = 0; side = -side; QB.press('dodge'); return; }
    if (d > 1.9 + .4 * (e.T.scale || 1)) { fly(e.x, (e.y || 0) + (e.T.scale || 1), e.z, 1, d > 9); return; }
    halt(); const dx = e.x - p.x, dy = (e.y || 0) + (e.T.scale || 1) - p.fy - 1, dz = e.z - p.z; QB.camSet(Math.atan2(-dx, -dz), Math.max(-1.45, Math.min(1.45, -Math.asin(dy / (d || 1))))); if (now() > nextAtk) { QB.press(e.state === 'stagger' && e.hp > 16 && !e.T.poise ? 'shove' : 'atk'); nextAtk = now() + (CFG.novice ? .5 + Math.random() * .5 : .32); } }
  // ---- what each chapter asks for, in the order its objectives ask for it. Every entry is a thing the player is told about.
  const near2 = (x, z, r) => Math.hypot(QB.player.x - x, QB.player.z - z) < r;
  const items = () => (QB.HBS && QB.HBS.items || []).filter(i => !i.taken);
  // pick up a few things on the way, as a player would, if they aren't too heavy or in the acid
  function loot(max = CFG.loot, zmin = -1e9) { if (looted >= max || QB.HBS.load > 55 || QB.HBS.filter < .5) return false; const p = QB.player;
    const it = items().filter(i => !/core|pod|data|beyond|relic|arc/.test(i.id) && i.kind !== 'core' && (i.w || 0) + QB.HBS.load <= 75 && i.z > zmin && !poolAt(i.x, i.z) && U(i.id)).map(i => [i, Math.hypot(i.x - p.x, i.z - p.z)]).filter(a => a[1] < 22).sort((a, b) => a[1] - b[1])[0];
    if (!it) return false; if (uses[it[0].id] && it[0].taken) return false; const k = it[0].id, was = uses[k] || 0; use(k); if (was === 0 && uses[k]) looted++; return true; }
  const X = () => QB.HBS && QB.HBS.extract && !QB.HBS.done;
  const STORY = {
    ox: () => any('engineer', 'quill-notebook', 'evalock', 'aftlock') || (QB.G.onHull ? walk(44, -60.3, 1, 'the aft lock') : walk(0, -71, 1, 'aft')),
    harbor: () => { const F = QB.XS.flt, S = QB.stick; if (F && F.on) { note('flying the log'); if (F.state === 'fly') { QB.G.atkHeld = F.vy < -1.2 && F.y < 26 || F.y < 12 && F.vy < 1.5; S.x = .55; } else { QB.G.atkHeld = false; S.x = 0; } return true; } return X() ? PAD() : loot() || any('core') || walk(0, -47, 1.5, 'the back of the site'); },
    midwatch: () => { const S = QB.MWS, p = QB.player, F = S.flame; if (F && F.on) { note('a hand round the flame'); QB.stick.y = 0; QB.stick.x = Math.max(-1, Math.min(1, (F.side - (Math.sign(F.w) || 1)) * 3)); return true; } const fol = S.civs.filter(c => c.state === 'follow');
      if (S.phase === 'festival' && !S.samiMet) return walk(S.samiS.x, S.samiS.z, 1.6, 'Sami'); if (any('lantern')) return true; if (S.phase === 'silent' || S.phase === 'festival' || S.phase === 'sealed') return halt(), true;
      const wait = S.civs.filter(c => c.rescue && c.state === 'wait'), tight = S.air < .3; if (S.phase === 'seal' && (S.air < .17 || !wait.length)) return use('seal') || walk(4.6, -12.6, 1, 'the panel');
      const n = wait.map(c => [c, Math.hypot(c.x - p.x, c.z - p.z)]).sort((a, b) => a[1] - b[1])[0];
      if (fol.length >= 3 || (fol.length && (!n || tight || (p.z > -22 && n[1] > 8)))) return walk(0, -10, 1.2, 'the square, leading ' + fol.length); if (!n) return walk(0, -10, 1.2, 'the square');
      const i = S.civs.filter(c => c.rescue).indexOf(n[0]); if (U('civ' + i)) return use('civ' + i);
      if (n[1] > 1.3) return walk(n[0].x, n[0].z, 1.2, n[0].name + ', pinned'); const k = QB.crates.map(c => [c, Math.hypot(c.x - p.x, c.z - p.z)]).sort((a, b) => a[1] - b[1])[0];
      if (k) { p.yaw = Math.atan2(k[0].x - p.x, k[0].z - p.z); if (k[1] > 1.5) return walk(k[0].x, k[0].z, 1.3, 'the crate on her'); halt(); if (now() > nextUse) { QB.press('shove'); nextUse = now() + .9; log('SHOVE the crate off ' + n[0].name); } } return true; },
    struck: () => { const Q = QB.STS.inq, S = QB.stick; if (QB.STS.phase !== 'inquiry') return any('bell') || walk(QB.STS.ruthS.x, QB.STS.ruthS.z, 1.6, 'Ruth'); if (!Q.day) return walk(100, -6.6, .6, 'the dock');
      if (Q.hold) { const g = Q.got || {}, t = !g.cut ? [Math.PI / 2, 0] : !g.stencil ? [Math.PI, 0] : [Math.PI + .25, -.81], c = v => Math.max(-1, Math.min(1, v * 2.5)); note('turning the fragment over'); if (g.tag) { halt(); if (now() > nextUse) { QB.press('dodge'); nextUse = now() + 1; } return true; } S.x = c(t[0] - Q.hold.yaw); S.y = c(Q.hold.pit - t[1]); return true; }
      halt(); note('the inquiry'); if (Q.names && now() > nextUse) { QB.press('atk'); nextUse = now() + .8; } return true; },
    berth: () => { const c = QB.XS.cut, S = QB.stick; if (c && c.on && !c.fin) { note('cutting the letter'); const p = c.P[c.P.length - 1], q = v => Math.max(-1, Math.min(1, v)); S.x = c.leg ? 0 : q((-p[0] * 6 - c.a) * 4); S.y = c.leg ? q(((p[1] - 1) * 6 - c.a) * 4) : 0; if (now() > nextUse) { QB.press('atk'); nextUse = now() + .45; } return true; } return any('b-roll', 'b-marg', 'b-tobias') || walk(1.4, -21, 1.5, 'Tobias'); },
    landing: () => { const A = QB.LDS && QB.LDS.lamp || QB.XS.lds && QB.XS.lds.lamp, S = QB.stick; if (A && A.swing) { note('swinging the lamp'); S.x = A.down ? 0 : Math.sign(A.om) || 1; S.y = 0; return true; } if (A && A.on) return U('l-lamp') ? use('l-lamp') : U('l-swing') ? use('l-swing') : walk(0, -46, 1.5, 'the forecourt'); return X() ? PAD() : loot() || any('charter') || (QB.enc.archive && QB.enc.archive.done ? PAD() : walk(0, -62, 1.5, 'the archive')); },
    terra: () => { const A = QB.XS.air, S = QB.stick; if (A && A.on && !A.done) { const d = A.i < 4 ? A.d[A.i] : 0; note('the four levers'); S.x = Math.abs(d) > .12 ? Math.max(-1, Math.min(1, -d * 1.5)) : 0; return true; } if (A && A.done && !A.__s) { A.__s = 1; S.x = 0; }
      return X() ? (A && !A.done && U('tf-air') ? use('tf-air') : PAD()) : loot() || any('relay', 't-core') || walk(0, -45, 1.5, 'the hall'); },
    outpost: () => { const C = QB.XS.mast, G = QB.G; if (C && C.on && !C.done) { note('up the mast'); if (C.gust > 0) G.atkHeld = true; else { G.atkHeld = false; if (.5 + .5 * Math.cos((C.t % 1.15) / 1.15 * Math.PI * 2) > .75 && C.cool <= 0 && !C.fall) QB.press('atk'); } return true; } if (C && C.done && !C.__s) { C.__s = 1; G.atkHeld = false; }
      return X() ? (C && !C.done && U('op-mast') ? use('op-mast') : PAD()) : loot() || any('op-lock', 'op-core') || walk(9, -36, 1.5, 'the evidence room'); },
    escape: () => { const E = QB.XS.esc, B = E.bag, C = E.climb, S = QB.stick; if (C.on) { const c = v => Math.max(-1, Math.min(1, v)), b = C.bolts.find(q => q.on && q.t < 1.1 && Math.abs(q.X - C.x) < 3.4), p = C.pale.filter(q => q.on && q.D > 0).sort((a, b) => a.D - b.D)[0]; note('flying up'); S.x = b ? (C.x >= b.X ? 1 : -1) : p ? c((p.X - C.x) / 2) : 0; S.y = p ? c((p.Y - C.y) / 2) : 0; if (C.loose && C.loose.t < 1.8) QB.press('atk'); return true; }
      if (!B.done && !E.planted) { if (!B.have) return use('es-bag') || true; const [x, z] = [[-6, -32.3], [-9.2, -32.3], [-13, -32.3], [9.6, -32.3], [13, -32.3]][Math.min(4, B.n)], p = QB.player; if (Math.hypot(x - p.x, z - p.z) > .9) { if (p.z < -29 && Math.sign(x) !== Math.sign(p.x)) return walk(Math.sign(p.x) * 7, -24, 1.4, 'round the wreck'); if (Math.sign(x) !== Math.sign(p.x) && p.z < -20) return walk(x, -22, 1.4, 'the other side'); return walk(x, z, .7, 'the tideline'); } halt(); if (now() > nextUse && !B.wait) { QB.press('use'); nextUse = now() + 1; } return true; }
      return X() ? PAD() : loot() || any('es-transponder', 'es-cache') || halt() || true; },
    paper: () => { const S = QB.XS.paper; if (!S || S.busy) return halt(), true; return any('p-ruth', 'p-marg', 'p-ade', 'p-oka') || (halt(), true); },
    files: () => { const S = QB.XS.files; if (!S || S.busy) return halt(), true; if (S.step === 'clerk') return any('fi-clerk') || walk(2.6, -30.9, 1, 'Records'); if (S.step === 'hunt') return any('fi-' + S.k * 2) || (halt(), true); if (S.step === 'dark') { if (QB.enemies.some(e => e.alive)) return false; return any('fi-tram') || walk(0, -2, 1, 'the tram'); } return halt(), true; },
    hour: () => { const S = QB.XS.hour; if (!S || S.busy) return halt(), true; if (S.step === 'fight') return false; return any('hr-tea', 'hr-names', 'hr-panel', 'hr-wait') || (halt(), true); },
    // outside with the lamp: go and hang where it can see the lock, look at it, hold the lamp till it narrows, let go
    price: () => { const S = QB.XS.price, L = LAMP, p = QB.player; if (S && S.ask && !S.said) { QB.G.useHeld = Math.floor(now() * 2) % 2 === 0; return true; } if (!S || S.busy || !QB.G.zeroG) return halt(), true; const m = QB.marker(); if (!m) return S.step === 'arms' || S.step === 'twelve' || S.step === 'adrift' ? (halt(), true) : any('pr-yusuf') || (halt(), true); if (S.step === 'meet' || S.step === 'back') return use('pr-yusuf') || true;
      return burnAt(m); },
    // outside, on the walk: under each thing there is to read, across the two gaps, and to the bench. When the bell goes, hang on
    keel: () => { const S = QB.XS.keel; if (!S) return halt(), true; if (S.step === 'hold') { halt(); QB.G.useHeld = true; return true; } QB.G.useHeld = S.bell > 0 && !S.busy; if (S.busy || QB.G.useHeld) return halt(), true; if (QB.enemies.some(e => e.alive)) return false; const m = QB.marker(); if (!m) return halt(), true; const u = ['kl-look-a', 'kl-look-b', 'kl-look-c', 'kl-look-d', 'kl-swing0a', 'kl-swing1a', 'kl-tobias'].find(id => { const q = U(id); return q && Math.hypot(q.x - m.x, q.z - m.z) < 1.2; }); return u ? use(u) : walk(m.x, m.z, .6, 'along the walk'); },
    reckoning: () => { const S = QB.XS.reckoning; if (!S || S.busy) return halt(), true; if (S.step === 'walk') { const r = S.r; if (QB.player.z < r.z + .8) return halt(), true; return walk(-.5, r.z + .9, .3, 'behind the Keeper'); } if (QB.enemies.some(e => e.alive && e.wake <= 0)) return false; if (S.step === 'read') return walk(0, -14, 1.5, 'the carpet'); return any('rk-adeyemi', 'rk-marguerite', 'rk-tobias') || (halt(), true); },
    // at the wheel on his beat, out to Nine, back, a hand on it till it's empty, in for the one with the bell and home; then the last letter, and good night
    eight: () => { const S = QB.XS.eight, G = QB.G; if (!S) return halt(), true; const tap = s => { if (now() > nextUse) { nextUse = now() + s; QB.press('atk'); } return true; }; if (S.step !== 'hold') G.atkHeld = false;
      if (S.step === 'winch') { halt(); const t = (G.t - S.b0) / 1.35; return t > 0 && t - Math.floor(t) < .22 ? tap(.6) : true; } if (S.step === 'hold') { halt(); G.atkHeld = !S.sag; return S.sag ? tap(.22) : true; } if (S.step === 'carve') return halt(), tap(.4); if (S.ask && !S.gn) return halt(), tap(1);
      if (S.busy) return halt(), true; if (S.step === 'nine') return QB.enemies.some(e => e.alive) ? false : (halt(), true); if (S.step === 'run9') return walk(-3.5, -30.4, .8, 'Bulkhead Nine'); if (S.step === 'home') return walk(.2, -13.2, .4, 'the door'); return any('ei-window', 'ei-hold', 'ei-gauge') || (halt(), true); },
    keeper: () => { const S = QB.XS.keeper; if (!S) return halt(), true; if (S.carry) { QB.stick.x = 0; QB.stick.y = Math.max(-1, Math.min(1, -S.a * 8 - S.v * 3)); return true; } if (S.busy) return halt(), true; if (QB.enemies.some(e => e.alive)) return false; return any('kp-plate', 'kp-ruth') || (halt(), true); },
    assembly: () => { const S = QB.XS.assembly; if (!S || S.busy) return halt(), true; if (S.step === 'fight') return false; if (S.step === 'ask') return any('as-' + ['rigger', 'clerk', 'anand', 'tea'][S.q]) || (halt(), true); return any('as-rigger', 'as-tea', 'as-idris', 'as-anand', 'as-clerk', 'as-dock', 'as-rail') || (halt(), true); },
    medals: () => any('talk-marguerite', 'take-case') || (t => t ? walk(t.x, t.z, 1.5, 'the marker') : (halt(), true))(marker()),
    coldopen: () => any('co-core') || (t => t ? walk(t.x, t.z, 1, 'the marker') : (halt(), true))(marker()), ff2: () => flash('f2-pod', ['f2-filt']),
    depot: () => !BOTS.traded ? use('quartermaster') || true : U('dockhand') ? use('dockhand') : use('undock') || true,
    // the hub: a word with everyone, the crate if there is one, then the next story drop on the board (or a contract)
    tug: () => { for (const n of ['SEALER', 'NOOR', 'MIRIAM', 'RUSLAN']) if (!uses['talk-' + n] && U('talk-' + n)) return use('talk-' + n); if (U('crate')) return use('crate'); if (now() - S0 < 20) return halt(), true;
      const o = lastObj, id = CFG.drop || (/First Salvage/.test(o) ? 'drop-lander' : /Station Six/.test(o) ? 'drop-terra' : /Not on the Chart/.test(o) ? 'drop-outpost' : /The Landing|new site/.test(o) ? 'drop-landing' : /Reported Killed/.test(o) ? 'drop-escape' : 'drop-contract'); return use(id) || true; },
    // the places with no end card: everything on the list seen, then the way out
    // up the spoke, the three places, then after the stolen cutter: down the truss, along the line, through the lock, out to the mast, and home in it
    spine: () => { if (!QB.G.zeroG) return halt(), true; const p = QB.player, o = lastObj, at = (x, y, z, r = 3) => (note(`flying to ${x},${y},${z}`), fly(x, y, z, r, true), true), via = L_ => at(...(L_.find(q => q[2] < p.z - 2) || L_[L_.length - 1]));
      if (U('cutter-home')) return use('cutter-home'); if (/is yours \u00b7 fly/.test(o)) return halt(), true;
      if (p.z < -340 || /Out to the mast/.test(o)) return via([[9, 12, -345], [9, 24, -376], [-4, 28, -398]]); if (p.z < -300 || /aft cap \u00b7 into the lock/.test(o)) return via([[9, 9, -302], [9, 9, -322]]);
      if (/line car \u00b7 [\d.]+ km|coming up the line/.test(o)) return at(9, 9, -280, 4); if (p.z < -131) return U('linecar') ? use('linecar') : via([[-9, 6.5, -145], [-14, 13, -168], [-8, 31, -186], [4, 34, -208], [9, 20, -234], [9, 5, -252], [9, 3, -258]]);
      if (/back door/.test(o)) return via([[0, 7, -94], [-11, 7, -104], [-10.8, 7, -118], [-8.8, 6.5, -127], [-8.8, 6.5, -136]]); if (/foundry$/.test(o) && !/hub window/.test(o)) return p.z > -86 ? via([[0, 8, -60], [0, 7, -90]]) : at(0, 7, -99.5);
      if (!/\u2713 The hub window/.test(o)) return at(-9, 9, -12); if (!/\u2713 The Cordon docks/.test(o)) return via([[0, 7, -36], [0, 7, -48]]); return via([[0, 7, -88], [0, 7, -100]]); },
    vaults: () => tour([['Structure', 0, -8], ['Records', 0, -34], ['The Vaults', 0, -64]], 'go-floor'),
    hull: () => tour([['Watch Harbor', 4, -7], ['The Litter', 0, -33], ['The Listening', 0, -58]], 'go-floor'),
    lowmarket: () => { const C = QB.XS.cups, S = QB.stick; if (C && C.on && C.i < 7) { note('the cups'); const d = C.RX(C.i) - C.x; S.x = Math.max(-1, Math.min(1, d * 4)); if (Math.abs(d) < .08 && C.hum > .8 && now() > nextUse) { QB.press('atk'); nextUse = now() + .5; } return true; } return !QB.SAVE.cups && QB.LMS.seen.yard && U('cups') ? use('cups') : tour([['Sami', 'talk-sami'], ['Idris', 'talk-idris'], ['the yard floor', 0, -35]], 'go-floor'); },
    meridian: () => { const s = QB.MER.seen; if (!s.statue) return walk(-24, -146, 1.5, 'the Gardens'); if (!s.ball) return walk(4.5, -72, 1.5, 'the kids with the ball'); if (!s.spoke) return walk(0, -430, 1.5, 'Spoke Seven'); if (!/is yours/.test(lastObj)) return walk(0, -430, 1.5, 'Spoke Seven'); return use('go-spine') || true; },
    run: contract, daily: contract, outworks: contract };
  // the flash-forwards: a filter, the thing worth carrying, whoever wants it, back to the skiff
  function flash(want, first) { for (const id of first) if (items().some(i => i.id === id)) return use(id); const it = QB.HBS.items.find(i => i.id === want), G = QB.G, p = QB.player;
    if (!it.taken) return use(want) || true;
    return PAD(); }
  const BOTS = { traded: false };
  // panels: trade once, take the board's contract, close
  function panel() { halt(); if (!panel.t) { panel.t = now(); return; } if (now() - panel.t < 1) return; panel.t = 0; const t = $('ptitle').textContent, btn = [...$('pbody').querySelectorAll('button')].filter(b => !b.disabled); event('panel'); log('PANEL ' + t);
    if ($('pdrop')) { log('  drop'); return $('pdrop').click(); } if (M === 'depot' && !BOTS.traded) { BOTS.traded = true; const s = btn.find(b => /Sell/.test(b.textContent)); if (s) { log('  sell'); return s.click(); } } $('pclose').click(); }
  // the helm: turn the nose at the mark, burn when lined up, brake for the ring, steer round what's in the way
  function orbit() { const O = QB.ORB, p = O.ship.position, G = QB.G; if (O.mode === 'eva') { const c = O.cuts.find(c => c.done < 1), e = O.ev, V = p.constructor, t = c ? c.m.getWorldPosition(new V()) : p.clone(), d = t.distanceTo(e); nose(t.clone().sub(e)); QB.stick.x = 0; const v = O.vel.length(); QB.stick.y = d > 1.8 && v < Math.max(.8, d * .4) ? 1 : v > .8 && d < 4 ? -.6 : 0; if (c && d < 2.4) G.useHeld = true; return; }
    const mark = O.job === 'race' ? O.race.on && O.race.mark : O.job === 'window' ? O.rings[0] && O.rings[0].position : O.job === 'salvage' ? (O.freed ? O.buoy.position : O.sat.position) : O.dock.position; if (!mark) return halt(); let t = mark.clone(); const V = O.vel, d0 = t.distanceTo(p), slow = O.job === 'dock' || O.job === 'depot';
    note('flying to the mark'); if (O.job === 'salvage' && !O.freed && d0 < 20) { halt(); if (V.length() > 1) QB.stick.y = -.5; G.useHeld = Math.floor(now() * 2) % 2 === 0; return; }
    if (O.mode === 'tow') t.add(t.clone().sub(p).setLength(16)); const dir = t.clone().sub(p), away = dir.clone().multiplyScalar(0);
    for (const q of O.debris) { const r = q.m.position.clone().sub(p), rv = q.v.clone().sub(V), T = Math.max(0, Math.min(4, -r.dot(rv) / Math.max(1, rv.lengthSq()))), c = r.clone().addScaledVector(rv, T), m = c.length(); if (m < q.r + 7) away.addScaledVector(c.lengthSq() > .01 ? c.normalize() : c.set(0, 1, 0), -(q.r + 7 - m) * (5 - T)); }
    const lim = slow ? (d0 < 70 ? 4 : Math.min(38, d0 * .25)) : Math.min(30, Math.max(9, d0 * .5)); dir.setLength(lim).sub(V).addScaledVector(away, .5); // the change of speed wanted
    const n = dir.length(), ok = nose(n > 2 ? dir : t.clone().sub(p)); QB.stick.x = 0; QB.stick.y = n > 1.5 && ok > .9 ? 1 : slow && V.length() > lim + .8 && ok < .9 ? -.5 : 0; if (V.length() > lim * 1.4) QB.stick.y = -.5; }
  function nose(v) { const d = v.length() || 1, yaw = Math.atan2(-v.x, -v.z), cp = Math.asin(Math.max(-1, Math.min(1, -v.y / d))) + .2; let a = yaw - QB.camYaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const b = Math.max(-.9, Math.min(1.1, cp)) - QB.camPitch, k = .045; QB.camSet(QB.camYaw + Math.max(-k, Math.min(k, a)), QB.camPitch + Math.max(-k, Math.min(k, b))); return Math.cos(a) * Math.cos(b); }
  // a list of places in the objective line, each ticked with a check mark once seen; then the way out
  function tour(list, exit) { if (/ is yours|on every wall/.test(lastObj)) return use(exit) || true;
    const t = list.find(q => !lastObj.toLowerCase().includes('✓ ' + ({ window: 'the hub window', docks: 'the cordon docks', foundry: 'the foundry' }[q[0]] || q[0]).toLowerCase())); if (!t) return halt(), true;
    return typeof t[1] === 'string' ? use(t[1]) || (halt(), true) : walk(t[1], t[2], 1, t[0]); }
  function marker() { return QB.marker ? QB.marker() : null; }
  function contract() { const p = QB.player, N = QB.RNS, low = p.x > 150, l = N.lift;
    if (X()) return low ? use('lift-up') || true : PAD(); if (low) return N.core.taken ? use('lift-up') || true : use('r-core') || true; if (!N.core.taken && N.core.x < 150) return use('r-core') || true;
    if (N.core.taken) return walk(0, -30, 2, 'the way out'); if (loot(CFG.loot, -43)) return true; return l.powered ? use('lift-down') || true : use('breaker') || true; }

  function tick() {
    const G = QB.G, p = QB.player, dt = now() - prevT; prevT = now(); G.useHeld = false;
    const o = ($('obj') || {}).textContent || ''; if (o && o !== lastObj) { if (o.replace(/[\d:]+/g, '') !== lastObj.replace(/[\d:]+/g, '')) { event('objective'); log('OBJECTIVE ' + o); if (CFG.novice && !running_()) nov.wait = now() + 2; } lastObj = o; }
    const c = ($('cap') || {}).textContent || ''; if (c && c !== lastCap) { lastCap = c; event('line'); log('  say: ' + c.slice(0, 130)); }
    const h = ($('hint') || {}).textContent || ''; if (h && h !== lastHint) { lastHint = h; log('  hint: ' + h.slice(0, 90)); }
    for (const e of QB.enemies) { if (!seen.has(e)) { seen.add(e); } if (!e.alive || e.fled) beaten.add(e); if (e.alive && !free(e.x, e.z, .05) && !e.outside && !e.thru) { e.__out = (e.__out || 0) + dt; if (e.__out > 2 && !e.__said) { e.__said = 1; log(`  OUTSIDE: ${e.type} standing outside the walkable floor at ${e.x.toFixed(1)},${e.z.toFixed(1)} state ${e.state}`); } } else e.__out = 0; }
    if ($('dead') && !$('dead').hidden) { halt(); if (deadT === null) { deadT = now(); deaths++; event('down'); log(`DOWN (${deaths}) at ${p.x.toFixed(1)},${p.z.toFixed(1)} in ${G.enc ? G.enc.id + (G.enc.done ? ' (over)' : '') : 'no fight'} · enemies ${QB.enemies.filter(e => e.alive).length} · "${($('deadline') || {}).textContent || ''}"`); deadT = performance.now(); } else if (performance.now() - deadT > 1500) { deadT = null; $('retry').click(); } return; }
    deadT = null;
    if (CFG.novice && now() < (nov.wait || 0) && !QB.enemies.some(e => e.alive && Math.hypot(e.x - p.x, e.z - p.z) < 5)) { halt(); return; }
    const ch = $('choice'); if (ch && !ch.hidden) { halt(); if (!choiceT) choiceT = performance.now(); if (performance.now() - choiceT < 1200) return; const os = [...ch.querySelectorAll('.opt,button')].filter(b => !b.disabled); if (os.length) { const k = CFG.choice === 'last' ? os.length - 1 : Math.min(+CFG.choice || 0, os.length - 1); log('CHOICE ' + (($('chq') || {}).textContent || '').slice(0, 120) + ' -> ' + os[k].textContent.slice(0, 70)); event('choice'); choiceT = 0; os[k].click(); } return; } choiceT = 0;
    if (G.phase !== 'play' || G.paused) { halt(); return; }
    if ($('panel') && !$('panel').hidden) return panel();
    if (M === 'orbit' && !G.travelling) return orbit();
    if (!G.input || G.cut && !(QB.XS.cut && QB.XS.cut.on)) { halt(); if (M === 'midwatch' && QB.MWS.sealCut) G.useHeld = true; last.t = now(); return; }
    // no headway for 2 s while pushing the stick: mark the spot, back off, try another way
    if (now() - last.t > 2) { const m = Math.hypot(p.x - last.x, p.z - last.z), push = Math.abs(QB.stick.y) + Math.abs(QB.stick.x) > .5; if (m < .35 && push && p.state !== 'pant') { stuckN++; side = -side; unstick = now() + .7; bad.push({ x: p.x + (QB.stick.x || 0) * .5, z: p.z - (QB.stick.y || 0) * .5, until: now() + 25 }); plan = null; if (stuckN < 40) log(`  no headway at ${p.x.toFixed(1)},${p.z.toFixed(1)} (${p.state}) while ${goalNote} · doors ${QB.doors ? Object.entries(QB.doors).map(([k, d]) => k + (d.open ? '+' : '-')).join(' ') : ''}`); } last = { t: now(), x: p.x, z: p.z }; }
    const running = window.COS && COS.run && COS.run.on; if (running) { const n = QB.enemies.find(e => e.alive && Math.hypot(e.x - p.x, e.z - p.z) < 1.7); if (n && now() > nextAtk) { nextAtk = now() + .6; QB.press('shove'); } return walk(0, -1, 1, 'the skiff, with the wall behind'); }
    const live = QB.enemies.filter(e => e.alive && !e.fled), near = live.map(e => [e, Math.hypot(e.x - p.x, e.z - p.z)]).sort((a, b) => a[1] - b[1])[0];
    if (near && near[1] < 20) { fightT += dt; event('fight'); }
    if (M === 'ox' && G.enc && G.enc.id === 'engine' && !G.trickUsed && (!near || near[1] > 2) && U('console')) return use('console');
    const thief = live.find(e => e.loot); if (thief) return fight(thief, Math.hypot(thief.x - p.x, thief.z - p.z));
    if (near && (near[1] < 16 || (G.enc && !G.enc.done && near[1] < 60))) return fight(near[0], near[1]);
    if (CFG.slow && (QB.queueLen() > 0 || ($('cap') || {}).className === 'on' || /\bon\b/.test(($('cap') || {}).className || '')) && (slowT += dt) < 40 && !(M === 'midwatch' && QB.MWS.phase !== 'festival')) return halt(); slowT = 0;
    const s = STORY[M] || (() => { const t = marker(); return t ? walk(t.x, t.z, 1.2, 'the marker') : (halt(), true); });
    s(); }
  let on = true; const loop = () => { if (!on) return; try { tick(); } catch (e) { log('bot error ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } requestAnimationFrame(loop); }; loop();
  return { L, STORY, log, go, use, U, any, walk, halt, near2, items, event, findPath, steer, stop: () => { on = false; halt(); }, deaths: () => deaths, finish: s => { finished = s; }, finished: () => finished,
    stats: () => ({ t: now() - S0, deaths, seen: seen.size, beaten: beaten.size, fight: Math.round(fightT), quiet: quiet.slice().sort((a, b) => b.s - a.s).slice(0, 4), idle: now() - ev.t, stuck: stuckN, note: goalNote, looted }) };
})();
