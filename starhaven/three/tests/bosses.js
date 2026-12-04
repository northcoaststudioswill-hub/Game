// The bosses, posed: each one in each of its moves, frozen at the telling frame and photographed from the side and
// from where she would stand. Checks that every state plays through without an error, that the rig moves (a pose is
// not the rest pose), and that nothing ends up under the ground.
// Usage: node tests/bosses.js OUT_DIR [boss name]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const BOSSES = {
  herald: { part: 'jumpSiege', ready: () => SH.story.step === 'siege' && SH.siege.active,
    spawn: () => { const Sg = SH.siege, X = SH.star.SX; Sg.active = false; for (const c of Sg.cocoons) { c.dead = true; c.g.visible = false; if (c.npc) c.npc.hidden = true; } const w = Sg.spawnHerald(); w.pos.set(X - 1.4, SH.star.height(X, 0), 0); w.state = 'stalk'; w.st = w.t; w.yaw = Math.PI / 2; SH.ui.boss(null); const p = SH.actors.player; p.pos.set(X + 3.4, SH.star.height(X, 0), 0); p.control = false; return w; },
    planted: ['summon', 'dead'],   // the blade driven into the road
    states: [['stalk', 1.2], ['windup', 0.85], ['sweep', 0.1], ['recover', 0.3], ['slam', 0.8], ['slam', 1.15], ['rain', 0.36], ['rain', 0.6], ['summon', 0.8], ['stagger', 0.6], ['roar', 0.6], ['dead', 0.6]] },
  hound: { part: 'jumpWall', ready: () => SH.story.step === 'wall' && SH.wall.active,
    spawn: () => { const W = SH.wall; W.active = false; for (const f of SH.actors.wolves) { f.gone = true; f.dead = true; if (f.g) SH.gfx.scene.remove(f.g); } const w = W.spawnHound(); w.pos.set(2100, 6, 0); w.state = 'prowl'; w.st = w.t; w.yaw = Math.PI / 2; SH.ui.boss(null); const p = SH.actors.player; p.pos.set(2104, 6, 0); p.control = false; return w; },
    cam: { zs: -1 },   // from the walk, not from beyond the battlements
    planted: ['climb'],   // still below the parapet
    states: [['climb', 0.7], ['roar', 0.5], ['prowl', 0.8], ['crouch', 0.7], ['pounce', 0.15], ['pounce', 0.3], ['land', 0.3], ['bite', 0.4], ['bite', 0.56], ['stagger', 0.6], ['dead', 0.5]] },
};
(async () => {
  const out = process.argv[2] || '.', only = process.argv[3]; fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 }); const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), results = [], ev = (f, a) => page.evaluate(f, a);
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  for (const [name, B] of Object.entries(BOSSES)) { if (only && only !== name) continue;
    await page.goto(URL); await ev(() => { localStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); }); await page.goto(URL); await page.waitForTimeout(1200);
    await ev(j => { SH.test.fast = true; SH.startAt(j); }, B.part); { const t0 = Date.now(); while (Date.now() - t0 < 60000) { if (await ev(() => SH.ui.blocking())) await page.mouse.click(450, 540); if (await ev('(' + B.ready + ')()').catch(() => false) && await ev(() => !SH.story.busy)) break; await page.waitForTimeout(200); } }
    await page.waitForTimeout(500); await ev(() => { SH.flags.invulnerable = 1; document.getElementById('hud').style.opacity = 0; }); await ev('window.__boss = (' + B.spawn + ')()'); await ev(c => { window.__cam = c || {}; }, B.cam || null);
    for (const [st, at] of B.states) {
      const r = await ev(async ([st, at]) => { const w = window.__boss; w.dead = st === 'dead'; w.gone = false; if (!w.g.parent) SH.gfx.scene.add(w.g); w.g.scale.setScalar(1); w.state = st; w.st = w.t; w.hitDone = true; w.ldx = 1; w.ldz = 0; w.slammed = true; w.rained = true; w.summoned = true; w.hp = Math.max(w.hp, 1);
          const t0 = performance.now(); while ((performance.now() - t0) / 1000 < at) await new Promise(r => requestAnimationFrame(r));
          SH.test.frozen = true; const R = w.g.userData.R; let moved = 0; if (R) for (const j of R.list) moved += Math.abs(j.g.rotation.x - j.rest.x) + Math.abs(j.g.rotation.y - j.rest.y) + Math.abs(j.g.rotation.z - j.rest.z);
          w.g.updateMatrixWorld(true); const bb = new THREE.Box3(); w.g.traverse(o => { if (o.isMesh && o.visible && !(o.material.transparent && o.material.opacity < 0.05) && !o.userData.noBox) bb.expandByObject(o, true); }); return { moved, low: bb.min.y - w.pos.y, top: bb.max.y - w.pos.y, st: w.state }; }, [st, at]);
      const shoot = async (tag, side) => { await ev(([side]) => { const w = window.__boss, h = (w.h || 3) * 0.55, dist = Math.max(6.5, (w.h || 3) * 2.0), q = window.__cam || {};
          const pos = side ? new THREE.Vector3(w.pos.x + (q.sx || 0), w.pos.y + h, w.pos.z + dist * (q.zs || 1)) : new THREE.Vector3(w.pos.x + (q.fx || 3.6), w.pos.y + h * 0.9, w.pos.z + dist * 0.85 * (q.zs || 1));
          const c = SH.gfx.camera; c.position.copy(pos); c.fov = 48; c.updateProjectionMatrix(); c.lookAt(w.pos.x, w.pos.y + h * 0.85, w.pos.z); SH.actors.player.fig.group.visible = false; SH.test.render(); }, [side]); await page.screenshot({ path: out + '/' + name + '-' + tag + '.png' }); };
      const tag = st + '-' + String(at).replace('.', '');
      await shoot(tag + '-side', true); await shoot(tag + '-front', false); await ev(() => { SH.test.frozen = false; SH.actors.player.fig.group.visible = true; });
      check(name + ' ' + tag + ': the body is posed, nothing under the road', (st === 'stalk' || r.moved > 0.4) && (r.low > -0.35 || (B.planted || []).includes(st)), r);
    }
  }
  check('No script errors', errs.length === 0, errs.slice(0, 3)); console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(x => x) ? 0 : 1);
})();
