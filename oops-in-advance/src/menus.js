// OOPS IN ADVANCE: the menus.
// Title → PICK A FILE (three saves) → main menu (Continue, Episodes, Options, How to play, Controller, Credits) → the episode strip.
// In play, pause opens the pause menu (Resume, Restart act, Options, How to play, Quit).
// Everything works the same from a keyboard, a controller (any number of them, Xbox layout) or a touch screen.
'use strict';
const UI = { stack: [] };
const uiTop = () => UI.stack[UI.stack.length - 1];
function uiPush(id, o = {}) { UI.stack.push(Object.assign({ id, sel: 0, t: 0 }, o)); }
function uiPop() { UI.stack.pop(); if (!UI.stack.length) { if (G.st === 'pause') resumeGame(); else openMain(); } }

// ---------- getting in and out ----------
let FILES = [];
function filesRefresh() {
  FILES = [1, 2, 3].map(n => { const s = readSlot(n); return s && { s, pct: totalPct(s), r: resumeAt(s), aired: s.eps.filter(e => e.clear).length, time: playTime(s), at: s.at }; });
}
function openFiles() { G.st = 'ui'; G.stT = 0; UI.stack = []; filesRefresh(); uiPush('files', { sel: SLOT - 1 }); playSong('title'); }
function openMain(sel) { G.st = 'ui'; G.stT = 0; UI.stack = []; uiPush('main', { sel: sel || 0 }); playSong('title'); G.L = G.L || buildAct(0, 0); G.cap = []; }
function pauseGame() { G.st = 'pause'; G.stT = 0; UI.stack = []; uiPush('pause'); sfx.select(); }
function resumeGame() { UI.stack = []; G.st = G.L && G.L.run ? 'run' : 'play'; sfx.blip(); }

// ---------- toasts: little notes at the top, over everything ----------
const TOASTS = [];
function toast(msg, kind) { TOASTS.push({ msg, kind, t0: performance.now() }); if (TOASTS.length > 3) TOASTS.shift(); }
function onPadJoin(p) { toast(`${p.name} connected`, 'pad'); rumble(0.25, 0.5, 160); }
function onPadLeave(p) {
  toast(`${p.name} disconnected`, 'off');
  if (SET.autopause && (G.st === 'play' || G.st === 'run')) pauseGame();
}
// leaving the tab or the app: stop where you are, and hush the sound until you're back
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (G.st === 'play' || G.st === 'run') pauseGame(); if (typeof AC !== 'undefined' && AC && AC.state === 'running') AC.suspend(); }
  else if (typeof AC !== 'undefined' && AC && AC.state === 'suspended') AC.resume();
});
function drawPadIcon(x, y, s, col = '#2a2030') { // a small controller, centred on x,y
  cx.save(); cx.translate(x, y); cx.scale(s, s);
  cx.beginPath(); cx.moveTo(-8, -4); cx.lineTo(8, -4); cx.quadraticCurveTo(13, -4, 13, 2); cx.quadraticCurveTo(13, 7, 9, 6); cx.lineTo(5, 2); cx.lineTo(-5, 2);
  cx.lineTo(-9, 6); cx.quadraticCurveTo(-13, 7, -13, 2); cx.quadraticCurveTo(-13, -4, -8, -4); cx.closePath();
  cx.fillStyle = col; cx.fill(); cx.strokeStyle = INK; cx.lineWidth = 1 / s; cx.stroke();
  cx.fillStyle = '#fffaf0'; cx.fillRect(-9, -1.2, 5, 1.4); cx.fillRect(-7.2, -3, 1.4, 5);
  [[7, -2, '#f2c230'], [9, 0, '#e0453a'], [5, 0, '#3b7fe0'], [7, 2, '#5fb84a']].forEach(([bx, by, c]) => { cx.beginPath(); cx.arc(bx, by - 0.5, 1, 0, 7); cx.fillStyle = c; cx.fill(); });
  cx.restore();
}
function drawToasts() {
  const now = performance.now();
  for (let i = TOASTS.length - 1; i >= 0; i--) if (now - TOASTS[i].t0 > 3200) TOASTS.splice(i, 1);
  TOASTS.forEach((t, i) => {
    const age = now - t.t0, a = Math.min(1, age / 180, (3200 - age) / 300), y = 6 + i * 19 - (1 - Math.min(1, age / 180)) * 12;
    cx.globalAlpha = Math.max(0, a);
    cx.font = `9.5px ${FT}`; const w = cx.measureText(t.msg).width + (t.kind ? 30 : 16), x = VW - 6 - w;
    paper(RR(x, y, w, 16, 6), t.kind === 'off' ? '#ffd6cc' : '#fffaf0', { sh: 1.5 });
    if (t.kind) drawPadIcon(x + 13, y + 8.5, 0.68, t.kind === 'off' ? '#8a7a84' : '#2a2030');
    text(t.msg, x + (t.kind ? 23 : 8), y + 11.5, { size: 9.5, f: FT, c: INK });
    cx.globalAlpha = 1;
  });
}

// ---------- the screens ----------
const ONOFF = v => v ? 'On' : 'Off';
const clampI = (v, a, b) => Math.max(a, Math.min(b, v));
const PROMPTS = ['auto', 'xbox', 'ps', 'keys'], PROMPT_NAME = { auto: 'Auto', xbox: 'Xbox', ps: 'PlayStation', keys: 'Keyboard' };
const SCREENS = {
  files: { up: upFiles, draw: drawFiles, back: () => { sfx.blip(); G.st = 'title'; G.stT = 0; UI.stack = []; } },
  fileact: {
    pop: true, title: f => `FILE ${f.n}`,
    items: f => [
      { label: 'Play', go: () => { useSlot(f.n); sfx.win(); openMain(); } },
      { label: 'Copy to another file', go: () => uiPush('copyto', { n: f.n }) },
      { label: 'Erase', red: 1, go: () => uiPush('confirm', { msg: `Erase FILE ${f.n}? All of it. There is no undo. Not even in advance.`, sel: 0,
        yes: () => { eraseSlot(f.n); filesRefresh(); UI.stack.length = 1; sfx.boom(); toast(`FILE ${f.n} erased`); } }) },
      { label: 'Cancel', go: uiPop },
    ],
  },
  copyto: {
    pop: true, title: f => `Copy FILE ${f.n} to…`,
    items: f => [1, 2, 3].filter(n => n !== f.n).map(n => ({
      label: `FILE ${n}`, val: () => FILES[n - 1] ? `${FILES[n - 1].pct}% · will be replaced` : 'empty',
      go: () => {
        const doit = () => { copySlot(f.n, n); filesRefresh(); UI.stack.length = 1; uiTop().sel = n - 1; sfx.stamp(); toast(`FILE ${f.n} copied to FILE ${n}`); };
        if (FILES[n - 1]) uiPush('confirm', { msg: `FILE ${n} already has a save. Replace it?`, yes: doit }); else doit();
      },
    })).concat([{ label: 'Cancel', go: uiPop }]),
  },
  confirm: { pop: true, title: f => f.msg, items: f => [{ label: 'No', go: uiPop }, { label: 'Yes', red: 1, go: f.yes }] },
  main: {
    title: () => `FILE ${SLOT}`, x: 40, y: 76, rowH: 16, w: 196, draw: drawMainSide, back: f => { sfx.blip(); openFiles(); },
    items: () => {
      const r = resumeAt(), fresh = !SAVE.eps.some(e => e.clear || e.reached);
      return [
        { label: r ? (fresh ? 'Start the season' : 'Continue') : 'Rewatch', val: () => r ? `Ep ${r.ep + 1} · Act ${r.act + 1}` : 'all aired',
          go: () => { if (r) { sfx.win(); startEpisode(r.ep); } else toMenu(0); } },
        { label: 'Episodes', val: () => `${SAVE.eps.filter(e => e.clear).length} of ${EPISODES.length} aired`, go: () => { const q = resumeAt(); toMenu(q ? q.ep : G.menuSel || 0); } },
        { label: "Brick's Market", val: () => `${SAVE.jbank || 0} J`, go: openMarket },
        { label: 'Extras', val: () => 'scenes, cast, songs', go: () => uiPush('extras') },
        { label: 'Options', go: () => uiPush('options') },
        { label: 'How to play', go: () => uiPush('howto') },
        { label: 'Controller', val: () => PADS.length ? `${PADS.length} connected` : 'none found', go: () => uiPush('padtest') },
        { label: 'Credits', dis: () => !SAVE.eps[LAST].clear, val: () => SAVE.eps[LAST].clear ? '' : 'after the finale', go: startCredits },
        { label: 'Change file', go: openFiles },
      ];
    },
  },
  options: {
    title: () => 'OPTIONS', x: 74, y: 49, w: 332, rowH: 13.6,
    items: () => [
      { label: 'Music', bar: () => SET.music / 10, ch: d => { SET.music = clampI(SET.music + d, 0, 10); applyVol(); } },
      { label: 'Sound effects', bar: () => SET.sfx / 10, ch: d => { SET.sfx = clampI(SET.sfx + d, 0, 10); applyVol(); sfx.pate(); } },
      { label: 'Sound', val: () => muted ? 'Off (muted)' : 'On', ch: () => setMute(!muted), about: 'M mutes from anywhere.' },
      { label: 'Vibration', bar: () => SET.rumble / 10, off: () => !SET.rumble, ch: d => { SET.rumble = clampI(SET.rumble + d, 0, 10); rumble(0.6, 0.6, 160); },
        about: 'How hard the controller rumbles. 0 turns it off.' },
      { label: 'Stick dead zone', val: () => `${SET.dz}%`, ch: d => { SET.dz = clampI(SET.dz + d * 5, 5, 60); }, about: 'Raise it if Zeke walks on his own (a worn stick).' },
      { label: 'Button layout', val: () => PAD_LAYOUTS[SET.layout].name, ch: d => { SET.layout = (SET.layout + d + PAD_LAYOUTS.length) % PAD_LAYOUTS.length; },
        about: () => 'Controller: ' + PAD_LAYOUTS[SET.layout].about + '.' },
      { label: 'Button prompts', val: () => PROMPT_NAME[SET.glyph] || 'Auto', ch: d => { SET.glyph = PROMPTS[(PROMPTS.indexOf(SET.glyph) + d + PROMPTS.length) % PROMPTS.length]; },
        about: 'Auto shows whatever you last touched: keys, controller or screen.' },
      { label: 'Camera', val: () => ['Wide', 'Close', 'Closer'][SET.cam], ch: d => { SET.cam = (SET.cam + d + 3) % 3; },
        about: 'Close zooms in and pulls out for drops, speed and bosses. Hold down for a wide shot.' },
      { label: 'Screen shake', val: () => ['Off', 'Low', 'Full'][SET.shake], ch: d => { SET.shake = (SET.shake + d + 3) % 3; G.shake = 6; } },
      { label: 'Control strip', val: () => ONOFF(SET.ctl), ch: () => { SET.ctl = SET.ctl ? 0 : 1; } },
      { label: 'Pause if a controller unplugs', val: () => ONOFF(SET.autopause), ch: () => { SET.autopause = SET.autopause ? 0 : 1; } },
      { label: 'Access & assist', val: () => SET.assist ? ASSIST[SET.assist] : '', go: () => uiPush('access'), about: 'Assist, text speed, colour-safe colours, your own keys.' },
      { label: 'Reset options', go: () => uiPush('confirm', { msg: 'Put every option back the way it came?', yes: () => { Object.assign(SET, SET_DEF); applyVol(); saveSet(); uiPop(); toast('Options reset'); } }) },
      { label: 'Back', go: uiPop },
    ],
  },
  howto: { tapOut: 1, title: () => 'HOW TO PLAY', draw: drawHowto, x: 140, y: 233, w: 200, items: () => [{ label: 'Back', go: uiPop }] },
  padtest: { up: upPadTest, draw: drawPadTest },
  pause: {
    title: () => 'WHAT NOW?', x: 262, y: 82, w: 190, draw: drawPauseSide, back: resumeGame,
    items: () => [
      { label: 'Resume', go: resumeGame },
      { label: 'Restart act', go: () => uiPush('confirm', { msg: 'Start this act over from the top?', yes: () => { UI.stack = []; loadAct(G.act); G.st = 'actcard'; G.stT = 0; sfx.rim(); } }) },
      { label: "Brick's Market", val: () => `${SAVE.jbank || 0} J`, go: openMarket },
      { label: 'Options', go: () => uiPush('options') },
      { label: 'How to play', go: () => uiPush('howto') },
      { label: 'Controller', val: () => PADS.length ? `${PADS.length} connected` : '', go: () => uiPush('padtest') },
      { label: 'Quit to main menu', red: 1, go: () => uiPush('confirm', { msg: 'Quit to the main menu? You keep every act you finished. This one starts over.', yes: () => { G.st = 'ui'; G.run = null; openMain(); } }) },
    ],
  },
};

// ---------- running a list ----------
function uiActivate(it) {
  if (!it) return;
  if (it.dis && it.dis()) { sfx.wrong(); return; }
  if (it.go) { sfx.select(); it.go(); }
  else if (it.ch) { it.ch(1); sfx.select(); saveSet(); }
}
function upList(f, S) {
  const items = S.items(f), n = items.length;
  f.sel = clampI(f.sel, 0, n - 1);
  if (nav('down')) { f.sel = (f.sel + 1) % n; sfx.blip(); }
  if (nav('up')) { f.sel = (f.sel + n - 1) % n; sfx.blip(); }
  const it = items[f.sel];
  const dl = nav('left'), dr = nav('right');
  if ((dl || dr) && it.ch) { it.ch(dl ? -1 : 1); sfx.select(); saveSet(); }
  if (hit.ok && f.t > 3) { uiActivate(it); return; }
  if (hit.back && f.t > 3) { sfx.blip(); if (S.back) S.back(f); else uiPop(); return; }
  if (hit.tap && TAP && f.rects) {
    const r = f.rects.find(q => TAP.x > q.x && TAP.x < q.x + q.w && TAP.y > q.y && TAP.y < q.y + q.h);
    if (r) { const t = items[r.i]; if (t.ch && !t.go) { f.sel = r.i; t.ch(TAP.x < r.x + r.w * 0.55 ? -1 : 1); sfx.select(); saveSet(); } else { f.sel = r.i; uiActivate(t); } }
    else if (S.pop || S.tapOut) { sfx.blip(); uiPop(); }
  }
}
function upUI() {
  const f = uiTop(); if (!f) { openMain(); return; }
  f.t++;
  // the pause button always resumes, however deep you are
  if (G.st === 'pause' && (hit.pause || (hit.start && !hit.ok)) && f.t > 3) { resumeGame(); return; }
  const S = SCREENS[f.id];
  if (S.up) S.up(f, S); else upList(f, S);
}

// ---------- drawing ----------
function drawList(f, S, x, y, w) {
  const items = S.items(f), rowH = S.rowH || 19;
  f.rects = [];
  items.forEach((it, i) => {
    const ry = y + i * rowH, on = i === f.sel, dis = it.dis && it.dis();
    if (on) paper(RR(x, ry - 13, w, rowH - 2, 5), '#ffe680', { sh: 0, line: 0.6 });
    if (on) text('▶', x + 4, ry - 1, { size: 8, c: '#c83838' });
    text(it.label, x + 14, ry, { size: rowH < 18 ? 11 : 12, f: FT, c: dis ? '#b8acb0' : it.red ? '#c83838' : INK });
    const vx = x + w - 8, arrows = it.ch && on;
    if (it.bar) {
      const bw = 80, v = it.bar(), bx = vx - bw - (arrows ? 10 : 0);
      paper(RR(bx, ry - 8, bw, 7, 3.5), '#e8dccb', { sh: 0, line: 0.6 });
      if (v > 0) paper(RR(bx, ry - 8, bw * v, 7, 3.5), '#ffd23a', { sh: 0, line: 0.6 });
      text(it.off && it.off() ? 'off' : String(Math.round(v * 10)), bx - 5, ry, { size: 10, al: 'right', c: '#6a5a64' });
      if (arrows) { text('◀', bx - 22, ry, { size: 9, c: '#6a5a64' }); text('▶', vx, ry, { size: 9, al: 'right', c: '#6a5a64' }); }
    } else {
      const v = it.val ? it.val() : '';
      if (v) text((arrows ? '◀ ' : '') + v + (arrows ? ' ▶' : ''), vx, ry, { size: 11, al: 'right', c: '#6a5a64' });
    }
    f.rects.push({ x, y: ry - 13, w, h: rowH - 2, i });
  });
  const it = items[f.sel]; if (it && it.about) { const a = typeof it.about === 'function' ? it.about() : it.about; text(a, x + w / 2, y + items.length * rowH + 4, { size: 10.5, al: 'center', c: '#8a5a2a' }); }
}
function footer(s) {
  if (TOUCH && INPUT === 'touch') s = s.replace(/\{ud\}[^·]*·\s*/, '').replace(/\{lr\} change/, 'tap a side to change').replace(/\{ok\} select/, 'tap to pick').replace(/\{back\} [a-z ]+/, '').replace(/(\s*·\s*)+$/, '').replace(/^(\s*·\s*)+/, '').replace(/·(\s*·)+/g, '·');
  ptext(s, VW / 2, VH - 8, { size: 10.5, al: 'center', c: '#fff6e0', out: 2.5 });
}
function drawScreen(f) {
  const S = SCREENS[f.id];
  if (S.pop) {
    cx.fillStyle = 'rgba(20,12,24,.55)'; cx.fillRect(0, 0, VW, VH);
    const items = S.items(f), lines = wrap(S.title(f), 250, 13), h = 30 + lines.length * 15 + items.length * 19;
    const x = VW / 2 - 140, y = VH / 2 - h / 2;
    paper(RR(x, y, 280, h, 10), '#fffaf0', { sh: 3 });
    lines.forEach((l, i) => text(l, VW / 2, y + 22 + i * 15, { size: 13, f: i === 0 && lines.length === 1 ? FT : FB, al: 'center', c: INK }));
    drawList(f, S, x + 16, y + 30 + lines.length * 15 + 8, 248);
    return;
  }
  if (S.draw && S.up) { S.draw(f, S); return; }
  if (S.draw) S.draw(f, S);
  if (S.items) {
    const x = S.x || 110, w = S.w || 260, y = S.y || 70, n = S.items(f).length, rowH = S.rowH || 19;
    if (f.id !== 'howto') {
      const tight = rowH < 18;
      paper(RR(x - 12, y - (tight ? 38 : 42), w + 24, n * rowH + (tight ? 46 : 60), 10), '#fffaf0', { sh: 3 });
      text(S.title(f), x + w / 2, y - (tight ? 17 : 18), { size: tight ? 18 : 20, f: FT, al: 'center', c: COL.zeke, out: 3.5 });
    }
    drawList(f, S, x, y, w);
  }
}
function drawUI() {
  if (G.st === 'pause') {
    if (G.L && G.L.run && G.run) drawRun(true); else drawWorld();
    cx.fillStyle = 'rgba(20,12,24,.6)'; cx.fillRect(0, 0, VW, VH);
  } else {
    const r = resumeAt(), th = EPISODES[r ? r.ep : 0].theme;
    drawBGT(th, T * 0.4, 0, false);
    cx.fillStyle = 'rgba(20,12,24,.45)'; cx.fillRect(0, 0, VW, VH);
  }
  // draw from the last full screen up through any pop-ups on it
  let i0 = UI.stack.length - 1; while (i0 > 0 && SCREENS[UI.stack[i0].id].pop) i0--;
  for (let i = i0; i < UI.stack.length; i++) drawScreen(UI.stack[i]);
  const f = uiTop(); if (!f) return;
  if (f.id === 'files' || f.id === 'padtest') return;
  footer(SCREENS[f.id].pop || !(SCREENS[f.id].items ? SCREENS[f.id].items(f) : []).some(it => it.ch) ? '{ud} choose  ·  {ok} select  ·  {back} back' : '{ud} choose  ·  {lr} change  ·  {ok} select  ·  {back} back');
}

// ---------- PICK A FILE ----------
const FILE_X = i => 22 + i * 148;
function upFiles(f) {
  if (nav('left') || nav('up')) { f.sel = (f.sel + 2) % 3; sfx.blip(); }
  if (nav('right') || nav('down')) { f.sel = (f.sel + 1) % 3; sfx.blip(); }
  let go = hit.ok && f.t > 3 ? f.sel : -1;
  if (hit.tap && TAP) for (let i = 0; i < 3; i++) if (TAP.x > FILE_X(i) && TAP.x < FILE_X(i) + 140 && TAP.y > 50 && TAP.y < 236) { if (f.sel === i) go = i; else { f.sel = i; sfx.blip(); } }
  if (hit.tap && TAP && TAP.y > 244) { SCREENS.files.back(); return; }
  if (hit.back && f.t > 3) { SCREENS.files.back(); return; }
  if (go < 0) return;
  const n = go + 1;
  if (FILES[go]) { sfx.select(); uiPush('fileact', { n }); }
  else { useSlot(n); filesRefresh(); sfx.win(); toast(`FILE ${n}: a new season`); openMain(); }
}
function drawFiles(f) {
  text('PICK A FILE', VW / 2, 34, { size: 22, f: FT, al: 'center', c: '#ffd23a', out: 4 });
  for (let i = 0; i < 3; i++) {
    const x = FILE_X(i), on = f.sel === i, y = on ? 48 : 54, F = FILES[i];
    paper(RR(x, y, 140, 180, 9), on ? '#fffaf0' : '#efe5d3', { sh: on ? 4 : 2, line: on ? 2 : 1 });
    paper(RR(x + 8, y + 8, 124, 22, 6), on ? '#ffd23a' : '#e8dccb', { sh: 0, line: 0.8 });
    text(`FILE ${i + 1}`, x + 70, y + 24, { size: 14, f: FT, al: 'center', c: INK });
    if (i + 1 === SLOT && F) text('last used', x + 132, y + 42, { size: 9, al: 'right', c: '#8a5a2a' });
    if (!F) {
      text('EMPTY', x + 70, y + 92, { size: 18, f: FT, al: 'center', c: '#b8acb0' });
      text('A new season.', x + 70, y + 110, { size: 12, al: 'center', c: '#8a7a84' });
      text('Nothing has gone wrong yet.', x + 70, y + 124, { size: 11, al: 'center', c: '#8a7a84' });
      drawZeke(x + 60, y + 168, 1, { ph: on ? T * 0.18 : 0 }); drawBeef(x + 86, y + 168, -1, { ph: 0, judge: !on });
      continue;
    }
    text(`${F.pct}%`, x + 14, y + 66, { size: 28, f: FT, c: F.pct >= 100 ? '#3f9a3a' : INK });
    paper(RR(x + 14, y + 74, 112, 6, 3), '#e8dccb', { sh: 0, line: 0.5 }); if (F.pct) paper(RR(x + 14, y + 74, 112 * F.pct / 100, 6, 3), F.pct >= 100 ? '#7ad86a' : '#ffd23a', { sh: 0, line: 0.5 });
    if (F.r) { text(`Episode ${F.r.ep + 1}, act ${F.r.act + 1}`, x + 14, y + 98, { size: 12, f: FT }); wrap(EPISODES[F.r.ep].title, 112, 11).slice(0, 2).forEach((l, k) => text(l, x + 14, y + 112 + k * 12, { size: 11, c: '#6a5a64' })); }
    else { text('Season complete', x + 14, y + 98, { size: 12, f: FT, c: '#3f9a3a' }); text('Every episode aired.', x + 14, y + 112, { size: 11, c: '#6a5a64' }); }
    for (let e = 0; e < EPISODES.length; e++) paper(CI(x + 20 + e * 16.5, y + 146, 5), F.s.eps[e].clear ? '#7ad86a' : unlocked(e, F.s) ? '#ffd23a' : '#e8dccb', { sh: 0, line: 0.6 });
    text(`played ${F.time}`, x + 14, y + 170, { size: 10.5, c: '#8a7a84' });
    if (F.at) text(new Date(F.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), x + 126, y + 170, { size: 10.5, al: 'right', c: '#8a7a84' });
  }
  footer(TOUCH && INPUT === 'touch' ? 'tap a file, tap again to open  ·  tap here for the title' : '{lr} choose a file  ·  {ok} open  ·  {back} title');
}

// ---------- the main menu's other half: the file at a glance ----------
function drawMainSide(f) {
  cx.save(); cx.translate(VW - 120, 0); cx.rotate(-0.04);
  text('OOPS IN', 0, 44, { size: 26, f: FT, al: 'center', c: '#ffd23a', out: 4.5 });
  text('ADVANCE', 0, 72, { size: 26, f: FT, al: 'center', c: '#ffd23a', out: 4.5 });
  cx.restore();
  const x = VW - 206, y = 96, pct = totalPct();
  paper(RR(x, y, 172, 86, 9), '#fffaf0', { sh: 3 });
  text(`FILE ${SLOT}`, x + 12, y + 20, { size: 12, f: FT, c: '#8a5a2a' });
  text(`${pct}%`, x + 160, y + 24, { size: 22, f: FT, al: 'right', c: pct >= 100 ? '#3f9a3a' : INK });
  paper(RR(x + 12, y + 32, 148, 6, 3), '#e8dccb', { sh: 0, line: 0.5 }); if (pct) paper(RR(x + 12, y + 32, 148 * pct / 100, 6, 3), '#ffd23a', { sh: 0, line: 0.5 });
  for (let e = 0; e < EPISODES.length; e++) paper(CI(x + 20 + e * 22, y + 54, 6), SAVE.eps[e].clear ? '#7ad86a' : unlocked(e) ? '#ffd23a' : '#e8dccb', { sh: 0, line: 0.6 });
  for (let e = 0; e < EPISODES.length; e++) text(String(e + 1), x + 20 + e * 22, y + 57.5, { size: 8.5, f: FT, al: 'center', c: INK });
  text(`played ${playTime(SAVE)}  ·  swear jar: who's counting`, x + 12, y + 77, { size: 10, c: '#8a7a84' });
  drawZeke(VW - 140, 232, 1, { ph: T * 0.12 }); drawBeef(VW - 108, 232, -1, { ph: T * 0.12, judge: (T % 240) < 50 });
}
// ---------- how to play: both control sets, side by side ----------
function drawHowto() {
  paper(RR(30, 12, VW - 60, 236, 10), '#fffaf0', { sh: 3 }); // ends above the footer strip
  text('HOW TO PLAY', VW / 2, 38, { size: 20, f: FT, al: 'center', c: COL.zeke, out: 3.5 });
  const fam = SET.glyph === 'ps' || (SET.glyph === 'auto' && padKindNow === 'ps') ? 'ps' : 'xbox';
  const rows = [['Move', 'move'], ['Jump (hold for higher)', 'jump'], ['Throw what you carry', 'throw'], ['Press the big button', 'btn'], ['Pause', 'pause']];
  const touch = glyphMode() === 'touch'; // on a phone, the first column is the buttons on the screen
  const PADB = { move: ['the pad', '#6a5a64'], jump: ['JUMP', '#ffd23a'], throw: ['THROW', '#7ad86a'], btn: ['PRESS', '#e84a4a'], pause: ['PAUSE', '#d8d0c8'] };
  text(touch ? 'ON SCREEN' : 'KEYBOARD', 300, 58, { size: 11, f: FT, al: 'center', c: '#8a5a2a' });
  text(fam === 'ps' ? 'CONTROLLER' : 'XBOX CONTROLLER', 400, 58, { size: 11, f: FT, al: 'center', c: '#8a5a2a' });
  rows.forEach(([lab, a], i) => {
    const y = 80 + i * 22;
    text(lab, 50, y, { size: 13 });
    if (touch) { const [t, c] = PADB[a]; cx.font = `9px ${FT}`; const w = Math.max(30, cx.measureText(t).width + 14); paper(RR(300 - w / 2, y - 11, w, 15, 7.5), c, { sh: 1, line: 0.8 }); text(t, 300, y - 0.5, { size: 9, f: FT, al: 'center', c: c === '#e84a4a' ? '#fff' : INK }); }
    else { const gk = glyphFor(a, 'keys'); drawGlyph(gk, 300 - glyphW(gk, 13) / 2, y, 13); }
    const gp = glyphFor(a, fam); drawGlyph(gp, 400 - glyphW(gp, 13) / 2, y, 13);
  });
  text(touch ? 'Tap a row to pick it, tap outside to go back. ♪ mutes.' : 'Menus: ↑ ↓ or the stick to choose, Z / Enter / A to pick, Esc / B to go back. M mutes.', VW / 2, 200, { size: 11, al: 'center', c: '#6a5a64' });
  text(`Controller layout: ${PAD_LAYOUTS[SET.layout].name} (${PAD_LAYOUTS[SET.layout].about}). Change it in Options.`, VW / 2, 214, { size: 10.5, al: 'center', c: '#6a5a64' });
}
// ---------- the pause menu's left half ----------
function drawPauseSide() {
  paper(RR(22, 36, 214, 182, 10), '#fffaf0', { sh: 3 });
  text('PAUSED', 129, 66, { size: 26, f: FT, al: 'center', c: COL.zeke, out: 4 });
  text(`Episode ${G.ep + 1}: ${EP().title}`, 129, 86, { size: 11, f: FT, al: 'center', c: '#8a5a2a' });
  wrap(`Act ${G.act + 1}: ${EP().acts[G.act].title}`, 196, 11.5).slice(0, 2).forEach((l, i) => text(l, 129, 101 + i * 13, { size: 11.5, al: 'center', c: '#6a5a64' }));
  text(`Pate ${G.pateGot}  ·  J ${G.J}/3  ·  Patch notes ${G.notes}/3`, 129, 134, { size: 12, al: 'center' });
  text(`Lives ${G.lives}  ·  Swear jar ${G.jar}`, 129, 150, { size: 12, al: 'center' });
  { // what's still out there in this act, counting the old save and this visit
    const ids = SAVE.eps[G.ep].ids || {}, left = { J: 0, note: 0, sav: 0 };
    for (const [k, t] of KEEP[G.ep]) { const m = /^(\d+):/.exec(k); if ((m ? +m[1] : 0) === G.act && t in left && !ids[k] && !G.got[k]) left[t]++; }
    const bits = [left.J && `${left.J} J`, left.note && `${left.note} note${left.note > 1 ? 's' : ''}`, left.sav && "Diane's stash"].filter(Boolean);
    text(bits.length ? 'Still out there: ' + bits.join(' · ') : 'Every J and note in this act: found', 129, 168, { size: 9.5, f: FT, al: 'center', c: bits.length ? '#c84a3a' : '#3a8a3a' });
  }
  text('Our sponsor: the Gas-N-Go. Air is free.', 129, 189, { size: 10, al: 'center', c: '#8a7a84' });
  text(`FILE ${SLOT}  ·  played ${playTime(SAVE)}`, 129, 209, { size: 10, al: 'center', c: '#8a7a84' });
}

// ---------- the controller test ----------
function upPadTest(f) {
  f.pi = clampI(f.pi || 0, 0, Math.max(0, PADS.length - 1));
  const P = PADS[f.pi];
  f.hb = held.back ? (f.hb || 0) + 1 : 0;
  // with a pad, B is a button under test, so hold it to leave; Esc or a tap leaves at once
  if ((hit.back && (INPUT !== 'pad' || !P)) || f.hb > 45 || (hit.tap && f.t > 5)) { sfx.blip(); uiPop(); return; }
  if (PADS.length > 1 && hit.view) { f.pi = (f.pi + 1) % PADS.length; sfx.select(); }
  if (P && held.lb && held.rb && (hit.lb || hit.rb)) {
    if (!SET.rumble) toast('Vibration is off in Options');
    else if (!P.rumble) toast('This controller does not report rumble to the browser');
    const keep = INPUT; INPUT = 'pad'; rumble(1, 1, 600); INPUT = keep;
  }
}
function drawPadTest(f) {
  paper(RR(18, 10, VW - 36, VH - 32, 10), '#fffaf0', { sh: 3 });
  text('CONTROLLER TEST', VW / 2, 34, { size: 18, f: FT, al: 'center', c: COL.zeke, out: 3 });
  const P = PADS[f.pi || 0];
  if (!P) {
    drawPadIcon(VW / 2, 110, 4, '#8a7a84');
    text('No controller found.', VW / 2, 160, { size: 16, f: FT, al: 'center' });
    text('Plug one in (or pair it), then press any button on it:', VW / 2, 180, { size: 12, al: 'center', c: '#6a5a64' });
    text('browsers keep controllers hidden until you do.', VW / 2, 194, { size: 12, al: 'center', c: '#6a5a64' });
    footer(TOUCH && INPUT === 'touch' ? 'tap to go back' : '{back} back');
    return;
  }
  text(`${P.name}${PADS.length > 1 ? `  (${(f.pi || 0) + 1} of ${PADS.length})` : ''}`, VW / 2, 52, { size: 12, f: FT, al: 'center', c: '#8a5a2a' });
  text(`${P.std ? 'standard layout' : 'non-standard layout: buttons may be mixed up'}  ·  rumble ${P.rumble ? 'yes' : 'no'}  ·  slot ${P.i + 1}`, VW / 2, 66, { size: 10, al: 'center', c: '#8a7a84' });
  const fam = P.kind === 'ps' ? 'ps' : 'xbox', B = i => P.b[i] || 0, on = i => B(i) > 0.5;
  cx.save(); cx.translate(VW / 2, 142);
  // triggers and bumpers
  [[-1, 6, 4], [1, 7, 5]].forEach(([s, t, bmp]) => {
    paper(RR(s * 78 - 16, -70, 32, 16, 5), '#e8dccb', { sh: 0, line: 0.8 });
    if (B(t) > 0.02) paper(RR(s * 78 - 16, -70 + 16 * (1 - B(t)), 32, 16 * B(t), 4), '#ffd23a', { sh: 0, line: 0 });
    text((fam === 'ps' ? PS_NAMES : PAD_NAMES)[t], s * 78, -58, { size: 9, f: FT, al: 'center' });
    paper(RR(s * 78 - 26, -50, 52, 11, 5), on(bmp) ? '#ffd23a' : '#d8ccbb', { sh: 0, line: 0.8 });
    text((fam === 'ps' ? PS_NAMES : PAD_NAMES)[bmp], s * 78, -41.5, { size: 8.5, f: FT, al: 'center' });
  });
  // the body
  paper(() => { cx.beginPath(); cx.moveTo(-70, -38); cx.lineTo(70, -38); cx.quadraticCurveTo(112, -38, 120, 10); cx.quadraticCurveTo(128, 62, 96, 62); cx.quadraticCurveTo(74, 62, 54, 26);
    cx.lineTo(-54, 26); cx.quadraticCurveTo(-74, 62, -96, 62); cx.quadraticCurveTo(-128, 62, -120, 10); cx.quadraticCurveTo(-112, -38, -70, -38); cx.closePath(); }, '#3a3040', { sh: 2 });
  // sticks
  [[-74, -12, 0, 1, 10], [40, 18, 2, 3, 11]].forEach(([x, y, ax, ay, bi]) => {
    cx.beginPath(); cx.arc(x, y, 15, 0, 7); cx.fillStyle = '#211a26'; cx.fill(); cx.strokeStyle = '#6a5a64'; cx.lineWidth = 1; cx.stroke();
    cx.beginPath(); cx.arc(x, y, 15 * SET.dz / 100, 0, 7); cx.strokeStyle = 'rgba(255,210,58,.4)'; cx.stroke();
    const sx = x + (P.ax[ax] || 0) * 10, sy = y + (P.ax[ay] || 0) * 10;
    cx.beginPath(); cx.arc(sx, sy, 9, 0, 7); cx.fillStyle = on(bi) ? '#ffd23a' : '#8a7a84'; cx.fill(); cx.strokeStyle = INK; cx.stroke();
  });
  // d-pad
  [[12, 0, -9], [13, 0, 9], [14, -9, 0], [15, 9, 0]].forEach(([bi, dx, dy]) => { cx.fillStyle = on(bi) ? '#ffd23a' : '#8a7a84'; cx.fillRect(-40 + dx - 4.5, 18 + dy - 4.5, 9, 9); });
  cx.fillStyle = '#8a7a84'; cx.fillRect(-44.5, 13.5, 9, 9);
  // face buttons
  [[0, 74, 4], [1, 87, -9], [2, 61, -9], [3, 74, -22]].forEach(([bi, x, y]) => drawGlyph({ face: bi, fam }, x - 8.75, y + 4.9, 14, { lit: on(bi) }));
  // view, menu, guide
  [[8, -16, -14], [9, 16, -14], [16, 0, -26]].forEach(([bi, x, y]) => { cx.beginPath(); cx.arc(x, y, bi === 16 ? 7 : 4.5, 0, 7); cx.fillStyle = on(bi) ? '#ffd23a' : '#8a7a84'; cx.fill(); cx.strokeStyle = INK; cx.stroke(); });
  cx.restore();
  // what the game hears right now
  const acts = ['left', 'right', 'up', 'down', 'jump', 'throw', 'btn', 'start'].filter(k => held[k]);
  text(acts.length ? 'Game hears: ' + acts.join(' · ') : 'Press things. They light up.', VW / 2, 222, { size: 11.5, al: 'center', c: acts.length ? '#c83838' : '#8a7a84' });
  footer(`{lb}+{rb} rumble test${PADS.length > 1 ? '  ·  VIEW next controller' : ''}  ·  hold {back} (or Esc) to go back`);
}
