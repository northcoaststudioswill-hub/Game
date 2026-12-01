// The look switch (textured everywhere), material words in prompts and changes, and the everyday-word search.
module.exports = { query: '?', config: { look: 'textured', modules: { city: true }, things: [{ type: 'box', at: [3, 0, 3], size: [4, 4, 4] }, { type: 'box', at: [9, 0, 3], size: [2, 1, 2], color: '#ffb020' }], missions: [], triggers: [] }, tests: [
  { name: 'look textured: plain blocks and city buildings get materials, bright marks keep their colours; grey puts the grid back', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, gb = greybox.gb, L = gb.level;
      const recs = gb.placed(), big = recs.find((q) => q.spec.size && q.spec.size[0] === 4).handle, mark = recs.find((q) => q.spec.color === '#ffb020').handle;
      const textured = L.levelMeshes.filter((m) => m.material && m.material.map && m.material.map.image && m.material.map.image.width === 16).length;
      const out = { look: k.gameLook(), bigTex: !!(big.mesh.material.map && big.mesh.material.map.image.width === 16), markGrid: mark.mesh.material === L.mat(0xffb020), textured, floor: gb.placed().some((q) => q.spec.type === 'floor' && q.spec.material === 'grass') };
      k.setLook('grey'); out.backToGrid = big.mesh.material === L.mat(big.mesh.material.color.getHex()); k.setLook('textured');
      return out;
    });
    t.ok(r.look === 'textured' && r.bigTex && r.markGrid && r.textured > 50 && r.floor && r.backToGrid, JSON.stringify(r));
  } },
  { name: 'material words: the prompter and Change it put stone walls, wooden floors (and plain greybox when asked)', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, a = k.pitchToGame('A spooky castle with stone walls and wooden floors.', 3), g = a.game;
      const walls = new Set(g.things.filter((q) => q.type === 'box' && q.material).map((q) => q.material)), floors = g.things.filter((q) => q.type === 'floor').map((q) => q.material);
      const grey = k.pitchToGame('A dungeon crawl in the greybox style.', 3).game.look;
      const c = k.changePlan(k.pitchPlan('A cozy village with a shop.'), 'brick walls and icy ground'), back = k.changePlan(c.plan, 'make it greybox style');
      return { look: g.look, walls: [...walls], floors, grey, did: c.did, wall: c.plan.wallMat, floor: c.plan.floorMat, back: back.plan.look };
    });
    t.ok(r.look === 'textured' && r.walls.join() === 'stone' && r.floors.every((f) => f === 'planks') && r.floors.length && r.grey === undefined, JSON.stringify(r));
    t.ok(r.wall === 'brick' && r.floor === 'ice' && r.back === 'grey', JSON.stringify(r));
  } },
  { name: 'find: everyday words reach the right tool', run: async (t) => {
    const r = await t.ev(() => {
      const top = (q) => greybox.kit.find(q, 3).map((x) => x.name);
      return { wooden: top('wooden floor'), slippery: top('slippery'), shoots: top('enemy that shoots'), boss: top('castle with a boss'), publish: top('publish as an artifact'), save: top('save the game'), look: top('make everything textured') };
    });
    t.ok(/Planks|Wood/.test(r.wooden[0]) && /Ice/.test(r.slippery[0]) && /shooter|archer/i.test(r.shoots[0]) && /Castle/.test(r.boss[0]) && /artifact/.test(r.publish[0]) && /Checkpoint/.test(r.save[0]) && r.look.some((q) => /Look of the whole game/.test(q)), JSON.stringify(r));
  } },
] };
