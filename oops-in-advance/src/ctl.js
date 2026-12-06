// OOPS IN ADVANCE: the control strip. A slim pill along the bottom edge that always says what the buttons do right now,
// drawn in whatever you last touched: keys, an Xbox or PlayStation pad, or the touch buttons. Off in Options.
// With a mouse or a finger, its chips are buttons too: click SKIP, WALK AWAY, PAUSE.
// Also here: the mouse (hover picks, right-click backs out, the wheel scrolls menus) and pads without a standard mapping.
'use strict';
const CTL = { rects: [], h: 0 };
const ctlOn = () => SET.ctl !== 0;
// each item: [glyph token, label, click action]. A token is an action name for glyphFor, or '' for words only.
function ctlItems() {
  const p = G.p, H = G.hero, t = glyphMode() === 'touch';
  const cont = [['jump', t ? 'continue' : 'continue', 'jump']];
  switch (G.st) {
    case 'play': {
      if (!p || p.dead) return null;
      const L = [['move', 'move', null]];
      const inW = boxHas(p, 'W', 4);
      if (inW) L.push(['jump', 'swim', null]);
      else if (p.beef > 0) L.push(['jump', 'jump · hold to float', null]);
      else if (H && H.hover) L.push(['jump', 'jump · hold to hover', null]);
      else if (H && H.dj) L.push(['jump', 'jump · again in the air', null]);
      else L.push(['jump', 'jump · hold for higher', null]);
      if (p.beef > 0) L.push(['throw', 'bark', null]);
      else if (p.fork > 0) L.push(['throw', 'tuning fork', null]);
      else if (p.zuc > 0) L.push(['throw', H && H.zuc ? 'zucchini' : 'throw', null]);
      if (p.btn > 0) L.push(['btn', 'THE BUTTON', null]);
      if (X.talkTo) L.push([t || INPUT === 'pad' ? 'btn' : 'talk', 'talk', null]);
      if (G.boss && G.boss.st !== 'dead') L.push(['', 'stomp it when it opens up', null]);
      else if (!t && INPUT !== 'pad' && p.ground && !X.talkTo) L.push(['talk', 'look', null]);
      L.push(['pause', 'pause', 'start']);
      return L;
    }
    case 'run': {
      const r = G.run; if (!r || !p) return null;
      return [['lr', 'lanes', null], ['jump', 'jump', null], ['throw', 'spin', null], [t || INPUT === 'pad' ? 'btn' : 'talk', 'slide', null],
        ['', r.mode === 'chase' ? "don't look back" : 'Zeke runs on his own', null], ['pause', 'pause', 'start']];
    }
    case 'turn': return G.turn && G.turn.t > 60 ? [['jump', 'roll it', 'jump']] : [['', 'new angle', null]];
    case 'cards': return G.cards[G.cardI] && G.cards[G.cardI].moment ? momCtl() : [['jump', 'next', 'jump'], ['start', 'skip scene', 'start']];
    case 'ep': case 'actcard': return G.stT > 20 ? [['jump', 'roll the act', 'jump']] : null;
    case 'dead': return G.dead && G.dead.t > 40 ? [['jump', 'back to the checkpoint', 'jump']] : null;
    case 'couch': return G.couch && G.couch.picked < 0 ? [['lr', 'choose', null], ['jump', 'vote', 'jump']] : null;
    case 'wheel': {
      const W = G.wheel; if (!W) return null;
      if (W.st === 'ask') return [['jump', 'spin · 20 pate', 'jump'], ['back', 'walk away', 'back']];
      if (W.st === 'spin') return [['jump', 'tap to slow it', 'jump']];
      return W.t > 40 ? [['jump', 'on with the show', 'jump']] : null;
    }
    case 'bonus': return [['lr', 'pick', null], ['jump', 'take it', 'jump']];
    case 'clear': case 'nobody': return G.stT > 40 ? cont : null;
    case 'credits': return [['jump', 'hold: faster', null], ['start', 'skip', 'start']];
  }
  return null;
}
function ctlGlyph(tok) {
  if (tok === 'talk') return glyphMode() === 'keys' ? { cap: '↓' } : glyphMode() === 'touch' ? { word: 'PRESS' } : { dpad: 'ud' };
  return glyphFor(tok);
}
function drawCtl() {
  CTL.rects = []; CTL.h = 0;
  if (!ctlOn()) return;
  const L = ctlItems(); if (!L || !L.length) return;
  const size = 8.4, gap = 9, y = VH - 3.2;
  cx.save();
  const segs = L.map(([tok, lab, act]) => {
    const g = tok ? ctlGlyph(tok) : null; cx.font = `${size}px ${FB}`;
    const lw = cx.measureText(lab).width, gw = g ? glyphW(g, size) + 3 : 0; // measure the label before glyphW changes the font
    return { g, lab, act, gw, w: gw + lw };
  });
  const W = segs.reduce((a, s) => a + s.w, 0) + gap * (segs.length - 1) + 14;
  let x = VW / 2 - W / 2;
  cx.globalAlpha = 0.86; paper(RR(x, VH - 12.5, W, 13, 6.5), 'rgba(42,29,40,.78)', { sh: 0, line: 0 }); cx.globalAlpha = 1;
  x += 7;
  for (const s of segs) {
    if (s.act && (INPUT === 'touch' || INPUT === 'keys')) { cx.globalAlpha = 0.5; paper(RR(x - 3, VH - 11.5, s.w + 6, 11, 5), 'rgba(255,250,236,.14)', { sh: 0, line: 0 }); cx.globalAlpha = 1; }
    if (s.g) drawGlyph(s.g, x, y, size, { c: '#ffd23a' });
    text(s.lab, x + s.gw, y, { size, c: '#fff6e0' });
    if (s.act) CTL.rects.push({ x: x - 4, w: s.w + 8, act: s.act });
    x += s.w + gap;
  }
  cx.restore();
  CTL.h = 13;
}
// a click or tap on a chip in the strip is that button
function ctlTap() {
  if (!hit.tap || !TAP || TAP.y < VH - 15) return;
  const r = CTL.rects.find(q => TAP.x > q.x && TAP.x < q.x + q.w); if (!r) return;
  hit.tap = false; TAP = null; hit[r.act] = true; if (r.act === 'start') hit.pause = true; sfx.blip();
}

// ---------- the mouse ----------
const MOUSE = { x: -1, y: -1, moved: false };
cv.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const r = cv.getBoundingClientRect();
  MOUSE.x = (e.clientX - r.left) / r.width * VW; MOUSE.y = (e.clientY - r.top) / r.height * VH; MOUSE.moved = true;
});
cv.addEventListener('contextmenu', e => { e.preventDefault(); press('back'); setTimeout(() => release('back'), 60); });
cv.addEventListener('wheel', e => { if (G.st === 'ui' || G.st === 'pause' || G.st === 'menu' || G.st === 'dev') { e.preventDefault(); const k = e.deltaY > 0 ? (G.st === 'menu' ? 'right' : 'down') : (G.st === 'menu' ? 'left' : 'up'); press(k); setTimeout(() => release(k), 40); } }, { passive: false });
// hover picks: the menus look at MOUSE when it has moved since the last frame
function mouseHover() {
  if (!MOUSE.moved) return; MOUSE.moved = false; INPUT = INPUT === 'pad' ? 'keys' : INPUT;
  const mx = MOUSE.x, my = MOUSE.y;
  if ((G.st === 'ui' || G.st === 'pause') && typeof uiTop === 'function') {
    const f = uiTop(); if (f && f.rects) { const r = f.rects.find(q => mx > q.x && mx < q.x + q.w && my > q.y && my < q.y + q.h); if (r && f.sel !== r.i) { f.sel = r.i; sfx.blip(); } }
    if (f && f.id === 'files') for (let i = 0; i < 3; i++) if (mx > FILE_X(i) && mx < FILE_X(i) + 140 && my > 50 && my < 236 && f.sel !== i) { f.sel = i; sfx.blip(); }
  }
  if (G.st === 'menu') for (let i = 0; i < EPISODES.length; i++) if (mx > MENU_X(i) && mx < MENU_X(i) + 104 && my > 62 && my < 232 && G.menuSel !== i) { G.menuSel = i; sfx.select(); }
  if (G.st === 'couch' && G.couch && G.couch.picked < 0 && my > 80 && my < 200) { const s = mx < VW / 2 ? 0 : 1; if (G.couch.sel !== s) { G.couch.sel = s; sfx.select(); } }
  if (G.st === 'bonus' && G.bonus) for (let i = 0; i < 3; i++) { const x = 45 + i * 135; if (mx > x && mx < x + 120 && my > 168 && my < 232 && G.bonus.sel !== i) { G.bonus.sel = i; sfx.select(); } }
  if (G.st === 'dev' && typeof DEV_ROWS !== 'undefined') { const i = Math.floor((my - DEV_Y0 + 12) / DEV_DY); if (i >= 0 && i < DEV_ROWS.length && DEV.sel !== i) DEV.sel = i; }
}

// ---------- pads without the standard mapping ----------
// Some controllers (older or off-brand ones, some in Firefox) report raw buttons and a hat switch instead of the
// standard layout. Read the d-pad from the hat (axis 9) or from axes 6 and 7, and treat buttons 0-3 as the face buttons.
function padExtra(g) {
  const m = {};
  if (!g || g.mapping === 'standard') return m;
  const ax = g.axes || [];
  if (ax.length > 9 && ax[9] >= -1.05 && ax[9] <= 1.05) { // a hat: -1 up, then clockwise in sevenths
    const v = Math.round((ax[9] + 1) * 3.5) % 8; // 0 up, 1 up-right, 2 right, ... 7 up-left
    if (v === 7 || v === 0 || v === 1) m.up = 1; if (v >= 1 && v <= 3) m.right = 1; if (v >= 3 && v <= 5) m.down = 1; if (v >= 5 && v <= 7) m.left = 1;
  }
  if (ax.length > 7) { if (ax[6] < -0.5) m.left = 1; if (ax[6] > 0.5) m.right = 1; if (ax[7] < -0.5) m.up = 1; if (ax[7] > 0.5) m.down = 1; }
  const b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5));
  if (g.buttons.length < 16) { if (b(9) || b(7)) { m.start = 1; m.pause = 1; } }
  return m;
}

// ---------- the controller deck (a phone held upright): what's on, under the logo ----------
let DECK_TXT = '';
let MENU_DIM = false;
function deckInfo() {
  if (!TOUCH || T % 6) return;
  const dim = G.st === 'ui' || G.st === 'pause' || G.st === 'menu'; // menus: tap the rows; the buttons still work but let the panel show through
  if (dim !== MENU_DIM) { MENU_DIM = dim; document.body.classList.toggle('menus', dim); } const el = document.getElementById('deckSub'); if (!el) return;
  const E = EPISODES[G.ep], A = E && E.acts && E.acts[G.act];
  const t = { play: A && `Ep ${E.n} · ${A.title}`, run: A && `Ep ${E.n} · ${A.title}`, cards: 'Now showing', pause: 'Paused', ui: 'Main menu', menu: 'Pick an episode', title: 'A Mistake Bay platformer', credits: 'Roll the credits, Gerald', dead: "Rolling back the tape", couch: 'The couch is voting', wheel: "Mort's Wheel of Fortune", bonus: "Who's That J?" }[G.st] || (E ? `Episode ${E.n}: ${E.title}` : '');
  if (t !== DECK_TXT) { DECK_TXT = t; el.textContent = t; }
  // the captions
  let who = '', txt = '';
  if (G.st === 'cards') { const c = G.cards[G.cardI]; if (c && c.moment) { const D = MOMENTS[c.moment]; who = D.host; txt = 'QUICK JOB: ' + D.title + '. ' + (SET.cbs ? D.ask.replace('GREEN', 'BLUE') : D.ask); } else if (c && c.text) { who = c.who; txt = c.text; } }
  else if ((G.st === 'play' || G.st === 'run') && G.cap[0]) { who = G.cap[0].who; txt = G.cap[0].text; }
  const box = document.getElementById('cc'); if (!box) return;
  const key = who + '|' + txt; if (box.dataset.k === key) return; box.dataset.k = key;
  box.classList.toggle('off', !txt);
  if (txt) { const w = document.getElementById('ccWho'); w.textContent = who === 'narr' ? '' : (NAME[who] || who.toUpperCase()); w.style.color = COL[who] || '#8a5a2a'; document.getElementById('ccTxt').textContent = txt; }
}
