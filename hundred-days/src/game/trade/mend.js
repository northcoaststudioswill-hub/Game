/**
 * The bench. Small things with something wrong with them, put right by hand and without a clock running:
 *   carry   bring the piece to where it belongs (the hole in it and the post have the same shape; or the gap)
 *   turn    round, with the stick or the wheel of a finger, until it finds its place. You can feel it
 *   home    press it down
 *   wind    clockwork: wind it to the mark and not past it         hold   china: keep still while the glue takes
 * One stick and one button; or WASD, A / D and E; or a mouse. start(job, kind, done) calls done(score) once,
 * or done(null) if she puts it down half finished.
 */
import { makeRng } from '../../core/rng.js';
import { the } from './round.js';
import { ic } from '../ui/kit.js';
import { skin } from '../ui/skin.js';

const TAU = Math.PI * 2;
/** The bench, wide or upright: its size, the middle of the work, where a piece is picked up, and the tin lid with the ones still to go. */
const WIDE = { W: 920, H: 560, CX: 356, CY: 285, from: [712, 200], lid: [780, 400] }, TALL = { W: 560, H: 790, CX: 280, CY: 265, from: [280, 560], lid: [392, 690] };
let { W, H, CX, CY } = WIDE, FROM = WIDE.from, LID = WIDE.lid;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const NEAR = 0.1, TRUE = 0.16; // radians: where it settles, and where a press is good enough
const BORES = ['square', 'tri', 'cross', 'dee', 'hex'];
const BRASS = [['#f0d79a', '#c1934c', '#7a5423'], ['#f3cfae', '#b9744a', '#6b3a1f'], ['#e9e4d2', '#a9a68f', '#5c5a4c']];
skin(`
#mend { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: max(5.2rem, calc(env(safe-area-inset-top) + 4.4rem)) 0 max(1.6rem, env(safe-area-inset-bottom)); animation: fade .2s; } #mend .t { align-self: stretch; padding: 0 2.8rem; } #mend h2 { margin: 0; font: 600 3.4rem/1.02 var(--serif); text-shadow: var(--sh); text-wrap: balance; } #mend .how { margin-top: .9rem; min-height: 4.6rem; font: italic 500 var(--f5)/1.35 var(--serif); text-shadow: var(--sh); text-wrap: pretty; } #mend .how .gl { height: 2.2rem; }
#mend canvas { flex: 0 1 auto; min-height: 0; width: min(100vw, calc((100dvh - 24rem) * var(--ar))); aspect-ratio: var(--ar); touch-action: none; cursor: none; } body.touch #mend canvas { cursor: default; } #mend .said { height: 3rem; margin-top: auto; font: italic 500 2rem/1.3 var(--serif); text-shadow: var(--sh); opacity: 0; transition: opacity .18s; } #mend .said.on { opacity: 1; }
@media (min-aspect-ratio: 1.2) { #mend { padding-top: 6.6rem; } #mend .t { padding: 0 max(6vw, 4rem); display: flex; gap: 2.4rem; align-items: baseline; } #mend .how { margin: 0; min-height: 0; } #mend canvas { width: min(100vw, calc((100dvh - 15rem) * var(--ar))); } }
@media (max-height: 520px) and (min-aspect-ratio: 1.2) { #mend { padding-top: 4rem; padding-bottom: .4rem; } #mend h2 { font-size: 2.2rem; } #mend .how { font-size: 1.45rem; } #mend canvas { width: min(100vw, calc((100dvh - 9.4rem) * var(--ar))); } #mend .said { height: 2.4rem; font-size: 1.7rem; } }
`);

export class Mend {
  constructor(game) { this.G = game; this.run = null; this.done = 0; }

  start(job, kind, done) {
    const r = makeRng([...job.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0), china = kind === 'cracked', day = this.G.day, n = china ? 3 : day < 12 ? 2 : 3, L = innerHeight > innerWidth ? TALL : WIDE; ({ W, H, CX, CY } = L); FROM = L.from; LID = L.lid;
    this.el?.remove(); const el = this.el = document.createElement('div'); el.id = 'mend'; el.innerHTML = '<button type="button" class="bk" data-skip></button><div class="t"><h2></h2><p class="how"></p></div><canvas></canvas><p class="said" role="status"></p>'; el.style.setProperty('--ar', (W / H).toFixed(4)); el.querySelector('.bk').onclick = (e) => { e.stopPropagation(); this.G.input.pressed.add('cancel'); }; el.querySelector('h2').textContent = the(job.item).replace(/^./, (c) => c.toUpperCase()); this._w = null; this.G.courier.desk.el.append(el); const cv = el.querySelector('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; this.g = cv.getContext('2d'); this.k = dpr;
    const at = (e) => { const b = cv.getBoundingClientRect(), up = e.pointerType === 'touch' && this.run?.phase === 'carry' ? 64 : 0; return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H - up]; }; // a piece rides a little above the finger that carries it
    cv.addEventListener('pointermove', (e) => { if (this.run) { this.run.ptr = at(e); this.run.mouse = true; } }); cv.addEventListener('pointerdown', (e) => { if (!this.run) return; e.preventDefault(); this.run.ptr = at(e); this.run.mouse = true; this.run.down = true; if (e.pointerType === 'touch') this.run.tap = [e.clientX, e.clientY, performance.now()]; else this.run.click = true; }); const up = (e) => { const R = this.run; if (!R) return; R.down = false; const t = R.tap; R.tap = null; if (t && e.type === 'pointerup' && (R.phase === 'carry' ? R.over : Math.hypot(e.clientX - t[0], e.clientY - t[1]) < 9 && performance.now() - t[2] < 350)) R.click = true; }; // a finger sets a piece down by letting go of it, and presses with a tap cv.addEventListener('pointerup', up); cv.addEventListener('pointerleave', up);
    const parts = china ? this._china(r, n) : this._works(r, n);
    this.run = { job, china, done, parts, i: 0, phase: 'carry', x: FROM[0], y: FROM[1], a: 0, slips: 0, t: 0, wind: 0, last: null, ticks: 0, glow: 0, shake: 0, spin: 0, say: '', sayT: 0, mouse: false, end: 0 };
    this._next(); this._draw(); return true;
  }
  cancel() { if (!this.run) return; const d = this.run.done; this.run = null; this.el?.remove(); this.el = null; d(null); }
  _end() { const R = this.run, s = clamp(1 - R.slips * 0.12, 0.4, 1); this.run = null; this.el?.remove(); this.el = null; this.done++; R.done(s); }

  /* ------------------------------------------------------------ what is on the bench */

  /** A train of wheels, each touching the last. */
  _works(r, n) {
    const rad = [84, 54, 66].slice(0, n), teeth = [26, 16, 20], bores = [...BORES].sort(() => r.next() - 0.5); let a = -0.5 + r.next() * 0.5, x = CX - 74, y = CY + 34; const out = [];
    for (let i = 0; i < n; i++) { if (i) { const d = rad[i - 1] + rad[i] - 5; x += Math.cos(a) * d; y += Math.sin(a) * d; a -= 1.5 + r.next() * 0.5; } out.push({ x, y, r: rad[i], teeth: teeth[i], bore: bores[i], tone: BRASS[i % 3], spokes: [5, 3, 4][i], seat: false, dir: i % 2 ? -1 : 1, want: r.next() * TAU }); }
    return out.sort(() => r.next() - 0.5);
  }
  /** A plate, and the three bits that came off it. */
  _china(r, n) {
    const R = 150, cut = [], a0 = r.next() * TAU, out = []; const rim = (a) => [CX + Math.cos(a) * R, CY + Math.sin(a) * R];
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU + (r.next() - 0.5) * 0.5, w = 0.42 + r.next() * 0.22, d = R * (0.42 + r.next() * 0.16), pts = []; for (let k = 0; k <= 8; k++) pts.push(rim(a - w + (2 * w * k) / 8)); const mid = [CX + Math.cos(a) * d, CY + Math.sin(a) * d]; const jag = (p, q) => { const o = []; for (let k = 1; k < 4; k++) { const t = k / 4; o.push([p[0] + (q[0] - p[0]) * t + (r.next() - 0.5) * 17, p[1] + (q[1] - p[1]) * t + (r.next() - 0.5) * 17]); } return o; }; pts.push(...jag(pts[8], mid), mid, ...jag(mid, pts[0])); const c = pts.reduce((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length], [0, 0]); out.push({ x: c[0], y: c[1], r: 48, pts: pts.map((p) => [p[0] - c[0], p[1] - c[1]]), seat: false, want: 0 }); cut.push(pts); }
    this.plate = R; return out;
  }
  _next() { const R = this.run, p = R.parts[R.i]; if (!p) { R.phase = R.china ? 'hold' : 'wind'; R.held = 0; R.last = null; return; } R.phase = 'carry'; [R.x, R.y] = FROM; R.a = R.china ? (1.4 + R.i * 1.1) * (R.i % 2 ? -1 : 1) : p.want + (R.i % 2 ? -1 : 1) * (1.5 + R.i * 0.5); R.last = null; }
  _say(t) { this.run.say = t; this.run.sayT = 1.8; }
  _slip(t) { const R = this.run, G = this.G; R.slips++; R.shake = 1; G.sound.fx?.('squeak', { gain: 0.12, rate: 0.8 }); G.rumble?.(0.5, 0.15, 130); this._say(t); }
  _tick(k = 1) { this.G.sound.fx?.('ratchet', { gain: 0.1 * k, rate: 1.1 + 0.3 * k }); }

  /* ------------------------------------------------------------ hands */

  input(I) {
    const R = this.run, G = this.G; if (!R) return; const dt = Math.min(0.05, this.dt || 1 / 60); if (I.mode === 'pad') R.mouse = false; else if (I.mode === 'keyboard' && (I.move.x || I.move.y)) R.mouse = false;
    if (I.pressed.has('cancel')) { I.pressed.delete('cancel'); I.pressed.delete('interact'); if (R.end) this._end(); else this.cancel(); return; }
    const press = I.pressed.has('interact') || R.click, held = I.interactHeld || R.down; I.pressed.delete('interact'); R.click = false; for (const k of ['up', 'down', 'left', 'right', 'tabL', 'tabR', 'alt1', 'alt2', 'journal', 'map']) I.pressed.delete(k);
    if (R.end) { if (press && R.end > 0.6) this._end(); return; }
    const p = R.parts[R.i], m = Math.hypot(I.move.x, I.move.y);
    // how far round the hand has gone this frame, whatever is doing the turning
    let turned = 0; if (R.phase !== 'carry') {
      const o = R.phase === 'turn' ? p : { x: CX, y: CY };
      if (R.mouse && R.ptr) { const a = Math.atan2(R.ptr[1] - o.y, R.ptr[0] - o.x); if (R.last !== null) turned = wrap(a - R.last); R.last = a; } else if (I.mode === 'pad') { if (m > 0.45) { const a = Math.atan2(-I.move.y, I.move.x); if (R.last !== null) turned = wrap(a - R.last); R.last = a; } else R.last = null; } else { R.last = null; turned = I.move.x * dt * (R.phase === 'wind' ? 7 : 1.7); }
      if (Math.abs(turned) > 1) turned = 0;
    }
    if (R.phase === 'carry') {
      if (R.mouse && R.ptr) { R.x += (clamp(R.ptr[0], 30, W - 30) - R.x) * Math.min(1, dt * 18); R.y += (clamp(R.ptr[1], 40, H - 30) - R.y) * Math.min(1, dt * 18); } else { R.vx = (R.vx || 0) + (I.move.x * 470 - (R.vx || 0)) * Math.min(1, dt * 12); R.vy = (R.vy || 0) + (-I.move.y * 470 - (R.vy || 0)) * Math.min(1, dt * 12); R.x = clamp(R.x + R.vx * dt, 30, W - 30); R.y = clamp(R.y + R.vy * dt, 40, H - 30); }
      const near = R.parts.filter((q) => !q.seat).sort((a, b) => Math.hypot(a.x - R.x, a.y - R.y) - Math.hypot(b.x - R.x, b.y - R.y))[0], d = Math.hypot(near.x - R.x, near.y - R.y);
      if (d < 46 && !R.mouse && m < 0.2) { R.x += (near.x - R.x) * Math.min(1, dt * 7); R.y += (near.y - R.y) * Math.min(1, dt * 7); }
      R.over = d < 46 ? near : null; if (R.over !== R.was) { R.was = R.over; if (R.over) { G.rumble?.(0.05, 0.25, 50); this._tick(0.6); } }
      if (press) { if (!R.over) this._say(R.china ? 'Over one of the gaps' : 'Over one of the posts'); else if (R.over !== p) this._slip(R.china ? 'That isn’t its place' : `That post’s ${{ square: 'square', tri: 'three-cornered', cross: 'a cross', dee: 'flat on one side', hex: 'six-sided' }[R.over.bore]}`); else { R.phase = 'turn'; R.x = p.x; R.y = p.y; R.last = null; R.notch = 0; G.sound.fx?.('uiWood', { gain: 0.22 }); G.rumble?.(0.2, 0.2, 70); } }
      return;
    }
    if (R.phase === 'turn') {
      const err0 = wrap(R.a - p.want); let k = R.china ? 0.62 : 0.72; if (Math.abs(err0) < 0.4) k *= 0.5; // it goes stiffer as it comes near: that is how you know
      R.a += turned * k; const err = wrap(R.a - p.want), e = Math.abs(err); if (e < NEAR && Math.abs(turned) < 0.03) R.a -= err * Math.min(1, dt * 9);
      R.notch += Math.abs(turned * k); if (R.notch > 0.2) { R.notch = 0; this._tick(clamp(1.2 - e, 0.25, 1.1)); if (e < 0.9) G.rumble?.(0, 0.12 + 0.3 * (1 - e / 0.9), 26); }
      const inn = e < TRUE; if (inn && !R.inn) { G.rumble?.(0.45, 0.2, 70); G.sound.fx?.('latch', { gain: 0.16, rate: 1.5 }); } R.inn = inn; R.glow += ((inn ? 1 : 0) - R.glow) * Math.min(1, dt * 10);
      if (press) { if (e < TRUE) { p.seat = true; p.a = p.want; R.a = p.want; R.inn = false; R.glow = 0; R.i++; R.pop = 1; G.sound.fx?.('mend', { gain: 0.3 }); G.rumble?.(0.6, 0.4, 130); this._next(); } else { this._slip('Not yet. Round a bit'); R.a += (err > 0 ? 1 : -1) * 0.12; } }
      return;
    }
    if (R.phase === 'wind') {
      const was = R.wind; if (turned > 0) R.wind += turned * 0.052 * (1 - 0.35 * R.wind); R.wind = Math.max(0, R.wind - dt * 0.012); R.a += Math.max(0, turned); if (Math.floor(R.wind * 26) > Math.floor(was * 26)) { this._tick(0.6 + R.wind * 0.6); G.rumble?.(0, 0.1 + 0.3 * R.wind, 24); }
      if (R.wind >= 1.02) { this._slip('Too far. It lets go, and spins'); R.wind = 0.35; R.spin = 1; return; }
      if (press) { if (R.wind > 0.8 && R.wind < 0.965) this._finish(); else this._say(R.wind < 0.5 ? 'It wants winding' : R.wind <= 0.8 ? 'A little more' : 'That’s tight. Let it breathe'); } return;
    }
    // glue: keep a finger on it
    if (held) { R.held += dt; if (Math.floor(R.held * 4) > Math.floor((R.held - dt) * 4)) G.rumble?.(0, 0.15, 30); if (R.held > 1.5) this._finish(); } else if (R.held > 0) { if (R.held > 0.2) this._say('Hold it. It’s nearly taken'); R.held = Math.max(0, R.held - dt * 1.4); }
  }
  _finish() { const R = this.run, G = this.G; R.end = 0.01; R.phase = 'done'; G.sound.ui?.('note'); G.sound.kindle?.(4); G.rumble?.(0.3, 0.6, 420); this.words = R.china ? (R.slips ? 'You can see the join. You’d have to know where to look.' : 'You can hardly see the join.') : R.slips ? 'It ticks. It thinks about it, and ticks again.' : 'It goes as if it had never stopped.'; }

  update(dt) {
    const R = this.run; if (!R) return; this.dt = dt; R.t += dt; R.sayT -= dt; R.shake = Math.max(0, R.shake - dt * 5); R.pop = Math.max(0, (R.pop || 0) - dt * 3); R.spin = Math.max(0, R.spin - dt * 0.8); if (R.end) { R.end += dt; if (R.end > 3.2) { this._end(); return; } }
    this._draw();
  }

  /* ------------------------------------------------------------ the picture */

  _draw() {
    const R = this.run, g = this.g, k = this.k; if (!R || !g) return; g.setTransform(k, 0, 0, k, 0, 0); g.lineJoin = g.lineCap = 'round';
    g.clearRect(0, 0, W, H); // the bench itself is the real one, underneath (ui/stage.js)
    if (R.shake) g.translate((Math.random() - 0.5) * 7 * R.shake, (Math.random() - 0.5) * 5 * R.shake);
    if (R.china) this._drawChina(g, R); else this._drawWorks(g, R);
    this._words(R);
  }
  _bore(g, kind, r) { g.beginPath(); if (kind === 'square') g.rect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6); else if (kind === 'cross') { const a = r * 0.34, b = r * 1.05; g.moveTo(-a, -b); for (const [x, y] of [[a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]]) g.lineTo(x, y); g.closePath(); } else if (kind === 'dee') { g.arc(0, 0, r, 0.6, TAU - 0.6); g.closePath(); } else { const n = kind === 'tri' ? 3 : 6, q = kind === 'tri' ? 1.2 : 1; for (let i = 0; i < n; i++) g.lineTo(Math.cos((i / n) * TAU - Math.PI / 2) * r * q, Math.sin((i / n) * TAU - Math.PI / 2) * r * q); g.closePath(); } }
  _gear(g, p, a, { lift = 0, dim = 0 } = {}) {
    const [hi, mid, lo] = p.tone, r = p.r, n = p.teeth; g.save(); g.shadowColor = '#000a'; g.shadowBlur = 5 + lift * 16; g.shadowOffsetX = 2 + lift * 9; g.shadowOffsetY = 4 + lift * 15; g.rotate(a); const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, hi); gr.addColorStop(0.5, mid); gr.addColorStop(1, lo);
    g.fillStyle = gr; g.beginPath(); for (let i = 0; i < n; i++) { const t = (i / n) * TAU, w = TAU / n; g.arc(0, 0, r - 5, t, t + w * 0.5); g.lineTo(Math.cos(t + w * 0.58) * (r + 5), Math.sin(t + w * 0.58) * (r + 5)); g.lineTo(Math.cos(t + w * 0.9) * (r + 5), Math.sin(t + w * 0.9) * (r + 5)); } g.closePath();
    const win = r * 0.72, hub = Math.max(19, r * 0.34); for (let i = 0; i < p.spokes; i++) { const t0 = (i / p.spokes) * TAU + 0.2, t1 = ((i + 1) / p.spokes) * TAU - 0.2; g.moveTo(Math.cos(t0) * win, Math.sin(t0) * win); g.arc(0, 0, win, t0, t1); g.arc(0, 0, hub, t1 - 0.12, t0 + 0.12, true); g.closePath(); }
    g.moveTo(14, 0); g.fill('evenodd'); g.shadowColor = 'transparent'; g.strokeStyle = '#3a230f88'; g.lineWidth = 1.4; g.stroke(); g.strokeStyle = '#fff4d055'; g.beginPath(); g.arc(0, 0, r - 9, 0, TAU); g.stroke();
    g.save(); g.rotate(-p.want); this._bore(g, p.bore, 11); g.fillStyle = '#1a100a'; g.fill(); g.strokeStyle = '#fff1c8aa'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#a8321f'; g.beginPath(); g.arc(0, -(r * 0.86), 4.2, 0, TAU); g.fill(); g.restore();
    if (dim) { g.fillStyle = `rgba(20,10,5,${dim})`; g.beginPath(); g.arc(0, 0, r + 5, 0, TAU); g.fill(); } g.restore();
  }
  _drawWorks(g, R) {
    const run = R.phase === 'done' ? R.end * 2.2 : R.spin ? R.spin * R.t * 6 : 0;
    // the movement's back plate
    g.save(); g.translate(CX, CY); g.shadowColor = '#000b'; g.shadowBlur = 14; g.shadowOffsetY = 6; const q = g.createLinearGradient(-190, -180, 190, 180); q.addColorStop(0, '#d9b978'); q.addColorStop(0.5, '#a37a3f'); q.addColorStop(1, '#6d4a22'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 188, 0, TAU); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#f3dca2aa'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 182, 0, TAU); g.stroke(); g.strokeStyle = '#4a2f1455'; g.lineWidth = 1; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(0, 0, 12 + i * 6.6, 0, TAU); g.stroke(); } for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; g.fillStyle = '#3f3024'; g.beginPath(); g.arc(Math.cos(a) * 167, Math.sin(a) * 167, 7, 0, TAU); g.fill(); g.strokeStyle = '#d8c08a'; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * 167 - 4, Math.sin(a) * 167 - 3); g.lineTo(Math.cos(a) * 167 + 4, Math.sin(a) * 167 + 3); g.stroke(); } g.restore();
    const cur = R.parts[R.i];
    for (const p of R.parts) { g.save(); g.translate(p.x, p.y); if (!p.seat) { g.strokeStyle = '#3a230f88'; g.setLineDash([5, 6]); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, p.r + 3, 0, TAU); g.stroke(); g.setLineDash([]); } g.fillStyle = '#2a1c12'; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); this._bore(g, p.bore, 9.5); g.fillStyle = '#e8ecec'; g.fill(); g.strokeStyle = '#5a6468'; g.lineWidth = 1.5; g.stroke(); if (!p.seat) { g.fillStyle = '#a8321f'; g.beginPath(); g.arc(0, -(p.r * 0.86) - 14, 5, 0, TAU); g.fill(); } if (R.phase === 'carry' && R.over === p) { g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.stroke(); } g.restore(); }
    for (const p of R.parts) if (p.seat) { g.save(); g.translate(p.x, p.y); this._gear(g, p, p.want + p.dir * run * (84 / p.r) + (R.phase === 'wind' ? 0 : 0)); this._cap(g); g.restore(); }
    // still to go, in the tin lid
    g.save(); g.translate(LID[0], LID[1]); g.shadowColor = '#000a'; g.shadowBlur = 10; g.fillStyle = '#7d8a86'; g.beginPath(); g.ellipse(0, 0, 104, 74, -0.1, 0, TAU); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#5b6764'; g.beginPath(); g.ellipse(0, 3, 92, 63, -0.1, 0, TAU); g.fill(); g.restore();
    R.parts.forEach((p, i) => { if (i > R.i) { g.save(); g.translate(LID[0] - 30 + (i - R.i - 1) * 62, LID[1] - 2 + (i % 2) * 12); g.scale(0.62, 0.62); this._gear(g, p, i); g.restore(); } });
    if (cur) { const turn = R.phase === 'turn'; g.save(); g.translate(R.x, R.y); if (turn && R.glow > 0.02) { g.strokeStyle = `rgba(255,125,97,${R.glow})`; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, cur.r + 13, 0, TAU); g.stroke(); } this._gear(g, cur, R.a, { lift: turn ? 0.15 : 1 }); g.restore(); if (turn) this._where(g, cur, R); }
    if (R.phase === 'wind' || R.phase === 'done') this._key(g, R);
  }
  _cap(g) { g.fillStyle = '#e8ecec'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); g.strokeStyle = '#4a5458'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -2); g.lineTo(4, 2); g.stroke(); }
  /** The mark on the plate, and the mark on the wheel coming round to it. */
  _where(g, p, R) { const e = wrap(R.a - p.want), a0 = -Math.PI / 2, r = p.r + 13; if (Math.abs(e) < 0.03) return; g.strokeStyle = '#ff7d61'; g.lineWidth = 2.5; g.beginPath(); g.arc(p.x, p.y, r, Math.min(a0, a0 + e), Math.max(a0, a0 + e)); g.stroke(); }
  _key(g, R) {
    const t = R.wind; g.save(); g.translate(CX, CY); if (R.phase !== 'done') { const n = 72; for (let q = 0; q < n; q++) { const f = q / n, a = f * TAU - Math.PI / 2, good = f >= 0.8 && f < 0.965, over = f >= 0.965, r0 = good ? 200 : 208, on = f < t; g.strokeStyle = over ? '#ffd27d' : '#ffffff'; g.globalAlpha = on ? 1 : good || over ? 0.75 : 0.32; g.lineWidth = good ? 4 : on ? 3 : 2; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * 220, Math.sin(a) * 220); g.stroke(); } g.globalAlpha = 1; const a = Math.min(0.999, t) * TAU - Math.PI / 2; g.strokeStyle = '#ff7d61'; g.lineWidth = 5; g.beginPath(); g.moveTo(Math.cos(a) * 194, Math.sin(a) * 194); g.lineTo(Math.cos(a) * 226, Math.sin(a) * 226); g.stroke(); }
    g.rotate(R.phase === 'done' ? -R.end * 0.8 : R.a); g.shadowColor = '#000b'; g.shadowBlur = 14; g.shadowOffsetY = 9; g.strokeStyle = '#b98a42'; g.lineWidth = 15; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 40, 0, 27, 21, 0, 0, TAU); g.stroke(); } g.fillStyle = '#d3a75a'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#ffe9b4'; g.lineWidth = 2.5; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 40, -2, 31, 24, 0, Math.PI, TAU); g.stroke(); } g.restore();
  }
  _shard(g, p, { lift = 0 } = {}) {
    g.save(); g.shadowColor = '#000a'; g.shadowBlur = 5 + lift * 15; g.shadowOffsetX = 2 + lift * 8; g.shadowOffsetY = 3 + lift * 14; g.beginPath(); p.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = '#efe9dc'; g.fill(); g.shadowColor = 'transparent'; g.clip(); g.translate(-p.x, -p.y); this._glaze(g); g.restore(); g.beginPath(); p.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.strokeStyle = '#7a6a54'; g.lineWidth = 1.6; g.stroke();
  }
  /** The pattern on the plate: a ring of blue, and a heron nobody ever looked at. */
  _glaze(g) { const R = this.plate; g.save(); g.translate(CX, CY); g.fillStyle = '#efe9dc'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.strokeStyle = '#3f6a94'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, R - 12, 0, TAU); g.stroke(); g.lineWidth = 2; for (const r of [R - 24, R - 40]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; g.fillStyle = i % 2 ? '#3f6a94' : '#86a5bf'; g.beginPath(); g.ellipse(Math.cos(a) * (R - 32), Math.sin(a) * (R - 32), 6, 3, a, 0, TAU); g.fill(); } g.strokeStyle = '#3f6a94'; g.lineWidth = 5; g.beginPath(); g.moveTo(-8, 62); g.lineTo(-4, 20); g.moveTo(12, 62); g.lineTo(8, 20); g.moveTo(16, -4); g.bezierCurveTo(34, -30, 0, -40, 16, -66); g.stroke(); g.fillStyle = '#3f6a94'; g.beginPath(); g.ellipse(-2, 6, 32, 17, -0.35, 0, TAU); g.fill(); g.beginPath(); g.moveTo(12, -70); g.lineTo(46, -60); g.lineTo(14, -60); g.fill(); g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-70 + i * 6, 66 + i * 3); g.lineTo(60 - i * 8, 66 + i * 3); g.stroke(); } const s = g.createRadialGradient(-50, -60, 10, 0, 0, R); s.addColorStop(0, '#ffffff70'); s.addColorStop(0.5, '#fff0'); s.addColorStop(1, '#4a3a2a40'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore(); }
  _drawChina(g, R) {
    const poly = (p) => { g.beginPath(); p.pts.forEach(([x, y], i) => (i ? g.lineTo(p.x + x, p.y + y) : g.moveTo(p.x + x, p.y + y))); g.closePath(); };
    g.save(); g.shadowColor = '#000a'; g.shadowBlur = 12; g.shadowOffsetY = 6; g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(CX, CY, this.plate, 0, TAU); g.fill(); g.restore(); this._glaze(g);
    for (const p of R.parts) if (!p.seat) { poly(p); g.fillStyle = R.phase === 'carry' && R.over === p ? '#3f6a5c' : '#24403a'; g.fill(); g.strokeStyle = R.phase === 'carry' && R.over === p ? '#ffffff' : '#8a7a62'; g.lineWidth = R.over === p ? 3.5 : 1.8; g.stroke(); } else { poly(p); g.strokeStyle = R.phase === 'done' ? '#ffffff' : '#ffffffb0'; g.lineWidth = R.phase === 'done' ? 2.6 : 2.2; g.stroke(); }
    R.parts.forEach((p, i) => { if (i > R.i) { g.save(); g.translate(LID[0] - 10 + (i - R.i - 1) * 40, LID[1] + i * 12 - 10); g.rotate(i * 2); g.scale(0.7, 0.7); this._shard(g, p); g.restore(); } });
    const cur = R.parts[R.i]; if (cur) { const turn = R.phase === 'turn'; g.save(); g.translate(R.x, R.y); g.rotate(R.a - cur.want); if (turn && R.glow > 0.02) { g.shadowColor = '#ff7d61'; g.shadowBlur = 30 * R.glow; } this._shard(g, cur, { lift: turn ? 0.3 : 1 }); g.restore(); }
    if (R.phase === 'hold') { g.strokeStyle = '#ffffff50'; g.lineWidth = 2; g.beginPath(); g.arc(CX, CY, 176, 0, TAU); g.stroke(); g.strokeStyle = '#ff7d61'; g.lineWidth = 4; g.beginPath(); g.arc(CX, CY, 176, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, R.held / 1.5)); g.stroke(); }
  }
  /** What to do, with whatever hands there are; written only when it changes. */
  _words(R) {
    const I = this.G.input, touch = I.mode === 'touch', M = R.mouse && !touch, pad = I.mode === 'pad', G = (a) => I.glyph(a), press = touch ? 'Touch' : M ? 'Click' : G('confirm'), kl = I.bindings.keys('left')[0], kr = I.bindings.keys('right')[0], name = (c) => I.glyphs.keyName(c), to = R.china ? 'to its gap' : 'to the post that fits it';
    const how = R.phase === 'done' ? this.words : { carry: touch ? `Drag it ${to}, and let go.` : `Bring it ${to}. ${press} sets it down.`, turn: `${touch ? 'Draw a circle round it' : M ? 'Circle round it' : pad ? `Roll ${G('stick')} round` : `${name(kl)} and ${name(kr)} turn it`}${touch || M || pad ? ', until it settles' : ', until it settles'}. ${touch ? 'A tap' : press} presses it home.`, wind: `${touch ? 'Circle round it with a finger' : M ? 'Circle clockwise' : pad ? `Roll ${G('stick')} clockwise` : `Hold ${name(kr)}`}, as far as the bright ticks and no further. ${touch ? 'A tap' : press} lets go.`, hold: `${touch ? 'Keep a finger on it' : M ? 'Hold the button down' : `Hold ${G('confirm')}`} while the glue takes.` }[R.phase], key = how + I.mode + R.phase, el = this.el, said = el.querySelector('.said'), on = R.sayT > 0 && R.phase !== 'done';
    if (key !== this._w) { this._w = key; el.querySelector('.how').innerHTML = how; el.querySelector('.bk').innerHTML = `${touch ? ic('back', 16) : G('back')}<b style="font-weight:500">${R.phase === 'done' ? 'Back to the table' : 'Put it down'}</b>`; } if (on && said.textContent !== R.say) said.textContent = R.say; said.classList.toggle('on', on);
  }
}
