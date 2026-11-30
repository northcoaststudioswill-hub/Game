// weapons wear and break: clashes crack a blade, enough of them shatter it, and a shattered weapon hits softer and is hidden;
// a broken-handed fighter can pick up a severed arm and fight with it, and a blade from the stands makes them whole again
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.r = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.wins = { grubb: 1 }; G.ui.pit(); document.querySelector('[data-under]').click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); }
    const F = G.fight, P = F.P, E = F.E; for (let i = 0; i < 90; i++) F.update(1 / 30); E.ai.react = 99; E.ai.aggro = 0; E.x = P.x + 60; E.y = P.y; const out = {};
    // damage with a whole weapon, then broken
    const dmg = () => { const h0 = E.hp; E.st = {}; E.state = 'idle'; E.guard = 0; E.iframe = 0; const r0 = Math.random; Math.random = () => 0.5; try { F.hitTest(P, E, G.ABILITIES[P.basic], {}); } finally { Math.random = r0; } const d = h0 - E.hp; E.hp = E.maxHp; return d; };
    out.whole = dmg(); const visW = () => { const h = P.vis.c.wHand; let n = 0; h.traverse(o => { if (o.isMesh && o.visible && o !== h) n++; }); return n; }; out.meshesBefore = visW();
    for (let i = 0; i < 4 && !P.broken; i++) F.shatter ? (P.wear = 99, F.shatter(P)) : 0; out.broken = !!P.broken; out.meshesAfter = visW(); out.brokenDmg = dmg();
    // a severed arm on the sand, walked over
    F.eggApi.sever(E, 'armL', P, 0); for (let i = 0; i < 60; i++) { F.update(1 / 30); } let picked = false; G.gfx.scene().traverse(() => {});
    for (let i = 0; i < 200 && !P.improv; i++) { const l = F.limbsOnSand()[0]; if (l) { P.x = l.x; P.y = l.y; } F.update(1 / 30); }
    out.afterLimb = { improv: !!P.improv, inHand: P.vis.c.wHand.children.some(o => o.userData.improv), dmg: dmg() };
    F.hazard('gift'); for (let t = 0; t < 300 && P.broken; t++) { let g = null; G.gfx.scene().traverse(o => { if (o.isGroup && o.children.length === 2 && o.visible && o.children[0].geometry && o.children[0].geometry.parameters && o.children[0].geometry.parameters.depth === 0.9) g = o; }); if (g) { P.x = g.position.x * 32; P.y = g.position.z * 32; } F.update(1 / 30); }
    out.repaired = !P.broken; out.meshesRepaired = visW(); out.wholeAgain = dmg(); return out; });
  console.log(JSON.stringify(R));
  const r = R.r, ok = r.afterLimb.improv && r.afterLimb.inHand && r.afterLimb.dmg > r.brokenDmg && r.broken && r.meshesAfter < r.meshesBefore && r.brokenDmg < r.whole && r.repaired && r.meshesRepaired >= r.meshesBefore;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
