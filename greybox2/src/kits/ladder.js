/* LADDER: crews hold turfs, and she takes them in order. Each turf has a banner in its crew's colour, a boss and a
   few of the crew; only the next turf's crew is out. Every boss has one signature move he uses once a fight when she
   gets close (stiff arm, spin, sand toss, ground slam, bull charge). Beat the boss and the turf is hers: her colour
   on the banner, a reward, and his move is hers too (the quick wheel, the . key or the Move button; it recharges).
   Take every turf and the bosses come back together for one last fight at the first turf.
     { "type": "turfs", "at": [x, z], "rungs": 5, "radius": 22, "seed": 1 }   turfs round a point, or
     { "type": "turfs", "turfs": [{ "at": [x, z], "crew": "Rust Hounds", "move": "slam", "color": "#c05030", "foes": 3 }] }
   Saved with the game. Kit: turfs() -> { next, taken, moves, final }, ladderTake(i) (tests), useMove(name), ladderMoves().
   Events: turfTaken (i, crew), moveTaken (name), ladderDone. */
GB.module('ladder', { needs: ['character', 'motion', 'render', 'hero', 'ui', 'input', 'level'], uses: ['enemies', 'health', 'missions', 'wheel', 'particles', 'sound', 'camera', 'economy', 'post'] }, (gb) => {
  const M = gb.motion, { scene } = gb.render;
  const MOVES = {
    stiffarm: { label: 'Stiff arm', icon: '✋', says: 'shoves one foe flying' }, spin: { label: 'Spin move', icon: '🌀', says: 'spins round a foe and leaves them stumbling' },
    sand: { label: 'Sand toss', icon: '✨', says: 'blinds and slows a foe' }, slam: { label: 'Ground slam', icon: '💥', says: 'knocks back everyone close' },
    charge: { label: 'Bull charge', icon: '🐂', says: 'dashes into a foe' }
  };
  const ADJ = ['Rust', 'Night', 'Iron', 'Salt', 'Ash', 'Neon', 'Stone', 'Gutter', 'High', 'Red'], NOUN = ['Hounds', 'Owls', 'Kings', 'Line', 'Tide', 'Yard', 'Wolves', 'Crows', 'Saints', 'Rats'];
  const COLORS = ['#ffc938', '#5ad1ff', '#c8d0d8', '#2fd07a', '#ff6a1a', '#5aa8ff', '#d0705a', '#b36bff'], MINE = '#ff3b6b';
  const LD = { turfs: [], next: 0, taken: [], moves: [], final: null, cool: 0, slow: new Map(), fight: new Map() };
  const sfx = (n, k, p) => { if (gb.sound) gb.sound.sfx(n, k, p); };
  const fx = (k, x, y, z, n, o) => { if (gb.particles) gb.particles.emit(k, x, y, z, n, o); };
  // ---- banners
  function bannerTex(text, col) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
    g.fillStyle = col; g.fillRect(0, 0, 256, 128); g.fillStyle = '#111'; g.fillRect(0, 100, 256, 28);
    g.font = 'bold 30px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#111'; g.fillText(text.toUpperCase().slice(0, 14), 128, 52);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function banner(F) {
    const g = new T.Group(), y = gb.level.base ? gb.level.base(F.x, F.z) : 0; g.position.set(F.x, y, F.z);
    const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 4, 8), new T.MeshStandardMaterial({ color: 0x333333 })); pole.position.y = 2; g.add(pole);
    const flag = new T.Mesh(new T.PlaneGeometry(1.8, 0.9), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.8 })); flag.position.set(0.95, 3.4, 0); g.add(flag);
    g.traverse((o) => { o.userData.noBatch = true; }); scene.add(g); F.g = g; F.flag = flag; paint(F);
  }
  function paint(F) { const mine = LD.taken.includes(F.i); if (F.flag.material.map) F.flag.material.map.dispose(); F.flag.material.map = bannerTex(mine ? 'Yours' : F.crew, mine ? MINE : F.color); F.flag.material.needsUpdate = true; }
  // ---- the crews
  function spawnCrew(F, final) {
    const out = [], at = (dx, dz) => [F.x + dx, 0, F.z + dz];
    const bosses = final ? LD.turfs : [F];
    bosses.forEach((B, k) => {
      const a = final ? (k / bosses.length) * Math.PI * 2 : 0, r = final ? 2.5 : 0;
      const sp = { type: 'enemy', kind: 'brute', name: 'boss', at: at(Math.cos(a) * r, Math.sin(a) * r + 1), group: 'turf' + F.i, override: { health: final ? 180 : 90 + 20 * F.i, damage: final ? 22 : 14 + 3 * F.i, windup: final ? 0.7 : 0.9 - 0.05 * F.i, height: 2.3, build: 1.5, colors: { spine: parseInt(B.color.slice(1), 16) } } }, c = gb.place(sp, { record: false });
      if (c && c.state) { c.turfBoss = { move: B.move, turf: B.i, final: !!final }; c.turfSpec = sp; out.push(c); }
    });
    if (!final) for (let k = 0; k < F.foes; k++) { const a = (k / F.foes) * Math.PI * 2 + 0.5, sp = { type: 'enemy', kind: 'grunt', at: at(Math.cos(a) * 3.5, Math.sin(a) * 3.5), group: 'turf' + F.i }, c = gb.place(sp, { record: false }); if (c && c.state) { c.turfSpec = sp; out.push(c); } }
    F.crewChars = out;
  }
  function clearCrew(F) { for (const c of F.crewChars || []) if (c.turfSpec) gb.unplace(c.turfSpec); F.crewChars = []; }
  function activate() {
    for (const F of LD.turfs) if (F.crewChars && F.crewChars.length && !LD.taken.includes(F.i)) clearCrew(F);
    const nx = LD.turfs.find((F) => !LD.taken.includes(F.i));
    LD.next = nx ? nx.i : LD.turfs.length;
    if (nx) { spawnCrew(nx, false); return; }
    if (LD.turfs.length && !LD.final) { LD.final = { done: false }; spawnCrew(LD.turfs[0], true); gb.ui.toast('Every boss is waiting at the first turf'); }
  }
  function take(i) {
    const F = LD.turfs[i]; if (!F || LD.taken.includes(i)) return false;
    LD.taken.push(i); paint(F); F.clearT = 2;   // the rest of the crew scatter
    if (!LD.moves.includes(F.move)) { LD.moves.push(F.move); gb.emit('moveTaken', F.move); }
    gb.ui.toast('The ' + F.crew + ' turf is yours. You took their move: ' + MOVES[F.move].label);
    if (gb.economy && gb.kit.earn) gb.kit.earn(50 + 25 * LD.taken.length);
    fx('sparkle', F.x, 3.4, F.z, 30); sfx('ring', 1, { x: F.x, y: 2, z: F.z });
    gb.emit('turfTaken', i, F.crew);
    activate(); return true;
  }
  gb.on('died', (c) => {
    if (!c || !c.turfBoss) return;
    const B = c.turfBoss;
    if (B.final) { const left = LD.turfs[0].crewChars.filter((q) => q.turfBoss && !q.off && !(q.hp && q.hp.dead)); if (!left.length && !LD.final.done) { LD.final.done = true; gb.ui.toast('Every turf is yours'); gb.emit('ladderDone'); } return; }
    take(B.turf);
  });
  // ---- the moves (a: the one doing it, v: the one it is done to)
  function doMove(k, a, v) {
    const P = a.state.pos, Q = v ? v.state.pos : null, dx = Q ? Q.x - P.x : Math.sin(a.state.yaw), dz = Q ? Q.z - P.z : Math.cos(a.state.yaw), L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    a.state.yaw = Math.atan2(ux, uz);
    if (k === 'stiffarm' && v) { M.knock(v, ux, uz, true); sfx('thunk', 1, Q); }
    else if (k === 'spin' && v) { const sd = Math.random() < 0.5 ? -1 : 1; a.state.pos.x += -uz * 1.1 * sd; a.state.pos.z += ux * 1.1 * sd; M.collideWalls(a.state, 0.3, M.bodyH(a), M.tuneFor(a).step); M.stumble(v, 'push', -uz * sd, ux * sd, 1.5); sfx('whoosh', 1, P); fx('dust', P.x, P.y + 0.1, P.z, 8); }
    else if (k === 'sand' && v) { LD.slow.set(v, 1.6); fx('dust', P.x + ux * 0.5, P.y + 1.2, P.z + uz * 0.5, 16, { vx: ux * 4, vz: uz * 4, c0: [0.9, 0.8, 0.5] }); sfx('whoosh', 0.8, P); if (v === gb.hero.hero && gb.post && gb.kit.postFlash) gb.kit.postFlash('#d8c890', 0.6); }
    else if (k === 'slam') { for (const o of gb.character.ALL) { if (o === a || o.off || !o.state || (a.player >= 0 ? o.player >= 0 : o.player < 0)) continue; const ox = o.state.pos.x - P.x, oz = o.state.pos.z - P.z, d = Math.hypot(ox, oz); if (d < 3 && d > 0.01) M.knock(o, ox / d, oz / d, d < 1.8); } fx('dust', P.x, P.y + 0.1, P.z, 24, { spread: 1.5 }); if (gb.camera) gb.camera.shake(0.3); sfx('thunk', 1.2, P); }
    else if (k === 'charge' && v) { const d = Math.max(0, L - 1); a.state.pos.x += ux * d; a.state.pos.z += uz * d; M.collideWalls(a.state, 0.3, M.bodyH(a), M.tuneFor(a).step); M.knock(v, ux, uz, true); fx('dust', P.x, P.y + 0.1, P.z, 12); sfx('thunk', 1, Q); }
    else return false;
    if (v && gb.health && v.hp !== undefined) gb.health.damage(v, k === 'slam' ? 0 : 8, a);
    gb.character.say(a, MOVES[k].label + '!', 1.2);
    return true;
  }
  M.hook('speed', (c, v) => (LD.slow.has(c) ? v * 0.4 : v));
  gb.phase('think', (dt) => {
    for (const [c, t] of LD.slow) { if (t - dt <= 0) LD.slow.delete(c); else LD.slow.set(c, t - dt); }
    LD.cool = Math.max(0, LD.cool - dt);
    for (const F of LD.turfs) if (F.clearT > 0 && (F.clearT -= dt) <= 0) { for (const c of F.crewChars || []) if (!c.off && c.state) fx('puff', c.state.pos.x, c.state.pos.y + 1, c.state.pos.z, 6); clearCrew(F); }
    const h = gb.hero.hero; if (!h || !h.state) return;
    for (const c of gb.character.ALL) {   // a boss uses his move once a fight
      if (!c.turfBoss || c.off || (c.hp && c.hp.dead)) continue;
      const d = c.state.pos.distanceTo(h.state.pos), F = LD.fight.get(c) || { used: false };
      if (d > 15) F.used = false;
      if (!F.used && d < 1.9 && c.enemy && c.enemy.mode === 'alert') { F.used = true; if (Math.random() < 0.7) doMove(c.turfBoss.move, c, h); }
      LD.fight.set(c, F);
    }
  });
  function useMove(k) {
    const h = gb.hero.hero; k = k || LD.moves[LD.moves.length - 1];
    if (!h || !LD.moves.includes(k) || LD.cool > 0) return false;
    let best = null, bd = k === 'charge' ? 6 : 2.2;
    for (const o of gb.character.ALL) { if (o === h || o.off || !o.state || o.player >= 0 || o.villager || (o.hp && o.hp.dead)) continue; const d = o.state.pos.distanceTo(h.state.pos); if (d < bd) { bd = d; best = o; } }
    if (!best && k !== 'slam') { gb.ui.toast('Nobody close enough'); return false; }
    doMove(k, h, best); LD.cool = 6; return true;
  }
  gb.input.action('bossMove', { keys: ['Period'], when: () => LD.moves.length > 0, touch: { label: 'Move', when: () => LD.moves.length > 0 } });
  gb.phase('input', () => { const p = gb.input.player(0); if (p && p.consume && p.consume('bossMove')) useMove(); });
  if (gb.kit.wheelAdd) for (const k of Object.keys(MOVES)) gb.kit.wheelAdd(MOVES[k].label, () => useMove(k), { icon: MOVES[k].icon, when: () => LD.moves.includes(k) });
  // ---- the thing
  gb.thing('turfs', { label: 'Turf ladder', place: (s) => {
    let seed = s.seed || 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const at = s.at || [0, 0], cx = at[0], cz = at[at.length - 1], n = s.turfs ? s.turfs.length : (s.rungs || 5), R = s.radius || 22, keys = Object.keys(MOVES);
    for (let i = 0; i < n; i++) {
      const q = (s.turfs && s.turfs[i]) || {}, a = (i / n) * Math.PI * 2 + rnd() * 0.4, p = q.at || [cx + Math.cos(a) * R, cz + Math.sin(a) * R];
      const F = { i: LD.turfs.length, x: p[0], z: p[p.length - 1], crew: q.crew || ADJ[Math.floor(rnd() * ADJ.length)] + ' ' + NOUN[Math.floor(rnd() * NOUN.length)], move: q.move && MOVES[q.move] ? q.move : keys[i % keys.length], color: q.color || COLORS[i % COLORS.length], foes: q.foes != null ? q.foes : Math.min(5, 1 + i) };
      LD.turfs.push(F); banner(F);
    }
    setTimeout(() => activate(), 0); return { s };
  }, remove: () => { for (const F of LD.turfs) { clearCrew(F); scene.remove(F.g); } LD.turfs.length = 0; LD.taken.length = 0; } });
  // ---- saved with the game
  gb.on('saving', () => { if (gb.missions && LD.turfs.length) gb.missions.SAVE.data.ladder = { taken: LD.taken.slice(), moves: LD.moves.slice(), final: !!(LD.final && LD.final.done) }; });
  gb.on('load', () => {
    const d = gb.missions && gb.missions.SAVE.data.ladder; if (!d || !LD.turfs.length) return;
    for (const F of LD.turfs) clearCrew(F);
    LD.taken = d.taken.slice(); LD.moves = d.moves.slice(); LD.final = d.final ? { done: true } : null;
    for (const F of LD.turfs) paint(F);
    if (!d.final) activate();
  });
  return { LD, MOVES, doMove, kit: { turfs: () => ({ next: LD.next, taken: LD.taken.slice(), moves: LD.moves.slice(), turfs: LD.turfs.map((F) => ({ crew: F.crew, move: F.move, crewOut: (F.crewChars || []).filter((c) => !c.off).length })), final: LD.final }),
    ladderTake: (i) => take(i), useMove: (k) => useMove(k), ladderMoves: () => Object.keys(MOVES), bossMove: (c, k, v) => doMove(k, c, v || gb.hero.hero) } };
});
