// Small life in the First Stratum, besides the Hollowfolk.
//
// Glaze moths: little moths whose wings shine like glaze, in loose swarms where there is something
// to come to: the Clay Shelf's hearth, the Hollow's mineral garden, the stream banks, the pool, the
// ruins, the dais, the foot of the Chimneys. They wander about their place, settle on the ground and
// fan their wings, and scatter when he comes close (sooner when he runs). Once he has gone, or has
// stood still a while, they drift back. Two instanced meshes (left and right wings) for all of them.
//
// They live among the others, too: they never cross the last line onto blank ground (they turn back
// at it as at a pane of glass: `edge`, set by drafts.js); anything that comes at them scatters them
// (`scarers`: the Drafts, an Ouren running, Darra chasing them); and one will sometimes come and settle
// on someone who keeps still long enough (`perch`), and stay there until they move.
//
// Dust: a few motes always drifting about the camera, caught in the light. One draw call, moved in
// the vertex shader.

import * as THREE from 'three';
import { makeRng, clamp, smoothstep, lerp } from '../core/math.js';

// [x, z, how many (at full detail), spread]
const SWARMS = [
  [11.6, 30.4, 11, 2.6],     // the Clay Shelf hearth: they come to the warmth
  [-10.2, 12.5, 10, 2.4],    // the Hollow's mineral garden
  [-3.4, -6.4, 8, 3.0],      // the stream bank by the crossing
  [21.0, 11.2, 8, 2.4],      // Liri's stones
  [23.5, -20.5, 7, 3.2],     // the ruin ledges
  [8.2, -18.6, 7, 2.6],      // below the dais
  [-11.0, -38.4, 7, 2.4],     // the foot of the Chimneys, on the written side of the last line
  [45.8, 1.4, 6, 2.2],       // the Low Gate, in the shade of the posts
  [61.8, 3.0, 5, 2.0],       // round Kolu's first song-stone
  [95.0, -6.6, 9, 3.4],      // the glass of the opened row: they come to anything that shines like glaze
];
export const GLAZE = ['#f2e8d0', '#a9d3c6', '#e9c98f', '#d99a7a', '#c9d8e0', '#f4d9b0', '#8fbcb0'];

export function wingGeometry() {
  // a rounded forewing and hindwing in one, hinged on the body along local z, reaching +x
  const s = new THREE.Shape();
  s.moveTo(0, 0.012);
  s.bezierCurveTo(0.03, 0.05, 0.075, 0.045, 0.068, 0.012);
  s.bezierCurveTo(0.064, -0.006, 0.05, -0.01, 0.04, -0.012);
  s.bezierCurveTo(0.05, -0.03, 0.03, -0.05, 0.012, -0.034);
  s.lineTo(0, -0.018);
  const g = new THREE.ShapeGeometry(s, 5);
  g.rotateX(-Math.PI / 2);                       // lie flat: x out along the wing, z forward along the body
  // shade from the root (darker) to a pale glazed edge
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = 0.55 + 0.45 * smoothstep(0.0, 0.06, Math.hypot(p.getX(i), p.getZ(i))); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

function dustMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: 9 }, uColor: { value: new THREE.Color('#fff4dc') }, uScale: { value: 300 } },
    vertexShader: `uniform float uTime, uBox, uScale; uniform vec3 uCam; attribute float aSeed; varying float vA;
      void main() {
        vec3 drift = vec3(0.23, 0.035 * sin(uTime * 0.3 + aSeed * 6.0), -0.11) * uTime + vec3(sin(uTime * 0.7 + aSeed * 13.0), sin(uTime * 0.5 + aSeed * 7.0), cos(uTime * 0.6 + aSeed * 11.0)) * 0.18;
        vec3 p = uCam + mod(position + drift - uCam, uBox) - uBox * 0.5;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float d = -mv.z;
        vA = smoothstep(0.35, 1.0, d) * (1.0 - smoothstep(uBox * 0.3, uBox * 0.5, length(p - uCam))) * (0.55 + 0.45 * sin(uTime * 1.7 + aSeed * 40.0));
        gl_PointSize = clamp(uScale * (0.0022 + 0.0018 * fract(aSeed * 7.3)) / d, 1.0, 5.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; varying float vA;
      void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; float a = exp(-dot(c, c) * 3.0) * vA * 0.55; if (a < 0.01) discard;
        gl_FragColor = vec4(uColor, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
}

export function buildFauna(env) {
  const { group, collision, detail, T } = env;
  const rng = makeRng(7717);
  const ground = (x, z) => collision.groundHeight(x, z, (T(x, z) ?? 0) + 3);
  const moths = [];
  for (const [sx, sz, n, spread] of SWARMS) {
    const sw = { x: sx, z: sz, spread, scare: 0, list: [], dx: 0, dz: 0, on: 0, k: 0, up: 0, low: 0, lowK: 0 };
    const count = Math.max(3, Math.round(n * Math.sqrt(detail)));
    for (let k = 0; k < count; k++) {
      // a home with room to wander: not against a pillar, a trunk or a wall (they fly about a metre off it)
      let hx = sx, hz = sz, gy = 0;
      for (let tries = 0; tries < 14; tries++) {
        const a = rng() * Math.PI * 2, r = spread * Math.sqrt(rng());
        hx = sx + Math.cos(a) * r; hz = sz + Math.sin(a) * r; gy = ground(hx, hz);
        if (!collision.shapes.some((c) => c.y1 > gy + 0.25 && c.y0 < gy + 1.6 && c.sd(hx, hz) < 1.25)) break;
      }
      const m = {
        sw, hx, hz, gy, p: new THREE.Vector3(hx, gy + 0.4 + rng() * 0.8, hz), v: new THREE.Vector3(),
        ph: rng() * 100, g: gy, gT: 0, rate: 26 + rng() * 10, seed: rng() * 100, yaw: rng() * 6.28, pitch: 0,
        rest: rng() < 0.45 ? 1 : 0, restT: rng() * 8, flee: 0, size: 1.45 + rng() * 0.6, from: null, perch: null, perchT: 0,
        color: new THREE.Color(GLAZE[Math.floor(rng() * GLAZE.length)]),
      };
      if (m.rest) m.p.y = gy + 0.02;
      moths.push(m); sw.list.push(m);
    }
  }
  const swarms = [...new Set(moths.map((m) => m.sw))];

  // the left wing is the right one mirrored, with its winding turned back so both face up alike
  const geo = wingGeometry(), geoL = geo.clone(); geoL.scale(-1, 1, 1);
  { const ix = geoL.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: new THREE.Color('#5c4c3a') });
  const wings = [geo, geoL].map((g) => {
    const im = new THREE.InstancedMesh(g, mat, moths.length);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.name = 'glaze-moths';
    moths.forEach((m, i) => im.setColorAt(i, m.color));
    group.add(im);
    return im;
  });
  // a small furred body between them
  const bodyG = new THREE.CapsuleGeometry(0.0075, 0.03, 2, 6); bodyG.rotateX(Math.PI / 2); bodyG.translate(0, 0.002, -0.004);
  const bodyM = new THREE.MeshLambertMaterial({ color: '#5a4636' });
  const bodies = new THREE.InstancedMesh(bodyG, bodyM, moths.length);
  bodies.instanceMatrix.setUsage(THREE.DynamicDrawUsage); bodies.frustumCulled = false; bodies.name = 'glaze-moths-body';
  group.add(bodies);

  // dust
  const N = Math.round(160 * Math.sqrt(detail));
  const dg = new THREE.BufferGeometry(), dp = new Float32Array(N * 3), ds = new Float32Array(N);
  for (let i = 0; i < N; i++) { dp[i * 3] = rng() * 9; dp[i * 3 + 1] = rng() * 9; dp[i * 3 + 2] = rng() * 9; ds[i] = rng(); }
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('aSeed', new THREE.BufferAttribute(ds, 1));
  const dm = dustMaterial();
  const dust = new THREE.Points(dg, dm); dust.frustumCulled = false; dust.renderOrder = 20; dust.name = 'dust';
  group.add(dust);

  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _s = new THREE.Vector3(), _a = new THREE.Vector3();
  let still = 0, last = null;
  const scarers = [];                // { x, z, r } this frame (others push them; cleared once read)
  // light: his ray arm, lit and held still (main.js sets it); the moths come to it
  const api = { edge: null, onNote: null, light: null };

  function steer(m, dt, t, px, pz, py) {
    const sw = m.sw;
    // where it wants to be: wandering loops about its home, low over the ground
    // (the swarm's whole home drifts, through the day: to the kiln while it is hot, to the spire while Oru sings)
    const w = t * 0.35 + m.seed, ox = sw.dx * sw.k, oz = sw.dz * sw.k;
    const tx = m.hx + ox + Math.sin(w * 1.3) * 0.9 + Math.sin(w * 2.9 + 1) * 0.35;
    const tz = m.hz + oz + Math.cos(w * 1.1) * 0.9 + Math.cos(w * 2.3 + 2) * 0.35;
    const ty = m.gy + (0.5 + 0.35 * Math.sin(w * 1.7)) * (1 - 0.8 * sw.lowK) + 0.25 * Math.sin(t * 2.1 + m.seed) + sw.k * sw.up;
    _a.set(tx - m.p.x, ty - m.p.y, tz - m.p.z).multiplyScalar(2.2);
    // his light: round it, close, in loops
    const L = api.light;
    if (L && m.flee === 0 && !m.perch && Math.hypot(L.x - m.p.x, L.z - m.p.z) < 9 && Math.abs(L.y - m.p.y) < 4) {
      const a = t * (1.4 + (m.seed % 1)) + m.seed * 7, r = 0.35 + 0.25 * Math.sin(t * 0.9 + m.seed);
      _a.set(L.x + Math.cos(a) * r - m.p.x, L.y + 0.15 * Math.sin(a * 1.7) - m.p.y, L.z + Math.sin(a) * r - m.p.z).multiplyScalar(3.0);
      if (!m.lit && api.onNote) api.onNote('moth-light', m.p.x, m.p.z);
      m.lit = true;
    } else m.lit = false;
    // going to settle on someone: straight for them
    if (m.perch) { const q = m.perch(); _a.set(q.x - m.p.x, q.y - m.p.y, q.z - m.p.z).multiplyScalar(3.5); }
    // away from him while scared: out and up
    if (m.flee > 0) {
      const fx = m.from ? m.from.x : px, fz = m.from ? m.from.z : pz;
      const dx = m.p.x - fx, dz = m.p.z - fz, d = Math.hypot(dx, dz) + 0.1;
      const f = 9 * m.flee;
      _a.x += dx / d * f; _a.z += dz / d * f; _a.y += (m.gy + 2.6 - m.p.y) * 2.5 * m.flee + 1.5 * m.flee;
    }
    // the jerky flutter of a moth
    _a.x += Math.sin(t * 9.1 + m.seed * 3) * 3.2; _a.y += Math.sin(t * 7.3 + m.seed * 5) * 2.6; _a.z += Math.cos(t * 8.3 + m.seed * 2) * 3.2;
    // the last line: they turn back from it as from glass
    if (api.edge) { const e = api.edge(m.p.x) + 0.45; if (m.p.z < e + 0.6) _a.z += (e + 0.6 - m.p.z) * 14; }
    m.v.addScaledVector(_a, dt).multiplyScalar(Math.exp(-dt * 2.4));
    const sp = m.v.length(), max = m.flee > 0 ? 4.5 : 1.6; if (sp > max) m.v.multiplyScalar(max / sp);
    m.p.addScaledVector(m.v, dt);
    if (api.edge) { const e = api.edge(m.p.x) + 0.45; if (m.p.z < e) { m.p.z = e; m.v.z = Math.abs(m.v.z) * 0.6; if (api.onNote) api.onNote('moth-line', m.p.x, m.p.z); } }
    // the ground under it, looked up a few times a second (the collision scan is not free)
    if ((m.gT -= dt) < 0) { m.gT = 0.2 + (m.seed % 1) * 0.1; m.g = ground(m.p.x, m.p.z); }
    const g = m.g; if (m.p.y < g + 0.08) { m.p.y = g + 0.08; m.v.y = Math.abs(m.v.y); }
    // heading follows its flight, pitched a little with it
    const hs = Math.hypot(m.v.x, m.v.z);
    if (hs > 0.05) { let dy = Math.atan2(m.v.x, m.v.z) - m.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); m.yaw += dy * Math.min(1, dt * 8); }
    m.pitch = lerp(m.pitch, clamp(-Math.atan2(m.v.y, hs + 0.2) * 0.6, -0.7, 0.7), Math.min(1, dt * 6));
  }

  return Object.assign(api, {
    moths, swarms, dust, scarers,
    /** The nearest moth to (x, z) within r (optionally passing a test). */
    near(x, z, r, test) {
      let best = null, bd = r;
      for (const m of moths) { const d = Math.hypot(m.p.x - x, m.p.z - z); if (d < bd && (!test || test(m))) { bd = d; best = m; } }
      return best;
    },
    /** Scare one moth away from (x, z) (and the ones round it a little). */
    scare(m, x, z) {
      m.flee = 1; m.rest = 0; m.perch = null; m.from = { x, z }; if (m.v.y < 1) m.v.y = 1.4;
      for (const o of m.sw.list) if (o !== m && o.p.distanceTo(m.p) < 1.5) { o.flee = Math.max(o.flee, 0.6); o.rest = 0; o.perch = null; o.from = m.from; }
    },
    /** Moths come up out of a place all at once (the kiln, opened): borrowed from the nearest swarm, they go home after. */
    burst(x, y, z, n = 12) {
      let best = null, bd = 1e9;
      for (const sw of swarms) { const d = Math.hypot(sw.x - x, sw.z - z); if (d < bd) { bd = d; best = sw; } }
      if (!best) return;
      best.list.slice(0, n).forEach((m, i) => {
        m.p.set(x + Math.sin(i * 2.4) * 0.25, y + (i % 3) * 0.1, z + Math.cos(i * 2.4) * 0.25);
        m.v.set(Math.sin(i * 2.4) * 1.5, 2.2 + (i % 4) * 0.3, Math.cos(i * 2.4) * 1.5);
        m.rest = 0; m.perch = null; m.flee = 0.5; m.from = { x, z };
      });
      if (api.onNote) api.onNote('moth-kiln', x, z);
    },
    /** Where a swarm drifts to for now (index into SWARMS): k toward it, `up` metres higher there, `low` 0-1 down to the water. */
    drift(i, x, z, on, up = 0, low = 0) { const sw = swarms[i]; if (!sw) return; sw.dx = x - sw.x; sw.dz = z - sw.z; sw.on = on ? 1 : 0; sw.up = up; sw.low = low; },
    /** Send a calm moth to settle on a moving point (get() returns it) until it is scared or tires. */
    perch(m, get, t = 14) { if (m.flee > 0) return false; m.perch = get; m.perchT = t; m.rest = 0; if (api.onNote) api.onNote('moth-perch', m.p.x, m.p.z); return true; },
    /** player: { x, y, z, speed } (feet). */
    update(dt, time, camera, player) {
      dm.uniforms.uTime.value = time;
      if (camera) {
        dm.uniforms.uCam.value.copy(camera.position);
        // pixels per metre at 1 m: half the drawing buffer's height times the projection's focal scale
        const h = typeof window !== 'undefined' ? window.innerHeight * Math.min(2, window.devicePixelRatio || 1) : 800;
        dm.uniforms.uScale.value = 0.5 * h * camera.projectionMatrix.elements[5];
      }
      if (!moths.length) return;
      const px = player ? player.x : 1e6, pz = player ? player.z : 1e6, py = player ? player.y : 0, spd = player ? player.speed || 0 : 0;
      if (last && player) { const mv = Math.hypot(px - last[0], pz - last[1]); still = mv < 0.02 && spd < 0.15 ? still + dt : 0; }
      last = player ? [px, pz] : null;
      dt = Math.min(dt, 0.05);
      let i = 0;
      for (const sw of swarms) {
        sw.k += ((sw.on || 0) - sw.k) * Math.min(1, dt * 0.25); sw.lowK += ((sw.low || 0) - sw.lowK) * Math.min(1, dt * 0.3);
        if (sw.on && sw.k > 0.8 && !sw.noted && api.onNote && Math.hypot(px - sw.x - sw.dx, pz - sw.z - sw.dz) < 10) { sw.noted = true; api.onNote(sw.dx * sw.dx + sw.dz * sw.dz > 1 ? 'moth-warm' : 'moth-drink', sw.x + sw.dx, sw.z + sw.dz); }
        const dSw = Math.hypot(px - sw.x - sw.dx * sw.k, pz - sw.z - sw.dz * sw.k);
        const far = dSw > sw.spread + 40;
        for (const m of sw.list) {
          const d = Math.hypot(px - m.p.x, pz - m.p.z), dyp = Math.abs(py + 0.8 - m.p.y);
          // scared by him close by, or by him running past, and calmer if he keeps still
          const reach = (spd > 4.2 ? 4.2 : spd > 1.2 ? 2.2 : 1.1) * (still > 4 ? 0.55 : 1);
          let scared = d < reach && dyp < 2.2;
          if (scared) m.from = null;
          for (const s of scarers) if (Math.hypot(s.x - m.p.x, s.z - m.p.z) < s.r) { scared = true; m.from = s; }
          if (scared) { m.flee = Math.min(1, m.flee + dt * 6); m.perch = null; if (m.rest) { m.rest = 0; m.v.y = 1.4; } }
          else { m.flee = Math.max(0, m.flee - dt * (still > 2 ? 0.7 : 0.3)); if (!m.flee) m.from = null; }
          if (!far) {
            if (m.perch && (m.perchT -= dt) < 0) { m.perch = null; m.rest = 0; m.v.set(0, 1.2, 0); }
            if (m.rest && m.perch) {
              // settled on someone: carried with them, wings fanning
              const q = m.perch(); m.p.set(q.x, q.y, q.z);
            } else if (m.rest) {
              // settled: wings slowly fanning, now and then lifting off again
              m.restT -= dt; if (m.restT < 0) { m.rest = 0; m.restT = 3 + (m.seed * 13.7 % 1) * 7; m.v.set(0, 1.2, 0); }
            } else {
              steer(m, dt, time, px, pz, py);
              m.restT -= dt;
              if (m.perch && m.flee === 0) { const q = m.perch(); if (m.p.distanceTo(q) < 0.12) { m.rest = 1; m.v.set(0, 0, 0); m.pitch = 0; } }
              // come down to settle when calm and low, near home
              if (m.flee === 0 && m.restT < 0 && !m.lit && Math.hypot(m.p.x - m.hx - sw.dx * sw.k, m.p.z - m.hz - sw.dz * sw.k) < 1.4) {
                const g = m.g;
                if (m.p.y < g + 0.7) { m.p.y = g + 0.02; m.v.set(0, 0, 0); m.pitch = 0; m.rest = 1; m.restT = 4 + (m.seed * 31.3 % 1) * 9; }
              }
            }
          }
          // wings: a fast beat in flight; a slow fan at rest, held open in a shallow V
          let flap;
          if (m.rest) flap = 0.25 + 0.55 * Math.max(0, Math.sin(time * 1.6 + m.seed * 3)) ** 3;
          else flap = 0.25 + 0.95 * (0.5 + 0.5 * Math.sin(time * m.rate + m.ph));
          for (let side = 0; side < 2; side++) {
            const sg = side ? -1 : 1;
            _e.set(m.pitch, m.yaw, sg * flap);
            _q.setFromEuler(_e);
            _s.setScalar(m.size);
            _m.compose(m.p, _q, _s);
            wings[side].setMatrixAt(i, _m);
          }
          _e.set(m.pitch, m.yaw, 0); _q.setFromEuler(_e); _m.compose(m.p, _q, _s); bodies.setMatrixAt(i, _m);
          i++;
        }
      }
      scarers.length = 0;
      wings[0].instanceMatrix.needsUpdate = wings[1].instanceMatrix.needsUpdate = bodies.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      api.edge = null;
      for (const w of wings) { group.remove(w); w.dispose(); }
      group.remove(bodies); bodies.dispose(); bodyG.dispose(); bodyM.dispose();
      geo.dispose(); geoL.dispose(); mat.dispose(); group.remove(dust); dg.dispose(); dm.dispose();
    },
  });
}
