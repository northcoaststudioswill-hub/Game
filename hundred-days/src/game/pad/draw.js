/** The controller, drawn: one thin white line, over whatever is behind it. Every button is a <g data-b="n">. */
import { buttonArt, WORDS_OF } from './glyphs.js';
export const AT = [[437, 203], [470, 170], [404, 170], [437, 137], [165, 72], [435, 72], [158, 32], [442, 32], [262, 166], [338, 166], [163, 170], [368, 252], [232, 231], [232, 275], [210, 253], [254, 253]];
const cap = (i, r = 17) => { const [x, y] = AT[i], g = buttonArt(i); return `<g data-b="${i}"><circle class="halo" cx="${x}" cy="${y}" r="${r + 7}"/><g transform="translate(${x - r} ${y - r}) scale(${r / 16})">${g.svg.replace(/<svg[^>]*>|<\/svg>/g, '')}</g></g>`; };
const stick = (i, l) => { const [x, y] = AT[i]; return `<g data-b="${i}"><circle class="halo" cx="${x}" cy="${y}" r="48"/><circle cx="${x}" cy="${y}" r="38" fill="#0b141c80" stroke="#ffffffb0" stroke-width="1.6"/><g data-stick="${l}"><circle cx="${x}" cy="${y}" r="26" fill="#17232d" stroke="#fff" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="18" fill="none" stroke="#ffffff50"/>${WORDS_OF(l, x - 4, y - 6, 1, '#fff')}</g></g>`; };
const top = (i, d, t, x, y) => `<g data-b="${i}"><path class="halo" d="${d}"/><path d="${d}" fill="#17232dcc" stroke="#ffffffc0" stroke-width="1.8" stroke-linejoin="round"/><path class="fill" d="${d}"/>${WORDS_OF(t, x, y, 1, '#fff')}</g>`;
const mirror = (d) => { let k = 0; return d.replace(/-?\d+(\.\d+)?/g, (n) => (k++ % 2 ? n : String(600 - n))); };
const LB = 'M84 100C92 72 122 60 158 58L228 60L228 100L150 104L96 124Z', LT = 'M116 56C112 28 126 10 150 8L190 8C202 8 206 16 206 26L204 52L158 50Z';
const pad = (i, a) => { const [x, y] = AT[i]; return `<g data-b="${i}"><circle class="halo" cx="${x}" cy="${y}" r="14"/><path transform="rotate(${a} 232 253)" d="M221 241V217q0-4 4-4h14q4 0 4 4v24l-11 11z" fill="#17232d" stroke="#ffffffc0" stroke-width="1.6"/><path transform="rotate(${a} 232 253)" d="M232 219l5.500 7h-11z" fill="#fff"/></g>`; };
export const controller = () => `<svg class="pic" viewBox="20 -4 560 416" aria-hidden="true">${top(6, LT, 'LT', 144, 24)}${top(7, mirror(LT), 'RT', 438, 24)}${top(4, LB, 'LB', 156, 66)}${top(5, mirror(LB), 'RB', 426, 66)}
<path d="M146 98C190 82 226 88 254 98L346 98C374 88 410 82 454 98C502 114 532 196 552 294C566 360 540 402 506 396C466 389 442 334 406 316L194 316C158 334 134 389 94 396C60 402 34 360 48 294C68 196 98 114 146 98Z" fill="#0f1a2266" stroke="#fff" stroke-width="2.2"/><path d="M150 106C190 91 226 97 252 106L348 106C374 97 410 91 450 106C494 121 522 198 543 295C555 350 536 388 508 387" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
<g fill="none" stroke="#ffffffa0" stroke-width="1.8"><circle cx="293.500" cy="121" r="6"/><circle cx="306.500" cy="121" r="6"/><path d="M300 121V142M300 134h6M300 141h6"/></g><circle cx="232" cy="253" r="42" fill="#0b141c66" stroke="#ffffff70" stroke-width="1.5"/>
${pad(12, 0)}${pad(15, 90)}${pad(13, 180)}${pad(14, 270)}${stick(10, 'L')}${stick(11, 'R')}${[0, 1, 2, 3].map((i) => cap(i)).join('')}${cap(8, 13)}${cap(9, 13)}</svg>`;

/** Light it up. on: indexes that are down; sticks: [lx, ly, rx, ry]; pulls: [lt, rt]. */
export function show(el, { on = [], sticks, pulls } = {}) {
  for (const g of el.querySelectorAll('[data-b]')) g.classList.toggle('down', on.includes(+g.dataset.b));
  if (sticks) for (const [l, k] of [['L', 0], ['R', 2]]) el.querySelector(`[data-stick="${l}"]`).setAttribute('transform', `translate(${(sticks[k] * 12).toFixed(1)} ${(sticks[k + 1] * 12).toFixed(1)})`);
  if (pulls) for (const k of [6, 7]) el.querySelector(`[data-b="${k}"] .fill`).style.opacity = pulls[k - 6];
}
