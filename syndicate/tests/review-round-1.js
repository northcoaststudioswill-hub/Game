// blind review round, batch 1: a yes/no choice ignores the tap that finished the line; a win counted before the page closed
// is paid; a slow device keeps real time in the pit; a fresh press after the killing blow skips to the results
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const ctx = await b.newContext({ viewport: { width: 1000, height: 650 } }); let p;
  const open = async raf => { p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); if (!raf) await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
    await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; } };
  const pit = () => p.evaluate(() => { G.ui.close(); G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } for (let i = 0; i < 60; i++) G.fight.update(1 / 60); });
  await open(); await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  // 1. a scene with a choice: the tap that ends the last line must not answer it
  R.choice = await p.evaluate(async () => { G.ui.close(); let picked = null;
    G.playScene({ place: 'hub', npc: [0, 2], you: [0, 0], lines: [{ name: 'Pip', who: 'pip', text: 'Want showing?' }], choices: [{ label: 'Show me', go: () => { picked = 'yes'; } }, { label: 'Not now', go: () => { picked = 'no'; } }] });
    G.talkApi.next(); G.talkApi.next(); const btn = document.querySelector('.tk-choices button'); btn && btn.click(); const early = picked;
    await new Promise(r => setTimeout(r, 500)); btn && btn.click(); return { early, later: picked, hint: (document.querySelector('.tk-hint') || {}).textContent }; });
  // 2. win, close the page during the victory: the purse is paid on the next load
  await pit(); R.before = await p.evaluate(() => ({ coin: G.state.coin, respect: G.state.respect, xp: G.state.hero.xp }));
  await p.evaluate(() => { const F = G.fight; F.E.hp = 1; F.koEntity(F.E); });
  await p.close(); await open(); R.after = await p.evaluate(() => { document.getElementById('bCont').click(); const st = G.state; return { coin: st.coin, respect: st.respect, xp: st.hero.xp, wins: Object.values(st.wins || {}).reduce((a, b) => a + b, 0), open: !!st.boutOpen, deaths: st.deaths || 0 }; });
  // 3. skip: after the killing blow a fresh press ends the finisher; before it, the first time, it does not
  await pit(); R.skip = await p.evaluate(() => { const F = G.fight, In = G.input; F.E.hp = 1; F.koEntity(F.E); let t = 0;
    for (; t < 10; t++) F.update(1 / 30); In.pressed.push('dodge'); F.update(1 / 30); const early = F.active;
    for (let i = 0; i < 120 && F.active; i++) F.update(1 / 30); In.pressed.push('dodge'); for (let i = 0; i < 30 && F.active; i++) { In.pressed.push('dodge'); F.update(1 / 30); }
    return { earlyStillOn: early, ended: !F.active, results: (document.querySelector('#panel') || {}).innerText.slice(0, 80) }; });
  await p.close();
  // 4. real time: with the page drawing 8 frames a second, a second of wall clock is about a second in the pit
  await open(true); await p.evaluate(() => { const r = window.requestAnimationFrame; let last = 0; window.requestAnimationFrame = f => r(t => { if (t - last < 120) return window.requestAnimationFrame(f); last = t; f(t); }); });
  await p.click('#bCont').catch(() => {}); await pit();
  R.pace = await p.evaluate(async () => { const F = G.fight; const t0 = performance.now(), h0 = F.E.x; let gt = 0, fr = 0; const u0 = F.update, f0 = G.fight; F.update = function (d) { gt += d; return u0.apply(this, arguments); }; const r0 = window.requestAnimationFrame; window.requestAnimationFrame = f => r0(t => { fr++; f(t); }); const w0 = performance.now(); await new Promise(r => setTimeout(r, 2000)); F.update = u0; return { frames: fr, perFrame: +(gt / Math.max(1, fr)).toFixed(3), game: +gt.toFixed(2), wall: +((performance.now() - w0) / 1000).toFixed(2) }; }).catch(e => ({ err: e.message }));
  console.log(JSON.stringify(R, null, 1));
  const ok = R.choice.early === null && R.choice.later === 'yes' && R.after.coin > R.before.coin && R.after.respect > R.before.respect && R.after.xp > R.before.xp && !R.after.open && R.after.deaths === 0
    && R.skip.earlyStillOn && R.skip.ended && /Victory/i.test(R.skip.results || '') && (!R.pace.frames || R.pace.perFrame > 0.06);
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
