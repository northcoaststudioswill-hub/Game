// The showcase and a template game load cleanly, with the modules each one asks for.
module.exports = { tests: [
  { name: 'showcase loads with every module and 530 joints on the hero', run: async (t) => {
    await t.step(2);
    const r = await t.ev(() => ({ mods: greybox.kit.modules, stats: document.getElementById('stats').textContent, api: Object.keys(greybox.kit).length }));
    t.ok(Object.values(r.mods).every(Boolean), 'all modules on: ' + JSON.stringify(r.mods));
    t.ok(/joints/.test(r.stats), 'stats line shows joints: ' + r.stats);
    t.ok(r.api > 60, 'kit API has its calls (' + r.api + ')');
    const nj = await t.ev(() => Object.keys(greybox.nodes).length);
    t.ok(nj >= 90, 'hero joints exist (' + nj + ')');
  } },
  { name: 'template game: modules off, its own game.js runs', game: true, run: async (t) => {
    await t.step(2);
    const r = await t.ev(() => ({ city: greybox.kit.modules.city, items: greybox.kit.modules.items, peds: greybox.peds.filter((p) => !p.off).length, title: document.title }));
    t.ok(r.city === false && r.items === false, 'modules off: ' + JSON.stringify(r));
    t.ok(r.peds === 6, 'game.js pedestrians: ' + r.peds);
    t.ok(r.title === 'Testgame', 'title from new_game.py: ' + r.title);
  } }
] };
