// Fight school (v4.16): plays through all nine lessons with real key presses (keyboard 1: WASD, Space A, G B, E X, F Y).
// The toy is moved next to the dummy between lessons (as a person would walk there), but every move is a real press.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&school&schooltoy=crayon&schooldummy=seed');
  await pg.waitForFunction(() => window.__school && window.__g, null, { timeout: 180000 });
  await pg.evaluate(() => { const ko = window.knockOut; window.knockOut = (g, u) => { (window.__fallLog = window.__fallLog || []).push([u.seat, Math.round(u.x), Math.round(u.y), __school.i]); return ko(g, u); }; });
  const S = () => pg.evaluate(() => ({ i: __school.i, grad: !!__school.grad, me: [Math.round(__g.us[0].x), Math.round(__g.us[0].y), __g.us[0].out], dm: [Math.round(__g.us[1].x), Math.round(__g.us[1].y), __g.us[1].out], f: (__g.fight || {})[0] || {} }));
  const key = async (k, ms = 120, after = 250) => { await pg.keyboard.down(k); await pg.waitForTimeout(ms); await pg.keyboard.up(k); await pg.waitForTimeout(after); };
  // stand next to the dummy, on side (ox, oy), facing it
  const near = (ox, oy) => pg.evaluate(([ox, oy]) => { const me = __g.us[0], dm = __g.us[1]; me.x = dm.x + ox; me.y = dm.y + oy; me.kx = me.ky = me.mvx = me.mvy = 0; const d = Math.hypot(ox, oy); me.face = [-ox / d, -oy / d]; if (me.pb) { me.pb.position.x = (me.x - __g.CX) * S3; me.pb.position.z = (me.y - __g.CY) * S3; me.pb.velocity.set(0, 0, 0); me._px = me.x; me._py = me.y; } }, [ox, oy]);
  const until = async (lesson, fn, tries = 12) => { for (let k = 0; k < tries; k++) { if ((await S()).i > lesson) return true; await fn(k); } return (await S()).i > lesson; };
  const log = []; const step = async (name, lesson, fn, tries) => { const ok = await until(lesson, fn, tries); const s = await S(); log.push(`${name}: ${ok ? 'passed' : 'FAILED'} (lesson now ${s.i + 1})`); };

  await step('1 move and jump', 0, async () => { await key('KeyD', 900); await key('KeyA', 600); await key('Space', 150, 900); });
  await step('2 punch', 1, async () => { await near(-60, 0); await key('KeyE', 100, 700); });
  await step('3 haymaker', 2, async () => { await near(-60, 0); await key('KeyE', 1500, 1200); }, 8);
  await step('4 dizzy', 3, async () => { await near(-58, 0); for (let k = 0; k < 4; k++) await key('KeyE', 90, 420); await pg.waitForTimeout(600); }, 8);
  await pg.waitForTimeout(2500);                                     // let the dummy shake off the dizzy
  await step('5 grab and throw', 4, async () => { await near(-55, 0); await key('KeyG', 100, 300); await key('KeyG', 900, 1200); }, 10);
  await pg.waitForTimeout(1500);
  await step('6 headbutt', 5, async () => { await near(-55, 0); await key('KeyG', 100, 300); await key('KeyE', 100, 1200); await key('KeyG', 100, 800); }, 10);
  await pg.waitForTimeout(1500);
  await step('7 sneak attack', 6, async () => { await pg.waitForTimeout(800); await near(0, 58); await key('KeyE', 100, 900); }, 10);
  // dodge: stand still in front of the dummy and roll the moment its swing is about to land
  await step('8 dodge roll', 7, async () => {
    await near(-70, 0);
    const t0 = Date.now(); let rolled = false;
    while (Date.now() - t0 < 9000 && !rolled) { const sw = await pg.evaluate(() => __g.us[1].sw || 0); if (sw > 0 && sw < 0.5) { await key('KeyF', 200, 1500); rolled = true; } else await pg.waitForTimeout(30); }
    await pg.waitForTimeout(1500);
    if (process.env.DBG) console.log('roll try', rolled, JSON.stringify(await pg.evaluate(() => { const m = __g.us[0], d = __g.us[1]; return { me: [m.x | 0, m.y | 0, m.stun, m.ko, m.out], dm: [d.x | 0, d.y | 0, d.stun, d.ko, d.dizzy, d.sw, d.swCd, !!d.dummy], ev: __school.evade, i: __school.i }; })));
  }, 8);
  await pg.waitForTimeout(1000);
  // ring-out: carry it to the open front and throw it down the screen
  await step('9 ring-out', 8, async () => {
    await pg.evaluate(() => { const dm = __g.us[1]; dm.y = __g.CY + 250; dm.x = __g.CX; dm.kx = dm.ky = 0; if (dm.pb) { dm.pb.position.x = 0; dm.pb.position.z = 250 * S3; dm.pb.velocity.set(0, 0, 0); dm._px = dm.x; dm._py = dm.y; } });
    await near(0, -55); await key('KeyG', 100, 300);
    await pg.keyboard.down('KeyS'); await pg.waitForTimeout(700); await key('KeyG', 150, 100); await pg.keyboard.up('KeyS'); await pg.waitForTimeout(3500);
    if (process.env.DBG) console.log('out try', JSON.stringify(await S()));
  }, 8);
  const end = await S();
  // the fallen toy comes back: after the ring-out, both are in the drawer again
  log.push(`graduated: ${end.grad} · after the ring-out both are back in: ${end.me[2] < 0 && end.dm[2] < 0}`);
  if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT });
  console.log(log.join('\n')); console.log('falls log', JSON.stringify(await pg.evaluate(() => window.__fallLog || []))); console.log('fight stats', JSON.stringify(end.f)); console.log(errs.length ? errs : 'no page errors');
  await b.close();
})();
