// The first minutes, as a new player gets them: from the title, START, through everything up to the first fight.
// Logs each thing on screen (cinematic, comic page, dialogue, coach tip, objective) with when it came and how long it
// held, at the pace a reader taps (a line every 2.2 s), and how long before Dez is first in the player's hands.
//   node tests/first_minutes.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +process.env.VW || 560, height: +process.env.VH || 280 } }); await page.addInitScript(() => { window.SC_NOPROLOGUE = true; });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(900);
  await page.evaluate(() => localStorage.clear()); await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1300);
  let shotN = 0; const snap = async n => { if (dir) await page.screenshot({ path: path.join(dir, String(++shotN).padStart(2, '0') + '-' + n + '.jpg'), quality: 70 }); };
  await snap('title');
  // START, then the new-run card's defaults
  await page.evaluate(() => { SC.manual = true; SC.ui.menuFns.n(); });
  await page.waitForTimeout(200); await snap('new-run');
  await page.evaluate(() => { SC.manual = true; if (SC.ui.menuFns && SC.ui.menuFns.g) SC.ui.menuFns.g(); });
  // game time from here, a fifth of a second a step; a reader taps a line every 2.2 s; the comic pages get real time
  // for their own animations between taps
  const log = []; let t = 0, last = '', tapAt = 0, firstControl = null, coachLast = '', objLast = '', shots = {};
  const tReal = Date.now();
  while (t < 420 && Date.now() - tReal < 1500000) {
    const st = await page.evaluate(() => { for (let i = 0; i < 6; i++) SC.tick(1 / 30); return { w: SC.cine.active() ? 'cine:' + SC.cine.state().id : SC.ui.pg ? 'page' : SC.ui.dlg ? 'talk' : SC.ui.menuOpen ? 'menu' : SC.player.control ? 'PLAY' : 'wait',
      coach: (() => { const c = document.getElementById('coach'); return c && c.offsetParent && !c.classList.contains('hide') ? c.textContent.trim().slice(0, 70) : ''; })(),
      obj: ((document.getElementById('obj') || {}).textContent || '').trim(), enc: !!SC.story.enc, pro: SC.story.pro ? SC.story.pro.step : '' }; });
    t = +(t + 0.2).toFixed(1);
    const w = st.w + (st.pro ? ' (' + st.pro + ')' : '');
    if (w !== last) { log.push([t, w]); console.log(String(t).padStart(6) + '  ' + w); last = w; if (!shots[w]) { shots[w] = 1; await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(250); await snap(w.replace(/[^a-z0-9.]+/gi, '_')); await page.evaluate(() => { SC.manual = true; }); } }
    if (st.w === 'PLAY' && firstControl === null) firstControl = t;
    if (st.coach && st.coach !== coachLast) { log.push([t, 'coach: ' + st.coach]); console.log(String(t).padStart(6) + '  coach: ' + st.coach); coachLast = st.coach; }
    if (st.obj && st.obj !== objLast) { log.push([t, 'objective: ' + st.obj]); console.log(String(t).padStart(6) + '  objective: ' + st.obj); objLast = st.obj; }
    if (st.enc && !log.some(l => l[1] === 'FIGHT')) log.push([t, 'FIGHT']);
    if (!st.enc && log.some(l => l[1] === 'FIGHT') && !log.some(l => l[1] === 'FIGHT done')) log.push([t, 'FIGHT done']);
    if (st.w !== 'PLAY' && st.w !== 'wait' && t - tapAt >= 2.2) { tapAt = t; if (st.w === 'page') await page.waitForTimeout(350);
      await page.evaluate(() => { if (SC.ui.menuOpen) { const f = SC.ui.menuFns || {}; const k = ['g', 'n', 'c', 'x', 'k', 'ember', 'l'].find(q => f[q]); if (k) f[k](); else { const b = document.querySelector('#menu [data-go]'); if (b && f[b.dataset.go]) f[b.dataset.go](b); } } else SC.ui.tap(); }); }
    // in play: a new player heads for the objective, presses the button at whatever is there, and in a fight goes for
    // the nearest one and hits it
    if (st.w === 'PLAY') await page.evaluate(() => { const pl = SC.player, I = SC.input, S = SC.story, cy = SC.cam.yaw;
      const steer = (x, z) => { const dx = x - pl.pos.x, dz = z - pl.pos.z, d = Math.hypot(dx, dz) || 1; I.script = d < 0.6 ? null : { x: -(dx / d) * Math.cos(cy) + (dz / d) * Math.sin(cy), y: (dx / d) * Math.sin(cy) + (dz / d) * Math.cos(cy) }; return d; };
      if (S.enc) { const e = SC.enemies.filter(q => q.state !== 'dead' && !q.gone).sort((a, b) => Math.hypot(a.pos.x - pl.pos.x, a.pos.z - pl.pos.z) - Math.hypot(b.pos.x - pl.pos.x, b.pos.z - pl.pos.z))[0];
        if (e) { const d = steer(e.pos.x, e.pos.z); if (d < 2.2) { I.script = null; pl.yaw = Math.atan2(e.pos.x - pl.pos.x, e.pos.z - pl.pos.z); if (Math.random() < 0.5) I.press('attack'); if (e.state === 'windup' && Math.random() < 0.4) I.press('dodge'); } } return; }
      const g = S.goal; if (!g) { I.script = null; return; }
      // close to a waypoint: press the button, and keep walking through it, the way somebody does
      const gx = g.x - pl.pos.x, gz = g.z - pl.pos.z, gd = Math.hypot(gx, gz) || 1;
      if (gd < 2.4) { I.press('interact'); steer(g.x + gx / gd * 3, g.z + gz / gd * 3); } else steer(g.x, g.z); });
    else await page.evaluate(() => { SC.input.script = null; });
    if (st.w === 'PLAY' && st.enc === false && log.some(l => l[1] === 'FIGHT done')) break;
  }
  const r = { log, firstControl };
  await snap('first-control');
  console.log('first control at ' + r.firstControl + ' s' + (errs.length ? '\nERRORS ' + errs.join(' | ') : ''));
  await browser.close();
})();
