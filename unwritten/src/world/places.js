// Named places in the First Stratum: shown as you enter them and kept in the journal. Each is a
// circle on the ground plan (layout.js SITE), smallest first so the most specific one wins.
// `theirs`: [the Hollowfolk name, the understanding needed to know it]; once known it becomes the subtitle.

export const PLACES = [
  { id: 'study', title: 'The Still Life', sub: 'set up to be drawn, and never finished', x: -6.5, z: -47, r: 4 },
  { id: 'stand', title: 'The Model\'s Stand', sub: 'drawn from life, and twice the size of it', x: 24, z: -50.5, r: 6 },
  { id: 'row', title: 'The Unfired Row', sub: 'jars set out past the last line', theirs: ['the Jars That Hear Only the Quiet', 0.66], x: 8.8, z: -57, r: 4.5 },
  { id: 'dais', title: 'The Dais of Memory', sub: 'where an arm remembers', theirs: ['the Warm Stone', 0.7], x: 6, z: -21.5, r: 5 },
  { id: 'arch', title: 'The Arch', sub: 'a doorway into nothing yet', theirs: ['the Mouth', 0.58], x: -1.5, z: -39, r: 5 },
  { id: 'bridge', title: 'The Stream Crossing', sub: 'water through the strata', theirs: ['Rhu-Liri, the Long Voice', 0.6], x: 5, z: -9, r: 5 },
  { id: 'chamber', title: 'The Waking Chamber', sub: 'where you were rebuilt', theirs: ['the Bright Door', 0.72], x: 0, z: 52, r: 8 },
  { id: 'terrace', title: 'The Terrace', sub: 'above the basin', x: 0, z: 27, r: 7 },
  { id: 'passage', title: 'The Long Passage', sub: 'cut through the first layer', x: 0, z: 40, r: 7 },
  { id: 'overlook', title: 'The Edge of the Land', sub: 'everything beyond is unwritten', theirs: ['Where the Land Stops Listening', 0.64], x: 1, z: -53, r: 8 },
  { id: 'hollow', title: 'The Listening Hollow', sub: 'where something is listening', theirs: ['Ahn-Velu', 0.5], x: -12.7, z: 9.3, r: 10 },
  { id: 'ruins', title: 'The Ruin Ledges', sub: 'walls someone built by hand', theirs: ['the Makers\' Walls', 0.66], x: 26, z: -24, r: 11 },
  { id: 'pool', title: 'Liri\'s Stones', sub: 'stepping stones that answer a footstep', theirs: ['Rhu-Liri\'s mouth', 0.62], x: 22.2, z: 7.6, r: 5.5 },
  { id: 'chimneys', title: 'The Chimneys', sub: 'stone the wind is still carving', theirs: ['Hiv\'s Steps', 0.6], x: -16.5, z: -46.8, r: 8 },
  { id: 'shelf', title: 'The Clay Shelf', sub: 'where the clay is dug', theirs: ['Ahn-Hann', 0.55], x: 12, z: 30.5, r: 6 },
  { id: 'basin', title: 'The Basin', sub: 'the floor of the First Stratum', theirs: ['Ahn-Dunu, the Great Chamber', 0.55], x: -1, z: 4, r: 15 },
];

/** The place at (x, z), or null. */
export function placeAt(x, z) {
  let best = null, br = Infinity;
  for (const p of PLACES) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r && p.r < br) { best = p; br = p.r; } }
  return best;
}

/** The subtitle for a place, given how much of their language is understood (u). */
export function placeSub(p, u) { return p.theirs && u >= p.theirs[1] ? `${p.theirs[0]}, in their tongue` : p.sub; }
