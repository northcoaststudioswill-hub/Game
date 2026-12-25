export default [
  ['go', -6, -79.6, { y: 86, cp: 1 }], ['ring', -9, 91, -85.5], ['ring', -13, 96.4, -89], ['ring', -12, 101.8, -95], ['ring', -6, 107, -98], ['ring', 0, 112, -101], ['go', 3, -106, { done: 'G.player.state === "swim"', r: .1, t: 5 }], ['swim', 3, 129, -106, { t: 15, done: 'G.game.stats.relics[2]' }], ['wait', .5], ['swim', 0, 100, -84, { done: 'G.player.state !== "swim"', t: 8 }], ['go', 0, -80, { t: 12, r: 3, y: 86 }],
];
