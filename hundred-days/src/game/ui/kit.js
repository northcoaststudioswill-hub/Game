/**
 * The pieces every screen is made of (docs/LOOK.md). Nothing else draws an icon, a dial or the winding key.
 *   ic(name, px)            an icon: one weight of line, round ends
 *   dial(px, frac, ticks)   a watch dial of ticks, lit as far as `frac`; setDial(svg, frac) moves it
 *   KEY                     the little winding key that lies beside what is chosen
 */
export const ICONS = {
'hand':'<path d="M9 21v-4.500l-3.600-4.300q-1.200-2 .7-2.500l2.900 2.200V4.600a1.500 1.500 0 0 1 3 0V10V8.700a1.450 1.450 0 0 1 2.900 0V10.500v-.9a1.400 1.400 0 0 1 2.800 0V16l-1.200 5z"/>',
'jump':'<path d="M12 18V6M6.500 11L12 5.500 17.500 11M6 21h12"/>',
'blade':'<path d="M5 19L17.500 6.500M4.500 16l3.500 3.500M17.500 6.500L20 4M15 4.500l4.500 4.500"/>',
'more':'<circle cx="6" cy="12" r="1.300" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.300" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.300" fill="currentColor" stroke="none"/>',
'guard':'<path d="M12 3.500l7 2.500v5.500c0 4.500-3 7.300-7 9-4-1.700-7-4.500-7-9V6z"/>',
'dodge':'<path d="M19 15.500A7.500 7.500 0 1 0 12 19.500M19 15.500l.6-4.600M19 15.500l-4.600-.6"/>',
'bag':'<path d="M4 9h16v10.500H4zM4 9l1.600-4h12.800L20 9M10 9v3.500h4V9"/>',
'arrow':'<path d="M12 4l6 15-6-3.600L6 19z" fill="currentColor" stroke="none"/>',
'map':'<path d="M3.500 6l5.500-2 6 2 5.500-2v14l-5.500 2-6-2-5.500 2zM9 4v14M15 6v14"/>',
'list':'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',
'ppl':'<circle cx="12" cy="8" r="3.600"/><path d="M5 20c.6-4 3.400-6 7-6s6.400 2 7 6"/>',
'lives':'<path d="M4 6h16M8 6c0 6 4 6 4 6h8M12 12c0 6 4 6 4 6h4"/>',
'gear':'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>',
'key':'<circle cx="8.500" cy="7" r="3"/><circle cx="15.500" cy="7" r="3"/><path d="M12 8v13M12 16h3M12 20h3"/>',
'post':'<path d="M3.500 6h17v12h-17zM3.500 6.500L12 13l8.500-6.500"/>',
'next':'<path d="M4.500 9h13.500l-3.500-3.500M19.500 15H6l3.500 3.500"/>',
'post2':'<path d="M4 8.500h16V20H4zM12 8.500V20M4 13.500h16M12 8.500c-4 0-6-1.200-5.500-3.200s4-1 5.500 3.200c1.500-4.200 5-5.200 5.500-3.200s-1.500 3.200-5.500 3.200z"/>',
'bubble':'<path d="M4 6.500h16v10h-8.500L7.500 20v-3.500H4z"/>',
'star':'<path d="M12 4l2.300 5.200 5.700.6-4.300 3.800 1.200 5.600L12 16.300l-4.900 2.900 1.200-5.600L4 9.800l5.700-.6z"/>',
'lamp':'<path d="M8.500 8.500h7l1 8.500h-9zM9.500 8.500L12 5l2.500 3.500M7 20h10M12 3v2M12 11.500v2.500"/>',
'still':'<circle cx="12" cy="12" r="8.500"/><path d="M7.500 9.500h9M7 12.500h10M8 15.500h8"/>',
'thread':'<path d="M12 11c-3-5-8-4.500-7.500-1.500S9 12.500 12 11c3-5 8-4.500 7.500-1.500S15 12.500 12 11zM12 11c-1 3-3 5-4 9M12 11c1 3 3 4.500 4.500 8"/>',
'tick':'<path d="M5 12.500l4.500 4.500L19 7"/>',
'book':'<path d="M12 6.500C9.500 5 6.500 5 4 5.500V18c2.500-.5 5.500-.5 8 1 2.500-1.500 5.500-1.500 8-1V5.500c-2.500-.5-5.500-.5-8 1zM12 6.500V19"/>',
'clock':'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
'back':'<path d="M14.500 5.500L8 12l6.500 6.500"/>',
'close':'<path d="M6 6l12 12M18 6L6 18"/>',
'parcel':'<path d="M4 8l8-4 8 4v8.500l-8 4-8-4zM4 8l8 4 8-4M12 12v8.500M8 6l8 4"/>',
'glass':'<path d="M9 3.500h6M9.500 3.500c0 4-2.500 5-2.500 9.500 0 3 1.500 4.500 2.500 7.500h5c1-3 2.500-4.500 2.500-7.500 0-4.500-2.500-5.500-2.500-9.500"/>',
'hot':'<path d="M4.500 12h15a7.500 6.500 0 0 1-15 0zM9 8.500c-1.200-1.500 1.200-2.500 0-4M14 8.500c-1.200-1.500 1.200-2.500 0-4"/>',
'heavy':'<path d="M9.500 8.500a2.800 2.800 0 1 1 5 0M7 8.500h10l2.500 11.500h-15z"/>',
'eye':'<path d="M3.500 10c2 3.500 5 5.500 8.500 5.500s6.500-2 8.500-5.500M12 15.500V18M6.500 14L5 16M17.500 14l1.500 2"/>',
'cog':'<circle cx="12" cy="12" r="5.500"/><circle cx="12" cy="12" r="1.600"/><path d="M12 3.500v3M12 17.500v3M3.500 12h3M17.500 12h3M6 6l2.100 2.100M15.900 15.900L18 18M18 6l-2.100 2.100M8.100 15.900L6 18"/>',
'sign':'<path d="M4 19.500h16M6 15.500L16 5.500l2.500 2.500-10 10-3.500 1z"/>',
'ask':'<path d="M8.500 9a3.500 3.500 0 1 1 5.200 3c-1.200.7-1.700 1.400-1.700 2.700M12 18.300v.1"/>',
'home':'<path d="M4 11.500L12 5l8 6.500M6 10v9.500h12V10M10.500 19.500V14h3v5.500"/>',
'pad':'<path d="M8 7.500h8c3 0 4.500 3 5 8 .2 2.600-2.300 3-3.500 1.200L16 14.500H8l-1.500 2.200C5.300 18.500 2.800 18.100 3 15.500c.5-5 2-8 5-8zM8 10v2.500M6.700 11.300h2.600M15.500 11.300h.1"/>',
'news':'<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6zM10 19.500c1 1 3 1 4 0"/>',
'fit':'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
};
export const ic = (n, s = 22, c = '') => `<svg class="ic1 ${c}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
export function dial(px, frac = 1, ticks = 48) {
  const r = px / 2 - 3, h = px / 2; let o = '';
  for (let i = 0; i < ticks; i++) { const a = (i / ticks) * Math.PI * 2 - Math.PI / 2, big = i % 6 === 0, q = r - (big ? 5 : 3.2), c = Math.cos(a), s = Math.sin(a); o += `<line x1="${(h + c * q).toFixed(1)}" y1="${(h + s * q).toFixed(1)}" x2="${(h + c * r).toFixed(1)}" y2="${(h + s * r).toFixed(1)}" stroke-opacity="${i / ticks < frac ? 1 : 0.28}" stroke-width="${big ? 1.5 : 1.1}"/>`; }
  return `<svg class="dial" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}" stroke="currentColor" stroke-linecap="round" aria-hidden="true">${o}</svg>`;
}
export function setDial(svg, frac) { const l = svg.children, n = l.length, k = Math.ceil(frac * n - 1e-6); if (svg._k === k) return; svg._k = k; for (let i = 0; i < n; i++) l[i].setAttribute('stroke-opacity', i < k ? 1 : 0.28); }
/** The same key, waiting in front of a line that can be chosen; it comes out when the line has .sel or .padfocus (game.html .kyb). */
export const keyed = (html) => `<i class="kyb">${KEY}</i><span>${html}</span>`;
export const KEY = '<svg class="ky" width="40" height="16" viewBox="0 0 40 16" fill="none" stroke="var(--you)" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="5" cy="4.5" r="3.3"/><circle cx="5" cy="11.5" r="3.3"/><path d="M8.500 8H37M31 8v4M35.500 8v3"/></svg>';
