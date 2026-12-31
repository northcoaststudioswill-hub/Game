export default [
  ['go', -12, -100, { y: 44, cp: 1 }], ['go', -14, -108, { done: 'G.player.pos.y > 47', r: .1, t: 5 }], ['ring', -19, 54, -112], ['ring', -25, 58.4, -116], ['ring', -31, 62.6, -112], ['ring', -33, 66.6, -105],
  ['go', -33, -99, { done: 'G.player.state === "swim"', r: .1, t: 5 }], ['swim', -33, 83, -99, { t: 15, shot: 1, done: 'G.game.stats.relics[2]' }], ['wait', 1], ['swim', -20, 60, -99, { done: 'G.player.state !== "swim"', t: 8 }], ['wait', 3],
];
