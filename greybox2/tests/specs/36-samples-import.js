// The sample models (examples/test-person.glb, test-crate.glb) and the import tool on the two test games.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const KIT = path.resolve(__dirname, '..', '..');
module.exports = { query: '?', tests: [
  { name: 'the sample person goes on her with the Mixamo map; the sample crate replaces a crate', run: async (t) => {
    const r = await t.ev(async () => {
      const R = await greybox.kit.attachModel('hero', 'examples/test-person.glb', { boneMap: 'mixamo' });
      const crate = greybox.kit.props().find((p) => p.kind === 'crate');
      const m = await greybox.kit.swapPiece(crate, 'examples/test-crate.glb');
      greybox.test.step(5);
      return { bones: R.pairs.length, missing: R.missing.length, onCrate: m.parent === crate.mesh, visible: R.model.visible };
    });
    t.ok(r.bones >= 18 && r.visible, 'person bound: ' + JSON.stringify(r));
    t.ok(r.onCrate, 'crate model rides on the crate');
    await t.hold('KeyW', 1);
    t.ok(await t.ev(() => greybox.kit.models()[0].visible), 'still on her while she runs');
  } },
  { name: 'import_game.js: a drawn top-down game by its colours, and a game that hands over its exact tiles', run: async (t) => {
    const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'gb2-import-'));
    const run = (fixture, name, extra) => execFileSync('node', [path.join(KIT, 'import_game.js'), path.join(KIT, 'tests', 'fixtures', fixture), '--name', name, '--dest', dest, '--wait', '300'].concat(extra || []), { encoding: 'utf8' });
    const out1 = run('topdown-game.html', 'pixels', ['--cells', '40']), out2 = run('exact-game.html', 'exact');
    t.ok(/water/.test(out1) && /grass/.test(out1) && /wall/.test(out1), 'pixels read: ' + out1.trim().split('\n').slice(-2, -1)[0]);
    t.ok(/window\.greyboxWorld\(\)/.test(out2), 'exact world used: ' + out2.split('\n').find((l) => /Imported/.test(l)));
    for (const g of ['pixels', 'exact']) t.ok(['index.html', 'greybox.js', 'game.greybox.js'].every((f) => fs.existsSync(path.join(dest, g, f))), g + ': files written');
    const gf = fs.readFileSync(path.join(dest, 'exact', 'game.greybox.js'), 'utf8');
    t.ok(/"type": "world"/.test(gf) && /"cell": 2/.test(gf), 'the world is a thing in the new game file');
    await t.page.goto('file://' + path.join(dest, 'exact', 'index.html'));
    await t.page.waitForFunction(() => window.greybox && greybox.kit.importedWorld && greybox.kit.importedWorld(), null, { timeout: 20000 });
    const w = await t.page.evaluate(() => ({ info: greybox.kit.importedWorld(), pos: greybox.kit.hero.state.pos.toArray() }));
    t.ok(w.info.cols === 10 && w.info.rows === 6, 'the new game built the 10 x 6 world: ' + JSON.stringify(w.info));
    t.ok(Math.abs(w.pos[0] - 1) < 0.1 && Math.abs(w.pos[2] - 3) < 0.1, 'she starts on its spawn tile: ' + w.pos.map((v) => v.toFixed(1)));
    fs.rmSync(dest, { recursive: true, force: true });
  } },
  { name: 'the rig sheets page draws every skeleton with its joint list', run: async (t) => {
    await t.page.goto('file://' + path.join(KIT, 'sheet.html'));
    await t.page.waitForFunction(() => document.querySelectorAll('section.creature .group').length > 20, null, { timeout: 20000 });
    const r = await t.page.evaluate(() => [...document.querySelectorAll('section.creature')].map((s) => s.id + ':' + s.querySelectorAll('.joint').length));
    t.ok(r.length === 7 && r[0].startsWith('human') && r.every((x) => +x.split(':')[1] > 10), 'sheets: ' + r.join(', '));
  } }
] };
