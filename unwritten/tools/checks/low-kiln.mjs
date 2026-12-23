// The Climbing Kiln (src/low/sites/kiln.js, notes/low-kiln.md), on the controller from the road to the top and down again:
// the watcher's seat, the climb with its breaths, the Stoker beaten by real blows, the door, the way down, a reload.
export const name = 'low-kiln';

/** Put in the page: how he is walked about in the kiln's own frame (s up the hill, p across). */
function helpers() {
  const g = window.__game, UX = 0.9768215, UZ = -0.2140635, D = 1 / 60;
  const wx = (s, p) => 802 + UX * s - UZ * p, wz = (s, p) => 12 + UZ * s + UX * p;
  const H = window.__k = {
    g, wx, wz, get site() { return g.low.site('kiln'); }, S: () => (g.controller.pos.x - 802) * UX + (g.controller.pos.z - 12) * UZ, P: () => -(g.controller.pos.x - 802) * UZ + (g.controller.pos.z - 12) * UX,
    at() { return [H.S().toFixed(1), H.P().toFixed(1), g.controller.pos.y.toFixed(2), g.controller.state].join(' '); },
    put(s, p, y, yaw = 1.8) { g.controller.teleport(wx(s, p), y, wz(s, p), yaw); g.simulate(0.1, {}); },
    face(s, p) { g.cam.yaw = Math.atan2(wx(s, p) - g.controller.pos.x, wz(s, p) - g.controller.pos.z); },
    /** Wait for the breath at zone id to have just gone by. */
    clear(id) { const h = H.site.heat; for (let i = 0; i < 700 && !(h.until(id) > 5.2 && h.until(id) < 6.05); i++) g.simulate(D, {}); },
    go(s, p, { climb = false, jumpAt = null, wait = null, max = 9, tol = 0.35, sprint = false } = {}) {
      const c = g.controller; if (wait) H.clear(wait); let still = 0, jumped = false;
      for (let t = 0; t < max; t += D) {
        const d = Math.hypot(wx(s, p) - c.pos.x, wz(s, p) - c.pos.z); if (d < tol && c.state === 'ground') return true;
        H.face(s, p); const press = [];
        if (climb && c.state === 'ground' && c.speed < 1) { if ((still += D) > 0.12) { press.push('jump'); still = 0; } }
        if (jumpAt && !jumped && c.state === 'ground' && Math.hypot(H.S() - jumpAt[0], H.P() - jumpAt[1]) < 0.4) { press.push('jump'); jumped = true; }
        g.simulate(D, { moveX: 0, moveY: Math.min(1, d + 0.2), sprint, jumpHeld: true, press });
      }
      return false;
    },
    walk(list) { for (const [s, p, o] of list) if (!H.go(s, p, o)) return `stopped short of ${s}, ${p}: at ${H.at()}`; return 'ok'; },
    /** Fight it: round it, over the sweep, off the flare, a damper when there is one, the weight whenever it is low. */
    fight(secs, stop = () => false) {
      const S = H.site.stoker, c = g.controller, CX = wx(78, 0), CZ = wz(78, 0); let t = 0, press = 0; const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      while (t < secs && !S.beaten && !stop()) {
        const P = c.pos, r = Math.hypot(P.x - CX, P.z - CZ), a = Math.atan2(P.x - CX, P.z - CZ), pr = []; let o = { moveX: 0, moveY: 0 }; press -= 1 / 30;
        const go = (x, z, sprint) => { g.cam.yaw = Math.atan2(x - P.x, z - P.z); return { moveX: 0, moveY: Math.min(1, Math.hypot(x - P.x, z - P.z)), sprint }; };
        const round = (to, rr) => { const q = a + Math.max(-0.7, Math.min(0.7, wrap(to - a))); return go(CX + Math.sin(q) * rr, CZ + Math.cos(q) * rr, true); };
        const hit = () => { o.moveY = 0.05; if (press <= 0) { pr.push('attack'); press = 0.12; } }, W = S.weight, wa = Math.atan2(W.x - CX, W.z - CZ), D = S.damp.find((d) => d.target.on), s = S.state;
        if (S.ring && Math.abs(S.ring.r - r) < 1.7 && r > S.ring.r - 0.4) pr.push('jump');
        else if (s === 'slamWind' && S.told) o = round(S.yaw + (Math.sin(a - S.yaw) > 0 ? 0.6 : -0.6), Math.max(4, r));
        else if (s === 'slamStuck') { const tx = CX + Math.sin(S.yaw) * 7, tz = CZ + Math.cos(S.yaw) * 7; o = go(tx + (P.x - tx) * 0.2, tz + (P.z - tz) * 0.2, true); if (Math.hypot(P.x - tx, P.z - tz) < 1.5) hit(); }
        else if (s === 'sweepGo') { const d = wrap((a - S.yaw) * S.dir); if (d > 0 && d < Math.abs(S.w) * 0.3 + 0.1) pr.push('jump'); }
        else if (s === 'sweepWind' || s === 'sweepTurn') o = round(a, 6.8);
        else if (D && ['stokeWind', 'hunt', 'rec', 'tossWind', 'notice'].includes(s)) { o = go(D.x, D.z, true); if (Math.hypot(D.x - P.x, D.z - P.z) < 1.7) hit(); }
        else if (s === 'stokeWind') o = round(a, 8.6);
        else if (s === 'choke' || s === 'turned' || (['hunt', 'rec', 'tossWind', 'notice'].includes(s) && S.hotT <= 0 && W.y < -45.6)) { if (Math.abs(wrap(wa - a)) > 0.7 || r < 2.4) o = round(wa, 4.1); else { const d = Math.hypot(W.x - P.x, W.z - P.z); o = go(W.x, W.z, d > 3); if (d < 1.35) hit(); } }
        else o = round(a + 0.5, 6.2);
        g.simulate(1 / 30, { ...o, press: pr, jumpHeld: true }); t += 1 / 30;
      }
      return +t.toFixed(1);
    },
  };
}
const CLIMB = [
  ['up the throat into the first chamber', [[8, 0], [15.5, 0], [18.2, 0, { wait: 'throat1' }], [20.4, 0, { climb: true }], [22.6, 0, { climb: true }], [25, 1]]],
  ['out over the south terraces to the second chamber\u2019s back', [[27, 3], [28, 11], [30.3, 11.2], [32.4, 11.2, { climb: true }], [34.9, 11.2, { climb: true }], [34.9, 13], [37.3, 13], [37.3, 11, { climb: true }], [37.3, 7.6, { climb: true }], [37.3, 5.5, { climb: true }], [38.6, 1]]],
  ['over the crack and in at the breach', [[43.6, 0, { wait: 'crack2', jumpAt: [39.9, 0.7] }], [44.6, 0], [46, 0], [46.9, 0]]],
  ['across the coals on the stacked saggars', [[50.1, 0.3, { wait: 'pit3', jumpAt: [47.2, 0] }], [53.8, 0.3, { jumpAt: [50.7, 0.3] }]]],
  ['out north and up to the fourth terrace', [[54.3, -5], [54.2, -10], [53.3, -11.6], [55.6, -11.6, { climb: true }], [56.9, -11.6, { climb: true }], [61, -10.5, { jumpAt: [57.3, -11.4], climb: true }]]],
  ['between the bag walls and up into the top chamber', [[59.6, -8.3], [60.6, -5.6, { wait: 'floor4' }], [62.7, 0], [63.2, 2.6], [65.2, 2.6, { climb: true, wait: 'throat5' }], [67, 2.6, { climb: true }], [69.4, 2.6, { climb: true }]]],
];

export default async ({ ev, page, assert }) => {
  await ev(() => { const g = window.__game; g.menu._activate({ dataset: { act: 'begin' } }); g.paused = false; if (g.config && g.config.light) g.config.light.cycle = false; g.teleportTo(772, 20, 1.8); g.simulate(0.3, {}); });
  await ev(helpers);

  // ---- it is drawn from across the country (the far parts) and from the yard (the near ones)
  let r = await ev(() => { const g = window.__game, s = g.low.site('kiln'), o = {}; g.teleportTo(640, 22, 1.6); g.simulate(0.3, {}); g.render(); o.far = s.far.visible && !s.near.visible && s.far.children.length > 0; g.teleportTo(772, 20, 1.8); g.simulate(0.3, {}); g.render(); o.near = s.near.visible && !s.far.visible; return o; });
  assert(r.far && r.near, 'near and far parts: ' + JSON.stringify(r));

  // ---- in from the road, and the watcher's seat
  r = await ev(() => { const k = window.__k; const w = k.walk([[-14, 2], [-4, 0.5], [4, -2.9]]); const s = k.site.watch.rest; k.face(5, -4); k.g.simulate(0.3, {}); k.g.simulate(0.1, { press: ['interact'] }); k.g.simulate(2, {}); return { w, lit: s.lit, last: k.g.low.lastRest, built: k.site.state }; });
  assert(r.w === 'ok', 'the yard: ' + r.w); assert(r.lit && r.last === 'kiln', 'the rest did not take: ' + JSON.stringify(r));

  // ---- the climb, by the breaths
  await ev(() => { const k = window.__k; k.g.simulate(6.5, {}); k.walk([[-1, -1]]); });
  for (const [what, list] of CLIMB) { r = await ev((l) => window.__k.walk(l), list); assert(r === 'ok', `${what}: ${r}`); }
  r = await ev(() => { const k = window.__k; return { hits: k.site.heat.stats.hits, by: JSON.stringify(k.site.heat.stats.by), hp: k.g.player.health.current, awake: k.site.stoker.awake }; });
  assert(r.hits === 0, `timed by the breath he was burned ${r.hits} times on the way up: ${r.by}`);

  // ---- the breath does burn, and the bag walls do keep it off
  r = await ev(() => {
    const k = window.__k, h = k.site.heat, g = k.g, out = {}; const stand = (s, p) => { g.player.heal(100); k.put(s, p, -53.3); while (h.until('floor4') > 0.4 || h.until('floor4') < 0) g.simulate(1 / 60, {}); k.put(s, p, -53.3); const a = g.player.health.current; g.simulate(1.2, {}); return a - g.player.health.current; };
    k.site.stoker.reset(); out.open = stand(58.4, 0); out.lee = stand(62.6, 1); g.player.heal(100); k.put(50.4, -5, -58); g.simulate(1, {}); out.pit = h.stats.pit; g.simulate(1.2, {}); return out;
  });
  assert(r.open > 6, `standing in the breath cost ${r.open}`); assert(r.lee < 1, `behind the bag wall it cost ${r.lee}`); assert(r.pit > 0, 'the coals did not burn');

  // ---- come apart in the top chamber: drawn at the seat, the Stoker back at its work; and up again
  r = await ev(() => {
    const k = window.__k, g = k.g, S = k.site.stoker; g.player.heal(100); k.put(71.5, 2.6, -47.5); g.simulate(1.6, {}); const woke = S.awake; k.fight(9); const hurt = S.hp;
    g.player.damage(500, 'check'); for (let i = 0; i < 400 && Math.hypot(k.S() - 5, k.P() + 4) > 8; i++) g.simulate(1 / 30, {}); g.simulate(1, {});
    return { woke, hurt, back: Math.hypot(k.S() - 5, k.P() + 4), hp: S.hp, awake: S.awake, health: g.player.health.current };
  });
  assert(r.woke && r.hurt < 54, 'the Stoker did not wake or was not hurt: ' + JSON.stringify(r)); assert(r.back < 6 && r.hp === 54 && !r.awake && r.health > 50, 'coming apart: ' + JSON.stringify(r));

  // ---- its fork met as it falls
  r = await ev(() => {
    const k = window.__k, g = k.g, S = k.site.stoker; g.player.heal(100); k.put(71.5, 2.6, -47.5); g.simulate(1.6, {}); S.last = ''; S.yaw = Math.atan2(g.controller.pos.x - k.wx(78, 0), g.controller.pos.z - k.wz(78, 0)); S.w = 0; S.enter('slamWind'); let hit = 0, marks = 0;
    for (let i = 0; i < 200 && S.state === 'slamWind'; i++) { k.face(78, 0); const Q = !hit && S.told && S.t > 1.12; if (Q) hit = 1; if (S.t > 0.3) marks = Math.max(marks, S.markM.count); g.simulate(1 / 60, { moveX: 0, moveY: 0, press: Q ? ['attack'] : [] }); } g.simulate(0.3, {}); return { state: S.state, turned: S.stats.turned, marks };
  });
  assert(r.marks === 1, 'where the fork will fall does not show on the floor'); assert(r.turned === 1 && r.state === 'turned', 'the fork met as it fell: ' + JSON.stringify(r));

  // ---- the fight, to its end
  r = await ev(() => { const k = window.__k, g = k.g, S = k.site.stoker; S.reset(); g.player.heal(100); k.put(71.5, 2.6, -47.5); let low = 100; const t = k.fight(170, () => { low = Math.min(low, g.player.health.current); return low <= 0; }); return { t, low, beaten: S.beaten, hp: S.hp, stats: S.stats, flag: !!g.player.progress.flags.lowKiln }; });
  assert(r.beaten && r.flag, 'the Stoker was not beaten: ' + JSON.stringify(r)); assert(r.t > 35, `beaten in ${r.t} s`); console.log('     the Stoker: ' + JSON.stringify(r));

  // ---- the slab goes up; the brow, the door, the flue, the view, and down
  r = await ev(() => { const k = window.__k, g = k.g; g.simulate(9, {}); g.player.heal(100); const w = k.walk([[80.7, 9.6, { max: 14 }], [80.7, 13], [79.6, 14.1], [91.5, 14.1], [92.6, 8], [92.2, -6], [101, -8], [105, -6.5]]); g.simulate(0.5, {}); return { w, door: !!g.player.progress.flags.lowDoor, heat: k.site.heat.U.uHeat.value, up: k.site.up }; });
  assert(r.w === 'ok', 'to the door: ' + r.w); assert(r.door, 'the door was not seen');
  r = await ev(() => { const k = window.__k, g = k.g; const a = k.walk([[100, -8], [92, -6.8], [91.7, 0], [86, 0], [84, 5], [77, 7.4], [71, 1.5]]); const y = g.controller.pos.y; const b = k.walk([[73, 13.6], [66, 11.4], [54.5, 11.4], [43, 13], [34.6, 13], [30, 11.4], [19.6, 6.6], [12, 9.5], [2, 0]]); return { a, y, b, end: g.controller.pos.y }; });
  assert(r.a === 'ok' && r.y > -41, 'to the lookout: ' + JSON.stringify(r)); assert(r.b === 'ok' && r.end < -70, 'down: ' + JSON.stringify(r));

  // ---- what was left about it: the load on the carriers' way, the treading ring, three bowls; and the wind in it, now it is cold
  r = await ev(() => { const k = window.__k, g = k.g, o = { said: [] }; for (const l of k.site.looks) { const dx = l.p.x - k.wx(20, 0), dz = l.p.z - k.wz(20, 0), a = Math.atan2(dx, dz); g.teleportTo(l.p.x + Math.sin(a) * 1.7, l.p.z + Math.cos(a) * 1.7, a + Math.PI); g.simulate(0.4, {}); const T = g.interactions.current || g.interactions.active; o.said.push(T ? T.id : null); }
    const C = k.site.cold, own = C.site; g.simulate(25, {}, 1 / 30); const air = { gust: 0 }; C.site = { __proto__: own, low: { wild: air } }; for (let i = 0; i < 200; i++) C.update(1 / 30, { pos: g.controller.pos, night: 0.5, sound: null }); /* (still air first: a gust of the land's own may be going) */ air.gust = 0.9; const n = C.times; for (let i = 0; i < 200; i++) C.update(1 / 30, { pos: g.controller.pos, night: 0.5, sound: null }); o.wind = C.times - n; o.done = C.run; C.site = own; return o; });
  assert(r.said.length === 3 && r.said.every((q) => q && q.startsWith('low-kiln-')), 'the finds: ' + JSON.stringify(r)); assert(r.wind === 1 && r.done === -1, 'the wind in it: ' + JSON.stringify(r));

  // ---- gone and come back
  await ev(() => { const g = window.__game; g.simulate(12, {}); g.journey.save(); });
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 });
  r = await ev(() => { const g = window.__game; g.menu._activate({ dataset: { act: 'continue' } }); g.paused = false; const F = g.player.progress.flags; g.teleportTo(803, 14, 1.8); g.simulate(0.5, {}); const s = g.low.site('kiln'); return { kiln: !!F.lowKiln, door: !!F.lowDoor, still: s.stoker.state, heat: s.heat.U.uHeat.value, up: s.up, open: !s.col.damper.solid, lit: s.watch.rest.lit, awake: s.awake() }; });
  assert(r.kiln && r.door && r.still === 'still' && r.heat === 0 && r.up === 1 && r.open && r.lit && !r.awake, 'after a reload: ' + JSON.stringify(r));
};
