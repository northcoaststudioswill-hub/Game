/* FLOW: how a game ends and moves on: winning, losing, lives, a time limit, portals and levels.

     "flow": { "win": "quests", "lives": 3, "timer": 180, "survive": false, "winText": "...", "loseText": "..." }
     "levels": [{ "id": "cave", "title": "The cave", "spawn": [x, y, z], "things": [...] }, ...]
     { "type": "portal", "at": [x, y, z], "to": "cave" | "world" | [x, y, z] | "next" | "end", "label": "Into the cave" }

   win: "quests" (every quest done; the default when there are quests), "quest:id", "missions", "event:name" (a game's
   own gb.emit), "none". A portal with "to": "end" wins too. Winning shows a card with the time, coins, deaths and
   quests done, and Keep exploring, Next level (when there is one) and Play again.
   lives: how many times she can fall before the game is over (0 = no limit); shown in the corner. A timer counts down
   in the corner: at zero the game is lost, or won with "survive": true. Game over: Try again (back at the checkpoint
   with full lives) or Start over.
   Portals: a glowing arch. Walking in fades the screen and takes her to a place ([x, y, z]), to another level of the
   game file, back to the world ("world"), or to the next level in the list ("next"). A level replaces the world's things
   with its own while she is there (the game file is not changed); the way back puts the world back and her beside the
   portal she took. The level she is in is kept in saves.
   Off unless "modules": { "flow": true }. kit.flow() -> { level, lives, timeLeft, won, lost, stats },
   kit.gotoLevel(id), kit.win(why), kit.lose(why). Events: 'gameWon', 'gameLost', 'levelEnter' (id). */
GB.module('flow', { needs: ['ui', 'hero', 'character', 'level', 'render', 'motion', 'camera'], uses: ['quests', 'missions', 'health', 'economy', 'hud', 'sound'], on: false }, (gb) => {
  const game = gb.game, T = THREE;
  const CFG = Object.assign({ win: (game.quests || []).length ? 'quests' : 'none', lives: 0, timer: 0, survive: false, winText: '', loseText: '' }, gb.config.flow || {});
  const LEVELS = (game.levels || []).filter((l) => l && l.id);
  const F = { level: 'world', lives: CFG.lives, timeLeft: CFG.timer, won: false, lost: false, deaths: 0, defeated: 0, start: 0, back: null, busy: 0 };
  const hero = () => gb.hero.hero;
  // ---- the corner counters
  const show = () => {
    if (!gb.kit.hudCounter) return;
    if (CFG.lives) gb.kit.hudCounter('lives', 'Lives', F.lives);
    if (CFG.timer) { const s = Math.max(0, Math.ceil(F.timeLeft)); gb.kit.hudCounter('timer', 'Time', Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); }
  };
  // ---- the end cards
  const css = document.createElement('style');
  css.textContent = '#gbFlow{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(10,14,20,.55);font:15px system-ui,sans-serif;color:#eef1f4}' +
    '#gbFlow .card{background:#1d242c;border-radius:16px;padding:22px 20px;width:min(340px,calc(100vw - 32px));text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4)}' +
    '#gbFlow h1{margin:0 0 6px;font-size:26px}#gbFlow p{margin:0 0 12px;color:#c4ccd4}#gbFlow table{margin:0 auto 14px;border-collapse:collapse}#gbFlow td{padding:3px 10px;text-align:left}#gbFlow td+td{text-align:right;font-weight:600}' +
    '#gbFlow button{display:block;width:100%;margin:8px 0 0;padding:13px;border:0;border-radius:10px;background:#2c3641;color:#eef1f4;font:600 16px system-ui,sans-serif}#gbFlow button.main{background:#ffb020;color:#111}' +
    '#gbFade{position:fixed;inset:0;z-index:59;background:#000;opacity:0;pointer-events:none;transition:opacity .35s}';
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'gbFlow'; document.body.appendChild(box);
  const fade = document.createElement('div'); fade.id = 'gbFade'; document.body.appendChild(fade);
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function stats() {
    const q = gb.kit.quests ? gb.kit.quests() : [], t = Math.round(gb.time.t - F.start);
    return { time: Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'), coins: gb.kit.money ? gb.kit.money() : null, deaths: F.deaths, defeated: F.defeated, quests: q.length ? q.filter((x) => x.state === 'done').length + ' of ' + q.length : null };
  }
  function card(title, text, buttons) {
    const S = stats(), rows = [['Time', S.time], ['Coins', S.coins], ['Foes beaten', S.defeated || null], ['Falls', S.deaths], ['Quests', S.quests]].filter((r) => r[1] !== null && r[1] !== undefined);
    box.innerHTML = '<div class="card"><h1>' + esc(title) + '</h1>' + (text ? '<p>' + esc(text) + '</p>' : '') + '<table>' + rows.map((r) => '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>').join('') + '</table>' +
      buttons.map((b, i) => '<button type="button" data-i="' + i + '" class="' + (i ? '' : 'main') + '">' + esc(b[0]) + '</button>').join('') + '</div>';
    box.style.display = 'flex'; gb.freeze('flow');
    const btns = box.querySelectorAll('button');
    btns.forEach((el) => gb.ui.tap(el, () => { const b = buttons[+el.dataset.i]; close(); b[1](); }));
    if (btns[0]) btns[0].focus();
  }
  function close() { box.style.display = 'none'; gb.freeze('flow', false); }
  addEventListener('keydown', (e) => { if (box.style.display === 'flex' && (e.key === 'Enter' || e.key === ' ')) { const b = box.querySelector('button.main'); if (b) { e.preventDefault(); b.click(); } } });
  const nextLevel = () => { const i = LEVELS.findIndex((l) => l.id === F.level); return LEVELS[i + 1] || null; };
  function win(why) {
    if (F.won || F.lost) return;
    F.won = true; gb.emit('gameWon', why || '');
    if (gb.sound && gb.sound.sfx) try { gb.sound.sfx('chime', 1); } catch (err) { /* no such sound */ }
    const nx = nextLevel(), B = [];
    if (nx) B.push(['Next: ' + (nx.title || nx.id), () => { F.won = false; gotoLevel(nx.id); }]);
    B.push(['Keep exploring', () => {}], ['Play again', () => location.reload()]);
    card(CFG.winTitle || 'You did it!', CFG.winText || (game.title ? game.title + ', finished.' : ''), B);
  }
  function lose(why) {
    if (F.won || F.lost) return;
    F.lost = true; gb.emit('gameLost', why || '');
    card(CFG.loseTitle || (why === 'time' ? 'Out of time' : 'Game over'), CFG.loseText || '', [['Try again', () => retry()], ['Start over', () => location.reload()]]);
  }
  function retry() {
    F.lost = false; F.lives = CFG.lives; F.timeLeft = CFG.timer;
    const h = hero();
    if (gb.health) { const H = gb.health.hp(h); if (H.dead) gb.health.revive(h); else gb.kit.heal && gb.kit.heal(h, 1e6); }
    const R = gb.missions && gb.missions.SAVE.respawn;
    if (R) gb.motion.teleport(h, R[0], R[1], R[2]);
    show();
  }
  // ---- what counts
  gb.on('died', (c) => {
    if (c === hero()) {
      F.deaths++;
      if (CFG.lives) { F.lives = Math.max(0, F.lives - 1); show(); if (!F.lives) setTimeout(() => lose('lives'), 900); }
    } else if (c && c.enemy) F.defeated++;
  });
  const allDone = (list) => list.length > 0 && list.every((x) => x.state === 'done');
  gb.on('questDone', (id) => {
    if (CFG.win === 'quests' && gb.kit.quests && allDone(gb.kit.quests())) setTimeout(() => win('quests'), 1200);
    if (CFG.win === 'quest:' + id) setTimeout(() => win(id), 1200);
  });
  gb.on('missionDone', () => { if (CFG.win === 'missions' && gb.missions && allDone(Object.values(gb.missions.MISSIONS.all))) setTimeout(() => win('missions'), 1200); });
  if (/^event:/.test(CFG.win)) gb.on(CFG.win.slice(6), () => win(CFG.win));
  gb.phase('react', (dt) => {
    if (F.won || F.lost || !CFG.timer) return;
    const before = Math.ceil(F.timeLeft); F.timeLeft -= dt;
    if (Math.ceil(F.timeLeft) !== before) show();
    if (F.timeLeft <= 0) { F.timeLeft = 0; if (CFG.survive) win('survived'); else lose('time'); }
  });
  // ---- portals
  const PORTALS = [], V3 = new T.Vector3();
  const arch = new T.TorusGeometry(1.25, 0.16, 8, 24, Math.PI), glowM = new T.MeshBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false });
  function portal(s) {
    const a = s.at || [0, 0, 0], g = new T.Group(), col = new T.Color(s.color || '#5ab0ff');
    const stone = new T.MeshLambertMaterial({ color: 0x8a8f96 }), rim = new T.Mesh(arch, new T.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.6 }));
    rim.position.y = 1.4; g.add(rim);
    for (const x of [-1.25, 1.25]) { const post = new T.Mesh(new T.BoxGeometry(0.32, 1.45, 0.32), stone); post.position.set(x, 0.72, 0); g.add(post); }
    const veil = new T.Mesh(new T.CircleGeometry(1.1, 24), glowM.clone()); veil.material.color = col; veil.position.y = 1.4; veil.scale.y = 1.25; g.add(veil);
    const y = a.length === 2 ? gb.level.base(a[0], a[1]) : a[1], z = a.length === 2 ? a[1] : a[2];
    g.position.set(a[0], y, z); g.rotation.y = s.yaw || 0; gb.render.scene.add(g);
    const P = { s, g, veil, x: a[0], y, z, cool: 0 };
    if (s.label) P.label = s.label;
    PORTALS.push(P);
    return P;
  }
  gb.thing('portal', { label: 'Portal', place: (s) => portal(s), remove: (P) => { PORTALS.splice(PORTALS.indexOf(P), 1); gb.render.dispose(P.g); if (P.tag) P.tag.remove(); } });
  gb.phase('react', (dt, t) => {
    const h = hero(); if (!h || !h.state || F.busy) return;
    for (const P of PORTALS) {
      P.veil.material.opacity = 0.35 + Math.sin(t * 3) * 0.12; P.veil.rotation.z = t * 0.4;
      if (P.cool > 0) { P.cool -= dt; continue; }
      const p = h.state.pos;
      if (Math.hypot(p.x - P.x, p.z - P.z) < 1.1 && Math.abs(p.y - P.y) < 2) { P.cool = 2; use(P); break; }
    }
  });
  gb.phase('ui', () => {
    const h = hero(); if (!h || !h.state || !gb.ui.label) return;
    for (const P of PORTALS) {
      if (!P.label) continue;
      if (!P.tag) P.tag = gb.ui.label(P.label, 'font:600 13px system-ui,sans-serif;color:#fff;background:rgba(20,24,29,.6);padding:3px 8px;border-radius:8px;pointer-events:none');
      if (Math.hypot(h.state.pos.x - P.x, h.state.pos.z - P.z) < 12) P.tag.at(V3.set(P.x, P.y + 3.1, P.z), gb.render.camera); else P.tag.hide();
    }
  });
  function travel(fn) {   // fade out, do it, fade in
    F.busy = 1; fade.style.opacity = '1';
    setTimeout(() => { try { fn(); } finally { setTimeout(() => { fade.style.opacity = '0'; F.busy = 0; }, 120); } }, 360);
  }
  function arrive(x, y, z, yaw) {
    const h = hero(); gb.motion.teleport(h, x, y, z); if (yaw !== undefined) { h.state.yaw = yaw; gb.camera.cam.yaw = yaw + Math.PI; }
    for (const P of PORTALS) if (Math.hypot(P.x - x, P.z - z) < 3) P.cool = 1.5;   // not straight back through the one she arrives at
    if (gb.missions) gb.missions.SAVE.respawn = [x, y, z, yaw || 0];
  }
  function use(P) {
    const to = P.s.to;
    if (to === 'end') return win('portal');
    if (Array.isArray(to)) return travel(() => arrive(to[0], to.length === 2 ? gb.level.base(to[0], to[1]) : to[1], to.length === 2 ? to[1] : to[2]));
    const id = to === 'next' ? (nextLevel() || {}).id : to;
    if (!id) return;
    F.back = F.level === 'world' && id !== 'world' ? [P.x + Math.sin(P.s.yaw || 0) * 2.2, P.y, P.z + Math.cos(P.s.yaw || 0) * 2.2] : F.back;
    travel(() => switchTo(id));
  }
  // ---- levels: swap the world's things for a level's (the game file stays as written)
  const LEVEL_PLACED = [];
  function clearAll() {
    for (const r of gb.placed()) {
      const j = game.things.indexOf(r.spec);
      gb.unplace(r.spec);
      if (j >= 0) game.things.splice(j, 0, r.spec);   // unplace takes it out of the game file: put it back
    }
    LEVEL_PLACED.length = 0;
  }
  function switchTo(id) {
    const L = id === 'world' ? null : LEVELS.find((l) => l.id === id);
    if (id !== 'world' && !L) return false;
    clearAll();
    const list = L ? L.things || [] : game.things.slice();
    for (const s of list) { try { gb.place(s); } catch (err) { console.error('flow: could not place', s, err); } }
    gb.emit('placed');
    F.level = id;
    if (L) { const sp = L.spawn || [0, 0, 0]; arrive(sp[0], sp.length === 2 ? gb.level.base(sp[0], sp[1]) + 0.1 : sp[1], sp.length === 2 ? sp[1] : sp[2], L.yaw); }
    else { const b = F.back || game.spawn || [0, 1, 0]; arrive(b[0], b[1] + 0.1, b[2]); }
    if (gb.missions) gb.missions.SAVE.data.flowLevel = id;
    if (L && L.title) gb.ui.toast(L.title);
    gb.emit('levelEnter', id);
    return true;
  }
  function gotoLevel(id) { travel(() => switchTo(id)); return LEVELS.some((l) => l.id === id) || id === 'world'; }
  gb.on('load', (s) => { const id = s && s.data && s.data.flowLevel; if (id && id !== F.level) { const pos = s.pos; switchTo(id); gb.motion.teleport(hero(), pos[0], pos[1], pos[2]); } });
  gb.on('started', () => { F.start = gb.time.t; });
  setTimeout(show, 0);
  return { F, LEVELS, PORTALS, win, lose, switchTo,
    kit: {
      flow: () => ({ level: F.level, lives: F.lives, timeLeft: Math.round(F.timeLeft), won: F.won, lost: F.lost, stats: stats() }),
      gotoLevel: (id) => gotoLevel(id), win: (why) => win(why), lose: (why) => lose(why), levels: () => LEVELS.map((l) => l.id)
    } };
});
