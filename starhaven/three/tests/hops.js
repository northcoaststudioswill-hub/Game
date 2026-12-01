// Every jump a player has to make, made the way a player makes it: on the rooftops behind Vesper, and across the glass
// pit in the Ring. From the far edge of one roof or slab, run at the next, JUMP, JUMP again in the air if it is far or
// high, DASH if it is further still, with the game's own physics stepped by hand. Each must be makeable; the report says
// what it took (one jump, two, a dash), so nothing that blocks a run hides behind the tests' teleports.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const results = []; const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const errs = [];
  for (const where of ['roofs', 'pit']) {
    const page = await b.newPage({ viewport: { width: 640, height: 300 } }); page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
    await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1000); const ev = (f, a) => page.evaluate(f, a);
    await ev(w => { localStorage.removeItem('starhaven3d.save'); SH.test.fast = true; SH.test.auto = true; SH.settings.textSpeed = 'instant'; SH.startAt(w === 'roofs' ? 'jumpRoofs' : 'jumpRing'); }, where);
    const t0 = Date.now(); while (Date.now() - t0 < 90000 && !(await ev(w => w === 'roofs' ? SH.roofs.active && !SH.story.busy && SH.actors.player.climb : SH.ring.armed && !SH.story.busy, where))) { await page.mouse.click(320, 260); await page.waitForTimeout(150); }
    if (where === 'pit') { await ev(() => { SH.ring.pitOpen = true; SH.ring.phase = 4; const p = SH.actors.player; p.pos.set(SH.ring.RX, 0, 16.4); p.yaw = 0; });
      const t1 = Date.now(); while (Date.now() - t1 < 15000 && !(await ev(() => !!SH.ring.run && SH.actors.player.climb && !SH.story.busy))) { await page.mouse.click(320, 260); await page.waitForTimeout(150); } }
    // the stepping stones: [x, z, half-width or radius, top, round?]
    const P = await ev(w => w === 'roofs' ? SH.roofs.ROOFS.map(r => ({ x: SH.roofs.OX + r[0], z: r[1], hw: r[2], hd: r[3], top: r[4] })) : [{ x: SH.ring.RX, z: 17.6, hw: 3, hd: 0.9, top: 0 }].concat(SH.ring.SLABS.map(s => ({ x: SH.ring.RX + s[0], z: s[1], r: s[2], top: s[3] }))).concat([{ x: SH.ring.RX, z: 52, hw: 4, hd: 2.5, top: 0 }]), where);
    for (let i = 0; i + 1 < P.length; i++) {
      let made = null;
      for (const plan of ['jump', 'double', 'dash']) {
        const r = await ev(([A, B, plan]) => { const p = SH.actors.player, I = SH.input;
          // stand at A's edge nearest B, facing it
          const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d;
          const reach = A.r ? A.r - 0.35 : Math.min(Math.abs(ux) > 1e-3 ? (A.hw - 0.35) / Math.abs(ux) : 99, Math.abs(uz) > 1e-3 ? (A.hd - 0.35) / Math.abs(uz) : 99);
          SH.test.frozen = true; p.pos.set(A.x + ux * reach * 0.55, A.top, A.z + uz * reach * 0.55); p.vy = 0; p.air = false; p.jumps = 0; p.dashUsed = false; p.state = 'free'; p.control = true; p.yaw = Math.atan2(ux, uz); SH.cam.yaw = p.yaw; p.inv = 9; p.hp = 9;
          I.script = { x: 0, y: 1 }; let t = 0, jumped = 0, dashed = false, land = null;
          for (let f = 0; f < 240; f++) { const dist = Math.hypot(p.pos.x - A.x, p.pos.z - A.z), onEdge = !p.air && f > 3 && (A.r ? dist > A.r - 0.45 : Math.abs(p.pos.x - A.x) > A.hw - 0.45 || Math.abs(p.pos.z - A.z) > A.hd - 0.45);
            if (!jumped && onEdge) { I.press('dodge'); jumped = 1; }
            else if (jumped === 1 && plan !== 'jump' && p.air && p.vy < 0.5) { I.press('dodge'); jumped = 2; }
            else if (jumped === 2 && plan === 'dash' && p.air && !dashed && p.vy < 1) { I.press('bow'); dashed = true; }
            SH.test.step(1, 1 / 60); t++;
            const onB = B.r ? Math.hypot(p.pos.x - B.x, p.pos.z - B.z) < B.r : Math.abs(p.pos.x - B.x) < B.hw && Math.abs(p.pos.z - B.z) < B.hd;
            if (jumped && !p.air && onB && Math.abs(p.pos.y - B.top) < 0.15) { land = { frames: t }; break; }
            if (p.pos.y < Math.min(A.top, B.top) - 3) break; }
          I.script = null; SH.test.frozen = false; return land; }, [P[i], P[i + 1], plan]);
        if (r) { made = plan; break; }
      }
      check(`${where}: ${i} to ${i + 1} can be made`, !!made, { with: made || 'nothing', gap: +(Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z)).toFixed(1), up: +(P[i + 1].top - P[i].top).toFixed(1) });
    }
    await page.close();
  }
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
