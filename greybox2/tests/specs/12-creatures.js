// Creature bodies: the Shiba, rat, ocelot, spider, eagle and snake as characters, with their own movement.
const make = (t, species, at, brain) => t.ev(([species, at, brain]) => {
  const c = greybox.kit.makeCharacter({ body: { species }, at, brain: brain === 'east' ? (ch) => { ch.intent.world = true; ch.intent.wx = 1; ch.intent.wz = 0; } : (ch) => { ch.intent.world = true; ch.intent.wx = ch.intent.wz = 0; } });
  window.__c = c; return { joints: c.jointList.length, creature: !!c.creature };
}, [species, at, brain]);
module.exports = { query: '?boot=blank', tests: [
  { name: 'every species builds as a character', run: async (t) => {
    const r = await t.ev(() => greybox.kit.species().map((sp, i) => { const c = greybox.kit.makeCharacter({ body: { species: sp }, at: [i * 4 - 10, 0, 10] }); return [sp, c.jointList.length, !!c.creature]; }));
    t.ok(r.length === 7 && r.every((q) => q[1] > 15 && q[2]), 'seven species: ' + JSON.stringify(r));
    await t.step(1);
    t.ok(await t.ev(() => greybox.kit.characters().filter((c) => c.creature).every((c) => c.state.grounded)), 'all standing');
  } },
  { name: 'a shiba trots where its brain says, and a bigger one goes faster', run: async (t) => {
    await make(t, 'shiba', [0, 0, 0], 'east');
    await t.ev(() => { window.__big = greybox.kit.makeCharacter({ body: { species: 'shiba', size: 2 }, at: [0, 0, 5], brain: (ch) => { ch.intent.world = true; ch.intent.wx = 1; ch.intent.wz = 0; } }); });
    await t.step(1.5);
    const r = await t.ev(() => ({ x: __c.state.pos.x, v: __c.state.vel.x, vb: __big.state.vel.x }));
    t.ok(r.x > 2, 'trotted east: ' + r.x.toFixed(2));
    t.ok(r.vb > r.v * 1.25, 'the big one is faster: ' + r.v.toFixed(2) + ' vs ' + r.vb.toFixed(2));
  } },
  { name: 'a spider walks up a wall', run: async (t) => {
    await t.ev(() => greybox.kit.box(4, 0, 0, 1, 5, 6));
    await make(t, 'spider', [0, 0, 0], 'east');
    let wall = false; for (let i = 0; i < 40 && !wall; i++) { await t.frames(4); wall = await t.ev(() => __c.state.state === 'wall'); }
    await t.step(1.5);
    t.ok(wall, 'on the wall');
    t.ok(await t.ev(() => __c.state.pos.y) > 1.5 || await t.ev(() => __c.state.pos.y > 4.5 || __c.state.pos.x > 4), 'climbing up it: ' + (await t.ev(() => __c.state.pos.y)).toFixed(2));
  } },
  { name: 'the hero becomes an eagle in the builder and flies', run: async (t) => {
    await t.key('KeyB');
    await t.ev(() => document.querySelector('#builderSheet [data-species="eagle"]').click());
    await t.key('KeyB');
    t.ok(await t.ev(() => !!greybox.kit.hero.creature && greybox.kit.hero.creature.id === 'eagle'), 'she is an eagle');
    await t.key('Space'); await t.step(0.3); await t.key('Space');
    await t.down('Space'); await t.down('KeyW'); await t.step(2); await t.up('Space'); await t.up('KeyW');
    const r = await t.ev(() => ({ y: greybox.kit.hero.state.pos.y, state: greybox.kit.hero.state.state }));
    t.ok(r.state === 'fly' && r.y > 3, 'flying up: ' + JSON.stringify(r));
    await t.ev(() => document.querySelector('#builderSheet') && greybox.kit.builder());
    await t.ev(() => document.querySelector('#builderSheet [data-body="woman"]').click());
    await t.step(0.5);
    t.ok(await t.ev(() => !greybox.kit.hero.creature && greybox.kit.hero.jointList.length === 81), 'and back to a woman');
  } },
  { name: 'cast brains: a skittish spider flees, a creature design is placed from the game file', run: async (t) => {
    await t.ev(() => { greybox.kit.design('pup', { name: 'Pup', species: 'shiba', size: 0.8 }); greybox.kit.place({ type: 'character', design: 'pup', at: [6, 0, 6], brain: 'wander' });
      window.__sp = greybox.kit.spawnCharacter({ design: { species: 'spider' }, at: [0, 0, 3], brain: 'skittish' }); });
    await t.step(0.5);
    t.ok(await t.ev(() => greybox.kit.characters().some((c) => c.creature && c.creature.id === 'shiba' && c.creature.cfg.radius < 0.25)), 'the pup design is a small shiba');
    const d0 = await t.ev(() => __sp.state.pos.distanceTo(greybox.kit.player.pos));
    await t.step(5);
    const d1 = await t.ev(() => __sp.state.pos.distanceTo(greybox.kit.player.pos));
    t.ok(d1 > d0 + 2, 'the spider backed off from her: ' + d0.toFixed(1) + ' -> ' + d1.toFixed(1));
  } }
] };
