// What you have done: this hunt (run.deeds) and ever (led.deeds). Plain counts, no DOM, so growth, mastery, the deeper stair and
// the bots can all read the same record. Everything that rewards the player should look here rather than keep its own tally.
//   deeds.parry, .slip, .kill, .kill_skit, .eat, .break, .hurt (damage taken), .tech, .tech_reed, .cut, .heavy
//   deeds.blocked (held up too early), .empty (reached for an art that was not there)
//   deeds.master_reed, .ate_reed, .spared_reed, .clean_reed (beaten without being hurt), .died, .floor (furthest, 1 to 5)
//   deeds.hunt, .won, .rush (Five courses finished), .end_school, .door_elite, .met_student, .blade_needle (masters beaten carrying it)
//   most_* (best in one fight or hunt), feat_*, bit_reed, wonway_loud and trench are added by growth.js
const MAX = new Set(['floor', 'streak', 'tide']);
export const isMax = (k) => MAX.has(k) || k.startsWith('most_');
export const add = (o, k, n = 1) => ((o[k] = isMax(k) ? Math.max(o[k] || 0, n) : (o[k] || 0) + n), o);
export const get = (o, k) => (o && o[k]) || 0;
// one simulation event into one hunt's record
export function tally(o, v, p) {
  switch (v.k) {
    case 'parry':
      add(o, 'parry');
      add(o, 'streak', p.streak);
      break;
    case 'slip':
    case 'break':
      add(o, v.k);
      break;
    case 'hurt':
    case 'block':
      add(o, 'hurt', v.d || 0);
      if (v.k === 'block') add(o, 'blocked');
      break;
    case 'empty':
      add(o, 'empty');
      break;
    case 'hit':
      if (v.how === 'cut' || v.how === 'heavy') add(o, v.how);
      break;
    case 'kill':
      add(o, 'kill');
      if (v.e) add(o, 'kill_' + v.e.k);
      if (v.e && v.e.elite) add(o, 'kill_elite');
      break;
    case 'bite':
      add(o, 'eat');
      break;
    case 'tech':
      add(o, 'tech');
      add(o, 'tech_' + v.id);
      break;
    case 'dead':
      add(o, 'died');
      break;
  }
  return o;
}
// a hunt's record folded into the lifetime one
export function fold(life, one) {
  const o = { ...life };
  for (const k in one) if (Number.isFinite(one[k])) add(o, k, one[k]);
  return o;
}
