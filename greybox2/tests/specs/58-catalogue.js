// The catalogue: every piece places without errors, sorted and labelled; dressing an area finds free spots.
module.exports = { query: '?', config: { modules: { health: true, dialogue: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'every placeable piece in the catalogue places, and the labels are plain', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, all = k.catalogue(), bad = [], notReady = [];
      let x = -36, z = -36;
      for (const e of all) {
        if (!e.ready) { notReady.push(e.id); continue; }
        if (!e.places) continue;
        try { const n0 = greybox.gb.placed().length; k.cataloguePlace(e.id, x, z); if (greybox.gb.placed().length <= n0) bad.push(e.id + ': nothing placed'); }
        catch (err) { bad.push(e.id + ': ' + err.message); }
        x += 12; if (x > 36) { x = -36; z += 12; }
        if (z > 36) { z = -36; }
      }
      greybox.test.step(30);
      const sorted = all.map((e) => k.catalogueCats().indexOf(e.cat)).every((v, i, a) => !i || a[i - 1] <= v);
      const games = all.filter((e) => e.game).map((e) => k.catalogueGame(e.id)).every((g) => g && typeof g === 'object');
      return { n: all.length, places: all.filter((e) => e.places).length, bad, notReady, sorted, games, cats: new Set(all.map((e) => e.cat)).size };
    });
    t.ok(r.n > 100 && r.cats >= 18, JSON.stringify({ n: r.n, cats: r.cats }));
    t.ok(!r.bad.length, 'placing: ' + r.bad.join(' ; '));
    t.ok(r.sorted && r.games, 'sorted, game parts');
    t.ok(r.notReady.length < 6, 'not ready here: ' + r.notReady.join(', '));
  } },
  { name: 'dressing an area puts matching pieces at free spots and keeps off what is there', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, wall = { type: 'box', at: [0, 0, 0], size: [10, 3, 10] };
      const out = k.catalogueDress({ area: [-15, -15, 15, 15], tags: ['town', 'park'], n: 10, seed: 3, avoid: [wall] });
      const again = k.catalogueDress({ area: [-15, -15, 15, 15], tags: ['town', 'park'], n: 10, seed: 3, avoid: [wall] });
      const inside = out.filter((s) => { const p = s.at || (s.area && [s.area[0], 0, s.area[1]]); if (!p) return false; const x = p[0], z = p.length === 2 ? p[1] : p[2]; return Math.abs(x) < 5 && Math.abs(z) < 5; });
      const ids = new Set(out.map((s) => s.from_catalogue));
      const tagged = [...ids].every((id) => { const e = k.catalogue().find((q) => q.id === id); return e.tags.includes('town') || e.tags.includes('park'); });
      return { n: out.length, inside: inside.length, same: JSON.stringify(out) === JSON.stringify(again), tagged, kinds: ids.size };
    });
    t.ok(r.n >= 8 && r.inside === 0 && r.same && r.tagged && r.kinds >= 3, JSON.stringify(r));
  } },
] };
