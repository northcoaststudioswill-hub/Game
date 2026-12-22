// ================================================================ COLD OPEN · THE WALL (Harbor, fifty days on)
// The first thing anyone plays. It starts inside a fight and never stops to explain: each control is asked for once, on
// screen, at the second it's needed. One idea runs through all of it, the wind off the storm wall:
//   shown     the first gust knocks two men flat by itself
//   given     anyone off their feet in a gust gets thrown, so a shove becomes a weapon; crates and loose plate go too
//   braced    the span: a bridge of rock over a drop, where the gusts are too strong to stand in. Cover to cover, between them
//   turned    Fletcher is too heavy to throw, unless she has him staggered when it blows
//   against   then the wall comes, and it's a run for the skiff with the wind at her back and the coast coming down
// The wind always blows the same way, off the wall and up the coast (+z): into her face going out, at her back going home.
// Rooms (06): shelf, wreck, yard, spur (the span), edge. Tuning is in COW, from the console too: COW.push = 4
const COW = { warn: 1.5, blow: 2.1, every: 7.5, push: 2.9, throwV: 15, crateV: 11, cover: 2.6, plateV: 17, runV: 5.3, runMin: 4, runMax: 7.4, gap: 15, spanEvery: 3.4, spanPush: 6.4 };
const COS = { goal: null, wz: -430, wzT: -430, dark: .12, darkT: .12, k: 0, crates: [], plates: [], strikes: [], falls: [], run: null, beats: {} };
if (CO) {
  window.COW = COW; window.COS = COS; window.COSND = COSND;
  const C = c => new THREE.Color(c), S = HBS, K = COKIT, covers = [], hullM = mat(TEX.hull, 0xffffff, .9, .12), darkM = mat(TEX.hull, 0xffffff, .92, .1), ribM = mat(TEX.hull, 0xffffff, .9, .1);
  hullM.color.setRGB(1.9, 1.75, 1.5); darkM.color.setRGB(1.5, 1.1, .8); ribM.color.setRGB(1.35, 1.0, .74); // three hundred years of weather: pale plate, and rust where the paint went
  M.ground.color.setRGB(1.34, 1.2, 1.0);
  const coreM_ = new THREE.MeshStandardMaterial({ color: 0x1a3a40, emissive: 0x4fd8f0, emissiveIntensity: 1.7, roughness: .4, metalness: .5 });
  POST.sat = .94; POST.vig = .56; POST.grade.setRGB(1.03, .985, .99); POST.grain = .04;
  // the light: a low sun behind her left shoulder on the way out, so everything she can see is lit against a black sky; in her eyes on the way home
  KEY_OFF.set(-.66, .37, .58).normalize().multiplyScalar(27); ATMO.sky.material.uniforms.sun.value.set(-.6, .2, .77).normalize(); keyLight.shadow.radius = 2.4; const SUN = { day: C(0xffcf94), late: C(0xffb184), hd: C(0xaeb2cc), hl: C(0x8a86a0) }; hemi.groundColor.set(0x4c3a30); ATMO.ground.hor.set(0xd6b684); ATMO.ground.top.set(0x9a9088); ATMO.ground.sun.set(0xffdca0); ATMO.sky.material.uniforms.sunC.value.set(0xffd9a0);
  const FALL = [.66 / .37, -.58 / .37]; // how far a shadow runs for each metre of height;
  // no skiff landing, no filter, no haul: this mission is about the people in front of her
  $('fuel').style.display = 'none'; S.lastLoad = 0; S.noRain = true; S.padRing.visible = false; S.skiff.visible = false; S.skiff.position.set(0, -300, 3.4); /* its lamps are drawn by themselves: keep them out of the sky until it's needed */ player.h.root.visible = true; G.firstSteps = true;
  for (const b of blockers) if (b.x0 === -10.2 && b.z0 === .7) b.on = false; // where the skiff stands on other drops
  const mist0 = (ATMO.mist || []).map((m, i) => m.o * [.25, .12, 0][i]);
  player.x = 0; player.z = -2; G.checkpoint = { x: 0, z: -3 };

  // ---------------------------------------------------------------- the place
  // something to stand behind: the blocker is a plain box, what's drawn in it comes from the kit (22c-cold-open-kit.js)
  const solid = (w, h, d, x, z, kind, yaw = 0) => { const b = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }; if (h < 1.36) b.y1 = h; blockers.push(b); covers.push([b.x0, b.x1, b.z0, b.z1, h]); if (kind === 'crate') box(w, h, d, M.crate, x, h / 2, z, level).rotation.y = yaw; else K.prop(kind, w, h, d, x, z, yaw); };
  const scrap = (n, x0, x1, z0, z1) => { const g = new THREE.InstancedMesh(K.at(K.plate(1, 1, .07, .75, .05), 0, 0, 0, -Math.PI / 2), hullM, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) { const s = rnd(.15, .7); m4.compose(new THREE.Vector3(rnd(x0, x1), .03, rnd(z0, z1)), q.setFromEuler(e.set(rnd(-.2, .2), rnd(0, 6), rnd(-.2, .2))), new THREE.Vector3(s, 1, s * rnd(.4, 1.6))); g.setMatrixAt(i, m4); } g.receiveShadow = true; scene.add(g); };
  scrap(26, -8, 8, -11, 5); scrap(30, -4, 4, -34, -12); scrap(46, -14, 14, -61, -35); scrap(24, -11, 11, -97, -75); scrap(16, -3.2, 3.2, -73, -57);
  // the shelf: somebody else's camp, half struck
  solid(1.4, 1, 1, -5.6, -6.5, 'crate'); solid(1, .8, 1, -6.6, -5.4, 'crate', .3); solid(2.4, .9, .5, 5.6, -7.2, 'sled', .06);
  { // a windbreak on poles, a lamp, a stove, and the Gannet's colours tied to anything that would hold them
    const post = (x, z, h, t = 0) => K.put('dark', K.at(new THREE.CylinderGeometry(.035, .05, h, 6), x, h / 2, z, 0, 0, t)); post(-7.6, -8.6, 2.3, .06); post(-5.2, -9.1, 2.5, -.03); post(-7.9, -6.2, 1.9, .1); post(7.2, -9.4, 3.4, -.05); post(7.5, 2.2, 2.2, .08);
    const g = new THREE.PlaneGeometry(2.5, 1.9, 12, 8), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / 1.25, v = P.getY(i) / .95; P.setZ(i, (1 - u * u) * .34 * (1 - v * .3) + Math.sin(u * 9 + v * 4) * .03); P.setY(i, P.getY(i) - (1 - u * u) * .16 * Math.max(0, v)); } g.computeVertexNormals(); K.put('tarp', K.at(g.clone(), -6.4, 1.32, -8.85, 0, .2, .02)); K.put('tarp', K.at(g, -7.8, 1.0, -7.4, 0, Math.PI / 2 + .1, 0).clone());
    K.put('dark', K.at(new THREE.CylinderGeometry(.3, .34, .62, 12), -7, .31, -7.4)); K.put('orange', K.at(new THREE.CylinderGeometry(.24, .24, .02, 12), -7, .625, -7.4)); for (let i = 0; i < 3; i++) K.put('steel', K.bar(.5, .34, .32, 6.6 + i * .3, .17 + (i === 1 ? .34 : 0), -5.2 + i * .28, 0, i, 0));
    K.flag(7.2, 3.35, -9.4, 1.5, .5, 0xc8541c); K.flag(-5.2, 2.45, -9.1, .8); K.flag(-7.6, 2.25, -8.6, .7, .13, 0xd9c08a); K.flag(7.5, 2.15, 2.2, .9); }
  // the wreck: a lander's hull lying on its side, torn open along the top. Drawn from inside only while she's in it, so it never hides her
  const shaftT = canvasTex(64, 128, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * 2 - 1, v = y / h, k = Math.pow(1 - u * u, 1.6) * Math.min(1, v * 5) * Math.pow(1 - v, .8) * (.8 + .2 * Math.sin(x * .9)); const o = (y * w + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = 255 * k; } g.putImageData(im, 0, 0); }, false);
  const hulls = [];
  for (const [z, len, gap0, gap1, tw] of [[-15.6, 7, .35, 1.0, .02], [-22.6, 6.6, .75, .55, -.03], [-29.8, 7.4, .3, 1.25, .03]]) {
    const g = new THREE.CylinderGeometry(4.95, 4.95, len, 44, 10, true, Math.PI + gap1, Math.PI * 2 - gap0 - gap1);
    { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const u = U.getX(i), y = P.getY(i), e = Math.max(0, 1 - Math.min(u, 1 - u) / .09), a = Math.atan2(P.getX(i), P.getZ(i)) + (u < .5 ? 1 : -1) * e * e * (.16 + .15 * Math.sin(y * 3.1 + z) + .1 * Math.sin(y * 7.7 + z * 2)), r = 4.95 + .06 * Math.sin(a * 9 + z) * Math.sin(y * 1.7) + e * e * .3 * Math.sin(y * 2.3 + u * 9), ey = Math.max(0, Math.abs(y) / (len / 2) - .84) / .16; P.setXYZ(i, Math.sin(a) * r, y - Math.sign(y) * ey * (.22 + .24 * Math.sin(a * 13 + z) + .14 * Math.sin(a * 29)), Math.cos(a) * r); U.setXY(i, u * 6.5, y / 3); } g.computeVertexNormals(); }
    const inn = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TEX.hull, color: 0xe8d8b8, roughness: .95, metalness: .05, side: THREE.BackSide })), out = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TEX.hull, color: 0xfff0d8, roughness: .9, metalness: .1, side: THREE.FrontSide }));
    for (const m of [inn, out]) { m.rotation.set(Math.PI / 2, 0, tw); m.position.set(0, 2.65, z); m.castShadow = m === out; m.receiveShadow = true; scene.add(m); }
    { // what's left of her insides: frames, stringers, lining hanging in strips
      const T = [], D_ = [], a0 = Math.PI + gap1 + .25, a1 = Math.PI * 3 - gap0 - .25; for (let y = -len / 2 + .7; y < len / 2 - .4; y += 1.45) { const n = 26; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n; T.push(K.at(boxGeo((a1 - a0) * 4.8 / n * 1.04, .1, .2, 2, 0), Math.sin(a) * 4.8, y, Math.cos(a) * 4.8, 0, a, 0)); } }
      for (let a = a0 + .1; a < a1; a += .46) { if (Math.abs(Math.cos(a) - 1) < .06) continue; T.push(K.at(boxGeo(.07, len * .96, .1, 2, 0), Math.sin(a) * 4.86, 0, Math.cos(a) * 4.86, 0, a, 0)); }
      for (let i = 0; i < 7; i++) { const a = K.R(a0, a1), y = K.R(-.45, .45) * len, w = K.R(.5, 1.2), h_ = K.R(.6, 1.3); const q = K.plate(w, h_, .1, .5, .025); D_.push(K.at(q, Math.sin(a) * 4.62, y, Math.cos(a) * 4.62, 0, a + Math.PI, K.R(-.2, .2))); }
      const tm = new THREE.Mesh(K.merge(T), K.MAT.rust), dm = new THREE.Mesh(K.merge(D_), hullM); tm.receiveShadow = dm.receiveShadow = true; inn.add(tm, dm); inn.userData.trim = [tm, dm]; }
    const sx = hulls.length % 2 ? 1 : -1; hulls.push({ z, t: -1, inn, out, place(t) { for (const m of [inn, out]) { m.position.set(sx * t * t * 5.5, 2.65 + t * 2.2 + t * t * 4.2, z + t * t * 5); m.rotation.set(Math.PI / 2 + t * .5, sx * t * .55, tw - sx * t * .8); } } }); }
  for (const z of [-12.2, -19, -26, -33.6]) { const r = new THREE.Mesh(new THREE.TorusGeometry(4.9, .2, 6, 30, Math.PI * 1.62), ribM); r.position.set(0, 2.65, z); r.rotation.z = Math.PI * .78 + rnd(-.12, .12); scene.add(r); }
  for (const z of [-14.5, -17.3, -21, -24.2, -28, -31]) { const n = 5; for (let i = 0; i < n; i++) if (K.R() < .82) K.put('dark', K.bar(1.24, .05, K.R(1.3, 1.8), (i - 2) * 1.3 + K.R(-.06, .06), .02 + K.R(0, .05), z + K.R(-.12, .12), K.R(-.05, .05), K.R(-.06, .06), K.R(-.05, .05))); K.put('rust', K.bar(6.6, .06, .09, 0, .045, z - .95, 0, K.R(-.02, .02), 0)); }
  for (const [x, z, l] of [[-2.8, -16, 2.6], [3.1, -21.4, 1.9], [-3.2, -27.5, 2.9], [2.2, -31.5, 1.5]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, l, 5), M.dark); c.position.set(x, 6.2 - l / 2, z); c.rotation.z = rnd(-.2, .2); scene.add(c); }
  for (const [x, z] of [[-4.62, -18], [4.62, -25.4], [-4.62, -31.8]]) { box(.1, .5, .12, M.dark, x, 1.5, z, level); box(.07, .3, .07, M.stripRed, x * .985, 1.5, z, level); }
  solid(5.2, .85, .55, -1.5, -22.4, 'truss'); // a fallen frame across most of the hull: over it, or round the end
  solid(1.1, 1.5, 1, 3.3, -28.6, 'fins'); K.flush();
  for (const [x, y, z, l] of [[-2.6, 6.4, -13, 1.6], [2.9, 6.2, -19, 1.3], [-3.1, 5.9, -26, 1.7], [3.2, 6, -33.4, 1.4], [-1.9, 6.8, -33.7, 1.1]]) K.flag(x, y, z, l, .3, 0x8a7350);
  // the sun gets in through the tear
  { const SG = []; for (const [x, z, w] of [[-1.6, -15.4, 1.5], [-.4, -18.4, .8], [-1.2, -23.4, 1.1], [.2, -25.2, 1.9], [-1.4, -30.6, 1.3]]) { SG.push(K.at(new THREE.PlaneGeometry(w, 9.5), x, 3.1, z, 0, .35, .95)); } COS.shafts = new THREE.Mesh(K.merge(SG), new THREE.MeshBasicMaterial({ map: shaftT, color: 0xffc47a, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); COS.shafts.renderOrder = 3; scene.add(COS.shafts); }
  // the yard: open ground, two pools, cover the wind has to go round
  acidPool(-6.6, -46.5, 1.7); acidPool(6.8, -52.5, 1.9);
  for (const [w, h, d, x, z, k, y] of [[3.4, 1.25, .5, -3, -42.5, 'nacelle', .03], [2.6, 1.7, .6, 7.8, -43, 'panel', -.05], [3, .9, .55, 1.6, -49.5, 'truss'], [2.4, 1.8, .6, -9.6, -53.5, 'panel', .06], [3.2, 1.15, .5, -2.4, -53.2, 'sled', -.03], [2, 1.7, .6, 11.4, -52.6, 'fins']]) solid(w, h, d, x, z, k, y);
  // seven squared-off cairns along the west side, the way surveyors mark a line
  for (let i = 0; i < 7; i++) { const z = -37.4 - i * 2.3; for (let q = 0; q < 5; q++) K.put('rock', K.at(lumpGeo(1, .22, i * 7 + q), 0, 0, 0).scale(.36 - q * .055, .15, .33 - q * .05).translate(-13.3 + K.R(-.04, .04), .1 + q * .19, z)); if (i % 2) { K.put('dark', K.at(new THREE.CylinderGeometry(.02, .03, 1.5, 5), -13.3, 1.5, z)); K.flag(-13.3, 2.22, z, .7, .12, i === 3 ? 0xd9c08a : 0xd8621c); } }
  K.flush();
  // the beacon mast: stands at the side of the yard until the sky hits it, then lies across the middle of the fight
  { const g = new THREE.Group(); { const m = new THREE.Mesh(K.lattice(.85, 16.4), K.MAT.rust); m.castShadow = m.receiveShadow = true; g.add(m); } for (const y of [7.5, 11, 14.2]) box(.08, .08, 1.7, K.MAT.dark, 0, y, 0, g); box(.34, .4, .34, M.stripRed, 0, 16.6, 0, g); { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: C(0xff3a20).multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); h.position.y = 16.6; h.scale.setScalar(3.4); g.add(h); COS.lamp = h; } g.position.set(12.4, 0, -47.6); scene.add(g);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(16.6, 1.7), new THREE.MeshBasicMaterial({ color: 0xff5a24, transparent: true, opacity: .4, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(4.2, .045, -47.6); sh.visible = false; scene.add(sh);
    const b = { x0: -3.9, x1: 12.4, z0: -47.9, z1: -47.3, y1: .62, on: false }; blockers.push(b); COS.beacon = { g, sh, b, t: -1 }; }
  // the spur: the ribs of whatever landed first, standing over the way out to the edge
  const ribs = []; for (const z of [-59, -63.5, -68, -72.5]) for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(6.2, .26, 6, 14, Math.PI * .46), darkM); r.position.set(sx * .4, .1, z); r.rotation.y = sx < 0 ? Math.PI : 0; r.castShadow = true; scene.add(r); ribs.push(r); const leg = new THREE.Mesh(new THREE.CylinderGeometry(.26, .5, 16, 6), darkM); leg.position.set(sx * 6.6, -7.9, z); scene.add(leg); }
  // the span itself: a core of rock under the path, boulders shouldering out of its sides and out of the lips of the cut
  { const rock = new THREE.MeshStandardMaterial({ color: 0x4a3b2b, roughness: .97, metalness: .02 }); const m = box(6.6, 26, 19, rock, 0, -13.15, -65, scene); m.receiveShadow = true; box(29, 14, 2.4, rock, 0, -7.15, -55.3, scene); box(25, 14, 2.4, rock, 0, -7.15, -74.8, scene);
    const L_ = []; for (let i = 0; i < 46; i++) { const sx = i % 2 ? 1 : -1, y = -(i % 6) * 1.7 - rnd(.1, .5), s = rnd(.7, 1.3) - y * .1; L_.push([sx * (3.05 - y * .06 + rnd(-.15, .15)), y - s * .85, -56 - (i / 46) * 18, s]); }
    for (let i = 0; i < 40; i++) { const near = i % 2, x = rnd(-17, 17), s = rnd(1.4, 2.8), y = -rnd(.2, 7); L_.push([x, y - s * .9, near ? -56.4 - rnd(0, .8) : -73.6 + rnd(0, .8), s]); }
    const im = new THREE.InstancedMesh(lumpGeo(3, .32, 7), rock, L_.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); L_.forEach(([x, y, z, s], i) => { m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rnd(-.4, .4), rnd(0, 6), rnd(-.4, .4))), new THREE.Vector3(s, s * rnd(.6, .9), s)); im.setMatrixAt(i, m4); }); im.receiveShadow = true; scene.add(im);
    { const L_ = [[-.5, .14], [-1, .17], [-1.6, .2], [-2.3, .24], [-3.1, .28], [-4, .33], [-5.2, .42], [-7, .55], [-10, .8]], al = []; const g = K.merge(L_.map(([y, o]) => { for (let i = 0; i < 4; i++) al.push(1, 1, 1, o); return new THREE.PlaneGeometry(220, 18.6).rotateX(-Math.PI / 2).translate(0, y, -65); })); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(al), 4)); const d = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x0d0808, transparent: true, vertexColors: true, depthWrite: false, fog: false })); d.renderOrder = -2; scene.add(d); COS.deep = d; } // dark, and darker the further down you look
  }
  for (const [x, z] of [[-1.85, -60.6], [1.85, -65.4], [-1.85, -70.2]]) { solid(2.7, 1.75, .45, x, z, 'panel', x > 0 ? .04 : -.04); K.flag(x + Math.sign(x) * 1.25, 1.95, z, .8); }
  // and strung a line down both sides, for clipping on to. Some of it's still up
  for (const sx of [-1, 1]) { let pv = null; for (let z = -56.4; z > -74.4; z -= 2.9) { const lean = K.R(-.12, .12), gone = K.R() < .16; if (!gone) K.put('dark', K.at(new THREE.CylinderGeometry(.03, .045, 1.15, 6), sx * 3.42, .55, z, lean, 0, -sx * .05)); if (pv !== null && !gone) for (let q = 0; q < 6; q++) { const y = u => 1.05 - .42 * (4 * u * (1 - u)); K.put('orange', K.strut(sx * 3.44, y(q / 6), pv + (z - pv) * q / 6, sx * 3.44, y((q + 1) / 6), pv + (z - pv) * (q + 1) / 6, .025)); } pv = gone ? null : z; } }
  for (const [x, z] of [[-6.2, -59], [6.2, -63.5], [-6.2, -68], [6.2, -72.5]]) K.flag(x * .99, 2.4, z, 2.1, .4, 0x8a7350);
  K.flush(); // somebody stood these up to get across alive
  // the edge: a surveyors' mast, and past it nothing but weather
  solid(1.5, 1.9, 1.3, -8.6, -80, 'rock'); solid(1.4, 1.9, 1.5, 8.8, -86.5, 'rock'); solid(2.6, .9, .6, -4.6, -92.5, 'truss', .05);
  // the lip: rock broken along the edge, standing stones the wind has cut, and what the surveyors left
  for (let i = 0; i < 26; i++) { const a = i / 25, x = -13.5 + 27 * a, z = -98.7 - K.R(0, 1.4), q = K.R(.35, 1); K.put('rock', K.at(lumpGeo(2, .3, i), 0, 0, 0, 0, K.R(0, 6), 0).scale(q * 1.1, q * K.R(.4, .9), q * .8).translate(x, q * .12, z)); }
  for (const [x, z, h, w] of [[-12.6, -83, 3.6, .8], [-13.2, -87.5, 5.2, 1.1], [-12.4, -92.5, 2.8, .7], [13, -81.5, 4.4, 1], [13.6, -91, 3.2, .8], [12.8, -96.8, 5.6, 1.1], [-13.4, -77, 2.4, .8]]) { const g = lumpGeo(3, .22, x * 3 + z); g.scale(w, h * .78, w * .8); K.put('rock', K.at(g, x, h * .2, z, K.R(-.06, .06), K.R(0, 6), -Math.sign(x) * .1)); }
  for (const [x, z] of [[6.4, -83], [-6.2, -88.6]]) { for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28 + x; K.put('dark', K.strut(x, 1.15, z, x + Math.cos(a) * .5, 0, z + Math.sin(a) * .5, .035)); } K.put('orange', K.bar(.24, .18, .3, x, 1.22, z, .1, x, 0)); K.flag(x, 1.36, z, .5, .1); }
  // where lightning has gone to ground for three hundred years: sand run to black glass
  for (const [x, z, n, s] of [[9.6, -95.6, 12, 1], [-10.6, -95, 9, 1.2], [3.6, -98.4, 8, .9], [-7.5, -99, 8, 1.3], [11.4, -78, 6, .7]]) for (let i = 0; i < n; i++) { const a = K.R(0, 6.28), r = K.R(.5, 1.7) * s, l = K.R(.35, 1.3) * s * (1.6 - r / s * .5); K.put('glass', K.at(new THREE.ConeGeometry(.05 + l * .075, l, 5), x + Math.cos(a) * r, l * .42, z + Math.sin(a) * r, Math.sin(a) * .5, 0, -Math.cos(a) * .5)); }
  { const m = new THREE.Group(); { const l = new THREE.Mesh(K.lattice(.7, 15, .4), K.MAT.rust); l.castShadow = true; m.add(l); } for (const y of [5, 9, 13]) box(2, .08, .08, K.MAT.dark, 0, y, 0, m); const cup = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28; box(.7, .03, .03, K.MAT.dark, Math.cos(a) * .35, 0, -Math.sin(a) * .35, cup).rotation.y = a; box(.16, .16, .16, K.MAT.orange, Math.cos(a) * .72, 0, -Math.sin(a) * .72, cup); } cup.position.y = 15.2; m.add(cup); m.position.set(9.6, 0, -95.6); m.rotation.z = -.05; scene.add(m); COS.mast = m; COS.cup = cup; for (const [x, z] of [[3.6, -92], [13, -89.5], [12.6, -99]]) K.put('dark', K.strut(9.6 + .55, 11, -95.6, x, 0, z, .025)); K.flag(10.05, 9, -95.6, 1.8, .4); K.flag(9.9, 13, -95.6, 1.3, .3, 0xd9c08a); K.flush(); blockers.push({ x0: 9.2, x1: 10, z0: -96, z1: -95.2 }); }
  const mkCrates = L_ => L_.map(([x, z, s]) => { const c = crate(x, z, s || .9); c.hx = x; c.hz = z; return c; });
  const CR = { wreck: mkCrates([[-2.4, -33.2], [-.6, -32.7, .8], [1.4, -33.4]]), yard: mkCrates([[-5.4, -54.8], [3.6, -54.6], [8.8, -54.8, 1], [-11.4, -54.4]]) };
  K.looseFlags(COARSE ? 13 : 18); K.settle(); K.flagsBuild(); K.ground(covers.concat(CR.wreck.concat(CR.yard).map(c => [c.x - .4, c.x + .4, c.z - .4, c.z + .4])), POOLS, [[0, 1], [.4, -6], [.2, -13], [1.4, -21], [2, -25], [.2, -33], [.6, -40], [3.4, -46], [3.2, -51], [.4, -55.5], [.9, -60], [-.4, -65], [.9, -70], [.3, -75], [0, -82], [.5, -90]],
    covers.concat([[-7.6, -5.2, -8.95, -8.75, 2.3], [7.15, 7.25, -9.45, -9.35, 3.3], [12.1, 12.7, -47.9, -47.3, 6], [9.3, 9.9, -95.9, -95.3, 7]], [[-13, 1.7], [-19, 1.7], [-26, 1.7], [-33.4, 1.7]].map(([z, h]) => [-4.4, -4.1, z - 3, z + 2.4, h]), [-37.4, -39.7, -42, -44.3, -46.6, -48.9, -51.2].map(z => [-13.6, -13, z - .3, z + .3, 1]), [-59, -63.5, -68, -72.5].flatMap(z => [[-6.8, -6.3, z - .2, z + .2, 5]])), FALL);
  // the pools: a crust round the edge, dark in the middle, and something always coming up
  const acidT = canvasTex(256, 256, (g, w) => { const c = w / 2; g.clearRect(0, 0, w, w); g.save(); g.beginPath(); for (let a = 0; a < 6.3; a += .12) { const r = c * (.86 + .06 * Math.sin(a * 5) + .05 * Math.sin(a * 11 + 1)); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath(); g.clip(); const q = g.createRadialGradient(c, c, 4, c, c, c * .92); q.addColorStop(0, '#39440c'); q.addColorStop(.55, '#6d7d14'); q.addColorStop(.86, '#b6c62c'); q.addColorStop(1, '#eef08a'); g.fillStyle = q; g.fillRect(0, 0, w, w); for (let i = 0; i < 90; i++) { const a = K.R(0, 6.28), r = c * Math.sqrt(K.R(.1, .8)), s = K.R(1, 7); g.strokeStyle = `rgba(238,244,150,${K.R(.15, .6)})`; g.lineWidth = 1.2; g.beginPath(); g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, s, 0, 7); g.stroke(); } g.restore(); }, false);
  COS.bub = []; { const cr = []; for (const p of POOLS) { p.m.visible = false; const m = new THREE.Mesh(new THREE.CircleGeometry(p.r * 1.16, 40), new THREE.MeshBasicMaterial({ map: acidT, transparent: true, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, p.x); m.position.set(p.x, .03, p.z); scene.add(m); p.look = m; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.28 + K.R(-.06, .06), r = p.r * K.R(1.02, 1.16); cr.push([p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, K.R(.08, .2)]); } for (let i = 0; i < 5; i++) COS.bub.push({ p, t: K.R(0, 2), x: p.x, z: p.z }); }
    COS.bubM = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 10, 6, 0, 6.29, 0, 1.6), new THREE.MeshStandardMaterial({ color: 0xb8c830, emissive: 0x5a6a10, roughness: .15 }), COS.bub.length); COS.bubM.frustumCulled = false; scene.add(COS.bubM);
    for (const o of scene.children) if (o.geometry && o.geometry.type === 'RingGeometry' && o.position.y === .026) o.visible = false;
    const im = new THREE.InstancedMesh(lumpGeo(1, .3, 9), new THREE.MeshStandardMaterial({ color: 0xc9c078, roughness: .9 }), cr.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); cr.forEach(([x, z, s], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, s * .1, z), q.setFromEuler(e.set(0, i, 0)), new THREE.Vector3(s * 1.3, s * .55, s)))); im.receiveShadow = true; scene.add(im); }
  const bm4 = new THREE.Matrix4();
  // scarves on the crew, and Fletcher's coat: the same wind on all of it. In the coat's case, four strips off the belt and two off the shoulders
  const COAT = [[-.17, .02, -.1, .27, .82, 'spine'], [.17, .02, -.1, .27, .82, 'spine'], [0, .02, -.15, .3, .9, 'spine'], [0, .28, -.2, .46, .62, 'chest']], jv = new THREE.Vector3();
  function clothTick() { let n = 0; const tie = (h, part, x, y, z, len, w, c, flat, v, yaw) => { const f = K.loose[n]; if (!f) return; n++; const j = h.parts[part]; if (!j) return; jv.set(x, y, z); if (h.rd && h.rd.on) { const p = h.rd.R[part === 'neck' || part === 'chest' ? 'chest' : 'pel'].p; f.x = p.x; f.y = p.y + .06; f.z = p.z; } else { j.updateWorldMatrix(true, false); j.localToWorld(jv); f.x = jv.x; f.y = jv.y; f.z = jv.z; }
      f.len = len; f.w = w; f.flat = !!flat; f.ax = Math.cos(yaw); f.az = -Math.sin(yaw); f.vx = v ? v[0] : 0; f.vz = v ? v[1] : 0; f.on = true; if (f.hex !== c) { f.hex = c; f.c.set(c); K.tint(f); } };
    const who = []; if (F.on && F.h.root.visible) who.push([F.h, F.yaw, [Math.sin(F.yaw) * F.speed, Math.cos(F.yaw) * F.speed], 1.3]); for (const e of enemies) if (e.h.gannet && !e.fell && (e.alive || (e.h.rd && e.h.rd.on))) { const s = e.speed || 0; who.push([e.h, e.yaw, [e.vx + Math.sin(e.yaw) * s, e.vz + Math.cos(e.yaw) * s], e.T.scale || 1]); }
    who.sort((a, b) => (b[0].gannet.who === 'boss') - (a[0].gannet.who === 'boss')); for (const [h, yaw, v, sc] of who) { if (h.gannet.who === 'boss') for (const [x, y, z, w, len, part] of COAT) tie(h, part, x, y, z, len * sc, w * sc, 0x5a211c, true, v, yaw); tie(h, 'neck', .06, .03, -.1, .8 * sc, .11 * sc, h.gannet.scarf, false, v, yaw); }
    for (let i = n; i < K.loose.length; i++) K.loose[i].on = false; }
  function lookTick(dt) { clothTick(); { const run = !!(COS.run && COS.run.on); COSND.tick(dt, { k: COS.k, phase: W.phase, u: W.phase === 'warn' ? clamp(W.t / COW.warn, 0, 1) : 0, D: COS.dark, safe: blowing() && !run && sheltered(player), hull: player.z < -12 && player.z > -34, run, mute: COS.scene === 'lift' && COS.st > 4.5 }); } const k = COS.k, D = COS.dark; K.flags(dt, clamp(k, .06, 1)); { const L_ = []; const p = player; if (p.h.root.visible && !(p.h.rd && p.h.rd.on)) L_.push([p.x, Math.max(0, p.h.root.position.y), p.z, 1.75]); for (const e of enemies) if (e.alive && !e.fell) L_.push([e.x, e.y, e.z, 1.75 * (e.T.scale || 1)]); if (F.on && F.h.root.visible) L_.push([F.x, 0, F.z, 2.25]); K.shades(L_, FALL, 1 - D * .45); } K.snakes(dt, k, player.z < -50 && player.z > -80 ? 0 : 1); if (COS.cup) COS.cup.rotation.y -= dt * (3 + k * 26); if (COS.lamp) COS.lamp.material.opacity = (G.t % 1.6) < .5 ? .95 : .12;
    COS.shafts.material.opacity = Math.max(0, .3 - D * .42) * (.85 + .15 * Math.sin(G.t * .7)); COS.shafts.visible = COS.shafts.material.opacity > .01 && player.z > -36; COS.deep.visible = player.z < -26 && player.z > -100; COS.bubM.visible = player.z < -26 && player.z > -72; if (COS.bubM.visible) { COS.bub.forEach((b, i) => { b.t += dt; if (b.t > 1.5) { b.t = -rnd(0, 1.6); const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * b.p.r * .8; b.x = b.p.x + Math.cos(a) * r; b.z = b.p.z + Math.sin(a) * r; } const u = b.t > 0 ? .2 + b.t / 1.5 * 1.4 : .001; COS.bubM.setMatrixAt(i, bm4.makeScale(u, u, u).setPosition(b.x, .03, b.z)); }); COS.bubM.instanceMatrix.needsUpdate = true; } }
  const crateHome = L_ => { for (const c of L_) { c.x = c.hx; c.z = c.hz; c.y = c.vx = c.vy = c.vz = 0; } };

  // ---------------------------------------------------------------- the wall: a front a hundred and ninety metres high
  const wall = new THREE.Group(); scene.add(wall); COS.wall = wall;
  // heaped cloud as a height map: domes on domes on domes, then lit from above and a little from the dust below. Wraps left to right
  const HW = 512, HH = 384, heap = (() => { const H = new Float32Array(HW * HH), hash = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    for (const [n, amp, k] of [[5, 1, 1], [11, .46, 2], [25, .3, 3]]) { const cw = HW / n, pt = []; for (let j = -1; j <= Math.ceil(HH / cw); j++) for (let i = 0; i < n; i++) pt.push([(i + .5 + (hash(i, j, k) - .5) * .9) * cw, (j + .5 + (hash(i, j, k + 9) - .5) * .9) * cw, cw * (.62 + .36 * hash(i, j, k + 5))]);
      const D = new Float32Array(HW * HH); for (const [cx, cy, r] of pt) for (let y = Math.max(0, Math.ceil(cy - r)); y < Math.min(HH, cy + r); y++) for (let x = Math.ceil(cx - r); x < cx + r; x++) { const dx = (x - cx) / r, dy = (y - cy) / r, d = 1 - dx * dx - dy * dy; if (d > 0) { const o = y * HW + ((x % HW) + HW) % HW, v = Math.sqrt(d) * r / cw; if (v > D[o]) D[o] = v; } }
      for (let o = 0; o < H.length; o++) H[o] += D[o] * amp * cw / 3; }
    for (let k = 0; k < 3; k++) { const T = H.slice(); for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) { const o = y * HW + x, r = y * HW; H[o] = (T[o] * 2 + T[r + (x + 2) % HW] + T[r + (x + HW - 2) % HW] + T[Math.max(0, y - 2) * HW + x] + T[Math.min(HH - 1, y + 2) * HW + x]) / 6; } } /* soft creases: cloud, not rock */
    // and pushed about, so no two heaps are the same shape
    { const T = H.slice(); for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) { const a = x / HW * Math.PI * 2, dx = 9 * Math.sin(a * 3 + y * .02) + 4 * Math.sin(a * 7 - y * .03 + 2) + 1.5 * Math.sin(a * 19 + y * .09), dy = 8 * Math.sin(a * 4 + y * .016 + 1) + 4 * Math.sin(a * 9 + y * .03) + 1.5 * Math.sin(a * 21 - y * .08); const sx = x + dx, sy = clamp(y + dy, 0, HH - 1.001), ix = Math.floor(sx), iy = Math.floor(sy), fx_ = sx - ix, fy_ = sy - iy, A = ((ix % HW) + HW) % HW, B = (A + 1) % HW, r0 = iy * HW, r1 = r0 + HW; H[y * HW + x] = (T[r0 + A] * (1 - fx_) + T[r0 + B] * fx_) * (1 - fy_) + (T[r1 + A] * (1 - fx_) + T[r1 + B] * fx_) * fy_; } }
    return H; })();
  const billow = (dark, lit, low, cut) => canvasTex(HW, HH, g => { const im = g.createImageData(HW, HH), d = im.data; for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) { const o = y * HW + x, u = y / HH, h = heap[o], hx = heap[y * HW + (x + 1) % HW] - heap[y * HW + (x + HW - 1) % HW], hy = heap[Math.min(HH - 1, y + 1) * HW + x] - heap[Math.max(0, y - 1) * HW + x], il = 1 / Math.sqrt(hx * hx + hy * hy + 1.6);
      const up = clamp((hy * .8 + hx * .35) * il + .16, 0, 1), dn = clamp((-hy) * il, 0, 1) * u, ao = clamp(h / 40, 0, 1), k = up * (.35 + .65 * ao) * (1 - u * .35); for (let c = 0; c < 3; c++) d[o * 4 + c] = dark[c] * (.55 + .6 * ao) + lit[c] * k + low[c] * (dn * .4 + u * u * u * .5); d[o * 4 + 3] = 255 * clamp((u + ao * .13 - .15) / (cut ? .035 : .3), 0, 1); }
    g.putImageData(im, 0, 0); }, true);
  S.stormMat.visible = false; for (const b of S.wallBolts || []) b.s.visible = false; // the everyday storm on the horizon makes way for this one
  // a front, not a column: it bends round toward her at the ends, so close to it there's no edge to see
  const WR = 700, WL = [[WR, [30, 24, 25], [128, 94, 66], [112, 76, 46], true, 5, .0009, 1], [WR - 9, [38, 28, 26], [140, 102, 70], [118, 80, 48], false, 4, -.0021, .4]].map(([r, dk, lt, lo, st, rep, sp, op]) => { const t = billow(dk, lt, lo, st); t.repeat.set(rep, 1); t.wrapT = THREE.ClampToEdgeWrapping;
    const ge = new THREE.CylinderGeometry(r, r, 250, 60, 1, true, Math.PI - 1.25, 2.5), uv = ge.attributes.uv, col = new Float32Array(uv.count * 4); for (let i = 0; i < uv.count; i++) { const e = Math.min(uv.getX(i), 1 - uv.getX(i)); col.set([1, 1, 1, Math.min(1, e / .14)], i * 4); } ge.setAttribute('color', new THREE.BufferAttribute(col, 4));
    const m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.position.set(0, 76, WR); m.renderOrder = -4; wall.add(m); return { m, t, sp }; });
  for (const o of S.peaks || []) o.visible = false; // nothing stands between her and it
  // lightning that never leaves the cloud: a heap goes bright from inside and out again
  const inner = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: C(0xffd9b0).multiplyScalar(1.5), transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); s.renderOrder = -3.9; wall.add(s); return { s, t: rnd(.5, 4), o: 0 }; });
  // its foot: dust rolling over itself along the ground
  const foot = []; for (let i = 0; i < (COARSE ? 11 : 18); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: C(i % 3 ? 0x6b5640 : 0x9a7a50), transparent: true, opacity: .85, depthWrite: false, fog: false })); s.renderOrder = -3; wall.add(s); foot.push({ s, x: (i / (COARSE ? 10 : 17) - .5) * 150 + rnd(-5, 5), p: rnd(0, 6), r: rnd(20, 38) }); }
  // and close to, three banks of the same cloud stacked in front of each other, each rolling its own way, so it has depth when it fills the view
  const banks = [[360, 104, 6, 3, .006], [320, 66, 13, 4, -.012], [290, 36, 20, 6, .024]].map(([w, h, z, rep, sp], i) => { const t = WL[0].t.clone(); t.needsUpdate = true; t.repeat.set(rep, 1); t.offset.x = i * .37; const ge = new THREE.PlaneGeometry(w, h, 16, 1), uv = ge.attributes.uv, col = new Float32Array(uv.count * 4); for (let k = 0; k < uv.count; k++) col.set([1, 1, 1, Math.min(1, Math.min(uv.getX(k), 1 - uv.getX(k)) / .2)], k * 4); ge.setAttribute('color', new THREE.BufferAttribute(col, 4)); ge.translate(0, h / 2 - 5, 0);
    const m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ map: t, transparent: true, vertexColors: true, fog: false, depthWrite: false })); m.position.z = z; m.renderOrder = -4 + (i + 1) * .1; wall.add(m); return { m, t, sp, i }; });
  // streaks of grit on the wind, round the camera
  const SN = COARSE ? 110 : 200, sp_ = new Float32Array(SN * 6); for (let i = 0; i < SN; i++) sp_.set([rnd(-14, 14), rnd(.05, 5), rnd(-18, 18), 0, 0, 0], i * 6);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp_, 3)); const streaks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xf0d8a4, transparent: true, opacity: 0, depthWrite: false })); streaks.frustumCulled = false; scene.add(streaks);

  // ---------------------------------------------------------------- the wind
  const W = COS.wind = { on: false, phase: 'calm', t: 0, next: 0, n: 0 };
  const sheltered = o => blockers.some(b => b.on !== false && o.x > b.x0 - .3 && o.x < b.x1 + .3 && o.z > b.z1 - .1 && o.z - b.z1 < COW.cover);
  function gust() { W.phase = 'warn'; W.t = 0; W.n++; tone(58, COW.warn + .4, 'sawtooth', .025, 40); if (COS.onWarn) COS.onWarn(W.n); }
  const windOn = first => { W.on = true; W.phase = 'calm'; W.next = first; }, windOff = () => { W.on = false; if (W.phase !== 'blow') W.phase = 'calm'; };
  const span = () => player.z < -57 && player.z > -73.6; // out on the bridge there's nothing in the way of it
  const blowing = () => W.phase === 'blow' || (COS.run && COS.run.on);
  // loose plate off the wreck, down a marked lane: hers to step out of, theirs to stand in
  const PLM = new THREE.MeshBasicMaterial({ color: 0xff5a24, transparent: true, opacity: .4, depthWrite: false });
  for (let i = 0; i < 3; i++) { const lane = new THREE.Mesh(new THREE.BoxGeometry(1.5, .02, 26), PLM.clone()), body = new THREE.Mesh(K.at(K.plate(1.5, 1.15, .14, .3, .05), 0, 0, 0, -Math.PI / 2), hullM); body.castShadow = true; scene.add(body); lane.visible = body.visible = false; scene.add(lane); COS.plates.push({ lane, body, on: false }); }
  function plate(x, z0 = player.z - 15) { const q = COS.plates.find(o => !o.on); if (!q) return; Object.assign(q, { on: true, t: 0, x, z: z0, hit: false }); q.lane.position.set(x, .035, z0 + 13); q.lane.visible = true; SFX.warn(false); }
  function platesTick(dt) { for (const q of COS.plates) { if (!q.on) continue; q.t += dt;
    if (q.t < .85) { q.lane.material.opacity = .18 + .3 * Math.abs(Math.sin(q.t * 13)); continue; }
    q.body.visible = true; q.lane.material.opacity = .14; q.z += COW.plateV * dt; q.body.position.set(q.x, .85 + Math.abs(Math.sin(q.t * 9)) * .55, q.z); q.body.rotation.set(q.t * 11, q.t * 3, q.t * 5);
    if (!q.hit && Math.abs(player.x - q.x) < .95 && Math.abs(player.z - q.z) < .8 && player.state !== 'dodge') { q.hit = true; if (hurtPlayer(12, 0, 1.2)) SFX.clang(); }
    for (const e of enemies) if (e.alive && !e.plated && Math.abs(e.x - q.x) < 1 && Math.abs(e.z - q.z) < .9) { e.plated = true; after(() => { e.plated = false; }, 900); damageEnemy(e, 22, 0, COW.throwV * .8, 2.6, 'body'); SFX.clang(); }
    if (q.t > 2.7) { q.on = false; q.lane.visible = q.body.visible = false; } } }
  function windTick(dt) {
    const run = COS.run && COS.run.on;
    if (W.phase === 'calm' && W.on && !run) { W.next -= dt; if (W.next <= 0) gust(); }
    else if (W.phase !== 'calm') { W.t += dt; if (W.phase === 'warn' && W.t > COW.warn) { W.phase = 'blow'; W.t = 0; SFX.rumble(1.8); noise(COW.blow + .4, .7, 360); noise(COW.blow, .22, 1500, 'bandpass', null, .7); shake(.35); if (COS.onBlow) COS.onBlow(W.n); }
      else if (W.phase === 'blow' && W.t > COW.blow) { W.phase = 'calm'; W.next = span() ? COW.spanEvery : COW.every; for (const e of enemies) e.blown = false; } }
    COS.k = damp(COS.k, run ? .8 : W.phase === 'blow' ? 1 : W.phase === 'warn' ? .28 : W.on ? .1 : .05, W.phase === 'blow' ? 7 : 3, dt); const k = COS.k; S.storm = k > .3;
    // the grit
    const c = camera.position, v = 5 + k * 30, L_ = .15 + k * 1.5; streaks.material.opacity = Math.min(.75, .05 + k * .6);
    for (let i = 0; i < SN; i++) { const o = i * 6; let x = sp_[o] + dt * v * .1, y = sp_[o + 1], z = sp_[o + 2] + dt * v; if (z > c.z + 18) { z -= 36; x = c.x + rnd(-14, 14); y = rnd(.05, 5); } else if (z < c.z - 18) z += 36; if (x > c.x + 14) x -= 28; else if (x < c.x - 14) x += 28; sp_[o] = x; sp_[o + 1] = y; sp_[o + 2] = z; sp_[o + 3] = x - L_ * .1; sp_[o + 4] = y; sp_[o + 5] = z - L_; }
    sg.attributes.position.needsUpdate = true;
    if (!blowing()) return;
    if (Math.random() < dt * 9 * k) puff(player.x + rnd(-6, 6), 1.1, player.z - rnd(1, 9), 0xb89066, 1, 1.7, .9, .4);
    // her: leaned on, never lifted
    const p = player, safe = sheltered(p); if (!run && !COS.scene && !p.vault && !['ragdoll', 'down', 'dodge'].includes(p.state) && !safe) { moveCircle(p, 0, (span() ? COW.spanPush : COW.push) * k * dt, .38); if (span()) { COS.caughtT = (COS.caughtT || 0) + dt; G.shake = Math.max(G.shake, .12); if (COS.caughtT > .5 && !COS.beats.caughtSay) { COS.beats.caughtSay = 1; hint('Too strong to walk into · wait it out behind a plate', 4); } } }
    if (span() && safe && !COS.beats.safeSay && W.phase === 'blow') { COS.beats.safeSay = 1; say('It goes round me on both sides. I could reach out and touch it.'); }
    // them: on their feet they give ground; off their feet they go
    for (const e of enemies) { if (!e.alive || e.wake > 9 || e.z > p.z + 20) continue; const big = e.T.poise, sail = e.shieldUp && !sheltered(e), off = e.y > .05 || e.state === 'stagger' || e.thrown || sail; if (e.fell) continue;
      if (sail && !e.blown) { shieldCheck({ ...e, yaw: Math.atan2(p.x - e.x, p.z - e.z), h: e.h, T: e.T, shieldUp: true, shieldM: e.shieldM }, 0, 'shove'); e.shieldUp = false; if (!COS.beats.sail) { COS.beats.sail = 1; after(() => say('He brought a door to a windstorm.'), 600); } }
      if (off && !e.blown && !e.chg) { e.blown = true; e.thrown = true; e.vz = Math.max(e.vz, 0) + COW.throwV; e.vy = Math.max(e.vy, big ? 2.6 : 3.2); e.y = Math.max(e.y, .02); if (e.alive) { e.state = 'stagger'; e.st = -.9; } puff(e.x, .4, e.z, DUST, 6, 1, .9, .7); shake(.25); SFX.whiff(true);
        if (COS.onThrown) COS.onThrown(e); damageEnemy(e, big ? 26 : 14, 0, 0, 0, 'body'); }
      else if (!off && !big && !sheltered(e)) moveCircle(e, 0, COW.push * .75 * k * dt, .36); }
    for (const c_ of crates) if (Math.abs(c_.z - p.z) < 26 && !sheltered(c_)) { c_.vz = Math.max(c_.vz, COW.crateV * k); if (!c_.hitT || G.t > c_.hitT) if (Math.hypot(c_.vx, c_.vz) > 5 && Math.abs(c_.x - p.x) < c_.s / 2 + .4 && Math.abs(c_.z - p.z) < c_.s / 2 + .45) { c_.hitT = G.t + 1; hurtPlayer(8, 0, 1); c_.vx = (Math.sign(c_.x - p.x) || 1) * 4; } }
    for (const h of ragdolls) if (h !== p.h && h.rd && h.rd.on) { h.rd.sleep = false; h.rd.still = 0; for (const q of h.rd.list) if (q.p.z - q.o.z < 7 / 120) q.o.z -= 34 * k * dt / 120; }
  }

  // off the side of the span: they're clipped on, everybody out here is, but they're out of the fight
  function overTick(dt) { for (const e of enemies) { if (e.fell) { const f = e.fell; f.t += dt; f.vy -= 11 * dt; f.y = Math.max(f.y + f.vy * dt, -7 - f.r); f.x += f.vx * dt * (f.t < .9 ? 1 : 0); if (f.t > .9) f.sw += dt; e.vx = e.vz = e.vy = 0; e.y = 0; const R_ = e.h.root; R_.visible = true; R_.position.set(f.x + Math.sin(f.sw * 2.1) * .5, f.y, f.z); R_.rotation.set(f.t < .9 ? f.t * 4 : Math.sin(f.sw * 2.1) * .3, e.yaw, 0); if (e.bar) e.bar.g.visible = false; if (f.y <= -7 - f.r && !f.clip) { f.clip = 1; SFX.clang(); } continue; }
      if (!e.alive || e.z > -57 || e.z < -73.4 || Math.abs(e.x) < 2.9 || !(e.y > .05 || e.thrown || e.state === 'stagger') || Math.sign(e.vx) !== Math.sign(e.x) || Math.abs(e.vx) < 2.6) continue;
      e.fell = { t: 0, x: e.x, y: e.y, z: e.z, vx: Math.sign(e.x) * Math.max(4, Math.abs(e.vx)), vy: 2, r: rnd(0, 2), sw: 0 }; damageEnemy(e, 999, 0, 0, 0, 'fall'); if (e.h.rd && e.h.rd.on) rdEnd(e.h); SFX.whiff(true); if (!COS.beats.over_) { COS.beats.over_ = 1; after(() => say('Over the side. He\'s clipped on. Everybody out here is clipped on. It\'ll hurt his pride and one shoulder.'), 700); } } }
  // over her shoulder, not through her: when whoever she's fighting stands dead behind her in the picture, the camera eases round to one side
  let orbit = 1; function shoulderTick(dt) { if (COS.scene || G.ride || G.cut || (COS.run && COS.run.on) || G.t - lastLook < 1.4) return; let e = null, bd = 5.5; for (const q of enemies) { if (!q.alive) continue; const d = Math.hypot(q.x - player.x, q.z - player.z); if (d < bd) { bd = d; e = q; } } if (!e) return;
    const off = angDiff(Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw)), Math.atan2(e.x - player.x, e.z - player.z)), want = .42; if (Math.abs(off) > want) return; if (Math.abs(off) > .06) orbit = Math.sign(off); camYaw -= orbit * (want - Math.abs(off)) * 1.5 * dt; }
  // she leans into it, or on it
  function leanTick() { const p = player; if (COS.scene || !p.h.parts || !p.h.parts.spine || !['idle', 'run', 'pant', 'skid'].includes(p.state)) return; const k = blowing() && !sheltered(p) ? COS.k : W.phase === 'warn' ? COS.k * .4 : 0; COS.lean = damp(COS.lean || 0, k, 8, 1 / 60); if (COS.lean < .01) return; const f = COS.run && COS.run.on ? .1 : .34; p.h.parts.spine.rotation.x += -Math.cos(p.yaw) * f * COS.lean; p.h.parts.spine.rotation.z += Math.sin(p.yaw) * f * COS.lean; }
  const beaconReset = () => { const b = COS.beacon; b.t = -1; b.b.on = false; b.sh.visible = false; b.g.rotation.z = 0; b.g.position.y = 0; };
  function beaconHit() { const b = COS.beacon; if (b.t >= 0) return; b.t = 0; strike(12.4, -47.6); COS.strikes.find(q => q.on && q.x === 12.4).t = .55; }
  function beaconTick(dt) { const b = COS.beacon; if (b.t < 0 || b.t > 9) return; const u0 = b.t; b.t += dt; if (b.t < .7) return; if (u0 < .7) { b.sh.visible = true; SFX.warn(true); SFX.rumble(1.6); spark(12.4, 3, -47.6, 0xffc070, 20, 7); if (!COS.beats.mast) { COS.beats.mast = 1; hint('The mast is coming down · get out from under it', 3); } }
    const u = clamp((b.t - .7) / 1.5, 0, 1); b.g.rotation.z = Math.PI / 2 * u * u * u; b.g.position.y = .3 * u; b.sh.material.opacity = .15 + .35 * Math.abs(Math.sin(b.t * 12));
    if (u >= 1) { b.t = 99; b.sh.visible = false; b.b.on = true; SFX.big(); SFX.clang(); SFX.rumble(1.4); shake(.9); hitstop(.06); for (let x = -3; x < 12; x += 1.8) puff(x, .2, -47.6, DUST, 5, 1.5, 1.3, .7); debris(4, .6, -47.6, 12);
      const under = o => o.x > -4.2 && o.x < 12.6 && Math.abs(o.z + 47.6) < 1.05; if (under(player)) { hurtPlayer(20, 0, 1); player.z = -47.6 + (player.z > -47.6 ? 1.1 : -1.1); } for (const e of enemies) if (e.alive && under(e)) { damageEnemy(e, 60, 0, Math.sign(e.z + 47.6) * 5 || 5, 2.6, 'slam'); e.z = -47.6 + (Math.sign(e.z + 47.6) || 1) * 1.1; } stepClear(player); } }

  // ---------------------------------------------------------------- lightning: a ring on the ground says where, then it's there
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(), bm = new THREE.MeshBasicMaterial({ color: C(0xffffff).multiplyScalar(3.2), fog: false }); let x = 0, z = 0; for (let y = 0; y < 60; y += 5) { const nx = y ? x + rnd(-1.6, 1.6) : 0, nz = y ? z + rnd(-1.2, 1.2) : 0, b = new THREE.Mesh(new THREE.CylinderGeometry(.05 + y * .002, .05 + y * .002, Math.hypot(nx - x, 5, nz - z) + .1, 5), bm); b.position.set((x + nx) / 2, y + 2.5, (z + nz) / 2); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx - x, 5, nz - z).normalize()); g.add(b); x = nx; z = nz; }
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.62, 1.8, 36), new THREE.MeshBasicMaterial({ color: 0xbfe4ff, transparent: true, opacity: .9, depthWrite: false })), fill = new THREE.Mesh(new THREE.CircleGeometry(1.62, 30), new THREE.MeshBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: .35, depthWrite: false }));
    for (const m of [ring, fill]) { m.rotation.x = -Math.PI / 2; m.position.y = .05; m.visible = false; scene.add(m); } g.visible = false; scene.add(g); COS.strikes.push({ g, ring, fill, on: false }); }
  function strike(x, z) { const q = COS.strikes.find(o => !o.on); if (!q) return; Object.assign(q, { on: true, t: 0, x, z, done: false }); for (const m of [q.ring, q.fill]) { m.visible = true; m.position.x = x; m.position.z = z; } tone(1200, 1.1, 'square', .012, 900); }
  function strikesTick(dt) { for (const q of COS.strikes) { if (!q.on) continue; q.t += dt; const T = 1.25, u = Math.min(1, q.t / T); q.fill.scale.setScalar(Math.max(.02, u)); q.ring.material.opacity = .5 + .5 * Math.abs(Math.sin(q.t * 14));
    if (u < 1) continue;
    if (!q.done) { q.done = true; q.ring.visible = q.fill.visible = false; q.g.visible = true; q.g.position.set(q.x, 0, q.z); q.g.rotation.y = rnd(0, 6); S.flash = .3; SFX.thunder(); shake(.55); spark(q.x, .3, q.z, 0xcfeaff, 16, 7); puff(q.x, .2, q.z, 0x8a8078, 5, 1.4, 1.2, .8);
      const dp = Math.hypot(player.x - q.x, player.z - q.z); if (dp < 1.75 && !COS.beats.duelOver) hurtPlayer(12, (player.x - q.x) / (dp || 1), (player.z - q.z) / (dp || 1));
      for (const e of enemies) { const d = Math.hypot(e.x - q.x, e.z - q.z); if (e.alive && d < 2) { damageEnemy(e, 32, (e.x - q.x) * 3, (e.z - q.z) * 3, 1.6, 'slam'); if (!COS.beats.lit) { COS.beats.lit = 1; say('The sky picks a side. It won\'t last.'); } } } }
    q.g.visible = q.t < T + .07 || (q.t > T + .11 && q.t < T + .17); if (q.t > T + .3) { q.on = false; q.g.visible = false; } } }

  // ---------------------------------------------------------------- one control at a time, when it's needed
  const coachEl = document.createElement('div'); coachEl.id = 'coach'; coachEl.hidden = true; ($('hud') || document.body).appendChild(coachEl); let CC = null;
  function coach(id, key, text, btn, done, secs = 9) { if (COS.beats['c-' + id]) return; COS.beats['c-' + id] = 1; coachOff(); hintEl.classList.remove('on'); CC = { id, btn, done, t: secs }; coachEl.innerHTML = `<b>${key}</b><span>${text}</span>`; coachEl.hidden = false; if (btn && $(btn)) $(btn).classList.add('call'); }
  function coachOff() { if (!CC) return; if (CC.btn && $(CC.btn)) $(CC.btn).classList.remove('call'); CC = null; coachEl.hidden = true; }
  const did = { atk: 0, sh: 0, heavy: 0, dg: 0 }; let lastSt = '';
  function coachTick(dt) { const st = player.state; if (st !== lastSt) { if (['jab', 'cross', 'knee'].includes(st)) did.atk++; if (st === 'shove' || st === 'throw') did.sh++; if (st === 'heavy') did.heavy++; if (st === 'dodge' || st === 'counter') did.dg++; lastSt = st; }
    if (CC) { CC.t -= dt; if (CC.done() || CC.t <= 0) coachOff(); } }

  // ---------------------------------------------------------------- Fletcher, ahead of her the whole way with the core on his back
  const FT = ENEMY_TYPES.boss, F = COS.fletcher = { h: humanoid({ suit: FT.suit, trim: FT.trim, visor: FT.visor, weapon: FT.weapon, scale: FT.scale, kind: 'work', stripe: 0xd8b020 }), x: 1.2, z: -10.6, yaw: 0, tx: 1.2, tz: -10.6, v: 2.6, speed: 0, phase: 0, on: true };
  F.h.wk = FT.weapon; GANNET.look(F.h, 'boss', 0); const coreM = () => { const g = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .42, 16), coreM_); g.add(c); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: C(0x3fc8e8), transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); h.scale.setScalar(1.25); g.add(h); for (const y of [-.1, .04, .16]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.165, .014, 5, 16), K.MAT.dark); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); } } box(.44, .1, .38, M.beam, 0, -.24, 0, g); box(.44, .1, .38, M.beam, 0, .24, 0, g); for (const sx of [-.19, .19]) box(.05, .5, .06, M.beam, sx, 0, .16, g); for (const sx of [-.19, .19]) box(.05, .5, .06, M.beam, sx, 0, -.16, g); return g; };
  { const c = coreM(); c.position.set(0, .28, -.4); F.h.parts.spine.add(c); F.core = c; }
  const send = (x, z, v = 3) => { F.tx = x; F.tz = z; F.v = v; }, put = (x, z) => { F.x = F.tx = x; F.z = F.tz = z; };
  function fletcherTick(dt) { F.h.root.visible = F.on; if (!F.on) return; const dx = F.tx - F.x, dz = F.tz - F.z, d = Math.hypot(dx, dz), go = d > .15; if (go) { const s = Math.min(d, F.v * dt); F.x += dx / d * s; F.z += dz / d * s; }
    F.yaw += angDiff(F.yaw, go ? Math.atan2(dx, dz) : Math.atan2(player.x - F.x, player.z - F.z)) * Math.min(1, dt * 5); F.speed = damp(F.speed, go ? F.v : 0, 8, dt); F.phase += dt * strideRate(F.speed);
    F.h.root.position.set(F.x, 0, F.z); F.h.root.rotation.y = F.yaw; F.h.pose(poseFor({ state: 'idle', t: G.t, phase: F.phase, speed: F.speed, guard: false, k: 0, since: 9, h: F.h }), 12, dt); }
  // the Gannet, going home with him: a dark hull and a row of lamps, up out of the dust past the yard
  const gannet = new THREE.Group(); { box(5, 2.6, 13, darkM, 0, 0, 0, gannet); box(3.4, 1.6, 3.4, darkM, 0, 2, -3.4, gannet); box(8.6, .6, 3, darkM, 0, .4, 3.4, gannet); for (let i = 0; i < 4; i++) box(.1, .3, .6, M.stripAmber, 2.56, .4, -4 + i * 2.4, gannet); for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(.8, 5, 10), S.skFlame.material); f.rotation.x = Math.PI; f.position.set(sx * 3.6, -2.6, 3.4); gannet.add(f); } gannet.visible = false; scene.add(gannet); }
  function gannetTick(dt) { if (COS.gt === undefined) return; COS.gt += dt; const t = COS.gt; gannet.visible = t < 16; gannet.position.set(-30 + t * .8, -3 + t * t * .35, 6 + t * 1.6); gannet.rotation.set(-.12, .5, Math.sin(t * 1.4) * .08); }
  const core = coreM(); core.position.set(3.2, .5, -94); core.visible = false; scene.add(core);
  const coreL = new THREE.PointLight(0x5fe8ff, 0, 7, 1.6); coreL.position.set(3.2, 1.1, -94); scene.add(coreL);
  USES.push({ id: 'co-core', x: 3.2, z: -94, r: 2, can: () => COS.down && !COS.run && G.input, use: () => runStart() });

  // everyone who turns up here is one of Fletcher's. The plate men carry a real piece of hull, with the bird on it
  const spawn0 = spawnEnemy; spawnEnemy = (t, x, z, yaw) => { const e = GANNET.dress(spawn0(t, x, z, yaw)); if (e.shieldM) { const m = e.shieldM; for (const c of m.children.slice()) m.remove(c); m.geometry = K.plate(.88, 1.42, .1, .3, .05); m.material = K.MAT.steel; const b = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), GANNET.mats().bird); b.position.set(0, .12, .085); b.rotation.x = -.02; m.add(b); for (const y of [-.4, .42]) m.add(new THREE.Mesh(K.bar(.84, .06, .05, 0, y, -.05), K.MAT.rust)); m.castShadow = true; } return e; };
  ENEMY_TYPES.rivalPlate = { ...ENEMY_TYPES.rival, hp: 58, speed: 2.5, shield: true, scale: 1.08 }; // carries a hull plate in front of him, which is a sail
  let wave = 0, waveT = 0;

  // ---------------------------------------------------------------- 1 · on the ground, with a bar coming down
  const live = () => enemies.filter(e => e.alive).length;
  E({ id: 'co-knock', trigger: () => true, cp: { x: 0, z: -3 },
    spawn() { const again = COS.beats.woke; const a = spawnEnemy('rival', 0, again ? -7 : -3.95, 0); a.wake = again ? .4 : 0; a.flank = 0; if (!again) { a.state = 'windup'; a.st = .26; COS.first = a; }
      const b = spawnEnemy('rival', -4.6, -8.8); b.wake = 3.2; const c = spawnEnemy('rival', 4.8, -9.6); c.wake = 5.6; put(1.2, -10.6); F.on = true; COS.gone = false; },
    start() { G.musicForce = 'fight'; G.callout = G.enc; G.crateQuip = G.wallQuip = true; COS.wzT = -400; },
    clear() { G.musicForce = null; send(0, -36, 3.4); COS.goal = { x: 0, z: -24 }; objective('Fletcher has the core · after him');
      say(L('NOOR~', 'Tender. That black line on the horizon isn\'t the horizon.'), L('NOOR~', 'It\'s the storm wall. When it gets to me I\'m lifting, core or no core. You or no you.'), 'Noor is nineteen. She doesn\'t like me. She\'s allowed.');
      hint(COARSE && !GP_ON() ? 'Left thumb moves · drag the right side to look' : `${KEY.move} · ${KEY.look}`, 5); } });
  // time stops with the bar over her head until she does something about it
  function freeze() { const e = COS.first; if (!e || COS.beats.woke) return; if (e.state === 'windup' && e.alive && !['counter', 'jab', 'cross', 'knee', 'shove', 'throw', 'dodge', 'charging'].includes(player.state)) {
      e.st = Math.min(e.st, .43); G.slowmo = .7; G.slowK = .045; player.x = 0; player.z = -2; player.vx = player.vz = 0; player.yaw = Math.PI; if (Math.floor(((COS.fz || 0) + 1 / 60) / .95) > Math.floor((COS.fz || 0) / .95)) { tone(54, .16, 'sine', .2, 38); after(() => tone(48, .14, 'sine', .12, 36), 9); } /* her pulse */ COS.fz = (COS.fz || 0) + 1 / 60; G.ride = { p: [1.25 - Math.min(.25, COS.fz * .03), 1.02, -.62 - Math.min(.35, COS.fz * .04)], l: [-.12, 1.42, -3.9] }; coach('dodge', KEY.dg, 'slip it and take the bar off him', 'bD', () => COS.beats.woke, 99); return; }
    COS.beats.woke = 1; G.slowmo = 0; if (G.ride) { camPos.set(...G.ride.p); G.ride = null; } send(.4, -20, 2.5); objective('Get up. Get them off you.');
    say(L('FLETCHER!', 'Leave her. Bring the core. The Gannet won\'t sit in this weather for any of you.'), 'Captain Fletcher, of the salvage tug Gannet. That\'s my core on his back.');
    after(() => coach('strike', KEY.atk, 'tap it to chain: jab, cross, knee', 'bA', () => did.atk >= 3, 10), 1500); }

  // ---------------------------------------------------------------- 2 · the wreck: what the wind does
  E({ id: 'co-wreck', trigger: () => player.z < -16.2, cp: { x: 0, z: -14.8 },
    spawn() { wave = 0; crateHome(CR.wreck); W.phase = 'calm'; windOn(COS.beats.wreck ? 2.6 : 1.3); spawnEnemy('rival', -2.2, -28.8).wake = .2; spawnEnemy('rival', .4, -29.6).wake = .5; spawnEnemy('rival', 2.4, -25.8).wake = 2.6; put(0, -37); F.on = true; },
    start() { COS.goal = null; COS.beats.wreck = 1; G.musicForce = 'fight'; COS.wzT = -330; COS.darkT = .3; objective('Through the wreck'); say(L('CREW!', 'She\'s in the hull! Hold her there!'), 'Something behind them starts to howl.');
      COS.onBlow = n => { if (!COS.beats.blew) { COS.beats.blew = 1; say('The wind comes down the hull like a train and takes their crates with it. Then it takes them.', L('NOOR~', 'Gusts off the wall. Anyone who isn\'t standing properly is leaving. Stand properly.')); } };
      COS.onWarn = () => { if (COS.beats.blew && live()) coach('shove', KEY.sh, 'shove him as it blows', 'bS', () => did.sh > 0 && W.phase === 'calm', 8); };
      COS.onThrown = () => { if (!COS.beats.thrown && COS.beats.blew) { COS.beats.thrown = 1; after(() => say('I only push. The coast does the rest.'), 700); } }; },
    clear() { G.musicForce = null; COS.goal = { x: 0, z: -41 }; objective('After Fletcher'); send(3, -53, 3.6); W.next = Math.max(W.next, 5); COS.wzT = -270;
      say(countLine(this.c0, G.count), L('NOOR~', 'It\'s moved. It wasn\'t supposed to move that fast.')); } });

  // ---------------------------------------------------------------- 3 · the yard: her and the wind against all of them
  E({ id: 'co-yard', trigger: () => player.z < -39, cp: { x: 0, z: -37 },
    spawn() { wave = 0; beaconReset(); crateHome(CR.yard); W.phase = 'calm'; windOn(5); spawnEnemy('rival', -5, -51.5).wake = .3; spawnEnemy('rival', 4.4, -49).wake = .7; spawnEnemy('rivalPlate', .4, -52).wake = 1.1; spawnEnemy('rivalGun', 8.6, -54).wake = 1.5; put(2, -53.6); F.on = true; send(0, -84, 2.6); },
    start() { COS.goal = null; G.musicForce = 'fight'; COS.wzT = -215; COS.darkT = .5; objective('The Gannet\'s crew'); say(L('FLETCHER!', 'You\'re one convict with a bent bar! Somebody sit on her!'), 'I have a bent bar, two acid pools and a hurricane. I\'ve had worse mornings.');
      COS.onWarn = n => { if (!COS.beats.cover) { COS.beats.cover = 1; hint('Wind coming · get behind something, or use it', 4); } if (live() > 1) after(() => { if (live()) plate(clamp(player.x + rnd(-2.5, 2.5), -12, 12)); }, 900); }; COS.onBlow = null; },
    clear() { G.musicForce = null; COS.goal = { x: 0, z: -59 }; objective('Over the span · after Fletcher'); put(0, -84); COS.wzT = -190; COS.darkT = .62; W.next = Math.max(W.next, 4);
      say(countLine(this.c0, G.count), L('TENDER', 'How long, Noor?'), L('NOOR~', 'Stop asking me how long and get it.')); } });

  // ---------------------------------------------------------------- 3b · the span: red light, green light, with somebody shooting
  E({ id: 'co-span', trigger: () => player.z < -57.6, cp: { x: 0, z: -54.6 },
    spawn() { wave = 0; W.phase = 'calm'; windOn(1.4); put(0, -88); F.on = true; COS.caughtT = 0; const g = spawnEnemy('rivalGun', 2.6, -76.2); g.wake = 1.6; g.hold = [2.6, -76.2]; spawnEnemy('rival', .6, -71.6).wake = 1.8; spawnEnemy('rivalPlate', -1, -73).wake = 5; },
    start() { G.musicForce = 'fight'; COS.wzT = -168; COS.darkT = .7; COS.goal = { x: 0, z: -77 }; objective('Cross between gusts'); COS.onBlow = COS.onThrown = null;
      COS.onWarn = () => { if (span()) coach('cover', 'COVER', 'get behind a plate before it blows', null, () => W.phase === 'calm', 4); };
      say(L('NOOR~', 'You\'re on the span? Nobody goes on the span in a blow. That\'s why there\'s a span and no crew.')); },
    clear() { G.musicForce = null; COS.goal = { x: 0, z: -80 }; objective('Fletcher · out on the edge'); COS.wzT = -160; COS.darkT = .74; W.next = Math.max(W.next, 3); say(L('NOOR~', 'I can see it from the pad now. I can see it from everywhere now.')); } });

  // ---------------------------------------------------------------- 4 · Fletcher, with the sky behind him
  let B = null, ltT = 6;
  E({ id: 'co-fletcher', trigger: () => player.z < -77.5, cp: { x: 0, z: -77 },
    spawn() { F.on = false; F.h.root.visible = false; B = COS.boss = spawnEnemy('boss', 0, -88.5, 0); COS.tries = (COS.tries || 0) + 1; const ease = Math.max(.5, 1 - (COS.tries - 1) * .22), hp = Math.round(300 * ease); B.T = { ...B.T, hp, dmg: Math.round(15 * ease), windup: .95 }; B.hp = hp; COS.ease = ease; /* he tires: every time she gets up again there's less of him left */ B.wake = COS.beats.duel ? .8 : 2.6; B.chT = 5; COS.half = false; ltT = 7; W.phase = 'calm'; windOn(9); core.visible = true; COS.down = false; },
    start() { COS.goal = null; hush(); G.musicForce = 'fight'; COS.wzT = -146; COS.darkT = .8; objective('Fletcher'); COS.onWarn = COS.onBlow = null;
      if (!COS.beats.duel) { COS.beats.duel = 1; COS.scene = 'reveal'; COS.st = 0; G.input = false; coachOff(); }
      say(L('FLETCHER!', 'Three hundred years that core\'s been lying here. You think it cares who carries it out?'), 'Twice my weight, and he\'s planted like a gatepost. I can\'t throw that.', 'Not by myself.');
      COS.onWarn = () => { if (B.alive) coach('heavy', 'HOLD ' + KEY.atk, 'stagger him, let the wind have him', 'bA', () => COS.beats.flung, 9); };
      COS.onThrown = e => { if (e === B) { G.slowmo = Math.max(G.slowmo, .8); G.slowK = .3; } if (e === B && !COS.beats.flung) { COS.beats.flung = 1; after(() => say('One point one g, a hundred and thirty kilos, and he goes like washing.'), 500); } }; },
    clear() { G.musicForce = null; COS.down = true; COS.beats.duelOver = 1; player.hp = Math.max(player.hp, 70); COS.goal = { x: 3.2, z: -94 }; windOff(); objective('Take the core'); COS.wzT = -132; COS.darkT = .9; coach('use', KEY.use, 'take the core', 'bU', () => !!COS.run, 40);
      say(L('FLETCHER!', '...Take it, then. See how far it gets you.'), 'He\'s breathing. I check. I always check.', L('NOOR~', 'Tender? Tender, it\'s jumped the ridge. Tender!')); } });
  function duelTick(dt) { if (B && !B.alive && !B.ended && COS.beats.duel && !COS.run) { B.ended = true; G.slowmo = 1.1; G.slowK = .22; SFX.big(); shake(.4); }
    if (!B || !B.alive || !G.enc || G.enc.id !== 'co-fletcher' || COS.scene) return;
    chargeAI(B, dt); if (W.phase === 'blow' && B.state === 'idle' && !B.chg) B.wake = Math.max(B.wake, .15); // he plants himself and waits it out: the opening
    if (!COS.half && B.hp < B.T.hp * .5) { COS.half = true; queue.length = 0; B.T = { ...B.T, speed: 2.9, windup: .8 }; SFX.warn(true); shake(.3); ltT = 1.2; for (const [x, w] of [[-7, .4], [7, 1]]) { const m = spawnEnemy('rival', x, -79); m.wake = w; m.hp = 24; m.T = { ...m.T, dmg: 8 }; } if (!COS.beats.door) { COS.beats.door = 1;
      say(L('FLETCHER!', 'I know that stance. That\'s Cordon.'), L('FLETCHER!', 'You\'re her. You\'re the one who shut the door.'), 'Everybody on this coast has a name for me. That\'s the one that fits.'); } }
    ltT -= dt; if (ltT <= 0) { ltT = (COS.half ? rnd(3, 4.2) : rnd(4.4, 6)) / COS.ease; strike(clamp(player.x + player.vx * .5, -11, 11), clamp(player.z + player.vz * .5, -97, -75)); if (!COS.beats.ring) { COS.beats.ring = 1; hint('Lightning · get out of the ring, leave him in it', 4); } } }

  // ---------------------------------------------------------------- 5 · the run: the wall behind her, the skiff ahead
  // frames and hull plate that come down ahead of her, half across the way: a shadow first, then the thing, then something to vault or go round
  for (const [x, z, w] of [[-1.6, -63, 3.8], [1.6, -57.6, 3.8], [-6, -50.4, 6], [5, -39.6, 6], [2, -17.4, 4]]) { const m = new THREE.Mesh(K.piece('truss', w, .85, .7).translate(0, -.42, 0), K.MAT.rust), sh = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.5), new THREE.MeshBasicMaterial({ color: 0xff5a24, transparent: true, opacity: .4, depthWrite: false })), b = { x0: x - w / 2, x1: x + w / 2, z0: z - .35, z1: z + .35, y1: .85, on: false };
    sh.rotation.x = -Math.PI / 2; sh.position.set(x, .04, z); m.position.set(x, 12, z); m.castShadow = true; scene.add(m); m.visible = sh.visible = false; scene.add(sh); blockers.push(b); COS.falls.push({ m, sh, b, x, z, w, t: -1 }); }
  const fallsReset = () => { for (const f of COS.falls) { f.t = -1; f.m.visible = f.sh.visible = false; f.b.on = false; } };
  function runReset() { const R = COS.run; Object.assign(R, { on: true, t: 0, z: -112, dead: false, plateT: 2.2 }); fallsReset(); for (const h of hulls) { h.t = -1; h.place(0); } for (const q of COS.plates) { q.on = false; q.lane.visible = q.body.visible = false; }
    for (const e of enemies.splice(0)) { scene.remove(e.h.root); rdRemove(e.h); if (e.aimLine) scene.remove(e.aimLine); if (e.bar) scene.remove(e.bar.g); }
    const m = spawnEnemy('rival', .5, -43); m.wake = 4; m.hp = 26; const n = spawnEnemy('rival', -1, -27.5); n.wake = 6; n.hp = 26;
    player.yaw = 0; camYaw = Math.PI; camPitch = .2; lastLook = G.t + 1; COS.goal = { x: 0, z: -1 }; objective('RUN · the skiff'); G.musicForce = 'fight'; }
  function runStart() { hush(); core.visible = false; coreL.intensity = 0; coachOff(); COS.run = { on: false }; COS.scene = 'wall'; COS.st = 0; G.input = false; G.checkpoint = { x: 0, z: -91 }; SFX.thunder(); SFX.rumble(4); strike(9.6, -95.4);
    { const c = coreM(); c.position.set(0, .3, -.36); c.scale.setScalar(.8); if (player.h.parts && player.h.parts.spine) player.h.parts.spine.add(c); COS.carry = c; }
    S.skiff.visible = true; S.skiff.position.set(0, 16, 6); say(L('NOOR~', 'I\'m putting down on the pad. I\'m not landing twice. RUN!')); }
  function runTick(dt) { const R = COS.run, p = player; if (!R || !R.on) return;
    if (p.state === 'down') { R.dead = true; return; } if (R.dead) { runReset(); return; }
    R.t += dt; const gap = p.z - R.z; R.z += clamp(COW.runV + (gap - COW.gap) * .16, COW.runMin, COW.runMax) * dt; COS.wz = COS.wzT = R.z; COS.darkT = 1;
    G.barkQuiet = true; G.shake = Math.max(G.shake, .06 + .16 * clamp(1 - gap / 16, 0, 1)); if (p.state !== 'down' && !p.vault) moveCircle(p, 0, 1.35 * dt, .38); // the wind helps
    if (R.t > .5) coach('sprint', KEY.sprint, 'don\'t look back', 'bR', () => p.sprinting && R.t > 2.5, 6);
    if (R.t > 3.2 && !COS.beats.over) { COS.beats.over = 1; hint('Keep sprinting at low wreckage to go straight over it', 4); }
    if (gap < 2.2) { p.hp -= dt * 16; p.lastHurt = G.t; $('flash').style.opacity = .16; setTimeout(() => { $('flash').style.opacity = 0; }, 120); if (!COS.beats.caught) { COS.beats.caught = 1; say('It\'s got my heels. It\'s got my heels.'); } if (p.hp <= 0) { p.hp = 0; playerDown(); return; } }
    R.plateT -= dt; if (R.plateT <= 0 && p.z < -8) { R.plateT = rnd(1.1, 1.7); const lim = p.z > -35 && p.z < -11 ? 3 : p.z < -55 && p.z > -75 ? 2.8 : 11; plate(clamp(p.x + rnd(-2.2, 2.2), -lim, lim), p.z - 11); }
    for (const f of COS.falls) { if (f.t < 0 && p.z > f.z - 12 && p.z < f.z) { f.t = 0; f.sh.visible = f.m.visible = true; SFX.warn(true); } if (f.t < 0 || f.t > 1) continue; const u0 = f.t; f.t += dt / 1.05; const u = Math.min(1, f.t); f.m.position.y = 12 - 11.6 * u * u; f.m.rotation.z = (1 - u) * .7; f.sh.material.opacity = .15 + .4 * u;
      if (u0 < 1 && u >= 1) { f.sh.visible = false; f.m.rotation.z = 0; f.b.on = true; SFX.clang(); SFX.rumble(.6); shake(.5); puff(f.x, .2, f.z, DUST, 10, 1.6, 1.3, .7); debris(f.x, .5, f.z, 8); if (Math.abs(p.x - f.x) < f.w / 2 + .2 && Math.abs(p.z - f.z) < .9) { hurtPlayer(14, 0, 1); p.z = f.z + (p.z > f.z ? .85 : -.85); } stepClear(p); } }
    for (const h of hulls) { if (h.t < 0 && p.z > h.z - 9.5) { h.t = 0; SFX.rumble(1.6); SFX.clang(); noise(1.2, .5, 300); shake(.6); for (let i = 0; i < 4; i++) { puff(rnd(-4, 4), rnd(.5, 5), h.z + rnd(-3, 3), DUST, 4, 1.6, 1.4, .7); spark(rnd(-4, 4), rnd(1, 5), h.z, 0xffc070, 6, 6); } } if (h.t >= 0 && h.t < 4) { h.t += dt; h.place(h.t); } }
    if (!COS.beats.gannet && p.z > -52) { COS.beats.gannet = 1; COS.gt = 0; say(L('NOOR~', 'The Gannet\'s up. She\'s got her captain. Now you.'), L('TENDER', 'Good.')); }
    if (!COS.beats.mid && p.z > -31) { COS.beats.mid = 1; say(L('NOOR~', 'I see you. Behind you, don\'t look behind you.')); }
    if (p.z > -4.2 && Math.abs(p.x) < 5 && p.state !== 'ragdoll') arrive(); }

  // ---------------------------------------------------------------- 6 · the hand
  const N_ = { h: humanoid({ suit: 0x55606a, trim: 0x2c3238, visor: 0xffe0a0, scale: .95, ...crewSuit('NOOR') }) }; N_.h.root.visible = false; scene.add(N_.h.root);
  const hush = () => { queue.length = 0; if (capCur) capT = Math.min(capT, .05); }; // the scene wants the floor
  function arrive() { const R = COS.run; R.on = false; COS.scene = 'hand'; COS.st = 0; COS.wz = Math.min(COS.wz, -34); G.input = false; coachOff(); windOff(); for (const e of enemies) { e.alive = false; e.h.root.visible = false; } for (const f of COS.falls) f.sh.visible = false; for (const q of COS.plates) { q.on = false; q.lane.visible = q.body.visible = false; }
    G.musicForce = 'bridge'; hush(); player.inv = 99; player.sprinting = false; if (!COARSE) G.sprintHeld = false; objective(''); COS.goal = null;
    say('Noor puts a hand out for me. It stops a hand\'s width short of mine.', 'The whole coast is coming down behind me, and she takes one second to think about it.', L('NOOR', '...Get in.'), { fn: () => { COS.took = COS.st; } }, 'She takes my wrist. Not my hand. The way you\'d take cargo.', { fn: lift }); }
  function lift() { S.done = true; COS.scene = 'lift'; COS.st = 0; N_.h.root.visible = false; SFX.rumble(2.5); SAVE.coldOpen = 1; SAVE.onboarded = 1; SAVE.tutDone = 1; saveGame(); try { sessionStorage.setItem('qb-from-flash', MISSION); } catch (e) { }
    say('Fifty days ago I was the most famous soldier in the sky. There\'s a statue. They got the chin wrong.', 'Let me tell you how that went.', { fn: () => { titleDrop(); after(() => { $('fade').classList.add('on'); }, 3600); after(() => { location.hash = 'ox'; }, 5000); } }); }
  // and then, and only then, the name of the game
  function titleDrop() { const d = document.createElement('div'); d.id = 'titleDrop'; d.innerHTML = '<b>The Quiet Between</b>'; document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on')); SFX.big(); tone(55, 3.4, 'sine', .12, 48); tone(110, 3, 'sine', .05, 109); tone(164.8, 3.2, 'sine', .035, 164.8); shake(.25); }
  function sceneTick(dt) { if (!COS.scene) return; COS.st += dt; const t = COS.st, p = player;
    if (COS.scene === 'reveal') { G.ride = { p: [lerp(2.6, 1.5, Math.min(1, t / 2.4)), .55, -82.4 - t * .5], l: [.2, 3.1 + t * .5, -92] }; if (t > 2.3) { COS.scene = null; G.ride = null; G.input = true; camYaw = 0; camPitch = .12; lastLook = G.t; } }
    if (COS.scene === 'wall') { COS.wzT = -112; G.ride = { p: [p.x + 1.7, 1.15, p.z + 4.6 + t * .5], l: [p.x - .6, 3.4 + t * 1.6, p.z - 12] }; p.yaw = Math.PI; if (t > 2.5) { COS.scene = null; G.ride = null; G.input = true; p.x = clamp(p.x, -3, 3); runReset(); camPos.set(p.x, 2.4, p.z - 4.4); } }
    if (COS.scene === 'hand' || COS.scene === 'lift') { const sk = S.skiff.position;
      if (COS.scene === 'hand') { p.x = damp(p.x, 0, 6, dt); p.z = damp(p.z, -.42, 5, dt); p.yaw = 0; p.vx = p.vz = 0; sk.set(Math.sin(G.t * 1.3) * .05, .8 + Math.sin(G.t * 2.1) * .06, 3.6); S.skFlame.visible = true; S.skFlame.scale.setScalar(.22 + Math.random() * .06); COS.wzT = COS.wz = damp(COS.wz, -34, 1.2, dt);
        if (t < 3.4) { G.slowmo = .6; G.slowK = .5; } const reach = clamp(t / .8, 0, 1), got = COS.took ? clamp((t - COS.took) / .35, 0, 1) : 0;
        N_.h.root.visible = true; N_.h.root.position.set(.12, sk.y + .47, sk.z - 2.98 + .05 * (1 - got)); N_.h.root.rotation.y = Math.PI; N_.h.pose(poseFor({ state: 'idle', t: G.t, phase: 0, speed: 0, h: N_.h }), 12, dt); const P = N_.h.parts; N_.h.hips.position.y = .52; P.lLeg.rotation.set(-1.5, .1, 0); P.lKnee.rotation.x = 1.62; P.rLeg.rotation.set(.12, 0, 0); P.rKnee.rotation.x = 1.75; P.spine.rotation.x = .62 + .1 * got; P.lArm.rotation.set(-.82 - .1 * got, 0, .1); P.lFore.rotation.x = lerp(-.62, -.1, got); P.rArm.rotation.set(-.7, 0, -.95); P.rFore.rotation.x = -.9; P.head.rotation.x = -.05; /* down on one knee in the door, holding on to the frame */
        const Q = p.h.parts; Q.rArm.rotation.set(-2.2 * reach, 0, .1); Q.rFore.rotation.x = -.16; Q.head.rotation.x = -.3 * reach;
        G.ride = { p: [2.75 - t * .06, 1.5, -.75 + t * .02], l: [0, 1.72, .12] }; }
      else { COS.wzT = COS.wz = COS.wz + dt * 5; p.h.root.visible = false; sk.y = .8 + t * t * 2.1; sk.x = Math.sin(t * .8) * .6; sk.z = 3.6 + t * .8; S.skiff.rotation.z = Math.sin(t * 1.1) * .07; S.liftT = .5 + 3 * clamp((sk.y - 60) / 120, 0, 1); S.skFlame.visible = true; S.skFlame.scale.setScalar(1.3 + Math.random() * .4);
        G.ride = { p: [7.6, 2.4 + sk.y, sk.z + 9.5], l: [0, sk.y * .985 + .2, sk.z - 3] }; } } }

  // ---------------------------------------------------------------- the frame
  MH.intro = () => { if (typeof MLIGHT !== 'undefined') { MLIGHT.next = 1e9; if (MLIGHT.s) MLIGHT.s.visible = false; } if (S.star) S.star.visible = false; VOICE.gap = 24; /* no gazing at the sky and no small talk on the radio in the middle of this */ if (TERRA.mesh) TERRA.mesh.material.color.setRGB(1.34, 1.2, 1.0); for (const o of scene.children) if (o.isMesh && o.position.y === .008) o.visible = false; if (TERRA.pud) TERRA.pud.length = 0; /* no puddles: it hasn't rained here, it's about to do something worse */ player.x = 0; player.z = -2; player.yaw = Math.PI; camYaw = .42; camPitch = .1; lastLook = G.t + 4; G.input = true; COS.goal = null;
    const c = document.createElement('div'); c.id = 'ffCard'; c.className = 'low'; c.textContent = 'HARBOR · FIFTY DAYS FROM NOW'; document.body.appendChild(c); setTimeout(() => c.remove(), 5200); objective(''); };
  MH.update = dt => { freeze(); coachTick(dt); windTick(dt); lookTick(dt); shoulderTick(dt); leanTick(); overTick(dt); beaconTick(dt); platesTick(dt); gannetTick(dt); strikesTick(dt); duelTick(dt); runTick(dt); fletcherTick(dt); sceneTick(dt);
    const en = G.enc && !G.enc.done ? G.enc.id : ''; for (const e of enemies) if (e.hold && e.alive && e.state !== 'stagger' && !e.thrown) { e.x = damp(e.x, e.hold[0], 3, dt); e.z = damp(e.z, e.hold[1], 3, dt); } // the shooter on the far side stays there
    if (en === 'co-wreck' && !wave && live() <= 1) { wave = 1; W.next = Math.min(W.next, 2.4); spawnEnemy('rivalPlate', .2, -34.4).wake = .3; spawnEnemy('rival', -2.4, -35).wake = .6; say(L('CREW!', 'Get the plate up! Get behind the plate!')); }
    if (en === 'co-yard' && !wave && live() <= 2) { wave = 1; beaconHit(); spawnEnemy('rival', -12.3, -51.6).wake = 1.2; spawnEnemy('rival', 5.6, -54).wake = 1.6; spawnEnemy('rivalPlate', -1.5, -54.8).wake = 2.4; say(L('CREW!', 'Mast! Mast! Get out from under it!')); }
    if (core.visible) { core.rotation.y += dt; core.position.y = .55 + Math.sin(G.t * 2) * .05; coreL.intensity = COS.down ? 8 + 3 * Math.sin(G.t * 5) : 4; }
    if (S.skiff.visible && COS.run && COS.run.on) { const s = S.skiff.position; s.y = damp(s.y, 1, .7, dt); s.x = Math.sin(G.t * 1.3) * .08; s.z = damp(s.z, 3.6, 1, dt); S.skFlame.visible = true; S.skFlame.scale.setScalar(.9 + Math.random() * .2); S.padRing.visible = true; S.padRing.material.opacity = .5 + .4 * Math.sin(G.t * 6); }
    document.body.classList.toggle('cine', !!COS.scene || !COS.beats.woke && G.phase === 'play');
    if (span() && G.t - lastLook > 1.2 && !COS.scene && !(COS.run && COS.run.on)) camPitch = damp(camPitch, .42, 2.6, dt); else if (!span() && camPitch > .3 && G.t - lastLook > 1.2) camPitch = damp(camPitch, .2, 1, dt); // out on the span, look down
    const inWreck = player.z < -11.5 && player.z > -34.5; for (const h of hulls) { h.out.visible = h.t < 4 && (!inWreck || h.t >= 0 || !!COS.scene); h.inn.visible = h.t < 4; const c = camera.position, seeThrough = h.t < 0 && c.z < -11 && c.z > -35 && Math.hypot(c.x, c.y - 2.65) > 4.35; for (const m of h.inn.userData.trim) m.visible = !seeThrough; } // from outside, the frames would stand between her and the camera
    if (!COS.wxT || G.t > COS.wxT) { COS.wxT = G.t + .3; const o = $('obj'); if (o.textContent && COS.beats.wreck) o.dataset.wx = `WALL ${Math.max(0, Math.round((player.z - COS.wz) / 5) * 5)} M`; else delete o.dataset.wx; } };
  const world0 = MH.world, hor0 = ATMO.ground.hor.clone(), top0 = ATMO.ground.top.clone(), fogD = C(0x54443c), horD = C(0x8a6a48), topD = C(0x26211f);
  MH.world = dt => { COS.clear = damp(COS.clear ?? 1, Math.abs(player.z + 65) < 12 ? .08 : 1, 2, dt); (ATMO.mist || []).forEach((m, i) => { m.o = mist0[i] * COS.clear; }); // no ground haze over the drop: it has to look like one
    world0(dt);
    COS.wz = damp(COS.wz, COS.wzT, .55, dt); COS.dark = damp(COS.dark, COS.darkT, .7, dt); const D = COS.dark;
    ATMO.ground.hor.copy(hor0).lerp(horD, D); ATMO.ground.top.copy(top0).lerp(topD, D); ATMO.fog0.copy(ATMO.ground.hor).lerp(fogD, .5 + .32 * D); scene.fog.near = lerp(20, 9, D); scene.fog.far = lerp(135, 74, D); hemi.color.copy(SUN.hd).lerp(SUN.hl, D); hemi.intensity *= lerp(.66, .8, D); keyLight.color.copy(SUN.day).lerp(SUN.late, D); keyLight.intensity = lerp(5.2, 2.1, D);
    wall.position.set(player.x * .6, 0, COS.wz); const fy = TERRA.h ? TERRA.h(0, COS.wz) : 0; for (const w of WL) { w.t.offset.x += dt * w.sp; { const fl = Math.max(0, S.flash || 0) * 4, sun = 1 - D; w.m.material.color.setRGB(1 + sun * 1.02 + fl, 1 + sun * .78 + fl, 1 + sun * .42 + fl); } } // the sun's still on it when it's far off
    for (const q of inner) { q.t -= dt; if (q.t <= 0) { q.t = rnd(.8, 4.2) * (1.3 - D * .7); q.o = rnd(.5, 1); q.s.position.set(rnd(-1, 1) * (90 + Math.abs(player.z - COS.wz) * .8), rnd(24, 105), 9); { const r = rnd(70, 130); q.s.scale.set(r * 1.9, r, 1); } } q.o *= Math.pow(.0025, dt); q.s.material.opacity = q.o * (Math.random() < .25 ? .35 : 1) * .34; }
    for (const f of foot) { f.p += dt * .7; const k = (f.p % 3) / 3; f.s.position.set(f.x, fy + 3 + k * f.r * .42, 2 + Math.sin(f.p + f.x) * 3); f.s.scale.setScalar(f.r * (.6 + k * .7)); f.s.material.opacity = .8 * Math.sin(Math.PI * k); f.s.material.rotation = f.p * .2 * (f.x > 0 ? 1 : -1); }
    const near = clamp((230 - Math.abs(player.z - COS.wz)) / 110, 0, 1); for (const b of banks) { b.m.visible = near > .01; b.m.material.opacity = near; b.t.offset.x += dt * b.sp; b.m.position.y = fy + Math.sin(G.t * .5 + b.i * 2) * 1.6; b.m.scale.y = 1 + Math.sin(G.t * .37 + b.i) * .07; b.m.material.color.setScalar(1 + b.i * .2 + Math.max(0, S.flash || 0) * 4); }
    if (S.lt > 4) S.lt = rnd(2, 4); // more lightning than a normal day
  };
}
