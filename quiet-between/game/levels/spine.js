// spine: a lifted level. Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { DOCKED, E, G, KEY, L, M, MH, MKT, PUFF_TEX, SAVE, SFX, SP, TEX, USES, XS, after, blockers, box, camera, canvasTex, countLine, floatPose, hemi, hint, humanoid, keyLight, level, mat, objective, player, rnd, saveGame, say, scene, spawnEnemy, spineTick, stand, standAdd, travel, travelPoint, wr } = ctx;
  // from prototype/src/levels/45-the-spine.js
  {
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
  // from prototype/src/levels/47-structure-and-the-vaults.js
  {
 MH.intro = () => { objective('Ride Spoke Seven up to the Spine'); say('Spoke Seven. Four minutes from the Floor to the axis, and the floor gets lighter the whole way.', 'They say you can tell a Spine worker by how they put a cup down. Very, very gently.'); }; MH.update = spineTick; 
  }
  // from prototype/src/levels/47-structure-and-the-vaults.js
  {
 travelPoint('go-floor', 0, 0, 2.6, 'ride Spoke Seven down to the Floor', () => travel('meridian', 'spoke', 'Down. My knees are going to have opinions about this.')); USES[USES.length - 1].can = () => G.zeroG && !G.travelling; 
  }
  // from prototype/src/levels/54-orbit-orbit-the-second-opinion-flown.js
  {
if (SP && DOCKED) {
  XS.ride = XS.rideDur - .01; player.x = 0; player.z = -44; player.fy = 7; player.yaw = Math.PI;
  const bro = humanoid({ suit: 0x5a4a32, trim: 0x221a12, visor: 0xffd38a, name: 'BROKER' }); bro.root.position.set(2.2, 7, -47); XS.broker = bro;
  const tr = humanoid({ suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, kind: 'cordon', scale: .95, name: 'TROOPER' }); tr.root.position.set(-2.4, 6.6, -49); XS.trooper = tr;
  USES.push({ id: 'broker', x: 2.2, z: -47, r: 2.6, label: () => `${KEY.use}: sell to the broker`, can: () => !XS.sold, use: () => { XS.sold = true; const hot = MKT.hot, h = Math.round((90 + 30 * (SAVE.runs || 0) * MKT.m[hot]) * (1 + .1 * stand('shift'))); standAdd('council', -1, 'sold off the books');
    say(L('BROKER', `Convict tug, Lindqvist chain. I can do ${MKT.label[hot]}, in person, no Concession cut. ${h} hours, and you never saw me.`), L('TENDER', 'Never seen a broker in my life.'));
    after(() => { SAVE.hours += h; saveGame(); SFX.count(); hint(`+${h} h · your hours: ${SAVE.hours} h`, 4); }, 2500); } });
  USES.push({ id: 'trooper', x: -2.4, z: -49, r: 2.6, label: () => `${KEY.use}: the trooper`, can: () => !XS.saluted, use: () => { XS.saluted = true;
    say(L('TROOPER', 'Commander—'), 'He starts the salute before he remembers. His hand stops halfway. He doesn\'t know what to do with it.', L('TROOPER', '...Prisoner. Stay inside the yellow line.'), 'I stay inside the yellow line. I used to paint them.'); } });
  USES.push({ id: 'undock', x: 0, z: -41, r: 2.4, label: () => `${KEY.use}: back aboard the tug`, can: () => true, use: () => travel('tug', 'dock', 'Clamps off. The Spine lets go of us like it\'s glad to.') });
  MH.intro = () => { objective('The Spine docks · sell to the broker · back aboard'); say('The Cordon\'s own docks. I came in here a hundred times with a Commander\'s flag. Today the flag says CONVICT, in yellow, for the cameras.'); };
  const base = MH.update; MH.update = dt => { base(dt); objective(XS.sold ? 'The Spine docks · back aboard the tug' : 'The Spine docks · sell to the broker · back aboard'); for (const [h, ph] of [[XS.broker, 0], [XS.trooper, 2]]) { h.pose(floatPose(G.t, ph), 4, dt); h.root.position.y += Math.sin(G.t * .6 + ph) * dt * .2; } };
}
  }
}
