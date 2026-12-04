// Recipes for the Brightwater stove. Ingredients are item ids; meals are items with an effect when eaten.
// effects: heal (hearts), buff: { id, hours }, maxHeart (permanent +1, once per player)
export const RECIPES = {
  grilled_fish: { name: 'Grilled Silverfin', needs: { fish: 1 }, icon: ['fish', '#C98A5A', '#E8B84B'], value: 18, heal: 2, desc: 'Simple and good. Restores 2 hearts.' },
  glowberry_tart: { name: 'Glowberry Tart', needs: { berries: 3, honey: 1 }, icon: ['bun', '#D46A4C', '#9FF3E4'], value: 42, heal: 1, buff: { id: 'wildfriend', hours: 4 }, desc: 'Wildlife trusts you twice as fast for 4 hours.' },
  harbour_stew: { name: 'Harbour Stew', needs: { snapper: 1, glowmoss: 1 }, icon: ['cup', '#E89A8A', '#789C65'], value: 58, heal: 4, buff: { id: 'sealegs', hours: 3 }, desc: 'Full of energy: run and swim 20% faster for 3 hours.' },
  lantern_supper: { name: 'Lantern Supper', needs: { ray: 1, berries: 1 }, icon: ['orb', '#344B68', '#9FF3E4'], value: 70, heal: 2, buff: { id: 'nighteyes', hours: 5 }, desc: 'You glow softly – a light of your own for 5 hours.' },
  eel_broth: { name: 'Glass Eel Broth', needs: { eel: 1, glowmoss: 1 }, icon: ['cup', '#BFE3E0', '#387D78'], value: 80, heal: 4, buff: { id: 'steady', hours: 3 }, desc: 'Nothing can knock you down for 3 hours.' },
  bloom_tea: { name: 'Lanternbloom Tea', needs: { lanternbloom: 1, honey: 1 }, icon: ['cup', '#A592B5', '#9FF3E4'], value: 60, heal: 2, buff: { id: 'charm', hours: 4 }, desc: 'Everyone warms to you: friendship grows twice as fast for 4 hours.' },
  moonscale_feast: { name: 'Moonscale Feast', needs: { moonscale: 1, honey: 1, berries: 2 }, icon: ['orb', '#E9DFC8', '#A592B5'], value: 300, heal: 9, maxHeart: true, desc: 'A legendary meal. Permanently +1 heart (once each).' },
};
export const BUFFS = {
  wildfriend: { name: 'Wild friend', icon: '🐾' }, sealegs: { name: 'Sea legs', icon: '💨' }, nighteyes: { name: 'Night glow', icon: '✨' }, steady: { name: 'Steady', icon: '🛡' }, rested: { name: 'Well rested', icon: '☾' }, charm: { name: 'Charm', icon: '🌸' },
};
