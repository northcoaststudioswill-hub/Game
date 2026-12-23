// Desktop mouse look (pointer lock) and the controller pick, for the playtest
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route(/fonts\./, r => r.abort()); await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  let pass = 0, fail = 0; const check = (n, ok, d) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || d === undefined ? '' : ' ' + JSON.stringify(d))); };
  const ev = (f, a) => page.evaluate(f, a);
  check('The title tells keyboard players how to use a controller', await ev(() => { const e = document.getElementById('title-keys'); return !!e && getComputedStyle(e).display !== 'none' && /controller/i.test(e.textContent); }));
  await ev(() => { SH.startAt('jumpHub'); }); await page.waitForTimeout(1500);
  { const t0 = Date.now(); while (Date.now() - t0 < 90000) { if (await ev(() => SH.ui.blocking())) await page.mouse.click(640, 612); if (await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control && !SH.ui.blocking())) break; await page.waitForTimeout(200); } }
  await page.waitForTimeout(800);
  await page.mouse.move(200, 200); await page.waitForTimeout(100); const turn0 = await ev(() => SH.cam.yaw);
  await page.mouse.click(640, 300); await page.waitForTimeout(400);
  const locked = await ev(() => document.pointerLockElement === document.getElementById('stage'));
  check('A click on the game captures the mouse', locked, await ev(() => ({ noLock: SH.input.noLock })));
  check('...and that first click does not swing', await ev(() => SH.actors.player.state !== 'attack'));
  check('...nor throw the view round', Math.abs(await ev(y => SH.angDiff(y, SH.cam.yaw), turn0)) < 0.1);
  if (locked) {
    { const p = ev(() => SH.ui.choose(['one', 'two'])); await page.waitForTimeout(500); const free = await ev(() => !document.pointerLockElement); await page.click('#choices .choice:nth-child(2)'); const got = await p; await page.waitForTimeout(500);
      check('A choice frees the mouse, and once it is made the mouse is captured again', free && got === 1 && await ev(() => document.pointerLockElement !== null)); }
    const y0 = await ev(() => SH.cam.yaw != null ? SH.cam.yaw : SH.gfx.camera.rotation.y);
    for (let i = 0; i < 10; i++) { await ev(() => document.dispatchEvent(new MouseEvent('mousemove', { movementX: 25, movementY: 0 }))); await page.waitForTimeout(30); }
    await page.waitForTimeout(300);
    const y1 = await ev(() => SH.cam.yaw != null ? SH.cam.yaw : SH.gfx.camera.rotation.y);
    check('Moving the mouse turns the camera, no button held', Math.abs(y1 - y0) > 0.15, { y0, y1 });
    await page.mouse.down({ button: 'left' }); await page.waitForTimeout(150); let s1 = await ev(() => SH.actors.player.state); await page.mouse.up({ button: 'left' });
    { const t0 = Date.now(); while (s1 === 'free' && Date.now() - t0 < 3000) { await page.waitForTimeout(40); s1 = await ev(() => SH.actors.player.state); } }   // slow motion under load: the click may not have reached a frame yet
    check('Left click strikes', s1 === 'attack', s1); { const t0 = Date.now(); while (Date.now() - t0 < 15000 && await ev(() => SH.actors.player.state !== 'free')) await page.waitForTimeout(100); }
    await page.mouse.down({ button: 'right' }); await page.waitForTimeout(400); const s2 = await ev(() => SH.actors.player.state); const n0 = await ev(() => SH.actors.arrows.length);
    await page.mouse.up({ button: 'right' }); { const t0 = Date.now(); while (Date.now() - t0 < 8000 && !(await ev(n => SH.actors.arrows.length > n, n0))) await page.waitForTimeout(100); }
    check('Holding right draws the bow, letting go looses', s2 === 'bow' && await ev(n => SH.actors.arrows.length > n, n0), s2);
    await page.waitForTimeout(1200);
    const till = async (f, a) => { const t0 = Date.now(); while (Date.now() - t0 < 9000) { if (await ev(f, a)) return true; await page.waitForTimeout(80); } return false; };   // (a slow machine takes its time over each of these)
    await till(() => !!document.pointerLockElement); await ev(() => document.exitPointerLock());
    check('Esc (the browser freeing the mouse) pauses the game', await till(() => document.getElementById('menu').classList.contains('show')));
    await page.waitForTimeout(500); await page.keyboard.press('Escape');
    check('...and Esc closes the menu again', await till(() => !document.getElementById('menu').classList.contains('show')));
    await page.mouse.click(640, 300); await page.waitForTimeout(400);
    await ev(() => SH.ui.menu(true)); await page.waitForTimeout(300);
    check('Opening the menu from a controller gives the cursor back', await ev(() => document.pointerLockElement === null));
    await ev(() => SH.ui.menu(false));
    await page.waitForTimeout(400);
    check('Back in play with the mouse free, a cue says click to look', await till(() => document.body.classList.contains('mcue') && getComputedStyle(document.getElementById('mcue')).opacity > 0.5));
    await page.mouse.click(640, 300); await page.waitForTimeout(500);
    check('...and it goes once the mouse is captured again', await ev(() => document.pointerLockElement !== null && !document.body.classList.contains('mcue')));
  }
  // ---- the controller pick: a wheel listed first, the Xbox pad second
  await ev(() => { const btn = () => ({ pressed: false, value: 0 }); const mk = (mapping, axes, idx) => ({ id: mapping ? 'Xbox Wireless Controller (STANDARD GAMEPAD)' : 'Racing Wheel', index: idx, connected: true, mapping, timestamp: performance.now(), axes, buttons: Array.from({ length: 17 }, btn) });
    window.__pads = [mk('', [1, 0, 0, 0], 0), mk('standard', [0, -1, 0, 0], 1)]; navigator.getGamepads = () => window.__pads; });
  await page.waitForTimeout(400);
  const mv = await ev(() => ({ x: SH.input.move.x, y: SH.input.move.y, dev: SH.input.device, id: SH.input.pad && SH.input.pad.id }));
  check('With another device listed first, the Xbox pad is the one read', Math.abs(mv.x) < 0.05 && mv.y > 0.9 && /Xbox/.test(mv.id || ''), mv);
  check('...and the prompts switch to the controller', mv.dev === 'pad', mv.dev);
  await page.screenshot({ path: out + '/mouselook-pad.png' });
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(pass + ' of ' + (pass + fail) + ' passed'); await b.close(); process.exit(fail ? 1 : 0);
})();
