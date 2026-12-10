// Underground Syndicate — real-time one-on-one combat. Simulation runs in "sim units" (32 per world unit),
// and is mirrored every frame onto the 3D isometric pit.
(function () {
  const G = window.G, A = G.ABILITIES, T = THREE, gfx = G.gfx, S = gfx.S;
  const RAD = G.world.AR * S, ER = 16;
  const F = G.fight = { active: false, paused: false, speed: 1 };
  let P, E, projs, zones, fx, time, hitstop, phase, phaseT, hype, opp, shake, result, lastAb, stolen, tossed = 0, arena, sc, camVh = 12;

  const rand = G.rand, clamp = G.clamp;
  function clampArena(o) {
    const R2 = RAD - 20;       // a body's width short of the stone, so nobody stands inside a wall, a kerb or a brazier
    o.x = clamp(o.x, -R2, R2); o.y = clamp(o.y, -R2, R2);
    const k = (Math.abs(o.x) + Math.abs(o.y)) / (RAD - 26);
    if (k > 1.5) { const f = 1.5 / k; o.x *= f; o.y *= f; }
  }
  const SPIKES = [[-RAD, 2.6 * S], [-RAD, -2.6 * S], [2.6 * S, -RAD], [-2.6 * S, -RAD]], GRATES = [[5 * S, 0], [-5 * S, 0], [0, 5 * S], [0, -5 * S]];
  const inArena = (x, y, m) => Math.abs(x) < RAD + m && Math.abs(y) < RAD + m && Math.abs(x) + Math.abs(y) < 1.5 * RAD + m * 1.4;

  function makeEntity(h, d, look, isPlayer) {
    const C = G.CLASSES[h.cls];
    const e = {
      isPlayer, name: h.name, cls: h.cls, C, look, stats: h.stats, level: h.level, d,
      x: isPlayer ? (gfx.portrait ? 105 : -150) : (gfx.portrait ? -105 : 150), y: isPlayer ? (gfx.portrait ? 105 : 150) : (gfx.portrait ? -105 : -150), z: 0, kx: 0, ky: 0, aim: isPlayer ? (gfx.portrait ? -2.36 : -0.78) : (gfx.portrait ? 0.78 : 2.36),
      hp: d.maxHp, maxHp: d.maxHp, res: 100, shield: 0,
      basic: (h.arm && G.ABILITIES[h.arm] && G.ARM_BY && G.ARM_BY[h.arm] && G.ARM_BY[h.arm].cls === h.cls) ? h.arm : C.basic, kit: (h.slots || h.known).filter(Boolean), ult: h.ult || null, cds: {}, dodgeT: 0,
      state: 'idle', t: 0, act: null, st: {}, buffs: {}, iframe: 0, flash: 0, walk: 0, moving: false, koT: 0,
      intent: { mx: 0, my: 0, aim: 0, pt: { x: 0, y: 0 }, attack: false, queue: [] }, buf: null,
      potions: 0, ai: null, think: 0.6, strafe: 1, strafeT: 1, combo: 0, lastSeen: { x: 0, y: 0 }, auraT: 0, dmgDealt: 0, vis: null
    };
    e.intent.aim = e.aim; e.intent.pt.x = e.x + Math.cos(e.aim) * 200; e.intent.pt.y = e.y + Math.sin(e.aim) * 200;       // the walk-in copies the intended aim onto the body, so it has to start facing the foe, not due east
    return e;
  }

  // the very first fight is a lesson: an easier opponent, and losing it costs nothing and sends nobody to David (see practice() below)
  const boutsOf = st => Object.keys(st.wins || {}).reduce((n, k) => n + (st.wins[k] || 0), 0) + (st.losses || 0);
  const firstFight = (st, o) => !!(st && st.hero && o && !o.spar && !o.garden && !o.ex && !o.ascent && !o.grudge && !G.guest && !G.spectating && boutsOf(st) === 0 && !(st.deaths > 0));
  F.firstFight = o => firstFight(G.state, o);
  F.start = function (o) { if (G.clearPreview) G.clearPreview(); if (G.titleChars) G.titleChars.forEach(c => c.root.visible = false); hazT = 0; haz.length = 0; { const ar = G.world.get('arena'); if (ar.remains) ar.remains(o && (o.spar || o.garden) ? 0 : Math.random() < 0.7 ? 2 + Math.floor(Math.random() * 6) : 0); }
    opp = o; const st = G.state, h = st.hero;
    if (!o.spar && !o.garden && !G.guest) { st.boutOpen = { id: o.id, name: o.name, first: firstFight(st, o) ? 1 : 0 }; G.save(); }       // a bout in progress is written down, so closing the page mid-fight cannot undo it
    arena = G.world.get('arena'); sc = arena.scene; gfx.setScene(sc);
    if (F.P) [F.P, F.E].forEach(e => { if (e.vis) { sc.remove(e.vis.g); if (e.vis.tele) sc.remove(e.vis.tele); } });
    (fx || []).forEach(killFx); (projs || []).forEach(p => p.m && sc.remove(p.m)); (zones || []).forEach(z => z.m && sc.remove(z.m));
    gfx.clearFloats();
    const pd = G.derive(h, st);
    P = makeEntity(h, pd, G.lookOf(h, st), true);
    P.potions = st.potions + pd.freePotion; P.startPotions = st.potions;
    if (pd.ward) P.shield = pd.ward;
    const eh = { name: o.name, cls: o.cls, race: o.race, level: o.level, stats: G.baseStats(o.cls, o.race), sub: o.sub || null, feats: [], known: o.known, ult: o.ult || null, tint: o.tint, scale: o.scale, arm: o.arm || null, egg: o.egg || null };
    const prim = G.CLASSES[o.cls].primary; eh.stats[prim] += Math.floor(o.level / 2); eh.stats.con += Math.floor(o.level / 3);
    const ed = G.derive(eh, null);
    F.sabotaged = !!st.sabotage; if (st.sabotage) { ed.maxHp *= 0.85; st.sabotage = 0; }
    ed.maxHp = Math.round(ed.maxHp * o.hpMul); ed.dmgMul *= o.dmgMul * (o.level >= 3 ? 1.12 : 1.04);
    let foeGear = 0; if (G.gearRace && !o.spar) { foeGear = G.gearRace.of(o); ed.weapon += G.gearRace.W[foeGear]; ed.dr += G.gearRace.A[foeGear]; ed.dmgMul *= 1 + G.gearRace.D[foeGear]; }
    const eLook = o.look || G.lookOf(eh, null); if (!o.look && foeGear) eLook.gear = { weapon: Math.min(2, foeGear), armor: Math.min(2, foeGear) };
    if (o.id && !o.gen && !eLook.id) eLook.id = 'fighter:' + o.id;       // a named fighter is built with any approved Workshop edit (fit as well as colours)
    E = makeEntity(eh, ed, eLook, false); E.gearTier = foeGear;
    E.ai = Object.assign({ react: 0.5, aggro: 0.5, dodge: 0.1, guard: Math.min(0.6, 0.14 + o.level * 0.09), parry: Math.min(0.26, 0.02 + o.level * 0.045) }, o.ai); E.boss = o.boss;
    if (firstFight(st, o)) { const tries = st.firstTries || 0, k = Math.max(0.55, 0.78 - tries * 0.07); E.d.dmgMul *= k; E.hp = E.maxHp = Math.round(E.maxHp * Math.max(0.65, 0.85 - tries * 0.06)); E.ai.react = Math.max(E.ai.react, 0.62 + tries * 0.06); E.ai.aggro *= 0.7; E.ai.guard *= 0.5; E.ai.parry *= 0.4; E.ai.dodge *= 0.6; E.firstFight = 1; }
    G.fightTrack = o.boss ? 'boss' : 'fight';
    P.foe = E; E.foe = P;
    [P, E].forEach(makeVis);
    if (!arena.flash.parent) sc.add(arena.flash);
    projs = []; zones = []; fx = []; time = 0; hitstop = 0; shake = 0; hype = 20; lastAb = null; stolen = 0; tossed = 0; F.frenzies = 0;
    phase = 'intro'; phaseT = 1.8; result = null; F.said = 0; M = null; clearGibs(); gfx.clearBlood(sc); gfx.cine = null; F.assistUsed = 0; marks.forEach(m => m.visible = false); markN = 0;
    { const tm = (st.tally || [])[st.second]; P.second = tm && !tm.job ? tm : null; }
    if (st.bless) { P.shield += 18; st.bless = 0; }
    gfx.cam.x = 0; gfx.cam.z = 0; gfx.cam.y = 0.9; camVh = gfx.cam.vh = gfx.portrait ? 17 : 15;
    F.active = true; F.paused = false; F.P = P; F.E = E; initPoise();
    G.ui.buildHud(P, E); G.ui.banner(o.name, o.title);
    G.sfx('bell'); G.sfx('crowd');
    sync(0);
  };

  // ------------------------------------------------------------------ visuals attached to each fighter
  const basicMat = (color, op, add) => new T.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending });
  const flat = (m, a) => { m.rotation.set(-Math.PI / 2, 0, -(a || 0)); return m; };
  function makeVis(e) {
    const g = new T.Group(), c = G.makeChar(e.look); g.add(c.root);
    const ring = flat(new T.Mesh(new T.RingGeometry(0.52, 0.62, 28), basicMat(e.isPlayer ? 0xffd36b : 0xff5040, 0.7))); ring.position.y = 0.03; g.add(ring);
    const ward = new T.Mesh(new T.SphereGeometry(1.15, 14, 10), basicMat(0xffe9a0, 0.22, true)); ward.position.y = 1; ward.visible = false; g.add(ward);
    const aura = flat(new T.Mesh(new T.RingGeometry(0.9, 1, 48), basicMat(0xc8f0ff, 0.6, true))); aura.position.y = 0.05; aura.visible = false; g.add(aura);
    const auraOrbs = []; for (let i = 0; i < 5; i++) auraOrbs.push(gfx.glow(0xc8f0ff, 0.9, 0, 1, 0, g, 0.9)); auraOrbs.forEach(o => o.visible = false);
    const mark = gfx.glow(0xfff0a0, 0.8, 0, 2.5, 0, g, 0.9); mark.visible = false;
    const guard = new T.Mesh(new T.TorusGeometry(0.8, 0.05, 6, 20, Math.PI), basicMat(0x9fd0ff, 0.9, true)); guard.position.y = 1.1; guard.visible = false; g.add(guard);
    const stars = []; for (let i = 0; i < 3; i++) { const s = gfx.glow(0xffe27a, 0.35, 0, 2.3, 0, g, 1); s.visible = false; stars.push(s); }
    sc.add(g);
    e.vis = { g, c, ring, ward, aura, auraOrbs, mark, guard, stars, tele: null, teleAct: null };
  }
  function syncEntity(e) {
    const v = e.vis, X = e.x / S, Z = e.y / S;
    { const hz = e.z / S; v.hy = v.hy == null || hz >= v.hy ? hz : Math.max(hz, v.hy - 19 * (syncDt || 0)); v.g.position.set(X, v.hy, Z); if (e === P && phase === 'mortal' && M && M.gx) { v.g.position.x += M.gx; v.g.position.z += M.gy; } if (e.vgo && phase === 'fight') { v.g.position.x += e.vgo.x; v.g.position.z += e.vgo.z; } }       // whatever is dropped falls fast, but it does fall
    { const ry = Math.atan2(Math.cos(e.aim), Math.sin(e.aim)); if (v.ry == null) v.ry = ry; let d = ry - v.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); const tdt = syncDt, cap = (e.state === 'dodge' ? 34 : 17) * tdt; let stp = d * (1 - Math.pow(0.7, tdt * 60)); if (stp > cap) stp = cap; else if (stp < -cap) stp = -cap; v.ry += stp; v.c.root.rotation.y = v.ry; }       // a body takes a moment to turn
    let act = 'idle', prog = 0, glow = null, stepOv = 0;
    if (e.state !== 'ko' && !(e.down > 0)) v.lie = 0;
    if (e.state === 'ko') { act = 'ko'; prog = Math.max(e.koT, v.lie || 0); }
    else if (e.down > 0) { act = 'ko'; prog = Math.min(e.downT - e.down, e.down) * 1.7; v.lie = prog; }
    else if (e.st.stun) act = e.st.broken ? 'kneel' : 'stun';
    else if (e.state === 'dodge') { act = 'dodge'; prog = 1 - e.t / 0.22; }
    else if (e.act) {
      const ab = e.act.ab, melee = ab.type === 'melee' && !ab.spell;
      if (e.state === 'wind') { prog = 1 - e.t / (e.act.total || ab.wind || 0.01); act = melee ? 'swing' : 'cast'; if (melee) prog *= 0.5; glow = ab.color; }
      else { if (v.rAct !== e.act) { v.rAct = e.act; v.recT = Math.max(e.t, 0.01); }       // a missed or finishing blow recovers for longer: measure against the time it was actually given, or the swing plays twice
        prog = Math.max(0, 1 - e.t / v.recT); act = melee ? 'swing' : 'release'; if (melee) prog = 0.5 + prog * 0.5; }
      if (ab.type === 'dash') act = 'lunge'; if (ab.type === 'taunt') act = 'cheer';
    }
    else if (e.state === 'parry') act = 'parry';
    else if (e.charging > 0.1 && phase === 'fight') { act = e.C.ranged ? 'cast' : 'swing'; prog = e.C.ranged ? Math.min(1, e.charging * 2) : Math.min(0.3, 0.1 + e.charging * 0.5); stepOv = 2; glow = e.charging >= 0.28 ? '#ffe9a0' : null; }
    else if (phase === 'intro') act = 'salute';
    else if (phase === 'ko' || (phase === 'mortal' && M && e.isPlayer && M.t > (M.def.cheerAt || (M.def.imp || 1.2) + 0.6))) act = 'cheer';
    if (e.poseOv) { act = e.poseOv.act; prog = e.poseOv.prog || 0; }
    const povMv = e.poseOv && e.poseOv.mv; if (e.poseOv && e.poseOv.step != null) stepOv = e.poseOv.step;
    const alpha = e.buffs.stealth ? (e.isPlayer ? 0.4 : 0.1) : 1;
    if (act === 'cast' && e.state === 'wind' && glow && Math.random() < 0.6) { const ca = rand(0, 6.28), cr = rand(0.8, 1.5); gfx.emit(X + Math.cos(ca) * cr, 1.2 + rand(-0.4, 0.6), Z + Math.sin(ca) * cr, -Math.cos(ca) * cr * 3, 0, -Math.sin(ca) * cr * 3, 0.3, glow, 0); }
    let MF = 1, MS = 0; { const sp = Math.hypot(e.vx || 0, e.vy || 0), fx = e.foe ? e.foe.x - e.x : 0, fy = e.foe ? e.foe.y - e.y : 0, fd = Math.hypot(fx, fy); if (sp > 20 && fd > 1 && fd < 520) { MF = ((e.vx * fx + e.vy * fy) / (sp * fd)); MS = ((e.vx * fy - e.vy * fx) / (sp * fd)); } }
    v.c.pose({ wt: e.act ? (e.act.total || e.act.ab.wind || 0) : 0, moving: e.moving, walk: e.walk, stride: e.stride || 1, rf: Math.max(0, Math.min(1, ((RAD - 6) - Math.max(Math.abs(e.x), Math.abs(e.y), (Math.abs(e.x) + Math.abs(e.y)) / 1.5)) / (1.25 * S))), act, prog, flash: e.flash, alpha, hurt: e.hurt || 0, step: e.act ? e.act.step : stepOv, guard: e.guard > 0, sty: e.act && e.act.ab.type === 'melee' && !e.act.ab.spell ? (e.act.ab.arc < 60 ? 1 : (e.act.ab.pz || 1) >= 1.4 ? 2 : e.act.ab.arc >= 120 ? 3 : 0) : 0, mf: MF, ms: MS, ready: 1, hop: !!(e.lost && (e.lost.legL || e.lost.shinL)), stn: e.stn || (e.stn = G.stanceOf ? G.stanceOf(e) : [0, 0]), mv: povMv ? povMv : e.act ? e.act.ab.mv : (e.charging > 0.1 && A[heavyId(e)] ? A[heavyId(e)].mv : null), chg: e.charging > 0.1 && !e.act ? 1 : 0, hv: e.act && e.act.ab.heavy ? 1 : 0, hzn: e.hurtZone || '', hcr: e.hurtCrit || 0, hs: e.hurtSide || 0, hb: e.hurtBack || 0, hbig: e.hurtBig || 0, dd: e.state === 'dodge' && e.da != null ? Math.atan2(Math.sin(e.da - e.aim), Math.cos(e.da - e.aim)) : 0, cs: (e.poseOv && e.poseOv.cs) || (e.act ? e.act.ab.cs : null), tired: e.hp < e.maxHp * 0.25, crawl: !!e.crawl, wounded: e.hp < e.maxHp * 0.4 && e.hp > 0, t: time + (e.isPlayer ? 0 : 1.7), glow });
    const alive = e.state !== 'ko';
    if (alive && !F.ex && gore() && !v.c.beast) { const fr = e.hp / e.maxHp, want = fr < 0.25 ? 3 : fr < 0.45 ? 2 : fr < 0.7 ? 1 : 0; v.wounds = v.wounds || 0;
      while (v.wounds < want && v.c.body) { const w = new T.Mesh(new T.BoxGeometry(0.05 + Math.random() * 0.05, 0.22 + Math.random() * 0.22, 0.03), new T.MeshBasicMaterial({ color: 0x6a0808 })); w.position.set((Math.random() - 0.5) * 0.4, 1.0 + Math.random() * 0.45, 0.225 * (v.wounds === 1 ? -1 : 1)); w.rotation.z = (Math.random() - 0.5) * 1.6; v.c.body.add(w); v.wounds++; }
      if (fr < 0.4 && !dryKill() && Math.random() < 0.05) { gfx.splat(X + rand(-0.25, 0.25), Z + rand(-0.25, 0.25), rand(0.12, 0.3)); if (Math.random() < 0.5) gfx.emit(X, 1.1, Z, rand(-0.4, 0.4), 0, rand(-0.4, 0.4), 0.6, '#8a0c0c', 1); } }
    v.ring.visible = alive && alpha > 0.3 && !F.ex; v.ring.scale.setScalar(1 + Math.min(1, (e.charging || 0) / 0.28) * 0.45); v.ring.position.y = 0.03 - e.z / S;
    v.ward.visible = alive && e.shield > 0 && phase !== 'mortal' && phase !== 'ko'; if (v.ward.visible) v.ward.material.opacity = 0.18 + Math.sin(time * 6) * 0.06;
    v.mark.visible = alive && !!e.st.mark; v.guard.visible = alive && (!!e.buffs.counter || e.guard > 0 || (e.state === 'parry' && e.parryT > 0)); if (v.guard.visible) v.guard.rotation.y = v.c.root.rotation.y - Math.PI / 2;
    v.stars.forEach((s, i) => { s.visible = alive && !!e.st.stun; const a = time * 6 + i * 2.09; s.position.set(Math.cos(a) * 0.4, 2.25, Math.sin(a) * 0.4); });
    const au = alive && !!e.buffs.aura, ar = A.spirit_guardians.aura.radius / S;
    v.aura.visible = au; v.aura.scale.setScalar(ar);
    v.auraOrbs.forEach((o, i) => { o.visible = au; const a = time * 2.4 + i * 1.257; o.position.set(Math.cos(a) * ar * 0.8, 1 + Math.sin(time * 3 + i) * 0.3, Math.sin(a) * ar * 0.8); });
    if (alive) {
      if (e.st.burn && Math.random() < 0.5) gfx.emit(X + rand(-0.3, 0.3), rand(0.4, 1.8), Z + rand(-0.3, 0.3), 0, 2.5, 0, 0.4, 0xff8a2a, 0);
      if (e.st.poison && Math.random() < 0.3) gfx.emit(X + rand(-0.3, 0.3), rand(0.4, 1.8), Z + rand(-0.3, 0.3), 0, 1.5, 0, 0.5, 0x8fe05a, 0);
      if (e.st.slow && Math.random() < 0.3) gfx.emit(X + rand(-0.4, 0.4), 0.1, Z + rand(-0.4, 0.4), 0, 0.6, 0, 0.5, 0x9fe0ff, 0);
    }
    // telegraph for the action being wound up
    const want = e.state === 'wind' && e.act ? e.act : null;
    if (v.teleAct !== want) {
      if (v.tele) { sc.remove(v.tele); v.tele.geometry.dispose(); v.tele = null; }
      v.teleAct = want;
      if (want) {
        const ab = want.ab, hostile = !e.isPlayer, color = hostile ? 0xff3a30 : 0xffffff;
        let geo = null, px = X, pz = Z, a = want.aim;
        if (ab.type === 'melee' && (ab.wind >= 0.2 || hostile)) { const arc = ab.arc * Math.PI / 180; geo = new T.CircleGeometry((ab.range + (ab.lunge || 0) * 0.6) / S, 20, -arc / 2, arc); v.follow = true; }
        else if (ab.type === 'line') { geo = new T.PlaneGeometry(ab.range / S, ab.width * 2 / S); geo.translate(ab.range / S / 2, 0, 0); v.follow = true; }
        else if (ab.type === 'aoe' && ab.at !== 'target') { geo = new T.CircleGeometry(ab.radius / S, 32); if (ab.at === 'point') { px = want.pt.x / S; pz = want.pt.y / S; v.follow = false; } else v.follow = true; a = 0; }
        if (geo) { v.tele = flat(new T.Mesh(geo, basicMat(want.big ? 0xff1408 : color, 0.2)), a); v.tele.position.set(px, 0.04, pz); sc.add(v.tele); v.teleBig = !!want.big; }
      }
    }
    if (v.tele) { if (v.follow) v.tele.position.set(X, 0.04, Z); const u2 = 1 - e.t / (e.act.total || e.act.ab.wind || 0.01); v.tele.material.opacity = v.teleBig ? 0.24 + u2 * 0.4 + Math.sin(time * 30) * 0.06 : 0.12 + u2 * (e.isPlayer ? 0.12 : 0.3); }       // a big blow's mark starts bolder and flickers
  }

  // ------------------------------------------------------------------ transient effects
  function killFx(f) { if (f.obj) { sc.remove(f.obj); f.obj.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); }); f.obj = null; } }
  function flashLight(x, y, color, power) { const L = arena.flash; L.position.set(x / S, 1.6, y / S); L.color.set(color); L.intensity = Math.max(L.intensity, 7 + Math.sqrt(power) * 1.5); }       // bright enough to read as a hit, never enough to bleach the fighters
  function buildFx(f) {
    const g = f.obj = new T.Group(); sc.add(g);
    const k = f.k, col = f.col;
    if (k === 'slash') {
      // a blade's wake: a tapered crescent that is drawn along the path of the cut, bright at the edge and gone behind it
      const N = 26, pos = [], colr = [], c = new T.Color(col), R1 = f.r / S, a0 = f.a0 != null ? f.a0 : -f.arc / 2, a1 = f.a1 != null ? f.a1 : f.arc / 2, dir = f.dir || 1;
      const P = u => { const uu = dir > 0 ? u : 1 - u, an = a0 + (a1 - a0) * uu, th = Math.pow(Math.sin(Math.min(1, u * 1.05) * Math.PI), 0.6), ri = R1 * (1 - (f.thin || 0.24) * th), b = 0.12 + 0.88 * Math.pow(u, 1.8); return [Math.cos(an) * ri, Math.sin(an) * ri, Math.cos(an) * R1, Math.sin(an) * R1, b]; };
      for (let i = 0; i < N; i++) { const A = P(i / N), B = P((i + 1) / N); pos.push(A[0], 0, A[1], A[2], 0, A[3], B[2], 0, B[3], A[0], 0, A[1], B[2], 0, B[3], B[0], 0, B[1]); [A[4] * 0.1, A[4], B[4], A[4] * 0.1, B[4], B[4] * 0.1].forEach(v => colr.push(c.r * v, c.g * v, c.b * v)); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3));
      const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), m = new T.Mesh(geo, mat), tg = new T.Group();
      tg.rotation.x = f.tilt || 0; tg.add(m); g.add(tg); g.rotation.y = -f.a; g.position.set(f.x / S, f.h || 1.0, f.y / S); 
      f.upd = p => { mat.opacity = (f.op || 0.85) * Math.pow(Math.max(0, 1 - p), 1.4); g.scale.setScalar(0.97 + p * 0.08); };
    } else if (k === 'lance') {
      // a thrust: one hard line out to the point
      const L = f.r / S, geo = new T.BufferGeometry(), c = new T.Color(col), w = f.w || 0.16, pos = [], colr = [];
      [[0, 1], [1, 0]].forEach(ax => { const o = [0.25 * L, 0, 0], t = [L, 0, 0], l = [0.55 * L, ax[0] * w, ax[1] * w], rr = [0.55 * L, -ax[0] * w, -ax[1] * w]; [o, l, t, o, t, rr].forEach((v, i) => { pos.push(v[0], v[1], v[2]); const b = i === 2 || i === 4 ? 1 : i === 0 || i === 3 ? 0.05 : 0.6; colr.push(c.r * b, c.g * b, c.b * b); }); });
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3));
      const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), m = new T.Mesh(geo, mat); g.add(m); g.rotation.y = -f.a; g.position.set(f.x / S, f.h || 1.15, f.y / S);
      f.upd = p => { m.scale.set(0.35 + Math.min(1, p / 0.3) * 0.75, 1 + p, 1 + p); mat.opacity = Math.max(0, 1 - p * p); };
    } else if (k === 'cone') {
      const m = flat(new T.Mesh(new T.CircleGeometry(f.r / S, 18, -f.arc / 2, f.arc), basicMat(col, 0.7, true)), f.a); g.add(m); g.position.set(f.x / S, 0.7, f.y / S);
      const m2 = flat(new T.Mesh(new T.CircleGeometry(f.r / S * 0.6, 14, -f.arc / 2, f.arc), basicMat(0xfff0c0, 0.7, true)), f.a); m2.position.y = 0.2; g.add(m2);
      f.upd = p => { m.material.opacity = 0.7 * (1 - p * p); m2.material.opacity = 0.7 * (1 - p); g.scale.setScalar(0.5 + p * 0.6); };
    } else if (k === 'bolt' || k === 'trail') {
      const dx = (f.x2 - f.x1) / S, dz = (f.y2 - f.y1) / S, L = Math.hypot(dx, dz) || 0.01, a = Math.atan2(dz, dx);
      g.position.set(f.x1 / S, 1.1, f.y1 / S); g.rotation.y = -a;
      // a dash leaves a thin bright line and a tapered wake, not a slab
      const core = new T.Mesh(new T.BoxGeometry(L, k === 'bolt' ? 0.1 : 0.05, k === 'bolt' ? 0.1 : 0.05), basicMat(0xffffff, 0.9, true)); core.position.x = L / 2; g.add(core);
      if (k === 'trail') { const c = new T.Color(col), w = 0.2, geo = new T.BufferGeometry(), ps = [], cs = []; [[0, 1], [1, 0]].forEach(ax => { [[0, 0, 0, 0.02], [L, ax[0] * w, ax[1] * w, 0.85], [L, -ax[0] * w, -ax[1] * w, 0.85]].forEach(v => { ps.push(v[0], v[1], v[2]); cs.push(c.r * v[3], c.g * v[3], c.b * v[3]); }); });
        geo.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); const wake = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); g.add(wake); f.wake = wake; }
      const lines = [];
      if (k === 'bolt') {
        for (let j = 0; j < 4; j++) { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(16 * 3), 3)); const ln = new T.Line(geo, new T.LineBasicMaterial({ color: col, transparent: true, blending: T.AdditiveBlending })); g.add(ln); lines.push(ln); }
        for (let j = 0; j <= 6; j++) gfx.glow(col, 1.6, L * j / 6, 0, 0, g, 0.7);
      }
      f.upd = p => {
        core.material.opacity = 0.9 * (1 - p); core.scale.set(1, 1 - p, 1 - p); if (f.wake) f.wake.material.opacity = 0.8 * (1 - p) * (1 - p);
        lines.forEach(ln => { const ps = ln.geometry.attributes.position.array; for (let i = 0; i < 16; i++) { const e = (i === 0 || i === 15) ? 0 : 1; ps[i * 3] = L * i / 15; ps[i * 3 + 1] = rand(-0.4, 0.4) * e; ps[i * 3 + 2] = rand(-0.5, 0.5) * e; } ln.geometry.attributes.position.needsUpdate = true; ln.material.opacity = 1 - p; });
        g.children.forEach(o => { if (o.isSprite) o.material.opacity = 0.7 * (1 - p); });
      };
    } else if (k === 'blast') {
      g.position.set(f.x / S, 0, f.y / S); const r = f.r / S;
      const ring = flat(new T.Mesh(new T.RingGeometry(0.82, 1, 40), basicMat(col, 0.9, true))); ring.position.y = 0.06; g.add(ring);
      const ball = new T.Mesh(new T.SphereGeometry(1, 14, 10), basicMat(col, 0.45, true)); ball.position.y = 0.4; g.add(ball);
      const gl = gfx.glow(0xffffff, r * 2.2, 0, 0.8, 0, g, 0.5);
      let pil = null; if (f.pillar) { pil = new T.Mesh(new T.CylinderGeometry(r * 0.2, r * 0.3, 9, 14, 1, true), basicMat(col, 0.42, true)); pil.position.y = 4.5; g.add(pil); }
      f.upd = p => { ring.scale.setScalar(r * (0.5 + p * 0.7)); ring.material.opacity = 0.9 * (1 - p); ball.scale.set(r * (0.4 + p * 0.5), r * (0.3 + p * 0.5), r * (0.4 + p * 0.5)); ball.material.opacity = 0.45 * (1 - p) * (1 - p); gl.material.opacity = 0.5 * (1 - p) * (1 - p); if (pil) { pil.material.opacity = 0.42 * (1 - p) * (1 - p); pil.scale.set(1 - p * 0.5, 1, 1 - p * 0.5); } };
    } else if (k === 'dust') {
      const ring = flat(new T.Mesh(new T.RingGeometry(0.7, 1, 30), basicMat(0x9a8a78, 0.5))); g.add(ring); g.position.set(f.x / S, 0.07, f.y / S);
      f.upd = p => { ring.scale.setScalar(0.3 + f.r / S * p); ring.material.opacity = 0.5 * (1 - p); };
    } else if (k === 'ghost') {
      g.position.set(f.x / S, 0, f.y / S); const m1 = new T.Mesh(new T.CapsuleGeometry(0.3, 0.9, 3, 6), basicMat(col, 0.5, true)); m1.position.y = 0.9; g.add(m1); const m2 = new T.Mesh(new T.SphereGeometry(0.26, 8, 6), basicMat(col, 0.5, true)); m2.position.y = 1.75; g.add(m2);
      f.upd = p => { const a = Math.max(0, 0.5 * (1 - p)); m1.material.opacity = a; m2.material.opacity = a; g.visible = f.t >= 0; };
    } else if (k === 'ring') {
      const ring = flat(new T.Mesh(new T.RingGeometry(0.85, 1, 36), basicMat(col, 0.9, true))); g.add(ring); g.position.set(f.x / S, 0.06, f.y / S);
      f.upd = p => { ring.scale.setScalar(0.4 + f.r / S * p); ring.material.opacity = 0.9 * (1 - p); };
    } else if (k === 'lob') {
      gfx.glow(col, 1.8, 0, 0, 0, g, 1); g.add(new T.Mesh(new T.SphereGeometry(0.16, 8, 6), new T.MeshBasicMaterial({ color: 0xfff0c0 })));
      f.upd = p => { const x = G.lerp(f.x1, f.x2, p) / S, z = G.lerp(f.y1, f.y2, p) / S, y = 1.2 + Math.sin(p * Math.PI) * 4; g.position.set(x, y, z); gfx.emit(x, y, z, rand(-0.5, 0.5), 0, rand(-0.5, 0.5), 0.35, col, 0); };
    } else if (k === 'smoke') {
      g.position.set(f.x / S, 0, f.y / S); const balls = [];
      for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.SphereGeometry(0.6, 8, 6), basicMat(0x5a5a66, 0.5)); const a = i * 0.9; b.userData.d = [Math.cos(a), Math.sin(a)]; b.position.y = 0.5 + i * 0.18; g.add(b); balls.push(b); }
      f.upd = p => balls.forEach(b => { b.position.x = b.userData.d[0] * p * 1.6; b.position.z = b.userData.d[1] * p * 1.6; b.scale.setScalar(1 + p * 1.4); b.material.opacity = 0.5 * (1 - p); });
    } else f.upd = () => { };
  }
  function syncProj(p) {
    if (!p.m) {
      const ab = p.ab, g = p.m = new T.Group();
      if (ab.shape === 'knife' || ab.shape === 'shard') { g.add(new T.Mesh(new T.BoxGeometry(0.7, 0.07, 0.14), new T.MeshBasicMaterial({ color: ab.color }))); g.rotation.y = -p.a; if (ab.shape === 'shard') gfx.glow(ab.color, 1.2, 0, 0, 0, g, 0.7); }
      else { g.add(new T.Mesh(new T.SphereGeometry(p.r / S * 0.6, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }))); gfx.glow(ab.color, p.r / S * 6, 0, 0, 0, g, 1); }
      sc.add(g);
    }
    p.m.position.set(p.x / S, 1.05, p.y / S);
  }
  function syncZone(z) {
    if (!z.m) {
      const hostile = !z.owner.isPlayer, g = z.m = new T.Group(), r = z.r / S;
      g.add(flat(new T.Mesh(new T.CircleGeometry(r, 36), basicMat(hostile ? 0xff3a30 : 0xffffff, hostile ? 0.22 : 0.12))));
      g.add(flat(new T.Mesh(new T.RingGeometry(r * 0.95, r, 40), basicMat(hostile ? 0xff5a46 : 0xffffff, 0.8))));
      z.grow = flat(new T.Mesh(new T.RingGeometry(0.93, 1, 40), basicMat(z.ab.color, 0.9, true))); z.grow.position.y = 0.01; g.add(z.grow);
      g.position.set(z.x / S, 0.045, z.y / S); sc.add(g);
    }
    z.grow.scale.setScalar(Math.max(0.01, z.r / S * (z.delay ? z.t / z.delay : 1)));
  }

  // ------------------------------------------------------------------ helpers
  function text(e, s, col, big) { if (G.deeds && phase === 'fight' && !F.ex && !opp.spar) { if (s === 'PERFECT DODGE' && e.isPlayer) G.deeds.bump('perfect'); else if (!e.isPlayer && String(s).indexOf('WALL ') === 0) G.deeds.bump('wall'); } if (F.onText) { try { F.onText(e, s); } catch (er) { } } gfx.floatText(e.x / S, 2.3 + rand(0, 0.3), e.y / S, s, col || '#fff', big); }
  function spark(x, y, z, col, n, sp) { gfx.burst(x / S, (z || 30) / S, y / S, col, n, (sp || 160) / S, 3); }
  function addHype(v) { const h0 = hype; hype = clamp(hype + v, 0, 100); if (h0 < 80 && hype >= 80) G.sfx('cheer'); if (h0 < 100 && hype >= 100 && phase === 'fight' && P && !P.buffs.frenzy && !F.ex && !(opp && opp.drill)) frenzy(); }
  // the whole pit on its feet: for a few seconds everything you do is bigger
  function frenzy() {
    setBuff(P, 'frenzy', 6, 0); F.frenzies = (F.frenzies || 0) + 1; text(P, G.garden && G.garden.run ? 'FRENZY' : 'THE PIT ERUPTS', '#ffd36b', true); G.sfx('cheer'); G.sfx('crowd'); G.sfx('level'); shake = Math.max(shake, 8); hitstop = Math.max(hitstop, 0.08);
    fx.push({ k: 'ring', x: P.x, y: P.y, r: 260, col: '#ffd36b', t: 0, life: 0.6 }); arena.setHype(1); if (G.rumble) G.rumble(260, 0.8);
    if (counted() && G.deeds) G.deeds.bump('frenzy');
  }
  const heavyId = e => e.mastered && A[e.basic + '_m'] ? e.basic + '_m' : e.basic + '_h';      // a mastered weapon's heavy blow is its signature
  const TAUNT = { type: 'taunt', rec: 0.7, name: '' };       // short enough to fit inside a stun or a broken guard
  const TAUNTS = ['COME ON, THEN!', 'IS THAT ALL?', 'LOOK AT ME!', 'WHO IS NEXT?', 'LOUDER!'];
  function taunt(e) {
    if (phase !== 'fight' || e.state !== 'idle' || e.st.stun || time - (e.tauntT || -9) < 5) { if (e.isPlayer) G.sfx('deny'); return; }
    const foe = e.foe, big = !!(foe.st.stun || foe.st.broken);
    e.tauntT = time; e.state = 'recover'; e.t = TAUNT.rec; e.act = { ab: TAUNT, step: 0, aim: e.aim, taunt: 1, pay: big ? 12 : 8 }; e.charging = 0; e.guard = 0;
    if (e.isPlayer) { text(e, G.pick(TAUNTS), '#ffd36b', true); G.sfx('cheer'); addHype(big ? 14 : 8);  if (G.spirits) G.spirits.onTaunt(e, foe, big); } else { text(e, '…', '#ff8a6a', true); addHype(-6); }
  }
  F.taunt = () => taunt(P);
  function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; return Math.abs(d); }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1);
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  }
  function setBuff(e, k, dur, amt) { e.buffs[k] = { t: dur, amt: amt || 0 }; }
  function heal(e, v) { v = Math.round(v * e.d.healMul); e.hp = Math.min(e.maxHp, e.hp + v); text(e, '+' + v, '#7dffa0'); fx.push({ k: 'ring', x: e.x, y: e.y, r: 70, col: '#7dffa0', t: 0, life: 0.5 }); for (let hi = 0; hi < 16; hi++) { const ha = hi * 0.8; gfx.emit(e.x / S + Math.cos(ha) * 0.6, 0.2 + hi * 0.05, e.y / S + Math.sin(ha) * 0.6, -Math.sin(ha) * 1.2, rand(2, 3.5), Math.cos(ha) * 1.2, rand(0.6, 1), '#7dffa0', -0.5); } spark(e.x, e.y, 30, '#7dffa0', 14, 90); G.sfx('heal'); }

  // ------------------------------------------------------------------ floor marks: scorches, cracks and holy afterglow
  let marks = [], markN = 0, camKx = 0, camKz = 0, slowT = 0;
  // posture: every blow wears it down; when it goes, you reel and take the next one clean
  const POISE = { fighter: 120, cleric: 110, rogue: 85, sorcerer: 88, druid: 104, warlock: 86 };
  function initPoise() { [P, E].forEach(e => { if (!e || e.maxPoise) return; e.maxPoise = POISE[e.cls] * (e.boss ? 1.3 : 1) + (e.d.poise || 0); e.poise = e.maxPoise; e.poiseT = 0; e.d.speed *= 0.92; }); }
  const counted = () => phase === 'fight' && !F.ex && !opp.spar && G.deeds;
  function poiseHit(e, v, by) {
    if (!e.maxPoise || e.st.broken || e.state === 'ko' || e.hp <= 0 || F.ex) return;
    if ((e.braceT || 0) > time) v *= 0.4;                 // just been broken: braced, and much harder to break again
    e.poise -= v; e.poiseT = v >= 20 ? 1.8 : 0.9;         // a light tap interrupts recovery only briefly
    if (e.poise > 0) return;
    e.poise = e.maxPoise; e.braceT = time + 6; e.st.stun = { t: 1.3 }; e.st.broken = { t: 1.7 }; interrupt(e); e.guard = 0; e.charging = 0;
    text(e, 'POSTURE BROKEN', '#ffb070', true); G.sfx('stun'); G.sfx('clang'); shake = Math.max(shake, 12); hitstop = Math.max(hitstop, 0.14); slowT = Math.max(slowT, 0.2);
    fx.push({ k: 'ring', x: e.x, y: e.y, r: 130, col: '#ffb070', t: 0, life: 0.45 });
    if (by && by.isPlayer) { addHype(12); if (counted()) G.deeds.bump('break'); }
  }
  // full-screen punctuation: a red edge when you are hurt, a white pop on a crit, a splash when something comes off
  function screenFx(kind) { const el = document.getElementById('hitfx'); if (!el || F.ex) return; el.className = ''; void el.offsetWidth; el.className = kind; }
  function knockdown(e, t) { if (e.state === 'ko') return; e.st.stun = { t }; interrupt(e); e.down = e.downT = t; e.lastDown = time; e.vx = e.vy = 0; fx.push({ k: 'dust', x: e.x, y: e.y, r: 90, t: 0.12, life: 0.5 }); }
  // a limb comes off: it is thrown as a gib, the stump bleeds, and the fighter is worse for it
  function sever(tgt, part, att, dir, dry) { G.sfx('sever'); if (!F.ex && !(G.garden && G.garden.run)) G.sfx('roar');
    const limb = tgt.vis.c.sever(part); if (!limb) return; tgt.lost = tgt.lost || {}; tgt.lost[part] = 1;
    sc.attach(limb); const a = dir + rand(-0.6, 0.6), v = rand(3, 5.5);
    gibs.push({ m: limb, part, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rand(5.5, 8.5), rx: rand(-10, 10), rz: rand(-10, 10) });
    if (dry) spark(tgt.x, tgt.y, 30, dry, 16, 220); else { blood(tgt.x, tgt.y, 70, dir); blood(tgt.x, tgt.y, 40); } if (!dry && gore()) for (let i = 0; i < 5; i++) gfx.splat(tgt.x / S + rand(-1.2, 1.2), tgt.y / S + rand(-1.2, 1.2), rand(0.5, 1.2));
    const lk = part === 'head' ? 'head' : (/^(hand|fore|arm)/.test(part) ? 'arm' : 'leg') + part.slice(-1); tgt.limbsTaken = tgt.limbsTaken || {}; const newLimb = !tgt.limbsTaken[lk]; tgt.limbsTaken[lk] = 1;
    if (att && att.isPlayer && counted() && newLimb) G.deeds.bump('sever'); if (att && att.isPlayer) addHype(15);
    if (dry) text(tgt, 'SNAP', dry, false); else text(tgt, /^hand/.test(part) ? 'HAND OFF' : part === 'head' ? 'BEHEADED' : part === 'legR' ? 'LEGS GONE' : part === 'legL' ? 'LEG SEVERED' : /^fore/.test(part) ? 'HAND AND FOREARM' : /^shin/.test(part) ? 'OFF AT THE KNEE' : 'ARM SEVERED', '#ff3020', true);
    if (tgt.lost.legL && tgt.lost.legR && !tgt.crawl && tgt.hp > 0) { tgt.crawl = 1; interrupt(tgt); tgt.guard = 0; tgt.st.stun = { t: 0.9 }; if (att && att.isPlayer) addHype(10); if (counted() && G.deeds) G.deeds.bump('crawl'); }      // nothing left to stand on: they come at you on their belly
    hitstop = Math.max(hitstop, 0.22); slowT = 0.5; shake = Math.max(shake, 19); camVh -= 0.9; flashLight(tgt.x, tgt.y, '#ff2010', 90);
    G.sfx('crit'); G.sfx('wall'); if (att && att.isPlayer) { addHype(16); G.sfx('cheer'); } if (G.rumble) G.rumble(300, 1);
    if (part === 'legL') tgt.d.speed *= 0.6; else if (/^shin/.test(part)) tgt.d.speed *= 0.78; else tgt.d.dmgMul = (tgt.d.dmgMul || 1) * (/^fore/.test(part) ? 0.92 : 0.85);
    knockdown(tgt, 0.85); screenFx('gore');
  }
  function mark(x, y, size, kind) {
    if (!sc) return;
    if (marks.length < 26) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; sc.add(m); marks.push(m); }
    const m = marks[markN % marks.length]; markN++; if (m.parent !== sc) sc.add(m);
    m.material.map = gfx.tex(kind === 'crack' ? 'crack' : 'scorch'); m.material.color.set(kind === 'glowmark' ? 0xfff0a0 : 0xffffff); m.material.blending = kind === 'glowmark' ? T.AdditiveBlending : T.NormalBlending; m.material.opacity = kind === 'glowmark' ? 0.35 : 0.8; m.material.needsUpdate = true;
    m.position.set(x / S, 0.016 + (markN % 26) * 0.0003, y / S); m.scale.setScalar(size * 2); m.rotation.z = rand(0, 6.28); m.visible = true;
  }

  // ------------------------------------------------------------------ blood, parries, mortal blows, the Second
  const gore = () => !G.state || G.state.gore !== false;
  function blood(x, y, n, dir) { if (!gore()) return spark(x, y, 30, '#c01818', Math.ceil(n / 3), 120); gfx.blood(x / S, 1.0, y / S, n, 4.6, dir); }
  const PARRY = { fighter: [0.30, 'SHIELD BLOCK'], rogue: [0.20, 'RIPOSTE'], sorcerer: [0.27, 'SHIELD'], cleric: [0.26, 'WARDING FLARE'], druid: [0.26, 'BARK WARD'], warlock: [0.27, 'DARK WARD'] };
  function parryWindow(e) { return PARRY[e.cls][0] + (e.d.parry || 0) + Math.max(0, G.mod(e.stats.dex)) * 0.008; }
  // Each class answers a parried blow its own way.
  function parried(att, tgt, ab, o) { wear(att, 16);
    poiseHit(att, 40, tgt); tgt.ripT = time + 1.3;       // the opening a parry buys: the next blow is a riposte
    const cls = tgt.cls, resist = att.boss ? 0.6 : 1, pa = Math.atan2(att.y - tgt.y, att.x - tgt.x), near = Math.hypot(att.x - tgt.x, att.y - tgt.y) < 170;
    if (tgt.isPlayer && G.deeds && phase === 'fight' && !F.ex && !opp.spar) G.deeds.bump('parry');
    text(tgt, PARRY[cls][1] + '!', '#ffe9a0', true); G.sfx('clang'); G.sfx('perfect'); hitstop = Math.max(hitstop, 0.13); shake = Math.max(shake, 7);
    spark(tgt.x, tgt.y, 36, '#ffe9a0', 16, 240); flashLight(tgt.x, tgt.y, '#ffe9a0', 45);
    fx.push({ k: 'ring', x: tgt.x, y: tgt.y, r: 70, col: '#ffe9a0', t: 0, life: 0.3 });
    tgt.state = 'idle'; tgt.parryT = 0; tgt.parryCd = 0.25; tgt.res = Math.min(100, tgt.res + 14); tgt.act = null;
    if (tgt.isPlayer) addHype(14); else addHype(-6);
    if (o.proj) { if (cls === 'fighter' || cls === 'sorcerer') o.proj.reflect = 1; }
    else if (near) { att.st.stun = { t: (cls === 'fighter' ? 0.9 : 0.5) * resist }; interrupt(att); }
    if (cls === 'fighter' && near) { att.kx = Math.cos(pa) * 150; att.ky = Math.sin(pa) * 150; att.kBy = tgt; }
    if (cls === 'rogue' && near) { fx.push({ k: 'slash', x: tgt.x, y: tgt.y, a: pa, r: 70, arc: 1.4, col: '#cfd8e0', t: 0, life: 0.18 }); hit(tgt, att, { type: 'melee', dmg: [2, 6], stat: 'dex', color: '#cfd8e0' }, { noCounter: 1, power: 1.5 }); }
    if (cls === 'sorcerer' && near) { att.kx = Math.cos(pa) * 340 * resist; att.ky = Math.sin(pa) * 340 * resist; att.kBy = tgt; att.st.slow = { t: 1.5, amt: 0.4 }; }
    if (cls === 'cleric') { heal(tgt, G.roll([1, 6]) + G.mod(tgt.stats.wis)); if (near) att.st.slow = { t: 2.2, amt: 0.45 }; }
  }
  // The Second: one of your Tallymen in your corner. One call per bout.
  function callSecond() {
    const s2 = P.second; if (!s2 || F.assistUsed || phase !== 'fight' || P.state === 'ko') { G.sfx('deny'); return; }
    F.assistUsed = 1; const nm = s2.name.split(' ')[0];
    text(P, nm.toUpperCase() + '!', '#ffd36b', true); G.sfx('buff'); addHype(8);
    const a = Math.atan2(E.y - P.y, E.x - P.x) + 1.9, ex = { x: E.x + Math.cos(a) * 250, y: E.y + Math.sin(a) * 250 }; clampArena(ex);
    if (s2.cls === 'cleric') { heal(P, P.maxHp * 0.25); P.shield = Math.max(P.shield, 22); P.buffs.shield = { t: 6 }; fx.push({ k: 'blast', x: P.x, y: P.y, r: 60, col: '#fff0a0', t: 0, life: 0.5, pillar: 1 }); }
    else if (s2.cls === 'fighter') { fx.push({ k: 'trail', x1: ex.x, y1: ex.y, x2: E.x, y2: E.y, col: '#ffd36b', t: 0, life: 0.4 }); hit(P, E, { type: 'melee', dmg: [2, 8], stat: 'str', stun: 1.3, knock: 230, color: '#ffd36b' }, { noCounter: 1, from: a + Math.PI }); }
    else if (s2.cls === 'rogue') { for (let i = 0; i < 5; i++) { const aa = Math.atan2(E.y - ex.y, E.x - ex.x) + (i - 2) * 0.09; projs.push({ x: ex.x, y: ex.y, vx: Math.cos(aa) * 700, vy: Math.sin(aa) * 700, a: aa, r: 7, owner: P, ab: Object.assign({}, A.fan_knives, { dot: ['poison', 4, [1, 4]] }), t: 0 }); } G.sfx('swing'); }
    else { zones.push({ x: E.x, y: E.y, r: 85, delay: 0.6, t: 0, owner: P, ab: { type: 'aoe', dmg: [4, 6], stat: 'cha', fire: 1, color: '#ff8a2a', knock: 180, dot: ['burn', 3, [1, 4]] } }); fx.push({ k: 'lob', x1: ex.x, y1: ex.y, x2: E.x, y2: E.y, col: '#ff8a2a', t: 0, life: 0.6 }); G.sfx('fire'); }
  }
  // ---- mortal blows: a win is a kill, and each trade has its own way of ending things
  let M = null, gibs = [];
  function clearGibs() { gibs.forEach(g => sc.remove(g.m)); gibs = []; }
  // cut clean in two: each half goes its own way
  function halves(e, a) { const col = e.vis.c.mats[0] ? e.vis.c.mats[0].color.getHex() : 0x666666; [-1, 1].forEach(sd => { const g = new T.Group(); g.add(new T.Mesh(new T.BoxGeometry(0.34, 1.5, 0.4), new T.MeshLambertMaterial({ color: col, flatShading: true }))); const cut = new T.Mesh(new T.BoxGeometry(0.02, 1.46, 0.38), new T.MeshBasicMaterial({ color: 0x8a0c0c })); cut.position.x = -sd * 0.17; g.add(cut);
      g.position.set(e.x / S + Math.cos(a + Math.PI / 2) * sd * 0.2, 0.85, e.y / S + Math.sin(a + Math.PI / 2) * sd * 0.2); g.rotation.y = -a; sc.add(g); gibs.push({ m: g, vx: Math.cos(a + Math.PI / 2) * sd * 2.4, vz: Math.sin(a + Math.PI / 2) * sd * 2.4, vy: 2.6, rx: 0, rz: sd * 2.6 }); }); }
  // bits knocked loose by a blow that really landed
  function chunks(e, n) { for (let i = 0; i < n; i++) { const sz = rand(0.05, 0.11), m = new T.Mesh(new T.BoxGeometry(sz, sz, sz), new T.MeshLambertMaterial({ color: i % 3 ? 0x7a0c0c : 0xe6dcc4, flatShading: true })); m.position.set(e.x / S + rand(-0.2, 0.2), rand(0.9, 1.6), e.y / S + rand(-0.2, 0.2)); sc.add(m); const a = rand(0, 6.28), v = rand(1.5, 4); gibs.push({ m, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rand(3, 6), rx: rand(-12, 12), rz: rand(-12, 12) }); } }
  function makeGibs(e, ash, clean) {
    const cols = ash ? [0x3a3a3a, 0x555555, 0x222222] : e.vis.c.mats.slice(0, 5).map(m => m.color.getHex()).concat(gore() && !clean ? [0x7a0c0c, 0x5a0808, 0x8a1010] : []);
    for (let i = 0; i < (ash ? 26 : 20); i++) {
      const sz = rand(0.1, ash ? 0.2 : 0.32), m = new T.Mesh(new T.BoxGeometry(sz, sz * rand(0.6, 1.4), sz), new T.MeshLambertMaterial({ color: G.pick(cols), flatShading: true }));
      m.position.set(e.x / S + rand(-0.3, 0.3), rand(0.4, 1.7), e.y / S + rand(-0.3, 0.3)); m.castShadow = true; sc.add(m);
      const a = rand(0, 6.28), v = rand(1.5, ash ? 4 : 7); gibs.push({ m, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rand(3, 9), rx: rand(-9, 9), rz: rand(-9, 9), ash });
    }
  }
  function dryKill() { return phase === 'mortal' && M && M.def && (M.def.lead === 'frost' || M.def.lead === 'arc'); }
  function startMortal(e) { gfx.clearFloats(); if (!F.ex && !(G.garden && G.garden.run)) G.sfx('hush');
    e.st = { stun: { t: 99 } }; e.buffs = {}; interrupt(e); e.kx = e.ky = 0; e.guard = 0; e.state = 'idle'; e.hurt = 0; e.hurtZone = ''; P.hurt = 0; P.charging = P.chg = 0; P.chgUsed = 0; e.charging = e.chg = 0; [e, P].forEach(q => { if (q.vis && q.vis.c) q.vis.c.fl = null; });       // the finisher poses them from here: no flinch left over from the last blow
    P.st = {}; delete P.buffs.stealth; interrupt(P); P.state = 'idle'; P.kx = P.ky = 0; P.iframe = 9;
    projs.forEach(p => p.m && sc.remove(p.m)); projs = []; zones.forEach(z => z.m && sc.remove(z.m)); zones = [];
    const a = Math.atan2(e.y - P.y, e.x - P.x), far = Math.hypot(e.x - P.x, e.y - P.y) > 66 + 24, goTo = { x: e.x - Math.cos(a) * 66, y: e.y - Math.sin(a) * 66 }; clampArena(goTo); P.aim = a;
    const closeIn = far ? { x0: P.x, y0: P.y, x1: goTo.x, y1: goTo.y } : null; if (!far) { P.x = goTo.x; P.y = goTo.y; }       // from range, the killer crosses the sand in a few frames instead of appearing beside the body
    let def = G.mortalOf ? G.mortalOf(G.state) : Object.assign({ id: 'base' }, G.MORTAL[P.cls]);
    // the pit lends a hand: die near the spikes or a floor vent and that is what kills you
    if (def.sig !== 2 && !F.forceSit && !F.ex && !opp.garden && !(arena.inGarden && arena.inGarden()) && gore()) { const near = (L, r) => L.map(q => [q, Math.hypot(e.x - q[0], e.y - q[1])]).sort((p, q) => p[1] - q[1]).filter(q => q[1] < r)[0], sp = near(SPIKES, 140), gr = near(GRATES, 78), c = P.cls;
      if (sp && Math.random() < 0.7) def = { id: 'env_spikes', lead: 'spikes', at: sp[0], keep: 1, cast: false, imp: 1.15, word: 'IMPALED', name: { fighter: 'Shield-Rushed onto the Spikes', rogue: 'Walked Backwards onto the Spikes', sorcerer: 'Blown onto the Spikes', cleric: 'Cast Out onto the Spikes', druid: 'Thrown by the Roots', warlock: 'Dragged There by Something' }[c] || 'On the Spikes' };
      else if (gr && Math.random() < 0.7) def = { id: 'env_fire', lead: 'firepit', at: gr[0], ash: 1, fire: 1, cast: false, imp: 2.0, col: '#ff8a2a', word: 'BURNED ALIVE', name: { fighter: 'Held Down in the Vent', rogue: 'Tripped into the Vent', sorcerer: 'Fed to the Fire', cleric: 'Purified', druid: 'Given Back to the Deep', warlock: 'A Small Offering' }[c] || 'Into the Fire' }; }
    // how it ended decides how it ends: what is left of them, where they are standing, what is left of you, what the crowd wants
    if (!def.sig && !P.form && !def.at && !F.ex && gore() && !e.vis.c.beast && !(G.garden && G.garden.run)) { const lostArm = e.lost && (e.lost.armL || e.lost.foreL), edge = Math.max(Math.abs(e.x), Math.abs(e.y), (Math.abs(e.x) + Math.abs(e.y)) / 1.5) > RAD - 95, sp2 = SPIKES.some(q => Math.hypot(e.x - q[0], e.y - q[1]) < 90), want = F.forceSit, R1 = Math.random();
      let sit = null;
      if (want ? want === 'curb' : (e.crawl && R1 < 0.8)) sit = { lead: 'curb', imp: 1.5, tail: 2.6, word: 'STAMPED OUT', name: 'Put Out Like a Lamp' };
      else if (want ? want === 'ownarm' : (lostArm && R1 < 0.55)) sit = { lead: 'ownarm', imp: 1.7, tail: 3.0, word: 'BEATEN WITH IT', name: 'With Their Own Arm' };
      else if (want ? want === 'wall' : (edge && !sp2 && R1 < 0.6)) sit = { lead: 'wallsmear', imp: 1.3, tail: 3.0, word: 'SMEARED', name: 'Along the Wall' };
      else if (want ? want === 'last' : (P.hp < P.maxHp * 0.15 && R1 < 0.75)) sit = { lead: 'lastbreath', imp: 1.2, tail: 3.2, word: 'BARELY', name: 'On the Last Breath' };
      else if (want ? want === 'apart' : (hype >= 90 && R1 < 0.5)) sit = { lead: 'apart', imp: 2.7, tail: 2.6, behead: 1, keep: 0, word: 'TAKEN APART', name: 'A Piece for Every Stand' };
      else if (want ? want === 'crowdblade' : (R1 > 0.88 && R1 <= 0.94)) sit = { lead: 'crowdblade', imp: 1.7, tail: 2.5, behead: 1, word: 'THE CROWD PROVIDES', name: 'A Gift From the Stands' };
      else if (want ? want === 'grate' : (R1 > 0.84 && R1 <= 0.88 && GRATES.some(q => Math.hypot(e.x - q[0], e.y - q[1]) < 160))) sit = { lead: 'grate', imp: 1.7, tail: 2.6, gone: 1, word: 'TAKEN BELOW', name: 'Something Under the Grate' };
      else if (want ? want === 'gibbet' : R1 > 0.94) sit = { lead: 'gibbet', imp: 1.5, tail: 2.8, word: 'CAGED', name: 'The Gibbet Comes Down' };
      if (sit) { def = Object.assign({ id: 'sit_' + sit.lead, keep: 1, cast: false, sit: 1 }, sit); if (!def.keep) delete def.keep; } }
    // what is in your hand has its own way of ending things
    if (!def.sig && !def.sit && !P.form && !def.at && !F.ex && gore() && G.armOf && Math.random() < (G.state.hero.mortal ? 0.4 : 0.6)) { const aid = G.armOf(G.state.hero), kind = String(aid).split('_')[1], c = P.cls, wn = (G.ARM_BY[aid] || {}).name || 'weapon';
      const fam = kind === 'basic' ? ({ fighter: 'sword', rogue: 'dual', cleric: 'blunt', sorcerer: 'kindle', warlock: 'drink' })[c] : ({ spear: 'spear', axe: 'axe', halberd: 'halberd', hammer: 'blunt', pick: 'blunt', flail: c === 'druid' ? 'chain' : 'blunt', axes: 'dual', rapier: 'rapier', chain: 'chain', staff: c === 'cleric' || c === 'druid' ? 'staff' : 'pyre', frost: 'frost', spark: 'arc', acid: 'gnaw' })[kind];
      const WF = { spear: { lead: 'javelin', imp: 1.3, word: 'SKEWERED', name: 'The ' + wn + ', Thrown' }, sword: { lead: 'legs', imp: 1.9, word: 'SPIKED', name: 'Legs, Then the Skull' }, blunt: { lead: 'facestuck', imp: 1.0, tail: 3.7, word: 'CAVED IN', name: 'Left the ' + wn + ' in Them' },
        dual: { lead: 'gut', imp: 1.4, word: 'OPENED UP', name: 'Twenty Holes' }, rapier: { lead: 'heart', imp: 0.9, tail: 3.2, word: 'RUN THROUGH', name: 'Through the Heart, and Twisted' }, chain: { lead: 'strangle', imp: 1.8, word: 'THROTTLED', name: 'A Short Leash' }, staff: { lead: 'sweep', imp: 1.4, word: 'STAVED IN', name: 'Swept and Staved' }, axe: { lead: 'cleave', imp: 1.5, tail: 3.4, word: 'CLOVEN', name: 'Buried to the Breastbone' }, halberd: { lead: 'pin', imp: 1.7, word: 'PINNED', name: 'Hooked and Pinned' },
        kindle: { lead: 'kindle', imp: 1.7, tail: 2.4, ash: 1, fire: 1, word: 'LIT FROM INSIDE', name: 'A Lamp With a Face' }, drink: { lead: 'drink', imp: 1.9, tail: 2.3, word: 'DRUNK DRY', name: 'Every Drop of Them' }, frost: { lead: 'frost', imp: 2.2, tail: 2.6, word: 'SHATTERED', name: 'Snapped Off, Piece by Piece' },
        arc: { lead: 'arc', imp: 1.9, tail: 2.6, word: 'COOKED', name: 'Grounded Through the Spikes' }, gnaw: { lead: 'gnaw', imp: 2.0, tail: 2.6, gone: 1, word: 'EATEN', name: 'Nothing Left to Bury' }, pyre: { lead: 'pyre', imp: 1.6, tail: 2.6, ash: 1, fire: 1, word: 'BURNED ON THE STAFF', name: 'The ' + wn + ' Made a Pyre' } };
      const WF2 = { sword: { lead: 'lift', imp: 1.7, tail: 2.6, word: 'LIFTED', name: 'Run Through and Held Up' }, axe: { lead: 'limbs', imp: 2.1, tail: 2.4, behead: 1, word: 'DISMANTLED', name: 'Limb by Limb' }, blunt: { lead: 'knees', imp: 1.6, tail: 2.6, word: 'CRUSHED', name: 'Knees First' }, spear: { lead: 'stake', imp: 1.4, tail: 2.8, word: 'STAKED', name: 'Staked to the Sand' }, dual: { lead: 'hamstring', imp: 1.5, tail: 2.6, word: 'BLED OUT', name: 'Hamstrung, Then the Throat' }, rapier: { lead: 'flurry', imp: 1.9, tail: 2.6, word: 'PERFORATED', name: 'Thirty Little Holes' } };
      const alt = fam && WF2[fam] && (F.forceAlt != null ? F.forceAlt : Math.random() < 0.5); if (alt) WF[fam] = WF2[fam];
      if (fam && WF[fam] && !e.vis.c.beast) def = Object.assign({ id: 'wf_' + fam + (alt ? '2' : ''), keep: 1, cast: false, wf: 1 }, WF[fam]); if (!def.keep) delete def.keep; }
    // an animal ends it as that animal would
    if (P.form && !def.at && def.sig !== 2) { const fid = P.form.id; if (P.buffs.form) P.buffs.form.t = Math.max(P.buffs.form.t, 9);
      def = fid === 'spider' ? { id: 'f_spider', lead: 'spiderfeast', gone: 1, cast: false, imp: 2.4, word: 'EATEN', name: 'Wrapped and Eaten', col: '#e8e4f4' }
        : fid === 'bat' ? { id: 'f_bat', lead: 'drain', ash: 1, cast: false, imp: 1.8, word: 'DRAINED', name: 'Bled White', col: '#c0304a' }
        : fid === 'wolf' ? { id: 'f_wolf', lead: 'pack', cast: false, imp: 1.4, word: 'TORN', name: 'Run Down', col: '#b8c0c8' }
        : { id: 'f_bear', lead: 'devour', swallow: 1, cast: false, imp: 1.5, word: 'DEVOURED', name: 'Fed to the Beast' }; }
    if (G.state && G.state.mortalSeen && G.state.mortalSeen[def.name]) def = Object.assign({}, def, { tail: (def.tail || 2.3) * 0.6 });       // a finisher you have seen before gets to the results sooner
    M = { t: 0, e, a, f: {}, name: def.name, def, k: def.lead || def.id, closeIn };
    phase = 'mortal'; hitstop = 0.3; shake = 10; result = { win: true };
    G.ui.banner('Mortal Blow', M.name, 'win mortal'); G.sfx('bell'); G.sfx('crowd');
  }
  // two bodies are about 32 across: a finisher may close in, but the killer stops at arm's length of a standing or reeling
  // victim instead of walking into them. Only the finishers that are about contact (a grab, a stomp, a mouth) come closer,
  // and a body already on the ground is left to the finisher.
  const CONTACT = { drain: 1, strangle: 1, ninefloors: 1, liftzero: 1, curb: 1, stomp: 1, devour: 1, spiderfeast: 1, facestuck: 1, cocoon: 1, tear: 1, pack: 1, hounds: 1, onbreath: 1 };
  function spaceBodies(m) { const e = m.e; if (!e || !P || CONTACT[m.k] || m.def.close || e.state === 'ko' || e.crawl || (P.z || 0) > 4 || (e.z || 0) > 4) return;
    const po = e.poseOv && e.poseOv.act, low = po === 'kneel' || po === 'sit' || po === 'ko', min = po === 'ko' ? 0 : low ? 52 : 40;       // a kneeling or seated body pitches forward, towards the killer: it needs more room, not less if (!min) return;
    let dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy); if (d >= min) return; if (d < 0.5) { dx = -Math.cos(m.a); dy = -Math.sin(m.a); d = 1; }
    P.x = e.x + dx / d * min; P.y = e.y + dy / d * min; }
  // after the bodies are posed: a kneel, a lean or a lunge carries the torso and head well off the feet, so two people can meet
  // inside each other even with their feet apart. If the killer's torso or head is inside the victim's, the killer eases back a little
  // each frame (a visual offset kept in M.gx/gy and added to the killer's model in syncEntity, at most 0.9) until both are clear. Finishers that are about touching are left alone.
  const gv = Array.from({ length: 10 }, () => new T.Vector3());
  // a beast that closes over its meal is meant to overlap; a grab or a stomp (CONTACT) may touch, but not stand inside the other body
  const SWALLOW = { devour: 1, spiderfeast: 1, cocoon: 1, pack: 1, hounds: 1 };
  function bodyGap(m) { const e = m.e; if (!e || !P || SWALLOW[m.k] || m.def.close || !P.vis || !e.vis) return; const touch = CONTACT[m.k] ? 0.6 : 1; const pc = P.vis.c, ec = e.vis.c; if (!pc.root.parent || !ec.root.parent || !ec.root.visible || !pc.root.visible) return;
    pc.root.updateMatrixWorld(true); ec.root.updateMatrixWorld(true);
    const at = (o, v) => o && o.parent && !o.userData.gone ? o.getWorldPosition(v) : null;
    const pts = (c, i, hips) => { const L = c.limbs, out = [], a = at(L.armL, gv[i]), b = at(L.armR, gv[i + 1]), h = at(L.head, gv[i + 2]);       // the chest is between the shoulders
      if (a && b) out.push([a.add(b).multiplyScalar(0.5), 0]); else if (a || b) out.push([a || b, 0]); if (h) out.push([h, 1]);
      if (hips) [L.legL, L.legR].forEach((o, j) => { const v = at(o, gv[i + 3 + j]); if (v) out.push([v, 2]); }); return out; };
    const A = pts(pc, 0), B = pts(ec, 5, true), NEED = [[0.78, 0.6, 0.55], [0.6, 0.5, 0.5]]; let worst = 0, dx = 0, dz = 0;       // the killer's chest and head against the victim's chest, head and hips
    A.forEach(([a, ja]) => B.forEach(([b, jb]) => { const d = a.distanceTo(b), need = NEED[ja][jb] * touch; if (d < need && need - d > worst) { worst = need - d; dx = a.x - b.x; dz = a.z - b.z; } }));
    if (!worst) return; let l = Math.hypot(dx, dz); if (l < 0.05) { dx = P.x - e.x; dz = P.y - e.y; l = Math.hypot(dx, dz) || 1; }
    const step = Math.min(worst, 0.2); let gx = (m.gx || 0) + dx / l * step, gy = (m.gy || 0) + dz / l * step; const gl = Math.hypot(gx, gy); if (gl > 0.9) { gx *= 0.9 / gl; gy *= 0.9 / gl; }
    P.vis.g.position.x += gx - (m.gx || 0); P.vis.g.position.z += gy - (m.gy || 0); m.gx = gx; m.gy = gy; }
  // in an ordinary exchange a swing or a lunge leans the chest well past the feet, faster than the feet can be pushed apart: when the
  // posed chests or heads meet, both figures ease a little apart (a visual offset, at most 0.6 each, in e.vgo) and drift back once clear
  function fightGap(dt) { if (!P || !E || !P.vis || !E.vis || P.state === 'ko' || E.state === 'ko') { [P, E].forEach(e => { if (e && e.vgo) e.vgo = null; }); return; }
    const pc = P.vis.c, ec = E.vis.c; if (!pc.root.parent || !ec.root.parent || !pc.limbs || !ec.limbs) return;
    pc.root.updateMatrixWorld(true); ec.root.updateMatrixWorld(true);
    const at = (o, v) => o && o.parent && !o.userData.gone ? o.getWorldPosition(v) : null;
    const pts = (c, i) => { const L = c.limbs, out = [], a = at(L.armL, gv[i]), b = at(L.armR, gv[i + 1]), h = at(L.head, gv[i + 2]); if (a && b) out.push([a.add(b).multiplyScalar(0.5), 0]); if (h) out.push([h, 1]); return out; };
    const A = pts(pc, 0), B = pts(ec, 5), NEED = [[0.78, 0.6], [0.6, 0.5]]; let worst = 0, dx = 0, dz = 0;
    A.forEach(([a, ja]) => B.forEach(([b, jb]) => { const d = a.distanceTo(b), need = NEED[ja][jb]; if (d < need && need - d > worst) { worst = need - d; dx = a.x - b.x; dz = a.z - b.z; } }));
    const pv = P.vgo = P.vgo || { x: 0, z: 0 }, ev = E.vgo = E.vgo || { x: 0, z: 0 };
    if (!worst) { const k = Math.max(0, 1 - dt * 3); pv.x *= k; pv.z *= k; ev.x *= k; ev.z *= k; return; }
    let l = Math.hypot(dx, dz); if (l < 0.05) { dx = P.x - E.x; dz = P.y - E.y; l = Math.hypot(dx, dz) || 1; } const st = Math.min(worst, 0.15) / 2, ux = dx / l * st, uz = dz / l * st;
    const cap = o => { const m = Math.hypot(o.x, o.z); if (m > 0.6) { o.x *= 0.6 / m; o.z *= 0.6 / m; } };
    pv.x += ux; pv.z += uz; ev.x -= ux; ev.z -= uz; cap(pv); cap(ev);
    P.vis.g.position.x += ux; P.vis.g.position.z += uz; E.vis.g.position.x -= ux; E.vis.g.position.z -= uz; }
  // ---- weapons wear: clashes, blocks, parries and heavy blows crack them, and a cracked one can shatter. Then you fight on with less,
  // until you grab something off the sand: a blade the crowd throws, or a limb you took off them
  const meleeArm = e => { const ab = A[e.basic]; return ab && ab.type === 'melee' && !ab.spell; };
  function wear(e, n) { if (!e || !meleeArm(e) || e.broken || F.ex || opp.spar && opp.drill) return; const w0 = e.wear || 0; e.wear = w0 + n;
    if (w0 < 60 && e.wear >= 60) text(e, 'BLADE CRACKED', '#cfd8e0'); if (e.wear >= 100) shatter(e); }
  function weaponMeshes(e) { const c = e.vis && e.vis.c, h = c && c.wHand; if (!h) return []; const out = []; h.children.forEach(o => { if (o.userData.improv) return; const bb = new T.Box3().setFromObject(o), sz = bb.getSize(new T.Vector3()); if (Math.max(sz.x, sz.y, sz.z) > 0.2) out.push(o); }); return out; }
  function shatter(e) { e.broken = 1; e.improv = 0; e.wear = 100; e.hidW = weaponMeshes(e); e.hidW.forEach(o => { o.visible = false; });
    text(e, 'WEAPON SHATTERS', '#ffe9a0', true); G.sfx('break'); G.sfx('clang'); shake = Math.max(shake, 10); hitstop = Math.max(hitstop, 0.12);
    { const c = e.vis.c, v = new T.Vector3(); c.root.updateMatrixWorld(true); c.wHand.getWorldPosition(v); for (let i = 0; i < 14; i++) { const a = rand(0, 6.28); gfx.emit(v.x, v.y + 0.2, v.z, Math.cos(a) * rand(2, 4), rand(1, 4), Math.sin(a) * rand(2, 4), 0.7, i % 2 ? '#cfd8e0' : '#8a929c', 1); } }
    if (e.isPlayer) { G.ui.toast && G.ui.toast('Your weapon is gone. Fists hit soft: grab something off the sand. The crowd may throw you a blade.'); setTimeout(() => { if (F.active && phase === 'fight' && P.broken && Math.random() < 0.7) gift(); }, 2500); } else addHype(8); }
  function rearm(e, improv, mesh) { e.broken = improv ? 1 : 0; e.improv = improv ? 1 : 0; e.wear = improv ? 70 : 30; if (!improv) (e.hidW || []).forEach(o => { o.visible = true; });
    if (mesh) { const h = e.vis.c.wHand; (h.children.filter(o => o.userData.improv)).forEach(o => h.remove(o)); mesh.userData.improv = 1; mesh.position.set(0, 0, 0.18); mesh.rotation.set(Math.PI / 2, 0, 0); h.add(mesh); }
    if (!improv && e.vis) e.vis.c.wHand.children.filter(o => o.userData.improv).forEach(o => e.vis.c.wHand.remove(o)); }
  // a broken-handed fighter who walks over a severed arm or leg picks it up and fights with it
  function scavenge() { if (!P || !P.broken || P.improv || P.state === 'ko') return; for (let i = 0; i < gibs.length; i++) { const g = gibs[i]; if (!g.part || !g.rest || !/^(arm|leg|fore|shin)/.test(g.part)) continue; const gx = g.m.position.x * S, gy = g.m.position.z * S; if (Math.hypot(P.x - gx, P.y - gy) > ER + 16) continue;
    gibs.splice(i, 1); if (g.m.parent) g.m.parent.remove(g.m); rearm(P, true, g.m); text(P, /^leg|^shin/.test(g.part) ? 'IMPROVISED: A LEG' : 'IMPROVISED: AN ARM', '#ff8a6a', true); G.sfx('slice'); addHype(14); return; } }
  F.wearOf = e => e.wear || 0; F.shatter = e => shatter(e); F.limbsOnSand = () => gibs.filter(g => g.part && g.rest).map(g => ({ x: g.m.position.x * S, y: g.m.position.z * S, part: g.part }));
  const gpos = new T.Vector3();
  function glint(e) { const c = e.vis && e.vis.c, h = c && (c.wHand || (c.limbs && c.limbs.handR)); if (!h) return; c.root.updateMatrixWorld(true); h.getWorldPosition(gpos);
    gfx.emit(gpos.x, gpos.y + 0.25, gpos.z, 0, 0.6, 0, 0.35, '#ffffff', 0); for (let i = 0; i < 6; i++) { const a = i * 1.047; gfx.emit(gpos.x, gpos.y + 0.25, gpos.z, Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0, 0.22, '#fff6d8', 0); }
    flashLight(gpos.x * S, gpos.z * S, '#fff2c0', 14); G.sfx('glint'); }
  const pick3 = a => a[Math.floor(Math.random() * a.length)];
  function mortalStep(dt) {
    const m = M, e = m.e, cls = P.cls, def = m.def, k = m.k, IMP = def.imp || 1.2, cast = def.cast != null ? def.cast : (cls === 'sorcerer' || cls === 'cleric'); m.t += dt;
    if (m.closeIn) { const c = m.closeIn, u = Math.min(1, m.t / 0.16), uu = u * u * (3 - 2 * u); P.x = c.x0 + (c.x1 - c.x0) * uu; P.y = c.y0 + (c.y1 - c.y0) * uu; P.moving = u < 1; P.walk = (P.walk || 0) + dt * 26; if (!m.f.ci) { m.f.ci = 1; fx.push({ k: 'trail', x1: c.x0, y1: c.y0, x2: c.x1, y2: c.y1, col: '#ffffff', t: 0, life: 0.3 }); G.sfx('dash'); } if (u >= 1) { m.closeIn = null; fx.push({ k: 'dust', x: P.x, y: P.y, r: 46, t: 0, life: 0.35 }); } }
    // nobody just stands there: the killer winds up and follows through, and the victim reels and sinks, unless the sequence poses them itself
    { const PLAIN = { verdict: 1, split: 1, quake: 1, strike: 1, smite: 1, word: 1, disint: 1, meteor: 1, storm: 1, rain: 1, implode: 1, ice: 1, sink: 1, lift: 1, puppet: 1 }, VPL = { verdict: 1, split: 1, quake: 1, strike: 1, smite: 1, word: 1, disint: 1, meteor: 1, storm: 1, rain: 1, implode: 1, ice: 1 };
      if (PLAIN[k] && !m.closeIn) { const t0 = cast ? 0.12 : Math.max(0.15, IMP - 0.8);
        if (m.t < t0) P.poseOv = null;
        else if (m.t < IMP) { const u = (m.t - t0) / (IMP - t0); P.poseOv = cast ? { act: 'cast', prog: u } : { act: 'swing', mv: 'chop', prog: u < 0.8 ? 0.3 * (u / 0.8) : 0.3 + 0.2 * ((u - 0.8) / 0.2) }; if (!cast && !m.f.stepIn) { m.f.stepIn = 1; fx.push({ k: 'dust', x: P.x, y: P.y, r: 40, t: 0, life: 0.3 }); G.sfx('swing'); } }
        else if (m.t < IMP + 0.5) P.poseOv = cast ? { act: 'release', prog: (m.t - IMP) / 0.5 } : { act: 'swing', mv: 'chop', prog: 0.5 + (m.t - IMP) };
        else if (P.poseOv && (P.poseOv.mv === 'chop' || P.poseOv.act === 'release' || P.poseOv.act === 'cast')) P.poseOv = null; }
      if (VPL[k] && e.state !== 'ko') { if (m.t > 0.25 && m.t < IMP) { e.poseOv = { act: m.t > IMP - 0.6 ? 'kneel' : 'stun', prog: 0 }; if (!m.f.reel) { m.f.reel = 1; const ba = m.a; e.kx = Math.cos(ba) * 60; e.ky = Math.sin(ba) * 60; } e.x += (e.kx || 0) * dt; e.y += (e.ky || 0) * dt; e.kx *= 0.9; e.ky *= 0.9; clampArena(e); } else if (m.t >= IMP && !m.f.vclr) { m.f.vclr = 1; e.poseOv = null; } } }
    const once = (key, tt, fn) => { if (m.t >= tt && !m.f[key]) { m.f[key] = 1; fn(); } };
    const every = (key, t0, t1, step, fn) => { for (let i = 0, tt = t0; tt < t1; i++, tt += step) once(key + i, tt, () => fn(i)); };
    const col = def.col || { fighter: '#ffd36b', rogue: '#c79bff', sorcerer: '#8aff5a', cleric: '#fff0a0', druid: '#8fe07a', warlock: '#b070ff' }[cls];
    if (m.t < IMP) { P.state = 'wind'; P.act = { ab: cast ? { type: 'aoe', at: 'target', color: col, wind: IMP } : A[P.basic], step: 2, fin: 1, total: IMP, aim: m.a }; P.t = IMP - m.t; P.aim = m.a; }
    else if (m.t < IMP + 0.45 && !cast) { P.state = 'recover'; P.t = Math.max(0.01, IMP + 0.45 - m.t); }
    else { P.state = 'idle'; P.act = null; }
    // ---- the lead-in, one per blow
    if (k === 'cuts') every('c', 0.3, 1.1, 0.12, () => { const a = rand(0, 6.28); fx.push({ k: 'trail', x1: e.x + Math.cos(a) * 110, y1: e.y + Math.sin(a) * 110, x2: e.x - Math.cos(a) * 110, y2: e.y - Math.sin(a) * 110, col, t: 0, life: 0.22 }); blood(e.x, e.y, 7, a); e.flash = 0.08; G.sfx('swing'); shake = Math.max(shake, 4); });
    if (k === 'quiet') {
      once('van', 0.2, () => { fx.push({ k: 'ghost', x: P.x, y: P.y, col, t: 0, life: 0.5 }); spark(P.x, P.y, 12, col, 10, 160); P.x = e.x + Math.cos(m.a) * 66; P.y = e.y + Math.sin(m.a) * 66; clampArena(P); m.a = Math.atan2(e.y - P.y, e.x - P.x); P.aim = m.a; G.sfx('dash'); });
      once('stab', 0.62, () => { fx.push({ k: 'trail', x1: P.x, y1: P.y, x2: e.x + Math.cos(m.a) * 90, y2: e.y + Math.sin(m.a) * 90, col: '#ffffff', t: 0, life: 0.3 }); blood(e.x, e.y, 10, m.a); e.flash = 0.12; G.sfx('swing'); hitstop = Math.max(hitstop, 0.14); text(e, '…', col, true); });
    }
    if (k === 'rain') every('r', 0.25, IMP, 0.07, i => { const a = i * 2.4; fx.push({ k: 'bolt', x1: e.x + Math.cos(a) * 280, y1: e.y + Math.sin(a) * 280, x2: e.x, y2: e.y, col: i % 3 ? col : '#ffffff', t: 0, life: 0.16 }); blood(e.x, e.y, 3, a + Math.PI); e.flash = 0.05; if (i % 2) G.sfx('swing'); shake = Math.max(shake, 3); });
    if (k === 'disint') { once('beam', 0.45, () => { fx.push({ k: 'bolt', x1: P.x, y1: P.y, x2: e.x, y2: e.y, col, t: 0, life: IMP - 0.45 }); G.sfx('zap'); }); if (m.t > 0.45 && m.t < IMP) { e.flash = 0.05; gfx.emit(e.x / S + rand(-0.4, 0.4), rand(0.3, 1.8), e.y / S + rand(-0.4, 0.4), 0, 3, 0, 0.4, col, 0); } }
    if (k === 'meteor') every('m', 0.3, IMP - 0.1, 0.27, () => { const a = rand(0, 6.28), d = rand(40, 120), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d; fx.push({ k: 'blast', x, y, r: 70, col, t: 0, life: 0.45 }); fx.push({ k: 'dust', x, y, r: 110, t: 0, life: 0.6 }); mark(x, y, 2.2, 'scorch'); flashLight(x, y, col, 80); G.sfx('boom'); shake = Math.max(shake, 11); e.flash = 0.08; for (let fi = 0; fi < 10; fi++) gfx.emit(x / S + rand(-0.8, 0.8), 0.2, y / S + rand(-0.8, 0.8), 0, rand(3, 7), 0, rand(0.5, 1), fi % 2 ? '#ff8a2a' : '#ffd060', -1); });
    if (k === 'storm') every('s', 0.3, IMP, 0.09, i => { const a = rand(0, 6.28), d = rand(250, 380); fx.push({ k: 'bolt', x1: e.x + Math.cos(a) * d, y1: e.y + Math.sin(a) * d, x2: e.x, y2: e.y, col: i % 2 ? col : '#ffffff', t: 0, life: 0.18 }); e.flash = 0.06; flashLight(e.x, e.y, col, 50); if (i % 2 === 0) G.sfx('zap'); shake = Math.max(shake, 5); });
    if (k === 'strike') once('sky', 0.4, () => { zones.push({ x: e.x, y: e.y, r: 78, delay: IMP - 0.4, t: 0, owner: P, ab: { type: 'aoe', dmg: [1, 1], radiant: 1, color: col } }); G.sfx('holy'); });
    if (k === 'smite') every('g', 0.2, IMP - 0.1, 0.28, i => { fx.push({ k: 'ring', x: e.x, y: e.y, r: 230 - i * 55, col, t: 0, life: 0.45 }); e.flash = 0.06; G.sfx('holy'); });
    if (k === 'word') { once('w', 0.3, () => { fx.push({ k: 'ring', x: P.x, y: P.y, r: 420, col, t: 0, life: 0.9 }); G.sfx('holy'); text(P, '“Die.”', col, true); }); once('hush', IMP - 0.5, () => { hitstop = Math.max(hitstop, 0.28); flashLight(e.x, e.y, '#ffffff', 130); e.flash = 0.4; }); }
    if (k === 'wall') {
      once('h1', 0.35, () => { fx.push({ k: 'slash', x: P.x, y: P.y, a: m.a, r: 130, arc: 2.4, col, t: 0, life: 0.25 }); blood(e.x, e.y, 14, m.a); e.flash = 0.1; G.sfx('crit'); shake = 12; hitstop = Math.max(hitstop, 0.1); text(e, 'LAUNCHED', col, true); });
      if (m.t > 0.42 && m.t < IMP - 0.2 && !m.f.wl) { const nx = e.x + Math.cos(m.a) * 1100 * dt, ny = e.y + Math.sin(m.a) * 1100 * dt; if (inArena(nx, ny, -34)) { e.x = nx; e.y = ny; if (Math.random() < 0.5) fx.push({ k: 'dust', x: e.x, y: e.y, r: 44, t: 0, life: 0.4 }); } else { m.f.wl = 1; G.sfx('wall'); shake = 15; mark(e.x, e.y, 1.8, 'crack'); spark(e.x, e.y, 16, '#d8ccb0', 20, 260); blood(e.x, e.y, 12); } }
      once('chase', IMP - 0.25, () => { fx.push({ k: 'trail', x1: P.x, y1: P.y, x2: e.x, y2: e.y, col, t: 0, life: 0.3 }); for (let gi = 0; gi < 4; gi++) fx.push({ k: 'ghost', x: G.lerp(P.x, e.x, gi / 4), y: G.lerp(P.y, e.y, gi / 4), col, t: -gi * 0.03, life: 0.34 }); P.x = e.x - Math.cos(m.a) * 66; P.y = e.y - Math.sin(m.a) * 66; clampArena(P); G.sfx('dash'); });
    }
    if (k === 'quake') every('q', 0.3, IMP - 0.1, 0.27, i => { const a = rand(0, 6.28), d = 50 + i * 26; mark(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 1.3 + i * 0.3, 'crack'); fx.push({ k: 'dust', x: e.x, y: e.y, r: 90 + i * 40, t: 0, life: 0.5 }); fx.push({ k: 'slash', x: P.x, y: P.y, a: m.a, r: 120, arc: 2, col, t: 0, life: 0.2 }); shake = Math.max(shake, 9 + i * 2); G.sfx('wall'); e.flash = 0.07; blood(e.x, e.y, 5, m.a); });
    if (k === 'spikes') { const sx = def.at[0] * (1 - 22 / Math.hypot(def.at[0], def.at[1])), sy = def.at[1] * (1 - 22 / Math.hypot(def.at[0], def.at[1]));
      if (!m.f.s0) m.f.s0 = [e.x, e.y]; if (m.t >= 0.2 && m.t < 0.6) P.poseOv = { act: 'kick', prog: (m.t - 0.2) / 0.4 }; else if (P.poseOv && P.poseOv.act === 'kick') P.poseOv = null;
      once('shove', 0.36, () => { G.sfx('hit'); shake = Math.max(shake, 9); blood(e.x, e.y, 12, m.a); if (cls === 'sorcerer' || cls === 'cleric' || cls === 'warlock' || cls === 'druid') fx.push({ k: 'ring', x: P.x, y: P.y, r: 150, col, t: 0, life: 0.35 }); text(e, 'SHOVED', col, true); });
      if (m.t > 0.36 && m.t < 0.8) { const u = (m.t - 0.36) / 0.44, uu = u * u; e.x = m.f.s0[0] + (sx - m.f.s0[0]) * uu; e.y = m.f.s0[1] + (sy - m.f.s0[1]) * uu; e.aim = Math.atan2(-sy, -sx); if (Math.random() < 0.5) fx.push({ k: 'dust', x: e.x, y: e.y, r: 40, t: 0, life: 0.3 }); }
      once('stuck', 0.8, () => { e.x = sx; e.y = sy; e.poseOv = { act: 'hoist', prog: 0.5 }; e.z = 14; blood(e.x, e.y, 80, Math.atan2(-sy, -sx)); for (let si = 0; si < 5; si++) gfx.splat(e.x / S + rand(-1, 1), e.y / S + rand(-1, 1), rand(0.6, 1.2)); spark(e.x, e.y, 20, '#cfd8e0', 14, 240); G.sfx('wall'); G.sfx('crit'); shake = Math.max(shake, 18); hitstop = Math.max(hitstop, 0.16); text(e, 'ON THE SPIKES', '#ff3020', true); });
      if (m.t > 0.8) { e.x = sx; e.y = sy; e.z = 14; e.flash = m.t < IMP ? 0.03 : 0; if (Math.random() < 0.5) blood(e.x, e.y, 4, Math.atan2(-sy, -sx)); if (m.t > 0.95 && m.t < IMP) P.poseOv = { act: 'cheer', prog: 0 }; }
      once('slump', IMP + 0.05, () => { e.poseOv = { act: 'stun', prog: 0 }; P.poseOv = null; }); if (m.t > IMP) { e.state = 'idle'; e.st = { stun: { t: 9 } }; } }
    if (k === 'firepit') { const gx = def.at[0], gy = def.at[1]; if (!m.f.s0) m.f.s0 = [e.x, e.y]; if (m.t >= 0.2 && m.t < 0.6) P.poseOv = { act: 'kick', prog: (m.t - 0.2) / 0.4 }; else if (P.poseOv && P.poseOv.act === 'kick') P.poseOv = null;
      once('shove', 0.36, () => { G.sfx('hit'); shake = Math.max(shake, 8); text(e, 'INTO THE VENT', col, true); });
      if (m.t > 0.36 && m.t < 0.7) { const u = (m.t - 0.36) / 0.34; e.x = m.f.s0[0] + (gx - m.f.s0[0]) * u; e.y = m.f.s0[1] + (gy - m.f.s0[1]) * u; }
      once('lit', 0.7, () => { e.x = gx; e.y = gy; e.poseOv = { act: 'stun', prog: 0 }; G.sfx('fire'); G.sfx('boom'); fx.push({ k: 'blast', x: gx, y: gy, r: 70, col: '#ff8a2a', t: 0, life: 0.5 }); mark(gx, gy, 1.8, 'scorch'); shake = Math.max(shake, 12); });
      if (m.t > 0.7 && m.t < IMP) { e.x = gx + rand(-3, 3); e.y = gy + rand(-3, 3); e.z = Math.max(0, 6 * Math.sin(m.t * 22)); for (let fi = 0; fi < 5; fi++) gfx.emit(gx / S + rand(-0.5, 0.5), rand(0.1, 1.6), gy / S + rand(-0.5, 0.5), rand(-0.4, 0.4), rand(3, 8), rand(-0.4, 0.4), rand(0.4, 0.9), fi % 2 ? '#ff8a2a' : '#ffd060', -1); if (Math.random() < 0.3) gfx.emit(gx / S, 1.8, gy / S, rand(-0.5, 0.5), rand(1, 2), rand(-0.5, 0.5), 1.4, '#2a2420', 0); flashLight(gx, gy, '#ff8a2a', 50 + rand(0, 30)); const dk = Math.min(1, (m.t - 0.7) / (IMP - 0.7)); e.vis.c.mats && e.vis.c.mats.forEach(mm => mm.color.lerp(new T.Color(0x14100e), 0.035 + dk * 0.02)); if (m.t > 1.1) P.poseOv = { act: 'cheer', prog: 0 }; }
      every('scr', 0.9, IMP - 0.1, 0.4, () => { text(e, pick3(['BURNING', 'SCREAMING', 'COOKING']), '#ff8a2a', false); G.sfx('fire'); }); once('pv', IMP, () => { P.poseOv = null; }); }
    if (k === 'devour') { once('turn', 0.12, () => { if (!P.form && G.forms) { try { P.buffs.form = P.buffs.form || { t: 6, amt: 0 }; G.forms.start(P, 'bear', { buff: { form: [6, 0] }, color: col }); m.f.madeForm = 1; } catch (er) { } } text(P, 'THE BEAST', col, true); G.sfx('buff'); });
      if (!m.f.p0) m.f.p0 = [P.x, P.y]; if (m.t > 0.55 && m.t < IMP) { const u = Math.min(1, (m.t - 0.55) / 0.3), tx = e.x - Math.cos(m.a) * 22, ty = e.y - Math.sin(m.a) * 22; P.x = m.f.p0[0] + (tx - m.f.p0[0]) * u; P.y = m.f.p0[1] + (ty - m.f.p0[1]) * u; P.moving = u < 1; P.walk = (P.walk || 0) + dt * 22; }
      every('bite', 0.85, IMP, 0.12, i => { blood(e.x, e.y, 16, m.a + rand(-1, 1)); e.flash = 0.06; G.sfx('hit'); shake = Math.max(shake, 8); e.vis.g.scale.setScalar(Math.max(0.3, 1 - i * 0.2)); });
      once('gulp', IMP + 0.5, () => { text(P, 'SWALLOWED', col, true); G.sfx('wall'); shake = Math.max(shake, 8); });
      once('out', IMP + 1.0, () => { const bx = P.x - Math.cos(m.a) * 46, by = P.y - Math.sin(m.a) * 46, ox = e.x, oy = e.y; e.x = bx; e.y = by; chunks(e, 16); chunks(e, 16); chunks(e, 12); e.x = ox; e.y = oy; blood(bx, by, 90, m.a + Math.PI); for (let si = 0; si < 6; si++) gfx.splat((bx - Math.cos(m.a) * rand(10, 110)) / S, (by - Math.sin(m.a) * rand(10, 110)) / S + rand(-0.5, 0.5), rand(0.6, 1.3)); for (let bi = 0; bi < 30; bi++) gfx.emit(bx / S, rand(0.3, 1.0), by / S, -Math.cos(m.a) * rand(3, 9) + rand(-1, 1), rand(1, 4), -Math.sin(m.a) * rand(3, 9) + rand(-1, 1), rand(0.5, 1), bi % 4 ? '#8a0c0c' : '#e6dcc4', 1); fx.push({ k: 'dust', x: bx, y: by, r: 120, t: 0, life: 0.6 }); text({ x: bx, y: by, vis: P.vis, isPlayer: false }, 'WHAT WAS LEFT', '#ff3020', true); G.sfx('boom'); G.sfx('cheer'); shake = Math.max(shake, 16); hitstop = Math.max(hitstop, 0.12); });
      once('back', IMP + 1.9, () => { if (m.f.madeForm && P.form && G.forms) { try { G.forms.end(P, true); delete P.buffs.form; } catch (er) { } } }); }
    if (k === 'pack') every('p', 0.2, IMP - 0.05, 0.14, i => { const a = i * 2.1 + 0.4, x1 = e.x + Math.cos(a) * 200, y1 = e.y + Math.sin(a) * 200; fx.push({ k: 'ghost', x: G.lerp(x1, e.x, 0.5), y: G.lerp(y1, e.y, 0.5), col, t: 0, life: 0.3 }); fx.push({ k: 'trail', x1, y1, x2: e.x, y2: e.y, col: i % 2 ? col : '#ffffff', t: 0, life: 0.2 }); blood(e.x, e.y, 9, a + Math.PI); e.flash = 0.08; e.x += Math.cos(a + Math.PI) * 7; e.y += Math.sin(a + Math.PI) * 7; G.sfx(i % 2 ? 'hit' : 'swing'); shake = Math.max(shake, 6); });
    if (k === 'sink') { every('k', 0.2, IMP, 0.22, i => { fx.push({ k: 'ring', x: e.x, y: e.y, r: 200 - i * 34, col, t: 0, life: 0.4 }); fx.push({ k: 'dust', x: e.x, y: e.y, r: 70 + i * 16, t: 0, life: 0.5 }); mark(e.x + rand(-30, 30), e.y + rand(-30, 30), 1.2 + i * 0.3, 'crack'); G.sfx('wall'); shake = Math.max(shake, 6 + i * 2); }); if (m.t > 0.45 && m.t < IMP) { e.z -= dt * 34; e.flash = 0.03; } }
    if (k === 'lift') { if (m.t > 0.2 && m.t < IMP - 0.12) { e.z = Math.min(95, e.z + dt * 150); e.flash = 0.04; if (Math.random() < 0.7) gfx.emit(e.x / S + rand(-0.3, 0.3), e.z / S + rand(0.2, 1.6), e.y / S + rand(-0.3, 0.3), rand(-1, 1), rand(-2, 0), rand(-1, 1), 0.4, col, 0); } once('lf', 0.2, () => { fx.push({ k: 'ring', x: e.x, y: e.y, r: 120, col, t: 0, life: 0.5 }); G.sfx('holy'); }); once('dr', IMP - 0.12, () => { e.z = 0; G.sfx('wall'); mark(e.x, e.y, 2.6, 'crack'); }); }
    if (k === 'impale') every('i', 0.25, IMP, 0.16, i => { const a = i * 1.26, ox = Math.cos(a) * 46, oy = Math.sin(a) * 46; fx.push({ k: 'bolt', x1: e.x + ox * 4, y1: e.y + oy * 4 - 260, x2: e.x + ox * 0.3, y2: e.y + oy * 0.3, col: '#e8eef4', t: 0, life: 0.2 }); blood(e.x, e.y, 10, a); e.flash = 0.1; G.sfx('crit'); shake = Math.max(shake, 8); hitstop = Math.max(hitstop, 0.05); text(e, i % 2 ? '' : 'PINNED', col); });
    if (k === 'spin') every('n', 0.25, IMP - 0.1, 0.22, i => { fx.push({ k: 'slash', x: P.x, y: P.y, a: m.a + (i % 2 ? 0.9 : -0.9), r: 140, arc: 3.0, col, t: 0, life: 0.22 }); blood(e.x, e.y, 12, m.a + i); e.flash = 0.09; G.sfx('swing'); shake = Math.max(shake, 7); });
    // ---- showier work: the body is part of the act
    const hold = (act, t0, dur) => { if (m.t >= t0 && m.t < t0 + dur) P.poseOv = { act, prog: (m.t - t0) / dur }; else if (P.poseOv && P.poseOv.act === act && m.t >= t0 + dur) P.poseOv = null; };
    if (k === 'stomp') { once('trip', 0.25, () => { fx.push({ k: 'slash', x: P.x, y: P.y, a: m.a, r: 120, arc: 2.2, col, t: 0, life: 0.22 }); e.state = 'ko'; e.koT = 0; e.st = {}; blood(e.x, e.y, 14, m.a); G.sfx('hit'); shake = Math.max(shake, 9); text(e, 'DOWN', col, true); });
      once('walk', 0.55, () => { P.x = e.x - Math.cos(m.a) * 34; P.y = e.y - Math.sin(m.a) * 34; clampArena(P); fx.push({ k: 'dust', x: P.x, y: P.y, r: 50, t: 0, life: 0.4 }); }); hold('stomp', IMP - 0.5, 0.75); }
    if (k === 'cuts' || k === 'pack') {       // the killer is the thing doing the cutting: in and through, from a new side each time
      if (k === 'pack') once('wf', 0.1, () => { if (!P.form && G.forms) { try { P.buffs.form = P.buffs.form || { t: 6, amt: 0 }; G.forms.start(P, 'wolf', { buff: { form: [6, 0] }, color: col }); m.f.madeForm = 1; } catch (er) { } } });
      if (m.t > 0.2 && m.t < IMP) e.poseOv = { act: 'stun', prog: 0 };
      every('dash', 0.3, IMP, 0.17, i => { const a2 = m.a + Math.PI + (i % 2 ? 1 : -1) * (0.7 + i * 0.55), ox = P.x, oy = P.y; P.x = e.x + Math.cos(a2) * 62; P.y = e.y + Math.sin(a2) * 62; clampArena(P); P.aim = Math.atan2(e.y - P.y, e.x - P.x); fx.push({ k: 'trail', x1: ox, y1: oy, x2: P.x, y2: P.y, col, t: 0, life: 0.25 }); fx.push({ k: 'dust', x: P.x, y: P.y, r: 34, t: 0, life: 0.3 }); m.f.dashT = m.t; blood(e.x, e.y, 9, a2 + Math.PI); e.flash = 0.05; e.aim += 0.9; shake = Math.max(shake, 5); G.sfx('swing'); });
      if (m.f.dashT != null && m.t < IMP + 0.3) P.poseOv = { act: 'swing', prog: 0.3 + Math.min(1, (m.t - m.f.dashT) / 0.17) * 0.6 }; else if (m.t >= IMP + 0.3 && P.poseOv && P.poseOv.act === 'swing') P.poseOv = null;
      once('pkback', IMP + 1.9, () => { if (m.f.madeForm && P.form && G.forms) { try { G.forms.end(P, true); delete P.buffs.form; } catch (er) { } } }); }
    if (k === 'rain') { if (m.t > 0.2 && m.t < IMP) { P.poseOv = { act: 'release', cs: 'throw', prog: ((m.t * 1000) % 150) / 150 }; e.poseOv = { act: 'stun', prog: 0 }; } else if (P.poseOv && P.poseOv.cs === 'throw') P.poseOv = null; }
    if (k === 'spiderfeast') { const W1 = IMP * 0.55;
      if (!m.f.web) { const cm = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), new T.MeshLambertMaterial({ color: 0xe8e4f4, transparent: true, opacity: 0, flatShading: true })); cm.position.y = 0.95; cm.scale.set(0.95, 1.9, 0.95); e.vis.g.add(cm); m.f.web = cm; m.f.th0 = Math.atan2(P.y - e.y, P.x - e.x); }
      const cm = m.f.web;
      if (m.t > 0.1 && m.t < W1) { const u = (m.t - 0.1) / (W1 - 0.1), th = m.f.th0 + u * 12.6; P.x = e.x + Math.cos(th) * 60; P.y = e.y + Math.sin(th) * 60; P.aim = th + Math.PI * 0.5; P.moving = true; P.walk = (P.walk || 0) + dt * 24; cm.material.opacity = Math.min(0.97, u * 1.4); e.poseOv = { act: 'stun', prog: 0 }; e.aim -= dt * 5; if (u > 0.7) e.vis.c.root.visible = false; }       // round and round, paying out silk
      every('silk', 0.15, W1, 0.1, () => { fx.push({ k: 'trail', x1: P.x, y1: P.y, x2: e.x + rand(-6, 6), y2: e.y + rand(-6, 6), col: '#e8e4f4', t: 0, life: 0.45 }); G.sfx('swing'); });
      once('wr', W1, () => { text(e, 'WRAPPED', '#e8e4f4', true); G.sfx('holy'); P.x = e.x - Math.cos(m.a) * 30; P.y = e.y - Math.sin(m.a) * 30; P.aim = m.a; P.moving = false; e.state = 'ko'; e.koT = 9; e.poseOv = null; cm.position.y = 0.3; cm.rotation.z = Math.PI / 2; });
      if (m.t > W1 && m.t < IMP) { const u = (m.t - W1) / (IMP - W1); P.poseOv = { act: 'swing', prog: 0.3 + (((m.t * 1000) % 220) / 220) * 0.6 }; cm.scale.set(0.95 * (1 - u * 0.75), 1.9 * (1 - u * 0.7), 0.95 * (1 - u * 0.75)); cm.material.color.lerp(new T.Color(0x8a1010), 0.03); }       // and then it feeds
      every('bite', W1 + 0.15, IMP, 0.22, () => { blood(e.x, e.y, 14, rand(0, 6.28)); G.sfx('hit'); shake = Math.max(shake, 6); gfx.splat(e.x / S + rand(-0.5, 0.5), e.y / S + rand(-0.5, 0.5), rand(0.4, 0.8)); });
      once('done', IMP - 0.02, () => { chunks(e, 10); if (cm.parent) cm.parent.remove(cm); e.vis.c.root.visible = true; P.poseOv = null; }); }
    if (k === 'drain') { const lx = e.x - Math.cos(m.a) * 16, ly = e.y - Math.sin(m.a) * 16; once('lt', 0.25, () => { fx.push({ k: 'trail', x1: P.x, y1: P.y, x2: lx, y2: ly, col, t: 0, life: 0.3 }); P.x = lx; P.y = ly; text(e, 'LATCHED', col, true); G.sfx('hit'); e.poseOv = { act: 'stun', prog: 0 }; });
      if (m.t > 0.25 && m.t < IMP) { const u = (m.t - 0.25) / (IMP - 0.25); P.x = lx; P.y = ly; P.z = 26; P.poseOv = { act: 'swing', prog: 0.4 + Math.sin(m.t * 18) * 0.08 }; e.vis.g.scale.set(1 - u * 0.4, 1 - u * 0.25, 1 - u * 0.4); e.vis.c.mats && e.vis.c.mats.forEach(mm => mm.color.lerp(new T.Color(0xd8d4cc), 0.04)); if (Math.random() < 0.6) gfx.emit(e.x / S + rand(-0.2, 0.2), rand(0.8, 1.6), e.y / S + rand(-0.2, 0.2), -Math.cos(m.a) * 1.5, rand(0, 1), -Math.sin(m.a) * 1.5, 0.4, '#8a0c0c', 0); }
      once('off', IMP, () => { P.z = 0; P.poseOv = null; }); }
    // the late class endings: joints bent past where they go
    if (def.cf) { const dx = Math.cos(m.a), dy = Math.sin(m.a), C2 = e.vis.c, brk = C2.brk = C2.brk || {}, drop = () => { e.poseOv = null; e.state = 'ko'; e.koT = 0; e.st = {}; G.sfx('wall'); fx.push({ k: 'dust', x: e.x, y: e.y, r: 60, t: 0, life: 0.45 }); }, crack = (part, v, txt) => { brk[part] = v; G.sfx('break'); G.sfx('skull'); shake = Math.max(shake, 10); hitstop = Math.max(hitstop, 0.08); blood(e.x, e.y, 14); if (txt) text(e, txt, '#ff3020', true); };
      const near = (d, t0, t1) => { if (m.t > t0 && m.t < t1) { P.x += (e.x - dx * d - P.x) * 0.22; P.y += (e.y - dy * d - P.y) * 0.22; P.moving = true; P.walk = (P.walk || 0) + dt * 12; } else if (m.t >= t1 && m.t < t1 + 0.08) P.moving = false; }, emitC = (h, n, c, sp, up) => { for (let i = 0; i < n; i++) gfx.emit(e.x / S + rand(-0.25, 0.25), h + rand(-0.2, 0.2), e.y / S + rand(-0.25, 0.25), rand(-1, 1) * (sp || 1), rand(0.5, 2) * (up == null ? 1 : up), rand(-1, 1) * (sp || 1), rand(0.4, 0.9), c, 1); };
      e.aim = m.a + Math.PI;
      if (k === 'breaker') { near(34, 0, 0.35); if (m.t < IMP) e.poseOv = { act: m.t > 0.95 ? 'kneel' : 'stun', prog: 0 }; once('b0', 0.42, () => { P.poseOv = { act: 'swing', mv: 'bash', prog: 0.55 }; crack('foreR', [2.2, 0.4], 'ELBOW'); }); once('b1', 0.72, () => { P.poseOv = { act: 'kick', prog: 0.6 }; crack('shinL', [-1.6, 0.3], 'KNEE'); }); once('b2', 0.95, () => { crack('shinR', [-1.2, -0.3]); P.poseOv = null; text(P, 'STAY DOWN', '#ffd36b', false); });
          if (m.t > 1.1 && m.t < IMP) P.poseOv = { act: 'swing', mv: 'chop', prog: Math.min(0.45, (m.t - 1.1) / (IMP - 1.1) * 0.45) }; once('b3', IMP, () => { P.poseOv = { act: 'swing', mv: 'chop', prog: 0.65 }; crack('head', [0.9, 0.6], 'NECK'); G.sfx('bigcrit'); shake = Math.max(shake, 18); drop(); }); once('b4', IMP + 0.4, () => { P.poseOv = null; }); }
      if (k === 'strings') { near(40, 0, 0.3); if (m.t < IMP) e.poseOv = { act: 'stun', prog: 0 }; const cuts = [['handR', [0, 1.4], 'WRIST'], ['handL', [0, -1.4], 'WRIST'], ['foreR', [1.4, 0], 'ELBOW'], ['foreL', [1.4, 0], 'ELBOW'], ['shinL', [-1.0, 0], 'KNEE'], ['shinR', [-1.0, 0], 'KNEE']], ST = (IMP - 0.4) / cuts.length;
          every('s0', 0.4, IMP - 0.05, ST, i => { const c = cuts[i]; if (!c) return; brk[c[0]] = c[1]; P.poseOv = { act: 'swing', step: i % 2, prog: 0.6 }; text(e, c[2], '#cfd8e0', false); G.sfx('slice'); blood(e.x, e.y, 6, m.a + (i % 2 ? 1 : -1)); if (i >= 4) e.poseOv = { act: 'kneel', prog: 0 }; });
          once('s1', IMP, () => { brk.head = [1.0, 0.3]; text(e, 'EVERY STRING CUT', '#cfd8e0', true); G.sfx('thud'); drop(); P.poseOv = null; }); }
      if (k === 'boil') { if (m.t < IMP) { e.poseOv = { act: 'stun', prog: 0 }; P.poseOv = { act: 'cast', prog: Math.min(1, m.t / 0.5) }; const u = Math.min(1, m.t / IMP); e.vis.g.scale.set(1 + u * 0.35, 1 + u * 0.12, 1 + u * 0.35); ['foreL', 'foreR', 'shinL', 'shinR', 'head'].forEach((p2, i) => { brk[p2] = [Math.sin(m.t * (17 + i * 3)) * u * 0.9, Math.cos(m.t * (13 + i * 5)) * u * 0.6]; }); emitC(1.2 + Math.random(), 2, Math.random() < 0.5 ? '#e8e8f0' : '#ff8a2a', 0.5, 2); }
          once('o0', 0.2, () => { text(P, 'FROM THE INSIDE OUT', '#ff8a2a', false); G.sfx('fire'); }); every('o1', 0.5, IMP, 0.32, () => { G.sfx('vent'); text(e, ['blister', 'BLISTER', 'BOIL'][Math.floor(Math.random() * 3)], '#ffb070', false); });
          once('o2', IMP, () => { ['armL', 'armR', 'legL', 'legR', 'head'].forEach((p2, i) => { if (!(e.lost && e.lost[p2])) sever(e, p2, null, i * 1.26); }); e.vis.g.scale.setScalar(1); emitC(1.0, 40, '#e8e8f0', 3, 3); text(e, 'BURST', '#ff3020', true); G.sfx('bigcrit'); shake = Math.max(shake, 24); hitstop = Math.max(hitstop, 0.16); drop(); P.poseOv = null; }); }
      if (k === 'penance') { near(46, 0, 0.3); if (m.t < IMP) { e.poseOv = { act: 'kneel', prog: 0 }; const u = Math.min(1, m.t / 0.8); brk.armL = [-1.6 * u, -0.35 * u]; brk.armR = [-1.6 * u, 0.35 * u]; brk.foreL = [-1.2 * u, 0]; brk.foreR = [-1.2 * u, 0]; brk.head = [0.5 * u, 0]; }
          once('p0', 0.15, () => { text(P, 'KNEEL', '#ffe08a', true); G.sfx('holy'); }); once('p1', 0.6, () => text(e, 'forgive me', '#ffe08a', false)); every('p2', 0.7, IMP, 0.2, () => { emitC(2.6, 3, '#fff0b0', 0.2, -2); fx.push({ k: 'ring', x: e.x, y: e.y, r: 50, col: '#ffe08a', t: 0, life: 0.3 }); });
          if (m.t > 0.9 && m.t < IMP) P.poseOv = { act: 'swing', mv: 'chop', prog: Math.min(0.45, (m.t - 0.9) / (IMP - 0.9) * 0.45) }; once('p3', IMP, () => { P.poseOv = { act: 'swing', mv: 'chop', prog: 0.65 }; ['armL', 'armR', 'foreL', 'foreR'].forEach(q => delete brk[q]); if (!(e.lost && e.lost.head)) sever(e, 'head', null, m.a); text(e, 'ABSOLVED', '#ffe08a', true); G.sfx('bigcrit'); shake = Math.max(shake, 16); drop(); }); once('p4', IMP + 0.4, () => { P.poseOv = null; }); }
      if (k === 'thorns') { if (m.t < IMP + 1.4) e.poseOv = { act: 'hoist', prog: 0.5 }; if (m.t < IMP) P.poseOv = { act: 'cast', prog: 1 }; once('t0', 0.15, () => { text(P, 'GROW', '#7fd68a', true); G.sfx('vent'); m.f.th = []; });
          every('t1', 0.3, IMP, (IMP - 0.3) / 6, i => { const an = i * 1.05, r2 = 16 + (i % 2) * 10, g = new T.Mesh(new T.ConeGeometry(0.09, 2.2, 5), new T.MeshLambertMaterial({ color: i % 2 ? 0x4e7a2a : 0x6a8a3a, flatShading: true })); g.position.set((e.x + Math.cos(an) * r2) / S, 0, (e.y + Math.sin(an) * r2) / S); g.rotation.set(Math.sin(an) * 0.35, 0, -Math.cos(an) * 0.35); g.scale.y = 0.01; sc.add(g); (G._eggJunk = G._eggJunk || []).push(g); m.f.th.push([g, m.t]); G.sfx('pierce'); blood(e.x, e.y, 10, an); const parts = ['shinL', 'shinR', 'foreL', 'foreR', 'head', 'armL']; brk[parts[i]] = [rand(-1.2, 1.2), rand(-0.8, 0.8)]; text(e, ['THROUGH THE FOOT', 'THE OTHER', 'THE HAND', 'THE OTHER', 'THE NECK', 'AND UP'][i] || '', '#7fd68a', i >= 4); });
          if (m.f.th) m.f.th.forEach(q => { const u = Math.min(1, (m.t - q[1]) / 0.25); q[0].scale.y = 0.01 + u; q[0].position.y = u * 1.1; }); if (m.t > 0.4 && m.t < IMP + 1.4) e.z = Math.min(36, (m.t - 0.4) * 30);
          once('t2', IMP, () => { text(e, 'GROWN THROUGH', '#7fd68a', true); G.sfx('bigcrit'); shake = Math.max(shake, 14); P.poseOv = null; for (let i = 0; i < 4; i++) gfx.splat(e.x / S + rand(-0.5, 0.5), e.y / S + rand(-0.5, 0.5), rand(0.4, 0.8)); }); }
      if (k === 'marionette') { if (m.t < IMP) { P.poseOv = { act: 'cast', prog: 0.5 + Math.sin(m.t * 7) * 0.3 }; e.poseOv = { act: 'cheer', prog: 0.5 }; e.z = 12 + Math.abs(Math.sin(m.t * 5)) * 22; const w = m.t * 6; brk.armL = [Math.sin(w) * 1.4, -0.4]; brk.armR = [Math.sin(w + 3.1) * 1.4, 0.4]; brk.foreL = [Math.sin(w * 2) * 0.8, 0]; brk.foreR = [Math.sin(w * 2 + 1) * 0.8, 0]; brk.legL = [Math.sin(w + 1.5) * 0.9, 0]; brk.legR = [Math.sin(w + 4.6) * 0.9, 0]; brk.head = [Math.sin(w * 0.5) * 0.4, Math.cos(w) * 0.4];
            if (Math.random() < 0.4) fx.push({ k: 'trail', x1: e.x + rand(-20, 20), y1: e.y + rand(-20, 20), x2: P.x, y2: P.y, col: '#b070ff', t: 0, life: 0.15 }); }
          once('m0', 0.15, () => { text(P, 'DANCE', '#b070ff', true); G.sfx('dread'); }); every('m1', 0.5, IMP, 0.5, i => text(e, ['step', 'turn', 'bow', 'again'][i % 4], '#c8a0ff', false));
          once('m2', IMP, () => { ['armL', 'armR', 'foreL', 'foreR', 'legL', 'legR'].forEach(q => brk[q] = [rand(-0.6, 0.6), rand(-0.5, 0.5)]); brk.head = [1.0, 0.4]; e.z = 0; text(e, 'STRINGS CUT', '#b070ff', true); G.sfx('thud'); shake = Math.max(shake, 12); drop(); P.poseOv = { act: 'cheer', prog: 0.3 }; }); once('m3', IMP + 0.6, () => { P.poseOv = null; }); }
    }
    // the guests' own endings
    if (def.guest) { const dx = Math.cos(m.a), dy = Math.sin(m.a), junk = G._eggJunk = G._eggJunk || [], drop = () => { e.poseOv = null; e.state = 'ko'; e.koT = 0; e.st = {}; }, emit = (x, y, h, col, n, up) => { for (let i = 0; i < n; i++) gfx.emit(x / S + rand(-0.3, 0.3), h + rand(0, 0.5), y / S + rand(-0.3, 0.3), rand(-2, 2), rand(up || 1, (up || 1) * 3), rand(-2, 2), rand(0.5, 1.1), col, 1); };
      e.aim = m.a + Math.PI;
      if (def.cut) once('kcut', 0.02, () => { if (G.eggCut) G.eggCut(def.cut); });
      const toward = (d, t0, t1) => { if (m.t > t0 && m.t < t1) { P.x += (e.x - dx * d - P.x) * 0.24; P.y += (e.y - dy * d - P.y) * 0.24; P.moving = true; P.walk = (P.walk || 0) + dt * 14; } else if (m.t >= t1 && m.t < t1 + 0.08) P.moving = false; };
      if (k === 'lastbell') { if (m.t < IMP + 0.9) e.poseOv = { act: 'stun', prog: 0 }; if (!m.f.s0) m.f.s0 = [P.x, P.y]; if (m.t > 0.55 && m.t < 0.75) { const u = (m.t - 0.55) / 0.2; P.x = m.f.s0[0] + (e.x + dx * 60 - m.f.s0[0]) * u; P.y = m.f.s0[1] + (e.y + dy * 60 - m.f.s0[1]) * u; P.poseOv = { act: 'swing', mv: 'sweep', prog: 0.3 + u * 0.4 }; if (Math.random() < 0.8) fx.push({ k: 'trail', x1: m.f.s0[0], y1: m.f.s0[1], x2: P.x, y2: P.y, col: '#ffaa50', t: 0, life: 0.25 }); }
        once('lb1', 0.75, () => { P.aim = m.a; P.poseOv = { act: 'idle' }; G.sfx('slice'); text(e, '…', '#ffaa50', false); }); once('lb2', IMP + 0.4, () => { G.sfx('bell'); text(e, 'GO HOME', '#ffaa50', true); blood(e.x, e.y, 50, m.a); shake = Math.max(shake, 12); }); once('lb3', IMP + 0.9, () => { drop(); P.poseOv = null; }); }
      if (k === 'turnfin') { if (m.t < IMP + 0.5) e.poseOv = { act: 'stun', prog: 0 }; toward(46, 0, 0.3); once('tf0', 0.3, () => { P.poseOv = { act: 'parry', prog: 0.5 }; G.sfx('clang'); text(P, 'PARRY', '#c8aaff', false); });
        if (m.t > 0.55 && m.t < 0.85) { const u = (m.t - 0.55) / 0.3, an = m.a + Math.PI + u * Math.PI; P.x = e.x + Math.cos(an) * 46; P.y = e.y + Math.sin(an) * 46; P.aim = Math.atan2(e.y - P.y, e.x - P.x); } once('tf1', 0.88, () => { P.poseOv = { act: 'swing', mv: 'drive', prog: 0.2 }; });
        once('tf2', IMP, () => { P.poseOv = { act: 'swing', mv: 'drive', prog: 0.62 }; text(e, 'TURN IT', '#c8aaff', true); G.sfx('impale'); blood(e.x, e.y, 60, P.aim); shake = Math.max(shake, 12); hitstop = Math.max(hitstop, 0.12); }); once('tf3', IMP + 0.5, () => { drop(); P.poseOv = null; }); }
      if (k === 'struck') { if (m.t < IMP + 0.6) e.poseOv = { act: 'stun', prog: 0 }; toward(56, 0, 0.35); if (m.t > 0.5 && m.t < IMP) P.poseOv = { act: 'swing', mv: 'sweep', prog: Math.min(0.42, (m.t - 0.5) / (IMP - 0.5) * 0.42) };
        once('st1', IMP, () => { P.poseOv = { act: 'swing', mv: 'sweep', prog: 0.7 }; fx.push({ k: 'slash', x: e.x, y: e.y, a: m.a + Math.PI / 2, r: 140, arc: 0.12, col: '#ffe08a', t: 0, life: 0.6 }); fx.push({ k: 'trail', x1: e.x - dy * 140, y1: e.y + dx * 140, x2: e.x + dy * 140, y2: e.y - dx * 140, col: '#ffe08a', t: 0, life: 0.7 }); G.sfx('slice'); text(e, 'ONE STROKE', '#ffe08a', true); hitstop = Math.max(hitstop, 0.16); shake = Math.max(shake, 10); });
        once('st2', IMP + 0.6, () => { blood(e.x, e.y, 70); drop(); P.poseOv = null; }); }
      if (k === 'hername') { if (m.t < IMP + 0.5) e.poseOv = { act: 'stun', prog: 0 }; toward(50, 0, 0.3); every('hn0', 0.35, IMP - 0.2, 0.3, i => { const a2 = m.a + Math.PI / 2 + [0.9, -0.9, 0.3, -0.2][i % 4]; P.poseOv = { act: 'swing', step: i % 2, prog: 0.6 }; fx.push({ k: 'slash', x: e.x, y: e.y, a: a2, r: 70, arc: 0.8, col: '#fff0b0', t: 0, life: 0.9 }); G.sfx('slice'); text(e, ['S', 'E', 'R', 'E', 'N'][i % 5], '#fff0b0', true); });
        once('hn1', 0.3, () => fx.push({ k: 'ring', x: P.x, y: P.y, r: 40, col: '#ffc860', t: 0, life: 0.5 })); once('hn2', IMP, () => { P.poseOv = { act: 'swing', mv: 'chop', prog: 0.65 }; text(e, 'I WRITE IT BACK', '#fff0b0', true); G.sfx('bigcrit'); shake = Math.max(shake, 14); }); once('hn3', IMP + 0.5, () => { drop(); P.poseOv = null; }); }
      if (k === 'ninefloors' || k === 'liftzero') { const lift = k === 'liftzero'; if (m.t < IMP) e.poseOv = { act: lift ? 'kneel' : 'stun', prog: 0 }; if (!m.f.s0) m.f.s0 = [P.x, P.y];
        if (m.t < IMP - 0.25) { const u = Math.min(1, m.t / (IMP - 0.4)); P.z = u * (lift ? 260 : 220); P.poseOv = { act: 'cast', prog: 1 }; if (Math.random() < 0.7) gfx.emit(P.x / S, 0.3 + P.z / S, P.y / S, rand(-0.5, 0.5), -rand(2, 5), rand(-0.5, 0.5), 0.5, '#ffaa50', 1); }
        once('nf0', IMP - 0.25, () => { P.x = e.x - dx * 10; P.y = e.y - dy * 10; P.poseOv = { act: 'swing', mv: 'chop', prog: 0.3 }; text(P, lift ? 'SO DO I' : 'NINE FLOORS DOWN', '#ffaa50', true); }); if (m.t > IMP - 0.25 && m.t < IMP) P.z = Math.max(0, (lift ? 260 : 220) * (1 - (m.t - IMP + 0.25) / 0.25));
        once('nf1', IMP, () => { P.z = 0; P.poseOv = { act: 'swing', mv: 'chop', prog: 0.7 }; G.sfx('wall'); G.sfx('impale'); G.sfx('bigcrit'); shake = Math.max(shake, lift ? 26 : 20); hitstop = Math.max(hitstop, 0.16); blood(e.x, e.y, 80); fx.push({ k: 'dust', x: e.x, y: e.y, r: lift ? 160 : 110, t: 0, life: 0.6 }); for (let i = 0; i < (lift ? 8 : 4); i++) mark(e.x + rand(-60, 60), e.y + rand(-60, 60), rand(0.6, 1.2), 'crack'); drop(); text(e, lift ? 'IT ONLY EVER CAME DOWN' : 'NINE FLOORS', '#ffaa50', true); }); once('nf2', IMP + 0.6, () => { P.poseOv = null; }); }
      if (k === 'onbreath') { if (m.t < IMP) e.poseOv = { act: 'stun', prog: 0 }; toward(44, 0, 0.3); once('ob0', 0.1, () => { text(P, 'NOT YET', '#ff5a4a', true); G.sfx('heart'); }); every('ob1', 0.45, IMP - 0.1, (IMP - 0.5) / 3, i => { P.poseOv = { act: 'swing', step: i % 2, prog: 0.6 }; G.sfx('slice'); blood(e.x, e.y, 20, m.a); shake = Math.max(shake, 8 + i * 3); text(e, ['ONE', 'TWO', 'THREE'][i] || '', '#ff5a4a', i >= 2); });
        once('ob2', IMP, () => { text(P, 'NOT TODAY', '#ff5a4a', true); G.sfx('bigcrit'); }); once('ob3', IMP + 0.4, () => { drop(); P.poseOv = null; }); }
      if (k === 'latte') { if (m.t < IMP) { e.poseOv = { act: 'stun', prog: 0 }; P.poseOv = { act: 'cast', prog: Math.min(1, m.t / 0.6) }; } once('l0', 0.15, () => text(P, 'ONE LATTE. EXTRA SHOT.', '#80e0ff', true)); once('l1', 0.7, () => { text(e, 'GLUG', '#c8a070', false); G.sfx('bottle'); }); every('l2', 0.9, IMP, 0.12, i => { e.x += rand(-4, 4); e.y += rand(-4, 4); shake = Math.max(shake, 4 + i); if (i % 2) text(e, ['!', '!!', 'oh no', '!!!'][Math.min(3, i >> 1)], '#ffe070', false); });
        once('l3', IMP, () => { text(e, 'TOO MUCH CAFFEINE!', '#f8e060', true); G.sfx('bigcrit'); G.sfx('fire'); shake = Math.max(shake, 20); P.poseOv = null; m.f.up = 1; e.vis.g.visible = true; }); if (m.f.up && m.t < IMP + 1.3) { e.vis.g.visible = true; e.z = (e.z || 0) + dt * (300 + (m.t - IMP) * 1600); emit(e.x, e.y, e.z / S, '#ff8a2a', 4, -3); } once('l4', IMP + 1.3, () => { e.vis.g.visible = false; text(P, 'SMILE.EXE COMPLETE.', '#80e0ff', true); P.poseOv = { act: 'cheer', prog: 0.5 }; }); }
      if (k === 'selfie') { if (m.t < IMP) e.poseOv = { act: 'stun', prog: 0 }; if (m.t > 0.1 && m.t < 0.6) { P.x += (e.x + dy * 34 - P.x) * 0.2; P.y += (e.y - dx * 34 - P.y) * 0.2; P.moving = true; P.walk = (P.walk || 0) + dt * 12; } once('s0', 0.6, () => { P.moving = false; P.aim = m.a + Math.PI / 2; P.poseOv = { act: 'cheer', prog: 0.4 }; text(P, 'GET IN, GET IN', '#ffffff', false); });
        once('s1', IMP, () => { if (G.eggFlash) G.eggFlash(); G.sfx('ui'); text(P, 'POSTED.', '#ffffff', true); shake = Math.max(shake, 6); }); every('s2', IMP + 0.2, IMP + 1.3, 0.16, i => text(e, ['+1', '+40', '+900', '+12K', 'RATIO', '+1.1M', 'TRENDING'][i % 7], i === 4 ? '#ff5040' : '#6ab0ff', i > 4)); once('s3', IMP + 1.35, () => { text(e, 'DIES OF EMBARRASSMENT', '#ff5040', true); drop(); G.sfx('thud'); }); }
      if (k === 'garden') { if (m.t < IMP) { e.poseOv = { act: 'stun', prog: 0 }; P.poseOv = { act: 'cast', prog: Math.min(1, m.t / IMP) }; } once('g0', 0.15, () => text(P, 'GO WATER YOURSELF.', '#8fd66a', true)); if (m.t > 0.5 && m.t < IMP + 0.4) { e.z = -Math.min(1, (m.t - 0.5) / (IMP - 0.1)) * 44; if (Math.random() < 0.5) fx.push({ k: 'dust', x: e.x + rand(-20, 20), y: e.y + rand(-20, 20), r: 30, t: 0, life: 0.3 }); }
        once('g1', IMP, () => { text(e, 'PLANTED', '#8fd66a', true); G.sfx('holy'); const fl = G.eggProp && G.eggProp('flowers', 14); (fl || []).forEach((o, i) => { const an = i * 0.449 * 3, r = 20 + (i % 4) * 16; o.position.set((e.x + Math.cos(an) * r) / S, 0, (e.y + Math.sin(an) * r) / S); o.scale.setScalar(0.01); sc.add(o); junk.push(o); }); m.f.fl = fl; emit(e.x, e.y, 0.2, '#8fd66a', 26, 2); }); if (m.f.fl) m.f.fl.forEach((o, i) => { const u = Math.max(0, Math.min(1, (m.t - IMP - i * 0.05) / 0.3)); o.scale.setScalar(0.01 + u * (0.8 + (i % 3) * 0.25)); }); once('g2', IMP + 1.2, () => { P.poseOv = null; text(P, 'A SLOW DAY IS STILL A GOOD DAY.', '#8fd66a', false); }); }
      if (k === 'bork') { if (m.t < IMP) e.poseOv = { act: 'stun', prog: 0 }; once('b0', 0.2, () => text(P, 'inhales', '#fff0d8', false)); every('b1', 0.4, IMP, 0.14, () => fx.push({ k: 'ring', x: P.x, y: P.y, r: 60, col: '#ffe0a0', t: 0, life: 0.2 }));
        once('b2', IMP, () => { text(P, 'BORK!', '#f8e060', true); G.sfx('roar'); G.sfx('bigcrit'); shake = Math.max(shake, 26); hitstop = Math.max(hitstop, 0.14); [0, 0.06, 0.12].forEach((q, i) => fx.push({ k: 'ring', x: P.x, y: P.y, r: 120 + i * 120, col: i % 2 ? '#ffffff' : '#ffe0a0', t: -q, life: 0.45 })); m.f.fly = 1; }); if (m.f.fly && m.t < IMP + 0.8) { e.x += dx * 900 * dt; e.y += dy * 900 * dt; e.z = Math.sin(Math.min(1, (m.t - IMP) / 0.8) * Math.PI) * 120; e.poseOv = { act: 'ko', prog: 0.5 }; if (!inArena(e.x, e.y, -10)) { clampArena(e); m.f.fly = 0; e.z = 0; G.sfx('wall'); shake = Math.max(shake, 16); blood(e.x, e.y, 40, m.a + Math.PI); text(e, 'INTO THE WALL', '#ff3020', true); drop(); } } once('b3', IMP + 0.85, () => { if (m.f.fly) { m.f.fly = 0; e.z = 0; drop(); } text(P, 'MUCH VICTORY. VERY GOOD BOY.', '#fff0d8', true); }); }
      if (k === 'filib') { if (m.t < IMP) P.poseOv = { act: 'cast', prog: 0.5 + Math.sin(m.t * 9) * 0.2 }; const TL = def.lines || ['LET ME BE CLEAR', 'AS I SAID IN 1996', 'AND AGAIN IN 2009', 'THERE ARE THOSE WHO SAY', 'I HAVE A CHART'], zc = def.zc || 'z', tc = def.col || '#c8d0e8'; every('f0', 0.15, IMP, 0.42, i => { text(P, TL[i % TL.length], tc, false); if (i) text(e, zc.repeat(Math.min(4, i)), tc, false); }); if (m.t > 0.6 && m.t < IMP) e.poseOv = { act: m.t > IMP * 0.6 ? 'kneel' : 'stun', prog: 0 };
        once('f1', IMP, () => { drop(); G.sfx('thud'); text(e, def.word || 'ADJOURNED', def.col || '#c8d0e8', true); }); every('f2', IMP + 0.3, IMP + 1.6, 0.4, () => text(e, (def.zc || 'Z') + ' ' + (def.zc || 'Z') + ' ' + (def.zc || 'Z'), def.col || '#c8d0e8', false)); once('f3', IMP + 1.2, () => { P.poseOv = null; text(P, def.last || 'NEXT QUESTION.', '#f0f0f4', true); }); }
      if (k === 'compost') { if (m.t < IMP + 1.6) e.poseOv = m.t < IMP ? { act: 'stun', prog: 0 } : { act: 'ko', prog: 1 }; once('c0', 0.15, () => { text(P, '!', '#b8f08a', true); const sp = G.eggProp && G.eggProp('sprouts', 12); (sp || []).forEach(o => { sc.add(o); junk.push(o); }); m.f.sp2 = sp; G.sfx('ui'); });
        if (m.f.sp2) m.f.sp2.forEach((o, i) => { const an = i * 0.5236 + m.t * 2, u = Math.min(1, m.t / IMP), r = 260 * (1 - u) + 26; let x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r; o.position.set(x / S, Math.abs(Math.sin(m.t * 10 + i)) * 0.2, y / S); }); once('c1', IMP, () => { text(e, 'PICKED UP', '#b8f08a', true); G.sfx('thud'); m.f.w0 = [e.x, e.y]; });
        if (m.f.w0 && m.t < IMP + 1.6) { const u = (m.t - IMP) / 1.6; e.z = 16; e.x += dx * 170 * dt; e.y += dy * 170 * dt; e.vis.g.scale.setScalar(Math.max(0.05, 1 - u)); } once('c2', IMP + 1.6, () => { e.vis.g.visible = false; e.z = 0; text(P, 'EVERYTHING GOES TO THE LANTERN.', '#b8f08a', true); (m.f.sp2 || []).forEach(o => o.parent && o.parent.remove(o)); m.f.sp2 = null; emit(e.x, e.y, 0.3, '#8fd66a', 24, 2); }); }
      if (k === 'escape') { if (m.t < IMP) e.poseOv = { act: 'stun', prog: 0 }; if (m.t > 0.1 && m.t < 0.5) { P.x += (e.x - dx * 30 - P.x) * 0.25; P.y += (e.y - dy * 30 - P.y) * 0.25; } if (m.t > 0.5 && m.t < IMP) P.poseOv = { act: 'kick', prog: Math.min(1, (m.t - 0.5) / (IMP - 0.5)) }; once('e0', 0.2, () => text(P, 'BOOTS: MAX', '#60e8ff', true));
        once('e1', IMP, () => { text(e, 'LAUNCHED', '#60e8ff', true); G.sfx('bigcrit'); shake = Math.max(shake, 22); hitstop = Math.max(hitstop, 0.12); fx.push({ k: 'ring', x: e.x, y: e.y, r: 160, col: '#60e8ff', t: 0, life: 0.4 }); m.f.up = 1; P.poseOv = null; }); if (m.f.up && m.t < IMP + 1.2) { e.vis.g.visible = true; e.z = (e.z || 0) + dt * (700 + (m.t - IMP) * 2400); e.poseOv = { act: 'ko', prog: 0.5 }; emit(e.x, e.y, e.z / S, '#a0f0ff', 2, -2); }
        once('e2', IMP + 1.2, () => { e.vis.g.visible = false; text(P, 'STILL GOING.', '#60e8ff', false); }); once('e3', IMP + 1.9, () => { gfx.emit(e.x / S, 9, e.y / S, 0, 0, 0, 0.8, '#ffffff', 1); text({ x: e.x, y: e.y - 200 }, '✦', '#ffffff', true); }); }
      if (k === 'pieces') { const PARTS = ['foreL', 'foreR', 'shinL', 'shinR', 'armL', 'armR', 'legL', 'legR'], n0 = 0.3, st = (IMP - 0.35) / 10; if (m.t < IMP) e.poseOv = { act: m.t > n0 + st * 5 ? 'kneel' : 'stun', prog: 0 }; if (m.t > 0.25 && m.t < IMP + 0.3) { const cyc = ((m.t - 0.25) % st) / st; P.poseOv = { act: 'swing', step: Math.floor((m.t - 0.25) / st) % 2, prog: 0.25 + cyc * 0.45 }; }
        every('p0', n0, IMP - 0.02, st, i => { text(e, String(i + 1), '#ff5040', false); G.sfx('slice'); shake = Math.max(shake, 5 + i); blood(e.x, e.y, 14, m.a + (i % 2 ? 1.2 : -1.2)); const pt = PARTS[i - 2]; if (pt && gore() && !(e.lost && e.lost[pt])) sever(e, pt, null, m.a + (i % 2 ? 1.4 : -1.4)); }); once('p1', IMP, () => { text(e, 'ELEVEN', '#ffe070', true); G.sfx('bigcrit'); }); once('p2', IMP + 0.35, () => { P.poseOv = null; }); once('p3', IMP + 1.0, () => text(P, 'ONE LOUDER.', '#ff5040', true)); }
      if (k === 'hour') { if (m.t < IMP) { e.poseOv = { act: 'stun', prog: 0 }; P.poseOv = { act: 'cast', prog: Math.min(1, m.t / IMP) }; } every('h0', 0.2, IMP, 0.3, i => { text(e, i % 2 ? 'TOCK' : 'TICK', '#f0c95a', false); G.sfx('ui'); e.vis.g.scale.setScalar(Math.max(0.75, 1 - i * 0.04)); emit(e.x, e.y, 1.2, '#f0c95a', 6, -2); }); once('h1', 0.1, () => text(P, 'YOUR HOUR, MEAT. I AM COLLECTING IT.', '#f0c95a', true)); once('h2', IMP, () => { text(e, 'COLLECTED', '#f0c95a', true); G.sfx('dread'); emit(e.x, e.y, 0.4, '#f0c95a', 50, 1); P.poseOv = null; }); once('h3', IMP + 1.0, () => text(P, 'MINE NOW. EVERY MINUTE OF IT.', '#f0c95a', false)); }
    }
    // Marcus's: Derek brings the company van through them and into the nearest spike wall, gets out, and throws a beer at what is left
    if (k === 'derek') { if (!m.f.sp) { m.f.sp = SPIKES.slice().sort((p, q) => Math.hypot(e.x - p[0], e.y - p[1]) - Math.hypot(e.x - q[0], e.y - q[1]))[0]; m.f.e0 = [e.x, e.y]; } const sp = m.f.sp, e0 = m.f.e0, L = Math.hypot(sp[0] - e0[0], sp[1] - e0[1]) || 1, ux = (sp[0] - e0[0]) / L, uy = (sp[1] - e0[1]) / L, T1 = IMP - 0.65, lerp = (a, b, u) => a + (b - a) * u, junk = G._eggJunk = G._eggJunk || [];
      const pinX = sp[0] - ux * 34, pinY = sp[1] - uy * 34, van = m.f.van;
      once('call', 0.08, () => { text(P, 'DEREK. PULL UP.', '#6ab0ff', true); G.sfx('taunt'); });
      if (m.t < T1) { P.poseOv = { act: 'cheer', prog: 0.4 }; e.poseOv = { act: 'stun', prog: 0 }; e.aim = Math.atan2(-uy, -ux); }
      once('van', 0.45, () => { const v = G.eggProp && G.eggProp('van'); if (v) { sc.add(v); junk.push(v); m.f.van = v; v.rotation.y = Math.atan2(ux, uy); } G.sfx('roar'); text({ x: e0[0] - ux * 300, y: e0[1] - uy * 300 }, 'HOOOONK', '#ffe070', true); });
      if (van) { let vx, vy; if (m.t < T1) { const u = Math.max(0, (m.t - 0.45) / (T1 - 0.45)); vx = lerp(e0[0] - ux * 620, e0[0] - ux * 62, u * u); vy = lerp(e0[1] - uy * 620, e0[1] - uy * 62, u * u); }
        else if (m.t < IMP) { const u = (m.t - T1) / (IMP - T1); e.x = lerp(e0[0], pinX, u); e.y = lerp(e0[1], pinY, u); vx = e.x - ux * 62; vy = e.y - uy * 62; e.poseOv = { act: 'stun', prog: 0 }; if (Math.random() < 0.5) fx.push({ k: 'dust', x: vx, y: vy, r: 40, t: 0, life: 0.3 }); }
        else { const u = Math.min(1, (m.t - IMP) / 0.6); vx = pinX - ux * (62 + u * 150); vy = pinY - uy * (62 + u * 150); }
        van.position.set(vx / S, 0, vy / S); van.rotation.z = m.t < IMP ? Math.sin(m.t * 40) * 0.015 : 0; m.f.vp = [vx, vy]; }
      once('ram', T1, () => { G.sfx('wall'); G.sfx('thud'); shake = Math.max(shake, 14); hitstop = Math.max(hitstop, 0.12); text(e, 'RUN DOWN', '#ff3020', true); blood(e.x, e.y, 30, Math.atan2(uy, ux)); });
      once('pin', IMP, () => { e.x = pinX; e.y = pinY; e.poseOv = null; e.state = 'ko'; e.koT = 0; e.st = {}; G.sfx('impale'); G.sfx('wall'); shake = Math.max(shake, 20); text(e, 'INTO THE SPIKES', '#ff3020', true); blood(e.x, e.y, 60, Math.atan2(-uy, -ux)); if (gore() && gfx.paint) for (let i = 0; i < 4; i++) gfx.paint(e.x / S, e.y / S, Math.atan2(-uy, -ux) + rand(-0.8, 0.8), 'spike', 1.6); P.poseOv = { act: 'stun', prog: 0 }; });
      once('derek', IMP + 0.6, () => { const vp = [pinX - ux * 212, pinY - uy * 212], sd = ((P.x - vp[0]) * -uy + (P.y - vp[1]) * ux) >= 0 ? 1 : -1, dx2 = vp[0] - uy * 58 * sd + ux * 40, dy2 = vp[1] + ux * 58 * sd + uy * 40, d = G.eggProp && G.eggProp('derek'); if (d) { d.root.position.set(dx2 / S, 0, dy2 / S); d.root.rotation.y = Math.atan2(ux, uy); sc.add(d.root); junk.push(d.root); m.f.derek = d; m.f.dp = [dx2, dy2]; } G.sfx('ui'); text({ x: dx2, y: dy2 }, 'DEREK GETS OUT', '#c8d8f0', false); });
      if (m.f.derek) { const th = m.t > IMP + 0.9 && m.t < IMP + 1.3; m.f.derek.pose({ t: m.t, act: th ? 'swing' : m.t > IMP + 1.3 ? 'cheer' : 'idle', prog: th ? (m.t - IMP - 0.9) / 0.4 : 0.5, mv: th ? 'chop' : null }); }
      once('beer', IMP + 1.1, () => { const dp = m.f.dp || [pinX, pinY], c = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.2, 7), new T.MeshLambertMaterial({ color: 0xd8b040 })); sc.add(c); junk.push(c); m.f.can = { m: c, x0: dp[0], y0: dp[1], t: 0 }; G.sfx('throw'); text({ x: dp[0], y: dp[1] }, 'HAVE A COLD ONE', '#ffe070', true); });
      if (m.f.can && m.f.can.t < 1) { const c = m.f.can; c.t = Math.min(1, c.t + dt / 0.45); c.m.position.set(lerp(c.x0, pinX, c.t) / S, 1.3 + Math.sin(c.t * Math.PI) * 1.2 - c.t * 0.6, lerp(c.y0, pinY, c.t) / S); c.m.rotation.x += dt * 22; if (c.t >= 1) { G.sfx('bottle'); spark(pinX, pinY, 40, '#ffe9a0', 14, 200); text(e, 'DOINK', '#ffe070', false); c.m.position.y = 0.08; c.m.rotation.set(1.57, 0, 0.6); } }
      once('notagain', IMP + 1.75, () => { text(P, 'NOT AGAIN.', '#ffd36b', true); G.sfx('ooh'); P.poseOv = { act: 'kneel', prog: 0 }; });
    }
    if (def.sit) { const dx = Math.cos(m.a), dy = Math.sin(m.a), down = () => { e.poseOv = null; e.state = 'ko'; e.koT = 0; e.st = {}; G.sfx('wall'); fx.push({ k: 'dust', x: e.x, y: e.y, r: 60, t: 0, life: 0.45 }); }, gush = (n, h) => { for (let bi = 0; bi < n; bi++) gfx.emit(e.x / S + rand(-0.2, 0.2), h, e.y / S + rand(-0.2, 0.2), rand(-2.5, 2.5), rand(1, 6), rand(-2.5, 2.5), rand(0.4, 0.9), '#8a0c0c', 1); gfx.splat(e.x / S + rand(-0.5, 0.5), e.y / S + rand(-0.5, 0.5), rand(0.5, 1)); };
      const stepTo = (d, t0, t1) => { if (m.t > t0 && m.t < t1) { const tx = e.x - dx * d, ty = e.y - dy * d; P.x += (tx - P.x) * 0.25; P.y += (ty - P.y) * 0.25; P.moving = true; P.walk = (P.walk || 0) + dt * 12; } else if (m.t >= t1 && m.t < t1 + 0.1) P.moving = false; };
      if (k === 'crowdblade') { e.aim = m.a + Math.PI; if (m.t < IMP) e.poseOv = { act: 'stun', prog: 0 }; const junk = G._eggJunk = G._eggJunk || [];
        once('cb0', 0.1, () => { text(P, 'SOMEBODY THROWS A BLADE', '#ffd36b', true); G.sfx('cheer'); const g = new T.Group(), st = new T.MeshPhongMaterial({ color: 0xd8dee6, shininess: 80, flatShading: true }), bl = new T.Mesh(new T.BoxGeometry(0.1, 0.05, 1.5), st); bl.position.z = 0.75; g.add(bl); const gd = new T.Mesh(new T.BoxGeometry(0.4, 0.07, 0.08), new T.MeshLambertMaterial({ color: 0x8a6a2a })); g.add(gd); const hl = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 0.32), new T.MeshLambertMaterial({ color: 0x3a2418 })); hl.position.z = -0.18; g.add(hl); sc.add(g); junk.push(g); m.f.bl = g; const a0 = Math.atan2(P.y, P.x) + 0.4; m.f.b0 = [Math.cos(a0) * (RAD + 90), Math.sin(a0) * (RAD + 90)]; });
        if (m.f.bl && m.t < 0.75) { const u = Math.min(1, (m.t - 0.1) / 0.6), b0 = m.f.b0; m.f.bl.position.set((b0[0] + (P.x - b0[0]) * u) / S, 2.6 + Math.sin(u * Math.PI) * 2.2 - u * 1.2, (b0[1] + (P.y - b0[1]) * u) / S); m.f.bl.rotation.set(m.t * 14, 0.3, 0); }
        once('cb1', 0.75, () => { if (m.f.bl) { const w = P.vis.c.wHand; if (w) { w.visible = false; m.f.bl.position.set(0, 0, 0); m.f.bl.rotation.set(0, 0, 0); m.f.bl.scale.setScalar(1.15); w.parent.add(m.f.bl); } } P.poseOv = { act: 'cheer', prog: 0.5 }; text(P, 'CAUGHT IT', '#ffffff', false); G.sfx('ui'); });
        stepTo(46, 0.9, 1.2); if (m.t > 1.2 && m.t < IMP) P.poseOv = { act: 'swing', mv: 'chop', prog: Math.min(0.45, (m.t - 1.2) / (IMP - 1.2) * 0.45) }; once('cb2', IMP, () => { P.poseOv = { act: 'swing', mv: 'chop', prog: 0.65 }; G.sfx('slice'); G.sfx('cheer'); text(e, 'THE CROWD PROVIDES', '#ffd36b', true); });
        once('cb3', IMP + 1.2, () => { P.poseOv = null; if (m.f.bl && m.f.bl.parent) m.f.bl.parent.remove(m.f.bl); const w = P.vis.c.wHand; if (w) w.visible = true; }); }
      if (k === 'grate') { e.aim = m.a + Math.PI; if (!m.f.g) { m.f.g = GRATES.slice().sort((p, q) => Math.hypot(e.x - p[0], e.y - p[1]) - Math.hypot(e.x - q[0], e.y - q[1]))[0]; m.f.e0 = [e.x, e.y]; } const gr = m.f.g, junk = G._eggJunk = G._eggJunk || [];
        once('gr0', 0.15, () => { text(e, 'the grate rattles', '#c8b8a0', false); G.sfx('clang'); const hands = []; for (let i = 0; i < 4; i++) { const h = new T.Group(), sk = new T.MeshLambertMaterial({ color: 0x8a8a7a, flatShading: true }); const arm = new T.Mesh(new T.BoxGeometry(0.1, 0.9, 0.1), sk); arm.position.y = 0.45; h.add(arm); const hd = new T.Mesh(new T.BoxGeometry(0.16, 0.12, 0.08), sk); hd.position.y = 0.92; h.add(hd); h.position.set(gr[0] / S + rand(-0.3, 0.3), -1, gr[1] / S + rand(-0.3, 0.3)); h.rotation.set(rand(-0.4, 0.4), rand(0, 6), rand(-0.4, 0.4)); sc.add(h); junk.push(h); hands.push(h); } m.f.hands = hands; });
        if (m.f.hands) m.f.hands.forEach((h, i) => { const u = Math.min(1, Math.max(0, (m.t - 0.2 - i * 0.08) / 0.3)), down = Math.max(0, (m.t - IMP) / 0.8); h.position.y = -1 + u * 1.0 - down * 1.2; });
        if (m.t > 0.55 && m.t < IMP) { const u = (m.t - 0.55) / (IMP - 0.55); e.x = m.f.e0[0] + (gr[0] - m.f.e0[0]) * u * u; e.y = m.f.e0[1] + (gr[1] - m.f.e0[1]) * u * u; e.poseOv = { act: 'ko', prog: 1 }; if (Math.random() < 0.3) blood(e.x, e.y, 4); } else if (m.t < 0.55) e.poseOv = { act: 'stun', prog: 0 };
        once('gr1', 0.55, () => { text(e, 'DRAGGED', '#ff3020', true); G.sfx('choke'); }); if (m.t > IMP && m.t < IMP + 0.9) { e.z = -((m.t - IMP) / 0.9) * 60; e.vis.g.scale.setScalar(Math.max(0.2, 1 - (m.t - IMP) * 0.8)); }
        once('gr2', IMP, () => { G.sfx('clang'); G.sfx('wall'); shake = Math.max(shake, 12); text(e, 'TAKEN BELOW', '#ff3020', true); for (let i = 0; i < 4; i++) gfx.splat(gr[0] / S + rand(-0.5, 0.5), gr[1] / S + rand(-0.5, 0.5), rand(0.4, 0.8)); }); once('gr3', IMP + 0.9, () => { e.vis.g.visible = false; e.z = 0; text(P, 'it is quiet again', '#c8b8a0', false); }); }
      if (k === 'gibbet') { e.aim = m.a + Math.PI; if (m.t < IMP) e.poseOv = { act: 'stun', prog: 0 }; if (m.t < 0.45) { P.x += (e.x - dx * 150 - P.x) * 0.15; P.y += (e.y - dy * 150 - P.y) * 0.15; P.moving = true; P.walk = (P.walk || 0) + dt * 12; } else if (m.t < 0.55) P.moving = false; const junk = G._eggJunk = G._eggJunk || [];
        once('gb0', 0.45, () => { text(P, 'LOOK UP', '#ffd36b', true); P.poseOv = { act: 'cast', prog: 0.8 }; G.sfx('clang'); const g = new T.Group(), ir = new T.MeshLambertMaterial({ color: 0x2a2428, flatShading: true }); for (let i = 0; i < 10; i++) { const a = i * 0.628, b = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.9, 4), ir); b.position.set(Math.cos(a) * 0.5, 0.95, Math.sin(a) * 0.5); g.add(b); } [0.02, 0.95, 1.88].forEach(y => { const r = new T.Mesh(new T.TorusGeometry(0.5, 0.04, 5, 14), ir); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }); const cn = new T.Mesh(new T.ConeGeometry(0.55, 0.4, 10), ir); cn.position.y = 2.08; g.add(cn); const ch = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 4, 4), ir); ch.position.y = 4.2; g.add(ch); g.position.set(e.x / S, 7.5, e.y / S); sc.add(g); junk.push(g); m.f.cg = g; });
        if (m.f.cg && m.t < IMP) { const u = Math.max(0, (m.t - 0.95) / (IMP - 0.95)); m.f.cg.position.y = 7.5 - u * u * 7.5; m.f.cg.rotation.y += dt * 2; if (m.t < 0.95) m.f.cg.rotation.z = Math.sin(m.t * 30) * 0.05; } once('gb1', 0.7, () => { text(e, 'the chain…', '#c8b8a0', false); G.sfx('clang'); });
        once('gb2', IMP, () => { if (m.f.cg) { m.f.cg.position.y = 0; m.f.cg.rotation.z = 0.06; } G.sfx('wall'); G.sfx('clang'); G.sfx('bigcrit'); shake = Math.max(shake, 22); hitstop = Math.max(hitstop, 0.14); gush(46, 0.6); fx.push({ k: 'dust', x: e.x, y: e.y, r: 120, t: 0, life: 0.6 }); e.poseOv = { act: 'kneel', prog: 0 }; e.state = 'stun'; P.poseOv = null; });
        once('gb3', IMP + 0.3, () => { down(); e.poseOv = { act: 'kneel', prog: 1 }; }); }
      if (k === 'curb') { stepTo(24, 0, 0.5); if (m.t >= 0.5 && m.t < IMP) P.poseOv = { act: 'stomp', prog: 0.45 * (m.t - 0.5) / (IMP - 0.5) }; once('c1', IMP, () => { P.poseOv = { act: 'stomp', prog: 0.6 }; G.sfx('skull'); gush(34, 0.3); shake = Math.max(shake, 14); e.state = 'ko'; e.koT = 0; e.crawl = 0; });
        if (m.t > IMP + 0.25 && m.t < IMP + 0.7) P.poseOv = { act: 'stomp', prog: 0.45 * (m.t - IMP - 0.25) / 0.45 }; once('c2', IMP + 0.7, () => { P.poseOv = { act: 'stomp', prog: 0.6 }; G.sfx('skull'); gush(26, 0.25); shake = Math.max(shake, 12); text(e, 'AND AGAIN', '#ff3020', true); }); once('c3', IMP + 1.1, () => { P.poseOv = null; }); }
      if (k === 'ownarm') { e.aim = m.a + Math.PI; if (m.t > 0.45) { const ox = P.x - e.x, oy = P.y - e.y, od = Math.hypot(ox, oy) || 1; if (od < 66) { P.x = e.x + ox / od * 66; P.y = e.y + oy / od * 66; } } if (m.t > 0.1 && m.t < IMP + 1.2) e.poseOv = { act: 'kneel', prog: 0 }; stepTo(70, 0, 0.45);       // the arm is a long club: it lands from here without the two bodies meeting
        once('pick', 0.5, () => { const w = P.vis.c.wHand; if (w) { w.visible = false; const skin = e.vis.c.mats[0], g = new T.Group(), up = new T.Mesh(new T.BoxGeometry(0.15, 0.15, 0.4), skin), lo = new T.Mesh(new T.BoxGeometry(0.13, 0.13, 0.36), skin), st = new T.Mesh(new T.SphereGeometry(0.1, 6, 5), new T.MeshLambertMaterial({ color: 0x7a0a0a })); up.position.z = 0.25; lo.position.z = 0.62; st.position.z = 0.04; g.add(up, lo, st); g.userData.keep = 1; g.scale.setScalar(1.45); w.parent.add(g); g.position.copy(w.position); g.rotation.copy(w.rotation); m.f.arm = g; } text(P, 'PICKS IT UP', '#e8e0d0', false); G.sfx('ui'); });
        if (m.t >= 0.6 && m.t < IMP + 1.0) { const cyc = ((m.t - 0.6) % 0.5) / 0.5; P.poseOv = { act: 'swing', mv: 'chop', prog: 0.15 + cyc * 0.5 }; } every('beat', 0.9, IMP + 1.0, 0.5, i => { G.sfx('thud'); gush(12, 1.3); shake = Math.max(shake, 8); e.x += dx * 3; text(e, ['WITH', 'THEIR OWN', 'ARM', 'AGAIN'][i % 4], '#ff3020', i === 2); });
        once('od', IMP + 1.05, () => { down(); P.poseOv = { act: 'cheer', prog: 0.5 }; }); once('drop', IMP + 1.25, () => { if (m.f.arm && m.f.arm.parent) m.f.arm.parent.remove(m.f.arm); const w = P.vis.c.wHand; if (w) w.visible = true; }); }
      if (k === 'wallsmear') { if (!m.f.w) { const ax = Math.abs(e.x) >= Math.abs(e.y), sg = ax ? Math.sign(e.x) || 1 : Math.sign(e.y) || 1, lim = RAD - 30; m.f.w = ax ? [sg * lim, e.y, 0, 1] : [e.x, sg * lim, 1, 0]; m.f.s = [e.x, e.y]; }
        const wv = m.f.w; if (m.t < 0.9) { const u = Math.min(1, m.t / 0.9), uu = u * u; e.x = m.f.s[0] + (wv[0] - m.f.s[0]) * uu; e.y = m.f.s[1] + (wv[1] - m.f.s[1]) * uu; e.poseOv = { act: 'stun', prog: 0 }; P.x += (e.x - Math.cos(m.a) * 34 - P.x) * 0.3; P.y += (e.y - Math.sin(m.a) * 34 - P.y) * 0.3; P.poseOv = { act: 'tear', prog: 0.4 }; P.moving = true; P.walk = (P.walk || 0) + dt * 14; }
        once('slam', 0.9, () => { P.moving = false; G.sfx('wall'); G.sfx('skull'); gush(40, 1.5); shake = Math.max(shake, 16); text(e, 'INTO THE STONE', '#ff3020', true); P.poseOv = { act: 'swing', mv: 'bash', prog: 0.5 }; });
        if (m.t >= IMP && m.t < IMP + 1.1) { const sp3 = 95 * dt; e.x += wv[2] * sp3; e.y += wv[3] * sp3; P.x += wv[2] * sp3; P.y += wv[3] * sp3; clampArena(e); clampArena(P); e.poseOv = { act: 'stun', prog: 0 }; P.poseOv = { act: 'tear', prog: 0.5 }; P.moving = true; P.walk = (P.walk || 0) + dt * 10; }
        every('sm', IMP, IMP + 1.1, 0.12, () => { gfx.splat(e.x / S + rand(-0.15, 0.15), e.y / S + rand(-0.15, 0.15), rand(0.5, 0.9)); blood(e.x, e.y, 8, rand(0, 6.28)); G.sfx('slice'); });
        once('wd', IMP + 1.15, () => { P.moving = false; P.poseOv = null; down(); }); }
      if (k === 'lastbreath') { e.aim = m.a + Math.PI; if (m.t < 0.55) { P.poseOv = { act: 'stun', prog: 0 }; e.poseOv = { act: 'idle' }; } once('lb0', 0.2, () => text(P, 'SWAYING', '#cfd8e0', false)); stepTo(26, 0.55, 0.95);
        if (m.t >= 0.75 && m.t < IMP + 0.25) P.poseOv = { act: 'swing', mv: 'bash', prog: Math.min(0.6, 0.2 + (m.t - 0.75) * 1.0) }; once('hb', IMP, () => { G.sfx('skull'); gush(22, 1.5); shake = Math.max(shake, 14); text(e, 'HEADBUTT', '#ff3020', true); e.kx = dx * 260; e.ky = dy * 260; down(); });
        if (m.t >= IMP + 0.3) P.poseOv = { act: 'kneel', prog: 0 }; once('lb1', IMP + 0.9, () => { text(P, 'STILL HERE', '#ffd36b', true); G.sfx('heart'); }); once('lb2', IMP + 1.5, () => G.sfx('heart')); }
      if (k === 'apart') { e.aim = m.a + Math.PI; const PARTS = ['foreL', 'foreR', 'shinL', 'shinR'], T0 = 0.45, STEP = 0.5; if (m.t < IMP) e.poseOv = { act: m.t > T0 + STEP * 2 ? 'kneel' : 'stun', prog: 0 }; stepTo(48, 0, 0.4);
        if (m.t >= 0.3 && m.t < IMP) { const cyc = ((m.t - 0.3 + 0.2) % STEP) / STEP; P.poseOv = { act: 'swing', prog: 0.2 + cyc * 0.5, step: Math.floor((m.t - 0.3) / STEP) % 2 }; }
        every('cut', T0, T0 + STEP * 3.5, STEP, i => { const pt = PARTS[i]; if (pt && !(e.lost && e.lost[pt])) sever(e, pt, null, m.a + (i % 2 ? 1.4 : -1.4)); if (!F.ex) addHype(6); });
        once('ap2', IMP - 0.25, () => { P.poseOv = { act: 'swing', mv: 'spin', prog: 0.3 }; text(P, 'AND THE REST', '#ffd36b', false); }); if (m.t >= IMP - 0.25 && m.t < IMP + 0.3) P.poseOv = { act: 'swing', mv: 'spin', prog: Math.min(0.7, 0.3 + (m.t - IMP + 0.25) * 0.9) }; else if (m.t >= IMP + 0.3 && P.poseOv && P.poseOv.mv === 'spin') P.poseOv = null; }
    }
    if (def.wf) { const steelM = new T.MeshPhongMaterial({ color: 0xb8c0c8, shininess: 70, flatShading: true }), woodM = new T.MeshLambertMaterial({ color: 0x5a4028, flatShading: true }), root = e.vis.c.root, dx = Math.cos(m.a), dy = Math.sin(m.a);
      const stick = (len, y, z, rx, head) => { const g = new T.Group(), sh = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, len, 5), head === 'blade' ? steelM : woodM); g.add(sh); if (head === 'spear') { const tp = new T.Mesh(new T.ConeGeometry(0.07, 0.3, 5), steelM); tp.position.y = len / 2 + 0.12; g.add(tp); } else if (head === 'mace') { const hd = new T.Mesh(new T.IcosahedronGeometry(0.17, 0), steelM); hd.position.y = len / 2; g.add(hd); } else if (head === 'blade') { sh.scale.set(1.6, 1, 0.5); const gd = new T.Mesh(new T.BoxGeometry(0.3, 0.05, 0.07), woodM); gd.position.y = -len / 2 + 0.22; g.add(gd); } g.position.set(0, y, z); g.rotation.x = rx; root.add(g); m.f.prop = g; return g; };
      const fall = () => { e.poseOv = null; e.state = 'ko'; e.koT = 0; G.sfx('wall'); fx.push({ k: 'dust', x: e.x, y: e.y, r: 60, t: 0, life: 0.45 }); };
      const face = () => { e.aim = m.a + Math.PI; }, hand = v => { const w = P.vis.c.wHand; if (w) w.visible = v; };
      const C0 = e.vis.c, hd = C0.limbs.head, tor = hd.parent;
      // the weapon itself, left in them: a copy of what is in the hand, entering at a point and sunk to a depth
      const lodge = (par, at, dir, depth) => { const w = P.vis.c.wHand; if (!w || !w.children.length) return stick(1, at[1], at[2], 0, 'blade'); const g = w.clone(true); const dead = []; g.traverse(o => { if (o.isLight || o.isSprite) dead.push(o); }); dead.forEach(o => o.parent && o.parent.remove(o)); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); g.updateMatrixWorld(true); const L = Math.max(0.4, new T.Box3().setFromObject(g).max.z), d = new T.Vector3(dir[0], dir[1], dir[2]).normalize(); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), d); g.position.set(at[0], at[1], at[2]).addScaledVector(d, depth - L); par.add(g); m.f.prop = g; return g; };
      const upIn = par => { par.updateWorldMatrix(true, false); return new T.Vector3(0, 1, 0).applyQuaternion(par.getWorldQuaternion(new T.Quaternion()).invert()); };
      const plant = (par, y, depth) => { const up = upIn(par), at = new T.Vector3(0, y, 0).addScaledVector(up, 0.18); return lodge(par, [at.x, at.y, at.z], [-up.x, -up.y, -up.z], depth); };
      // a blade driven straight down into the head, whichever way the body is lying
      const spike = len => { const hd = e.vis.c.limbs.head, g = stick(len, 0, 0, 0, 'blade'); hd.add(g); hd.updateWorldMatrix(true, false); const up = new T.Vector3(0, 1, 0).applyQuaternion(hd.getWorldQuaternion(new T.Quaternion()).invert()); g.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), up); g.position.set(0, 0.12, 0).addScaledVector(up, len * 0.3); return g; };
      // ---- second endings for the steel weapons
      const step2 = (d, t0, t1, bx, by) => { if (m.t > t0 && m.t < t1) { const tx = bx != null ? bx : e.x - dx * d, ty = by != null ? by : e.y - dy * d; P.x += (tx - P.x) * 0.22; P.y += (ty - P.y) * 0.22; P.moving = true; P.walk = (P.walk || 0) + dt * 13; } else if (m.t >= t1 && m.t < t1 + 0.08) P.moving = false; };
      const swingAt = (t0, mv, stp) => { if (m.t > t0 && m.t < t0 + 0.3) P.poseOv = { act: 'swing', mv: mv || null, step: stp || 0, prog: Math.min(0.75, 0.2 + (m.t - t0) / 0.3 * 0.55) }; };
      if (k === 'lift') { face(); step2(40, 0, 0.35); if (m.t < 0.5) e.poseOv = { act: 'stun', prog: 0 }; swingAt(0.32, 'drive');
        once('l0', 0.5, () => { hand(false); lodge(tor, [0, 0.42, 0.24], [0, 0.15, -1], 0.7); blood(e.x, e.y, 30, m.a); text(e, 'RUN THROUGH', '#ff3020', true); G.sfx('impale'); shake = Math.max(shake, 10); });
        if (m.t > 0.55 && m.t < IMP) { const u = (m.t - 0.55) / (IMP - 0.55); e.z = u * 54; e.poseOv = { act: 'hoist', prog: 0.5 }; P.poseOv = { act: 'cheer', prog: 0.5 }; if (Math.random() < 0.5) gfx.emit(e.x / S, 0.8 + e.z / S, e.y / S, 0, -1, 0, 0.5, '#8a0c0c', 1); if (Math.random() < 0.08) gfx.splat(e.x / S + rand(-0.3, 0.3), e.y / S + rand(-0.3, 0.3), rand(0.2, 0.4)); }
        once('l1', IMP, () => { text(P, 'LOOK AT THEM', '#ffd36b', true); G.sfx('cheer'); }); if (m.t > IMP + 0.5 && m.t < IMP + 0.8) e.z = Math.max(0, 54 * (1 - (m.t - IMP - 0.5) / 0.3)); once('l2', IMP + 0.8, () => { e.z = 0; P.poseOv = null; fall(); blood(e.x, e.y, 40); }); }
      if (k === 'limbs') { face(); step2(40, 0, 0.3); const PARTS = ['armL', 'armR', 'legL', 'legR'], T0 = 0.4, ST = (IMP - T0 - 0.15) / 4; if (m.t < IMP) e.poseOv = { act: m.t > T0 + ST * 2.5 ? 'kneel' : 'stun', prog: 0 };
        if (m.t > T0 - 0.15 && m.t < IMP + 0.3) { const cyc = ((m.t - T0 + 0.15) % ST) / ST; P.poseOv = { act: 'swing', step: Math.floor((m.t - T0 + 0.15) / ST) % 2, prog: 0.2 + cyc * 0.55 }; }
        every('m0', T0, T0 + ST * 3.5, ST, i => { const pt = PARTS[i]; if (pt && !(e.lost && e.lost[pt])) sever(e, pt, null, m.a + (i % 2 ? 1.4 : -1.4)); text(e, ['ONE', 'TWO', 'THREE', 'FOUR'][i], '#ff3020', false); shake = Math.max(shake, 8 + i * 2); });
        once('m1', IMP + 0.35, () => { P.poseOv = null; text(P, 'AND THE REST', '#ffd36b', false); }); }
      if (k === 'knees') { face(); step2(44, 0, 0.3); swingAt(0.3, 'bash', 1); once('n0', 0.5, () => { e.poseOv = { act: 'kneel', prog: 0 }; text(e, 'KNEECAPS', '#ff3020', true); G.sfx('break'); G.sfx('skull'); shake = Math.max(shake, 12); blood(e.x, e.y, 20); }); if (m.t > 0.5 && m.t < IMP + 0.1) e.poseOv = { act: 'kneel', prog: 0 };
        if (m.t > 0.75 && m.t < IMP) P.poseOv = { act: 'swing', mv: 'chop', prog: Math.min(0.48, 0.12 + (m.t - 0.75) / (IMP - 0.75) * 0.36) }; once('n1', 0.8, () => text(P, 'LOOK UP', '#ffd36b', false));
        once('n2', IMP, () => { P.poseOv = { act: 'swing', mv: 'chop', prog: 0.62 }; hd.scale.set(1.25, 0.45, 1.25); text(e, 'CRUSHED', '#ff3020', true); G.sfx('skull'); G.sfx('bigcrit'); shake = Math.max(shake, 20); hitstop = Math.max(hitstop, 0.14); blood(e.x, e.y, 60); for (let i = 0; i < 4; i++) gfx.splat(e.x / S + rand(-0.6, 0.6), e.y / S + rand(-0.6, 0.6), rand(0.4, 0.9)); fall(); }); once('n3', IMP + 0.5, () => { P.poseOv = null; }); }
      if (k === 'stake') { face(); step2(50, 0, 0.3); swingAt(0.28, 'sweep'); once('s0', 0.45, () => { text(e, 'SWEPT', '#ff3020', false); G.sfx('thud'); fall(); }); step2(30, 0.5, 0.85);
        if (m.t > 0.85 && m.t < IMP) P.poseOv = { act: 'cast', cs: 'throw', prog: Math.min(1, (m.t - 0.85) / (IMP - 0.85)) }; once('s1', IMP, () => { hand(false); plant(tor, 0.35, 0.95); text(e, 'STAKED', '#ff3020', true); G.sfx('impale'); shake = Math.max(shake, 16); hitstop = Math.max(hitstop, 0.12); blood(e.x, e.y, 60); for (let i = 0; i < 4; i++) gfx.splat(e.x / S + rand(-0.5, 0.5), e.y / S + rand(-0.5, 0.5), rand(0.4, 0.9)); P.poseOv = { act: 'release', cs: 'throw', prog: 0.4 }; });
        every('s2', IMP + 0.3, IMP + 1.6, 0.4, i => { if (i < 3) { e.poseOv = { act: 'ko', prog: 1 }; text(e, ['twitch', '...', ''][i], '#c8b8a0', false); } }); once('s3', IMP + 0.6, () => { P.poseOv = null; }); }
      if (k === 'hamstring') { face(); const bx = e.x + dx * 46, by = e.y + dy * 46; if (m.t < 0.4) { const u = m.t / 0.4; P.x += (bx - P.x) * 0.3; P.y += (by - P.y) * 0.3; P.moving = true; P.walk = (P.walk || 0) + dt * 18; if (Math.random() < 0.6) fx.push({ k: 'dust', x: P.x, y: P.y, r: 26, t: 0, life: 0.2 }); } else if (m.t < 0.48) { P.moving = false; P.aim = m.a + Math.PI; }
        if (m.t < 0.75) e.poseOv = { act: 'stun', prog: 0 }; once('h0', 0.5, () => { if (!(e.lost && e.lost.shinL)) sever(e, 'shinL', null, m.a + Math.PI + 1.2); text(e, 'HAMSTRUNG', '#ff3020', true); }); once('h1', 0.68, () => { if (!(e.lost && e.lost.shinR)) sever(e, 'shinR', null, m.a + Math.PI - 1.2); }); swingAt(0.42, null, 0); swingAt(0.6, null, 1);
        if (m.t > 0.75 && m.t < IMP) { e.poseOv = { act: 'kneel', prog: 0 }; P.x += (e.x + dx * 30 - P.x) * 0.2; P.y += (e.y + dy * 30 - P.y) * 0.2; P.poseOv = { act: 'swing', mv: 'backstab', prog: Math.min(0.45, (m.t - 0.75) / (IMP - 0.75) * 0.45) }; } once('h2', 0.85, () => text(P, 'shh', '#cfd8e0', false));
        once('h3', IMP, () => { P.poseOv = { act: 'swing', mv: 'backstab', prog: 0.65 }; text(e, 'THE THROAT', '#ff3020', true); G.sfx('slice'); G.sfx('gasp'); shake = Math.max(shake, 12); m.f.bleed = 1; }); if (m.f.bleed && m.t < IMP + 1.4) { gfx.emit(e.x / S + Math.cos(m.a) * 0.2, 1.3, e.y / S + Math.sin(m.a) * 0.2, Math.cos(m.a) * rand(1, 3), rand(0, 2), Math.sin(m.a) * rand(1, 3), 0.6, '#8a0c0c', 1); if (Math.random() < 0.2) gfx.splat(e.x / S + Math.cos(m.a) * rand(0.3, 1.2), e.y / S + Math.sin(m.a) * rand(0.3, 1.2), rand(0.3, 0.6)); }
        once('h4', IMP + 0.7, () => { P.poseOv = null; fall(); m.f.bleed = 0; }); }
      if (k === 'flurry') { face(); step2(52, 0, 0.3); if (m.t < IMP) e.poseOv = { act: 'stun', prog: 0 }; if (m.t > 0.35 && m.t < IMP - 0.25) P.poseOv = { act: 'swing', mv: 'riposte', prog: 0.3 + 0.35 * Math.abs(Math.sin(m.t * 26)) };
        every('r0', 0.38, IMP - 0.3, 0.05, i => { const a2 = m.a + rand(-1, 1); fx.push({ k: 'slash', x: e.x, y: e.y, a: a2, r: 30, arc: 0.6, col: '#e8eef5', t: 0, life: 0.1 }); if (i % 2) blood(e.x, e.y, 3, a2); if (i % 3 === 0) G.sfx('pierce'); text(e, String(i + 1), i > 24 ? '#ff3020' : '#e8eef5', false); });
        once('r1', IMP - 0.2, () => { P.poseOv = { act: 'swing', mv: 'drive', prog: 0.2 }; text(P, 'AND ONE FOR LUCK', '#ffd36b', false); }); once('r2', IMP, () => { P.poseOv = { act: 'swing', mv: 'drive', prog: 0.6 }; hand(false); lodge(hd, [0, 0.03, 0.26], [0, 0, -1], 0.5); text(e, 'THROUGH THE EYE', '#ff3020', true); G.sfx('impale'); shake = Math.max(shake, 14); hitstop = Math.max(hitstop, 0.12); blood(e.x, e.y, 40, m.a); });
        once('r3', IMP + 0.5, () => { P.poseOv = null; fall(); }); }
      // ---- the casters: what their own magic does when there is nobody left to aim it at
      const mats = C0.mats || [], col0 = mt => mt.userData.c0 || (mt.userData.c0 = mt.color.clone()), tint = (c, k) => { const tc = new T.Color(c); mats.forEach(mt => { if (mt.color) mt.color.copy(col0(mt)).lerp(tc, k); }); }, glow = (c, k) => { const tc = new T.Color(c).multiplyScalar(k); mats.forEach(mt => { if (mt.emissive) mt.emissive.copy(tc); }); };
      const approach = (d, t0, t1) => { if (m.t > t0 && m.t < t1) { const tx = e.x - dx * d, ty = e.y - dy * d; P.x += (tx - P.x) * 0.22; P.y += (ty - P.y) * 0.22; P.moving = true; P.walk = (P.walk || 0) + dt * 12; } else if (m.t >= t1 && m.t < t1 + 0.08) P.moving = false; };
      const at = (h, n, c, sp, up) => { for (let i = 0; i < n; i++) gfx.emit(e.x / S + rand(-0.2, 0.2), h + rand(-0.15, 0.15), e.y / S + rand(-0.2, 0.2), rand(-1, 1) * (sp || 1), rand(0.5, 2) * (up == null ? 1 : up), rand(-1, 1) * (sp || 1), rand(0.4, 0.9), c, 1); };
      if (k === 'kindle') { face(); approach(30, 0, 0.4); if (m.t > 0.4 && m.t < IMP) { e.poseOv = { act: 'hoist', prog: 0.5 }; e.z = Math.min(16, (m.t - 0.4) * 40); P.poseOv = { act: 'cast', prog: Math.min(1, (m.t - 0.4) / 0.6) }; const u = (m.t - 0.4) / (IMP - 0.4); glow(0xff7a1a, u * 1.3); tint(0xffb070, u * 0.6); at(1.6, 2, u > 0.6 ? '#ffe070' : '#ff8a2a', 0.3, 1.5); if (u > 0.5 && Math.random() < 0.3) at(1.0, 3, '#ff7a1a', 1.2, 0.5); }
          once('k0', 0.45, () => { text(P, 'HOLD STILL', '#ffb070', false); G.sfx('fire'); }); every('k1', 0.7, IMP, 0.3, i => { text(e, ['it is warm', 'it is hot', 'IT IS INSIDE'][Math.min(2, i)], '#ffb070', i >= 2); G.sfx('fire'); });
          once('k2', IMP, () => { e.z = 0; glow(0xffe070, 2); text(e, 'LIT FROM INSIDE', '#ffe070', true); G.sfx('bigcrit'); shake = Math.max(shake, 16); hitstop = Math.max(hitstop, 0.12); at(1.2, 40, '#ffe070', 3, 3); P.poseOv = null; }); }
      if (k === 'drink') { face(); approach(70, 0, 0.35); if (m.t > 0.35 && m.t < IMP) { e.poseOv = { act: 'hoist', prog: 0.5 }; const u = (m.t - 0.35) / (IMP - 0.35); e.z = u * 30; P.poseOv = { act: 'cast', prog: 0.9 }; tint(0x5a5a62, u * 0.8); e.vis.g.scale.set(1 - u * 0.32, 1 + u * 0.06, 1 - u * 0.32);
            if (Math.random() < 0.7) { const v = Math.random(); gfx.emit((e.x + (P.x - e.x) * v) / S, 1.3 + Math.sin(v * Math.PI) * 0.4, (e.y + (P.y - e.y) * v) / S, (P.x - e.x) / S * 2, 0, (P.y - e.y) / S * 2, 0.4, Math.random() < 0.5 ? '#b070ff' : '#8a0c0c', 1); } }
          once('d0', 0.4, () => { text(P, 'OPEN WIDE', '#b070ff', false); G.sfx('dread'); }); every('d1', 0.7, IMP, 0.35, () => fx.push({ k: 'trail', x1: e.x, y1: e.y, x2: P.x, y2: P.y, col: '#b070ff', t: 0, life: 0.25 }));
          once('d2', IMP, () => { e.z = 0; e.vis.g.scale.set(0.62, 0.92, 0.62); text(e, 'DRUNK DRY', '#b070ff', true); G.sfx('thud'); fall(); P.poseOv = { act: 'cheer', prog: 0.4 }; mark(e.x, e.y, 1.2, 'scorch'); }); once('d3', IMP + 0.9, () => { P.poseOv = null; text(P, 'THERE IS ALWAYS ROOM', '#b070ff', false); }); }
      if (k === 'frost') { face(); const T0 = 0.15, T1 = 0.95, PARTS = ['foreL', 'foreR', 'shinL', 'shinR']; if (m.t < IMP) e.poseOv = { act: m.t < T1 ? 'stun' : 'stun', prog: 0 }; if (m.t > T0 && m.t < T1) { const u = (m.t - T0) / (T1 - T0); tint(0xbfe8ff, u * 0.85); glow(0x3a6a8a, u * 0.5); if (Math.random() < 0.5) at(0.4 + u * 1.6, 2, '#dff4ff', 0.4, 0.3); P.poseOv = { act: 'cast', prog: u }; }
          once('f0', T0, () => { text(P, 'STAY', '#bfe8ff', false); G.sfx('ice'); }); once('f1', T1, () => { text(e, 'FROZEN SOLID', '#bfe8ff', true); G.sfx('ice'); P.poseOv = null; m.f.st = 1; }); approach(36, T1, T1 + 0.25);
          every('f2', T1 + 0.25, IMP - 0.05, (IMP - T1 - 0.3) / 4, i => { const pt = PARTS[i]; P.poseOv = { act: 'swing', step: i % 2, prog: 0.55 }; if (pt && !(e.lost && e.lost[pt])) sever(e, pt, null, m.a + (i % 2 ? 1.3 : -1.3), '#dff4ff'); G.sfx('ice'); shake = Math.max(shake, 6); });
          once('f3', IMP, () => { P.poseOv = { act: 'swing', mv: 'chop', prog: 0.6 }; if (!(e.lost && e.lost.head)) sever(e, 'head', null, m.a, '#dff4ff'); text(e, 'SHATTERED', '#dff4ff', true); G.sfx('bigcrit'); shake = Math.max(shake, 14); at(1.0, 30, '#dff4ff', 3, 2); }); once('f4', IMP + 0.4, () => { P.poseOv = null; fall(); }); }
      if (k === 'arc') { face(); if (!m.f.sp) m.f.sp = SPIKES.slice().sort((p, q) => Math.hypot(e.x - p[0], e.y - p[1]) - Math.hypot(e.x - q[0], e.y - q[1]))[0]; const sp = m.f.sp; if (m.t < IMP) { e.poseOv = { act: Math.random() < 0.5 ? 'stun' : 'kick', prog: Math.random() }; P.poseOv = { act: 'cast', prog: Math.min(1, m.t / 0.5) }; }
          every('a0', 0.25, IMP, 0.11, i => { fx.push({ k: 'bolt', x1: P.x, y1: P.y, x2: e.x, y2: e.y, col: '#fff070', t: 0, life: 0.1 }); fx.push({ k: 'bolt', x1: e.x, y1: e.y, x2: sp[0], y2: sp[1], col: i % 2 ? '#ffffff' : '#9fe0ff', t: 0, life: 0.1 }); glow(i % 2 ? 0xffffff : 0x6ab0ff, 1.4); e.x += rand(-5, 5); e.y += rand(-5, 5); clampArena(e); if (i % 3 === 0) G.sfx('zap'); shake = Math.max(shake, 5); if (i % 4 === 0) text(e, ['BZZT', 'KRRK', 'ZAP'][(i >> 2) % 3], '#fff070', false); });
          if (m.t > 0.25 && m.t < IMP) tint(0x2a2420, Math.min(0.75, (m.t - 0.25) / (IMP - 0.25) * 0.75)); else if (m.t >= IMP) glow(0, 0);
          once('a1', 0.2, () => text(P, 'THE SPIKES ARE IRON', '#fff070', false)); once('a2', IMP, () => { glow(0, 0); text(e, 'COOKED', '#ffb040', true); G.sfx('bigcrit'); shake = Math.max(shake, 14); fall(); P.poseOv = null; for (let i = 0; i < 4; i++) mark(e.x + rand(-30, 30), e.y + rand(-30, 30), rand(0.6, 1.0), 'scorch'); });
          if (m.t > IMP && m.t < IMP + 2) at(0.5, Math.random() < 0.4 ? 1 : 0, '#5a5a5a', 0.3, 1.2); }
      if (k === 'gnaw') { face(); const PARTS = ['foreR', 'foreL', 'shinR', 'shinL']; if (m.t < IMP) { e.poseOv = { act: m.t > 1.0 ? 'kneel' : 'stun', prog: 0 }; P.poseOv = { act: 'cast', prog: 0.8 }; } if (m.t > 0.2 && m.t < IMP) { const u = (m.t - 0.2) / (IMP - 0.2); tint(0x3a4a1a, u * 0.7); at(0.3 + Math.random() * 1.5, 2, Math.random() < 0.6 ? '#9be35a' : '#1a2a0a', 0.6, 0.6); }
          once('g0', 0.2, () => { text(P, 'EAT', '#9be35a', true); G.sfx('dread'); }); every('g1', 0.5, IMP - 0.3, (IMP - 0.8) / 4, i => { const pt = PARTS[i]; if (pt && !(e.lost && e.lost[pt])) sever(e, pt, null, rand(0, 6.28), '#9be35a'); mark(e.x + rand(-25, 25), e.y + rand(-25, 25), rand(0.5, 0.9), 'scorch'); });
          if (m.t > IMP - 0.3 && m.t < IMP + 0.9) { const u = Math.min(1, (m.t - IMP + 0.3) / 1.2); e.vis.g.scale.set(1 + u * 0.4, Math.max(0.05, 1 - u), 1 + u * 0.4); at(0.2, 3, '#9be35a', 1.2, 0.3); }
          once('g2', IMP, () => { text(e, 'EATEN', '#9be35a', true); G.sfx('thud'); for (let i = 0; i < 6; i++) mark(e.x + rand(-40, 40), e.y + rand(-40, 40), rand(0.8, 1.3), 'scorch'); }); once('g3', IMP + 0.9, () => { e.vis.g.visible = false; P.poseOv = null; text(P, 'IT WAS HUNGRY', '#9be35a', false); }); }
      if (k === 'pyre') { face(); const fc = P.cls === 'warlock' ? '#b070ff' : '#ff8a2a', fc2 = P.cls === 'warlock' ? '#e0c0ff' : '#ffe070'; approach(40, 0, 0.35);
          once('p0', 0.4, () => { hand(false); const g = stick(2.0, 0, 0, 0, 'spear'); e.vis.c.root.remove(g); g.position.set(e.x / S, 1.0, e.y / S); sc.add(g); (G._eggJunk = G._eggJunk || []).push(g); m.f.stf = g; G.sfx('wall'); fx.push({ k: 'dust', x: e.x, y: e.y, r: 50, t: 0, life: 0.4 }); text(P, 'PLANTED', fc, false); });
          if (m.t > 0.4 && m.t < IMP + 1.4) { const u = Math.min(1, (m.t - 0.4) / (IMP - 0.4)); e.poseOv = { act: 'hoist', prog: 0.5 }; e.z = u * 52; if (m.f.stf) m.f.stf.position.set(e.x / S, 1.0, e.y / S); at(0.1 + Math.random() * (0.6 + u * 2.2), 3, Math.random() < 0.5 ? fc : fc2, 0.4, 2.5); glow(fc, u * 1.1); }
          if (m.t > 0.4 && m.t < IMP) P.poseOv = { act: 'cast', prog: 1 }; once('p1', IMP, () => { text(e, 'BURNED ON THE STAFF', fc2, true); G.sfx('fire'); G.sfx('bigcrit'); shake = Math.max(shake, 14); P.poseOv = null; for (let i = 0; i < 5; i++) mark(e.x + rand(-30, 30), e.y + rand(-30, 30), rand(0.7, 1.1), 'scorch'); });
          once('p2', IMP + 1.4, () => { e.z = 0; if (m.f.stf && m.f.stf.parent) m.f.stf.parent.remove(m.f.stf); hand(true); }); }
      if (k === 'javelin') { face(); if (!m.f.p0) m.f.p0 = [P.x, P.y]; if (m.t < 0.45) { const u = m.t / 0.45; P.x = m.f.p0[0] - dx * 80 * u; P.y = m.f.p0[1] - dy * 80 * u; clampArena(P); P.moving = true; P.walk = (P.walk || 0) + dt * 14; } else P.moving = false;
        if (m.t < IMP) { e.poseOv = { act: 'stun', prog: 0 }; P.poseOv = m.t < IMP - 0.12 ? { act: 'cast', cs: 'throw', prog: Math.min(1, m.t / (IMP - 0.12)) } : { act: 'release', cs: 'throw', prog: 0 }; }
        once('thr', IMP - 0.12, () => { fx.push({ k: 'lance', x: P.x, y: P.y, a: m.a, r: Math.hypot(e.x - P.x, e.y - P.y), col: '#ffffff', w: 0.08, t: 0, life: 0.18, h: 1.5 }); G.sfx('throw'); hand(false); });
        once('hitf', IMP, () => { G.sfx('impale'); lodge(hd, [0, 0.16, 0.2], [0, 0, -1], 0.8); for (let bi = 0; bi < 30; bi++) gfx.emit(e.x / S + dx * 0.3, 1.5, e.y / S + dy * 0.3, dx * rand(2, 7) + rand(-1, 1), rand(0, 3), dy * rand(2, 7) + rand(-1, 1), rand(0.4, 0.9), '#8a0c0c', 1); e.poseOv = { act: 'hoist', prog: 0.5 }; e.kx = dx * 90; e.ky = dy * 90; });
        if (m.t > IMP && m.t < IMP + 0.9) { e.x += (e.kx || 0) * dt; e.y += (e.ky || 0) * dt; e.kx *= 0.9; e.ky *= 0.9; clampArena(e); P.poseOv = m.t < IMP + 0.4 ? { act: 'release', cs: 'throw', prog: (m.t - IMP) / 0.4 } : null; }
        once('jf', IMP + 0.9, fall); }
      if (k === 'legs') { face(); if (m.t > 0.15 && m.t < 0.65) P.poseOv = { act: 'swing', mv: 'lowcut', prog: (m.t - 0.15) / 0.5 };
        once('lg', 0.42, () => { sever(e, 'legL', null, m.a + 1.2); sever(e, 'legR', null, m.a - 1.2); e.crawl = 0; });
        if (m.t > 0.45 && m.t < IMP + 0.9) { e.poseOv = { act: 'kneel', prog: 0 }; e.st = { stun: { t: 99 } }; }
        if (m.t > 0.8 && m.t < 1.1) { const u = (m.t - 0.8) / 0.3, tx = e.x - dx * 26, ty = e.y - dy * 26; P.x += (tx - P.x) * u * 0.4; P.y += (ty - P.y) * u * 0.4; P.moving = true; P.walk = (P.walk || 0) + dt * 12; } else if (m.t >= 1.1) P.moving = false;
        if (m.t >= 1.1 && m.t < IMP) P.poseOv = { act: 'hoist', prog: 0.5 }; else if (m.t >= IMP && m.t < IMP + 0.6) P.poseOv = { act: 'swing', mv: 'chop', prog: Math.min(0.62, 0.5 + (m.t - IMP)) }; else if (m.t >= IMP + 0.6 && P.poseOv && P.poseOv.mv === 'chop') P.poseOv = null;
        if (m.t >= IMP + 0.45 && m.t < IMP + 0.9) { P.x -= dx * 70 * dt; P.y -= dy * 70 * dt; P.moving = true; P.walk = (P.walk || 0) + dt * 10; } else if (m.t >= IMP + 0.9) P.moving = false;
        once('sk', IMP, () => { G.sfx('skull'); plant(hd, 0.12, 0.4); hand(false); for (let bi = 0; bi < 24; bi++) gfx.emit(e.x / S, 1.3, e.y / S, rand(-2, 2), rand(2, 6), rand(-2, 2), rand(0.4, 0.9), '#8a0c0c', 1); });
        once('lf', IMP + 0.9, fall); }
      if (k === 'facestuck') { face(); if (m.t > 0.2 && m.t < IMP + 2.1) e.poseOv = { act: 'kneel', prog: 0 };
        if (m.t < IMP) P.poseOv = { act: 'swing', mv: 'chop', prog: 0.5 * Math.min(1, m.t / IMP) * (m.t / IMP > 0.8 ? 1 : 0.6) };
        once('cv', IMP, () => { G.sfx('skull'); lodge(hd, [0, 0.3, 0.24], [0, -0.6, -0.8], 0.16); hand(false); });
        if (m.t >= IMP && m.t < IMP + 0.3) P.poseOv = { act: 'swing', mv: 'chop', prog: 0.55 };
        if (m.t >= IMP + 0.3 && m.t < IMP + 1.2) { P.poseOv = { act: 'tear', prog: 0.25 + Math.abs(Math.sin((m.t - IMP) * 9)) * 0.2 }; e.x += Math.sin(m.t * 30) * 1.2; }
        every('tug', IMP + 0.35, IMP + 1.15, 0.28, i => { text(e, ['STUCK', 'STILL STUCK', 'PROPERLY STUCK'][i % 3], '#cfd8e0', false); G.sfx('clang'); blood(e.x, e.y, 6, rand(0, 6.28)); });
        if (m.t >= IMP + 1.2 && m.t < IMP + 1.75) P.poseOv = { act: m.t < IMP + 1.45 ? 'cast' : 'release', cs: 'breath', prog: m.t < IMP + 1.45 ? (m.t - IMP - 1.2) / 0.25 : (m.t - IMP - 1.45) / 0.3 };
        once('spit', IMP + 1.47, () => { text(P, 'SPITS', '#e8e8e0', true); G.sfx('spit'); for (let si = 0; si < 6; si++) gfx.emit(P.x / S + dx * 0.3, 1.6, P.y / S + dy * 0.3, dx * rand(2.5, 4), rand(0, 1), dy * rand(2.5, 4), 0.35, '#e8f0f0', 1); });
        if (m.t >= IMP + 1.8 && m.t < IMP + 2.3) P.poseOv = { act: 'kick', prog: (m.t - IMP - 1.8) / 0.5 }; else if (m.t >= IMP + 2.3 && P.poseOv && P.poseOv.act === 'kick') P.poseOv = null;
        once('ff', IMP + 2.1, fall); }
      if (k === 'gut') { face(); if (m.t < 0.25) { const tx = e.x - dx * 26, ty = e.y - dy * 26; P.x += (tx - P.x) * 0.3; P.y += (ty - P.y) * 0.3; }
        if (m.t > 0.2 && m.t < IMP + 0.28) e.poseOv = { act: 'stun', prog: 0 };
        if (m.t >= IMP + 0.3 && m.t < IMP + 0.75) { e.x += dx * 110 * dt; e.y += dy * 110 * dt; clampArena(e); }
        if (m.t >= 0.25 && m.t < IMP) P.poseOv = { act: 'swing', prog: 0.34 + (((m.t * 1000) % 100) / 100) * 0.24, step: Math.floor(m.t * 10) % 2 };
        every('stb', 0.28, IMP, 0.1, i => { blood(e.x, e.y, 7, m.a + rand(-0.8, 0.8)); e.hurt = 0.2; e.hurtSide = i % 2 ? 1 : -1; e.flash = 0.03; G.sfx('pierce'); shake = Math.max(shake, 3); if (i % 3 === 0) gfx.splat(e.x / S + rand(-0.6, 0.6), e.y / S + rand(-0.6, 0.6), rand(0.3, 0.6)); });
        if (m.t >= IMP && m.t < IMP + 0.5) P.poseOv = { act: 'kick', prog: (m.t - IMP) / 0.5 }; else if (m.t >= IMP + 0.5 && P.poseOv && P.poseOv.act === 'kick') P.poseOv = null;
        once('thr', IMP - 0.02, () => { lodge(hd, [0, -0.02, 0.16], [0, 0.5, -0.86], 0.2); hand(false); text(e, 'AND ONE TO KEEP', '#ff3020', true); blood(e.x, e.y, 26, m.a); });
        once('gf', IMP + 0.3, fall); }
      if (k === 'heart') { face(); if (m.t < IMP) { const tx = e.x - dx * 46, ty = e.y - dy * 46; P.x += (tx - P.x) * 0.25; P.y += (ty - P.y) * 0.25; P.poseOv = { act: 'swing', mv: 'drive', prog: 0.5 * (m.t / IMP) }; e.poseOv = { act: 'stun', prog: 0 }; }
        once('thru', IMP, () => { G.sfx('pierce'); lodge(tor, [0, hd.position.y - 0.38, 0.2], [0, 0, -1], 0.62); hand(false); e.poseOv = { act: 'hoist', prog: 0.5 }; });
        if (m.t >= IMP && m.t < IMP + 1.0) P.poseOv = { act: 'swing', mv: 'drive', prog: 0.52 };
        once('tw', IMP + 0.5, () => { text(e, 'TWISTED', '#ff3020', true); blood(e.x, e.y, 30, m.a); G.sfx('crit'); shake = Math.max(shake, 8); if (m.f.prop) m.f.prop.rotation.z = 1.2; });
        once('wd', IMP + 1.0, () => { hand(true); if (m.f.prop && m.f.prop.parent) m.f.prop.parent.remove(m.f.prop); blood(e.x, e.y, 40, m.a + Math.PI); e.poseOv = { act: 'kneel', prog: 0 }; });
        if (m.t >= IMP + 1.0 && m.t < IMP + 1.4) P.poseOv = { act: 'swing', mv: 'drive', prog: 0.55 + (m.t - IMP - 1.0) }; else if (m.t >= IMP + 1.4 && P.poseOv && P.poseOv.mv === 'drive') P.poseOv = null;
        once('hf', IMP + 1.7, fall); }
      if (k === 'strangle') { if (m.t < 0.4) { const tx = e.x + dx * 62, ty = e.y + dy * 62; P.x += (tx - P.x) * 0.25; P.y += (ty - P.y) * 0.25; P.moving = true; P.walk = (P.walk || 0) + dt * 16; } else { P.moving = false; P.aim = m.a + Math.PI; }
        e.aim = m.a + Math.PI;
        if (m.t >= 0.4 && m.t < IMP) { const u = (m.t - 0.4) / (IMP - 0.4); P.poseOv = { act: 'tear', prog: 0.3 + u * 0.4 }; e.poseOv = { act: 'hoist', prog: 0.5 }; e.z = 4 + u * 12; e.x += Math.sin(m.t * 34) * 1.5 * (1 - u); e.vis.c.mats && e.vis.c.mats.forEach(mm => mm.color.lerp(new T.Color(0x6a5a8a), 0.012)); }
        once('whp', 0.4, () => { hand(false); G.sfx('whipcrack'); text(e, 'COLLARED', '#c8c0d8', true); });
        every('ch', 0.4, IMP, 0.05, () => { fx.push({ k: 'trail', x1: P.x, y1: P.y, x2: e.x, y2: e.y, col: '#b8bcc4', t: 0, life: 0.09 }); });
        every('ck', 0.6, IMP - 0.1, 0.4, i => { text(e, ['CHOKING', 'KICKING', 'SLOWING'][i % 3], '#c8c0d8', false); G.sfx('choke'); });
        once('sn', IMP, () => { e.z = 0; P.poseOv = null; hand(true); });
        if (m.t >= IMP + 0.1 && m.t < IMP + 0.6) { P.x += dx * 190 * dt; P.y += dy * 190 * dt; clampArena(P); P.moving = true; P.walk = (P.walk || 0) + dt * 10; } else if (m.t >= IMP + 0.6) P.moving = false; once('sf', IMP + 0.25, fall); }
      if (k === 'cleave') { face(); if (m.t > 0.2 && m.t < IMP + 1.3) e.poseOv = { act: 'kneel', prog: 0 };
        if (m.t < 0.3) { const tx = e.x - dx * 42, ty = e.y - dy * 42; P.x += (tx - P.x) * 0.25; P.y += (ty - P.y) * 0.25; }
        if (m.t >= 0.3 && m.t < IMP - 0.14) P.poseOv = { act: 'hoist', prog: 0.5 }; else if (m.t >= IMP - 0.14 && m.t < IMP + 0.3) P.poseOv = { act: 'swing', mv: 'chop', prog: Math.min(0.6, 0.36 + (m.t - IMP + 0.14) * 1.2) };
        once('hv', 0.5, () => text(P, 'HEAVES', '#e8e0d0', false));
        once('bur', IMP, () => { G.sfx('sever'); lodge(tor, [0.14, hd.position.y - 0.02, 0.05], [-0.1, -1, -0.15], 0.5); hand(false); fx.push({ k: 'dust', x: e.x, y: e.y, r: 90, t: 0, life: 0.5 }); gfx.splat(e.x / S, e.y / S, 1.4); for (let bi = 0; bi < 30; bi++) gfx.emit(e.x / S, 1.2, e.y / S, rand(-2, 2), rand(2, 7), rand(-2, 2), rand(0.4, 0.9), '#8a0c0c', 1); });
        if (m.t >= IMP + 0.3 && m.t < IMP + 0.95) { P.poseOv = { act: 'tear', prog: 0.25 + Math.abs(Math.sin((m.t - IMP) * 8)) * 0.2 }; e.x += Math.sin(m.t * 30) * 1.0; }
        once('wr', IMP + 0.6, () => { text(e, 'WEDGED', '#cfd8e0', false); G.sfx('clang'); });
        if (m.t >= IMP + 0.95 && m.t < IMP + 1.45) P.poseOv = { act: 'kick', prog: (m.t - IMP - 0.95) / 0.5 }; else if (m.t >= IMP + 1.45 && P.poseOv && P.poseOv.act === 'kick') P.poseOv = null;
        once('out', IMP + 1.2, () => { if (m.f.prop && m.f.prop.parent) m.f.prop.parent.remove(m.f.prop); hand(true); text(e, 'WRENCHED OUT', '#ff3020', true); blood(e.x, e.y, 40, m.a); shake = Math.max(shake, 8); G.sfx('crit'); });
        if (m.t >= IMP + 1.3 && m.t < IMP + 1.7) { e.x += dx * 100 * dt; e.y += dy * 100 * dt; clampArena(e); }
        once('cf', IMP + 1.3, fall); }
      if (k === 'pin') { face(); if (m.t > 0.15 && m.t < 0.6) P.poseOv = { act: 'swing', mv: 'lowcut', prog: (m.t - 0.15) / 0.45 };
        once('hk', 0.4, () => { e.state = 'ko'; e.koT = 0; e.st = {}; e.poseOv = null; G.sfx('hit'); text(e, 'HOOKED', col, true); fx.push({ k: 'dust', x: e.x, y: e.y, r: 70, t: 0, life: 0.4 }); shake = Math.max(shake, 8); });
        if (m.t > 0.7 && m.t < 1.1) { const tx = e.x - dx * 34, ty = e.y - dy * 34; P.x += (tx - P.x) * 0.2; P.y += (ty - P.y) * 0.2; }
        if (m.t >= 1.1 && m.t < IMP) P.poseOv = { act: 'hoist', prog: 0.5 }; else if (m.t >= IMP && m.t < IMP + 0.5) P.poseOv = { act: 'swing', mv: 'chop', prog: Math.min(0.62, 0.5 + (m.t - IMP)) }; else if (m.t >= IMP + 0.5 && P.poseOv && P.poseOv.mv === 'chop') P.poseOv = null;
        once('pn', IMP, () => { G.sfx('impale'); plant(tor, hd.position.y - 0.4, 0.55); hand(false); for (let bi = 0; bi < 24; bi++) gfx.emit(e.x / S, 0.5, e.y / S, rand(-2, 2), rand(2, 6), rand(-2, 2), rand(0.4, 0.9), '#8a0c0c', 1); });
        if (m.t >= IMP + 0.5 && m.t < IMP + 0.9) { P.x -= dx * 60 * dt; P.y -= dy * 60 * dt; P.moving = true; P.walk = (P.walk || 0) + dt * 10; } else if (m.t >= IMP + 0.9) P.moving = false; }
      if (k === 'sweep') { face(); if (m.t > 0.15 && m.t < 0.6) P.poseOv = { act: 'swing', mv: 'lowcut', prog: (m.t - 0.15) / 0.45 };
        once('sw', 0.4, () => { e.state = 'ko'; e.koT = 0; e.st = {}; e.poseOv = null; G.sfx('hit'); text(e, 'SWEPT', col, true); fx.push({ k: 'dust', x: e.x, y: e.y, r: 70, t: 0, life: 0.4 }); shake = Math.max(shake, 8); });
        if (m.t > 0.7 && m.t < 1.0) { const tx = e.x - dx * 30, ty = e.y - dy * 30; P.x += (tx - P.x) * 0.2; P.y += (ty - P.y) * 0.2; }
        if (m.t >= 1.0 && m.t < IMP) P.poseOv = { act: 'hoist', prog: 0.5 }; else if (m.t >= IMP && m.t < IMP + 0.6) P.poseOv = { act: 'swing', mv: 'chop', prog: Math.min(0.64, 0.5 + (m.t - IMP)) }; else if (m.t >= IMP + 0.6 && P.poseOv && P.poseOv.mv === 'chop') P.poseOv = null; }
    }
    if (k === 'hounds') { e.aim = m.a + Math.PI;
      once('wh', 0.15, () => { text(P, 'WHISTLES', col, false); G.sfx('holy'); m.f.dogs = [0, 1, 2].map(i => { const an = m.a + Math.PI / 2 + i * 2.094 + 0.5, b = G.makeBeast ? G.makeBeast('wolf', [0x3a3028, 0x54483a, 0x2a2420][i], null) : null; if (!b) return null; b.x = e.x + Math.cos(an) * 190; b.y = e.y + Math.sin(an) * 190; b.an = an; b.root.position.set(b.x / S, -1.2, b.y / S); sc.add(b.root); fx.push({ k: 'dust', x: b.x, y: b.y, r: 70, t: 0, life: 0.5 }); return b; }).filter(Boolean); });
      if (m.t < IMP) P.poseOv = { act: m.t < 0.5 ? 'cast' : 'release', cs: 'call', prog: m.t < 0.5 ? m.t / 0.5 : Math.min(1, (m.t - 0.5) / 0.5) };
      (m.f.dogs || []).forEach((b, i) => { const rise = Math.min(1, Math.max(0, (m.t - 0.2) / 0.4)), go = Math.min(1, Math.max(0, (m.t - 0.7 - i * 0.12) / (IMP - 0.9))), gg = go * go, r = 190 - gg * 158, wob = m.t > IMP ? Math.sin(m.t * 22 + i * 2) * 5 : 0;
        b.x = e.x + Math.cos(b.an) * (r + wob); b.y = e.y + Math.sin(b.an) * (r + wob); const sink = m.t > IMP + 1.5 ? Math.min(1, (m.t - IMP - 1.5) / 0.5) : 0; b.root.position.set(b.x / S, -1.2 * (1 - rise) - 1.4 * sink, b.y / S); b.root.rotation.y = Math.atan2(e.x - b.x, e.y - b.y);
        b.pose({ t: m.t * 1.4 + i, act: m.t > IMP - 0.1 && m.t < IMP + 1.5 ? 'swing' : 'idle', prog: m.t > IMP ? ((m.t * 2.6 + i * 0.3) % 1) : 0.3, moving: go > 0 && go < 1, walk: m.t * 16 + i }); });
      if (m.t > 0.6 && m.t < IMP) e.poseOv = { act: 'stun', prog: 0 };
      once('dn', IMP, () => { e.poseOv = null; e.state = 'ko'; e.koT = 0; e.st = {}; G.sfx('sever'); shake = Math.max(shake, 12); fx.push({ k: 'dust', x: e.x, y: e.y, r: 90, t: 0, life: 0.5 }); });
      every('maul', IMP, IMP + 1.4, 0.16, i => { blood(e.x, e.y, 14, rand(0, 6.28)); e.x += rand(-4, 4); e.y += rand(-4, 4); if (i % 2 === 0) { G.sfx('slice'); gfx.splat(e.x / S + rand(-0.7, 0.7), e.y / S + rand(-0.7, 0.7), rand(0.4, 0.8)); } if (i === 2 && gore() && !(e.lost && e.lost.armL)) sever(e, 'armL', null, rand(0, 6.28)); if (i === 5 && gore() && !(e.lost && e.lost.legR)) sever(e, 'legR', null, rand(0, 6.28)); });
      once('howl', IMP + 0.9, () => { text(P, 'HEEL', col, true); P.poseOv = { act: 'cheer', prog: 0.5 }; });
      once('gone', IMP + 2.1, () => { (m.f.dogs || []).forEach(b => sc.remove(b.root)); m.f.dogs = null; }); }
    // a taken head goes up on the weapon and round the sand, when the crowd is in the mood for it
    if (m.f.parade) { const t0 = IMP + 0.55;
      once('ph', t0, () => { const w = P.vis.c.wHand; if (!w || !w.children.length) { m.f.parade = 0; return; } w.updateMatrixWorld(true); const g = new T.Group(), hd = new T.Mesh(new T.IcosahedronGeometry(0.27, 1), new T.MeshLambertMaterial({ color: 0xcfa07a, flatShading: true })), nk = new T.Mesh(new T.SphereGeometry(0.12, 6, 5), new T.MeshLambertMaterial({ color: 0x7a0a0a })); nk.position.z = -0.14; g.add(hd, nk); const bb = new T.Box3(); w.children.forEach(c => { c.geometry && c.geometry.computeBoundingBox && (c.geometry.boundingBox || c.geometry.computeBoundingBox(), bb.union(c.geometry.boundingBox.clone().applyMatrix4(c.matrix))); }); g.position.set(0, 0, isFinite(bb.max.z) ? bb.max.z - 0.08 : 1.1); w.add(g); m.f.pHead = g; m.f.p0 = Math.atan2(P.y - e.y, P.x - e.x); text(P, 'ON THE STEEL', '#ff3020', true); G.sfx('impale'); G.sfx('cheer'); addHype(15); });
      if (m.f.pHead && m.t > t0 && m.t < t0 + 2.3) { const u = (m.t - t0) / 2.3, an = m.f.p0 + u * 4.4, R0 = 96; P.x = e.x + Math.cos(an) * R0; P.y = e.y + Math.sin(an) * R0; clampArena(P); P.aim = an + Math.PI / 2; P.moving = true; P.walk = (P.walk || 0) + dt * 11; P.poseOv = { act: 'hoist', prog: 0.5 }; if (Math.random() < dt * 6) blood(P.x, P.y, 3, rand(0, 6.28)); }
      once('pc', t0 + 1.2, () => G.sfx('cheer'));
      once('pe', t0 + 2.3, () => { P.moving = false; P.poseOv = { act: 'cheer', prog: 0.5 }; if (m.f.pHead && m.f.pHead.parent) m.f.pHead.parent.remove(m.f.pHead); m.f.pHead = null; }); }
    if (k === 'tear') { const gx = P.x + Math.cos(m.a) * 30, gy = P.y + Math.sin(m.a) * 30;
      if (m.t > 0.15 && m.t < 0.5) { const u = (m.t - 0.15) / 0.35; e.x += (gx - e.x) * u * 0.3; e.y += (gy - e.y) * u * 0.3; }
      if (m.t >= 0.3) P.poseOv = m.t < IMP + 0.5 ? { act: 'tear', prog: Math.min(1, (m.t - 0.3) / (IMP - 0.3 + 0.2)) } : null;
      once('grip', 0.5, () => { e.x = gx; e.y = gy; text(e, 'GRIPPED', col, true); G.sfx('hit'); shake = Math.max(shake, 8); e.poseOv = { act: 'hoist', prog: 0.5 }; });
      if (m.t > 0.5 && m.t < IMP) { const u = (m.t - 0.5) / (IMP - 0.5); e.x = gx + rand(-1.5, 1.5) * u; e.y = gy; e.z = 10 + u * 8; e.vis.g.scale.set(1 + u * 0.55, 1 - u * 0.1, 1 + u * 0.2); e.flash = u > 0.7 ? 0.03 : 0; if (Math.random() < 0.25 + u * 0.6) blood(e.x, e.y, 3 + Math.round(u * 6), rand(0, 6.28)); shake = Math.max(shake, 3 + u * 8); }
      every('strain', 0.65, IMP - 0.05, 0.2, i => { G.sfx('wall'); text(e, ['TEARING', 'SOMETHING GIVES', 'COMING APART'][i % 3], '#ff3020', false); });
      once('pv', IMP + 0.5, () => { P.poseOv = { act: 'cheer', prog: 0 }; }); }
    if (k === 'cocoon') { if (!m.f.web) { const cm = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), new T.MeshLambertMaterial({ color: 0xe8e4f4, transparent: true, opacity: 0.0, flatShading: true })); cm.position.y = 0.95; cm.scale.set(0.9, 1.9, 0.9); e.vis.g.add(cm); m.f.web = cm; }
      const cm = m.f.web; P.poseOv = m.t < IMP ? { act: 'cast', prog: Math.min(1, m.t / IMP) } : (m.t < IMP + 0.4 ? { act: 'release', prog: (m.t - IMP) / 0.4 } : null);
      every('strand', 0.12, IMP - 0.15, 0.15, i => { const a2 = i * 2.4, d = 230; fx.push({ k: 'trail', x1: e.x + Math.cos(a2) * d, y1: e.y + Math.sin(a2) * d, x2: e.x + rand(-8, 8), y2: e.y + rand(-8, 8), col: '#e8e4f4', t: 0, life: 0.7 }); G.sfx('swing'); e.flash = 0.03; });
      if (m.t > 0.15 && m.t < IMP) { const u = (m.t - 0.15) / (IMP - 0.15); e.z = u * 46; cm.material.opacity = Math.min(0.96, u * 1.5); cm.scale.set(0.9 - u * 0.25, 1.9, 0.9 - u * 0.25); e.poseOv = { act: 'stun', prog: 0 }; e.aim += dt * (2 + u * 14); if (u > 0.6) { e.x += rand(-2, 2); e.vis.c.root.visible = u < 0.75; } }
      once('wrapd', IMP * 0.75, () => { text(e, 'WRAPPED', col, true); G.sfx('holy'); });
      once('sq', IMP - 0.02, () => { cm.scale.set(0.3, 1.5, 0.3); e.vis.c.root.visible = true; }); once('rm', IMP + 0.05, () => { if (cm.parent) cm.parent.remove(cm); for (let wi = 0; wi < 30; wi++) gfx.emit(e.x / S + rand(-0.4, 0.4), rand(0.4, 2.2), e.y / S + rand(-0.4, 0.4), rand(-3, 3), rand(0, 4), rand(-3, 3), rand(0.6, 1.2), wi % 3 ? '#e8e4f4' : '#8a0c0c', 1); e.poseOv = null; }); }
    if (k === 'melt') { P.poseOv = m.t < IMP ? { act: 'cast', prog: Math.min(1, m.t / IMP) } : (m.t < IMP + 0.5 ? { act: 'release', prog: (m.t - IMP) / 0.5 } : null);
      once('beam', 0.25, () => { fx.push({ k: 'bolt', x1: P.x, y1: P.y, x2: e.x, y2: e.y, col, t: 0, life: 0.5 }); G.sfx('fire'); text(e, 'COMING APART', col, true); e.poseOv = { act: 'stun', prog: 0 };
        const pm = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(0.3), transparent: true, opacity: 0.82, depthWrite: false })); pm.rotation.x = -Math.PI / 2; pm.position.set(e.x / S, 0.05, e.y / S); pm.scale.setScalar(0.05); pm.renderOrder = 3; sc.add(pm); gibs.push({ m: pm, rest: 1 }); m.f.pud = pm; });
      if (m.t > 0.3 && m.t < IMP) { const u = (m.t - 0.3) / (IMP - 0.3), goo = new T.Color(col); e.vis.g.scale.set(1 + u * 1.1, Math.max(0.05, 1 - u * 0.96), 1 + u * 1.1); e.x += rand(-1.2, 1.2) * (1 - u); e.vis.c.mats && e.vis.c.mats.forEach(mm => mm.color.lerp(goo, 0.05)); if (m.f.pud) { m.f.pud.scale.setScalar(0.05 + u * 1.5); m.f.pud.position.set(e.x / S, 0.05, e.y / S); }
        for (let di = 0; di < 3; di++) gfx.emit(e.x / S + rand(-0.4, 0.4) * (1 + u), rand(0.2, 1.7) * (1 - u * 0.9), e.y / S + rand(-0.4, 0.4) * (1 + u), rand(-0.3, 0.3), -rand(0.5, 2.5), rand(-0.3, 0.3), 0.5, col, 1); if (Math.random() < 0.2) gfx.emit(e.x / S, 0.3, e.y / S, rand(-0.3, 0.3), rand(1, 2.5), rand(-0.3, 0.3), 1.2, '#d8d8d0', 0); shake = Math.max(shake, 2 + u * 4); }
      every('hiss', 0.5, IMP - 0.1, 0.35, i => { G.sfx('fire'); text(e, ['SLOUGHING', 'RUNNING', 'NOTHING LEFT'][Math.min(2, i)], col, false); }); }
    if (k === 'unravel') { P.poseOv = m.t < IMP ? { act: 'cast', prog: Math.min(1, m.t / IMP) } : null;
      once('u0', 0.2, () => { fx.push({ k: 'ring', x: e.x, y: e.y, r: 130, col, t: 0, life: 0.5 }); G.sfx('holy'); text(e, 'UNPICKED', col, true); e.poseOv = { act: 'hoist', prog: 0.5 }; });
      if (m.t > 0.2 && m.t < IMP) { const u = (m.t - 0.2) / (IMP - 0.2); e.z = u * 60; e.aim += dt * (3 + u * 26); e.vis.g.scale.set(Math.max(0.06, 1 - u * 0.94), 1 + u * 0.9, Math.max(0.06, 1 - u * 0.94)); for (let ri = 0; ri < 4; ri++) { const a2 = rand(0, 6.28); gfx.emit(e.x / S + Math.cos(a2) * 0.3, e.z / S + rand(0.2, 2.2), e.y / S + Math.sin(a2) * 0.3, Math.cos(a2) * (1 + u * 3), rand(0.5, 3), Math.sin(a2) * (1 + u * 3), rand(0.5, 1), ri % 3 ? col : '#8a0c0c', 0); } e.flash = u > 0.85 ? 0.03 : 0; }
      every('thr', 0.5, IMP - 0.1, 0.3, () => G.sfx('swing')); }
    if (k === 'salt') { P.poseOv = m.t < IMP ? { act: 'cast', prog: Math.min(1, m.t / IMP) } : null;
      once('s0', 0.25, () => { fx.push({ k: 'blast', x: e.x, y: e.y, r: 60, col: '#ffffff', t: 0, life: 0.5, pillar: 1 }); G.sfx('holy'); text(e, 'LOOKED BACK', col, true); e.poseOv = { act: 'stun', prog: 0 }; });
      if (m.t > 0.3 && m.t < IMP) { const wh = new T.Color(0xf2f0ea); e.vis.c.mats && e.vis.c.mats.forEach(mm => mm.color.lerp(wh, 0.09)); e.st = { stun: { t: 99 } }; if (Math.random() < 0.4) gfx.emit(e.x / S + rand(-0.4, 0.4), rand(0.2, 1.9), e.y / S + rand(-0.4, 0.4), 0, -rand(0.3, 1), 0, 0.8, '#ffffff', 1); }
      once('crk', IMP - 0.25, () => { G.sfx('wall'); text(e, 'CRACKING', '#ffffff', false); shake = Math.max(shake, 6); }); }
    if (k === 'puppet') { if (m.t > 0.15 && m.t < IMP - 0.1) { e.z = Math.min(80, e.z + dt * 130); e.flash = 0.03; } once('p0', 0.15, () => { fx.push({ k: 'ring', x: e.x, y: e.y, r: 110, col, t: 0, life: 0.5 }); G.sfx('holy'); });
      ['armL', 'armR', 'legL'].forEach((part, i) => once('pp' + i, 0.5 + i * 0.3, () => { if (gore() && !e.vis.c.beast) sever(e, part, null, m.a + (i - 1) * 1.6); else blood(e.x, e.y, 20); fx.push({ k: 'bolt', x1: P.x, y1: P.y, x2: e.x, y2: e.y, col, t: 0, life: 0.14 }); e.flash = 0.12; G.sfx('crit'); shake = Math.max(shake, 9); hitstop = Math.max(hitstop, 0.07); })); }
    if (k === 'ice') { const ice = new T.Color(0xbfe8ff); every('ic', 0.2, IMP, 0.14, i => { e.vis.c.mats.forEach(mm => mm.color.lerp(ice, 0.3)); fx.push({ k: 'ring', x: e.x, y: e.y, r: 150 - i * 12, col: '#bfe8ff', t: 0, life: 0.3 }); e.flash = 0.05; if (i % 2 === 0) G.sfx('ice'); spark(e.x, e.y, 6, '#dff4ff', 8, 120); }); e.st = { stun: { t: 1 } }; }
    if (k === 'implode') { if (m.t > 0.25 && m.t < IMP) { const s = Math.max(0.12, 1 - (m.t - 0.25) / (IMP - 0.25)); e.vis.g.scale.setScalar(s); e.flash = 0.04; } every('im', 0.25, IMP, 0.2, i => { fx.push({ k: 'ring', x: e.x, y: e.y, r: 220 - i * 40, col, t: 0, life: 0.3 }); G.sfx('zap'); shake = Math.max(shake, 5 + i); }); }
    if (def.hoist) hold('hoist', 0.25, IMP - 0.2);
    once('imp', IMP, () => {
      const ash = !!def.ash;
      if (!cast) fx.push({ k: 'slash', x: P.x, y: P.y, a: m.a, r: 150, arc: 3.4, col, t: 0, life: 0.35 });
      fx.push({ k: 'blast', x: e.x, y: e.y, r: def.fire ? 150 : 100, col, t: 0, life: 0.6, pillar: !!def.pillar });
      fx.push({ k: 'ring', x: e.x, y: e.y, r: 240, col, t: 0, life: 0.7 }); fx.push({ k: 'dust', x: e.x, y: e.y, r: 200, t: 0, life: 0.8 });
      if (def.crack) mark(e.x, e.y, 3.4, 'crack'); if (def.fire || ash) mark(e.x, e.y, 3, 'scorch');
      spark(e.x, e.y, 30, col, 40, 420); flashLight(e.x, e.y, col, 95); shake = 22; hitstop = 0.22;
      if (!ash && !def.swallow && !def.ice && !def.gone && def.lead !== 'frost' && def.lead !== 'arc') { blood(e.x, e.y, 70); blood(e.x, e.y, 40, m.a); }
      screenFx('crit');
      e.z = 0; e.vis.g.scale.setScalar(1); const behead = def.behead && gore() && !e.vis.c.beast && !(e.lost && e.lost.head); m.f.stand = behead && !e.crawl ? 1 : 0; if (behead && !P.form && !F.ex && !(G.garden && G.garden.run) && (F.forceParade || (hype > 45 && Math.random() < 0.5))) m.f.parade = 1;
      if (behead) { sever(e, 'head', null, m.a); for (let bi = 0; bi < 26; bi++) gfx.emit(e.x / S + rand(-0.1, 0.1), 1.5, e.y / S + rand(-0.1, 0.1), rand(-1.4, 1.4), rand(4, 8), rand(-1.4, 1.4), rand(0.5, 0.9), '#8a0c0c', 1); }
      else if (def.gone) { e.vis.g.visible = false; }
      else if (def.swallow) { e.vis.g.visible = false; fx.push({ k: 'dust', x: e.x, y: e.y, r: 260, t: 0, life: 1 }); mark(e.x, e.y, 3.6, 'crack'); }
      else if (def.bisect && gore() && !e.vis.c.beast) { halves(e, m.a); e.vis.g.visible = false; for (let bi = 0; bi < 30; bi++) gfx.emit(e.x / S, rand(0.3, 1.7), e.y / S, rand(-1, 1), rand(1, 5), rand(-1, 1), rand(0.5, 0.9), '#8a0c0c', 1); }
      else if (def.keep) { chunks(e, 8); mark(e.x, e.y, 2.4, 'crack'); }
      else { makeGibs(e, ash, !!def.ice); e.vis.g.visible = false; }
      if (e.vis.tele) { sc.remove(e.vis.tele); e.vis.tele = null; }
      if (m.f.stand) { e.state = 'idle'; e.st = { stun: { t: 9 } }; } else if (def.keep) { if (e.state !== 'ko') { e.state = 'ko'; e.koT = 0; } e.st = {}; } else { e.state = 'ko'; e.koT = 9; e.st = {}; }
      hype = 100; arena.setHype(1); G.sfx('boom'); G.sfx('crit'); G.sfx('cheer'); if (G.rumble) G.rumble(400, 1);
      text(e, def.word, col, true);
    });
    // a headless body stands a moment; then it falls, or you help it
    if (m.f.stand) { if (def.kick) { hold('kick', IMP + 0.4, 0.5); once('boot', IMP + 0.66, () => { e.st = {}; e.state = 'ko'; e.koT = 0; G.sfx('hit'); G.sfx('wall'); shake = Math.max(shake, 12); hitstop = Math.max(hitstop, 0.08); blood(e.x, e.y, 20, m.a); text(e, 'AND STAY DOWN', col, true); m.f.slide = 1; }); if (m.f.slide && m.t < IMP + 1.15) { const nx = e.x + Math.cos(m.a) * 420 * dt, ny = e.y + Math.sin(m.a) * 420 * dt; if (inArena(nx, ny, -30)) { e.x = nx; e.y = ny; if (Math.random() < 0.4) fx.push({ k: 'dust', x: e.x, y: e.y, r: 36, t: 0, life: 0.35 }); } } }
      else once('topple', IMP + 0.6, () => { e.st = {}; e.state = 'ko'; e.koT = 0; G.sfx('wall'); fx.push({ k: 'dust', x: e.x, y: e.y, r: 70, t: 0, life: 0.5 }); }); }
    if (def.toss) { once('toss', IMP, () => { m.f.toss = 1; G.sfx('swing'); }); if (m.f.toss && m.t < IMP + 0.5) { const nx = e.x + Math.cos(m.a) * 620 * dt, ny = e.y + Math.sin(m.a) * 620 * dt; if (inArena(nx, ny, -30)) { e.x = nx; e.y = ny; if (Math.random() < 0.6) blood(e.x, e.y, 3, m.a); } else if (!m.f.tw) { m.f.tw = 1; G.sfx('wall'); shake = 14; mark(e.x, e.y, 1.8, 'crack'); blood(e.x, e.y, 30); } } }
    if (m.t > IMP + 2.2) P.poseOv = null;
    // the small things after: the body still has a twitch or two in it, the sand drinks what it lost, and the killer shakes the blade clean
    if (gore() && def.keep && !m.f.stand && !def.swallow && !def.ash && !def.gone && def.lead !== 'frost' && def.lead !== 'arc' && e.vis && e.vis.c && e.vis.c.limbs && !e.vis.c.beast) { const tw = j => { if (e.vis.g.visible && e.state === 'ko') e.vis.c.fl = { t: 0.2, T: 0.2, ko: 1, j }; };
      once('tw1', IMP + 1.05, () => tw({ handR: [0, 0.8], foreR: [-0.5, 0] })); once('tw2', IMP + 1.75, () => tw({ shinL: [0.7, 0], shinR: [0.3, 0] }));
      every('pool', IMP + 0.7, IMP + (def.tail || 2.3) - 0.2, 0.45, i => { if (e.vis.g.visible) gfx.splat(e.x / S + rand(-0.12, 0.12), e.y / S + rand(-0.12, 0.12), 0.45 + i * 0.12); }); }
    if (gore() && !cast && !P.form && !F.ex && !(P.C && P.C.ranged) && !(P.broken && !P.improv)) once('flick', IMP + Math.min(1.3, (def.tail || 2.3) * 0.45), () => { const sa = P.aim + Math.PI / 2, hx = P.x / S + Math.cos(P.aim) * 0.45, hz = P.y / S + Math.sin(P.aim) * 0.45; for (let i = 0; i < 10; i++) gfx.emit(hx, rand(0.8, 1.2), hz, Math.cos(sa) * rand(2, 4), rand(0.4, 1.4), Math.sin(sa) * rand(2, 4), rand(0.4, 0.7), '#8a0c0c', 1); G.sfx('swing'); });
    once('roar', IMP + 0.55, () => { G.sfx('cheer'); G.sfx('win'); G.ui.banner('Victory', G.garden && G.garden.run ? 'The blossom keeps falling' : 'The pit erupts', 'win mortal'); });
    once('roar2', IMP + 1.3, () => G.sfx('cheer'));
    // the victory flourish: once the kill is done and the lead has let go, the winner shows off, the way their trade does
    { const end = IMP + (m.f.parade ? Math.max(def.tail || 2.3, 3.1) : (def.tail || 2.3)), c0 = Math.max(IMP + 0.9, end - 1.25);
      if (!F.ex && !P.form && !m.f.parade && m.t > c0 && !(m.f.celeb === undefined && P.poseOv)) { if (m.f.celeb === undefined) m.f.celeb = 0; const u = Math.min(1, (m.t - c0) / Math.max(0.3, end - c0)), cl = P.cls, X = P.x / S, Z = P.y / S;
        once('cel', c0 + 0.02, () => { G.sfx('cheer'); fx.push({ k: 'ring', x: P.x, y: P.y, r: 150, col: col, t: 0, life: 0.6 }); if (!(G.garden && G.garden.run)) for (let i = 0; i < 26; i++) { const a = rand(0, 6.28), d = rand(3.5, 7.5); gfx.emit(X + Math.cos(a) * d, rand(3.5, 5.5), Z + Math.sin(a) * d, -Math.cos(a) * rand(1, 3), rand(1, 3), -Math.sin(a) * rand(1, 3), rand(1.2, 1.9), ['#ff8aa8', '#ffd060', '#f4f0e8', '#c0d0ff'][i % 4], 1); } });
        if (cl === 'fighter') { P.poseOv = { act: 'cheer', prog: u }; once('cf', c0 + 0.35, () => { shake = Math.max(shake, 6); fx.push({ k: 'dust', x: P.x, y: P.y, r: 120, t: 0, life: 0.5 }); G.sfx('wall'); text(P, 'WHO NEXT', '#ffd36b', true); }); }
        else if (cl === 'rogue') { P.poseOv = u < 0.6 ? { act: 'swing', mv: 'spin', prog: (u / 0.6) * 0.9 } : { act: 'idle' }; P.aim += dt * (u < 0.6 ? 11 : 0); once('cr', c0 + 0.7, () => { G.sfx('clang'); text(P, 'TOO EASY', '#c79bff', true); }); }
        else if (cl === 'sorcerer' || cl === 'warlock') { P.poseOv = { act: u < 0.4 ? 'cast' : 'release', cs: 'nova', prog: u < 0.4 ? u / 0.4 : (u - 0.4) / 0.6 }; every('fw', c0 + 0.2, end - 0.1, 0.22, i => { const a = rand(0, 6.28), cc = cl === 'warlock' ? ['#8a4aff', '#c79bff', '#3a1a6a'][i % 3] : ['#ff8a2a', '#ffd060', '#ff4a2a', '#8ab0ff'][i % 4]; for (let q = 0; q < 16; q++) { const b = rand(0, 6.28), v = rand(2, 4); gfx.emit(X + Math.cos(a) * 1.4, 4.2 + rand(0, 1.2), Z + Math.sin(a) * 1.4, Math.cos(b) * v, Math.sin(b) * v * 0.7, Math.sin(b + 1) * v, 0.8, cc, 0); } G.sfx(i % 2 ? 'zap' : 'fire'); }); }
        else if (cl === 'cleric') { P.poseOv = { act: 'cheer', prog: u }; once('ch', c0 + 0.1, () => { fx.push({ k: 'ring', x: P.x, y: P.y, r: 90, col: '#fff4c0', t: 0, life: 1.1 }); G.sfx('holy'); text(P, 'BY THE LIGHT', '#fff4c0', true); }); if (Math.random() < dt * 30) gfx.emit(X + rand(-0.4, 0.4), rand(0.2, 3.6), Z + rand(-0.4, 0.4), 0, rand(1, 2.4), 0, 0.9, '#fff4c0', 0); }
        else if (cl === 'druid') { P.poseOv = { act: 'cheer', prog: u }; once('cd', c0 + 0.15, () => { G.sfx('holy'); text(P, 'THE DEEP REMEMBERS', '#9ad0a0', true); }); if (Math.random() < dt * 22) { const a = rand(0, 6.28); gfx.emit(X + Math.cos(a) * 1.2, rand(0.1, 0.4), Z + Math.sin(a) * 1.2, -Math.sin(a) * 1.5, rand(1.5, 3), Math.cos(a) * 1.5, 1.1, ['#7fd68a', '#c0e070', '#5a9a40'][Math.floor(rand(0, 3))], 0); } } } }
    if (m.t > IMP + (m.f.parade ? Math.max(def.tail || 2.3, 3.1) : (def.tail || 2.3))) { P.poseOv = null; P.moving = false; if (m.f.pHead && m.f.pHead.parent) m.f.pHead.parent.remove(m.f.pHead); (m.f.dogs || []).forEach(b => sc.remove(b.root)); phase = 'ko'; phaseT = 0.35; }
  }

  // ------------------------------------------------------------------ damage
  function hit(att, tgt, ab, o) {
    o = o || {};
    if (tgt.state === 'ko' || phase !== 'fight') return false;
    if (tgt.iframe > 0) {
      if (o.dot || ab.type === 'aura') return false;
      if (tgt.dodgeStart != null && time - tgt.dodgeStart < 0.15 && !tgt.perfect) {
        tgt.perfect = 1; tgt.dodgeT = 0; tgt.res = Math.min(100, tgt.res + 14); setBuff(tgt, 'dmg', 2.5, 0.3); hitstop = Math.max(hitstop, 0.14);
        if (G.edge) G.edge.gain(tgt, 'dodge'); text(tgt, 'PERFECT DODGE', '#9fe8ff', true); G.sfx('perfect'); if (tgt.isPlayer) addHype(18); spark(tgt.x, tgt.y, 30, '#9fe8ff', 14, 200);
      } else text(tgt, 'DODGED', '#9fe8ff');
      if (tgt.isPlayer && !tgt.dodgeCredit) { addHype(10); tgt.dodgeCredit = 1; }
      return false;
    }
    if (tgt.buffs.counter && !o.noCounter) {
      delete tgt.buffs.counter; text(tgt, 'RIPOSTE!', '#9fd0ff', true); G.sfx('crit');
      fx.push({ k: 'slash', x: tgt.x, y: tgt.y, a: Math.atan2(att.y - tgt.y, att.x - tgt.x), r: 80, arc: 2.2, col: '#9fd0ff', t: 0, life: 0.22 });
      if (Math.hypot(att.x - tgt.x, att.y - tgt.y) < 160) hit(tgt, att, A.riposte_hit, { noCounter: 1 });
      if (tgt.isPlayer) addHype(15);
      return false;
    }
    if (tgt.state === 'parry' && tgt.parryT > 0 && ab.type !== 'aura' && !o.noCounter && !o.dot) { parried(att, tgt, ab, o); return false; }
    if (ab.type === 'melee' && !ab.spell && !o.noCounter && !o.dot && tgt.state === 'wind' && tgt.act && tgt.t < 0.1 && tgt.act.ab.type === 'melee' && !tgt.act.ab.spell && !!tgt.act.ab.heavy === !!ab.heavy && !tgt.act.ab.leap && angDiff(tgt.act.aim, Math.atan2(att.y - tgt.y, att.x - tgt.x)) < 0.9 && Math.hypot(att.x - tgt.x, att.y - tgt.y) < 150) {
      const ca = Math.atan2(tgt.y - att.y, tgt.x - att.x), mx = (att.x + tgt.x) / 2, my = (att.y + tgt.y) / 2, kv = ab.heavy ? 260 : 170;
      wear(att, ab.heavy ? 34 : 18); wear(tgt, ab.heavy ? 34 : 18);       // steel on steel costs both blades
      text({ x: mx, y: my }, 'CLASH', '#ffe9a0', true); G.sfx('clang'); G.sfx('perfect'); spark(mx, my, 44, '#ffe9a0', ab.heavy ? 30 : 18, 300); flashLight(mx, my, '#ffe9a0', 70); fx.push({ k: 'ring', x: mx, y: my, r: 110, col: '#ffe9a0', t: 0, life: 0.35 });
      hitstop = Math.max(hitstop, ab.heavy ? 0.2 : 0.12); shake = Math.max(shake, ab.heavy ? 14 : 8); if (ab.heavy) slowT = Math.max(slowT, 0.2);
      interrupt(tgt); tgt.state = 'recover'; tgt.t = 0.28; tgt.act = { ab: tgt.C ? A[tgt.basic] : ab, step: 0, missed: 0, aim: tgt.aim }; tgt.kx = Math.cos(ca) * kv; tgt.ky = Math.sin(ca) * kv; att.kx = -Math.cos(ca) * kv; att.ky = -Math.sin(ca) * kv; att.clashed = 1;
      poiseHit(tgt, 8, att); poiseHit(att, 8, tgt); if (att.isPlayer || tgt.isPlayer) addHype(8); if (G.rumble) G.rumble(140, 0.7);
      return false;
    }
    if (tgt.guard > 0 && ab.type !== 'aura' && !o.noCounter && !o.dot) {
      if (ab.basic) {
        tgt.guardHits = (tgt.guardHits || 0) + 1; wear(tgt, 9); text(tgt, 'BLOCKED', '#cfd8e0'); G.sfx('clang'); spark(tgt.x, tgt.y, 36, '#ffe9a0', 7, 150); tgt.flash = 0.04; if (att.isPlayer) addHype(-4);
        poiseHit(tgt, o.proj ? 0 : 9, att);                  // a bolt on the shield costs little; a blade on it costs more
        if (tgt.isPlayer) { tgt.res = Math.max(0, tgt.res - (o.proj ? 3 : 9)); if (counted()) G.deeds.bump('block'); if (tgt.res <= 0) { tgt.guard = 0; tgt.st.stun = { t: 0.6 }; text(tgt, 'GUARD CRUSHED', '#ff7a6a', true); G.sfx('stun'); return false; } }
        if (tgt.guardHits >= (tgt.isPlayer ? 3 : 2)) {
          tgt.guard = 0; tgt.think = 0; text(att, 'PARRIED!', '#ff7a6a', true); if (G.edge) G.edge.gain(tgt, 'parry'); att.st.stun = { t: 0.65 }; interrupt(att); G.sfx('stun'); shake = Math.max(shake, 6);
          const pa = Math.atan2(att.y - tgt.y, att.x - tgt.x); att.kx = Math.cos(pa) * 150; att.ky = Math.sin(pa) * 150; if (att.isPlayer) addHype(-8);
        }
        return false;
      }
      tgt.guard = 0; o.power = (o.power || 1) * 1.3; o.brk = 1;
    }
    let dmg = G.roll(ab.dmg) + (ab.stat ? G.mod(att.stats[ab.stat]) : 0);
    if (ab.basic || (ab.type === 'melee' && !ab.spell)) dmg += att.d.weapon;
    if (att.d.fireBonus && ab.fire) dmg += ab.dmg[0];
    if (att.d.radiantMelee && ab.type === 'melee') dmg += G.roll([1, 6]);
    let crit = Math.random() < att.d.crit + (ab.keen || 0), sneak = false;
    if (att.buffs.sneak) { crit = true; sneak = true; dmg += G.roll([att.d.sneakDice, 6]); delete att.buffs.sneak; delete att.buffs.stealth; }
    if (ab.type === 'melee' && !ab.spell && (ab.basic || ab.heavy)) { if (ab.heavy) { wear(att, 6); if (o.brk) wear(tgt, 26); } }
    let mul = (att.broken && ab.type === 'melee' && !ab.spell && (ab.basic || ab.heavy) ? (att.improv ? 0.85 : 0.6) : 1) * att.d.dmgMul * (1 + (att.buffs.dmg ? att.buffs.dmg.amt : 0)) * (o.power || 1) * (ab.pow || 1) * (att.mast && (ab.basic || ab.heavy) ? 1 + att.mast * 0.03 : 1) * (tgt.st.broken ? 1.35 : 1) * (tgt.st.winded ? 1.15 : 1);
    if (ab.execute && tgt.hp / tgt.maxHp < 0.4) mul *= 2;
    if (ab.exe && tgt.hp / tgt.maxHp < 0.35) mul *= 1 + ab.exe; if (ab.opener && tgt.hp / tgt.maxHp > 0.85) mul *= 1 + ab.opener; if (ab.vsReel && (tgt.st.slow || tgt.st.stun || tgt.st.broken)) mul *= 1 + ab.vsReel;       // what the weapon in your hand is good at
    const edg = G.edge && ab.type !== 'aura' && !o.dot ? G.edge.pre(att, tgt, ab) : null; if (edg) { mul *= edg.mul || 1; if (edg.crit) crit = true; } att._lastCrit = crit; if (crit && G.ARM_TRAIT && G.ARM_TRAIT[att.basic] && G.ARM_TRAIT[att.basic].crit && (ab.basic || ab.heavy)) mul *= G.ARM_TRAIT[att.basic].crit;
    if (crit) mul *= att.d.critMul;
    if (tgt.st.mark) mul *= 1.25;
    if (att.d.tactical && (tgt.st.stun || tgt.st.slow)) mul *= 1.3;
    let tag = null; const real = ab.type !== 'aura' && !o.dot;
    if (real && tgt.act && tgt.act.taunt && !tgt.act.spoiled) { tgt.act.spoiled = 1; mul *= 1.25; text(tgt, 'SHOWBOAT', '#ff8a6a', true); if (tgt.isPlayer) addHype(-12); else addHype(10); }      // caught playing to the crowd
    if (att.buffs.frenzy) mul *= 1.15; if (att.crawl) mul *= 0.6;
    if (real && att.ripT > time) { att.ripT = 0; mul *= 1.3; text(tgt, 'RIPOSTE', '#9fd0ff', true); poiseHit(tgt, 20, att); if (att.isPlayer) addHype(8); }
    if (real && ab.type === 'melee' && tgt.state !== 'ko' && angDiff(Math.atan2(att.y - tgt.y, att.x - tgt.x), tgt.aim) > 2.2) { mul *= 1.2; if (time - (tgt.flankT || -9) > 1.5) { tgt.flankT = time; text(tgt, 'FLANKED', '#c79bff'); if (att.isPlayer) addHype(4); } }
    if (real && tgt.state === 'wind' && tgt.act) { mul *= 1.25; tag = 'COUNTER'; } else if (real && (tgt.state === 'recover' || tgt.state === 'parry')) { mul *= 1.4; tag = 'PUNISH'; }
    if (o.proj && o.proj.dis) mul *= 0.75;
    dmg = Math.max(1, Math.round(dmg * mul * (1 - tgt.d.dr * (ab.pierce ? 0.5 : 1))));
    if (ab.leech && ab.type !== 'aura' && !o.dot && att.hp > 0) att.hp = Math.min(att.maxHp, att.hp + Math.max(1, Math.round(dmg * ab.leech)));
    if (tgt.shield > 0) { const a = Math.min(tgt.shield, dmg); tgt.shield -= a; dmg -= a; if (a) text(tgt, 'WARD -' + a, '#ffe9a0'); }
    if (dmg > 0) {
      if (tgt.isPlayer && att !== tgt) { const bk = tgt.hurtBook = tgt.hurtBook || { by: {}, wound: 0, total: 0 }, nm = o.dot ? (ab.name || 'wounds') + ' (lingering)' : ab.name || 'a blow'; const q = bk.by[nm] = bk.by[nm] || { dmg: 0, n: 0, ab }; q.dmg += dmg; q.n++; bk.total += dmg; if (tgt.state === 'wind') bk.wound++; }       // what is hurting you, for the card if you fall
      tgt.hp -= dmg; att.dmgDealt += dmg; if (G.edge && ab.type !== 'aura' && !o.dot) G.edge.post(att, tgt, ab, dmg, edg);
      text(tgt, (sneak ? 'SNEAK ' : '') + dmg + (crit ? '!' : ''), crit ? '#ffd23c' : (tgt.isPlayer ? '#ff7a6a' : '#ffffff'), crit);
    }
    if (tag && att.isPlayer) { text(tgt, tag, '#ffd23c', true); addHype(6); }
    if (tag === 'COUNTER' && tgt.act && !tgt.act.ab.armor) interrupt(tgt);
    tgt.hurt = 0.28; { const fa = Math.atan2(att.y - tgt.y, att.x - tgt.x), rel = Math.atan2(Math.sin(fa - tgt.aim), Math.cos(fa - tgt.aim)); tgt.hurtSide = rel >= 0 ? 1 : -1; tgt.hurtBack = Math.abs(rel) > 2.1 ? 1 : 0; tgt.hurtBig = (ab.pz || 1) >= 1.4 || ab.heavy || crit ? 1 : 0;
      { const st0 = att.act && att.act.ab === ab ? att.act.step : null, mvv = ab.mv || '', fam = ((G.ARM_BY || {})[att.basic] || {}).model || ''; tgt.hurtZone = mvv === 'lowcut' ? 'low' : (ab.type === 'melee' && (ab.arc || 90) < 60) || mvv === 'drive' || mvv === 'backstab' || mvv === 'riposte' || mvv === 'bash' ? 'gut' : ab.heavy || mvv === 'smite' || mvv === 'chop' || st0 === 2 || (st0 === 0 && /^(hammer|mace|pick|axe|sword)$/.test(fam) && att.cls !== 'rogue') ? 'high' : 'side'; tgt.hurtCrit = crit ? 1 : 0; if (tgt.hurtBig) tgt.hurt = 0.42; if (tgt.isPlayer && real && (tgt.hurtBig || crit) && F.wounds) F.wounds[tgt.hurtZone] = (F.wounds[tgt.hurtZone] || 0) + dmg; } } { const c = tgt.vis && tgt.vis.c; if (c && c.limbs && !c.beast && tgt.hurtBig) { const sd = tgt.hurtSide, bk = tgt.hurtBack ? -1 : 1; c.fl = { t: 0.32, T: 0.32, j: { head: [-0.55 * bk, 0.35 * sd], foreL: [-0.9, 0], foreR: [-0.9, 0], handL: [0, 0.7 * sd], handR: [0, -0.7 * sd], shinL: [0.5, 0], shinR: [0.25, 0] } }; } }       // which way the blow came from, for the flinch
    if (real) { poiseHit(tgt, (ab.heavy ? 60 : ab.basic ? 9 : 28) * (ab.pz || 1) * (crit ? 1.3 : 1), att); if (ab.heavy && att.isPlayer && counted()) G.deeds.bump('heavy'); }
    const wt = Math.min(1, dmg / Math.max(1, tgt.maxHp) * 5), ha = o.from != null ? o.from : Math.atan2(tgt.y - att.y, tgt.x - att.x);       // weight: how much of them this blow took
    // the weight of what hit them: a warhammer stops the world a beat longer than a dagger, and a heavy blow or a combo's third hit longer still
    const ww = (ab.basic || ab.heavy) && ab.dmg ? Math.max(-0.4, Math.min(1, ((ab.dmg[0] || 1) * ab.dmg[1] - 7) / 6)) : 0, hv = !!(ab.heavy || (att.act && att.act.fin));
    tgt.flash = hv || crit ? 0.16 : 0.12; hitstop = Math.max(hitstop, (crit ? 0.13 : 0.065) + wt * 0.07 + ww * 0.025 + (hv ? 0.045 : 0)); shake = Math.max(shake, (crit ? 12 : 5) + wt * 6 + ww * 3 + (hv ? 4 : 0));
    if (real && dmg > 0) {
      if (tgt.isPlayer && (wt > 0.25 || crit)) screenFx('hurt'); else if (att.isPlayer && crit) screenFx('crit');
      if (crit && wt > 0.45) slowT = Math.max(slowT, 0.22);
      const heavy = crit || wt > 0.3 || !ab.basic || (att.act && att.act.fin);
      if (!tgt.isPlayer && !F.ex && !opp.spar && !F.noSever && gore() && tgt.hp > 0 && crit && tgt.vis && tgt.vis.c && tgt.vis.c.limbs && !tgt.vis.c.beast) { const fr2 = tgt.hp / tgt.maxHp, wk = G.woundOf ? G.woundOf(att, ab) : 'slash', C3 = tgt.vis.c; tgt.lost = tgt.lost || {};
        if ((wk === 'blunt' || wk === 'spike') && fr2 < 0.55 && !tgt.caved) { tgt.caved = 1; const hd3 = C3.limbs.head; if (hd3) hd3.scale.set(1.12, 0.84, 1.08); text(tgt, 'SKULL CRACKED', '#ff3020', true); G.sfx('skull'); blood(tgt.x, tgt.y, 30, ha); tgt.d.speed *= 0.95; }
        else if ((wk === 'slash' || wk === 'stab') && fr2 < 0.72 && !tgt.lost.handL && !tgt.lost.foreL && !tgt.lost.armL && Math.random() < 0.6) sever(tgt, 'handL', att, ha);
        if (fr2 < 0.4 && (wk === 'slash' || wk === 'stab') && !tgt.gutted && Math.random() < 0.5) { tgt.gutted = 1; tgt.lost.gut = 1; const tor3 = C3.limbs.head && C3.limbs.head.parent; if (tor3) { const pink = new T.MeshLambertMaterial({ color: 0xb8505a, flatShading: true }), dark = new T.MeshLambertMaterial({ color: 0x6a0a0a }); const cut = new T.Mesh(new T.BoxGeometry(0.34, 0.07, 0.03), dark); cut.position.set(0, 0.2, 0.225); tor3.add(cut); for (let i = 0; i < 3; i++) { const g3 = new T.Mesh(new T.CylinderGeometry(0.045, 0.04, 0.32 + i * 0.1, 5), pink); g3.position.set(-0.08 + i * 0.08, 0.04 - i * 0.05, 0.25); g3.rotation.x = 0.25 + i * 0.1; g3.userData.keep = 1; tor3.add(g3); } } text(tgt, 'OPENED UP', '#ff3020', true); G.sfx('slice'); blood(tgt.x, tgt.y, 40, ha); tgt.d.speed *= 0.9; } }
      if (!tgt.isPlayer && !F.ex && !opp.spar && !F.noSever && gore() && tgt.hp > 0 && heavy) { const fr = tgt.hp / tgt.maxHp; tgt.lost = tgt.lost || {}; if (fr < 0.62 && !tgt.lost.foreL && !tgt.lost.armL) sever(tgt, 'foreL', att, ha); else if (fr < 0.46 && !tgt.lost.armL) sever(tgt, 'armL', att, ha); else if (fr < 0.38 && !tgt.lost.shinL && !tgt.lost.legL) sever(tgt, 'shinL', att, ha); else if (fr < 0.28 && !tgt.lost.legL) sever(tgt, 'legL', att, ha); else if (fr < 0.18 && tgt.lost.legL && !tgt.lost.legR) sever(tgt, 'legR', att, ha); }
      if (tgt.hp > 0 && wt > 0.6 && !(tgt.down > 0) && time - (tgt.lastDown || -9) > 6) knockdown(tgt, 0.6);
    }
    if (real) { const kk = (crit ? 0.5 : 0.22) + wt * 0.4; camKx += Math.cos(ha) * kk; camKz += Math.sin(ha) * kk; camVh -= crit ? 0.5 : 0.15; if (crit || wt > 0.75) { fx.push({ k: 'dust', x: tgt.x, y: tgt.y, r: 70 + wt * 60, t: 0, life: 0.45 }); if (wt > 0.75) mark(tgt.x, tgt.y, 1.1, 'crack'); } }
    spark(tgt.x, tgt.y, 34, ab.color || '#fff', crit ? 18 : 9, crit ? 260 : 170);
    { const bd = o.from != null ? o.from : Math.atan2(tgt.y - att.y, tgt.x - att.x); blood(tgt.x, tgt.y, crit ? 18 : 9, bd); if (gore() && gfx.paint) gfx.paint(tgt.x / S, tgt.y / S, bd, G.woundOf ? G.woundOf(att, ab) : 'slash', (crit ? 1.7 : 1) * (0.7 + wt * 0.6)); }
    flashLight(tgt.x, tgt.y, ab.color || '#ffffff', crit ? 40 : 18);
    (G.hitSound ? G.hitSound(att, tgt, ab, crit) : G.sfx(crit ? 'crit' : tgt.isPlayer ? 'hurt' : 'hit'));
    if (G.rumble) { const two = G.versus && G.padReserved != null;       /* on the couch each player feels their own blows: a hit taken rumbles hard, a hit landed lightly */
      if (two && !tgt.isPlayer) { G.rumble(crit ? 110 : 50, crit ? 0.6 : 0.25); G.rumble(160, 0.8, G.padReserved); } else { G.rumble(tgt.isPlayer ? 160 : crit ? 110 : 50, tgt.isPlayer ? 0.8 : crit ? 0.6 : 0.25); if (two) G.rumble(crit ? 110 : 50, crit ? 0.6 : 0.25, G.padReserved); } }
    if (att.isPlayer) { addHype(crit ? 10 : 5); if (ab.gain) att.res = Math.min(100, att.res + ab.gain); if (att.hp < att.maxHp * 0.2 && time - (att.lbT || -9) > 3) { att.lbT = time; addHype(8); text(att, 'LAST BREATH', '#ff8a6a', true); } }
    else addHype(-7);
    const resist = tgt.boss ? 0.6 : 1;
    if (real && crit && (ab.heavy || !ab.basic) && gore() && tgt.vis && !tgt.vis.c.beast) chunks(tgt, 3 + Math.floor(Math.random() * 3));
    if (o.brk) { tgt.st.stun = { t: 1.0 * resist }; interrupt(tgt); text(tgt, 'GUARD BREAK', '#ffd23c', true); G.sfx('break'); if (att.isPlayer) addHype(12); }
    if (ab.stun) { tgt.st.stun = { t: ab.stun * resist }; interrupt(tgt); G.sfx('stun'); }
    if (ab.slow) tgt.st.slow = { t: ab.slow[1], amt: ab.slow[0] };
    if (ab.mark) tgt.st.mark = { t: ab.mark };
    if (ab.dot) tgt.st[ab.dot[0]] = { t: ab.dot[1], dice: ab.dot[2], tick: 0.5, by: att };
    if (att.d.searing && ab.radiant) tgt.st.burn = { t: 3, dice: [1, 4], tick: 0.5, by: att };
    if (ab.chaos) {
      const r = Math.floor(Math.random() * 4);
      if (r === 0) tgt.st.burn = { t: 3, dice: [1, 6], tick: 0.5, by: att };
      if (r === 1) tgt.st.slow = { t: 3, amt: 0.5 };
      if (r === 2) { tgt.st.stun = { t: 0.7 * resist }; interrupt(tgt); }
      if (r === 3) tgt.st.mark = { t: 4 };
      text(tgt, ['SCORCH', 'CHILL', 'DAZE', 'HEX'][r], '#ff6ad5');
    }
    if (ab.steal && att.isPlayer) { stolen += ab.steal; text(tgt, '+' + ab.steal + ' coin', '#ffd36b'); G.sfx('coin'); }
    const finHit = !!(att.act && att.act.fin), kn = ab.knock || o.knock || (real && dmg > 0 ? Math.min(finHit ? 175 : 95, 45 + dmg * 2.2 + (finHit ? 70 : 0)) : 0);
    if (kn) {
      const a = o.from != null ? o.from : Math.atan2(tgt.y - att.y, tgt.x - att.x);
      tgt.kx = Math.cos(a) * kn * resist; tgt.ky = Math.sin(a) * kn * resist; tgt.kBy = att;
    }
    if (tgt.hp <= 0) ko(tgt);
    return true;
  }
  function interrupt(e) { if (e.state === 'wind' || e.state === 'recover') { e.state = 'idle'; e.act = null; e.z = 0; } e.chain = null; }
  function ko(e) { e.charging = e.chg = 0;
    if (!e.isPlayer && F.onFoeDown && phase === 'fight' && !F.ex && F.onFoeDown(e)) return;       // a brawl: somebody else steps into the space
    if (e.isPlayer && e.endure && phase === 'fight' && !F.ex) { e.endure = 0; e.hp = Math.max(1, Math.round(e.maxHp * 0.12)); e.st = {}; e.iframe = 0.9; text(e, 'RELENTLESS', '#ffb070', true); fx.push({ k: 'ring', x: e.x, y: e.y, r: 150, col: '#ffb070', t: 0, life: 0.5 }); G.sfx('cheer'); addHype(8); return; }       // half-orc blood: once a bout, the blow that should end it does not
    if (e.isPlayer && e.borrow && phase === 'fight' && !opp.spar && !F.ex) {       // Borrowed Time: the Oracle's clock skips back, on account
      e.borrow = 0; e.hp = Math.round(e.maxHp * 0.33); e.st = {}; e.iframe = 1.1; e.poise = e.maxPoise; text(e, 'TIME TURNS BACK', '#c8a0ff', true);
      fx.push({ k: 'ring', x: e.x, y: e.y, r: 260, col: '#c8a0ff', t: 0, life: 0.7 }); fx.push({ k: 'ring', x: e.x, y: e.y, r: 140, col: '#ffffff', t: -0.1, life: 0.5 }); flashLight(e.x, e.y, '#c8a0ff', 120); slowT = 0.6; hitstop = Math.max(hitstop, 0.2); G.sfx('holy'); G.sfx('bell');
      const f = e.foe, a = Math.atan2(f.y - e.y, f.x - e.x); f.kx = Math.cos(a) * 300; f.ky = Math.sin(a) * 300; f.st.stun = { t: 0.8 }; interrupt(f);
      G.state.soulDebt = (G.state.soulDebt || 0) + 1; G.save(); return;
    }
    e.hp = 0; if (!e.isPlayer && G.state && G.state.boutOpen) { const st0 = G.state, f0 = !st0.wins[opp.id], hy0 = Math.round(hype);       // the win is written down with its purse, so closing the page during the victory cannot lose the pay
      st0.boutOpen.won = 1; st0.boutOpen.pay = { xp: Math.round(opp.xp * (f0 ? 1 : 0.6) * P.d.xpMul), coin: Math.round(opp.coin * (f0 ? 1 : 0.6) * P.d.coinMul * (hy0 >= 80 ? 1.2 : 1)) + stolen + tossed, respect: Math.round(opp.respect * (f0 ? 1 : 0.3) * P.d.respectMul * (1 + hy0 / 200)) }; G.save(); }
    if (!e.isPlayer && !F.ex && !opp.spar && phase === 'fight') return startMortal(e);
    e.state = 'ko'; e.koT = 0; e.st = {}; e.buffs = {}; e.act = null; e.z = 0;
    phase = 'ko'; phaseT = 2.4; shake = 16; hitstop = 0.18;
    result = { win: !e.isPlayer };
    G.ui.banner(opp.spar ? (result.win ? opp.name + ' Yields' : 'You Yield') : result.win ? 'KNOCKOUT' : 'DEFEATED', opp.spar ? 'A friendly. Nobody dies today.' : '', result.win ? 'win' : 'loss');
    G.sfx(result.win ? 'win' : 'lose'); G.sfx('crowd');
    spark(e.x, e.y, 30, '#ffd36b', 30, 300); flashLight(e.x, e.y, '#ffd36b', 60);
  }

  // ------------------------------------------------------------------ abilities
  function canUse(e, id) { const ab = A[id]; return ab && !(e.cds[id] > 0) && e.res >= (ab.cost || 0); }
  function tryAbility(e, id) {
    const ab = A[id];
    if (e.state !== 'idle' || !ab) return false;
    if (!canUse(e, id)) { if (e.isPlayer && !ab.basic) G.sfx('deny'); if (e.isPlayer && ab.basic && e.res < (ab.cost || 0) && time - (e.windedT || -9) > 1.2) { e.windedT = time; text(e, 'WINDED', '#9aa3ad'); G.sfx('deny'); } return false; }
    const I = e.intent;
    e.res -= (ab.cost || 0);
    if (e.res < 5 && !e.st.winded) { e.st.winded = { t: 1.8 }; if (time - (e.windedT || -9) > 1.2) { e.windedT = time; text(e, 'WINDED', '#9aa3ad'); } }
    if (ab.cd) e.cds[id] = ab.cd;
    e.aim = I.aim;
    const act = e.act = { ab, id, aim: I.aim, total: ab.wind, pt: null, sx: e.x, sy: e.y, step: 0 };
    if (ab.basic) {
      e.mash = Math.min(6, (e.mash || 0) + 1);
      if (ab.type === 'melee') { act.step = (e.cStep != null && time - (e.cEnd || -9) < 0.42) ? (e.cStep + 1) % 3 : 0; if (act.step === 2) { act.fin = 1; act.total = ab.wind * 1.75; } }
    } else e.mash = 0;
    if (ab.heavy && ab.type === 'melee') act.step = 2;
    if ((ab.type === 'proj' || ab.type === 'line') && Math.hypot(e.foe.x - e.x, e.foe.y - e.y) < (e.isPlayer ? 82 : 104)) { act.dis = 1; act.total *= 1.45; if (time - (e.disT || -9) > 1.6) { e.disT = time; text(e, 'DISADVANTAGE', '#c0a0ff'); } }
    if (ab.type === 'aoe' && ab.at === 'point') {
      let dx = I.pt.x - e.x, dy = I.pt.y - e.y; const d = Math.hypot(dx, dy) || 1;
      if (d > ab.castRange) { dx *= ab.castRange / d; dy *= ab.castRange / d; }
      act.pt = { x: e.x + dx, y: e.y + dy }; clampArena(act.pt);
    }
    // a foe's big blow reads before it lands: a beat longer in the wind-up, and a glint off the weapon as it is drawn back
    if (!e.isPlayer && (ab.heavy || act.fin) && ab.type === 'melee') { act.total += 0.1; act.big = 1; glint(e); }
    e.state = 'wind'; e.t = act.total;
    if (!ab.basic) {
      if (e.isPlayer) { if (lastAb !== id) addHype(6); lastAb = id; e.recent = (e.recent || []).filter(q => time - q[1] < 8 && q[0] !== id); e.recent.push([id, time]); if (e.recent.length >= 4 && time - (e.showT || -99) > 8) { e.showT = time; e.recent = []; addHype(14); text(e, 'SHOWMAN', '#ffe9a0', true); G.sfx('cheer'); } }
      if (e.d.wild && Math.random() < 0.25) wildSurge(e);
    }
    if (e.buffs.stealth && ab.type !== 'buff' && ab.type !== 'dash') delete e.buffs.stealth;
    G.sfx(ab.type === 'melee' && !ab.spell ? (ab.heavy ? 'heavyswing' : (ab.arc || 0) < 60 ? 'lightswing' : 'swing') : ab.type === 'dash' ? 'dash' : 'cast');
    if (ab.heavy) { fx.push({ k: 'ring', x: e.x, y: e.y, r: 70, col: e.isPlayer ? '#ffe9a0' : '#ff5030', t: 0, life: 0.3 }); if (!e.isPlayer && !F.ex) { text(e, '!', '#ff5030', true); flashLight(e.x, e.y, '#ff5030', 30); } }       // a heavy blow is coming: read it
    if (!ab.basic && !ab.heavy && ab.name) { gfx.floatText(e.x / S, 2.9, e.y / S, ab.name, ab.color || '#fff'); if (ab.ult) { fx.push({ k: 'ring', x: e.x, y: e.y, r: 150, col: ab.color, t: 0, life: 0.5 }); hitstop = Math.max(hitstop, 0.1); flashLight(e.x, e.y, ab.color, 60); camVh += 1.5; } }
    return true;
  }
  function wildSurge(e) {
    const r = Math.floor(Math.random() * 4);
    if (r === 0) { heal(e, e.maxHp * 0.1); text(e, 'WILD SURGE: MEND', '#ff6ad5', true); }
    if (r === 1) { setBuff(e, 'haste', 3, 0.5); text(e, 'WILD SURGE: HASTE', '#ff6ad5', true); }
    if (r === 2) { e.res = Math.min(100, e.res + 35); text(e, 'WILD SURGE: MANA', '#ff6ad5', true); }
    if (r === 3) { zones.push({ x: e.foe.x, y: e.foe.y, r: 62, delay: 0.5, t: 0, owner: e, ab: { type: 'aoe', dmg: [2, 6], color: '#ff6ad5', knock: 120 } }); text(e, 'WILD SURGE: BLAST', '#ff6ad5', true); }
    spark(e.x, e.y, 40, '#ff6ad5', 18, 200);
    if (e.isPlayer) addHype(8);
  }
  function doDash(e, ab, first) {
    const foe = e.foe, ox = e.x, oy = e.y;
    let tx, ty;
    const d = Math.hypot(foe.x - e.x, foe.y - e.y) || 1, sees = !foe.buffs.stealth;
    if (ab.behind && sees && d < ab.dist * 1.35) { const ux = (foe.x - e.x) / d, uy = (foe.y - e.y) / d; tx = foe.x + ux * 48; ty = foe.y + uy * 48; }
    else { const a = e.act ? e.act.aim : e.aim; tx = e.x + Math.cos(a) * ab.dist; ty = e.y + Math.sin(a) * ab.dist; }
    const dst = { x: tx, y: ty }; clampArena(dst);
    if (ab.pathDmg && segDist(foe.x, foe.y, ox, oy, dst.x, dst.y) < 40) hit(e, foe, ab, { from: Math.atan2(dst.y - oy, dst.x - ox) });
    fx.push({ k: 'trail', x1: ox, y1: oy, x2: dst.x, y2: dst.y, col: ab.color, t: 0, life: 0.3 });
    for (let gi = 0; gi < 4; gi++) fx.push({ k: 'ghost', x: G.lerp(ox, dst.x, gi / 4), y: G.lerp(oy, dst.y, gi / 4), col: ab.color, t: -gi * 0.03, life: 0.34 });
    spark(ox, oy, 30, ab.color, 10, 120); spark(dst.x, dst.y, 30, ab.color, 10, 120);
    e.x = dst.x; e.y = dst.y; e.iframe = Math.max(e.iframe, 0.28); e.dodgeCredit = 0;
    e.aim = Math.atan2(foe.y - e.y, foe.x - e.x);
    if (!first) G.sfx('dash');
  }
  function fire(e) {
    const act = e.act, ab = act.ab, foe = e.foe, a = act.aim;
    if (F.onFire && phase === 'fight') { try { F.onFire(e, ab, a); } catch (er) { } }
    if (G.edge && (ab.spell || ab.type === 'proj' || ab.type === 'aoe' || ab.type === 'line')) G.edge.gain(e, 'cast');
    if (ab.eggFx && G.eggFx) { try { G.eggFx(ab.eggFx, e, foe, a, ab); } catch (err) { } }
    if (ab.type === 'melee') {
      const fin = act.fin, rng = ab.range * (fin ? 1.2 : 1), d = Math.hypot(foe.x - e.x, foe.y - e.y), ta = Math.atan2(foe.y - e.y, foe.x - e.x), arc = ab.arc * Math.PI / 180 * (fin ? 1.5 : 1);
      if (ab.cone) {
        fx.push({ k: 'cone', x: e.x, y: e.y, a, r: ab.range, arc, col: ab.cone, t: 0, life: 0.38 }); G.sfx(ab.fire ? 'fire' : 'dodge');
        for (let i = 0; i < 26; i++) { const aa = a + rand(-arc / 2, arc / 2), v = rand(0.4, 1) * ab.range / S / 0.35; gfx.emit(e.x / S, 1, e.y / S, Math.cos(aa) * v, rand(-0.5, 1.5), Math.sin(aa) * v, rand(0.25, 0.45), ab.cone, 1); }
        flashLight(e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, ab.cone, 35);
      } else { const mvn = ab.mv, st = act.step || 0, colS = fin ? '#ffe9a0' : ab.color, lifeS = fin ? 0.3 : 0.22, over = mvn === 'smite' || mvn === 'chop' || (!mvn && (ab.pz || 1) >= 1.4) || st === 2;
        const cut = o => { fx.push(Object.assign({ k: 'slash', x: e.x, y: e.y, a, r: rng, arc, col: colS, t: 0, life: lifeS }, o)); fx.push(Object.assign({ k: 'slash', x: e.x, y: e.y, a, r: rng * 1.01, arc, col: '#ffffff', t: 0, thin: 0.07, op: 0.9 }, o, { life: (o.life || lifeS) * 0.7 })); };
        if (mvn === 'drive' || mvn === 'riposte' || mvn === 'backstab' || (!mvn && ab.arc < 60)) { fx.push({ k: 'lance', x: e.x, y: e.y, a, r: rng * 1.25, col: colS, w: 0.22, t: 0, life: 0.26, h: mvn === 'backstab' ? 0.9 : 1.2 }); fx.push({ k: 'lance', x: e.x, y: e.y, a, r: rng * 1.1, col: '#ffffff', w: 0.09, t: 0, life: 0.2, h: mvn === 'backstab' ? 0.9 : 1.2 }); }
        else if (mvn === 'spin') { cut({ a0: -2.6, a1: 3.4, h: 1.05, life: 0.3 }); }
        else if (mvn === 'bash') { fx.push({ k: 'ring', x: e.x + Math.cos(a) * rng * 0.7, y: e.y + Math.sin(a) * rng * 0.7, r: 70, col: colS, t: 0, life: 0.22 }); fx.push({ k: 'lance', x: e.x, y: e.y, a, r: rng * 0.9, col: '#ffffff', w: 0.3, t: 0, life: 0.14, h: 1.1 }); }
        else if (mvn === 'lowcut') cut({ h: 0.45, tilt: 0.12 });
        else if (mvn === 'rise') cut({ tilt: -Math.PI / 2, a0: -0.7, a1: 1.7, dir: 1, h: 0.9 });
        else if (over) cut({ tilt: -Math.PI / 2, a0: -0.55, a1: 1.95, dir: -1, h: 0.75 });
        else cut(st === 1 ? { tilt: -0.42, dir: -1 } : { tilt: 0.42, dir: 1 });
        for (let si = 0; si < (fin ? 9 : 4); si++) { const sa = a + rand(-arc / 2, arc / 2); gfx.emit(e.x / S + Math.cos(sa) * rng / S, 1.0, e.y / S + Math.sin(sa) * rng / S, Math.cos(sa) * 3, rand(0, 2), Math.sin(sa) * 3, 0.22, fin ? '#ffe9a0' : '#ffffff', 4); }
        if (fin) fx.push({ k: 'dust', x: e.x + Math.cos(a) * rng * 0.7, y: e.y + Math.sin(a) * rng * 0.7, r: 60, t: 0, life: 0.45 }); }
      let landed = false;
      if (d < rng + ER && (angDiff(ta, a) < arc / 2 || d < ER * 1.6)) landed = hit(e, foe, ab, fin ? { power: 1.7, knock: 240 } : null);
      if (!landed && !ab.cone && !e.clashed) act.missed = 1; e.clashed = 0;
      if (fin) { shake = Math.max(shake, 5); if (landed && e.isPlayer) { text(foe, 'COMBO', '#ffe9a0', true); addHype(8); } }
    } else if (ab.type === 'proj') {
      let n = ab.count || 1, pab = ab; const third = ab.basic && !ab.count && (e.castN = (e.castN || 0) + 1) % 3 === 0;       // every third bolt of a caster's basic is the calling's own: a fan, a pair, a heavier one
      if (third) { const c3 = e.cls; if (c3 === 'sorcerer') { n = 3; pab = Object.assign({}, ab, { spread: 0.32 }); text(e, 'TRIPLE', ab.color || '#ff8a2a', false); } else if (c3 === 'warlock') { pab = Object.assign({}, ab, { pr: (ab.pr || 9) * 1.6, dmg: [ab.dmg[0] + 1, ab.dmg[1]], knock: (ab.knock || 0) + 160 }); text(e, 'HEAVY BLAST', ab.color || '#b070ff', false); } else if (c3 === 'cleric' || c3 === 'druid') { n = 2; pab = Object.assign({}, ab, { spread: 0.22 }); } fx.push({ k: 'ring', x: e.x, y: e.y, r: 40, col: ab.color || '#fff', t: 0, life: 0.25 }); }
      for (let i = 0; i < n; i++) {
        const aa = a + (n > 1 ? (i / (n - 1) - 0.5) * (pab.spread || 0.3) : 0);
        projs.push({ x: e.x + Math.cos(aa) * 20, y: e.y + Math.sin(aa) * 20, vx: Math.cos(aa) * pab.speed, vy: Math.sin(aa) * pab.speed, a: aa, r: pab.pr, owner: e, ab: pab, t: 0, dis: act.dis });
      }
      if (!ab.basic) G.sfx(ab.fire ? 'fire' : ab.slow ? 'ice' : ab.radiant ? 'holy' : 'swing');
    } else if (ab.type === 'line') {
      const x2 = e.x + Math.cos(a) * ab.range, y2 = e.y + Math.sin(a) * ab.range;
      fx.push({ k: 'bolt', x1: e.x, y1: e.y, x2, y2, col: ab.color, t: 0, life: 0.3 });
      for (let bi = 1; bi <= 4; bi++) { const u = bi / 5, bx = G.lerp(e.x, x2, u), by = G.lerp(e.y, y2, u); if (inArena(bx, by, -10)) mark(bx + rand(-12, 12), by + rand(-12, 12), rand(0.5, 0.9), 'scorch'); const ba = a + rand(-1.2, 1.2); fx.push({ k: 'bolt', x1: bx, y1: by, x2: bx + Math.cos(ba) * 60, y2: by + Math.sin(ba) * 60, col: ab.color, t: -0.03 * bi, life: 0.2 }); }
      G.sfx('zap'); shake = Math.max(shake, 6); flashLight(e.x + Math.cos(a) * 120, e.y + Math.sin(a) * 120, ab.color, 60);
      if (segDist(foe.x, foe.y, e.x, e.y, x2, y2) < ab.width + ER) hit(e, foe, ab, { from: a, power: act.dis ? 0.75 : 1 });
    } else if (ab.type === 'aoe') {
      let x = e.x, y = e.y;
      if (ab.at === 'point' && !ab.leap) { x = act.pt.x; y = act.pt.y; }
      if (ab.at === 'target') { const s = foe.buffs.stealth ? e.lastSeen : foe; x = s.x; y = s.y; }
      if (ab.id === 'fireball') fx.push({ k: 'lob', x1: e.x, y1: e.y, x2: x, y2: y, col: ab.color, t: 0, life: ab.delay });
      zones.push({ x, y, r: ab.radius, delay: ab.delay || 0, t: 0, owner: e, ab });
    } else if (ab.type === 'dash') {
      doDash(e, ab, true);
      if (ab.repeat) e.chain = { ab, n: ab.repeat - 1, t: 0.17 };
    }
    if (ab.type === 'buff' || ab.buff) {
      if (ab.buff) Object.keys(ab.buff).forEach(k => {
        const b = ab.buff[k];
        if (k === 'shield') { e.shield = b[1] + (ab.shieldLvl || 0) * e.level; e.buffs.shield = { t: b[0] }; }
        else setBuff(e, k, b[0], b[1]);
      });
      if (ab.form && G.forms) G.forms.start(e, ab.form, ab);
      if (ab.heal) heal(e, G.roll(ab.heal) + G.mod(e.stats[ab.healStat]) + (ab.healLvl || 0) * e.level);
      else if (ab.type === 'buff') { G.sfx(ab.radiant ? 'holy' : 'buff'); spark(e.x, e.y, 30, ab.color, 16, 150); }
      if (ab.refresh) { e.cds = {}; e.cds[act.id] = ab.cd; }
      if (ab.restore) e.res = 100;
      if (ab.smoke) fx.push({ k: 'smoke', x: e.x, y: e.y, t: 0, life: 1.4 });
      if (ab.ult || ab.type === 'buff') { fx.push({ k: 'ring', x: e.x, y: e.y, r: 90, col: ab.color, t: 0, life: 0.45 }); flashLight(e.x, e.y, ab.color, 25); }
    }
  }
  function usePotion(e) {
    if (e.potions <= 0 || e.hp >= e.maxHp || e.state === 'ko' || e.st.stun) { if (e.isPlayer) G.sfx('deny'); return; }
    e.potions--; heal(e, e.maxHp * 0.3 * (e.d.potionMul || 1) / e.d.healMul);
  }

  // ------------------------------------------------------------------ entity update
  function updateEntity(e, dt) {
    e.iframe = Math.max(0, e.iframe - dt); e.flash = Math.max(0, e.flash - Math.max(dt, dtFx * 0.6)); e.dodgeT = Math.max(0, e.dodgeT - dt);
    e.parryCd = Math.max(0, (e.parryCd || 0) - dt);
    e.mash = Math.max(0, (e.mash || 0) - dt * 0.9); if (e.guard > 0) e.guard -= dt; e.hurt = Math.max(0, (e.hurt || 0) - dt); if (e.down > 0) e.down -= dt;
    if (e.crawl && e.state !== 'ko' && e.moving && Math.random() < dt * 5) gfx.splat(e.x / S + rand(-0.2, 0.2), e.y / S + rand(-0.2, 0.2), rand(0.25, 0.5));
    if (e.lost && e.state !== 'ko' && gore() && !dryKill()) { if (Math.random() < dt * 6) gfx.emit(e.x / S + rand(-0.2, 0.2), rand(0.6, 1.3), e.y / S + rand(-0.2, 0.2), rand(-0.6, 0.6), rand(-0.5, 1), rand(-0.6, 0.6), 0.5, 0xb01010, 9); if (Math.random() < dt * 2.2) gfx.splat(e.x / S + rand(-0.3, 0.3), e.y / S + rand(-0.3, 0.3), rand(0.2, 0.5)); }
    for (const k in e.cds) if (e.cds[k] > 0) e.cds[k] -= dt * (1 + e.d.cdr);
    if (e.state === 'ko') { e.koT += dt; return; }
    e.res = Math.min(100, e.res + e.d.regen * dt * (e.buffs.frenzy ? 1.6 : 1) * (e.guard > 0 || e.charging > 0 ? 0.25 : e.st.winded ? 0.6 : 1));
    if ((e.poiseT = (e.poiseT || 0) - dt) <= 0 && e.poise < e.maxPoise) e.poise = Math.min(e.maxPoise, e.poise + 24 * dt);
    for (const k in e.st) {
      const s = e.st[k]; s.t -= dt;
      if (s.dice) { s.tick -= dt; if (s.tick <= 0) { s.tick += 0.5; const v = Math.max(1, Math.round(G.roll(s.dice) * (s.by ? s.by.d.dmgMul : 1))); e.hp -= v; if (s.by) s.by.dmgDealt += v; text(e, '' + v, k === 'poison' ? '#9be35a' : '#ff9a3c'); if (e.hp <= 0) { ko(e); return; } } }
      if (s.t <= 0) delete e.st[k];
    }
    for (const k in e.buffs) { e.buffs[k].t -= dt; if (e.buffs[k].t <= 0) { delete e.buffs[k]; if (k === 'shield') e.shield = 0; if (k === 'frenzy') hype = Math.min(hype, 62); if (k === 'form' && G.forms) G.forms.end(e); } }
    if (e.buffs.aura) {
      e.auraT -= dt;
      if (e.auraT <= 0) {
        e.auraT = 0.5; const au = A.spirit_guardians.aura;
        if (Math.hypot(e.foe.x - e.x, e.foe.y - e.y) < au.radius + ER) hit(e, e.foe, { type: 'aura', dmg: au.dmg, stat: au.stat, radiant: 1, color: '#c8f0ff', slow: [au.slow, 0.7] });
      }
    }
    if (e.lost && e.hp > 0 && gore() && !F.ex && Math.random() < dt * 7) { const ks = Object.keys(e.lost), kq = ks[Math.floor(Math.random() * ks.length)], hh = /leg|shin/.test(kq) ? 0.55 : /head/.test(kq) ? 1.6 : 1.25; gfx.emit(e.x / S + rand(-0.2, 0.2), hh, e.y / S + rand(-0.2, 0.2), rand(-0.8, 0.8), rand(0.5, 2), rand(-0.8, 0.8), rand(0.4, 0.7), '#8a0c0c', 1); if (Math.random() < 0.12) gfx.splat(e.x / S + rand(-0.3, 0.3), e.y / S + rand(-0.3, 0.3), rand(0.2, 0.4)); }
    if (e.kx || e.ky) { e.x += e.kx * dt; e.y += e.ky * dt; const f = Math.pow(0.002, dt); e.kx *= f; e.ky *= f; if (Math.abs(e.kx) + Math.abs(e.ky) < 8) e.kx = e.ky = 0;
      { const sp = Math.hypot(e.kx, e.ky); e.skidT = (e.skidT || 0) - dt; if (sp > 90 && !e.z && e.skidT <= 0 && e.state !== 'ko') { e.skidT = 0.07; const ka = Math.atan2(e.ky, e.kx); for (let si = 0; si < 3; si++) gfx.emit(e.x / S - Math.cos(ka) * 0.2 + rand(-0.15, 0.15), 0.08, e.y / S - Math.sin(ka) * 0.2 + rand(-0.15, 0.15), -Math.cos(ka) * rand(0.3, 1.2), rand(0.4, 1.1), -Math.sin(ka) * rand(0.3, 1.2), rand(0.25, 0.45), '#c9a878', 1); } }       // heels dragging through the sand
      const bx = e.x, by = e.y; clampArena(e);
      if (Math.hypot(e.x - bx, e.y - by) > 0.5 && Math.hypot(e.kx, e.ky) > 110 && phase === 'fight') {       // slammed into the pit wall
        const spiked = !F.ex && SPIKES.some(q => Math.hypot(e.x - q[0], e.y - q[1]) < 48);       // the spike walls: far worse than stone
        const wd = Math.round((5 + (e.kBy ? e.kBy.level * 2 : 4)) * (spiked ? 1.8 : 1)); e.hp -= wd; e.kx = e.ky = 0; e.st.stun = { t: spiked ? 0.95 : 0.4 }; interrupt(e); e.flash = 0.12; e.hurt = 0.3;
        if (spiked) { blood(e.x, e.y, 46, Math.atan2(-e.y, -e.x)); if (gore()) for (let si = 0; si < 3; si++) gfx.splat(e.x / S + rand(-0.7, 0.7), e.y / S + rand(-0.7, 0.7), rand(0.5, 1)); hitstop = Math.max(hitstop, 0.14); G.sfx('impale'); G.sfx('gasp'); if (e.kBy && e.kBy.isPlayer) addHype(12); }
        text(e, (spiked ? 'IMPALED ' : 'WALL ') + wd, spiked ? '#ff3020' : '#ffb070', true); spark(e.x, e.y, 30, '#c8b8a0', 14, 220); shake = Math.max(shake, 9); G.sfx('wall'); if (e.kBy && e.kBy.isPlayer) addHype(10);
        if (e.hp <= 0) { ko(e); return; }
      }
    }
    if (e.chain) { e.chain.t -= dt; if (e.chain.t <= 0) { doDash(e, e.chain.ab); if (!e.chain || --e.chain.n <= 0) e.chain = null; else e.chain.t = 0.17; } }

    const I = e.intent, spd = 1 + (e.buffs.haste ? e.buffs.haste.amt : 0);
    let mv = 0;
    e.moving = false;
    if (e.st.stun) { e.vx = e.vy = 0; if (e.state !== 'idle') interrupt(e); e.state = 'idle';       // stunned: nothing happens, but a potion pressed now is drunk the moment you can move, and you are told why it waited
      const pot = I.queue.indexOf('potion') >= 0; I.queue.length = 0; if (pot) { e.potWait = 1; if (e.isPlayer && !(e.potToldT > time - 1.2)) { e.potToldT = time; text(e, 'STUNNED · POTION NEXT', '#ffb070'); } }
      clampArena(e); return; }
    if (e.potWait) { e.potWait = 0; I.queue.unshift('potion'); }
    if (I.queue.length) { e.buf = { id: I.queue.shift(), t: 0.3 }; I.queue.length = 0; }
    if (e.buf) { e.buf.t -= dt; if (e.buf.t <= 0) e.buf = null; }

    if (e.state === 'parry') { e.t -= dt; e.parryT -= dt; if (e.t <= 0) e.state = 'idle'; }
    else if (e.state === 'dodge') {
      e.t -= dt; e.x += Math.cos(e.da) * (e.dSpd || 560) * dt; e.y += Math.sin(e.da) * (e.dSpd || 560) * dt;
      if (Math.random() < 0.5) gfx.emit(e.x / S, 0.1, e.y / S, 0, 0.5, 0, 0.3, 0x4a4038, 0);
      if (e.t <= 0) { e.state = 'idle'; e.vx = Math.cos(e.da) * 110; e.vy = Math.sin(e.da) * 110; G.sfx('step'); fx.push({ k: 'dust', x: e.x, y: e.y, r: 46, t: 0, life: 0.35 }); }       // land, and carry some of it
    } else if (e.state === 'wind') {
      const ab = e.act.ab; e.t -= dt * spd;
      const pr = 1 - Math.max(0, e.t) / (ab.wind || 0.01);
      if (ab.lunge) {
        const d = Math.hypot(e.foe.x - e.x, e.foe.y - e.y);
        if (d > ER * 3.4) { const v = ab.lunge / ab.wind * spd * Math.min(1, (d - ER * 3.4) / 24); e.x += Math.cos(e.act.aim) * v * dt; e.y += Math.sin(e.act.aim) * v * dt; }       // the lunge eases off a body's width short of them: the blade reaches, the chests do not meet
      } else if (ab.leap) {
        e.x = G.lerp(e.act.sx, e.act.pt.x, pr); e.y = G.lerp(e.act.sy, e.act.pt.y, pr); e.z = Math.sin(pr * Math.PI) * 70; e.iframe = Math.max(e.iframe, 0.05);
      } else mv = e.C.ranged ? 0.45 : 0.25;
      if (e.t <= 0) { e.z = 0; const a0 = e.act; fire(e); if (e.state === 'wind') { e.state = 'recover'; e.t = ab.rec * (a0.fin ? 1.5 : 1) * (a0.missed ? 1.8 : 1); } }
    } else if (e.state === 'recover') {
      e.t -= dt * spd; mv = 0.5;
      if (e.t <= 0) { if (e.act && e.act.ab.basic) { e.cStep = e.act.missed ? null : e.act.step; e.cEnd = time; } if (e.act && e.act.taunt && e.isPlayer && !e.act.spoiled) { addHype(e.act.pay || 8); text(e, 'THEY LOVE IT', '#ffe9a0'); } e.state = 'idle'; e.act = null; }
    }
    // a light blow can be abandoned for a dodge in the first half of its wind-up: a feint, paid for in stamina
    if (e.state === 'idle' || (e.state === 'recover' && e.buf && (e.buf.id === 'dodge' || e.buf.id === 'parry')) || (e.state === 'wind' && e.isPlayer && e.buf && e.buf.id === 'dodge' && e.act && e.act.ab.basic && e.t > (e.act.total || e.act.ab.wind) * 0.5)) {
      if (e.state === 'idle') mv = 1;
      const b = e.buf;
      if (b && b.id === 'parry') {
        if ((e.parryCd || 0) <= 0 && e.res >= 8) { e.res -= 8; e.parryT = parryWindow(e); e.parryCd = 0.85; e.state = 'parry'; e.t = e.parryT + 0.34; e.act = null; e.buf = null; mv = 0; G.sfx('swing'); }
        else e.buf = null;
      } else if (b && b.id === 'dodge') {
        if (e.dodgeT <= 0 && e.res < 12 && e.isPlayer && time - (e.windedT || -9) > 1.2) { e.windedT = time; text(e, 'WINDED', '#9aa3ad'); G.sfx('deny'); e.buf = null; }
        else if (e.dodgeT <= 0 && e.res >= 12) {
          const a = (I.mx || I.my) ? Math.atan2(I.my, I.mx) : I.aim + Math.PI;
          e.res -= 12; e.dodgeStart = time; e.perfect = 0;
          e.dSpd = 430 * (!e.C.ranged && Math.cos(a - Math.atan2(e.foe.y - e.y, e.foe.x - e.x)) > 0.5 ? 1.25 : 1);       // a sidestep, not a tumble       // melee close the gap faster
          e.state = 'dodge'; e.t = 0.22; e.da = a; e.iframe = 0.17; e.dodgeT = e.d.dodgeCd; e.dodgeCredit = 0; e.act = null; e.buf = null; G.sfx('dodge'); mv = 0;
        }
      } else if (e.state === 'idle') {
        if (b && b.id === 'potion') { usePotion(e); e.buf = null; }
        else if (b && tryAbility(e, b.id)) e.buf = null;
        else if (I.attack) tryAbility(e, e.basic);
      }
    }
    let tvx = 0, tvy = 0;
    if (mv > 0 && (I.mx || I.my) && Math.abs(e.kx) + Math.abs(e.ky) < 60) {       // no walking while being thrown
      const l = Math.hypot(I.mx, I.my) || 1, m = Math.min(1, l);
      let v = e.d.speed * mv * m * (e.st.slow ? 1 - e.st.slow.amt : 1) * (1 - (e.wade || 0)) * (1 + (e.buffs.speed ? e.buffs.speed.amt : 0));
      { const fd = Math.hypot(e.foe.x - e.x, e.foe.y - e.y) || 1; if (fd < 430 && (I.mx * (e.foe.x - e.x) + I.my * (e.foe.y - e.y)) / (l * fd) < -0.5) v *= 0.8; }       // backpedalling is slow
      if (e.crawl) v *= 0.3; else if (e.lost && e.lost.legL) v *= 0.72;
      if (e.hurt > 0) v *= 0.55; if (e.st.winded) v *= 0.7; if (e.charging > 0) v *= 0.5; else if (e.guard > 0) v *= e.cls === 'fighter' ? 0.88 : 0.55;       // a fighter can walk a caster down behind the shield                                           // a hit takes the legs out of you for a moment
      tvx = I.mx / l * v; tvy = I.my / l * v;
    }
    { const kk = Math.min(1, dt * (tvx || tvy ? (e.isPlayer ? 12 : 9) : 13)); e.vx = (e.vx || 0) + (tvx - (e.vx || 0)) * kk; e.vy = (e.vy || 0) + (tvy - (e.vy || 0)) * kk;
      const spd = Math.hypot(e.vx, e.vy);
      if (spd > 6) { e.x += e.vx * dt; e.y += e.vy * dt; } else e.vx = e.vy = 0;
      if (spd > 45) { const w0 = e.walk; { const v = spd / S, r = Math.min(14, Math.max(5, v * Math.PI / 0.9)); e.walk += dt * r; e.stride = Math.max(0.7, Math.min(1.35, v * Math.PI / (r * 0.9))); } e.moving = true; if (Math.floor(e.walk / Math.PI) !== Math.floor(w0 / Math.PI)) { G.sfx('step'); gfx.emit(e.x / S, 0.08, e.y / S, -e.vx / S * 0.15, 0.5, -e.vy / S * 0.15, 0.35, 0x5a5048, 0); } } }
    if (e.state === 'idle' || e.state === 'recover') e.aim = I.aim;
    const f = e.foe;
    if (f.state !== 'ko' && e.state !== 'dodge' && e.z < 10) {
      const dx = e.x - f.x, dy = e.y - f.y, d = Math.hypot(dx, dy);
      const MIN = phase === 'fight' ? ER * 3.1 : ER * 2.8;       // a little more room while they trade; finishers keep their own distances       // room for two shields and two sword arms (this push was commented out by mistake on 19 Nov, so bodies walked through each other)
      if (d < MIN) { let ux = dx / d, uy = dy / d; if (!(d > 0.01)) { ux = -Math.cos(e.aim); uy = -Math.sin(e.aim); }       // two bodies on the very same spot still part: back along the way this one faces
        const want = (MIN - d) / 2, push = d < ER * 1.2 ? want : Math.min(want, 300 * dt); e.x += ux * push; e.y += uy * push; }
    }
    clampArena(e);
    // pinned against the wall, this one cannot give way: the other one does, so two people never end up standing in one place at the edge
    if (phase === 'fight' && f.state !== 'ko' && e.state !== 'dodge' && f.state !== 'dodge' && e.z < 10 && (f.z || 0) < 10) { const dx = f.x - e.x, dy = f.y - e.y, d = Math.hypot(dx, dy), MIN2 = ER * 2.2;
      if (d < MIN2) { const ux = d > 0.01 ? dx / d : Math.cos(e.aim), uy = d > 0.01 ? dy / d : Math.sin(e.aim); f.x = e.x + ux * MIN2; f.y = e.y + uy * MIN2; clampArena(f); } }
  }

  // ------------------------------------------------------------------ AI
  function inRange(e, ab, d) {
    if (ab.type === 'melee') return d < ab.range + (ab.lunge || 0) * 0.8 + 8;
    if (ab.type === 'proj') return d < 470 && (d > 70 || !e.C.ranged);
    if (ab.type === 'line') return d < ab.range * 0.85;
    if (ab.type === 'aoe') return ab.at === 'self' ? d < ab.radius * 0.8 : ab.at === 'point' ? d < ab.castRange + ab.radius * 0.4 && (d > 110 || !ab.leap) : d < 600;
    if (ab.type === 'dash') return e.C.ranged ? d < 120 : (d > 150 || ab.pathDmg);
    if (ab.heal) return e.hp < e.maxHp * 0.5;
    if (ab.buff) return ab.buff.shield ? e.hp < e.maxHp * 0.8 && !e.shield : ab.buff.counter ? d < 95 && e.foe.state === 'wind' : d < 260;
    return false;
  }
  function think(e, dt) {
    const foe = e.foe, ai = e.ai, I = e.intent;
    if (e.guard > 0) { I.mx = I.my = 0; I.attack = false; I.aim = Math.atan2(foe.y - e.y, foe.x - e.x); return; }
    const seen = !foe.buffs.stealth || !!foe.buffs.aura;
    if (seen) { e.lastSeen.x = foe.x; e.lastSeen.y = foe.y; }
    const tg = e.lastSeen, dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy) || 1;
    I.aim = Math.atan2(dy, dx) + (seen ? 0 : Math.sin(time * 3) * 0.8);
    I.pt.x = tg.x; I.pt.y = tg.y; I.attack = false;
    const pref = e.C.pref;
    let mx = 0, my = 0;
    e.strafeT -= dt; if (e.strafeT <= 0) { e.strafeT = rand(0.8, 2.4); e.strafe = Math.random() < 0.5 ? -1 : 1; }
    const ux = dx / d, uy = dy / d;
    if (d > pref + 16) { mx += ux; my += uy; }
    else if (!e.C.ranged && d < ER * 3.5 && e.state === 'idle' && !e.combo) { mx -= ux * 0.55; my -= uy * 0.55; }       // chest to chest with nothing to throw: give back a half step and keep the room a weapon needs
    else if (e.C.ranged && d < pref - 110 && e.res > 30) { mx -= ux * 0.7; my -= uy * 0.7; }       // casters give ground, but not forever and not when they are spent
    const sf = e.C.ranged ? 0.8 : (d < pref + 40 ? 0.35 : 0.15);
    mx += -uy * e.strafe * sf; my += ux * e.strafe * sf;
    if (e.C.ranged && (Math.abs(e.x) + Math.abs(e.y)) / RAD > 1.25) { mx -= e.x / RAD; my -= e.y / RAD; }
    for (const z of zones) if (z.owner !== e && z.delay - z.t > 0.1) {
      const zd = Math.hypot(e.x - z.x, e.y - z.y);
      if (zd < z.r + 30) {
        if (!z.seen) { z.seen = 1; z.flee = Math.random() < ai.dodge + 0.35; if (z.flee && zd < z.r && Math.random() < ai.dodge * 2) I.queue.push('dodge'); }
        if (z.flee) { mx = (e.x - z.x) / (zd || 1); my = (e.y - z.y) / (zd || 1); if (zd < 4) mx = 1; }
      }
    }
    I.mx = mx; I.my = my;
    // a fighter does not stand and be shot at: close the distance in a rush
    if (!e.C.ranged && foe.C && foe.C.ranged && !e.crawl && seen && d > 240 && e.state === 'idle' && !e.rest && e.res > 30 && time - (e.rushT || -9) > 4.5 && ai.aggro > 0.6 && Math.random() < dt * (0.3 + ai.aggro * 0.6)) { e.rushT = time; I.mx = ux; I.my = uy; I.queue.push('dodge'); }
    if (seen && foe.state === 'wind' && foe.act && !foe.act.seen) {
      foe.act.seen = 1; const ab = foe.act.ab;
      const threat = ab.type === 'melee' ? d < ab.range + (ab.lunge || 0) + 30 : ab.type === 'line';
      if (threat && e.res >= 8 && Math.random() < ai.parry) e.react = { t: Math.max(0, foe.t - parryWindow(e) * 0.55), parry: 1 };
      else if (threat && Math.random() < ai.dodge * (foe.act.fin ? 2 : 1)) e.react = { t: Math.min(ab.wind * 0.6, ai.react * 0.4) };
    }
    for (const p of projs) if (p.owner !== e && !p.seen && Math.hypot(p.x - e.x, p.y - e.y) < 170) { p.seen = 1; if (e.res >= 8 && Math.random() < ai.parry) e.react = { t: 0.1, parry: 1 }; else if (Math.random() < ai.dodge) e.react = { t: 0.03, side: 1 }; }
    if (e.react) { e.react.t -= dt; if (e.react.t <= 0) { if (e.react.side) { I.mx = -uy * e.strafe; I.my = ux * e.strafe; } if (!e.crawl) I.queue.push(e.react.parry ? 'parry' : 'dodge'); e.react = null; } }
    // rules the AI plays by: rest when winded, never swing into a raised parry, punish whatever leaves the foe open
    if (e.res < 22) e.rest = 1; else if (e.res > 55) e.rest = 0;
    if (foe.guard > 0 && d < 140) e.combo = 0;                                            // do not chip at a raised guard: go through it
    if (!e.C.ranged && e.poise < e.maxPoise * 0.3 && d < 150 && foe.state !== 'recover' && !foe.st.stun) { I.mx = -ux; I.my = -uy; }
    const open = seen && (foe.state === 'recover' || (foe.state === 'parry' && foe.parryT <= 0) || !!foe.st.stun || !!foe.st.winded), turtled = foe.state === 'parry' && foe.parryT > 0;
    if (e.rest && !e.C.ranged && d < 150) { I.mx = -ux; I.my = -uy; e.combo = 0; }
    if (turtled) e.combo = 0;
    if (open && !e.rest && e.state === 'idle' && d < A[e.basic].range + 30 && e.punT !== foe.act) { e.punT = foe.act || time; if (Math.random() < ai.aggro * 0.4 + 0.1) { e.combo = Math.max(e.combo, 2); const big = e.kit.find(id => A[id].type === 'melee' && !A[id].heal && canUse(e, id)); if (big && Math.random() < ai.aggro * 0.7) I.queue.push(big); } }
    if (e.hurt > 0.2 && !e.rest && !turtled && e.state === 'idle' && d < A[e.basic].range + 14 && foe.guard <= 0) e.combo = Math.max(e.combo, 2);      // struck: strike back, do not stand and take it
    e.think -= dt;
    if (e.combo > 0 && !turtled && !e.rest && e.state === 'idle' && d < A[e.basic].range + 14) I.attack = true;
    if (e.think <= 0 && e.state === 'idle') {
      e.think = ai.react * rand(0.6, 1.4) * (d < 130 && !foe.C.ranged ? 0.72 : 1);      // toe to toe with another brawler, they do not wait their turn
      if (!seen || e.rest || turtled) return;
      if (ai.guard && (foe.mash || 0) >= 3 && d < 115 && Math.random() < Math.min(0.92, ai.guard + 0.35)) { e.guard = 1.3; e.guardHits = 0; e.combo = 0; return; }
      const healId = e.kit.find(id => A[id].heal && canUse(e, id) && inRange(e, A[id], d));
      if (healId) { I.queue.push(healId); return; }
      if (e.ult && canUse(e, e.ult) && (e.hp < e.maxHp * 0.75 || foe.hp < foe.maxHp * 0.6) && inRange(e, A[e.ult], d)) { I.queue.push(e.ult); return; }
      const c = e.kit.filter(id => !A[id].heal && canUse(e, id) && inRange(e, A[id], d));
      if (c.length && Math.random() < ai.aggro) { I.queue.push(G.pick(c)); return; }
      { const hv = e.basic + '_h', hb = A[hv]; if (hb && canUse(e, hv) && (hb.type === 'melee' ? d < hb.range + 46 : d < 420) && (foe.guard > 0 || foe.st.stun || foe.st.broken || foe.st.winded || Math.random() < ai.aggro * 0.32)) { I.queue.push(hv); return; } }
      const b = A[e.basic];
      if (b.type === 'melee') { if (d < b.range + 14) e.combo = 1 + Math.floor(Math.random() * 3) + (ai.aggro > 0.6 ? 1 : 0); }
      else if (d < 480 && Math.random() < 0.5 + ai.aggro * 0.5) I.attack = true;
    }
    if (e.state === 'wind' && e.act && e.act.ab.basic && e.combo > 0 && !e.act.counted) { e.act.counted = 1; e.combo--; }
  }

  // auto-aim: on by default for touch and controllers, off for the mouse; Settings can turn it either way. Off on a touch screen, a blow
  // goes the way the stick points, or the way you last faced
  G.autoAimOn = () => { const o = (G.state && G.state.opt) || {}, In = G.input; return o.autoAim != null ? !!o.autoAim : !!(In.touch || In.usingPad); };
  function playerIntent(rdt) {
    const I = P.intent, In = G.input, k = In.keys;
    let ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), iy = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
    if (In.stick.active) { ix = In.stick.x; iy = In.stick.y; }
    const pad = In.usingPad && In.pad;
    if (pad && (pad.lx || pad.ly)) { ix = pad.lx; iy = pad.ly; }
    const w = gfx.screenToWorld(ix, iy); I.mx = w.x; I.my = w.z;
    if (pad && Math.hypot(pad.rx, pad.ry) > 0.35) {
      const a = gfx.screenToWorld(pad.rx, pad.ry); I.aim = Math.atan2(a.z, a.x); I.pt.x = P.x + Math.cos(I.aim) * 220; I.pt.y = P.y + Math.sin(I.aim) * 220;
    } else if (G.autoAimOn()) {
      const t = E.buffs.stealth ? { x: P.x + Math.cos(P.aim) * 100, y: P.y + Math.sin(P.aim) * 100 } : E;
      I.aim = Math.atan2(t.y - P.y, t.x - P.x); I.pt.x = t.x; I.pt.y = t.y;
    } else if (In.touch || pad) {       // auto-aim off on a touch screen or a pad: the way the stick points, or the way you last faced
      if (Math.hypot(I.mx, I.my) > 0.2) I.aim = Math.atan2(I.my, I.mx); else I.aim = P.aim; I.pt.x = P.x + Math.cos(I.aim) * 220; I.pt.y = P.y + Math.sin(I.aim) * 220;
    } else {
      const g = gfx.groundAt(In.mouse.cx, In.mouse.cy), wx = g.x * S, wy = g.z * S;
      I.aim = Math.atan2(wy - P.y, wx - P.x); I.pt.x = wx; I.pt.y = wy;
      if (!P.C.ranged && !E.buffs.stealth) { const fa = Math.atan2(E.y - P.y, E.x - P.x); if (Math.hypot(E.x - P.x, E.y - P.y) < 190 && angDiff(I.aim, fa) < 0.5) I.aim = fa; }       // close in, a near miss with the mouse still faces them
    }
    // tap to strike, hold and release for the heavy blow; holding parry past its window is a block
    const held = In.mouse.down || In.touchAtk || k.KeyJ || !!(pad && pad.atk); I.attack = false;
    if (held && !P.chgUsed) {
      P.chg = (P.chg || 0) + (rdt || 0.016);
      if (P.state === 'idle' && !P.st.stun && !(P.guard > 0)) { const was = P.charging || 0; P.charging = P.chg; if (was < 0.28 && P.chg >= 0.28) { G.sfx('ui'); spark(P.x, P.y, 40, '#ffe9a0', 10, 160); } } else P.charging = 0;
      if (P.chg > 1.3) { I.queue.push(heavyId(P)); P.chgUsed = 1; P.charging = 0; }
    } else if (!held) { if (P.chg > 0 && !P.chgUsed) I.queue.push(P.chg >= 0.28 && P.charging > 0 ? heavyId(P) : P.basic); else if (In.tapAtk && !(P.chg > 0)) I.queue.push(P.basic); P.chg = 0; P.charging = 0; P.chgUsed = 0; }       // a tap shorter than a frame still strikes
    In.tapAtk = false;
    const blk = k.ShiftLeft || k.ShiftRight || k.KeyX || In.mouse.rdown || In.touchBlk || !!(pad && pad.blk);
    if (blk && P.state === 'idle' && !P.st.stun && P.res > 0 && !P.charging) { if (!(P.guard > 0)) P.guardHits = 0; P.guard = 0.12; }
    while (In.pressed.length) {
      const a = In.pressed.shift();
      if (a === 'dodge' || a === 'potion' || a === 'parry') I.queue.push(a);
      else if (a === 'assist') callSecond();
      else if (a === 'taunt') taunt(P);
      else if (a === 'ult') { if (P.ult) I.queue.push(P.ult); }
      else { const id = P.kit[+a[1]]; if (id) I.queue.push(id); }
    }
  }

  // ------------------------------------------------------------------ main update
  // ---- the pit joins in: a bottle from the stands, a vent in the floor. Rare, telegraphed, and never the thing that kills you.
  let hazT = 0, haz = [];
  const rowdy = () => { const t = opp.under != null ? opp.under : Math.max(0, G.OPPONENTS.findIndex(q => q.id === opp.id)); return opp.ascent != null || opp.id === 'mark' || opp.garden || opp.spar || opp.drill ? 0 : t <= 2 ? 1 : t <= 5 ? 0.6 : 0.35; };
  function hazards(dt) {
    if (phase !== 'fight' || F.ex) { haz.forEach(h => { if (h.g) sc.remove(h.g); }); haz.length = 0; return; }
    const rw = rowdy(); if (!rw) return;
    if (hazT <= 0) hazT = rand(13, 19) / rw; hazT -= dt;
    if (hazT <= 0 && time > 6) {
      const tg = Math.random() < 0.5 ? P : E;
      const roll = Math.random();
      if (roll < 0.22) { const x = tg.x + (tg.vx || 0) * 0.5 + rand(-20, 20), y = tg.y + (tg.vy || 0) * 0.5 + rand(-20, 20), a = rand(Math.PI, Math.PI * 1.5); haz.push({ k: 'bottle', x, y, r: 44, t: 0, delay: 1.0 }); fx.push({ k: 'lob', x1: Math.cos(a) * RAD * 1.5, y1: Math.sin(a) * RAD * 1.5, x2: x, y2: y, col: '#9ad0a0', t: 0, life: 1.0 }); }
      else if (roll < 0.45) { const g = GRATES.slice().sort((p, q) => Math.hypot(tg.x - p[0], tg.y - p[1]) - Math.hypot(tg.x - q[0], tg.y - q[1]))[0]; haz.push({ k: 'vent', x: g[0], y: g[1], r: 62, t: 0, delay: 1.4, reps: 3 }); G.sfx('vent'); text(tg, 'THE GRATE IS LIVE', '#ff8a2a'); }       // three bursts on a beat: step off, or put them on it
      else if (roll < 0.68) chainSwing(tg);
      else if (roll < 0.78) gift();
      else if (roll < 0.86) floorGives(tg);
      else if (roll < 0.93) hound(tg);
      else oil(tg);
    }
    for (let i = haz.length - 1; i >= 0; i--) { const h = haz[i], t0 = h.t; h.t += dt; if (moving(h, i, dt)) continue;
      if (Math.floor(t0 / 0.3) !== Math.floor(h.t / 0.3) && h.t < h.delay) fx.push({ k: 'ring', x: h.x, y: h.y, r: h.r, col: h.k === 'vent' ? '#ff8a2a' : '#ffe9a0', t: 0, life: 0.3 });
      if (h.k === 'vent' && h.t < h.delay && Math.random() < 0.7) gfx.emit(h.x / S + rand(-0.4, 0.4), 0.05, h.y / S + rand(-0.4, 0.4), 0, rand(1, 3), 0, 0.4, '#ff8a2a', -1);
      if (h.t < h.delay) continue; if (h.reps > 1) { h.reps--; h.t = 0; h.delay = 1.1; } else haz.splice(i, 1);
      if (h.k === 'vent') { fx.push({ k: 'blast', x: h.x, y: h.y, r: h.r, col: '#ff8a2a', t: 0, life: 0.5 }); for (let fi = 0; fi < 18; fi++) { const fa = rand(0, 6.28), fr = rand(0, h.r / S); gfx.emit(h.x / S + Math.cos(fa) * fr, 0.2, h.y / S + Math.sin(fa) * fr, 0, rand(3, 8), 0, rand(0.5, 1), fi % 2 ? '#ff8a2a' : '#ffd060', -1); } G.sfx('boom'); flashLight(h.x, h.y, '#ff8a2a', 60); mark(h.x, h.y, 1.6, 'scorch'); }
      else { spark(h.x, h.y, 14, '#9ad0a0', 12, 160); G.sfx('bottle'); }
      [P, E].forEach(e => { if (e.state === 'ko' || e.iframe > 0 || e.z > 30 || Math.hypot(e.x - h.x, e.y - h.y) > h.r + ER * 0.5) return; const d = Math.max(1, Math.round(e.maxHp * (h.k === 'vent' ? 0.07 : 0.04))), was = e.hp; e.hp = Math.max(1, e.hp - d); e.flash = 0.1; e.hurt = 0.3; if (h.k === 'vent') { const a = Math.atan2(e.y - h.y, e.x - h.x); e.kx = Math.cos(a) * 150; e.ky = Math.sin(a) * 150; e.kBy = null; } text(e, (h.k === 'vent' ? 'SCORCHED ' : 'BOTTLE ') + (was - e.hp), h.k === 'vent' ? '#ff8a2a' : '#cfe8d0', false); });
    }
  }
  // ---- a weighted chain drops out of the dark and sweeps across the sand: its path is marked first, and whoever is on it goes down
  function chainSwing(tg) {
    const a = rand(0, 6.28), ux = Math.cos(a), uy = Math.sin(a), cx = tg.x, cy = tg.y, L = 6.8, half = 2.6 * S;
    fx.push({ k: 'trail', x1: cx - ux * half, y1: cy - uy * half, x2: cx + ux * half, y2: cy + uy * half, col: '#ff5a3a', t: 0, life: 1.4 });
    const g = new T.Group(), iron = gfx.lambert(0x1c1a1e), link = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, L, 5), iron), ball = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), new T.MeshPhongMaterial({ color: 0x2a2624, shininess: 50, flatShading: true }));
    link.position.y = -L / 2; ball.position.y = -L; g.add(link); g.add(ball); g.position.set(cx / S, L + 0.7 + 6, cy / S); sc.add(g); G.sfx('vent');
    haz.push({ k: 'chain', x: cx, y: cy, ux, uy, L, g, ball, t: 0, delay: 1.4, swing: 1.0, hit: {} });
  }
  // ---- the stands throw a blade onto the sand: walk over it for a few seconds of harder hits
  function gift() {
    let x = 0, y = 0; for (let k = 0; k < 12; k++) { const a = rand(0, 6.28), d = rand(1.5, 4.5) * S; x = Math.cos(a) * d; y = Math.sin(a) * d; if (Math.hypot(x - P.x, y - P.y) > 2 * S && Math.hypot(x - E.x, y - E.y) > 2 * S) break; }
    const a = rand(0, 6.28); fx.push({ k: 'lob', x1: Math.cos(a) * RAD * 1.5, y1: Math.sin(a) * RAD * 1.5, x2: x, y2: y, col: '#ffd36b', t: 0, life: 0.9 });
    const g = new T.Group(), gold = new T.MeshPhongMaterial({ color: 0xd8d0c0, emissive: 0x6a5010, shininess: 80, flatShading: true }); { const bl = new T.Mesh(new T.BoxGeometry(0.1, 0.03, 0.9), gold), hd = new T.Mesh(new T.BoxGeometry(0.34, 0.06, 0.08), gfx.lambert(0x5a3a1a)); bl.position.z = 0.3; g.add(bl); g.add(hd); }
    g.position.set(x / S, 0.06, y / S); g.rotation.y = rand(0, 6.28); g.visible = false; sc.add(g);
    haz.push({ k: 'gift', x, y, g, t: 0, delay: 0.9, life: 9 });
  }
  // ---- the floor gives way: cracks spread under someone, and if they are still there when it drops they go down with it; the hole stays a while
  function floorGives(tg) { const x = tg.x + rand(-12, 12), y = tg.y + rand(-12, 12); clampArena({ x, y }); haz.push({ k: 'floor', x, y, r: 54, t: 0, delay: 1.5, hold: 6, hit: {} }); G.sfx('vent'); text(tg, 'THE FLOOR CREAKS', '#c8b088'); }
  // ---- the dogs are let in: a pit hound runs a marked line across the sand and snaps at whoever is on it
  function hound(tg) { const a = rand(0, 6.28), ux = Math.cos(a), uy = Math.sin(a), L = 7 * S, x0 = tg.x - ux * L, y0 = tg.y - uy * L;
    fx.push({ k: 'trail', x1: x0 + ux * L * 0.4, y1: y0 + uy * L * 0.4, x2: tg.x + ux * L * 0.6, y2: tg.y + uy * L * 0.6, col: '#ff5a3a', t: 0, life: 1.2 });
    const g = new T.Group(), fur = gfx.lambert(0x3a2c22), dark = gfx.lambert(0x1a1410), box = (w, h, d, m, X, Y, Z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(X, Y, Z); g.add(q); return q; };
    box(0.34, 0.32, 0.8, fur, 0, 0.5, 0); box(0.26, 0.26, 0.34, fur, 0, 0.66, 0.5); box(0.14, 0.12, 0.2, dark, 0, 0.6, 0.72); const legs = [[-0.12, 0.3], [0.12, 0.3], [-0.12, -0.28], [0.12, -0.28]].map(q => box(0.09, 0.36, 0.09, dark, q[0], 0.18, q[1]));
    g.visible = false; g.rotation.y = Math.atan2(ux, uy); sc.add(g); G.sfx('clang');
    haz.push({ k: 'hound', x: x0, y: y0, ux, uy, L: L * 2, g, legs, t: 0, delay: 1.1, sp: 9 * S, hit: {} }); text(tg, 'THE DOGS ARE OUT', '#ff8a6a'); }
  // ---- a jug of lamp oil from the stands: the sand goes slick, and if a grate fires near it, it burns
  function oil(tg) { const x = tg.x + rand(-30, 30), y = tg.y + rand(-30, 30), a = rand(Math.PI, Math.PI * 1.5); fx.push({ k: 'lob', x1: Math.cos(a) * RAD * 1.5, y1: Math.sin(a) * RAD * 1.5, x2: x, y2: y, col: '#3a3020', t: 0, life: 0.9 });
    const m = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshPhongMaterial({ color: 0x14100a, shininess: 120, specular: 0x8a7a50, transparent: true, opacity: 0.85, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x / S, 0.03, y / S); m.scale.setScalar(0.01); sc.add(m);
    haz.push({ k: 'oil', x, y, r: 52, g: m, t: 0, delay: 0.9, life: 9, lit: 0 }); }
  function moving(h, i, dt) {       // the chain and the gift play out over time instead of going off once
    if (h.k === 'chain') {
      const T0 = h.delay, sw = h.swing, u = h.t < T0 ? -1 : Math.min(1, (h.t - T0) / sw), th = u <= -1 ? -1.25 : -1.25 + u * 2.5, drop = h.t < T0 ? Math.max(0, 1 - h.t / 0.6) * 6 : h.t > T0 + sw ? (h.t - T0 - sw) * 9 : 0;
      h.g.position.set(h.x / S, h.L + 0.7 + drop, h.y / S); h.g.rotation.set(0, 0, 0); h.g.rotation.order = 'YXZ'; h.g.rotation.y = Math.atan2(h.ux, h.uy); h.g.rotation.x = -th;       // swinging along the marked line
      if (h.t >= T0 && h.t <= T0 + sw) { const bx = h.x + h.ux * Math.sin(th) * h.L * S, by = h.y + h.uy * Math.sin(th) * h.L * S, bh = h.L + 0.7 - Math.cos(th) * h.L;
        if (!h.whoosh && Math.abs(th) < 0.5) { h.whoosh = 1; G.sfx('heavyswing'); }
        if (bh < 1.6) [P, E].forEach(e => { if (h.hit[e.isPlayer ? 'p' : 'e'] || e.state === 'ko' || e.iframe > 0 || e.z > 30 || Math.hypot(e.x - bx, e.y - by) > ER + 0.55 * S) return; h.hit[e.isPlayer ? 'p' : 'e'] = 1;
          const d = Math.max(1, Math.round(e.maxHp * 0.06)), was = e.hp; e.hp = Math.max(1, e.hp - d); e.flash = 0.14; e.kx = h.ux * 260 * Math.sign(Math.cos(th) || 1); e.ky = h.uy * 260; e.kBy = null; knockdown(e, 0.7); shake = Math.max(shake, 12); hitstop = Math.max(hitstop, 0.1);
          G.sfx('wall'); spark(e.x, e.y, 30, '#cfd8e0', 14, 220); text(e, 'THE CHAIN ' + (was - e.hp), '#cfd8e0', true); if (!e.isPlayer) addHype(10); }); }
      if (h.t > T0 + sw + 0.8) { sc.remove(h.g); haz.splice(i, 1); } return true; }
    if (h.k === 'gift') {
      if (h.t >= h.delay && !h.g.visible) { h.g.visible = true; G.sfx('clang'); spark(h.x, h.y, 10, '#ffd36b', 8, 120); text(P, 'A BLADE FROM THE STANDS', '#ffd36b'); }
      if (h.g.visible) { h.g.position.y = 0.06 + Math.abs(Math.sin(h.t * 4)) * 0.05; if (Math.random() < dt * 6) gfx.emit(h.x / S, 0.2, h.y / S, 0, rand(0.5, 1.2), 0, 0.5, '#ffd36b', 0);
        if (P.state !== 'ko' && Math.hypot(P.x - h.x, P.y - h.y) < ER + 18) { if (P.broken) rearm(P, false); setBuff(P, 'dmg', 7, 0.4); text(P, 'ARMED BY THE CROWD', '#ffd36b', true); G.sfx('buff'); addHype(8); sc.remove(h.g); haz.splice(i, 1); return true; } }
      if (h.t > h.life) { sc.remove(h.g); haz.splice(i, 1); } return true; }
    if (h.k === 'floor') {
      if (h.t < h.delay) { if (Math.floor((h.t - dt) / 0.35) !== Math.floor(h.t / 0.35)) { fx.push({ k: 'ring', x: h.x, y: h.y, r: h.r, col: '#c8b088', t: 0, life: 0.35 }); mark(h.x + rand(-20, 20), h.y + rand(-20, 20), 0.6 + h.t * 0.5, 'crack'); shake = Math.max(shake, 2); } return true; }
      if (!h.g) { const m = new T.Mesh(new T.CircleGeometry(h.r / S, 16), new T.MeshBasicMaterial({ color: 0x050304 })); m.rotation.x = -Math.PI / 2; m.position.set(h.x / S, 0.035, h.y / S); sc.add(m); h.g = m; G.sfx('boom'); shake = Math.max(shake, 14); fx.push({ k: 'dust', x: h.x, y: h.y, r: h.r * 1.6, t: 0, life: 0.7 });
        [P, E].forEach(e => { if (e.state === 'ko' || e.z > 30 || Math.hypot(e.x - h.x, e.y - h.y) > h.r) return; const d = Math.max(1, Math.round(e.maxHp * 0.07)), was = e.hp; e.hp = Math.max(1, e.hp - d); knockdown(e, 0.9); text(e, 'THE FLOOR GAVE WAY ' + (was - e.hp), '#c8b088', true); if (!e.isPlayer) addHype(10); }); }
      [P, E].forEach(e => { const dx = e.x - h.x, dy = e.y - h.y, d = Math.hypot(dx, dy); if (e.state !== 'ko' && d < h.r + ER * 0.6) { const k = (h.r + ER * 0.6) / (d || 1); e.x = h.x + (d ? dx : 1) * k; e.y = h.y + (d ? dy : 0) * k; clampArena(e); } });       // nobody stands in the hole
      if (h.t > h.delay + h.hold) { sc.remove(h.g); haz.splice(i, 1); } return true; }
    if (h.k === 'hound') {
      if (h.t < h.delay) return true; const u = (h.t - h.delay) * h.sp, x = h.x + h.ux * u, y = h.y + h.uy * u; h.g.visible = true; h.g.position.set(x / S, Math.abs(Math.sin(h.t * 18)) * 0.08, y / S); h.legs.forEach((l, j) => { l.rotation.x = Math.sin(h.t * 18 + (j % 2) * Math.PI) * 0.7; });
      if (Math.random() < 0.3) gfx.emit(x / S, 0.08, y / S, 0, 0.6, 0, 0.4, 0x5a5048, 0);
      [P, E].forEach(e => { const id = e.isPlayer ? 'p' : 'e'; if (h.hit[id] || e.state === 'ko' || e.iframe > 0 || e.z > 30 || Math.hypot(e.x - x, e.y - y) > ER + 20) return; h.hit[id] = 1; const d = Math.max(1, Math.round(e.maxHp * 0.05)), was = e.hp; e.hp = Math.max(1, e.hp - d); e.flash = 0.12; e.hurt = 0.3; e.kx = -h.uy * 160; e.ky = h.ux * 160; e.kBy = null; G.sfx('slice'); blood(e.x, e.y, 10, Math.atan2(h.uy, h.ux)); text(e, 'BITTEN ' + (was - e.hp), '#ff8a6a', true); if (!e.isPlayer) addHype(6); });
      if (u > h.L) { sc.remove(h.g); haz.splice(i, 1); } return true; }
    if (h.k === 'oil') {
      const grow = Math.min(1, Math.max(0, (h.t - h.delay) / 0.3)); h.g.scale.setScalar(Math.max(0.01, grow * h.r / S)); if (h.t < h.delay) return true;
      if (!h.splat) { h.splat = 1; G.sfx('bottle'); }
      if (!h.lit) haz.forEach(v => { if (v.k === 'vent' && v.t >= v.delay - dt && Math.hypot(v.x - h.x, v.y - h.y) < v.r + h.r) { h.lit = 1; h.life = Math.min(h.life, h.t + 3); G.sfx('fire'); h.g.material.color.set(0x6a2a08); h.g.material.emissive = new T.Color(0xff5a10); } });
      if (h.lit && Math.random() < 0.8) { const a = rand(0, 6.28), r = rand(0, h.r / S); gfx.emit(h.x / S + Math.cos(a) * r, 0.1, h.y / S + Math.sin(a) * r, 0, rand(1.5, 3.5), 0, 0.5, Math.random() < 0.5 ? '#ff8a2a' : '#ffd060', 0); }
      [P, E].forEach(e => { if (e.state === 'ko' || e.z > 20 || Math.hypot(e.x - h.x, e.y - h.y) > h.r) return; e.st.slow = { t: 0.25, amt: 0.35 }; if (!h.told) { h.told = 1; text(e, 'SLICK', '#b8a070'); }
        if (h.lit) { e.oilT = (e.oilT || 0) - dt; if (e.oilT <= 0) { e.oilT = 0.5; const was = e.hp; e.hp = Math.max(1, e.hp - Math.max(1, Math.round(e.maxHp * 0.02))); e.flash = 0.08; text(e, 'BURNING ' + (was - e.hp), '#ff8a2a'); } } });       // the pit's fire singes, but it is never what finishes you
      if (h.t > h.life) { sc.remove(h.g); haz.splice(i, 1); } return true; }
    return false;
  }
  let dtFx = 0;
  F.update = function (rdt) {
    { const over = !!(F.active && (phase === 'mortal' || phase === 'ko')); if (over !== !!F._over) { F._over = over; document.body.classList.toggle('fight-over', over); } }       // the buttons step aside for the finish and the victory
    if (!F.active) return;
    if (arena && arena.seeThrough && P && E) arena.seeThrough([[P.x / S, 1.1, P.y / S], [E.x / S, 1.1, E.y / S]], rdt);
    if (F.paused) { dtFx = 0; sync(0); if (G.input) { G.input.pressed.length = 0; G.input.tapAtk = false; } return; }
    let dt = rdt * F.speed;
    dtFx = dt;       // blade wakes fade in real time, even while a hit holds the frame
    if (hitstop > 0) { hitstop -= dt; dt *= 0.05; }
    else if (slowT > 0) { slowT -= rdt; dt *= 0.3; }                       // the half-second after something terrible
    if (phase === 'ko') dt *= 0.45;
    if (skipEnd(rdt)) return;
    if (phase === 'mortal') dt *= 0.8;
    F.simDt = dt;
    time += dt; shake = Math.max(0, shake - dt * 40);
    if (phase === 'intro') { phaseT -= dt; G.input.pressed.length = 0; G.input.tapAtk = false; if (phaseT <= 0.6 && !F.said) { F.said = 1; G.ui.banner('FIGHT!', '', 'win'); } if (phaseT <= 0) { phase = 'fight'; G.ui.banner(null); const sb = G.state && G.state.boutOpen; if (sb && !sb.live) { sb.live = 1; G.save(); } } }       /* the bout counts from the bell, not from the walk-out talk */
    if (phase === 'fight' && F.ex) { exThink(P); exThink(E); }
    else if (phase === 'fight') {
      if (G.debugAuto) { if (!P.ai) P.ai = { react: 0.3, aggro: 0.7, dodge: 0.3, parry: 0.15 }; think(P, dt); } else playerIntent(rdt);
      if (F.p2) F.p2(E, dt); else think(E, dt);       // a second player on the couch drives the other fighter
      hype = Math.max(0, hype - dt * (P.buffs.frenzy ? 0 : 1.2));
      // a roaring crowd throws coin, and the stands show it
      if (hype >= 80 && Math.random() < dt * (P.buffs.frenzy ? 2.4 : 0.9)) { const a = rand(0, 6.28), R0 = 9.5, x = Math.cos(a) * R0, z = Math.sin(a) * R0; for (let i = 0; i < 3; i++) gfx.emit(x, 2.6 + rand(0, 0.6), z, -Math.cos(a) * rand(4, 6), rand(2, 4), -Math.sin(a) * rand(4, 6), 1.1, i ? '#ffd36b' : '#fff0c0', 1); tossed += P.buffs.frenzy ? 2 : 1; if (Math.random() < 0.35) G.sfx('coin'); }
      if (P.buffs.frenzy && Math.random() < 0.6) gfx.emit(P.x / S + rand(-0.5, 0.5), rand(0.2, 2), P.y / S + rand(-0.5, 0.5), 0, rand(1.5, 3), 0, 0.5, '#ffd36b', 0);
      if (!G.debugAuto && !F.p2 && E.state === 'idle' && !E.st.stun && E.hp > E.maxHp * 0.5 && (P.st.broken || (Math.hypot(P.x - E.x, P.y - E.y) > 300 && Math.random() < dt * 0.04))) taunt(E);
    } else { P.intent.mx = P.intent.my = E.intent.mx = E.intent.my = 0; P.intent.attack = E.intent.attack = false; P.intent.queue.length = E.intent.queue.length = 0; }
    updateEntity(P, dt); updateEntity(E, dt);
    if (phase === 'mortal') { mortalStep(dt); if (M) spaceBodies(M); }
    // the stands answer a kill: coin, petals and the odd scrap rain onto the sand from all sides, thicker the louder they were
    if (((phase === 'mortal' && M && M.t > (M.def.imp || 1.2) + 0.15) || (phase === 'ko' && result && result.win && !opp.spar)) && !F.ex && !(G.garden && G.garden.run) && Math.random() < dt * (2.5 + hype / 25)) {
      const a = rand(0, 6.28), R0 = 9.5, x = Math.cos(a) * R0, z = Math.sin(a) * R0, cols = ['#ffd36b', '#fff0c0', '#d8243a', '#f4a0b8', '#c8b088'];
      for (let i = 0; i < 4; i++) gfx.emit(x + rand(-0.5, 0.5), 2.6 + rand(0, 0.8), z + rand(-0.5, 0.5), -Math.cos(a) * rand(3.5, 6.5), rand(2, 4.5), -Math.sin(a) * rand(3.5, 6.5), 1.4, cols[Math.floor(rand(0, cols.length))], 1);
      if (Math.random() < 0.3) G.sfx('coin'); }

    for (let i = projs.length - 1; i >= 0; i--) {
      const p = projs[i]; if (!p) break; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const f = p.owner.foe; let dead = false;
      if (Math.random() < 0.7) gfx.emit(p.x / S, 1.05, p.y / S, rand(-0.6, 0.6), rand(-0.3, 0.6), rand(-0.6, 0.6), 0.25, p.ab.color, 0);
      if (!p.passed && f.state !== 'ko' && f.z < 30 && Math.hypot(p.x - f.x, p.y - f.y) < p.r + ER) {
        const dodged = f.iframe > 0;
        hit(p.owner, f, p.ab, { from: p.a, proj: p });
        if (p.reflect) { p.reflect = 0; p.owner = f; p.vx *= -1.2; p.vy *= -1.2; p.a += Math.PI; p.t = 0; p.dis = 0; if (p.m) p.m.rotation.y = -p.a; }
        else if (dodged) p.passed = 1; else dead = true;
      }
      if (!dead && (!inArena(p.x, p.y, 30) || p.t > 2)) { spark(p.x, p.y, 30, p.ab.color, 6, 80); dead = true; }
      if (projs[i] !== p) break;                 // the list was cleared mid-loop (a killing blow)
      if (dead) { if (p.m) sc.remove(p.m); projs.splice(i, 1); }
    }
    hazards(dt); if (phase === 'fight') scavenge();
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i]; if (!z) break;
      if (z.ab.trap && !z.sprung) {                          // a trap waits for a foot
        z.life = (z.life || 0) + dt; const tf = z.owner.foe, inside = z.life > 0.7 && tf.state !== 'ko' && !(tf.iframe > 0) && Math.hypot(tf.x - z.x, tf.y - z.y) < z.r * 0.85;
        if (!inside) { if (z.life > 18) { if (z.m) sc.remove(z.m); zones.splice(i, 1); } continue; }
        z.sprung = 1; z.t = z.delay; G.sfx('bottle'); text(tf, 'TRAPPED', '#ffb070', true); if (z.owner.isPlayer) addHype(8);
      }
      z.t += dt;
      if (z.t >= z.delay) {
        const f = z.owner.foe, ab = z.ab;
        fx.push({ k: 'blast', x: z.x, y: z.y, r: z.r, col: ab.color, t: 0, life: 0.5, pillar: ab.radiant });
        fx.push({ k: 'dust', x: z.x, y: z.y, r: z.r * 1.5, t: 0, life: 0.7 }); fx.push({ k: 'ring', x: z.x, y: z.y, r: z.r * 1.9, col: ab.color, t: -0.08, life: 0.55 });
        mark(z.x, z.y, z.r / S * (ab.leap ? 2.0 : 1.7), ab.leap ? 'crack' : ab.radiant ? 'glowmark' : 'scorch'); camVh += z.r > 80 ? 1.6 : 0.7;
        if (ab.fire) for (let fi = 0; fi < 14; fi++) { const fa = rand(0, 6.28), fr = rand(0, z.r / S); gfx.emit(z.x / S + Math.cos(fa) * fr, 0.2, z.y / S + Math.sin(fa) * fr, 0, rand(2, 6), 0, rand(0.5, 1.1), fi % 2 ? '#ff8a2a' : '#ffd060', -1); }
        spark(z.x, z.y, 20, ab.color, 26, z.r * 2.6); flashLight(z.x, z.y, ab.color, z.r > 80 ? 120 : 50);
        shake = Math.max(shake, z.r > 80 ? 12 : 5); G.sfx(ab.radiant ? 'holy' : 'boom');
        if (f.z < 30 && Math.hypot(f.x - z.x, f.y - z.y) < z.r + ER * 0.6) hit(z.owner, f, ab, { from: Math.atan2(f.y - z.y, f.x - z.x) });
        if (zones[i] !== z) break;
        if (z.m) sc.remove(z.m); zones.splice(i, 1);
      }
    }
    if (phase === 'ko') { phaseT -= dt / 0.45; if (phaseT <= 0) { F.active = false; G.ui.banner(null); finish(); return; } }
    sync(dt); if (phase === 'mortal' && M) bodyGap(M); else if (phase === 'fight') fightGap(dt);
    if (!F.ex) G.ui.updateHud(P, E, hype);
  };

  let syncDt = 1 / 60;
  function sync(dt) { syncDt = dt > 0 ? Math.min(0.1, dtFx || dt) : 0;
    syncEntity(P); syncEntity(E);
    projs.forEach(syncProj); zones.forEach(syncZone);
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += (f.k === 'slash' || f.k === 'lance' || f.k === 'blast' || f.k === 'trail') ? dtFx : dt; if (f.t < 0) continue; if (!f.obj) buildFx(f); if (f.t >= f.life) { killFx(f); fx.splice(i, 1); } else f.upd(f.t / f.life); }
    arena.flash.intensity *= Math.pow(0.00004, Math.max(dt, dtFx || 0)); if (arena.flash.intensity < 0.3) arena.flash.intensity = 0;
    if (F.ex) { gfx.cam.shake = shake / 45; return; }
    F.hypeNow = hype / 100; arena.setHype(hype / 100);
    for (const g of gibs) { if (g.rest) continue; if (dryKill()) g.ash = 1; g.vy -= 20 * dt; g.m.position.x += g.vx * dt; g.m.position.y += g.vy * dt; g.m.position.z += g.vz * dt; g.m.rotation.x += g.rx * dt; g.m.rotation.z += g.rz * dt;
      if (g.m.position.y < 0.08) { g.m.position.y = 0.08; if (Math.abs(g.vy) < 2) { g.rest = 1; if (!g.ash && gore()) gfx.splat(g.m.position.x, g.m.position.z, rand(0.5, 1.1)); } else { g.vy *= -0.35; g.vx *= 0.6; g.vz *= 0.6; if (!g.ash && gore() && Math.random() < 0.5) gfx.splat(g.m.position.x, g.m.position.z, rand(0.3, 0.7)); } } }
    if (arena.cineWall) arena.cineWall(phase === 'mortal' && !!M);       // the kill is filmed from inside the pit, so the open side gets its wall for as long as it lasts
    if (phase === 'mortal' && M) {                         // close orbiting camera for the kill
      // the kill is filmed from the side, so killer and victim are both in profile and neither hides the other; of the two sides, the one nearer the middle of the pit
      const e = M.e, k = Math.min(1, M.t / 1.2), ex = e.x / S, ez = e.y / S, px = P.x / S, pz = P.y / S; M.cw = (M.cw || 0.4) + ((M.f && M.f.celeb !== undefined ? 0.88 : 0.4) - (M.cw || 0.4)) * Math.min(1, (syncDt || 0) * 3); const mx = ex * (1 - M.cw) + px * M.cw, mz = ez * (1 - M.cw) + pz * M.cw;
      const la = Math.hypot(px - ex, pz - ez) > 0.4 ? Math.atan2(pz - ez, px - ex) : M.a + Math.PI;
      if (M.cs == null) { const c1 = Math.hypot(mx + Math.cos(la + 1.3) * 5, mz + Math.sin(la + 1.3) * 5), c2 = Math.hypot(mx + Math.cos(la - 1.3) * 5, mz + Math.sin(la - 1.3) * 5); M.cs = c1 <= c2 ? 1 : -1; }
      const want = la + M.cs * (1.45 - Math.min(0.15, M.t * 0.05)); if (M.cth == null) M.cth = want; else { const dd = Math.atan2(Math.sin(want - M.cth), Math.cos(want - M.cth)); M.cth += dd * Math.min(1, (syncDt || 0) * 2.6); }
      const r = Math.min(M.cw > 0.6 ? 5.0 : 99, G.lerp(6.2, 4.7, k) + Math.max(0, M.t - 1.7) * 1.0), pos = [mx + Math.cos(M.cth) * r, G.lerp(1.5, 2.3, k) + Math.max(0, M.t - 1.2) * 0.7, mz + Math.sin(M.cth) * r];
      const pl = Math.hypot(pos[0], pos[2]); if (pl > 6.8) { pos[0] *= 6.8 / pl; pos[2] *= 6.8 / pl; }
      [P, e].forEach(q => { const dx = pos[0] - q.x / S, dz = pos[2] - q.y / S, d = Math.hypot(dx, dz) || 0.01; if (d < 3.2) { pos[0] = q.x / S + dx / d * 3.2; pos[2] = q.y / S + dz / d * 3.2; } });
      { const vax = px - pos[0], vaz = pz - pos[2], vbx = ex - pos[0], vbz = ez - pos[2], dP = Math.hypot(vax, vaz) || 0.01, dE = Math.hypot(vbx, vbz) || 0.01, cs2 = (vax * vbx + vaz * vbz) / (dP * dE); if (dP < dE && cs2 > 0.9) pos[1] += Math.min(1.4, (cs2 - 0.9) * 22); }       // if the killer still stands in the way after the walls have had their say, look over them from higher up
      if (M.cp) { const f2 = Math.min(1, (syncDt || 0) * 7); pos[0] = M.cp[0] + (pos[0] - M.cp[0]) * f2; pos[1] = M.cp[1] + (pos[1] - M.cp[1]) * f2; pos[2] = M.cp[2] + (pos[2] - M.cp[2]) * f2; } M.cp = pos.slice();
      const lk = [mx, 1.0 + Math.min(1.2, e.z / S * 0.5), mz]; if (M.cl) { const f3 = Math.min(1, (syncDt || 0) * 8); lk[0] = M.cl[0] + (lk[0] - M.cl[0]) * f3; lk[1] = M.cl[1] + (lk[1] - M.cl[1]) * f3; lk[2] = M.cl[2] + (lk[2] - M.cl[2]) * f3; } M.cl = lk.slice();
      gfx.cine = { pos, look: lk, fov: gfx.portrait ? 82 : 52, roll: 0.03 };
      gfx.cam.shake = shake / 45; document.getElementById('foeArrow').className = 'hidden'; return;
    }
    if (gfx.cine && !F.ex) gfx.cine = null;
    // camera frames both fighters
    const c = gfx.cam, dx = (P.x - E.x) / S, dz = (P.y - E.y) / S, port = gfx.portrait;
    const sw = Math.abs(dx - dz) * 0.7071, sh = Math.abs(dx + dz) * 0.7071 * 0.5;
    const asp = gfx.W / gfx.H;
    let want = Math.max((sh + 6.5) / (port ? 0.5 : 0.78), (sw + (port ? 3.2 : 7)) / asp, port ? 13 : 10.5);
    if (port) want = Math.min(want, 21);
    if (F.wideCam) want = Math.max(want, port ? 24 : 21.5);       // the garden: pulled back far enough to keep its owner in the picture
    const k = Math.min(1, dt * 3.5);
    camVh += (want - camVh) * k; c.vh = camVh; c.fx = G.input.touch && !port ? 0.45 : 0.5; c.fy = F.wideCam ? (port ? 0.6 : 0.6) : port ? 0.44 : 0.47;
    // aim at the midpoint, but never let the player leave the frame
    let tx = (P.x + E.x) / 2 / S, tz = (P.y + E.y) / 2 / S;
    const halfW = camVh * asp / 2 - 1.4, px = P.x / S, pz = P.y / S, off = ((px - tx) - (pz - tz)) * 0.7071;
    if (Math.abs(off) > halfW) { const d = (Math.abs(off) - halfW) * Math.sign(off) * 0.7071; tx += d; tz -= d; }
    if (F.wideCam) { tx = tx * 0.28 - 1.5; tz = tz * 0.28 - 1.5; }
    { const kf = Math.pow(0.002, dt); camKx *= kf; camKz *= kf; tx += camKx; tz += camKz; }
    c.x += (tx - c.x) * k; c.z += (tz - c.z) * k; c.shake = shake / 45 * (G.shakeMul == null ? 1 : G.shakeMul);
    // edge arrow when the opponent is off screen
    const ar = document.getElementById('foeArrow'), ep = gfx.project(E.x / S, 1, E.y / S), m = 26;
    if (E.state !== 'ko' && (ep.x < 0 || ep.x > gfx.W || ep.y < 0 || ep.y > gfx.H)) {
      const ax = clamp(ep.x, m, gfx.W - m), ay = clamp(ep.y, m + 70, gfx.H - m - 120);
      ar.className = ''; ar.style.transform = 'translate(' + ax + 'px,' + ay + 'px) translate(-50%,-50%) rotate(' + Math.atan2(ep.y - ay, ep.x - ax) + 'rad)';
    } else ar.className = 'hidden';
  }


  // ------------------------------------------------------------------ exhibition bouts (scripted, for the cinematic)
  function exThink(e) {
    const I = e.intent, f = e.foe, tg = e.faceAt || f;
    I.aim = Math.atan2(tg.y - e.y, tg.x - e.x); I.pt.x = e.orderPt ? e.orderPt.x : f.x; I.pt.y = e.orderPt ? e.orderPt.y : f.y; I.attack = !!e.exAttack;
    if (!(e.buf && e.buf.id === 'dodge')) I.mx = I.my = 0;
    if (e.goto) { const dx = e.goto.x - e.x, dy = e.goto.y - e.y, d = Math.hypot(dx, dy); if (d > 14) { I.mx = dx / d; I.my = dy / d; } else e.goto = null; }
    delete e.st.stun;
  }
  F.exStop = function () {
    if (F.P) [F.P, F.E].forEach(e => { if (e.vis) { sc.remove(e.vis.g); if (e.vis.tele) sc.remove(e.vis.tele); e.vis = null; } });
    (fx || []).forEach(killFx); (projs || []).forEach(p => p.m && sc.remove(p.m)); (zones || []).forEach(z => z.m && sc.remove(z.m));
    fx = []; projs = []; zones = []; clearGibs(); if (sc) gfx.clearBlood(sc); gfx.clearFloats(); F.ex = null; F.active = false; F.speed = 1; hitstop = 0; shake = 0; gfx.cam.shake = 0;
    if (arena) arena.flash.intensity = 0;
  };
  F.exStart = function (a, b, pa, pb) {
    arena = G.world.get('arena'); sc = arena.scene;
    F.exStop();
    const mk = (h, pos, pl) => {
      const hh = { name: h.name || '', cls: h.cls, race: h.race, level: 5, stats: G.baseStats(h.cls, h.race), sub: h.sub || null, feats: [], known: [], slots: [], ult: null };
      const d = G.derive(hh, null); d.maxHp = 1e6;
      const e = makeEntity(hh, d, { cls: h.cls, race: h.race, gear: h.gear || { weapon: 0, armor: 0 }, tint: h.tint, scale: h.scale || 1, rank: 0 }, pl);
      e.x = pos[0] * S; e.y = pos[1] * S; e.hp = e.maxHp = 1e6; return e;
    };
    P = mk(a, pa, true); E = mk(b, pb, false); P.foe = E; E.foe = P;
    P.aim = Math.atan2(E.y - P.y, E.x - P.x); E.aim = P.aim + Math.PI;
    F.ex = true; [P, E].forEach(makeVis); if (!arena.flash.parent) sc.add(arena.flash);
    time = 0; hitstop = 0; shake = 0; hype = 50; lastAb = null; stolen = 0; tossed = 0; phase = 'fight'; result = null;
    F.active = true; F.paused = false; F.P = P; F.E = E; initPoise(); sync(0);
    return { A: P, B: E };
  };
  F.exCast = function (e, id, pt) {
    e.cds = {}; e.res = 100; if (e.state === 'wind' || e.state === 'recover') interrupt(e); if (e.state === 'dodge') e.state = 'idle';
    e.orderPt = pt ? { x: pt[0] * S, y: pt[1] * S } : null; e.buf = null; e.intent.queue.push(id);
  };
  // the intro shows what the pit really does to people
  F.exSever = function (e, part, dir) { sever(e, part, null, dir == null ? Math.atan2(e.y - e.foe.y, e.x - e.foe.x) : dir); };
  F.exGib = function (e, ash) { const a = Math.atan2(e.y - e.foe.y, e.x - e.foe.x); if (!ash) { blood(e.x, e.y, 90); blood(e.x, e.y, 50, a); } fx.push({ k: 'blast', x: e.x, y: e.y, r: 100, col: '#ff3020', t: 0, life: 0.5 }); fx.push({ k: 'ring', x: e.x, y: e.y, r: 220, col: '#ff5030', t: 0, life: 0.6 }); makeGibs(e, ash); e.vis.g.visible = false; e.state = 'ko'; e.koT = 9; e.act = null; e.st = {}; shake = 20; hitstop = 0.18; G.sfx('boom'); G.sfx('crit'); };
  F.addHype = v => addHype(v);
  F.exDown = function (e) { e.state = 'ko'; e.koT = 0; e.act = null; e.st = {}; e.buffs = {}; e.chain = null; };
  F.exDodge = function (e, ang) { e.dodgeT = 0; if (e.state !== 'idle') interrupt(e); e.intent.mx = Math.cos(ang); e.intent.my = Math.sin(ang); e.buf = { id: 'dodge', t: 0.3 }; };

  F.hitTest = (a2, t2, ab2, o2) => hit(a2, t2, ab2, o2 || {});
  F.eggApi = { hit, text, spark, blood, mark, sever, S, fx: o => fx.push(o), shake: v => { shake = Math.max(shake, v); }, stop: v => { hitstop = Math.max(hitstop, v); }, alive: e => e && e.hp > 0 && phase === 'fight' };
  F.edgeApi = { text, heal, setBuff: (e, k, t, a) => setBuff(e, k, t, a), knockdown: (e, t) => knockdown(e, t), spark, S, fx: o => fx.push(o) };
  F.koEntity = e => ko(e); F.heavyOf = e => heavyId(e); F.tauntOf = e => taunt(e); F.hazard = (k, tg) => { tg = tg || P; if (k === 'bottle') { const x = tg.x + (tg.vx || 0) * 0.5 + rand(-16, 16), y = tg.y + (tg.vy || 0) * 0.5 + rand(-16, 16), a = rand(Math.PI, Math.PI * 1.5); haz.push({ k: 'bottle', x, y, r: 44, t: 0, delay: 1.0 }); fx.push({ k: 'lob', x1: Math.cos(a) * RAD * 1.5, y1: Math.sin(a) * RAD * 1.5, x2: x, y2: y, col: '#9ad0a0', t: 0, life: 1.0 }); } else if (k === 'floor') floorGives(tg); else if (k === 'hound') hound(tg); else if (k === 'oil') oil(tg); else if (k === 'chain') chainSwing(tg); else if (k === 'gift') gift(); else if (k === 'vent') { const g = GRATES[0]; haz.push({ k: 'vent', x: g[0], y: g[1], r: 62, t: 0, delay: 1.4, reps: 3 }); } return haz.length; }; F.chainLive = e => e.cStep != null && time - (e.cEnd || -9) < 0.42; F.parryWord = cls => (PARRY[cls] || PARRY.fighter)[1] + '!'; F.inFight = () => phase === 'fight';
  // a save that comes back with a bout still open means the fighter walked out of the pit mid-fight: the same as Forfeit
  function walkedOut(st) { const b = st.boutOpen; delete st.boutOpen; if (!b || !st.hero) return; if (b.won && b.pay && b.id) {       // a bout won before the page closed is paid as it would have been on the results card
      const q = b.pay, rank0 = G.rankOf(st.respect); st.wins = st.wins || {}; st.wins[b.id] = (st.wins[b.id] || 0) + 1; st.coin = (st.coin || 0) + (q.coin || 0); st.respect = (st.respect || 0) + (q.respect || 0); st.hero.xp = (st.hero.xp || 0) + (q.xp || 0);
      if (G.deeds) { G.deeds.bump('win'); G.deeds.bump('mortal'); } G.save();
      G.walkedOutMsg = 'Your win over ' + (b.name || 'your opponent') + ' was counted while you were away: +' + (q.coin || 0) + ' coin, +' + (q.respect || 0) + ' respect' + (G.rankOf(st.respect) > rank0 ? ', and a new rank.' : '.');
      setTimeout(() => { if (G.walkedOutMsg && G.ui && G.ui.toast) { G.ui.toast(G.walkedOutMsg); G.walkedOutMsg = null; } }, 1500); return; }
    if (b.won || b.first || !b.live) { G.save(); return; }       // ...and one closed before the bell (during the walk-out talk) never started       // a bout already won, or the first fight (a lesson), costs nothing
    const lost = Math.round((st.coin || 0) * (G.owned && G.owned(st).strongbox ? 0.15 : 0.5)); st.coin -= lost; st.deaths = (st.deaths || 0) + 1; st.soulDebt = (st.soulDebt || 0) + (st.signed || st.bound ? 1 : 0); st.losses = (st.losses || 0) + 1; if (!(st.signed || st.bound) && st.deaths > 1 && G.garden) st.gateDue = 1;       /* unsigned: the garden is owed, and a reload does not skip it */
    const floor = G.RANKS[G.rankOf(st.respect)].at; st.respect = Math.max(floor, st.respect - Math.max(3, Math.round((st.respect - floor) * 0.12)));
    G.save(); G.walkedOutMsg = 'You left the pit against ' + (b.name || 'your opponent') + ' before it was settled. The Ledger counts it as a death' + (lost ? ', and the Guild took ' + lost + ' coin.' : '.');
    setTimeout(() => { if (G.walkedOutMsg && G.ui && G.ui.toast) { G.ui.toast(G.walkedOutMsg); G.walkedOutMsg = null; } }, 1500); }
  { const ld = G.load; G.load = function () { const ok = ld.apply(this, arguments); if (ok && G.state && G.state.boutOpen && !F.active) walkedOut(G.state); return ok; }; }
  // the finish and the knockout can be cut short with any fresh press: always once the killing blow has landed, and from the start for a finisher already seen
  let skipT = 0, skipHeld = false;
  function skipEnd(rdt) {
    if (phase !== 'mortal' && phase !== 'ko') { skipT = 0; return false; }
    const In = G.input, held = !!(In.mouse.down || In.touchAtk);
    if (skipT === 0) skipHeld = held;
    skipT += rdt; const fresh = In.pressed.length > 0 || (held && !skipHeld); if (!held) skipHeld = false;
    if (skipT < 0.5) { In.pressed.length = 0; return false; }
    if (!fresh) return false; In.pressed.length = 0;
    const st = G.state, seen = st && st.mortalSeen && M && st.mortalSeen[M.name];
    if (phase === 'mortal' && !(M && (seen || M.t > (M.def.imp || 1.2) + 0.25))) return false;
    if (phase === 'mortal' && M) { P.poseOv = null; P.moving = false; if (M.f.pHead && M.f.pHead.parent) M.f.pHead.parent.remove(M.f.pHead); (M.f.dogs || []).forEach(b => sc.remove(b.root)); }
    skipT = 0; F.active = false; G.ui.banner(null); finish(); return true;
  }
  F.forfeit = function () { if (!F.active) return; result = { win: false, forfeit: true }; F.active = false; F.paused = false; G.ui.banner(null); finish(); };

  function practice(st) {
    delete st.boutOpen; st.firstTries = (st.firstTries || 0) + 1; st.potions = Math.max(st.potions || 0, P.startPotions || 0); G.save();
    gfx.cam.shake = 0; gfx.clearFloats(); gfx.cine = null; document.getElementById('foeArrow').className = 'hidden'; G.ui.banner(null);
    const pad = G.input && G.input.usingPad, touch = G.input && G.input.touch, n = st.firstTries, cls = P.cls;
    const K = pad ? { strike: 'X', heavy: 'hold X', dodge: 'A', block: 'hold LT', pot: 'the potion button' } : touch ? { strike: 'the strike button', heavy: 'hold strike', dodge: 'dodge', block: 'hold parry', pot: 'the potion button' } : { strike: 'click', heavy: 'hold the click', dodge: 'Space', block: 'hold Shift or the right mouse button', pot: 'C' };
    const TIPS = [
      'Do not just swing. Three quick hits and they block the rest. Hit, then step back and let them come to you.',
      'When they glow and wind up, that is a big hit coming. ' + K.dodge[0].toUpperCase() + K.dodge.slice(1) + ' sideways, or ' + K.block + ' to block it.',
      'Watch the yellow bar under your health. Swinging and dodging use it. When it is empty you are slow and open: back off and let it fill.',
      'Low on health? Drink a potion with ' + K.pot + '. They are free to carry into your first fights.',
      K.heavy[0].toUpperCase() + K.heavy.slice(1) + ' for a heavy blow. It is slow, but it breaks a block and knocks them back.',
      'Use your techniques. They are the buttons along the bottom, and they hit harder than your plain strike.'];
    const CT = { fighter: 'Shield Bash stuns them for a moment. Use it, then hit them while they reel.', rogue: 'You are quick but thin. Hit and move: two cuts, then step away before they answer.', sorcerer: 'Keep your distance. Every step they take towards you is a bolt you can throw.', warlock: 'Stay back and blast. If they get close, move first and shoot second.', cleric: 'You heal. When you are hurt, step back and use it, then go back in.', druid: 'Your beast shapes hit hard. Use one when they are close.' };
    const pick = [TIPS[(n - 1) % TIPS.length], CT[cls] || TIPS[(n + 2) % TIPS.length]];
    G.ui._show('<div class="card small"><small class="over">Your first fight</small><h2>Back on your feet</h2><p class="quote">“First time on the sand? The Keeper lets a beginner get back up. Once you win your first, the Ledger counts every fall.”</p><p class="dim">Nothing lost: no coin, no death, and your potions are back.</p><h3>Pip’s advice</h3><ul class="perks">' + pick.map(t => '<li>' + t + '</li>').join('') + '</ul>' + (n >= 2 ? '<p class="dim">' + G.esc(opp.name) + ' is tiring. They will be a little easier this time.</p>' : '') + '<div class="row end"><button id="pm">Back to the market</button><button class="big" id="pa">Try again</button></div></div>');
    const o = opp; G.ui._on('#pa', () => { G.ui.close(); G.scene = 'fight'; G.ui.topbar(); G.fight.start(o); }); G.ui._on('#pm', () => { G.ui.hub(); });
  }
  // why you lost, in one line and one piece of advice about that exact thing, instead of a random tip
  function causeOf(p, o) { const bk = p.hurtBook; if (!bk || !bk.total) return null; const top = Object.entries(bk.by).sort((a, b) => b[1].dmg - a[1].dmg)[0], nm = top[0], q = top[1], ab = q.ab || {}, who = o.name.split(' ')[0], share = Math.round(q.dmg / bk.total * 100);
    let tip;
    if (bk.wound >= 3 && bk.wound >= q.n / 2) tip = 'You were hit ' + bk.wound + ' times while winding up a blow. Swing when ' + who + ' is recovering from theirs, not while they are coming at you.';
    else if (/lingering/.test(nm)) tip = 'That kept hurting long after it landed. Drink earlier, or end it before the poison or fire does.';
    else if (ab.heavy) tip = who + '’s heavy blow cannot be knocked out of. When the weapon is drawn back, step away or dodge sideways. Do not trade with it.';
    else if (ab.type === 'proj' || ab.type === 'line') tip = nm + ' comes from range. Dodge sideways as it leaves their hand, and close the gap between throws.';
    else if (ab.type === 'aoe') tip = nm + ' lands where the red mark is. Step out of the mark before it fills.';
    else if (ab.stun) tip = nm + ' stuns you. Hold parry when ' + who + ' steps in; a parried ' + nm.toLowerCase() + ' leaves them wide open.';
    else if (ab.basic) tip = 'Most of it was ' + who + '’s ordinary swings. Parry the third blow of the combo, or punish the pause right after it.';
    else tip = 'Watch for ' + nm + ': the red mark on the floor shows where it will land. Be somewhere else.';
    return { name: nm, share, hits: q.n, tip }; }
  function finish() {
    if (opp.spar || opp.garden) {                // friendly duel, or a bout that is settled somewhere else: nothing at stake here but pride (and whatever was wagered)
      G.save(); gfx.cam.shake = 0; gfx.clearFloats(); gfx.cine = null; document.getElementById('foeArrow').className = 'hidden';
      const cb = opp.onDone; opp.onDone = null; return cb ? cb(result.win && !result.forfeit) : G.ui.hub();
    }
    const st = G.state, win = result.win, first = !st.wins[opp.id];
    if (!win && st.boutOpen && st.boutOpen.first && !result.forfeit) return practice(st);
    delete st.boutOpen;
    const hy = Math.round(hype), base = win ? (first ? 1 : 0.6) : 0.25;
    const r = {
      win, opp, first, hype: hy, forfeit: result.forfeit,
      xp: Math.round(opp.xp * base * P.d.xpMul),
      coin: win ? Math.round(opp.coin * (first ? 1 : 0.6) * P.d.coinMul * (hy >= 80 ? 1.2 : 1)) + stolen : stolen,
      respect: win ? Math.round(opp.respect * (first ? 1 : 0.3) * P.d.respectMul * (1 + hy / 200)) : 0,
      tips: win && hy >= 80, stolen, tossed: win ? tossed : 0, frenzies: F.frenzies || 0, cause: !win && !result.forfeit ? causeOf(P, opp) : null
    };
    if (win) r.coin += tossed;
    if (win && !result.forfeit && F.pitBonus) { try { const pb = F.pitBonus(); r.respect += pb.respect; r.coin += pb.coin; r.pitRespect = pb.respect; r.pitCoin = pb.coin; } catch (er) { } }
    if (result.forfeit) { r.xp = 0; r.coin = 0; }
    if (!win) {                                  // a lost bout is a death: the purse goes, and some of the name with it
      r.lost = Math.round(st.coin * (G.owned(st).strongbox ? 0.15 : 0.5)); st.coin -= r.lost; st.deaths = (st.deaths || 0) + 1; st.soulDebt = (st.soulDebt || 0) + (st.signed || st.bound ? 1 : 0); if (!(st.signed || st.bound) && st.deaths > 1 && G.garden && !opp.garden) st.gateDue = 1;       /* unsigned: the garden is owed, and a reload on this card does not skip it */
      const floor = G.RANKS[G.rankOf(st.respect)].at; st.respect = Math.max(floor, st.respect - Math.max(3, Math.round((st.respect - floor) * 0.12)));
    }
    r.mortal = win ? (M ? M.name : G.MORTAL[P.cls].name) : null;
    if (r.mortal) { st.mortalSeen = st.mortalSeen || {}; st.mortalSeen[r.mortal] = 1; }
    if (win && G.deeds) { G.deeds.bump('win'); G.deeds.bump('mortal'); if (P.hp >= P.maxHp) G.deeds.bump('flawless'); if (hy >= 100) G.deeds.bump('hype100'); } gfx.cine = null; G.afterFight = true;
    if (G.crew) r.crew = G.crew.tick();
    if (G.mark) G.mark.resolve(win);
    if (G.comfort && G.comfort(st) >= 70) st.roomTips = (st.roomTips || 0) + Math.floor(G.comfort(st) / 14);       /* tips come from visitors, and visitors only call on a home of 70 comfort or more */
    st.potions = Math.max(0, Math.min(P.startPotions, P.potions));
    if (win) st.wins[opp.id] = (st.wins[opp.id] || 0) + 1; else st.losses++;
    const rank0 = G.rankOf(st.respect);
    st.coin += r.coin; st.respect += r.respect; st.hero.xp += r.xp;
    r.rankUp = G.rankOf(st.respect) > rank0 ? G.rankOf(st.respect) : null;
    G.save(); gfx.cam.shake = 0; gfx.clearFloats(); document.getElementById('foeArrow').className = 'hidden';
    G.ui.results(r);
  }
})();
