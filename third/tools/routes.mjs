// ['raise', {at: place}]: the bot looks for free ground beside the place, draws its own ring there, rides it and leaps across.
// ['raise', cx, cz, r, {at}]: it follows a scar that is drawn on the plain.
export const ROUTES = {
  works: [['at', 0, 300], ['raise', 6.4, 300, 6.4, { at: 'works', shot: 1 }], ['until', 'G.game.checkpoint.pos.distanceTo(G.game.level.fires[0]) < 4', { t: 5 }]],
  signal: [['at', -30, 240], ['raise', -46, 224, 6.8, { at: 'signal', shot: 1 }]],
  trestle: [['at', 60, 170], ['raise', 75, 162.5, 5.4, { at: 'trestle', to: [74, 140], shot: 1 }]],
  bones: [['at', 128, 128], ['raise', { at: 'bones', shot: 1 }]],
  neck: [['at', 125, 250], ['go', 138, 225], ['go', 150, 205, { t: 12 }]],
  rock: [['at', -200, 130], ['raise', { at: 'rock', r: 6, size: 5.6, shot: 1 }]],
  towers: [['at', -130, -250], ['raise', { at: 'towers', size: 5.6, shot: 1 }]],
  crown: [['at', -130, -250], ['raise', { at: 'crown', size: 5.4, rising: 1, t: 60, shot: 1 }]],
  tableview: [['at', -20, 150], ['raise', { at: 'table-view' }]], heronview: [['at', 100, 80], ['raise', { at: 'heron-view', t: 60 }]], ribview: [['at', 20, -100], ['raise', { at: 'rib-view' }]],
};
ROUTES.risetest = [['at', 40, 60], ['raise', 60, 40, 5.4, { to: [90, 40], y: 999, rising: 1, t: 9 }]];
