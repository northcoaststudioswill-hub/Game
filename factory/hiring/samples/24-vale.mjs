// "Broodmother": a territorial animal. Reads distance and healing at the moment it commits,
// then honours that commitment: telegraph -> active -> recover, never skipped, never cancelled.
const A = (name, telegraph, active, recover, phase = 1) => ({ name, telegraph, active, recover, phase });
const NEAR = [
  A('claw_sweep', 0.55, 0.25, 1.0),
  A('tail_slam', 0.8, 0.3, 1.3),
  A('bite_combo', 0.65, 0.5, 1.1),
  A('frenzy_flurry', 0.6, 0.8, 1.2, 2),
  A('spore_nova', 0.95, 0.4, 1.4, 2),
];
const FAR = [
  A('leap_slam', 0.7, 0.45, 1.2), // gap-closer
  A('charge_dash', 0.6, 0.6, 1.1), // gap-closer
  A('spine_shot', 0.55, 0.3, 1.0), // ranged
  A('blink_lunge', 0.55, 0.25, 1.0, 2), // gap-closer
  A('acid_beam', 0.9, 0.9, 1.4, 2), // ranged
];
const FAR_DIST = 8;
const PHASE2_RECOVER_SCALE = 0.65; // shortest result 0.65s, floor is 0.5s

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createBoss(seed) {
  const rand = rng(seed);
  let hp = 1000, phase = 1;
  let state = 'idle', t = 0, dur = 0.6 + rand() * 0.4;
  let cur = null, curPhase = 1, history = [];
  let punishedHeal = false; // was the previous attack a reply to healing?
  let used = new Set(); // names spent since the pool was last refilled

  const enter = (s, d) => { state = s; t = 0; dur = d; };

  function choose(world) {
    const pool = (world.dist > FAR_DIST ? FAR : NEAR).filter(a => a.phase <= phase);
    const [a, b] = history;
    const legal = pool.filter(m => !(m.name === a && m.name === b));
    // Healing is prey behaviour: answer with the quickest move, never twice in a row.
    if (world.playerHealing && !punishedHeal) {
      const quick = legal.reduce((x, y) => (y.telegraph < x.telegraph ? y : x));
      if (quick.name !== a) { punishedHeal = true; return quick; }
    }
    punishedHeal = false;
    let fresh = legal.filter(m => !used.has(m.name));
    if (!fresh.length) { pool.forEach(m => used.delete(m.name)); fresh = legal; }
    return fresh[Math.floor(rand() * fresh.length)];
  }

  return {
    get hp() { return hp; },
    set hp(v) { hp = v; if (hp <= 500) phase = 2; }, // latched: healing the boss does not undo it
    get phase() { return phase; },
    tick(dt, world = {}) {
      if (hp <= 0) { cur = null; enter('idle', 0.5); return { state, attack: null }; }
      t += dt > 0 ? dt : 0;
      // At most one transition per tick, so a lag spike can never swallow a telegraph.
      if (t + 1e-9 >= dur) {
        if (state === 'idle') {
          cur = choose(world);
          curPhase = phase;
          used.add(cur.name);
          history = [cur.name, history[0]];
          enter('telegraph', cur.telegraph);
        } else if (state === 'telegraph') enter('active', cur.active);
        else if (state === 'active') {
          // An attack begun in phase 1 keeps its phase 1 punish window.
          enter('recover', cur.recover * (curPhase === 2 ? PHASE2_RECOVER_SCALE : 1));
        } else {
          cur = null;
          enter('idle', (phase === 2 ? 0.2 : 0.4) + rand() * 0.4);
        }
      }
      return { state, attack: cur ? cur.name : null };
    },
  };
}
