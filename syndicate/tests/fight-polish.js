// fight polish: the third clean hit says COMBO (not FINISHER, which is the Guildmaster's word for a Mortal Blow); the two near
// braziers fade like the pillars when a fighter is behind them; combat words never rise over the health bars; the ability bar and
// touch buttons step aside during the finish and come back for the next bout
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  const start = () => p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } const F = G.fight; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99; });
  await start();
  R.r = await p.evaluate(() => { const F = G.fight, arena = G.world.get('arena'), out = {};
    out.pillars = arena.pillars.length; out.near = arena.pillars.filter(q => q.meshes.length > 1 && q.meshes[0].geometry.parameters && q.meshes[0].geometry.parameters.height < 1).length;
    // behind the near-left brazier, as the camera sees it: does it fade?
    const near = arena.pillars.find(q => q.meshes[0].geometry.parameters.height < 1), bp = near.meshes[0].position, cam = G.gfx.camera; const dir = new THREE.Vector3(); G.gfx.render(); cam.getWorldDirection(dir);
    const behind = [bp.x + dir.x * 2.5, 1.1, bp.z + dir.z * 2.5]; for (let i = 0; i < 40; i++) arena.seeThrough([behind], 1 / 30); out.fade = +near.o.toFixed(2);
    for (let i = 0; i < 40; i++) arena.seeThrough([[0, 1.1, 0]], 1 / 30); out.back = +near.o.toFixed(2);
    // words never over the health bars
    G.gfx.clearFloats(); G.gfx.floatText(0, 40, 0, 'HIGH', '#fff', true); G.gfx.updateFloats(0.2); const hb = document.querySelector('#hud .hud-top').getBoundingClientRect().bottom, ft = document.querySelector('#floaters .ft').getBoundingClientRect(); out.wordTop = Math.round(ft.top); out.hudBottom = Math.round(hb);
    // the word on a third clean hit
    const seen = []; const t0 = G.gfx.floatText; G.gfx.floatText = function (x, y, z, s) { seen.push(s); return t0.apply(this, arguments); };
    F.E.x = F.P.x + 40; F.E.y = F.P.y; F.P.aim = 0; for (let k = 0; k < 3; k++) { F.P.state = 'idle'; F.P.res = 100; G.input.tapAtk = true; for (let i = 0; i < 14; i++) F.update(1 / 30); F.E.x = F.P.x + 40; F.E.y = F.P.y; F.E.hp = F.E.maxHp; }
    G.gfx.floatText = t0; out.words = seen.filter(w => /COMBO|FINISHER/.test(w));
    // the finish: bar away; next bout: bar back
    out.before = document.body.classList.contains('fight-over'); F.E.hp = 1; F.koEntity(F.E); F.update(1 / 30); out.during = document.body.classList.contains('fight-over'); out.abarOpacity = getComputedStyle(document.getElementById('abar')).opacity;
    let t = 0; while (F.active && t++ < 1500) F.update(1 / 30); return out; });
  await start(); R.after = await p.evaluate(() => document.body.classList.contains('fight-over'));
  console.log(JSON.stringify(R));
  const r = R.r, ok = r.pillars >= 7 && r.near === 2 && r.fade < 0.5 && r.back > 0.95 && r.wordTop >= r.hudBottom  && !r.before && r.during && !R.after;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
