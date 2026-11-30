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

