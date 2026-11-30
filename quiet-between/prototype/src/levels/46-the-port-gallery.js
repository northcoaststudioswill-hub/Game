// ---------------------------------------------------------------- THE PORT GALLERY
if (HU) {
  scene.background.set(0x000000); scene.fog = new THREE.Fog(0x05070a, 60, 4000);
  hemi.color.set(0xb8c4d8); hemi.groundColor.set(0x30343a); hemi.intensity = 1.1; keyLight.intensity = .35;
  player.x = 0; player.z = -2; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -2 };
  // outside: everything that doesn't turn with us, in one group that turns the other way every 116 seconds
  XS.spin = new THREE.Group(); scene.add(XS.spin);
  scene.remove(sky); XS.spin.add(sky); sky.visible = true; sky.material.color.setScalar(.7);
  const dot = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }, false);
  { const n = 2400, p = new Float32Array(n * 3), v = new THREE.Vector3(); for (let i = 0; i < n; i++) { v.randomDirection().multiplyScalar(1500); p.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); XS.spin.add(new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size: 2.4, sizeAttenuation: false, color: 0xdde6ff, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }))); }
  scene.remove(harbor); XS.spin.add(harbor); harbor.visible = true; harbor.position.set(0, -1250, -250); harbor.scale.setScalar(1.3); night.visible = false;
  XS.sunDir = new THREE.Vector3(.5, -.1, -.86).normalize();
  XS.sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(5, 4.6, 4), depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); XS.sun.scale.setScalar(160); XS.sun.position.copy(XS.sunDir).multiplyScalar(1400); XS.spin.add(XS.sun); ENV.hide.push(XS.sun);
  // the Litter: the drum's own debris, trailing it, some of it glinting; and among it, the Listening dish the Ox clipped
  XS.litter = new THREE.Group(); scene.add(XS.litter); XS.litter.position.set(0, 3003, 0);
  { const N = COARSE ? 160 : 320, im = new THREE.InstancedMesh(lumpGeo(1, .5, 2), mat(TEX.hull, 0x9a968c, .6, .7), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
    for (let i = 0; i < N; i++) { const a = wr(0, 6.28), r = 3000 + wr(40, 600), z = wr(-900, 300); m4.compose(v.set(Math.sin(a) * r, -Math.cos(a) * r, z), q.setFromEuler(e.set(wr(0, 6), wr(0, 6), wr(0, 6))), s.setScalar(wr(.6, 6))); im.setMatrixAt(i, m4); }
    XS.litter.add(im); }
  { const dish = new THREE.Mesh(new THREE.SphereGeometry(20, 16, 8, 0, Math.PI * 1.3, 0, .9), new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: .5, metalness: .6, side: THREE.DoubleSide })); dish.position.set(0, -3260, -140); dish.rotation.set(1.2, .4, .3); XS.litter.add(dish); XS.dish = dish; }
  // the hull outside the aft window: the drum's skin running away to the aft cap, and the Listening's booms past it
  const skin = new THREE.Mesh(new THREE.CylinderGeometry(3000, 3000, 900, 120, 1, true, -.18, .36), mat(TEX.hull, 0x8a8e92, .6, .6)); skin.material.side = THREE.DoubleSide; skin.rotation.x = Math.PI / 2; skin.position.set(0, 3003 - .4, -520); scene.add(skin);
  for (let i = 0; i < 40; i++) { const a = (i / 40 - .5) * .36, g = new THREE.Group(), x = Math.sin(a) * 3000, y = 3003 - Math.cos(a) * 3000;
    g.position.set(x, y - 2, -980); g.rotation.z = a; scene.add(g);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 60, 6), M.beam); boom.position.y = -30; g.add(boom);
    const d = new THREE.Mesh(new THREE.SphereGeometry(9, 14, 8, 0, Math.PI * 2, 0, .9), new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: .4, metalness: .6, side: THREE.DoubleSide })); d.position.y = -64; d.rotation.x = Math.PI; g.add(d);
    if (i === 23) { g.visible = false; } } // the gap where the Ox took one
  // the gallery floor: deck plate with round ports in it, glass you can stand on
  XS.ports = []; const R0 = ROOMS.gallery, portsAt = []; var BEAM_GEO = new THREE.CylinderGeometry(1.5, 1.5, 1, 20, 1, true).translate(0, -.5, 0);
  for (let z = -7; z > -56; z -= 9.5) for (const x of [-4, 4]) portsAt.push([x, z]);
  for (let x = R0.x0; x < R0.x1; x += 2) for (let z = R0.z1; z > R0.z0; z -= 2) { const cx = x + 1, cz = z - 1; if (portsAt.some(([px, pz]) => Math.abs(px - cx) < 1.9 && Math.abs(pz - cz) < 1.9)) continue; box(2, .2, 2, M.floor, cx, -.1, cz, level, 2); }
  const glass = new THREE.MeshStandardMaterial({ color: 0x223040, roughness: .05, metalness: .3, transparent: true, opacity: .18, envMap: ENV.rt.texture, depthWrite: false });
  for (const [x, z] of portsAt) { // the frame fills the square hole around the round glass
    const sq = new THREE.Shape(); sq.moveTo(-2, -2); sq.lineTo(2, -2); sq.lineTo(2, 2); sq.lineTo(-2, 2); const hole = new THREE.Path(); hole.absarc(0, 0, 1.65, 0, Math.PI * 2, true); sq.holes.push(hole);
    const fr = new THREE.Mesh(new THREE.ShapeGeometry(sq, 32), M.floor); fr.rotation.x = -Math.PI / 2; fr.position.set(x, 0, z); level.add(fr);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.68, .09, 8, 40), mat(null, 0xb8a070, .35, .9)); rim.rotation.x = Math.PI / 2; rim.position.set(x, .03, z); level.add(rim);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(1.66, 40), glass); gl.rotation.x = -Math.PI / 2; gl.position.set(x, -.02, z); level.add(gl);
    // the patch of sunlight each port throws on the ceiling as the sun sweeps under
    const patch = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2, 1.7), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    patch.rotation.x = Math.PI / 2; patch.position.set(x, R0.h - .02, z); level.add(patch);
    const beam = lightCone(0xfff0d0, x, 0, z, 1, 1, 0, level); beam.geometry = BEAM_GEO;
    XS.ports.push({ x, z, patch, beam }); }
  // benches along the ports, people looking down through them
  for (const [x, z] of portsAt) box(.5, .45, 2.6, LEDGE, x + (x < 0 ? -2.6 : 2.6), .22, z, level);
  for (const [x, z, k] of [[-4, -16.5, 0], [4, -26, 1], [-4, -35.5, 0], [4, -45, 1], [-2.2, -7, 0]]) { const h = humanoid({ suit: [0x6b4a32, 0x3a4a5a, 0x5a3a5a, 0x7a6a4a, 0x3a5a4a][k + (z | 0) % 3 & 3], trim: 0x22201c, visor: 0x2a1c10, kind: 'civ', scale: wr(.6, 1) });
    h.root.position.set(x + (x < 0 ? 1.9 : -1.9), 0, z); h.root.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; const P = ZERO(); P.spine[0] = .5; P.head[0] = .7; P.lArm = [-.4, 0, .2]; P.rArm = [-.4, 0, -.2]; P.lKnee[0] = .5; P.rKnee[0] = .5; P.lLeg[0] = -.5; P.rLeg[0] = -.5; P.crouch = .35; h.pose(P, 99, 1); }
}
const _up0 = new THREE.Vector3(0, 1, 0), _bd = new THREE.Vector3();
function hullTick(dt) {
  const a = -G.t * MER.w; XS.spin.rotation.z = a; XS.spin.position.copy(camera.position);
  XS.litter.rotation.z = a * .985; // the Litter falls behind, very slowly
  // the sun's direction in the room's frame: when it points up through the floor, the ports throw light on the ceiling
  const sd = XS.sunDir.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), a), up = -sd.y;
  const k = up > .05 ? smooth(.05, .5, up) : 0;
  for (const P of XS.ports) { const off = sd.x / Math.max(.2, -sd.y) * ROOMS.gallery.h; P.patch.position.x = P.x - (k ? off : 0); P.patch.material.opacity = k * .55; P.beam.material.uniforms.o.value = k * .16;
    const hh = ROOMS.gallery.h, dx = k ? -off : 0, len = Math.hypot(dx, hh); P.beam.position.set(P.x + dx, hh, P.z); P.beam.scale.set(1, len, 1); P.beam.quaternion.setFromUnitVectors(_up0, _bd.set(dx / len, hh / len, 0)); }
  keyLight.intensity = .35 + k * .6;
  const below = (() => { const hp = new THREE.Vector3(0, -1250, -250).applyAxisAngle(new THREE.Vector3(0, 0, 1), a); return hp.y < -900 && Math.abs(hp.x) < 500; })();
  const onPort = XS.ports.some(P => Math.hypot(P.x - player.x, P.z - player.z) < 1.8);
  if (!XS.seen.harbor && onPort && below) { XS.seen.harbor = 1; say('There. Harbor, under my boots, for about twenty seconds out of every two minutes.', 'The rich have a window where it holds still. Down here you learn to wait for it.'); }
  if (!XS.seen.litter && player.z < -30 && G.t > 20) { XS.seen.litter = 1; say('The Litter. Three hundred years of everything we dropped, following us round like a dog.', 'Somewhere out there is the dish the Ox clipped. It\'s Litter now too.'); }
  if (!XS.seen.listening && player.z < -55) { XS.seen.listening = 1; say('Aft, past the cap: the Listening. Forty dishes. Thirty-nine.', 'Two hundred years of hearing nothing, and the first thing they caught was us.'); }
  xsObjective([['harbor', 'Watch Harbor pass under a port'], ['litter', 'The Litter'], ['listening', 'The Listening, aft']], 'The gallery is yours · Harbor comes round every two minutes');
}
