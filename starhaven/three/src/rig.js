'use strict';
// Starhaven (3D): the cast. One figure for everybody, dressed per person from a look.
//  - Shapes: limbs are lofted (they taper and swell like a calf or a forearm), the torso narrows to a waist, the head
//    has a jaw, and the face is painted by hand onto the head (eyes that blink and look about, a mouth that talks).
//  - Hair: every lock is a smooth tube hung on a chain of points that are simulated (verlet, as in the kit's
//    verlet.js). Locks keep their styled shape but swing, trail and settle with her movement, and never pass
//    through her head. Braids are the same, with the plaits pressed in.
//  - Cloth: cloaks and skirts are small simulated sheets pinned at the shoulders or the waist; they swing with the
//    legs and lift when she runs.
//  - Motion: every joint is a damped spring chasing its pose (follow-through and settle, never a snap); the walk
//    becomes a run with the hips bobbing and twisting, the shoulders countering them, the head held steady, a lean
//    into speed and a bank into turns.
// The figure faces +Z with its feet at the origin. Joint rotations: hip/shoulder x negative swings the limb forward,
// knee x positive bends the shin back, elbow x negative bends the forearm forward.
(function (S) {
  const R = S.rig = {};
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);

  // ---- who looks like what
  R.LOOKS = {
    wren:   { h: 1.66, fem: 1, skin: '#f6dcc6', hair: '#d8632f', hairD: '#9a3e22', hairL: '#f09a5a', eye: '#7d9690', top: '#2f8f7a', topD: '#1f6656', trim: '#e8c070', legs: '#3b3150', boots: '#6a4430',
              belt: '#7a5632', cloak: '#2c3d74', lining: '#a8343f', hairStyle: 'wren', idle: 'wren', freckles: true, sculpt: true, skinned: true, earring: true, tunic: 0.3, pattern: true, buckle: '#e8c070', mantle: true, fur: '#efe4d2', guards: '#7a5236', strap: '#5e3f28', daggers: true, bow: true, bracer: '#6a4430', collar: '#e8c070', scarf: '#d8434f', quiver: '#7a5032', pouch: '#8a6040' },
    garrick: { gait: { stride: 1.1, swing: 1.5, bob: 1.4, sway: 0.7, lean: 0.05, roll: 0.08 }, idle: 'cross',  h: 1.92, build: 0.95, skin: '#b8805c', hair: '#241812', hairD: '#120a06', hairL: '#4a3424', eye: '#6a4a2a', top: '#6a2a2e', topD: '#4a1a1e', trim: '#c8a060', legs: '#2a2430', boots: '#3a2618',
              belt: '#4a2a1a', hairStyle: 'short', beard: '#241812', tunic: 0.42, pauldron: '#7a7a8a', bracer: '#3a2618', collar: '#c8a060' },
    iris:   { gait: { stride: 1.05, swing: 1.3, bob: 1.6, sway: 1.5 }, idle: 'hip',  h: 1.72, fem: 1, skin: '#f2d6c0', hair: '#e8c060', hairD: '#b88a30', hairL: '#fff0a8', eye: '#5a8ab0', top: '#8a2a3a', topD: '#5a1a28', trim: '#e8c070', legs: '#2a2030', boots: '#3a2a20',
              belt: '#e8c070', hairStyle: 'long', tunic: 0.4, collar: '#e8c070', bracer: '#3a2a20', daggers: true },
    vesper: { gait: { stride: 1.0, swing: 0.45, bob: 0.3, sway: 0.4, lean: 0.04 }, idle: 'cross',  h: 1.86, build: 0.45, skin: '#a87a5e', hair: '#0e0a12', hairD: '#040206', hairL: '#2a2034', eye: '#d8b85a', top: '#1a1622', topD: '#0e0c14', trim: '#4a4a6a', legs: '#141018', boots: '#0e0a10',
              belt: '#2a2436', hairStyle: 'swept', cloak: '#0a0810', lining: '#2a1a3a', tunic: 0.45, collar: '#3a3a5a', bracer: '#1a1622', glowCol: '#5a4a8a' },
    thane:  { gait: { stride: 0.7, swing: 0.35, bob: 0.5, sway: 0.5, lean: -0.03 }, idle: 'clasp',  h: 1.6, build: 0, skin: '#ecdccc', hair: '#141018', hairD: '#06040a', hairL: '#2a2430', eye: '#c8c8e0', top: '#3a3a4a', topD: '#26262e', trim: '#c8c8d8', legs: '#26262e', boots: '#1a1a20',
              belt: '#c8c8d8', hairStyle: 'short', skirt: 0.95, sleeve: 'bell', collar: '#c8c8d8' },
    nessa:  { h: 1.62, fem: 1, skin: '#f0d4c0', hair: '#2a1a14', hairD: '#140c08', hairL: '#4a3428', eye: '#5a4a3a', top: '#5a5a6a', topD: '#3e3e4c', trim: '#8a8a9a', legs: '#3a3440', boots: '#4a3428',
              belt: '#5a4430', hairStyle: 'long', skirt: 0.62, shawl: '#6a4a5a', idle: 'hip', bodice: '#3a3446', apron: '#ece2cc', under: '#4a4458' },
    lissa:  { h: 1.34, fem: 1, young: 1, skin: '#f0d4c0', hair: '#b8864a', hairD: '#7a5428', hairL: '#d8a868', eye: '#4a7a8a', top: '#4a7a4a', topD: '#355a35', trim: '#c8e0a0', legs: '#3a3440', boots: '#5a3e2a',
              belt: '#6a4a2a', hairStyle: 'twinbraids', skirt: 0.56, basket: true, idle: 'clasp', under: '#f0e8d0', collar: '#f4ecd8' },
    // Corvin the pawnbroker: a plum coat with gold edging over a mustard waistcoat, spectacles, a fine grey beard
    corvin: { h: 1.72, build: 0.9, face: 'elder', skin: '#eccaa8', hair: '#9a8e84', hairD: '#6a6058', hairL: '#c8c0b8', eye: '#5a4a3a', top: '#5a3e6a', topD: '#3e2a4c', trim: '#e0b050', legs: '#3a3040', boots: '#2a2018',
              belt: '#e0b050', hairStyle: 'bald', skirt: 0.74, glasses: true, beard: '#c8c0b8', scales: true, vest: '#d8a840', hat: '#5a3e6a', idle: 'cross', coatOpen: 0.42, sleeve: 'bell' },
    // Lord Rowan of the morning: ivory and gold, gold pauldrons, a sky-blue sash, a white cloak
    rowan:  { h: 1.96, build: 0.5, skin: '#f4dcc0', hair: '#f0c860', hairD: '#c0943c', hairL: '#fff2c0', eye: '#3ab878', top: '#f2ead6', topD: '#cdbf9e', trim: '#e8c070', legs: '#3a3a5a', boots: '#6a5030',
              belt: '#e8c070', cloak: '#fff6e0', hairStyle: 'swept', crown: true, tunic: 0.46, glowCol: '#ffe9a8', collar: '#e8c070', pauldron: '#e8c070', sash: '#5a8ae0', bracer: '#3a3a5a', idle: 'regal' },
    folk1:  { h: 1.72, build: 0.7, face: 'elder', skin: '#e8c0a0', hair: '#6a4a34', hairD: '#3a2418', hairL: '#8a6a50', eye: '#4a3020', top: '#a8604a', topD: '#7a4434', trim: '#e8c890', legs: '#3a3438', boots: '#2a2018', belt: '#3a2a1a', hairStyle: 'short', beard: '#6a4a34', apron: '#e8dcc0', idle: 'cross' },
    folk2:  { h: 1.58, fem: 1, build: 0.3, face: 'elder', skin: '#f0d0b8', hair: '#b8b8c0', hairD: '#7a7a84', hairL: '#e8e8f0', eye: '#4a5a7a', top: '#9a6a8a', topD: '#6a4a60', trim: '#f0d8c0', legs: '#3a3440', boots: '#3a2a20', belt: '#4a3428', hairStyle: 'bun', skirt: 0.66, shawl: '#5a8a9a', idle: 'clasp', sleeve: 'bell', under: '#e8dcc8' },
    folk3:  { h: 1.78, build: 0.5, skin: '#c89878', hair: '#2a2420', hairD: '#141010', hairL: '#5a4c44', eye: '#6a4a2a', top: '#3a6a8a', topD: '#28485c', trim: '#c8e0e8', legs: '#2e2a30', boots: '#2a2018', belt: '#3a2a1a', hairStyle: 'short', hood: '#4a5a7a' },
    // more of the city: a woman in the middle of her life, a man without a beard, an old woman who is nobody's soft old woman
    folk5:  { h: 1.66, fem: 1, build: 0.25, skin: '#d8a482', hair: '#5a2e22', hairD: '#33170f', hairL: '#8a5038', eye: '#5a7a4a', top: '#6a5a9a', topD: '#473a70', trim: '#e8d0a0', legs: '#3a3440', boots: '#3a2a20', belt: '#4a3428', hairStyle: 'bun', skirt: 0.7, apron: '#e8dcc8', idle: 'hip', sleeve: 'bell', lips: '#a8564c', lipsL: '#bc6a5e' },
    folk6:  { h: 1.8, build: 0.65, skin: '#e0b290', hair: '#a8783c', hairD: '#6e4a20', hairL: '#d0a25c', eye: '#4a6a8a', top: '#8a5a3a', topD: '#5e3a24', trim: '#e0c890', legs: '#3a3438', boots: '#2a2018', belt: '#3a2a1a', hairStyle: 'short', apron: '#7a5a3a', idle: 'cross' },
    folk7:  { h: 1.63, fem: 1, build: 0.6, face: 'elder', skin: '#9a6a4c', hair: '#5a5460', hairD: '#34303a', hairL: '#8e8894', eye: '#3a2a1a', top: '#5a5a7a', topD: '#3c3c56', trim: '#d8b468', legs: '#2e2a38', boots: '#2a2018', belt: '#c8a050', hairStyle: 'bun', skirt: 0.6, idle: 'cross' },
    // the Dawnhold: a guard in ivory and gold; Ilse, the handmaid who dresses Wren as Aurelle
    guard:  { h: 1.86, build: 0.6, skin: '#ecc8a8', hair: '#7a4a2a', hairD: '#4a2a18', hairL: '#a86a40', eye: '#5a7aa8', top: '#fbf6ec', topD: '#d8c8a8', trim: '#e8c070', legs: '#5a5a8a', boots: '#6a5030',
              belt: '#e8c070', hairStyle: 'short', tunic: 0.5, pauldron: '#e8c070', collar: '#e8c070', cloak: '#e8c070', bracer: '#5a5a8a', idle: 'regal' },
    // Caelum, Lord of the Dusk House: night-dark hair, violet eyes, black and silver, a long dusk cloak
    caelum: { gait: { stride: 1.0, swing: 0.9, bob: 0.8, sway: 0.9, lean: -0.02 },  h: 1.92, build: 0.4, skin: '#ecd0b8', hair: '#1e1a34', hairD: '#0c0a1a', hairL: '#4a4280', eye: '#a888ff', top: '#241e40', topD: '#16122a', trim: '#d0d4f0', legs: '#1a1630', boots: '#2a2238',
              belt: '#d0d4f0', hairStyle: 'swept', tunic: 0.5, cloak: '#141028', collar: '#d0d4f0', pauldron: '#b8bcd8', bracer: '#16122a', glowCol: '#8a7aff', idle: 'cross' },
    // Vael, the Eclipse: tall, black glass and night, eyes of white fire, a black sun behind her head
    vael:   { h: 2.08, fem: 1, skin: '#e4d8f0', hair: '#0a0814', hairD: '#000000', hairL: '#3a2a5a', eye: '#f4f0ff', top: '#0c0818', topD: '#04020a', trim: '#c8b8ff', legs: '#0c0818', boots: '#000000',
              belt: '#c8b8ff', hairStyle: 'long', skirt: 1.05, cloak: '#06040c', collar: '#f0e8ff', sleeve: 'bell', glowCol: '#6a4ad8', halo: true, idle: 'regal' },
    // Mirelle, Starhaven's lamplighter: young, sharp, a long pole she no longer has any use for
    mirelle: { h: 1.5, fem: 1, young: 1, skin: '#f2d2c0', hair: '#a8c0e8', hairD: '#6a80b0', hairL: '#e0ecff', eye: '#e8a040', top: '#3a4a7a', topD: '#283458', trim: '#ffd27a', legs: '#2a2a40', boots: '#5a3a2a',
              belt: '#ffd27a', hairStyle: 'messy', tunic: 0.5, scarf: '#ffd27a', collar: '#ffd27a', pole: true, idle: 'hip' },
    lady:   { h: 1.66, fem: 1, skin: '#f8e0cc', hair: '#e8d8f0', hairD: '#a898c0', hairL: '#fff8ff', eye: '#c87aa8', top: '#ffc8b8', topD: '#e8a090', trim: '#e8c070', legs: '#ffe8e0', boots: '#c89070',
              belt: '#e8c070', hairStyle: 'long', skirt: 1.0, under: '#fff0e8', collar: '#e8c070', sleeve: 'bell', shawl: '#fff4dc', idle: 'clasp' },
    lord:   { h: 1.84, build: 0.4, skin: '#e8c4a4', hair: '#4a3a6a', hairD: '#2a1e44', hairL: '#7a6aa8', eye: '#d8a040', top: '#f0d8a0', topD: '#c8a868', trim: '#fff0c0', legs: '#4a4060', boots: '#4a3020',
              belt: '#c8a050', hairStyle: 'swept', tunic: 0.55, cloak: '#d86a6a', collar: '#fff0c0', idle: 'cross' },
    harpist: { h: 1.74, build: 0.2, skin: '#f0d0b0', hair: '#f0f0f8', hairD: '#b0b0c8', hairL: '#ffffff', eye: '#6aa8d8', top: '#d8e8ff', topD: '#a8b8d8', trim: '#e8c070', legs: '#e8e8f4', boots: '#a89070',
              belt: '#e8c070', hairStyle: 'short', skirt: 0.9, sleeve: 'bell', collar: '#e8c070', idle: 'harp' },
    maid:   { h: 1.56, fem: 1, skin: '#f6dcc6', hair: '#8a4a3a', hairD: '#5a2a20', hairL: '#b86a50', eye: '#6a5aa8', top: '#f8d0dc', topD: '#d8a8b8', trim: '#fffaf0', legs: '#f4e8e8', boots: '#a87a6a',
              belt: '#fffaf0', hairStyle: 'bun', skirt: 0.9, apron: '#fffaf0', under: '#fff4e8', collar: '#fffaf0', sleeve: 'bell', idle: 'clasp' },
    folk4:  { h: 1.2, young: 1, skin: '#f0d4c0', hair: '#d8803a', hairD: '#8a4a20', hairL: '#f0a860', eye: '#4a8a3a', top: '#c88a3a', topD: '#8a5e28', trim: '#f0e0b0', legs: '#3a3a50', boots: '#4a3020', belt: '#5a3e24', hairStyle: 'messy', freckles: true, idle: 'bounce' },
  };

  // ---------------------------------------------------------------- shapes
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  // a smooth profile through points [radius, y], lathed round: limbs, torso, boots
  function loft(pts, col, o) {
    if (pts[0][1] > pts[pts.length - 1][1]) pts = pts.slice().reverse();   // a lathe must run bottom to top, or it turns inside out (and its ink shows instead of it)
    const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))), n = (o && o.n) || 14;
    const pp = c.getPoints(n).map(v => new THREE.Vector2(Math.max(0.0005, v.x), v.y));
    const g = new THREE.LatheGeometry(pp, (o && o.radial) || 16); return M(g, col, o);
  }
  // a limb segment hanging down -Y from its joint: round at the top, swelling, tapering, round at the end
  function limb(j, len, r0, rm, r1, col, o) {
    const m = loft([[0, r0 * 0.9], [r0 * 0.75, r0 * 0.55], [r0, 0], [rm, -len * 0.33], [(rm + r1) / 2, -len * 0.7], [r1, -len], [r1 * 0.7, -len - r1 * 0.55], [0, -len - r1 * 0.85]], col, o);
    if (o && o.flat) m.scale.z = o.flat; j.add(m); return m;
  }
  // the head. Cute (the girls and children): a round crown, full cheeks, a lower face that narrows to a small soft
  // chin, the front a little flattened where the face is drawn. Plain (the men): a squarer jaw.
  // Every face is drawn the anime way; three builds of head. Cute (the girls and children): full cheeks, a small
  // soft chin. Pretty (the young men, Rowan): a narrower, longer lower face coming to a clean pointed chin. Elder
  // (Corvin, Tam, old Mara): rounder and shorter, soft jowls.
  const STY = {
    cute:   { jaw: 0.36, fwd: 0.22, len: 0.19, cheek: 1.06, sx: 0.97, sz: 0.94 },   // round soft cheeks, a gentle jaw, a small chin
    pretty: { jaw: 0.66, fwd: 0.2, len: 0.32, cheek: 0.99, sx: 0.9, sz: 0.95 },
    elder:  { jaw: 0.2, fwd: 0.14, len: 0.14, cheek: 1.07, sx: 0.99, sz: 0.95 },
    heroine: { jaw: 0.46, fwd: 0.18, len: 0.3, cheek: 0.98, sx: 0.87, sz: 0.97, bone: 1, tall: 1.06, soft: 1 },   // the grown women: a slimmer face, high soft cheekbones, a narrow chin
  };
  function shapeHead(geo, r, P) {
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const nx = v.x / r, ny = v.y / r, nz = v.z / r;
      if (ny < 0) {   // a longer lower face that narrows into a real chin, a little forward
        const k = Math.pow(-ny, 1.4), pt = ny < -0.5 ? (-ny - 0.5) / 0.5 : 0;
        v.x *= 1 - 0.2 * k - P.jaw * (P.soft ? Math.pow(pt, 1.6) * (1 - 0.35 * pt * pt) : pt * pt);   // the jaw keeps its width, then turns in to the chin (a softer, rounder one on the heroines)
        v.y *= 1 + P.len * -ny;
        if (nz > 0) v.z *= 1 - 0.06 * -ny;
        const mid = S.clamp(1 - Math.abs(nx) / 0.55, 0, 1);
        if (nz > -0.1) v.z += r * P.fwd * pt * mid;                          // the chin comes forward, as a person's does
        if (ny < -0.75) v.z += r * 0.1 * pt;                                 // and the line under the jaw runs back to the neck
      }
      if (ny > -0.55 && ny < 0.05 && Math.abs(nx) > 0.35) v.x *= P.cheek;     // cheeks
      if (P.bone && ny > -0.42 && ny < -0.08 && Math.abs(nx) > 0.45 && nz > 0.1) v.x *= 1 + 0.035 * Math.sin((ny + 0.42) / 0.34 * Math.PI);   // a cheekbone, high and soft
      if (P.bone && ny < -0.35 && ny > -0.8 && Math.abs(nx) > 0.3) v.x *= 0.97;   // and the cheek hollows a touch below it
      if (nz > 0.6) v.z = r * 0.6 + (v.z - r * 0.6) * 0.86;                  // a slightly flatter face to draw on
      if (ny > 0.1) v.multiplyScalar(1.03);                                     // a rounder crown
      p.setXYZ(i, v.x * P.sx, v.y * (P.tall || 1), v.z * P.sz);
    }
    geo.computeVertexNormals(); return geo;
  }

  // looks changed in the character builder and saved to the game, kept in this browser
  R.saved = id => { try { return (JSON.parse(localStorage.getItem('starhaven3d.looks') || '{}'))[id] || {}; } catch (e) { return {}; } };
  R.build = function (id, over) {
    const L = Object.assign({}, R.LOOKS[id], R.saved(id), over || {}), H = L.h, B = L.build || 0, fem = !!L.fem, young = !!L.young;
    const root = new THREE.Group(), J = {}, sims = [];
    const style = L.face || (young ? 'cute' : fem ? 'heroine' : 'pretty'), P = STY[style], cute = style === 'cute';
    const headR = H * (young ? 0.098 : style === 'heroine' ? 0.077 : fem ? 0.084 : style === 'elder' ? 0.082 : 0.079), legLen = H * (young ? 0.45 : fem ? 0.505 : 0.495), thigh = legLen * 0.5, shin = legLen * 0.47, torsoLen = H * 0.28;
    const hipW = H * (fem ? 0.078 : 0.07 + B * 0.02), waist = H * (fem ? (L.sculpt ? 0.055 : 0.048) : 0.058 + B * 0.03), shW = H * (fem ? 0.1 : 0.115 + B * 0.035);
    const legR = H * (0.03 + B * 0.01), armR = H * (fem ? 0.0205 : 0.025 + B * 0.008);
    const SK = !!L.skinned, Grp = () => SK ? new THREE.Bone() : new THREE.Group();   // a skinned figure's joints are bones
    const joint = (parent, x, y, z, name) => { const j = Grp(); j.position.set(x, y, z); parent.add(j); if (name) J[name] = j; return j; };
    joint(root, 0, 0, 0, 'body');
    joint(J.body, 0, legLen, 0, 'hips');
    joint(J.hips, 0, 0, 0, 'spine');
    joint(J.spine, 0, torsoLen * 0.5, 0, 'chest');
    joint(J.chest, 0, torsoLen * 0.48, 0, 'neck');
    joint(J.neck, 0, H * (L.sculpt ? 0.05 : 0.036), 0, 'head');
    J.back = { segs: [], cz: L.cloak ? -H * 0.072 : null, shW, torsoLen, legLen, H };   // what lies on her back, layer by layer: cloak, then bow and quiver, then hair over all of it

    // ---- the torso: hips, a waist, the ribcage, rounded shoulders; flattened front to back
    const tor = loft([[0, -0.03], [hipW * 0.9, -0.015], [hipW * 1.06, torsoLen * 0.08], [waist, torsoLen * 0.42], [shW * (fem ? 0.74 : 0.82), torsoLen * 0.74], [shW * 0.9, torsoLen * 0.9], [shW * 0.55, torsoLen * 1.0], [H * 0.03, torsoLen * 1.04]], L.top, { radial: 20 });
    tor.scale.z = 0.7; if (!SK) J.spine.add(tor);
    if (L.sculpt && fem && !SK) { const pel = M(new THREE.SphereGeometry(hipW * 1.22, 16, 10), L.legs, { inkW: 0.6 }); pel.scale.set(1.08, 0.62, 0.78); pel.position.y = -H * 0.018; J.hips.add(pel); }   // the pelvis: her hips, below the tunic
    if (L.scarf) {   // a red scarf round her neck, knotted at the back; its tails fly out behind her (simulated, like her hair)
      const sc = M(new THREE.TorusGeometry(H * 0.036, H * 0.015, 8, 18), L.scarf, { inkW: 0.7 }); sc.rotation.x = Math.PI / 2 + 0.15; sc.scale.set(1, 0.8, 1); sc.position.y = torsoLen * 1.02; J.spine.add(sc);
      const kn = new THREE.Group(); kn.position.set(-shW * 0.3, torsoLen * 0.97, H * 0.032); J.spine.add(kn);   // knotted at the side of her throat, two short tails
      kn.add(M(new THREE.SphereGeometry(H * 0.012, 8, 6), L.scarf, { ink: false }));
      for (const [rz, l] of [[0.35, 0.075], [-0.15, 0.06]]) { const t = M(new THREE.ConeGeometry(H * 0.014, H * l, 6), L.scarf, { inkW: 0.5 }); t.scale.z = 0.4; t.rotation.set(0.25, 0, Math.PI + rz); t.position.set(Math.sin(rz) * H * l * 0.5, -H * l * 0.5, H * 0.004); kn.add(t); } }
    if (L.quiver) {   // a quiver on her back, slanted, three grey-goose fletchings showing over her shoulder
      const qz = -H * (L.cloak ? 0.12 : 0.07), q = new THREE.Group(); q.position.set(-H * 0.045, torsoLen * 0.6, qz); q.rotation.set(-0.12, 0, 0.42); J.spine.add(q); J.quiverTop = V(-H * 0.045 - 0.41 * H * 0.2, torsoLen * 0.6 + 0.91 * H * 0.2, qz); J.back.segs.push({ ax: -H * 0.045 + 0.41 * H * 0.13, ay: torsoLen * 0.6 - 0.91 * H * 0.13, bx: -H * 0.045 - 0.41 * H * 0.2, by: torsoLen * 0.6 + 0.91 * H * 0.2, z: qz, w: H * 0.032 });
      q.add(M(new THREE.CylinderGeometry(H * 0.026, H * 0.02, H * 0.27, 10), L.quiver, { inkW: 0.7 }));
      const qb = M(new THREE.TorusGeometry(H * 0.026, H * 0.005, 4, 12), L.trim, { ink: false }); qb.rotation.x = Math.PI / 2; qb.position.y = H * 0.12; q.add(qb);
      // three arrows standing in it, point down as a real quiver holds them: a little shaft, two crossed feather vanes and a nock showing over her shoulder
      const vane = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(H * 0.011, H * 0.01); s.lineTo(H * 0.011, H * 0.048); s.lineTo(0, H * 0.056); s.lineTo(0, 0); return new THREE.ShapeGeometry(s); })();
      for (let i = 0; i < 3; i++) { const ar = new THREE.Group(); ar.position.set((i - 1) * H * 0.013, H * 0.125, (i === 1 ? -1 : 1) * H * 0.004); ar.rotation.z = (i - 1) * 0.12; q.add(ar);
        const sh = M(new THREE.CylinderGeometry(H * 0.0032, H * 0.0032, H * 0.085, 5), '#c8a070', { ink: false }); sh.position.y = H * 0.042; ar.add(sh);
        const fc = i === 1 ? '#f4f0e8' : i === 0 ? '#9aa4b4' : (L.trim || '#c85a4a'), fm = new THREE.MeshToonMaterial({ color: fc, side: THREE.DoubleSide, gradientMap: S.gfx.gmap });
        for (let k = 0; k < 2; k++) { const v = new THREE.Mesh(vane, fm); v.position.y = H * 0.03; v.rotation.y = k * Math.PI / 2 + i * 0.5; const v2 = new THREE.Mesh(vane, fm); v2.position.y = H * 0.03; v2.rotation.y = k * Math.PI / 2 + Math.PI + i * 0.5; ar.add(v, v2); }
        const nk = M(new THREE.CylinderGeometry(H * 0.0045, H * 0.0035, H * 0.008, 6), '#3a2a20', { ink: false }); nk.position.y = H * 0.088; ar.add(nk); } }
    if (L.pouch) { const pu = M(new THREE.BoxGeometry(H * 0.05, H * 0.045, H * 0.025), L.pouch, { inkW: 0.6 }); pu.position.set(-hipW * 0.95, torsoLen * 0.05, hipW * 0.45); pu.rotation.y = -0.6; J.spine.add(pu);
      const fl = M(new THREE.BoxGeometry(H * 0.052, H * 0.018, H * 0.027), S.shade(L.pouch, 0.75), { ink: false }); fl.position.set(-hipW * 0.95, torsoLen * 0.05 + H * 0.016, hipW * 0.45); fl.rotation.y = -0.6; J.spine.add(fl); }
    if (L.collar) { const c = M(new THREE.TorusGeometry(H * 0.038, H * 0.009, 6, 16), L.collar, { ink: false }); c.rotation.x = Math.PI / 2; c.position.y = torsoLen * 1.0; J.spine.add(c); }
    { const b = M(new THREE.CylinderGeometry(waist * 1.12, hipW * 1.05, H * 0.03, 20, 1, true), L.belt, { ink: false, side: THREE.DoubleSide }); b.scale.z = 0.72; b.position.y = torsoLen * 0.12; J.spine.add(b);
      if (L.buckle) { const bz = SK ? 0.82 : 0.74, bw = SK ? hipW * 1.125 / 1.18 : (waist * 1.12 + hipW * 1.05) / 2;   // a broader belt over the tunic's top, with a gold buckle and its tongue; round the skin of a seamless body, not inside it
        const b2 = M(new THREE.CylinderGeometry(SK ? hipW * 1.09 : waist * 1.2, hipW * 1.16, H * 0.034, 24, 1, true), L.belt, { inkW: 0.5, side: THREE.DoubleSide }); b2.scale.z = bz; b2.position.y = torsoLen * 0.12; J.spine.add(b2);
        const bk = M(new THREE.TorusGeometry(H * 0.016, H * 0.004, 4, 4), L.buckle, { inkW: 0.4 }); bk.rotation.z = Math.PI / 4; bk.scale.set(1.2, 1, 0.8); bk.position.set(0, torsoLen * 0.12, bw * 1.18 * bz + H * 0.004); J.spine.add(bk);
        const tg = M(new THREE.BoxGeometry(H * 0.026, H * 0.003, H * 0.003), L.buckle, { ink: false }); tg.position.set(0, torsoLen * 0.12, bw * 1.18 * bz + H * 0.006); J.spine.add(tg); } }
    if (L.mantle) {   // a mantle round her shoulders, open at the throat, with a hem of trim: it gives the cloak depth from every side
      const R = shW * 1.3, t0 = Math.asin(Math.min(0.9, H * 0.05 / R)), gap = 0.5, mg = new THREE.SphereGeometry(R, 32, 10, Math.PI / 2 + gap, Math.PI * 2 - gap * 2, t0, Math.PI * 0.5 - t0 + 0.12);
      const sy = 0.62, sz = H * 0.085 / R, mm = new THREE.Mesh(mg, clothMat(L.cloak, L.trim)); mm.scale.set(1, sy, sz); mm.position.y = torsoLen * 1.02 - R * sy * Math.cos(t0); mm.castShadow = true;
      S.gfx.ink(mm, 0.6); J.spine.add(mm); J.mantle = mm; J.mantleRest = mg.attributes.position.array.slice(); J.mantleArm = armR * (fem ? 1.45 : 1.2) * 1.14;   /* the mantle lies over her arms: see fitMantle */
      const cl = M(new THREE.TorusGeometry(H * 0.011, H * 0.0035, 6, 14), L.buckle || L.trim, { inkW: 0.4 }); cl.position.set(0, torsoLen * 0.93, H * 0.062); J.spine.add(cl);   // the clasp, a gold ring with a stone
      const st = new THREE.Mesh(new THREE.SphereGeometry(H * 0.006, 8, 6), S.gfx.glow(L.lining || '#c04050')); st.position.copy(cl.position); J.spine.add(st);
    }
    if (L.bodice) { const bd = M(new THREE.CylinderGeometry(waist * 1.06, hipW * 1.0, torsoLen * 0.34, 18, 1, true), L.bodice, { side: THREE.DoubleSide, inkW: 0.7 }); bd.scale.z = 0.74; bd.position.y = torsoLen * 0.25; J.spine.add(bd);   // a laced bodice cinching the waist
      for (let i = 0; i < 3; i++) { const x = M(new THREE.BoxGeometry(waist * 0.5, H * 0.003, H * 0.003), L.trim, { ink: false }); x.position.set(0, torsoLen * (0.17 + i * 0.07), waist * 0.79); x.rotation.z = (i % 2 ? 1 : -1) * 0.5; J.spine.add(x); } }
    if (L.vest) { const v = M(new THREE.CylinderGeometry(waist * 1.0, waist * 1.08, torsoLen * 0.62, 16, 1, true, -0.75, 1.5), L.vest, { side: THREE.DoubleSide, inkW: 0.7 }); v.scale.z = 0.74; v.position.y = torsoLen * 0.5; J.spine.add(v);   // a waistcoat front with gold buttons
      for (let i = 0; i < 3; i++) { const bt = new THREE.Mesh(new THREE.SphereGeometry(H * 0.007, 6, 4), S.gfx.glow('#fff0b0')); bt.position.set(0, torsoLen * (0.32 + i * 0.13), waist * 0.78); J.spine.add(bt); }
      const ch = new THREE.Mesh(new THREE.TorusGeometry(waist * 0.5, H * 0.003, 4, 12, Math.PI), S.gfx.glow('#e0b050')); ch.position.set(waist * 0.35, torsoLen * 0.3, waist * 0.76); ch.rotation.z = Math.PI; J.spine.add(ch); }   // a watch chain
    if (L.sash) { const s = M(new THREE.TorusGeometry(shW * 0.78, H * 0.014, 5, 24), L.sash, { inkW: 0.6 }); s.scale.set(0.95, 1.25, 0.6); s.rotation.set(0, 0, 0.75); s.position.y = torsoLen * 0.55; J.spine.add(s); }
    if (L.apron) { const a = M(new THREE.BoxGeometry(hipW * 1.8, legLen * 0.75, H * 0.008), L.apron, { ink: false }); a.position.set(0, -legLen * 0.3, hipW * 0.78); J.hips.add(a); }
    if (L.shawl) { const s = M(new THREE.TorusGeometry(shW * 0.62, H * 0.03, 8, 20), L.shawl); s.rotation.x = Math.PI / 2; s.scale.set(1, 0.7, 1); s.position.y = torsoLen * 0.9; J.spine.add(s); }
    if (L.hood) { const h = M(new THREE.TorusGeometry(shW * 0.6, H * 0.04, 8, 16, Math.PI), L.hood); h.rotation.x = Math.PI / 2 + 0.3; h.rotation.z = Math.PI; h.position.set(0, torsoLen * 0.96, -H * 0.03); J.spine.add(h); }

    // ---- legs: hip > knee > ankle, a boot and a foot
    for (const sd of [-1, 1]) {
      const n = sd < 0 ? 'R' : 'L';
      const hip = joint(J.hips, sd * hipW * 0.55, 0, 0, 'hip' + n); if (!SK) limb(hip, thigh, legR * 1.2, legR * 1.15, legR * 0.82, L.legs);
      const knee = joint(hip, 0, -thigh, 0, 'knee' + n); if (!SK) limb(knee, shin, legR * 0.84, legR * 0.92, legR * 0.62, L.legs);
      const ank = joint(knee, 0, -shin, 0, 'ank' + n);
      if (!SK) { const boot = loft([[legR * 0.95, shin * 0.42], [legR * 1.02, shin * 0.2], [legR * 0.86, 0.01], [0, 0]], L.boots); ank.add(boot); }
      if (!SK) { const heel = M(new THREE.SphereGeometry(legR, 14, 10), L.boots); heel.scale.set(1.0, 0.62, 1.25); heel.position.set(0, -legR * 0.2, legR * 0.35); ank.add(heel); }
      const toe = joint(ank, 0, -legR * 0.25, legR * 0.95, 'toe' + n);   // the ball of the foot: it bends as she pushes off
      if (!SK) { const tm = M(new THREE.SphereGeometry(legR * 0.92, 14, 10), L.boots); tm.scale.set(1.0, 0.6, 1.35); tm.position.set(0, 0.0, legR * 0.45); toe.add(tm); }
      { const t = M(new THREE.TorusGeometry(legR * (SK ? 0.8 : 1.03), legR * (SK ? 0.09 : 0.12), 5, 14), S.shade(L.boots, 1.25), { ink: false }); t.rotation.x = Math.PI / 2; t.position.y = -shin * 0.58; knee.add(t); }   /* a strap round the boot: on the skinned leg, snug to it rather than floating round it */
    }
    // ---- arms: shoulder > elbow > wrist, a hand with a thumb
    const upper = H * 0.165, fore = H * 0.15;
    for (const sd of [-1, 1]) {
      const n = sd < 0 ? 'R' : 'L';
      const clav = joint(J.chest, sd * shW * 0.22, torsoLen * 0.4, 0, 'clav' + n);   // the collarbone: lets a shoulder lift and roll
      const sh = joint(clav, sd * shW * 0.64, -torsoLen * 0.02, 0, 'sh' + n); if (!SK) limb(sh, upper, armR * (fem ? 1.45 : 1.2), armR * 1.12, armR * 0.9, L.top);
      if (L.pauldron) {   // two overlapping plates over the shoulder, flat and close (not a ball), a fine light edge on each
        for (let k = 0; k < 2; k++) { const r = armR * (1.42 - k * 0.14), pd = M(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.38), L.pauldron, { emissive: '#6a4a10', ei: 0.2, inkW: 0.6 });
          pd.scale.set(1.12, 0.5, 0.95); pd.position.y = armR * (0.25 - k * 0.42); pd.rotation.z = sd * -(0.3 + k * 0.12); sh.add(pd);
          const rim = M(new THREE.TorusGeometry(r * Math.sin(Math.PI * 0.38) * 1.0, armR * 0.07, 4, 18), '#fff0c0', { ink: false }); rim.rotation.x = Math.PI / 2; rim.scale.set(1.12, 0.95, 1); rim.position.y = pd.position.y + r * Math.cos(Math.PI * 0.38) * 0.5; rim.rotation.y = sd * -(0.3 + k * 0.12); sh.add(rim); } }
      const el = joint(sh, 0, -upper, 0, 'el' + n); if (!SK) limb(el, fore, armR * 0.95, armR * 1.0, armR * 0.72, L.bracer || L.top);
      if (L.sleeve === 'bell') {   // a wide sleeve, flaring from the elbow, edged in the trim
        const bs = M(new THREE.CylinderGeometry(armR * 1.15, armR * 2.3, fore * 0.62, 12, 1, true), L.top, { side: THREE.DoubleSide, inkW: 0.7 }); bs.position.y = -fore * 0.52; el.add(bs);
        const bt = M(new THREE.TorusGeometry(armR * 2.25, armR * 0.18, 5, 14), L.trim, { ink: false }); bt.rotation.x = Math.PI / 2; bt.position.y = -fore * 0.83; el.add(bt); }
      if (L.bracer) { const c = M(new THREE.TorusGeometry(armR * 0.98, armR * 0.16, 5, 12), L.trim, { ink: false }); c.rotation.x = Math.PI / 2; c.position.y = -fore * 0.15; el.add(c); }
      const wr = joint(el, 0, -fore, 0, 'wr' + n);
      if (L.sculpt) { const hR = armR * (SK ? 1.65 : 1.38); J.handK = SK ? 1.65 / 1.2 : 1.38;   /* a grown woman's hand: wrist to fingertip about a tenth of her height (they were two-thirds of that, and looked like a child's) */   // a real hand: a palm, a wrist bone, four fingers and a thumb in two joints each, that curl as she grips, gestures or rests
        const hm = S.gfx.mat(L.skin, { skin: true }), palm = new THREE.Mesh(new THREE.SphereGeometry(hR * 0.92, 14, 10), hm); palm.scale.set(0.58, 1.05, 1.02); palm.position.y = -hR * 0.9; if (!SK) { wr.add(palm); S.gfx.ink(palm, 0.5); }
        const wb = new THREE.Mesh(new THREE.SphereGeometry(hR * 0.22, 8, 6), hm); wb.position.set(-sd * hR * 0.18, hR * 0.1, -hR * 0.52); if (!SK) wr.add(wb);   // the knob of the wrist
        J['fingers' + n] = [];
        for (let f = 0; f < 4; f++) { const fz = hR * (0.52 - f * 0.345), fl = hR * (f === 1 ? 0.62 : f === 3 ? 0.45 : f === 0 ? 0.55 : 0.58), fr = hR * (0.135 - f * 0.01);   /* slimmer, with a little air between them */
          const base = Grp(); base.position.set(0, -hR * 1.72, fz); base.rotation.set((1.5 - f) * 0.07, 0, sd * 0.06); wr.add(base);   /* fanned a touch */
          const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(fr, fl, 3, 6), hm); s1.position.y = -fl * 0.55; if (!SK) base.add(s1);
          const mid = Grp(); mid.position.y = -fl * 1.08; base.add(mid); const s2 = new THREE.Mesh(new THREE.CapsuleGeometry(fr * 0.9, fl * 0.8, 3, 6), hm); s2.position.y = -fl * 0.45; if (!SK) mid.add(s2);
          J['fingers' + n].push({ base, mid }); }
        const tb = Grp(); tb.position.set(sd * hR * 0.12, -hR * 0.75, hR * 0.62); tb.rotation.set(0.7, 0, sd * 0.35); wr.add(tb);
        const t1 = new THREE.Mesh(new THREE.CapsuleGeometry(hR * 0.2, hR * 0.45, 3, 6), hm); t1.position.y = -hR * 0.3; if (!SK) tb.add(t1);
        const tm = Grp(); tm.position.y = -hR * 0.62; tb.add(tm); const t2 = new THREE.Mesh(new THREE.CapsuleGeometry(hR * 0.18, hR * 0.38, 3, 6), hm); t2.position.y = -hR * 0.25; if (!SK) tm.add(t2);
        J['thumb' + n] = { base: tb, mid: tm };
      } else {
      const hand = M(new THREE.SphereGeometry(armR * 0.98, 12, 10), L.skin, { skin: true }); hand.scale.set(0.72, 1.0, 1.08); hand.position.y = -armR * 0.95; wr.add(hand);   // the palm, then four fingers, gently curled
      for (let f = 0; f < 4; f++) { const fz = armR * (0.48 - f * 0.32), fl = armR * (f === 1 ? 0.95 : f === 3 ? 0.7 : 0.85), fg = M(new THREE.CapsuleGeometry(armR * 0.19, fl, 3, 6), L.skin, { ink: false, skin: true });
        fg.position.set(0, -armR * 1.7 - fl * 0.4, fz); fg.rotation.x = -0.18 - f * 0.05; fg.rotation.z = sd * 0.12; wr.add(fg); }
      const th = M(new THREE.CapsuleGeometry(armR * 0.32, armR * 0.6, 3, 6), L.skin, { ink: false }); th.position.set(0, -armR * 0.6, armR * 0.75); th.rotation.x = 0.6; wr.add(th);
      }
      if (L.sculpt) { const hR = armR * (SK ? 1.65 : 1.38); joint(wr, -sd * hR * 0.48, -hR * 1.84, 0, 'grip' + n); }   /* in the fist: where the curled fingers close round a handle */
      else joint(wr, 0, -armR * 1.5, armR * 0.25, 'grip' + n);
    }

    // ---- the head and face
    if (L.sculpt && !SK) { S.head.neck(J, L, H, H * 0.08); S.head.shoulders(J, L, H, shW, torsoLen); }   // a real neck, the slope of the shoulders, collarbones where the neckline is open
    else { const neckM = loft([[H * 0.024 * (1 + B * 0.3), -H * 0.01], [H * 0.021 * (1 + B * 0.3), H * 0.03], [H * 0.02, H * 0.055]], L.skin, { ink: false, skin: true }); J.neck.add(neckM); }
    J.headR = headR;
    J.headRig = S.head.build(J, L, headR, style); J.headM = J.headRig.head;   // a sculpted head on face bones, cut to who they are (src/head.js)
    // a drawing of the same face, for the little portraits in the talking box
    const fc = document.createElement('canvas'); fc.width = fc.height = 512; const ftex = new THREE.CanvasTexture(fc);
    J.face = { canvas: fc, tex: ftex, key: '', cute, style };
    if (L.glasses) {   // little round spectacles, sitting on the painted eyes, with a bridge and arms back to the ears
      const gm = S.gfx.glow('#c8a050'), HR = J.headRig.P, E = { ew: HR.eyeR, ex: HR.eyeX, ey: HR.eyeY }, gy = headR * 0.95 + E.ey * headR;
      for (const sd of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(headR * E.ew * 1.35, headR * 0.02, 4, 18), gm); r.position.set(sd * headR * E.ex * 0.98, gy, headR * 0.99); J.head.add(r);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.012, headR * 0.012, headR * 0.8, 4), gm); arm.rotation.x = Math.PI / 2; arm.position.set(sd * headR * 0.82, gy + headR * 0.02, headR * 0.55); J.head.add(arm); }
      const br = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.08, headR * 0.016, 4, 8, Math.PI), gm); br.position.set(0, gy + headR * 0.04, headR * 1.0); J.head.add(br);
    }

    // ---- hair: a crown shaped to a hairline, then the locks
    hair(J, L, headR, H, sims);
    if (L.hat) {   // a soft velvet cap, tipped back, with a gold band and a tassel
      const hg = new THREE.Group(); hg.position.set(0, headR * 1.62, -headR * 0.12); hg.rotation.x = -0.25; J.head.add(hg);
      const crown = M(new THREE.SphereGeometry(headR * 0.86, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), L.hat); crown.scale.set(1, 0.7, 1); hg.add(crown);
      const band = M(new THREE.CylinderGeometry(headR * 0.86, headR * 0.86, headR * 0.16, 18, 1, true), '#e0b050', { ink: false, side: THREE.DoubleSide }); band.position.y = headR * 0.02; hg.add(band);
      const tas = M(new THREE.SphereGeometry(headR * 0.1, 8, 6), '#e0b050', { ink: false }); tas.position.set(0, headR * 0.62, 0); hg.add(tas);
    }
    if (L.halo) {   // the Eclipse's halo: a black sun ringed with white fire, behind her head
      const hg = new THREE.Group(); hg.position.set(0, headR * 1.1, -headR * 1.4); J.head.add(hg);
      hg.add(S.gfx.glowSprite('#f0e8ff', headR * 6, 0.85)); const disc = new THREE.Mesh(new THREE.CircleGeometry(headR * 1.6, 28), new THREE.MeshBasicMaterial({ color: '#000000', side: THREE.DoubleSide })); disc.position.z = -0.01; disc.renderOrder = 3; hg.add(disc); }
    if (L.circlet) {   // Aurelle's circlet: a thin gold band across the brow, a little sun at its centre
      const ci = M(new THREE.TorusGeometry(headR * 1.04, headR * 0.035, 5, 28), '#e8c070', { emissive: '#8a6018', ei: 0.35, ink: false }); ci.rotation.x = Math.PI / 2 - 0.32; ci.position.y = headR * 1.32; J.head.add(ci);
      const sun = new THREE.Mesh(new THREE.CircleGeometry(headR * 0.12, 12), S.gfx.glow('#fff0b0')); sun.position.set(0, headR * 1.42, headR * 1.0); J.head.add(sun);
      const tw = S.gfx.glowSprite('#fff4c0', headR * 1.2, 0.5); tw.position.copy(sun.position); J.head.add(tw); }
    if (L.crown) {   // Rowan's crown: antlers of morning that give off their own light
      const gm = S.gfx.glow('#ffe9a8');
      for (const sd of [-1, 1]) { const a = new THREE.Group(); a.position.set(sd * headR * 0.5, headR * 1.75, -headR * 0.1); a.rotation.z = sd * -0.45; J.head.add(a);
        const tube = (pts, r) => { const c = new THREE.CatmullRomCurve3(pts); a.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, r, 6), gm)); };
        tube([V(0, 0, 0), V(sd * headR * 0.15, headR * 0.6, 0), V(sd * headR * 0.1, headR * 1.3, -headR * 0.1)], headR * 0.05);
        tube([V(sd * headR * 0.12, headR * 0.45, 0), V(sd * headR * 0.45, headR * 0.7, 0), V(sd * headR * 0.6, headR * 0.95, 0)], headR * 0.035);
        tube([V(sd * headR * 0.14, headR * 0.9, -headR * 0.05), V(-sd * headR * 0.15, headR * 1.15, 0), V(-sd * headR * 0.2, headR * 1.4, 0)], headR * 0.03); }
      const halo = S.gfx.glowSprite('#ffe9a8', H * 0.9, 0.3); halo.position.y = headR * 1.8; J.head.add(halo);
    }

    // ---- a hunter's things, and later a Dusk lady's: a fur collar and cuffs, knee guards, a strap for the quiver, a knife at the thigh
    if (L.fur) { const puff = (par, y, R, n, r, z0, sq, tip) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (tip || 0), k = 0.85 + S.rnd(i + R * 900) * 0.4, c = M(new THREE.IcosahedronGeometry(r * k, 1), i % 3 ? L.fur : S.shade(L.fur, 0.9), { inkW: 0.4 }); c.scale.set(1, 1.25, 0.9); c.position.set(Math.sin(a) * R, y + (S.rnd(i + 3) - 0.5) * r * 0.5, Math.cos(a) * R * (sq || 1) + (z0 || 0)); par.add(c); } };
      puff(J.spine, torsoLen * 1.0, H * 0.05, 15, H * 0.0165, -H * 0.006, 0.9); puff(J.spine, torsoLen * 0.955, H * 0.064, 18, H * 0.017, -H * 0.008, 0.86, 0.17); for (const n of ['R', 'L']) { puff(J['knee' + n], -shin * 0.53, legR * 0.9, 10, legR * 0.34); puff(J['knee' + n], -shin * 0.59, legR * 0.93, 10, legR * 0.31, 0, 1, 0.3); } }
    if (L.guards) for (const n of ['R', 'L']) { const kn = J['knee' + n], g = M(new THREE.SphereGeometry(legR * 1.18, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.42), L.guards, { inkW: 0.5 }); g.scale.set(0.92, 0.5, 1.12); g.rotation.x = Math.PI / 2; g.position.set(0, -shin * 0.02, legR * 0.55); kn.add(g);
      for (const y of [0.05, -0.1]) { const b = M(new THREE.TorusGeometry(legR * 0.98, legR * 0.08, 4, 14), S.shade(L.boots, 0.8), { ink: false }); b.rotation.x = Math.PI / 2; b.position.y = shin * y; kn.add(b); }
      for (const y of [0.14, 0.28]) { const b = M(new THREE.TorusGeometry(legR * 0.84, legR * 0.075, 4, 14), S.shade(L.boots, 0.7), { ink: false }); b.rotation.x = Math.PI / 2; b.position.y = shin * (y - 1); kn.add(b); const bk = M(new THREE.BoxGeometry(legR * 0.3, legR * 0.24, legR * 0.1), L.buckle || L.trim, { ink: false }); bk.position.set(0, shin * (y - 1), legR * 0.88); kn.add(bk); } }
    if (L.strap) {   // a small knife in its sheath on her right thigh (and the quiver's strap, laid on once her body is built: see below)
      const th = J.hipR, bd = M(new THREE.TorusGeometry(legR * 1.24, legR * 0.13, 4, 16), L.strap, { ink: false }); bd.rotation.x = Math.PI / 2; bd.position.y = -thigh * 0.5; th.add(bd); const sh = M(new THREE.BoxGeometry(H * 0.012, H * 0.062, H * 0.022), S.shade(L.strap, 0.7), { inkW: 0.4 }); sh.position.set(-legR * 1.32, -thigh * 0.56, 0); th.add(sh); const hd = M(new THREE.CylinderGeometry(H * 0.005, H * 0.006, H * 0.03, 6), '#c8a878', { inkW: 0.3 }); hd.position.set(-legR * 1.32, -thigh * 0.56 + H * 0.045, 0); th.add(hd); }
    // ---- what they carry
    if (L.daggers) { J.daggers = []; for (const n of ['R', 'L']) { const d = dagger(H); J.daggers.push(d); J['grip' + n].add(d); } }
    if (L.bow) { J.bowM = bow(H); const rz = 0.95, zb = -H * (L.cloak ? 0.13 : 0.085), sc = 0.62; J.bowBack = joint(J.spine, 0, torsoLen * 0.58, zb); J.bowBack.rotation.z = rz; J.bowBack.add(J.bowM);
      const gx = H * 0.42 * 0.04 * sc; J.bowM.position.set(gx, 0, 0); J.bowM.scale.setScalar(sc); J.bowRest = { pos: J.bowM.position.clone(), sc };   /* the grip at the middle of her back, the limbs from right shoulder to left hip */
      const dx = -Math.sin(rz) * H * 0.24, dy = Math.cos(rz) * H * 0.24; J.back.segs.push({ ax: dx, ay: torsoLen * 0.58 + dy, bx: -dx, by: torsoLen * 0.58 - dy, z: zb, w: H * 0.045 }); }
    if (L.pole) { const pl = M(new THREE.CylinderGeometry(H * 0.008, H * 0.008, H * 1.5, 5), '#4a3a2a', { inkW: 0.5 }); pl.position.y = H * 0.2; pl.rotation.z = 0.15; J.gripR.add(pl);
      const hk = M(new THREE.TorusGeometry(H * 0.025, H * 0.004, 4, 10, Math.PI * 1.4), '#c8a050', { ink: false }); hk.position.y = H * 0.95; pl.add(hk); }
    if (L.broom) { const br = M(new THREE.CylinderGeometry(H * 0.009, H * 0.009, H * 0.75, 5), '#8a6440', { inkW: 0.5 }); br.position.y = -H * 0.2; br.rotation.x = 0.4; J.gripR.add(br);
      const bris = M(new THREE.ConeGeometry(H * 0.05, H * 0.14, 8), '#c8a060', { inkW: 0.5 }); bris.position.y = -H * 0.4; br.add(bris); }
    if (L.carry) { const lg = new THREE.Group(); lg.position.set(0, torsoLen * 0.62, H * 0.11); J.spine.add(lg);
      for (let i = 0; i < 4; i++) { const l = M(new THREE.CylinderGeometry(H * 0.022, H * 0.022, H * 0.24, 7), i % 2 ? '#7a5638' : '#6a4a30', { inkW: 0.5 }); l.rotation.z = Math.PI / 2; l.position.set(0, (i % 2) * H * 0.04, (i >> 1) * H * 0.04 - H * 0.02); lg.add(l); } }
    if (L.basket) { const b = M(new THREE.CylinderGeometry(H * 0.08, H * 0.06, H * 0.07, 12, 1, true), '#a8804a', { side: THREE.DoubleSide }); b.position.y = -H * 0.05; J.gripL.add(b); }
    if (L.scales) { const s = new THREE.Group(); s.position.set(hipW * 1.1, torsoLen * 0.02, hipW * 0.3); J.spine.add(s); s.add(M(new THREE.BoxGeometry(H * 0.12, H * 0.006, H * 0.006), '#c8a050', { ink: false })); for (const sd of [-1, 1]) { const p = M(new THREE.CylinderGeometry(H * 0.03, H * 0.02, H * 0.008, 10), '#c8a050', { ink: false }); p.position.set(sd * H * 0.055, -H * 0.05, 0); s.add(p); } }

    // ---- cloth: a skirt or tunic hem pinned round the waist, a cloak pinned across the shoulders
    if (L.under) sims.push(cloth(root, { ring: true, cols: 12, rows: 4, col: L.under, trim: L.trim, len: legLen * (L.skirt || L.tunic) * 1.62, r0: hipW * 1.02, flare: 1.5, at: J.spine, y: torsoLen * 0.08, H }));   // a petticoat or underskirt showing below the hem
    if (L.skirt || L.tunic) sims.push(cloth(root, { ring: true, gown: (L.skirt || 0) >= 0.9, gap: L.coatOpen || 0, cols: (L.skirt || 0) >= 0.9 ? 20 : L.pattern ? 20 : 14, rows: (L.skirt || 0) >= 0.9 ? 8 : L.pattern ? 7 : 5, pat: L.pattern, slits: L.pattern && (L.skirt || 0) < 0.9 ? [5, 14] : null, slitRow: 2, hold: L.pattern && (L.skirt || 0) < 0.9 ? 0.2 : null,   /* a split tunic parts at the sides; a floor-length gown does not, or her legs step out through it */ col: L.skirt ? L.top : L.topD, trim: L.trim, len: L.skirt ? legLen * L.skirt * 1.45 : legLen * L.tunic * 1.35, r0: hipW * (L.pattern ? 1.1 : 1.08), hips: SK && L.pattern && (L.skirt || 0) < 0.9 ? 0.15 : 0, flare: L.skirt ? 1.55 : L.pattern ? 1.42 : 1.4, at: J.spine, y: torsoLen * 0.1, H }));
    if (L.train) sims.push(cloth(root, { under: true, ring: false, cols: 11, rows: 8, col: L.train, trim: L.trim, edge: L.trim, fan: 1.15, fold: 0.012, len: legLen * 1.2, w: hipW * 1.95, at: J.spine, y: torsoLen * 0.12, z: -hipW * 0.9, H }));   // a train, sweeping the ground behind her
    if (L.cloak && !L.noCape) sims.push(cloth(root, { back: true, lining: L.lining || S.shade(L.cloak, 0.62), trim: L.trim, pat: L.cloakPat, fan: -0.04, ring: false, cols: 9, rows: 7, col: L.cloak, len: H * (L.cloakLen || (id === 'rowan' ? 0.6 : 0.5)), w: shW * 1.74, at: J.chest, y: torsoLen * 0.42, z: -H * 0.065, H }));

    const sh = S.gfx.blob(H * 0.22); sh.position.y = 0.02; root.add(sh); J.blob = sh;
    if (L.glowCol) { const gl = S.gfx.auraSprite(L.glowCol, H * 1.5, 0.22); gl.position.y = H * 0.55; root.add(gl); }

    const fig = { id, group: root, J, L, H, sims, st: { ph: 0, t: Math.random() * 10, spr: {}, blinkT: 2 + Math.random() * 3, look: [0, 0], lookT: 0, prev: null, vel: V(), yawPrev: null, bank: 0, leanA: 0 }, anim: { speed: 0, mode: 'idle', k: 0 } };
    fig.update = (dt, a) => animate(fig, dt, a || fig.anim);
    if (!fig.ankH && J.ankR && J.hipR) { root.updateMatrixWorld(true); fig.ankH = Math.max(0.04, V().setFromMatrixPosition(J.ankR.matrixWorld).y - root.position.y); fig.hipX = Math.abs(J.hipR.position.x); }   // the older bodies plant their feet too: on stairs and slopes, a foot goes on the step it is over
    paintFace(fig, 0, 0, 0, 0);
    if (SK) { const sv = [J.shR.rotation.z, J.shL.rotation.z]; J.shR.rotation.z = sv[0] - 0.62; J.shL.rotation.z = sv[1] + 0.62; root.updateMatrixWorld(true);   /* built in an A-pose: arms held out from her sides, so arm and hip never fuse into one skin that stretches when she lifts the bow */
      J.bodyMesh = S.body.build(root, J, L, { H, hipW, waist, shW, legR, armR, torsoLen, fem }); J.shR.rotation.z = sv[0]; J.shL.rotation.z = sv[1]; root.updateMatrixWorld(true); fig.ankH = V().setFromMatrixPosition(J.ankR.matrixWorld).y; fig.hipX = Math.abs(J.hipR.position.x); }   // how high her ankles are when she stands: where IK puts them   // one seamless skin over the bones (src/body.js)
    if (SK && L.strap) strapOn(J, L, H, root);
    compact(root);
    return fig;
  };

  function dagger(H) {   // a hunter's long knife: a flat leaf blade with a ridge down its middle, a brass crossguard, a leather-wrapped handle, a pommel. Built along -y from the guard; the handle sits in the fist at the origin.
    const g = new THREE.Group(), L = H * 0.15, W = H * 0.017, T = H * 0.0045, hl = H * 0.062, gy = -hl * 0.5;
    const st = [[0, 0.78], [0.08, 0.9], [0.3, 1.0], [0.55, 0.92], [0.78, 0.62], [0.92, 0.3], [1, 0]], pos = [], idx = [];
    st.forEach(([u, w]) => { const y = gy - u * L, ww = W * w, tt = T * Math.max(0.15, w); pos.push(-ww, y, 0, 0, y, tt, ww, y, 0, 0, y, -tt); });
    for (let s = 0; s + 1 < st.length; s++) for (let k = 0; k < 4; k++) { const a = s * 4 + k, b2 = s * 4 + (k + 1) % 4, c = a + 4, d = b2 + 4; idx.push(a, c, b2, b2, c, d); }
    idx.push(0, 1, 2, 0, 2, 3);
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); const bgf = bg.toNonIndexed(); bgf.computeVertexNormals();
    g.add(M(bgf, '#dfe8f2', { flat: true, inkW: 0.6 }));
    const fuller = M(new THREE.BoxGeometry(W * 0.12, L * 0.5, T * 2.3), '#9aa8c0', { ink: false }); fuller.position.y = gy - L * 0.3; g.add(fuller);   // the groove down the blade, a darker line either side of the ridge
    const guard = M(new THREE.CapsuleGeometry(H * 0.0055, H * 0.034, 3, 8), '#c8a060', { inkW: 0.5 }); guard.rotation.z = Math.PI / 2; guard.position.y = gy; g.add(guard);
    for (const sd of [-1, 1]) { const tip = M(new THREE.SphereGeometry(H * 0.0075, 8, 6), '#e0b870', { ink: false }); tip.position.set(sd * H * 0.023, gy - H * 0.002, 0); g.add(tip); }
    const grip = M(new THREE.CylinderGeometry(H * 0.0085, H * 0.0095, hl, 10), '#5a3a24', { inkW: 0.5 }); g.add(grip);
    for (let k = 0; k < 4; k++) { const w = M(new THREE.TorusGeometry(H * 0.0094, H * 0.0016, 4, 10), '#3e2616', { ink: false }); w.rotation.x = Math.PI / 2; w.position.y = -hl * 0.36 + k * hl * 0.24; g.add(w); }   // the wrap
    const pom = M(new THREE.SphereGeometry(H * 0.011, 10, 8), '#c8a060', { inkW: 0.5 }); pom.scale.y = 0.8; pom.position.y = hl * 0.56; g.add(pom);
    return g;
  }
  function bow(H) {   // her father's recurve: a curved limb and a string that draws back
    const g = new THREE.Group(), r = H * 0.42, a0 = -Math.PI * 0.36, a1 = Math.PI * 0.36;
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 8 - 1, a = a0 + (a1 - a0) * i / 16, rr = r * (1 + Math.pow(Math.abs(t), 3) * 0.06), rc = Math.max(0, Math.abs(t) - 0.72) / 0.28; pts.push(V(-r * 0.78 + Math.cos(a) * rr + rc * rc * r * 0.16, Math.sin(a) * rr, 0)); }   /* the tips curl forward: a recurve */
    g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, H * 0.009, 6), '#8a5a2a', { inkW: 0.7 }));
    { const gx = -r * 0.78 + r; const wrap = M(new THREE.CylinderGeometry(H * 0.014, H * 0.014, H * 0.075, 8), '#4a2c1a', { inkW: 0.5 }); wrap.position.set(gx, 0, 0); g.add(wrap);   // the leather grip, and its binding
      for (const y of [-1, 1]) { const b = M(new THREE.TorusGeometry(H * 0.0145, H * 0.003, 4, 10), '#e8c070', { ink: false }); b.rotation.x = Math.PI / 2; b.position.set(gx, y * H * 0.037, 0); g.add(b); }
      for (const p of [pts[0], pts[16]]) { const n = M(new THREE.SphereGeometry(H * 0.011, 6, 4), '#e8dcc0', { ink: false }); n.position.copy(p); g.add(n); } }   // horn nocks at the tips
    const s0 = pts[0].clone(), s1 = pts[16].clone();
    const str = new THREE.Line(new THREE.BufferGeometry().setFromPoints([s0, V(s0.x, 0, 0), s1]), new THREE.LineBasicMaterial({ color: '#e8e0c8' })); g.add(str); g.userData = { str, s0 };
    return g;
  }
  // the bow in her hand: upright (canted a little), its belly toward the target, the grip in her left fist; the string
  // comes back to her right hand as she draws, and an arrow lies on it from the nock to past the grip
  const _bq = new THREE.Quaternion(), _bm = new THREE.Matrix4(), _bx = V(), _by = V(), _bz = V(), _bp = V(), _gq = new THREE.Quaternion();
  // The mantle is one stiff shape on her chest, and an arm lifted to draw or to cut used to come straight through it.
  // Each frame it is laid back over her arms: any part of it that would be inside an upper arm or a forearm is moved
  // out to the arm's surface, and the cloth just round it is eased out with it so there is no crease.
  const _fmI = new THREE.Matrix4(), _ma = new THREE.Vector3(), _mb = new THREE.Vector3();
  function fitMantle(J) {
    const mm = J.mantle, rest = J.mantleRest, pos = mm.geometry.attributes.position, arr = pos.array, sx = mm.scale.x, sy = mm.scale.y, sz = mm.scale.z, oy = mm.position.y, r0 = J.mantleArm;
    _fmI.copy(J.spine.matrixWorld).invert(); const caps = [];
    for (const n of ['R', 'L']) { const sh = J['sh' + n], el = J['el' + n], wr = J['wr' + n]; if (!sh || !el) continue;
      const a = _ma.setFromMatrixPosition(sh.matrixWorld).applyMatrix4(_fmI).clone(), b = _mb.setFromMatrixPosition(el.matrixWorld).applyMatrix4(_fmI).clone(); caps.push([a, b, r0, 0.32]);   /* wider at the shoulder's cap than at the elbow */
      if (wr) caps.push([b, _ma.setFromMatrixPosition(wr.matrixWorld).applyMatrix4(_fmI).clone(), r0 * 0.8]); }
    for (let i = 0; i < arr.length; i += 3) { let x = rest[i] * sx, y = rest[i + 1] * sy + oy, z = rest[i + 2] * sz;
      for (const [a, b, rc, tap] of caps) { const vx = b.x - a.x, vy = b.y - a.y, vz = b.z - a.z, l2 = vx * vx + vy * vy + vz * vz || 1e-9, t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy + (z - a.z) * vz) / l2));
        const r = rc * (1 + (tap || 0) * (1 - t)), dx = x - a.x - vx * t, dy = y - a.y - vy * t, dz = z - a.z - vz * t, d = Math.sqrt(dx * dx + dy * dy + dz * dz), R2 = r * 1.6; if (d >= R2) continue;
        const nd = r + (R2 - r) * (d / R2), k = d > 1e-6 ? nd / d : 0; if (k) { x = a.x + vx * t + dx * k; y = a.y + vy * t + dy * k; z = a.z + vz * t + dz * k; } else y += nd; }
      arr[i] = x / sx; arr[i + 1] = (y - oy) / sy; arr[i + 2] = z / sz; }
    pos.needsUpdate = true; mm.geometry.computeVertexNormals();
  }
  function holdBow(fig, k, pitch) {
    const J = fig.J, b = J.bowM, H = fig.H, r = H * 0.42, yaw = fig.group.rotation.y;
    _bx.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));   // where she aims
    _by.set(0, 1, 0).addScaledVector(_bz.set(Math.cos(yaw), 0, -Math.sin(yaw)), -0.18); _bz.crossVectors(_bx, _by).normalize(); _by.crossVectors(_bz, _bx).normalize();
    _bm.makeBasis(_bx, _by, _bz); _bq.setFromRotationMatrix(_bm);
    J.gripL.updateWorldMatrix(true, false); J.gripL.getWorldQuaternion(_gq); _bp.setFromMatrixPosition(J.gripL.matrixWorld);
    _bp.addScaledVector(_bx, -r * 0.22);   // the grip (not the bow's centre) in her fist
    b.quaternion.copy(_gq.invert().multiply(_bq)); b.position.copy(J.gripL.worldToLocal(_bp.clone())); b.updateMatrixWorld(true);
    // the string to her right hand, as far as she has drawn
    const u = b.userData, ps = u.str.geometry.attributes.position, hand = V().setFromMatrixPosition(J.gripR.matrixWorld), loc = b.worldToLocal(hand);
    const on = S.smooth(S.clamp((k - 0.2) / 0.12, 0, 1));   // her fingers on the string from the moment the arrow is nocked: it comes back with her hand, not behind it
    let nx = S.lerp(u.s0.x, Math.min(u.s0.x, loc.x), on); const ny = S.lerp(0, S.clamp(loc.y, -r * 0.2, r * 0.2), on), nz = S.lerp(0, S.clamp(loc.z, -r * 0.15, r * 0.15), on);
    const rel = fig.anim.release || 0; if (k === 0 && rel > 0) nx += Math.sin((1 - rel) * 95) * rel * rel * r * 0.09;   // loosed: the string slaps forward past its rest and shivers back to it
    ps.setXYZ(1, nx, ny, nz); ps.needsUpdate = true;
    if (!J.nocked) { const g = new THREE.Group(), L = H * 0.48; const sh = M(new THREE.CylinderGeometry(H * 0.004, H * 0.004, L, 5), '#c8a070', { ink: false }); sh.rotation.z = -Math.PI / 2; sh.position.x = L / 2; g.add(sh);
      const hd = M(new THREE.ConeGeometry(H * 0.009, H * 0.03, 4), '#d8e0ec', { inkW: 0.5 }); hd.rotation.z = -Math.PI / 2; hd.position.x = L + H * 0.012; g.add(hd);
      for (const a of [0, 2.1, 4.2]) { const f = M(new THREE.PlaneGeometry(H * 0.05, H * 0.014), '#f0f0f8', { ink: false, side: THREE.DoubleSide }); f.position.set(H * 0.03, Math.sin(a) * H * 0.007, Math.cos(a) * H * 0.007); f.rotation.x = a; g.add(f); }
      g.userData.len = L + H * 0.03; J.nocked = g; b.add(g); }
    J.nocked.visible = k > 0.18; J.nocked.position.set(nx, ny, nz); J.nocked.rotation.set(0, 0, Math.atan2(-ny, r * 0.22 - nx));   /* from the nock, across the grip */
  }
  R.setBowDraw = function (fig, k) { const b = fig.J.bowM; if (!b) return; const u = b.userData, p = u.str.geometry.attributes.position; p.setX(1, u.s0.x - k * fig.H * 0.32); p.needsUpdate = true; };

  // ---------------------------------------------------------------- the painted face
  // Drawn flat, as seen from the front, then laid over the head. Cute (Wren, her sisters, the children): big eyes set
  // low and wide, an iris in layers (dark under the lid, the colour, a bright lower crescent) with a large catchlight
  // and two small sparkles, a thick lash line that flicks up at the outer corner, a fine lid crease, light lower
  // lashes; a nose that is only a soft shadow; a small soft mouth; blush hatched in fine lines. Plain (the men):
  // smaller eyes, heavier brows, a firmer mouth.
  // where the eyes sit, and how big, for each build of face (in head radii from the middle of the head)
  const EYES = { heroine: { ey: -0.12, ex: 0.335, ew: 0.17, eh: 0.125 }, cute: { ey: -0.19, ex: 0.375, ew: 0.215, eh: 0.25 }, pretty: { ey: -0.165, ex: 0.355, ew: 0.18, eh: 0.15 }, elder: { ey: -0.14, ex: 0.34, ew: 0.145, eh: 0.1 } };   // big, deep anime eyes
  // Expressions, the anime way: brows that lift at the middle when sad and drop when fierce, eyes that go round,
  // narrow, or close into happy arcs, a mouth that grins, gasps, frowns or grits; extra blush, tears, a sweat-drop.
  const EXPR = {
    calm: {}, ask: { browUp: 0.25 },
    smile: { mouth: 'grin', open: 0.9 }, joy: { joy: 1, mouth: 'grin', blush: 0.35 },
    surprise: { browUp: 0.55, open: 1.15, pupil: 0.6, mouth: 'o' },
    sad: { browIn: 0.6, open: 0.8, mouth: 'frown' }, tears: { browIn: 0.6, open: 0.8, mouth: 'frown', tears: 1 },
    fierce: { browIn: -0.55, open: 0.78, mouth: 'grit' }, worry: { browIn: 0.5, mouth: 'flat', sweat: 1 },
    shy: { blush: 0.55, open: 0.85, mouth: 'calm', down: 1 }, hurt: { browIn: 0.6, hurt: 1, mouth: 'grit' },
    aim: { browIn: -0.4, open: 0.8, mouth: 'flat', wink: 1 },
  };
  EXPR.happy = EXPR.smile; R.EXPR = EXPR;
  function paintFace(fig, blink, mouth, lx, ly) {
    const ex0 = (fig.anim && fig.anim.expr) || 'calm', E = EXPR[ex0] || EXPR.calm;
    if (E.down) ly = -1;
    const L = fig.L, F = fig.J.face, key = blink + '|' + mouth + '|' + lx + '|' + ly + '|' + ex0; if (F.key === key) return; F.key = key;
    const N = 512, g = F.canvas.getContext('2d'); g.clearRect(0, 0, N, N); g.lineCap = 'round'; g.lineJoin = 'round';
    // head units to canvas: x across the face, y up from the middle of the head
    const X = x => N / 2 + x * N / 2, Y = y => N / 2 - y * N / 2.2, U = d => d * N / 2;
    const cute = F.cute, sty = F.style, pretty = sty === 'pretty', elder = sty === 'elder', her = sty === 'heroine', ink = '#2a1418', open = 1 - blink;
    const { ey, ex, ew, eh } = EYES[sty];
    // face shading, the anime way: a soft shade falling from under the fringe, and a small clean shadow beside the nose
    if (cute || pretty || her) { const fr = g.createLinearGradient(0, Y(0.62), 0, Y(0.22)); fr.addColorStop(0, 'rgba(150,90,120,0.32)'); fr.addColorStop(1, 'rgba(150,90,120,0)'); g.fillStyle = fr; g.fillRect(X(-0.75), Y(0.62), U(1.5), Y(0.22) - Y(0.62));
      g.fillStyle = 'rgba(170,100,120,0.22)'; g.beginPath(); g.moveTo(X(0.03), Y(-0.3)); g.quadraticCurveTo(X(0.1), Y(-0.4), X(0.05), Y(-0.47)); g.lineTo(X(0.01), Y(-0.44)); g.fill(); }
    // blush, soft, with fine hatching
    for (const sd of [-1, 1]) {
      const cx = X(sd * 0.5), cy = Y(-0.46), gr = g.createRadialGradient(cx, cy, 2, cx, cy, U(0.17));
      gr.addColorStop(0, 'rgba(255,118,132,' + Math.min(0.85, (cute ? 0.5 : her ? 0.36 : elder ? 0.34 : 0.18) + (E.blush || 0) + (E.joy ? 0.15 : 0)) + ')'); gr.addColorStop(1, 'rgba(255,130,140,0)'); g.fillStyle = gr; g.fillRect(cx - U(0.2), cy - U(0.2), U(0.4), U(0.4));
      if (cute || (E.blush && !her)) { g.strokeStyle = 'rgba(220,90,100,0.45)'; g.lineWidth = 2; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(cx + i * 11 - 4, cy + 6); g.lineTo(cx + i * 11 + 4, cy - 6); g.stroke(); } }
    }
    if (her) { const nb = g.createRadialGradient(X(0), Y(-0.38), 2, X(0), Y(-0.38), U(0.2)); nb.addColorStop(0, 'rgba(240,120,120,' + (0.18 + (E.blush || 0) * 0.5) + ')'); nb.addColorStop(1, 'rgba(240,120,120,0)'); g.fillStyle = nb; g.fillRect(X(-0.25), Y(-0.15), U(0.5), U(0.5)); }   // a flush across the bridge of the nose
    if (L.freckles && her && !L.lit) { g.fillStyle = 'rgba(176,96,70,0.42)'; for (let i = 0; i < 46; i++) { const a = i * 2.39996, rr = Math.sqrt(i / 46); const fx = Math.cos(a) * rr * 0.58, fy = -0.38 + Math.sin(a) * rr * 0.12; if (Math.abs(fx) < 0.05 && fy > -0.36) continue; g.beginPath(); g.arc(X(fx), Y(fy), 1.4 + (i % 3) * 0.5, 0, 6.3); g.fill(); } }   // fine freckles over the nose and cheeks
    else if (L.freckles && L.lit) { g.save(); g.shadowColor = '#ffd860'; g.shadowBlur = 18; g.fillStyle = '#fff8c8'; for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, k = (i >> 1) / 8; g.beginPath(); g.arc(X(sd * (0.14 + k * 0.32)), Y(-0.36 - Math.sin(i * 2.3) * 0.05), 4.6, 0, 6.3); g.fill(); g.fill(); } g.restore(); }   // Lit: her freckles glow, like stars
    else if (L.freckles && !her) { g.fillStyle = 'rgba(190,110,80,0.5)'; for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, k = (i >> 1) / 8; g.beginPath(); g.arc(X(sd * (0.14 + k * 0.32)), Y(-0.36 - Math.sin(i * 2.3) * 0.05), 2.2, 0, 6.3); g.fill(); } }
    for (const sd of [-1, 1]) {
      const cx = X(sd * ex), cy = Y(ey), w = U(ew), h = U(eh);
      const bi = h * ((E.browUp || 0) + (E.browIn || 0)), bo = h * ((E.browUp || 0) - (E.browIn || 0) * 0.35);   // inner and outer ends of the brow, raised or dropped
      // the brow: fine and high on the cute ones, heavier on the men
      if (elder) {   // bushy, kindly, in the colour of the hair; and laughter lines at the corners
        g.strokeStyle = S.shade(L.hairL || L.hair, 0.95); g.lineWidth = 10; g.beginPath(); g.moveTo(cx - sd * w * 1.0, cy - h * 2.2 - bi); g.quadraticCurveTo(cx + sd * w * 0.1, cy - h * 3.0 - (bi + bo) / 2, cx + sd * w * 1.25, cy - h * 2.0 - bo); g.stroke();
        g.strokeStyle = 'rgba(120,60,50,0.45)'; g.lineWidth = 2.4; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(cx + sd * w * 1.25, cy - h * (0.2 - i * 0.6)); g.lineTo(cx + sd * w * 1.6, cy - h * (0.5 - i * 0.9)); g.stroke(); }
      } else if (her) {   // a full, defined brow: thick at the head, arching, tapering to a fine tail
        const x0 = cx - sd * w * 0.9, y0 = cy - h * 1.75 - bi, xm = cx + sd * w * 0.35, ym = cy - h * 2.35 - (bi + bo) / 2, x1 = cx + sd * w * 1.2, y1 = cy - h * 1.75 - bo;
        g.fillStyle = S.shade(L.hairD, 0.85); g.beginPath(); g.moveTo(x0, y0 + h * 0.18); g.quadraticCurveTo(cx - sd * w * 0.2, ym + h * 0.05, xm, ym); g.quadraticCurveTo(cx + sd * w * 0.85, ym + h * 0.02, x1, y1);
        g.quadraticCurveTo(cx + sd * w * 0.8, ym + h * 0.3, xm, ym + h * 0.38); g.quadraticCurveTo(cx - sd * w * 0.25, ym + h * 0.45, x0, y0 + h * 0.62); g.closePath(); g.fill();
      } else {
        g.strokeStyle = S.shade(L.hairD, cute ? 1.1 : 1.0); g.lineWidth = cute ? 4.5 : 6;   // the men's: straighter, set lower, a little heavier
        g.beginPath(); g.moveTo(cx - sd * w * 0.85, cy - h * 1.55 - bi); g.quadraticCurveTo(cx + sd * w * 0.1, cy - h * (cute ? 1.95 : 2.05) - (bi + bo) / 2, cx + sd * w * 1.15, cy - h * (cute ? 1.45 : 1.85) - bo); g.stroke();
      }
      if (E.joy && blink < 1) {   // happy: the eyes close into upturned arcs
        g.strokeStyle = ink; g.lineWidth = cute ? 8 : 6; g.beginPath(); g.moveTo(cx - w, cy + h * 0.35); g.quadraticCurveTo(cx, cy - h * 1.1, cx + w, cy + h * 0.35); g.stroke(); continue; }
      if (E.hurt) {   // screwed shut: > <
        g.strokeStyle = ink; g.lineWidth = cute ? 7 : 6; g.beginPath(); g.moveTo(cx + sd * w * 0.9, cy - h * 0.7); g.lineTo(cx - sd * w * 0.6, cy); g.lineTo(cx + sd * w * 0.9, cy + h * 0.6); g.stroke(); continue; }
      if (E.wink && sd > 0) { g.strokeStyle = ink; g.lineWidth = cute ? 7 : 5; g.beginPath(); g.moveTo(cx - w, cy); g.quadraticCurveTo(cx, cy + h * 0.25, cx + w, cy - h * 0.1); g.stroke(); continue; }   // one eye shut, sighting
      if (open * (E.open || 1) < 0.2) {   // shut: a soft curve of lashes, like a smile
        g.strokeStyle = ink; g.lineWidth = cute ? 7 : 5; g.beginPath(); g.moveTo(cx - w, cy); g.quadraticCurveTo(cx, cy + h * 0.55, cx + w, cy - 2); g.stroke(); continue;
      }
      const top = cy - h * open * (E.open || 1), bot = cy + h * 0.95;
      // the white of the eye: an almond, rounder at the top
      g.save(); g.beginPath(); g.moveTo(cx - w, cy + h * 0.1); g.bezierCurveTo(cx - w, top - h * 0.1, cx + w, top - h * 0.25, cx + w * 1.02, cy - h * 0.05);
      g.bezierCurveTo(cx + w, bot, cx - w * 0.8, bot + h * 0.05, cx - w, cy + h * 0.1); g.closePath(); g.fillStyle = '#fdf8f2'; g.fill(); g.clip();
      // the iris, in layers
      const ix = cx + lx * w * 0.18, iy = cy + h * 0.1 + ly * h * 0.08, iw = w * (cute ? 0.68 : pretty ? 0.6 : her ? 0.6 : 0.64), ih = h * (cute ? 0.92 : her ? 1.05 : 0.98);
      let gr = g.createLinearGradient(0, iy - ih, 0, iy + ih); gr.addColorStop(0, S.shade(L.eye, 0.25)); gr.addColorStop(0.4, S.shade(L.eye, 0.85)); gr.addColorStop(0.75, S.shade(L.eye, 1.4)); gr.addColorStop(1, S.shade(L.eye, 1.85));
      g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, iw, ih, 0, 0, 6.3); g.fill();
      // depth: a darker ring at the rim, fine radial streaks of colour, a glowing inner band round the pupil
      const rg = g.createRadialGradient(ix, iy, Math.min(iw, ih) * 0.4, ix, iy, Math.max(iw, ih)); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.75, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(10,6,20,0.55)'); g.fillStyle = rg; g.beginPath(); g.ellipse(ix, iy, iw, ih, 0, 0, 6.3); g.fill();
      g.strokeStyle = S.shade(L.eye, 1.6); g.globalAlpha = 0.35; g.lineWidth = 1.4; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; g.beginPath(); g.moveTo(ix + Math.cos(a) * iw * 0.42, iy + Math.sin(a) * ih * 0.42); g.lineTo(ix + Math.cos(a) * iw * 0.85, iy + Math.sin(a) * ih * 0.85); g.stroke(); } g.globalAlpha = 1;
      g.strokeStyle = S.shade(L.eye, 0.3); g.lineWidth = cute ? 3.5 : 3; g.beginPath(); g.ellipse(ix, iy, iw, ih, 0, 0, 6.3); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(ix, iy + ih * 0.45, iw * 0.72, ih * 0.36, 0, 0, Math.PI); g.fill();   // the bright lower crescent
      const pg = g.createRadialGradient(ix, iy + ih * 0.05, 0, ix, iy + ih * 0.05, iw * 0.62); pg.addColorStop(0.5, 'rgba(0,0,0,0)'); pg.addColorStop(0.7, S.shade(L.eye, 1.9) + '66'); pg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = pg; g.beginPath(); g.ellipse(ix, iy, iw, ih, 0, 0, 6.3); g.fill();
      g.fillStyle = '#120a14'; g.beginPath(); g.ellipse(ix, iy + ih * 0.05, iw * 0.38 * (E.pupil || 1), ih * 0.44 * (E.pupil || 1), 0, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(20,10,30,0.35)'; g.fillRect(cx - w * 1.2, top - h * 0.2, w * 2.4, h * 0.42);                                  // the shadow the lid casts
      // catchlights: one large, two small sparkles
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix - iw * (0.32 + lx * 0.08), iy - ih * 0.32, iw * (her ? 0.22 : 0.32), ih * (her ? 0.19 : 0.27), -0.3, 0, 6.3); g.fill();   // they slide a little as she glances
      g.beginPath(); g.arc(ix + iw * 0.38, iy + ih * 0.38, iw * 0.12, 0, 6.3); g.fill();
      if (cute) { g.beginPath(); g.arc(ix + iw * 0.1, iy + ih * 0.62, iw * 0.06, 0, 6.3); g.fill(); }
      g.restore();
      // the lash line: thick, drawn heavier toward the outer corner, with a flick
      g.fillStyle = ink; g.beginPath();
      g.moveTo(cx - sd * w * 1.0, cy + h * 0.12);
      g.bezierCurveTo(cx - sd * w * 0.9, top - h * 0.15, cx + sd * w * 0.5, top - h * 0.3, cx + sd * w * 1.12, cy - h * 0.12);
      if (cute) g.lineTo(cx + sd * w * 1.38, cy - h * 0.42);                                                                   // the flick
      else if (pretty) g.lineTo(cx + sd * w * 1.3, cy + h * 0.02);                                                             // a long sharp outer corner
      else if (her) { g.lineTo(cx + sd * w * 1.42, cy - h * 0.38); g.lineTo(cx + sd * w * 1.18, cy - h * 0.02); }               // a small wing
      g.lineTo(cx + sd * w * 1.05, cy + h * 0.02);
      g.bezierCurveTo(cx + sd * w * 0.5, top - h * (cute ? -0.04 : her ? -0.06 : 0.12), cx - sd * w * 0.8, top + h * (cute ? 0.12 : her ? 0.1 : 0.05), cx - sd * w * 1.0, cy + h * 0.12);   // heavier on the cute faces and the heroines
      g.fill();
      if (cute) { g.strokeStyle = ink; g.lineWidth = 3; g.lineCap = 'round';   // lash spikes at the outer corner
        for (const [u, len, ang] of [[0.55, 0.32, -0.9], [0.8, 0.38, -0.55], [1.0, 0.34, -0.25]]) { const bx = cx + sd * w * u, by = top - h * 0.08 + (u - 0.55) * h * 0.5; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + sd * Math.cos(ang) * w * len, by + Math.sin(ang) * h * len); g.stroke(); } }
      if (!elder) { g.strokeStyle = 'rgba(80,40,40,0.55)'; g.lineWidth = cute ? 2.4 : 2; g.beginPath(); g.moveTo(cx - sd * w * 0.6, top - h * 0.42); g.quadraticCurveTo(cx + sd * w * 0.3, top - h * 0.62, cx + sd * w * 1.0, top - h * 0.3); g.stroke(); }   // the crease of the lid
      g.strokeStyle = 'rgba(60,30,36,0.7)'; g.lineWidth = cute ? 2.6 : 2; g.beginPath(); g.moveTo(cx + sd * w * 0.15, bot - 1); g.quadraticCurveTo(cx + sd * w * 0.7, bot - h * 0.08, cx + sd * w * 0.95, cy + h * 0.45); g.stroke();   // lower lashes, the outer half
    }
    if (E.tears) for (const sd of [-1, 1]) {   // tears welling along the lower lid and running down
      const cx = X(sd * ex), cy = Y(ey), w = U(ew), h = U(eh);
      g.strokeStyle = 'rgba(150,210,255,0.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - w * 0.8, cy + h * 0.95); g.quadraticCurveTo(cx, cy + h * 1.2, cx + w * 0.8, cy + h * 0.95); g.stroke();
      const tx = cx + sd * w * 0.55; g.fillStyle = 'rgba(170,220,255,0.85)'; g.beginPath(); g.moveTo(tx, cy + h * 1.1); g.quadraticCurveTo(tx + sd * 6, cy + h * 2.2, tx, cy + h * 2.8); g.quadraticCurveTo(tx - sd * 4, cy + h * 2.2, tx, cy + h * 1.1); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(tx + sd * 1.5, cy + h * 2.4, 2, 0, 6.3); g.fill(); }
    if (E.sweat) { const sx = X(0.62), sy = Y(0.25); g.fillStyle = 'rgba(160,215,255,0.95)'; g.strokeStyle = '#3a6a9a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx, sy - 26); g.quadraticCurveTo(sx + 14, sy, sx, sy + 8); g.quadraticCurveTo(sx - 14, sy, sx, sy - 26); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx - 3, sy - 2, 2.5, 0, 6.3); g.fill(); }   // the anime sweat-drop
    // the nose: just a small soft shadow under where it would be
    if (her) {   // the bridge shaded down one side, the tip, the wings of the nostrils, a little light on the tip
      const ns = g.createLinearGradient(X(0.02), 0, X(0.09), 0); ns.addColorStop(0, 'rgba(170,96,96,0.34)'); ns.addColorStop(1, 'rgba(170,96,96,0)'); g.fillStyle = ns; g.beginPath(); g.moveTo(X(0.035), Y(-0.08)); g.quadraticCurveTo(X(0.05), Y(-0.28), X(0.075), Y(-0.43)); g.lineTo(X(0.1), Y(-0.43)); g.quadraticCurveTo(X(0.075), Y(-0.26), X(0.06), Y(-0.08)); g.fill();
      g.strokeStyle = 'rgba(150,80,74,0.75)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(X(-0.06), Y(-0.455)); g.quadraticCurveTo(X(-0.02), Y(-0.49), X(0.0), Y(-0.48)); g.quadraticCurveTo(X(0.02), Y(-0.49), X(0.06), Y(-0.455)); g.stroke();
      g.fillStyle = 'rgba(130,64,60,0.55)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(X(sd * 0.035), Y(-0.468), 3.2, 1.6, sd * 0.3, 0, 6.3); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(X(0.0), Y(-0.43), 3, 2, 0, 0, 6.3); g.fill();
    } else { g.strokeStyle = cute ? 'rgba(200,110,100,0.55)' : 'rgba(150,80,70,0.6)'; g.lineWidth = cute ? 3 : 4; g.beginPath(); g.moveTo(X(0.02), Y(-0.44)); g.lineTo(X(-0.02), Y(-0.47)); g.stroke(); }
    // a painted moustache, for the bearded
    if (L.beard) { g.fillStyle = L.beard; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(X(0), Y(-0.5)); g.quadraticCurveTo(X(sd * 0.2), Y(-0.48), X(sd * 0.3), Y(-0.66)); g.quadraticCurveTo(X(sd * 0.16), Y(-0.58), X(0), Y(-0.58)); g.fill(); g.strokeStyle = S.shade(L.beard, 0.6); g.lineWidth = 2; g.stroke(); } }
    // the mouth
    const my = Y(cute ? -0.66 : her ? -0.7 : elder ? -0.64 : -0.63);
    const mm = E.mouth || 'calm';
    if (mouth > 0 && mm === 'grin') { g.fillStyle = '#7a2a34'; g.beginPath(); g.moveTo(X(-0.12), my); g.quadraticCurveTo(X(0), my + 16 + mouth * 6, X(0.12), my); g.closePath(); g.fill(); g.fillStyle = '#e08890'; g.beginPath(); g.ellipse(X(0), my + 7 + mouth * 3, 11, 3 + mouth, 0, 0, 6.3); g.fill(); }
    else if (mouth === 0 && mm === 'grin') { g.fillStyle = '#7a2a34'; g.beginPath(); g.moveTo(X(-0.11), my - 2); g.quadraticCurveTo(X(0), my + 18, X(0.11), my - 2); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(X(-0.08), my - 1, U(0.16), 3); g.fillStyle = '#e08890'; g.beginPath(); g.ellipse(X(0), my + 9, 10, 3, 0, 0, 6.3); g.fill(); }
    else if (mm === 'o') { g.fillStyle = '#7a2a34'; g.beginPath(); g.ellipse(X(0), my + 3, 8 + mouth * 2, 10 + mouth * 2, 0, 0, 6.3); g.fill(); }
    else if (mouth === 0 && mm === 'frown') { g.strokeStyle = cute ? '#b05058' : '#7a3a34'; g.lineWidth = cute ? 3.6 : 4.5; g.beginPath(); g.moveTo(X(-0.07), my + 4); g.quadraticCurveTo(X(0), my - 5, X(0.07), my + 4); g.stroke(); }
    else if (mouth === 0 && mm === 'grit') { g.fillStyle = '#ffffff'; g.strokeStyle = '#5a2a30'; g.lineWidth = 3; g.beginPath(); g.rect(X(-0.09), my - 4, U(0.18), 9); g.fill(); g.stroke(); g.beginPath(); g.moveTo(X(-0.09), my + 0.5); g.lineTo(X(0.09), my + 0.5); g.stroke(); }
    else if (mouth === 0 && mm === 'flat') { g.strokeStyle = cute ? '#b05058' : '#7a3a34'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(X(-0.06), my + 1); g.lineTo(X(0.06), my + 1); g.stroke(); }
    else if (mouth > 0) { g.fillStyle = '#7a2a34'; g.beginPath(); g.moveTo(X(-0.08), my); g.quadraticCurveTo(X(0), my + 10 + mouth * 8, X(0.08), my); g.quadraticCurveTo(X(0), my + 2, X(-0.08), my); g.fill(); g.fillStyle = '#e08890'; g.beginPath(); g.ellipse(X(0), my + 5 + mouth * 3, 9, 3 + mouth, 0, 0, 6.3); g.fill(); }
    else if (her) {   // full lips at rest: the upper with its bow, the fuller lower, the line between, a gloss
      const lw = U(0.13), ul = '#b85460', ll = '#cc6a72';
      g.fillStyle = ul; g.beginPath(); g.moveTo(X(-0.135), my + 1); g.quadraticCurveTo(X(-0.06), my - 7, X(-0.02), my - 6); g.quadraticCurveTo(X(0), my - 3.5, X(0.02), my - 6); g.quadraticCurveTo(X(0.06), my - 7, X(0.135), my + 1); g.quadraticCurveTo(X(0), my + 2.5, X(-0.135), my + 1); g.fill();
      g.fillStyle = ll; g.beginPath(); g.moveTo(X(-0.125), my + 1.5); g.quadraticCurveTo(X(0), my + 3, X(0.125), my + 1.5); g.quadraticCurveTo(X(0.06), my + 12, X(0), my + 14); g.quadraticCurveTo(X(-0.06), my + 12, X(-0.125), my + 1.5); g.fill();
      g.strokeStyle = '#7a2e38'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X(-0.14), my + 1); g.quadraticCurveTo(X(0), my + 3.2, X(0.14), my + 1); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(X(0.025), my + 7, lw * 0.16, 1.6, -0.15, 0, 6.3); g.fill();
    }
    else { g.strokeStyle = cute ? '#b05058' : '#7a3a34'; g.lineWidth = cute ? 3.6 : 4.5; g.beginPath(); g.moveTo(X(-0.07), my); g.quadraticCurveTo(X(0), my + (cute ? 7 : 2), X(0.07), my - 1); g.stroke(); }
    if (cute && !her && mouth === 0 && !E.hurt) { g.fillStyle = 'rgba(255,255,255,0.65)'; g.beginPath(); g.ellipse(X(0.025), my + 4.5, 3.2, 1.4, -0.2, 0, 6.3); g.fill(); }   // a touch of gloss on the lip
    F.tex.needsUpdate = true;
  }

  // ---------------------------------------------------------------- hair
  // A lock: a chain of points simulated in the world, drawn as a smooth tube from root to tip. Each point is pulled
  // back toward where the style puts it (stiffer at the root, freer at the tip), held at its length from the one
  // above, pushed out of the skull, and pulled by gravity and by however she moves.
  const _mi = new THREE.Matrix4(), _v = V(), _t = V(), _s = V(), _u = V(), _c = V();
  // hair, painted: fine strand lines down each lock, darker at the root, a glossy band of shine a third of the way down
  let strandTex = null; const hairMats = {};
  function hairMat(col) {
    if (hairMats[col]) return hairMats[col];
    if (!strandTex) { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
      const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#b8b0c8'); v.addColorStop(0.18, '#ffffff'); v.addColorStop(1, '#f4f0f8'); g.fillStyle = v; g.fillRect(0, 0, 64, 128);
      for (let i = 0; i < 26; i++) { const x = (i * 37) % 64; g.strokeStyle = i % 3 ? 'rgba(80,60,100,0.18)' : 'rgba(255,255,255,0.4)'; g.lineWidth = i % 3 ? 1 : 1.4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 3, 40, x - 3, 80, x + 1, 128); g.stroke(); }
      const sh = g.createLinearGradient(0, 30, 0, 52); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.75)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 30, 64, 22);
      strandTex = new THREE.CanvasTexture(c); strandTex.wrapS = THREE.RepeatWrapping; strandTex.colorSpace = THREE.SRGBColorSpace; }
    const m = new THREE.MeshToonMaterial({ color: col, map: strandTex, gradientMap: S.gfx.gmap }); S.gfx.rimify(m, 0.55);
    { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, rr) => { prev(sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float hb = smoothstep(0.18, 0.36, normal.y) * (1.0 - smoothstep(0.46, 0.7, normal.y)) * (0.7 + 0.3 * diffuseColor.g);\noutgoingLight += diffuseColor.rgb * hb * 0.22;\n#include <opaque_fragment>'); }; }   // a crisp band of shine across the hair, where it faces up toward the light and the eye
    return (hairMats[col] = m);
  }
  function Lock(J, o) {
    this.J = J; this.o = o; this.ph = Math.random() * 6; const n = this.n = o.n || 6, rad = o.radial || 6;
    this.rest = [];
    const bend = o.bend || V(0, -1, 0); let pt = o.at.clone(), d = o.dir.clone().normalize(); const seg = o.len / (n - 1); this.seg = seg;
    for (let i = 0; i < n; i++) { this.rest.push(pt.clone()); pt = pt.clone().addScaledVector(d, seg); d.lerp(bend, o.droop == null ? 0.25 : o.droop).normalize(); }
    const geo = new THREE.BufferGeometry(), N = n * rad + 1; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const idx = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < rad; k++) { const a = i * rad + k, b = i * rad + (k + 1) % rad, c = a + rad, e = b + rad; idx.push(a, c, b, b, c, e); }
    const tip = n * rad; for (let k = 0; k < rad; k++) { const a = (n - 1) * rad + k, b = (n - 1) * rad + (k + 1) % rad; idx.push(a, tip, b); }
    { const uv = new Float32Array(N * 2); for (let i = 0; i < n; i++) for (let k = 0; k < rad; k++) { uv[(i * rad + k) * 2] = k / rad; uv[(i * rad + k) * 2 + 1] = i / (n - 1); } uv[tip * 2] = 0.5; uv[tip * 2 + 1] = 1; geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    geo.setIndex(idx); this.geo = geo;
    this.mesh = S.gfx.mesh(geo, o.col, { inkW: o.inkW || 0.8, mat: hairMat(o.col), recv: false }); this.mesh.frustumCulled = false;   /* no shadow from the hair cap: a lock stays its own colour, as drawn */ this.mesh.userData.dyn = true; J.head.add(this.mesh);
    if (o.plait) {   // a real plait: three strands crossing over and under along the lock, instead of one tube
      this.mesh.visible = false; const M = (n - 1) * 6 + 1, R = 6, NP = 3 * (M * (R + 1)); this.pm = M;
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
      const puv = new Float32Array(NP * 2), pix = [];
      for (let s = 0; s < 3; s++) { const off = s * M * (R + 1); for (let i = 0; i < M; i++) for (let k = 0; k <= R; k++) { puv[(off + i * (R + 1) + k) * 2] = k / R; puv[(off + i * (R + 1) + k) * 2 + 1] = (i / (M - 1) * 6) % 1; }
        for (let i = 0; i < M - 1; i++) for (let k = 0; k < R; k++) { const a = off + i * (R + 1) + k, b = a + 1, c = a + R + 1, e = c + 1; pix.push(a, c, b, b, c, e); } }
      pg.setAttribute('uv', new THREE.BufferAttribute(puv, 2)); pg.setIndex(pix); this.pgeo = pg;
      const mats = [hairMat(o.col), hairMat(S.shade(o.col, 0.86)), hairMat(S.shade(o.col, 1.1))];
      this.pmesh = new THREE.Mesh(pg, mats[0]); this.pmesh.frustumCulled = false; this.pmesh.userData.dyn = true; S.gfx.ink(this.pmesh, 0.6); J.head.add(this.pmesh);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(o.w0 * 0.75, o.w0 * 0.22, 6, 14), S.gfx.mat('#3a2a2e', {})); tie.rotation.x = Math.PI / 2; J.head.add(tie); this.tie = tie;   // the band at the top of the plait
    }
    this.reset = true;
  }
  // the quiver's strap: a band over her left shoulder and down across to her right hip, lying on her as she is made (found by
  // asking, at each point along it, how far out her body comes there)
  function strapOn(J, L, H, root) {
    const g = J.bodyMesh && J.bodyMesh.geometry; if (!g) return; const P = g.attributes.position, sp = V().setFromMatrixPosition(J.spine.matrixWorld).sub(root.position), N = 22, c = [], hw = H * 0.0088, half = [];
    const T = H * 0.28, x0 = H * 0.055, x1 = -H * 0.074, y0 = T * 1.0, y1 = T * 0.17;
    for (let i = 0; i < N; i++) { const u = i / (N - 1), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; let z = 0; for (let k = 0; k < P.count; k++) { const dx = P.getX(k) - sp.x - x, dy = P.getY(k) - sp.y - y; if (dx * dx + dy * dy < H * H * 0.0003) z = Math.max(z, P.getZ(k) - sp.z); } half.push(z); c.push(V(x, y, z)); }
    for (let r = 0; r < 2; r++) for (let i = 1; i < N - 1; i++) half[i] = Math.max(half[i], (half[i - 1] + half[i + 1]) / 2);
    const pos = [], idx = [], d = V(x1 - x0, y1 - y0, 0).normalize(), sd = V(-d.y, d.x, 0); c.forEach((q, i) => { const z = half[i] + H * 0.0035; for (const s of [-1, 1]) pos.push(q.x + sd.x * hw * s, q.y + sd.y * hw * s, z - Math.abs(s) * H * 0.0004); if (i < N - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, i) => i % 3 === 0 ? [0, 0] : []), 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = M(geo, L.strap, { side: THREE.DoubleSide, ink: false }); J.spine.add(m); for (const s of [0, 1]) { const e = new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.map((q, i) => V(pos[(i * 2 + s) * 3], pos[(i * 2 + s) * 3 + 1], pos[(i * 2 + s) * 3 + 2] + 0.0006))), new THREE.LineBasicMaterial({ color: '#1c1420' })); J.spine.add(e); }
    const k = 9, bk = M(new THREE.TorusGeometry(H * 0.0105, H * 0.0026, 4, 4), L.buckle || L.trim, { inkW: 0.35 }); bk.position.set(c[k].x, c[k].y, half[k] + H * 0.006); bk.rotation.z = Math.atan2(d.y, d.x) + Math.PI / 4; J.spine.add(bk);
  }
  // ---- planted feet. Each foot is planted in the world through its stance and swings in an arc to where the next
  // step will land (predicted from her velocity); standing, a foot that has drifted too far takes a small step.
  // Two-bone IK then sets hip and knee (the knee pointing the way she faces) and keeps the foot flat; the pelvis
  // drops if a foot has to reach lower ground. Blended in and out, so a roll or a jump hands over cleanly.
  const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _ax = V(), _ay = V(), _az = V();
  function legIK(fig, dt, a, m) {
    const J = fig.J, st = fig.st, H = fig.H, g = fig.group, on = a.mode !== 'roll' && a.mode !== 'air' && a.mode !== 'mantle' && a.mode !== 'down' && a.mode !== 'attack' && a.mode !== 'parry' && a.mode !== 'hurt' && !a.noIK && (J.acro || 0) < 0.05;
    st.ikK = S.damp(st.ikK || 0, on ? 1 : 0, on ? 8 : 20, dt); if (st.ikK < 0.02) { st.feet = null; return; }
    g.updateMatrixWorld(true);
    const yaw = g.rotation.y, fw = V(Math.sin(yaw), 0, Math.cos(yaw)), rt = V(Math.cos(yaw), 0, -Math.sin(yaw)), vel = V(st.vel.x, 0, st.vel.z), sp = vel.length();
    const run = S.clamp((sp - S.T.walk) / (S.T.run - S.T.walk), 0, 1), stride = H * (0.4 + 0.27 * run), stepT = stride / Math.max(sp, 0.4), lift = H * (0.04 + 0.155 * run);
    st.stance = S.damp(st.stance || 0, st.stanceT || 0, 6, dt);   // a fighter's stance: feet wider than her hips, the right one back
    const base = V().setFromMatrixPosition(g.matrixWorld), rest = sd => base.clone().addScaledVector(rt, sd * fig.hipX * (1.05 + 0.75 * st.stance)).addScaledVector(fw, (sd < 0 ? -0.11 : 0.05) * H * st.stance);
    const ground = p => (S.world && S.world.height ? Math.max(S.world.height(p.x, p.z), base.y - H * 0.3) : base.y);
    if (!st.feet) st.feet = ['R', 'L'].map(n => { const sd = n === 'R' ? -1 : 1, r = rest(sd); return { n, sd, plant: r.clone(), pos: r.clone(), from: r.clone(), swing: false, idle: -1 }; });
    const moving = sp > 0.3;
    st.feet.forEach((f, i) => {
      const r = rest(f.sd);
      if (moving) {
        const sf = 0.5 - 0.18 * run, cyc = stepT * 2;   // the share of a stride a foot is down: half at a walk, less at a run (both feet off the ground between steps)
        const u = (((st.ph / Math.PI / 2) + (f.sd < 0 ? 0 : 0.5)) % 1 + 1) % 1, sw = u >= sf;
        if (sw && !f.swing) { f.swing = true; f.from.copy(f.pos); } if (!sw && f.swing) { f.swing = false; f.plant.copy(f.pos); }
        if (sw) { const s = (u - sf) / (1 - sf), land = r.clone().addScaledVector(vel, (1 - s) * (1 - sf) * cyc + sf * cyc * 0.5), up = Math.sin(Math.pow(s, 1 - 0.38 * run) * Math.PI); f.pos.copy(f.from).lerp(land, S.smooth(s)); f.pos.y = ground(f.pos) + up * lift; f.lifted = up; f.heel = 0; f.pitch = (0.55 + run * 0.75) * Math.pow(1 - s, 1.4) - (0.24 - run * 0.1) * S.smooth(S.clamp((s - 0.6) / 0.4, 0, 1)); }   // off the toes, the heel kicked up behind her at a run, the knee driving through, the toes up again to land
        else { const off = f.plant.clone().sub(r); off.y = 0; const lim = stride * 0.7; if (off.length() > lim) { off.setLength(lim); f.plant.copy(r).add(off); }   /* never left too far behind (a start, a hard turn) */ f.pos.copy(f.plant); f.pos.y = ground(f.pos); f.lifted = 0; const t = u / sf, roll = S.smooth(S.clamp((t - 0.5) / 0.5, 0, 1)) * (0.5 + run * 0.15); f.heel = Math.sin(roll) * H * 0.095; f.pitch = roll - (0.2 - run * 0.1) * Math.max(0, 1 - t / 0.25); }   // down on the heel, flat, then the heel peels up and she goes off the ball of the foot
        f.idle = -1;
      } else {
        const other = st.feet[1 - i]; if (f.idle < 0 && other.idle < 0 && f.plant.distanceTo(r) > H * 0.12) { f.idle = 0; f.from.copy(f.plant); }   // a small step to catch up (turning on the spot)
        if (f.idle >= 0) { f.idle += dt / 0.24; const s = Math.min(1, f.idle); f.pos.copy(f.from).lerp(r, S.smooth(s)); f.pos.y = ground(f.pos) + Math.sin(s * Math.PI) * H * 0.035; if (s >= 1) { f.idle = -1; f.plant.copy(r); } }
        else { f.pos.copy(f.plant); f.pos.y = ground(f.pos); }
        f.swing = false; f.lifted = 0; f.heel = 0; f.pitch = 0;
      }
    });
    // the pelvis drops if a foot has to reach further than the leg is long
    const l1 = J.kneeR.position.length(), l2 = J.ankR.position.length(); let drop = 0;
    for (const f of st.feet) { const hp = V().setFromMatrixPosition(J['hip' + f.n].matrixWorld), t = f.pos.clone(); t.y += fig.ankH + (f.heel || 0); const d = hp.distanceTo(t); if (d > (l1 + l2) * 0.997) drop = Math.max(drop, d - (l1 + l2) * 0.997); }
    st.ikDrop = S.damp(st.ikDrop || 0, Math.min(drop, H * 0.05), moving ? 30 : 12, dt);   // walking, the hips ride up over the standing leg and come down into the next step: never held low, which reads as a crouch
    st.sunk = st.ikDrop * st.ikK; J.body.position.y -= st.sunk; g.updateMatrixWorld(true);   /* kept, and given back before the next frame's easing: otherwise how low she stands depends on how long the last frame took, and on an uneven beat everyone trembles */
    for (const f of st.feet) {
      const hip = J['hip' + f.n], knee = J['knee' + f.n], ank = J['ank' + f.n], w = st.ikK;
      const Hw = V().setFromMatrixPosition(hip.matrixWorld), T = f.pos.clone(); T.y += fig.ankH + (f.heel || 0);
      let D = T.clone().sub(Hw), d = D.length(); const mx = (l1 + l2) * 0.999; if (d > mx) { D.multiplyScalar(mx / d); d = mx; }
      const dir = D.clone().normalize(), kd = fw.clone().addScaledVector(rt, f.sd * (0.1 + 0.15 * (st.stance || 0))), bend = kd.addScaledVector(dir, -kd.dot(dir)).normalize();   // knees over the toes, a touch out (more in a fighter's stance), never knocking together
      const a1 = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - a1 * a1)), K = Hw.clone().addScaledVector(dir, a1).addScaledVector(bend, hh);
      _ay.subVectors(Hw, K).normalize(); _az.copy(bend).addScaledVector(_ay, -bend.dot(_ay)).normalize(); _ax.crossVectors(_ay, _az).normalize();
      _m4.makeBasis(_ax, _ay, _az); _q1.setFromRotationMatrix(_m4); hip.parent.getWorldQuaternion(_q2); _q1.premultiply(_q2.invert());
      hip.quaternion.slerp(_q1, w); hip.updateMatrixWorld(true);
      const kneeAng = Math.PI - Math.acos(S.clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
      _q1.setFromAxisAngle(V(1, 0, 0), kneeAng); knee.quaternion.slerp(_q1, w); knee.updateMatrixWorld(true);
      _q1.setFromAxisAngle(V(0, 1, 0), yaw); if (f.pitch) _q1.multiply(_q2.setFromAxisAngle(V(1, 0, 0), f.pitch)); ank.parent.getWorldQuaternion(_q2); _q1.premultiply(_q2.invert()); ank.quaternion.slerp(_q1, w * 0.85); ank.updateMatrixWorld(true);   // flat on the ground; toes down a touch in the air
    }
  }
  // ---- one figure, fewer draws: under each joint, the solid pieces that never change shape and share a material
  // are merged into one mesh (and one outline). Anything that is simulated, see-through or swapped about is left be.
  function compact(root) {
    const nodes = []; root.traverse(o => { if (!o.isMesh) nodes.push(o); });
    for (const node of nodes) {
      const groups = new Map();
      for (const c of node.children) {
        if (!c.isMesh || c.userData.isInk || c.userData.dyn || !c.visible || c.isSkinnedMesh) continue;
        const m = c.material; if (Array.isArray(m) || m.transparent || c.children.some(k => !k.userData.isInk) || !c.geometry.attributes.normal) continue;
        const ink = c.children.find(k => k.userData.isInk), key = m.uuid + '|' + (ink ? ink.userData.inkW + '|' + (ink.userData.inkCol || '') : 'x') + '|' + c.castShadow + c.receiveShadow;
        if (!groups.has(key)) groups.set(key, { m, ink, list: [] }); groups.get(key).list.push(c);
      }
      for (const g of groups.values()) {
        if (g.list.length < 2) continue;
        const parts = g.list.map(c => { c.updateMatrix(); let geo = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); geo.applyMatrix4(c.matrix); return geo; });
        let n = 0; for (const q of parts) n += q.attributes.position.count;
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), hasC = parts.some(q => q.attributes.color), col = hasC ? new Float32Array(n * 3).fill(1) : null; let k = 0;
        for (const q of parts) { pos.set(q.attributes.position.array, k * 3); nor.set(q.attributes.normal.array, k * 3); if (q.attributes.uv) uv.set(q.attributes.uv.array, k * 2); if (col && q.attributes.color) col.set(q.attributes.color.array, k * 3); k += q.attributes.position.count; q.dispose(); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere();
        const mesh = new THREE.Mesh(geo, g.m); mesh.castShadow = g.list[0].castShadow; mesh.receiveShadow = g.list[0].receiveShadow;
        if (g.ink) S.gfx.ink(mesh, g.ink.userData.inkW, g.ink.userData.inkCol);
        for (const c of g.list) node.remove(c); node.add(mesh);
      }
    }
  }
  R.compact = compact;
  // the plait, written each frame along the simulated lock: three strands a third of a turn apart, swelling where
  // each crosses over the others
  const _pa = V(), _pb = V(), _pc = V(), _pt = V(), _pn = V(), _pB = V();
  Lock.prototype.writePlait = function (w0, w1) {
    const o = this.o, n = this.n, M = this.pm, R = 6, pos = this.pgeo.attributes.position, cross = o.plait;
    const at = (t, out) => { const f = t * (n - 1), i = Math.min(n - 2, Math.floor(f)), u = f - i; _pa.copy(this.p[i]).applyMatrix4(_mi); _pb.copy(this.p[i + 1]).applyMatrix4(_mi); return out.copy(_pa).lerp(_pb, u); };
    for (let i = 0; i < M; i++) {
      const t = i / (M - 1), c = at(t, _pc); at(Math.min(1, t + 0.01), _pt); at(Math.max(0, t - 0.01), _pn); _pt.sub(_pn).normalize();
      _pn.copy(c).sub(this.J.hc).normalize(); _pB.crossVectors(_pt, _pn).normalize(); _pn.crossVectors(_pB, _pt).normalize();
      const w = (w0 + (w1 - w0) * Math.pow(t, o.taper || 1.3)) * (t < 0.04 ? 0.7 : 1);
      for (let s = 0; s < 3; s++) {
        const ph = t * cross * Math.PI * 2 + s * Math.PI * 2 / 3, sx = Math.sin(ph) * w * 0.42, sz = Math.cos(ph) * w * 0.26, rr = w * 0.38 * (1 + 0.16 * Math.cos(ph)), off = s * M * (R + 1) + i * (R + 1);
        for (let k = 0; k <= R; k++) { const a = k / R * Math.PI * 2, ca = Math.cos(a) * rr, sa = Math.sin(a) * rr * 0.75;
          pos.setXYZ(off + k, c.x + _pB.x * (sx + ca) + _pn.x * (sz + sa), c.y + _pB.y * (sx + ca) + _pn.y * (sz + sa), c.z + _pB.z * (sx + ca) + _pn.z * (sz + sa)); }
      }
    }
    pos.needsUpdate = true; this.pgeo.computeVertexNormals();
    if (this.tie) { at(0.03, _pc); this.tie.position.copy(_pc); at(0.08, _pt); this.tie.lookAt(_pt.applyMatrix4(this.J.head.matrixWorld)); }
  };
  Lock.prototype.step = function (dt, hcW, hr, body) {
    const o = this.o, n = this.n, M4 = this.J.head.matrixWorld;
    const root = _c.copy(this.rest[0]).applyMatrix4(M4);
    if (this.reset || !this.p || root.distanceToSquared(this.p[0]) > 1) { this.p = this.rest.map(r => r.clone().applyMatrix4(M4)); this.q = this.p.map(v => v.clone()); this.reset = false; }   // a cut or a jump: back to the style, no whip across the world
    const ac = this.J.acro || 0, g = -9.8 * (o.weight == null ? 0.6 : o.weight) * dt * dt * (1 - ac * 0.7), damp = o.damp || 0.9;
    // when she turns, the hair turns with her: most of the head's turn this frame is carried round to every point (and
    // its last position, so no speed is added), so a quick turn (into an aim, a pivot) swings the hair, never spins it
    { const e = M4.elements, yw = Math.atan2(e[8], e[10]); if (this.yw != null) { let d = yw - this.yw; d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) > 1e-4) { const k = d * (this.behind ? 0.9 : 0.8), cs = Math.cos(k), sn = Math.sin(k), rx = root.x, rz = root.z;
          for (let i = 1; i < n; i++) for (const v of [this.p[i], this.q[i]]) { const x = v.x - rx, z = v.z - rz; v.x = rx + x * cs + z * sn; v.z = rz - x * sn + z * cs; } } }
      this.yw = yw; }
    this.p[0].copy(root); this.q[0].copy(root);
    if (this.behind == null) this.behind = this.rest[n - 1].z < -0.02 && this.rest[n - 1].y < 0;
    const BK = this.behind;   // a braid or tail down her back: stiffer, calmer, kept to its own space (the compromise: no snagging, a little clip where it cannot be seen)
    for (let i = 1; i < n; i++) {
      const p = this.p[i], q = this.q[i]; _v.subVectors(p, q).multiplyScalar(BK ? Math.min(damp, 0.86) : damp); q.copy(p); p.add(_v); p.y += g;
      { const wd = (o.wind || 0) + 0.25 * (i / this.n); p.x += Math.sin(S.now * 1.3 + i + this.ph) * wd * dt * 0.02; p.z += Math.cos(S.now * 0.9 + i * 0.7 + this.ph) * wd * dt * 0.02; }   /* a light breeze, always, more toward the tips */
      const st = (o.stiff == null ? 0.35 : o.stiff) * Math.pow(1 - i / n, o.stiffFall || 1.2) + (o.hold || 0.02) + (BK ? 0.06 : 0);   // keep the style, stiffer near the root
      _t.copy(this.rest[i]).applyMatrix4(M4); p.lerp(_t, Math.min(1, st + ac * 0.28));
    }
    for (let it = 0; it < 2; it++) for (let i = 1; i < n; i++) {   // lengths, and the skull
      const a = this.p[i - 1], b = this.p[i]; _v.subVectors(b, a); const d = _v.length() || 1e-4; b.copy(a).addScaledVector(_v, this.seg / d);
      _v.subVectors(b, hcW); const dd = _v.length(); if (dd < hr) b.copy(hcW).addScaledVector(_v, hr / (dd || 1));
    }
    if (body) for (let i = 2; i < n; i++) { const b = this.p[i]; for (const C of body) { _v.subVectors(b, C.c); const dd = _v.length(); if (dd < C.r) { const k = BK ? 0.45 : 1; b.addScaledVector(_v, (C.r / (dd || 1) - 1) * k); } } }   /* a back braid is only nudged off her shoulders, never shoved (shoves from several sides were what trapped it) */   // over her shoulders, collar, scarf and chest, never through them
    // a braid or tail that hangs down her back stays at her back: it may swing out to the side and lift as she runs, but never
    // round past her shoulders to her front, where the collar and the shoulders would catch it and hold it there
    if (this.behind) { const sp = this.J.spine.matrixWorld.elements; _s.set(sp[8], sp[9], sp[10]).normalize(); _u.setFromMatrixPosition(this.J.neck.matrixWorld);
      for (let i = 2; i < n; i++) { const b = this.p[i]; const lo = S.smooth(S.clamp((_u.y + 0.05 - b.y) / 0.14, 0, 1)); if (lo <= 0) continue; const d = _t.subVectors(b, _u).dot(_s), lim = -0.1 - 0.02 * (i / n); if (d > lim) { const by = (lim - d) * lo; b.addScaledVector(_s, by); this.q[i].addScaledVector(_s, by * 0.6); } }   /* (coming on by degrees below her neck: as a line to cross, it kicked the tip of a lock that lay along it) */   // one smooth surface: her back, from the neck down
      for (let i = 2; i < n; i++) { const b = this.p[i]; _t.copy(this.rest[i]).applyMatrix4(M4); _v.subVectors(b, _t); const lim = this.seg * i * 0.65, dd = _v.length(); if (dd > lim) b.copy(_t).addScaledVector(_v, lim / dd); } }   // and a cone round where it hangs: it swings, it cannot wrap or spin
    if (this.J.back && n > 3 && !this.behind && Math.abs(this.J.spine.rotation.y) < 0.45) backLayer(this.J, this.p, 2, 'hair');   // her back, under her hair; not when she is twisted side-on under her head (the bow): then it lies beside her head and flings the braids round
    // the tube, written in the head's own space
    _mi.copy(M4).invert(); const pos = this.geo.attributes.position, rad = o.radial || 6, w0 = o.w0, w1 = o.w1 == null ? o.w0 * 0.15 : o.w1, flat = o.flat || 0.45;
    for (let i = 0; i < n; i++) {
      _c.copy(this.p[i]).applyMatrix4(_mi);
      _t.subVectors(this.p[Math.min(n - 1, i + 1)], this.p[Math.max(0, i - 1)]).transformDirection(_mi);
      _u.copy(_c).sub(this.J.hc).normalize();                                   // out from the skull: the flat of the lock lies against the head
      _s.crossVectors(_t, _u).normalize(); _u.crossVectors(_s, _t).normalize();
      const k = i / (n - 1), full = o.dir.z < -0.1 ? 1 : 0; let w = (w0 + (w1 - w0) * Math.pow(k, o.taper || 1.3)) * (1 + full * (0.12 + 0.32 * Math.sin(Math.min(1, k * 1.5) * Math.PI)));   /* fullness only behind: the fringe and ear locks stay slim, off her face */   // a fuller anime lock: it swells, then comes to a point
      if (o.braid) w *= 0.78 + 0.32 * Math.abs(Math.sin(k * o.braid * Math.PI));
      if (i === 0) w *= o.rootW || 0.85;
      for (let j = 0; j < rad; j++) { const ang = j / rad * Math.PI * 2, ca = Math.cos(ang), cs = Math.sign(ca) * Math.pow(Math.abs(ca), 0.75) * w, sn = Math.sin(ang) * w * flat * (0.7 + 0.3 * Math.abs(ca));   /* a flat, leaf-shaped section */ pos.setXYZ(i * rad + j, _c.x + _s.x * cs + _u.x * sn, _c.y + _s.y * cs + _u.y * sn, _c.z + _s.z * cs + _u.z * sn); }
    }
    _c.copy(this.p[n - 1]).applyMatrix4(_mi); _t.subVectors(this.p[n - 1], this.p[n - 2]).transformDirection(_mi).multiplyScalar(w1 * 2); pos.setXYZ(n * rad, _c.x + _t.x, _c.y + _t.y, _c.z + _t.z);
    pos.needsUpdate = true; this.geo.computeVertexNormals();
    if (o.plait) this.writePlait(w0, w1);
  };

  function hair(J, L, r, H, sims) {
    const style = L.hairStyle, hc = L.hair, hd = L.hairD, hl = L.hairL || L.hair;
    if (L.sculpt) S.head.hair(J, L, r, 'heroine', hairMat, hc, hd, hl);   // the sculpted heads: a scalp that follows the skull, layered clumps combed back to the braid
    else if (style !== 'bald') {   // the crown: a cap a little larger than the skull, cut to a hairline at the front and the nape behind
      const geo = new THREE.SphereGeometry(r * 1.08, 28, 20), p = geo.attributes.position, v = V();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i); const nx = v.x / r, ny = v.y / r, nz = v.z / r;
        let line = nz > 0.15 ? 0.42 - Math.pow(Math.abs(nx - 0.1), 2) * 0.35 - (style === 'messy' ? 0.08 : 0) : nz > -0.05 ? 0.12 : nz > -0.35 ? -0.12 : -0.6;   // over the brow; clear of the cheeks; over the ears; down to the nape
        if (style === 'swept' && nz > 0.15) line = 0.62 - 0.5 * S.smooth(S.clamp((Math.abs(nx) - 0.5) / 0.3, 0, 1));   /* swept back from the brow, but not bare at the temples */
        if (ny < line) v.multiplyScalar(0.55);   // tucked deep inside the skull, out of sight (the face is flattened, so not just under the skin)
        p.setXYZ(i, v.x * 0.94, v.y * 1.03, v.z);
      }
      geo.computeVertexNormals();
      const capM = M(geo, hc, { mat: hairMat(hc) }); capM.position.y = r * 0.97; J.head.add(capM);
      const sheen = M(new THREE.TorusGeometry(r * 0.72, r * 0.05, 4, 20, Math.PI * 0.9), S.shade(hl, 0.92), { ink: false }); sheen.rotation.set(-0.35, 0, Math.PI * 0.05); sheen.position.set(0, r * 1.55, r * 0.02); sheen.scale.set(1, 1, 0.6); J.head.add(sheen);
      // the angel ring: a bright, broken band of light across the crown, the way anime draws shine on hair
      const ringC = S.shade(hl, 1.15);   // faint: bright, it read as a headband
      for (const [a0, len] of [[0.2, 0.55], [0.9, 0.5], [1.55, 0.6], [2.3, 0.45]]) { const seg = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, r * 0.022, 3, 8, len), new THREE.MeshBasicMaterial({ color: ringC, transparent: true, opacity: 0.3, depthWrite: false }));
        seg.rotation.set(Math.PI / 2 - 0.42, 0, a0 + Math.PI * 0.1); seg.position.set(0, r * 1.5, r * 0.08); seg.scale.set(1, 0.92, 1); J.head.add(seg); }
    }
    J.hc = V(0, r * 0.97, 0);
    const lock = o => { const l = new Lock(J, Object.assign({ col: hc }, o)); sims.push({ lock: l }); return l; };
    const at = (x, y, z) => V(x * r, r * 0.97 + y * r, z * r);
    if (style === 'wren') {   // a side-swept fringe, two locks framing her face, a fall of hair behind, and the braid
      if (L.sculpt) {   // a swept fringe of fine strands from a side parting, lifting clear of her brows, and two long strands framing her face
        if (L.bangs === false) [[-0.2, 0.95, 0.42, 0.62, 0.62], [-0.06, 0.95, 0.46, 0.66, 0.56], [0.08, 0.93, 0.48, 0.66, 0.5], [0.22, 0.88, 0.48, 0.62, 0.44], [0.36, 0.8, 0.46, 0.56, 0.38], [0.5, 0.68, 0.44, 0.52, 0.3]].forEach(([x, y, z, l, sx], i) =>
          lock({ at: at(x, y, z), dir: V(sx * 0.8, -1, 0.55), len: r * l, w0: r * 0.14, w1: r * 0.03, n: 5, stiff: 0.5, stiffFall: 1.5, droop: 0.2, col: i % 2 ? S.shade(hc, 1.12) : hl, weight: 0.3, flat: 0.7, inkW: 0.25 }));   /* a fine line only: they are strands, not straps */   // falling from the parting, down and across, ending above her right brow
        for (const sd of [-1, 1]) for (const [dx, dz, l, w] of [[0, 0, 1.35, 0.15], [0.1, -0.16, 1.15, 0.13]]) lock({ at: at(sd * (0.7 + dx), 0.4, 0.38 + dz), dir: V(sd * 0.1, -1, 0.18), len: r * l, w0: r * w, w1: r * 0.03, n: 7, stiff: 0.17, col: dx ? S.shade(hc, 0.92) : hc, weight: 0.5, inkW: 0.4 });   /* side locks framing her face: full, rounded clumps in the hair's own colour, swinging on their own */
      } else
      [[-0.45, 0.55, 0.78, -0.1, 0.55], [-0.1, 0.72, 0.8, 0.05, 0.62], [0.28, 0.7, 0.78, 0.25, 0.5], [0.58, 0.48, 0.72, 0.4, 0.42]].forEach(([x, y, z, dx, l], i) =>
        lock({ at: at(x, y, z), dir: V(dx + 0.35, -0.6, 0.55), len: r * l, w0: r * 0.17, n: 4, stiff: 0.55, droop: 0.4, col: i % 2 ? hc : hl, weight: 0.3 }));
      if (!L.sculpt) for (const sd of [-1, 1]) lock({ at: at(sd * 0.9, 0.3, 0.05), dir: V(sd * 0.25, -1, 0.05), len: r * 1.2, w0: r * 0.15, n: 6, stiff: 0.3, col: hc });   // two locks by her ears, clear of her cheeks
      if (!L.sculpt) for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; lock({ at: at(Math.sin(a) * 0.85, 0.15, -Math.cos(a) * 0.85), dir: V(Math.sin(a) * 0.3, -1, -0.35), len: r * 0.95, w0: r * 0.24, n: 5, stiff: 0.28, col: i % 2 ? hc : hd }); }
      lock({ at: at(0, -0.15, -0.95), dir: V(0, -1, -0.4), len: r * 3.6, w0: r * 0.26, w1: r * 0.12, n: 10, stiff: 0.1, stiffFall: 2, braid: 9, plait: L.sculpt ? 5.5 : 0, col: hc, weight: 0.8, damp: 0.95, flat: 0.8, taper: 0.6 });   /* the braid: freer, so it swings and follows through */
      const rib = new THREE.Group(); J.head.add(rib); J.ribbon = rib;
      rib.add(M(new THREE.TorusGeometry(r * 0.16, r * 0.05, 5, 10), '#ffd27a', { ink: false }));
      const fth = M(new THREE.ConeGeometry(r * 0.09, r * 0.75, 6), '#e8eef8', { inkW: 0.6 }); fth.scale.z = 0.3; fth.position.set(r * 0.12, -r * 0.3, 0); fth.rotation.z = 0.35; rib.add(fth);   // a white hawk feather, a hunter's
      const fq = M(new THREE.ConeGeometry(r * 0.06, r * 0.4, 6), '#5a6a8a', { ink: false }); fq.scale.z = 0.3; fq.position.set(r * 0.16, -r * 0.48, 0.001); fq.rotation.z = 0.35; rib.add(fq);
      // and a princess's: a small gold star pinned above her ear, catching the light
      const pin = new THREE.Group(); pin.position.set(-r * 0.78, r * 1.55, r * 0.35); pin.rotation.y = -0.9; J.head.add(pin);
      const sg = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r * 0.07 : r * 0.17; i ? sg.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sg.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      pin.add(M(new THREE.ExtrudeGeometry(sg, { depth: r * 0.04, bevelEnabled: false }), '#ffd27a', { emissive: '#8a6018', ei: 0.6, inkW: 0.5 }));
      const tw = S.gfx.glowSprite('#fff4c0', r * 0.7, 0.6); tw.position.z = r * 0.05; pin.add(tw);
    } else if (style === 'long') {
      for (let i = 0; i < 9; i++) { const a = -1.9 + i * 0.475; lock({ at: at(Math.sin(a) * 0.9, 0.25, -Math.cos(a) * 0.9 + (Math.abs(a) > 1.4 ? 0.1 : 0)), dir: V(Math.sin(a) * 0.25, -1, -0.25 * Math.cos(a)), len: r * (Math.abs(a) > 1.4 ? 2.6 : 3.2), w0: r * 0.3, n: 8, stiff: 0.22, col: i % 2 ? hc : hd, weight: 0.7 }); }
      for (const sd of [-1, 1]) lock({ at: at(sd * 0.3, 0.75, 0.7), dir: V(sd * 0.9, -0.5, 0.3), len: r * 0.9, w0: r * 0.22, n: 4, stiff: 0.5, col: hc });
    } else if (style === 'twinbraids') {
      for (const sd of [-1, 1]) lock({ at: at(sd * 0.86, 0.1, -0.2), dir: V(sd * 0.2, -1, 0.1), len: r * 2.2, w0: r * 0.22, w1: r * 0.12, n: 8, stiff: 0.15, braid: 6, col: hc, flat: 0.85, weight: 0.8 });
      for (let i = -1; i <= 1; i++) lock({ at: at(i * 0.35, 0.68, 0.75), dir: V(i * 0.3, -0.7, 0.6), len: r * 0.5, w0: r * 0.17, n: 3, stiff: 0.6, col: hl });
    } else if (style === 'swept') {   // Rowan: swept back from the brow, falling to the shoulders, gold; long bangs framing his face
      for (const sd of [-1, 1]) lock({ at: at(sd * 0.55, 0.72, 0.62), dir: V(sd * 0.35, -1, 0.45), len: r * 1.5, w0: r * 0.2, w1: r * 0.06, n: 6, stiff: 0.32, droop: 0.3, col: hl, weight: 0.4 });
      lock({ at: at(-0.15, 0.85, 0.6), dir: V(0.55, -0.7, 0.55), len: r * 0.9, w0: r * 0.2, n: 4, stiff: 0.55, col: hc });   // one lock fallen across his brow
      for (let i = 0; i < 7; i++) { const a = -1.4 + i * 0.47; lock({ at: at(Math.sin(a) * 0.7, 0.75, 0.2 - Math.abs(a) * 0.2), dir: V(Math.sin(a) * 0.2, -0.15, -1), len: r * 2.1, w0: r * 0.24, n: 7, stiff: 0.24, droop: 0.32, col: i % 2 ? hc : hl, weight: 0.5, wind: 0.6 }); }
    } else if (style === 'bun') {
      const b = M(new THREE.SphereGeometry(r * 0.42, 14, 10), hc); b.position.set(0, r * 1.75, -r * 0.55); J.head.add(b);
      for (const sd of [-1, 1]) lock({ at: at(sd * 0.75, 0.3, 0.4), dir: V(sd * 0.1, -1, 0.2), len: r * 0.8, w0: r * 0.1, n: 4, stiff: 0.35, col: hl });
    } else if (style === 'short' || style === 'messy') {   // anime-short: a spiky fringe, pointed locks over the ears, tufts at the crown and nape
      const m = style === 'messy' ? 1.25 : 1;
      [[-0.5, 0.62, 0.72, -0.35], [-0.15, 0.78, 0.74, 0.1], [0.2, 0.76, 0.74, 0.3], [0.52, 0.6, 0.7, 0.5]].forEach(([x, y, z, dx], i) =>
        lock({ at: at(x, y, z), dir: V(dx, -0.8, 0.5), len: r * (0.62 + (i % 2) * 0.12) * m, w0: r * 0.2, w1: r * 0.02, n: 3, stiff: 0.62, droop: 0.25, col: i % 2 ? hc : hl, weight: 0.2 }));
      for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) lock({ at: at(sd * 0.9, 0.42 - j * 0.12, 0.25 - j * 0.35), dir: V(sd * 0.35, -1, 0.1 - j * 0.3), len: r * 0.6 * m, w0: r * 0.2, w1: r * 0.02, n: 3, stiff: 0.6, col: j ? hd : hc });
      for (let i = 0; i < 5; i++) { const a = -1.0 + i * 0.5; lock({ at: at(Math.sin(a) * 0.75, 0.6 - Math.abs(a) * 0.1, -Math.cos(a) * 0.78), dir: V(Math.sin(a) * 0.55, -0.35 + (i % 2) * 0.3, -0.8), len: r * 0.6 * m, w0: r * 0.22, w1: r * 0.02, n: 3, stiff: 0.66, col: i % 2 ? hc : hd }); }
      for (let i = 0; i < 3; i++) lock({ at: at(-0.3 + i * 0.3, 1.05, -0.1), dir: V(-0.3 + i * 0.3, 0.6, -0.8), len: r * 0.45 * m, w0: r * 0.18, w1: r * 0.02, n: 2, stiff: 0.75, col: hl });
    } else if (style === 'bald') {
      for (const sd of [-1, 1]) { for (const [y, z, k] of [[0.98, -0.28, 0.24], [0.86, -0.48, 0.3], [1.02, -0.6, 0.34], [0.74, -0.7, 0.28], [1.16, -0.42, 0.24]]) { const s = M(new THREE.IcosahedronGeometry(r * k, 1), hc, { flat: true, inkW: 0.5 }); s.scale.set(0.6, 1, 1.1); s.position.set(sd * r * (0.86 + z * 0.12 + 0.06), r * y, r * z); J.head.add(s); } }   // tufts over his ears and round the back
    }
  }

  // ---------------------------------------------------------------- cloth
  // A sheet of points (or a ring, for a skirt) simulated in the world: the top row pinned to the body, the rest
  // falling, held at their spacing, pushed out of the legs and hips. Drawn in the figure's own space, edged in ink.
  // cloth, painted: soft vertical folds that deepen toward the hem, a fine light seam along each, and a darker hem band
  let foldTex = null; const clothMats = {};
  function clothMat(col, trim, side, pat) {
    const key = col + '|' + (trim || '') + '|' + (side == null ? '' : side) + '|' + (pat || 0); if (clothMats[key]) return clothMats[key];
    if (trim || side != null || pat) {   // a hem in the trim colour, baked with the folds; one face only, for a lined cloak
      clothMat(col); const fc = foldTex.image, c = document.createElement('canvas'), tall = pat === 'stars' ? 16 : 1; c.width = 128 * (tall > 1 ? 2 : 1); c.height = 128 * tall; const g = c.getContext('2d'); if (tall > 1) g.scale(2, tall);
      g.fillStyle = col; g.fillRect(0, 0, 128, 128); if (trim) { g.fillStyle = trim; g.fillRect(0, 114, 128, 14); g.fillStyle = 'rgba(20,14,36,0.55)'; g.fillRect(0, 112, 128, 2); }
      if (pat === 'stars') {   // embroidered: a night sky of small stars, thicker toward the hem, a few joined up into constellations
        const W = 256, Hh = 128 * tall; g.setTransform(1, 0, 0, 1, 0, 0); const pts = []; for (let i = 0; i < 40; i++) pts.push([(i * 97 + 31) % 244 + 6, 60 + Math.pow(((i * 29) % 41) / 41, 0.72) * (Hh - 190)]);
        g.strokeStyle = 'rgba(214,206,255,0.55)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { let b = -1, bd = 190; for (let k = i + 1; k < 40; k++) { const q = Math.hypot(pts[i][0] - pts[k][0], pts[i][1] - pts[k][1]); if (q < bd) { bd = q; b = k; } } if (b > 0 && i % 3 === 0) { g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[b]); g.stroke(); } }
        pts.forEach(([x, y], i) => { const r = i % 4 ? 5 : 20; g.fillStyle = i % 4 ? 'rgba(236,232,255,0.95)' : '#ffffff'; g.beginPath(); if (i % 4) g.arc(x, y, r, 0, 6.3); else for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, q = k % 2 ? r * 0.3 : r; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.fill(); }); g.scale(2, tall);
      } else if (pat && trim) {   // panels: a seam down each with fine stitching, and a band of diamonds in the trim colour above the hem, as on a festival tunic
        for (let x = 0; x < 128; x += 64) { g.fillStyle = 'rgba(20,14,36,0.35)'; g.fillRect(x, 0, 2, 112); g.fillStyle = 'rgba(255,240,200,0.45)'; for (let y = 4; y < 108; y += 8) g.fillRect(x + 4, y, 1, 4); }
        g.fillStyle = 'rgba(20,14,36,0.4)'; g.fillRect(0, 92, 128, 1); g.fillRect(0, 108, 128, 1); g.fillStyle = trim;
        for (let x = 8; x < 128; x += 16) { g.beginPath(); g.moveTo(x, 94); g.lineTo(x + 6, 100); g.lineTo(x, 106); g.lineTo(x - 6, 100); g.closePath(); g.fill(); g.fillRect(x + 7, 99, 2, 2); }
        g.fillStyle = '#ffffff'; g.fillRect(0, 118, 128, 1); g.fillStyle = 'rgba(20,14,36,0.3)'; for (let x = 4; x < 128; x += 8) g.fillRect(x, 121, 3, 3);   // a fine line and studs along the hem
      }
      g.globalCompositeOperation = 'multiply'; g.drawImage(fc, 0, 0);
      const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.MeshToonMaterial({ color: '#ffffff', map: t, gradientMap: S.gfx.gmap, side: side == null ? THREE.DoubleSide : side }); S.gfx.rimify(m, 0.45); return (clothMats[key] = m);
    }
    if (!foldTex) { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 4; i++) { const x = i * 32 + 16, gr = g.createLinearGradient(x - 14, 0, x + 14, 0); gr.addColorStop(0, 'rgba(70,50,110,0)'); gr.addColorStop(0.5, 'rgba(70,50,110,0.22)'); gr.addColorStop(1, 'rgba(70,50,110,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(x - 3, 0); g.lineTo(x + 3, 0); g.lineTo(x + 14, 128); g.lineTo(x - 14, 128); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 8, 20); g.lineTo(x + 12, 120); g.stroke(); }
      const hb = g.createLinearGradient(0, 108, 0, 128); hb.addColorStop(0, 'rgba(50,30,80,0)'); hb.addColorStop(0.4, 'rgba(50,30,80,0.3)'); hb.addColorStop(1, 'rgba(50,30,80,0.38)'); g.fillStyle = hb; g.fillRect(0, 108, 128, 20);
      foldTex = new THREE.CanvasTexture(c); foldTex.wrapS = THREE.RepeatWrapping; foldTex.colorSpace = THREE.SRGBColorSpace; }
    const m = new THREE.MeshToonMaterial({ color: col, map: foldTex, gradientMap: S.gfx.gmap, side: THREE.DoubleSide }); S.gfx.rimify(m, 0.45); return (clothMats[col] = m);
  }
  function cloth(root, o) {
    const cols = o.cols, rows = o.rows, ring = o.ring, wrap = ring && !o.gap, H = o.H, rest = [];   // a coat is a ring open at the front (gap)
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = r / (rows - 1);
      if (ring) { const a = o.gap ? o.gap * (1 + k * 0.6) + c / (cols - 1) * (Math.PI * 2 - 2 * o.gap * (1 + k * 0.6)) : c / cols * Math.PI * 2, rr = o.r0 * (1 + (o.flare - 1) * k + (o.hips ? o.hips * Math.sin(Math.PI * Math.min(1, k / 0.55)) : 0)) * (1 + k * (o.gown ? 0.075 : 0.045) * Math.sin(a * (o.gown ? 5 : 6) + 0.6)); rest.push(V(Math.sin(a) * rr, o.y - k * o.len, Math.cos(a) * rr * 0.82)); }
      else { const u = c / (cols - 1) - 0.5, x = u * o.w * (1 + k * (o.fan != null ? o.fan : o.back ? 0.05 : 0.35)), wrap = o.back ? (u * 2) * (u * 2) * o.w * 0.32 * (1 - k * 0.95) : -Math.abs(x) * 0.25; rest.push(V(x, o.y - k * o.len, o.z - k * H * 0.03 + wrap + (o.fold ? Math.sin(c * 2.2) * H * o.fold * (0.25 + k) : 0))); }   /* a cloak curls forward round the shoulders */
    }
    const cc = wrap ? cols + 1 : cols, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rows * cc * 3), 3));
    const slit = (r, c) => o.slits && r >= o.slitRow && o.slits.includes(c);   // a tunic split at the sides below the hips: the panels part as she strides
    const idx = []; for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cc - 1; c++) { if (slit(r + 1, c)) continue; const a = r * cc + c, b = a + 1, d = a + cc, e = d + 1; idx.push(a, d, b, b, d, e); }
    // each side of a split carries on a little past it, so the front panel laps over the back one: shut when she stands, open as she strides
    const flaps = [], top = (o.slitRow || 1) - 1; if (o.slits) for (const c of o.slits) for (const s of [1, -1]) { const at = rows * cc + flaps.length * rows; flaps.push({ c: s > 0 ? c : (c + 1) % cols, s, at, over: (c < cols / 2) === (s > 0) }); for (let r = top; r < rows - 1; r++) { const a = r * cc + c + (s > 0 ? 0 : 1), d = a + cc, b = at + r, e = b + 1; if (s > 0) idx.push(a, d, b, b, d, e); else idx.push(b, e, a, a, e, d); } }
    if (flaps.length) geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((rows * cc + flaps.length * rows) * 3), 3));
    geo.setIndex(idx);
    { const uv = new Float32Array((rows * cc + flaps.length * rows) * 2); for (let r = 0; r < rows; r++) for (let c = 0; c < cc; c++) { uv[(r * cc + c) * 2] = c / (cc - 1) * (ring ? 6 : 3); uv[(r * cc + c) * 2 + 1] = 1 - r / (rows - 1); } for (const f of flaps) for (let r = 0; r < rows; r++) { uv[(f.at + r) * 2] = (f.c + f.s * 0.6) / (cc - 1) * 6; uv[(f.at + r) * 2 + 1] = 1 - r / (rows - 1); } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    const mesh = new THREE.Mesh(geo, clothMat(o.col, o.trim, o.lining ? THREE.BackSide : null, o.pat)); mesh.castShadow = true; mesh.frustumCulled = false; mesh.userData.dyn = true; root.add(mesh);
    if (o.lining) { const lin = new THREE.Mesh(geo, clothMat(o.lining, null, THREE.FrontSide)); lin.frustumCulled = false; lin.userData.dyn = true; root.add(lin); }   // the inside of the cloak, its own colour
    const nEdge = wrap ? cols + 1 + flaps.length * (rows - top) : cols * 2 + rows * 2, eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nEdge * 3), 3));
    const edge = new THREE.Line(eg, new THREE.LineBasicMaterial({ color: o.edge || (ring && o.trim ? o.trim : '#140f24') })); edge.frustumCulled = false; root.add(edge);
    return { cloth: true, o, cols, rows, ring, wrap, rest, mesh, geo, edge, p: null, q: null, slit, flaps, top };
  }
  // ---- layers on her back. In the spine's own space (x across, y up, z forward, the back at z < 0): the cloak may
  // not come further out than a strap that lies over it (the bow, the quiver); hair may not come further in than the
  // cloak, and over a strap it lies on top of it. Nothing on her back passes through anything else.
  const _sp = new THREE.Matrix4(), _spi = new THREE.Matrix4(), _l = V();
  function segDist(x, y, s) { const vx = s.bx - s.ax, vy = s.by - s.ay, t = S.clamp(((x - s.ax) * vx + (y - s.ay) * vy) / (vx * vx + vy * vy), 0, 1); return Math.hypot(x - s.ax - vx * t, y - s.ay - vy * t); }
  function backLayer(J, pts, from, kind) {
    const B = J.back, H = B.H; _sp.copy(J.spine.matrixWorld); _spi.copy(_sp).invert();
    for (let i = from; i < pts.length; i++) {
      _l.copy(pts[i]).applyMatrix4(_spi); let z = _l.z; const x = _l.x, y = _l.y;
      if (kind === 'cloth' && Math.abs(x) < B.shW * 1.05 && y > -B.legLen * 0.3 && y < B.torsoLen * 1.1 && z > -H * 0.078) { _l.z = -H * 0.078; pts[i].copy(_l.applyMatrix4(_sp)); continue; }   // over her body the cloak is always behind her back, however it swings in a roll
      if (kind === 'cloth' && y < B.torsoLen * 0.75 && y > -B.legLen * 1.1) {   // below the shoulders the cloak narrows to her back: its edges never come round her sides, so no lining shows from the front and nothing flaps round her hips
        const lim = B.shW * (0.86 + 0.14 * S.clamp((y - B.torsoLen * 0.1) / (B.torsoLen * 0.65), 0, 1)), zmax = -H * (0.06 + 0.03 * S.clamp(-y / B.legLen, 0, 1));
        let ch = false; if (Math.abs(x) > lim) { _l.x = Math.sign(x) * lim; ch = true; } if (z > zmax) { _l.z = zmax; ch = true; } if (ch) { pts[i].copy(_l.applyMatrix4(_sp)); continue; } }
      if (z > -H * 0.01 || Math.abs(x) > B.shW * 1.25 || y > B.torsoLen * 1.25 || y < -B.legLen * 0.9) continue;   // only what is behind her back
      if (kind === 'under') { if (B.cz != null && y > -B.H * 0.26) z = Math.max(z, y < 0 ? -H * 0.112 : -H * 0.092); }   // a train: under the cloak
      else if (kind === 'cloth') { z = Math.min(z, y < 0 ? -H * 0.126 : y < B.torsoLen * 0.35 ? -H * 0.105 : -H * 0.062); for (const sg of B.segs) if (segDist(x, y, sg) < sg.w + H * 0.03) z = Math.max(z, sg.z + H * 0.022); }   // outside her tunic, under the strap
      else { let lim = B.cz != null && y < B.torsoLen * 1.02 ? B.cz - H * 0.022 : -H * 0.04; for (const sg of B.segs) if (segDist(x, y, sg) < sg.w + H * 0.035) lim = Math.min(lim, sg.z - H * 0.03); z = Math.min(z, lim); }   // over everything
      if (z !== _l.z) { _l.z = z; pts[i].copy(_l.applyMatrix4(_sp)); }
    }
  }
  // a skirt and a leg: pushed out from the middle of her body, never round the back of the leg, so a lunge cannot leave the skirt behind it
  function offLeg(b, C, wide) {
    const A = C.ax, hc = C.hc; _s.subVectors(b, hc); const h = _s.dot(A); _s.addScaledVector(A, -h); const rad = _s.length(); if (rad < 1e-4) return; _s.multiplyScalar(1 / rad);
    // the part of the leg at this height (a little below it, for its thickness): so cloth slopes down over a raised thigh, and does not stand out from the hip like a shelf
    _u.subVectors(C.b, C.a); const ha = _c.subVectors(C.a, hc).dot(A), hd = _u.dot(A); let r = C.r, tt;
    // above the knee the shin has no say (it used to hold the cloth out over the knee all the way up to her waist); and over a thigh lifted level or higher, the cloth lies along it and falls from the knee
    if (C.shin || hd > -0.02) { const over = h - Math.max(ha, ha + hd); if (over >= r) { if (C.shin) return; tt = 0; } else { if (over > 0) r = Math.sqrt(r * r - over * over); tt = C.shin ? (Math.abs(hd) < 0.02 ? 0 : S.clamp((h - ha) / hd, 0, 1)) : 1; } }
    else tt = S.clamp((h - r * 0.7 - ha) / hd, 0, 1);
    _c.copy(C.a).addScaledVector(_u, tt).sub(hc); _c.addScaledVector(A, -_c.dot(A));
    const along = _c.dot(_s), perp = _c.addScaledVector(_s, -along).length();
    const rw = r * (wide || 1);   // a tunic's points are far apart: those just beside the leg are pushed too, or the thigh shows between them
    if (along > 0 && perp < rw) { const need = along + r * Math.sqrt(1 - perp * perp / (rw * rw)); if (rad < need) b.addScaledVector(_s, need - rad); }
  }
  // someone put facing another way, or somewhere else, between one shot and the next: their hair, their clothes and their feet
  // go with them, as they lay. (Left to catch up by themselves, they were flung round on the first frames after every cut.)
  R.carried = function (fig, was) {   // was: where the figure stood before (its group's matrix)
    const g = fig.group, st = fig.st; g.updateMatrixWorld(true); const D = new THREE.Matrix4().copy(was).invert().premultiply(g.matrixWorld), dy = Math.atan2(D.elements[8], D.elements[10]);
    for (const m of fig.sims) { const L = m.lock || m; if (!L.p) continue; for (const l of [L.p, L.q]) for (const v of l) v.applyMatrix4(D); if (m.lock) { if (L.yw != null) L.yw += dy; } else if (m.last) m.last.applyMatrix4(D); }
    if (st.feet) for (const f of st.feet) { f.plant.applyMatrix4(D); f.pos.applyMatrix4(D); f.from.applyMatrix4(D); } if (st.prev) st.prev.copy(g.position); st.yawPrev = g.rotation.y;
  };
  function stepCloth(sim, fig, dt, colliders, real) {   // real: how long this frame truly was
    const o = sim.o, Mw = o.at.matrixWorld, cols = sim.cols, rows = sim.rows, ring = sim.ring, wrap = sim.wrap;
    const here = V().setFromMatrixPosition(Mw);
    if (!sim.p || sim.reset || here.distanceToSquared(sim.last || V(1e9, 0, 0)) > 1) {
      sim.p = sim.rest.map(r => r.clone().applyMatrix4(Mw)); sim.q = sim.p.map(v => v.clone()); sim.reset = false;
      sim.dx = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, j = wrap ? r * cols + (c + 1) % cols : (c < cols - 1 ? i + 1 : -1); sim.dx.push(j >= 0 ? sim.rest[i].distanceTo(sim.rest[j]) : 0); }
      sim.dy = sim.rest[0].distanceTo(sim.rest[cols]);
    }
    // how a skirt hangs: from her waist, straight down whatever her back is doing, held close at the top and hardly at all
    // at the hem; it opens like a bell as she drops, and is drawn in as she leaps
    let bell = 0, yc = 1, ys = 0; const acr = fig.J.acro || 0;
    if (ring) { const vy = sim.last && real > 1e-4 ? S.clamp((here.y - sim.last.y) / real, -14, 9) : 0; sim.vy = S.damp(sim.vy || 0, vy, 9, real); bell = (sim.vy < -1.5 ? S.clamp((-sim.vy - 1.5) / 9, 0, 1) * (o.gown ? 0.55 : 0.4) : -S.clamp((sim.vy - 1.5) / 7, 0, 1) * 0.14) * (1 - Math.min(1, acr)); const e = Mw.elements, yw = Math.atan2(e[8], e[10]); yc = Math.cos(yw); ys = Math.sin(yw); }
    const plumb = ring ? (o.gown ? 0.85 : 0.55) * (1 - Math.min(1, acr * 1.5)) : 0;
    sim.last = here;
    const tuck = ring && !o.gown && fig.J.hipR ? Math.min(1, acr) : 0;   // rolled up small, the front of a tunic goes with her thighs, and folds at the hip as she does
    const g = -9.8 * 0.55 * dt * dt * (1 - (fig.J.acro || 0) * 0.7);
    for (let i = 0; i < sim.p.length; i++) {
      const p = sim.p[i], q = sim.q[i];
      if (i < cols) { p.copy(sim.rest[i]).applyMatrix4(Mw); q.copy(p); continue; }   // the pinned row
      _v.subVectors(p, q).multiplyScalar(0.9); q.copy(p); p.add(_v); p.y += g; { const wd = S.wind(S.now || 0) * dt * dt * 0.9 * (Math.floor(i / cols) / rows); p.x += wd; p.z += wd * 0.4; }   /* the wind in the cloth, more at the hem */
      { const ac2 = fig.J.acro || 0, rr = sim.rest[i], sq = ring ? 1 - (o.gown ? 0.72 : 0.5) * ac2 * Math.floor(i / cols) / rows : 1; _t.set(rr.x * sq, rr.y, rr.z * sq).applyMatrix4(Mw);
        if (ring) { const k = Math.floor(i / cols) / (rows - 1), b = 1 + bell * k; if (plumb > 0.01) { const top = sim.rest[i % cols]; _v.copy(sim.p[i % cols]); const ox = rr.x * b - top.x, oz = rr.z * b - top.z, L2 = (rr.x - top.x) ** 2 + (rr.y - top.y) ** 2 + (rr.z - top.z) ** 2, oy = -Math.sqrt(Math.max(L2 * 0.2, L2 - ox * ox - oz * oz)); _v.x += ox * yc + oz * ys; _v.z += oz * yc - ox * ys; _v.y += oy; _t.lerp(_v, plumb); }
          if (tuck > 0.01) { const f = tuck * S.smooth(S.clamp(0.5 + 0.6 * rr.z / o.r0, 0, 1)) * S.smooth(Math.min(1, k * 2)), R = fig.J.hipR, Lh = fig.J.hipL, x = S.clamp(0.5 + rr.x / o.r0, 0, 1); if (f > 0.01) { _v.copy(rr).sub(R.position).applyMatrix4(R.matrixWorld); _u.copy(rr).sub(Lh.position).applyMatrix4(Lh.matrixWorld); _t.lerp(_v.lerp(_u, x), f); } } } }   /* tumbling, a skirt or tunic draws in round her instead of standing out like a bell */
      p.lerp(_t, Math.min(0.95, (o.hold != null ? o.hold : ring ? 0.11 : 0.065) * (ring ? 1.15 - (o.gown ? 0.85 : 0.72) * Math.floor(i / cols) / (rows - 1) : 1) + (fig.J.acro || 0) * (o.back ? 0.6 : ring ? 0.55 : 0.32)));
      if (ring) { const lim = o.len * (0.05 + 0.17 * Math.floor(i / cols) / (rows - 1)); _v.subVectors(p, _t); const dd = _v.length(); if (dd > lim) { p.copy(_t).addScaledVector(_v, lim / dd); q.lerp(p, 0.3); } }   // it swings and trails, it never flies up or wraps round her   /* in a roll or a flip the cloak keeps to her back */   /* in a roll or a flip it holds her shape, trailing a little */           // a memory of how it hangs
    }
    for (let it = 0; it < 3; it++) for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, a = sim.p[i - cols], b = sim.p[i]; _v.subVectors(b, a); const d = _v.length() || 1e-4; b.copy(a).addScaledVector(_v, sim.dy / d);
      const j = sim.slit(r, c) ? -1 : wrap ? r * cols + (c + 1) % cols : (c < cols - 1 ? i + 1 : -1);
      if (j >= 0) { const e = sim.p[j]; _v.subVectors(e, b); const dd = _v.length() || 1e-4, dx = sim.dx[i] * (1 + bell * r / (rows - 1)), diff = (dd - (ring ? S.clamp(dd, dx * 0.92, dx * (o.gown ? 1.45 : 1.2)) : dx)) / dd * 0.5;   /* pleats: a skirt opens out over a raised knee before it pulls */ e.addScaledVector(_v, -diff); b.addScaledVector(_v, diff); }
      for (const C of colliders) {
        if (ring && C.leg) { if (tuck < 0.5) offLeg(b, C, o.gown ? 1 : 1.45); continue; }
        let cl;
        if (C.a) { _u.subVectors(C.b, C.a); const t = S.clamp(_s.subVectors(b, C.a).dot(_u) / (_u.lengthSq() || 1e-4), 0, 1); _c.copy(C.a).addScaledVector(_u, t); cl = _v.subVectors(b, _c); }
        else cl = _v.subVectors(b, C.c);
        const dd = cl.length(); if (dd < C.r) b.addScaledVector(cl, (C.r - dd) / (dd || 1));
      }
    }
    if (ring && tuck < 0.5) for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) for (const C of colliders) if (C.leg) offLeg(sim.p[r * cols + c], C, o.gown ? 1 : 1.45);   // and last of all, whatever the cloth wanted, her legs stay inside it
    for (const f of sim.flaps) for (let n = 0; n < 2; n++) for (let r = Math.max(1, sim.top); r < rows - 1; r++) { const i = r * cols + f.c; sim.p[i].multiplyScalar(0.5).addScaledVector(sim.p[i - cols], 0.25).addScaledVector(sim.p[i + cols], 0.25); }   // the edges of a split hang in one line, without kinks
    if (o.back && fig.J.back) backLayer(fig.J, sim.p, cols, 'cloth');
    else if (o.under && fig.J.back && fig.J.back.cz != null) backLayer(fig.J, sim.p, cols, 'under');
    _mi.copy(fig.group.matrixWorld).invert(); const pos = sim.geo.attributes.position, cc = wrap ? cols + 1 : cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cc; c++) { _c.copy(sim.p[r * cols + (c % cols)]).applyMatrix4(_mi); pos.setXYZ(r * cc + c, _c.x, _c.y, _c.z); }
    for (const f of sim.flaps) for (let r = 0; r < rows; r++) {   // the lap of each panel: on along its own cloth, drawn together where the split begins
      const i = r * cols + f.c, on = sim.p[r * cols + (f.c + f.s + cols) % cols], w = sim.dx[r * cols + (f.s > 0 ? f.c : (f.c + cols - 1) % cols)]; _c.copy(sim.p[i]); _t.subVectors(on, _c).multiplyScalar(0.5);
      _v.subVectors(_c, sim.p[r * cols + (f.c - f.s + cols) % cols]).normalize().multiplyScalar(w * 0.62); _t.lerp(_v, S.clamp((r - sim.top) / 2, 0, 1)); _s.subVectors(_c, here); _s.y = 0; _c.add(_t).addScaledVector(_s.normalize(), f.over ? 0.007 : -0.004); _c.applyMatrix4(_mi); pos.setXYZ(f.at + r, _c.x, _c.y, _c.z); }
    pos.needsUpdate = true; sim.geo.computeVertexNormals();
    const ep = sim.edge.geometry.attributes.position; let k = 0; const put = i => { _c.copy(sim.p[i]).applyMatrix4(_mi); ep.setXYZ(k++, _c.x, _c.y, _c.z); };
    if (wrap) for (let c = 0; c <= cols; c++) { put((rows - 1) * cols + (c % cols));
      if (c < cols) { const lap = i => ep.setXYZ(k++, pos.getX(i), pos.getY(i), pos.getZ(i)); for (let f = 0; f < sim.flaps.length; f += 2) if (sim.flaps[f].c === c) { for (let r = rows - 1; r >= sim.top; r--) lap(sim.flaps[f].at + r); for (let r = sim.top; r < rows; r++) lap(sim.flaps[f + 1].at + r); } } }   // round the hem, and up and down each split
    else if (ring) { for (let r = 0; r < rows; r++) put(r * cols); for (let c = 1; c < cols; c++) put((rows - 1) * cols + c); for (let r = rows - 2; r >= 0; r--) put(r * cols + cols - 1); while (k < ep.count) put(cols - 1); }   // an open coat: down one front edge, round the hem, up the other
    else { for (let c = 0; c < cols; c++) put(c); for (let r = 1; r < rows; r++) put(r * cols + cols - 1); for (let c = cols - 2; c >= 0; c--) put((rows - 1) * cols + c); for (let r = rows - 2; r >= 0; r--) put(r * cols); while (k < ep.count) put(0); }   /* close the loop: no stray points left at her feet */
    ep.needsUpdate = true;
  }

  // ---------------------------------------------------------------- motion
  const ZERO = [0, 0, 0];
  const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'hipR', 'hipL', 'kneeR', 'kneeL', 'ankR', 'ankL', 'toeR', 'toeL', 'clavR', 'clavL', 'shR', 'shL', 'elR', 'elL', 'wrR', 'wrL'];
  // ---- the acrobatics. Each returns the body's turn (rx, ry, rz), the pivot's height on the body (cy) and the height
  // it should be at off the ground now (ty). 'roll': a shoulder roll, low to the ground; 'cart': a cartwheel, side-on,
  // hands to the ground; 'aerial': a front aerial, no hands, legs split; 'flip': the tucked flip of the double jump.
  const _e = new THREE.Euler(), TAU = Math.PI * 2, sm = S.smooth, seg = (k, a, b) => S.clamp((k - a) / (b - a), 0, 1);
  const wrapA = x => Math.atan2(Math.sin(x), Math.cos(x));
  function acroPose(fig, style, k, set) {
    const H = fig.H, hipY = fig.J.hips.position.y;
    if (style === 'cart') {   // side-on, over the hands, legs wide, and round
      const t = sm(seg(k, 0.08, 0.86)), side = sm(seg(k, 0, 0.14)) * (1 - sm(seg(k, 0.84, 1))), wide = Math.sin(t * Math.PI);
      set('shR', -0.15, 0, -2.75); set('shL', -0.15, 0, 2.75); set('elR', -0.1); set('elL', -0.1); set('wrR', 0, 0, -0.4); set('wrL', 0, 0, 0.4);
      set('hipR', -0.15, 0, -0.25 - 0.55 * wide); set('hipL', -0.15, 0, 0.25 + 0.55 * wide); set('kneeR', 0.15 + (1 - wide) * 0.5); set('kneeL', 0.1); set('ankR', 0.4); set('ankL', 0.4);
      set('spine', 0.05); set('neck', 0.05, 0, 0);
      return { rx: 0, ry: side * Math.PI / 2, rz: wrapA(t * TAU), cy: hipY * 1.05, ty: hipY * 1.05 - 0.06 * H + 0.2 * H * wide - 0.08 * H * (1 - side) };
    }
    if (style === 'aerial' || style === 'flip') {   // up, over, no hands; the aerial splits the legs, the flip tucks them
      const t = sm(seg(k, 0.05, 0.9)), up = Math.sin(seg(k, 0, 1) * Math.PI), tuck = style === 'flip' ? 1 : Math.sin(t * Math.PI) * 0.4;
      if (style === 'flip') { set('hipR', -2.0); set('hipL', -1.9); set('kneeR', 2.3); set('kneeL', 2.2); set('shR', -1.1, 0, -0.3); set('shL', -1.1, 0, 0.3); set('elR', -1.7); set('elL', -1.7); set('spine', 0.55); set('neck', 0.45); }
      else { set('hipR', -1.5 - tuck); set('hipL', 0.7); set('kneeR', 0.4 + tuck); set('kneeL', 0.25); set('ankR', 0.3); set('ankL', 0.5); set('shR', 0.5, 0, -1.3); set('shL', 0.5, 0, 1.3); set('elR', -0.3); set('elL', -0.3); set('spine', 0.35); set('neck', 0.3); }
      const cy = hipY * 1.12;
      return { rx: wrapA(t * TAU), ry: 0, rz: 0, cy, ty: style === 'flip' ? cy : cy - 0.05 * H + up * 0.42 * H };
    }
    // the shoulder roll: dip and reach, tuck over the right shoulder, come up in a crouch
    const dive = sm(seg(k, 0, 0.22)), t = sm(seg(k, 0.12, 0.82)), rise = sm(seg(k, 0.74, 1)), cy = hipY * 1.02, ball = 0.36 * H;
    if (k < 0.22) { set('hipR', -0.6 - 0.9 * dive); set('hipL', -0.9 - 0.7 * dive); set('kneeR', 0.6 + 1.2 * dive); set('kneeL', 1.0 + 0.9 * dive); set('shR', -1.5, 0, -0.2); set('shL', -1.6, 0, 0.3); set('elR', -0.3); set('elL', -0.4); set('spine', 0.6 * dive); set('neck', 0.5 * dive); }
    else { set('hipR', -2.0 + rise * 1.0); set('hipL', -1.9 + rise * 0.8); set('kneeR', 2.3 - rise * 0.8); set('kneeL', 2.2 - rise * 0.6); set('shR', -0.9, 0, -0.5); set('shL', -1.3, 0, 0.6); set('elR', -1.6); set('elL', -1.4); set('spine', 0.75 - rise * 0.4); set('neck', 0.6 - rise * 0.3); }
    const ty = k < 0.22 ? cy + (ball - cy) * dive : k < 0.74 ? ball : ball + (cy * 0.82 - ball) * rise;
    return { rx: wrapA(t * TAU), ry: Math.sin(t * Math.PI) * 0.35, rz: Math.sin(t * Math.PI) * 0.45, cy, ty };
  }
  // ---- Wren's own moves, each its own shape (k runs 0..1 through the move). Each returns lean and bob (in heights),
  // and, for the ones that turn or leave the ground, a whole-body turn round her hips (as the acrobatics do)
  const ease3 = x => 1 - Math.pow(1 - x, 3);
  const MOVE = {
    // a written stroke: the brush hand up and across her body, then one fast stroke down and out, the other palm open
    // in front guiding it, side-on; she holds the finished stroke a beat
    paint(fig, k, set) { const w = sm(seg(k, 0, 0.32)), s = ease3(seg(k, 0.34, 0.52)), back = sm(seg(k, 0.75, 1));
      set('shR', -1.0 - 1.5 * w + 1.6 * s + 0.4 * back, 0.75 * w - 1.6 * s + 0.4 * back, -0.15 - 0.55 * s); set('elR', -1.2 * w - 0.25 + 0.3 * s); set('wrR', -0.5 * w + 0.6 * s, 0, 0.3 - 0.8 * s);
      set('shL', -1.35 * (1 - back * 0.6), -0.45, 0.25); set('elL', -0.35 - 0.6 * back); set('wrL', -0.9, 0, 0);
      set('hips', 0, 0.3 * w - 0.35 * s, 0); set('spine', 0.08 + 0.1 * s, 0.55 * w - 0.85 * s, 0); set('chest', 0, 0.2 * w - 0.3 * s, 0); set('neck', 0.05, -0.3 * w + 0.45 * s, 0);
      set('hipR', -0.55 - 0.2 * s); set('kneeR', 0.7 + 0.2 * s); set('ankR', -0.2); set('hipL', 0.5); set('kneeL', 0.25); set('ankL', 0.1);
      return { lean: 0.06 + 0.1 * s, bob: -0.04 - 0.03 * s, snap: k > 0.33 && k < 0.5 }; },
    // out of the roll, up through the guard: low, both blades trailing, then everything thrown upward, a knee driven up
    rise(fig, k, set) { const c = sm(seg(k, 0, 0.26)) * (1 - seg(k, 0.26, 0.36)), u = ease3(seg(k, 0.28, 0.48)), land = sm(seg(k, 0.62, 1)), hop = Math.sin(seg(k, 0.3, 0.66) * Math.PI);
      const arm = -0.2 + 0.9 * c * (1 - u) - 3.1 * u * (1 - land * 0.55);
      set('shR', arm, 0.2, -0.35 + 0.15 * u); set('shL', arm + 0.15, -0.2, 0.35 - 0.15 * u); set('elR', -0.5 * (1 - u) - 0.15); set('elL', -0.5 * (1 - u) - 0.15); set('wrR', 0.6 * u, 0, 0); set('wrL', 0.6 * u, 0, 0);
      set('spine', 0.45 * c - 0.3 * u * (1 - land), 0, 0); set('chest', 0.15 * c - 0.15 * u, 0, 0); set('neck', -0.2 * c - 0.25 * u * (1 - land), 0, 0);
      set('hipR', -0.9 * c - 1.1 * u * (1 - land) - 0.3 * land); set('kneeR', 1.5 * c + 1.4 * u * (1 - land) + 0.4 * land); set('hipL', -0.6 * c + 0.25 * u); set('kneeL', 1.3 * c + 0.1 * u + 0.2 * land); set('ankL', 0.3 * u);
      return { lean: 0.2 * c - 0.14 * u * (1 - land), bob: -0.13 * c + 0.1 * hop - 0.04 * land, snap: k > 0.27 && k < 0.42 }; },
    // the third cut, both hands: she sinks, both blades drawn down past her hips; off the ground with them high over her
    // head and her back bent like the bow; then all of it comes down together, the blades crossing in front of her, and
    // she lands under them in a long low lunge, looking at what she hit; held there; up
    over(fig, k, set) { const H = fig.H, hipY = fig.J.hips.position.y, c = Math.sin(seg(k, 0, 0.2) * Math.PI), up = sm(seg(k, 0.06, 0.27)), chop = ease3(seg(k, 0.34, 0.46)), rec = sm(seg(k, 0.7, 1)), hi = up * (1 - chop), low = chop * (1 - rec), hop = Math.sin(seg(k, 0.12, 0.44) * Math.PI);
      const arm = 0.55 * c * (1 - up) - 3.05 * hi - 0.95 * low - 0.35 * chop * rec;
      set('shR', arm, 0.12 * hi - 0.34 * low, -0.16 - 0.12 * c + 0.1 * hi); set('shL', arm - 0.06 * low, -0.12 * hi + 0.34 * low, 0.16 + 0.12 * c - 0.1 * hi);
      set('elR', -0.5 * c - 0.75 * hi - 0.06 * low - 0.4 * rec); set('elL', -0.5 * c - 0.75 * hi - 0.06 * low - 0.4 * rec); set('wrR', -0.35 * hi + 0.4 * low, 0, 0.1 * low); set('wrL', -0.35 * hi + 0.4 * low, 0, -0.1 * low);
      set('hips', 0, 0, 0); set('spine', 0.3 * c - 0.34 * hi + 0.52 * low, 0, 0); set('chest', 0.1 * c - 0.2 * hi + 0.22 * low, 0, 0); set('neck', -0.2 * c + 0.12 * hi - 0.42 * low, 0, 0); set('head', -0.2 * low, 0, 0);
      set('hipR', -0.75 * c - 1.0 * hi - 1.45 * low - 0.35 * chop * rec); set('kneeR', 1.25 * c + 1.5 * hi + 1.4 * low + 0.4 * rec); set('ankR', -0.35 * c + 0.3 * hi - 0.2 * low); set('hipL', -0.6 * c + 0.35 * hi + 0.62 * low); set('kneeL', 1.2 * c + 1.0 * hi + 0.42 * low + 0.2 * rec); set('ankL', -0.3 * c + 0.7 * hi + 0.35 * low);
      return { lean: 0, bob: 0, snap: k > 0.3 && k < 0.6, acro: { rx: 0.1 * c - 0.14 * hi + 0.3 * low, ry: 0, rz: 0, cy: hipY, ty: hipY + (0.19 * hop - 0.1 * c * (1 - up) - 0.17 * low - 0.03 * chop * rec) * H } }; },
    // out of the cartwheel, a wheel kick: one turn on the standing foot, the other leg out straight, the blades wide
    wheel(fig, k, set) { const H = fig.H, hipY = fig.J.hips.position.y, t = sm(seg(k, 0.06, 0.66)), out = Math.sin(seg(k, 0.04, 0.8) * Math.PI), land = sm(seg(k, 0.7, 1));
      set('hipR', -0.25 * out, 0, -1.45 * out); set('kneeR', 0.15 + 0.6 * (1 - out)); set('ankR', 0.4 * out); set('hipL', -0.25); set('kneeL', 0.35 + 0.25 * land); set('ankL', 0.2);
      set('shR', -0.4, 0, -1.35 * out - 0.3); set('shL', -0.6, 0, 1.45 * out + 0.3); set('elR', -0.25); set('elL', -0.35); set('wrR', 0, 0, -0.3); set('wrL', 0, 0, 0.3);
      set('spine', 0.05, 0, 0.12 * out); set('neck', -0.05, 0, -0.1 * out);
      return { lean: 0.04, bob: -0.02, snap: k > 0.15 && k < 0.5, acro: { rx: 0, ry: -t * TAU, rz: 0.3 * out, cy: hipY, ty: hipY + (0.02 * out - 0.03 * land) * H } }; },
    // out of the aerial, the falling star: up, knees tucked, both blades high in a reverse grip; then down onto one
    // knee, both blades driven into the ground in front of her; held; up
    star(fig, k, set) { const H = fig.H, hipY = fig.J.hips.position.y, up = sm(seg(k, 0, 0.3)), drop = ease3(seg(k, 0.32, 0.46)), rise = sm(seg(k, 0.74, 1)), air = up * (1 - drop);
      const hold = drop * (1 - rise);
      set('shR', -3.0 * air - 0.75 * hold - 0.3 * rise, 0, -0.25); set('shL', -3.0 * air - 0.75 * hold - 0.3 * rise, 0, 0.25); set('elR', -0.4 * air - 0.05 * hold - 0.3 * rise); set('elL', -0.4 * air - 0.05 * hold - 0.3 * rise); set('wrR', 0.9 * hold, 0, 0); set('wrL', 0.9 * hold, 0, 0);
      set('hipR', -1.5 * air - 1.35 * hold - 0.3 * rise); set('kneeR', 2.0 * air + 1.55 * hold + 0.3 * rise); set('hipL', -1.3 * air + 0.05 * hold); set('kneeL', 1.9 * air + 2.25 * hold + 0.2 * rise); set('ankL', 0.9 * hold);
      set('spine', -0.15 * air + 0.55 * hold + 0.1 * rise, 0, 0); set('chest', 0.15 * hold, 0, 0); set('neck', 0.1 * air - 0.2 * hold, 0, 0);
      const lift = 0.5 * Math.sin(seg(k, 0, 0.42) * Math.PI) * (k < 0.42 ? 1 : 0);
      return { lean: 0, bob: 0, snap: k > 0.36 && k < 0.5, acro: { rx: 0.25 * air + 0.15 * hold, ry: 0, rz: 0, cy: hipY, ty: hipY + (lift - 0.24 * hold - 0.05 * rise) * H } }; },
    // cut, cut, a beat, then this: two turns on the spot, both blades out level, a ring of steel round her
    whirl(fig, k, set) { const H = fig.H, hipY = fig.J.hips.position.y, w = sm(seg(k, 0, 0.14)), t = ease3(seg(k, 0.12, 0.72)), land = sm(seg(k, 0.72, 1)), out = (1 - w * 0.5) * (1 - land * 0.6);
      set('shR', -0.25 - 0.6 * w * (1 - t), 0.4 * w * (1 - t), -1.45 * out); set('shL', -0.25 - 0.4 * w * (1 - t), -0.4 * w * (1 - t), 1.45 * out); set('elR', -0.15 - 1.2 * w * (1 - t)); set('elL', -0.15 - 1.2 * w * (1 - t)); set('wrR', 0, 0, -0.25); set('wrL', 0, 0, 0.25);
      set('spine', 0.1, 0.5 * w * (1 - t), 0); set('neck', 0, -0.3 * w * (1 - t), 0);
      set('hipR', -0.45); set('kneeR', 0.7); set('hipL', 0.15); set('kneeL', 0.55); set('ankL', 0.15);
      return { lean: 0.08, bob: -0.07, snap: k > 0.14 && k < 0.6, acro: { rx: 0.06, ry: -t * TAU * 2 + 0.5 * w * (1 - t), rz: 0, cy: hipY, ty: hipY - 0.07 * H } }; },
    // the charge (held): coiled low and side-on, the blade drawn right back, the other out in front as a guard; the
    // longer she holds the lower and tighter, a tremble at the top
    charge(fig, k, set, a, st) { const c = sm(seg(k, 0, 0.35)), deep = sm(seg(k, 0.35, 1)), tr = k >= 1 ? Math.sin(st.t * 31) * 0.015 : 0;
      set('shR', 0.55 * c + 0.15 * deep + tr, -0.3, -0.55 - 0.1 * deep); set('elR', -1.1 - 0.3 * deep); set('wrR', 0, 0, 0.5);
      set('shL', -1.15 - 0.15 * deep, -0.55, 0.15); set('elL', -1.35); set('wrL', 0.2, 0, 0);
      set('hips', 0, 0.35 * c, 0); set('spine', 0.18 + 0.1 * deep, 0.6 * c + 0.15 * deep, 0); set('chest', 0, 0.2 * c, 0); set('neck', -0.1, -0.7 * c - 0.15 * deep, 0);
      set('hipR', -0.85 - 0.2 * deep); set('kneeR', 1.3 + 0.35 * deep); set('ankR', -0.35); set('hipL', 0.65 + 0.15 * deep); set('kneeL', 0.45 + 0.2 * deep); set('ankL', 0.25);
      return { lean: 0.2 + 0.08 * deep, bob: -0.09 - 0.05 * deep + tr * 0.3 }; },
    // let go: one long stride through them, the blade swept across, then a slide to a stop, low, blade out to the side
    lunge(fig, k, set) { const go = ease3(seg(k, 0, 0.12)), sw = ease3(seg(k, 0.1, 0.32)), stop = sm(seg(k, 0.4, 0.75)), up = sm(seg(k, 0.8, 1));
      set('shR', -0.4 - 1.3 * go + 0.1 * stop, 0.9 * go - 2.4 * sw, -0.4 - 0.6 * sw * (1 - up)); set('elR', -0.9 * (1 - sw) - 0.1); set('wrR', 0, 0, -0.5 * sw);
      set('shL', 0.9 * go * (1 - stop) - 0.4 * stop, 0, 0.35 + 0.4 * stop); set('elL', -0.6);
      set('spine', 0.35 * go * (1 - stop) + 0.15 * stop, -0.3 * go + 0.7 * sw * (1 - up), 0); set('neck', -0.25 * go, 0.5 * sw * (1 - up), 0);
      set('hipR', -1.2 * go * (1 - stop) - 0.7 * stop * (1 - up)); set('kneeR', 0.5 * go + 0.8 * stop * (1 - up)); set('hipL', 0.95 * go * (1 - stop) + 0.75 * stop * (1 - up)); set('kneeL', 0.3 + 0.2 * stop); set('ankL', 0.3 * stop);
      return { lean: 0.45 * go * (1 - stop) + 0.18 * stop * (1 - up), bob: -0.05 * go - 0.07 * stop * (1 - up), snap: k > 0.1 && k < 0.34 }; },
    // painted out of a cut: a backhand sweep, chest high, wide, and the other palm pushed out after it to send it
    stroke(fig, k, set) { const w = sm(seg(k, 0, 0.22)), s = ease3(seg(k, 0.22, 0.4)), push = ease3(seg(k, 0.3, 0.46)), back = sm(seg(k, 0.7, 1));
      set('shR', -1.35 + 0.3 * back, 1.1 * w - 2.6 * s + 1.2 * back, 0.1 * w - 0.6 * s); set('elR', -0.9 * w * (1 - s) - 0.15); set('wrR', 0, 0, 0.4 * w - 0.7 * s);
      set('shL', -0.5 - 1.05 * push * (1 - back * 0.7), -0.2 * push, 0.2); set('elL', -1.3 * (1 - push) - 0.1); set('wrL', -1.2 * push, 0, 0);
      set('hips', 0, 0.35 * w - 0.4 * s, 0); set('spine', 0.1, 0.7 * w - 1.0 * s, 0); set('chest', 0, 0.25 * w - 0.3 * s, 0); set('neck', -0.05, -0.4 * w + 0.6 * s, 0);
      set('hipR', -0.7); set('kneeR', 0.95); set('ankR', -0.3); set('hipL', 0.55); set('kneeL', 0.2); set('ankL', 0.1);
      return { lean: 0.1 + 0.06 * push, bob: -0.06, snap: k > 0.22 && k < 0.42 }; } };
  function animate(fig, dt, a) {
    const J = fig.J, st = fig.st, H = fig.H; st.t += dt;
    { const cam = S.gfx.camera, far = cam ? cam.position.distanceTo(fig.group.position) : 0, lod = far > (S.gfx.T ? S.gfx.T.ink : 18) ? 1 : 0; fig.far = far;   // further than this, no outlines: half the draws, and nobody can see them
      if (lod !== fig.lod) { fig.lod = lod; fig.group.traverse(o => { if (o.userData.isInk) o.visible = lod === 0; }); } }
    const T = {}, set = (n, x, y, z) => { T[n] = [x || 0, y || 0, z || 0]; };
    // how the figure is really moving in the world: for the lean into speed, the bank into turns
    const gp = fig.group.position, yaw = fig.group.rotation.y;
    if (st.prev) { _v.subVectors(gp, st.prev).divideScalar(Math.max(dt, 1e-3)); const sp0 = st.vel.length(); st.vel.copy(_v); st.acc = (st.acc || 0) * 0.85 + S.clamp((_v.length() - sp0) / Math.max(dt, 1e-3), -40, 40) * 0.15; }
    st.prev = (st.prev || V()).copy(gp);
    const yr = st.yawPrev == null ? 0 : S.angDiff(st.yawPrev, yaw) / Math.max(dt, 1e-3); st.yawPrev = yaw;
    const sp = a.speed || 0, run = S.clamp((sp - S.T.walk) / (S.T.run - S.T.walk), 0, 1), moving = sp > 0.12, sw = Math.min(1, sp / S.T.walk);
    if (moving) st.ph += dt * sp / (H * (fig.ankH ? 0.4 + 0.27 * run : 0.68 + run * 0.32)) * Math.PI;   // half a cycle a step; with planted feet, steps as long as the speed asks
    const ph = st.ph, s = Math.sin(ph), c = Math.cos(ph);
    let bob = 0, lean = 0, lift = 0, acro = null, shiftX = 0;
    if (moving) {
      // legs: the thigh swings, the knee folds as the leg comes through, the foot stays flat and pushes off
      const G = fig.L.gait || {}, A = (0.38 + run * (fig.isPlayer ? 0.66 : 0.52)) * (G.stride || 1);   /* a longer, lighter stride for her; each of the others their own walk */
      const leg = (n, s1, c1) => { const th = -A * s1 * sw; const kn = 0.12 + Math.max(0, c1) * (0.55 + run * 0.95) * sw + run * 0.12; set('hip' + n, th - run * 0.1); set('knee' + n, kn); set('ank' + n, -(th + kn) * 0.55 + Math.max(0, s1) * 0.35 * sw); set('toe' + n, -Math.max(0, -s1) * (0.45 + run * 0.4) * sw); };
      leg('R', s, c); leg('L', -s, -c);
      // the hips rise over the standing leg and drop between steps, and twist with the leading leg; the chest
      // counters them, and the head stays level
      // (with planted feet, the right foot lands as the stride begins: hips and arms keep time with that, a little ahead,
      // since each joint follows its mark a little late)
      const pu = fig.ankH ? ph + Math.PI / 2 + 0.6 : ph, s2 = Math.sin(pu), c2 = Math.cos(pu);
      const hipY = 0.13 * s2 * sw * (G.sway || 1), hipZ = 0.045 * c2 * sw * (1 - run * 0.5) * (G.sway || 1);
      // walking, the hips ride up over the standing leg; running, they are lowest over it and highest in the air between steps
      // (each a little early, since the body follows its mark a little late)
      bob = H * sw * (G.bob || 1) * ((1 - run) * (-0.009 * Math.cos(2 * ph + 0.9) - 0.006) + run * (-0.038 * Math.cos(2 * (ph - 1.0) + 1.0) - 0.004));
      set('hips', 0, hipY, hipZ); set('spine', 0.03 + run * 0.06, -hipY * (1.5 + run * 0.5), -hipZ * 0.8); set('chest', run * 0.02, -hipY * (0.3 + run * 0.5), 0);
      set('neck', -(0.03 + run * 0.09), hipY * (0.6 + run * 0.6), hipZ * 0.4); set('head', 0, hipY * 0.2, 0);
      // arms swing against the legs, a beat behind them, elbows bending more as she runs
      const as = Math.sin(pu - (fig.ankH ? 0.1 : 0.35));
      const gs = (fig.isPlayer ? 1 : 0.6) * (G.swing || 1);   // the villagers walk softer than a hunter: a smaller swing, more sway
      const wide = fig.isPlayer ? 0.12 + run * 0.06 : 0.08 + run * 0.1, inn = fig.isPlayer ? run * 0.3 : 0;   // her elbows in by her sides as she runs, the fists coming across a little in front
      set('shR', (as * (0.42 + run * 0.5) + run * 0.12) * sw * gs, inn * Math.max(0, -as), -wide); set('shL', (-as * (0.42 + run * 0.5) + run * 0.12) * sw * gs, -inn * Math.max(0, as), wide);
      if (!fig.isPlayer && fig.L.fem) { set('hips', 0, hipY, hipZ * 1.8); set('spine', 0.03, -hipY * 1.5, -hipZ * 1.4); }
      set('elR', -0.26 - run * 1.2 - Math.max(0, -as) * (0.25 + run * 0.35)); set('elL', -0.26 - run * 1.2 - Math.max(0, as) * (0.25 + run * 0.35));
      set('wrR', 0, 0, -0.1); set('wrL', 0, 0, 0.1);
      lean = 0.02 + run * 0.065 + (G.lean || 0); if (G.roll) set('chest', run * 0.05, -hipY * 0.3 - s2 * G.roll, 0);   /* a heavy walker's shoulders roll with each step */
      if (fig.isPlayer && Math.sign(s) !== Math.sign(st.lastS || 0)) S.audio.sfx('step'); st.lastS = s;
    } else {
      // at rest: breathing, the weight settling onto one hip, a glance now and then
      const b = Math.sin(st.t * 1.7), sway = Math.sin(st.t * 0.45), w = 0.5 + 0.5 * sway;
      set('hips', 0, 0.05 * sway, 0.05 * (w - 0.5)); set('spine', 0.01 + b * 0.01, -0.04 * sway, -0.04 * (w - 0.5)); set('chest', b * 0.015, 0, 0);
      set('hipR', -0.02, 0, -0.05 - (w - 0.5) * 0.06); set('hipL', 0.03, 0, 0.05 - (w - 0.5) * 0.06); set('kneeR', 0.05 + (1 - w) * 0.12); set('kneeL', 0.05 + w * 0.12);
      set('ankR', -0.03 - (1 - w) * 0.06); set('ankL', -0.03 - w * 0.06);
      set('shR', 0.04 + b * 0.015, 0, -0.1); set('shL', 0.03 - b * 0.015, 0, 0.1); set('elR', -0.18); set('elL', -0.15); set('wrR', 0, 0, -0.15); set('wrL', 0, 0, 0.15);
      st.lookT -= dt; if (st.lookT < 0) { st.lookT = 1.6 + Math.random() * 3; if (Math.random() < 0.4) st.blinkT = Math.min(st.blinkT, 0.12);   /* a blink as the gaze moves */ st.look = [(Math.random() - 0.5) * 0.9 * (a.glance == null ? 1 : a.glance), (Math.random() - 0.5) * 0.25];
        const pl = S.actors.player; if (!fig.isPlayer && pl && Math.random() < 0.35 && gp.distanceTo(pl.pos) < 9) { const d = S.angDiff(yaw, Math.atan2(pl.pos.x - gp.x, pl.pos.z - gp.z)); st.look = [S.clamp(d, -0.9, 0.9) * 1.1, 0.05]; st.lookT = 1.2 + Math.random(); } }   // now and then, a glance at her
      set('neck', st.look[1] * 0.5, st.look[0] * 0.5, 0); set('head', st.look[1] * 0.5, st.look[0] * 0.5, -st.look[0] * 0.08);
      bob = b * 0.003 * H;
      // each of them stands their own way
      const ip = fig.L.idle;
      if (ip === 'hip') { set('shL', 0.35, -0.9, 0.55); set('elL', -1.7); set('wrL', 0, 0, 0.3); set('hips', 0, 0.05 * sway, 0.08); set('spine', 0, 0, -0.05); }   // a hand on her hip
      else if (ip === 'clasp') { set('shR', -0.32 + b * 0.01, 0.35, 0.2); set('shL', -0.32 - b * 0.01, -0.35, -0.2); set('elR', -1.05); set('elL', -1.05); set('wrR', 0, 0, 0.3); set('wrL', 0, 0, -0.3); set('neck', 0.08 + st.look[1] * 0.5, st.look[0] * 0.5, 0.05); }   // hands folded in front
      else if (ip === 'cross') { set('shR', -0.3, 0.95, 0.12); set('shL', -0.32, -0.95, -0.12); set('elR', -1.8); set('elL', -1.72); set('spine', -0.04 + b * 0.01, 0, 0); }   // arms folded
      else if (ip === 'regal') { set('shR', 0.12, 0, -0.28); set('elR', -0.35); set('shL', 0.25, -0.9, 0.35); set('elL', -1.45); set('wrL', 0, 0, 0.2); set('spine', -0.06, 0, 0); set('chest', -0.05 + b * 0.012, 0, 0); set('neck', -0.05 + st.look[1] * 0.4, st.look[0] * 0.4, 0); }   // chest up, a hand at his belt
      else if (ip === 'harp') { const pl = Math.sin(st.t * 5.5), pl2 = Math.sin(st.t * 4.3 + 1); set('shR', -0.75, 0.5, 0.05); set('shL', -0.85, -0.3, -0.05); set('elR', -1.25 + pl * 0.12); set('elL', -1.1 + pl2 * 0.12); set('wrR', 0.2, 0, 0.2 + pl * 0.2); set('neck', 0.2 + st.look[1] * 0.2, 0.2, 0.1); }   // plucking
      else if (ip === 'sweep') { const s = Math.sin(st.t * 2.6); set('shR', -0.55, 0.3, 0.25 + s * 0.25); set('shL', -0.7, -0.3, -0.05 + s * 0.25); set('elR', -0.6); set('elL', -0.9); set('spine', 0.22, s * 0.25, 0); set('hips', 0, s * 0.12, 0); set('neck', 0.2, -s * 0.15, 0); }   // sweeping the snow off the step
      else if (ip === 'snowball') { const k = (st.t % 3.2) / 3.2, wind = S.smooth(S.clamp((k - 0.55) / 0.25, 0, 1)), fling = S.smooth(S.clamp((k - 0.8) / 0.08, 0, 1));
        set('shR', -0.4 - wind * 1.6 + fling * 2.6, 0, -0.3); set('elR', -1.4 + fling * 1.1); set('shL', -0.3 + fling * 0.4, 0, 0.3); set('spine', -0.05 + fling * 0.2, -wind * 0.4 + fling * 0.6, 0); if (k < 0.5) { set('hipR', -0.9); set('kneeR', 1.6); set('hipL', -0.7); set('kneeL', 1.5); set('spine', 0.6); set('shR', -1.0, 0, -0.2); set('shL', -1.0, 0, 0.2); set('elR', -0.6); set('elL', -0.6); bob = -H * 0.18; } }   // scoop, pack, wind up, throw
      else if (ip === 'wren') {   // contrapposto: her weight on one leg, the hips over it and tipped, the shoulders tipped the other way, a hand on her hip; every few seconds, something of her own
        if (st.wt == null) { st.wt = 1; st.wtS = 0; st.fidT = 4 + Math.random() * 4; st.fid = null; }
        st.wtS = S.damp(st.wtS, st.wt, 2.2, dt); const ws = st.wtS, hand = ws > 0 ? 'L' : 'R', sg = ws > 0 ? 1 : -1, hk = S.smooth(Math.abs(ws));
        shiftX = ws * H * 0.024;
        set('hips', 0, -ws * 0.08 + 0.04 * sway, -ws * 0.09); set('spine', 0.02 + b * 0.012, ws * 0.06, ws * 0.06); set('chest', b * 0.02, 0.03 * sway, ws * 0.04);
        set('sh' + hand, 0.7 * hk, -sg * 0.5 * hk, sg * 0.45 * hk); set('el' + hand, -1.45 * hk - 0.15); set('wr' + hand, 0, 0, sg * 0.35 * hk);   // the hand on her hip, on the side she stands on
        const fr = hand === 'L' ? 'R' : 'L'; set('sh' + fr, 0.05 + b * 0.015, 0, -sg * 0.12); set('el' + fr, -0.22); set('wr' + fr, 0, 0, -sg * 0.15);
        set('neck', st.look[1] * 0.5, st.look[0] * 0.5, -ws * 0.05); set('head', st.look[1] * 0.5, st.look[0] * 0.5, -st.look[0] * 0.08 - ws * 0.06);   // her head tips back toward the standing hip
        const inScene = fig.isPlayer && S.story && S.story.busy; if (inScene) st.fid = null;   // no fidgets while a scene is on her
        st.fidT -= dt; if (st.fidT < 0 && !st.fid && !inScene) { const kinds = ['shift', 'braid', 'look', 'stretch', 'shift']; st.fid = { k: kinds[Math.floor(Math.random() * kinds.length)], t: 0 }; st.fidT = 6 + Math.random() * 6; }
        if (st.fid) { const f = st.fid, d = f.k === 'stretch' ? 2.6 : f.k === 'shift' ? 0.6 : 2.2; f.t += dt; const e = S.smooth(S.clamp(f.t / 0.45, 0, 1)) * S.smooth(S.clamp((d - f.t) / 0.5, 0, 1));
          if (f.k === 'shift') { if (f.t > 0.1 && !f.done) { st.wt = -st.wt; f.done = true; } }   // she shifts her weight to the other leg
          else if (f.k === 'braid') { set('sh' + fr, -1.9 * e, 0, -sg * 0.55 * e); set('el' + fr, -0.22 - 2.0 * e); set('wr' + fr, 0.2 * e, 0, 0); set('neck', 0.05 * e, sg * 0.2 * e, -sg * 0.12 * e); }   // a strand tucked back behind her ear
          else if (f.k === 'look') { const q = Math.sin(f.t * 1.4) > 0 ? 1 : -1; set('neck', 0.02, q * 0.65 * e, 0); set('head', 0, q * 0.25 * e, 0); set('spine', 0.02, ws * 0.06 + q * 0.18 * e, ws * 0.06); }   // a look round, over one shoulder and the other
          else { set('shR', -2.7 * e, 0, -0.45 * e); set('shL', -2.7 * e, 0, 0.45 * e); set('elR', -0.22 - 0.5 * e); set('elL', -0.2 - 0.5 * e); set('spine', -0.15 * e, 0, 0); set('chest', -0.12 * e, 0, 0); set('neck', -0.25 * e, 0, 0); bob += 0.012 * H * e; }   // a stretch, arms up and back, up on her toes
          if (f.t > d) st.fid = null; }
      }
      else if (ip === 'bounce') { const j = Math.abs(Math.sin(st.t * 3.2)); set('shR', 0.2, 0, -0.35 - j * 0.1); set('shL', 0.2, 0, 0.35 + j * 0.1); set('elR', -0.5); set('elL', -0.5); bob = j * 0.012 * H; }   // a child who cannot stand still
    }
    if (fig.L.carry && (a.mode === 'idle' || !a.mode)) { set('shR', -0.75, 0.35, 0.1); set('shL', -0.75, -0.35, -0.1); set('elR', -1.35); set('elL', -1.35); set('wrR', 0, 0, 0.4); set('wrL', 0, 0, -0.4); }   // arms full of firewood, walking or not
    // ---- her body's own moments: a ready crouch with the daggers out, a push-off, braking steps, a landing, a recovery
    if (fig.isPlayer) {
      const dv = sp - (st.spPrev || 0); st.spPrev = sp;
      if (dv / Math.max(dt, 1e-3) < -14 && (st.spPeak || 0) > 4 && sp < 2.4) {   /* stopping, not a turn (a hard turn dips her speed too; that was rocking her back and forth like a drunk) */ if (!(st.brake > 0)) { const f = fig.group.position, yw = fig.group.rotation.y; S.fx.burst(new THREE.Vector3(f.x + Math.sin(yw) * 0.3, f.y + 0.06, f.z + Math.cos(yw) * 0.3), ['#ffffff', '#e8ecff'], 10, 2.2, 0.14, { up: 1.2, life: 0.5, grav: 4, dir: new THREE.Vector3(Math.sin(yw), 0, Math.cos(yw)) }); S.audio.sfx('roll'); } st.brake = 0.32; }   /* the skid throws up a puff */ if (sp > 4) st.spPeak = sp; else if (!moving) st.spPeak = 0;
      if (moving && (st.wasStill || 0) > 0.25 && sp < 2) st.push = 0.22; st.wasStill = moving ? 0 : (st.wasStill || 0) + dt;
      if (st.brake > 0) { st.brake -= dt; const k = Math.sin(S.clamp(st.brake / 0.32, 0, 1) * Math.PI);   /* eased in and out: she settles, she does not rock */ set('hipR', -0.35 * k); set('kneeR', 0.2 * k); set('hipL', 0.2 * k); set('kneeL', 0.4 * k); set('spine', -0.08 * k); set('shR', -0.3 * k, 0, -0.3 * k); set('shL', -0.2 * k, 0, 0.35 * k); lean -= 0.07 * k; bob -= 0.025 * H * k; }   // she digs in and stops
      if (st.push > 0) { st.push -= dt; lean += 0.05 * Math.sin((st.push / 0.22) * Math.PI); }   // and pushes off
      { const tk = !moving && (a.mode === 'idle' || !a.mode) && Math.abs(yr) > 1.2 ? 1 : 0; st.turnK = S.damp(st.turnK || 0, tk, tk ? 14 : 6, dt); if (tk) st.turnS = Math.sign(yr);   // turning on the spot: the head and eyes lead, the chest follows, the hips last, a little dip as her weight goes over
        const q = st.turnK, sd = st.turnS || 1; if (q > 0.02) { set('neck', 0, sd * 0.45 * q, 0); set('spine', 0.04 * q, sd * 0.22 * q, 0); set('chest', 0, sd * 0.12 * q, 0); set('hips', 0, -sd * 0.08 * q, 0); set('kneeR', 0.2 * q); set('kneeL', 0.2 * q); bob -= 0.015 * H * q; st.look = [sd * 0.6 * q, 0]; } }
      if (a.pivot > 0) { const k = a.pivot; set('hipL', -0.4 * k); set('kneeL', 0.6 * k); set('hipR', 0.3 * k); set('kneeR', 0.35 * k); set('spine', 0, 0.45 * k * (a.pivotDir || 1), 0); set('shR', -0.3 * k, 0, -0.6 * k); set('shL', 0.2 * k, 0, 0.5 * k); lean -= 0.1 * k; bob -= 0.035 * H * k; }   // a sharp reversal: a planted foot, the body turning over it
      if (a.land > 0.01 && (a.mode === 'idle' || !a.mode)) { const k = a.land, run2 = moving ? S.clamp(sp / 5, 0, 1) : 0, q = k * (1 - 0.6 * run2), hard = S.clamp((k - 0.72) / 0.28, 0, 1) * (1 - run2);   // she gives at the knees; from a real height she goes right down and puts a hand to the ground; at a run, only a dip, and on
        if (!moving) { set('hipR', -1.0 * q); set('kneeR', 1.5 * q); set('hipL', -0.75 * q); set('kneeL', 1.45 * q); set('ankR', -0.5 * q); set('ankL', -0.6 * q); set('shR', -0.5 * q - 0.35 * hard, 0, -0.75 * q + 0.6 * hard); set('shL', -0.35 * q + 0.6 * hard, 0, 0.85 * q); set('elR', -0.3 - 0.2 * q); set('elL', -0.3 - 0.2 * q); set('neck', -0.12 * q - 0.3 * hard, 0, 0); }
        set('spine', 0.28 * q + 0.35 * hard, 0, 0); bob -= (0.13 * q + 0.1 * hard) * H; }
      st.stanceT = a.armed && !moving && (a.mode === 'idle' || !a.mode) ? 1 : 0;
      if (a.armed && !moving && (a.mode === 'idle' || !a.mode)) { const b2 = Math.sin(st.t * 3) * 0.02; set('hipR', -0.35); set('kneeR', 0.6); set('hipL', 0.15); set('kneeL', 0.55); set('ankR', -0.25); set('ankL', -0.4);
        set('spine', 0.18 + b2, 0.25, 0); set('shR', -0.9, 0.2, -0.35); set('elR', -1.5); set('wrR', 0.5, 0, 0); set('shL', -1.0, -0.1, 0.6); set('elL', -1.2); set('wrL', 0.3, 0, 0); set('neck', -0.12, -0.2, 0); bob = -0.06 * H + b2 * H; }   // ready, daggers out: the left blade held forward in guard, clear of her body
      if (a.recover > 0) { const k = a.recover; set('hipR', -0.9 * k); set('kneeR', 1.4 * k); set('hipL', -0.3 * k); set('kneeL', 1.2 * k); set('spine', 0.35 * k); set('shR', -0.6 * k, 0, -0.6 * k); set('shL', -0.3 * k, 0, 0.7 * k); bob -= 0.15 * H * k; }   // she comes up out of the roll
    }
    // ---- in a scene: a gesture for each line, and a pose for each strong feeling
    if (a.speaking && !moving) {
      if (!st.wasSpeaking) st.gest = Math.floor(Math.random() * 5); const g = st.gest, w = Math.sin(st.t * 2.4) * 0.5 + 0.5, nod = Math.sin(st.t * 5.2) * 0.05;
      if (g === 0) { set('shR', -0.5 - w * 0.3, 0.25, -0.25); set('elR', -1.2 - w * 0.25); set('wrR', 0, 0.4, 0); }                     // a hand comes up, palm open
      else if (g === 1) { set('shR', -0.3, 0.6, 0.1); set('elR', -1.9); set('wrR', 0, 0, 0.4); set('head', nod, 0, 0.08); }               // a hand to the chest
      else if (g === 2) { set('shR', -0.25, 0, -0.55 - w * 0.1); set('shL', -0.25, 0, 0.55 + w * 0.1); set('elR', -0.6); set('elL', -0.6); set('clavR', 0, 0, -0.15 * w); set('clavL', 0, 0, 0.15 * w); }   // a shrug
      else if (g === 3) { set('shR', -1.15, 0.1, -0.1); set('elR', -0.2); set('wrR', 0, 0, 0); set('neck', 0.05, 0.15, 0); }           // pointing the way
      else { set('head', nod * 2, 0, Math.sin(st.t * 1.3) * 0.08); }                                                                          // nodding as they talk
    }
    st.wasSpeaking = !!a.speaking;
    const ex = a.storyExpr;
    if (!moving && ex && a.mode !== 'attack' && a.mode !== 'roll' && a.mode !== 'bow') {
      if (ex === 'surprise') { set('shR', -0.72, 0.5, 0.1); set('shL', -0.62, -0.5, -0.1); set('elR', -2.2); set('elL', -2.2); set('spine', -0.12); set('neck', -0.1); }   // hands to her mouth
      else if (ex === 'sad' || ex === 'tears') { set('clavR', 0, 0, 0.12); set('clavL', 0, 0, -0.12); set('spine', 0.1); set('neck', 0.16); set('head', 0.07, 0, 0.05); set('shR', 0.1, 0, -0.05); set('shL', 0.1, 0, 0.05); }   // shoulders down, head bowed
      else if (ex === 'fierce' && !a.armed) { set('shR', 0.1, 0, -0.25); set('elR', -0.7); set('shL', 0.1, 0, 0.25); set('elL', -0.7); set('spine', 0.1); set('neck', -0.12); lean += 0.06; }   // fists down, chin up, leaning in
      else if (ex === 'joy') { const bnc = Math.abs(Math.sin(st.t * 5)); set('shR', -0.8, 0.5, 0); set('shL', -0.8, -0.5, 0); set('elR', -1.7); set('elL', -1.7); bob += bnc * 0.012 * H; }   // hands clasped, a little bounce
      else if (ex === 'shy') { set('shR', -0.25, 0.5, 0.15); set('shL', -0.25, -0.5, -0.15); set('elR', -0.9); set('elL', -0.9); set('neck', 0.25, 0.25, 0.1); }   // hands together, looking away
      else if (ex === 'worry') { set('shR', -0.9, 0.45, 0); set('elR', -2.0); set('neck', 0.1, 0, 0.12); }   // a hand worrying at her collar
    }
    // ---- left to herself, standing still: the small things she does when nobody needs anything of her (S.wren
    // picks them): cupping her hands to blow on them; framing the view between her fingers like a painter; turning her
    // left wrist to look at the stars round it; tucking her hair back; the sketchbook out, her pencil going
    const ia = a.idleAct;
    if (ia && !moving && (a.mode === 'idle' || a.mode === 'talk')) {
      const w = Math.sin(st.t * 2.1) * 0.5 + 0.5;
      if (ia === 'warm') { set('shR', -1.1, 0.7, 0.05); set('shL', -1.25, -0.85, -0.05); set('elR', -2.35); set('elL', -2.45); set('wrR', 0.2, 0, 0); set('wrL', 0.2, 0, 0); set('neck', 0.14); set('head', 0.08 + w * 0.04); set('clavR', 0, 0, -0.08); set('clavL', 0, 0, 0.08); set('spine', 0.08); }
      else if (ia === 'frame') { set('shR', -1.55, 0.12, 0); set('shL', -1.55, -0.12, 0); set('elR', -0.95); set('elL', -0.95); set('wrR', 0.3, 0, -0.7); set('wrL', 0.3, 0, 0.7); set('neck', -0.08, 0, 0.06 * Math.sin(st.t * 0.9)); set('head', -0.05, 0, 0.1); lean -= 0.03; }
      else if (ia === 'palm') { set('shL', -0.75, -0.35, -0.05); set('elL', -1.75); set('wrL', 0, -1.2, 0); set('neck', 0.32, -0.12, 0); set('head', 0.22, -0.18, 0); set('shR', 0.05, 0, -0.08); set('elR', -0.2 - w * 0.1); }
      else if (ia === 'hair') { const k2 = Math.min(1, (st.t % 3.6) / 0.9); set('shR', -1.9 * Math.sin(k2 * Math.PI) - 0.25, 0.35, -0.55 * Math.sin(k2 * Math.PI)); set('elR', -2.3 * Math.sin(k2 * Math.PI) - 0.2); set('head', 0, 0, -0.14 * Math.sin(k2 * Math.PI)); }
      else if (ia === 'sketch') { set('shL', -0.7, -0.25, 0); set('elL', -1.55); set('wrL', 0, -0.6, 0.2); set('shR', -0.65, 0.35, 0); set('elR', -1.7 - Math.sin(st.t * 9) * 0.06); set('wrR', Math.sin(st.t * 13) * 0.18, 0, Math.cos(st.t * 7) * 0.12); set('neck', 0.38, -0.08, 0); set('head', 0.2 + Math.sin(st.t * 0.7) * 0.05, -0.1, 0); set('spine', 0.1); }
    }
    // ---- in a scene, listeners turn their heads to whoever is speaking (and the speaker to whoever they speak to)
    if (a.lookAt && !moving) {
      const d = S.angDiff(yaw, Math.atan2(a.lookAt.x - gp.x, a.lookAt.z - gp.z)), dd = S.clamp(d, -1.1, 1.1), up = S.clamp((a.lookAt.y + 1.4 - gp.y - H * 0.92) * 0.15, -0.3, 0.3);
      set('neck', -up * 0.5, dd * 0.45, 0); set('head', -up * 0.5, dd * 0.45, -dd * 0.06); if (Math.abs(d) > 0.9) set('chest', 0, S.clamp(d - 0.9 * Math.sign(d), -0.4, 0.4) * 0.6, 0);
    }
    // ---- what they are doing, over the top
    const m = a.mode, k = a.k || 0;
    if (m === 'attack' && a.move && MOVE[a.move]) { const r = MOVE[a.move](fig, S.clamp(k, 0, 1), set, a, st); lean = r.lean || 0; bob = (r.bob || 0) * H; st.snap = !!r.snap; if (r.acro) acro = r.acro; }
    else if (m === 'attack') {   // a coil, the cut whipping through, the follow-through. Cuts alternate sides; the third is overhead
      // anime timing: a quick coil that settles and holds a beat, the cut snapping through in a few frames, then the
      // impact pose held (drifting on a little into the follow-through) before she recovers
      const side = (a.combo || 0) % 2 ? -1 : 1, x1 = S.clamp(k / 0.2, 0, 1), x2 = S.clamp((k - 0.21) / 0.09, 0, 1), u = 1 - Math.pow(1 - x1, 3), v = 1 - Math.pow(1 - x2, 4) + 0.1 * S.smooth(S.clamp((k - 0.3) / 0.35, 0, 1)), n = side > 0 ? 'R' : 'L', oo = side > 0 ? 'L' : 'R';
      st.snap = k > 0.17 && k < 0.36;
      // the blade arm wound right back across her body, then thrown through wide; the torso coiling against it and
      // unwinding with the cut; the free arm flung the other way for balance
      set('sh' + n, -1.2 - u * 0.9 + v * 2.7, side * (0.7 * u + 0.2 - v * 1.9), side * -(0.35 + u * 0.7 - v * 1.1)); set('el' + n, -1.5 * (1 - v) - 0.15 + v * 0.05); set('wr' + n, 0, 0, side * (0.7 - v * 1.4));
      set('sh' + oo, 0.2 + v * 0.4, 0, side * (0.45 + v * 0.5)); set('el' + oo, -1.2 + v * 0.6);
      set('hips', 0, side * (0.35 * u - 0.6 * v), 0); set('spine', 0.14, side * (0.55 * u - 1.0 * v), 0); set('chest', 0.06, side * (0.25 * u - 0.5 * v), 0); set('neck', -0.08, side * (-0.3 * u + 0.5 * v), 0);
      // a fighter's stance, low and long, not a run: the lead knee deep, the back leg long behind, her weight dropping into the cut
      set('hipR', -0.7 - v * 0.15); set('kneeR', 0.95 + v * 0.15); set('ankR', -0.3); set('hipL', 0.55 + v * 0.1); set('kneeL', 0.18); set('ankL', 0.1); lean = 0.12 + v * 0.14; bob = (-0.05 - v * 0.05) * H;
      if (a.combo === 2) { const up = Math.sin(Math.min(1, k / 0.22) * Math.PI / 2) * (1 - v);   // the third: up on her toes with both blades over her head, then down with the whole body behind it
        set('shR', -2.9 + v * 2.7, 0, -0.3); set('shL', -2.9 + v * 2.7, 0, 0.3); set('elR', -0.4 + v * 0.2); set('elL', -0.4 + v * 0.2); set('spine', -0.3 * up + v * 0.65, 0, 0); set('chest', v * 0.2, 0, 0); set('neck', 0.1 - v * 0.25, 0, 0); set('hips', 0, 0, 0);
        set('hipR', -0.6 - v * 0.5); set('kneeR', 0.4 + v * 0.9); set('hipL', 0.3); set('kneeL', 0.2 + v * 0.5); bob = (0.04 * up - v * 0.11) * H; lean = 0.05 + v * 0.25; }
    } else if (m === 'air') {   // in the air, by how fast she is going up or down: a leap off one foot, the front knee driving; gathered at the top; reaching down for the ground
      if (st.lastMode !== 'air' && st.lastMode !== 'roll') st.jl = (st.lastS || 0) >= 0 ? 'R' : 'L';   // off whichever foot she was on
      const F = st.jl || 'R', B = F === 'R' ? 'L' : 'R', zf = F === 'R' ? -1 : 1, vy = a.vy || 0, u = S.smooth(S.clamp(vy / 5, 0, 1)), d = S.smooth(S.clamp(-vy / 7, 0, 1)), t = 1 - u - d, fw = S.clamp(sp / 5, 0, 1), far = S.clamp((-vy - 12) / 6, 0, 1), fl = Math.sin(st.t * 12) * 0.4 * far;
      if (a.dash) {   // the dash: thrown out flat, one arm reaching for the far side, the rest of her streaming behind
        set('sh' + B, -2.7, 0, -zf * 0.15); set('el' + B, -0.1); set('sh' + F, 0.75, 0, zf * 0.35); set('el' + F, -0.15); set('hip' + F, 0.3); set('knee' + F, 0.2); set('ank' + F, 0.8); set('hip' + B, 0.05); set('knee' + B, 0.75); set('ank' + B, 0.7); set('spine', -0.05); set('chest', -0.1); set('neck', -0.75); lean = 1.0; bob = 0;
      } else {
        set('hip' + F, u * (-0.8 - 0.55 * fw) - t * 1.0 - d * 0.6, 0, zf * 0.04); set('knee' + F, u * 1.5 + t * 1.35 + d * 0.6); set('ank' + F, u * 0.35 + t * 0.3 - d * 0.1);
        set('hip' + B, u * (0.3 + 0.3 * fw) - t * 0.25 - d * 0.15 + fl * 0.5, 0, -zf * 0.04); set('knee' + B, u * 0.3 + (t * 1.05 + d * 0.35) * ((fig.L.skirt || 0) >= 0.9 ? 0.5 : 1)); set('ank' + B, u * 0.8 + t * 0.5 + d * 0.05);
        set('sh' + B, -u * 2.2 - t * 0.75 - d * 1.0 + fl, 0, -zf * (u * 0.25 + t * 0.95 + d * 1.2)); set('el' + B, -u * 0.45 - t * 0.55 - d * 0.35);   // the arm across from the driving knee goes up with it
        set('sh' + F, u * 0.55 - t * 0.35 - d * 0.8 - fl, 0, zf * (u * 0.4 + t * 0.95 + d * 1.3)); set('el' + F, -u * 0.7 - t * 0.5 - d * 0.35);
        set('hips', 0, zf * 0.12 * u * fw, 0); set('spine', -u * 0.05 + t * 0.18 + d * 0.12, -zf * 0.22 * u * fw, 0); set('chest', 0, 0, 0); set('neck', -u * 0.16 + d * 0.25, zf * 0.1 * u * fw, 0); set('head', 0, 0, 0);   // looking up as she goes, down for her footing as she comes
        lean = 0.04 + fw * (u * 0.12 + t * 0.06) - d * 0.03; bob = 0; }
    } else if (m === 'mantle') {   // over an edge: hands on it, a knee up onto it, the arms press her up, and she stands
      const F = st.jl || 'R', B = F === 'R' ? 'L' : 'R', q = S.clamp(k, 0, 1), pr = S.smooth(S.clamp((q - 0.1) / 0.5, 0, 1)), up = S.smooth(S.clamp((q - 0.6) / 0.4, 0, 1)), kn = pr * (1 - up);
      for (const [n, z] of [['R', -1], ['L', 1]]) { set('sh' + n, -1.85 + 1.5 * pr, 0, z * (0.12 + 0.2 * kn)); set('el' + n, -0.2 - 1.0 * Math.sin(pr * Math.PI) - 0.2 * up); set('wr' + n, 0.7 * kn, 0, 0); }
      set('hip' + F, -0.25 - 1.65 * kn - 0.25 * up); set('knee' + F, 0.45 + 1.5 * kn); set('ank' + F, 0.2 - 0.3 * kn); set('hip' + B, 0.2 + 0.15 * kn - 0.2 * up); set('knee' + B, 0.5 - 0.1 * kn); set('ank' + B, 0.6 * (1 - up));
      set('hips', 0, 0, 0); set('spine', 0.05 + 0.5 * kn, 0, 0); set('chest', 0.12 * kn, 0, 0); set('neck', -0.3 * (1 - up), 0, 0); lean = 0.05 + 0.16 * kn; bob = -0.03 * H * kn;
    } else if (m === 'roll') {   // the acrobatics: every one turns round the middle of her body, never round her feet
      acro = acroPose(fig, a.style || 'roll', S.clamp(k, 0, 1), set);
    } else if (m === 'bow') {   // an archer's draw, in phases: an arrow from the quiver; the bow comes up to the mark as her hand finds the string; the pull back to an anchor at her jaw, elbow high, side-on; a hold (a tremble if she holds too long)
      const p = a.aimPitch || 0, d = S.clamp(k, 0, 1), reach = S.clamp(1 - d / 0.26, 0, 1), raise = S.smooth(S.clamp((d - 0.12) / 0.3, 0, 1)), pull = S.smooth(S.clamp((d - 0.32) / 0.68, 0, 1));   // the arrow from the quiver and onto the string takes its time
      const hold = a.fullT || 0, tr = hold > 1.4 ? Math.min(1, (hold - 1.4) / 2.5) : 0, tw = (Math.sin(st.t * 23) * 0.012 + Math.sin(st.t * 7.3) * 0.01) * tr;
      // side-on, the way an archer stands: the bow shoulder toward the mark, the bow arm straight along the arrow, the
      // draw hand from the quiver over her shoulder, to the string in front, back to an anchor at her jaw, elbow up and
      // behind; her head turned back to look down the arrow. (The angles were found by measuring where the hands land.)
      const L = (a0, a1) => a0 + (a1 - a0) * raise, nock = S.clamp(1 - reach, 0, 1) * (1 - pull);
      set('shL', L(-0.7, -1.12 - p * 0.9) + tw, L(0, -0.1), L(0.15, 1.44)); set('elL', L(-0.5, -0.04)); set('wrL', 0, 0, L(0, 0.15));   // the bow arm dead level, straight down the arrow (measured against reference photos)
      if (reach > 0) { set('shR', -2.85 * reach - 1.3 * (1 - reach), -0.4 * reach, -0.25 * reach); set('elR', -2.3 * reach - 0.5 * (1 - reach)); set('wrR', 0.5 * reach); }   // up and back over her shoulder to the quiver, fingers finding a fletching
      else { set('shR', -1.3 * nock - 0.6 * pull - p * 0.6 + tw * 0.5, 0.9 * pull, 0.55 * nock - 1.5 * pull); set('elR', -0.5 * nock - 2.7 * pull); set('wrR', 0, 0, 0.15 * pull); }   // the string in front, then back to the anchor under her jaw, the elbow drawn back behind her shoulder and a little high, in line with the arrow (measured)
      set('chest', -p * 0.2, 0, 0); set('spine', 0, -1.2 * raise, 0); set('hips', 0, -0.3 * raise, 0); set('neck', p * 0.4, 1.35 * raise, 0); set('head', p * 0.2, 0, -0.08 * raise);   // in profile to the mark, as an archer stands; the head turned over the front shoulder to look down the arrow, tipped a touch to the string
      if (!moving) { set('hipR', -0.22); set('hipL', 0.28); set('kneeL', 0.12); set('kneeR', 0.05); set('ankR', 0.1); }   // feet apart; walking, her legs keep walking
      else { const fx = Math.sin(yaw), fz = Math.cos(yaw), lat = st.vel.x * fz - st.vel.z * fx, fwd = st.vel.x * fx + st.vel.z * fz;
        if (Math.abs(lat) > Math.abs(fwd) * 1.1) { const sw2 = Math.sin(ph), dir = Math.sign(lat);   // stepping sideways while she aims: one foot out, the other gathering to it
          set('hipR', -0.1, 0, -0.32 * Math.max(0, sw2 * dir)); set('hipL', -0.1, 0, 0.32 * Math.max(0, -sw2 * dir)); set('kneeR', 0.25 + 0.3 * Math.max(0, sw2)); set('kneeL', 0.25 + 0.3 * Math.max(0, -sw2)); } }
    } else if (m === 'talk') {   // a hand that comes up as they speak, a tilt of the head
      const g = Math.sin(st.t * 2.6) * 0.5 + 0.5;
      set('shR', -0.45 - g * 0.35, 0.2, -0.25); set('elR', -1.1 - g * 0.3); set('wrR', 0, 0.4, 0); set('head', Math.sin(st.t * 3.7) * 0.06, 0, Math.sin(st.t * 1.3) * 0.06);
    } else if (m === 'parry') {   // the deflect: both blades up and crossed, her weight back, the shock of it in her arms
      const q = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2); set('shR', -1.25 * q, 0.5, -0.15); set('elR', -1.25); set('wrR', 0.2, 0, 0); set('shL', -1.15 * q, -0.5, 0.15); set('elL', -1.35); set('wrL', 0.2, 0, 0);   /* at chest height, the blades crossed out in front, clear of her face */
      set('spine', -0.12, 0.2, 0); set('hipR', -0.3); set('kneeR', 0.5); set('hipL', 0.25); set('kneeL', 0.45); lean = -0.12; bob = -0.04 * H;
    } else if (m === 'hurt') {   // the blow lands: the head snaps back, the body curls and twists away, the arms fly up, the knees buckle; then she gathers herself
      st.hurtT = st.lastMode === 'hurt' ? (st.hurtT || 0) + dt : 0; const t = st.hurtT, hit = t < 0.07 ? t / 0.07 : Math.max(0, 1 - (t - 0.07) / 0.45), sd = (st.hurtSd = st.lastMode === 'hurt' ? st.hurtSd : (Math.random() < 0.5 ? 1 : -1));
      set('spine', -0.45 * hit, 0.35 * sd * hit, 0.12 * sd * hit); set('chest', -0.25 * hit, 0.15 * sd * hit, 0); set('neck', -0.55 * hit, -0.2 * sd * hit, 0); set('head', -0.2 * hit, 0, 0.15 * sd * hit);
      set('shR', -0.9 * hit, 0, -0.9 * hit); set('shL', -0.9 * hit, 0, 0.9 * hit); set('elR', -0.9 * hit); set('elL', -0.9 * hit);
      set('hipR', -0.35 * hit); set('kneeR', 0.75 * hit); set('hipL', 0.15 * hit); set('kneeL', 0.55 * hit); lean = -0.22 * hit; bob = -0.08 * H * hit; }
    else if (m === 'kneel') { set('hipR', -1.4); set('kneeR', 1.5); set('hipL', -0.2); set('kneeL', 2.4); set('ankL', 0.9); set('spine', 0.25); set('neck', 0.3); bob = -H * 0.24; }
    else if (m === 'hold-hand') { set('shR', -1.1, 0.3, -0.1); set('elR', -1.0); set('wrR', 1.1, 0, 0); set('neck', 0.45, 0.15); set('head', 0.2, 0.1, 0); }   // looking at the word on her palm
    else if (m === 'down') { set('hipR', -0.3); set('kneeR', 0.6); set('hipL', -0.1); set('kneeL', 0.3); set('shR', -0.4, 0, -0.9); set('shL', 0.2, 0, 0.5); set('elR', -0.6); set('neck', 0.2, 0.4); bob = -H * 0.47; }   // lying in the glass
    else if (m === 'twirl') { set('shR', -0.2, 0, -1.3); set('shL', -0.2, 0, 1.3); set('elR', -0.2); set('elL', -0.2); set('neck', -0.15, 0, 0); set('spine', -0.05); bob = 0.01 * H; }   // arms out, turning
    else if (m === 'cheer') { const g = Math.abs(Math.sin(st.t * 6)); set('shR', -2.8, 0, -0.3); set('elR', -0.3 - g * 0.4); bob = g * 0.04 * H; }

    // ---- the collarbones follow the arms: a shoulder lifts as its arm goes up or forward, and rises a little with each breath
    for (const n of ['R', 'L']) { const t = T['sh' + n] || ZERO, up = S.clamp(-t[0] - 0.6, 0, 2) * 0.12 + Math.abs(t[2]) * 0.1 + (m === 'idle' || !m ? Math.max(0, Math.sin(st.t * 1.7)) * 0.02 : 0); T['clav' + n] = [0, n === 'R' ? 0.04 : -0.04, n === 'R' ? -up : up]; }
    // ---- the follow-through of a shot: the string hand flies back past her ear, the bow arm stays on the mark a moment
    if ((a.release || 0) > 0 && m !== 'bow') { const r = S.smooth(Math.min(1, a.release * 1.4)), p = a.lastPitch || 0;   // the loose: she holds the line, the bow still on the mark, the string hand springing back past her ear, open; then eases out of it
      set('shL', (-1.32 - p * 0.9) * r - 0.1 * (1 - r), -0.1 * r, 1.44 * r + 0.1 * (1 - r)); set('elL', -0.04 - 0.2 * (1 - r));
      set('shR', (-0.5 - p * 0.6) * r - 0.1 * (1 - r), 1.0 * r, -1.75 * r - 0.15 * (1 - r)); set('elR', -1.9 * r - 0.2 * (1 - r)); set('wrR', 0, 0, -0.35 * r);   // the string hand springs back past her ear, open
      set('spine', -0.04 * r, -1.2 * r, 0); set('hips', 0, -0.3 * r, 0); set('chest', -p * 0.2 * r, 0, 0); set('neck', p * 0.4 * r, 1.35 * r, 0); set('head', 0, 0, 0); }
    // ---- her fingers: clenched round a dagger, round the bow's grip, pinched on the string, open as she talks, loose at rest
    if (J.fingersR) for (const [n, sd] of [['R', -1], ['L', 1]]) {
      const holdD = (m === 'attack' || m === 'parry' || a.armed) && J.daggers, c = (a.release || 0) > 0 && m !== 'bow' ? (n === 'L' ? 1.35 : 0.05) : m === 'bow' ? (n === 'L' ? 1.35 : 0.6) : holdD ? 1.3 : m === 'talk' || st.gest ? 0.15 : m === 'mantle' ? 0.5 : m === 'air' ? 0.25 : m === 'roll' ? 0.8 : 0.32;
      st['curl' + n] = S.damp(st['curl' + n] == null ? 0.45 : st['curl' + n], c, 12, dt); const cv = st['curl' + n];
      J['fingers' + n].forEach((f, i) => { f.base.rotation.z = -sd * cv * 0.85 + sd * (0.06 - i * 0.03); f.mid.rotation.z = -sd * cv * 1.1; });
      J['thumb' + n].mid.rotation.z = -sd * cv * 0.6;
    }
    st.lastMode = m;
    // ---- the springs: every joint chases its target; quick for a cut or a roll, softer for everything else
    const w = m === 'attack' ? (st.snap ? 72 : 40) : m === 'roll' ? 38 : m === 'bow' ? 22 : m === 'mantle' ? 26 : m === 'air' ? (a.dash ? 34 : 17) : moving ? 19 + run * 17 : 13, z = m === 'attack' ? 0.85 : 0.72, steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
    for (const n of JOINTS) {
      const j = J[n]; if (!j) continue; const t = T[n] || ZERO, sv = st.spr[n] || (st.spr[n] = [0, 0, 0]), r = j.rotation;
      for (let q = 0; q < steps; q++) {
        let acc = w * w * (t[0] - r.x) - 2 * z * w * sv[0]; sv[0] += acc * h; r.x += sv[0] * h;
        acc = w * w * (t[1] - r.y) - 2 * z * w * sv[1]; sv[1] += acc * h; r.y += sv[1] * h;
        acc = w * w * (t[2] - r.z) - 2 * z * w * sv[2]; sv[2] += acc * h; r.z += sv[2] * h;
      }
    }
    // the whole body: a lean into speed and into speeding up, a bank into turns, the bob
    st.bank = S.damp(st.bank, S.clamp(-yr * sp * (fig.isPlayer ? 0.03 : 0.02), -0.19, 0.19), 5, dt);   /* a lean into a turn, not a tilt */
    st.leanA = S.damp(st.leanA, S.clamp((st.acc || 0) * 0.01, -0.06, 0.06), 3, dt);
    if (acro) {   // turn round the pivot: put the body where the pivot ends up at the height we want
      _e.set(acro.rx, acro.ry, acro.rz, 'YXZ'); _c.set(0, acro.cy, 0).applyEuler(_e);
      J.body.rotation.set(acro.rx, acro.ry, acro.rz, 'YXZ'); J.body.position.set(-_c.x, acro.ty - _c.y, -_c.z);
      J.acro = S.damp(J.acro || 0, 1, 20, dt);
    } else {
      if (fig.ankH && fig.tall == null) fig.tall = Math.max(0, (J.kneeR.position.length() + J.ankR.position.length()) * 0.998 + fig.ankH - J.hips.position.y - Math.abs(J.hipR.position.y));   // her legs' real length: she stands to it, knees soft, not always half bent
      J.body.position.y = S.damp(J.body.position.y + (st.sunk || 0), bob + lift + (fig.tall || 0) * (st.ikK || 0) * (st.stance > 0.05 ? 0 : 1), 18, dt); J.body.position.x = S.damp(J.body.position.x, shiftX, 6, dt); J.body.position.z = S.damp(J.body.position.z, 0, 18, dt);
      J.body.rotation.x = S.damp(J.body.rotation.x, lean + st.leanA, m === 'air' && a.dash ? 24 : 9, dt); J.body.rotation.y = S.dampAng(J.body.rotation.y, 0, 14, dt);
      J.body.rotation.z = m === 'down' ? S.damp(J.body.rotation.z, 1.45, 4, dt) : S.damp(J.body.rotation.z, st.bank, 14, dt);
      J.acro = S.damp(J.acro || 0, 0, 6, dt);
    }
    st.sunk = 0; if (fig.ankH) legIK(fig, dt, a, m);   // planted feet (two-bone IK), after the pose and before anything reads the joints
    // ---- the face: blinks, looking about, a mouth that talks
    st.blinkT -= dt; let bl = 0; if (st.blinkT < 0.12) bl = st.blinkT > 0.06 ? 0.6 : st.blinkT > 0 ? 1 : 0.6; if (st.blinkT < -0.06) st.blinkT = Math.random() < 0.15 ? 0.22 : 2 + Math.random() * 3.5;   /* now and then a double blink */
    const mo = a.speaking ? Math.floor(st.t * 9) % 3 : 0;
    if (fig.isPlayer) a.expr = m === 'hurt' ? 'hurt' : m === 'bow' ? 'aim' : (m === 'attack' || a.armed) ? 'fierce' : (a.storyExpr || 'calm');   // in a fight, her face fights too
    else a.expr = a.storyExpr || 'calm';
    paintFace(fig, bl, mo, Math.round(S.clamp(st.look[0] * -2.5, -1, 1)), Math.round(S.clamp(st.look[1] * 2.5, -1, 1)));
    if (J.headRig && !fig.isPlayer) J.headRig.lod((fig.far || 0) > (S.gfx.T ? S.gfx.T.face : 9) + 1);
    if (J.headRig && (fig.far || 0) < (S.gfx.T ? S.gfx.T.face : 9)) { const ex = EXPR[a.expr] || EXPR.calm, sp = !!a.speaking;   /* the face bones only near the camera */   // speech as syllables: an open-close rhythm with a little irregularity, the lips rounding and widening
      // lip sync from the line itself, at a speaking pace: each letter a mouth shape (open on the vowels, rounded on o
      // and u, wide on e and i, closed on m, b and p, a pause at a comma or a stop); a nod on '!', a tilt on '?'
      let tgO = 0, tgV = 0;
      if (a.say) { const sy = a.say; sy.t += dt * (sy.rate || 15); const i = Math.floor(sy.t), ch = (sy.text[i] || '').toLowerCase();
        if (i >= sy.text.length) a.say = null;
        else { if (/[aá]/.test(ch)) { tgO = 1; tgV = 0.2; } else if (/[eéiíy]/.test(ch)) { tgO = 0.55; tgV = 1; } else if (/[oóuúw]/.test(ch)) { tgO = 0.75; tgV = -1; } else if (/[mbp]/.test(ch)) tgO = 0; else if (/[fv]/.test(ch)) { tgO = 0.15; tgV = 0.4; } else if (/[a-z]/.test(ch)) tgO = 0.35; else if (/[,.;:]/.test(ch)) { tgO = 0; sy.t += dt * 6; }
          if (ch === '!' && st.lastCh !== i) { st.nod = 1; st.lastCh = i; } if (ch === '?' && st.lastCh !== i) { st.tilt = 1; st.lastCh = i; } } }
      else if (sp) { tgO = S.clamp(0.55 + Math.sin(st.t * 13.1) * 0.45, 0, 1) * 0.7; }
      st.mo = S.damp(st.mo || 0, tgO, 24, dt); st.mv = S.damp(st.mv || 0, tgV, 16, dt);
      st.nod = Math.max(0, (st.nod || 0) - dt * 2.5); st.tilt = Math.max(0, (st.tilt || 0) - dt * 1.2);
      if (st.nod > 0) J.neck.rotation.x += Math.sin((1 - st.nod) * Math.PI) * 0.12; if (st.tilt > 0) J.head.rotation.z += Math.sin(Math.min(1, (1 - st.tilt) * 3) * Math.PI / 2) * 0.12 * Math.min(1, st.tilt * 4);
      J.headRig.update(ex, bl, st.mo, S.clamp(st.look[0] * -2.5, -1, 1), S.clamp(st.look[1] * 2.5, -1, 1), dt, st.mv, sp || a.listening || !!a.say); }
    // ---- the daggers, the bow
    if (J.daggers) {   // out: one grip throughout, the blade out past her thumb, canted a little toward her knuckles. Put away (and
      // always while the bow is in her hands): crossed flat at the small of her back, handles out to either side, under the belt
      const out = (m === 'attack' || m === 'parry' || a.armed) && m !== 'bow' && !((a.release || 0) > 0);
      J.daggers.forEach((d, i) => { const n = i ? 'L' : 'R', sd = i ? 1 : -1;
        if (out) { if (d.parent !== J['grip' + n]) J['grip' + n].add(d); d.position.set(0, 0, 0); d.rotation.set(-1.42, 0, 0); }
        else { if (d.parent !== J.hips) J.hips.add(d); const H = fig.H; d.position.set(sd * H * 0.085, H * 0.035 + i * H * 0.012, -H * (J.daggerZ || 0.085)); d.rotation.set(0, sd * 0.12, -sd * (Math.PI / 2 - 0.16)); }
        d.visible = true; }); }
    if (J.bowM) {
      const inHand = m === 'bow' || (a.release || 0) > 0;
      if (inHand && J.bowM.parent !== J.gripL) { J.gripL.add(J.bowM); J.bowM.scale.setScalar(1); }
      if (!inHand && J.bowM.parent !== J.bowBack) { J.bowBack.add(J.bowM); J.bowM.rotation.set(0, 0, 0); J.bowM.position.copy(J.bowRest.pos); J.bowM.scale.setScalar(J.bowRest.sc); R.setBowDraw(fig, 0); if (J.nocked) J.nocked.visible = false; }
      J.bowHeld = inHand ? (m === 'bow' ? S.clamp(k, 0, 1) : 0) : -1;
    }
    // ---- the simulated things: hair and cloth, after the body has been posed this frame
    fig.group.updateMatrixWorld(true);
    if (J.bowM && J.bowHeld >= 0) holdBow(fig, J.bowHeld, m === 'bow' ? (a.aimPitch || 0) : (a.lastPitch || 0));
    if (J.mantle) fitMantle(J);
    const hcW = J.hc.clone().applyMatrix4(J.head.matrixWorld), hr = fig.J.headR * 1.12;
    const near = !S.gfx.camera || S.gfx.camera.position.distanceToSquared(gp) < 900;   // far away, hair and cloth hold still
    // How far hair and cloth sag is a balance struck step by step, so steps of changing length made them quiver whenever the
    // beat was uneven. They go by the usual length of a frame lately, which changes slowly, not by the length of this one
    st.beat = st.beat == null ? Math.min(dt, 1 / 30) : S.damp(st.beat, Math.min(dt, 1 / 30), 1.5, Math.min(dt, 1 / 30)); const cdt = st.beat;
    let col = null, hairBody = null;
    for (const sim of fig.sims) {
      if (!near && sim.p) continue;
      if (sim.lock) { if (!hairBody) { const H = fig.H, B = J.back, wp = (j, x, y, z) => V(x || 0, y || 0, z || 0).applyMatrix4(j.matrixWorld);
          hairBody = [{ c: wp(J.shR), r: H * 0.05 }, { c: wp(J.shL), r: H * 0.05 }, { c: wp(J.spine, 0, B.torsoLen * 1.0, 0), r: H * 0.058 },   /* the shoulders, the collar and scarf */
            { c: wp(J.spine, 0, B.torsoLen * 0.72, H * 0.012), r: H * 0.078 }, { c: wp(J.spine, 0, B.torsoLen * 0.42, H * 0.006), r: H * 0.07 }]; }   // her chest, for the front locks
        sim.lock.step(cdt, hcW, hr, hairBody); continue; }
      if (!col) {   // what cloth bumps against: the thighs, the shins, the hips and the back
        const wp = j => V().setFromMatrixPosition(j.matrixWorld), lr = H * 0.053;   /* a little fuller than the leg itself, so a kick never pokes through between the cloth's points */
        const hc = wp(J.hips), ax = wp(J.neck).sub(hc).normalize(), leg = (a, b2, r, shin) => ({ a, b: b2, r, leg: true, shin, hc, ax });
        col = [leg(wp(J.hipR), wp(J.kneeR), lr), leg(wp(J.hipL), wp(J.kneeL), lr), leg(wp(J.kneeR), wp(J.ankR), lr * 0.85, true), leg(wp(J.kneeL), wp(J.ankL), lr * 0.85, true),
          leg(V(0, H * 0.03, 0).applyMatrix4(J.hips.matrixWorld), V(0, -H * 0.075, -H * 0.012).applyMatrix4(J.hips.matrixWorld), H * 0.09),   // and her hips, all the way round
          { c: wp(J.hips), r: H * 0.1 }, { c: V(0, H * 0.1, -H * 0.05).applyMatrix4(J.chest.matrixWorld), r: H * 0.11 }, { a: wp(J.hips), b: wp(J.neck), r: H * 0.08 }];   // and the whole torso as a capsule, hips to neck, however she bends
      }
      stepCloth(sim, fig, cdt, col, dt);
    }
    if (J.ribbon) { const lk = fig.sims.find(q => q.lock && q.lock.o.braid); if (lk && lk.lock.p) { _mi.copy(J.head.matrixWorld).invert(); J.ribbon.position.copy(lk.lock.p[lk.lock.n - 2]).applyMatrix4(_mi); } }
  }
})(window.SH);
