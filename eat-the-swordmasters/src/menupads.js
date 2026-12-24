// A keyboard and a mouse, a pad, and a phone, drawn, with what everything on them does. picture('kb' | 'pad' | 'touch', { I, opt, press(action) })
import { SEATS } from './options.js';
import { el } from './menu.js';
export const ACTS = [
  ['atk', 'Cut'], ['guard', 'Parry'], ['dash', 'Dash'], ['tech', 'Art'], ['swap', 'Next art'],
  ['up', 'Up'], ['left', 'Left'], ['down', 'Down'], ['right', 'Right'], ['pause', 'Pause'],
]; // prettier-ignore
const NAME = { ...Object.fromEntries(ACTS), swap: 'Next' }, // there is not much room on a key
  NS = 'http://www.w3.org/2000/svg',
  svg = (w, h, inner) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = inner;
    return s;
  };
// rows of a keyboard: a key is its code, or [code, how wide]
const ROWS = [
  [['Escape', 1.2], ...'1234567890'.split('').map((c) => 'Digit' + c)],
  [['Tab', 1.5], ...'QWERTYUIOP'.split('').map((c) => 'Key' + c)],
  [['ControlLeft', 1.8], ...'ASDFGHJKL'.split('').map((c) => 'Key' + c), 'Semicolon'],
  [['ShiftLeft', 2.2], ...'ZXCVBNM'.split('').map((c) => 'Key' + c), 'Comma', 'Period'],
  [['AltLeft', 2.2], ['Space', 5.6], 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
];
const doing = (B, c) => Object.keys(B).find((a) => B[a].includes(c));
export function picture(d, { I, opt, press }) {
  return d === 'kb' ? keyboard(I, press) : d === 'pad' ? pad(I, opt, press) : phone(I, opt, press);
}
const hit = (b, a, press) => {
  b.tabIndex = -1;
  b.dataset.act = a;
  b.onclick = () => press(a);
};
function keyboard(I, press) {
  const box = el('div', 'setkb'),
    K = el('div', 'setkeys'),
    B = I.binds.kb,
    walk = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  for (const R of ROWS) {
    const r = el('div');
    for (const q of R) {
      const [c, w] = Array.isArray(q) ? q : [q, 1],
        a = doing(B, c) || (c === 'Escape' ? 'pause' : walk[c]),
        first = a && B[a][0] === c,
        b = el(a ? 'button' : 'span', a ? 'on' + (first ? ' one' : '') : '');
      b.style.flexGrow = w;
      b.append(el('b', '', KEY[c] || I.nameOf(c)));
      if (a) (b.append(el('small', '', NAME[a])), hit(b, a, press));
      r.append(b);
    }
    K.append(r);
  }
  // and the mouse
  const M = el('div', 'setmouse'),
    [l, m, r] = ['Mouse0', 'Mouse1', 'Mouse2'].map((c) => doing(B, c));
  M.append(
    svg(120, 170, `<path class="body" d="M60 4C96 4 114 32 114 78v26c0 38-22 62-54 62S6 142 6 104V78C6 32 24 4 60 4Z"/><path class="${l ? 'on' : ''}" d="M56 8v66H10C10 36 28 9 56 8Z"/><path class="${r ? 'on' : ''}" d="M64 8v66h46C110 36 92 9 64 8Z"/><rect class="${m ? 'on' : ''}" x="51" y="26" width="18" height="34" rx="9"/>`), // prettier-ignore
  );
  [[l, 'l'], [m, 'm'], [r, 'r']].forEach(([a, c]) => {
    if (!a) return;
    const b = el('button', c, NAME[a]);
    hit(b, a, press);
    M.append(b);
  }); // prettier-ignore
  box.append(K, M);
  return box;
}
const KEY = { Escape: 'Esc', ControlLeft: 'Ctrl', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
// where each button of a pad is, in a drawing 520 by 330: [x, y, how big]
const AT = {
  0: [404, 206, 19], 1: [444, 168, 19], 2: [364, 168, 19], 3: [404, 130, 19],
  4: [118, 66, 0], 5: [402, 66, 0], 6: [118, 24, 0], 7: [402, 24, 0],
  8: [216, 128, 11], 9: [304, 128, 11], 10: [116, 162, 34], 11: [324, 234, 34],
  12: [196, 212, 13], 13: [196, 256, 13], 14: [174, 234, 13], 15: [218, 234, 13],
}; // prettier-ignore
function pad(I, opt, press) {
  const box = el('div', 'setpad'),
    B = I.binds.pad,
    use = Object.fromEntries(Object.keys(AT).map((i) => [i, doing(B, +i)])),
    c = (i) => (use[i] ? 'on' : ''),
    s = opt.stick ? 11 : 10;
  box.append(
    svg(520, 330, `<path class="${c(6)}" d="M52 46Q60 4 104 4h38q22 0 26 42Z"/><path class="${c(7)}" d="M352 46q4-42 26-42h38q44 0 52 42Z"/>
<path class="${c(4)}" d="M44 86q10-36 46-36h76q14 0 18 36Z"/><path class="${c(5)}" d="M336 86q4-36 18-36h76q36 0 46 36Z"/>
<path class="body" d="M112 80h296c44 0 62 32 76 92 18 74 26 146-14 150-34 4-52-44-84-72-16-14-34-16-58-16H192c-24 0-42 2-58 16-32 28-50 76-84 72-40-4-32-76-14-150 14-60 32-92 76-92Z"/>
<path class="cross" d="M184 200h24v22h22v24h-22v22h-24v-22h-22v-24h22Z"/>
${[10, 11].map((i) => `<circle class="${i === s ? 'walk' : c(i)}" cx="${AT[i][0]}" cy="${AT[i][1]}" r="34"/><circle class="cap" cx="${AT[i][0]}" cy="${AT[i][1]}" r="21"/>`).join('')}
${[8, 9, 0, 1, 2, 3].map((i) => `<circle class="${c(i)}" cx="${AT[i][0]}" cy="${AT[i][1]}" r="${AT[i][2]}"/>`).join('')}`), // prettier-ignore
  );
  // what is printed on it, and what it does
  for (const i of Object.keys(AT)) {
    const [x, y] = AT[i],
      a = use[i],
      face = i < 4;
    if (!a && !face && +i !== s) continue;
    const g = el(a ? 'button' : 'span', (a ? 'on' : '') + (face ? ' face f' + i : ' b' + i));
    g.style.left = (x / 520) * 100 + '%';
    g.style.top = (y / 330) * 100 + '%';
    g.append(el('i', '', I.picOf(+i)));
    if (a || +i === s) g.append(el('small', '', +i === s ? 'Walk' : NAME[a]));
    if (a) hit(g, a, press);
    box.append(g);
  }
  return box;
}
// the glass, a third of its size, with the buttons where they really are
function phone(I, opt, press) {
  const box = el('div', 'setphone'),
    left = opt.hand === 'left',
    one = opt.hand === 'one',
    k = opt.btn;
  box.dataset.hand = opt.hand;
  box.append(el('u', 'walk', one ? 'Slide, tap, flick' : 'Walk'));
  if (!one) {
    const size = [92, 80, 70, 64],
      at = [
        [22, 34],
        [30 + 92 * k, 24],
        [22 + 84 * k, 34 + 80 * k],
        [22, 46 + 92 * k],
      ];
    (opt.setGlass || SEATS).forEach((a, i) => {
      const b = el('button', a, NAME[a]);
      b.style.cssText = `width:${size[i] * k}px;height:${size[i] * k}px;${left ? 'left' : 'right'}:${at[i][0]}px;bottom:${at[i][1]}px`;
      hit(b, i, press);
      b.dataset.seat = i;
      box.append(b);
    });
  } else box.append(el('button', 'tech one', 'Art'));
  return box;
}
