// ---- character physics: every toy in a minigame is an active ragdoll in a cannon-es world ----
// Standing: the body follows the gameplay position (kinematic) and the arms and legs are real jointed bodies
//   pulled toward the animation pose by muscles, so they swing, lag and flop but can never come apart.
// Knocked down, thrown, held or falling: the body goes fully physical (gravity, tumbling, landing on its own
//   floor) while a soft spring keeps it near the gameplay position. When it recovers it blends back upright.
// The gameplay rules (positions, ring-outs) stay in minis.js; physics drives how the toys look and move.

const PH = { GRAV: 24, STEP: 1 / 90 };
const _pv = new THREE.Vector3(), _pq = new THREE.Quaternion(), _pm = new THREE.Matrix4(), _pm2 = new THREE.Matrix4(), _ps = new THREE.Vector3(1, 1, 1);
const _up3 = new THREE.Vector3(0, 1, 0), _dv = new THREE.Vector3(), _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3();
const cv3 = v => new CANNON.Vec3(v.x, v.y, v.z);

function physWorld(world) {
  if (world.phys) return world.phys;
  const w = new CANNON.World({ gravity: new CANNON.Vec3(0, -PH.GRAV, 0) });
  w.solver.iterations = 14; w.allowSleep = false;
  w.defaultContactMaterial.friction = 0.55; w.defaultContactMaterial.restitution = 0.08;
  world.phys = w; world.physToys = [];
  return w;
}

// build a ragdoll for a toy that is already in the scene and posed
function physToy(world, t, idx) {
  const W = physWorld(world), sc = t.root.scale.x;
  t.root.updateMatrixWorld(true);
  const gToy = 1 << (idx * 2), gFloor = 1 << (idx * 2 + 1);
  const torsoY = 0.72, torsoR = 0.36;
  const torso = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, linearDamping: 0.05, angularDamping: 0.25,
    collisionFilterGroup: gToy, collisionFilterMask: gFloor | PROP_GROUP });
  torso.addShape(new CANNON.Sphere(torsoR * sc));
  torso.addShape(new CANNON.Sphere(torsoR * 0.8 * sc), new CANNON.Vec3(0, 0.4 * sc, 0));
  // plus a box the size of the toy's real body, so a knocked-down toy lies on the floor instead of sinking into it
  if (t.bodyBox) { const b = t.bodyBox, c = b.getCenter(new THREE.Vector3()), h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5 * 0.92 * sc);
    torso.addShape(new CANNON.Box(new CANNON.Vec3(h.x, h.y, h.z)), new CANNON.Vec3(c.x * sc, (c.y - torsoY) * sc, c.z * sc)); }
  W.addBody(torso);
  const floor = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, collisionFilterGroup: gFloor, collisionFilterMask: gToy });
  floor.addShape(new CANNON.Box(new CANNON.Vec3(4, 0.5, 4)));
  W.addBody(floor);
  const rag = { t, sc, torso, floor, torsoY, segs: [], limp: false, blend: 0, wasLimp: false, floorY: 0, lastTarget: null, lastQ: null };
  // limbs: two segments each, ball-jointed to the body and to each other
  const wob = t.wob; wob.updateMatrix();
  for (const L of t.limbs) {
    const A = L.A.clone().applyMatrix4(wob.matrix);                    // root-local
    const mk1 = (len, r, mass) => { const b = new CANNON.Body({ mass, linearDamping: 0.35, angularDamping: 0.6, collisionFilterGroup: gToy, collisionFilterMask: gFloor | PROP_GROUP });
      b.addShape(new CANNON.Box(new CANNON.Vec3(r * sc, len * sc / 2, r * sc))); W.addBody(b); return b; };
    const b1 = mk1(L.l1, L.r, 0.25), b2 = mk1(L.l2, L.r * 1.15, 0.2);
    const place = (b, a, c) => {                                        // root-local a -> c
      const wa = t.root.localToWorld(a.clone()), wc = t.root.localToWorld(c.clone());
      b.position.set((wa.x + wc.x) / 2, (wa.y + wc.y) / 2, (wa.z + wc.z) / 2);
      _dv.subVectors(wc, wa).normalize(); _pq.setFromUnitVectors(_up3, _dv.negate());
      b.quaternion.set(_pq.x, _pq.y, _pq.z, _pq.w);
    };
    place(b1, A, L.p1); place(b2, L.p1, L.p2);
    // the shoulder/hip in the body's own frame (the body already turns with the toy, so don't turn it twice)
    const torsoLocalPivot = new CANNON.Vec3(L.A.x * sc, (L.A.y - torsoY) * sc, L.A.z * sc);
    const c1 = new CANNON.PointToPointConstraint(torso, torsoLocalPivot, b1, new CANNON.Vec3(0, L.l1 * sc / 2, 0));
    const c2 = new CANNON.PointToPointConstraint(b1, new CANNON.Vec3(0, -L.l1 * sc / 2, 0), b2, new CANNON.Vec3(0, L.l2 * sc / 2, 0));
    W.addConstraint(c1); W.addConstraint(c2);
    rag.segs.push({ L, b1, b2, c1, c2 });
  }
  t.rag = rag; world.physToys.push(rag);
  syncRagToToy(rag, true);
  return rag;
}

// a toy that changed size (GIANT, TINY, a twist): its physics skeleton was built for the old size, so take it apart;
// syncToy builds a new one at the new size on the next frame (so arms and legs always match the body)
function ragDrop(world, rag) {
  const W = world.phys; if (!W) return;
  for (const S of rag.segs) { W.removeConstraint(S.c1); W.removeConstraint(S.c2); W.removeBody(S.b1); W.removeBody(S.b2); }
  W.removeBody(rag.torso); W.removeBody(rag.floor);
  const i = world.physToys.indexOf(rag); if (i >= 0) world.physToys.splice(i, 1);
  if (rag.t.rag === rag) rag.t.rag = null;
}
// where the toy's animated body would be in the world (from toyTick's wob transform)
function wobWorld(t, out, q) {
  t.root.updateMatrixWorld(true); t.wob.updateMatrixWorld(true);
  out.set(0, t.rag.torsoY, 0); t.wob.localToWorld(out);
  t.wob.getWorldQuaternion(q);
  return out;
}
const _tgt = new THREE.Vector3(), _tq = new THREE.Quaternion();
// how far the lowest corner of the toy's body would be below its floor, with its middle at p turned by q
const _lc = new THREE.Vector3();
function belowFloor(rag, p, q) {
  const b = rag.t.bodyBox; if (!b || rag.floorY == null) return 0;
  let low = 1e9;
  for (let i = 0; i < 8; i++) { _lc.set(i & 1 ? b.max.x : b.min.x, (i & 2 ? b.max.y : b.min.y) - rag.torsoY, i & 4 ? b.max.z : b.min.z).multiplyScalar(rag.sc).applyQuaternion(q); low = Math.min(low, p.y + _lc.y); }
  return Math.max(0, rag.floorY - low);
}
function syncRagToToy(rag, snap) {
  const tb = rag.torso; wobWorld(rag.t, _tgt, _tq);
  tb.position.set(_tgt.x, _tgt.y, _tgt.z); tb.quaternion.set(_tq.x, _tq.y, _tq.z, _tq.w);
  if (snap) { tb.velocity.set(0, 0, 0); tb.angularVelocity.set(0, 0, 0); }
}

// called by syncToy each frame: what state the gameplay says the toy is in
function ragState(t, s) { if (t.rag) Object.assign(t.rag, s); }

// one physics frame for every ragdoll in this world
function physStep(world, dt) {
  const W = world.phys; if (!W || dt <= 0) return;
  for (const rag of (world.physToys || []).slice()) {
    const t = rag.t, tb = rag.torso, sc = rag.sc;
    { const s = t.root.scale.x, prev = rag.prevS ?? s; rag.prevS = s; if (Math.abs(s - sc) / sc > 0.04 && Math.abs(s - prev) < 0.003 && !rag.limp) { ragDrop(world, rag); continue; } }   // resized and settled: rebuild
    if (!t.root.visible) continue;
    // its own floor under it, at the ground height the gameplay reports (none when falling)
    if (rag.floorY == null) rag.floor.position.set(0, -500, 0);
    else rag.floor.position.set(tb.position.x, rag.floorY - 0.5, tb.position.z);
    wobWorld(t, _tgt, _tq);
    if (!rag.limp) {
      if (rag.wasLimp) { tb.type = CANNON.Body.KINEMATIC; tb.mass = 0; tb.updateMassProperties(); tb.angularVelocity.set(0, 0, 0); rag.wasLimp = false; rag.blend = 0.3; rag.fromP = tb.position.clone(); rag.fromQ = tb.quaternion.clone(); }
      if (rag.blend > 0) {                                                  // stand back up smoothly
        rag.blend = Math.max(0, rag.blend - dt); const k = 1 - rag.blend / 0.3, e = k * k * (3 - 2 * k);
        _pv.set(lerp(rag.fromP.x, _tgt.x, e), lerp(rag.fromP.y, _tgt.y, e), lerp(rag.fromP.z, _tgt.z, e));
        const fq = new THREE.Quaternion(rag.fromQ.x, rag.fromQ.y, rag.fromQ.z, rag.fromQ.w).slerp(_tq, e);
        tb.velocity.set((_pv.x - tb.position.x) / dt, (_pv.y - tb.position.y) / dt, (_pv.z - tb.position.z) / dt);
        tb.position.set(_pv.x, _pv.y, _pv.z); tb.quaternion.set(fq.x, fq.y, fq.z, fq.w);
        rag.pin = { x: _pv.x, y: _pv.y, z: _pv.z, q: [fq.x, fq.y, fq.z, fq.w] }; tb.angularVelocity.set(0, 0, 0);
      } else {
        tb.velocity.set((_tgt.x - tb.position.x) / dt, (_tgt.y - tb.position.y) / dt, (_tgt.z - tb.position.z) / dt);
        clampVel(tb.velocity, 14);       // a teleport (blink, shortcut, a push out of a wall) must not become a huge speed
        tb.position.set(_tgt.x, _tgt.y, _tgt.z); tb.quaternion.set(_tq.x, _tq.y, _tq.z, _tq.w);
        rag.pin = { x: _tgt.x, y: _tgt.y, z: _tgt.z, q: [_tq.x, _tq.y, _tq.z, _tq.w] }; tb.angularVelocity.set(0, 0, 0);   // after each physics step it is put back here (the velocity is only for pushing junk)
      }
    } else {
      rag.pin = null;
      if (!rag.wasLimp) {                                                   // go floppy: keep the motion it had, add a tumble
        const v = tb.velocity.clone(); clampVel(v, 9);
        tb.type = CANNON.Body.DYNAMIC; tb.mass = 4; tb.updateMassProperties();
        tb.velocity.copy(v); const k = rag.knock || [rand(-1, 1), rand(-1, 1)];
        tb.velocity.x += k[0] * 3; tb.velocity.z += k[1] * 3; tb.velocity.y += 2.5;
        tb.angularVelocity.set(k[1] * 7 + rand(-2, 2), rand(-3, 3), -k[0] * 7 + rand(-2, 2));
        rag.wasLimp = true; rag.knock = null;
      }
      // strayed far from where the toy really is (a big teleport or a physics blow-up): put it back
      const far = Math.hypot(_tgt.x - tb.position.x, _tgt.y - tb.position.y, _tgt.z - tb.position.z);
      if (far > 4.5 || !isFinite(far)) snapRag(rag, _tgt);
      // trapped under its own floor (after climbing back up from a ledge, a respawn, a lift): put it back on top
      else if (rag.floorY != null && tb.position.y < rag.floorY - 0.05) snapRag(rag, new THREE.Vector3(_tgt.x, Math.max(_tgt.y, rag.floorY + 0.4), _tgt.z));
      // a soft leash to the gameplay position: always sideways, and up/down too while carried or flying
      const kx = rag.held ? 220 : 60, ky = (rag.held || rag.air) ? 220 : 0, c = rag.held ? 22 : 9;
      const m = tb.mass;
      tb.force.x += (kx * (_tgt.x - tb.position.x) - c * tb.velocity.x * (kx > 100 ? 1 : 0.6)) * m;
      tb.force.z += (kx * (_tgt.z - tb.position.z) - c * tb.velocity.z * (kx > 100 ? 1 : 0.6)) * m;
      if (ky) tb.force.y += (ky * (_tgt.y - tb.position.y) - c * tb.velocity.y + PH.GRAV * 0.6) * m;
    }
    // muscles: pull each segment's far end toward the animated pose; weak when floppy
    const mus = rag.limp ? 14 : 60, damp = rag.limp ? 2.2 : 5;   // a bit looser when standing too: arms and legs swing and flop
    for (const S of rag.segs) {
      const L = S.L;
      for (const [b, len, target] of [[S.b1, L.l1, L.p1], [S.b2, L.l2, L.p2]]) {
        _e1.copy(target); t.root.localToWorld(_e1);                         // where the end should be
        const end = b.pointToWorldFrame(new CANNON.Vec3(0, -len * sc / 2, 0));
        const vel = b.getVelocityAtWorldPoint(end, new CANNON.Vec3());
        const f = new CANNON.Vec3((_e1.x - end.x) * mus - vel.x * damp, (_e1.y - end.y) * mus - vel.y * damp, (_e1.z - end.z) * mus - vel.z * damp);
        f.scale(b.mass, f); b.applyForce(f, end);
      }
    }
  }
  // keep each shoulder/hip joint exactly where it is on the drawn body, even while the body squashes and stretches
  for (const rag of world.physToys || []) {
    const t = rag.t, sc = rag.sc, ws = (rag.limp || rag.blend > 0) ? null : t.wob.scale;
    for (const S of rag.segs) { const A = S.L.A; S.c1.pivotA.set(A.x * (ws ? ws.x : 1) * sc, (A.y - rag.torsoY) * (ws ? ws.y : 1) * sc, A.z * (ws ? ws.z : 1) * sc); }
  }
  let left = Math.min(dt, SPEED > 1 ? 0.06 * SPEED : 1 / 20);     // (tests run the game faster: let the physics keep up)
  while (left > 1e-4) { const h = Math.min(PH.STEP, left); W.step(h); left -= h; for (const rag of world.physToys) { if (rag.pin) { rag.torso.position.set(rag.pin.x, rag.pin.y, rag.pin.z); rag.torso.quaternion.set(...rag.pin.q); } holdJoints(rag); } }
  for (const rag of world.physToys) physDraw(rag);
  propsStep(world, dt);
}

function clampVel(v, max) { const l = Math.hypot(v.x, v.y, v.z); if (l > max || !isFinite(l)) { const k = isFinite(l) ? max / l : 0; v.x *= k; v.y *= k; v.z *= k; } }
// move the whole ragdoll so its body sits at p, keeping its pose, and stop it moving
function snapRag(rag, p) {
  const tb = rag.torso, dx = p.x - tb.position.x, dy = p.y - tb.position.y, dz = p.z - tb.position.z;
  const ok = isFinite(dx + dy + dz);
  for (const b of [tb, ...rag.segs.flatMap(S => [S.b1, S.b2])]) {
    if (ok) { b.position.x += dx; b.position.y += dy; b.position.z += dz; } else b.position.set(p.x, p.y, p.z);
    b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0);
  }
}
// after each step: snap every joint shut (moves the child piece, keeps its angle), so nothing can come apart
const _cpA = new CANNON.Vec3(), _cpB = new CANNON.Vec3();
function holdJoints(rag) {
  for (const S of rag.segs) {
    for (const c of [S.c1, S.c2]) {
      c.bodyA.pointToWorldFrame(c.pivotA, _cpA); c.bodyB.pointToWorldFrame(c.pivotB, _cpB);
      const dx = _cpA.x - _cpB.x, dy = _cpA.y - _cpB.y, dz = _cpA.z - _cpB.z;
      if (dx * dx + dy * dy + dz * dz < 1e-6) continue;
      c.bodyB.position.x += dx; c.bodyB.position.y += dy; c.bodyB.position.z += dz;
      // carry the parent's motion so the child doesn't keep flying off
      const vA = c.bodyA.getVelocityAtWorldPoint(_cpA, new CANNON.Vec3());
      c.bodyB.velocity.x = lerp(c.bodyB.velocity.x, vA.x, 0.5); c.bodyB.velocity.y = lerp(c.bodyB.velocity.y, vA.y, 0.5); c.bodyB.velocity.z = lerp(c.bodyB.velocity.z, vA.z, 0.5);
    }
  }
}

// copy physics onto the meshes
const _sh = new THREE.Vector3(), _el = new THREE.Vector3(), _hd = new THREE.Vector3(), _sd = new THREE.Vector3(), _up0 = new THREE.Vector3(0, 1, 0);
// move a limb's physics pieces onto the animated pose (toyTick's elbow L.p1 and hand L.p2, both in root space)
const _w1 = new THREE.Vector3(), _w2 = new THREE.Vector3(), _w0 = new THREE.Vector3(), _wq = new THREE.Quaternion();
function reposeLimb(t, S, sc) {
  const L = S.L; _w0.copy(L.A).applyMatrix4(t.wob.matrix); t.root.localToWorld(_w0); _w1.copy(L.p1); t.root.localToWorld(_w1); _w2.copy(L.p2); t.root.localToWorld(_w2);
  for (const [b, a, c] of [[S.b1, _w0, _w1], [S.b2, _w1, _w2]]) {
    b.position.set((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2);
    _sd.subVectors(a, c).normalize(); _wq.setFromUnitVectors(_up0, _sd); b.quaternion.set(_wq.x, _wq.y, _wq.z, _wq.w);
    b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0);
  }
}
// put a limb segment between a and b (root space), stretched or squashed along its length to fit
// keep a reaching arm rubbery but in one piece: never more than k from its joint
function capSeg(a, b, k) { const d = a.distanceTo(b); if (d > k) b.sub(a).multiplyScalar(k / d).add(a); }
function stretchSeg(grp, a, b, len) {
  _sd.subVectors(b, a); const d = _sd.length() || 1e-4;
  grp.position.copy(a).add(b).multiplyScalar(0.5);
  grp.quaternion.setFromUnitVectors(_up0, _sd.multiplyScalar(-1 / d));
  grp.scale.set(1, clamp(d / len, 0.3, 8), 1);
}
const _rootInv = new THREE.Matrix4(), _rq = new THREE.Quaternion(), _bq = new THREE.Quaternion();
function physDraw(rag) {
  const t = rag.t, sc = rag.sc, tb = rag.torso;
  if (!t.root.visible) return;
  t.root.updateMatrixWorld(true);
  _rootInv.copy(t.root.matrixWorld).invert();
  t.root.getWorldQuaternion(_rq); _rq.invert();
  if (rag.limp || rag.blend > 0) {
    // body: world transform of the torso, back into the root's space, minus the torso's height
    _pm.compose(new THREE.Vector3(tb.position.x, tb.position.y, tb.position.z), _bq.set(tb.quaternion.x, tb.quaternion.y, tb.quaternion.z, tb.quaternion.w), _ps.set(sc, sc, sc));
    _pm.multiply(_pm2.makeTranslation(0, -rag.torsoY, 0));
    _pm.premultiply(_rootInv);
    _pm.decompose(t.wob.position, t.wob.quaternion, t.wob.scale);
  }
  // rubbery limbs: the physics swings the elbows/knees and hands/feet, and each drawn segment stretches to reach between them,
  // starting exactly at the shoulder or hip on the drawn body, so an arm or leg can stretch but never come apart
  t.wob.updateMatrix();
  for (const S of rag.segs) {
    const L = S.L;
    _sh.copy(L.A).applyMatrix4(t.wob.matrix);                                        // the shoulder/hip, on the body as drawn
    const el = S.b1.pointToWorldFrame(new CANNON.Vec3(0, -L.l1 * sc / 2, 0)); _el.set(el.x, el.y, el.z).applyMatrix4(_rootInv);
    const end = S.b2.pointToWorldFrame(new CANNON.Vec3(0, -L.l2 * sc / 2, 0)); _hd.set(end.x, end.y, end.z).applyMatrix4(_rootInv);
    if (L.tgt) { _el.copy(L.p1); _hd.copy(L.p2); L.wasTgt = true; capSeg(_sh, _el, L.l1 * (L.cap || 3.2)); capSeg(_el, _hd, L.l2 * (L.cap || 3.2)); }      // a hand on a target: drawn from the aimed pose, stretched to reach
    else if (L.wasTgt) { L.wasTgt = false; reposeLimb(t, S, sc); }        // back to physics from where the arm is
    // a standing toy whose limb got dragged too far (a flip, a spin, a size change): snap the limb back to its animated pose
    if (!L.tgt && !rag.limp && !(rag.blend > 0) && (_el.distanceTo(_sh) > L.l1 * 1.45 || _hd.distanceTo(_el) > L.l2 * 1.45)) { reposeLimb(t, S, sc); _el.copy(L.p1); _hd.copy(L.p2); }
    stretchSeg(L.s1.g, _sh, _el, L.l1); stretchSeg(L.s2.g, _el, _hd, L.l2);
    L.end.position.copy(_hd); L.stretch = Math.max(_el.distanceTo(_sh) / L.l1, _hd.distanceTo(_el) / L.l2);
    if (L.kind === 'leg') L.end.quaternion.identity(); else L.end.quaternion.copy(S.L.s2.g.quaternion);   // hands turn with the forearm
  }
  if (t.tuck) tuckLimbs(t);
}
