// What the buildings and tents of the valley are made of. The people keep their own materials (render/materials.js); these are
// for things that stand still: dressed stone laid in courses, weathered rock, and canvas. All of it is worked out in the shader
// from the piece's own coordinates: no textures to load, and the courses run on from one box of a wall to the next. OURS.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE } from '../render/materials.js';

// light come up off the ground: what keeps a wall in shade from going the blue of the sky. Set from the hour (ford.js).
export const BOUNCE = { uBounce: { value: new THREE.Color(0.1, 0.09, 0.07) } };

const BUMP = /* glsl */`
  vec3 surfBump(vec3 vp, vec3 N, float h, float s){ vec3 sx = dFdx(vp), sy = dFdy(vp), r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1);
    vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * N - s * g); }`;
function surface(key, o, body, uniforms = {}) {
  const m = new THREE.MeshStandardMaterial({ color: o.color || '#ffffff', roughness: o.rough ?? 0.92, metalness: 0, side: o.side ?? THREE.FrontSide, envMapIntensity: o.env ?? 0.6 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, BOUNCE, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp, vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position; vLn = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vLp, vLn; uniform vec3 uBounce; ${Object.keys(uniforms).map(k => `uniform ${uniforms[k].type} ${k};`).join(' ')} float gBump = 0.0, gBumpK = 0.0;\n${NOISE}${BUMP}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 p = vLp, n = abs(vLn), col = diffuseColor.rgb;\n${body}\ndiffuseColor.rgb = col; }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (gBumpK > 0.0) normal = surfBump(-vViewPosition, normal, gBump, gBumpK);')
      .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * uBounce;\n#include <opaque_fragment>');
  };
  m.userData.own = !['rock', 'timber', 'flag'].includes(key);   /* its pattern is laid out from the piece's own middle, so it can't be joined to one standing elsewhere */
  m.customProgramCacheKey = () => 'surf-' + key; return m;
}
const U = (type, value) => ({ type, value });

// dressed stone. course: how tall a row is; block: how long a stone; foot: the height the damp and the moss come up from; moss 0..1
export function masonry(o = {}) {
  return surface('masonry', o, `
    float u = n.x > n.z ? p.z : p.x, v = p.y; if (n.y > 0.6) { u = p.x; v = p.z; }
    float row = floor(v / uCourse), face = n.y > 0.6 ? 3.0 : n.x > n.z ? 1.0 : 2.0;
    float len = uBlock * (0.75 + gh(vec3(row, face, 5.0)) * 0.5), cu = u / len + gh(vec3(row, face, 1.0)) * 7.0, id = floor(cu);
    float a = fract(cu) * len, b = fract(v / uCourse) * uCourse, wob = (gn(p * 11.0) - 0.5) * 0.022;
    float e = min(min(a, len - a), min(b, uCourse - b)) + wob, px = fwidth(u) + fwidth(v), near = 1.0 - smoothstep(0.03, 0.16, px);
    float joint = (1.0 - smoothstep(0.008, 0.026 + px, e)) * mix(0.35, 1.0, near), tone = gh(vec3(id, row, face));
    float big = gf(p * 0.8), mid = gf(p * 4.0), fine = gn(p * 46.0);
    col *= 0.86 + tone * 0.2 + (big - 0.5) * 0.22 + (mid - 0.5) * 0.16 + (fine - 0.5) * 0.08 * near;
    col = mix(col, col * vec3(1.07, 0.98, 0.86), smoothstep(0.55, 0.95, tone) * 0.7);   // a warmer stone here and there
    col = mix(col, col * vec3(0.94, 0.98, 1.03), smoothstep(0.3, 0.0, tone) * 0.5);
    float run = gn(vec3(u * 5.0, v * 0.35, face)) * gn(vec3(u * 17.0, v * 0.8, face + 4.0));   // rain, where it has run down the face for years
    col *= 1.0 - smoothstep(0.32, 0.6, run) * 0.28 * step(n.y, 0.6);
    col *= 1.0 - joint * 0.5;
    float up = p.y - uFoot, damp = 1.0 - smoothstep(0.0, 0.55, up + (mid - 0.5) * 0.5);
    col *= 1.0 - damp * 0.3 * uMoss;
    float ms = smoothstep(0.52, 0.7, mid + joint * 0.14 + (1.0 - smoothstep(0.0, 1.1, up)) * 0.24 + (n.y > 0.6 ? 0.06 : 0.0)) * uMoss;
    col = mix(col, mix(vec3(0.13, 0.16, 0.06), vec3(0.26, 0.29, 0.11), fine), ms * 0.8);
    gBump = (smoothstep(0.0, 0.035, e) * 0.012 + mid * 0.01 + ms * 0.008); gBumpK = near * 0.9;`,
  { uCourse: U('float', o.course ?? 0.3), uBlock: U('float', o.block ?? 0.56), uFoot: U('float', o.foot ?? 0), uMoss: U('float', o.moss ?? 0.5) });
}
// a stone as it was found: strata, speckle, lichen on the top of it
export function rock(o = {}) {
  return surface('rock', o, `
    float big = gf(p * 2.4), mid = gf(p * 9.0), fine = gn(p * 70.0), near = 1.0 - smoothstep(0.01, 0.06, fwidth(p.x) + fwidth(p.y) + fwidth(p.z));
    col *= 0.74 + big * 0.42 + (mid - 0.5) * 0.24 + (fine - 0.5) * 0.14 * near;
    col = mix(col, col * vec3(1.1, 0.97, 0.84), smoothstep(0.5, 0.75, big));
    col *= 1.0 - smoothstep(0.03, 0.0, abs(fract(p.y * 3.1 + big * 1.6) - 0.5)) * 0.2 * near;
    float li = smoothstep(0.6, 0.68, gf(p * 6.0 + 9.0)) * smoothstep(0.1, 0.7, vLn.y + 0.35);
    col = mix(col, mix(vec3(0.42, 0.42, 0.27), vec3(0.62, 0.6, 0.45), fine), li * 0.6 * uMoss);
    gBump = mid * 0.03 + fine * 0.003; gBumpK = near * 0.8;`, { uMoss: U('float', o.moss ?? 0.7) });
}
// tent canvas: sun-bleached at the ridge, muddy at the hem, creased where it is pulled, patched where it has torn, and a band
// of the House's colour painted round it behind the door
export function canvas(o = {}) {
  return surface('canvas', { side: THREE.DoubleSide, ...o }, `
    float big = gf(p * 1.7), mid = gf(p * 7.0), px = fwidth(p.z) + fwidth(p.y), near = 1.0 - smoothstep(0.004, 0.02, px);
    float down = clamp(1.0 - p.y / uTall, 0.0, 1.0);
    col *= 0.86 + (big - 0.5) * 0.3 + (mid - 0.5) * 0.14 + (1.0 - down) * 0.12;
    float weave = 1.0 - smoothstep(0.0004, 0.0012, px); col *= 0.97 + (0.02 * sin(p.z * 900.0) + 0.02 * sin(p.y * 900.0)) * weave;   // only where a thread is wider than a pixel, or it crawls
    float pull = gn(vec3(p.z * 9.0 + down * 2.0 * sin(p.z * 3.0), down * 1.6, 2.0));   // creases, fanning from the ridge
    col *= 0.93 + pull * 0.13;
    vec2 q = vec2(p.z * 1.9 + 3.0, p.y * 2.3), c = floor(q), f = abs(fract(q) - 0.5);   // a patch, and the stitches round it
    float has = step(0.86, gh(vec3(c, sign(p.x) + 3.0))), d = max(f.x / 0.34, f.y / 0.3), in_ = has * step(d, 1.0);
    col = mix(col, col * (gh(vec3(c, 9.0)) > 0.5 ? vec3(0.8, 0.76, 0.68) : vec3(1.06, 1.02, 0.92)), in_);
    col *= 1.0 - has * near * step(0.86, d) * step(d, 0.93) * step(0.45, fract((f.x > 0.3 ? p.y : p.z) * 26.0)) * 0.5;
    float band = smoothstep(0.012, 0.0, abs(p.z - uBand) - 0.12) * step(0.02, abs(p.x));
    col = mix(col, uHouse * (0.75 + big * 0.4) , band * (0.86 - smoothstep(0.55, 0.75, mid) * 0.5));
    float mud = 1.0 - smoothstep(0.02, 0.3, p.y + (mid - 0.5) * 0.3);
    col = mix(col, vec3(0.2, 0.15, 0.1), mud * 0.62);
    gBump = pull * 0.03 + mid * 0.006; gBumpK = 0.8;`,
  { uTall: U('float', o.tall ?? 1.35), uBand: U('float', o.band ?? 0.7), uHouse: U('vec3', new THREE.Color(o.house || '#4f3690')) });
}

// marble: cloud and veins through the solid, so a column and the wall behind it need no picture. drum: the radius of a round wall, to lay it in courses
export function marble(o = {}) {
  return surface('marble', { rough: 0.5, ...o }, `
    float near = 1.0 - smoothstep(0.01, 0.07, fwidth(p.x) + fwidth(p.y) + fwidth(p.z)); vec3 q = p + (gf(p * 1.3) - 0.5) * 1.1;
    float v1 = 1.0 - abs(gn(q * vec3(1.6, 0.9, 1.6)) * 2.0 - 1.0), v2 = 1.0 - abs(gn(q * 4.3 + 7.0) * 2.0 - 1.0), cl = gf(p * 1.7 + 3.0);
    col *= 0.86 + cl * 0.26; col = mix(col, col * vec3(0.62, 0.63, 0.68), smoothstep(0.9, 0.995, v1) * 0.6 + smoothstep(0.93, 1.0, v2) * 0.25 * near);
    if (uDrum > 0.0) { float u = atan(p.x, p.z) * uDrum, row = floor(p.y / uCourse), cu = u / uBlock + row * 0.5, id = floor(cu), a = fract(cu) * uBlock, b = fract(p.y / uCourse) * uCourse, px = fwidth(p.y) + fwidth(p.x) + fwidth(p.z);
      float e = min(min(a, uBlock - a), min(b, uCourse - b)), j = 1.0 - smoothstep(0.006, 0.02 + px, e); col *= 0.9 + gh(vec3(id, row, 2.0)) * 0.18; col *= 1.0 - j * 0.5; gBump = smoothstep(0.0, 0.03, e) * 0.01; gBumpK = near * 0.8; }
    col *= 1.0 - uGrime * (1.0 - smoothstep(0.0, 1.5, p.y + (cl - 0.5) * 1.1)) * 0.55;`,
  { uDrum: U('float', o.drum ?? 0), uCourse: U('float', o.course ?? 0.8), uBlock: U('float', o.block ?? 1.55), uGrime: U('float', o.grime ?? 0) });
}
// posts, poles and planks: grain, checks where it has dried, paler where the weather has had it
export function timber(o = {}) {
  return surface('timber', { rough: 0.9, ...o }, `
    float gr = gn(vec3(p.x * 34.0, p.y * 2.6, p.z * 34.0)), kn = gf(p * 3.0), near = 1.0 - smoothstep(0.004, 0.03, fwidth(p.x) + fwidth(p.y) + fwidth(p.z));
    col *= 0.78 + kn * 0.34 + (gr - 0.5) * 0.4 * mix(0.3, 1.0, near);
    col = mix(col, col * vec3(1.18, 1.16, 1.12) + 0.02, smoothstep(0.45, 0.8, gf(p * 1.3 + 5.0)) * 0.6);
    col *= 1.0 - smoothstep(0.7, 0.78, gr) * 0.45 * near;
    gBump = gr * 0.004; gBumpK = near * 0.7;`);
}
// flags, ribbons, hangings: dyed cloth, with some of the light coming through it
export function flag(o = {}) {
  return surface('flag', { side: THREE.DoubleSide, rough: 0.92, ...o }, `
    float w = gf(p * 5.0); col *= 0.84 + w * 0.32; col += col * 0.12;`);
}

// Things built of many small pieces, joined into one mesh for each material, in the group's own space. What moves, what is put
// away on some days, and what has two materials is left as it is (keep: pieces, or the groups they are in).
export function bakeStill(grp, keep = [], far = false) {   /* far: pieces that stand apart from each other */
  const by = new Map(), inv = new THREE.Matrix4(), rel = new THREE.Matrix4(); grp.updateWorldMatrix(true, true); inv.copy(grp.matrixWorld).invert();
  const held = (m) => { for (let q = m; q && q !== grp; q = q.parent) if (keep.includes(q) || q.visible === false) return true; return false; };
  grp.traverse(m => { if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.children.length || Array.isArray(m.material) || (far && m.material.userData.own) || held(m)) return;
    const k = m.material.uuid + '|' + m.castShadow + m.receiveShadow + m.renderOrder; (by.get(k) || by.set(k, []).get(k)).push(m); });
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const gs = list.map(m => { const g = m.geometry.clone().applyMatrix4(rel.multiplyMatrices(inv, m.matrixWorld)), n = g.attributes.position.count;
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
      if (!g.index) g.setIndex([...Array(n).keys()]); g.morphAttributes = {}; return g; });
    const geo = mergeGeometries(gs, false); gs.forEach(g => g.dispose()); if (!geo) continue;
    const one = new THREE.Mesh(geo, list[0].material); one.castShadow = list[0].castShadow; one.receiveShadow = list[0].receiveShadow; one.renderOrder = list[0].renderOrder; grp.add(one);
    for (const m of list) { m.removeFromParent(); m.geometry.dispose(); }
  }
  return grp;
}

// One shadow for everything that stands still: the pieces keep their own looks, but the light is asked once for all of them and not
// once each. What moves or is put away (keep) goes on casting its own. Drawn for the light only; for the eye it has nothing in it.
export function oneShade(grp, keep = []) {
  const inv = new THREE.Matrix4(), rel = new THREE.Matrix4(), pos = [], idx = [], v = new THREE.Vector3(); grp.updateWorldMatrix(true, true); inv.copy(grp.matrixWorld).invert(); let n = 0, base = 0;
  const held = (m) => { for (let q = m; q && q !== grp; q = q.parent) if (keep.includes(q) || q.visible === false) return true; return false; }, list = [];
  grp.traverse(m => { if (m.isMesh && m.castShadow && !m.isSkinnedMesh && !m.isInstancedMesh && !held(m)) list.push(m); }); if (list.length < 2) return null;
  for (const m of list) { const P = m.geometry.attributes.position, I = m.geometry.index, k = I ? I.count : P.count; rel.multiplyMatrices(inv, m.matrixWorld); const flip = rel.determinant() < 0;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(rel); pos.push(v.x, v.y, v.z); }
    for (let i = 0; i < k; i += 3) { const a = base + (I ? I.getX(i) : i), b = base + (I ? I.getX(i + 1) : i + 1), c = base + (I ? I.getX(i + 2) : i + 2); flip ? idx.push(a, c, b) : idx.push(a, b, c); }
    base += P.count; m.castShadow = false; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); n = idx.length;
  const one = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, depthWrite: false })); one.name = 'shade'; one.castShadow = true; one.renderOrder = -9;
  g.setDrawRange(0, 0); one.onBeforeShadow = () => g.setDrawRange(0, n); one.onAfterShadow = () => g.setDrawRange(0, 0); grp.add(one); return one;
}
