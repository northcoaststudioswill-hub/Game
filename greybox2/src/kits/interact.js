/* INTERACT: anything in the world can offer an action to whoever is near it. The nearest one in front of a player's
   character shows a prompt ("E  Pick up crate") and the interact button (E, controller X, the USE button) does it.

     gb.interact.add({ name, pos: () => ({ x, y, z }), radius, prompt: (c) => 'Sit', use: (c) => ..., when: (c) => bool, priority })

   `when` decides if it is on offer to that character right now; `priority` breaks ties (higher wins, e.g. dropping
   what you carry beats picking up something else). Every character can interact: AI brains press 'interact' too. */
GB.module('interact', { needs: ['character', 'input', 'ui'] }, (gb) => {
  const LIST = [];
  function add(o) { const it = Object.assign({ radius: 1.4, priority: 0, facing: true }, o); LIST.push(it); return it; }
  function remove(it) { const i = LIST.indexOf(it); if (i >= 0) LIST.splice(i, 1); }
  // The best offer for a character: near, roughly in front, highest priority then nearest.
  function best(c) {
    const P = c.state;
    if (!P || c.off) return null;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    let pick = null, score = -Infinity;
    for (const it of LIST) {
      if (it.when && !it.when(c)) continue;
      const p = it.pos ? it.pos(c) : P.pos;
      if (!p) continue;
      const dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > it.radius || Math.abs((p.y || 0) - P.pos.y) > (it.height || 1.6)) continue;
      if (it.facing && d > 0.35 && (dx * fx + dz * fz) / d < -0.25) continue;   // not behind her
      const sc = it.priority * 100 - d;
      if (sc > score) { score = sc; pick = it; }
    }
    return pick;
  }
  gb.input.action('interact', { keys: ['KeyE'], pad: 2, hint: 'use / pick up / sit', touch: { label: 'USE', slot: 'extra' } });
  const offer = new Map();
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      const it = best(c);
      offer.set(c, it);
      if (it && c.intent.pressed('interact')) { it.use(c); gb.emit('interact', c, it); offer.set(c, best(c)); }
    }
    // Player one's prompt.
    const hero = gb.character.ALL.find((c) => c.player === 0), it = hero && offer.get(hero);
    const key = gb.input.bindingFor('interact');
    let text = '';
    if (it) { try { text = typeof it.prompt === 'function' ? it.prompt(hero) : it.prompt; } catch (err) { text = ''; } }
    gb.ui.prompt(text ? (key ? key + '  ' : '') + text : '');
    gb.input.showTouch('interact', !!it);
  });
  return { add, remove, best, offer: (c) => offer.get(c) || null, LIST,
    kit: { interactable: (o) => add(o), removeInteractable: (it) => remove(it) } };
});
