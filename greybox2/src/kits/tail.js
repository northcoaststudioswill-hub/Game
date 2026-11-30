/* TAIL: the Shiba's stretchy tail (from greybox v22's 21-shiba-tail.js), for any player who is a Shiba (in form or
   by design). T (LT) shoots it at what you face: a crate, a ball or a small creature is grabbed and reeled in over
   your back (T again throws it); in the air, or with nothing to grab, a wall, tower or beam is hooked and you swing
   (hold jump to reel yourself up, T to let go and fly). Crouch squeezes what you hold: crates and beach balls pop
   (they come back after a while), creatures squirm and wriggle free. K grows it huge: a huge tail lifts anything,
   whips round in a full circle (roll) or slams the ground (crouch), sending everything near flying. Heavy things slow
   you down while you hold them. Drawn as skeleton: joints and bones from the base of the tail to its tip. */
GB.module('tail', { needs: ['character', 'creatures', 'motion', 'input', 'camera', 'render', 'sound', 'level', 'ui', 'hero'], uses: ['props'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render, { sfx } = gb.sound;
  const TAIL_MAX = 24;
  const joints = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }), TAIL_MAX * 4);
  const bones = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xe7b47c, roughness: 0.6 }), TAIL_MAX * 4);
  for (const m of [joints, bones]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; m.userData.noBatch = true; scene.add(m); }
  const slamRing = new T.Mesh(new T.RingGeometry(0.85, 1, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
  slamRing.rotation.x = -Math.PI / 2; slamRing.visible = false; scene.add(slamRing);
  const DEBRIS = [];
  const tv = new T.Vector3(), tv2 = new T.Vector3(), tM = new T.Matrix4(), tQ = new T.Quaternion(), tS = new T.Vector3(), UP = new T.Vector3(0, 1, 0), tDir = new T.Vector3();
  const isShiba = (c) => c.player >= 0 && !c.off && c.creature && c.creature.id === 'shiba' && !c.morph;
  const st = (c) => c.tail || (c.tail = { state: 'idle', tip: new T.Vector3(), tipVel: new T.Vector3(), lastTip: new T.Vector3(), anchor: new T.Vector3(), target: null, held: null,
    rope: 0, huge: false, hugeK: 0, squeeze: 0, squeezes: 0, whip: null, slam: null, t: 0, miss: false });
  const range = (S) => lerp(11, 16, S.hugeK), radius = (S) => lerp(0.045, 0.34, S.hugeK) * (1 + 0.35 * S.squeeze), lift = (S) => (S.huge ? 12 : 1.5);
  const viewYaw = (c) => c.player === 0 ? gb.camera.cam.yaw : c.state.yaw + Math.PI;
  function root(c, out) {
    const n = c.creature.N.tail1;
    if (n) { n.updateWorldMatrix(true, false); return out.setFromMatrixPosition(n.matrixWorld); }
    return out.copy(c.creature.pos).setY(c.creature.pos.y + c.creature.cfg.height * 0.8);
  }
  // Things the tail can take: crates and balls, and other creatures.
  function things(c) {
    const out = [];
    if (gb.props) for (const p of gb.props.PROPS) if (!p.carried && !p.popped) out.push({ kind: 'prop', o: p, mass: p.k.mass });
    for (const o of gb.character.ALL) if (o !== c && !o.off && o.creature && !o.heldBy && o.player < 0) out.push({ kind: 'creature', o, mass: o.creature.cfg.mass });
    return out;
  }
  const centre = (th, out) => th.kind === 'prop' ? out.set(th.o.pos.x, th.o.pos.y + (th.o.hy || th.o.r), th.o.pos.z) : out.copy(th.o.creature.pos).setY(th.o.creature.pos.y + th.o.creature.cfg.height * 0.5);
  function aim(c, S) {
    const yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw), r0 = root(c, tv);
    let best = null, bs = Infinity;
    for (const th of things(c)) {
      const p = centre(th, tv2), dx = p.x - r0.x, dy = p.y - r0.y, dz = p.z - r0.z, d = Math.hypot(dx, dy, dz);
      if (d > range(S) || d < 0.2) continue;
      const cos = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
      if (cos < 0.6 && d > 2) continue;
      const s = d * (2.2 - cos);
      if (s < bs) { bs = s; best = th; }
    }
    return best;
  }
  const insideSolid = (x, y, z) => L.solids.some((s) => !s.prop && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && y >= s.y0 && y <= L.topAt(s, x, z));
  function hookPoint(c, S) {   // a fan of rays up and ahead; the hit closest to a nice swinging angle wins
    const r0 = root(c, new T.Vector3()), yaw0 = viewYaw(c);
    let best = null, bs = Infinity;
    for (const dy0 of [0, 0.12, -0.12, 0.25, -0.25]) {
      const fx = -Math.sin(yaw0 + dy0), fz = -Math.cos(yaw0 + dy0);
      for (let el = 0.3; el < 1.47; el += 0.035) {
        const sc = Math.abs(el - 0.9) + Math.abs(dy0) * 2;
        if (sc >= bs) continue;
        const co = Math.cos(el), dx = fx * co, dy = Math.sin(el), dz = fz * co;
        for (let d = 0.6; d < range(S); d += 0.15) {
          const x = r0.x + dx * d, y = r0.y + dy * d, z = r0.z + dz * d;
          if (y > 44) break;
          if (insideSolid(x, y, z)) { bs = sc; best = new T.Vector3(x - dx * 0.1, y - dy * 0.1, z - dz * 0.1); break; }
        }
      }
    }
    return best;
  }
  function shoot(c, S) {
    root(c, S.tip); S.t = 0; S.miss = false;
    const air = !c.creature.grounded, hook = air || !aim(c, S) ? hookPoint(c, S) : null;   // in the air it hooks first, so you can swing
    S.target = air && hook ? null : aim(c, S);
    if (!S.target) {
      if (hook) S.anchor.copy(hook);
      else { const yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw); S.anchor.set(S.tip.x + fx * range(S) * 0.7, S.tip.y + range(S) * 0.35, S.tip.z + fz * range(S) * 0.7); S.miss = true; }
    }
    S.state = 'shoot'; sfx('stretch', 1, c.creature.pos);
  }
  function grabbed(c, S, th) {
    const cr = c.creature;
    if (th.mass > lift(S)) {   // too heavy: you yank each other together
      const p = centre(th, tv2), dx = cr.pos.x - p.x, dz = cr.pos.z - p.z, d = Math.hypot(dx, dz) || 1;
      const ov = th.kind === 'prop' ? th.o.vel : th.o.creature.vel;
      ov.x += dx / d * 4 / th.mass; ov.z += dz / d * 4 / th.mass;
      cr.vel.x -= dx / d * 6; cr.vel.z -= dz / d * 6; cr.vel.y = Math.max(cr.vel.y, 3); cr.grounded = false;
      gb.character.say(c, 'Too heavy!'); sfx('snap', 1, cr.pos); S.state = 'back'; return;
    }
    S.held = th; S.state = 'reel'; S.squeezes = 0;
    if (th.kind === 'prop') { th.o.carried = c; if (th.o.solid) th.o.solid.y0 = th.o.solid.y1 = -1000; }
    else { th.o.heldBy = c; th.o.creature.act = null; th.o.creature.state = 'land'; th.o.creature.wall = null; }
    sfx('grab', 1, cr.pos);
  }
  function holdPoint(c, S, out) {   // up over the dog's back
    const cr = c.creature, f = lerp(-0.15, 0.3, S.hugeK), sway = Math.sin(gb.time.t * 3.8) * 0.08;
    let up = lerp(1.0, 3.2, S.hugeK) * (cr.cfg.height / 0.55) * 0.55;
    if (S.held) up += S.held.kind === 'prop' ? (S.held.o.hy || S.held.o.r || 0) : S.held.o.creature.cfg.height * 0.5;
    return out.set(cr.pos.x + Math.sin(cr.yaw) * f + Math.cos(cr.yaw) * sway, cr.visY + up, cr.pos.z + Math.cos(cr.yaw) * f - Math.sin(cr.yaw) * sway);
  }
  function placeHeld(S, dt) {
    const th = S.held, o = th.o, up = S.state === 'hold' ? radius(S) * 1.2 : 0;
    if (th.kind === 'prop') {
      o.pos.set(S.tip.x, S.tip.y + up - (o.hy || o.r), S.tip.z); o.vel.copy(S.tipVel);
      if (gb.props) gb.props.syncProp(o);
      const sq = 1 - 0.25 * S.squeeze; o.mesh.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    } else {
      const cr = o.creature;
      cr.pos.set(S.tip.x, S.tip.y + up - cr.cfg.height * 0.5, S.tip.z); cr.vel.copy(S.tipVel); cr.visY = cr.pos.y; cr.grounded = false;
      cr.yaw += dt * 2.5 * (1 + 3 * S.squeeze);   // it spins and wriggles
    }
  }
  function letGo(S, vx, vy, vz) {
    const th = S.held; if (!th) return;
    const o = th.o;
    if (th.kind === 'prop') { o.carried = false; o.mesh.scale.set(1, 1, 1); o.vel.set(vx, vy, vz); if (gb.props) gb.props.syncProp(o); }
    else { o.heldBy = null; o.creature.state = 'land'; o.creature.grounded = false; o.creature.vel.set(vx, vy, vz); }
    S.held = null;
  }
  function throwHeld(c, S) {
    const yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw), sp = Math.min(28, (S.huge ? 24 : 15) / Math.sqrt(Math.max(0.5, S.held.mass)));
    c.creature.yaw = Math.atan2(fx, fz);
    letGo(S, fx * sp, sp * 0.45 + 2, fz * sp);
    S.state = 'back'; sfx('throw', 1, c.creature.pos);
  }
  function pop(c, S, p) {
    p.popped = 6; p.carried = c; p.mesh.visible = false; p.mesh.scale.set(1, 1, 1);
    if (p.solid) p.solid.y0 = p.solid.y1 = -1000;
    const n = p.kind === 'beachball' ? 14 : 12, cols = p.kind === 'beachball' ? [0xe8553f, 0xf4f1ea, 0x3d95ff, 0xffb020] : [p.k.color || 0xc7ab8a, 0x8b6f52];
    const size = p.hx ? p.hx * 0.55 : p.r * 0.45;
    for (let i = 0; i < n; i++) {
      const geo = p.kind === 'beachball' ? new T.PlaneGeometry(size, size * 0.6) : new T.BoxGeometry(size * (0.4 + Math.random() * 0.6), size * 0.18, size * (0.3 + Math.random() * 0.4));
      const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.7, side: T.DoubleSide }));
      mesh.castShadow = true; mesh.userData.noBatch = true; mesh.position.copy(S.tip); scene.add(mesh);
      const a = Math.random() * Math.PI * 2, up = 3 + Math.random() * 5, out = 2 + Math.random() * 4;
      DEBRIS.push({ mesh, vel: new T.Vector3(Math.cos(a) * out, up, Math.sin(a) * out), spin: new T.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12), t: 0, flutter: p.kind === 'beachball' });
    }
    sfx('pop', 1, S.tip); if (p.kind !== 'beachball') sfx('snap', 1, S.tip);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.15);
    gb.emit('popped', p, c);
  }
  function squeeze(c, S) {
    const th = S.held;
    S.squeeze = 1; sfx('creak', 1, c.creature.pos);
    if (th.kind === 'prop') {
      if (th.o.kind === 'bowlingball') { gb.character.say(c, 'Too hard!'); sfx('clang', 0.6); return; }
      S.held = null; pop(c, S, th.o); S.state = 'back';
      gb.character.say(c, th.o.kind === 'beachball' ? 'Pop!' : 'Crunch!');
    } else {
      const id = th.o.creature.id;
      sfx(id === 'eagle' ? 'screech' : id === 'rat' ? 'squeak' : 'hiss', 1, th.o.creature.pos);
      gb.character.say(th.o, ['Eep!', 'Let go!', 'Squish!'][S.squeezes % 3]);
      if (++S.squeezes >= 3) { const a = Math.random() * Math.PI * 2; letGo(S, Math.cos(a) * 4, 7, Math.sin(a) * 4); S.state = 'back'; }   // it wriggles free
    }
  }
  // The big tail: a full-circle whip, and a slam with a shockwave.
  function shoveables(c) {
    const out = [];
    if (gb.props) for (const p of gb.props.PROPS) if (!p.carried) out.push({ b: p, m: p.k.mass, y: p.pos.y });
    for (const o of gb.character.ALL) if (o !== c && !o.off && o.state && !o.heldBy && !o.riding) out.push({ b: o.state, m: o.creature ? o.creature.cfg.mass : o.weight || 1, y: o.state.pos.y, ch: o });
    return out;
  }
  function shove(q, vx, vy, vz) {
    const k = 1 / Math.sqrt(Math.max(0.5, q.m));
    if (q.ch && !q.ch.creature) { M.ragdoll(q.ch, vx * k, vy * k, vz * k, 3); return; }
    q.b.vel.x += vx * k; q.b.vel.y = Math.max(q.b.vel.y, vy * k); q.b.vel.z += vz * k;
    if ('grounded' in q.b) q.b.grounded = false;
    if (q.b.state === 'wall') { q.b.state = 'land'; q.b.wall = null; }
  }
  function slamImpact(c, x, z) {
    sfx('thunk', 1); sfx('clang', 0.5);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.55);
    slamRing.position.set(x, L.groundAt(x, z, c.creature.pos.y + 1, 0.1, 1.5).y + 0.05, z);
    slamRing.visible = true; slamRing.userData.t = 0;
    for (const q of shoveables(c)) {
      const dx = q.b.pos.x - x, dz = q.b.pos.z - z, d = Math.hypot(dx, dz);
      if (d > 7 || Math.abs(q.y - slamRing.position.y) > 3) continue;
      const k = 1 - d / 7;
      shove(q, dx / (d || 1) * 8 * k, 4 + 9 * k, dz / (d || 1) * 8 * k);
    }
    if (gb.props) for (const tp of gb.props.TOPPLE) { if (tp.state !== 'up') continue; const dx = tp.base.x - x, dz = tp.base.z - z; if (Math.hypot(dx, dz) < 7) gb.props.toppleStart(tp, dx || 0.01, dz, 3); }
  }
  function reset(c) {
    const S = c.tail; if (!S) return;
    if (S.held) letGo(S, 0, 0, 0);
    S.state = 'idle'; S.huge = false; S.hugeK = 0; S.squeeze = 0; S.whip = S.slam = null;
    if (c.creature && c.creature.N.tail1) c.creature.N.tail1.visible = true;
  }

  // ---- input (before movement) and the tail (after it)
  gb.input.action('tail', { keys: ['KeyT'], pad: 6, hint: 'tail', touch: { label: 'Tail', slot: 'extra2' }, group: 'Shiba',
    when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && isShiba(c)); } });
  gb.input.action('bigTail', { keys: ['KeyK'], hint: 'big tail', touch: { label: 'Big tail', menu: true }, group: 'Shiba',
    when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && isShiba(c)); } });
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      if (!c.tail && !isShiba(c)) continue;
      if (!isShiba(c)) { reset(c); continue; }
      const S = st(c), I = c.intent, cr = c.creature, pressed = (n) => I.pressed && I.pressed(n);
      if (pressed('bigTail')) {
        S.huge = !S.huge;
        if (S.state === 'hook') S.state = 'back';
        sfx(S.huge ? 'morph' : 'stretch', S.huge ? 0.4 : 0.6);
        if (c.player === 0) { gb.ui.toast(S.huge ? 'BIG TAIL' : 'Tail back to normal'); gb.camera.cam.dist = S.huge ? Math.max(gb.camera.cam.dist, 7.5) : cr.cfg.camDist; }
      }
      if (pressed('tail')) {
        if (S.state === 'idle') shoot(c, S);
        else if (S.state === 'hold' || S.state === 'reel') throwHeld(c, S);
        else if (S.state === 'hook') { S.state = 'back'; cr.vel.y += 2; sfx('snap', 0.7); }   // let go and fly
      }
      if (I.roll && S.huge && S.state === 'idle') { I.roll = false; S.state = 'whip'; S.whip = { t: 0, dur: 0.75, yaw0: cr.yaw, hit: new Set() }; sfx('whoosh', 1, cr.pos); }
      if (I.crouch) {
        if ((S.state === 'hold' || S.state === 'reel') && S.held) squeeze(c, S);
        else if (S.state === 'idle' && S.huge) { S.state = 'slam'; S.slam = { t: 0, dur: 0.7, done: false }; sfx('stretch', 0.7); }
      }
      if (S.state === 'whip' || S.state === 'slam') { I.wx = I.wz = 0; I.mx = I.my = 0; I.jump = false; }
      if (S.held && !S.huge) { const k = clamp(1.1 - S.held.mass * 0.3, 0.45, 1); I.mx *= k; I.my *= k; if (I.world) { I.wx *= k; I.wz *= k; } }   // heavy things slow you down
    }
  });
  const moveTip = (S, goal, speed, dt) => { const d = S.tip.distanceTo(goal); if (d <= speed * dt) { S.tip.copy(goal); return true; } S.tip.lerp(goal, speed * dt / d); return false; };
  gb.phase('physics', (dt) => {
    for (const c of gb.character.ALL) {
      if (!c.tail || !isShiba(c)) continue;
      const S = c.tail, cr = c.creature, r0 = root(c, new T.Vector3());
      S.hugeK = damp(S.hugeK, S.huge ? 1 : 0, 6, dt); S.squeeze = Math.max(0, S.squeeze - dt * 2.5); S.t += dt;
      S.lastTip.copy(S.tip);
      switch (S.state) {
        case 'idle': S.tip.copy(r0); break;
        case 'shoot': {
          const goal = S.target ? centre(S.target, new T.Vector3()) : S.anchor;
          if (S.target && (S.target.o.carried || S.target.o.popped || S.target.o.off || S.target.o.heldBy)) { S.state = 'back'; break; }
          const reached = moveTip(S, goal, lerp(42, 34, S.hugeK), dt);
          if (r0.distanceTo(S.tip) > range(S) + 3) { S.state = 'back'; sfx('snap', 0.5); break; }
          if (!reached) break;
          if (S.target) grabbed(c, S, S.target);
          else if (S.miss) { S.state = 'back'; sfx('snap', 0.6); }
          else { S.state = 'hook'; S.rope = Math.max(1.2, tv.set(cr.pos.x, cr.pos.y + 0.35, cr.pos.z).distanceTo(S.anchor) * 0.88); sfx('thunk', 0.6, cr.pos); }   // it tightens a little: a yank
          break;
        }
        case 'reel': if (moveTip(S, holdPoint(c, S, new T.Vector3()), 14, dt)) S.state = 'hold'; placeHeld(S, dt); break;
        case 'hold': S.tip.lerp(holdPoint(c, S, new T.Vector3()), 1 - Math.exp(-14 * dt)); placeHeld(S, dt); break;
        case 'hook': {
          S.tip.copy(S.anchor);
          if (c.intent.up) S.rope = Math.max(1.2, S.rope - 7 * dt);   // hold jump: reel yourself up
          const b = tv.set(cr.pos.x, cr.pos.y + 0.35, cr.pos.z).sub(S.anchor), Ln = b.length();
          if (Ln > S.rope && Ln > 1e-3) {   // the rope pulls: on the sphere, outward speed dropped
            b.multiplyScalar(1 / Ln); cr.pos.addScaledVector(b, -(Ln - S.rope));
            const vn = cr.vel.dot(b); if (vn > 0) cr.vel.addScaledVector(b, -vn);
            if (cr.grounded && b.y < -0.2) { cr.grounded = false; cr.state = 'land'; }
          }
          if (Ln > range(S) * 1.8) { S.state = 'back'; sfx('snap'); }
          break;
        }
        case 'back': if (moveTip(S, r0, 40, dt)) S.state = 'idle'; break;
        case 'whip': {
          const w = S.whip; w.t += dt;
          const u = Math.min(1, w.t / w.dur), a = w.yaw0 + Math.PI + u * Math.PI * 2, reach = lerp(1.2, 4.3, S.hugeK) * Math.sin(Math.min(1, u * 4) * Math.PI / 2);
          cr.yaw = w.yaw0 + u * Math.PI * 2;
          S.tip.set(cr.pos.x + Math.sin(a) * reach, cr.visY + 0.35, cr.pos.z + Math.cos(a) * reach);
          const tx = Math.cos(a), tz = -Math.sin(a);
          for (const q of shoveables(c)) {
            if (w.hit.has(q.b)) continue;
            const dx = q.b.pos.x - cr.pos.x, dz = q.b.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
            if (d > reach + 0.8 || Math.abs(q.y - cr.pos.y) > 2.5) continue;
            if (Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - a), Math.cos(Math.atan2(dx, dz) - a))) > 0.45) continue;
            w.hit.add(q.b); shove(q, tx * 11 + dx / (d || 1) * 6, 6, tz * 11 + dz / (d || 1) * 6); sfx('kick', 1, cr.pos);
          }
          if (u >= 1) { S.state = 'idle'; S.whip = null; }
          break;
        }
        case 'slam': {
          const s = S.slam, fx = Math.sin(cr.yaw), fz = Math.cos(cr.yaw); s.t += dt;
          const u = s.t / s.dur, reach = lerp(1, 3.4, S.hugeK);
          const ang = u < 0.45 ? lerp(-0.3, 1.9, u / 0.45) : lerp(1.9, 3.05, Math.min(1, (u - 0.45) / 0.12));   // up and over, then down in front
          S.tip.set(cr.pos.x - fx * Math.cos(ang) * reach, cr.visY + 0.35 + Math.sin(ang) * reach * 1.1, cr.pos.z - fz * Math.cos(ang) * reach);
          if (!s.done && u >= 0.57) { s.done = true; slamImpact(c, S.tip.x, S.tip.z); }
          if (u >= 1) { S.state = 'idle'; S.slam = null; }
          break;
        }
      }
      if (dt > 0) S.tipVel.copy(S.tip).sub(S.lastTip).multiplyScalar(1 / dt);
      if (S.state === 'idle') S.tipVel.set(0, 0, 0);
    }
    for (let i = DEBRIS.length - 1; i >= 0; i--) {   // bits of popped crates and balls
      const d = DEBRIS[i], m = d.mesh;
      d.t += dt; d.vel.y -= (d.flutter ? 6 : 18) * dt;
      if (d.flutter) { d.vel.x *= Math.exp(-1.5 * dt); d.vel.z *= Math.exp(-1.5 * dt); }
      m.position.addScaledVector(d.vel, dt);
      const g = L.groundAt(m.position.x, m.position.z, m.position.y + 0.3, 0.05, 0.4).y;
      if (m.position.y < g + 0.02) { m.position.y = g + 0.02; d.vel.y *= -0.3; d.vel.x *= 0.6; d.vel.z *= 0.6; d.spin.multiplyScalar(0.5); }
      m.rotation.x += d.spin.x * dt; m.rotation.y += d.spin.y * dt; m.rotation.z += d.spin.z * dt;
      if (d.t > 3) m.scale.setScalar(Math.max(0.001, 1 - (d.t - 3) * 2));
      if (d.t > 3.5) { gb.render.dispose(m); DEBRIS.splice(i, 1); }
    }
    if (gb.props) for (const p of gb.props.PROPS) {   // popped things come back
      if (!p.popped) continue;
      p.popped -= dt;
      if (p.popped <= 0) { p.popped = 0; p.carried = false; p.mesh.visible = true; gb.props.resetProp(p); sfx('pop', 0.4); }
    }
  });
  // Drawn after the skeleton is posed: a chain from the base of the tail to its tip.
  const CURL = [[0.45, -0.35], [1.05, -0.25], [1.4, 0.15], [1.25, 0.55], [0.9, 0.55], [0.8, 0.25], [1.0, 0.1]];   // [up, forward] over the back
  gb.phase('pose', (dt) => {
    let nj = 0, nb = 0;
    if (slamRing.visible) {
      const u = (slamRing.userData.t += dt) / 0.5;
      slamRing.scale.setScalar(0.5 + u * 7); slamRing.material.opacity = Math.max(0, 0.7 * (1 - u));
      if (u >= 1) slamRing.visible = false;
    }
    for (const c of gb.character.ALL) {
      if (!c.tail || !c.creature || !c.creature.N.tail1) continue;
      const S = c.tail, cr = c.creature, active = isShiba(c) && (S.state !== 'idle' || S.hugeK > 0.03);
      cr.N.tail1.visible = !active;
      if (!active) continue;
      const r0 = root(c, new T.Vector3()), fx = Math.sin(cr.yaw), fz = Math.cos(cr.yaw), s = lerp(0.35, 2.3, S.hugeK) * (cr.cfg.height / 0.55), t = gb.time.t, pts = [r0.clone()];
      if (S.state === 'idle') {   // the big curl, wagging, over to one side so you can see past it
        const wag = Math.sin(t * 5) * 0.18;
        for (const [u, f] of CURL) { const side = (0.2 + 0.35 * u) * s + wag * u * s; pts.push(new T.Vector3(r0.x + fx * f * s + fz * side, r0.y + u * s * 0.9, r0.z + fz * f * s - fx * side)); }
        S.tip.copy(pts[pts.length - 1]);
      } else {
        const tip = S.tip, d = r0.distanceTo(tip), lf = Math.min(0.9, d * 0.12) + 0.2 * s;
        const m1 = new T.Vector3(r0.x - fx * 0.12 * s, r0.y + 0.3 * Math.max(1, s), r0.z - fz * 0.12 * s);
        for (let i = 1; i < 6; i++) { const q = m1.clone().lerp(tip, i / 6); q.y += Math.sin(Math.PI * i / 6) * lf; if (S.squeeze > 0) q.x += Math.sin(t * 40 + i) * 0.05 * S.squeeze; pts.push(i === 1 ? m1 : q); }
        pts.push(tip.clone());
      }
      const curve = new T.CatmullRomCurve3(pts), jr = radius(S) * 0.45 * (cr.cfg.height / 0.55), pr = jr * 0.72;
      const n = clamp(Math.round(curve.getLength() / lerp(0.09, 0.45, S.hugeK)), 6, TAIL_MAX);
      let prev = null;
      for (let i = 0; i < n; i++) {
        const q = curve.getPointAt(i / (n - 1), new T.Vector3());
        joints.setMatrixAt(nj++, tM.compose(q, tQ.identity(), tS.setScalar(jr * (i === n - 1 ? 1.3 : 1))));
        if (prev) {
          tDir.copy(q).sub(prev); const len = tDir.length();
          tQ.setFromUnitVectors(UP, tDir.multiplyScalar(1 / Math.max(len, 1e-6)));
          bones.setMatrixAt(nb++, tM.compose(tv.copy(prev).add(q).multiplyScalar(0.5), tQ, tS.set(pr, len, pr)));
        }
        prev = q;
      }
    }
    joints.count = nj; bones.count = nb; joints.instanceMatrix.needsUpdate = true; bones.instanceMatrix.needsUpdate = true;
  });
  // Whatever the tail holds is not pushed about by anything else.
  M.hook('reset', (c) => reset(c));
  return { reset,
    kit: {
      tailState: (c) => { const S = (c || gb.hero.hero).tail; return S ? { state: S.state, huge: S.huge, holding: S.held ? (S.held.kind === 'prop' ? S.held.o.kind : S.held.o.name) : null } : null; },
      tail: (c) => { c = c || gb.hero.hero; if (isShiba(c)) { const S = st(c); if (S.state === 'idle') shoot(c, S); else if (S.held) throwHeld(c, S); } },
      bigTail: (on, c) => { c = c || gb.hero.hero; st(c).huge = on === undefined ? !st(c).huge : !!on; return st(c).huge; }
    } };
});
