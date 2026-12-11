// Installing Wildborough as an app: a web-app manifest and home-screen icons are generated at start-up from the
// crest, so the page can be added to a phone's home screen or installed on a computer and opened like any app.
// Where the browser offers it, the install prompt is kept for a menu button; otherwise we explain the steps.
import { crest } from './brand.js';

let deferred = null;
export function setupInstall() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { deferred = null; });
  const svg = 'data:image/svg+xml,' + encodeURIComponent(crest(256).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  const img = new Image();
  img.onload = () => {
    const icon = (n, pad) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#1B2740'; x.fillRect(0, 0, n, n); const m = n * pad; x.drawImage(img, m, m, n - m * 2, n - m * 2); return c.toDataURL('image/png'); };
    try {
      const i192 = icon(192, 0.12), i512 = icon(512, 0.12), i180 = icon(180, 0.1);
      const link = (rel, href, extra = {}) => { const l = document.createElement('link'); l.rel = rel; l.href = href; Object.assign(l, extra); document.head.appendChild(l); };
      link('apple-touch-icon', i180);
      const start = location.href.split('#')[0];
      const man = { name: 'Wildborough', short_name: 'Wildborough', description: 'A cosy co-op adventure in the Enamel Frontier.', start_url: start, scope: start.replace(/[^/]*$/, ''), display: 'standalone', orientation: 'any', background_color: '#1B2740', theme_color: '#1B2740',
        icons: [{ src: i192, sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: i512, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] };
      link('manifest', 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(man)));
    } catch (e) { /* icons are a nicety; never block the game */ }
  };
  img.src = svg;
  for (const [n, c] of [['apple-mobile-web-app-title', 'Wildborough'], ['apple-mobile-web-app-status-bar-style', 'black-translucent'], ['mobile-web-app-capable', 'yes'], ['application-name', 'Wildborough']]) {
    if (!document.querySelector(`meta[name="${n}"]`)) { const m = document.createElement('meta'); m.name = n; m.content = c; document.head.appendChild(m); }
  }
}
export const installed = () => window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
export const canPrompt = () => !!deferred;
export async function promptInstall() { if (!deferred) return false; deferred.prompt(); try { await deferred.userChoice; } catch (e) { /* dismissed */ } deferred = null; return true; }
/** Plain-language steps for this device. */
export function installSteps() {
  const ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  if (installed()) return 'Wildborough is already installed on this device – open it from your home screen or app list.';
  if (ios) return 'iPhone / iPad: open this page in Safari, tap Share (the square with an arrow), then “Add to Home Screen”. Wildborough gets its own icon and opens full-screen.';
  if (android) return 'Android: open the browser menu (⋮) and choose “Install app” or “Add to Home screen”. Wildborough gets its own icon and opens full-screen.';
  return 'Computer: in Chrome or Edge, use the install icon at the right of the address bar (or menu › “Install Wildborough”). In Safari on a Mac, File › “Add to Dock”. Opening the game from Claude? Use its “Install as app” option.';
}
export const SAVE_TIP = 'Your progress is saved in this browser on this device. To carry it to another phone or computer, open Settings › “Export save code” here, then on the other device start a game and use Settings › “Import save code”.';
