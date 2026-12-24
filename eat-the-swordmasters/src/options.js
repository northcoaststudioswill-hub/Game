// The options sheet: what can be changed, how it looks, and what each change does to the page. main.js only calls mount().
import * as A from './audio.js';
import * as I from './input.js';
import { G } from './gfx.js';
const mq = matchMedia('(prefers-reduced-motion:reduce)'),
  calm = () => mq.matches;
export const DEF = {
  music: 0.6,
  sfx: 0.8,
  voice: 0.8,
  said: 1, // 1: lines are written out as they are said. 0: all at once
  shake: 1,
  flash: 1,
  diff: 'swim',
  parry: 1, // parry window multiplier
  speed: 1, // game speed
  marks: 0, // 1: ground marks told apart by pattern and brightness, not hue
  still: null, // reduced motion; null follows the device
  text: 1,
  see: 0, // draw the sounds
  hear: 0, // sound the marks
  hand: 'right', // which thumb fights
  btn: 1, // touch button size
  swipe: 1,
  buzz: 1,
  stick: 0, // 1: move with the right stick
  pads: -1, // whose pictures of buttons; -1 looks at the pad
  keys: null,
};
// anything odd in a saved file falls back to the default for that one setting
export function clean(o) {
  const r = { ...DEF, ...(o && typeof o === 'object' ? o : {}) },
    num = (k, a, b) => {
      r[k] = Number.isFinite(r[k]) ? Math.min(b, Math.max(a, r[k])) : DEF[k];
    };
  num('music', 0, 1);
  num('sfx', 0, 1);
  num('voice', 0, 1);
  num('shake', 0, 1);
  num('flash', 0, 1);
  num('parry', 1, 2);
  num('speed', 0.7, 1);
  num('text', 1, 1.4);
  num('btn', 0.8, 1.4);
  if (!['tide', 'swim', 'abyss'].includes(r.diff)) r.diff = DEF.diff;
  if (!['left', 'one'].includes(r.hand)) r.hand = 'right';
  num('pads', -1, 3);
  r.stick = r.stick ? 1 : 0;
  return r;
}
export const still = (o) => (o.still == null ? calm() : !!o.still);
const pct = (v) => Math.round(v * 100) + '%';
const ROWS = [
  ['Sound'],
  { k: 'music', t: 'Music', r: [0, 1, 0.05], f: pct },
  { k: 'sfx', t: 'Effects', r: [0, 1, 0.05], f: pct },
  { k: 'voice', t: 'Voices', r: [0, 1, 0.05], f: pct },
  {
    k: 'said',
    t: 'Speech',
    s: [
      [1, 'As spoken'],
      [0, 'All at once'],
    ],
  },
  {
    k: 'see',
    t: 'Show sounds',
    d: 'Warnings point at whoever is making them, and other sounds are written down.',
    s: [
      [0, 'Off'],
      [1, 'On'],
    ],
  },
  {
    k: 'hear',
    t: 'Sound the marks',
    d: 'A double knock when you stand in one. A tick when it is time to act: high to parry, low to dash.',
    s: [
      [0, 'Off'],
      [1, 'On'],
    ],
  },
  ['The fight'],
  {
    k: 'parry',
    t: 'Parry window',
    s: [
      [1, 'As made'],
      [1.4, 'Wide'],
      [2, 'Very wide'],
    ],
  },
  { k: 'speed', t: 'Game speed', r: [0.7, 1, 0.05], f: pct },
  {
    k: 'marks',
    t: 'Ground marks',
    d: 'Patterned: gold ones are plain and pale, red ones are dark and crossed out.',
    s: [
      [0, 'Colour'],
      [1, 'Patterned'],
    ],
  },
  ['The picture'],
  {
    k: 'still',
    t: 'Motion',
    d: 'Reduced: no shake, no sliding, no flicker.',
    s: [
      [0, 'Full'],
      [1, 'Reduced'],
    ],
    g: (o) => (still(o) ? 1 : 0),
  },
  { k: 'shake', t: 'Screen shake', r: [0, 1, 0.1], f: pct },
  { k: 'flash', t: 'Hurt flash', r: [0, 1, 0.1], f: pct },
  {
    k: 'text',
    t: 'Text size',
    s: [
      [1, 'Normal'],
      [1.18, 'Large'],
      [1.36, 'Larger'],
    ],
  },
  ['Touch'],
  {
    k: 'hand',
    t: 'Fight with',
    d: 'One thumb: slide to walk, tap to cut, tap as gold lands to parry, flick to dash.',
    s: [
      ['right', 'Right thumb'],
      ['left', 'Left thumb'],
      ['one', 'One thumb'],
    ],
  },
  { k: 'btn', t: 'Button size', r: [0.8, 1.4, 0.1], f: pct },
  {
    k: 'swipe',
    t: 'Tap and swipe',
    d: 'Between the buttons, a tap cuts and a swipe dashes.',
    s: [
      [0, 'Off'],
      [1, 'On'],
    ],
  },
  {
    k: 'buzz',
    t: 'Vibration',
    d: 'On a phone, or in a pad that can.',
    s: [
      [0, 'Off'],
      [1, 'On'],
    ],
  },
];
// these two go under the keys, with the rest of what a pad does
const PADROWS = [
  {
    k: 'pads',
    t: 'Button pictures',
    s: [
      [-1, 'Match the pad'],
      [0, '\ue000\ue001\ue002\ue003'],
      [1, '\ue020\ue021\ue022\ue023'],
      [2, '\ue040\ue041\ue042\ue043'],
      [3, '\ue060'],
    ],
    say: ['Match the pad', 'A, B, X, Y', 'Shapes', 'B, A, Y, X', 'By where they are'],
  },
  {
    k: 'stick',
    t: 'Move with',
    s: [
      [0, 'Left stick'],
      [1, 'Right stick'],
    ],
  },
];
const ACT = [
    ['up', 'Up'],
    ['left', 'Left'],
    ['down', 'Down'],
    ['right', 'Right'],
    ['atk', 'Cut'],
    ['guard', 'Parry'],
    ['dash', 'Dash'],
    ['tech', 'Art'],
    ['swap', 'Change art'],
    ['pause', 'Pause'],
  ],
  CSS = `
#opts .sheet{width:min(680px,100%);gap:6px;padding-top:0}#opts .top{position:sticky;top:0;z-index:2;background:var(--cream);display:flex;justify-content:space-between;align-items:center;padding:20px 0 10px}
#opts h3{font:400 21px Dela,Impact;margin:14px 0 2px;padding-top:10px;border-top:3px solid var(--ink)}#opts .top+h3{border:0;margin-top:0;padding-top:0}
.o{display:grid;grid-template-columns:minmax(120px,.8fr) minmax(0,1.6fr);gap:4px 14px;align-items:center;min-height:48px}.o>b{font-weight:700;font-size:16px}.o p{grid-column:1/3;font-size:15px;margin-top:-4px;padding-bottom:6px}.o .rg{display:grid;grid-template-columns:1fr 52px;gap:12px;align-items:center}.o output{font-weight:700;font-size:15px;text-align:right}.o input{height:44px}
.o .seg{background:none;gap:4px;width:100%}.o .seg button{flex:1 1 auto;text-align:center;background:color-mix(in srgb,var(--ink) 11%,var(--cream));min-width:64px}.o .seg button[aria-pressed=true]{background:var(--ink);color:var(--cream)}
#keyt{display:grid;grid-template-columns:minmax(84px,.8fr) minmax(0,1.2fr) minmax(0,1fr);gap:6px 8px;align-items:center}#keyt b{font-size:16px}#keyt i{font-style:normal;font-weight:700;font-size:14px}#keyt button{background:color-mix(in srgb,var(--ink) 11%,var(--cream));min-height:44px;padding:6px 10px;font-size:15px;font-weight:600;overflow-wrap:anywhere}#keyt button.ask{background:var(--gold)}#keyt button:hover{background:var(--gold)}#keyr{margin-top:10px;justify-self:start}#keyt [data-bind^=pad],#keyt span,#o-pads button{font-size:17px;line-height:1}#o-pads button:first-child{font-size:15px}
#say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(max-width:480px){.o{grid-template-columns:minmax(0,1fr);gap:2px;padding:6px 0}.o p{grid-column:1;margin:0}#opts .sheet{--pad:18px;padding:0 18px 20px}}
/* text size */
.panel>.in,.panel>.sheet,#vit,#boss,#tip,#ban,#caps,#skip,#mk>*,#talk-b,#sh-name,#sh-gift,#sh-chip>*,#prog{zoom:var(--ts,1)}.sheet{max-height:calc(88vh/var(--ts,1))}body[data-big] .panel{overflow:auto;touch-action:pan-y}body[data-big] .panel.on:not(#title):not(#cards):not(#minfo){display:grid;align-items:safe center;justify-items:center}body[data-big] #title{align-items:safe center}
#hp{max-width:calc(46vw/var(--ts,1))}.pick>*,.opt,.big{min-width:0;overflow-wrap:anywhere}body[data-big] h2{font-size:clamp(24px,4.4vw,40px)!important}#opts .top{gap:10px}
@media(max-width:760px){.pick{grid-template-columns:52px minmax(0,1fr)}}@media(max-width:760px),(max-height:480px){body[data-big] :is(#title,#cards,#minfo)>.in{zoom:calc(1 + (var(--ts) - 1)*.5)}body[data-big] .big .d{font-size:24px;overflow-wrap:normal}}
@media(max-width:760px),(max-height:480px){#diff-d{margin-top:-10px}}
/* touch: size, hand, and what is spent */
#free{position:absolute;right:0;top:22%;bottom:0;width:52%;touch-action:none}#touch{--b:var(--bs,1)}@media(max-height:420px){#touch{--b:min(var(--bs,1),1.12)}}
#t-atk{width:calc(92px*var(--b));height:calc(92px*var(--b));right:22px;bottom:34px}#t-gd{width:calc(80px*var(--b));height:calc(80px*var(--b));right:calc(30px + 92px*var(--b));bottom:24px}#t-da{width:calc(70px*var(--b));height:calc(70px*var(--b));right:calc(22px + 84px*var(--b));bottom:calc(34px + 80px*var(--b))}#t-te{width:calc(64px*var(--b));height:calc(64px*var(--b));right:22px;bottom:calc(46px + 92px*var(--b))}
.tb::after{content:'';position:absolute;inset:-7px;border-radius:50%}.tb{transition:opacity .12s,background .08s}.tb.dry{opacity:.42;border-style:dashed}.tb.eat{background:var(--red);color:var(--cream)}
body[data-hand=left] #pad{left:auto;right:0}body[data-hand=left] #free{right:auto;left:0}
body[data-hand=left] #t-atk{right:auto;left:22px}body[data-hand=left] #t-gd{right:auto;left:calc(30px + 92px*var(--b))}body[data-hand=left] #t-da{right:auto;left:calc(22px + 84px*var(--b))}body[data-hand=left] #t-te{right:auto;left:22px}
/* reduced motion */
body[data-still] *,body[data-still] *::before{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}body[data-still] .eb em{animation:none}body[data-still] .fl{animation:stay .75s forwards!important}@keyframes stay{to{opacity:.99;transform:translate(-50%,-90%)}}
body[data-still] #wipe{transform:none;opacity:0;inset:0}body[data-still] #wipe.in{transition:opacity .3s!important;transform:none;opacity:1}body[data-still] #wipe.out{transition:opacity .3s!important;transform:none;opacity:0}body[data-still] :is(.btn,.big,.pick,.opt):is(:hover,:focus-visible){transform:none}
/* drawn sounds */
#caps{position:absolute;left:clamp(12px,2.4vw,30px);bottom:clamp(14px,3.4vh,34px);display:grid;gap:4px;justify-items:start}#caps p{background:var(--ink);color:var(--cream);font-weight:700;font-size:15px;padding:3px 11px}#caps .glint{background:var(--gold);color:var(--ink)}#caps .red{background:var(--red)}
body[data-dev=touch] #caps{bottom:auto;top:128px}
.cue{position:absolute;left:0;top:0;width:0;height:0;opacity:0}.cue.on{opacity:1}.cue i{position:absolute;left:-17px;top:-104px;width:34px;height:34px;background:var(--gold);border:5px solid var(--ink);transform-origin:17px 104px;border-radius:50% 50% 50% 50%/80% 80% 30% 30%}.cue.red i{background:var(--red);border-radius:0;clip-path:polygon(50% 0,100% 100%,0 100%);border:0;width:44px;height:44px;left:-22px;transform-origin:22px 104px}
.cue.red b{position:absolute;left:-15px;top:-76px}
`;
let O,
  save,
  asking = null;
const el = (t, p = {}, ...k) => {
  const e = Object.assign(document.createElement(t), p);
  e.append(...k);
  return e;
};
// everything was drawn for a window about 1280 by 720. In a bigger one it grows, though not as fast as the window does
export function fit() {
  const k = Math.min(innerWidth / 1280, innerHeight / 720);
  document.documentElement.style.setProperty('--ts', (O ? O.text : 1) * (k > 1.08 ? Math.min(2.2, 1 + (k - 1) * 0.72) : 1));
}
export function apply() {
  const b = document.body,
    r = document.documentElement.style,
    s = still(O);
  s ? (b.dataset.still = '1') : delete b.dataset.still;
  O.text > 1 ? (b.dataset.big = '1') : delete b.dataset.big;
  fit();
  r.setProperty('--bs', O.btn);
  b.dataset.hand = O.hand;
  A.vol.music = O.music;
  A.vol.sfx = O.sfx;
  A.vol.voice = O.voice;
  A.setVol();
  G.uSafe.value = O.marks ? 1 : 0;
  I.feel.swipe = !!O.swipe;
  I.feel.buzz = !!O.buzz;
  I.feel.stick = O.stick;
  I.pretend(O.pads);
  I.feel.one = O.hand === 'one';
  Object.assign(
    I.LABEL.touch,
    O.hand === 'one'
      ? { move: 'Slide', atk: 'Tap', guard: 'Tap', dash: 'Flick' }
      : { move: O.hand === 'left' ? 'Drag on the right' : 'Drag on the left', atk: 'Cut', guard: 'Parry', dash: 'Dash' },
  );
}
function set(k, v) {
  O[k] = v;
  apply();
  save();
  draw();
}
let draws = [];
const draw = () => draws.forEach((f) => f());
export const redraw = () => O && draw(); // another pad was picked up
export function mount(opt, saver) {
  O = opt;
  save = saver;
  document.head.append(el('style', { textContent: CSS }));
  I.setBinds(O.keys);
  const sh = document.querySelector('#opts .sheet'),
    back = document.getElementById('b-oback');
  sh.replaceChildren(el('div', { className: 'top' }, el('h2', { textContent: 'Options', id: 'op-t' }), back));
  const rows = (L) => {
    for (const R of L) {
      if (Array.isArray(R)) {
        sh.append(el('h3', { textContent: R[0] }));
        continue;
      }
      const id = 'op-' + R.k,
        row = el('div', { className: 'o' }, el('b', { textContent: R.t, id }));
      if (R.r) {
        const i = el('input', { type: 'range', min: R.r[0], max: R.r[1], step: R.r[2], id: 'o-' + R.k }),
          o = el('output');
        i.setAttribute('aria-labelledby', id);
        i.oninput = () => set(R.k, +i.value);
        draws.push(() => {
          i.value = O[R.k];
          o.textContent = R.f(O[R.k]);
          i.setAttribute('aria-valuetext', o.textContent);
        });
        row.append(el('div', { className: 'rg' }, i, o));
      } else {
        const g = el('div', { className: 'seg', id: 'o-' + R.k });
        g.setAttribute('role', 'group');
        g.setAttribute('aria-labelledby', id);
        for (const [n, [v, t]] of R.s.entries()) {
          const b = el('button', { textContent: t });
          if (R.say) b.setAttribute('aria-label', R.say[n]);
          b.onclick = () => {
            A.play('ui');
            set(R.k, v);
          };
          draws.push(() => b.setAttribute('aria-pressed', String((R.g ? R.g(O) : O[R.k]) === v)));
          g.append(b);
        }
        row.append(g);
      }
      if (R.d) row.append(el('p', { textContent: R.d }));
      sh.append(row);
    }
  };
  rows(ROWS);
  // keys
  const kt = el(
    'div',
    { id: 'keyt' },
    el('i', { textContent: '' }),
    el('i', { textContent: 'Keys and mouse' }),
    el('i', { textContent: 'Pad' }),
  );
  for (const [a, t] of ACT) {
    kt.append(el('b', { textContent: t }));
    for (const d of ['kb', 'pad']) {
      if (!I.binds[d][a]) {
        const m = el('span');
        draws.push(() => {
          m.textContent = I.LABEL.pad.move;
          m.setAttribute('aria-label', I.words(m.textContent));
        });
        kt.append(m);
        continue;
      }
      const b = el('button');
      b.dataset.bind = d + '.' + a;
      b.onclick = () => ask(b, d, a);
      draws.push(() => {
        const on = asking === b;
        b.classList.toggle('ask', on);
        b.textContent = on
          ? d === 'kb'
            ? 'Press a key'
            : 'Press a button'
          : I.binds[d][a].map(d === 'pad' ? I.picOf : I.nameOf).join(d === 'pad' ? ' ' : ', ');
        b.setAttribute('aria-label', `${t}, ${d === 'kb' ? 'keys' : 'pad'}: ${I.words(b.textContent)}`);
      });
      kt.append(b);
    }
  }
  const put = el('button', { className: 'btn alt', id: 'keyr', textContent: 'Put the keys back' });
  put.style.background = 'var(--gold)';
  put.onclick = () => {
    O.keys = null;
    I.setBinds(null);
    A.play('ok');
    save();
    draw();
  };
  sh.append(el('h3', { textContent: 'Keys and pads' }), kt, put);
  rows(PADROWS);
  mq.addEventListener?.('change', () => {
    apply();
    draw();
  });
  // names for things that only had looks
  for (const [p, l] of Object.entries({
    title: '',
    cards: 'card-t',
    minfo: 'mi-n',
    choice: 'ch-n',
    reward: 'rw-t',
    meet: 'mt-n',
    doors: 'dr-t',
    opts: 'op-t',
    ending: 'en-t',
  })) {
    const s = document.getElementById(p);
    if (!s) continue;
    if (p !== 'title') {
      s.setAttribute('role', 'dialog');
      s.setAttribute('aria-modal', 'true');
    }
    l ? s.setAttribute('aria-labelledby', l) : s.setAttribute('aria-label', 'Eat the Swordmasters');
  }
  for (const [p, l] of [
    ['pause', 'Paused'],
    ['dead', 'The tide takes you back'],
    ['blades', 'Which sword?'],
    ['larder', 'The larder'],
  ]) {
    const s = document.getElementById(p);
    if (!s) continue;
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-modal', 'true');
    s.setAttribute('aria-label', l);
  }
  const say = el('div', { id: 'say' });
  say.setAttribute('role', 'status');
  document.body.append(say);
  document.getElementById('floats').setAttribute('aria-hidden', 'true');
  document.getElementById('c').setAttribute('role', 'img');
  apply();
  draw();
}
function ask(b, d, a) {
  if (asking) {
    I.capture(d, null);
    asking = null;
  }
  asking = b;
  draw();
  // let the click or press that opened this finish first
  setTimeout(() => {
    if (asking !== b) return;
    I.capture(d, (c) => {
      asking = null;
      if (c !== null) {
        I.rebind(d, a, c);
        O.keys = JSON.parse(JSON.stringify(I.binds));
        save();
        A.play('ok');
      }
      quiet = performance.now();
      draw();
    });
  }, 120);
}
// true while a key is being chosen, and for a moment after, so the key chosen does not also press something
let quiet = -9e9;
export const busy = () => !!asking || performance.now() - quiet < 250;
export function cancelAsk() {
  if (!asking) return;
  I.capture('kb', null);
  asking = null;
  draw();
}
export const say = (s) => {
  const e = document.getElementById('say');
  if (e) e.textContent = I.words(s);
};
