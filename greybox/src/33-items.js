  /* ---------------------------------------------------------------- ITEMS
     Weapons and tools as small skeletons, drawn like everything else: joints and bones, nothing more. Each item has
     grips (where her hands lock on), sockets (tip, muzzle, nock) and, where it bends, moving joints: the baton
     telescopes, the bow's limbs flex as the string draws, chains and nunchucks swing on physics. Real art goes on later
     the way characters do, by joint names.
       Pick up: E / X / the prompt.  Use: F / left click / X (nothing to pick up) / USE.  Aim or guard (hold):
       right mouse / LT / AIM.  Throw it: T / RB while aiming / Throw.  Next item (holsters): Tab / d-pad right / ITEM.
     One item in hand; the rest ride in holsters on her back and hips, or in a pocket. She drops them all to change
     shape and gathers them again when she comes back as herself nearby. Heavy items swing slower and hit harder. */
  const ITEM_MAT = { joint: new T.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.45 }), bone: new T.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.55 }),
    string: new T.MeshStandardMaterial({ color: 0xffd166, roughness: 0.6 }) };
  const IGEO = { ball: new T.SphereGeometry(1, 10, 8), bone: new T.CylinderGeometry(1, 1, 1, 6) };
  const UPV = new T.Vector3(0, 1, 0);
  /* Item definitions, in the hand's frame with the main grip at the origin: +z runs out of the thumb side of her fist
     (forward with the arm hanging), +y back up toward her elbow, x across the palm. joints: [name, parent, [x, y, z], radius].
     kind: melee | bow | gun | shield | rope | light | phone | chain.  hand: 'R' or 'L'.  aim: the axis that points at
     what she aims at; up: the axis kept upright while aiming.  grip2: a joint for the other hand.  tip: where hits land.
     holster: back | hip | pocket.  mass in kg. */
  const ITEM_TYPES = {
    baton: { name: 'Baton', kind: 'melee', hand: 'R', mass: 0.6, holster: 'hip', thick: 0.011, tip: 'tip', aim: [0, 0, 1], up: [0, 1, 0],
      joints: [['butt', null, [0, 0, -0.07], 0.016], ['grip', null, [0, 0, 0], 0.014], ['seg1', 'grip', [0, 0, 0.2], 0.012], ['seg2', 'seg1', [0, 0, 0.17], 0.01], ['tip', 'seg2', [0, 0, 0.15], 0.014]],
      bonePairs: [['butt', 'grip']], telescope: ['seg1', 'seg2', 'tip'] },
    crowbar: { name: 'Crowbar', kind: 'melee', hand: 'R', mass: 1.6, holster: 'back', thick: 0.012, tip: 'claw', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['heel', null, [0, 0.01, -0.12], 0.014], ['grip', null, [0, 0, 0], 0.012], ['grip2', null, [0, 0, -0.09], 0.011], ['bend', 'grip', [0, 0, 0.5], 0.014],
        ['claw', 'bend', [0, 0.05, 0.07], 0.016], ['clawTip', 'claw', [0, 0.06, -0.01], 0.01]], bonePairs: [['heel', 'grip']] },
    bat: { name: 'Bat', kind: 'melee', hand: 'R', mass: 0.95, holster: 'back', thick: 0.016, tip: 'end', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['knob', null, [0, 0, -0.14], 0.022], ['grip2', null, [0, 0, -0.08], 0.014], ['grip', null, [0, 0, 0], 0.014], ['taper', 'grip', [0, 0, 0.3], 0.02],
        ['barrel', 'taper', [0, 0, 0.22], 0.032], ['end', 'barrel', [0, 0, 0.12], 0.032]], bonePairs: [['knob', 'grip']] },
    pipe: { name: 'Pipe', kind: 'melee', hand: 'R', mass: 2.2, holster: 'back', thick: 0.017, tip: 'end', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['cap', null, [0, 0, -0.12], 0.022], ['grip2', null, [0, 0, -0.07], 0.017], ['grip', null, [0, 0, 0], 0.017], ['joint', 'grip', [0, 0, 0.38], 0.024], ['end', 'joint', [0, 0, 0.3], 0.026]],
      bonePairs: [['cap', 'grip']] },
    bow: { name: 'Compound bow', kind: 'bow', hand: 'L', mass: 1.8, holster: 'back', thick: 0.012, tip: 'nock', aim: [0, -1, 0], up: [0, 0, 1], draw: 0.55, power: 32,
      joints: [['riser', null, [0, 0, 0], 0.018], ['upper', 'riser', [0, 0.02, 0.17], 0.015], ['upperLimb', 'upper', [0, 0.07, 0.2], 0.012], ['camTop', 'upperLimb', [0, 0.05, 0.08], 0.022],
        ['lower', 'riser', [0, 0.02, -0.17], 0.015], ['lowerLimb', 'lower', [0, 0.07, -0.2], 0.012], ['camBottom', 'lowerLimb', [0, 0.05, -0.08], 0.022],
        ['nock', 'riser', [0, 0.25, 0], 0.012], ['sight', 'riser', [0.01, -0.06, 0.06], 0.008]],
      strings: [['camTop', 'nock'], ['nock', 'camBottom']], flex: [['upper', 1], ['lower', -1]] },
    slingshot: { name: 'Slingshot', kind: 'bow', hand: 'L', mass: 0.3, holster: 'hip', thick: 0.01, tip: 'pouch', aim: [0, -1, 0], up: [0, 0, 1], draw: 0.4, power: 22, ammo: 'stone',
      joints: [['grip', null, [0, 0, 0], 0.013], ['yoke', 'grip', [0, 0, 0.07], 0.013], ['forkL', 'yoke', [0.045, -0.01, 0.07], 0.01], ['forkR', 'yoke', [-0.045, -0.01, 0.07], 0.01],
        ['pouch', 'grip', [0, 0.05, 0.13], 0.016]], strings: [['forkL', 'pouch'], ['pouch', 'forkR']] },
    taser: { name: 'Taser', kind: 'gun', hand: 'R', mass: 0.5, holster: 'hip', thick: 0.012, tip: 'muzzle', aim: [0, -1, 0], up: [0, 0, 1], range: 8, reload: 2,
      joints: [['grip', null, [0, 0, 0], 0.014], ['top', 'grip', [0, 0.01, 0.06], 0.013], ['muzzle', 'top', [0, -0.15, 0.01], 0.016], ['trigger', 'grip', [0, -0.03, 0.03], 0.008]] },
    shield: { name: 'Riot shield', kind: 'shield', hand: 'L', mass: 3.5, holster: 'back', thick: 0.01, tip: 'top', aim: [1, 0, 0], up: [0, 0, 1],
      joints: [['grip', null, [0, 0, 0], 0.014], ['strap', 'grip', [0.02, 0.22, 0], 0.012], ['mid', 'grip', [0.07, 0.14, 0], 0.012],
        ['top', 'mid', [0, 0, 0.42], 0.014], ['bottom', 'mid', [0, 0, -0.42], 0.014],
        ['tl', 'top', [0, 0.28, 0], 0.016], ['tr', 'top', [0, -0.28, 0], 0.016], ['bl', 'bottom', [0, 0.28, 0], 0.016], ['br', 'bottom', [0, -0.28, 0], 0.016],
        ['ml', 'mid', [0, 0.28, 0], 0.012], ['mr', 'mid', [0, -0.28, 0], 0.012]],
      bonePairs: [['tl', 'ml'], ['ml', 'bl'], ['tr', 'mr'], ['mr', 'br'], ['bl', 'br'], ['tl', 'tr']] },
    rope: { name: 'Rope and hook', kind: 'rope', hand: 'R', mass: 1.2, holster: 'hip', thick: 0.008, tip: 'hook', aim: [0, 0, 1], up: [0, 1, 0], range: 14, links: 10, linkLen: 0.12,
      joints: [['grip', null, [0, 0, 0], 0.014], ['hook', null, [0, 0, 0], 0.02], ['prongA', 'hook', [0.05, 0, 0.04], 0.01], ['prongB', 'hook', [-0.05, 0, 0.04], 0.01], ['prongC', 'hook', [0, 0.05, 0.04], 0.01]] },
    flashlight: { name: 'Flashlight', kind: 'light', hand: 'R', mass: 0.4, holster: 'hip', thick: 0.014, tip: 'lens', aim: [0, 0, 1], up: [0, 1, 0],
      joints: [['tail', null, [0, 0, -0.07], 0.015], ['grip', null, [0, 0, 0], 0.015], ['head', 'grip', [0, 0, 0.12], 0.022], ['lens', 'head', [0, 0, 0.04], 0.026]], bonePairs: [['tail', 'grip']] },
    phone: { name: 'Phone', kind: 'phone', hand: 'R', mass: 0.2, holster: 'pocket', thick: 0.006, tip: 'lens', aim: [-1, 0, 0], up: [0, 0, 1],
      joints: [['grip', null, [0, 0, 0], 0.008], ['c1', 'grip', [0, 0.0, 0.08], 0.008], ['c2', 'grip', [0, 0, -0.07], 0.008], ['c3', 'c1', [0, 0.07, 0], 0.008], ['c4', 'c2', [0, 0.07, 0], 0.008], ['lens', 'c1', [-0.006, 0.015, -0.015], 0.006]],
      bonePairs: [['c3', 'c4']] },
    chain: { name: 'Chain', kind: 'chain', hand: 'R', mass: 1.4, holster: 'hip', thick: 0.008, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 12, linkLen: 0.085, linkR: 0.014,
      joints: [['grip', null, [0, 0, 0], 0.016], ['ring', 'grip', [0, 0, 0.05], 0.014]] },
    nunchucks: { name: 'Nunchucks', kind: 'chain', hand: 'R', mass: 0.7, holster: 'hip', thick: 0.014, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 3, linkLen: 0.04, linkR: 0.01, stick: 0.3,
      joints: [['butt', null, [0, 0, -0.08], 0.017], ['grip', null, [0, 0, 0], 0.015], ['ring', 'grip', [0, 0, 0.22], 0.015]], bonePairs: [['butt', 'grip']] },
    whip: { name: 'Cable whip', kind: 'chain', hand: 'R', mass: 0.8, holster: 'hip', thick: 0.012, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 18, linkLen: 0.15, linkR: 0.008, lash: true,
      joints: [['grip', null, [0, 0, 0], 0.016], ['ring', 'grip', [0, 0, 0.18], 0.014]] }
  };
  const ITEMS = { list: [], world: [], carried: [], hand: null, act: null, aim: 0, aiming: false, guard: 0, combo: 0, comboT: 0, cd: 0, shots: [], hooks: [], pile: null,
    useFns: [], flash: 0, light: null, grapple: null, stow: false };
  const vI = new T.Vector3(), vJ = new T.Vector3(), vK = new T.Vector3(), qI = new T.Quaternion(), qJ = new T.Quaternion(), mI = new T.Matrix4(), mJ = new T.Matrix4();

  // ---------- building an item's skeleton
  function placeBone(mesh, a, b, r) {   // a bone mesh from a to b (vectors in the same space)
    const d = vI.subVectors(b, a), len = d.length();
    mesh.visible = len > 1e-4;
    if (!mesh.visible) return;
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(UPV, d.multiplyScalar(1 / len));
    mesh.scale.set(r, len, r);
  }
  function makeItem(type) {
    const def = ITEM_TYPES[type];
    if (!def) throw new Error('kit item: ' + Object.keys(ITEM_TYPES).join(', '));
    const root = new T.Group(), J = {}, bones = [];
    root.name = 'item:' + type;
    for (const [name, parent, pos, r] of def.joints) {
      const g = new T.Group(); g.name = name; g.position.set(...pos); g.userData.rest = g.position.clone();
      (parent ? J[parent] : root).add(g); J[name] = g;
      const ball = new T.Mesh(IGEO.ball, ITEM_MAT.joint); ball.scale.setScalar(r); ball.castShadow = true; g.add(ball);
      if (parent) { const b = new T.Mesh(IGEO.bone, ITEM_MAT.bone); b.castShadow = true; J[parent].add(b); bones.push({ mesh: b, a: J[parent], b: g, local: true }); }
    }
    for (const [a, b] of def.bonePairs || []) { const m = new T.Mesh(IGEO.bone, ITEM_MAT.bone); m.castShadow = true; root.add(m); bones.push({ mesh: m, a: J[a], b: J[b] }); }
    const strings = (def.strings || []).map(([a, b]) => { const m = new T.Mesh(IGEO.bone, ITEM_MAT.string); root.add(m); return { mesh: m, a: J[a], b: J[b] }; });
    const it = { type, def, root, J, bones, strings, state: 'world', pos: new T.Vector3(), vel: new T.Vector3(), spin: new T.Vector3(), rot: new T.Euler(0, 0, 0, 'YXZ'),
      grounded: false, ext: def.telescope ? 0 : 1, draw: 0, light: false, cd: 0, id: ITEMS.list.length };
    if (def.kind === 'chain' || def.kind === 'rope') makeChain(it);
    scene.add(root);
    ITEMS.list.push(it);
    refreshItem(it);
    return it;
  }
  // Bones follow their joints (the baton telescopes, the bow string moves with the nock).
  function refreshItem(it) {
    it.root.updateMatrixWorld(true);
    if (it.def.telescope) {   // segments slide inside each other
      const e = 0.18 + 0.82 * it.ext;
      for (const n of it.def.telescope) it.J[n].position.copy(it.J[n].userData.rest).multiplyScalar(e);
    }
    for (const b of it.bones) {
      if (b.local) placeBone(b.mesh, vJ.set(0, 0, 0), b.b.position, it.def.thick);
      else placeBone(b.mesh, b.a.getWorldPosition(vJ).applyMatrix4(mI.copy(it.root.matrixWorld).invert()), b.b.getWorldPosition(vK).applyMatrix4(mI), it.def.thick);
    }
    for (const s of it.strings) {
      it.root.updateMatrixWorld(true);
      mI.copy(it.root.matrixWorld).invert();
      placeBone(s.mesh, s.a.getWorldPosition(vJ).applyMatrix4(mI), s.b.getWorldPosition(vK).applyMatrix4(mI), 0.003);
    }
  }
  // ---------- chains (chain, nunchucks, whip, rope): links on verlet physics, pinned to the ring joint
  function makeChain(it) {
    const d = it.def, n = d.links + (d.stick ? 2 : 0) + 1;
    it.pts = []; it.prev = [];
    for (let i = 0; i < n; i++) { it.pts.push(new T.Vector3(0, -100, 0)); it.prev.push(new T.Vector3(0, -100, 0)); }
    it.lens = [];
    for (let i = 0; i < n - 1; i++) it.lens.push(d.stick && i >= n - 3 ? (i === n - 2 ? d.stick : d.linkLen) : d.linkLen);
    if (d.stick) it.lens[n - 2] = d.stick;   // the last segment is the second nunchuck stick
    it.cg = new T.Group(); it.cg.userData.dynamic = true; scene.add(it.cg);
    it.cBalls = it.pts.map((p, i) => { const m = new T.Mesh(IGEO.ball, ITEM_MAT.joint); m.scale.setScalar(i === n - 1 ? (d.stick ? 0.017 : d.linkR * 1.6) : d.linkR); m.castShadow = true; it.cg.add(m); return m; });
    it.cBones = it.lens.map((l, i) => { const m = new T.Mesh(IGEO.bone, ITEM_MAT.bone); m.castShadow = true; it.cg.add(m); return m; });
    it.settled = false;
  }
  function chainAnchor(it, out) { return (it.J.ring || it.J.hook || it.J.grip).getWorldPosition(out); }
  function stepChain(it, dt, opts) {
    const P0 = chainAnchor(it, vK), n = it.pts.length;
    if (!it.settled || it.pts[0].y < -50) { for (let i = 0; i < n; i++) { it.pts[i].set(P0.x, P0.y - i * 0.05, P0.z); it.prev[i].copy(it.pts[i]); } it.settled = true; }
    const g = 9.8 * dt * dt, damping = 0.985;
    for (let i = 1; i < n; i++) {
      const p = it.pts[i], q = it.prev[i], vx = (p.x - q.x) * damping, vy = (p.y - q.y) * damping, vz = (p.z - q.z) * damping;
      q.copy(p); p.x += vx; p.y += vy - g; p.z += vz;
    }
    if (opts && opts.whirl) {   // spun overhead: the links pulled round in a flat circle
      const R = it.lens.reduce((a, b) => a + b, 0) * 0.9, ang = opts.whirl;
      for (let i = 1; i < n; i++) {
        const f = i / (n - 1), a = ang - f * 0.9;
        vJ.set(P0.x + Math.cos(a) * R * f, P0.y + 0.05 * f, P0.z + Math.sin(a) * R * f);
        it.pts[i].lerp(vJ, 0.35);
      }
    }
    it.prev[0].copy(it.pts[0]); it.pts[0].copy(P0);
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < n - 1; i++) {
        const a = it.pts[i], b = it.pts[i + 1], d = vJ.subVectors(b, a), l = d.length() || 1e-6, diff = (l - it.lens[i]) / l;
        if (i === 0) b.addScaledVector(d, -diff);
        else { a.addScaledVector(d, diff * 0.5); b.addScaledVector(d, -diff * 0.5); }
      }
    }
    // the floor and walls stop the links
    for (let i = 1; i < n; i++) {
      const p = it.pts[i];
      const gy = groundBelow({ pos: p }, 0, 0.3) + 0.012;
      if (p.y < gy) { p.y = gy; it.prev[i].x = lerp(it.prev[i].x, p.x, 0.3); it.prev[i].z = lerp(it.prev[i].z, p.z, 0.3); }
      if (insideSolid(p.x, p.y, p.z)) { p.x = it.prev[i].x; p.z = it.prev[i].z; }
    }
    drawChain(it);
  }
  function drawChain(it) {
    const n = it.pts.length;
    for (let i = 0; i < n; i++) it.cBalls[i].position.copy(it.pts[i]);
    for (let i = 0; i < n - 1; i++) placeBone(it.cBones[i], it.pts[i], it.pts[i + 1], it.def.stick && i === n - 2 ? 0.014 : it.def.thick * 0.6);
  }
  const chainTipSpeed = (it, dt) => it.pts ? vJ.subVectors(it.pts[it.pts.length - 1], it.prev[it.pts.length - 1]).length() / Math.max(dt, 1e-4) : 0;

  // ---------- where items sit: hand, holster, world
  // Holsters, in their joint's frame (x her left, y up, z forward): where the item's middle (back) or grip (hips,
  // pocket) sits, which way its long axis runs and which way its flat side faces.
  const HOLSTER = {
    back0: { joint: 'spine3', at: [0.0, 0.0, -0.17], long: [0.5, -1, 0], face: [0, 0, -1], centre: true },
    back1: { joint: 'spine3', at: [0.0, 0.0, -0.21], long: [-0.5, -1, 0], face: [0, 0, -1], centre: true },
    hipR: { joint: 'pelvisSideR', at: [-0.11, 0.02, 0.01], long: [0, -1, 0.3], face: [-1, 0, 0] },
    hipL: { joint: 'pelvisSideL', at: [0.11, 0.02, 0.01], long: [0, -1, 0.3], face: [1, 0, 0] },
    pocket: { joint: 'pelvisSideR', at: [-0.09, -0.06, 0.07], long: [0, -1, 0], face: [0, 0, 1] }
  };
  const itemLong = (d) => d.long || (d.kind === 'gun' ? [0, -1, 0] : [0, 0, 1]);
  const itemFace = (d) => d.face || (d.kind === 'shield' || d.kind === 'phone' ? [1, 0, 0] : d.kind === 'gun' ? [0, 0, 1] : [0, 1, 0]);
  function itemMid(it) {   // the middle of the item along its long axis, in its own frame
    const L = new T.Vector3(...itemLong(it.def)).normalize();
    let lo = Infinity, hi = -Infinity;
    it.root.updateMatrixWorld(true);
    const inv = it.root.matrixWorld.clone().invert();
    for (const j of Object.values(it.J)) { const d = j.getWorldPosition(new T.Vector3()).applyMatrix4(inv).dot(L); lo = Math.min(lo, d); hi = Math.max(hi, d); }
    return L.multiplyScalar((lo + hi) / 2);
  }
  function basisQuat(a, b, A, B) {   // the turn taking local axes a, b onto A, B
    a = new T.Vector3(...a).normalize(); b = new T.Vector3(...b); b.sub(a.clone().multiplyScalar(b.dot(a))).normalize();
    A = new T.Vector3(...A).normalize(); B = new T.Vector3(...B); B.sub(A.clone().multiplyScalar(B.dot(A))).normalize();
    const L = new T.Matrix4().makeBasis(a, b, a.clone().cross(b)), W = new T.Matrix4().makeBasis(A, B, A.clone().cross(B));
    return new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose()));
  }
  function holsterSlot(it) {   // the slot this item would take among what she carries
    const h = it.def.holster;
    if (h === 'pocket') return 'pocket';
    const used = ITEMS.carried.filter((o) => o !== it && o.slot).map((o) => o.slot);
    if (h === 'back') { if (!used.includes('back0')) return 'back0'; if (!used.includes('back1')) return 'back1'; }
    if (!used.includes('hipR')) return 'hipR';
    if (!used.includes('hipL')) return 'hipL';
    if (!used.includes('back0')) return 'back0';
    if (!used.includes('back1')) return 'back1';
    return null;
  }
  function seat(it, where) {   // parent the item's skeleton to her hand or a holster
    it.root.scale.setScalar(1 / RIG_SCALE);
    if (where === 'hand') {
      nodes['hand' + it.def.hand].add(it.root);
      it.root.position.set(0, -0.05, 0.01); it.root.quaternion.identity();
      return;
    }
    const h = HOLSTER[where] || HOLSTER.back1;
    const mid = h.centre ? (it.mid || (it.mid = itemMid(it))) : new T.Vector3();
    nodes[h.joint].add(it.root);
    it.root.quaternion.copy(basisQuat(itemLong(it.def), itemFace(it.def), h.long, h.face));
    it.root.position.set(...h.at).sub(mid.clone().applyQuaternion(it.root.quaternion).multiplyScalar(1 / RIG_SCALE));
  }
  function inHand(it) { return ITEMS.hand === it; }
  function setHand(it) {   // draw an item (or null: empty hands), holstering what she held
    const old = ITEMS.hand;
    if (old === it) return;
    if (old) { old.slot = holsterSlot(old) || 'back1'; seat(old, old.slot); old.state = 'holster'; if (old.def.telescope) old.extT = 0; if (old.light) setLight(old, false); }
    ITEMS.hand = it; ITEMS.act = null; ITEMS.combo = 0; ITEMS.draw = 0;
    if (it) { it.slot = null; it.state = 'hand'; seat(it, 'hand'); sfx(it.def.telescope ? 'snap' : 'grab', 0.6); if (it.def.telescope) sfx('clack', 0.8); }
    refreshItemUI();
  }
  function cycleItem() {
    const order = [null, ...ITEMS.carried];
    const i = order.indexOf(ITEMS.hand);
    setHand(order[(i + 1) % order.length]);
    toast(ITEMS.hand ? ITEMS.hand.def.name : 'Hands free');
  }
  function pickUpItem(it) {
    if (ITEMS.carried.includes(it)) return;
    if (!holsterSlot(it) && ITEMS.hand) dropItem(ITEMS.hand, false);   // no room: swap it for what she holds
    ITEMS.carried.push(it); it.vel.set(0, 0, 0);
    ITEMS.world.splice(ITEMS.world.indexOf(it), 1);
    setHand(it);
    toast(it.def.name);
    sfx('grab');
    for (const f of ITEMS.useFns) f({ item: it.type, action: 'pickup', hits: [] });
    EVT.emit('pickup', it.type);
  }
  function toWorld(it) {   // out of her hands into the level, keeping where it is
    it.root.updateMatrixWorld(true);
    it.root.getWorldPosition(it.pos);
    const q = it.root.getWorldQuaternion(qI);
    it.rot.setFromQuaternion(q, 'YXZ');
    scene.add(it.root); it.root.scale.setScalar(1);
    it.root.position.copy(it.pos); it.root.quaternion.copy(q);
    const i = ITEMS.carried.indexOf(it);
    if (i >= 0) ITEMS.carried.splice(i, 1);
    if (ITEMS.hand === it) { ITEMS.hand = null; ITEMS.act = null; }
    it.slot = null; it.state = 'world'; it.grounded = false; it.flying = false; it.thrower = null;
    if (!ITEMS.world.includes(it)) ITEMS.world.push(it);
    if (it.light) setLight(it, false);
    refreshItemUI();
  }
  function dropItem(it, scatter) {
    toWorld(it);
    it.vel.set(P.vel.x * 0.5 + (scatter ? (Math.random() - 0.5) * 3 : 0), scatter ? 2 + Math.random() : 0.5, P.vel.z * 0.5 + (scatter ? (Math.random() - 0.5) * 3 : 0));
    it.spin.set(Math.random() * 4 - 2, Math.random() * 4 - 2, Math.random() * 4 - 2);
  }
  // Placed in the level by a game: kit.item(type, x, y, z).
  function placeItem(type, x, y, z, yaw) {
    const it = makeItem(type);
    it.pos.set(x, y, z); it.rot.set(0, yaw || 0, 0);
    it.home = it.pos.clone(); it.homeYaw = yaw || 0;   // R puts it back here
    ITEMS.world.push(it);
    settleItem(it);
    return it;
  }
  ITEMS.useKey = true;
  const itemMaterial = (it) => it.def.material || (/bat|bow|slingshot|nunchucks/.test(it.type) ? 'wood' : 'metal');
  function itemLift(it) {   // the thickest joint, so it rests on the floor rather than in it
    let r = 0.01;
    for (const [, , , rad] of it.def.joints) r = Math.max(r, rad);
    return r;
  }
  function settleItem(it) {   // lying flat on whatever is below
    const g = groundBelow({ pos: vJ.set(it.pos.x, it.pos.y + 0.3, it.pos.z) }, 0, 0.6);
    it.pos.y = g + 0.03; it.grounded = true; it.vel.set(0, 0, 0); it.spin.set(0, 0, 0);
    const yaw = it.rot.y;
    it.root.quaternion.copy(new T.Quaternion().setFromAxisAngle(UPV, yaw).multiply(basisQuat(itemLong(it.def), itemFace(it.def), [0, 0, 1], [0, 1, 0])));
    it.rot.setFromQuaternion(it.root.quaternion, 'YXZ');
    it.pos.y = g + itemLift(it);
    it.root.position.copy(it.pos);
  }
  function nearestItem(maxD) {
    let best = null, bd = maxD;
    for (const it of ITEMS.world) {
      if (it.flying) continue;
      const d = Math.hypot(it.pos.x - P.pos.x, it.pos.z - P.pos.z);
      if (d < bd && Math.abs(it.pos.y - P.pos.y) < 1.5) { bd = d; best = it; }
    }
    return best ? { it: best, d: bd } : null;
  }

  // ---------- targets and hits
  const itemTargets = () => {
    const L = snareTargets();
    for (const tp of TOPPLE) if (tp.state === 'up') L.push({ kind: 'topple', o: tp, pos: tp.base, r: 0.2, h: tp.h || 1 });
    if (MOD.dog && !DOG.aboard) L.push({ kind: 'dog', o: DOG, pos: DOG.pos, r: 0.3, h: 0.55 });
    L.push(...breakTargets(), ...LK.switches.map((s) => ({ kind: 'switch', o: s, pos: s.pos, r: 0.25, h: 1.2 })));
    return L;
  };
  function segPointDist(a, b, p) {
    const ab = vJ.subVectors(b, a), t = clamp(vK.subVectors(p, a).dot(ab) / Math.max(ab.lengthSq(), 1e-8), 0, 1);
    return vK.copy(a).addScaledVector(ab, t).distanceTo(p);
  }
  // A hit on one target with a push (m/s for something of 1 kg) and how stunning it is.
  function itemHit(t, dir, force, opts) {
    opts = opts || {};
    const o = t.o;
    if (t.kind === 'ped') {
      const k = Math.min(1.6, force / 6);
      knockPed(o, dir.x * 4 * k, 2 + 2 * k, dir.z * 4 * k);
      if (o.tech && opts.daze) o.tech.dazzle = Math.max(o.tech.dazzle || 0, opts.daze);
    } else if (t.kind === 'drone') droneBreak(o);
    else if (t.kind === 'prop') {
      const v = force / Math.max(0.3, o.k.mass);
      o.vel.x += dir.x * v; o.vel.z += dir.z * v; o.vel.y += Math.min(4, v * 0.35);
      if ('grounded' in o) o.grounded = false;
    } else if (t.kind === 'critter') {
      if (opts.stun) o.snare = Math.max(o.snare || 0, opts.stun);
      const v = force / Math.max(0.3, o.cfg.mass || 1);
      o.vel.set(dir.x * v, Math.min(5, 1.5 + v * 0.3), dir.z * v);
      o.grounded = false; if (o.state === 'wall') { o.state = 'land'; o.wall = null; }
    } else if (t.kind === 'topple') toppleStart(o, dir.x, dir.z, Math.min(6, force * 0.6));
    else if (t.kind === 'dog') { o.vel.y = 4; bark(); }
    else if (t.kind === 'breakable') { damageBreakable(o, force, P.pos); return; }
    else if (t.kind === 'switch') { flipSwitch(o); return; }
    else if (t.kind === 'car') { sfx('clang', 1); return; }
    sfx(opts.sound || 'thunk', clamp(force / 8, 0.3, 1), t.pos);
    impactSound(t.pos, force, t.kind === 'ped' ? 60 : 5, t.kind === 'ped' || t.kind === 'critter' || t.kind === 'dog' ? 'body' : t.kind === 'drone' || t.kind === 'car' ? 'metal' : 'wood');
  }

  // ---------- her body frame, aim and reaching
  function bodyPoint(r, u, f, out) {   // her right, up, forward from her feet, scaled to her height
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), k = HERO_K;
    return out.set(P.pos.x + (-fz * r + fx * f) * k, P.visY + u * k, P.pos.z + (fx * r + fz * f) * k);
  }
  function bodyDir(r, u, f, out) { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); return out.set(-fz * r + fx * f, u, fx * r + fz * f).normalize(); }
  const aimRay = { o: new T.Vector3(), d: new T.Vector3(), point: new T.Vector3(), target: null };
  function updateAimRay() {   // from the camera through the screen's centre, past her, to the first thing in the way
    camera.getWorldDirection(aimRay.d);
    aimRay.o.copy(camera.position);
    const start = Math.max(0, vJ.set(P.pos.x, P.visY + 1.3, P.pos.z).sub(aimRay.o).dot(aimRay.d));
    aimRay.target = null;
    let hitD = 40;
    for (let d = start + 0.3; d < 40; d += 0.25) {
      const x = aimRay.o.x + aimRay.d.x * d, y = aimRay.o.y + aimRay.d.y * d, z = aimRay.o.z + aimRay.d.z * d;
      if (y < groundBelow({ pos: vJ.set(x, y, z) }, 0, 0) - 0.01 || insideSolid(x, y, z)) { hitD = d; break; }
    }
    aimRay.point.copy(aimRay.o).addScaledVector(aimRay.d, hitD);
    let bestD = hitD;
    for (const t of itemTargets()) {   // something close to the line wins
      vJ.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z);
      const along = vJ.clone().sub(aimRay.o).dot(aimRay.d);
      if (along < start || along > bestD) continue;
      const off = vK.copy(aimRay.o).addScaledVector(aimRay.d, along).distanceTo(vJ);
      if (off < t.r + 0.35 + along * 0.015) { bestD = along; aimRay.target = t; aimRay.point.copy(vJ); }
    }
  }
  // Reach: turn shoulder and elbow so the hand lands on a point (a few rounds of cyclic coordinate descent).
  function reachHand(S, target, w) {
    if (w <= 0.001) return;
    const chain = [nodes['elbow' + S], nodes['shoulder' + S]], eff = nodes['hand' + S];
    const before = chain.map((j) => j.quaternion.clone());
    for (let k = 0; k < 6; k++) {
      for (const j of chain) {
        j.updateMatrixWorld(true);
        const jp = j.getWorldPosition(vI), ep = eff.getWorldPosition(vJ.clone());
        const a = ep.sub(jp).normalize(), b = vK.subVectors(target, jp).normalize();
        if (a.dot(b) > 0.9999) continue;
        const dq = qI.setFromUnitVectors(a, b);
        const wq = j.getWorldQuaternion(qJ.clone());
        const pq = j.parent.getWorldQuaternion(new T.Quaternion()).invert();
        j.quaternion.copy(pq.multiply(dq.multiply(wq)));
      }
    }
    if (w < 1) chain.forEach((j, i) => j.quaternion.copy(before[i].slerp(j.quaternion.clone(), w)));
    chain[1].updateMatrixWorld(true);
  }
  // Turn the wrist so the item's aim axis points along dir, with its up axis as near world up (or `upW`) as it goes.
  function aimItem(it, dirW, upW, w) {
    if (w <= 0.001) return;
    const wrist = nodes['wrist' + it.def.hand];
    wrist.parent.updateMatrixWorld(true);
    const a = vI.set(...it.def.aim).normalize(), u0 = vJ.set(...it.def.up);
    const u = u0.sub(a.clone().multiplyScalar(u0.dot(a))).normalize();
    const L = mI.makeBasis(a, u, a.clone().cross(u));
    const D = dirW.clone().normalize(), U0 = (upW || UPV).clone();
    let U = U0.sub(D.clone().multiplyScalar(U0.dot(D)));
    if (U.lengthSq() < 1e-6) U = bodyDir(0, 0, 1, new T.Vector3());
    U.normalize();
    const W = mJ.makeBasis(D, U, D.clone().cross(U));
    const itemQ = new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose()));   // item world rotation wanted
    const seatQ = it.root.quaternion, handQ = nodes['hand' + it.def.hand].quaternion;   // item in hand, hand on wrist
    const wristW = itemQ.multiply(seatQ.clone().invert()).multiply(handQ.clone().invert());
    const want = wrist.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(wristW);
    wrist.quaternion.slerp(want, w);
    wrist.updateMatrixWorld(true);
  }

  // ---------- poses: keyframes of hand position and item direction in her body frame
  const K = (hand, dir, twist, up) => ({ hand, dir, twist: twist || 0, up: up || null });
  const MELEE = {
    idle: K([0.2, 0.86, 0.16], [0.05, -0.25, 1]),
    guard: K([0.1, 1.28, 0.34], [-0.65, 0.75, 0.2], -0.15),
    swingA: [K([0.42, 1.38, -0.02], [0.65, 0.55, -0.5], 0.55), K([0.05, 1.18, 0.52], [0, 0.05, 1], 0), K([-0.32, 1.02, 0.3], [-0.95, -0.15, 0.25], -0.6)],
    swingB: [K([-0.22, 1.3, 0.12], [-0.8, 0.35, -0.35], -0.5), K([0.12, 1.18, 0.52], [0.2, 0.05, 1], 0), K([0.48, 1.06, 0.12], [0.95, -0.1, 0.05], 0.55)],
    over: [K([0.12, 1.78, -0.04], [0, 0.6, -0.8], 0.15), K([0.05, 1.2, 0.5], [0, -0.1, 1], 0), K([0.04, 0.78, 0.4], [0, -0.92, 0.35], -0.05)],
    bash: [K([-0.05, 1.2, 0.18], [0, 0, 1], 0.3), K([-0.02, 1.22, 0.62], [0, 0, 1], -0.2), K([-0.04, 1.2, 0.42], [0, 0, 1], 0)]
  };
  const lerp3 = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  function keyAt(keys, f, from) {   // three keys: wind-up, strike, follow-through; f 0..1
    from = from || keys[0];
    if (f < 0.4) { const g = smooth(f / 0.4); return K(lerp3(from.hand, keys[0].hand, g), lerp3(from.dir, keys[0].dir, g), lerp(from.twist, keys[0].twist, g)); }
    if (f < 0.6) { const g = smooth((f - 0.4) / 0.2); return K(lerp3(keys[0].hand, keys[1].hand, g), lerp3(keys[0].dir, keys[1].dir, g), lerp(keys[0].twist, keys[1].twist, g)); }
    const g = smooth((f - 0.6) / 0.4); return K(lerp3(keys[1].hand, keys[2].hand, g), lerp3(keys[1].dir, keys[2].dir, g), lerp(keys[1].twist, keys[2].twist, g));
  }
  const mirror = (k) => K([-k.hand[0], k.hand[1], k.hand[2]], [-k.dir[0], k.dir[1], k.dir[2]], -k.twist, k.up);
  const busyBody = () => P.climb || P.hang || P.pole || P.bar || P.swim || P.zip || P.mantle || riding || RD.on || P.carry || P.tailHang ||
    (P.act && /^(roll|flip|slide|bonk|netted|wallcatch|stumble|dazed|vault)$/.test(P.act.type));
  function holdPose() {   // where the hand and item should be this frame, or null to leave the arm alone
    const it = ITEMS.hand, d = it.def, a = ITEMS.act, g = ITEMS.guard;
    if (a && a.keys) return keyAt(a.keys, a.t / a.dur, a.from);
    if (d.kind === 'bow' || d.kind === 'gun' || d.kind === 'light' || d.kind === 'rope') {
      if (ITEMS.aim > 0.05) return null;   // aiming: handled by the aim solver
      if (d.kind === 'bow') return K([0.22, 0.92, 0.12], [0, -0.25, 1]);
      return K([0.2, 0.92, 0.2], [0, -0.35, 1]);
    }
    if (d.kind === 'shield') return g > 0.05 ? K(lerp3([-0.24, 0.98, 0.1], [-0.06, 1.24, 0.42], g), lerp3([-1, 0, 0.3], [0, 0, 1], g), -0.2 * g) : K([-0.24, 0.98, 0.1], [-1, 0, 0.3]);
    if (d.kind === 'phone') return ITEMS.aim > 0.05 ? K(lerp3([0.12, 1.05, 0.25], [0.05, 1.5, 0.36], ITEMS.aim), [0, 0, 1]) : K([0.12, 1.05, 0.25], [0, 0.4, 1]);
    if (d.kind === 'chain') return ITEMS.aim > 0.05 ? K([0.12, 1.85, 0.05], [0, 1, 0.1]) : K([0.2, 0.9, 0.14], [0.05, -0.5, 1]);
    return g > 0.05 ? K(lerp3(MELEE.idle.hand, MELEE.guard.hand, g), lerp3(MELEE.idle.dir, MELEE.guard.dir, g), MELEE.guard.twist * g) : MELEE.idle;
  }
  function poseItem(dt, t) {
    const it = ITEMS.hand;
    if (!it || ITEMS.stow) return;
    const d = it.def, S = d.hand, O = S === 'R' ? 'L' : 'R';
    rig.updateMatrixWorld(true);
    const target = new T.Vector3(), dirW = new T.Vector3();
    let key = holdPose();
    if (key) {
      if (S === 'L' && d.kind !== 'shield') key = mirror(key);
      // body twist into the swing
      if (key.twist) for (let i = 1; i <= 4; i++) nodes['spine' + i].rotation.y += key.twist * 0.18;
      rig.updateMatrixWorld(true);
      bodyPoint(...key.hand, target); bodyDir(...key.dir, dirW);
      reachHand(S, target, 1);
      aimItem(it, dirW, d.kind === 'shield' ? null : bodyDir(0, 1, 0, new T.Vector3()), 1);
    } else {   // aiming a bow, slingshot, taser, flashlight or hook along the aim ray
      const sh = nodes['shoulder' + S].getWorldPosition(new T.Vector3());
      dirW.subVectors(aimRay.point, sh).normalize();
      for (let i = 1; i <= 4; i++) nodes['spine' + i].rotation.y += (S === 'L' ? 0.12 : -0.05) * ITEMS.aim;
      rig.updateMatrixWorld(true);
      target.copy(sh).addScaledVector(dirW, (d.kind === 'bow' ? 0.56 : 0.5) * HERO_K);
      reachHand(S, target, ITEMS.aim);
      aimItem(it, dirW, null, ITEMS.aim);
    }
    curlFingers(S, S === 'L' ? 1 : -1, d.kind === 'phone' ? 0.6 : 1.1);
    // the other hand: on the second grip, the string, or steadying the gun
    it.root.updateMatrixWorld(true);
    let off = null;
    if (d.grip2 && !(ITEMS.act && ITEMS.act.oneHand)) off = it.J[d.grip2].getWorldPosition(new T.Vector3());
    if (d.kind === 'bow' && ITEMS.aim > 0.05) off = (it.J.riser || it.J.yoke).getWorldPosition(new T.Vector3()).addScaledVector(dirW, -(0.14 + 0.5 * ITEMS.draw) * HERO_K).add(vK.set(0, 0.04, 0));
    if (d.kind === 'gun' && ITEMS.aim > 0.3) off = it.J.grip.getWorldPosition(new T.Vector3()).add(bodyDir(0, -0.4, -0.2, new T.Vector3()).multiplyScalar(0.05));
    if (off) { reachHand(O, off, d.kind === 'bow' ? 1 : 0.9); curlFingers(O, O === 'L' ? 1 : -1, 1); }
    // moving parts
    if (d.telescope) { it.ext = damp(it.ext, 1, 14, dt); }
    if (d.kind === 'bow') {
      const pull = ITEMS.aim > 0.05 ? ITEMS.draw : 0;
      for (const [n, s] of d.flex || []) it.J[n].rotation.x = -s * 0.28 * pull;
      const nock = it.J[d.tip];
      if (pull > 0.01) {
        const hand = nodes['hand' + O].getWorldPosition(new T.Vector3());
        it.root.updateMatrixWorld(true);
        const want = nock.parent.worldToLocal(hand);
        nock.position.copy(nock.userData.rest.clone().lerp(want, clamp(pull * 1.6, 0, 1)));
      } else nock.position.copy(nock.userData.rest);
    }
    refreshItem(it);
  }
  // Holstered items' moving parts rest (the baton collapses).
  function restHolstered(dt) {
    for (const it of ITEMS.carried) if (it !== ITEMS.hand || ITEMS.stow) {
      if (it.def.telescope && it.ext > 0.001) { it.ext = damp(it.ext, 0, 14, dt); refreshItem(it); }
      const nk = it.def.kind === 'bow' && it.J[it.def.tip];
      if (nk && nk.position.distanceToSquared(nk.userData.rest) > 1e-8) { nk.position.copy(nk.userData.rest); for (const [n] of it.def.flex || []) it.J[n].rotation.x = 0; refreshItem(it); }
    }
  }

  // ---------- using items
  function strike(kind) {   // a melee swing: light (combo of three) or heavy from guard
    const it = ITEMS.hand, m = it.def.mass, slow = Math.sqrt(Math.max(0.5, m));
    let keys, dur;
    if (kind === 'bash') { keys = MELEE.bash; dur = 0.45; }
    else if (kind === 'heavy') { keys = MELEE.over; dur = 0.75 * slow; }
    else { keys = [MELEE.swingA, MELEE.swingB, MELEE.over][ITEMS.combo % 3]; dur = 0.38 * slow; ITEMS.combo++; ITEMS.comboT = 0.9; }
    ITEMS.act = { type: 'swing', kind, keys, from: kind === 'bash' ? null : ITEMS.guard > 0.5 ? MELEE.guard : MELEE.idle, t: 0, dur, hit: new Set(), heavy: kind === 'heavy', blocked: false, oneHand: it.def.grip2 && kind !== 'heavy' && keys !== MELEE.over };
    sfx('whoosh', clamp(0.4 + m * 0.2, 0.4, 1));
  }
  function swingHits(dt) {   // during the strike window, the grip-to-tip line sweeps the targets
    const a = ITEMS.act, it = ITEMS.hand, d = it.def;
    const f = a.t / a.dur;
    if (f < 0.36 || f > 0.72 || a.blocked) return;
    it.root.updateMatrixWorld(true);
    let A, B;
    if (d.kind === 'chain') { A = it.pts[Math.floor(it.pts.length / 2)].clone(); B = it.pts[it.pts.length - 1].clone(); }
    else { A = it.J.grip.getWorldPosition(new T.Vector3()); B = (d.tip ? it.J[d.tip] : it.J.grip).getWorldPosition(new T.Vector3()); }
    if (d.kind === 'shield') { A = bodyPoint(0, 0.9, 0.45, new T.Vector3()); B = bodyPoint(0, 1.6, 0.6, new T.Vector3()); }
    // the tip meets a wall: a jarring stop
    if (d.kind !== 'chain' && insideSolid(B.x, B.y, B.z)) {
      a.blocked = true; sfx('clang', 0.9); cam.shake = Math.max(cam.shake, 0.12 + d.mass * 0.03);
      a.t = Math.min(a.t, a.dur * 0.62); a.dur = a.t + 0.18;
      SPARKS.push({ pos: B.clone(), t: 0 });
      return;
    }
    const fwd = bodyDir(0, 0, 1, new T.Vector3()), force = (a.heavy ? 9 : 5.5) * Math.sqrt(d.mass) + (d.kind === 'chain' ? chainTipSpeed(it, dt) * 0.4 : 0), hits = [];
    for (const t of itemTargets()) {
      if (a.hit.has(t.o)) continue;
      vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
      const c = vJ.clone();
      if (segPointDist(A, B, c) > t.r + Math.max(0.2, t.h * 0.4)) continue;
      a.hit.add(t.o);
      itemHit(t, fwd, d.kind === 'shield' ? 8 : force, { sound: a.heavy ? 'crack' : 'thunk', daze: a.heavy ? 2 : 0 });
      hits.push(t.kind);
      cam.shake = Math.max(cam.shake, a.heavy ? 0.2 : 0.08);
    }
    if (hits.length) for (const fn of ITEMS.useFns) fn({ item: it.type, action: a.kind, hits });
  }
  function fireShot(kind) {   // an arrow, a stone or taser prongs, from the item's tip toward the aim point
    const it = ITEMS.hand, d = it.def;
    it.root.updateMatrixWorld(true);
    const from = (d.kind === 'gun' ? it.J.muzzle : it.J[d.tip]).getWorldPosition(new T.Vector3());
    if (d.kind === 'bow') from.copy((it.J.riser || it.J.yoke).getWorldPosition(new T.Vector3()));
    if (!ITEMS.aiming) {   // a quick shot at whatever is in front (auto-aim like the powers)
      const t = snareAim();
      aimRay.target = t;
      if (t) aimRay.point.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z); else bodyPoint(0, 1.3, 12, aimRay.point);
    }
    const dir = vJ.subVectors(aimRay.point, from).normalize();
    if (kind === 'prongs') {
      ITEMS.shots.push({ kind, pos: from.clone(), from: from.clone(), vel: dir.clone().multiplyScalar(40), t: 0, life: 1.4, range: d.range, item: it, wire: true, stuck: null });
      sfx('click', 1); sfx('hiss', 0.6);
      return;
    }
    const sp = d.power * (ITEMS.aiming ? 0.35 + 0.65 * ITEMS.draw : 0.6);
    const shot = { kind: d.ammo || 'arrow', pos: from.clone(), vel: dir.clone().multiplyScalar(sp), t: 0, life: 9, item: it, stuck: null };
    const g = new T.Group();
    const n = shot.kind === 'arrow' ? 3 : 1;
    for (let i = 0; i < n; i++) { const b = new T.Mesh(IGEO.ball, i === 0 ? ITEM_MAT.joint : ITEM_MAT.bone); b.scale.setScalar(i === 0 ? 0.014 : 0.009); b.position.z = -i * 0.32; g.add(b); }
    if (n > 1) { const bone = new T.Mesh(IGEO.bone, ITEM_MAT.bone); placeBone(bone, new T.Vector3(0, 0, 0), new T.Vector3(0, 0, -0.66), 0.005); g.add(bone); }
    scene.add(g); shot.g = g;
    ITEMS.shots.push(shot);
    sfx('snap', 0.8); sfx('whoosh', 0.5);
  }
  function updateShots(dt) {
    for (let i = ITEMS.shots.length - 1; i >= 0; i--) {
      const s = ITEMS.shots[i];
      s.t += dt;
      if (s.wire) {   // taser prongs on wires
        if (!s.stuck) {
          s.pos.addScaledVector(s.vel, dt);
          const out = s.pos.distanceTo(s.from) > s.range || insideSolid(s.pos.x, s.pos.y, s.pos.z);
          for (const t of itemTargets()) {
            if (t.kind === 'car' || t.kind === 'topple') continue;
            vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
            if (vJ.distanceTo(s.pos) < t.r + t.h * 0.5 + 0.1) {
              s.stuck = t; s.t = 0; s.life = 1.1;
              itemHit(t, s.vel.clone().normalize(), 1.5, { stun: 3, daze: 4, sound: 'hiss' });
              if (t.kind === 'ped') t.o.vel.set(0, 0.5, 0);
              for (const fn of ITEMS.useFns) fn({ item: 'taser', action: 'fire', hits: [t.kind] });
              break;
            }
          }
          if (out && !s.stuck) { s.stuck = 'miss'; s.t = 0; s.life = 0.35; }
        } else if (s.stuck !== 'miss') s.pos.set(s.stuck.pos.x, s.stuck.pos.y + s.stuck.h * 0.5, s.stuck.pos.z);
        if (s.t > s.life && s.stuck) ITEMS.shots.splice(i, 1);
        continue;
      }
      if (!s.stuck) {
        s.vel.y -= (s.kind === 'arrow' ? 4 : 9.8) * dt;
        const steps = Math.ceil(s.vel.length() * dt / 0.15);
        for (let k = 0; k < steps && !s.stuck; k++) {
          s.pos.addScaledVector(s.vel, dt / steps);
          for (const t of itemTargets()) {
            vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
            if (Math.hypot(vJ.x - s.pos.x, vJ.z - s.pos.z) < t.r + 0.08 && Math.abs(vJ.y - s.pos.y) < t.h * 0.5 + 0.1) {
              itemHit(t, s.vel.clone().normalize(), s.kind === 'arrow' ? 7 : 4.5, { sound: 'thunk' });
              for (const fn of ITEMS.useFns) fn({ item: s.item.type, action: 'fire', hits: [t.kind] });
              if (s.kind === 'arrow') { s.stuck = t; s.offset = s.pos.clone().sub(t.pos); } else { s.vel.multiplyScalar(-0.3); }
              break;
            }
          }
          const gy = groundBelow({ pos: vJ.set(s.pos.x, s.pos.y + 0.2, s.pos.z) }, 0, 0.3);
          if (!s.stuck && (insideSolid(s.pos.x, s.pos.y, s.pos.z) || s.pos.y < gy)) {
            if (s.kind === 'arrow') { s.stuck = 'wall'; sfx('thunk', 0.5); }
            else if (s.vel.length() > 3) { s.pos.addScaledVector(s.vel, -dt / steps); s.vel.y = Math.abs(s.vel.y) * 0.4; s.vel.x *= 0.6; s.vel.z *= 0.6; sfx('clack', 0.4); }
            else { s.stuck = 'floor'; }
          }
        }
      } else if (s.stuck && s.stuck.pos) s.pos.copy(s.stuck.pos).add(s.offset);
      s.g.position.copy(s.pos);
      if (!s.stuck || s.stuck.pos) { if (s.vel.lengthSq() > 0.01 && !s.stuck) s.g.lookAt(vJ.copy(s.pos).add(s.vel)); }
      if (s.t > s.life) { scene.remove(s.g); ITEMS.shots.splice(i, 1); }
    }
  }
  const SPARKS = [];
  // The rope's hook: thrown along the aim; it catches a ledge and pulls her up, or snags something and yanks it to her.
  function throwHook() {
    const it = ITEMS.hand;
    it.root.updateMatrixWorld(true);
    const from = it.J.grip.getWorldPosition(new T.Vector3());
    let goal = null, target = null;
    if (ITEMS.aiming) { target = aimRay.target; goal = aimRay.point.clone(); }
    else { target = snareAim(); if (!target) goal = vineHookPoint(); }
    if (target && target.kind === 'car') target = null;
    if (target) goal = new T.Vector3(target.pos.x, target.pos.y + target.h * 0.5, target.pos.z);
    if (!goal) goal = bodyPoint(0, 4, 9, new T.Vector3());
    if (goal.distanceTo(from) > it.def.range) goal.sub(from).setLength(it.def.range).add(from);
    if (!target && vineSurface(goal)) {   // on a wall: the hook flies on up and catches its top edge, if that is within 4 m
      const p = goal.clone().add(new T.Vector3(goal.x - from.x, 0, goal.z - from.z).setLength(0.15));
      for (let up = 0; up < 4; up += 0.1) if (!insideSolid(p.x, p.y + up, p.z)) { if (up > 0) { goal.set(p.x, p.y + up - 0.15, p.z); var edge = true; } break; }
    }
    ITEMS.grapple = { state: 'out', tip: from.clone(), goal, target, item: it, t: 0, anchored: (typeof edge !== 'undefined' && edge) || !target && insideSolid(goal.x + 0.0, goal.y, goal.z) || !target && !!vineSurface(goal) };
    sfx('whoosh', 0.8); sfx('stretch', 0.5);
  }
  function vineSurface(p) { for (const [dx, dy, dz] of [[0, -0.2, 0], [0.2, 0, 0], [-0.2, 0, 0], [0, 0, 0.2], [0, 0, -0.2]]) if (insideSolid(p.x + dx, p.y + dy, p.z + dz)) return true; return false; }
  function updateGrapple(dt) {
    const G = ITEMS.grapple;
    if (!G) return;
    G.t += dt;
    const it = G.item, hand = it.J.grip.getWorldPosition(new T.Vector3());
    const move = (goal, sp) => { const d = G.tip.distanceTo(goal); if (d <= sp * dt) { G.tip.copy(goal); return true; } G.tip.lerp(goal, sp * dt / d); return false; };
    if (ITEMS.hand !== it || RD.on || P.form !== 'human' || P.swim) G.state = 'back';
    if (G.state === 'out') {
      const goal = G.target ? vJ.set(G.target.pos.x, G.target.pos.y + G.target.h * 0.5, G.target.pos.z) : G.goal;
      if (move(goal, 32)) {
        if (G.target) {
          const t = G.target, dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, dd = Math.hypot(dx, dz) || 1;
          const mass = t.kind === 'prop' ? t.o.k.mass : t.kind === 'critter' ? t.o.cfg.mass : 1, k = Math.min(1.4, 2.2 / Math.sqrt(mass || 1));
          if (t.kind === 'ped') knockPed(t.o, dx / dd * 9 * k, 4 * k, dz / dd * 9 * k);
          else if (t.kind === 'drone') droneBreak(t.o);
          else if (t.o.vel) { t.o.vel.set(dx / dd * 10 * k, 4 * k, dz / dd * 10 * k); if ('grounded' in t.o) t.o.grounded = false; if (t.o.state === 'wall') { t.o.state = 'land'; t.o.wall = null; } }
          sfx('grab'); sfx('snap', 0.8);
          for (const fn of ITEMS.useFns) fn({ item: 'rope', action: 'yank', hits: [t.kind] });
          G.state = 'back';
        } else if (G.anchored || vineSurface(G.tip)) { G.state = 'pull'; G.t = 0; sfx('clang', 0.6); }
        else { G.state = 'back'; sfx('clack', 0.4); }
      }
    } else if (G.state === 'pull') {
      const to = new T.Vector3().subVectors(G.goal, P.pos).add(vK.set(0, -1.2, 0)), d = to.length();
      if (d < 1.1 || G.t > 1.8 || (P.grounded && G.t > 0.35)) {
        G.state = 'back';
        const hx = G.goal.x - P.pos.x, hz = G.goal.z - P.pos.z, hl = Math.hypot(hx, hz) || 1;
        if (!P.grounded && G.anchored && hl < 1.6) {   // at the wall: in against it and catch the ledge (or climb on)
          const bx = P.pos.x, bz = P.pos.z;
          P.pos.x = G.goal.x - hx / hl * (TUNE.radius + 0.17); P.pos.z = G.goal.z - hz / hl * (TUNE.radius + 0.17);
          if (tryGrab(hx / hl, hz / hl)) return;
          P.pos.x = bx; P.pos.z = bz;
        }
        P.vel.multiplyScalar(0.35); P.vel.y = Math.max(P.vel.y, 3.5);
      }
      else { P.vel.copy(to.multiplyScalar(13 / d)); P.grounded = false; P.act = null; P.glide = false; }
    } else if (G.state === 'back') { if (move(hand, 30)) ITEMS.grapple = null; }
  }
  function grappleChain() {   // the rope from her hand to the hook
    const G = ITEMS.grapple;
    if (!G) return null;
    const a = G.item.J.grip.getWorldPosition(new T.Vector3()), b = G.state === 'pull' ? G.goal : G.tip, n = 12, d = a.distanceTo(b), out = [];
    for (let i = 0; i < n; i++) { const f = i / (n - 1), p = new T.Vector3().lerpVectors(a, b, f); p.y -= Math.sin(f * Math.PI) * Math.min(0.5, d * 0.05) * (G.state === 'pull' ? 0.2 : 1); out.push(p); }
    return out;
  }
  function setLight(it, on) {
    it.light = on;
    if (on && !it.spot) {
      it.spot = new T.SpotLight(0xfff4d6, 30, 22, 0.32, 0.45, 1.5);
      it.spot.position.set(0, 0, 0); it.J.lens.add(it.spot);
      it.spot.target.position.set(0, 0, 1); it.J.lens.add(it.spot.target);
      const cone = new T.Mesh(new T.ConeGeometry(0.9, 6, 16, 1, true), new T.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0.06, depthWrite: false, side: T.DoubleSide }));
      cone.rotation.x = -Math.PI / 2; cone.position.z = 3; it.J.lens.add(cone); it.cone = cone;
    }
    if (it.spot) { it.spot.visible = on; it.cone.visible = on; }
    sfx('click', 0.8);
  }
  function lightDazzle(dt) {   // a flashlight beam in a Tech's face blinds them for a moment
    const it = ITEMS.hand;
    if (!it || !it.light) return;
    const from = it.J.lens.getWorldPosition(new T.Vector3()), dir = vJ.set(0, 0, 1).applyQuaternion(it.J.lens.getWorldQuaternion(qI)).clone();
    for (const p of PEDS) {
      if (p.off || p.state === 'down') continue;
      const eye = vK.set(p.pos.x, p.pos.y + 1.6 * p.scale, p.pos.z), d = eye.distanceTo(from);
      if (d > 12) continue;
      if (eye.clone().sub(from).normalize().dot(dir) < 0.96 || !lineClear(from, eye)) continue;
      if (p.tech) { if (!(p.tech.dazzle > 0)) sfx('hiss', 0.4); p.tech.dazzle = Math.max(p.tech.dazzle || 0, 1.5); }
      p.dazzleT = (p.dazzleT || 0) + dt;
    }
  }
  function takePhoto() {
    ITEMS.flash = 1;
    sfx('click', 1); sfx('pop', 0.4);
    updateAimRay();
    const seen = [];
    const camF = new T.Vector3(); camera.getWorldDirection(camF);
    for (const t of itemTargets()) { vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z); const v = vJ.clone().sub(camera.position); if (v.length() < 30 && v.normalize().dot(camF) > 0.9) seen.push(t.kind); }
    toast('Photo' + (seen.length ? ': ' + seen.length + ' in frame' : ''));
    for (const fn of ITEMS.useFns) fn({ item: 'phone', action: 'photo', hits: seen });
  }
  function useItem() {
    const it = ITEMS.hand;
    if (!it || ITEMS.act || it.cd > 0) return;
    const d = it.def;
    if (d.kind === 'melee' || d.kind === 'chain') {
      if (d.lash && ITEMS.aiming) return lashYank();
      return strike(ITEMS.aiming ? 'heavy' : 'light');
    }
    if (d.kind === 'shield') return strike('bash');
    if (d.kind === 'bow') {
      if (ITEMS.aiming && ITEMS.draw < 0.15) return;   // still drawing
      fireShot('arrow'); ITEMS.draw = 0; it.cd = 0.35; return;
    }
    if (d.kind === 'gun') { fireShot('prongs'); it.cd = d.reload; toast('Taser: reloading'); return; }
    if (d.kind === 'rope') { if (ITEMS.grapple) return; throwHook(); it.cd = 0.6; return; }
    if (d.kind === 'light') { setLight(it, !it.light); for (const fn of ITEMS.useFns) fn({ item: it.type, action: it.light ? 'on' : 'off', hits: [] }); return; }
    if (d.kind === 'phone') { takePhoto(); it.cd = 0.4; }
    if (d.kind === 'key') toast(it.keyName ? 'The ' + it.keyName + ' key' : 'A key');
  }
  function lashYank() {   // the cable whip, aimed: it wraps what she aims at and pulls it in
    const it = ITEMS.hand;
    strike('light');
    const t = aimRay.target;
    if (t && t.kind !== 'car' && t.pos.distanceTo(P.pos) < 4.2) setTimeout(() => {
      const dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, dd = Math.hypot(dx, dz) || 1;
      if (t.kind === 'ped') knockPed(t.o, dx / dd * 6, 3, dz / dd * 6); else if (t.kind === 'drone') droneBreak(t.o); else if (t.o.vel) { t.o.vel.set(dx / dd * 8, 3.5, dz / dd * 8); if ('grounded' in t.o) t.o.grounded = false; }
      sfx('crack', 1); for (const fn of ITEMS.useFns) fn({ item: it.type, action: 'yank', hits: [t.kind] });
    }, 180);
  }
  function throwItem() {   // the held item, thrown at the aim (or whatever is in front)
    const it = ITEMS.hand;
    if (!it || ITEMS.act) return;
    if (!ITEMS.aiming) { const t = snareAim(); aimRay.target = t; if (t) aimRay.point.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z); else bodyPoint(0, 1.4, 10, aimRay.point); }
    if (P.grounded && !P.swim) P.act = { type: 'emote', name: 'throw', t: 0 };
    toWorld(it);
    const sp = clamp(17 / Math.sqrt(it.def.mass + 0.3), 6, 18);
    const dir = vJ.subVectors(aimRay.point, it.pos).normalize();
    it.vel.copy(dir).multiplyScalar(sp); it.vel.y += 2.2;
    it.spin.set(it.def.kind === 'shield' ? 0 : 14, it.def.kind === 'shield' ? 18 : 0, 0);
    it.flying = true; it.thrower = 'hero'; it.hit = new Set();
    sfx('throw');
  }
  function updateWorldItems(dt) {
    for (const it of ITEMS.world) {
      if (it.grounded && !it.flying) {   // lying still: its chain settles, then sleeps until something moves it
        if (it.pts && (it.sleepT || 0) < 1.5) { const before = it.pts[it.pts.length - 1].clone(); stepChain(it, dt); it.sleepT = before.distanceTo(it.pts[it.pts.length - 1]) < 1e-3 ? (it.sleepT || 0) + dt : 0; }
        continue;
      }
      it.sleepT = 0;
      it.vel.y -= 14 * dt;
      it.pos.addScaledVector(it.vel, dt);
      it.rot.x += it.spin.x * dt; it.rot.y += it.spin.y * dt; it.rot.z += it.spin.z * dt;
      if (it.flying) {   // a thrown item hits what it meets
        for (const t of itemTargets()) {
          if (it.hit.has(t.o)) continue;
          vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
          if (Math.hypot(vJ.x - it.pos.x, vJ.z - it.pos.z) < t.r + 0.25 && Math.abs(vJ.y - it.pos.y) < t.h * 0.5 + 0.25) {
            it.hit.add(t.o);
            itemHit(t, it.vel.clone().normalize(), Math.min(12, it.vel.length() * Math.sqrt(it.def.mass) * 0.6), { sound: 'thunk', daze: 1 });
            for (const fn of ITEMS.useFns) fn({ item: it.type, action: 'throw', hits: [t.kind] });
            it.vel.multiplyScalar(-0.25); it.flying = false;
          }
        }
      }
      if (insideSolid(it.pos.x, it.pos.y, it.pos.z)) { impactSound(it.pos, it.vel.length(), it.def.mass * 4, itemMaterial(it)); it.pos.addScaledVector(it.vel, -dt); it.vel.x *= -0.3; it.vel.z *= -0.3; it.flying = false; }
      const gy = groundBelow({ pos: vJ.set(it.pos.x, it.pos.y + 0.3, it.pos.z) }, 0, 0.5);
      if (it.pos.y < gy + itemLift(it) && it.vel.y < 0) {
        if (Math.abs(it.vel.y) > 1.5) impactSound(it.pos, Math.abs(it.vel.y), it.def.mass * 4, itemMaterial(it));
        if (Math.abs(it.vel.y) > 3) { it.vel.y = -it.vel.y * 0.3; it.vel.x *= 0.5; it.vel.z *= 0.5; it.spin.multiplyScalar(0.5); }
        else { it.flying = false; it.rot.y = Math.atan2(it.vel.x, it.vel.z) || it.rot.y; settleItem(it); }
      }
      if (it.pos.y < -30) { it.pos.set(P.pos.x, P.pos.y + 1, P.pos.z); it.vel.set(0, 0, 0); }
      it.root.position.copy(it.pos); it.root.rotation.copy(it.rot);
      if (it.pts) stepChain(it, dt);
    }
  }

  // Blocking: a raised shield (or a guard with a melee item) takes a knock from the front.
  function itemBlocks(dx, dz) {
    if (TWO.inP2) return false;
    const it = ITEMS.hand;
    if (!it || ITEMS.stow || P.form !== 'human') return false;
    const shield = it.def.kind === 'shield', g = ITEMS.guard;
    if (g < 0.5 || !(shield || it.def.kind === 'melee' || it.def.kind === 'chain')) return false;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), l = Math.hypot(dx, dz) || 1;
    return (-dx * fx - dz * fz) / l > (shield ? 0.2 : 0.5);   // the push comes from in front of her
  }
  function blockKnock(dx, dz, heavy) {   // called from knock(): true when the item took it
    if (!itemBlocks(dx, dz)) return false;
    const it = ITEMS.hand, shield = it.def.kind === 'shield';
    sfx(shield ? 'thunk' : 'clang', 1); cam.shake = Math.max(cam.shake, heavy ? 0.25 : 0.1);
    const l = Math.hypot(dx, dz) || 1;
    P.vel.x = dx / l * (heavy ? 3 : 1.2); P.vel.z = dz / l * (heavy ? 3 : 1.2);
    if (heavy && !shield) { dropItem(it, true); say('Ugh!', nodes.head); return false; }   // a car is too much for a bat
    if (heavy) stumble('push', dx, dz, 2);
    SPARKS.push({ pos: it.J[it.def.tip || 'grip'].getWorldPosition(new T.Vector3()), t: 0 });
    return true;
  }
  function shieldUp() { return ITEMS.hand && !ITEMS.stow && ITEMS.hand.def.kind === 'shield' && ITEMS.guard > 0.5; }

  // ---------- each frame
  let wasHuman = true;
  function updateItems(dt) {
    if (!MOD.items) { if (ITEMS.cross) ITEMS.cross.style.display = MOD.stretch && STRETCH.aim > 0.5 ? 'block' : 'none'; return; }
    const it = ITEMS.hand, human = P.form === 'human' && !MORPH.on && ctrl === 'human';
    // changing shape: everything drops in a pile; back as herself nearby, she gathers it up
    if (!human && P.form !== 'human' && ITEMS.carried.length) {
      ITEMS.pile = { pos: P.pos.clone(), items: [...ITEMS.carried] };
      for (const o of [...ITEMS.carried]) dropItem(o, true);
      ITEMS.hand = null;
    }
    if (human && !wasHuman && ITEMS.pile) {
      if (ITEMS.pile.pos.distanceTo(P.pos) < 6) {
        const back = ITEMS.pile.items.filter((o) => ITEMS.world.includes(o) && o.pos.distanceTo(P.pos) < 8);
        for (const o of back) pickUpItem(o);
        if (back.length) { setHand(back[0]); toast('Picked her things back up'); }
      }
      ITEMS.pile = null;
    }
    wasHuman = human;
    for (const o of ITEMS.carried) o.cd = Math.max(0, o.cd - dt);
    ITEMS.comboT -= dt; if (ITEMS.comboT <= 0) ITEMS.combo = 0;
    ITEMS.flash = Math.max(0, ITEMS.flash - dt * 4);
    if (ITEMS.flashEl) ITEMS.flashEl.style.opacity = ITEMS.flash.toFixed(2);
    // hands busy (climbing, swimming, riding, carrying): the held item rides in its holster for now
    const stow = !!it && (busyBody() || !human);
    if (stow !== ITEMS.stow && it) { ITEMS.stow = stow; seat(it, stow ? (holsterSlot(it) || 'back1') : 'hand'); if (stow && it.light) setLight(it, false); }
    if (!it) ITEMS.stow = false;
    if (RD.on && it && P.vel.length() > 6) { dropItem(it, true); }   // thrown hard enough, she loses her grip
    const canUse = human && it && !ITEMS.stow && !PM.on;
    ITEMS.aiming = canUse && aimHeld();
    ITEMS.aim = damp(ITEMS.aim, ITEMS.aiming ? 1 : 0, 12, dt);
    ITEMS.guard = damp(ITEMS.guard, ITEMS.aiming && it && (it.def.kind === 'melee' || it.def.kind === 'shield' || it.def.kind === 'chain') ? 1 : 0, 14, dt);
    if (canUse && ITEMS.aiming) {
      updateAimRay();
      const fwd = Math.atan2(aimRay.d.x, aimRay.d.z);   // turn to face the aim
      P.yaw = fwd;
      if (it.def.kind === 'bow') ITEMS.draw = Math.min(1, ITEMS.draw + dt / (0.45 + it.def.draw * Math.sqrt(it.def.mass)));
      if (ITEMS.guard > 0.5 || it.def.kind === 'bow') { P.vel.x *= Math.exp(-6 * dt); P.vel.z *= Math.exp(-6 * dt); }   // guarding and drawing: slow steps
    } else ITEMS.draw = Math.max(0, ITEMS.draw - dt * 3);
    if (ITEMS.act) {
      ITEMS.act.t += dt;
      swingHits(dt);
      if (ITEMS.act.t >= ITEMS.act.dur) ITEMS.act = null;
    }
    if (canUse) lightDazzle(dt);
    updateGrapple(dt);
    updateShots(dt);
    updateWorldItems(dt);
    for (const o of ITEMS.carried) if (o.pts) stepChain(o, dt, inHand(o) && ITEMS.aiming && !ITEMS.stow ? { whirl: performance.now() / 1000 * 14 } : null);
    if (ITEMS.aiming && it && it.pts && !ITEMS.stow) {   // a whirling chain hits what it passes
      const tip = it.pts[it.pts.length - 1];
      for (const t of itemTargets()) {
        vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
        if (vJ.distanceTo(tip) < t.r + 0.25 && !(t.o.whirlT > performance.now())) { t.o.whirlT = performance.now() + 500; itemHit(t, vJ.clone().sub(P.pos).setY(0).normalize(), 5 * Math.sqrt(it.def.mass), { sound: 'clack' }); }
      }
    }
    restHolstered(dt);
    for (let i = SPARKS.length - 1; i >= 0; i--) { SPARKS[i].t += dt; if (SPARKS[i].t > 0.25) SPARKS.splice(i, 1); }
    // crosshair
    if (ITEMS.cross) ITEMS.cross.style.display = (ITEMS.aim > 0.5 && it && !/melee|shield/.test(it.def.kind)) || (MOD.stretch && STRETCH.aim > 0.5) ? 'block' : 'none';
  }
  // Input from 07-input: use / aim / throw / next, and the E / X pick-up.
  function itemInput() {
    if (!MOD.items || PM.on || P.form !== 'human' || MORPH.on || ctrl !== 'human') return false;
    const it = ITEMS.hand;
    if (input.itemNext && !riding) cycleItem();
    if (!it || ITEMS.stow) return false;
    if (input.use || (input.kick && !P.carry)) { input.kick = false; useItem(); }
    if (input.throwBall || (input.roll && ITEMS.aiming && device === 'pad')) { input.throwBall = false; if (input.roll && ITEMS.aiming) input.roll = false; throwItem(); }
    return true;
  }
  const aimHeld = () => AIMIN.mouse || AIMIN.touch || padLT();
  const AIMIN = { mouse: false, touch: false };
  function padLT() {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const g of list) if (g && g.connected && g.buttons[6] && (g.buttons[6].pressed || g.buttons[6].value > 0.5)) return true;
    return false;
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || !(MOD.items || MOD.stretch)) return;
    if (e.button === 2) AIMIN.mouse = true;
    if (e.button === 0 && document.pointerLockElement === canvas && (ITEMS.hand || (MOD.stretch && stretchOn()))) pressed.use = true;
  });
  window.addEventListener('pointerup', (e) => { if (e.button === 2) AIMIN.mouse = false; });
  canvas.addEventListener('contextmenu', (e) => { if (MOD.items || MOD.stretch) e.preventDefault(); });
  window.addEventListener('keydown', (e) => { if (e.code === 'Tab' && MOD.items && !PM.on) { e.preventDefault(); pressed.itemNext = true; } });
  // Touch: USE, AIM (hold) and ITEM buttons beside the pad, and a crosshair and photo flash for everyone.
  (function itemUI() {
    const pad = $('pad');
    const mk = (id, text, css) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = text; b.style.cssText = css; b.style.display = 'none'; if (pad) pad.appendChild(b); return b; };
    ITEMS.btn = {
      use: mk('bUse', 'USE', 'right: 234px; bottom: 6px; width: 62px; height: 62px; font-size: 11px;'),
      aim: mk('bAim', 'AIM', 'right: 236px; bottom: 78px; width: 56px; height: 56px; font-size: 10.5px;'),
      item: mk('bItem', 'ITEM', 'right: 240px; bottom: 144px; width: 50px; height: 50px; font-size: 10px;')
    };
    if (pad) {
      tap('bUse', () => { pressed.use = true; });
      $('bUse').addEventListener('pointerdown', () => { STRETCH.held.touch = true; });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('bUse').addEventListener(ev, () => { STRETCH.held.touch = false; });
      tap('bItem', () => { pressed.itemNext = true; });
      const a = $('bAim');
      a.addEventListener('pointerdown', (e) => { e.preventDefault(); AIMIN.touch = true; });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) a.addEventListener(ev, () => { AIMIN.touch = false; });
    }
    const cross = document.createElement('div');
    cross.style.cssText = 'position:fixed;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 2px #000;pointer-events:none;display:none;z-index:5';
    document.body.appendChild(cross); ITEMS.cross = cross;
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;opacity:0;z-index:6';
    document.body.appendChild(flash); ITEMS.flashEl = flash;
  })();
  function refreshItemUI() {
    const show = MOD.items && ITEMS.carried.length > 0, stretchy = MOD.stretch && stretchUnlocked();
    for (const [k, b] of Object.entries(ITEMS.btn)) if (b) b.style.display = (show && (k === 'item' || ITEMS.hand)) || (stretchy && k !== 'item') ? '' : 'none';
    if ($('bThrow') && ITEMS.hand) $('bThrow').textContent = 'Throw item';
    else if ($('bThrow') && $('bThrow').textContent === 'Throw item') $('bThrow').textContent = 'Throw ball';
    if (typeof uiKey !== 'undefined') uiKey = '';
  }
  // The rope while thrown, sparks off a blocked swing: drawn as joints with the powers' chain renderer when present.
  function itemChains() {
    const out = [];
    const g = grappleChain();
    if (g) out.push(g.map((p, i) => [p, i === g.length - 1 ? 0.03 : 0.012]));
    for (const s of ITEMS.shots) if (s.wire) out.push([[s.from.copy(s.item.J.muzzle.getWorldPosition(new T.Vector3())), 0.006], [s.pos.clone(), 0.014]]);
    for (const s of SPARKS) { const k = 1 - s.t / 0.25; for (let i = 0; i < 3; i++) out.push([[s.pos.clone(), 0.02 * k], [s.pos.clone().add(new T.Vector3(Math.sin(i * 2.1 + s.t * 30), 0.6, Math.cos(i * 2.1)).multiplyScalar(0.2 * (1 - k) + 0.05)), 0.008 * k]]); }
    return out;
  }
  // Starting items and items placed by the config.
  function setupItems() {
    if (!MOD.items) return;
    const C = CFG.items || {};
    for (const [type, x, y, z, yaw] of C.world || []) placeItem(type, x, y, z, yaw);
    for (const type of C.start || []) { const it = makeItem(type); ITEMS.carried.push(it); it.slot = holsterSlot(it); seat(it, it.slot || 'back1'); it.state = 'holster'; }
    refreshItemUI();
  }
  function itemHintList() {   // for the hints line while she holds something (or stretch hints with empty hands)
    const it = ITEMS.hand;
    if (ctrl !== 'human' || P.form !== 'human') return [];
    if ((!MOD.items || !it) && MOD.stretch && stretchUnlocked()) {
      if (device === 'pad') return [['X', 'stretch: swing in the air, punch at range (hold: bind)'], ['LT + X', 'yank'], ['B + X', 'slingshot'], ['R3', 'stilts']];
      if (device === 'touch') return [];
      return [['F', 'stretch: swing in the air, punch at range (hold: bind)'], ['right mouse + F', 'yank'], ['C + F', 'slingshot'], ['`', 'stilts']];
    }
    if (!MOD.items || !it) return [];
    const aimWord = /melee|shield|chain/.test(it.def.kind) ? 'guard' : it.def.kind === 'phone' ? 'frame' : 'aim';
    const useWord = { melee: 'swing', chain: 'swing', shield: 'bash', bow: 'shoot', gun: 'fire', rope: 'throw hook', light: 'light', phone: 'photo' }[it.def.kind];
    if (device === 'pad') return [['X', useWord], ['LT', aimWord], ['LT+RB', 'throw it'], ['→', 'next item']];
    if (device === 'touch') return [];
    return [['F / click', useWord], ['right mouse', aimWord], ['T', 'throw it'], ['Tab', 'next item']];
  }
