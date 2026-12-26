// The foot draws what you should draw (Pip): where a walker's foot comes down the crust cracks in one clean ring, the size of a good loop. It thins while the foot stands and closes when it lifts. A caught foot keeps it.
import * as THREE from 'three';
import { clamp, lerp, ease, damp } from './kit.js';
const N = 84, rnd = i => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
export function footRings(G, W, { radius = 6.5, far = 110 } = {}) {
  const F = W.feet, geo = new THREE.BufferGeometry(), P = new Float32Array(F.length * (N + 1) * 6), Q = new Float32Array(P.length), ix = []; for (let i = 1; i < Q.length; i += 3) Q[i] = 1; for (let f = 0; f < F.length; f++) for (let i = 0; i < N; i++) { const a = (f * (N + 1) + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); geo.setIndex(ix); const mat = new THREE.MeshBasicMaterial({ color: 0xc01a14, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.visible = false;
  const R = F.map((f, i) => ({ open: 0, x: 0, z: 0, a0: 0, h: new Float32Array(N + 1), w: 0, tick: 0, was: true, seed: i * 31, since: 9 }));
  const drape = r => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, q = radius + (rnd((i % N) + r.seed) - .5) * .16; r.h[i] = G.ground.height(r.x + Math.sin(a) * q, r.z + Math.cos(a) * q) + .06; } };
  return {
    mesh, radius,
    // stand = how long a foot stands on this walk, in seconds
    frame(dt = 0, stand = 5) {
      const p = G.player?.pos; if (!p || Math.hypot(W.pos.x - p.x, W.pos.z - p.z) > far || W.state === 'down') { mesh.visible = false; for (const r of R) r.open = 0; return; } let any = false;
      F.forEach((f, k) => {
        const r = R[k], caught = f.sunk > 0, up = !f.planted || (W.state !== 'walk' && W.state !== 'stumble' && !caught); if (f.planted && !r.was) { r.x = f.pos.x; r.z = f.pos.z; r.seed = (r.seed * 7 + 13) % 997; r.a0 = Math.atan2(p.x - r.x, p.z - r.z); r.since = 0; r.open = 0; drape(r); } if (r.since > 8.9 && !r.x) { r.x = f.pos.x; r.z = f.pos.z; drape(r); } r.was = f.planted; r.since += dt;
        r.open = clamp(r.open + dt * (up ? -3.2 : 2.4)); const left = caught ? 1 : clamp(1 - r.since / stand), wide = lerp(.08, .24, left); r.w = damp(r.w, caught ? .3 : wide, 8, dt); if ((r.tick -= dt) < 0 && r.open > 0) { r.tick = .3; drape(r); }
        // it runs round from the side you are on, both ways, and meets behind the foot
        const span = ease(r.open) * Math.PI; if (span > .01) any = true; for (let i = 0; i <= N; i++) { let a = i / N * Math.PI * 2, e = Math.abs(Math.atan2(Math.sin(a - r.a0), Math.cos(a - r.a0))); const w = e < span + .001 ? r.w * (.75 + .5 * rnd((i % N) * 3 + r.seed)) * clamp((span - e) * 3 + (span > 3.13 ? 1 : 0)) : 0, q = radius + (rnd((i % N) + r.seed) - .5) * .16, s = Math.sin(a), c = Math.cos(a), o = (k * (N + 1) + i) * 6, h = r.h[i]; P[o] = r.x + s * (q - w); P[o + 1] = h + w * 1.3; P[o + 2] = r.z + c * (q - w); P[o + 3] = r.x + s * (q + w); P[o + 4] = h; P[o + 5] = r.z + c * (q + w); }
      }); mesh.visible = any; if (any) geo.attributes.position.needsUpdate = true;
    },
    dispose() { geo.dispose(); mat.dispose(); },
  };
}
