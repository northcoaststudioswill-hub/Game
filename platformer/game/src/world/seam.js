// THE SEAM (Moss). Between two scenes no picture may be seen that belongs to neither. One dark sheet of water for everybody:
//   await G.seam.close(ms)   the picture goes dark, and stays so
//   G.seam.cover(ms)         dark at once, and out again over ms, but only after the next scene has really been painted twice
//   G.seam.clear()           gone at once (skip, quit)
export default function createSeam(G) {
  const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;background:#04212b;opacity:0;pointer-events:none;z-index:6;visibility:hidden'; document.body.appendChild(el); let run = 0, painted = 0;
  const show = (o, ms) => { el.style.transition = ms ? `opacity ${ms}ms ease` : 'none'; el.style.visibility = 'visible'; void el.offsetWidth; el.style.opacity = o; }, wait = ms => new Promise(r => setTimeout(r, G.TEST ? Math.min(ms, 30) : ms));
  return {
    painted() { painted++; }, get dark() { return el.style.visibility === 'visible'; },
    async close(ms = 240) { const me = ++run; show(1, ms); await wait(ms + 20); return me === run; },
    async cover(ms = 350) { const me = ++run, p = painted, t = performance.now(); show(1, 0); while (painted < p + 2 && performance.now() - t < 1500) { await wait(16); if (me !== run) return; } show(0, ms); await wait(ms + 40); if (me === run) el.style.visibility = 'hidden'; },
    clear() { run++; show(0, 0); el.style.visibility = 'hidden'; },
  };
}
