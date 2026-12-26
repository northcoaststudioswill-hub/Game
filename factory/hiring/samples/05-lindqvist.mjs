// Fighter as a pure function of `t`, the time since the last action started.
// Nothing is integrated per frame, so results cannot depend on tick size.
const MAX = 100, REGEN = 30, REGEN_DELAY = 0.6, BUFFER = 0.25;
const EPS = 1e-9; // absorbs float drift from summing many small ticks
const ACTIONS = {
  attack: { cost: 25, dur: 0.5 },
  roll: { cost: 20, dur: 0.6, iFrom: 0.05, iTo: 0.35 },
};

export function createFighter() {
  let state = 'idle';
  let t = 0;           // seconds since last action started
  let base = MAX;      // stamina right after that action's cost
  let buffered = null; // { action, at } with `at` on the same clock as t

  const stamina = () => {
    const s = Math.min(MAX, base + REGEN * Math.max(0, t - REGEN_DELAY));
    return Math.abs(s) < 1e-7 ? 0 : s;
  };

  // Starts `action`, which began `elapsed` seconds ago, if stamina allows.
  const start = (action, elapsed) => {
    const s = stamina();
    if (s <= 0) return;
    base = s - ACTIONS[action].cost;
    state = action;
    t = elapsed;
  };

  return {
    press(action) {
      if (!Object.hasOwn(ACTIONS, action)) return;
      if (state === 'idle') start(action, 0);
      else buffered = { action, at: t };
    },
    tick(dt) {
      if (!(dt > 0)) return;
      t += dt;
      while (state !== 'idle' && t >= ACTIONS[state].dur - EPS) {
        const { dur } = ACTIONS[state];
        const total = t, next = buffered;
        state = 'idle';
        buffered = null;
        if (next && dur - next.at <= BUFFER + EPS) {
          t = dur; // judge stamina at the moment of becoming idle
          start(next.action, Math.max(0, total - dur));
          if (state === 'idle') t = total; // too tired: input is dropped
        }
      }
    },
    isInvulnerable() {
      const { iFrom, iTo } = ACTIONS.roll;
      return state === 'roll' && t >= iFrom - EPS && t < iTo - EPS;
    },
    get stamina() { return stamina(); },
    get state() { return state; },
  };
}
