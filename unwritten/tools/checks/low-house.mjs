// The Way-House, the sounding posts and the map (notes/low-house.md), played on a controller: a made-up pad is put in
// navigator.getGamepads and the game is stepped, so what is tested is what a hand on a pad would do.
export const name = 'low-house';

const setup = () => {
  const btn = () => ({ pressed: false, value: 0 }), PAD = { connected: true, mapping: 'standard', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) };
  navigator.getGamepads = () => [PAD]; window.requestAnimationFrame = () => 0; const g = __game; if (!g.started) { g.menu.close(); g.journey.playT = 60; g.begin(); }
  const T = window.T = { PAD, fails: [], worst: 0 };
  T.step = (s, dt = 1 / 30) => { for (let t = 0; t < s; t += dt) { g.input.sim = null; if (g.menu.isOpen) g.menu.update(dt); g.step(dt); } };
  T.press = (i, after = 0.1) => { PAD.buttons[i] = { pressed: true, value: 1 }; T.step(0.07); PAD.buttons[i] = btn(); T.step(after); };
  T.stick = (x, y) => { PAD.axes[0] = x; PAD.axes[1] = y; };
  T.go = (x, z, near = 1.2, run = true) => { const c = g.controller; let n = 0, d0 = 1e9, still = 0; while (Math.hypot(x - c.pos.x, z - c.pos.z) > near && n++ < 900) {
    g.cam.yaw = Math.atan2(x - c.pos.x, z - c.pos.z); T.stick(0, -1); PAD.buttons[4] = { pressed: run, value: run ? 1 : 0 }; T.step(0.03); const d = Math.hypot(x - c.pos.x, z - c.pos.z); if (d > d0 - 0.01) { if (++still > 60) break; } else still = 0; d0 = Math.min(d0, d); }
    T.stick(0, 0); PAD.buttons[4] = btn(); T.step(0.15); const ok = Math.hypot(x - c.pos.x, z - c.pos.z) <= near + 0.8; if (!ok) T.fails.push(`stuck at ${c.pos.x.toFixed(1)},${c.pos.z.toFixed(1)} going to ${x.toFixed(1)},${z.toFixed(1)}`); return ok; };
  T.F = () => g.player.progress.flags; T.prompt = () => { const it = g.interactions.update(g.controller.pos, g.controller.yaw); return it ? it.prompt : ''; };
};

export default async ({ ev, page, assert }) => {
  await ev(setup);
  // in from the road's head, all the way under the roof
  const walk = await ev(() => { const g = __game, L = g.low; g.teleportTo(486, 20, 1.6); T.step(0.4); const P = L.roadLine('long'); for (let i = 0; i < P.length; i += 9) if (P[i].x > 488 && P[i].x < 636) T.go(P[i].x, P[i].z, 2.5); T.go(640, 5); T.step(0.4); const c = g.controller; return { x: c.pos.x, y: c.pos.y, house: !!T.F().lowHouse, fails: T.fails }; });
  assert(!walk.fails.length && walk.house, 'the walk in: ' + JSON.stringify(walk));
  // out by every road and back, and round behind the racks
  const roads = await ev(() => { const L = __game.low, c = __game.controller, mid = [650, 5]; let was = Math.PI; const round = (a) => { let d = Math.atan2(Math.sin(a - was), Math.cos(a - was)); const n = Math.ceil(Math.abs(d) / 0.45); for (let k = 1; k <= n; k++) { const b = was + d * k / n; T.go(650 + Math.cos(b) * 4.6, 5 + Math.sin(b) * 4.6, 0.9); } was = a; }; T.go(645.4, 5, 0.9); for (const id of ['kiln', 'rows', 'town', 'blank', 'long']) { const P = L.roadLine(id), Q = id === 'long' ? P.slice().reverse() : P, a = Math.atan2(Q[0].z - 5, Q[0].x - 650), at = (r) => [mid[0] + Math.cos(a) * r, mid[1] + Math.sin(a) * r]; round(a); T.go(...at(12)); const far = Q.find((q) => Math.hypot(q.x - 650, q.z - 5) > 22); T.go(far.x, far.z, 1.6); T.go(...at(12)); T.go(...at(4.6)); } round(Math.PI); return T.fails; });
  assert(!roads.length, 'the five roads: ' + roads.join('; '));
  // the hearth
  const rest = await ev(() => { const g = __game, h = g.low.site('house'); T.go(647.9, 5, 0.5, false); g.controller.yaw = Math.PI / 2; const p0 = T.prompt(); T.press(3, 3.2); const c1 = h.coverK; T.step(7); return { p0, lit: h.rest.lit, c1, p1: T.prompt(), last: g.low.lastRest, at: g.controller.pos.toArray() }; });
  assert(rest.p0 === 'Lift the hearth cover' && rest.lit && rest.c1 === 1 && rest.last === 'house', 'the hearth: ' + JSON.stringify(rest));
  // the posts: one by hand, one by a blow; then along the road from one to the other
  const post = await ev(() => { const g = __game, P = g.low.posts, h = P.post('house'), out = {}; g.teleportTo(h.x + Math.sin(h.yaw) * 1.7, h.z + Math.cos(h.yaw) * 1.7, h.yaw + Math.PI); T.step(0.6); out.p0 = T.prompt(); T.press(3, 1.2); out.house = h.awake && !!T.F().lowPost_house; T.press(3, 1.6); out.alone = P.chooser.open;
    const p = P.post('pit'); g.teleportTo(p.x + Math.sin(p.yaw) * 1.25, p.z + Math.cos(p.yaw) * 1.25, p.yaw + Math.PI); T.step(0.7); T.press(2, 1.0); out.pit = p.awake;
    T.press(3, 1.3); out.open = P.chooser.open; out.items = [...document.querySelectorAll('.pc .uw-btn')].map((b) => b.textContent); T.press(13); out.down = P.chooser.i; T.press(12); out.up = P.chooser.i; T.press(1); out.shut = !P.chooser.open && g.input.enabled;
    const b0 = g.low.busy; g.low.busy = () => true; T.step(0.5); T.press(3, 1.3); out.busy = P.chooser.open; g.low.busy = b0; T.step(3); T.press(3, 1.3); out.again = P.chooser.open; T.press(0, 0.05); out.going = P.travel.on; let s = 0, w = 0; while (P.travel.on && s < 12) { const t = performance.now(); T.step(0.03); w = Math.max(w, performance.now() - t); s += 0.033; } out.sec = +s.toFixed(1); out.worst = Math.round(w); T.step(2.2); const c = g.controller; out.d = +Math.hypot(c.pos.x - h.x, c.pos.z - h.z).toFixed(1); out.state = [g.phase.state, c.state, g.input.enabled, c.locked]; const x0 = c.pos.x, z0 = c.pos.z; g.cam.yaw = h.yaw; T.stick(0, -1); T.step(0.8); T.stick(0, 0); out.moved = +Math.hypot(c.pos.x - x0, c.pos.z - z0).toFixed(1); return out; });
  assert(post.p0 === 'Strike the post' && post.house && !post.alone && post.pit, 'waking the posts: ' + JSON.stringify(post));
  assert(post.open && post.items.length === 2 && post.down === 1 && post.up === 0 && post.shut && !post.busy && post.again, 'choosing: ' + JSON.stringify(post));
  assert(post.going && post.sec < 7 && post.d < 4 && String(post.state) === 'body,ground,true,false' && post.moved > 1, 'going along the posts: ' + JSON.stringify(post));
  // the same choice by the keys, and by a tap
  const other = async () => ev(() => { const g = __game, P = g.low.posts, h = P.post('house'); g.teleportTo(h.x + Math.sin(h.yaw) * 1.7, h.z + Math.cos(h.yaw) * 1.7, h.yaw + Math.PI); T.step(0.6); T.press(3, 1.3); const b = document.querySelector('.pc .stay'), r = b && b.getBoundingClientRect(); return { open: P.chooser.open, x: r && r.x + r.width / 2, y: r && r.y + r.height / 2 }; });
  const shut = () => ev(() => { T.step(0.1); const g = __game; return { open: g.low.posts.chooser.open, i: g.low.posts.chooser.i, on: g.input.enabled }; });
  let o = await other(); assert(o.open, 'the choice did not open'); await page.keyboard.press('ArrowDown'); const k = await shut(); await page.keyboard.press('Escape'); const k2 = await shut(); assert(k.open && k.i === 1 && !k2.open && k2.on, 'choosing by the keys: ' + JSON.stringify([k, k2]));
  o = await other(); await page.mouse.click(o.x, o.y); const m = await shut(); assert(o.open && !m.open && m.on, 'choosing by a tap: ' + JSON.stringify([o, m]));
  // the map, by the pad: Start, down to the journal, A; along the places; back out
  const map = await ev(async () => { const g = __game, out = {}; T.press(9); out.pause = g.menu.screen; for (let i = 0; i < 6 && !(g.menu.nav[g.menu.focus].dataset.act === 'journal'); i++) T.press(13); g.low.map._base = null; g.low.map._raster = null; const t = performance.now(); T.PAD.buttons[0] = { pressed: true, value: 1 }; g.menu.update(0.03); out.ms = Math.round(performance.now() - t); T.PAD.buttons[0] = { pressed: false, value: 0 }; g.menu.update(0.03); await 0; await 0; out.tab = g.menu.tab; out.at = g.menu.nav[g.menu.focus].dataset.pt; out.pts = [...document.querySelectorAll('.lm-pt')].map((b) => b.dataset.pt); const h = document.querySelector('.lm-d h3').textContent; T.press(14); await 0; await 0; out.to = g.menu.nav[g.menu.focus].dataset.pt; out.h = [h, document.querySelector('.lm-d h3').textContent]; T.press(1); T.press(1); out.closed = !g.menu.isOpen; T.step(0.3); out.on = g.input.enabled; return out; });
  assert(map.tab === 'map' && map.at === 'house' && map.pts.includes('pit') && map.to !== 'house' && map.h[0] !== map.h[1] && map.closed && map.on, 'the map: ' + JSON.stringify(map));
  assert(map.ms < 200, 'the map took ' + map.ms + ' ms to open');              // (well under 60 on its own; the machine this runs on is shared)
  // a place done, and the floor shows it; then all four, and the closing
  const floor = await ev(() => { const g = __game, h = g.low.site('house'), out = {}; g.player.setFlag('lowTown'); T.go(650 - 6.2, 5, 1); T.step(9); out.town = !!T.F().lowFloorTown; out.water = +h.fx.water.toFixed(2); for (const f of ['lowRows', 'lowKiln', 'lowBlank']) g.player.setFlag(f); T.step(26); out.all = ['Rows', 'Kiln', 'Blank'].every((k) => T.F()['lowFloor' + k]); out.ready = h.ready4; T.go(647.9, 5, 0.5, false); T.press(3, 1.6); out.began = !!h.cl; T.step(26); out.closed = !!T.F().lowClosed; T.step(20); out.done = !h.cl && !h.fx.motes; return out; });
  assert(floor.town && floor.water === 0 && floor.all && floor.ready, 'the floor: ' + JSON.stringify(floor)); assert(floor.began && floor.closed && floor.done, 'the closing: ' + JSON.stringify(floor));
  // afterwards: a mark of his own; a light goes by along the floor; the game on the bench; the light from the eye
  const more = await ev(() => { const g = __game, h = g.low.site('house'), out = {}; const a = -2.5; g.teleportTo(650 + Math.cos(a) * 7.9, 5 + Math.sin(a) * 7.9, Math.atan2(Math.cos(a), Math.sin(a))); T.step(0.4); out.p = T.prompt(); T.press(3, 1.2); out.mark = !!T.F().lowHouseMark && h.h.mark.visible; out.p2 = T.prompt();
    h._go.t = 0; T.step(0.5); out.go = h._go.on; T.step(14); out.gone = !h._go.on && !h.fx.L[0];
    const b = 3.69; g.teleportTo(650 + Math.cos(b) * 3.7, 5 + Math.sin(b) * 3.7, Math.atan2(-Math.cos(b), -Math.sin(b))); T.step(0.4); out.game = T.prompt();
    g.sandboxDo('sb-time', 0.46); g.teleportTo(655, 1, 2); T.step(4); out.A = +h.eye.u.uA.value.toFixed(3); out.beam = +h._beam.toFixed(2); out.noon = !!T.F().lowHouseNoon; g.sandboxDo('sb-time', 0.76); T.step(6); out.dusk = +h.eye.u.uA.value.toFixed(3); g.sandboxDo('sb-time', 0.42); T.step(0.5); out.tied = g.low.posts.post('house').tied && g.low.posts.post('house').tied.m.visible; return out; });
  assert(more.p === 'Cut a mark' && more.mark && more.p2 === 'Look at the marks' && more.go && more.gone && more.game === 'Look at the stones', 'afterwards: ' + JSON.stringify(more)); assert(more.A > 0.08 && more.beam > 0.35 && more.noon && more.dusk < 0.02 && more.tied, 'the light from the eye: ' + JSON.stringify(more));
  // he comes apart, out on the road, and is drawn again by the hearth
  const back = await ev(() => { const g = __game; g.teleportTo(676, 6, 0); T.step(0.5); g.player.damage(999, 'test'); T.step(4); const c = g.controller; return { d: Math.hypot(c.pos.x - 648, c.pos.z - 5), hp: g.player.health.current, state: c.state, map: g.low.map.m.reduce((a, b) => a + b, 0) }; });
  assert(back.d < 1.5 && back.hp > 50 && back.state === 'ground', 'coming back: ' + JSON.stringify(back));
  await ev(() => { __game.low.map.save(); });
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 }); await ev(setup);
  const left = await ev(() => { const g = __game, L = g.low; g.teleportTo(645, 5, 1.6); T.step(0.6); const h = L.site('house'), c = h.h.cover.position; return { lit: h.rest.lit, off: Math.hypot(c.x - 650, c.z - 5) > 1, fl: Object.values(h.fl).join(), closed: h.closed, quiet: !h.cl && !h.run, water: h.fx.water, posts: L.posts.list.filter((p) => p.awake).map((p) => p.id).join(), map: L.map.m.reduce((a, b) => a + b, 0), fails: T.fails }; });
  assert(left.lit && left.off && left.fl === '1,1,1,1' && left.closed && left.quiet && left.water === 0 && left.posts === 'pit,house' && left.map >= back.map * 0.95 && !left.fails.length, 'after a reload: ' + JSON.stringify(left));
  console.log('     ' + JSON.stringify({ travel: post.sec, worstStep: post.worst, mapMs: map.ms }));
};
