// phone controls: in a fight on a phone, upright and sideways, every touch button and ability is at least 48 px, on screen, and at least
// 6 px from its neighbours; auto-aim is on for touch and off for the mouse by default, Settings flips it, and with it off a blow goes the
// way the stick points
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  for (const [nm, w, h] of [['port', 390, 844], ['land', 844, 390]]) { const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
    for (const s of ['#bNew', '.c-skip', '#go']) { await p.evaluate(s => document.querySelector(s).click(), s); await p.waitForTimeout(200); }
    await p.touchscreen.tap(5, 300); await p.waitForTimeout(150);
    R[nm] = await p.evaluate(() => { const o = document.getElementById('ok'); o && o.click(); G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.wins = { grubb: 1 }; G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); }
      const F = G.fight; for (let i = 0; i < 60; i++) F.update(1 / 30); document.getElementById('touch').className = 'fight'; document.getElementById('hud').classList.add('touch');
      const els = [...document.querySelectorAll('#touch .tbtn, #abar .ab')].filter(e => getComputedStyle(e).display !== 'none'); const rs = els.map(e => [e.id || e.textContent.trim().slice(0, 6), e.getBoundingClientRect()]);
      let small = [], off = [], close = []; rs.forEach(([n, r], i) => { if (r.width < 48 || r.height < 48) small.push(n + ':' + Math.round(r.width)); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) off.push(n);
        rs.forEach(([m, q], j) => { if (j <= i) return; const gx = Math.max(q.left - r.right, r.left - q.right), gy = Math.max(q.top - r.bottom, r.top - q.bottom); if (Math.max(gx, gy) < 6) close.push(n + '~' + m + ':' + Math.round(Math.max(gx, gy))); }); });
      const auto0 = G.autoAimOn(); G.ui.settings(); document.querySelector('#panel [data-opt=autoAim]').click(); const auto1 = G.autoAimOn(); G.ui.close();
      const P = F.P, E = F.E; E.x = P.x + 150; E.y = P.y; G.input.stick.active = true; G.input.stick.x = -1; G.input.stick.y = 0; F.update(1 / 30); const aimOff = P.intent.aim, toFoe = Math.atan2(E.y - P.y, E.x - P.x); G.input.stick.active = false;
      return { n: rs.length, small, off, close, auto0, auto1, aimAwayFromFoe: Math.abs(Math.atan2(Math.sin(aimOff - toFoe), Math.cos(aimOff - toFoe))) > 1, fx: G.gfx.cam.fx }; });
    await ctx.close(); }
  const c2 = await b.newContext({ viewport: { width: 1000, height: 650 } }); const p2 = await c2.newPage(); await p2.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p2.goto('http://localhost:8765/index.html'); await p2.waitForTimeout(1500); R.mouse = await p2.evaluate(() => { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); return G.autoAimOn(); }); await c2.close();
  console.log(JSON.stringify(R));
  const ok = ['port', 'land'].every(k => R[k].n >= 7 && !R[k].small.length && !R[k].off.length && !R[k].close.length && R[k].auto0 === true && R[k].auto1 === false && R[k].aimAwayFromFoe) && R.land.fx === 0.45 && R.mouse === false;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
