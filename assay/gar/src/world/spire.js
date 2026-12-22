// What the Sun Spire is made of, for the hub (game/hub.js): the sky in its windows, the arches over the ring, the polished
// floor that gives the wall back, moonlight, the glow round a lamp, old plaster.
// Canon: windows full of sky; a cloud sea; lesser spires in the cloud, with gold rings of lit windows; the lower rings and
// their lamps going down. How any of it is drawn, the arches, the inlay of the floor and the carpet are OURS.
import * as THREE from 'three';
import { NOISE } from '../render/materials.js';

const lcg = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const pic = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---------------------------------------------------------------- the night outside
// One wide picture that meets itself at the ends. It is hung at no distance at all: each window shows the part of it that lies
// the way you are looking, so the sky holds still and the windows slide across it as he walks.
function nightPicture() {
  const t = pic(2048, 512, (g, W, H) => {
    const rnd = lcg(91), wrap = (x, r, f) => { f(x); if (x < r) f(x + W); if (x > W - r) f(x - W); };
    const q = g.createLinearGradient(0, 0, 0, H); for (const [k, c] of [[0, '#070c1e'], [0.26, '#101b3a'], [0.44, '#22315a'], [0.55, '#46507a'], [0.61, '#7a7388'], [0.64, '#8d7f88']]) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(0, 0, W, H);
    // the band of the far stars, then the near ones
    for (let i = 0; i < 90; i++) { const k = rnd(), x = k * W, y = H * (0.2 + 0.12 * Math.sin(k * Math.PI * 2 + 1)) + (rnd() - 0.5) * 70, r = 24 + rnd() * 60; wrap(x, r, (X) => { const b = g.createRadialGradient(X, y, 0, X, y, r); b.addColorStop(0, 'rgba(150,166,220,.045)'); b.addColorStop(1, 'rgba(150,166,220,0)'); g.fillStyle = b; g.fillRect(X - r, y - r, r * 2, r * 2); }); }
    for (let i = 0; i < 620; i++) { const y = rnd() ** 1.25 * H * 0.54, big = rnd() < 0.05, a = (0.2 + rnd() * 0.7) * (1 - y / (H * 0.6)); g.fillStyle = `rgba(${rnd() < 0.2 ? '255,226,190' : '226,234,255'},${a})`; const s = big ? 2.2 : 0.8 + rnd() * 0.7; g.fillRect(rnd() * W, y, s, s); }
    // the moon, and the light it lays on the air
    { const x = W * 0.36, y = H * 0.17, b = g.createRadialGradient(x, y, 8, x, y, 150); b.addColorStop(0, 'rgba(210,224,255,.5)'); b.addColorStop(0.2, 'rgba(180,200,250,.16)'); b.addColorStop(1, 'rgba(160,180,240,0)'); g.fillStyle = b; g.fillRect(x - 150, y - 150, 300, 300);
      g.fillStyle = '#f2f4ff'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.fillStyle = 'rgba(150,162,200,.35)'; for (const [a, c, r] of [[-4, -3, 4], [4, 2, 3], [-1, 6, 2.6]]) { g.beginPath(); g.arc(x + a, y + c, r, 0, 7); g.fill(); } }
    const bank = (y, amp, n, top, body, seed) => { const r2 = lcg(seed), pts = []; for (let i = 0; i < n; i++) pts.push([r2() * W, r2(), 9 + r2() ** 2 * 34]);
      for (const [x, k, r] of pts) wrap(x, r * 2.2, (X) => { const cy = y + (k - 0.5) * amp, b = g.createRadialGradient(X, cy - r * 0.32, r * 0.08, X, cy, r); b.addColorStop(0, top); b.addColorStop(0.55, body); b.addColorStop(1, body.replace(/[\d.]+\)$/, '0)')); g.fillStyle = b; g.save(); g.translate(X, cy); g.scale(2.1, 0.62); g.translate(-X, -cy); g.fillRect(X - r, cy - r, r * 2, r * 2); g.restore(); }); };
    const sea = (y, h, c) => { const q = g.createLinearGradient(0, y - h * 0.35, 0, y + h); q.addColorStop(0, c.replace('A', '0')); q.addColorStop(0.35, c.replace('A', '.85')); q.addColorStop(1, c.replace('A', '.6')); g.fillStyle = q; g.fillRect(0, y - h * 0.35, W, h * 1.35); };
    const spire = (x, w, top, foot, tone, lit) => wrap(x, w * 2, (X) => { const L = foot - top, body = g.createLinearGradient(0, top, 0, foot); body.addColorStop(0, tone); body.addColorStop(0.72, tone); body.addColorStop(1, tone + '00'); const half = (k) => w * (0.05 + 0.45 * k ** 1.35);
      g.fillStyle = body; g.beginPath(); g.moveTo(X, top - L * 0.12); for (let k = 0; k <= 1; k += 0.05) g.lineTo(X + half(k), top + L * k); for (let k = 1; k >= 0; k -= 0.05) g.lineTo(X - half(k), top + L * k); g.fill();
      const m = g.createLinearGradient(X - w / 2, 0, X + w / 2, 0); m.addColorStop(0, 'rgba(170,190,240,.3)'); m.addColorStop(0.4, 'rgba(170,190,240,0)'); m.addColorStop(1, 'rgba(4,6,16,.4)'); g.fillStyle = m; g.fill();
      for (let r = 1; r < 7; r++) { const k = r / 8, y = top + L * k, hw = half(k) * 1.5; g.fillStyle = tone; g.beginPath(); g.ellipse(X, y, hw, hw * 0.16 + 1, 0, 0, 7); g.fill(); g.strokeStyle = `rgba(255,206,120,${0.6 * lit})`; g.lineWidth = 1; g.beginPath(); g.ellipse(X, y, hw, hw * 0.16 + 1, 0, 0, Math.PI); g.stroke();
        for (let i = 0; i < hw / 1.7; i++) if (rnd() < 0.62) { const a = rnd() * Math.PI; g.fillStyle = `rgba(255,${196 + rnd() * 40 | 0},${120 + rnd() * 50 | 0},${Math.min(1, (0.6 + rnd() * 0.5) * lit)})`; g.fillRect(X + Math.cos(a) * hw * 0.97, y + Math.sin(a) * (hw * 0.16 + 1) - 2.6, 1.6, 2.2); } } });
    sea(H * 0.61, 40, 'rgba(66,70,104,A)'); bank(H * 0.605, 18, 150, 'rgba(150,152,186,.34)', 'rgba(84,88,126,.2)', 3);
    spire(W * 0.12, 60, H * 0.36, H * 0.68, '#3a4468', 0.6); spire(W * 0.55, 44, H * 0.42, H * 0.68, '#46507a', 0.5); spire(W * 0.9, 50, H * 0.4, H * 0.68, '#414b72', 0.55);
    sea(H * 0.66, 46, 'rgba(54,59,94,A)'); bank(H * 0.655, 22, 170, 'rgba(164,168,204,.4)', 'rgba(74,80,120,.26)', 11);
    spire(W * 0.3, 104, H * 0.28, H * 0.78, '#232b4a', 1); spire(W * 0.735, 88, H * 0.33, H * 0.78, '#28304f', 1);
    sea(H * 0.735, 50, 'rgba(42,47,80,A)'); bank(H * 0.73, 26, 190, 'rgba(158,164,206,.42)', 'rgba(60,66,106,.3)', 23);
    // the lower rings: terraces going down, a lamp at every door
    for (let k = 0; k < 6; k++) { const y = H * (0.79 + k * 0.037), d = 1 - k * 0.1; g.fillStyle = ['#2a2f4a', '#242840', '#1e2238', '#191c30', '#141728', '#0f1220'][k]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 32) g.lineTo(x, y + Math.sin(x / W * Math.PI * 4 + k * 0.6) * 5); g.lineTo(W, H); g.fill();
      g.fillStyle = 'rgba(150,160,210,.22)'; for (let x = 0; x < W; x += 4) g.fillRect(x, y + Math.sin(x / W * Math.PI * 4 + k * 0.6) * 5, 4, 1);
      for (let i = 0; i < W / 9; i++) { if (rnd() < 0.42) continue; const x = i * 9 + rnd() * 5, y1 = y + Math.sin(x / W * Math.PI * 4 + k * 0.6) * 5 + 5 + rnd() * 9; g.fillStyle = `rgba(255,${184 + rnd() * 50 | 0},${104 + rnd() * 56 | 0},${(0.3 + rnd() * 0.65) * d})`; g.fillRect(x, y1, 1.6 + k * 0.2, 2 + k * 0.25); if (rnd() < 0.12) { const b = g.createRadialGradient(x, y1, 0, x, y1, 9); b.addColorStop(0, 'rgba(255,190,110,.4)'); b.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = b; g.fillRect(x - 9, y1 - 9, 18, 18); } } }
    bank(H * 0.795, 16, 60, 'rgba(120,126,168,.2)', 'rgba(64,70,108,.12)', 41);
  });
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
let night = null;
// side: a window in a wall that runs the other way (the ends of the ring)
export function nightMaterial(side = false) {
  night = night || nightPicture();
  const m = new THREE.MeshBasicMaterial({ map: night, toneMapped: false });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWw; varying vec2 vWu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWw = (modelMatrix * vec4(position, 1.0)).xyz; vWu = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWw; varying vec2 vWu;').replace('#include <map_fragment>', `
      vec3 wd = vWw - cameraPosition; ${side ? 'wd = vec3(wd.z, wd.y, wd.x);' : ''} float dz = max(abs(wd.z), 0.2);
      vec2 nu = vec2(wd.x / dz * 0.75 + ${side ? '0.31' : '0.06'}, 0.47 + clamp(wd.y / dz, -0.62, 0.62) * 1.5);
      nu.y = 0.47 + (nu.y - 0.47) / (1.0 + abs(nu.y - 0.47) * 0.75);
      vec3 sky = texture2D(map, vec2(nu.x, clamp(nu.y, 0.01, 0.99))).rgb;
      // old glass: a slow wave in it, a sheen across it, and the dark of the reveal round its edge
      vec2 ed = min(vWu, 1.0 - vWu); float rim = smoothstep(0.0, 0.16, ed.x) * smoothstep(0.0, 0.05, ed.y);
      float sheen = 1.0 - smoothstep(0.0, 0.1, abs(fract(vWu.x * 0.7 + vWu.y * 0.55 + wd.x * 0.05) - 0.5) - 0.05);
      diffuseColor.rgb = sky * mix(0.45, 1.0, rim) + vec3(0.05, 0.07, 0.11) * sheen * 0.5;`);
  };
  m.customProgramCacheKey = () => 'spire-night' + (side ? 's' : ''); return m;
}

// ---------------------------------------------------------------- over the gilt course: a blind arch to each bay, going up into the dark
export function archTexture(px) {
  const t = pic(px, px * 1.5 | 0, (g, W, H) => { const rnd = lcg(19), S = W / 512;
    g.fillStyle = '#e2dbce'; g.fillRect(0, 0, W, H);
    for (let r = 0; r < 9; r++) for (let k = -1; k < 5; k++) { const x = (k + (r % 2) * 0.5) * W / 4, y = r * H / 9; g.fillStyle = `rgba(${rnd() < 0.5 ? '120,120,140' : '170,146,110'},${rnd() * 0.12})`; g.fillRect(x, y, W / 4, H / 9); g.fillStyle = 'rgba(70,64,62,.3)'; g.fillRect(x, y, 1.5 * S, H / 9); g.fillRect(x, y, W / 4, 1.5 * S); }
    // the arch: a moulded edge round a field a little sunk, a keystone, rays in the head of it
    const cx = W / 2, R = W * 0.36, sy = H * 0.7, arch = (d) => { g.beginPath(); g.moveTo(cx - R - d, H); g.lineTo(cx - R - d, sy); g.arc(cx, sy, R + d, Math.PI, 0); g.lineTo(cx + R + d, H); };
    arch(26 * S); g.fillStyle = 'rgba(66,58,56,.5)'; g.fill(); arch(23 * S); g.fillStyle = '#efe8da'; g.fill(); arch(12 * S); g.fillStyle = 'rgba(96,86,80,.6)'; g.fill(); arch(9 * S); g.fillStyle = '#c9a357'; g.fill(); arch(4 * S); g.fillStyle = 'rgba(60,48,40,.85)'; g.fill();
    arch(0); const q = g.createLinearGradient(0, sy - R, 0, H); q.addColorStop(0, '#8f887e'); q.addColorStop(0.35, '#b9b1a4'); q.addColorStop(1, '#cfc7b9'); g.fillStyle = q; g.fill();
    g.save(); arch(0); g.clip(); for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12, c = Math.cos(a), s = Math.sin(a); for (const [d, col, w] of [[2, 'rgba(58,50,46,.55)', 5], [0, '#d8cfbf', 4]]) { g.strokeStyle = col; g.lineWidth = w * S; g.beginPath(); g.moveTo(cx + c * R * 0.3 + d * S, sy + s * R * 0.3 + d * S); g.lineTo(cx + c * R * 0.93 + d * S, sy + s * R * 0.93 + d * S); g.stroke(); } }
    g.fillStyle = '#c9a357'; g.beginPath(); g.arc(cx, sy, R * 0.22, Math.PI, 0); g.fill(); g.fillRect(cx - R, sy, R * 2, 5 * S); g.fillStyle = 'rgba(50,40,34,.5)'; g.fillRect(cx - R, sy + 5 * S, R * 2, 5 * S); g.restore();
    g.fillStyle = '#d9b25a'; g.beginPath(); g.moveTo(cx - 13 * S, sy - R + 6 * S); g.lineTo(cx + 13 * S, sy - R + 6 * S); g.lineTo(cx + 19 * S, sy - R - 32 * S); g.lineTo(cx - 19 * S, sy - R - 32 * S); g.fill();
    // it goes up out of the lamps' reach
    const up = g.createLinearGradient(0, H, 0, 0); for (const [k, a] of [[0, 0.3], [0.16, 0.42], [0.4, 0.68], [0.65, 0.9], [1, 1]]) up.addColorStop(k, `rgba(16,16,30,${a})`); g.fillStyle = up; g.fillRect(0, 0, W, H);
  }); t.wrapS = THREE.RepeatWrapping; return t;
}

// ---------------------------------------------------------------- the floor: marble slabs with a dark lozenge where four meet, polished
function floorTexture(px) {
  const t = pic(px, px, (g, W) => { const rnd = lcg(33), n = 3, s = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * s, y = j * s, k = rnd(); g.fillStyle = `rgb(${206 + k * 22 | 0},${203 + k * 20 | 0},${200 + k * 16 | 0})`; g.fillRect(x, y, s, s); g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip();
      for (let v = 0; v < 6; v++) { let a = x + rnd() * s, b = y - 4; const lean = (rnd() - 0.5) * 2.4; g.strokeStyle = `rgba(${rnd() < 0.3 ? '150,124,86' : '104,106,126'},${0.07 + rnd() * 0.2})`; g.lineWidth = W / 1024 * (0.8 + rnd() * 3); g.beginPath(); g.moveTo(a, b); while (b < y + s + 6) { b += s * 0.07; a += s * 0.07 * (lean + (rnd() - 0.5) * 2); g.lineTo(a, b); } g.stroke(); } g.restore();
      g.fillStyle = 'rgba(84,80,84,.55)'; g.fillRect(x, y, s, W / 700); g.fillRect(x, y, W / 700, s); }
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = i * s, y = j * s, r = s * 0.115; g.fillStyle = 'rgba(214,176,96,.95)'; g.beginPath(); g.moveTo(x, y - r * 1.16); g.lineTo(x + r * 1.16, y); g.lineTo(x, y + r * 1.16); g.lineTo(x - r * 1.16, y); g.fill(); g.fillStyle = '#4a4e60'; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// The wall in it is one picture, taken once when the set is built (see mirror()): the floor works out where each glance would
// come off it and strike the wall, and looks there. No second drawing of the ring, ever. The people are four soft posts.
export function floorMaterial(px, o) {
  const m = new THREE.MeshStandardMaterial({ map: floorTexture(px), roughness: 0.5, metalness: 0 });
  const u = m.userData.u = { uRef: { value: null }, uRefBox: { value: new THREE.Vector4(o.x0, o.x1, o.wall, o.tall) }, uWho: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uRefOn: { value: 0 } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWf = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWf; uniform sampler2D uRef; uniform vec4 uRefBox, uWho[4]; uniform float uRefOn;')
      .replace('#include <opaque_fragment>', `
      vec3 rv = normalize(vWf - cameraPosition); float cosv = clamp(-rv.y, 0.0, 1.0); rv.y = -rv.y;
      if (uRefOn > 0.5 && rv.z < -0.02) {
        float rt = (uRefBox.z - vWf.z) / rv.z; vec3 rh = vWf + rv * rt; float fy = rh.y / uRefBox.w;
        vec3 rc = texture2D(uRef, vec2((rh.x - uRefBox.x) / (uRefBox.y - uRefBox.x), clamp(fy, 0.0, 0.99)), min(4.0, rt * 0.85)).rgb * (1.0 - smoothstep(0.7, 1.0, fy));
        for (int i = 0; i < 4; i++) { if (uWho[i].z <= 0.0) continue;
          vec2 rd = normalize(rv.xz), to = uWho[i].xy - vWf.xz; float al = dot(to, rd), off = abs(to.x * rd.y - to.y * rd.x), h = al / max(length(rv.xz), 1e-3) * rv.y, H = uWho[i].z;
          float soft = 0.03 + h * 0.09, wide = 0.17 + 0.09 * smoothstep(0.2, 0.75, h / H) - 0.15 * smoothstep(0.8, 0.88, h / H);
          float in1 = step(0.0, al) * (1.0 - smoothstep(wide - soft, wide + soft, off)) * (1.0 - smoothstep(H - soft, H + soft, h));
          vec3 pc = mix(vec3(0.2), uWho[i].w > 1.5 ? mix(mix(vec3(0.03), vec3(0.24, 0.235, 0.23), smoothstep(0.1, 0.3, h)), mix(vec3(0.05, 0.06, 0.12), vec3(0.5, 0.34, 0.14), smoothstep(1.52, 1.62, h)), smoothstep(1.2, 1.32, h)) : vec3(0.09, 0.09, 0.11), 0.95); rc = mix(rc, pc, in1 * 0.8); }
        float vein = dot(diffuseColor.rgb, vec3(0.333)); outgoingLight = mix(outgoingLight, rc, min(0.8, 0.2 + 0.95 * pow(1.0 - cosv, 2.6)) * (0.7 + 0.35 * vein));
      }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'spire-floor'; return m;
}
// It is taken in plain colours, unlit (`ring` alone, no lamps): lit, every material in the hub would have been compiled twice.
export function mirror(renderer, ring, mat, o) {
  const rt = new THREE.WebGLRenderTarget(o.small ? 1024 : 2048, o.small ? 128 : 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const cam = new THREE.OrthographicCamera(-(o.x1 - o.x0) / 2, (o.x1 - o.x0) / 2, o.tall / 2, -o.tall / 2, 0.01, 1.5); cam.position.set((o.x0 + o.x1) / 2, o.tall / 2, o.wall + 1.1); cam.updateMatrixWorld(true);
  const take = () => { const flat = new Map(), was = [], target = renderer.getRenderTarget(); ring.updateMatrixWorld(true);
    ring.traverse(m => { if (!m.isMesh) return; const a = m.material; was.push([m, a]); if (a.isMeshBasicMaterial && a.map !== night) return;
      if (!flat.has(a)) { const b = new THREE.MeshBasicMaterial({ toneMapped: false }); if (a.map === night && night) b.color.set('#25325c'); else { b.color.copy(a.color).multiplyScalar(0.3); b.map = a === mat ? null : a.map; b.vertexColors = a.vertexColors; } flat.set(a, b); } m.material = flat.get(a); });
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(ring, cam); renderer.setRenderTarget(target); for (const [m, a] of was) m.material = a; for (const b of flat.values()) b.dispose(); };
  take(); renderer.domElement.addEventListener('webglcontextrestored', () => setTimeout(take, 60));   // a phone that lost its graphics comes back with this empty
  mat.userData.u.uRef.value = rt.texture; mat.userData.u.uRefOn.value = 1; return rt;
}

// ---------------------------------------------------------------- light you can see
export const glowTexture = () => pic(128, 128, (g, W) => { const q = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); for (const [k, a] of [[0, 1], [0.12, 0.62], [0.3, 0.27], [0.55, 0.09], [0.8, 0.02], [1, 0]]) q.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, W, W); });
export const glow = (map, color, opacity) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
// a window's shape on the floor: panes, soft at the edges, going out as it goes
export const paneTexture = (bars = [0.33, 0.66]) => pic(128, 256, (g, W, H) => { g.filter = 'blur(3px)'; const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.6, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(12, 8, W - 24, H - 16); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.9)'; g.fillRect(W / 2 - 4, 0, 8, H); for (const b of bars) g.fillRect(0, b * H - 4, W, 8); });
export const shaftTexture = () => pic(64, 128, (g, W, H) => { const a = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / (W - 1), v = y / (H - 1), i = (y * W + x) * 4; a.data[i] = a.data[i + 1] = a.data[i + 2] = 255; a.data[i + 3] = 255 * Math.sin(u * Math.PI) ** 1.4 * (1 - v) ** 1.3 * Math.min(1, v * 12); } g.putImageData(a, 0, 0); });
// four corners in the world, one face
export const quad = (a, b, c, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); return g; };

// ---------------------------------------------------------------- his room
// old lime plaster, laid on by hand: the trowel in it, cracks, the smoke of a lamp gathered high up
export function plaster(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: o.color || '#8d8272', roughness: 0.96 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPw = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPw;\n${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p = vPw; float big = gf(p * 0.9), mid = gf(p * vec3(3.0, 5.0, 3.0)), tr = gn(vec3((p.x + p.z) * 5.0 + p.y * 3.0, p.y * 14.0 - (p.x + p.z) * 4.0, 1.0)), px = fwidth(p.x) + fwidth(p.y) + fwidth(p.z);
        diffuseColor.rgb *= 0.74 + big * 0.36 + (mid - 0.5) * 0.2 + (tr - 0.5) * 0.12;
        float ck = abs(gn(p * 1.7 + 9.0) + 0.35 * gn(p * 7.0) - 0.62); diffuseColor.rgb *= 1.0 - (1.0 - smoothstep(0.003, 0.008 + px * 1.2, ck)) * smoothstep(0.5, 0.7, gf(p * 0.7 + 4.0)) * 0.5;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.5, 0.42, 0.36), smoothstep(2.3, 4.0, p.y + (big - 0.5) * 0.9) * 0.8 + (1.0 - smoothstep(0.0, 0.5, p.y)) * 0.35); }`); };
  m.customProgramCacheKey = () => 'spire-plaster'; return m;
}
export const carpetTexture = () => pic(384, 280, (g, W, H) => { const rnd = lcg(7); g.fillStyle = '#5c2230'; g.fillRect(0, 0, W, H); const line = (d, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(d, d, W - d * 2, H - d * 2); };
  line(6, 12, '#2c2740'); line(17, 3, '#c49a4c'); line(34, 20, '#43203a'); line(48, 3, '#c49a4c');
  for (let x = 34; x < W - 20; x += 24) for (const y of [34, H - 34]) { g.fillStyle = '#c08e4a'; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-4, -4, 8, 8); g.restore(); } for (let y = 58; y < H - 40; y += 24) for (const x of [34, W - 34]) { g.fillStyle = '#c08e4a'; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-4, -4, 8, 8); g.restore(); }
  g.translate(W / 2, H / 2); g.scale(1.25, 1); for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 2 ? '#b98a45' : '#7c3540'; g.beginPath(); g.moveTo(-6, 26); g.lineTo(6, 26); g.lineTo(0, i % 2 ? 70 : 54); g.fill(); } g.fillStyle = '#c49a4c'; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); g.fillStyle = '#5c2230'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 5200; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.16)' : 'rgba(255,220,190,.06)'; g.fillRect(rnd() * W, rnd() * H, 1, 2); } });

// wood with its grain along the length of each piece (grain() lays the coordinates; hub.js box and cyl call it), waxed where hands go
export function wood(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: o.color || '#6a4830', roughness: o.rough ?? 0.6 }); m.userData.grain = true;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGr = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vGr; float wGr = 0.0;\n${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 q = vGr; float px = fwidth(q.y), near = 1.0 - smoothstep(0.004, 0.02, px), wv = gn(vec3(q.x * 1.3, q.y * 3.0, 4.0)) * 0.09, a = q.y + wv;
        float ring = 0.5 + 0.5 * sin(a * 150.0 + gn(vec3(q.x * 0.9, a * 7.0, 2.0)) * 9.0), fib = gn(vec3(q.x * 9.0, a * 330.0, 1.0)), tone = gn(vec3(q.x * 0.7, q.y * 5.0, 7.0));
        wGr = mix(0.5, ring * 0.55 + fib * 0.45, near); diffuseColor.rgb *= (0.7 + tone * 0.34) * (0.72 + 0.5 * wGr); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.16, 1.0, 0.84), tone); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (0.5 - wGr) * 0.16, 0.2, 1.0);'); };
  m.customProgramCacheKey = () => 'spire-wood'; return m;
}
let gs = 1; const gr = () => { gs = (gs * 16807 + 11) % 2147483647; return gs / 2147483647 * 9; };
export function grain(g) {
  g.computeBoundingBox(); const b = g.boundingBox, d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], L = d.indexOf(Math.max(...d)), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, a0 = gr(), a1 = gr();
  for (let i = 0; i < p.count; i++) { const P = [p.getX(i), p.getY(i), p.getZ(i)], N = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], k = N.indexOf(Math.max(...N)), al = k === L ? (L + 1) % 3 : L, ac = 3 - k - al; u.setXY(i, a0 + P[al] * (k === L ? 0.2 : 1), a1 + P[ac]); }
  return g;
}
