// The bosses' rig: a real skeleton for the big things she fights, so they move like Wren does instead of like a stack
// of shapes. Hips, spine, chest, neck, head, jaw; shoulders, elbows, wrists; hips, knees, ankles. Every joint chases a
// target on a spring (so a fast move overshoots and settles, a heavy one lags), and on top of whatever the boss is
// doing the rig adds the life: a walk with weight in it, breath, a head that watches her, things that hang and swing
// (cloaks, tails, chains, crowns of shards), a flinch when she lands a hit, a squash before a leap.
// Each frame: R.begin(); the boss sets what its state wants (R.set('shR', x, y, z) ...); R.update(dt, {...}).
(function (S) {
  'use strict';
  const B = S.brig = {};
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const TMP = V(), TMP2 = V(), Q = new THREE.Quaternion();

  // a joint: a group, its rest pose, the target the boss sets this frame, and a spring that carries it there
  function joint(name, parent, x, y, z) { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return { name, g, rest: V(), tgt: V(), vel: V(), owned: false, k: 90, c: 15 }; }
  // a limb segment, hanging down from its joint: tapered, with as many sides as the boss's style (4 or 5 for glass,
  // 8 or more for flesh, metal, stone)
  B.seg = function (len, r0, r1, col, o) { o = o || {}; const geo = new THREE.CylinderGeometry(r0, r1, len, o.sides || 6, 1); geo.translate(0, -len / 2, 0); const m = M(geo, col, o.mo); if (o.sx) m.scale.x = o.sx; if (o.sz) m.scale.z = o.sz; return m; };

  function Rig(root) { this.g = root; this.J = {}; this.list = []; this.dangles = []; this.glows = []; this.ph = 0; this.walkK = 0; this.breath = Math.random() * 6; this.flinchV = V(); this.squashK = 0; this.squashV = 0; this.tellK = 0; this.lookYaw = 0; this.lookPitch = 0; this.t = 0; }
  Rig.prototype.add = function (name, parentName, x, y, z) { const p = typeof parentName === 'string' ? this.J[parentName].g : parentName; const j = joint(name, p, x, y, z); this.J[name] = j; this.list.push(j); return j.g; };
  Rig.prototype.rest = function (name, x, y, z) { const j = this.J[name]; j.rest.set(x, y, z); j.tgt.copy(j.rest); j.g.rotation.set(x, y, z); return this; };
  Rig.prototype.stiff = function (name, k, c) { const j = this.J[name]; j.k = k; j.c = c; return this; };
  Rig.prototype.begin = function () { for (const j of this.list) { j.tgt.copy(j.rest); j.owned = false; } this.rootY = 0; this.rootZ = 0; this.rootX = 0; this.lean = 0; this.twist = 0; this.speedK = null; };
  // set a joint's target for this frame (an absolute pose; leave a value null to keep the rest one)
  Rig.prototype.set = function (name, x, y, z) { const j = this.J[name]; if (!j) return this; if (x != null) j.tgt.x = x; if (y != null) j.tgt.y = y; if (z != null) j.tgt.z = z; j.owned = true; return this; };
  Rig.prototype.addTo = function (name, x, y, z) { const j = this.J[name]; if (!j) return this; j.tgt.x += x || 0; j.tgt.y += y || 0; j.tgt.z += z || 0; return this; };
  // a blend of poses: {joint: [x, y, z]}, weight k
  Rig.prototype.pose = function (P, k) { if (k == null) k = 1; for (const n in P) { const j = this.J[n]; if (!j) continue; const [x, y, z] = P[n]; if (x != null) j.tgt.x += (x - j.tgt.x) * k; if (y != null) j.tgt.y += (y - j.tgt.y) * k; if (z != null) j.tgt.z += (z - j.tgt.z) * k; if (k > 0.3) j.owned = true; } return this; };
  // a hit: the body is knocked the way the blow went (world direction), and it comes back
  Rig.prototype.flinch = function (nx, nz, k) { const yaw = this.g.rotation.y, lx = nx * Math.cos(yaw) - nz * Math.sin(yaw), lz = nx * Math.sin(yaw) + nz * Math.cos(yaw); this.flinchV.x += lz * 9 * (k || 1); this.flinchV.z += -lx * 9 * (k || 1); };
  Rig.prototype.squash = function (k) { this.squashV += k; };   // + squashes down, - stretches up
  Rig.prototype.tell = function (k) { this.tellK = k; };   // a telegraph: the glowing parts flare
  // something that hangs: a chain of links under a parent (a cloak strip, a tail, a chain, a shard), swinging with how
  // the parent moves, settling back to hang; axis 'x' swings front-back, 'z' side to side, both by default
  Rig.prototype.dangle = function (parent, links, o) { o = o || {}; const d = { links, parent, gain: o.gain || 0.06, k: o.k || 40, c: o.c || 5, max: o.max || 1.1, rest: links.map(l => l.rotation.clone()), vx: links.map(() => 0), vz: links.map(() => 0), ax: links.map(() => 0), az: links.map(() => 0), prev: null, sway: o.sway == null ? 0.05 : o.sway, ph: Math.random() * 6, lag: o.lag || 0.75, back: o.back || 0 }; this.dangles.push(d); return d; };
  Rig.prototype.glow = function (mesh, o) { o = o || {}; this.glows.push({ m: mesh, base: mesh.material.opacity != null ? mesh.material.opacity : 1, col: mesh.material.color ? mesh.material.color.clone() : null, hot: o.hot ? new THREE.Color(o.hot) : new THREE.Color('#ffffff'), pulse: o.pulse || 0, scale: o.scale || 0, s0: mesh.scale.clone() }); return mesh; };

  // ---- every frame, after the boss has said what it wants
  // o: { speed (m/s along the ground), stride, look (world point to watch, or null), lookMax, breath (0..1), gait: 'walk'|'quad' }
  Rig.prototype.update = function (dt, o) {
    o = o || {}; this.t += dt; const J = this.J, sp = o.speed || 0, stride = o.stride || 1.6;
    this.walkK = S.damp(this.walkK, sp > 0.15 ? Math.min(1, sp / (o.full || 2.5)) : 0, 6, dt);
    this.ph += dt * sp / stride * Math.PI; const ph = this.ph, wk = this.walkK;
    // the walk: legs swing, knees fold on the way through, the hips rise over each planted foot and roll side to side,
    // the shoulders turn against the hips, the arms (when nothing else wants them) swing against the legs
    if (o.gait !== 'quad' && J.thL) {
      for (const [sd, off] of [['L', 0], ['R', Math.PI]]) { const s = Math.sin(ph + off), c = Math.cos(ph + off);
        this.addTo('th' + sd, -s * 0.55 * wk, 0, 0); this.addTo('kn' + sd, Math.max(0, c) * 0.95 * wk + 0.06 * wk, 0, 0); this.addTo('an' + sd, (s * 0.25 - Math.max(0, c) * 0.35) * wk, 0, 0);
        if (J['sh' + sd] && !J['sh' + sd].owned) { this.addTo('sh' + sd, s * 0.45 * wk * (o.armSwing == null ? 1 : o.armSwing), 0, 0); if (J['el' + sd]) this.addTo('el' + sd, -0.25 * wk, 0, 0); } }
      this.rootY += -Math.abs(Math.cos(ph)) * 0.09 * wk * (o.heavy || 1) + 0.045 * wk; if (J.hips) this.addTo('hips', 0, Math.sin(ph) * 0.12 * wk, Math.cos(ph) * 0.05 * wk); if (J.chest) this.addTo('chest', 0.06 * wk, -Math.sin(ph) * 0.16 * wk, 0);
    }
    if (o.gait === 'quad' && J.fl1) {   // a trot: diagonal pairs together; the back rolls, the head steadies
      const legs = [['fl', 0], ['br', 0], ['fr', Math.PI], ['bl', Math.PI]];
      for (const [n, off] of legs) { const s = Math.sin(ph + off), c = Math.cos(ph + off), front = n[0] === 'f';
        this.addTo(n + '1', -s * 0.6 * wk, 0, 0); this.addTo(n + '2', (front ? -1 : 1) * Math.max(0, c) * 0.9 * wk, 0, 0); this.addTo(n + '3', (front ? 1 : -1) * Math.max(0, c) * 0.5 * wk, 0, 0); }
      this.rootY += -Math.abs(Math.sin(ph)) * 0.08 * wk + 0.04 * wk; if (J.chest) this.addTo('chest', Math.sin(ph * 2) * 0.04 * wk, 0, Math.sin(ph) * 0.05 * wk); if (J.neck) this.addTo('neck', -Math.sin(ph * 2) * 0.05 * wk, 0, 0);
      if (J.tail1) this.addTo('tail1', 0, Math.sin(ph) * 0.3 * wk, 0);
    }
    // breath: slow when still, quick and deep after something big
    this.breath += dt * (1.4 + (o.breath || 0) * 3.2); const br = Math.sin(this.breath), bk = 0.35 + (o.breath || 0) * 0.9;
    if (J.chest) this.addTo('chest', -br * 0.03 * bk, 0, 0); if (J.neck) this.addTo('neck', br * 0.02 * bk, 0, 0); if (J.shL && !J.shL.owned) { this.addTo('shL', 0, 0, br * 0.025 * bk); this.addTo('shR', 0, 0, -br * 0.025 * bk); }
    if (this.chestMesh) this.chestMesh.scale.set(this.chestS.x * (1 + br * 0.012 * bk), this.chestS.y * (1 + br * 0.018 * bk), this.chestS.z * (1 + br * 0.02 * bk));
    // the head watches her, as far as the neck allows (when the boss has not taken the head for something)
    if (o.look && J.head) { this.g.updateMatrixWorld(); const hw = J.head.g.getWorldPosition(TMP); const dx = o.look.x - hw.x, dy = (o.look.y || 0) - hw.y, dz = o.look.z - hw.z, yaw = Math.atan2(dx, dz) - this.g.rotation.y, mx = o.lookMax || 0.9;
      const ly = S.clamp(S.angDiff(0, yaw), -mx, mx), lp = S.clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.5, 0.6); this.lookYaw = S.damp(this.lookYaw, ly, 5, dt); this.lookPitch = S.damp(this.lookPitch, lp, 5, dt);
      if (!J.head.owned) { this.addTo('head', this.lookPitch * 0.6, this.lookYaw * 0.6, 0); if (J.neck && !J.neck.owned) this.addTo('neck', this.lookPitch * 0.4, this.lookYaw * 0.4, 0); } }
    // a flinch: a kick into the spine and head that springs back
    { const f = this.flinchV; f.multiplyScalar(Math.exp(-dt * 7)); if (J.spine) { J.spine.vel.x += f.x * dt * 30; J.spine.vel.z += f.z * dt * 30; } if (J.head) { J.head.vel.x += f.x * dt * 40; J.head.vel.z += f.z * dt * 30; } if (J.neck) { J.neck.vel.x += f.x * dt * 50; } }
    // feet stay on the ground: when the body drops (a crouch, a landing), any leg the boss has not posed folds to take it
    if (o.gait !== 'quad' && J.thL && this.rootY < -0.01) { const L = this.legLen || 1.8, drop = Math.min(-this.rootY, L * 0.6), be = 2 * Math.acos(S.clamp((L - drop) / L, -1, 1));
      for (const sd of ['L', 'R']) if (!J['th' + sd].owned) { this.addTo('th' + sd, -be / 2, 0, 0); this.addTo('kn' + sd, be, 0, 0); this.addTo('an' + sd, -be / 2, 0, 0); } }
    // the springs: each joint chases its target; a stiff joint snaps, a soft one swings past and settles
    for (const j of this.list) { const r = j.g.rotation; for (const ax of ['x', 'y', 'z']) { const a = j.k * (j.tgt[ax] - r[ax]) - j.c * j.vel[ax]; j.vel[ax] += a * dt; r[ax] += j.vel[ax] * dt; } }
    // squash and stretch, on the whole body, with a spring of its own
    { const a = 140 * (0 - this.squashK) - 13 * this.squashV; this.squashV += a * dt; this.squashK += this.squashV * dt; const k = S.clamp(this.squashK, -0.4, 0.4); if (this.body) this.body.scale.set(this.bodyS * (1 + k * 0.35), this.bodyS * (1 - k * 0.5), this.bodyS * (1 + k * 0.35)); }
    if (this.body) this.body.position.set(this.rootX, this.baseY + this.rootY, this.rootZ);
    // the telegraph: glowing parts flare toward white, and pulse
    this.tellNow = S.damp(this.tellNow || 0, this.tellK, 10, dt);
    for (const gl of this.glows) { const mat = gl.m.material, k = this.tellNow, pu = gl.pulse ? (Math.sin(this.t * 6) * 0.5 + 0.5) * gl.pulse : 0; if (gl.col && mat.color) mat.color.copy(gl.col).lerp(gl.hot, Math.min(1, k * 0.85)); if (mat.transparent) mat.opacity = Math.min(1, gl.base * (1 + k * 0.8 + pu)); if (gl.scale) gl.m.scale.copy(gl.s0).multiplyScalar(1 + k * gl.scale + pu * 0.15); }
    // what hangs: driven by how fast its anchor moves, in the anchor's own frame, and by a little breeze
    this.g.updateMatrixWorld(true);
    for (const d of this.dangles) { const wp = d.parent.getWorldPosition(TMP); if (!d.prev) d.prev = wp.clone(); const v = TMP2.copy(wp).sub(d.prev).divideScalar(Math.max(dt, 1e-3)); d.prev.copy(wp); d.v0 = d.v0 || v.clone(); const acc = v.clone().sub(d.v0).divideScalar(Math.max(dt, 1e-3)); d.v0.copy(v);
      d.parent.getWorldQuaternion(Q).invert(); v.applyQuaternion(Q); acc.applyQuaternion(Q); d.ph += dt * 1.7;
      d.links.forEach((l, i) => { const k = Math.pow(d.lag, i), tx = S.clamp(v.z * d.gain * 1.6 + acc.z * d.gain * 0.12 + d.back, -d.max, d.max) * (1 + i * 0.15), tz = S.clamp(-v.x * d.gain * 1.6 - acc.x * d.gain * 0.12, -d.max, d.max) * (1 + i * 0.15) + Math.sin(d.ph + i * 0.8) * d.sway;
        const ax = (tx * (2 - k) - d.ax[i]); d.vx[i] = d.vx[i] * Math.exp(-d.c * dt) + ax * d.k * dt; d.ax[i] += d.vx[i] * dt;
        const az = (tz - d.az[i]); d.vz[i] = d.vz[i] * Math.exp(-d.c * dt) + az * d.k * dt; d.az[i] += d.vz[i] * dt;
        l.rotation.x = d.rest[i].x + d.ax[i]; l.rotation.z = d.rest[i].z + d.az[i]; }); }
  };

  // ---- a humanoid. o: { h (hip height), thigh, shin, foot, spine, chest, neck, head, shoulder (half width), upper,
  // fore, hand, hipW, r (limb radius), col, mo (mesh options), sides, part(name, len, r0, r1) to make a segment yourself }
  B.humanoid = function (o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const R = new Rig(root); R.body = body; R.bodyS = 1; R.baseY = 0; const P = {};
    const seg = (name, len, r0, r1, parent, ex) => { const m = o.part ? o.part(name, len, r0, r1) : B.seg(len, r0, r1, o.col, Object.assign({ mo: o.mo, sides: o.sides }, ex)); if (m) parent.add(m); P[name] = m; return m; };
    R.add('hips', body, 0, o.h, 0); R.add('spine', 'hips', 0, 0.02, 0); R.add('chest', 'spine', 0, o.spine, 0); R.add('neck', 'chest', 0, o.chest, o.neckZ || 0); R.add('head', 'neck', 0, o.neck, 0);
    for (const [sd, s] of [['L', -1], ['R', 1]]) {
      R.add('th' + sd, 'hips', s * o.hipW, -0.05, 0); R.add('kn' + sd, 'th' + sd, 0, -o.thigh, 0); R.add('an' + sd, 'kn' + sd, 0, -o.shin, 0);
      seg('thigh' + sd, o.thigh, o.r * 1.35, o.r * 1.05, R.J['th' + sd].g); seg('shin' + sd, o.shin, o.r * 1.05, o.r * 0.7, R.J['kn' + sd].g);
      if (!o.noFeet) { const f = M(new THREE.BoxGeometry(o.r * 1.6, o.r * 0.8, o.foot), o.colD || o.col, o.mo); f.position.set(0, -o.r * 0.4, o.foot * 0.3); R.J['an' + sd].g.add(f); P['foot' + sd] = f; }
      R.add('sh' + sd, 'chest', s * o.shoulder, o.chest * 0.82, 0); R.add('el' + sd, 'sh' + sd, 0, -o.upper, 0); R.add('wr' + sd, 'el' + sd, 0, -o.fore, 0);
      seg('upper' + sd, o.upper, o.r * 1.05, o.r * 0.85, R.J['sh' + sd].g); seg('fore' + sd, o.fore, o.r * 0.85, o.r * 0.65, R.J['el' + sd].g);
      R.rest('sh' + sd, 0, 0, s * 0.12); R.rest('el' + sd, -0.15, 0, 0); R.rest('kn' + sd, 0.05, 0, 0);
    }
    R.stiff('hips', 70, 13).stiff('chest', 60, 11).stiff('head', 55, 9).stiff('neck', 55, 10); R.legLen = o.thigh + o.shin;
    R.P = P; return R;
  };
  // ---- a four-footed thing. o: { h (shoulder height), len (shoulder to hip), neck, head, leg [upper, lower, paw], r, col, mo, sides, part }
  B.quad = function (o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const R = new Rig(root); R.body = body; R.bodyS = 1; R.baseY = 0; const P = {};
    const seg = (name, len, r0, r1, parent) => { const m = o.part ? o.part(name, len, r0, r1) : B.seg(len, r0, r1, o.col, { mo: o.mo, sides: o.sides }); if (m) parent.add(m); P[name] = m; return m; };
    R.add('hips', body, 0, o.h * 0.96, -o.len / 2); R.add('chest', body, 0, o.h, o.len / 2); R.add('neck', 'chest', 0, 0.1, 0.15); R.add('head', 'neck', 0, o.neck * 0.7, o.neck * 0.7); R.add('jaw', 'head', 0, -0.08, 0.05);
    const [u, l, pw] = o.leg;
    for (const [n, x, par] of [['fl', -1, 'chest'], ['fr', 1, 'chest'], ['bl', -1, 'hips'], ['br', 1, 'hips']]) {
      R.add(n + '1', par, x * o.w, -0.05, 0); R.add(n + '2', n + '1', 0, -u, 0); R.add(n + '3', n + '2', 0, -l, 0);
      seg(n + 'U', u, o.r * 1.3, o.r * 0.95, R.J[n + '1'].g); seg(n + 'L', l, o.r * 0.9, o.r * 0.6, R.J[n + '2'].g);
      const paw = M(new THREE.BoxGeometry(o.r * 1.5, o.r * 0.7, pw), o.colD || o.col, o.mo); paw.position.set(0, -o.r * 0.3, pw * 0.25); R.J[n + '3'].g.add(paw); P[n + 'P'] = paw;
      const back = n[0] === 'b'; R.rest(n + '1', back ? 0.35 : -0.15, 0, 0); R.rest(n + '2', back ? -0.7 : 0.25, 0, 0); R.rest(n + '3', back ? 0.35 : -0.1, 0, 0);
    }
    R.add('tail1', 'hips', 0, 0.1, -0.2); R.rest('tail1', -0.6, 0, 0);
    R.stiff('chest', 60, 11).stiff('hips', 60, 11).stiff('head', 55, 9).stiff('jaw', 120, 14);
    R.P = P; return R;
  };
  // a chain of links hanging under a parent (made by mk(i) each a mesh hanging down -y), each link the child of the last
  B.chain = function (parent, n, len, mk, x, y, z) { const links = []; let p = parent; for (let i = 0; i < n; i++) { const g = new THREE.Group(); if (i === 0) g.position.set(x || 0, y || 0, z || 0); else g.position.y = -len; p.add(g); const m = mk(i); if (m) g.add(m); links.push(g); p = g; } return links; };
  // the curve of a strike: ease in slow (the weight shifting), snap through, settle with a little past
  B.ease = { anticip: k => k < 0 ? 0 : k > 1 ? 1 : 1 - Math.pow(1 - k, 2.2), snap: k => k < 0 ? 0 : k > 1 ? 1 : 1 - Math.pow(1 - k, 5), over: k => { k = S.clamp(k, 0, 1); return 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); } };
})(window.SH);
