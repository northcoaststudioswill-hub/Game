// Washing (Pip): every sheet, shirt and pair of long drawers in town is one mesh that breathes, flaps and gets out of the way.
import * as THREE from 'three';
import { clamp, lerp, ease } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), NX = 5, NY = 5, MAX = 200, W = 0xfffaf0, PAL = [0xfffaf0, 0xfffaf0, 0x8ccbe6, 0xf6c22d, 0xf26a4b, 0x86d3b0, 0xf6a55c];
// outlines in u (-1..1) by row, so a rectangle of points becomes a shirt or drawers
const CUT = { sheet: () => 1, stripe: () => 1, shirt: v => v < .3 ? 1.25 : .72, long: v => .62 + v * .16 };
export function windOf(G) { const w = G.day?.wind; if (w?.isVector3) return w; const t = G.time.t; return G.game?.level?.day === 'wind' ? OWN.set(9, 0, -2).multiplyScalar(.75 + .35 * Math.sin(t * .7) + .2 * Math.sin(t * 2.3)) : OWN.set(0, 0, 0); }
const OWN = V();
export function createCloth(G, mat) {
  /* every band of a sheet has its own two rows of points, so a stripe ends where it ends */ const NR = NY * 2, PV = (NX + 1) * NR, P = new Float32Array(MAX * PV * 3), N = new Float32Array(P.length), C = new Float32Array(P.length), ix = []; for (let s = 0; s < MAX; s++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = s * PV + j * 2 * (NX + 1) + i; ix.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); }
  const g = new THREE.BufferGeometry(); for (const [k, A] of [['position', P], ['normal', N]]) { const b = new THREE.BufferAttribute(A, 3); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(ix); g.setDrawRange(0, 0); const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false; mesh.userData.sheet = true; G.scene.add(mesh);
  let L = [], falling = []; const a = V(), b = V(), c = V(), d = V(), col = new THREE.Color();
  /* big enough to be seen from above, but nobody on the street walks into it */ const room = (A, B, want) => { const g2 = G.physics.groundAt((A.x + B.x) / 2, Math.min(A.y, B.y) - .4, (A.z + B.z) / 2, 9); return g2?.point ? clamp(Math.min(A.y, B.y) - g2.point.y - 2.1, 1.3, want) : want; };
  function add(def, i) { const A = V().copy(def.a), B = V().copy(def.b), w = A.distanceTo(B), along = V().subVectors(B, A).divideScalar(w || 1), out = V(-along.z, 0, along.x).normalize(), kind = def.kind || ['sheet', 'sheet', 'stripe', 'shirt', 'long', 'sheet'][i % 6]; const s = { i: L.length, A, B, w, along, out, kind, drop: def.y ? 1.8 : room(A, B, kind === 'long' ? 1.9 : kind === 'shirt' ? 1.6 : 3), x: 0, v: 0, up: 0, uv: 0, ph: i * 1.7, mid: V().addVectors(A, B).multiplyScalar(.5), far: 0 }; paint(s, def.color ?? PAL[i % PAL.length]); L.push(s); return s; }
  function paint(s, hex) { for (let j = 0; j < NR; j++) for (let i = 0; i <= NX; i++) { const stripe = s.kind === 'stripe' && (j >> 1) % 2, k = (s.i * PV + j * (NX + 1) + i) * 3; col.set(stripe ? W : s.kind === 'long' ? 0xf26a4b : hex); C[k] = col.r; C[k + 1] = col.g; C[k + 2] = col.b; } g.attributes.color.needsUpdate = true; }
  const hit = (pos, r, f) => { for (const s of L) { const q = s.mid.distanceTo(pos); if (q < r) f(s, 1 - q / r); } };
  G.events.on('bounce', e => { const p = e.pos || (e.i != null ? (e.i ? G.duo.b : G.duo.a).pos : null); if (p) hit(p, 5, (s, k) => { s.uv += 9 * k; s.v += (Math.random() - .5) * 8 * k; }); });
  const api = {
    mesh, get list() { return L; }, levelStart(level) { L = []; falling = []; (level.sheets || []).slice(0, MAX - 8).forEach(add); g.setDrawRange(0, L.length * NX * NY * 6); mesh.visible = L.length > 0; for (const s of L) lay(s, V(), 0, 1); up(); }, levelEnd() { L = []; falling = []; mesh.visible = false; },
    // one sails down onto a place, about a second
    sheet(pos, from) { if (L.length + 1 > MAX) return; const s = add({ a: V(pos.x - .9, 0, pos.z), b: V(pos.x + .9, 0, pos.z), kind: 'sheet', color: W }, L.length); s.fall = { t: 0, to: V().copy(pos), from: V().copy(from || pos).setY((from || pos).y + 5) }; falling.push(s); g.setDrawRange(0, L.length * NX * NY * 6); mesh.visible = true; },
    frame(dt) {
      if (!L.length || dt <= 0) return; const w = windOf(G), D = [G.duo.a, G.duo.b], cp = G.camera.position; for (const s of L) {
        if (s.fall) { drop(s, dt); continue; } s.far = s.mid.distanceToSquared(cp); if (s.far > 95 * 95 && (G.time.t * 60 | 0) % 6 !== s.i % 6) continue; let F = w.dot(s.out) * 1.7;
        for (const q of D) { a.copy(q.pos).sub(s.mid); a.y += .9; const h = a.dot(s.along), o = a.dot(s.out); if (Math.abs(h) < s.w / 2 + .5 && Math.abs(o) < 1.4 && a.y < .4 && a.y > -s.drop - .6) F += q.vel.dot(s.out) * 9 * (1.4 - Math.abs(o)) - s.x * 4; }
        s.v += (F - s.x * 9.8) * dt; s.v *= Math.exp(-1.9 * dt); s.x = clamp(s.x + s.v * dt, -2.2, 2.2); s.uv += (-s.up * 60) * dt; s.uv *= Math.exp(-3 * dt); s.up = clamp(s.up + s.uv * dt, -.4, .9); lay(s, w, G.time.t, 1);
      } up();
    },
  };
  function up() { g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }
  function lay(s, w, t, k) {
    const ws = w.length(), cut = CUT[s.kind] || CUT.sheet, flap = .045 + ws * .035, sp = 2 + ws * .9, th = clamp(Math.abs(s.x) / s.drop, 0, 1.35), sg = Math.sign(s.x) || 1; for (let j = 0; j < NR; j++) { const v = (j + 1 >> 1) / NY, an = th * (.35 + v * .75), y = -s.drop * v * Math.cos(an * .95), o = s.drop * v * Math.sin(an * .95) * sg, half = s.w / 2 * cut(v) * .94; for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, split = s.kind === 'long' && v > .35 ? Math.max(0, .16 - Math.abs(u) * .4) * -1.2 : 0, wv = Math.sin(t * sp + s.ph + v * 3.2 - u * 1.3) * flap * v * (1 + ws * .12) + Math.sin(u * 4 + s.ph) * .05 * v, q = (s.i * PV + j * (NX + 1) + i) * 3, sag = -Math.cos(u * 1.57) * .1 * (1 - v), jump = s.up * (1 - Math.abs(u) * .5); P[q] = s.mid.x + s.along.x * u * half + s.out.x * (o + wv); P[q + 1] = lerp(s.A.y, s.B.y, i / NX) + y + sag + jump + split + (th > .8 ? Math.sin(t * sp * 1.6 + u * 3) * .1 * v : 0); P[q + 2] = s.mid.z + s.along.z * u * half + s.out.z * (o + wv); } }
    norm(s); void k;
  }
  function norm(s) { const at = (i, j, o) => { const q = (s.i * PV + (j ? j * 2 - 1 : 0) * (NX + 1) + i) * 3; return o.set(P[q], P[q + 1], P[q + 2]); }; for (let jr = 0; jr < NR; jr++) for (let i = 0; i <= NX; i++) { const j = jr + 1 >> 1; at(Math.min(NX, i + 1), j, a).sub(at(Math.max(0, i - 1), j, c)); at(i, Math.min(NY, j + 1), b).sub(at(i, Math.max(0, j - 1), d)); a.cross(b).normalize(); const q = (s.i * PV + jr * (NX + 1) + i) * 3; N[q] = -a.x; N[q + 1] = -a.y; N[q + 2] = -a.z; } }
  function drop(s, dt) { const f = s.fall; f.t += dt; const k = clamp(f.t / 1.05), z = f.t > 4 ? Math.max(0, 1 - (f.t - 4) * 2) : 1; a.lerpVectors(f.from, f.to, ease(k)); const y0 = a.y + (1 - k) * .3; for (let j = 0; j < NR; j++) for (let i = 0; i <= NX; i++) { const u = (i / NX * 2 - 1), v = ((j + 1 >> 1) / NY * 2 - 1), r = Math.hypot(u, v), q = (s.i * PV + j * (NX + 1) + i) * 3, wob = Math.sin(f.t * 9 + r * 3) * .18 * (1 - k); P[q] = a.x + u * z * (.95 + .2 * k) + Math.sin(f.t * 3) * (1 - k) * .7; P[q + 1] = y0 + (1 - k) * (r * .45 + wob) + k * .06 * (1 + Math.sin(u * 7 + v * 5)); P[q + 2] = a.z + v * z * (.95 + .2 * k); } norm(s); if (z <= 0) { const l = L[L.length - 1]; L.length--; falling = falling.filter(x => x !== s); if (l !== s) { l.i = s.i; L[s.i] = l; paint(l, W); } g.setDrawRange(0, L.length * NX * NY * 6); } }
  return api;
}
