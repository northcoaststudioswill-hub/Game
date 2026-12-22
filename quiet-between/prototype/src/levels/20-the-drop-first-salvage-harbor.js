// ================================================================ THE DROP · FIRST SALVAGE (Harbor)
// Convict salvage under the Lindqvist concession. 1.1 g, corrosive air, filters that wear out, a storm wall on
// the sea, and a rival crew from the tug Gannet who think this coast is theirs. Pay is in hours.
const HBS = { hours: 0, filter: 1, items: [], got: [], drops: [], beats: {}, extract: false };
// salvage: voyage-era, worth hours (both Harbor sites)
const glow = new THREE.MeshStandardMaterial({ color: 0x1a3a40, emissive: 0x5fe8ff, emissiveIntensity: 1.2, roughness: .4, metalness: .6 });
// carry weight: salvage is heavy at 1.1 g; the skiff pad banks what she's carrying
const WEIGHT = { plate: 30, cable: 40, pod: 90, core: 15, filter: 0, coil: 45 };
HBS.carried = []; HBS.load = 0; HBS.banked = 0;
const haulCap = () => ((SAVE.tug || {}).frame ? 180 : 120) + (typeof skillHas === 'function' && skillHas('rigger') ? 20 : 0);
function haulDrop() {
  const C_ = HBS.carried; if (!C_.length) return;
  choose(`Carrying ${HBS.load} / ${haulCap()} kg · drop something?`, [...C_.map(it => ({ text: `${it.name} · ${it.w} kg · ${it.hours} h`, fn: () => {
    HBS.carried = C_.filter(o => o !== it); HBS.load -= it.w; HBS.hours -= it.hours; HBS.got = HBS.got.filter(o => o !== it);
    if (it.g) { it.x = player.x + Math.sin(player.yaw) * 1.2; it.z = player.z + Math.cos(player.yaw) * 1.2; it.g.position.set(it.x, 0, it.z); it.g.visible = true; it.taken = false; }
    else { const n = item('drop' + Math.round(G.t * 100), it.name, it.hours, player.x + Math.sin(player.yaw) * 1.2, player.z + Math.cos(player.yaw) * 1.2, 'cable'); n.w = it.w; }
    SFX.clang(); hint(`Dropped ${it.name} · ${HBS.load} / ${haulCap()} kg`, 3); } })), { text: 'Keep carrying.', fn: () => { } }]);
}
// what each kind of salvage looks like. Only the parts still running glow, so it reads from across the site without being a lamp
const SALV = {};
function salvageLook(g, kind) {
  const S = SALV.m || (SALV.m = { shell: mat(TEX.hull, 0xd8d2c0, .6, .3), dark: mat(null, 0x2a2826, .75, .4), brass: mat(null, 0x9a7038, .45, .6), glass: new THREE.MeshStandardMaterial({ color: 0x5a7674, roughness: .08, metalness: .3, emissive: 0x1c4a50, emissiveIntensity: .3, transparent: true, opacity: .8 }), yel: new THREE.MeshStandardMaterial({ color: 0xf0b818, roughness: .5, metalness: .1, emissive: 0xf0a010, emissiveIntensity: .45 }), cloth: mat(null, 0xc8bca0, 1, 0) });
  const add = (m, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, H = Math.PI / 2;
  if (kind === 'plate') { const q = new THREE.BoxGeometry(1.5, .06, .95, 12, 1, 6), A = q.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), z = A.getZ(i); A.setY(i, A.getY(i) + x * x * .16 + Math.sin(x * 5 + z * 4) * .02); if (z > .46) A.setZ(i, z - .07 * Math.abs(Math.sin(x * 9))); } q.computeVertexNormals();
    add(S.shell, q, 0, .24, 0, .05, 0, .16); for (const x of [-.5, 0, .5]) add(S.dark, boxGeo(.07, .07, .9), x, .19 + x * .16, 0, .05, 0, .16); add(glow, boxGeo(1.36, .035, .035), 0, .37, -.46, 0, 0, .16); add(glow, boxGeo(.035, .035, .5), .7, .5, -.16, 0, 0, .16); add(S.dark, boxGeo(.5, .16, .3), .5, .06, .1, 0, .4, 0); }
  if (kind === 'cable' || kind === 'coil') { for (const s of [-1, 1]) { add(S.brass, new THREE.CylinderGeometry(.5, .5, .06, 22), s * .3, .5, 0, 0, 0, H); add(S.dark, new THREE.TorusGeometry(.5, .035, 5, 24), s * .33, .5, 0, 0, H, 0); } for (let i = 0; i < 6; i++) add(i % 3 === 1 ? glow : S.dark, new THREE.TorusGeometry(.36 + (i % 2) * .02, .05, 6, 20), -.23 + i * .092, .5, 0, 0, H, 0); add(S.dark, new THREE.TorusGeometry(.5, .045, 5, 14, 2), .5, .05, .3, H, 0, .4); }
  if (kind === 'pod') { // a preservation chamber: a cradle, a shell with a window the length of a person, the lid sprung, the lining still in it
    add(S.dark, boxGeo(2.3, .12, .95), 0, .1, 0); for (const x of [-.85, .85]) { add(S.dark, boxGeo(.16, .36, .98), x, .28, 0); add(S.brass, new THREE.TorusGeometry(.49, .04, 6, 24), x * .82, .62, 0, 0, H, 0); }
    add(S.shell, new THREE.CapsuleGeometry(.46, 1.34, 8, 22), 0, .62, 0, 0, 0, H); add(S.dark, new THREE.CapsuleGeometry(.36, 1.02, 6, 18), 0, .74, .02, 0, 0, H).scale.set(1, 1, 1.02); add(S.cloth, new THREE.CapsuleGeometry(.29, .98, 5, 14), 0, .83, .02, 0, 0, H).scale.set(.6, 1, 1); add(S.cloth, new THREE.CapsuleGeometry(.1, .26, 4, 10), -.55, 1, .02, H, 0, 0);
    const lid = new THREE.CylinderGeometry(.47, .47, 1.3, 20, 1, true, -.95, 1.9).rotateZ(H); add(S.glass, lid, .05, .84, -.32, -1.05, 0, 0).material.side = THREE.DoubleSide; for (const z of [-.3, .34]) add(glow, boxGeo(1.1, .03, .03), 0, 1.0, z); for (let i = 0; i < 4; i++) add(i ? S.dark : glow, boxGeo(.07, .07, .03), .62 + i * .1, .5, .47); }
  if (kind === 'core') { add(S.dark, boxGeo(.95, .16, .95), 0, .08, 0); add(S.brass, boxGeo(.7, .12, .7), 0, .22, 0); const c = add(glow, new THREE.CylinderGeometry(.2, .2, .74, 16), 0, .74, 0); c.userData.spin = 1; for (const y of [.42, .74, 1.06]) add(S.dark, new THREE.TorusGeometry(.225, .025, 5, 20), 0, y, 0, H); for (let i = 0; i < 4; i++) add(S.shell, boxGeo(.09, .95, .09), Math.cos(i * H + .785) * .36, .7, Math.sin(i * H + .785) * .36); add(S.brass, new THREE.CylinderGeometry(.42, .42, .1, 8), 0, 1.2, 0); }
  if (kind === 'filter') { add(S.yel, new THREE.CylinderGeometry(.15, .15, .36, 16), 0, .27, 0); for (const y of [.12, .27, .42]) add(S.dark, new THREE.TorusGeometry(.152, .014, 5, 18), 0, y, 0, H); add(S.dark, new THREE.CylinderGeometry(.09, .13, .1, 14), 0, .5, 0); add(S.brass, new THREE.CylinderGeometry(.055, .055, .08, 10), 0, .58, 0); add(S.dark, new THREE.CylinderGeometry(.17, .18, .05, 16), 0, .06, 0); }
}
function item(id, name, hours, x, z, kind) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    salvageLook(g, kind);
    if (kind === 'relic') { const m = box(.22, .22, .22, new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, .5, 0, g); m.userData.spin = 1; m.rotation.set(.6, 0, .6); const pl = new THREE.PointLight(0xffc860, 3, 4, 1.6); pl.position.y = .6; g.add(pl); }
    if ((SAVE.scanner && kind !== 'filter') || (!SAVE.scanner && (kind === 'relic' || kind === 'core') && typeof skillHas === 'function' && skillHas('eye'))) { const beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 14, 6), new THREE.MeshBasicMaterial({ color: 0x5fe8ff, transparent: true, opacity: .35, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); beam.position.y = 7; g.add(beam); }
    const it = { id, name, hours, x, z, kind, g, taken: false, w: WEIGHT[kind] || 0 }; HBS.items.push(it);
    USES.push({ id, get x() { return it.x; }, get z() { return it.z; }, r: kind === 'pod' || kind === 'core' ? 2.3 : 1.7, can: () => !it.taken && G.input, use: () => hbTake(it) });
    return it;
}

if (HB) {
  scene.background.set(0xb3a676); scene.fog.color.set(0xab9f72); scene.fog.near = 20; scene.fog.far = 135;
  hemi.color.set(0xeadba6); hemi.groundColor.set(0x4a4434); hemi.intensity = 1.42; keyLight.color.set(0xfff0c0); keyLight.intensity = .95; playerLight.intensity = 3;
  player.x = 0; player.z = .5; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -2 };
  // the dead coast: grit to the horizon on one side, a sterile sea on the other
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0x3e4b45, roughness: .22, metalness: .55 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(720, -.7, -60); scene.add(sea); HBS.sea = sea; sea.visible = HL || LD; if (LD) sea.position.set(0, -.7, -200);
  if (HL) box(3, .5, 500, mat(null, 0xcfc49a, 1, 0), 21.5, -.35, -60, scene); // salt rime at the waterline
  // the storm wall: weather that crosses an ocean for days
  const wallTex = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(150,140,110,0)'); gr.addColorStop(.25, 'rgba(90,86,74,.85)'); gr.addColorStop(1, 'rgba(36,36,34,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(20,20,18,${rnd(.05, .2)})`; g.fillRect(rnd(0, w), rnd(h * .2, h), rnd(1, 4), rnd(40, 200)); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(180,170,140,${rnd(.04, .12)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(h * .1, h * .45), rnd(30, 90), rnd(10, 30), 0, 0, 7); g.fill(); }
  }, true);
  wallTex.repeat.set(3, 1);
  HBS.stormMat = new THREE.MeshBasicMaterial({ map: wallTex, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false });
  const storm = new THREE.Mesh(new THREE.CylinderGeometry(640, 640, 420, 48, 1, true, -.4, 2.6), HBS.stormMat); storm.position.set(0, 150, -40); scene.add(storm);
  for (const [x, z, s] of [[-140, -90, 60], [-110, -200, 90], [-180, 10, 70], [-90, -320, 120]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(s, s * 1.3, 7), mat(null, 0x4a463a, 1, 0)); c.position.set(x, s * .5, z); scene.add(c); (HBS.peaks = HBS.peaks || []).push(c); }
  // Meridian, a moving point of light when the cloud breaks
  HBS.star = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6e0, fog: false, transparent: true, opacity: 0 })); scene.add(HBS.star);
  // acid rain
  const N = 700, rp = new Float32Array(N * 6); HBS.rain = { N, rp };
  for (let i = 0; i < N; i++) { const x = rnd(-30, 30), y = rnd(0, 22), z = rnd(-40, 10); rp.set([x, y, z, x - .25, y - .9, z], i * 6); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  { const rc = new Float32Array(N * 8); for (let i = 0; i < N; i++) { const a = rnd(.25, .6); rc.set([.85, .82, .64, 0, 1, .97, .8, a], i * 8); } rg.setAttribute('color', new THREE.BufferAttribute(rc, 4)); }
  HBS.rainMesh = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false })); HBS.rainMesh.frustumCulled = false; scene.add(HBS.rainMesh);
  // the Second Opinion's drop skiff on the pad
  const skiff = new THREE.Group(); skiff.position.set(-8.5, 30, 3); scene.add(skiff); HBS.skiff = skiff; player.h.root.visible = false;
  HBS.skFlame = new THREE.Mesh(new THREE.ConeGeometry(1, 3.2, 10), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .8 })); HBS.skFlame.rotation.x = Math.PI; HBS.skFlame.position.y = -1.2; skiff.add(HBS.skFlame);
  box(3.2, 1.4, 4.4, mat(TEX.hull, 0xb0aa8c, .7, .5), 0, 1.2, 0, skiff); box(2.6, .3, 3.6, M.hazard, 0, 2.05, 0, skiff, .6);
  for (const [x, z] of [[-1.3, -1.8], [1.3, -1.8], [-1.3, 1.8], [1.3, 1.8]]) box(.2, .7, .2, M.beam, x, .35, z, skiff);
  blockers.push({ x0: -10.2, x1: -6.8, z0: .7, z1: 5.3 });
  const padRing = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.6, 40), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .55 })); padRing.rotation.x = -Math.PI / 2; padRing.position.set(0, .03, -1); scene.add(padRing); HBS.padRing = padRing;
  $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'SUIT FILTER';
  HBS.insideZ = TF ? -28 : OP ? -30 : ES || FF ? -999 : LD ? -50 : RN ? -44 : -34;
  if (SAVE.spare || loyal('noor') >= 2) item('spare', 'Spare filter', 0, 2.5, -4, 'filter');
}
// ---- Harbor's air: a sky that is blue and white from up high and yellow from the ground, a hazed sun, mist
// lying in layers on the grit, motes drifting on the wind, and the wrecks of a whole landing on the horizon
const ATMO = {};
if (HB) {
  const C = c => new THREE.Color(c);
  ATMO.ground = { top: C(0x857a52), hor: C(scene.fog.color.getHex()), sun: C(0xfff1c8) };
  ATMO.orbit = { top: C(0x9cc0e8), hor: C(0xeef2f4) };
  ATMO.fog0 = scene.fog.color.clone(); ATMO.bg0 = scene.background.clone();
  ATMO.sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.ShaderMaterial({
    uniforms: { top: { value: ATMO.ground.top.clone() }, hor: { value: ATMO.ground.hor.clone() }, sunC: { value: ATMO.ground.sun.clone() }, sun: { value: new THREE.Vector3(-.35, .42, -.84).normalize() }, sunK: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 top, hor, sunC, sun; uniform float sunK; varying vec3 vD;
      void main(){ float y = vD.y; vec3 c = y > 0. ? mix(hor, top, pow(min(1., y * 1.7), .55)) : hor;
        float s = max(0., dot(normalize(vD), sun)); c += sunC * sunK * (pow(s, 5.) * .22 + pow(s, 40.) * .5 + pow(s, 400.) * 1.6);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, side: THREE.BackSide, depthWrite: false, fog: false }));
  ATMO.sky.renderOrder = -10; ATMO.sky.frustumCulled = false; scene.add(ATMO.sky);
  // mist: three soft sheets close to the ground, tiled noise that stays put in the world while it drifts on the wind
  const mistTex = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(24, 80), a = rnd(.12, .3);
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
  });
  ATMO.mist = [[.12, .3, 2.2, .5], [.55, .17, 1.4, .8], [1.05, .09, 1, 1.2]].map(([y, o, rep, sp]) => {
    const t = mistTex.clone(); t.needsUpdate = true; t.repeat.set(rep, rep);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(170, 170), new THREE.MeshBasicMaterial({ map: t, color: 0xcbbb86, transparent: true, opacity: o, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 2; scene.add(m); return { m, t, o, rep, sp };
  });
  // motes: grit and acid droplets hanging in the air around the camera
  const N = 280, mp = new Float32Array(N * 3); for (let i = 0; i < N; i++) mp.set([rnd(-22, 22), rnd(0, 9), rnd(-22, 22)], i * 3);
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const dot = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }, false);
  ATMO.motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: dot, color: 0xeee2b4, size: .09, transparent: true, opacity: .55, depthWrite: false }));
  ATMO.motes.frustumCulled = false; ATMO.mp = mp; scene.add(ATMO.motes);
  // the horizon: wrecks of the landing three centuries back. Spines, ribs, toppled towers, a dish. Flat colour,
  // lighter with distance, so they stack up in layers against the haze.
  ATMO.sil = []; const sh = (h) => new THREE.Color(0x2b281f).lerp(ATMO.ground.hor, h);
  const sil = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => { const d = Math.hypot(x, z), k = clamp((d - 140) / 520, 0, 1) * .4 + .45;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: sh(k), fog: false })); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.renderOrder = -5; scene.add(m); ATMO.sil.push({ m, k }); return m; };
  const spots = HL ? [[-260, -160], [-340, 120], [-200, -420], [-460, -300], [-150, 260], [40, -620], [-560, 40]]
    : LD ? [[-260, -60], [280, -40], [-380, 200], [360, 220], [-200, 380], [150, 420]]
    : [[-260, -160], [300, -220], [-380, 140], [420, 80], [-180, -480], [220, -520], [60, 380]];
  spots.forEach(([x, z], i) => {
    const t = i % 4;
    if (t === 0) { // a colony ship's spine, broken in two, ribs standing out of the grit
      const len = rnd(140, 220), yaw = rnd(0, 3); sil(new THREE.CylinderGeometry(16, 18, len, 10, 1, true), x, 2, z, Math.PI / 2 - .06, yaw, 0);
      for (let r = 0; r < 6; r++) { const a = (r / 5 - .5) * len * .8; sil(new THREE.TorusGeometry(24, 2.2, 4, 12, Math.PI * (Math.random() < .5 ? 1 : rnd(.55, .8))), x + Math.sin(yaw) * a, -3, z + Math.cos(yaw) * a, 0, yaw, 0); }
    } else if (t === 1) { // a tower on its side and another still standing, broken off
      sil(new THREE.BoxGeometry(12, 130, 12), x, 8, z, 0, rnd(0, 3), 1.35); sil(new THREE.BoxGeometry(10, rnd(50, 90), 10), x + 40, 30, z - 30, 0, .3, .05);
      sil(new THREE.BoxGeometry(14, 10, 14), x + 40, 66, z - 30, .3, .3, .4);
    } else if (t === 2) { // a dish that listened for three hundred years and then fell over
      sil(new THREE.SphereGeometry(40, 16, 8, 0, Math.PI * 2, 0, .9), x, 18, z, rnd(.6, 1.1), rnd(0, 3), 0); sil(new THREE.CylinderGeometry(3, 4, 40, 6), x, 14, z, 0, 0, .3);
    } else { // a field of hull plates, tall as buildings, stuck in the ground at angles
      for (let q = 0; q < 5; q++) sil(new THREE.BoxGeometry(rnd(20, 40), rnd(30, 70), 3), x + rnd(-60, 60), 10, z + rnd(-60, 60), rnd(-.3, .3), rnd(0, 3), rnd(-.4, .4));
    }
  });
}
function atmoTick(dt) {
  if (!HB) return;
  const S = HBS, cam = camera.position;
  // coming down: blue-white sky first, curdling to yellow as the skiff drops through the haze
  let hi = 0; if (S.dropT !== undefined) { ATMO.dT = (ATMO.dT || 0) + dt; hi = 1 - clamp(ATMO.dT / 6, 0, 1); }
  if (S.liftT !== undefined && S.liftT > 0) hi = Math.max(hi, clamp((S.liftT - .5) / 3, 0, 1));
  const U = ATMO.sky.material.uniforms; ATMO.sky.position.copy(cam);
  const storm = typeof EVS !== 'undefined' && EVS.stormT > 0 ? 1 : 0;
  U.top.value.copy(ATMO.ground.top).multiplyScalar(1 - .35 * storm).lerp(ATMO.orbit.top, hi); U.hor.value.copy(ATMO.ground.hor).lerp(ATMO.orbit.hor, hi);
  U.sunK.value = (S.noRain ? 1.4 : .8) * (1 - .8 * storm) + hi;
  scene.fog.color.copy(ATMO.fog0).lerp(ATMO.orbit.hor, hi); scene.background.copy(scene.fog.color);
  if (RN && RNS.c && RNS.c.night) { scene.fog.color.multiplyScalar(.09); scene.background.copy(scene.fog.color); } // night drops: lamps only
  for (const s of ATMO.sil) s.m.material.color.copy(_silA.set(0x2b281f)).lerp(U.hor.value, s.k + (1 - s.k) * hi);
  // mist follows the camera but stays pinned to the world
  const inside = player.z < (S.insideZ ?? -1e9), wind = G.t;
  for (const L of ATMO.mist) { L.m.position.x = cam.x; L.m.position.z = cam.z;
    L.t.offset.set(cam.x / 170 * L.rep + wind * .004 * L.sp, -cam.z / 170 * L.rep + wind * .0015 * L.sp);
    const tgt = L.o * (inside ? .2 : 1) * (S.noRain ? .7 : 1) * (1 + .6 * storm) * (1 - hi); L.m.material.opacity = damp(L.m.material.opacity, tgt, 2, dt); }
  const mp = ATMO.mp, n = mp.length / 3; for (let i = 0; i < n; i++) { let x = mp[i * 3] + dt * (1.2 + storm * 4), y = mp[i * 3 + 1] + Math.sin(G.t * .7 + i) * dt * .15, z = mp[i * 3 + 2] + dt * .4;
    if (x - cam.x > 22) x -= 44; if (x - cam.x < -22) x += 44; if (z - cam.z > 22) z -= 44; if (z - cam.z < -22) z += 44; if (y > 9) y -= 9; if (y < 0) y += 9; mp[i * 3] = x; mp[i * 3 + 1] = y; mp[i * 3 + 2] = z; }
  ATMO.motes.geometry.attributes.position.needsUpdate = true;
}
const _silA = new THREE.Color();
let blockersFreed = false;
if (HL) {
  acidPool(-2.5, -20.5, 1.5); acidPool(3.2, -16.5, 1.2);
  // the crashed lander: half buried, open at the nose, its inside is the 'hull' room
  const scorch = mat(TEX.hull, 0x9a968c, .75, .55);
  const lander = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.3, 17, 28, 1, true), scorch); lander.rotation.x = Math.PI / 2; lander.position.set(0, 2.3, -42.5); scene.add(lander);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(4.3, .28, 6, 28), M.beam); lip.position.set(0, 2.3, -34); scene.add(lip);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4, 20, 1, true), mat(null, 0x2e2c2a, .6, .7)); bell.rotation.x = -Math.PI / 2; bell.position.set(0, 2.3, -53); scene.add(bell);
  for (const a of [.4, 2.3, 4.1]) { const fin = box(.2, 5, 3, scorch, Math.cos(a) * 5.6, 2.3 + Math.sin(a) * 5.6, -48, scene); fin.rotation.z = a - Math.PI / 2; }
  // wreck field: torn hull plates, some to hide behind
  for (const [x, z, w, d, r] of [[-7, -13, 3, .4, .5], [8.5, -19, 2.6, .4, -.7], [-10, -22, 2.2, .5, 1.1], [5, -26, 3.4, .5, .2], [-4, -28.5, 2.5, .4, -.4], [11, -28, 2, .4, .9]]) {
    const pl = box(w, 1.6, d, scorch, x, .7, z, scene); pl.rotation.y = r; pl.rotation.z = rnd(-.25, .25);
    const c = Math.abs(Math.cos(r)), sn = Math.abs(Math.sin(r)); blockers.push({ x0: x - (c * w + sn * d) / 2, x1: x + (c * w + sn * d) / 2, z0: z - (sn * w + c * d) / 2, z1: z + (sn * w + c * d) / 2 });
  }
  for (let i = 0; i < 40; i++) { const sp = box(rnd(.2, .9), rnd(.05, .3), rnd(.2, .9), scorch, rnd(-14, 14), .05, rnd(-33, -9), scene); sp.rotation.set(rnd(-.3, .3), rnd(0, 3), rnd(-.3, .3)); }
  item('plate1', 'Voyage alloy plate', 35, -9.5, -15, 'plate'); item('plate2', 'Voyage alloy plate', 35, 10.5, -14, 'plate'); item('plate3', 'Voyage alloy plate', 35, -12, -29, 'plate');
  item('cable', 'Spool of voyage cable', 55, 7.5, -30.5, 'cable'); item('pod', 'Preservation chamber, empty', 140, -7, -31.8, 'pod');
  item('core', 'Lander data core', 220, 0, -48.4, 'core');
  item('filt1', 'Spare filter', 0, 12.6, -9.5, 'filter'); item('filt2', 'Spare filter', 0, -2.2, -44, 'filter');
  // the Gannet's lander, coming in later
  HBS.gannetShip = new THREE.Group(); HBS.gannetShip.visible = false; scene.add(HBS.gannetShip);
  box(4, 1.8, 5.5, mat(null, 0x55604c, .7, .5), 0, 1.4, 0, HBS.gannetShip); box(3.4, .3, 4.6, M.stripRed, 0, 2.4, 0, HBS.gannetShip);
  HBS.flame = new THREE.Mesh(new THREE.ConeGeometry(.8, 3, 10), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .8 })); HBS.flame.rotation.x = Math.PI; HBS.flame.position.y = -.9; HBS.gannetShip.add(HBS.flame);
  $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'SUIT FILTER';
  E({ id: 'gannet', trigger: () => HBS.gannetLanded, cp: { x: 0, z: -24 },
    spawn() { spawnEnemy('rival', 10, -13); spawnEnemy('rival', 12.5, -16); spawnEnemy('rivalGun', 13, -11); spawnEnemy('rival', 8, -20.5); HBS.boss = spawnEnemy('boss', 11, -18.5); for (const e of enemies) GANNET.dress(e); }, // the same crew, and the same captain, as the cold open
    start() {
      objective('The Gannet\'s crew wants your haul');
      say(L('FLETCHER!', 'That\'s Gannet salvage, Cordon. Put it down and walk back to your skiff.'),
        L('TENDER', 'I\'m not Cordon any more.'), L('FLETCHER!', 'Then nobody\'s coming for you, are they.'),
        'He\'s right. That\'s the first thing anyone down here has said to me that I can\'t argue with.');
      G.musicForce = null;
    },
    clear() { say(countLine(this.c0, G.count), L('DERYA~', 'Well. Fletcher\'s going to be in a mood.'), L('DERYA~', 'I\'m taking the Gannet home before he wakes up and blames the pilot. He always blames the pilot.'),
        L('NOOR~', 'Skiff\'s warm. Get back to the pad before your filter quits.'), L('NOOR~', '...That counter was clean. Don\'t let it go to your head. Your head\'s already full.'));
      objective('Back to the pad'); HBS.extract = true; HBS.gannetLift = 0; SFX.rumble(3); } });
}
function hbTake(it) {
  if (HBS.done) return; // the skiff's books are closed: a pick-up finishing now used to be on the card and never paid
  if (it.w && HBS.load + it.w > haulCap()) { hint(`Too heavy · ${HBS.load} + ${it.w} kg over ${haulCap()} · bank at the skiff, or ${KEY.use} with nothing near to drop something`, 4.5);
    if (!HBS.beats.heavy) { HBS.beats.heavy = 1; say('One point one g. My arms have opinions about this.'); } return; }
  // Bible: "working stiff, bad at it". The first plate she grabs by the face, not the seam, and it goes back in the grit.
  if (HL && it.kind === 'plate' && !HBS.beats.fumble) { HBS.beats.fumble = 1; SFX.clang(); shake(.15); puff(it.g.position.x, .1, it.g.position.z, DUST, 6, .8, 1, .5);
    say('I get my hands under it like a door I\'m holding for someone. It folds the wrong way, slides, and goes back in the grit.',
      L('NOOR~', 'Seam side. Grab it by the seam. Cordon really doesn\'t teach you anything useful, does it.'),
      'Twenty-one years in the Cordon. Beaten by a sheet of metal on my first morning.');
    hint(`${KEY.use} again · by the seam this time`, 4); return; }
  if (it.kind === 'relic') { it.taken = true; it.g.visible = false; relicGet(it.relic); return; }
  it.taken = true; it.g.visible = false; SFX.ui();
  if (it.w) { HBS.carried.push(it); HBS.load += it.w; }
  if (it.kind === 'filter') { HBS.filter = Math.min(1, HBS.filter + (skillHas('air') ? .6 : .45)); hint('Fresh filter · +45%', 3); if (!HBS.beats.filt) { HBS.beats.filt = 1; say('A clean filter. The air in my mouth stops tasting like a battery.'); } return; }
  HBS.hours += it.hours; HBS.got.push(it); tone(523, .12, 'sine', .06); tone(784, .2, 'sine', .05);
  hint(`+${it.hours} h · ${it.name}`, 3.5); { /* a pick-up never rubs out what she was doing: the goal stays, with the haul in front of it */ const goal = $('obj').textContent.replace(/^Haul: \d+ h · /, ''), fight = G.enc && !G.enc.done;
  objective(HBS.extract ? 'Back to the pad' : HL ? (fight ? goal : `Haul: ${HBS.hours} h · ${it.kind === 'core' || HBS.beats.core ? 'back to the skiff' : 'find the lander\'s data core'}`) : FF ? (G.enc && !G.enc.done ? 'A rival crew · get to the skiff' : 'Bank it at the skiff') : fight ? goal : `Haul: ${HBS.hours} h · ${goal}`); }
  if (it.kind === 'pod' && !HBS.beats.pod) { HBS.beats.pod = 1; say('A preservation chamber. Empty. Somebody\'s great-great-grandmother slept in this for two hundred years, and I\'m going to sell it by the kilo.', ...(ES || SAVE.landing ? [] : [L('MIRIAM~', 'Gently with that one. They used to sing to them.')])); /* not on the band after the Landing */ }
  if (it.kind === 'core' && HL && !HBS.beats.core) { HBS.beats.core = 1;
    say(L('MIRIAM~', 'That\'s the one. Lander cores keep their logs. Somebody thought this lander was worth forgetting.'),
      L('SEALER~', 'Captain Sealer would like it noted that he has a bad feeling, and that he is usually right, and that nobody ever notes it.'));
    after(hbGannet, 4500);
  }
}
function hbGannet() {
  if (HBS.gannetCalled) return; HBS.gannetCalled = true; G.musicForce = 'fight';
  say(L('NOOR~', 'Contact. Lander inbound from the north. That\'s the Gannet.'), L('SEALER~', 'They work this coast. They don\'t share it. They have never once shared anything.'),
    L('DERYA~', 'Morning, Commander. Mind if we take the good half?'), L('TENDER', 'Karaca. They gave you a tug.'),
    L('DERYA~', 'They gave me a seat. I\'m only the pilot. Fletcher\'s the one you want to worry about.'));
  objective('Lander inbound'); const s = HBS.gannetShip; s.visible = true; s.position.set(13, 40, -15); HBS.gannetT = 0; SFX.rumble(4);
}
if (HL) MH.intro = () => {
  objective('Salvage the lander · find its data core');
  say('Harbor. From orbit it\'s blue and white. From here it\'s yellow, and it wants to eat my suit.',
    'One point one g. Everything I own weighs more down here, including my opinions.',
    L('SEALER~', 'Captain Desmond Sealer of the Second Opinion, reminding his newest convict that filters cost hours, and hours cost Captain Sealer.'),
    L('NOOR~', 'Filters are on your hip. Spares are yellow. Don\'t make me come down there to change one. I won\'t.'),
    'Noor Lampkeeper is nineteen. Her cousin lived in Lowmarket. She hasn\'t looked at me once.',
    L('MIRIAM~', 'Welcome to the promised land, Commander. Mind the air. It\'s been waiting three hundred years for someone to bite.'));
  hint(`Glowing wreckage is salvage · ${KEY.use} to take it`, 7);
  after(() => hint('Watch the SUIT FILTER bar · yellow canisters refill it', 6), 9000);
};
function hbFilter(dt) {
  const p = player, S = HBS, inside = p.z < S.insideZ; if (S.done) return; // aboard: the skiff has air
  S.filter = Math.max(0, S.filter - dt * (S.drainMul || 1) * (1 + .5 * Math.min(1, S.load / haulCap())) / ((inside ? 260 : 165) * (SAVE.filters ? 1.4 : 1) * (skillHas('air') ? 1.15 : 1))); $('fuelbar').style.width = (S.filter * 100).toFixed(1) + '%';
  if (S.filter <= 0 && p.state !== 'down') {
    if (!G.choosing) p.hp -= dt * 6; p.lastHurt = G.t; if (p.hp <= 0) { p.hp = 0; playerDown(); }
    if (!S.beats.choke) { S.beats.choke = 1; say('The filter\'s gone. The air tastes like a battery and burns like an argument.'); hint('Filter empty · find a yellow canister or get to the pad', 5); }
  }
  if (HL && S.filter < .62 && !S.beats.gauge) { S.beats.gauge = 1; say('Filter at sixty. Plenty. In the Cordon sixty on a boarding pack meant lunch and a second boarding.',
      L('NOOR~', 'That\'s not a fuel gauge. Below half it fouls twice as fast. Sixty means you\'ve got about a third of what you think.'), 'Wonderful. Arithmetic, but hostile.'); }
  if (S.filter < .25 && !S.beats.low) { S.beats.low = 1; say(L('NOOR~', 'Your filter\'s under a quarter. That\'s not a suggestion.')); }
}
function hbPayout(site) {
  const S = HBS, tug = Math.round(S.hours * ((loyal('sealer') >= 1 ? .25 : .3) - .01 * (crewLvl('SEALER') - 1))), con = Math.round(S.hours * Math.max(.2, MKT.cut - .02 * stand('council'))), crewCut = HB && typeof crewOn === 'function' ? Math.round(S.hours * .06 * Math.max(0, crewOn().length - 1)) : 0, mine = S.hours - tug - con - crewCut;
  SAVE.hours += mine; SAVE.drops[site] = (SAVE.drops[site] || 0) + 1; saveGame();
  return { tug, con, mine };
}
if (HL) MH.update = dt => {
  const p = player, S = HBS;
  MH.boss && MH.boss(dt);
  hbFilter(dt);
  // the Gannet comes down
  if (S.gannetCalled && !S.gannetLanded) {
    S.gannetT += dt; const s = S.gannetShip; S.flame.scale.setScalar(1 + Math.sin(G.t * 40) * .2);
    // Derya circles the site once, low, looking it over (she's the best pilot on Harbor and she wants you to know), then sets down
    if (S.gannetT < 4.5) { const a = S.gannetT / 4.5 * Math.PI * 2 - Math.PI / 2; s.position.set(Math.cos(a) * 20, 26 - S.gannetT * 1.5, -22 + Math.sin(a) * 16); s.rotation.y = -a; s.rotation.z = .35; shake(.02);
      if (!S.beats.flyby && S.gannetT > 1.2) { S.beats.flyby = 1; say(L('DERYA~', 'Nice wreck. I\'ll take the nose, you take the rest. That\'s what you do now, isn\'t it? The rest.')); } }
    else { const k = clamp((S.gannetT - 4.5) / 4, 0, 1); s.rotation.y = damp(s.rotation.y, 0, 3, dt); s.rotation.z = damp(s.rotation.z, 0, 3, dt);
      s.position.set(lerp(20, 13, k), lerp(19.2, .2, 1 - (1 - k) * (1 - k)), lerp(-22, -15, k)); shake(.05);
      if (k >= 1) { S.gannetLanded = true; S.flame.visible = false; SFX.clang(); shake(.5); puff(13, .2, -15, DUST, 18, 2.5, 2.5, .8); blockers.push({ x0: 11, x1: 15, z0: -17.8, z1: -12.2 }); } }
  }
  // and after the fight, Derya lifts the Gannet out without its crew
  if (S.gannetLift !== undefined && S.gannetShip.visible) { S.gannetLift += dt; const s = S.gannetShip, k = S.gannetLift; S.flame.visible = true; S.flame.scale.setScalar(1.2 + Math.sin(G.t * 40) * .2);
    s.position.y = .2 + k * k * 2.2; s.position.z = -15 - k * k * 3; s.rotation.x = -Math.min(.4, k * .1);
    if (k < .6) shake(.05); if (k > 1.5 && !blockersFreed) { blockersFreed = true; const i = blockers.findIndex(b => b.x0 === 11 && b.z0 === -17.8); if (i >= 0) blockers.splice(i, 1); }
    if (s.position.y > 60) s.visible = false; }
  // extraction
  if (S.extract && !S.done && p.state !== 'use' && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.6) {
    S.done = true; G.input = false; SFX.rumble(2.5);
    const { tug, con, mine } = hbPayout('harbor');
    say(L('SEALER~', 'Captain Sealer welcomes his convict home, alive, which is cheaper.'),
      'The skiff lifts. Below me the coast goes back to being nobody\'s.',
      `${S.hours} hours of salvage. The tug takes ${tug}. The Lindqvist concession takes ${con}. I keep ${mine}.`,
      'Tobias Lindqvist earns money every time I bleed. I think about that a lot, down here.',
      { fn: () => after(() => endMission('Tobias Lindqvist earns money every time I bleed.', `Hauled: ${S.hours} h · Second Opinion's cut: ${tug} h · Lindqvist concession: ${con} h · Yours: ${mine} h · Items: ${S.got.map(i => i.name).join(', ') || 'none'} · Your hours on the tug: ${SAVE.hours} h`), 800) });
  }
  if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
};
if (HB) MH.world = dt => {
  const S = HBS, sk = S.skiff;
  if (S.landed && S.carried.length && !S.done && (Math.hypot(player.x, player.z + 1) < 3.6 || ((SAVE.tug || {}).skiff && RN && Math.hypot(player.x, player.z + 38) < 3))) {
    const h = S.carried.reduce((a, o) => a + o.hours, 0); S.banked += h; S.carried = []; S.load = 0; SFX.clang(); hint(`Banked on the skiff · ${h} h`, 3);
    if (!S.beats.bank) { S.beats.bank = 1; say('Into the skiff. My shoulders thank me. My filter thanks me. Sealer would charge me for the thanks.'); } }
  if (S.lastLoad !== S.load) { S.lastLoad = S.load; $('haul').hidden = false; $('haulbar').style.width = Math.min(100, S.load / haulCap() * 100) + '%'; $('haullbl').textContent = `HAUL · ${S.load} / ${haulCap()} KG`; }
  // the drop: the skiff comes down out of the cloud and she steps off
  if (S.dropT !== undefined && !S.landed) { S.dropT += dt; const k = Math.min(1, S.dropT / 2.8); sk.position.y = 30 * (1 - k) * (1 - k); S.skFlame.visible = true; S.skFlame.scale.setScalar(1 + Math.sin(G.t * 40) * .2); shake(.04);
    if (k >= 1) { S.landed = true; S.landT = G.t; S.skFlame.visible = false; SFX.clang(); shake(.35); spark(-8.5, .2, 3, 0xcfc49a, 20, 5); player.h.root.visible = true; G.input = true; } }
  // the lift: she boards, it goes
  if (S.done) { S.liftT = (S.liftT || 0) + dt; if (S.liftT > .5) player.h.root.visible = false; if (S.liftT > .8) { sk.position.y += dt * (3 + S.liftT * 9); S.skFlame.visible = true; S.skFlame.scale.setScalar(1.3 + Math.sin(G.t * 40) * .2); } }
  // rain follows the camera, slanted by the wind
  const rp = S.rain.rp, cx = camera.position.x, cz = camera.position.z;
  for (let i = 0; i < S.rain.N; i++) {
    const o = i * 6; let y = rp[o + 1] - dt * 18, x = rp[o] - dt * 4;
    if (y < 0) { y = rnd(14, 22); x = cx + rnd(-26, 26); rp[o + 2] = rp[o + 5] = cz + rnd(-26, 18); }
    rp[o] = x; rp[o + 1] = y; rp[o + 3] = x - .25; rp[o + 4] = y - .9;
  }
  S.rainMesh.geometry.attributes.position.needsUpdate = true;
  S.rainMesh.visible = player.z > S.insideZ && !S.noRain;
  S.sea.position.y = -.7 + Math.sin(G.t * .4) * .05;
  // lightning in the storm wall
  S.lt = (S.lt || 6) - dt;
  if (S.lt <= 0) { S.lt = rnd(7, 15); S.flash = .35; after(() => SFX.thunder(), rnd(900, 2400)); }
  if (S.flash > 0) { S.flash -= dt; hemi.intensity = 1.42 + S.flash * 5; S.stormMat.color.setScalar(1 + S.flash * 3); } else { hemi.intensity = 1.42; S.stormMat.color.setScalar(1); }
  // Meridian through a gap in the cloud
  const a = G.t * .01; S.star.position.set(Math.cos(a) * 500, 260, -300 + Math.sin(a) * 200); S.star.material.opacity = clamp(Math.sin(G.t * .07) * 2 - 1, 0, 1);
  for (const it of S.items) if (!it.taken) { it.g.children.forEach(m => { if (m.material && m.material.emissive) m.material.emissiveIntensity = 1 + .5 * Math.sin(G.t * 3 + it.x); }); it.g.rotation.y += it.kind === 'core' ? dt : 0; }
};

