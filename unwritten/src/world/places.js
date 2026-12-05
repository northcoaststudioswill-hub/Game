// Named places in the First Stratum: shown as you enter them and kept in the journal. Each is a
// circle on the ground plan (layout.js SITE), smallest first so the most specific one wins.
// `word`: the Hollowfolk word that, once learned, becomes the place's subtitle.

export const PLACES = [
  { id: 'dais', title: 'The Dais of Memory', sub: 'where an arm remembers', x: 6, z: -21.5, r: 5 },
  { id: 'arch', title: 'The Arch', sub: 'a doorway into nothing yet', x: -1.5, z: -39, r: 5 },
  { id: 'bridge', title: 'The Stream Crossing', sub: 'water through the strata', x: 5, z: -9, r: 5 },
  { id: 'chamber', title: 'The Waking Chamber', sub: 'where you were rebuilt', x: 0, z: 52, r: 8 },
  { id: 'terrace', title: 'The Terrace', sub: 'above the basin', x: 0, z: 27, r: 7 },
  { id: 'passage', title: 'The Long Passage', sub: 'cut through the first layer', x: 0, z: 40, r: 7 },
  { id: 'overlook', title: 'The Edge of the Land', sub: 'everything beyond is unwritten', x: 1, z: -53, r: 8 },
  { id: 'hollow', title: 'The Listening Hollow', sub: 'where something is listening', word: 'velu', wordSub: 'Ahn-Velu, in their tongue', x: -12.7, z: 9.3, r: 10 },
  { id: 'ruins', title: 'The Ruin Ledges', sub: 'walls someone built by hand', x: 26, z: -24, r: 11 },
  { id: 'basin', title: 'The Basin', sub: 'the floor of the First Stratum', x: -1, z: 4, r: 15 },
];

/** The place at (x, z), or null. */
export function placeAt(x, z) {
  let best = null, br = Infinity;
  for (const p of PLACES) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r && p.r < br) { best = p; br = p.r; } }
  return best;
}
