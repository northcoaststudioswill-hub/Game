// Everything that makes a Riviera and that nobody can bump into: sails and a lighthouse out at sea, gulls, bunting over the
// streets. (Vera)  Two drawings: one still, one that moves in the vertex shader.
import * as THREE from 'three';
import { NAMED } from './palette.js';

export function createRiviera(G, material) {
  const root = new THREE.Group();
  root.name = 'riviera';
  G.scene.add(root);
  const C = new THREE.Color();
  function sheet() {
    const pos = [], col = [], tri = (a, b, c, name) => {
      C.set(NAMED[name] || name);
      for (const p of [a, b, c]) { pos.push(...p); col.push(C.r, C.g, C.b); }
    };
    return {
      count: () => pos.length / 3,
      tri, quad: (a, b, c, d, name) => { tri(a, b, c, name); tri(a, c, d, name); },
      mesh: (side = THREE.DoubleSide) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        g.computeVertexNormals();
        return new THREE.Mesh(g, material('figure', { side, flat: true }));
      },
    };
  }
  // ---- a sailing boat, cut out of paper, always turned to show its sails
  function boats(sea, day) {
    const g = sheet();
    g.quad([-3.2, .2, 0], [3.4, .2, 0], [2.4, 1.3, 0], [-3.6, 1.3, 0], 'coral');
    g.tri([-.1, 1.6, .02], [-.1, 11, .02], [4.2, 1.9, .02], 'white');
    g.tri([-.5, 1.6, .02], [-.5, 9.6, .02], [-3.3, 1.9, .02], 'yellow');
    const at = [[-150, 60, 1.2], [-210, 128, 1.7], [-118, 112, .9], [-300, 150, 2.4], [60, 150, 1.4], [120, 90, 1], [-90, -40, 1], [105, -20, 1.1], [-260, 210, 2], [190, 170, 2]];
    if (day === 'regatta') for (let i = 0; i < 26; i++) at.push([-130 + i * 10.5 + Math.sin(i * 3.7) * 9, 84 + (i * 37 % 58), .95 + (i % 4) * .12]);      // the fleet, close enough to read
    const m = g.mesh(), o = new THREE.InstancedMesh(m.geometry, m.material, at.length);
    o.name = 'sails';
    o.frustumCulled = false;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
    o.userData.move = t => {
      at.forEach(([x, z, s], i) => {
        const back = i % 2 ? 1 : -1, w = ((t * 1.1 * back + i * 37) % 120 + 120) % 120 - 60;
        P.set(x + w * .5, sea + Math.sin(t * .8 + i) * .12, z);
        E.set(0, Math.atan2(-x, -z) + Math.PI, Math.sin(t * .7 + i * 2) * .05);
        M.compose(P, Q.setFromEuler(E), S.set(s * back, s, s));
        o.setMatrixAt(i, M);
      });
      o.instanceMatrix.needsUpdate = true;
    };
    return o;
  }
  // ---- a headland with a lighthouse and four houses, in the south west where the sun sets, a longer coast in the east
  function coast(sea) {
    const g = sheet(), y = sea - .4;
    const hill = (x, z, w, h, name, yaw) => {
      const n = 22, c = Math.cos(yaw), s = Math.sin(yaw);
      let last = null;
      for (let i = 0; i <= n; i++) {
        const u = i / n * 2 - 1, top = h * Math.pow(Math.max(0, 1 - u * u), .7) * (1 + .16 * Math.sin(u * 7 + x));
        const p = [x + c * u * w, y, z - s * u * w], q = [p[0], y + top, p[2]];
        if (last) g.quad(last[0], p, q, last[1], name);
        last = [p, q];
      }
    };
    const block = (x, z, w, h, base, name, roof, yaw) => {
      const c = Math.cos(yaw), s = Math.sin(yaw), P = (u, v) => [x + c * u, y + v, z - s * u];
      g.quad(P(-w, base), P(w, base), P(w, base + h), P(-w, base + h), name);
      if (roof) g.tri(P(-w * 1.2, base + h), P(w * 1.2, base + h), P(0, base + h + w * .8), roof);
    };
    const yaw = Math.atan2(-.85, .53) + Math.PI, sx = -.53, sz = -.85;
    const X = d => -470 + sx * d, Z = d => 235 + sz * d;
    hill(X(-150), Z(-150), 120, 40, 'pine', yaw);
    hill(X(-96) + 2, Z(-96) - 1, 80, 22, 'leaf', yaw);
    [[-140, 5, 9, 'white'], [-122, 5, 7, 'yellow'], [-106, 6, 10, 'coral'], [-88, 5, 7, 'mint']].forEach(([d, w, h, n]) => block(X(d) + 4, Z(d) - 2, w, h, 8, n, 'roof', yaw));
    hill(X(120), Z(120), 46, 11, 'leaf', yaw);
    for (let i = 0; i < 5; i++) block(X(120) + 3, Z(120) - 1.5, 3.6 - i * .28, 7.2, 8 + i * 7.2, i % 2 ? 'coral' : 'white', null, yaw);
    block(X(120) + 3, Z(120) - 1.5, 3, 4, 44, 'yellow', 'navy', yaw);
    hill(430, -60, 260, 70, 'pine', Math.PI / 2);
    hill(415, 10, 150, 34, 'leaf', Math.PI / 2);
    hill(-440, -190, 220, 58, 'pine', Math.PI / 2);
    const m = g.mesh();
    m.name = 'coast';
    m.frustumCulled = false;
    return m;
  }
  // ---- strings of little flags. They hang over the edges of squares and streets, never over the middle
  function bunting(level, day) {
    const g = sheet(), cols = ['coral', 'white', 'yellow', 'sky', 'mint'], tips = [];
    const line = (a, b, sag = 1.1) => {
      const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / .8), at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t];
      for (let i = 0; i < n; i++) {
        const p = at(i / n), q = at((i + 1) / n), m = at((i + .5) / n);
        g.quad(p, q, [q[0], q[1] - .05, q[2]], [p[0], p[1] - .05, p[2]], 'white');
        g.tri([p[0] * .9 + m[0] * .1, p[1], p[2] * .9 + m[2] * .1], [q[0] * .9 + m[0] * .1, q[1], q[2] * .9 + m[2] * .1], [m[0], m[1] - .75, m[2]], cols[i % 5]);
        tips.push([g.count() - 1, m]);
      }
    };
    line([-5, 3.7, -5.6], [5, 3.7, -5.6], .7);
    line([-17, 4.6, -10.4], [-26, 5.4, -11.8]); line([18, 5.2, -11.8], [36, 5.6, -11.8], 1.4);
    line([-17, 6.2, 4], [-17, 6.2, 13], .6);
    line([-25, 9.7, -26], [-8, 9.7, -26]); line([18, 9.7, -26], [34, 9.7, -26]); line([-8, 9.7, -26], [18, 9.7, -26], 1.4);
    line([-16.4, 20.4, -66], [-1, 20.4, -66], .8); line([2, 20.4, -66], [16.8, 20.4, -66], .8);
    line([-10.8, 28, -99.8], [10.8, 28, -99.8], .8);
    if (day === 'regatta') { // signal flags all along the water, square ones, and up to the crane and the lamps
      const signal = (a, b, sag) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(L / 1.5), at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t];
        for (let i = 0; i < n; i++) {
          const p = at((i + .15) / n), q = at((i + .85) / n), c = cols[(i * 3 + 1) % 5], e = cols[(i * 2 + 4) % 5], h = .95, d = y => r => [r[0], r[1] - y, r[2]], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
          if (i % 3 === 0) { g.quad(p, q, d(h)(q), d(h)(p), c); }
          else if (i % 3 === 1) { g.quad(p, mid, d(h)(mid), d(h)(p), c); g.quad(mid, q, d(h)(q), d(h)(mid), e); }
          else { g.tri(p, q, d(h)(p), c); g.tri(q, d(h)(q), d(h)(p), e); }
        }
      };
      signal([-39, 4.4, 25.6], [-20, 4.4, 25.6], 1); signal([-20, 4.4, 25.6], [-1, 4.4, 25.6], 1); signal([20, 4.4, 25.6], [39, 4.4, 25.6], 1);
      signal([-9, 10.5, 41], [-1, 3.2, 26], .8); signal([-9, 10.5, 41], [-24, 3.2, 26], .8);
    }
    if (day === 'carnival') { // paper garlands from house to house, high up, hanging in curls
      const curl = (x, y, z, L, name) => { let last = null; for (let i = 0; i <= 14; i++) { const u = i / 14, a = u * 9 + x, c = [x + Math.sin(a) * .28 * u, y - u * L, z + Math.cos(a) * .28 * u], w = [Math.cos(a) * .11, 0, -Math.sin(a) * .11], P = [c[0] - w[0], c[1], c[2] - w[2]], Q = [c[0] + w[0], c[1], c[2] + w[2]]; if (last) g.quad(last[0], P, Q, last[1], name); last = [P, Q]; } };
      const row = (a, b, n) => { for (let i = 1; i < n; i++) { const t = i / n; curl(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * .9, a[2] + (b[2] - a[2]) * t, 1.3 + (i * 7 % 5) * .3, cols[(i * 2) % 5]); } };
      row([-17, 6.6, -10.6], [-3.4, 5.6, -11.6], 9); row([3.4, 5.6, -11.6], [17, 6.6, -10.6], 9); row([-25, 9.9, -26], [-3, 9.9, -26], 12); row([4, 9.9, -26], [34, 9.9, -26], 15); row([-16, 20.6, -66], [17, 20.6, -66], 17); row([-10.8, 28.2, -99.7], [10.8, 28.2, -99.7], 12);
    }
    const m = g.mesh();
    m.name = 'bunting';
    m.castShadow = true;
    m.userData.move = (t, w) => { // hanging, or streaming out with the wind
      const P = m.geometry.attributes.position, s = Math.min(1, w.length() / 9), x = w.x / 9, z = w.z / 9;
      if (s < .02 && !m.userData.blown) return;
      m.userData.blown = s > .02;
      for (const [i, q] of tips) {
        const f = Math.sin(t * 13 + q[0] * 1.9 + q[2]) * .16 * s;
        P.setXYZ(i, q[0] + x * .72 + f * .4, q[1] - .75 * (1 - s * .86) + f, q[2] + z * .72 + f * .5);
      }
      P.needsUpdate = true;
    };
    return m;
  }
  // ---- flowers hanging over every railing: tufts of leaves with orange, yellow and white in them
  function flowers() {
    const at = [], rail = (x0, x1, y, z) => { for (let x = x0; x <= x1; x += .62) at.push([x + Math.sin(x * 9.1) * .15, y + .78 + Math.sin(x * 5.3) * .06, z + .16 + Math.sin(x * 7.7) * .1]); };
    rail(-37, -22.6, 6, -24.4); rail(-18.6, -3.6, 6, -24.4); rail(3.6, 39, 6, -24.4);
    rail(-35, 17.2, 13, -50.4); rail(24, 35, 13, -50.4);
    rail(-31, -27, 21, -80.6); rail(27, 31, 21, -80.6);
    const g = new THREE.IcosahedronGeometry(.34, 0), n = at.length, o = new THREE.InstancedMesh(g, material('cloth', { side: THREE.FrontSide }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), names = ['leaf', 'bloom', 'leaf', 'yellow', 'bloom', 'white', 'leaf', 'coral'];
    at.forEach((p, i) => {
      const k = names[(i * 7 + (i >> 2)) % 8], s = k === 'leaf' ? 1.25 : .8;
      M.compose(P.set(p[0], p[1] + (k === 'leaf' ? -.12 : .1), p[2]), Q.setFromEuler(E.set(i * 1.3, i * 2.1, 0)), S.set(s, s * .8, s));
      o.setMatrixAt(i, M);
      o.setColorAt(i, C.set(NAMED[k]));
    });
    o.name = 'flowers';
    o.computeBoundingSphere();
    return o;
  }
  // ---- buoys: the course, a line of orange cones with a white band
  function buoys(sea) {
    const g = new THREE.ConeGeometry(.75, 1.7, 9).translate(0, .6, 0), at = [];
    for (let i = 0; i < 9; i++) at.push([-46 + i * 11.5, 56 + Math.sin(i * 1.9) * 3], [-52 + i * 13, 74 + Math.cos(i * 2.3) * 3]);
    const o = new THREE.InstancedMesh(g, material('cloth', { side: THREE.FrontSide }), at.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
    at.forEach((p, i) => o.setColorAt(i, C.set(NAMED[i % 3 ? 'bloom' : 'yellow'])));
    o.name = 'buoys';
    o.frustumCulled = false;
    o.castShadow = true;
    o.userData.move = t => { at.forEach(([x, z], i) => { M.compose(P.set(x, sea + Math.sin(t * 1.2 + i) * .15, z), Q.setFromEuler(E.set(Math.sin(t * .9 + i * 2) * .16, 0, Math.cos(t * 1.1 + i) * .16)), S); o.setMatrixAt(i, M); }); o.instanceMatrix.needsUpdate = true; };
    return o;
  }
  // ---- paper lanterns that glow: they are painted, no light is cast, the street under them stays the evening's
  function lanterns() {
    const at = [], row = (a, b, n, sag) => { for (let i = 0; i <= n; i++) { const t = i / n; at.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t]); } };
    row([-5, 3.2, -5.6], [5, 3.2, -5.6], 6, .7); row([-16.6, 5.6, -10.6], [-4, 4.9, -11.7], 7, .8); row([4, 4.9, -11.7], [16.6, 5.6, -10.6], 7, .8); row([-38, 3.4, 25.7], [-2, 3.4, 25.7], 16, 0); row([13, 3.4, 25.7], [38, 3.4, 25.7], 11, 0);
    row([-36, 9, -25], [-4, 9, -25], 14, .6); row([4, 9, -25], [38, 9, -25], 15, .6); row([-34, 16, -51], [17, 16, -51], 20, .6); row([-10, 24.4, -96], [10, 24.4, -96], 9, .3); row([-31, 23.6, -81], [-26, 23.6, -81], 3, 0); row([17, 23.6, -81], [31, 23.6, -81], 6, 0);
    const g = new THREE.SphereGeometry(.34, 10, 8).scale(1, 1.15, 1), o = new THREE.InstancedMesh(g, material('cloth', { side: THREE.FrontSide, flat: true, glow: true }), at.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), names = ['#ffd75e', '#ffb04a', '#fff0b0', '#ff9a5a', '#ffe08a'];
    at.forEach((p, i) => o.setColorAt(i, C.set(names[i % 5])));
    o.name = 'lanterns';
    o.frustumCulled = false;
    let lit = -1;
    o.userData.move = t => {
      const h = G.art.hour ?? 0, now = Math.round(Math.min(1, Math.max(0, (h - .42) / .16)) * at.length);      // from the middle of the afternoon they come on, one after the other
      if (now !== lit) {
        lit = now;
        at.forEach((p, i) => { const on = (i * 53) % at.length < lit; o.setColorAt(i, C.set(on ? names[i % 5] : ['#e9d3a4', '#d9a27a', '#e6dcc0'][i % 3])); });
        o.instanceColor.needsUpdate = true;
      } at.forEach(([x, y, z], i) => { M.compose(P.set(x, y - .4, z), Q.setFromEuler(E.set(Math.sin(t * 1.1 + i) * .12, 0, Math.cos(t * .9 + i * 1.7) * .12)), S); o.setMatrixAt(i, M); }); o.instanceMatrix.needsUpdate = true; };
    return o;
  }
  // ---- a sail for every boat of Moss's that one can stand on: high enough to walk under, bellied by the wind
  function sails(list) {
    const pos = [], n = 8, P = (u, v) => { const w = 1 - v; return [Math.sin(u * 3.1416) * .10 * w, .24 + v * .76, -.06 - u * w * .62]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = P(i / n, j / n), b = P((i + 1) / n, j / n), c = P((i + 1) / n, (j + 1) / n), d = P(i / n, (j + 1) / n); pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
    pos.push(0, .26, .06, 0, .92, .04, .03, .26, .52);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    const o = new THREE.InstancedMesh(g, material('cloth', { thin: true }), list.length), M = new THREE.Matrix4(), S = new THREE.Matrix4(), names = ['white', 'yellow', 'white', 'coral', 'sky', 'white', 'mint', 'bloom'];
    list.forEach((q, i) => o.setColorAt(i, C.set(NAMED[names[i % 8]])));
    o.name = 'standing-sails';
    o.frustumCulled = false;
    o.castShadow = true;
    o.userData.move = (t, w) => {
      list.forEach((q, i) => {
        const h = q.h || 5, belly = .7 + .3 * Math.sin(t * 1.3 + i) + Math.min(1, w.length() / 9);
        q.object.updateWorldMatrix(true, false);
        o.setMatrixAt(i, M.copy(q.object.matrixWorld).multiply(S.makeScale(h * belly, h, h)));
      });
      o.instanceMatrix.needsUpdate = true;
    };
    return o;
  }
  // ---- gulls: two wings each, beating
  function gulls() {
    const g = sheet();
    g.tri([0, 0, .28], [0, 0, -.3], [1.3, .24, -.12], 'white');
    g.tri([0, 0, .28], [-1.3, .24, -.12], [0, 0, -.3], 'white');
    const m = g.mesh(), n = 14, o = new THREE.InstancedMesh(m.geometry, m.material, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S = new THREE.Vector3();
    o.name = 'gulls';
    o.frustumCulled = false;
    o.castShadow = true;
    o.userData.move = t => {
      for (let i = 0; i < n; i++) {
        const cx = [-30, 26, 0, -44, 40][i % 5], cz = [24, 34, 44, -20, -40][i % 5], r = 9 + i % 4 * 4, w = (i % 2 ? 1 : -1) * (.32 + i % 3 * .05), a = t * w + i * 1.7;
        P.set(cx + Math.cos(a) * r, 9 + i % 4 * 2.6 + Math.sin(t * .5 + i) * 1.2 + (cz < 0 ? 8 : 0), cz + Math.sin(a) * r);
        E.set(0, -a + (w > 0 ? Math.PI : 0), w > 0 ? .35 : -.35);
        const near = P.distanceTo(G.camera.position) < 16;      // never in front of the lens
        const beat = Math.sin(t * 7 + i * 2) * Math.max(0, Math.sin(t * .6 + i));
        M.compose(P, Q.setFromEuler(E), S.set(near ? 0 : 1, .5 + beat * 2.2, near ? 0 : 1));
        o.setMatrixAt(i, M);
      }
      o.instanceMatrix.needsUpdate = true;
    };
    return o;
  }
  let moving = [];
  return {
    root,
    levelStart(level, day) {
      for (const c of [...root.children]) { root.remove(c); c.geometry.dispose(); }
      moving = [];
      if (level.id !== 'town') return;
      const sea = level.sea ?? -1.7;
      const flags = bunting(level, day);
      moving = [boats(sea, day), gulls(), flags];
      if (level.sails?.length) moving.push(sails(level.sails));
      if (day === 'regatta') moving.push(buoys(sea));
      if (day === 'carnival') moving.push(lanterns());
      root.add(coast(sea), flowers(), ...moving);
      for (const c of root.children) c.receiveShadow = true;
    },
    frame(t, wind) { for (const o of moving) o.userData.move(t, wind); },
  };
}
