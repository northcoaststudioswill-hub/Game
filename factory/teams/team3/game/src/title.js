// whitcomb. The title is a length of telemetry paper. LATE prints late.
import { G } from './state.js';
const link = href => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.append(l); return l; };
link(new URL('../title.css', import.meta.url).href);
link('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Saira+Stencil+One&family=Saira+Extra+Condensed:wght@600;800&display=swap');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

function beat(u) { // one hand-drawn fight, nine units long, then flat
  const p = ((u % 14) + 14) % 14; if (p > 9) return 0; const s = Math.exp(-((p - 2.1) ** 2) * 60), h = Math.exp(-((p - 4.4) ** 2) * 40), k = Math.exp(-((p - 6.2) ** 2) * 70), d = Math.exp(-((p - 8.4) ** 2) * 22);
  return s * .7 - Math.exp(-((p - 2.4) ** 2) * 60) * .5 + h - Math.exp(-((p - 4.75) ** 2) * 50) * .75 + k * .5 - d * 1.05 + Math.sin(p * 9) * .035;
}
function trace(cv) {
  const g = cv.getContext('2d'), t0 = performance.now(); let raf = 0;
  const draw = now => {
    raf = requestAnimationFrame(draw); const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!w) return;
    if (cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h);
    const unit = Math.max(34, w / 22), t = (now - t0) / 1000 * 1.2, y = h * .36, a = h * .3;
    const pen = (shift, col, lw) => { g.beginPath(); for (let x = 0; x <= w; x += 2) { const v = y - a * beat((x - w) / unit + t + 15 - shift); x ? g.lineTo(x, v) : g.moveTo(x, v); } g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
    pen(4.5, 'rgba(24,150,176,.5)', 1.6); pen(0, 'rgba(216,67,31,.85)', 2);
  };
  raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
}
export function showTitle({ onStart }) {
  const host = document.getElementById('title'), again = !G.world?.fresh && !!G.player?.shrine;
  const root = el('div', 'w-title'), strip = el('div', 'w-strip'), cv = el('canvas'), mark = el('h1', 'w-mark'); { const a = el('span', 'w-two'); a.append(el('i', '', 'Nine'), ' ', el('i', '', 'Seconds')); const b = el('span', 'late'); b.append(el('i', '', 'Late')); mark.append(a, b); }; mark.setAttribute('aria-label', 'Nine Seconds Late');
  const under = el('div', 'w-under'), p = el('p', '', again ? 'The moon kept going while you were gone. So did you, nine seconds at a time.' : 'The nine seconds before you die keep fighting without you.');
  const name = el('input'); name.type = 'text'; name.maxLength = 16; name.placeholder = 'Your name'; name.autocomplete = 'off'; name.spellcheck = false; name.setAttribute('aria-label', 'Your name, optional'); name.value = G.player?.name || '';
  const go = el('button', '', again ? 'Go back in' : 'Wake up'); go.id = 'start'; go.type = 'button'; under.append(p, name, go); strip.append(cv, mark, under); root.append(strip); host.replaceChildren(root);
  const stop = trace(cv); const tall = innerWidth < innerHeight; G.cam.ox = tall ? 10 : 7; G.cam.oz = tall ? 9 : 6; let done = false; // frame the stranger's echo above the paper
  const start = () => { if (done) return; done = true; if (G.player) G.player.name = name.value.replace(/[^\p{L}\p{N} _.'-]/gu, '').trim().slice(0, 16); name.blur(); G.cam.ox = G.cam.oz = 0; removeEventListener('keydown', key); root.classList.add('out'); setTimeout(() => { stop(); root.remove(); }, 600); host.style.pointerEvents = 'none'; setTimeout(() => { host.style.pointerEvents = ''; }, 620); onStart(); };
  const key = e => { if (document.activeElement === name ? e.code === 'Enter' : !e.metaKey && !e.ctrlKey && !e.altKey && /^(Enter|Space|Key[WASDEJ]|Arrow)/.test(e.code)) { e.preventDefault(); start(); } };
  addEventListener('keydown', key); go.onclick = e => { e.stopPropagation(); start(); }; name.onclick = e => e.stopPropagation(); root.onclick = start;
}
