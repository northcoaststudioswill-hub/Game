// Stretchy limbs: punch at range, swing, slingshot, stilts, spring legs.
const on = (t) => t.ev(() => { greybox.kit.hero.moves = { stretch: true }; });
module.exports = { query: '?boot=blank', tests: [
  { name: 'F with someone 6 m ahead: a stretch punch knocks them', run: async (t) => {
    await on(t);
    await t.ev(() => { window.__d = greybox.kit.makeCharacter({ body: 'man', at: [0, 0, 6], brain: (c) => { c.intent.world = true; c.intent.wx = c.intent.wz = 0; } }); });
    await t.step(0.3);
    await t.key('KeyF'); await t.step(0.6);
    const r = await t.ev(() => ({ act: __d.state.act && __d.state.act.type, rd: __d.rd.on, arm: greybox.kit.hero.stretch.arms.R.k + greybox.kit.hero.stretch.arms.L.k }));
    t.ok(r.act === 'bonk' || r.rd || r.act === 'stumble', 'knocked: ' + JSON.stringify(r));
  } },
  { name: 'in the air, F shoots an arm to a high point and she swings', run: async (t) => {
    await on(t);
    await t.ev(() => greybox.kit.box(0, 7, 8, 6, 0.5, 2));
    await t.step(0.3);
    await t.key('Space'); await t.step(0.2); await t.key('KeyF'); await t.step(0.4);
    t.ok(await t.ev(() => !!greybox.kit.hero.stretch.swing), 'swinging');
    await t.key('Space'); await t.step(0.1);
    t.ok(await t.ev(() => !greybox.kit.hero.stretch.swing && greybox.kit.player.vel.y > 2), 'jump lets go upward');
  } },
  { name: 'crouch + F: the slingshot launches her', run: async (t) => {
    await on(t);
    await t.step(0.3);
    await t.key('KeyC'); await t.step(0.3); await t.key('KeyF');
    let top = 0; for (let i = 0; i < 50; i++) { await t.frames(3); top = Math.max(top, await t.ev(() => greybox.kit.player.pos.y)); }
    t.ok(top > 3, 'launched up to ' + top.toFixed(2));
  } },
  { name: 'stilts make her taller and step up onto a 1 m block; crouch-jump springs high', run: async (t) => {
    await on(t);
    await t.ev(() => greybox.kit.box(0, 0, 3, 3, 1, 2));
    await t.key('Backquote'); await t.step(1);
    const head = await t.ev(() => greybox.kit.nodes.head.getWorldPosition(new greybox.kit.THREE.Vector3()).y);
    t.ok(head > 2.5, 'head up at ' + head.toFixed(2));
    await t.down('KeyW'); let top = 0; for (let i = 0; i < 30; i++) { await t.frames(3); top = Math.max(top, await t.ev(() => greybox.kit.player.pos.y)); } await t.up('KeyW');
    t.ok(top > 0.9, 'stepped up onto the block: ' + top.toFixed(2));
    await t.key('Backquote'); await t.step(1);
    await t.ev(() => greybox.kit.teleport(-10, 0, -10));
    await t.key('KeyC'); await t.step(0.3); await t.key('Space');
    let top2 = 0; for (let i = 0; i < 40; i++) { await t.frames(2); top2 = Math.max(top2, await t.ev(() => greybox.kit.player.pos.y)); }
    t.ok(top2 > 1.8, 'spring jump to ' + top2.toFixed(2));
  } }
] };
