// okafor. The strip-chart recorder: paper, two pens, counters. Used live in the HUD and enlarged on the death sheet.
import { clamp } from './state.js';
const PAPER = '#e4e8e2', INK = '#101417', PEN = '#d8431f', SEC = 9, F = '"Share Tech Mono","IBM Plex Mono",ui-monospace,"DejaVu Sans Mono",Menlo,Consolas,monospace';
const hist = []; // {t, hp(0..1), heat(0..1), mark}
export function record(t, hp, heat, mark) { hist.push({ t, hp, heat, mark }); while (hist.length && t - hist[0].t > SEC + .5) hist.shift(); }
export const wipe = () => { hist.length = 0; };
let tex = null;
function paper(h) {
  if (tex && tex.height === h) return tex; tex = document.createElement('canvas'); tex.width = 512; tex.height = h; const c = tex.getContext('2d');
  c.fillStyle = PAPER; c.fillRect(0, 0, 512, h);
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(60,${70 + Math.random() * 40},80,${Math.random() * .07})`; c.fillRect(Math.random() * 512, Math.random() * h, 1 + Math.random() * 7, 1); }
  return tex;
}
// draw paper + traces into [x,y,w,h]; now = time at the pen
function chart(c, x, y, w, h, now, k = 1, frozen = false) {
  const px = w / SEC; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const t = paper(Math.round(h)), off = ((now * px) % 512); for (let i = -off; i < w; i += 512) c.drawImage(t, x + i, y);
  c.lineWidth = 1; const top = y + 13 * k, bot = y + h - 13 * k, H = bot - top;
  c.strokeStyle = 'rgba(46,120,110,.30)'; c.beginPath(); for (let i = 0; i <= 4; i++) { const yy = Math.round(top + H * i / 4) + .5; c.moveTo(x, yy); c.lineTo(x + w, yy); }
  for (let s = Math.ceil((now - SEC) * 2) / 2; s <= now; s += .5) { const xx = x + w - (now - s) * px; c.moveTo(xx, top); c.lineTo(xx, bot); } c.stroke();
  c.fillStyle = '#1c2225'; for (let s = Math.ceil((now - SEC) * 2.5) / 2.5; s <= now + .4; s += .4) { const xx = x + w - (now - s) * px; c.fillRect(xx - 2.5 * k, y + 3.5 * k, 5 * k, 4 * k); c.fillRect(xx - 2.5 * k, y + h - 7.5 * k, 5 * k, 4 * k); }
  if (!hist.length) { c.restore(); return { hy: top, ty: top }; }
  const X = s => x + w - (now - s.t) * px, Y = v => bot - clamp(v, 0, 1) * H;
  // heat: thin black pen, breaks up as it freezes
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.2 * k; c.beginPath(); let pen = false;
  hist.forEach((s, i) => { const skip = s.heat < .3 && (Math.floor(s.t * 14) % 3) < (1 - s.heat / .3) * 2.4; if (skip) { pen = false; return; } pen ? c.lineTo(X(s), Y(s.heat)) : c.moveTo(X(s), Y(s.heat)); pen = true; }); c.stroke();
  c.strokeStyle = PEN; c.lineWidth = 2.6 * k; c.beginPath(); let kick = 0, prev = hist[0].hp;
  hist.forEach((s, i) => { if (s.hp < prev - .02) kick = 1; prev = s.hp; const j = kick > .05 ? Math.sin(i * 2.4) * kick * .17 : 0; kick *= .72; const yy = Y(s.hp + j); i ? c.lineTo(X(s), yy) : c.moveTo(X(s), yy); }); c.stroke();
  // the operator's marks: what you did, in your own hand
  c.strokeStyle = INK; c.lineWidth = 1.7 * k; c.lineCap = 'round';
  for (const s of hist) { if (!s.mark) continue; const xx = X(s), yy = bot - 8 * k; c.beginPath();
    if (s.mark === 'roll') { c.arc(xx, yy, 4.5 * k, .6, 6.6); }
    else if (s.mark === 'heavy') { c.moveTo(xx - 5 * k, yy + 6 * k); c.lineTo(xx + 5 * k, yy - 7 * k); c.moveTo(xx - 1 * k, yy + 6 * k); c.lineTo(xx + 9 * k, yy - 7 * k); }
    else if (s.mark === 'hit') { c.moveTo(xx - 4 * k, top + 2); c.lineTo(xx + 4 * k, top + 9 * k); c.moveTo(xx + 4 * k, top + 2); c.lineTo(xx - 4 * k, top + 9 * k); }
    else { c.moveTo(xx - 3 * k, yy + 5 * k); c.lineTo(xx + 4 * k, yy - 5 * k); } c.stroke(); }
  const g = c.createLinearGradient(x, 0, x + 34 * k, 0); g.addColorStop(0, frozen ? 'rgba(20,16,10,.12)' : 'rgba(20,16,10,.55)'); g.addColorStop(1, 'rgba(20,16,10,0)'); c.fillStyle = g; c.fillRect(x, y, 34 * k, h);
  const l = hist[hist.length - 1]; c.restore(); return { hy: Y(l.hp + (kick > .05 ? Math.sin(hist.length * 2.4) * kick * .17 : 0)), ty: Y(l.heat) };
}
const plate = (c, x, y, w, h) => {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#4a5054'); g.addColorStop(.06, '#2f3437'); g.addColorStop(1, '#191d20'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,240,210,.18)'; c.fillRect(x, y, w, 1.5); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x, y + h - 2, w, 2);
  c.strokeStyle = 'rgba(228,232,226,.10)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x + (i * 37 % w), y + 4 + i * 19 % h); c.lineTo(x + (i * 37 % w) + 9, y + 1 + i * 19 % h); c.stroke(); }
};
const screw = (c, x, y, a) => { c.fillStyle = '#8a9296'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); c.strokeStyle = '#1c1a16'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - Math.cos(a) * 2.4, y - Math.sin(a) * 2.4); c.lineTo(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4); c.stroke(); };
const roll = {}; // counter drums, eased so digits visibly turn over
function drum(c, id, v, x, y, n, u) {
  const cur = roll[id] = roll[id] == null ? v : Math.abs(v - roll[id]) < .02 ? v : roll[id] + (v - roll[id]) * .16; const s = Math.min(cur, 10 ** n - 1);
  for (let i = 0; i < n; i++) {
    const p = 10 ** (n - 1 - i), dv = i === n - 1 ? s % 10 : Math.floor(s / p) % 10, X = x + i * (u * .78);
    c.save(); c.beginPath(); c.rect(X, y, u * .7, u * 1.15); c.clip(); c.fillStyle = '#0f0e0c'; c.fillRect(X, y, u, u * 2); c.fillStyle = s < p && i < n - 1 ? 'rgba(228,232,226,.28)' : PAPER; c.font = `700 ${u}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = dv % 1; c.fillText(Math.floor(dv) % 10, X + u * .35, y + u * .64 - f * u * 1.1); if (f > .01) c.fillText((Math.floor(dv) + 1) % 10, X + u * .35, y + u * .64 + (1 - f) * u * 1.1);
    const g = c.createLinearGradient(0, y, 0, y + u * 1.15); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.35, 'rgba(0,0,0,0)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(X, y, u, u * 1.15); c.restore();
  }
}
export function drawStrip(cv, w, h, p, now) {
  const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const small = w < 430, L = small ? 88 : 116, R = small ? 48 : 58, y = 4, H = h - 8;
  plate(c, 0, 0, L, h); plate(c, w - R, 0, R, h); c.fillStyle = '#121517'; c.fillRect(L, 0, w - L - R, h);
  const e = chart(c, L, y, w - L - R - 6, H, now);
  screw(c, 7, 7, .6); screw(c, L - 7, h - 7, 2); screw(c, w - 7, 7, 1.4); screw(c, w - R + 7, h - 7, .2);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const u = small ? 17 : 21, fs = small ? 11 : 12.5, dx = small ? 9 : 14;
  c.fillStyle = 'rgba(228,232,226,.85)'; c.font = `${fs}px ${F}`; c.fillText('scrap', dx + 6, h * .19); c.fillText('coolant', dx, h * .60 - 3);
  drum(c, 's', p.scrap, dx, h * .22, 4, u); drum(c, 'c', p.coolant, dx, h * .60, 3, u);
  // flasks: ink vials clipped to the housing
  const fx = dx + u * .78 * 3 + 5, fw = small ? 6 : 7; for (let i = 0; i < p.maxFlasks; i++) { const X = fx + (i % 4) * (fw + 3), Y = h * .60 + (i > 3 ? 16 : 0), fh = p.maxFlasks > 4 ? 13 : u * 1.15; c.fillStyle = '#0f0e0c'; c.fillRect(X, Y, fw, fh); c.fillStyle = i < p.flasks ? PEN : 'rgba(228,232,226,.16)'; c.fillRect(X + 1, Y + (i < p.flasks ? 4 : 1), fw - 2, fh - (i < p.flasks ? 5 : 2)); c.fillStyle = '#8a9296'; c.fillRect(X + 1, Y - 2, fw - 2, 2); }
  // the pens and their numbers
  const px = w - R - 6; let ty = e.ty, hy = e.hy; const pen = (yy, col, lw) => { c.strokeStyle = '#a3abad'; c.lineWidth = lw; c.beginPath(); c.moveTo(px + 1, yy); c.lineTo(w - R + 10, yy); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(px - 5, yy); c.lineTo(px + 5, yy - 4); c.lineTo(px + 5, yy + 4); c.fill(); };
  pen(ty, '#0f0e0c', 2); pen(hy, PEN, 3);
  let a = clamp(hy, 15, h - 13), b = clamp(ty, 15, h - 13); if (Math.abs(a - b) < 26) { const m = clamp((a + b) / 2, 28, h - 26), up = hy <= ty; a = m + (up ? -13 : 13); b = m + (up ? 13 : -13); }
  c.textAlign = 'right'; c.textBaseline = 'middle'; c.font = `700 ${small ? 20 : 24}px ${F}`; c.fillStyle = p.hp < p.maxHp * .3 ? '#ff6a3d' : '#f3ecda'; c.fillText(Math.ceil(p.hp), w - 9, a);
  c.font = `${small ? 12 : 13}px ${F}`; c.fillStyle = p.heat < 30 ? '#ff6a3d' : 'rgba(228,232,226,.8)'; c.fillText(p.heat <= 0 ? 'freezing' : `heat ${Math.round(p.heat)}`.replace(small ? 'heat ' : '', small ? 'h ' : 'heat '), w - 8, b);
}
export function drawTorn(cv, now) { const w = Math.min(760, innerWidth * .94), h = w < 500 ? 120 : 170, d = 2; cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'); c.scale(d, d); chart(c, 0, 0, w, h, now, w < 500 ? 1.15 : 1.6, true); c.fillStyle = 'rgba(23,21,15,.65)'; c.font = `${w < 500 ? 11 : 13}px ${F}`; for (let i = 1; i < 9; i++) c.fillText(i + 's', w - w / 9 * i + 3, w < 500 ? 27 : 38); }
export function drawBoss(cv, name, k, lag, phase2) {
  const w = Math.min(640, innerWidth - 24), h = 44, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d)) { cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = '#14181a'; c.fillRect(0, 0, w, h);
  const rip = (kk, col) => { const W = Math.max(0, w * kk); c.fillStyle = col; c.beginPath(); c.moveTo(0, 2); c.lineTo(W, 2); for (let i = 0; i <= 8; i++) c.lineTo(W + ((i * 7) % 5 - 2) * 2.2 - 3, 2 + (h - 4) * i / 8); c.lineTo(0, h - 2); c.fill(); };
  rip(lag, '#c0492b'); rip(k, PAPER); c.save(); c.beginPath(); c.rect(0, 0, w * k - 5, h); c.clip(); c.fillStyle = '#1c2225'; for (let i = 6; i < w; i += 16) { c.fillRect(i, 5, 5, 3); c.fillRect(i, h - 8, 5, 3); } c.restore();
  c.font = `600 23px "Saira Extra Condensed","Arial Narrow",sans-serif`; c.textBaseline = 'middle'; c.fillStyle = PAPER; c.fillText(name, 14, h / 2 + 1); c.save(); c.beginPath(); c.rect(0, 0, w * k - 3, h); c.clip(); c.fillStyle = phase2 ? '#a82c10' : INK; c.fillText(name, 14, h / 2 + 1); c.restore();
}
