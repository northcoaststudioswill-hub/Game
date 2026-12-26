// ['raise', {at: place}]: the bot looks for free ground beside the place, draws its own ring there, rides it and leaps across.
// ['raise', cx, cz, r, {at}]: it follows a scar that is drawn on the plain.
const B = (x, z) => [+(168 + x * Math.cos(-.5) + z * Math.sin(-.5)).toFixed(1), +(168 - x * Math.sin(-.5) + z * Math.cos(-.5)).toFixed(1)];   // the bones' own frame
export const ROUTES = {
  works: [['at', 0, 300], ['raise', 6.4, 300, 6.4, { at: 'works', shot: 1 }], ['until', 'G.game.checkpoint.pos.distanceTo(G.game.level.fires[0]) < 4', { t: 5 }]],
  signal: [['at', -30, 240], ['raise', -46, 224, 6.8, { at: 'signal', shot: 1 }]],
  trestle: [['at', 60, 170], ['raise', 75, 162.5, 5.4, { at: 'trestle', to: [74, 140], shot: 1 }]],
  bones: [['at', 128, 128], ['raise', { at: 'bones', shot: 1 }]],
  neck: [['at', 122, 262], ['go', 137, 235, { r: 3 }], ['go', ...B(4.6, 51.5), { r: 2.5, at: 8.4, t: 15 }], ['go', ...B(5.7, 44), { r: 3, at: 10, t: 15 }], ['go', ...B(6.6, 26), { r: 3, at: 10, t: 15 }], ['go', ...B(6.4, 6), { r: 3, at: 11, t: 15 }], ['go', ...B(5.4, -9), { r: 2.6, t: 15 }], ['until', 'G.game.checkpoint.pos.distanceTo(G.game.level.fires[2]) < 4', { t: 5 }]],
  rock: [['at', -200, 130], ['raise', { at: 'rock', r: 6, size: 5.6, shot: 1 }]],
  towers: [['at', -130, -250], ['raise', { at: 'towers', size: 5.6, shot: 1 }]],
  crown: [['at', -128, -230], ['raise', { at: 'crown', size: 5.4, rising: 1, t: 60, shot: 1 }]],
  tableview: [['at', -20, 150], ['raise', { at: 'table-view' }]], heronview: [['at', 100, 80], ['raise', { at: 'heron-view', t: 60 }]], ribview: [['at', 20, -100], ['raise', { at: 'rib-view' }]],
};
Object.assign(ROUTES, Object.fromEntries([['ribbon', -266, 134], ['blades', 280, -50], ['scarf', 100, -210], ['chair', -240, -110]].map(([k, x, z]) => [k, [['at', x, z], ['raise', { at: k, size: k === 'chair' ? 6 : 6.5, r: k === 'chair' ? 2.4 : 5, t: 40, shot: 1, done: `(G.game.stats.left || []).includes('${k}')` }], ['until', `(G.game.stats.left || []).includes('${k}')`, { t: 4 }]]])));
ROUTES.glove = [['at', -30, 240], ['raise', -46, 224, 6.8, { at: 'signal' }], ['go', -58.9, 212.4, { r: 1.6, t: 8, shot: 1 }], ['until', `(G.game.stats.left || []).includes('glove')`, { t: 4 }]];
ROUTES.rockstep = [['at', -190, 140], ['raise', { to: [-196, 190], y: 5, r: 9, t: 40, shot: 1 }], ['go', -207, 197, { r: 4.5, at: 7.4, t: 15 }], ['go', -216, 189, { r: 4.5, at: 9.3, t: 15 }], ['go', -212, 177, { r: 4.5, at: 10.8, t: 15 }]];   // the slow way up: one low pillar, then two steps of rock
ROUTES.risetest = [['at', 40, 60], ['raise', 60, 40, 5.4, { to: [90, 40], y: 999, rising: 1, t: 9 }]];
