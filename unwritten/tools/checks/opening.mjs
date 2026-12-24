// The opening (src/gameplay/abilities.js, brightDoor.js, whereabouts.js): he wakes behind a shut door without the ray or the wave;
// the ray wakes at the door and opens it; the wave comes with his name; a lesson stays until it is done; he wakes where he was; and a
// save from before there was a door keeps everything.
export const name = 'opening';

const READY = 'window.__game && window.__game.ready !== false';
export default async ({ ev, page, assert }) => {
  const setup = () => ev(() => { const g = __game; window.requestAnimationFrame = () => 0; g.menu.close(); g.begin(); const P = document.querySelector('.uw-prologue'); if (P) P.remove(); g.paused = false; window.S = (t, o = {}) => { const n = Math.round(t * 30); for (let i = 0; i < n; i++) { g.input.lastDevice = 'gamepad'; g.simulate(1 / 30, { ...o }, 1 / 30); o.press = null; } }; });
  await setup();
  let r = await ev(() => { const g = __game, c = g.controller, o = {}; S(6); o.can = [g.can('ray'), g.can('wave')]; S(0.2, { press: ['wave'] }); S(0.2, { press: ['arm'] }); S(0.3, { aim: true }); o.none = [g.phase.active, c.armed]; o.first = g.abilities.cur && g.abilities.cur.id; o.shown = document.querySelector('.uw-lesson').classList.contains('on');
    g.cam.yaw = Math.PI; S(4, { moveY: 1 }); o.z = c.pos.z; o.woke = g.can('ray'); o.learned = g.abilities.learned.has('walk') || g.abilities.S.turned < 0.5; return o; });
  assert(!r.can[0] && !r.can[1] && !r.none[0] && !r.none[1] && r.first === 'walk' && r.shown, `he should wake with neither: ${JSON.stringify(r)}`);
  assert(r.z > 46.4 && r.woke, `the door should stop him, and wake the arm: ${JSON.stringify(r)}`);
  r = await ev(() => { const g = __game, c = g.controller, o = {}; S(1, { moveY: -1 }); S(3); g.cam.yaw = Math.PI; g.cam.pitch = 0.02; S(5, { aim: true }); o.les = g.abilities.cur && g.abilities.cur.id; S(0.1, { aim: true, press: ['fire'] }); S(2.5, { aim: true }); o.open = g.door.open; o.shots = g.aim.shots; S(2); g.cam.yaw = Math.PI; for (let i = 0; i < 30 && c.pos.z > 32; i++) S(0.3, { moveY: 1, press: Math.abs(c.pos.z - 38.5) < 0.9 ? ['jump'] : null }); o.z = c.pos.z; o.x = c.pos.x; o.steps = [...g.journey.done]; o.learned = [...g.abilities.learned]; return o; });
  assert(r.les === 'ray' && r.open && r.shots >= 1, `the shot should open it: ${JSON.stringify(r)}`);
  assert(r.z < 33 && r.steps.includes('door') && r.learned.includes('ray') && r.learned.includes('climb'), `out by the passage, over the beam: ${JSON.stringify(r)}`);

  // the wave comes with his name; the journal has the page
  r = await ev(() => { const g = __game, o = {}; g.teleportTo(0, 25, Math.PI); S(1); o.before = g.can('wave'); g.village.lore.stage = 'named'; g.village.lore.name = 'The Silent One'; S(1); o.after = g.can('wave'); S(0.2, { press: ['wave'] }); S(0.5); o.is = g.phase.active; S(0.2, { press: ['wave'] }); S(2);
    const h = g.abilities.page('gamepad', (t) => t); o.page = /The ray/.test(h) && /The wave/.test(h) && /Not yet/.test(h) && !/The plumb/.test(h); g.menu.open('journal', 'can'); o.tab = !!document.querySelector('.jn-can'); g.menu.close(); g.village.lore.stage = 'unmet'; return o; });
  assert(!r.before && r.after && r.is && r.page && r.tab, `the wave and the page: ${JSON.stringify(r)}`);

  // he wakes where he last stood somewhere quiet; not past the last line
  r = await ev(() => { const g = __game, c = g.controller; g.teleportTo(3, 24, 1); S(7); const a = { ...g.whereabouts.at }; g.teleportTo(-3, -48, Math.PI); S(6); return [a, g.whereabouts.at, c.pos.z]; });
  assert(Math.hypot(r[0].x - 3, r[0].z - 24) < 1.5 && r[1].z > -40, `the kept place: ${JSON.stringify(r)}`);
  const kept = r[1]; await page.reload(); await page.waitForFunction(READY, null, { timeout: 90000 }); await setup();
  r = await ev(() => { S(0.5); const p = __game.controller.pos; return [p.x, p.y, p.z, __game.can('ray'), __game.door.open, document.querySelector('.uw-fade').classList.contains('on')]; });
  assert(Math.hypot(r[0] - kept.x, r[2] - kept.z) < 1.5 && Math.abs(r[1] - kept.y) < 0.6 && r[3] && r[4], `he should wake there: ${JSON.stringify([kept, r])}`);

  // a save from before the door
  await ev(() => { __game.village.save = () => {}; __game.journey.save = () => {}; localStorage.clear(); localStorage.setItem('unwritten.journey', JSON.stringify({ done: ['out', 'shelf'], tried: [], playT: 900 })); });
  await page.reload(); await page.waitForFunction(READY, null, { timeout: 90000 });
  r = await ev(() => { const g = __game; return [g.can('ray'), g.can('wave'), g.door.open, g.abilities.learned.has('strike'), g.abilities.learned.has('ray'), g.journey.done.has('door')]; });
  assert(r[0] && r[1] && r[2] && r[3] && !r[4] && r[5], `an older save should keep everything: ${r}`);
};
