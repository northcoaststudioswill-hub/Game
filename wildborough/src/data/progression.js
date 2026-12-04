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
  store: [['berries', 12], ['bandage', 18], ['brass', 45], ['decor_plant', 35], ['decor_painting', 90], ['honey', 20]],
  cafe: [['tea', 10], ['pastry', 8]],
  merchant: [['alloy', 120], ['glowmoss', 25], ['decor_lamp', 70], ['brass', 38]],
};
