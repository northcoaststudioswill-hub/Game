// one play: from the main menu to the flood, then until two deaths (or the time cap). mode = pad | phone
const { chromium, devices } = require('playwright');
const fs = require('fs');
const MODE = process.argv[2] || 'pad', CAP = +(process.argv[3] || 40) * 60000, OUT = (process.env.BOT_OUT || __dirname + '/out') + '/' + MODE;
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = MODE === 'phone' ? await b.newContext({ ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 }) : await b.newContext({ viewport: { width: 640, height: 360 } });
  const p = await ctx.newPage();
  await p.route('**/three@0.149.0/build/three.min.js', r => r.fulfill({ path: process.env.THREE_JS || __dirname + '/../../node_modules/three/build/three.min.js', contentType: 'application/javascript' }));
  await p.addInitScript(m => { window.__botMode = m; }, MODE);
  await p.addInitScript({ path: __dirname + '/brain.js' });
  await p.addInitScript(() => { setInterval(() => { try { if (window.NH_POST) window.NH_POST.enabled = false; } catch (e) {} }, 1000); });
  const cdp = await ctx.newCDPSession(p);
  const lines = [], t0 = Date.now(), el = () => ((Date.now() - t0) / 60000).toFixed(1) + 'm';
  const say = s => { lines.push(el() + ' ' + s); console.log(el() + ' ' + s); fs.writeFileSync(OUT + '/log.txt', lines.join('\n')); };
  const errs = []; p.on('pageerror', e => { errs.push(e.message); say('PAGE ERROR ' + e.message); });
  p.on('framenavigated', f => { if (f === p.mainFrame()) say('PAGE ' + f.url().split('/').pop()); });
  let deaths = 0, escapes = 0, shot = 0, lastShot = 0, touching = null, lastUi = 0;
  const snap = async tag => { shot++; try { await p.screenshot({ path: OUT + '/' + String(shot).padStart(2, '0') + '-' + tag + '.png' }); } catch (e) {} };
  const tap = async (x, y) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 9 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const center = async sel => { const bb = await p.locator(sel).first().boundingBox().catch(() => null); return bb ? [bb.x + bb.width / 2, bb.y + bb.height / 2] : null; };
  const KEYSEL = { 0: '#pads [data-k=e]', 1: '#pads [data-k=q]', 2: '#pads [data-k=f]', 3: '#pads [data-k=c]', 4: '#pads [data-k=x]', 5: '#pads [data-k=" "]', 7: '#pads [data-k=shift]' };
  await p.goto('file:///home/user/Game/new-horizon/menu.html'); await p.waitForTimeout(2500); await snap('menu');
  if (MODE === 'phone') { for (let i = 0; i < 8; i++) { const vis = await p.locator('.chap[href="flood-test.html"]').first().evaluate(e => { const r = e.getBoundingClientRect(); const cy = r.top + r.height / 2; return cy > 20 && cy < innerHeight - 20; }).catch(() => false); if (vis) break; say('phone: swiping up to find the chapters (' + (i + 1) + ')'); await cdp.send('Input.synthesizeScrollGesture', { x: 300, y: 250, yDistance: -220, speed: 1200 }); await p.waitForTimeout(500); } await snap('chapters'); const c = await center('.chap[href="flood-test.html"]'); say('phone: tapping the "The Sinking" chapter card'); if (c) await tap(c[0], c[1]); }
  while (Date.now() - t0 < CAP && deaths < 2) {
    await p.waitForTimeout(MODE === 'phone' ? 150 : 1500);
    let st; try { st = await p.evaluate(() => { const l = window.__botLog || []; window.__botLog = []; const ov = ['pause', 'result', 'intro'].map(id => document.getElementById(id)).filter(e => e && !e.hidden)[0]; const P = window.__padState; const taps = window.__taps || []; window.__taps = []; return { l, ov: ov ? ov.id : null, axes: P ? P.axes.slice(0, 2) : [0, 0], held: P ? P.buttons.map((x, i) => x.pressed ? i : -1).filter(i => i >= 0) : [], taps }; }); } catch (e) { continue; }
    for (const x of st.l) { say('  ' + x[1]); if (/^RESULT:/.test(x[1])) { await p.waitForTimeout(400); await snap(/took you/.test(x[1]) ? 'death' : 'result'); if (/took you/.test(x[1])) deaths++; else escapes++; } }
    if (Date.now() - lastShot > 50000) { lastShot = Date.now(); await snap('play'); }
    if (MODE !== 'phone') continue;
    // phone: drive the real touch controls
    if (st.ov) { if (Date.now() - lastUi > 1500) { lastUi = Date.now(); if (touching) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); touching = null; } const c = await center('#' + st.ov + ' #newNight, #' + st.ov + ' #startBtn, #' + st.ov + ' #again, #' + st.ov + ' .btn:not(.ghost)'); if (c) await tap(c[0], c[1]); } continue; }
    const btn = st.taps.length ? st.taps[0] : (st.held.filter(i => KEYSEL[i] != null && i !== 7)[0]);
    let want = null;
    if (btn != null && KEYSEL[btn]) { const c = await center(KEYSEL[btn]); if (c) want = { kind: 'b' + btn, x: c[0], y: c[1] }; }
    else if (Math.hypot(st.axes[0], st.axes[1]) > 0.15) { const zb = await p.locator('#stickZone').boundingBox().catch(() => null); if (zb) { const sx = zb.x + 110, sy = zb.y + zb.height - 110; want = { kind: 'stick', sx, sy, x: sx + st.axes[0] * 56, y: sy + st.axes[1] * 56 }; } }
    if (touching && (!want || want.kind !== touching.kind)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); touching = null; }
    if (want) {
      if (!touching) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: want.sx || want.x, y: want.sy || want.y, id: 1 }] }); touching = want; }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: want.x, y: want.y, id: 1 }] });
      if (st.taps.length && want.kind[0] === 'b') { await p.waitForTimeout(90); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); touching = null; }
    }
  }
  say('END: ' + deaths + ' deaths, ' + escapes + ' escapes, ' + errs.length + ' page errors, ' + el());
  await snap('end'); await b.close();
})();
