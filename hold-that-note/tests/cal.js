const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const out = {};
  out.comp = await p.evaluate(() => { const H = window.__ph; return [5, 10, 15, 20].map(n => H.composition(n)[H.composition(n).length - 1]); });
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.G.interT = 999; H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } const P = H.PL[0]; P.pos.set(0, H.heightAt(0, 30), 30); P.hp = 1e6; P.yaw = 0; P.pitch = .12;
    H.G.wave = 4; H.G.pick = null; H.G.interT = 0; });
  await p.waitForFunction(() => window.__ph.foes.some(m => m.cal), null, { timeout: 60000 });
  out.banner = await p.evaluate(() => document.getElementById('banner').innerText.replace(/\n/g, ' | '));
  await p.waitForFunction(() => { const m = window.__ph.foes.find(m => m.cal); return m && m.riseT >= m.riseD; }, null, { timeout: 60000 });
  await p.evaluate(() => { const H = window.__ph; for (const m of H.foes.slice()) if (!m.cal) { m.hp = -1; H.killFoe(m); } H.G.toSpawn = []; const m = H.foes.find(m => m.cal); m.pos.set(0, 0, -10); m.yaw = 0; window.__c = m; });
  await p.waitForTimeout(1500); await p.screenshot({ path: 'cal-front.png' });
  out.info = await p.evaluate(() => { const m = window.__c, H = window.__ph; return { hp: Math.round(m.hp), whistles: m.P.whistles.map(w => Math.round(w.hp)), spheres: H.hitSpheres(m).map(s => s.part), bar: document.querySelector('#bossbar .bn').textContent, label: true }; });
  // hit whistle 0 until it pops
  out.pop1 = await p.evaluate(() => { const m = window.__c, H = window.__ph, w = m.P.whistles[0]; const hp0 = m.hp; let n = 0; while (!w.dead && n < 50) { H.damageFoe(m, 60, 'w0', m.pos.clone()); n++; } return { n, popped: m.popped, stun: +m.stun.toFixed(2), dmgTaken: Math.round(hp0 - m.hp), spheres: H.hitSpheres(m).length }; });
  await p.waitForTimeout(800); await p.screenshot({ path: 'cal-pop.png' });
  out.pop3 = await p.evaluate(() => { const m = window.__c, H = window.__ph; for (const i of [1, 2]) { const w = m.P.whistles[i]; let n = 0; while (!w.dead && n < 50) { H.damageFoe(m, 60, 'w' + i, m.pos.clone()); n++; } } const a = m.hp; H.damageFoe(m, 100, 'torso', m.pos.clone()); return { popped: m.popped, torso100: Math.round(a - m.hp), stun: +m.stun.toFixed(2), bar: document.querySelector('#bossbar .bn').textContent }; });
  // let it attack for a while
  await p.evaluate(() => { const m = window.__c; m.stun = 0; m.fireT = .3; });
  await p.waitForTimeout(6000); await p.screenshot({ path: 'cal-attack.png' });
  out.atk = await p.evaluate(() => { const m = window.__c; return { pat: m.pat, kind: m.burstKind, enr: m.enraged, chorus: m.chorus }; });
  out.backup = await p.evaluate(() => { const m = window.__c, H = window.__ph; m.hp = m.maxHp * .6; return 1; });
  await p.waitForTimeout(2500);
  out.backup = await p.evaluate(() => { const H = window.__ph, m = window.__c; return { chorus: m.chorus, foes: H.foes.map(f => f.cal ? 'CAL' : f.type), enr: m.enraged }; });
  out.kill = await p.evaluate(() => { const H = window.__ph, m = window.__c; H.damageFoe(m, 1e6, 'core', m.pos.clone()); return { dead: m.dead, trophy: (H.META.trophies || {}).calliope ? 1 : 0, seen: H.META.seen.calliope }; });
  await p.waitForTimeout(1500); await p.screenshot({ path: 'cal-kill.png' });
  console.log(JSON.stringify({ out, errs }, null, 1)); await b.close();
})();
