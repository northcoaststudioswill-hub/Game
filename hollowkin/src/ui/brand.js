// HOLLOWKIN identity: the emblem, the wordmark and the interface icons, drawn in code so the
// single-file build needs no image or font downloads.
//
// Emblem: the Hollow, an arched chamber cut into stone, seen from its mouth. A six-legged kin
// (from above, as the chorus sees it) rests inside on the chamber floor. Nine beads ride the arch
// and light in turn, which is the Signal's nine-beat pulse, and the violet Signal point waits
// above the keystone.
// Wordmark: an engraved serif in bone and ember, underlined by the pulse rule: nine beads on a
// hairline, the first one violet, lighting in the same nine-beat rhythm as the emblem.

const ARCH = (r, cx = 50, base = 88, spring = 50) => `M${cx - r},${base} L${cx - r},${spring} A${r},${r} 0 0 1 ${cx + r},${spring} L${cx + r},${base}`;

let EM_N = 0;
export function emblem({ size = 64, pulse = true, cls = '' } = {}) {
  const u = 'em' + (++EM_N); // unique gradient ids: a hidden copy must not own the shared ones
  // nine beads along the arch, crown first, then alternating down both sides
  const order = [0, 1, -1, 2, -2, 3, -3, 4, -4];
  const beads = order.map((k, i) => {
    const a = -Math.PI / 2 + k * (Math.PI / 8.6);
    const x = 50 + 41 * Math.cos(a), y = 50 + 41 * Math.sin(a);
    return `<circle class="bead" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${i === 0 ? 2.4 : 1.6}" style="animation-delay:${i}s"/>`;
  }).join('');
  // the kin: thorax and abdomen, six legs bent at the knee, two sensory stalks
  const legs = [[-1, -9], [-1, 0], [-1, 9], [1, -9], [1, 0], [1, 9]].map(([s, y]) => {
    const kx = 50 + s * 13, ky = 50 + y * 1.05 - 4, fx = 50 + s * 19, fy = 50 + y * 1.5 + (y < 0 ? -2 : y > 0 ? 6 : 3);
    return `<path d="M${50 + s * 4},${50 + y * 0.5} L${kx},${ky} L${fx},${fy}"/>`;
  }).join('');
  return `<svg class="emblem ${pulse ? 'pulse' : ''} ${cls}" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
    <defs>
      <radialGradient id="${u}c" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="#4a2316"/><stop offset=".65" stop-color="#1e0f0b"/><stop offset="1" stop-color="#0e0806"/></radialGradient>
      <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0bc"/><stop offset=".55" stop-color="#e59a55"/><stop offset="1" stop-color="#7a3d1a"/></linearGradient>
    </defs>
    <g class="beads">${beads}</g>
    <path d="${ARCH(33)}Z" fill="url(#${u}c)"/>
    <path d="${ARCH(33)}" fill="none" stroke="url(#${u}r)" stroke-width="3" stroke-linejoin="round"/>
    <path d="${ARCH(27)}" fill="none" stroke="rgba(255,179,107,.24)" stroke-width="0.9"/>
    <path d="M8,88 L92,88" stroke="url(#${u}r)" stroke-width="2.2" stroke-linecap="round"/>
    <g transform="translate(50 63) scale(.78) translate(-50 -50)">
      <g class="kin" fill="none" stroke="#ffd7ad" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${legs}
        <path d="M47,37 Q44,30 41,28 M53,37 Q56,30 59,28" stroke-width="1.6"/>
      </g>
      <ellipse cx="50" cy="44" rx="5.2" ry="6.4" fill="#ffd7ad"/>
      <ellipse class="sac" cx="50" cy="58" rx="7" ry="9" fill="#6fe6ee" fill-opacity=".9"/>
    </g>
    <circle class="sig" cx="50" cy="3.5" r="3.2" fill="#b585ff"/>
  </svg>`;
}

export function wordmark(cls = '') {
  const beads = Array.from({ length: 9 }, (_, i) => `<i style="animation-delay:${i}s"></i>`).join('');
  return `<div class="wordmark ${cls}" role="img" aria-label="Hollowkin"><span class="wm-text">HOLLOWKIN</span><span class="wm-rule" aria-hidden="true">${beads}</span></div>`;
}

// Interface icons: one stroke family (24-unit grid, 1.7 stroke, round caps) so every button,
// need and tool reads as the same hand.
const IC = {
  dig: '<path d="M5 19 L13 11"/><path d="M10 6 C13 3 18 3 21 6 C18 6 15 8 13 11 C11 9 9 8 10 6Z"/><path d="M4 21 l2-2"/>',
  secrete: '<path d="M12 3 C15 8 18 11 18 15 a6 6 0 0 1-12 0 C6 11 9 8 12 3Z"/><path d="M9.5 15.5 a2.6 2.6 0 0 0 2.5 2.5"/>',
  act: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  swap: '<path d="M4 9 h13 l-3.5-3.5"/><path d="M20 15 H7 l3.5 3.5"/>',
  mark: '<path d="M6 21 V4"/><path d="M6 5 h11 l-2.5 3.5 L17 12 H6"/>',
  grow: '<path d="M12 21 V11"/><path d="M12 13 C7 13 5 10 5 6 C9 6 12 8 12 13Z"/><path d="M12 11 C12 7 15 4 19 4 C19 8 16 11 12 11Z"/>',
  colony: '<path d="M12 3 l4 2.3 v4.6 L12 12.2 8 9.9 V5.3Z"/><path d="M8 12.2 l4 2.3 v4.6 L8 21.4 4 19.1 v-4.6Z"/><path d="M16 12.2 l4 2.3 v4.6 l-4 2.3 -4-2.3 v-4.6Z"/>',
  chronicle: '<path d="M5 4 h10 a3 3 0 0 1 3 3 v13 H8 a3 3 0 0 1-3-3Z"/><path d="M5 17 a3 3 0 0 1 3-3 h10"/><path d="M9 8 h5M9 11 h3"/>',
  menu: '<path d="M4 7 h16M4 12 h16M4 17 h10"/>',
  charge: '<path d="M13 3 L6 13 h5 l-1 8 7-10 h-5Z"/>',
  saturation: '<path d="M12 4 C15 8.5 17.5 11.5 17.5 15 a5.5 5.5 0 0 1-11 0 C6.5 11.5 9 8.5 12 4Z"/>',
  coherence: '<circle cx="12" cy="12" r="2"/><path d="M7.5 7.5 a6.4 6.4 0 0 0 0 9M16.5 7.5 a6.4 6.4 0 0 1 0 9M4.6 4.6 a10.4 10.4 0 0 0 0 14.8M19.4 4.6 a10.4 10.4 0 0 1 0 14.8"/>',
  integrity: '<path d="M12 3 L19 6 V11 C19 15.5 16 19 12 21 C8 19 5 15.5 5 11 V6Z"/><path d="M9 11 l3-2 3 2M9 14.5 l3-2 3 2"/>',
  play: '<path d="M8 5 L19 12 L8 19Z"/>',
  exit: '<path d="M14 4 H6 v16 h8"/><path d="M10 12 h10 l-3.5-3.5M20 12 l-3.5 3.5"/>',
  cursor: '<path d="M6 3 V18 l4-3.6 2.8 6.4 2.4-1-2.8-6.3 H18Z"/>',
  tunnel: '<path d="M3.5 20 V12.5 a8.5 8 0 0 1 17 0 V20"/><path d="M8 20 v-6.5 a4 3.8 0 0 1 8 0 V20"/><path d="M2 20 h20"/>',
  maw: '<path d="M3.5 12 h17 a8.5 7.5 0 0 1-17 0Z"/><path d="M6 12 l1.8 2.6 1.8-2.6 1.8 2.6 1.8-2.6 1.8 2.6 1.8-2.6 1.8 2.6"/><path d="M9 8.5 c0-2 2-2 2-4 M14 8.5 c0-2 2-2 2-4"/>',
  cocoon: '<path d="M12 3 C17 5 18 9 18 12 s-1 7-6 9 C7 19 6 15 6 12 s1-7 6-9Z"/><path d="M6.6 9.5 C10 11.5 14 7.5 17.4 9.5 M6.4 14 C10 16 14 12 17.6 14"/>',
  spire: '<path d="M12 3 L15 21 H9Z"/><path d="M10 15 h4 M10.8 9.5 h2.4"/><path d="M5.5 7.5 a7 7 0 0 0 0 8 M18.5 7.5 a7 7 0 0 1 0 8"/>',
  buttress: '<path d="M4 3.5 H20 M4 20.5 H20"/><path d="M8.5 3.5 C11 8 11 16 8.5 20.5 M15.5 3.5 C13 8 13 16 15.5 20.5"/><path d="M10.6 9 l2.8 2 M10.6 13.5 l2.8 2"/>',
  brood: '<circle cx="12" cy="13" r="7.5"/><circle cx="9.8" cy="12" r="2.1"/><circle cx="14.6" cy="15" r="1.6"/><path d="M12 5.5 V2.5"/>',
  cancel: '<circle cx="12" cy="12" r="8.5"/><path d="M9 9 l6 6 M15 9 l-6 6"/>',
  pause: '<path d="M8.5 5 v14 M15.5 5 v14"/>',
  ff: '<path d="M3.5 6 l7.5 6-7.5 6Z M12.5 6 l7.5 6-7.5 6Z"/>',
  fff: '<path d="M1.5 7 l6 5-6 5Z M9 7 l6 5-6 5Z M16.5 7 l6 5-6 5Z"/>',
  back: '<path d="M9 6 L4 11 l5 5"/><path d="M4 11 h10 a5.5 5.5 0 0 1 5.5 5.5 V19"/>',
  close: '<path d="M6.5 6.5 l11 11 M17.5 6.5 l-11 11"/>',
  fold: '<path d="M6 15 l6-6 6 6"/>',
  signal: '<circle cx="12" cy="12" r="2.4"/><path d="M12 3 a9 9 0 0 1 0 18 a9 9 0 0 1 0-18" stroke-dasharray="2.2 3.4"/>',
};
export function icon(name, size = 22) {
  return `<svg class="ic ic-${name}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name] || ''}</svg>`;
}

// favicon / home-screen icon (data URI of a static emblem)
export function iconDataURI() {
  const svg = emblem({ size: 128, pulse: false }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/class="[^"]*"/g, '');
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#0d0807"/>${svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`);
}

export const TAGLINE = 'A civilization, lived from the inside.';
export const VERSION = 'v0.8';

// Fill every [data-brand] slot in the page, and set the favicon. Safe to call again.
const LORE = [
  'The kin eat stone, and the things that grow on stone.',
  'Every kin is born linked to the chorus. Not every kin stays.',
  'The Signal repeats every nine heartbeats. Nobody knows why.',
  'Cut off from the chorus, a kin begins to sound like itself.',
  'The Heartmound fed them while they slept.',
  'Gnawers fed instead of fought sometimes stop biting.',
];
export function applyBrand(root = document) {
  for (const el of root.querySelectorAll('[data-brand]')) {
    const k = el.dataset.brand;
    if (k === 'emblem') el.innerHTML = emblem({ size: +(el.dataset.size || 64), pulse: !el.dataset.still });
    else if (k === 'word') el.innerHTML = wordmark();
    else if (k === 'tagline') el.textContent = TAGLINE;
    else if (k === 'version') el.textContent = 'Hollowkin ' + VERSION;
    else if (k === 'icon') el.innerHTML = icon(el.dataset.icon, +(el.dataset.size || 22));
  }
  const fav = document.getElementById('favicon'); if (fav) fav.href = iconDataURI();
  const lore = document.getElementById('load-lore');
  if (lore && !lore.dataset.on) {
    lore.dataset.on = 1; let i = Math.floor(Math.random() * LORE.length);
    const next = () => { lore.classList.remove('show'); setTimeout(() => { lore.textContent = LORE[i++ % LORE.length]; lore.classList.add('show'); }, 400); };
    next(); lore._t = setInterval(next, 4200);
  }
}
