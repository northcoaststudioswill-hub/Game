/* every kind of surface there is, every reason to keep colour, a pane with a room behind it and a pane without, rain hanging, and a ring. ?room=render &drain=0 for colour */
import * as THREE from 'three';
export default { title: 'Materials', setup(game) {
  const { render, layers, cam } = game, g = layers.groups.stage, put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, ball = new THREE.SphereGeometry(0.3, 40, 26), slab = new THREE.BoxGeometry(0.62, 0.62, 0.12);
  render.KINDS.filter(k => k !== 'pane' && k !== 'neon' && k !== 'river').forEach((k, i) => { const x = (i % 8 - 3.5) * 0.78, y = Math.floor(i / 8) * 1.34; put(ball, render.mat({ kind: k }), x, 0.32 + y, 0.5); put(slab, render.mat({ kind: k }), x, 0.98 + y, 0.2); });
  Object.keys(render.KEEP).forEach((k, i) => put(new THREE.BoxGeometry(0.4, 0.4, 0.4), render.mat({ kind: 'cloth', color: ['#e8380c', '#ff8a1e', '#ff2410', '#8a0a08', '#b00d18'][i], keep: k }), (i - 2) * 0.7, 4.3, 0.2));
  put(new THREE.PlaneGeometry(1.2, 1.5), render.mat({ kind: 'pane', glow: 1.4, color: '#fff1d8' }), -2.8, 4.7, 0); put(new THREE.PlaneGeometry(1.2, 1.5), render.mat({ kind: 'pane' }), 2.8, 4.7, 0); const r = render.fx('ring', { r: 0.8 }); r.userData.k = 0.5; r.position.set(0, 0, 2.2); g.add(r);
  render.look.drain = +(game.params.drain ?? 1); Object.assign(cam.orbit, { dist: 11, y: 2.4, fov: 34, yaw: 0.15 });
} };
