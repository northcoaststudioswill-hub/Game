// ===== polish14.js (pass 14, round 9): graphics overhaul. No new content: the same world, drawn softer and rounder =====
// 1. every box() gets bevelled, smooth-shaded edges (cheap: 44 triangles, normals interpolate across the bevel so it reads round)
// 2. smoother cylinders, spheres and cones
// 3. softer toon ramp, thinner and softer outlines
// 4. one shader patch on every toon material: contact shading near the ground, a soft rim light, and world-space
//    texture noise for grass, dirt and asphalt
// 5. organic, lumpy tree crowns with smooth normals
const P14 = { bev: 0, plain: 0, geos: 0, k: 0.14, max: 0.32, patched: 0, trees: 0, ground: 0 };

// ---------- 1. bevelled boxes ----------
const BEV14 = new Map();
function bevGeo14(w, h, d, r) {
  const key = w.toFixed(2) + '|' + h.toFixed(2) + '|' + d.toFixed(2) + '|' + r.toFixed(3);
  let g = BEV14.get(key); if (g) return g;
  const H = [w / 2, h / 2, d / 2], I = [w / 2 - r, h / 2 - r, d / 2 - r], S = [w, h, d];
  const pos = [], nor = [], uv = [], idx = [], F = {};
  for (let a = 0; a < 3; a++) for (const sa of [-1, 1]) {
    const b = (a + 1) % 3, c = (a + 2) % 3;
    for (const sb of [-1, 1]) for (const sc of [-1, 1]) {
      const p = [0, 0, 0]; p[a] = sa * H[a]; p[b] = sb * I[b]; p[c] = sc * I[c];
      const n = [0, 0, 0]; n[a] = sa;
      const k = [0, 0, 0]; k[a] = sa; k[b] = sb; k[c] = sc;
      F[a + ':' + k.join(',')] = pos.length / 3;
      pos.push(p[0] / S[0], p[1] / S[1], p[2] / S[2]); nor.push(n[0], n[1], n[2]); uv.push((sb + 1) / 2, (sc + 1) / 2);
    }
  }
  const v = (a, k) => F[a + ':' + k.join(',')];
  const tri = (i, j, l) => { // wind outward (convex shape centred on the origin)
    const A = [pos[i * 3] * S[0], pos[i * 3 + 1] * S[1], pos[i * 3 + 2] * S[2]], B = [pos[j * 3] * S[0], pos[j * 3 + 1] * S[1], pos[j * 3 + 2] * S[2]], C = [pos[l * 3] * S[0], pos[l * 3 + 1] * S[1], pos[l * 3 + 2] * S[2]];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const n = [u[1] * w2[2] - u[2] * w2[1], u[2] * w2[0] - u[0] * w2[2], u[0] * w2[1] - u[1] * w2[0]];
    const m = [A[0] + B[0] + C[0], A[1] + B[1] + C[1], A[2] + B[2] + C[2]];
    if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) idx.push(i, l, j); else idx.push(i, j, l);
  };
  const quad = (p, q, s, t) => { tri(p, q, s); tri(p, s, t); };
  // flat faces
  for (let a = 0; a < 3; a++) for (const sa of [-1, 1]) {
    const b = (a + 1) % 3, c = (a + 2) % 3, K = (sb, sc) => { const k = [0, 0, 0]; k[a] = sa; k[b] = sb; k[c] = sc; return k; };
    quad(v(a, K(-1, -1)), v(a, K(1, -1)), v(a, K(1, 1)), v(a, K(-1, 1)));
  }
  // edge bevels: between face (a,sa) and face (b,sb), running along c
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3;
    for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
      const K = (sc) => { const k = [0, 0, 0]; k[a] = sa; k[b] = sb; k[c] = sc; return k; };
      quad(v(a, K(-1)), v(a, K(1)), v(b, K(1)), v(b, K(-1)));
    } }
  // corner triangles
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const k = [sx, sy, sz]; tri(v(0, k), v(1, k), v(2, k)); }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.bev14 = true;
  BEV14.set(key, g); P14.geos++;
  return g;
}
const _box14 = box;
box = function (w, h, d, color, x = 0, y = 0, z = 0, parent, opts) {
  const m = _box14(w, h, d, color, x, y, z, parent, opts);
  const mn = Math.min(Math.abs(w), Math.abs(h), Math.abs(d));
  const r = Math.min(mn * P14.k, P14.max);
  if (r >= 0.03 && w > 0 && h > 0 && d > 0) { m.geometry = bevGeo14(w, h, d, r); P14.bev++; } else P14.plain++;
  return m;
};
// rounder bodies for people and vehicles
const _makeRig14 = makeRig;
makeRig = function (look) { const k = P14.k, mx = P14.max; P14.k = 0.38; P14.max = 0.26; try { return _makeRig14(look); } finally { P14.k = k; P14.max = mx; } };
const _buildCarMesh14 = buildCarMesh;
buildCarMesh = function (otype, color) { const k = P14.k, mx = P14.max; P14.k = 0.3; P14.max = 0.34; try { return _buildCarMesh14(otype, color); } finally { P14.k = k; P14.max = mx; } };

// ---------- 2. smoother round shapes (swap the shared geometry data before anything renders) ----------
function swapGeo14(dst, src) {
  for (const k in dst.attributes) dst.deleteAttribute(k);
  for (const k in src.attributes) dst.setAttribute(k, src.attributes[k]);
  dst.setIndex(src.index); dst.clearGroups(); for (const gr of src.groups) dst.addGroup(gr.start, gr.count, gr.materialIndex);
  dst.boundingBox = null; dst.boundingSphere = null; dst.computeBoundingSphere();
}
swapGeo14(geoCyl, new THREE.CylinderGeometry(0.5, 0.5, 1, 16));
swapGeo14(geoSph, new THREE.SphereGeometry(0.5, 16, 11));
swapGeo14(geoCone, new THREE.ConeGeometry(0.5, 1, 14));

// ---------- 3. softer light bands and outlines ----------
(function () {
  const d = new Uint8Array([92, 112, 168, 214, 242, 255]);
  TOON_RAMP.image = { data: d, width: d.length, height: 1 };
  TOON_RAMP.minFilter = TOON_RAMP.magFilter = THREE.LinearFilter; TOON_RAMP.needsUpdate = true;
  for (const [m, t] of [[OUTLINE_MAT, 0.042], [OUTLINE_MAT_SM, 0.022]]) {
    m.uniforms.thick.value = t; m.uniforms.col.value.set(0x2a2232);
    m.vertexShader = m.vertexShader.replace('clamp(-vp0.z * 0.012, 1.0, 4.0)', 'clamp(-vp0.z * 0.010, 1.0, 2.6)'); m.needsUpdate = true;
  }
})();

// ---------- 4. one patch for every toon material ----------
const TOON14_VS_HEAD = 'varying vec3 vW14;\n';
const TOON14_VS_BODY = '\n\tvec4 w14 = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n\tw14 = instanceMatrix * w14;\n#endif\n\tw14 = modelMatrix * w14;\n\tvW14 = w14.xyz;\n';
const TOON14_FS_HEAD = [
  'varying vec3 vW14;',
  'float h14( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * 0.1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }',
  'float n14( vec2 p ) { vec2 i = floor( p ); vec2 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );',
  '  return mix( mix( h14( i ), h14( i + vec2( 1.0, 0.0 ) ), f.x ), mix( h14( i + vec2( 0.0, 1.0 ) ), h14( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }',
  ''].join('\n');
const TOON14_FS_COLOR = [
  '',
  '#ifdef GRASS14',
  '\t{ vec2 q = vW14.xz; float g1 = n14( q * 0.045 ); float g2 = n14( q * 0.31 ); float g3 = n14( q * 1.9 );',
  '\t  diffuseColor.rgb *= 0.80 + 0.26 * g1 + 0.12 * g2 + 0.07 * g3;',
  '\t  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.16, 1.06, 0.66 ), smoothstep( 0.58, 0.86, g1 ) * 0.55 );',
  '\t  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.78, 0.92, 0.84 ), smoothstep( 0.62, 0.9, n14( q * 0.11 + 17.0 ) ) * 0.5 ); }',
  '#endif',
  '#ifdef DIRT14',
  '\t{ vec2 q = vW14.xz; diffuseColor.rgb *= 0.84 + 0.2 * n14( q * 0.07 ) + 0.1 * n14( q * 0.6 ) + 0.06 * ( h14( floor( q * 6.0 ) ) - 0.5 ); }',
  '#endif',
  '#ifdef ASPHALT14',
  '\t{ vec2 q = vW14.xz; diffuseColor.rgb *= 0.9 + 0.14 * n14( q * 0.09 ) + 0.06 * n14( q * 0.8 ) + 0.09 * ( h14( floor( q * 14.0 ) ) - 0.5 );',
  '\t  diffuseColor.rgb *= 1.0 - 0.12 * smoothstep( 0.72, 0.9, n14( q * 0.05 + 40.0 ) ); }',
  '#endif',
  ''].join('\n');
const TOON14_FS_LIGHT = [
  '',
  '\t{ vec3 wn14 = inverseTransformDirection( normal, viewMatrix );',
  '\t  float side14 = 1.0 - smoothstep( 0.45, 0.9, wn14.y );',
  '\t  float ao14 = mix( 0.6, 1.0, smoothstep( 0.0, 1.6, vW14.y ) );',
  '\t  outgoingLight *= mix( 1.0, ao14, side14 );',
  '\t  float rim14 = pow( 1.0 - clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ), 3.0 );',
  '\t  outgoingLight += diffuseColor.rgb * rim14 * 0.22 * side14; }',
  '\t#include <opaque_fragment>'].join('\n');
function patchToon14(sh) {
  if (sh.vertexShader.indexOf('vW14') >= 0) return;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + TOON14_VS_HEAD).replace('#include <project_vertex>', '#include <project_vertex>' + TOON14_VS_BODY);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + TOON14_FS_HEAD).replace('#include <color_fragment>', '#include <color_fragment>' + TOON14_FS_COLOR).replace('#include <opaque_fragment>', TOON14_FS_LIGHT);
  P14.patched++;
}
THREE.MeshToonMaterial.prototype.onBeforeCompile = function (sh) { patchToon14(sh); };
THREE.MeshToonMaterial.prototype.customProgramCacheKey = function () { return 'toon14'; };
function tagGround14(color, def) { const m = M(color); m.defines = Object.assign({}, m.defines || {}, { [def]: '' }); m.needsUpdate = true; P14.ground++; }
tagGround14(0x6fa648, 'GRASS14'); tagGround14(0x8cb35a, 'GRASS14'); tagGround14(0x6a9e46, 'GRASS14'); tagGround14(0x7ad850, 'GRASS14');
tagGround14(0xb8a874, 'DIRT14'); tagGround14(0x3a3d44, 'ASPHALT14'); tagGround14(0xcfc8b8, 'DIRT14');

// ---------- 5. organic tree crowns ----------
function crownGeo14(seed) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, sm = new Map();
  const hz = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453; return s - Math.floor(s); };
  const kf = (x, y, z) => Math.round(x * 1e4) + ',' + Math.round(y * 1e4) + ',' + Math.round(z * 1e4);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const lump = 1 + 0.16 * (hz(Math.round(v.x * 2.2), Math.round(v.y * 2.2), Math.round(v.z * 2.2)) - 0.5) + 0.07 * (hz(v.x * 3, v.y * 3, v.z * 3) - 0.5);
    const flat = v.y < -0.3 ? 0.82 : 1; // flatter underside
    p.setXYZ(i, v.x * lump, v.y * lump * flat, v.z * lump);
  }
  g.computeVertexNormals();
  // smooth the faceted normals: average every normal that shares a position
  const n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const k = kf(p.getX(i), p.getY(i), p.getZ(i)); const a = sm.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); sm.set(k, a); }
  for (let i = 0; i < p.count; i++) { const a = sm.get(kf(p.getX(i), p.getY(i), p.getZ(i))); const l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  g.computeBoundingSphere(); g.userData.crown14 = true;
  return g;
}
function treesOrganic14() {
  const a = crownGeo14(1.7), b = crownGeo14(5.3); let i = 0;
  world.traverse(o => {
    if (!o.isInstancedMesh || !o.geometry || o.geometry.type !== 'IcosahedronGeometry' || o.userData.isOutline) return;
    const pr = o.geometry.parameters || {}; if (pr.radius !== 1 || pr.detail !== 0) return;
    const ng = (i++ % 2) ? b : a; o.geometry = ng; o.children.forEach(c => { if (c.userData.isOutline) c.geometry = ng; }); P14.trees++;
  });
  // the odd boulder: rounder rock
  world.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.type === 'IcosahedronGeometry' && o.geometry.parameters && o.geometry.parameters.detail === 0 && o.geometry.parameters.radius === 1.6) {
    const g = new THREE.IcosahedronGeometry(1.6, 1); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const s = Math.sin(p.getX(k) * 3.1 + p.getZ(k) * 2.3) * 0.12 + 1; p.setXYZ(k, p.getX(k) * s, p.getY(k) * s * 0.8, p.getZ(k) * s); } g.computeVertexNormals(); o.geometry = g; } });
}
const _buildWorld14 = buildWorld;
buildWorld = function () { const r = _buildWorld14.apply(this, arguments); try { treesOrganic14(); } catch (e) { console.warn('trees14', e); } return r; };

window.__oj14 = { P14, BEV14, bevGeo14, patchToon14, toonLib: THREE.ShaderLib.toon, OUTLINE_MAT, TOON_RAMP };

// ---------- 6. people rebuilt with rounded, toy-like bodies ----------
// Borrows the character construction from Brick's Wet World (lathe-turned torso, tapered limbs with rounded ends,
// ball joints, round eyes with a shine), drawn in Odd Jobs' toon materials and kept at Odd Jobs' joint positions,
// so every animation, accessory and cutscene still lines up. Same chibi proportions as before, without the cubes.
const RIG15 = { built: 0, geos: {} };
const TAU15 = Math.PI * 2;
function g15(key, mk) { return RIG15.geos[key] || (RIG15.geos[key] = mk()); }
// a soft cube (superellipsoid), optionally only its top part; analytic normals so there is no seam
function sqGeo15(n, ws, hs, thetaLen) {
  return g15('sq' + n + '|' + ws + '|' + hs + '|' + thetaLen.toFixed(3), () => {
    const g = new THREE.SphereGeometry(0.5, ws, hs, 0, TAU15, 0, thetaLen), p = g.attributes.position, nr = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i) * 2, y = p.getY(i) * 2, z = p.getZ(i) * 2;
      const d = Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n) + Math.pow(Math.abs(z), n), 1 / n) || 1;
      x /= d; y /= d; z /= d; p.setXYZ(i, x * 0.5, y * 0.5, z * 0.5);
      const a = Math.sign(x) * Math.pow(Math.abs(x), n - 1), b = Math.sign(y) * Math.pow(Math.abs(y), n - 1), c = Math.sign(z) * Math.pow(Math.abs(z), n - 1), l = Math.hypot(a, b, c) || 1;
      nr.setXYZ(i, a / l, b / l, c / l);
    }
    g.computeBoundingSphere(); return g;
  });
}
function lathe15(key, prof, seg) {
  return g15('la' + key, () => {
    const c = new THREE.SplineCurve(prof.map(q => new THREE.Vector2(q[0], q[1])));
    const pts = c.getPoints(prof.length * 2).map(v => new THREE.Vector2(Math.max(0, v.x), v.y)); pts[0].x = 0; pts[pts.length - 1].x = 0;
    return new THREE.LatheGeometry(pts, seg);
  });
}
// tapered limb with rounded ends, hanging down from the joint (after Brick's TAP)
function tap15(r0, r1, len) {
  return g15('tap' + r0 + '|' + r1 + '|' + len, () => {
    const pts = []; for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(a) * r1, -len - Math.cos(a) * r1)); }
    for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); }
    return new THREE.LatheGeometry(pts, 8);
  });
}
const SPH_TINY15 = new THREE.SphereGeometry(0.5, 8, 6), SPH_LO15 = new THREE.SphereGeometry(0.5, 10, 7), SPH_MID15 = new THREE.SphereGeometry(0.5, 14, 10);
function part15(geo, color, parent, pos, scl, rot, opts) {
  const m = new THREE.Mesh(geo, typeof color === 'object' ? color : M(color, opts));
  if (pos) m.position.set(pos[0], pos[1], pos[2]); if (scl) m.scale.set(scl[0], scl[1], scl[2]); if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const ball15 = (r, color, parent, pos, sx = 1, sy = 1, sz = 1, opts, geo) => part15(geo || (r > 0.2 ? SPH_MID15 : r > 0.1 && Math.min(sx, sy, sz) > 0.5 ? SPH_LO15 : SPH_TINY15), color, parent, pos, [r * 2 * sx, r * 2 * sy, r * 2 * sz], null, opts);
function makeRig15(look) {
  const s = look.s || 1, root = new THREE.Group(), off = new THREE.Group(); off.position.y = -0.3; root.add(off); root.userData.rig15 = true;
  const hips = new THREE.Group(); off.add(hips); hips.position.y = 1.0;
  const skin = look.skin || 0xf0c8a4, hc = look.hc ?? 0x5a3a22, W = look.wide ? 1.25 : 1;
  const darker = c => { const k = new THREE.Color(c); k.multiplyScalar(0.86); return k.getHex(); };
  const torso = new THREE.Group(); hips.add(torso);
  // turned torso: hips, waist, chest, shoulders
  part15(lathe15('torso', [[0, 0.02], [0.4, 0.04], [0.47, 0.12], [0.46, 0.3], [0.5, 0.56], [0.5, 0.72], [0.44, 0.84], [0.24, 0.9], [0, 0.91]], 12), look.top, torso, [0, 0, 0], [W, 1, 0.64]);
  if (look.dress) part15(lathe15('dress', [[0, -0.05], [0.6, -0.04], [0.57, 0.12], [0.5, 0.4], [0, 0.42]], 16), look.top, torso, [0, 0, 0], [W, 1, 0.72]);
  if (look.vest) part15(lathe15('vest', [[0, 0.22], [0.49, 0.23], [0.52, 0.5], [0.5, 0.72], [0.41, 0.85], [0, 0.86]], 16), look.vest, torso, [0, 0, 0], [W * 1.05, 1, 0.68]);
  if (look.bib) { box(0.62, 0.48, 0.05, look.bib, 0, 0.5, 0.345, torso); box(0.1, 0.3, 0.05, look.bib, -0.26, 0.82, 0.3, torso); box(0.1, 0.3, 0.05, look.bib, 0.26, 0.82, 0.3, torso); ball15(0.045, 0xf0d040, torso, [-0.24, 0.68, 0.36]); ball15(0.045, 0xf0d040, torso, [0.24, 0.68, 0.36]); }
  if (look.tie) { box(0.13, 0.46, 0.04, look.tie, 0, 0.52, 0.345, torso); ball15(0.07, look.tie, torso, [0, 0.79, 0.31], 1.2, 0.9, 0.7); }
  if (look.belt) { part15(geoCyl, look.belt, torso, [0, 0.08, 0], [W * 0.97, 0.12, 0.62]); box(0.16, 0.1, 0.04, 0xd8c060, 0, 0.08, 0.32, torso); }
  const head = new THREE.Group(); head.position.y = 0.9; torso.add(head);
  part15(sqGeo15(3.2, 16, 12, Math.PI), skin, head, [0, 0.55, 0], [1.2, 1.1, 1.05]);
  const hasBeard = !!look.beard;
  if (!look.noEyes) {
    for (const x of [-0.25, 0.25]) {
      ball15(0.12, look.eyeCol || EYE, head, [x, 0.6, 0.5], 0.72, 1.08, 0.36, look.eyeCol ? { emissive: look.eyeCol, emissiveIntensity: 0.6 } : undefined);
      ball15(0.032, 0xffffff, head, [x - 0.035, 0.67, 0.535]);
      if (!look.glasses && look.hair !== 'bald') { const b = ball15(0.12, look.brow ?? hc, head, [x, 0.82, 0.5], 1, 0.24, 0.3); b.rotation.z = x < 0 ? -0.1 : 0.1; }
    }
    if (look.glasses) { for (const x of [-0.25, 0.25]) part15(g15('rim', () => new THREE.TorusGeometry(0.15, 0.025, 6, 18)), FRAME, head, [x, 0.6, 0.54]); part15(geoCyl, FRAME, head, [0, 0.64, 0.55], [0.04, 0.12, 0.04], [0, 0, Math.PI / 2]); }
  }
  if (look.shades) box(0.92, 0.24, 0.08, look.shades === true ? 0x141414 : look.shades, 0, 0.62, 0.55, head);
  ball15(0.075, darker(skin), head, [0, 0.47, 0.53], 1, 0.8, 0.7);
  if (!hasBeard || look.beard === 'short' || look.beard === 'mustache') for (const x of [-0.4, 0.4]) ball15(0.09, CHEEK, head, [x, 0.42, 0.475], 1, 0.5, 0.25);
  if (look.beard === 'full') { ball15(0.5, hc, head, [0, 0.22, 0.26], 1.18, 0.62, 0.62); ball15(0.25, hc, head, [0, 0.41, 0.5], 1.1, 0.26, 0.3); }
  if (look.beard === 'short') { ball15(0.5, look.bc ?? hc, head, [0, 0.16, 0.2], 1.16, 0.36, 0.7); ball15(0.24, look.bc ?? hc, head, [0, 0.4, 0.53], 1, 0.22, 0.26); }
  if (look.beard === 'mustache') ball15(0.27, look.bc ?? hc, head, [0, 0.4, 0.53], 1, 0.24, 0.3);
  const mz = hasBeard && look.beard === 'full' ? 0.58 : 0.51;
  if (look.mouth !== 'none') { ball15(0.18, MOUTH, head, [0, 0.29, mz], 1, 0.42, 0.3); ball15(0.14, TEETH, head, [0, 0.33, mz + 0.03], 1, 0.26, 0.26); }
  const H = look.hair || 'short';
  if (H === 'short' || H === 'long' || H === 'curly' || H === 'bow') {
    const cap = part15(sqGeo15(3.2, 16, 7, Math.PI * 0.5), hc, head, [0, 0.6, -0.03], [1.27, 1.16, 1.13], [-0.5, 0, 0]);
    ball15(0.5, hc, head, [0, 0.98, 0.34], 1.06, 0.28, 0.4, undefined, SPH_LO15);
    for (const x of [-0.6, 0.6]) ball15(0.5, hc, head, [x, 0.8, -0.06], 0.24, 0.9, 0.95, undefined, SPH_LO15);
    ball15(0.5, hc, head, [0, 0.7, -0.38], 1.2, 1.1, 0.5);
  }
  if (H === 'long' || H === 'bow') { box(1.24, 1.2, 0.3, hc, 0, 0.42, -0.46, head); box(0.16, 0.95, 0.5, hc, -0.64, 0.5, -0.2, head); box(0.16, 0.95, 0.5, hc, 0.64, 0.5, -0.2, head); }
  if (H === 'bow') { ball15(0.14, look.bowc || 0xff70a8, head, [0.42, 1.28, 0.2], 1, 0.8, 0.45); ball15(0.14, look.bowc || 0xff70a8, head, [0.72, 1.28, 0.2], 1, 0.8, 0.45); ball15(0.07, look.bowc || 0xff70a8, head, [0.57, 1.28, 0.2]); }
  if (H === 'curly') [[-0.5, 1.3, 0.2], [0, 1.37, 0.25], [0.5, 1.3, 0.2], [-0.6, 1.08, -0.3], [0.6, 1.08, -0.3], [0, 1.34, -0.35], [-0.64, 0.7, -0.2], [0.64, 0.7, -0.2]].forEach(([x, y, z]) => ball15(0.23, hc, head, [x, y, z]));
  if (H === 'fluffy') [[-0.58, 0.9, 0], [0.58, 0.9, 0], [-0.38, 1.18, 0.1], [0.2, 1.22, 0.05], [0.48, 1.12, -0.2], [-0.2, 1.18, -0.3], [0, 1.0, -0.48]].forEach(([x, y, z]) => ball15(0.26, hc, head, [x, y, z]));
  if (H === 'ring') { box(0.14, 0.4, 0.8, hc, -0.62, 0.75, -0.1, head); box(0.14, 0.4, 0.8, hc, 0.62, 0.75, -0.1, head); box(1.24, 0.4, 0.14, hc, 0, 0.75, -0.52, head); }
  const T = look.hat, tc = look.hatc;
  const dome = (sx, sy, sz, y, len = 0.5, tilt = 0) => part15(sqGeo15(3, 16, 7, Math.PI * len), tc, head, [0, y, 0], [sx, sy, sz], [tilt, 0, 0]);
  if (T === 'cap' || T === 'army') { dome(1.3, 1.0, 1.16, 1.0, 0.5, -0.06); part15(geoCyl, tc, head, [0, 1.03, 0.62], [1.0, 0.07, 0.62]); if (T === 'army') ball15(0.08, 0xf0c030, head, [0, 1.22, 0.6], 1, 1, 0.4); }
  if (T === 'beanie') { dome(1.32, 1.25, 1.18, 0.98); part15(geoCyl, tc, head, [0, 1.0, 0], [1.36, 0.2, 1.22]); }
  if (T === 'pulldown') { dome(1.36, 1.6, 1.22, 0.62, 0.55); ball15(0.16, tc, head, [0, 1.52, 0]); }
  if (T === 'sun') { cyl(1.0, 0.06, tc, 0, 1.12, 0, head); cyl(0.6, 0.36, tc, 0, 1.3, 0, head); cyl(0.62, 0.1, look.bandc || 0x8a4a2a, 0, 1.18, 0, head); }
  if (T === 'cowboy') { part15(geoCyl, tc, head, [0, 1.1, 0], [1.95, 0.08, 1.5]); box(1.0, 0.5, 0.9, tc, 0, 1.38, 0, head); part15(geoCyl, 0x5a3a20, head, [0, 1.18, 0], [1.04, 0.1, 0.94]); }
  if (T === 'wizard') { cyl(0.9, 0.06, tc, 0, 1.1, 0, head); cone(0.58, 1.4, tc, 0, 1.82, 0, head); sph(0.12, 0xf0d040, 0.2, 1.5, 0.45, head); }
  if (T === 'crown') { cyl(0.5, 0.3, 0xf0c030, 0, 1.25, 0, head); for (let i = 0; i < 5; i++) cone(0.09, 0.26, 0xf0c030, Math.cos(i * 1.26) * 0.42, 1.5, Math.sin(i * 1.26) * 0.42, head); sph(0.08, 0xd02040, 0, 1.3, 0.5, head); }
  if (T === 'wide') { part15(geoCyl, tc, head, [0, 1.08, 0], [1.75, 0.06, 1.75]); dome(1.1, 0.75, 1.0, 1.08); }
  if (T === 'helmet') dome(1.36, 1.3, 1.22, 0.62, 0.55, -0.1);
  // arms and legs: ball joint, tapered limb, mitten hand, rounded shoe
  const glove = look.glove || skin, sleeve = look.sleeve || look.top;
  const arm = (sx) => { const p = new THREE.Group(); p.position.set(sx * 0.6 * W, 0.8, 0); torso.add(p);
    part15(tap15(0.15, 0.13, 0.42), sleeve, p);
    ball15(0.17, glove, p, [0, -0.69, 0.02], 1.02, 1.05, 1, undefined, SPH_LO15); ball15(0.065, glove, p, [-sx * 0.13, -0.62, 0.1]); return p; };
  const leg = (sx) => { const p = new THREE.Group(); p.position.set(sx * 0.26, 0.02, 0); hips.add(p);
    part15(tap15(0.2, 0.17, 0.74), look.bot, p);
    ball15(0.22, look.shoe || 0x2a2a2a, p, [0, -0.95, 0.09], 1, 0.62, 1.4, undefined, SPH_LO15); return p; };
  const armL = arm(-1), armR = arm(1), legL = leg(-1), legR = leg(1);
  const acc = Array.isArray(look.acc) ? look.acc : look.acc ? [look.acc] : [];
  for (const k of acc) addAcc(k, { torso, head, armL, armR, hips, look });
  root.scale.setScalar(s);
  const rig = { kind: 'human', root, hips, torso, head, armL, armR, legL, legR, phase: Math.random() * 6, act: null, actT: 0, idleK: Math.random() * 10 };
  addOutlines(root, true, 0.3); RIG15.built++;
  return rig;
}
makeRig = function (look) {
  const k = P14.k, mx = P14.max; P14.k = 0.38; P14.max = 0.26;
  let r; try { r = makeRig15(look || {}); } finally { P14.k = k; P14.max = mx; }
  try { const s = (look && look.s) || 1; blob12(r.root, 0.62 * s, 0.62 * s, 0.17); } catch (e) { }
  return r;
};
// rounder dogs and bots too
const _makeDog14 = makeDog; makeDog = function () { const k = P14.k, mx = P14.max; P14.k = 0.36; P14.max = 0.22; try { return _makeDog14.apply(this, arguments); } finally { P14.k = k; P14.max = mx; } };
const _makeBot14 = makeBot; makeBot = function () { const k = P14.k, mx = P14.max; P14.k = 0.3; P14.max = 0.25; try { return _makeBot14.apply(this, arguments); } finally { P14.k = k; P14.max = mx; } };
window.__oj14.RIG15 = RIG15;
