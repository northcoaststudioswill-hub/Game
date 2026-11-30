  /* ---------------------------------------------------------------- PROPS
     Things to push, kick, stack, carry and throw. Crates are boxes everyone collides with and can stand on;
     balls roll and bounce. Small crates and balls can be picked up (ride / pet key) and thrown (throw key). */
  const PROPS = [];
  const stripes = (function () {   // beach ball texture
    const c = document.createElement('canvas'); c.width = 256; c.height = 16;
    const g = c.getContext('2d'), cols = ['#e8553f', '#f4f1ea', '#3d95ff', '#f4f1ea', '#ffb020', '#f4f1ea'];
    cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 256 / cols.length, 0, 256 / cols.length + 1, 16); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const PROP_KIND = {
    crate: { shape: 'box', size: [0.9, 0.9, 0.9], mass: 1, carry: true, color: 0xc7ab8a },
    bigcrate: { shape: 'box', size: [1.6, 1.6, 1.6], mass: 5, carry: false, color: 0xa88f70 },
    beachball: { shape: 'ball', r: 0.45, mass: 0.25, carry: true, bounce: 0.75, kick: 1.7, lift: 0.35, roll: 0.8 },
    bowlingball: { shape: 'ball', r: 0.2, mass: 3, carry: true, bounce: 0.15, kick: 1.2, lift: 0.02, roll: 0.2 }
  };
  function addProp(kind, x, y, z) {
    const k = PROP_KIND[kind];
    const p = { kind, k, pos: new T.Vector3(x, y, z), vel: new T.Vector3(), home: [x, y, z], grounded: false, carried: false, solid: null };
    if (k.shape === 'box') {
      p.hx = k.size[0] / 2; p.hy = k.size[1] / 2; p.hz = k.size[2] / 2;
      p.mesh = new T.Mesh(new T.BoxGeometry(...k.size), mat(k.color));
      p.solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0, ramp: null, climb: false, prop: p };
      solids.push(p.solid);
    } else {
      p.r = k.r;
      p.mesh = new T.Mesh(new T.SphereGeometry(k.r, 24, 16), kind === 'beachball'
        ? new T.MeshStandardMaterial({ map: stripes, roughness: 0.5 })
        : new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.25, metalness: 0.1 }));
    }
    p.mesh.castShadow = true; p.mesh.receiveShadow = true;
    scene.add(p.mesh);
    PROPS.push(p);
    syncProp(p);
    return p;
  }
  function syncProp(p) {
    if (p.solid) {
      const s = p.solid;
      s.x0 = p.pos.x - p.hx; s.x1 = p.pos.x + p.hx; s.z0 = p.pos.z - p.hz; s.z1 = p.pos.z + p.hz; s.y0 = p.pos.y; s.y1 = p.pos.y + p.hy * 2;
    }
    p.mesh.position.set(p.pos.x, p.pos.y + (p.hy || p.r), p.pos.z);
  }
  function resetProp(p) { p.pos.set(...p.home); p.vel.set(0, 0, 0); syncProp(p); }

  // Everyone who can push props, with their size and how heavy they are.
  function pushers() {
    const list = [];
    if (!riding && !P.zip && !P.climb && P.form === 'human') list.push({ b: P, R: TUNE.radius, h: bodyH(), mass: 1 });
    list.push({ b: M, R: MT.radius, h: MT.height, mass: 8 });
    if (!DOG.aboard) list.push({ b: DOG, R: DG.radius, h: DG.height, mass: 0.4 });
    for (const cr of CRITTERS) if (!cr.off && cr.state !== 'wall') list.push({ b: cr, R: cr.cfg.radius, h: cr.cfg.height, mass: cr.cfg.mass });
    return list;
  }
  function pushProps() {
    const list = pushers();
    for (const p of PROPS) {
      if (p.carried) continue;
      for (const q of list) {
        const b = q.b, bv = b.vel, speed = Math.hypot(bv.x, bv.z);
        if (speed < 0.2) continue;
        if (p.solid) {   // crate: slides along the push, slower the heavier it is
          const s = p.solid, nx0 = clamp(b.pos.x, s.x0, s.x1), nz0 = clamp(b.pos.z, s.z0, s.z1);
          const ox = b.pos.x - nx0, oz = b.pos.z - nz0, d = Math.hypot(ox, oz);
          if (d > q.R + 0.08 || b.pos.y + 0.1 > s.y1 || b.pos.y + q.h < s.y0) continue;   // standing on it doesn't push it
          let nx = d > 1e-4 ? -ox / d : bv.x / speed, nz = d > 1e-4 ? -oz / d : bv.z / speed;
          if (Math.abs(nx) > Math.abs(nz)) { nx = Math.sign(nx); nz = 0; } else { nz = Math.sign(nz); nx = 0; }
          const into = bv.x * nx + bv.z * nz;
          if (into <= 0) continue;
          const want = into * Math.min(1, q.mass / p.k.mass) * 0.95, cur = p.vel.x * nx + p.vel.z * nz;
          if (cur < want) { p.vel.x += nx * (want - cur); p.vel.z += nz * (want - cur); }
          if (b === P) P.pushT = 0.15;   // hands on the crate
        } else {   // ball: a kick, bigger for heavier kickers and lighter balls
          const cy = p.pos.y + p.r, dx = p.pos.x - b.pos.x, dz = p.pos.z - b.pos.z, d = Math.hypot(dx, dz);
          if (d > q.R + p.r || cy - p.r > b.pos.y + q.h || cy + p.r < b.pos.y) continue;
          const nx = d > 1e-4 ? dx / d : bv.x / speed, nz = d > 1e-4 ? dz / d : bv.z / speed;
          const rel = (bv.x - p.vel.x) * nx + (bv.z - p.vel.z) * nz;
          if (rel <= 0) continue;
          const f = rel * p.k.kick * Math.min(1.5, q.mass / p.k.mass);
          p.vel.x += nx * f; p.vel.z += nz * f; p.vel.y += rel * p.k.lift * 3;
          const sp2 = Math.hypot(p.vel.x, p.vel.z);
          if (sp2 > 22) { p.vel.x *= 22 / sp2; p.vel.z *= 22 / sp2; }
          p.pos.x = b.pos.x + nx * (q.R + p.r + 0.01); p.pos.z = b.pos.z + nz * (q.R + p.r + 0.01);
          sfx('kick', clamp(rel / 6, 0.2, 1), p.pos);
        }
      }
    }
  }
  const overlapsBox = (p, o, topSlack) => p.pos.x - p.hx < o.x1 && p.pos.x + p.hx > o.x0 && p.pos.z - p.hz < o.z1 && p.pos.z + p.hz > o.z0 &&
    p.pos.y + p.hy * 2 > o.y0 + 0.02 && p.pos.y < o.y1 - topSlack;
  function stepCrate(p, dt) {
    const s = p.solid;
    const wet = inLake(p.pos.x, p.pos.z) && p.pos.y < WATER_Y - p.hy * 0.9;
    if (wet) {   // crates float
      p.vel.y = damp(p.vel.y, (WATER_Y - p.hy * 1.1 - p.pos.y) * 3, 3, dt);
      p.vel.x *= Math.exp(-1.5 * dt); p.vel.z *= Math.exp(-1.5 * dt);
    } else p.vel.y -= 18 * dt;
    for (const ax of ['x', 'z']) {   // slide one axis at a time and stop at whatever is in the way
      const v = p.vel[ax];
      if (Math.abs(v) < 1e-4) continue;
      p.pos[ax] += v * dt;
      for (const o of solids) {
        if (o === s || o.ramp || !overlapsBox(p, o, 0.12)) continue;
        if (ax === 'x') p.pos.x = v > 0 ? o.x0 - p.hx - 1e-3 : o.x1 + p.hx + 1e-3;
        else p.pos.z = v > 0 ? o.z0 - p.hz - 1e-3 : o.z1 + p.hz + 1e-3;
        if (o.prop) o.prop.vel[ax] += v * 0.7 * Math.min(1, p.k.mass / o.prop.k.mass);   // shove the next crate along
        if (Math.abs(v) > 3) impactSound(p.pos, Math.abs(v), p.k.mass * 15, 'wood');
        p.vel[ax] *= -0.1;
        break;
      }
    }
    const lim = Math.max(p.hx, p.hz);
    p.pos.x = inWorldX(p.pos.x, lim); p.pos.z = inWorldZ(p.pos.z, lim);
    p.pos.y += p.vel.y * dt;
    let g = inLake(p.pos.x, p.pos.z) || inPit(p.pos.x, p.pos.z) ? -100 : 0;
    const reach = Math.max(0.15, -p.vel.y * dt + 0.05);
    for (const o of solids) {
      if (o === s || p.pos.x - p.hx >= o.x1 || p.pos.x + p.hx <= o.x0 || p.pos.z - p.hz >= o.z1 || p.pos.z + p.hz <= o.z0) continue;
      const top = o.ramp ? topAt(o, clamp(p.pos.x, o.x0, o.x1), clamp(p.pos.z, o.z0, o.z1)) : o.y1;
      if (top <= p.pos.y + reach && top > g) g = top;
      if (p.vel.y > 0 && o.y0 >= p.pos.y + p.hy * 2 - 0.1 && o.y0 < p.pos.y + p.hy * 2 + 0.05) { p.vel.y = 0; p.pos.y = o.y0 - p.hy * 2; }
    }
    if (p.pos.y <= g) {
      if (p.vel.y < -4) impactSound(p.pos, -p.vel.y, p.k.mass * 15, 'wood');
      p.pos.y = g; p.vel.y = 0; p.grounded = true;
    } else p.grounded = false;
    if (p.grounded) { p.vel.x *= Math.exp(-6 * dt); p.vel.z *= Math.exp(-6 * dt); }
  }
  const rollAxis = new T.Vector3();
  function stepBall(p, dt) {
    const wet = inLake(p.pos.x, p.pos.z) && p.pos.y < WATER_Y - p.r;
    if (wet) {
      p.vel.y = damp(p.vel.y, (WATER_Y - p.r * 1.2 - p.pos.y) * 4, 4, dt);
      p.vel.x *= Math.exp(-1.2 * dt); p.vel.z *= Math.exp(-1.2 * dt);
    } else p.vel.y -= 18 * dt;
    const px = p.pos.x, pz = p.pos.z;
    p.pos.addScaledVector(p.vel, dt);
    const bx = p.pos.x, bz = p.pos.z;
    collideWalls(p, p.r, p.r * 2, 0.05);
    if (p.pos.x !== bx) { p.vel.x *= -p.k.bounce; impactSound(p.pos, Math.abs(p.vel.x) + 1, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); }
    if (p.pos.z !== bz) { p.vel.z *= -p.k.bounce; impactSound(p.pos, Math.abs(p.vel.z) + 1, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); }
    const lim = p.r;
    if (p.pos.x !== inWorldX(p.pos.x, lim)) { p.pos.x = inWorldX(p.pos.x, lim); p.vel.x *= -p.k.bounce; }
    if (p.pos.z !== inWorldZ(p.pos.z, lim)) { p.pos.z = inWorldZ(p.pos.z, lim); p.vel.z *= -p.k.bounce; }
    hitCeiling(p, p.r, p.r * 2);
    const g = groundBelow(p, p.r * 0.5, Math.max(0.05, -p.vel.y * dt + 0.05));
    if (p.pos.y < g) {
      p.pos.y = g;
      if (p.vel.y < -1.5) { impactSound(p.pos, -p.vel.y, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); p.vel.y *= -p.k.bounce; }
      else p.vel.y = 0;
    }
    p.grounded = p.pos.y - g < 0.03;
    if (p.grounded) { p.vel.x *= Math.exp(-p.k.roll * dt); p.vel.z *= Math.exp(-p.k.roll * dt); }
    const moved = Math.hypot(p.pos.x - px, p.pos.z - pz);   // roll the mesh to match
    if (moved > 1e-5) { rollAxis.set(p.pos.z - pz, 0, -(p.pos.x - px)).normalize(); p.mesh.rotateOnWorldAxis(rollAxis, moved / p.r); }
  }
  function updateProps(dt) {
    pushProps();
    for (const p of PROPS) {
      if (p.carried) continue;
      if (p.solid) stepCrate(p, dt); else stepBall(p, dt);
      if (p.pos.y < -20) resetProp(p);
      syncProp(p);
    }
  }

  // Carrying: one thing at a time, held out in front.
  function nearestProp(maxD) {
    let best = null, bd = maxD;
    for (const p of PROPS) {
      if (!p.k.carry || p.carried) continue;
      const d = Math.hypot(p.pos.x - P.pos.x, p.pos.z - P.pos.z) - (p.r || p.hx);
      if (d < bd && Math.abs(p.pos.y - P.pos.y) < 1.4) { bd = d; best = p; }
    }
    return best ? { p: best, d: bd } : null;
  }
  function holdPos(p) {
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), reach = TUNE.radius + 0.12 + (p.hz || p.r);
    p.pos.set(P.pos.x + fx * reach, P.visY + 1.05 - (p.hy || p.r), P.pos.z + fz * reach);
  }
  function pickUp(p) {
    P.carry = p; p.carried = true; p.vel.set(0, 0, 0);
    if (p.solid) solids.splice(solids.indexOf(p.solid), 1);
    sfx('grab');
  }
  function dropProp(throwIt) {
    const p = P.carry;
    if (!p) return;
    P.carry = null; p.carried = false;
    holdPos(p);
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    if (throwIt) {
      if (p.kind === 'bowlingball') { p.pos.y = P.pos.y + 0.05; p.vel.set(fx * 9, 0, fz * 9); }   // bowl it along the ground
      else p.vel.set(fx * 8 + P.vel.x * 0.5, 4.5, fz * 8 + P.vel.z * 0.5);
      sfx('throw');
      if (P.grounded && !P.swim) P.act = { type: 'emote', name: 'throw', t: 0 };
    } else p.vel.set(P.vel.x, 0, P.vel.z);
    if (p.solid) solids.push(p.solid);
    syncProp(p);
  }
  function placeCarried() { if (P.carry) { holdPos(P.carry); syncProp(P.carry); } }

  // Pins and dominoes: they stand until something moving hits them, then tip over and can knock the next one.
  const TOPPLE = [];
  function addToppler(set, x, z, h, w, d, yaw, color) {
    const pivot = new T.Group();
    pivot.position.set(x, 0, z);
    const geo = set === 'pins' ? new T.CylinderGeometry(w * 0.3, w * 0.5, h, 12) : new T.BoxGeometry(d, h, w);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.5 }));
    m.position.y = h / 2; m.rotation.y = yaw; m.castShadow = true;
    pivot.add(m); scene.add(pivot);
    TOPPLE.push({ set, pivot, base: new T.Vector3(x, 0, z), h, w, state: 'up', ang: 0, angV: 0, dx: 0, dz: 0 });
  }
  let clackT = 0;
  function toppleStart(tp, dx, dz, speed) {
    if (tp.state !== 'up') return;
    const l = Math.hypot(dx, dz) || 1;
    tp.dx = dx / l; tp.dz = dz / l; tp.state = 'falling'; tp.angV = clamp(speed * 0.8, 1, 6);
    if (clackT <= 0) { sfx('clack', clamp(speed / 5, 0.3, 1)); clackT = 0.05; }
  }
  const tAxis = new T.Vector3();
  const TSET = { pins: { t: 0, said: false }, dominoes: { t: 0, said: false } };
  function hitters() {
    const H = [];
    const add = (pos, vel, r, h) => H.push({ pos, vel, r, h });
    if (!riding && P.form === 'human') add(P.pos, P.vel, TUNE.radius, 1.6);
    add(M.pos, M.vel, MT.radius, 2.5);
    if (!DOG.aboard) add(DOG.pos, DOG.vel, DG.radius, 0.5);
    for (const cr of CRITTERS) if (!cr.off) add(cr.pos, cr.vel, cr.cfg.radius, cr.cfg.height);
    for (const p of PROPS) if (!p.carried) add(p.pos, p.vel, p.r || Math.max(p.hx, p.hz), (p.hy || p.r) * 2);
    if (ball.state === 'thrown' || ball.state === 'rest') add(ball.pos, ball.vel, BALL_R, BALL_R * 2);
    if (TAIL.hit) add(TAIL.hit.pos, TAIL.hit.vel, TAIL.hit.r, TAIL.hit.h);   // the Shiba's stretchy tail
    return H;
  }
  function updateTopplers(dt) {
    clackT -= dt;
    const H = hitters();
    for (const tp of TOPPLE) {
      if (tp.state === 'up') {
        for (const h of H) {
          const sp = Math.hypot(h.vel.x, h.vel.z);
          if (sp < 0.7 || h.pos.y > tp.h || h.pos.y + h.h < 0) continue;
          if (Math.hypot(tp.base.x - h.pos.x, tp.base.z - h.pos.z) > h.r + tp.w * 0.5 + 0.05) continue;
          let dx = h.vel.x, dz = h.vel.z;
          if (tp.nb) {   // a domino falls toward whichever neighbour the hit points at, so the run follows its curve
            let best = 0.3;
            for (const o of tp.nb) {
              const vx = o.base.x - tp.base.x, vz = o.base.z - tp.base.z, l = Math.hypot(vx, vz), dot = (vx * h.vel.x + vz * h.vel.z) / (l * sp);
              if (dot > best) { best = dot; dx = vx; dz = vz; }
            }
          }
          toppleStart(tp, dx, dz, sp);
          break;
        }
      } else if (tp.state === 'falling') {
        tp.angV += 1.5 * 18 / tp.h * Math.sin(tp.ang + 0.05) * dt;   // a falling rod speeds up as it tips
        tp.ang = Math.min(Math.PI / 2, tp.ang + tp.angV * dt);
        tAxis.set(tp.dz, 0, -tp.dx);
        tp.pivot.quaternion.setFromAxisAngle(tAxis, tp.ang);
        // Anything standing inside the arc its top has swept through gets knocked on.
        const reach = tp.h * Math.sin(tp.ang);
        for (const o of TOPPLE) {
          if (o === tp || o.state !== 'up') continue;
          const vx = o.base.x - tp.base.x, vz = o.base.z - tp.base.z;
          const along = vx * tp.dx + vz * tp.dz, lateral = Math.abs(vx * tp.dz - vz * tp.dx);
          if (along <= 0 || along > reach || tp.h * Math.cos(Math.asin(clamp(along / tp.h, 0, 1))) > o.h) continue;
          if (lateral > (o.set === 'dominoes' ? 0.3 : 0.16)) continue;
          if (o.set === 'dominoes') toppleStart(o, o.base.x - tp.base.x, o.base.z - tp.base.z, tp.angV * 0.7 + 1);
          else toppleStart(o, tp.dx + (Math.random() - 0.5) * 0.6, tp.dz + (Math.random() - 0.5) * 0.6, tp.angV * 0.6 + 1);
        }
        if (tp.ang >= Math.PI / 2) tp.state = 'down';
      }
    }
    // Count the pins after a bowl, then set everything back up.
    for (const set of ['pins', 'dominoes']) {
      const group = TOPPLE.filter((q) => q.set === set), st = TSET[set];
      const down = group.filter((q) => q.state !== 'up').length;
      if (!down) { st.t = 0; st.said = false; continue; }
      st.t += dt;
      if (set === 'pins' && st.t > 5 && !st.said) { st.said = true; toast(down === group.length ? 'Strike!' : down + (down === 1 ? ' pin' : ' pins')); if (down === group.length) sfx('all'); }
      const allDown = down === group.length && group.every((q) => q.state === 'down');
      if ((set === 'pins' && st.t > 8) || (set === 'dominoes' && ((allDown && st.t > 4) || st.t > 30))) {
        for (const q of group) { q.state = 'up'; q.ang = q.angV = 0; q.pivot.quaternion.identity(); }
        if (set === 'pins' && bowlingBall && !bowlingBall.carried) resetProp(bowlingBall);
        st.t = 0; st.said = false;
      }
    }
  }

  // Trampolines: anyone or anything that lands on one goes back up.
  function bounceOn(b) {
    for (const s of BOUNCERS) {
      if (b.pos.x > s.x0 && b.pos.x < s.x1 && b.pos.z > s.z0 && b.pos.z < s.z1 && Math.abs(b.pos.y - s.y1) < 0.08 && b.vel.y <= 0.01) {
        b.vel.y = s.bounce; b.grounded = false; b.pos.y = s.y1 + 0.01;
        sfx('boing');
        return true;
      }
    }
    return false;
  }

