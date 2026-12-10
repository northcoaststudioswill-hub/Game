// Villagers: walkers who talk, stop for her, tell her what is nearby and give errands.
const base = (things, extra) => Object.assign({ missions: [], triggers: [], things }, extra || {});
const route = [[-6, 6], [6, 6], [6, 12], [-6, 12]];
module.exports = { query: '?', tests: [
  { name: 'talking walkers get trades, stop for her and point to what is near', config: base([{ type: 'walkers', route, count: 3, opts: { talk: true } }, { type: 'walkers', route: [[-6, -10], [6, -10]], count: 2 }, { type: 'decor', kind: 'well', at: [14, 9] }]), run: async (t) => {
    await t.step(0.5);
    const r = await t.ev(async () => {
      const k = greybox.kit, W = greybox.gb.walkers.PEDS, vs = k.villagers(), p = W.find((q) => q.villager);
      k.teleport(p.pos.x + 1.2, p.pos.y, p.pos.z); greybox.test.seconds(0.3);
      const stopped = p.state === 'watch', prompt = greybox.gb.interact.LIST.some((q) => /^villager:/.test(q.name));
      k.villagerTalk(0); const talking = k.talking(); k.talkNext(); k.talkChoose(0);
      const hint = document.querySelector('#talk .tx').textContent + '|' + (greybox.gb.dialogue ? '' : '') + JSON.stringify(greybox.gb.game.dialogues['villager-0'].nodes.hint.text);
      k.endTalk();
      return { n: vs.length, roles: vs.map((v) => v.role), stopped, prompt, talking: !!talking, hint };
    });
    t.ok(r.n === 3 && new Set(r.roles).size === 3, 'three talkers, three trades: ' + JSON.stringify(r));
    t.ok(r.stopped && r.prompt && r.talking, 'stops and talks: ' + JSON.stringify(r));
    t.ok(/well/i.test(r.hint) && /east/.test(r.hint), 'points to the well: ' + r.hint);
  } },
  { name: 'errands: bring goods or carry a letter, then get paid', config: base([{ type: 'walkers', route, count: 4, opts: { talk: true } }, { type: 'decor', kind: 'vegpatch', at: [0, -6] }]), run: async (t) => {
    await t.step(0.5);
    const r = await t.ev(() => {
      const k = greybox.kit, out = [], D = greybox.gb.game.dialogues;
      const say = (id, re) => { const node = D[id].nodes[k.talking().node]; k.talkChoose(node.choices.findIndex((c) => re.test(c.text))); };
      for (let i = 0; i < 4; i++) {
        const before = k.money(); k.villagerTalk(i); k.talkNext();
        say('villager-' + i, /hand/); say('villager-' + i, /Happy/); k.endTalk();
        const e = k.villagers()[i].errand;
        if (e.kind === 'bring') { k.giveGood(e.good, e.n); k.villagerTalk(i); say('villager-' + i, /Here (are|is)/); k.endTalk(); }
        else { k.villagerTalk(e.to); say('villager-' + e.to, /letter for you/); k.endTalk(); }
        out.push({ kind: e.kind, state: k.villagers()[i].errand.state, paid: k.money() - before, quest: (k.quests().find((q) => q.id === e.qid) || {}).state, left: e.kind === 'bring' ? (k.goods()[e.good] || 0) : 0 });
      }
      return out;
    });
    t.ok(r.every((e) => e.state === 'done' && e.paid > 0 && e.quest === 'done' && e.left === 0), JSON.stringify(r));
    t.ok(r.some((e) => e.kind === 'bring') && r.some((e) => e.kind === 'letter'), 'both kinds: ' + JSON.stringify(r));
  } },
  { name: 'village areas make talking villagers', config: base([]), run: async (t) => {
    const r = await t.ev(() => greybox.kit.areaSpecs({ style: 'village', seed: 4 }).filter((q) => q.type === 'walkers').map((q) => !!(q.opts && q.opts.talk)));
    t.ok(r.length >= 1 && r.every(Boolean), JSON.stringify(r));
  } }
] };
module.exports.tests.push({ name: 'errands are kept in the save and come back on load', config: { missions: [], triggers: [], things: [{ type: 'walkers', route: [[-6, 6], [6, 6], [6, 12], [-6, 12]], count: 4, opts: { talk: true } }, { type: 'decor', kind: 'vegpatch', at: [0, -6] }] }, run: async (t) => {
  await t.step(0.5);
  const r = await t.ev(() => {
    const k = greybox.kit, D = greybox.gb.game.dialogues, st = () => k.villagers().map((v) => v.errand ? v.errand.state : '-').join(',');
    const say = (id, re) => { const node = D[id].nodes[k.talking().node]; k.talkChoose(node.choices.findIndex((c) => re.test(c.text))); };
    const take = (i) => { k.villagerTalk(i); k.talkNext(); say('villager-' + i, /hand/); say('villager-' + i, /Happy/); k.endTalk(); };
    take(0); const e0 = k.villagers()[0].errand; k.save('t1'); const saved = st();
    take(2); if (e0.kind === 'bring') { k.giveGood(e0.good, e0.n); k.villagerTalk(0); say('villager-0', /Here (are|is)/); k.endTalk(); } else { k.villagerTalk(e0.to); say('villager-' + e0.to, /letter for you/); k.endTalk(); }
    const changed = st(); k.load('t1'); const back = st();
    return { saved, changed, back, q: (k.quests().find((q) => q.id === e0.qid) || {}).state };
  });
  t.ok(r.back === r.saved && r.changed !== r.saved && r.q === 'active', JSON.stringify(r));
} });
