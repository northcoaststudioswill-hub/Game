// Boss AI: a four-state machine over a data table. Timing lives in the table,
// decisions live in choose(), and boss.why always says what it last decided.
//
// range: 'near' (dist <= 8) or 'far' (ranged / gap-closing, dist > 8)
// p: phase that unlocks it. tele/act/rec in seconds; rec = [phase 1, phase 2].
const ATTACKS = [
  { name: 'cleave',        range: 'near', p: 1, tele: 0.55, act: 0.25, rec: [1.0, 0.65] },
  { name: 'piston_thrust', range: 'near', p: 1, tele: 0.70, act: 0.20, rec: [1.1, 0.70] },
  { name: 'ground_pulse',  range: 'near', p: 1, tele: 1.00, act: 0.40, rec: [1.4, 0.90] },
  { name: 'spin_combo',    range: 'near', p: 2, tele: 0.60, act: 0.90, rec: [1.2, 0.80] },
  { name: 'grab_overload', range: 'near', p: 2, tele: 0.90, act: 0.30, rec: [1.5, 1.00] },
  { name: 'rail_shot',     range: 'far',  p: 1, tele: 0.80, act: 0.15, rec: [1.0, 0.65] },
  { name: 'leap_slam',     range: 'far',  p: 1, tele: 0.65, act: 0.50, rec: [1.3, 0.85] },
  { name: 'shield_charge', range: 'far',  p: 1, tele: 0.75, act: 0.60, rec: [1.2, 0.80] },
  { name: 'rift_dash',     range: 'far',  p: 2, tele: 0.55, act: 0.30, rec: [1.0, 0.70] },
  { name: 'beam_sweep',    range: 'far',  p: 2, tele: 1.00, act: 0.80, rec: [1.4, 0.95] },
];
const FAR = 8, PHASE2_HP = 500, FAST_TELE = 0.7;
const IDLE = { 1: [0.4, 0.8], 2: [0.15, 0.4] };

function makeRng(seed) { // FNV-1a hash of the seed into mulberry32
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createBoss(seed) {
  const rng = makeRng(seed);
  let hp = 1000, phase = 1;
  let state = 'idle', t = 0, dur = 0.6;
  let atk = null, rec = 0;       // current attack; recover locked in at selection
  let prev = null, prev2 = null; // last two attack names, for the repeat rule
  let debutPending = true;       // the first phase 2 attack is always a new one
  let why = 'spawn';

  const enter = (s, d) => { state = s; dur = d; t = 0; };

  function choose(dist, healing) {
    const range = dist > FAR ? 'far' : 'near';
    let pool = ATTACKS.filter(a => a.range === range && a.p <= phase
      && !(a.name === prev && a.name === prev2));
    const debut = phase === 2 && debutPending;
    if (debut) { pool = pool.filter(a => a.p === 2); debutPending = false; }
    // Heal punish raises the odds of a quick attack; it never shortens a telegraph.
    const weight = a => (healing && a.tele <= FAST_TELE ? 3 : 1);
    let roll = rng() * pool.reduce((sum, a) => sum + weight(a), 0);
    const pick = pool.find(a => (roll -= weight(a)) < 0) ?? pool[pool.length - 1];
    prev2 = prev; prev = pick.name;
    why = `${pick.name}: p${phase} ${range}${healing ? ' heal-punish' : ''}${debut ? ' debut' : ''}`;
    return pick;
  }

  return {
    get hp() { return hp; },
    set hp(v) {
      if (Number.isNaN(Number(v))) return;
      hp = Number(v);
      if (hp <= PHASE2_HP) phase = 2; // latched: healing never undoes phase 2
    },
    get phase() { return phase; },
    get why() { return why; },
    // At most one transition per tick, and overshoot is dropped, so a lag spike
    // can lengthen a telegraph or punish window but never skip one.
    tick(dt, world) {
      const dist = world?.dist ?? 0, healing = !!world?.playerHealing;
      if (dt > 0) t += dt;
      const dead = hp <= 0;
      if (state === 'idle') {
        if (!dead && (t >= dur || (healing && t > 0))) {
          atk = choose(dist, healing);
          rec = atk.rec[phase - 1];
          enter('telegraph', atk.tele);
        }
      } else if (dead && state !== 'recover') {
        why = 'dead'; enter('recover', rec);
      } else if (t >= dur) {
        if (state === 'telegraph') enter('active', atk.act);
        else if (state === 'active') enter('recover', rec);
        else {
          const [lo, hi] = IDLE[phase];
          atk = null;
          enter('idle', lo + rng() * (hi - lo));
        }
      }
      return { state, attack: atk ? atk.name : null };
    },
  };
}
