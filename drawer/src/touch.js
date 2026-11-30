// ---- on-screen controller for phones and tablets ----
// One more player device ('touch'), so a phone joins like a controller: tap A on the join screen.
// Held upright: the game sits at the top and a handheld-style controller fills the space below.
// Held sideways: the controls float over the corners of the game.
var PAD = null;   // var: core.js resize() can call layoutPad() before this file runs
function makePad() {
  if (!TOUCHUI || PAD) return;
  const css = document.createElement('style');
  css.textContent = `
    html, body { touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; overscroll-behavior: none; }
    #pad { position: fixed; left: 0; top: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 5; font-family: system-ui, sans-serif; }
    #pad .zone { position: absolute; pointer-events: auto; }
    #pad .base { position: absolute; border-radius: 50%; border: 3px solid rgba(255,244,224,0.55); background: rgba(0,0,0,0.25); transform: translate(-50%,-50%); pointer-events: none; }
    #pad .knob { position: absolute; border-radius: 50%; background: rgba(255,244,224,0.85); border: 3px solid #2b1d12; transform: translate(-50%,-50%); pointer-events: none; }
    #pad .btn { position: absolute; border-radius: 50%; pointer-events: auto; display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 800; border: 3px solid #2b1d12; box-shadow: 0 4px 0 #2b1d12; text-shadow: 0 2px 0 rgba(0,0,0,0.45); }
    #pad .btn.down { transform: translateY(3px); box-shadow: 0 1px 0 #2b1d12; filter: brightness(1.25); }
    #pad .btn small { display: block; font-size: 10px; font-weight: 700; opacity: 0.9; margin-top: -2px; }
    #pad .pill { border-radius: 14px; }
    #pad.side .btn, #pad.side .knob { opacity: 0.72; }
    #pad .deck { position: absolute; left: 0; right: 0; bottom: 0; background: linear-gradient(#3a2618, #24170e); border-top: 4px solid #2b1d12; pointer-events: none; }
    #pad .deck:before { content: 'DRAWERBOUND'; position: absolute; left: 0; right: 0; top: 8px; text-align: center; color: #ffd24a; opacity: 0.35; font: 900 13px system-ui; letter-spacing: 4px; }
  `;
  document.head.appendChild(css);
  const vp = document.querySelector('meta[name=viewport]'); if (vp) vp.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  const root = document.createElement('div'); root.id = 'pad'; document.body.appendChild(root);
  const el = (cls, parent = root) => { const e = document.createElement('div'); e.className = cls; parent.appendChild(e); return e; };
  const deck = el('deck'), zone = el('zone'), base = el('base'), knob = el('knob');
  PAD = { root, deck, zone, base, knob, btns: {}, stick: null };
  // the stick floats: it appears wherever your thumb lands in the left zone
  const R = () => PAD.r;
  const move = e => {
    const s = PAD.stick; if (!s || e.pointerId !== s.id) return;
    let dx = e.clientX - s.cx, dy = e.clientY - s.cy; const d = Math.hypot(dx, dy), r = R();
    if (d > r) { dx *= r / d; dy *= r / d; }
    knob.style.left = s.cx + dx + 'px'; knob.style.top = s.cy + dy + 'px';
    const m = Math.hypot(dx, dy) / r; TOUCH.x = m < 0.2 ? 0 : dx / r; TOUCH.y = m < 0.2 ? 0 : dy / r;
  };
  const end = e => { const s = PAD.stick; if (!s || e.pointerId !== s.id) return; PAD.stick = null; TOUCH.x = TOUCH.y = 0; restStick(); };
  zone.addEventListener('pointerdown', e => { e.preventDefault(); zone.setPointerCapture(e.pointerId); PAD.stick = { id: e.pointerId, cx: e.clientX, cy: e.clientY }; base.style.left = knob.style.left = e.clientX + 'px'; base.style.top = knob.style.top = e.clientY + 'px'; base.style.opacity = 1; });
  zone.addEventListener('pointermove', move); zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  // face buttons, laid out like a controller: Y top, X left, B right, A bottom
  const defs = [['a', 'A', BTN.A, 'jump'], ['b', 'B', BTN.B, 'grab'], ['x', 'X', BTN.X, 'hit'], ['y', 'Y', BTN.Y, 'dash'], ['rb', 'RB', BTN.RB, 'special'], ['start', '❚❚', '#6b5a48', ''], ['emo', '☺', '#b03a5b', '']];
  for (const [id, label, col, hint] of defs) {
    const b = el('btn'); b.style.background = col; b.innerHTML = label + (hint ? `<small>${hint}</small>` : '');
    if (id === 'rb' || id === 'start') b.classList.add('pill');
    const down = e => {
      e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down');
      if (id === 'emo') TOUCH.emo = pick(['u', 'r', 'dn', 'l']); else { TOUCH.b[id] = true; TTAP.add(id); }
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (err) { }
    };
    const up = () => { b.classList.remove('down'); if (id === 'emo') TOUCH.emo = ''; else TOUCH.b[id] = false; };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    PAD.btns[id] = b;
  }
  addEventListener('contextmenu', e => e.preventDefault());
  // no pinch zoom or double-tap zoom on iPhone
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  layoutPad();
}
function restStick() {
  const P = PAD; if (!P || P.stick) return;
  P.base.style.left = P.knob.style.left = P.rest[0] + 'px'; P.base.style.top = P.knob.style.top = P.rest[1] + 'px'; P.base.style.opacity = 0.7;
}
function layoutPad() {
  const P = PAD; if (!P) return;
  const vw = innerWidth, vh = innerHeight, dpr = maxDpr();
  const place = (e, x, y, w, h) => { e.style.left = x - w / 2 + 'px'; e.style.top = y - h / 2 + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; };
  P.root.classList.toggle('side', !UPRIGHT);
  let top, bs, cx, cy, sx, sy;
  if (UPRIGHT) {
    // the controller deck fills everything under the game
    top = (OY + H * SC) / dpr + 6;
    const h = vh - top; P.deck.style.display = 'block'; P.deck.style.top = top + 'px';
    bs = Math.max(50, Math.min(76, vw * 0.16, h * 0.17));
    cx = vw - bs * 1.75; cy = top + h * 0.56; sx = vw * 0.27; sy = cy;
    place(P.zone, vw * 0.27, top + h / 2, vw * 0.54, h);
    place(P.btns.start, vw / 2, top + 30, 64, 30); place(P.btns.emo, vw / 2, vh - 34 - bs * 0.1, 40, 40);
    place(P.btns.rb, cx, cy - bs * 2.05, bs * 1.5, bs * 0.62);
  } else {
    // sideways: controls float over the bottom corners
    P.deck.style.display = 'none';
    bs = Math.max(46, Math.min(66, vh * 0.15));
    cx = vw - bs * 1.65 - 8; cy = vh - bs * 1.65 - 8; sx = bs * 1.9 + 10; sy = vh - bs * 1.9 - 4;
    place(P.zone, vw * 0.2, vh * 0.6, vw * 0.4, vh * 0.8);
    place(P.btns.start, 26, 22, 44, 28); place(P.btns.emo, vw - 24, 22, 32, 32);
    place(P.btns.rb, cx, cy - bs * 1.95, bs * 1.4, bs * 0.56);
  }
  const g = bs * 1.02;
  place(P.btns.y, cx, cy - g, bs, bs); place(P.btns.a, cx, cy + g, bs, bs);
  place(P.btns.x, cx - g, cy, bs, bs); place(P.btns.b, cx + g, cy, bs, bs);
  for (const k of ['a', 'b', 'x', 'y']) P.btns[k].style.fontSize = bs * 0.4 + 'px';
  P.r = bs * 1.0;
  place(P.base, 0, 0, P.r * 2, P.r * 2); place(P.knob, 0, 0, bs * 0.9, bs * 0.9);
  P.rest = [sx, sy]; restStick();
}
makePad();
