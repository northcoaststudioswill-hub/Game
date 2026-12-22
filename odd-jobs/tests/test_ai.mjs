// Road AI tests: traffic on roads, racers progress, cops route
import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
const ROOT = '/workspace/games/odd-jobs', SS = ROOT + '/screenshots/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const fails = []; const check = (n, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (info !== '' ? ' ' + JSON.stringify(info) : '')); if (!ok) fails.push(n); };
async function mk(vp, touch) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: !!touch, isMobile: !!touch });
  const ext = []; await ctx.route(u => !/^(file:|data:|blob:|about:)/.test(u.protocol), r => { ext.push(r.request().url()); r.abort(); });
  const p = await ctx.newPage(); const logs = [];
  p.on('console', m => { if (m.type() === 'error') logs.push(m.text()); }); p.on('pageerror', e => logs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(1500); return { ctx, p, logs, ext };
}
const hold = async (p, key, ms) => { await p.keyboard.down(key); await p.waitForTimeout(ms); await p.keyboard.up(key); };
{
  const { ctx, p, logs } = await mk({ width: 1280, height: 800 });
  await p.click('#tNew'); await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk());
  await p.evaluate(() => { __oj.tp(-150, 30); });
  const offRoad = (x, z, R) => { let m = 1e9; for (const [x1, z1, x2, z2] of R) { const cx = Math.max(Math.min(x1, x2), Math.min(Math.max(x1, x2), x)), cz = Math.max(Math.min(z1, z2), Math.min(Math.max(z1, z2), z)); m = Math.min(m, Math.hypot(x - cx, z - cz)); } return m; };
  let samples = 0, off = 0; const edges = new Set(); const moved = [];
  const start = await p.evaluate(() => __oj.TRAFFIC.map(c => [c.x, c.z]));
  for (let i = 0; i < 12; i++) { await p.waitForTimeout(1000); const st = await p.evaluate(() => ({ R: __oj.ROADS, T: __oj.TRAFFIC.map(c => [c.x, c.z, c.from, c.to]) }));
    for (const [x, z, f, t] of st.T) { samples++; if (offRoad(x, z, st.R) > 8.5) off++; edges.add(Math.min(f, t) + '-' + Math.max(f, t)); } if (i === 11) st.T.forEach((c, k) => moved.push(Math.hypot(c[0] - start[k][0], c[1] - start[k][1]))); }
  check('traffic stays on roads (>92% samples)', off / samples < 0.08, (1 - off / samples).toFixed(3));
  check('traffic spreads across many streets', edges.size >= 10, edges.size);
  check('traffic keeps moving', moved.filter(m => m > 25).length >= moved.length - 1, moved.map(m => m | 0));
  await p.screenshot({ path: SS + '20-traffic-road-ai.png' });
  // racers follow the course
  await p.evaluate(() => __oj.startRace(0)); await p.waitForTimeout(400); await p.evaluate(() => __oj.skipTalk()); await p.waitForTimeout(24000);
  const rp = await p.evaluate(() => __oj.MS && __oj.MS.d.opps ? __oj.MS.d.opps.map(c => c.pi) : []);
  check('race rivals progress along checkpoints', rp.length > 0 && Math.max(...rp) >= 2, rp);
  await p.evaluate(() => __oj.closePanel && __oj.closePanel());
  check('road AI no console errors', logs.length === 0, logs.slice(0, 4));
  await ctx.close();
}
await b.close();
console.log(fails.length ? 'FAILED: ' + fails.join(', ') : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
