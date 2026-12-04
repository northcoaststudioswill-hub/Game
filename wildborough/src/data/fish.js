// Fish of the Wildborough coast. Each is an item; `when` decides where/when it bites (weights add up per cast).
// zone: 'any' | 'pier' (near the town pier) | 'coast' (south-west shore) | 'island' (around the island obelisk)
export const FISH = {
  fish: { weight: 10, zone: 'any', window: 1.1, text: 'A Silverfin. The valley\'s everyday fish.' },
  snapper: { weight: 5, zone: 'coast', hours: [6, 19], window: 1.0, text: 'A Coral Snapper, glazed pink like a teacup.' },
  ray: { weight: 4, zone: 'any', hours: [20, 5], window: 0.9, text: 'A Lantern Ray. Its fins glow faintly.' },
  eel: { weight: 4, zone: 'any', weather: true, window: 0.8, text: 'A Glass Eel – it only rises in rain or fog.' },
  moonscale: { weight: 1.2, zone: 'island', hours: [21, 4], window: 0.6, text: 'The Moonscale! Rosalind swore it was only a story.' },
};
export const FISH_ZONES = { pier: [30, 116, 30], coast: [-70, 136, 45], island: [40, 218, 45] };
