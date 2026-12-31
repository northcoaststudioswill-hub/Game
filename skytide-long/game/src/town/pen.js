// The pen (Joris): how small things are drawn for the town. Everything ends up in very few meshes: one per material and cell, and what moves is moved by the vertex shader, never by the processor.
//   P.at([x, y, z], yaw, () => { ... })   a local frame; +z is away from the wall, towards the street
//   P.item(fade, () => { ... }, o, when)  everything inside belongs together and shrinks away softly beyond `fade` metres (0 = always there). when: '+lock' it is only there once that door's level is cleared, '-lock' only until then
//   P.add(slot, geometry, colour, { p, r, s, move, amp, ph, piv, kick })   slot: 'paint' | 'wood' | 'cloth' | 'glow'
//   move: 'cloth' hangs and flutters (amp may be a function of local x, y, z) · 'swing' about piv · 'hop' a lid, amp = distance from its hinge · 'float' on water about piv · 'awning'
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { material } from '../art/materials.js';

const C = new THREE.Color(), V = new THREE.Vector3(), MOVE = { cloth: 1, swing: 2, float: 3, awning: 4, hop: 5 };
export const KICKS = 24, kick = { value: new Float32Array(KICKS) }, lit = { value: 1 }, DOORS = ['rigging', 'scales', 'lock', 'clock', 'sleepers'], done = { value: new Float32Array(6) };   // done[1..5] = G.town.k of the five doors
export const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
// on LOW everything round has fewer corners; one does not see it, the phone does
let few = false; export const setFew = v => { few = v; }; const seg = (n, min = 5) => few ? Math.max(min, Math.round(n * .62)) : n;
export const box = (w, h, d, a = 1, b = 1, c = 1) => new THREE.BoxGeometry(w, h, d, a, b, c);
export const cyl = (a, b, h, n = 9, open = false) => new THREE.CylinderGeometry(a, b, h, seg(n, n < 5 ? n : 5), 1, open);
export const sph = (r, w = 9, h = 6, ...a) => new THREE.SphereGeometry(r, seg(w), seg(h, 3), ...a);
export const cone = (r, h, n = 9, a = 1, open = false) => new THREE.ConeGeometry(r, h, seg(n), few ? 1 : a, open);
export const lathe = (pts, n = 10) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg(n, 6));
export const tor = (R, r, a = 5, b = 12, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, seg(a, 3), seg(b, 6), arc);
export const line = (pts, r = .03, sg = 8, n = 4) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), few ? Math.max(4, Math.round(sg * .6)) : sg, r, seg(n, 3));
export const stick = (a, b, r = .04, n = 5, r2 = r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), g = cyl(r2, r, l, n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); return g.translate(...A.lerp(B, .5).toArray()); };
// a flat piece cut along an outline in x, y
export const flat = (pts, th = .04) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 4 }); return g.translate(0, 0, -th / 2); };
// a sheet of cloth, wide(v) = half width at v = 0 (top) .. 1 (hem), hanging down from y = 0
export const sheet = (wide, h, nx = 4, ny = 4, belly = 0) => { const f = typeof wide === 'function' ? wide : () => wide, g = new THREE.PlaneGeometry(2, 1, nx, ny).translate(0, -.5, 0), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const v = -a.getY(i), u = a.getX(i); a.setXYZ(i, u * f(v), -v * h, belly * Math.sin(v * Math.PI) * (1 - u * u)); } g.computeVertexNormals(); return g; };

const HEAD = `attribute vec4 aO, aW; uniform float jKick[${KICKS}], jDone[6];`;
const BODY = `
{ vec3 jq = transformed; float jk = aW.z;
  if (jk > .5) {
    float jph = aW.y;
    if (jk < 1.5) { // hangs from its line: gusts come over the town, all washing answers one after the other
      float gust = .45 + .55 * sin(skTime * .5 - (jq.x + jq.z) * .06), w = aW.x; jph += (jq.x - jq.z) * .8;
      jq += normal * w * (.5 * gust + .5 * sin(skTime * 2.1 + jph - jq.y * 2.2) * gust + .16 * sin(skTime * 4.7 + jph * 2.3));
      vec3 aw = jq - skHero; float ad = length(aw); jq += vec3(aw.x, 0., aw.z) / max(ad, .3) * smoothstep(1.6, .3, ad) * min(w * 2.4, .5);   // he runs through it
    } else if (jk < 2.5) { vec3 r = jq - aO.xyz; float a = aW.x * sin(skTime * 1.35 + jph) + (aW.w > 11.5 ? jKick[int(aW.w + .5)] : 0.), b = aW.x * .7 * sin(skTime * 1.07 + jph * 1.7); jq += vec3(-r.y * a, abs(r.y) * (a * a + b * b) * .5, -r.y * b); }
    else if (jk < 3.5) { vec3 r = jq - aO.xyz; float a = aW.x * sin(skTime * .9 + jph), b = aW.x * .6 * sin(skTime * .7 + jph * 1.9); jq += vec3(-r.y * a, r.x * a + r.z * b + aW.x * 1.2 * sin(skTime * .8 + jph), -r.y * b); }
    else if (jk > 4.5) jq.y += aW.x * abs(jKick[int(aW.w + .5)]);   // a lid that hops: amp is how far each point lies from its hinge
    else { jq.y -= aW.x * jKick[int(aW.w + .5)]; jq.y += aW.x * .03 * sin(skTime * 1.7 + jph + jq.x * 1.3 + jq.z); }
  }
  if (jk < 3.5 && abs(aW.w) > .5 && aW.w < 6.) { float jd = jDone[int(abs(aW.w) + .5)]; if (aW.w < 0.) jd = 1. - jd; jq = aO.xyz + (jq - aO.xyz) * jd * (1. + .35 * sin(jd * 3.1416)); }   // comes or goes with a level
  if (aO.w > 0.) jq = aO.xyz + (jq - aO.xyz) * (1. - smoothstep(aO.w * .8, aO.w, distance(aO.xyz, cameraPosition)));
  transformed = jq; }`;
const mats = {};
function mat(slot) {
  if (mats[slot]) return mats[slot]; let m;
  if (slot === 'glow') { // a lamp is a warm body with a bright heart, not a flat disc
    m = new THREE.MeshBasicMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.uniforms.jKick = kick; s.uniforms.jDone = done; s.uniforms.jLit = lit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float skTime; uniform vec3 skHero; varying vec3 vJn, vJv; ' + HEAD).replace('#include <begin_vertex>', '#include <begin_vertex>' + BODY + '\nvJn = normalize(mat3(modelMatrix) * normal); vJv = normalize(cameraPosition - transformed);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float jLit; varying vec3 vJn, vJv;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat jf = max(0., dot(normalize(vJn), normalize(vJv))); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.34, .30, .42), mix(diffuseColor.rgb * vec3(.95, .62, .42), diffuseColor.rgb * 1.25 + vec3(.10, .08, .03), jf * jf), jLit);'); }; m.customProgramCacheKey = () => 'jorisglow';
  } else {
    m = material(slot === 'wood' ? 'wood' : 'bone', { vertexColors: true, joris: slot, side: slot === 'cloth' ? THREE.DoubleSide : THREE.FrontSide }); const old = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => { old(s, r); s.uniforms.jKick = kick; s.uniforms.jDone = done; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', '#include <begin_vertex>' + BODY); }; m.customProgramCacheKey = () => 'joris';
  }
  return mats[slot] = m;
}

// Six meshes for the whole town. Every step of three metres or fifteen degrees their INDEX is written anew with only what is near and in front of the lens: few draw calls AND few triangles, and nothing is ever built or thrown away.
// one: true  small and large things in one mesh a material (for a place with few of them: three draws and two for the shadow). hide(item, lens): true = not at all now, for a house with storeys
export function createPen(K, { seed = 5, few: low = false, one = false, name = 'dress-town', hide = null } = {}) {
  const bins = new Map(), solids = [], items = [], glows = []; let M = new THREE.Matrix4(), O = [0, 0, 0], fade = 0, when = 0, item = null, n = 0; const rand = rng(seed), W = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M), B = new THREE.Box3(), last = new THREE.Vector3(1e9, 0, 0), lastD = new THREE.Vector3(), D = new THREE.Vector3(), k = low ? .72 : 1;
  const P = {
    rand, W, glows, solids, items, tris: 0, by: {}, tag: '',
    at(p, yaw, fn, s = 1) { const old = M; M = old.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(Array.isArray(yaw) ? new THREE.Euler(...yaw, 'YXZ') : new THREE.Euler(0, yaw, 0)), new THREE.Vector3(s, s, s))); const r = fn(); M = old; return r; },
    item(far, fn, o = [0, 0, 0], w) { const a = O, b = fade, c = when, d = item; O = W(...o).toArray(); fade = far * k; if (w) when = (w[0] === '-' ? -1 : 1) * (DOORS.indexOf(w.slice(1)) + 1); item = far ? { box: new THREE.Box3(), far: fade } : null; if (item) items.push(item); const r = fn(); O = a; fade = b; when = c; item = d; return r; },
    add(slot, g, colour = 0xffffff, { p, r, s, move, amp = .1, ph, piv, kick: kk = 0, dark = .72, face } = {}) {
      const kind = g.type; g = g.clone(); for (const q of Object.keys(g.attributes)) if (q !== 'position' && q !== 'normal') g.deleteAttribute(q);
      const quads = slot === 'cloth' && typeof colour === 'function' && kind === 'PlaneGeometry'; if (quads) g = g.toNonIndexed(); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));   // stripes on cloth have an edge, they do not run into each other
      const a = g.attributes.position, c = a.count, col = new Float32Array(c * 3), aO = new Float32Array(c * 4), aW = new Float32Array(c * 4), f = typeof colour === 'function'; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yh = Math.max(.001, g.boundingBox.max.y - y0), o = piv ? W(...piv).toArray() : O, phase = ph ?? rand() * 6.28; if (!f && !face) C.set(colour);
      for (let i = 0; i < c; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); if (face) C.set(face(i - i % 3)); else if (quads) { if (i % 6 === 0) { let X = 0, Y = 0, Z = 0; for (let j = 0; j < 6; j++) { X += a.getX(i + j); Y += a.getY(i + j); Z += a.getZ(i + j); } const v = colour(X / 6, Y / 6, Z / 6); if (v !== undefined) C.set(v); } } else if (f) { const v = colour(x, y, z); if (v !== undefined) C.set(v); }
        const q = slot === 'glow' ? 1 : dark + (1 - dark) * Math.min(1, (y - y0) / yh * 1.6); col[i * 3] = C.r * q; col[i * 3 + 1] = C.g * q; col[i * 3 + 2] = C.b * q; if (move || when || kk) aW.set([!move ? 0 : typeof amp === 'function' ? amp(x, y, z) : amp, phase, MOVE[move] || 0, kk || when], i * 4); }
      if (r || s || p) g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...(p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s || 1, s || 1, s || 1)));
      g.applyMatrix4(M); g.computeBoundingBox(); let it = item, oo = o, ff = fade; if (!it) { const R = g.boundingBox.getSize(V).length() / 2; it = { box: g.boundingBox.clone(), far: Math.min(175, Math.max(58, R * 110)) * k }; items.push(it); if (!move && !when && it.far < 170 * k) { oo = g.boundingBox.getCenter(V).toArray(); ff = it.far; } } else it.box.union(g.boundingBox);   // what stands for itself vanishes by its size
      for (let i = 0; i < c; i++) aO.set([oo[0], oo[1], oo[2], ff], i * 4); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aO', new THREE.BufferAttribute(aO, 4)); g.setAttribute('aW', new THREE.BufferAttribute(aW, 4)); g.morphAttributes = {};
      const key = slot + (one || item ? 1 : 0); (bins.get(key) || bins.set(key, { slot, big: one || !item, list: [], who: [] }).get(key)).list.push(g); bins.get(key).who.push(it); P.tris += g.index.count / 3; P.by[P.tag || '-'] = (P.by[P.tag || '-'] || 0) + g.index.count / 3; n++; return P;
    },
    // what one bumps into or stands on: a plain box (or any geometry) nobody sees. bounce = metres it flings one up; oneWay = only from above
    solid(w, h, d, p = [0, 0, 0], { r = [0, 0, 0], surface = 'wood', ...ud } = {}) { const g = w.isBufferGeometry ? w : box(w, h, d); g.rotateZ(r[2]).rotateX(r[0]).rotateY(r[1]).translate(...p).applyMatrix4(M); const m = new THREE.Mesh(g); Object.assign(m.userData, { surface, camIgnore: true, ...ud }); m.updateMatrixWorld(true); K.colliders.push(m); solids.push(m); return m; },
    glow(p, r = 1) { glows.push([W(...p), r, when]); },
    finish() {
      const root = new THREE.Group(); root.name = name; for (const it of items) { it.c = it.box.getCenter(new THREE.Vector3()); it.r = it.box.getSize(V).length() / 2; }
      for (const b of bins.values()) { const g = b.list.length > 1 ? mergeGeometries(b.list) : b.list[0], src = new Uint32Array(g.index.array); g.setIndex(new THREE.BufferAttribute(new Uint32Array(src), 1).setUsage(THREE.DynamicDrawUsage)); const m = new THREE.Mesh(g, mat(b.slot)); m.name = 'dress-' + b.slot + (b.big ? '-big' : ''); m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = b.slot !== 'glow' && (b.big || !low) && !(one && b.slot === 'cloth'); m.receiveShadow = b.slot !== 'glow'; root.add(m); let at = 0; b.cuts = b.list.map((q, i) => { const c = [b.who[i], at, at += q.index.count]; return c; }); b.src = src; b.mesh = m; b.list = b.who = null; }
      root.userData.cuts = [...bins.values()]; root.userData.gone = it => !!hide?.(it, last);   // for the shadow picture (Rae, art/shade.js)
      K.root.add(root); P.meshes = root.children.length; P.pieces = n; return root;
    },
    again() { last.set(1e9, 0, 0); },   // hide() would now answer otherwise: look again in this picture
    see(cam) {
      const c = cam.position; cam.getWorldDirection(D); if (last.distanceToSquared(c) < 9 && D.dot(lastD) > .966) return; last.copy(c); lastD.copy(D);
      for (const it of items) { if (hide?.(it, c)) { it.on = false; continue; } const d = V.copy(it.c).sub(c), l = d.length(); it.on = l - it.r < it.far + 3 && (l < it.r + 15 || (d.dot(D) + it.r) / l > .42); }
      for (const b of bins.values()) { const ix = b.mesh.geometry.index, out = ix.array; let k = 0, s = -1, e = -1; for (const [it, u, v] of b.cuts) { if (!it.on) continue; if (u === e) { e = v; continue; } if (s >= 0) { out.set(b.src.subarray(s, e), k); k += e - s; } s = u; e = v; } if (s >= 0) { out.set(b.src.subarray(s, e), k); k += e - s; } b.mesh.geometry.setDrawRange(0, k); b.mesh.visible = k > 0; ix.clearUpdateRanges(); ix.addUpdateRange(0, k); ix.needsUpdate = true; }
    },
  };
  return P;
}
