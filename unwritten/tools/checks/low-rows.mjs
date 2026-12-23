// The Sleeping Rows, start to end, on the controller: in from the road, rested, the hum hushed and back, the three
// silent rows put right by hand (sand, two turned jars, the empty place), the field's answer, the small row, the walk
// out to the shore road; come apart and drawn again; then the page loaded afresh and all of it as it was left.
export const name = 'low-rows';

const helpers = () => {
  window.R = (() => {
    const g = window.__game, c = g.controller, L = g.low, H = 1 / 30, out = { T: 0 };
    const S = () => L.site('rows'), step = (o = {}) => { g.simulate(H * 0.99, o, H); out.T += H; };
    const aim = (x, z) => { g.cam.yaw = Math.atan2(x - c.pos.x, z - c.pos.z); };
    const dist = (x, z) => Math.hypot(x - c.pos.x, z - c.pos.z);
    const sec = (s, o) => { for (let i = 0; i < s / H; i++) step(o); };
    const go = (x, z, near = 0.7, max = 40, o = {}) => { for (let i = 0; i < max / H && dist(x, z) > near; i++) { aim(x, z); step({ moveY: 1, ...o }); } return +dist(x, z).toFixed(2); };
    const F = { x: 601, z: 71 }, polar = (r, a) => ({ x: F.x + Math.cos(a) * r, z: F.z + Math.sin(a) * r });
    const J = () => S().jars, jar = (row, k) => { let i = 0; const s = S(); i = s.rowInfo[row].first + k; return { id: i, x: s.jars.x[i], z: s.jars.z[i], a: s.rowInfo[row].a0 + k * s.rowInfo[row].da, R: s.rowInfo[row].R }; };
    // along the near side of a row to jar k, from wherever he is on that side
    const along = (row, k, max = 40) => { const r = S().rowInfo[row], ra = r.R - 1.55; for (let i = 0; i < max / H; i++) { const a = Math.atan2(c.pos.z - F.z, c.pos.x - F.x), aa = a < -1.6 ? a + 6.283 : a, want = r.a0 + k * r.da, d = want - aa; if (Math.abs(d) * r.R < 0.35) break; const q = polar(ra, aa + Math.sign(d) * Math.min(Math.abs(d), 1.6 / r.R)); aim(q.x, q.z); step({ moveY: 1 }); } const q = polar(ra, r.a0 + k * r.da); return +dist(q.x, q.z).toFixed(2); };
    // face a thing, a small step at it, and press
    const use = (id, x, z) => { for (let i = 0; i < 40 && !(g.interactions.current && g.interactions.current.id === id && Math.abs(Math.atan2(Math.sin(c.yaw - Math.atan2(x - c.pos.x, z - c.pos.z)), Math.cos(c.yaw - Math.atan2(x - c.pos.x, z - c.pos.z)))) < 0.5); i++) { aim(x, z); step({ moveY: 0.4 }); } step({}); const got = g.interactions.current && g.interactions.current.id; step({ press: ['interact'] }); return got; };
    // to the head of a row by the paved walk, and its first jar sounded
    const sound = (row) => { const r = S().rowInfo[row], a = Math.atan2(51, 25), w = polar(r.R - 1.7, a); const now = Math.hypot(c.pos.x - F.x, c.pos.z - F.z); void now; const d = go(w.x, w.z, 0.8, 30); const j = jar(row, 0), q = polar(r.R - 1.2, r.a0 - 0.2 / r.R); go(q.x, q.z, 0.5, 8); const got = use('rows-first-' + row, j.x, j.z); sec(1.3); return { d, got, st: S().song.n && S().song.n.st }; };
    // beside the note until it stops or is gone
    const follow = (row, max = 60) => { const s = S(), t0 = out.T; let hushed = 0; while (out.T - t0 < max) { const n = s.song.n; if (!n || n.st === 'stop') break; if (n.st === 'down') hushed++; const j = jar(row, n.k); if (dist(j.x, j.z) > 3.5) along(row, Math.max(0, n.k - 1), 0.4); else step({}); } return { st: s.song.n ? s.song.n.st : 'gone', k: s.song.n && s.song.n.k, t: +(out.T - t0).toFixed(1), hushed }; };
    return { g, c, L, S, step, sec, go, along, use, sound, follow, jar, polar, out, aim, dist, J };
  })();
};

export default async ({ ev, page, assert }) => {
  const ready = () => page.evaluate(() => { window.requestAnimationFrame = () => 0; const g = window.__game; g.enterSandbox(); window.__unwrittenSandbox = false; g.sandboxDo('sb-time', 0.42); });   // (everyone met, and saves kept: the page is loaded again below)
  await ready(); await ev(helpers);
  // in from the road, and rest
  const a = await ev(() => {
    const { g, L, S, go, sec, use, c } = R, o = {}; const P = L.roadLine('rows'), i0 = Math.max(0, P.findIndex((p) => Math.hypot(p.x - 604, p.z - 64) < 34)); g.teleportTo(P[i0].x, P[i0].z, 0); sec(0.5);
    o.off = 0; for (const p of P.slice(i0)) o.off = Math.max(o.off, go(p.x, p.z, 1.0, 12)); o.built = S().state; o.at = go(600.5, 71.8, 0.5, 12); sec(3); o.on = S().rowK[0]; o.silent = S().rowK[2];
    o.got = use('low-rest-rows', S().rest.at.x, S().rest.at.z); sec(9); o.lit = S().rest.lit; o.last = L.lastRest; o.state = c.state; return o;
  });
  assert(a.built === 2 && a.off < 1.2 && a.at < 0.8, 'cannot walk in from the road: ' + JSON.stringify(a)); assert(a.on > 0.8 && a.silent < 0.05, 'the rows do not hum as they should: ' + JSON.stringify(a)); assert(a.got === 'low-rest-rows' && a.lit && a.last === 'rows' && a.state === 'ground', 'cannot rest: ' + JSON.stringify(a));
  // the first silent row: a noise hushes the note, and it comes back where it was; the sand
  const b = await ev(() => {
    const { S, sec, use, along, sound, follow, jar, step, out } = R, o = {}, s = S(); out.T = 0; o.s = sound(2); sec(3); o.k0 = s.song.n.k; for (let i = 0; i < 14; i++) step({ press: i === 0 ? ['attack'] : [] }); sec(0.4); o.hush = s.hush; o.st = s.song.n.st; o.kk = s.song.n.k; sec(7); o.hush2 = s.hush; o.st2 = s.song.n.st;
    o.f = follow(2); along(2, 13, 10); const j = jar(2, 13); o.u1 = use('rows-sand', j.x, j.z); sec(2.2); o.u2 = use('rows-sand', j.x, j.z); sec(2.2); o.sand = s.saved.sand; o.f2 = follow(2); o.row = s.saved.row2; sec(3); o.hums = s.rowK[2]; return o;
  });
  assert(b.s.got === 'rows-first-2' && b.s.st === 'run', 'the first jar gives no note: ' + JSON.stringify(b)); assert(b.hush > 0.8 && b.st === 'down' && b.hush2 < 0.2 && b.st2 !== 'down', 'the hush: ' + JSON.stringify(b)); assert(b.f.st === 'stop' && b.f.k === 12 && b.sand && b.f2.st === 'gone' && b.row && b.hums > 0.6, 'the row with the sand: ' + JSON.stringify(b));
  // the second: two jars turned on their feet
  const d = await ev(() => {
    const { g, S, sec, use, along, sound, follow, jar, step } = R, o = { f: [] }, s = S(); const p = R.polar(s.rowInfo[2].R - 1.7, 1.12); along(2, 0, 30); void p; o.s = sound(5);
    for (const [k, id] of [[13, 'turn1'], [28, 'turn2']]) { o.f.push(follow(5)); along(5, k, 12); const j = jar(5, k); o[id + 'u'] = use('rows-' + id, j.x, j.z); sec(0.6); o[id + 's'] = R.c.state; let n = 0; const o0 = s.offs[id]; while (!s.saved[id] && n++ < 30 * 14) step({ moveX: Math.abs(s.offs[id]) > 0.05 ? -Math.sign(s.offs[id]) * (Math.abs(s.offs[id]) > 0.4 ? 1 : 0.5) : 0 }); o[id] = [o0, +(n / 30).toFixed(1), s.saved[id] || 0, +s.offs[id].toFixed(3)]; sec(1.2); o[id + 'e'] = R.c.state; }
    o.f.push(follow(5)); o.row = s.saved.row5; void g; return o;
  });
  assert(d.turn1[2] && d.turn2[2] && d.turn1s === 'interact' && d.turn1e === 'ground' && d.row, 'the turned jars: ' + JSON.stringify(d));
  // the third: the empty place; then every row
  const e = await ev(() => {
    const { g, S, sec, go, along, sound, follow, jar, out, polar } = R, o = {}, s = S(); along(5, 0, 40); o.s = sound(8); o.f = follow(8); along(8, 29, 12); const j = jar(8, 29); o.d = go(j.x, j.z, 0.25, 6, { moveY: 0.5 }); o.n = s.song.n.k; sec(4.2); o.gap = s.saved.gap; const q = polar(s.rowInfo[8].R - 1.55, j.a); go(q.x, q.z, 0.4, 5); o.f2 = follow(8);
    o.row = s.saved.row8; o.min = +(out.T / 60).toFixed(1); o.flag = g.player.progress.flags.lowRows; o.fin = !!s.song.fin; const id = jar(4, 9).id; o.dust0 = s.jars.dyn[id * 4 + 1]; let mx = 0, lift = 0; for (let i = 0; i < 40; i++) { sec(1); mx = Math.max(mx, s.halos.n); lift = lift || s.dust.pts.visible; } o.mx = mx; o.lift = lift; o.over = !s.song.fin; o.dust1 = s.jars.dyn[id * 4 + 1]; o.all = Math.min(...s.rowK); return o;
  });
  assert(e.f.st === 'stop' && e.f.k === 28 && e.gap && e.row && e.flag && e.fin, 'the empty place: ' + JSON.stringify(e)); assert(e.mx > 300 && e.lift && e.over && e.dust1 < e.dust0 * 0.3 && e.all > 0.7, 'the end of it: ' + JSON.stringify(e)); assert(e.min > 1.5 && e.min < 8, 'how long it takes: ' + JSON.stringify(e));
  // the small row behind the last; the walk out; the west end; come apart and be drawn again
  const f = await ev(() => {
    const { g, c, L, S, sec, go, along, use, polar } = R, o = {}, s = S(); along(8, 0, 40); o.lane = []; const la = Math.atan2(51, 25); for (const r of [48, 53, 56]) { const p = polar(r, la); o.lane.push(go(p.x, p.z, 0.8, 12)); } o.shore = 0; for (const p of L.roadLine('shore').slice(0, 5)) o.shore = Math.max(o.shore, go(p.x, p.z, 1.0, 12));
    const lp = polar(77.4, 1.35); g.teleportTo(lp.x, lp.z, 0); sec(0.3); for (let t = 1.45; t < 2.08; t += 0.05) { const p = polar(77.6, t); o.back = go(p.x, p.z, 0.8, 6); } const J = s.jars, i = J.n + 6; o.thumbd = go(J.x[i], J.z[i], 1.0, 8); o.u = use('rows-thumb', J.x[i], J.z[i]); sec(3.5); o.thumb = s.saved.thumb;
    // straight in through the rows, between the jars
    const q = polar(20, 2.1); o.thru = go(q.x, q.z, 1.5, 40); o.y = c.pos.y;
    g.player.damage(999); o.back2 = true; sec(1); o.at = Math.hypot(c.pos.x - 600.5, c.pos.z - 71.8); o.hp = g.player.health.current === g.player.health.max; return o;
  });
  assert(Math.max(...f.lane) < 1 && f.shore < 1.2, 'the walk out: ' + JSON.stringify(f)); assert(f.u === 'rows-thumb' && f.thumb, 'the small row: ' + JSON.stringify(f)); assert(f.thru < 1.6, 'cannot pass between the jars: ' + JSON.stringify(f)); assert(f.back2 && f.at < 1 && f.hp, 'come apart: ' + JSON.stringify(f));
  // the page afresh
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 }); await ready(); await ev(helpers);
  const h = await ev(() => { const { g, S, sec, J } = R, o = {}; g.teleportTo(601, 68, 0); sec(4); const s = S(); o.flag = !!s.done; o.lit = s.rest.lit; o.last = g.low.lastRest; o.all = Math.min(...s.rowK); o.dust = J().dyn[41]; o.turn = s.offs.turn1; o.sand = s.sandItem.enabled; o.sandv = s.stone.sand.visible; o.thumb = s.thumbItem.enabled; o.fin = !!s.song.fin; return o; });
  assert(h.flag && h.lit && h.last === 'rows' && h.all > 0.7 && h.dust < 0.3 && h.turn === 0 && !h.sand && !h.sandv && !h.thumb && !h.fin, 'not as it was left: ' + JSON.stringify(h));
  // the hours: last light from the one place, first light down the rows; and a jar brushed by, now that they all hum
  const q = await ev(() => { const { g, S, sec, polar } = R, o = {}, s = S(), H = s.hours; g.sandboxDo('sb-time', 0.76); g.teleportTo(601, 71, 0); sec(2); o.dusk = H.dusk; o.once = s.saved.dusk || s.saved['once-dusk'] || 0; g.sandboxDo('sb-time', 0.02); sec(1.2); o.dawn = H.dawn; o.mist = H.mist; g.sandboxDo('sb-time', 0.42); sec(0.5); let e = 0; const r = s.rowInfo[1]; for (let a = r.a0 + 0.2; a < r.a0 + 0.8; a += 0.05) { const p = polar(r.R - 0.7, a); R.go(p.x, p.z, 0.4, 3); e = Math.max(e, ...s.song.env.slice(r.first, r.first + r.n)); } o.env = e; return o; });
  assert(q.dusk > 0.6 && q.dawn >= 0 && q.mist > 0.6 && q.env > 0.3, 'the hours: ' + JSON.stringify(q));
};
