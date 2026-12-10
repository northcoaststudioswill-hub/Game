// combat depth: every weapon's combo blows and heavy blow pose cleanly (no NaN joints), hits land in a zone the body answers
// (head, gut, legs, side), and in AI bouts the two fighters almost never stand inside each other's room
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [], R = {};
  const p = await b.newPage({ viewport: { width: 480, height: 320 } }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(700); await p.evaluate(() => { G.bootSkip(); G.bootSkip(); }); await p.waitForTimeout(300);
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(150);
  R.w = await p.evaluate(() => { const out = { bad: [], zones: {}, n: 0, close: 0 }; G.muted = true;
    const arms = G.ARMS.filter(w => w.cls !== 'sorcerer').map(w => w.id);
    arms.forEach((arm, ai) => { const w = G.ARM_BY[arm], st = G.state; st.hero = G.newHero('T', 'human', w.cls); st.hero.level = 6; st.hero.arm = arm; st.arms = {}; st.arms[arm] = 1; st.kitPicked = 1; st.toured = 1; st.wins = { grubb: 1 }; G.fight.active = false; G.ui.close(); if (G.talk) G.talkApi.skip();
      const o = Object.assign({}, G.OPPONENTS[ai % 4 + 1], { hpMul: 8, spar: true }); G.debugAuto = true; G.spar(o, () => {}); const F = G.fight;
      for (let i = 0; i < 500 && F.active; i++) { F.update(1 / 30); if (!F.inFight()) continue;
        [F.P, F.E].forEach(e => { const c = e.vis && e.vis.c; if (!c) return; const r = c.body.rotation, q = c.body.position; if (![r.x, r.y, r.z, q.y, q.z].every(Number.isFinite)) out.bad.push(arm + ':' + e.state); if (e.hurt > 0.27 && e.hurtZone) out.zones[e.hurtZone] = (out.zones[e.hurtZone] || 0) + 1; });
        const d = Math.hypot(F.P.x - F.E.x, F.P.y - F.E.y); if (d < 140) { out.n++; if (d < 48) out.close++; } }
      // and the heavy blow, start to finish
      if (F.active && F.inFight()) { const P = F.P; G.debugAuto = false; P.state = 'idle'; P.act = null; P.res = 100; P.cds = {}; P.intent.queue.push(F.heavyOf(P)); for (let i = 0; i < 90; i++) { F.update(1 / 30); const r = P.vis.c.body.rotation; if (![r.x, r.y, r.z].every(Number.isFinite)) out.bad.push(arm + ':heavy'); } }
      G.debugAuto = false; });
    return out; });
  console.log(JSON.stringify(R));
  const w = R.w, pct = w.close / Math.max(1, w.n) * 100;
  const ok = w.bad.length === 0 && Object.keys(w.zones).length >= 3 && pct < 6;
  console.log((ok ? 'PASS' : 'FAIL') + ' close ' + pct.toFixed(1) + '% ERRORS ' + errs.length, errs.slice(0, 3).join(' | ')); await b.close(); })();
