// The things tools/touch.cjs tries, by part.
exports.walk = async ({ ev, wait, tap, box, down, move, up, snap, ok, frames, at, W, H }) => {
  await snap('0-title'); ok('Begin', !!(await tap('#resume'))?.free); await wait(3000); await snap('1-first');
  let q0 = null; for (let i = 0; i < 150 && (await ev(() => !!window.__game.dialog || !document.body.classList.contains('playing'))); i++) { const q = (await tap('#dlgOpts button')) ; if (!q && (await ev(() => window.__game.ui.notices.holding))) { await down(9, W / 2, H / 2); await wait(60); await up(9); } if (q && !q.free) q0 = q; if (!q || q.blocked) await wait(500); }
  await wait(800); await snap('2-play'); const a = await at(); ok('playing', !a.dlg && !a.paused, [a, q0]);
  await down(1, W * 0.2, H * 0.72); await move(1, W * 0.2, H * 0.72 - 50); await frames(40); const m = await at(); ok('the stick walks', Math.hypot(m.x - a.x, m.z - a.z) > 0.3, [m.moving, Math.hypot(m.x - a.x, m.z - a.z)]);
  await down(2, W * 0.8, H * 0.4); await move(2, W * 0.55, H * 0.4); await frames(4); const l = await at(); ok('look about while walking', Math.abs(l.yaw - m.yaw) > 0.3 && l.moving > 0, l.yaw - m.yaw); await up(2);
  await move(1, W * 0.2, H * 0.72 - 80); await frames(20); ok('past the rim she runs', (await at()).moving === 2, await at()); await snap('3-run'); await up(1); await frames(4); ok('lets go', (await at()).moving === 0);
};
exports.menus = async ({ ev, wait, tap, snap, ok }) => {
  await snap('m0'); ok('open the satchel', !!(await tap('#menuBtn'))?.free); await wait(900); await snap('m1'); for (const t of ['map', 'people', 'bag', 'lives', 'settings']) { const q = await tap(`#satchelTabs [data-tab="${t}"]`); await wait(900); ok(`tab ${t}`, !!q?.free, q); await snap('m-' + t); } const c = await tap('#satchelFoot .out'); await wait(600); ok('close it', !!c?.free && !(await ev(() => window.__game.ui.satchel.isOpen)), c);
};
exports.fight = async ({ ev, wait, tap, box, snap, ok, frames }) => {
  await ev(() => { window.__res = null; const F = window.__game.fight; F.armed = true; F.start({ foes: [{ kind: 'watch', n: 1, level: 1 }] }).then((r) => (window.__res = r)); });
  for (let i = 0; i < 40 && !(await ev(() => window.__game.fight.phase === 'on' && window.__game.fight.hands.on)); i++) await wait(300); await frames(3); await snap('f0');
  const K = { strike: 'a', dodge: 'b', guard: 'c', wheel: 'd' }; for (const k in K) { const q = await box(`#thumbs > [data-k="${K[k]}"]`); ok('button ' + k, !!q?.free, q); }
  await tap('#thumbs > [data-k="a"]'); await frames(3); ok('strike strikes', (await ev(() => window.__game.fight.stats.strikes)) > 0); await ev(() => { for (const f of window.__game.fight.foes) f.hp = Math.min(f.hp, 1); });
  let n = 0; while ((await ev(() => window.__game.fight.phase)) !== 'verdict' && !(await ev(() => window.__res)) && n++ < 60) { await tap('#thumbs > [data-k="a"]', 50); await frames(4); if (n % 6 === 0) { await tap('#thumbs > [data-k="b"]', 50); await frames(4); } }
  const v = (await ev(() => window.__game.fight.phase)) === 'verdict'; ok('beaten', v, n); if (!v) return; await frames(12); await snap('f-verdict'); const q = await tap('#fAsk [data-a="act"]'); for (let i = 0; i < 30 && !(await ev(() => window.__res)); i++) await wait(300); ok('let be, by finger', (await ev(() => window.__res)) === 'spared', [q, await ev(() => window.__res)]);
};
exports.city = async ({ ev, wait, tap, box, snap, ok, frames, at }) => {
  await ev(() => { window.__game.fight.armed = true; }); await frames(5); await snap('c0'); const y0 = (await at()).y; const j = await tap('#thumbs > [data-k="b"]'); await frames(2); ok('jump', !!j?.free, [j, (await at()).y - y0, await ev(() => window.__game.player.move.stats)]); await frames(30);
  const b = await tap('#thumbs > [data-k="c"]'); await frames(4); ok('draw the blade', !!b?.free && (await ev(() => window.__game.wheel.drawn)), b); await snap('c1');
  const w = await tap('#thumbs > [data-k="d"]'); await frames(8); ok('the wheel opens, and stays', !!w?.free && (await ev(() => window.__game.wheel.on)), w); await snap('c2'); const m = await tap('#wheel [data-i="4"] .p'); await frames(4); ok('mark this spot, by finger', !!(await ev(() => window.__game.ui.marker.at)) && !(await ev(() => window.__game.wheel.on)), m);
};
exports.talk = async ({ ev, wait, tap, box, snap, ok, frames, at }) => {
  await ev(() => { const G = window.__game, c = G.citizens.find((c) => c.awake && !c.busy && c.state === 'seated') || G.citizens.find((c) => c.awake); const v = G.player.body.pos; v.copy(c.pos); v.x += Math.sin(c.body.yaw) * 1.2; v.z += Math.cos(c.body.yaw) * 1.2; G.player.body.yaw = c.body.yaw + Math.PI; }); await frames(12); await snap('c3'); const t = await tap('#thumbs .what'); await frames(6); await snap('c4'); ok('talk, by its label', (await at()).dlg || (await at()).state !== 'free', [t, (await at()).state]);
  const o = await box('#dlgOpts button'); if (o) { const q = await tap('#dlgOpts button:last-child'); await frames(4); ok('answer', !!q?.free, q); }
};
// Straight into a day, with both thumbs down: run, look, let go, the clock, and holding a button while walking.
exports.run = async ({ ev, down, move, up, tap, snap, ok, frames, at, W, H }) => {
  const y = H * 0.7, x = W * 0.22; await down(1, x, y); await move(1, x, y - 40); await frames(6); ok('walks', (await at()).moving === 1, (await at()).moving); await move(1, x, y - 78); await frames(8); ok('past the rim she runs', (await at()).moving === 2, (await at()).moving); const a = await at(); await down(2, W * 0.75, H * 0.35); await move(2, W * 0.6, H * 0.35); await frames(3); ok('and looks about', Math.abs((await at()).yaw - a.yaw) > 0.2); await up(2);
  const j = await tap('#thumbs > [data-k="b"]'); await frames(2); ok('and jumps, without stopping', !!j?.free && (await ev(() => window.__game.player.move.stats.leaps)) > 0); await snap('r'); await move(1, x, y - 30); await frames(8); ok('eases back to a walk', !(await ev(() => window.__game.input.run))); await up(1); await frames(6); ok('stops', (await at()).moving === 0);
  const c = await tap('#hDoom'); await frames(3); ok('the clock tells her everything', !!c?.free && (await ev(() => document.querySelector('#hDoom').classList.contains('open'))), c);
};
// The sorting table, and winding in time.
exports.work = async ({ ev, wait, tap, box, snap, ok, frames, how }) => {
  await ev(() => { const J = window.__game.courier; for (const k of Object.keys(J)) if (J[k]?.constructor?.name && J[k].el?.id === 'desk') window.__T = J[k]; const T = window.__T || window.__game.desk; T.show('post'); }); await frames(6); await snap('w-table');
  const n0 = await ev(() => window.__game.courier.carrying().length), row = await tap('#desk [data-id]'); await frames(4); const n1 = await ev(() => window.__game.courier.carrying().length); ok('a letter goes in the bag', !!row?.free && n1 !== n0, [row, n0, n1]);
  const go = await tap('#desk [data-act="go"]'); await frames(4); ok('and off she goes', !!go?.free && (await ev(() => document.querySelector('#desk').hidden)), go);
  await ev(() => { const G = window.__game; G.hour = 10; const R = G.action.rhythm; const it = []; R.interactables((s, x) => it.push(x), () => 1); window.__it = it.map((x) => x.label); it[0]?.act(); }); await frames(30); for (let i = 0; i < 6 && (await ev(() => !!window.__game.dialog)); i++) { await tap('#dlgOpts button'); await frames(4); }
  await frames(20); await snap('w-rhythm'); const busy = await ev(() => !!window.__game.action.rhythm.run); ok('the crank', busy, await ev(() => window.__it)); if (!busy) return;
  await ev(() => { window.__hits = 0; const I = window.__game.input, a = I.pressed.add.bind(I.pressed); I.pressed.add = (k) => { if (k === 'interact') window.__hits++; return a(k); }; }); await tap('#rhythm', 60); ok('a tap anywhere turns it', (await ev(() => window.__hits)) > 0);
};
