// Small things far off. A hand-sized stone at thirty metres is a few pixels and its shadow less than one, yet each is a draw
// of its own, and its shadow another. Twice a second the loose things of the valley, and the eyes of the Ouren, are looked
// over: past a distance set by a thing's own size it casts no shadow, and past ten times that it is not drawn. It goes by
// layers, not `visible`, which belongs to whoever made the thing.

import * as THREE from 'three';

const CAST = 95, SEEN = 850, p = new THREE.Vector3();                   // metres of distance for each metre of its radius

export class Small {
  /** find(): the groups to look through, asked again now and then, as some are built late. */
  constructor(find) { this.find = find; this.list = []; this.t = 0; this.again = 0; this.at = new THREE.Vector3(1e9, 0, 0); }
  _gather() {
    this.list.length = 0;
    for (const g of this.find()) g.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.frustumCulled || !o.geometry.attributes.position) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      if (o.userData.casts === undefined) o.userData.casts = o.castShadow;
      this.list.push(o);
    });
  }
  update(dt, eye) {
    // (and at once where he has been put down somewhere else)
    const far = this.at.distanceTo(eye) > 6;
    if ((this.t -= dt) > 0 && !far) return; this.t = 0.5; this.at.copy(eye);
    if (--this.again < 0 || far) { this.again = 10; this._gather(); }
    for (const o of this.list) {
      const S = o.geometry.boundingSphere, r = S.radius * o.matrixWorld.getMaxScaleOnAxis(), d = p.copy(S.center).applyMatrix4(o.matrixWorld).distanceTo(eye);
      if (o.userData.casts) o.castShadow = d < r * CAST;
      const tiny = o.userData.tiny = r >= 0.01 && d >= r * SEEN; if (tiny) o.layers.disable(0); else o.layers.enable(0);
    }
  }
}
