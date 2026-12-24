// Named places in the First Stratum (and down the Makers' stair, the Descent, on to Ahn-Meru and the Clay Pits): shown as you enter them and kept in the journal. Each is a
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
  { id: 'gate', title: 'The Low Gate', sub: 'where the river used to leave the valley', theirs: ['Rhu-Liri\'s old road', 0.62], x: 44.2, z: -0.9, r: 5.5 },
  { id: 'row18', title: 'The Opened Row', sub: 'every jar here was opened', theirs: ['the Row That Lost Its Voice', 0.7], x: 95, z: -7.5, r: 6.5 },
  { id: 'stairmid', title: 'The Fallen Stretch', sub: 'half way down, the way goes round', x: 159, z: 0.6, r: 3.6 },
  { id: 'domes', title: 'The Fallen Domes', sub: 'a row of low domes, most of them fallen in', x: 235, z: 21, r: 7.5 },
  { id: 'stairfoot', title: 'The Foot of the Stair', sub: 'where the Second Stratum begins', x: 202, z: 5.5, r: 9 },
  { id: 'brann', title: 'The Potter\'s Dome', sub: 'a household in a fallen dome, left as it was', x: 270, z: 37.5, r: 6.8 },
  { id: 'round', title: 'The Round', sub: 'a level floor, walled in by the beds', x: 240, z: -19, r: 11.5 },
  { id: 'cleft', title: 'The Cleft', sub: 'a way through the ridge, cut in rough steps', x: 253, z: 15, r: 6 },
  { id: 'brann', title: 'Brann\'s Dome', sub: 'fallen in, its floor left bare', x: 270, z: 37.5, r: 7.2 },
  { id: 'pithead', title: 'The Pit-Head', sub: 'where the clay came up', x: 372, z: 48, r: 6.8 },
  { id: 'fallenspire', title: 'The Fallen Spire', sub: 'its top, lying out across the ring', x: 325, z: 54.4, r: 9 },
  { id: 'spirefloor', title: 'The Spire Floor', sub: 'a level ring round the spire\'s foot', x: 300, z: 36, r: 20.5 },
  { id: 'meru', title: 'Ahn-Meru', sub: 'the lower hollow, where the road ends', x: 300, z: 36, r: 52 },
  { id: 'pithead', title: 'The Pit-Head', sub: 'where the road comes to the edge', x: 372, z: 48, r: 7 },
  { id: 'pitstair', title: 'The Cut Stair', sub: 'straight up the side, through every bench', x: 388.6, z: 45.3, r: 3.2 },
  { id: 'bench2', title: 'The Benches', sub: 'worked down a face at a time', x: 423.9, z: 64.7, r: 5.5 },
  { id: 'pitfloor', title: 'The Pit Floor', sub: 'water standing in the bottom of it', x: 412, z: 40, r: 17.6 },
  { id: 'pits', title: 'The Clay Pits', sub: 'where the Makers dug their clay', theirs: ['Ahn-Rhu, where the long voice comes up', 0.72], x: 412, z: 40, r: 47 },
  // the Low Country (low/plan.js). `go`: where the sandbox puts him, from the middle
  { id: 'lowhouse', low: 1, title: 'The Way-House', sub: 'a roof over a crossing of roads', x: 650, z: 5, r: 24, go: [-12, 0] },
  { id: 'lowrows', low: 1, title: 'The Sleeping Rows', sub: 'as they were set down, every one', x: 582, z: 104, r: 50, go: [22, -36] },
  { id: 'lowtown', low: 1, title: 'The Drowned Town', sub: 'roofs, under the water', x: 738, z: 162, r: 64, go: [-22, -53] },
  { id: 'lowkiln', low: 1, title: 'The Climbing Kiln', sub: 'built up the side of a hill', x: 850, z: 2, r: 66, go: [-52, 10] },
  { id: 'lowblank', low: 1, title: 'The Blank', sub: 'the page they never wrote', x: 706, z: -138, r: 62, go: [-9, 53] },
  { id: 'hod', low: 1, title: 'The Round', sub: 'worn by one pair after another of very large feet', x: 800, z: -131, r: 40, go: [-10, 39] },
  { id: 'low', low: 1, title: 'The Low Country', sub: 'where the roads go on', x: 710, z: 30, r: 300, go: [-220, -10] },
  { id: 'waydown', title: 'The Way Down', sub: 'a stair to the low country', theirs: ['Meru-Tann, the Stair to Ahn-Meru', 0.64], x: 119.6, z: 4.4, r: 6 },
  { id: 'kolu', title: 'Kolu\'s Way', sub: 'the dry bed that goes down the valley', theirs: ['Kolu-Meru, where Kolu went down', 0.6], x: 84, z: -1.5, r: 30 },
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
