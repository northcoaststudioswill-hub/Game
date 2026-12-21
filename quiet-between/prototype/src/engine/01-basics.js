// ---------------------------------------------------------------- basics
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const COARSE = matchMedia('(pointer: coarse)').matches;
if (COARSE) document.documentElement.classList.add('coarse');
if (COARSE) $('ctl').textContent = 'Left thumb moves · SPRINT toggles (run at low cover to vault) · drag right side to look · hold STRIKE for heavy · DODGE while moving rolls · II pauses';
const QS = new URLSearchParams(location.search);
// Crash guard. Phones (iPhone above all) kill a page that runs out of graphics memory and reload it. A flag is set as
// each page starts and cleared once it has run 20 s; if a page starts and finds the flag still set, the last one died,
// so this one comes up in safe mode: low graphics, no anime model. ?safe forces it.
const QB_SAFE = (() => { let s = QS.has('safe'); try { if (sessionStorage.getItem('qb-boot') === '1') s = true; sessionStorage.setItem('qb-boot', '1'); } catch (e) { } return s; })();
setTimeout(() => { try { sessionStorage.removeItem('qb-boot'); } catch (e) { } }, 20000);
// leaving on purpose (a chapter pick, a reload, travel) isn't a crash: a page the phone kills never gets pagehide
addEventListener('pagehide', () => { if (!QB_FORCE_SAFE) try { sessionStorage.removeItem('qb-boot'); } catch (e) { } });
let QB_FORCE_SAFE = false;
// iOS throws away pages it isn't showing. That isn't a crash either: the flag comes down while the game is out of sight.
addEventListener('visibilitychange', () => { try { if (document.hidden) { if (!QB_FORCE_SAFE) sessionStorage.removeItem('qb-boot'); } else if (performance.now() < 20000) sessionStorage.setItem('qb-boot', '1'); } catch (e) { } });
// Any script error shows on screen instead of a silent freeze, with a way back in safe mode.
{ let shown = 0; const report = (msg) => { if (shown++ > 2) return; let b = $('qbErr'); if (!b) { b = document.createElement('div'); b.id = 'qbErr'; b.setAttribute('role', 'alert');
    b.innerHTML = '<b>Something broke.</b><p></p><button type="button">Reload in safe mode</button>'; document.body.appendChild(b);
    b.querySelector('button').onclick = () => { QB_FORCE_SAFE = true; try { sessionStorage.setItem('qb-boot', '1'); } catch (e) { } location.reload(); }; }
    b.querySelector('p').textContent = String(msg).slice(0, 300); };
  addEventListener('error', e => report(e.message || 'error'));
  addEventListener('unhandledrejection', e => report((e.reason && (e.reason.message || e.reason)) || 'error'));
  if (QB_SAFE) addEventListener('load', () => setTimeout(() => { const n = document.createElement('div'); n.id = 'qbSafe'; n.textContent = 'Safe mode: low graphics, so the last crash doesn’t repeat. Settings can raise it.'; document.body.appendChild(n); setTimeout(() => n.remove(), 7000); }, 500)); }

