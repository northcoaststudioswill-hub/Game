/* WALKERS: people on a light 21-joint skeleton, all drawn in two draw calls, walking routes on any level (from greybox
   v22's pedestrians; the city's crowd is these). They walk round their route, cross to another route where a crossing
   joins them (waiting for the walk signal if the level has one), run from beasts, stop and point at a spectacle (a
   morph, a glide, a tail hang), and get knocked flat by cars, by anyone at a sprint, by thrown things and by the
   wrecking ball, then get up. Items, lock-on and powers can hit and snare them.

     { "type": "walkers", "route": [[x, z], ...], "count": 6 }      people walking a route (a loop) on any level
     kit.pedestrians(route, count) adds them from code; kit.pedestrians() lists who is out walking;
     kit.addPedestrian(x, z) one on the nearest route; kit.knockPedestrian(p, vx, vy, vz). A walker with state 'goto' and
     gotoAt [x, z] walks there and goes away (p.away: not drawn, not out) until something clears p.away.
   Content packs add routes, crossings and a walk signal (gb.walkers.addLoop, crossing, setSignal). Tune: how many of
   the crowd are out (people a game adds are always out) and how fast a body has to be going to knock one over. */
GB.module('walkers', { needs: ['level', 'render', 'character', 'motion', 'sound'], uses: ['items', 'props', 'physics'] }, (gb, me) => {
  const L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const TUNE = me.settings({
    peds: { value: 20, min: 0, max: 40, step: 1, label: 'People walking' },
    pedKnock: { value: 4.5, min: 2, max: 10, step: 0.5, unit: 'm/s', label: 'Knocks people over at' }
  });
  const crowdIndex = (p) => { let n = 0; for (const q of PEDS) { if (q === p) return n; if (!q.kit) n++; } return n; };
  const inRoomX = (v, r) => L.inRoomX(v, r), inRoomZ = (v, r) => L.inRoomZ(v, r);
  // Light bodies (people, a ball) against the level: pushed out of walls, standing on what is under them.
  function collideWalls(b, R, h, step) {
    for (const s of L.solids) {
      if (s.vehicle && b.isPed && s.y1 < 0) continue;
      const nx = clamp(b.pos.x, s.x0, s.x1), nz = clamp(b.pos.z, s.z0, s.z1);
      const dx = b.pos.x - nx, dz = b.pos.z - nz, d2 = dx * dx + dz * dz;
      if (d2 >= R * R) continue;
      if (L.topAt(s, nx, nz) <= b.pos.y + step || s.y0 >= b.pos.y + h - 0.05) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), push = (R - d) / d; b.pos.x += dx * push; b.pos.z += dz * push; }
      else {
        const l = b.pos.x - s.x0, r = s.x1 - b.pos.x, bk = b.pos.z - s.z0, f = s.z1 - b.pos.z, m = Math.min(l, r, bk, f);
        if (m === l) b.pos.x = s.x0 - R; else if (m === r) b.pos.x = s.x1 + R; else if (m === bk) b.pos.z = s.z0 - R; else b.pos.z = s.z1 + R;
      }
    }
  }
  function groundBelow(b, R, step) {
    let g = L.base(b.pos.x, b.pos.z);
    for (const s of L.solids) {
      if (b.pos.x < s.x0 - R * 0.5 || b.pos.x > s.x1 + R * 0.5 || b.pos.z < s.z0 - R * 0.5 || b.pos.z > s.z1 + R * 0.5) continue;
      const top = L.topAt(s, b.pos.x, b.pos.z);
      if (top <= b.pos.y + step + 1e-3 && top > g) g = top;
    }
    return g;
  }

  // ---- Pedestrians: a 21-joint skeleton posed by hand each frame (no scene graph), all in two instanced meshes.
  const PED_J = ['pelvis', 'spine', 'chest', 'neck', 'head'];
  for (const S of ['L', 'R']) PED_J.push('shoulder' + S, 'elbow' + S, 'wrist' + S, 'hand' + S, 'hip' + S, 'knee' + S, 'ankle' + S, 'toe' + S);
  const PJ = Object.fromEntries(PED_J.map((n, i) => [n, i]));
  const PED_BONES = [['spine', 'pelvis'], ['chest', 'spine'], ['neck', 'chest'], ['head', 'neck']];
  for (const S of ['L', 'R']) PED_BONES.push(['shoulder' + S, 'chest'], ['elbow' + S, 'shoulder' + S], ['wrist' + S, 'elbow' + S], ['hand' + S, 'wrist' + S], ['hip' + S, 'pelvis'], ['knee' + S, 'hip' + S], ['ankle' + S, 'knee' + S], ['toe' + S, 'ankle' + S]);
  const PED_R = PED_J.map((n) => n === 'head' ? 0.1 : n === 'pelvis' ? 0.05 : /chest|spine/.test(n) ? 0.042 : /hand|toe/.test(n) ? 0.022 : 0.032);
  const PED_COL = PED_J.map((n) => new T.Color(/L$/.test(n) ? 0x3d95ff : /R$/.test(n) ? 0xff5a52 : 0xffb020));
  // Dressed people ("walkers": { "dressed": true }): the same skeleton drawn as a clothed body, each in their own colours.
  const DRESSED = !!(gb.config.walkers && gb.config.walkers.dressed);
  const PART = (n) => n === 'head' || n === 'neck' || /wrist|hand/.test(n) ? 'skin' : /toe/.test(n) ? 'shoes' : /pelvis|hip|knee|ankle/.test(n) ? 'bottom' : /elbow/.test(n) ? 'sleeve' : 'top';
  const DR = { head: 0.105, neck: 0.055, chest: 0.155, spine: 0.135, pelvis: 0.13, shoulder: 0.07, elbow: 0.052, wrist: 0.036, hand: 0.045, hip: 0.085, knee: 0.064, ankle: 0.05, toe: 0.05 };
  const PED_RD = PED_J.map((n) => DR[n.replace(/[LR]$/, '')]);
  const SKINS = ['#f1c9a5', '#e0ac85', '#c68863', '#a26a48', '#7a4b31', '#5a3825'], HAIRS = ['#2a1d16', '#4a3020', '#7a5230', '#b48a4a', '#d8c08a', '#8a8a8a', '#a8432a', '#1a1a1a'];
  const TOPS = ['#3d6fb0', '#b0443d', '#5f8f4a', '#c9a23a', '#7a4f9a', '#d9d2c2', '#3a7f86', '#c06c3a', '#8a3d5a', '#556070'];
  const BOTS = ['#2f3540', '#4a3a2c', '#3c4a5c', '#6a5a44', '#2a2a2a', '#5c4636', '#40503a'], SHOES = ['#2a211c', '#3a2a20', '#1d1d1f', '#5a4030'];
  const pick = (a, r) => new T.Color(a[Math.floor(r * a.length) % a.length]);
  function dressFor(seed) { let x = seed * 9301 + 49297; const r = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
    const d = { skin: pick(SKINS, r()), hair: pick(HAIRS, r()), top: pick(TOPS, r()), bottom: pick(BOTS, r()), shoes: pick(SHOES, r()), long: r() < 0.55, hairUp: 0.4 + r() * 0.9 };
    d.sleeve = d.long ? d.top : d.skin; return d; }
  const PED_CAP = 72;   // everyone who can be drawn: the crowd and people a game adds
  const pedJoints = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }), PED_CAP * PED_J.length);
  const pedBones = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, DRESSED ? 10 : 6), new T.MeshStandardMaterial({ color: DRESSED ? 0xffffff : 0xf2f3f5, roughness: DRESSED ? 0.8 : 0.55 }), PED_CAP * PED_BONES.length);
  const pedHair = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), PED_CAP);
  pedHair.castShadow = true; pedHair.frustumCulled = false; pedHair.count = 0; if (DRESSED) scene.add(pedHair);
  pedJoints.castShadow = pedBones.castShadow = true; pedJoints.frustumCulled = pedBones.frustumCulled = false;
  pedJoints.count = pedBones.count = 0;
  scene.add(pedJoints, pedBones);
  const LOOPS = [];       // routes of corners [[x, z], ...] people walk round (a third number: the height they walk at)
  const CROSSINGS = [];   // { a: [loop, corner], b: [loop, corner], road }: where people cross from one loop to another
  let signal = () => true;   // whether people may cross a road now (the city's walk signal)
  const crossOk = (road) => signal(road);
  const PEDS = [];
  function makePed(loop, extra) {   // one walker somewhere along a route, heading for its next corner
    if (PEDS.length >= PED_CAP) return null;
    const pts = LOOPS[loop], k = Math.floor(Math.random() * pts.length), a = pts[k], b = pts[(k + 1) % pts.length], f = Math.random();
    const p = Object.assign({ pos: new T.Vector3(lerp(a[0], b[0], f), a[2] !== undefined ? a[2] : L.groundAt(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 0, 0, 1.2).y, lerp(a[1], b[1], f)), vel: new T.Vector3(), yaw: 0, loop, isPed: true,
      wp: (k + 1) % pts.length, dir: 1, speed: 1.15 + Math.random() * 0.4, scale: 0.88 + Math.random() * 0.16, phase: Math.random() * 6, state: 'walk', t: 0, run: 0,
      point: 0, tilt: 0, tiltAxis: new T.Vector3(1, 0, 0), cross: null, watchCool: 0, stuckT: 0, pts: PED_J.map(() => new T.Vector3()) }, extra || {});
    const idx = PEDS.length;
    PEDS.push(p);
    if (DRESSED) {
      const d = p.dress = p.dress || dressFor(idx * 7 + 3 + Math.floor(Math.random() * 1000));
      PED_J.forEach((n, j) => pedJoints.setColorAt(idx * PED_J.length + j, d[PART(n)]));
      PED_BONES.forEach((q, k) => pedBones.setColorAt(idx * PED_BONES.length + k, d[PART(q[0])]));
      pedHair.setColorAt(idx, d.hair);
      if (pedBones.instanceColor) pedBones.instanceColor.needsUpdate = true;
      if (pedHair.instanceColor) pedHair.instanceColor.needsUpdate = true;
    } else PED_J.forEach((n, j) => pedJoints.setColorAt(idx * PED_J.length + j, PED_COL[j]));
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
    return p;
  }
  function knockPed(p, vx, vy, vz) {
    if (p.state === 'down') return;
    p.state = 'down'; p.t = 0; p.cross = null; p.snare = 0;
    p.vel.set(vx, vy, vz);
    const h = Math.hypot(vx, vz) || 1;
    p.tiltAxis.set(vz / h, 0, -vx / h);   // fall the way you were pushed
    sfx('bonk', 0.6, p.pos); gb.sound.impactSound(p.pos, Math.hypot(vx, vy, vz), 60, 'body');
    gb.emit('knock', p);
  }
  const nearestCorner = (p) => { let best = 0, bd = Infinity; LOOPS[p.loop].forEach((c, i) => { const d = Math.hypot(c[0] - p.pos.x, c[1] - p.pos.z); if (d < bd) { bd = d; best = i; } }); return best; };
  const BEASTS = { spider: 1, snake: 1, ocelot: 1 };
  function pedThreat(p) {   // the closest beast within 8 m: a spider, a snake, the ocelot, or anyone in a beast's form
    let best = null, bd = 8;
    for (const c of gb.character.ALL) {
      const cr = c.creature;
      if (c.off || !cr || !(BEASTS[cr.id] || c.player >= 0)) continue;
      const q = cr.pos, d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z);
      if (d < bd && Math.abs(q.y - p.pos.y) < 6) { bd = d; best = q; }
    }
    return best;
  }
  // Something worth stopping to point at: a player mid-morph, gliding, or hanging by a tail.
  const spectacle = () => gb.character.ALL.find((c) => c.player >= 0 && !c.off && c.state && (c.morph || c.state.glide || c.state.tailHang));
  // The people, characters and things that can knock someone over.
  function movers() {
    const out = [];
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || (c.rd && c.rd.on)) continue;
      const b = c.riding ? c.riding.creature : c.state;
      if (!b || out.some((q) => q.b === b)) continue;
      out.push({ b, R: c.creature ? c.creature.cfg.radius : (c.riding ? c.riding.creature.cfg.radius : 0.3), player: c.player >= 0, ch: c });
    }
    return out;
  }
  function updatePeds(dt) {
    const show = spectacle(), them = movers();
    for (const p of PEDS) {
      p.off = !!p.away || (!p.kit && crowdIndex(p) >= TUNE.peds);
      if (p.off) continue;
      p.t += dt; p.watchCool -= dt;
      let mvx = 0, mvz = 0, sp = 0;
      if (p.state === 'down') {   // on the ground; slide to a stop, then get back up
        p.vel.y -= 18 * dt; p.pos.addScaledVector(p.vel, dt);
        const g = groundBelow(p, 0.2, 0.4);
        if (p.pos.y <= g) { p.pos.y = g; p.vel.y = 0; p.vel.x *= Math.exp(-5 * dt); p.vel.z *= Math.exp(-5 * dt); }
        collideWalls(p, 0.25, 0.6, 0.3);
        p.pos.x = inRoomX(p.pos.x, 0.3); p.pos.z = inRoomZ(p.pos.z, 0.3);
        p.tilt = damp(p.tilt, 1.45, 9, dt);
        if (p.t > 2.6) { p.state = 'up'; p.t = 0; }
      } else if (p.state === 'carried') {   // in the eagle's talons: it moves them (kits/powers)
      } else if (p.state === 'snared') {   // held by roots; when they let go, run
        p.snare -= dt; p.vel.set(0, 0, 0);
        if (p.snare <= 0) { p.state = 'flee'; p.t = 0; p.fleeFrom = p.snaredBy ? p.snaredBy.state.pos.clone() : p.pos.clone().add(new T.Vector3(1, 0, 0)); }
      } else if (p.state === 'up') {
        p.tilt = damp(p.tilt, 0, 5, dt);
        if (p.t > 1) { p.tilt = 0; p.state = 'walk'; p.wp = nearestCorner(p); }
      } else {
        const threat = pedThreat(p);
        if (threat) { p.state = 'flee'; p.t = 0; p.cross = null; p.fleeFrom = threat; }
        if (p.state === 'flee') {
          const dx = p.pos.x - p.fleeFrom.x, dz = p.pos.z - p.fleeFrom.z, d = Math.hypot(dx, dz) || 1;
          mvx = dx / d; mvz = dz / d; sp = 4.3;
          if (!threat && p.t > 2.5) { p.state = 'walk'; p.wp = nearestCorner(p); }
        } else if (show && p.watchCool <= 0 && p.state !== 'watch' && show.state.pos.distanceTo(p.pos) < 20) {
          p.state = 'watch'; p.t = 0; p.watchCool = 7; p.watching = show;
        }
        if (p.state === 'watch') {
          const h = p.watching.state.pos;
          p.yaw = Math.atan2(h.x - p.pos.x, h.z - p.pos.z);
          if (p.t > 3) p.state = 'walk';
        } else if (p.state === 'goto') {   // off somewhere (home at night: kits/evenings); gone when there
          const dx = p.gotoAt[0] - p.pos.x, dz = p.gotoAt[1] - p.pos.z, d = Math.hypot(dx, dz);
          if (d < 0.5 || p.t > 40) { p.away = true; p.state = 'walk'; } else { mvx = dx / d; mvz = dz / d; sp = p.speed; }
        } else if (p.state === 'wait') {   // at the kerb, for the walk signal
          const c = p.cross, to = LOOPS[c.to[0]][c.to[1]];
          p.yaw = Math.atan2(to[0] - p.pos.x, to[1] - p.pos.z);
          if (crossOk(c.road)) p.state = 'cross';
        } else if (p.state === 'walk' || p.state === 'cross') {
          const tgt = p.state === 'cross' ? LOOPS[p.cross.to[0]][p.cross.to[1]] : LOOPS[p.loop][p.wp];
          const dx = tgt[0] - p.pos.x, dz = tgt[1] - p.pos.z, d = Math.hypot(dx, dz);
          if (d < 0.4) {
            if (p.state === 'cross') { p.loop = p.cross.to[0]; p.wp = p.cross.to[1]; p.cross = null; p.state = 'walk'; p.dir = Math.random() < 0.5 ? 1 : -1; }
            const c = CROSSINGS.find((q) => (q.a[0] === p.loop && q.a[1] === p.wp) || (q.b[0] === p.loop && q.b[1] === p.wp));
            if (c && p.state === 'walk' && Math.random() < 0.45) {
              const fromA = c.a[0] === p.loop && c.a[1] === p.wp;
              p.cross = { to: fromA ? c.b : c.a, road: c.road }; p.state = 'wait';
            } else p.wp = (p.wp + p.dir + LOOPS[p.loop].length) % LOOPS[p.loop].length;
          } else { mvx = dx / d; mvz = dz / d; sp = p.speed * (p.state === 'cross' ? 1.25 : 1); }
        }
      }
      if (p.state !== 'down' && p.state !== 'up' && p.state !== 'snared' && p.state !== 'carried') {
        p.vel.x = damp(p.vel.x, mvx * sp, 6, dt); p.vel.z = damp(p.vel.z, mvz * sp, 6, dt);
        const ox = p.pos.x, oz = p.pos.z;
        p.pos.x += p.vel.x * dt; p.pos.z += p.vel.z * dt;
        collideWalls(p, 0.25, 1.7, 0.3);
        p.pos.x = inRoomX(p.pos.x, 0.3); p.pos.z = inRoomZ(p.pos.z, 0.3);
        const g = groundBelow(p, 0.2, 0.3);
        p.pos.y = g > p.pos.y - 1 ? damp(p.pos.y, g, 20, dt) : p.pos.y;
        const moved = Math.hypot(p.pos.x - ox, p.pos.z - oz) / Math.max(dt, 1e-4);
        if (sp > 0.1 && moved > 0.2) p.yaw = Math.atan2(p.vel.x, p.vel.z);
        p.stuckT = sp > 0.1 && moved < 0.25 ? p.stuckT + dt : 0;
        if (p.stuckT > 1.2 && p.state === 'walk') { p.wp = (p.wp + p.dir + LOOPS[p.loop].length) % LOOPS[p.loop].length; p.stuckT = 0; }   // blocked: the next corner
        p.phase += dt * (2.2 + 2.6 * Math.hypot(p.vel.x, p.vel.z));
      }
      p.run = damp(p.run, Math.hypot(p.vel.x, p.vel.z) > 2.5 ? 1 : 0, 6, dt);
      p.point = damp(p.point, p.state === 'watch' ? 1 : 0, 6, dt);
      if (p.state === 'down' || p.state === 'snared' || p.state === 'carried') continue;
      // Knocked flat by anyone at a sprint (or a beast at speed); otherwise they make room, and a walker bumping into
      // a player shoves her a little.
      for (const m of them) {
        const b = m.b, hv = Math.hypot(b.vel.x, b.vel.z), hd = Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z);
        if (Math.abs(b.pos.y - p.pos.y) > 1.5) continue;
        if (hd < m.R + 0.3 && hv > TUNE.pedKnock) { knockPed(p, b.vel.x * 0.8, 3, b.vel.z * 0.8); sfx('thunk', 0.8, p.pos); break; }
        if (hd < m.R + 0.28 && hd > 1e-3) {
          const into = (p.vel.x * (b.pos.x - p.pos.x) + p.vel.z * (b.pos.z - p.pos.z)) / hd;
          if (m.player && !m.ch.creature && !m.ch.riding && into > 0.8 && hv < 2) gb.motion.stumble(m.ch, 'shove', (b.pos.x - p.pos.x) / hd, (b.pos.z - p.pos.z) / hd, p.state === 'flee' ? 2.6 : 1.3);
          p.pos.x -= (b.pos.x - p.pos.x) / hd * (m.R + 0.28 - hd); p.pos.z -= (b.pos.z - p.pos.z) / hd * (m.R + 0.28 - hd);
        }
      }
      if (p.state === 'down') continue;
      if (gb.props) for (const pr of gb.props.PROPS) {   // a thrown crate or ball
        if (pr.carried || pr.popped) continue;
        const pv = Math.hypot(pr.vel.x, pr.vel.z), size = pr.r || Math.max(pr.hx, pr.hz);
        if (pv > 5 && Math.hypot(pr.pos.x - p.pos.x, pr.pos.z - p.pos.z) < size + 0.3 && pr.pos.y < p.pos.y + 1.7) { knockPed(p, pr.vel.x * 0.6, 3, pr.vel.z * 0.6); break; }
      }
      if (p.state === 'down' || !gb.physics) continue;
      for (const W of gb.physics.WRECKS) {   // the wrecking ball
        const wd = Math.hypot(W.pos.x - p.pos.x, W.pos.z - p.pos.z);
        if (wd < W.r + 0.3 && W.pos.y < p.pos.y + 1.8 && W.pos.y > p.pos.y - W.r) { knockPed(p, W.vel.x * 1.2, 4, W.vel.z + Math.sign(p.pos.z - W.pos.z) * 3); break; }
      }
    }
    for (let i = 0; i < PEDS.length; i++) for (let j = i + 1; j < PEDS.length; j++) {   // people step round each other
      const a = PEDS[i], b = PEDS[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.5 || d < 1e-4 || a.state === 'down' || b.state === 'down' || a.off || b.off) continue;
      const push = (0.5 - d) / 2;
      a.pos.x -= dx / d * push; a.pos.z -= dz / d * push; b.pos.x += dx / d * push; b.pos.z += dz / d * push;
    }
  }
  // Pose one pedestrian into p.pts (world positions): a walk or run cycle, pointing, or flat on the ground.
  const pv = new T.Vector3(), pq = new T.Quaternion(), pq2 = new T.Quaternion(), pUp = new T.Vector3(0, 1, 0);
  function posePed(p) {
    const H = p.scale, run = p.run, gait = clamp(Math.hypot(p.vel.x, p.vel.z) / 1.2, 0, 1), ph = p.phase;
    const lean = 0.04 + 0.2 * run, bob = 0.03 * Math.abs(Math.sin(ph)) * gait;
    const A = (0.35 + 0.35 * run) * gait, P_ = p.pts;
    const set = (n, x, y, z) => P_[PJ[n]].set(x, y, z);
    const dirTo = (from, ang, len, out) => out.set(from.x, from.y - Math.cos(ang) * len, from.z + Math.sin(ang) * len);
    set('pelvis', 0, 0.93 * H + bob, 0);
    const pel = P_[PJ.pelvis];
    const up = (k) => [Math.sin(lean) * k, Math.cos(lean) * k];
    let [a, b] = up(0.2 * H); set('spine', 0, pel.y + b, a);
    [a, b] = up(0.42 * H); set('chest', 0, pel.y + b, a);
    [a, b] = up(0.6 * H); set('neck', 0, pel.y + b, a);
    [a, b] = up(0.73 * H); set('head', 0, pel.y + b, a);
    const chest = P_[PJ.chest];
    for (const [S, s] of [['L', 1], ['R', -1]]) {
      const lp = ph + (s > 0 ? 0 : Math.PI), thigh = A * Math.sin(lp), bend = (0.25 + 0.9 * run) * gait * Math.max(0, -Math.cos(lp)) + 0.05;
      set('hip' + S, s * 0.09 * H, pel.y - 0.05 * H, 0);
      dirTo(P_[PJ['hip' + S]], thigh, 0.43 * H, P_[PJ['knee' + S]]);
      dirTo(P_[PJ['knee' + S]], thigh - bend, 0.42 * H, P_[PJ['ankle' + S]]);
      P_[PJ['toe' + S]].copy(P_[PJ['ankle' + S]]).add(pv.set(0, -0.04 * H, 0.15 * H));
      set('shoulder' + S, s * 0.17 * H, chest.y + 0.04 * H, chest.z);
      let sw = -0.7 * A * Math.sin(lp), elb = 0.25 + 1.1 * run;
      if (p.state === 'snared' || p.state === 'carried') { sw = -2.5 + 0.45 * Math.sin(gb.time.t * 14 + s * 2); elb = 0.4; }   // struggling, arms up
      if (S === 'R' && p.point > 0.01) { sw = lerp(sw, 1.45, p.point); elb = lerp(elb, 0.05, p.point); }   // pointing at her
      dirTo(P_[PJ['shoulder' + S]], sw, 0.28 * H, P_[PJ['elbow' + S]]);
      dirTo(P_[PJ['elbow' + S]], sw + elb, 0.26 * H, P_[PJ['wrist' + S]]);
      dirTo(P_[PJ['wrist' + S]], sw + elb, 0.08 * H, P_[PJ['hand' + S]]);
    }
    // Into the world: fall over (round the feet), turn to face the way they go, move to where they stand.
    pq.setFromAxisAngle(pUp, p.yaw);
    if (p.tilt > 0.001) pq2.setFromAxisAngle(p.tiltAxis, p.tilt);
    for (const q of P_) {
      q.applyQuaternion(pq);
      if (p.tilt > 0.001) { q.applyQuaternion(pq2); q.y = Math.max(q.y, 0.05 * p.tilt); }
      q.add(p.pos);
    }
  }
  const pM = new T.Matrix4(), pS = new T.Vector3(), pD = new T.Vector3(), pMid = new T.Vector3(), pIdQ = new T.Quaternion();
  function drawPeds() {
    const nj = PED_J.length, nb = PED_BONES.length;
    PEDS.forEach((p, i) => {
      if (p.off) {   // not out walking: draw nothing
        for (let j = 0; j < nj; j++) pedJoints.setMatrixAt(i * nj + j, pM.makeScale(0, 0, 0));
        for (let k = 0; k < nb; k++) pedBones.setMatrixAt(i * nb + k, pM.makeScale(0, 0, 0));
        if (DRESSED) pedHair.setMatrixAt(i, pM.makeScale(0, 0, 0));
        return;
      }
      posePed(p);
      const RR = DRESSED ? PED_RD : PED_R;
      p.pts.forEach((q, j) => pedJoints.setMatrixAt(i * nj + j, pM.compose(q, pIdQ, pS.setScalar(RR[j] * p.scale))));
      PED_BONES.forEach(([c, par], k) => {
        const a = p.pts[PJ[c]], b = p.pts[PJ[par]];
        pD.subVectors(a, b);
        const len = pD.length(), r = Math.min(RR[PJ[c]], RR[PJ[par]]) * (DRESSED ? 0.96 : 0.62) * p.scale;
        pq.setFromUnitVectors(pUp, len > 1e-6 ? pD.multiplyScalar(1 / len) : pUp);
        pedBones.setMatrixAt(i * nb + k, pM.compose(pMid.addVectors(a, b).multiplyScalar(0.5), pq, pS.set(r, Math.max(len, 1e-4), r)));
      });
    });
    if (DRESSED) {
      PEDS.forEach((p, i) => {
        if (p.off) return;
        const hd = p.pts[PJ.head], nk = p.pts[PJ.neck], r = DR.head * p.scale;
        pD.subVectors(hd, nk); const len = pD.length();
        pq.setFromUnitVectors(pUp, len > 1e-6 ? pD.multiplyScalar(1 / len) : pUp);
        pedHair.setMatrixAt(i, pM.compose(pMid.copy(hd).addScaledVector(pD, r * 0.12), pq, pS.set(r * 1.08, r * (0.8 + 0.35 * p.dress.hairUp), r * 1.08)));
      });
      pedHair.count = PEDS.length; pedHair.instanceMatrix.needsUpdate = true;
    }
    pedJoints.count = PEDS.length * nj; pedBones.count = PEDS.length * nb;
    pedJoints.instanceMatrix.needsUpdate = true; pedBones.instanceMatrix.needsUpdate = true;
  }

  // People are targets for items, lock-on and powers: they can be hit, knocked and snared.
  if (gb.items) gb.items.target(() => {
    const out = [];
    for (const p of PEDS) if (!p.off && p.state !== 'down') out.push({ kind: 'ped', o: p, pos: p.pos, r: 0.25, h: 1.7 * p.scale,
      hit: (dir, force) => knockPed(p, dir.x * force * 0.6, 2.5, dir.z * force * 0.6),
      carry: (on) => { if (on) { p.state = 'carried'; p.cross = null; p.vel.set(0, 0, 0); } else knockPed(p, 0, 0.5, 0); },
      snare: (secs, by) => { p.state = 'snared'; p.snare = secs; p.snaredBy = by; p.t = 0; p.cross = null; p.vel.set(0, 0, 0); } });
    return out;
  });
  gb.phase('react', (dt) => { if (PEDS.length) updatePeds(dt); });
  gb.phase('render', () => { if (PEDS.length) drawPeds(); });
  function addLoop(route) { return LOOPS.push(route.map((c) => c.slice())) - 1; }
  function pedestrians(route, count, opts) {   // people walking a route of corners, on a loop
    const loop = addLoop(route), made = [];
    for (let i = 0; i < (count || 1); i++) { const p = makePed(loop, Object.assign({ kit: true }, opts || {})); if (p) made.push(p); }
    return made;
  }
  function addPedestrian(x, z, opts) {   // one of the game's own, on the route nearest to [x, z]
    if (!LOOPS.length) addLoop([[x, z], [x + 0.1, z]]);
    let loop = 0, bd = Infinity;
    LOOPS.forEach((l, i) => l.forEach((c) => { const d = Math.hypot(c[0] - x, c[1] - z); if (d < bd) { bd = d; loop = i; } }));
    const p = makePed(loop, Object.assign({ kit: true }, opts || {}));
    if (p) { p.pos.set(x, L.groundAt(x, z, 0, 0, 1.2).y, z); p.wp = nearestCorner(p); }
    return p;
  }
  gb.thing('walkers', { label: 'Walkers', place: (s) => pedestrians(s.route || [[0, 0], [6, 0], [6, 6], [0, 6]], s.count || 4, s.opts),
    remove: (list) => { for (const p of list) { const i = PEDS.indexOf(p); if (i >= 0) PEDS.splice(i, 1); } } });
  return { PEDS, LOOPS, CROSSINGS, makePed, knockPed, addLoop, nearestCorner,
    crossing: (a, b, road) => CROSSINGS.push({ a, b, road }), setSignal: (fn) => { signal = fn; },
    kit: {
      pedestrians: (route, count, opts) => (route ? pedestrians(route, count, opts) : PEDS.filter((p) => !p.off)),
      addPedestrian: (x, z, opts) => addPedestrian(x, z, opts),
      knockPedestrian: (p, vx, vy, vz) => knockPed(p, vx || 0, vy === undefined ? 3 : vy, vz || 0)
    } };
});
