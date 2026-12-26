// THE PACE (Dov). Nobody types ?q=low on a phone: the game looks at its own clock and gives away sharpness, never speed. Steps of the picture's size only, so nothing jumps; slowly up again, and never back to a step that was too dear.
export default function create(G) {
  if (G.TEST && !G.params.has('pace')) return null; const R = G.renderer, full = R.getPixelRatio(), step = [1, .85, .72, .6, .5, .42], floor = .5; let i = 0, last = 0, sum = 0, n = 0, slow = 0, good = 0, bar = -1, wait = 1.5, was = 0, vain = 0, done = false;
  const set = k => { i = k; const p = Math.max(floor, full * step[i]); R.setPixelRatio(p); R.setSize(innerWidth, innerHeight, false); for (const s of G.systems) s.resize?.(innerWidth, innerHeight); wait = .6; slow = good = 0; };
  const L = { get step() { return i; }, get ms() { return n ? sum / n : 0; }, frame() { const t = performance.now(), d = t - last; last = t; if (d > 1500 || document.hidden) { sum = n = 0; wait = .8; return; } if (wait > 0) { wait -= d / 1000; sum = n = 0; return; } sum += d; if (++n < 24 && sum < 1100) return; const ms = sum / n; L.last = ms; sum = n = 0; if (done) return;
      // fewer dots and yet no faster: then it is not the dots (a screen of 30, a slow head). Give the sharpness back and leave it
      if (was) { if (ms > was * .93) { if (++vain >= 2) { done = true; set(0); return; } } else vain = 0; was = 0; }
      // under 45 pictures a second twice in a row: one step down (two if it is far off). Five quiet seconds: one step up
      if (ms > 22) { good = 0; if (++slow >= 2 && i < step.length - 1 && full * step[i] > floor) { bar = i; was = ms; set(Math.min(step.length - 1, i + (ms > 36 ? 2 : 1))); } } else { slow = 0; if (ms < 17.6 && ++good > 12 && i > bar + 1) set(i - 1); } } }; return L;
}
