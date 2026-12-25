/**
 * One focus for pad, keyboard and mouse. The focused control carries .padfocus and is also the
 * document's real focus. Directions move to the nearest control that way; a control with a _step
 * function (a slider) keeps left and right for itself. Presses arrive through Input, so the
 * browser's own Enter / Space click is switched off, or everything would happen twice.
 */
addEventListener('keydown', (e) => { if (['Enter', 'Space', 'NumpadEnter'].includes(e.code) && e.target.closest?.('button, a')) e.preventDefault(); }, true);

const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const controls = (root) => [...root.querySelectorAll('button, a.btn')].filter((e) => e.offsetParent && !e.disabled && e.tabIndex > -2 && !e.hasAttribute('data-skip'));

export function setFocus(root, el, scroll = true) {
  root.querySelectorAll('.padfocus').forEach((e) => e !== el && e.classList.remove('padfocus'));
  if (!el) return;
  el.classList.add('padfocus'); el.focus({ preventScroll: true });
  if (scroll) el.scrollIntoView({ block: 'nearest' });
}

/** Call once a frame while `root` is on screen. sound(kind) is optional. */
export function navigate(root, I, sound) {
  const els = controls(root); if (!els.length) return null;
  let cur = els.find((e) => e.classList.contains('padfocus'));
  if (!cur) { cur = els.find((e) => e.hasAttribute('data-first')) || els[0]; setFocus(root, cur); }
  for (const k in DIR) {
    if (!I.pressed.has(k)) continue;
    I.pressed.delete(k);
    const [dx, dy] = DIR[k];
    if (dx && cur._step) { cur._step(dx); sound?.('move'); continue; }
    const a = cur.getBoundingClientRect(); let best = null, bs = 1e9;
    for (const e of els) {
      if (e === cur) continue;
      const b = e.getBoundingClientRect();
      // edge-to-edge gaps: a wide row and a narrow button beside it are still neighbours
      const gapX = Math.max(0, b.left - a.right, a.left - b.right), gapY = Math.max(0, b.top - a.bottom, a.top - b.bottom);
      const cx = b.left + b.width / 2 - a.left - a.width / 2, cy = b.top + b.height / 2 - a.top - a.height / 2;
      const along = dx ? cx * dx : cy * dy; if (along <= 4 || (dx ? gapX === 0 && gapY > 0 : gapY === 0 && gapX > 0)) continue;
      const s = (dx ? gapX + gapY * 6 : gapY + gapX * 3) + along * 0.2 + Math.abs(dx ? cy : cx) * 0.05;
      if (s < bs) { bs = s; best = e; }
    }
    // off the end of a list and round to the other
    if (!best && dy) { const edge = els.filter((e) => { const b = e.getBoundingClientRect(); return b.left < a.right && b.right > a.left; }).sort((p, q) => dy * (p.getBoundingClientRect().top - q.getBoundingClientRect().top))[0]; if (edge !== cur) best = edge; }
    if (best) { cur = best; setFocus(root, cur); sound?.('move'); }
  }
  if (I.pressed.has('interact')) { I.pressed.delete('interact'); sound?.('select'); cur.click(); }
  return cur;
}

/** The mouse moves the same focus. */
export function follow(root) {
  root.addEventListener('pointermove', (e) => { const b = e.target.closest('button, a.btn'); if (b && root.contains(b) && !b.classList.contains('padfocus') && e.pointerType === 'mouse') setFocus(root, b, false); });
}

/** A finger drawn sideways along a slider is the slider's. Left alone, the browser takes it for a scroll it isn't allowed to
 * make, goes on thinking so for a while, and swallows the next touch anywhere on the page. */
export function sideways(b) {
  // (a slider is written afresh as it moves, and a touch belongs to whatever it began on: so it has to begin on the slider, not on a piece of it that is about to go)
  b.classList.add('whole'); let x = 0, y = 0, on = false; b.addEventListener('touchstart', (e) => { const t = e.touches[0]; x = t.clientX; y = t.clientY; on = false; }, { passive: true });
  b.addEventListener('touchmove', (e) => { const t = e.touches[0]; on ||= Math.abs(t.clientX - x) > Math.abs(t.clientY - y); if (on && e.cancelable) e.preventDefault(); }, { passive: false });
}
