// Movement gym (Juno). ?level=gym  Plain shapes with exact sizes, so tests can measure the controller. Not a real level.
import * as THREE from 'three';
export default function (K, G) {
  const M = n => G.art.material(n), put = (o, ud) => { Object.assign(o.userData, { surface: 'stone' }, ud); K.root.add(o); K.colliders.push(o); return o; };
  const box = (x, y, z, w, h, d, m = 'stone', ud) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(m)); o.position.set(x, y - h / 2, z); return put(o, ud); };   // y = top
  box(0, 0, 0, 120, 4, 120, 'sand', { surface: 'sand' });
  for (let i = 0; i < 12; i++) box(-20, .3 * (i + 1), -6 - i * .8, 4, .3 * (i + 1), .8);                 // stairs, 0.3 m risers
  box(-20, 3.6, -21, 4, 3.6, 12);
  for (const [i, deg] of [20, 40, 48, 62].entries()) { const o = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 24), M('rock')); o.rotation.x = deg * Math.PI / 180; const a = deg * Math.PI / 180; o.position.set(-34 - i * 7, Math.sin(a) * 12 - Math.cos(a) * .5, -10 - Math.cos(a) * 12 - Math.sin(a) * .5); put(o); }
  box(10, 8, -10, 8, 8, .06, 'wood');                                                                   // paper-thin wall, for tunnelling
  box(20, 3, -10, 6, 3, 6, 'coral_a'); box(30, 5.1, -10, 6, 5.1, 6, 'coral_b'); box(40, 8, -10, 6, 8, 6, 'rock');   // jump, air jump, too high
  box(20, 5.2, 8, 6, .5, 6, 'wood'); box(30, 2.2, 8, 6, .2, 6, 'wood', { oneWay: true }); box(40, .2, 8, 4, .2, 4, 'coral_c', { bounce: 6 });
  box(0, 14, -40, 6, .05, 6, 'wood');                                                                   // thin floor to fall onto
  const mv = (obj, m) => { obj.position.y = -50; const c = new THREE.Mesh(new THREE.BoxGeometry(6, .6, 6), M('wood_dark')); obj.add(c); K.root.add(obj); K.movers.push(Object.assign(m, { object: obj, colliders: [c] })); return m; };
  const lift = mv(new THREE.Group(), { id: 'lift' }), slide = mv(new THREE.Group(), { id: 'slide' }), spin = mv(new THREE.Group(), { id: 'spin' });
  K.updaters.push(t => { lift.object.position.set(0, 3 + Math.sin(t * 2) * 3, 30); slide.object.position.set(20 + Math.sin(t) * 6, 2, 30); spin.object.position.set(-20, 2, 30); spin.object.rotation.y = t * 1.2; });
  return { name: 'Gym', spawn: { pos: [0, .1, 20], yaw: Math.PI }, killY: -20, mood: 'mesas', cell: 40 };
}
