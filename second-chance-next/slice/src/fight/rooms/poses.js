/* every pose of the fight, in rows. &who=heavy  &set=punch (names that begin so)  &black */
export default {
  title: 'Poses of the fight',
  setup(game) {
    const P = game.params, set = P.set || 'm_', names = game.people.POSES.filter(n => n.startsWith(set) && (set !== 'm_' || !n.endsWith('_l'))), per = Math.ceil(Math.sqrt(names.length * 1.7)), who = P.who || (set === 'm_' ? 'heavy' : 'dez');
    names.forEach((n, i) => { const x = (i % per - (per - 1) / 2) * 1.7, z = -(i / per | 0) * 2.4, f = game.people.make(who, 'stage', [x, 0, z, 0.5], 'p' + i); f.pose(n); if (P.black !== undefined) f.silhouette(true); });
    Object.assign(game.cam.orbit, { dist: 4 + per * 1.35, y: 0.6, z: -2.4, fov: 32, yaw: 0, pitch: 0.42 });
  }
};
