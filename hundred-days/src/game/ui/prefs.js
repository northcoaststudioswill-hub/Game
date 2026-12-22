/** Interface preferences, saved apart from the game: text size, speech, motion, HUD. */
const KEY = 'lhd-ui';
export const prefs = { text: 'normal', speech: 'typed', motion: 'auto', hud: 'quiet' };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* */ }

const sys = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => prefs.motion === 'reduced' || (prefs.motion === 'auto' && sys.matches);
const SCALE = { normal: 1, large: 1.18, largest: 1.38 };

/** One rem for the whole interface: grows with the screen, so a 4K television reads like a monitor. */
export function applyPrefs() {
  const w = innerWidth, h = innerHeight, base = w < h ? Math.max(15, Math.min(w / 25, 26)) : Math.max(h < 560 ? 13 : 14.5, Math.min(h / 63, w / 92, 44));
  const el = document.documentElement;
  el.style.fontSize = `${(base * (SCALE[prefs.text] || 1)).toFixed(2)}px`;
  el.classList.toggle('calm', calm());
}
export function setPref(k, v) {
  prefs[k] = v;
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* */ }
  applyPrefs();
}
addEventListener('resize', applyPrefs);
sys.addEventListener?.('change', applyPrefs);
applyPrefs();
