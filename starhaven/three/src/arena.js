'use strict';
// Starhaven (3D): the studio's fight mode. Wren, with the real controls and the real kit, against anything in the game
// that fights: the wolves and the Pale Alpha, the ash, the glass, the drowned, the Hound, the Tidecaller, Garrick and
// Vesper sparring. Each foe is the game's own, run by its own code; most come to the Training Ring, the Hound to the
// North Wall and the Tidecaller to his throne, because their fights are built into those places.
// To study her: time slowed or stopped and stepped a frame at a time; cameras from the side of the fight, from the
// front, from above, or turning round her; foes that hold still; health and paint that never run out; every move she
// makes, how long it took, what it hit and what hit her, in a log; marks on the moments that look wrong; and all of it
// sent to Claude with a note.
(function (S) {
  const Ar = S.arena = { on: false };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const A = () => S.actors;
  const $ = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // ---------------------------------------------------------------- who she can fight
  const RX = () => S.ring.RX;
  let glassFoes = [];
  const glassArena = { y: () => 0, clamp: (x, z) => [S.clamp(x, RX() - 15, RX() + 15), S.clamp(z, -16, 16)], foes: () => glassFoes };
  const spot = (i, n) => { const a = n > 1 ? (i - (n - 1) / 2) * 0.55 : 0; return [RX() + Math.sin(a) * 9, Math.cos(a) * 9 - 3]; };
  const wolf = (x, z) => { const w = A().addWolf(x, z, { hp: 4, yaw: Math.PI }); w.aggro = true; S.flags.wolvesAwake = 1; return w; };
  const ash = (kind, x, z) => { S.ash.build(); const w = S.ash.spawn(kind, 0, z); w.pos.x = x; w.home.set(x, 0, z);
    if (kind === 'warden') { w.state = 'roar'; w.st = w.t; w.aggro = true; S.ash.warden = w; S.ui.boss(w); } return w; };
  const glass = (x, z) => { const w = S.roofs.spawn(x - RX(), z, glassArena, RX()); w.yaw = Math.PI; return w; };
  const drowned = (big, x, z) => { const w = S.vault.spawn(big ? 'captain' : 'drowned', x, z); w.free = true; return w; };
  const spar = who => { const a = A(); let n = a.npcs.find(q => q.id === who); if (!n) n = a.addNpc(who, who, RX(), 6, Math.PI); Object.assign(n, { fixed: true, talk: null }); n.pos.set(RX(), 0, 6); n.yaw = Math.PI;
    S.ring.endSpar(); const w = S.ring.spar(2, who); w.pos.set(RX(), 0, 6); return w; };
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(...spot(i, n)));
  Ar.OPP = [
    ['wolf', 'Animals', 'Wolf', 'ring', n => many(n, wolf)],
    ['alpha', 'Animals', 'The Pale Alpha', 'ring', () => { const w = A().addWolf(RX(), 8, { boss: true, size: 1.6, hp: 16, yaw: Math.PI, fur: '#c4c8da', furD: '#8a90a8', furL: '#f4f6ff', mane: true, scar: true, name: 'THE PALE ALPHA' }); S.flags.wolvesAwake = 1; return [w]; }],
    ['wisp', 'The ash', 'Ash wisp', 'ring', n => many(n, (x, z) => ash('wisp', x, z))],
    ['walker', 'The ash', 'Ash walker', 'ring', n => many(n, (x, z) => ash('walker', x, z))],
    ['brute', 'The ash', 'Shielded brute', 'ring', n => many(n, (x, z) => ash('brute', x, z))],
    ['ashwarden', 'The ash', 'The Ash Warden', 'ring', () => [ash('warden', RX(), 8)]],
    ['glassling', 'The glass', 'Glassling', 'ring', n => many(n, glass)],
    ['drowned', 'The drowned', 'Drowned warden', 'ring', n => many(n, (x, z) => drowned(false, x, z))],
    ['captain', 'The drowned', 'The Warden Captain', 'ring', () => [drowned(true, RX(), 7)]],
    ['hound', 'Bosses in their places', 'The Glasswright\'s Hound (the North Wall)', 'wall', () => { const W = S.wall; W.active = true; W.foes = []; return [W.spawnHound()]; }],
    ['tidecaller', 'Bosses in their places', 'The Tidecaller (the Vault\'s throne)', 'vault', () => { const Vt = S.vault, w = Vt.spawn('tidecaller', Vt.X0 + 3 * Vt.DX, 27); Vt.foes = [w]; return [w]; }],
    ['garrick', 'Sparring', 'Garrick', 'ring', () => [spar('garrick')]],
    ['vesper', 'Sparring', 'Vesper (feints)', 'ring', () => [spar('vesper')]],
    ['mixed', 'Mixed', 'A mixed pack: wolf, wisp, glassling, drowned', 'ring', () => [wolf(...spot(0, 4)), ash('wisp', ...spot(1, 4)), glass(...spot(2, 4)), drowned(false, ...spot(3, 4))]]];
  const KITS = [['c1', 'Chapter 1: cuts, roll, bow'], ['c2', 'Chapter 2: + cartwheel, paint'], ['full', 'Everything: + aerial, silver arrows']];
  Ar.opts = { opp: 'wolf', count: 1, kit: 'full', endless: true, ink: true, hold: false, again: true, labels: true };

  // ---------------------------------------------------------------- the log: what she did, how long it took, what it did
  let log = [], marks = [], stats = null, ft = 0, prev = null, lastHit = -9, chain = 0, perfect0 = 0, foes = [], killed = new WeakSet(), dirty = true;
  const DODGE = { roll: 'shoulder roll', cart: 'cartwheel', aerial: 'front aerial', flip: 'flip' }, SPECIAL = { rise: 'rising cut', wheel: 'wheel kick', star: 'falling star', whirl: 'whirl (cut, cut, beat, cut)', lunge: 'charged lunge' };
  const fresh = () => ({ cuts: 0, landed: 0, dmg: 0, blocked: 0, taken: 0, kos: 0, parries: 0, perfects: 0, dodges: 0, arrows: 0, full: 0, paints: 0, specials: 0, counters: 0, kills: 0, best: 0 });
  function note(type, text, extra) { const e = Object.assign({ t: +ft.toFixed(2), type, text }, extra || {}); log.push(e); if (log.length > 400) log.shift(); dirty = true; return e; }
  const foeName = w => { if (!w) return 'something'; if (w.name) return w.name.charAt(0) + w.name.slice(1).toLowerCase(); const o = { spar: w.who || 'Garrick', drowned: 'Drowned warden', captain: 'Warden Captain', glassling: 'Glassling', wisp: 'Ash wisp', walker: 'Ash walker', brute: 'Shielded brute', hound: 'Hound', tidecaller: 'Tidecaller' }[w.kind]; return o ? o.charAt(0).toUpperCase() + o.slice(1) : 'Wolf'; };
  function nearest() { const p = A().player; let b = null, bd = 1e9; for (const w of A().wolves) { if (w.dead || w.gone) continue; const d = Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z); if (d < bd) { bd = d; b = w; } } return b; }

  // the game's own hurt functions, watched (and kept from ending the fight: she is never downed here)
  let hooked = false, origHurtWolf, origHurtPlayer, origEvent, origCallerEnd;
  function hook() {
    if (hooked) return; hooked = true; const a = A(); origHurtWolf = a.hurtWolf; origHurtPlayer = a.hurtPlayer; origEvent = S.story.event; origCallerEnd = S.story.vaultCallerEnd;
    a.hurtWolf = function (w, dmg, nx, nz, o) { if (!Ar.on) return origHurtWolf.apply(this, arguments); o = o || {}; const hp = w.hp, r = origHurtWolf.apply(this, arguments), p = A().player;
      if (r === false || w.hp >= hp) { if (!o.ward) { stats.blocked++; note('block', 'Blocked by ' + foeName(w) + (o.arrow ? ' (arrow)' : '') + ' while ' + w.state); } return r; }
      const d = +(hp - w.hp).toFixed(2), tags = [o.arrow ? (o.fin ? 'full-draw arrow' : 'arrow') : null, o.ward ? 'ward' : null, o.special ? SPECIAL[o.special] : null, o.stroke ? 'written stroke' : null, o.fin && !o.arrow ? 'finisher' : null, o.ctr ? 'COUNTER' : null].filter(Boolean);
      if (!o.ward && !o.arrow) stats.landed++; stats.dmg += d; if (o.ctr) stats.counters++; chain = ft - lastHit < 1.6 ? chain + 1 : 1; lastHit = ft; stats.best = Math.max(stats.best, chain);
      note('hit', 'Hit ' + foeName(w) + ' −' + d + (tags.length ? ' (' + tags.join(', ') + ')' : '') + ' · ' + Math.max(0, +w.hp.toFixed(1)) + '/' + w.maxHp + (chain > 1 ? ' · chain ' + chain : ''), { wren: p.state + (p.state === 'attack' ? ' ' + (p.combo + 1) : '') });
      return r; };
    a.hurtPlayer = function (nx, nz) { if (!Ar.on) return origHurtPlayer.apply(this, arguments); const p = A().player, hp = p.hp, taken = S.diff().taken, low = p.hp <= taken; if (low) p.hp += taken;
      origHurtPlayer.apply(this, arguments);
      if (p.hp < hp + (low ? taken : 0)) { const w = nearest(); stats.taken++; note('taken', 'Hit by ' + foeName(w) + (w ? ' (' + w.state + ')' : '') + ' while she was ' + (prev ? prev.label : p.state), { foe: w && w.kind });
        if (low) { p.hp = S.T.hearts; stats.kos++; note('ko', 'That would have downed her: health refilled'); } else if (Ar.opts.endless) p.hp = S.T.hearts; } };
    S.story.event = function (name, w) { if (!Ar.on) return origEvent.apply(this, arguments); if (name === 'special') { stats.specials++; } return Promise.resolve(); };   // no story in the studio
    S.story.vaultCallerEnd = function (w) { if (!Ar.on) return origCallerEnd && origCallerEnd.apply(this, arguments); note('kill', 'The last light out: the Tidecaller falls'); S.vault.callerDie(w); };
  }

  // what she is doing now, as a move: a new entry whenever it changes
  function moveOf(p) {
    if (p.state === 'attack') return { key: 'a' + p.st, label: (p.special ? (SPECIAL[p.special] || p.special) : 'cut ' + (p.combo + 1)) + (p.counter > 0 ? ' (counter ready)' : ''), kind: 'cut' };
    if (p.state === 'charge') return { key: 'c' + p.st, label: 'charging' + (p.lvl ? ' (level ' + p.lvl + ')' : ''), kind: 'charge' };
    if (p.state === 'lunge') return { key: 'l' + p.st, label: 'charged lunge (level ' + p.lvl + ')', kind: 'cut' };
    if (p.state === 'stroke') return { key: 's' + p.st, label: 'written stroke (paint out of a cut)', kind: 'paint' };
    if (p.state === 'roll') return { key: 'r' + p.st, label: DODGE[p.rollStyle] || 'dodge', kind: 'dodge' };
    if (p.state === 'parry') return { key: 'p' + p.st, label: 'parry', kind: 'parry' };
    if (p.state === 'bow') return { key: 'b' + p.st, label: 'bow', kind: 'bow' };
    if (p.state === 'paint') return { key: 'n' + p.st, label: 'paint', kind: 'paint' };
    if (p.state === 'hurt') return { key: 'h' + p.st, label: 'hurt', kind: 'hurt' };
    if (p.air) return { key: 'j', label: 'in the air', kind: 'air' };
    return null;
  }
  function watch(p) {
    const m = moveOf(p);
    if ((prev && prev.key) !== (m && m.key)) {
      if (prev) { prev.e.dur = +(ft - prev.e.t).toFixed(2); if (prev.kind === 'bow') { const full = (p.lastDraw || 0) >= 1; stats.arrows++; if (full) stats.full++; prev.e.text = 'bow: drawn ' + Math.round(Math.min(1, p.lastDraw || 0) * 100) + '%' + (full ? ', full' : '') + ', loosed'; } }
      if (m) { const e = note('move', m.label, { kind: m.kind }); m.e = e;
        if (m.kind === 'cut') stats.cuts++; else if (m.kind === 'dodge') stats.dodges++; else if (m.kind === 'parry') stats.parries++; else if (m.kind === 'paint') stats.paints++; }
      prev = m;
    }
    if (p.state === 'bow') p.lastDraw = p.draw;
    if ((A().perfect || 0) > perfect0) { perfect0 = A().perfect; stats.perfects++; note('perfect', 'PERFECT dodge: time slows, the next cut counters'); }
    for (const w of A().wolves) { if (w.bornT == null) w.bornT = ft; if (w.dead && !killed.has(w)) { killed.add(w); stats.kills++; note('kill', foeName(w) + ' down (' + (ft - (w.bornT || 0)).toFixed(1) + 's)'); } }
  }

  // ---------------------------------------------------------------- starting and ending a fight
  let where = null, againT = 0, mixedNext = 0;
  function setKit() { const F = S.flags, k = Ar.opts.kit; F.toldArrow = F.toldCounter = F.toldParry = 1; Object.assign(S.ash, { toldArmour: 1, toldDeflect: 1, toldGuard: 1 }); S.roofs.toldFar = 1; S.vault.toldShield = 1;   /* no lessons in the studio */
    F.armed = 1; F.canPaint = k !== 'c1' ? 1 : 0; F.dressed = k !== 'c1' ? 1 : 0; F.ranDark = k === 'full' ? 1 : 0; F.silver = k === 'full' ? 1 : 0; }
  function clearFoes() {
    const a = A(); S.ring.endSpar && S.ring.endSpar();
    for (const w of a.wolves) { if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } S.fx.unwarn && S.fx.unwarn(w); if (w.ring) S.gfx.scene.remove(w.ring); if (w.glow) S.gfx.scene.remove(w.glow); if (w.shards) w.shards.forEach(s => S.gfx.scene.remove(s.m)); if (w.orbs) w.orbs.forEach(o => { S.gfx.scene.remove(o.m); S.gfx.scene.remove(o.ring); }); }
    a.wolves.length = 0; for (const ar of a.arrows) S.gfx.scene.remove(ar.g); a.arrows.length = 0;
    if (S.ash.bolts) { for (const b of S.ash.bolts) S.gfx.scene.remove(b.g); S.ash.bolts = []; } S.ash.clearWards && S.ash.clearWards(); S.ash.warden = null;
    if (S.vault.streams) { for (const s of S.vault.streams) S.gfx.scene.remove(s.m); S.vault.streams = []; } S.vault.foes = []; S.wall.foes = []; S.wall.hound = null; glassFoes = []; S.ui.boss(null); S.cam.lock = null;
  }
  function spawn() {
    const o = Ar.OPP.find(q => q[0] === Ar.opts.opp); const made = o[4](Ar.opts.count) || [];
    for (const w of made) { w.bornT = ft; } foes = foes.filter(w => !w.dead).concat(made); note('spawn', made.map(foeName).join(', ') + (made.length > 1 ? ' come' : ' comes') + ' at her');
  }
  function place() {
    const p = A().player, o = Ar.OPP.find(q => q[0] === Ar.opts.opp); where = o[3]; S.vault.active = false; S.vault.noFights = true; S.wall.active = false;
    if (where === 'wall') { S.wall.build(); p.pos.set(S.wall.WX + 8, S.wall.Y, 0); p.yaw = -Math.PI / 2; }
    else if (where === 'vault') { S.vault.enter(3); }
    else { S.ring.build(); p.pos.set(RX(), 0, -6); p.yaw = 0; }
    p.vx = p.vz = 0; S.cam.mode = 'follow'; S.gfx.camera.up.set(0, 1, 0); S.cam.snapBehind();
  }
  Ar.start = function () {
    hook(); const a = A(), p = a.player; Ar.on = true; ft = 0; log = []; marks = []; stats = fresh(); prev = null; chain = 0; lastHit = -9; perfect0 = a.perfect || 0; foes = []; paused = false; scale = 1; mixedNext = 0;
    clearFoes(); S.studioStart(); S.story.step = 'studio'; setKit();
    const ow = S.studio.api.wrenLook(); a.dressPlayer(ow);
    p.fig.group.visible = true; p.hidden = false; p.control = true; p.state = 'free'; p.hp = S.T.hearts; p.ink = S.T.inkMax; p.inv = 0;
    for (const n of a.npcs) if (n.fig && Math.abs(n.pos.x - RX()) < 40) { n.hidden = true; n.fig.group.visible = false; }
    place(); spawn(); showUI(true); note('start', 'Fight: ' + Ar.OPP.find(q => q[0] === Ar.opts.opp)[2] + ' · kit: ' + KITS.find(k => k[0] === Ar.opts.kit)[1]);
  };
  Ar.stop = function () {
    if (!Ar.on) return; clearFoes(); Ar.on = false; S.vault.active = false; S.vault.noFights = false; S.wall.active = false; A().player.fig.group.visible = false; showUI(false); S.studio.api.back();
  };
  Ar.restart = function () { const keep = { log, marks, stats }; clearFoes(); place(); foes = []; spawn(); A().player.hp = S.T.hearts; note('start', 'Again'); };

  // ---------------------------------------------------------------- time: slowed, stopped, stepped
  let paused = false, scale = 1, stepOne = false;
  Ar.tick = function (dt) { if (stepOne) { stepOne = false; return 1 / 60 * Math.max(scale, 0.25); } return paused ? 0 : dt * scale; };
  const SPEEDS = [1, 0.5, 0.25, 0.1];

  // ---------------------------------------------------------------- cameras for looking at her
  let cam = 'game', camAng = 0, camDist = 6, orbit = 0;
  const CAMS = [['game', 'Game'], ['profile', 'Her side'], ['side', 'Side of the fight'], ['front', 'Front'], ['back', 'Behind'], ['top', 'Above'], ['orbit', 'Orbit']];
  function analysisCam(dt) {
    if (cam === 'game') return; const c = S.gfx.camera, p = A().player, w = nearest(), t = V(p.pos.x, p.pos.y + 1.0, p.pos.z);
    let axis = w ? Math.atan2(w.pos.x - p.pos.x, w.pos.z - p.pos.z) : p.yaw; if (cam === 'orbit') { orbit += dt * 0.5; axis = orbit; }
    const mid = w && cam === 'side' ? V((p.pos.x + w.pos.x) / 2, p.pos.y + 1.0, (p.pos.z + w.pos.z) / 2) : t, sep = w && cam === 'side' ? Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z) : 0;
    if (cam === 'profile') { const a2 = p.yaw + Math.PI / 2 + camAng, d2 = camDist * 0.7; c.position.set(t.x + Math.sin(a2) * d2, t.y + 0.15, t.z + Math.cos(a2) * d2); c.lookAt(t.x, t.y - 0.1, t.z); return; }
    const off = { side: Math.PI / 2, front: 0, back: Math.PI, top: 0, orbit: 0 }[cam] + camAng, a = axis + off, d = camDist + sep * 0.6;
    if (cam === 'top') { c.position.set(t.x + 0.01, t.y + d * 1.6, t.z - 0.01); c.up.set(Math.sin(axis), 0, Math.cos(axis)); c.lookAt(t); c.up.set(0, 1, 0); return; }
    const look = cam === 'side' ? mid : t; c.position.set(look.x + Math.sin(a) * d, look.y + 0.5, look.z + Math.cos(a) * d); c.lookAt(look);
  }
  // hold still: a foe that is not reeling or dying stops where it is
  Ar.holdFoe = function (w, dt) { if (!Ar.opts.hold || w.dead || /hurt|dead|stuck|fall|shatter|pant|stagger|open|stun|rise|climb|roar|end/.test(w.state)) return false; S.fx.unwarn && S.fx.unwarn(w); w.parryWin = false; if (w.ring) w.ring.position.set(w.pos.x, (w.pos.y || 0) + 0.05, w.pos.z); return true; };

  // ---------------------------------------------------------------- every frame, after the game has moved
  let uiT = 0;
  Ar.after = function (dt, k) {
    ft += k; const p = A().player; if (k > 0) watch(p);
    if (Ar.opts.endless && p.hp < S.T.hearts && p.state !== 'hurt') p.hp = S.T.hearts; if (Ar.opts.ink) p.ink = S.T.inkMax;
    if (Ar.opts.opp === 'garrick' || Ar.opts.opp === 'vesper') { const f = S.ring.foe; if (f && !foes.includes(f)) foes = [f]; }
    // all down: again, after a breath
    const live = A().wolves.filter(w => !w.dead && !w.gone).length; if (live === 0 && k > 0) { againT += k; if (againT > 1.6 && Ar.opts.again) { againT = 0; if (Ar.opts.opp === 'tidecaller' || where !== 'ring') Ar.restart(); else spawn(); } } else againT = 0;
    analysisCam(dt); labels(); uiT -= dt; if (uiT <= 0 && dirty) { uiT = 0.2; dirty = false; refresh(); }
  };

  // ---------------------------------------------------------------- the panel
  const box = $('div'); box.id = 'sfight'; const lab = $('div'); lab.id = 'sflabels';
  const css = $('style'); css.textContent = `
#sfight{--ink:#f4ecdc;--dim:#b8aecc;--gold:#e8c070;--card:#211b3c;--line:#3e3466;position:fixed;right:0;top:0;bottom:0;width:min(360px,36vw);z-index:60;background:rgba(16,13,32,.94);color:var(--ink);font:13px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;border-left:1px solid var(--line);display:none;flex-direction:column;box-sizing:border-box}
#sfight.on{display:flex}#sfight .bar{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;border-bottom:1px solid var(--line);align-items:center}
#sfight .bar b{flex:1 1 100%;font:800 11px system-ui,sans-serif;letter-spacing:.16em;color:var(--gold);text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#sfight button{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:6px 9px;font:inherit;font-size:12px;cursor:pointer;min-height:34px;touch-action:manipulation}
#sfight button.on{background:var(--gold);color:#1a1530;border-color:var(--gold)}#sfight button:hover{border-color:var(--gold)}#sfight :focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#sfight .more{flex:1;overflow:auto;padding:4px 12px 16px;overscroll-behavior:contain}#sfight h4{font:800 10px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin:12px 0 6px}
#sfight .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#sfight label.ck{display:flex;gap:8px;align-items:center;min-height:30px;color:var(--dim)}#sfight input[type=checkbox]{width:20px;height:20px;accent-color:#e8c070}
#sfight select,#sfight textarea{width:100%;box-sizing:border-box;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:7px;font:inherit;min-height:34px}#sfight textarea{min-height:64px;resize:vertical}
#sfight input[type=range]{flex:1;accent-color:#e8c070}
#sfight .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}#sfight .stats div{background:var(--card);border-radius:7px;padding:5px 4px;text-align:center}#sfight .stats b{display:block;font:700 15px ui-monospace,monospace;color:var(--ink);font-variant-numeric:tabular-nums}#sfight .stats span{font-size:10px;color:var(--dim)}
#sfight .log{font:11.5px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;background:#0e0b1e;border:1px solid var(--line);border-radius:8px;padding:6px 8px;max-height:260px;overflow:auto}
#sfight .log div{white-space:pre-wrap;overflow-wrap:anywhere}#sfight .log .hit{color:#ffd890}#sfight .log .taken,#sfight .log .ko{color:#ff8a9a}#sfight .log .perfect,#sfight .log .kill{color:#9fe8b0}#sfight .log .block{color:#a8b8d8}#sfight .log .mark{color:#0e0b1e;background:var(--gold);border-radius:4px;padding:0 4px}#sfight .log .spawn,#sfight .log .start{color:var(--dim)}
#sfight .log i{color:#7a70a0;font-style:normal}#sfight .note{color:var(--dim);font-size:12px;margin-top:4px}#sfight .ok{color:#9fe8b0}
#sflabels{position:fixed;inset:0;pointer-events:none;z-index:44}#sflabels div{position:absolute;transform:translate(-50%,-100%);font:600 11px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000,0 0 2px #000;white-space:nowrap;padding:1px 5px;border-radius:5px;background:rgba(10,8,24,.55)}#sflabels .me{color:#ffe8a0}
@media (max-width:759px){#sfight{left:0;right:0;bottom:auto;width:auto;max-height:76vh;border-left:0;border-bottom:1px solid var(--line);border-radius:0 0 14px 14px;padding-top:env(safe-area-inset-top,0px)}#sfight .more{display:none}#sfight.open .more{display:block}#sfight .bar b{flex-basis:auto;flex:1 1 40%}#sfight .log{max-height:30vh}}
@media (min-width:760px){#sfight .menu{display:none}}`;
  document.head.appendChild(css);
  const B = (t, on, fn, title) => { const b = $('button', on ? 'on' : '', t); b.type = 'button'; b.onclick = fn; if (title) { b.title = title; b.setAttribute('aria-label', title); } return b; };
  const ck = (label, key, after) => { const l = $('label', 'ck'), i = $('input'); i.type = 'checkbox'; i.checked = !!Ar.opts[key]; i.onchange = () => { Ar.opts[key] = i.checked; if (after) after(); }; l.append(i, document.createTextNode(label)); return l; };
  let statsEl, logEl, open = false;
  function build() {
    box.innerHTML = ''; const o = Ar.OPP.find(q => q[0] === Ar.opts.opp);
    const bar = $('div', 'bar'); bar.append($('b', null, '⚔ ' + o[2]));
    bar.append(B('■ Stop', false, Ar.stop, 'Stop the fight'), B(paused ? '▶' : '❚❚', paused, () => { paused = !paused; build(); }, paused ? 'Play' : 'Pause'), B('›', false, () => { paused = true; stepOne = true; build(); }, 'One frame'),
      B(scale === 1 ? '1×' : scale === 0.5 ? '½×' : scale === 0.25 ? '¼×' : '⅒×', scale < 1, () => { scale = SPEEDS[(SPEEDS.indexOf(scale) + 1) % SPEEDS.length]; build(); }, 'Speed'),
      B('⚑ Mark', false, mark, 'Mark this moment'), B('☰', open, () => { open = !open; if (open) paused = true; build(); }, 'More'));
    bar.lastChild.classList.add('menu'); box.append(bar);
    const more = $('div', 'more'); box.append(more); box.classList.toggle('open', open);
    more.append($('h4', null, 'Time'));
    { const r = $('div', 'row'); for (const s of SPEEDS) r.append(B(s === 1 ? 'full speed' : s === 0.5 ? 'half' : s === 0.25 ? 'quarter' : 'tenth', scale === s, () => { scale = s; build(); })); r.append(B('again', false, Ar.restart, 'Start this fight again')); more.append(r); }
    more.append($('h4', null, 'Camera'));
    { const r = $('div', 'row'); for (const [id, n] of CAMS) r.append(B(n, cam === id, () => { cam = id; build(); })); more.append(r);
      const r2 = $('div', 'row'), a = $('input'), d = $('input'); a.type = d.type = 'range'; a.min = -180; a.max = 180; a.value = camAng * 180 / Math.PI; a.oninput = () => { camAng = a.value * Math.PI / 180; }; a.setAttribute('aria-label', 'camera turn');
      d.min = 2; d.max = 16; d.step = 0.5; d.value = camDist; d.oninput = () => { camDist = +d.value; }; d.setAttribute('aria-label', 'camera distance'); r2.append($('span', 'note', 'turn'), a, $('span', 'note', 'far'), d); if (cam !== 'game') more.append(r2);
      if (cam === 'side') more.append($('div', 'note', 'Side: square to the line between her and the nearest foe, so every cut and dodge is seen across.')); }
    more.append($('h4', null, 'Fight'));
    const os = $('select'); os.setAttribute('aria-label', 'opponent'); let grp = null, og = null; for (const q of Ar.OPP) { if (q[1] !== grp) { grp = q[1]; og = $('optgroup'); og.label = grp; os.append(og); } const op = $('option', null, q[2]); op.value = q[0]; if (q[0] === Ar.opts.opp) op.selected = true; og.append(op); }
    os.onchange = () => { Ar.opts.opp = os.value; Ar.start(); build(); }; more.append(os);
    { const r = $('div', 'row'); r.style.marginTop = '6px'; r.append($('span', 'note', 'how many')); for (const n of [1, 2, 3]) r.append(B(String(n), Ar.opts.count === n, () => { Ar.opts.count = n; Ar.restart(); build(); })); more.append(r); }
    const ks = $('select'); ks.setAttribute('aria-label', 'kit'); for (const [k, n] of KITS) { const op = $('option', null, n); op.value = k; if (k === Ar.opts.kit) op.selected = true; ks.append(op); } ks.onchange = () => { Ar.opts.kit = ks.value; setKit(); note('start', 'Kit: ' + KITS.find(k => k[0] === ks.value)[1]); }; ks.style.marginTop = '6px'; more.append(ks);
    more.append(ck('Health never runs out', 'endless'), ck('Paint never runs out', 'ink'), ck('Foes hold still (a dummy to practise on)', 'hold'), ck('Bring them back when beaten', 'again'), ck('Labels: her move, their state and health', 'labels'));
    more.append($('h4', null, 'This fight')); statsEl = $('div', 'stats'); more.append(statsEl);
    more.append($('h4', null, 'Move log (newest first)')); logEl = $('div', 'log'); logEl.setAttribute('role', 'log'); more.append(logEl);
    more.append(S.studio.api.askBox('Ask Claude about her fighting', 'What looks wrong or could be better? e.g. "cut 2 snaps back too fast", "the cartwheel floats", "chain cut 3 into the roll", "paint needs a stronger pose". Mark the moments with ⚑: the log around each is sent too.', 'fight', 'wren', () => ({
      opponent: o[2], kit: Ar.opts.kit, speed: scale, camera: cam, stats: Object.assign({}, stats), marks: marks.map(m => ({ t: m.t, around: log.filter(e => e.t >= m.t - 3 && e.t <= m.t + 0.5).map(e => e.t + 's ' + e.text + (e.dur != null ? ' [' + e.dur + 's]' : '')) })),
      recent: log.slice(-40).map(e => e.t + 's ' + e.text + (e.dur != null ? ' [' + e.dur + 's]' : '')) })));
    dirty = true; refresh();
  }
  function mark() { const e = note('mark', '⚑ marked'); marks.push({ t: e.t }); paused = true; build(); }
  function refresh() {
    if (!statsEl || !stats) return; const acc = stats.cuts ? Math.round(stats.landed / stats.cuts * 100) + '%' : '–';
    statsEl.innerHTML = ''; for (const [v, n] of [[ft.toFixed(1) + 's', 'time'], [stats.cuts, 'cuts'], [acc, 'landed'], [stats.best, 'best chain'], [+stats.dmg.toFixed(1), 'damage'], [stats.taken, 'hits taken'], [stats.dodges, 'dodges'], [stats.perfects, 'perfect'], [stats.parries, 'parries'], [stats.counters, 'counters'], [stats.specials, 'specials'], [stats.arrows + (stats.full ? ' (' + stats.full + ')' : ''), 'arrows'], [stats.paints, 'paint'], [stats.blocked, 'blocked'], [stats.kills, 'downed'], [stats.kos, 'KOs']]) { const d = $('div'); d.append($('b', null, String(v)), $('span', null, n)); statsEl.append(d); }
    logEl.innerHTML = ''; for (const e of log.slice(-120).reverse()) { const d = $('div', e.type); d.append($('i', null, e.t.toFixed(2).padStart(6) + ' '), document.createTextNode(e.text + (e.dur != null ? '  [' + e.dur.toFixed(2) + 's]' : ''))); logEl.append(d); }
  }
  // labels over her and over each foe
  function labels() {
    if (!Ar.opts.labels) { if (lab.innerHTML) lab.innerHTML = ''; return; }
    const r = S.gfx.renderer.domElement.getBoundingClientRect(), c = S.gfx.camera, p = A().player; let html = '';
    const put = (pos, h, txt, me) => { const v = V(pos.x, (pos.y || 0) + h, pos.z).project(c); if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) return; html += `<div class="${me ? 'me' : ''}" style="left:${(r.left + (v.x * 0.5 + 0.5) * r.width).toFixed(0)}px;top:${(r.top + (-v.y * 0.5 + 0.5) * r.height).toFixed(0)}px">${txt}</div>`; };
    const m = moveOf(p), spd = Math.hypot(p.vx || 0, p.vz || 0); put(p.pos, 2.3, esc(m ? m.label + (p.state === 'bow' ? ' ' + Math.round(Math.min(1, p.draw || 0) * 100) + '%' : p.k != null ? ' ' + Math.min(1, p.k).toFixed(2) : '') : spd > S.T.walk * 1.2 ? 'running' : spd > 0.3 ? 'walking' : 'standing'), true);
    for (const w of A().wolves) if (!w.dead && !w.gone) put(w.pos, (w.h || 1) * 1.25 + 0.6, esc(foeName(w) + ' · ' + w.state + ' · ' + Math.max(0, +w.hp.toFixed(1)) + '/' + w.maxHp + (w.parryWin ? ' · PARRY NOW' : '')));
    if (lab.innerHTML !== html) lab.innerHTML = html;
  }
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[ch]);
  function showUI(on) {
    if (on) { if (!box.parentNode) document.body.append(box, lab); open = false; build(); box.classList.add('on'); }
    else { box.classList.remove('on'); lab.innerHTML = ''; }
    for (const idn of ['hud', 'touch', 'stick']) { const d = document.getElementById(idn); if (d) d.style.display = on ? '' : 'none'; }
  }
  Ar.state = () => ({ on: Ar.on, ft, paused, scale, cam, stats, log: log.slice(), marks: marks.slice() });   // (for the tests)
  Ar.set = o => { if ('paused' in o) paused = o.paused; if ('scale' in o) scale = o.scale; if ('cam' in o) cam = o.cam; if (Ar.on) build(); };
})(window.SH = window.SH || {});
