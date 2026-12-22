// A controller, start to finish: a pretend gamepad (navigator.getGamepads) drives the title, the how-to-play card,
// the pause menu (moving, changing tabs, changing a setting, going back), a choice, holding Y to draw the bow, and
// the chapter list. Screenshots of the menus with the gold focus ring in the folder given.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.addInitScript(() => {   // a standard-mapping pad whose buttons the test presses
    const pad = { connected: true, mapping: 'standard', id: 'test pad', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__pad = pad; navigator.getGamepads = () => [pad];
  });
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a); const results = [];
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra != null ? ' ' + JSON.stringify(extra) : '')); };
  const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  const press = async (n, hold) => { await ev(i => { window.__pad.buttons[i] = { pressed: true, value: 1 }; }, BTN[n]); await page.waitForTimeout(hold || 90); await ev(i => { window.__pad.buttons[i] = { pressed: false, value: 0 }; }, BTN[n]); await page.waitForTimeout(90); };
  const shot = n => page.screenshot({ path: `${out}/pad-${n}.png` });
  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; });

  // the title
  await press('DOWN'); await page.waitForTimeout(100);
  check('On the title the pad shows a focus ring and the controller line', await ev(() => !!document.querySelector('#title .navf') && getComputedStyle(document.getElementById('title-pad')).display !== 'none'));
  await shot('title');
  const onBegin = await ev(() => document.querySelector('#title .navf').id); if (onBegin !== 'start') { await press('UP'); }
  await ev(() => { const L = [...document.querySelectorAll('#title-btns button')].filter(b => !b.hidden); });
  for (let i = 0; i < 6 && await ev(() => document.querySelector('#title .navf') && document.querySelector('#title .navf').id !== 'start'); i++) await press('DOWN');
  await press('A'); await page.waitForTimeout(400);
  check('A on BEGIN opens How to play, showing the controller', await ev(() => document.getElementById('howto').classList.contains('show') && /Left stick/.test(document.querySelector('#howto .h-body').textContent)));
  await shot('howto');
  await press('A'); await page.waitForTimeout(300);
  check('A closes it and the story starts', await ev(() => !document.getElementById('howto').classList.contains('show') && SH.story.step != null || document.getElementById('dialog').classList.contains('show')));
  // through the opening talk with A until she can move
  for (let i = 0; i < 120 && !(await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control)); i++) await press('A');
  check('A advances the dialogue until she has control', await ev(() => !SH.story.busy && SH.actors.player.control));

  // the pause menu
  await press('START'); await page.waitForTimeout(200);
  check('START opens the menu with the first button ringed', await ev(() => document.getElementById('menu').classList.contains('show') && !!document.querySelector('#menu .navf')));
  await press('DOWN'); const t0 = await ev(() => SH.menu.navI);
  await press('RB'); await press('RB'); await press('RB'); await press('RB');
  check('DOWN moves, RB moves through the tabs (to CONTROLS)', t0 === 1 && await ev(() => SH.menu.tab === 'controls'), await ev(() => SH.menu.tab));
  await shot('menu-controls');
  await press('RB'); const sp0 = await ev(() => SH.settings.textSpeed);
  // find Text speed and change it with RIGHT
  for (let i = 0; i < 24 && !(await ev(() => { const f = document.querySelector('#menu .navf'); return f && f.dataset.set === 'textSpeed'; })); i++) await press('DOWN');
  await press('RIGHT');
  check('In SETTINGS, RIGHT on Text speed changes it', await ev(s => SH.settings.textSpeed !== s, sp0), await ev(() => SH.settings.textSpeed));
  await shot('menu-settings');
  await ev(s => { SH.settings.textSpeed = 'instant'; }, sp0);
  await press('LB'); await press('LB'); await press('LB'); await press('LB'); await press('LB');
  check('LB goes back through the tabs to GAME', await ev(() => SH.menu.tab === 'game'));
  await press('B'); await page.waitForTimeout(200);
  check('B closes the menu', await ev(() => !document.getElementById('menu').classList.contains('show')));
  // a choice
  const pick = ev(() => SH.ui.choose(['one', 'two', 'three']));
  await page.waitForTimeout(200); await press('DOWN'); await press('DOWN'); await press('A');
  check('In a choice, DOWN DOWN A picks the third', (await pick) === 2);
  await advanceA();
  // words still being written: A finishes them, and only the next A goes on; held down, the lines run past
  await ev(() => { SH.settings.textSpeed = 'slow'; window.__said = 0; SH.ui.say('nessa', 'a long line of words. '.repeat(40)).then(() => { window.__said = 1; }); });
  await press('A'); const typed = await ev(() => [document.getElementById('d-text').textContent.length, window.__said]);
  await press('A'); check('A finishes a line that is still being written, and the next A goes on', typed[0] === 880 && typed[1] === 0 && await ev(() => window.__said === 1), typed);
  await ev(() => { window.__said = 0; (async () => { for (let i = 0; i < 4; i++) await SH.ui.say('nessa', 'a long line of words. '.repeat(40)); window.__said = 1; })(); });
  await press('A', 4000); check('Holding A runs the lines past', await ev(() => window.__said === 1)); await ev(() => { SH.settings.textSpeed = 'instant'; }); await advanceA();
  const hurried = await ev(() => { window.__pick = null; SH.ui.choose(['one', 'two']).then(i => { window.__pick = i; }); SH.ui.key('interact'); return document.querySelectorAll('#choices .choice').length; });
  await page.waitForTimeout(450); const still = await ev(() => window.__pick); await press('A');
  check('The press that hurried the last line along does not pick the choice under it', hurried === 2 && still === null && await ev(() => window.__pick === 0));
  const rem = await ev(() => { SH.ui.say('wren', 'There you are.'); const a = SH.ui.key('attack'), b = SH.ui.key('dodge'), up = document.getElementById('dialog').classList.contains('show'); return { a, b, up }; });
  check('A remark in the middle of things leaves X and B to her', rem.a === false && rem.b === false && rem.up, rem); await advanceA();
  const cue = await ev(async () => { let n = 0; for (let i = 0; i < 8; i++) { await new Promise(r => requestAnimationFrame(r)); if (document.body.classList.contains('mcue')) n++; } return n; });
  check('"Click to look around" is not shown to someone holding a controller', cue === 0, cue);
  // the bow, held on Y
  await ev(() => { SH.actors.player.state = 'free'; SH.actors.player.cool = 0; });
  await ev(i => { window.__pad.buttons[i] = { pressed: true, value: 1 }; }, BTN.Y); for (let i = 0; i < 80 && !(await ev(() => SH.actors.player.draw >= 1)); i++) await page.waitForTimeout(100);
  const drawn = await ev(() => ({ st: SH.actors.player.state, d: SH.actors.player.draw }));
  await shot('bow');
  check('Holding Y draws the bow all the way (it no longer lets go at once)', drawn.st === 'bow' && drawn.d > 0.9, drawn);
  await ev(i => { window.__pad.buttons[i] = { pressed: false, value: 0 }; }, BTN.Y); await page.waitForTimeout(300);
  check('Letting go of Y looses an arrow', await ev(() => SH.actors.arrows.length > 0 && SH.actors.player.state !== 'bow'));
  // the chapter list from the title, on a reload
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1800); await ev(() => { SH.test.fast = true; });
  await press('DOWN'); for (let i = 0; i < 6 && await ev(() => document.querySelector('#title .navf') && document.querySelector('#title .navf').id !== 'chapters-btn'); i++) await press('DOWN');
  await press('A'); await page.waitForTimeout(150);
  check('A on CHAPTERS opens the list, ringed', await ev(() => !document.getElementById('chapters').hidden && !!document.querySelector('#chapters .navf')));
  await shot('chapters');
  await press('B');
  check('B closes the list again', await ev(() => document.getElementById('chapters').hidden));
  await press('START'); await page.waitForTimeout(400); check('START on the title starts', await ev(() => document.getElementById('title').hidden));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
  async function advanceA() { for (let i = 0; i < 40 && await ev(() => SH.ui.blocking()); i++) await press('A'); }
})();
