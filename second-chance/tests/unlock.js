// Chapter select opens chapters as the player reaches them: a new player sees only the first; reaching a chapter in
// their own game opens it and every one before it; finishing the story opens them all; five taps on the heading is
// the testers' switch.   node tests/unlock.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const open = () => p.evaluate(() => { SC.ui.menuFns.o(); const all = [...document.querySelectorAll('#menu .chapters .ch')]; const r = all.map(e => !e.classList.contains('locked'));
    const fns = Object.keys(SC.ui.menuFns).filter(k => /^c\d+$/.test(k)).length; SC.ui.menuFns.b(); return { open: r.filter(Boolean).length, total: r.length, fns, first: r[0] }; });
  await p.goto(idx); await p.waitForTimeout(700); await p.evaluate(() => localStorage.clear()); await p.goto(idx); await p.waitForTimeout(1300);
  let r = await open(); check(r.open === 1 && r.first && r.fns === 1 && r.total > 15, 'a new player sees only the first chapter open: ' + JSON.stringify(r));
  // reach chapter 12 in "their own game"
  await p.evaluate(() => SC.startChapter(SC.CHAPTERS.find(c => c.n === 12), 'ember'));
  for (let k = 0; k < 60 && !(await p.evaluate(() => SC.chapterReady)); k++) await p.waitForTimeout(250);
  await p.waitForTimeout(500); await p.evaluate(() => SC.noteReached());
  await p.goto(idx); await p.waitForTimeout(1300);
  r = await open(); const i12 = await p.evaluate(() => SC.CHAPTERS.findIndex(c => c.n === 12));
  check(r.open === i12 + 1, 'reaching chapter 12 opens it and every chapter before it (' + r.open + ' of ' + r.total + ')');
  // finish the story
  await p.evaluate(() => SC.startChapter(SC.CHAPTERS.find(c => c.n === 20), 'ember'));
  for (let k = 0; k < 60 && !(await p.evaluate(() => SC.chapterReady)); k++) await p.waitForTimeout(250);
  await p.waitForTimeout(500); await p.evaluate(() => { SC.story.flags().f_done = 1; SC.noteReached(); });
  await p.goto(idx); await p.waitForTimeout(1300);
  r = await open(); check(r.open === r.total && r.fns === r.total, 'finishing the story opens every chapter (' + r.open + ' of ' + r.total + ')');
  // the testers' switch, on a fresh browser
  await p.evaluate(() => localStorage.clear()); await p.goto(idx); await p.waitForTimeout(1300);
  r = await p.evaluate(() => { SC.ui.menuFns.o(); const h = document.querySelector('#menu .chapters h2'); for (let i = 0; i < 5; i++) h.click();
    const n = [...document.querySelectorAll('#menu .chapters .ch')].filter(e => !e.classList.contains('locked')).length; SC.ui.menuFns.b(); return n; });
  const total = await p.evaluate(() => SC.CHAPTERS.length);
  check(r === total, 'five taps on the heading opens every chapter for testing (' + r + ' of ' + total + ')');
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await b.close(); process.exit(ok ? 0 : 1);
})();
