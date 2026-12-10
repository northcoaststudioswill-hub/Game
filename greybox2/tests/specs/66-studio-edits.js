// Your own edits on a Studio game are a layer over what the words built: Change it builds again and puts them back.
module.exports = { query: '?', config: { modules: { studio: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'removed, moved and added pieces and a new hero look survive Change it; edits whose piece went are counted', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, ST = greybox.gb.studio;
      const id = k.studioCreate('a village with goblins and a shop')[0].id, g = ST.findGame(id);
      const now = JSON.parse(JSON.stringify(g.game));
      const tree = now.things.find((q) => q.type === 'tree'), foe = now.things.find((q) => q.type === 'enemy');
      now.things.splice(now.things.indexOf(tree), 1);
      foe.at = [foe.at[0] + 3, foe.at[1], foe.at[2] + 3];
      now.things.push({ type: 'box', at: [5, 0, 5], size: [1, 1, 1], color: '#ffb020' });
      now.hero = Object.assign({}, now.hero, { look: { skin: '#8d5524' } });
      g.edits = ST.diffEdits(g.game, now); ST.keepGame(g);
      const c1 = k.studioChange(id, 'make it harder'), n1 = ST.findGame(c1.id), th = n1.game.things;
      const played = ST.applyEdits(n1.game, n1.edits).game;
      const c2 = k.studioChange(c1.id, 'turn it into a dungeon'), n2 = ST.findGame(c2.id);
      const p2 = ST.applyEdits(n2.game, n2.edits).game;
      return {
        edits: [g.edits.removed.length, Object.keys(g.edits.changed).length, g.edits.added.length, !!g.edits.hero],
        did: c1.did, carried: !!n1.edits,
        treeGone: !played.things.some((q) => q.sid === tree.sid), foeMoved: (played.things.find((q) => q.sid === foe.sid) || {}).at, foeWas: foe.at,
        box: played.things.some((q) => q.type === 'box' && q.color === '#ffb020'), hero: played.hero && played.hero.look && played.hero.look.skin,
        lost: n2.lostEdits, box2: p2.things.some((q) => q.type === 'box' && q.color === '#ffb020'), note: document.getElementById('studio').innerHTML.includes('of your own edits')
      };
    });
    t.ok(r.edits[0] === 1 && r.edits[1] === 1 && r.edits[2] === 1 && r.edits[3], 'edits seen ' + JSON.stringify(r));
    t.ok(r.did.some((d) => /kept 4 of your edits/.test(d)) && r.carried, 'change it kept them ' + JSON.stringify(r));
    t.ok(r.treeGone && JSON.stringify(r.foeMoved) === JSON.stringify(r.foeWas) && r.box && r.hero === '#8d5524', 'in the new build ' + JSON.stringify(r));
    t.ok(r.lost >= 2 && r.box2, 'a new place: lost counted, added kept ' + JSON.stringify(r));
  } },
  { name: 'while a Studio game is played, editor changes are saved with it', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, ST = greybox.gb.studio, gb = greybox.gb;
      const id = k.studioCreate('a town')[0].id, g = ST.findGame(id);
      // stand in for Play: the game file is the built one
      gb.config.things.length = 0; for (const q of JSON.parse(JSON.stringify(g.game.things))) gb.config.things.push(q);
      ST.setPlayId(id);
      gb.place({ type: 'box', at: [2, 0, 2], size: [1, 2, 1] }, { record: true });
      const n = ST.saveEdits();
      return { n, edits: k.studioEdits(id), current: JSON.parse(localStorage.getItem('greybox2-studio-current')).things.length, base: g.game.things.length };
    });
    t.ok(r.n === 1 && r.edits.added.length === 1 && r.current === r.base + 1, JSON.stringify(r).slice(0, 300));
  } },
] };
