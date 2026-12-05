// The river surface: flowing ripples, depth colour from the bed beneath, foam where it runs shallow
// over the ford and round stones, a sky reflection by fresnel. Splash rings are fed by the game.
import * as THREE from 'three';
import { NOISE, GLOBAL } from '../render/materials.js';
import { RIVER, height } from './terrain.js';

export function buildWater(opts = {}) {
  const len = opts.len ?? 150, seg = opts.seg ?? 300;
  const P = [], D = [], I = [];
  const across = 14;
  for (let i = 0; i <= seg; i++) {
    const x = -len / 2 + (i / seg) * len, c = RIVER.center(x), hw = RIVER.half(x) + 1.2;
    for (let j = 0; j <= across; j++) {
      const z = c - hw + (j / across) * hw * 2;
      P.push(x, RIVER.level, z);
      D.push(RIVER.level - height(x, z));
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < across; j++) {
    const a = i * (across + 1) + j, b = a + 1, c = a + across + 1, d = c + 1;
    I.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('depth', new THREE.Float32BufferAttribute(D, 1));
  g.setIndex(I);
  g.computeVertexNormals();
  const splashes = []; for (let i = 0; i < 8; i++) splashes.push(new THREE.Vector4(0, 0, -99, 0));
  const uniforms = {
    ...GLOBAL,
    uSun: { value: new THREE.Vector3(0.55, 0.78, 0.42).normalize() },
    uSky: { value: new THREE.Color('#9fb8cf') }, uGlint: { value: new THREE.Vector4(1.0, 0.93, 0.8, 0.25) }, uDeep: { value: new THREE.Color('#1d3b3c') }, uShallow: { value: new THREE.Color('#3f5f55') },
    uSplash: { value: splashes },
  };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, uniforms]),
    vertexShader: `
      attribute float depth; varying float vDepth; varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vDepth = depth; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
        vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uSun, uSky, uDeep, uShallow; uniform vec4 uSplash[8], uGlint;
      varying float vDepth; varying vec3 vW;
      #include <fog_pars_fragment>
      ${NOISE}
      void main(){
        vec3 p = vW; float t = uTime;
        // flow runs east; ripples stretch along it, faster in the deep channel
        float sp = mix(0.6, 1.6, smoothstep(0.1, 0.8, vDepth));
        vec2 q = vec2(p.x * 0.6 - t * sp, p.z * 1.4);
        float e = 0.08;
        float h0 = gf(vec3(q, t * 0.3)), hx = gf(vec3(q + vec2(e, 0.0), t * 0.3)), hz = gf(vec3(q + vec2(0.0, e), t * 0.3));
        float h1 = gn(vec3(p.x * 3.0 - t * sp * 2.0, p.z * 4.0, t)), h1x = gn(vec3((p.x + 0.03) * 3.0 - t * sp * 2.0, p.z * 4.0, t));
        vec3 n = normalize(vec3((h0 - hx) * 2.2 + (h1 - h1x) * 0.6, 1.0, (h0 - hz) * 2.2));
        // splash rings
        float ring = 0.0;
        for (int i = 0; i < 8; i++) {
          vec4 s = uSplash[i]; float age = t - s.z; if (age < 0.0 || age > 1.6) continue;
          float d = length(p.xz - s.xy), r = age * 1.4;
          float w = exp(-abs(d - r) * 9.0) * (1.0 - age / 1.6) * s.w;
          ring += w; n.xz += normalize(p.xz - s.xy + 1e-4) * w * 0.6;
        }
        n = normalize(n);
        vec3 V = normalize(cameraPosition - p);
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
        vec3 body = mix(uShallow, uDeep, smoothstep(0.05, 0.9, vDepth));
        vec3 R = reflect(-V, n);
        vec3 sky = mix(uSky * 0.8, uSky * 1.15, clamp(R.y, 0.0, 1.0));
        float spec = pow(max(dot(R, uSun), 0.0), 220.0) * 6.0 + pow(max(dot(R, uSun), 0.0), 18.0) * uGlint.w;
        vec3 col = mix(body, sky, fres) + uGlint.rgb * spec;
        // foam: where it runs thin over the bar, at the banks, and in the rings
        float foamN = gf(vec3(p.x * 2.5 - t * sp * 1.2, p.z * 3.0, t * 0.5));
        float foam = smoothstep(0.035, 0.0, vDepth) * 0.8 + smoothstep(0.2, 0.08, vDepth) * smoothstep(0.7, 0.82, foamN) * 0.45 + ring * 0.8;
        col = mix(col, vec3(0.9, 0.92, 0.9), clamp(foam, 0.0, 1.0) * 0.75);
        float alpha = clamp(0.16 + smoothstep(0.05, 0.7, vDepth) * 0.72 + fres * 0.35 + foam * 0.5 + spec, 0.0, 0.96);
        alpha *= smoothstep(-0.02, 0.03, vDepth);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  // the shader keeps references to the merged uniforms
  const U = mat.uniforms;
  U.uTime = GLOBAL.uTime;
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 2;
  let k = 0;
  return {
    mesh,
    splash(x, z, strength = 1) { U.uSplash.value[k % 8].set(x, z, GLOBAL.uTime.value, strength); k++; },
    setSun(dir) { U.uSun.value.copy(dir).normalize(); },
    // what the river shows of the hour: the sky it reflects, and the colour and spread of the sun on it
    setSky(sky, glint, spread = 0.25) { U.uSky.value.set(sky); const c = new THREE.Color(glint); U.uGlint.value.set(c.r, c.g, c.b, spread); },
  };
}
