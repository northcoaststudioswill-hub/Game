/** What the mover asks of a height map (move/field.js), for a room in the Regulator: one floor, four walls, and whatever stands or hangs at any height between. */
import { Field } from '../move/field.js';
export function shaft(space) {
  const f = Object.create(Field.prototype), n = 4, none = () => new Float32Array(n * n).fill(-9);
  return Object.assign(f, { tower: true, loose: [], skip: [], posts: [], solids: [], n, x0: space.x0, z0: space.z0, cx: 0, cz: 0, q: 0.125, high: none(), low: none(), in: new Uint8Array(n * n), flat: true,
    base: () => 0, over: () => 0, yard: () => false, street: (x, z) => space.inWalkable(x, z, 0), _i: () => -1, _at: () => -9 });
}
