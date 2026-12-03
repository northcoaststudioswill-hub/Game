// Run styles while dribbling: one frame per style at full speed, the camera pushed in from the side. node tests/runsheet.mjs outdir prefix
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), out = process.argv[2] || '/tmp/runs', pre = process.argv[3] || 'x', SPEED = process.env.WALK ? 0.45 : 1;
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 480 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); });
const styles = await p.evaluate(() => __pit.ev('RUN_STYLES').map(s => s[0]));
for (const rs of styles) {
  await p.evaluate(([rs, sp]) => { const P = __pit, S = P.S; S.anim = S.anim || {}; S.anim.run = rs; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60);
    const M = P.MT, me = M.me, I = P.IN[0]; for (const q of M.P) if (q !== me) { q.x = 8; q.z = 13; q.script = x => { x.vx = x.vz = 0; }; } M.phase = 'live'; M.off = me.team; M.needClear = false; me.x = -6; me.z = 7; me.face = Math.PI / 2; M.B.state = 'held'; M.B.holder = me; me.live = 'drib';
    for (let i = 0; i < 70; i++) { M.clock = 12; I.mx = sp; I.my = 0; I.sprint = sp > 0.9; window.__step(1 / 60); } for (let i = 0; i < 4; i++) { I.mx = sp; I.sprint = sp > 0.9; window.__step(1 / 60); } window.__tick(1); const cam = P.ev('camera'); cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(me.x + 0.6, 1.15, me.z + 3.4); cam.lookAt(me.x + 0.3, 0.85, me.z); P.ev('renderer').render(P.ev('scene'), cam); window.__frozen = true; document.querySelectorAll('#toasts .toast,#call,#hud,#keys,#flts').forEach(t => t.style.display = 'none'); }, [rs, SPEED]);
  await p.screenshot({ path: path.join(out, `${pre}-${rs || 'natural'}.png`), timeout: 180000 }).catch(() => console.log('skip', rs));
  await p.evaluate(() => { const P = __pit; P.IN[0].mx = 0; P.IN[0].sprint = false; P.ev('quitMatch')(); window.__tick(3); P.uiClose(); });
}
console.log('done', styles.length); await b.close();
