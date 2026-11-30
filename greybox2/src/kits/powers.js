/* POWERS: the druid's powers and each beast form's command (from greybox v22's 24-powers.js), for every player.
   Command (G, D-pad down, POWER) does what fits the moment, with her calling gesture:
     in the air                  -> Vine: something to grab ahead is yanked to her; otherwise it hooks the wall or
                                    ledge ahead and reels her to it
     sprinting                   -> Root wall: a climbable thicket across her path for 7 s (cars stop for it)
     crouching                   -> Root launch: a thick root punches up under her and throws her about 5 m up
     aiming at something (14 m)  -> Root snare: roots wrap it and hold it where it is for 4 s
   In a beast's form, Command uses its body:
     spider: web (wrap what is in front for 5 s, or zip to the wall ahead)   snake: constrict (hold what is in reach)
     ocelot: pounce (a huge leap that bowls over everything where it lands)   rat: squeeze (flat and fast for 3 s)
     eagle: dive and grab (carry a crate, ball, small creature or person; Command again drops it)
   Roots and silk are drawn like everything else: chains of joints and bones. A design turns powers off with
   moves.powers = false (the builder's "druid powers" switch). Targets come from gb.items.target, so content (the city's
   people and cars) can be snared: a target may give snare(seconds) to be held its own way. */
GB.module('powers', { needs: ['character', 'motion', 'input', 'camera', 'render', 'sound', 'level', 'ui', 'rig', 'hero'], uses: ['items', 'creatures', 'props'] }, (gb) => {
  const M = gb.motion, L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const SNARE_CD = 3, LAUNCH_CD = 4, SNARE_TIME = 4, VINE_CD = 1.5, WALL_CD = 6, WALL_LIFE = 7, FORM_CD = 2.5;
  const ROOTS = [], HOLDS = [], WALLS = [];
  const MAX = 480;
  const chainMesh = (color, boneColor, seg) => {
    const j = new T.InstancedMesh(new T.SphereGeometry(1, seg + 2, seg), new T.MeshStandardMaterial({ color, roughness: 0.6 }), MAX);
    const b = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, seg), new T.MeshStandardMaterial({ color: boneColor, roughness: 0.6 }), MAX);
    for (const m of [j, b]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; m.userData.noBatch = true; scene.add(m); }
    return { j, b };
  };
  const WOOD = chainMesh(0x9a7a4e, 0xe8e2d4, 6), SILK = chainMesh(0xf4f2ec, 0xf8f7f2, 5);
  const pw = (c) => c.powers || (c.powers = { snareCD: 0, launchCD: 0, wallCD: 0, vineCD: 0, formCD: 0, vine: null, carry: null, squeeze: 0, pounce: null });
  const unlocked = (c, name) => !(c.locked && c.locked.has('power:' + name));   // kits/abilities locks and unlocks them
  const hasPowers = (c) => c.player >= 0 && !(c.moves && c.moves.powers === false) && !(c.formHome && c.formHome.moves && c.formHome.moves.powers === false);
  const insideSolid = (x, y, z) => L.solids.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && y > q.y0 && y < L.topAt(q, x, z));
  const viewYaw = (c) => c.player === 0 ? gb.camera.cam.yaw : c.state.yaw + Math.PI;
  const handPos = (c, out) => { const n = c.nodes && (c.nodes.handR || c.nodes.wristR); if (n) { n.updateWorldMatrix(true, false); return out.setFromMatrixPosition(n.matrixWorld); } return out.copy(c.state.pos).setY(c.state.pos.y + 1.2); };

  // ---- what can be held: characters, crates and balls, and whatever content registers (people, cars, drones)
  function targetsFor(c) {
    let list;
    if (gb.items) list = gb.items.forChar.targets(c);
    else list = gb.character.ALL.filter((o) => o !== c && !o.off && o.state).map((o) => ({ kind: 'character', o, pos: o.state.pos, r: 0.3, h: 1.7 }));
    return list.filter((t) => ['character', 'prop', 'ped', 'car', 'drone'].includes(t.kind) && !(t.o && (t.o.riding || t.o.carried || t.o.heldBy)));
  }
  function aimFor(c, range, cone) {
    const P = c.state, yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    let best = null, bs = Infinity;
    for (const t of targetsFor(c)) {
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > range || d < 0.4 || Math.abs(t.pos.y - P.pos.y) > 4 || HOLDS.some((h) => h.t.o === t.o)) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < (cone || 0.55) && d > 3) continue;
      const s = d * (2.2 - cos);
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  const radiusOf = (t) => t.r || 0.4, heightOf = (t) => t.h || 1;
  // Hold a target where it is (roots, silk or coils).
  function hold(t, secs, by, look) {
    if (t.snare) { t.snare(secs, by); }
    else {
      const o = t.o;
      if (o.state && o.state.pos) {   // a character
        const P = o.state;
        P.vel.set(0, 0, 0);
        if (o.creature) { o.creature.act = null; if (P.state === 'wall' || P.state === 'fly') { P.state = 'land'; P.wall = null; } }
        else if (!o.rd.on) P.act = { type: 'netted', t: 0, dur: secs };
      } else if (o.vel) o.vel.set(0, 0, 0);
    }
    const pos = t.pos;
    HOLDS.push({ t, life: secs, age: 0, anchor: pos.clone(), look, by });
    const n = t.kind === 'car' ? 7 : t.kind === 'prop' ? 4 : 5, a0 = Math.random() * Math.PI * 2;
    for (let i = 0; i < n; i++) ROOTS.push({ type: 'snare', t: 0, life: secs, target: t, a: a0 + i * Math.PI * 2 / n, spin: i % 2 ? 1 : -1, seg: 7, silk: look === 'silk', coil: look === 'coil' });
    gb.emit('snared', t, by);
  }
  function yank(t, c, k) {   // pulled hard toward c
    const P = c.state, dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, d = Math.hypot(dx, dz) || 1;
    const mass = t.kind === 'prop' ? (t.o.k ? t.o.k.mass : 1) : t.o.weight || 1, s = Math.min(1.4, 2.2 / Math.sqrt(mass)) * (k || 1);
    const vx = dx / d * 11 * s, vz = dz / d * 11 * s, vy = 4.5 * s;
    if (t.kind === 'character') {
      if (t.o.creature) M.ragdoll(t.o, vx, vy, vz);
      else M.stumble(t.o, 'shove', dx / d, dz / d, 3);
    } else if (t.hit && !t.o.vel) t.hit({ x: dx / d, y: 0, z: dz / d }, 8, {}, c);
    else if (t.kind === 'ped' && t.hit) t.hit({ x: dx / d, y: 0, z: dz / d }, 8, {}, c);
    else if (t.o.vel) { t.o.vel.set(vx, vy, vz); if ('grounded' in t.o) t.o.grounded = false; }
  }
  const gesture = (c) => { const P = c.state; if (P.grounded && !P.carry && !P.swim && (!P.act || P.act.type === 'emote')) P.act = { type: 'emote', name: 'command', t: 0 }; };
  const note = (c, text) => { if (c.player === 0) gb.ui.toast(text); };

  // ---- the druid's powers
  function command(c) {
    const P = c.state, S = pw(c), I = c.intent;
    if (c.jammed) return note(c, 'Jammed!');
    if (c.creature) return unlocked(c, 'form') ? formCommand(c) : note(c, 'Not unlocked yet');
    if (P.act && P.act.type === 'netted') { P.act = null; sfx('crack', 1, P.pos); sfx('snap', 1, P.pos); note(c, 'Roots tear free!'); ROOTS.push({ type: 'column', t: 0, life: 0.8, base: P.pos.clone(), seg: 6 }); return; }
    if (c.riding || c.rd.on || c.attached) return;
    if (!P.grounded && !P.swim && !P.climb && !P.zip && !P.mantle) {
      if (!unlocked(c, 'vine')) return note(c, 'Vine: not unlocked yet');
      if (S.vineCD > 0 || S.vine) return note(c, 'Vine: ' + S.vineCD.toFixed(1) + ' s');
      return vineCast(c);
    }
    if (I.sprint && P.grounded && !P.swim) {
      if (!unlocked(c, 'wall')) return note(c, 'Root wall: not unlocked yet');
      if (S.wallCD > 0) return note(c, 'Root wall: ' + S.wallCD.toFixed(1) + ' s');
      gesture(c); return rootWall(c);
    }
    if ((P.crouch || I.down) && P.grounded && !P.swim) {
      if (!unlocked(c, 'launch')) return note(c, 'Root launch: not unlocked yet');
      if (S.launchCD > 0) return note(c, 'Root launch: ' + S.launchCD.toFixed(1) + ' s');
      return rootLaunch(c);
    }
    if (!unlocked(c, 'snare')) return note(c, 'Root snare: not unlocked yet');
    const t = aimFor(c, 14);
    if (!t) { if (gb.kit.callMount && gb.kit.callMount(c)) return; return note(c, 'Nothing to snare'); }   // nothing to snare: call the mount (content/mount)
    if (S.snareCD > 0) return note(c, 'Root snare: ' + S.snareCD.toFixed(1) + ' s');
    gesture(c);
    S.snareCD = SNARE_CD;
    hold(t, SNARE_TIME, c, 'roots');
    P.yaw = Math.atan2(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
    sfx('crack', 1, P.pos); sfx('creak', 1, P.pos);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.1);
  }
  function rootLaunch(c) {
    const P = c.state, S = pw(c);
    S.launchCD = LAUNCH_CD;
    ROOTS.push({ type: 'column', t: 0, life: 1.6, base: P.pos.clone(), seg: 6 });
    P.crouch = P.wantCrouch = false;
    P.vel.y = 13.5; P.vel.x += Math.sin(P.yaw) * 2; P.vel.z += Math.cos(P.yaw) * 2;
    P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; P.airJumps = 1; P.jumpKind = 'high'; P.act = null;
    sfx('crack', 1, P.pos); sfx('jump', 1.2, P.pos);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.3);
    gb.emit('power', c, 'launch');
  }
  function rootWall(c) {
    const P = c.state, S = pw(c);
    S.wallCD = WALL_CD;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), alongX = Math.abs(fz) >= Math.abs(fx);   // facing along z: the wall runs along x
    const cx = P.pos.x + fx * 3, cz = P.pos.z + fz * 3, y = L.groundAt(cx, cz, P.pos.y + 1, 0.3, 1.5).y;
    const W = 4.6, D = 0.7, H = 2.5;
    const solid = { x0: cx - (alongX ? W / 2 : D / 2), x1: cx + (alongX ? W / 2 : D / 2), z0: cz - (alongX ? D / 2 : W / 2), z1: cz + (alongX ? D / 2 : W / 2),
      y0: y, y1: y, ramp: null, climb: true, rootWall: true, surface: 'wood' };
    L.solids.push(solid);
    WALLS.push({ t: 0, life: WALL_LIFE, cx, cz, y, W, H, alongX, solid, seed: Math.random() * 10 });
    if (P.act && P.act.type !== 'emote') P.act = null;
    P.vel.multiplyScalar(0.5);
    sfx('crack', 1, P.pos); sfx('creak', 1, P.pos);
    if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.25);
    gb.emit('power', c, 'wall');
  }
  function hookFrom(from, range, yaw0) {   // the nearest wall or ledge ahead and up from a point
    let best = null, bestS = Infinity;
    for (const dy0 of [0, 0.15, -0.15, 0.3, -0.3]) {
      const yaw = yaw0 + dy0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let el = 0; el < 1.25; el += 0.05) {
        const sc = Math.abs(el - 0.45) + Math.abs(dy0) * 2;
        if (sc >= bestS) continue;
        const co = Math.cos(el), dx = fx * co, dy = Math.sin(el), dz = fz * co;
        for (let d = 0.8; d < range; d += 0.2) {
          const x = from.x + dx * d, y = from.y + dy * d, z = from.z + dz * d;
          if (insideSolid(x, y, z)) { bestS = sc; best = new T.Vector3(x - dx * 0.15, y - dy * 0.15, z - dz * 0.15); break; }
        }
      }
    }
    return best;
  }
  function vineCast(c, silk) {
    const P = c.state, S = pw(c), yaw = viewYaw(c);
    S.vineCD = silk ? FORM_CD : VINE_CD;
    const from = handPos(c, new T.Vector3());
    const V = S.vine = { state: 'shoot', tip: from.clone(), from: from.clone(), goal: new T.Vector3(), target: null, t: 0, silk: !!silk };
    V.target = aimFor(c, 14);
    if (V.target && V.target.kind === 'car') V.target = null;   // too heavy to yank: grapple instead
    if (!V.target) {
      const hk = hookFrom(from, 15, yaw);
      if (!hk) { V.goal.set(P.pos.x - Math.sin(yaw) * 10, P.pos.y + 4, P.pos.z - Math.cos(yaw) * 10); V.miss = true; }
      else { V.goal.copy(hk); V.miss = false; }
    }
    if (!c.creature) P.yaw = Math.atan2(-Math.sin(yaw), -Math.cos(yaw));
    sfx('stretch', 1, P.pos); sfx('whoosh', 0.6, P.pos);
    gb.emit('power', c, 'vine');
  }
  function updateVine(c, dt) {   // before her movement, so a pull carries her
    const S = pw(c), V = S.vine, P = c.state;
    if (!V) return;
    V.t += dt;
    const hand = c.creature ? P.pos.clone().setY(P.pos.y + 0.3) : handPos(c, new T.Vector3());
    const move = (goal, sp) => { const d = V.tip.distanceTo(goal); if (d <= sp * dt) { V.tip.copy(goal); return true; } V.tip.lerp(goal, sp * dt / d); return false; };
    if ((c.rd && c.rd.on) || P.swim) V.state = 'back';
    if (V.state === 'shoot') {
      const t = V.target, goal = t ? new T.Vector3(t.pos.x, t.pos.y + heightOf(t) * 0.5, t.pos.z) : V.goal;
      if (!move(goal, 45)) { V.from.copy(hand); return; }
      if (t) { yank(t, c); sfx('snap', 1, P.pos); V.state = 'back'; }
      else if (V.miss) { V.state = 'back'; sfx('snap', 0.5, P.pos); }
      else { V.state = 'pull'; V.t = 0; sfx('thunk', 0.6, P.pos); }
    } else if (V.state === 'pull') {   // reel her in toward the hook
      const to = new T.Vector3().subVectors(V.goal, P.pos).add(new T.Vector3(0, -1.2, 0)), d = to.length();
      if (d < 1.1 || V.t > 1.6 || (P.grounded && V.t > 0.3)) { V.state = 'back'; P.vel.multiplyScalar(0.35); P.vel.y = Math.max(P.vel.y, 3.5); }   // pop up to grab the ledge
      else { P.vel.copy(to.multiplyScalar(16 / d)); P.grounded = false; if (!c.creature) { P.act = null; P.glide = false; } else P.state = 'land'; }
    } else if (V.state === 'back') { if (move(hand, 40)) S.vine = null; }
    V.from.copy(hand);
  }
  function vinePoints(V) {
    const a = V.from, b = V.state === 'pull' ? V.goal : V.tip, n = 10, d = a.distanceTo(b), out = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), p = new T.Vector3().lerpVectors(a, b, f);
      p.y -= Math.sin(f * Math.PI) * Math.min(0.6, d * 0.05) * (V.state === 'pull' ? 0.3 : 1);
      out.push([p, lerp(0.03, 0.02, f)]);
    }
    return out;
  }

  // ---- in a beast's form
  function formCommand(c) {
    const S = pw(c), cr = c.creature, id = cr.id;
    if (S.carry) return dropCarry(c);
    if (S.formCD > 0) return note(c, 'Ready in ' + S.formCD.toFixed(1) + ' s');
    if (id === 'spider') {
      const t = aimFor(c, 5, 0.4);
      if (t) { hold(t, 5, c, 'silk'); sfx('stretch', 1, cr.pos); S.formCD = FORM_CD; return; }
      return vineCast(c, true);
    }
    if (id === 'snake') {
      const t = aimFor(c, 2.8, 0.3);
      if (!t) return note(c, 'Nothing in reach');
      cr.pos.lerp(t.pos, 0.5); hold(t, 4, c, 'coil'); cr.act = { name: 'coil', t: 0, dur: 4, lock: true }; sfx('hiss', 1, cr.pos); S.formCD = FORM_CD; return;
    }
    if (id === 'ocelot' || id === 'shiba') {   // pounce
      if (cr.state !== 'land') return;
      const t = aimFor(c, 12, 0.6), yaw = cr.yaw;
      const to = t ? t.pos : new T.Vector3(cr.pos.x + Math.sin(yaw) * 9, cr.pos.y, cr.pos.z + Math.cos(yaw) * 9);
      const dx = to.x - cr.pos.x, dz = to.z - cr.pos.z, d = Math.max(2, Math.hypot(dx, dz)), air = 0.9;
      cr.vel.set(dx / air, 9, dz / air); cr.grounded = false; cr.yaw = Math.atan2(dx, dz);
      S.pounce = { t: 0, d, vx: dx / air, vz: dz / air }; S.formCD = FORM_CD; sfx('roar', 1, cr.pos); return;
    }
    if (id === 'rat') { S.squeeze = 3; sfx('squeak', 1, cr.pos); S.formCD = 4; return; }
    if (id === 'eagle') {
      const t = targetsFor(c).filter((q) => (q.kind === 'prop' && q.o.k && q.o.k.carry) || (q.kind === 'character' && q.o.creature && (q.o.weight || 1) <= 1.2) || (q.kind === 'ped' && q.carry))
        .map((q) => [q, Math.hypot(q.pos.x - cr.pos.x, q.pos.z - cr.pos.z)]).filter(([q, d]) => d < 12 && q.pos.y < cr.pos.y + 1).sort((a, b) => a[1] - b[1])[0];
      if (!t) return note(c, 'Nothing to grab');
      S.carry = { t: t[0], swoop: 0 }; t[0].o.heldBy = c; if (t[0].kind === 'prop') t[0].o.carried = c; if (t[0].carry) t[0].carry(true); sfx('screech', 1, cr.pos); S.formCD = 1; return;
    }
    note(c, 'This form has no command yet');
  }
  function dropCarry(c) {
    const S = pw(c), o = S.carry.t.o;
    o.heldBy = null; if (o.carried === c) o.carried = false; if (S.carry.t.carry) S.carry.t.carry(false); if (o.vel) o.vel.copy(c.creature.vel); if (o.state && o.state.vel) o.state.vel.copy(c.creature.vel);
    S.carry = null; sfx('flap', 1, c.creature.pos);
  }
  function updateForm(c, dt) {
    const S = pw(c), cr = c.creature;
    if (!cr) { S.squeeze = 0; S.pounce = null; if (S.carry) { const o = S.carry.t.o; o.heldBy = null; if (o.carried === c) o.carried = false; S.carry = null; } return; }
    if (S.squeeze > 0) {   // flat and fast
      S.squeeze -= dt;
      if (!S.squeezeBase) S.squeezeBase = { run: cr.cfg.run, walk: cr.cfg.walk };
      cr.cfg.run = S.squeezeBase.run * 1.6; cr.cfg.walk = S.squeezeBase.walk * 1.6;
      cr.body.scale.y = cr.body.scale.x * 0.55;
      if (S.squeeze <= 0) { Object.assign(cr.cfg, S.squeezeBase); S.squeezeBase = null; cr.body.scale.y = cr.body.scale.x; }
    }
    if (S.pounce) {   // where it lands, everything goes over
      S.pounce.t += dt;
      if (!cr.grounded || S.pounce.t < 0.25) { cr.vel.x = S.pounce.vx; cr.vel.z = S.pounce.vz; }   // the leap keeps its speed until it lands
      if (S.pounce.t > 0.25 && cr.grounded) {
        S.pounce = null; sfx('thud', 1, cr.pos);
        if (c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, 0.35);
        for (const t of targetsFor(c)) {
          const dx = t.pos.x - cr.pos.x, dz = t.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
          if (d > cr.cfg.radius + 2.2 || Math.abs(t.pos.y - cr.pos.y) > 2) continue;
          const nx = dx / (d || 1), nz = dz / (d || 1);
          if (t.kind === 'character') { if (t.o.creature) M.ragdoll(t.o, nx * 5, 3, nz * 5); else M.knock(t.o, nx, nz, true); }
          else if (t.hit) t.hit({ x: nx, y: 0, z: nz }, 9, {}, c);
          else if (t.o.vel) t.o.vel.set(nx * 6, 3, nz * 6);
        }
      }
    }
    if (S.carry) {   // in the talons
      const o = S.carry.t.o, at = new T.Vector3(cr.pos.x, cr.pos.y - 0.45, cr.pos.z);
      if (o.state && o.state.pos) { o.state.pos.copy(at); o.state.vel.set(0, 0, 0); if (o.creature) { o.creature.visY = at.y; o.creature.grounded = false; } }
      else if (o.isPed) { o.pos.copy(at); o.pos.y -= 1.75 * (o.scale || 1); o.vel.set(0, 0, 0); }   // a person hangs from the talons by the shoulders
      else if (o.pos) { o.pos.copy(at); o.pos.y -= (o.hy || o.r || 0.3) * 2; if (o.vel) o.vel.set(0, 0, 0); if (gb.props) gb.props.syncProp(o); }
    }
  }

  // ---- the frame
  gb.input.action('power', { keys: ['KeyG'], pad: 13, hint: 'power (in the air: vine, sprinting: wall, crouched: launch, aimed: snare)', touch: { label: 'POWER', slot: 'power' }, group: 'Powers',
    when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && hasPowers(c)); } });
  gb.phase('think', (dt) => {
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || !hasPowers(c)) continue;
      const S = pw(c);
      for (const k of ['snareCD', 'launchCD', 'wallCD', 'vineCD', 'formCD']) S[k] = Math.max(0, S[k] - dt);
      if ((c.intent.pressed && c.intent.pressed('power')) || c.intent.power) { c.intent.power = false; command(c); }
      updateVine(c, dt);
      updateForm(c, dt);
    }
  });
  const rM = new T.Matrix4(), rQ = new T.Quaternion(), rS = new T.Vector3(), rD = new T.Vector3(), rUp = new T.Vector3(0, 1, 0), rMid = new T.Vector3();
  function rootPoints(r) {
    const g = smooth(clamp(r.t / 0.35, 0, 1)) * (1 - smooth(clamp((r.t - r.life + 0.5) / 0.5, 0, 1)));   // burst out, sink back
    const out = [];
    if (r.type === 'column') {
      const h = 2.6 * g;
      for (let i = 0; i < r.seg; i++) { const f = i / (r.seg - 1); out.push([new T.Vector3(r.base.x + 0.12 * Math.sin(f * 4 + r.t * 3), r.base.y + h * f, r.base.z + 0.12 * Math.cos(f * 4)), lerp(0.16, 0.07, f)]); }
      return out;
    }
    const t = r.target, c = t.pos, h = heightOf(t) * 0.95, R0 = radiusOf(t) + 0.9;
    for (let i = 0; i < r.seg; i++) {
      const f = i / (r.seg - 1), reach = f * g;
      const ang = r.a + r.spin * (reach * (r.coil ? 6 : 3.2) + 0.08 * Math.sin(r.t * 9 + i));   // spiralling round it, twitching as it holds
      const rad = lerp(R0, radiusOf(t) + 0.06, Math.min(1, reach * 1.4));
      out.push([new T.Vector3(c.x + Math.cos(ang) * rad, c.y + h * reach, c.z + Math.sin(ang) * rad), lerp(r.silk ? 0.035 : 0.07, 0.03, f)]);
    }
    return out;
  }
  function wallChains(w) {   // a thicket: crossing roots rising out of the ground
    const g = smooth(clamp(w.t / 0.4, 0, 1)) * (1 - smooth(clamp((w.t - w.life + 0.6) / 0.6, 0, 1))), H = w.H * g, out = [];
    w.solid.y1 = w.y + H;   // the collider grows and sinks with it
    for (let i = 0; i < 7; i++) {
      const u = (i / 6 - 0.5) * w.W, lean = (i % 2 ? 1 : -1) * 0.9, chain = [];
      for (let k = 0; k < 6; k++) {
        const f = k / 5, along = u + lean * f + 0.15 * Math.sin(w.seed + i * 2.1 + f * 5), side = 0.18 * Math.sin(w.seed + i + f * 7);
        const x = w.alongX ? w.cx + along : w.cx + side, z = w.alongX ? w.cz + side : w.cz + along;
        chain.push([new T.Vector3(x, w.y + H * f, z), lerp(0.11, 0.045, f)]);
      }
      out.push(chain);
    }
    return out;
  }
  gb.phase('react', (dt) => {
    // whatever is held stays where it was caught
    for (let i = HOLDS.length - 1; i >= 0; i--) {
      const h = HOLDS[i], o = h.t.o;
      h.age += dt;
      if (h.age >= h.life || o.off) { HOLDS.splice(i, 1); if (o.state && o.state.act && o.state.act.type === 'netted') o.state.act = null; continue; }
      if (h.t.snare) continue;   // content holds its own
      const p = o.state && o.state.pos ? o.state : o;
      p.pos.x = h.anchor.x; p.pos.z = h.anchor.z; if (p.pos.y > h.anchor.y) p.pos.y = h.anchor.y;
      if (p.vel) p.vel.set(0, Math.min(0, p.vel.y), 0);
    }
    for (let i = WALLS.length - 1; i >= 0; i--) { const w = WALLS[i]; w.t += dt; if (w.t >= w.life) { L.solids.splice(L.solids.indexOf(w.solid), 1); WALLS.splice(i, 1); } }
    for (let i = ROOTS.length - 1; i >= 0; i--) { const r = ROOTS[i]; r.t += dt; if (r.t >= r.life) ROOTS.splice(i, 1); }
  });
  gb.phase('pose', () => {
    const wood = [], silk = [];
    for (const r of ROOTS) (r.silk ? silk : wood).push(rootPoints(r));
    for (const w of WALLS) wood.push(...wallChains(w));
    for (const c of gb.character.ALL) if (c.powers && c.powers.vine) (c.powers.vine.silk ? silk : wood).push(vinePoints(c.powers.vine));
    for (const [chains, mesh] of [[wood, WOOD], [silk, SILK]]) {
      let nj = 0, nb = 0;
      for (const pts of chains) pts.forEach(([p, rad], k) => {
        if (nj < MAX) mesh.j.setMatrixAt(nj++, rM.compose(p, rQ.identity(), rS.setScalar(rad)));
        if (k && nb < MAX) {
          const q = pts[k - 1][0]; rD.subVectors(p, q); const len = rD.length();
          rQ.setFromUnitVectors(rUp, len > 1e-6 ? rD.multiplyScalar(1 / len) : rUp);
          mesh.b.setMatrixAt(nb++, rM.compose(rMid.addVectors(p, q).multiplyScalar(0.5), rQ, rS.set(rad * 0.75, Math.max(len, 1e-4), rad * 0.75)));
        }
      });
      mesh.j.count = nj; mesh.b.count = nb; mesh.j.instanceMatrix.needsUpdate = true; mesh.b.instanceMatrix.needsUpdate = true;
    }
  });
  M.hook('reset', (c) => { if (c.powers) { c.powers.vine = null; } });
  return { WALLS, HOLDS, hold, command,
    kit: {
      power: (c) => command(c || gb.hero.hero),
      powerState: (c) => { const S = pw(c || gb.hero.hero); return { snare: S.snareCD, launch: S.launchCD, wall: S.wallCD, vine: S.vineCD, form: S.formCD, vining: S.vine ? S.vine.state : null, carrying: !!S.carry, squeeze: S.squeeze > 0 }; },
      snared: () => HOLDS.map((h) => h.t.o),
      rootWalls: () => WALLS.length
    } };
});
