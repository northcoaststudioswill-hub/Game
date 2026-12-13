// Renderer, daylight and sky shared by the game and the lab.
// Natural daylight: warm sun, cool sky fill, image-based reflections from a painted sky.
import * as THREE from 'three';
import { GLOBAL } from './materials.js';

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
      uCloud: { value: new THREE.Color(0.93, 0.94, 0.95) }, uGlow: { value: new THREE.Color(1.0, 0.86, 0.62) }, uDrift: { value: 0 }, uFlash: { value: 0 }, uFlashDir: { value: new THREE.Vector3(0, 1, 0) } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `varying vec3 vD; uniform vec3 uSun, uZen, uHor, uGround, uCloud, uGlow, uFlashDir; uniform float uDrift, uFlash;
      void main(){ vec3 d = normalize(vD); float h = d.y;
        vec3 c = mix(uHor, uZen, pow(clamp(h, 0.0, 1.0), 0.55));
        c = mix(c, uGround, smoothstep(0.0, -0.08, h));
        float s = max(dot(d, uSun), 0.0);
        c += uGlow * (pow(s, 8.0) * 0.35 + pow(s, 600.0) * 6.0);
        // soft cloud banding, drifting; the cloud takes the hour's colour
        float cl = sin((d.x + uDrift) * 7.0 + d.z * 3.0) * sin(d.z * 5.0 - (d.x + uDrift) * 2.0);
        c = mix(c, uCloud, smoothstep(0.35, 0.9, cl) * smoothstep(0.05, 0.3, h) * 0.4);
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
