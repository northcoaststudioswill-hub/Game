/* every pose of the fight, in rows. &who=heavy  &set=d_ (names that begin so)  &turn=0.5  &black */
export default {
  title: 'Poses of the fight',
  setup(game) {
    const P = game.params, set = P.set || 'm_', names = game.people.POSES.filter(n => n.startsWith(set) && (set !== 'm_' || !n.endsWith('_l'))), per = +(P.per || Math.ceil(Math.sqrt(names.length * 1.7))), who = P.who || (set === 'm_' ? 'heavy' : 'dez'); this.names = names;
    names.forEach((n, i) => { const x = (i % per - (per - 1) / 2) * 1.5, z = -(i / per | 0) * 2.6, f = game.people.make(who, 'stage', [x, 0, z, +(P.turn || 0.6)], 'p' + i); f.pose(n); if (P.black !== undefined) f.silhouette(true); });
    Object.assign(game.cam.orbit, { dist: 3 + per * 1.5, y: 0.4, z: -2.6 * ((names.length / per | 0) / 2), fov: 30, yaw: 0, pitch: 0.5 });
  }
};
