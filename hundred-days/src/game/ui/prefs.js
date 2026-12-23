/** Interface preferences, saved apart from the game: text size, speech, motion, HUD. */
const KEY = 'lhd-ui';
export const prefs = { text: 'normal', speech: 'typed', motion: 'auto', hud: 'quiet' };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* */ }

const sys = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => prefs.motion === 'reduced' || (prefs.motion === 'auto' && sys.matches);
const SCALE = { small: 0.84, normal: 1, large: 1.15, largest: 1.32 };

/** One rem is ten of the pixels the screens were drawn in (docs/LOOK.md): 10 px on a phone, a little more on a tablet or a
 * laptop, and 17 on a 1080p television in front of a sofa, which is what a controller means. */
export function applyPrefs() {
  const w = innerWidth, h = innerHeight, s = Math.min(w, h), sofa = document.body?.classList.contains('pad');
  const base = s < 560 ? Math.max(9.2, Math.min(s / 39, 11)) : Math.max(11, Math.min(s / (sofa ? 63.5 : 77), w / 90, 60));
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
