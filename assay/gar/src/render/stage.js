// Renderer, daylight and sky shared by the game and the lab.
// Natural daylight: warm sun, cool sky fill, image-based reflections from a painted sky.
import * as THREE from 'three';
import { GLOBAL, NOISE } from './materials.js';

export const QUALITY = {
  high:   { pixelRatio: 2, shadow: 2048, aa: true, shadowType: THREE.PCFSoftShadowMap },
  mobile: { pixelRatio: 1.5, shadow: 1024, aa: true, shadowType: THREE.PCFShadowMap },
};

export function makeRenderer(q = QUALITY.high) {
  const r = new THREE.WebGLRenderer({ antialias: q.aa, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = /[?&]shaders=1/.test(location.search);   /* reading each program's log back stalls the GPU; ?shaders=1 to check them */
  r.setPixelRatio(Math.min(devicePixelRatio || 1, q.pixelRatio));
  r.setSize(innerWidth, innerHeight);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.0;
  r.shadowMap.enabled = true;
  r.shadowMap.type = q.shadowType;
  document.body.appendChild(r.domElement);
  return r;
}

// A painted sky dome: horizon haze, zenith blue, a sun glow. Used for the background and for PMREM.
export function skyMaterial(sunDir) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uSun: { value: sunDir.clone().normalize() }, uZen: { value: new THREE.Color('#5d86b8') }, uHor: { value: new THREE.Color('#cfd9d8') }, uGround: { value: new THREE.Color('#56604a') },
      uCloud: { value: new THREE.Color(0.93, 0.94, 0.95) }, uGlow: { value: new THREE.Color(1.0, 0.86, 0.62) }, uDrift: { value: 0 }, uFlash: { value: 0 }, uFlashDir: { value: new THREE.Vector3(0, 1, 0) },
      uCover: { value: 0.42 }, uStars: { value: 0 }, uHazeC: { value: new THREE.Color('#c3cfcf') }, uHazeK: { value: 0 }, uHazeH: { value: 0.1 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `varying vec3 vD; uniform vec3 uSun, uZen, uHor, uGround, uCloud, uGlow, uFlashDir; uniform float uDrift, uFlash, uCover, uStars, uHazeK, uHazeH; uniform vec3 uHazeC;
      ${NOISE}
      // the cloud layer: a flat deck overhead seen in perspective (bigger above, crowding to the horizon), three octaves
      float deck(vec2 q){ return gn(vec3(q * 0.55, 0.0)) * 0.52 + gn(vec3(q * 1.27, 3.1)) * 0.3 + gn(vec3(q * 2.9, 7.7)) * 0.18; }
      void main(){ vec3 d = normalize(vD); float h = d.y;
        vec3 c = mix(uHor, uZen, pow(clamp(h, 0.0, 1.0), 0.55));
        c = mix(c, uGround, smoothstep(0.0, -0.08, h));
        float s = max(dot(d, uSun), 0.0);
        c += uGlow * (pow(s, 8.0) * 0.35 + pow(s, 600.0) * 6.0) * (1.0 - uStars * 0.6);
        // stars, where the night is clear: one hashed cell in sixty, each its own brightness, slowly breathing
        if (uStars > 0.0) { vec3 q = d * 230.0, i = floor(q); float r = gh(i + 0.5);
          float st = step(0.976, r) * smoothstep(0.5, 0.05, length(fract(q) - 0.5)) * (0.5 + 0.9 * fract(r * 91.0));
          c += vec3(0.86, 0.9, 1.0) * st * 1.5 * uStars * smoothstep(0.04, 0.3, h) * (0.75 + 0.25 * sin(uDrift * 600.0 + r * 80.0));
          c += uGlow * smoothstep(0.99955, 0.9998, s) * 1.6 * uStars; }   /* the moon: a clean disc, not a blur */
        // clouds: shaped by the noise, lit on the side toward the sun and dark under, with a bright edge against it
        if (h > -0.02) {
          vec2 cp = d.xz / (h + 0.1) * 1.5 + vec2(uDrift * 34.0, uDrift * 13.0);
          float n = deck(cp), cov = smoothstep(1.0 - uCover, 1.0 - uCover + 0.24, n);
          if (cov > 0.001) {
            vec2 sd = normalize(uSun.xz + vec2(1e-4)) * 0.4; float n2 = deck(cp + sd);
            float lit = clamp(0.55 + (n - n2) * 3.0, 0.0, 1.0);
            vec3 cc = mix(uCloud * mix(0.62, 0.8, uCover), uCloud, lit);
            cc += uGlow * pow(s, 5.0) * (1.0 - cov) * 1.2;   /* the silver edge, toward the sun */
            c = mix(c, cc, cov * smoothstep(0.0, 0.2, h) * 0.9);
          }
        }
        // the air along the ground: near the horizon the sky goes into the same colour the far trees do, more of it the thicker the day
        if (uHazeK > 0.0) { c = mix(c, linearToOutputTexel(vec4(uHazeC, 1.0)).rgb, uHazeK * exp(-max(h, 0.0) / uHazeH)); }
        c += vec3(0.62, 0.68, 0.9) * uFlash * (0.3 + pow(max(dot(d, uFlashDir), 0.0), 5.0) * 1.3) * smoothstep(-0.02, 0.2, h);   /* lightning in the cloud, brightest where it came from */
        gl_FragColor = vec4(c, 1.0); }`,
  });
}

export function makeDaylight(renderer, scene, opts = {}) {
  const sunDir = new THREE.Vector3(...(opts.sun || [0.55, 0.78, 0.42])).normalize();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMaterial(sunDir));
  sky.frustumCulled = false;
  // environment for reflections and ambient: render the sky (plus a warm ground) into PMREM
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMaterial(sunDir)));
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(envScene, 0.02).texture; pm.dispose();
  scene.environment = env;
  scene.environmentIntensity = opts.envIntensity ?? 0.4;
  if (opts.background !== false) scene.add(sky);

  const sun = new THREE.DirectionalLight(new THREE.Color('#fff1da'), opts.sunIntensity ?? 3.2);
  sun.position.copy(sunDir).multiplyScalar(30);
  sun.castShadow = true;
  const S = opts.shadowSize ?? 6;
  sun.shadow.camera.left = -S; sun.shadow.camera.right = S; sun.shadow.camera.top = S; sun.shadow.camera.bottom = -S;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 80;
  sun.shadow.mapSize.set(opts.shadowMap ?? 2048, opts.shadowMap ?? 2048);
  sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(new THREE.Color('#d6dbe0'), new THREE.Color('#6b6446'), opts.hemi ?? 0.15);
  scene.add(hemi);
  scene.fog = new THREE.Fog(new THREE.Color('#c3cfcf'), opts.fogNear ?? 30, opts.fogFar ?? 110);
  return { sun, hemi, sky, env, sunDir, follow(target) { sun.position.copy(target).addScaledVector(sunDir, 30); sun.target.position.copy(target); } };
}

export function tick(dt) { GLOBAL.uTime.value += dt; }
