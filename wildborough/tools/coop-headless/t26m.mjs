// round 26 (phone): with both players on controllers, no touch controls are drawn over the split screen; with one
// player on touch, the controls cover only that player's half
import { start } from './common.mjs';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const S = await start({ W: 390, H: 844, mobile: true }); const g = S.g;
S.step(5);
ok(g.touch && !g.touch.wrap.classList.contains('on'), 'two controllers on a phone: the on-screen stick and buttons are hidden');
S.P(0).source = 'touch'; S.place(1, S.P(0).pos.x + 40, S.P(0).pos.z + 30); S.step(60);
const r = g.touch.rect, w = g.touch.wrap.style;
ok(g.touch.wrap.classList.contains('on') && r && r.h < 844 && r.y === 0 && w.height === r.h + 'px', 'one on touch and one on a controller, apart: the touch controls sit over the touch player\'s own half');
S.place(1, S.P(0).pos.x + 1, S.P(0).pos.z); S.step(90);
ok(!g.touch.rect && w.height === '844px', 'back together in one view: they cover the whole screen again');
console.log(`${pass} pass ${fail} fail`); process.exit(fail ? 1 : 0);
