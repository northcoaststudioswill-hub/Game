// The Low Town: Chapter 2's city opened up east of the foot of the Lamp Road. Chapter 1's street keeps its old edges;
// between Chapter 2's parts the arch is open: the Night Market, the Star-Watch and its bell, the Lantern Quay, the bridge
// and the Wishing Tree, all walkable without a seam; nine people to talk to; seven paper lanterns to paint, a wish, a
// light on the river, the bell; all of it kept in the save and still there when she comes back.
// Usage: node starhaven/three/tests/lowtown.js outDir
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const FILE = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html');
  await page.goto(FILE); await page.waitForTimeout(1200);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(350); await page.screenshot({ path: `${out}/low-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const advance = async (cond, ms, pick) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') })).catch(() => ({}));
      if (s.ch) await page.click(`#choices .choice:nth-child(${pick || 1})`).catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  const X = 500;
  // before the city is opened (Chapter 1's street): the old edge holds
  check('Chapter 1\'s street keeps its edge: no way east at the foot of the road', await ev(() => { const r = SH.world.resolve(520, -41.3, 0.35); return !SH.low.open && r[0] <= 513.01; }));
  const begin = async (next, from) => { await ev(a => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.save.put('hub', { next: a[0], from: a[1] }); SH.startAt('jumpHub'); }, [next, from]);
    return advance(() => SH.story.step === 'hub' && !SH.story.busy && SH.actors.player.control, 40000); };
  await ev(() => localStorage.removeItem('starhaven3d.save'));
  check('She comes out into the city and the Low Town is open', await begin('jumpLib', 'ring') && await ev(() => SH.low.open && SH.low.built));
  check('Nine people in the Low Town, and its things to do', await ev(() => SH.actors.npcs.filter(n => /^lt/.test(n.id) && !n.hidden).length === 9 && SH.story.things.filter(t => /^lowlan/.test(t.id)).length === 7 && ['lowbell', 'lowglass', 'lowtree', 'lowfloat', 'lowshrine', 'lowwell'].every(id => SH.story.things.some(t => t.id === id))));
  const walk = await ev(() => { const X = 500, W = SH.world, P = [[10, -41.3], [20, -41.3], [30, -41.3], [41, -58], [41, -66], [41, -96], [41, -66], [50, -51], [57, -51], [60, -51], [65, -51], [71, -51], [81, -51], [92, -51], [100, -51], [112, -70], [100, -34]]; const bad = []; let prev = null;
    for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2); for (let k = 0; k <= n; k++) { const x = X + ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (Math.hypot(x - X - 106, z + 52) < 2) continue;   /* round the tree's trunk */
        const r = W.resolve(x, z, 0.35), h = W.height(r[0], r[1]); if (Math.hypot(r[0] - x, r[1] - z) > 0.6) bad.push(['push', x - X, z]); if (prev != null && Math.abs(h - prev) > 0.3) bad.push(['step', x - X, z, prev, h]); prev = h; } } return bad.slice(0, 6); });
  check('Lane, market, hill, steps, quay, bridge and garden join without a seam or a wall of air', walk.length === 0, walk);
  check('The river holds her: no walking on the Dusk', await ev(() => { const r = SH.world.resolve(580, -70, 0.35); return r[0] <= 571.01 || r[0] >= 591.99; }));
  const go = async id => { await ev(id => { const t = SH.story.things.find(q => q.id === id), p = SH.actors.player; p.pos.set(t.x, SH.world.height(t.x, t.z), t.z); }, id); await page.waitForTimeout(200); await ev(() => SH.story.interact()); await page.waitForTimeout(150); };
  const talk = async id => { await ev(id => { const n = SH.actors.npcs.find(q => q.id === id), p = SH.actors.player; p.pos.set(n.pos.x + 1.1, n.pos.y, n.pos.z + 0.4); }, id); await page.waitForTimeout(250); await ev(() => SH.story.interact()); await page.waitForTimeout(150); };
  await ev(() => { const p = SH.actors.player; p.pos.set(526, 0, -41.3); p.yaw = Math.PI / 2 + 0.4; SH.cam.snapBehind(); }); await page.waitForTimeout(600); await ev(() => SH.cam.snapBehind()); await snap('market');
  // the seven paper lanterns
  for (let i = 0; i < 7; i++) { await go('lowlan' + i); await advance(() => !SH.story.busy, 15000); }
  check('Seven paper lanterns painted alight, kept, and a spark for the set', await ev(() => { const s = SH.save.get(); return Object.keys((s.low || {}).lan || {}).length === 7 && SH.low.paper.every(p => p.lit) && (s.sparks || {})['low:lanterns'] === 1 && !SH.story.things.some(t => /^lowlan/.test(t.id)); }));
  // the bell, the spyglass, the wish, the light on the river
  await go('lowbell'); await page.waitForTimeout(1800); await snap('bell-view'); await advance(() => !SH.story.busy, 25000);
  check('The bell rings out over the city, once for the journal', await ev(() => (SH.save.get().low || {}).bell === 1 && SH.cam.mode !== 'cine'));
  await go('lowglass'); await page.waitForTimeout(900); await snap('spyglass'); await advance(() => !SH.story.busy, 15000);
  check('The spyglass shows the palace, then gives her back the camera', await ev(() => SH.cam.mode !== 'cine' && SH.actors.player.control));
  await go('lowtree'); await advance(() => !SH.story.busy, 20000, 2);
  check('A wish tied to the Wishing Tree: the one she chose, kept', await ev(() => (SH.save.get().low || {}).wish === 2 && /LOOK at her wish/.test(SH.story.things.find(t => t.id === 'lowtree').label)));
  await snap('tree');
  await go('lowfloat'); await advance(() => !SH.story.busy, 20000, 1);
  check('A light set afloat on the Dusk, kept', await ev(() => (SH.save.get().low || {}).float === 1));
  await ev(() => { SH.actors.player.hp = 1; }); await talk('lt2'); const pie = await advance(() => !SH.story.busy, 15000);
  check('Hob\'s pie puts her right', pie && await ev(() => SH.actors.player.hp === SH.T.hearts));
  let said = 0; for (const id of ['lt1', 'lt3', 'lt4', 'lt5', 'lt6', 'lt7', 'lt8', 'lt9']) { await talk(id); const open = await page.waitForFunction(() => document.getElementById('dialog').classList.contains('show'), null, { timeout: 5000, polling: 50 }).then(() => true).catch(() => false); if (open) said++; await advance(() => !SH.story.busy, 15000); }
  check('Everyone in the Low Town has something to say', said === 8, { said });
  check('The journal lists what she did there', await ev(() => { const e = SH.story.errands().map(q => q[0]).join('|'); return /7 of 7/.test(e) && /wish/i.test(e) && /bell/i.test(e) && /river/i.test(e); }));
  // back another day (by night): everything still as she left it
  await page.reload(); await page.waitForTimeout(1200);
  check('Coming back to the city: the lanterns still lit, the wish still on the tree', await begin('jumpRoofs', 'library') && await ev(() => SH.low.paper.every(p => p.lit) && !SH.story.things.some(t => /^lowlan/.test(t.id)) && /LOOK at her wish/.test(SH.story.things.find(t => t.id === 'lowtree').label)));
  for (const [n, lx, z, yaw] of [['night-market', 27, -41.3, Math.PI / 2 + 0.5], ['night-quay', 64, -68, 0.25], ['night-tree', 97, -49, Math.PI / 2 - 0.3], ['night-watch', 41, -84.5, 0]]) {
    await ev(a => { const p = SH.actors.player; p.pos.set(500 + a[0], SH.world.height(500 + a[0], a[1]), a[1]); p.yaw = a[2]; SH.cam.snapBehind(); }, [lx, z, yaw]); await page.waitForTimeout(700); await ev(() => SH.cam.snapBehind()); await snap(n); }
  await ev(() => { SH.ui.cine(true); SH.cam.cine(new THREE.Vector3(541, 15.5, -103), new THREE.Vector3(506, 8, 30), 50); }); await snap('night-city-from-the-watch'); await ev(() => { SH.ui.cine(false); SH.cam.endCine(0.01); });
  check('No script errors', errs.length === 0, errs);
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(Boolean) ? 0 : 1);
})();
