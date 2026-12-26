// render.js (tull) - fixed high camera, one low sun, hard long shadows, one material for the whole world.
import * as THREE from 'three';
import { Builder } from './shapes.js';
import { clamp, lerp } from './state.js';

// material names: [colour, surface 0 rock / 1 plate metal / 2 ribbed cable / 3 bare, glow]
export const MATS = {
  basalt: ['#575a63', 0, 0], ash: ['#6d6a66', 0, 0], hull: ['#4a505b', 1, 0], bone: ['#d2c9b6', 1, 0], steel: ['#8f98a3', 1, 0], tether: ['#b9b3a4', 1, 0],
  cable: ['#2b2e35', 2, 0], rust: ['#7d5545', 1, 0], hazard: ['#c09a48', 1, 0], glass: ['#9fb4c4', 3, .1], black: ['#1a1c21', 3, 0], cloth: ['#8a7d6c', 3, 0],
  lamp: ['#fff0cf', 3, 1.9], weld: ['#f4fbff', 3, 2.4], danger: ['#ff5a26', 3, 2], echo: ['#5fe9ff', 3, 1.8], coolant: ['#dfeaf2', 3, .5], scrap: ['#9a7a5c', 1, 0],
};
const rnd = seed => () => { seed = (seed * 16807 + 11) % 2147483647; return (seed & 0xffffff) / 0xffffff; };

// Tileable ground: rg = normal, b = albedo, a = height. Craters, pebbles, cracks; made once on the CPU.
function groundTexture(N) {
  const H = new Float32Array(N * N), A = new Float32Array(N * N), R = rnd(4711);
  const noise = (cells, amp, dst) => { const g = Float32Array.from({ length: cells * cells }, R);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * cells, v = y / N * cells, i = u | 0, j = v | 0; let fx = u - i, fy = v - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const i2 = (i + 1) % cells, j2 = (j + 1) % cells;
      dst[y * N + x] += amp * (lerp(lerp(g[j * cells + i], g[j * cells + i2], fx), lerp(g[j2 * cells + i], g[j2 * cells + i2], fx), fy) - .5); } };
  for (const [c, a] of [[4, 2.4], [9, 1.6], [21, 1], [47, .7], [110, .5]]) noise(c, a, H);
  for (const [c, a] of [[5, .3], [13, .22], [40, .16], [128, .2]]) noise(c, a, A);
  const stamp = (cx, cy, r, fn) => { const q = Math.ceil(r * 1.6); for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const d = Math.hypot(x, y) / r; if (d < 1.6) fn((((cy + y) % N + N) % N) * N + (((cx + x) % N + N) % N), d); } };
  for (let i = 0; i < 46; i++) { const r = (4 + R() ** 3 * 34) * N / 512; stamp(R() * N | 0, R() * N | 0, r, (k, d) => { const s = r * .16 * 512 / N; H[k] += d < 1 ? s * (d * d - .75) : s * .25 * Math.max(0, 1.6 - d) / .6; A[k] += d < .85 ? -.05 : d < 1.2 ? .07 : 0; }); }
  for (let i = 0; i < 900; i++) { const r = (1.3 + R() ** 2 * 4.2) * N / 512, c = (R() - .35) * .3; stamp(R() * N | 0, R() * N | 0, r, (k, d) => { if (d < 1) { H[k] += Math.sqrt(1 - d * d) * (1.4 + r * .5); A[k] += c; } }); }
  for (let i = 0; i < 16; i++) { let x = R() * N, y = R() * N, a = R() * 6.3; for (let s = 0; s < N * .4; s++) { a += (R() - .5) * .55; x += Math.cos(a); y += Math.sin(a); stamp(x | 0, y | 0, 1, (k, d) => { if (d < 1.1) { H[k] -= .7; A[k] -= .035; } }); } }
  const D = new Uint8Array(N * N * 4), at = (x, y) => H[((y + N) % N) * N + (x + N) % N], b = v => clamp(Math.round(v), 0, 255);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const nx = (at(x - 1, y) - at(x + 1, y)) * .34 * N / 512, nz = (at(x, y - 1) - at(x, y + 1)) * .34 * N / 512, l = Math.hypot(nx, 1, nz), k = (y * N + x) * 4; D[k] = b(127 + nx / l * 127); D[k + 1] = b(127 + nz / l * 127); D[k + 2] = b(128 + A[y * N + x] * 200); D[k + 3] = b(128 + H[y * N + x] * 14); }
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export function createView(canvas) {
  const phone = matchMedia('(pointer:coarse)').matches, r = new THREE.WebGLRenderer({ canvas, antialias: !phone || devicePixelRatio < 2, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.18;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0d13'); scene.fog = new THREE.Fog('#0e1119', 26, 74);
  const camera = new THREE.PerspectiveCamera(36, 1, 1, 120);
  const hemi = new THREE.HemisphereLight('#7f92bb', '#2a2630', 1.0), sun = new THREE.DirectionalLight('#ffdcae', 4.2), fill = new THREE.DirectionalLight('#7d93c8', .55);
  scene.add(hemi, sun, sun.target, fill, fill.target); sun.castShadow = true;
  const SZ = phone ? 1024 : 2048, EXT = 25, sc = sun.shadow.camera; sun.shadow.mapSize.set(SZ, SZ); Object.assign(sc, { left: -EXT, right: EXT, top: EXT, bottom: -EXT, near: 1, far: 130 }); sc.updateProjectionMatrix(); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 1.2;

  const U = { uFocus: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() }, uTex: { value: groundTexture(512) }, uTime: { value: 0 }, uLamp: { value: 1 } };
  // ---- world material: cutaway, panel lines, edge wear, dust settling on top faces
  const worldMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  worldMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; attribute float surf; varying float vGlow, vSurf; varying vec3 vW, vWN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGlow=glow; vSurf=surf; vW=(modelMatrix*vec4(transformed,1.)).xyz; vWN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vGlow, vSurf; varying vec3 vW, vWN; uniform vec3 uFocus, uCam; uniform sampler2D uTex; uniform float uLamp;
      float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { vec3 pc=uFocus+vec3(0.,.9,0.)-uCam; float L=length(pc); vec3 dir=pc/L, q=vW-uCam; float al=dot(q,dir), off=length(q-dir*al);
          if(vW.y>.9 && al<L-1.1){ float k=smoothstep(4.2,2.2,off); if(k*.86>h2(floor(gl_FragCoord.xy*.5)+.5)) discard; } }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an=abs(vWN); vec2 uv = an.y>.6 ? vW.xz : an.x>an.z ? vW.zy : vW.xy; vec4 tx=texture2D(uTex,uv*.13), t2=texture2D(uTex,uv*.031+.3);
        float g=tx.b+t2.b-1.;
        if(vSurf<.5){ diffuseColor.rgb*=1.+g*1.5+(tx.r-.5)*.9; }
        else if(vSurf<1.5){ vec2 c=uv/vec2(2.4,1.5); c.x+=.5*floor(mod(c.y,2.)); vec2 f=abs(fract(c)-.5); float ln=max(smoothstep(.487,.495,f.x),smoothstep(.478,.49,f.y));
          float tone=h2(floor(c)); vec2 rv=abs(fract(uv*vec2(3.3,1.333)+.5)-.5); float riv=step(length(rv/vec2(3.3,1.333)),.035)*step(.38,f.y);
          diffuseColor.rgb*=(.84+.26*tone)*(1.-.55*ln)*(1.+riv*.5)*(1.+g*.9);
          float rust=smoothstep(.56,.72,t2.b+.35*(tx.b-.5))*(1.-an.y*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.10,.065)*(.7+tx.b),rust*.72); }
        else if(vSurf<2.5){ diffuseColor.rgb*=.65+.6*step(.5,fract((vW.x+vW.y*1.7+vW.z)*2.2)); }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.115,.13)*(1.+g),clamp(smoothstep(.55,.95,vWN.y)*.45+smoothstep(.9,.0,vW.y)*.5,0.,1.)*step(vGlow,.01)*step(vSurf,2.5));`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor*vGlow*uLamp;');
  };
  // ---- ground
  const gmat = new THREE.MeshLambertMaterial({ color: '#6d6f78' });
  gmat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D uTex; vec4 ga,gb,gc;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        ga=texture2D(uTex,vW.xz*.085); gb=texture2D(uTex,mat2(.8,.6,-.6,.8)*vW.xz*.021); gc=texture2D(uTex,mat2(.6,-.8,.8,.6)*vW.xz*.31);
        float a=(ga.b-.5)*1.5+(gb.b-.5)*2.4+(gc.b-.5)*.9; float zone=smoothstep(.35,.65,texture2D(uTex,vW.xz*.0043+.17).a);
        diffuseColor.rgb*=mix(vec3(.92,.97,1.12),vec3(1.14,1.0,.86),zone)*(1.+a);`)
      .replace('#include <normal_fragment_maps>', `{ vec2 n1=ga.rg*2.-1., n2=gb.rg*2.-1., n3=gc.rg*2.-1.; n2=mat2(.8,-.6,.6,.8)*n2; n3=mat2(.6,.8,-.8,.6)*n3;
          vec2 n=n1*1.0+n2*.8+n3*.5; normal=normalize((viewMatrix*vec4(normalize(vec3(n.x,1.,n.y)),0.)).xyz); }`);
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), gmat); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  // ---- litter: stones, plate offcuts and bolts that wrap round the camera, so no metre of ground is empty
  const WRAP = 56, wrapGLSL = `vec4 lp=instanceMatrix*vec4(transformed,1.); vec2 o=instanceMatrix[3].xz; vec2 w=mod(o-uFocus.xz+${WRAP / 2}.,${WRAP}.)-${WRAP / 2}.+uFocus.xz; lp.xz+=w-o;`;
  const litter = (build, count, color, smin, smax, seed) => {
    const B = new Builder(); build(B); const m = new THREE.MeshLambertMaterial({ vertexColors: true }), dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    const patch = s => { s.uniforms.uFocus = U.uFocus; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uFocus;').replace('#include <project_vertex>', wrapGLSL + 'vec4 mvPosition=modelViewMatrix*lp; gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition=modelMatrix*lp;'); };
    m.onBeforeCompile = patch; dm.onBeforeCompile = patch; m.customProgramCacheKey = dm.customProgramCacheKey = () => 'litter';
    const im = new THREE.InstancedMesh(B.geometry(), m, count), R = rnd(seed), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < count; i++) { const cl = R() < .6, x = cl ? (Math.floor(R() * 14) * 4.1 + (R() + R() - 1) * 1.6) : R() * WRAP, z = cl ? (Math.floor(R() * 14) * 4.1 + (R() + R() - 1) * 1.6) : R() * WRAP, s = smin + (smax - smin) * R() ** 3; M.compose(new THREE.Vector3(x, 0, z), q.setFromEuler(e.set((R() - .5) * .5, R() * 6.3, (R() - .5) * .5)), new THREE.Vector3(s, s * (.6 + R() * .6), s)); im.setMatrixAt(i, M); im.setColorAt(i, new THREE.Color(color).multiplyScalar(.7 + R() * .7)); }
    im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.customDepthMaterial = dm; scene.add(im); return im;
  };
  litter(B => B.loft([[-.3, .8, .7], [.15, 1, .85, .05], [.62, .62, .6, -.1, .06], [.85, .2, .24, -.12]], 6, '#ffffff'), phone ? 420 : 760, '#5d6069', .05, .42, 91);
  litter(B => B.block(1.5, .16, .8, '#ffffff', { p: [0, .06, 0] }).box(.1, .3, .5, '#cccccc', { p: [.5, .15, .1] }).box(1.9, .07, .09, '#999999', { p: [-.3, .1, .62], r: [0, .5, 0] }), phone ? 60 : 110, '#7f7a72', .16, .6, 37);
  litter(B => B.cyl(.12, 1.6, 5, '#ffffff', { r: [0, 0, 1.5], p: [0, .1, 0] }).cyl(.3, .12, 6, '#bbbbbb', { p: [.7, .1, 0], r: [0, 0, 1.5] }), phone ? 40 : 80, '#8a6a55', .18, .55, 53);

  // ---- static pieces: merged per call, bevelled, with ribs, skirts and torn edges added by rule
  function piece(B, p, i) {
    const M = MATS[p.mat] || MATS.steel, R = rnd(((p.x * 73.1 + p.z * 19.7 + p.y * 7.3 + i * 3.1) * 1000 | 0) & 0xffffff || 7); for (let k = 0; k < 3; k++) R();
    const { sx = 1, sy = 1, sz = 1 } = p, e = new THREE.Euler(p.rx || 0, p.ry || 0, p.rz || 0), y = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(e), 'YXZ'), n0 = B.pos.length / 3;
    const o = { p: [p.x, p.y, p.z], r: [y.x, y.y, y.z], glow: M[2], ao: M[2] ? 0 : .26 }, col = new THREE.Color(M[0]).multiplyScalar(M[2] ? 1 : .88 + R() * .24);
    const off = (dx, dy, dz, rx = 0, ry = 0, rz = 0) => { const v = new THREE.Vector3(dx, dy, dz).applyEuler(e), q = new THREE.Quaternion().setFromEuler(e).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz))), w = new THREE.Euler().setFromQuaternion(q, 'YXZ'); return { p: [p.x + v.x, p.y + v.y, p.z + v.z], r: [w.x, w.y, w.z], glow: 0 }; };
    if (p.shape === 'rock') {
      const n = 7, j = () => .8 + R() * .4, ring = (h, k) => [h, sx / 2 * k * j(), sz / 2 * k * j(), (R() - .5) * sx * .14, (R() - .5) * sz * .14];
      B.loft([ring(-sy / 2, .92), ring(-sy * .16, 1.05), ring(sy * .14, .86), ring(sy * .36, .56), [sy / 2, sx * .13, sz * .12, (R() - .5) * sx * .2, 0]], n, col, { ...o, ao: .4 });
      if (sy > 1.4) B.loft([ring(-sy / 2, .5), ring(-sy * .2, .5), ring(sy * .05, .24)], 6, col.clone().multiplyScalar(.85), off(sx * (R() - .5) * .9, 0, sz * .42, 0, R() * 6));
    } else if (p.shape === 'cyl') {
      const n = Math.max(sx, sz) > 1.2 ? 14 : 8; B.loft([[-sy / 2, sx / 2 * .94, sz / 2 * .94], [-sy / 2 + Math.min(.1, sy * .1), sx / 2, sz / 2], [sy / 2 - Math.min(.1, sy * .1), sx / 2, sz / 2], [sy / 2, sx / 2 * .94, sz / 2 * .94]], n, col, o);
      if (!M[2] && sy > 2.5 && sx > .5) for (let k = 0; k < Math.min(6, sy / 2.2); k++) { const h = -sy / 2 + (k + .5) * sy / Math.min(6, Math.ceil(sy / 2.2)); B.loft([[h - .09, sx / 2 * 1.07, sz / 2 * 1.07], [h + .09, sx / 2 * 1.07, sz / 2 * 1.07]], n, col.clone().multiplyScalar(.72), { ...o }); }
    } else {
      B.block(sx, sy, sz, col, { ...o, bevel: Math.min(.18, .1 / Math.min(sx, sy, sz) + .02) });
      if (M[1] === 1 && sy > 1.6 && Math.max(sx, sz) > 2.2) { // wall-like: ribs, skirt, a ragged crown
        const alongX = sx >= sz, L = alongX ? sx : sz, T = alongX ? sz : sx, dark = col.clone().multiplyScalar(.62), nr = Math.min(9, Math.round(L / 2.1));
        for (let k = 0; k <= nr; k++) { const u = -L / 2 + .16 + (L - .32) * k / nr, h = sy * (.86 + R() * .16), w = .2 + R() * .12; B.block(alongX ? w : T + .3, h, alongX ? T + .3 : w, dark, off(alongX ? u : 0, (h - sy) / 2, alongX ? 0 : u)); }
        B.block(alongX ? L + .05 : T + .42, .34, alongX ? T + .42 : L + .05, dark, off(0, -sy / 2 + .17, 0));
        for (let k = 0; k < L / 1.5; k++) if (R() < .75) { const h = .15 + R() * .5, w = .4 + R() * .9; B.block(alongX ? w : T * .7, h, alongX ? T * .7 : w, R() < .5 ? dark : col, off(alongX ? (R() - .5) * (L - w) : 0, sy / 2 + h * .4, alongX ? 0 : (R() - .5) * (L - w), 0, 0, (R() - .5) * .3)); }
        for (let k = 0; k < L / 3; k++) { const side = R() < .6 ? 1 : -1, u = (R() - .5) * (L - 1.2), h = (R() - .5) * sy * .6, a = .5 + R() * .8, b = .3 + R() * .7; B.block(alongX ? a : .16, b, alongX ? .16 : a, R() < .3 ? '#6d5a50' : dark, off(alongX ? u : side * T / 2, h, alongX ? side * T / 2 : u)); }
      }
    }
    if (M[2] > 1 && p.mat !== 'danger') lights.push({ x: p.x, y: Math.max(1.4, p.y + .3), z: p.z, color: M[0], power: p.power || 26, dist: 13, owner: B });
    for (let k = n0; k < B.pos.length / 3; k++) B.surf.push(M[1]);
  }
  // ---- lamps: many candidates, a few real lights that fade to the nearest ones
  const lights = [], slots = Array.from({ length: phone ? 3 : 5 }, () => { const l = new THREE.PointLight('#fff0cf', 0, 13, 1.6); scene.add(l); return { l, src: null }; });
  function updateLights(dt) {
    const near = lights.filter(a => a.off !== true).map(a => ({ a, d: (a.x - f.x) ** 2 + (a.z - f.z) ** 2 })).filter(o => o.d < 900).sort((p, q) => p.d - q.d), pick = [];
    for (const o of near) { if (pick.length >= slots.length) break; if (!pick.some(b => (b.x - o.a.x) ** 2 + (b.z - o.a.z) ** 2 < 5)) pick.push(o.a); }
    for (const s of slots) { const keep = s.src && pick.includes(s.src); if (keep) { const i = pick.indexOf(s.src); pick.splice(i, 1); } s.keep = keep; }
    for (const s of slots) { let want = 0; if (s.keep) { want = s.src.power; s.l.position.set(s.src.x, s.src.y, s.src.z); s.l.color.set(s.src.color); s.l.distance = s.src.dist; } else if (s.l.intensity < .4 && pick.length) s.src = pick.shift(); s.l.intensity += (want * (s.src?.flick ? .85 + .3 * Math.random() : 1) - s.l.intensity) * Math.min(1, dt * 6); }
  }

  // ---- camera, sun, quality
  const f = { x: 0, z: 0 }, ray = new THREE.Raycaster(), v = new THREE.Vector3(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), dir = new THREE.Vector3(-.8, .5, -.34), sunX = new THREE.Vector3(), sunY = new THREE.Vector3();
  let trauma = 0, T = 0, ratio = Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.75), top = ratio, W = 1, H = 1, acc = 0, frames = 0, calm = 0, zoom = 1, dist = 19;
  const size = () => { W = innerWidth || 1; H = innerHeight || 1; r.setPixelRatio(ratio); r.setSize(W, H, false); camera.aspect = W / H; const tallScreen = W < H; camera.fov = tallScreen ? 44 : 36; dist = tallScreen ? 22.5 : 19; camera.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  const shade = document.createElement('div'); shade.setAttribute('aria-hidden', 'true'); shade.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,transparent 48%,rgba(4,6,12,.62) 100%)'; canvas.after(shade);

  const view = {
    scene, camera, renderer: r, U,
    setFocus(x, z, dt) { f.x = x; f.z = z; },
    setZoom(k) { zoom = k; },
    shake(a) { trauma = Math.min(1, trauma + a); },
    // h 0..24. The sun never climbs: it slides along the horizon, and "night" is planet-light.
    setHour(h) {
      const day = clamp(Math.sin((h - 5.5) / 13 * Math.PI), 0, 1) * (h > 5.5 && h < 18.5 ? 1 : 0), n = 1 - Math.min(1, day * 2.6), a = lerp(-2.55, -1.0, clamp((h - 5.5) / 13, 0, 1));
      const el = lerp(.44, .60, day); dir.set(Math.sin(a) * .87, el, Math.cos(a) * .6 - .28).normalize();
      sun.color.set('#ffb878').lerp(new THREE.Color('#ffe6c4'), day).lerp(new THREE.Color('#8fb0ea'), n); sun.intensity = lerp(4.6, 1.5, n);
      hemi.intensity = lerp(1.0, .62, n); fill.intensity = lerp(.55, .35, n); U.uLamp.value = lerp(.9, 1.35, n); scene.fog.color.set('#141620').lerp(new THREE.Color('#080b14'), n); scene.background.copy(scene.fog.color);
    },
    addLight(o) { const l = { dist: 11, power: 20, color: '#fff0cf', y: 1.6, ...o }; lights.push(l); return { set(q) { Object.assign(l, q); }, remove() { const i = lights.indexOf(l); if (i >= 0) lights.splice(i, 1); } }; },
    addStatic(pieces) {
      const B = new Builder(); B.surf = []; pieces.forEach((p, i) => piece(B, p, i)); if (!B.pos.length) return { remove() {} };
      const g = B.geometry(); g.setAttribute('surf', new THREE.Float32BufferAttribute(B.surf, 1)); const m = new THREE.Mesh(g, worldMat); m.castShadow = m.receiveShadow = true; scene.add(m);
      return { mesh: m, remove() { scene.remove(m); g.dispose(); for (let i = lights.length - 1; i >= 0; i--) if (lights[i].owner === B) lights.splice(i, 1); } };
    },
    groundAt(sx, sy) { ray.setFromCamera({ x: sx / W * 2 - 1, y: 1 - sy / H * 2 }, camera); return ray.ray.intersectPlane(plane, v) ? { x: v.x, z: v.z } : { x: f.x, z: f.z }; },
    toScreen(x, y, z) { v.set(x, y, z).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, on: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 }; },
    render(dt) {
      T += dt; trauma = Math.max(0, trauma - dt * 1.9); const s = trauma * trauma * .55, d = dist * zoom;
      camera.position.set(f.x + Math.sin(T * 71) * s, d * .80, f.z + d * .60 + Math.sin(T * 57 + 2) * s); camera.lookAt(f.x + Math.sin(T * 63) * s * .4, .6, f.z - .5); camera.rotation.z += Math.sin(T * 49) * s * .025; camera.updateMatrixWorld();
      U.uFocus.value.set(f.x, 0, f.z); U.uCam.value.copy(camera.position); U.uTime.value = T;
      // snap the shadow box to whole texels so edges do not crawl
      sunX.set(-dir.z, 0, dir.x).normalize(); sunY.crossVectors(dir, sunX).normalize(); const tx = 2 * EXT / SZ; v.set(f.x, 0, f.z - 2); const a = v.dot(sunX), b = v.dot(sunY); v.addScaledVector(sunX, Math.round(a / tx) * tx - a).addScaledVector(sunY, Math.round(b / tx) * tx - b);
      sun.target.position.copy(v); sun.position.copy(v).addScaledVector(dir, 62); fill.position.set(f.x + 6, 14, f.z + 16); fill.target.position.set(f.x, 0, f.z);
      updateLights(dt); r.render(scene, camera);
    },
    // call once a frame with the real frame time: trades pixels for smoothness
    pace(ms) {
      if (ms > 250) return; acc += ms; if (++frames < 45) return; const avg = acc / frames; acc = frames = 0;
      if (avg > 21 && ratio > .7) { ratio = Math.max(.7, ratio * .86); calm = 0; size(); } else if (avg < 17.5 && ratio < top && ++calm > 6) { ratio = Math.min(top, ratio * 1.1); calm = 0; size(); }
    },
    info: () => ({ calls: r.info.render.calls, tris: r.info.render.triangles, ratio }),
  };
  view.setHour(9); return view;
}
