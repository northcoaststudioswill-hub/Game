// THE UNDERSTUDY: a stage-hand mech that learned the lead's choreography.
// Telegraph length is fixed per attack, so the dance is learnable. Only the order is seeded.
// range: 'near' (dist <= 8), 'far' (dist > 8: ranged or gap closer), 'any' (gap closer/ranged, usable up close)
const MOVES = {
  cane_sweep:     { phase: 1, range: 'near', tell: 0.55, active: 0.30, recover: 1.00 },
  tap_stomp:      { phase: 1, range: 'near', tell: 0.70, active: 0.35, recover: 1.20 },
  jazz_hands:     { phase: 1, range: 'near', tell: 0.90, active: 0.60, recover: 1.50 }, // the joke: huge, silly, lethal
  grand_jete:     { phase: 1, range: 'far',  tell: 0.65, active: 0.45, recover: 1.10, punish: true }, // gap closer
  hook_offstage:  { phase: 1, range: 'any',  tell: 0.50, active: 0.35, recover: 1.00, punish: true }, // vaudeville hook, pulls
  rose_volley:    { phase: 1, range: 'far',  tell: 0.60, active: 0.50, recover: 0.95 }, // ranged
  curtain_drop:   { phase: 2, range: 'any',  tell: 0.80, active: 0.40, recover: 0.90 }, // teleport slam
  spotlight_burn: { phase: 2, range: 'any',  tell: 0.65, active: 0.80, recover: 0.75 }, // tracking beam
};
const NAMES = Object.keys(MOVES);
const FAR = 8;
const PHASE2_TEMPO = 0.8; // recover multiplier, clamped below
const MIN_RECOVER = { 1: 0.85, 2: 0.6 };

function rng(seed) {
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createBoss(seed = 1) {
  const rand = rng(seed);
  let hp = 1000, phase = 1;
  let state = 'idle', attack = null, elapsed = 0, length = 0.8;
  let last = null, run = 0, uses = {}, usesPhase = 1, movePhase = 1;

  const enter = (s, len) => { state = s; length = len; elapsed = 0; };

  function choose(dist, healing) {
    if (usesPhase !== phase) { usesPhase = phase; uses = {}; }
    let pool = NAMES.filter(n => {
      const m = MOVES[n];
      return m.phase <= phase && (m.range === 'any' || m.range === (dist > FAR ? 'far' : 'near'))
        && !(n === last && run >= 2);
    });
    if (healing && rand() < 0.6) {
      const p = pool.filter(n => MOVES[n].punish);
      if (p.length) pool = p;
    }
    // Favour the least-used moves so new phase 2 steps appear quickly.
    const w = pool.map(n => 1 / (1 + (uses[n] || 0)) ** 2);
    let r = rand() * w.reduce((x, y) => x + y, 0), i = 0;
    while (i < pool.length - 1 && (r -= w[i]) > 0) i++;
    const pick = pool[i];
    run = pick === last ? run + 1 : 1;
    last = pick;
    uses[pick] = (uses[pick] || 0) + 1;
    return pick;
  }

  return {
    get hp() { return hp; },
    set hp(v) { hp = v; if (hp <= 500) phase = 2; }, // latched: healing never rewinds the show
    get phase() { return phase; },
    tick(dt, world) {
      const { dist = 0, playerHealing = false } = world || {};
      elapsed += dt > 0 ? dt : 0;
      // At most one transition per tick, so a lag spike can never skip a tell or a punish window.
      if (state === 'idle') {
        const wait = playerHealing ? length * 0.4 : length;
        if (hp > 0 && elapsed >= wait) {
          attack = choose(dist, playerHealing);
          movePhase = phase;
          enter('telegraph', MOVES[attack].tell);
        }
      } else if (elapsed >= length) {
        if (state === 'telegraph') enter('active', MOVES[attack].active);
        else if (state === 'active') {
          const base = MOVES[attack].recover * (movePhase === 2 ? PHASE2_TEMPO : 1);
          enter('recover', Math.max(MIN_RECOVER[movePhase], base));
          attack = null;
        } else enter('idle', (phase === 2 ? 0.15 : 0.35) + rand() * 0.35);
      }
      return { state, attack };
    },
  };
}
