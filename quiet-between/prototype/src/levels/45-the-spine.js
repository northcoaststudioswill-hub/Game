// ---------------------------------------------------------------- THE SPINE
if (SP) {
  camera.far = 26000; camera.near = .25; camera.updateProjectionMatrix();
  scene.background.set(0x0a0c10); scene.fog = new THREE.Fog(0x9aa8b0, 300, 14000);
  hemi.color.set(0xd8e4f0); hemi.groundColor.set(0x30343a); hemi.intensity = 1.25; keyLight.intensity = .7;
  player.x = 0; player.z = 0; player.yaw = Math.PI; player.fy = 0; player.fvy = 0; G.checkpoint = { x: 0, z: 0 };
  G.gravity = 8.8; XS.ride = 0; XS.rideDur = 24;
  // the lift car's window: the spoke shaft sliding past, faster, then slowing as the car arrives
  const shaftTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#2a2e33'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { g.fillStyle = '#16181b'; g.fillRect(0, y, w, 10); g.fillStyle = '#ffc070'; g.fillRect(w * .45, y + 30, 6, 3); } }, true);
  shaftTex.repeat.set(1, 3); XS.shaft = shaftTex;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.6), new THREE.MeshBasicMaterial({ map: shaftTex })); sh.position.set(3.5, 2.1, 0); sh.rotation.y = -Math.PI / 2; level.add(sh);
  XS.carDoor = box(2.4, 2.6, .2, mat(null, 0x4b545c, .5, .7), 0, 1.3, -3.05, level); XS.carBlock = { x0: -1.3, x1: 1.3, z0: -3.3, z1: -2.8 }; blockers.push(XS.carBlock);
  // the hub: a drum of a room at the top of the spoke, its window on the lightline and the whole Floor wrapped round
  // the Cordon docks: cutters in their cradles, nose-in to the axis; cargo drifting on tethers
  const hull = mat(TEX.hull, 0xc8ccd0, .5, .6), cordonBlue = mat(null, 0x2a4a78, .45, .6);
  XS.cutters = [];
  for (const [x, z, yy] of [[-8, -52, 8], [8, -60, 12], [-6, -74, 15], [9, -82, 6]]) { const g = new THREE.Group(); g.position.set(x, yy, z); g.rotation.y = x < 0 ? .3 : -.3; level.add(g);
    box(2.6, 2.2, 9, hull, 0, 0, 0, g); box(4.6, .3, 3, cordonBlue, 0, 0, -1.5, g); box(1.6, 1.2, 2, mat(null, 0x15181b, .2, .9), 0, .9, 3.4, g);
    const eng = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(.6, .9, 2.2), blending: THREE.AdditiveBlending, depthWrite: false })); eng.scale.setScalar(2.2); eng.position.z = -4.8; g.add(eng);
    for (const s of [-1, 1]) { const cl = new THREE.Mesh(new THREE.TorusGeometry(2.2, .18, 6, 18, Math.PI), M.beam); cl.position.set(0, -1.6, s * 2.5); cl.rotation.set(0, Math.PI / 2, Math.PI); g.add(cl); }
    XS.cutters.push(g); }
  XS.cargo = []; for (let i = 0; i < 14; i++) { const s = wr(.7, 1.6), c = box(s, s, s, M.crate, wr(-14, 14), wr(3, 18), wr(-88, -44), level); c.rotation.set(wr(0, 3), wr(0, 3), 0); XS.cargo.push({ m: c, w: new THREE.Vector3(wr(-.2, .2), wr(-.2, .2), wr(-.2, .2)), y0: c.position.y, ph: wr(0, 6) }); }
  // the foundry: molten metal held in fields, drifting in spheres that never touch a wall
  XS.melt = []; const moltM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.3, .3) });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(7, .5, 10, 48), mat(null, 0x3a3e42, .4, .8)); ring.position.set(0, 9, -113); level.add(ring);
  const ring2 = ring.clone(); ring2.rotation.x = Math.PI / 2; level.add(ring2);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(wr(.25, .8), 16, 12), moltM); level.add(m); XS.melt.push({ m, r: wr(1.5, 5.5), a: wr(0, 6), b: wr(0, 6), sp: wr(.2, .6) }); }
  XS.forge = new THREE.PointLight(0xff7a30, 30, 30, 1.4); XS.forge.position.set(0, 9, -113); scene.add(XS.forge);
  // dockhands floating at their work
  XS.dv = new THREE.Vector3();
  // cutter thieves in the Cordon docks: Outworkers, in the air with her
  E({ id: 'docks', trigger: () => XS.seen.docks && G.zeroG, cp: { x: 0, z: -44 },
    spawn() { for (const [x, z] of [[-6, -60], [6, -66], [-3, -74], [8, -80]]) { const e = spawnEnemy('outworker', x, z, 0); e.y = Math.max(.5, (player.fy || 6) + rnd(-2, 3)); e.vy = 0; } },
    start() { G.musicForce = 'fight'; objective('The Cordon docks · stop the cutter thieves');
      say(L('OUTWORKER!', 'Cordon! Up here with us, are you?'), 'Outworkers, cutting one of our cutters out of its cradle.', 'Zero g. Everything I hit keeps going. So do I.');
      hint(`${KEY.sh} throws them into the bulkheads · ${KEY.dg} next to a wall pushes off it`, 8); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), 'Floating, they all go the same way. Slowly, and surprised.'); } });
  XS.floaters = []; for (const [x, y, z, k] of [[-3, 6, -50, 'cordon'], [4, 9, -66, 'cordon'], [-9, 12, -78, 'work'], [5, 5, -104, 'work'], [-5, 11, -118, 'work'], [7, 14, -20, 'cordon']]) {
    const h = humanoid(k === 'cordon' ? { suit: 0x2e4c78, trim: 0x18243a, visor: 0xbfe6ff, stripe: 0xd8e4f0, kind: 'cordon' } : { suit: 0x6a5a3a, trim: 0x2a2418, visor: 0xffd38a, kind: 'work' }); h.shadow.visible = false;
    XS.floaters.push({ h, x, y, z, ph: wr(0, 6) }); }
}
function spineTick(dt) {
  const p = player;
  // the ride: gravity bleeds away as the car climbs toward the axis
  if (XS.ride < XS.rideDur) { XS.ride += dt; const k = XS.ride / XS.rideDur; G.gravity = 8.8 * Math.pow(1 - k, 1.6); XS.shaft.offset.y -= dt * (k < .8 ? 3 + k * 6 : (1 - k) * 30);
    if (XS.ride >= XS.rideDur) { G.gravity = 0; G.zeroG = true; XS.carDoor.visible = false; XS.carBlock.on = false; blockers.splice(blockers.indexOf(XS.carBlock), 1); SFX.door && SFX.door();
      say('Zero g. My stomach arrives about a second after the rest of me.', 'Look up to rise, look down to sink. Hold sprint to thrust. Everything you push pushes back.');
      hint(COARSE ? 'Look up or down and move to float · SPRINT thrusts' : 'Look up or down and move to float · hold Shift to thrust', 7); objective('The hub window · the Cordon docks · the foundry'); } }
  // floating: move where you look, thrust on sprint, drift and slow on suit jets
  if (G.zeroG) { const spd = Math.hypot(p.vx, p.vz), want = spd * clamp(-(camPitch - .22) * 2.2, -1, 1) + (G.sprintHeld ? 2.6 : 0);
    p.fvy = damp(p.fvy, want, 2.2, dt); p.fy = clamp(p.fy + p.fvy * dt, .4, ceilingAt(p.x, p.z) - 2.2);
    p.h.root.position.y = p.fy; p.h.tilt.rotation.x = damp(p.h.tilt.rotation.x, clamp(spd * .12 - p.fvy * .1, -.5, .5), 4, dt); if (spd < .3) p.h.pose(floatPose(G.t, 0), 3, dt);
    playerLight.position.set(p.x, p.fy + 2.6, p.z); }
  // ---- zero-g fighting: push off a wall with a dodge, drift on the push; enemies swim to your height
  if (G.zeroG) {
    if (p.state === 'dodge' && !p.pushed) { p.pushed = true; let nx = 0, nz = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inWalk(p.x + dx * 1.4, p.z + dz * 1.4, .3)) { nx -= dx; nz -= dz; }
      const ceil = ceilingAt(p.x, p.z), nearCeil = p.fy > ceil - 3.4, nearFloor = p.fy < 1;
      if (nx || nz || nearCeil || nearFloor) { const L = Math.hypot(nx, nz) || 1; XS.dv.set(nx / L * 9, 0, nz / L * 9); p.fvy = nearFloor ? 6 : nearCeil ? -6 : p.fvy; SFX.clang(); puff(p.x, p.fy + 1, p.z, 0x9aa0a6, 2, .6, .6, 0);
        if (!XS.seen.push) { XS.seen.push = 1; say('Push off the wall. In here a wall is just a floor you haven\'t used yet.'); } } }
    if (p.state !== 'dodge') p.pushed = false;
    if (XS.dv.lengthSq() > .02) { const nx = p.x + XS.dv.x * dt, nz = p.z + XS.dv.z * dt; if (inWalk(nx, p.z, .4)) p.x = nx; else XS.dv.x *= -.3; if (inWalk(p.x, nz, .4)) p.z = nz; else XS.dv.z *= -.3; XS.dv.multiplyScalar(Math.pow(.4, dt)); }
    for (const e of enemies) { if (!e.alive) continue;
      if (!['stagger', 'float', 'down'].includes(e.state)) e.vy = damp(e.vy || 0, clamp((p.fy - (e.y || 0)) * 1.4, -3, 3), 3, dt);
      if ((e.y || 0) > .4 && (e.state === 'idle' || e.state === 'run')) e.h.pose(floatPose(G.t, e.phase || 0), 3, dt); }
  }
  // the world in the windows turns with the Spine: nothing to do, it's all co-rotating. The cargo drifts; the metal floats.
  for (const c of XS.cargo) { c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.position.y = c.y0 + Math.sin(G.t * .3 + c.ph) * .4; }
  for (const m of XS.melt) { m.a += dt * m.sp; m.b += dt * m.sp * .7; m.m.position.set(Math.cos(m.a) * m.r, 9 + Math.sin(m.b) * m.r * .6, -113 + Math.sin(m.a) * m.r * .5); m.m.scale.setScalar(1 + Math.sin(G.t * 3 + m.r) * .06); }
  XS.forge.intensity = 26 + Math.sin(G.t * 9) * 3;
  for (const f of XS.floaters) { f.h.root.position.set(f.x + Math.sin(G.t * .2 + f.ph) * .6, f.y + Math.sin(G.t * .3 + f.ph) * .5, f.z); f.h.root.rotation.set(Math.sin(G.t * .17 + f.ph) * .4, f.ph + G.t * .05, Math.cos(G.t * .13 + f.ph) * .3); f.h.pose(floatPose(G.t, f.ph), 3, dt); }
  if (G.zeroG) {
    if (!XS.seen.window && p.z < -6 && p.x < -6) { XS.seen.window = 1; say('From the axis the Floor is everywhere. Fields over my head, reservoirs under my feet, the lightline close enough to warm my face.', 'Six hundred thousand people, all of them standing on the outside of the same circle, all of them looking in at me.'); }
    if (!XS.seen.docks && p.z < -46) { XS.seen.docks = 1; say('The Cordon docks. Our cutters, nose-in to the axis like piglets on a sow.', 'I learned to fly here. I learned to stop here, which is the harder part.'); }
    if (!XS.seen.foundry && p.z < -98) { XS.seen.foundry = 1; say('The foundry. No floor for the melt to sit on, so they hold it in the air with fields and let it be round.', 'Every beam in the drum was a ball of light in here once.'); }
    if (!G.enc || G.enc.done) xsObjective([['window', 'The hub window'], ['docks', 'The Cordon docks'], ['foundry', 'The foundry']], 'The Spine is yours · float back to Spoke Seven when you like');
  }
}
