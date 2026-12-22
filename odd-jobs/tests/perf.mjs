// Perf harness: average frame time / draw calls in headless Chromium (swiftshader = software GPU, so absolute numbers are pessimistic)
import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
const ROOT = '/workspace/games/odd-jobs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const cases = [
  { name: 'desktop 1280x800 HIGH', vp: { width: 1280, height: 800 }, touch: false, q: 2 },
  { name: 'phone 390x844 MED', vp: { width: 390, height: 844 }, touch: true, q: 1 },
  { name: 'phone 375x667 LOW', vp: { width: 375, height: 667 }, touch: true, q: 0 },
];
const spots = [['Town Hall crowd', -110, -32], ["Bibi's dome / Bottie", 228, -20], ['Between domes', 12, 4]];
const out = [];
for (const c of cases) {
  const ctx = await b.newContext({ viewport: c.vp, hasTouch: c.touch, isMobile: c.touch }); const p = await ctx.newPage();
  await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(1500);
  await p.click('#tNew'); await p.waitForTimeout(400); await p.evaluate(q => { __oj.skipTalk(); __oj.settings.quality = q; __oj.PERF.scale = 1; __oj.applyQuality(); }, c.q);
  for (const [sn, x, z] of spots) {
    await p.evaluate(([x, z]) => __oj.tp(x, z), [x, z]); await p.waitForTimeout(1800);
    const m = await p.evaluate(() => new Promise(res => { const ts = []; const f = t => { ts.push(t); if (ts.length < 90) requestAnimationFrame(f); else { const d = []; for (let i = 1; i < ts.length; i++) d.push(ts[i] - ts[i - 1]); d.sort((a, b) => a - b); const info = __oj.renderer.info.render; res({ avg: d.reduce((a, b) => a + b, 0) / d.length, p95: d[Math.floor(d.length * 0.95)], calls: info.calls, tris: info.triangles, scale: __oj.PERF.scale }); } }; requestAnimationFrame(f); }));
    out.push({ merged: await p.evaluate(() => __oj.PERF6 ? __oj.PERF6.srcMeshes + "->" + __oj.PERF6.merged : "-"), case: c.name, spot: sn, avgMs: +m.avg.toFixed(1), p95Ms: +m.p95.toFixed(1), fps: +(1000 / m.avg).toFixed(1), calls: m.calls, tris: m.tris });
  }
  await ctx.close();
}
await b.close();
console.table(out); console.log(JSON.stringify(out));
