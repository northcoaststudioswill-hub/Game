// Phone keys: stamped enamel caps with drawn icons. A drag that starts on Strike or Aim also turns the camera. Owner: okafor.
import { G, on } from './state.js';
import { input, press } from './input.js';
import { icon } from './icons.js';
import { pressSign, rr, CREAM, SUN, TEAL } from './sign.js';
import { openBag } from './bag.js';
const GUN = new Set(['line', 'boltgun', 'pipegun', 'rifle']), els = {};
// act, spoken name, size, right, bottom, enamel
const KEYS = [['light', 'Strike', 82, 14, 88, SUN], ['heavy', 'Heavy strike', 64, 104, 82, CREAM], ['aim', 'Aim', 64, 104, 82, CREAM], ['dodge', 'Roll', 64, 22, 180, CREAM], ['lock', 'Lock on', 52, 100, 154, TEAL], ['sack', 'Bag', 58, 4, 0, TEAL], ['build', 'Build', 58, 4, 66, TEAL]];
export function init() {
  const T = document.getElementById('touch'); if (els.light) return; T.replaceChildren(); const caps = {};
  for (const [act, name, z, r, b, col] of KEYS) {
    const e = els[act] = document.createElement('button'); e.className = 'key k-' + act; e.setAttribute('aria-label', name); e.style.cssText = `width:${z}px;height:${z}px;right:calc(var(--r) + ${r}px);${act === 'sack' || act === 'build' ? 'top:calc(var(--t)' : 'bottom:calc(var(--b)'} + ${b}px)`;
    const ck = z + '' + col; const cap = caps[ck] ? Object.assign(document.createElement('canvas'), { width: caps[ck].width, height: caps[ck].height }) : pressSign(z, z, { paint: () => col, wear: .34, bev: 7, sdf: (x, y) => rr(x, y, 1, 1, z - 1, z - 1, 13) }); if (caps[ck]) cap.getContext('2d').drawImage(caps[ck], 0, 0); else caps[ck] = cap;
    e.append(cap); e.insertAdjacentHTML('beforeend', icon(act === 'light' ? 'strike' : act)); let id = null, x = 0, y = 0; const holds = act === 'light' || act === 'aim';
    e.addEventListener('pointerdown', q => { q.preventDefault(); q.stopPropagation(); G.touch = true; input.device = 'touch'; e.classList.add('down'); if (act === 'sack') return openBag(); id = q.pointerId; x = q.clientX; y = q.clientY; try { e.setPointerCapture(id); } catch { /* fine */ } if (act === 'aim') { input.aim = !input.aim; e.classList.toggle('lit', input.aim); } else { press(act); if (act === 'light') (input.hold ||= {}).light = true; } });
    e.addEventListener('pointermove', q => { if (!holds || q.pointerId !== id) return; input.lookX += (q.clientX - x) * 1.7; input.lookY += (q.clientY - y) * 1.7; x = q.clientX; y = q.clientY; });
    const up = () => { id = null; e.classList.remove('down'); if (act === 'light' && input.hold) input.hold.light = false; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); e.addEventListener('lostpointercapture', up); T.append(e);
  }
  on('died', d => { if (d.actor === G.player) { input.aim = false; els.aim.classList.remove('lit'); } });
}
let was = null, held = '', wasB = ''; export function update() { const B = G.building || ''; if (B !== wasB && els.light) { wasB = B; held = ''; els.heavy.querySelector('.ic').outerHTML = icon(B ? 'dodge' : 'heavy'); els.dodge.hidden = els.lock.hidden = !!B; was = null; } const w = B || G.player?.weapon || 'none', g = !B && GUN.has(w); if (w !== held && els.light) { held = w; els.light.querySelector('.ic').outerHTML = icon(w === 'none' ? 'strike' : w); } if (g === was) return; was = g; els.aim.hidden = !g; els.heavy.hidden = g; if (!g) { input.aim = false; els.aim.classList.remove('lit'); } }
