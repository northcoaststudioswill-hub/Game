/** Interface preferences, saved apart from the game: text size, speech, motion, HUD. */
const KEY = 'lhd-ui';
export const prefs = { text: 'normal', speech: 'typed', motion: 'auto', hud: 'quiet' };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* */ }

const sys = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => prefs.motion === 'reduced' || (prefs.motion === 'auto' && sys.matches);
const SCALE = { small: 0.84, normal: 1, large: 1.15, largest: 1.32 };

/** One rem for the whole interface: 20 px at 1080p, and it grows with the screen, so a 4K television reads like any other.
 * The smallest words are 1.2 rem, which is 24 px at 1080p: to be read from a sofa. */
export function applyPrefs() {
  const w = innerWidth, h = innerHeight, base = w < h ? Math.max(12, Math.min(w / 31, 26)) : Math.max(h < 560 ? 12.5 : 13, Math.min(h / 54, w / 90, 60));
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
