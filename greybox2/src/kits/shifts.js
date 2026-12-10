/* SHIFTS: partial shifts (from greybox v22). Part of a body changes without a full transformation, and it looks
   physical: bones lengthen and grow out. They combine, and every person can have them.
     Cat legs (L):     the feet lengthen and she runs on her toes. Higher jumps, faster sprint, soft landings.
     Glide wings (O):  long finger bones grow from her hands, bat-style. Hold jump while falling to glide.
     Gecko grip (I):   fingertip and toe pads. Any wall can be climbed.
     Balance tail (Y): nine vertebrae from the base of her spine. Rails and ledges without falling off, a pivot at a
                       sprint instead of a skid, and in the air crouch hooks it over a bar or an edge to hang upside down
                       and swing (stick pumps, jump lets go with a flip, crouch drops).
   Controller: hold Y to step through them. Touch: the Shift button. A design's moves.shifts lists which it may use
   (all, if it doesn't say). */
GB.module('shifts', { needs: ['character', 'motion', 'rig', 'level', 'sound', 'camera', 'ui', 'input'], uses: ['hero'] }, (gb, me) => {
  const S = me.settings({ hangPump: { value: 2.4, min: 0.5, max: 5, step: 0.1, label: 'Tail hang: pump strength' } });
  const { SIDES } = gb.rig, L = gb.level, M = gb.motion, { sfx } = gb.sound;
  let C = null, P = null, nodes = null, rig = null, jointList = null, solePoints = null, anim = null, input = null, SHIFT = null, RIG_SCALE = 1;
  function bind(c) { const prev = C; C = c; P = c.state; nodes = c.nodes; rig = c.rig; jointList = c.jointList; solePoints = c.solePoints; anim = c.anim; input = c.intent; SHIFT = c.shift; RIG_SCALE = c.scale; return prev; }
  function as(c, fn) { const prev = bind(c); try { return fn(); } finally { if (prev) bind(prev); else C = null; } }
  const ptoast = (t) => { if (C.player >= 0) gb.ui.toast(t); };
  const can = (n) => { const list = C.moves && C.moves.shifts; return (!list || list.includes(n)) && !(C.locked && C.locked.has('shift:' + n)); };   // locked: kits/abilities

  const SHIFTS = ['legs', 'wings', 'grip', 'tail'];
  const SHIFT_NAME = { legs: 'Cat legs', wings: 'Glide wings', grip: 'Gecko grip', tail: 'Balance tail' };
  const SHIFT_CYCLE = [[], ['legs'], ['wings'], ['grip'], ['tail'], ['legs', 'wings', 'grip', 'tail']];
  const newShift = () => ({ on: { legs: false, wings: false, grip: false, tail: false }, cycle: 0, glideK: 0, wing: [], turn: 0, prevYaw: 0, kick: 0, TAILV: [], TAIL_LEN: 0, pads: [], padBase: [], footZ: 0 });
  const shiftK = (n) => C.k[n] || 0;
  function setShift(n, on) {
    if (SHIFT.on[n] === on) return;
    if (on && !can(n)) { ptoast(SHIFT_NAME[n] + ': not unlocked'); return; }
    if (on && C.jammed) { ptoast('Jammed!'); return; }   // a crew jammer (kits/crew) blocks it
    SHIFT.on[n] = on;
    sfx('crack', on ? 1 : 0.6, P.pos); if (C.player === 0) gb.camera.shake(on ? 0.12 : 0.06);
    ptoast(SHIFT_NAME[n] + (on ? '' : ': back to normal'));
  }
  function shiftInput() {
    if (input.pressed('shiftLegs')) setShift('legs', !SHIFT.on.legs);
    if (input.pressed('shiftWings')) setShift('wings', !SHIFT.on.wings);
    if (input.pressed('shiftGrip')) setShift('grip', !SHIFT.on.grip);
    if (input.pressed('shiftTail')) setShift('tail', !SHIFT.on.tail);
    if (input.pressed('shiftCycle')) {
      SHIFT.cycle = (SHIFT.cycle + 1) % SHIFT_CYCLE.length;
      const want = SHIFT_CYCLE[SHIFT.cycle].filter((n) => can(n));
      for (const n of SHIFTS) setShift(n, want.includes(n));
      if (!want.length) ptoast('No shift');
    }
  }
  function shiftReset() {
    for (const n of SHIFTS) { SHIFT.on[n] = false; C.k[n] = 0; }
    SHIFT.cycle = 0; SHIFT.glideK = 0; P.glide = false; P.tailHang = null;
  }
  const gripOn = () => shiftK('grip') > 0.6;

  // The wing bones: four long rays from each hand, each two bones long, folding down along the arm when not gliding.
  const WING_RAYS = [[[0, -1, -0.05], 1.05], [[0, -0.8, -0.6], 0.98], [[0, -0.35, -0.94], 0.88], [[0, 0.15, -1], 0.7]];
  function buildWings() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 });
    const ball = new T.SphereGeometry(1, 12, 8), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6), down = new T.Vector3(0, -1, 0);
    for (const [S, s] of SIDES) {
      const jm = new T.MeshStandardMaterial({ color: s > 0 ? 0x3d95ff : 0xff5a52, roughness: 0.45 });
      const root = new T.Group();
      root.position.set(0, -0.03, 0);
      root.userData.shift = true; nodes['hand' + S].add(root);
      const rays = [];
      for (const [dir, len] of WING_RAYS) {
        const g = new T.Group();
        const spread = new T.Quaternion().setFromUnitVectors(down, new T.Vector3(...dir).normalize());
        const fold = new T.Quaternion().setFromUnitVectors(down, new T.Vector3(0, -1, -0.12).normalize());
        let parent = g;
        for (let i = 0; i < 2; i++) {   // two bones per ray, a joint at each knuckle
          const seg = len * (i ? 0.45 : 0.55);
          const j = new T.Mesh(ball, jm); j.scale.setScalar(0.018 - i * 0.004); j.castShadow = true; parent.add(j);
          const b = new T.Mesh(boneGeo, boneMat); b.scale.set(0.012, seg, 0.012); b.position.y = -seg / 2; b.castShadow = true; parent.add(b);
          const next = new T.Group(); next.position.y = -seg; parent.add(next); parent = next;
        }
        root.add(g);
        rays.push({ g, spread, fold });
      }
      root.visible = false;
      SHIFT.wing.push({ root, rays });
    }
  }
  function findPads() {
    SHIFT.pads = [];
    for (const [S] of SIDES) {
      for (const f of ['index', 'middle', 'ring', 'pinky', 'thumb']) SHIFT.pads.push(nodes[f + '3' + S].children[0]);
      for (let i = 1; i <= 5; i++) SHIFT.pads.push(nodes['toe' + i + 'b' + S].children[0]);
    }
    SHIFT.padBase = SHIFT.pads.map((m) => m.scale.x);
    SHIFT.footZ = nodes.footL.position.z;
  }
  // The balance tail: nine vertebrae from the base of the spine, tapering, grown out like the wings.
  const TAIL_SEG = 9;
  function buildBalanceTail() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 }), jm = new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 });
    const ball = new T.SphereGeometry(1, 12, 8), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6);
    const root = new T.Group();
    root.position.set(0, -0.03, -0.07);
    root.userData.shift = true; nodes.pelvis.add(root);
    let parent = root;
    for (let i = 0; i < TAIL_SEG; i++) {
      const f = i / (TAIL_SEG - 1), r = lerp(0.024, 0.009, f), seg = lerp(0.11, 0.075, f);
      const g = new T.Group(); parent.add(g);
      const j = new T.Mesh(ball, jm); j.scale.setScalar(r); j.castShadow = true; g.add(j);
      const b = new T.Mesh(boneGeo, boneMat); b.scale.set(r * 0.72, seg, r * 0.72); b.position.y = -seg / 2; b.castShadow = true; g.add(b);
      const next = new T.Group(); next.position.y = -seg; g.add(next);
      SHIFT.TAILV.push(g); parent = next; SHIFT.TAIL_LEN += seg * RIG_SCALE;
    }
    root.visible = false;
    SHIFT.tailRoot = root;
  }
  function poseBalanceTail() {
    const kt = shiftK('tail'), root = SHIFT.tailRoot;
    root.visible = kt > 0.01;
    root.scale.setScalar(Math.max(0.001, kt));
    if (kt <= 0.01) return;
    const t = gb.time.t;
    if (P.tailHang) {   // straight up to the bar, the last vertebrae curled over it
      root.rotation.set(0, 0, 0);
      SHIFT.TAILV.forEach((g, i) => g.rotation.set(i >= TAIL_SEG - 3 ? 0.75 : 0.02 * Math.sin(t * 2 + i), 0, 0));
      return;
    }
    const hs = Math.hypot(P.vel.x, P.vel.z), run = clamp(hs / 7, 0, 1), air = P.grounded ? 0 : 1, bal = anim.balance || 0;
    root.rotation.set(1.05 + 0.45 * run + 0.2 * air, clamp(-SHIFT.turn * 0.08, -0.5, 0.5) + 0.6 * SHIFT.kick * Math.sin(t * 20), 0);   // streams out behind at speed, swings out against a turn
    SHIFT.TAILV.forEach((g, i) => {
      g.rotation.x = 0.04 + 0.06 * Math.sin(t * 1.6 - i * 0.5) * (1 - run) + 0.05 * run * Math.sin(t * 9 - i * 0.6);
      g.rotation.y = clamp(-SHIFT.turn * 0.03, -0.15, 0.15) + 0.18 * bal * Math.sin(t * 2.2 - i * 0.45) + 0.03 * Math.sin(t * 1.1 - i * 0.4);   // sways to balance on a rail
    });
  }
  // Hanging by the tail: in the air, C hooks it over a bar or the edge of anything overhead.
  function tryTailHang() {
    if (shiftK('tail') < 0.6 || P.swim || P.climb || P.zip || P.carry) return false;
    let best = null, bd = 0.9;
    for (const s of L.solids) {
      if (s.prop || s.edge || s.ramp || s.topAt) continue;
      const above = s.y0 - P.pos.y;
      if (above < 1.0 || above > 3.0) continue;
      const cx = clamp(P.pos.x, s.x0, s.x1), cz = clamp(P.pos.z, s.z0, s.z1);
      let d = Math.hypot(P.pos.x - cx, P.pos.z - cz), ax = cx, az = cz;
      if (d < 1e-4) {   // under something wide: wrap the tail over its nearest edge
        const ex = [P.pos.x - s.x0, s.x1 - P.pos.x, P.pos.z - s.z0, s.z1 - P.pos.z], m = Math.min(...ex);
        if (m > 0.9) continue;
        d = m;
        if (m === ex[0]) ax = s.x0; else if (m === ex[1]) ax = s.x1; else if (m === ex[2]) az = s.z0; else az = s.z1;
      }
      if (d > bd) continue;
      if (s.y0 - SHIFT.TAIL_LEN - 1.0 < M.groundBelow({ pos: new T.Vector3(ax, s.y0 - 0.1, az) }, 0.2, 0.05)) continue;   // room to hang head-down
      bd = d; best = new T.Vector3(ax, s.y0, az);
    }
    if (!best) return false;
    const yaw = Math.hypot(P.vel.x, P.vel.z) > 0.5 ? Math.atan2(P.vel.x, P.vel.z) : P.yaw;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), Lc = SHIFT.TAIL_LEN + 0.35;
    P.tailHang = { anchor: best, L: SHIFT.TAIL_LEN, yaw, phi: clamp(Math.atan2((P.pos.x - best.x) * fx + (P.pos.z - best.z) * fz, SHIFT.TAIL_LEN), -1, 1),
                   w: (P.vel.x * fx + P.vel.z * fz) / Lc };
    P.act = null; P.vel.set(0, 0, 0);
    sfx('grab', 1, P.pos); sfx('creak', 0.5, P.pos);
    return true;
  }
  function updateTailHang(dt) {
    const h = P.tailHang, Lc = h.L + 0.35;
    const { wx, wz } = gb.character.wish(C);
    let fx = Math.sin(h.yaw), fz = Math.cos(h.yaw);
    const pump = wx * fx + wz * fz, side = wx * fz - wz * fx;
    h.w += (-(9.8 / Lc) * Math.sin(h.phi) + pump * S.hangPump * Math.cos(h.phi)) * dt;   // a pendulum; push the stick along the swing to pump it
    h.w *= Math.exp(-0.25 * dt);
    h.phi += h.w * dt;
    if (Math.abs(h.phi) > 1.45) { h.phi = Math.sign(h.phi) * 1.45; h.w *= -0.3; }
    h.yaw += side * 1.4 * dt;   // the stick sideways turns her slowly round the bar
    fx = Math.sin(h.yaw); fz = Math.cos(h.yaw);
    const sp = Math.sin(h.phi), cp = Math.cos(h.phi);
    P.pos.set(h.anchor.x + fx * sp * h.L, h.anchor.y - cp * h.L - RIG_SCALE, h.anchor.z + fz * sp * h.L);   // as if standing with her pelvis where it hangs
    P.vel.set(fx * cp * h.L * h.w, sp * h.L * h.w, fz * cp * h.L * h.w);
    P.visY = P.pos.y; P.grounded = false; P.yaw = h.yaw; P.act = null;
    if (input.jump) {   // let go and flip upright
      P.tailHang = null; rig.rotation.x = 0;
      P.vel.y = Math.max(P.vel.y, 0) + 4.5; P.act = { type: 'flip', t: 0, dur: 0.55 }; P.airJumps = 1;
      sfx('jump', 1, P.pos);
    } else if (input.crouch || shiftK('tail') < 0.5) { P.tailHang = null; rig.rotation.x = 0; }   // drop
  }
  function poseTailHang() {   // upside down under the bar, arms dangling, knees bent, swinging
    const N = nodes, h = P.tailHang;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-2.9 + 0.35 * h.phi, 0, s * 0.25);
      N['elbow' + S].rotation.x = -0.25; M.curlFingers(C, S, s, 0.3);
      N['hip' + S].rotation.set(-0.35 - 0.25 * h.phi, 0, s * 0.1); N['knee' + S].rotation.x = 0.9; N['ankle' + S].rotation.x = 0.3;
    }
    N.spine2.rotation.x = -0.1; N.neck.rotation.x = -0.5; N.head.rotation.x = -0.3;
    N.pelvis.position.y = 1.0;
    rig.rotation.order = 'YXZ';
    rig.rotation.set(Math.PI - h.phi, h.yaw, 0);   // the body hangs along the line from the bar
    const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), sp = Math.sin(h.phi), cp = Math.cos(h.phi);
    const pel = new T.Vector3(h.anchor.x + fx * sp * h.L, h.anchor.y - cp * h.L, h.anchor.z + fz * sp * h.L);
    const off = new T.Vector3(0, RIG_SCALE, 0).applyEuler(rig.rotation);
    rig.position.copy(pel).sub(off);
  }

  function updateShift(dt) {
    for (const n of SHIFTS) C.k[n] = damp(C.k[n] || 0, SHIFT.on[n] ? 1 : 0, 4, dt);
    // Bone growth: longer feet, bigger finger and toe pads, wings out of the hands.
    for (const [S] of SIDES) nodes['foot' + S].position.z = lerp(SHIFT.footZ, SHIFT.footZ * 2, shiftK('legs'));
    SHIFT.pads.forEach((m, i) => m.scale.setScalar(SHIFT.padBase[i] * (1 + 1.3 * shiftK('grip'))));
    SHIFT.glideK = damp(SHIFT.glideK, P.glide ? 1 : 0, 6, dt);
    const dy = Math.atan2(Math.sin(P.yaw - SHIFT.prevYaw), Math.cos(P.yaw - SHIFT.prevYaw));
    SHIFT.turn = damp(SHIFT.turn, dt > 0 ? dy / dt : 0, 8, dt); SHIFT.prevYaw = P.yaw;
    SHIFT.kick = Math.max(0, SHIFT.kick - dt * 2.5);
    for (const w of SHIFT.wing) {
      const k = shiftK('wings');
      w.root.visible = k > 0.01;
      w.root.scale.setScalar(Math.max(0.001, k));
      for (const r of w.rays) r.g.quaternion.slerpQuaternions(r.fold, r.spread, SHIFT.glideK);
    }
  }
  // Glide: hold jump while falling, with the wings out. A slow, steerable fall that carries you a long way.
  function shiftGlide(wx, wz, mag, dt) {
    P.glide = shiftK('wings') > 0.8 && !P.grounded && !P.swim && !P.climb && !P.zip && !P.mantle && input.up && P.vel.y < 0.5 && !C.rd.on;
    if (!P.glide) return false;
    P.vel.y = Math.max(P.vel.y, -M.tuneFor(C).glideSink);
    const fx = mag > 0.2 ? wx / mag : Math.sin(P.yaw), fz = mag > 0.2 ? wz / mag : Math.cos(P.yaw);
    const sp = Math.max(M.tuneFor(C).glideSpeed * 0.7, Math.hypot(P.vel.x, P.vel.z));
    P.vel.x = damp(P.vel.x, fx * Math.min(M.tuneFor(C).glideSpeed, sp), 1.6, dt); P.vel.z = damp(P.vel.z, fz * Math.min(M.tuneFor(C).glideSpeed, sp), 1.6, dt);
    P.yaw = Math.atan2(P.vel.x, P.vel.z);
    return true;
  }
  // Pose changes on top of the normal animation: toe-walking cat legs, arms spread for a glide, then the feet re-planted.
  function poseShift(dt) {
    if (C.rd.on || P.tailHang) return;
    if (rig.rotation.x) rig.rotation.x = 0;
    poseBalanceTail();
    const N = nodes, kl = shiftK('legs'), kg = SHIFT.glideK;
    const L = (node, x, y, z, w) => { node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w); };
    const replant = kl > 0.01 && P.grounded && !P.climb && !P.zip && !P.swim && !P.mantle;
    const lowest = () => { rig.updateMatrixWorld(true); let low = Infinity; for (const p of solePoints) low = Math.min(low, p.matrixWorld.elements[13]); return low; };
    const before = replant ? lowest() : 0;
    if (kl > 0.01 && !P.climb && !P.zip) for (const [S] of SIDES) {
      N['hip' + S].rotation.x -= 0.18 * kl;
      N['knee' + S].rotation.x += 0.35 * kl;
      N['ankle' + S].rotation.x += 0.75 * kl;   // heel up: she stands on the balls of her feet
      for (let i = 1; i <= 5; i++) N['toe' + i + 'a' + S].rotation.x -= 0.65 * kl;   // toes flat on the ground
    }
    if (kg > 0.01) {
      for (const [S, s] of SIDES) {
        L(N['clavicle' + S], 0, 0, s * 0.2, kg); L(N['shoulder' + S], -0.15, 0, s * 1.45, kg);
        L(N['elbow' + S], 0, 0, 0, kg); L(N['wrist' + S], 0, 0, 0, kg);
        L(N['hip' + S], 0.25, 0, s * 0.06, kg); L(N['knee' + S], 0.35, 0, 0, kg); L(N['ankle' + S], 0.5, 0, 0, kg);
      }
      L(N.spine2, -0.12, 0, 0, kg); L(N.neck, 0.25, 0, 0, kg);
    }
    if (replant) N.pelvis.position.y += (before - lowest()) / RIG_SCALE;   // keep her feet on the ground on tiptoe
  }

  // ---- joining the body
  const humanoid = (c) => !c.creature && c.nodes && c.nodes.handL;
  function grow(c) { c.shift = newShift(); as(c, () => { buildWings(); findPads(); buildBalanceTail(); }); }
  gb.on('character', (c) => { if (humanoid(c)) grow(c); });
  for (const c of gb.character.ALL) if (humanoid(c) && !c.shift) grow(c);   // the hero was made before this kit started
  gb.on('rebuild', (c) => { if (humanoid(c)) { const on = c.shift ? Object.assign({}, c.shift.on) : null; grow(c); if (on) c.shift.on = on; } else c.shift = null; });
  M.hook('glide', (c, wx, wz, mag, dt) => c.shift && as(c, () => shiftGlide(wx, wz, mag, dt)));
  M.hook('grabAny', (c) => !!c.shift && (c.k.grip || 0) > 0.6);
  M.hook('reset', (c) => { if (c.shift) as(c, () => shiftReset()); });
  gb.on('tailKick', (c) => { if (c.shift) c.shift.kick = 1; });
  M.attach({ name: 'tailhang',
    try: (c) => !!c.shift && as(c, () => input.crouch && !P.grounded && tryTailHang()),
    update: (c, dt) => as(c, () => { updateTailHang(dt); return !!P.tailHang; }),
    pose: (c) => as(c, () => { poseTailHang(); poseBalanceTail(); return true; }) });
  const I = gb.input;
  I.action('shiftLegs', { keys: ['KeyL'], hint: 'cat legs' });
  I.action('shiftWings', { keys: ['KeyO'], hint: 'glide wings (hold jump to glide)' });
  I.action('shiftGrip', { keys: ['KeyI'], hint: 'gecko grip' });
  I.action('shiftTail', { keys: ['KeyY'], hint: 'balance tail' });
  I.action('shiftCycle', { padHold: 3, when: () => { const h = gb.hero && gb.hero.hero; return !!h && as(h, () => SHIFTS.some(can)); }, hint: 'next shift', touch: { label: 'Shift', menu: true, pin: true } });
  gb.phase('think', () => { for (const c of gb.character.ALL) if (c.shift && !c.off) as(c, () => shiftInput()); });
  gb.phase('react', (dt) => { for (const c of gb.character.ALL) if (c.shift && !c.off) as(c, () => updateShift(dt)); });
  M.afterPose((c, dt) => { if (c.shift) as(c, () => { poseShift(dt); poseBalanceTail(); }); });
  return { SHIFTS, setShift: (c, n, on) => as(c, () => setShift(n, on)),
    kit: { shift: (n, on, c) => as(c || gb.character.ALL[0], () => setShift(n, on === undefined ? !C.shift.on[n] : on)), shifts: (c) => Object.assign({}, (c || gb.character.ALL[0]).shift.on) } };
});
