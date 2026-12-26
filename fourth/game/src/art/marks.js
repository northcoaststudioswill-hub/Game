// What can be had: a paper star turns behind every small thing. Round every big one lies a ring, half pink, half green,
// and each half fills when its player stands inside. One drawing for all of them.
import * as THREE from 'three';
import { U } from './light.js';
const MAX = 96;

export function createMarks(G) {
  const g = new THREE.InstancedBufferGeometry(), at = new Float32Array(MAX * 4), st = new Float32Array(MAX * 4);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  const aAt = new THREE.InstancedBufferAttribute(at, 4).setUsage(THREE.DynamicDrawUsage), aSt = new THREE.InstancedBufferAttribute(st, 4).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aAt', aAt);
  g.setAttribute('aSt', aSt);
  g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({
    fog: false, transparent: false, side: THREE.DoubleSide, uniforms: { ...U },
    vertexShader: /* glsl */`
attribute vec4 aAt, aSt;
varying vec2 q;
varying vec4 s;
void main() {
  q = position.xy;
  s = aSt;
  vec4 p;
  if (aSt.x < .5) {
    vec3 c = aAt.xyz, v = normalize(c - cameraPosition);
    p = viewMatrix * vec4(c + v * .75, 1.);
    p.xy += q * max(aAt.w, -p.z * .030 * step(.9, aAt.w));
  } else {
    p = viewMatrix * vec4(aAt.xyz + vec3(q.x, 0., -q.y) * aAt.w, 1.);
  }
  gl_Position = projectionMatrix * p;
  if (aSt.x > .5) gl_Position.z -= .0012 * gl_Position.w;
}`,
    fragmentShader: /* glsl */`
varying vec2 q;
varying vec4 s;
uniform vec3 uP0, uP1, uLit;
uniform float uTime;
void main() {
  float r = length(q), a = atan(q.y, q.x);
  vec3 c;
  if (s.x < .5) {
    float w = .74 + .24 * cos((a + uTime * .5 + s.y) * 9.);
    if (r > w) discard;
    c = r > w - .16 ? vec3(1.) : vec3(1., .93, .62);
  } else {
    bool left = q.x < 0.;
    float full = left ? s.z : s.w;
    float dash = step(.42, fract((a + uTime * .12) / 6.2832 * 28.));
    float inner = mix(.945, .895, full);
    if (r > 1. || r < inner || abs(q.x) < .03) discard;
    if (full < .5 && dash < .5) discard;
    c = left ? uP0 : uP1;
  }
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.name = 'marks';
  function frame() {
    const list = G.loot?.placed || [], on = G.game?.state === 'playing', R = G.loot?.oursReach || 4.2;
    let n = 0;
    if (on) for (const e of list) {
      if (n >= MAX || e.gone || !e.pos || e.loose) continue;      // nothing that still flies has a star
      const d = Math.hypot(e.pos.x - G.camera.position.x, e.pos.y - G.camera.position.y, e.pos.z - G.camera.position.z), near_ = Math.min(1, Math.max(0, (d - 6) / 3.5));
      if (e.kind !== 'ours' && near_ <= 0) continue;
      const big = e.kind === 'ours', o = n * 4;
      at[o] = e.pos.x; at[o + 1] = e.pos.y + (big ? .06 : .35); at[o + 2] = e.pos.z; at[o + 3] = big ? R : .95 * near_;
      st[o] = big ? 1 : 0; st[o + 1] = o * .7;
      for (const i of [0, 1]) {
        const p = G.duo.both?.[i] || (i ? G.duo.b : G.duo.a), near = big && Math.hypot(p.pos.x - e.pos.x, p.pos.z - e.pos.z) < R && Math.abs(p.pos.y - e.pos.y) < 2.5;
        st[o + 2 + i] = near ? 1 : 0;
      }
      n++;
    }
    g.instanceCount = n;
    mesh.visible = n > 0;
    aAt.needsUpdate = aSt.needsUpdate = true;
  }
  return { mesh, frame };
}
