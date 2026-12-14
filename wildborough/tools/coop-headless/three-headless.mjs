// The real three.js, with a stand-in WebGLRenderer: it draws nothing, but on request counts what each view would
// draw (meshes in the camera's frustum, triangles, instances), so a headless playtest can measure split-screen cost.
import * as T from 'three-real';
export * from 'three-real';
const fr = new T.Frustum(), m4 = new T.Matrix4(), sph = new T.Sphere();
export class WebGLRenderer {
  constructor(o = {}) { this.domElement = o.canvas; this.shadowMap = { enabled: false, type: 0, needsUpdate: false, autoUpdate: true }; this.info = { render: { calls: 0, triangles: 0 } }; this.pr = 1; this.loop = null; this.measure = false; this.stats = []; this.capabilities = { isWebGL2: true }; }
  setPixelRatio(r) { this.pr = r; } getPixelRatio() { return this.pr; } setSize(w, h) { this.w = w; this.h = h; }
  setScissorTest() {} setViewport(x, y, w, h) { this.vp = [x, y, w, h]; } setScissor() {} setAnimationLoop(fn) { this.loop = fn; } setClearColor() {} getClearColor(c) { return c; } getClearAlpha() { return 1; } setRenderTarget() {} getRenderTarget() { return null; } readRenderTargetPixels() {} clear() {} getContext() { return {}; } dispose() {} compile() {}
  render(scene, cam) {
    if (!this.measure) return;
    cam.updateMatrixWorld(); scene.updateMatrixWorld();
    fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let calls = 0, tris = 0;
    const walk = (o) => {
      if (!o.visible) return;
      if ((o.isMesh || o.isInstancedMesh || o.isSprite) && o.geometry) {
        const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
        let inside = true;
        if (o.frustumCulled !== false && !o.isInstancedMesh && g.boundingSphere) { sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); inside = fr.intersectsSphere(sph); }
        if (inside) {
          const n = (g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0)) / 3, k = o.isInstancedMesh ? o.count : 1;
          const mats = Array.isArray(o.material) ? o.material.length : 1;
          calls += mats; tris += n * k;
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(scene);
    this.stats.push({ vp: this.vp ? this.vp.slice() : null, calls, tris: Math.round(tris) });
  }
}
export class PMREMGenerator { constructor() {} fromScene() { return { texture: new T.Texture() }; } fromEquirectangular() { return { texture: new T.Texture() }; } compileEquirectangularShader() {} dispose() {} }
