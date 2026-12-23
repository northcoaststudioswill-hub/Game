// Plays with fingers: real touch events (more than one at a time) on a phone-sized page, never a key or a pad.
//   node tools/touch.cjs [portrait|landscape|small] [--shots dir] [--part walk|fight|menus]    PAGE=dist/game.html for the release build
// Prints ok / NOT ok for each thing a hand should be able to do.
const { chromium } = require('playwright'), path = require('path');
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d), how = process.argv[2] || 'portrait', shots = arg('--shots', null), part = arg('--part', 'walk');
const [W, H] = { portrait: [390, 760], landscape: [844, 370], small: [360, 620] }[how];
let bad = 0; const ok = (n, v, more) => { if (!v) bad++; console.log(`${v ? 'ok    ' : 'NOT ok'} ${n}${more !== undefined ? '  ' + JSON.stringify(more) : ''}`); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +arg('--dpr', 1), isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), err = []; p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => m.type() === 'error' && err.push(m.text()));
  const F = new Map(), pts = () => [...F].map(([id, q]) => ({ id, x: q[0], y: q[1] })), wait = (ms) => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  const down = (id, x, y) => { F.set(id, [x, y]); return cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts() }); }, move = (id, x, y) => { F.set(id, [x, y]); return cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts() }); }, up = (id) => { F.delete(id); return cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: pts() }); };
  const box = (sel) => ev((s) => { const e = typeof s === 'string' ? [...document.querySelectorAll(s)].find((x) => { const r = x.getBoundingClientRect(); return r.width > 4 && getComputedStyle(x).visibility !== 'hidden' && +getComputedStyle(x).opacity > 0.2; }) : null; if (!e) return null; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y); return { x, y, w: r.width, h: r.height, free: !!top && (e.contains(top) || top.contains(e)), over: top && (top.id || top.className), text: e.innerText?.trim().slice(0, 40) }; }, sel);
  const tap = async (sel, ms = 90, id = 5) => { const q = await box(sel); if (!q || !q.free) return q ? { ...q, blocked: true } : null; await down(id, q.x, q.y); await wait(ms); await up(id); await wait(160); return q; };
  const snap = (n) => (shots ? p.screenshot({ path: path.join(shots, `${how}-${n}.png`) }) : 0), frames = (n) => p.waitForFunction((f) => window.__game.frame >= f, null, { timeout: 60000 }).catch(() => 0) && ev((n) => new Promise((r) => { const G = window.__game, f = G.frame + n; const t = () => (G.frame >= f ? r() : setTimeout(t, 20)); t(); }), n);
  module.exports = { p, ev, wait, tap, box, down, move, up, snap, ok, err, frames, W, H };
  const at = () => ev(() => { const G = window.__game; return { x: G.player.pos.x, y: G.player.pos.y, z: G.player.pos.z, state: G.player.state, moving: G.player.moving, yaw: G.cam.yaw, dist: G.cam.dist, mode: G.input.mode, dlg: !!G.dialog, paused: G.paused }; });
  await p.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'game.html') + arg('--q', part === 'walk' ? '?new&quality=low' : part === 'menus' ? '?new&nomenu&quality=low&day=44&h=10' : '?new&nomenu&quality=low&day=22&h=10')); await p.waitForFunction('window.__done === true', null, { timeout: 150000 }); await wait(1200);
  await require('./touch-parts.cjs')[part]({ p, ev, wait, tap, box, down, move, up, snap, ok, err, frames, at, W, H });
  ok('no errors', !err.length, err.slice(0, 3)); console.log(bad ? `${bad} NOT ok` : 'all ok'); await b.close();
})().catch((e) => { console.log('NOT ok', e.message); process.exit(1); });
