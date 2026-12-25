// ---------------------------------------------------------------- camera
const camPos = new THREE.Vector3(0, 2.2, 3), camLook = new THREE.Vector3();
// the camera may hang over open ground, but never passes through the walls of a closed room
const CLOSED = Object.values(ROOMS).filter(r => !r.open || r.wallH);
function camOk(x, z, y) {
  if (inWalk(x, z, .4)) return y < ceilingAt(x, z) - .25;
  return !CLOSED.some(r => x > r.x0 - .6 && x < r.x1 + .6 && z > r.z0 - .6 && z < r.z1 + .6) && Object.values(ROOMS).some(r => r.open && !r.wallH);
}
function updateCamera(dt) { camStep(dt); camClear(); }
// Nobody's back fills the lens: when the camera is pushed into a corner and ends up inside someone, that figure's body is not drawn
// (its ground ring and warning ring stay). Only the body group is touched: root.visible is game state and other code reads it.
function camClear() {
  const c = camera.position, off = G.photo || G.phase !== 'play';
  for (const f of FACES) { const h = f.h; if (!h || h === player.h || !h.root || !h.root.children[0]) continue;
    const r = h.root.position, sc = h.root.scale.y, d = Math.hypot(r.x - c.x, r.z - c.z), inY = c.y > r.y - .2 && c.y < r.y + 2.05 * sc;
    if (h.camHid) { if (off || d > 1.02 * sc || !inY) { h.camHid = false; h.root.children[0].visible = true; } }
    else if (!off && inY && d < .86 * sc && h.root.visible) { h.camHid = true; h.root.children[0].visible = false; } }
}
// every site scatters its own wreckage, so the pad camera looks before it settles: the first of these places with nothing solid close in front of the lens
function padClear(tp, lk) {
  const r = new THREE.Raycaster(), c = new THREE.PerspectiveCamera(camera.fov, camera.aspect, .1, 50), o = new THREE.Vector3(), v = new THREE.Vector2(), L = []; r.far = 7.5; r.camera = c; r.layers.enableAll();
  scene.traverseVisible(m => { if (m.isMesh && !m.isSkinnedMesh && !m.material.transparent && !(HBS.skiff && (m === HBS.skiff || m.parent === HBS.skiff))) L.push(m); });
  let best = null, most = 1e9; for (const q of [[0, 0, 0], [-1.6, .2, .4], [0, 1.5, .6], [1.8, .3, 0], [-1.6, 1.8, 1.4], [-3, 1, -1], [0, 3, 1.5]]) { c.position.copy(tp).add(o.fromArray(q)); c.lookAt(lk); c.updateMatrixWorld(); let n = 0; for (const p of [[-.8, .1], [-.4, .3], [0, 0], [.4, .3], [.8, .1], [.6, -.25], [.1, .6]]) { r.setFromCamera(v.set(...p), c); if (r.intersectObjects(L, false).length) n++; } if (n < most) { most = n; best = q; } if (!n) break; }
  return new THREE.Vector3(...best); }
function camStep(dt) {
  if (HB && HBS.finale) { camera.position.set(...HBS.finale.p); camera.lookAt(...HBS.finale.l); applyShake(dt); return; } // the end of the Exile, above the weather
  if (HB && !CO && HBS.skiff && ((HBS.dropT !== undefined && !HBS.landed) || HBS.liftT > .5)) {
    // the skiff coming down or going up, from low on the seaward side of the pad, so what's behind it is the place she's come to
    const sk = HBS.skiff.position, tall = innerWidth < innerHeight, up = HBS.liftT > .5, e = HBS.dropT === undefined || up ? 0 : 1 - Math.min(1, HBS.dropT / HBS.dropD), tp = tall ? new THREE.Vector3(-6.6, 1.7, 14.6) : new THREE.Vector3(-2 - e * 1.6, 1.55 + e * .9, 11.9 + e * .8), lk = new THREE.Vector3(lerp(tall ? -7.4 : -5.6, sk.x, up ? .5 : .3), 2.5 + sk.y * (up ? .8 : .36), -6);
    if (!HBS.padCam || up && !HBS.padCam.up) { HBS.padCam = padClear(tp, new THREE.Vector3(lk.x, 3, -6)); HBS.padCam.up = up; } tp.add(HBS.padCam);
    if (e > .97) { camPos.copy(tp); camLook.copy(lk); }
    camPos.lerp(tp, 1 - Math.exp(-4 * dt)); camLook.lerp(lk, 1 - Math.exp(-6 * dt)); camera.position.copy(camPos); camera.lookAt(camLook); applyShake(dt); return;
  }
  if (G.photo) { camera.position.set(...G.photo.p); camera.lookAt(...G.photo.l); return; }
  if (G.ride) { camera.position.set(...G.ride.p); camera.lookAt(...G.ride.l); return; } // riding something: the tram // a fixed camera for close-ups and tests
  if (ZG.on) { ZG.camera(dt); return; } // the Spine (37c)
  if (G.cut && G.flyby) {
    // bridge: over Tender's shoulder, out the big window
    const tp = new THREE.Vector3(.7, 2, -64.6), lk = new THREE.Vector3(-.4, 1.9, -78);
    camPos.lerp(tp, 1 - Math.exp(-2 * dt)); camLook.lerp(lk, 1 - Math.exp(-2 * dt));
    camera.position.copy(camPos); camera.lookAt(camLook); applyShake(dt); return;
  }
  // framing: a little further out in the open, closer in a hold; Tender sits just left of centre, over her shoulder.
  // In a story moment the camera comes round to a low three-quarter angle on her, then eases back behind.
  const cut = G.cut && !G.flyby && G.phase === 'play', portrait = innerWidth < innerHeight;
  CAMF.cut = damp(CAMF.cut, cut ? 1 : 0, cut ? 1.6 : 2.4, dt);
  if (cut) { CAMF.wasCut = true; camYaw += angDiff(camYaw, player.yaw + Math.PI - 2.4) * Math.min(1, dt * 1.2); camPitch = damp(camPitch, .14, 1.5, dt); }
  else if (CAMF.wasCut && CAMF.cut < .5) { CAMF.wasCut = false; CAMF.back = 1.2; }
  if (CAMF.back > 0) { CAMF.back -= dt; camYaw += angDiff(camYaw, player.yaw + Math.PI) * Math.min(1, dt * 2.5); }
  const room = ROOMS[roomKey(player.x, player.z)], open = !room || room.open;
  /* on a phone, in the open, someone within arm's reach: ease in toward hold distance so a fistfight isn't tiny on a small screen */
  const close = COARSE && open && !cut && enemies.some(e => e.alive && Math.hypot(e.x - player.x, e.z - player.z) < 3.5);
  CAMF.near = damp(CAMF.near, close ? 1 : 0, close ? 1.4 : .9, dt);
  const F = CROOM.w * (1 - CAMF.cut), foe = CROOM.foe, base = lerp(open ? 4.4 - .55 * CAMF.near : room.corr ? 3.4 : 3.8, CAMR.fightDist, F) * (portrait ? 1.08 : 1);
  const aim = LAMP.k * (1 - CAMF.cut), dist = lerp(lerp(base, 2.7, CAMF.cut), portrait ? 2.25 : 1.95, aim), ty = lerp(lerp(1.45, 1.55, CAMF.cut), 1.66, aim) + (SP ? player.fy || 0 : 0), vy = viewYaw(); let side = lerp((portrait ? .16 : .38) * (1 - CAMF.cut * .5) * (1 - F), portrait ? -.36 : -.58, aim); /* the laser's up: in over her left shoulder, because that's the arm it's on. From the other one her helmet hid it (16g, 16j) */
  const rx = Math.cos(vy), rz = -Math.sin(vy); while (Math.abs(side) > .05 && !camFree(player.x + rx * side, ty, player.z + rz * side, .14)) side -= Math.sign(side) * .08; // over her shoulder, unless her shoulder is against a wall
  /* in a fight it looks at the space between the two of them */
  let ax = player.x + rx * side, az = player.z + rz * side; if (foe && F > .01) { const dx = foe.x - player.x, dz = foe.z - player.z, d = Math.hypot(dx, dz) || 1, q = Math.min(CAMR.mid * d, 1.1) * F; if (camFree(ax + dx / d * q, ty, az + dz / d * q, .14)) { ax += dx / d * q; az += dz / d * q; } }
  const near = camArm(ax, ty - .12 * F, az, dist, dt); if ((MF || LM) && camera.position.y < .45) camera.position.y = .45;
  camLook.set(CROOM.px, CROOM.py + .05 - CAMF.cut * .1 + (MF && camPitch < 0 ? -camPitch * 6 : 0) + near * .06, CROOM.pz); if (camera.position.distanceTo(camLook) < .9) camLook.addScaledVector(_cw.set(-Math.sin(vy), -.12, -Math.cos(vy)), 1.4); // too close to look at her: look past her
  camera.lookAt(camLook);
  // a blow lands: the camera kicks a few centimetres along it and a heavy one narrows the lens for a beat
  camera.position.add(PUNCH.v); PUNCH.v.multiplyScalar(Math.exp(-dt * 16)); camLens(near, dt); camInTheWay();
  applyShake(dt);
}
const CAMF = { cut: 0, k: 1, back: 0, wasCut: false, near: 0 }, _cw = new THREE.Vector3();
function applyShake(dt) { if (G.shake > 0) { camera.position.x += rnd(-1, 1) * G.shake * .12; camera.position.y += rnd(-1, 1) * G.shake * .12; G.shake = Math.max(0, G.shake - dt * 2.2); } }

