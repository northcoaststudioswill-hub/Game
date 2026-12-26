// Event-timed fighter: state is derived from absolute timestamps, so tick size can't change results.
const MAX = 100, REGEN = 30, REGEN_DELAY = 0.6, BUFFER = 0.25, EPS = 1e-7;
const ACTIONS = {
  attack: { cost: 25, dur: 0.5 },
  roll: { cost: 20, dur: 0.6, iFrom: 0.05, iTo: 0.35 },
};

export function createFighter() {
  let now = 0;
  let state = 'idle';
  let startedAt = 0;
  let base = MAX;      // stamina at the moment regen (re)starts
  let regenAt = 0;     // absolute time regen begins
  let buffered = null; // { action, at }

  const staminaAt = (t) => Math.min(MAX, base + REGEN * Math.max(0, t - regenAt));

  function tryStart(action, t) {
    const s = staminaAt(t);
    if (s <= EPS) return; // exhausted: the press is lost
    const a = ACTIONS[action];
    base = s - a.cost;
    startedAt = t;
    regenAt = t + Math.max(REGEN_DELAY, a.dur);
    state = action;
  }

  return {
    press(action) {
      if (!Object.hasOwn(ACTIONS, action)) return;
      if (state === 'idle') tryStart(action, now);
      else buffered = { action, at: now };
    },
    tick(dt) {
      if (!(dt > 0)) return;
      now += dt;
      while (state !== 'idle') {
        const end = startedAt + ACTIONS[state].dur;
        if (now < end - EPS) break;
        state = 'idle';
        const b = buffered;
        buffered = null;
        // Chain from the exact end time, not from the tick boundary.
        if (b && end - b.at <= BUFFER + EPS) tryStart(b.action, end);
      }
    },
    isInvulnerable() {
      if (state !== 'roll') return false;
      const t = now - startedAt;
      return t >= ACTIONS.roll.iFrom - EPS && t < ACTIONS.roll.iTo - EPS;
    },
    get stamina() { return staminaAt(now); },
    get state() { return state; },
  };
}
