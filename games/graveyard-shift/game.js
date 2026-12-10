/* Graveyard Shift: this game's own code. Almost everything is data in game.greybox.js (built by make_game.py);
   this file only does what the data cannot say. */
(function () {
  const kit = window.greybox.kit, gb = window.greybox.gb;
  // The hero is made before the looks kit listens, so her skin is not drawn at the start. Put it on.
  function dress() { try { if (kit.look && kit.applyLook && kit.look() && !(kit.skinStats && kit.skinStats())) kit.applyLook(null, kit.look()); } catch (e) {} }
  dress(); gb.on('load', dress);
  // Granny's opening, once New game is pressed (not behind the title card).
  gb.on('newGame', () => setTimeout(() => { try { kit.playScene('intro'); } catch (e) {} }, 250));
  try { kit.skinView('skin'); } catch (e) {}   // no joint balls over her face
  // Going over the Watch wall in a shape is the point of the job: say so the first time a scout sees it.
  let warned = false;
  gb.on('transform', () => { if (!warned && kit.crewMembers && kit.crewMembers().length) { warned = true; kit.toast('The Watch chase anything they see change shape.'); } });
  // An eagle cannot land on a pinhead. Swooping within a few metres of a lantern snatches it.
  const SNATCH = 5;
  gb.phase('react', () => {
    if (!kit.form || kit.form() !== 'eagle') return;
    const c = kit.hero, b = (c.creature && c.creature.pos) || c.state.pos;
    for (const r of kit.placed()) {
      const p = r.handle; if (!p || r.spec.type !== 'pickup' || r.spec.what !== 'lantern' || p.taken) continue;
      if (Math.hypot(b.x - p.x, b.y - p.y, b.z - p.z) < SNATCH) { p.x = b.x; p.y = b.y; p.z = b.z; }
    }
  });
  // Each lantern brought home is hung on the next post round the festival square, lit, and shown.
  const SQ = (kit.config.festival && kit.config.festival.square) || [0, 0];
  let hung = 0;
  function hang(i, show) {
    const post = kit.placed().find((r) => r.spec.id === 'post' + i); if (!post) return;
    const [x, , z] = post.spec.at, y = gb.level.base ? gb.level.base(x, z) : 0;
    gb.place({ type: 'decor', kind: 'lantern', at: [x, y + 2.6, z], use: false });
    gb.place({ type: 'glow', at: [x, y + 2.9, z], color: '#ffcf6a', radius: 9 });
    if (kit.emit) kit.emit('spark', x, y + 2.9, z, 24);
    if (show && kit.playScene) {
      const cfg = kit.config; cfg.scenes = cfg.scenes || {};
      cfg.scenes['lantern' + i] = { shots: [{ cam: [SQ[0] + 9, y + 6, SQ[1] + 9], look: [x, y + 2.4, z], time: 3,
        lines: [{ who: 'Granny Oak', text: ['One lantern home. Four to go.', 'Two lit. The square is starting to look like a festival.', 'Three. The Watch has noticed. Good.', 'Four. One more and we celebrate.', 'All five. Lantern Hollow is lit.'][i] }] }] };
      try { kit.playScene('lantern' + i); } catch (e) {}
    }
  }
  gb.on('goods', (c, name, count) => {
    if (name !== 'lantern' || c !== kit.hero) return;
    while (hung < Math.min(count, 5)) hang(hung++, true);
  });
  gb.on('load', () => { const n = (kit.goods() || {}).lantern || 0; while (hung < Math.min(n, 5)) hang(hung++, false); });
})();
