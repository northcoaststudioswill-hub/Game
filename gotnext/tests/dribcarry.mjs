// How each run style carries the ball at a run: where the dribbling hand sits (forward of the hips, height), how bent the
// elbow is (shoulder-to-hand distance as a share of the arm: 1 = locked straight), how much the hand wanders side to side,
// and the ball's bounce point. node tests/dribcarry.mjs   (WALK=1 for walking speed)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.env.GN_HTML || path.join(dir, '..', 'index.html')), SPEED = process.env.WALK ? 0.45 : 1;
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 320, height: 240 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('ERR', e.message); }); await p.goto('file://' + file); await p.evaluate(() => window.__tick(60));
await p.click('#titleBtns .btn'); await p.evaluate(() => window.__tick(5)); await p.click('#panel .pf .btn'); await p.evaluate(() => { window.__tick(10); const S = __pit.S; S.tut = 1; S.created = true; S.tips = { x: 1 }; __pit.uiClose(); __pit.ev('renderer.render = function () { }'); });
const styles = await p.evaluate(() => __pit.ev('RUN_STYLES').map(s => s[0]));
const rows = [];
for (const rs of styles) {
  const r = await p.evaluate(([rs, sp]) => { const P = __pit, S = P.S; S.anim = S.anim || {}; S.anim.run = rs; P.launchGame(P.MODES.find(m => m.id === 's2'), P.TIERS_COURT[0], { tier: 0, mates: [-1], rival: -1, p2: 'off', ct: {} }); window.__tick(3); for (let i = 0; i < 200; i++) window.__step(1 / 60);
    const M = P.MT, me = M.me, I = P.IN[0], V = M.B.pos.constructor; for (const q of M.P) if (q !== me) { q.x = 8; q.z = 13; q.script = x => { x.vx = x.vz = 0; }; } M.phase = 'live'; M.off = me.team; M.needClear = false; me.x = -8; me.z = 7; me.face = Math.PI / 2; M.B.state = 'held'; M.B.holder = me; me.live = 'drib';
    const a = new V(), s = new V(), e = new V(), h = new V(); const f = [], y = [], ext = [], sd = [], fl = []; let arm = 0;
    for (let i = 0; i < 150; i++) { M.clock = 12; I.mx = sp; I.my = 0; I.sprint = sp > 0.9; window.__step(1 / 60); if (i < 50) continue; const D = me.drib, hd = (D && D.hand) || 'R', R = me.rig;
      R.joints['sh' + hd].getWorldPosition(s); R.joints['el' + hd].getWorldPosition(e); R['hand' + hd].getWorldPosition(h); if (!arm) arm = s.distanceTo(e) + e.distanceTo(h);
      const fx = Math.sin(me.face), fz = Math.cos(me.face), dx = h.x - me.x, dz = h.z - me.z; f.push(dx * fx + dz * fz); sd.push(dx * fz - dz * fx); y.push(h.y); ext.push(s.distanceTo(h) / arm);
      if (D && D.ph === 'down' && D.F) { const gx = D.F.x - me.x, gz = D.F.z - me.z; fl.push(gx * fx + gz * fz); } }
    const m = v => v.reduce((t, x) => t + x, 0) / v.length, sdv = v => { const mm = m(v); return Math.sqrt(m(v.map(x => (x - mm) ** 2))); };
    const out = { rs: rs || 'natural', fwd: +m(f).toFixed(2), handY: +m(y).toFixed(2), handYsd: +sdv(y).toFixed(3), elbow: +m(ext).toFixed(2), maxExt: +Math.max(...ext).toFixed(2), sideSd: +sdv(sd).toFixed(3), fwdSd: +sdv(f).toFixed(3), floorFwd: fl.length ? +m(fl).toFixed(2) : null };
    I.mx = 0; I.sprint = false; P.ev('quitMatch')(); window.__tick(3); P.uiClose(); return out; }, [rs, SPEED]);
  rows.push(r); console.log(JSON.stringify(r));
}
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS'); await b.close();
