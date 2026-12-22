// A phone that can't keep up draws fewer pixels. On a phone the picture is drawn at up to 1.6 dots per point; when frames run
// long for a couple of seconds in play (a hot phone, an older one, a crowded street) it steps down through LEVELS, and it
// tries the step above again once things have been smooth for a while. Text and buttons are never touched.
// If going all the way down doesn't help, the pixels weren't the trouble (Low Power Mode holds a page to 30 a second, or the
// time is going elsewhere), so the full picture comes back and stays for five minutes. ?pr=1.6 (or any number) fixes it by hand.
const LEVELS = [1, .85, .72, .62]; // of the normal picture: 1.6, 1.36, 1.15 and 1.0 on an iPhone
const SLOW = 1000 / 45, SMOOTH = 1000 / 54, WINDOW = 1600, SETTLE = 700;

export function start(ctx) {
  const { renderer, G, COARSE, QS, postResize } = ctx;
  if (QS.has('pr')) { renderer.setPixelRatio(Math.max(.5, parseFloat(QS.get('pr')) || 1)); postResize(); return; }
  if (!COARSE && !QS.has('steady')) return;
  const full = renderer.getPixelRatio(), S = window.QB_STEADY = { level: 0, full, ms: 0, log: [] };
  let gaps = [], last = 0, from = 0, hold = 0, before = 0, smoothFor = 0, wait = 20000;
  const set = (l, why) => { S.level = l; S.log.push([Math.round(performance.now() / 1000), l, why, Math.round(S.ms * 10) / 10]); if (S.log.length > 40) S.log.shift(); renderer.setPixelRatio(full * LEVELS[l]); postResize(); try { sessionStorage.setItem('qb-steady', l); } catch (e) { } from = performance.now() + SETTLE; gaps = []; };
  try { const l = +sessionStorage.getItem('qb-steady') || 0; if (l > 0 && l < LEVELS.length) set(l, 'as it was'); } catch (e) { }
  function look(now) {
    requestAnimationFrame(look);
    const gap = now - last; last = now;
    if (G.phase !== 'play' || G.paused || G.panelOpen || G.levelLoading || (G.playT || 0) < 3 || document.hidden || gap > 400) { gaps = []; from = now + SETTLE; return; } // loading, menus and the odd long stop say nothing about the picture
    if (now < from) return; gaps.push(gap); if (now - from < WINDOW || gaps.length < 12) return;
    const s = gaps.slice().sort((a, b) => a - b), ms = S.ms = s[s.length >> 1], span = now - from; gaps = []; from = now;
    if (ms > SLOW) { smoothFor = 0;
      if (now < hold) return;
      if (S.level === 0) before = ms;
      if (S.level < LEVELS.length - 1) set(S.level + 1, 'slow');
      else if (before && ms > before * .92) { hold = now + 300000; set(0, 'no help'); }
    } else if (S.level > 0 && ms < SMOOTH) { smoothFor += span; if (smoothFor > wait) { smoothFor = 0; wait = Math.min(240000, wait * 2); set(S.level - 1, 'smooth'); } }
    else smoothFor = 0;
  }
  requestAnimationFrame(look);
}
