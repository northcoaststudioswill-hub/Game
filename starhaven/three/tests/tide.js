// Chapter 3, the Tide's Bay, played as a player would: the arrival at Halcyon's pier (the Lord, his cousin, the three
// chains); the open bay; the lighthouse (gulls, then the lamp, then the chain); the sea-cave (wardens, the big one, the
// black glass, the chain); the shallows painted over to the bar, the wreck, its bell; sea-glass for Coral, the bell for
// Brannoc; dying out there brings her back to her last chain; night after the third; up from the pier into the Vault.
// CONTINUE comes back to the bay with everything kept.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const FILE = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'); await page.goto(FILE); await page.waitForTimeout(1200);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(250); await page.screenshot({ path: `${out}/tide-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') })).catch(() => ({}));
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(110); } return false; };
  const free = () => advance(() => !SH.story.busy && SH.actors.player.control && !document.getElementById('dialog').classList.contains('show'), 30000);
  const tp = (x, z, yaw) => ev(([x, z, yaw]) => { const p = SH.actors.player, X = SH.tide.TX; p.pos.set(X + x, SH.world.height(X + x, z), z); if (yaw != null) p.yaw = yaw; SH.cam.snapBehind(); }, [x, z, yaw]);
  const use = async (x, z) => { if (x != null) await tp(x, z); await page.waitForTimeout(200); const lab = await ev(() => (SH.story.nearest() || {}).label || ''); await ev(() => SH.story.interact()); await page.waitForTimeout(200); await free(); return lab; };
  const useId = async id => { const t = await ev(id => { const t = SH.story.things.find(q => q.id === id); return t && [t.x - SH.tide.TX, t.z]; }, id); if (!t) return ''; return use(t[0], t[1]); };
  const clear = async () => { for (let i = 0; i < 80; i++) { const st = await ev(() => ({ f: !!SH.tide.fight, live: SH.tide.foes.filter(w => !w.dead).length })); if (!st.f) return true;
      await ev(() => { const p = SH.actors.player; p.hp = 9; p.inv = 2; for (const w of SH.tide.foes) if (!w.dead && w.state !== 'rise' && w.state !== 'climb') { w.yaw = Math.atan2(p.pos.x - w.pos.x, p.pos.z - w.pos.z) + Math.PI; SH.actors.hurtWolf(w, 9, 0, 1, { fin: true }); if (w.state === 'shattered') w.broken = true; } }); await page.waitForTimeout(250); } return ev(() => !SH.tide.fight); };
  const win = async (k, x, z) => { await tp(x, z); await page.waitForTimeout(600); const f = await ev(k => SH.tide.fight && SH.tide.fight.k === k, k); const ok = await clear(); await free(); return f && ok && await ev(k => SH.tide.won(k), k); };

  await ev(() => { localStorage.removeItem('starhaven3d.save'); SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpTide'); });
  await page.waitForTimeout(2500); await snap('arrival');
  await advance(() => SH.story.step === 'tide' && !SH.story.busy && SH.actors.player.control, 90000);
  check('Chapter 3 opens on Halcyon\'s pier; the one she is closest to beside her', await ev(() => SH.world.inTide(SH.actors.player.pos.x) && SH.actors.npcs.some(n => n.follow && !n.hidden)));
  check('The goal: the Vault\'s three chains', await ev(() => /three chains · 0 of 3/.test(document.getElementById('goal').textContent)));
  check('The marker points somewhere', await ev(() => !!SH.hud.target()));
  await snap('pier');
  await tp(-120, 0, -Math.PI / 2); await snap('city');
  check('The sea holds her back; the pier and the canal bridges do not', await ev(() => { const X = SH.tide.TX; return SH.world.blocked(X - 60, 0) && !SH.world.blocked(X - 95, 0) && !SH.world.blocked(X - 125, -13.5) && SH.world.blocked(X - 130, -13.5); }));
  // the lighthouse
  check('The lighthouse: gulls come up', await win('lighthouse', -14, 158));
  await snap('lighthouse');
  check('...then she lights the lamp', /LIGHT the lamp/.test(await useId('t-lamp')) && await ev(() => SH.tide.flag('lit', 'lamp')));
  const y0 = await ev(() => SH.tide.vaultY());
  check('...and looses the first chain; the Vault comes down', /LOOSE/.test(await useId('t-chain-lighthouse')) && await ev(y0 => SH.tide.freed('lighthouse') && SH.tide.vaultY() < y0, y0));
  // the cave
  check('The sea-cave: three waves, the big warden last', await win('cave', 141, 30));
  check('...the black glass burned off the anchor', /BURN/.test(await useId('t-glass')));
  await useId('t-chain-cave'); check('...the second chain', await ev(() => SH.tide.freedCount() === 2));
  await snap('cave');
  // dying out here
  await ev(() => { const p = SH.actors.player; p.pos.x += 30; p.hp = 1; p.inv = 0; SH.actors.hurtPlayer(0, 1); });
  await page.waitForTimeout(500); await free();
  check('Falling in a fight brings her back where she last freed a chain, whole', await ev(() => { const p = SH.actors.player, cp = SH.tide.state().cp; return p.hp === SH.T.hearts && Math.hypot(p.pos.x - SH.tide.TX - cp.x, p.pos.z - cp.z) < 1 && SH.story.step === 'tide'; }));
  // the shallows to the bar
  check('The bar: deep water she cannot cross (only the edges can be waded)', await ev(() => { const B = SH.tide.BRIDGES[1], T = SH.tide; return SH.world.blocked(T.TX + (B.a[0] + B.b[0]) / 2, (B.a[1] + B.b[1]) / 2) && !SH.world.blocked(T.TX + B.a[0] + 3.4 + 1.0, B.a[1]); }));
  for (let i = 0; i < 5; i++) await useId('t-b-b' + i);
  check('Five bridges painted, shallow to shallow', await ev(() => SH.tide.BRIDGES.every(b => SH.tide.flag('bridged', b.id))));
  const walk = await ev(() => { const T = SH.tide, X = T.TX; for (const b of T.BRIDGES) for (let k = 0; k <= 10; k++) { const x = X + b.a[0] + (b.b[0] - b.a[0]) * k / 10, z = b.a[1] + (b.b[1] - b.a[1]) * k / 10; if (SH.world.blocked(x, z)) return [x - X, z]; } return true; });
  check('...and she can walk the whole way over them', walk === true, { walk });
  await tp(29, -52, 0); await snap('bridges');
  check('The wreck: wardens out of the sand', await win('wreck', 30, -46));
  await useId('t-bell'); check('Brannoc\'s bell, by the keel', await ev(() => SH.tide.flag('got', 'bell')));
  // the sea-glass, all of it, then Coral and Brannoc
  for (let i = 0; i < 8; i++) await useId('t-g' + i);
  check('All eight pieces of sea-glass', await ev(() => SH.tide.GLASS.every((q, i) => SH.tide.flag('glass', i))));
  const talk = async id => { await ev(id => { const n = SH.actors.npcs.find(q => q.id === id), p = SH.actors.player; p.pos.set(n.pos.x - 1.4, n.pos.y, n.pos.z); }, id); await page.waitForTimeout(200); const l = await ev(() => (SH.story.nearest() || {}).label || ''); await ev(() => SH.story.interact()); await free(); return l; };
  await talk('coral'); await talk('brannoc');
  check('Coral\'s sea-glass and Brannoc\'s bell each wake a spark', await ev(() => { const sp = SH.save.get().sparks || {}; return sp['tide:glass'] === 1 && sp['tide:bell'] === 1; }));
  // the canal-keeper's sea-gate
  await talk('keeper'); const sl = await useId('t-sluice'); await talk('keeper');
  check('The keeper\'s sea-gate: burned clear of glass, and a spark', /sea-gate/.test(sl) && await ev(() => (SH.save.get().sparks || {})['tide:sluice'] === 1), { sl });
  // the third chain, night, and the way up
  await useId('t-chain-wreck');
  check('The feast: a toast at the Lord\'s table, kept', await ev(() => !!(SH.save.get().choices || {}).tideToast));
  check('The third chain: night falls; the goal is the pier', await ev(() => SH.tide.freedCount() === 3 && SH.story.step === 'tideNight' && /pier/.test(document.getElementById('goal').textContent)));
  await page.waitForTimeout(1500); await snap('night');
  // continue comes back to the bay at night
  await page.goto(FILE); await page.waitForTimeout(1100); await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; }); await page.click('#continue').catch(() => {});
  const back = await advance(() => SH.story.step === 'tideNight' && !SH.story.busy && SH.actors.player.control, 40000);
  check('CONTINUE comes back to the bay at night, the chains still loose', back && await ev(() => SH.tide.freedCount() === 3 && SH.story.things.some(t => t.id === 't-up')));
  await useId('t-up');
  const up = await advance(() => SH.story.step === 'vault' && !SH.story.busy, 60000);
  check('From the end of the pier, up into the Vault', up && await ev(() => SH.vault.floor === 0));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
