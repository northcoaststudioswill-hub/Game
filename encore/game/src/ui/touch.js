// Touch. Left thumb: a stick that appears where you press; push it past its rim and he charges, so the right thumb is free to leap and plant. (Echo)
import { ICON } from './icons.js';
export function createTouch(G, root) {
  const T = G.input.touch, el = document.createElement('div'); el.className = 'pad';
  el.innerHTML = `<div class="area" data-ui></div><div class="stick ghost"><i></i></div><div class="tb charge">${ICON.charge}</div><div class="tb jump">${ICON.jump}</div><div class="tb plant">${ICON.plant}</div><button class="tpause" data-ui aria-label="Pause">${ICON.pause}</button>`; root.append(el);
  const $ = s => el.querySelector(s), area = $('.area'), stick = $('.stick'), knob = $('.stick i'), B = { jump: $('.tb.jump'), charge: $('.tb.charge'), plant: $('.tb.plant') }, R = 46, RIM = R * 1.45, MAX = R * 1.75; let sid = null, sx = 0, sy = 0, rects = null, rim = false; const right = new Map();
  $('.tpause').addEventListener('click', () => { T.pause = true; setTimeout(() => { T.pause = false; }, 60); });
  const measure = () => { rects = {}; for (const k in B) { const r = B[k].getBoundingClientRect(); rects[k] = { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }; } }, which = (x, y) => { let best = null, bd = 18; for (const k in rects) { const d = Math.hypot(x - rects[k].x, y - rects[k].y) - rects[k].r; if (d < bd) { bd = d; best = k; } } return best; };
  const press = () => { for (const k in B) { const b = [...right.values()].some(p => p.btn === k), on = b || (k === 'charge' && rim); if (on !== T[k]) { T[k] = on; if (on) navigator.vibrate?.(8); } B[k].classList.toggle('dn', b); } stick.classList.toggle('charge', rim); };
  const home = () => { sid = null; rim = false; T.move.x = T.move.y = 0; stick.classList.remove('on'); stick.classList.add('ghost'); stick.style.left = stick.style.top = ''; knob.style.transform = ''; press(); }, release = () => { right.clear(); home(); };
  area.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return; e.preventDefault(); G.input.device = 'touch'; if (!rects) measure(); try { area.setPointerCapture(e.pointerId); } catch { }
    const b = which(e.clientX, e.clientY); if (b || e.clientX > innerWidth * .46) { right.set(e.pointerId, { btn: b, x: e.clientX, y: e.clientY, held: !!b }); return press(); }
    if (sid !== null) return; sid = e.pointerId; sx = e.clientX; sy = e.clientY; stick.classList.remove('ghost'); stick.classList.add('on'); stick.style.left = sx + 'px'; stick.style.top = sy + 'px';
  });
  area.addEventListener('pointermove', e => {
    if (e.pointerId === sid) {
      let dx = e.clientX - sx, dy = e.clientY - sy, d = Math.hypot(dx, dy); if (d > MAX) { const k = (d - MAX) / d; sx += dx * k; sy += dy * k; dx -= dx * k; dy -= dy * k; d = MAX; stick.style.left = sx + 'px'; stick.style.top = sy + 'px'; }
      const m = d < 7 ? 0 : Math.min(1, (d - 7) / (R - 12)); T.move.x = d ? dx / d * m : 0; T.move.y = d ? -dy / d * m : 0; knob.style.transform = `translate(${dx}px,${dy}px)`; const r = rim ? d > R * 1.12 : d > RIM; if (r !== rim) { rim = r; press(); } return;
    }
    const p = right.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (p.held) { const b = which(p.x, p.y); if (b && b !== p.btn) { p.btn = b; press(); } } else { T.look.x += dx; T.look.y += dy; }
  });
  const up = e => { if (e.pointerId === sid) home(); if (right.delete(e.pointerId)) press(); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(n, up); addEventListener('blur', release);
  return { el, release, show(on) { el.classList.toggle('on', on); if (!on) release(); rects = null; }, resize() { rects = null; } };
}
