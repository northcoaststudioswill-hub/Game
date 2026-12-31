/* FIGHT: what they say while it is going on. The words are the writer's: content/barks/fight, each line at most once a night. A man says what he can and
   cannot see, so the dark can be heard working. With no such file they fight in silence, which is also allowed. */
const ALSO = { counter: 'dez lands a blow', bottle: 'dez lands a blow', unseen: 'dez lands a blow', 'hit his friend': 'loses sight of him' }, KEEP = 'heavy_b_005';
export function makeBarks(game, F) {
  const used = new Set(); let gap = 0, dez = 0;
  return {
    /* f: a man of the fight, or a figure */
    say(on, f) {
      const L = game.content.barks && game.content.barks.fight; if (!L || gap > 0) return; const fig = f && f.figure ? f.figure : f, id = !fig ? '' : f.id === undefined ? 'dez' : fig === game.player.figure ? 'dez' : f.id, want = ALSO[on] || on; if (id === 'dez' && dez > 0) return;
      for (const l of L.lines) { if (l.on !== want || used.has(l) || l.who !== id || !game.rules.test(l.when)) continue; if ((l.voice === KEEP) !== (on === 'hit his friend')) continue; used.add(l); gap = 1.7; if (id === 'dez') dez = 6; game.bus.emit('fight.bark', l, fig); return; }
    },
    fixed(dt) { gap -= dt; dez -= dt; }, reset() { used.clear(); gap = dez = 0; }
  };
}
