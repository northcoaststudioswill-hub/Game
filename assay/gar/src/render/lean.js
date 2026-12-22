// Less to work out before each picture. Half of what hangs in the valley is put away at any time (the keep, the stack, the chamber,
// the bodies waiting their turn), and three.js works out where every piece of it is all the same, each frame. While a picture is
// being drawn, what is hidden is passed over. Asking a hidden thing where it is (getWorldPosition, its own updateMatrixWorld) is
// answered as before, and it is brought up to date in the first picture it is seen in.
import * as THREE from 'three';

let drawing = false;
THREE.Object3D.prototype.updateMatrixWorld = function (force) {
  if (this.matrixAutoUpdate) this.updateMatrix();
  if (this.matrixWorldNeedsUpdate || force) {
    if (this.matrixWorldAutoUpdate === true) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); }
    this.matrixWorldNeedsUpdate = false; force = true;
  }
  const kids = this.children; for (let i = 0, n = kids.length; i < n; i++) { const c = kids[i]; if (drawing && c.visible === false) continue; c.updateMatrixWorld(force); }
};
// a scene whose hidden parts are passed over
export function lean(scene) { const all = scene.updateMatrixWorld; scene.updateMatrixWorld = function (force) { drawing = true; try { all.call(this, force); } finally { drawing = false; } }; return scene; }
// things that never move: their places are worked out now and left. Whoever moves the group says so with settle()
export function still(grp) { grp.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }); return settle(grp); }
export function settle(grp) { grp.updateMatrix(); grp.updateMatrixWorld(true); return grp; }
