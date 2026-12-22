// Keeps one of every effect's material alive for good. three.js throws a shader program away when the last material using it is
// disposed, so without this every ground mark, slash and ring compiled its shader again, in the middle of a fight.
import { Group } from 'three';
const kept = [];
export function warm(scene, fx, make) {
  const lists = [fx.marks, fx.sl, fx.rg, fx.stars],
    from = lists.map((L) => L.length),
    g = new Group();
  make(g);
  lists.forEach((L, i) => L.splice(from[i]).forEach((o) => g.add(o)));
  g.position.y = -60;
  scene.add(g);
  kept.push(g);
  // drawn for a couple of frames under the floor, then only held on to
  return () => scene.remove(g);
}
