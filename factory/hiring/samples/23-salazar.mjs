// The Listener. It hunts by sound: heal in earshot and it stops waiting.
// tele/active in seconds. `fast` attacks are favoured when it hears a heal.
const ATTACKS = [
  { name: 'claw_sweep',     far: false, phase: 1, tele: 0.6,  active: 0.35 },
  { name: 'jaw_snap',       far: false, phase: 1, tele: 0.5,  active: 0.2, fast: true },
  { name: 'overhead_slam',  far: false, phase: 1, tele: 1.0,  active: 0.4 },
  { name: 'leap_lunge',     far: true,  phase: 1, tele: 0.75, active: 0.5 },
  { name: 'spine_shot',     far: true,  phase: 1, tele: 0.55, active: 0.3, fast: true },
  { name: 'charge_dash',    far: true,  phase: 1, tele: 0.9,  active: 0.7 },
  { name: 'shriek_nova',    far: false, phase: 2, tele: 0.9,  active: 0.5 },
  { name: 'delayed_rend',   far: false, phase: 2, tele: 1.3,  active: 0.3 },
  { name: 'ceiling_pounce', far: true,  phase: 2, tele: 1.1,  active: 0.45 },
  { name: 'spine_volley',   far: true,  phase: 2, tele: 0.7,  active: 0.8, fast: true },
];
const FAR_DIST = 8;

function makeRng(seed) {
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
  const between = (lo, hi) => lo + rng() * (hi - lo);
  let hp = 1000, phase = 1;
  let state = 'idle', elapsed = 0, duration = between(0.6, 1.2);
  let current = null, last = null, repeats = 0;

  function enter(next, seconds) { state = next; elapsed = 0; duration = seconds; }

  function pick(dist, healing) {
    const pool = ATTACKS.filter(a =>
      a.phase <= phase && a.far === dist > FAR_DIST && !(a.name === last && repeats >= 2));
    const weight = a => (healing && a.fast ? 4 : 1) * (a.name === last ? 0.5 : 1);
    let roll = rng() * pool.reduce((sum, a) => sum + weight(a), 0);
    const chosen = pool.find(a => (roll -= weight(a)) < 0) ?? pool[pool.length - 1];
    repeats = chosen.name === last ? repeats + 1 : 1;
    last = chosen.name;
    return chosen;
  }

  function tick(dt, world) {
    const dist = Number(world?.dist) || 0, healing = !!world?.playerHealing;
    if (hp <= 0) { current = null; enter('idle', 1); return { state, attack: null }; }
    elapsed += dt > 0 ? dt : 0;
    // One transition per tick and no time carry-over: a lag spike can lengthen
    // a telegraph or punish window but can never skip one.
    if (state === 'idle') {
      if (elapsed >= duration || healing) { current = pick(dist, healing); enter('telegraph', current.tele); }
    } else if (elapsed >= duration) {
      if (state === 'telegraph') enter('active', current.active);
      else if (state === 'active') { current = null; enter('recover', phase === 1 ? between(0.9, 1.3) : between(0.6, 0.9)); }
      else enter('idle', phase === 1 ? between(0.5, 1.1) : between(0.25, 0.7));
    }
    return { state, attack: current ? current.name : null };
  }

  return {
    get hp() { return hp; },
    set hp(v) { if (!Number.isNaN(+v)) { hp = +v; if (hp <= 500) phase = 2; } },
    get phase() { return phase; }, // latched: healing the boss does not undo phase 2
    tick,
  };
}
