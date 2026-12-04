// HOLLOWKIN identity: the emblem and the wordmark, drawn in code so the single-file build needs
// no image or font downloads.
//
// Emblem: a carved hexagonal chamber (the hollow), a six-legged kin seen from above inside it,
// nine beads around the rim that light in turn (the Signal's nine-beat pulse), and the violet
// Signal point at the crown.
// Wordmark: an engraved serif with the two O's drawn as linked rings — amber for the body,
// teal for the chorus.

const hexPath = (r, cx = 50, cy = 50) => {
  const p = [];
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i - Math.PI / 2; p.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`); }
  return `M${p.join('L')}Z`;
};

let EM_N = 0;
export function emblem({ size = 64, pulse = true, cls = '' } = {}) {
  const u = 'em' + (++EM_N); // unique gradient ids: a hidden copy must not own the shared ones
  // nine beads on a circle, starting at the crown
  const beads = Array.from({ length: 9 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 9 - Math.PI / 2;
    const x = 50 + 46 * Math.cos(a), y = 50 + 46 * Math.sin(a);
    return `<circle class="bead" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${i === 0 ? 2.6 : 1.7}" style="animation-delay:${i}s"/>`;
  }).join('');
  // the kin: thorax and abdomen, six legs bent at the knee, two sensory stalks
  const legs = [[-1, -9], [-1, 0], [-1, 9], [1, -9], [1, 0], [1, 9]].map(([s, y]) => {
    const kx = 50 + s * 13, ky = 50 + y * 1.05 - 4, fx = 50 + s * 19, fy = 50 + y * 1.5 + (y < 0 ? -2 : y > 0 ? 6 : 3);
    return `<path d="M${50 + s * 4},${50 + y * 0.5} L${kx},${ky} L${fx},${fy}"/>`;
  }).join('');
  return `<svg class="emblem ${pulse ? 'pulse' : ''} ${cls}" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
    <defs>
      <radialGradient id="${u}c" cx="50%" cy="46%" r="55%"><stop offset="0" stop-color="#3a1d14"/><stop offset="1" stop-color="#120a08"/></radialGradient>
      <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd2a0"/><stop offset="1" stop-color="#b0612a"/></linearGradient>
    </defs>
    <g class="beads">${beads}</g>
    <path d="${hexPath(37)}" fill="url(#${u}c)" stroke="url(#${u}r)" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="${hexPath(31)}" fill="none" stroke="rgba(255,179,107,.22)" stroke-width="0.8"/>
    <g class="kin" fill="none" stroke="#ffcf9e" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${legs}
      <path d="M47,37 Q44,30 41,28 M53,37 Q56,30 59,28" stroke-width="1.4"/>
    </g>
    <ellipse cx="50" cy="44" rx="5.2" ry="6.4" fill="#ffcf9e"/>
    <ellipse class="sac" cx="50" cy="58" rx="7" ry="9" fill="#6fe6ee" fill-opacity=".85"/>
    <circle class="sig" cx="50" cy="13" r="3.4" fill="#b585ff"/>
  </svg>`;
}

export function wordmark(cls = '') {
  return `<div class="wordmark ${cls}" role="img" aria-label="Hollowkin"><span>H</span><i class="ring r1"></i><span>LL</span><i class="ring r2"></i><span>WKIN</span></div>`;
}

// favicon / home-screen icon (data URI of a static emblem)
export function iconDataURI() {
  const svg = emblem({ size: 128, pulse: false }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/class="[^"]*"/g, '');
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#0d0807"/>${svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`);
}

export const TAGLINE = 'A civilization, lived from the inside.';
export const VERSION = 'v0.7';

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
  }
  const fav = document.getElementById('favicon'); if (fav) fav.href = iconDataURI();
  const lore = document.getElementById('load-lore');
  if (lore && !lore.dataset.on) {
    lore.dataset.on = 1; let i = Math.floor(Math.random() * LORE.length);
    const next = () => { lore.classList.remove('show'); setTimeout(() => { lore.textContent = LORE[i++ % LORE.length]; lore.classList.add('show'); }, 400); };
    next(); lore._t = setInterval(next, 4200);
  }
}
