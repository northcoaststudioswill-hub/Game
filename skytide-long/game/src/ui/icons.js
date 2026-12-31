// Xbox glyphs, as soon as a pad is touched (Bo): face buttons in their own colours, shoulders, triggers, sticks, Menu
const face = l => `<span class="xb ${l}">${l}</span>`, bar = l => `<span class="xb bar">${l}</span>`;
export const PAD = {
  A: face('A'), B: face('B'), X: face('X'), Y: face('Y'), RT: bar('RT'), LT: bar('LT'), RB: bar('RB'), LB: bar('LB'),
  L: '<span class="xb st">L</span>', R: '<span class="xb st">R</span>', menu: '<span class="xb me"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 8h12M6 12.500h12M6 17h12"/></svg></span>',
  cross: '<span class="xb dp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg></span>',
};
export const ICON = {
  letter: '<svg viewBox="0 0 44 32"><rect x="2" y="2" width="40" height="28" rx="4.5" fill="#fff3dc" stroke="#06302f" stroke-width="3"/><path d="M4 5.500 22 19 40 5.500" fill="none" stroke="#06302f" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="19" r="5" fill="#e0523f"/></svg>',
  hat: '<svg viewBox="0 0 36 30" fill="currentColor"><path d="M18 2c1.700 0 2.700 1.200 2.900 2.900C28 7 33 13 34.500 20.500c.3 1.500-.6 2.500-2 2.500h-29c-1.400 0-2.300-1-2-2.500C3 13 8 7 15.100 4.900 15.300 3.200 16.300 2 18 2z"/><circle cx="13" cy="26.500" r="2.300"/><circle cx="23" cy="26.500" r="2.300"/></svg>',
  bell: '<svg viewBox="0 0 36 40" fill="currentColor"><path d="M18 1.5a3.6 3.6 0 0 0-3.3 5C9.2 8.2 7.4 13 7.2 19c-.2 6-1.4 9-4.4 11.6-1.7 1.5-.8 3.9 1.6 3.900h27.200c2.4 0 3.3-2.4 1.6-3.9-3-2.6-4.2-5.6-4.4-11.6-.2-6-2-10.8-7.5-12.500a3.6 3.6 0 0 0-3.3-5z"/><circle cx="18" cy="36" r="3.6"/><path d="M12.5 13c-1.5 2.5-1.6 6-1.8 9" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  relic: '<svg viewBox="0 0 32 32"><path fill="currentColor" d="M16 2.500C23.8 2.5 29.5 8.2 29.5 16S23.8 29.5 16 29.500c-6.3 0-11-4.4-11-10.3 0-5 3.7-8.7 8.4-8.7 4 0 6.9 2.7 6.9 6.3 0 2.9-2 5-4.7 5-2 0-3.5-1.3-3.5-3.200h3c.3 1.1 2.1.6 2.1-1.3 0-2-1.5-3.4-3.7-3.4-3 0-5.3 2.2-5.3 5.4 0 4.2 3.4 7.2 7.8 7.2 6 0 10.3-4.5 10.3-10.500S22 5.7 16 5.700c-3.6 0-6.7 1.6-8.7 4.200L4.9 8C7.4 4.6 11.4 2.5 16 2.500z"/></svg>',
  jump: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 27V7M10 16 20 6l10 10M9 34h22"/></svg>',
  throw: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"><path d="M4 33c5-1 4-8 9-9s5-5 9-8"/><circle cx="28.5" cy="11.5" r="7.5" fill="currentColor" stroke="none"/></svg>',
  slam: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4v16M12 14l8 8 8-8M4 33c3-4 6-6 8-6M36 33c-3-4-6-6-8-6M14 34h12"/></svg>',
  pull: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><rect x="24" y="4" width="12" height="12" rx="3" fill="currentColor" stroke="none"/><path d="M22 18 7 33M7 21v12h12"/></svg>',
  stick: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="14" r="7" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="#f2fff8"><rect x="5" y="3" width="5" height="18" rx="2"/><rect x="14" y="3" width="5" height="18" rx="2"/></svg>',
  wave: '<svg viewBox="0 0 1200 60" preserveAspectRatio="none" fill="currentColor"><path d="M0 0H1200V20q-37.5 26-75 0t-75 0q-37.5 26-75 0t-75 0q-37.5 26-75 0t-75 0q-37.5 26-75 0t-75 0q-37.5 26-75 0t-75 0q-37.5 26-75 0t-75 0q-37.5 26-75 0t-75 0q-37.5 26-75 0t-75 0V0z"/></svg>',
};
