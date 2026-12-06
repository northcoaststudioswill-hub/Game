// Light lines: camera-facing strokes with a bright core and a warm umber edge, the drawing
// language shared by the waveform and the ray arm. A Lines object holds a fixed set of polylines
// whose points are rewritten every frame on the CPU (a few hundred points: cheap).

import * as THREE from 'three';

const VERT = /* glsl */`
  attribute vec3 aDir;
  attribute vec4 aLine;       // side (-1/1), width (m), alpha, warmth (0 ivory .. 1 amber)
  varying float vSide; varying float vA; varying float vWarm;
  #include <fog_pars_vertex>
  void main() {
    vec3 v = normalize(cameraPosition - position);
    vec3 s = cross(normalize(aDir), v); float sl = length(s); s = sl > 1e-4 ? s / sl : vec3(0.0, 1.0, 0.0);
    vec4 mvPosition = viewMatrix * vec4(position + s * aLine.x * aLine.y * 0.5, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    vSide = aLine.x; vA = aLine.z; vWarm = aLine.w;
    #include <fog_vertex>
  }
`;
const FRAG = /* glsl */`
  uniform vec3 uIvory; uniform vec3 uGold; uniform vec3 uAmber; uniform float uTime;
  varying float vSide; varying float vA; varying float vWarm;
  #include <common>
  #include <fog_pars_fragment>
  void main() {
    float d = abs(vSide);
    float core = 1.0 - smoothstep(0.16, 0.30, d);
    float halo = exp(-d * d * 7.0) * 0.48;
    // bright core with a warm umber edge, so the line reads on pale sand as well as against the sky
    vec3 lit = mix(mix(uGold, uAmber, vWarm), uIvory * 1.15, (1.0 - 0.6 * vWarm));
    vec3 col = mix(uAmber * 0.50, lit, core);
    float a = (core + halo) * vA;
    if (a < 0.004) discard;
    gl_FragColor = vec4(col, min(a, 1.0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

export class Lines {
  constructor(counts) {
    this.counts = counts;                         // points per polyline
    const total = counts.reduce((a, b) => a + b, 0);
    this.P = new Float32Array(total * 2 * 3); this.D = new Float32Array(total * 2 * 3); this.L = new Float32Array(total * 2 * 4);
    const idx = []; let base = 0; this.starts = [];
    for (const c of counts) {
      this.starts.push(base);
      for (let i = 0; i < c - 1; i++) { const a = (base + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      base += c;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3));
    g.setAttribute('aDir', new THREE.BufferAttribute(this.D, 3));
    g.setAttribute('aLine', new THREE.BufferAttribute(this.L, 4));
    g.setIndex(idx);
    this.geo = g;
  }
  /** Point j of polyline k. */
  set(k, j, x, y, z, dx, dy, dz, w, a, warm) {
    const i = (this.starts[k] + j) * 2;
    for (let s = 0; s < 2; s++) {
      const v = i + s;
      this.P[v * 3] = x; this.P[v * 3 + 1] = y; this.P[v * 3 + 2] = z;
      this.D[v * 3] = dx; this.D[v * 3 + 1] = dy; this.D[v * 3 + 2] = dz;
      this.L[v * 4] = s ? 1 : -1; this.L[v * 4 + 1] = w; this.L[v * 4 + 2] = a; this.L[v * 4 + 3] = warm;
    }
  }
  commit() { for (const n of ['position', 'aDir', 'aLine']) this.geo.attributes[n].needsUpdate = true; }
}


export function lineMaterial() {
  const fogU = THREE.UniformsLib.fog;
  return new THREE.ShaderMaterial({
    uniforms: { uIvory: { value: new THREE.Color('#fff5e1') }, uGold: { value: new THREE.Color('#f4cd7c') }, uAmber: { value: new THREE.Color('#e0902e') }, uTime: { value: 0 },
      fogColor: fogU.fogColor, fogDensity: fogU.fogDensity, fogNear: fogU.fogNear, fogFar: fogU.fogFar },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
  });
}

/** A soft round glow sprite (camera-facing, sized by its scale). */
export function glowSprite(core = '#fff2d0', edge = '#f2b452') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color(core) }, uG: { value: new THREE.Color(edge) } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0) + vec4(position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)), 0.0, 0.0)); }',
    fragmentShader: `uniform float uA; uniform vec3 uC; uniform vec3 uG; varying vec2 vUv;
      void main() { float r = length(vUv); float a = (exp(-r * r * 26.0) + 0.35 * exp(-r * r * 5.0)) * uA; if (a < 0.004) discard;
        gl_FragColor = vec4(mix(uG, uC, exp(-r * r * 30.0)), min(a, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  }));
  m.frustumCulled = false; m.renderOrder = 31;
  return m;
}

/**
 * Ink: the same strokes, drawn solid, with a dark umber rim (lines he writes on the ground have to read
 * on pale blank ground as well as dark). core / rim: colours; uGlow lifts the core above 1 (it is light).
 */
export function inkMaterial(core = '#ffd889', rim = '#3a2414', glow = 1.6) {
  const fogU = THREE.UniformsLib.fog;
  return new THREE.ShaderMaterial({
    uniforms: { uCore: { value: new THREE.Color(core) }, uRim: { value: new THREE.Color(rim) }, uGlow: { value: glow },
      fogColor: fogU.fogColor, fogDensity: fogU.fogDensity, fogNear: fogU.fogNear, fogFar: fogU.fogFar },
    vertexShader: VERT,
    fragmentShader: /* glsl */`
      uniform vec3 uCore; uniform vec3 uRim; uniform float uGlow;
      varying float vSide; varying float vA; varying float vWarm;
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        float d = abs(vSide);
        float core = 1.0 - smoothstep(0.38, 0.55, d);
        float a = (1.0 - smoothstep(0.78, 1.0, d)) * vA;
        if (a < 0.004) discard;
        vec3 col = mix(uRim, uCore * uGlow, core);
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
  });
}
