/**
 * How someone comes to trust the courier. `c.trust` is the level everything else asks for (0 a
 * stranger, 1 met, up to 8); this decides what it takes to reach the next one.
 *
 *   points   each level costs more than the last. One thing done rarely fills more than the first two.
 *   kinds    the same kind of help counts for less each time with the same person: carrying a sixth
 *            parcel for somebody says little that the first five didn't. Sitting with them does.
 *   scenes   what was said or decided in the story keeps its full weight.
 *
 * `c.bond` = { p: points towards the next level, n: { kind: times } } is saved with the person. A save
 * from before it existed starts at nothing towards the next level and keeps every level it had.
 */
const COST = [1, 1.5, 3, 4, 5, 6, 8, 10]; // from level n to n + 1
const AGAIN = [1, 0.7, 0.45, 0.3, 0.2];
const FULL = new Set(['scene', 'story']);
export const MAX = 8;
/** How far to the next level, 0..1. */
export const toward = (c) => (c.trust >= MAX ? 0 : Math.min(1, (c.bond?.p || 0) / COST[c.trust]));

/** Add `pts` for one `kind` of help. Returns the levels gained (never lost here: see `sour`). */
export function grow(c, pts, kind) {
  const b = (c.bond ||= { p: 0, n: {} }), n = b.n[kind] || 0, was = c.trust;
  b.n[kind] = n + 1;
  if (c.trust < 1) c.trust = 1; // being of use to someone is an introduction
  if (c.trust >= MAX) return c.trust - was;
  b.p += pts * (FULL.has(kind) ? 1 : AGAIN[Math.min(n, AGAIN.length - 1)]);
  while (c.trust < MAX && b.p >= COST[c.trust] - 1e-6) { b.p -= COST[c.trust]; c.trust++; }
  if (c.trust >= MAX) b.p = 0;
  return c.trust - was;
}
/** Something that cost their trust: a whole level at a time, but nobody who was met is forgotten. */
export function sour(c, n = 1) { if (!c.trust) return; c.trust = Math.max(1, c.trust - n); if (c.bond) c.bond.p = 0; }
