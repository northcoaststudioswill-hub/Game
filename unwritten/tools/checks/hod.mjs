// The Hod (src/low/hod/), end to end on the controller, in a kept game: the bob taken down, it walks its round a leg at a
// time and joints open only on a leg that is up, the plumb rung off a shut one and lodged in an open one, it kneels; hanging
// there costs him his grip and lets him go, a bed that stands out rests it; up it, held on to through a shake and thrown off
// without; the three pins; the bed laid; and all of that as he left it after a reload.
export const name = 'hod';

export default async ({ ev, page, assert }) => {
  const lib = () => {
    const g = window.__game, c = g.controller, H = g.low.hod, T = window.HT = {}, V3 = H.pos.constructor;
    T.sim = (t, o = {}) => g.simulate(t, o, 1 / 30); T.H = H;
    T.st = () => ({ ...H.probe(), c: c.state, at: c.pos.toArray().map((v) => +v.toFixed(2)), plumb: g.plumb.state, hp: Math.round(g.player.health.current) });
    T.face = (x, z) => { g.cam.yaw = Math.atan2(x - c.pos.x, z - c.pos.z); };
    T.throwAt = (l) => { T.face(l.knee.x, l.knee.z); g.cam.pitch = -0.1; T.sim(1 / 30, { press: ['plumb'] }); };
    T.lodge = () => { let n = 0; while (H.mode === 'walk' && n++ < 400) { const l = H.legs.find((q) => q.up && q.u < 0.5); if (l && ['home', 'down', 'in'].includes(g.plumb.state)) T.throwAt(l); T.sim(0.1); } return n < 400; };
    T.hold = () => { let n = 0; while (!H.rider.on && H.mode === 'kneel' && n++ < 500) { const l = H.legs[H.knee], t = H.hill.at(l.sx * Math.PI / 2, 0, new V3(), 0.2).applyMatrix4(H.m), d = Math.hypot(t.x - c.pos.x, t.z - c.pos.z); T.face(t.x, t.z); T.sim(1 / 30, { moveY: 1, sprint: d > 6, press: d < 2.4 ? ['jump'] : [], jumpHeld: true }); } return H.rider.on; };
    T.up = () => { if (!T.hold()) return false; let n = 0; while (H.rider.on && n++ < 400) T.sim(1 / 30, { moveY: 1 }); T.sim(1.2); return H.rider.aboard; };
    // about on its back to a pin, round the end of the bed, and at it; down and holding on while it warns and shakes
    T.pin = (i) => { const q = H.pins[i]; let n = 0; while (H.rider.aboard && q.hp > 0 && n++ < 1500) {
      if (H.shake > 0.03 || H.warned) { T.sim(1 / 30, { interactHeld: true }); continue; }
      const L = H.back.f.local(c.pos.x, c.pos.y, c.pos.z), x = L.x, z = L.z, d = Math.hypot(q.x - x, q.z - z); let to = [q.x, q.z];
      if (i === 2 ? z < 4.6 && Math.abs(x) > 1 : Math.sign(x) !== Math.sign(q.x)) to = z > 4.4 ? [Math.sign(q.x) * 3.3, 4.9] : [(Math.sign(x) || 1) * 3.2, 5.0];
      const v = new V3(to[0], 2.6, to[1]).applyMatrix4(H.m); T.face(v.x, v.z); T.sim(1 / 30, d > 1.05 ? { moveY: 0.7 } : n % 26 === 0 ? { press: ['heavy'] } : {}); } return q.hp <= 0; };
  };
  await ev(() => { const g = __game; window.requestAnimationFrame = () => 0; g.menu._activate({ dataset: { act: 'begin' } }); g.paused = false; g.sandboxDo('sb-time', 0.42); g.teleportTo(791, -92.5, Math.PI); for (let i = 0; i < 200 && !g.low.hod.built; i++) g.simulate(0.1, {}); });
  await ev(lib);

  // ---- the bob on its three sticks, taken down with the button for it; not his before that
  let r = await ev(() => { const g = __game, o = { had: g.plumb.has }; T0: { HT.sim(0.2, { press: ['plumb'] }); o.none = g.plumb.state; g.teleportTo(789.2, -95.9, Math.PI); HT.sim(0.6); HT.sim(0.1, { press: ['interact'] }); HT.sim(1.6); } o.has = g.plumb.has; o.seen = !!g.player.progress.flags.hodSeen; return o; });
  assert(!r.had && r.none === 'home' && r.has && r.seen, 'the bob is not taken down: ' + JSON.stringify(r));

  // ---- its walking: three feet down at any time, each foot where it was put, a joint open only with its leg up
  r = await ev(() => { const H = HT.H, o = { most: 0, slip: 0, wrong: 0, opened: new Set(), far: 0 }, was = H.legs.map((l) => [l.x, l.z, l.up]), p0 = H.pos.clone(); for (let i = 0; i < 500; i++) { HT.sim(1 / 30); let up = 0; H.legs.forEach((l, k) => { if (l.up) up++; else if (!was[k][2]) o.slip = Math.max(o.slip, Math.hypot(l.x - was[k][0], l.z - was[k][1])); if (l.open > 0.5) o.opened.add(k); if (l.open > 0.6 && !l.up && was[k][2] === false) o.wrong++; was[k] = [l.x, l.z, l.up]; const hx = l.x - H.pos.x, hz = l.z - H.pos.z; o.far = Math.max(o.far, Math.hypot(hx, hz)); }); o.most = Math.max(o.most, up); } o.went = p0.distanceTo(H.pos); o.opened = o.opened.size; return o; });
  assert(r.most === 1 && r.slip < 0.001 && r.opened === 4 && r.wrong < 6 && r.went > 12 && r.far < 11.5, 'how it walks: ' + JSON.stringify(r));

  // ---- shut, a joint rings it off; open, it goes in, and the thing kneels
  r = await ev(() => { const g = __game, H = HT.H; g.teleportTo(H.pos.x + 4, H.pos.z + 15, Math.PI); HT.sim(0.4); let n = 0; const M = g.plumbMarks; while (n++ < 60 && !(H.legs.some((l) => l.up && l.u < 0.2))) HT.sim(0.05); const i = H.legs.findIndex((l) => !l.up && Math.hypot(l.knee.x - g.controller.pos.x, l.knee.z - g.controller.pos.z) < 16); const l = H.legs[i], P = g.plumb; P._throw(g.controller); P.to = M[i]; HT.sim(0.8); return { i, mode: H.mode, plumb: P.state }; });
  assert(r.mode === 'walk' && r.plumb !== 'in', 'a shut joint let it in: ' + JSON.stringify(r));
  r = await ev(() => { __game.plumb.press(); HT.sim(1); return { ok: HT.lodge(), ...HT.st() }; }); assert(r.ok && r.mode === 'kneel' && r.plumb === 'in', 'it is not brought to its knee: ' + JSON.stringify(r));

  // ---- hanging: his grip goes, and he falls; a bed that stands out rests it
  r = await ev(() => { const H = HT.H, R = H.rider, o = { on: HT.hold() }; R.y = -1; R.a = R.a; HT.sim(1); const a = R.grip; HT.sim(2); o.rate = (a - R.grip) / 2; R.y = H.hill.rest.b; R.grip = 0.5; HT.sim(1.5); o.rested = R.grip; R.y = -1; R.grip = 0.06; HT.sim(1.6); o.fell = !R.on; HT.sim(1); o.state = __game.controller.state; HT.sim(1.5); o.back = R.grip; return o; });
  assert(r.on && r.rate > 0.05 && r.rate < 0.12 && r.rested > 0.55 && r.fell && r.state === 'ground' && r.back > 0.4, 'his grip: ' + JSON.stringify(r));

  // ---- up it; holding on through a shake, and not holding on
  r = await ev(() => { const H = HT.H, c = __game.controller, o = {}; if (H.mode !== 'kneel') { HT.sim(3); HT.lodge(); } o.up = HT.up(); H.shakeT = -1; H.startle(1); HT.sim(3.4, { interactHeld: true }); HT.sim(0.3); o.held = H.rider.aboard && c.state === 'ground'; H.shakeT = -1; H.startle(1); HT.sim(3.6); o.thrown = !H.rider.aboard; o.y = c.pos.y; o.hp = __game.player.health.current; return o; });
  assert(r.up && r.held && r.thrown && r.y < -78 && r.hp > 40, 'the shaking: ' + JSON.stringify(r));

  // ---- the pins, the plumb called back so that it walks with him on it; all three, and the bed laid
  r = await ev(() => { const H = HT.H, c = __game.controller, o = {}; for (let k = 0; k < 4 && H.out < 3; k++) { if (!H.rider.aboard) { HT.sim(4); HT.lodge(); if (!HT.up()) continue; } o.one = HT.pin(1); if (__game.plumb.state === 'in') __game.plumb.press(); o.two = HT.pin(0); if (H.mode === 'walk' && o.rode === undefined && H.rider.aboard) { const p = c.pos.clone(), q = H.pos.clone(), l = H.rider.l.clone(); HT.sim(1); o.rode = Math.abs(p.distanceTo(c.pos) - q.distanceTo(H.pos)) < 0.6 && l.distanceTo(H.rider.l) < 0.1; } o.three = HT.pin(2); o.tries = k + 1; } o.out = H.out; return { ...o, ...HT.st() }; });
  assert(r.out === 3 && r.one && r.two && r.three && r.rode !== false, 'the pins: ' + JSON.stringify(r));
  r = await ev(() => { const g = __game, H = HT.H, seen = []; let n = 0; while (H.mode !== 'rest' && n++ < 900) { HT.sim(0.1); if (seen[seen.length - 1] !== H.mode) seen.push(H.mode); } HT.sim(1); const e = H.slabM.elements; return { seen, slab: [e[12], e[13] - H.ground, e[14]].map((v) => +v.toFixed(2)), flag: g.player.progress.flags.hodLaid, heavy: g.plumb.heavy, c: g.controller.state, gap: +(g.controller.pos.y - g.world.collision.groundHeight(g.controller.pos.x, g.controller.pos.z, g.controller.pos.y + 0.5)).toFixed(2) }; });
  assert(r.seen.join().endsWith('freed,bring,lay,rest') && Math.hypot(r.slab[0] - 790, r.slab[2] + 131.6) < 0.1 && Math.abs(r.slab[1]) < 0.6 && r.flag >= 1 && r.heavy > 1 && Math.abs(r.gap) < 0.1, 'the bed is not laid: ' + JSON.stringify(r));

  // ---- away, and come back to it
  await ev(() => { __game.journey.save && __game.journey.save(); });
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 });
  await ev(() => { const g = __game; window.requestAnimationFrame = () => 0; const b = document.querySelector('[data-act="continue"]'); g.menu._activate({ dataset: { act: b ? 'continue' : 'begin' } }); g.paused = false; g.teleportTo(790, -112, Math.PI); for (let i = 0; i < 200 && !g.low.hod.built; i++) g.simulate(0.1, {}); g.simulate(1, {}); });
  await ev(lib);
  r = await ev(() => { const H = HT.H, e = H.slabM.elements; return { has: __game.plumb.has, mode: H.mode, slab: [e[12], e[14]].map((v) => +v.toFixed(2)), h: H.h, green: H.green.reduce((n, m) => n + m.count, 0), hang: __game.plumb.hangAt, item: H.item.enabled }; });
  assert(r.has && r.mode === 'rest' && Math.hypot(r.slab[0] - 790, r.slab[1] + 131.6) < 0.1 && r.green > 60 && !r.hang && !r.item, 'not as he left it after a reload: ' + JSON.stringify(r));
};
