// ---- 1-on-1 duel minigames: they only come up in duels and Rival Showdowns ----
// Quick Draw (reflexes), Hair Tie Tug (mashing, Power), Pencil Fencing (fighting on a pencil), Hot Battery (tag)

const DUEL_IDS = ['draw', 'tug', 'fence', 'potato'];
function duelRanks(g, winSeat, seats) { g.ranks = {}; for (const s of seats) g.ranks[s] = s === winSeat ? 0 : 1; g.done = true; }
function scorePips(g, seats, wins, need) {
  seats.forEach((s, i) => {
    const x = W / 2 + (i ? 1 : -1) * 220;
    panel(x - 110, 70, 220, 46, 'rgba(32,20,12,0.85)', COLORS[s], 10, 3);
    txt(`P${s + 1} ${CASTI[SEATS[s].char].name}`, x - 20, 93, 16, '#fff4e0');
    for (let k = 0; k < need; k++) { ctx.beginPath(); ctx.arc(x + 70 + k * 20, 93, 7, 0, 7); ctx.fillStyle = k < wins[s] ? '#ffd23f' : 'rgba(255,255,255,0.25)'; ctx.fill(); }
  });
}
function duelStage(world, col = '#7a5232') {
  world.scene.add(floorPlane(60, 40, woodTex(col, 'rgba(30,15,5,0.4)', [8, 6]), 0));
}
function standToy(world, seat, x, z, yaw) {
  const t = makeToy(SEATS[seat].char, SEATS[seat].look); t.root.scale.setScalar(1.35); t.root.position.set(x, 0, z); t.yaw = yaw; world.scene.add(t.root);
  mk(new THREE.CylinderGeometry(0.45, 0.45, 0.03, 32), mat(COLORS[seat], { r: 0.5, op: 0.85 }), 0, 0.02, 0, t.root, false);
  return t;
}

// ---------- Quick Draw: wait for it... DRAW! ----------
MINIS.draw = {
  name: 'Quick Draw', kind: 'DUEL · REFLEXES', duel: true,
  how: 'Two toys, back to back on a desk at high noon. Wait for "DRAW!" and press X (or A) before your rival does. Press too soon and you lose the round. First to 2 wins.',
  controls: [['X', 'Draw!'], ['A', 'Draw too']],
  create(seats) {
    const world = makeWorld({ bg: '#2a1608', camPos: [0, 4.2, 10.5], look: [0, 1.1, 0], shadowBox: 12, sunPos: [3, 10, 6], sunCol: '#ffd08a' });
    duelStage(world, '#8a5a34');
    const g = { CX: 0, CY: 0, world, t: 0, limit: 60, done: false, ranks: null, wins: {}, phase: 'wait', timer: rand(1.8, 3.6), msg: 'Wait for it...', cpuAt: {} };
    const toys = {}; seats.forEach((s, i) => { g.wins[s] = 0; toys[s] = standToy(world, s, i ? 2.6 : -2.6, 0, i ? -Math.PI / 2 : Math.PI / 2); });
    // a dust bunny tumbleweed and a desk lamp sun
    const tw = mk(new THREE.IcosahedronGeometry(0.35, 1), mat('#b49a74', { r: 1, cc: 0, flat: true }), -8, 0.35, -2, world.scene);
    const lamp = new THREE.PointLight('#ffd08a', 18, 20, 1.5); lamp.position.set(0, 5, -3); world.scene.add(lamp);
    g.us = seats.map(s => ({ seat: s, out: -1, alive: true }));
    const startRound = () => { g.phase = 'wait'; g.timer = rand(1.8, 3.8); g.msg = 'Wait for it...'; for (const s of seats) { g.cpuAt[s] = rand(0.24, 0.5); toys[s].emote = null; } };
    startRound();
    const endRound = (w, why) => {
      g.wins[w]++; g.phase = 'show'; g.timer = 1.6; g.msg = why;
      const l = seats.find(s => s !== w); toyAct(toys[w], 'punch'); emote(toys[w], 'cheer', 1.4); duelFlop(world, toys[l], seats.indexOf(l), toys[w].root.position.x < 0 ? 1 : -1, 1.0);   // the loser goes floppy and tumbles (physrun.js)
      sfx(why === 'TOO SOON!' ? 'no' : 'kick'); SHAKE = 8;
      world.puffs.add(toys[l].root.position.clone().setY(1), { n: 14, col: '#fff2b0', glow: '#ffd04a', size: 0.1, spread: 2, up: 2 });
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.timer -= dt;
      const pressed = s => SEATS[s].cpu ? false : (sin(s).xp || sin(s).ap);
      if (g.phase === 'wait') {
        for (const s of seats) { const cpuJump = SEATS[s].cpu && Math.random() < 0.0015; if (pressed(s) || cpuJump) { endRound(seats.find(o => o !== s), 'TOO SOON!'); return; } }
        if (g.timer <= 0) { g.phase = 'draw'; g.drawT = 0; g.msg = 'DRAW!'; sfx('go'); SHAKE = 4; }
      } else if (g.phase === 'draw') {
        g.drawT += dt;
        for (const s of seats) if (pressed(s) || (SEATS[s].cpu && g.drawT >= g.cpuAt[s])) { endRound(s, `${Math.round(g.drawT * 1000)} ms!`); return; }
      } else if (g.phase === 'show' && g.timer <= 0) {
        const w = seats.find(s => g.wins[s] >= 2);
        if (w != null) { duelRanks(g, w, seats); return; }
        startRound();
      }
      if (g.t >= g.limit) duelRanks(g, seats.slice().sort((a, b) => g.wins[b] - g.wins[a])[0], seats);
    };
    world.tick = dt => {
      tw.position.x += dt * 1.6; tw.rotation.z -= dt * 4; tw.position.y = 0.35 + Math.abs(Math.sin(T * 5)) * 0.3; if (tw.position.x > 8) tw.position.x = -8;
      for (const s of seats) { const t = toys[s]; duelFlopTick(t, dt); toyTick(t, dt, { face: t.yaw, carry: g.phase === 'draw' || (g.phase === 'show' && g.wins[s] > 0), cheer: g.done && g.ranks && g.ranks[s] === 0 }); if (g.phase === 'wait' && !t.emote) setMood(t, 'grit'); }
    };
    g.draw = () => {
      scorePips(g, seats, g.wins, 2);
      const big = g.phase === 'draw' ? 120 : g.phase === 'show' ? 64 : 40;
      txt(g.msg, W / 2, H / 2 - 120, big, g.phase === 'draw' ? '#ff5a4d' : '#fff4e0', 'center', 10);
    };
    return g;
  },
};

// ---------- Hair Tie Tug: mash to pull your rival into the glue ----------
MINIS.tug = {
  name: 'Hair Tie Tug', kind: 'DUEL · POWER', duel: true,
  how: 'Tug-of-war with a stretchy hair tie over a puddle of glue. Mash A to pull. When HEAVE! flashes, every pull counts triple. Pull the ribbon over to your side to drag your rival into the glue. Power and Weight help.',
  controls: [['A', 'Pull (mash)']],
  create(seats) {
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 5, 11], look: [0, 0.8, 0], shadowBox: 12, sunPos: [3, 12, 7] });
    duelStage(world);
    const g = { CX: 0, CY: 0, world, t: 0, limit: 25, done: false, ranks: null, r: 0, heave: 0, nextHeave: rand(3, 5), pulls: {} };
    const side = s => seats.indexOf(s) ? 1 : -1;      // seat 0 on the left pulls toward -x
    const glue = mk(new THREE.CylinderGeometry(1.2, 1.3, 0.06, 32), mat('#f4f4ef', { r: 0.1, cc: 1, op: 0.9 }), 0, 0.03, 0, world.scene, false);
    const toys = {}, str = {};
    seats.forEach(s => {
      toys[s] = standToy(world, s, side(s) * 3.2, 0, side(s) > 0 ? -Math.PI / 2 : Math.PI / 2);
      const [sp, pw, wt] = TRAITS[SEATS[s].char] || [3, 3, 3];
      str[s] = (1 + (pw - 3) * 0.1 + (wt - 3) * 0.05) * (1 + crowdBoost(s)); g.pulls[s] = 0;
    });
    const band = mk(new THREE.CylinderGeometry(0.06, 0.06, 1, 10), mat('#2b2b33', { r: 0.6 }), 0, 0.9, 0, world.scene, false); band.rotation.z = Math.PI / 2;
    const ribbon = mk(roundedBox(0.12, 0.5, 0.3, 0.04), mat('#e8473f', { em: '#e8473f', ei: 0.3 }), 0, 0.9, 0, world.scene, false);
    for (const x of [-1.6, 1.6]) { const m = mk(new THREE.PlaneGeometry(0.08, 2), new THREE.MeshBasicMaterial({ color: '#ffd23f' }), x, 0.02, 0, world.scene, false); m.rotation.x = -Math.PI / 2; }
    g.us = seats.map(s => ({ seat: s, out: -1, alive: true }));
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.nextHeave -= dt; g.heave -= dt;
      if (g.nextHeave <= 0) { g.heave = 0.9; g.nextHeave = rand(3, 5); sfx('event'); }
      for (const s of seats) {
        let n = 0;
        if (SEATS[s].cpu) { g.pulls[s] += dt * rand(6.5, 9.5) * (g.heave > 0 && Math.random() < 0.85 ? 1.3 : 1); n = Math.floor(g.pulls[s]); g.pulls[s] -= n; }
        else { const i = sin(s); n = (i.ap ? 1 : 0) + (i.xp ? 1 : 0); }
        if (n) { g.r += side(s) * n * 0.055 * str[s] * (g.heave > 0 ? 3 : 1); toySquash(toys[s], 0.3); }
      }
      const lose = g.r <= -1.6 ? seats[1] : g.r >= 1.6 ? seats[0] : null;
      if (lose != null || g.t >= g.limit) {
        const l = lose != null ? lose : (g.r < 0 ? seats[1] : seats[0]), w = seats.find(s => s !== l);
        duelFlop(world, toys[l], seats.indexOf(l), -side(l), 2.5); toys[l].stuck = true; emote(toys[w], 'cheer', 2); sfx('fall'); SHAKE = 10;
        duelRanks(g, w, seats);
      }
    };
    world.tick = dt => {
      for (const s of seats) {
        const t = toys[s], x = side(s) * 3.2 + g.r;
        t.root.position.x = lerp(t.root.position.x, t.stuck ? side(s) * 0.6 + g.r * 0.2 : x, 0.2);
        duelFlopTick(t, dt); toyTick(t, dt, { face: t.yaw, carry: true, moving: g.heave > 0, speed: 0.6 });
        if (!t.stuck) t.wob.rotation.x -= 0.35 + (g.heave > 0 ? 0.15 : 0);
        setMood(t, t.stuck ? 'shock' : 'grit');
      }
      const a = toys[seats[0]].root.position.x + 0.6, b = toys[seats[1]].root.position.x - 0.6;
      band.position.x = (a + b) / 2; band.scale.y = Math.max(0.1, b - a); ribbon.position.x = g.r;
      ribbon.material.emissiveIntensity = g.heave > 0 ? 1.5 : 0.3;
    };
    g.draw = () => {
      seats.forEach((s, i) => txt(`P${s + 1}`, W / 2 + (i ? 1 : -1) * 380, 120, 30, COLORS[s], 'center', 6));
      if (g.heave > 0) txt('HEAVE!', W / 2, 150, 70 + Math.sin(T * 30) * 6, '#ffd23f', 'center', 10);
      else txt('MASH A!', W / 2, 140, 30, '#fff4e0', 'center', 6);
    };
    return g;
  },
};

// ---------- Pencil Fencing: knock your rival off a pencil, best of 3 ----------
MINIS.fence = {
  name: 'Pencil Fencing', kind: 'DUEL · FIGHT', duel: true,
  how: 'Fight on top of a giant pencil laid across two books. Punch, grab, dash and use your special to knock your rival off. Hang on to the edge if you slip! First to win 2 rounds.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dash']],
  create(seats) {
    const FW = 980, FH = 150, CX = 640, CY = 400;
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 9.5, 9.5], look: [0, 0.4, 0.4], shadowBox: 14, sunPos: [4, 14, 8] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 75, done: false, ranks: null, us: [], wins: {}, pause: 0, roundT: 0 };
    world.scene.add(floorPlane(100, 100, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [10, 10]), -6));
    const pencil = new THREE.Group(); world.scene.add(pencil);
    const L = FW * S3, R = FH * S3 / 2;
    mk(new THREE.CylinderGeometry(R * 1.05, R * 1.05, L, 6), mat('#f2c533', { r: 0.4, cc: 0.6, flat: true }), 0, -R, 0, pencil).rotation.z = Math.PI / 2;
    mk(new THREE.ConeGeometry(R * 1.05, 1.6, 6), mat('#e8c49a', { r: 0.8, flat: true }), L / 2 + 0.8, -R, 0, pencil).rotation.z = -Math.PI / 2;
    mk(new THREE.CylinderGeometry(R * 1.07, R * 1.07, 0.7, 16), mat('#c9ccd1', { m: 0.9, r: 0.3 }), -L / 2 - 0.35, -R, 0, pencil).rotation.z = Math.PI / 2;
    mk(new THREE.CylinderGeometry(R * 1.05, R * 1.05, 0.8, 16), mat('#f08aa0', { r: 0.7 }), -L / 2 - 1.1, -R, 0, pencil).rotation.z = Math.PI / 2;
    for (const x of [-L * 0.32, L * 0.32]) mk(roundedBox(2.2, 3.0, 3.2, 0.1), mat(pick(['#c8423a', '#3d6fc0', '#3f9a55']), { r: 0.6, cc: 0.2 }), x, -R * 2 - 1.5, 0, world.scene);
    seats.forEach((s, i) => { g.wins[s] = 0; g.us.push(makeRunner(s, CX + (i ? 1 : -1) * 300, CY)); });
    addToys(g);
    g.edgeDist = u => Math.min(FW / 2 - Math.abs(u.x - CX), FH / 2 - Math.abs(u.y - CY));
    const reset = () => {
      g.us.forEach((u, i) => { Object.assign(u, { x: CX + (i ? 1 : -1) * 300, y: CY, mvx: 0, mvy: 0, kx: 0, ky: 0, z: 0, vz: 0, stun: 0, out: -1, falling: 0, alive: true, hang: 0, heldBy: null, holding: null, face: [i ? -1 : 1, 0] }); if (u.toy && u.toy.rag) snapRag(u.toy.rag, u.toy.root.position.clone().setY(0.9)); });
      g.roundT = 0; sfx('go');
    };
    const edge = (x, y) => Math.abs(y - CY) > FH / 2 - 40 ? [0, Math.sign(y - CY) || 1] : [Math.sign(x - CX) || 1, 0];
    const ai = u => {
      if (aiGrabLogic(g, u, edge, v => Math.abs(v.y - CY) > FH / 2 - 50 || Math.abs(v.x - CX) > FW / 2 - 120 || v.dizzy > 0)) return;
      const f = chaseNearest(g, u); if (f && Math.random() < 0.05 && Math.hypot(f.x - u.x, f.y - u.y) < 150) u.ai.dash = true;
      u.ai.dy += (CY - u.y) / 60;
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      if (g.pause > 0) { g.pause -= dt; for (const u of g.us) if (u.falling) u.falling += dt; if (g.pause <= 0) reset(); return; }
      g.roundT += dt;
      stepRunners(g, dt, ai, { grab: true, maxV: 250 });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; if (u.falling > 1.1) u.alive = false; continue; }
        if (u.heldBy || u.z > 0 || u.hang > 0) continue;
        if (Math.abs(u.x - CX) > FW / 2 + 6 || Math.abs(u.y - CY) > FH / 2 + 6) ringOut(g, u, 0.5);
      }
      const outs = g.us.filter(u => u.out >= 0);
      const timeUp = g.roundT > 30;
      if (outs.length || timeUp) {
        const loser = outs.length ? outs[0] : g.us.slice().sort((a, b) => Math.abs(b.x - CX) - Math.abs(a.x - CX))[0];
        const w = g.us.find(u => u !== loser);
        g.wins[w.seat]++; popText(g, w, 'ROUND!', COLORS[w.seat]); if (w.toy) emote(w.toy, 'cheer', 1.4);
        if (g.wins[w.seat] >= 2 || g.t >= g.limit) { duelRanks(g, w.seat, seats); return; }
        g.pause = 1.6;
      }
    };
    world.tick = dt => { for (const u of g.us) syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 9 : 0); };
    g.draw = () => { drawLabels(g); scorePips(g, seats, g.wins, 2); };
    return g;
  },
};

// ---------- Hot Battery: tag your rival before it zaps you, best of 3 ----------
MINIS.potato = {
  name: 'Hot Battery', kind: 'DUEL · TAG', duel: true,
  how: 'A sparking 9-volt battery is about to go off! Whoever holds it runs a little faster: touch your rival to pass it on. When the sparks go wild it ZAPS whoever is holding it. First to win 2 rounds.',
  controls: [['stick', 'Run'], ['A', 'Dash'], ['RB', 'Special']],
  create(seats) {
    const FW = 860, FH = 560, CX = 640, CY = 400, FX = CX - FW / 2, FY = CY - FH / 2;
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 13, 10.5], look: [0, 0, 0.6], shadowBox: 14, sunPos: [5, 15, 8] });
    const g = { CX, CY, world, t: 0, limit: 70, done: false, ranks: null, us: [], wins: {}, pause: 0, fuse: 0, fuse0: 1, holder: null, noTag: 0 };
    world.scene.add(floorPlane(FW * S3, FH * S3, linerTexA()));
    world.scene.add(floorPlane(100, 100, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [10, 10]), -0.05));
    woodWalls(world, FW * S3, FH * S3, 0.9);
    seats.forEach((s, i) => { g.wins[s] = 0; g.us.push(makeRunner(s, CX + (i ? 1 : -1) * 250, CY)); });
    addToys(g);
    addCover(g, [['spool', CX - 150, CY - 110, 42], ['box', CX + 160, CY + 100, 44]]);
    addPhysProps(g, { kinds: ['marble', 'button'], n: 7, y: 0, ...rectProps(CX, CY, FW / 2, FH / 2) });
    const bat = new THREE.Group(); world.scene.add(bat);
    mk(roundedBox(0.55, 0.8, 0.35, 0.06), mat('#1c1c22', { cc: 1, r: 0.25 }), 0, 0, 0, bat); mk(roundedBox(0.56, 0.3, 0.36, 0.05), mat('#e0a12a', { cc: 1, r: 0.25 }), 0, 0.2, 0, bat);
    for (const x of [-0.13, 0.13]) mk(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 12), mat('#c9ccd1', { m: 1 }), x, 0.46, 0, bat);
    const reset = () => {
      g.us.forEach((u, i) => Object.assign(u, { x: CX + (i ? 1 : -1) * 250, y: CY, mvx: 0, mvy: 0, kx: 0, ky: 0, z: 0, vz: 0, stun: 0, out: -1, falling: 0, face: [i ? -1 : 1, 0], frozen: 0 }));
      g.holder = pick(g.us); g.fuse0 = g.fuse = rand(7, 11); g.noTag = 1; sfx('go');
    };
    reset();
    const ai = u => {
      const o = g.us.find(v => v !== u), dx = o.x - u.x, dy = o.y - u.y, d = Math.hypot(dx, dy) || 1;
      if (g.holder === u) { u.ai.dx = dx / d; u.ai.dy = dy / d; if (d < 160 && Math.random() < 0.15) { u.face = [dx / d, dy / d]; u.ai.dash = true; } }
      else { let ax = -dx / d, ay = -dy / d; ax += (CX - u.x) / 420; ay += (CY - u.y) / 300; const m = Math.hypot(ax, ay) || 1; u.ai.dx = ax / m; u.ai.dy = ay / m; if (d < 110 && Math.random() < 0.1) u.ai.dash = true; }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) reset(); return; }
      g.fuse -= dt; g.noTag -= dt;
      for (const u of g.us) u.spdBase = u.spdBase || u.spd, u.spd = u.spdBase * (g.holder === u ? 1.1 : 1);
      stepRunners(g, dt, ai, { noPunch: true, dash: 460 });
      for (const u of g.us) { u.x = clamp(u.x, FX + u.vr, FX + FW - u.vr); u.y = clamp(u.y, FY + u.vr, FY + FH - u.vr); }
      const [a, b] = g.us;
      if (g.noTag <= 0 && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + 8) {
        const from = g.holder, to = g.us.find(u => u !== from); g.holder = to; g.noTag = 0.7;
        popText(g, to, 'TAG!', '#ffcf3a'); sfx('sel'); if (to.toy) emote(to.toy, 'gasp', 0.6); if (from.toy) emote(from.toy, 'taunt', 0.8);
      }
      if (g.fuse <= 0) {
        const l = g.holder, w = g.us.find(u => u !== l);
        l.stun = 1.4; l.knock = [rand(-1, 1), rand(-1, 1)]; popText(g, l, 'ZAPPED!', '#fff6a0'); sfx('event'); SHAKE = 14; slowmo(0.4);
        world.puffs.add(new THREE.Vector3((l.x - CX) * S3, 1, (l.y - CY) * S3), { n: 24, col: '#fff6a0', glow: '#ffe020', size: 0.12, spread: 3, up: 3 });
        g.wins[w.seat]++; if (w.toy) emote(w.toy, 'cheer', 1.4);
        if (g.wins[w.seat] >= 2 || g.t >= g.limit) { duelRanks(g, w.seat, seats); return; }
        g.pause = 2.0; g.holder = null;
      }
    };
    world.tick = dt => {
      for (const u of g.us) syncToy(g, u, dt, 0, { mood: g.holder === u ? 'shock' : null });
      bat.visible = !!g.holder;
      if (g.holder && g.holder.toy) {
        const p = g.holder.toy.root.position, k = 1 - g.fuse / g.fuse0;
        bat.position.set(p.x + Math.sin(T * 40) * 0.03 * k, p.y + 2.3, p.z); bat.rotation.z = Math.sin(T * 30) * 0.15 * k;
        if (Math.random() < 0.15 + k * 0.7) world.puffs.add(bat.position.clone().setY(bat.position.y + 0.5), { n: 2 + Math.floor(k * 4), col: '#fff6a0', glow: '#ffd020', size: 0.06, spread: 1 + k * 2, up: 2, life: 0.4 });
      }
    };
    g.draw = () => {
      drawLabels(g); scorePips(g, seats, g.wins, 2);
      if (g.holder && g.fuse / g.fuse0 < 0.3) txt('IT\'S GONNA BLOW!', W / 2, 140, 30 + Math.sin(T * 20) * 3, '#ff5a4d', 'center', 6);
    };
    return g;
  },
};

// duels: mostly the 1-on-1 games, sometimes any other minigame. A shuffled bag means no repeats until most have been played.
function bagPick(name, list) {
  const B = (window.__bags = window.__bags || {});
  if (!B[name] || !B[name].length) { B[name] = shuffle(list.slice()); if (B[name + '_last'] && B[name].length > 1 && B[name][B[name].length - 1] === B[name + '_last']) B[name].unshift(B[name].pop()); }
  const id = B[name].pop(); B[name + '_last'] = id; return id;
}
function pickDuelGame() { return Math.random() < 0.7 ? bagPick('duel', DUEL_IDS) : bagPick('round', MINI_IDS); }
