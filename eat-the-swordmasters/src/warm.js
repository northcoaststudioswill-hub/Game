// Keeps one of every effect's material alive for good. three.js throws a shader program away when the last material using it is
// disposed, so without this every ground mark, slash and ring compiled its shader again, in the middle of a fight.
// They are drawn under the floor one a frame, soon after the title is up, so that the title does not have to wait for them.
import { Group } from 'three';
const kept = [];
export function warm(scene, fx, make, later) {
  const lists = [fx.marks, fx.sl, fx.rg, fx.stars],
    from = lists.map((L) => L.length),
    g = new Group();
  make(g);
  lists.forEach((L, i) => L.splice(from[i]).forEach((o) => g.add(o)));
  g.position.y = -60;
  g.traverse((o) => (o.frustumCulled = false)); // nothing that is left out of the picture has its shader made
  const L = g.children.slice();
  L.forEach((o) => (o.visible = false));
  scene.add(g);
  kept.push(g);
  L.forEach((o, i) => later(() => (o.visible = true), 30 + i * 16));
  // and they stay until the last of them has really been drawn
  L[L.length - 1].traverse((o) => o.isMesh && (o.onAfterRender = () => later(() => scene.remove(g), 0)));
}
