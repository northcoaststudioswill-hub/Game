// Checks that no board space sits inside the book, the can or the ashtray rim, and that hangouts don't overlap other spaces.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&toys'); await pg.waitForTimeout(1200);
  const res = await pg.evaluate(() => {
    buildBoard(); const TR = 22, bad = [];
    const segDist = (p, a, c) => { const vx = c[0] - a[0], vy = c[1] - a[1], t = Math.max(0, Math.min(1, ((p.x - a[0]) * vx + (p.y - a[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(p.x - a[0] - vx * t, p.y - a[1] - vy * t); };
    LOOP.forEach((p, i) => {
      const near = p.x > BOOK[0] - TR && p.x < BOOK[2] + TR && p.y > BOOK[1] - TR && p.y < BOOK[3] + TR, on = p.x > BOOK[0] && p.x < BOOK[2] && p.y > BOOK[1] && p.y < BOOK[3];
      if (near && p.h < 1.19) bad.push(i + ': into the book side');
      if (near && !on && p.h >= 1.19 && !(p.x > BOOK[0] - 4 && p.x < BOOK[2] + 4)) bad.push(i + ': off the book edge');
      if (segDist(p, CAN[0], CAN[1]) < 42 + TR) bad.push(i + ': into the can');
      const d = Math.hypot(p.x - ASH.x, p.y - ASH.y);
      if (d < ASH.r - 7 && d > ASH.r - 7 - TR && ![33, 34, 35, 36, 43, 44].includes(i)) bad.push(i + ': touches the inside of the rim');
      if (d < ASH.r && p.h < 0.28) bad.push(i + ': below the dish floor');
      for (let j = i + 1; j < LOOP.length; j++) { const q = LOOP[j], gap = Math.hypot(p.x - q.x, p.y - q.y), need = (p.type === 'hang' || q.type === 'hang') ? 25 + TR : 2 * TR; if (gap < need) bad.push(`${i}-${j}: spaces overlap (${gap.toFixed(0)})`); }
    });
    return bad;
  });
  console.log(res.length ? res : 'no clipping', errs.length ? errs : 'no errors');
  await b.close();
})();
