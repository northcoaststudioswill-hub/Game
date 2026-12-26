// Keyboard, mouse, gamepad, touch and test input, merged into one state per rendered frame. Owned by Juno.
// Buttons: {down, pressed, released, buffer}. `buffer` is a press waiting to be used by the sim (survives hit-stop); I.take('jump') consumes it.
import { TUNE } from './metrics.js';
const BTN = ['jump', 'lift', 'pause'];
const KEYS = { jump: ['Space'], lift: ['ShiftLeft', 'ShiftRight', 'KeyJ', 'KeyK'], pause: ['Escape', 'KeyP'] };
const SWALLOW = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false, buffer: 0 });
  const keys = new Set(), tapped = new Set(), mouse = { dx: 0, dy: 0, l: false, r: false, tl: false, tr: false };
  let ov = null, anyKey = false, lost = false, freeLook = false, lastPX = null, lastPY = null;
  const S = () => G.save.data.settings, playing = () => G.game?.state === 'playing';
  const onUI = e => !!e.target?.closest?.('button,input,select,a,[data-ui],[role=button],[role=slider]');

  addEventListener('keydown', e => {
    if (SWALLOW.has(e.code) && playing()) e.preventDefault();
    if (e.repeat) return; keys.add(e.code); tapped.add(e.code); if (e.code === 'KeyV' && playing()) G.cam?.recenter?.(); I.device = 'kb'; anyKey = true;
  });
  addEventListener('keyup', e => keys.delete(e.code));
  const drop = () => { keys.clear(); mouse.l = mouse.r = false; };
  addEventListener('blur', drop); document.addEventListener('visibilitychange', () => { if (document.hidden) { drop(); if (playing()) lost = true; } });
  addEventListener('contextmenu', e => { if (playing()) e.preventDefault(); });
  const lock = () => {                                       // may be refused inside a sandboxed frame: then plain mouse movement turns the camera
    try { const p = G.canvas.requestPointerLock?.(); if (!G.canvas.requestPointerLock) freeLook = true; p?.catch?.(() => { freeLook = true; }); } catch { freeLook = true; }
  };
  document.addEventListener('pointerlockerror', () => { freeLook = true; });
  addEventListener('pointerdown', e => {
    anyKey = true;
    if (e.pointerType === 'touch') I.device = 'touch';
    if (e.pointerType !== 'mouse' || !playing() || onUI(e)) return;
    I.device = 'kb';
    if (!document.pointerLockElement && !freeLook) return lock();   // first click only grabs the mouse
    if (e.button === 0) mouse.l = mouse.tl = true; if (e.button === 2) mouse.r = mouse.tr = true; if (e.button === 1) G.cam?.recenter?.();
  });
  addEventListener('pointerup', e => { if (e.button === 0) mouse.l = false; if (e.button === 2) mouse.r = false; });
  addEventListener('mousemove', e => {
    if (!playing() || !(document.pointerLockElement || freeLook)) { lastPX = null; return; }
    let x = e.movementX || 0, y = e.movementY || 0;
    if (Math.abs(x) > 300 || Math.abs(y) > 300) return;      // some browsers report one huge jump when the lock starts
    mouse.dx += x; mouse.dy += y;
  });
  let hadLock = false;
  document.addEventListener('pointerlockchange', () => { const on = !!document.pointerLockElement; if (hadLock && !on && playing()) lost = true; hadLock = on; });
  G.events.on('state', ({ state }) => {
    for (const n of BTN) I[n].buffer = 0;
    if (state !== 'playing' && state !== 'dead' && state !== 'cutscene' && document.pointerLockElement) { hadLock = false; document.exitPointerLock?.(); }
  });

  // which pad: the one somebody last touched, then a standard one, then any (some keyboards report themselves as a pad). (Finn)
  let padI = -1; const busyPad = g => g.buttons.some(b => b?.pressed || b?.value > .5) || g.axes.slice(0, 4).some(a => Math.abs(a) > .5);
  function thePad() { let all = []; try { all = [...(navigator.getGamepads?.() || [])].filter(g => g?.connected); } catch { } if (!all.length) return null; const hot = all.find(g => g.mapping === 'standard' && busyPad(g)); if (hot) padI = hot.index; return all.find(g => g.index === padI) || all.find(g => g.mapping === 'standard') || all[0]; }
  addEventListener('gamepaddisconnected', () => { if (I.device === 'pad' && playing() && !thePad()) lost = true; });      // batteries empty: the plain waits
  function pad() {
    const gp = thePad(); if (!gp) return null;
    const ax = i => gp.axes[i] || 0, bt = (...i) => i.some(k => gp.buttons[k]?.pressed || gp.buttons[k]?.value > .4);
    const dead = (x, y, d = .16) => { const l = Math.hypot(x, y); if (l < d) return [0, 0]; const k = Math.min(1, (l - d) / (.94 - d)) / l; return [x * k, y * k]; };
    let [mx, my] = dead(ax(0), ax(1)); const [lx, ly] = dead(ax(2), ax(3));
    if (bt(14)) mx = -1; if (bt(15)) mx = 1; if (bt(12)) my = -1; if (bt(13)) my = 1;
    const s = { move: { x: mx, y: -my }, lx: lx * Math.abs(lx), ly: ly * Math.abs(ly), jump: bt(0), lift: bt(1, 2, 4, 5, 6, 7), pause: bt(9) };
    if (bt(11) && playing()) G.cam?.recenter?.();
    if (mx || my || lx || ly || s.jump || s.lift || s.pause) I.device = 'pad';
    return s;
  }
  const I = {
    move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, jump: b(), lift: b(), pause: b(), device: matchMedia('(pointer:coarse)').matches ? 'touch' : 'kb',
    touch: { move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, jump: false, lift: false, pause: false, tapped: {} }, thePad,   // tapped: a tap shorter than one slow frame still counts
    // strong 0..1 (deep motor), weak 0..1 (light motor), seconds. On a phone only the real blows come through.
    rumble(strong = .5, weak = .5, sec = .12) {
      if (S().haptics === false || ov) return; try { if (I.device === 'pad') thePad()?.vibrationActuator?.playEffect?.('dual-rumble', { startDelay: 0, duration: Math.round(sec * 1000), strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) })?.catch?.(() => { }); else if (I.device === 'touch' && strong > .3) navigator.vibrate?.(Math.round(10 + 70 * strong * Math.min(1, sec * 2.5))); } catch { }
    },
    // {move:{x,y} | world:{x,z}, look:{x,y} (-1..1 like a stick), jump, lift, pause}. world = a direction in level space, turned into stick input for you.
    override(o) { ov = o; },
    take(n) { if (I[n].buffer > 0) { I[n].buffer = 0; return true; } return false; },
    requestLock: lock, world: null, any: false,
    frame(dt) {
      const hit = c => keys.has(c) || tapped.has(c), any = l => l.some(hit), sens = S().sensitivity ?? 1, inv = S().invertY ? -1 : 1, t = I.touch;
      let mx = 0, my = 0, lx = 0, ly = 0, B;
      if (ov) {
        mx = ov.move?.x || 0; my = ov.move?.y || 0; lx = (ov.look?.x || 0) * 3 * dt; ly = (ov.look?.y || 0) * 2 * dt; B = ov;
        I.world = ov.world || null; if (ov.world) { const y = G.cam?.yaw ?? 0, s = Math.sin(y), c = Math.cos(y); my = ov.world.x * s + ov.world.z * c; mx = -ov.world.x * c + ov.world.z * s; }
      } else {
        I.world = null; const g = pad(), ti = I.device === 'touch' || t.move.x || t.move.y || t.jump || t.lift;
        mx = any(['KeyD', 'ArrowRight']) - any(['KeyA', 'ArrowLeft']); my = any(['KeyW', 'ArrowUp']) - any(['KeyS', 'ArrowDown']);
        if (g && !mx && !my) { mx = g.move.x; my = g.move.y; } if (ti && !mx && !my) { mx = t.move.x; my = t.move.y; }
        lx = mouse.dx * .0023 * sens + (hit('KeyE') - hit('KeyQ')) * 2.4 * dt; ly = mouse.dy * .0019 * sens * inv;
        if (g) { lx += g.lx * 3.3 * sens * dt; ly += g.ly * 2.1 * sens * inv * dt; }
        lx += t.look.x * .0062 * sens; ly += t.look.y * .0045 * sens * inv; t.look.x = t.look.y = 0;
        B = { jump: any(KEYS.jump) || g?.jump || t.jump || !!t.tapped.jump, lift: any(KEYS.lift) || mouse.l || mouse.tl || mouse.r || mouse.tr || g?.lift || t.lift || !!t.tapped.lift, pause: any(KEYS.pause) || g?.pause || t.pause || !!t.tapped.pause || lost };
      }
      const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
      I.move.x = mx; I.move.y = my; I.look.x = lx; I.look.y = ly; mouse.dx = mouse.dy = 0; lost = false;
      const frozen = G.time.freeze > 0;
      for (const n of BTN) {
        const d = !!B[n], o = I[n]; o.pressed = d && !o.down; o.released = !d && o.down; o.down = d;
        if (!frozen) o.buffer = Math.max(0, o.buffer - dt); if (o.pressed) o.buffer = TUNE.buffer;
      }
      I.any = anyKey || BTN.some(n => I[n].pressed); anyKey = false;                 // any press at all: skips fly-bys
      tapped.clear(); mouse.tl = mouse.tr = false; I.touch.tapped = {};
    },
    endFrame() { for (const n of BTN) I[n].pressed = I[n].released = false; },
  };
  return I;
}
