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
function camStep(dt) {
  if (HB && HBS.finale) { camera.position.set(...HBS.finale.p); camera.lookAt(...HBS.finale.l); applyShake(dt); return; } // the end of the Exile, above the weather
  if (HB && !CO && HBS.skiff && ((HBS.dropT !== undefined && !HBS.landed) || HBS.liftT > .5)) {
    // the skiff coming down or going up: pull back and watch it
    const sk = HBS.skiff.position, tp = new THREE.Vector3(sk.x + 8, Math.max(3.5, sk.y * .5 + 3), sk.z - 9), lk = new THREE.Vector3(sk.x, sk.y + 1, sk.z);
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
  const base = (open ? 4.4 - .55 * CAMF.near : room.corr ? 3.4 : 3.8) * (portrait ? 1.08 : 1);
  const dist = lerp(base, 2.7, CAMF.cut), ty = lerp(1.45, 1.55, CAMF.cut) + (SP ? player.fy || 0 : 0), side = (portrait ? .16 : .38) * (1 - CAMF.cut * .5);
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const cp = Math.cos(camPitch), spch = Math.sin(camPitch);
  const ax = player.x + rx * side, az = player.z + rz * side;
  const want = _cw.set(ax - fx * dist * cp, ty + dist * spch, az - fz * dist * cp);
  // collide: walk from the pivot to want, stop before walls/ceiling. Pull in fast, ease back out slowly.
  let lastOk = 0; const steps = 16;
  for (let i = 1; i <= steps; i++) { const t = i / steps, x = lerp(ax, want.x, t), z = lerp(az, want.z, t), y = lerp(ty, want.y, t); if (!camOk(x, z, y)) break; lastOk = t; }
  CAMF.k = lastOk < CAMF.k ? damp(CAMF.k, lastOk, 22, dt) : damp(CAMF.k, lastOk, 3.2, dt);
  want.set(lerp(ax, want.x, CAMF.k), lerp(ty, want.y, CAMF.k), lerp(az, want.z, CAMF.k));
  if (MF || LM) want.y = Math.max(.45, want.y);
  camPos.lerp(want, 1 - Math.exp(-12 * dt));
  camLook.set(ax, ty + .05 - CAMF.cut * .1 + (MF && camPitch < 0 ? -camPitch * 6 : 0), az);
  camera.position.copy(camPos); camera.lookAt(camLook);
  // a blow lands: the camera kicks a few centimetres along it and a heavy one narrows the lens for a beat
  camera.position.add(PUNCH.v); PUNCH.v.multiplyScalar(Math.exp(-dt * 16));
  if (PUNCH.zoom > .01 || PUNCH.fov) { PUNCH.fov = PUNCH.fov || camera.fov; camera.fov = PUNCH.fov - PUNCH.zoom; camera.updateProjectionMatrix(); PUNCH.zoom *= Math.exp(-dt * 7); if (PUNCH.zoom <= .01) { camera.fov = PUNCH.fov; PUNCH.fov = 0; camera.updateProjectionMatrix(); } }
  applyShake(dt);
}
const CAMF = { cut: 0, k: 1, back: 0, wasCut: false, near: 0 }, _cw = new THREE.Vector3();
function applyShake(dt) { if (G.shake > 0) { camera.position.x += rnd(-1, 1) * G.shake * .12; camera.position.y += rnd(-1, 1) * G.shake * .12; G.shake = Math.max(0, G.shake - dt * 2.2); } }

