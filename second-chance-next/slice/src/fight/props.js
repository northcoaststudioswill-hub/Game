/* FIGHT: the things in it. A pale ring in the wet, a hat, a bottle, broken glass, a match, a satchel. Shapes only: every surface is asked of render. */
import * as THREE from 'three';
export function makeProps(game) {
  const { render, layers, world, people } = game, rng = game.rng('fight.props'), group = () => layers.groups.tonight, bits = [];
  const mesh = (geo, spec) => { const o = new THREE.Mesh(geo, render.mat(spec)); o.castShadow = o.receiveShadow = true; return o; };
  const lathe = (pts, n = 14) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
  let thin = null, thick = null, shards = null, shardN = 0; const S = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  /* a body from the cast, with a hat of its own that comes off */
  const own = f => !!(f.holds && f.holds.includes('hat')) || !!f.cast;
  function brim(k) {
    const h = new THREE.Group(), crown = mesh(lathe([[0.112, 0], [0.114, 0.03], [0.107, 0.09], [0.092, 0.122], [0.06, 0.124], [0.03, 0.108], [0, 0.104]], 20), { kind: 'felt', tone: 0.24, double: true }), band = mesh(new THREE.CylinderGeometry(0.1145, 0.1155, 0.032, 20, 1, true), { kind: 'felt', tone: 0.07 }), rim = mesh(lathe([[0.105, 0], [0.15, -0.012], [0.19, -0.012], [0.196, -0.004], [0.19, 0], [0.15, 0], [0.105, 0.012]], 26), { kind: 'felt', tone: 0.24, double: true });
    band.position.y = 0.016; rim.scale.set(0.94, 1, 1.06); crown.scale.set(0.95, 1, 1.05); band.scale.set(0.95, 1, 1.05); h.add(crown, band, rim); h.scale.setScalar(k); h.name = 'hat'; return h;
  }
  const P = {
    /* a ring in the wet: it starts at his planted foot and reaches yours when his fist does. Thin while it travels, thick when it is time to go */
    ring() {
      thin ??= new THREE.RingGeometry(0.972, 1, 72).rotateX(-Math.PI / 2); thick ??= new THREE.RingGeometry(0.93, 1, 72).rotateX(-Math.PI / 2);
      const o = new THREE.Group(), a = new THREE.Mesh(thin, render.mat({ kind: 'flat', tone: 0.8 })), b = new THREE.Mesh(thick, render.mat({ kind: 'flat', tone: 0.97 })); o.add(a, b); o.visible = false; o.name = 'fight.ring'; group().add(o); bits.push(o); return { o, a, b };
    },
    /* the satchel, on its side, with what was in it */
    satchel(x, y, z) {
      const o = new THREE.Group(), bag = mesh(new THREE.BoxGeometry(0.42, 0.13, 0.3, 3, 1, 3), { kind: 'leather', tone: 0.34 }), flap = mesh(new THREE.BoxGeometry(0.42, 0.018, 0.24), { kind: 'leather', tone: 0.42 }), strap = mesh(new THREE.TorusGeometry(0.3, 0.014, 5, 22, 4.1), { kind: 'leather', tone: 0.3 }); bag.position.y = 0.07; flap.position.set(0, 0.075, 0.25); flap.rotation.x = 0.28; strap.rotation.x = -Math.PI / 2; strap.position.set(-0.24, 0.02, -0.1); o.add(bag, flap, strap);
      const parcel = (w, h, d, px, pz, a) => { const q = mesh(new THREE.BoxGeometry(w, h, d), { kind: 'paper', tone: 0.62 }), s = mesh(new THREE.BoxGeometry(w + 0.004, h + 0.004, 0.012), { kind: 'cloth', tone: 0.2 }); q.add(s); q.position.set(px, h / 2, pz); q.rotation.y = a; o.add(q); }; parcel(0.2, 0.08, 0.13, 0.42, 0.18, 0.5); parcel(0.12, 0.12, 0.12, 0.2, 0.52, -0.3); parcel(0.26, 0.05, 0.18, -0.34, 0.42, 1.1);
      o.position.set(x, y, z); o.rotation.y = 0.6; group().add(o); bits.push(o); return o;
    },
    bottle() { const o = new THREE.Group(), g = mesh(lathe([[0, 0], [0.036, 0], [0.04, 0.01], [0.04, 0.16], [0.03, 0.195], [0.014, 0.225], [0.013, 0.285], [0.017, 0.287], [0.017, 0.3], [0, 0.3]]), { kind: 'glass', tone: 0.3 }), l = mesh(new THREE.CylinderGeometry(0.0405, 0.0405, 0.07, 14, 1, true), { kind: 'paper', tone: 0.86 }); l.position.y = 0.085; o.add(g, l); bits.push(o); return o; },
    /* a man of the fight: the one who is standing there already, or a new one. A plain body has its hat painted on, so a man who is going to lose his is made
       without it and given ours */
    person(had, def, id) {
      const spec = game.data.cast(def.cast).spec, f = had || people.make(def.cast, 'tonight', def.at, id); if (spec.hat !== 'brim' || own(f) || !f.body) return f; const m = f.mover, at = [m.x, m.y, m.z, m.yaw], hat = spec.hat; spec.hat = 'none'; const g = people.make(def.cast, 'tonight', at, id); spec.hat = hat; g.bare = true; return g;
    },
    /* the hat he can lose: ours on his head, or his own that can be told to go ({ own: true }) */
    hatFor(f) {
      const spec = f.spec.hat; if (own(f)) return { own: true }; const head = f.joint('head'), had = head.getObjectByName('hat'); if (had) return { o: had };
      if (spec === 'brim' || f.bare) { const o = brim(f.height / 1.8), L = f.joints ? 0.02 : 0; o.position.y = (0.19 - L) * f.height / 1.8; o.rotation.x = 0.06; f.hang('head', o); return { o }; }
      /* the stand-in's cap is two loose pieces on the head */
      const loose = head.children.filter(o => o.isMesh && /Cylinder|Box/.test(o.geometry.type)); if (f.body || !spec || spec === 'none' || !loose.length) return null; const h = new THREE.Group(), k = f.height / 1.8; h.name = 'hat'; h.position.y = 0.2 * k; head.add(h); for (const o of loose) { o.position.y -= 0.2 * k; h.add(o); } return { o: h };
    },
    takeHat(h, f) { const j = f.joint('head'); j.updateWorldMatrix(true, false); if (h.own) { let o = f.thing && f.thing('hat'); if (!o) { f.prop('hat', false); o = brim(f.height / 1.8); o.position.y = 0.19 * f.height / 1.8; j.add(o); } else if (!o.parent) { j.add(o); o.position.set(0, 0.17 * f.height / 1.8, 0); } h = { o }; } group().attach(h.o); layers.bit(h.o, 'MAIN'); if (!bits.includes(h.o)) bits.push(h.o); return h.o; },
    brim: k => brim(k || 1),
    /* thrown, knocked off, dropped: it flies, turns over, lands on its brim and rocks */
    fly(o, vx, vy, vz, spin, floorY = 0) { group().attach(o); layers.bit(o, 'MAIN'); const b = { o, vx, vy, vz, spin, floor: floorY, t: 0, done: false, hit: null, squash: 1 }; S.push(b); if (!bits.includes(o)) bits.push(o); return b; },
    glass(x, y, z, vx = 0, vz = 0, n = 16) {
      if (!shards) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.05, 0, -0.022, -0.03, 0.006, 0.026, -0.02, -0.004, 0.0, -0.006, 0.014], 3)); g.setIndex([0, 1, 3, 0, 3, 2, 1, 2, 3, 0, 2, 1]); g.computeVertexNormals(); shards = new THREE.InstancedMesh(g, render.mat({ kind: 'paint', tone: 0.95 }), 48); shards.frustumCulled = false; shards.castShadow = false; shards.name = 'fight.glass'; shards.p = new Float32Array(48 * 10); shards.count = 0; group().add(shards); bits.push(shards); }
      for (let i = 0; i < n; i++) { const k = (shardN++ % 48) * 10, p = shards.p; p[k] = x + rng.range(-0.06, 0.06); p[k + 1] = y + rng.range(-0.05, 0.1); p[k + 2] = z + rng.range(-0.06, 0.06); p[k + 3] = vx * 0.3 + rng.range(-1.5, 1.5); p[k + 4] = rng.range(-0.4, 1.6); p[k + 5] = vz * 0.3 + rng.range(-1.5, 1.5); p[k + 6] = rng.range(0, 6); p[k + 7] = rng.range(-12, 12); p[k + 8] = 0; p[k + 9] = 0.7 + rng.next() * 0.9; } shards.count = Math.min(48, shardN); shards.busy = 2.2;
    },
    /* a match, cupped */
    flame() { const o = new THREE.Group(), stick = mesh(new THREE.BoxGeometry(0.004, 0.045, 0.004), { kind: 'wood', tone: 0.5 }), f = new THREE.Mesh(lathe([[0, 0], [0.008, 0.01], [0.007, 0.022], [0, 0.044]], 8), render.mat({ kind: 'neon', color: '#fff1d6', glow: 9 })); f.position.y = 0.022; f.name = 'flame'; f.castShadow = false; o.add(stick, f); bits.push(o); return o; },
    fixed(w) {
      for (let i = S.length - 1; i >= 0; i--) {
        const b = S[i], o = b.o; b.t += w; if (b.done) { S.splice(i, 1); continue; } const px = o.position.x, pz = o.position.z; b.vy -= 13 * w; o.position.x += b.vx * w; o.position.y += b.vy * w; o.position.z += b.vz * w; o.rotation.x += b.spin * w; o.rotation.z += b.spin * 0.4 * w;
        const l = Math.sqrt(b.vx * b.vx + b.vz * b.vz); if (l > 0.3 && world.ray(px, o.position.y, pz, b.vx / l, 0, b.vz / l, 0.3) < 0.16) { o.position.x = px; o.position.z = pz; b.vx *= -0.3; b.vz *= -0.3; if (b.hit) { b.hit(o); b.done = true; continue; } }
        if (o.position.y <= b.floor + 0.03 && b.vy < 0) { if (b.hit) { b.hit(o); b.done = true; continue; } o.position.y = b.floor + 0.03; if (b.vy < -1.2) { b.vy *= -0.24; b.vx *= 0.5; b.vz *= 0.5; b.spin *= 0.4; } else { b.vy = 0; b.vx *= 1 - 5 * w; b.vz *= 1 - 5 * w; b.spin = 0; const q = 1 - Math.exp(-9 * w); o.rotation.x += (Math.round(o.rotation.x / Math.PI) * Math.PI - o.rotation.x) * q; o.rotation.z += (0 - o.rotation.z) * q; if (b.t > 2.5) b.done = true; } }
      }
      if (shards && shards.busy > 0) {
        shards.busy -= w; const p = shards.p; for (let i = 0; i < shards.count; i++) { const k = i * 10; if (p[k + 8] < 1) { p[k + 4] -= 12 * w; p[k] += p[k + 3] * w; p[k + 1] += p[k + 4] * w; p[k + 2] += p[k + 5] * w; p[k + 6] += p[k + 7] * w; if (p[k + 1] < 0.012) { p[k + 1] = 0.012; p[k + 4] *= -0.25; p[k + 3] *= 0.45; p[k + 5] *= 0.45; p[k + 7] *= 0.3; if (Math.abs(p[k + 4]) < 0.3) { p[k + 8] = 1; p[k + 6] = Math.round(p[k + 6] / Math.PI) * Math.PI + 1.35; } } } }
        for (let i = 0; i < shards.count; i++) { const k = i * 10; E3.set(p[k + 6], i * 1.7, 0); Q.setFromEuler(E3); V.set(p[k], p[k + 1], p[k + 2]); ONE.setScalar(p[k + 9]); shards.setMatrixAt(i, M4.compose(V, Q, ONE)); } shards.instanceMatrix.needsUpdate = true;
      }
    },
    clear() { for (const o of bits) { o.removeFromParent(); o.traverse(q => { if (q.geometry && q.geometry !== thin && q.geometry !== thick) q.geometry.dispose(); }); } bits.length = 0; S.length = 0; shards = null; shardN = 0; }
  };
  return P;
}
