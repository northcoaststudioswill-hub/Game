// The plain: crust, cracks, grain, stones, and everything the line does to it (pillars, pits, loose ground) in one shader and three draw calls.
import * as THREE from 'three';
import { U, WORLD } from './light.js';
const rng = s => () => (s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0, ((s ^ (s >>> 14)) >>> 0) / 4294967296);

// salt polygons: R ridge (1 on the ridge), G plate tone, B grain, A soft cloud. Slopes of the relief go into a second picture, so grazing light works at any distance.
export function bakeCrust(n = 512) {
  const r = rng(5), g = 13, px = [], py = [], id = []; for (let i = 0; i < g * g; i++) { px.push(.12 + r() * .76); py.push(.12 + r() * .76); id.push(r()); }
  const P = 8, L = [3, 6, 12, 24, 48, 96].map(p => { const a = new Float32Array(p * p); for (let i = 0; i < a.length; i++) a[i] = r(); return [p, a]; }), vn = (l, u, v) => { const [p, a] = L[l], x = u * p, y = v * p, X = Math.floor(x), Y = Math.floor(y), f = x - X, h = y - Y, F = f * f * (3 - 2 * f), H = h * h * (3 - 2 * h), q = (i, j) => a[((Y + j) % p) * p + (X + i) % p]; return (q(0, 0) * (1 - F) + q(1, 0) * F) * (1 - H) + (q(0, 1) * (1 - F) + q(1, 1) * F) * H; };
  const h = new Float32Array(n * n), d = new Uint8Array(n * n * 4), s = new Uint8Array(n * n * 4), B = v => Math.max(0, Math.min(255, v)); void P;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, w1 = (vn(2, u, v) - .5) * .7 + (vn(4, u, v) - .5) * .16, w2 = (vn(2, v, u) - .5) * .7 + (vn(4, v, u) - .5) * .16, cx = u * g + w1 + g, cy = v * g + w2 + g, X = Math.floor(cx), Y = Math.floor(cy); let a = 9, b = 9, k = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = ((Y + j) % g) * g + (X + i) % g, dx = X + i + px[q] - cx, dy = Y + j + py[q] - cy, e = Math.sqrt(dx * dx + dy * dy); if (e < a) { b = a; a = e; k = q; } else if (e < b) b = e; }
    const e = b - a, ridge = Math.exp(-e * e * 190) * (.45 + .75 * vn(3, u, v)), grain = r(), cloud = vn(0, u, v) * .5 + vn(1, u, v) * .3 + vn(3, u, v) * .2, i = y * n + x;
    h[i] = ridge * .9 + vn(4, u, v) * .16 + vn(5, u, v) * .09 + grain * .03 + (id[k] - .5) * .10; d[i * 4] = B(ridge * 255); d[i * 4 + 1] = B(id[k] * 255); d[i * 4 + 2] = B((grain * .6 + vn(5, v, u) * .4) * 255); d[i * 4 + 3] = B(cloud * 255);
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, at = (X, Y) => h[((Y + n) % n) * n + (X + n) % n]; s[i] = B((at(x + 1, y) - at(x - 1, y)) * 150 + 127.5); s[i + 1] = B((at(x, y + 1) - at(x, y - 1)) * 150 + 127.5); s[i + 2] = d[i + 3]; s[i + 3] = 255; }
  const T = a => { const t = new THREE.DataTexture(a, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }; return [T(d), T(s)];
}

// One shader, four uses: crust (plain and pillar tops), pit (the bowl), flesh (the red walls), loose (ground that has just been cut free). Geometry is Juno's (ground/index.js).
const KIND = { crust: 0, pit: 1, flesh: 2, loose: 3 };
const FC = `#include <normal_fragment_maps>
{ vec2 p = vW.xz; float dist = distance(vW, cameraPosition); vec3 wn = normalize(transpose(mat3(viewMatrix)) * normal);
  if (cKind != 2) { // crust, with the light raking over it
    vec2 q2 = mat2(.8, .6, -.6, .8) * p; vec4 a = texture2D(uCrust, p / 23.), b = texture2D(uCrust, q2 / 87.); vec2 s1 = texture2D(uSlope, p / 23.).rg - .5, s2 = (texture2D(uSlope, q2 / 87.).rg - .5) * mat2(.8, .6, -.6, .8);
    #ifndef SALT_LOW
     vec2 s3 = texture2D(uSlope, q2 / 5.3).rg - .5; float n3 = 1. - smoothstep(6., 26., dist);
    #else
     vec2 s3 = vec2(0.); float n3 = 0.;
    #endif
    float near = 1. - smoothstep(70., 260., dist); vec2 sl = s1 * .95 * near + s2 * 1.25 + s3 * .30 * n3; wn = normalize(wn - vec3(sl.x, 0., sl.y));
    float cl = texture2D(uCrust, p / 410.).a, tone = .93 + (a.g - .5) * .10 * near + (b.g - .5) * .10 + (cl - .5) * .16 + (a.b - .5) * .10 * (1. - smoothstep(4., 30., dist));
    vec3 c = vec3(.905, .875, .845) * tone; c = mix(c, vec3(.60, .565, .55), smoothstep(.60, .72, cl) * .34); c *= 1. - .16 * smoothstep(.45, .1, a.r) * smoothstep(.0, .06, a.r) * near;
    float sc = texture2D(uScar, sUV(p + (vec2(a.a, a.b) - .5) * .5)).r + (a.b - .5) * .16, on = step(float(cKind), .5); c = mix(c, vec3(.70, .60, .57), smoothstep(.50, .60, sc) * .55 * on); c = mix(c, vec3(.36, .13, .12), smoothstep(.74, .80, sc) * smoothstep(.22, .34, a.a + .2 * a.b) * on);   // an old cut: healed pale, still dark along the middle
    // three countries, three grounds: you know where you are by looking down
    vec2 px = dFdx(p), py = dFdy(p); float fw = length(max(abs(px), abs(py)));   // slopes taken outside the branches: inside them a real graphics card may guess wrong at the borders
    float rag = (texture2D(uCrust, p / 140.).a - .5) * .34 + (a.a - .5) * .07, lT = land(p, uRTable, rag), lH = land(p, uRHeron, rag), lR = land(p, uRRib, rag);
    if (lT > 0.) { // the Table's: great plates that have tilted, with cracks you could lose a foot in
      float in_ = smoothstep(0., .05, lT); vec4 g1 = textureGrad(uCrust, (p + (vec2(a.a, b.a) - .5) * 5. + (a.b - .5) * .35) / 128. + .37, px / 128., py / 128.); vec2 gs = textureGrad(uSlope, p / 128. + .37, px / 128., py / 128.).rg - .5; float ang = g1.g * 6.283, rid = g1.r;
      float crack = smoothstep(.36, .42, rid) * in_, lipp = smoothstep(.10, .34, rid) * (1. - crack) * in_; vec2 tilt = vec2(cos(ang), sin(ang)) * .085;
      wn = normalize(mix(wn, normalize(vec3(-tilt.x - sl.x * .35 + gs.x * 2.2 * lipp, 1., -tilt.y - sl.y * .35 + gs.y * 2.2 * lipp)), in_)); c *= mix(1., .90 + .20 * g1.g, in_); c = mix(c, vec3(.045, .036, .038) * (.7 + a.b), crack); sGlow = crack * .5;
    }
    if (lR > 0.) { // the Rib's: ploughed in rings, field against field, as wide as its blade
      float in_ = smoothstep(0., .04, lR); vec2 e1 = p - uRRib.xy - vec2(18., -26.), e2 = p - uRRib.xy - vec2(-64., 58.); float f1 = textureGrad(uCrust, p / 210. + .13, px / 210., py / 210.).a, sel = step(.5, f1 + (length(e1) - length(e2)) * .0035); vec2 e = mix(e1, e2, sel); float r = length(e) + (a.a - .5) * .9 + (textureGrad(uCrust, p / 60., px / 60., py / 60.).a - .5) * 3.2, ph = r * 2.6, aa = 1. - smoothstep(.45, 1.6, fw * 2.6), s_ = sin(ph), co = cos(ph); vec2 rd = e / max(length(e), 1.);
      wn = normalize(mix(wn, normalize(vec3(-rd.x * co * .62 * aa - sl.x * .45, 1., -rd.y * co * .62 * aa - sl.y * .45)), in_)); float tr = smoothstep(-.35, -.75, s_ + (a.b - .5) * .7) * aa; c = mix(c, c * mix(vec3(.86, .82, .80), vec3(.52, .47, .46), tr), in_);
    }
    if (lH > 0. && abs(vW.y) < .35 && cKind == 0) { // the Heron's: a skin of brine no deeper than a coin
      float in_ = smoothstep(0., .03, lH), dry = max(smoothstep(.40, .52, a.r + (b.a - .5) * .5), smoothstep(.622, .634, b.a + (a.a - .5) * .35 + (a.b - .5) * .05)); float wet = in_ * (1. - dry) * (1. - smoothstep(.16, .20, abs(vW.y) + (a.a - .5) * .1)); vec3 vv = normalize(cameraPosition - vW); vec4 q = uMirrorM * vec4(vW.x + (a.a - .5) * .10, 0., vW.z + (b.a - .5) * .10, 1.);
      vec3 refl = uMirrorOn > .5 ? pow(texture2D(uMirror, clamp(q.xy / q.w, .002, .998)).rgb, vec3(2.2)) : mix(vec3(.56, .515, .50), vec3(.27, .20, .205), uDusk) * (1. - uNight * .9); float fr = .34 + .66 * pow(1. - max(vv.y, 0.), 3.); fr = mix(fr, 1., uNight * .75); vec3 wtr = mix(c * uShade * .55, refl * mix(.76, .97, uDusk), fr);
      c = mix(c, wtr, wet); sGlow = max(sGlow, smoothstep(.8, 1., wet)); wn = normalize(mix(wn, vec3(0., 1., 0.), wet));
    }
    float ed = vEdge + (a.b - .5) * .30 + (a.a - .5) * .5;
    if (cKind == 1) { float bk = texture2D(uCrust, p / 7.).g; float r = max(smoothstep(.10, -.10, vEdge - .9 - bk * 2.6 - (a.a - .5) * 1.6 + a.r * .5), smoothstep(.22, .40, a.r) * near); c = mix(c, mix(uDeep, uRed, .30 + .70 * a.b) * (.80 + .3 * bk), r); sGlow = r * .16; wn = normalize(mix(wn, normalize(vec3(sl.x * -2.2, 1., sl.y * -2.2) + wn), r * .6)); }        // the bowl: red at the rim and in every crack
    else if (cKind == 3) { float r = max(smoothstep(cK * 1.5 + .10, cK * 1.5 - .06, ed), smoothstep(.55 - .4 * cK, .75 - .4 * cK, a.r) * near); c = mix(c, uRed, r); sGlow = r * .6; } // cut free: it bleeds from the edge and through the cracks
    else { float r = smoothstep(.16, .06, vEdge + (a.b - .5) * .12); c = mix(c, uRed, r); sGlow = max(sGlow, r * .3); }
    if (uWave.w > 0.) { float wd = (distance(p, uWave.xy) - uWave.z) / 7.; c = mix(c, uRed, exp(-wd * wd) * smoothstep(.12, .4, a.r) * .9); sGlow = max(sGlow, exp(-wd * wd) * smoothstep(.12, .4, a.r) * .7); }   // the last loop: every crack opens once as it passes, and closes
    diffuseColor.rgb = c;
  } else { // the red under the crust
    float d = vUv.y, u = vUv.x; vec4 t = texture2D(uCrust, vec2(u / 9., vW.y / 21.)); float lip = .30 + .34 * t.a + .20 * t.b, st = texture2D(uCrust, vec2(u / 160. + .3, vW.y / 6.5)).a;
    vec4 cr = texture2D(uCrust, vec2(u / 19. + (t.a - .5) * .03, vW.y / 150.)), fl = texture2D(uCrust, vec2(u / 6.5, vW.y / 90.)); float gut = smoothstep(.50, .74, fl.a) * .75, crk = smoothstep(.62, .80, cr.r) * smoothstep(.35, .55, t.a);
    vec3 red = mix(uRed, uDeep, clamp(d / 26. + (st - .5) * 1.7 + (t.g - .5) * .30 + gut * .55, 0., .95)); red *= .82 + .32 * t.b; red = mix(red, uDeep * .7, crk * .8); red = mix(red, vec3(.80, .60, .55), smoothstep(.70, .74, st) * .45 * (1. - crk));
    vec2 g = texture2D(uSlope, vec2(u / 19. + (t.a - .5) * .03, vW.y / 150.)).rg - .5, g2 = texture2D(uSlope, vec2(u / 6.5, vW.y / 90.)).rg - .5; vec3 tan = normalize(vec3(-wn.z, 0., wn.x)); wn = normalize(wn - tan * (g.x * 1.1 + g2.x * 1.9) - vec3(0., g.y * 1.4, 0.));
    diffuseColor.rgb = d < lip ? vec3(.90, .86, .83) : red; sGlow = d < lip ? 0. : .12;
  }
  normal = normalize(mat3(viewMatrix) * wn); }
`;
const mats = new Set(); let low = false;
export function groundMaterial(name) {
  const m = new THREE.MeshLambertMaterial({ side: name === 'flesh' ? THREE.DoubleSide : THREE.FrontSide }), kind = { value: KIND[name] }, k = { value: 0 }; m.name = name; m.shadowSide = THREE.DoubleSide; m.userData.k = k; if (low) m.defines = { ...(m.defines || {}), SALT_LOW: 1 }; if (name === 'loose') { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; }
  m.onBeforeCompile = s => { s.uniforms.cKind = kind; s.uniforms.cK = k;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float edge; varying float vEdge; varying vec2 vUv; uniform float cK, uTime; uniform int cKind; uniform vec4 uWave;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = edge; vUv = uv; if (uWave.w > 0.) { vec3 wp = (modelMatrix * vec4(transformed, 1.)).xyz; float wd = (distance(wp.xz, uWave.xy) - uWave.z) / 16.; transformed.y += uWave.w * exp(-wd * wd); } if (cKind == 3) transformed.y += (.03 + .09 * cK) * (sin(uTime * 61. + position.x * 1.7) + sin(uTime * 47. + position.z * 2.1)) * .5 + .03;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vEdge; varying vec2 vUv; uniform float cK, uMirrorOn; uniform int cKind; uniform sampler2D uMirror; uniform mat4 uMirrorM; uniform vec4 uRTable, uRHeron, uRRib;\nfloat land(vec2 p, vec4 r, float n) { vec2 d = (p - r.xy) / r.zw; return 1. - length(d) + n; }\nvoid main() {').replace('#include <normal_fragment_maps>', FC); };
  m.customProgramCacheKey = () => 'crust'; mats.add(m); return m;
}
export function setLow(v) { if (v === low) return; low = v; for (const m of mats) { m.defines ??= {}; if (v) m.defines.SALT_LOW = 1; else delete m.defines.SALT_LOW; m.needsUpdate = true; } }

export function createCrust(G, r) {
  const [cr, sl] = bakeCrust(512); U.uCrust.value = cr; U.uSlope.value = sl; const mat = Object.fromEntries(Object.keys(KIND).map(k => [k, groundMaterial(k)]));
  const HN = 177, ht = new THREE.DataTexture(new Uint16Array(HN * HN), HN, HN, THREE.RedFormat, THREE.HalfFloatType); ht.magFilter = ht.minFilter = THREE.LinearFilter; U.uHeight.value = ht;   // the relief every 6 m, exactly on the corners of the drawn tiles
  const mk = n => new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, format: THREE.RedFormat, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }), mask = mk(1024), scar = mk(G.quality === 'low' ? 2048 : 4096); U.uMask.value = mask.texture; U.uScar.value = scar.texture;
  const root = new THREE.Group(); root.name = 'crust'; { const I = 576, O = 5600, P = [], q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d), v = (x, z) => [x, 0, z]; q(v(-O, -O), v(-O, -I), v(O, -I), v(O, -O)); q(v(-O, I), v(-O, O), v(O, O), v(O, I)); q(v(-O, -I), v(-O, I), v(-I, I), v(-I, -I)); q(v(I, -I), v(I, I), v(O, I), v(O, -I)); const g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('edge', new THREE.Float32BufferAttribute(new Float32Array(n).fill(6), 1)); const m = new THREE.Mesh(g, mat.crust); m.receiveShadow = true; m.frustumCulled = false; m.name = 'horizon'; root.add(m); }
  // never drawn: they only make sure the red walls and the loose ground are compiled before the first loop closes
  for (const k of ['flesh', 'pit', 'loose']) { const m = new THREE.Mesh(new THREE.BoxGeometry(.01, .01, .01), mat[k]); m.receiveShadow = true; m.visible = false; m.name = 'warm-' + k; root.add(m); }
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1), H = (WORLD / 2).toFixed(1);
  const flat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: `attribute float aD; varying float d; void main() { d = aD; gl_Position = vec4(position.xy / ${H}, 0., 1.); }`, fragmentShader: 'varying float d; void main() { gl_FragColor = vec4(1. - abs(d), 0., 0., 1.); }' });
  function stamp(rt, P, D, clear) { const o = r.getRenderTarget(), ac = r.autoClear; r.setRenderTarget(rt); r.autoClear = false; if (clear) { r.setClearColor(0x000000, 1); r.clear(); } if (P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 1)); const m = new THREE.Mesh(g, flat); m.frustumCulled = false; r.render(m, cam); g.dispose(); } r.setRenderTarget(o); r.autoClear = ac; }
  return { root, mat,
    level(level) {
      const d = ht.image.data; for (let z = 0; z < HN; z++) for (let x = 0; x < HN; x++) d[z * HN + x] = THREE.DataUtils.toHalfFloat(level.base?.((x - 88) * 6, (z - 88) * 6) || 0); ht.needsUpdate = true; stamp(mask, [], [], true);
      const P = [], D = []; for (const s of level.scars || []) { const w = (s.w || .35) + .7; for (let i = 1; i < s.pts.length; i++) { const a = s.pts[i - 1], b = s.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, nz = (b[0] - a[0]) / l * w, q = [[a[0] + nx, a[1] + nz, 1], [b[0] + nx, b[1] + nz, 1], [b[0] - nx, b[1] - nz, -1], [a[0] - nx, a[1] - nz, -1]]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(q[k][0], q[k][1], 0); D.push(q[k][2]); } } } stamp(scar, P, D, true);
    },
    // a walker has come down: the crust breaks outward from it, for good
    broken(x, z, R) { const P = [], D = [], r = rng(Math.round(x * 7 + z * 13) + 99), quad = (ax, az, bx, bz, w0, w1) => { const l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l, q = [[ax + nx * w0, az + nz * w0, 1], [bx + nx * w1, bz + nz * w1, 1], [bx - nx * w1, bz - nz * w1, -1], [ax - nx * w0, az - nz * w0, -1]]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(q[k][0], q[k][1], 0); D.push(q[k][2]); } }; for (let i = 0; i < 15; i++) { let a = i / 15 * 6.283 + r() * .3, px = x + Math.cos(a) * R * .3, pz = z + Math.sin(a) * R * .3, w = 1.5; const n = 7 + Math.floor(r() * 7); for (let k = 0; k < n; k++) { a += (r() - .5) * .7; const st = R * (.10 + r() * .12), qx = px + Math.cos(a) * st, qz = pz + Math.sin(a) * st, w2 = Math.max(.55, w * .9); quad(px, pz, qx, qz, w, w2); if (r() < .3) quad(qx, qz, qx + Math.cos(a + 1) * st, qz + Math.sin(a + 1) * st, w2 * .8, .5); px = qx; pz = qz; w = w2; } } stamp(scar, P, D, false); },
    // Juno calls this on every change of kind
    shape(s) {
      if (s.kind === 'loose' && s.mesh?.cap) { const m = s.mesh.cap.material = groundMaterial('loose'); s.mesh.cap.castShadow = false; m.userData.shape = s; return; }
      if (s._stamped) return; s._stamped = true; const T = THREE.ShapeUtils.triangulateShape(s.poly.map(p => new THREE.Vector2(p.x, p.z)), []), P = []; for (const t of T) for (const i of t) P.push(s.poly[i].x, s.poly[i].z, 0); stamp(mask, P, new Array(P.length / 3).fill(0), false);   // no loose stones where the ground has moved
    },
    frame() { for (const m of mats) if (m.userData.shape) { const s = m.userData.shape; if (s.kind !== 'loose') { mats.delete(m); m.dispose(); } else m.userData.k.value = s.k; } } };
}

// stones: the cheapest way to feel speed. They live in a box round the camera and wrap, each with its own long shadow drawn flat on the crust.
export function createStones(count) {
  const r = rng(9), stone = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), P = [], K = [], q = stone.attributes.position; for (let i = 0; i < q.count; i++) { P.push(q.getX(i), q.getY(i) * .7, q.getZ(i)); K.push(0); } for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { P.push(a, 0, b); K.push(1); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(count * 4).map(() => r()), 4)); g.instanceCount = count;
  const m = new THREE.ShaderMaterial({ fog: false, side: THREE.DoubleSide, uniforms: { ...U }, vertexShader: `attribute float aK; attribute vec4 aI; varying vec3 n; varying float k, dark; uniform sampler2D uHeight, uMask; uniform vec3 uSun; vec2 sUV(vec2 p) { return p / ${WORLD.toFixed(1)} + .5; } vec2 hUV(vec2 p) { return (p / 6. + 88.5) / 177.; }
    void main() { vec2 B = vec2(120.), o = cameraPosition.xz - B * .5, c = aI.xy * B; c = o + mod(c - o, B); float d = distance(c, cameraPosition.xz), s = mix(.035, .16, pow(aI.z, 5.)) * (1. - smoothstep(48., 58., d)); vec4 mk = texture2D(uMask, sUV(c)); if (mk.r > .3) s = 0.; float y = texture2D(uHeight, hUV(c)).r; k = aK; dark = aI.w; vec3 p; vec2 l = normalize(uSun.xz);
      if (aK < .5) { float a = aI.w * 40.; vec3 q = vec3(position.x * cos(a) - position.z * sin(a), position.y, position.x * sin(a) + position.z * cos(a)); n = normalize(q); p = vec3(c.x, y, c.y) + q * s; } else { float len = min(9., s * .75 / max(uSun.y / length(uSun.xz), .03)); vec2 t = -l * (position.z * len) + vec2(-l.y, l.x) * position.x * s * (1. - .55 * position.z); p = vec3(c.x + t.x, 0., c.y + t.y); p.y = texture2D(uHeight, hUV(p.xz)).r + .025; n = vec3(0., 1., 0.); }
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); if (aK > .5) gl_Position.z -= .0002 * gl_Position.w; }`,
    fragmentShader: `varying vec3 n; varying float k, dark; uniform vec3 uSun, uLit, uShade; void main() { vec3 a = dark > .62 ? vec3(.05, .045, .05) : vec3(.86, .83, .80); vec3 c = k > .5 ? vec3(.80, .77, .75) * uShade : mix(a * uShade * .9, a * uLit, step(.05, dot(normalize(n), uSun))); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.name = 'stones'; return o;
}
