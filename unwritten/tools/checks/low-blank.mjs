// The Blank (src/low/sites/blank.js), end to end on the controller: up the road to the drawing stone, the line, the rub
// written over and walked round, the stair and its landing, the house, the ring; a fall puts him back; he comes apart and
// is drawn again at the stone; the Corrected beaten by a plain player with his hands, the ray and his writing; the page
// left changed; and the same after a reload.
export const name = 'low-blank';

export default async ({ ev, page, assert }) => {
  const lib = () => {
    const g = window.__game, c = g.controller; window.S = g.low.site('blank'); const T = window.BT = {};
    T.sim = (t, o = {}) => g.simulate(t, o, 1 / 30);
    T.at = () => [+c.pos.x.toFixed(2), +c.pos.y.toFixed(2), +c.pos.z.toFixed(2)];
    T.face = (x, z) => { g.cam.yaw = Math.atan2(x - c.pos.x, z - c.pos.z); };
    // walks a line of points; stops short and says where if he sticks
    T.walk = (pts, r = 0.7, sprint = true) => { for (const [x, z] of pts) { let t = 0, best = 1e9, stuck = 0; while (Math.hypot(x - c.pos.x, z - c.pos.z) > r) { T.face(x, z); g.cam.pitch = 0.2; const d = Math.hypot(x - c.pos.x, z - c.pos.z); T.sim(1 / 15, { moveY: 1, sprint: sprint && d > 3 }); t += 1 / 15; if (d < best - 0.05) { best = d; stuck = 0; } else if ((stuck += 1 / 15) > 2.5) return { stuck: [x, z], at: T.at() }; } } return null; };
    T.write = (x, z, pitch = 0.22) => { g.cam.pitch = pitch; T.face(x, z); T.sim(0.1); g.cam.pitch = pitch; T.face(x, z); T.sim(0.15, { press: ['write'] }); g.cam.pitch = pitch; T.face(x, z); T.sim(0.8, { press: ['attack'] }); return g.writing.lines.length ? g.writing.lines[g.writing.lines.length - 1].len : 0; };
  };
  await ev(() => { const g = __game; window.requestAnimationFrame = () => 0; g.menu._activate({ dataset: { act: 'begin' } }); g.paused = false; g.sandboxDo && g.sandboxDo('sb-time', 0.42); });
  await ev(lib);

  // ---- the road, the stone, the line
  let r = await ev(() => { const g = __game; g.teleportTo(672, -58, 2.8); BT.sim(1); const a = BT.walk([[690, -78], [699.6, -82.6]]); BT.face(700.7, -83.6); BT.sim(0.3, { moveY: 0.3 }); BT.sim(0.1, { press: ["interact"] }); BT.sim(4); return { a, at: BT.at(), lit: S.rest.lit, last: g.low.lastRest, line: !!g.player.progress.flags.line }; });
  assert(!r.a && r.lit && r.last === 'blank', 'the road, or resting: ' + JSON.stringify(r));
  // the rub: at its edge, a line, over it
  r = await ev(() => { const g = __game, a = BT.walk([[698, -84], [700.5, -93], [703.2, -102.3]], 0.35), learned = g.writing.learned, len = BT.write(704, -110.5), b = BT.walk([[704.2, -112]], 0.6, false); return { a, learned, len, b, at: BT.at(), falls: S.page.falls }; });
  assert(!r.a && !r.b && r.learned && r.at[2] < -110.5 && r.at[1] > -80 && !r.falls, 'the rub is not crossed by a line: ' + JSON.stringify(r));
  // back round its east end on foot, out by the road to the kiln, and in again
  r = await ev(() => { const a = BT.walk([[726, -112], [743, -109], [752, -100], [758, -94]]), o = BT.at(), b = BT.walk([[748, -98], [743, -92], [716, -94]]), f = BT.at(), d = BT.walk([[743, -93], [745, -106], [716, -113]]); return { a, o, b, f, d, falls: S.page.falls }; });
  assert(!r.a && !r.b && !r.d && !r.falls, 'no way round the rub on foot: ' + JSON.stringify(r));
  // the house: in at its door
  r = await ev(() => { const H = [[724, -119.5], [733.4, -122.6]], a = BT.walk(H, 0.8, false), b = BT.walk([[724, -119.5]], 0.8, false); return { a, b, at: BT.at() }; });
  assert(!r.a && !r.b, 'the house: ' + JSON.stringify(r));
  // the stair, and over to its landing
  r = await ev(() => { const g = __game, s = S.stairTop, l = S.landing; const a = BT.walk([[700, -111.5], [684.6, -112.9], [s[0], s[2]]], 0.6); const y = BT.at(); BT.sim(0.4); g.writing.light = 1; const len = BT.write(l[0], l[2]), b = BT.walk([[l[0], l[2]]], 0.6, false); BT.sim(1.6); return { a, y, len, b, at: BT.at(), flag: S.has('lowBlankStair') }; });
  assert(!r.a && !r.b && r.at[1] > -74.2 && r.flag, 'the stair or its landing: ' + JSON.stringify(r));
  // the Drafts there: up, about their own business, and leaving him be
  r = await ev(() => { BT.walk([[690, -127], [700, -130]]); BT.sim(3); const L = S.keepers.groups.flatMap((q) => q.list); return { up: L.filter((s) => s.alive).length, life: L.filter((s) => s.mode === 'life').length, acts: L.map((s) => s.act && s.act.k), hp: __game.player.health.current }; });
  assert(r.up >= 4 && r.life >= 4, 'the Drafts are not living there: ' + JSON.stringify(r));
  // the ring: walked into, and put back
  r = await ev(() => { const g = __game; BT.walk([[707, -133.5]]); const h = g.player.health.current; BT.face(712, -157); BT.sim(1.6, { moveY: 1 }); BT.sim(1.2); return { falls: S.page.falls, at: BT.at(), h, after: g.player.health.current, solid: S.page.solid(g.controller.pos.x, g.controller.pos.z) }; });
  assert(r.falls >= 1 && r.at[1] > -79.2 && r.at[2] > -137 && r.after >= r.h, 'a fall: ' + JSON.stringify(r));
  // over it by a line; the Corrected gets up; he comes apart, and is drawn again at the stone, and it lies down
  const over = () => { const g = __game; BT.walk([[707.2, -135]], 0.3, false); g.writing.light = Math.max(g.writing.light, 0.7); const len = BT.write(707.2, -145), b = BT.walk([[707.2, -147.2]], 0.7, false); return { len, b, at: BT.at() }; };
  r = await ev(over); assert(!r.b && r.at[2] < -145.5 && r.at[1] > -79.3, 'the ring is not crossed by a line: ' + JSON.stringify(r));
  r = await ev(() => { const g = __game; BT.sim(4); const m = S.fight.boss.mode, busy = S.awake(), down = S.keepers.down; g.player.damage(999, 'x'); BT.sim(3); return { m, busy, down, at: BT.at(), hp: g.player.health.current, boss: S.fight.boss.mode, after: S.awake() }; });
  assert(!['sketch'].includes(r.m) && r.busy && r.down, 'it did not get up: ' + JSON.stringify(r));
  assert(Math.hypot(r.at[0] - 699, r.at[2] + 82) < 5 && r.hp > 90 && r.boss === 'sketch' && !r.after, 'coming apart in the fight: ' + JSON.stringify(r));

  // what it has given up stays given up when he comes apart, and is forgotten when he rests elsewhere; and wherever on
  // the island he is put back, it is whole ground, in from the edge and off from the Draft
  r = await ev(() => { const F = S.fight, b = F.boss, o = {}; F._keep(1); F._kept = undefined; b.start(); o.one = b.phase; F._keep(2); b.start(); o.two = b.phase; const k = 'unwritten.low.rest.house', was = localStorage.getItem(k); localStorage.setItem(k, JSON.stringify({ lit: 1, n: 1 })); o.rest = F.kept(); if (was) localStorage.setItem(k, was); else localStorage.removeItem(k); F._keep(0); b.start(); o.none = b.phase;
    o.bad = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, h = F.haven({ x: 707.2 + Math.cos(a) * 13.6, z: -157 + Math.sin(a) * 13.6 }); if (!h || S.page.solid(h.x, h.z) < 0.9 || Math.hypot(h.x - 707.2, h.z + 157) > 11.6 || Math.hypot(h.x - b.pos.x, h.z - b.pos.z) < 4) o.bad.push([i, h && +h.x.toFixed(1), h && +h.z.toFixed(1)]); } return o; });
  assert(r.one === 1 && r.two === 2 && r.rest === 0 && r.none === 0 && !r.bad.length, 'how far he has got, or where he is put back: ' + JSON.stringify(r));

  // ---- the fight, played plainly: close, strike, dodge what is decided, jump the rule, leave the grey squares, shoot it when it mends
  await ev(() => { const g = __game; g.teleportTo(707.2, -133.8, Math.PI); BT.sim(0.6); }); r = await ev(over); assert(!r.b, 'back over: ' + JSON.stringify(r));
  if (process.env.BLANK_SKILL) await ev((k) => { window.BSKILL = k; }, +process.env.BLANK_SKILL);
  await ev(() => { const g = __game, c = g.controller, F = S.fight, P = S.page; window.BF = { t: 0, hits: 0, low: 100, falls0: P.falls, seen: {}, phases: [], lines: 0 };
    window.fightFor = (sec) => { const X = window.BF, end = X.t + sec; let hp = g.player.health.current;
      while (X.t < end && F.boss && F.boss.mode !== 'finished') {
        const b = F.boss, dx = b.pos.x - c.pos.x, dz = b.pos.z - c.pos.z, d = Math.hypot(dx, dz), o = { press: [] }; X.seen[b.mode] = (X.seen[b.mode] || 0) + 1; if (X.phases[b.phase] === undefined) X.phases[b.phase] = +X.t.toFixed(1);
        g.cam.yaw = Math.atan2(dx, dz); g.cam.pitch = 0.2; let dt = 1 / 15; if (b.mode !== X.was) { X.was = b.mode; X.sleep = Math.random() > (window.BSKILL || 1); }
        const here = P.solid(c.pos.x, c.pos.z), rule = g.drafts.rules.list.find((q) => q.phase === 'slide' && !q.done && Math.abs((c.pos.x - q.ox) * q.dx + (c.pos.z - q.oz) * q.dz - q.d) < 1.9);
        const ahead = (mx, my) => { const y = g.cam.yaw, x = c.pos.x + (Math.sin(y) * my - Math.cos(y) * mx) * 1.6, z = c.pos.z + (Math.cos(y) * my + Math.sin(y) * mx) * 1.6; return P.solid(x, z) > 0.5 && Math.hypot(x - 707.2, z + 157) < 14; };
        const go = (L) => { for (const [mx, my] of L) if (ahead(mx, my)) { o.moveX = mx; o.moveY = my; return; } };
        if (X.sleep && b.mode !== 'still' && here > 0.3) { if (Math.random() < 0.5) go([[0, 1], [0.7, 0.7], [-0.7, 0.7]]); else if (d < 2.4 && Math.random() < 0.3) o.press.push('attack'); }
        else if (b.mode === 'still') { if (g.writing.light > 0.4 && b.t > 3) { if (d > 6) o.moveY = 1; else { BT.write(b.pos.x, b.pos.z); X.lines++; X.t += 1.1; BT.sim(0.4); X.t += 0.4; continue; } } }
        else if (rule) { o.press.push('jump'); go([[0, 1]]); }
        else if ((b.mode === 'windup' && b.told || b.mode === 'strike' && !b.hurtDone) && d < 6) { o.press.push('dodge'); go([[1, 0], [-1, 0], [0, -1]]); }
        else if (b.mode === 'arm' && b.told && !b.hurtDone) { go([[1, 0], [-1, 0]]); o.press.push('dodge'); }
        else if (here < 0.7) { let best = null, bs = 0; for (let a = 0; a < 8; a++) { const mx = Math.sin(a * 0.785), my = Math.cos(a * 0.785), y = g.cam.yaw, x = c.pos.x + (Math.sin(y) * my - Math.cos(y) * mx) * 2, z = c.pos.z + (Math.cos(y) * my + Math.sin(y) * mx) * 2, q = Math.min(P.solid(x, z), 15 - Math.hypot(x - 707.2, z + 157)); if (q > bs) { bs = q; best = [mx, my]; } } if (best) { o.moveX = best[0]; o.moveY = best[1]; } }
        else if (b.mode === 'again' && b.t > 0.7) { if (!c.armed) o.press.push('arm'); else if (X.t - (X.shot || 0) > 0.5) { X.shot = X.t; X.shots = (X.shots || 0) + 1; o.press.push('attack'); } }
        else if (b.mode === 'stalk' && d < 7 && g.writing.light > 0.95 && !b.heldCd) { BT.write(b.pos.x, b.pos.z); X.lines++; X.t += 1.1; continue; }
        else { if (c.armed) o.press.push('arm'); if (d > 2.2) go([[0, 1], [0.7, 0.7], [-0.7, 0.7], [1, 0], [-1, 0]]); else o.press.push('attack'); o.sprint = d > 5; }
        BT.sim(dt, o); X.t += dt; const h = g.player.health.current; if (h < hp - 3) X.hits++; hp = h; X.low = Math.min(X.low, h);
      } return { ...X, mode: F.boss ? F.boss.mode : 'gone', phase: F.boss && F.boss.phase, hp: F.boss && +F.boss.hp.toFixed(1), me: BT.at(), falls: P.falls - X.falls0, health: g.player.health.current }; }; });
  for (let i = 0; i < 12; i++) { r = await ev(() => fightFor(20)); if (r.mode === 'finished' || r.mode === 'gone') break; }
  if (process.env.BLANK_LOG) console.log(JSON.stringify(r));
  assert(r.mode === 'finished', 'the Corrected was not finished: ' + JSON.stringify(r));
  r = await ev(() => { BT.sim(8.5); const g = __game; return { flag: !!g.player.progress.flags.lowBlank, done: S.fight.done, boss: !!S.fight.boss, fig: S.fight.fig.geometry.drawRange.count >= S.fight.figN, at: BT.at() }; });
  assert(r.flag && r.done && !r.boss && r.fig, 'it did not stay finished: ' + JSON.stringify(r));
  // out by the way that closed, on foot
  r = await ev(() => { const f = S.page.falls, a = BT.walk([[711, -152], [707.2, -146], [707.2, -134], [712, -112]]); return { a, at: BT.at(), falls: S.page.falls - f }; });
  assert(!r.a && !r.falls && r.at[1] > -79.3, 'no way off the island on foot: ' + JSON.stringify(r));

  // the two sides of the page: up to the vat and to the paste tub on foot, told once at each, and the racks stand in his way
  r = await ev(() => { const g = __game, o = {}; g.teleportTo(640, -125, -1.57); BT.sim(1); o.a = BT.walk([[628, -124], [621, -125.5]]); BT.sim(0.6); o.vat = S.has('lowBlankVat'); o.b = BT.walk([[614, -123], [612, -115], [605, -115]]); g.teleportTo(613.4, -129.3, 0); BT.sim(0.5); BT.face(608.6, -136.7); BT.sim(1.6, { moveY: 1 }); o.rack = BT.at();
    g.teleportTo(768, -130, 1.57); BT.sim(1); o.c = BT.walk([[782, -131], [785.6, -130.6]]); BT.sim(0.6); o.next = S.has('lowBlankNext'); o.d = BT.walk([[798, -128], [812, -132]]); return o; });
  assert(!r.a && !r.b && !r.c && !r.d && r.vat && r.next && Math.hypot(r.rack[0] - 613.4, r.rack[2] + 129.3) < 6.5 && (r.rack[0] - 611) * 0.852 + (r.rack[2] + 133) * 0.523 > 0.2, 'the sides of the page: ' + JSON.stringify(r));

  // ---- away, and come back to it
  await ev(() => { __game.journey.save && __game.journey.save(); });
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 });
  await ev(() => { const g = __game; window.requestAnimationFrame = () => 0; const b = document.querySelector('[data-act="continue"]'); g.menu._activate({ dataset: { act: b ? 'continue' : 'begin' } }); g.paused = false; }); await ev(lib);
  r = await ev(() => { const g = __game; g.teleportTo(712, -112, Math.PI); BT.sim(1); const a = BT.walk([[707.2, -134], [707.2, -146], [709.5, -153]]); return { a, at: BT.at(), flag: !!g.player.progress.flags.lowBlank, fig: !!S.fight.fig, boss: !!S.fight.boss, lit: S.rest.lit }; });
  assert(!r.a && r.flag && r.fig && !r.boss && r.lit, 'not as he left it after a reload: ' + JSON.stringify(r));
  // the studies draw themselves on as he comes, and the two feet on the page
  r = await ev(() => { const g = __game, q = S.studies, o = {}, U = S.U.uFill.value; g.teleportTo(712, -112, Math.PI); BT.sim(1); const P = q.stance; g.teleportTo(P.x, P.z, 0); BT.sim(8); o.him = q.him; o.flag = S.has('lowBlankStood'); o.f = Math.max(...q.f); return o; }).catch((e) => ({ e: String(e) }));
  assert(r.flag && r.him > 0.9 && r.f > 0.9, 'the studies: ' + JSON.stringify(r));
};
