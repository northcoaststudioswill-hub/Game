// ---- v4.12 the ending show: the winner escapes the drawer, then a recap of the game's best moments ----
// 1. THE ESCAPE: the drawer slides open, light pours in, and the winner springs up and out onto the desk while
//    everyone else waves from inside. 2. THE AWARDS: four cards for the standouts of this game.
// 3. THE TAPE: the best knock-offs from every minigame this game. A skips each part; then the results screen.

// every record call during a game is also tallied per seat for this game (CPUs too), for the awards
function gameTally(seat, key, n) {
  if (!G || !G.players) return;
  const T2 = G.tally || (G.tally = {}); const t = T2[seat] || (T2[seat] = {}); t[key] = (t[key] || 0) + n;
}
// keep the best clips from each minigame for the end of the game
function finaleKeepClips(g, name) {
  if (!G || !G.players || !g.highlights || !g.highlights.length) return;
  G.reel = (G.reel || []).concat(g.highlights.map(h => ({ ...h, mini: name }))).slice(-5);
}

// the awards: who stood out, with the number that proves it
function finaleAwards(standings) {
  const T2 = G.tally || {}, v = (p, k) => (T2[p.seat] || {})[k] || 0;
  const cands = [
    { title: 'MINIGAME CHAMP', note: 'minigames won', val: p => p.stats.won, col: '#ffd24a' },
    { title: 'KNOCKOUT KING', note: 'toys knocked out', val: p => v(p, 'kos') + v(p, 'knockoffs'), col: '#ff6b5a' },
    { title: 'HEAVY HITTER', note: 'hits landed', val: p => v(p, 'hits'), col: '#ff9a2e' },
    { title: 'TOY TOSSER', note: 'toys thrown', val: p => v(p, 'throws'), col: '#7dd3ff' },
    { title: 'LANDLORD', note: 'coins of rent collected', val: p => v(p, 'rentEarned'), col: '#45cf98' },
    { title: 'HIGH ROLLER', note: 'bets won', val: p => v(p, 'betsWon'), col: '#c49bff' },
    { title: 'DUEL MASTER', note: 'duels won', val: p => v(p, 'duelsWon'), col: '#ff7fab' },
    { title: 'COIN HOARDER', note: 'coins at the end', val: p => p.coins, col: '#ffcf3a' },
    { title: 'MOST LOVED', note: 'fans at the end', val: p => p.fans, col: '#ff7fab' },
  ];
  const out = [], used = new Map();
  for (const c of cands) {
    const best = standings.slice().sort((a, b) => c.val(b) - c.val(a))[0], n = c.val(best);
    const tie = standings.filter(p => c.val(p) === n).length > 1;
    if (n <= 0 || tie) continue;
    if ((used.get(best.seat) || 0) >= 2) continue;            // spread the awards around
    used.set(best.seat, (used.get(best.seat) || 0) + 1); out.push({ ...c, p: best, n });
    if (out.length >= 4) break;
  }
  return out;
}

function finaleShow(winner) {
  return new Promise(res => {
    if (TEST && !Q.has('finale') && !Q.has('findemo')) { res(); return; }
    window.__finStart = T;
    const standings = G.players.slice().sort((a, b) => (b === winner) - (a === winner) || b.fans - a.fans || b.coins - a.coins);
    const awards = finaleAwards(standings);
    const tape = { highlights: G.reel || [] }, tapeLen = reelDuration(tape);
    // --- the scene: a drawer seen from the front, on a desk, with a lamp above
    const w = makeWorld({ bg: '#1a0f08', camPos: [0, 2.6, 9.5], look: [0, 1.6, 0], fov: 42, shadowBox: 10, sunPos: [2, 12, 6], sun: 0.6, hemi: 0.3 });
    addRoom(w, 'warm');
    const wood = mat('#8a5a32', { r: 0.45, cc: 0.4, map: woodTex('#8a5a32', 'rgba(50,25,10,0.35)', [3, 1]) });
    const dark = mat('#5a3a22', { r: 0.6, map: woodTex('#5a3a22', 'rgba(30,15,5,0.4)', [2, 1]) });
    mk(roundedBox(16, 0.4, 7, 0.1), wood, 0, 2.6, -2.5, w.scene);                                // the desk top the winner lands on
    mk(roundedBox(16, 2.6, 0.3, 0.05), dark, 0, 1.3, 1.0, w.scene);                              // the desk's front, the drawer sits in it
    const drawer = new THREE.Group(); w.scene.add(drawer);
    mk(roundedBox(6.4, 0.2, 3.6, 0.05), wood, 0, 0.1, -1.6, drawer);                             // its floor
    for (const sx of [-1, 1]) mk(roundedBox(0.2, 1.6, 3.6, 0.05), wood, sx * 3.1, 0.8, -1.6, drawer);
    mk(roundedBox(6.4, 1.6, 0.2, 0.05), wood, 0, 0.8, -3.3, drawer);
    mk(roundedBox(6.8, 1.9, 0.25, 0.06), mat('#c98a4a', { r: 0.4, cc: 0.6 }), 0, 0.95, 0.15, drawer);   // the front panel
    mk(new THREE.TorusGeometry(0.35, 0.07, 8, 20, Math.PI), mat('#e0c070', { m: 0.9, r: 0.3 }), 0, 1.15, 0.33, drawer).rotation.z = Math.PI;
    for (let k = 0; k < 9; k++) mk(GEO.sphere, mat(pick(['#e8473f', '#3d7be0', '#3fb35a', '#f2c230', '#c9ccd1'])), rand(-2.6, 2.6), 0.3, rand(-3, -0.4), drawer).scale.setScalar(rand(0.12, 0.25));   // junk
    const beam = new THREE.SpotLight('#fff0c0', 0, 20, 0.5, 0.6, 1.2); beam.position.set(0, 9, 1); beam.target.position.set(0, 0, -1.5); w.scene.add(beam); w.scene.add(beam.target);
    // the toys: the winner in the middle, everyone else around it
    const toys = standings.map((q, i) => {
      const t = makeToy(q.char, SEATS[q.seat].look); t.root.scale.setScalar(i ? 0.8 : 0.95); drawer.add(t.root);
      t.root.position.set(i ? [-2, 2, 0.9][i - 1] || 0 : 0, 0.2, i ? -2.2 + (i % 2) * 0.4 : -1.4); t.q = q; return t;
    });
    const W0 = toys[0];
    let t = 0, phase = 0, pt = 0, launched = false, landed = false;
    const fly = { p0: new THREE.Vector3(), t: 0 };
    w.tick = dt => {
      // the drawer slides open, then the light comes in
      const open = clamp((t - 0.4) / 1.4, 0, 1), e = 1 - Math.pow(1 - open, 3);
      drawer.position.z = e * 3.4;
      beam.intensity = 140 * clamp((t - 1.2) / 0.8, 0, 1);
      // the winner: crouch, spring, arc up and out onto the desk, cheer
      if (t > 2.3 && !launched) { launched = true; W0.root.getWorldPosition(fly.p0); w.scene.attach(W0.root); sfx('whoosh'); toySquash(W0, -1.4); }
      if (launched && !landed) {
        fly.t += dt; const k = Math.min(1, fly.t / 1.1);
        W0.root.position.set(fly.p0.x, fly.p0.y + (2.7 - fly.p0.y) * k + Math.sin(k * Math.PI) * 3.2, lerp(fly.p0.z, -1.2, k));
        W0.root.rotation.x = -k * Math.PI * 2;
        if (k >= 1) { landed = true; W0.root.rotation.x = 0; toySquash(W0, 1.6); SHAKE = 10; sfx('win'); crowd('cheer');
          for (const c of ['#ff5d8f', '#ffd24a', '#7dff8a', '#8ab4ff', '#ffffff']) w.puffs.add(new THREE.Vector3(0, 3.4, -1.2), { n: 18, col: c, glow: c, size: 0.09, spread: 5, up: 4, life: 2.2 }); }
      }
      if (landed && Math.random() < 0.12) { const c = pick(['#ff5d8f', '#ffd24a', '#7dff8a', '#8ab4ff']); w.puffs.add(new THREE.Vector3(rand(-3, 3), 6, rand(-2, 0)), { n: 3, col: c, glow: c, size: 0.08, spread: 1.5, up: -0.5, life: 2.5 }); }
      toys.forEach((tt, i) => {
        if (i === 0) { setMood(tt, launched ? 'big' : 'grit'); toyTick(tt, dt, { face: 0, cheer: landed, dance: landed && t > 4.2 ? DANCE[tt.id] : null, carry: !launched && t > 1.8 }); return; }
        setMood(tt, landed ? (i === 1 ? 'grit' : 'happy') : 'shock');
        toyTick(tt, dt, { face: Math.sin(T + i) * 0.3, cheer: landed && i !== 1, look: [0, 0.6] });
      });
      // camera: in on the drawer, then up with the winner
      // camera: looking down into the opening drawer, then it follows the winner up onto the desk
      const up = landed ? 1 : launched ? clamp(fly.t / 1.1, 0, 1) : 0, cu = up * up * (3 - 2 * up);
      w.cam.pos.set(Math.sin(t * 0.25) * 1.0, lerp(4.6 + e * 0.8, 5.0, cu), lerp(9.8 - e * 0.6, 6.6, cu));
      w.cam.look.set(0, lerp(1.0 - e * 0.3, 3.3, cu), lerp(0, -1.2, cu) + e * 1.4 * (1 - cu));
    };
    const prevWorld = WORLD; setWorld(w); playMusic('title');
    const ESC = 6.2, AW = 1.4 + awards.length * 1.3 + 1.2;
    const next = () => { phase++; pt = 0; if (phase === 2 && !tape.highlights.length) phase = 3; if (phase >= 3) { res(); } };
    scene = {
      update(dt) {
        t += dt; pt += dt;
        if (anyHumanPressed('ap') && pt > 0.6) next();
        else if (phase === 0 && pt > ESC) next();
        else if (phase === 1 && pt > AW) next();
        else if (phase === 2 && pt > tapeLen + 2.3) next();
        if (TEST && t > 0.6 && Q.get('finale') !== 'show' && !Q.has('findemo')) { window.__finale = { awards: awards.map(a => [a.title, a.p.char, a.n]), clips: tape.highlights.length }; res(); }
      },
      draw() {
        if (phase === 0) {
          if (t > 2.6) { const k = clamp((t - 2.6) / 0.4, 0, 1); ctx.save(); ctx.globalAlpha = k; txt(`${pname(winner)} ESCAPES THE DRAWER!`, W / 2, 96, 58, '#fff', 'center', 10); ctx.restore(); }
          if (t > 3.6) txt(G.finalPick ? 'The Hand picked the most-loved thing in the drawer.' : 'Out the way out, into the light. Everyone else stays in the junk.', W / 2, 150, 22, '#ffe9c0', 'center', 5);
          txt('A: skip', W - 70, H - 26, 16, 'rgba(255,240,220,0.7)', 'center', 3);
          return;
        }
        ctx.fillStyle = 'rgba(20,12,6,0.55)'; ctx.fillRect(0, 0, W, H);
        if (phase === 1) {
          txt('THE AWARDS', W / 2, 92, 54, '#ffe680', 'center', 10);
          awards.forEach((a, i) => {
            const show = pt - 1.0 - i * 1.3; if (show < 0) return;
            const k = Math.min(1, show / 0.35), x = W / 2 + (i - (awards.length - 1) / 2) * 290, y = 380 + (1 - k) * 60;
            ctx.save(); ctx.globalAlpha = k;
            panel(x - 130, y - 150, 260, 300, 'rgba(255,244,224,0.96)', COLORS[a.p.seat], 16, 5);
            panel(x - 118, y - 138, 236, 46, a.col, a.col, 10, 0);
            txtFit(a.title, x, y - 115, 22, '#2a1608', 220);
            drawPortrait(a.p.char, x, y - 30, 110, SEATS[a.p.seat].look);
            txt(String(a.n), x, y + 58, 48, INK, 'center', 0);
            txtFit(a.note, x, y + 92, 15, '#6b5a48', 230);
            txtFit(pname(a.p), x, y + 124, 18, COLORS[a.p.seat], 230);
            ctx.restore();
            if (show < 0.05) sfx('coin');
          });
          if (!awards.length) txt('What a game.', W / 2, H / 2, 40, '#fff', 'center', 8);
        }
        if (phase === 2) { txt('THE BEST BITS', W / 2, 92, 54, '#ffe680', 'center', 10); reelDraw(tape, pt); }
        txt('A: next', W - 70, H - 26, 16, 'rgba(255,240,220,0.7)', 'center', 3);
      },
    };
  });
}
