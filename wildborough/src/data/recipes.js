// Recipes for the Brightwater stove. Ingredients are item ids; meals are items with an effect when eaten.
// effects: heal (hearts), buff: { id, hours }, maxHeart (permanent +1, once per player)
export const RECIPES = {
  grilled_fish: { name: 'Grilled Silverfin', needs: { fish: 1 }, icon: ['fish', '#C98A5A', '#E8B84B'], value: 18, heal: 2, desc: 'Simple and good. Restores 2 hearts.' },
  glowberry_tart: { name: 'Glowberry Tart', needs: { berries: 3, honey: 1 }, icon: ['bun', '#D46A4C', '#9FF3E4'], value: 42, heal: 1, buff: { id: 'wildfriend', hours: 4 }, desc: 'Wildlife trusts you twice as fast for 4 hours.' },
  harbour_stew: { name: 'Harbour Stew', needs: { snapper: 1, glowmoss: 1 }, icon: ['cup', '#E89A8A', '#789C65'], value: 58, heal: 4, buff: { id: 'sealegs', hours: 3 }, desc: 'Full of energy: run and swim 20% faster for 3 hours.' },
  lantern_supper: { name: 'Lantern Supper', needs: { ray: 1, berries: 1 }, icon: ['orb', '#344B68', '#9FF3E4'], value: 70, heal: 2, buff: { id: 'nighteyes', hours: 5 }, desc: 'You glow softly – a light of your own for 5 hours.' },
  eel_broth: { name: 'Glass Eel Broth', needs: { eel: 1, glowmoss: 1 }, icon: ['cup', '#BFE3E0', '#387D78'], value: 80, heal: 4, buff: { id: 'steady', hours: 3 }, desc: 'Nothing can knock you down for 3 hours.' },
  bloom_tea: { name: 'Lanternbloom Tea', needs: { lanternbloom: 1, honey: 1 }, icon: ['cup', '#A592B5', '#9FF3E4'], value: 60, heal: 2, buff: { id: 'charm', hours: 4 }, desc: 'Everyone warms to you: friendship grows twice as fast for 4 hours.' },
  mushroom_toast: { name: 'Puffcap Toast', needs: { mushroom: 2, herb: 1 }, icon: ['bun', '#C98A5A', '#789C65'], value: 30, heal: 3, desc: 'Forage on toast. Restores 3 hearts.' },
  mint_tea: { name: 'Fresh Mint Tea', needs: { herb: 2, honey: 1 }, icon: ['cup', '#789C65', '#F4EBD6'], value: 26, heal: 1, buff: { id: 'sealegs', hours: 2 }, desc: 'Bright and zingy: run and swim 20% faster for 2 hours.' },
  glowcap_risotto: { name: 'Glowcap Risotto', needs: { glowcap: 1, mushroom: 1, herb: 1 }, icon: ['cup', '#4E9AA0', '#9FF3E4'], value: 90, heal: 4, buff: { id: 'nighteyes', hours: 6 }, desc: 'You glow softly for 6 hours. Restores 4 hearts.' },
  blossom_cake: { name: 'Blossom Cake', needs: { blossom: 2, honey: 1 }, icon: ['bun', '#F2B8C6', '#FAF6EE'], value: 52, heal: 2, buff: { id: 'charm', hours: 3 }, desc: 'A Bloom treat: friendship grows twice as fast for 3 hours.' },
  strawbell_tart: { name: 'Strawbell Tart', needs: { strawbell: 3, honey: 1 }, icon: ['bun', '#E0505A', '#F1D486'], value: 64, heal: 3, buff: { id: 'wildfriend', hours: 4 }, desc: 'Wildlife trusts you twice as fast for 4 hours.' },
  roast_chestnuts: { name: 'Roast Chestnuts', needs: { chestnut: 3 }, icon: ['berry', '#5E3A26', '#E8B84B'], value: 34, heal: 2, desc: 'Hot and smoky. Restores 2 hearts. Any campfire will roast them too.' },
  melon_cooler: { name: 'Sunmelon Cooler', needs: { sunmelon: 1, herb: 1 }, icon: ['cup', '#9CC069', '#F1D486'], value: 58, heal: 2, buff: { id: 'sealegs', hours: 4 }, desc: 'Ice-cold: run and swim 20% faster for 4 hours.' },
  squash_soup: { name: 'Ember Squash Soup', needs: { squash: 1, chestnut: 2 }, icon: ['cup', '#E8873A', '#5E3A26'], value: 72, heal: 5, buff: { id: 'lucky', hours: 4 }, desc: 'Warming and lucky: forage finds are often doubled for 4 hours.' },
  frost_pie: { name: 'Frostberry Pie', needs: { frostberry: 3, frostkale: 1 }, icon: ['bun', '#B8D4E8', '#7FA8A8'], value: 78, heal: 4, buff: { id: 'steady', hours: 4 }, desc: 'Nothing can knock you down for 4 hours. Restores 4 hearts.' },
  moonscale_feast: { name: 'Moonscale Feast', needs: { moonscale: 1, honey: 1, berries: 2 }, icon: ['orb', '#E9DFC8', '#A592B5'], value: 300, heal: 9, maxHeart: true, desc: 'A legendary meal. Permanently +1 heart (once each).' },
};
export const BUFFS = {
  wildfriend: { name: 'Wild friend', icon: '🐾' }, sealegs: { name: 'Sea legs', icon: '💨' }, nighteyes: { name: 'Night glow', icon: '✨' }, steady: { name: 'Steady', icon: '🛡' }, rested: { name: 'Well rested', icon: '☾' }, charm: { name: 'Charm', icon: '🌸' }, lucky: { name: 'Lucky', icon: '🍀' },
};
