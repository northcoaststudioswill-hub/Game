// ---------------------------------------------------------------- faces and helmets: shared skin, hair, face map, helmet stencils
const SKIN = [0x8d5a3c, 0xc68a62, 0xe0b48f, 0x5e3a26, 0xa86f4c, 0xf0c8a8, 0x7a4a30, 0xb47a52, 0x4a2e1e], HAIR = [0x1a1410, 0x2e2018, 0x4a3020, 0x6a4a2a, 0x8a8478, 0x9a5a2a, 0x3a2a24, 0xc8b890];
const FACE_MATS = {}, HAIR_MATS = {}, FACES = [], FING_GEO = {};
const POSTURE = { berthed: [-.07, -.16], rowed: [-.03, -.06], shift: [.05, .02], escort: [-.02, 0], convict: [.06, .1], outworker: [.03, 0] }; // chest lean, chin (negative is up)
// drawn white so the skin colour tints it. An atlas of eight faces, 4 x 2: open, glance left, glance right, blink, talk, talk (half), wince, open.
const FACE_TEX = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  const one = (ox, oy, f) => { g.save(); g.translate(ox, oy); g.beginPath(); g.rect(0, 0, 128, 128); g.clip();
    const sh = g.createRadialGradient(64, 62, 20, 64, 62, 64); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(60,30,20,.28)'); g.fillStyle = sh; g.fillRect(0, 0, 128, 128);
    const look = f === 1 ? -3 : f === 2 ? 3 : 0, shut = f === 3, wince = f === 6;
    for (const x of [47, 81]) { g.fillStyle = 'rgba(70,40,30,.22)'; g.beginPath(); g.ellipse(x, 52, 11, 7, 0, 0, 7); g.fill();
      if (shut || wince) { g.strokeStyle = 'rgba(40,24,16,.9)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 7, 52 + (wince ? (x < 64 ? -1 : 1) : 0)); g.quadraticCurveTo(x, wince ? 49 : 55, x + 7, 52 + (wince ? (x < 64 ? 1 : -1) : 0)); g.stroke(); }
      else { g.fillStyle = '#f4efe8'; g.beginPath(); g.ellipse(x, 52, 6.5, 3.4, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(x + (x < 64 ? 1 : -1) + look, 52, 2.9, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(40,24,16,.85)'; g.lineWidth = 3; g.beginPath(); const bz = wince ? 4 : 0; g.moveTo(x - 8, 42 + (x < 64 ? 1 : 0) + (wince && x > 64 ? bz : 0)); g.quadraticCurveTo(x, 38 + bz, x + 8, 42 + (x < 64 ? 0 : 1) + (wince && x < 64 ? bz : 0)); g.stroke(); }
    g.fillStyle = 'rgba(80,40,30,.25)'; g.beginPath(); g.moveTo(64, 52); g.lineTo(58, 72); g.lineTo(68, 72); g.fill();
    if (f === 4 || f === 5) { g.fillStyle = 'rgba(60,20,20,.85)'; g.beginPath(); g.ellipse(64, 87, 9, f === 4 ? 5 : 2.6, 0, 0, 7); g.fill(); }
    else if (wince) { g.strokeStyle = 'rgba(110,50,45,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(52, 88); g.lineTo(58, 85); g.lineTo(64, 88); g.lineTo(70, 85); g.lineTo(76, 88); g.stroke(); }
    else { g.strokeStyle = 'rgba(110,50,45,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(53, 86); g.quadraticCurveTo(64, 89, 75, 86); g.stroke(); }
    g.fillStyle = 'rgba(180,80,70,.12)'; for (const x of [40, 88]) { g.beginPath(); g.arc(x, 72, 9, 0, 7); g.fill(); } g.restore(); };
  for (let f = 0; f < 8; f++) one((f % 4) * 128, (f < 4 ? 0 : 1) * 128, f === 7 ? 0 : f); }, false);
// the anime face: big eyes with a coloured iris and two highlights, fine brows, a small nose and mouth, a blush.
// Painted in full colour (the skin is in the texture). Same 4 x 2 frame layout as FACE_TEX, so the same animation drives it.
// a look: { skin, iris: [dark, light], brow, male, age, stubble } (Tender's is the default)
const AFT = {};
function animeFaceTex(L = {}) { const key = JSON.stringify(L); if (AFT[key]) return AFT[key]; const IR = L.iris || ['#2c3f36', '#6f9a82'];
  return AFT[key] = canvasTex(512, 256, (g, w, h) => {
  const one = (ox, oy, f) => { g.save(); g.translate(ox, oy); g.beginPath(); g.rect(0, 0, 128, 128); g.clip(); g.fillStyle = L.skin || '#f1cfb6'; g.fillRect(0, 0, 128, 128);
    const sh = g.createLinearGradient(0, 90, 0, 128); sh.addColorStop(0, 'rgba(200,120,100,0)'); sh.addColorStop(1, 'rgba(200,120,100,.28)'); g.fillStyle = sh; g.fillRect(0, 0, 128, 128);
    const look = f === 1 ? -3.5 : f === 2 ? 3.5 : 0, shut = f === 3, wince = f === 6;
    for (const [x, s] of [[45, -1], [83, 1]]) {
      if (shut) { g.strokeStyle = '#2a1712'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x - 12, 62); g.quadraticCurveTo(x, 70, x + 12, 62); g.stroke(); }
      else if (wince) { g.strokeStyle = '#2a1712'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x - 11, 56); g.lineTo(x + s * 2, 62); g.lineTo(x - 11, 68); g.stroke(); }
      else { g.fillStyle = '#fbf7f2'; g.beginPath(); g.ellipse(x, 62, L.male ? 10.5 : 12, L.male ? 11 : 13.5, 0, 0, 7); g.fill();
        const ir = g.createLinearGradient(0, 50, 0, 75); ir.addColorStop(0, IR[0]); ir.addColorStop(1, IR[1]); g.fillStyle = ir; g.beginPath(); g.ellipse(x + look, 63, L.male ? 7.2 : 8.5, L.male ? 8.6 : 11, 0, 0, 7); g.fill();
        g.fillStyle = '#121a16'; g.beginPath(); g.ellipse(x + look, 63, 3.6, 5.2, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + look - 3, 58, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(x + look + 3, 68, 1.3, 0, 7); g.fill();
        g.strokeStyle = '#1c100c'; g.lineWidth = L.male ? 2.4 : 4; g.beginPath(); g.moveTo(x - 13, 58); g.quadraticCurveTo(x, 46, x + 14, 56); g.stroke(); // the upper lash, heavy
        g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 9, 74); g.quadraticCurveTo(x, 77, x + 9, 74); g.stroke(); }
      g.strokeStyle = L.brow || '#3a1e16'; g.lineWidth = L.male ? 4.4 : 2.6; g.beginPath(); const by = wince ? 44 : 40; g.moveTo(x - 12, by + (s < 0 ? 2 : -1)); g.quadraticCurveTo(x, by - 4 - (wince ? -3 : 0), x + 12, by + (s < 0 ? -1 : 2)); g.stroke(); } // brows: a little determined
    g.strokeStyle = 'rgba(150,80,60,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(66, 74); g.lineTo(63, 82); g.stroke(); // nose
    if (!L.male && !L.age) { g.fillStyle = 'rgba(235,120,110,.22)'; for (const x of [34, 94]) { g.beginPath(); g.ellipse(x, 80, 9, 5, 0, 0, 7); g.fill(); } } // blush
    if (L.age) { g.strokeStyle = `rgba(120,70,50,${L.age > 60 ? .45 : .3})`; g.lineWidth = 1.2; for (const [x, s] of [[45, -1], [83, 1]]) for (const k of [-4, 0, 4]) { g.beginPath(); g.moveTo(x + s * 15, 62 + k); g.lineTo(x + s * 21, 61 + k * 1.6); g.stroke(); }
      g.beginPath(); g.moveTo(54, 80); g.quadraticCurveTo(50, 89, 53, 97); g.moveTo(74, 80); g.quadraticCurveTo(78, 89, 75, 97); g.stroke(); if (L.age > 60) { g.beginPath(); g.moveTo(44, 30); g.lineTo(84, 30); g.moveTo(48, 24); g.lineTo(80, 24); g.stroke(); } }
    if (L.stubble) { g.fillStyle = 'rgba(40,30,25,.2)'; g.beginPath(); g.ellipse(64, 104, 34, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64, 90, 14, 5, 0, 0, 7); g.fill(); }
    if (f === 4 || f === 5) { g.fillStyle = '#7a2e2a'; g.beginPath(); g.ellipse(64, 94, 6, f === 4 ? 4.5 : 2.4, 0, 0, 7); g.fill(); }
    else if (wince) { g.strokeStyle = '#6a2a26'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(56, 95); g.lineTo(72, 95); g.stroke(); }
    else { g.strokeStyle = '#8a3a32'; g.lineWidth = 2; g.beginPath(); g.moveTo(58, 93); g.quadraticCurveTo(65, 95, 71, 92); g.stroke(); } // a half smile, on one side
    g.restore(); };
  for (let f = 0; f < 8; f++) one((f % 4) * 128, (f < 4 ? 0 : 1) * 128, f === 7 ? 0 : f); }, false); }
const ANIME_FACE = animeFaceTex();
// map the front of a head onto the face texture (u across, v up); the back of the head gets plain skin
function faceUV(geo, span, frontOnly) { const P = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (frontOnly && z < .02) uv.setXY(i, .02, .98); else uv.setXY(i, clamp(.5 + x / span, .02, .98), clamp(.53 + y / span, .02, .98)); } return geo; }
const SEAM_MAT = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .6, metalness: .5 });
const DECAL_GEO = new THREE.PlaneGeometry(.075, .075);
const DECAL_MATS = [ // Cordon chevron, work-rig hazard stripes, convict stencil number
  g => { g.fillStyle = '#d8e4f0'; g.beginPath(); g.moveTo(10, 30); g.lineTo(32, 14); g.lineTo(54, 30); g.lineTo(54, 40); g.lineTo(32, 24); g.lineTo(10, 40); g.fill(); g.fillRect(28, 44, 8, 10); },
  g => { g.save(); g.beginPath(); g.rect(6, 18, 52, 28); g.clip(); for (let x = -40; x < 70; x += 14) { g.fillStyle = '#e0b020'; g.beginPath(); g.moveTo(x, 46); g.lineTo(x + 7, 46); g.lineTo(x + 35, 18); g.lineTo(x + 28, 18); g.fill(); } g.restore(); },
  g => { g.fillStyle = '#e8e0c8'; g.font = 'bold 26px monospace'; g.textAlign = 'center'; g.fillText('D-' + (10 + ((Math.random() * 89) | 0)), 32, 42); },
].map(draw => new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); draw(g); }, false), transparent: true, depthWrite: false, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }));
// hands: a palm, fingers in joints, a thumb that opposes. Named people get three joints a finger; a crowd gets two and one block
function humanHands(lWrist, rWrist, mat, FULL) {
  const fing = { l: [], r: [] }, thumb = {};
  const fgeo = (w, l, d) => { const k = w + ':' + l + ':' + d; return FING_GEO[k] || (FING_GEO[k] = boxGeo(w, l, d, 1, Math.min(w, d) * .45).translate(0, -l / 2, 0)); };
  for (const [wrist, side, key] of [[lWrist, 1, 'l'], [rWrist, -1, 'r']]) {
    const palm = new THREE.Mesh(boxGeo(.075, .085, .045, 1, .02), mat); palm.position.y = -.045; wrist.add(palm);
    const segs = FULL ? [.03, .024, .019] : [.042, .034], cols = FULL ? [-.027, -.009, .009, .027] : [0];
    for (const x of cols) { let par = wrist; const chain = [];
      segs.forEach((L, i) => { const j = new THREE.Group(); j.position.set(i ? 0 : x * side, i ? -segs[i - 1] : -.088, i ? 0 : .003); par.add(j);
        j.add(new THREE.Mesh(fgeo(FULL ? .016 : .072, L, FULL ? .019 : .044), mat)); chain.push(j); par = j; });
      fing[key].push(chain); }
    const tb = new THREE.Group(); tb.position.set(-side * .036, -.035, .012); tb.rotation.set(.3, -side * .5, -side * .6); wrist.add(tb);
    const t2 = new THREE.Group(); t2.position.y = -.03; tb.add(t2); tb.add(new THREE.Mesh(fgeo(.02, .03, .02), mat)); t2.add(new THREE.Mesh(fgeo(.018, .025, .018), mat)); thumb[key] = [tb, t2]; }
  return { fing, thumb };
}
// the shared anime head (the crews): a tapered sphere, ears, a sculpted cap of hair in one of a few styles
function crewHead(o, neck, animeParts, skinT) {
    const skinM = rimLight(new THREE.MeshStandardMaterial({ map: skinT, roughness: .7, metalness: 0, emissive: 0xffffff, emissiveMap: skinT, emissiveIntensity: .08 }));
    const LQ = o.lite ? .6 : 1, hg = new THREE.SphereGeometry(.112, Math.round(28 * LQ), Math.round(20 * LQ)), P = hg.attributes.position; // taper the jaw, lengthen the chin a touch
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y < 0) { const k = 1 + y * 2.1; x *= k; z *= .96 + .04 * k; y *= 1.12; } P.setXYZ(i, x, y, z); } hg.computeVertexNormals();
    const head = new THREE.Mesh(faceUV(hg, .2, true), skinM); head.position.set(0, .115, .008); head.scale.set(.94, 1.02, .98); neck.add(head); animeParts.push(head);
    if (!o.lite) for (const sd of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), skinM); ear.scale.set(.5, 1, .8); ear.position.set(sd * .102, .112, 0); neck.add(ear); animeParts.push(ear); }
    const hairM = rimLight(new THREE.MeshStandardMaterial({ color: o.hair ?? 0x5a2a1e, roughness: .55, metalness: .05 }));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.124, Math.round(24 * LQ), Math.round(14 * LQ), 0, Math.PI * 2, 0, 1.78), hairM); cap.position.set(0, .126, -.01); cap.rotation.x = -.42; cap.scale.set(1.02, 1, 1.04); neck.add(cap); animeParts.push(cap);
    const lock = (x, y, z, r, h, rx, rz, sz = .45) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), hairM); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.scale.z = sz; neck.add(m); animeParts.push(m); return m; };
    const HS = o.hairStyle || 'tender', ball = (x, y, z, r, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), hairM); m.position.set(x, y, z); m.scale.y = sy; neck.add(m); animeParts.push(m); return m; };
    if (HS === 'tender') {
    // the fringe: strands rooted under the cap, hanging forward over her brow; longer and swept to her right, cropped short over the left ear
    [[-.07, .175, .072, .03, .13, -.32], [-.04, .182, .084, .029, .12, -.16], [-.008, .186, .09, .027, .105, -.03], [.025, .184, .088, .025, .09, .12], [.056, .178, .078, .022, .07, .28]]
      .forEach(([x, y, z, r, h, rz]) => lock(x, y, z, r, h, Math.PI - .55, rz));
    lock(-.103, .085, .03, .03, .2, Math.PI - .08, .1, .55); // the long lock down past her right jaw
    lock(.1, .13, -.012, .026, .07, Math.PI, -.2, .5); // cropped short over the left ear
    for (let i = 0; i < 5; i++) lock(-.07 + i * .035, .075 - Math.abs(i - 2) * .006, -.098, .03, .11, Math.PI + .45, (i - 2) * .14, .5); // the back, tapering to the nape
    } else if (HS === 'short') { // Sealer: a short crop, receding, grey coming in at the sides
      cap.rotation.x = -.85; for (const sd of [-1, 1]) lock(sd * .098, .12, -.02, .03, .07, Math.PI, sd * -.15, .55);
    } else if (HS === 'buzz') { // Ruslan: clippered to the skull
      cap.scale.set(.97, .93, .97); cap.rotation.x = -.6;
    } else if (HS === 'braid') { // Noor: parted in the middle, one long braid down her back
      for (const [x, rz] of [[-.045, -.25], [-.015, -.08], [.015, .08], [.045, .25]]) lock(x, .182, .078, .024, .06, Math.PI - .6, rz);
      for (let i = 0; i < 7; i++) ball(0, .07 - i * .045, -.118 - Math.min(i, 2) * .01, .026 - i * .0018, 1.25);
    } else if (HS === 'bun') { // Miriam: grey, pinned up, two loose strands
      ball(0, .2, -.07, .05); for (const sd of [-1, 1]) lock(sd * .088, .1, .07, .012, .1, Math.PI - .1, sd * .1, .6);
    } else if (HS === 'long') { // Derya: long, swept to one side, down past her shoulders
      [[-.06, .18, .075, -.5], [-.02, .186, .086, -.3], [.02, .184, .084, -.15]].forEach(([x, y, z, rz]) => lock(x, y, z, .028, .12, Math.PI - .5, rz));
      for (let i = 0; i < 6; i++) lock(-.08 + i * .032, .02, -.095, .034, .26, Math.PI + .15, (i - 2.5) * .06, .5);
    }
}
function humanoid(o) {
  const ANIME = !!o.anime, HIPY = ANIME ? 1.03 : .95; // anime proportions: longer legs, a slimmer chest
  const kind = o.kind || (o.commander ? 'cordon' : o.cls === 'berthed' || o.cls === 'rowed' || o.cls === 'shift' ? 'civ' : 'work'); // dressed for the Hall, not for vacuum
  if (FIG_KIND[kind] && !(kind === 'civ' && o.helmet) && (ANIME || !o.commander)) return figHumanoid(o, kind); // everyone: the sheet-built figure (09d, 09e). Only the bronze commander on the Floor keeps the old one.
  const ST_ = suitTex(kind), TT = suitTex(kind, true), cloth = kind === 'civ';
  const suit = new THREE.MeshStandardMaterial({ color: o.suit, map: ST_.map, roughnessMap: ST_.rough, bumpMap: ST_.bump, bumpScale: 1.2, roughness: cloth ? .95 : .85, metalness: cloth ? 0 : .2, envMap: ENV.rt.texture, envMapIntensity: kind === 'cordon' ? .5 : .3 });
  const trim = new THREE.MeshStandardMaterial({ color: o.trim, map: TT.map, roughnessMap: TT.rough, bumpMap: TT.bump, bumpScale: 1.5, roughness: kind === 'cordon' ? .55 : .8, metalness: kind === 'cordon' ? .45 : .3, envMap: ENV.rt.texture, envMapIntensity: kind === 'cordon' ? 1 : .6 });
  // the visor is a mirror with a light behind it: the room on its face, her lamp through it
  const visor = new THREE.MeshStandardMaterial({ color: 0x8a94a0, emissive: o.visor, emissiveIntensity: .3, roughness: .05, metalness: 1, envMap: ENV.rt.texture, envMapIntensity: 1.5 });
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt);
  const hips = new THREE.Group(); hips.position.y = HIPY; tilt.add(hips);
  const spine = new THREE.Group(); hips.add(spine);
  const HARD = kind !== 'civ', seg = HARD ? hardSeg : capsule; // suits are built from hard shapes; clothes stay soft
  const chest = (HARD ? hardChest : capsule)(ANIME ? .17 : .21, .3, suit); chest.position.y = .32; if (ANIME) chest.scale.set(1.02, 1, .78); else chest.scale.set(1.1, 1, .8); spine.add(chest);
  const hipsM = HARD ? new THREE.Mesh(boxGeo((ANIME ? .14 : .17) * 2.25, .15, (ANIME ? .14 : .17) * 1.5, 1, .02), suit) : capsule(ANIME ? .14 : .17, .06, suit); if (!HARD) { hipsM.rotation.z = Math.PI / 2; hipsM.scale.set(1, 1.15, .85); } hipsM.position.y = .04; spine.add(hipsM);
  const pack = new THREE.Mesh(boxGeo(.36, .42, .16, 1, HARD ? .012 : .06), trim); pack.position.set(0, .38, -.2); spine.add(pack);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(.2, .21, .08, 18), trim); belt.scale.z = .75; belt.position.y = .04; spine.add(belt);
  const neck = new THREE.Group(); neck.position.y = .66; spine.add(neck);
  const helm = HARD ? hardHelm(trim) : new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 18), trim); helm.position.y = .12; neck.add(helm);
  // visor by faction: the Cordon's wide plate, the convict issue's slit, a work rig's squared port, a civilian's small round faceplate
  const VP = { cordon: [-1.2, 2.4, .85, 1.1], convict: [-1.0, 2.0, 1.22, .42], work: [-.8, 1.6, 1.0, .78], civ: [-.65, 1.3, 1.05, .8] }[kind] || [-1.1, 2.2, .95, .95];
  const visGeo = () => new THREE.SphereGeometry(.155, 24, 10, VP[0], VP[1], VP[2], VP[3]).rotateY(Math.PI / 2);
  const vis = new THREE.Mesh(visGeo(), visor); vis.position.set(0, .12, .035); vis.rotation.y = 0; neck.add(vis);
  // a face behind the glass: the visor goes half-clear, and there's a person in there. Civilians on the Floor go bareheaded.
  const bare = kind === 'civ' && !o.helmet, skinC = o.skin ?? (o.player ? 0xe2a877 : SKIN[(Math.random() * SKIN.length) | 0]); /* behind the visor Tender is still Tender */
  const faceT = FACE_TEX.clone(); faceT.repeat.set(.25, .5); faceT.offset.set(0, .5); faceT.wrapS = faceT.wrapT = THREE.ClampToEdgeWrapping;
  const faceM = new THREE.MeshStandardMaterial({ map: faceT, color: skinC, roughness: .65, emissive: skinC, emissiveMap: faceT, emissiveIntensity: .14 });
  FACES.push({ h: null, tex: faceT, name: o.name || (o.player ? 'TENDER' : ''), nextBlink: Math.random() * 4, fr: 0 });
  if (bare) {
    helm.visible = vis.visible = false;
    const head = new THREE.Mesh(faceUV(new THREE.SphereGeometry(.118, 22, 16), .24, true), faceM); head.position.set(0, .1, .01); head.scale.set(.95, 1.08, 1); neck.add(head);
    const hairC = o.hair ?? HAIR[(Math.random() * HAIR.length) | 0], hm = HAIR_MATS[hairC] || (HAIR_MATS[hairC] = new THREE.MeshStandardMaterial({ color: hairC, roughness: .8, metalness: .05 })), style = o.hairStyle ?? ((Math.random() * 4) | 0);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.128, 18, 10, 0, Math.PI * 2, 0, style === 3 ? 1.05 : 1.35), hm); cap.position.set(0, .115, -.012); cap.rotation.x = -.42; cap.scale.set(.98, 1.04, 1.02); neck.add(cap);
    if (style === 1) { const back = new THREE.Mesh(boxGeo(.21, .2, .07, 1, .03), hm); back.position.set(0, .02, -.085); neck.add(back); } // worn long
    if (style === 2) { const bun = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 8), hm); bun.position.set(0, .17, -.11); neck.add(bun); }
    var headMesh = head; var hairMat = hm;
  } else {
    visor.transparent = true; visor.opacity = .58; visor.depthWrite = false; visor.metalness = .85; visor.emissiveIntensity = Math.min(visor.emissiveIntensity, .22);
    const face = new THREE.Mesh(faceUV(new THREE.SphereGeometry(.15, 24, 10, VP[0], VP[1], VP[2], VP[3]).rotateY(Math.PI / 2), .24), faceM); face.position.set(0, .12, .03); neck.add(face); vis.renderOrder = 2;
    // seams: one over the crown, one round the back; a stencil on the side, by who issued the helmet
    const seamM = SEAM_MAT; const crown = new THREE.Mesh(new THREE.TorusGeometry(.1715, .0045, 4, 32, Math.PI * .78), seamM); crown.rotation.set(0, Math.PI / 2, Math.PI * .5 - .05); crown.position.y = .12; if (!o.commander) neck.add(crown);
    const rear = new THREE.Mesh(new THREE.TorusGeometry(.1715, .0045, 4, 28, Math.PI * .9), seamM); rear.rotation.set(Math.PI / 2, 0, Math.PI * .55); rear.position.y = .09; neck.add(rear);
    const dk = { cordon: 0, work: 1, convict: 2 }[kind]; if (dk !== undefined) for (const sx of [-1, 1]) { const d = new THREE.Mesh(DECAL_GEO, DECAL_MATS[dk]); d.position.set(sx * .166, .15, -.025); d.rotation.y = sx * Math.PI / 2; d.rotation.z = sx * .12; neck.add(d); }
  }
  const limb = (x, y, parent, r1, l1, r2, l2, m) => {
    const up = new THREE.Group(); up.position.set(x, y, 0); parent.add(up);
    const a = seg(r1, l1, m); a.position.y = -l1 / 2 - r1 * .6; up.add(a);
    const lo = new THREE.Group(); lo.position.y = -l1 - r1 * 1.4; up.add(lo);
    const b = seg(r2, l2, m); b.position.y = -l2 / 2 - r2 * .6; lo.add(b);
    return [up, lo];
  };
  const [lArm, lFore] = limb(ANIME ? .23 : .27, .55, spine, ANIME ? .06 : .075, .23, ANIME ? .052 : .065, .22, suit);
  const [rArm, rFore] = limb(ANIME ? -.23 : -.27, .55, spine, ANIME ? .06 : .075, .23, ANIME ? .052 : .065, .22, suit);
  const [lLeg, lKnee] = limb(ANIME ? .1 : .11, 0, hips, ANIME ? .088 : .095, ANIME ? .34 : .3, ANIME ? .072 : .08, ANIME ? .36 : .32, suit);
  const [rLeg, rKnee] = limb(ANIME ? -.1 : -.11, 0, hips, ANIME ? .088 : .095, ANIME ? .34 : .3, ANIME ? .072 : .08, ANIME ? .36 : .32, suit);
  const collar = new THREE.Mesh(HARD ? facet('collar', [[.1, -.03], [.15, -.022], [.142, .03], [.1, .034]], 8, Math.PI / 8).clone().rotateX(-Math.PI / 2) : new THREE.TorusGeometry(.13, .03, 6, 18), trim); collar.rotation.x = Math.PI / 2; collar.position.y = -.01; neck.add(collar);
  const brow = new THREE.Mesh(new THREE.TorusGeometry(.16, .018, 5, 20, VP[1]).rotateZ(Math.PI / 2 - VP[1] / 2), trim); brow.rotation.x = -Math.PI / 2 + (Math.PI / 2 - VP[2]) + .05; brow.position.set(0, .12, .0); if (!bare) neck.add(brow);
  for (const k of [lKnee, rKnee]) { const kp = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), trim); kp.scale.set(1, 1.2, .7); kp.position.set(0, .02, .07); k.add(kp); }
  for (const f of [lFore, rFore]) { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .07, 10), trim); cuff.position.y = -.27; f.add(cuff); }
  const ankles = [], toes = [];
  for (const k of [lKnee, rKnee]) { const an = new THREE.Group(); an.position.y = ANIME ? -.45 : -.41; k.add(an); const boot = new THREE.Mesh(boxGeo(.15, .12, .2, 1, .05), trim); boot.position.set(0, -.03, .02); an.add(boot);
    const toe = new THREE.Group(); toe.position.set(0, -.07, .115); an.add(toe); const tc = new THREE.Mesh(boxGeo(.145, .085, .085, 1, .035), trim); tc.position.set(0, .03, .035); toe.add(tc); ankles.push(an); toes.push(toe); }
  if (kind === 'civ') for (const s of [-1, 1]) { const pad = new THREE.Mesh(new THREE.SphereGeometry(ANIME ? .075 : .11, 10, 8), trim); pad.position.set(s * (ANIME ? .23 : .27), .58, 0); pad.scale.set(1.2, .7, 1.1); spine.add(pad); }
  const lWrist = new THREE.Group(); lWrist.position.y = -.31; lFore.add(lWrist);
  const rWrist = new THREE.Group(); rWrist.position.y = -.31; rFore.add(rWrist);
  const hand = new THREE.Group(); hand.position.y = -.02; rWrist.add(hand);
  // joints: a soft elbow so arms don't read as two sticks
  for (const f of [lFore, rFore]) { const el = HARD ? hardJoint(.058, ANIME ? .135 : .165, trim) : new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), suit); f.add(el); }
  for (const k of [lKnee, rKnee]) { const kn = HARD ? hardJoint(.07, ANIME ? .18 : .2, trim) : new THREE.Mesh(new THREE.SphereGeometry(.082, 12, 10), suit); k.add(kn); }
  // hands: a palm, fingers in joints, a thumb that opposes. Tender and the people with names get three joints a finger;
  // a crowd gets two, and a single block for the four fingers, so a street of them stays cheap
  const FULL = !!(o.player || o.name || o.commander), { fing, thumb } = humanHands(lWrist, rWrist, trim, FULL);
  if (kind === 'convict') { // issue harness: two straps crossed on the chest, a wide collar
    for (const sgn of [-1, 1]) { const st = new THREE.Mesh(boxGeo(.045, .5, .02, 1, .008), trim); st.position.set(0, .34, .17); st.rotation.z = sgn * .55; st.rotation.x = -.12; spine.add(st); }
    collar.scale.set(1.25, 1.25, 1.6);
  }
  if (kind === 'work') { // a work rig: one heavy shoulder, pouches on the belt
    const sp = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), trim); sp.position.set(.3, .6, 0); sp.scale.set(1.25, .75, 1.2); spine.add(sp);
    for (const x of [-.14, 0, .14]) { const pu = new THREE.Mesh(boxGeo(.08, .09, .06, 1, .025), trim); pu.position.set(x, -.02, .18); spine.add(pu); }
  }
  if (kind === 'civ') { // civilians: no life-support pack, a coat that hangs past the hips
    pack.visible = false;
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(.19, .27, .42, 18, 1, true), new THREE.MeshStandardMaterial({ color: o.suit, map: suitTex('civ').map, roughness: .95, side: THREE.DoubleSide })); coat.position.y = -.13; coat.scale.z = .8; spine.add(coat);
  }
  // class you can see: the Berthed in long dark coats with gold at the hem and collar; the Rowed in neat jackets
  if (o.cls === 'berthed' || o.cls === 'rowed') { const B = o.cls === 'berthed', gold = new THREE.MeshStandardMaterial({ color: B ? 0xc9a24f : 0x9aa0a6, roughness: .35, metalness: .8 });
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(.2, B ? .3 : .25, B ? .78 : .36, 20, 1, true), new THREE.MeshStandardMaterial({ color: o.suit, roughness: .6, metalness: .1, side: THREE.DoubleSide })); coat.position.y = B ? -.3 : -.08; coat.scale.z = .82; spine.add(coat);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(B ? .3 : .25, .012, 4, 28), gold); hem.rotation.x = Math.PI / 2; hem.scale.y = .82; hem.position.y = B ? -.69 : -.26; spine.add(hem);
    const col = new THREE.Mesh(new THREE.TorusGeometry(.14, .028, 6, 20), gold); col.rotation.x = Math.PI / 2; col.position.y = .64; spine.add(col); pack.visible = false; }
  const wm = new THREE.MeshStandardMaterial({ color: 0x2b2f34, roughness: .5, metalness: .7, emissive: 0xff3a10, emissiveIntensity: 0 });
  if (o.weapon === 'bar') { const w = new THREE.Mesh(boxGeo(.04, .04, .75, 1), wm); w.position.z = .25; w.rotation.x = .3; hand.add(w); }
  if (o.weapon === 'gun') { const w = new THREE.Mesh(boxGeo(.08, .12, .42, 1), wm); w.position.set(0, -.02, .16); hand.add(w); const tip = box(.05, .05, .05, M.stripRed, 0, 0, .38, w); tip.scale.set(1, 1, 1); }
  if (o.weapon === 'maul') { const w = new THREE.Mesh(boxGeo(.06, .06, .9, 1), wm); w.position.z = .3; hand.add(w); box(.22, .22, .3, wm, 0, 0, .45, w); }
  if (o.stripe) { const s = new THREE.Mesh(HARD ? facet('cstripe', [[.2, -.02], [.224, -.02], [.224, .02], [.2, .02]], 8, Math.PI / 8).clone().rotateX(-Math.PI / 2) : new THREE.TorusGeometry(.2, .022, 6, 24), new THREE.MeshBasicMaterial({ color: o.stripe })); s.rotation.x = Math.PI / 2; s.scale.set(1.1, .8, 1); s.position.y = .44; spine.add(s); }
  if (o.commander) {
    // Cordon Commander: gold-edged pauldrons, rank bars on the chest, a crest down the helmet, a lean boarder's build
    const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: .35, metalness: .8 });
    for (const sx of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(ANIME ? .08 : .12, .016, 6, 16), gold); rim.position.set(sx * (ANIME ? .23 : .27), .6, 0); rim.rotation.x = Math.PI / 2; rim.scale.set(1.2, 1.1, 1); spine.add(rim); }
    for (let i = 0; i < 3; i++) { const bar = new THREE.Mesh(boxGeo(.07, .018, .02, 1), gold); bar.position.set(.1, .5 - i * .035, .175); spine.add(bar); }
    const crest = new THREE.Mesh(boxGeo(.03, .05, .3, 1), gold); crest.position.set(0, .29, -.01); neck.add(crest);
    const bell = new THREE.Mesh(boxGeo(.05, .07, .05, 1), gold); bell.position.set(-.16, .02, .12); spine.add(bell); // a tag at the belt
    chest.scale.set(1, 1, .78);
  }
  if (o.commander || o.glow) {
    // light she carries, so she reads in a dark hold at phone size: a lit spine bar, arm bands, a ground ring
    const glow = new THREE.MeshBasicMaterial({ color: 0xffc46a });
    const bar = new THREE.Mesh(boxGeo(.05, .34, .03, 1), glow); bar.position.set(0, .4, -.29); spine.add(bar);
    for (const sx of [-1, 1]) { const band = new THREE.Mesh(new THREE.TorusGeometry(.08, .014, 6, 14), glow); band.rotation.x = Math.PI / 2; band.position.y = -.2; (sx > 0 ? lArm : rArm).add(band); }
    const vband = new THREE.Mesh(new THREE.TorusGeometry(.172, .012, 6, 24, Math.PI * 1.2), glow); vband.position.y = .12; vband.rotation.set(Math.PI / 2, 0, -Math.PI * .1 + Math.PI); neck.add(vband);
    visor.emissiveIntensity = .4;
    const ring = new THREE.Mesh(new THREE.RingGeometry(.48, .54, 40), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .45, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .02; root.add(ring);
  }
  const warn = new THREE.Mesh(new THREE.RingGeometry(.74, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: 0, depthWrite: false }));
  warn.rotation.x = -Math.PI / 2; warn.position.y = .03; warn.visible = false; root.add(warn);
  // blob shadow
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .015; root.add(sh);
  root.scale.setScalar(o.scale || 1);
  scene.add(root);
  caster(root); sh.material.opacity = renderer.shadowMap.enabled ? .22 : .35;
  const reg = { suitMat: suit, trimMat: trim, isPlayer: !!o.player, base: { suit: suit.color.clone(), sr: suit.roughness, tr: trim.roughness, se: suit.envMapIntensity, te: trim.envMapIntensity }, shadow: sh }; HUMS.push(reg);
  if (kind !== 'civ' && !bare) suitDesign({ o, kind, ANIME, FULL, suit, trim, spine, neck, pack, helm, lArm, rArm, lFore, rFore, lLeg, rLeg, lKnee, rKnee });
  // ---- anime: Tender's own head and hair, for wherever the helmet comes off. Big eyes that blink and look and talk,
  // a tapered jaw, sculpted dark auburn hair cropped short on one side with a long fringe. The helmet parts and these
  // swap with setHelmet(on).
  const helmParts = ANIME ? [...neck.children].filter(c => c.position.y > .04) : [], animeParts = [];
  let animeFace = null;
  if (ANIME) {
    // Tender has her own head, built to her reference sheets (09c); everyone else gets the shared anime head below
    const TND = (o.hairStyle || 'tender') === 'tender' && !o.look ? tenderHead() : null;
    if (TND) { TND.head.position.set(0, .185, 0); neck.add(TND.head); TND.neck.position.set(0, .03, 0); neck.add(TND.neck); animeParts.push(TND.head, TND.neck); }
    const skinT = TND ? TND.tex : (o.look ? animeFaceTex(o.look) : ANIME_FACE).clone(); skinT.repeat.set(.25, .5); skinT.offset.set(0, .5); skinT.wrapS = skinT.wrapT = THREE.ClampToEdgeWrapping;
    if (!TND) crewHead(o, neck, animeParts, skinT);
    const ucol = new THREE.Mesh(new THREE.CylinderGeometry(.062, .07, .07, 18, 1, true), trim); ucol.position.y = .005; neck.add(ucol); animeParts.push(ucol); // a uniform collar, not a helmet seal
    animeFace = FACES.push({ h: null, tex: skinT, name: o.name || (o.player ? 'TENDER' : ''), nextBlink: Math.random() * 4, fr: 0 }) - 1;
  }
  // the upper chest: everything above the ribs rides on it, so the spine can bend low and the chest can turn high
  const chestJ = new THREE.Group(); chestJ.position.y = .28; spine.add(chestJ);
  for (const c of [...spine.children]) { if (c === chestJ || c.position.y <= .25) continue; spine.remove(c); c.position.y -= .28; chestJ.add(c); }
  // collarbones: the arms hang from them, and so do the shoulder plates
  const clav = [];
  for (const [arm, sd] of [[lArm, 1], [rArm, -1]]) { const cl = new THREE.Group(); cl.position.set(sd * .07, arm.position.y, 0); chestJ.add(cl); chestJ.remove(arm); arm.position.set(sd * .2, 0, 0); cl.add(arm);
    for (const c of [...chestJ.children]) if (c !== cl && Math.sign(c.position.x) === sd && Math.abs(Math.abs(c.position.x) - .27) < .03 && Math.abs(c.position.y - cl.position.y) < .1) { chestJ.remove(c); c.position.x -= sd * .07; c.position.y -= cl.position.y; cl.add(c); }
    clav.push(cl); }
  // the neck under the head: the head nods on top of it
  const headJ = new THREE.Group(); headJ.position.y = .06; neck.add(headJ);
  for (const c of [...neck.children]) { if (c === headJ || c.position.y <= .04) continue; neck.remove(c); c.position.y -= .06; headJ.add(c); }
  const parts = { lArm, rArm, lFore, rFore, lLeg, rLeg, lKnee, rKnee, spine, head: headJ, neck, chest: chestJ, lClav: clav[0], rClav: clav[1], lWrist, rWrist, lAnkle: ankles[0], rAnkle: ankles[1], lToe: toes[0], rToe: toes[1] };
  const cur = ZERO();
  const H_ = {
    bare, anime: ANIME, cls: o.cls, faceMat: faceM, hairMat: bare ? hairMat : null,
    reg, visGeo, root, tilt, hips, shadow: sh, visorMat: visor, weaponMat: wm, warn, cur, parts, hand, suitMat: suit, trimMat: trim, scale: o.scale || 1,
    pose(tgt, k, dt) { blendPose(cur, tgt, k, dt); for (const key in parts) parts[key].rotation.set(cur[key][0], cur[key][1], cur[key][2], 'XYZ'); hips.position.y = HIPY - cur.crouch;
      if (POSTURE[o.cls]) { const [c, hd] = POSTURE[o.cls]; parts.chest.rotation.x += c; parts.head.rotation.x += hd; }
      for (const [key, sd] of [['l', 1], ['r', -1]]) { const gq = cur[key + 'Grip'], ch = fing[key];
        ch.forEach((chain, fi) => chain.forEach((j, i) => { j.rotation.x = gq[0] * [1.35, 1.6, 1.2][i]; if (!i && ch.length > 1) j.rotation.z = sd * (fi - 1.5) * .12 * gq[1]; }));
        const [t1, t2] = thumb[key]; t1.rotation.x = .3 + gq[2] * .7; t2.rotation.x = gq[2] * .9; } },
  };
  const visorFace = ANIME ? FACES[animeFace - 1] : FACES[FACES.length - 1]; visorFace.h = H_; H_.face = visorFace;
  if (ANIME) { const af = FACES[animeFace]; af.h = H_;
    H_.setHelmet = on => { pack.visible = on; collar.visible = on; for (const c of helmParts) c.visible = on; for (const c of animeParts) c.visible = !on; H_.face = on ? visorFace : af; H_.helmet = on; };
    H_.setHelmet(false); }
  for (const m of [suit, trim]) rimLight(m);
  return H_;
}

