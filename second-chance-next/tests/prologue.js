// The prologue, SEVEN HOURS EARLIER: from NEW GAME on the title, through the cold open, Viv, the stranger and his card,
// the flashback, the ladder and Old Man Pruss, the fight at the landing, the soup ticket, the board, Sal and Nell, and
// on into Friday's own 11:31 opening, with nothing saved before it ends.   node tests/prologue.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null, idx = 'file://' + path.resolve(process.argv[3] || path.join(__dirname, '../index.html'));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  await page.goto(idx); await page.waitForTimeout(700); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1300);
  const shot = async n => { if (!dir) return; await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(300); await page.screenshot({ path: path.join(dir, 'pro-' + n + '.jpg'), quality: 70 }); await page.evaluate(() => { SC.manual = true; }); };
  await page.evaluate(() => {
    const U = SC.ui; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
    window.T = { ST,
      flush(n) { let k = 0; while (k++ < (n || 200) && (U.blocking() || SC.cine.active())) { if (SC.cine.active()) SC.cine.skip(); else if (U.dlg && U.dlg.choosing) U.pick(0); else U.tap(); ST(0.2); } },
      go(id) { const it = SC.world.interacts.find(i => i.id === id && (!i.when || i.when())); if (!it) return 'no ' + id;
        const pl = SC.player; pl.pos.set(it.x + 1.1, it.y || 0, it.z); pl.yaw = -Math.PI / 2; SC.cam.snapBehind(pl.yaw); ST(0.3); it.act(); return ''; },
      st: () => ({ step: SC.prologue.step, on: SC.prologue.on, obj: (document.getElementById('obj') || {}).textContent || '', control: SC.player.control, saved: !!localStorage.getItem('second-chance-save-v2') }) };
    U.menuFns.n(); if (U.menuFns.g) U.menuFns.g(); ST(0.5);
  });
  const st = () => page.evaluate(() => T.st());
  let s = await st(); check(s.on && s.step === 'cold', 'NEW GAME opens on the prologue\'s cold open: ' + JSON.stringify(s));
  await shot('01-cold');
  await page.evaluate(() => { T.flush(); T.ST(1.5); }); s = await st();
  check(s.step === 'viv' && s.control && /VIV/i.test(s.obj), 'the afternoon: control, and the first job: ' + s.obj); await shot('02-ferry-street');
  const step = async (id, want) => { const r = await page.evaluate(id => { const e = T.go(id); T.flush(); T.ST(1.2); return e; }, id); const s = await st(); check(!r && (!want || s.step === want), id + ' -> ' + s.step + (r ? ' (' + r + ')' : '') + ' : ' + s.obj); await shot(id); return s; };
  await step('pro_viv');
  await page.evaluate(() => { T.ST(1.2); T.flush(); T.ST(0.5); }); s = await st(); check(s.step === 'chase', 'the stranger said his piece: ' + s.step);
  await page.evaluate(() => { for (let k = 0; k < 40 && SC.prologue.step === 'chase'; k++) T.ST(0.5); }); s = await st(); check(s.step === 'card', 'he walked into the alley and was gone: ' + s.step);
  await step('pro_card', 'roof');
  await step('pro_pruss', 'landing');
  await page.evaluate(() => { const pl = SC.player; pl.pos.set(34.5, 0, 11.5); T.ST(0.6); T.flush(); T.ST(1); }); s = await st(); check(s.step === 'fight', 'three men at the landing: ' + s.step); await shot('fight');
  await page.evaluate(() => { SC.enemies.slice().forEach(e => { if (e.kind === 'thug') { e.hp = 0; e.state = 'dead'; e.st = 0; } }); T.ST(2.5); }); s = await st();
  const bodies = await page.evaluate(() => SC.enemies.filter(e => e.kind === 'thug').length);
  check(s.step === 'ticket', 'they went down and stayed down (' + bodies + ' on the boards), and one dropped something: ' + s.step);
  await step('pro_ticket', 'board');
  const b = await page.evaluate(() => { SC.story.openBoard(); const U = SC.ui; const n = document.querySelectorAll('.board .cd:not(.no)').length; U.menuFns.c_card(); U.menuFns.c_ticket(); const note = document.querySelector('.board .note').textContent; U.menuFns.x(); T.ST(0.5); return { n, note }; });
  s = await st(); check(b.n >= 2 && /COLLECTING JOSIE/i.test(b.note) && s.step === 'sal', 'the board: ' + b.n + ' cards, "' + b.note.slice(0, 50) + '", then ' + s.step);
  await step('pro_sal', 'nell');
  check(!s.saved, 'nothing saved during the prologue');
  await page.evaluate(() => { T.ST(11); }); s = await st();
  const fri = await page.evaluate(() => ({ cine: SC.cine.state() && SC.cine.state().id, on: SC.prologue.on }));
  check(!fri.on && fri.cine === 'fri.open', 'on into Friday\'s 11:31 opening: ' + JSON.stringify(fri));
  await page.evaluate(() => { T.flush(300); T.ST(3); }); const after = await page.evaluate(() => ({ pro: SC.story && !!SC.story.pro, area: SC.world.areaId, obj: (document.getElementById('obj') || {}).textContent }));
  check(after.area === 'block', 'Friday goes on as before: ' + JSON.stringify(after)); await shot('friday');
  check(!errs.length, 'no page errors ' + errs.join(' | '));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
