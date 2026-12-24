// The Drowned Town (src/low/sites/town.js): in by the road on his own feet, as far into the lake as he can wade; the
// gutter's boards and the peg by the interact key; the lake let down; every stair and street walked, the tower
// climbed; the keeper's strokes each answered, and the fight won; the rest, coming apart, and all of it kept.

export const name = 'low-town';
export default async ({ ev, page, assert }) => {
  const help = () => {
    const g = window.g = window.__game, R = Math.PI / 180; window.requestAnimationFrame = () => 0; window.pol = (a, r) => [744 + Math.cos(a * R) * r, 168 + Math.sin(a * R) * r];
    window.P = () => { const p = g.controller.pos; return [+p.x.toFixed(1), +p.y.toFixed(2), +p.z.toFixed(1)]; };
    window.walk = (pts) => { for (const [i, q] of pts.entries()) { let last = 1e9, still = 0, t = 0; for (;;) { const p = g.controller.pos, dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz); if (d < 0.55) break; g.cam.yaw = Math.atan2(dx, dz); g.simulate(0.1, { moveX: 0, moveY: 1, sprint: d > 3 }, 1 / 30); t += 0.1; still = d > last - 0.02 ? still + 0.1 : 0; last = Math.min(last, d); if (still > 1.4 || t > 30) return `stopped at ${window.P()} going to point ${i} (${q.map((v) => v.toFixed(1))})`; } } return ''; };
    window.use = (sec) => { g.simulate(0.2, {}); const I = g.interactions.current, was = I && I.prompt; g.simulate(0.1, { press: ['interact'] }); g.simulate(sec, {}); return was || ''; };
  };
  await ev(help);
  // drawn from far off, where only the far shape of it is up, and from the rim, lake and all
  let d = await ev(() => { const g = window.g, o = {}; g.enterSandbox(); window.__unwrittenSandbox = false; g.sandboxDo('sb-time', 0.42); const s = g.low.site('town'), see = () => { const f = g.renderer.info.render.frame; g.simulate(0.3, {}); g.render(); return [s.near.visible, s.farLake.parent.visible, g.renderer.info.render.frame > f]; }; g.teleportTo(628, -6, 0.6); o.far = see(); g.teleportTo(738, 121, 0.3); for (let i = 0; i < 20 && s.state !== 2; i++) g.simulate(0.1, {}); o.near = see(); return o; });
  assert(!d.far[0] && d.far[1] && d.far[2] && d.near[0] && d.near[2], 'drawn, far and near: ' + JSON.stringify(d));
  // in by the road, and down the street into the water
  let r = await ev(() => {
    const g = window.g; g.enterSandbox(); window.__unwrittenSandbox = false; g.sandboxDo('sb-time', 0.42); g.teleportTo(703, 92, 0.6); const s = window.S = g.low.site('town'), o = {};
    o.road = walk([[716, 108], pol(-118, 48)]); const y0 = g.controller.pos.y; o.near = s.near.visible; o.state = s.state;
    o.wade = walk([pol(-118, 40), pol(-118, 28)]); o.at = P(); o.depth = s.lake.level - g.controller.pos.y; o.out = walk([pol(-118, 40), pol(-118, 48)]); o.dry = g.controller.pos.y; void y0;
    g.teleportTo(744, 168, 0); g.simulate(0.5, {}); o.jump = P(); return o;
  });
  assert(!r.road && r.near && r.state === 2, 'the road in: ' + JSON.stringify(r));
  assert(r.wade && r.depth > 0.5 && r.depth < 1.15 && !r.out && r.dry > -74.5, 'the lake turns him back at the waist, and lets him out: ' + JSON.stringify(r));
  assert(r.jump[1] > -76, 'put down in the deep, he is taken out to the spring: ' + r.jump);
  // the weights: at work in the upper street, and coming to where he wades; and the little town on the far rim
  r = await ev(() => { const g = window.g, s = window.S, o = {}; g.teleportTo(...pol(-112, 39.4), 0); const n = s.net.casts; for (let i = 0; i < 60; i++) g.simulate(0.5, {}, 1 / 30); o.casts = s.net.casts - n; const Q = s.net.nets[0]; o.near = Math.hypot(Q.x - g.controller.pos.x, Q.z - g.controller.pos.z); o.hp = g.player.health.current; const m = pol(112, 48.8), c = pol(112, 50.2); g.teleportTo(...m, Math.atan2(c[0] - m[0], c[1] - m[1])); g.simulate(0.3, {}); o.model = use(0.4); return o; });
  assert(r.casts > 3 && r.near < 6 && r.hp > 99 && r.model === 'Look at the little town', 'the weights, and the little town: ' + JSON.stringify(r));
  // the rest
  r = await ev(() => { const g = window.g, s = window.S; const a = s.spring.cupAt; g.teleportTo(719, 112, Math.atan2(a.x - 719, a.z - 112)); walk([[(719 + a.x) / 2, (112 + a.z) / 2]]); const said = use(2.2); g.simulate(1, {}); return { said, lit: s.spring.rest.lit, last: g.low.lastRest, at: P() }; });
  assert(r.said === 'Fill a cup' && r.lit && r.last === 'town', 'the spring: ' + JSON.stringify(r));
  // the gutter: round the rim to each board, and out to the works
  r = await ev(() => {
    const g = window.g, s = window.S, o = { said: [] }; o.a = walk([pol(-106, 50), pol(-99, 46.7), pol(-97.2, 46.7)]); g.controller.yaw = -97 * 0; { const p = pol(-97, 48); g.controller.yaw = Math.atan2(p[0] - g.controller.pos.x, p[1] - g.controller.pos.z); } o.said.push(use(1.6));
    o.b = walk([pol(-90, 46.7), pol(-60, 46.9), pol(-49, 47), pol(-45, 47.6), pol(-42, 50), pol(-20, 50), pol(2, 50), pol(6, 49.6), pol(7.5, 48), pol(10, 47.7), pol(13.2, 47.7)]); o.said.push(use(1.6));
    o.c = walk([pol(20, 47.7), pol(23, 49.6), pol(40, 50), pol(57, 49.8), pol(57.6, 49.2)]); { const p = pol(58, 47.8); g.controller.yaw = Math.atan2(p[0] - g.controller.pos.x, p[1] - g.controller.pos.z); } o.said.push(use(1.6)); o.set = s.works.set.slice();
    o.d = walk([pol(60, 50), pol(65, 48.4), pol(65, 40), pol(65, 26), pol(68, 23.6)]); { const p = s.works.pegAt; g.controller.yaw = Math.atan2(p.x - g.controller.pos.x, p.z - g.controller.pos.z); } o.early = [use(1.4), s.lake.state]; for (let i = 0; i < 50 && !s.works.full; i++) g.simulate(0.5, {}, 1 / 30); o.full = s.works.full; o.said.push(use(1.8)); o.state = s.lake.state; g.simulate(6, {}, 1 / 30); o.level = s.lake.level; o.flag = g.player.progress.flags.lowSluice; return o;
  });
  assert(!r.a && !r.b && !r.c && !r.d, 'round the rim to the works: ' + JSON.stringify(r));
  assert(r.said.slice(0, 3).every((t) => t === 'Move the board across') && r.set.every(Boolean), 'the boards: ' + JSON.stringify(r));
  assert(r.full && r.state === 'falling' && r.level < -76.6 && r.flag, 'the peg drawn, the lake goes: ' + JSON.stringify(r));
  r = await ev(() => { const g = window.g, s = window.S; for (let i = 0; i < 40 && s.lake.state !== 'low'; i++) g.simulate(1, {}, 1 / 30); return { state: s.lake.state, level: s.lake.level, gate: s.works.gate }; });
  assert(r.state === 'low' && Math.abs(r.level + 86.4) < 0.01 && r.gate === 1, 'the lake is down: ' + JSON.stringify(r));
  // every stair, every street, the tower
  r = await ev(() => {
    const g = window.g, s = window.S, bad = [], go = (n, from, pts) => { if (from) { g.teleportTo(from[0], from[1], 0); g.simulate(0.2, {}); } const w = walk(pts); if (w) bad.push(n + ': ' + w); }; s.keeper.wake = () => {};
    go('down to the court', pol(-118, 48), [pol(-118, 40), pol(-108, 39), pol(-100, 39), pol(-100, 31), pol(-115, 30.5), pol(-128, 31), pol(-128, 24.5), pol(-126, 22.8), pol(-90, 22.5), pol(-85, 22.8), pol(-85, 16), pol(-115, 16.5), pol(-115, 10), pol(-60, 5), pol(-2, 8), pol(-2, 17), pol(-30, 17)]);
    go('the east stairs', pol(-45, 48), [pol(-45, 39.5), pol(-20, 39.5), pol(-20, 31.5), pol(-32, 30.5), pol(-32, 23), pol(-46, 23.5)]);
    go('the west stairs', pol(-180, 48), [pol(-180, 39.2), pol(-165, 39.2), pol(-165, 31), pol(-174, 30.6), pol(-174, 23.2), pol(-160, 23), pol(-160, 16)]);
    go('the upper street', pol(-192, 39), [-180, -165, -150, -135, -118, -105, -90, -75, -60, -45, -30, -18].map((a) => pol(a, 39)));
    go('the second street', pol(-192, 30.5), [-180, -160, -140, -120, -100, -85, -70, -55, -40, -28].map((a) => pol(a, 30.6)));
    go('round the court and up again', pol(-2, 8), [pol(-2, 17), ...[20, 40, 57].map((a) => pol(a, 15.8))]);
    const T = { x: pol(-62, 20.6)[0], z: pol(-62, 20.6)[1] }, a0 = -62 * Math.PI / 180 - 0.35, st = (i) => { const a = a0 + 1.13 * 2 * Math.PI * (i + 0.5) / 54; return [T.x + Math.cos(a) * 3.15, T.z + Math.sin(a) * 3.15]; };
    go('the tower', pol(-60, 26.2), [st(-2), ...Array.from({ length: 27 }, (_, i) => st(i * 2)), st(53), st(55).map((v, i) => v * 0.45 + (i ? T.z : T.x) * 0.55)]); const top = P(); const bell = use(1.4); delete s.keeper.wake; return { bad, top, bell };
  });
  assert(!r.bad.length, 'walked: ' + r.bad.join(' | ')); assert(r.top[1] > -69.2 && r.bell === 'Strike the bell', 'the head of the tower: ' + JSON.stringify(r));
  // the eye has room behind him in the streets, and by the doors
  r = await ev(() => { const g = window.g, out = []; window.S.keeper.wake = () => {}; for (const [a, ra, b, rb] of [[-118, 39.6, -80, 39], [-150, 39, -118, 39], [-128, 31, -100, 31], [-68, 31, -100, 30.6], [-126, 32, -126, 36], [-160, 23, -120, 22.8], [-46, 23.5, -32, 23], [-117.5, 32, -117.5, 38], [-85, 22.8, -85, 14]]) { const p = pol(a, ra), q = pol(b, rb), y = Math.atan2(q[0] - p[0], q[1] - p[1]); g.teleportTo(p[0], p[1], y); g.cam.yaw = y; g.simulate(1.2, {}); out.push(+g.cam.current.toFixed(2)); } delete window.S.keeper.wake; return out; });
  assert(r.every((d) => d > 2.4), 'the eye is pushed up against his back: ' + r.join(' '));
  // the keeper: each stroke, and its answer
  r = await ev(() => {
    const g = window.g, s = window.S, K = s.keeper, c = g.controller, o = {}, step = (x, z, yaw, from, kind) => { K.settled = false; K.reset(); s.lake.flood = 0; g.teleportTo(x, z, yaw); g.player.heal(200); K.F.set(from[0], K.F.y, from[1]); K.yaw = from[2]; K.wake(); K.enter('hunt'); K.cd = 0; K.force = kind; K.stats = Object.fromEntries(Object.keys(K.stats).map((k) => [k, 0])); }, run = (n, f) => { for (let i = 0; i < n * 30; i++) { if (f(i / 30) === false) break; } }, hp = () => g.player.health.current;
    const D = 1 / 30, still = () => g.simulate(D, {}, D);
    step(744, 176, Math.PI, [744, 173.6, 0], 'drop'); let shown = 0; run(1.6, () => { still(); if (K.state === 'dropWind' && K.t < 0.7) shown = Math.max(shown, s.lake.U.uMark.value.w); }); o.shown = [shown, s.lake.U.uMark.value.w]; o.dropHit = 100 - hp(); o.stuck = K.state;
    step(744, 176, Math.PI, [744, 173.6, 0], 'drop'); g.cam.yaw = Math.PI; run(1.6, () => { g.simulate(D, { moveY: K.lift > 1.75 || K.F.z > c.pos.z ? 1 : 0, sprint: true }, D); }); o.under = [hp(), c.pos.z < K.F.z];
    step(744, 175.2, Math.PI, [744, 173.2, 0], 'swing'); run(2, still); o.swingHit = 100 - hp();
    step(744, 175.2, Math.PI, [744, 173.2, 0], 'swing'); let hit = false; run(2, () => { const go = !hit && K.state === 'swing' && K.t > 0.1; if (go) { hit = true; g.simulate(D, { press: ['attack'] }, D); } else still(); return K.state !== 'reel'; }); o.turned = [K.state, hp()];
    step(744, 178, Math.PI, [744, 168, 0], 'surge'); run(2.6, () => { still(); if (K.state === 'hunt') K.enter('recover'); }); o.surgeHit = 100 - hp();
    step(744, 178, Math.PI, [744, 168, 0], 'surge'); let j = false; run(2.6, () => { const W = K.wave; if (W && !j && c.pos.z - (W.z + W.s) < 1.7) { j = true; g.simulate(D, { press: ['jump'] }, D); } else still(); if (K.state === 'hunt') K.enter('recover'); }); o.surgeJumped = hp();
    return o;
  });
  assert(r.dropHit > 15 && r.under[0] > 99 && r.under[1], 'the drop, and under it to its back: ' + JSON.stringify(r));
  assert(r.shown[0] > 0.6 && r.shown[1] === 0, 'where it will land shows in the water first: ' + JSON.stringify(r));
  assert(r.swingHit > 10 && r.turned[0] === 'reel' && r.turned[1] > 99, 'the swing, and the post met: ' + JSON.stringify(r));
  assert(r.surgeHit > 8 && r.surgeJumped > 99, 'the surge, and jumping it: ' + JSON.stringify(r));
  // the gate shut on him, the stop knocked out; and the fight fought to its end by a plain player
  r = await ev(() => {
    const g = window.g, s = window.S, K = s.keeper, c = g.controller, o = {}; K.reset(); g.teleportTo(744, 181, Math.PI); g.player.heal(200); g.simulate(0.4, {}); let t = 0, at = 0, tt = -1, did = false, low = 100, deep = 0; const dt = 0.05;
    const go = (x, z, sprint) => { g.cam.yaw = Math.atan2(x - c.pos.x, z - c.pos.z); g.simulate(dt, { moveY: 1, sprint }); };
    while (t < 200 && K.state !== 'settle' && !K.settled) {
      t += dt; at -= dt; const p = c.pos, d = Math.hypot(K.F.x - p.x, K.F.z - p.z), to = Math.atan2(K.F.x - p.x, K.F.z - p.z); low = Math.min(low, g.player.health.current); deep = Math.max(deep, s.lake.wading || 0); if (K.told) { if (tt < 0) { tt = 0; did = false; } tt += dt; } else tt = -1;
      if (K.gate.state === 'shut' && K.gate.k > 0.5 && !K.told) { const S = K.stopAt; if (Math.hypot(S.x - p.x, S.z - p.z) < 1.5) { c.yaw = g.cam.yaw = Math.atan2(S.x - p.x, S.z - p.z); g.simulate(0.05, {}); g.simulate(0.75, { press: ['interact'] }); t += 0.75; } else go(S.x, S.z, true); continue; }
      const W = K.wave; if (W && !W.hit) { const al = (p.x - W.x) * W.fx + (p.z - W.z) * W.fz - W.s; if (al > 0 && al < 1.7 && c.state === 'ground') { g.simulate(dt, { press: ['jump'] }); continue; } }
      if (K.told && tt > 0.15 && !did) { if (K.state === 'dropWind') { did = true; g.cam.yaw = K.yaw + Math.PI / 2; g.simulate(dt, { moveY: 1, press: ['dodge'] }); continue; } if (K.state === 'swing' && K.t > 0.12) { did = true; if (d < 3.4) { g.cam.yaw = to; g.simulate(dt, { moveY: 1, press: ['dodge'] }); continue; } } }
      if (K.told && K.state !== 'recover' && !K.wave) { g.simulate(dt, {}); continue; }
      if (d > 1.55) go(K.F.x, K.F.z, d > 4); else if (at <= 0) { at = K.open > 1 ? 0.4 : 0.55; g.cam.yaw = to; g.simulate(dt, { moveY: 0.2, press: ['attack'] }); } else g.simulate(dt, {});
    }
    o.t = Math.round(t); o.low = Math.round(low); o.deep = +deep.toFixed(2); o.st = K.state; o.stats = K.stats; for (let i = 0; i < 45 && !K.settled; i++) g.simulate(1, {}, 1 / 30); o.settled = K.settled; o.flag = g.player.progress.flags.lowTown; return o;
  });
  assert(r.settled && r.flag && r.low > 0 && r.t > 30, 'the fight: ' + JSON.stringify(r)); assert(r.stats.floods > 0 && r.stats.drags > 0 && r.deep > 0.5 && r.deep < 1, 'the gate shut, and let go: ' + JSON.stringify(r));
  // he comes apart down there: the spring draws him again. Then the page again, and all as he left it
  r = await ev(() => { const g = window.g; g.teleportTo(...pol(-90, 30.6), 0); g.simulate(0.2, {}); const ok = g.low.collapse(g); g.simulate(0.4, {}); return { ok, at: P() }; });
  assert(r.ok && Math.hypot(r.at[0] - 719, r.at[2] - 112) < 1.5, 'apart, and drawn again by the spring: ' + JSON.stringify(r));
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 }); await ev(help);
  r = await ev(() => { const g = window.g; g.teleportTo(719, 112, 0.4); g.simulate(0.4, {}); const s = g.low.site('town'), K = s.keeper; return { lake: s.lake.state, level: s.lake.level, keeper: K.settled, x: K.F.x, lift: K.lift, lit: s.spring.rest.lit, set: s.works.set.every(Boolean), flags: [g.player.progress.flags.lowSluice, g.player.progress.flags.lowTown], in: P() }; });
  assert(r.lake === 'low' && r.keeper && r.lift > 1.9 && r.lit && r.set, 'as he left it: ' + JSON.stringify(r));
};
