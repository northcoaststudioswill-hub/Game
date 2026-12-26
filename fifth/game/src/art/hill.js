// The shadows of the hills themselves, kilometres long in a low sun. A coarse picture of the land's height is kept round the
// glider, and now and then a tiny picture is drawn from it: how much sun does each place get? (Vera)
import * as THREE from 'three';
import { U, PARS } from './light.js';
const N = 128, S = 64;                       // 128 x 128 heights, 64 m apart: four kilometres each way

export function createHill(G) {
  const h = new Float32Array(N * N), at = new Int32Array(N * N * 2).fill(1 << 30), data = new Uint16Array(N * N), base = { v: 600 };
  const tex = new THREE.DataTexture(data, N, N, THREE.RedFormat, THREE.HalfFloatType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  const size = 320, rt = [0, 1].map(() => new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }));
  const u = { uH: { value: tex }, uC: { value: new THREE.Vector2() }, uDir: { value: new THREE.Vector3() }, uHalf: { value: 3700 } };
  const scene = new THREE.Scene(), cam = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec2 q;\nvoid main() { q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`
varying vec2 q;
uniform sampler2D uH;
uniform vec2 uC;
uniform vec3 uDir;
uniform float uHalf;
float at(vec2 p) { return texture2D(uH, (p / ${S.toFixed(1)} + .5) / ${N.toFixed(1)}).r; }
void main() {
  vec2 p = uC + q * uHalf, d = normalize(uDir.xz);
  float slope = uDir.y / max(length(uDir.xz), 1e-3), h0 = at(p) + 1.5, lit = 1., t = 40.;
  for (int i = 0; i < 34; i++) {
    vec2 s = p + d * t;
    vec2 e = abs(s - uC);
    if (max(e.x, e.y) > ${(N * S / 2 - S).toFixed(1)}) break;
    float room = h0 + slope * t - at(s);
    lit = min(lit, .5 + room / (t * .05 + 5.));
    t *= 1.135;
  }
  gl_FragColor = vec4(vec3(smoothstep(0., 1., lit)), 1.);
}`,
  }));
  quad.frustumCulled = false;
  scene.add(quad);
  // hill and cloud in one picture, so that every pixel of the game asks only once
  const all = new THREE.WebGLRenderTarget(256, 256, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const v = { ...U, uHillOnly: { value: rt[0].texture }, uH: { value: tex }, uC: u.uC, uHalf: u.uHalf, uBase: { value: base.v }, uHillOn: { value: 1 } };
  const scene2 = new THREE.Scene(), quad2 = new THREE.Mesh(quad.geometry, new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, fog: false, uniforms: v,
    vertexShader: 'varying vec2 q;\nvoid main() { q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 q;\n${PARS}\nuniform sampler2D uHillOnly, uH;\nuniform vec2 uC;\nuniform float uHalf, uBase, uHillOn;
void main() {
  vec2 p = uC + q * uHalf;
  float y = texture2D(uH, (p / ${S.toFixed(1)} + .5) / ${N.toFixed(1)}).r + uBase, hill = uHillOn > .5 ? texture2D(uHillOnly, q * .5 + .5).r : 1., cloud = cloudShade(vec3(p.x, y, p.y));
  gl_FragColor = vec4(hill * cloud, hill, cloud, 1.);
}`,
  }));
  quad2.frustumCulled = false;
  scene2.add(quad2);
  let turn = 0;
  function both(r) {
    if (turn-- > 0) return;
    turn = 2;
    v.uHillOn.value = G.art.no.hillshadow ? 0 : 1;
    const was = r.getRenderTarget(), auto = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(all);
    r.render(scene2, cam);
    r.setRenderTarget(was);
    r.shadowMap.autoUpdate = auto;
    U.uHill.value = all.texture;
  }
  let k = 0, wait = 0, cx = 1e9, cz = 1e9;
  const sun = new THREE.Vector3();
  function fill(px, pz) {
    const ix = Math.round(px / S), iz = Math.round(pz / S);
    if (ix === cx && iz === cz) return false;
    cx = ix; cz = iz;
    for (let j = iz - N / 2; j < iz + N / 2; j++) for (let i = ix - N / 2; i < ix + N / 2; i++) {
      const a = ((i % N) + N) % N, b = ((j % N) + N) % N, q = b * N + a;
      if (at[q * 2] === i && at[q * 2 + 1] === j) continue;
      at[q * 2] = i; at[q * 2 + 1] = j;
      h[q] = G.land.height(i * S, j * S);
      data[q] = THREE.DataUtils.toHalfFloat(h[q] - base.v);
    }
    tex.needsUpdate = true;
    return true;
  }
  return {
    reset() { cx = cz = 1e9; at.fill(1 << 30); wait = 0; },
    draw(r, p) {
      if (wait-- > 0) { both(r); return; }
      const moved = fill(p.x, p.z);
      if (!moved && sun.distanceToSquared(U.uSun.value) < 2e-6) { wait = 6; both(r); return; }
      wait = 10;
      sun.copy(U.uSun.value);
      u.uC.value.set(cx * S, cz * S);
      u.uDir.value.copy(sun);
      k = 1 - k;
      const was = r.getRenderTarget(), auto = r.shadowMap.autoUpdate;
      r.shadowMap.autoUpdate = false;
      r.setRenderTarget(rt[k]);
      r.render(scene, cam);
      r.setRenderTarget(was);
      r.shadowMap.autoUpdate = auto;
      v.uHillOnly.value = rt[k].texture;
      U.uHillBox.value.set(cx * S, cz * S, 3700, 1);
      turn = 0;
      both(r);
    },
  };
}
