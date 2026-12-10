/* Graveyard Shift: this game's own code. Almost everything is data in game.greybox.js (built by make_game.py);
   this file only does what the data cannot say. */
(function () {
  const kit = window.greybox.kit, gb = window.greybox.gb;
  // The hero is made before the looks kit listens, so her skin is not drawn at the start. Put it on.
  function dress() { try { if (kit.look && kit.applyLook && kit.look() && !(kit.skinStats && kit.skinStats())) kit.applyLook(null, kit.look()); } catch (e) {} }
  dress(); gb.on('load', dress);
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
})();
