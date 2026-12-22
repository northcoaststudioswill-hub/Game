// Keyboard + mouse, gamepad and touch all reduce to the same small set of actions.
export const inp = {
  mx: 0,
  mz: 0,
  aim: null,
  atk: false,
  dash: false,
  tech: false,
  guardP: false,
  guard: false,
  swap: 0,
  pause: false,
  nav: null,
  ok: false,
  back: false,
  any: false,
};
export let device = 'kb';
const down = new Set(),
  hold = { guard: false },
  stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 };
let mouse = null,
  mouseT = -9,
  padPrev = [],
  onDev = () => {},
  pnav = 0;
const setDev = (d) => {
  if (d !== device) {
    device = d;
    onDev(d);
  }
};
export const onDevice = (f) => {
  onDev = f;
};
const K = {
  KeyJ: 'atk',
  KeyK: 'guard',
  Space: 'dash',
  ShiftLeft: 'dash',
  KeyL: 'dash',
  KeyQ: 'tech',
  KeyE: 'tech',
  KeyI: 'tech',
  KeyR: 'swap',
  Tab: 'swap',
  Escape: 'pause',
  KeyP: 'pause',
};
const press = (a) => {
  if (a === 'guard') {
    inp.guardP = true;
    hold.guard = true;
  } else if (a === 'swap') inp.swap = 1;
  else inp[a] = true;
};
export function init(canvas, game) {
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && (game() || e.code !== 'Tab'))
      e.preventDefault();
    if (e.repeat) return;
    setDev('kb');
    inp.any = true;
    down.add(e.code);
    const a = K[e.code];
    if (a) {
      press(a);
      if (e.code === 'KeyJ') mouseT = -9;
    }
    inp.nav =
      { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r' }[e.code] ||
      inp.nav;
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') inp.ok = true;
    if (e.code === 'Escape') inp.back = true;
  });
  addEventListener('keyup', (e) => {
    down.delete(e.code);
    if (K[e.code] === 'guard') hold.guard = false;
  });
  addEventListener('blur', () => {
    down.clear();
    hold.guard = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => {
    if (game()) e.preventDefault();
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      mouse = [e.clientX, e.clientY];
      if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) mouseT = performance.now();
    }
  });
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
    if (e.button === 0) press('atk');
    if (e.button === 2) press('guard');
    if (e.button === 1) {
      press('tech');
      e.preventDefault();
    }
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerType === 'mouse' && e.button === 2) hold.guard = false;
  });
  addEventListener(
    'wheel',
    (e) => {
      if (game()) inp.swap = Math.sign(e.deltaY) || 1;
    },
    { passive: true },
  );
  const T = document.getElementById('touch'),
    nub = document.getElementById('nub'),
    pad = document.getElementById('pad');
  pad.addEventListener('pointerdown', (e) => {
    stick.id = e.pointerId;
    stick.cx = e.clientX;
    stick.cy = e.clientY;
    stick.x = stick.y = 0;
    try {
      pad.setPointerCapture(e.pointerId);
    } catch (_) {}
    nub.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;opacity:1`;
    e.preventDefault();
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stick.id) return;
    let x = (e.clientX - stick.cx) / 46,
      y = (e.clientY - stick.cy) / 46;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    stick.x = x;
    stick.y = y;
    nub.firstElementChild.style.transform = `translate(${x * 34}px,${y * 34}px)`;
  });
  const up = (e) => {
    if (e.pointerId === stick.id) {
      stick.id = null;
      stick.x = stick.y = 0;
      nub.style.opacity = 0;
      nub.firstElementChild.style.transform = '';
    }
  };
  pad.addEventListener('pointerup', up);
  pad.addEventListener('pointercancel', up);
  T.querySelectorAll('[data-a]').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      b.classList.add('on');
      press(b.dataset.a);
    });
    const u = () => {
      b.classList.remove('on');
      if (b.dataset.a === 'guard') hold.guard = false;
    };
    b.addEventListener('pointerup', u);
    b.addEventListener('pointercancel', u);
    b.addEventListener('pointerleave', u);
  });
}
export function poll(toWorld) {
  // toWorld(px,py) -> angle from player, or null
  let x = (down.has('KeyD') || down.has('ArrowRight') ? 1 : 0) - (down.has('KeyA') || down.has('ArrowLeft') ? 1 : 0),
    z = (down.has('KeyS') || down.has('ArrowDown') ? 1 : 0) - (down.has('KeyW') || down.has('ArrowUp') ? 1 : 0);
  inp.aim = null;
  if (device === 'kb' && mouse && performance.now() - mouseT < 4000) inp.aim = toWorld(mouse[0], mouse[1]);
  inp.guard = hold.guard;
  const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null;
  for (const g of gps)
    if (g && g.connected && g.buttons.length > 9) {
      gp = g;
      break;
    }
  if (gp) {
    const b = gp.buttons.map((q) => q.pressed || q.value > 0.4),
      e = (i) => b[i] && !padPrev[i],
      dz = (v) => (Math.abs(v) < 0.22 ? 0 : v);
    const ax = dz(gp.axes[0] || 0),
      ay = dz(gp.axes[1] || 0),
      rx = gp.axes[2] || 0,
      ry = gp.axes[3] || 0;
    if (ax || ay || b.some(Boolean)) setDev('pad');
    if (device === 'pad') {
      x = ax + (b[15] ? 1 : 0) - (b[14] ? 1 : 0);
      z = ay + (b[13] ? 1 : 0) - (b[12] ? 1 : 0);
      if (Math.hypot(rx, ry) > 0.5) inp.aim = Math.atan2(rx, ry);
      if (e(2) || e(7)) press('atk');
      if (e(0)) {
        press('dash');
        inp.ok = true;
      }
      if (e(5) || e(1) || e(4)) press('guard');
      hold.guard = b[5] || b[1] || b[4];
      inp.guard = hold.guard;
      if (e(3)) press('tech');
      if (e(6) || e(11)) inp.swap = 1;
      if (e(9)) press('pause');
      if (e(1)) inp.back = true;
      if (b.some((v, i) => v && !padPrev[i])) inp.any = true;
      const now = performance.now();
      if (Math.hypot(x, z) > 0.6) {
        if (now > pnav) {
          inp.nav = Math.abs(x) > Math.abs(z) ? (x > 0 ? 'r' : 'l') : z > 0 ? 'd' : 'u';
          pnav = now + 260;
        }
      } else pnav = 0;
    }
    padPrev = b;
  }
  if (device === 'touch') {
    x = stick.x;
    z = stick.y;
  }
  inp.mx = x;
  inp.mz = z;
  return inp;
}
// Menu presses last one frame. Fight presses stay latched until a simulation step reads them: a screen faster than 60 Hz, or a
// moment of slow motion, draws frames with no step in them, and clearing here used to throw those presses away.
export function clear() {
  inp.pause = inp.ok = inp.back = inp.any = false;
  inp.nav = null;
}
export function rumble(s, w, ms) {
  if (device !== 'pad') return;
  try {
    for (const g of navigator.getGamepads())
      if (g && g.vibrationActuator)
        g.vibrationActuator.playEffect('dual-rumble', { strongMagnitude: s, weakMagnitude: w, duration: ms }).catch(() => {});
  } catch (e) {}
}
export const LABEL = {
  kb: { move: 'WASD', atk: 'Left click or J', guard: 'Right click or K', dash: 'Space', tech: 'Q', swap: 'R' },
  pad: { move: 'Left stick', atk: 'X', guard: 'RB or B', dash: 'A', tech: 'Y', swap: 'LT' },
  touch: { move: 'Drag on the left', atk: 'Cut', guard: 'Parry', dash: 'Dash', tech: 'Art', swap: 'the art name' },
};
