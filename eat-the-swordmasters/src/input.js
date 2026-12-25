// Keyboard + mouse, gamepad and touch all reduce to the same small set of actions. What a pad says is sorted out in padread.js first.
import { PadRead, mapOf, goodCode, XTRA, OWN } from './padread.js';
// keep hold of a finger that wanders off. It may already have gone
export const holdOn = (el, id) => {
  try {
    el.setPointerCapture(id);
  } catch (e) {}
};
export const inp = {
  mx: 0,
  mz: 0,
  aim: null,
  atk: false,
  atkH: false, // still holding it
  dash: false,
  dashTo: null, // a direction for the next dash, when it was swiped
  tech: false,
  guardP: false,
  guard: false,
  swap: 0,
  wheel: false, // that came from the wheel of a mouse
  pause: false,
  you: false, // a look at yourself; on the shore, at the stair
  cpArt: null, // which art, by its number: the cross can be set to do that
  nav: null,
  ok: false,
  enter: false,
  back: false,
  any: false,
  tab: 0, // in a menu: the page before or after
  turn: 0, // in a menu: the other stick, for turning somebody round
  key: null, // in a menu: which key it was, by its place
  smart: false, // one thumb: a tap, which is a cut or a parry depending on what is coming (firstplay.js)
};
export let device = 'kb';
const ARROW = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' };
// ---- what does what. Every action holds a list; the first is the one the game talks about.
export const DEFAULT = {
  kb: {
    up: ['KeyW'],
    left: ['KeyA'],
    down: ['KeyS'],
    right: ['KeyD'],
    // three ways to sit: a mouse; J K L beside the letters that walk; Z X C and V under the other hand from the arrows
    atk: ['Mouse0', 'KeyJ', 'KeyZ'],
    guard: ['Mouse2', 'KeyK', 'KeyX'],
    dash: ['Space', 'ShiftLeft', 'KeyL', 'KeyC'],
    tech: ['KeyQ', 'KeyE', 'KeyI', 'Mouse1', 'KeyV'],
    swap: ['KeyR', 'Tab'],
    pause: ['KeyP'],
  },
  pad: { atk: [2, 7], guard: [5, 1, 4], dash: [0], tech: [3], swap: [6, 11], pause: [9], you: [8] },
};
const copy = (o) => JSON.parse(JSON.stringify(o));
export let binds = copy(DEFAULT);
// takes whatever was saved, keeps what makes sense, and fills the rest from the defaults
export function setBinds(b) {
  binds = copy(DEFAULT);
  for (const d of ['kb', 'pad'])
    for (const a in binds[d]) {
      const L = b && b[d] && b[d][a];
      if (Array.isArray(L)) {
        const ok = L.filter((c) => (d === 'kb' ? typeof c === 'string' && c !== 'Escape' : goodCode(c)));
        if (ok.length) binds[d][a] = ok;
      }
    }
  // something that is new since it was saved does not take a button that was given to something else
  const B = binds.pad,
    was = (b && b.pad) || {};
  for (const a in B) if (!was[a]) B[a] = B[a].filter((c) => !Object.keys(B).some((o) => o !== a && was[o] && B[o].includes(c)));
  for (const a in B) if (!B[a].length && a !== 'you') B[a] = [free('pad', a)];
  relabel();
}
// a button that nothing has
const free = (d, a) =>
  [...DEFAULT[d][a], 11, 10, 6, 4, 7, 5, 3, 2, 1, 0, 8, 12, 15, 13, 14].find(
    (c) => !Object.values(binds[d]).some((L) => L.includes(c)),
  );
// gives an input to an action, first in its list. Whoever had it takes the one it replaces, so nothing is ever left without a key.
// at 1: a second one, beside the first. The one it has already is taken off again
export function rebind(d, act, code, at = 0) {
  const B = binds[d],
    old = B[act][at];
  if (at && B[act].includes(code)) {
    if (B[act].length > 1) B[act] = [B[act].find((c) => c !== code)];
    return relabel();
  }
  if (old === code) return;
  if (at) {
    B[act] = [B[act][0], code];
    for (const a in B)
      if (a !== act && B[a].includes(code)) {
        B[a] = B[a].filter((c) => c !== code);
        if (!B[a].length) B[a] = [old ?? free(d, a)];
      }
    return relabel();
  }
  for (const a in B)
    if (a !== act && B[a].includes(code)) {
      B[a] = B[a].filter((c) => c !== code);
      if (!B[a].length) {
        B[a] = [old ?? free(d, a)];
        B[act] = B[act].filter((c) => c !== old);
      }
    }
  B[act] = [code, ...B[act].filter((c) => c !== code)].slice(0, 3);
  relabel();
}
const SAY = {
    Mouse0: 'Left click',
    Mouse1: 'Middle click',
    Mouse2: 'Right click',
    Space: 'Space',
    ShiftLeft: 'Shift',
    ShiftRight: 'Right Shift',
    ControlLeft: 'Ctrl',
    AltLeft: 'Alt',
    Enter: 'Enter',
    Tab: 'Tab',
    ArrowUp: 'Up',
    ArrowDown: 'Down',
    ArrowLeft: 'Left',
    ArrowRight: 'Right',
    Comma: ',',
    Period: '.',
    Slash: '/',
    Semicolon: ';',
    Quote: "'",
  },
  REST = ['D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'Home', 'Left stick', 'Right stick'],
  // what each maker calls the same twelve buttons
  PADS = [
    ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', ...REST],
    ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', ...REST],
    ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', 'Minus', 'Plus', 'L3', 'R3', ...REST],
    ['Bottom button', 'Right button', 'Left button', 'Top button', 'L1', 'R1', 'L2', 'R2', 'Select', 'Start', 'L3', 'R3', ...REST],
  ]; // prettier-ignore
// whose pad it is, from what it calls itself. 3: nobody we know, so the picture says where the button is and not what is written on it
export const makerOf = (id) =>
  /054c|dualsense|dualshock|playstation|^wireless controller/i.test(id)
    ? 1
    : /057e|nintendo|joy-?con|pro controller/i.test(id)
      ? 2
      : !id || /045e|xbox|xinput|x-box|360/i.test(id)
        ? 0
        : 3;
let maker = 0,
  forced = null; // chosen in the options
export const madeBy = () => forced ?? maker;
export function pretend(m) {
  forced = [0, 1, 2, 3].includes(m) ? m : null;
  relabel();
}
// what there is after the sixteen that everybody has
const more = (c) =>
  c === XTRA
    ? ['Share', 'Touchpad', 'Capture', 'Button 18'][madeBy()]
    : c > XTRA && c < XTRA + 5 && !madeBy()
      ? 'Paddle ' + (c - XTRA)
      : 'Button ' + (c >= OWN ? c - OWN + 1 : c - 2);
export const nameOf = (c) =>
  typeof c === 'number' ? PADS[madeBy()][c] || more(c) : SAY[c] || c.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num ');
// the same thing as a picture: one letter of a font that is only pictures of buttons (tools/padfont.py)
export const picOf = (c) => (PADS[0][c] ? String.fromCharCode(0xe000 + 32 * madeBy() + c) : nameOf(c));
// and back into words, for anybody who is having it read to them
export const words = (s) =>
  String(s).replace(
    /[\ue000-\ue07f]/g,
    (c) => ` ${PADS[(c.charCodeAt(0) - 0xe000) >> 5][(c.charCodeAt(0) - 0xe000) & 31] || ''} `,
  );
// menus: yes is the bottom button, and no is the one to the right of it. Except on the pads where everybody has learned the opposite
const OK = [0, 0, 1, 0],
  BACK = [1, 1, 0, 1];
// pad: dead and full are how far a stick goes before it counts and before it is all the way, trig is how far a trigger does. other: what the other stick
// does (0 aims, 1 dashes that way, 2 nothing). cross: 0 walks, 1 picks an art, 2 nothing. half: the left hand has all of it, menus too. maps: padread.js
export const feel = {
  dead: 0.2,
  full: 0.9,
  trig: 0.4,
  other: 0,
  cross: 0,
  half: 0,
  maps: null,
  swipe: true,
  buzz: 1,
  stick: 0,
  one: false,
  latch: false,
}; // stick: 1, move with the right one. buzz: how hard. latch: the sword stays up until it is pressed again
export const thumbs = { two: false }; // have there ever been two on the glass at once? Somebody with one hand free never does that
export const LABEL = {
  kb: {},
  pad: {},
  touch: { move: 'Drag on the left', atk: 'Cut', guard: 'Parry', dash: 'Dash', tech: 'Art', swap: 'the art name' },
};
const HAND = { m: ['Mouse0', 'Mouse2'], j: ['KeyJ', 'KeyK', 'KeyL', 'KeyI'], z: ['KeyZ', 'KeyX', 'KeyC', 'KeyV'] };
// in a menu yes and no are where they always are, the shoulders turn the page and the cross goes about. So two more things you can do on a page
// are on whichever of their own buttons is not one of those, or on one that is
let KEY = { tech: 3, swap: 6 },
  YES = [0],
  NO = [1],
  PREV = 4,
  NEXT = 5;
const CROSS = (i) => i > 11 && i < 16;
let hand = ''; // which of the three somebody turned out to use
const used = (c) => {
  const h = ARROW[c] ? 'z' : Object.keys(HAND).find((k) => HAND[k].includes(c));
  if (h && h !== hand) {
    hand = h;
    relabel();
    if (device === 'kb') onDev('kb');
  }
};
function relabel() {
  const two = (L, f = nameOf) => L.slice(0, 2).map(f).join(' or '),
    M = binds.kb;
  const mv = [M.up, M.left, M.down, M.right].map((L) => nameOf(L[0]));
  // once it is clear which keys somebody uses, only those are named
  const mine = (a) => HAND[hand] && M[a].find((c) => HAND[hand].includes(c));
  LABEL.kb.move = hand === 'z' ? 'Arrows' : mv.every((s) => s.length === 1) ? mv.join('') : mv.join(', ');
  const P = binds.pad,
    h = feel.half;
  YES = h ? [6, OK[madeBy()]] : [OK[madeBy()]];
  NO = h ? [4, BACK[madeBy()]] : [BACK[madeBy()]];
  [PREV, NEXT] = h ? [14, 15] : [4, 5];
  const no = [...YES, ...NO, PREV, NEXT, ...P.pause];
  for (const a of ['tech', 'swap']) {
    KEY[a] = [...P[a], 3, 2, 6, 7, 8, 11, 10].find((i) => !no.includes(i) && (h || !CROSS(i)));
    no.push(KEY[a]);
  }
  LABEL.pad.move = picOf(feel.stick ? 18 : 17);
  LABEL.pad.ok = picOf(YES[0]);
  LABEL.pad.back = picOf(NO[0]);
  LABEL.pad.mtech = picOf(KEY.tech);
  LABEL.pad.mswap = picOf(KEY.swap);
  for (const a of ['atk', 'guard']) LABEL.kb[a] = mine(a) ? nameOf(mine(a)) : two(M[a]);
  for (const a of ['dash', 'tech', 'swap']) LABEL.kb[a] = nameOf((hand === 'z' && mine(a)) || M[a][0]);
  for (const a in binds.pad)
    LABEL.pad[a] = a === 'guard' ? two(binds.pad[a], picOf) : binds.pad[a].length ? picOf(binds.pad[a][0]) : '';
}

// the next key, mouse button or pad button goes to f instead of the game. Escape gives null.
let grab = null;
export const capture = (d, f) => {
  grab = f && { d, f };
};
const take = (d, c) => {
  if (!grab) return false;
  const g = grab;
  if (c === null || g.d === d) {
    grab = null;
    g.f(c);
  }
  return true;
};

const down = new Set(),
  hold = { guard: false },
  stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 },
  finger = new Map();
let mouse = null,
  mouseT = -9,
  padAt = -1, // which one is being held
  padId = '',
  onDev = () => {},
  pnav = 0,
  nub = null;
relabel();
const setDev = (d) => {
  if (d !== device) {
    if (padGuard) padGuard = hold.guard = false; // it was the pad that was holding it up
    device = d;
    if (d !== 'pad') found();
    onDev(d);
  }
};
export const onDevice = (f) => {
  onDev = f;
};
const act = (c) => {
  for (const a in binds.kb) if (binds.kb[a].includes(c)) return a;
  return null;
};
const isDown = (a) => binds.kb[a].some((c) => down.has(c));
let playing = () => true;
let latch = false; // pressed once: up. Again, and it is one more parry on its way down
const press = (a, to = null) => {
  if (a !== 'guard') latch = false;
  if (a === 'guard') {
    inp.guardP = true;
    hold.guard = true;
    latch = !latch;
  } else if (a === 'swap') ((inp.swap = 1), (inp.wheel = false));
  else if (a in inp && a !== 'up' && a !== 'down') {
    inp[a] = true;
    if (a === 'dash') inp.dashTo = to;
  }
};
// let go of everything: the window lost focus, the tab was hidden, the screen turned
export function release() {
  down.clear();
  hold.guard = hold.atk = latch = false;
  finger.clear();
  stick.id = null;
  stick.x = stick.y = 0;
  if (nub) nub.style.opacity = 0;
  document.querySelectorAll('.tb.on').forEach((b) => b.classList.remove('on'));
}
export function init(canvas, game) {
  playing = game;
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'TEXTAREA' && e.code !== 'Escape') return;
    if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
    if (grab) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) take('kb', e.code === 'Escape' ? null : e.code);
      return;
    }
    const a = act(e.code);
    // browser shortcuts stay the browser's
    if (e.ctrlKey || e.metaKey) return;
    if (ARROW[e.code] || e.code === 'Space' || (game() && (a || e.code === 'Tab'))) e.preventDefault();
    if (e.repeat) return;
    setDev('kb');
    inp.any = true;
    down.add(e.code);
    if (a) {
      press(a);
      if (a === 'atk') mouseT = -9;
    }
    if (game()) used(e.code);
    if (!game()) {
      inp.key = e.code;
      inp.tab = { BracketLeft: -1, BracketRight: 1, PageUp: -1, PageDown: 1, KeyQ: -1, KeyE: 1 }[e.code] || inp.tab;
    }
    inp.nav = ARROW[e.code] || { up: 'u', down: 'd', left: 'l', right: 'r' }[a] || inp.nav;
    if (e.code === 'Space') inp.ok = true;
    if (e.code === 'Enter') inp.enter = true;
    if (e.code === 'Escape') inp.pause = inp.back = true;
  });
  addEventListener('keyup', (e) => {
    down.delete(e.code);
    if (act(e.code) === 'guard') hold.guard = false;
  });
  addEventListener('blur', release);
  addEventListener('orientationchange', release);
  document.addEventListener('visibilitychange', release);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => {
    if (game() || grab) e.preventDefault();
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      mouse = [e.clientX, e.clientY];
      if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) mouseT = performance.now();
    }
  });
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse' && grab && grab.d === 'kb') {
        e.preventDefault();
        e.stopPropagation();
        take('kb', 'Mouse' + e.button);
      }
    },
    true,
  );
  addEventListener('pointerdown', (e) => {
    inp.any = true;
    if (e.pointerType !== 'mouse') {
      setDev('touch');
      return;
    }
    setDev('kb');
    mouse = [e.clientX, e.clientY];
    if (e.target !== canvas) return;
    mouseT = performance.now();
    const a = act('Mouse' + e.button);
    down.add('Mouse' + e.button);
    if (a) press(a);
    if (game()) used('Mouse' + e.button);
    if (e.button === 1) e.preventDefault();
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') return;
    down.delete('Mouse' + e.button);
    if (act('Mouse' + e.button) === 'guard') hold.guard = false;
  });
  addEventListener(
    'wheel',
    (e) => {
      if (game()) ((inp.swap = Math.sign(e.deltaY) || 1), (inp.wheel = true));
    },
    { passive: true },
  );
  touch();
}
// The moving thumb can land anywhere on its half and the stick comes to it, then follows if the thumb wanders off.
// The other half is all button: the four round ones, and the space between them, where a tap cuts and a swipe dashes that way.
function touch() {
  const T = document.getElementById('touch'),
    pad = document.getElementById('pad'),
    free = document.createElement('div');
  nub = document.getElementById('nub');
  free.id = 'free';
  pad.after(free);
  const seat = () => {
    nub.style.cssText = `left:${stick.cx}px;top:${stick.cy}px;opacity:1`;
  };
  const grabIt = (el, e) => {
    try {
      holdOn(el, e.pointerId);
    } catch (_) {}
    e.preventDefault();
  };
  pad.addEventListener('pointerdown', (e) => {
    grabIt(pad, e);
    // a second finger on this half must not steal the stick from the first
    if (stick.id !== null) return flick(e);
    stick.id = e.pointerId;
    stick.cx = e.clientX;
    stick.cy = e.clientY;
    stick.x = stick.y = 0;
    stick.t = e.timeStamp;
    stick.x0 = e.clientX;
    stick.y0 = e.clientY;
    seat();
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stick.id) return flicked(e);
    const R = 46,
      dx = e.clientX - stick.cx,
      dy = e.clientY - stick.cy,
      l = Math.hypot(dx, dy);
    if (l > R * 1.35) {
      const k = 1 - (R * 1.35) / l;
      stick.cx += dx * k;
      stick.cy += dy * k;
      seat();
    }
    const m = l < 7 ? 0 : Math.min(1, l / R) / (l || 1);
    stick.x = dx * m;
    stick.y = dy * m;
    nub.firstElementChild.style.transform = `translate(${stick.x * 34}px,${stick.y * 34}px)`;
  });
  const up = (e) => {
    if (e.pointerId !== stick.id) return flickEnd(e);
    if (feel.one && e.type === 'pointerup') {
      // a tap does what is wanted just now, and a flick is a dash
      const dx = e.clientX - stick.x0,
        dy = e.clientY - stick.y0,
        t = e.timeStamp - stick.t,
        l = Math.hypot(dx, dy);
      if (t < 240 && l < 16) inp.smart = true;
      else if (t < 260 && l > 26) press('dash', Math.atan2(dx, dy));
    }
    stick.id = null;
    stick.x = stick.y = 0;
    nub.style.opacity = 0;
    nub.firstElementChild.style.transform = '';
  };
  pad.addEventListener('pointerup', up);
  pad.addEventListener('pointercancel', up);
  const flick = (e) => finger.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, done: !feel.swipe });
  const flicked = (e) => {
    const f = finger.get(e.pointerId);
    if (!f || f.done) return;
    const dx = e.clientX - f.x,
      dy = e.clientY - f.y;
    // goes off the moment it is clearly a swipe, not when the thumb lifts
    if (Math.hypot(dx, dy) > 24) {
      f.done = true;
      if (e.timeStamp - f.t < 260) press('dash', Math.atan2(dx, dy));
    }
  };
  const flickEnd = (e) => {
    const f = finger.get(e.pointerId);
    finger.delete(e.pointerId);
    if (f && f.was) hold.guard = false;
    if (f && !f.done && !f.was && e.type === 'pointerup' && e.timeStamp - f.t < 450) feel.one ? (inp.smart = true) : press('atk');
  };
  free.addEventListener('pointerdown', (e) => {
    // just off the edge of the two that save you is still them: a thumb that is looking at the fight does not look at the glass. If it
    // turns out to be a swipe it is a swipe
    const near = B.filter(
      (b) => ['guard', 'dash'].includes(b.dataset.a) && b.offsetParent && getComputedStyle(b).visibility !== 'hidden',
    )
      .map((b) => {
        const r = b.getBoundingClientRect();
        return [Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) - r.width / 2, b];
      })
      .sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 22) {
      grabIt(free, e);
      finger.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, done: !feel.swipe, was: 1 });
      near[1].classList.add('on');
      press(near[1].dataset.a);
      return void setTimeout(() => near[1].classList.remove('on'), 140);
    }
    grabIt(free, e);
    flick(e);
  });
  free.addEventListener('pointermove', flicked);
  free.addEventListener('pointerup', flickEnd);
  free.addEventListener('pointercancel', flickEnd);
  // round buttons act on the way down, and a thumb may slide from one to the next without lifting
  const at = new Map(),
    set = (id, b) => {
      const o = at.get(id);
      if (o === b) return;
      if (o) {
        o.classList.remove('on');
        if (o.dataset.a in hold) hold[o.dataset.a] = false;
      }
      if (b) {
        at.set(id, b);
        b.classList.add('on');
        press(b.dataset.a);
        if (b.dataset.a === 'atk') hold.atk = true;
      } else at.delete(id);
    };
  T.addEventListener('pointerdown', (e) => stick.id !== null && e.pointerId !== stick.id && (thumbs.two = true), true);
  const B = [...T.querySelectorAll('[data-a]')];
  // the edge of the glass is where a browser thinks you want to go back
  for (const q of [pad, free, ...B])
    q.addEventListener('touchstart', (e) => e.cancelable && e.preventDefault(), { passive: false });
  B.forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId);
      set(e.pointerId, b);
    });
  });
  addEventListener('pointermove', (e) => {
    if (!at.has(e.pointerId)) return;
    const h = document.elementFromPoint(e.clientX, e.clientY);
    if (B.includes(h)) set(e.pointerId, h);
  });
  const off = (e) => at.has(e.pointerId) && set(e.pointerId, null);
  addEventListener('pointerup', off);
  addEventListener('pointercancel', off);
}
// greys out what would do nothing, and says when a cut would be a meal
let tsK = '';
export function touchState(dash, art, eat) {
  const k = `${dash}${art}${eat}`;
  if (k === tsK || device !== 'touch') return;
  tsK = k;
  const f = (id, on) => {
    const b = document.getElementById(id);
    b.classList.toggle('dry', !on);
    b.setAttribute('aria-disabled', String(!on));
  };
  f('t-da', dash);
  f('t-te', art);
  const c = document.getElementById('t-atk');
  c.textContent = eat ? 'Eat' : 'Cut';
  c.classList.toggle('eat', eat);
}
// ---- pads. peek() reads them every time the screen is drawn, whether or not the game works that frame out (main.js, frame), and keeps count of what was
// pressed. poll() takes what has been counted since it last asked. So a press is never lost to a page that was resting, and never happens twice
let peeked = 0,
  pupil = null, // somebody is showing us what is where (Teach in padread.js)
  hush = 0, // whatever is being pushed has to come back to the middle before it moves anything
  held = [],
  padGuard = false,
  flung = 0;
const reads = new Map(),
  heard = new Map(); // which presses of each have been taken
// the pad that was being played with has gone. gone: say so. main.js stops the fight, menupad.js says it
export const lost = { gone: false, name: '' };
export const found = () => ((lost.gone = false), (lost.name = ''));
export const lose = (id) => ((lost.gone = true), (lost.name = padName(id)));
export const padName = (id = '') =>
  id
    .replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '')
    .replace(/\s*\(.*$/, '')
    .trim() || 'The pad';
// can this window see pads at all? '' if it can. Inside somebody else's page it is often forbidden
export function padWhy() {
  try {
    return navigator.getGamepads ? (navigator.getGamepads(), '') : 'none';
  } catch (e) {
    return 'shut';
  }
}
const every = () => {
  try {
    return navigator.getGamepads
      ? [...navigator.getGamepads()]
          .map((g, i) => (g && g.index === undefined ? ((g.index = i), g) : g))
          .filter((g) => g && g.connected)
      : [];
  } catch (e) {
    return []; // some windows are not allowed to ask
  }
};
// every pad there is, a real one, with a number even if the browser has not given it one
export const padsOf = () => every().filter((g) => g.buttons.length > 9 || (feel.maps && feel.maps[g.id]));
export const teaching = (f) => (pupil = f);
// a page has opened. Whoever is still pushing something was not pushing it at that
export const settle = () => (hush = 1);
// true if anything has just been touched
export function peek() {
  peeked = 1;
  const now = performance.now(),
    L = padsOf();
  let any = false;
  if (pupil) {
    pupil(every(), now);
    any = true;
  }
  for (const g of L) {
    let r = reads.get(g.index);
    if (!r || r.id !== g.id) (reads.set(g.index, (r = new PadRead(g))), heard.set(r, { n: [], t: 0 }));
    const t = r.t;
    r.read(g, mapOf(g, feel.maps), feel, now);
    any = any || r.t !== t;
  }
  // a wireless one can be away for a moment and be none the worse
  for (const [i, r] of reads)
    if (!L.includes(r.g) && !L.some((g) => g.index === i) && ++r.away > 6) {
      reads.delete(i);
      heard.delete(r);
      if (i === padAt && device === 'pad') lose(r.id);
    }
  return any;
}
// for whoever wants to look at one, or has two of them: a PadRead (padread.js)
export const padRead = (i) => reads.get(i);
export const padNow = () => reads.get(padAt) || [...reads.values()].find((r) => r.id === padId) || reads.values().next().value;
// where somebody means to go. The cross walks, unless it has been given something else to do
export const walk = (r, down = r.b, page = false) => {
  const s = feel.stick ? r.r : r.l,
    c = (i) => (down[i] && (page ? !feel.half : !feel.cross && !Object.values(binds.pad).some((L) => L.includes(i))) ? 1 : 0);
  return [s.ox + c(15) - c(14), s.oy + c(13) - c(12)];
};
function readPads() {
  let r = padNow();
  if (!r) return ((held = []), (padGuard = false), null);
  // the one somebody has just touched. Some machines have a pad that is not a pad, and it comes first
  const touched = [...reads.values()].filter((q) => q.t !== heard.get(q).t);
  if (touched.length && !touched.includes(r)) r = touched[0];
  padAt = r.index;
  padId = r.id;
  if (maker !== makerOf(r.id)) {
    maker = makerOf(r.id);
    relabel();
    onDev(device);
  }
  const was = heard.get(r).n,
    hits = [];
  r.n.forEach((n, i) => n !== (was[i] || 0) && (hits[i] = true));
  let any = null;
  for (const [q, h] of heard) {
    q.n.forEach((n, i) => n !== (h.n[i] || 0) && (any ??= i));
    h.n = q.n.slice();
    h.t = q.t;
  }
  if (grab && grab.d === 'pad') {
    if (any !== null) take('pad', any);
    held = [];
    return null;
  }
  if (pupil) return null;
  if (touched.length) {
    setDev('pad');
    found();
  }
  return { r, hits };
}
export function poll(toWorld) {
  // toWorld(px,py) -> angle from player, or null
  let x = (isDown('right') || down.has('ArrowRight') ? 1 : 0) - (isDown('left') || down.has('ArrowLeft') ? 1 : 0),
    z = (isDown('down') || down.has('ArrowDown') ? 1 : 0) - (isDown('up') || down.has('ArrowUp') ? 1 : 0);
  inp.aim = null;
  if (device === 'kb' && mouse && performance.now() - mouseT < 4000) inp.aim = toWorld(mouse[0], mouse[1]);
  if (!peeked) peek();
  peeked = 0;
  const P = readPads();
  inp.turn = 0;
  if (!P && device === 'pad') padGuard = hold.guard = false;
  if (P && device === 'pad') {
    const { r, hits } = P,
      page = !playing(),
      e = (i) => !!hits[i],
      o = feel.stick ? r.l : r.r,
      mine = [...YES, ...NO, PREV, NEXT]; // what a page has a use for already
    held = r.b.map((v, i) => v || !!hits[i]); // down and up again since we last looked is still a press
    [x, z] = walk(r, held, page);
    const rx = o.x - o.cx,
      ry = o.y - o.cy;
    if (!feel.other && o.far > 0.5) inp.aim = Math.atan2(rx, ry);
    if (feel.other === 1 && !page) {
      if (o.far > 0.6 && !flung) press('dash', Math.atan2(rx, ry));
      flung = o.far > (flung ? 0.35 : 0.6);
    }
    for (const a in binds.pad)
      if (
        page && KEY[a] !== undefined
          ? e(KEY[a])
          : binds.pad[a].some((i) => e(i) && !(page && (CROSS(i) || ((a === 'pause' || a === 'you') && mine.includes(i)))))
      )
        press(a);
    padGuard = hold.guard = binds.pad.guard.some((i) => held[i]);
    if (feel.cross === 1 && !page) {
      const n = [12, 15, 13, 14].findIndex((i) => e(i) && !Object.values(binds.pad).some((L) => L.includes(i)));
      if (n >= 0) inp.cpArt = n;
    }
    // menus always answer to the same two, whatever they do in a fight
    if (YES.some((i) => e(i) && (page || i < 4))) inp.ok = true;
    if (NO.some((i) => e(i) && (page || i < 4))) inp.back = true;
    inp.tab = e(PREV) ? -1 : e(NEXT) ? 1 : inp.tab;
    if (o.far > 0.25) inp.turn = rx;
    if (hits.length) inp.any = true;
    const now = performance.now(),
      l = Math.hypot(x, z),
      tap = !feel.half && hits.some((v, i) => v && CROSS(i)); // however long ago the last one was
    if (hush && (tap || l < 0.35)) hush = 0;
    if (l > 0.6 && !hush) {
      if (now > pnav || tap) {
        inp.nav = Math.abs(x) > Math.abs(z) ? (x > 0 ? 'r' : 'l') : z > 0 ? 'd' : 'u';
        pnav = now + (pnav && !tap ? 170 : 360);
      }
    } else pnav = 0;
  }
  if (device === 'touch') {
    x = stick.x;
    z = stick.y;
  }
  if (!playing()) latch = false;
  inp.guard = feel.latch ? latch : hold.guard;
  inp.atkH = device === 'touch' ? hold.atk : device === 'pad' ? binds.pad.atk.some((i) => held[i]) : isDown('atk');
  inp.mx = x;
  inp.mz = z;
  return inp;
}
// Menu presses last one frame. Fight presses stay latched until a simulation step reads them: a screen faster than 60 Hz, or a
// moment of slow motion, draws frames with no step in them, and clearing here used to throw those presses away.
export function clear() {
  inp.pause = inp.you = inp.ok = inp.enter = inp.back = inp.any = inp.smart = false;
  inp.nav = inp.key = null;
  inp.tab = 0;
}
// the two shoulder buttons, by whatever is printed on this pad
export const TURN = () => `${picOf(PREV)} ${picOf(NEXT)}`;
// beat: on a phone, how long on, off, on (thousandths of a second), so that a parry and a wound are not the same thing to a thumb
export function rumble(s, w, ms, beat) {
  if (!feel.buzz) return;
  try {
    if (device === 'touch') {
      const L = [beat || Math.min(60, ms * 0.4)].flat();
      return void (navigator.vibrate && navigator.vibrate(L.map((q, i) => (i % 2 ? q : Math.round(q * feel.buzz)))));
    }
    if (device !== 'pad') return;
    for (const g of padsOf())
      if (g.index === padAt && g.vibrationActuator)
        g.vibrationActuator
          .playEffect('dual-rumble', { strongMagnitude: s * feel.buzz, weakMagnitude: w * feel.buzz, duration: ms })
          .catch(() => {});
  } catch (e) {}
}
