'use strict';
/* SECOND CHANCE - Part Two: The Long Night. Saturday on Canal Street.
   Played in areas, one at a time: a dawn on the Meridian roof, Canal Street, the market under the arches with Bell Lane
   behind it, and the Long Night Chapel with its crypt. Fewer fights than Part One and more of the city: a delivery, a
   door that wants a word, a boy to follow without being seen, people with something to ask, and one fight at the end.
   It runs instead of story.js when the game boots into Part Two (main.js), and offers the same few calls to the rest. */
(function () {
  const G = SC.gfx, W = SC.world, U = SC.ui, P = SC.pose, pl = SC.player, cam = SC.cam, FX = G.fx, PI = Math.PI;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = SC.story2 = { goal: null, enc: null, time: 0, cp: { area: 'canal', at: 'cross' }, caseLabel: 'NOTES', boardName: 'NOTEBOOK', music: null };
  const SAVE = 'second-chance-p2-v1', ONE = 'second-chance-save-v2', timers = [];
  let F = {}, clerk = null, tommy = null;
  const after = (t, fn) => timers.push({ t, fn });
  function run(steps) { let i = 0; const next = () => { if (i >= steps.length) return; const s = steps[i++]; if (typeof s === 'number') after(s, next); else s(next); }; next(); }

  /* ---------- saving ---------- */
  function save() { if (S.noSave || SC.state !== 'play') return; try { localStorage.setItem(SAVE, JSON.stringify({ v: 1, cp: S.cp, flags: F, path: pl.path, rank: pl.rank, echoes: pl.echoes, time: S.time, stats: pl.stats, scrip: pl.scrip, up: SC.up, diff: SC.settings.diff })); } catch (e) { /* no storage */ } }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  S.save = save;
  S.hasSave = () => { const d = read(SAVE); return !!(d && d.v === 1 && d.flags && d.flags.arrived); };
  S.addScrip = function (n) { pl.scrip += n; };
  const TIPS = {
    counter: 'NOW! HIT *ATTACK* WHILE TIME IS SLOW TO *COUNTER*.', drum: 'LAMP OIL. HIT THE DRUM AND GET CLEAR.',
    throw: 'HOLLOW ON THE GROUND. *INTERACT* TO PICK IT UP.', aim: 'TURN TO AIM. *ATTACK* TO THROW: INTO THE OTHERS, A WALL, OR A DRUM.', climb: 'UP THE LADDER. *INTERACT* AT THE TOP TO COME DOWN.'
  };
  S.tip = function (id) { if (F['tip_' + id] || !TIPS[id]) return; F['tip_' + id] = 1; U.toast(TIPS[id], 4); };

  /* ---------- who speaks ---------- */
  Object.assign(U.SPEAK, {
    usher: { name: 'USHER', kind: 'usher', bg: 0x2a2a30, cls: 'dark' }, cole: { name: 'BROTHER COLE', kind: 'cole', bg: 0x2a2a30, cls: 'dark' },
    almoner: { name: 'THE ALMONER', kind: 'almoner', bg: 0x15151f, cls: 'dark' }, tommy: { name: 'TOMMY ROURKE', kind: 'tommy', bg: 0x4a4638, cls: '' },
    rosa: { name: 'ROSA FELD', kind: 'rosa', bg: 0x3a3048, cls: '' }, ida: { name: 'IDA KRUPA', kind: 'ida', bg: 0x4a3a2a, cls: '' },
    joe: { name: 'JOE', kind: 'vendor', bg: 0x3a2a1c, cls: '' }
  });

  /* ---------- the notebook: jobs, and the things Dez knows ---------- */
  const CLUES = [
    { id: 'parcel', title: 'THE PARCEL', text: 'For the Almoner, Long Night Chapel. By hand, after the hymn. Booked by "J."' },
    { id: 'tally', title: 'TALLY WANTS HER BOOK', text: 'Mercy keeps a ledger. Sixty souls against Sunday. Tally wants it by midnight, and won\'t say what happens to them.' },
    { id: 'word', title: 'THE WORD', text: '"One more for the long night." It opens the vestry door.' },
    { id: 'hats', title: 'THEY KEEP YOUR HAT', text: 'A shelf of hats in the vestry, a name in every band. Whoever wore them in didn\'t wear them out.' },
    { id: 'note', title: 'JOSIE\'S NOTE', text: '"The crypt. Count them. Then get out. Don\'t look for me." Signed J.' },
    { id: 'crates', title: 'SIXTY CRATES', text: 'Pine, new, under the chapel. Air holes in the lids. You don\'t drill air holes for soup.' },
    { id: 'order', title: 'THE SHIPPING ORDER', text: 'Sixty, perishable. Barge SHEPHERD from Lock 4, Sunday at 11. The lift bridge up at 11:20, "by arrangement."' },
    { id: 'list', title: 'THE LIST', text: 'Sixty names, typed. Abraham Feld. Thomas Rourke. And the last one written in by hand: J. Calloway.' },
    { id: 'rosa', title: 'ROSA\'S ABE', text: 'Abe Feld went in for soup two weeks ago and came out not knowing his wife.' },
    { id: 'bridge', title: 'THE BRIDGE MAN', text: 'The man who works the lift bridge gets an envelope every night instead of soup.' }
  ];
  S.CLUES = CLUES.length;
  function know(id) { if (F['c_' + id]) return; F['c_' + id] = 1; pl.echoes = CLUES.filter(c => F['c_' + c.id]).length; SC.audio.sfx('clue');
    if (F.notebook) U.toast('IN THE NOTEBOOK: *' + CLUES.find(c => c.id === id).title + '*', 2.6); save(); }
  const JOBS = [
    { id: 'hand', main: true, title: 'BY HAND', who: 'A parcel booked by "J."', start: () => true, steps: [
      ['met_nell', 'Collect the parcel from Nell, at the coffee stall under the el.'], ['knocked', 'Find the way in: the vestry door, round the side in Bell Lane.'],
      ['word', 'Learn the word that opens it.'], ['inside', 'Say it to Brother Cole.'], ['opened', 'Deliver the parcel.'],
      ['counted', 'The crypt: count them.'], ['list', 'Find out who the sixty are.'], ['e_crypt', 'Get out of the crypt.'], ['debrief', 'Tell Nell.']] },
    { id: 'hat', title: 'ABE\'S HAT', who: 'Rosa Feld, in the soup line', start: () => F.rosa_met, steps: [['hat', 'Find Abe\'s grey homburg inside the chapel.'], ['rosa_done', 'Bring it back to Rosa.']] },
    { id: 'tommy', title: 'THE ROURKE BOY', who: 'Mags\'s nephew, at the bakery', start: () => F.list, steps: [['tommy_done', 'Talk Tommy into going home. He\'ll want proof.']] },
    { id: 'iou', title: 'TALLY\'S IOUS', who: 'The dead leave them lying around', start: () => F.met_nell, steps: [['iou_all', () => 'Find them: ' + S.IOUS.filter((q, j) => F['iou_' + j]).length + ' of ' + S.IOUS.length + '.']] },
    { id: 'sunday', title: 'SUNDAY', who: 'Next', later: true, start: () => F.debrief, steps: [['x_hask', 'The lock-keeper, Hask. Nell owes him a visit.'], ['x_bridge', 'The man on the lift bridge.'], ['x_book', 'Mercy\'s book.']] }
  ];
  S.boardReady = () => !!F.notebook;
  S.openBoard = function (tab, back) {
    pl.vel.set(0, 0, 0); tab = tab || S.nbTab || 'jobs'; S.nbTab = tab;
    let body = '';
    if (tab === 'jobs') {
      JOBS.forEach(j => { if (!j.start()) return; let now = false;
        const li = j.steps.map(st => { const done = !!F[st[0]], cur = !done && !now && !j.later; if (cur) now = true; const txt = typeof st[1] === 'function' ? st[1]() : st[1];
          return '<li class="' + (done ? 'done' : cur ? 'now' : '') + '">' + txt + '</li>'; }).join('');
        body += '<div class="job' + (j.main ? ' main' : '') + (j.later ? ' later' : '') + '"><h4>' + j.title + '</h4><small>' + j.who + '</small><ul>' + li + '</ul></div>'; });
    } else CLUES.forEach(c => { const have = F['c_' + c.id]; body += '<div class="clue' + (have ? '' : ' no') + '"><b>' + (have ? c.title : '...') + '</b><span>' + (have ? c.text : '') + '</span></div>'; });
    U.openMenu('<div class="card nb"><h2>DEZ CALLOWAY &middot; NOTEBOOK</h2><div class="tabs"><div class="mbtn s' + (tab === 'jobs' ? ' on' : '') + '" data-go="tj">JOBS</div><div class="mbtn s' + (tab === 'clues' ? ' on' : '') + '" data-go="tc">WHAT I KNOW</div></div>' +
      '<div class="cols">' + body + '</div><div class="foot"><div class="mbtn y s" data-go="x">CLOSE</div></div></div>',
      { tj: () => S.openBoard('jobs', back), tc: () => S.openBoard('clues', back), x: () => { U.closeMenu(); if (back) back(); } });
    U.freeze = true;
  };

  /* ---------- the map: the areas, how they join, where you are ---------- */
  const MAPA = { block: [780, 70, 250, 110, 'THE MERIDIAN', 'ACROSS THE RIVER'], canal: [330, 300, 700, 170, 'CANAL STREET', ''], market: [80, 300, 210, 120, 'UNDER THE ARCHES', ''],
    lane: [80, 90, 210, 120, 'BELL LANE', ''], chapel: [360, 60, 300, 150, 'THE CHAPEL', 'VESTRY · CRYPT'] };
  S.openMap = function (back) {
    const here = W.areaId === 'market' && pl.pos.z < -58.4 ? 'lane' : W.areaId, gA = S.goalArea;
    U.openMenu('<div class="card amap"><h2>CANAL STREET AND ROUND ABOUT</h2><canvas id="amapCv" width="1100" height="560"></canvas><p class="sub">IOUS FOUND ' + S.IOUS.filter((q, j) => F['iou_' + j]).length + ' OF ' + S.IOUS.length + '. THE DIAMOND IS WHERE YOU\'RE GOING.</p><div class="mbtn y s" data-go="x">BACK</div></div>', { x: () => { U.closeMenu(); back(); } });
    U.freeze = true;
    const c = document.getElementById('amapCv'), g = c.getContext('2d');
    g.fillStyle = '#e4ddca'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#15161a'; g.lineWidth = 5; [[290, 360, 330, 360], [185, 300, 185, 210], [290, 150, 360, 150]].forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    g.textAlign = 'center';
    Object.keys(MAPA).forEach(k => { const r = MAPA[k], seen = F['v_' + k] || (k === 'lane' && F.v_market) || k === here;
      g.fillStyle = k === here ? '#2c2a26' : seen ? '#56524a' : '#9a958a'; g.fillRect(r[0], r[1], r[2], r[3]); g.strokeStyle = '#15161a'; g.lineWidth = 3; g.strokeRect(r[0], r[1], r[2], r[3]);
      if (k === 'canal') { g.fillStyle = '#3e4a56'; g.fillRect(r[0] + 3, r[1] + 92, r[2] - 6, 26); g.fillStyle = '#9aa8b6'; g.font = '600 13px sans-serif'; g.fillText('THE CANAL · LOCK 4 · LIFT BRIDGE', r[0] + r[2] / 2, r[1] + 110); }
      g.fillStyle = '#efe9da'; g.font = '700 ' + Math.min(24, Math.floor(r[2] / r[4].length * 1.6)) + 'px Georgia, serif'; g.fillText(seen ? r[4] : '?', r[0] + r[2] / 2, r[1] + (k === 'canal' ? 60 : r[3] / 2 + (r[5] ? -4 : 8)));
      if (r[5] && seen) { g.font = '600 14px sans-serif'; g.fillText(r[5], r[0] + r[2] / 2, r[1] + r[3] / 2 + 20); }
      const ious = S.IOUS.filter(q => (q[0] === k || (k === 'lane' && q[0] === 'market' && q[3] < -58.4)) && !(k === 'market' && q[3] < -58.4)), got = ious.filter(q => F['iou_' + S.IOUS.indexOf(q)]).length;
      if (ious.length && seen) { g.font = '600 13px sans-serif'; g.fillText('IOUS ' + got + '/' + ious.length, r[0] + r[2] / 2, r[1] + r[3] - 10); }
      if (k === here) { g.fillStyle = '#c23a2a'; g.beginPath(); g.arc(r[0] + 18, r[1] + 18, 8, 0, 7); g.fill(); }
      if (k === gA) { g.save(); g.translate(r[0] + r[2] - 20, r[1] + 20); g.rotate(PI / 4); g.fillStyle = '#efe9da'; g.strokeStyle = '#15161a'; g.lineWidth = 3; g.fillRect(-9, -9, 18, 18); g.strokeRect(-9, -9, 18, 18); g.restore(); } });
    g.fillStyle = '#15161a'; g.font = '600 14px sans-serif'; g.textAlign = 'left'; g.fillText('N ↑', 14, 24);
  };

  /* ---------- objectives: what next, and where (in this area, or the way out toward it) ---------- */
  const WAYOUT = { canal: { market: [-17, 0, -18.4], chapel: [-17, 0, -18.4] }, market: { canal: [0, 0, 1.6], chapel: [7.6, 0, -65] }, chapel: { market: [19.2, 6, -3], canal: [19.2, 6, -3] }, block: {} };
  function aim(area, x, y, z) {
    S.goalArea = area === 'market' && z < -58.4 ? 'lane' : area;
    if (area === W.areaId) return { x, y, z };
    const w = (WAYOUT[W.areaId] || {})[area]; return w ? { x: w[0], y: w[1], z: w[2] } : null;
  }
  function objective() {
    let t = '', g = null; S.goalArea = null;
    if (S.scene) { U.objective(''); S.goal = null; return; }
    if (S.dawn) { t = 'DAWN. THE LEDGER WAS DUE.'; g = { x: 29.6, y: 11, z: -31 }; }
    else if (S.enc) t = S.enc.id === 'crypt' ? 'PUT THE LANTERN MEN DOWN FIRST' : 'PUT THEM DOWN';
    else if (S.tail && S.tail.on) { t = 'FOLLOW TOMMY. DON\'T LET HIM SEE YOU.'; g = tommy ? { x: tommy.x, y: 0, z: tommy.z } : null; }
    else if (!F.met_nell) { t = 'NELL\'S AT THE COFFEE STALL UNDER THE EL'; g = aim('canal', -15.6, 0, 7.6); }
    else if (!F.knocked && !F.word) { if (!F.front) { t = 'THE PARCEL GOES TO THE CHAPEL. TRY THE FRONT DOOR.'; g = aim('canal', -1.2, 0.33, -14.6); } else { t = 'ROUND THE SIDE: THROUGH THE ARCHES TO BELL LANE'; g = aim('market', 7.6, 0, -65); } }
    else if (!F.word) { if (F.lead) { t = 'THE ROURKE BOY, AT THE BAKERY. FOLLOW HIM TO THE DOOR.'; g = aim('market', -3.6, 0, -8); } else { t = 'THE DOOR WANTS A WORD. SOMEBODY IN THE MARKET SELLS EVERYTHING.'; g = aim('market', 4.0, 0, -33.2); } }
    else if (!F.inside) { t = 'BELL LANE. GIVE BROTHER COLE THE WORD.'; g = aim('market', 7.6, 0, -65); }
    else if (!F.opened) { t = 'THE VESTRY. DELIVER THE PARCEL.'; g = aim('chapel', 12.5, 6, -2.2); }
    else if (!F.counted) { t = 'THE CRYPT. COUNT THEM.'; g = aim('chapel', 2, 0, -16.6); }
    else if (!F.order) { t = 'THE PAPER NAILED TO THE POST'; g = aim('chapel', 4, 0, -14.9); }
    else if (!F.list) { t = 'THE TIN BOX ON THE TABLE'; g = aim('chapel', -7.1, 0, -1.4); }
    else if (!F.e_crypt) { t = 'BACK DOWN TO THE CRYPT'; g = aim('chapel', 10, 0, -8); }
    else if (!F.debrief) { t = 'OUT. BACK TO NELL AT THE COFFEE STALL.'; g = W.areaId === 'chapel' ? { x: -8.6, y: 0, z: -28.4 } : aim('canal', -15.6, 0, 7.6); }
    else { t = F.rosa_met && !F.rosa_done ? 'SATURDAY\'S DONE. ROSA\'S STILL WAITING ON A HAT.' : F.c_list && !F.tommy_done ? 'SATURDAY\'S DONE. THE ROURKE BOY IS STILL AT THE BAKERY.' : 'SATURDAY\'S DONE. SUNDAY IS NEXT.'; }
    if (t !== S.lastObj) { S.lastObj = t; S.objT = 0; }
    U.objective(t); S.goal = g;
  }
  S.objective = objective;
  function flag(k) { F[k] = 1; save(); objective(); }

  /* ---------- people ---------- */
  function person(kind, x, y, z, yaw, pose, o) {
    o = o || {}; const m = SC.makeHumanoid(kind); G.scene.add(m.group);
    const p = { m, kind, x, y, z, yaw, pose: pose || (t => P.idle(t)), look: o.look !== false, face: o.face || 'neutral', t: Math.random() * 10, on: true, blinkT: 1 + Math.random() * 4, rate: o.rate || 6 };
    m.group.position.set(x, y, z); m.group.rotation.y = yaw; m.anim.apply(p.pose(p.t), 999, 0.016); m.face(p.face);
    if (o.solid !== false) p.sol = W.solid(x - 0.3, z - 0.3, x + 0.3, z + 0.3, y, y + 1.8, { cam: false });
    W.dyn.push((t, dt) => {
      m.group.visible = p.on; if (p.sol) p.sol.on = p.on && !p.moving; if (!p.on) return;
      if (p.update) p.update(dt);
      m.group.position.set(p.x, p.y, p.z); m.group.rotation.y = p.yaw;
      if (G.camera.position.distanceToSquared(m.group.position) > 1700 && !p.always) return;
      p.t += dt; const d = SC.dist2(pl.pos.x, pl.pos.z, p.x, p.z);
      if (p.look && d < 5.5 && Math.abs(pl.pos.y - p.y) < 2.2) m.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 0.9);
      m.anim.apply(p.pose(p.t), p.rate, Math.max(dt, 0.0001)); m.face(p.face);
      if (m.blinks) { p.blinkT -= dt; if (p.blinkT < 0) { m.setBlink(true); if (p.blinkT < -0.13) { m.setBlink(false); p.blinkT = 2 + Math.random() * 4; } } }
    });
    return p;
  }
  const talkTo = (p, face) => { if (!p) return; p.face = face || 'neutral'; p.pose = t => P.talk(t); setTimeout(() => {}, 0); };
  function face(p, x, z) { p.yaw = Math.atan2(x - p.x, z - p.z); }

  /* the mark on the ground where Tally keeps his books */
  function mark(id, x, y, z) {
    const mk = (tex, s, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tex, color: 0xe8e2d0, transparent: true, opacity: op, depthWrite: false, fog: false })); m.rotation.x = -PI / 2; m.position.set(x, y + 0.05, z); m.renderOrder = 3; G.scene.add(m); return m; };
    const a = mk(G.tex.ring, 3.4, 0.9), b = mk(G.tex.disc, 2.3, 0.3);
    W.dyn.push(t => { a.rotation.z = t * 0.5; const col = pl.path ? SC.PATHS[pl.path].color : 0xe8e2d0; a.material.color.set(col); b.material.color.set(col); b.material.opacity = 0.18 + Math.sin(t * 3) * 0.1; });
    W.addInteract({ id: 'x_' + id, x, y, z, r: 1.9, label: 'THE MARK', act: () => crossing(id) });
  }
  function showClerk(x, y, z, yaw) { clerk.group.visible = true; clerk.group.position.set(x, y, z); clerk.group.rotation.y = yaw; clerk.anim.apply(P.clerk(0), 999, 0.016); FX.ink(clerk.group.position, 4, 1); SC.audio.sfx('shade'); }
  function hideClerk() { if (clerk.group.visible) { FX.ink(clerk.group.position, 6, 1.3); SC.audio.sfx('shade'); } clerk.group.visible = false; }
  function crossing(id) {
    S.cp = { area: W.areaId, at: id }; pl.hp = pl.maxHp(); pl.chance = 1; pl.control = false; SC.audio.sfx('clue'); save();
    const a = Math.atan2(pl.pos.x - G.camera.position.x, pl.pos.z - G.camera.position.z); pl.yaw = a;
    const tx = pl.pos.x + Math.sin(a) * 2.4 + Math.cos(a) * 1.0, tz = pl.pos.z + Math.cos(a) * 2.4 - Math.sin(a) * 1.0;
    showClerk(tx, pl.pos.y, tz, Math.atan2(pl.pos.x - tx, pl.pos.z - tz));
    const open = () => U.crossing({
      buy(uid) { const u = SC.UPGRADES.find(q => q.id === uid), lv = SC.up[uid], cost = u.cost[lv]; if (lv >= u.max || pl.scrip < cost) { SC.audio.sfx('deny'); return; }
        pl.scrip -= cost; SC.up[uid]++; if (uid === 'hp') pl.hp = pl.maxHp(); save(); SC.audio.sfx('path'); },
      path() { U.choosePath(pick => { pl.setPath(pick); save(); open(); }, pl.path, 'KEEP YOUR PATH OR CHANGE IT'); },
      leave() { hideClerk(); pl.control = true; U.toast('SAVED. HEALED. SECOND CHANCE RESTORED.', 2.6); objective(); },
      ask: F.dawn_done ? () => U.say(TALLY_ASK(), open) : null
    });
    open();
  }
  const TALLY_ASK = () => [{ who: 'clerk', text: SC.pick(['Sunday midnight, Mr. Calloway. I have it written down, so there is no need for you to.', 'The book, Mr. Calloway. Not the woman. My employer is not interested in the woman.',
    'You are wondering whether I know where your sister is. I know where everyone is. That is rather the point of a ledger.']) }];

  /* ---------- area travel: fade, swap, place, fade back ---------- */
  const fadeEl = () => document.getElementById('fade');
  function fade(on) { const f = fadeEl(); if (f) f.classList.toggle('on', !!on); }
  function enter(area, at) {
    W.loadArea(area, populate);
    const sp = W.area.spawns[at] || W.area.spawns.cross || Object.values(W.area.spawns)[0];
    pl.place(sp[0], sp[1], sp[2], sp[3]); pl.setState('idle'); pl.model.group.visible = true; cam.lock = null; cam.mode = 'follow'; cam.snapBehind(sp[3]);
    S.music = null;
    if (!F['v_' + area] && SC.state === 'play') { F['v_' + area] = 1; if (area !== 'block') after(0.7, () => { if (!S.scene) U.place(W.area.name); }); }
    objective(); save();
  }
  S.go = function (area, at, then) {
    if (S.moving) return; S.moving = true; const had = pl.control; pl.control = false; pl.vel.set(0, 0, 0); fade(true); SC.audio.sfx('door');
    after(0.38, () => { enter(area, at); fade(false); after(0.32, () => { S.moving = false; if (!S.scene) pl.control = had || true; if (then) then(); }); });
  };
  function exits() {
    if (S.moving || S.scene || !pl.control || S.enc || SC.combat.active || U.blocking()) return;
    const a = W.area; if (!a || !a.exits) return;
    for (const e of a.exits) { const b = e.box;
      if (pl.pos.x > b[0] && pl.pos.x < b[2] && pl.pos.z > b[1] && pl.pos.z < b[3] && pl.pos.y >= (e.y || -1) && (!e.when || e.when())) { S.go(e.to, e.at); return; } }
  }

  /* ---------- a staged scene: no control, letterbox, the HUD away ---------- */
  function scene(on) {
    S.scene = !!on; pl.control = !on; U.showHud(!on); SC.emit('letterbox', !!on); if (on) { pl.vel.set(0, 0, 0); U.objective(''); }
    else { cam.endCine(0.7); pl.setState('idle'); objective(); }
  }
  function shot(px, py, pz, lx, ly, lz, fov, w, h) { const c = G.camera; c.position.set(px, py, pz); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(lx, ly, lz); return G.snap(w, h); }

  /* ---------- fights ---------- */
  const ENC = {
    crypt: { arena: [-9.4, -16.4, 19.4, -0.6], floor: 0, waves: [[['usher', 16.6, -14.8], ['hollow', 13.8, -11.4], ['hollow', 18.8, -15.4], ['knifer', 10.4, -14.6]], [['usher', -8.8, -12.4], ['bruiser', 8.8, -3.2], ['knifer', 13.6, -2.2], ['hollow', -6.4, -8], ['hollow', 1.4, -1.8]]] }
  };
  Object.keys(ENC).forEach(k => { ENC[k].id = k; });
  function startEnc(id) { const e = ENC[id]; S.enc = e; e.wave = -1; e.wait = 0.2; objective(); }
  function spawnWave(e) {
    e.wave++; const made = e.waves[e.wave].map(s => SC.spawnEnemy(s[0], s[1], e.floor, s[2], e));
    if (e.wave > 0) { U.toast('MORE OF THEM, FROM THE BACK.', 1.8); SC.audio.sfx('alert'); }
    const u = made.find(m => m.kind === 'usher');
    if (u) after(1.0, () => { if (!u.gone && u.state !== 'dead') U.barks([{ text: e.wave ? 'MOTHER COUNTS EVERY ONE OF US, COURIER.' : 'THE BOOK SAYS SIXTY. NOT SIXTY-ONE.', who: u, dur: 2.4 }]); });
    if (!F.tip_usher && u) { F.tip_usher = 1; after(2.6, () => U.toast('THE LANTERN MEN KEEP THE OTHERS STANDING. *PUT THE LANTERNS OUT FIRST.*', 4.5)); }
  }
  function updateEnc(dt) {
    const e = S.enc; if (!e) return;
    if (e.wait > 0) { e.wait -= dt; if (e.wait <= 0) spawnWave(e); return; }
    if (SC.enemies.some(x => x.enc === e)) return;
    if (e.wave < e.waves.length - 1) { e.wait = 1.1; return; }
    S.enc = null; SC.slowmo(0.3, 0.5); encDone(e.id);
  }
  function encDone(id) {
    flag('e_' + id);
    if (id === 'crypt') after(1.2, () => { U.say([{ who: 'cap', text: 'Then it was quiet again, the way a cellar is quiet. Upstairs, somebody was running.' },
      { who: 'hero', face: 'angry', text: 'Time I wasn\'t here. The coal chute goes up to Bell Lane.' }], () => objective()); });
  }

  /* ---------- the morning: Tally on the Meridian roof ---------- */
  function dawn() {
    G.setTime('dawn'); S.dawn = true; enter('block', 'roof'); S.noSave = true;
    pl.model.setSatchel(false);
    W.capture(() => W.addInteract({ id: 'river', x: 29.6, y: 11, z: -31, r: 2.4, label: 'THE RIVER', marker: 'clue', mh: 1.6, act: tallyScene }));
    const a = shot(14.6, 12.7, -38.2, 23.2, 12.1, -30.4, 44, 768, 520), b = shot(25.5, 12.5, -27.6, 20.6, 12.4, -31.4, 30, 768, 520);
    U.page({ cols: '1.3fr 1fr', rows: '1fr', panels: [
      { img: a, area: '1 / 1 / 2 / 2', cap: 'SATURDAY. 6:12 AM. THE MERIDIAN ROOF.', cap2: 'Voss was gone. I had given Mr. Tally a name. Dawn came anyway, the way it does.' },
      { img: b, area: '1 / 2 / 2 / 3', cap: 'I hadn\'t slept. The dead don\'t, it turns out.', cap2: 'The ledger was due at dawn. I waited for the man who keeps it.', cap2Cls: 'w' }] }, () => {
      pl.control = true; U.showHud(true); objective(); U.toast('MORNING. *THE MERIDIAN ROOF.*', 2.6);
      after(24, () => { if (S.dawn && !S.scene) tallyScene(); });
    });
  }
  function tallyScene() {
    if (S.scene || F.dawn_done) return; scene(true); S.dawn = false;
    pl.place(28.2, 11, -31.2, PI / 2); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 6;
    showClerk(30.4, 11, -33.0, Math.atan2(28.2 - 30.4, -31.2 + 33.0));
    cam.move(v3(24.4, 12.8, -27.6), v3(29.2, 12.4, -32.0), v3(25.0, 12.7, -28.4), v3(29.4, 12.5, -32.2), 9, 38);
    const end = [{ who: 'clerk', text: 'Until Sunday, then. I shall be counting.' }];
    run([0.8, n => U.say([
      { who: 'clerk', text: 'Dawn, Mr. Calloway. The ledger was to be closed at dawn.' },
      { who: 'hero', text: 'I gave you a name.' },
      { who: 'clerk', text: 'You did. Mother Mercy. A good name, and a true one. My employer was pleased.' },
      { who: 'clerk', text: 'My employer would now like the rest of her book.' },
      { who: 'hero', face: 'angry', text: 'Her book.' },
      { who: 'clerk', text: 'She keeps a ledger, as I do. Sixty souls are entered in it against Sunday. Bring it to me by Sunday midnight, and your account stays open.' },
      { who: 'hero', text: 'And if I don\'t?' },
      { who: 'clerk', text: 'Then it closes. Accounts do. It is nothing personal, Mr. Calloway. It is bookkeeping.', choices: [
        { label: '"Fine. Sunday."', lines: [{ who: 'clerk', text: 'Splendid.' }].concat(end) },
        { label: '"Why does your employer want her book?"', fn: () => know('tally'), lines: [{ who: 'clerk', text: 'Because it is not hers. Nothing in it is.' }, { who: 'hero', face: 'angry', text: 'That\'s not an answer.' }, { who: 'clerk', text: 'It is the only one on offer.' }].concat(end) },
        { label: '"What happens to the sixty?"', fn: () => { F.sixty_q = 1; know('tally'); }, lines: [{ who: 'clerk', text: 'That is not on your terms, Mr. Calloway.' }, { who: 'hero', face: 'angry', text: 'I\'m putting it on them.' }, { who: 'clerk', text: 'You may put whatever you like in the margins. I only read the columns.' }].concat(end) }] }], n),
      n => { hideClerk(); n(); }, 1.0,
      n => U.say([
        { who: 'nell', text: 'Dez. You never came home.' },
        { who: 'hero', text: 'I\'m on a roof. It\'s a long story and I\'m in most of it.' },
        { who: 'nell', text: 'Somebody booked a job on our line at four this morning. For you, by name. Pick-up at the Lethe, delivery tonight to the Long Night Chapel, Canal Street. Booked by "J."' },
        { who: 'hero', face: 'shock', text: '...J.' },
        { who: 'nell', text: 'Twenty to ten. The coffee stall under the el. I\'m coming.' },
        { who: 'hero', text: 'Nell.' },
        { who: 'nell', face: 'angry', text: 'You were going to say no. I\'ve saved you the trouble.' }], n),
      n => { F.dawn_done = 1; fade(true); n(); }, 0.6,
      n => { G.setTime('night'); S.noSave = false; F.arrived = 1; pl.model.setSatchel(false); enter('canal', 'start'); pl.control = false; S.cp = { area: 'canal', at: 'cross' }; save(); fade(false); n(); }, 0.5,
      n => { const a = shot(-8.6, 1.9, 12.6, 0.5, 6.4, -16, 44, 768, 520), b = shot(-12.6, 1.7, 9.6, -16.4, 1.5, 8.4, 36, 768, 520);
        U.page({ cols: '1.35fr 1fr', rows: '1fr', panels: [
          { img: a, area: '1 / 1 / 2 / 2', cap: 'CANAL STREET. SATURDAY, 9:40 PM.', cap2: 'I came in on the last train with a dead man\'s terms in my pocket. The Long Night Chapel was the only building on the street with its lights on.' },
          { img: b, area: '1 / 2 / 2 / 3', cap: 'Nell was early. Nell is always early.', cap2: 'Under the el the coffee is terrible and the man who pours it has never once asked a question.', cap2Cls: 'w' }] }, n); },
      n => { scene(false); U.chapter(1, 'BY HAND'); S.call('arrive', 6); n(); }]);
  }

  /* ---------- Nell on the radio ---------- */
  const CALLS = {
    arrive: [{ who: 'nell', text: 'I can see you from here. You walk like a man who owes money. Coffee stall, under the tracks.' }],
    tail: [{ who: 'nell', text: 'Following somebody? Stay further back than feels right. People can feel a stare.' }],
    inside: [{ who: 'nell', text: 'Dez? You\'ve gone quiet. I hate it when you go quiet.' }, { who: 'hero', text: 'I\'m in a church. Quiet is the house rule.' }]
  };
  S.call = function (id, delay) {
    if (S.enc || S.scene) { after((delay || 0) + 3, () => S.call(id, 0)); return; }
    if (F['call_' + id] || !CALLS[id]) return; F['call_' + id] = 1; after(delay || 0, () => U.radio(CALLS[id]));
  };

  /* ---------- the people of each area, and what they do ---------- */
  const IOUS = S.IOUS = [['canal', -38.6, 0, -8.4], ['canal', -27, 0, 3.2], ['canal', 26.5, 0, 7.6], ['canal', 38.8, 0, 9.6], ['market', 6.6, 0, -48.2], ['market', -6.4, 0, -56.6], ['market', 8.6, 0, -73.2], ['chapel', 11.4, 6, -12.4], ['chapel', -9.4, 0, -24.6]];
  function populate(def) {
    const id = W.areaId;
    IOUS.forEach((q, j) => { if (q[0] !== id) return; W.addCollectible({ id: 'iou' + j, kind: 'iou', x: q[1], y: q[2], z: q[3], avail: () => !F['iou_' + j], take() {
      F['iou_' + j] = 1; pl.scrip += 15; const n = IOUS.filter((r, k) => F['iou_' + k]).length; if (n === IOUS.length) F.iou_all = 1; save();
      U.toast("TALLY'S IOU " + n + '/' + IOUS.length + '. *+15 SCRIP*', 3); } }); });
    if (id === 'canal') popCanal(); else if (id === 'market') popMarket(); else if (id === 'chapel') popChapel();
  }
  let nell = null, rosa = null, pike = null;
  function popCanal() {
    mark('cross', -9.2, 0, 9.4);
    nell = person('nell', -15.4, 0, 7.7, 0.63, t => P.idle(t));
    person('vendor', -17, 0, 10.0, PI, t => P.barkeep(t));
    pike = person('usher', -1.3, 0.33, -15.25, 0, t => P.idle(t), { face: 'neutral' });
    const line = [[4.6, 'civ0'], [5.8, 'civ3'], [7.0, 'rosa'], [8.2, 'civ1'], [9.4, 'civ4'], [10.6, 'civ2'], [11.8, 'civ5']];
    line.forEach((p, i) => { const q = person(p[1], p[0], 0.14, -14.4, -PI / 2, i % 3 === 1 ? (t => P.study(t)) : (t => P.idle(t + i))); if (p[1] === 'rosa') rosa = q; });
    W.addInteract({ id: 'nell', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', marker: 'clue', mh: 2.2, when: () => !F.met_nell || (F.e_crypt && !F.debrief), act: () => F.met_nell ? debrief() : meetNell() });
    W.addInteract({ id: 'nell2', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', when: () => F.met_nell && !(F.e_crypt && !F.debrief), act: nellIdle });
    W.addInteract({ id: 'pike', x: -1.3, y: 0.33, z: -14.2, r: 2.0, label: 'TALK', marker: F.front ? null : 'clue', mh: 2.4, when: () => true, act: talkPike });
    W.addInteract({ id: 'rosa', x: 7.0, y: 0.14, z: -13.4, r: 1.8, label: 'TALK', marker: 'clue', mh: 2.2, when: () => F.met_nell && (!F.rosa_met || (F.hat && !F.rosa_done)), act: talkRosa });
    W.addInteract({ id: 'rosa2', x: 7.0, y: 0.14, z: -13.4, r: 1.8, label: 'TALK', when: () => F.rosa_met && !(F.hat && !F.rosa_done), act: () => U.say([{ who: 'rosa', face: F.rosa_done ? 'smirk' : 'hurt', text: F.rosa_done ? 'I\'m keeping my place. Abe\'ll be out for his soup soon. He\'ll want to see his hat.' : 'A grey homburg. They keep them inside, I know they do.' }]) });
    W.addInteract({ id: 'line', x: 10.2, y: 0.14, z: -13.4, r: 1.8, label: 'TALK', act: () => U.say([{ who: 'cap', text: SC.pick(['"Back of the line, brother." He didn\'t look at me. None of them did. They were looking at the door like it owed them something.', 'A man in a good coat gone shiny at the elbows. "They feed you, and you sleep. First good sleep in years." He smiled. It went nowhere near his eyes.']) }]) });
    W.addInteract({ id: 'lock', x: 35, y: 0, z: -15.2, r: 1.8, label: 'KNOCK', act: () => U.say([{ who: 'cap', text: 'Nobody came. A card was pinned to the door: BACK SUNDAY. W. HASK, LOCK-KEEPER.' }, { who: 'hero', text: 'Sunday. Everybody\'s busy Sunday.' }]) });
    W.addInteract({ id: 'el', x: -10.3, y: 0, z: 15.4, r: 1.8, label: 'LOOK', act: () => U.say([{ who: 'cap', text: 'The gate was down. A sign said the last train had gone, which I knew, because I\'d been on it.' }]) });
    W.addInteract({ id: 'barge', x: 9.5, y: 0, z: -3.6, r: 2.4, label: 'LOOK', act: () => U.say([{ who: 'cap', text: 'A barge called SHEPHERD, tied up in the cut, its hold under a new tarpaulin. Empty, for now. Somebody had swept it.' }].concat(F.order ? [{ who: 'hero', face: 'angry', text: 'Sunday at eleven, from Lock 4. Not if I can help it.' }] : [])) });
    W.addInteract({ id: 'bridgecab', x: -20.1, y: 0, z: 6.1, r: 1.8, label: 'LOOK', act: () => U.say([{ who: 'cap', text: 'The bridge cabin. A coat on the hook, a thermos, a radio playing to nobody. Whoever works the bridge had stepped out.' }].concat(F.c_bridge ? [{ who: 'hero', text: 'Out getting his envelope.' }] : [])) });
  }
  function popMarket() {
    mark('cross', -3, 0, -65.5);
    person('vendor', -6.2, 0, -8.1, PI / 2, t => P.barkeep(t));
    person('civ2', 6.0, 0, -18, -PI / 2, t => P.barkeep(t));
    person('civ1', -6.0, 0, -43.4, PI / 2, t => P.study(t));
    person('civ0', 2.2, 0, -30.6, -PI / 2, t => P.idle(t));
    person('civ3', -3.2, 0, -44.8, -PI / 2, t => P.talk(t));
    person('civ4', 2.8, 0, -17.6, PI / 2, t => P.study(t));
    person('ida', 6.0, 0, -33.2, -PI / 2, t => P.barkeep(t));
    tommySetup();
    W.addInteract({ id: 'ida', x: 3.7, y: 0, z: -33.2, r: 2.0, label: 'TALK', marker: !F.word && F.knocked ? 'clue' : null, mh: 2.2, act: talkIda });
    W.addInteract({ id: 'cole', x: 8.6, y: 0, z: -65, r: 2.0, label: 'KNOCK', marker: !F.inside ? 'act' : null, mh: 2.6, when: () => !(S.tail && S.tail.on), act: knockCole });
    W.addInteract({ id: 'bread', x: -3.9, y: 0, z: -9.6, r: 1.6, label: 'LOOK', when: () => !tommy || !tommy.on || F.tommy_done, act: () => U.say([{ who: 'joe', text: 'Bread\'s for the chapel tonight, friend. All of it. They pay in advance.' }, { who: 'hero', text: 'Nobody pays in advance.' }, { who: 'joe', text: 'These people do.' }]) });
  }
  function popChapel() {
    const singing = !F.e_crypt;
    if (singing) {
      const seats = [[-7.4, -6.6], [-5.6, -6.6], [-2.6, -6.6], [2.6, -9.2], [4.8, -9.2], [7.2, -9.2], [-6.6, -9.2], [-3.4, -11.8], [1.8, -11.8], [6.2, -6.6], [-1.2, -9.2], [3.4, -4.0], [-4.4, -4.0]];
      seats.forEach((s, i) => person('civ' + (i % 6), s[0], 6, s[1] + 0.55, PI, t => { const o = P.seated(t + i); o.head = [0.1 + Math.sin(t * 0.7 + i) * 0.04, 0, 0]; return o; }, { look: false, solid: false, face: 'shut' }));
      person('almoner', 5.8, 7.4, -14.5, -PI / 2, t => P.talk(t * 0.6), { look: false, solid: false });
    }
    if (F.opened) W.openDoor('cryptgate', true);
    W.addInteract({ id: 'parcel', x: 12.5, y: 6, z: -0.8, r: 2.0, label: 'THE PARCEL', marker: 'act', mh: 1.4, when: () => !F.opened, act: parcel });
    W.addInteract({ id: 'gate', x: 16.5, y: 6, z: -3.2, r: 1.6, label: 'GATE', when: () => !F.opened, act: () => { SC.audio.sfx('deny'); U.toast('A GATE OVER THE STAIRS DOWN. *A NEW PADLOCK.*', 2.6); } });
    W.addInteract({ id: 'grille', x: 10.9, y: 6, z: -7, r: 1.8, label: 'LOOK', marker: singing && !F.grille ? 'clue' : null, mh: 3.0, act: lookGrille });
    W.addInteract({ id: 'hats', x: 18.8, y: 6, z: -10, r: 1.8, label: 'HATS', marker: (F.rosa_met && !F.hat) || !F.c_hats ? 'clue' : null, mh: 3.0, act: lookHats });
    W.addInteract({ id: 'count', x: 2, y: 0, z: -16.8, r: 2.4, label: 'COUNT', marker: 'clue', mh: 1.8, when: () => F.opened && !F.counted, act: countCrates });
    W.addInteract({ id: 'order', x: 4, y: 0, z: -14.9, r: 1.8, label: 'READ', marker: 'clue', mh: 2.4, when: () => F.opened && !F.order, act: readOrder });
    W.addInteract({ id: 'list', x: -7.1, y: 0, z: -1.4, r: 1.9, label: 'OPEN', marker: 'clue', mh: 1.6, when: () => F.opened && F.counted && !F.list, act: openList });
    W.addInteract({ id: 'list0', x: -7.1, y: 0, z: -1.4, r: 1.9, label: 'OPEN', when: () => F.opened && !F.counted, act: () => U.say([{ who: 'hero', text: 'A tin box. Josie said count them first. She always did like things in order.' }]) });
    W.addInteract({ id: 'chute', x: -8.4, y: 0, z: -28.4, r: 2.0, label: 'CLIMB OUT', marker: F.e_crypt ? 'climb' : null, mh: 2.4, when: () => F.opened, act: () => {
      if (S.enc) return; if (!F.e_crypt && F.list) { U.toast('NOT WITH THEM ON THE STAIRS.', 2); return; }
      F.out = 1; S.go('market', 'chute', () => { if (F.e_crypt && !F.debrief) U.toast('BELL LANE. *NELL\'S AT THE COFFEE STALL.*', 3); }); } });
  }

  /* ---------- Nell, on the street at last ---------- */
  function meetNell() {
    const mood = F.nell_mood;
    const hello = mood === 'angry' ? [{ who: 'nell', face: 'hurt', text: 'Dez.' }, { who: 'hero', text: 'Nell.' }, { who: 'nell', text: 'We were going to have a long talk. This isn\'t it. This is me handing you a parcel.' }]
      : mood === 'kind' ? [{ who: 'nell', face: 'smirk', text: 'You look like a man who slept on a roof.' }, { who: 'hero', face: 'smirk', text: 'Sat on one. Sleeping\'s for the living.' }]
        : [{ who: 'nell', face: 'smirk', text: 'You look terrible. Which, given the circumstances, is an improvement.' }];
    pl.control = false; if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); }
    U.say(hello.concat([
      { who: 'nell', text: 'Otis held it behind the bar all day. Wouldn\'t let me open it. Said it was addressed to the courier, not the dispatcher.' },
      { who: 'cap', text: 'A brown envelope, sealed, heavier than paper. In capitals: THE ALMONER, LONG NIGHT CHAPEL. BY HAND, AFTER THE HYMN.' },
      { who: 'hero', text: 'I don\'t open them. That\'s the whole job.' },
      { who: 'nell', text: 'Then do the job. I\'ll be right here. I\'ve got coffee, a radio and a very bad feeling.' },
      { who: 'nell', text: 'And take this. It\'s a dispatch book. Write things down, Dez. You never write anything down.' }]), () => {
      if (nell) nell.pose = t => P.idle(t);
      flag('met_nell'); F.notebook = 1; pl.model.setSatchel(true); know('parcel'); pl.control = true;
      U.toast('THE NOTEBOOK: YOUR *JOBS* AND WHAT YOU *KNOW*. ' + (SC.input.device === 'touch' ? 'TAP *NOTES*, TOP RIGHT.' : 'OPEN IT WITH *' + SC.input.name('board') + '*.'), 5);
      U.hints(); objective();
    });
  }
  function nellIdle() {
    U.say([{ who: 'nell', text: F.debrief ? SC.pick(['Sunday, Dez. Get some sleep. Or whatever it is you do now.', 'I\'ll find Hask. You find a way to stop being in the papers.']) :
      F.word ? 'You\'ve got the word? Then stop drinking my coffee and go use it.' : F.knocked ? 'A word? Ask in the market. Everything under those arches is for sale, including the truth if you catch it on a good day.' :
        SC.pick(['Front door\'s for the hungry, Dez. Deliveries go round the side. They always do.', 'Go on. I\'m timing you.']) }]);
  }
  /* ---------- the front door, and its usher ---------- */
  function talkPike() {
    if (F.front) { U.say([{ who: 'usher', text: F.e_crypt ? 'You. You were never here.' : 'Bell Lane, brother. Through the arches. And mind the hymn.' }]); return; }
    pl.control = false;
    U.say([
      { who: 'usher', text: 'Soup\'s at the door, brother. The line\'s that way.' },
      { who: 'hero', text: 'Delivery. For the Almoner.' },
      { who: 'usher', text: 'Deliveries go round to the vestry. Bell Lane, through the arches. And nobody goes in after the hymn without the word.' },
      { who: 'hero', text: 'What word?' },
      { who: 'usher', text: 'If you have to ask, you\'re not family.' }], () => { pl.control = true; flag('front'); });
  }
  /* ---------- the vestry door ---------- */
  function knockCole() {
    if (F.e_crypt) { U.say([{ who: 'cap', text: 'The vestry door was off the latch. Whoever left last had left in a hurry.' }], () => S.go('chapel', 'vestry')); return; }
    if (F.inside) { U.say([{ who: 'cole', text: 'Back again? Go in, then. Quietly.' }], () => S.go('chapel', 'vestry')); return; }
    pl.control = false; SC.audio.sfx('door');
    const word = { label: '"One more for the long night."', when: () => F.word, lines: [{ who: 'cole', text: '...Come in, then. Quietly. Hats on the shelf, and don\'t touch the Almoner\'s desk.' }], fn: () => { S.letIn = true; } };
    const shut = text => [{ who: 'cole', text }, { who: 'cap', text: 'The hatch slid shut.' }];
    U.say([
      { who: 'cap', text: 'A hatch in the door slid open. One eye, and not a friendly one. Through the wall, a hundred people singing.' },
      { who: 'cole', text: 'Hymn\'s started. Who\'s there?', choices: [word,
        { label: '"A courier. A parcel for the Almoner."', when: () => !F.word, lines: shut('Couriers come in the morning.') },
        { label: '"Mother Mercy sent me."', when: () => !F.word, lines: shut('Mother doesn\'t send. Mother calls.') }] }], () => {
      pl.control = true;
      if (S.letIn) { S.letIn = false; flag('inside'); S.go('chapel', 'vestry', () => arriveVestry()); return; }
      if (!F.knocked) { flag('knocked'); U.toast('THE DOOR WANTS A WORD. *SOMEBODY IN THE MARKET WILL KNOW IT.*', 4); }
    });
  }
  /* ---------- Ida, who sells everything ---------- */
  function talkIda() {
    pl.control = false;
    const menu = () => ({ who: 'ida', text: F.word ? 'Anything else, love? I close when the hymn does.' : 'So. What\'ll it be?', choices: [
      { label: 'Pay her 40 scrip for the word.', when: () => !F.word && pl.scrip >= 40, fn: () => { pl.scrip -= 40; F.paid = 1; }, lines: () => [{ who: 'ida', face: 'smirk', text: '"One more for the long night." Don\'t tell them where you heard it. I sell to them too.' }, { who: 'hero', text: 'Everybody does.' }] },
      { label: '"I\'ll watch the boy."', when: () => !F.word && !F.lead, fn: () => { F.lead = 1; }, lines: () => [{ who: 'ida', text: 'Good lad. Let him get ahead of you. He\'s simple now, but he isn\'t blind.' }] },
      { label: '"Who\'s the Rourke boy?"', when: () => !F.word, lines: () => [{ who: 'ida', face: 'hurt', text: 'Tommy. His aunt drinks at a bar across the river, Mags, you\'d know her. He used to be a nice boy.' }, { who: 'ida', face: 'hurt', text: 'He\'s still nice. He\'s just not there.' }, menu()] },
      { label: '"Who are you, Ida?"', lines: () => [{ who: 'ida', text: 'Thirty years under these arches. I\'ve bought every wedding ring on Canal Street at least once. Some twice.' }, menu()] },
      { label: '"Thanks, Ida."', lines: [] }] });
    U.say([{ who: 'ida', text: 'Watches, rings, a good coat, the occasional false leg. What are you selling?' },
      { who: 'hero', text: 'Buying. The word for the vestry door.' },
      { who: 'ida', face: 'smirk', text: 'Ah. That one. Forty scrip and it\'s yours. Or save your money: the Rourke boy at the bakery carries their bread in every night at the hymn, and he says it at the door like a prayer.' }, menu()], () => {
      pl.control = true;
      if (F.paid && !F.word) { F.word = 1; know('word'); objective(); }
      else { save(); objective(); }
    });
  }

  /* ---------- following Tommy Rourke to the door ---------- */
  const ROUTE = [[-3.6, -8], [-2.4, -13], [2.8, -19.4, 1], [1.6, -25], [-2.4, -29.2, 1], [-1.8, -36.6], [2.6, -41.2, 1], [1.4, -49], [0.6, -56], [1.4, -61.8, 1], [7.4, -65]];
  function tommySetup() {
    const T = S.tail || (S.tail = { on: false, sus: 0 });
    T.on = false; T.state = F.tommy_done ? 'gone' : 'idle'; T.sus = 0; T.wi = 0; T.cool = 0;
    tommy = S.tommyNPC = person('tommy', -3.6, 0, -8, -PI / 2, t => P.idle(t), { solid: false });
    tommy.rate = 10; tommy.on = !F.tommy_done;
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.mark, transparent: true, depthWrite: false, depthTest: false, fog: false })); marker.renderOrder = 30; marker.visible = false; G.scene.add(marker);
    tommy.update = dt => tailTick(T, dt, marker);
    W.addInteract({ id: 'tommy', x: -3.6, y: 0, z: -8, r: 1.8, label: 'TALK', marker: F.list && !F.tommy_done ? 'clue' : null, mh: 2.2, when: () => tommy.on && T.state === 'idle' && Math.hypot(tommy.x + 3.6, tommy.z + 8) < 0.5, act: talkTommy });
  }
  function tailTick(T, dt, marker) {
    const p = tommy, d = SC.dist2(pl.pos.x, pl.pos.z, p.x, p.z);
    if (T.state === 'gone') { p.on = false; marker.visible = false; return; }
    if (T.state === 'idle') {
      p.pose = t => P.talk(t * 0.7); p.yaw = -PI / 2; p.x = -3.6; p.z = -8; p.moving = false; marker.visible = false;
      if (T.cool > 0) { T.cool -= dt; return; }
      if (F.lead && !F.word && !F.inside && d < 11 && pl.control && !U.blocking()) { T.wait = (T.wait || 0) + dt;
        if (T.wait > 2.2) { T.wait = 0; T.state = 'walk'; T.on = true; T.wi = 1; T.sus = 0; U.toast('TOMMY\'S PICKED UP THE BREAD. *FOLLOW HIM. DON\'T LET HIM SEE YOU.*', 4.5); S.call('tail', 3); objective(); } }
      return;
    }
    if (T.state === 'walk' || T.state === 'look' || T.state === 'back') {
      const w = ROUTE[T.wi];
      if (T.state === 'look') { T.lt -= dt; p.pose = t => P.idle(t); p.yaw = SC.dampAng(p.yaw, T.lookYaw, 6, dt); if (T.lt <= 0) { T.state = 'walk'; } }
      else if (T.state === 'back') {
        const wx = -3.6 - p.x, wz = -8 - p.z, wd = Math.hypot(wx, wz); if (wd < 0.3) { T.state = 'idle'; T.cool = 6; T.on = false; objective(); return; }
        const sp = 2.6; p.x += wx / wd * sp * dt; p.z += wz / wd * sp * dt; p.yaw = Math.atan2(wx, wz); p.ph = (p.ph || 0) + dt * 9; p.pose = () => P.walk(p.ph, 1); p.moving = true;
      } else {
        const wx = w[0] - p.x, wz = w[1] - p.z, wd = Math.hypot(wx, wz);
        if (wd < 0.25) {
          if (T.wi === ROUTE.length - 1) { atDoor(T); return; }
          if (w[2]) { T.state = 'look'; T.lt = 1.9; const b = ROUTE[T.wi - 1]; T.lookYaw = Math.atan2(b[0] - p.x, b[1] - p.z); }
          T.wi++;
        } else { const sp = 1.55; p.x += wx / wd * sp * dt; p.z += wz / wd * sp * dt; p.yaw = SC.dampAng(p.yaw, Math.atan2(wx, wz), 8, dt); p.ph = (p.ph || 0) + dt * 6.2; p.pose = () => P.walk(p.ph, 0.6); p.moving = true; }
      }
      // does he see you? only when he turns round, and only if you are close, in front of him and in the open; or if you crowd him
      if (T.state !== 'back') {
        let seen = 0;
        if (T.state === 'look' && d < 10.5) {
          const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), tx = (pl.pos.x - p.x) / (d || 1), tz = (pl.pos.z - p.z) / (d || 1);
          if (fx * tx + fz * tz > 0.55) { const ray = W.ray(p.x, 1.55, p.z, tx, (pl.pos.y + 1.3 - 1.55) / (d || 1), tz, d, true); if (ray >= d - 0.5) seen = d < 5 ? 1.6 : 0.9; }
        }
        if (d < 2.4) seen = Math.max(seen, 1.2);
        T.sus = SC.clamp(T.sus + (seen ? seen * dt : -0.3 * dt), 0, 1.2);
        if (d > 25) { lost(T, 'I LOST HIM IN THE CROWD.'); return; }
        if (T.sus >= 1) { spooked(T); return; }
      }
      marker.visible = T.sus > 0.08 && T.state !== 'back'; marker.material.map = T.sus > 0.75 ? G.tex.alert : G.tex.mark;
      marker.position.set(p.x, 2.35 + T.sus * 0.25, p.z); const k = 0.35 + T.sus * 0.6; marker.scale.set(k, k, 1); marker.material.opacity = Math.min(1, 0.3 + T.sus);
    }
  }
  function spooked(T) {
    T.state = 'back'; T.sus = 0; T.on = false; SC.audio.sfx('alert'); U.barks([{ text: '...MISTER? YOU FOLLOWING ME?', who: { pos: v3(tommy.x, 0, tommy.z), h: 1.7 }, dur: 2.2 }]);
    U.toast('HE MADE ME. *LET HIM SETTLE, THEN TRY AGAIN, FURTHER BACK.*', 4); objective();
  }
  function lost(T, why) { T.state = 'back'; T.on = false; T.sus = 0; U.toast(why + ' *HE\'LL BE BACK AT THE BAKERY.*', 3.4); objective(); }
  function atDoor(T) {
    T.state = 'door'; tommy.pose = t => P.idle(t); tommy.yaw = PI / 2; tommy.moving = false; SC.audio.sfx('door');
    const d = SC.dist2(pl.pos.x, pl.pos.z, tommy.x, tommy.z), heard = d < 14.5;
    U.barks([{ text: 'WHO\'S THERE?', who: { pos: v3(9.4, 0, -65), h: 1.9 }, dur: 1.8 }, { text: 'ONE MORE FOR THE LONG NIGHT.', who: { pos: v3(tommy.x, 0, tommy.z), h: 1.7 }, dur: 2.4 }]);
    after(4.2, () => { T.on = false; T.state = 'gone'; tommy.on = false; FX.puff(v3(8.6, 1.2, -65), 3, 0.8, 0x7a7a7a);
      if (heard) { F.word = 1; know('word'); U.toast('The word: *"One more for the long night."*', 4); objective(); }
      else { U.toast('TOO FAR BACK TO HEAR IT. *HE\'LL BRING MORE BREAD IN A MINUTE.*', 4); after(14, () => { if (!F.word && W.areaId === 'market') { T.state = 'idle'; T.cool = 3; tommy.on = true; } }); objective(); } });
  }
  /* after the crypt: Tommy's name is on the list, and he might listen */
  function talkTommy() {
    if (!F.list) { U.say([{ who: 'tommy', text: 'Bread\'s for the chapel, mister. I can\'t sell you any. Mother says.' }]); return; }
    pl.control = false; S.tp = S.tp || {};
    const ask = () => ({ who: 'tommy', face: 'hurt', text: S.tp.n >= 2 ? '...' : 'I have to take the bread in.', choices: [
      { label: '"Your name\'s on a list, Tommy. Typed."', when: () => F.c_list && !S.tp.list, fn: () => { S.tp.list = 1; S.tp.n = (S.tp.n || 0) + 1; }, lines: () => [{ who: 'tommy', text: 'Mother keeps all our names. So none of us gets lost.' }, { who: 'hero', text: 'She keeps them so she knows how many to ship.' }, next()] },
      { label: '"I counted the crates in the crypt. Sixty. With air holes."', when: () => F.c_crates && !S.tp.crates, fn: () => { S.tp.crates = 1; S.tp.n = (S.tp.n || 0) + 1; }, lines: () => [{ who: 'tommy', face: 'shock', text: '...Air holes?' }, next()] },
      { label: '"Your aunt Mags still keeps your seat at the Lethe."', when: () => !S.tp.mags, fn: () => { S.tp.mags = 1; S.tp.n = (S.tp.n || 0) + 1; }, lines: () => [{ who: 'tommy', face: 'hurt', text: 'Aunt Mags. She does the crossword in pen. She says pencil is for people who expect to be wrong.' }, next()] },
      { label: '"Never mind."', lines: () => [] }] });
    const next = () => (S.tp.n || 0) >= 2 && S.tp.list ? { who: 'tommy', face: 'hurt', text: 'I\'ll go to my aunt\'s. Tonight. Don\'t tell Mother.', fn: () => { S.tp.done = true; } } : ask();
    U.say([{ who: 'tommy', text: 'Bread\'s for the chapel, mister.' }, ask()], () => {
      pl.control = true;
      if (S.tp.done && !F.tommy_done) {
        U.say([{ who: 'tommy', text: 'Mister. The man on the lift bridge. Every night he comes for soup and they give him an envelope instead.' },
          { who: 'hero', face: 'angry', text: 'By arrangement.' }, { who: 'tommy', text: 'Sunday he raises the bridge. That\'s what the envelopes are for.' }], () => {
          flag('tommy_done'); know('bridge'); pl.scrip += 20; U.toast('TOMMY\'S GOING HOME. *+20 SCRIP*', 3);
          tommy.moving = true; S.tail.state = 'gone'; after(0.1, () => { FX.puff(v3(tommy.x, 1, tommy.z), 3, 0.8, 0x7a7a7a); }); });
      }
    });
  }

  /* ---------- Rosa Feld, third in the soup line ---------- */
  function talkRosa() {
    pl.control = false;
    if (F.hat && !F.rosa_done) {
      U.say([{ who: 'hero', text: 'Grey homburg. A. FELD, in the band.' }, { who: 'rosa', face: 'smirk', text: 'That\'s it. That\'s his hat. It still smells of his hair oil. Forty years of the same hair oil.' }]
        .concat(F.c_list ? [{ who: 'hero', face: 'hurt', text: 'Rosa. His name\'s on a list. Sunday they mean to ship him somewhere.' }, { who: 'rosa', face: 'angry', text: 'Then Sunday I\'ll be at that lock with a frying pan.' }] : [])
        .concat([{ who: 'rosa', text: 'Take this. It\'s not much. Don\'t argue with a woman in a soup line.' }]), () => { pl.control = true; flag('rosa_done'); know('rosa'); pl.scrip += 30; U.toast('*+30 SCRIP*', 2); });
      return;
    }
    U.say([
      { who: 'rosa', text: 'You\'re not in the line, mister. You\'ve got the look of somebody who wants something.' },
      { who: 'hero', text: 'I\'m looking for whoever goes in there and doesn\'t come out the same.' },
      { who: 'rosa', face: 'hurt', text: 'Then you\'re looking for half this line. My Abe went in two weeks ago for soup. He comes out every night for more, and he doesn\'t know me.' },
      { who: 'rosa', face: 'hurt', text: 'He had a hat he never took off. A grey homburg, forty years. They took it off him at the door. If you\'re going in, bring me his hat.' },
      { who: 'rosa', text: 'I\'d like something of his that remembers him.' }], () => { pl.control = true; flag('rosa_met'); U.toast('A NEW JOB IN THE NOTEBOOK: *ABE\'S HAT*.', 3); });
  }

  /* ---------- inside the chapel ---------- */
  function arriveVestry() {
    S.music = 'hymn'; pl.model.setSatchel(true);
    U.say([{ who: 'cap', text: 'Warm, after the street. Wax and old coats, and through the wall a hundred people singing something slow.' },
      { who: 'hero', text: 'By hand, it says. Nobody\'s hand here but mine.' }], () => { objective(); S.call('inside', 4); });
  }
  function lookGrille() {
    F.grille = 1;
    U.say([{ who: 'cap', text: F.e_crypt ? 'The nave was empty now. Coats left on the pews, a hymn book open on the floor.' : 'Through the grille: the nave, full. Sixty, seventy people in their coats, singing with their eyes shut. In the pulpit an old man in black kept time with one finger on an open book.' }]
      .concat(F.e_crypt ? [] : [{ who: 'hero', text: 'The Almoner. Taking attendance.' }]).concat(F.rosa_met && !F.e_crypt ? [{ who: 'hero', face: 'hurt', text: 'Somewhere in there is Abe Feld, without his hat.' }] : []));
  }
  function lookHats() {
    const abe = F.rosa_met && !F.hat;
    U.say([{ who: 'cap', text: 'Hats. Dozens of them on the shelves, men\'s and women\'s, each with a name pencilled inside the band.' }]
      .concat(abe ? [{ who: 'cap', text: 'Third along, a grey homburg gone soft at the brim. Inside the band: A. FELD.' }, { who: 'hero', text: 'Forty years, and they keep it on a shelf.' }] : [{ who: 'hero', text: 'Whoever wore them in didn\'t wear them out.' }]), () => { know('hats'); if (abe) { flag('hat'); U.toast('*ABE\'S HAT.* TAKE IT BACK TO ROSA.', 3); } });
  }
  function parcel() {
    pl.control = false;
    const choose = () => ({ who: 'hero', text: 'I don\'t open them. That\'s the whole job.', choices: [
      { label: 'Leave it on the desk and walk away.', lines: () => [{ who: 'hero', face: 'hurt', text: 'That\'s what I\'d have done yesterday.' }, { who: 'hero', face: 'angry', text: 'Yesterday I got shot.' }, choose()] },
      { label: 'Open it.', fn: () => { S.opening = true; }, lines: () => [
        { who: 'cap', text: 'Inside: a key on a loop of red string, and a note in a hand I\'d have known in the dark.' },
        { who: 'cap', text: '"Dez. The crypt. Count them. Then get out. Don\'t look for me." Signed with one letter.' },
        { who: 'hero', face: 'hurt', text: 'Eleven years, and she still signs with the one letter.' },
        { who: 'hero', text: 'The delivery wasn\'t for the Almoner. It was for me.' }] }] });
    U.say([{ who: 'cap', text: 'I put the envelope on the Almoner\'s desk. Nobody came. The hymn went round again.' }, choose()], () => {
      pl.control = true; if (!S.opening) return; S.opening = false;
      flag('opened'); know('note'); pl.model.setSatchel(false); W.openDoor('cryptgate'); SC.audio.sfx('door');
      U.toast('THE KEY FITS THE GATE OVER THE STAIRS. *DOWN.*', 3.2);
    });
  }
  function countCrates() {
    scene(true); pl.setState('scripted'); pl.script = t => P.study(t); pl.scriptRate = 6;
    cam.move(v3(12, 2.6, -15.2), v3(6, 0.6, -20), v3(-7, 2.4, -15.4), v3(-2, 0.6, -24), 6, 48);
    run([0.6, n => U.say([{ who: 'hero', text: 'Twenty.' }], n), 0.6, n => U.say([{ who: 'hero', text: 'Forty.' }], n), 0.6, n => U.say([{ who: 'hero', face: 'angry', text: 'Sixty.' },
      { who: 'cap', text: 'Sixty crates, pine, new. Air holes drilled in the lids and the sides.' }, { who: 'hero', face: 'angry', text: 'You don\'t drill air holes for soup.' }], n),
      n => { scene(false); flag('counted'); know('crates'); n(); }]);
  }
  function readOrder() {
    U.say([{ who: 'cap', text: 'Nailed to the post: LONG NIGHT HOLDINGS. SHIPPING ORDER. Sixty, perishable. Load Sunday, 10 PM. Barge SHEPHERD from Lock 4 at eleven. Lift bridge to be raised 11:20, by arrangement.' },
      { who: 'hero', face: 'angry', text: 'By arrangement. Somebody on that bridge is being paid.' }], () => { flag('order'); know('order'); });
  }
  function openList() {
    pl.control = false;
    U.say([{ who: 'cap', text: 'In the tin box: a list. Sixty names, typed. Most I didn\'t know. ABRAHAM FELD. THOMAS ROURKE.' }]
      .concat(F.rosa_met ? [{ who: 'hero', face: 'hurt', text: 'Abe Feld. Rosa\'s Abe.' }] : [])
      .concat([{ who: 'cap', text: 'The last name wasn\'t typed. It was written in by hand, in ink that was still a little wet.' }, { who: 'cap', text: '*J. CALLOWAY.*' },
        { who: 'hero', face: 'shock', text: '...' }, { who: 'hero', face: 'angry', text: 'She put my sister on her own list.' }]), () => {
      flag('list'); know('list'); pl.control = true; S.music = null; SC.audio.sfx('static');
      U.toast('UPSTAIRS, THE SINGING STOPPED.', 3);
      after(2.6, () => { if (!F.e_crypt && !S.enc && W.areaId === 'chapel') { SC.audio.sfx('alert'); startEnc('crypt'); } });
    });
  }

  /* ---------- Nell, after: the end of Saturday's work ---------- */
  function debrief() {
    pl.control = false; if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); nell.face = 'neutral'; }
    U.say([
      { who: 'nell', text: 'You\'re in one piece. Mostly. What\'s down there?' },
      { who: 'hero', text: 'Sixty crates with air holes. A barge called the Shepherd, Sunday at eleven, from Lock 4. A bridge somebody\'s paid to raise.' },
      { who: 'hero', face: 'hurt', text: 'And a list. Josie\'s name is on it. Written in by hand.' },
      { who: 'nell', face: 'shock', text: '...She\'s shipping her own people.' },
      { who: 'hero', face: 'angry', text: 'She\'s shipping her problem. Josie\'s been getting Mercy\'s sixty out one at a time. Mercy noticed.' },
      { who: 'nell', text: 'Then Sunday we get sixty-one out.' },
      { who: 'hero', text: 'Sunday. The lock, the bridge, and the book.' },
      { who: 'nell', text: 'The lock-keeper\'s a man called Hask. He owes me forty dollars and an apology. I\'ll find him.' },
      { who: 'cap', text: 'Somewhere over the city Mr. Tally\'s ledger lay open at my name, and the ink was drying on Sunday.' }], () => {
      if (nell) nell.pose = t => P.idle(t);
      flag('debrief'); S.done = true; endCard();
    });
  }
  function endCard() {
    const st = pl.stats, side = [F.rosa_done, F.tommy_done].filter(Boolean).length, ious = IOUS.filter((q, j) => F['iou_' + j]).length;
    U.openMenu('<div class="card"><div class="tag">PART TWO &middot; THE LONG NIGHT</div><h2 style="margin-top:8px">END OF SATURDAY</h2><p>Sixty crates in a crypt. Sixty-one names on a list. Sunday is next.</p>' +
      '<table><tr><td>TIME</td><td>' + Math.floor(S.time / 60) + ' min ' + ('0' + Math.floor(S.time % 60)).slice(-2) + ' s</td></tr><tr><td>PATH</td><td>' + SC.PATHS[pl.path].name + '</td></tr>' +
      '<tr><td>THE WORD</td><td>' + (F.paid ? 'Bought from Ida' : 'Overheard from Tommy') + '</td></tr><tr><td>WHAT YOU KNOW</td><td>' + pl.echoes + ' of ' + CLUES.length + '</td></tr>' +
      '<tr><td>SIDE JOBS</td><td>' + side + ' of 2</td></tr><tr><td>IOUS</td><td>' + ious + ' of ' + IOUS.length + '</td></tr><tr><td>HOLLOWS PUT DOWN</td><td>' + st.kills + '</td></tr><tr><td>CHALLENGE</td><td>' + SC.diff().name + '</td></tr></table>' +
      '<p class="sub">Sunday, the lock and the bridge, is the next part to be built. You can keep walking Canal Street to finish what\'s left.</p>' +
      '<div class="row"><div class="mbtn y" data-go="k">KEEP WALKING</div><div class="mbtn s" data-go="t">TITLE</div></div></div>',
      { k: () => { U.closeMenu(); pl.control = true; objective(); }, t: () => { U.closeMenu(); S.title(); } });
    U.freeze = true;
  }

  /* ---------- set up, the title, new game, load ---------- */
  S.pauseNote = () => [F.rosa_met ? 'ABE\'S HAT: ' + (F.rosa_done ? 'RETURNED' : F.hat ? 'TAKE IT TO ROSA' : 'IN THE CHAPEL') : '', F.list ? 'TOMMY: ' + (F.tommy_done ? 'GONE HOME' : 'AT THE BAKERY') : ''].filter(Boolean).join(' &middot; ');
  S.init = function () {
    SC.after = after; SC.flags = F;
    clerk = S.clerk = SC.makeHumanoid('clerk'); G.scene.add(clerk.group); clerk.group.visible = false;
    W.dyn0 = true;
    SC.on('dead', () => after(1.7, () => U.dead(S.load)));
    SC.on('dazed', () => { if (!F.tutFinish) { F.tutFinish = 1; U.toast('WIDE OPEN. GET CLOSE AND HIT *INTERACT* TO FINISH IT.', 4); } });
    SC.on('secondchance', () => after(1.4, () => U.toast('*SECOND CHANCE* SPENT. A CROSSING GIVES IT BACK.', 3.5)));
    pl.model.setGlow(0xf6f2e6, '#f6f2e6');
  };
  S.title = function () {
    SC.state = 'title'; U.showHud(false); SC.clearEnemies(); clerk.group.visible = false; S.scene = false; S.dawn = false; fade(false);
    G.setTime('night'); enter('canal', 'start'); pl.control = false; pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 6; pl.place(-12.2, 0, 11.2, PI); pl.model.group.visible = false;
    cam.move(v3(-7.6, 1.8, 13.6), v3(0.5, 7.2, -16), v3(-5.6, 2.2, 12.4), v3(0.5, 7.8, -16), 40, 46);
    U.title(S.hasSave(), S.newGame, S.load, { tag: 'PART TWO &middot; THE LONG NIGHT', other: { label: 'PART ONE: DEAD ON ARRIVAL', go: () => SC.switchPart(1) } });
  };
  function reset() {
    timers.length = 0; SC.clearEnemies(); S.enc = null; S.scene = false; S.dawn = false; S.done = false; S.tail = null; S.tp = null; S.music = null; S.moving = false;
    Object.keys(pl.stats).forEach(k => { pl.stats[k] = 0; }); U.boss(null); cam.lock = null; SC.combat.passive = false; U.radioStop && U.radioStop();
  }
  S.newGame = function () {
    reset(); Object.keys(SC.up).forEach(k => { SC.up[k] = 0; });
    F = SC.flags = {}; S.time = 0; S.cp = { area: 'canal', at: 'cross' }; pl.rank = 1; pl.echoes = 0; pl.chance = 1; pl.scrip = 40;
    // Part One, finished on this device, comes with you: the path, what Tally sold you, the scrip, how it went with Nell
    const one = read(ONE), done = one && one.flags && one.flags.boss;
    if (done) { pl.setPath(one.path || 'ember'); Object.keys(SC.up).forEach(k => { SC.up[k] = (one.up && one.up[k]) || 0; }); pl.scrip = Math.max(40, one.scrip || 0); pl.rank = one.rank || 1;
      ['nell_mood', 'clue_runner', 'ruth_done', 'tommy_aunt'].forEach(k => { if (one.flags[k]) F[k] = one.flags[k]; }); F.carried = 1; }
    pl.hp = pl.maxHp(); pl.meter = 34; SC.state = 'play';
    const go = () => { pl.control = false; U.showHud(false); dawn(); if (done) after(1.2, () => U.toast('CARRIED OVER FROM PART ONE: YOUR PATH, TALLY\'S UPGRADES, YOUR SCRIP.', 4)); };
    if (pl.path) go(); else { pl.path = null; U.choosePath(pick => { pl.setPath(pick); go(); }, null, 'HOW WILL YOU COLLECT?'); }
  };
  S.load = function () {
    const d = read(SAVE); if (!d || d.v !== 1 || !d.flags || !d.flags.arrived) { S.newGame(); return; }
    reset(); SC.state = 'play'; F = SC.flags = d.flags; S.cp = d.cp || { area: 'canal', at: 'cross' }; S.time = d.time || 0;
    Object.keys(SC.up).forEach(k => { SC.up[k] = (d.up && d.up[k]) || 0; }); pl.scrip = d.scrip || 0; if (d.stats) Object.assign(pl.stats, d.stats);
    pl.rank = d.rank || 1; pl.echoes = CLUES.filter(c => F['c_' + c.id]).length; pl.setPath(d.path || 'ember'); pl.hp = pl.maxHp(); pl.chance = 1; pl.meter = 68; pl.inv = 0; pl.revived = false; pl.faceOverride = null;
    G.setTime('night'); enter(S.cp.area, S.cp.at); pl.control = true; U.showHud(true); SC.emit('letterbox', false);
    pl.model.setSatchel(!!F.met_nell && !F.opened); document.getElementById('toast').classList.remove('on');
    if (W.areaId === 'chapel' && !F.e_crypt) S.music = F.list ? null : 'hymn';
    objective();
  };

  /* ---------- every frame ---------- */
  S.update = function (dt, rdt) {
    for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= rdt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
    if (SC.state !== 'play') return;
    if (pl.control) S.time += rdt;
    updateEnc(dt); exits();
    // the music: the hymn through the vestry wall, a warmer street in the market
    if (W.areaId === 'chapel') S.music = !F.list && !F.e_crypt && !S.enc ? 'hymn' : null; else if (W.areaId === 'market') S.music = pl.pos.z > -58.4 ? 'bar' : null; else S.music = null;
    if (W.areaId === 'chapel' && F.list && !F.e_crypt && !S.enc && pl.pos.y < 1 && pl.onGround && pl.control && !U.blocking() && !S.armed) { S.armed = true; after(1.5, () => { S.armed = false; if (!F.e_crypt && !S.enc && W.areaId === 'chapel' && pl.pos.y < 1) startEnc('crypt'); }); }
    S.ot = (S.ot || 0) + rdt; if (S.ot > 0.5) { S.ot = 0; if (!S.scene && !U.blocking()) objective(); }
  };
})();
