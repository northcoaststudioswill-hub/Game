/* Grown forms made for the 3D game (Will, Dec 31 2026: "Make evolutions"). Names and lines are first passes for Will to change.
   base: which species it grows from. Learnset is the base's. The six grown forms from the 2D game are in species.js. */
export const GROWN=[
 {base:'VOLTHARE',id:'STORMHARE',hp:52,atk:21,def:13,spd:19,work:{CHARGE:3},h:1.9,temper:'fierce',bond:'DASH',d:'It wears the storm it used to run from. You hear it land a minute after it leaves.'},
 {base:'MAGMOSS',id:'MOSSCANO',hp:60,atk:19,def:19,spd:6,work:{KINDLING:2,PLANTING:2},h:1.9,temper:'calm',bond:'SMASH',d:'A small volcano with a garden on it. Erupts politely, and only on schedule.'},
 {base:'TIDEBUD',id:'LILYTIDE',hp:56,atk:18,def:16,spd:11,work:{WATERING:3,PLANTING:2},h:1.8,temper:'calm',bond:'SWIM',d:'The bud finally opened. The whole pond moves over when it swims by.'},
 {base:'ZIPWIG',id:'STATICSTAG',hp:48,atk:20,def:15,spd:17,work:{CHARGE:3},h:1.7,temper:'fierce',bond:'GLIDE',d:'Its horns hum before it rains. Do not hang washing on them.'},
 {base:'CLOVERIMP',id:'CLOVERKING',hp:50,atk:19,def:15,spd:15,work:{FORTUNE:3},h:1.6,temper:'timid',bond:'GLOW',d:'Crowned itself. The crown was somebody else\'s. It turned up, so it counts as luck.'},
 {base:'MELONKIN',id:'MELONARCH',hp:54,atk:17,def:17,spd:13,work:{PLANTING:2,FORTUNE:2},h:1.8,temper:'calm',bond:'DIG',d:'Still shy, only taller about it. The old woods go quiet when it passes.'},
 {base:'LANTERNWISP',id:'BEACONWISP',hp:50,atk:20,def:14,spd:17,work:{KINDLING:2,FORTUNE:2},h:2,temper:'calm',bond:'GLIDE',d:'A light you can see from the next valley. She has stopped waiting and started guiding.'}];
export const LINKS={PEBBLIT:'BOULDERHOUND'}; /* both from the 2D game */
