'use strict';
/* SECOND CHANCE - actors: the player (always seen in full, from behind), the Hollows, and how they fight. */
(function () {
  const G = SC.gfx, W = SC.world, T = SC.T, P = SC.pose, FX = G.fx;
  const E = SC.enemies = [];
  const v3 = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const _a = v3(), _b = v3(), _c = v3();
  const combat = SC.combat = { tokens: 0, maxTokens: 2, freeze: null };
  SC.time = { scale: 1, hitstop: 0, slowT: 0, slowK: 1 };
  SC.slowmo = (k, t) => { SC.time.slowK = k; SC.time.slowT = t; };

  /* nobody ends up in the river: if a step lands over the water, it is taken back */
  function keepDry(a) {
    if (W.dry(a.pos.x, a.pos.z, a.pos.y)) { a.dryX = a.pos.x; a.dryZ = a.pos.z; }
    else if (a.dryX !== undefined) { a.pos.x = a.dryX; a.pos.z = a.dryZ; } else a.pos.x = Math.min(a.pos.x, 46);
  }
  /* a dash to a point, walked in short steps: it stops at a wall or a railing instead of landing on the far side of it */
  function sweep(a, tx, tz) {
    const dx = tx - a.pos.x, dz = tz - a.pos.z, n = Math.min(60, Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2)));
    for (let i = 0; i < n; i++) { a.pos.x += dx / n; a.pos.z += dz / n; W.collide(a.pos, a.r, a.pos.y, a.h); keepDry(a); }
  }
  function physics(a, dt) {
    // anything fast (a dodge, a knock-back, a thrown Hollow) is walked in short steps, so that on a slow frame it cannot
    // pass clean through a railing
    const n = Math.min(8, Math.max(1, Math.ceil(Math.hypot(a.vel.x, a.vel.z) * dt / 0.2))), h = dt / n;
    for (let i = 0; i < n; i++) {
      a.pos.x += a.vel.x * h; a.pos.z += a.vel.z * h;
      const lim = W.limits || [-45.5, -45.6, 64.6, 49.5]; a.pos.x = SC.clamp(a.pos.x, lim[0], lim[2]); a.pos.z = SC.clamp(a.pos.z, lim[1], lim[3]);
      W.collide(a.pos, a.r, a.pos.y, a.h); keepDry(a);
    }
    const g = W.ground(a.pos.x, a.pos.z, a.pos.y);
    if (a.onGround) { if (a.pos.y - g <= T.step + 0.06) { a.pos.y = g; a.vy = 0; } else a.onGround = false; }
    if (!a.onGround) {
      a.vy -= T.gravity * dt; a.pos.y += a.vy * dt;
      if (a.pos.y <= g) { a.pos.y = g; a.onGround = true; if (a.vy < -9 && a.landed) a.landed(a.vy); a.vy = 0; }
    }
  }
  const fwd = (yaw, out) => out.set(Math.sin(yaw), 0, Math.cos(yaw));
  /* weight on a moving body: lean into a start, bank into a bend, sit back to stop, pivot on a planted foot, and lean
     into stairs going up and back coming down. Added on top of whatever pose he is in */
  const add3 = (a, x, y, z) => [(a ? a[0] : 0) + x, (a ? a[1] : 0) + y, (a ? a[2] : 0) + z];
  function weight(pose, dt) {
    const pl = SC.player, o = Object.assign({}, pose), sp = pl.speed;
    const yawV = SC.angDiff(pl.wYaw === undefined ? pl.yaw : pl.wYaw, pl.yaw) / Math.max(dt, 1e-3); pl.wYaw = pl.yaw;
    const acc = (sp - (pl.wSp || 0)) / Math.max(dt, 1e-3); pl.wSp = sp;
    const climb = (pl.pos.y - (pl.wY === undefined ? pl.pos.y : pl.wY)) / Math.max(dt, 1e-3); pl.wY = pl.pos.y;
    pl.wLean = SC.damp(pl.wLean || 0, acc > 6 && sp < T.playerSpeed * 0.9 ? 0.2 : 0, 10, dt);
    pl.wBank = SC.damp(pl.wBank || 0, SC.clamp(-yawV * 0.045, -0.24, 0.24) * Math.min(1, sp / 4), 9, dt);
    pl.wStair = SC.damp(pl.wStair || 0, pl.onGround && sp > 1 ? SC.clamp(climb / Math.max(sp, 1) * 1.6, -0.6, 0.6) : 0, 8, dt);
    let fx = pl.wLean + pl.wStair * 0.32, rz = pl.wBank, dy = 0;
    if (pl.stopT > 0) { const k = pl.stopT / 0.3; fx -= 0.2 * k; dy -= 0.07 * k; o.thL = add3(o.thL, -0.35 * k, 0, 0); o.shnL = add3(o.shnL, 0.45 * k, 0, 0); o.thR = add3(o.thR, 0.25 * k, 0, 0); }
    if (pl.pivotT) { const k = Math.min(1, pl.pivotT / 0.12); rz += pl.pivotDir * 0.22 * k; o.hips = add3(o.hips, 0, pl.pivotDir * 0.35 * k, 0); dy -= 0.05 * k; }
    if (pl.wStair > 0.05) { o.thL = add3(o.thL, -0.3 * pl.wStair, 0, 0); o.thR = add3(o.thR, -0.3 * pl.wStair, 0, 0); }
    o.spine = add3(o.spine, fx, 0, rz); if (dy) o.y = (o.y || 0) + dy;
    return o;
  }

  /* ====================== PLAYER ====================== */
  const pl = SC.player = {
    pos: v3(0, 0, 41), vel: v3(), vy: 0, yaw: Math.PI, r: 0.4, h: 1.8, onGround: true,
    state: 'idle', st: 0, t: 0, hp: T.hp, meter: 0, path: null, rank: 1, chance: 1, echoes: 0,
    combo: 0, inv: 0, dodgeCd: 0, runPh: 0, control: true, lift: 0, speed: 0, visY: 0, stats: { finishers: 0, kills: 0, perfect: 0, chances: 0, counters: 0, splats: 0, blasts: 0 }, scrip: 0, counterT: 0, climbPh: 0
  };
  pl.init = function () {
    pl.model = SC.makeHumanoid('hero'); G.scene.add(pl.model.group);
    pl.chains = [];
    for (let i = 0; i < 6; i++) {
      const tx = G.tex.chain.clone(); tx.wrapS = THREE.RepeatWrapping; tx.needsUpdate = true;
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), 2)); geo.setIndex([0, 1, 2, 2, 1, 3]);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }));
      m.frustumCulled = false; m.visible = false; m.renderOrder = 15; G.scene.add(m); pl.chains.push({ m, tx, target: null });
    }
  };
  pl.setPath = function (id) {
    pl.path = id; const p = SC.PATHS[id]; pl.model.setGlow(p.color, p.css); SC.emit('path', id);
  };
  pl.maxHp = () => T.hp + 25 * SC.up.hp;
  pl.cost = () => T.powerCost - 6 * SC.up.well;
  const dmgMul = () => 1 + 0.2 * SC.up.dmg;
  pl.heal = n => { pl.hp = Math.min(pl.maxHp(), pl.hp + n); };
  pl.gain = n => { if (pl.path) pl.meter = Math.min(T.meter, pl.meter + n); };
  pl.hand = function (out) { return pl.model.bones.haL.getWorldPosition(out); };
  pl.place = function (x, y, z, yaw) { pl.pos.set(x, y, z); pl.dryX = undefined; pl.vel.set(0, 0, 0); pl.vy = 0; pl.onGround = true; pl.visY = y; if (yaw !== undefined) pl.yaw = yaw; pl.model.group.position.copy(pl.pos); pl.model.group.rotation.y = pl.yaw; };
  pl.setState = function (s) { pl.state = s; pl.st = 0; };
  pl.landed = function (vy) { FX.puff(pl.pos, 3, 0.7); SC.audio.sfx('land'); SC.cam.shake(0.12); SC.input.rumble(0.35, 0.2, 90); pl.model.anim.land(Math.min(6.5, -(vy || -10) * 0.36));
    // a long drop taken at a run: roll out of it and keep going
    if ((vy || 0) < -9.5 && pl.state !== 'drop' && (pl.state === 'run' || pl.state === 'idle') && Math.hypot(pl.vel.x, pl.vel.z) > 2.2 && pl.control) { pl.setState('landroll'); pl.rdx = Math.sin(pl.yaw); pl.rdz = Math.cos(pl.yaw); FX.puff(pl.pos, 5, 1); } };
  SC.on('bark', who => { if (!who && !combat.active && pl.state === 'idle' && pl.control && pl.onGround) pl.fid = { fn: (t, k) => P.shrug(k), dur: 1.5, k: 0 }; });

  function alive(e) { return e && !e.gone && e.state !== 'dead' && e.state !== 'spawn'; }
  function pickTarget(maxD, minDot, dx, dz, skip) {
    const lk = SC.cam.lock;
    if (alive(lk) && lk !== skip && SC.dist2(pl.pos.x, pl.pos.z, lk.pos.x, lk.pos.z) < maxD * 1.7) return lk;
    let best = null, bs = 1e9;
    for (const e of E) {
      if (!alive(e) || e === skip || Math.abs(e.pos.y - pl.pos.y) > 2.2) continue;
      const ex = e.pos.x - pl.pos.x, ez = e.pos.z - pl.pos.z, d = Math.hypot(ex, ez); if (d > maxD) continue;
      const dot = d < 0.01 ? 1 : (ex * dx + ez * dz) / d; if (dot < minDot && d > 1.2) continue;
      const s = d - dot * 2.2; if (s < bs) { bs = s; best = e; }
    }
    return best;
  }
  SC.pickTarget = pickTarget;
  function face(x, z) { pl.yaw = Math.atan2(x - pl.pos.x, z - pl.pos.z); }

  /* What Dez throws, by number: 0 jab, 1 cross, 4 hook, 2 the kick that ends the string, 3 the PAST DUE leap;
     5 a flying knee off a run, 6 a rising elbow out of a dodge. NEXT is what an extra tap chains into. */
  const DMG = [8, 10, 19, 24, 12, 15, 14], NEXT = { 0: 1, 1: 4, 4: 2, 2: 3, 5: 1, 6: 4 }, SND = ['jab', 'cross', 'kick', 'slam', 'body', 'kick', 'cross'];
  const HEAVY = { 2: 1, 5: 1, 6: 1 };
  /* standing above them (a crate, a car, a platform): attack drops him onto them from above, with the slam */
  function dropTarget(dx, dz) {
    let best = null, bs = 9;
    for (const e of E) { if (!e.hittable()) continue; const dy = pl.pos.y - e.pos.y; if (dy < 0.9 || dy > 3.4) continue;
      const ex = e.pos.x - pl.pos.x, ez = e.pos.z - pl.pos.z, d = Math.hypot(ex, ez); if (d > 4.8) continue; const dot = d > 0.01 ? (ex * dx + ez * dz) / d : 1; if (dot < -0.3 && d > 1.2) continue;
      const sc = d - dot * 1.5; if (sc < bs) { bs = sc; best = e; } }
    return best;
  }
  function startDrop(e) {
    const dx = e.pos.x - pl.pos.x, dz = e.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1, H = pl.pos.y - e.pos.y, vy0 = 3.4, g = T.gravity;
    const tf = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * H)) / g, reach = Math.max(0, d - e.r - 0.7);
    pl.setState('drop'); face(e.pos.x, e.pos.z); pl.onGround = false; pl.vy = vy0; pl.vel.set(dx / d * reach / tf, 0, dz / d * reach / tf); pl.inv = Math.max(pl.inv, 0.5);
    SC.audio.sfx('leap'); SC.audio.sfx('effort', 1); pl.stats.drops = (pl.stats.drops || 0) + 1;
  }
  /* somebody on the ground in front and nobody standing closer: the stomp instead of a punch */
  function downed(dx, dz) {
    let best = null, bd = 2.1;
    for (const e of E) { if (!e.hittable() || Math.abs(e.pos.y - pl.pos.y) > 1.2) continue; const ex = e.pos.x - pl.pos.x, ez = e.pos.z - pl.pos.z, d = Math.hypot(ex, ez);
      if (e.state !== 'down') { if (d < 2.2) return null; continue; } if (e.st < 1.2 && d < bd) { bd = d; best = e; } }
    return best;
  }
  function startAttack(i, mx, mz, mag) {
    pl.spin = i === 2 && E.filter(e => e.hittable() && SC.dist2(e.pos.x, e.pos.z, pl.pos.x, pl.pos.z) < 3.0 && Math.abs(e.pos.y - pl.pos.y) < 1.5).length >= 2;
    pl.setState('attack'); pl.combo = i; pl.hitDone = false; pl.queued = false; pl.sinceDodge = 9; pl.runT = 0;
    SC.audio.sfx('effort', HEAVY[i] || i === 3 ? 1 : 0);
    const dx = mag > 0.3 ? mx : Math.sin(pl.yaw), dz = mag > 0.3 ? mz : Math.cos(pl.yaw);
    const t = i === 7 ? pl.stompE : pickTarget(4.4, 0.15, dx, dz);
    if (i === 7 && t) t.st = Math.min(t.st, 0.8);   // pinned: he does not get up while the heel is coming down
    const far = i === 3 ? 4 : i === 5 ? 5.2 : i === 7 ? 1.6 : 3.2;
    if (t) { face(t.pos.x, t.pos.z); const d = SC.dist2(pl.pos.x, pl.pos.z, t.pos.x, t.pos.z) - (t.r + (i === 3 ? 0.6 : 1.0)); pl.lunge = SC.clamp(d, 0, far) / P.ATTACK[i].hit; }
    else { if (mag > 0.3) pl.yaw = Math.atan2(mx, mz); pl.lunge = i === 5 ? 9 : far; }
    SC.audio.sfx('whoosh', i);
  }
  function pastDue() {
    const path = SC.PATHS[pl.path || 'ember'], f = fwd(pl.yaw, _a), R = 2.7; let hits = 0;
    _b.copy(pl.pos).addScaledVector(f, 0.9);
    FX.ring(_b, path.color, 0.5, R, 0.4); FX.puff(_b, 4, 1); _c.copy(_b); _c.y += 2; FX.word('PAST DUE!', _c, path.cssHot, 1.9); FX.light(_b, path.color, 70, 0.35);
    for (const e of E) { if (!e.hittable() || Math.abs(e.pos.y - pl.pos.y) > 1.9) continue;
      const ex = e.pos.x - _b.x, ez = e.pos.z - _b.z, d = Math.hypot(ex, ez) || 0.01; if (d > R + e.r) continue;
      e.hit(Math.round(24 * dmgMul()), ex / d, ez / d, { heavy: true, combo: 3 }); hits++; }
    for (const c of W.crates) if (c.alive && SC.dist2(c.x, c.z, _b.x, _b.z) < R && Math.abs(c.y - pl.pos.y) < 1.5) W.breakCrate(c);
    for (const b of W.barrels) if (b.alive && SC.dist2(b.x, b.z, _b.x, _b.z) < R && Math.abs(b.y - pl.pos.y) < 1.5) W.lightBarrel(b);
    SC.time.hitstop = hits ? 0.12 : 0.04; SC.cam.shake(0.6); SC.audio.sfx('slam'); if (hits) pl.gain(10);
  }
  function stomp() {
    const f = fwd(pl.yaw, _a); _b.copy(pl.pos).addScaledVector(f, 0.85); let hits = 0;
    for (const e of E) { if (!e.hittable() || e.state !== 'down' || Math.abs(e.pos.y - pl.pos.y) > 1.2) continue; if (SC.dist2(e.pos.x, e.pos.z, _b.x, _b.z) > 1.35 + e.r) continue;
      e.hit(Math.round(17 * dmgMul()), 0, 0, { heavy: true, snd: 'slam' }); if (e.state === 'down') e.vy = 2.2; hits++; }
    FX.ring(_b, 0xffffff, 0.3, 1.8, 0.3); FX.puff(_b, 4, 0.9);
    if (hits) { _c.copy(_b); _c.y += 1.3; FX.word('STOMP!', _c, '#ffffff', 1.5); SC.time.hitstop = 0.1; SC.cam.shake(0.45); pl.gain(8); pl.stats.stomps = (pl.stats.stomps || 0) + 1; }
    SC.audio.sfx(hits ? 'slam' : 'land');
  }
  function attackHit(i) {
    if (i === 3) { pastDue(); return; }
    if (i === 7) { stomp(); return; }
    const f = fwd(pl.yaw, _a), heavy = !!HEAVY[i], reach = i === 2 ? (pl.spin ? 2.75 : 2.5) : heavy ? 2.3 : 2.05, minDot = i === 2 ? (pl.spin ? -1.1 : -0.25) : i === 6 ? -0.4 : 0.15, path = pl.path ? SC.PATHS[pl.path] : null;
    if (pl.spin) { FX.ring(pl.pos, path ? path.color : 0xffffff, 0.5, 3.0, 0.35); _c.copy(pl.pos); _c.y += 2.3; FX.word('SPIN KICK!', _c, path ? path.cssHot : '#ffffff', 1.5); pl.stats.spins = (pl.stats.spins || 0) + 1; }
    let hits = 0;
    _b.copy(pl.pos).addScaledVector(f, 1.15); _b.y += heavy ? 1.15 : 1.3;
    if (i === 4) _b.y -= 0.25;
    FX.slash(_b, pl.yaw + (i === 1 || i === 4 ? 0.4 : -0.3), (i === 1 || i === 6) && path ? path.color : 0xffffff, heavy ? 3.2 : 2.3, (i === 0 ? -0.5 : i === 1 ? 0.45 : i === 4 ? -0.15 : i === 6 ? 1.25 : i === 5 ? 0.9 : 0.08));
    for (const e of E) {
      if (!e.hittable() || Math.abs(e.pos.y - pl.pos.y) > 1.9) continue;
      const ex = e.pos.x - pl.pos.x, ez = e.pos.z - pl.pos.z, d = Math.hypot(ex, ez);
      if (d > reach + e.r) continue;
      if (d > 0.9 && (ex * f.x + ez * f.z) / d < minDot) continue;
      e.hit(Math.round((DMG[i] + (pl.rank > 1 ? 1 : 0)) * dmgMul()), d > 0.01 ? ex / d : f.x, d > 0.01 ? ez / d : f.z, { heavy, combo: i, snd: SND[i], gut: i === 4, launch: i === 6 });
      if (i === 2 && pl.path === 'ember') e.burn = 3;
      hits++;
    }
    for (const c of W.crates) {
      if (!c.alive || Math.abs(c.y - pl.pos.y) > 1.5) continue;
      const ex = c.x - pl.pos.x, ez = c.z - pl.pos.z, d = Math.hypot(ex, ez);
      if (d < reach + 0.5 && (ex * f.x + ez * f.z) / Math.max(d, 0.01) > 0.1) { c.hp -= heavy ? 2 : 1; _c.set(c.x, c.y + c.s / 2, c.z); FX.burst(_c, 0xffffff, 1); if (c.hp <= 0) W.breakCrate(c); else SC.audio.sfx('hit', 0); hits += 0.01; }
    }
    for (const b of W.barrels) {
      if (!b.alive || Math.abs(b.y - pl.pos.y) > 1.5) continue;
      const ex = b.x - pl.pos.x, ez = b.z - pl.pos.z, d = Math.hypot(ex, ez);
      if (d < reach + 0.5 && (ex * f.x + ez * f.z) / Math.max(d, 0.01) > 0.1) { W.lightBarrel(b); _c.set(b.x, b.y + 0.8, b.z); FX.burst(_c, 0xffffff, 0.8); }
    }
    if (hits >= 1) {
      SC.time.hitstop = heavy ? 0.11 : i === 4 ? 0.07 : 0.05; SC.cam.shake(heavy ? 0.4 : 0.14); pl.gain(heavy ? 9 : 6); if (i === 4) pl.stats.combos = (pl.stats.combos || 0) + 1;
      if (i === 2 && pl.path === 'ember') { FX.ring(pl.pos, path.color, 0.6, 2.6, 0.35); FX.light(pl.pos, path.color, 40, 0.3); }
    }
  }
  function startDodge(mx, mz, mag) {
    pl.setState('dodge'); pl.perfected = false;
    pl.dodgeBack = mag <= 0.3;
    if (pl.dodgeBack) { pl.ddx = -Math.sin(pl.yaw); pl.ddz = -Math.cos(pl.yaw); } else { pl.ddx = mx / mag; pl.ddz = mz / mag; pl.yaw = Math.atan2(mx, mz); }
    pl.inv = Math.max(pl.inv, 0.3); pl.dodgeCd = T.dodgeTime + T.dodgeCool;
    FX.puff(pl.pos, 2, 0.6); SC.audio.sfx('dodge'); SC.emit('speedlines', 0.35);
  }
  function perfectDodge() {
    pl.counterT = 0.9; if (!pl.stats.perfect && SC.story.tip) SC.story.tip('counter');
    pl.perfected = true; pl.inv = Math.max(pl.inv, 0.8); pl.gain(25); pl.stats.perfect++;
    SC.slowmo(0.28, 0.75); _a.copy(pl.pos); _a.y += 2.1; FX.word('TOO SLOW!', _a, '#ffffff', 1.5);
    SC.audio.sfx('perfect'); SC.emit('speedlines', 0.8); SC.emit('flash', '#ffffff');
  }

  /* attack inside the slowdown after a late dodge: a counter that crosses the gap and lands hard */
  function startCounter() {
    const t = pickTarget(8, -1, Math.sin(pl.yaw), Math.cos(pl.yaw)); if (!t) return false;
    pl.setState('counter'); pl.cnt = { e: t, from: pl.pos.clone(), hit: false }; pl.counterT = 0; SC.time.slowT = 0; pl.inv = Math.max(pl.inv, 0.6); face(t.pos.x, t.pos.z);
    SC.audio.sfx('whoosh', 1); SC.emit('speedlines', 0.3); return true;
  }
  function updateCounter(dt) {
    const c = pl.cnt, e = c.e, path = SC.PATHS[pl.path || 'ember'];
    if (pl.st < 0.14) {
      const k = pl.st / 0.14, dx = e.pos.x - c.from.x, dz = e.pos.z - c.from.z, d = Math.hypot(dx, dz) || 1, stop = Math.max(0, d - e.r - 0.75);
      sweep(pl, c.from.x + dx / d * stop * SC.easeOut(k), c.from.z + dz / d * stop * SC.easeOut(k)); face(e.pos.x, e.pos.z);
      pl.pose = P.uppercutW; pl.poseRate = 40; pl.vel.set(0, 0, 0);
    } else {
      const dx = e.pos.x - pl.pos.x, dz = e.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1;
      // stopped short by a wall or a railing on the way: the blow finds nothing on the far side of it
      if (!c.hit && d > e.r + 1.7) c.hit = true;
      if (!c.hit) {
        c.hit = true; pl.stats.counters++;
        if (e.hittable()) { e.hit(Math.round(30 * dmgMul()), dx / d, dz / d, { heavy: true, counter: true }); if (!e.K.armor && e.state === 'down') e.vy = 8; }
        _a.copy(e.pos); _a.y += e.h * 0.7; FX.burst(_a, path.color, 2.2); _a.y += 0.9; FX.word('COUNTER!', _a, path.cssHot, 2); FX.light(_a, path.color, 60, 0.3);
        SC.time.hitstop = 0.12; SC.cam.shake(0.55); pl.gain(15); SC.audio.sfx('hit', 1);
      }
      pl.pose = P.uppercut; pl.poseRate = 45; pl.vel.set(0, 0, 0); pl.lift = Math.max(0, Math.sin((pl.st - 0.14) * 7)) * 0.35;
      if (pl.st > 0.5) { pl.lift = 0; pl.setState('idle'); }
    }
  }

  /* ---------- ladders: up a fire escape, down off a roof ---------- */
  pl.startClimb = function (L, down) {
    pl.setState('climb'); pl.cl = { L, phase: down ? 'over' : 'up', from: pl.pos.clone() }; pl.vel.set(0, 0, 0); SC.cam.lock = null; pl.onGround = false;
    if (!down) { pl.pos.set(L.x, L.y0, L.z); pl.yaw = L.yaw; }
    SC.audio.sfx('climb');
  };
  function updateClimb(dt) {
    const c = pl.cl, L = c.L; pl.vel.set(0, 0, 0);
    if (c.phase === 'up' || c.phase === 'down') {
      const dir = c.phase === 'up' ? 1 : -1; pl.pos.x = L.x; pl.pos.z = L.z; pl.yaw = L.yaw;
      pl.pos.y = SC.clamp(pl.pos.y + dir * 3.6 * dt, L.y0, L.y1); pl.climbPh += dir * dt * 9;
      if ((pl.climbPh / Math.PI | 0) !== (pl._cph | 0)) SC.audio.sfx('climb'); pl._cph = pl.climbPh / Math.PI;
      pl.pose = P.climb(pl.climbPh); pl.poseRate = 22;
      if (dir > 0 && pl.pos.y >= L.y1 - 0.02) { c.phase = 'mantle'; pl.st = 0; c.from = pl.pos.clone(); }
      if (dir < 0 && pl.pos.y <= L.y0 + 0.02) { pl.pos.y = L.y0; pl.onGround = true; pl.yaw = L.yaw + Math.PI; pl.setState('idle'); }
    } else if (c.phase === 'mantle') {
      const k = Math.min(1, pl.st / 0.42); pl.pos.set(SC.lerp(c.from.x, L.ex, k), L.y1 + Math.sin(k * Math.PI) * 0.25, SC.lerp(c.from.z, L.ez, k));
      pl.pose = P.mantle; pl.poseRate = 18;
      if (k >= 1) { pl.pos.y = L.y1; pl.onGround = true; pl.setState('idle'); SC.audio.sfx('land'); }
    } else if (c.phase === 'over') {
      const k = Math.min(1, pl.st / 0.45); pl.yaw = SC.dampAng(pl.yaw, L.yaw, 14, dt);
      pl.pos.set(SC.lerp(c.from.x, L.x, k), L.y1 - k * 0.5, SC.lerp(c.from.z, L.z, k)); pl.pose = P.mantle; pl.poseRate = 18;
      if (k >= 1) { c.phase = 'down'; pl.st = 0; }
    }
    pl.visY = pl.pos.y;
  }

  /* ---------- athletics: running at things. Low ones he vaults; higher ones, if there is somewhere to stand on top, he climbs.
     Nothing needs a button: keep running into it. The far side has to be floor, dry and inside the area. ---------- */
  const clear = (x, y, z) => !W.inSolid(x, y + 0.35, z, 0.34) && !W.inSolid(x, y + 1.0, z, 0.34) && !W.inSolid(x, y + 1.65, z, 0.34);
  const inside = (x, z) => { const L = W.limits || [-45.5, -45.6, 64.6, 49.5]; return x > L[0] + 0.5 && x < L[2] - 0.5 && z > L[1] + 0.5 && z < L[3] - 0.5; };
  function obstacle(dx, dz) {
    const feet = pl.pos.y, d0 = W.ray(pl.pos.x, feet + 0.42, pl.pos.z, dx, 0, dz, 1.1, true);
    if (d0 > 0.95) return null;
    const ex = pl.pos.x + dx * (d0 + 0.06), ez = pl.pos.z + dz * (d0 + 0.06), top = W.ground(ex, ez, feet + 2.35), h = top - feet;
    if (h < 0.45 || h > 2.35) return null;
    // how deep the top is, along the way he is going
    let depth = 0; for (let t = 0.1; t <= 2.2; t += 0.1) { if (W.ground(ex + dx * t, ez + dz * t, top + 0.05) < top - 0.06) break; depth = t; }
    if (h <= 1.3 && depth <= 1.5) {   // a vault: clear over the top, onto floor at about the same height
      for (const far of [0.65, 0.95, 1.3]) { const lx = ex + dx * (depth + far), lz = ez + dz * (depth + far), g = W.ground(lx, lz, feet + 0.65);
        if (Math.abs(g - feet) > 0.65 || !W.dry(lx, lz, g) || !inside(lx, lz) || !clear(lx, g, lz)) continue;
        const mx = ex + dx * depth * 0.5, mz = ez + dz * depth * 0.5;
        if (W.inSolid(mx, top + 0.45, mz, 0.25, true) || W.inSolid(mx, top + 1.1, mz, 0.25, true)) return null;
        return { kind: 'vault', top, tx: lx, ty: g, tz: lz }; }
      if (h > 0.95) return null;   // nothing to land on past a low wall: he stops, as he would at a parapet
    }
    if (depth >= 0.55 && h > 0.85) {   // climbing up: room to stand on the top
      const lx = ex + dx * Math.min(0.6, depth - 0.15), lz = ez + dz * Math.min(0.6, depth - 0.15);
      if (Math.abs(W.ground(lx, lz, top + 0.05) - top) < 0.08 && clear(lx, top, lz) && inside(lx, lz)) return { kind: 'climb', top, tx: lx, ty: top, tz: lz, ex, ez };
    }
    return null;
  }
  function startVault(o, dx, dz, fast) {
    pl.setState(o.kind === 'vault' ? 'vault' : 'climbup'); pl.vt = Object.assign(o, { x0: pl.pos.x, y0: pl.pos.y, z0: pl.pos.z, dx, dz, dur: o.kind === 'vault' ? (fast ? 0.42 : 0.5) : 0.72, keep: Math.max(fast ? T.playerSpeed * 1.2 : T.playerSpeed * 0.8, pl.speed) });
    pl.yaw = Math.atan2(dx, dz); pl.vel.set(0, 0, 0); pl.onGround = false; pl.pushT = 0; SC.audio.sfx(o.kind === 'vault' ? 'dodge' : 'climb'); FX.puff(pl.pos, 2, 0.6);
    const F = SC.flags || {}; if (!F.tip_vault && SC.ui.toast) { F.tip_vault = 1; SC.ui.toast(o.kind === 'vault' ? '*VAULT.* RUN AT ANYTHING LOW. KEEP PUSHING AT ANYTHING HIGHER AND DEZ CLIMBS IT.' : '*UP.* KEEP PUSHING AT ANYTHING UP TO HEAD HEIGHT AND DEZ CLIMBS IT. ANYTHING LOW, HE VAULTS.', 4.2); }
    pl.stats.vaults = (pl.stats.vaults || 0) + 1;
  }
  function updateVault(dt) {
    const v = pl.vt, k = Math.min(1, pl.st / v.dur); pl.vel.set(0, 0, 0);
    if (v.kind === 'vault') {
      const e = SC.smooth(k), bump = Math.max(0.25, v.top + 0.3 - Math.max(v.y0, v.ty));
      pl.pos.set(SC.lerp(v.x0, v.tx, e), SC.lerp(v.y0, v.ty, e) + bump * Math.sin(Math.PI * Math.min(1, k * 1.1)), SC.lerp(v.z0, v.tz, e));
      pl.pose = P.vault(k); pl.poseRate = 26;
    } else {
      // reach, pull, knee up, stand: the first half on the face of the wall, the second half on the top
      const hang = 0.42, ax = v.ex - v.dx * 0.32, az = v.ez - v.dz * 0.32;
      if (k < hang) { const u = k / hang; pl.pos.set(SC.lerp(v.x0, ax, Math.min(1, u * 2)), SC.lerp(v.y0, v.top - 1.15, SC.smooth(u)), SC.lerp(v.z0, az, Math.min(1, u * 2))); }
      else { const u = SC.smooth((k - hang) / (1 - hang)); pl.pos.set(SC.lerp(ax, v.tx, u), SC.lerp(v.top - 1.15, v.ty, Math.min(1, u * 1.6)), SC.lerp(az, v.tz, u)); }
      pl.pose = P.climbUp(k); pl.poseRate = 20;
    }
    pl.visY = pl.pos.y;
    if (k >= 1) { pl.pos.set(v.tx, v.ty, v.tz); pl.onGround = true; pl.vy = 0; pl.setState('run'); pl.vel.set(v.dx * v.keep * (v.kind === 'vault' ? 1 : 0.3), 0, v.dz * v.keep * (v.kind === 'vault' ? 1 : 0.3));
      pl.model.anim.land(v.kind === 'vault' ? 2.5 : 1.5); SC.audio.sfx('land'); pl.runT = v.kind === 'vault' ? 1 : 0; pl.runHold = v.kind === 'vault' ? pl.runHold : 0;
      // off the top of a vault into whoever is waiting: the flying knee
      if (v.kind === 'vault' && SC.input.buffered('attack', 0.35)) { SC.input.clear('attack'); startAttack(5, v.dx, v.dz, 1); } }
  }
  /* the slide: from a sprint, feet first along the ground, taking legs out from under anybody in the way */
  function startSlide(mx, mz, mag) {
    pl.setState('slide'); pl.sl = { dx: mx / mag, dz: mz / mag, hit: new Set() }; pl.yaw = Math.atan2(mx, mz); pl.inv = Math.max(pl.inv, 0.32); pl.dodgeCd = 0.55;
    FX.puff(pl.pos, 3, 0.8); SC.audio.sfx('dodge'); SC.emit('speedlines', 0.35);
  }
  function updateSlide(dt) {
    const sl = pl.sl, k = pl.st / 0.56, sp = T.playerSpeed * (1.75 - 1.3 * k);
    pl.vel.set(sl.dx * sp, 0, sl.dz * sp); pl.pose = P.slide(pl.st); pl.poseRate = 30;
    if ((pl.st * 30 | 0) % 3 === 0) FX.puff(pl.pos, 1, 0.45);
    for (const e of E) { if (sl.hit.has(e) || !e.hittable() || Math.abs(e.pos.y - pl.pos.y) > 1.2) continue;
      const ex = e.pos.x - pl.pos.x, ez = e.pos.z - pl.pos.z, d = Math.hypot(ex, ez); if (d > 1.15 + e.r) continue;
      sl.hit.add(e); e.hit(Math.round(9 * dmgMul()), sl.dx, sl.dz, { heavy: true, snd: 'kick' }); if (!e.K.armor && e.state === 'down') { e.vy = 5.5; e.st = -0.7; }   // swept: down longer than knocked down
      _a.copy(e.pos); _a.y += 1.6; if (sl.hit.size === 1) { FX.word('SWEEP!', _a, '#ffffff', 1.4); const F = SC.flags || {}; if (!F.tip_stomp) { F.tip_stomp = 1; SC.after && SC.after(0.7, () => SC.ui.toast('DOWN. *' + SC.input.name('attack') + '* ON ONE THAT IS DOWN TO STOMP.', 3.4)); } } SC.time.hitstop = 0.06; SC.cam.shake(0.3); pl.gain(8); pl.stats.sweeps = (pl.stats.sweeps || 0) + 1; }
    if (k >= 1) { pl.setState('idle'); pl.sinceDodge = 0; pl.model.anim.land(2); }
  }

  /* called by anything that tries to hurt the player; returns true if it landed */
  SC.hitPlayer = function (dmg, fx, fz, heavy) {
    if (pl.state === 'dead' || pl.state === 'finish' || pl.state === 'scripted' || pl.state === 'revive' || pl.state === 'power' || pl.state === 'climb' || pl.state === 'counter' || pl.state === 'grab' || !pl.control) return false;
    if (pl.state === 'dodge' && !pl.perfected && pl.st < (pl.path === 'shade' ? 0.3 : T.perfectWindow)) { perfectDodge(); return false; }
    if (pl.inv > 0) { if (pl.state === 'dodge') pl.stats.evaded = (pl.stats.evaded || 0) + 1; return false; }
    const L = SC.lateK(); pl.hp -= Math.round(dmg * SC.diff().hurt * (L ? L.hurt : 1)); pl.counterT = 0; const dx = pl.pos.x - fx, dz = pl.pos.z - fz, d = Math.hypot(dx, dz) || 1;
    pl.vel.set(dx / d * (heavy ? 9 : 5), 0, dz / d * (heavy ? 9 : 5));
    pl.setState(heavy ? 'down' : 'hurt'); pl.inv = heavy ? 1.5 : 0.7; pl.hurtF = (dx * Math.sin(pl.yaw) + dz * Math.cos(pl.yaw)) / d; pl.hurtS = (dx * Math.cos(pl.yaw) - dz * Math.sin(pl.yaw)) / d;
    _a.copy(pl.pos); _a.y += 1.4; FX.burst(_a, 0xff3b30, 1.4);
    if (heavy) { _a.y += 0.6; FX.word('KRAK!', _a, '#ff3b30', 1.5); }
    SC.time.hitstop = heavy ? 0.1 : 0.05; SC.cam.shake(heavy ? 0.6 : 0.3); SC.audio.sfx('hurt'); SC.emit('flash', '#ff3b30'); SC.input.rumble(heavy ? 1 : 0.75, heavy ? 1 : 0.5, heavy ? 280 : 170);
    if (pl.hp <= 0) { pl.hp = 0; die(); }
    return true;
  };
  function die() {
    if (pl.chance > 0) {
      pl.chance = 0; pl.stats.chances++; pl.setState('revive'); pl.inv = 4; SC.slowmo(0.2, 0.9); SC.emit('secondchance'); SC.input.rumble(1, 1, 600);
    } else { pl.setState('dead'); SC.cam.lock = null; SC.emit('dead'); SC.audio.sting('death'); }
  }

  /* ---------- powers: the character does every one of them in full view ---------- */
  function usePower(mx, mz, mag) {
    const path = SC.PATHS[pl.path], f = fwd(pl.yaw, _a);
    const dx = mag > 0.3 ? mx / mag : f.x, dz = mag > 0.3 ? mz / mag : f.z;
    pl.meter -= pl.cost(); pl.stats.powers = (pl.stats.powers || 0) + 1; pl.setState('power'); pl.pw = { id: pl.path, step: 0, hops: 0 }; pl.inv = Math.max(pl.inv, 1.2);
    SC.emit('power', pl.path);
    if (pl.path === 'ember') {
      const t = pickTarget(7, -0.2, dx, dz); pl.pw.from = pl.pos.clone();
      if (t) { face(t.pos.x, t.pos.z); const d = SC.dist2(pl.pos.x, pl.pos.z, t.pos.x, t.pos.z); pl.pw.dist = Math.max(0, d - 1.3); } else { if (mag > 0.3) pl.yaw = Math.atan2(mx, mz); pl.pw.dist = 2.4; }
      SC.audio.sfx('leap');
    } else if (pl.path === 'shade') {
      pl.pw.target = pickTarget(15, -0.3, dx, dz); if (!pl.pw.target && mag > 0.3) pl.yaw = Math.atan2(mx, mz);
      if (pl.pw.target) face(pl.pw.target.pos.x, pl.pw.target.pos.z);
      SC.audio.sfx('shade');
    } else {
      const t = pickTarget(11, 0.2, dx, dz); if (t) face(t.pos.x, t.pos.z); else if (mag > 0.3) pl.yaw = Math.atan2(mx, mz);
      pl.pw.targets = []; SC.audio.sfx('chainThrow');
    }
  }
  function emberImpact() {
    const path = SC.PATHS.ember, R = pl.rank > 1 ? 5.4 : 4.3, dmg = pl.rank > 1 ? 36 : 28;
    FX.ring(pl.pos, path.color, 0.8, R, 0.55); FX.ring(pl.pos, path.hot, 0.4, R * 0.7, 0.4);
    _a.copy(pl.pos); _a.y += 0.05; FX.spawn({ tex: G.tex.ink, pos: _a, ground: true, size: R * 1.1, life: 4, alpha: 0.75, rot: SC.rand(0, 6), hold: 0.7 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + SC.rand(-0.2, 0.2), r = R * SC.rand(0.45, 0.9); _b.set(pl.pos.x + Math.cos(a) * r, pl.pos.y + 0.8, pl.pos.z + Math.sin(a) * r);
      FX.spawn({ tex: G.tex.burst, pos: _b, size: 0.6, grow: 2.2, aspect: 0.55, life: SC.rand(0.3, 0.55), color: i % 2 ? path.color : path.hot, vel: v3(0, 3.5, 0), hold: 0.4 }); }
    _a.y += 2.2; FX.word(path.word, _a, path.cssHot, 2.4); FX.light(pl.pos, path.color, 140, 0.6);
    SC.cam.shake(0.9); SC.time.hitstop = 0.12; SC.audio.sfx('ember'); SC.emit('flash', path.css);
    for (const e of E) { if (!e.hittable() || Math.abs(e.pos.y - pl.pos.y) > 2.4) continue;
      const ex = e.pos.x - pl.pos.x, ez = e.pos.z - pl.pos.z, d = Math.hypot(ex, ez) || 0.01;
      if (d < R + e.r) { e.hit(dmg, ex / d, ez / d, { heavy: true, power: true }); e.burn = 3.5; } }
    for (const c of W.crates) if (c.alive && SC.dist2(c.x, c.z, pl.pos.x, pl.pos.z) < R && Math.abs(c.y - pl.pos.y) < 2) W.breakCrate(c);
    for (const b of W.barrels) if (b.alive && SC.dist2(b.x, b.z, pl.pos.x, pl.pos.z) < R && Math.abs(b.y - pl.pos.y) < 2) W.lightBarrel(b, 0.15);
  }
  function shadeStrike(t) {
    const path = SC.PATHS.shade, dx = t.pos.x - pl.pos.x, dz = t.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1;
    _a.copy(pl.pos); _a.y += 1.2; FX.slash(_a, pl.yaw, path.color, 3.4, 0.9); FX.slash(_a, pl.yaw + 0.5, 0xffffff, 2.6, -0.7);
    _a.copy(t.pos); _a.y += 2.2; FX.word(path.word, _a, path.cssHot, 1.9);
    t.hit(pl.rank > 1 ? 40 : 34, dx / d, dz / d, { heavy: true, power: true, back: true });
    FX.light(pl.pos, path.color, 70, 0.4); SC.cam.shake(0.55); SC.time.hitstop = 0.1; SC.audio.sfx('shadeHit');
  }
  function shadeDest(t) {
    // the far side of the target, so the blow lands in the back; if that spot is over an edge or
    // behind a wall, try the flanks, then settle for the near side
    const dx = t.pos.x - pl.pos.x, dz = t.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, r = t.r + 0.95;
    const tries = [[ux, uz], [-uz, ux], [uz, -ux], [-ux, -uz]];
    for (let i = 0; i < tries.length; i++) {
      const cx = tries[i][0], cz = tries[i][1];
      _a.set(t.pos.x + cx * r, t.pos.y, t.pos.z + cz * r); W.collide(_a, pl.r, t.pos.y, pl.h);
      const g = W.ground(_a.x, _a.z, t.pos.y + 0.5), ox = _a.x - t.pos.x, oz = _a.z - t.pos.z, od = Math.hypot(ox, oz);
      if (Math.abs(g - t.pos.y) > 0.7 || od < 0.5 || od > r + 0.6) continue;
      if (!W.dry(_a.x, _a.z, t.pos.y)) continue;                                               // not into the river
      if (W.ray(t.pos.x, t.pos.y + 0.4, t.pos.z, ox / od, 0, oz / od, od, true) < od - 0.02) continue;   // not through a wall, or a railing
      return _a;
    }
    return _a.copy(pl.pos);
  }
  function tetherCast() {
    const path = SC.PATHS.tether, f = fwd(pl.yaw, _a), max = pl.rank > 1 ? 5 : 3, list = [];
    for (const e of E) { if (!e.hittable() || Math.abs(e.pos.y - pl.pos.y) > 2.4) continue;
      const ex = e.pos.x - pl.pos.x, ez = e.pos.z - pl.pos.z, d = Math.hypot(ex, ez); if (d > 11) continue;
      if (d > 1.5 && (ex * f.x + ez * f.z) / d < 0.55) continue; list.push([d, e]); }
    list.sort((a, b) => a[0] - b[0]);
    pl.pw.targets = list.slice(0, max).map(a => a[1]);
    pl.pw.targets.forEach((e, i) => { e.bind(e.K.boss ? 1.8 : 3.8); e.hit(10, 0, 0, { power: true, quiet: true }); pl.chains[i].target = e; pl.chains[i].m.material.color.set(path.color); });
    if (!pl.pw.targets.length) { pl.meter = Math.min(T.meter, pl.meter + pl.cost() * 0.5); pl.chains[0].target = { pos: v3(pl.pos.x + f.x * 8, pl.pos.y, pl.pos.z + f.z * 8), h: 2.4, fake: true }; pl.chains[0].m.material.color.set(path.color); }
    FX.light(pl.pos, path.color, 60, 0.5); SC.audio.sfx('chain');
  }
  function tetherYank() {
    const path = SC.PATHS.tether, f = fwd(pl.yaw, _a), n = pl.pw.targets.length;
    pl.pw.targets.forEach((e, i) => { if (!alive(e)) return; const a = (i - (n - 1) / 2) * 0.55; e.pull = { x: pl.pos.x + Math.sin(pl.yaw + a) * 2.3, z: pl.pos.z + Math.cos(pl.yaw + a) * 2.3, t: 0.22 }; });
    if (n) { _b.copy(pl.pos).addScaledVector(f, 2); _b.y += 2.3; FX.word(path.word, _b, path.cssHot, 2); SC.cam.shake(0.5); SC.time.hitstop = 0.08; FX.ring(pl.pos, path.color, 0.5, 3.4, 0.4); }
    SC.audio.sfx('chainYank');
  }
  function updateChains() {
    for (const c of pl.chains) {
      if (!c.target) { c.m.visible = false; continue; }
      const t = c.target; if (!t.fake && !alive(t)) { c.target = null; c.m.visible = false; continue; }
      pl.hand(_a); _b.copy(t.pos); _b.y += (t.h || 1.8) * 0.6;
      _c.subVectors(_b, _a); const len = _c.length(); _c.cross(G.camera.getWorldDirection(v3())).normalize().multiplyScalar(0.11);
      const p = c.m.geometry.attributes.position;
      p.setXYZ(0, _a.x - _c.x, _a.y - _c.y, _a.z - _c.z); p.setXYZ(1, _a.x + _c.x, _a.y + _c.y, _a.z + _c.z);
      p.setXYZ(2, _b.x - _c.x, _b.y - _c.y, _b.z - _c.z); p.setXYZ(3, _b.x + _c.x, _b.y + _c.y, _b.z + _c.z); p.needsUpdate = true;
      c.tx.repeat.set(len / 0.42, 1); c.m.visible = true;
    }
  }
  function updatePower(dt) {
    const pw = pl.pw, st = pl.st, path = SC.PATHS[pw.id]; pl.vel.set(0, 0, 0);
    if (pw.id === 'ember') {
      const up = 0.36;
      if (st < up) { const k = st / up; pl.lift = Math.sin(k * Math.PI * 0.62) * 2.1; fwd(pl.yaw, _a);
        _b.copy(pl.pos); sweep(pl, pw.from.x + _a.x * pw.dist * k, pw.from.z + _a.z * pw.dist * k); pl.pose = P.leap; pl.poseRate = 22; }
      else { if (pw.step === 0) { pw.step = 1; pl.lift = 0; emberImpact(); } pl.pose = P.slamDown; pl.poseRate = 45; }
      if (st > 0.9) pl.setState('idle');
    } else if (pw.id === 'shade') {
      const t = pw.target;
      if (pw.step === 0) { pl.pose = P.cloak; pl.poseRate = 30;
        if (st > 0.16) { pw.step = 1; pw.t0 = st; _a.copy(pl.pos); FX.ink(_a, 4, 0.9); pl.model.group.visible = false; } }
      else if (pw.step === 1) {
        if (st - pw.t0 > 0.12) {
          if (alive(t)) { const d = shadeDest(t); pl.pos.copy(d); face(t.pos.x, t.pos.z); }
          else { fwd(pl.yaw, _a); for (let i = 0; i < 12; i++) { pl.pos.x += _a.x * 0.5; pl.pos.z += _a.z * 0.5; W.collide(pl.pos, pl.r, pl.pos.y, pl.h); } }
          pl.pos.y = W.ground(pl.pos.x, pl.pos.z, pl.pos.y + 0.6); pl.visY = pl.pos.y;
          pl.model.group.visible = true; _b.copy(pl.pos); _b.y -= 0.5; FX.ink(_b, 3, 0.7); pw.step = 2; pw.t0 = st; pl.model.anim.apply(P.cloak, 999, 0.016);
          if (alive(t)) shadeStrike(t);
        }
      } else {
        pl.pose = P.riseSlash; pl.poseRate = 40;
        if (st - pw.t0 > 0.22 && pl.rank > 1 && pw.hops < 1) {
          const n = pickTarget(11, -1, 0, 0, t);
          if (n && n !== t) { pw.hops++; pw.target = n; pw.step = 0; pl.st = 0.1; face(n.pos.x, n.pos.z); SC.audio.sfx('shade'); return; }
          pw.hops = 9;
        }
        if (st - pw.t0 > 0.38) pl.setState('idle');
      }
    } else {
      if (st < 0.2) { pl.pose = P.castWind; pl.poseRate = 26; }
      else if (st < 0.47) { if (pw.step === 0) { pw.step = 1; tetherCast(); } pl.pose = P.castThrow; pl.poseRate = 40; }
      else { if (pw.step === 1) { pw.step = 2; tetherYank(); } pl.pose = P.castYank; pl.poseRate = 35;
        if (st > 0.75) pl.chains.forEach(c => { c.target = null; });
        if (st > 0.92) pl.setState('idle'); }
    }
  }

  /* ---------- finisher: one of the few times the camera leaves the player's back ---------- */
  function finishable() {
    let best = null, bd = 3.2;
    for (const e of E) if (e.state === 'dazed' && Math.abs(e.pos.y - pl.pos.y) < 2) { const d = SC.dist2(pl.pos.x, pl.pos.z, e.pos.x, e.pos.z); if (d < bd) { bd = d; best = e; } }
    return best;
  }
  pl.finishable = finishable;

  /* ---------- grab and throw: pick up a Hollow that is down, and put it somewhere useful ---------- */
  const THROWABLE = { hollow: 1, knifer: 1, caller: 1 };
  function grabbable() {
    let best = null, bd = 2.6;
    for (const e of E) {
      if (!THROWABLE[e.kind] || e.gone || e.hp <= 0 || Math.abs(e.pos.y - pl.pos.y) > 1) continue;
      if (e.state !== 'down' && !(e.state === 'hurt' && e.st > 0.05) && e.state !== 'bound') continue;
      const d = SC.dist2(pl.pos.x, pl.pos.z, e.pos.x, e.pos.z); if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  pl.grabbable = grabbable;
  function startGrab(e) {
    pl.setState('grab'); pl.gr = { e, from: e.pos.clone() }; e.release(); e.state = 'carried'; e.st = 0; e.bound = 0; e.vel.set(0, 0, 0);
    face(e.pos.x, e.pos.z); SC.audio.sfx('whoosh', 1); pl.inv = Math.max(pl.inv, 0.5); SC.cam.lock = null;
    if (SC.story.tip) SC.story.tip('aim');
  }
  function updateGrab(dt, mx, mz, mag, wantAtk) {
    const g = pl.gr, e = g.e; pl.vel.set(0, 0, 0);
    if (e.gone) { pl.setState('idle'); return; }
    if (mag > 0.3 && pl.st > 0.2) pl.yaw = SC.dampAng(pl.yaw, Math.atan2(mx, mz), 9, dt);
    const lift = SC.smooth(Math.min(1, pl.st / 0.28));
    e.pos.set(SC.lerp(g.from.x, pl.pos.x, lift), pl.pos.y + lift * 2.05, SC.lerp(g.from.z, pl.pos.z, lift)); e.yaw = pl.yaw + Math.PI / 2;
    pl.pose = pl.st < 0.28 ? SC.mixPose(P.kneel(), P.lift, lift) : P.lift; pl.poseRate = 30;
    if ((pl.st > 0.35 && wantAtk) || pl.st > 1.1) {
      if (wantAtk) SC.input.clear('attack');
      const f = fwd(pl.yaw, _a); e.state = 'thrown'; e.st = 0; e.vel.set(f.x * 17, 0, f.z * 17); e.vy = 3.5; e.onGround = false; e.splatted = false;
      e.pos.set(pl.pos.x + f.x * 0.9, pl.pos.y + 1.6, pl.pos.z + f.z * 0.9);
      pl.setState('hurl'); SC.audio.sfx('whoosh', 0); SC.cam.shake(0.25); pl.stats.throws = (pl.stats.throws || 0) + 1;
    }
  }
  function startFinisher(e) {
    pl.setState('finish'); pl.fin = { e, step: 0 }; pl.inv = 3; combat.freeze = e; e.state = 'held'; e.st = 0; e.vel.set(0, 0, 0);
    const dx = pl.pos.x - e.pos.x, dz = pl.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 1;
    sweep(pl, e.pos.x + dx / d * (e.r + 0.9), e.pos.z + dz / d * (e.r + 0.9));
    face(e.pos.x, e.pos.z); e.yaw = Math.atan2(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z);
    SC.cam.lock = null; SC.cam.finisher(pl, e); SC.slowmo(0.45, 0.5); SC.audio.sfx('finishWind'); SC.emit('letterbox', true);
  }
  function updateFinisher(dt) {
    const f = pl.fin, e = f.e, st = pl.st, path = SC.PATHS[pl.path || 'ember']; pl.vel.set(0, 0, 0);
    pl.pose = P.finish(st); pl.poseRate = st < 0.42 ? 24 : st < 0.8 ? 50 : 14;
    if (st >= 0.42) {
      if (f.step === 0) {
        f.step = 1; pl.stats.finishers++;
        _a.copy(e.pos); _a.y += 1.5; FX.burst(_a, path.color, 3); FX.burst(_a, 0xffffff, 2);
        _a.y += 1.2; FX.word(e.K.boss ? 'PAID IN FULL!' : 'KA-THOOM!', _a, path.cssHot, 2.8);
        FX.ring(e.pos, path.color, 0.5, 4, 0.5); FX.light(e.pos, path.color, 160, 0.7); FX.ink(e.pos, 8, 1.6);
        SC.time.hitstop = 0.2; SC.cam.shake(1.1); SC.audio.sfx('finish'); SC.emit('flash', path.css);
        e.finished();
        if (pl.path === 'tether') pl.heal(12);
        if (SC.up.word) { pl.heal(15 * SC.up.word); _a.copy(pl.pos); _a.y += 2.3; FX.word('+' + 15 * SC.up.word, _a, '#ff3b6b', 1.1); }
      }
      pl.lift = st < 0.9 ? Math.max(0, Math.sin((st - 0.42) * 6.5)) * 0.1 : 0;   // a heave up onto the toes, not a jump
    }
    if (st > 1.35) { pl.lift = 0; combat.freeze = null; pl.setState('idle'); SC.cam.endCine(0.45); SC.emit('letterbox', false); SC.emit('finisherEnd', e); }
  }

  pl.update = function (dt, rdt) {
    const inp = SC.input, can = pl.control && pl.state !== 'scripted';
    pl.t += dt; pl.st += dt; if (pl.inv > 0) pl.inv -= dt; pl.dodgeCd -= dt; if (pl.counterT > 0) pl.counterT -= rdt;
    pl.sinceDodge = (pl.sinceDodge || 0) + dt; pl.runT = pl.state === 'run' && pl.speed > T.playerSpeed * 0.86 ? (pl.runT || 0) + dt : pl.state === 'attack' ? pl.runT : 0;
    let mx = 0, mz = 0, mag = 0;
    if (can) {
      const cy = SC.cam.yaw, sx = inp.move.x, sy = inp.move.y;
      mx = Math.sin(cy) * sy - Math.cos(cy) * sx; mz = Math.cos(cy) * sy + Math.sin(cy) * sx; mag = Math.min(1, Math.hypot(mx, mz));
    }
    pl.pose = null; pl.poseRate = 16;
    let free = pl.state === 'idle' || pl.state === 'run';
    if (pl.blockedT > 0) pl.blockedT -= dt;
    const wantAtk = can && !(pl.blockedT > 0) && inp.buffered('attack', 0.22), wantDodge = can && inp.buffered('dodge', 0.18), wantPow = can && inp.buffered('power', 0.2), wantInt = can && inp.buffered('interact', 0.35);   // long enough to press LOOK while hopping down off a crate
    const inCombat = combat.active;

    if (can && inp.take('lock')) SC.cam.toggleLock();
    // (and once the counter is under way, the same press does not also throw a jab over the top of it)
    if (pl.counterT > 0 && wantAtk && (free || pl.state === 'dodge') && pl.onGround) { if (startCounter()) { inp.clear('attack'); free = false; } }

    if (free || (pl.state === 'attack' && pl.st > 0.1)) {
      if (wantDodge && pl.dodgeCd <= 0 && pl.onGround) { inp.clear('dodge'); if (pl.sprinting && mag > 0.6 && free) startSlide(mx, mz, mag); else startDodge(mx, mz, mag); }
      else if (wantPow && pl.path && pl.onGround && free) { inp.clear('power'); if (pl.meter >= pl.cost()) usePower(mx, mz, mag); else { SC.emit('nometer'); SC.audio.sfx('deny'); } }
    }
    if (free) {
      if (wantInt && pl.onGround) {
        inp.clear('interact'); const e = finishable(), gb = !e && grabbable();
        if (e) startFinisher(e);
        else if (gb) startGrab(gb);
        else if (!inCombat) { const it = W.nearestInteract(pl.pos); if (it) { pl.vel.set(0, 0, 0); face(it.fx === undefined ? it.x : it.fx, it.fz === undefined ? it.z : it.fz); pl.lookKind = it.label === 'TALK' ? 'talk' : (it.mh || 1.7) > 1.5 ? 'study' : 'inspect'; it.act(it); } }
      } else if (wantAtk && pl.onGround) { inp.clear('attack'); const e = finishable(); if (e && SC.dist2(pl.pos.x, pl.pos.z, e.pos.x, e.pos.z) < 2.2) startFinisher(e);
        else if (dropTarget(mag > 0.3 ? mx / mag : Math.sin(pl.yaw), mag > 0.3 ? mz / mag : Math.cos(pl.yaw))) startDrop(dropTarget(mag > 0.3 ? mx / mag : Math.sin(pl.yaw), mag > 0.3 ? mz / mag : Math.cos(pl.yaw)));
        else { pl.stompE = downed(mag > 0.3 ? mx / mag : Math.sin(pl.yaw), mag > 0.3 ? mz / mag : Math.cos(pl.yaw));
          startAttack(pl.stompE ? 7 : pl.sinceDodge < 0.3 ? 6 : pl.runT > 0.45 && mag > 0.8 && !pl.strafe ? 5 : 0, mx, mz, mag); } }
    }

    switch (pl.state) {
      case 'idle': case 'run': {
        // a long run at full stick becomes a sprint; turning hard, slowing or squaring up ends it
        pl.runHold = mag > 0.88 && !pl.strafe && pl.onGround && pl.speed > T.playerSpeed * 0.8 ? (pl.runHold || 0) + dt : 0;
        if (pl.runHold > 1.0 && !pl.sprinting) { pl.sprinting = true; SC.emit('speedlines', 0.2);
          const F = SC.flags || {}; if (inCombat && !F.tip_slide) { F.tip_slide = 1; SC.ui.toast('SPRINTING. *' + SC.input.name('dodge') + '* TO SLIDE IN AND TAKE THEIR LEGS.', 3.6); } }
        else if (pl.runHold === 0) pl.sprinting = false;
        const want = Math.atan2(mx, mz), turn = mag > 0.08 ? SC.angDiff(pl.yaw, want) : 0;
        if (mag > 0.08 && !pl.strafe && pl.onGround) {
          if (Math.abs(turn) > 1.9 && pl.speed > 3.6 && !pl.pivotT) { pl.pivotT = 0.24; pl.pivotDir = Math.sign(turn) || 1; pl.sprinting = false; pl.runHold = 0; }
          else if (Math.abs(turn) > 1.4 && pl.speed < 1.6 && !pl.pivotT) { pl.pivotT = 0.16; pl.pivotDir = Math.sign(turn) || 1; }
        }
        if (pl.pivotT) { pl.pivotT = Math.max(0, pl.pivotT - dt); if (!pl.pivotT) pl.pivotDir = 0; }
        const sp = T.playerSpeed * mag * (pl.sprinting ? 1.32 : 1) * (pl.pivotT ? 0.3 : 1), k = 1 - Math.exp(-T.playerAccel / T.playerSpeed * dt);
        pl.vel.x += (mx / (mag || 1) * sp - pl.vel.x) * k; pl.vel.z += (mz / (mag || 1) * sp - pl.vel.z) * k;
        // locked on: square up to the target and move around it; otherwise turn to where you are going
        const lk = SC.cam.lock; pl.strafe = alive(lk) && Math.abs(lk.pos.y - pl.pos.y) < 2.5 && SC.dist2(pl.pos.x, pl.pos.z, lk.pos.x, lk.pos.z) < 14;
        if (pl.strafe) pl.yaw = SC.dampAng(pl.yaw, Math.atan2(lk.pos.x - pl.pos.x, lk.pos.z - pl.pos.z), 12, dt);
        else if (mag > 0.08) pl.yaw = SC.dampAng(pl.yaw, want, pl.pivotT ? 10 : T.turnRate, dt);
        // let go at a run: he plants a foot and stops, rather than coasting into a pose
        if (mag <= 0.08 && pl.speed > 3.6 && pl.state === 'run') pl.stopT = 0.3;
        pl.state = mag > 0.08 ? 'run' : 'idle';
        // running into something: vault it, or climb it, after a moment's push
        if (mag > 0.6 && pl.onGround && can && !pl.strafe) {
          const dx = mx / mag, dz = mz / mag, o = obstacle(dx, dz);
          if (o && (o.kind === 'vault' || (!inCombat && !SC.story.enc && !E.some(e => alive(e) && SC.dist2(e.pos.x, e.pos.z, pl.pos.x, pl.pos.z) < 24)))) { pl.pushT = (pl.pushT || 0) + dt; if (pl.pushT > (o.kind === 'climb' ? 0.22 : pl.speed > 4 ? 0.02 : 0.14)) startVault(o, dx, dz, pl.sprinting); }
          else pl.pushT = 0;
        } else pl.pushT = 0;
        break; }
      case 'attack': {
        const A = P.ATTACK[pl.combo], f = fwd(pl.yaw, _a);
        if (pl.st < A.hit) pl.vel.set(f.x * pl.lunge, 0, f.z * pl.lunge); else pl.vel.multiplyScalar(Math.exp(-14 * dt));
        if (!pl.hitDone && pl.st >= A.hit) { pl.hitDone = true; attackHit(pl.combo); }
        if (wantAtk && pl.st > A.hit * 0.6) { inp.clear('attack'); pl.queued = true; }
        if (pl.combo === 3) pl.lift = pl.st < A.hit ? Math.sin(pl.st / A.hit * Math.PI) * 1.0 : 0;
        else if (pl.combo === 5 || pl.combo === 6) pl.lift = pl.st < A.dur * 0.7 ? Math.sin(pl.st / (A.dur * 0.7) * Math.PI) * (pl.combo === 5 ? 0.45 : 0.3) : 0;
        const nx = NEXT[pl.combo];
        if (pl.queued && pl.st >= A.chain && nx !== undefined && (nx !== 3 || SC.up.due)) startAttack(nx, mx, mz, mag);
        else if (pl.st >= A.dur) { pl.lift = 0; pl.setState('idle'); }
        if (pl.state === 'attack') { pl.pose = P.attack(pl.combo, pl.st); pl.poseRate = 42; }
        break; }
      case 'dodge': {
        const k = pl.st / T.dodgeTime, sp = T.dodgeSpeed * (pl.path === 'shade' ? 1.28 : 1) * (1 - 0.72 * k);
        pl.vel.set(pl.ddx * sp, 0, pl.ddz * sp);
        if (pl.dodgeBack) { pl.pose = P.pull(Math.min(1, k)); pl.lift = Math.sin(Math.min(1, k) * Math.PI) * 0.3; pl.poseRate = 34; }
        else { pl.pose = P.slip(Math.min(1, k)); pl.poseRate = 40; }
        if (k >= 1) { pl.lift = 0; pl.setState('idle'); pl.model.anim.cur.hips[0] = 0; pl.model.anim.land(pl.dodgeBack ? 3 : 2); pl.sinceDodge = 0; }
        break; }
      case 'hurt': pl.vel.multiplyScalar(Math.exp(-9 * dt)); pl.pose = P.hurtDir(pl.hurtF || 0, pl.hurtS || 0); pl.poseRate = 30; if (pl.st > 0.34) pl.setState('idle'); break;
      case 'down': pl.vel.multiplyScalar(Math.exp(-6 * dt));
        pl.pose = pl.st < 0.5 ? (pl.hurtF > 0.3 ? P.downFace() : P.down()) : P.kip(Math.min(1, (pl.st - 0.5) / 0.6), pl.hurtF > 0.3); pl.poseRate = pl.st < 0.5 ? 16 : 20; if (pl.st > 1.15) pl.setState('idle'); break;
      case 'power': updatePower(dt); break;
      case 'finish': updateFinisher(dt); break;
      case 'counter': updateCounter(dt); break;
      case 'climb': updateClimb(dt); break;
      case 'grab': updateGrab(dt, mx, mz, mag, can && inp.buffered('attack', 0.22)); break;
      case 'vault': case 'climbup': updateVault(dt); break;
      case 'slide': updateSlide(dt); break;
      case 'drop': pl.pose = pl.vy > 0 ? P.leap : P.slamDown; pl.poseRate = 24;
        if (pl.onGround && pl.st > 0.08) { pastDue(); pl.model.anim.land(4); pl.vel.set(0, 0, 0); pl.setState('attack'); pl.combo = 3; pl.st = P.ATTACK[3].hit + 0.02; pl.hitDone = true; pl.queued = false; pl.lunge = 0; pl.spin = false; } break;
      case 'landroll': { const k = pl.st / 0.42; pl.vel.set(pl.rdx * T.playerSpeed * (1 - 0.5 * k), 0, pl.rdz * T.playerSpeed * (1 - 0.5 * k)); pl.pose = P.roll(Math.min(1, k)); pl.poseRate = 60; if (k >= 1) { pl.setState('run'); pl.model.anim.cur.hips[0] = 0; } break; }
      case 'hurl': pl.vel.set(0, 0, 0); pl.pose = P.hurl; pl.poseRate = 30; if (pl.st > 0.32) pl.setState('idle'); break;
      case 'interact': pl.vel.set(0, 0, 0); pl.pose = pl.lookKind === 'talk' ? P.talk(pl.t) : pl.lookKind === 'study' ? P.study(pl.t) : P.inspect(pl.t); pl.poseRate = 10; break;
      case 'dead': pl.vel.multiplyScalar(Math.exp(-6 * dt)); pl.pose = P.down(); pl.poseRate = 12; break;
      case 'revive': {
        pl.vel.multiplyScalar(Math.exp(-6 * dt));
        if (pl.st < 0.9) { pl.pose = P.down(); pl.poseRate = 12; }
        else {
          if (!pl.revived) {
            pl.revived = true; pl.hp = pl.maxHp() * 0.5; pl.meter = Math.max(pl.meter, pl.cost());
            const path = SC.PATHS[pl.path || 'ember']; FX.ring(pl.pos, path.color, 0.6, 6, 0.6); FX.ring(pl.pos, 0xffffff, 0.3, 4, 0.45); FX.light(pl.pos, path.color, 160, 0.8);
            _a.copy(pl.pos); _a.y += 2.6; FX.word('NOT YET!', _a, '#ffffff', 2.6); SC.cam.shake(1); SC.audio.sfx('revive'); SC.emit('flash', '#ffffff');
            for (const e of E) { if (!e.hittable()) continue; const ex = e.pos.x - pl.pos.x, ez = e.pos.z - pl.pos.z, d = Math.hypot(ex, ez) || 0.01; if (d < 6.5) e.hit(12, ex / d, ez / d, { heavy: true, power: true }); }
          }
          pl.pose = P.beatCount(Math.min(1, (pl.st - 0.9) / 0.6)); pl.poseRate = pl.st < 1.05 ? 30 : 16;
          if (pl.st > 1.5) { pl.revived = false; pl.inv = 1.5; pl.setState('idle'); }
        }
        break; }
      case 'scripted': pl.vel.set(0, 0, 0); if (pl.script) pl.pose = pl.script(pl.st); pl.poseRate = pl.scriptRate || 8; break;
    }
    if (pl.state !== 'climb' && pl.state !== 'vault' && pl.state !== 'climbup') physics(pl, dt);
    pl.speed = Math.hypot(pl.vel.x, pl.vel.z);
    if (!pl.pose) {
      if (!pl.onGround) { pl.pose = SC.mixPose(P.leap, P.idle(pl.t), 0.45); pl.poseRate = 10; }
      else if (pl.state === 'run' || pl.speed > 0.6) { pl.runPh += pl.speed * dt * 1.72; pl.poseRate = 20; pl.fid = null; pl.idleT = 0;
        if (pl.strafe && pl.state !== 'scripted') { const rel = SC.angDiff(pl.yaw, Math.atan2(pl.vel.x, pl.vel.z)); pl.pose = P.move(pl.runPh, pl.speed / T.playerSpeed, Math.cos(rel), Math.sin(rel), 1); }
        else pl.pose = pl.sprinting && pl.speed > T.playerSpeed * 1.05 ? P.sprint(pl.runPh, pl.speed / T.playerSpeed) : P.move(pl.runPh, pl.speed / T.playerSpeed, 1, 0, inCombat ? 0.3 : 0);
        if (!pl.strafe) pl.pose = weight(pl.pose, dt);
        if (Math.sin(pl.runPh) * pl._ls < 0) { SC.audio.sfx('step', W.surface(pl.pos.x, pl.pos.y, pl.pos.z)); if (!W.underRoof(pl.pos.x, pl.pos.y + 0.5, pl.pos.z)) G.splashAt(pl.pos.x + Math.sin(pl.yaw) * 0.15, pl.pos.y, pl.pos.z + Math.cos(pl.yaw) * 0.15, 0.7, 0.3); }
        pl._ls = Math.sin(pl.runPh); }
      else {
        // left alone for a while, he finds something to do with his hands
        if (inCombat || !can || pl.state !== 'idle' || SC.ui.blocking()) { pl.idleT = 0; if (inCombat || pl.state !== 'idle') pl.fid = null; } else pl.idleT = (pl.idleT || 0) + dt;
        if (pl.fid) { pl.fid.k += dt / pl.fid.dur; if (pl.fid.k >= 1) pl.fid = null; }
        else if (pl.idleT > (pl.nextFid || 5)) { const f = P.FIDGETS[pl.fidN = ((pl.fidN === undefined ? -1 : pl.fidN) + 1) % P.FIDGETS.length]; pl.fid = { fn: P[f[0]], dur: f[1], k: 0 }; pl.idleT = 0; pl.nextFid = SC.rand(7, 12); }
        pl.pose = pl.fid ? pl.fid.fn(pl.t, pl.fid.k) : inCombat ? P.guard(pl.t) : P.idle(pl.t); pl.poseRate = 10;
        if (pl.stopT > 0 || pl.pivotT) { pl.pose = weight(pl.pose, dt); pl.poseRate = 16; } }
    pl.stopT = Math.max(0, (pl.stopT || 0) - dt);
    }
    const m = pl.model;
    // eyes: whoever he is fighting, else whatever is worth a look, else straight ahead
    if ((pl.state === 'idle' || pl.state === 'run') && !pl.fid && pl.onGround) {
      let lt = alive(SC.cam.lock) ? SC.cam.lock : null;
      if (!lt && inCombat) lt = pickTarget(9, -2, Math.sin(pl.yaw), Math.cos(pl.yaw));
      if (lt) m.anim.lookAt(lt.pos.x, lt.pos.y + lt.h * 0.85, lt.pos.z, pl.strafe ? 0.5 : 1);
      else if (pl.lookPt) m.anim.lookAt(pl.lookPt.x, pl.lookPt.y, pl.lookPt.z, 1);
      else if (can) { const it = W.lookable(pl.pos); if (it) m.anim.lookAt(it.x, it.y + (it.lookY !== undefined ? it.lookY : (it.mh || 1.7) - 0.45), it.z, 0.85); }
    }
    // Dez talks with his hands too, when the line is his and he is standing still for it
    if ((pl.state === 'idle' || pl.state === 'scripted') && pl.speed < 0.3 && SC.speaks('hero') && pl.pose !== P.present) pl.pose = SC.habit('hero', pl.pose, pl.st, false, 'hero');
    if (m.setTalk) m.setTalk(SC.speaks('hero') && Math.sin(performance.now() / 1000 * 13) > -0.25);
    m.anim.apply(pl.pose, pl.poseRate, Math.max(dt, 0.0001));
    pl.visY = Math.abs(pl.visY - pl.pos.y) > 1.2 || !pl.onGround || pl.state === 'climb' ? pl.pos.y : SC.damp(pl.visY, pl.pos.y, 22, dt);
    m.group.position.set(pl.pos.x, pl.visY, pl.pos.z); m.group.rotation.y = pl.yaw; m.inner.position.y = pl.lift;
    m.inner.rotation.y = pl.state === 'attack' && pl.combo === 2 && pl.spin ? -Math.PI * 2 * SC.smooth(SC.clamp(pl.st / (P.ATTACK[2].hit + 0.12), 0, 1)) : 0;
    m.face(pl.state === 'hurt' || pl.state === 'down' ? 'hurt' : pl.state === 'dead' || (pl.state === 'revive' && pl.st < 0.9) ? 'dead' : pl.state === 'attack' || pl.state === 'power' || pl.state === 'finish' || pl.state === 'revive' || pl.state === 'counter' ? 'angry'
      : pl.faceOverride || (inCombat ? 'angry' : 'neutral'));
    m.tint(pl.inv > 0 && pl.state !== 'power' && pl.state !== 'finish' && pl.state !== 'dodge' && (pl.t * 14 | 0) % 2 ? 0.35 : 0);
    updateChains();
  };

  /* ====================== ENEMIES ====================== */
  const KINDS = SC.KINDS = {
    hollow: { hp: 42, speed: 3.4, r: 0.42, range: 1.75, wind: 0.56, rec: 0.75, dmg: 11, cool: [1.0, 2.1], atk: 'swing', ring: 3.4, double: 0.3 },
    knifer: { hp: 30, speed: 4.9, r: 0.38, range: 5.4, wind: 0.46, rec: 0.85, dmg: 14, cool: [1.4, 2.6], atk: 'lunge', ring: 5.2 },
    bruiser: { hp: 130, speed: 2.6, r: 0.62, range: 2.5, wind: 0.88, rec: 1.1, dmg: 26, cool: [1.3, 2.1], atk: 'slam', armor: true, finisher: true, ring: 3, charge: true },
    runner: { hp: 20, speed: 5.5, r: 0.38, range: 0, wind: 1, rec: 1, dmg: 0, cool: [99, 99], atk: 'lunge', ring: 0, runner: true },
    caller: { hp: 30, speed: 3.6, r: 0.4, range: 12, wind: 0.72, rec: 0.9, dmg: 12, cool: [2.2, 3.6], atk: 'lob', ring: 8, ranged: true },
    usher: { hp: 70, speed: 3.0, r: 0.44, range: 1.9, wind: 0.62, rec: 0.8, dmg: 13, cool: [1.2, 2.2], atk: 'swing', ring: 3.6, usher: true },
    boss: { hp: 400, speed: 4.2, r: 0.5, range: 2.9, wind: 0.48, rec: 0.8, dmg: 18, cool: [0.7, 1.3], atk: 'swing', armor: true, finisher: true, ring: 3, boss: true },
    /* Part Two: Mother Mercy, who fights like a sermon, and the Almoner, who runs with her book */
    mercy: { hp: 480, speed: 4.1, r: 0.48, range: 2.6, wind: 0.52, rec: 0.8, dmg: 18, cool: [0.6, 1.15], atk: 'swing', armor: true, finisher: true, ring: 3, boss: true, rise: 'UP, MY LAMBS!' },
    almoner: { hp: 20, speed: 4.3, r: 0.38, range: 0, wind: 1, rec: 1, dmg: 0, cool: [99, 99], atk: 'lunge', ring: 0, runner: true },
    pickpocket: { hp: 20, speed: 4.9, r: 0.36, range: 0, wind: 1, rec: 1, dmg: 0, cool: [99, 99], atk: 'lunge', ring: 0, runner: true },
    /* Monday: the grey men. They work together: guard a plain blow from the front, circle to the side and back, and
       step away after striking to let the next one in. Heavy blows, counters, throws, slides and drops break the guard */
    grey: { hp: 72, speed: 3.9, r: 0.42, range: 1.85, wind: 0.5, rec: 0.6, dmg: 14, cool: [0.8, 1.5], atk: 'swing', ring: 3.0, guard: 0.72, flank: true, backoff: true }
  };
  const SCRIP = { hollow: 3, knifer: 4, caller: 4, bruiser: 10, boss: 25, usher: 6, mercy: 30, grey: 6 };
  function Enemy(kind, x, y, z, enc) {
    const K = this.K = KINDS[kind]; this.kind = kind; this.enc = enc || null;
    const m = this.model = SC.makeHumanoid(kind); G.scene.add(m.group);
    this.pos = v3(x, y, z); this.vel = v3(); this.vy = 0; this.r = K.r; this.h = m.height; this.onGround = true;
    this.yaw = Math.atan2(pl.pos.x - x, pl.pos.z - z); this.hp = this.maxHp = Math.round(K.hp * SC.diff().hp); SC.lateUp(this);
    this.state = 'spawn'; this.st = 0; this.t = Math.random() * 10; this.cool = SC.rand(0.6, 1.8); this.strafe = Math.random() < 0.5 ? -1 : 1;
    this.runPh = Math.random() * 6; this.flash = 0; this.bound = 0; this.burn = 0; this.token = false; this.head = v3(); this.phase = 1; this.armorT = 0;
    m.group.position.copy(this.pos); m.group.scale.set(1, 0.02, 1);
    _a.copy(this.pos); _a.y += 0.05; FX.spawn({ tex: G.tex.ink, pos: _a, ground: true, size: 0.5, grow: 2.6, life: 1.4, rot: SC.rand(0, 6), hold: 0.6 });
    E.push(this);
  }
  SC.Enemy = Enemy;
  SC.spawnEnemy = (kind, x, y, z, enc) => new Enemy(kind, x, y, z, enc);
  const Ep = Enemy.prototype;
  Ep.hittable = function () { return !this.gone && this.state !== 'dead' && this.state !== 'spawn' && this.state !== 'held' && this.state !== 'wait' && this.state !== 'caught' && this.state !== 'carried' && this.state !== 'thrown' && !this.vanished; };
  Ep.release = function () { if (this.token) { this.token = false; combat.tokens = Math.max(0, combat.tokens - 1); if (this.K.backoff) this.backT = 1.3; } };
  Ep.bind = function (t) { if (this.K.runner) { this.catchMe(0, 0); return; } this.release(); this.bound = t; if (this.state !== 'dazed') { this.state = 'bound'; this.st = 0; } this.vel.set(0, 0, 0); this.model.face('bound'); };
  /* the runner goes down to the first thing that touches him, and stays down */
  Ep.catchMe = function (dx, dz) {
    if (this.state === 'caught') return; this.state = 'caught'; this.st = 0; this.vel.set(dx * 6, 0, dz * 6); this.vy = 4; this.onGround = false;
    _a.copy(this.pos); _a.y += 1.6; FX.burst(_a, 0xffffff, 1.6); _a.y += 0.6; FX.word('GOTCHA!', _a, '#ffe14a', 1.8); SC.audio.sfx('hit', 1); SC.cam.shake(0.4);
    SC.emit('caught', this);
  };
  Ep.hit = function (dmg, dx, dz, o) {
    o = o || {}; if (!this.hittable()) return;
    if (this.K.runner) { this.catchMe(dx, dz); return; }
    if (this.state === 'dazed') { this.flash = 0.1; return; }
    if (this.bound > 0) dmg *= 1.5;
    if (this.blessed) dmg *= 0.6;     // an usher's lantern keeps them standing
    // a grey man sees a plain blow coming from the front and takes it on his forearm; anything heavy goes through
    if (this.K.guard && !o.heavy && !o.power && !o.thrown && !o.counter && (this.state === 'chase' || this.state === 'recover' || this.state === 'idle')) {
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), front = -(dx * fx + dz * fz) > 0.35;
      if (front && Math.random() < this.K.guard * (SC.settings.diff === 'story' ? 0.5 : SC.settings.diff === 'hard' ? 1.25 : 1)) {
        this.flash = 0.06; this.vel.x += dx * 1.6; this.vel.z += dz * 1.6; this.guarded = (this.guarded || 0) + 1; this.guardT = 0.35;
        _a.copy(this.pos); _a.y += this.h * 0.7; FX.burst(_a, 0xc9cbd6, 0.6); _a.y += 0.6; FX.word('BLOCK', _a, '#c9cbd6', 0.9); SC.audio.sfx('deny', 0, this.pos); SC.time.hitstop = Math.max(SC.time.hitstop, 0.04);
        pl.stats.blocked = (pl.stats.blocked || 0) + 1; SC.emit('guarded', this);
        // and it knocks Dez's string apart: he has to start again, or go round, or do something heavier
        if (pl.state === 'attack') { pl.setState('idle'); pl.vel.set(-dx * 3, 0, -dz * 3); } pl.blockedT = 0.32; return;
      }
    }
    if (this.K.guard && o.heavy && this.guarded) { this.guarded = 0; _a.copy(this.pos); _a.y += this.h + 0.5; FX.word('GUARD BROKEN!', _a, '#ffe14a', 1.3); dmg *= 1.25; }
    this.hp -= dmg; this.flash = 0.12;
    _a.copy(this.pos); _a.y += this.h * 0.68;
    if (!o.quiet) {
      FX.burst(_a, 0xffffff, o.heavy ? 1.7 : 1);
      if (o.heavy && !o.power) { _a.y += 0.7; FX.word(SC.pick(['WHAM!', 'KRAK!', 'POW!', 'THWAK!']), _a, '#ffe14a', 1.5); }
      SC.audio.sfx(o.snd || 'hit', o.heavy ? 1 : 0, this.pos);
      if (o.gut) { _a.y += 0.5; FX.word('OOF!', _a, '#ffffff', 1.0); }
    }
    this.gut = !!o.gut;
    this.hurtF = dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw); this.hurtS = dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw);
    const big = this.K.armor ? 0.3 : 1;
    this.vel.x += dx * (o.heavy ? 9 : 3.6) * big; this.vel.z += dz * (o.heavy ? 9 : 3.6) * big;
    if (this.hp <= 0) {
      this.hp = 0; this.release();
      if (this.K.finisher) { this.state = 'dazed'; this.st = 0; this.bound = 0; this.model.face('neutral'); SC.emit('dazed', this); SC.audio.sfx('dazed'); _a.y += 0.8; FX.word('FINISH!', _a, '#ffffff', 1.4); }
      else this.die(dx, dz, o);
      return;
    }
    if (this.state === 'bound') return;
    // a grey man already swinging does not flinch at a jab: only something heavy stops him
    if (this.K.guard && !o.heavy && !o.power && !o.thrown && (this.state === 'windup' || this.state === 'strike')) return;
    if (this.K.boss) { if ((o.heavy || o.power) && this.armorT <= 0 && this.state !== 'leap' && this.state !== 'blink') { this.release(); this.state = 'hurt'; this.st = 0; this.armorT = 2.6; } return; }
    if (!this.K.armor || o.heavy || o.power) { this.release(); this.state = (o.heavy && !this.K.armor) ? 'down' : 'hurt'; this.st = 0; if (this.state === 'down') { this.vy = o.launch ? 7.5 : 4.5; this.onGround = false; this.thud = false; this.downFor = o.launch || o.thrown ? 1.5 : dmg >= 18 ? 1.35 : 1.15; if (o.launch) { this.vel.x *= 0.35; this.vel.z *= 0.35; } } }
  };
  Ep.die = function (dx, dz, o) {
    this.state = 'dead'; this.st = 0; this.vel.set(dx * 7, 0, dz * 7); this.vy = 5.5; this.onGround = false; this.model.face('dead');
    pl.stats.kills++; pl.gain(12); if (pl.path === 'tether') pl.heal(4);
    W.dropScrip(this.pos.x, this.pos.y, this.pos.z, SCRIP[this.kind] || 3);
    if (SC.cam.lock === this) SC.cam.relock(this);
    SC.emit('kill', this);
  };
  Ep.finished = function () {
    this.state = 'dead'; this.st = 0; this.vel.set(0, 0, 0); this.vy = 13; this.onGround = false; this.model.face('dead'); this.wasFinished = true;
    pl.stats.kills++; pl.gain(30); SC.emit('kill', this);
    W.dropScrip(this.pos.x, this.pos.y, this.pos.z, (SCRIP[this.kind] || 3) + 2);
  };
  /* the place as a weapon: knocked hard into a railing with the river, the canal or a long drop behind it, over they go */
  function overEdge(e) {
    if (e.K.boss || e.K.runner || e.K.armor || e.boss) return null;
    const sp = Math.hypot(e.vel.x, e.vel.z); if (sp < 4.2) return null;
    const dx = e.vel.x / sp, dz = e.vel.z / sp;
    if (W.ray(e.pos.x, e.pos.y + 1.75, e.pos.z, dx, 0, dz, 1.4, true) < 1.35) return null;   // a wall, not a rail: that is a splat
    const bx = e.pos.x + dx * 1.3, bz = e.pos.z + dz * 1.3;
    if (!W.dry(bx, bz, e.pos.y)) return 'water';
    if (W.ground(bx, bz, e.pos.y) < e.pos.y - 2.5) return 'drop';
    return null;
  }
  function goOver(e, kind) {
    const sp = Math.hypot(e.vel.x, e.vel.z) || 1, dx = e.vel.x / sp, dz = e.vel.z / sp;
    e.hp = 0; e.release(); e.die(dx, dz, {}); e.wasFinished = true; e.overboard = kind; e.vel.set(dx * 4.6, 0, dz * 4.6); e.vy = 4.2; e.overY = e.pos.y;
    _a.copy(e.pos); _a.y += 2.0; FX.word(kind === 'drop' ? 'OVER THE EDGE!' : W.areaId === 'canal' ? SC.pick(['IN THE CUT!', 'OVERBOARD!']) : SC.pick(['OVERBOARD!', 'MAN OVERBOARD!']), _a, '#ffffff', 1.9);
    SC.time.hitstop = Math.max(SC.time.hitstop, 0.1); SC.slowmo(0.45, 0.4); SC.cam.shake(0.45); SC.audio.sfx('whoosh', 1, e.pos); SC.audio.sfx('rail', 0, e.pos);
    pl.stats.overboard = (pl.stats.overboard || 0) + 1; SC.emit('overboard', e, kind);
  }
  SC.overEdge = overEdge;
  /* does this fight's ground have a railing with water or a drop behind it somewhere along its edge? */
  SC.arenaEdge = function (enc) {
    const A = enc && enc.arena; if (!A) return false; const y = enc.floor || 0;
    const test = (x, z, ox, oz) => { const bx = x + ox * 1.3, bz = z + oz * 1.3; return !W.dry(bx, bz, y) || W.ground(bx, bz, y + 0.5) < y - 2.5; };
    for (let x = A[0]; x <= A[2]; x += 1) if (test(x, A[1], 0, -1) || test(x, A[3], 0, 1)) return true;
    for (let z = A[1]; z <= A[3]; z += 1) if (test(A[0], z, -1, 0) || test(A[2], z, 1, 0)) return true;
    return false;
  };
  Ep.remove = function () { if (this.gone && this._freed) return; this.gone = true; this.release(); G.scene.remove(this.model.group); this._freed = true; G.dispose(this.model.group); const i = E.indexOf(this); if (i >= 0) E.splice(i, 1); if (SC.cam.lock === this) SC.cam.lock = null; };

  function steer(e, tx, tz, speed, dt) {
    let dx = tx - e.pos.x, dz = tz - e.pos.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    // something solid in the way (a parked car, a crate stack): go round it, by whichever side is clearer, for a moment
    if (e.detour && (e.detour.t -= dt) > 0) {
      const y = e.pos.y + 0.6, D = e.detour;
      // keep going round until the way to him is open; walk into something else, try the other side
      if (D.t < 2.2 && W.ray(e.pos.x, y, e.pos.z, dx, 0, dz, 1.6, true) >= Math.min(1.5, d - 0.4)) e.detour = null;
      else { if (W.ray(e.pos.x, y, e.pos.z, D.x, 0, D.z, 0.9, true) < 0.6) { D.x = -D.x; D.z = -D.z; }
        dx = dx * 0.25 + D.x; dz = dz * 0.25 + D.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; }
    }
    if (e.detour) { /* going round */ }
    else if (d > 1.4 && speed > 0) {
      e.detour = null; const y = e.pos.y + 0.6, ahead = W.ray(e.pos.x, y, e.pos.z, dx, 0, dz, 1.6, true);
      if (ahead < Math.min(1.5, d - 0.4)) {
        const side = s => { const sx = -dz * s, sz = dx * s, a = W.ray(e.pos.x, y, e.pos.z, sx, 0, sz, 3, true), b = W.ray(e.pos.x, y, e.pos.z, (sx + dx) * 0.707, 0, (sz + dz) * 0.707, 3, true); return { x: sx, z: sz, room: a + b }; };
        const l = side(1), r = side(-1), pick = l.room > r.room + 0.3 ? l : r.room > l.room + 0.3 ? r : ((e.id || 0) % 2 ? l : r);
        e.detour = { x: pick.x, z: pick.z, t: 2.5 }; dx = pick.x; dz = pick.z;
      }
    }
    let vx = dx * speed * Math.min(1, d), vz = dz * speed * Math.min(1, d);
    for (const o of E) { if (o === e || o.gone || o.state === 'dead') continue; const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz); const min = e.r + o.r + 0.5; if (od < min && od > 0.001) { const k = (min - od) / min * 5; vx += ox / od * k; vz += oz / od * k; } }
    const k = 1 - Math.exp(-8 * dt); e.vel.x += (vx - e.vel.x) * k; e.vel.z += (vz - e.vel.z) * k;
  }
  /* ---------- the Caller's lamp-oil bottles ---------- */
  const SHOTS = SC.shots = [];
  let bottleMat;
  function throwBottle(e) {
    bottleMat = bottleMat || new THREE.MeshBasicMaterial({ color: 0xffb52e, fog: false });
    const h = e.model.bones.haR.getWorldPosition(v3()), lead = 0.55;
    let tx = pl.pos.x + pl.vel.x * lead, tz = pl.pos.z + pl.vel.z * lead; const ty = W.ground(tx, tz, pl.pos.y + 0.3);
    const d = Math.hypot(tx - h.x, tz - h.z), T = SC.clamp(0.55 + d * 0.05, 0.6, 1.05), g = 18;
    const m = G.inked(new THREE.BoxGeometry(0.16, 0.3, 0.16), bottleMat, 0.03); m.position.copy(h); G.scene.add(m);
    const warn = FX.spawn({ tex: G.tex.ring, pos: v3(tx, ty + 0.08, tz), ground: true, size: 3.2, grow: 2.8, life: T, color: 0xff3b30, spin: 3, hold: 0.95, alpha: 0.85 });
    SHOTS.push({ m, p: h.clone(), v: v3((tx - h.x) / T, (ty - h.y + 0.5 * g * T * T) / T, (tz - h.z) / T), g, t: 0, T, tx, ty, tz, dmg: e.K.dmg, warn });
    SC.audio.sfx('whoosh', 0);
  }
  function updateShots(dt) {
    for (let i = SHOTS.length - 1; i >= 0; i--) {
      const s = SHOTS[i]; s.t += dt; s.v.y -= s.g * dt; s.p.addScaledVector(s.v, dt); s.m.position.copy(s.p); s.m.rotation.x += dt * 12; s.m.rotation.z += dt * 7;
      if (s.t < s.T) continue;
      G.scene.remove(s.m); SHOTS.splice(i, 1);
      _a.set(s.tx, s.ty, s.tz); FX.ring(_a, 0xffb52e, 0.4, 2, 0.35); FX.puff(_a, 4, 0.9, 0x5b3f78); _b.copy(_a); _b.y += 1.4; FX.word('SPLASH!', _b, '#ffb52e', 1.3);
      FX.spawn({ tex: G.tex.ink, pos: v3(s.tx, s.ty + 0.05, s.tz), ground: true, size: 2.2, life: 3, alpha: 0.7, color: 0x2f2244, rot: SC.rand(0, 6), hold: 0.7 });
      SC.audio.sfx('splash');
      if (SC.dist2(pl.pos.x, pl.pos.z, s.tx, s.tz) < 1.75 && Math.abs(pl.pos.y - s.ty) < 1.5) SC.hitPlayer(s.dmg, s.tx, s.tz, false);
      for (const b of W.barrels) if (b.alive && SC.dist2(b.x, b.z, s.tx, s.tz) < 1.6) W.lightBarrel(b, 0.3);
    }
  }

  function strike(e) {
    if (e.K.atk === 'lob') { throwBottle(e); return; }
    const K = e.K, f = fwd(e.yaw, _a), dx = pl.pos.x - e.pos.x, dz = pl.pos.z - e.pos.z, d = Math.hypot(dx, dz), dy = Math.abs(pl.pos.y + pl.lift - e.pos.y);
    if (K.atk === 'slam') {
      _b.copy(e.pos).addScaledVector(f, 1.5); FX.ring(_b, 0xff3b30, 0.5, 2.7, 0.4); FX.puff(_b, 5, 1.1); _c.copy(_b); _c.y += 1.6; FX.word('THOOM!', _c, '#ff3b30', 1.7);
      SC.cam.shake(0.6); SC.audio.sfx('slam');
      if (SC.dist2(pl.pos.x, pl.pos.z, _b.x, _b.z) < 2.6 && dy < 1.2) SC.hitPlayer(K.dmg, e.pos.x, e.pos.z, true);
      return;
    }
    const reach = (e.K.boss ? K.range : 1.75) + 0.35;
    if (d < reach && dy < 1.5 && (d < 0.8 || (dx * f.x + dz * f.z) / d > 0.25)) SC.hitPlayer(e.K.boss ? (e.sub === 2 ? 23 : K.dmg) : Math.round(K.dmg * (e.blessed ? 1.3 : 1)), e.pos.x, e.pos.z, e.K.boss && e.sub === 2);
    _b.copy(e.pos).addScaledVector(f, 1.1); _b.y += 1.25; FX.slash(_b, e.yaw, e.K.boss ? 0xff3b30 : 0xdfe6ff, e.K.boss ? 3.2 : 2, SC.rand(-0.5, 0.5));
    SC.audio.sfx('whoosh', 1, e.pos);
  }
  function alert(e) {
    FX.spawn({ tex: G.tex.alert, pos: e.head, follow: e.head, size: 0.5, grow: 1.1, life: 0.45, depthTest: false, order: 28, hold: 0.7 }); SC.audio.sfx('alert', 0, e.pos);
  }

  Ep.landed = function (vy) { this.model.anim.land(Math.min(6, -vy * 0.3)); };
  Ep.update = function (dt) {
    const e = this, K = e.K, m = e.model; e.t += dt; e.st += dt;
    if (combat.freeze && combat.freeze !== e) { return; }
    const dx = pl.pos.x - e.pos.x, dz = pl.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 0.001, toYaw = Math.atan2(dx, dz);
    let pose = null, rate = 14;
    if (e.flash > 0) e.flash -= dt; if (e.armorT > 0) e.armorT -= dt;
    if (e.burn > 0 && e.hittable()) { e.burn -= dt; e.burnT = (e.burnT || 0) + dt; if (e.burnT > 0.5) { e.burnT = 0; _a.copy(e.pos); _a.y += 1.2; FX.spawn({ tex: G.tex.burst, pos: _a, size: 0.5, grow: 1.3, aspect: 0.6, life: 0.3, color: 0xff5a1f, vel: v3(0, 2.5, 0) }); if (e.state !== 'dazed' && e.hp > 3) { e.hp -= 3; e.flash = 0.06; } } }
    if (e.pull) { e.pull.t -= dt; const k = Math.min(1, dt / Math.max(0.02, e.pull.t + dt)); e.pos.x += (e.pull.x - e.pos.x) * k; e.pos.z += (e.pull.z - e.pos.z) * k; if (e.pull.t <= 0) e.pull = null; }

    switch (e.state) {
      case 'spawn': { const k = Math.min(1, e.st / 0.8); m.group.scale.set(1, SC.easeOut(k), 1); pose = P.lurk(e.t); if (!e.moaned) { e.moaned = true; SC.audio.sfx('moan', e.kind === 'bruiser', e.pos); } if (k >= 1) { e.state = K.runner ? 'flee' : 'chase'; e.st = 0; } e.vel.set(0, 0, 0); break; }
      case 'flee': {
        const w = e.route[e.wi];
        if (!w || w.exit) {
          if (!e.gone) { _a.copy(e.pos); FX.ink(_a, 6, 1.3); SC.audio.sfx('shade'); SC.emit('escaped', e); e.remove(); }
          return;
        }
        if (w.ladder) { const L = SC.world.ladders[w.ladder]; e.lad = { L, ph: 'up' }; e.state = 'rclimb'; e.st = 0; e.pos.set(L.x, L.y0, L.z); e.vel.set(0, 0, 0); break; }
        const wx = w.x - e.pos.x, wz = w.z - e.pos.z, wd = Math.hypot(wx, wz);
        if (wd < 0.7) { e.wi++; break; }
        // gets a second wind when you close in, and waits a beat if you fall far behind
        const sp = K.speed * (d < 4 ? 1.04 : d > 30 ? 0.8 : 1);
        e.vel.x = wx / wd * sp; e.vel.z = wz / wd * sp; e.yaw = SC.dampAng(e.yaw, Math.atan2(wx, wz), 12, dt);
        e.runPh += sp * dt * 1.8; pose = P.run(e.runPh, 1.05); rate = 22;
        if ((e.t * 0.6 | 0) !== ((e.t - dt) * 0.6 | 0) && d < 14) { e.glance = 0.5; }
        if (e.glance > 0) { e.glance -= dt; pose.head = [0, 1.6, 0]; }
        break; }
      case 'rclimb': {
        const L = e.lad.L; e.vel.set(0, 0, 0); e.yaw = L.yaw;
        if (e.lad.ph === 'up') { e.pos.y = Math.min(L.y1, e.pos.y + 4.0 * dt); e.runPh += dt * 10; pose = P.climb(e.runPh); rate = 22; if (e.pos.y >= L.y1) { e.lad.ph = 'top'; e.st = 0; e.lad.from = e.pos.clone(); } }
        else { const k = Math.min(1, e.st / 0.35); e.pos.set(SC.lerp(e.lad.from.x, L.ex, k), L.y1, SC.lerp(e.lad.from.z, L.ez, k)); pose = P.mantle; rate = 18; if (k >= 1) { e.state = 'flee'; e.wi++; e.onGround = true; } }
        m.anim.apply(pose, rate, Math.max(dt, 0.0001)); m.group.position.copy(e.pos); m.group.rotation.y = e.yaw; e.head.set(e.pos.x, e.pos.y + e.h + 0.45, e.pos.z);
        return; }
      case 'carried': pose = P.carried(e.t); rate = 20; m.anim.apply(pose, rate, Math.max(dt, 0.0001));
        m.group.position.copy(e.pos); m.group.rotation.y = e.yaw; m.face('hurt'); e.head.set(e.pos.x, e.pos.y + 1, e.pos.z); return;
      case 'thrown': {
        pose = P.carried(e.t * 2); rate = 30; m.face('hurt');
        for (const o of E) {
          if (o === e || !o.hittable() || o.state === 'thrown' || Math.abs(o.pos.y - e.pos.y) > 2) continue;
          const ox = o.pos.x - e.pos.x, oz = o.pos.z - e.pos.z, od = Math.hypot(ox, oz);
          if (od < e.r + o.r + 0.35) {
            _a.copy(o.pos); _a.y += 1.2; FX.burst(_a, 0xffffff, 1.8); _a.y += 0.8; FX.word(SC.pick(['BOWLED!', 'STRIKE!', 'KER-RASH!']), _a, '#ffe14a', 1.7);
            o.hit(Math.round(20 * (1 + 0.2 * SC.up.dmg)), ox / (od || 1), oz / (od || 1), { heavy: true, thrown: true }); SC.time.hitstop = 0.09; SC.cam.shake(0.5);
            e.vel.multiplyScalar(0.25); e.hp -= 12; pl.gain(10);
          }
        }
        for (const b of W.barrels) if (b.alive && SC.dist2(b.x, b.z, e.pos.x, e.pos.z) < 1.2 && Math.abs(b.y + 0.5 - e.pos.y) < 1.6) W.lightBarrel(b, 0.08);
        if (e.onGround || e.st > 1.6) {
          e.state = 'down'; e.st = 0.1; e.hp -= 10; e.flash = 0.12; _a.copy(e.pos); FX.puff(_a, 4, 0.9); _a.y += 1.2; FX.word('THUD!', _a, '#ffffff', 1.2); SC.audio.sfx('land');
          if (e.hp <= 0) { e.hp = 0; e.die(Math.sin(e.yaw), Math.cos(e.yaw), {}); }
        }
        break; }
      case 'caught': e.vel.multiplyScalar(Math.exp(-5 * dt)); pose = e.st < 0.9 ? P.down() : P.sit(); rate = e.st < 0.9 ? 18 : 6; m.face('dead'); break;
      case 'chase': {
        e.cool -= dt; const dy = Math.abs(pl.pos.y - e.pos.y);
        const playerOK = pl.state !== 'dead' && pl.state !== 'scripted' && pl.control && dy < 1.6;
        if (e.K.boss) { bossThink(e, d, toYaw, dt, playerOK); }
        else if (K.ranged) { if (playerOK && !combat.passive && e.cool <= 0 && d < K.range && d > 2.5) { e.state = 'windup'; e.st = 0; alert(e); } }
        else if (playerOK && !combat.passive && e.cool <= 0 && combat.tokens < combat.maxTokens && d < K.range + 0.4) {
          e.token = true; combat.tokens++; e.state = 'windup'; e.st = 0; e.atkNow = K.atk; e.dbl = false; alert(e);
        }
        // the Bruiser, with room to run: head down, shoulder first
        else if (K.charge && playerOK && !combat.passive && e.cool <= 0.4 && combat.tokens < combat.maxTokens && d > 4.2 && d < 8.5 && Math.random() < dt * 0.9 && W.ray(e.pos.x, e.pos.y + 1, e.pos.z, dx / d, 0, dz / d, d, true) >= d - 0.1) {
          e.token = true; combat.tokens++; e.state = 'windup'; e.st = 0; e.atkNow = 'charge'; SC.audio.sfx('roar', 0, e.pos); alert(e);
        }
        // nothing to do but wait: they find something to do with their hands
        if (e.state === 'chase' && !K.ranged && !e.K.boss) { if (e.gest) { e.gest.k += dt / e.gest.dur; if (e.gest.k >= 1) e.gest = null; } else if (d < 9 && (e.gestT = (e.gestT === undefined ? SC.rand(1, 5) : e.gestT) - dt) < 0) { e.gestT = SC.rand(3.5, 8); e.gest = { k: 0, dur: 1.3 }; if (Math.random() < 0.5) SC.audio.sfx('moan', e.kind === 'bruiser', e.pos); } }
        if (e.state === 'chase') {
          let tx = pl.pos.x, tz = pl.pos.z, sp = K.speed;
          const want = K.ranged ? K.ring : (e.cool <= 0.6 && combat.tokens < combat.maxTokens) ? K.range * 0.75 : K.ring + (e.K.boss ? 0 : 0.6);
          // close enough to circle him only if nothing solid stands between: a car between them is not 'close'
          const reach = d > 7 || W.ray(e.pos.x, e.pos.y + 0.6, e.pos.z, dx / d, 0, dz / d, d, true) >= d - 0.7;
          // a grey man who has just struck gives ground, and the others keep to Dez's side and back
          if (K.backoff && e.backT > 0) { e.backT -= dt; }
          if (K.flank && reach && d < want + 3.5 && !(e.cool <= 0.6 && combat.tokens < combat.maxTokens)) {
            if (e.flankOff === undefined) e.flankOff = (Math.random() < 0.5 ? -1 : 1) * SC.rand(0.9, 2.1);
            const a = pl.yaw + Math.PI + e.flankOff, r = want + (e.backT > 0 ? 2.2 : 0); tx = pl.pos.x + Math.sin(a) * r; tz = pl.pos.z + Math.cos(a) * r; sp *= 0.85;
            if (Math.random() < dt * 0.15) e.flankOff = -e.flankOff;
          } else if (K.backoff && e.backT > 0 && reach) { const a = Math.atan2(-dx, -dz); tx = pl.pos.x + Math.sin(a) * (want + 2.2); tz = pl.pos.z + Math.cos(a) * (want + 2.2); }
          else if (d < want + 0.5 && reach) { const a = Math.atan2(-dx, -dz) + e.strafe * 0.5; tx = pl.pos.x + Math.sin(a) * want; tz = pl.pos.z + Math.cos(a) * want; sp *= 0.6; if (Math.random() < dt * 0.25) e.strafe *= -1; }
          if (!playerOK && d < 3) sp = 0; if (e.gest) sp *= 0.25;
          steer(e, tx, tz, sp, dt);
          e.yaw = SC.dampAng(e.yaw, toYaw, 7, dt);
        }
        break; }
      case 'windup': {
        const atk = e.atkNow || K.atk, wind = (atk === 'charge' ? 0.8 : K.wind) * (e.windMul || 1); e.gest = null;
        e.vel.multiplyScalar(Math.exp(-10 * dt)); if (e.st < wind * 0.75) e.yaw = SC.dampAng(e.yaw, toYaw, 9, dt);
        pose = P[atk](-(1 - e.st / wind)); rate = 26; if (e.windMul) e.flash = (e.st * 6 | 0) % 2 ? 0.05 : 0;
        if (!e.tell && !e.K.boss && e.st < 0.1) { e.tell = true; _a.copy(e.pos); _a.y += 0.06; FX.ring(_a, e.kind === 'grey' ? 0xc9cbd6 : e.kind === 'bruiser' ? 0xffb52e : 0xe8e2d0, 1.7, 0.35, wind); e.flash = Math.max(e.flash, 0.07); }
        if (e.st >= wind) { e.windMul = 0; e.tell = false; e.state = 'strike'; e.st = 0; e.struck = false; const f = fwd(e.yaw, _a);
          if (atk === 'lunge') e.vel.set(f.x * 18, 0, f.z * 18); else if (atk === 'charge') e.vel.set(f.x * 12.5, 0, f.z * 12.5); else if (atk === 'swing') e.vel.set(f.x * 5, 0, f.z * 5); }
        break; }
      case 'strike': {
        const atk = e.atkNow || K.atk; pose = atk === 'charge' ? P.charge(1, e.runPh += dt * 16) : P[atk](e.st / 0.16); rate = 45;
        if (atk === 'charge') {
          // a straight line, and through anything light that is in it
          const f = fwd(e.yaw, _a); if (e.st < 0.5) e.vel.set(f.x * 12.5, 0, f.z * 12.5); else e.vel.multiplyScalar(Math.exp(-9 * dt));
          if (!e.struck && d < 1.55 && Math.abs(pl.pos.y - e.pos.y) < 1.5) { e.struck = true; SC.hitPlayer(22, e.pos.x - f.x, e.pos.z - f.z, true); }
          if (!e.sw) { e.sw = true; SC.audio.sfx('leap', 0, e.pos); } if ((e.puffT = (e.puffT || 0) - dt) < 0) { e.puffT = 0.09; FX.puff(e.pos, 1, 0.6); }
          for (const c of W.crates) if (c.alive && SC.dist2(c.x, c.z, e.pos.x, e.pos.z) < 1.3 && Math.abs(c.y - e.pos.y) < 1.5) W.breakCrate(c);
          if (e.st > 0.72) { e.state = 'recover'; e.st = 0; e.sw = false; e.atkNow = null; }
          break;
        }
        if (K.atk === 'lunge') { if (e.st > 0.22) e.vel.multiplyScalar(Math.exp(-14 * dt)); if (!e.struck && d < 1.25 && Math.abs(pl.pos.y - e.pos.y) < 1.5) { e.struck = true; SC.hitPlayer(K.dmg, e.pos.x - Math.sin(e.yaw), e.pos.z - Math.cos(e.yaw), false); } if (e.st < 0.05 && !e.sw) { e.sw = true; SC.audio.sfx('whoosh', 1); } }
        else { e.vel.multiplyScalar(Math.exp(-10 * dt)); if (!e.struck && e.st >= (K.atk === 'slam' ? 0.12 : 0.05)) { e.struck = true; strike(e); } }
        if (e.st > (K.atk === 'lunge' ? 0.34 : 0.3)) {
          if (e.K.boss && e.sub === 1) { e.sub = 2; e.state = 'windup'; e.st = K.wind * 0.45; alert(e); }
          // sometimes a Hollow does not stop at one
          else if (K.double && !e.dbl && d < K.range + 1.2 && Math.random() < K.double * (SC.settings.diff === 'hard' ? 1.5 : SC.settings.diff === 'story' ? 0 : 1)) { e.dbl = true; e.state = 'windup'; e.st = K.wind * 0.42; e.struck = false; alert(e); }
          else { e.state = 'recover'; e.st = 0; e.sw = false; }
        }
        break; }
      case 'recover': e.vel.multiplyScalar(Math.exp(-10 * dt)); pose = SC.mixPose(P[K.atk](1), P.lurk(e.t), SC.smooth(SC.clamp(e.st / K.rec, 0, 1))); rate = 10; e.atkNow = null;
        if (e.st >= K.rec * (e.K.boss && e.phase > 1 ? 0.8 : 1)) { e.release(); e.state = 'chase'; e.st = 0; e.cool = SC.rand(K.cool[0], K.cool[1]); } break;
      case 'hurt': e.vel.multiplyScalar(Math.exp(-7 * dt)); pose = e.gut ? P.hurtGut(e.strafe) : P.hurtDir(e.hurtF || -1, e.hurtS || 0); rate = 30; if (e.st > (e.K.boss ? 0.5 : 0.4)) { e.state = 'chase'; e.st = 0; e.cool = Math.max(e.cool, 0.5); } break;
      case 'down': { e.vel.multiplyScalar(Math.exp(-3.5 * dt)); const lie = e.downFor || 1.0, up = lie + 0.75;
        if (!e.thud && e.onGround && e.st > 0.08) { e.thud = true; _a.copy(e.pos); FX.puff(_a, 5, 1.0, 0x8a8f98); SC.audio.sfx('land', 0, e.pos); SC.cam.shake(0.18); }
        pose = e.st < lie ? (e.hurtF > 0.3 ? P.downFace() : P.down()) : e.st < lie + 0.45 ? SC.mixPose(P.down(), P.kneel(), SC.smooth((e.st - lie) / 0.45)) : SC.mixPose(P.kneel(), P.lurk(e.t), SC.smooth((e.st - lie - 0.45) / 0.3));
        rate = e.st < lie ? 18 : 9; if (e.st > up) { e.state = 'chase'; e.st = 0; e.cool = SC.rand(0.4, 1.2); e.thud = false; } break; }
      case 'bound': e.vel.set(0, 0, 0); e.bound -= dt; pose = P.bound(e.t); rate = 30;
        if ((e.t * 3 | 0) !== ((e.t - dt) * 3 | 0)) FX.ring(e.pos, SC.PATHS.tether.color, 0.9, 1.3, 0.34);
        if (e.bound <= 0) { e.bound = 0; e.state = 'chase'; e.st = 0; e.model.face('neutral'); e.cool = SC.rand(0.5, 1.2); } break;
      case 'dazed': e.vel.multiplyScalar(Math.exp(-8 * dt)); pose = P.stunned(e.t); rate = 10;
        if ((e.t * 2 | 0) !== ((e.t - dt) * 2 | 0)) { _a.copy(e.head); FX.spawn({ tex: G.tex.burst, pos: _a, size: 0.5, grow: 0.9, life: 0.45, color: 0xffe14a, spin: 4 }); }
        if (e.st > (e.K.boss ? 7 : 5)) { e.hp = e.maxHp * (e.K.boss ? 0.12 : 0.25); e.state = 'chase'; e.st = 0; e.cool = 0.8; SC.emit('undazed', e); } break;
      case 'held': e.vel.set(0, 0, 0); pose = P.stunned(e.t); rate = 14; break;
      case 'wait': e.vel.set(0, 0, 0); pose = P.guard(e.t); rate = 8; break;
      case 'leap': bossLeap(e, dt); pose = e.pose; rate = 30; break;
      case 'blink': bossBlink(e, dt); pose = e.pose; rate = 30; break;
      case 'summon': e.vel.set(0, 0, 0); pose = e.st < 1 ? P.leap : P.lurk(e.t); rate = 12; e.yaw = SC.dampAng(e.yaw, toYaw, 5, dt); if (e.st > 1.5) { e.state = 'chase'; e.st = 0; e.cool = 0.6; } break;
      case 'dead': {
        pose = P.down(); rate = 20; e.vel.multiplyScalar(Math.exp(-2.5 * dt));
        const t0 = e.wasFinished ? 0.75 : 0.7;
        if (e.st > t0) { const k = Math.min(1, (e.st - t0) / 0.5); m.group.scale.setScalar(Math.max(0.02, 1 - k));
          if (!e.inked) { e.inked = true; _a.copy(e.pos); FX.ink(_a, 6, 1.3); _a.y += 1; FX.burst(_a, SC.PATHS[pl.path || 'ember'].color, 1.4); SC.audio.sfx('dissolve', 0, e.pos); }
          if (k >= 1) { e.remove(); return; } }
        break; }
    }
    if (e.state !== 'windup') e.tell = false;
    const spd = Math.hypot(e.vel.x, e.vel.z), ex0 = e.pos.x + e.vel.x * dt, ez0 = e.pos.z + e.vel.z * dt;
    if (e.state !== 'dead' || !e.wasFinished) physics(e, dt);
    else if (e.overboard) { e.vy -= T.gravity * dt; e.pos.y += e.vy * dt; e.pos.x += e.vel.x * dt; e.pos.z += e.vel.z * dt; e.inked = true;
      if (e.overboard === 'water' && !e.splashed && e.pos.y < e.overY - 0.9) { e.splashed = true; e.vel.multiplyScalar(0.2); e.vy = Math.max(e.vy, -2.5);
        for (let i = 0; i < 7; i++) G.splashAt(e.pos.x + SC.rand(-0.7, 0.7), e.pos.y + 0.1, e.pos.z + SC.rand(-0.7, 0.7), SC.rand(0.6, 1.2), 0.6);
        _a.copy(e.pos); FX.ring(_a, 0xe8eef6, 0.4, 2.6, 0.6); FX.puff(_a, 5, 1.2, 0xc8d2de); SC.audio.sfx('plunge', 1, e.pos); }
      if (e.splashed) e.vy *= Math.exp(-6 * dt); }
    else { e.vy -= T.gravity * 0.5 * dt; e.pos.y += e.vy * dt; }
    if (spd > 3.6 && (e.state === 'hurt' || e.state === 'down' || e.state === 'thrown') && e.st < 0.7 && !e.splatted && Math.hypot(e.pos.x - ex0, e.pos.z - ez0) > 0.03) {
      const edge = overEdge(e); if (edge) { goOver(e, edge); return; }
      e.splatted = true; e.vel.multiplyScalar(-0.15); e.state = 'hurt'; e.st = -0.6; pl.stats.splats++;
      _a.copy(e.pos); _a.y += 1.2; FX.burst(_a, 0xffffff, 1.6); FX.ink(_a, 3, 0.8); _a.y += 0.8; FX.word(W.areaId === 'block' && e.pos.x > -25 && e.pos.x < -3.9 && e.pos.z > 19 && e.pos.z < 32 ? SC.pick(['LAST ORDERS!', 'ON THE HOUSE!', 'TIME, GENTLEMEN!']) : 'SPLAT!', _a, '#ffffff', 1.5);
      SC.cam.shake(0.35); SC.audio.sfx('splat'); e.hp -= 8; e.flash = 0.12;
      if (e.hp <= 0) { e.hp = 1; e.hit(1, 0, 0, { quiet: true }); }
    }
    if (e.state !== 'hurt' && e.state !== 'down') e.splatted = false;
    if (e.enc && e.enc.arena && e.state !== 'dead') { const A = e.enc.arena; e.pos.x = SC.clamp(e.pos.x, A[0], A[2]); e.pos.z = SC.clamp(e.pos.z, A[1], A[3]); }
    if (e.pos.y < (e.enc && e.enc.floor !== undefined ? e.enc.floor - 0.5 : -1) && e.state !== 'dead') { e.pos.y = e.enc.floor; e.vy = 0; e.onGround = true; if (e.enc.arena) { e.pos.x = (e.enc.arena[0] + e.enc.arena[2]) / 2; e.pos.z = (e.enc.arena[1] + e.enc.arena[3]) / 2; } }
    if (!pose) { const sp = Math.hypot(e.vel.x, e.vel.z);
      if (sp > 0.5) { // they keep their faces to you and their feet go where they are going: sideways round the ring, backwards out of reach
        const rel = SC.angDiff(e.yaw, Math.atan2(e.vel.x, e.vel.z)), fx = Math.cos(rel), sx = Math.sin(rel);
        e.runPh += sp * dt * (e.K.boss ? 1.7 : 2.3); pose = e.K.boss || e.kind === 'knifer' ? P.move(e.runPh, sp / K.speed, fx, sx, e.K.boss ? 0.6 : 0.15) : P.shamble(e.runPh, sp / K.speed + 0.5, e.t, fx, sx); }
      else pose = e.K.boss ? P.guard(e.t) : P.lurk(e.t);
      if (e.gest && e.state === 'chase') pose = P.menace(e.kind === 'bruiser' ? 2 : e.kind === 'knifer' ? 1 : 0, e.t, e.gest.k);
      // Voss, with something to say: two fingers to the brim
      if (e.tipT > 0) { e.tipT -= dt; const h = P.hatTip(e.t); pose = Object.assign({}, pose, { clL: h.clL, shL: h.shL, elL: h.elL, haL: h.haL, gripL: h.gripL }); } }
    if (e.state === 'chase' || e.state === 'wait' || e.state === 'recover') m.anim.lookAt(pl.pos.x, pl.pos.y + 1.55, pl.pos.z, 0.9);
    m.anim.apply(pose, rate, Math.max(dt, 0.0001));
    m.group.position.copy(e.pos); m.group.rotation.y = e.yaw; m.group.visible = !e.vanished;
    m.tint(e.flash > 0 ? 0.9 : 0);
    if (e.state === 'windup' || e.state === 'strike') m.face('angry'); else if (e.state === 'chase' || e.state === 'recover') m.face('neutral');
    e.head.set(e.pos.x, e.pos.y + e.h + 0.45, e.pos.z);
  };

  /* ---------- Deacon Voss ---------- */
  function bossThink(e, d, toYaw, dt, ok) {
    SC.emit('bossTick', e);
    if (!ok) return;
    if (e.phase === 1 && e.hp < e.maxHp * 0.5) { e.phase = 2; e.state = 'summon'; e.st = 0; e.armorT = 2; _a.copy(e.head); FX.word(e.K.rise || 'RISE!', _a, '#ff3b30', 2.2); SC.cam.shake(0.8); SC.audio.sfx('roar'); SC.emit('bossPhase', e); return; }
    if (e.cool > 0) return;
    const r = Math.random();
    if (d > 6.5 || (r < 0.28 && d > 3)) { e.state = 'leap'; e.st = 0; e.lp = { step: 0, tx: pl.pos.x, tz: pl.pos.z }; alert(e); }
    else if (e.phase > 1 && r < 0.6) { e.state = 'blink'; e.st = 0; e.lp = { step: 0 }; alert(e); }
    else if (d < e.K.range + 0.6) { e.state = 'windup'; e.st = 0; e.sub = 1; e.token = true; combat.tokens++; alert(e); }
  }
  function bossLeap(e, dt) {
    const l = e.lp;
    if (l.step === 0) { e.vel.set(0, 0, 0); e.pose = P.uppercutW; e.yaw = SC.dampAng(e.yaw, Math.atan2(l.tx - e.pos.x, l.tz - e.pos.z), 10, dt);
      if (!l.ring) { l.ring = true; _a.set(l.tx, pl.pos.y, l.tz); l.y = pl.pos.y; FX.spawn({ tex: G.tex.ring, pos: _a.setY(_a.y + 0.07), ground: true, size: 6.6, grow: 6.2, life: 1.1, color: 0xff3b30, spin: 2, hold: 0.9 }); }
      if (e.st > 0.5) { l.step = 1; l.t = 0; l.x0 = e.pos.x; l.z0 = e.pos.z; SC.audio.sfx('leap'); } }
    else if (l.step === 1) { l.t += dt / 0.55; const k = Math.min(1, l.t); e.pos.x = SC.lerp(l.x0, l.tx, k); e.pos.z = SC.lerp(l.z0, l.tz, k); e.model.inner.position.y = Math.sin(k * Math.PI) * 3.2; e.pose = P.leap; e.vel.set(0, 0, 0);
      if (k >= 1) { l.step = 2; e.st = 0; e.model.inner.position.y = 0; FX.ring(e.pos, 0xff3b30, 0.6, 3.5, 0.5); FX.puff(e.pos, 6, 1.3); _a.copy(e.pos); _a.y += 2; FX.word('KRA-KOOM!', _a, '#ff3b30', 2.1); SC.cam.shake(0.9); SC.audio.sfx('slam');
        if (SC.dist2(pl.pos.x, pl.pos.z, e.pos.x, e.pos.z) < 3.3 && Math.abs(pl.pos.y - e.pos.y) < 1.4) SC.hitPlayer(30, e.pos.x, e.pos.z, true); } }
    else { e.pose = P.slamDown; if (e.st > 1.05) { e.state = 'chase'; e.st = 0; e.cool = SC.rand(0.5, 1.1); } }
  }
  function bossBlink(e, dt) {
    const l = e.lp; e.vel.set(0, 0, 0);
    if (l.step === 0) { e.pose = P.cloak; if (e.st > 0.3) { l.step = 1; e.vanished = true; FX.ink(e.pos, 7, 1.5); SC.audio.sfx('shade'); } }
    else if (l.step === 1) { if (e.st > 0.75) { l.step = 2; const f = fwd(pl.yaw, _a); e.pos.set(pl.pos.x - f.x * 1.9, pl.pos.y, pl.pos.z - f.z * 1.9); W.collide(e.pos, e.r, e.pos.y, e.h);
        e.yaw = Math.atan2(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z); e.vanished = false; FX.ink(e.pos, 7, 1.5); e.state = 'windup'; e.st = e.K.wind * 0.3; e.sub = 2; e.token = true; combat.tokens++; alert(e); } }
  }

  SC.updateEnemies = function (dt) {
    const LK = SC.lateK(); combat.maxTokens = SC.diff().tokens + (LK ? LK.tokens : 0);
    /* ushers: a lantern each, and every Hollow within its light is harder to put down and hits harder */
    for (const u of E) if (u.K.usher) {
      const alive = u.state !== 'dead' && !u.gone;
      if (!u.lamp && G.addLamp) u.lamp = G.addLamp(u.pos.x, u.pos.y + 1.4, u.pos.z, 0xffc070, 1.5, 7.5);
      if (u.lamp) { u.lamp.on = alive; u.lamp.p.set(u.pos.x + Math.sin(u.yaw) * 0.4, u.pos.y + 1.3, u.pos.z + Math.cos(u.yaw) * 0.4); }
    }
    for (const e of E) { e.blessed = false; if (e.K.usher || e.K.boss) continue;
      for (const u of E) if (u.K.usher && u.state !== 'dead' && !u.gone && SC.dist2(u.pos.x, u.pos.z, e.pos.x, e.pos.z) < 6 && Math.abs(u.pos.y - e.pos.y) < 2) { e.blessed = true; break; } }
    for (let i = E.length - 1; i >= 0; i--) E[i].update(dt);
    updateShots(dt);
    let act = false;
    for (const e of E) if (e.state !== 'dead' && e.state !== 'wait' && SC.dist2(e.pos.x, e.pos.z, pl.pos.x, pl.pos.z) < 20 && Math.abs(e.pos.y - pl.pos.y) < 5) { act = true; break; }
    combat.active = act;
    if (!E.length) combat.tokens = 0;
  };
  SC.clearEnemies = function () { while (E.length) E[0].remove(); while (SHOTS.length) G.scene.remove(SHOTS.pop().m); combat.tokens = 0; combat.freeze = null; };
})();
