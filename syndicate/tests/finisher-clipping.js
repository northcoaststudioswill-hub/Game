// finisher clipping: plays a set of close-quarters finishers frame by frame and measures: limbs through the floor, the two bodies inside each other, joints that snap,
// the killer teleporting or spinning. Prints one row per finisher and saves frames of the worst moments.
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = null, CLS = ['fighter', 'rogue', 'cleric'], WANT = ['breaker', 'f_axe2', 'f_flail2', 'apart', 'f_spear2', 'verdict', 'split', 'r_chain', 'penance'];
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await b.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 1 }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(700); await p.evaluate(() => { G.bootSkip(); G.bootSkip(); }); await p.waitForTimeout(400);
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(150);
  const rows = [];
  for (const cls of CLS) {
    const plan0 = await p.evaluate(cls => { const out = []; (G.MORTALS[cls] || []).forEach(m => out.push({ kind: 'class', mortal: m.id, arm: null }));
      (G.ARMS || []).filter(w => w.cls === cls).forEach(w => { out.push({ kind: 'weapon', arm: w.id, alt: false }); out.push({ kind: 'weapon', arm: w.id, alt: true }); });
      if (cls === 'fighter') ['curb', 'ownarm', 'wall', 'last', 'apart', 'crowdblade', 'grate', 'gibbet'].forEach(s => out.push({ kind: 'sit', sit: s })); return out; }, cls);
    const plan = plan0.filter(cf => WANT.includes(cf.mortal || cf.sit || (cf.arm + (cf.alt ? '2' : ''))));
    for (const cf of plan) {
      const setup = await p.evaluate(([cls, cf]) => { G.muted = true; G.titleChars && G.titleChars.forEach(c => c.root.visible = false); const st = G.state; st.hero = G.newHero('T', 'human', cls); st.kitPicked = 1; st.toured = 1; st.tourAsked = 1; st.respect = 5000; st.hero.level = 8;
        st.hero.mortal = cf.mortal || null; if (cf.arm) { st.hero.arm = cf.arm; st.arms = st.arms || {}; st.arms[cf.arm] = 1; } st.wins = { grubb: 1 }; st.under = null; G.fight.active = false; G.scene = 'hub'; G.ui.hub(); G.ui.close(); if (G.talk) G.talkApi.skip(); G.ui.close();
        G.ui.pit(); const u = document.querySelector('[data-under]'); u && u.click(); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } document.getElementById('ui').style.display = 'none';
        const F = G.fight; if (!F.active) return 'no fight'; for (let i = 0; i < 140; i++) F.update(1 / 60); F.E.ai.react = 99;
        F.forceSit = cf.kind === 'sit' ? cf.sit : 'none'; F.forceAlt = cf.kind === 'weapon' ? cf.alt : null;
        F.E.x = 30; F.E.y = 30; F.P.x = -50; F.P.y = -30;
        if (cf.sit === 'curb') { F.eggApi.sever(F.E, 'legL', F.P, 0); F.eggApi.sever(F.E, 'legR', F.P, 1); F.E.crawl = 1; } if (cf.sit === 'ownarm') F.eggApi.sever(F.E, 'armL', F.P, 2);
        if (cf.sit === 'wall') { const q = G.world.AR * 32 * 0.55; F.E.x = -q; F.E.y = q * 0.2; F.P.x = -q + 80; F.P.y = q * 0.2; } if (cf.sit === 'grate') { F.E.x = 5 * 32 - 30; F.E.y = 10; } if (cf.sit === 'last') F.P.hp = 2;
        const r0 = Math.random; Math.random = () => cf.kind === 'weapon' ? 0.01 : 0.99; try { F.E.hp = 1; F.koEntity(F.E); } finally { Math.random = r0; }
        window._fin = (F.eggApi && document.querySelector('#banner small') || {}).textContent || ''; return 'ok'; }, [cls, cf]);
      if (setup !== 'ok') { rows.push({ cls, cf, err: setup }); continue; }
      await p.evaluate(() => { const T = THREE; window._S = { prev: new Map(), lastP: null, lastYaw: null, bb: new T.Box3(), v: new T.Vector3(), v2: new T.Vector3() }; });
      const m = { frames: 0, name: '', floor: { v: 9 }, close: { v: 99 }, pop: { v: 0 }, pops: 0, tele: { v: 0 }, nan: 0 }; const tag = cls + '_' + (cf.mortal || cf.sit || (cf.arm + (cf.alt ? '2' : '')));
      for (let f = 1; f < 400; f++) {
        const r = await p.evaluate(() => { const F = G.fight; if (!F.active) return null; F.update(1 / 30); const S = window._S, Pc = F.P.vis.c, Ec = F.E.vis.c, out = { floor: 9, fwho: '', close: 99, pop: 0, pwhat: '', tele: 0, nan: 0, name: (document.querySelector('#banner small') || {}).textContent || '' };
          const shown = o => { let q = o; while (q) { if (q.visible === false) return false; q = q.parent; } return true; };
          for (const [who, c] of [['P', Pc], ['E', Ec]]) { if (!c.root.parent || !c.root.visible) continue; c.root.updateMatrixWorld(true); const parts = [c.body].concat(Object.values(c.limbs)); for (const g of parts) { if (!g || g.userData.gone) continue; g.traverse(o => { if (!o.isMesh || !shown(o)) return; S.bb.setFromObject(o, true); if (S.bb.min.y < out.floor) { out.floor = S.bb.min.y; out.fwho = who; } }); }
            for (const k in c.limbs) { const L = c.limbs[k]; if (!L || L.userData.gone) continue; const r = [L.rotation.x, L.rotation.y, L.rotation.z]; if (r.some(isNaN)) out.nan++; const pr = S.prev.get(who + k); if (pr) { const d = Math.max(...r.map((a, i) => Math.abs(a - pr[i]))); if (d > out.pop) { out.pop = d; out.pwhat = who + ':' + k; } } S.prev.set(who + k, r); } }
          if (Ec.root.visible && Ec.root.parent) { const T = THREE, pts = c => [c.body, c.limbs.head].filter(o => o && o.parent && !o.userData.gone).map(o => o.getWorldPosition(new T.Vector3())); const A = pts(Pc), B = pts(Ec); A.forEach(a => B.forEach(b2 => { const d = a.distanceTo(b2); if (d < out.close) out.close = d; })); }
          const pp = Pc.root.position; if (S.lastP) out.tele = Math.hypot(pp.x - S.lastP[0], pp.z - S.lastP[1]); S.lastP = [pp.x, pp.z]; return out; });
        if (!r) break; m.frames = f; if (r.close < 0.45) m.cn = (m.cn || 0) + 1; m.name = m.name || r.name; m.nan += r.nan; if (r.pop > 1.0) m.pops++;
        let shot = null;
        if (r.floor < m.floor.v) { m.floor = { v: +r.floor.toFixed(3), f, who: r.fwho }; if (r.floor < -0.08) shot = 'floor'; }
        if (r.close < m.close.v) { m.close = { v: +r.close.toFixed(2), f }; if (r.close < 0.5) shot = 'close'; }
        if (r.pop > m.pop.v) { m.pop = { v: +r.pop.toFixed(2), f, what: r.pwhat }; if (r.pop > 1.2) shot = 'pop'; }
        if (r.tele > m.tele.v) m.tele = { v: +r.tele.toFixed(2), f };
      }
      await p.evaluate(() => { let t = 0; while (G.fight.active && t++ < 900) G.fight.update(1 / 30); G.fight.forceSit = null; G.fight.forceAlt = null; document.getElementById('ui').style.display = ''; G.ui.close(); });
      rows.push({ cls, cf, m }); console.log(JSON.stringify({ cls, cf, m }));
    }
  }
  // a few frames while the killer eases back are allowed; a finisher spent inside the other body, a snapping knee or a NaN is not
  const bad = rows.filter(r => !r.m || (r.m.cn || 0) > (r.cf.arm === 'r_chain' ? 16 : 4) || r.m.nan || (r.m.pop.v > 1.25 && r.cf.mortal !== 'breaker'));       // a strangle closes in from behind for a moment; the old snaps were 1.35 to 1.95
  console.log(bad.length ? 'FAIL ' + JSON.stringify(bad.map(r => [r.cf, r.m && r.m.cn, r.m && r.m.pop])) : 'PASS', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
