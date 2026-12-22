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
  captain: { part: 'jumpVault', ready: () => SH.story.step === 'vault' && SH.vault.floor === 0,
    spawn: () => { const Vt = SH.vault, X = Vt.X0 + Vt.floor * Vt.DX; for (const f of SH.actors.wolves) { f.gone = true; f.dead = true; if (f.g) SH.gfx.scene.remove(f.g); } const w = Vt.spawn('captain', X, 20); w.yaw = Math.PI / 2; w.free = true; SH.ui.boss(null); const p = SH.actors.player; p.pos.set(X + 2.6, 0, 20); p.control = false; return w; },
    cam: { d: 4.2, fx: 1.6 }, planted: ['rise', 'dead'],   // up out of the floor, and back down into it
    states: [['rise', 0.5], ['stalk', 1.2], ['windup', 0.7], ['swing', 0.1], ['swing', 0.3], ['stuck', 0.6], ['hurt', 0.15], ['dead', 0.35]] },
  tidecaller: { part: 'jumpVault', ready: () => SH.story.step === 'vault' && SH.vault.floor === 0,
    spawn: () => { const Vt = SH.vault, X = Vt.X0 + Vt.floor * Vt.DX; for (const f of SH.actors.wolves) { f.gone = true; f.dead = true; if (f.g) SH.gfx.scene.remove(f.g); } const w = Vt.spawn('tidecaller', X, 20); w.yaw = Math.PI / 2; w.called = 1; SH.ui.boss(null); const p = SH.actors.player; p.pos.set(X + 3.4, 0, 20); p.control = false; return w; },
    planted: ['rise', 'dead'], cam: { d: 7.5, fx: 2.2 },
    states: [['rise', 1.0], ['call', 0.6], ['stalk', 1.2], ['windup', 0.9], ['swing', 0.12], ['swing', 0.4], ['stuck', 0.5], ['kneel', 1.0], ['end', 2.0], ['dead', 0.5], ['throw', 0.35]] },
  ashwarden: { part: 'jumpAsh', ready: () => SH.story.step === 'ash',
    spawn: () => { for (const f of SH.actors.wolves) { f.gone = true; f.dead = true; if (f.g) SH.gfx.scene.remove(f.g); } const w = SH.ash.spawn('warden', 0, 56, { zone: 'c' }); w.yaw = Math.PI / 2; w.aggro = true; w.armour = false; SH.ui.boss(null); const p = SH.actors.player; p.pos.set(805, 0, 56); p.control = false; return w; },
    planted: ['rise', 'dead', 'stuck'], cam: { d: 6.5, fx: 3 },   // stuck: its fists are in the ground
    states: [['sleep', 0.8], ['roar', 0.3], ['roar', 0.9], ['walk', 1.0], ['raise', 0.45], ['slam', 0.1], ['stuck', 0.6], ['crouch', 0.5], ['charge', 0.3], ['hurt', 0.1], ['dead', 0.4]] },
  alpha: { part: 'jumpRing', ready: () => SH.story.step === 'ring',
    spawn: () => { const p = SH.actors.player, x = p.pos.x, z = p.pos.z; for (const f of SH.actors.wolves) { f.gone = true; f.dead = true; if (f.g) SH.gfx.scene.remove(f.g); } const w = SH.actors.addWolf(x - 2.4, z, { boss: true, size: 1.6, hp: 16, yaw: Math.PI / 2, fur: '#c4c8da', furD: '#8a90a8', furL: '#f4f6ff', mane: true, scar: true, name: 'THE PALE ALPHA' }); w.aggro = true; w.cr = 0.7; w.chain = 9; SH.ui.boss(null); p.control = false; return w; },
    cam: { d: 4.5, fx: 2 },
    states: [['sleep', 0.8], ['roar', 0.6], ['circle', 1.0], ['crouch', 0.5], ['lunge', 0.12], ['lunge', 0.3], ['pant', 0.8], ['hurt', 0.1], ['dead', 1.0]] },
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
      const r = await ev(async ([st, at]) => { const w = window.__boss; w.dead = st === 'dead'; w.gone = false; if (!w.g.parent) SH.gfx.scene.add(w.g); w.g.scale.setScalar(1); w.state = st === 'throw' ? 'stalk' : st; w.st = w.t; if (st === 'throw') { w.throwT = 0.7; w.stage = 1; } if (st !== 'rise' && st !== 'climb') w.g.position.y = w.pos.y; w.hitDone = true; w.ldx = 1; w.ldz = 0; w.cdx = 1; w.cdz = 0; w.kx = w.kx || 0; w.kz = w.kz || 0; w.slammed = true; w.rained = true; w.summoned = true; w.hp = Math.max(w.hp, 1);
          const t0 = performance.now(); while ((performance.now() - t0) / 1000 < at) await new Promise(r => requestAnimationFrame(r));
          SH.test.frozen = true; const R = w.g.userData.R; let moved = 0; if (R) for (const j of R.list) moved += Math.abs(j.g.rotation.x - j.rest.x) + Math.abs(j.g.rotation.y - j.rest.y) + Math.abs(j.g.rotation.z - j.rest.z);
          w.g.updateMatrixWorld(true); const bb = new THREE.Box3(); let lowBy = ''; w.g.traverse(o => { if (o.isMesh && o.visible && !(o.material.transparent && o.material.opacity < 0.05) && !o.userData.noBox) { const y0 = bb.min.y; const kids = o.children; o.children = []; bb.expandByObject(o, true); o.children = kids; /* itself, not the soft halo of a light that hangs on it */ if (bb.min.y < y0 && R) { let q = o; while (q && !R.list.some(j => j.g === q)) q = q.parent; const j = q && R.list.find(j => j.g === q); lowBy = j ? j.name : '?'; } } }); return { moved, lowBy, low: bb.min.y - w.pos.y, top: bb.max.y - w.pos.y, st: w.state }; }, [st, at]);
      const shoot = async (tag, side) => { await ev(([side]) => { const w = window.__boss, h = (w.h || 3) * 0.55, q = window.__cam || {}, dist = q.d || Math.max(6.5, (w.h || 3) * 2.0);
          const pos = side ? new THREE.Vector3(w.pos.x + (q.sx || 0), w.pos.y + h, w.pos.z + dist * (q.zs || 1)) : new THREE.Vector3(w.pos.x + (q.fx || 3.6), w.pos.y + h * 0.9, w.pos.z + dist * 0.85 * (q.zs || 1));
          const c = SH.gfx.camera; c.position.copy(pos); c.fov = 48; c.updateProjectionMatrix(); c.lookAt(w.pos.x, w.pos.y + h * 0.85, w.pos.z); SH.actors.player.fig.group.visible = false; SH.test.render(); }, [side]); await page.screenshot({ path: out + '/' + name + '-' + tag + '.png' }); };
      const tag = st + '-' + String(at).replace('.', '');
      await shoot(tag + '-side', true); await shoot(tag + '-front', false); await ev(() => { SH.test.frozen = false; SH.actors.player.fig.group.visible = true; });
      check(name + ' ' + tag + ': the body is posed, nothing under the road', (st === 'stalk' || r.moved > 0.4) && (r.low > -0.35 || (B.planted || []).includes(st)), r);
    }
  }
  check('No script errors', errs.length === 0, errs.slice(0, 3)); console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(x => x) ? 0 : 1);
})();
