/* INTERACT: anything in the world can offer an action to whoever is near it. The nearest one in front of a player's
   character shows a prompt ("E  Pick up crate") and the interact button (E, controller X, the USE button) does it.

     gb.interact.add({ name, pos: () => ({ x, y, z }), radius, prompt: (c) => 'Sit', use: (c) => ..., when: (c) => bool, priority })

   `when` decides if it is on offer to that character right now; `priority` breaks ties (higher wins, e.g. dropping
   what you carry beats picking up something else). Every character can interact: AI brains press 'interact' too. */
GB.module('interact', { needs: ['character', 'input', 'ui', 'motion'] }, (gb) => {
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
      if (c.creature && !it.creatures) continue;   // most things are for hands: a creature only uses what says it can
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
  // Look and reach: what is on offer draws the eye, and the nearer hand reaches for it when it is close and she is
  // standing (a full reach for a moment when she uses it). An interactable says where to reach with reachAt(c), or
  // reaches for its pos unless that is the character's own place (sitting down, putting something down).
  const reachPoint = (c, it) => {
    if (!it || it.reach === false) return null;
    const p = it.reachAt ? it.reachAt(c) : it.pos ? it.pos(c) : null;
    if (!p || p === c.state.pos) return null;
    return new T.Vector3(p.x, (p.y || 0) + (it.reachY === undefined ? 0.45 : it.reachY), p.z);
  };
  gb.motion.lookAt((c, consider) => { const r = reachPoint(c, offer.get(c)); if (r) consider(r.x, r.y, r.z, 4); });
  gb.on('interact', (c) => { c.reachPulse = 0.35; });
  const sh = new T.Vector3();
  gb.motion.afterPose((c, dt) => {
    const P = c.state, it = offer.get(c), r = reachPoint(c, it);
    let want = 0, S = 'R';
    if (r && P.grounded && !P.carry && !c.attached && !P.act && Math.hypot(P.vel.x, P.vel.z) < 1.5) {
      const dl = c.nodes.shoulderL.getWorldPosition(sh).distanceTo(r), dr = c.nodes.shoulderR.getWorldPosition(sh).distanceTo(r);
      S = dl < dr ? 'L' : 'R';
      const d = Math.min(dl, dr), arm = 0.62 * c.K;
      want = clamp(2.1 - d / arm, 0, 0.75);   // within a step: the arm stretches towards it
    }
    if (c.reachPulse > 0) { c.reachPulse -= dt; want = r ? 1 : want; }
    c.reachW = damp(c.reachW || 0, want, 8, dt);
    if (c.reachW > 0.02 && r) { c.reachSide = S; gb.motion.reachHand(c, S, r, c.reachW); }
  });
  return { add, remove, best, offer: (c) => offer.get(c) || null, LIST,
    kit: { interactable: (o) => add(o), removeInteractable: (it) => remove(it) } };
});
