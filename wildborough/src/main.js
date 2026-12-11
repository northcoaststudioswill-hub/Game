// Entry point: routes to the game, the asset gallery (?mode=gallery) or the animation inspector (?mode=anim).
import { crest } from './ui/brand.js';
import { setupInstall } from './ui/install.js';
setupInstall();
const mode = new URLSearchParams(location.search).get('mode') || { '#gallery': 'gallery', '#anim': 'anim' }[location.hash];
const canvas = document.getElementById('view');
const ui = document.getElementById('ui');
// boot screen: the crest and a progress shimmer while the valley is generated (the title screen fades it out)
const boot = document.createElement('div'); boot.className = 'boot';
boot.innerHTML = `${crest(120)}<b>WILDBOROUGH</b><span>Firing the kiln…</span><i></i>`;
document.body.appendChild(boot);
window.WB_BOOT_DONE = () => { boot.classList.add('out'); setTimeout(() => boot.remove(), 700); };
const lines = ['Firing the kiln…', 'Glazing the rooftops…', 'Polishing the brass…', 'Waking the valley…', 'Planting the meadows…'];
let li = 0; const tick = setInterval(() => { if (!boot.isConnected) return clearInterval(tick); boot.querySelector('span').textContent = lines[++li % lines.length]; }, 700);
if (mode === 'gallery') import('./tools/gallery.js').then((m) => { m.startGallery(canvas, ui); window.WB_BOOT_DONE(); });
else if (mode === 'anim') import('./tools/inspector.js').then((m) => { m.startInspector(canvas, ui); window.WB_BOOT_DONE(); });
else import('./game/game.js').then((m) => m.startGame(canvas, ui));
