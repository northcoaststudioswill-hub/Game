// a first-time player on an iPhone, upright, tapping the real on-screen buttons
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); await ctx.setOffline(true);
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(GAME); await pg.waitForFunction(() => FONTS_OK);
  let n = 0; const shot = async (tag) => { await pg.screenshot({ path: `ftue/${String(n++).padStart(2, '0')}_${tag}.png` }); };
  const tapEl = async (id, ms = 90) => { const r = await pg.$eval('#' + id, e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }); await pg.touchscreen.tap(r[0], r[1]); await pg.waitForTimeout(ms); };
  const tapCanvas = async (fx, fy) => { const r = await pg.$eval('#c', e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }); await pg.touchscreen.tap(r[0] + r[2] * fx, r[1] + r[3] * fy); await pg.waitForTimeout(250); };
  const st = () => pg.evaluate(() => G.st + (UI.stack.length ? ':' + UI.stack.map(f => f.id).join('>') : ''));
  await pg.waitForTimeout(800); await shot('title'); console.log('title', await st());
  await tapCanvas(0.5, 0.5); await pg.waitForTimeout(400); await shot('after_tap'); console.log('->', await st());
  for (let i = 0; i < 6; i++) { const s = await st(); console.log('step', i, s); if (s.startsWith('cards') || s.startsWith('ep') || s.startsWith('play') || s.startsWith('actcard')) break; await tapEl('bj', 400); await shot('tapjump' + i); }
  // read the cold open by tapping JUMP like a player would
  for (let i = 0; i < 80; i++) { const s = await st(); if (!s.startsWith('cards')) break; if (i % 6 === 0) await shot('cards' + i); await tapEl('bj', 700); }
  console.log('after cards', await st()); await shot('after_cards');
  for (let i = 0; i < 8; i++) { const s = await st(); if (s.startsWith('play')) break; await tapEl('bj', 500); await shot('to_play' + i); }
  console.log('now', await st());
  await pg.waitForTimeout(600); await shot('play_start');
  // walk right holding the pad, hop now and then
  const pad = await pg.$eval('#dpad', e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
  const cdp = await ctx.newCDPSession(pg);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const R = { x: pad[0] + pad[2] * 0.85, y: pad[1] + pad[3] * 0.5, id: 1 };
  await touch('touchStart', [R]);
  for (let k = 0; k < 24; k++) { await pg.waitForTimeout(250); if (k % 4 === 1) { await tapEl('bj', 60); } if (k % 6 === 5) await shot('walk' + k); }
  await touch('touchEnd', []);
  console.log('end', await st(), await pg.evaluate(() => ({ x: G.p && G.p.x | 0, lives: G.lives, hint: G.hint })), 'errs', errs);
  await b.close();
})();
