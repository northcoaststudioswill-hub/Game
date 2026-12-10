/* BARKS: short things she (and foes) say about what just happened, as a bubble over the head: hurt, low health, back on
   her feet, a big fall, a combo, the last foe down, a level up, a new place, a long wait, foes spotting her or losing
   her. Only one line at a time, a gap between lines, a chance per moment, and no line repeats until its pool runs out.
   Game file: "barks": { "hurt": ["Ow!", ...], "low": [...], "foeSpots": [...], "gap": 4, "chance": 0.6 } (any pool
   replaces the default one; [] silences it) or "barks": false. Pools: hurt, low, healed, fall, combo, lastFoe, levelUp,
   place, idle, kill, foeSpots, foeLost, foeHurt. Kit: bark(pool, c), barkPools(), barkSaid(). Event: bark (c, line, pool). */
GB.module('barks', { needs: ['character', 'hero'], uses: ['health'] }, (gb) => {
  if (gb.config.barks === false) return { kit: {} };
  const cfg = gb.config.barks || {};
  const POOLS = {
    hurt: ['Ow!', 'Hey!', 'Ugh!', 'That stung.', 'Watch it!', 'Oof.'],
    low: ['I need a breather.', 'Not looking good...', 'Patch up, patch up.', 'One more hit and I am done.'],
    healed: ['Much better.', 'Back in it.', 'That hit the spot.'],
    fall: ['My knees!', 'Should have rolled.', 'Long way down.'],
    combo: ['Again!', 'Keep it going!', 'Nice and clean.', 'Still got it.'],
    lastFoe: ['That is the last of them.', 'Quiet again.', 'Done here.', 'Who is next?'],
    levelUp: ['Stronger now.', 'I can feel that.', 'Getting the hang of this.'],
    place: ['Never been here.', 'Huh. Look at this place.', 'New ground.'],
    idle: ['Right. Where to?', 'Hmm.', 'Let us keep moving.', 'So quiet.'],
    kill: ['Down you go.', 'Stay down.', 'Next.'],
    foeSpots: ['There!', 'Over here!', 'Intruder!', 'Got you!', 'You there!'],
    foeLost: ['Where did they go?', 'Must have been nothing.', 'Lost them.', 'Keep looking.'],
    foeHurt: ['Argh!', 'Hey!', 'Gah!']
  };
  for (const k in cfg) if (Array.isArray(cfg[k])) POOLS[k] = cfg[k].slice();
  const GAP = cfg.gap || 4, CHANCE = cfg.chance == null ? 0.6 : cfg.chance;
  const LEFT = {}, SAID = [];
  let quiet = 0, speaking = 0, idleT = 0;
  function line(pool) {   // the next line from a shuffled pool; refilled only when it runs out
    const P = POOLS[pool]; if (!P || !P.length) return null;
    if (!LEFT[pool] || !LEFT[pool].length) { const a = P.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      if (SAID.length && a.length > 1 && a[a.length - 1] === SAID[SAID.length - 1].line) a.unshift(a.pop()); LEFT[pool] = a; }
    return LEFT[pool].pop();
  }
  function bark(pool, c, force) {
    c = c || gb.hero.hero; if (!c || c.off) return null;
    if (!force && (quiet > 0 || speaking > 0 || Math.random() > CHANCE)) return null;
    const L = line(pool); if (!L) return null;
    gb.character.say(c, L, 1.2 + L.length * 0.045);
    speaking = 1.2 + L.length * 0.045; quiet = GAP;
    SAID.push({ pool, line: L }); if (SAID.length > 30) SAID.shift();
    gb.emit('bark', c, L, pool); return L;
  }
  const isHer = (c) => c && c.player === 0;
  gb.on('hurt', (c, n, from) => {
    if (isHer(c)) { const h = c.hp; if (h && h.hp > 0 && h.hp < h.max * 0.3 && !c.saidLow) { c.saidLow = true; bark('low', c, quiet <= 0 && speaking <= 0); } else bark('hurt', c); }
    else if (c.enemy && Math.random() < 0.3) bark('foeHurt', c);
  });
  gb.on('healed', (c) => { if (isHer(c) && c.saidLow && c.hp && c.hp.hp > c.hp.max * 0.6) { c.saidLow = false; bark('healed', c); } });
  gb.on('landed', (c, impact) => { if (isHer(c) && impact > 11) bark('fall', c); });
  gb.on('combo', () => bark('combo'));
  gb.on('lastFoe', () => { quiet = 0; bark('lastFoe', null, speaking <= 0); });
  gb.on('levelUp', () => bark('levelUp', null, true));
  gb.on('placeFound', () => bark('place'));
  gb.on('died', (c, from) => { if (c.enemy && from && isHer(from) && Math.random() < 0.3) bark('kill'); });
  gb.on('enemyAlert', (c) => bark('foeSpots', c, quiet <= 0 && speaking <= 0));
  gb.on('enemyLost', (c) => bark('foeLost', c));
  gb.phase('react', (dt) => {
    quiet -= dt; speaking -= dt;
    const h = gb.hero.hero; if (!h || !h.state) return;
    const still = Math.hypot(h.state.vel.x, h.state.vel.z) < 0.3; idleT = still ? idleT + dt : 0;
    if (idleT > 25) { idleT = -20; bark('idle', h); }
  });
  return { POOLS, bark, kit: { bark: (pool, c) => bark(pool, c, true), barkPools: () => Object.keys(POOLS), barkSaid: () => SAID.map((s) => s.line) } };
});
