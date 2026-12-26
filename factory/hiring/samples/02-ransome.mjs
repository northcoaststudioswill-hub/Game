// One clock `t` = seconds since the last action started. Everything derives from it,
// so nothing accumulates per tick and tick size cannot matter.
const MOVES = { attack: { cost: 25, dur: 0.5 }, roll: { cost: 20, dur: 0.6 } };
const MAX = 100, REGEN = 30, REGEN_DELAY = 0.6, BUFFER = 0.25, IFRAME_ON = 0.05, IFRAME_OFF = 0.35;
const EPS = 1e-9; // absorbs float drift when many small ticks sum to a boundary

export function createFighter() {
  let state = 'idle';
  let t = REGEN_DELAY;
  let base = MAX;      // stamina just after the last action's cost was paid
  let buffered = null; // { action, at } with `at` on the same clock as t

  const stamina = () => {
    const s = Math.min(MAX, base + REGEN * Math.max(0, t - REGEN_DELAY));
    return Math.round(s * 1e9) / 1e9 + 0;
  };
  // `elapsed`: time already spent in the action when it starts mid-tick
  const start = (action, elapsed) => {
    const s = stamina();
    if (s <= 0) return false;
    base = s - MOVES[action].cost;
    state = action;
    t = elapsed;
    return true;
  };

  return {
    press(action) {
      if (!Object.hasOwn(MOVES, action)) return;
      if (state === 'idle') start(action, 0);
      else buffered = { action, at: t };
    },
    tick(dt) {
      if (!(dt > 0)) return;
      t += dt;
      while (state !== 'idle' && t >= MOVES[state].dur - EPS) {
        const { dur } = MOVES[state];
        const now = t, b = buffered;
        state = 'idle';
        buffered = null;
        if (b && dur - b.at <= BUFFER + EPS) {
          t = dur; // evaluate stamina at the moment of becoming idle
          if (!start(b.action, Math.max(0, now - dur))) t = now;
        }
      }
    },
    isInvulnerable: () => state === 'roll' && t >= IFRAME_ON - EPS && t < IFRAME_OFF - EPS,
    get stamina() { return stamina(); },
    get state() { return state; },
  };
}
