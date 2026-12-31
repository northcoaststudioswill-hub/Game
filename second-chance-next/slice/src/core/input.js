/* Hands. Ten physical actions (the table in DIRECTION), each with other names for other places: in talk "press" IS "hit".
   Departments ask by the name that fits them; nobody outside this file knows about keys or buttons.
     input.x, input.y           the left stick (camera-relative, y forward), already round and past the dead zone
     input.lookX, input.lookY   turn this step, in radians
     input.take('use')          true once for each press. Whoever takes it, nobody else gets it. take('hit', 0.25) also accepts
                                one pressed up to 0.25 s ago (a buffer)
     input.held('attend')       down now. With "holds: tap" one tap turns it on and the next turns it off
     input.hold('putout', 0.9)  0 to 1, how far a hold has got. At 1, act, then call input.done('putout')
     input.sim('use', 1)        tests press buttons with this */
export const ACTIONS = ['hit', 'power', 'use', 'step', 'attend', 'nell', 'coat', 'pause'];
export const MEANS = { press: 'hit', putout: 'hit', show: 'power', setdown: 'power', climb: 'use', talk: 'use', joke: 'use', name: 'use', ok: 'use', letlie: 'step', leave: 'step', back: 'step', eyes: 'attend', lean: 'attend', square: 'attend' };
/* standard gamepad numbers; keyboard codes; Mouse0 and Mouse2 are the buttons */
export const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD'];   // up, left, down, right. The arrows always work as well
export const BIND = {
  hit: { pad: [2], key: ['Mouse0', 'KeyJ'] }, power: { pad: [3], key: ['KeyR'] }, use: { pad: [0], key: ['KeyE', 'Enter'] }, step: { pad: [1], key: ['Space'] },
  attend: { pad: [6], key: ['Mouse2', 'KeyF'] }, nell: { pad: [5], key: ['KeyQ'] }, coat: { pad: [8], key: ['Tab'] }, pause: { pad: [9], key: ['Escape', 'KeyP'] }
};
const NAMES = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right'], ps: ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right'], nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', 'Minus', 'Plus', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right'] };
const keyName = c => c === 'Mouse0' ? 'Left mouse' : c === 'Mouse2' ? 'Right mouse' : c === 'Escape' ? 'Esc' : c.replace(/^(Key|Digit|Arrow)/, '');
const LATCHED = { attend: 1 }, CALM = { hit: 1, use: 1, power: 1 };
export function makeInput(game) {
  const { bus, settings } = game, A = {}; for (const n of ACTIONS) A[n] = { v: 0, was: 0, t: 0, age: 9, latch: false, spent: false, key: 0, pad: 0, touch: 0, sim: 0, tapped: false };
  const keys = new Set(), stick = { touch: [0, 0], sim: [0, 0] }, turn = { mx: 0, my: 0, sx: 0, sy: 0 }, listen = { fn: null };
  const phys = n => A[MEANS[n] || n];
  const I = {
    x: 0, y: 0, lookX: 0, lookY: 0, navX: 0, navY: 0, device: 'keys', padKind: 'xbox', locked: false, idle: 0,
    take(n, within = 0.02) { const a = phys(n); if (a.age <= within) { a.age = 9; return true; } return false; },
    held(n) { const a = phys(n), k = MEANS[n] || n; return settings.get('holds') === 'tap' && LATCHED[k] ? a.latch : a.v > 0.35 && !a.spent; },
    amount: n => phys(n).v,
    hold(n, secs) { const a = phys(n); const on = settings.get('holds') === 'tap' ? a.latch : a.v > 0.35 && !a.spent; return on ? Math.min(1, a.t / secs) : 0; },
    done(n) { const a = phys(n); a.latch = false; a.spent = true; a.t = 0; a.age = 9; },
    /* the thumb is still mashing when a screen changes: forget what was pressed, and let go of holds */
    calm(secs = 0.2) { I.quiet = secs; for (const n of ACTIONS) { A[n].age = 9; A[n].latch = false; if (A[n].v > 0) A[n].spent = true; } },
    quiet: 0,
    sim(n, v) { if (n === 'move') { stick.sim[0] = v[0]; stick.sim[1] = v[1]; } else if (n === 'look') { turn.sx = v[0]; turn.sy = v[1]; } else phys(n).sim = v; },
    /* the interface's buttons on glass call these */
    touch(n, down) { I.setDevice('touch'); phys(n).touch = down ? 1 : 0; if (down) phys(n).tapped = true; },
    touchStick(x, y) { stick.touch[0] = x; stick.touch[1] = y; }, touchLook(dx, dy) { turn.mx += dx * 1.9; turn.my += dy * 1.9; },
    setDevice(d) { if (I.device === d) return; I.device = d; bus.emit('input.device', d); },
    bindOf(n) { const k = MEANS[n] || n, b = settings.get('bind')[k] || {}; return { pad: b.pad || BIND[k].pad, key: b.key || BIND[k].key }; },
    /* rebind('use', 'key', 'KeyX'): anything else on that key gives it up, so two actions never share one */
    rebind(n, dev, code) { const all = settings.get('bind').move ? { move: settings.get('bind').move } : {}; for (const k of ACTIONS) { const b = I.bindOf(k); all[k] = { pad: b.pad.filter(c => dev !== 'pad' || c !== code), key: b.key.filter(c => dev !== 'key' || c !== code) }; } all[MEANS[n] || n][dev] = [code]; settings.set('bind', all); },
    /* the four keys that move. moveKey(1, 'KeyQ'): left is Q now */
    get moveKeys() { const b = settings.get('bind').move; return b && b.key || MOVE; }, moveKey(i, code) { const k = I.moveKeys.slice(); k[i] = code; settings.set('bind', { ...settings.get('bind'), move: { key: k } }); }, keyName,
    unbind() { settings.set('bind', {}); },
    /* the next key or button pressed is handed to fn(dev, code) instead of the game */
    catchNext(fn) { listen.fn = fn; },
    /* what to call a button in the player's hand. Empty on a touch screen: the button itself is on the glass */
    label(n) { const b = I.bindOf(n); return I.device === 'touch' ? '' : I.device === 'pad' ? (b.pad.length ? NAMES[I.padKind][b.pad[0]] : '?') : b.key.length ? keyName(b.key[0]) : '?'; },
    rumble(strong, weak, ms) { const k = settings.get('rumble'); if (!k || I.device !== 'pad' || !pad) return; const m = pad.vibrationActuator; if (m && m.playEffect) m.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong * k), weakMagnitude: Math.min(1, weak * k) }).catch(() => {}); },
    reset() { keys.clear(); for (const n of ACTIONS) Object.assign(A[n], { v: 0, was: 0, t: 0, age: 9, latch: false, spent: false, key: 0, touch: 0, sim: 0, tapped: false }); stick.sim[0] = stick.sim[1] = stick.touch[0] = stick.touch[1] = 0; turn.mx = turn.my = turn.sx = turn.sy = 0; },
    fixed(dt) {
      readPad(); if (I.quiet > 0) I.quiet -= dt; I.idle += dt;
      let any = false;
      for (let i = 0; i < ACTIONS.length; i++) {
        const n = ACTIONS[i], a = A[n]; a.was = a.v; a.v = Math.max(a.key, a.pad, a.touch, a.sim, a.tapped ? 1 : 0); a.tapped = false; a.age += dt;
        if (a.v > 0.35 && a.was <= 0.35) { any = true; if (!(I.quiet > 0 && CALM[n])) { a.age = 0; a.latch = !a.latch; a.t = 0; } }
        if (a.v <= 0.35) a.spent = false;
        const run = settings.get('holds') === 'tap' ? a.latch : a.v > 0.35 && !a.spent; a.t = run ? a.t + dt : 0;
      }
      const K = I.moveKeys, kx = (down(K[3]) || down('ArrowRight') ? 1 : 0) - (down(K[1]) || down('ArrowLeft') ? 1 : 0), ky = (down(K[0]) || down('ArrowUp') ? 1 : 0) - (down(K[2]) || down('ArrowDown') ? 1 : 0);
      let x = kx + padX + stick.touch[0] + stick.sim[0], y = ky + padY + stick.touch[1] + stick.sim[1]; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } I.x = x; I.y = y;
      const s = settings.v, ix = s.invertX ? -1 : 1, iy = s.invertY ? -1 : 1;
      I.lookX = (turn.mx * 0.0022 * s.mouse + (padLX * 3.5 * s.pad + turn.sx) * dt) * ix; I.lookY = (turn.my * 0.0022 * s.mouse + (padLY * 2.4 * s.pad + turn.sy) * dt) * iy; turn.mx = turn.my = 0;
      /* one step at a time through a menu: fires on the push, then repeats */
      const nx = Math.abs(x) > 0.5 ? Math.sign(x) : 0, ny = Math.abs(y) > 0.5 ? Math.sign(y) : 0; I.navX = I.navY = 0; navT -= dt;
      if (nx !== navWX || ny !== navWY) { I.navX = nx; I.navY = -ny; navT = 0.4; } else if ((nx || ny) && navT <= 0) { I.navX = nx; I.navY = -ny; navT = 0.14; } navWX = nx; navWY = ny;
      if (any || l > 0.1 || I.lookX || I.lookY) I.idle = 0;
    }
  };
  let padX = 0, padY = 0, padLX = 0, padLY = 0, pad = null, navT = 0, navWX = 0, navWY = 0; const down = c => keys.has(c), padWas = [];
  const round = (x, y, dz, out) => { const l = Math.hypot(x, y); if (l < dz) { out[0] = out[1] = 0; return; } const k = Math.min(1, (l - dz) / (1 - dz)) / l; out[0] = x * k; out[1] = y * k; }, tmp = [0, 0];
  function readPad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return; const l = navigator.getGamepads(); pad = null; for (let i = 0; i < l.length; i++) if (l[i] && l[i].connected && l[i].buttons.length > 9) { pad = l[i]; break; }
    if (!pad) { padX = padY = padLX = padLY = 0; for (let i = 0; i < ACTIONS.length; i++) A[ACTIONS[i]].pad = 0; return; }
    const ax = pad.axes, dz = settings.get('deadzone'); round(ax[0], ax[1], dz, tmp); padX = tmp[0]; padY = -tmp[1]; round(ax[2], ax[3], dz, tmp); const m = Math.hypot(tmp[0], tmp[1]); padLX = tmp[0] * m; padLY = tmp[1] * m;   // the curve is on the whole push, not on each axis
    let used = m > 0.1 || Math.hypot(padX, padY) > 0.1;
    for (let i = 0; i < pad.buttons.length; i++) { const d = pad.buttons[i].value > 0.35 || pad.buttons[i].pressed; if (d && !padWas[i]) { used = true; if (listen.fn) { const f = listen.fn; listen.fn = null; f('pad', i); } } padWas[i] = d; }
    if (used && I.device !== 'pad') { I.padKind = /054c|sony|dualshock|dualsense|playstation|^wireless controller/i.test(pad.id) ? 'ps' : /057e|nintendo|switch|joy-con/i.test(pad.id) ? 'nin' : 'xbox'; I.setDevice('pad'); }
    for (let i = 0; i < ACTIONS.length; i++) { const n = ACTIONS[i], own = settings.v.bind[n], b = own && own.pad ? own.pad : BIND[n].pad; let v = 0; for (let k = 0; k < b.length; k++) { const q = pad.buttons[b[k]]; if (q) v = Math.max(v, q.value || (q.pressed ? 1 : 0)); } A[n].pad = v; }
  }
  function setKey(code, d) {
    if (d && listen.fn) { const f = listen.fn; listen.fn = null; f('key', code); return true; } if (d) keys.add(code); else keys.delete(code);
    let hit = false; for (const n of ACTIONS) { const b = I.bindOf(n).key; if (b.includes(code)) { hit = true; A[n].key = b.some(c => keys.has(c)) ? 1 : 0; if (d) A[n].tapped = true; } } return hit;
  }
  /* el is the picture. Mouse look asks for the pointer on a click; if the frame refuses, plain movement over the picture still turns */
  I.attach = el => {
    const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    addEventListener('keydown', e => { if (typing(e)) return; I.setDevice('keys'); bus.emit('input.gesture'); if (e.repeat) { if (e.code !== 'F12') e.preventDefault(); return; } if (setKey(e.code, true) || /^(Arrow|Space)/.test(e.code)) e.preventDefault(); });
    addEventListener('keyup', e => setKey(e.code, false)); addEventListener('blur', () => { keys.clear(); for (const n of ACTIONS) A[n].key = 0; });
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => { bus.emit('input.gesture'); if (e.pointerType === 'touch') { I.setDevice('touch'); return; } I.setDevice('keys'); setKey('Mouse' + e.button, true); e.preventDefault(); if (!I.locked && game.mode.now !== 'menu' && el.requestPointerLock) { try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (er) { /* the frame forbids it */ } } });
    addEventListener('pointerup', e => { if (e.pointerType !== 'touch') setKey('Mouse' + e.button, false); });
    document.addEventListener('pointerlockchange', () => { I.locked = document.pointerLockElement === el; });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && game.mode.now !== 'menu') { turn.mx += e.movementX; turn.my += e.movementY; } });
  };
  bus.on('mode', () => I.calm());
  return I;
}
