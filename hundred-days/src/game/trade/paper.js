/**
 * Post, drawn: envelopes in eighteen hands, parcels, and what else gets left on a step. Canvas only.
 *   drawPost(canvas, spec)   spec: { shape, hand, to: [lines], stamp, mark, held, seed, … }
 */
import { makeRng } from '../../core/rng.js';

const SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif', TAU = Math.PI * 2;

/** How each of them writes: slant, unevenness, spacing, size, ink. */
export const HAND = {
  brann: { slant: 0, jit: 1.6, sp: 1.5, size: 1.02, caps: true, w: 700, ink: '#2b2622' }, ione: { slant: 0, jit: 0.1, sp: 2, size: 0.94, ink: '#26343a', w: 600 }, fen: { slant: -0.35, jit: 2.2, sp: -0.8, size: 1.05, ink: '#22304a' }, odile: { slant: -0.05, jit: 0.4, sp: -0.4, size: 0.84, ink: '#1f1a18', w: 700 },
  perrin: { slant: -0.3, jit: 0.8, sp: 0.6, size: 1.16, ink: '#7a2b1e', loop: true, w: 600 }, lunet: { slant: -0.18, jit: 0.3, sp: 1, size: 0.92, ink: '#5a2d4a', loop: true }, hollis: { slant: -0.42, jit: 1.8, sp: -0.6, size: 0.88, ink: '#1d2a44' }, ulric: { slant: 0, jit: 0, sp: 1.2, size: 0.8, ink: '#161616' },
  vesna: { slant: 0, jit: 0.2, sp: 1.4, size: 0.9, caps: true, w: 600, ink: '#2f2a28' }, rosamund: { slant: -0.12, jit: 1.5, sp: 0.8, size: 1, ink: '#3d3a4a' }, dmitri: { slant: -0.22, jit: 2.6, sp: 0.4, size: 1.08, ink: '#33285a' }, kesh: { slant: -0.25, jit: 0.5, sp: 0.2, size: 0.96, ink: '#2a2016' },
  bastien: { slant: 0.1, jit: 3.4, sp: 0.5, size: 1.2, ink: '#1f4a3a', w: 700 }, quill: { slant: 0, jit: 1, sp: 1.8, size: 1.1, pencil: true, ink: '#5c5a58', w: 600 }, tamsin: { slant: 0, jit: 0.7, sp: 1.2, size: 1.04, caps: true, w: 700, ink: '#20201e' }, casimir: { slant: -0.3, jit: 0.1, sp: 0.4, size: 1.04, ink: '#1b1430', loop: true },
  penwick: { slant: -0.34, jit: 1, sp: 0.2, size: 0.96, ink: '#3a3f5c', loop: true }, corra: { slant: 0.05, jit: 2, sp: 0.6, size: 0.98, pencil: true, ink: '#4a443c' }, hale: { slant: -0.08, jit: 0.9, sp: 0.2, size: 0.92, ink: '#5e3b1c', w: 600 }, none: { slant: -0.15, jit: 0.8, sp: 0.4, size: 1, ink: '#3a2c20' },
};
const PAPER = ['#efe3c6', '#e8dcc2', '#f2ead6', '#e6d3ae', '#dfe0cd', '#ead2c0', '#dcd8cf'];

/** A line in somebody's hand, starting at x, y. Returns its width. */
export function write(g, text, x, y, px, h = HAND.none, max = 1e9) {
  const s = h.caps ? text.toUpperCase() : text, size = px * h.size * (h.caps ? 0.86 : 1); let r = 1; for (const c of s) r = (r * 31 + c.charCodeAt(0)) % 9973; const rnd = () => ((r = (r * 7177 + 131) % 9973) / 9973) - 0.5;
  g.save(); g.font = `${h.caps || h.jit < 0.05 ? '' : 'italic '}${h.w || 500} ${size}px ${SERIF}`; g.fillStyle = h.ink; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; if (h.pencil) g.globalAlpha *= 0.82;
  let w = 0; for (const c of s) w += g.measureText(c).width + h.sp * size * 0.03; const k = Math.min(1, max / w); let at = x;
  for (const c of s) { g.save(); g.translate(at, y + rnd() * h.jit * size * 0.045); g.scale(k, 1); g.transform(1, 0, h.slant * 0.6, 1, 0, 0); g.rotate(rnd() * h.jit * 0.035); g.fillText(c, 0, 0); g.restore(); at += (g.measureText(c).width + h.sp * size * 0.03) * k; }
  if (h.loop) { g.strokeStyle = h.ink; g.lineWidth = size * 0.045; g.beginPath(); g.moveTo(x + 2, y + size * 0.24); g.bezierCurveTo(x + w * k * 0.4, y + size * 0.42, x + w * k * 0.7, y + size * 0.08, at + size * 0.2, y + size * 0.2); g.stroke(); }
  g.restore(); return w * k;
}
function sheet(g, w, h, c, seed) {
  g.save(); g.shadowColor = '#3a240f70'; g.shadowBlur = w * 0.03; g.shadowOffsetY = h * 0.02; g.fillStyle = c; g.fillRect(0, 0, w, h); g.restore();
  const r = makeRng(seed); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#6b4a2010' : '#ffffff18'; g.fillRect(r.next() * w, r.next() * h, 1 + r.next() * w * 0.05, 1); }
  const e = g.createLinearGradient(0, 0, 0, h); e.addColorStop(0, '#fff6'); e.addColorStop(0.2, '#fff0'); e.addColorStop(1, '#5a3a1822'); g.fillStyle = e; g.fillRect(0, 0, w, h); g.restore();
}
/** Little pictures for stamps: a cog, a bell, the Heartwell, the Watch's lamp, a key, nothing. */
const MOTIF = {
  well(g, s) { for (const r of [0.34, 0.23, 0.12]) { g.beginPath(); g.ellipse(0, 0, s * r, s * r * (r > 0.3 ? 0.5 : 1), 0.5, 0, TAU); g.stroke(); } },
  cog(g, s) { for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.fillRect(-s * 0.05, -s * 0.36, s * 0.1, s * 0.1); } g.beginPath(); g.arc(0, 0, s * 0.27, 0, TAU); g.arc(0, 0, s * 0.09, 0, TAU, true); g.fill(); },
  bell(g, s) { g.beginPath(); g.moveTo(-s * 0.3, s * 0.22); g.quadraticCurveTo(-s * 0.18, s * 0.1, -s * 0.17, -s * 0.1); g.quadraticCurveTo(0, -s * 0.48, s * 0.17, -s * 0.1); g.quadraticCurveTo(s * 0.18, s * 0.1, s * 0.3, s * 0.22); g.closePath(); g.fill(); g.beginPath(); g.arc(0, s * 0.29, s * 0.07, 0, TAU); g.fill(); },
  lamp(g, s) { g.fillRect(-s * 0.03, -s * 0.05, s * 0.06, s * 0.42); g.beginPath(); g.moveTo(-s * 0.16, -s * 0.06); g.lineTo(-s * 0.1, -s * 0.34); g.lineTo(s * 0.1, -s * 0.34); g.lineTo(s * 0.16, -s * 0.06); g.closePath(); g.fill(); g.fillRect(-s * 0.3, s * 0.12, s * 0.6, s * 0.06); },
  key(g, s) { g.lineWidth *= 1.6; g.beginPath(); g.arc(0, -s * 0.18, s * 0.13, 0, TAU); g.stroke(); g.fillRect(-s * 0.03, -s * 0.06, s * 0.06, s * 0.4); g.fillRect(0, s * 0.2, s * 0.15, s * 0.06); g.fillRect(0, s * 0.3, s * 0.12, s * 0.05); },
};
export function stamp(g, x, y, s, { motif = 'well', c = '#2f6f74', turn = 0, value = '½' } = {}) {
  g.save(); g.translate(x, y); g.rotate(turn); const w = s, h = s * 1.2; g.fillStyle = '#f8f1df'; g.beginPath(); const n = 7;
  g.rect(-w / 2, -h / 2, w, h); g.fill(); g.fillStyle = '#00000018'; for (let i = 0; i <= n; i++) for (const q of [-1, 1]) { g.beginPath(); g.arc(-w / 2 + (w * i) / n, (q * h) / 2, w * 0.04, 0, TAU); g.arc((q * w) / 2, -h / 2 + (h * i) / n, w * 0.04, 0, TAU); g.fill(); }
  g.fillStyle = c; g.fillRect(-w * 0.42, -h * 0.42, w * 0.84, h * 0.84); g.fillStyle = g.strokeStyle = '#f8f1df'; g.lineWidth = s * 0.045; g.save(); g.translate(0, -h * 0.05); (MOTIF[motif] || MOTIF.well)(g, s); g.restore(); g.font = `700 ${s * 0.18}px ${SERIF}`; g.textAlign = 'right'; g.fillText(value, w * 0.36, h * 0.36); g.restore();
}
/** The post office's round mark, with a day in it. */
export function postmark(g, x, y, r, text, turn = -0.2, c = '#2b2430') {
  g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = 0.72; g.strokeStyle = g.fillStyle = c; g.lineWidth = r * 0.06; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.lineWidth = r * 0.03; g.beginPath(); g.arc(0, 0, r * 0.66, 0, TAU); g.stroke();
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(r * 1.05, -r * 0.5 + i * r * 0.33); g.bezierCurveTo(r * 1.6, -r * 0.7 + i * r * 0.33, r * 2.1, -r * 0.3 + i * r * 0.33, r * 2.7, -r * 0.5 + i * r * 0.33); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; const L = text.split('|'); g.font = `700 ${r * 0.34}px ${SERIF}`; L.forEach((t, i) => g.fillText(t, 0, (i - (L.length - 1) / 2) * r * 0.4, r * 1.2));
  g.font = `700 ${r * 0.2}px ${SERIF}`; const ring = 'COMMONS POST · '; for (let i = 0; i < ring.length; i++) { g.save(); g.rotate((i / ring.length) * TAU); g.fillText(ring[i], 0, -r * 0.83); g.restore(); } g.restore();
}
/** A clerk's rubber stamp, not quite straight. */
export function held(g, x, y, px, text, turn = -0.09, c = '#b0301c') {
  g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = 0.78; g.font = `800 ${px}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width + px * 1.1; g.strokeStyle = g.fillStyle = c; g.lineWidth = px * 0.12; g.strokeRect(-w / 2, -px * 0.8, w, px * 1.6); g.fillText(text, 0, px * 0.06); g.restore();
}

/**
 * An envelope, w by h, at the origin.
 * o: { hand, to: [lines], stamp, mark: 'text|text', held, corner: 'text', seed, paper, back, thick, soot, sewn }
 */
export function envelope(g, w, h, o) {
  const H = HAND[o.hand] || HAND.none, r = makeRng((o.seed || 1) * 97 + 5), c = o.paper || PAPER[Math.floor(r.next() * PAPER.length)];
  if (o.thick) { g.fillStyle = '#00000030'; g.fillRect(w * 0.01, h * 0.02, w, h * 1.01); }
  sheet(g, w, h, c, (o.seed || 1) + 3);
  if (o.back) { g.strokeStyle = '#7a5a3055'; g.lineWidth = h * 0.012; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.56); g.lineTo(w, 0); g.stroke(); g.fillStyle = o.wax || '#8c2f22'; g.beginPath(); g.arc(w / 2, h * 0.54, h * 0.085, 0, TAU); g.fill(); }
  if (o.sewn) { g.strokeStyle = '#a8321f'; g.lineWidth = h * 0.014; g.setLineDash([h * 0.045, h * 0.03]); g.strokeRect(w * 0.03, h * 0.045, w * 0.94, h * 0.91); g.setLineDash([]); }
  const px = h * (o.size || 0.14), n = o.to.length, x0 = w * (o.x ?? 0.1), y0 = h * (o.y ?? (0.62 - (n - 1) * 0.085)); o.to.forEach((t, i) => write(g, t, x0 + (i % 2 ? w * 0.05 : 0), y0 + i * px * 1.28, px, H, w * (i < 1 && !o.back ? 0.62 : 0.82)));
  if (o.stamp) stamp(g, w * 0.88, h * 0.23, h * 0.24, o.stamp === true ? { turn: (r.next() - 0.5) * 0.16 } : { turn: (r.next() - 0.5) * 0.16, ...o.stamp });
  if (o.mark) postmark(g, w * 0.7, h * 0.24, h * 0.15, o.mark, -0.16 + r.next() * 0.2);
  if (o.held) held(g, w * (o.hx ?? 0.36), h * (o.hy ?? 0.17), h * 0.075, o.held, -0.07 + (r.next() - 0.5) * 0.08);
  if (o.corner) write(g, o.corner, w * 0.06, h * 0.93, h * 0.075, H, w * 0.8);
  if (o.cross) { g.strokeStyle = '#8c2f22'; g.lineWidth = h * 0.02; g.beginPath(); g.moveTo(w * 0.04, h * 0.06); g.lineTo(w * 0.09, h * 0.15); g.moveTo(w * 0.09, h * 0.06); g.lineTo(w * 0.04, h * 0.15); g.stroke(); }
  if (o.soot) for (let i = 0; i < 5; i++) { const q = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.1); q.addColorStop(0, o.soot); q.addColorStop(1, '#0000'); g.save(); g.translate(w * (0.1 + r.next() * 0.8), h * (0.15 + r.next() * 0.8)); g.scale(1, 0.7); g.fillStyle = q; g.fillRect(-h * 0.1, -h * 0.1, h * 0.2, h * 0.2); g.restore(); }
}

const string = (g, w, h, c = '#8a6a3a') => { g.strokeStyle = c; g.lineWidth = Math.max(1.5, h * 0.018); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.6, h); g.moveTo(0, h * 0.42); g.lineTo(w, h * 0.46); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * 0.61 + s * h * 0.075, h * 0.39, h * 0.08, h * 0.045, s * 0.5, 0, TAU); g.stroke(); } };
/** A box in brown paper with a label on it. kind changes the box. */
function parcel(g, w, h, o) {
  const r = makeRng((o.seed || 1) * 31), side = h * 0.16, crate = o.kind === 'heavy', c = crate ? '#a57a48' : ['#c39a5e', '#b98f56', '#cba872'][Math.floor(r.next() * 3)];
  g.save(); g.shadowColor = '#3a240f80'; g.shadowBlur = h * 0.06; g.shadowOffsetY = h * 0.03; g.fillStyle = c; g.fillRect(0, side, w, h - side); g.restore();
  g.fillStyle = crate ? '#c4975f' : '#dcb981'; g.beginPath(); g.moveTo(0, side); g.lineTo(side * 0.9, 0); g.lineTo(w - side * 0.5, 0); g.lineTo(w, side); g.closePath(); g.fill();
  if (crate) { g.strokeStyle = '#6d4a24'; g.lineWidth = h * 0.012; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, side + ((h - side) * i) / 4); g.lineTo(w, side + ((h - side) * i) / 4); g.stroke(); } g.fillStyle = '#8c6236'; for (const x of [0, w * 0.93]) g.fillRect(x, side, w * 0.07, h - side); g.fillStyle = '#4a3018'; for (const x of [w * 0.035, w * 0.965]) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x, side + ((h - side) * (i + 0.5)) / 4, h * 0.012, 0, TAU); g.fill(); } }
  else { const e = g.createLinearGradient(0, side, 0, h); e.addColorStop(0, '#fff2'); e.addColorStop(1, '#4a2c1033'); g.fillStyle = e; g.fillRect(0, side, w, h - side); g.save(); g.translate(0, side); string(g, w, h - side); g.restore(); }
  if (o.kind === 'glass') held(g, w * 0.74, h * 0.84, h * 0.07, 'GLASS', -0.06);
  if (o.crack) { g.strokeStyle = '#40240f'; g.lineWidth = h * 0.012; g.beginPath(); g.moveTo(w * 0.86, side); let x = w * 0.86, y = side; for (let i = 0; i < 6; i++) { x += (r.next() - 0.65) * w * 0.08; y += h * 0.08; g.lineTo(x, y); } g.stroke(); }
  const lw = w * 0.5, lh = h * 0.4; g.save(); g.translate(w * 0.07, h * 0.5); g.rotate(-0.02); sheet(g, lw, lh, '#f2ead6', 7); const px = lh * 0.24; o.to.forEach((t, i) => write(g, t, lw * 0.07, lh * 0.4 + i * px * 1.3, px, HAND[o.hand] || HAND.none, lw * 0.86)); g.restore();
}

/** Something hot, with a cloth round it and a label on a string. */
function pot(g, w, h, o) {
  const cx = w * 0.4, by = h * 0.96, R = h * 0.5; g.save(); g.shadowColor = '#3a240f80'; g.shadowBlur = h * 0.06; g.shadowOffsetY = h * 0.03; const c = g.createLinearGradient(cx - R, 0, cx + R, 0); c.addColorStop(0, '#4f6a63'); c.addColorStop(0.35, '#a9c0b4'); c.addColorStop(1, '#3f5650'); g.fillStyle = c; g.beginPath(); g.moveTo(cx - R, h * 0.4); g.quadraticCurveTo(cx - R * 1.02, by, cx - R * 0.6, by); g.lineTo(cx + R * 0.6, by); g.quadraticCurveTo(cx + R * 1.02, by, cx + R, h * 0.4); g.closePath(); g.fill(); g.restore();
  g.fillStyle = '#6f8a80'; g.beginPath(); g.ellipse(cx, h * 0.4, R * 1.05, h * 0.075, 0, 0, TAU); g.fill(); g.fillStyle = '#c3d3c8'; g.beginPath(); g.ellipse(cx, h * 0.375, R * 0.98, h * 0.07, 0, Math.PI, TAU); g.fill(); g.fillStyle = '#b98a42'; g.beginPath(); g.arc(cx, h * 0.29, h * 0.036, 0, TAU); g.fill();
  g.strokeStyle = '#a8321f'; g.lineWidth = h * 0.09; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - R * 0.98, h * 0.6); g.quadraticCurveTo(cx, h * 0.74, cx + R * 0.98, h * 0.6); g.stroke(); g.strokeStyle = '#e8d8c0'; g.lineWidth = h * 0.012; for (const q of [-0.02, 0.02]) { g.beginPath(); g.moveTo(cx - R * 0.98, h * (0.6 + q)); g.quadraticCurveTo(cx, h * (0.74 + q), cx + R * 0.98, h * (0.6 + q)); g.stroke(); }
  g.strokeStyle = '#8a6a4a99'; g.lineWidth = h * 0.018; for (const x of [-0.35, 0, 0.35]) { const X = cx + x * R; g.beginPath(); g.moveTo(X, h * 0.24); g.bezierCurveTo(X - h * 0.06, h * 0.17, X + h * 0.06, h * 0.12, X, h * 0.03); g.stroke(); }
  const lw = w * 0.42, lh = h * 0.34; g.strokeStyle = '#8a6a3a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + R * 0.9, h * 0.62); g.quadraticCurveTo(w * 0.66, h * 0.5, w * 0.62, h * 0.58); g.stroke(); g.save(); g.translate(w * 0.58, h * 0.52); g.rotate(0.07); sheet(g, lw, lh, '#f2ead6', 7); o.to.forEach((t, i) => write(g, t, lw * 0.08, lh * 0.42 + i * lh * 0.33, lh * 0.25, HAND[o.hand] || HAND.none, lw * 0.84)); g.restore();
}

/** Draw whatever it is in the middle of a canvas. */
export function drawPost(cv, o, cw = cv.clientWidth || 360, ch = cv.clientHeight || 230) {
  const dpr = Math.min(2.5, window.devicePixelRatio || 1); cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
  const letter = !o.kind || o.kind === 'letter', k = Math.min(cw * 0.9, ch * (letter ? 1.5 : 1.28)), w = k, h = k / (letter ? 1.62 : 1.55);
  g.save(); g.translate((cw - w) / 2, (ch - h) / 2 + (letter ? 0 : h * 0.03)); g.translate(w / 2, h / 2); g.rotate(o.tilt ?? ((o.seed || 1) % 7 - 3) * 0.008); g.translate(-w / 2, -h / 2); (letter ? envelope : o.kind === 'hot' ? pot : parcel)(g, w, h, o); g.restore();
}
/** What a job looks like. */
export function lookOf(j, from, to, key) {
  const seed = [...j.id].reduce((a, c) => a * 7 + c.charCodeAt(0), 3) % 997, place = to?.home ? to.home.name : 'The crates, north street';
  return { kind: j.size >= 4 ? 'heavy' : j.glass ? 'glass' : j.hot ? 'hot' : j.size >= 2 ? 'parcel' : 'letter', hand: j.anon ? 'none' : key(from), to: j.label ? j.label.match(/.{1,26}(\s|$)/g).map((s) => s.trim()) : [to?.name || '', place], seed, stamp: { motif: ['well', 'cog', 'bell', 'key'][seed % 4], c: ['#2f6f74', '#8c3b2a', '#6b3f63', '#7a6a24'][(seed >> 2) % 4] }, cross: !!j.quiet, held: j.sign ? 'SIGN FOR' : j.by && !j.turn ? (j.by % 1 ? `BY HALF ${Math.floor(j.by)}` : `BY ${j.by}`) : '', crack: j.crack >= 1, size: j.label ? 0.115 : 0.14 };
}
