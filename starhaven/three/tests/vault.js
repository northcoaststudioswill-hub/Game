// Chapter 3, the Hanging Vault, played through as a player would: the bridge over the flooded hall; the hall's wardens
// (a front cut turned on the shield, a ward boils them); the cistern (sealed until won), the chart and a shell key;
// the shell door; up the stair; the gardens' bridges, the gulls, the glasshouse and the gull's eye; the Warden
// Captain; the Tide paint from its chest; the paint switched on the D-pad; the dry channel filled and crossed; back
// down for the alcove's chest past the first floor's dry channel. CONTINUE comes back to the Vault.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const FILE = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'); await page.goto(FILE); await page.waitForTimeout(1200);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(250); await page.screenshot({ path: `${out}/vault-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') })).catch(() => ({}));
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(110); } return false; };
  const free = () => advance(() => !SH.story.busy && SH.actors.player.control && !document.getElementById('dialog').classList.contains('show'), 30000);
  const tp = (x, z, yaw) => ev(([x, z, yaw]) => { const p = SH.actors.player, X = SH.vault.X0 + SH.vault.floor * SH.vault.DX; p.pos.set(X + x, 0, z); if (yaw != null) p.yaw = yaw; SH.cam.snapBehind(); }, [x, z, yaw]);
  const use = async (x, z) => { await tp(x, z); await page.waitForTimeout(200); const lab = await ev(() => (SH.story.nearest() || {}).label || ''); await ev(() => SH.story.interact()); await page.waitForTimeout(200); await free(); return lab; };
  const clear = async () => { for (let i = 0; i < 60 && await ev(() => !!SH.vault.sealed); i++) { await ev(() => { const p = SH.actors.player; p.hp = 9; p.inv = 2; for (const w of SH.vault.foes) if (!w.dead && w.state !== 'rise' && w.state !== 'climb') { w.yaw = Math.atan2(p.pos.x - w.pos.x, p.pos.z - w.pos.z) + Math.PI; SH.actors.hurtWolf(w, 9, 0, 1, { fin: true }); if (w.state === 'shattered') w.broken = true; } }); await page.waitForTimeout(250); } return ev(() => !SH.vault.sealed); };

  await ev(() => { localStorage.removeItem('starhaven3d.save'); SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpVault'); });
  await advance(() => SH.story.step === 'vault' && !SH.story.busy && SH.actors.player.control, 60000);
  check('Chapter 3 opens at the Vault, the one she is closest to beside her', await ev(() => SH.vault.floor === 0 && !!SH.story.vaultMate && !SH.story.vaultMate.hidden));
  await snap('gate');
  // the hall: a gap; paint the bridge; cross
  check('The flooded hall: a gap of sea she cannot cross', await ev(() => SH.world.blocked(SH.vault.X0, 19.5)));
  const mark = () => ev(() => { const q = SH.vault.goalPoint(), X = SH.vault.X0 + SH.vault.floor * SH.vault.DX; return q && [+(q.x - X).toFixed(1), +q.z.toFixed(1)]; });
  const isAt = (m, x, z) => !!m && Math.abs(m[0] - x) < 0.2 && Math.abs(m[1] - z) < 0.2;
  { const m = await mark(); check('Marker: where the first bridge is painted, not through the wall', isAt(m, 0, 16.6), m); }
  const bl = await use(0, 16.6); check('PAINT a bridge across it', /PAINT a bridge/.test(bl) && await ev(() => !SH.world.blocked(SH.vault.X0, 19.5)), { bl });
  // the hall's wardens: a cut on the shield turns aside; a ward boils one
  await tp(0, 23, 0); await page.waitForTimeout(600);
  check('Past the bridge the room seals; two drowned wardens rise', await ev(() => !!SH.vault.sealed && SH.vault.foes.filter(w => w.kind === 'drowned').length === 2));
  await page.waitForTimeout(900); await snap('wardens');
  const front = await ev(() => { const w = SH.vault.foes.find(q => !q.dead), p = SH.actors.player; w.state = 'stalk'; w.yaw = Math.atan2(p.pos.x - w.pos.x, p.pos.z - w.pos.z); const hp = w.hp, dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz); const ok = SH.actors.hurtWolf(w, 1, dx / d, dz / d, {}); return { ok, hp, now: w.hp }; });
  check('A cut from the front rings off its shield', front.ok === false && front.now === front.hp, front);
  const boil = await ev(() => { const w = SH.vault.foes.find(q => !q.dead), p = SH.actors.player; p.state = 'free'; p.ink = 4; p.pos.set(w.pos.x, 0, w.pos.z - 2.4); p.yaw = 0; w.state = 'stalk'; const hp = w.hp; SH.paint.i = 0; SH.ash.paintWard(p); return hp; });
  const boiled = await page.waitForFunction(h => SH.vault.foes.some(w => w.hp < h || w.state === 'stuck'), boil, { timeout: 6000, polling: 50 }).then(() => true).catch(() => false);
  check('A ward in its way boils it', boiled);
  check('Both down, the water falls from the doors', await clear());
  await tp(0, 29); { const m = await mark(); check('Marker: on through the atrium toward the cistern', isAt(m, -9, 40), m); }
  // the cistern: sealed fight, then the chart and the key
  await tp(-12, 40, -Math.PI / 2); await page.waitForTimeout(500);
  check('The cistern seals: wardens and a glass gull', await ev(() => !!SH.vault.sealed && SH.vault.foes.length === 3));
  check('...and is won', await clear());
  { const m = await mark(); check('Marker: the key\'s own chest', isAt(m, -19.5, 35.7), m); }
  const c1 = await use(-19.5, 42.1); check('The chart, held up', /OPEN the chest/.test(c1) && await ev(() => SH.vault.has('chart')), { c1 });
  await use(-19.5, 35.7); check('A shell key', await ev(() => (SH.vault.state().keys || 0) === 1));
  { const m = await mark(), g = await ev(() => document.getElementById('goal').textContent); check('With the key: goal and marker turn to the shell door', /shell door/.test(g) && isAt(m, -9, 40), { m, g }); }
  check('Across the dry channel, a chest she cannot reach yet', await ev(() => SH.world.blocked(SH.vault.X0 - 18, 45.8)));
  // the shell door and the stair up
  const dl = await use(7.9, 40); check('The shell key opens the shell door', /shell door/.test(dl) && await ev(() => !SH.world.blocked(SH.vault.X0 + 9, 40)), { dl });
  await tp(16, 40); await page.waitForTimeout(200); await ev(() => { const t = SH.story.nearest(); if (t) SH.story.interact(); }); await advance(() => SH.vault.floor === 1 && !SH.story.busy, 20000);
  check('Up the stair: the Drifting Gardens', await ev(() => SH.vault.floor === 1));
  await snap('gardens');
  // the gardens: bridges, gulls, the glasshouse and the gull's eye
  await use(0, 7); await tp(0, 13); await use(0, 20); await tp(0, 26, 0); await page.waitForTimeout(400);
  check('Two bridges painted; the orchard seals, glass gulls come up', await ev(() => !!SH.vault.sealed && SH.vault.foes.length === 3));
  check('...and are shattered and burned', await clear());
  await use(6, 30); await tp(12, 30, Math.PI / 2); await page.waitForTimeout(400); await clear();
  await use(18.4, 31.5); check('The glasshouse: the gull\'s eye', await ev(() => SH.vault.has('compass')));
  // the Warden Captain, then the Tide paint where he stood
  await use(0, 35); await tp(0, 43, 0); await page.waitForTimeout(500);
  check('The hall at the end: the Warden Captain, his name and bar', await ev(() => SH.vault.foes.some(w => w.kind === 'captain') && document.getElementById('boss').classList.contains('on')));
  await page.waitForTimeout(700); await snap('captain');
  check('...brought down', await clear());
  const tl = await use(0, 51.7); check('The Tide\'s paint, from the chest where he stood', /OPEN the chest/.test(tl) && await ev(() => SH.vault.has('tide') && SH.paint.list.includes('tide')), { tl });
  await snap('tide');
  // switch with the D-pad (as a controller would) and fill the dry channel
  await ev(() => { SH.paint.i = 0; SH.paint.cycle(1); });
  check('The D-pad switches to the Tide paint', await ev(() => SH.paint.current() === 'tide'));
  await tp(0, 53.6, 0); await ev(() => { const p = SH.actors.player; p.state = 'free'; p.ink = 4; SH.paint.cast(p); });
  check('A Tide stroke across the dry channel fills it; the stones rise', await ev(() => !SH.world.blocked(SH.vault.X0 + SH.vault.DX, 56.5)));
  // ride the tide
  const ride = await ev(() => { const p = SH.actors.player; p.pos.set(SH.vault.X0 + SH.vault.DX, 0, 45); p.yaw = 0; p.state = 'free'; p.control = true; SH.paint.cast(p); const z0 = p.pos.z; SH.test.frozen = true; SH.test.step(30, 1 / 60); SH.test.frozen = false; return p.pos.z - z0; });
  check('She rides her own Tide stroke', ride > 2, { ride: +ride.toFixed(2) });
  // back down for the first floor's alcove
  await tp(0, 1.5); await page.waitForTimeout(200); await ev(() => SH.story.interact()); await advance(() => SH.vault.floor === 0 && !SH.story.busy, 20000);
  await tp(-18, 43.6, 0); await ev(() => { const p = SH.actors.player; p.state = 'free'; p.ink = 4; SH.paint.i = SH.paint.list.indexOf('tide'); SH.paint.cast(p); });
  check('Back down: the first floor\'s dry channel fills too', await ev(() => !SH.world.blocked(SH.vault.X0 - 18, 45.8)));
  await use(-18, 49.7); check('...and the alcove\'s chest is hers (a spark)', await ev(() => (SH.save.get().sparks || {})['vault:f1spark'] === 1));
  // the third floor: the Sunken Library
  await ev(() => SH.vault.enter(1, [0, 61.6, 0])); await use(0, 63.0); await advance(() => SH.vault.floor === 2 && !SH.story.busy, 20000);
  check('Up into the Sunken Library', await ev(() => SH.vault.floor === 2));
  await snap('library');
  await use(0, 6); await tp(0, 14, 0); await page.waitForTimeout(700);
  check('The walkway over the drops: three wardens in a line', await ev(() => !!SH.vault.sealed && SH.vault.foes.length === 3));
  await page.waitForTimeout(900);
  const washed = await ev(() => { const p = SH.actors.player; const X = SH.vault.X0 + 2 * SH.vault.DX; p.pos.set(X - 1.2, 0, 18); p.yaw = Math.PI / 2; p.state = 'free'; p.ink = 4; p.control = true; SH.paint.i = SH.paint.list.indexOf('tide');
    for (const w of SH.vault.foes) { w.state = 'stalk'; w.st = w.t; w.pos.x = X + 0.4; w.pos.z = 18; w.yaw = -Math.PI / 2; break; } SH.paint.cast(p); SH.test.frozen = true; SH.test.step(90, 1 / 60); SH.test.frozen = false; return SH.vault.foes.filter(w => w.state === 'fall' || w.dead).length; });
  check('A Tide stroke across the walkway washes one into the drop', washed >= 1, { washed });
  check('...and the rest go down', await clear());
  await use(-8, 27.5); check('A spark on the shelf by the stair-foot', await ev(() => (SH.save.get().sparks || {})['vault:f3spark'] === 1));
  await tp(-3, 39, -Math.PI / 2); await ev(() => { const p = SH.actors.player; p.state = 'free'; p.ink = 4; SH.paint.i = SH.paint.list.indexOf('tide'); SH.paint.cast(p); });
  check('A Tide stroke turns the water-wheel door', await ev(() => !SH.world.blocked(SH.vault.X0 + 2 * SH.vault.DX - 9, 39)));
  const ink0 = await ev(() => SH.T.inkMax); await use(-19.5, 42.5);
  check('The ink pearl: one more stroke, for good', await ev(i => SH.T.inkMax === i + 1, ink0), { ink0 });
  await use(-19.5, 33.7);
  await tp(14, 39, Math.PI / 2); await page.waitForTimeout(600);
  check('The map room seals: gulls and a warden', await ev(() => !!SH.vault.sealed && SH.vault.foes.length === 3));
  check('...won', await clear());
  await use(17.4, 41.5); await use(17.9, 39);
  check('A shell key from the map room opens the seal vault', await ev(() => !SH.world.blocked(SH.vault.X0 + 2 * SH.vault.DX + 19, 39)));
  await tp(20.6, 39, Math.PI / 2); await ev(() => { const p = SH.actors.player; p.state = 'free'; p.ink = 4; SH.paint.cast(p); });
  check('Its channel filled, the way across', await ev(() => !SH.world.blocked(SH.vault.X0 + 2 * SH.vault.DX + 23, 39)));
  await use(27.4, 38.1); check('The Drowned Lord\'s seal', await ev(() => SH.vault.has('seal')));
  await snap('seal');
  const gl = await use(0, 46.9); check('The seal opens the great door', /great door/.test(gl) && await ev(() => !SH.world.blocked(SH.vault.X0 + 2 * SH.vault.DX, 48)), { gl });
  await tp(0, 52, 0); await snap('great-door');
  // falling in the Vault brings her back to her last spring, not anywhere else in the world
  await ev(() => { const p = SH.actors.player; p.hp = 1; p.inv = 0; SH.actors.hurtPlayer(0, 1); }); await page.waitForTimeout(400); await free();
  check('Falling in the Vault brings her back inside it, whole', await ev(() => SH.world.inVault(SH.actors.player.pos.x) && SH.actors.player.hp === SH.T.hearts && SH.story.step === 'vault'));
  // the one beside her opens a room no one else could (by default, Caelum, on the top floor); another's stays shut
  const shut = await ev(() => { const X = SH.vault.X0; return SH.world.blocked(X + 3.5, 25); });
  // the top: the Tidecaller
  await ev(() => SH.vault.enter(2, [0, 53.6, 0])); await use(0, 54.6); await advance(() => SH.vault.floor === 3 && !SH.story.busy, 20000);
  check('Up the stair: the throne in the clouds', await ev(() => SH.vault.floor === 3));
  const mdl = await use(-2.9, 4); check('Caelum holds the broken floor: his room, and a keepsake', /broken floor/.test(mdl) && await ev(() => !SH.world.blocked(SH.vault.X0 + 3 * SH.vault.DX - 4, 4)), { mdl });
  await use(-10.4, 3.1); check('...a spark, and a star-chart with every light still in it', await ev(() => (SH.save.get().sparks || {})['vault:mCaelumC'] === 1));
  check('Garrick\'s cracked wall stays shut without him', shut);
  await tp(0, 14, 0);
  const until = (f, ms) => page.waitForFunction(f, null, { timeout: ms || 20000, polling: 100 }).then(() => true).catch(() => false);
  await until(() => { const w = SH.vault.foes.find(q => q.kind === 'tidecaller'); return w && w.state === 'stalk'; });
  const boss = () => ev(() => { const w = SH.vault.foes.find(q => q.kind === 'tidecaller'); return w && { st: w.state, stage: w.stage, hp: w.hp, sh: w.shield, gems: w.gems, minions: SH.vault.foes.filter(q => q !== w && !q.dead).length }; });
  let bs = await boss(); check('The Tidecaller rises, calls up two wardens, and hides in the sea', bs && bs.minions === 2 && bs.sh && await ev(() => document.getElementById('boss').classList.contains('on')), bs);
  await snap('tidecaller');
  const hitBoss = (o) => ev(o => { const w = SH.vault.foes.find(q => q.kind === 'tidecaller'), p = SH.actors.player; p.hp = 9; p.inv = 2; return SH.actors.hurtWolf(w, 3, 0, 1, o); }, o || {});
  check('While they stand, cuts ring off his shell', (await hitBoss()) === false);
  await ev(() => { for (const q of SH.vault.foes) if (q.kind !== 'tidecaller' && !q.dead) { q.state = 'stalk'; q.yaw = 0; SH.actors.hurtWolf(q, 9, 0, 1, { fin: true }); } });
  await until(() => !SH.vault.foes.find(q => q.kind === 'tidecaller').shield);
  for (let i = 0; i < 8 && ((await boss()).stage === 1); i++) { await hitBoss(); await page.waitForTimeout(150); }
  await until(() => { const w = SH.vault.foes.find(q => q.kind === 'tidecaller'); return w.stage === 2 && w.state === 'stalk'; }); bs = await boss();
  check('Stage two: the walls fall away, gulls come, the sea is thrown at her', bs.stage === 2 && await ev(() => SH.vault.foes.some(q => q.kind === 'glassling' && !q.dead) && (SH.vault.built[3].walls.throne || []).every(m => !m.visible)), bs);
  const orbs = await until(() => SH.vault.foes.find(q => q.kind === 'tidecaller').orbs.length > 0, 15000) ? 1 : 0;
  check('...a ring where it will land', orbs > 0, { orbs });
  await snap('stage2');
  for (let i = 0; i < 8 && ((await boss()).stage === 2); i++) { await hitBoss(); await page.waitForTimeout(150); }
  await until(() => { const w = SH.vault.foes.find(q => q.kind === 'tidecaller'); return w.stage === 3 && w.state === 'kneel'; }); bs = await boss();
  check('Stage three: he kneels in a shell no blade reaches', bs.stage === 3 && bs.st === 'kneel' && (await hitBoss()) === false, bs);
  for (let i = 0; i < 3; i++) { await hitBoss({ arrow: true }); await page.waitForTimeout(200); }
  await advance(() => !SH.story.busy && SH.vault.foes.every(q => q.dead) && !SH.vault.sealed, 40000);
  check('Three arrows put out his crown; the one beside her makes the opening; he falls', await ev(() => SH.vault.foes.every(q => q.dead) && SH.story.things.some(t => t.id === 'v-half')));
  await snap('throne');
  let reloaded = false; page.once('framenavigated', () => { reloaded = true; });
  await tp(0, 30.2); await page.waitForTimeout(200); await ev(() => SH.story.interact());
  const rode = await advance(() => SH.flight.on, 30000); check('The half of the oldest text; the Vault falls; she rides the sea down round it', rode);
  await page.waitForTimeout(1500); await snap('falling');
  const pier = await advance(() => SH.story.step === 'tideEnd' && !SH.flight.on, 60000); await page.waitForTimeout(600); await snap('found-out');
  check('...down to the pier, where the Lord of the Tide is waiting', pier && await ev(() => SH.world.inTide(SH.actors.player.pos.x) && SH.actors.npcs.some(n => n.id === 'tidelord' && !n.hidden)));
  await advance(() => reloaded, 120000);
  check('A choice on the pier, kept; the morning after', reloaded && await ev(() => SH.save.get().vault.has.half === 1 && !!(SH.save.get().choices || {}).tideEnd));
  // the morning after: CONTINUE comes back to the bay, the Vault's sunken half in the middle of it
  await page.goto(FILE); await page.waitForTimeout(1100); await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; }); await page.click('#continue').catch(() => {});
  const back = await advance(() => SH.story.step === 'tideAfter' && !SH.story.busy && SH.actors.player.control, 60000);
  check('CONTINUE comes back to the bay the morning after, what she found kept', back && await ev(() => SH.vault.has('tide') && SH.vault.has('half') && SH.tide.after && !SH.tide.vaultG.visible));
  await snap('morning');
  const T = await ev(() => { const T = SH.tide, c = T.CURRENTS[0]; return { a: c.a, b: c.b, mid: SH.world.blocked(T.TX + (c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2) }; });
  check('A current runs from the pier out over the water to the wreck', T.mid === false, T);
  const rode2 = await ev(() => { const T = SH.tide, c = T.CURRENTS[0], p = SH.actors.player; p.pos.set(T.TX + c.a[0] + 4, 0.15, c.a[1] - 0.2); p.yaw = Math.atan2(c.b[0] - c.a[0], c.b[1] - c.a[1]); p.state = 'free'; p.control = true; const x0 = p.pos.x; SH.test.frozen = true; SH.test.step(60, 1 / 60); SH.test.frozen = false; return p.pos.x - x0; });
  check('...and it carries her', rode2 > 4, { rode2: +rode2.toFixed(1) });
  const leftN = await ev(() => SH.vault.chestsLeft().length);
  for (const id of await ev(() => SH.story.things.filter(t => /^t-left-/.test(t.id)).map(t => t.id))) { await ev(id => { const t = SH.story.things.find(q => q.id === id), p = SH.actors.player; p.pos.set(t.x, SH.world.height(t.x, t.z), t.z); }, id); await page.waitForTimeout(150); await ev(() => SH.story.interact()); await free(); }
  check('The chests she missed lie on the sunken half, and are hers', leftN > 0 && await ev(() => SH.vault.chestsLeft().length === 0), { leftN });
  await snap('sunken');
  reloaded = false; page.once('framenavigated', () => { reloaded = true; });
  await free(); await ev(() => { const p = SH.actors.player; p.pos.set(SH.tide.TX - 80, 0.9, 0); }); await page.waitForTimeout(300);
  console.log('   at the pier:', JSON.stringify(await ev(() => ({ near: (SH.story.nearest() || {}).label, busy: SH.story.busy, step: SH.story.step })))); await ev(() => SH.story.interact());
  const endCard = await advance(() => document.getElementById('page').classList.contains('show') && /END OF CHAPTER 3/.test(document.querySelector('#page h3').textContent), 90000);
  check('BOARD the ship: Iris\'s threads, and the end of Chapter 3', endCard || reloaded, endCard ? null : await ev(() => ({ step: SH.story.step, busy: SH.story.busy, d: document.getElementById('d-text').textContent.slice(0, 60), pg: document.getElementById('page').classList.contains('show'), fade: document.getElementById('fade').className, err: (SH.errors || []).slice(-2) })).catch(e => String(e)));
  await advance(() => reloaded, 30000);
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
