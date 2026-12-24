// The words on the title, which are the first menu anybody sees: big, down the left, and whichever you pick is cut in two.
// The buttons keep the names they have always had (b-new, b-cont ...), so whoever wants one can still press it.
import { el } from './menu.js';
const $ = (id) => document.getElementById(id);
const CSS = `
#title .in{max-width:min(760px,60vw);justify-content:flex-end;gap:14px;isolation:isolate}
#title h1{margin-bottom:auto}
#title .row{display:grid;justify-items:start;gap:0}
#title .row .word{background:none;box-shadow:none;min-height:0;color:var(--ink);font:400 clamp(26px,5.5vh,50px)/1.06 Dela,Impact;padding:.1em .62em .2em .36em;transform:none}
#title .row .word:is(:hover,:focus-visible){color:var(--cream);background:none}
#title .row .word small{font:600 15px/1.3 Familjen,sans-serif;opacity:1;margin:.1em 0 0}
#title #diff-d{margin-top:-14px}
@media (max-aspect-ratio:9/10){#title .in{max-width:100%}#title .row .word{font-size:min(8.4vw,38px);flex:none;text-align:left}#title .row .word::before{background:var(--red)}}
@media (max-height:480px){#title .in{max-width:62vw}#title .row{grid-template-columns:auto auto;column-gap:18px}#title .row .word{font-size:24px}#title .row .word small{font-size:13px}}
`;
export function front(menu) {
  document.body.append(el('style', '', CSS));
  const L = ['b-cont', 'b-new', 'b-rush', 'b-lard', 'b-marks', 'b-opt'].map($);
  for (const b of L) {
    b.className = 'word';
    // a press that somebody really made is a cut first, and does what it does when the halves have parted
    b.addEventListener(
      'click',
      (e) => {
        if (b.dataset.done) return void delete b.dataset.done;
        if (!e.isTrusted && !menu.real) return;
        menu.real = 0;
        e.stopImmediatePropagation();
        e.preventDefault();
        menu.cut(b, () => ((b.dataset.done = 1), b.click()));
      },
      true,
    );
  }
}
