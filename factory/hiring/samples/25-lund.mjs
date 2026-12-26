// Ezra Lund. Fixed timings per attack: the player learns the clock, only the choice varies.
// One transition per tick and no time carry-over, so a lag spike can never skip a
// telegraph or shorten a punish window.
//            telegraph active recover[phase1, phase2]  range
const ATTACKS = {
  cleave:      { tell: 0.60, active: 0.25, rec: [1.00, 0.65], near: 1, phase: 1 },
  thrust:      { tell: 0.45, active: 0.15, rec: [0.85, 0.55], near: 1, phase: 1 }, // fast near heal-punish
  lunge:       { tell: 0.70, active: 0.35, rec: [1.10, 0.75], near: 1, far: 1, phase: 1 }, // gap closer
  slugshot:    { tell: 0.55, active: 0.20, rec: [0.90, 0.60], far: 1, phase: 1 }, // ranged heal-punish
  tether:      { tell: 0.80, active: 0.30, rec: [1.20, 0.80], far: 1, phase: 1 }, // gap closer (pull)
  nova:        { tell: 0.90, active: 0.40, rec: [1.20, 0.90], near: 1, phase: 2 },
  blinkcleave: { tell: 0.65, active: 0.25, rec: [1.00, 0.60], near: 1, far: 1, phase: 2 }, // gap closer
  raillance:   { tell: 0.85, active: 0.30, rec: [1.10, 0.70], far: 1, phase: 2 }, // ranged
};
const NAMES = Object.keys(ATTACKS);
const FAR = 8;
const IDLE = [0.70, 0.40];
const HEAL_IDLE = 0.15; // healing shortens the wait, never the telegraph

function makeRng(seed) { // FNV-1a into mulberry32
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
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
  let state = 'idle', attack = null, t = 0, recover = 0;
  let last = null, prev = null;
  const used = new Set(); // shuffle bag: every attack shows up before any is redrawn

  const enter = (s) => { state = s; t = 0; };

  function choose(dist, healing) {
    const band = dist > FAR ? 'far' : 'near';
    const pool = NAMES.filter((n) => ATTACKS[n][band] && ATTACKS[n].phase <= phase
      && !(n === last && n === prev));
    const roll = rng(), pick = rng(); // always two draws
    const punish = band === 'far' ? 'slugshot' : 'thrust';
    if (healing && roll < 0.6 && pool.includes(punish)) return punish;
    let bag = pool.filter((n) => !used.has(n));
    if (!bag.length) { pool.forEach((n) => used.delete(n)); bag = pool; }
    return bag[Math.floor(pick * bag.length)];
  }

  return {
    get hp() { return hp; },
    set hp(v) { hp = v; if (hp <= 500) phase = 2; }, // latched: healing never reverts it
    get phase() { return phase; },
    tick(dt, world) {
      const dist = world?.dist ?? 0, healing = !!world?.playerHealing;
      if (hp <= 0) { attack = null; enter('idle'); return { state, attack }; }
      if (dt > 0) t += dt;
      const a = ATTACKS[attack];
      if (state === 'idle') {
        if (t >= (healing ? HEAL_IDLE : IDLE[phase - 1])) {
          attack = choose(dist, healing);
          prev = last; last = attack; used.add(attack);
          recover = ATTACKS[attack].rec[phase - 1]; // fixed at commit: phase change can't shrink it
          enter('telegraph');
        }
      } else if (state === 'telegraph') {
        if (t >= a.tell) enter('active');
      } else if (state === 'active') {
        if (t >= a.active) enter('recover');
      } else if (t >= recover) {
        attack = null;
        enter('idle');
      }
      return { state, attack };
    },
  };
}
