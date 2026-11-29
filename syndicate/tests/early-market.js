// before the first win: Big Hobb serves anyone, and Marc talks (a new few lines each visit) though his table stays shut until Scrapper
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.r = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); const hub = G.world.get('hub'), marc = hub.spots.find(s => /Marc/.test(s.label)), hobb = hub.spots.find(s => /Hobb/.test(s.label));
    const out = { hobbOpen: G.unlocked('cook'), hobbLocked: !!(hobb.isLocked && hobb.isLocked()), marcAct: marc.act, marcLocked: !!(marc.isLocked && marc.isLocked()), chats: [] };
    for (let i = 0; i < 5; i++) { marc.go(); const said = []; for (let k = 0; k < 8 && G.talk; k++) { G.talkApi.next(); said.push((document.querySelector('.tk-text') || {}).textContent || ''); G.talkApi.next(); G.talkApi.update(0.1, 20 + k); } if (G.talk) G.talkApi.skip(); out.chats.push(said.join(' ').slice(0, 60)); }
    hobb.go(); out.hobbCard = (document.querySelector('#panel h2') || {}).textContent || ''; G.ui.close(); out.table = G.unlocked('mark'); out.tour = G.FOLK.pip.topics[0][1](); return out; });
  console.log(JSON.stringify(R, null, 1));
  const r = R.r, ok = r.hobbOpen && !r.hobbLocked && r.marcAct === 'Talk' && !r.marcLocked && new Set(r.chats.slice(0, 4)).size === 4 && r.chats[4] === r.chats[3] && !/Not yet/.test(r.hobbCard) && !r.table && /Big Hobb feeds anyone/.test(r.tour);
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
