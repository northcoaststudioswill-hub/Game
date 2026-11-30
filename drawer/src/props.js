// ---- physics props: loose junk in the arenas (dice, marbles, buttons, crumbs, caps) ----
// Real cannon-es bodies. Toys' bodies shove them around, the fan's wind and the quake's tilt push them,
// they fall off open edges, and a prop flying fast enough knocks over whoever it hits.
const PROP_GROUP = 256, ARENA_GROUP = 512, TOY_BODIES = 0x55;   // toys use bits 0,2,4,6 for their bodies (1,3,5,7 are their own floors)
const PROP_KINDS = {
  dice: { mass: 0.6, make: r => { const m = mk(roundedBox(r * 2, r * 2, r * 2, r * 0.3), mat('#f4f1e8', { r: 0.3, cc: 1 }), 0, 0, 0, null); for (let k = 0; k < 6; k++) { const d = mk(GEO.sphereLo, mat('#c8323a'), 0, 0, 0, m, false); d.scale.setScalar(r * 0.22); const ax = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]][k]; d.position.set(ax[0] * r * 1.01, ax[1] * r * 1.01, ax[2] * r * 1.01); } return m; }, shape: r => new CANNON.Box(new CANNON.Vec3(r, r, r)) },
  marble: { mass: 0.4, make: r => mk(new THREE.SphereGeometry(r, 20, 14), mat(pick(['#3d7be0', '#e8473f', '#3fb35a', '#f2c230', '#9b7bff']), { r: 0.05, cc: 1, op: 0.85 }), 0, 0, 0, null), shape: r => new CANNON.Sphere(r) },
  button: { mass: 0.3, make: r => { const m = mk(new THREE.CylinderGeometry(r, r, r * 0.4, 20), mat(pick(['#e56b6f', '#4ea8de', '#f4d35e', '#6fd157']), { cc: 0.8 }), 0, 0, 0, null); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mk(new THREE.CylinderGeometry(r * 0.1, r * 0.1, r * 0.45, 8), mat('#2a1d14'), x * r * 0.25, 0, z * r * 0.25, m, false); return m; }, shape: r => new CANNON.Cylinder(r, r, r * 0.4, 12) },
  cap: { mass: 0.3, make: r => mk(capGeo(r, r * 0.5), [mat(pick(['#3d7be0', '#e8473f', '#3fb35a']), { m: 0.6, r: 0.3, cc: 1 }), mat('#ffffff'), mat('#999')], 0, 0, 0, null), shape: r => new CANNON.Cylinder(r, r, r * 0.5, 12) },
  crumb: { mass: 0.15, make: r => mk(new THREE.IcosahedronGeometry(r, 0), mat('#d9a45a', { r: 1, cc: 0, flat: true }), 0, 0, 0, null), shape: r => new CANNON.Sphere(r * 0.9) },
  cube: { mass: 0.3, make: r => mk(roundedBox(r * 2, r * 2, r * 2, r * 0.15), mat('#fbfaf5', { r: 0.9, cc: 0 }), 0, 0, 0, null), shape: r => new CANNON.Box(new CANNON.Vec3(r, r, r)) },
};
// o: { kinds: ['dice', ...], n, y (floor height), inside(x, y) (sim coords: is there floor here?), spawn() -> [x, y], size }
function addPhysProps(g, o) {
  if (!window.CANNON) return;
  const w = g.world, W = physWorld(w);
  w.props = w.props || []; g.propFloor = o;
  if (!w.arenaFloor) {
    w.arenaFloor = new CANNON.Body({ mass: 0, collisionFilterGroup: ARENA_GROUP, collisionFilterMask: PROP_GROUP });
    w.arenaFloor.addShape(new CANNON.Box(new CANNON.Vec3(80, 0.5, 80))); w.arenaFloor.position.set(0, (o.y || 0) - 0.5, 0); W.addBody(w.arenaFloor);
    for (const ob of g.obstacles || []) {          // cover pieces are solid for props too
      const b = new CANNON.Body({ mass: 0, collisionFilterGroup: ARENA_GROUP, collisionFilterMask: PROP_GROUP });
      b.addShape(new CANNON.Cylinder(ob.r * S3, ob.r * S3, 2, 12)); b.position.set((ob.x - g.CX) * S3, (o.y || 0) + 1, (ob.y - g.CY) * S3); W.addBody(b);
    }
  }
  for (let i = 0; i < o.n; i++) {
    const kind = pick(o.kinds), K = PROP_KINDS[kind], r = (o.size || 0.22) * rand(0.8, 1.25);
    const [x, y] = o.spawn();
    const body = new CANNON.Body({ mass: K.mass, linearDamping: 0.25, angularDamping: 0.3, collisionFilterGroup: PROP_GROUP, collisionFilterMask: TOY_BODIES | PROP_GROUP | ARENA_GROUP });
    body.addShape(K.shape(r)); body.position.set((x - g.CX) * S3, (o.y || 0) + r + rand(0.2, 1.5), (y - g.CY) * S3);
    body.quaternion.setFromEuler(rand(0, 3), rand(0, 3), rand(0, 3));
    W.addBody(body);
    const mesh = K.make(r); mesh.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); w.scene.add(mesh);
    w.props.push({ body, mesh, r, kind, onFloor: true });
  }
}
// once per physics frame: pushes from the arena, falling off open edges, and draw
function propsStep(w, dt) {
  if (!w.props || !w.props.length) return;
  const g = w.followG || window.__g, F = g && g.propFloor;
  for (const p of w.props) {
    const b = p.body;
    if (F && F.inside) {
      const sx = b.position.x / S3 + g.CX, sy = b.position.z / S3 + g.CY, on = F.inside(sx, sy);
      if (on !== p.onFloor) { p.onFloor = on; b.collisionFilterMask = TOY_BODIES | PROP_GROUP | (on ? ARENA_GROUP : 0); }
      if (g.propForce && on) { const f = g.propForce(sx, sy); if (f) { b.force.x += f[0] * S3 * b.mass; b.force.z += f[1] * S3 * b.mass; } }
    }
    if (b.position.y < -12) { b.velocity.set(0, 0, 0); b.type = CANNON.Body.STATIC; p.gone = true; }
  }
  for (const p of w.props) {
    if (p.gone) { p.mesh.visible = false; continue; }
    p.mesh.position.set(p.body.position.x, p.body.position.y, p.body.position.z);
    p.mesh.quaternion.set(p.body.quaternion.x, p.body.quaternion.y, p.body.quaternion.z, p.body.quaternion.w);
  }
}
// a prop flying fast into a toy knocks it over (Party Animals-style junk that hurts)
function propBonks(g) {
  const w = g.world; if (!w.props) return;
  for (const p of w.props) {
    if (p.gone) continue;
    const v = p.body.velocity, sp = Math.hypot(v.x, v.z); if (sp < 7) continue;
    const sx = p.body.position.x / S3 + g.CX, sy = p.body.position.z / S3 + g.CY;
    for (const u of g.us) {
      if (!u.alive || u.falling || u.out >= 0 || u.heldBy || u.z > 40 || (u.bonkT || 0) > g.t) continue;
      if (Math.hypot(u.x - sx, u.y - sy) < u.r + p.r / S3) {
        shove(u, v.x / sp * 260, v.z / sp * 260); u.stun = Math.max(u.stun, 0.5); u.knock = [v.x / sp, v.z / sp]; u.hit = [v.x / sp, v.z / sp, 1.4]; u.bonkT = g.t + 1;
        popText(g, u, 'BONK!', '#ffcf3a'); sfx('bump'); v.x *= -0.3; v.z *= -0.3;
      }
    }
  }
}
// a quick spawn helper for a rectangle or a circle arena (sim coords)
const rectProps = (CX, CY, HX, HY) => ({ inside: (x, y) => Math.abs(x - CX) < HX && Math.abs(y - CY) < HY, spawn: () => [CX + rand(-HX + 40, HX - 40), CY + rand(-HY + 40, HY - 40)] });
const circProps = (CX, CY, R) => ({ inside: (x, y) => Math.hypot(x - CX, y - CY) < (typeof R === 'function' ? R() : R), spawn: () => { const a = rand(0, 7), d = Math.sqrt(Math.random()) * ((typeof R === 'function' ? R() : R) - 50); return [CX + Math.cos(a) * d, CY + Math.sin(a) * d]; } });
