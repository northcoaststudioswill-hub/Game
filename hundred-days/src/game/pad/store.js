/**
 * What the player has chosen about their hands, in `lhd-pad`. Some of it is about them (camera, vibration, keys), some about
 * the controller in front of them (layout, dead zones, how it is wired), which is kept for each controller by name.
 * Anything missing, old or damaged falls back to the ordinary value: a bad save can't take a button away.
 */
import { IDS, KEYS, LAYOUTS } from './actions.js';
const KEY = 'lhd-pad';
const num = (x, a, b, d) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d), one = (x, l, d) => (l.includes(x) ? x : d);
export const STICK = { left: { inner: 0.16, outer: 0.98, curve: 1.2 }, right: { inner: 0.14, outer: 0.98, curve: 1.7 } };
export const TRIGGER = 0.3;
/** Held, or pressed once and pressed again? */
export const ONCE = { run: 'Run', guard: 'Guard', act: 'Long presses' };
export const VIB = { steps: 'Steps and climbs', fights: 'Fights', city: 'The city', ui: 'Menus' };

/** Sixteen buttons, sixteen actions, each once. */
export const whole = (b) => Array.isArray(b) && b.length === IDS.length && IDS.every((id) => b.includes(id));
export const profile = (o = {}) => {
  const layout = LAYOUTS[o.layout] ? o.layout : whole(o.binds) ? 'own' : 'standard', L = LAYOUTS[layout];
  const s = (k) => ({ inner: num(o[k]?.inner, 0, 0.6, STICK[k].inner), outer: num(o[k]?.outer, 0.62, 1, STICK[k].outer), curve: num(o[k]?.curve, 0.6, 3, STICK[k].curve) });
  return { layout, binds: [...(L ? L.binds : o.binds)], swap: L ? L.swap : !!o.swap, left: s('left'), right: s('right'), own: whole(o.own?.binds) ? { binds: [...o.own.binds], swap: !!o.own.swap } : layout === 'own' ? { binds: [...o.binds], swap: !!o.swap } : null, trigger: num(o.trigger, 0.05, 0.9, TRIGGER), wiring: o.wiring && Array.isArray(o.wiring.b) && Array.isArray(o.wiring.a) ? o.wiring : null };
};
export function load() {
  let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { /* */ }
  const old = o.v === 2 ? 1 : num(o.sensitivity, 0.2, 3, 1); // up to C.0 there was one speed for both ways
  const s = { v: 2, invertX: !!o.invertX, invertY: !!o.invertY, lookX: num(o.lookX, 0.2, 3, old), lookY: num(o.lookY, 0.2, 3, old), rumble: o.rumble !== false, vib: {}, assist: one(o.assist, ['off', 'some', 'lots'], 'some'), lock: one(o.lock, ['off', 'some', 'lots'], 'some'), keys: {}, devices: {}, last: typeof o.last === 'string' ? o.last : '' };
  s.once = {}; for (const k in ONCE) s.once[k] = o.once?.[k] === true;
  for (const k in VIB) s.vib[k] = num(o.vib?.[k], 0, 1.5, 1);
  for (const k of KEYS) { const v = o.keys?.[k.id]; if (Array.isArray(v) && v.length && v.every((c) => typeof c === 'string')) s.keys[k.id] = v.slice(0, 3); }
  for (const [id, d] of Object.entries(o.devices || {}).slice(-12)) if (d && typeof d === 'object') s.devices[id] = profile(d);
  return s;
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }

/** One controller, however it is plugged in today. Browsers write its name differently. */
export function nameOf(gp) { const id = String(gp?.id || 'pad'), m = id.match(/([0-9a-f]{4})[^0-9a-f]+(?:product:?\s*)?([0-9a-f]{4})/i); return m && /vendor|^[0-9a-f]{4}-/i.test(id) ? `${m[1]}-${m[2]}`.toLowerCase() : id.replace(/\(.*?\)/g, '').trim().toLowerCase().slice(0, 40) || 'pad'; }
export const title = (gp) => String(gp?.id || '').replace(/\((?:standard gamepad|vendor)[^)]*\)?/gi, '').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').replace(/\s+/g, ' ').trim() || 'A controller';
