// Vacuum show check: screenshots a toy being grabbed, slurped, rattling down the hose, and its ghost.
//   node tests/vacuum-show.js vacuum   (writes party/vacuum-<n>-<moment>.png in the current folder)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await Promise.all(process.argv[2].split(',').map(async id => {
const pg = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file:///home/user/Game/drawer/index.html?test&speed=1&replay&mini=' + id);
const marks = [[0.2, 'grab'], [0.6, 'slurp'], [1.05, 'hose'], [1.45, 'hose2'], [9, 'ghost']]; let mi = 0, seat = null, t0 = Date.now();
while (mi < marks.length && Date.now() - t0 < 300000) {
  await pg.waitForTimeout(150);
  const st = await pg.evaluate(s => { const g = window.__g; if (!g || !g.us) return null; const u = s == null ? g.us.find(u => u.fs && !u.fs.done) : g.us.find(u => u.seat === s); if (!u || !u.fs) return null; return { seat: u.seat, t: u.fs.t, ghost: !!u.ghost, rp: !!(RP.cur && RP.cur.after <= 0) }; }, seat);
  if (!st) { if (seat != null) { const same = await pg.evaluate(() => !!(window.__g && window.__g.us.some(u => u.fs))); if (!same) seat = null, mi = 0; } continue; }
  seat = st.seat;
  if ((marks[mi][1] === 'ghost' ? st.ghost : st.t >= marks[mi][0])) { await pg.screenshot({ path: `party/${id}-${mi}-${marks[mi][1]}.png` }); mi++; }
}
console.log(id, 'shots', mi, errs.slice(0, 3), await pg.evaluate(() => window.__err || ''));
}));
await b.close(); })();
