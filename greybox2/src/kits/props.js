/* PROPS: things to push, kick, stack, carry and throw (from greybox v22). Crates are boxes everyone collides with and
   can stand on; balls roll and bounce; pins and dominoes stand until something knocks them, then tip into the next.
   Any character can pick up a small crate or a ball (interact), carry it, throw it (T, controller LT, THROW) and
   kick things. Big crates are pushed by walking into them, or gripped (interact) to push and pull.

   Things: { type: 'prop', kind: 'crate' | 'bigcrate' | 'beachball' | 'bowlingball', at: [x, y, z] }
           { type: 'pins', at: [x, z] }   ten-pin triangle, pointing +x        { type: 'dominoes', from: [x, z], count, curve } */
GB.module('props', { needs: ['level', 'motion', 'character', 'hero', 'sound', 'render', 'ui', 'interact', 'input', 'rig'], uses: ['items'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render, { sfx, impactSound } = gb.sound, { SIDES } = gb.rig;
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
      p.mesh = new T.Mesh(new T.BoxGeometry(...k.size), L.mat(k.color));
      p.solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0, ramp: null, climb: false, prop: p };
      L.solids.push(p.solid);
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

  // Everyone who can push props: every character on foot, plus bodies other kits register (the mount, the dog ...).
  const PUSHERS = [];
  function pushers() {
    const list = [];
    for (const c of gb.character.ALL) {
      const P = c.state;
      if (c.off || !P || c.riding || P.zip || P.climb || c.rd.on || c.posedBy || c.attached) continue;
      list.push({ b: P, R: M.tuneFor(c).radius, h: M.bodyH(c), mass: c.weight, c });
    }
    for (const f of PUSHERS) for (const q of f() || []) list.push(q);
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
          if (q.c) b.pushT = 0.15;   // hands on the crate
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
    const wet = L.inWater(p.pos.x, p.pos.z) && p.pos.y < L.WATER_Y - p.hy * 0.9;
    if (wet) {   // crates float
      p.vel.y = damp(p.vel.y, (L.WATER_Y - p.hy * 1.1 - p.pos.y) * 3, 3, dt);
      p.vel.x *= Math.exp(-1.5 * dt); p.vel.z *= Math.exp(-1.5 * dt);
    } else p.vel.y -= 18 * dt;
    for (const ax of ['x', 'z']) {   // slide one axis at a time and stop at whatever is in the way
      const v = p.vel[ax];
      if (Math.abs(v) < 1e-4) continue;
      p.pos[ax] += v * dt;
      for (const o of L.solids) {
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
    p.pos.x = L.inRoomX(p.pos.x, lim); p.pos.z = L.inRoomZ(p.pos.z, lim);
    p.pos.y += p.vel.y * dt;
    let g = L.inWater(p.pos.x, p.pos.z) || L.inPit(p.pos.x, p.pos.z) ? -100 : 0;
    const reach = Math.max(0.15, -p.vel.y * dt + 0.05);
    for (const o of L.solids) {
      if (o === s || p.pos.x - p.hx >= o.x1 || p.pos.x + p.hx <= o.x0 || p.pos.z - p.hz >= o.z1 || p.pos.z + p.hz <= o.z0) continue;
      const top = o.ramp ? L.topAt(o, clamp(p.pos.x, o.x0, o.x1), clamp(p.pos.z, o.z0, o.z1)) : o.y1;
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
    const wet = L.inWater(p.pos.x, p.pos.z) && p.pos.y < L.WATER_Y - p.r;
    if (wet) {
      p.vel.y = damp(p.vel.y, (L.WATER_Y - p.r * 1.2 - p.pos.y) * 4, 4, dt);
      p.vel.x *= Math.exp(-1.2 * dt); p.vel.z *= Math.exp(-1.2 * dt);
    } else p.vel.y -= 18 * dt;
    const px = p.pos.x, pz = p.pos.z;
    p.pos.addScaledVector(p.vel, dt);
    const bx = p.pos.x, bz = p.pos.z;
    M.collideWalls(p, p.r, p.r * 2, 0.05);
    if (p.pos.x !== bx) { p.vel.x *= -p.k.bounce; impactSound(p.pos, Math.abs(p.vel.x) + 1, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); }
    if (p.pos.z !== bz) { p.vel.z *= -p.k.bounce; impactSound(p.pos, Math.abs(p.vel.z) + 1, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); }
    const lim = p.r;
    if (p.pos.x !== L.inRoomX(p.pos.x, lim)) { p.pos.x = L.inRoomX(p.pos.x, lim); p.vel.x *= -p.k.bounce; }
    if (p.pos.z !== L.inRoomZ(p.pos.z, lim)) { p.pos.z = L.inRoomZ(p.pos.z, lim); p.vel.z *= -p.k.bounce; }
    if (p.vel.y > 0) for (const s of L.solids) {   // a ceiling stops it
      if (Math.hypot(p.pos.x - clamp(p.pos.x, s.x0, s.x1), p.pos.z - clamp(p.pos.z, s.z0, s.z1)) >= p.r * 0.9) continue;
      if (s.y0 > p.pos.y + 0.5 * p.r && s.y0 < p.pos.y + p.r * 2) { p.pos.y = s.y0 - p.r * 2; p.vel.y = 0; }
    }
    const g = M.groundBelow(p, p.r * 0.5, Math.max(0.05, -p.vel.y * dt + 0.05));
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
  function holdPos(c, p) {
    const P = c.state, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), reach = M.tuneFor(c).radius + 0.12 + (p.hz || p.r);
    p.pos.set(P.pos.x + fx * reach, P.visY + 1.05 * c.K - (p.hy || p.r), P.pos.z + fz * reach);
  }
  function pickUp(c, p) {
    const P = c.state;
    if (P.carry) drop(c, false);
    P.carry = p; p.carried = c; p.vel.set(0, 0, 0);
    if (p.solid) L.solids.splice(L.solids.indexOf(p.solid), 1);
    sfx('grab', 1, P.pos);
  }
  function drop(c, throwIt) {
    const P = c.state, p = P.carry;
    if (!p) return;
    P.carry = null; p.carried = false;
    holdPos(c, p);
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    if (throwIt) {
      if (p.kind === 'bowlingball') { p.pos.y = P.pos.y + 0.05; p.vel.set(fx * 9, 0, fz * 9); }   // bowl it along the ground
      else p.vel.set(fx * 8 + P.vel.x * 0.5, 4.5, fz * 8 + P.vel.z * 0.5);
      sfx('throw', 1, P.pos);
      if (P.grounded && !P.swim) P.act = { type: 'emote', name: 'throw', t: 0 };
      gb.emit('thrown', c, p);   // a dog may fetch it
    } else p.vel.set(P.vel.x, 0, P.vel.z);
    if (p.solid) L.solids.push(p.solid);
    syncProp(p);
  }

  const TOPPLE = [];
  function addToppler(set, x, z, h, w, d, yaw, color) {
    const pivot = new T.Group();
    pivot.position.set(x, 0, z);
    const geo = set !== 'dominoes' ? new T.CylinderGeometry(w * 0.3, w * 0.5, h, 12) : new T.BoxGeometry(d, h, w);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.5 }));
    m.position.y = h / 2; m.rotation.y = yaw; m.castShadow = true;
    pivot.add(m); scene.add(pivot);
    const tp = { set, pivot, base: new T.Vector3(x, 0, z), h, w, state: 'up', ang: 0, angV: 0, dx: 0, dz: 0 };
    TOPPLE.push(tp);
    return tp;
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
  // Everything moving that can knock a pin or a domino: characters, props, and what other kits register.
  const HITTERS = [];
  function hitters() {
    const H = [];
    const add = (pos, vel, r, h) => H.push({ pos, vel, r, h });
    for (const c of gb.character.ALL) if (!c.off && c.state && !c.riding && !c.posedBy) add(c.state.pos, c.state.vel, M.tuneFor(c).radius, 1.6 * c.K);
    for (const p of PROPS) if (!p.carried) add(p.pos, p.vel, p.r || Math.max(p.hx, p.hz), (p.hy || p.r) * 2);
    for (const f of HITTERS) for (const h of f() || []) H.push(h);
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
      if (set === 'pins' && st.t > 5 && !st.said) { st.said = true; gb.ui.toast(down === group.length ? 'Strike!' : down + (down === 1 ? ' pin' : ' pins')); if (down === group.length) sfx('all'); }
      const allDown = down === group.length && group.every((q) => q.state === 'down');
      if ((set === 'pins' && st.t > 8) || (set === 'dominoes' && ((allDown && st.t > 4) || st.t > 30))) {
        for (const q of group) { q.state = 'up'; q.ang = q.angV = 0; q.pivot.quaternion.identity(); }
        if (set === 'pins') for (const b of PROPS) if (b.kind === 'bowlingball' && !b.carried) resetProp(b);
        st.t = 0; st.said = false;
      }
    }
  }

  // ---- joining the body: carrying, kicking, things flying at people, things worth a look
  M.hook('handsBusy', (c) => { if (c.state.carry) drop(c, false); });
  M.hook('kick', (c, cx, cz, fx, fz) => {
    let hit = false;
    const P = c.state;
    for (const p of PROPS) {
      if (p.carried) continue;
      const size = p.r || Math.max(p.hx, p.hz), top = p.pos.y + (p.hy || p.r) * 2;
      if (Math.hypot(p.pos.x - cx, p.pos.z - cz) > size + 0.5 || p.pos.y > P.pos.y + 1 || top < P.pos.y) continue;
      if (p.solid) { const v = 5.5 / p.k.mass; p.vel.x += fx * v; p.vel.z += fz * v; }
      else if (p.kind === 'beachball') p.vel.set(fx * 13, 5, fz * 13);
      else { p.vel.x += fx * 6; p.vel.z += fz * 6; }
      hit = true;
    }
    for (const tp of TOPPLE) if (tp.state === 'up' && Math.hypot(tp.base.x - cx, tp.base.z - cz) < 0.7) { toppleStart(tp, fx, fz, 4); hit = true; }
    return hit;
  });
  M.hook('hazard', (c) => {   // a crate or ball coming at her fast enough knocks her over
    const P = c.state;
    for (const pr of PROPS) {
      if (pr.carried) continue;
      const rvx = pr.vel.x - P.vel.x, rvz = pr.vel.z - P.vel.z, rel = Math.hypot(rvx, rvz), size = pr.r || Math.max(pr.hx, pr.hz);
      if (rel < 6 || Math.hypot(pr.pos.x - P.pos.x, pr.pos.z - P.pos.z) > size + M.tuneFor(c).radius + 0.1) continue;
      if (pr.pos.y > P.pos.y + 1.7 || pr.pos.y + (pr.hy || pr.r) * 2 < P.pos.y) continue;
      if ((P.pos.x - pr.pos.x) * rvx + (P.pos.z - pr.pos.z) * rvz <= 0) continue;
      return { vx: rvx, vz: rvz, heavy: rel > 9 };
    }
    return null;
  });
  M.hook('threat', (c, px, py, pz, closing) => {
    for (const p of PROPS) {
      if (p.carried || Math.hypot(p.vel.x, p.vel.z) < 6 || Math.abs(p.pos.y - py) > 2) continue;
      const t = closing(p.pos.x, p.pos.z, p.vel.x, p.vel.z, 0.45); if (t) return t;
    }
    return null;
  });
  M.lookAt((c, consider) => { for (const pr of PROPS) if (!pr.carried && Math.hypot(pr.vel.x, pr.vel.z) > 1) consider(pr.pos.x, pr.pos.y + 0.3, pr.pos.z, 10); });
  // Hands off it when she needs them (swimming, climbing, a zipline ...).
  gb.phase('move', () => {
    for (const c of gb.character.ALL) {
      const P = c.state;
      if (P && P.carry && (P.swim || P.climb || P.zip || P.mantle || P.hang || P.pole || P.bar || c.attached || c.rd.on)) drop(c, false);
    }
  });
  gb.phase('physics', (dt) => { updateProps(dt); updateTopplers(dt); });
  gb.phase('pose', () => { for (const c of gb.character.ALL) if (c.state && c.state.carry) { holdPos(c, c.state.carry); syncProp(c.state.carry); } });

  // ---- interact: pick up, put down; throw
  const nearestFor = (c, maxD) => {
    const P = c.state; let best = null, bd = maxD;
    for (const p of PROPS) {
      if (!p.k.carry || p.carried) continue;
      const d = Math.hypot(p.pos.x - P.pos.x, p.pos.z - P.pos.z) - (p.r || p.hx);
      if (d < bd && Math.abs(p.pos.y - P.pos.y) < 1.4) { bd = d; best = p; }
    }
    return best;
  };
  const NAME = { crate: 'crate', bigcrate: 'big crate', beachball: 'beach ball', bowlingball: 'bowling ball' };
  gb.interact.add({ name: 'put down', priority: 5, facing: false, radius: 99, pos: (c) => c.state.carry ? c.state.pos : null,
    prompt: (c) => 'Put down the ' + NAME[c.state.carry.kind], use: (c) => drop(c, false) });
  gb.interact.add({ name: 'pick up', radius: 99, facing: false, pos: (c) => { const p = !c.state.carry && c.state.grounded && nearestFor(c, 1.4); return p ? p.pos : null; },
    reachAt: (c) => { const p = nearestFor(c, 1.4); return p ? { x: p.pos.x, y: p.pos.y + (p.hy || p.r) * 2, z: p.pos.z } : null; }, reachY: 0,
    prompt: (c) => 'Pick up the ' + NAME[nearestFor(c, 1.4).kind], use: (c) => { const p = nearestFor(c, 1.4); if (p) pickUp(c, p); } });
  gb.input.action('throw', { keys: ['KeyT'], pad: 6, hint: 'throw', when: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && c.state.carry); }, touch: { label: 'THROW', slot: 'extra2' } });
  gb.phase('think', () => {
    for (const c of gb.character.ALL) if (c.state && c.state.carry && c.intent.pressed('throw')) drop(c, true);
    const h = gb.character.ALL.find((q) => q.player === 0);
    gb.input.showTouch('throw', !!(h && h.state.carry));
  });

  // ---- gripping a big crate: both hands on it, push it away or pull it back (interact to let go)
  const faceOf = (c, p) => {   // the crate's face she is at: its outward normal
    const P = c.state, s = p.solid, ox = P.pos.x - clamp(P.pos.x, s.x0, s.x1), oz = P.pos.z - clamp(P.pos.z, s.z0, s.z1);
    return Math.abs(ox) >= Math.abs(oz) ? { nx: Math.sign(ox) || 1, nz: 0 } : { nx: 0, nz: Math.sign(oz) || 1 };
  };
  const nearBig = (c) => {
    const P = c.state, R = M.tuneFor(c).radius;
    for (const p of PROPS) {
      if (p.k.carry || !p.solid || p.carried || p.gripped) continue;
      const s = p.solid, d = Math.hypot(P.pos.x - clamp(P.pos.x, s.x0, s.x1), P.pos.z - clamp(P.pos.z, s.z0, s.z1));
      if (d < R + 0.45 && Math.abs(s.y0 - P.pos.y) < 0.4) return p;
    }
    return null;
  };
  const GRIP = {
    name: 'grip',
    update(c, dt) {
      const P = c.state, g = c.grip, p = g.p, I = c.intent, w = gb.character.wish(c), R = M.tuneFor(c).radius;
      g.t += dt;
      // Only along the face's normal: forward pushes, back pulls. Heavier crates go slower.
      const along = -(w.wx * g.nx + w.wz * g.nz), speed = 1.7 / Math.pow(p.k.mass, 0.25);
      g.v = damp(g.v, Math.abs(along) > 0.25 ? Math.sign(along) * speed * Math.min(1, Math.abs(along) * 1.5) : 0, 8, dt);
      p.vel.x = -g.nx * g.v; p.vel.z = -g.nz * g.v;
      const s = p.solid;
      const fx = g.nx > 0 ? s.x1 : g.nx < 0 ? s.x0 : clamp(P.pos.x, s.x0 + 0.3, s.x1 - 0.3), fz = g.nz > 0 ? s.z1 : g.nz < 0 ? s.z0 : clamp(P.pos.z, s.z0 + 0.3, s.z1 - 0.3);
      P.pos.x = fx + g.nx * (R + 0.08); P.pos.z = fz + g.nz * (R + 0.08);
      const ox = P.pos.x, oz = P.pos.z;
      M.collideWalls(P, R, M.bodyH(c), M.tuneFor(c).step);
      if (Math.hypot(P.pos.x - ox, P.pos.z - oz) > 0.02 && g.v < 0) { p.vel.set(0, 0, 0); g.v = 0; }   // backed into something: can't pull further
      P.vel.set(-g.nx * g.v, 0, -g.nz * g.v); P.yaw = Math.atan2(-g.nx, -g.nz); P.grounded = true; P.visY = damp(P.visY, P.pos.y, 18, dt);
      g.phase += Math.abs(g.v) * dt * 5;
      if (Math.abs(g.v) > 0.3 && Math.floor(g.phase / Math.PI) !== g.step) { g.step = Math.floor(g.phase / Math.PI); gb.sound.footstep(P.pos, c.weight, 0.3); if (g.step % 2) gb.sound.scrapeSound(p.pos, 0.35); }
      if ((g.t > 0.3 && (I.jump || I.pressed('interact'))) || !p.grounded || Math.abs(s.y0 - P.pos.y) > 0.4) { letGoGrip(c); return false; }
      return true;
    },
    pose(c, dt, t) {
      const g = c.grip, P = c.state, Nd = c.nodes, rig = c.rig;
      for (const j of c.jointList) j.rotation.set(0, 0, 0);
      rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.set(0, P.yaw, 0);
      const push = clamp(g.v / 1.2, -1, 1), lean = push > 0 ? 0.35 * push : 0.25 * push, sw = Math.sin(g.phase), k = Math.min(1, Math.abs(g.v) / 0.8);
      Nd.pelvis.position.y = 0.97 - 0.05 * Math.abs(push);
      Nd.pelvis.rotation.x = 0.25 + lean;
      for (let i = 1; i <= 4; i++) Nd['spine' + i].rotation.x = 0.04 + lean * 0.15;
      Nd.neck.rotation.x = -0.25 - lean * 0.3; Nd.head.rotation.x = -0.1;
      for (const [S, s] of SIDES) {
        const ph = s > 0 ? sw : -sw;
        Nd['hip' + S].rotation.x = -0.35 - lean * 0.6 + 0.45 * ph * k;
        Nd['knee' + S].rotation.x = 0.45 + 0.35 * Math.max(0, -ph) * k;
        Nd['ankle' + S].rotation.x = -0.1;
      }
      rig.updateMatrixWorld(true);
      const s0 = g.p.solid, y = Math.min(s0.y1 - 0.15, P.visY + 1.15 * c.K), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
      const fx = P.pos.x - g.nx * (M.tuneFor(c).radius + 0.06), fz = P.pos.z - g.nz * (M.tuneFor(c).radius + 0.06);
      for (const [S, s] of SIDES) {
        M.reachHand(c, S, new T.Vector3(fx + rx * s * 0.22, y, fz + rz * s * 0.22), 1);
        M.curlFingers(c, S, s, 0.15);
      }
      return true;
    }
  };
  function letGoGrip(c) { const g = c.grip; if (!g) return; g.p.gripped = null; g.p.vel.set(0, 0, 0); M.release(c); c.grip = null; }
  gb.interact.add({ name: 'grip', radius: 99, facing: false, pos: (c) => !c.attached && !c.state.carry && c.state.grounded && nearBig(c) ? c.state.pos : null,
    reachAt: (c) => { const p = nearBig(c); if (!p) return null; const s = p.solid, P = c.state; return { x: clamp(P.pos.x, s.x0, s.x1), y: s.y0 + 1.1 * c.K, z: clamp(P.pos.z, s.z0, s.z1) }; }, reachY: 0,
    prompt: 'Grip the big crate (push / pull)', use: (c) => {
      const p = nearBig(c); if (!p) return;
      const f = faceOf(c, p);
      c.grip = { p, nx: f.nx, nz: f.nz, v: 0, t: 0, phase: 0, step: 0 }; p.gripped = c;
      M.hold(c, GRIP); gb.sound.sfx('grab', 0.6, c.state.pos);
    } });
  M.hook('reset', (c) => { if (c.grip) letGoGrip(c); });

  // Items hit props (a push by force over mass) and knock pins over.
  if (gb.items) gb.items.target(() => {
    const out = [];
    for (const p of PROPS) if (!p.carried) out.push({ kind: 'prop', o: p, pos: p.pos, r: p.r || Math.max(p.hx, p.hz), h: (p.hy || p.r) * 2, material: p.kind === 'bowlingball' ? 'heavy' : p.r ? 'ball' : 'wood',
      hit: (dir, force) => { const v = force / Math.max(0.3, p.k.mass); p.vel.x += dir.x * v; p.vel.z += dir.z * v; p.vel.y += Math.min(4, v * 0.35); p.grounded = false; } });
    for (const tp of TOPPLE) if (tp.state === 'up') out.push({ kind: 'topple', o: tp, pos: tp.base, r: 0.2, h: tp.h, hit: (dir, force) => toppleStart(tp, dir.x, dir.z, Math.min(6, force * 0.6)) });
    return out;
  });

  // ---- things
  const KINDS = Object.keys(PROP_KIND);
  gb.thing('prop', { label: 'Prop', fields: { kind: KINDS }, place: (s) => addProp(s.kind || 'crate', ...(s.at || [0, 0, 0])),
    remove: (p) => { PROPS.splice(PROPS.indexOf(p), 1); if (p.solid && L.solids.indexOf(p.solid) >= 0) L.solids.splice(L.solids.indexOf(p.solid), 1); gb.render.dispose(p.mesh); } });
  gb.thing('pins', { label: 'Bowling pins', place: (s) => {
    const [x, z] = s.at || [0, 0], made = [];
    for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) made.push(addToppler('pins', x + row * 0.3, z + (k - row / 2) * 0.3, 0.45, 0.12, 0, 0, 0xf4f1ea));
    return made;
  }, remove: (made) => { for (const tp of made) { TOPPLE.splice(TOPPLE.indexOf(tp), 1); gb.render.dispose(tp.pivot); } } });
  gb.thing('dominoes', { label: 'Domino run', place: (s) => {
    const [x0, z0] = s.from || [0, 0], n = s.count || 24, curve = s.curve === undefined ? 1.2 : s.curve, made = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 0.55, z = z0 + curve * Math.sin(i * 0.35), tz = curve * 0.35 * Math.cos(i * 0.35);
      made.push(addToppler('dominoes', x, z, 1.0, 0.12, 0.5, Math.atan2(0.55, tz * 0.55), i % 2 ? 0x2b3138 : 0xf4f1ea));
    }
    made.forEach((q, i) => { q.nb = [made[i - 1], made[i + 1]].filter(Boolean); });
    return made;
  }, remove: (made) => { for (const tp of made) { TOPPLE.splice(TOPPLE.indexOf(tp), 1); gb.render.dispose(tp.pivot); } } });

  return { PROPS, PROP_KIND, TOPPLE, addProp, resetProp, syncProp, pickUp, drop, holdPos, toppleStart, stepCrate,
    pusher: (fn) => PUSHERS.push(fn), hitter: (fn) => HITTERS.push(fn),
    kit: { addProp: (kind, x, y, z) => addProp(kind, x, y, z), props: () => PROPS.slice(), pickUp: (p, c) => pickUp(c || gb.hero.hero, p), drop: (throwIt, c) => drop(c || gb.hero.hero, throwIt) } };
});
