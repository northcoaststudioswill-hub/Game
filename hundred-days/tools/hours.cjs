/**
 * The same places at any hour, day and weather, for judging light and scenery side by side.
 *   node tools/hours.cjs out.jpg "plaza,street,quay" "7,12.5,19.6,22" "5,50,95" [quality]
 * Hours may carry weather: "12r" rain (snow from day 84 on). PAGE=path/to/game.html looks at another build.
 * One row per place and day, one column per hour. SIZE=640x400, TILE=4, KEEP=1 keeps the single pictures.
 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [out, places = 'plaza', hours = '7,12.5,19.6,22', days = '5,50,95', q = 'high'] = process.argv.slice(2);
// name: [x, z, yaw, pitch, dist] beside her, as in play; 'up' stands her on whatever is highest there; a string is a room
const PLACES = {
  plaza: [3, 13, 0.25, 0.16, 5], overlook: [3, 13, 2.4, 0.6, 9], wall: [-13.5, 9, 2.2, 0.1, 4.6], street: [22, 0, 1.4, 0.1, 4.6], west: [-24, 0.5, -1.5, 0.1, 4.6], south: [0.5, 25, 0.1, 0.12, 5], north: [0, -26, 3.2, 0.1, 5], close: [16.6, 5.5, -1.9, 0.02, 2.6],
  bridge: [-43, 0.4, 1.57, 0.14, 5], foot: [-59, 3, 2.2, 0.2, 6], quay: [-78, -1.5, 0.3, 0.16, 5], stalls: [-76, -4.2, 0.1, 0.12, 5], quayw: [-88, 2, -0.9, 0.2, 7], lane: [-80, -13, 1.75, 0.12, 5], lock: [-63, 7.2, 3.0, 0.2, 6], stair: [-66, -6.4, 1.6, 0.1, 4.6], works: [-96, 8, 1.6, 0.15, 5],
  roof: [0, 0, 0, 0.12, 5, 'solid', 0], roof2: [0, 0, 2.5, 0.12, 5, 'solid', 7], roof3: [0, 0, -1.2, 0.1, 5, 'solid', 3], leads: [0, 0, 0.8, 0.1, 5, 'solid', 30], canal: [0, 0, 1.3, 0.1, 5, 'solid', 22],
  tavern: 'tavern', attic: 'home',
};
function clock() {
  const raf = window.requestAnimationFrame.bind(window); let cb = null; window.__manual = false; window.__clock = 0;
  window.requestAnimationFrame = (f) => { if (!window.__done || !window.__manual) return raf((t) => { cb = f; f(window.__manual ? window.__clock : t); }); cb = f; return 1; };
  window.__step = (n = 1, ms = 1000 / 60) => { for (let i = 0; i < n; i++) { window.__clock += ms; const f = cb; f(window.__clock); } };
}
async function view([p, day, h, rain, eye]) {
  const { G } = __api, P = G.player; G.closeDialog?.(); document.querySelectorAll('.hud,#toast,#debug,.corner,#leapHint,#ui').forEach((e) => (e.style.visibility = 'hidden'));
  if (G.rooms.shown) G.rooms.leave?.(true); P.state = 'free'; P.move.reset(); G.post.render = () => {};
  G.day = day; G.hour = h; __api.startDay(false); G.closeDialog?.(); G.hour = h; G.weather.window = rain ? [h - 2, h + 2] : null; if (rain) G.weather.level = 1;
  let s = 7; const R = Math.random; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  if (typeof p === 'string') { __step(30); G.rooms.put(G.rooms[p]); __step(100); } else {
    let [x, z, yaw, pitch, dist, how, k] = p; if (x < -46 || how) { G.campaign._set({ id: 'x' }, { bridge: 'down' }); G.low.sync(); for (const c of G.low.people) c.placeForHour(G.hour); }
    let y = 0; if (how === 'solid') { const o = G.world.solids[k], lz = -4.6; x = o.x + o.s * lz; z = o.z + o.c * lz; y = G.world.field.floor(x, z, 40); yaw += Math.atan2(o.s, o.c); }
    const go = () => { P.body.pos.set(x, y, z); P.move.reset(); P.move.aloft = y > 0.05; P.body.yaw = yaw + Math.PI; }; go(); if (x < -46) P.body.pos.y = G.world.floor(x, z); __step(60); go(); if (x < -46) P.body.pos.y = G.world.floor(x, z); G.cam.yaw = yaw; G.cam.pitch = pitch; G.cam.dist = dist; G.cam.cur = null; G.cam.curDist = undefined; if (!P.move.aloft) P.body.play('idle', { fade: 0 }); __step(100);
  }
  G.hour = h; if (window.__cam0) { G.cam.update = window.__cam0; window.__cam0 = null; } if (eye) { window.__cam0 = G.cam.update; G.cam.update = () => { G.camera.position.set(eye[0], eye[1], eye[2]); G.camera.lookAt(eye[3], eye[4], eye[5]); }; }
  Math.random = R; delete G.post.render; __step(4); return [G.camera.position.toArray().map((v) => +v.toFixed(1)).join(), P.state].join(' ');
}
(async () => {
  const [w, h] = (process.env.SIZE || '640x400').split('x').map(Number), b = await chromium.launch(), page = await b.newPage({ viewport: { width: w, height: h } }), err = [], files = [];
  page.on('pageerror', (e) => err.push(e.message + e.stack.slice(0, 300))); page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|GL Driver/i.test(m.text())) err.push(m.text().slice(0, 1200)); });
  await page.addInitScript(`(${clock})()`); await page.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '..', 'game.html')) + `?new&debug&day=3&h=10&quality=${q}`);
  await page.waitForFunction('window.__done === true', null, { timeout: 240000 }); await page.evaluate(() => { window.__manual = true; window.__clock = performance.now(); return new Promise((r) => setTimeout(r, 400)); });
  for (const n of places.split(',')) for (const d of days.split(',')) for (const H of hours.split(',')) {
    const custom = n.startsWith('@') ? n.slice(1).split(':').map(Number) : null; // "@x:y:z:tx:ty:tz" is a camera
    const p = custom ? [custom[0], custom[2], 0, 0.2, 5] : PLACES[n]; if (!p) throw new Error('no such place: ' + n);
    const r = await page.evaluate(view, [p, +d, parseFloat(H), /r/.test(H), custom]).catch((e) => e.message.slice(0, 300)), f = `${out}.${files.length}.png`; if (process.env.V) console.log(n, d, H, r);
    await page.screenshot({ path: f }); files.push(f);
  }
  execFileSync('montage', [...files, '-tile', `${process.env.TILE || hours.split(',').length}x`, '-geometry', '+2+2', '-quality', '86', out]); if (!process.env.KEEP) for (const f of files) fs.unlinkSync(f);
  if (err.length) console.log('ERRORS', [...new Set(err)].slice(0, 5).join('\n')); await b.close();
})();
