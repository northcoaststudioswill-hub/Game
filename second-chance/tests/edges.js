// The place as a weapon: a heavy blow or a throw into a low railing with water or a drop behind it sends a man over;
// the same blow into a wall is a splat. One page per case, from a save, through CONTINUE.   node tests/edges.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, sunday: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1, v_canal: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tip_grey: 1, monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1 };
  const tue = { m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, tuesday: 1 };
  // name, checkpoint, flags, where Dez stands, enemy kind and spot, the push, what should happen
  const cases = [
    ['canal rail, a heavy blow', { area: 'canal', at: 'start' }, {}, [-10, 8.5], ['hollow', -10, 0, 5.3], [0, -1], 'water'],
    ['canal rail, a grey man', { area: 'canal', at: 'start' }, {}, [-4, 8.5], ['grey', -4, 0, 5.3], [0, -1], 'water'],
    ['canal rail, thrown', { area: 'canal', at: 'start' }, {}, [2, 8.5], ['hollow', 2, 0, 6.6], [0, -1], 'water', true],
    ['the pier', { area: 'block', at: 'landing' }, tue, [56, 12.6], ['hollow', 56, 0, 11.3], [0, -1], 'water'],
    ['the Rise, second landing', { area: 'hill', at: 'landB' }, { m_patrol: 1 }, [34, 0], ['hollow', 36.1, 6.4, 0], [1, 0], 'drop'],
    ['the Lethe\'s bar', { area: 'block', at: 'ferry' }, tue, [-10, 26.4], ['hollow', -10, 0, 28.6], [0, 1], 'splat'],
    ['a bruiser at the rail', { area: 'canal', at: 'start' }, {}, [8, 8.5], ['bruiser', 8, 0, 5.4], [0, -1], 'none']];
  let ok = true;
  for (const [name, cp, add, at, foe, push, want, thrown] of cases) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(900);
    await page.evaluate(([cp, add]) => { localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp, flags: add, path: 'shade', rank: 2, echoes: 12, time: 6000, scrip: 90, up: { hp: 1 } })); localStorage.setItem('second-chance-act', 'weekend'); }, [cp, Object.assign({}, base, add)]);
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1300);
    const r = await page.evaluate(([at, foe, push, thrown]) => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }, U = SC.ui;
      U.menuFns.c(); ST(3); let n = 0; while (n++ < 30 && U.blocking()) { U.tap(); ST(0.3); } ST(0.5);
      const pl = SC.player; pl.place(at[0], foe[2], at[1], Math.atan2(push[0], push[1])); ST(0.2);
      const e = SC.spawnEnemy(foe[0], foe[1], foe[2], foe[3], null); ST(1.4);   // let him stand up
      e.pos.set(foe[1], foe[2], foe[3]); e.vel.set(0, 0, 0); e.state = 'chase'; e.st = 0; e.cool = 9; const k0 = pl.stats.kills, s0 = pl.stats.splats;
      if (thrown) { e.state = 'thrown'; e.st = 0; e.vel.set(push[0] * 17, 0, push[1] * 17); e.vy = 3.5; e.onGround = false; e.pos.y += 1.6; }
      else e.hit(e.K.guard ? 10 : 12, push[0], push[1], { heavy: true });
      ST(2.2); const out = { over: e.overboard || null, gone: !!e.gone || e.state === 'dead', killed: pl.stats.kills - k0, splat: pl.stats.splats - s0, at: [e.pos.x, e.pos.y, e.pos.z].map(v => +v.toFixed(1)).join(',') };
      SC.manual = false; return out; }, [at, foe, push, !!thrown]);
    const got = r.over || (r.splat ? 'splat' : 'none'), pass = got === want && (want === 'splat' || want === 'none' || (r.gone && r.killed === 1)) && !errs.length;
    if (!pass) ok = false; console.log((pass ? 'ok   ' : 'FAIL ') + name + ': ' + JSON.stringify(r) + (errs.length ? ' ERRORS ' + errs.join(' | ') : ''));
    await page.close();
  }
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
