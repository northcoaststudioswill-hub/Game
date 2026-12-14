// Construction, businesses and research – the management layer's content, all data.
export const BUILD = {
  researchDesk: { name: 'Research Desk', cost: 250, mats: {}, where: 'workshop', desc: 'Analyse samples and observations. Unlocks research projects.' },
  fabricator: { name: 'Fabricator', cost: 350, mats: { brass: 2 }, where: 'workshop', requires: 'researchDesk', desc: 'Builds equipment from finished research.' },
  bay: { name: 'Garage Bay', cost: 400, mats: { brass: 2 }, where: 'plot', plot: 'bay', desc: 'Repair & customise vehicles at home. Opens the Repair Workshop business.' },
  habitat: { name: 'Habitat Pen', cost: 300, mats: {}, where: 'plot', plot: 'habitat', desc: 'A home for wildlife in need. Opens the Wildlife Sanctuary business.' },
  courier: { name: 'Courier Office', cost: 450, mats: { brass: 1 }, where: 'plot', plot: 'courier', desc: 'Dispatch office + delivery van. Opens the Courier Company business.' },
  garden: { name: 'Glow Garden', cost: 150, mats: { glowmoss: 2 }, where: 'plot', plot: 'garden', desc: 'Three beds to plant, water and harvest: glowberries, glowmoss, honeyclover, lanternblooms.' },
  renovate1: { name: 'Restore Brightwater House', cost: 500, mats: {}, where: 'house', desc: 'Fresh glaze, mended shutters, warm windows. +Reputation.' },
  renovate2: { name: 'Brightwater Grand Renovation', cost: 1400, mats: { alloy: 2, brass: 2 }, where: 'house', requires: 'renovate1', desc: 'A second storey of brass and glass. Attracts visitors.' },
};
export const BUSINESSES = {
  repair: { name: 'Repair Workshop', needs: 'bay', roles: ['mechanic'], baseIncome: 22, desc: 'Residents bring vehicles and gadgets. Staff a mechanic to run it while you\'re away.', prices: ['Friendly', 'Fair', 'Premium'] },
  sanctuary: { name: 'Wildlife Sanctuary', needs: 'habitat', roles: ['keeper'], baseIncome: 14, desc: 'Residents visit befriended wildlife. More species, more visitors.', prices: ['Free day', 'Ticketed', 'Patron'] },
  courier: { name: 'Courier Company', needs: 'courier', roles: ['driver'], baseIncome: 26, desc: 'Generates delivery contracts. Hire a driver to run routes automatically.', prices: ['Local', 'Standard', 'Express'] },
};
// Research: requires items (consumed) and/or flags. unlocks: equipment / blueprint / flag.
export const RESEARCH = {
  glowstone: { name: 'Glowstone Analysis', hours: 6, items: { glowstone: 1 }, unlock: { blueprint: 'tuner' }, desc: 'Identify the crystal\'s resonant frequency. Blueprint: Resonance Tuner.' },
  scanner: { name: 'Geo-Scanner', hours: 4, items: { tablet_rubbing: 1 }, unlock: { blueprint: 'scanner' }, desc: 'The tablet\'s rings are a map of buried energy. Blueprint: Geo-Scanner.' },
  glider: { name: 'Canopy Glider', hours: 5, observe: { driftwing: 2 }, unlock: { blueprint: 'glider' }, desc: 'Copy how Driftwings ride the air. Blueprint: Canopy Glider.' },
  burrow: { name: 'Burrowling Habits', hours: 3, observe: { burrowling: 2 }, unlock: { flag: 'burrowKnow' }, desc: 'Learn what makes Burrowlings dig. Befriended Burrowlings will open hollows.' },
  engine: { name: 'Prototype Engine', hours: 8, items: { prototype_engine: 1 }, unlock: { flag: 'turbo' }, desc: 'Restore the abandoned engine. Vehicle upgrade: Resonance Turbo.' },
  calibrate: { name: 'Tuner Calibration', hours: 4, flags: ['cluesReady'], unlock: { flag: 'calibrated' }, desc: 'Combine all three clues to tune the Resonance Tuner to the Sealed Gate.' },
  delving: { name: 'Marguerite\'s Delving Notes', hours: 3, observe: { burrowling: 1 }, unlock: { blueprint: 'spade' }, desc: 'How Burrowlings find hollow ground – your aunt\'s notes. Blueprint: Delver\'s Spade.' },
  climate: { name: 'Habitat Climate Control', hours: 5, items: { horn_shard: 1 }, unlock: { flag: 'climate' }, desc: 'Lets the sanctuary host more species comfortably.' },
  cartography: { name: 'Network Cartography', hours: 10, items: { heart_lens: 0 }, flags: ['lens'], unlock: { flag: 'cartography' }, desc: 'Map the wider network from the Heart Lens. What else is waking?' },
};
export const BLUEPRINTS = {
  tuner: { name: 'Resonance Tuner', cost: 120, mats: { brass: 1 } },
  scanner: { name: 'Geo-Scanner', cost: 90, mats: { brass: 1 } },
  glider: { name: 'Canopy Glider', cost: 140, mats: { brass: 1 } },
  wrench: { name: 'Brass Wrench', cost: 40, mats: {} },
  spade: { name: 'Delver\'s Spade', cost: 60, mats: { brass: 1 } },
};
export const SHOP = {
  store: [['sapling', 20], ['berries', 12], ['bandage', 18], ['brass', 45], ['decor_plant', 35], ['decor_painting', 90], ['honey', 20]],
  cafe: [['tea', 10], ['pastry', 8]],
  bakery: [['pastry', 7], ['honey', 14], ['tea', 10]],
  inn: [['tea', 10], ['pastry', 9], ['bait', 5], ['bandage', 20]],
  merchant: [['alloy', 120], ['glowmoss', 25], ['decor_lamp', 70], ['brass', 38]],
};

// Build mode: things either player can place anywhere outdoors. cost in ◈ (refunded when picked up).
// r = footprint radius used for spacing; roads: may sit on a road; toy: has behaviour in sim/toys.js.
export const PLACEABLES = {
  bouncePad: { name: 'Bounce pad', icon: '🟠', cost: 60, prop: 'bouncePad', r: 1.05, roads: true, toy: true, desc: 'Step on for a big jump. Hold jump at the top to glide.' },
  ramp: { name: 'Stunt ramp', icon: '📐', cost: 80, prop: 'ramp', r: 2.2, roads: true, toy: true, desc: 'Drive at it fast. Faces the way you face.' },
  raceRing: { name: 'Race ring', icon: '⭕', cost: 35, prop: 'raceRing', r: 1.2, roads: true, toy: true, desc: 'Place two or more; fly, drive or run through them in order.' },
  ball: { name: 'Kickabout ball', icon: '⚽', cost: 25, prop: 'ball', r: 0.6, toy: true, desc: 'Run into it, or press interact for a big kick.' },
  goal: { name: 'Goal', icon: '🥅', cost: 70, prop: 'goal', r: 2.4, toy: true, flip: true, desc: 'Kick the ball in to score. Place two for a match.' },
  fireworks: { name: 'Firework rack', icon: '🎆', cost: 120, prop: 'fireworks', r: 0.8, toy: true, desc: 'Light it for a show (◈5 a go). Best after dark.' },
  campfire: { name: 'Campfire', icon: '🔥', cost: 40, prop: 'campfire', r: 1.6, toy: true, desc: 'Sit, roast a snack and get your hearts back.' },
  birdFeeder: { name: 'Bird feeder', icon: '🐦', cost: 30, prop: 'birdFeeder', r: 0.7, toy: true, desc: 'Sparrows come and settle around it.' },
  swingSeat: { name: 'Garden swing', icon: '🪢', cost: 140, prop: 'swingSeat', r: 1.6, toy: true, desc: 'A swing seat for two. Sit side by side and sway.' },
  picnicTable: { name: 'Picnic table', icon: '🧺', cost: 90, prop: 'picnicTable', r: 1.25, toy: true, desc: 'Seats four. Sit down together and share whatever snacks you\'ve brought.' },
  hammock: { name: 'Hammock', icon: '🏝️', cost: 120, prop: 'hammock', r: 1.9, toy: true, desc: 'Room for two. Lie back together and watch the sky go by.' },
  produceStall: { name: 'Market stall', icon: '🧺', cost: 150, prop: 'stall', cfg: { color: 'sage' }, r: 1.4, toy: true, desc: 'Stock it with your catch and pickings. Residents stop by to buy; mind it together for better prices.' },
  telescope: { name: 'Telescope', icon: '🔭', cost: 160, prop: 'telescope', r: 0.7, toy: true, desc: 'Look at the stars after dark, or spy on the valley by day.' },
  wishingWell: { name: 'Wishing well', icon: '🪙', cost: 180, prop: 'wishingWell', r: 1.1, toy: true, desc: 'Toss in a coin and make a wish (◈1). Sometimes wishes come true.' },
  windChime: { name: 'Wind chimes', icon: '🎐', cost: 30, prop: 'windChime', r: 0.6, toy: true, desc: 'Tinkles in the breeze.' },
  birdbath: { name: 'Birdbath', icon: '🕊️', cost: 35, prop: 'birdbath', r: 0.7, toy: true, desc: 'Birds stop by for a splash.' },
  gazebo: { name: 'Gazebo', icon: '⛲', cost: 260, prop: 'gazebo', r: 2.6, desc: 'An open summerhouse with lights under the roof. Step inside.' },
  stringLights: { name: 'String lights', icon: '🏮', cost: 50, prop: 'stringLights', r: 2.3, desc: 'Coloured bulbs on a line between two posts. They glow after dark.' },
  steppingStones: { name: 'Stepping stones', icon: '🪨', cost: 10, prop: 'steppingStones', r: 0.9, desc: 'Lay out a little path.' },
  bench: { name: 'Bench', icon: '🪑', cost: 30, prop: 'bench', r: 1.0 },
  cafeTable: { name: 'Café table', icon: '☂️', cost: 35, prop: 'cafeTable', cfg: { cup: true }, r: 1.1 },
  lamppost: { name: 'Lamppost', icon: '💡', cost: 45, prop: 'lamppost', r: 0.5 },
  streetTree: { name: 'Potted tree', icon: '🌳', cost: 40, prop: 'streetTree', r: 0.9 },
  flowerbed: { name: 'Flowerbed', icon: '🌷', cost: 25, prop: 'flowerbed', cfg: { len: 2.4, wid: 1.0 }, r: 1.25 },
  hedge: { name: 'Hedge', icon: '🌿', cost: 20, prop: 'hedge', cfg: { len: 3 }, r: 1.5 },
  planter: { name: 'Planter', icon: '🪴', cost: 20, prop: 'planter', r: 1.0 },
  fence: { name: 'Fence', icon: '🚧', cost: 15, prop: 'fence', r: 1.5 },
  mast: { name: 'Flag mast', icon: '🚩', cost: 25, prop: 'mast', cfg: { color: 'teal' }, r: 0.4 },
  barrel: { name: 'Barrel', icon: '🛢️', cost: 8, prop: 'barrel', r: 0.5 },
  crate: { name: 'Crate', icon: '📦', cost: 8, prop: 'crate', r: 0.5 },
  mailbox: { name: 'Mailbox', icon: '📮', cost: 25, prop: 'mailbox', r: 0.5, desc: 'A little red mailbox for your gate.' },
  signpost: { name: 'Signpost', icon: '🪧', cost: 20, prop: 'signpost', r: 0.8, desc: 'Two painted arrows. Point the way to somewhere nice.' },
  washline: { name: 'Washing line', icon: '👕', cost: 40, prop: 'washline', r: 2.3, desc: 'Laundry flapping between two posts. Very homely.' },
  parasol: { name: 'Sun parasol', icon: '⛱️', cost: 30, prop: 'umbrella', cfg: { color: 'coral' }, r: 0.7, desc: 'A bit of shade by the water or the picnic spot.' },
};
export const BUILD_LIMIT = 150;
