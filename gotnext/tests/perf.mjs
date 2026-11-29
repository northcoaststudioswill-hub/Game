// Frame cost (0.41): draw calls, triangles, lights, sprites and ms per frame on the Block and in a 3v3. Compare builds:
// GN_HTML=old.html node tests/perf.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const W = +(process.env.W || 1280), H = +(process.env.H || 720);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); });
const measure = () => p.evaluate(() => { const ev = __pit.ev, r = ev('renderer'), sc = ev('scene'); window.__tick(30); let calls = 0, tris = 0; const t0 = performance.now(); for (let i = 0; i < 40; i++) { window.__tick(1); calls += r.info.render.calls; tris += r.info.render.triangles; } const ms = (performance.now() - t0) / 40;
  let lights = 0, sprites = 0, meshes = 0; sc.traverse(o => { if (o.isLight) lights++; else if (o.isSprite) sprites++; else if (o.isMesh) meshes++; }); return { ms: +ms.toFixed(1), calls: Math.round(calls / 40), tris: Math.round(tris / 40), lights, sprites, meshes }; });
await p.evaluate(() => { __pit.enterWorld('hub', 2, 6, Math.PI * 0.75); window.__tick(60); }); const hub = await measure();
await p.evaluate(() => { const P = __pit; P.launchGame(P.MODES.find(m => m.id === 's3'), P.TIERS_COURT[2], { tier: 2, mates: [-1, -1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60); }); const game = await measure();
console.log(JSON.stringify({ size: W + 'x' + H, hub, game })); await b.close();
