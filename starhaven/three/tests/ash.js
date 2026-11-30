// The Interlude, the Ash Yard, played through: the wisps (and an ember cut back), the bridge painted, the brutes (a
// front cut turned aside, a ward that burns one, a wheel kick out of a cartwheel), the second bridge, the Warden
// (its armour, stripped by a charge through a ward), and the ending. Screenshots of each in the folder given.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push([name, !!ok]); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(250); await page.screenshot({ path: `${out}/ash-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const until = async (f, ms, a) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f, a).catch(() => false)) return true; await page.waitForTimeout(100); } return false; };
  // tap through talk and pages until the condition holds
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (await ev(cond).catch(() => false)) return true;
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  const tp = (lx, z, yaw) => ev(([lx, z, yaw]) => { const p = SH.actors.player; p.pos.set(SH.ash.AX + lx, 0, z); p.yaw = yaw || 0; p.vx = p.vz = 0; SH.cam.snapBehind(); }, [lx, z, yaw]);
  const foes = () => ev(() => SH.actors.wolves.filter(w => w.kind && !w.dead).map(w => ({ kind: w.kind, hp: w.hp, state: w.state })));

  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpAsh'); });
  await advance(() => SH.ash.armed && !SH.story.busy, 60000);
  check('The Interlude opens in the Ash Yard, armed', await ev(() => SH.story.step === 'ash' && SH.world.inAsh(SH.actors.player.pos.x) && SH.ash.built));
  await snap('arrive');

  // ---- the first yard: two wisps
  await tp(0, -12); await until(() => SH.ash.zoneOn && SH.ash.zoneOn.id === 'a', 5000);
  await page.waitForTimeout(1500); await snap('wisps');
  check('Walking in wakes two wisps out of the ash', (await foes()).filter(f => f.kind === 'wisp').length === 2);
  // an ember, cut back: make one wisp fire now, and strike as it arrives
  await ev(() => { const w = SH.actors.wolves.find(q => q.kind === 'wisp' && !q.dead); w.fireT = -1; });
  const fired = await until(() => SH.ash.bolts.length > 0, 6000);
  if (fired) { await until(() => { const p = SH.actors.player, b = SH.ash.bolts[0]; return !b || Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z) < 2.6; }, 4000);
    await ev(() => { const p = SH.actors.player, b = SH.ash.bolts[0]; if (b) p.yaw = Math.atan2(b.pos.x - p.pos.x, b.pos.z - p.pos.z); p.inv = 2; SH.input.press('attack'); }); }
  // sent back, it flies at the wisp: seen in the air, or a wisp hurt, or one gone (a returned ember can kill it outright)
  check('A cut sends an ember back at the wisp', fired && await until(() => SH.ash.bolts.some(b => b.friendly) || SH.actors.wolves.some(w => w.kind === 'wisp' && (w.hp < w.maxHp || w.dead)) || SH.actors.wolves.filter(w => w.kind === 'wisp' && !w.dead).length < 2, 1500));
  await ev(() => { for (const w of SH.actors.wolves) if (w.kind === 'wisp' && !w.dead) SH.actors.hurtWolf(w, 9, 0, 1, { special: 'rise' }); });
  await advance(() => SH.story.things.find(t => t.id === 'ashspot0') && !SH.story.things.find(t => t.id === 'ashspot0').hidden && !SH.story.busy, 60000);
  check('The yard quiet, Caelum shows her the lines of the old bridge', await ev(() => !SH.story.things.find(t => t.id === 'ashspot0').hidden));

  // ---- the bridge: PAINT by the lines
  await tp(0, 0.2); await page.waitForTimeout(300);
  check('By the lines, the PAINT button shows and is ready', await ev(() => document.body.classList.contains('can-paint') && !document.querySelector('.btn[data-act="paint"]').classList.contains('off')));
  await page.keyboard.press('q'); await page.waitForTimeout(800); await snap('painting-bridge');
  await advance(() => SH.ash.PITS[0].painted && SH.flags.canPaint && !SH.story.busy, 60000);
  check('She paints a bridge of light, and learns to paint wards', await ev(() => SH.ash.PITS[0].painted && SH.flags.canPaint));
  await tp(0, 1, 0); await ev(() => { SH.input.script = { x: 0, y: 1 }; }); await until(() => SH.actors.player.pos.z > 8.5, 10000); await ev(() => { SH.input.script = null; });
  check('She walks across the painted bridge', await ev(() => SH.actors.player.pos.z > 8.5), await ev(() => SH.actors.player.pos.z));
  await snap('bridge');

  // ---- the second yard: brutes behind their doors
  await tp(0, 14); await until(() => SH.ash.zoneOn && SH.ash.zoneOn.id === 'b', 5000); await page.waitForTimeout(1300);
  check('The yard seals behind her, and two brutes rise', await ev(() => SH.ash.SEALS[0].on && SH.ash.SEALS[1].on) && (await foes()).filter(f => f.kind === 'brute').length === 2);
  await snap('brutes');
  // a cut at the door is turned aside
  let r = await ev(() => { const w = SH.actors.wolves.find(q => q.kind === 'brute' && !q.dead), p = SH.actors.player; w.state = 'walk'; const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z; w.yaw = Math.atan2(dx, dz); const hp = w.hp; const ok = SH.actors.hurtWolf(w, 1, -dx / Math.hypot(dx, dz), -dz / Math.hypot(dx, dz), {}); return { ok, hp, now: w.hp }; });
  check('A cut at a brute\'s door is turned aside', r.ok === false && r.now === r.hp, r);
  // a ward in a brute's path burns it
  r = await ev(() => { const w = SH.actors.wolves.find(q => q.kind === 'brute' && !q.dead), p = SH.actors.player; p.pos.set(w.pos.x, 0, w.pos.z - 4.6); p.yaw = 0; p.state = 'free'; p.ink = 3; w.state = 'walk'; w.st = w.t; return w.hp; });
  await ev(() => SH.input.press('paint')); await page.waitForTimeout(150); await snap('ward');
  const burned = await until(h => SH.actors.wolves.some(q => q.kind === 'brute' && (q.hp < h || q.dead)), 6000, r);
  check('A painted ward burns the brute that walks into it', burned, { ink: await ev(() => SH.actors.player.ink) });
  // a wheel kick straight out of a cartwheel hits all round
  r = await ev(() => { const p = SH.actors.player, bs = SH.actors.wolves.filter(q => q.kind === 'brute' && !q.dead); bs.forEach((w, i) => { w.pos.set(p.pos.x + (i ? 1.6 : -1.6), 0, p.pos.z + 0.3); w.state = 'walk'; w.yaw = 0; }); p.inv = 3; p.state = 'free'; p.lastDodge = { style: 'cart', t: p.t }; SH.input.press('attack'); return bs.map(w => w.hp); });
  await page.waitForTimeout(500); await snap('wheel-kick');
  const after = await ev(() => SH.actors.wolves.filter(q => q.kind === 'brute').map(w => w.hp));
  check('A WHEEL KICK straight out of a cartwheel lands on brutes either side, through their doors', after.filter((h, i) => h < r[i]).length >= Math.min(2, r.length), { before: r, after });
  // clear both waves
  for (let i = 0; i < 2; i++) { await ev(() => { for (const w of SH.actors.wolves) if (w.kind && !w.dead) SH.actors.hurtWolf(w, 20, 0, 1, { special: 'star' }); }); await page.waitForTimeout(1800); }
  await advance(() => SH.story.things.find(t => t.id === 'ashspot1') && !SH.story.things.find(t => t.id === 'ashspot1').hidden && !SH.story.busy, 60000);
  check('Both waves down, the walls of ash fall', await ev(() => !SH.ash.SEALS[0].on && !SH.ash.SEALS[1].on && SH.ash.ZONES[1].done));
  await tp(-5, 33.2); await page.waitForTimeout(300); await page.keyboard.press('q');
  await advance(() => SH.ash.PITS[1].painted && !SH.story.busy, 60000);
  check('The second bridge is painted', await ev(() => SH.ash.PITS[1].painted));

  // ---- the Warden
  await tp(-5, 44.5); await until(() => SH.ash.warden, 5000); await tp(0, 48, 0); await until(() => SH.ash.warden.state !== 'sleep', 5000); await advance(() => !SH.story.busy, 5000);
  await page.waitForTimeout(1500); await snap('warden');
  check('The Ash Warden wakes, with its name and bar', await ev(() => SH.ash.warden.aggro && document.getElementById('boss').classList.contains('on')));
  await ev(() => { const w = SH.ash.warden; SH.actors.hurtWolf(w, w.hp - Math.floor(w.maxHp / 2) + 0, 0, 1, { fin: true }); });
  await page.waitForTimeout(600);
  r = await ev(() => { const w = SH.ash.warden, hp = w.hp; const ok = SH.actors.hurtWolf(w, 2, 0, 1, { fin: true }); return { armour: w.armour, ok, hp, now: w.hp }; });
  check('At half, ash armour closes over it and cuts do nothing', r.armour && r.ok === false && r.now === r.hp, r);
  await snap('armour');
  // a ward in its path, and it charges through
  r = await ev(() => { const w = SH.ash.warden, p = SH.actors.player; w.pos.set(p.pos.x, 0, p.pos.z + 10); p.yaw = 0; p.state = 'free'; p.ink = 3; p.inv = 5; return w.hp; });
  await ev(() => SH.input.press('paint')); await page.waitForTimeout(200);
  await ev(() => { const w = SH.ash.warden, p = SH.actors.player; w.state = 'charge'; w.st = w.t; const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz); w.cdx = dx / d; w.cdz = dz / d; });
  const stripped = await until(() => !SH.ash.warden.armour && SH.ash.warden.bareT > 0, 4000);
  await snap('stripped');
  check('Charging through her ward burns its armour off', stripped, await ev(() => ({ armour: SH.ash.warden.armour, st: SH.ash.warden.state })));
  await ev(() => { const w = SH.ash.warden; SH.actors.hurtWolf(w, 99, 0, 1, { fin: true }); });
  await advance(() => document.getElementById('page').classList.contains('show') && /END OF THE INTERLUDE/.test(document.querySelector('#page h3').textContent), 90000);
  check('The Warden falls; the banner; the Interlude ends', await ev(() => /END OF THE INTERLUDE/.test(document.querySelector('#page h3').textContent)));
  await snap('end');
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(r => r[1]).length + ' of ' + results.length + ' passed'); await b.close();
})();
