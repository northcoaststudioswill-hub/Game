// Options: what they are, where they are kept, and the panel. Owner: marchetti.
import { G, on, emit } from './state.js';
import { consume } from './input.js';

const KEY = 'highwater.options';
export const PRESETS = ['Low', 'Medium', 'High', 'Ultra'];
export const OPT = { preset: 0, fov: 60, sens: 1, padSens: 1, padAim: 1, assist: true, invert: false, volume: 0.8, rumble: true, chosen: false };
try { const s = JSON.parse(localStorage.getItem(KEY)) || {}; for (const k in OPT) if (typeof s[k] === typeof OPT[k] && s[k] === s[k]) OPT[k] = s[k]; } catch { /* first run, or storage refused */ }
OPT.preset = Math.max(0, Math.min(3, Math.round(OPT.preset))); G.preset = G.gfx = OPT.preset;

export function setOption(k, v) {
  if (OPT[k] === v) return; OPT[k] = v; if (k === 'preset') { G.preset = G.gfx = v; OPT.chosen = true; }
  try { localStorage.setItem(KEY, JSON.stringify(OPT)); } catch { /* kept for this visit only */ }
  emit('option', { key: k, value: v });
}
// kind: a list steps through its values, a number moves by step, a switch flips
const ROWS = [
  { k: 'preset', t: 'Picture', list: () => (canRender() ? PRESETS : PRESETS.slice(0, 1)) },
  { k: 'fov', t: 'Field of view', lo: 50, hi: 90, by: 5, show: (v) => `${v}°` },
  { k: 'sens', t: 'Mouse speed', lo: 0.2, hi: 3, by: 0.1, show: (v) => v.toFixed(1) },
  { k: 'padSens', t: 'Stick speed', lo: 0.2, hi: 3, by: 0.1, show: (v) => v.toFixed(1) },
  { k: 'padAim', t: 'Stick speed, aiming', lo: 0.2, hi: 3, by: 0.1, show: (v) => v.toFixed(1) },
  { k: 'assist', t: 'Aim help, stick only', flip: true },
  { k: 'padAim', t: 'Stick speed, aiming', lo: 0.2, hi: 2, by: 0.1, show: (v) => v.toFixed(1) },
  { k: 'assist', t: 'Aim help on a stick', flip: true },
  { k: 'invert', t: 'Invert look', flip: true },
  { k: 'rumble', t: 'Rumble', flip: true },
  { k: 'volume', t: 'Volume', lo: 0, hi: 1, by: 0.1, show: (v) => `${Math.round(v * 100)}%` },
];
let canRender = () => false; export const setCanRender = (fn) => { canRender = fn; };
let el = null, back = 'play', after = null; const vals = {};
export const isOpen = () => !!el && !el.hidden;
const text = (r) => (r.list ? r.list()[OPT[r.k]] || 'Low' : r.flip ? (OPT[r.k] ? 'On' : 'Off') : r.show(OPT[r.k]));
function step(r, d) {
  if (r.list) setOption(r.k, (OPT[r.k] + d + r.list().length) % r.list().length); else if (r.flip) setOption(r.k, !OPT[r.k]);
  else setOption(r.k, +Math.max(r.lo, Math.min(r.hi, OPT[r.k] + d * r.by)).toFixed(2));
  vals[r.k].textContent = text(r);
}
function make() {
  el = document.createElement('div'); el.id = 'options'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Options');
  const h = document.createElement('h2'); h.textContent = 'Options'; el.append(h);
  for (const r of ROWS) {                                  // the row is one focus stop: left and right change it, A or click moves it on
    const b = document.createElement('button'), n = document.createElement('span'), v = document.createElement('b'), less = document.createElement('i'), more = document.createElement('i');
    b.className = 'opt'; b.dataset.opt = r.k; n.textContent = r.t; less.textContent = '\u2212'; more.textContent = '+'; v.textContent = text(r); vals[r.k] = v; b.append(n, less, v, more);
    if (r.flip) less.style.visibility = more.style.visibility = 'hidden';
    b.onclick = (e) => step(r, e.target === less ? -1 : 1); b.addEventListener('adjust', (e) => step(r, e.detail));       // Okafor: dispatch CustomEvent('adjust', {detail: -1 | 1})
    b.onkeydown = (e) => { const d = e.code === 'ArrowLeft' ? -1 : e.code === 'ArrowRight' ? 1 : 0; if (d) { step(r, d); e.preventDefault(); } }; el.append(b);
  }
  const c = document.createElement('button'); c.className = 'close'; c.textContent = 'Back'; c.onclick = closeOptions; el.append(c);
  el.addEventListener('pointerdown', (e) => e.stopPropagation()); document.body.append(el);
}
/** then: called when the panel closes, for example to show the pause sheet again */
export function openOptions(then = null) {
  if (!el) make(); if (!el.hidden) return; after = typeof then === 'function' ? then : null; back = G.mode === 'title' ? 'title' : 'play'; if (back === 'play') G.mode = 'menu';
  try { document.exitPointerLock?.(); } catch { /* was not locked */ }
  for (const r of ROWS) vals[r.k].textContent = text(r); el.hidden = false; el.querySelector('button').focus({ preventScroll: true }); emit('panel', { id: 'options', open: true });
}
export function closeOptions() { if (!isOpen()) return; el.hidden = true; if (back === 'play' && G.mode === 'menu') G.mode = 'play'; emit('panel', { id: 'options', open: false }); const f = after; after = null; f?.(); }
export function init() {
  addEventListener('keydown', (e) => { if (!isOpen()) return; const b = [...el.querySelectorAll('button')], i = b.indexOf(document.activeElement); if (e.code === 'Escape') { closeOptions(); consume('menu'); } else if (e.code === 'ArrowDown') b[(i + 1) % b.length].focus(); else if (e.code === 'ArrowUp') b[(i - 1 + b.length) % b.length].focus(); else return; e.preventDefault(); e.stopPropagation(); }, true);
  on('playerDied', () => { after = null; closeOptions(); });
}
