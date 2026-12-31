// Keyboard, mouse, gamepad, touch and test input, merged into one state per rendered frame. Owned by Juno.
// Buttons: {down, pressed, released, buffer}. `buffer` is a press waiting to be used by the sim (survives hit-stop); I.take('jump') consumes it.
import { TUNE } from './metrics.js';
const BTN = ['jump', 'throw', 'slam', 'pull', 'pause'];
const KEYS = { jump: ['Space'], throw: ['KeyJ', 'KeyF', 'Enter'], slam: ['KeyK', 'KeyC', 'ShiftLeft', 'ShiftRight'], pull: ['KeyL', 'KeyR'], pause: ['Escape', 'KeyP'] };
const PADS = { jump: [0], throw: [2, 5, 7], slam: [1, 3, 4, 6], pull: [3, 4] };
// PULL has a button of its own, only where a place has that move (G.move.button). Everywhere else Y and LB drop, as they always did (Esme, Ada)
const SPARE = { keys: ['KeyG', 'KeyX', 'KeyT'], pad: [5, 7, 6, 4, 3] };
const SWALLOW = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false, buffer: 0 });
  const keys = new Set(), tapped = new Set(), mouse = { dx: 0, dy: 0, l: false, r: false, m: false, tl: false, tr: false, tm: false };
  let touches = 0, fresh = true; const fing = d => e => { if (e.pointerType === 'touch') touches = Math.max(0, touches + d); }; addEventListener('pointerdown', fing(1)); addEventListener('pointerup', fing(-1)); addEventListener('pointercancel', fing(-1));
  let ov = null, anyKey = false, lost = false, freeLook = false, lastPX = null, lastPY = null;
  const S = () => G.save.data.settings, playing = () => G.game?.state === 'playing' || G.game?.state === 'ride';
  // one action may be moved to another key or button (Settings, Controls). It leaves its old places, and nobody else may answer to the new one (Ada)
  const pulls = () => G.move?.button === 'pull' || !!G.move?.shares, bound = (base, own, n, spare) => { const o = own || {}, on = pulls(), taken = Object.entries(o).filter(([k]) => k !== 'pull' || on).map(e => e[1]), of = m => o[m] != null ? [o[m]] : base[m].filter(c => !taken.includes(c)); if (n === 'pull') { const l = of(n); return l.length ? l : spare.filter(c => !taken.includes(c)).slice(0, 1); } /* both of its places given away: it takes a spare one, never none (Ada) */ const l = of(n); if (!on) return l; const p = bound(base, own, 'pull', spare), r = l.filter(c => !p.includes(c)); return r.length ? r : l; };
  const keyOf = n => bound(KEYS, S().keys, n, SPARE.keys), padOf = n => bound(PADS, S().pad, n, SPARE.pad);
  // THREE MOVES TOGETHER (G.move.shares: town, rigging): a press on a pull button is decided ONCE, when it goes down. Something loose is marked: it pulls. Nothing marked: it does what this button did in 1.0 (Y and LB drop, L and R nothing, the wheel looks ahead).
  // It stays what it was until it is let go. A drop that came from a pull button is `quick`: held for ever it never leaves the bell; that is only ever the drop button itself (Pip, Esme, Juno)
  const ten = (base, own, c) => ['jump', 'throw', 'slam'].find(n => own?.[n] != null ? own[n] === c : base[n].includes(c) && !Object.entries(own || {}).some(([k, v]) => k !== 'pull' && v === c)) || null; let owner = null;
  function settle(B, was) { let quick = false; if (!B.pull) owner = null; else if (!owner) { owner = !G.move?.shares || G.move.ready ? 'pull' : G.move.off ? 'slam' : was || 'none'; /* without his bell every pull button calls it */ if (owner === 'look') G.cam?.recenter?.(); } if (owner && owner !== 'pull') { B.pull = false; if (owner === 'slam') { quick = !B.slam; B.slam = true; } else if (owner === 'throw' || owner === 'jump') B[owner] = true; } I.slam.quick = quick; return B; }
  const onUI = e => !!e.target?.closest?.('button,input,select,a,[data-ui],[role=button],[role=slider]');

  addEventListener('keydown', e => {
    if (SWALLOW.has(e.code) && playing()) e.preventDefault();
    if (e.repeat) return; keys.add(e.code); tapped.add(e.code); if (e.code === 'KeyV' && playing()) G.cam?.recenter?.(); I.device = 'kb'; anyKey = true;
  });
  addEventListener('keyup', e => keys.delete(e.code));
  const drop = () => { keys.clear(); mouse.l = mouse.r = mouse.m = false; };
  addEventListener('blur', () => { drop(); if (playing()) lost = true; });   // another window comes to the front (Alt-Tab, the Xbox button): a browser may go on telling the last stick he had, so the game waits (Ada)
  document.addEventListener('visibilitychange', () => { if (document.hidden) { drop(); if (playing()) lost = true; } });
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
    if (e.button === 0) mouse.l = mouse.tl = true; if (e.button === 2) mouse.r = mouse.tr = true; if (e.button === 1) { if (pulls()) mouse.m = mouse.tm = true; else G.cam?.recenter?.(); }
  });
  addEventListener('pointerup', e => { if (e.button === 0) mouse.l = false; if (e.button === 2) mouse.r = false; if (e.button === 1) mouse.m = false; });
  addEventListener('mousedown', e => { if (e.button === 1 && playing() && !onUI(e)) e.preventDefault(); });   // no autoscroll under the wheel button (Ada)
  addEventListener('mousemove', e => {
    if (!playing() || !(document.pointerLockElement || freeLook)) { lastPX = null; return; }
    let x = e.movementX || 0, y = e.movementY || 0;
    if (Math.abs(x) > 300 || Math.abs(y) > 300) return;      // some browsers report one huge jump when the lock starts
    mouse.dx += x; mouse.dy += y;
  });
  let hadLock = false;
  document.addEventListener('pointerlockchange', () => { const on = !!document.pointerLockElement; if (hadLock && !on && playing()) lost = true; hadLock = on; });
  let armed = false, hush = false;                                          // the press that answered a menu is used up: 'Keep going' with Space must not jump (Ada)
  const move = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape', 'Tab'];
  G.events.on('state', ({ state, from }) => {
    if (/^(paused|title|clear|ending)$/.test(from)) hush = true;   // only after a menu: when a scene or a ride hands over, the very first press counts
    if (from !== 'cutscene' || state !== 'playing') for (const n of BTN) I[n].buffer = 0;   // the press that ends a scene is obeyed: he jumps with it (Juno)
    if (state !== 'playing' && state !== 'dead' && state !== 'cutscene' && state !== 'ride' && document.pointerLockElement) { hadLock = false; document.exitPointerLock?.(); }
  });

  let hadPad = false, mine = -1;
  // Several devices call themselves a pad (a wheel, a headset, one with a flat battery). The one that somebody really moves is the one that counts (Ada)
  const alive = g => g.buttons.some(b => b.pressed || b.value > .5) || g.axes.slice(0, 4).some(a => Math.abs(a) > .5 && Math.abs(a) <= 1.001);
  function gamepad() { let first = null, now = null, there = false; try { for (const g of navigator.getGamepads?.() || []) { if (!g?.connected) continue; first ||= g; if (g.index === mine) { now = g; there = true; } else if (alive(g) && !(now && alive(now))) { now = g; } } } catch { } const g = now || first; if (g && mine >= 0 && !there && I.device === 'pad' && playing()) lost = true; /* his own pad is gone, whatever else is still plugged in */ mine = g ? g.index : -1; return g; }
  function pad() {
    const gp = gamepad();
    if (!gp) { if (hadPad && I.device === 'pad' && playing()) lost = true; hadPad = false; return null; } hadPad = true;   // batteries empty in mid jump: the game waits (Bo)
    const ax = i => gp.axes[i] || 0, bt = (...i) => i.some(k => gp.buttons[k]?.pressed || gp.buttons[k]?.value > .4);
    const dead = (x, y, d = .16) => { const l = Math.hypot(x, y); if (l < d) return [0, 0]; const k = Math.min(1, (l - d) / (.94 - d)) / l; return [x * k, y * k]; };
    let [mx, my] = dead(ax(0), ax(1)); const [lx, ly] = dead(ax(2), ax(3));
    if (bt(14)) mx = -1; if (bt(15)) mx = 1; if (bt(12)) my = -1; if (bt(13)) my = 1;
    const s = { move: { x: mx, y: -my }, lx: lx * Math.abs(lx), ly: ly * Math.abs(ly), jump: bt(...padOf('jump')), throw: bt(...padOf('throw')), slam: bt(...padOf('slam')), pull: pulls() && bt(...padOf('pull')), pause: bt(9) }; s.old = s.pull ? ten(PADS, S().pad, padOf('pull').find(i => bt(i))) : null;
    if (bt(11) && playing()) G.cam?.recenter?.();
    if (Math.hypot(mx, my) > .3 || Math.hypot(lx, ly) > .3 || s.jump || s.throw || s.slam || s.pull || s.pause) I.device = 'pad';   // a stick that only drifts, on the table, does not change the letters for somebody at the keys
    return s;
  }
  let clockT = 0, touchWas = 0, inStory = false, storyT = 0; const taps = [];
  const I = {
    move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, jump: b(), throw: b(), slam: b(), pull: b(), pause: b(), device: matchMedia('(pointer:coarse)').matches ? 'touch' : 'kb',
    touch: { move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, jump: false, throw: false, slam: false, pull: false, pause: false },
    // waits for one key ('kb') or one button ('pad'). Esc, Menu or eight seconds without anything: null
    catch(dev) {
      return new Promise(done => {
        let t = 0, clean = dev !== 'pad', iv; const end = v => { clearInterval(iv); removeEventListener('keydown', key, true); done(v); }, key = e => { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (e.code === 'Escape') return end(null); if (dev === 'kb' && !move.includes(e.code)) end(e.code); };
        addEventListener('keydown', key, true); iv = setInterval(() => { if ((t += 30) > 8000) return end(null); if (dev !== 'pad') return; const b = gamepad()?.buttons || [], i = b.findIndex(q => q.pressed || q.value > .5); if (i < 0) { clean = true; return; } if (!clean) return; if (i === 9) return end(null); if (i < 8 || i === 10) end(i); }, 30);
      });
    },
    // {move:{x,y} | world:{x,z}, look:{x,y} (-1..1 like a stick), jump, throw, slam, pause}. world = a direction in level space, turned into stick input for you.
    override(o) { ov = o; },
    take(n) { if (I[n].buffer > 0) { I[n].buffer = 0; return true; } return false; },
    requestLock: lock, any: false, skip: false, holding: 0, gamepad, keyOf, padOf,
    frame(dt) {
      const hit = c => keys.has(c) || tapped.has(c), any = l => l.some(hit), sens = S().sensitivity ?? 1, inv = S().invertY ? -1 : 1, t = I.touch;
      let mx = 0, my = 0, lx = 0, ly = 0, B, was = null;
      I.world = !!ov?.world;   // a test hand that steers in world directions, not relative to the picture
      if (ov) {
        was = ov.old ?? 'slam'; mx = ov.move?.x || 0; my = ov.move?.y || 0; lx = (ov.look?.x || 0) * 3 * dt; ly = (ov.look?.y || 0) * 2 * dt; B = { ...ov };
        if (ov.world) { const y = G.cam?.yaw ?? 0, s = Math.sin(y), c = Math.cos(y); my = ov.world.x * s + ov.world.z * c; mx = -ov.world.x * c + ov.world.z * s; }
      } else {
        const g = pad(), ti = I.device === 'touch' || t.move.x || t.move.y || t.jump || t.throw || t.slam || t.pull;
        mx = any(['KeyD', 'ArrowRight']) - any(['KeyA', 'ArrowLeft']); my = any(['KeyW', 'ArrowUp']) - any(['KeyS', 'ArrowDown']);
        if (g && !mx && !my && I.device === 'pad') { mx = g.move.x; my = g.move.y; } if (ti && !mx && !my) { mx = t.move.x; my = t.move.y; }
        lx = mouse.dx * .0023 * sens + (hit('KeyE') - hit('KeyQ')) * 2.4 * dt; ly = mouse.dy * .0019 * sens * inv;
        if (g && I.device === 'pad') { lx += g.lx * 3.3 * sens * dt; ly += g.ly * 2.1 * sens * inv * dt; }
        lx += t.look.x * .0062 * sens; ly += t.look.y * .0045 * sens * inv; t.look.x = t.look.y = 0;
        was = g?.old || (t.pull ? 'slam' : mouse.m || mouse.tm ? 'look' : null);
        B = { jump: any(keyOf('jump')) || g?.jump || t.jump, throw: any(keyOf('throw')) || mouse.l || mouse.tl || g?.throw || t.throw, slam: any(keyOf('slam')) || mouse.r || mouse.tr || g?.slam || t.slam, pull: pulls() && (any(keyOf('pull')) || mouse.m || mouse.tm || g?.pull || t.pull), pause: any(KEYS.pause) || g?.pause || t.pause || lost };
      }
      settle(B, was); const l = Math.hypot(mx, my); if (l < .3) armed = true; const push = armed && l > .6; if (push) armed = false; if (l > 1) { mx /= l; my /= l; }      // push: the moment a stick or a thumb is pushed, once; one still held from before does not count (Juno)
      I.move.x = mx; I.move.y = my; I.look.x = lx; I.look.y = ly; mouse.dx = mouse.dy = 0; lost = false;
      const frozen = G.time.freeze > 0;
      for (const n of BTN) {
        const d = !!B[n], o = I[n]; o.pressed = d && !o.down && !hush; o.released = !d && o.down; o.down = d;
        if (!frozen) o.buffer = Math.max(0, o.buffer - dt); if (o.pressed) o.buffer = TUNE.buffer;
      }
      // skip: for scenes that tell something. Esc and Menu at once, every other button only if it is HELD (0.6 s, holding 0..1): whoever still hops when the ride ends must not lose the story by it (Ada)
      const held = BTN.some(n => I[n].down) || touches > 0 || keys.has('Enter'); I.holding = held ? Math.min(1, I.holding + dt / .6) : 0; if (!held) fresh = true; { const n = +(BTN.some(n => I[n].pressed) || touches > touchWas); touchWas = touches; clockT += dt; { const on = !!G.chars?.storyOn; if (on && !inStory) storyT = clockT; inStory = on; } if (n && !(inStory && clockT - storyT < 2)) taps.push(clockT); if (inStory && clockT - storyT < 2) taps.length = 0;   /* whoever still hops from the wave has not asked for anything yet: three presses count from the third second of a scene on (Kit) */ while (taps.length && clockT - taps[0] > 1.5) taps.shift(); } I.skip = I.pause.pressed || (fresh && I.holding >= 1) || taps.length >= 3; if (I.skip) taps.length = 0;   /* three presses within 1.5 s say it, too: that is what an impatient thumb does (Bo, PIP's word #742) */  if (I.skip) fresh = false;
      hush = false; I.any = anyKey || push || BTN.some(n => I[n].pressed); anyKey = false;                 // any press or push at all: ends a scene
      tapped.clear(); mouse.tl = mouse.tr = mouse.tm = false;
    },
    endFrame() { for (const n of BTN) I[n].pressed = I[n].released = false; },
  };
  return I;
}
