// What grows, lives and blows over the Low Country (src/low/wild.js): the budget, the growth's rules, a dray that waits
// for him and carries him, a whisk at his feet, the screed fought by its own rules and by nothing else, rest, coming
// apart, the dust, a reload. notes/low-wild.md says what each should be.
export const name = 'low-wild';

export default async ({ ev, page, assert }) => {
  const boot = () => ev(() => { window.requestAnimationFrame = () => 0; __game.enterSandbox(); __game.sandboxDo('sb-time', 0.42); });
  await boot();

  // ---- what stands, what it costs
  const A = await ev(() => {
    const g = __game, w = g.low.wild, out = { tris: 0, draws: 0, at: '', bad: [], ms: 0, low: 1e9 };
    for (const [x, z] of [[575, 20], [729, 0], [690, 85]]) {
      g.teleportTo(x, z, 1.5); g.simulate(0.5, {}); g.render(); let T = 0, D = 0;
      w.group.traverseVisible((m) => { if (!(m.isMesh || m.isPoints) || !m.visible) return; const q = m.geometry, n = m.isInstancedMesh ? m.count : 1; if (!n) return; D++; if (m.isPoints) return; T += (q.index ? q.index.count : q.attributes.position.count) / 3 * n; if (m.castShadow) D++; });
      if (T > out.tris) { out.tris = Math.round(T); out.at = x + ',' + z; } out.draws = Math.max(out.draws, D); out.low = Math.min(out.low, w.growth.meshes[0].count);
      const c = { pos: g.controller.pos, c: g.controller, sound: g.sound, night: 0, time: 0 }, t0 = performance.now(); for (let i = 0; i < 200; i++) w.update(1 / 60, c); out.ms = Math.max(out.ms, (performance.now() - t0) / 200);
      for (const m of w.growth.meshes) for (let i = 0; i < m.count; i++) { const e = m.instanceMatrix.array, X = e[i * 16 + 12], Z = e[i * 16 + 14]; if (g.low.sites.some((s) => Math.hypot(X - s.spec.x, Z - s.spec.z) < s.spec.r - 5.1)) out.bad.push('in a place'); if (w.screeds.list.some((o) => Math.hypot(X - o.hx, Z - o.hz) < 13)) out.bad.push('on a level'); }
    }
    for (const [x, z] of [[655, 71], [700, 125], [820, 30], [600, 70], [857, 140], [522, -28]]) { g.teleportTo(x, z, 0.7); g.simulate(0.2, {}); g.render(); }      // (and the picture stands up from everywhere)
    const S = w.screeds.list; out.far = Math.min(...S.map((o) => Math.min(...g.low.sites.map((s) => Math.hypot(o.hx - s.spec.x, o.hz - s.spec.z) - s.spec.r - 13)))); return out;
  });
  assert(A.tris < 70000 && A.draws <= 16, `over its budget: ${JSON.stringify(A)}`); assert(A.ms < 1.5, `too slow: ${A.ms} ms`);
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

  // ---- night, away, a reload (the sandbox saves nothing: only that it all stands up again)
  const N = await ev(() => { const g = __game, w = g.low.wild; g.sandboxDo('sb-time', 0.92); g.teleportTo(676, 56, 1); g.simulate(14, {}, 1 / 30); const r = { night: w.night, lean: w.whisks.beats[4].list.filter((o) => o.st === 'lean' || o.st === 'home').length, stack: w.riddles.list.filter((o) => o.st === 'stack').length }; g.teleportTo(0, 20, 0); g.simulate(0.3, {}); r.hidden = !w.group.visible && !w.air.n; return r; });
  assert(N.night > 0.6 && N.lean >= 2 && N.stack > 2, `night: ${JSON.stringify(N)}`); assert(N.hidden, 'still there from the valley');
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 }); await boot();
  const Z = await ev(() => { const g = __game; g.teleportTo(575, 20, 2); g.simulate(0.4, {}); return { built: g.low.wild.built, grass: g.low.wild.growth.meshes[0].count }; });
  assert(Z.built && Z.grass > 80, `after a reload: ${JSON.stringify(Z)}`);
};
