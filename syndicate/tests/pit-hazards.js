// the pit's moving hazards: a swinging chain marks its line, then knocks down whoever stands on it (and only for a little damage);
// a live grate fires three times on a beat; a blade thrown from the stands arms whoever walks over it for a few seconds
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  const start = () => p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.wins = { grubb: 1 }; G.state.toured = 1; G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } const F = G.fight; for (let i = 0; i < 90; i++) F.update(1 / 30); F.E.ai.react = 99; F.E.ai.aggro = 0; });
  await start();
  R.chain = await p.evaluate(() => { const F = G.fight, P = F.P, E = F.E; E.x = 200; E.y = 200; P.x = -40; P.y = 20; P.iframe = 0; const hp0 = P.hp; F.hazard('chain', P); let down = false, t = 0;
    for (; t < 120; t++) { P.x = -40; P.y = 20; E.x = 200; E.y = 200; F.update(1 / 30); if (P.down > 0) down = true; } return { down, lost: hp0 - P.hp, max: P.maxHp, cleaned: G.gfx.scene().children.length }; });
  R.vent = await p.evaluate(() => { const F = G.fight, P = F.P, E = F.E; let bursts = 0; const s0 = G.sfx; G.sfx = n => { if (n === 'boom') bursts++; return s0(n); }; E.x = 200; E.y = -200; F.hazard('vent'); for (let t = 0; t < 200; t++) { E.x = 200; E.y = -200; F.update(1 / 30); } G.sfx = s0; return { bursts }; });
  R.gift = await p.evaluate(() => { const F = G.fight, P = F.P, E = F.E; F.hazard('gift'); let armed = false; for (let t = 0; t < 40; t++) F.update(1 / 30); const thrown = G.gfx.scene().children.filter(o => o.isGroup && o.visible).length;
    for (let t = 0; t < 300 && !armed; t++) { const h = (() => { let best = null; G.gfx.scene().traverse(o => { if (o.isGroup && o.children.length === 2 && o.position.y < 0.3 && o.visible && o.children[0].geometry && o.children[0].geometry.parameters && o.children[0].geometry.parameters.depth === 0.9) best = o; }); return best; })(); if (h) { P.x = h.position.x * 32; P.y = h.position.z * 32; } F.update(1 / 30); if (P.buffs.dmg) armed = true; }
    return { armed, amt: P.buffs.dmg && P.buffs.dmg.amt }; });
  console.log(JSON.stringify(R));
  const ok = R.chain.down && R.chain.lost > 0 && R.chain.lost <= R.chain.max * 0.1 && R.vent.bursts === 3 && R.gift.armed;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
