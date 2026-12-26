const w = (d, sw = 4) => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${sw}">${d}</svg>`;
// Xbox pad: a black disc with its own letter colour, a stick that moves, a trigger. (Finn)
const disc = (l, c) => `<b class="gp" style="color:${c}">${l}</b>`;
export const PAD = { a: disc('A', '#8fd65f'), b: disc('B', '#ff6a55'), ls: '<b class="gs"><i></i></b>', rs: '<b class="gs r"><i></i></b>', rt: '<b class="gt">RT</b>', menu: '<b class="gp"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 5.500h12M4 10h12M4 14.500h12"/></svg></b>', dpad: '<b class="gd"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M7 1h6v6h6v6h-6v6H7v-6H1V7h6z"/></svg></b>' };
export const ICON = {
  jump: w('<path d="M20 34V8M9 18 20 7l11 11"/>'), lift: w('<path d="M5 33h30"/><path d="M12 24 28 10M28 10v11M28 10H17"/>'), stick: w('<circle cx="20" cy="20" r="15"/><circle cx="20" cy="12" r="5" fill="currentColor"/>', 3), loop: w('<path d="M34 34C22 36 6 30 6 18S20 4 27 11s0 18-16 23"/>', 3.5), pause: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 3h4v18H6zM14 3h4v18h-4z"/></svg>',
  her: '<svg viewBox="0 0 14 52"><path fill="#120d0f" d="M7 0c2.4 0 4 1.800 4 4.200S9.500 9 9 10l2.500 3L13 34l-3-1-1 19H7.500L7 34l-.5 18H5L4 33l-3 1 1.500-21L5 10C4.500 9 3 6.600 3 4.200S4.600 0 7 0z"/></svg>',
};
