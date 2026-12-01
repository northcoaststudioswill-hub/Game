
  /* ================================================================ BEINGS
     The recurring inhabitants. Each has an identity kept in the psyche (how often seen, met, touched, followed),
     a silhouette, a way of moving and a behaviour. They turn up in unrelated places: once one has appeared in a
     dream it is more likely to appear again later in the same dream, and across dreams it comes back.

       dog        trots ahead and waits for you; follow it long enough and it takes you home
       usher      very tall, a long coat and a hat; stands far off, facing you; closer each time you look away
       raincoat   a child in a yellow raincoat who does what you do, mirrored; runs if you come close
       staticman  a man with a television for a head, walking his route; his screen shows somewhere
       redwoman   a woman in red who points at things, then walks toward them
       sleeper    someone asleep on the ground; lie down beside them and the dream goes deeper
       giant      a figure on the horizon, as tall as a building, that slowly turns its head
       fish       lantern fish drifting through the air in a school
       shades     people far off who are gone when you get there */
  DS.module('beings', (ds) => {
    const NAMES = { dog: 'the dog', usher: 'the tall one in the long coat', raincoat: 'the child in the yellow raincoat', staticman: 'the man with a television for a head',
      redwoman: 'the woman in red', sleeper: 'someone sleeping', giant: 'the giant on the horizon', fish: 'the lantern fish', shades: 'people who were not there' };
    const LIST = [];
    const M = (c, o) => ds.look.mat(null, c, o);
    const groundY = (x, z, y) => gb.level.groundAt(x, z, y === undefined ? 50 : y + 0.4, 0.15, 0.45).y;

    // ---- silhouettes: low-poly figures with pivoting limbs
    function part(g, geo, mat, x, y, z) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.userData.noBatch = true; g.add(m); return m; }
    function limb(parent, len, thick, mat, x, y, z) { const piv = new T.Group(); piv.position.set(x, y, z); parent.add(piv); part(piv, new T.BoxGeometry(thick, len, thick), mat, 0, -len / 2, 0); return piv; }
    function humanoid(o) {
      const g = new T.Group(), H = o.h || 1.7, k = H / 1.7;
      const body = M(o.body), legs = M(o.legs || o.body), skin = M(o.skin || 0xe0b8a0);
      const hip = 0.85 * k * (o.legLen || 1);
      const torsoH = (o.torso || 0.62) * k;
      const torso = part(g, new T.BoxGeometry(0.4 * k * (o.wide || 1), torsoH, 0.24 * k), body, 0, hip + torsoH / 2, 0);
      const P = { g, torso, legL: limb(g, hip, 0.13 * k, legs, -0.1 * k, hip, 0), legR: limb(g, hip, 0.13 * k, legs, 0.1 * k, hip, 0),
        armL: limb(g, 0.62 * k * (o.armLen || 1), 0.1 * k, o.sleeve ? M(o.sleeve) : body, -0.25 * k * (o.wide || 1), hip + torsoH - 0.04, 0),
        armR: limb(g, 0.62 * k * (o.armLen || 1), 0.1 * k, o.sleeve ? M(o.sleeve) : body, 0.25 * k * (o.wide || 1), hip + torsoH - 0.04, 0), H };
      const neck = hip + torsoH;
      const head = new T.Group(); head.position.set(0, neck + 0.02, 0); g.add(head); P.head = head;
      if (o.headKind === 'tv') {
        part(head, new T.BoxGeometry(0.42, 0.34, 0.36), M(0x4a4038), 0, 0.17, 0);
        P.screen = part(head, new T.PlaneGeometry(0.32, 0.24), ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 8), 0xffffff, { glow: true }), 0, 0.18, 0.181);
        part(head, new T.BoxGeometry(0.02, 0.2, 0.02), M(0x8a8a8a), 0.08, 0.42, 0).rotation.z = -0.4;
      } else {
        part(head, new T.BoxGeometry(0.2 * k, 0.24 * k, 0.21 * k), o.faceless ? M(o.faceCol || 0x1a1a1e) : skin, 0, 0.12 * k, 0);
        if (o.hat) { part(head, new T.CylinderGeometry(0.34 * k, 0.34 * k, 0.03, 10), M(o.hat), 0, 0.27 * k, 0); part(head, new T.CylinderGeometry(0.14 * k, 0.16 * k, 0.22 * k, 8), M(o.hat), 0, 0.37 * k, 0); }
        if (o.hood) { part(head, new T.BoxGeometry(0.27 * k, 0.3 * k, 0.27 * k), M(o.hood), 0, 0.14 * k, -0.02); part(head, new T.BoxGeometry(0.17 * k, 0.16 * k, 0.02), M(0x1a1a1a), 0, 0.12 * k, 0.13 * k); }
        if (o.hair) { part(head, new T.BoxGeometry(0.24 * k, 0.5 * k, 0.24 * k), M(o.hair), 0, -0.02 * k, -0.015); part(head, new T.BoxGeometry(0.22 * k, 0.34 * k, 0.02), M(o.hair), 0, 0.06 * k, 0.115 * k); }
        if (o.cap) part(head, new T.BoxGeometry(0.24, 0.07, 0.3), M(o.cap), 0, 0.26, 0.04);
      }
      if (o.coat) part(g, new T.BoxGeometry(0.46 * k, hip * 0.8, 0.28 * k), body, 0, hip * 0.62, 0);
      if (o.skirt) part(g, new T.CylinderGeometry(0.2 * k, 0.36 * k, hip * 0.75, 8), body, 0, hip * 0.66, 0);
      g.userData.parts = P;
      return g;
    }
    function dogFigure() {
      const g = new T.Group(), fur = M(0xd8a868), dark = M(0x6a4a2a), white = M(0xf0e8d8);
      part(g, new T.BoxGeometry(0.28, 0.24, 0.6), fur, 0, 0.42, 0);
      const head = new T.Group(); head.position.set(0, 0.56, 0.32); g.add(head);
      part(head, new T.BoxGeometry(0.24, 0.22, 0.24), fur, 0, 0.05, 0.05); part(head, new T.BoxGeometry(0.14, 0.1, 0.14), white, 0, 0, 0.2); part(head, new T.BoxGeometry(0.05, 0.04, 0.03), dark, 0, 0.04, 0.27);
      for (const s of [-1, 1]) { const e = part(head, new T.ConeGeometry(0.05, 0.12, 4), fur, s * 0.08, 0.2, 0.02); e.rotation.z = -s * 0.2; }
      const tail = new T.Group(); tail.position.set(0, 0.52, -0.3); g.add(tail); part(tail, new T.BoxGeometry(0.06, 0.06, 0.22), fur, 0, 0.06, -0.08).rotation.x = -0.9;
      const legs = [];
      for (const [x, z] of [[-0.1, 0.22], [0.1, 0.22], [-0.1, -0.22], [0.1, -0.22]]) legs.push(limb(g, 0.32, 0.07, fur, x, 0.32, z));
      g.userData.parts = { head, tail, legs, H: 0.7 };
      return g;
    }
    function figure(kind) {
      switch (kind) {
        case 'dog': return dogFigure();
        case 'usher': return humanoid({ h: 2.6, body: 0x1e1c22, legs: 0x141216, faceless: true, faceCol: 0x0e0e10, hat: 0x141216, coat: true, legLen: 1.15, armLen: 1.25, wide: 0.85 });
        case 'raincoat': return humanoid({ h: 1.15, body: 0xf0c828, legs: 0x3a3a48, hood: 0xf0c828, skin: 0xe8c8b0, wide: 1.2, coat: true });
        case 'staticman': return humanoid({ h: 1.78, body: 0x5a5e66, legs: 0x4a4e56, headKind: 'tv', sleeve: 0x5a5e66 });
        case 'redwoman': return humanoid({ h: 1.72, body: 0xb8202e, legs: 0xe0c0b0, skin: 0xe8d0c0, hair: 0x0a0a0c, skirt: true, sleeve: 0xb8202e });
        case 'sleeper': return humanoid({ h: 1.65, body: 0x8aa0c8, legs: 0x6a7a98, skin: 0xe0c0a8, hair: 0x3a2a20 });
        case 'shade': return flatten(humanoid({ h: 1.7, body: 0x2a2630, legs: 0x221e28, faceless: true, faceCol: 0x2a2630 }));
        case 'giant': return humanoid({ h: 46, body: 0x2a2838, legs: 0x22202e, faceless: true, faceCol: 0xf0e8c0 });
        default: return humanoid({ h: 1.7, body: 0x888888 });
      }
    }
    // A figure that never moves its limbs, merged into one mesh per material (fewer draw calls).
    function flatten(g) {
      g.updateMatrixWorld(true);
      const by = new Map();
      g.traverse((o) => { if (o.isMesh) { const l = by.get(o.material) || []; l.push({ geo: o.geometry.clone(), matrix: o.matrixWorld.clone() }); by.set(o.material, l); } });
      const out = new T.Group();
      for (const [mat, list] of by) { const geo = ds.build.mergeList(list, false); if (geo) { const mesh = new T.Mesh(geo, mat); mesh.userData.noBatch = true; out.add(mesh); } }
      return out;
    }
    function walkPose(P, phase, amt) {
      if (!P) return;
      const s = Math.sin(phase) * amt;
      if (P.legL) { P.legL.rotation.x = s; P.legR.rotation.x = -s; P.armL.rotation.x = -s * 0.8; P.armR.rotation.x = s * 0.8; }
      if (P.legs) { P.legs[0].rotation.x = s; P.legs[3].rotation.x = s; P.legs[1].rotation.x = -s; P.legs[2].rotation.x = -s; }
    }

    // ---- moving on the ground: step toward a point, stop at walls
    function stepToward(b, tx, tz, speed, dt) {
      const o = b.obj, dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
      if (d < 0.05) return 0;
      const st = Math.min(d, speed * dt), nx = o.position.x + dx / d * st, nz = o.position.z + dz / d * st;
      const gy = groundY(nx, nz, o.position.y);
      if (gy > o.position.y + 0.45) { b.blocked = (b.blocked || 0) + dt; return 0; }
      b.blocked = 0;
      o.position.x = nx; o.position.z = nz; o.position.y = damp(o.position.y, gy, 12, dt);
      const yaw = Math.atan2(dx, dz);
      o.rotation.y += angDiff(o.rotation.y, yaw) * Math.min(1, dt * 6);
      b.phase = (b.phase || 0) + st * (b.stride || 3.2);
      return st;
    }
    const P0 = () => ds.player.pos;
    const distP = (o) => Math.hypot(o.position.x - P0().x, o.position.z - P0().z);
    const faceP = (b, dt, k) => { const o = b.obj, yaw = Math.atan2(P0().x - o.position.x, P0().z - o.position.z); o.rotation.y += angDiff(o.rotation.y, yaw) * Math.min(1, dt * (k || 3)); };

    // ---- behaviours
    const BEHAVE = {
      dog(b, dt, t) {
        const d = distP(b.obj), w = b.world;
        const nav = b.data.path;
        if (!b.data.goal) b.data.goal = pickAhead(b);
        const goal = b.data.goal;
        if (d > 11 && !b.data.leading) { faceP(b, dt); b.data.wait = (b.data.wait || 0) + dt; walkPose(b.parts, 0, 0); if (b.data.wait > 3 && d < 30) { b.data.leading = true; } }
        else {
          const moved = stepToward(b, goal[0], goal[1], d > 7 ? 1.2 : 2.6, dt);
          walkPose(b.parts, b.phase * 1.6, moved ? 0.6 : 0);
          if (moved && d < 9) { b.data.followed = (b.data.followed || 0) + dt; }
          if (Math.hypot(b.obj.position.x - goal[0], b.obj.position.z - goal[1]) < 0.6 || b.blocked > 0.5) { b.data.goal = pickAhead(b); }
          if (d > 13) b.data.leading = false;
        }
        b.parts.tail.rotation.y = Math.sin(t * 9) * 0.5;
        if (b.data.followed > 22 && !b.data.home && d < 8) {
          b.data.home = true; ds.psyche.observe('follow'); ds.psyche.being('dog').followed++;
          ds.audio.play('bark', { at: b.obj.position });
          ds.director.link({ kind: 'dog', motifs: ['dog', 'home', 'childhood'], key: 'dog:follow', delay: 1.4, label: 'followed the dog' });
        }
        if (t - (b.data.barkT || 0) > 14 && Math.random() < dt * 0.1) { b.data.barkT = t; ds.audio.play('bark', { at: b.obj.position, k: 0.6 }); }
      },
      usher(b, dt, t) {
        const o = b.obj, d = distP(o);
        faceP(b, dt, 1.5);
        const seenNow = ds.player.sees(o.position.clone().setY(o.position.y + 1.6), 1.2);
        if (seenNow) { b.data.seenT = (b.data.seenT || 0) + dt; b.data.awayT = 0; } else b.data.awayT = (b.data.awayT || 0) + dt;
        // closer each time you look away (the stalker), or gone when approached
        if (d < 7 && seenNow) { vanish(b); return; }
        if (!seenNow && b.data.awayT > 4 && b.data.seenT > 1) {
          b.data.seenT = 0; b.data.moves = (b.data.moves || 0) + 1;
          const P = P0(), ang = Math.atan2(o.position.x - P.x, o.position.z - P.z) + (Math.random() - 0.5) * 0.8;
          const nd = Math.max(9, d * (ds.director.m.anoms.has('stalker') ? 0.62 : 0.95));
          const nx = P.x + Math.sin(ang) * nd, nz = P.z + Math.cos(ang) * nd;
          if (groundY(nx, nz, 0) < 0.6) { o.position.set(nx, groundY(nx, nz, 0), nz); if (b.data.moves === 3) ds.anomaly.seen('stalker'); }
        }
      },
      raincoat(b, dt, t) {
        const o = b.obj, P = P0(), hero = ds.player.hero.state;
        if (!b.data.origin) { b.data.origin = o.position.clone(); b.data.pOrigin = P.clone(); }
        const d = distP(o);
        if (d < 2.3 || b.data.flee > 0) {   // too close: runs away and laughs
          if (!b.data.flee) { b.data.flee = 3; ds.audio.speak({ at: o.position, dur: 0.8, child: true, pitch: 330, k: 0.5 }); }
          b.data.flee -= dt;
          const ax = o.position.x - P.x, az = o.position.z - P.z, L = Math.hypot(ax, az) || 1;
          const mv = stepToward(b, o.position.x + ax / L * 3, o.position.z + az / L * 3, 4.2, dt);
          walkPose(b.parts, b.phase * 1.4, mv ? 0.9 : 0);
          if (b.data.flee <= 0) { b.data.flee = 0; b.data.origin = o.position.clone(); b.data.pOrigin = P.clone(); }
          return;
        }
        // imitation: moves as she moves, mirrored left-right across her line of sight
        const vx = hero.vel.x, vz = hero.vel.z, sp = Math.hypot(vx, vz);
        const fx = o.position.x - P.x, fz = o.position.z - P.z, L = Math.hypot(fx, fz) || 1, nx = fx / L, nz = fz / L;
        const dot = vx * nx + vz * nz, mx = vx - 2 * dot * nx, mz = vz - 2 * dot * nz;   // her velocity, reflected in the plane between them
        if (sp > 0.2) { stepToward(b, o.position.x + mx, o.position.z + mz, sp, dt); walkPose(b.parts, b.phase * 1.4, 0.6); }
        else { walkPose(b.parts, 0, 0); faceP(b, dt, 2); }
        if (sp < 0.2) b.parts.head.rotation.y = Math.sin(t * 0.7) * 0.3;
        if (!b.data.noted && sp > 1 && d < 16 && ds.player.sees(o.position, 1)) { b.data.mimT = (b.data.mimT || 0) + dt; if (b.data.mimT > 3) { b.data.noted = true; ds.director.note('mimic'); } }
      },
      staticman(b, dt, t) {
        const path = b.data.path;
        if (!path) { walkPose(b.parts, 0, 0); return; }
        const tgt = path.points[b.data.i];
        const moved = stepToward(b, tgt[0], tgt[1], 1.15, dt);
        walkPose(b.parts, b.phase, 0.45);
        if (!moved || Math.hypot(b.obj.position.x - tgt[0], b.obj.position.z - tgt[1]) < 0.4) { b.data.i += b.data.dir; if (b.data.i >= path.points.length || b.data.i < 0) { b.data.dir *= -1; b.data.i += 2 * b.data.dir; b.data.i = clamp(b.data.i, 0, path.points.length - 1); } }
        // the channel changes now and then: static, or a place
        if (t > (b.data.chT || 0)) {
          b.data.chT = t + 4 + Math.random() * 6;
          const ph = Math.random() < 0.5 ? ds.director.photoFor(ds.director.m.place) : null;
          b.data.channel = ph;
          b.parts.screen.material = ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : b.data.staticMat;
        }
      },
      redwoman(b, dt, t) {
        const o = b.obj;
        // find the most interesting touchable nearby (a door, a phone, a fridge ...) and point at it
        if (!b.data.target || !b.data.target.live) {
          const w = b.world; let best = null, bd = 1e9;
          for (const rec of w.touches) { if (rec.being) continue; const p = rec.mesh.getWorldPosition(new T.Vector3()); const dd = p.distanceTo(o.position); if (dd < bd && dd > 2 && dd < 40) { bd = dd; best = rec; } }
          b.data.target = best;
        }
        const tg = b.data.target;
        const d = distP(o);
        if (tg) {
          const p = tg.mesh.getWorldPosition(new T.Vector3());
          const yaw = Math.atan2(p.x - o.position.x, p.z - o.position.z);
          if (d < 10) {   // she points, and turns her head to you
            o.rotation.y += angDiff(o.rotation.y, yaw) * Math.min(1, dt * 2);
            b.parts.armR.rotation.x = damp(b.parts.armR.rotation.x, -1.5, 3, dt);
            b.parts.head.rotation.y = damp(b.parts.head.rotation.y, clamp(angDiff(o.rotation.y, Math.atan2(P0().x - o.position.x, P0().z - o.position.z)), -1.2, 1.2), 2, dt);
            walkPose({ legL: b.parts.legL, legR: b.parts.legR, armL: b.parts.armL, armR: { rotation: {} } }, 0, 0);
            if (!b.data.pointed) { b.data.pointed = true; ds.director.note('pointed'); }
            b.data.walkT = 0;
          } else if (b.data.pointed && p.distanceTo(o.position) > 2.5) {
            b.data.walkT = (b.data.walkT || 0) + dt;
            b.parts.armR.rotation.x = damp(b.parts.armR.rotation.x, 0, 3, dt);
            const mv = stepToward(b, p.x, p.z, 0.9, dt); walkPose(b.parts, b.phase * 0.8, mv ? 0.35 : 0);
          } else faceP(b, dt, 1);
        }
      },
      sleeper(b, dt, t) {
        const d = distP(b.obj);
        b.parts.torso.scale.y = 1 + Math.sin(t * 1.3) * 0.03;
        const near = clamp(1 - d / 6, 0, 1);
        b.data.near = near;
        ds.audio.setMuffle(Math.max(ds.audio.A.muffle, near * 0.55));
        ds.look.LOOK.brightTarget = Math.min(ds.look.LOOK.brightTarget, 1 - near * 0.35);
      },
      giant(b, dt, t) {
        const o = b.obj, P = P0();
        const yaw = Math.atan2(P.x - o.position.x, P.z - o.position.z);
        b.parts.head.rotation.y += angDiff(o.rotation.y + b.parts.head.rotation.y, yaw) * Math.min(1, dt * 0.08);
        o.position.x += Math.sin(t * 0.03) * dt * 0.4;
        if (!b.data.noted && ds.player.sees(o.position.clone().setY(30), 10)) { b.data.noted = true; ds.director.note('giant'); }
      },
      fish(b, dt, t) {
        for (const f of b.data.school) {
          f.userData.a += dt * f.userData.sp;
          const a = f.userData.a, c = b.data.center;
          f.position.set(c.x + Math.cos(a) * f.userData.r, c.y + Math.sin(a * 1.7) * 0.8 + f.userData.h, c.z + Math.sin(a) * f.userData.r);
          f.rotation.y = -a; f.children[1].rotation.y = Math.sin(t * 8 + f.userData.a) * 0.5;
        }
        // the school drifts toward her, slowly
        const P = P0(); b.data.center.x = damp(b.data.center.x, P.x + 6, 0.05, dt); b.data.center.z = damp(b.data.center.z, P.z + 6, 0.05, dt);
      },
      shades(b, dt, t) {
        for (const s of b.data.group) {
          if (!s.visible) continue;
          const d = Math.hypot(s.position.x - P0().x, s.position.z - P0().z);
          s.rotation.y = Math.atan2(P0().x - s.position.x, P0().z - s.position.z) * (b.data.facesTurn ? 1 : 0) + s.userData.yaw * (b.data.facesTurn ? 0 : 1);
          if (d < 9) { s.visible = false; ds.audio.play('swell', { at: s.position, k: 0.2 }); if (!b.data.noted) { b.data.noted = true; ds.director.note('shades'); } }
        }
        // when she stands still, they all turn to look at her
        if (ds.player.PL.still > 3 && !b.data.facesTurn && ds.director.m.anoms.has('facesTurn')) { b.data.facesTurn = true; ds.anomaly.seen('facesTurn'); }
        if (ds.player.PL.speed > 0.5) b.data.facesTurn = false;
      }
    };
    function pickAhead(b) {
      const w = b.world, P = P0();
      if (w.anchors.door && b.kind === 'dog' && (b.data.followed || 0) > 10) return [w.anchors.door.x, w.anchors.door.z];
      const paths = w.nav.length ? w.nav : [{ points: [[b.obj.position.x + 8, b.obj.position.z], [b.obj.position.x - 8, b.obj.position.z]] }];
      const path = paths[Math.floor(Math.random() * paths.length)];
      const pts = path.points;
      // a point on the path a little further from her than the dog is
      const a = pts[0], c = pts[pts.length - 1];
      for (let i = 0; i < 8; i++) {
        const k = Math.random(), x = lerp(a[0], c[0], k), z = lerp(a[1], c[1], k);
        if (Math.hypot(x - P.x, z - P.z) > distP(b.obj) && Math.hypot(x - b.obj.position.x, z - b.obj.position.z) < 14) return [x, z];
      }
      return [lerp(a[0], c[0], Math.random()), lerp(a[1], c[1], Math.random())];
    }
    function vanish(b) {
      b.obj.visible = false; b.gone = true;
      ds.audio.play('swell', { at: b.obj.position, k: 0.3 });
      if (b.touch) b.world.untouch(b.touch);
      ds.director.note('vanished', b.kind);
    }

    // ---- who appears
    const CHANCE = {
      dog: (b, P, mem) => 0.22 + b.homeward * 0.35 + (P.motifs.dog || 0) * 0.3 + mem.followed * 0.03,
      usher: (b, P, mem) => 0.18 + b.watchers * 0.35 + Math.min(0.25, mem.seen * 0.04),
      raincoat: (b, P, mem) => 0.2 + (P.motifs.childhood || 0) * 0.25 + b.loops * 0.2,
      staticman: (b, P, mem) => 0.25 + (P.motifs.crowd || 0) * 0.2 + (P.motifs.travel || 0) * 0.2,
      redwoman: (b, P, mem) => 0.2 + b.approach * 0.25 + b.novelty * 0.15,
      sleeper: (b, P, mem) => 0.12 + (P.motifs.sleep || 0) * 0.3 + ds.psyche.v.isolation * 0.2,
      giant: (b, P, mem) => P.open ? 0.08 + ds.psyche.v.absurdity * 0.3 : 0,
      fish: (b, P, mem) => (P.motifs.sky || 0) * 0.25 + (P.motifs.water || 0) * 0.2,
      shades: (b, P, mem) => 0.25 + (1 - b.emptiness) * 0.3
    };
    function populate(w, m, r) {
      const b = ds.psyche.bias(), P = ds.env.get(m.place);
      const cast = [];
      for (const [kind, f] of Object.entries(CHANCE)) {
        if ((P.noBeings || []).includes(kind)) continue;
        const mem = ds.psyche.being(kind);
        let c = f(b, P, mem);
        if (ds.director.D.record && ds.director.D.record.beings[kind]) c += 0.3;   // already in this dream: it follows into unrelated places
        if (P.beings && P.beings[kind] !== undefined) c = P.beings[kind];
        c *= 1 - b.emptiness * 0.45;
        if (r.chance(clamp(c, 0, 0.92))) cast.push(kind);
      }
      const max = Math.round(5 - b.emptiness * 3);
      for (const kind of r.shuffle(cast).slice(0, max)) { try { spawn(kind, w, m, r.fork(kind)); } catch (err) { console.error('being ' + kind, err); } }
    }
    function anchorFor(w, r, tags, near) {
      const all = w.anchorList.filter((a) => tags.some((t) => a.tags.includes(t)));
      const list = all.length ? all : w.anchorList;
      return list.length ? r.pick(list) : { x: 0, y: 0, z: 0, yaw: 0 };
    }
    function spawn(kind, w, m, r) {
      const P = P0();
      let obj, b;
      if (kind === 'fish') {
        const g = new T.Group(); const school = [];
        const body = M(0x4a6a9a), glow = M(0xfff0a0, { glow: true });
        for (let i = 0; i < 9; i++) { const f = new T.Group(); const bd = new T.Mesh(new T.ConeGeometry(0.18, 0.7, 6), body); bd.rotation.x = Math.PI / 2; f.add(bd); const tl = new T.Mesh(new T.BoxGeometry(0.02, 0.25, 0.2), body); tl.position.z = -0.42; f.add(tl); const l = new T.Mesh(new T.SphereGeometry(0.07, 6, 4), glow); l.position.set(0, -0.1, 0.25); f.add(l);
          f.userData = { a: r.range(0, TAU), sp: r.range(0.15, 0.3) * r.sign(), r: r.range(2, 6), h: r.range(0, 2) }; g.add(f); school.push(f); }
        obj = g; w.add(g);
        b = { kind, obj, world: w, data: { school, center: new T.Vector3(P.x + 8, 3.5, P.z + 8) } };
      } else if (kind === 'shades') {
        const group = [];
        const n = r.int(3, 7);
        for (let i = 0; i < n; i++) { const a = anchorFor(w, r, ['far', 'watch', 'spawn', 'being']); const s = figure('shade'); const ang = r.range(0, TAU), dd = r.range(12, 30); s.position.set(a.x + Math.cos(ang) * dd, 0, a.z + Math.sin(ang) * dd); s.position.y = groundY(s.position.x, s.position.z); s.userData.yaw = r.range(0, TAU); w.add(s); group.push(s); }
        obj = group[0]; b = { kind, obj, world: w, data: { group } };
      } else {
        obj = figure(kind);
        const a = kind === 'usher' ? anchorFor(w, r, ['far', 'watch']) : kind === 'dog' ? anchorFor(w, r, ['sidewalk', 'porch', 'yard', 'spawn', 'being']) : kind === 'sleeper' ? anchorFor(w, r, ['sleep', 'yard', 'being']) : kind === 'redwoman' ? anchorFor(w, r, ['point', 'corner', 'being']) : kind === 'raincoat' ? anchorFor(w, r, ['play', 'being']) : anchorFor(w, r, ['being', 'spawn']);
        let x = a.x + r.range(-1.5, 1.5), z = a.z + r.range(-1.5, 1.5);
        if (kind === 'giant') { const ang = r.range(0, TAU); x = P.x + Math.cos(ang) * 150; z = P.z + Math.sin(ang) * 150; obj.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.fog = false; o.material.color.multiplyScalar(0.6); } }); }
        if (kind === 'usher') { const dd = Math.hypot(x - P.x, z - P.z); if (dd < 16) { const ang = Math.atan2(x - P.x, z - P.z); x = P.x + Math.sin(ang) * 18; z = P.z + Math.cos(ang) * 18; } }
        if (kind === 'raincoat') { const f = ds.player.forward(); x = P.x + f.x * 9 + r.range(-3, 3); z = P.z + f.z * 9 + r.range(-3, 3); if (groundY(x, z, 0) > 0.6) { x = a.x; z = a.z; } }
        obj.position.set(x, kind === 'giant' ? 0 : groundY(x, z, a.y || 0), z);
        obj.rotation.y = Math.atan2(P.x - x, P.z - z);
        if (kind === 'sleeper') { obj.rotation.set(0, r.range(0, TAU), 0); obj.rotateZ(Math.PI / 2); obj.position.y += 0.13; }
        w.add(obj);
        b = { kind, obj, world: w, parts: obj.userData.parts, data: {} };
        if (kind === 'staticman') { b.data.path = w.nav.length ? r.pick(w.nav) : null; b.data.i = 0; b.data.dir = 1; b.data.staticMat = b.parts.screen.material; if (b.data.path) { const p0 = b.data.path.points[0]; obj.position.set(p0[0], groundY(p0[0], p0[1]), p0[1]); } role(b, m.place); }
        if (kind !== 'giant') w.shadow(0, 0, kind === 'dog' ? 0.35 : kind === 'usher' ? 0.5 : 0.4, 0, obj).position.y = 0.02;
      }
      b.id = kind; b.name = NAMES[kind];
      b.touch = kind === 'giant' || kind === 'fish' || kind === 'shades' ? null : w.touch(obj, Object.assign({ key: 'being:' + kind, being: true, verb: VERB[kind], reach: kind === 'usher' ? 4 : 2.6, motifs: MOTIF[kind] }, { use: () => touchBeing(b) }));
      LIST.push(b);
      ds.psyche.sawBeing(kind);
      const rec = ds.director.note('being', { id: kind, name: NAMES[kind] });
      if (rec) b.rec = rec;
      return b;
    }
    const VERB = { dog: 'pet', usher: 'reach out', raincoat: 'tap on the shoulder', staticman: 'look at the screen', redwoman: 'ask', sleeper: 'lie down beside' };
    const MOTIF = { dog: ['dog', 'home', 'childhood'], usher: ['night', 'empty', 'eye'], raincoat: ['childhood', 'water', 'mirror'], staticman: ['machine', 'travel', 'photo'], redwoman: ['red', 'door'], sleeper: ['sleep'] };
    function role(b, place) {   // the same man, in a different role
      const head = b.parts.head;
      if (place === 'mall') { const cap = new T.Mesh(new T.BoxGeometry(0.46, 0.08, 0.42), M(0x1a2a5a)); cap.position.y = 0.38; head.add(cap); }
      if (place === 'coast') { const u = new T.Group(); const c = new T.Mesh(new T.ConeGeometry(0.75, 0.3, 8, 1, true), M(0x2a2a2a, { double: true })); c.position.y = 0.95; u.add(c); const s = new T.Mesh(new T.BoxGeometry(0.02, 0.95, 0.02), M(0x2a2a2a)); s.position.y = 0.48; u.add(s); u.position.set(0, -0.15, 0); b.parts.armR.add(u); b.parts.armR.rotation.x = -0.5; }
      if (place === 'plain') { b.obj.scale.y = -1; b.data.upside = true; }
    }
    function touchBeing(b) {
      const mem = ds.psyche.being(b.kind); mem.touched++; mem.met++;
      if (b.rec) b.rec.touched++;
      ds.psyche.observe('approach');
      switch (b.kind) {
        case 'dog': ds.audio.play('bark', { at: b.obj.position }); b.data.followed = (b.data.followed || 0) + 8; ds.psyche.observe('home', 0.4); break;
        case 'usher': ds.director.link({ kind: 'being', motifs: ['night', 'empty'], key: 'being:usher', label: 'touched the tall one' }); ds.psyche.observe('dark'); break;
        case 'raincoat': {   // you swap places with the child
          const P = ds.player.hero.state, o = b.obj, px = P.pos.x, pz = P.pos.z;
          gb.motion.teleport(ds.player.hero, o.position.x, o.position.y, o.position.z); o.position.set(px, groundY(px, pz), pz);
          ds.anomaly.flashOnly('#f0c828'); ds.director.note('swapped'); ds.psyche.observe('mirror'); break;
        }
        case 'staticman': if (b.data.channel) ds.director.link({ kind: 'photo', photo: b.data.channel, motifs: ['photo'], key: 'being:staticman', label: 'looked into the television' }); else { ds.audio.play('static', { at: b.obj.position }); ds.director.link({ kind: 'phone', motifs: ['machine', 'travel'], key: 'being:staticman', delay: 1, label: 'looked into the static' }); } break;
        case 'redwoman': if (b.data.target) { ds.audio.speak({ at: b.obj.position, dur: 1.6, pitch: 190, k: 0.5 }); const tg = b.data.target; setTimeout(() => { if (tg.live) ds.player.use(tg, 'given'); }, 1800); } break;
        case 'sleeper': ds.director.deeper(); ds.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'being:sleeper', label: 'lay down beside someone sleeping', resolved: deeperTarget() }); break;
      }
    }
    function deeperTarget() {
      const r = rngOf('deeper', ds.director.seed, ds.director.transitions);
      const id = r.pick(ds.env.list().filter((p) => !ds.env.get(p).hidden));
      const m = ds.mutate.generate(id, { rng: r.fork('m'), force: { warped: true } });
      return { place: id, m, entrance: ['sleep', 'spawn'], kind: 'sleep', style: 'blink', reason: 'deeper' };
    }
    function update(dt, t) {
      for (const b of LIST) {
        if (b.gone) continue;
        const f = BEHAVE[b.kind]; if (f) { try { f(b, dt, t); } catch (err) { console.error(err); } }
        if (b.rec && b.kind !== 'shades' && b.kind !== 'fish' && b.kind !== 'giant') {
          const d = distP(b.obj);
          if (d < 5 && !b.metNear) { b.metNear = true; b.rec.near++; ds.psyche.being(b.kind).met++; }
          // walking away fast from someone close: avoidance
          if (d < 4) b.wasClose = true;
          if (b.wasClose && d > 10 && ds.player.PL.speed > 3.5) { b.wasClose = false; ds.psyche.observe('flee'); }
          if (b.kind !== 'dog' && d < 4 && ds.player.PL.speed < 1) { b.lingerT = (b.lingerT || 0) + dt; if (b.lingerT > 4) { b.lingerT = 0; ds.psyche.observe('approach', 0.5); } }
        }
      }
    }
    function clear() { LIST.length = 0; }
    function shift(dx, dz) { for (const b of LIST) { if (b.kind === 'dog' || b.kind === 'raincoat' || b.kind === 'fish') { b.obj.position.x += dx; b.obj.position.z += dz; if (b.data.center) { b.data.center.x += dx; b.data.center.z += dz; } if (b.data.goal) { b.data.goal = null; } if (b.data.origin) { b.data.origin = null; } } } }
    function rehome(w) {   // the place was rebuilt around them: carry them into the new world
      for (const b of LIST) {
        const objs = b.data.group || [b.obj];
        for (const o of objs) w.add(o);
        b.world = w;
        if (b.touch) b.touch = w.touch(b.obj, Object.assign({}, b.touch, { live: true, used: 0 }));
      }
    }
    return { NAMES, LIST, figure, humanoid, populate, spawn, update, clear, shift, rehome, CHANCE, deeperTarget };
  });
