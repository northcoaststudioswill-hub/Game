// combat clipping: ordinary bouts, AI against AI, where a swing or a lunge used to carry one fighter's chest into the other's (a cleric
// against Dolly's shield could vanish inside her). Counts the frames two chests or heads are inside each other.
const { chromium } = require('playwright');
const OUT = null, CLS = ['cleric', 'fighter']; const all = [];
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await b.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 1 }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(700); await p.evaluate(() => { G.bootSkip(); G.bootSkip(); }); await p.waitForTimeout(400);
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(150);
  for (const cls of CLS) for (const foe of ['grubb', 'dolly', 'hesper']) {
    const ok = await p.evaluate(([cls, foe]) => { G.muted = true; const st = G.state; st.hero = G.newHero('T', 'human', cls); st.hero.level = 5; st.kitPicked = 1; st.toured = 1; st.tourAsked = 1; st.respect = 3000; st.wins = { grubb: 1 }; G.fight.active = false; G.scene = 'hub'; G.ui.hub(); G.ui.close(); if (G.talk) G.talkApi.skip(); G.ui.close();
      const o = G.OPPONENTS.find(q => q.id === foe) || G.OPPONENTS[0]; G.fight.start(o); for (let i = 0; i < 6 && G.ui.isOpen(); i++) { const q = document.querySelector('#panel #go, #panel .big'); q && q.click(); } document.getElementById('ui').style.display = 'none'; G.debugAuto = true; window._S = { prev: new Map() }; return G.fight.active; }, [cls, foe]);
    if (!ok) { console.log(cls, foe, 'no fight'); continue; }
    const m = { pop: { v: 0 }, pops: 0, ov: 0, close: { v: 9 }, floor: { v: 9 }, frames: 0 }; const tag = cls + '_' + foe;
    for (let f = 1; f < 1800; f++) {
      const r = await p.evaluate(() => { const F = G.fight; if (!F.active) return null; F.update(1 / 30); if (F.inFight && !F.inFight()) return { skip: 1 }; const S = window._S, T = THREE, out = { pop: 0, pw: '', close: 9, floor: 9, fw: '' };
        const shown = o => { let q = o; while (q) { if (q.visible === false) return false; q = q.parent; } return true; };
        for (const [who, e] of [['P', F.P], ['E', F.E]]) { const c = e.vis.c; c.root.updateMatrixWorld(true); const bb = new T.Box3();
          if (!c.limbs) continue; for (const k in c.limbs) { const L = c.limbs[k]; if (!L || L.userData.gone) continue; const r = [L.rotation.x, L.rotation.y, L.rotation.z]; const pr = S.prev.get(who + k); if (pr) { const d = Math.max(...r.map((a, i) => Math.abs(a - pr[i]))); if (d > out.pop) { out.pop = d; out.pw = who + ':' + k + ':' + e.state + ':' + ((e.act && e.act.ab && e.act.ab.name) || ''); } } S.prev.set(who + k, r);
            if (k === 'handR' || k === 'foreR' || k === 'armR' || k === 'handL' || k === 'foreL' || k === 'armL') continue; L.traverse(o => { if (!o.isMesh || !shown(o)) return; bb.setFromObject(o, true); if (bb.min.y < out.floor) { out.floor = bb.min.y; out.fw = who + ':' + k + ':' + e.state; } }); } }
        const ch = c => !c.limbs.armL || !c.limbs.armR ? c.root.getWorldPosition(new T.Vector3()).setY(1.2) : c.limbs.armL.getWorldPosition(new T.Vector3()).add(c.limbs.armR.getWorldPosition(new T.Vector3())).multiplyScalar(0.5); out.close = ch(F.P.vis.c).distanceTo(ch(F.E.vis.c)); return out; });
      if (!r) break; if (r.skip) continue; m.frames = f; let shot = null;
      if (r.pop > 1.0) m.pops++; if (r.pop > m.pop.v) { m.pop = { v: +r.pop.toFixed(2), f, w: r.pw }; if (r.pop > 1.2) shot = 'pop'; }
      if (r.close < 0.6) m.ov++; if (r.close < m.close.v) { m.close = { v: +r.close.toFixed(2), f }; if (r.close < 0.5) shot = 'close'; }
      if (r.floor < m.floor.v) { m.floor = { v: +r.floor.toFixed(2), f, w: r.fw }; if (r.floor < -0.15) shot = 'floor'; }
      if (shot && OUT) { await p.evaluate(() => { const F = G.fight, cam = G.gfx.cam, k = { x: cam.x, z: cam.z, vh: cam.vh }; cam.x = (F.P.x + F.E.x) / 64; cam.z = (F.P.y + F.E.y) / 64; cam.vh = 5; G.gfx.render(); window._camk = k; }); await p.screenshot({ path: OUT + '/fz_' + tag + '_' + shot + '_' + f + '.jpg', type: 'jpeg', quality: 70 }); await p.evaluate(() => { const c = G.gfx.cam, k = window._camk; c.x = k.x; c.z = k.z; c.vh = k.vh; }); }
    }
    await p.evaluate(() => { G.debugAuto = false; let t = 0; if (G.fight.active) G.fight.forfeit(); document.getElementById('ui').style.display = ''; G.ui.close(); });
    console.log(JSON.stringify({ tag, m })); all.push({ tag, m });
  }
  const bad = all.filter(r => r.m.ov > 6 || r.m.frames < 30);       // these are random AI bouts: a stray frame or two of overlap is noise; the old bug was 14 to 18
  console.log(bad.length ? 'FAIL ' + bad.map(r => r.tag + ' ov ' + r.m.ov).join(', ') : 'PASS', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
