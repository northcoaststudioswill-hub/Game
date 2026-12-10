// Wildborough brand marks: an enamel-pin crest (valley, spire, rising sun) with a brass rim, and the
// ribbon wordmark used on the title screen. Pure SVG strings so the HUD, device and favicon can share them.
let uid = 0;
/** The round crest on its own (device header, loading, favicon). */
export function crest(size = 64) {
  const k = 'c' + (uid++);
  return `<svg class="crest" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
  <defs>
    <linearGradient id="${k}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E3A6"/><stop offset=".45" stop-color="#C79A48"/><stop offset=".7" stop-color="#F1D78F"/><stop offset="1" stop-color="#9C7330"/></linearGradient>
    <linearGradient id="${k}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7C873"/><stop offset=".55" stop-color="#EE9C6A"/><stop offset="1" stop-color="#D46A4C"/></linearGradient>
    <clipPath id="${k}c"><circle cx="50" cy="50" r="40"/></clipPath>
  </defs>
  <circle cx="50" cy="50" r="48" fill="url(#${k}b)"/>
  <circle cx="50" cy="50" r="43" fill="#1E2B45"/>
  <g clip-path="url(#${k}c)">
    <rect x="0" y="0" width="100" height="100" fill="url(#${k}s)"/>
    <circle cx="50" cy="58" r="15" fill="#FBEBC0"/>
    <path d="M0 70 Q20 50 38 62 T72 56 T100 62 V100 H0Z" fill="#789C65"/>
    <path d="M0 78 Q26 64 52 74 T100 72 V100 H0Z" fill="#387D78"/>
    <path d="M60 74 V50 L64 38 L68 50 V74Z" fill="#F6EEDC"/><path d="M60 50 L64 38 L68 50Z" fill="#344B68"/>
    <rect x="62.6" y="55" width="2.8" height="4.5" rx="1.4" fill="#344B68"/>
    <path d="M0 86 Q50 78 100 86 V100 H0Z" fill="#26374F"/>
    <path d="M14 92 Q50 84 86 92" stroke="#E8B84B" stroke-width="1.6" fill="none" stroke-dasharray="4 3"/>
  </g>
  <circle cx="50" cy="50" r="40" fill="none" stroke="#F6EEDC" stroke-width="1.2" opacity=".55"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return `<circle cx="${(50 + Math.cos(a) * 45.5).toFixed(1)}" cy="${(50 + Math.sin(a) * 45.5).toFixed(1)}" r="1.5" fill="#7A5520" opacity=".7"/>`; }).join('')}
  <path d="M30 22 Q50 12 70 22" stroke="#FFF6DD" stroke-width="2.5" fill="none" opacity=".35" stroke-linecap="round"/>
</svg>`;
}
/** Crest + ribbon wordmark + tagline (title screen). */
export function logo() {
  const k = 'l' + (uid++);
  return `<div class="brand">${crest(132)}
  <svg class="ribbon" viewBox="0 0 720 150" aria-label="Wildborough">
    <defs>
      <linearGradient id="${k}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E4266"/><stop offset="1" stop-color="#1B2740"/></linearGradient>
      <linearGradient id="${k}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".55" stop-color="#F2D27E"/><stop offset="1" stop-color="#C89443"/></linearGradient>
      <linearGradient id="${k}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B7503A"/><stop offset="1" stop-color="#8E3A2A"/></linearGradient>
    </defs>
    <path d="M18 58 L92 58 L92 132 L18 132 L44 95Z" fill="url(#${k}e)"/><path d="M702 58 L628 58 L628 132 L702 132 L676 95Z" fill="url(#${k}e)"/>
    <path d="M92 120 L110 132 L92 132Z M628 120 L610 132 L628 132Z" fill="#5E261B"/>
    <path d="M80 40 Q360 4 640 40 L640 120 Q360 84 80 120Z" fill="url(#${k}r)" stroke="#E2BE6A" stroke-width="4"/>
    <path d="M90 50 Q360 16 630 50" stroke="#E2BE6A" stroke-width="1.5" fill="none" opacity=".6"/>
    <path d="M90 110 Q360 76 630 110" stroke="#E2BE6A" stroke-width="1.5" fill="none" opacity=".6"/>
    <path id="${k}p" d="M96 97 Q360 61 624 97" fill="none"/>
    <text font-family="Iowan Old Style, Palatino Linotype, Palatino, Book Antiqua, Georgia, serif" font-weight="700" font-size="54" letter-spacing="4" textLength="500" lengthAdjust="spacingAndGlyphs" fill="url(#${k}g)" stroke="#5A3D14" stroke-width="1.2" paint-order="stroke" text-anchor="middle"><textPath href="#${k}p" startOffset="50%">WILDBOROUGH</textPath></text>
  </svg>
  <p class="tagline"><i></i>Two lives · One waking valley<i></i></p>
</div>`;
}
/** Favicon (data URL of the crest). */
export function favicon() {
  const l = document.querySelector('link[rel=icon]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon' }));
  l.href = 'data:image/svg+xml,' + encodeURIComponent(crest(64).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
}
