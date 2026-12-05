// Water as liquid glass: clear at the edge, then discrete depth layers of colour,
// each boundary drawn as a fine contour, with sky reflection and a sun glint.

import * as THREE from 'three';
import { WATER_Y, terrainHeight, STREAM } from './layout.js';

export function buildWater(env) {
  const { group, strata, detail } = env;
  const x0 = -36, x1 = 31, z0 = -27, z1 = 15, nx = Math.round(134 * detail), nz = Math.round(84 * detail);
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  geo.rotateX(-Math.PI / 2); geo.translate((x0 + x1) / 2, WATER_Y, (z0 + z1) / 2);
  const pos = geo.attributes.position, depth = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) depth[i] = WATER_Y - terrainHeight(pos.getX(i), pos.getZ(i));
  geo.setAttribute('aDepth', new THREE.BufferAttribute(depth, 1));
  // current: direction along the nearest stretch of the stream, and how strongly it runs (narrows run faster)
  const flow = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    let best = 1e9, w = 3;
    const segs = [];
    for (let k = 0; k < STREAM.length - 1; k++) {
      const a = STREAM[k], c = STREAM[k + 1], ex = c[0] - a[0], ez = c[1] - a[1], L2 = ex * ex + ez * ez, L = Math.sqrt(L2);
      const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / L2));
      const d = Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t);
      segs.push([d, ex / L, ez / L]);
      if (d < best) { best = d; w = a[2] + (c[2] - a[2]) * t; }
    }
    // blend the directions of nearby stretches so the current bends smoothly round the corners
    let fx = 0, fz = 0;
    for (const [d, dx, dz] of segs) { const k = Math.exp(-(d - best) / 1.6); fx += dx * k; fz += dz * k; }
    const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    flow[i * 3] = fx; flow[i * 3 + 1] = fz; flow[i * 3 + 2] = Math.max(0, 1 - best / (w + 2.5)) * (2.6 / Math.max(2.3, w));
  }
  geo.setAttribute('aFlow', new THREE.BufferAttribute(flow, 3));
  // drop triangles that are entirely dry land
  const src = geo.index.array, keep = [];
  for (let i = 0; i < src.length; i += 3) if (depth[src[i]] > -0.12 || depth[src[i + 1]] > -0.12 || depth[src[i + 2]] > -0.12) keep.push(src[i], src[i + 1], src[i + 2]);
  geo.setIndex(keep);

  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uShallow: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uDeep: { value: new THREE.Color() },
    uSky: { value: new THREE.Color('#cfe3dc') }, uLine: { value: new THREE.Color('#f3ecd8') },
    uPlayer: { value: new THREE.Vector4(0, 0, 0, 0) },
  }]);
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: true,
    vertexShader: `
      attribute float aDepth; attribute vec3 aFlow; varying float vDepth; varying vec3 vW; varying vec3 vFlow;
      #include <fog_pars_vertex>
      void main() {
        vDepth = aDepth; vW = position; vFlow = aFlow;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uSunDir; uniform vec3 uShallow; uniform vec3 uMid; uniform vec3 uDeep; uniform vec3 uSky; uniform vec3 uLine; uniform vec4 uPlayer;
      varying float vDepth; varying vec3 vW; varying vec3 vFlow;
      #include <common>
      #include <fog_pars_fragment>
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec2 p = vW.xz;
        float w1 = vn(p * 1.7 + vec2(uTime * 0.22, uTime * 0.13)), w2 = vn(p * 3.9 - vec2(uTime * 0.17, -uTime * 0.2));
        float ripple = (w1 - 0.5) * 0.030 + (w2 - 0.5) * 0.012;
        // rings around the wading player
        vec2 dp = p - uPlayer.xz; float pd = length(dp);
        float ring = sin(pd * 16.0 - uTime * 7.0) * exp(-pd * 1.6) * uPlayer.w;
        float depth = vDepth + ripple + ring * 0.02;
        if (depth < 0.0) discard;
        float d = clamp(depth / 0.44, 0.0, 1.0);
        // discrete depth strata with soft steps
        float bands = 5.0, f = d * bands, k = floor(f), fr = f - k;
        float st = (k + smoothstep(0.78, 1.0, fr)) / bands;
        vec3 col = mix(uShallow, uMid, smoothstep(0.0, 0.5, st));
        col = mix(col, uDeep, smoothstep(0.45, 1.0, st));
        float line = smoothstep(0.80, 0.90, fr) * (1.0 - smoothstep(0.93, 1.0, fr)) * step(k, bands - 1.5);
        float shore = 1.0 - smoothstep(0.0, 0.035, depth);
        float shore2 = smoothstep(0.045, 0.06, depth) * (1.0 - smoothstep(0.065, 0.085, depth)) * (0.5 + 0.5 * sin(uTime * 0.8 + p.x + p.y));
        vec3 V = normalize(cameraPosition - vW);
        vec3 N = normalize(vec3((w1 - 0.5) * 0.22 + ring * 0.25 * dp.x / (pd + 0.01), 1.0, (w2 - 0.5) * 0.22 + ring * 0.25 * dp.y / (pd + 0.01)));
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 R = reflect(-V, N);
        float glint = pow(max(dot(R, uSunDir), 0.0), 220.0) * 1.2 + pow(max(dot(R, uSunDir), 0.0), 24.0) * 0.10;
        col = mix(col, uSky, fres * 0.75);
        // the current: long fine streaks in the glass, carried downstream; strongest mid-channel, gone at the shore
        vec2 fd = normalize(vFlow.xy + 1e-4), fn = vec2(-fd.y, fd.x);
        float along = dot(p, fd), across = dot(p, fn);
        float sp = 0.35 + 0.5 * vFlow.z;
        float sv = vn(vec2(along * 0.55 - uTime * sp, across * 5.5)) * 0.65 + vn(vec2(along * 1.3 - uTime * sp * 1.4, across * 11.0 + 3.0)) * 0.35;
        float streak = smoothstep(0.62, 0.80, sv) * (1.0 - smoothstep(0.80, 0.95, sv));
        float current = streak * clamp(vFlow.z, 0.0, 1.0) * smoothstep(0.05, 0.16, depth);
        col = mix(col, uLine, current * 0.30);
        col += uLine * (line * 0.20 + shore * 0.5 + shore2 * 0.22 + abs(ring) * 0.12) + vec3(1.0, 0.95, 0.85) * glint;
        float alpha = mix(0.30, 0.88, smoothstep(0.0, 0.9, st)) + fres * 0.3 + line * 0.15 + current * 0.2 + shore * 0.3 + glint;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96) * smoothstep(0.0, 0.012, depth));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'water'; mesh.renderOrder = 5;
  group.add(mesh);
  const api = {
    mesh, level: WATER_Y,
    setPalette(c) {
      uniforms.uShallow.value.copy(c.turquoise).lerp(c.bone, 0.45);
      uniforms.uMid.value.copy(c.turquoise);
      uniforms.uDeep.value.copy(c.turquoise).multiplyScalar(0.5).lerp(c.green, 0.25);
    },
    update(dt, time, camera, player) {
      uniforms.uTime.value = time;
      if (player) {
        const wading = player.y < WATER_Y - 0.02 ? 1 : 0;
        uniforms.uPlayer.value.set(player.x, player.y, player.z, THREE.MathUtils.damp(uniforms.uPlayer.value.w, wading * Math.min(1, 0.35 + (player.speed || 0) * 0.3), 4, dt));
      }
    },
  };
  api.setPalette(strata.colors);
  api.uniforms = uniforms;
  return api;
}
