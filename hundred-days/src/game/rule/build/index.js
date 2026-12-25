/** Which parts stand, for a power at a stage. */
import { watch } from './watch.js';
import { share } from './share.js';
import { mend } from './mend.js';
import { post } from './post.js';

const only = (l, ids) => l.filter((p) => ids.includes(p.id.replace(/:?3$/, '')));
/** The last life: all three at once. A bit of each while they are still arguing; and for the last four days the table, the lid and the flags. */
function all(T, o) {
  const w = watch(T, { ...o, stage: 2, few: true }), s = share(T, { ...o, stage: 2, last: true, few: true }), m = mend(T, { ...o, stage: 2, last: true });
  return o.last ? [...only(w, ['flags']), ...only(s, ['table', 'bell', 'lines', 'west:foot']), ...only(m, ['gantry', 'hoses'])] : [...only(w, ['flags']), ...only(s, ['lines', 'bell']), ...only(m, ['hoses', 'saw', 'stack', 'west:foot'])];
}
export function parts(T, o) {
  const l = o.who === 'all' ? (o.stage < 2 ? [] : all(T, o)) : { watch, share, mend }[o.who]?.(T, o) || []; if (o.post && o.stage >= 2) l.push(...post(T));
  return l.filter((p) => !p.still || !T.G.still || T.G.still.near({ x: p.x, z: p.z }) > 1.5);
}
