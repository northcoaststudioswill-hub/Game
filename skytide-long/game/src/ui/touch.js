// Touch controls. Left half: a stick that appears under the thumb. Right half: drag to look, three big buttons you can slide between. Echo.
import { ICON } from './icons.js'; import needs from './needs.js';
export function createTouch(G, root) { needs(G);
  const T = G.input.touch, el = document.createElement('div'); el.className = 'pad';
  el.innerHTML = `<div class="area" data-ui></div><div class="stick ghost"><i></i></div><div class="tb throw">${ICON.throw}</div><div class="tb jump">${ICON.jump}</div><div class="tb slam">${ICON.slam}</div><div class="tb pull" style="display:none">${ICON.pull}</div><button class="tpause" data-ui aria-label="Pause">${ICON.pause}</button>`; root.append(el);
  const $ = s => el.querySelector(s), area = $('.area'), stick = $('.stick'), knob = $('.stick i'), B = { jump: $('.jump'), throw: $('.throw'), slam: $('.slam') }, R = 46; let sid = null, sx = 0, sy = 0, rects = null; const right = new Map();
  const pullB = $('.pull'); let pulling = false;   // the fourth button lies there only in a place that has PULL, and there all the time (Esme, Ada)
  $('.tpause').addEventListener('click', () => { T.pause = true; setTimeout(() => { T.pause = false; }, 60); });
  const measure = () => { rects = {}; for (const k in B) { const r = B[k].getBoundingClientRect(); rects[k] = { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }; } };
  const which = (x, y) => { let best = null, bd = 18; for (const k in rects) { const d = Math.hypot(x - rects[k].x, y - rects[k].y) - rects[k].r; if (d < bd) { bd = d; best = k; } } return best; };   // 18 px of forgiveness round every button
  const press = () => { for (const k in B) { const on = [...right.values()].some(p => p.btn === k); if (on !== T[k]) { T[k] = on; B[k].classList.toggle('down', on); if (on) navigator.vibrate?.(8); } } };
  const release = () => { sid = null; right.clear(); T.move.x = T.move.y = 0; press(); stick.classList.remove('on'); stick.classList.add('ghost'); stick.style.left = stick.style.top = ''; knob.style.transform = ''; };
  area.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return; e.preventDefault(); G.input.device = 'touch'; if (!rects) measure(); try { area.setPointerCapture(e.pointerId); } catch { }
    const b = which(e.clientX, e.clientY); if (b || e.clientX > innerWidth * .46) { right.set(e.pointerId, { btn: b, x: e.clientX, y: e.clientY, held: !!b }); return press(); }
    if (sid !== null) return; sid = e.pointerId; sx = e.clientX; sy = e.clientY; stick.classList.remove('ghost'); stick.classList.add('on'); stick.style.left = sx + 'px'; stick.style.top = sy + 'px';
  });
  area.addEventListener('pointermove', e => {
    if (e.pointerId === sid) {
      let dx = e.clientX - sx, dy = e.clientY - sy, d = Math.hypot(dx, dy); if (d > R * 1.35) { const k = (d - R * 1.35) / d; sx += dx * k; sy += dy * k; dx -= dx * k; dy -= dy * k; d = R * 1.35; stick.style.left = sx + 'px'; stick.style.top = sy + 'px'; }   // the base trails a long drag, so turning round is always quick
      const m = d < 7 ? 0 : Math.min(1, (d - 7) / (R - 12)); T.move.x = d ? dx / d * m : 0; T.move.y = d ? -dy / d * m : 0; const c = Math.min(1, R / (d || 1)); knob.style.transform = `translate(${dx * c}px,${dy * c}px)`; return;
    }
    const p = right.get(e.pointerId); if (!p) return; if (!rects) measure(); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (p.held) { const b = which(p.x, p.y); if (b !== p.btn && b) { p.btn = b; press(); } } else { T.look.x += dx; T.look.y += dy; }
  });
  const up = e => { if (e.pointerId === sid) { sid = null; T.move.x = T.move.y = 0; stick.classList.remove('on'); stick.classList.add('ghost'); stick.style.left = stick.style.top = ''; knob.style.transform = ''; } if (right.delete(e.pointerId)) press(); };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(n, up); addEventListener('blur', release);
  let ready = false;
  return { el, release, show(on) { el.classList.toggle('on', on); if (!on) release(); rects = null; }, resize() { rects = null; }, frame() { const pl = G.move?.button === 'pull'; if (pl !== pulling) { pulling = pl; pullB.style.display = pl ? '' : 'none'; if (pl) B.pull = pullB; else { delete B.pull; T.pull = false; } release(); rects = null; } if (pl) { const n = !!(G.move?.ready ?? G.move?.near); if (n !== pullB.classList.contains('ready')) pullB.classList.toggle('ready', n); } const r = !!G.player.aimTarget; if (r !== ready) { ready = r; B.throw.classList.toggle('ready', r); } } };
}
