// The part that is still standing when the rest is not. It is a script of its own, it runs first, and it knows three things: where the
// saves are (shipsaves.js), how to start the game again from nothing without loading the page, and what to say when something breaks.
// Everything the game hangs on the window is written down while it starts, so that starting again leaves nothing of the last time behind.
import { Saves, WHY } from './shipsaves.js';
const w = window,
  d = document,
  saves = new Saves({ ls: () => localStorage }),
  attrs = (e) => [...e.attributes].map((a) => [a.name, a.value]),
  first = { html: null, body: attrs(d.body), root: attrs(d.documentElement), head: new Set(d.head.childNodes) },
  heard = [];
let life = 0, // how many times it has been started
  bad = 0, // frames in a row that went wrong
  last = null, // the last thing that went wrong
  dead = false;
{
  const c = d.body.cloneNode(true);
  c.querySelectorAll('script').forEach((s) => s.remove());
  first.html = c.innerHTML;
}
// ---- what the game is given instead of the real ones. Each belongs to one life, and stops answering when that is over
const own = { raf: w.requestAnimationFrame.bind(w), set: w.setTimeout.bind(w), every: w.setInterval.bind(w) };
function lend() {
  const me = life,
    still =
      (f) =>
      (...a) =>
        life === me && !dead ? f(...a) : undefined;
  for (const T of [w, d]) {
    delete T.addEventListener;
    const add = T.addEventListener;
    T.addEventListener = function (k, f, o) {
      if (T === w || T === d) heard.push([T, k, f, o]);
      return add.call(this || T, k, f, o);
    };
  }
  w.requestAnimationFrame = (f) => own.raf(still(f));
  w.setTimeout = (f, ms, ...a) => own.set(typeof f === 'function' ? still(() => f(...a)) : f, ms);
  w.setInterval = (f, ms, ...a) =>
    own.every(
      still(() => f(...a)),
      ms,
    );
}
// and the real ones again, for whoever is left
function back() {
  w.requestAnimationFrame = own.raf;
  w.setTimeout = own.set;
  w.setInterval = own.every;
}
function clear() {
  back();
  for (const [T, k, f, o] of heard.splice(0)) T.removeEventListener(k, f, o);
  ship.bye.splice(0).forEach((f) => {
    try {
      f();
    } catch (e) {}
  });
  [...d.head.childNodes].forEach((n) => first.head.has(n) || n.remove());
  for (const [e, L] of [
    [d.body, first.body],
    [d.documentElement, first.root],
  ]) {
    [...e.attributes].forEach((a) => e.removeAttribute(a.name));
    L.forEach(([k, v]) => e.setAttribute(k, v));
  }
  d.body.innerHTML = first.html;
}
const ship = (w.__ship = {
  saves,
  why: WHY,
  bye: [], // things to do when this life is over: let go of the picture and the sound
  version: '',
  get life() {
    return life;
  },
  // called by the page once everything is here
  start() {
    life++;
    bad = 0;
    dead = false;
    saves.open();
    lend();
    try {
      w.__boot();
    } catch (e) {
      ship.broke(e, true);
    }
  },
  // the same as loading the page again, but some windows that show this game do not know how to do that
  again() {
    dead = true;
    clear();
    ship.start();
  },
  // a frame went well
  beat() {
    bad = 0;
  },
  // something went wrong. Once is nothing: the next frame may well be fine. A picture that has stopped is another matter
  broke(e, now) {
    last = e;
    if (dead || (++bad < 6 && !now)) return;
    page('broke');
  },
  // for anything else that stops the game: 'glass' the picture was taken away, 'other' it is open in another window
  page,
  get last() {
    return last;
  },
});
own.listen = EventTarget.prototype.addEventListener;
own.listen.call(w, 'error', (e) => e.error && ship.broke(e.error));
own.listen.call(w, 'unhandledrejection', (e) => {
  last = e.reason; // a promise that nobody was waiting for never stopped a picture
});
own.listen.call(w, 'storage', (e) => e.key && /\.open$/.test(e.key) && !dead && saves.taken() && page('other'));
own.listen.call(d, 'visibilitychange', () => !d.hidden && !dead && saves.taken() && page('other'));
own.listen.call(w, 'pageshow', (e) => e.persisted && !dead && saves.taken() && page('other'));

// ------------------------------------------------------------ the page
const SAY = {
  broke: ['Something came loose', 'It was the game, and not anything you did. You are safe up to the last room you walked into.'],
  glass: [
    'The picture went away',
    'Your machine needed it for something else. It does that when it is busy, or has been asleep. You are safe up to the last room.',
  ],
  blind: [
    'It cannot draw here',
    'This needs WebGL 2, which this browser does not have, or has been told not to use. Another browser on the same machine often does.',
  ],
  other: [
    'You are somewhere else as well',
    'The game is open in another window, and that one is further on. Two of you would write over each other.',
  ],
};
const CSS = `#ship-x{position:fixed;inset:0;z-index:99;overflow:auto;background:#8fe3d2;color:#1b0d2b;font:500 18px/1.45 Familjen,system-ui,sans-serif;display:grid;align-items:safe center;justify-items:center;padding:20px;touch-action:pan-y;user-select:text;-webkit-user-select:text}
#ship-x::before{content:'';position:fixed;left:50%;top:-8vh;width:74vmin;height:74vmin;margin-left:-37vmin;border-radius:50%;background:#ff5a3c}
#ship-x .in{position:relative;width:min(620px,100%);background:#fff4dc;padding:26px 30px 28px;box-shadow:6px 6px 0 #1b0d2b;outline:2px solid #1b0d2b;outline-offset:-6px;display:grid;gap:14px}
#ship-x svg{width:92px;height:92px;overflow:visible;margin:-74px 0 -6px}
#ship-x h1{font:400 clamp(26px,5vw,40px)/1.05 Dela,Impact,sans-serif}#ship-x .r{display:flex;flex-wrap:wrap;gap:10px}
#ship-x button{font:700 17px/1.2 Familjen,system-ui,sans-serif;min-height:48px;padding:11px 20px;background:#fff4dc;color:#1b0d2b;box-shadow:inset 0 0 0 2.5px #1b0d2b;border:0;cursor:pointer}#ship-x button:first-child{background:#1b0d2b;color:#fff4dc}#ship-x button:is(:hover,:focus-visible){background:#ff3b2f;color:#fff4dc}#ship-x button:focus-visible{outline:4px solid #ff5fa8;outline-offset:3px}
#ship-x textarea{width:100%;height:92px;font:13px/1.4 ui-monospace,monospace;background:#fff;color:#1b0d2b;border:2.5px solid #1b0d2b;padding:8px;user-select:text;-webkit-user-select:text;resize:vertical}#ship-x [hidden]{display:none}#ship-x small{font-size:14px}#ship-x summary{font-size:15px;font-weight:700;cursor:pointer;min-height:44px;display:flex;align-items:center}
@media(max-height:480px){#ship-x svg{display:none}#ship-x .in{padding:14px 20px;gap:8px}#ship-x{font-size:15px}}`;
// one of us, asleep
const ART = `<svg viewBox="0 0 92 92" aria-hidden="true"><path d="M14 80q-10-4-6-12 8 6 10-6Q14 14 46 6q32 8 28 56 2 12 10 6 4 8-6 12-8 2-12-8-2 14-10 14-6-2-6-14-4 14-10 14-8 0-8-14-4 12-10 8z" fill="#8234e0" stroke="#1b0d2b" stroke-width="5" stroke-linejoin="round"/><path d="M28 44q6 6 12 0M52 44q6 6 12 0" fill="none" stroke="#e9ff4d" stroke-width="5" stroke-linecap="round"/><path d="M36 18q6-5 10-5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
export async function copy(text, box) {
  try {
    // some windows neither say yes nor no
    const ok = await Promise.race([navigator.clipboard.writeText(text).then(() => 1), new Promise((r) => own.set(r, 1500))]);
    if (ok) return true;
  } catch (e) {}
  // a window that will not lend its clipboard will usually still copy what is selected
  if (box) {
    box.focus();
    box.select();
    try {
      return d.execCommand('copy');
    } catch (e) {}
  }
  return false;
}
ship.copy = copy;
function page(k) {
  if (dead) return;
  if (k === 'broke' && /webgl/i.test(String((last && last.message) || ''))) k = 'blind';
  dead = true;
  back();
  // the sound goes too, whatever state it is in
  ship.bye.forEach((f) => {
    try {
      f(true);
    } catch (e) {}
  });
  const [t, p] = SAY[k],
    x = d.createElement('div'),
    B = (s, f) => Object.assign(d.createElement('button'), { textContent: s, onclick: f }),
    row = d.createElement('div'),
    box = Object.assign(d.createElement('textarea'), { readOnly: true, hidden: true }),
    out = d.createElement('p'),
    bak = saves.before(saves.slot);
  x.id = 'ship-x';
  x.setAttribute('role', 'alertdialog');
  x.innerHTML = `<style>${CSS}</style><div class="in">${ART}<h1></h1><p></p></div>`;
  box.setAttribute('aria-label', 'Your save, as text');
  x.querySelector('h1').textContent = t;
  x.querySelector('p').textContent = p;
  row.className = 'r';
  out.setAttribute('role', 'status');
  out.hidden = true;
  row.append(
    B(k === 'other' ? 'Play here instead' : 'Carry on', () => ship.again()),
    B('Copy my save', async () => {
      box.hidden = out.hidden = false;
      box.value = await saves.text();
      out.textContent = (await copy(box.value, box))
        ? 'Copied. Put it somewhere you will find it: a note, a message to yourself.'
        : 'This window will not copy by itself. Select all of this and copy it.';
    }),
  );
  if (bak && k === 'broke')
    row.append(
      B('Use the copy from before', () => {
        saves.restore();
        ship.again();
      }),
    );
  const I = x.querySelector('.in');
  I.append(row, out, box);
  if (k === 'broke' || k === 'blind') {
    const s = d.createElement('details'),
      q = d.createElement('small');
    s.innerHTML = '<summary>What it said</summary>';
    q.textContent = `${ship.version} ${String((last && (last.stack || last.message)) || last || '').slice(0, 700)}`;
    s.append(q);
    I.append(s);
  }
  d.body.append(x);
  delete d.body.dataset.panel;
  row.firstChild.focus();
  // nothing else is running, and somebody may have nothing but a pad: the cross or the stick goes along, and any of the four under a thumb presses
  let held = 9;
  const pad = () => {
    if (!x.isConnected) return;
    own.set(pad, 60);
    let g;
    try {
      g = [...navigator.getGamepads()].find((q) => q && q.connected && q.buttons.length > 9);
    } catch (e) {}
    if (!g) return;
    const b = (i) => g.buttons[i] && g.buttons[i].pressed,
      v = b(15) || b(13) || g.axes[0] > 0.6 ? 1 : b(14) || b(12) || g.axes[0] < -0.6 ? -1 : [0, 1, 2, 3].some(b) ? 5 : 0,
      L = [...row.children],
      at = Math.max(0, L.indexOf(d.activeElement));
    if (v && !held) v === 5 ? L[at].click() : L[(at + v + L.length) % L.length].focus();
    held = v;
  };
  pad();
}
