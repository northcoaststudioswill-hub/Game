// ---- screens: title, join, minigame intro/play/results, winner. 3D toys on a lit stage, text on top ----

// The stage: a warm wooden set the menus share. Screens say which toys stand where.
let STAGE = null;
function getStage() {
  if (STAGE) return STAGE;
  const w = makeWorld({ bg: '#24160c', camPos: [0, 3.4, 10], look: [0, 1.2, 0], shadowBox: 9, fov: 34, sunPos: [4, 10, 8], fog: [16, 40] });
  w.scene.add(floorPlane(60, 40, woodTex('#c99a62', 'rgba(110,70,35,0.3)', [6, 4])));
  mk(new THREE.PlaneGeometry(60, 20), mat('#6e4326', { r: 0.7, cc: 0.1, map: woodTex('#6e4326', 'rgba(35,18,6,0.4)', [6, 2]) }), 0, 10, -6, w.scene, false);
  w.toys = {}; w.peds = []; w.want = [];
  w.rays = new THREE.Group(); w.scene.add(w.rays); w.rays.visible = false; w.rays.position.set(0, 2.2, -4);
  for (let k = 0; k < 12; k++) { const pv = new THREE.Group(); pv.rotation.z = k * Math.PI / 6; mk(new THREE.PlaneGeometry(1.4, 16), new THREE.MeshBasicMaterial({ color: '#fff4c2', transparent: true, opacity: 0.25, depthWrite: false }), 0, 8, 0, pv, false); w.rays.add(pv); }
  w.tick = dt => {
    for (const id in w.toys) w.toys[id].root.visible = false;
    w.peds.forEach(p => p.visible = false);
    let pi = 0;
    for (const s of w.want) {
      const key = s.id + JSON.stringify(s.look || {}); let t = w.toys[key]; if (!t) { t = makeToy(s.id, s.look); w.scene.add(t.root); w.toys[key] = t; t.yaw = 0; }
      t.root.visible = true;
      const h = s.ped || 0;
      const pos = s.p ? s.p : worldAt(s.sx, s.sy, h, w.camera);
      t.root.position.copy(pos); t.root.scale.setScalar(s.scale || 1);
      if (h > 0.01) {
        let ped = w.peds[pi]; if (!ped) { ped = mk(new THREE.CylinderGeometry(1, 1, 1, 40), mat('#f3e6cc', { r: 0.4, cc: 0.6 }), 0, 0, 0, w.scene); w.peds.push(ped); }
        ped.visible = true; ped.scale.set(0.55 * (s.scale || 1), h, 0.55 * (s.scale || 1)); ped.position.set(pos.x, h / 2, pos.z); pi++;
      }
      setMood(t, s.mood || 'happy');
      toyTick(t, dt, Object.assign({ moving: !!s.walk, speed: 0.8, face: s.yaw != null ? s.yaw : Math.sin(T * 0.7 + t.seed) * 0.35, cheer: s.cheer, flail: s.flail, dance: s.dance ? DANCE[s.id] : null, lose: !!s.lose }, s.pose || {}));
    }
    w.rays.rotation.z += dt * 0.15;
  };
  return (STAGE = w);
}
function useStage(want, opts = {}) {
  const w = getStage(); w.want = want; w.rays.visible = !!opts.rays;
  w.scene.background = new THREE.Color(opts.bg || '#24160c');
  if (WORLD !== w) setWorld(w);
  return w;
}
function glass(x, y, w, h, col, lw = 5) { panel(x, y, w, h, 'rgba(255,248,234,0.16)', col, 16, lw); }

function runMinigame(id, seats, label) {
  const M = MINIS[id], back = scene, backWorld = WORLD;
  let teams = null;
  if (M.teams) { const s = shuffle(seats.slice()); teams = seats.length >= 4 ? [[s[0], s[1]], [s[2], s[3]]] : [[s[0]], [s[1]]]; }
  const order = teams ? teams.flat() : seats;
  return new Promise(res => {
    const ready = {}; seats.forEach(s => ready[s] = SEATS[s].cpu);
    let t = 0;
    const slotX = i => W / 2 + (i - (order.length - 1) / 2) * 250;
    scene = {
      update(dt) {
        t += dt;
        for (const s of seats) if (!SEATS[s].cpu && sin(s).ap && t > 0.4) { if (!ready[s]) sfx('ok'); ready[s] = true; }
        useStage(order.map((s, i) => ({ id: SEATS[s].char, look: SEATS[s].look, sx: slotX(i), sy: 630, scale: 0.78, cheer: ready[s], mood: ready[s] ? 'big' : 'happy', yaw: 0 })), { bg: '#2c1a0d' });
        if (seats.every(s => ready[s]) && t > (TEST ? 0.1 : 1.2)) start();
      },
      draw() {
        ctx.fillStyle = 'rgba(20,12,6,0.55)'; rr(150, 20, W - 300, 380, 24); ctx.fill();
        txt(label, W / 2, 50, 22, '#ffcf9e');
        txt(M.kind, W / 2, 92, 26, '#ff9f3a', 'center', 5);
        txtFit(M.name, W / 2, 145, 60, '#fff4e0', 600, 'center', 10);
        goalPic(M, 168, 34, 150, 130);                                         // how you win, at a glance (pergame.js)
        wrapText(M.how, 820, 23).forEach((l, i) => txt(l, W / 2, 210 + i * 30, 23, '#fff4e0', 'center', 4));
        const cw2 = M.controls.length > 4 ? 205 : M.controls.length > 3 ? 230 : 280; let cx = W / 2 - (M.controls.length - 1) * cw2 / 2 - 50;   // (five buttons fit inside the panel)
        M.controls.forEach(([k, what]) => {
          if (k === 'stick') { ctx.beginPath(); ctx.arc(cx, 350, 14, 0, 7); ctx.fillStyle = '#555'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }
          else btnIcon(cx, 350, k, BTN[k]);
          txt(what, cx + 22, 350, M.controls.length > 3 ? 15 : 19, '#fff', 'left', 4); cx += cw2;
        });
        txt('RB: your toy\'s special    D-pad: emotes (wave, taunt, sulk, dance)', W / 2, 388, 15, '#e9dcc2', 'center', 3);
        order.forEach((s, i) => {
          const x = slotX(i);
          glass(x - 105, 420, 210, 280, COLORS[s]);
          if (teams) txt(teams[0].includes(s) ? 'RED TEAM' : 'BLUE TEAM', x, 440, 15, teams[0].includes(s) ? '#ff7a70' : '#7fb0ff', 'center', 4);
          txt(SEATS[s].cpu ? 'CPU' : 'P' + (s + 1), x, 660, 20, COLORS[s], 'center', 5);
          { const sp = SPECIALS[SEATS[s].char]; txt('RB  ' + sp.name, x, teams ? 464 : 446, 17, '#ffe680', 'center', 4); txt(sp.desc, x, teams ? 484 : 466, 12, '#fff4e0', 'center', 3); const tc = TECH[SEATS[s].char]; if (tc) txt('Tech: ' + tc.name, x, teams ? 504 : 488, 13, '#9fd8ff', 'center', 3);
            if (M.controls.some(c => c[0] === 'B')) { const ch = SEATS[s].char; txtFit('A+X ' + AIRATK[ch].name + '  ·  B ' + GRABSTYLE[ch].name, x, teams ? 524 : 508, 12, '#ffcf9e', 200, 'center', 3); } }   // their own jump attack and grab (styles.js)
          const cb = crowdBoost(s); if (cb > 0.005) txt(`crowd boost +${Math.round(cb * 100)}%`, x, 712 - 16, 14, '#ffe680', 'center', 4);
          txt(ready[s] ? 'READY!' : 'press A', x, 686, 18, ready[s] ? '#7dff8a' : '#fff', 'center', 5);
        });
      },
    };
    function start() {
      const g = M.create(seats, teams); g.mid = id; window.__g = g; pickMod(g); modStart(g);
      if (PHYS_GAMES.has(id) && !g.pr && window.CANNON) physRunInit(g, { generic: true });   // real physics bodies (physrun.js)
      playMusic(miniSong(id)); IN_MINI = true; announce('Ready?', true);
      addRoom(g.world, { soap: 'sink', vacuum: 'cool', glue: 'cool', fan: 'cool', mug: 'sunset', joust: 'sunset', sling: 'sunset' }[id] || 'warm');
      dressArena(g); { const wt = g.world.tick; g.world.tick = dt => { if (wt) wt(dt); moodTick(g); edgeTick(g); }; }   // junk around the arena, lamp and final-10 light (dress.js)
      setWorld(g.world);
      let cd = TEST ? 0.1 : 3, lastN = 4, end = 0;
      scene = {
        update(dt) {
          if (cd > 0) { cd -= dt; if (!TEST) g.introT = 3 - cd; const n = Math.ceil(cd); if (n !== lastN && n > 0) { lastN = n; sfx('tick'); } if (cd <= 0) { sfx('go'); g.introT = 99; announce('Go!', true); } return; }
          if (!g.done) {
            g.update(dt); physRunPost(g);                                   // physics bodies follow anything the rules moved
            if (!g.final10 && g.limit > 15 && g.limit - g.t <= 10 && !g.done) { g.final10 = 1.6; MUS.rate = 1.2; announce('Final ten!', true); sfx('event'); }   // the last ten seconds
            if (g.done) announce('Finish!', true);
            return;
          }
          end += dt;
          const endLen = TEST ? 0.2 : 2.6 + reelDuration(g);                 // the photo, then the highlight reel (A skips)
          if (end > endLen || (!TEST && end > 1.2 && anyHumanPressed('ap'))) { (window.__minilog = window.__minilog || []).push([id, +g.t.toFixed(1), seats.length]); IN_MINI = false; MUS.rate = 1; finaleKeepClips(g, M.name); scene = back; setWorld(backWorld); playMusic(G && G.players ? 'board' : 'title'); res(g.ranks); }
        },
        draw() {
          g.draw();
          if (cd > 0) txt(String(Math.ceil(cd)), W / 2, H / 2 - 40, 140, '#fff', 'center', 14);
          else if (g.t < 0.6) txt('GO!', W / 2, H / 2 - 40, 140, '#ffe680', 'center', 14);
          if (!g.done && cd <= 0) goalDraw(g, g.t);                           // the goal, and this round's twist (pergame.js)
          if (!g.done && cd <= 0) txt(String(Math.max(0, Math.ceil(g.limit - g.t))), W / 2, 40, 36, g.final10 ? (Math.floor(T * 4) % 2 ? '#ff5d5d' : '#fff') : '#fff', 'center', 6);
          if (g.final10 > 0 && !g.done) { g.final10 = Math.max(0.001, g.final10 - 1 / 60); if (g.final10 > 0.01) { const k = Math.min(1, (1.6 - g.final10) * 5); ctx.save(); ctx.globalAlpha = Math.min(1, g.final10 * 2); txt('FINAL 10!', W / 2, H / 2 - 80, 60 + 40 * (1 - k), '#ff5d5d', 'center', 10); ctx.restore(); } }
          if (g.done) {
            photoTake(g);                                                       // the final moment, frozen (show.js)
            const best = seats.filter(s => g.ranks[s] === 0), who = best.map(s => CASTI[SEATS[s].char].name).join(' & ') + (best.length > 1 ? ' win!' : ' wins!');
            const up = g.photo ? 1 : 0;
            txt('FINISH!', W / 2, up ? 92 : H / 2 - 40, up ? 80 : 110, '#ffe680', 'center', 14);
            if (!up) txt(who, W / 2, H / 2 + 50, 34, '#fff', 'center', 6);
            photoDraw(g, who); fightStatsDraw(g, seats); reelDraw(g, end);
            if (!TEST && end > 1.2) txt('A to continue', W - 20, H - 18, 16, '#e9dcc2', 'right', 4);
          }
        },
      };
    }
  });
}

function showResults(name, rows, tax) {
  return new Promise(res => {
    let t = 0;
    const back = scene, backWorld = WORLD;
    const places = ['1st', '2nd', '3rd', '4th'];
    scene = {
      update(dt) {
        t += dt;
        const cam = getStage().camera;
        useStage(rows.map((r, i) => ({ id: r.p.char, look: SEATS[r.p.seat].look, dance: r.place === 0, p: worldAt(250, 215 + i * 122, 0, cam), scale: 0.95, cheer: r.place === 0, mood: r.place === 0 ? 'big' : r.place === rows.length - 1 ? 'sad' : 'happy', lose: r.place === rows.length - 1 && r.place > 0, yaw: 0.3 })), { bg: '#2c1a0d' });
        if ((t > 1 && anyHumanPressed('ap')) || t > (TEST ? 0.3 : 6)) { scene = back; setWorld(backWorld); res(); }
      },
      draw() {
        txt(name + ': results', W / 2, 60, 40, '#fff4e0', 'center', 7);
        rows.forEach((r, i) => {
          const y = 170 + i * 122, x = 330;
          panel(x, y - 46, 700, 96, r.place === 0 ? 'rgba(255,244,196,0.95)' : 'rgba(239,226,200,0.93)', COLORS[r.p.seat], 14, 5);
          txt(places[r.place], x + 50, y, 30, INK);
          txt(pname(r.p), x + 110, y - 18, 22, INK, 'left');
          heartIcon(x + 122, y + 18, 10); txt('+' + r.fans, x + 138, y + 18, 20, INK, 'left');
          coinIcon(x + 200, y + 18, 10); txt('+' + r.coins, x + 216, y + 18, 20, INK, 'left');
          if (r.bonus) txt(`EXIT TAX +${r.bonus} fans`, x + 290, y + 18, 18, '#b03a5b', 'left');
          txt(`now ${r.p.fans} fan${r.p.fans === 1 ? '' : 's'}, ${r.p.coins} coins`, x + 680, y - 18, 16, '#6b5a48', 'right');
        });
        if (tax) txt(`Exit tax is ${tax}: anyone who beat the leader got +${tax} fans.`, W / 2, 668, 18, '#ffb0c8', 'center', 4);
        txt('press A', W / 2, 700, 16, '#fff', 'center', 4);
      },
    };
  });
}

function winnerScreen(p) {
  return new Promise(res => {
    let t = 0;
    const standings = G.players.slice().sort((a, b) => (b === p) - (a === p) || b.fans - a.fans || b.coins - a.coins);
    const banked = profGameEnd(standings, G.turns);                 // leftovers into each account (profiles.js)
    // the victory party: everyone reacts in character. Rivals sulk, friends celebrate, the Remote rates it.
    const react = standings.map((q, i) => {
      if (i === 0) return { kind: 'win', line: WINLINE[q.char] };
      const fr = friendOf(q.char, p.char), rv = rivalLine(q.char, p.char);
      if (fr) return { kind: 'friend', line: fr[0] };
      if (rv) return { kind: 'rival', line: rv[0] };
      if (q.char === 'remote') return { kind: 'clap', line: 'TWO STARS.' };
      return { kind: 'clap', line: pick(['GOOD GAME!', 'NICE ONE!', 'YOU EARNED IT.', 'NEXT TIME, THOUGH.']) };
    });
    react.forEach((r, i) => setTimeout(() => babble(standings[i].char, 4), 600 + i * 700));
    scene = {
      update(dt) {
        t += dt;
        const cam = getStage().camera;
        const want = [{ id: p.char, look: SEATS[p.seat].look, dance: true, p: new THREE.Vector3(0, 0, 0.5), scale: 2.1, cheer: true, mood: 'big', yaw: Math.sin(T) * 0.4 }];
        standings.slice(1).forEach((q, i) => { const r = react[i + 1]; want.push({ id: q.char, look: SEATS[q.seat].look, p: worldAt(220 + (i + 1) * 280 - 60, 690, 0, cam), scale: 0.75, mood: r.kind === 'rival' ? 'grit' : r.kind === 'friend' ? 'big' : 'happy', dance: r.kind === 'friend', cheer: r.kind === 'clap', lose: r.kind === 'rival', yaw: 0 }); });
        useStage(want, { rays: true, bg: '#f2b05e' });
        if (t > 2 && (anyHumanPressed('ap') || anyHumanPressed('sp'))) res();
        if (TEST && t > 0.5) { window.__done = { winner: p.char, escaped: !G.finalPick, round: G.round, fans: G.players.map(q => q.fans) }; res(); }
      },
      draw() {
        txt(`${pname(p)} escaped the drawer!`, W / 2, 70, 52, '#fff', 'center', 10);
        txt(G.finalPick ? 'Time ran out, and The Hand picked the most-loved thing in the drawer.' : 'They made it out the way out. Everyone else stays in the junk.', W / 2, 125, 22, INK);
        // what each account takes home: leftover coins into the bank, fans into fame
        banked.forEach((b, k) => { const x = W / 2 + (k - (banked.length - 1) / 2) * 300, q = profLoad()[b.prof];
          panel(x - 140, 152, 280, 70, 'rgba(255,244,224,0.95)', COLORS[b.seat], 12, 4);
          txtFit(q.name, x, 170, 17, INK, 260); txt(`+${b.banked} coins banked · +${b.fame} fame`, x, 192, 15, '#8a5a00');
          txt(b.levelUp ? `LEVEL UP! Now level ${b.level}` : `Level ${b.level}`, x, 211, 13, b.levelUp ? '#1f8a3a' : '#5a4636'); });
        standings.forEach((q, i) => {
          const x = 220 + i * 280, y = 560;
          glass(x - 120, y - 50, 240, 160, COLORS[q.seat]);
          if (i === 0) crownIcon(x, y - 62, 1.2);
          txt(pname(q), x, y - 22, 18, INK);
          heartIcon(x + 40, y + 6, 9); txt(String(q.fans), x + 54, y + 6, 18, INK, 'left');
          coinIcon(x + 40, y + 32, 9); txt(String(q.coins), x + 54, y + 32, 18, INK, 'left');
          txt(`${q.stats.won} wins`, x + 70, y + 58, 13, '#6b5a48');
          if (t > 0.6 + i * 0.7) bubbleDraw(x, y - 84 - (i === 0 ? 40 : 0), react[i].line, COLORS[q.seat]);
        });
        if (t > 2) txt('press A to play again', W / 2, 706, 20, INK);
      },
    };
  });
}

// ---- title and join ----
const TURN_CHOICES = [10, 15, 20, 25];
let TITLEW = null;
function titleWorld() {
  if (TITLEW) return TITLEW;
  const w = makeWorld({ bg: '#1a0f08', camPos: [0, 3.3, 12.5], look: [0, 2.5, 0], fov: 38, shadowBox: 9, sunPos: [3, 12, 9], sun: 1.3, hemi: 0.35, rim: 2.2 });
  addRoom(w, 'warm');
  const wood = mat('#8a5a32', { r: 0.45, cc: 0.4, map: woodTex('#8a5a32', 'rgba(50,25,10,0.35)', [3, 1]) });
  mk(roundedBox(14, 0.45, 3.2, 0.1), wood, 0, -0.22, 0.2, w.scene);
  mk(roundedBox(12, 0.35, 2.2, 0.1), wood, 0, 1.95, -0.9, w.scene);
  for (const sx of [-1, 1]) mk(roundedBox(0.35, 2.3, 2.2, 0.08), wood, sx * 6, 0.9, -0.9, w.scene);
  mk(roundedBox(12.4, 4.6, 0.3, 0.1), mat('#5a3a22', { r: 0.6, map: woodTex('#5a3a22', 'rgba(30,15,5,0.4)', [3, 1]) }), 0, 1.9, -2.1, w.scene);
  // the sign
  const sign = new THREE.Group(); sign.position.set(0, 5.4, -0.6); w.scene.add(sign);
  const face = canvasTex(1024, 256, (x, W2, H2) => {
    const g = x.createLinearGradient(0, 0, 0, H2); g.addColorStop(0, '#f6d78a'); g.addColorStop(1, '#d9a24e'); x.fillStyle = g; x.fillRect(0, 0, W2, H2);
    let fs = 150; x.font = `900 ${fs}px ${FONT}`; while (x.measureText('DRAWERBOUND').width > W2 - 90) { fs -= 4; x.font = `900 ${fs}px ${FONT}`; }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.lineWidth = 26; x.strokeStyle = '#3a2210'; x.strokeText('DRAWERBOUND', W2 / 2, H2 / 2 + 8);
    const tg = x.createLinearGradient(0, 40, 0, 200); tg.addColorStop(0, '#fff3c0'); tg.addColorStop(0.5, '#ffd24a'); tg.addColorStop(1, '#ff9a2e'); x.fillStyle = tg; x.fillText('DRAWERBOUND', W2 / 2, H2 / 2 + 8);
  });
  const sm = mat('#c98a4a', { r: 0.5, cc: 0.6 });
  mk(roundedBox(9.2, 2.3, 0.45, 0.05), [sm, sm, sm, sm, mat('#ffffff', { map: face, r: 0.35, cc: 0.8 }), sm], 0, 0, 0, sign);
  for (const sx of [-1, 1]) mk(new THREE.CylinderGeometry(0.02, 0.02, 3, 6), mat('#3a2a1a'), sx * 3.8, 2.6, 0, sign);
  const spot = new THREE.SpotLight('#ffe2b0', 160, 30, 0.6, 0.5, 1.4); spot.position.set(0, 11, 7); spot.target.position.set(0, 1.2, -0.5); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); w.scene.add(spot); w.scene.add(spot.target);
  w.toys = CAST.map((c, i) => { const t = makeToy(c.id); const top = i >= 6, k = i % 6; t.root.position.set(-4.5 + k * 1.8, top ? 2.12 : 0, top ? -0.9 : 0.6); t.root.scale.setScalar(top ? 0.95 : 1.05); w.scene.add(t.root); return t; });
  w.sign = sign;
  w.tick = dt => {
    sign.position.y = 5.4 + Math.sin(T * 1.3) * 0.12; sign.rotation.z = Math.sin(T * 0.9) * 0.025;
    w.toys.forEach((t, i) => {
      const dancing = (T * 0.6 + i * 0.83) % 6 < 1.4;
      setMood(t, dancing ? 'big' : i % 3 ? 'happy' : 'cat');
      t.root.position.y = i >= 6 ? 2.12 : 0;
      toyTick(t, dt, { face: Math.sin(T * 0.5 + i) * 0.25, cheer: dancing, look: [Math.sin(T * 0.7 + i) * 0.6, 0], dance: dancing ? DANCE[t.id] : null });
    });
  };
  return (TITLEW = w);
}
let SCHOOL_DEV = 'kb1';      // the device that pressed B on the title: it plays fight school (school.js)
function titleScreen() {
  playMusic('title');
  return new Promise(res => {
    let t = 0;
    setWorld(titleWorld());
    scene = {
      update(dt) {
        t += dt;
        if (t > 0.3 && (anyDevPressed('ap') || anyDevPressed('sp'))) { sfx('ok'); res(); }
        else if (t > 0.3 && anyDevPressed('yp')) { sfx('ok'); res('records'); }
        else if (t > 0.3 && anyDevPressed('xp')) { sfx('ok'); res('shop'); }
        else if (t > 0.3 && anyDevPressed('bp')) { sfx('ok'); SCHOOL_DEV = anyDevPressed('bp'); res('school'); }
      },
      draw() {
        txt('A party board game for up to 4. The most-loved thing gets out of the drawer.', W / 2, 628, 22, '#fff4e0', 'center', 5);
        if ((T * 2) % 2 < 1.4) txt(TOUCHUI ? 'Tap A to start' : 'Press A on a controller (or Space / Enter) to start', W / 2, 668, 26, '#ffe680', 'center', 6);
        panel(W - 250, 18, 232, 40, 'rgba(255,244,224,0.9)', INK, 12, 3); txt('Y: THE TOY BOX (records)', W - 134, 38, 15, INK);
        panel(W - 250, 64, 232, 40, 'rgba(255,230,140,0.95)', INK, 12, 3); txt('X: THE TOY SHOP', W - 134, 84, 15, INK);
        panel(W - 250, 110, 232, 40, 'rgba(255,190,170,0.95)', INK, 12, 3); txt('B: FIGHT SCHOOL', W - 134, 130, 15, INK);
        txt(TOUCHUI ? 'The ❚❚ button pauses during a game' : AC && AC.state === 'running' ? 'M mutes the music · START pauses during a game' : 'No sound? Click the screen once.', W / 2, 702, 15, '#e9dcc2', 'center', 3);
      },
    };
  });
}
// the trait bars for one toy (join screen, top of its slot)
function traitBars(id, x, y) {
  const tr = TRAITS[id];
  TRAIT_NAMES.forEach((n, k) => {                     // two rows of two, so the toy has room below
    const cx = x + (k % 2 ? 6 : -112), yy = y + Math.floor(k / 2) * 19;
    txt(n, cx + 48, yy, 12, '#fff4e0', 'right', 3);
    for (let j = 0; j < 5; j++) { rr(cx + 53 + j * 11, yy - 5, 9, 10, 3); ctx.fillStyle = j < tr[k] ? ['#ffd24a', '#ff7a5a', '#8ab4ff', '#7dde7a'][k] : 'rgba(255,255,255,0.15)'; ctx.fill(); }
  });
}
// its attack, special and board perk (join screen, under the toy)
function traitInfo(id, x, y) {
  txtFit('X ' + ATTACKS[id].name + '   RB ' + SPECIALS[id].name, x, y, 13, '#ffe680', 244, 'center', 3); txtFit(SPECIALS[id].desc, x, y + 15, 12, '#fff4e0', 244, 'center', 3);
  txtFit('Board: ' + PERKS[id].name, x, y + 34, 14, '#9fd8ff', 244, 'center', 3); txtFit(PERKS[id].desc, x, y + 50, 12, '#fff4e0', 244, 'center', 3);
}
function joinScreen() {
  return new Promise(res => {
    const slots = [0, 1, 2, 3].map(() => ({ dev: null, char: 0, ready: false, hat: 0, tint: 0, fit: 0 }));
    let turnsI = 1, t = 0;
    const takenBy = (ci, except) => slots.some(s => s !== except && s.dev && s.ready && s.char === ci);
    const acctTaken = (a, except) => slots.some(s => s !== except && s.dev && s.stage !== 'acct' && s.stage !== 'name' && s.acct === a);
    const sx = i => W / 2 + (i - 1.5) * 300;
    scene = {
      update(dt) {
        t += dt;
        for (const d of DEVICES) {
          const i = IN[d], slot = slots.find(s => s.dev === d);
          if (!slot) {
            if (i.ap && t > 0.3) { const free = slots.find(s => !s.dev); if (free) { free.dev = d; free.char = slots.indexOf(free) * 3 % CAST.length; while (takenBy(free.char, free)) free.char = (free.char + 1) % CAST.length; free.stage = 'acct'; free.acct = [0, 1, 2, 3].find(a => !acctTaken(a, free)) ?? 0; sfx('ok'); } }
            continue;
          }
          if (slot.stage === 'acct') {                       // pick account 1-4 (Y renames it)
            const cyc = k => { let a = slot.acct; for (let n = 0; n < 4; n++) { a = (a + k + 4) % 4; if (!acctTaken(a, slot)) break; } slot.acct = a; sfx('sel'); };
            if (i.u) cyc(-1); if (i.dn) cyc(1);
            if (i.yp) { slot.stage = 'name'; slot.kb = { text: profLoad()[slot.acct].name, r: 0, c: 0 }; sfx('ok'); }
            else if (i.ap && !acctTaken(slot.acct, slot)) { slot.stage = 'char'; sfx('ok');
              if (!owns(slot.acct, 'hat', HATS[slot.hat])) slot.hat = 0; if (!owns(slot.acct, 'tint', slot.tint)) slot.tint = 0; if (!owns(slot.acct, 'fit', FITS[slot.fit])) slot.fit = 0; }   // another account's shop items stay with it
            else if (i.bp) { slot.dev = null; slot.stage = null; sfx('no'); }
            continue;
          }
          if (slot.stage === 'name') { if (kbInput(slot.kb, i) === 'done') { profLoad()[slot.acct].name = slot.kb.text.trim() || profLoad()[slot.acct].name; profSave(); slot.stage = 'acct'; slot.kb = null; } continue; }
          if (!slot.ready) {
            const step = k => { do { slot.char = (slot.char + k + CAST.length) % CAST.length; } while (takenBy(slot.char, slot)); sfx('sel'); slot.say = { text: pick(CATCH[CAST[slot.char].id]), t: 0 }; babble(CAST[slot.char].id, 4); };
            if (i.l) step(-1); if (i.r) step(1);
            // looks: free ones plus whatever this account bought in the toy shop (shop.js)
            if (i.u || i.dn) { slot.hat = stepOwned(slot.hat, HATS.length, i.u ? -1 : 1, k => owns(slot.acct, 'hat', HATS[k])); sfx('sel'); }
            if (i.yp) { slot.tint = stepOwned(slot.tint, TINTS.length, 1, k => owns(slot.acct, 'tint', k)); sfx('sel'); }
            if (i.xp) { slot.fit = stepOwned(slot.fit, FITS.length, 1, k => owns(slot.acct, 'fit', FITS[k])); sfx('sel'); }
            if (i.ap && !takenBy(slot.char, slot)) { slot.ready = true; sfx('ok'); slot.say = { text: WINLINE[CAST[slot.char].id], t: 0 }; babble(CAST[slot.char].id, 6); }
            if (i.bp) { slot.stage = 'acct'; sfx('no'); }               // back to the account
          } else {
            if (i.bp) { slot.ready = false; sfx('no'); }
            if (i.u && turnsI < TURN_CHOICES.length - 1) { turnsI++; sfx('sel'); }
            if (i.dn && turnsI > 0) { turnsI--; sfx('sel'); }
            const joined = slots.filter(s => s.dev);
            if (i.sp && joined.every(s => s.ready)) finish();
          }
        }
        useStage(slots.filter(s => s.dev && s.stage === 'char').map(s => { const i = slots.indexOf(s); return { id: CAST[s.char].id, look: { hat: HATS[s.hat], tint: s.tint, fit: FITS[s.fit] }, dance: s.ready, sx: sx(i), sy: 440, scale: 1.25, cheer: s.ready, mood: s.ready ? 'big' : 'happy', yaw: s.ready ? 0 : T * 1.2 }; }));
      },
      draw() {
        txt('Who is playing?', W / 2, 70, 52, '#fff4e0', 'center', 8);
        txt('A to join, pick your account, then your toy (Left/Right), hat (Up/Down), colour (Y) and A to lock in. Empty seats become CPUs.', W / 2, 122, 18, '#fff4e0', 'center', 4);
        slots.forEach((s, i) => {
          const x = sx(i), y = 380;
          // a clear window in the middle so the toy is easy to see; the info sits on small dark backings above and below it
          panel(x - 135, y - 220, 270, 425, s.dev ? 'rgba(255,248,234,0.04)' : 'rgba(255,248,234,0.16)', COLORS[i], 16, s.dev ? 6 : 3);
          txt('P' + (i + 1), x, y - 192, 28, COLORS[i], 'center', 5);
          if (!s.dev) { txt('press A', x, y - 20, 26, '#fff', 'center', 5); txt('to join', x, y + 12, 18, '#fff', 'center', 4); txt('(CPU if empty)', x, y + 40, 16, '#e9dcc2', 'center', 4); return; }
          if (s.stage === 'acct') {                           // the account list
            txt('WHO ARE YOU?', x, y - 160, 18, '#ffe680', 'center', 4);
            profLoad().forEach((q, a) => { const yy = y - 120 + a * 66, sel = a === s.acct, gone = acctTaken(a, s);
              panel(x - 118, yy, 236, 56, gone ? 'rgba(90,80,70,0.6)' : sel ? '#fff4e0' : 'rgba(255,244,224,0.6)', sel ? COLORS[i] : INK, 10, sel ? 4 : 2);
              txtFit(q.name, x, yy + 18, 17, gone ? '#5a4636' : INK, 210); txt(gone ? 'taken' : `Lv ${profLevel(q)} · ${q.games} games · ${q.wins} wins`, x, yy + 40, 12, '#5a4636'); });
            txtFit('▲▼ pick · A choose · Y rename · B leave', x, y + 168, 13, '#e9dcc2', 250, 'center', 3);
            return;
          }
          if (s.stage === 'name') { txt('RENAME ' + (s.acct + 1), x, y - 160, 18, '#ffe680', 'center', 4); kbDraw(s.kb, x, y - 120); return; }
          txtFit(profLoad()[s.acct].name + ' · ' + DEVNAME[s.dev], x, y - 168, 12, '#e9dcc2', 240, 'center', 3);
          rr(x - 122, y - 158, 244, 44, 10); ctx.fillStyle = 'rgba(20,12,6,0.5)'; ctx.fill();
          traitBars(CAST[s.char].id, x, y - 145);
          rr(x - 128, y + 70, 256, 128, 12); ctx.fillStyle = 'rgba(20,12,6,0.55)'; ctx.fill();
          txt(CAST[s.char].name, x, y + 88, 22, '#fff', 'center', 5);
          traitInfo(CAST[s.char].id, x, y + 110);
          if (!s.ready) {
            txtFit(`▲▼ ${HATNAME[HATS[s.hat]]} · Y ${TINTNAME[s.tint]} · X ${FITNAME[FITS[s.fit]]} · A lock in`, x, y + 184, 13, '#ffe680', 244, 'center', 3);
            txt('<', x - 112, y - 10, 44, '#fff', 'center', 6); txt('>', x + 112, y - 10, 44, '#fff', 'center', 6);
          } else txt('READY!', x, y + 184, 22, '#7dff8a', 'center', 5);
          if (s.say && (s.say.t += 1 / 60) < 2.6) bubbleDraw(x, y - 88, s.say.text, COLORS[i]);
        });
        const joined = slots.filter(s => s.dev), allReady = joined.length && joined.every(s => s.ready);
        panel(W / 2 - 230, 622, 460, 42, '#fff4e0', INK, 12, 3);
        txt(`Turns: ${TURN_CHOICES[turnsI]}   (Up / Down when ready)`, W / 2, 643, 21, INK);
        if (allReady && (T * 2) % 2 < 1.4) txt(TOUCHUI ? 'Tap ❚❚ to play!' : 'Press START (or Enter) to play!', W / 2, 694, 26, '#ffe680', 'center', 6);
      },
    };
    function finish() {
      sfx('ok');
      const used = slots.filter(s => s.dev).map(s => s.char);
      const free = shuffle(CAST.map((c, i) => i).filter(i => !used.includes(i)));
      SEATS = slots.map(s => s.dev ? { dev: s.dev, cpu: false, prof: s.acct, char: CAST[s.char].id, look: { hat: HATS[s.hat], tint: s.tint, fit: FITS[s.fit] } } : { dev: null, cpu: true, char: CAST[free.shift()].id, look: randomLook() });
      res(TURN_CHOICES[turnsI]);
    }
  });
}

function soundSplash() {
  return new Promise(res => {
    let t = 0;
    setWorld(null);
    scene = {
      update(dt) {
        t += dt;
        const on = AC && AC.state === 'running';
        if (on && t > 0.2) { sfx('ok'); res(); }
        else if (t > 0.4 && anyDevPressed('ap')) { unlockAudio(); res(); }
      },
      draw() {
        ctx.fillStyle = '#1a0f08'; ctx.fillRect(0, 0, W, H);
        txt('DRAWERBOUND', W / 2, 260, 96, '#ffd24a', 'center', 14);
        panel(W / 2 - 380, 360, 760, 150, '#fff4e0', INK, 18, 4);
        txt(TOUCHUI ? 'Tap anywhere to start' : 'Click anywhere or press any key to start', W / 2, 410, 30, INK);
        txt('Your browser only turns on sound after a click or a key press.', W / 2, 452, 18, '#6b5a48');
        txt('(Pressing A on a controller also starts, but without sound.)', W / 2, 482, 16, '#6b5a48');
      },
    };
  });
}
async function main() {
  makePortraits();
  if (!TEST && !Q.get('mini') && !Q.has('toys') && !Q.has('shop') && !Q.has('school')) await soundSplash();
  if (Q.has('school')) { await fightSchool(TOUCHUI ? 'touch' : 'kb1'); return; }   // ?school : straight into fight school (tests)
  if (Q.has('shop')) { profLoad()[0].bank = Math.max(profLoad()[0].bank, +Q.get('shop') || 0); await shopScreen(); }   // ?shop=200 : straight to the shop, for checking it
  const practice = Q.get('mini');           // ?mini=fidget | vacuum | soap | dodge : play one minigame on repeat
  if (practice && MINIS[practice]) {
    const ids = Q.get('cast') ? Q.get('cast').split(',').concat(shuffle(CAST.map(c => c.id))) : shuffle(CAST.map(c => c.id));   // ?cast=coin,moth,... picks the toys (tests)
    SEATS = [0, 1, 2, 3].map(i => ({ dev: TEST ? null : [TOUCHUI ? 'touch' : 'kb1', 'pad0', 'pad1', 'pad2'][i], cpu: TEST || i > 0, char: ids[i], look: randomLook() }));
    scene = { draw() { } }; PAUSE_OK = true;
    while (true) await runMinigame(practice, MINIS[practice].duel ? [0, 1] : [0, 1, 2, 3], 'Practice');
  }
  if (Q.has('findemo')) {                   // ?findemo : straight to the ending show with a made-up game, for checking it
    const ids = shuffle(CAST.map(c => c.id)); SEATS = [0, 1, 2, 3].map(i => ({ dev: null, cpu: true, char: ids[i], look: randomLook() }));
    newGame(5); G.players.forEach((p, i) => { p.fans = 20 - i * 4; p.coins = 10 + i * 7; p.stats.won = 3 - i; });
    G.tally = { 0: { kos: 4, hits: 9 }, 1: { throws: 5, duelsWon: 2 }, 2: { rentEarned: 14 }, 3: { betsWon: 2 } };
    await finaleShow(G.winner = G.players[0]); return;
  }
  if (Q.has('toys')) {                      // ?toys : the whole cast on the stage, for checking the models
    scene = { update() { useStage(CAST.map((c, i) => ({ id: c.id, look: Q.has('looks') ? { hat: HATS[1 + (i + (+Q.get('looks') || 0)) % (HATS.length - 1)], tint: i % TINTS.length, fit: FITS[i % FITS.length] } : null, dance: Q.has('dance'), sx: 140 + (i % 6) * 200, sy: i < 6 ? 380 : 660, scale: 1.1, yaw: Q.has('spin') ? T : 0, mood: ['happy', 'big', 'shock', 'sad'][i % 4] }))); }, draw() { CAST.forEach((c, i) => txt(c.name, 140 + (i % 6) * 200, i < 6 ? 400 : 690, 16, '#fff', 'center', 4)); } };
    return;
  }
  while (true) {
    let turns;
    if (TEST) {
      const ids = shuffle(CAST.map(c => c.id));
      SEATS = [0, 1, 2, 3].map(i => ({ dev: null, cpu: true, char: ids[i], look: randomLook(), prof: RECALL ? i : null }));
      turns = +(Q.get('turns') || 10);
    } else {
      const pickT = await titleScreen();
      if (pickT === 'records') { await recordsScreen(); continue; }   // the records suite, then back to the title
      if (pickT === 'shop') { await shopScreen(); continue; }         // the toy shop (shop.js)
      if (pickT === 'school') { await fightSchool(SCHOOL_DEV); continue; }   // fight school (school.js)
      turns = await joinScreen();
      await howToPlay(turns);                      // the rules, every game: three pages, everyone confirms each one
    }
    await playGame(turns);
    if (TEST) await wait(1e9);
  }
}
requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
main();
window.DRAWER = { get G() { return G; }, get scene() { return scene; }, SEATS: () => SEATS };

// ---- how to play: shown before every game, three pages, and every person playing presses A on each page ----
function howToPlay(turns) {
  const goalN = Math.max(8, Math.round(turns * 2));
  const people = SEATS.map((s, i) => i).filter(i => !SEATS[i].cpu);
  const PAGES = [
    { title: 'HOW TO WIN', sub: 'Be the first toy out of the drawer.', rows: [
      ['1', '#ff7fab', `Collect ${goalN} FANS.`, 'Win minigames, land on ♥ spaces, own hangouts. (Lint Moth needs 1 fewer.)'],
      ['2', '#ffd84d', 'Get on the WAY OUT path.', 'With the fans, step onto a gate: the CRACK, the GATE or the ASH CHUTE. Or pay 20 coins to CALL THE HAND.'],
      ['3', '#7dff8a', 'Reach WAY OUT first.', 'Walk the way-out path to the opening. The first toy through it WINS THE GAME.'],
      ['!', '#ff9a8a', `After ${turns} turns: OVERTIME.`, 'Nobody leaves without the fans. Anyone who has them is put straight on the way out.'],
      ['💰', '#ffd24a', 'Leftovers are kept.', 'At the end, your leftover coins go into your account\'s bank (spend it in the Toy Shop: X on the title screen) and your fans become fame that levels your account up.'],
    ] },
    { title: 'YOUR TURN', sub: 'Move, then see where you land.', rows: [
      ['1-6', '#efe2c8', 'Pick a MOVE CARD.', 'Each number once, then your hand refills. Everyone can see what you have left.'],
      ['+3', '#4f9dff', 'Coins and fans spaces.', '+3 / -3 coins, ♥ fans, ? junk surprises, PAY: payday at the start.'],
      ['🏠', '#efe2c8', 'HANGOUTS.', 'Buy one with coins. Anyone who lands on it pays you rent. More fans = bigger hangout.'],
      ['VS', '#ff9a2e', 'Duels, crew and tricks.', 'VS: a 1-on-1 duel. CREW: a toy joins you and pays you. TRICK: buy a one-use trick.'],
    ] },
    { title: 'EVERY ROUND', sub: 'After everyone moves, a minigame!', rows: [
      ['★', '#ffe680', 'Minigames pay out.', 'Your place earns coins and fans. Fans also make you stronger in minigames.'],
      ['X', '#3a78d6', 'Fight controls.', 'Stick move · A jump · X attack (hold = haymaker) · B grab (hold B to swing them round, let go to throw) · X while carrying: headbutt · Y dodge roll (nothing can hit you mid-roll) · RB special. Rolling, haymakers and carrying tire you out: watch the ring at your feet. New to fighting? Try FIGHT SCHOOL: B on the title screen.'],
      ['↓', '#ff9a8a', 'Edges are danger.', 'Fall off a stage and you\'re out of that minigame. Grab the edge and mash to climb back.'],
      ['👑', '#ffd84d', 'Remember the goal:', `${goalN} fans, then a gate, then WAY OUT. First one out wins.`],
    ] },
  ];
  return new Promise(res => {
    let page = 0, t = 0; const ok = {};
    if (TEST) { res(); return; }
    scene = {
      update(dt) {
        t += dt;
        if (t > 0.9) for (const s of people) if (!ok[s] && sin(s).ap) { ok[s] = true; sfx('ok'); }
        if (people.length === 0 || people.every(s => ok[s])) {
          if (t > 0.9) { page++; t = 0; for (const k in ok) delete ok[k]; sfx('sel'); if (page >= PAGES.length) { res(); return; } }
        }
        useStage(SEATS.map((s, i) => ({ id: s.char, look: s.look, sx: W / 2 + (i - 1.5) * 150, sy: 712, scale: 0.6, cheer: !!ok[i], mood: ok[i] ? 'big' : 'happy', yaw: 0 })), { bg: '#2c1a0d' });
      },
      draw() {
        const P = PAGES[page]; if (!P) return;
        panel(110, 30, W - 220, 540, '#fff4e0', INK, 22, 5);
        txt(`HOW TO PLAY  ·  ${page + 1} / ${PAGES.length}`, W / 2, 62, 18, '#8a6a4a');
        txt(P.title, W / 2, 104, 50, '#b03a5b', 'center', 0); txt(P.sub, W / 2, 146, 21, INK);
        P.rows.forEach(([ic, col, head, body], k) => {
          const y = 190 + k * (P.rows.length > 4 ? 74 : 96);
          ctx.beginPath(); ctx.arc(196, y + 14, 30, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
          txtFit(ic, 196, y + 15, 24, INK, 50);
          txt(head, 248, y, 25, INK, 'left'); wrapText(body, 880, 18).slice(0, P.rows.length > 4 ? 2 : 3).forEach((l, j) => txt(l, 248, y + 30 + j * 22, 18, '#5a4636', 'left'));
        });
        // everyone playing confirms each page
        const w = 260, x0 = W / 2 - (people.length * w) / 2;
        people.forEach((s, k) => { const x = x0 + k * w + w / 2, done = !!ok[s]; panel(x - 115, 586, 230, 44, done ? '#c9f7cf' : '#fff4e0', COLORS[s], 12, 4); txt(done ? `P${s + 1} ✓ GOT IT` : `P${s + 1}: press A`, x, 608, 20, done ? '#1f8a3a' : INK); });
        if (t > 0.9 && (T * 2) % 2 < 1.4) txt(people.length > 1 ? 'Everyone presses A to go on' : 'Press A to go on', W / 2, 652, 18, '#ffe680', 'center', 4);
      },
    };
  });
}
