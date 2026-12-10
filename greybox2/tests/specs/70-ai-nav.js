// Path-finding (kits/nav), the noticing meter (enemies), the companion that helps, and sliding on hillsides.
const base = { modules: { health: true }, missions: [], triggers: [] };
const cfg = (things, extra) => Object.assign({}, base, { things }, extra || {});
const WALL = { type: 'box', at: [0, 0, 0], size: [14, 3, 1] };
// a hillside: flat, then a slope (rise per metre `k`) between x 0 and x 10, then flat on top
const hill = (k) => `(() => { const nx = 40, nz = 40, h = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -40 + i * 2; h[j * (nx + 1) + i] = Math.max(0, Math.min(10, x)) * ${k}; }
  greybox.gb.level.setTerrain({ x0: -40, z0: -40, cell: 2, nx, nz, h }); })()`;
module.exports = { query: '?', tests: [
  { name: 'a path goes round a wall; cliffs are not walkable', config: cfg([WALL]), run: async (t) => {
    const r = await t.ev(() => {
      const p = greybox.kit.navPath(0, -5, 0, 5);
      return { n: p && p.length, wide: p && p.some((q) => Math.abs(q[0]) > 6.9), inWall: greybox.kit.navWalkable(0, 0), open: greybox.kit.navWalkable(0, -3), info: greybox.kit.navInfo() };
    });
    t.ok(r.n >= 2 && r.wide, 'round the end of the wall: ' + JSON.stringify(r));
    t.ok(!r.inWall && r.open, 'the wall is blocked, the ground open');
    await t.ev(new Function(hill(2)));
    await t.step(1.2);
    const c = await t.ev(() => ({ cliff: greybox.kit.navWalkable(5, 20), top: greybox.kit.navWalkable(20, 20), foot: greybox.kit.navWalkable(-5, 20), ms: greybox.kit.navInfo().ms }));
    t.ok(!c.cliff && c.top && c.foot, 'cliff blocked, above and below open: ' + JSON.stringify(c));
  } },
  { name: 'an enemy chasing her walks round the wall between them', config: cfg([WALL, { type: 'enemy', kind: 'grunt', at: [0, 0, -4], post: true }]), run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(0, 0, 4); const e = greybox.kit.enemies()[0].c; e.enemy.mode = 'chase'; e.enemy.target = greybox.kit.hero; e.enemy.lastSeen.set(0, 0, 4); });
    let best = 99;
    for (let i = 0; i < 40; i++) {
      await t.step(0.25);
      best = Math.min(best, await t.ev(() => { const a = greybox.kit.enemies()[0].c.state.pos, h = greybox.kit.hero.state.pos; return Math.hypot(a.x - h.x, a.z - h.z); }));
      await t.ev(() => { greybox.kit.heal(); greybox.kit.teleport(0, 0, 4); });
    }
    t.ok(best < 2.5, 'reached her round the wall: ' + best.toFixed(2));
  } },
  { name: 'seeing her far off takes a moment (a meter), slower when she crouches; full, it raises the alarm', config: cfg([{ type: 'enemy', kind: 'grunt', at: [0, 0, -16], yaw: 0, post: true }]), run: async (t) => {
    await t.step(0.25);
    const a = await t.ev(() => greybox.kit.enemies()[0]);
    t.ok(a.mode === 'guard' || a.mode === 'suspect', 'not alerted at once: ' + a.mode);
    t.ok(a.suspicion > 0 && a.suspicion < 1, 'the meter fills: ' + a.suspicion);
    await t.step(0.3);
    const stand = await t.ev(() => greybox.kit.enemies()[0].suspicion);
    await t.step(1.5);
    t.ok(['alert', 'chase'].includes(await t.ev(() => greybox.kit.enemies()[0].mode)), 'then alerted');
    // again, crouched
    await t.ev(() => { const E = greybox.kit.enemies()[0].c.enemy; E.mode = 'guard'; E.sus = 0; E.target = null; const c = E; c.atk = null; greybox.kit.teleport(0, 0, 0); greybox.kit.hero.state.wantCrouch = true; greybox.gb.motion.teleport(greybox.kit.enemies()[0].c, 0, 0, -16); greybox.kit.enemies()[0].c.state.yaw = 0; });
    await t.step(0.55);
    const crouch = await t.ev(() => greybox.kit.enemies()[0].suspicion);
    t.ok(crouch < stand, 'crouched it is slower: ' + crouch + ' < ' + stand);
  } },
  { name: 'half sure, it stares ("?"); she slips out of sight and it goes to look', config: cfg([{ type: 'enemy', kind: 'grunt', at: [0, 0, -17], yaw: 0, post: true }, { type: 'box', at: [6, 0, 0], size: [2, 3, 2] }]), run: async (t) => {
    let m = '';
    for (let i = 0; i < 20 && m !== 'suspect'; i++) { await t.step(0.05); m = await t.ev(() => greybox.kit.enemies()[0].mode); }
    t.ok(m === 'suspect', 'suspicious: ' + m);
    await t.ev(() => greybox.kit.teleport(6, 0, 2.5));   // behind the block
    await t.step(2);
    const r = await t.ev(() => greybox.kit.enemies()[0]);
    t.ok(r.mode === 'search', 'went to look: ' + r.mode + ' ' + r.suspicion);
  } },
  { name: 'the dog goes for a foe chasing her and bites it; it growls at one that has not seen her', config: cfg([{ type: 'dog', at: [1.5, 0, 1] }, { type: 'enemy', kind: 'grunt', at: [0, 0, -7], yaw: Math.PI, post: true }], { modules: { health: true, dog: true } }), run: async (t) => {
    await t.ev(() => { window.__w = 0; greybox.gb.on('dogWarn', () => { window.__w++; }); const E = greybox.kit.enemies()[0].c; E.state.yaw = Math.PI; });   // facing away: it has not seen her
    await t.step(1.5);
    t.ok(await t.ev(() => window.__w) > 0, 'the dog warned her');
    await t.ev(() => { const e = greybox.kit.enemies()[0].c; e.enemy.mode = 'chase'; e.enemy.target = greybox.kit.hero; });
    let bites = 0, mode = '';
    for (let i = 0; i < 30 && !bites; i++) { await t.step(0.2); const r = await t.ev(() => ({ b: greybox.kit.dogs()[0].dog.bites, m: greybox.kit.dogMode() })); bites = r.b; if (r.m === 'help') mode = r.m; await t.ev(() => greybox.kit.heal()); }
    t.ok(mode === 'help' && bites > 0, 'helped and bit: ' + mode + ' ' + bites);
  } },
  { name: 'dog: stay, then come', config: cfg([{ type: 'dog', at: [1.5, 0, 1] }], { modules: { dog: true } }), run: async (t) => {
    await t.step(0.3);
    await t.ev(() => greybox.kit.dogCommand('stay'));
    await t.hold('KeyS', 2.5);
    const far = await t.ev(() => { const h = greybox.kit.hero.state.pos, d = greybox.kit.dogs()[0].creature.pos; return { d: Math.hypot(h.x - d.x, h.z - d.z), m: greybox.kit.dogMode() }; });
    t.ok(far.m === 'stay' && far.d > 6, 'it stayed: ' + JSON.stringify(far));
    await t.ev(() => greybox.kit.dogCommand('come'));
    await t.step(4);
    const near = await t.ev(() => { const h = greybox.kit.hero.state.pos, d = greybox.kit.dogs()[0].creature.pos; return Math.hypot(h.x - d.x, h.z - d.z); });
    t.ok(near < 3.5, 'it came: ' + near.toFixed(2));
  } },
  { name: 'a hillside too steep to stand on slides her down; crouch-running down a gentle hill sleds', config: cfg([]), run: async (t) => {
    await t.ev(new Function(hill(0.95)));
    await t.step(0.2);
    await t.ev(() => greybox.kit.teleport(5, 5, 0));
    await t.step(2.5);
    const x = await t.ev(() => greybox.kit.hero.state.pos.x);
    t.ok(x < 2, 'slid down the steep slope: x ' + x.toFixed(2));
    // a gentle hill (0.35): a slide started going downhill keeps going (and speeds up) well past its usual 0.85 s
    await t.ev(new Function(hill(0.35)));
    await t.step(0.2);
    const slide = async (x) => {
      await t.ev((x0) => { greybox.kit.teleport(x0, 6, 0); }, x); await t.step(0.3);
      await t.ev(() => { const P = greybox.kit.hero.state; P.yaw = -Math.PI / 2; P.vel.set(-5, 0, 0); P.act = { type: 'slide', t: 0, dur: 0.85, v0: 5 }; });
      await t.step(1.4);
      return t.ev(() => { const P = greybox.kit.hero.state; return { on: !!(P.act && P.act.type === 'slide'), v: Math.hypot(P.vel.x, P.vel.z), x: P.pos.x }; });
    };
    const down = await slide(10), flat = await slide(-10);
    t.ok(down.on && !flat.on, 'still sliding downhill after 1.4 s, not on the flat: ' + JSON.stringify([down, flat]));
    t.ok(down.v > 4, 'kept its speed: ' + down.v.toFixed(2));
  } }
] };
