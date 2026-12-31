/* The only file that may read a real clock (a test greps for Date and performance.now elsewhere).
   Sixty fixed steps a second. Drawing happens whenever the screen asks, part way between two steps (alpha). */
export const DT = 1 / 60, MAX_CATCH_UP = 5;
export const wall = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
export function makeLoop({ fixed, frame, onFrameTime }) {
  let acc = 0, last = 0, raf = 0;
  const loop = {
    manual: false, steps: 0, running: false, speed: 1, /* a slower fight: fewer steps for each second that passes, so everybody in it slows together */
    /* real seconds have passed: run the steps they are worth, then draw once */
    advance(real) {
      acc += Math.min(real, MAX_CATCH_UP * DT) * loop.speed; let n = 0;
      while (acc >= DT && n < MAX_CATCH_UP) { fixed(DT); acc -= DT; n++; loop.steps++; }
      frame(acc / DT, real);
    },
    /* tests: exactly this many seconds of game, no real time, then one drawing unless told not to */
    step(seconds, draw = true) { const n = Math.max(1, Math.round(seconds / DT)); for (let i = 0; i < n; i++) { fixed(DT); loop.steps++; } acc = 0; if (draw) frame(1, n * DT); return n; },
    start() {
      if (loop.running) return; loop.running = true; last = wall();
      const tick = () => { raf = requestAnimationFrame(tick); const now = wall(), real = (now - last) / 1000; last = now; if (loop.manual) return; onFrameTime(real * 1000); loop.advance(real); };
      raf = requestAnimationFrame(tick);
    },
    stop() { cancelAnimationFrame(raf); loop.running = false; }
  };
  return loop;
}
