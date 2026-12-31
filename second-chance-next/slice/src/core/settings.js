/* What the player prefers. Kept apart from saves. If storage refuses, settings simply last until the page closes. */
export const DEFAULTS = {
  tier: 'auto', text: 1, holds: 'hold', invertY: false, invertX: false, mouse: 1, pad: 1, deadzone: 0.12, rumble: 1,
  master: 0.8, music: 0.8, voice: 1, fx: 1, captions: true, motion: 'full', edges: 'off', grain: true, wait: true, mono: false, quiet: false, bright: 1, flash: 'full', fight: 1, plate: 'dark', bind: {}
};
export function makeSettings(bus, raw) {
  const v = { ...DEFAULTS, bind: {} };
  try { const t = raw.read('settings'); if (t) Object.assign(v, JSON.parse(t)); } catch (e) { /* a damaged file means defaults */ }
  return { v, get: k => v[k], set(k, x) { if (!(k in DEFAULTS)) throw new Error('no setting called ' + k); v[k] = x; raw.write('settings', JSON.stringify(v)); bus.emit('settings.change', k, x); } };
}
