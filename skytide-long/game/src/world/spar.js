// THE BEAMS THAT TURN (Ida). What a yard of world/wind.js looks like; its body, its place and its turning stay there, not a millimetre of them is here.
// "One can stand on me": a gangway of short boards over a spar, trodden pale down the middle. "I turn": it sits on a drum with pegs, like a capstan, and its tips are painted pale, so that against the sky one sees them come round.
// The spar under the boards gets thinner towards the tips; the boards do not: what one sees is as wide and as long as what one stands on.
//   const s = spars(G); const k = s.add({ pos, arm: [a, b], w }); s.turn(k, angle); s.drop(k)
// ALL YARDS OF A PLACE ARE ONE DRAW, and one for the shadow: every corner knows its mast (aSpar: x, y, z, number), the graphics card turns it by the angle of that number. Nothing is copied while they turn.
import * as THREE from 'three';
const MAX = 64, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
// tints on the painted wood of the place (art/materials.js), so that a yard is of the same stuff as the ships
const TREAD = [1.72, 1.86, 1.70], EDGE = [1.52, 1.72, 1.78], SPAR = [1.34, 1.36, 1.42], DARK = [.62, .52, .72], ROPE = [1.65, 2.35, 2.05], IRON = [.46, .62, 1.35], PALE = [2.55, 4.5, 4.3];

function body({ arm, w }) {   // z along the beam, y 0 = what he stands on
  const P = [], C = [], tri = (a, b, c, ka, kb = ka, kc = ka) => { P.push(...a, ...b, ...c); C.push(...ka, ...kb, ...kc); }, quad = (a, b, c, d, ka, kb = ka, kc = ka, kd = ka) => { tri(a, b, c, ka, kb, kc); tri(a, c, d, ka, kc, kd); }, H = w / 2, T = .13, [A, B] = arm, L = B - A, gang = w > 1.4 && L > 14;
  // a slab across the beam: top, both cheeks and, if asked, its ends. s0 < s1 along z
  const slab = (x, y0, y1, s0, s1, k, { ends = false, under = false, x1 = x, low: q = .74 } = {}) => { quad([-x, y1, s1], [x, y1, s1], [x1, y1, s0], [-x1, y1, s0], k); quad([x, y0, s1], [x1, y0, s0], [x1, y1, s0], [x, y1, s1], mul(k, q), mul(k, q), k, k); quad([-x1, y0, s0], [-x, y0, s1], [-x, y1, s1], [-x1, y1, s0], mul(k, q), mul(k, q), k, k); if (ends) { quad([-x, y0, s1], [x, y0, s1], [x, y1, s1], [-x, y1, s1], mul(k, q)); quad([x1, y0, s0], [-x1, y0, s0], [-x1, y1, s0], [x1, y1, s0], mul(k, q)); } if (under) quad([-x1, y0, s0], [x1, y0, s0], [x, y0, s1], [-x, y0, s1], mul(k, .55)); };
  // the boards: three lanes, the middle one trodden pale; at the drum and at the tips less
  const n = gang ? 5 : 4, wear = t => { const m = Math.abs(t * 2 - 1); return .80 + .28 * (1 - m * m); }, f = .56; for (let i = 0; i < n; i++) { const s0 = lerp(A, B, i / n), s1 = lerp(A, B, (i + 1) / n), k0 = mul(TREAD, wear(i / n)), k1 = mul(TREAD, wear((i + 1) / n)); quad([-H * f, 0, s1], [H * f, 0, s1], [H * f, 0, s0], [-H * f, 0, s0], k1, k1, k0, k0); for (const s of [-1, 1]) { const q = [[s * H, 0, s1], [s * H, 0, s0], [s * H * f, 0, s0], [s * H * f, 0, s1]]; quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), ...(s > 0 ? [EDGE, EDGE, k0, k1] : [EDGE, EDGE, k1, k0])); } }
  for (const s of [-1, 1]) { const q = [[s * H, -T, B], [s * H, -T, A], [s * H, 0, A], [s * H, 0, B]]; quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), mul(EDGE, .86), mul(EDGE, .86), EDGE, EDGE); } quad([-H, -T, A], [H, -T, A], [H, -T, B], [-H, -T, B], mul(EDGE, .5));
  // what carries them: under a yard one round spar, thinner outwards; under the gangway two bearers and the bands between
  const spar = (x, from, to, r0, r1) => { const N = 5, ring = (z, r) => Array.from({ length: N + 1 }, (_, j) => { const a = -PI * .06 - j / N * PI * .88; return [x + Math.cos(a) * r * 1.15, -T + .03 + Math.sin(a) * r, z]; }), a = ring(from, r0), b = ring(to, r1), up = to > from; for (let j = 0; j < N; j++) { const k = mul(SPAR, 1 - .11 * Math.min(j, N - j) * 1.4), q = [a[j], a[j + 1], b[j + 1], b[j]]; quad(...(up ? [q[1], q[0], q[3], q[2]] : q), k); } };
  if (gang) for (const x of [-H * .62, H * .62]) spar(x, A, B, .37, .30); else { if (B > .6) spar(0, 0, B, .40, B > 3 ? .24 : .36); if (A < -.6) spar(0, 0, A, .40, A < -3 ? .24 : .36); }
  const solid = P.length / 3;   // so far it throws the shadow
  // lashings: spar and boards tied together, and iron before the pale tip
  const O = .035, lash = (z, d, k, y = .62) => { const h = -T - .40 * y; slab(H + O, -T - .02, O * .6, z - d, z + d, k); for (const s of [-1, 1]) { const q = [[s * (H + O), -T - .02, z + d], [s * (H + O), -T - .02, z - d], [s * H * .30, h, z - d], [s * H * .30, h, z + d]]; quad(...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), mul(k, .62)); } };
  for (const e of arm) { const s = Math.sign(e), l = Math.abs(e); if (l <= 3) { if (l > .4) slab(H + O, -.42, O * .6, e - (s > 0 ? .16 : 0), e + (s > 0 ? 0 : .16), IRON, { ends: true }); continue; }
    // the tip as it was: .7 long, a hand wider than the beam, pale
    const z0 = e - s * .65, z1 = e + s * .05; slab(H + .06, -.44, .03, Math.min(z0, z1), Math.max(z0, z1), PALE, { ends: true, under: true, low: .86 }); lash(e - s * .78, .13, IRON);
    for (const t of gang ? [.36, .64] : l > 7 ? [.30, .62] : [.5]) lash(e * t, .17, ROPE, gang ? .8 : 1 - .35 * t); }
  if (gang) for (let z = A + 2.2; z < B - 1.4; z += 1.55) slab(H * .80, 0, .045, z - .06, z + .06, mul(EDGE, .62));   // cleats, as on every gangway
  // the drum it turns on, with pegs
  { const N = 8, R = Math.max(.82, H + .30), y1 = gang ? -.46 : -.40, y0 = -.90, ring = (y, r) => Array.from({ length: N + 1 }, (_, j) => [Math.sin((j + .5) / N * 2 * PI) * r, y, Math.cos((j + .5) / N * 2 * PI) * r]), a = ring(y0, R * .80), b = ring(y1, R); for (let j = 0; j < N; j++) { quad(a[j], a[j + 1], b[j + 1], b[j], j % 2 ? DARK : IRON, j % 2 ? DARK : IRON, mul(j % 2 ? DARK : IRON, 1.35), mul(j % 2 ? DARK : IRON, 1.35)); tri([0, y1, 0], b[j], b[j + 1], DARK); tri([0, y0, 0], a[j + 1], a[j], mul(DARK, .6)); }
    for (let j = 0; j < 4; j++) { const c = (j + .5) / 4 * 2 * PI, S = Math.sin(c), K = Math.cos(c), p = (r, y, t) => [S * r + K * t, y, K * r - S * t], t = .10, y = -.60, r0 = R * .86, r1 = R + .42; for (const [u, v] of [[[t, y - t], [t, y + t]], [[t, y + t], [-t, y + t]], [[-t, y + t], [-t, y - t]], [[-t, y - t], [t, y - t]]]) quad(p(r1, u[1], u[0]), p(r0, u[1], u[0]), p(r0, v[1], v[0]), p(r1, v[1], v[0]), mul(EDGE, .95)); quad(p(r1, y - t, -t), p(r1, y - t, t), p(r1, y + t, t), p(r1, y + t, -t), mul(PALE, .8)); } }
  const n3 = P.length / 3, N = new Float32Array(n3 * 3); for (let i = 0; i < P.length; i += 9) { const u = [P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]], v = [P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]], x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z) || 1; for (let k = 0; k < 9; k += 3) { N[i + k] = x / l; N[i + k + 1] = y / l; N[i + k + 2] = z / l; } }
  return { P: new Float32Array(P), N, C: new Float32Array(C), n: n3, solid };
}

const TURN = 'attribute vec4 aSpar; uniform float uSpar[' + MAX + ']; vec3 sparTurn(vec3 v) { float a = uSpar[int(aSpar.w + .5)], c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }\n', PUT = '\ntransformed = sparTurn(transformed) + aSpar.xyz;\n', angles = { value: new Float32Array(MAX) };
function paint(G) {   // the painter's wood, turned on the graphics card. The grain keeps the beam's own measure and does not swim
  const m = G.art.material('wood', { vertexColors: true, spar: 1 }); if (m.userData.spar) return m; m.userData.spar = 1; const old = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => { old?.call(m, s, r); s.uniforms.uSpar = angles; const v = s.vertexShader; if (!v.includes('#include <begin_vertex>') || !v.includes('#include <beginnormal_vertex>')) console.warn('spar: the painter has changed'); s.vertexShader = v.replace('#include <common>', '#include <common>\n' + TURN).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = sparTurn(objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>' + PUT);
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .20;'); };   // a breath of light of its own: also from below, in the shade, a beam is brighter than the mast behind it, for it is the way
  m.customProgramCacheKey = () => key + 'spar'; return m;
}
function dark() { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = s => { s.uniforms.uSpar = angles; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + TURN).replace('#include <begin_vertex>', '#include <begin_vertex>' + PUT); }; m.customProgramCacheKey = () => 'spardepth'; return m; }

export function spars(G) {
  const list = new Map(), free = Array.from({ length: MAX }, (_, i) => MAX - 1 - i); let mesh = null, depth = null;
  const off = () => { if (mesh) { mesh.removeFromParent(); mesh.geometry.dispose(); mesh = null; } };
  function lay() { off(); if (!list.size || !G.scene) return; let n = 0, s = 0; for (const q of list.values()) { n += q.n; s += q.solid; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), A = new Float32Array(n * 4), box = new THREE.Box3(), V = new THREE.Vector3(); let a = 0, b = s;   // first of all what throws the shadow, then the small things
    for (const [k, q] of list) for (const [from, to, solid] of [[0, q.solid, true], [q.solid, q.n, false]]) { const at = solid ? a : b, c = to - from; for (const [D, S] of [[P, q.P], [N, q.N], [C, q.C]]) D.set(S.subarray(from * 3, to * 3), at * 3); for (let i = 0; i < c; i++) A.set([q.pos.x, q.pos.y, q.pos.z, k], (at + i) * 4); if (solid) a += c; else b += c; box.expandByPoint(V.copy(q.pos).addScalar(q.r)); box.expandByPoint(V.copy(q.pos).addScalar(-q.r)); }
    const g = new THREE.BufferGeometry(); for (const [id, d, w] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aSpar', A, 4]]) g.setAttribute(id, new THREE.BufferAttribute(d, w)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); mesh = new THREE.Mesh(g, paint(G)); mesh.name = 'spars'; mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = depth ||= dark(); mesh.matrixAutoUpdate = false; mesh.userData.cut = true;   // art/shade.js: leave its body alone, it has a plain part of its own
    mesh.onBeforeShadow = () => g.setDrawRange(0, s); mesh.onBeforeRender = () => g.setDrawRange(0, Infinity); G.scene.add(mesh); }
  return {
    add(d) { const k = free.pop(); if (k === undefined) { console.warn('spar: more than ' + MAX + ' yards'); return -1; } list.set(k, { ...body(d), pos: d.pos, r: Math.max(Math.abs(d.arm[0]), Math.abs(d.arm[1])) + 1 }); lay(); return k; },
    turn(k, a) { if (k >= 0) angles.value[k] = a; },
    drop(k) { if (list.delete(k)) { free.push(k); if (!list.size) off(); else lay(); } },
    stop() { off(); for (const k of list.keys()) free.push(k); list.clear(); },
    get mesh() { return mesh; }, get count() { return list.size; }, get tris() { let n = 0; for (const q of list.values()) n += q.n / 3; return n; },
  };
}
