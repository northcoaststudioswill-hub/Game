// The hero: a character with her own skeleton, moving with the motion code ported from greybox v22.
const at = (t) => t.ev(() => { const p = greybox.kit.player; return { x: p.pos.x, y: p.pos.y, z: p.pos.z, g: p.grounded, act: p.act && p.act.type, climb: !!p.climb, swim: p.swim }; });
module.exports = { tests: [
  { name: 'she stands on the floor with her skeleton', run: async (t) => {
    await t.step(1);
    const r = await t.ev(() => ({ joints: Object.keys(greybox.kit.hero.nodes).length, chars: greybox.kit.characters().filter((c) => !c.creature).length, y: greybox.kit.player.pos.y, g: greybox.kit.player.grounded }));
    t.ok(r.joints >= 90, 'joints: ' + r.joints);
    t.ok(r.chars === 1, 'one person (the creatures aside): ' + r.chars);
    t.near(r.y, 0, 0.01, 'on the floor'); t.ok(r.g, 'grounded');
  } },
  { name: 'runs forward with W, faster sprinting', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(-20, 0, -32));   // an open lane north
    const a = await at(t);
    await t.hold('KeyW', 1);
    const b = await at(t);
    const jog = Math.hypot(b.x - a.x, b.z - a.z);
    await t.hold(['KeyW', 'ShiftLeft'], 1);
    const c = await at(t);
    const spr = Math.hypot(c.x - b.x, c.z - b.z);
    t.ok(jog > 2.5 && jog < 4.5, 'jogs about 4 m/s: ' + jog.toFixed(2));
    t.ok(spr > jog * 1.3, 'sprints faster: ' + spr.toFixed(2));
  } },
  { name: 'jumps and lands', run: async (t) => {
    await t.step(0.5);
    await t.key('Space');
    await t.step(0.2);
    const up = await at(t);
    t.ok(up.y > 0.5 && !up.g, 'in the air: ' + up.y.toFixed(2));
    await t.step(1.2);
    const down = await at(t);
    t.near(down.y, 0, 0.01, 'back on the floor'); t.ok(down.g, 'grounded again');
  } },
  { name: 'climbs a green wall and pulls up on top', run: async (t) => {
    await t.ev(() => { greybox.kit.climbBox(0, 0, 4, 4, 3, 1); greybox.kit.teleport(0, 0, 2.5); greybox.kit.camera.yaw = Math.PI; });
    await t.hold('KeyW', 0.5);
    const c = await at(t);
    t.ok(c.climb, 'climbing after walking into it');
    await t.hold('KeyW', 1.15);   // 1.65 s in all: up, over, and onto the top
    await t.step(0.6);
    const top = await at(t);
    t.near(top.y, 3, 0.05, 'on top of the 3 m wall');
  } },
  { name: 'swims in the game file pool', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(30, 2, 25));
    await t.step(2);
    const r = await at(t);
    t.ok(r.swim, 'swimming in the pool');
  } },
  { name: 'rolls with Q and goes limp with X', run: async (t) => {
    await t.hold('KeyW', 0.3);
    await t.down('KeyQ'); await t.frames(2); await t.up('KeyQ');
    t.ok((await at(t)).act === 'roll', 'rolling');
    await t.step(1);
    await t.key('KeyX');
    t.ok(await t.ev(() => greybox.kit.hero.rd.on), 'ragdoll on');
    await t.step(6);
    t.ok(!(await t.ev(() => greybox.kit.hero.rd.on)), 'up again');
  } },
  { name: 'emotes from the number keys, with a toast', run: async (t) => {
    await t.key('Digit2');
    const r = await t.ev(() => ({ act: greybox.kit.player.act, toast: document.getElementById('toast').textContent }));
    t.ok(r.act && r.act.type === 'emote' && r.act.name === 'cheer', 'cheering: ' + JSON.stringify(r.act));
    t.ok(r.toast === 'Cheer', 'toast: ' + r.toast);
    await t.hold('KeyW', 0.3);
    t.ok(!(await t.ev(() => greybox.kit.player.act)), 'moving ends it');
  } },
  { name: 'a second character moves on its own brain', run: async (t) => {
    await t.ev(() => {
      const k = greybox.kit;
      window.__bob = k.makeCharacter({ name: 'bob', body: 'man', at: [5, 0, -2], brain: (c) => { const I = c.intent; I.world = true; I.wx = 1; I.wz = 0; } });
    });
    await t.step(1);
    const r = await t.ev(() => ({ x: __bob.state.pos.x, n: greybox.kit.characters().filter((c) => !c.creature).length, h: __bob.spec.body.height, hx: greybox.kit.player.pos.x }));
    t.ok(r.n === 2 && r.h === 1.8, 'a man: ' + JSON.stringify(r));
    t.ok(r.x > 7.5, 'walked east by itself: ' + r.x.toFixed(2));
    t.near(r.hx, 0, 0.01, 'the hero stayed put');
  } }
] };
