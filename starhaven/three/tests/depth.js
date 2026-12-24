// Depth: her borrowed light waking (sparks, and the Houses' gifts at 3, 6, 10, 14); Eclipse glass melted by a ward and
// what it hid painted back (the Library's door, the mural by the North Gate); choices that come back later (the square,
// Rowan's letter); a real arrow (it drops; the next has to be nocked); BEGIN clears what she did last time.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const FILE = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'); const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(250); await page.screenshot({ path: `${out}/depth-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') })).catch(() => ({}));
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(110); } return false; };
  const at = async (x, z) => { await ev(([x, z]) => { const p = SH.actors.player; p.pos.set(x, SH.world.height(x, z), z); }, [x, z]); await page.waitForTimeout(200); };
  const interact = async () => { await ev(() => SH.story.interact()); await page.waitForFunction(() => document.getElementById('dialog').classList.contains('show'), null, { timeout: 8000, polling: 50 }).catch(() => {}); };
  const hub = async (save) => { await page.goto(FILE); await page.waitForTimeout(900); await ev(s => { localStorage.setItem('starhaven3d.save', JSON.stringify(s)); }, save); await page.goto(FILE); await page.waitForTimeout(1100);
    await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpHub'); }); return advance(() => SH.story.step === 'hub' && !SH.story.busy && SH.actors.player.control, 30000); };

  // ---- sparks and the Dawn's gift
  await hub({ hub: { next: 'jumpLib', from: 'ring' }, sparks: { a: 1, b: 1 }, reached: { jumpHub: 1 } });
  check('Two sparks from before: no gift yet, the ward its ordinary size', await ev(() => SH.story.sparkCount() === 2 && SH.T.wardScale === 1));
  const cur = await ev(() => { const t = SH.story.things.find(q => q.id === 'side-cityBoard'); return [t.x, t.z]; }); await at(cur[0], cur[1]); await interact(); await advance(() => !SH.story.busy, 15000);
  const woke = await page.waitForFunction(() => SH.story.sparkCount() === 3 && /DAWN/.test(document.querySelector('#area h2').textContent), null, { timeout: 8000, polling: 50 }).then(() => true).catch(() => false);
  check('A curiosity wakes a spark; the third wakes the Dawn\'s gift: a wider, longer ward', woke && await ev(() => SH.T.wardScale > 1.2), await ev(() => ({ n: SH.story.sparkCount(), area: document.querySelector('#area h2').textContent })));
  await snap('dawn-gift');
  // ---- the mural by the North Gate: a ward melts the glass, then she paints the rest
  await ev(() => { const t = SH.story.things.find(q => q.id === 'puz-alley-look'); const p = SH.actors.player; p.pos.set(t.x, SH.world.height(t.x, t.z), t.z); }); await page.waitForTimeout(200);
  const lookLab = await ev(() => (SH.story.nearest() || {}).label); await interact(); await advance(() => !SH.story.busy, 15000);
  await ev(() => { const t = SH.story.things.find(q => q.id === 'puz-alley-look'), p = SH.actors.player; p.pos.set(t.x + 1.2, SH.world.height(t.x, t.z), t.z); p.yaw = -Math.PI / 2; SH.ash.paintWard(p); });
  const melted = await page.waitForFunction(() => (SH.story.puzzles().alley || 0) === 1, null, { timeout: 8000, polling: 50 }).then(() => true).catch(() => false);
  check('Black glass by the North Gate; her ward melts it', /black glass/.test(lookLab || '') && melted, { lookLab });
  await ev(() => { const t = SH.story.things.find(q => q.id === 'puz-alley-paint'), p = SH.actors.player; p.pos.set(t.x, SH.world.height(t.x, t.z), t.z); }); await page.waitForTimeout(200);
  await ev(() => SH.story.interact()); await advance(() => document.querySelectorAll('#choices .choice').length > 0, 15000); await page.click('#choices .choice:nth-child(3)'); await advance(() => !SH.story.busy, 15000);
  check('She paints the rest of the mural: every star, named; a spark', await ev(() => SH.story.puzzles().alley === 2 && SH.story.puzzles().alleyPick === 3 && SH.story.sparkCount() === 4));
  await snap('mural');
  // ---- a choice that comes back: the square, in Iris's mouth
  await hub({ hub: { next: 'jumpRing', from: 'ash' }, choices: { rowanHonest: 1 }, reached: { jumpHub: 1 } });
  await ev(() => { const n = SH.actors.npcs.find(q => q.id === 'iris'), p = SH.actors.player; p.pos.set(n.pos.x + 1, n.pos.y, n.pos.z); }); await page.waitForTimeout(200); await ev(() => SH.story.interact());
  let heard = false; for (let i = 0; i < 40 && !heard; i++) { heard = await ev(() => /told the Lord of the Dawn to his face/.test(document.getElementById('d-text').textContent)); if (!heard) { await page.mouse.click(422, 330); await page.waitForTimeout(120); } }
  check('What she said in the square comes back, in Iris\'s mouth', heard && await ev(() => SH.flags.rowanHonest === 1));
  await advance(() => !SH.story.busy, 15000);
  // ---- the gifts from the save: six sparks, one more heart
  await hub({ hub: { next: 'jumpLib', from: 'ring' }, sparks: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1 }, reached: { jumpHub: 1 } });
  check('Six sparks in the save: the Tide\'s gift, six hearts', await ev(() => SH.T.hearts === 6 && SH.actors.player.hp === 6));
  // ---- a real arrow: it falls; the next one has to be nocked
  const arrow = await ev(() => { const p = SH.actors.player, X = SH.star.SX; for (const n of SH.actors.npcs) n.hidden = true; p.pos.set(X, SH.world.height(X, 30), 30); p.yaw = Math.PI; SH.cam.snapBehind(); SH.test.step(6, 1 / 60);   /* down the open road: there are houses where she begins */ p.state = 'free'; p.nockT = 0; SH.test.frozen = true; SH.input.held.bow = true; SH.test.step(80, 1 / 60); const drew = p.state === 'bow' && p.draw >= 1; SH.input.held.bow = false; SH.test.step(1, 1 / 60);
    const a = SH.actors.arrows[SH.actors.arrows.length - 1]; if (!a) return { drew }; const y0 = a.pos.y, vy0 = a.vel.y;
    SH.input.held.bow = true; SH.test.step(2, 1 / 60); const blocked = p.state !== 'bow'; SH.input.held.bow = false; SH.test.step(28, 1 / 60); const fell = (y0 + vy0 * 0.5) - a.pos.y;   // straight after the loose: no new draw yet
    SH.input.held.bow = true; SH.test.step(2, 1 / 60); const after = p.state === 'bow'; SH.input.held.bow = false; SH.test.step(2, 1 / 60); SH.test.frozen = false; return { drew, fell: +fell.toFixed(2), blocked, after }; });
  check('A real arrow: in half a second it has fallen over a metre below its line', arrow.drew && arrow.fell > 1.0 && arrow.fell < 1.6, arrow);
  check('...and the next has to come from the quiver before she can draw again', arrow.blocked && arrow.after, arrow);
  // ---- the Library's door
  await page.goto(FILE); await page.waitForTimeout(900); await ev(() => { localStorage.setItem('starhaven3d.save', JSON.stringify({ reached: { jumpLib: 1 } })); }); await page.goto(FILE); await page.waitForTimeout(1100);
  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpLib'); }); await advance(() => SH.story.step === 'lib' && !SH.story.busy && SH.actors.player.control, 60000);
  await ev(() => { SH.lib.lvl = 2; const t = SH.story.things.find(q => q.id === 'puz-lib-look'), p = SH.actors.player; p.pos.set(t.x, SH.lib.LVY[2], t.z); p.yaw = Math.atan2(-(t.x - SH.lib.LX), -t.z) + Math.PI; });
  await ev(() => { const L = SH.lib, a = -2.4, p = SH.actors.player; p.pos.set(L.LX + Math.sin(a) * 7.9, L.LVY[2], Math.cos(a) * 7.9); p.yaw = a; SH.ash.paintWard(p); });
  const libMelt = await page.waitForFunction(() => (SH.story.puzzles().lib || 0) === 1, null, { timeout: 8000, polling: 50 }).then(() => true).catch(() => false);
  await advance(() => !SH.story.busy, 20000);   // Caelum has something to say about her first ward in here
  await ev(() => { const t = SH.story.things.find(q => q.id === 'puz-lib-paint'); if (!t) return; const p = SH.actors.player; p.pos.set(t.x, SH.lib.LVY[2], t.z); }); await page.waitForTimeout(200);
  await interact(); await advance(() => !SH.story.busy, 20000);
  check('On the top gallery, glass over a door: melted, the door painted back, Thane\'s copied page behind it', libMelt && await ev(() => SH.story.puzzles().lib === 2));
  await snap('lib-door');
  // ---- BEGIN: a new story
  await page.goto(FILE); await page.waitForTimeout(1000); await ev(() => { SH.test.fast = true; }); await page.click('#start'); await page.waitForTimeout(800);
  check('BEGIN clears what she did last time (sparks, errands, choices); the chapters stay open', await ev(() => { const s = SH.save.get(); return !s.sparks && !s.choices && !s.puzzles && !!s.reached; }));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
