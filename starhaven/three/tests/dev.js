// The developer menu: the ` key opens a DEV tab; its switches and buttons do what they say (god mode, fly, game
// speed, the hour held, a wolf spawned and every foe defeated, saved spots, wireframe and outlines, the HUD hidden),
// Settings can turn it on and off, and nothing in it throws. Usage: node tests/dev.js [screenshot dir]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2]; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), results = [];
  const ev = (f, a) => page.evaluate(f, a);
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await page.goto(URL); await ev(() => { localStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); }); await page.goto(URL); await page.waitForTimeout(1500);
  await ev(() => { SH.test.fast = true; SH.startAt('jumpCh1'); }); let t0 = Date.now(); while (Date.now() - t0 < 60000 && !(await ev(() => SH.story.step === 'ch1' && !SH.story.busy))) await page.waitForTimeout(250);
  for (let i = 0; i < 40 && await ev(() => SH.ui.blocking()); i++) { await page.mouse.click(422, 330); await page.waitForTimeout(200); }   // through the page between scenes
  await page.waitForTimeout(800);
  check('Off by default: no DEV tab', await ev(() => { SH.ui.menu(true); const has = !!document.querySelector('#menu [data-tab="dev"]'); SH.ui.menu(false); return !has; }));
  await page.keyboard.press('Backquote'); await page.waitForTimeout(200);
  check('The ` key opens the DEV tab', await ev(() => document.getElementById('menu').classList.contains('show') && SH.menu.tab === 'dev' && !!document.querySelector('#menu [data-da="heal"]')));
  if (out) await page.screenshot({ path: out + '/dev-menu.png' });
  const click = sel => page.click('#menu ' + sel);
  // god mode
  await click('[data-dv="god"]'); await ev(() => { SH.ui.menu(false); const p = SH.actors.player; p.inv = 0; p.state = 'free'; SH.actors.hurtPlayer(1, 0); });
  check('God mode: a hit takes nothing', await ev(() => SH.actors.player.hp === SH.T.hearts), await ev(() => SH.actors.player.hp));
  // fly
  await page.keyboard.press('Backquote'); await click('[data-dv="fly"]'); await ev(() => SH.ui.menu(false));
  const y0 = await ev(() => SH.actors.player.pos.y); await ev(() => SH.input.press('dodge')); await page.waitForTimeout(300);   /* the roll button lifts her (a line of narration can take the keyboard's Space mid-test) */
  check('Fly: up she goes, and stays', (await ev(() => SH.actors.player.pos.y)) > y0 + 1.5, { y0, y: await ev(() => SH.actors.player.pos.y) });
  await page.keyboard.press('Backquote'); await click('[data-da="ground"]');
  check('Back to the ground', await ev(() => !SH.dev.fly && Math.abs(SH.actors.player.pos.y - SH.world.height(SH.actors.player.pos.x, SH.actors.player.pos.z)) < 0.05));
  // speed and hour
  await click('[data-da="speed"]'); check('Game speed steps to 2x', await ev(() => SH.dev.speed === 2 && SH.dev.scale() === 2));
  await click('[data-da="speed"]'); await click('[data-da="speed"]'); await click('[data-da="speed"]'); await click('[data-da="speed"]'); await click('[data-da="speed"]');
  check('...and back round to 1x', await ev(() => SH.dev.speed === 1));
  await click('[data-da="hour"]'); const h = await ev(() => SH.dev.hour); await ev(() => SH.ui.menu(false)); await page.waitForTimeout(400);
  check('Time of day held', !!h && await ev(() => SH.story.hourNow === SH.dev.hour && SH.story.forceHour === SH.dev.hour), h);
  await page.keyboard.press('Backquote'); const L = await ev(() => Object.keys(SH.gfx.HOURS).length); for (let i = 0; i < L; i++) await click('[data-da="hour"]');
  check('...and given back to the story', await ev(() => SH.dev.hour === null));
  // saved spot
  await click('[data-da="mark0"]'); await ev(() => { SH.ui.menu(false); SH.actors.player.pos.x += 12; }); await page.keyboard.press('Backquote'); await click('[data-da="goto0"]');
  check('Saved spot: back where she was', await ev(() => Math.abs(SH.actors.player.pos.x - SH.dev.marks[0].x) < 0.01));
  // enemies
  await page.keyboard.press('Backquote'); await click('[data-da="wolf"]'); const n1 = await ev(() => SH.actors.wolves.filter(w => !w.dead).length);
  check('A wolf spawned', n1 >= 1, n1);
  await click('[data-dv="freeze"]'); await ev(() => SH.ui.menu(false)); const w0 = await ev(() => { const w = SH.actors.wolves.find(w => !w.dead); return [w.pos.x, w.pos.z]; }); await page.waitForTimeout(700);
  check('Frozen enemies do not move', await ev(a => { const w = SH.actors.wolves.find(w => !w.dead); return Math.hypot(w.pos.x - a[0], w.pos.z - a[1]) < 0.001; }, w0));
  if (out) { await ev(() => { SH.test.render(); }); await page.screenshot({ path: out + '/dev-wolf.png' }); }
  await page.keyboard.press('Backquote'); await click('[data-dv="freeze"]'); await click('[data-da="kill"]');
  check('Every enemy defeated', await ev(() => SH.actors.wolves.every(w => w.dead || w.gone)));
  // picture
  await click('[data-dv="wire"]'); await click('[data-dv="noInk"]'); await click('[data-dv="noHud"]'); await click('[data-dv="stats"]'); await ev(() => SH.ui.menu(false)); await page.waitForTimeout(500);
  { const r = await ev(() => { let wire = 0, ink = 0; SH.gfx.scene.traverse(o => { if (o.userData.isInk && o.visible) ink++; if (o.material && o.material.wireframe) wire++; }); return { wire, ink, hud: getComputedStyle(document.getElementById('hud')).display, dbg: (document.getElementById('debug') || {}).textContent }; });
    check('Wireframe, no outlines, HUD hidden, stats shown', r.wire > 50 && r.ink === 0 && r.hud === 'none' && (r.dbg || '').length > 10, r); }
  if (out) await page.screenshot({ path: out + '/dev-wire.png' });
  await page.keyboard.press('Backquote'); await click('[data-dv="wire"]'); await click('[data-dv="noInk"]'); await click('[data-dv="noHud"]');
  check('...and all back', await ev(() => { let wire = 0, ink = 0; SH.gfx.scene.traverse(o => { if (o.userData.isInk && o.visible) ink++; if (o.material && o.material.wireframe) wire++; }); return wire === 0 && ink > 10 && getComputedStyle(document.getElementById('hud')).display !== 'none'; }));
  // off from the tab, on again from Settings
  await click('[data-da="off"]'); check('Turned off: the DEV tab goes', await ev(() => !SH.dev.on && !document.querySelector('#menu [data-tab="dev"]') && SH.menu.tab === 'settings'));
  await click('[data-set="devOn"]'); check('Settings turns it back on', await ev(() => SH.dev.on && !!document.querySelector('#menu [data-tab="dev"]')));
  // a controller: the tab is reachable with the tab buttons, and its rows with up and down
  await ev(() => { SH.menu.tab = 'game'; SH.menu.render(); SH.ui.menu(true); SH.menu.tab = 'game'; for (let i = 0; i < 7; i++) SH.menu.key('tabR'); }); check('Controller: RB reaches the DEV tab', await ev(() => SH.menu.tab === 'dev'), await ev(() => SH.menu.tab));
  await ev(() => { SH.dev.toggle('god'); SH.ui.menu(false); });
  check('No script errors', errs.length === 0 && (await ev(() => SH.errors.length)) === 0, errs.concat(await ev(() => SH.errors)));
  console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(x => x) ? 0 : 1);
})();
