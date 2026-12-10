// Importing other games' worlds: from a grid, from a picture, and with the import tool.
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const KIT = path.resolve(__dirname, '..', '..');
module.exports = { tests: [
  { name: 'a tile grid becomes walls, water, trees and ground, with her at the spawn', game: true, run: async (t) => {
    const r = await t.ev(() => { const s0 = greybox.solids.length; const w = greybox.kit.worldFromGrid({ grid: ['##########', '#........#', '#..~~~...#', '#..~~~.T.#', '#........#', '##########'], legend: { '#': 'wall', '.': 'grass', '~': 'water', T: 'tree' }, cell: 2, spawn: [1, 1] });
      return { w, added: greybox.solids.length - s0, pos: greybox.player.pos.toArray() }; });
    t.ok(r.w.cols === 10 && r.w.rows === 6 && r.w.pools === 1, 'built 10 x 6 with a pool: ' + JSON.stringify(r.w));
    t.ok(r.added > 10, r.added + ' solids added');
    t.ok(Math.abs(r.pos[0] - (-10 + 3)) < 0.01 && Math.abs(r.pos[2] - (-6 + 3)) < 0.01, 'standing at the spawn tile: ' + r.pos.map((v) => v.toFixed(1)));
    await t.step(0.5);
    const wall = await t.ev(() => { greybox.kit.teleport(-6, 0, -3); return greybox.solids.some((s) => s.y1 >= 2.9 && -9 >= s.x0 - 0.1 && -9 <= s.x1 + 0.1); });
    t.ok(wall, 'the walls stand 3 m tall');
  } },
  { name: 'a picture is read by colour; a second import replaces the first', game: true, run: async (t) => {
    const r = await t.ev(async () => {
      const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d');
      g.fillStyle = '#5fa83a'; g.fillRect(0, 0, 320, 240); g.fillStyle = '#2f6fd0'; g.fillRect(200, 30, 90, 70); g.fillStyle = '#c8a070'; g.fillRect(0, 150, 320, 26);
      g.fillStyle = '#808080'; g.fillRect(30, 30, 120, 12); g.fillStyle = '#1f5a1a'; g.fillRect(60, 200, 22, 22);
      const w = await greybox.kit.worldFromImage(c, { maxCells: 40 }); const n1 = greybox.imported.solids.length;
      await greybox.kit.worldFromImage(c, { maxCells: 40 }); const n2 = greybox.imported.solids.length;
      return { stats: w.stats, n1, n2, total: greybox.solids.length };
    });
    for (const k of ['grass', 'water', 'path', 'wall', 'tree']) t.ok(r.stats[k] > 0, k + ' found: ' + JSON.stringify(r.stats));
    t.ok(r.n1 === r.n2, 'the second import replaced the first (' + r.n1 + ' / ' + r.n2 + ')');
  } },
  { name: 'the import tool turns an HTML game into a greybox game', run: async (t) => {
    const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'gb-import-'));
    const out1 = execFileSync('node', [path.join(KIT, 'import_game.js'), path.join(KIT, 'tests', 'fixtures', 'topdown-game.html'), '--name', 'pixels', '--dest', dest, '--cells', '40', '--wait', '300'], { encoding: 'utf8' });
    const out2 = execFileSync('node', [path.join(KIT, 'import_game.js'), path.join(KIT, 'tests', 'fixtures', 'exact-game.html'), '--name', 'exact', '--dest', dest, '--wait', '300'], { encoding: 'utf8' });
    t.ok(/water/.test(out1) && /grass/.test(out1) && /wall/.test(out1), 'pixels read: ' + out1.split('\n').slice(-3, -2)[0]);
    t.ok(/window\.greyboxWorld\(\)/.test(out2), 'exact world used: ' + out2.split('\n').find((l) => /Imported/.test(l)));
    for (const g of ['pixels', 'exact']) t.ok(['index.html', 'world.js', 'game.js', 'greybox.js'].every((f) => fs.existsSync(path.join(dest, g, f))), g + ': files written');
    const html = fs.readFileSync(path.join(dest, 'exact', 'index.html'), 'utf8');
    t.ok(html.indexOf('world.js') < html.indexOf('game.js'), 'world.js loads before game.js');
    // and the made game opens and builds its world
    await t.page.goto('file://' + path.join(dest, 'exact', 'index.html'));
    await t.page.waitForFunction(() => window.greybox && window.greybox.imported && window.greybox.imported.last, null, { timeout: 20000 });
    t.ok(await t.page.evaluate(() => greybox.imported.last.cols === 10), 'the new game built the 10-wide world');
    fs.rmSync(dest, { recursive: true, force: true });
  } },
  { name: 'booting an import opens it as its own new game; the running one waits untouched', run: async (t) => {
    const before = await t.ev(() => ({ solids: greybox.solids.length, pos: greybox.player.pos.toArray() }));
    await t.ev(() => greybox.test.hold(false));   // let real time run, as in play
    await t.ev(() => greybox.kit.bootImport({ grid: ['##########', '#........#', '#..~~~...#', '#..~~~.T.#', '#........#', '##########'], legend: { '#': 'wall', '.': 'grass', '~': 'water', T: 'tree' }, cell: 2 }));
    let child = null;
    for (let i = 0; i < 60 && !child; i++) { await t.page.waitForTimeout(250); child = t.page.frames().find((f) => /boot=import/.test(f.url())); }
    t.ok(!!child, 'a new instance booted');
    await child.waitForFunction(() => window.greybox && window.greybox.imported && window.greybox.imported.last, null, { timeout: 20000 });
    const c = await child.evaluate(() => ({ cols: greybox.imported.last.cols, booted: greybox.booted, city: greybox.kit.modules.city, yard: greybox.kit.modules.yard }));
    t.ok(c.cols === 10 && c.booted && !c.city && !c.yard, 'it built the world on a clean engine: ' + JSON.stringify(c));
    const during = await t.ev(() => ({ solids: greybox.solids.length, booted: greybox.kit.booted }));
    t.ok(during.solids === before.solids && during.booted, 'the running game is untouched and paused');
    await t.ev(() => greybox.kit.closeImport());
    t.ok(await t.ev(() => !greybox.kit.booted && !document.querySelector('iframe')), 'closed, back to the game');
    await t.ev(() => greybox.test.hold(true));
  } }
] };
