// Time is absolute and stamina is computed in closed form, so tick size cannot change results.
const ACTIONS = {
  attack: { cost: 25, duration: 0.5 },
  roll: { cost: 20, duration: 0.6 },
};
const MAX_STAMINA = 100;
const REGEN_PER_SEC = 30;
const REGEN_DELAY = 0.6; // from the START of the last action
const BUFFER_WINDOW = 0.25;
const IFRAME_START = 0.05;
const IFRAME_END = 0.35;
const EPS = 1e-9; // seconds: absorbs float drift on exact boundaries
const STAMINA_EPS = 1e-7;

export function createFighter() {
  let now = 0;
  let state = 'idle';
  let startedAt = 0;
  let endsAt = 0;
  let buffered = null; // { action, at }
  let base = MAX_STAMINA; // stamina right after the last action's cost
  let regenFrom = 0;

  const stamina = () =>
    Math.min(MAX_STAMINA, base + REGEN_PER_SEC * Math.max(0, now - regenFrom));

  function tryStart(action) {
    const current = stamina();
    if (current <= STAMINA_EPS) return;
    const { cost, duration } = ACTIONS[action];
    base = current - cost;
    state = action;
    startedAt = now;
    endsAt = now + duration;
    // No regen while acting, even if an action outlasts the delay.
    regenFrom = now + Math.max(REGEN_DELAY, duration);
  }

  return {
    press(action) {
      if (!Object.hasOwn(ACTIONS, action)) return;
      if (state === 'idle') tryStart(action);
      else buffered = { action, at: now };
    },

    tick(dt) {
      if (!(dt > 0)) return;
      let target = now + dt;
      while (state !== 'idle' && endsAt <= target + EPS) {
        now = endsAt;
        target = Math.max(target, now);
        state = 'idle';
        const queued = buffered;
        buffered = null;
        if (queued && now - queued.at <= BUFFER_WINDOW + EPS) tryStart(queued.action);
      }
      now = target;
    },

    isInvulnerable() {
      const t = now - startedAt;
      return state === 'roll' && t >= IFRAME_START - EPS && t < IFRAME_END - EPS;
    },

    get stamina() { return stamina(); },
    get state() { return state; },
  };
}
