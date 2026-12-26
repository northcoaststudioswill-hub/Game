// Real touch events only: tap Wake up, walk with the left thumb, look with the right, hold the big key on a trunk. Owner: marchetti.
export default async ({ page, shot, sleep, ctx }) => {
  const c = await ctx.newCDPSession(page), T = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) }), ev = (f, a) => page.evaluate(f, a);
  await sleep(2500); await ev(() => { window.__step = .2; }); const at = (s) => ev((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2]; }, s);
  const b = await at('#start'); await T('touchStart', [[...b, 1]]); await T('touchEnd', []); await sleep(1200); console.log('mode', await ev(() => [__off.G.mode, __off.G.touch, __off.G.player.x, __off.G.player.z].join()));
  await T('touchStart', [[90, 460, 1]]); await T('touchMove', [[90, 410, 1]]); await sleep(1500); await shot('t-walk'); await T('touchMove', [[90, 410, 1]]); await sleep(300); console.log('walked', await ev(() => [__off.G.player.x.toFixed(1), __off.G.player.z.toFixed(1), __off.mods.input?.x].join()));
  await T('touchStart', [[90, 410, 1], [250, 300, 2]]); await T('touchMove', [[90, 410, 1], [310, 300, 2]]); await sleep(300); console.log('looked', await ev(() => __off.mods.camera.cam.yaw.toFixed(2))); await T('touchEnd', []);
  await ev(() => { const p = __off.G.player, q = __off.mods.actions.nodesNear(p.x, p.z, 30).filter(q => q.kind === 'trunk')[0]; __off.tp(q.x, q.z + q.r + 1); p.yaw = __off.mods.camera.cam.yaw = Math.PI; });
  const keys = await ev(() => [...document.querySelectorAll('#touch *, #keys *, button')].filter(e => e.offsetParent && e.getBoundingClientRect().width > 40).map(e => [e.id || e.className?.baseVal || e.className, e.dataset?.act || e.getAttribute('aria-label') || '', ...['x', 'y', 'width', 'height'].map(k => Math.round(e.getBoundingClientRect()[k]))].join(' ')).slice(0, 24)); console.log(keys.join('\n'));
  await T('touchStart', [[330, 520, 3]]); await sleep(4000); await shot('t-chop'); await T('touchEnd', []); console.log('chopped', await ev(() => JSON.stringify(__off.G.player.inv)));
};
