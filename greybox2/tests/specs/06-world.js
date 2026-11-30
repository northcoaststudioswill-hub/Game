// Ways to interact with the world: props (carry, throw, kick, grip and push / pull), pins and dominoes, bodies
// bumping by weight, the seesaw and the wrecking ball, sitting on seats and edges, and swinging on ropes.
const at = (t, x, y, z, yaw) => t.ev(([x, y, z, yaw]) => { greybox.kit.teleport(x, y, z); greybox.kit.player.yaw = yaw; greybox.kit.camera.yaw = yaw + Math.PI; }, [x, y, z, yaw || 0]);
const P = (t) => t.ev(() => { const p = greybox.kit.player; return { x: p.pos.x, y: p.pos.y, z: p.pos.z, carry: p.carry && p.carry.kind, act: p.act && p.act.type, att: greybox.kit.hero.attached && greybox.kit.hero.attached.name }; });
module.exports = { query: '?boot=blank', tests: [
  { name: 'pick up a crate with the prompt, carry it, throw it', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'prop', kind: 'crate', at: [0, 0, 1.2] }));
    await at(t, 0, 0, 0); await t.step(0.3);
    t.ok(/Pick up the crate/.test(await t.ev(() => document.getElementById('prompt').textContent)), 'the prompt offers it');
    await t.key('KeyE'); await t.step(0.2);
    t.ok((await P(t)).carry === 'crate', 'carrying it');
    await t.key('KeyT'); await t.step(0.6);
    const r = await t.ev(() => { const c = greybox.kit.props()[0]; return { z: c.pos.z, carried: c.carried }; });
    t.ok(!r.carried && r.z > 3, 'thrown ahead: z ' + r.z.toFixed(2));
  } },
  { name: 'kicking a ball sends it rolling, and it knocks pins over', run: async (t) => {
    await t.ev(() => { greybox.kit.place({ type: 'prop', kind: 'bowlingball', at: [0, 0, 1] }); greybox.kit.place({ type: 'pins', at: [0, 9] }); });
    await t.ev(() => { greybox.gb.game.things.find((q) => q.type === 'pins'); });
    await at(t, 0, 0, 0.3); await t.step(0.3);
    await t.ev(() => { const pins = greybox.gb.props.TOPPLE; for (const p of pins) { const x = p.base.x, z = p.base.z; p.base.set(z - 9, 0, x + 9); p.pivot.position.set(z - 9, 0, x + 9); } });   // turn the triangle to face her (it points +x)
    await t.key('KeyF'); await t.step(3);
    const r = await t.ev(() => ({ z: greybox.kit.props()[0].pos.z, down: greybox.gb.props.TOPPLE.filter((q) => q.state !== 'up').length }));
    t.ok(r.z > 4, 'the ball rolled: z ' + r.z.toFixed(2));
    t.ok(r.down >= 3, 'pins down: ' + r.down);
  } },
  { name: 'grip a big crate: push it, pull it, let go', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'prop', kind: 'bigcrate', at: [0, 0, 2] }));
    await at(t, 0, 0, 0.6); await t.step(0.3);
    await t.key('KeyE'); await t.step(0.1);
    t.ok((await P(t)).att === 'grip', 'gripping');
    const z0 = await t.ev(() => greybox.kit.props()[0].pos.z);
    await t.hold('KeyW', 1.5);
    const z1 = await t.ev(() => greybox.kit.props()[0].pos.z);
    await t.hold('KeyS', 1.5);
    const z2 = await t.ev(() => greybox.kit.props()[0].pos.z);
    t.ok(z1 > z0 + 0.7, 'pushed: ' + z0.toFixed(2) + ' -> ' + z1.toFixed(2));
    t.ok(z2 < z1 - 0.7, 'pulled back: ' + z2.toFixed(2));
    await t.key('KeyE'); await t.step(0.2);
    t.ok(!(await P(t)).att, 'let go');
  } },
  { name: 'bodies bump by weight: a heavy one knocks her down', run: async (t) => {
    await t.ev(() => { window.__big = greybox.kit.makeCharacter({ body: { body: 'man', height: 2.2, build: 1 }, at: [0, 0, 8], brain: (c) => { c.intent.world = true; c.intent.wx = 0; c.intent.wz = -1; c.intent.sprint = true; } }); __big.weight = 4; });
    await at(t, 0, 0, 0);
    let hit = false;
    for (let i = 0; i < 40 && !hit; i++) { await t.frames(4); hit = await t.ev(() => { const a = greybox.kit.player.act; return !!(a && a.type === 'bonk') || greybox.kit.hero.rd.on; }); }
    t.ok(hit, 'knocked down by someone four times her weight');
  } },
  { name: 'the seesaw flings her when a heavy crate lands on the other end', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'seesaw', at: [0, 1, 4] }));
    await at(t, 2.6, 2, 4); await t.step(1.5);   // she tips her end down
    await t.ev(() => greybox.kit.place({ type: 'prop', kind: 'bigcrate', at: [-2.6, 5, 4] }));
    let top = -1; for (let i = 0; i < 40; i++) { await t.frames(3); top = Math.max(top, await t.ev(() => greybox.kit.player.pos.y)); }
    t.ok(top > 3, 'flung up to ' + top.toFixed(2));
  } },
  { name: 'the wrecking ball sends her flying', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'wreckingball', at: [0, 9.6, 6] }));
    await at(t, 0, 0, 6);
    let hit = false; for (let i = 0; i < 80 && !hit; i++) { await t.frames(3); hit = await t.ev(() => greybox.kit.hero.rd.on); }
    t.ok(hit, 'ragdolled by the ball');
  } },
  { name: 'sit on a bench, and get up by moving', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'seat', kind: 'bench', at: [0, 0, 1.2], yaw: Math.PI }));
    await at(t, 0, 0, 0.3); await t.step(0.3);
    t.ok(/Sit on the bench/.test(await t.ev(() => document.getElementById('prompt').textContent)), 'the prompt offers it');
    await t.key('KeyE'); await t.step(1);
    const r = await t.ev(() => ({ att: greybox.kit.hero.attached && greybox.kit.hero.attached.name, py: greybox.kit.nodes.pelvis.getWorldPosition(new greybox.kit.THREE.Vector3()).y }));
    t.ok(r.att === 'sit', 'sitting');
    t.near(r.py, 0.55, 0.12, 'hips on the seat');
    await t.hold('KeyS', 0.4);
    t.ok(!(await P(t)).att, 'up again');
  } },
  { name: 'sit on the edge of a drop, legs over the side', run: async (t) => {
    await t.ev(() => greybox.kit.box(0, 0, 0, 4, 3, 4));
    await at(t, 0, 3, 1.75); await t.step(1);
    t.ok(await t.ev(() => greybox.kit.player.teeter), 'wobbling at the lip');
    t.ok(/Sit on the edge/.test(await t.ev(() => document.getElementById('prompt').textContent)), 'offered');
    await t.key('KeyE'); await t.step(1);
    const r = await t.ev(() => { const V = greybox.kit.THREE.Vector3, n = greybox.kit.nodes; return { att: greybox.kit.hero.attached && greybox.kit.hero.attached.name, foot: n.footL.getWorldPosition(new V()) }; });
    t.ok(r.att === 'sit', 'sitting on the edge');
    t.ok(r.foot.y < 3 && r.foot.z > 2, 'feet hanging over: ' + JSON.stringify(r.foot));
  } },
  { name: 'a rope: catch it with a jump, pump the swing, let go and fly', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'rope', at: [0, 7, 3], length: 6 }));
    await at(t, 0, 0, 1); await t.step(1);
    await t.down('KeyW'); await t.key('Space');
    let on = false; for (let i = 0; i < 20 && !on; i++) { await t.frames(2); on = await t.ev(() => !!greybox.kit.hero.rope); }
    t.ok(on, 'caught the rope');
    let amp = 0; for (let i = 0; i < 60; i++) { await t.frames(3); amp = Math.max(amp, await t.ev(() => greybox.kit.hero.rope ? Math.abs(greybox.kit.hero.rope.hand.z - 3) : 0)); }
    t.ok(amp > 1.5, 'swinging ' + amp.toFixed(2) + ' m out');
    await t.up('KeyW');
    for (let i = 0; i < 240; i++) { await t.frames(1); if (await t.ev(() => { const o = greybox.kit.hero.rope; return o && o.vel.z > 3; })) break; }
    await t.key('Space');
    const r = await t.ev(() => ({ on: !!greybox.kit.hero.rope, vz: greybox.kit.player.vel.z }));
    t.ok(!r.on && r.vz > 3, 'flew off forward at ' + r.vz.toFixed(2));
  } },
  { name: 'climbing the rope: sprint and up', run: async (t) => {
    await t.ev(() => greybox.kit.place({ type: 'rope', at: [0, 8, 3], length: 7 }));
    await at(t, 0, 0, 2.5); await t.step(1);
    await t.key('Space'); await t.down('KeyW');
    let on = false; for (let i = 0; i < 20 && !on; i++) { await t.frames(2); on = await t.ev(() => !!greybox.kit.hero.rope); }
    await t.up('KeyW');
    const y0 = await t.ev(() => greybox.kit.player.pos.y);
    await t.hold(['ShiftLeft', 'KeyW'], 1.2);
    const y1 = await t.ev(() => greybox.kit.player.pos.y);
    t.ok(on && y1 > y0 + 0.8, 'climbed from ' + y0.toFixed(2) + ' to ' + y1.toFixed(2));
    await t.hold('KeyC', 0.8);
    t.ok(await t.ev(() => greybox.kit.player.pos.y) < y1 - 0.8, 'slid back down');
  } }
] };
