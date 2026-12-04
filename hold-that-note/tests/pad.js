const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.addInitScript(() => { window.__rmb = []; const pad = window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), vibrationActuator: { playEffect: (t, o) => { window.__rmb.push(o); return Promise.resolve(); } } };
    navigator.getGamepads = () => [pad]; window.__btn = (i, v) => { pad.buttons[i].pressed = !!v; pad.buttons[i].value = v ? 1 : 0; }; });
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const tap = async (i, hold = 700) => { await p.evaluate(i => window.__btn(i, 1), i); await p.waitForTimeout(hold); await p.evaluate(i => window.__btn(i, 0), i); await p.waitForTimeout(700); };
  const out = {};
  await tap(5); out.focus1 = await p.evaluate(() => document.querySelector('.pf') && document.querySelector('.pf').textContent);
  await tap(5); out.tab2 = await p.evaluate(() => document.querySelector('#tabs .on').textContent);
  for (let i = 0; i < 4; i++) await tap(5); out.tab7 = await p.evaluate(() => document.querySelector('#tabs .on').textContent);
  await tap(13); await tap(13); await tap(13); out.focus2 = await p.evaluate(() => { const f = document.querySelector('.pf'); return f && (f.dataset.k || f.textContent); });
  await p.screenshot({ path: 'pad-tab.png' });
  out.aa0 = await p.evaluate(() => window.__ph.SET.aa);
  // find the aim assist slider and press left twice
  await p.evaluate(() => { const r = document.querySelector('#opts-pad input[data-k=aa]'); window.__ph.PADNAV.f && window.__ph.PADNAV.f.classList.remove('pf'); window.__ph.PADNAV.f = r; r.classList.add('pf'); });
  await tap(14); await tap(14); out.aa1 = await p.evaluate(() => window.__ph.SET.aa);
  await tap(15); await tap(15); out.aa2 = await p.evaluate(() => window.__ph.SET.aa);
  await tap(1); out.tabB = await p.evaluate(() => document.querySelector('#tabs .on').textContent);
  await tap(9); out.state = await p.evaluate(() => window.__ph.G.state); await p.waitForTimeout(2500); out.state2 = await p.evaluate(() => window.__ph.G.state); out.fps = await p.evaluate(() => window.__fps);
  await p.waitForTimeout(600);
  // aim assist: target 5 degrees off, small right-stick nudge
  const aimTest = async (aa, dir) => p.evaluate(async ([aa, dir]) => { const H = window.__ph, P = H.PL[0]; H.SET.aa = aa; H.G.interT = 999; H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); }
    P.pos.set(0, H.heightAt(0, 14), 14); P.vel.set(0, 0, 0); P.hp = 1e6; H.selectWeapon(1);
    const m = H.spawnFoe('walker', { x: -6, y: 0, z: -22 }); m.fireT = 99; m.actCd = 99; await new Promise(r => setTimeout(r, 1500)); m.stun = 999; m.fireT = 99;
    const c = H.aaFind(P, 40), wr = a => Math.atan2(Math.sin(a), Math.cos(a)); P.yaw = c.yT + .07; P.pitch = c.pT; const tr = [];
    window.__pad.axes[2] = .3 * dir; for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 150)); const t = H.aaFind(P, 40); tr.push(+wr(t.yT - P.yaw).toFixed(3)); } window.__pad.axes[2] = 0;
    await new Promise(r => setTimeout(r, 600)); const t = H.aaFind(P, 40); const res = { part: c.k, trace: tr, final: +wr(t.yT - P.yaw).toFixed(3), aaOn: P.aaOn };
    m.hp = -1; H.killFoe(m); return res; }, [aa, dir]);
  out.towardOff = await aimTest(0, -1); out.towardOn = await aimTest(75, -1); out.awayOn = await aimTest(75, 1); out.awayMax = await aimTest(100, 1);
  // wheel
  await p.evaluate(() => window.__btn(3, 1)); await p.waitForTimeout(500); await p.evaluate(() => { window.__pad.axes[2] = -.59; window.__pad.axes[3] = .81; }); await p.waitForTimeout(400);
  out.wheel = await p.evaluate(() => [window.__ph.PL[0].wheelOpen, window.__ph.PL[0].wheelSel]); await p.screenshot({ path: 'pad-wheel.png' });
  await p.evaluate(() => { window.__btn(3, 0); window.__pad.axes[2] = 0; window.__pad.axes[3] = 0; }); await p.waitForTimeout(300); out.weaponAfterWheel = await p.evaluate(() => window.__ph.PL[0].weapon);
  await tap(3, 60); out.weaponTap = await p.evaluate(() => window.__ph.PL[0].weapon);
  // fire rumble
  await p.evaluate(() => { window.__ph.selectWeapon(1); window.__rmb.length = 0; }); await p.waitForTimeout(2000); out.ammo0 = await p.evaluate(() => window.__ph.PL[0].rifleAmmo); await tap(7, 2500); out.rumbles = await p.evaluate(() => [window.__rmb.length, window.__ph.PL[0].rifleAmmo, window.__ph.SET.rumble, window.__ph.G.state]);
  // quick melee
  await p.evaluate(() => window.__ph.selectWeapon(3)); await p.waitForTimeout(300); await tap(11, 80); out.qm = await p.evaluate(() => window.__ph.PL[0].weapon); await p.waitForTimeout(6000); out.qmAfter = await p.evaluate(() => window.__ph.PL[0].weapon);
  // pause with start, stays paused
  await tap(9); await p.waitForTimeout(400); out.paused = await p.evaluate(() => window.__ph.G.state); await p.screenshot({ path: 'pad-pause.png' });
  await tap(1); out.resumed = await p.evaluate(() => window.__ph.G.state);
  console.log(JSON.stringify({ out, errs })); await b.close();
})();
