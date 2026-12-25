/** The one length of rope that is lifted: it hangs between the two middle posts and swings back on its hook. */
import * as THREE from 'three';
import { cutThing, use } from '../../life/cut.js';
import { F } from '../../city/kit.js';
import { ROPE } from '../layout.js';
import { rope } from './shapes.js';

export function ropeOf(rule, g) {
  const w = ROPE.post * 2, m = use(cutThing('rule:gate', (k) => { rope(k, [0, 0.98, 0], [w, 0.98, 0], 0.1, '#f0ead8', 0.028, 8); rope(k, [0, 0.56, 0], [w, 0.56, 0], 0.07, '#3f6fb5', 0.022, 8); k.use(F.brass); for (const y of [0.98, 0.56]) for (const x of [0.03, w - 0.03]) k.at(x, y, 0, Math.PI / 2, () => k.ring(0.045, 0.014, 8, 4)); }));
  const s = new THREE.Vector3(-g.out.z, 0, g.out.x); m.position.copy(g.pos).addScaledVector(s, -ROPE.post); g.yaw = Math.atan2(-s.z, s.x); m.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), g.yaw); m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = false; g.rope = m; rule.works.group.add(m);
}
