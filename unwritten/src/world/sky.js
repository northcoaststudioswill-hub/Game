// Sky: a quiet gradient with layered haze near the horizon, so even the air reads as strata.

import * as THREE from 'three';

export function buildSky(env) {
  const uniforms = {
    uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uTime: { value: 0 },
    uZenith: { value: new THREE.Color('#7fb2b6') }, uMid: { value: new THREE.Color('#bcd6cf') }, uHorizon: { value: new THREE.Color('#e4dcc4') },
    uSun: { value: new THREE.Color('#fff1d2') }, uNight: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; }',
    fragmentShader: `
      uniform vec3 uSunDir; uniform vec3 uZenith; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSun; uniform float uTime; uniform float uNight;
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
        // high cloud in long lenticular sheets, drawn in layers like everything else here
        if (e > 0.02) {
          vec2 uv = d.xz / (e + 0.08) * 2.4;
          uv = mat2(0.86, -0.51, 0.51, 0.86) * uv + vec2(uTime * 0.006, 0.0);
          vec2 q = vec2(uv.x * 0.30, uv.y * 1.35);
          float c = vn(q) * 0.55 + vn(q * 2.1 + 7.3) * 0.28 + vn(q * 4.3 - 2.1) * 0.17;
          float body = smoothstep(0.44, 0.64, c);
          float sheet = 0.5 + 0.5 * sin(c * 46.0);                       // thin layers inside each sheet
          float cloud = body * (0.62 + 0.38 * sheet) * smoothstep(0.03, 0.30, e);
          vec3 cc = mix(mix(uHorizon, vec3(1.0, 0.985, 0.95), 0.6), uMid, 0.18 * (1.0 - sheet));
          col = mix(col, cc, cloud * 0.62);
        }
        // night: a scatter of small stars between the cloud sheets, fainter toward the haze
        if (uNight > 0.01 && e > 0.04) {
          vec2 sp = vec2(az * 60.0, e * 95.0);
          vec2 cell = floor(sp); vec2 f = fract(sp) - 0.5;
          float hs = hash(cell);
          float star = step(0.965, hs) * smoothstep(0.16, 0.0, length(f + (vec2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5) * 0.6));
          star *= 0.6 + 0.4 * sin(uTime * (1.0 + hs * 3.0) + hs * 40.0);
          col += vec3(0.85, 0.9, 1.0) * star * uNight * smoothstep(0.04, 0.3, e) * 0.9;
        }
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
    /** The day's colours (world/daylight.js). */
    setDay(d) { uniforms.uZenith.value.copy(d.zen); uniforms.uMid.value.copy(d.mid); uniforms.uHorizon.value.copy(d.hor); uniforms.uSun.value.copy(d.sunCol).multiplyScalar(d.night > 0.5 ? 0.7 : 1); uniforms.uNight.value = d.night; },
    update(camera, time) { mesh.position.copy(camera.position); uniforms.uTime.value = time; },
  };
}
