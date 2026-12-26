// Xbox buttons, drawn: dark key, coloured letter
const txt = (x, y, z, c, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="${z}" fill="${c}">${t}</text>`, key = (b, w = 40, k = '') => `<svg class="xb${k}" viewBox="0 0 ${w} 40">${b}</svg>`, rim = '<circle cx="20" cy="20" r="18" fill="#17120f" stroke="#fbf3df" stroke-width="2"/>';
const disc = (t, c) => key(rim + txt(20, 29.5, 26, c, t)), trig = t => key('<path d="M8 38V17C8 7 15 2 26 2s18 5 18 15v21z" fill="#17120f" stroke="#fbf3df" stroke-width="2"/>' + txt(26, 29, 19, '#fbf3df', t), 52, ' wide'), stk = t => key(rim + '<circle cx="20" cy="20" r="11.5" fill="#4a423b"/>' + txt(20, 27, 19, '#fbf3df', t));
export const XB = { a: disc('A', '#6fd34a'), b: disc('B', '#ff5a4a'), x: disc('X', '#5aa8ff'), y: disc('Y', '#ffd23a'), rt: trig('RT'), lt: trig('LT'), ls: stk('L'), rs: stk('R'), menu: key(rim + '<path d="M12 14h16M12 20h16M12 26h16" stroke="#fbf3df" stroke-width="3"/>') };
export const ICON = {
  head: '<svg viewBox="0 0 40 40" fill="currentColor"><path stroke="#fbf3df" stroke-width="2.4" stroke-linejoin="round" d="M3 5c1 9 5 12 10 13l1 7c1 6 3 10 6 10s5-4 6-10l1-7c5-1 9-4 10-13-4 5-7 6-11 6-3-2-9-2-12 0C10 11 7 10 3 5z"/></svg>',
  patch: '<svg viewBox="0 0 40 40" fill="currentColor"><path stroke="#fbf3df" stroke-width="2.5" d="M7 9c4-6 10-4 14-6 6-2 10 2 13 6 4 5 1 9 3 14 1 6-3 10-8 12-5 3-8 0-13 2-6 1-11-1-12-7-1-5 1-7 0-11 0-4 1-7 3-10z"/></svg>',
  plaster: '<svg viewBox="0 0 40 40"><g transform="rotate(-38 20 20)"><rect x="3" y="13" width="34" height="14" rx="7" fill="#efc9a4" stroke="#17120f" stroke-width="2.5"/><rect x="13.5" y="13" width="13" height="14" fill="#fbf3df" stroke="#17120f" stroke-width="2"/></g></svg>',
  horn: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11v6h5l9 6V5l-9 6zM22 10c2 2.5 2 5.5 0 8"/></svg>',
  jump: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square"><path d="M20 29V9M10 18 20 8l10 10M8 35h24"/></svg>',
  charge: '<svg viewBox="0 0 40 40" fill="currentColor"><path d="M4 5c1 8 5 11 10 12l1 8c1 6 3 10 5 10s4-4 5-10l1-8c5-1 9-4 10-12-3 5-7 6-11 6-2-2-8-2-10 0C11 11 7 10 4 5z"/></svg>',
  plant: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square"><path d="M14 5v15M26 5v15M9 22h10v6H9zM21 22h10v6H21zM4 35h32"/></svg>',
  stick: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="13" r="6" fill="currentColor"/></svg>',
  rim: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4"><circle cx="20" cy="24" r="12"/><circle cx="20" cy="8" r="6" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>',
};
