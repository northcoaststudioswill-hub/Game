// The importer: a tile world (or a picture of one) becomes a thing in the game file, and can boot as a game of its own.
const W = { grid: [
  '##########',
  '#........#',
  '#..~~~~..#',
  '#..~~~~..#',
  '#..~~~~..#',
  '#...TT...#',
  '#........#',
  '##########'], legend: { '#': 'wall', '~': 'water', '.': 'floor', T: 'tree' }, cell: 2, spawn: [1, 1] };
module.exports = { query: '?boot=blank', tests: [
  { name: 'a grid becomes walls, water and trees; she starts on its spawn and can swim in it', run: async (t) => {
    const r = await t.ev((W) => { const s0 = greybox.gb.level.solids.length; const i = greybox.kit.worldFromGrid(W); return { i, added: greybox.gb.level.solids.length - s0, pools: greybox.gb.level.POOLS.length, pos: greybox.kit.hero.state.pos.toArray() }; }, W);
    t.ok(r.i.cols === 10 && r.i.rows === 8 && r.pools === 1 && r.added > 10, 'built: ' + JSON.stringify(r));
    t.near(r.pos[0], -10 + 3, 0.01, 'spawn x'); t.near(r.pos[2], -8 + 3, 0.01, 'spawn z');
    await t.step(0.5);
    t.ok(await t.ev(() => greybox.kit.hero.state.pos.y) > -0.1, 'standing on the floor');
    await t.ev(() => greybox.kit.teleport(0, 0.5, -2)); await t.step(1.5);
    t.ok(await t.ev(() => greybox.kit.hero.state.swim), 'swimming in the imported water');
    const walk = await t.ev(() => { const h = greybox.kit.hero.respawn; return h && [h.x, h.z]; });
    t.ok(walk && Math.abs(walk[0] + 7) < 0.01, 'she comes back to the world\'s spawn');
  } },
  { name: 'the world is in the game file, and another import replaces it', run: async (t) => {
    const r = await t.ev((W) => {
      const s0 = greybox.gb.level.solids.length;
      greybox.kit.worldFromGrid(W); const s1 = greybox.gb.level.solids.length;
      greybox.kit.worldFromGrid({ grid: ['....', '.##.', '....'] }); const s2 = greybox.gb.level.solids.length;
      const things = greybox.kit.exportGame().things.filter((x) => x.type === 'world');
      return { s0, s1, s2, n: things.length, rows: things[0].grid.length, pools: greybox.gb.level.POOLS.length };
    }, W);
    t.ok(r.n === 1 && r.rows === 3 && r.pools === 0 && r.s2 < r.s1 && r.s2 > r.s0, 'one world, the newest: ' + JSON.stringify(r));
    const gone = await t.ev(() => { const s = greybox.kit.exportGame().things.find((x) => x.type === 'world'); greybox.kit.unplace(greybox.kit.config.things.find((x) => x.type === 'world')); return greybox.kit.exportGame().things.length; });
    t.ok(gone === 0, 'removing it takes it out of the game file');
  } },
  { name: 'a picture is read by colour into tiles', run: async (t) => {
    const r = await t.ev(async () => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
      g.fillStyle = '#7fae5a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#3a7bd5'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#808890'; g.fillRect(32, 32, 32, 32);
      const W = await greybox.kit.gridFromImage(c, { maxCells: 8 });
      const kind = (r, col) => W.legend[W.grid[r][col]];
      const i = await greybox.kit.worldFromImage(c, { maxCells: 8 });
      return { tl: kind(0, 0), tr: kind(0, 7), br: kind(7, 7), i };
    });
    t.ok(r.tl === 'water' && r.tr === 'grass' && r.br === 'wall' && r.i.cols === 8, 'read: ' + JSON.stringify(r));
  } },
  { name: 'boot an import: a new game in a window over this one, which holds still; Close comes back', run: async (t) => {
    await t.ev((W) => greybox.kit.bootImport(W), W);
    const fr = await (async () => { for (let i = 0; i < 100; i++) { const f = t.page.frames().find((q) => q.url().includes('boot=import')); if (f) { try { if (await f.evaluate(() => window.greybox && greybox.kit.importedWorld && !!greybox.kit.importedWorld())) return f; } catch (e) { /* loading */ } } await t.page.waitForTimeout(200); } return null; })();
    t.ok(!!fr, 'the booted copy built the world');
    if (fr) {
      const r = await fr.evaluate(() => ({ cols: greybox.kit.importedWorld().cols, things: greybox.kit.exportGame().things.length, booted: greybox.booted }));
      t.ok(r.cols === 10 && r.things === 1 && r.booted === 'import', 'a blank game with only the world: ' + JSON.stringify(r));
    }
    t.ok(await t.ev(() => greybox.gb.hold('probe', false)), 'this game is held underneath');
    await t.page.click('#bImportClose');
    const r = await t.ev(() => ({ held: greybox.gb.hold('probe', false), frame: !!document.querySelector('iframe') }));
    t.ok(!r.held && !r.frame, 'closed and running again: ' + JSON.stringify(r));
  } }
] };
