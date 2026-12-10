/* ARSENAL: weapons that fire by themselves and grow (the survivors-style loop). Each weapon has a kind and a level;
   every level hits harder, every third level adds one more. Kinds: orbit (stones circle her), wall (shields that
   shove), aura (a warm ring that hurts what stands in it), nova (a ring bursts out, stuns), homing (seeking sparks),
   boomer (out and back), bounce (jumps foe to foe), chain (lightning hops), spiral (shots wheel out), rain (stars fall
   on foes), lob (bombs arc over), mines (left behind, go off when stepped near), beam (a sweeping ray), cone (a blast
   in front), trail (burning footsteps), vortex (pulls foes in, then bursts).
   Game file: "arsenal": { "weapons": ["orbit", { "kind": "nova", "level": 2 }], "xp": true, "offer": 3 }.
   With xp, foes drop sparks; enough of them levels her up and three cards offer a new weapon or a stronger one.
   Things: { type: 'weaponcrate', kind, at } gives or levels a weapon. Prompt words: auto weapons, survivors, bullet heaven.
   Kit: addWeapon(kind, level, c), weapons(c), weaponKinds(), levelUp(c), arsenalXP(). Events: weapon (c, kind, level), levelUp (level). */
GB.module('arsenal', { needs: ['render', 'character', 'ui', 'hero'], uses: ['health', 'enemies', 'motion', 'particles', 'sound', 'level', 'camera', 'input'] }, (gb) => {
  const cfg = Object.assign({ weapons: [], xp: false, offer: 3 }, gb.config.arsenal || {});
  const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a);
  // the kinds: cd (s between shots), n (how many), rad/rng (m), sp (m/s or turns/s), dmg, colour
  const KINDS = {
    orbit: { label: 'Orbiting stones', n: 2, rad: 2.6, sp: 2.6, dmg: 12, c: '#ffe08a' },
    wall: { label: 'Spinning shields', n: 2, rad: 3, sp: 1.6, dmg: 10, c: '#a8c8ff', push: 9 },
    aura: { label: 'Warm aura', rad: 2.4, dmg: 14, c: '#ffd060' },
    nova: { label: 'Shock ring', cd: 2.4, rad: 7, dmg: 16, c: '#ffffff', stun: 0.5 },
    homing: { label: 'Seeker sparks', cd: 1.5, n: 2, dmg: 14, sp: 14, c: '#7fe0ff' },
    boomer: { label: 'Boomerang', cd: 1.4, n: 1, dmg: 20, rng: 10, sp: 17, c: '#ffc070' },
    bounce: { label: 'Bouncing bottle', cd: 1.5, n: 1, b: 4, dmg: 18, sp: 20, c: '#a0ffb0' },
    chain: { label: 'Chain lightning', cd: 1.5, n: 4, dmg: 16, rng: 9, c: '#f078ff' },
    spiral: { label: 'Spiral shots', cd: 0.2, n: 2, dmg: 7, sp: 18, c: '#40a0ff' },
    rain: { label: 'Falling stars', cd: 1.4, n: 2, dmg: 28, rad: 1.8, c: '#fff070' },
    lob: { label: 'Lobbed bombs', cd: 1.8, n: 1, dmg: 30, rad: 3, rng: 12, c: '#ff9050' },
    mines: { label: 'Trap line', cd: 1.1, dmg: 40, rad: 3.2, c: '#ff5050' },
    beam: { label: 'Sweeping beam', cd: 3.4, dur: 1.2, dmg: 90, rng: 14, c: '#9ffcff' },
    cone: { label: 'Blast cone', cd: 1.1, dmg: 24, rng: 6.5, ang: 0.6, c: '#ff9a3a' },
    trail: { label: 'Burning steps', dmg: 20, rad: 1.3, c: '#ffb050' },
    vortex: { label: 'Pulling vortex', cd: 3.2, rad: 5, dmg: 50, c: '#ff5070' }
  };
  const S = new Map();   // per character: { list: [{ kind, level, t, a, ... }], xp, lv, need }
  const own = (c) => S.get(c) || (S.set(c, { list: [], xp: 0, lv: 1, need: 5, steps: [], mods: { dmg: 1, cd: 1, n: 0, magnet: 1 } }), S.get(c));
  const posOf = (c) => c.state.pos;
  function foes(c, at, rad, skip) {   // live foes near a point (enemies kit), nearest first
    if (!gb.enemies) return [];
    const out = [];
    for (const e of gb.enemies.ENEMIES) { if (e.off || (e.enemy && e.enemy.dead) || (e.hp && e.hp.dead) || (skip && skip.has(e))) continue;
      const d = Math.hypot(e.state.pos.x - at.x, e.state.pos.z - at.z); if (d <= rad) out.push([d, e]); }
    return out.sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  }
  function hit(c, e, dmg, kx, kz, opts) {
    if (!gb.health || !e) return;
    const got = gb.health.damage(e, dmg, c);
    if (got && (kx || kz) && gb.motion && gb.motion.knock) { const k = Math.hypot(kx, kz) || 1; gb.motion.knock(e, kx / k, kz / k, k > 8); }
    if (got && opts && opts.stun && e.enemy) e.enemy.stun = Math.max(e.enemy.stun || 0, opts.stun);
  }
  const inSolid = (x, y, z) => !!(gb.level && gb.level.solids && gb.level.solids.some((b) => !b.ramp && typeof b.y1 === 'number' && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1));
  const fx = (kind, x, y, z, n, o) => gb.particles && gb.particles.emit(kind, x, y, z, n, o);
  const rgb = (hex) => { const k = new T.Color(hex); return [k.r, k.g, k.b]; };

  // ---- drawing: one pool of glowing balls (instanced), rings, discs and beams made as needed
  const BALLS = new T.InstancedMesh(new T.SphereGeometry(0.16, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 400);
  BALLS.count = 0; BALLS.frustumCulled = false; BALLS.instanceColor = new T.InstancedBufferAttribute(new Float32Array(400 * 3), 3); gb.render.scene.add(BALLS);
  const m4 = new T.Matrix4(), col = new T.Color(), qI = new T.Quaternion(), vS = new T.Vector3(), vP = new T.Vector3();
  let nb = 0;
  function ball(x, y, z, hex, s) { if (nb >= 400) return; vP.set(x, y, z); vS.setScalar(s || 1); m4.compose(vP, qI, vS); BALLS.setMatrixAt(nb, m4); BALLS.setColorAt(nb, col.set(hex)); nb++; }
  const ringGeo = new T.RingGeometry(0.92, 1, 48), discGeo = new T.CircleGeometry(1, 40), beamGeo = new T.BoxGeometry(1, 0.18, 0.18);
  ringGeo.rotateX(-Math.PI / 2); discGeo.rotateX(-Math.PI / 2); beamGeo.translate(0.5, 0, 0);
  const POOL = { ring: [], disc: [], beam: [] }, used = { ring: 0, disc: 0, beam: 0 };
  function shape(kind, x, y, z, r, hex, a, rot) {
    const L = POOL[kind]; let m = L[used[kind]];
    if (!m) { m = new T.Mesh(kind === 'ring' ? ringGeo : kind === 'disc' ? discGeo : beamGeo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false })); m.frustumCulled = false; gb.render.scene.add(m); L.push(m); }
    used[kind]++; m.visible = true; m.position.set(x, y, z); m.material.color.set(hex); m.material.opacity = a;
    if (kind === 'beam') { m.scale.set(r, 1, 1); m.rotation.set(0, -(rot || 0), 0); } else { m.scale.set(r, 1, r); m.rotation.set(0, 0, 0); }
  }

  // ---- each weapon's step: K = hit strength, extra = one more every third level
  function step(c, w, dt) {
    const D = KINDS[w.kind]; if (!D) return;
    const Mo = own(c).mods;   // run-long changes from blessings and pacts (kits/boons)
    const P = posOf(c), lv = w.level, K = (1 + (lv - 1) * 0.15) * D.dmg * Mo.dmg, extra = Math.floor((lv - 1) / 3), n = (D.n || 1) + extra + Mo.n;
    const cd = (D.cd || 1) * Math.pow(0.93, lv - 1) * Mo.cd; w.cd = (w.cd == null ? 0.3 : w.cd) - dt; w.a = (w.a || 0) + dt;
    const fire = w.cd <= 0; if (fire) w.cd = cd;
    const y = P.y + 1, Q = w.q || (w.q = []);
    switch (w.kind) {
      case 'orbit': case 'wall': {
        const rr = D.rad + lv * 0.05;
        for (let i = 0; i < n; i++) { const a = w.a * D.sp + i * TAU / n, x = P.x + Math.cos(a) * rr, z = P.z + Math.sin(a) * rr;
          ball(x, y, z, D.c, w.kind === 'wall' ? 2.2 : 1.3);
          for (const e of foes(c, { x, z }, w.kind === 'wall' ? 1.1 : 0.8)) { if ((e['_ar' + i] || 0) > gb.time.t) continue; e['_ar' + i] = gb.time.t + 0.4;
            hit(c, e, K, (e.state.pos.x - P.x) * (D.push || 2), (e.state.pos.z - P.z) * (D.push || 2)); fx('spark', x, y, z, 4); } }
        break; }
      case 'aura': { const rr = D.rad + lv * 0.08; shape('disc', P.x, P.y + 0.06, P.z, rr, D.c, 0.12 + 0.05 * Math.sin(w.a * 6)); shape('ring', P.x, P.y + 0.07, P.z, rr, D.c, 0.4);
        w.tick = (w.tick || 0) - dt; if (w.tick <= 0) { w.tick = 0.33; for (const e of foes(c, P, rr + 0.4)) hit(c, e, K * 0.33); } break; }
      case 'nova': if (fire) Q.push({ r: 0.5, max: D.rad + lv * 0.15, hs: new Set() }); for (const g of Q) { g.r += 18 * dt; shape('ring', P.x, P.y + 0.3, P.z, g.r, D.c, Math.max(0, 1 - g.r / g.max) * 0.9);
          for (const e of foes(c, P, g.r + 0.5, g.hs)) { const d = e.state.pos.distanceTo(P); if (d < g.r - 1.6) continue; g.hs.add(e); hit(c, e, K, e.state.pos.x - P.x, e.state.pos.z - P.z, { stun: D.stun }); } }
        w.q = Q.filter((g) => g.r < g.max); break;
      case 'homing': case 'boomer': case 'bounce': case 'spiral': {
        if (fire) {
          if (w.kind === 'spiral') for (let i = 0; i < n; i++) { const a = w.a * 2.6 + i * TAU / n; Q.push({ x: P.x, y, z: P.z, vx: Math.cos(a) * D.sp, vz: Math.sin(a) * D.sp, l: 1.1, hs: new Set() }); }
          else { const tg = foes(c, P, 16).slice(0, n); if (!tg.length && w.kind === 'boomer') tg.push(null);
            tg.forEach((e) => { const a = e ? Math.atan2(e.state.pos.z - P.z, e.state.pos.x - P.x) : R(0, TAU);
              Q.push({ x: P.x, y, z: P.z, vx: Math.cos(a) * D.sp + (w.kind === 'homing' ? R(-6, 6) : 0), vz: Math.sin(a) * D.sp + (w.kind === 'homing' ? R(-6, 6) : 0), l: w.kind === 'boomer' ? 3 : 2.4, tg: e, hs: new Set(), b: (D.b || 0) + extra, d: 0, ret: false }); }); }
        }
        for (const q of Q) {
          q.l -= dt;
          if (w.kind === 'homing') { if (!q.tg || q.tg.off || (q.tg.enemy && q.tg.enemy.dead)) q.tg = foes(c, q, 14)[0]; if (q.tg) { const dx = q.tg.state.pos.x - q.x, dz = q.tg.state.pos.z - q.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, dt * 5); q.vx += (dx / d * D.sp - q.vx) * k; q.vz += (dz / d * D.sp - q.vz) * k; } }
          if (w.kind === 'boomer') { q.d += Math.hypot(q.vx, q.vz) * dt; if (!q.ret && q.d > D.rng) { q.ret = true; q.hs.clear(); } if (q.ret) { const dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz) || 1; q.vx = dx / d * D.sp; q.vz = dz / d * D.sp; if (d < 0.8) q.l = 0; } }
          q.x += q.vx * dt; q.z += q.vz * dt; q.y = y;
          if (inSolid(q.x, q.y, q.z)) { if (w.kind === 'bounce' || w.kind === 'boomer') { q.vx = -q.vx; q.vz = -q.vz; } else q.l = 0; }
          ball(q.x, q.y, q.z, D.c, 1); if (Math.random() < 0.3) fx('ember', q.x, q.y, q.z, 1, { c0: rgb(D.c), c1: rgb(D.c), spread: 0.2, vy: [0, 0.3] });
          for (const e of foes(c, q, 0.8, q.hs)) { q.hs.add(e); hit(c, e, K, q.vx * 0.3, q.vz * 0.3); fx('spark', q.x, q.y, q.z, 5);
            if (w.kind === 'homing' || w.kind === 'spiral') { q.l = 0; break; }
            if (w.kind === 'bounce') { if (q.b-- <= 0) { q.l = 0; break; } const nx = foes(c, q, 10, q.hs)[0]; if (nx) { const dx = nx.state.pos.x - q.x, dz = nx.state.pos.z - q.z, d = Math.hypot(dx, dz) || 1; q.vx = dx / d * D.sp; q.vz = dz / d * D.sp; q.l = Math.max(q.l, 1); } else q.l = 0; break; } }
        }
        w.q = Q.filter((q) => q.l > 0); break; }
      case 'chain': if (fire) { let e = foes(c, P, D.rng)[0]; const seen = new Set(); let from = [P.x, y, P.z];
          for (let i = 0; i < n + 1 && e; i++) { seen.add(e); const to = [e.state.pos.x, e.state.pos.y + 1, e.state.pos.z];
            for (let s = 0; s <= 6; s++) fx('spark', from[0] + (to[0] - from[0]) * s / 6 + R(-0.15, 0.15), from[1] + (to[1] - from[1]) * s / 6 + R(-0.15, 0.15), from[2] + (to[2] - from[2]) * s / 6, 1, { c0: rgb(D.c), spread: 0.3, vy: [0, 0.4] });
            hit(c, e, K); from = to; e = foes(c, e.state.pos, 7, seen)[0]; }
          if (gb.sound) gb.sound.sfx('hiss', 0.5); } break;
      case 'rain': if (fire) { const v = foes(c, P, 14); for (let i = 0; i < n; i++) { const e = v.length ? v[Math.floor(Math.random() * v.length)] : null; const x = e ? e.state.pos.x : P.x + R(-6, 6), z = e ? e.state.pos.z : P.z + R(-6, 6); Q.push({ x, z, t: 0.45 + i * 0.1, y: P.y }); } }
        for (const q of Q) { q.t -= dt; ball(q.x, q.y + Math.max(0, q.t) * 18, q.z, D.c, 1.4); shape('ring', q.x, q.y + 0.05, q.z, D.rad, D.c, 0.4);
          if (q.t <= 0 && !q.done) { q.done = true; fx('flash', q.x, q.y + 0.4, q.z, 1, { scale: 0.6 }); fx('spark', q.x, q.y + 0.3, q.z, 10); for (const e of foes(c, q, D.rad)) hit(c, e, K, e.state.pos.x - q.x, e.state.pos.z - q.z); } }
        w.q = Q.filter((q) => !q.done); break;
      case 'lob': if (fire) { const v = foes(c, P, D.rng); for (let i = 0; i < n; i++) { const e = v.length ? v[Math.floor(Math.random() * v.length)] : null; Q.push({ sx: P.x, sz: P.z, sy: y, tx: e ? e.state.pos.x : P.x + R(-5, 5), tz: e ? e.state.pos.z : P.z + R(-5, 5), u: -i * 0.12, ty: P.y }); } }
        for (const q of Q) { q.u += dt; const u = Math.min(1, Math.max(0, q.u)); const x = q.sx + (q.tx - q.sx) * u, z = q.sz + (q.tz - q.sz) * u, yy = q.sy + (q.ty - q.sy) * u + Math.sin(u * Math.PI) * 4; if (q.u >= 0) ball(x, yy, z, D.c, 1.5);
          if (q.u >= 1 && !q.done) { q.done = true; gb.emit('blast', x, z, D.rad); fx('flash', x, q.ty + 0.5, z, 1); fx('smoke', x, q.ty + 0.3, z, 6, { scale: 0.6 }); fx('spark', x, q.ty + 0.3, z, 10); if (gb.camera) gb.camera.shake(0.08); for (const e of foes(c, { x, z }, D.rad)) hit(c, e, K, e.state.pos.x - x, e.state.pos.z - z); } }
        w.q = Q.filter((q) => !q.done); break;
      case 'mines': if (fire && Q.length < 8 + extra * 2) Q.push({ x: P.x, z: P.z, y: P.y, t: 0 });
        for (const q of Q) { q.t += dt; ball(q.x, q.y + 0.15, q.z, D.c, 1); if (q.t > 0.4) shape('ring', q.x, q.y + 0.04, q.z, 0.7 + Math.sin(q.t * 8) * 0.12, D.c, 0.5);
          if ((q.t > 0.4 && foes(c, q, 1.2).length) || q.t > 12) { q.done = true; gb.emit('blast', q.x, q.z, D.rad); fx('flash', q.x, q.y + 0.5, q.z, 1); fx('smoke', q.x, q.y + 0.3, q.z, 6, { scale: 0.6 }); for (const e of foes(c, q, D.rad)) hit(c, e, K * 1.5, e.state.pos.x - q.x, e.state.pos.z - q.z); } }
        w.q = Q.filter((q) => !q.done); break;
      case 'beam': if (fire) { const e = foes(c, P, D.rng)[0], a = e ? Math.atan2(e.state.pos.z - P.z, e.state.pos.x - P.x) : c.state.yaw; Q.push({ t: 0, a0: a - 0.9 }); }
        for (const q of Q) { q.t += dt; const ang = q.a0 + q.t / D.dur * 1.8, dx = Math.cos(ang), dz = Math.sin(ang); shape('beam', P.x, y, P.z, D.rng, D.c, 0.85, ang);
          for (const e of foes(c, P, D.rng)) { const ex = e.state.pos.x - P.x, ez = e.state.pos.z - P.z, along = ex * dx + ez * dz, side = Math.abs(ex * dz - ez * dx); if (along > 0 && side < 0.8) hit(c, e, K * dt * 1.6); } }
        w.q = Q.filter((q) => q.t < D.dur); break;
      case 'cone': if (fire) { const e = foes(c, P, D.rng + 2)[0], a = e ? Math.atan2(e.state.pos.z - P.z, e.state.pos.x - P.x) : c.state.yaw, rng = D.rng + lv * 0.1;
          for (let i = 0; i < 14; i++) { const aa = a + R(-D.ang, D.ang), sp = R(6, 12); fx('fire', P.x + Math.cos(aa) * 0.6, y, P.z + Math.sin(aa) * 0.6, 1, { vx: Math.cos(aa) * sp, vz: Math.sin(aa) * sp, vy: [0, 0.6], spread: 0.2, life: [0.3, 0.5], scale: 1.5 }); }
          for (const e of foes(c, P, rng)) { let da = Math.atan2(e.state.pos.z - P.z, e.state.pos.x - P.x) - a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; if (Math.abs(da) < D.ang) hit(c, e, K, e.state.pos.x - P.x, e.state.pos.z - P.z); } } break;
      case 'trail': { w.tt = (w.tt || 0) - dt; const moving = Math.hypot(c.state.vel.x, c.state.vel.z) > 0.5;
        if (w.tt <= 0 && moving) { w.tt = 0.14; Q.push({ x: P.x, z: P.z, y: P.y, t: 0 }); if (Q.length > 40) Q.shift(); }
        w.tk = (w.tk || 0) - dt; const tick = w.tk <= 0; if (tick) w.tk = 0.25;
        for (const q of Q) { q.t += dt; if (Math.random() < 0.15) fx('fire', q.x, q.y + 0.1, q.z, 1, { scale: 0.7 }); if (tick) for (const e of foes(c, q, D.rad)) { if ((e._artr || 0) > gb.time.t) continue; e._artr = gb.time.t + 0.24; hit(c, e, K * 0.4); } }
        w.q = Q.filter((q) => q.t < 2.2); break; }
      case 'vortex': if (fire) { const e = foes(c, P, 14)[0]; if (e) Q.push({ x: e.state.pos.x, z: e.state.pos.z, y: e.state.pos.y, t: 0 }); }
        for (const q of Q) { q.t += dt; const k = Math.min(1, q.t / 1.2); shape('disc', q.x, q.y + 0.05, q.z, D.rad * (1 - k * 0.5), D.c, 0.25); for (let i = 0; i < 3; i++) { const a = q.t * 6 + i * 2.1, rr = D.rad * (1 - k); fx('magic', q.x + Math.cos(a) * rr, q.y + 0.5, q.z + Math.sin(a) * rr, 1, { c0: rgb(D.c), spread: 0.1 }); }
          for (const e of foes(c, q, D.rad * 1.6)) { const dx = q.x - e.state.pos.x, dz = q.z - e.state.pos.z, d = Math.hypot(dx, dz); if (d > 0.4) { e.state.pos.x += dx / d * 3 * dt; e.state.pos.z += dz / d * 3 * dt; } }
          if (q.t > 1.2 && !q.done) { q.done = true; fx('flash', q.x, q.y + 0.5, q.z, 1); for (const e of foes(c, q, D.rad)) hit(c, e, K); } }
        w.q = Q.filter((q) => q.t < 1.4); break;
    }
  }

  // ---- getting weapons and levels
  function addWeapon(kind, level, c) {
    c = c || gb.hero.hero; if (!KINDS[kind] || !c) return null;
    const A = own(c), have = A.list.find((w) => w.kind === kind);
    if (have) have.level += level || 1; else A.list.push({ kind, level: level || 1 });
    const w = have || A.list[A.list.length - 1];
    gb.emit('weapon', c, kind, w.level);
    if (c === gb.hero.hero) gb.ui.toast(KINDS[kind].label + (w.level > 1 ? ' level ' + w.level : ''));
    return w;
  }
  // level-up cards: a new weapon or a stronger one
  function offers(c) {
    const A = own(c), have = A.list.map((w) => w.kind), out = [];
    const ups = A.list.filter((w) => w.level < 8).map((w) => ({ kind: w.kind, up: true })), fresh = Object.keys(KINDS).filter((k) => !have.includes(k)).map((k) => ({ kind: k }));
    const pool = A.list.length >= 6 ? ups : ups.concat(fresh, fresh.length ? fresh.slice(0, 2) : []);
    while (out.length < cfg.offer && pool.length) { const p = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; if (!out.some((q) => q.kind === p.kind)) out.push(p); }
    return out;
  }
  let card = null;
  function levelUp(c) {
    c = c || gb.hero.hero; const A = own(c);
    A.lv++; A.xp = 0; A.need = Math.round(5 + A.lv * 3.5);
    gb.emit('levelUp', A.lv);
    if (fx) fx('sparkle', c.state.pos.x, c.state.pos.y + 1, c.state.pos.z, 24, { jitter: 0.6 });
    const choices = offers(c); if (!choices.length) return null;
    if (!card) { card = document.createElement('div'); card.className = 'gb-levelup'; card.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:#0008;z-index:30;font:600 16px system-ui;color:#fff'; document.body.appendChild(card); }
    card.innerHTML = '<div style="font-size:24px;font-weight:800">Level ' + A.lv + '</div>';
    for (const ch of choices) { const D = KINDS[ch.kind], w = A.list.find((q) => q.kind === ch.kind), b = document.createElement('button');
      b.style.cssText = 'min-width:240px;max-width:86vw;padding:12px 16px;border-radius:12px;border:2px solid ' + D.c + ';background:#1a1d24;color:#fff;font:inherit;text-align:left';
      b.innerHTML = '<b style="color:' + D.c + '">' + D.label + '</b><br><span style="opacity:.8;font-size:14px">' + (ch.up ? 'Level ' + (w.level + 1) + ': harder' + ((w.level) % 3 === 0 ? ', one more' : '') : 'New weapon') + '</span>';
      b.onclick = () => pick(ch); card.appendChild(b); }
    card.style.display = 'flex'; gb.freeze('levelup', true);
    const pick = (ch) => { card.style.display = 'none'; gb.freeze('levelup', false); addWeapon(ch.kind, 1, c); };
    card.pick = (i) => pick(choices[i || 0]);
    return choices;
  }
  // xp: sparks foes drop, drawn to her when close
  const XP = [];
  if (cfg.xp) gb.on('died', (e, from) => { if (!e.enemy) return; const p = e.state.pos; XP.push({ x: p.x, y: p.y + 0.4, z: p.z, v: e.enemy.boss ? 10 : 1, t: 0 }); });
  function xpStep(dt) {
    const h = gb.hero.hero; if (!h) return; const P = h.state.pos, A = own(h);
    for (const q of XP) { q.t += dt; const dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz);
      if (d < 3.5 * A.mods.magnet) { const k = Math.min(1, dt * 10); q.x += dx * k; q.z += dz * k; q.y += (P.y + 1 - q.y) * k; }
      ball(q.x, q.y + Math.sin(q.t * 4) * 0.08, q.z, '#7dff9a', 0.7);
      if (d < 0.6) { q.got = true; A.xp += q.v; if (gb.sound) gb.sound.sfx('ring', 0.4); } }
    for (let i = XP.length - 1; i >= 0; i--) if (XP[i].got || XP[i].t > 60) XP.splice(i, 1);
    if (A.xp >= A.need && !gb.frozen) levelUp(h);
  }

  gb.thing('weaponcrate', { label: 'Weapon crate', place: (spec) => {
    const at = spec.at || [0, 0, 0], x = at[0], z = at[at.length - 1], y = (gb.level && gb.level.base ? gb.level.base(x, z) : 0) + 0.45;
    const m = new T.Mesh(new T.BoxGeometry(0.7, 0.7, 0.7), new T.MeshStandardMaterial({ color: KINDS[spec.kind] ? KINDS[spec.kind].c : '#ffd060', emissive: '#332200' }));
    m.position.set(x, y, z); gb.render.scene.add(m);
    const h = { m, spec, x, z, taken: false }; CRATES.push(h); return h;
  }, remove: (h) => { h.m.removeFromParent(); const i = CRATES.indexOf(h); if (i >= 0) CRATES.splice(i, 1); } });
  const CRATES = [];

  gb.phase('react', (dt) => {
    nb = 0; used.ring = used.disc = used.beam = 0;
    for (const [c, A] of S) { if (c.off || (c.hp && c.hp.dead)) continue; for (const w of A.list) step(c, w, dt); }
    if (cfg.xp) xpStep(dt);
    const h = gb.hero.hero;
    for (const k of CRATES) { if (k.taken) continue; k.m.rotation.y += dt; if (h && Math.hypot(h.state.pos.x - k.x, h.state.pos.z - k.z) < 1) { k.taken = true; k.m.visible = false; addWeapon(k.spec.kind || Object.keys(KINDS)[Math.floor(Math.random() * 16)], 1, h); fx('sparkle', k.x, k.m.position.y, k.z, 14); } }
    BALLS.count = nb; BALLS.instanceMatrix.needsUpdate = true; if (BALLS.instanceColor) BALLS.instanceColor.needsUpdate = true;
    for (const kind of Object.keys(POOL)) for (let i = used[kind]; i < POOL[kind].length; i++) POOL[kind][i].visible = false;
  });
  // the hero starts with what the game file gives her
  for (const w of cfg.weapons || []) { const o = typeof w === 'string' ? { kind: w } : w; addWeapon(o.kind, o.level || 1); }

  return { KINDS, S, XP, addWeapon, levelUp, offers, mods: (c) => own(c || gb.hero.hero).mods, armed: (c) => own(c || gb.hero.hero).list.length > 0,
    kit: { addWeapon: (kind, level, c) => addWeapon(kind, level, c), weapons: (c) => own(c || gb.hero.hero).list.map((w) => ({ kind: w.kind, level: w.level, label: KINDS[w.kind].label })),
      weaponKinds: () => Object.keys(KINDS), levelUp: (c) => levelUp(c), pickCard: (i) => card && card.pick && card.pick(i),
      arsenalXP: () => { const A = own(gb.hero.hero); return { xp: A.xp, need: A.need, level: A.lv, drops: XP.length }; } } };
});
