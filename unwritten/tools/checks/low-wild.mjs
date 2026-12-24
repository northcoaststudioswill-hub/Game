// What grows, lives and blows over the Low Country (src/low/wild.js): the budget, the growth's rules, a dray that waits
// for him and carries him, a whisk at his feet, the screed fought by its own rules and by nothing else, rest, coming
// apart, the dust, a reload. notes/low-wild.md says what each should be.
export const name = 'low-wild';

export default async ({ ev, page, assert }) => {
  const boot = () => ev(() => { window.requestAnimationFrame = () => 0; __game.enterSandbox(); __game.sandboxDo('sb-time', 0.42); });
  await boot();

  // ---- what stands, what it costs
  const A = await ev(() => {
    const g = __game, w = g.low.wild, out = { tris: 0, draws: 0, at: '', bad: [], ms: 0, low: 1e9, lay: [] };
    for (const [x, z] of [[575, 20], [729, 0], [690, 85]]) {
      g.teleportTo(x, z, 1.5); g.simulate(0.5, {}); g.render(); let T = 0, D = 0; const W = [];
      w.group.traverseVisible((m) => { if (!(m.isMesh || m.isPoints) || !m.visible) return; const q = m.geometry, n = m.isInstancedMesh ? m.count : 1; if (!n) return; D++; W.push(m.name || m.type); if (m.isPoints) return; T += (q.index ? q.index.count : q.attributes.position.count) / 3 * n; if (m.castShadow) D++; });
      if (T > out.tris) { out.tris = Math.round(T); out.at = x + ',' + z; } if (D > out.draws) { out.draws = D; out.what = W.join(' '); } out.low = Math.min(out.low, w.growth.meshes[0].count);
      const c = { pos: g.controller.pos, c: g.controller, sound: g.sound, night: 0, time: 0 }, t0 = performance.now(); for (let i = 0; i < 200; i++) w.update(1 / 60, c); out.ms = Math.max(out.ms, (performance.now() - t0) / 200);
      for (const m of w.growth.meshes) for (let i = 0; i < m.count; i++) { const e = m.instanceMatrix.array, X = e[i * 16 + 12], Z = e[i * 16 + 14]; if (g.low.sites.some((s) => Math.hypot(X - s.spec.x, Z - s.spec.z) < s.spec.r - 5.1)) out.bad.push('in a place'); if (w.screeds.list.some((o) => Math.hypot(X - o.hx, Z - o.hz) < 13)) out.bad.push('on a level'); }
    }
    for (const [x, z] of [[655, 71], [700, 125], [820, 30], [600, 70], [857, 140], [522, -28]]) { g.teleportTo(x, z, 0.7); g.simulate(0.2, {}); g.render(); }      // (and the picture stands up from everywhere)
    // arriving, by itself: each update in which the growth or the loose stones are being laid, timed, until none has been for half a second (measured on a busy machine: middle 1.4 ms, 280 to 330 in all, 190 or so of them)
    for (const [x, z] of [[575, 20], [857, 140], [690, 85]]) {
      const f = w.update, S = [], busy = () => w.growth.queue.length + w.growth._again.length + w.loose.queue.length + w.loose._again.length > 0; let idle = 0; w.update = function (...a) { const b = busy(), t = performance.now(); f.apply(w, a); const d = performance.now() - t; if (b || busy()) { S.push(d); idle = 0; } else idle++; };
      const r0 = performance.now(); g.teleportTo(x, z, 1.5); const jump = performance.now() - r0; for (const q of [w.growth, w.loose]) { q.cells.clear(); q.ix = 1e9; }      // (a jump lays it all at once, in the dark: thrown away here, so that it is laid as it is for someone walking in)
      let i = 0; for (; i < 600 && idle < 30; i++) g.simulate(1 / 60, {}); delete w.update; S.sort((a, b) => a - b);
      out.lay.push({ n: S.length, mid: +(S[S.length >> 1] || 0).toFixed(2), top: +(S[S.length - 1] || 0).toFixed(1), all: Math.round(S.reduce((a, b) => a + b, 0)), laid: idle >= 30, jump: Math.round(jump) });
    }
    const S = w.screeds.list; out.far = Math.min(...S.map((o) => Math.min(...g.low.sites.map((s) => Math.hypot(o.hx - s.spec.x, o.hz - s.spec.z) - s.spec.r - 13)))); return out;
  });
  if (process.env.SAY) console.log(JSON.stringify(A));
  assert(A.tris < 70000 && A.draws <= 16, `over its budget: ${JSON.stringify(A)}`); assert(A.lay.every((q) => q.laid && q.n > 60), `the growth was never all laid: ${JSON.stringify(A.lay)}`); assert(A.lay.every((q) => q.mid < 3.5 && q.all < 700), `arriving is too slow: ${JSON.stringify(A.lay)}`); assert(A.ms < 1.5, `too slow, settled: ${A.ms} ms`);
  assert(!A.bad.length, `growth ${A.bad[0]}`); assert(A.low > 80, `bare: ${A.low} tussocks`); assert(A.far >= 20, `a screed's level is ${A.far} m from a place`);

  // ---- a dray: it stops for him; he steps up on it and is carried
  const B = await ev(() => {
    const g = __game, w = g.low.wild, c = g.controller, D = w.drays, o = D.list[0]; g.teleportTo(o.x, o.z + 4, 0); g.simulate(0.1, {}); const s = Math.sin(o.yaw), k = Math.cos(o.yaw);
    g.teleportTo(o.x + s * 8, o.z + k * 8, o.yaw + Math.PI); g.simulate(5, {}, 1 / 30); const stopped = o.v, gap = Math.hypot(c.pos.x - o.x, c.pos.z - o.z);
    g.teleportTo(o.x + k * 3, o.z - s * 3, 0); let on = false; for (let i = 0; i < 200 && !on; i++) { g.cam.yaw = Math.atan2(o.x - c.pos.x, o.z - c.pos.z); g.simulate(1 / 60, { moveY: 1, moveX: 0 }); on = D.riding === o && Math.hypot(o.x - c.pos.x, o.z - c.pos.z) < 1.1; }
    const x0 = c.pos.x, z0 = c.pos.z; g.simulate(9, {}); const went = Math.hypot(c.pos.x - x0, c.pos.z - z0), still = D.riding === o, up = c.pos.y - g.low.land.groundAt(c.pos.x, c.pos.z);
    g.simulate(1.2, { moveY: 1, moveX: 0 }); return { stopped, gap, on, went, still, up, off: D.riding !== o, y: c.pos.y - g.low.land.groundAt(c.pos.x, c.pos.z), noted: g.lives.seen.has('dray-ride') };
  });
  assert(B.stopped < 0.05 && B.gap > 4, `a dray did not stop for him: ${JSON.stringify(B)}`); assert(B.on && B.still && B.went > 6 && B.up > 0.3, `not carried: ${JSON.stringify(B)}`); assert(B.off && Math.abs(B.y) < 0.3, `did not step off it: ${JSON.stringify(B)}`); assert(B.noted, 'the ride is not in his notes');

  // ---- keep still by a road: a whisk sweeps his feet
  const W = await ev(() => { const g = __game, w = g.low.wild, b = w.whisks.beats[4]; g.teleportTo(b.x + 1.5, b.z + 1, 1); for (let t = 0; t < 26; t += 0.5) { g.simulate(0.5, {}, 1 / 30); if (g.lives.seen.has('whisk-feet')) return t; } return -1; });
  assert(W >= 0, 'no whisk came to his feet');

  // ---- the screed. `play`: what he does; 'none' stands there, 'read' answers each tell
  await ev(() => {
    window.__fight = (how, most) => {
      const g = __game, S = g.low.wild.screeds, c = g.controller, h = () => g.player.health.current; let T = 0, was = '', done = false, h0 = h(); const seen = {}, step = (t, m, p) => { g.simulate(t, { moveX: 0, moveY: m ? 1 : 0, ...(p ? { press: p } : {}) }); T += t; };
      while (T < most && S.cur && S.cur.st !== 'down' && !(how === 'none' && h() < h0 - 5)) {
        const o = S.cur, st = o.st; if (st !== was) { was = st; done = false; seen[st] = (seen[st] || 0) + 1; } const dx = o.x - c.pos.x, dz = o.z - c.pos.z, q = S._on(o, c.pos.x, c.pos.z), to = Math.atan2(q.x - c.pos.x, q.z - c.pos.z), d = q.d;
        if (how === 'none') { step(1 / 60, 0); continue; }
        if (how === 'mash') { g.cam.yaw = to; step(1 / 60, 1, d < 1.1 && Math.round(T * 60) % 8 === 0 ? ['attack'] : null); if (h() < h0 - 60) break; continue; }
        if (st === 'run' && !done && -(dx * o.fx + dz * o.fz) < 2.6) { done = true; step(1 / 60, 0, ['jump']); }
        else if (st === 'swing' && !done) { done = true; g.cam.yaw = Math.atan2(dx, dz); step(1 / 60, 1, ['attack']); }
        else if ((st === 'stand' && o.t > 0.6) || st === 'drop') { g.cam.yaw = o.yaw; step(1 / 60, 1); }
        else if (st === 'open') { g.cam.yaw = to; if (d > 1.1) step(1 / 60, 1); else { step(1 / 60, 1, ['attack']); step(0.12, 0); } }
        else step(1 / 60, 0);
      }
      return { T, st: S.cur && S.cur.st, hp: S.cur && S.cur.hp, lost: h0 - h(), seen };
    };
    window.__on = (i = 0) => { const g = __game, o = g.low.wild.screeds.list[i]; g.teleportTo(o.hx - 8, o.hz + 4, 1.9); g.player.heal(999); g.simulate(0.1, {}); };
  });
  const F1 = await ev(() => { __on(); const r = __fight('none', 14), g = __game, w = g.low.wild, o = w.screeds.cur; r.busy = g.low.busy(); g.teleportTo(o.hx, o.hz + 21, 0); g.simulate(3.5, {}, 1 / 30); r.after = o.st; r.quiet = !g.low.busy(); r.kept = Math.hypot(o.x - o.hx, o.z - o.hz); return r; });
  assert(F1.lost >= 10 && F1.lost < 40, `standing there cost him ${F1.lost}`); assert(F1.busy, 'low.busy() does not know of the screed'); assert((F1.after === 'work' || F1.after === 'home') && F1.quiet && F1.kept < 14, `it did not give up off its ground: ${JSON.stringify(F1)}`);
  const F2 = await ev(() => { const g = __game, S = g.low.wild.screeds; S.reset(); __on(); return __fight('read', 60); });
  assert(F2.st === 'down', `could not be won: ${JSON.stringify(F2)}`); assert(F2.lost < 40, `reading it still cost ${F2.lost}`);
  const F4 = await ev(() => { const g = __game; g.low.wild.screeds.reset(); __on(); const r = __fight('mash', 30); g.low.wild.screeds.reset(); __on(); __fight('read', 60); return r; }); assert(F4.lost >= 25, `striking without looking cost him only ${F4.lost}`);
  const F3 = await ev(() => {
    const g = __game, w = g.low.wild, o = w.screeds.cur, r = { lies: null }; g.simulate(2, {}, 1 / 30); r.lies = o.st; const R = { id: 'check', onRest: [] }; g.low.rests.push(R); w._rt = 0; g.simulate(0.1, {}); r.heard = R.onRest.length; for (const f of R.onRest) f({ reason: 'rest' }); r.rested = o.st; r.hp = o.hp; g.low.rests.splice(g.low.rests.indexOf(R), 1);
    // he comes apart on its ground, and can come back
    __on(); g.simulate(1.5, {}); const x = g.controller.pos.x; g.player.damage(999, 'striker'); for (let i = 0; i < 12 && g.controller.pos.x === x; i++) g.simulate(0.5, {}, 1 / 30); g.simulate(1, {}, 1 / 30); r.away = Math.hypot(g.controller.pos.x - o.hx, g.controller.pos.z - o.hz); r.health = g.player.health.current; r.quiet = !w.awake(); __on(); g.simulate(1.2, {}); r.again = w.awake(); return r;
  });
  assert(F3.lies === 'down' && F3.heard === 1 && F3.rested !== 'down' && F3.hp > 20, `rest did not set it back: ${JSON.stringify(F3)}`); assert(F3.away > 20 && F3.health > 0 && F3.quiet && F3.again, `coming apart: ${JSON.stringify(F3)}`);

  // ---- the dust: over him, no harm, and gone
  const U = await ev(() => {
    const g = __game, w = g.low.wild; g.teleportTo(640, -20, -1.7); g.player.heal(999); g.simulate(0.2, {}); const h = g.player.health.current, d0 = g.scene.fog.density; w.weather.start(30); g.simulate(12, {}, 1 / 30); const r = { in: w.dust, gust: w.gust, h: g.player.health.current - h }; let peak = 0; const was = w.weather.dome.onBeforeRender; w.weather.dome.onBeforeRender = () => { peak = g.scene.fog.density; }; g.render(); w.weather.dome.onBeforeRender = was;
    r.peak = peak / d0; r.back = g.scene.fog.density / d0; r.flat = w.screeds.list.every((o) => o.d > 80 || o.st === 'flat'); r.sit = w.drays.list.every((o) => o.v === 0); w.weather.lead += 300; g.simulate(9, {}, 1 / 30); r.out = w.dust; r.hush = w.weather.hush; w.weather.start(30); g.simulate(8, {}, 1 / 30); r.in2 = w.dust; const b = w.awake; w.weather.dying = true; g.simulate(6, {}, 1 / 30); r.cut = w.dust; void b; return r;
  });
  assert(U.in > 0.9 && U.gust > 0.5 && U.h >= 0, `the dust: ${JSON.stringify(U)}`); assert(U.peak > 4 && U.back < 1.5, `the fog: ${JSON.stringify(U)}`); assert(U.flat && U.sit, `they did not lie down for it: ${JSON.stringify(U)}`); assert(U.out < 0.05 && U.hush > 0.5 && U.in2 > 0.8 && U.cut < 0.1, `it did not go over: ${JSON.stringify(U)}`);

  // ---- the loose stuff: thick by the rock and thin in the open, none of it on a road; the clay breaks under him and is let lie
  const L = await ev(() => {
    const g = __game, w = g.low.wild, r = { max: [0, 0, 0, 0, 0], tris: 0, draws: 0, bad: 0 }; for (const [x, z] of [[738, 36], [790, 86], [640, -30], [700, 30], [566, 20], [842, 178]]) { g.teleportTo(x, z, 0.7); g.simulate(1.2, {}, 1 / 30); let T = 0, D = 0; w.floor.traverseVisible((m) => { const q = m.geometry, n = m.isInstancedMesh ? m.count : 1; if (!q || !n) return; D += m.castShadow ? 2 : 1; if (!m.isPoints) T += (q.index ? q.index.count : q.attributes.position.count) / 3 * n; }); r.tris = Math.max(r.tris, Math.round(T)); r.draws = Math.max(r.draws, D); w.loose.meshes.forEach((m, k) => { r.max[k] = Math.max(r.max[k], m.count); for (let i = 0; i < m.count; i++) { const e = m.instanceMatrix.array; if (!Number.isFinite(e[i * 16 + 13])) r.bad++; } }); }
    // the nearest clay plates to a pan: walked over
    let at = null; for (let x = 520; x < 860 && !at; x += 9) for (let z = -90; z < 200 && !at; z += 9) { const o = {}; g.low.land.kindAt(x, z, o); if (o.pan > 0.6) { g.teleportTo(x, z, 0); g.simulate(0.8, {}, 1 / 30); const m = w.loose.meshes[3]; if (m.count > 12) { const e = m.instanceMatrix.array; at = [e[12], e[14]]; } } }
    r.at = at; if (at) { g.teleportTo(at[0] - 2.4, at[1], Math.PI / 2); g.simulate(0.3, {}); const b0 = w.loose.broke; g.simulate(1.6, { moveY: 1, moveX: 0 }); r.broke = w.loose.broke - b0; const b1 = w.loose.broke; g.simulate(0.5, {}); g.simulate(1, {}); r.again = w.loose.broke - b1; } return r;
  });
  if (process.env.SAY) console.log(JSON.stringify(L)); assert(L.tris < 110000 && L.draws <= 12, `the loose stuff is over its own budget: ${JSON.stringify(L)}`); assert(!L.bad && L.max.every((n, k) => n > [60, 20, 10, 10, 10][k]), `the loose stones: ${JSON.stringify(L)}`); assert(L.at && L.broke > 0 && L.again <= 4, `the clay did not break under him, or goes on breaking: ${JSON.stringify(L)}`);

  // ---- a line: makes way, keeps straight, goes back; draws tight for someone sighting along it. The whirl. The two finds
  const P = await ev(() => {
    const g = __game, w = g.low.wild, c = g.controller, Q = w.small.lines.list[0], r = {}, at = (s, o) => [Q.ax + Q.ux * s + Q.nx * o, Q.az + Q.uz * s + Q.nz * o], put = (s, o) => { const [x, z] = at(s, o); g.teleportTo(x, z, Math.atan2(Q.ux, Q.uz)); g.simulate(0.05, {}); }, line = () => { const o = Q.pegs.map((q) => q.off); return Math.max(...o) - Math.min(...o); };
    g.sandboxDo('sb-time', 0.42); w.weather.lead = 400; put(8, 4); g.simulate(0.5, {}); r.start = Q.goal; put(8, 0.6); g.simulate(0.45, {}); r.bent = line(); g.simulate(2.4, {}); r.aside = Q.goal; r.straight = line(); r.clear = Math.abs(0.6 - Q.goal);
    put(8, 14); g.simulate(9, {}); r.back = Q.goal; r.home = line() + Math.abs(Q.pegs[0].off); put(-1.6, 0); g.simulate(4.5, {}); r.taut = Q.taut; r.sung = Q.sung; r.noted = ['line-first', 'line-aside', 'line-true'].every((k) => g.lives.seen.has(k));
    const W = w.small.whirl; g.teleportTo(700, -20, 0); g.simulate(0.1, {}); w.sanded = 0; W.start(c.pos.x + 5, c.pos.z); g.simulate(1.2, {}); r.whirl = W.on; W.x = c.pos.x + 0.7; W.z = c.pos.z; g.simulate(2.2, {}); r.gone = !W.on; r.sanded = w.sanded > 0;
    const t0 = performance.now(), x = { pos: c.pos, c, sound: g.sound, night: 0, time: 0 }; put(8, 4); for (let i = 0; i < 1000; i++) w.small.update(1 / 60, x, w); r.ms = (performance.now() - t0) / 1000; const t1 = performance.now(); for (let i = 0; i < 1000; i++) w.loose.update(1 / 60, c.pos, true); r.lms = (performance.now() - t1) / 1000; return r;
  });
  if (process.env.SAY) console.log(JSON.stringify(P)); assert(P.start === 0 && P.bent > 0.3 && P.aside !== 0 && P.straight < 0.01 && P.clear > 1, `the line did not make way: ${JSON.stringify(P)}`); assert(P.back === 0 && P.home < 0.01, `the line did not go back: ${JSON.stringify(P)}`); assert(P.taut > 0.9 && P.sung && P.noted, `the line did not draw tight: ${JSON.stringify(P)}`); assert(P.whirl && P.gone && P.sanded, `the whirl: ${JSON.stringify(P)}`); assert(P.ms < 0.3 && P.lms < 0.3, `too slow: ${JSON.stringify(P)}`);
  const C = await ev(() => { const g = __game, c = g.controller, r = {}; for (const id of ['low-cup', 'low-trough']) { const p = id === 'low-cup' ? g.low.wild.small.cup.position : { x: 846.1, z: -74.2 }; g.teleportTo(p.x + (id === 'low-cup' ? 3.6 : 0), p.z + (id === 'low-cup' ? 0.6 : 3), 0); g.simulate(0.3, {}); for (let i = 0; i < 90; i++) { g.cam.yaw = Math.atan2(p.x - c.pos.x, p.z - c.pos.z); g.simulate(1 / 30, { moveY: Math.hypot(p.x - c.pos.x, p.z - c.pos.z) > 1 ? 1 : 0 }); } g.simulate(1 / 60, { press: ['interact'] }); g.simulate(1, {}); r[id] = [+Math.hypot(p.x - c.pos.x, p.z - c.pos.z).toFixed(2), /It rings|The trough/.test(document.body.textContent)]; } r.ring = g.low.wild.small.ring; return r; });
  if (process.env.SAY) console.log(JSON.stringify(C)); assert(C['low-cup'][1] && C['low-trough'][1], `the two finds: ${JSON.stringify(C)}`);

  // the levels lie on the land: nowhere does it stand up through one
  const V = await ev(() => { const g = __game, w = g.low.wild, T = g.low.land; let low = 1, n = 0; for (const o of w.screeds.list) { const m = w.screeds._level(o), P = m.geometry.attributes.position, I = m.geometry.index; w.screeds.group.remove(m);
    for (let i = 0; i < I.count; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => I.getX(i + k)); for (const [u, v] of [[0.34, 0.33], [0.1, 0.8], [0.8, 0.1], [0.05, 0.05]]) { const t = 1 - u - v, f = (q) => t * P[q](a) + u * P[q](b) + v * P[q](c); low = Math.min(low, f('getY') - T.groundAt(f('getX'), f('getZ'))); n++; } } m.geometry.dispose(); } return { low: +low.toFixed(3), n }; });
  assert(V.n > 1000 && V.low > 0.015, `the land stands up through a level: ${JSON.stringify(V)}`);
  // ---- night, away, a reload (the sandbox saves nothing: only that it all stands up again)
  const N = await ev(() => { const g = __game, w = g.low.wild; g.sandboxDo('sb-time', 0.92); g.teleportTo(676, 56, 1); g.simulate(14, {}, 1 / 30); const r = { night: w.night, lean: w.whisks.beats[4].list.filter((o) => o.st === 'lean' || o.st === 'home').length, stack: w.riddles.list.filter((o) => o.st === 'stack').length }; g.teleportTo(0, 20, 0); g.simulate(0.3, {}); r.hidden = !w.group.visible && !w.air.n; return r; });
  assert(N.night > 0.6 && N.lean >= 2 && N.stack > 2, `night: ${JSON.stringify(N)}`); assert(N.hidden, 'still there from the valley');
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 }); await boot();
  const Z = await ev(() => { const g = __game; g.teleportTo(575, 20, 2); g.simulate(0.4, {}); return { built: g.low.wild.built, grass: g.low.wild.growth.meshes[0].count }; });
  assert(Z.built && Z.grass > 80, `after a reload: ${JSON.stringify(Z)}`);
};
