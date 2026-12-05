// Hair as sculpted, layered locks: each lock is a tapered lens-section ribbon grown along a
// flow field over the scalp. Styles are recipes of flow and length, not hand-placed spikes.
import * as THREE from 'three';
import { ellipsoid } from '../core/sdf.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// deterministic random per character
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function buildHair(def, J, hs, mat) {
  const h = def.hair, s = hs.s, O = J.head;
  const group = new THREE.Group();
  const rand = rng(h.seed || 7);
  const capC = V(0, 0.108, -0.014), capR = V(0.082 * (def.face.narrow ?? 1), 0.1, 0.106);
  const P = (v) => V(O[0] + v.x * s, O[1] + v.y * s, O[2] + v.z * s);
  // point on the cap ellipsoid by spherical angles (theta: around, 0 = front; phi: from the crown)
  const onCap = (th, ph, lift = 1.0) => {
    const d = V(Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th));
    return { p: V(capC.x + d.x * capR.x * lift, capC.y + d.y * capR.y * lift, capC.z + d.z * capR.z * lift), n: V(d.x / capR.x, d.y / capR.y, d.z / capR.z).normalize() };
  };
  const insideHead = (p) => {
    const q = V((p.x - capC.x) / (capR.x * 1.04), (p.y - capC.y) / (capR.y * 1.04), (p.z - capC.z) / (capR.z * 1.04));
    return q.length();
  };
  const locks = [];
  const style = STYLES[h.style] || STYLES.swept;
  style(locks, { onCap, rand, h, def });

  // grow each lock along its flow, keeping it off the scalp
  const verts = [], norms = [], cols = [], strands = [], along = [], idx = [];
  const base = new THREE.Color(h.color), streak = new THREE.Color(h.streak || h.color);
  for (const L of locks) {
    const { p, n } = onCap(L.th, L.ph, 1.0);
    let pos = p.clone().addScaledVector(n, 0.004);
    let dir = L.dir.clone().sub(n.clone().multiplyScalar(L.dir.dot(n))).normalize();
    const pts = [pos.clone()], nrms = [n.clone()];
    const steps = 9, stepLen = L.len / steps;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      // lift off the head, then fall with gravity, then curl at the tip
      dir.addScaledVector(n, (L.lift ?? 0.25) * (1 - t) * 0.6);
      dir.add(V(0, -(L.grav ?? 0.25) * t, 0));
      if (L.curl) dir.applyAxisAngle(L.curlAxis || V(0, 1, 0), L.curl * t * 0.3);
      dir.normalize();
      pos = pos.clone().addScaledVector(dir, stepLen);
      // keep the lock outside the skull, with volume
      const r = insideHead(pos), vol = (L.vol ?? 1.06) + (h.volume ?? 0) * 0.05;
      if (r < vol) { const c = V((pos.x - capC.x) / r * vol, (pos.y - capC.y) / r * vol, (pos.z - capC.z) / r * vol); pos.set(capC.x + c.x, capC.y + c.y, capC.z + c.z); }
      const nn = V((pos.x - capC.x) / capR.x ** 2, (pos.y - capC.y) / capR.y ** 2, (pos.z - capC.z) / capR.z ** 2).normalize();
      pts.push(pos.clone()); nrms.push(nn);
    }
    // lens-section ribbon
    const col = L.streak ? streak : base.clone().multiplyScalar(0.82 + rand() * 0.3);
    const ring = 6, b0 = verts.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const t = i / (pts.length - 1);
      const tan = pts[Math.min(pts.length - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
      const side = V().crossVectors(tan, nrms[i]).normalize();
      const up = V().crossVectors(side, tan).normalize();
      const w = L.w * (t < 0.15 ? 0.75 + t * 1.6 : 1) * Math.pow(1 - t, 0.85) + 0.0006;
      const th = L.t * (1 - t * 0.7);
      const P0 = P(pts[i]);
      for (let r = 0; r < ring; r++) {
        const a = r / ring * Math.PI * 2;
        const cx = Math.cos(a), cy = Math.sin(a);
        const pp = P0.clone().addScaledVector(side, cx * w * s).addScaledVector(up, cy * th * s);
        verts.push(pp.x, pp.y, pp.z);
        const nn = side.clone().multiplyScalar(cx * th).addScaledVector(up, cy * w).normalize();
        norms.push(nn.x, nn.y, nn.z);
        cols.push(col.r, col.g, col.b);
        strands.push(tan.x, tan.y, tan.z);
        along.push(t * (L.sway ?? 1));
      }
    }
    for (let i = 0; i < pts.length - 1; i++) for (let r = 0; r < ring; r++) {
      const a = b0 + i * ring + r, b = b0 + i * ring + (r + 1) % ring, c = a + ring, d = b + ring;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(norms, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.setAttribute('strand', new THREE.Float32BufferAttribute(strands, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(along, 1));
  g.setAttribute('ao', new THREE.Float32BufferAttribute(along.map(a => 0.55 + Math.min(1, a * 2) * 0.45), 1));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, mat.hairS);
  group.add(m);
  // the band: a slim gilt circlet round the head, under the hair at the brow
  if (h.band) {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const th = i / 48 * Math.PI * 2;
      const ph = 0.95 + 0.25 * Math.cos(th) * -1 * -1 - (Math.cos(th) > 0 ? 0.2 * Math.cos(th) : 0);
      const { p, n } = onCap(th, 1.02 - 0.12 * Math.cos(th), 1.0);
      pts.push(P(p.addScaledVector(n, 0.006)));
    }
    const band = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 0.0028 * s, 6, true), mat.gilt);
    band.scale.set(1, 1, 1);
    group.add(band);
  }
  return group;
}

// ---- styles. th: around the head from the front (radians, + is the character's left);
// ph: down from the crown. dir: the flow direction before it is laid onto the scalp.
const STYLES = {
  // Kael: gold, layered, swept up and back from the brow with a fringe falling to his right,
  // the one dark streak at the front left. Short at the nape.
  swept(L, { rand, h }) {
    const side = h.part ?? -1;
    // crown clumps lying back over the sculpted mass: texture and a broken silhouette
    for (let i = 0; i < 22; i++) {
      const th = (rand() - 0.5) * 2.6, ph = 0.2 + rand() * 0.75;
      L.push({ th, ph, dir: V(Math.sin(th) * 0.4, 0.1, -1), len: 0.09 + rand() * 0.04, w: 0.02, t: 0.006, lift: 0.04, grav: 0.14, curl: (rand() - 0.5) * 0.4, vol: 1.12 });
    }
    // fringe: swept across to the part side and falling at the tips
    for (let i = 0; i < 9; i++) {
      const th = -side * 0.2 + (rand() - 0.5) * 0.9, ph = 0.55 + rand() * 0.25;
      L.push({ th, ph, dir: V(side * 1.0, 0.1, 0.35), len: 0.09 + rand() * 0.035, w: 0.019, t: 0.0055, lift: 0.18, grav: 0.38, curl: side * 0.3, vol: 1.16, sway: 1.3 });
    }
    // sides and nape: short layers that end in points
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) {
      const th = k * (1.2 + rand() * 0.9), ph = 0.95 + rand() * 0.45;
      L.push({ th, ph, dir: V(k * 0.2, -0.5, -1), len: 0.06 + rand() * 0.025, w: 0.016, t: 0.005, lift: 0.1, grav: 0.3, vol: 1.08 });
    }
    for (let i = 0; i < 10; i++) {
      const th = Math.PI + (rand() - 0.5) * 2.0, ph = 1.05 + rand() * 0.6;
      L.push({ th, ph, dir: V(Math.sin(th) * 0.3, -1, -0.3), len: 0.055 + rand() * 0.025, w: 0.018, t: 0.005, lift: 0.1, grav: 0.35, vol: 1.08 });
    }
    // the streak the Gilding never took
    L.push({ th: -side * 0.35, ph: 0.62, dir: V(side * 0.9, 0.1, 0.35), len: 0.115, w: 0.014, t: 0.0055, lift: 0.22, grav: 0.34, curl: side * 0.3, vol: 1.2, streak: true });
  },
  // Swept straight back and tied low at the nape (Vant).
  tied(L, { rand }) {
    for (let i = 0; i < 40; i++) {
      const th = (rand() - 0.5) * 3.6, ph = 0.2 + rand() * 1.1;
      L.push({ th, ph, dir: V(Math.sin(th) * -0.2, 0.1, -1), len: 0.12 + rand() * 0.04, w: 0.016, t: 0.0035, lift: 0.06, grav: 0.18, vol: 1.025 });
    }
    for (let i = 0; i < 8; i++) {
      const th = Math.PI + (rand() - 0.5) * 0.3, ph = 1.45 + rand() * 0.1;
      L.push({ th, ph, dir: V(0, -1, -0.15), len: 0.12 + rand() * 0.04, w: 0.012, t: 0.004, lift: 0.0, grav: 0.6, vol: 1.02 });
    }
  },
  // High tail with two long temple locks (Lucan).
  tail(L, { rand }) {
    for (let i = 0; i < 40; i++) {
      const th = (rand() - 0.5) * 6.2, ph = 0.35 + rand() * 1.1;
      L.push({ th, ph, dir: V(-Math.sin(th) * 0.5, 0.9, -Math.cos(th) * 0.5 - 0.6), len: 0.11, w: 0.016, t: 0.0035, lift: 0.04, grav: -0.05, vol: 1.02 });
    }
    for (let i = 0; i < 14; i++) L.push({ th: Math.PI + (rand() - 0.5) * 0.3, ph: 0.45 + rand() * 0.1, dir: V((rand() - 0.5) * 0.4, -0.2, -1), len: 0.3 + rand() * 0.06, w: 0.016, t: 0.005, lift: 0.4, grav: 0.55, vol: 1.06, sway: 1.6 });
    for (const k of [-1, 1]) L.push({ th: k * 1.15, ph: 1.05, dir: V(k * 0.05, -1, 0.2), len: 0.2, w: 0.012, t: 0.004, lift: 0.08, grav: 0.4, vol: 1.04, sway: 1.5 });
  },
  // Short crop (Oswin).
  crop(L, { rand }) {
    for (let i = 0; i < 46; i++) {
      const th = (rand() - 0.5) * 6.2, ph = 0.15 + rand() * 1.3;
      L.push({ th, ph, dir: V(Math.sin(th) * 0.2, 0.2, Math.cos(th) * 0.4 - 0.4), len: 0.035 + rand() * 0.015, w: 0.015, t: 0.004, lift: 0.4, grav: 0.1, vol: 1.03 });
    }
  },
  // Pinned flat with a knot (Petra).
  pinned(L, { rand }) {
    for (let i = 0; i < 36; i++) {
      const th = (rand() - 0.5) * 6.0, ph = 0.25 + rand() * 1.1;
      L.push({ th, ph, dir: V(-Math.sin(th) * 0.3, -0.2, -1), len: 0.1, w: 0.017, t: 0.003, lift: 0.0, grav: 0.1, vol: 1.015 });
    }
    for (let i = 0; i < 10; i++) L.push({ th: Math.PI + (rand() - 0.5) * 0.6, ph: 1.15 + rand() * 0.2, dir: V(rand() - 0.5, 0.8, -0.6), len: 0.07, w: 0.02, t: 0.006, lift: 0.6, grav: -0.2, curl: 2.5, vol: 1.1 });
  },
};
