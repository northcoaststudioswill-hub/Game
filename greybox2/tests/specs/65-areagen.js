// The area generator: sliders shape paths, plots, buildings, trees and open areas; live preview; Keep.
module.exports = { query: '?', config: { things: [], missions: [], triggers: [] }, tests: [
  { name: 'same seed and sliders give the same area; sliders change it the way they say', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, count = (o, type) => k.areaSpecs(o).filter((s) => s.type === type).length;
      const a = JSON.stringify(k.areaSpecs({ seed: 5 })), b = JSON.stringify(k.areaSpecs({ seed: 5 })), c = JSON.stringify(k.areaSpecs({ seed: 6 }));
      const bld = (d) => count({ seed: 3, density: d }, 'building') + count({ seed: 3, density: d }, 'box');
      const pathArea = (w) => k.areaSpecs({ seed: 3, width: w }).filter((s) => s.type === 'floor' && s.layer === 1).reduce((n, s) => n + (s.area[2] - s.area[0]) * (s.area[3] - s.area[1]), 0);
      return { same: a === b, differs: a !== c, lowB: bld(0.1), highB: bld(1), noTrees: count({ seed: 3, trees: 0, open: 0 }, 'tree'), trees: count({ seed: 3, trees: 1, open: 0 }, 'tree'),
        thin: pathArea(2), wide: pathArea(9), opts: k.areaOptions().length, big: k.areaSpecs({ seed: 2, size: 160 }).find((s) => s.type === 'floor').area };
    });
    t.ok(r.same && r.differs, 'seeded ' + JSON.stringify(r));
    t.ok(r.highB > r.lowB * 2 && r.trees > r.noTrees + 10 && r.wide > r.thin * 2, 'sliders work ' + JSON.stringify(r));
    t.ok(r.opts === 11 && r.big[2] - r.big[0] >= 158, 'options and size ' + JSON.stringify(r));
  } },
  { name: 'the sheet previews live, moving a slider rebuilds, Cancel removes it, Keep records it', run: async (t) => {
    await t.ev(() => greybox.kit.areaOpen());
    await t.step(0.3);
    const a = await t.ev(() => ({ n: greybox.gb.placed().filter((r) => r.spec.gen === 'area:preview').length, frozen: greybox.gb.frozen, sliders: document.querySelectorAll('#areaSheet input[type=range]').length }));
    // drag the Buildings slider to full
    await t.ev(() => { const el = document.querySelector('#areaSheet input[data-k="density"]'); el.value = 1; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await t.ev(() => new Promise((r) => setTimeout(r, 300)));
    const b = await t.ev(() => ({ n: greybox.gb.placed().filter((r) => r.spec.gen === 'area:preview').length, label: document.querySelector('#areaSheet [data-v="density"]').textContent }));
    await t.ev(() => document.querySelector('#areaSheet [data-a="cancel"]').click());
    const c = await t.ev(() => ({ n: greybox.gb.placed().filter((r) => r.spec.gen).length, frozen: greybox.gb.frozen }));
    await t.ev(() => greybox.kit.areaOpen());
    await t.ev(() => document.querySelector('#areaSheet [data-a="keep"]').click());
    const d = await t.ev(() => { const kept = greybox.gb.placed().filter((r) => r.spec.gen && r.spec.gen.startsWith('area:') && r.spec.gen !== 'area:preview'); return { n: kept.length, open: !document.getElementById('areaSheet').hidden, frozen: greybox.gb.frozen }; });
    t.ok(a.n > 20 && a.frozen && a.sliders === 10, 'preview ' + JSON.stringify(a));
    t.ok(b.n > a.n && b.label === '100%', 'slider rebuilt ' + JSON.stringify(b));
    t.ok(c.n === 0 && !c.frozen, 'cancel clears ' + JSON.stringify(c));
    t.ok(d.n > 20 && !d.open && !d.frozen, 'keep records ' + JSON.stringify(d));
  } },
  { name: 'a game file can ask for an area, and the hero can walk on it', config: { generate: { kind: 'area', seed: 9, paths: 4, density: 0.8 }, things: [], missions: [], triggers: [] }, run: async (t) => {
    await t.step(1);
    const r = await t.ev(() => ({ n: greybox.gb.placed().filter((x) => x.spec.gen === 'area:9').length, room: greybox.gb.level.room, y: greybox.kit.hero.state.pos.y }));
    t.ok(r.n > 30 && r.room.x1 >= 40 && r.y > -1, JSON.stringify(r));
  } },
  { name: 'the prompter builds towns with it, words set the sliders, and Change it moves them', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, p = k.pitchPlan('a dense city with winding roads, skyscrapers and parks');
      const out = k.pitchBuild(p, 11), th = out.game.things, area = out.log.find((l) => l.tool === 'Area generator');
      const forest = k.pitchPlan('explore a forest with dirt paths');
      const ch = k.changePlan(p, 'more trees, fewer roads, wider roads');
      const big = k.changePlan(p, 'bigger roads');
      const quest = out.game.quests.find((q) => q.id === 'main'), coins = th.filter((s) => s.type === 'pickup' && s.what === 'coin').reduce((n, s) => n + (s.n || 1), 0);
      return { area: p.area, log: area && area.did, buildings: th.filter((s) => s.type === 'building').length, forest: forest.area, did: ch.did, after: ch.plan.area, bigSize: big.plan.size, bigWidth: big.plan.area.width, goal: quest && quest.goals[0], coins };
    });
    t.ok(r.area.density === 0.95 && r.area.wiggle === 0.9 && r.area.floors === 10 && r.area.open === 4 && r.area.pathMat === 'asphalt', 'words to sliders ' + JSON.stringify(r));
    t.ok(r.log && r.buildings > 5, 'built by the area generator ' + JSON.stringify(r));
    t.ok(r.forest.trees === 1 && r.forest.pathMat === 'dirt', 'forest ' + JSON.stringify(r.forest));
    t.ok(r.did.length === 3 && r.after.paths === 1 && r.after.width === 9 && r.after.trees > 0.15, 'change it ' + JSON.stringify(r));
    t.ok(r.bigSize === 'medium' && r.bigWidth === 9, 'bigger roads is not a bigger map ' + JSON.stringify(r));
    t.ok(r.goal && r.goal.collect === 'coin' && r.coins >= r.goal.n, 'the town quest can be finished ' + JSON.stringify(r));
  } },
] };
