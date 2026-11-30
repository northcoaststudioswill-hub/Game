// Climbing everywhere: rough walls, climbing any wall (a design's move), round corners while hanging or climbing,
// and over the top of a thin wall.
const at = (t, x, y, z, yaw) => t.ev(([x, y, z, yaw]) => { greybox.kit.teleport(x, y, z); greybox.kit.player.yaw = yaw; greybox.kit.camera.yaw = yaw + Math.PI; }, [x, y, z, yaw || 0]);
const S = (t) => t.ev(() => { const P = greybox.kit.player; return { y: P.pos.y, x: P.pos.x, z: P.pos.z, climb: P.climb && { nx: P.climb.nx, nz: P.climb.nz }, hang: P.hang && { nx: P.hang.nx, nz: P.hang.nz } }; });
module.exports = { query: '?boot=blank', tests: [
  { name: 'a rough wall can be climbed; a plain one cannot, until the design climbs anything', run: async (t) => {
    await t.ev(() => { greybox.kit.place({ type: 'box', at: [0, 0, 3], size: [4, 4, 1], rough: true }); greybox.kit.box(10, 0, 3, 4, 4, 1); });
    await at(t, 0, 0, 1.6); await t.hold('KeyW', 0.6);
    t.ok(!!(await S(t)).climb, 'climbing the rough wall');
    await at(t, 10, 0, 1.6); await t.hold('KeyW', 0.6);
    t.ok(!(await S(t)).climb, 'the plain wall: no');
    await t.ev(() => { greybox.kit.hero.moves = { climbAnywhere: true }; });
    await at(t, 10, 0, 1.6); await t.hold('KeyW', 0.6);
    t.ok(!!(await S(t)).climb, 'climbing it now');
  } },
  { name: 'climbing round the corner of a green tower', run: async (t) => {
    await t.ev(() => greybox.kit.climbBox(0, 0, 3, 3, 6, 3));
    await at(t, 0, 0, 0.6); await t.hold('KeyW', 0.5);
    const a = await S(t);
    await t.hold('KeyD', 3);
    const b = await S(t);
    t.ok(a.climb && b.climb && (b.climb.nx !== a.climb.nx || b.climb.nz !== a.climb.nz), 'on another face: ' + JSON.stringify([a.climb, b.climb]));
  } },
  { name: 'shimmying round the corner of a ledge', run: async (t) => {
    await t.ev(() => greybox.kit.box(0, 0, 4, 3, 2.4, 3));
    await at(t, 0, 0, 1.9); await t.step(0.3);
    await t.down('KeyW'); await t.key('Space'); await t.step(0.3); await t.up('KeyW'); await t.step(0.3);
    const a = await S(t);
    await t.hold('KeyD', 3);
    const b = await S(t);
    t.ok(a.hang && b.hang && (b.hang.nx !== a.hang.nx || b.hang.nz !== a.hang.nz), 'hanging on another face: ' + JSON.stringify([a.hang, b.hang]));
  } },
  { name: 'up and over a thin climbing wall, down the far side', run: async (t) => {
    await t.ev(() => greybox.kit.climbBox(0, 0, 3, 4, 3, 0.4));
    await at(t, 0, 0, 2.2); await t.hold('KeyW', 0.4);
    t.ok(!!(await S(t)).climb, 'climbing');
    await t.hold('KeyW', 2.2); await t.step(1.5);
    const r = await S(t);
    t.ok(r.z > 3.4 && r.y < 0.1, 'over and down the far side: ' + JSON.stringify(r));
  } }
] };
