// Fish of the Wildborough coast. Each is an item; `when` decides where/when it bites (weights add up per cast).
// season: 0..3 (Bloom, Sunhigh, Ember, Mist) limits a fish to one season.
// zone: 'any' | 'pier' (near the town pier) | 'coast' (south-west shore) | 'island' (around the island obelisk)
export const FISH = {
  fish: { weight: 10, zone: 'any', window: 1.1, text: 'A Silverfin. The valley\'s everyday fish.' },
  snapper: { weight: 5, zone: 'coast', hours: [6, 19], window: 1.0, text: 'A Coral Snapper, glazed pink like a teacup.' },
  ray: { weight: 4, zone: 'any', hours: [20, 5], window: 0.9, text: 'A Lantern Ray. Its fins glow faintly.' },
  eel: { weight: 4, zone: 'any', weather: true, window: 0.8, text: 'A Glass Eel – it only rises in rain or fog.' },
  petalperch: { weight: 4, zone: 'any', hours: [6, 20], season: 0, window: 0.95, text: 'A Petal Perch – it only rises in Bloom.' },
  sunfish: { weight: 4, zone: 'coast', hours: [8, 19], season: 1, window: 0.9, text: 'A Sunfish, warm as a teapot. Only in Sunhigh.' },
  amberjack: { weight: 4, zone: 'pier', season: 2, window: 0.85, text: 'An Amberjack! They run under the pier in Ember.' },
  icefin: { weight: 3.5, zone: 'any', season: 3, window: 0.8, text: 'An Icefin – you can almost see through it. Only in Mist.' },
  moonscale: { weight: 1.2, zone: 'island', hours: [21, 4], window: 0.6, text: 'The Moonscale! Rosalind swore it was only a story.' },
};
export const FISH_ZONES = { pier: [30, 116, 30], coast: [-70, 136, 45], island: [40, 218, 45] };
