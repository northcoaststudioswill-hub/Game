/* ABILITIES: what a player can do, locked and unlocked as the game goes (from greybox v22's kit.unlock / kit.lock):
   rewards, story beats, a training level that teaches one thing at a time.
     kit.unlock('shift', 'wings') · kit.lock('power', 'vine') · kit.abilities() -> ['shift:legs', 'form:shiba', ...]
   Kinds and names: shift (legs, wings, grip, tail), form (shiba, spider, rat, snake, eagle, ocelot) and power (snare,
   launch, wall, vine, form: a beast form's own command). The game file says what players start with; anything it
   leaves out starts locked, and a kind it does not mention is all unlocked:
     "abilities": { "shifts": ["legs"], "forms": ["shiba", "eagle"], "powers": ["snare"] }
   A locked shift, form or power says "not unlocked yet" when tried. kit.unlock(kind, name, c) and kit.lock(...) take a
   character (default: every player). */
GB.module('abilities', { needs: ['character', 'ui'] }, (gb) => {
  const ALL = { shift: ['legs', 'wings', 'grip', 'tail'], form: ['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'], power: ['snare', 'launch', 'wall', 'vine', 'form'] };
  const PLURAL = { shift: 'shifts', form: 'forms', power: 'powers' };
  const start = gb.config.abilities || null;
  const players = () => gb.character.ALL.filter((c) => c.player >= 0 && !c.ghost);
  function setUp(c) {   // what this player starts with, from the game file
    if (c.locked || c.ghost) return;
    c.locked = new Set();
    if (!start) return;
    for (const [kind, names] of Object.entries(ALL)) {
      const have = start[PLURAL[kind]];
      if (Array.isArray(have)) for (const n of names) if (!have.includes(n)) c.locked.add(kind + ':' + n);
    }
  }
  const check = (kind, name) => { if (!ALL[kind]) throw new Error('kit.unlock: kind is shift, form or power'); if (!ALL[kind].includes(name)) throw new Error('kit.unlock: no ' + kind + ' called ' + name + ' (' + ALL[kind].join(', ') + ')'); };
  function unlock(kind, name, c) {
    check(kind, name);
    for (const q of c ? [c] : players()) { setUp(q); q.locked.delete(kind + ':' + name); }
    gb.emit('unlock', kind, name);
  }
  function lock(kind, name, c) {
    check(kind, name);
    for (const q of c ? [c] : players()) {
      setUp(q); q.locked.add(kind + ':' + name);
      if (kind === 'shift' && q.shift && q.shift.on && q.shift.on[name] && gb.kit.shift) gb.kit.shift(name, false, q);
    }
    gb.emit('lock', kind, name);
  }
  function abilities(c) {
    c = c || players()[0]; if (!c) return [];
    setUp(c);
    const out = [];
    for (const [kind, names] of Object.entries(ALL)) for (const n of names) if (!c.locked.has(kind + ':' + n)) out.push(kind + ':' + n);
    return out;
  }
  gb.on('placed', () => { for (const c of players()) setUp(c); });
  gb.on('character', (c) => { if (c.player >= 0) setUp(c); });
  gb.phase('input', () => { for (const c of players()) if (!c.locked) setUp(c); });   // players who join later
  return { kit: { unlock: (kind, name, c) => unlock(kind, name, c), lock: (kind, name, c) => lock(kind, name, c), abilities: (c) => abilities(c) } };
});
