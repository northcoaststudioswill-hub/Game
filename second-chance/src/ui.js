'use strict';
/* SECOND CHANCE - ui: HUD, illustrated dialogue panels, story pages, menus. All drawn like a comic. */
(function () {
  const U = SC.ui = { freeze: false, dlg: null, pg: null, menuOpen: false };
  const $ = id => document.getElementById(id), G = SC.gfx;
  const SPEAK = {
    hero: { name: 'DEZ', kind: 'hero', bg: 0x2a2a70, cls: '' },
    clerk: { name: 'MR. TALLY', kind: 'clerk', bg: 0x3a3f5c, cls: 'pale' },
    voss: { name: 'DEACON VOSS', kind: 'boss', bg: 0x8a1f24, cls: 'dark' },
    mercy: { name: 'MOTHER MERCY', kind: 'mercy', bg: 0x2a0d1c, cls: 'dark' },
    ruth: { name: 'RUTH OKAFOR', kind: 'ruth', bg: 0x1a2a4a, cls: 'pale' },
    nell: { name: 'NELL &middot; DISPATCH', kind: 'nell', bg: 0x3f5a34, cls: '' },
    otis: { name: 'OTIS GREER', kind: 'otis', bg: 0x4a2a1a, cls: '' },
    josie: { name: 'JOSIE', kind: 'josie', bg: 0x2a0d1c, cls: 'dark' },
    runner: { name: 'THE RUNNER', kind: 'runner', bg: 0x6a3418, cls: 'pale' },
    mags: { name: 'MAGS', kind: 'mags', bg: 0x5c4470, cls: '' },
    cap: { cls: 'cap' }
  };
  const pics = {};
  U.pic = function (who, face) {
    const p = SC.player.path ? SC.PATHS[SC.player.path] : null, key = who + (face || '') + (who === 'hero' && p ? p.id : '');
    return pics[key] || (pics[key] = SC.portrait(SPEAK[who].kind, face || 'neutral', SPEAK[who].bg, who === 'hero' && p ? [p.color, p.css] : null));
  };
  U.blocking = () => !!(U.dlg || U.pg || U.menuOpen || U.cineOn);
  /* The script was lettered in capitals, comic fashion. Narration is set in sentence case now: anything written all in
     capitals is put back into ordinary case here, names kept, so nothing in the story files had to be retyped. */
  const NAMES = ['Halloran Alley', 'Halloran', 'Hall of Justice', 'Dez', 'Calloway', 'Voss', 'Deacon', 'Otis', 'Nell', 'Tally', 'Mother Mercy', 'Mercy', 'Josie', 'Josephine', 'Ruth', 'Ezra', 'Mags', 'Lethe', 'Meridian', 'Ferry Street', 'Ferry Landing', 'Halloran Alley', 'Salt Lane', 'Gantry Wharf',
    'Hollows', 'Hollow', 'Kestrel', 'Long Night', 'Canal Street', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Parish', 'Szabo', 'Okafor', 'Second Chance', 'Pyre', 'Shadowstep', 'Grave Chain', 'Brother Cask', 'Cask', 'Greer', 'Calder', 'Rise', 'Owl Diner', 'Lock 4', 'Shepherd', 'Almoner', 'Ida Krupa', 'Krupa', 'Big Saul', 'Saul', 'Bell Lane', 'Nicky', 'Rosa', 'Tommy', 'Pruitt', 'Hask', 'Walter Ames', 'Ames', 'Rourke', 'Brother Cole', 'Cole', 'Feld', 'Bloom', 'Petrakis', 'Amos', 'Varga', 'Hollis', 'Ashgrove', 'Castellano', 'Teddy', 'Holloway', 'Abernethy', 'Iggy Marsh', 'Iggy', 'Nicky Lark', 'Lark', 'Davey'].map(n => [new RegExp('\\b' + n.toLowerCase() + '\\b', 'gi'), n]);
  const voice = U.voice = t => {
    if (typeof t !== 'string' || /[a-z]/.test(t.replace(/<[^>]*>|\{[^}]*\}|&[a-z]+;/g, ''))) return t;
    let s = t.toLowerCase().replace(/(^[\s"'*(]*|[.!?]["')*]*\s+["'*(]*)([a-z])/g, (m, a, b) => a + b.toUpperCase());
    NAMES.forEach(n => { s = s.replace(n[0], n[1]); });
    return s.replace(/\bi\b/g, 'I').replace(/\bmr\./g, 'Mr.').replace(/\biou(s?)\b/g, 'IOU$1').replace(/\b(\d+) ?(pm|am)\b/g, (m, a, b) => a + ' ' + b.toUpperCase()).replace(/\bii\b/g, 'II');
  };
  // a name in title case, for a line that is otherwise sentence case: THE LONG ODDS -> The Long Odds
  U.titled = t => t.toLowerCase().replace(/\b([a-z])([a-z']*)/g, (m, a, b, i) => (i > 0 && /^(and|the|or|of|a|in)$/.test(a + b)) ? a + b : a.toUpperCase() + b);
  const fmt = t => voice(t).replace(/\*([^*]+)\*/g, '<b>$1</b>'), plain = t => voice(t).replace(/\*/g, '');

  U.init = function () {
    $('dlgCh').addEventListener('pointerdown', e => { const b = e.target.closest('.ch'); if (!b) return; e.stopPropagation(); SC.audio.unlock(); U.pick(+b.dataset.k); });
    window.addEventListener('keydown', e => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (m && U.dlg && U.dlg.choosing && document.querySelector('#dlgCh .ch[data-k="' + (+m[1] - 1) + '"]')) U.pick(+m[1] - 1); });
    $('caseBtn').addEventListener('pointerdown', e => { e.stopPropagation(); SC.audio.unlock(); if (!U.blocking() && SC.state === 'play' && SC.player.control && !SC.combat.active) SC.story.openBoard(); });
    $('whoPic').src = U.pic('hero', 'neutral');
    $('pause').addEventListener('pointerdown', e => { e.stopPropagation(); SC.audio.unlock(); if (!U.blocking()) U.pause(); });
    $('rotate').addEventListener('pointerdown', e => { e.stopPropagation(); $('rotate').classList.remove('want'); U.noRotate = true; });
    /* a mouse acts on the press; a finger acts on lifting, and only if it didn't move, so a swipe that scrolls a menu
       never presses the button it started on */
    const actOn = b => { SC.audio.unlock(); SC.audio.sfx('ui'); const fn = U.menuFns && U.menuFns[b.dataset.go]; if (fn) fn(b); };
    let tp = null;
    $('menu').addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-go]'); if (!b) return; e.stopPropagation();
      if (e.pointerType === 'mouse') { actOn(b); return; }
      SC.audio.unlock(); tp = { b, x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    $('menu').addEventListener('pointermove', e => { if (tp && e.pointerId === tp.id && Math.hypot(e.clientX - tp.x, e.clientY - tp.y) > 12) tp = null; });
    $('menu').addEventListener('pointercancel', () => { tp = null; });
    $('menu').addEventListener('scroll', () => { tp = null; }, true);
    window.addEventListener('pointerup', e => {
      const t = tp; tp = null; if (!t || e.pointerId !== t.id || !t.b.isConnected) return;
      const under = document.elementFromPoint(e.clientX, e.clientY), b = under && under.closest('[data-go]'); if (b !== t.b) return;
      e.stopPropagation(); actOn(b);
    });
    SC.on('flash', col => { const f = $('flash'); f.style.transition = 'none'; f.style.background = col; f.style.opacity = 0.5; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; }); });
    SC.on('speedlines', t => { $('lines').style.opacity = 0.8; clearTimeout(U._sl); U._sl = setTimeout(() => { $('lines').style.opacity = 0; }, t * 1000); });
    SC.on('letterbox', on => { $('bars').classList.toggle('on', !!on); $('hud').classList.toggle('cine', !!on); });
    SC.on('nometer', () => { const b = $('mBar'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); });
    SC.on('path', id => { const p = SC.PATHS[id]; document.documentElement.style.setProperty('--path', p.css); document.documentElement.style.setProperty('--hot', p.cssHot); $('whoPic').src = U.pic('hero', 'neutral'); });
    SC.on('device', () => U.hints());
    SC.on('pad', (on, gp) => {
      if (on) { U.toast('CONTROLLER CONNECTED. PRESS ANY BUTTON TO USE IT.', 3); return; }
      U.toast('CONTROLLER DISCONNECTED.', 3); if (SC.state === 'play' && !U.blocking()) U.pause();
    });
    U.resize(); U.hints();
  };
  U.resize = function () {
    const c = $('lines'), w = c.width = Math.round(window.innerWidth / 2), h = c.height = Math.round(window.innerHeight / 2), g = c.getContext('2d'), rnd = SC.seeded(5);
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; const R = Math.hypot(w, h) / 2;
    for (let i = 0; i < 90; i++) { const a = rnd() * Math.PI * 2, r0 = R * (0.5 + rnd() * 0.3), wd = 0.006 + rnd() * 0.02;
      g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0); g.lineTo(w / 2 + Math.cos(a - wd) * R * 1.1, h / 2 + Math.sin(a - wd) * R * 1.1); g.lineTo(w / 2 + Math.cos(a + wd) * R * 1.1, h / 2 + Math.sin(a + wd) * R * 1.1); g.fill(); }
    if (!U.noRotate) { $('rotate').classList.add('want'); clearTimeout(U._rt); U._rt = setTimeout(() => $('rotate').classList.remove('want'), 7000); }
  };

  /* ---------- dialogue ---------- */
  /* one conversation at a time: a second one that comes due in the middle of a first waits for it to end (it used to take
     its place, and the first never got to finish what it had started). Anything still waiting when the place changes is dropped. */
  const waiting = [];
  U.say = function (lines, done) { if (U.dlg) { waiting.push({ lines, done, at: SC.world.areaRoot, st: SC.story }); return; } $('chapter').classList.remove('on'); $('placeCap').classList.remove('on'); U.dlg = { lines, i: -1, done, n: 0, full: false }; $('dlg').classList.remove('hide'); nextLine(); };
  function nextLine() {
    const d = U.dlg; d.i++;
    if (d.i >= d.lines.length) { $('dlg').classList.add('hide'); U.dlg = null; SC.input.reset(); if (d.done) d.done(); return; }
    const l = d.lines[d.i], s = SPEAK[l.who || 'cap'], el = $('dlg');
    U.met(l.who);
    el.className = s.cls; d.n = 0; d.full = false; d.text = plain(l.text);
    if (s.kind) { $('dlgPic').src = U.pic(l.who, l.face); $('dlgNm').innerHTML = s.name; }
    $('dlgTx').textContent = ''; if (l.fn) l.fn();
    const ch = $('dlgCh'); ch.innerHTML = ''; ch.classList.add('hide'); d.choosing = false;
    if (l.choices) {
      d.choosing = true; d.full = true; $('dlgTx').innerHTML = fmt(l.text);
      l.choices.forEach((c, k) => { const ok = !c.when || c.when(), b = document.createElement('div'); b.className = 'ch' + (ok ? '' : ' off'); b.innerHTML = '<kbd>' + (k + 1) + '</kbd>' + (c.tone ? '<i class="tone ' + c.tone + '">' + (c.tone === 'teddy' ? 'TEDDY' : c.tone === 'smart' ? 'SMART' : 'STRAIGHT') + '</i>' : '') + fmt(c.label); b.dataset.k = k; ch.appendChild(b); });
      ch.classList.remove('hide'); U.focKey = null; if (SC.input.device !== 'touch') refocus();
    }
  }
  /* a reply picked in a conversation: its own lines go in next, then the talk carries on */
  U.pick = function (k) {
    const d = U.dlg; if (!d || !d.choosing) return false; const c = d.lines[d.i].choices[k]; if (!c || (c.when && !c.when())) { SC.audio.sfx('deny'); return false; }
    d.choosing = false; $('dlgCh').classList.add('hide'); setFocus(null); SC.audio.sfx('ui'); if (c.tone) { const st = SC.player.stats; st[c.tone] = (st[c.tone] || 0) + 1; } if (c.fn) c.fn();
    const add = typeof c.lines === 'function' ? c.lines() : (c.lines || []);
    d.lines.splice(d.i + 1, 0, ...add); nextLine(); return true;
  };
  U.tap = function () {
    if (U.menuOpen) return;
    if (U.cineOn && !U.dlg && !U.pg) { SC.cine.tap(); return; }
    if (U.pg) { pageNext(); return; }
    const d = U.dlg; if (!d || d.choosing) return;
    if (!d.full) { d.full = true; $('dlgTx').innerHTML = fmt(d.lines[d.i].text); } else { SC.audio.sfx('ui'); nextLine(); }
  };
  /* ---------- a cursor for people without a pointer: every menu, every reply, the case board ---------- */
  const focusables = () => U.menuOpen ? Array.from(document.querySelectorAll('#menu [data-go]')).filter(e => !e.classList.contains('off') && !e.classList.contains('no') && e.getBoundingClientRect().width > 0)
    : (U.dlg && U.dlg.choosing) ? Array.from(document.querySelectorAll('#dlgCh .ch')).filter(e => !e.classList.contains('off')) : [];
  const fkey = e => e.dataset.go !== undefined ? 'g:' + e.dataset.go : 'k:' + e.dataset.k;
  function setFocus(el, quiet) {
    document.querySelectorAll('.foc').forEach(e => e.classList.remove('foc')); U.focEl = el || null; if (!el) return;
    el.classList.add('foc'); U.focKey = fkey(el); if (el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* old browser */ } }
    if (!quiet) SC.audio.sfx('blip');
  }
  /* put the cursor back where it was after a menu redraws itself, or on the main button of a new one */
  function refocus() {
    const L = focusables(); if (!L.length) { U.focEl = null; return; }
    setFocus(L.find(e => fkey(e) === U.focKey) || L.find(e => e.classList.contains('cd')) || L.find(e => e.classList.contains('pf')) || L.find(e => e.classList.contains('y') && !e.classList.contains('choice')) || L[0], true);
  }
  U.nav = function (dx, dy) {
    // a page that scrolls (How to Play): up and down on the d-pad or stick scroll it
    const sc = U.menuOpen && document.querySelector('#menu .howto .grid'); if (sc && dy && sc.scrollHeight > sc.clientHeight + 2) { sc.scrollBy({ top: dy * sc.clientHeight * 0.6, behavior: 'smooth' }); return; }
    // a page of notes with nothing in it to choose (the notebook, WHO'S WHO, CASES): up and down turn it until it ends, then move on to the buttons
    if (dy && U.menuOpen) for (const e of document.querySelectorAll('#menu .cols, #menu .ppl')) { const room = e.scrollHeight - e.clientHeight; if (room > 2 && !e.querySelector('[data-go]') && (dy > 0 ? e.scrollTop < room - 2 : e.scrollTop > 2)) { e.scrollBy({ top: dy * e.clientHeight * 0.6, behavior: 'smooth' }); return; } }
    const L = focusables(); if (!L.length) return;
    const cur = U.focEl && L.indexOf(U.focEl) >= 0 ? U.focEl : null; if (!cur) { setFocus(L[0]); return; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
    for (const e of L) { if (e === cur) continue; const r = e.getBoundingClientRect(), ex = r.left + r.width / 2 - ax, ey = r.top + r.height / 2 - ay, along = ex * dx + ey * dy, across = Math.abs(ex * dy) + Math.abs(ey * dx);
      if (along < 4) continue; const sc = along + across * 2.4; if (sc < bs) { bs = sc; best = e; } }
    if (best) setFocus(best);
  };
  U.confirm = function () {
    if (U.menuOpen) { const el = U.focEl && document.body.contains(U.focEl) ? U.focEl : null; if (!el) { refocus(); return; } SC.audio.sfx('ui'); const fn = U.menuFns && U.menuFns[el.dataset.go]; if (fn) fn(el); return; }
    if (U.dlg && U.dlg.choosing) { if (U.focEl && document.body.contains(U.focEl)) U.pick(+U.focEl.dataset.k); else refocus(); return; }
    U.tap();
  };
  /* the way out of whatever is open: its BACK, CLOSE, RESUME or GO ON */
  U.back = function () {
    if (U.menuOpen && U.paused && !U._pauseBack && U.menuFns && U.menuFns.tt && document.querySelector('#menu [data-go="r"]')) { SC.audio.sfx('ui'); U.unpause(); return; }   // B on the pause page resumes (its 'b' is the notebook)
    if (U.menuOpen && U.menuFns) { const k = ['x', 'b', 'r'].find(q => U.menuFns[q] && document.querySelector('#menu [data-go="' + q + '"]')); if (k && !U.noBack) { SC.audio.sfx('ui'); U.menuFns[k](); } else if (!k && U.menuFns.pm) { SC.audio.sfx('ui'); U.menuFns.pm(); } return; }
    if (U.cineOn && !U.dlg && !U.pg) { SC.cine.skip(); return; }
    // a choice with a way out ("Not tonight."): B or ESC takes it; a choice without one has to be made
    if (U.dlg && U.dlg.choosing) { const k = U.dlg.lines[U.dlg.i].choices.findIndex(c => c.back && (!c.when || c.when())); if (k >= 0) U.pick(k); return; }
    if (U.dlg) U.tap(); else if (U.pg) U.tap();
  };
  /* the shoulder buttons in a page with tabs (the notebook): the next tab along, or the one before */
  U.tab = function (d) {
    const M = $('menu'), h2 = M.querySelector('.card.nb h2'), page = M.querySelector('.castpg') ? 'cast' : M.querySelector('.board') ? 'clues' : h2 && /CASES/.test(h2.textContent) ? 'cases' : h2 ? 'jobs' : null;
    // Friday's board: the shoulders open its WHO'S WHO and CASES pages, and bring you back to the board from them
    if (page && SC.story && !SC.story.nbGo && U.menuFns) { const k = page === 'clues' ? (d > 0 ? 'cast' : 'cases') : 'x'; if (U.menuFns[k]) { SC.audio.sfx('page'); U.menuFns[k](); return true; } }
    if (page && SC.story && SC.story.nbGo) { const R = ['jobs', 'clues', 'cast'].concat(U.casesPage ? ['cases'] : []), i = R.indexOf(page); SC.audio.sfx('page'); SC.story.nbGo(R[(i + d + R.length) % R.length]); return true; }
    const T = Array.from(document.querySelectorAll('#menu:not(.hide) .tabs [data-go]')); if (!T.length || !U.menuFns) return false;
    const cur = T.findIndex(e => e.classList.contains('on')), nx = T[((cur < 0 ? 0 : cur) + d + T.length) % T.length], fn = U.menuFns[nx.dataset.go];
    if (fn) { SC.audio.sfx('page'); fn(nx); } return true;
  };
  /* holding B through a scene: the SKIP label fills */
  U.skipHold = function (k) { const el = $('cineSkip'); if (!el) return; el.style.setProperty('--hold', Math.max(0, Math.min(1, k))); el.classList.toggle('holding', k > 0);
    if (SC.input.device === 'pad') el.innerHTML = 'HOLD ' + SC.input.glyph('back') + ' TO SKIP'; };
  /* a button's picture by its name in the pad's own language, for menus that offer shortcuts */
  U.gp = name => SC.input.device === 'pad' ? ' <kbd class="gp ' + SC.input.padKind + ({ padX: ' gp-x', padY: ' gp-y', back: ' gp-b', confirm: ' gp-a' }[name] || ' gp-w') + '">' + SC.input.name(name) + '</kbd>' : '';
  /* the controller, drawn, with what every button does: from the pause menu, in the pad's own names */
  U.padMap = function (back) {
    const I = SC.input, k = I.padKind || 'xbox', N = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU'], ps: ['\u2715', '\u25cb', '\u25a1', '\u25b3', 'L1', 'R1', 'L2', 'R2', 'SHARE', 'OPTIONS'], nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '\u2212', '+'] }[k];
    const C = { xbox: ['#3aa655', '#d83b3b', '#2f6fd8', '#e6b422'], ps: ['#8fb8ff', '#ff8a8a', '#f0a6e0', '#7fe0c0'], nin: ['#9a9aa4', '#9a9aa4', '#9a9aa4', '#9a9aa4'] }[k];
    const lab = (x, y, anchor, t, sub) => '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" class="pl">' + t + '</text>' + (sub ? '<text x="' + x + '" y="' + (y + 15) + '" text-anchor="' + anchor + '" class="ps">' + sub + '</text>' : '');
    const line = (x1, y1, x2, y2) => '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" class="pk"/>';
    const btn = (x, y, i) => '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + C[i] + '" stroke="#07070d" stroke-width="2"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" class="pb">' + N[i] + '</text>';
    const svg = '<svg viewBox="-150 0 1080 380" class="padmap" role="img" aria-label="Controller layout">' +
      '<path d="M250 120 C230 120 200 130 185 170 C165 225 150 290 170 318 C188 342 222 330 250 290 C268 266 290 252 330 252 L430 252 C470 252 492 266 510 290 C538 330 572 342 590 318 C610 290 595 225 575 170 C560 130 530 120 510 120 C470 112 420 116 380 116 C340 116 290 112 250 120 Z" class="pbody"/>' +
      '<rect x="222" y="96" width="74" height="18" rx="8" class="pshoulder"/><rect x="464" y="96" width="74" height="18" rx="8" class="pshoulder"/>' +
      '<rect x="230" y="70" width="58" height="22" rx="9" class="pshoulder"/><rect x="472" y="70" width="58" height="22" rx="9" class="pshoulder"/>' +
      '<circle cx="262" cy="172" r="24" class="pstick"/><circle cx="430" cy="228" r="24" class="pstick"/>' +
      '<path d="M320 214 h14 v-14 h14 v14 h14 v14 h-14 v14 h-14 v-14 h-14 z" class="pdpad"/>' +
      '<rect x="350" y="160" width="20" height="12" rx="5" class="psmall"/><rect x="392" y="160" width="20" height="12" rx="5" class="psmall"/>' +
      btn(510, 196, 0) + btn(536, 170, 1) + btn(484, 170, 2) + btn(510, 144, 3) +
      line(230, 81, 120, 40) + lab(112, 36, 'end', N[6], 'DODGE') + line(222, 105, 120, 92) + lab(112, 88, 'end', N[4], 'POWER') +
      line(530, 81, 640, 34) + lab(648, 30, 'start', N[7], 'ATTACK') + line(538, 105, 640, 74) + lab(648, 70, 'start', N[5], 'LOCK ON') +
      line(240, 172, 120, 160) + lab(112, 156, 'end', 'LEFT STICK', 'MOVE \u00b7 CLICK: CAMERA BEHIND') +
      line(320, 221, 120, 232) + lab(112, 222, 'end', 'D-PAD', '\u25b2 MAP \u00b7 \u25c0\u25b6 NEXT TARGET') +
      line(360, 160, 300, 300) + lab(300, 318, 'middle', N[8], 'NOTEBOOK') + line(402, 160, 460, 300) + lab(460, 318, 'middle', N[9], 'PAUSE') +
      line(430, 252, 380, 352) + lab(380, 362, 'middle', 'RIGHT STICK', 'CAMERA \u00b7 CLICK: LOCK ON') +
      line(524, 196, 640, 234) + lab(648, 230, 'start', N[0], 'LOOK \u00b7 TALK \u00b7 CLIMB \u00b7 FINISH') + line(550, 170, 640, 194) + lab(648, 190, 'start', N[1], 'DODGE') +
      line(472, 170, 640, 154) + lab(648, 150, 'start', N[2], 'ATTACK') + line(522, 140, 640, 114) + lab(648, 110, 'start', N[3], 'POWER') + '</svg>';
    const extra = '<p class="sub">IN MENUS: ' + N[0] + ' CHOOSE \u00b7 ' + N[1] + ' BACK \u00b7 ' + N[4] + '/' + N[5] + ' TABS. IN A SCENE: HOLD ' + N[1] + ' TO SKIP. IN COURT: ' + N[4] + '/' + N[5] + ' STEP, ' + N[2] + ' PRESS, ' + N[3] + ' PRESENT.<br>' + N[3] + ' IS ALSO POWER. RUMBLE AND TRIGGER KICKS: PAUSE, RUMBLE.</p>';
    openMenu('<div class="card padcard"><h2>CONTROLLER</h2>' + svg + extra + '<div class="mbtn y" data-go="b">BACK</div></div>', { b: () => { closeMenu(); back(); } });
    U.freeze = true;
  };
  U.key = function (a) {
    if (a === 'pause') { if (U.paused) U.unpause(); else if (!U.blocking() && SC.state === 'play') U.pause(); return true; }
    if (U.blocking()) { if (a === 'interact' || a === 'attack' || a === 'dodge' || a === 'any') U.tap(); return true; }
    if (a === 'board') { if (SC.state === 'play' && SC.player.control && !SC.combat.active && $('caseBtn').getBoundingClientRect().width) SC.story.openBoard(); return true; }
    if (a === 'map') { if (SC.state === 'play' && SC.player.control && !SC.combat.active) { if (SC.story.openMap) SC.story.openMap(() => {}); else { U.map(SC.story.mapData(), () => {}); U.freeze = true; } } return true; }
    return false;
  };
  /* the words on the page follow whatever is in the player's hands */
  U.hints = function () {
    const I = SC.input, t = I.device === 'touch', sm = a => t ? '' : '<small>' + (I.device === 'keys' && a === 'attack' ? 'J / CLICK' : I.name(a)) + '</small>';
    $('bL').firstElementChild.innerHTML = 'LOCK' + sm('lock'); $('bD').firstElementChild.innerHTML = 'DODGE' + sm('dodge'); $('bA').firstElementChild.innerHTML = 'ATTACK' + sm('attack');
    lastPrompt = null; if (U.coachNow) U.coach(U.coachNow);
    const go = document.querySelector('#page .go'); if (go) go.innerHTML = (t ? 'TAP' : I.name('confirm')) + ' &#9654;';
    const cb = $('caseBtn'); if (cb) cb.innerHTML = (SC.story.caseLabel || 'CASE') + (t ? '' : '<small>' + I.name('board') + '</small>');
    const ph = document.querySelector('#menu .padhint'); if (ph) ph.innerHTML = padHint(!!ph.dataset.back);
    const sk = $('cineSkip'); if (sk) sk.innerHTML = I.device === 'pad' ? 'HOLD ' + I.glyph('back') + ' TO SKIP' : 'SKIP &#9656;&#9656;';   // a held B on a pad; a click, a tap or ESC otherwise
    if (I.device === 'touch') setFocus(null); else if (U.blocking() && !U.focEl) refocus();
    // browsers will not start sound for a controller alone: say so once, rather than leave a player wondering
    if (I.device === 'pad' && !U.toldSound && SC.audio.ctx && SC.audio.ctx.state !== 'running') { U.toldSound = true; U.toast('NO SOUND YET: BROWSERS ONLY START IT AFTER A *CLICK*, A *TAP* OR A *KEY*.', 5); }
  };

  /* ---------- the radio: Nell talks while you keep moving; nothing to tap ---------- */
  const radioQ = [];
  U.radio = function (lines) { lines.forEach(l => radioQ.push(l)); if (!U.rad) radioNext(); };
  function radioNext() {
    const el = $('radio'), l = radioQ.shift();
    if (!l) { el.classList.remove('on'); U.rad = null; return; }
    const sp = SPEAK[l.who]; U.met(l.who);
    $('radPic').src = U.pic(l.who, l.face); $('radNm').innerHTML = sp.name; $('radTx').innerHTML = fmt(l.text);
    el.classList.toggle('me', l.who === 'hero'); el.classList.add('on'); SC.audio.sfx('static');
    U.rad = { t: 1.6 + plain(l.text).length * 0.05 };
  }
  U.radioStop = function () { radioQ.length = 0; U.rad = null; $('radio').classList.remove('on'); };
  /* stuck on the same objective: Nell comes on the radio. At three minutes her hint for it (if it has one); two minutes
     after that, where it is from where Dez is looking and how far. Both nights' scripts call this every frame. */
  U.nudge = function (S, F, HINTS, rdt) {
    S.objT = (S.objT || 0) + rdt; const key = S.lastObj; if (!key) return;
    const say = text => { U.radio([{ who: 'nell', text }]); };
    if (S.objT > 180 && !F['hint_' + key]) {
      F['hint_' + key] = 1;
      if (HINTS[key]) { U.radio(HINTS[key]); return; }
      F['hint2_' + key] = 1; if (U.way(S)) say(U.way(S));
      return;
    }
    if (S.objT > 300 && !F['hint2_' + key]) { F['hint2_' + key] = 1; const w = U.way(S); if (w) say(w); }
  };
  // which way the goal is from where the camera points, and roughly how far, the way Nell would say it
  U.way = function (S) {
    const g = S.goal, p = SC.player; if (!g) return '';
    const dx = g.x - p.pos.x, dz = g.z - p.pos.z, d = Math.hypot(dx, dz); if (d < 4) return 'Dez, you\'re standing on top of it. Look around you. Look *down*.';
    if (d < 12) return 'Still with me? It\'s right there, Dez, a few steps ' + (((g.x - p.pos.x) * Math.sin(SC.cam.yaw) + (g.z - p.pos.z) * Math.cos(SC.cam.yaw)) < 0 ? 'behind you' : 'in front of you') + '. Look around.';
    const cy = SC.cam.yaw, fx = Math.sin(cy), fz = Math.cos(cy), fw = (dx * fx + dz * fz) / d, rt = (dx * -fz + dz * fx) / d;   // the camera's right is (-cos, sin)
    const dir = fw > 0.7 ? 'straight ahead of you' : fw < -0.7 ? 'behind you' : rt > 0 ? (fw > 0.2 ? 'ahead and off to your right' : fw < -0.2 ? 'behind you, on your right' : 'off to your right') : (fw > 0.2 ? 'ahead and off to your left' : fw < -0.2 ? 'behind you, on your left' : 'off to your left');
    const yd = Math.max(10, Math.round(d * 1.09 / 10) * 10), up = (g.y || 0) - p.pos.y;
    const there = S.goalArea && S.goalArea !== SC.world.areaId ? ' That\'s the way out to where you need to be.' : up > 3 ? ' And up. Higher than you are now.' : up < -3 ? ' And down, below you.' : '';
    return 'Still with me? It\'s ' + dir + ', ' + yd + ' yards or so.' + there;
  };
  /* a one-liner in a speech balloon over Dez's head */
  const barkQ = [];
  U.bark = function (text, dur, who, voice) { const el = $('bark'); if (voice) SC.audio.murmur(text, dur || 2.4, voice, who ? who.pos : SC.player.pos); el.innerHTML = fmt(text); el.classList.add('on'); el.classList.toggle('foe', !!who && !who.civ); el.classList.toggle('civ', !!(who && who.civ)); U.barkT = dur || 2.4; U.barkWho = who || null; SC.emit('bark', who || null); };
  // townsfolk talk belongs to the street it was heard on: leaving drops what is left of it
  U.dropCivBarks = function () { for (let i = barkQ.length - 1; i >= 0; i--) if (barkQ[i].who && barkQ[i].who.civ) barkQ.splice(i, 1); if (U.barkT > 0 && U.barkWho && U.barkWho.civ) U.barkT = 0.01; };
  U.barks = function (list) { list.forEach(b => barkQ.push(b)); if (!(U.barkT > 0)) { const b = barkQ.shift(); U.bark(b.text, b.dur, b.who, b.voice); } };
  /* a chapter title, across the middle of the page for a moment */
  /* the middle of the screen takes turns: a chapter title first, then the name of the place, then anything else said
     there. Each waits for the one before to go, so nothing is ever printed over anything else */
  const stage = { chap: 0, place: 0 }, now = () => performance.now();
  U.chapter = function (n, title, day) {
    stage.chap = now() + 3400; $('placeCap').classList.remove('on'); document.body.classList.add('chap'); clearTimeout(U._ct); U._ct = setTimeout(() => document.body.classList.remove('chap'), 3400);
    if ($('toast').classList.contains('on') && U._lastToast) { const t = U._lastToast; $('toast').classList.remove('on'); setTimeout(() => U.toast(t[0], t[1]), 3500); }
    const el = $('chapter'); el.innerHTML = '<small>' + (day ? day + ' &middot; ' : '') + (n ? 'CHAPTER ' + n : 'BEFORE') + '</small>' + title; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); SC.audio.sfx('page'); SC.audio.sting('chapter');
  };

  U.place = function (name) { const wait = stage.chap - now(); if (wait > 0) { clearTimeout(U._pt); U._pt = setTimeout(() => U.place(name), wait + 150); return; } stage.place = now() + 2600; const el = $('placeCap'); el.textContent = name; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); };

  /* ---------- the map: the block in ink, places named once you have been there ---------- */
  U.map = function (d, back) {
    openMenu('<div class="card mapcard"><h2>THE BLOCK</h2><canvas id="mapCv" width="1100" height="700"></canvas>' +
      '<p class="sub">' + (d.here ? 'YOU ARE: ' + d.here + ' &middot; ' : '') + 'IOUS: ' + d.found.length + ' FOUND. RED PINS ARE THE ONES YOU HAVE.</p><div class="mbtn y s" data-go="x">BACK</div></div>', { x: () => { closeMenu(); back(); } });
    U.freeze = true;
    const c = $('mapCv'), g = c.getContext('2d'), W = c.width, H = c.height, X0 = -48, X1 = 67, Z0 = -48, Z1 = 52;
    const mx = x => (x - X0) / (X1 - X0) * W, mz = z => (z - Z0) / (Z1 - Z0) * H;
    const rect = (r, fill, stroke, lw) => { g.fillStyle = fill; g.fillRect(mx(r[0]), mz(r[1]), mx(r[2]) - mx(r[0]), mz(r[3]) - mz(r[1])); if (stroke) { g.lineWidth = lw || 3; g.strokeStyle = stroke; g.strokeRect(mx(r[0]), mz(r[1]), mx(r[2]) - mx(r[0]), mz(r[3]) - mz(r[1])); } };
    g.fillStyle = '#efe6c8'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(7,7,13,0.08)'; for (let y = 0; y < H; y += 8) for (let x = (y / 8 % 2) * 4; x < W; x += 8) g.fillRect(x, y, 2, 2);
    rect([46, Z0, X1, Z1], '#2a3a6e'); g.strokeStyle = 'rgba(200,215,255,0.5)'; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = mx(47 + (i * 7.3) % 19), y = mz(-46 + (i * 13.7) % 96); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y); g.stroke(); }
    rect([46, 4, 52, 18], '#a5734a', '#07070d'); rect([52, 10.5, 61, 13.5], '#a5734a', '#07070d'); rect([61, 7, 65, 17], '#a5734a', '#07070d');
    [[-40, 6, 46, 18], [-3.5, 18, 3.5, 46], [6, -21.5, 32, 6], [-32, -22, 32, -19.4], [-10, -46, -2, -22]].forEach(r => rect(r, '#8d94ac'));
    const blocks = [[-46, 18, -3.5, 50], [3.5, 18, 46, 50], [-46, 6, -41, 18], [-46, -46, -32, 6], [32, -46, 46, 6], [-32, -46, -10, -22], [-2, -46, 32, -22], [-32, -20, 6, 6]];
    blocks.forEach(r => rect(r, '#3a3f5c', '#07070d', 4));
    d.districts.forEach(t => { if (!t.seen) return; if (t.roof) rect(t.r, 'rgba(255,225,74,0.18)'); else if (t.id === 'lethe' || t.id === 'wh') rect(t.r, 'rgba(255,176,106,0.5)', '#07070d', 2); });
    rect([-25, 19, -3.9, 32], 'rgba(0,0,0,0)', 'rgba(7,7,13,0.35)', 2);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    d.districts.forEach(t => {
      const cx = mx((t.r[0] + t.r[2]) / 2), cy = mz((t.r[1] + t.r[3]) / 2) + (t.roof ? -18 : t.id === 'street' ? 0 : 0);
      g.font = 'italic 900 ' + (t.roof ? 24 : 30) + 'px Impact, "Arial Black", sans-serif'; g.lineWidth = 7; g.strokeStyle = '#07070d';
      const label = t.seen ? t.name : '???', sub = t.ious[1] ? 'IOUS ' + t.ious[0] + '/' + t.ious[1] : '';
      g.fillStyle = t.seen ? (t.roof ? '#ffe14a' : '#f4f1e6') : '#8d94ac';
      const hw = g.measureText(label).width / 2 + 6, lx = Math.max(hw, Math.min(W - hw, cx));   // kept inside the canvas
      const y2 = t.roof ? cy + 34 : cy; g.strokeText(label, lx, y2); g.fillText(label, lx, y2);
      if (sub && t.seen) { g.font = '700 18px sans-serif'; g.lineWidth = 5; g.strokeText(sub, lx, y2 + 24); g.fillStyle = '#ffffff'; g.fillText(sub, lx, y2 + 24); }
    });
    d.found.forEach(p => { const x = mx(p[0]), y = mz(p[2]); g.fillStyle = '#c22a2a'; g.strokeStyle = '#07070d'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 8, 6, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x, y + 4); g.stroke(); });
    if (d.goal) { const x = mx(d.goal.x), y = mz(d.goal.z); g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#ffe14a'; g.strokeStyle = '#07070d'; g.lineWidth = 3; g.fillRect(-8, -8, 16, 16); g.strokeRect(-8, -8, 16, 16); g.restore(); }
    const p = d.player, px = mx(p.x), py = mz(p.z); g.save(); g.translate(px, py); g.rotate(-p.yaw + Math.PI);
    g.fillStyle = '#ff5a1f'; g.strokeStyle = '#07070d'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 10); g.lineTo(0, 5); g.lineTo(-10, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.font = 'italic 900 14px Impact, sans-serif'; g.fillStyle = '#07070d'; g.textAlign = 'left'; g.fillText('N \u2191', 12, 18); g.fillText('THE RIVER \u2192', W - 130, 18);
  };

  /* ---------- the case board: pin two clues together and see if they make sense ---------- */
  /* ---------- WHO'S WHO: the notebook's cast page. Everybody Dez has spoken with, a portrait and a line in his voice ---------- */
  const night = () => (SC.story && SC.story.night ? SC.story.night() : 'fri');
  const CAST = U.CAST = [
    ['nell', () => 'Night dispatch at Kestrel. Coffee under the el. The one voice on this radio I trust.'],
    ['clerk', () => /thu|fin/.test(night()) ? 'Mr. Tally. Wrote my name twice, for the House. Confessed it in her court, and laid his pen on the rail.' : night() === 'wed' ? 'Mr. Tally. He keeps my account. He wrote it, too: on a plea deal, and on page nine. The finest hand in the city.' : night() === 'mon' || night() === 'tue' ? 'Mr. Tally. A ledger, a bowler, a pocket watch. A clerk. Somebody else signs his cheques.' : 'Mr. Tally. A ledger, a bowler, a pocket watch he checks like it owes him money. He gave me till dawn.'],
    ['otis', () => night() === 'tue' ? 'Otis Greer. Thirty years behind the Lethe\'s bar. Never charged me a dime. Now I know why.' : 'Otis Greer. Thirty years behind the Lethe\'s bar. Never charged me a dime. I never asked why.'],
    ['josie', () => /thu|fin/.test(night()) ? 'My sister. She kept her copy of page nine for eleven years, folded small. It won the case.' : night() === 'wed' ? 'My sister. She signed for me at sixteen and left so I\'d never ask. Tonight I asked.' : night() === 'fri' ? 'The woman in red. My sister. She\'s in this up to her neck and won\'t tell me how.' : 'My sister. She made a deal eleven years ago and never told me. Her name was the sixty-first.'],
    ['voss', () => 'Deacon Voss. Mercy\'s collector at the wharf. The man who shot me. He counted.'],
    ['mercy', () => 'Mother Mercy. Feeds the hungry at the Long Night Chapel, and keeps their names.'],
    ['holloway', () => /thu|fin/.test(night()) ? 'Mrs. Calder. Holds the pen, and sat as judge in her own case. She struck my name. She has not forgiven my loan.' : night() === 'wed' ? 'Mrs. Calder. Holds the pen. Page nine of her book has my name on it, as my sister\'s surety. Her court sits Thursday.' : 'Mrs. Calder. Holds the pen. Everybody in this city is in her book.' + (SC.flags && SC.flags.deal === 'took' ? ' Now I collect for her.' : SC.flags && SC.flags.deal === 'refused' ? ' She offered me work. I said no.' : '')],
    ['ruth', () => 'Ruth Okafor. Lost a locket on the wharf and wouldn\'t stop looking for it.'],
    ['mags', () => 'Mags. Knows everything on Ferry Street a day before it happens.'],
    ['runner', () => 'The lookout in the rust hood. Ran for the roofs with a key.'],
    ['ida', () => 'Ida Krupa. The pawn booth under the arches. If it can be sold, Ida has it. Words included.'],
    ['cole', () => 'Brother Cole. Keeps the vestry door. Wants the word, and nothing else.'],
    ['usher', () => 'The chapel\'s ushers. Lanterns, black coats, no names.'],
    ['almoner', () => 'The Almoner. Takes the parcels. Keeps the book. Runs when it matters.'],
    ['tommy', () => 'Tommy Rourke. Works the bakery. On the list and didn\'t know it.'],
    ['rosa', () => 'Rosa Feld. Her Abe went in for soup and came out a stranger.'],
    ['abe', () => 'Abe Feld. Rosa\'s husband. Somewhere behind his own eyes.'],
    ['joe', () => 'Joe. Works a stall in the market. Sees everybody go by.'],
    ['nicky', () => 'Nicky Lark. Pickpocket. Knows who\'s watching me, for a price.'],
    ['hask', () => 'Walt Hask. Lock-keeper. Same stool at the Owl since six. His boy is on the list.'],
    ['davey', () => 'Davey Hask. The lock-keeper\'s boy. Twenty-second on the list.'],
    ['pruitt', () => 'Len Pruitt. Works the lift bridge. Takes envelopes. Likes to see the door.'],
    ['dot', () => 'Dot. The Owl Diner\'s counter. Refills before you ask.']
  ];
  // somebody spoke: the night's script writes it down (it keeps the list with its own save)
  U.met = function (who) { if (who && who !== 'hero' && who !== 'cap' && who !== 'vo' && SC.story && SC.story.met) SC.story.met(who); };
  U.cast = function (back) {
    const known = SC.story && SC.story.known ? SC.story.known() : {};
    let h = ''; CAST.forEach(c => { if (!known[c[0]] || !SPEAK[c[0]]) return;
      h += '<div class="who"><img src="' + U.pic(c[0]) + '" alt=""><div><b>' + SPEAK[c[0]].name + '</b><span>' + fmt(c[1]()) + '</span></div></div>'; });
    openMenu('<div class="castpg"><h3>WHO\'S WHO</h3><div class="ppl">' + (h || '<p class="none">Nobody yet. Talk to people.</p>') + '</div><div class="mbtn y s" data-go="x">BACK</div></div>', { x: () => { closeMenu(); back(); } });
    U.freeze = true;
  };

  U.board = function (o) {
    let pick = null, note = o.note || 'PICK TWO CLUES THAT BELONG TOGETHER.';
    const draw = () => {
      let cards = '';
      o.cards.forEach(c => { cards += '<div class="cd' + (c.have ? '' : ' no') + (pick === c.id ? ' sel' : '') + '" data-go="c_' + c.id + '" data-id="' + c.id + '">' +
        (c.have ? '<img src="' + c.img() + '" alt="">' : '<div class="q">?</div>') + '<span>' + (c.have ? c.title : '...') + '</span></div>'; });
      let deds = '';
      o.deds.forEach(d => { const done = d.done(); deds += '<li class="' + (done ? 'ok' : '') + (d.bonus ? ' bonus' : '') + '"><b>' + (done ? d.title : (d.bonus ? 'EXTRA: ???' : '???')) + '</b>' + (done ? '<small>' + d.text + '</small>' : '') + '</li>'; });
      const go = { x: () => { closeMenu(); o.close(); }, cast: () => { closeMenu(); U.cast(() => U.board(o)); }, cases: () => { closeMenu(); U.casesPage(() => U.board(o)); } };
      o.cards.forEach(c => { go['c_' + c.id] = () => {
        if (!c.have) { SC.audio.sfx('deny'); return; }
        if (!pick || pick === c.id) { pick = pick === c.id ? null : c.id; draw(); return; }
        const r = o.tryPair(pick, c.id); note = r.text; pick = null; SC.audio.sfx(r.ok ? 'clue' : 'deny'); if (r.ok) SC.audio.sting('deduce'); draw();
        if (!r.ok) { const b = document.querySelector('.board .cork'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
      }; });
      openMenu('<div class="board"><div class="cork"><svg class="str"></svg>' + cards + '</div><div class="side"><h3>' + (o.head || 'CASE: CALLOWAY, D.') + '</h3><ul>' + deds + '</ul>' +
        '<p class="note">' + fmt(note) + '</p>' + (SC.story && SC.story.known ? '<div class="mbtn s" data-go="cast">WHO\'S WHO</div>' : '') + (U.casesPage ? '<div class="mbtn s" data-go="cases">CASES</div>' : '') + '<div class="mbtn y s" data-go="x">CLOSE THE BOARD</div></div></div>', go);
      U.freeze = true;
      requestAnimationFrame(() => strings(o));
    };
    draw();
  };
  function strings(o) {
    const svg = document.querySelector('.board .str'); if (!svg) return; const box = svg.parentElement.getBoundingClientRect(); let h = '';
    svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    o.deds.forEach(d => { if (!d.done()) return; const a = document.querySelector('.board [data-id="' + d.a + '"]'), b = document.querySelector('.board [data-id="' + d.b + '"]'); if (!a || !b) return;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      h += '<line x1="' + (ra.left + ra.width / 2 - box.left) + '" y1="' + (ra.top + 10 - box.top) + '" x2="' + (rb.left + rb.width / 2 - box.left) + '" y2="' + (rb.top + 10 - box.top) + '"/>'; });
    svg.innerHTML = h;
  }

  /* ---------- story pages: panels revealed one tap at a time ---------- */
  U.page = function (def, done) {
    const el = $('page'); el.innerHTML = ''; el.style.gridTemplateColumns = def.cols; el.style.gridTemplateRows = def.rows;
    def.panels.forEach(p => {
      const d = document.createElement('div'); d.className = 'pn'; d.style.gridArea = p.area; d.style.backgroundImage = 'url(' + p.img + ')'; if (p.pos) d.style.backgroundPosition = p.pos;
      d.innerHTML = (p.cap ? '<div class="cp' + (p.capCls ? ' ' + p.capCls : '') + '">' + fmt(p.cap) + '</div>' : '') + (p.cap2 ? '<div class="cp b' + (p.cap2Cls ? ' ' + p.cap2Cls : '') + '">' + fmt(p.cap2) + '</div>' : '') + (p.fx ? '<div class="fx">' + p.fx + '</div>' : '');
      el.appendChild(d);
    });
    const go = document.createElement('div'); go.className = 'go'; go.innerHTML = (SC.input.device === 'touch' ? 'TAP' : SC.input.name('confirm')) + ' &#9654;'; el.appendChild(go);
    $('radio').classList.add('mute'); $('bark').classList.add('mute');
    el.classList.remove('hide'); U.pg = { n: 0, def, done, t: performance.now() }; U.freeze = true; pageNext(true);
  };
  function pageNext(first) {
    const pg = U.pg, el = $('page'); if (!first && performance.now() - pg.t < 250) return; pg.t = performance.now();
    if (pg.n < pg.def.panels.length) { el.children[pg.n].classList.add('on'); pg.n++; SC.audio.sfx('page'); return; }
    el.classList.add('hide'); U.pg = null; U.freeze = false; SC.input.reset(); if (pg.done) pg.done();
  }

  /* ---------- menus ---------- */
  const padHint = back => { const I = SC.input, M = $('menu'), pages = I.device === 'pad' && M && M.querySelector('.card.nb, .board, .castpg, .tabs');
    return (I.device === 'pad' ? 'D-PAD OR STICK' : 'ARROWS') + ': MOVE &nbsp; ' + I.glyph('confirm') + ' CHOOSE' + (back ? ' &nbsp; ' + I.glyph('back') + ' BACK' : '') + (pages ? ' &nbsp; ' + U.gp('lb') + U.gp('rb') + ' PAGES' : ''); };
  function openMenu(html, fns, clear) { $('toast').classList.remove('on'); $('placeCap').classList.remove('on'); $('chapter').classList.remove('on'); $('radio').classList.add('mute'); $('bark').classList.add('mute'); const m = $('menu'), was = m.classList.contains('hide'); m.innerHTML = html; m.classList.remove('hide'); if (was) { m.classList.add('fresh'); clearTimeout(U._mf); U._mf = setTimeout(() => m.classList.remove('fresh'), 320); } m.classList.toggle('clear', !!clear); U.menuOpen = true; U.menuFns = fns;
    const I = SC.input, hasBack = ['x', 'b', 'r'].some(q => fns && fns[q] && m.querySelector('[data-go="' + q + '"]'));
    m.insertAdjacentHTML('beforeend', '<div class="padhint"' + (hasBack ? ' data-back="1"' : '') + '>' + padHint(hasBack) + '</div>');
    if (I.device !== 'touch') refocus(); }
  function closeMenu() { $('menu').classList.add('hide'); U.menuOpen = false; U.menuFns = null; U.freeze = false; U.focEl = null; U.focKey = null; SC.input.reset(); }
  U.closeMenu = closeMenu; U.openMenu = openMenu; U.SPEAK = SPEAK; U.fmt = fmt;
  U.title = function (hasSave, onNew, onCont, o) {
    o = o || {};
    const draw = () => openMenu('<div style="text-align:center"><div class="tag">' + (o.tag || '') + '</div><div class="logo"><span>SECOND</span>CHANCE</div>' +
      '<div style="margin-top:3vh">' + (hasSave ? '<div class="mbtn y" data-go="c">CONTINUE</div><div class="mbtn s" data-go="n">NEW GAME</div>' : '<div class="mbtn y" data-go="n">START</div>') +
      '<div class="mbtn s" data-go="h">HOW TO PLAY</div>' + (o.other ? '<div class="mbtn s" data-go="o">' + o.other.label + '</div>' : '') + '</div></div>',
      { n: () => { closeMenu(); U.newRun(onNew, draw); }, c: () => { closeMenu(); onCont(); }, h: () => U.howto(draw), o: () => { closeMenu(); o.other.go(); } }, true);
    draw();
  };
  /* before a new game: how hard, and whether to be coached */
  U.newRun = function (go, back) {
    const saved = [SC.storyOne || SC.story, SC.story2].some(q => q && q.hasSave && q.hasSave()), st = SC.settings, row = (id, name, text) => '<div class="mbtn s choice' + (st.diff === id ? ' y' : '') + '" data-go="d_' + id + '"><b>' + name + '</b><small>' + text + '</small></div>';
    const draw = () => { openMenu('<div class="card newrun"><h2>HOW DO YOU PLAY?</h2>' +
      row('story', 'STORY', 'For the mystery. Hits hurt about half as much.') + row('normal', 'NORMAL', 'The fight as it was meant. Dodge, and use your power.') + row('hard', 'HARD', 'Hollows hit harder, take more, and come at you three at once.') +
      '<div class="mbtn s tips' + (st.tips !== false ? ' on' : '') + '" data-go="t">TIPS AND COACHING: ' + (st.tips !== false ? 'ON' : 'OFF') + '</div>' +
      (saved ? '<p class="sub warn">STARTING OVER REPLACES THE GAME SAVED ON THIS DEVICE.</p>' : '') +
      '<div class="row"><div class="mbtn s" data-go="b">BACK</div><div class="mbtn y" data-go="g">BEGIN</div></div></div>', {
      d_story: () => { st.diff = 'story'; SC.saveSettings(); draw(); }, d_normal: () => { st.diff = 'normal'; SC.saveSettings(); draw(); }, d_hard: () => { st.diff = 'hard'; SC.saveSettings(); draw(); },
      t: () => { st.tips = st.tips === false; SC.saveSettings(); draw(); }, g: () => { closeMenu(); go(); }, b: () => { closeMenu(); back(); } }); U.freeze = true; };
    draw();
  };
  /* how to play: the controls and the page furniture, one panel each */
  U.howto = function (back) {
    const I = SC.input, t = I.device === 'touch', pad = I.device === 'pad', k = (a, b, act) => pad && act ? I.glyph(act) : '<kbd>' + (t ? a : b) + '</kbd>';
    const pn = (title, keys, text) => '<div class="hp"><h4>' + title + '</h4><div class="keys">' + keys + '</div><p>' + text + '</p></div>';
    openMenu('<div class="card howto"><h2>HOW TO PLAY</h2><div class="grid">' +
      pn('MOVE AND LOOK', k('LEFT THUMB', 'W A S D', 'move') + k('DRAG RIGHT SIDE', 'MOUSE / ARROWS', 'look'), 'The camera follows from behind. Leave it alone and it swings back behind you.') +
      pn('FIGHT', k('ATTACK', 'J / CLICK', 'attack') + (pad ? I.glyph('lock') : ''), 'Keep ' + (pad ? 'pressing' : 'tapping') + ': jab, cross, hook, kick (a spin kick when they crowd you). Attack out of a run for a flying knee, out of a dodge for a rising elbow, on a Hollow that is down for a stomp. A Hollow on the ground can be grabbed and thrown.') +
      pn('DODGE', k('DODGE', 'SPACE', 'dodge'), 'Roll out of the way. Dodge just as a blow lands and time slows: attack then to counter. Dodge in a sprint to slide in and take their legs.') +
      pn('RUNNING', k('LEFT THUMB', 'W A S D', 'move'), 'Run flat out for a second and you sprint. Run at a low wall, a railing or a counter to vault it; keep pushing at anything up to head height and you climb on top. Up there with a Hollow below, attack to drop on it.') +
      pn('YOUR POWER', k('POWER', 'L / Q', 'power'), 'Ember, Shade or Tether. Uses a third of the bar under your health. Fighting fills it.') +
      pn('INTERACT', k('LOOK / TALK', 'E', 'interact'), 'Look at a <b>?</b>, talk, climb a ladder, open things. When a big one is staggered it says FINISH.') +
      pn('THE TOP OF THE PAGE', '<span class="mini red">HEALTH</span><span class="mini org">POWER</span><span class="mini yel">2ND CHANCE</span>', 'Go down once and you get back up. A glowing mark on the ground (a crossing) saves, heals and gives it back.') +
      pn('WHERE TO GO', '<span class="mini yel">OBJECTIVE</span><span class="mini dia">&#9670;</span>', 'Top right says what to do next. The diamond on screen points to it. The map is in the pause menu.') +
      pn('THE CASE', '<span class="mini brn">CASE</span><span class="mini yel">SCRIP</span>', 'Clues go on the case board: pin two that fit. Scrip buys upgrades from Mr. Tally at the crossings, where he also takes wagers. People in the street talk: walk close and listen.') +
      '</div><div class="mbtn y" data-go="x">GOT IT</div></div>', { x: () => { closeMenu(); back(); } });
    U.freeze = true;
    const g = $('menu').querySelector('.howto .grid'); if (g) { const f = () => g.classList.toggle('end', g.scrollTop + g.clientHeight >= g.scrollHeight - 4); g.addEventListener('scroll', f); f(); }
  };

  /* ---------- coaching: one step at a time, the button to press lit up ---------- */
  U.coach = function (c) {
    const el = $('coach'); document.querySelectorAll('.btn.coach,#stick.coach').forEach(b => b.classList.remove('coach')); $('dragHint').classList.remove('on');
    if (!c) { el.classList.remove('on'); U.coachNow = null; return; }
    const I = SC.input, dev = I.device, raw = dev === 'touch' ? c.touch : dev === 'pad' && c.pad ? c.pad : c.keys;
    U.coachNow = c; el.innerHTML = (c.n ? '<small>' + c.n + '</small>' : '') + fmt(raw.replace(/\{(\w+)\}/g, (m, a) => I.name(a))); el.classList.add('on');
    if (c.btn) { const b = $(c.btn); if (b) b.classList.add('coach'); }
    if (c.drag && dev === 'touch') $('dragHint').classList.add('on');
  };
  /* a caption pointing at a piece of the page, the first time it matters */
  const calloutQ = [];
  U.callout = function (id, text) { calloutQ.push({ id, text }); if (!U.callT) nextCallout(); };
  function nextCallout() {
    const c = calloutQ.shift(), el = $('callout'); if (!c) { el.classList.remove('on'); U.callT = 0; return; }
    const t = $(c.id); if (!t || !t.getBoundingClientRect().width) { nextCallout(); return; }
    const r = t.getBoundingClientRect(), W = window.innerWidth; el.innerHTML = fmt(c.text); el.classList.add('on');
    const below = r.top < window.innerHeight * 0.5, x = SC.clamp(r.left + r.width / 2, 120, W - 120);
    el.style.left = x + 'px'; el.style.top = (below ? r.bottom + 14 : r.top - 14) + 'px'; el.classList.toggle('up', !below);
    el.style.setProperty('--ax', (r.left + r.width / 2 - x) + 'px'); U.callT = 4.8;
  }
  U.choosePath = function (cb, cur, head, back) {
    let h = '<div><div class="phead">' + (head || 'HOW WILL YOU COLLECT?') + '</div><div id="paths">';
    Object.keys(SC.PATHS).forEach(id => { const p = SC.PATHS[id];
      h += '<div class="pcard" data-go="' + id + '"><canvas width="160" height="160" data-s="' + id + '" style="background:' + p.css + '"></canvas><h3 style="color:' + p.css + '">' + p.name + '</h3><em>' + p.title + (cur === id ? ' &middot; YOURS NOW' : '') + '</em><p>' + p.blurb + '</p><u>' + p.power + '</u><p>' + p.passive + '</p></div>'; });
    h += '</div>' + (back ? '<div class="row pback"><div class="mbtn s" data-go="b">BACK</div></div>' : '') + '</div>';
    const fns = {}; Object.keys(SC.PATHS).forEach(id => { fns[id] = () => { closeMenu(); cb(id); }; });
    if (back) fns.b = () => { closeMenu(); back(); };
    openMenu(h, fns); U.freeze = true;
    document.querySelectorAll('#paths canvas').forEach(c => SC.drawSigil(c.getContext('2d'), c.dataset.s, 160, false));
  };
  /* the controls, for whatever is in the player's hands */
  const controls = () => { const I = SC.input, g = a => I.device === 'touch' ? '<b>' + I.name(a) + (/^(attack|dodge|power|interact|lock)$/.test(a) ? ' BUTTON' : '') + '</b>' : I.glyph(a),
    r = (n, a, t) => '<tr><td>' + n + '</td><td>' + (t ? a.replace(/ BUTTON<\/b>$/, ' BUTTON:</b>') + ' ' + t : a) + '</td></tr>';   // the colon only where words follow it
    return '<table class="ctl">' + r('MOVE', g('move')) + r('CAMERA', g('look') + (I.device === 'keys' ? ' <kbd>ARROWS</kbd>' : I.device === 'pad' ? ' <kbd class="gp gp-w">L3</kbd> behind you' : '')) +
      r('ATTACK', g('attack'), 'Jab, cross, hook, kick.') + r('DODGE', g('dodge'), 'Dodge late and time slows.') + r('POWER', g('power'), 'Costs a third of the bar.') +
      r('INTERACT', g('interact'), 'Look, talk, climb, finish.') + r('LOCK-ON', g('lock') + (I.device === 'pad' ? ' <kbd class="gp gp-w">D-PAD</kbd> next' : '')) + (I.device === 'touch' ? '' : r('CASE / MAP', g('board') + ' ' + g('map'))) + '</table>'; };
  /* back: what RESUME returns to when the pause was opened over a card that has no way out of its own (the trial) */
  /* ESC, P or the pad's MENU over a menu: on the pause page itself, resume; on a page opened from it (the map, how to play), go back a page */
  U.backOrResume = function () { const h = document.querySelector('#menu .card.split h2'); if (U.paused && (!U.menuOpen || h && h.textContent === 'PAUSED')) U.key('pause'); else U.back(); };
  /* P, or the pad's MENU: over a scene that is playing it pauses the scene (frozen where it is), and never skips it */
  U.pauseKey = function () { if (U.cineOn && !U.menuOpen && !U.dlg && !U.pg && !U.paused) { $('cine').classList.add('hide'); U.pause(() => { if (U.cineOn) $('cine').classList.remove('hide'); }); return; } U.backOrResume(); };
  U.unpause = function () { const back = U._pauseBack; U._pauseBack = null; closeMenu(); U.paused = false; if (back) back(); };
  U.pause = function (back) {
    U.paused = true; U.freeze = true; U._quit = 0; U._pauseBack = typeof back === 'function' ? back : null;
    const F = SC.flags, S = SC.story, found = S.IOUS ? S.IOUS.filter((q, j) => F['iou_' + j]).length : 0;
    const side = S.pauseNote ? S.pauseNote() : F.ruth_done ? "RUTH'S LOCKET: RETURNED" : F.locket ? "RUTH'S LOCKET: TAKE IT BACK TO HER ROOF" : F.ruth_met ? "RUTH'S LOCKET: GANTRY WHARF, ON THE CONTAINERS" : '';
    const nx = S.nextNight ? S.nextNight() : null, pro = !!(SC.prologue && SC.prologue.on);
    const inScene = !!U.cineOn;   // paused over a scene: only what cannot pull the stage out from under it
    const keep = () => { SC.settings.sound = SC.audio.on; SC.settings.sens = SC.input.sens; SC.settings.quality = U.userQuality ? G.quality : 0; SC.saveSettings(); draw(); U.freeze = true; };
    const draw = () => openMenu('<div class="card split"><h2>PAUSED</h2><div>' + controls() +
      '<p class="sub">IOUS FOUND ' + found + '/' + (S.IOUS ? S.IOUS.length : 10) + ' &middot; SCRIP ' + SC.player.scrip + (side ? '<br>SIDE: ' + side : '') + '</p></div>' +
      '<div><div class="mbtn y wide" data-go="r">RESUME</div>' + (nx && !inScene ? '<div class="mbtn y wide" data-go="nx">' + nx.label + '</div>' : '') + '<div class="opts"><div class="mbtn s" data-go="m">MAP</div>' + (U._pauseBack ? '' : '<div class="mbtn s" data-go="b">' + (S.boardName || 'CASE BOARD') + '</div>') + '<div class="mbtn s" data-go="h">HOW TO PLAY</div><div class="mbtn s" data-go="pc">CONTROLLER</div><div class="mbtn s" data-go="rc">RECAPS: ' + (SC.settings.recaps !== false ? 'ON' : 'OFF') + '</div><div class="mbtn s" data-go="tp">TIPS: ' + (SC.settings.tips !== false ? 'ON' : 'OFF') + '</div><div class="mbtn s" data-go="d">CHALLENGE: ' + SC.diff().name + '</div><div class="mbtn s" data-go="q">PICTURE: ' + (G.quality >= 1 ? 'SHARP' : 'FAST') + '</div><div class="mbtn s" data-go="fg">FILM GRAIN: ' + (SC.settings.film !== false ? 'ON' : 'OFF') + '</div><div class="mbtn s" data-go="s">SOUND: ' + (SC.audio.on ? 'ON' : 'OFF') + '</div>' +
      '<div class="mbtn s" data-go="v">CAMERA: ' + (SC.input.sens === 1 ? 'NORMAL' : SC.input.sens > 1 ? 'FAST' : 'SLOW') + '</div><div class="mbtn s" data-go="iy">LOOK UP/DOWN: ' + (SC.settings.invY ? 'FLIPPED' : 'NORMAL') + '</div><div class="mbtn s" data-go="rb">RUMBLE: ' + (SC.settings.rumble === false ? 'OFF' : SC.settings.rumble === 0.5 ? 'SOFT' : 'FULL') + '</div></div>' + (inScene ? '' : S.pro ? '<div class="mbtn s wide" data-go="sk" style="margin-top:8px">SKIP THE OPENING</div>' : pro ? '<div class="mbtn s wide" data-go="sp" style="margin-top:8px">SKIP THE AFTERNOON</div>' : '<div class="mbtn s wide" data-go="c" style="margin-top:8px">BACK TO LAST CROSSING</div>') +
      '<div class="mbtn s wide" data-go="tt" style="margin-top:6px">' + (U._quit ? (pro ? 'SURE? THE AFTERNOON ISN\'T SAVED' : 'SURE? BACK TO THE LAST SAVE') : 'QUIT TO TITLE') + '</div></div></div>', {
      sp: () => { closeMenu(); U.paused = false; SC.prologue.skip(); },
      tt: () => { if (!U._quit) { U._quit = 1; draw(); U.freeze = true; return; } SC.toTitle(); },
      sk: () => { closeMenu(); U.paused = false; S.skipOpening(); },
      iy: () => { SC.settings.invY = !SC.settings.invY; keep(); }, rb: () => { SC.settings.rumble = SC.settings.rumble === false ? 0.5 : SC.settings.rumble === 0.5 ? true : false; keep(); if (SC.settings.rumble !== false) { SC.input.rumble(0.6, 0.8, 180); SC.input.triggers(0.5, 0.5, 120); } },
      r: () => U.unpause(), nx: () => { closeMenu(); U.paused = false; U.freeze = false; nx.go(); }, q: () => { G.setQuality(G.quality >= 1 ? 0.5 : 1); U.userQuality = true; keep(); }, s: () => { SC.audio.toggle(); keep(); }, fg: () => { SC.settings.film = SC.settings.film === false; keep(); },
      b: () => { closeMenu(); U.paused = false; SC.story.openBoard(); },
      m: () => { if (S.openMap) S.openMap(() => { draw(); U.freeze = true; }); else U.map(SC.story.mapData(), () => { draw(); U.freeze = true; }); },
      h: () => U.howto(() => { draw(); U.freeze = true; }),
      pc: () => U.padMap(() => { draw(); U.freeze = true; }),
      rc: () => { SC.settings.recaps = SC.settings.recaps === false; keep(); },
      tp: () => { SC.settings.tips = SC.settings.tips === false; if (SC.settings.tips === false) U.coach(null); keep(); },
      d: () => { const o = ['story', 'normal', 'hard']; SC.settings.diff = o[(o.indexOf(SC.settings.diff) + 1) % 3]; keep(); },
      v: () => { SC.input.sens = SC.input.sens === 1 ? 1.5 : SC.input.sens > 1 ? 0.65 : 1; keep(); }, c: () => { closeMenu(); U.paused = false; SC.story.load(); }
    });
    draw();
  };
  /* the crossing: saved, healed, and Tally's ledger open for business */
  U.crossing = function (fns) {
    const p = SC.player, draw = () => {
      let rows = '';
      SC.UPGRADES.forEach(u => {
        const lv = SC.up[u.id], done = lv >= u.max, cost = done ? 0 : u.cost[lv], can = !done && p.scrip >= cost;
        rows += '<div class="up' + (done ? ' done' : '') + '"><div><b>' + u.name + '</b> <i>' + '&#9670;'.repeat(lv) + '&#9671;'.repeat(u.max - lv) + '</i><small>' + (done ? 'Owned' : u.text[lv]) + '</small></div>' +
          '<div class="mbtn s' + (can ? ' y' : ' off') + '" data-go="b_' + u.id + '">' + (done ? 'OWNED' : cost + ' SCRIP') + '</div></div>';
      });
      const go = { p: () => { closeMenu(); fns.path(); }, x: () => { closeMenu(); fns.leave(); }, a: () => { closeMenu(); fns.ask(); }, w: () => { closeMenu(); fns.wager(); } };
      SC.UPGRADES.forEach(u => { go['b_' + u.id] = () => { fns.buy(u.id); draw(); U.freeze = true; }; });
      openMenu('<div class="card ledger"><h2>THE CROSSING</h2><p>Saved. Healed. Second chance back. Mr. Tally has the ledger open.</p>' +
        '<div class="purse">SCRIP <b>' + p.scrip + '</b></div><div class="ups">' + rows + '</div>' +
        '<div class="row">' + (fns.wager ? '<div class="mbtn s ask" data-go="w">WAGERS</div>' : '') + (fns.ask ? '<div class="mbtn s ask" data-go="a">ASK TALLY</div>' : '') + '<div class="mbtn s" data-go="p">CHANGE PATH</div><div class="mbtn y" data-go="x">GO ON</div></div></div>', go);
      U.freeze = true;
    };
    draw();
  };
  U.dead = function (onRetry) {
    openMenu('<div class="card"><h2>DEAD. AGAIN.</h2><p>No third chances. Mr. Tally closes the book.</p><div class="mbtn y" data-go="r">BACK TO THE LAST CROSSING</div></div>', { r: () => { closeMenu(); onRetry(); } });
    U.freeze = true;
  };
  U.end = function (st, onAgain) {
    openMenu('<div class="card"><div class="tag">FRIDAY NIGHT</div><h2 style="margin-top:8px">END OF FRIDAY</h2><p>Deacon Voss paid in full. Mother Mercy still owes. Dawn is a long way off.</p>' +
      '<table><tr><td>TIME</td><td>' + Math.floor(st.time / 60) + ' min ' + ('0' + Math.floor(st.time % 60)).slice(-2) + ' s</td></tr><tr><td>PATH</td><td>' + st.path + '</td></tr><tr><td>HOLLOWS PUT DOWN</td><td>' + st.kills + '</td></tr>' +
      (st.smart || st.straight ? '<tr><td>HIS MOUTH</td><td>' + (st.smart || 0) + ' smart, ' + (st.straight || 0) + ' straight</td></tr>' : '') + '<tr><td>PUT AWAY FOR GOOD</td><td>' + st.finishers + '</td></tr><tr><td>CLOSE SHAVES</td><td>' + st.perfect + ' (' + st.counters + ' countered)</td></tr><tr><td>CLUES</td><td>' + st.clues + ' of ' + SC.story.CLUES + ' &middot; ' + st.deds + ' deductions</td></tr>' +
      '<tr><td>IOUS</td><td>' + st.ious + ' of ' + st.iousTotal + '</td></tr><tr><td>RUTH</td><td>' + (st.ruth ? 'At rest' : 'Still hanging the washing') + '</td></tr><tr><td>CHALLENGE</td><td>' + st.diff + '</td></tr><tr><td>SECOND CHANCES USED</td><td>' + st.chances + '</td></tr></table>' +
      '<div class="row"><div class="mbtn y" data-go="p">ON TO SATURDAY</div></div></div>', { p: () => { closeMenu(); SC.toAct('weekend', 'new'); } });
    U.freeze = true;
  };

  /* ---------- HUD ---------- */
  U.showHud = on => $('hud').classList.toggle('off', !on);
  U.objective = function (t) { const o = $('obj'); if (o.dataset.t === t) return; o.dataset.t = t; o.textContent = voice(t); o.classList.remove('pop'); void o.offsetWidth; o.classList.add('pop'); };
  U.toast = function (t, dur) { const wait = Math.max(stage.chap, stage.place) - now(); if (wait > 0) { clearTimeout(U._qt); U._qt = setTimeout(() => U.toast(t, dur), wait + 120); return; } U._lastToast = [t, dur]; const el = $('toast'); el.innerHTML = fmt(t); el.classList.add('on'); clearTimeout(U._tt); U._tt = setTimeout(() => el.classList.remove('on'), (dur || 3.2) * 1000); };
  U.boss = function (e, name) { U.bossE = e; $('boss').classList.toggle('hide', !e); if (e) $('bossNm').textContent = name; };
  const _v = new THREE.Vector3(); let lastPrompt = '';
  U.hud = function (rdt) {
    if (waiting.length && !U.blocking()) { const w = waiting.shift(); if (w.at === SC.world.areaRoot && w.st === SC.story) U.say(w.lines, w.done); }
    const fight = !!(SC.combat && SC.combat.active); if (fight !== U._fight) { U._fight = fight; document.body.classList.toggle('infight', fight); }
    if (U.callT > 0 && !U.freeze) { U.callT -= rdt; if (U.callT <= 0) nextCallout(); }
    if (U.rad && !U.freeze) { U.rad.t -= rdt; if (U.rad.t <= 0) radioNext(); }
    if (U.barkT > 0) {
      U.barkT -= rdt; const el = $('bark'); if (U.barkT <= 0 || SC.cam.mode !== 'follow') { el.classList.remove('on'); U.barkT = 0; if (barkQ.length && SC.cam.mode === 'follow') { const b = barkQ.shift(); U.bark(b.text, b.dur, b.who, b.voice); } }
      else { const p = SC.player, w = U.barkWho; if (w && w.gone) { U.barkT = 0.01; } if (w) _v.set(w.pos.x, w.pos.y + (w.h || 1.8) + 0.6, w.pos.z).project(G.camera); else _v.set(p.pos.x, p.visY + 2.3, p.pos.z).project(G.camera); const iw = window.innerWidth, ih = window.innerHeight, bx = _v.z > 1 ? (_v.x > 0 ? 0 : iw) : (_v.x * 0.5 + 0.5) * iw;
        el.style.transform = 'translate(' + Math.max(130, Math.min(iw - 130, bx)) + 'px,' + Math.max(80, Math.min(ih - 30, (-_v.y * 0.5 + 0.5) * ih)) + 'px) translate(-50%,-100%)'; }
    }
    $('caseBtn').classList.toggle('hide', !SC.story.boardReady || !SC.story.boardReady());
    const mute = !!(U.pg || U.menuOpen || U.dlg); $('radio').classList.toggle('mute', mute && !U.dlg); $('bark').classList.toggle('mute', !!(U.pg || U.menuOpen));
    $('coach').classList.toggle('mute', mute || SC.cam.mode !== 'follow'); $('callout').classList.toggle('mute', !!(U.pg || U.menuOpen));
    const d = U.dlg;
    if (d && !d.full) { d.n += rdt * 62; const n = Math.floor(d.n); if (n >= d.text.length) { d.full = true; $('dlgTx').innerHTML = fmt(d.lines[d.i].text); } else { if (n % 3 === 0 && $('dlgTx').textContent.length !== n) SC.audio.sfx('blip'); $('dlgTx').textContent = d.text.slice(0, n); } }
    const p = SC.player, T = SC.T;
    $('hpFill').style.transform = $('hpLag').style.transform = 'scaleX(' + Math.max(0, p.hp / p.maxHp()) + ')';
    $('hpBar').style.width = 'calc(clamp(120px,30vw,250px) * ' + (p.maxHp() / T.hp) + ')';
    $('mFill').style.transform = 'scaleX(' + (p.meter / T.meter) + ')';
    $('tagCh').classList.toggle('used', p.chance <= 0); $('tagCh').classList.toggle('hide', !SC.flags.intro);
    const path = p.path ? SC.PATHS[p.path] : null, ready = path && p.meter >= p.cost();
    $('tagPw').classList.toggle('hide', !path); if (path) $('tagPw').textContent = path.power + (p.rank > 1 ? ' II' : '');
    $('tagEc').classList.toggle('hide', !p.echoes); if (p.echoes) $('tagEc').textContent = 'CLUES ' + p.echoes + '/' + SC.story.CLUES;
    if (U._sc !== p.scrip) { const el = $('tagSc'); el.classList.toggle('hide', !p.scrip); el.textContent = 'SCRIP ' + p.scrip; if (U._sc !== undefined && p.scrip > U._sc) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } U._sc = p.scrip; }
    $('bP').classList.toggle('low', !ready); $('bPl').innerHTML = (path ? path.btn : 'POWER') + (SC.input.device === 'touch' ? '' : '<small>' + SC.input.name('power') + '</small>');
    $('bPf').style.transform = 'scaleY(' + (path ? 1 - Math.min(1, p.meter / p.cost()) : 1) + ')';
    $('bL').classList.toggle('on', !!SC.cam.lock);
    if (U.bossE) { const k = Math.max(0, U.bossE.hp / U.bossE.maxHp); $('bossFill').style.transform = $('bossLag').style.transform = 'scaleX(' + k + ')'; }
    // what the Interact button would do right now
    let label = '', hot = false;
    if (p.control && p.state !== 'scripted' && !U.blocking()) {
      if (p.finishable()) { label = 'FINISH!'; hot = true; }
      else if (p.state === 'grab') { label = 'ATTACK: THROW'; hot = true; }
      else if (p.grabbable()) { label = 'GRAB!'; hot = true; if (SC.story.tip) SC.story.tip('throw'); }
      else if (!SC.combat.active) { const it = SC.world.nearestInteract(p.pos); if (it) label = it.label; }
    }
    if (label !== lastPrompt) {
      lastPrompt = label; $('bIl').innerHTML = (label || 'LOOK').replace(' ', '<br>') + (SC.input.device === 'touch' ? '' : '<small>' + SC.input.name(p.state === 'grab' ? 'attack' : 'interact') + '</small>'); $('bI').classList.toggle('hot', hot || !!label);
      $('prompt').classList.toggle('hide', !label); if (label) $('prompt').innerHTML = SC.input.glyph(p.state === 'grab' ? 'attack' : 'interact') + label;
    }
    // objective marker
    const g = SC.story.goal, el = $('goal');
    if (g && p.control && !U.blocking() && SC.cam.mode === 'follow') {
      const dist = Math.hypot(g.x - p.pos.x, g.z - p.pos.z, (g.y || 0) - p.pos.y);
      if (dist < 3.5) el.classList.add('hide');
      else {
        _v.set(g.x, (g.y || 0) + 1.6, g.z).project(G.camera); const w = window.innerWidth, h = window.innerHeight;
        let x = _v.x, y = _v.y; if (_v.z > 1) { x = -x; y = -y; const m = Math.max(Math.abs(x), Math.abs(y)) || 1; x /= m; y /= m; }
        x = SC.clamp(x, -0.9, 0.9); y = SC.clamp(y, -0.62, 0.72);
        el.classList.remove('hide'); el.style.transform = 'translate(' + ((x * 0.5 + 0.5) * w) + 'px,' + ((-y * 0.5 + 0.5) * h) + 'px)'; el.lastElementChild.textContent = Math.round(dist) + ' M';
      }
    } else el.classList.add('hide');
  };
})();
