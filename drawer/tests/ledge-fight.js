// Ledge-fight check: hangs a toy on the Coaster Sumo edge, pulls the toy standing above it by the ankle, and stomps fingers.
//   node tests/ledge-fight.js
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 640, height: 360 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file:///home/user/Game/drawer/index.html?test&speed=1&mini=sumo'); await pg.waitForFunction(() => window.__g && window.__g.us && window.__g.t > 0.3, null, { timeout: 60000 });
const r = await pg.evaluate(() => { const g = window.__g, a = g.us[0], v = g.us[1];
  a.x = g.CX + g.R + 10; a.y = g.CY; a.stun = 0; a.hangCd = 0; a.hist = [[g.CX + g.R - 40, g.CY]]; ringOut(g, a);
  const hanging = a.hang > 0, edge = a.hangEdge && a.hangEdge.map(Math.round), pos = a.hangPos.map(Math.round);
  v.x = a.hangEdge[0] - 30; v.y = a.hangEdge[1]; v.z = 0; v.stun = 0; v.hangCd = 0; v.hist = [[v.x - 40, v.y]];
  SEATS[a.seat].cpu = false; const pulled = ledgeFight(g, a, { punch: true }); SEATS[a.seat].cpu = true;
  // stomp check
  const s1 = stompHands(g, v, a);
  return { hanging, edge, pos, R: g.R, pulled, vHang: v.hang > 0 || v.out >= 0, aClimb: a.climb, stompFirst: s1, ankles: window.__ankles };
});
console.log(JSON.stringify(r), errs); await b.close(); })();
