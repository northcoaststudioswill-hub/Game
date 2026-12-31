/* RENDER: every light there is, by layer. Four things are worked out once and kept until something changes:
     a shadow of the street for each lamp, drawn from the lamp (one tile each in one big depth picture);
     bounced light, from the baker's file: one layer for each lamp, added up here into one small volume whenever a lamp changes;
     how far every point of the street is from something solid, from the map, for the dark in corners;
     a view from straight above, so that rain, puddles and drops know what is under a roof.
   People get a second, small shadow picture every frame, for the lamps nearest the player. */
import * as THREE from 'three';
import { NL } from './glsl.js';
export const CAST = 5, GRID = 4, HALF = 16;              /* the layer bit of things that throw shadows; tiles to a side; heights in half a volume */
const v = new THREE.Vector3(), w = new THREE.Vector3(), bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), RAD = Math.PI / 180;
const vecs = () => Array.from({ length: NL }, () => new THREE.Vector4());

/* how much of a lamp arrives, written the same way as lampK in glsl.js. The baker uses this one */
export function lampAt(b, dx, dy, dz, r2) { const q = Math.sqrt(r2), a = q / b.range; if (a >= 1) return 0; const a2 = a * a, k = 1 - a2 * a2, c = (dx * b.dir[0] + dy * b.dir[1] + dz * b.dir[2]) / (q || 1), t = Math.min(1, Math.max(0, (c - b.cos) / (b.inner - b.cos))), s = t * t * (3 - 2 * t), u = Math.min(1, Math.max(0, (2.6 - q) / 2.3)); return k * k * Math.max(s, b.spill * u * u * (3 - 2 * u)) / (b.flat ? 15 + r2 * 0.07 : r2 + 0.32); }
/* a lamp as the map or the minute wrote it, as one or more beams. "also" gives it more: { at, aim | look, angle | cone (across), range | reach }. "pool": { at, r } is a round light straight down */
export function beamsOf(d, layer = 'tonight') {
  const out = [], hard = layer === 'minute', soft = d.kind === 'neon' || d.kind === 'window';
  const add = (at, aim, angle, range, extra) => { const dir = [aim[0] - at[0], aim[1] - at[1], aim[2] - at[2]], l = Math.hypot(...dir) || 1; for (let i = 0; i < 3; i++) dir[i] /= l; const a = Math.min(80, angle); out.push({ at: [...at], dir, angle: a, range, cos: Math.cos(a * RAD), inner: Math.cos(a * RAD * (hard ? 0.955 : soft ? 0.2 : 0.55)), spill: hard ? 0 : soft ? 0.5 : 0.05, flat: hard ? 1 : 0, soft: hard ? 0.35 : soft ? 4 : 1, power: d.power || 40, through: d.through || null, kept: d.kind === 'neon' || !!d.keep, ...extra }); };
  add(d.at, d.aim || [d.at[0], 0, d.at[2]], d.angle || 62, d.range || 14); for (const q of d.also || []) add(q.at || d.at, q.aim || q.look, q.angle || (q.cone || 30) / 2, q.range || q.reach || d.range || 14);
  if (d.pool) { const p = d.pool, h = p.at[1]; add(p.at, [p.at[0], 0, p.at[2]], Math.atan2(p.r, h) / RAD, h + 3); } return out;
}

export function makeLights(game, gl, quad, U) {
  const { scene, layers } = game, sets = {}, lamps = new Map(), levels = new Map(), tiles = Array(GRID * GRID).fill(null); let S = 0, statRT = null, dynRT = null, dynN = 0, bake = null, bakeTex = null, builtFor = null, proxies = new Map(), sig = {}, sdfRT = null, covRT = null;
  for (const id of ['tonight', 'minute', 'memory', 'stage']) sets[id] = { id, beams: [], n: 0, P: vecs(), D: vecs(), C: vecs(), S: vecs(), T: vecs(), M: Array.from({ length: NL }, () => new THREE.Matrix4()), gi: null, stale: true, sky: 1, grey: -1 };
  const L = {
    sets, lamps,
    level(id) { let q = levels.get(id); if (!q) levels.set(id, q = { value: 1 }); return q; },
    add(d) { const layer = d.layer || 'tonight', set = sets[layer], old = lamps.get(d.id); if (old) drop(old); const l = { d, layer, level: d.level ?? 1, beams: d.light === false ? [] : beamsOf(d, layer), col: new THREE.Color(d.color || '#fff3dc') }; for (const b of l.beams) { b.lamp = l; b.tile = -1; b.dyn = -1; b.fresh = false; b.layer = -1; b.mat = null; set.beams.push(b); } lamps.set(d.id, l); L.level(d.id).value = l.level; match(set); set.stale = true; return set.beams.indexOf(l.beams[0]); },
    set(id, k) { const l = lamps.get(id); L.level(id).value = k; if (!l || l.level === k) return; l.level = k; l.moved = true; },
    clear(layer) { for (const l of [...lamps.values()]) if (l.layer === layer) { drop(l); lamps.delete(l.d.id); } sets[layer].stale = true; },
    /* the baker's file: { grid, layers } and its picture */
    baked(json, image) { bake = json; if (bakeTex) bakeTex.dispose(); bakeTex = null; if (json && image) { bakeTex = new THREE.Texture(image); bakeTex.flipY = false; bakeTex.generateMipmaps = false; bakeTex.minFilter = bakeTex.magFilter = THREE.NearestFilter; bakeTex.colorSpace = THREE.NoColorSpace; bakeTex.needsUpdate = true; } if (json) { const g = json.grid; U.uGi0.value.set(g.at[0], g.at[1], g.at[2], 1); U.uGi1.value.set(1 / (g.n[0] * g.step[0]), 1 / (g.n[1] * g.step[1]), 1 / (g.n[2] * g.step[2]), 1); } for (const s in sets) { match(sets[s]); sets[s].stale = true; } },
    dirty() { for (let i = 0; i < tiles.length; i++) if (tiles[i]) tiles[i].fresh = false; sig = {}; for (const m of proxies.values()) { m.geometry.dispose(); m.removeFromParent(); } proxies.clear(); },
    bytes: () => (statRT ? statRT.width * statRT.height * 3 : 0) + (dynRT ? dynRT.width * dynRT.height * 3 : 0), extra: () => (sdfRT ? sdfRT.width * sdfRT.height * sdfRT.depth : 0) + (covRT ? covRT.width * covRT.height * 5 : 0) + (bakeTex ? bake.size[0] * bake.size[1] * 4 : 0) + Object.values(sets).reduce((s, q) => s + (q.gi ? q.gi.width * q.gi.height * HALF * 2 * 8 : 0), 0)
  };
  function drop(l) { const set = sets[l.layer]; for (const b of l.beams) { if (b.tile >= 0) tiles[b.tile] = null; set.beams.splice(set.beams.indexOf(b), 1); } }
  /* which baked layer is this beam's? The one that was baked from the same place, pointing the same way. If the map moved since, none: it still shines, it only does not bounce */
function match(set) { for (const b of set.beams) { b.layer = -1; let near = 0.6; if (bake) for (let i = 0; i < bake.layers.length; i++) { const q = bake.layers[i]; if (!q.at) continue; const d = Math.hypot(q.at[0] - b.at[0], q.at[1] - b.at[1], q.at[2] - b.at[2]); if (d < near && q.dir[0] * b.dir[0] + q.dir[1] * b.dir[1] + q.dir[2] * b.dir[2] > 0.996) { near = d; b.layer = i; } } } }
  if (!gl) { L.update = L.shadows = L.apply = L.volume = L.place = L.tier = () => {}; return L; }

  /* ---------- pictures of depth */
  const depth = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: '#include <common>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\nvoid main(){\n#include <begin_vertex>\n#include <morphtarget_vertex>\n#include <skinbase_vertex>\n#include <skinning_vertex>\n vec4 w = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n w = instanceMatrix * w;\n#endif\n gl_Position = projectionMatrix * modelViewMatrix * w; }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }' }); depth.colorWrite = false; depth.polygonOffset = true; depth.polygonOffsetFactor = 1.6; depth.polygonOffsetUnits = 3;
  const depthRT = (W, H, compare) => { const t = new THREE.WebGLRenderTarget(W, H, { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); t.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedShortType); if (compare) { t.depthTexture.compareFunction = THREE.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter; } t.scissorTest = true; return t; };
  const cam = new THREE.PerspectiveCamera(), top = new THREE.OrthographicCamera(), proxyRoot = new THREE.Group(); cam.layers.set(CAST); top.layers.set(CAST); proxyRoot.visible = false; scene.add(proxyRoot);
  const mark = o => { if (o.isMesh) { if (o.castShadow) o.layers.enable(CAST); else o.layers.disable(CAST); } }, only = (a, b) => { for (const n in layers.groups) layers.groups[n].visible = n === a || n === b; };
  function into(rt, x, y, s, sy, c) { rt.viewport.set(x, y, s, sy); rt.scissor.set(x, y, s, sy); const bg = scene.background; scene.background = null; scene.overrideMaterial = depth; gl.setRenderTarget(rt); gl.render(scene, c); scene.overrideMaterial = null; scene.background = bg; }
  function aim(b) { cam.fov = Math.min(150, b.angle * 2 + 5); cam.aspect = 1; cam.near = b.flat ? 0.45 : 0.22; cam.far = b.range + 0.2; cam.position.fromArray(b.at); cam.up.set(0, 1, 0); if (Math.abs(b.dir[1]) > 0.93) cam.up.set(0, 0, 1); v.fromArray(b.dir).add(cam.position); cam.lookAt(v); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (!b.mat) b.mat = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).premultiply(bias); }
  /* what stands in a witness's way comes from the map, box by box, so that a lie can shine through exactly what the map says it does ("through") */
  function proxy(through) {
    const k = through ? through.join() : ''; let m = proxies.get(k); if (m) return m; const map = game.world.map, sol = game.world.solids, P = [], I = []; const box = (x, y0, z, hx, y1, hz, c, s) => { const n = P.length / 3; for (const [a, b, d] of [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]) { const lx = a * hx, lz = d * hz; P.push(x + lx * c + lz * s, b ? y1 : y0, z - lx * s + lz * c); } for (const i of [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2, 2, 6, 7, 2, 7, 3, 3, 7, 4, 3, 4, 0]) I.push(n + i); };
    if (map && sol) { for (let i = 0; i < sol.n; i++) { if (sol.off[i] || sol.open[i] || (through && through.includes(sol.id[i]))) continue; const o = i * 9, d = sol.d; box(d[o], d[o + 1], d[o + 2], d[o + 3], d[o + 4], d[o + 5], d[o + 6], d[o + 7]); } for (const f of map.floors) if (f.y > 0.02) box(f.at[0], 0, f.at[1], f.size[0] / 2, f.y, f.size[1] / 2, 1, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); m = new THREE.Mesh(g, depth); m.layers.set(CAST); m.frustumCulled = false; proxyRoot.add(m); proxies.set(k, m); return m;
  }
  function statics(set) { for (const b of set.beams) {
    if (b.lamp.level < 0.002 && b.tile < 0) continue; if (b.tile < 0) { const i = tiles.indexOf(null); if (i < 0) continue; tiles[i] = b; b.tile = i; b.fresh = false; } if (b.fresh) continue; b.fresh = true; aim(b);
    const own = set.id === 'minute'; if (own) { only('minute'); for (const o of layers.groups.minute.children) if (o.userData.noReflection) { o.userData.was = o.visible; o.visible = false; } layers.groups.minute.traverse(mark); proxyRoot.visible = true; proxy(b.through); const me = proxy(b.through); for (const m of proxies.values()) m.visible = m === me; } else if (set.id === 'tonight') { only('street'); layers.groups.street.traverse(mark); } else only('none');
    into(statRT, (b.tile % GRID) * S, Math.floor(b.tile / GRID) * S, S, S, cam); proxyRoot.visible = false; if (own) for (const o of layers.groups.minute.children) if (o.userData.noReflection) o.visible = o.userData.was; } }
  const hold = {}, keepVis = () => { for (const n in layers.groups) hold[n] = layers.groups[n].visible; }, backVis = () => { for (const n in hold) layers.groups[n].visible = hold[n]; };
  /* has anything that throws a shadow come, gone or been hidden? Numbers only, so asking costs nothing */
  function changed(name) { let s = 0; const g = layers.groups[name].children; for (let i = 0; i < g.length; i++) { const o = g[i]; if (o.userData.noReflection) continue; s = (s * 31 + o.id * (o.visible ? 1 : 2)) % 1e9; if (name === 'minute') s = (s + Math.round((o.position.x * 7 + o.position.z * 13 + o.rotation.y) * 1000)) % 1e9; const c = o.children; for (let k = 0; k < c.length; k++) s = (s * 31 + c[k].id * (c[k].visible ? 1 : 2)) % 1e9; } if (sig[name] !== s) { sig[name] = s; return 2; }
    /* a door swinging: its shadow follows in a few steps, not on every frame */
    s = 0; for (let i = 0; i < g.length; i++) { const c = g[i].children; for (let k = 0; k < c.length; k++) { const o = c[k]; if (o.rotation.y !== 0 || o.position.y !== 0) s = (s * 31 + Math.round(o.rotation.y * 2.5) * 7 + Math.round(o.position.y * 2)) % 1e9; } } if (sig[name + ' at'] !== s) { const first = sig[name + ' at'] === undefined; sig[name + ' at'] = s; return first ? 0 : 1; } return 0; }
  L.shadows = (set, focus, live) => {
    keepVis(); const from = set.id === 'minute' ? 'minute' : 'street'; const did = changed(from); if (did) { for (const b of set.beams) b.fresh = false; if (from === 'street' && did === 2) { for (const m of proxies.values()) { m.geometry.dispose(); m.removeFromParent(); } proxies.clear(); for (const b of sets.minute.beams) b.fresh = false; builtFor = null; } } statics(set); backVis(); if (!live) return 0;
    /* the lamps nearest the player also throw his shadow, and everybody's near him */
    const n = dynN; for (const b of set.beams) { const d = Math.hypot(b.at[0] - focus.x, b.at[1] - focus.y - 1, b.at[2] - focus.z); b.near = b.lamp.level > 0.02 && b.tile >= 0 ? Math.max(0, 1 - d / (b.range + 3)) * b.power * b.lamp.level * (b.kept ? 0.5 : 1) : 0; b.was = b.dyn; b.dyn = -1; }
    let used = 0; for (let k = 0; k < n; k++) { let best = null; for (const b of set.beams) if (b.dyn < 0 && b.near > 0 && (!best || b.near > best.near)) best = b; if (!best) break; best.dyn = used++; }
    if (used) { keepVis(); only(set.id); layers.groups[set.id].traverse(mark); const s = dynN > 1 ? dynRT.width / 2 : dynRT.width; for (const b of set.beams) if (b.dyn >= 0) { aim(b); into(dynRT, (b.dyn % 2) * s, Math.floor(b.dyn / 2) * s, s, s, cam); } backVis(); } return used ? 1 : 0;
  };

  /* ---------- the numbers a shader reads, for one layer. The brightest eight where the eye is */
  const tint = new THREE.Color();
  L.update = (set, eye, grey) => {
    let n = 0; const B = set.beams; for (let i = 0; i < B.length; i++) { const b = B[i]; b.pick = 0; if (b.lamp.level < 0.002) continue; const d = Math.sqrt((b.at[0] - eye.x) ** 2 + (b.at[2] - eye.z) ** 2); b.pick = b.power * b.lamp.level / (4 + Math.max(0, d - b.range * 0.6)); }
    for (; n < NL; n++) { let q = null; for (let i = 0; i < B.length; i++) if (B[i].pick > 0 && (!q || B[i].pick > q.pick)) q = B[i]; if (!q) break; q.pick = -1; const k = q.power * q.lamp.level, c = tint.copy(q.lamp.col), sat = q.kept ? 1 : 1 + (q.lamp.col.r >= q.lamp.col.b ? 2.4 : 0.5) * (1 - grey); if (sat > 1) c.setRGB(c.r ** sat, c.g ** sat, c.b ** sat); 
      set.P[n].set(q.at[0], q.at[1], q.at[2], q.range); set.D[n].set(q.dir[0], q.dir[1], q.dir[2], q.cos); set.C[n].set(c.r * k, c.g * k, c.b * k, q.kept ? 1 : 0); set.S[n].set(q.inner, q.spill, q.flat, q.soft); if (q.mat) set.M[n].copy(q.mat); set.T[n].set(q.tile >= 0 && q.fresh ? (q.tile % GRID) / GRID : -1, Math.floor(q.tile / GRID) / GRID, q.dyn >= 0 ? (q.dyn % 2) / 2 : -1, Math.floor(Math.max(0, q.dyn) / 2) / 2); }
    set.n = n; for (const l of lamps.values()) if (l.moved && l.layer === set.id) { l.moved = false; set.stale = true; }
  };
  L.apply = set => { U.uLP.value = set.P; U.uLD.value = set.D; U.uLC.value = set.C; U.uLS.value = set.S; U.uLT.value = set.T; U.uLM.value = set.M; U.uLN.value = set.n; if (set.gi) U.tGI.value = set.gi.texture; };

  /* ---------- bounced light, added up: sixteen heights of white, sixteen of neon */
  const N16 = 16, gA = Array.from({ length: N16 }, () => new THREE.Vector4()), gB = gA.map(() => new THREE.Vector4()), gC = gA.map(() => new THREE.Vector4());
  const mix = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, y: { value: 0 }, n: { value: 0 }, A: { value: gA }, B: { value: gB }, C: { value: gC }, flat_: { value: 0 }, half_: { value: 0 } }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    /* A corner of its box, w how much. B size of its box, w brightest. C where its strip begins in the picture, z which half */
    fragmentShader: `precision highp float; uniform sampler2D t; uniform float y, flat_, half_; uniform int n; uniform vec4 A[${N16}], B[${N16}], C[${N16}]; void main(){ vec4 o = half_ > .5 ? vec4(0.) : vec4(0., flat_ * .18, 0., flat_); vec3 c = vec3(floor(gl_FragCoord.x), y, floor(gl_FragCoord.y));
      for (int i = 0; i < ${N16}; i++) { if (i >= n) break; if (C[i].z != half_) continue; vec3 q = c - A[i].xyz; if (any(lessThan(q, vec3(0.))) || any(greaterThanEqual(q, B[i].xyz))) continue; ivec2 p = ivec2(C[i].xy) + ivec2(int(q.x + q.y * B[i].x), int(q.z)); int s = int(B[i].z); float v = texelFetch(t, p, 0).r * 255.; if (v < .5) continue; float a = exp2((v - 1.) / 254. * 12. - 12.) * B[i].w * A[i].w; vec3 d = vec3(texelFetch(t, p + ivec2(0, s), 0).r, texelFetch(t, p + ivec2(0, s * 2), 0).r, texelFetch(t, p + ivec2(0, s * 3), 0).r) * 2. - 1.; o += vec4(d * a, a); } gl_FragColor = o; }` });
  L.volume = (set, sky, flat) => {
    if (!set.stale && set.sky === sky && set.gi) return 0; set.stale = false; set.sky = sky; const g = bake ? bake.grid.n : [2, HALF, 2]; if (set.gi && (set.gi.width !== g[0] || set.gi.height !== g[2])) { set.gi.dispose(); set.gi = null; }
    if (!set.gi) { set.gi = new THREE.WebGL3DRenderTarget(g[0], g[2], HALF * 2, { type: THREE.HalfFloatType, depthBuffer: false }); set.gi.texture.minFilter = set.gi.texture.magFilter = THREE.LinearFilter; }
    let n = 0; const u = mix.uniforms, put = (q, k, half) => { if (n >= N16 || k <= 0) return; gA[n].set(q.box[0], q.box[1], q.box[2], k); gB[n].set(q.box[3], q.box[4], q.box[5], q.max); gC[n].set(q.off[0], q.off[1], half, 0); n++; }; if (bake && set.id !== 'stage' && set.id !== 'memory') { for (const q of bake.layers) if (q.id === 'sky') put(q, sky, 0); for (const b of set.beams) if (b.layer >= 0) put(bake.layers[b.layer], b.power * b.lamp.level, b.kept ? 1 : 0); }
    u.t.value = bakeTex; u.n.value = bakeTex ? n : 0; u.flat_.value = flat; for (let h = 0; h < 2; h++) for (let y = 0; y < HALF; y++) { u.half_.value = h; u.y.value = y; quad(mix, set.gi, h * HALF + y); }
    return 1;
  };

  /* ---------- where the map is solid, and what has a roof. Once for each map */
  const SDFF = `precision highp float; varying vec2 u; uniform sampler2D t; uniform int n; uniform vec3 at, size; uniform float y; void main(){ vec3 p = at + vec3(u.x, y, u.y) * size; float d = max(p.y, 0.); for (int i = 0; i < 256; i++) { if (i >= n) break; vec4 a = texelFetch(t, ivec2(0, i), 0), b = texelFetch(t, ivec2(1, i), 0); vec3 q = p - a.xyz; if (abs(q.y) > b.y + 2.) continue; q = vec3(q.x * a.w - q.z * b.w, q.y, q.x * b.w + q.z * a.w); vec3 e = abs(q) - b.xyz; d = min(d, length(max(e, 0.)) + min(max(e.x, max(e.y, e.z)), 0.)); } gl_FragColor = vec4(clamp(d * .5, 0., 1.)); }`;
  const sdf = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, n: { value: 0 }, at: { value: new THREE.Vector3() }, size: { value: new THREE.Vector3() }, y: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: SDFF });
  L.place = () => {
    const map = game.world.map; if (!map || builtFor === map.id) return; builtFor = map.id; const b = map.bounds || { x: [-30, 30], z: [-12, 38], y: [0, 12] }, x0 = b.x[0] - 1, x1 = b.x[1] + 1, z0 = b.z[0] - 1, z1 = b.z[1] + 1, sol = game.world.solids, F = map.floors.filter(f => f.y > 0.02), box = []; const c = 0.25, nx = Math.ceil((x1 - x0) / c), nz = Math.ceil((z1 - z0) / c), ny = 48;
    for (let i = 0; i < sol.n; i++) if (!sol.off[i] && !sol.open[i]) { const o = i * 9, d = sol.d; box.push(d[o], (d[o + 1] + d[o + 4]) / 2, d[o + 2], d[o + 6], d[o + 3], (d[o + 4] - d[o + 1]) / 2, d[o + 5], d[o + 7]); } for (const f of F) box.push(f.at[0], f.y / 2, f.at[1], 1, f.size[0] / 2, f.y / 2, f.size[1] / 2, 0);
    const n = Math.min(256, box.length / 8), t = new THREE.DataTexture(new Float32Array(box.slice(0, n * 8)), 2, n, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; if (sdfRT) sdfRT.dispose(); sdfRT = new THREE.WebGL3DRenderTarget(nx, nz, ny, { format: THREE.RedFormat, type: THREE.UnsignedByteType, depthBuffer: false }); sdfRT.texture.minFilter = sdfRT.texture.magFilter = THREE.LinearFilter;
    const u = sdf.uniforms; u.t.value = t; u.n.value = n; u.at.value.set(x0, -0.125, z0); u.size.value.set(nx * c, ny * c, nz * c); for (let y = 0; y < ny; y++) { u.y.value = (y + 0.5) / ny; quad(sdf, sdfRT, y); } t.dispose(); U.tSDF.value = sdfRT.texture; U.uSd0.value.set(x0, -0.125, z0, 0); U.uSd1.value.set(1 / (nx * c), 1 / (ny * c), 1 / (nz * c), 1);
    if (!covRT) covRT = depthRT(1024, 768, false); keepVis(); only('street'); layers.groups.street.traverse(o => { if (o.isMesh) { const k = o.material.userData && o.material.userData.kind; if (k !== 'glass' && k !== 'neon' && !o.userData.fx) o.layers.enable(CAST); else o.layers.disable(CAST); } }); const H = 14, D = 14.5; Object.assign(top, { left: x0, right: x1, top: -z0, bottom: -z1, near: 0, far: D }); top.position.set(0, H, 0); top.up.set(0, 0, -1); top.lookAt(0, 0, 0); top.updateProjectionMatrix(); top.updateMatrixWorld(); const po = depth.polygonOffset; depth.polygonOffset = false; into(covRT, 0, 0, 1024, 768, top); depth.polygonOffset = po; backVis();
    U.tCover.value = covRT.depthTexture; U.uCov.value.set(x0, z1, 1 / (x1 - x0), -1 / (z1 - z0)); U.uCov2.value.set(H, D, 0, 0);
  };
  L.tier = (tile, dyn, n) => { if (statRT) { statRT.dispose(); statRT.depthTexture.dispose(); dynRT.dispose(); dynRT.depthTexture.dispose(); } S = tile; dynN = n; statRT = depthRT(S * GRID, S * GRID, true); dynRT = depthRT(n > 1 ? dyn * 2 : dyn, n > 1 ? dyn * 2 : dyn, true); U.tShS.value = statRT.depthTexture; U.tShD.value = dynRT.depthTexture; U.uSh.value.set(1 / GRID, n > 1 ? 0.5 : 1, 1 / (S * GRID), 1 / dynRT.width); for (const b of tiles) if (b) b.fresh = false; };
  return L;
}
