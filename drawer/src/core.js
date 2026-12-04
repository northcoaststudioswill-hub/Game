'use strict';
// ---- core: canvas, input (Xbox pads + keyboard), sound, timers, drawing helpers ----
const W = 1280, H = 720;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const Q = new URLSearchParams(location.search);
const TEST = Q.has('test');                 // all CPU, fast, used by the test rig
const SPEED = +(Q.get('speed') || (TEST ? 6 : 1));
let SC = 1, OX = 0, OY = 0;
// the whole window in game units: the 3D scene fills it edge to edge (no black bars); the 1280x720 game area sits in the middle
let VX0 = 0, VY0 = 0, VW = W, VH = H;
// phones and tablets: an on-screen controller (src/touch.js). Held upright, the game sits at the top and the controller below it.
const TOUCHUI = !TEST && (Q.has('touch') || (window.matchMedia && matchMedia('(pointer: coarse)').matches));
let UPRIGHT = false;
function maxDpr() { return Math.min(TOUCHUI ? 1.5 : 2, window.devicePixelRatio || 1); }
function resize() {
  const dpr = maxDpr();
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  UPRIGHT = TOUCHUI && innerHeight > innerWidth * 1.1;
  if (UPRIGHT) {
    // full width, near the top (leaving room for a notch); the controller fills the space below
    SC = Math.min(cv.width / W, cv.height * 0.5 / H);
    OX = (cv.width - W * SC) / 2; OY = Math.round(Math.min(cv.height * 0.12, 54 * dpr));
  } else {
    SC = Math.min(cv.width / W, cv.height / H);
    OX = (cv.width - W * SC) / 2; OY = (cv.height - H * SC) / 2;
  }
  if (UPRIGHT) { VX0 = 0; VY0 = 0; VW = W; VH = H; }
  else { VX0 = -OX / SC; VY0 = -OY / SC; VW = cv.width / SC; VH = cv.height / SC; }
  if (typeof layoutPad === 'function') layoutPad();
}
addEventListener('resize', resize); resize();

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a), randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---- input ----
const KB = {}, KBTAP = new Set();
const TOUCH = { x: 0, y: 0, b: {}, emo: '' }, TTAP = new Set();   // filled by the on-screen controller   // KBTAP keeps taps that start and end between two frames
addEventListener('keydown', e => { KB[e.code] = true; KBTAP.add(e.code); unlockAudio(); if (/Arrow|Space|Backspace/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { KB[e.code] = false; });
addEventListener('blur', () => { for (const k in KB) KB[k] = false; });
const DEVICES = ['pad0', 'pad1', 'pad2', 'pad3', 'kb1', 'kb2', 'touch'];
const DEVNAME = { pad0: 'Controller 1', pad1: 'Controller 2', pad2: 'Controller 3', pad3: 'Controller 4', kb1: 'Keyboard (WASD)', kb2: 'Keyboard (arrows)', touch: 'Touch screen' };
function blankIn() { return { x: 0, y: 0, a: false, b: false, xb: false, yb: false, start: false, ap: false, bp: false, xp: false, yp: false, sp: false, rb: false, rbp: false, emo: '', _emo: '', l: false, r: false, u: false, dn: false, conn: false, _rep: 0, _dir: '' }; }
const IN = {}; for (const d of DEVICES) IN[d] = blankIn();
const NOIN = blankIn();
function k(c) { return !!(KB[c] || KBTAP.has(c)); }
function rawDev(d) {
  if (d === 'kb1') return { conn: true, x: (k('KeyD') ? 1 : 0) - (k('KeyA') ? 1 : 0), y: (k('KeyS') ? 1 : 0) - (k('KeyW') ? 1 : 0), a: k('Space'), b: k('KeyG') || k('KeyQ'), xb: k('KeyE') || k('KeyR'), yb: k('KeyF') || k('ShiftLeft'), start: k('Enter'), rb: k('KeyC'), emo: k('Digit1') ? 'u' : k('Digit2') ? 'r' : k('Digit3') ? 'dn' : k('Digit4') ? 'l' : '' };
  if (d === 'touch') { if (!TOUCHUI) return { conn: false, x: 0, y: 0, a: false, b: false, start: false }; const t = TOUCH, bt = n => !!(t.b[n] || TTAP.has(n)); return { conn: true, x: t.x, y: t.y, a: bt('a'), b: bt('b'), xb: bt('x'), yb: bt('y'), start: bt('start'), rb: bt('rb'), emo: t.emo }; }
  if (d === 'kb2') return { conn: true, x: (k('ArrowRight') ? 1 : 0) - (k('ArrowLeft') ? 1 : 0), y: (k('ArrowDown') ? 1 : 0) - (k('ArrowUp') ? 1 : 0), a: k('Period') || k('Numpad0') || k('ShiftRight'), b: k('Comma') || k('Slash'), xb: k('Quote') || k('KeyL'), yb: k('Semicolon') || k('KeyK'), start: k('Backspace'), rb: k('KeyP'), emo: k('Digit7') ? 'u' : k('Digit8') ? 'r' : k('Digit9') ? 'dn' : k('Digit0') ? 'l' : '' };
  const pads = window.__pads || (navigator.getGamepads ? navigator.getGamepads() : []);
  const p = pads && pads[+d.slice(3)];
  if (!p || !p.connected) return { conn: false, x: 0, y: 0, a: false, b: false, start: false };
  const bt = i => !!(p.buttons[i] && p.buttons[i].pressed);
  let x = p.axes[0] || 0, y = p.axes[1] || 0;
  if (Math.hypot(x, y) < 0.28) { x = 0; y = 0; }
  // the d-pad steers menus; in a minigame it is the emote pad (the stick moves you)
  const dx = (bt(15) ? 1 : 0) - (bt(14) ? 1 : 0), dy = (bt(13) ? 1 : 0) - (bt(12) ? 1 : 0);
  const emo = bt(12) ? 'u' : bt(15) ? 'r' : bt(13) ? 'dn' : bt(14) ? 'l' : '';
  return { conn: true, x, y, mx: dx || x, my: dy || y, a: bt(0), b: bt(1), xb: bt(2), yb: bt(3), start: bt(9) || bt(8), rb: bt(5), emo };
}
// minigames turn the d-pad into emotes; everywhere else it moves like the stick
let IN_MINI = false;
function SCENE_MENU() { return !IN_MINI; }
function pollInput(dt) {
  for (const d of DEVICES) {
    const r = rawDev(d), s = IN[d];
    s.ap = r.a && !s.a; s.bp = r.b && !s.b; s.xp = r.xb && !s.xb; s.yp = r.yb && !s.yb; s.sp = r.start && !s.start;
    s.rbp = !!r.rb && !s.rb; s.rb = !!r.rb; s.emoP = r.emo && r.emo !== s._emo ? r.emo : ''; s._emo = r.emo || '';
    s.a = r.a; s.b = r.b; s.xb = r.xb; s.yb = r.yb; s.start = r.start; s.x = r.x; s.y = r.y; s.conn = r.conn;
    const mx = r.mx ?? r.x, my = r.my ?? r.y;
    if (SCENE_MENU()) { s.x = mx; s.y = my; }
    const ax = Math.abs(mx), ay = Math.abs(my);
    const dir = ax > 0.5 && ax >= ay ? (mx > 0 ? 'r' : 'l') : ay > 0.5 ? (my > 0 ? 'dn' : 'u') : '';
    s.l = s.r = s.u = s.dn = false;
    if (dir) {
      if (dir !== s._dir) { s[dir] = true; s._rep = 0.4; }
      else { s._rep -= dt; if (s._rep <= 0) { s[dir] = true; s._rep = 0.13; } }
    }
    s._dir = dir;
  }
  KBTAP.clear(); TTAP.clear();
}

// ---- seats: 4 players, each a device or a CPU ----
const COLORS = ['#e8473f', '#3d7be0', '#3fb35a', '#f2c230'];
const COLD = ['#9e2620', '#22509c', '#24763a', '#a37f12'];
let SEATS = [];          // {dev, cpu, char}
function sin(i) { const s = SEATS[i]; return s && s.dev ? IN[s.dev] : NOIN; }
function anyHumanPressed(k) { for (const s of SEATS) if (s && s.dev && IN[s.dev][k]) return true; return false; }
function anyDevPressed(k) { for (const d of DEVICES) if (IN[d][k]) return d; return null; }

// ---- sound: tiny synth ----
let AC = null;
function unlockAudio() { if (TEST) return; if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); }
addEventListener('pointerdown', unlockAudio);
function tone(f, d, type = 'square', v = 0.05, slide = 0, delay = 0) {
  if (!AC) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
}
const SFX = {
  hop: () => tone(520, 0.07, 'square', 0.03, 140),
  coin: () => { tone(880, 0.08, 'square', 0.035); tone(1320, 0.12, 'square', 0.035, 0, 0.07); },
  lose: () => tone(320, 0.25, 'sawtooth', 0.035, -160),
  fan: () => { tone(660, 0.1, 'triangle', 0.06); tone(990, 0.16, 'triangle', 0.06, 0, 0.09); },
  sel: () => tone(700, 0.04, 'square', 0.025),
  ok: () => { tone(523, 0.08, 'triangle', 0.06); tone(784, 0.12, 'triangle', 0.06, 0, 0.08); },
  no: () => tone(200, 0.12, 'square', 0.04, -60),
  bump: () => tone(170, 0.08, 'square', 0.05, -70),
  dash: () => tone(300, 0.1, 'triangle', 0.05, 300),
  fall: () => tone(700, 0.55, 'triangle', 0.05, -600),
  event: () => { tone(110, 0.5, 'sawtooth', 0.06, 40); tone(82, 0.6, 'square', 0.05, 0, 0.05); },
  go: () => tone(988, 0.3, 'square', 0.05),
  tick: () => tone(440, 0.1, 'square', 0.04),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, 0, i * 0.12)),
  suck: () => tone(900, 0.6, 'sawtooth', 0.03, -820),
  whoosh: () => tone(200, 0.35, 'sine', 0.06, 500),
  punch: () => { noise(0.06, 0.08, 900); tone(160, 0.08, 'square', 0.05, -80); },
  kick: () => { noise(0.12, 0.12, 700); tone(120, 0.18, 'square', 0.07, -70); },
  thud: () => { noise(0.1, 0.1, 300); tone(90, 0.15, 'sine', 0.08, -40); },
  swing: () => noise(0.09, 0.03, 2400),
  // each toy's attack has its own hit sound
  hit_zap: () => { tone(1400, 0.05, 'sawtooth', 0.04, -900); tone(900, 0.07, 'square', 0.03, 600, 0.03); noise(0.05, 0.05, 4000); },
  hit_whip: () => { noise(0.07, 0.07, 3500); tone(1800, 0.05, 'triangle', 0.04, -1500); },
  hit_click: () => { tone(2200, 0.02, 'square', 0.04); tone(1600, 0.02, 'square', 0.03, 0, 0.03); },
  hit_bass: () => { tone(70, 0.25, 'sine', 0.12, -20); tone(140, 0.12, 'square', 0.04, -60); },
  hit_scritch: () => { noise(0.12, 0.06, 5000); tone(600, 0.06, 'sawtooth', 0.03, 400); },
  hit_poke: () => { tone(500, 0.06, 'triangle', 0.06, 300); noise(0.04, 0.05, 1500); },
  hit_paper: () => { noise(0.08, 0.06, 6000); noise(0.05, 0.04, 3000); },
  hit_bonk: () => { tone(180, 0.12, 'square', 0.07, -90); noise(0.06, 0.1, 500); },
  hit_flap: () => { noise(0.15, 0.05, 1200); tone(300, 0.1, 'sine', 0.03, 200); },
  hit_leaf: () => { noise(0.1, 0.06, 2800); tone(700, 0.08, 'triangle', 0.03, -300); },
  hit_clang: () => { tone(1250, 0.4, 'triangle', 0.06, -50); tone(1880, 0.3, 'sine', 0.04, -80); noise(0.04, 0.08, 2000); },
  hit_boing: () => { tone(220, 0.3, 'sine', 0.07, 500); tone(330, 0.2, 'triangle', 0.03, 400, 0.05); },
};
function hurtSfx(id) { const f = HURT_PITCH[id] || 600; tone(f, 0.12, 'triangle', 0.035, -f * 0.4, 0.04); }
// a short burst of filtered noise (thwacks, swishes, crunches)
let _noiseBuf = null;
function noise(d, v = 0.05, freq = 1500, delay = 0) {
  if (!AC) return;
  if (!_noiseBuf) { _noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); const ch = _noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + delay, src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = _noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  src.connect(f).connect(g).connect(AC.destination); src.start(t); src.stop(t + d + 0.02);
}
function sfx(n) { try { SFX[n] && SFX[n](); } catch (e) { } }

// ---- timers and waiting (the game flow is written as async functions) ----
let timers = [], waiters = [];
function wait(s) { return new Promise(res => timers.push({ t: s, res })); }
function until(fn) { return new Promise(res => waiters.push({ fn, res })); }
function tickFlow(dt) {
  const done = [];
  timers = timers.filter(t => { t.t -= dt; if (t.t <= 0) { done.push(t.res); return false; } return true; });
  waiters = waiters.filter(w => { if (w.fn(dt)) { done.push(w.res); return false; } return true; });
  done.forEach(r => r());
}

// ---- drawing helpers ----
const FONT = '"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';
const INK = '#2a1d14';
// on an upright phone the whole game is drawn small, so small text is drawn bigger (up to 1.4x)
function fsz(size) { return UPRIGHT && size < 30 ? Math.min(30, size * (1 + 0.4 * Math.min(1, (30 - size) / 14))) : size; }
function txt(s, x, y, size = 24, col = '#fff', align = 'center', ow = 0, out = INK) {
  size = fsz(size); ctx.font = `bold ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (ow) { ctx.lineJoin = 'round'; ctx.lineWidth = ow; ctx.strokeStyle = out; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
// like txt, but shrinks the text until it fits in maxW (used where upright-phone text would spill out)
function txtFit(s, x, y, size, col, maxW, align = 'center', ow = 0) {
  let f = fsz(size); ctx.font = `bold ${f}px ${FONT}`; const w = ctx.measureText(s).width;
  if (w > maxW) f = Math.max(8, f * maxW / w);
  ctx.font = `bold ${f}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (ow) { ctx.lineJoin = 'round'; ctx.lineWidth = ow; ctx.strokeStyle = INK; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function panel(x, y, w, h, fill = '#fff4e0', stroke = INK, r = 14, lw = 4) {
  // a sticker: soft drop shadow, a white die-cut border, then the coloured edge
  ctx.save();
  rr(x + 2, y + 6, w, h, r); ctx.fillStyle = 'rgba(30,16,6,0.28)'; ctx.fill();
  rr(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  ctx.lineJoin = 'round'; ctx.lineWidth = lw + 7; ctx.strokeStyle = 'rgba(255,250,240,0.95)'; ctx.stroke();
  ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
  const g = ctx.createLinearGradient(0, y, 0, y + h * 0.5); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  rr(x + lw, y + lw, w - lw * 2, h * 0.45, Math.max(2, r - lw)); ctx.fillStyle = g; ctx.fill();
  ctx.restore();
}
function wrapText(s, maxW, size) {
  ctx.font = `bold ${fsz(size)}px ${FONT}`;
  const words = s.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function coinIcon(x, y, r = 9) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#f2b632'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.strokeStyle = '#b97e12'; ctx.lineWidth = 1.5; ctx.stroke();
}
function heartIcon(x, y, s = 9, col = '#ff5d8f') {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
}
function crownIcon(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(-13, -6); ctx.lineTo(-6, 0); ctx.lineTo(0, -9); ctx.lineTo(6, 0); ctx.lineTo(13, -6); ctx.lineTo(12, 6); ctx.closePath();
  ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
}
function btnIcon(x, y, label, col) {   // Xbox-style face button
  ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  txt(label, x, y + 1, label.length > 1 ? 10 : 14, '#fff');
}
const BTN = { A: '#45a845', B: '#d9443b', X: '#3a78d6', Y: '#e0b228', RB: '#555c66' };

// ---- main loop: 3D world first, then the flat overlay (HUD, menus, text) on top ----
let scene = null, last = performance.now(), T = 0, SHAKE = 0;
// pause: Start (or Esc) during a game. PAUSE_OK is switched on while a game or minigame is running.
let PAUSE = null, PAUSE_OK = false, ESC = false;
addEventListener('keydown', e => { if (e.code === 'Escape') ESC = true; });
const PAUSE_ITEMS = ['Resume', 'How to play', 'Quit to title'];
function pauseInput() {
  const startDev = DEVICES.find(d => IN[d].sp && SEATS.some(s => s && s.dev === d));
  if (!PAUSE) { if (PAUSE_OK && (startDev || ESC)) { PAUSE = { sel: 0, help: false }; sfx('ok'); } ESC = false; return; }
  for (const d of DEVICES) {
    const i = IN[d];
    if (PAUSE.help) { if (i.ap || i.bp || i.sp) { PAUSE.help = false; sfx('no'); } continue; }
    if (i.u) { PAUSE.sel = (PAUSE.sel + PAUSE_ITEMS.length - 1) % PAUSE_ITEMS.length; sfx('sel'); }
    if (i.dn) { PAUSE.sel = (PAUSE.sel + 1) % PAUSE_ITEMS.length; sfx('sel'); }
    if (i.bp || i.sp) { PAUSE = null; sfx('no'); break; }
    if (i.ap) { const it = PAUSE_ITEMS[PAUSE.sel]; sfx('ok'); if (it === 'Resume') { PAUSE = null; break; } if (it === 'How to play') PAUSE.help = true; if (it === 'Quit to title') location.reload(); }
  }
  if (ESC && PAUSE) { PAUSE = PAUSE.help ? Object.assign(PAUSE, { help: false }) : null; }
  ESC = false;
}
function drawPause() {
  ctx.fillStyle = 'rgba(20,12,6,0.72)'; ctx.fillRect(VX0, VY0, VW, VH);
  if (PAUSE.help) {
    panel(W / 2 - 420, 90, 840, 540, '#fff4e0', INK, 18, 4);
    txt('How to play', W / 2, 140, 40, INK);
    const lines = [
      ['Board', 'Stick picks a move card (1 to 6, each once). A confirms. Land on spaces to earn coins, buy hangouts and fans.'],
      ['Winning', 'Get enough fans, then reach the Crack, the Gate or the Ash Chute (or pay 20 coins to Call the Hand) to get on the way out. Reach WAY OUT to win.'],
      ['Fights', 'A jump · X punch (in the air: dropkick) · B grab, B again to throw · Y dash · RB your special · D-pad emotes.'],
      ['Your toy', 'Speed, Power, Weight and Grip (1 to 5) change how it fights. Each toy also has a board perk, shown when you pick it.'],
      ['Edges', 'Fall off and you hang on: mash any button to climb back up.'],
      ['Held?', 'Mash any button to wriggle free (or to wake up after a knockout). The pips over a toy fill as it is hit: three make someone dizzy.'],
    ];
    lines.forEach(([a, b], k) => { txt(a, W / 2 - 380, 200 + k * 64, 22, '#b03a5b', 'left'); wrapText(b, 600, 18).forEach((l, j) => txt(l, W / 2 - 230, 200 + k * 64 + j * 22, 18, INK, 'left')); });
    txt('Press A or B to go back', W / 2, 600, 18, '#6b5a48');
    return;
  }
  panel(W / 2 - 220, 170, 440, 370, '#fff4e0', INK, 18, 4);
  txt('Paused', W / 2, 225, 48, INK);
  PAUSE_ITEMS.forEach((it, k) => { const y = 300 + k * 74, sel = k === PAUSE.sel; panel(W / 2 - 160, y - 28, 320, 56, sel ? '#ffe680' : '#efe2c8', sel ? '#e8473f' : INK, 12, sel ? 5 : 3); txt(it, W / 2, y, 24, INK); });
  txt('A choose · B or START resume', W / 2, 590, 17, '#fff4e0', 'center', 4);
}
function frame(now) {
  const rdt = Math.min(0.05, (now - last) / 1000); last = now;
  let dt3 = 0;
  for (let i = 0; i < SPEED; i++) {
    SLOWMO = Math.max(0, SLOWMO - rdt);
    TIMESCALE = lerp(TIMESCALE, SLOWMO > 0 ? 0.3 : 1, 0.25);
    const dt = rdt * TIMESCALE * (HITSTOP > 0 ? 0.03 : 1);       // hit-stop: a tiny freeze when a hit lands (combat.js)
    HITSTOP = Math.max(0, HITSTOP - rdt);
    pollInput(rdt); pauseInput();
    if (PAUSE) continue;
    T += dt; tickFlow(rdt);
    if (scene && scene.update) scene.update(dt, rdt);
    SHAKE = Math.max(0, SHAKE - rdt * 30);
    dt3 += dt;
  }
  try { musicTick(); } catch (e) { }
  try { render3d(Math.min(SPEED > 1 ? 0.06 * SPEED : 0.1, dt3)); } catch (e) { console.error(e); window.__err = String(e && e.stack || e); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  const sx = SHAKE ? rand(-SHAKE, SHAKE) * 0.4 : 0, sy = SHAKE ? rand(-SHAKE, SHAKE) * 0.4 : 0;
  ctx.setTransform(SC, 0, 0, SC, OX + sx * SC, OY + sy * SC);
  ctx.save(); ctx.beginPath(); ctx.rect(VX0, VY0, VW, VH); ctx.clip();
  try { if (scene && scene.draw) scene.draw(); } catch (e) { console.error(e); window.__err = String(e && e.stack || e); }
  if (PAUSE) drawPause();
  ctx.restore();
  requestAnimationFrame(frame);
}
addEventListener('error', e => { window.__err = String(e.message); });
addEventListener('unhandledrejection', e => { window.__err = String(e.reason && e.reason.stack || e.reason); console.error(e.reason); });
