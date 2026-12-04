// ---- v4.16 FIGHT SCHOOL: a practice drawer with a sparring dummy, one fight move per lesson ----
// Will picked "Fight tutorial" for the last update before the handoff. B on the title screen opens it.
// It reuses Drawer Brawl (minis.js) with two seats: seat 0 is the person, seat 1 is the DUMMY, a CPU seat whose input
// comes from dummyBrain() below instead of the CPU fighter code (u.dummy: minis.js runnerInput / stepRunners,
// clobber.js and combat.js skip their CPU logic for it). Progress is read from the minigame's own fight stats
// (g.fight, filled by fightTally in combat.js), so every lesson checks the real move, not a fake one.
// Anyone who falls out of the drawer comes straight back. After the last lesson the dummy turns into a normal CPU
// fighter for free sparring; START, then Quit to title, leaves.
const SCHOOL = [
  { id: 'move', title: 'MOVE AND JUMP', say: 'Run around the drawer with the stick, and press A to jump.', keys: [['stick', 'Move'], ['A', 'Jump']], need: 2, prog: S => (S.moved > 260 ? 1 : 0) + (S.jumped ? 1 : 0), tip: 'Push the stick to run, then tap A.' },
  { id: 'punch', title: 'PUNCH', say: 'Walk up to the dummy and press X to punch it. Land three punches.', keys: [['X', 'Punch']], need: 3, prog: S => S.d('hits'), tip: 'Get close. The dashed ring shows who your punch will hit.' },
  { id: 'hay', title: 'HAYMAKER', say: 'Hold X to wind up, then let go next to the dummy. A full charge sends it flying!', keys: [['X', 'Hold, then let go']], need: 1, prog: S => S.d('haymakers'), tip: 'Hold X until it says FULL!, then let go right next to the dummy.' },
  { id: 'dizzy', title: 'MAKE IT DIZZY', say: 'Quick hits fill the three pips over its head. Fill them all and it gets DIZZY.', keys: [['X', 'Punch fast']], need: 1, prog: S => S.dizzy ? 1 : 0, tip: 'Three or four punches in a row, without waiting in between.' },
  { id: 'throw', title: 'GRAB AND THROW', say: 'Press B to grab the dummy. Hold B to swing it round, let go to throw it.', keys: [['B', 'Grab · hold to swing']], need: 1, prog: S => S.d('throws'), tip: 'Tap B right next to it, then hold B and let go.' },
  { id: 'butt', title: 'HEADBUTT', say: 'Grab the dummy with B, then press X while you carry it. BONK!', keys: [['B', 'Grab'], ['X', 'Headbutt']], need: 1, prog: S => S.d('headbutts'), tip: 'B first, then X while it is in your arms.' },
  { id: 'back', title: 'SNEAK ATTACK', say: 'The dummy is staring at the back wall. Get behind it and punch: hits from behind land harder.', keys: [['stick', 'Go round'], ['X', 'Punch']], need: 1, prog: S => S.d('backstabs'), tip: 'Walk to the side of it nearest the open front, then punch.' },
  { id: 'roll', title: 'DODGE ROLL', say: 'Now the dummy swings back! Stand next to it, and press Y just as it lets go to roll through the punch.', keys: [['Y', 'Dodge roll']], need: 2, prog: S => S.evade, tip: 'When the ring around it closes, press Y. Rolling costs stamina: watch the ring at your feet.' },
  { id: 'out', title: 'RING-OUT', say: 'Last one: throw the dummy out of the open front of the drawer!', keys: [['B', 'Grab, swing, let go']], need: 1, prog: S => S.d('knockoffs'), tip: 'Carry it to the front edge (the bottom of the screen), then throw.' },
];

// B on the title screen: pick a toy, then the lessons
function fightSchool(dev) {
  return new Promise(res => {
    let i = Math.max(0, CAST.findIndex(c => c.id === (Q.get('schooltoy') || ''))), t = 0;
    scene = {
      update(dt) {
        t += dt;
        const n = IN[dev] || NOIN;
        if (t > 0.3 || TEST) {
          if (n.l) { i = (i + CAST.length - 1) % CAST.length; sfx('sel'); }
          if (n.r) { i = (i + 1) % CAST.length; sfx('sel'); }
          if (n.bp && !TEST) { sfx('no'); res(); return; }
          if (n.ap || TEST) { sfx('ok'); schoolRun(dev, CAST[i].id).then(res); return; }
        }
        useStage([{ id: CAST[i].id, look: null, sx: 1040, sy: 600, scale: 1.3, mood: 'happy', yaw: Math.sin(T * 0.9) * 0.6 }], { bg: '#2c1a0d' });
      },
      draw() {
        panel(40, 30, 760, 660, 'rgba(255,244,224,0.95)', INK, 22, 5);
        txt('FIGHT SCHOOL', 420, 84, 52, '#b03a5b', 'center', 0);
        txt('Nine quick lessons with a sparring dummy. Learn every move.', 420, 128, 19, INK);
        SCHOOL.forEach((L, k) => { txt(`${k + 1}.`, 120, 178 + k * 46, 22, '#8a6a4a', 'right'); txt(L.title, 136, 178 + k * 46, 22, INK, 'left'); txtFit(L.keys.map(q => q[0] === 'stick' ? 'stick' : q[0]).join(' + '), 700, 178 + k * 46, 18, '#3a78d6', 160, 'right'); });
        txt('◀ ▶ pick your toy · A start · B back', 420, 640, 20, '#5a4636');
        txt(CASTI[CAST[i].id].name, 1040, 150, 34, '#fff', 'center', 6);
        txt(FS({ char: CAST[i].id }).name, 1040, 188, 18, '#ffe680', 'center', 4);
      },
    };
  });
}

function schoolRun(dev, char) {
  const others = CAST.map(c => c.id).filter(id => id !== char);
  SEATS = [{ dev, cpu: false, char, look: { hat: 'none', tint: 0, fit: 'none' } }, { dev: null, cpu: true, char: Q.get('schooldummy') || pick(others), look: { hat: 'chef', tint: 0, fit: 'none' } }];
  const g = MINIS.brawl.create([0, 1]); g.mid = 'brawl'; g.limit = 1e9; g.introT = 99; g.school = true; window.__g = g;
  addRoom(g.world, 'warm'); dressArena(g); { const wt = g.world.tick; g.world.tick = dt => { if (wt) wt(dt); moodTick(g); edgeTick(g); }; }
  setWorld(g.world); playMusic(miniSong('brawl')); IN_MINI = true; PAUSE_OK = true;
  const me = g.us[0], dm = g.us[1];
  const S = { i: 0, base: {}, evade: 0, moved: 0, jumped: false, dizzy: false, lt: 0, flash: 0, grad: 0, done: false,
    d: k => ((g.fight && g.fight[0] || {})[k] || 0) - (S.base[k] || 0) };
  const snap = () => { S.base = Object.assign({}, g.fight && g.fight[0] || {}); S.lt = 0; S.dizzy = false; };
  window.__school = S;
  const pow0 = dm.pow; dm.dummy = dummyBrain(g, S); dm.pow = 0.35;                                     // its punches are soft: this is school
  const home = () => [g.CX + 60, g.CY - 60];
  return new Promise(res => {
    let lx = me.x, ly = me.y;
    scene = {
      update(dt) {
        g.update(dt); physRunPost(g);
        if (g.done) { g.done = false; g.ranks = null; }                                // nobody wins school: keep going
        // fell out? Straight back in.
        if (!me.alive) schoolRespawn(g, me, g.CX - 200, g.CY);
        if (!dm.alive) { const [hx, hy] = home(); schoolRespawn(g, dm, hx, hy); }
        if (S.grad) { S.grad += dt; return; }
        const L = SCHOOL[S.i];
        S.lt += dt; S.flash = Math.max(0, S.flash - dt);
        if (me.out < 0 && !me.heldBy) { S.moved += Math.min(30, Math.hypot(me.x - lx, me.y - ly)); if (me.jumping && me.z > 0) S.jumped = true; }
        lx = me.x; ly = me.y;
        if (L.id === 'dizzy' && (dm.dizzy > 0 || dm.ko > 0)) S.dizzy = true;
        if (L.prog(S) >= L.need && S.flash <= 0) {
          S.i++; S.flash = 1.6; sfx('win'); crowd('cheer'); popText(g, me, pick(['NICE!', 'GOT IT!', 'GREAT!']), '#7dff8a', 1.2);
          snap(); S.moved = 0; S.jumped = false; S.evade = 0;
          if (S.i >= SCHOOL.length) {                                                  // graduated: the dummy fights for real now
            S.grad = 0.001; S.done = true; dm.dummy = null; dm.ai.grudge = null; dm.sw = 0; dm.pow = pow0;
            announce('Graduated!', true); slowmo(0.4); if (me.toy) emote(me.toy, 'dance', 1.6);
          }
        }
      },
      draw() {
        g.draw();
        // the dodge lesson's timing ring: it closes as the dummy's swing comes
        if (dm.sw > 0 && dm.toy) { const q = dm.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 0.05, q.z)); ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = dm.sw < 0.18 ? '#ff5d5d' : '#ffe680'; ctx.beginPath(); ctx.ellipse(sx, sy, 40 + dm.sw * 160, 14 + dm.sw * 56, 0, 0, 7); ctx.stroke(); ctx.restore(); }
        if (S.grad) {
          const a = Math.min(1, S.grad * 2); ctx.save(); ctx.globalAlpha = S.grad < 5 ? a : Math.max(0, 1 - (S.grad - 5));
          panel(W / 2 - 330, 150, 660, 250, '#fff4e0', '#f2c230', 22, 6);
          txt('🎓 YOU GRADUATED! 🎓', W / 2, 200, 44, '#b03a5b', 'center', 0);
          txt(`${CASTI[me.char].name} knows every move now.`, W / 2, 250, 22, INK);
          txt('The dummy is fighting back for real. Spar as long as you like.', W / 2, 290, 19, '#5a4636');
          txt('START, then Quit to title, when you are done.', W / 2, 330, 19, '#5a4636');
          ctx.restore();
          if (S.grad >= 6) txt('FREE SPARRING · START: pause or quit', W / 2, 30, 18, '#ffe680', 'center', 4);
          return;
        }
        const L = SCHOOL[S.i];
        panel(W / 2 - 400, 10, 800, 122, 'rgba(255,244,224,0.94)', INK, 16, 4);
        txt(`FIGHT SCHOOL · LESSON ${S.i + 1} / ${SCHOOL.length}`, W / 2 - 384, 30, 14, '#8a6a4a', 'left');
        txt(L.title, W / 2 - 384, 58, 28, '#b03a5b', 'left', 0);
        wrapText(L.say, 560, 17).slice(0, 2).forEach((l, j) => txt(l, W / 2 - 384, 88 + j * 22, 17, INK, 'left'));
        let kx = W / 2 + 190;
        for (const [k] of L.keys) { if (k === 'stick') { ctx.beginPath(); ctx.arc(kx, 52, 14, 0, 7); ctx.fillStyle = '#555'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); } else btnIcon(kx, 52, k, BTN[k]); kx += 40; }
        txtFit(L.keys.map(q => q[1]).join(' · '), W / 2 + 290, 84, 14, '#3a78d6', 200, 'center');
        const p = Math.min(L.need, L.prog(S));
        for (let k = 0; k < L.need; k++) { const x = W / 2 + 290 - (L.need - 1) * 15 + k * 30; ctx.beginPath(); ctx.arc(x, 112, 10, 0, 7); ctx.fillStyle = k < p ? '#3fb35a' : 'rgba(30,20,10,0.15)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
        if (S.lt > 16) txtFit('Tip: ' + L.tip, W / 2, 152, 17, '#ffe680', 900, 'center', 4);
        if (S.flash > 0) { const k = Math.min(1, (1.6 - S.flash) * 5); ctx.save(); ctx.globalAlpha = Math.min(1, S.flash * 2); txt('LESSON DONE!', W / 2, H / 2 - 60, 50 + 20 * (1 - k), '#7dff8a', 'center', 10); ctx.restore(); }
        txt('START: pause or quit', W - 16, H - 16, 14, '#e9dcc2', 'right', 3);
      },
    };
  });
}

// back on its feet in the middle of the drawer, as if nothing happened
function schoolRespawn(g, u, x, y) {
  if (u.holding) { u.holding.heldBy = null; u.holding = null; }
  if (u.heldBy) { u.heldBy.holding = null; u.heldBy = null; }
  Object.assign(u, { alive: true, out: -1, falling: 0, fs: null, hang: 0, ko: 0, stun: 0, dizzy: 0, daze: 0, z: 0, vz: 0, kx: 0, ky: 0, mvx: 0, mvy: 0,
    wasThrown: 0, jumping: false, windT: 0, charge: 0, sta: STA_MAX, hist: [], x, y, lastHit: null, sw: 0, dashCd: 0.3 });
  if (u.dummy) u.pow = 0.35;                                                      // (graduated: dummy is null and keeps its real strength)
  if (u.toy) { u.toy.root.visible = true; setMood(u.toy, 'happy'); toyAct(u.toy, 'getup'); }
  popText(g, u, u.dummy ? 'BACK AGAIN!' : 'BOING! BACK IN!', '#ffe680', 0.8); sfx('hop');
}

// the dummy's whole brain: stand near the middle and face you; stare at the wall for the sneak attack; swing
// telegraphed haymakers in the dodge lesson; mash awake when knocked out
function dummyBrain(g, S) {
  return (u, dt) => {
    const c = { x: 0, y: 0, dash: false, jump: false, act: false, grab: false, grabHold: false, punch: false, punchHold: false, hold: false, mash: false, special: false, emote: '', dashHold: false, jumpHold: false };
    if (u.ko > 0 || u.hang > 0) { c.mash = Math.random() < 0.12; return c; }
    if (u.heldBy || u.stun > 0) { u.sw = 0; return c; }
    const me = g.us[0], L = SCHOOL[S.i] ? SCHOOL[S.i].id : '';
    const hx = g.CX + 60, hy = g.CY - 60, hd = Math.hypot(hx - u.x, hy - u.y);
    const dx = me.x - u.x, dy = me.y - u.y, d = Math.hypot(dx, dy) || 1, meOk = me.alive && me.out < 0 && !me.falling;
    if (L === 'roll' && meOk) {
      // a slow, telegraphed jab: the arm pulls back while the ring closes, then a normal (soft) punch
      u.swCd = (u.swCd || 0) - dt;
      if (me.dodgeT > 0) S.rollAt = g.t;                                            // school is forgiving: a roll just before the swing counts
      if (u.sw > 0) {
        u.sw -= dt; u.face = [dx / d, dy / d]; if (u.toy) u.toy.windup = clamp(1 - u.sw / 0.62, 0, 1);
        // the swing goes now: rolling at this moment counts, whether you roll through it or out of its reach
        if (u.sw <= 0) {
          u.sw = 0; u.swCd = 1.3; c.punch = true; if (u.toy) u.toy.windup = 0;
          if (me.iframe > 0 || me.dodgeT > 0 || g.t - (S.rollAt ?? -9) < 0.45) { S.evade++; me.iframe = Math.max(me.iframe || 0, 0.03); if (!(me.dodgedT > g.t)) { me.dodgedT = g.t + 0.4; popText(g, me, 'DODGED!', '#9fe8ff', 0.9); } }
          else popText(g, me, 'TOO SLOW!', '#ffd0a0', 0.7);
        }
        return c;
      }
      const away = Math.hypot(me.x - hx, me.y - hy) > 240 || (g.edgeDist && g.edgeDist(me) < 110);     // it won't follow you far, or to the edge
      if (away) { if (hd > 30) { c.x = (hx - u.x) / hd * 0.45; c.y = (hy - u.y) / hd * 0.45; } else u.face = [dx / d, dy / d]; return c; }
      if (d > 84) { c.x = dx / d * 0.5; c.y = dy / d * 0.5; }
      else if (u.swCd <= 0 && (u.punchCd || 0) <= 0) { u.sw = 0.62; u.face = [dx / d, dy / d]; popText(g, u, '!', '#ff5d5d', 1.4); }
      return c;
    }
    u.sw = 0;
    if (hd > 150) { c.x = (hx - u.x) / hd * 0.45; c.y = (hy - u.y) / hd * 0.45; return c; }       // wander back to its spot
    if (L === 'back') u.face = [0, -1];
    else if (meOk && d < 500) u.face = [dx / d, dy / d];
    return c;
  };
}
