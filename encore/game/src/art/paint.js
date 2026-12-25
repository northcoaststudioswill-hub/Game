// Splashes of inside-colour, stamped into one picture that holds all five floors. Edges stay crisp because the shader cuts them, not the pixels.
import * as THREE from 'three';
import { U, ATLAS } from './ink.js';
export function createPaint(r, quality) {
  const S = { low: 1024, medium: 2048, high: 3072 }[quality] || 2048, rt = new THREE.WebGLRenderTarget(S, Math.round(S * 1.5 * ATLAS.d / ATLAS.w), { depthBuffer: false }), cam = new THREE.OrthographicCamera(0, 2, 3, 0, -1, 1), scene = new THREE.Scene(), MAX = 128, q = [];
  U.csPaint.value = rt.texture; const g = new THREE.PlaneGeometry(1, 1);
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 aS; varying vec2 v; varying vec3 c; varying float s; void main() { v = position.xy * 2.; s = aS.w; c = aS.rgb; gl_Position = projectionMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; varying vec3 c; varying float s; float h(float x) { return fract(sin(x * 91.7 + s * 13.1) * 437.5); }
    void main() { float a = atan(v.y, v.x), r = length(v), R = .42; for (int i = 1; i < 6; i++) { float f = float(i); R += (.16 / f) * sin(a * (f * 2. + 1.) + h(f) * 6.28); } float fw = max(length(vec2(dFdx(v.x), dFdy(v.y))), .004); float k = 1. - smoothstep(-fw, fw, r - R);
      for (int i = 0; i < 9; i++) { float f = float(i), t = h(f + 9.) * 6.28, d = .58 + h(f + 20.) * .34, w = .03 + .07 * h(f + 31.); k = max(k, 1. - smoothstep(-fw, fw, length(v - vec2(cos(t), sin(t)) * d) - w)); } if (k < .02) discard; gl_FragColor = vec4(c, k); }` });
  const aS = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); g.setAttribute('aS', aS); const mesh = new THREE.InstancedMesh(g, m, MAX); mesh.frustumCulled = false; scene.add(mesh); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), P = new THREE.Vector3(), Sc = new THREE.Vector3(), c = new THREE.Color(); let dirty = true;
  return {
    mesh, scene, target: rt,
    add(pos, radius = .8, color = '#e8432e') { const f = Math.round(pos.y / ATLAS.storey - .02); if (f < 0 || f > 4 || q.length > 2000) return; q.push([pos.x, pos.z, f, Math.max(.75, radius * 1.45), color, Math.random()]); U.csPaintOn.value = 1; },
    clear() { q.length = 0; dirty = true; U.csPaintOn.value = 0; },
    flush() {
      if (!q.length && !dirty) return; const old = r.getRenderTarget(), ac = r.autoClear; r.setRenderTarget(rt); if (dirty) { r.setClearColor(0x000000, 0); r.clear(); dirty = false; } r.autoClear = false;
      while (q.length) { const n = Math.min(MAX, q.length); for (let i = 0; i < n; i++) { const [x, z, f, R, h, s] = q.shift(); c.set(h); P.set((x - ATLAS.x0) / ATLAS.w + f % 2, (z - ATLAS.z0) / ATLAS.d + Math.floor(f / 2), 0); M.compose(P, Q.setFromAxisAngle(Z, s * 6.28), Sc.set(1, 1, 1)); /* rotate first, then squash to atlas units */ M.makeRotationZ(s * 6.283); M.premultiply(new THREE.Matrix4().makeScale(2 * R / ATLAS.w, 2 * R / ATLAS.d, 1)); M.setPosition(P); mesh.setMatrixAt(i, M); aS.setXYZW(i, c.r, c.g, c.b, s); } mesh.count = n; mesh.instanceMatrix.needsUpdate = aS.needsUpdate = true; r.render(scene, cam); }
      r.setRenderTarget(old); r.autoClear = ac;
    },
  };
}

// The same paint on walls and counters: flat stamps that sit on whatever upright or raised surface is close, with runs that drip down.
export function createSplats(G, max = 320) {
  const g = new THREE.PlaneGeometry(2, 2), m = new THREE.MeshLambertMaterial({ vertexColors: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(max), 1));
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSeed; varying vec3 vSp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSp = vec3(position.xy, aSeed);');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vSp; float sh(float x) { return fract(sin(x * 91.7 + vSp.z * 13.1) * 437.5); }\nvoid main() {`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 v = vSp.xy * 1.05; v.y -= .22; float a = atan(v.y, v.x), r = length(v), R = .36, wall = step(0., vSp.z); for (int i = 1; i < 6; i++) { float f = float(i); R += (.14 / f) * sin(a * (f * 2. + 1.) + sh(f) * 6.28); } float d = r - R;
        for (int i = 0; i < 7; i++) { float f = float(i), t = sh(f + 9.) * 6.28, q = .52 + sh(f + 20.) * .22; d = min(d, length(v - vec2(cos(t), sin(t)) * q) - .02 - .05 * sh(f + 31.)); }
        for (int i = 0; i < 4; i++) { float f = float(i), x = (sh(f + 50.) - .5) * .5, l = .35 + .75 * sh(f + 60.); vec2 p = v - vec2(x, 0.); p.y = p.y > 0. ? p.y : min(0., p.y + l); d = min(d, mix(9., length(p) - .028 - .018 * sh(f + 70.), wall)); } if (d > 0.) discard; csKey = -9.; }`); };
  m.customProgramCacheKey = () => 'splat'; const mesh = new THREE.InstancedMesh(g, m, max); mesh.count = 0; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.name = 'splats'; mesh.setColorAt(0, new THREE.Color('#fff')); let n = 0;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), s = new THREE.Vector3(), p = new THREE.Vector3(), o = new THREE.Vector3(), d = new THREE.Vector3(), c = new THREE.Color();
  return {
    mesh, clear() { n = 0; mesh.count = 0; },
    add(pos, radius, color) {
      const a = pos.z < -22 && Math.random() < .6 ? -1.57 + (Math.random() - .5) : Math.random() * 6.283, top = Math.random() < .5; o.set(pos.x, pos.y + .7 + Math.random() * .9, pos.z); let h; if (top) { d.set(0, -1, 0); const cx = o.x, cz = o.z; h = null; for (let k = 0; k < 6 && !h; k++) { const b = a + k * 1.05, q = 1 + (k % 3) * .75; o.set(cx + Math.cos(b) * q, pos.y + 2.3, cz + Math.sin(b) * q); h = G.physics.raycast(o, d, 2.05); if (h && (h.mover || h.normal.y < .9)) h = null; } } else { d.set(Math.cos(a), .1, Math.sin(a)); h = G.physics.raycast(o, d, 4.2); }
      if (!h || h.mover || (top ? h.normal.y < .9 : Math.abs(h.normal.y) > .25)) return; const i = n++ % max, R = Math.min(top ? .75 : 1.5, radius * (.7 + Math.random() * .5)); p.copy(h.point).addScaledVector(h.normal, h.point.z < -26.2 && !top ? .30 : .02); q.setFromUnitVectors(z, h.normal); if (!top) q.setFromRotationMatrix(M.lookAt(h.normal, o.set(0, 0, 0), d.set(0, 1, 0))); mesh.setMatrixAt(i, M.compose(p, q, s.set(R, R, 1))); mesh.setColorAt(i, c.set(color)); mesh.geometry.attributes.aSeed.setX(i, top ? -Math.random() * 9 - .1 : Math.random() * 9 + .1);
      mesh.count = Math.min(n, max); mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = mesh.geometry.attributes.aSeed.needsUpdate = true;
    },
  };
}
