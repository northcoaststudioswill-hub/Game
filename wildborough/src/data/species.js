// Wildlife species: appearance + ecology. Behaviour code in sim/wildlife.js reads these fields.
// habitat: named zones from world/layout.js. active: hours [from, to]. likes: items that build trust.
export const SPECIES = {
  mossback: {
    name: 'Mossback', look: { plan: 'shellback', size: 1, body: 'moss', belly: 'cream', accent: 'clay' },
    blurb: 'Slow, broad grazers. Flowers bloom wherever a Mossback naps.',
    habitat: 'meadow', groupSize: [2, 3], speed: 0.7, shy: 0.1, active: [6, 20], likes: ['glowmoss', 'berries'],
    ability: 'bloom', abilityText: 'Grows flowers and glowmoss along its path; boosts sanctuary and garden appeal.',
    observe: ['grazing', 'napping', 'blooming', 'drinking the rain'], radius: 1.6,
  },
  driftwing: {
    name: 'Driftwing', look: { plan: 'floater', size: 1.2, body: 'mint', belly: 'lilac', accent: 'ivory', glow: 'glow' },
    blurb: 'Floating organisms drawn to strange atmospheric energy.',
    habitat: 'cliffs', groupSize: [3, 5], speed: 1.2, shy: 0.3, active: [0, 24], likes: ['glowstone'], float: [3, 7],
    ability: 'sense', abilityText: 'Gathers around buried ancient energy – follow them to hidden nodes.',
    observe: ['drifting', 'gathering', 'pulsing'], radius: 0.8,
  },
  burrowling: {
    name: 'Burrowling', look: { plan: 'burrower', size: 1.2, body: 'sand', belly: 'cream', accent: 'clay' },
    blurb: 'Small diggers who know where the ground is hollow.',
    habitat: 'forest', groupSize: [2, 4], speed: 2.2, shy: 0.8, active: [5, 21], likes: ['berries', 'glowmoss'],
    ability: 'dig', abilityText: 'Befriended Burrowlings dig open hidden passages.',
    observe: ['digging', 'foraging', 'chattering', 'digging in wet soil'], radius: 0.5,
  },
  glasshorn: {
    name: 'Glasshorn', look: { plan: 'deer', size: 1.15, body: 'lilac', belly: 'cream', accent: 'midnight', glow: 'glow' },
    blurb: 'Crystalline grazers whose horns ring near ancient machinery.',
    habitat: 'highmeadow', groupSize: [2, 3], speed: 3.2, shy: 0.9, active: [5, 19], likes: ['glowstone', 'glowmoss'],
    ability: 'resonate', abilityText: 'Their horns resonate with ancient devices, revealing dormant mechanisms.',
    observe: ['grazing', 'resonating', 'alert'], radius: 0.9,
  },
  lantern: {
    name: 'Lantern', look: { plan: 'lantern', size: 1.3, body: 'midnight', belly: 'ember', accent: 'butter', glow: 'ember' },
    blurb: 'Nocturnal fliers whose bellies glow warm amber.',
    habitat: 'forest', groupSize: [3, 6], speed: 1.5, shy: 0.4, active: [19, 6], likes: ['berries', 'honey'], float: [1.5, 3.5],
    ability: 'light', abilityText: 'A befriended Lantern lights dark places – including the depths of the ruins.',
    observe: ['glowing', 'dancing', 'resting', 'drifting in the fog'], radius: 0.4,
  },
  tidewalker: {
    name: 'Tidewalker', look: { plan: 'strider', size: 1, body: 'lagoon', belly: 'cream', accent: 'coral' },
    blurb: 'Gentle amphibious giants that wade the shallows and carry passengers.',
    habitat: 'coast', groupSize: [1, 2], speed: 1.6, shy: 0.2, active: [0, 24], likes: ['fish'], wades: true,
    ability: 'ferry', abilityText: 'Ride a befriended Tidewalker across water to the island.',
    observe: ['wading', 'fishing', 'singing', 'splashing in the rain'], radius: 1.8, rideable: true,
  },
  rustmite: {
    name: 'Rustmite', look: { plan: 'insect', size: 1.2, body: 'rust', belly: 'charcoal', accent: 'rust', glow: 'violetGlow' },
    blurb: 'Segmented scavengers agitated by the waking network. Stun them to calm them.',
    habitat: 'ruins', groupSize: [2, 3], speed: 2.4, shy: -1, active: [18, 7], likes: [], hostile: true,
    ability: 'none', abilityText: 'Hostile while agitated; calmed Rustmites wander off.', observe: ['skittering', 'agitated', 'calmed'], radius: 0.6,
  },
};
