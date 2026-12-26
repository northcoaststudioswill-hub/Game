// Time is kept in integer nanoseconds so boundaries are exact at any tick size.
const NS = 1e9;
const MAX = 100, REGEN = 30, REGEN_DELAY = 0.6 * NS, BUFFER = 0.25 * NS;
const ACTIONS = {
  attack: { cost: 25, dur: 0.5 * NS },
  roll: { cost: 20, dur: 0.6 * NS },
};
const IFRAME_START = 0.05 * NS, IFRAME_END = 0.35 * NS;

export function createFighter() {
  let sum = 0, carry = 0;      // compensated (Kahan) sum of raw seconds
  let now = 0;                 // ns
  let state = 'idle';
  let start = 0, end = 0;      // ns, current action
  let base = MAX, regenAt = 0; // stamina at last start, and when it begins to refill
  let buffered = null;         // { action, at }

  const staminaAt = (t) => Math.min(MAX, base + (REGEN * Math.max(0, t - regenAt)) / NS);

  function tryStart(action, t) {
    const s = staminaAt(t);
    if (s <= 0) return;
    const a = ACTIONS[action];
    base = s - a.cost;
    state = action;
    start = t;
    end = t + a.dur;
    regenAt = Math.max(end, t + REGEN_DELAY);
  }

  return {
    press(action) {
      if (!Object.hasOwn(ACTIONS, action)) return;
      if (state === 'idle') tryStart(action, now);
      else buffered = { action, at: now };
    },
    tick(dt) {
      if (!(dt > 0) || !Number.isFinite(dt)) return;
      const y = dt - carry, next = sum + y;
      carry = next - sum - y;
      sum = next;
      now = Math.round(sum * NS);
      while (state !== 'idle' && now >= end) {
        const t = end, b = buffered;
        state = 'idle';
        buffered = null;
        if (b && t - b.at <= BUFFER) tryStart(b.action, t);
      }
    },
    isInvulnerable() {
      const t = now - start;
      return state === 'roll' && t >= IFRAME_START && t < IFRAME_END;
    },
    get stamina() { return staminaAt(now); },
    get state() { return state; },
  };
}
