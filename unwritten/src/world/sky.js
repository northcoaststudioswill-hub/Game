// Sky: a quiet gradient with layered haze near the horizon, so even the air reads as strata.

import * as THREE from 'three';

export function buildSky(env) {
  const uniforms = {
    uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uTime: { value: 0 },
    uZenith: { value: new THREE.Color('#7fb2b6') }, uMid: { value: new THREE.Color('#bcd6cf') }, uHorizon: { value: new THREE.Color('#e4dcc4') },
    uSun: { value: new THREE.Color('#fff1d2') },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; }',
    fragmentShader: `
      uniform vec3 uSunDir; uniform vec3 uZenith; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSun; uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec3 d = normalize(vDir);
        float e = d.y;
        vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.22, e));
        col = mix(col, uZenith, smoothstep(0.16, 0.85, e));
        // strata of haze: thin bands that thicken toward the horizon
        float az = atan(d.x, d.z);
        float wob = vn(vec2(az * 3.0, e * 9.0)) * 0.05 + vn(vec2(az * 9.0 + uTime * 0.004, 2.0)) * 0.02;
        float h = (e + wob) * 34.0;
        float band = smoothstep(0.35, 0.5, fract(h)) * (1.0 - smoothstep(0.75, 0.95, fract(h)));
        float amt = (1.0 - smoothstep(0.0, 0.42, e)) * (0.35 + 0.65 * hash(vec2(floor(h), 3.0)));
        col = mix(col, mix(uHorizon, vec3(1.0, 0.97, 0.9), 0.5), band * amt * 0.34);
        float s = max(dot(d, uSunDir), 0.0);
        col += uSun * (pow(s, 900.0) * 1.6 + pow(s, 28.0) * 0.20 + pow(s, 5.0) * 0.10);
        col = mix(uHorizon, col, smoothstep(-0.12, 0.0, e));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), mat);
  mesh.renderOrder = -10; mesh.frustumCulled = false; mesh.name = 'sky';
  env.group.add(mesh);
  return {
    mesh, uniforms,
    setSun(dir) { uniforms.uSunDir.value.copy(dir); },
    update(camera, time) { mesh.position.copy(camera.position); uniforms.uTime.value = time; },
  };
}
