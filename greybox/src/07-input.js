  /* ---------------------------------------------------------------- INPUT
     Three sources feed one state: keyboard + mouse, gamepad, touch. */
  const input = { mx: 0, my: 0, lookX: 0, lookY: 0, dYaw: 0, dPitch: 0, sprint: false, up: false, down: false,
                  jump: false, crouch: false, joints: false, reset: false, ride: false, roll: false, call: false,
                  emote: false, emoteNext: false, help: false, throwBall: false, pose: false,
                  prevJoint: false, nextJoint: false, poseTarget: false, poseReset: false, lb: false, rb: false,
                  dogTrick: false, mute: false, playAs: false, kick: false, walk: false, flop: false, morph: false, unmorph: false, trail: false, shiftTail: false, shiftLegs: false, shiftWings: false, shiftGrip: false, shiftCycle: false, zoom: 0 };
  let device = '';
  let riding = false;   // on the mount
  let ctrl = 'human';   // who you are playing as: human, dog, spider, eagle, snake
  let heroForm = 'human';   // the hero's current shape (mirrors P.form; needed before P exists)
  const keys = new Set();
  const pressed = { jump: false, crouch: false, joints: false, reset: false, ride: false, roll: false, call: false,
                    emote: false, emoteNext: false, help: false, throwBall: false, pose: false,
                    prevJoint: false, nextJoint: false, poseTarget: false, poseReset: false, dogTrick: false, mute: false, playAs: false, kick: false, walk: false, flop: false, morph: false, unmorph: false, trail: false, shiftTail: false, shiftLegs: false, shiftWings: false, shiftGrip: false, shiftCycle: false };
  const touchHeld = { jump: false, crouch: false };
  let touchSprint = false;

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    setDevice('kbm');
    if (e.code === 'Space') pressed.jump = true;
    if (e.code === 'KeyC' || e.code === 'ControlLeft') pressed.crouch = true;
    if (e.code === 'KeyJ') pressed.joints = true;
    if (e.code === 'KeyR') pressed.reset = true;
    if (e.code === 'KeyE') pressed.ride = true;
    if (e.code === 'KeyF') pressed.kick = true;
    if (e.code === 'KeyZ') pressed.walk = true;
    if (e.code === 'KeyX') pressed.flop = true;
    if (e.code === 'KeyN') pressed.morph = true;
    if (e.code === 'KeyU') pressed.unmorph = true;
    if (e.code === 'KeyQ') pressed.roll = true;
    if (e.code === 'KeyG') pressed.call = true;
    if (e.code === 'KeyH' || (e.code === 'Escape' && !$('help').hidden)) pressed.help = true;
    else if (e.code === 'Escape' && PM.on) pressed.pose = true;
    if (e.code === 'KeyT') pressed.throwBall = true;
    if (e.code === 'KeyP') pressed.pose = true;
    if (e.code === 'KeyV') pressed.dogTrick = true;
    if (e.code === 'KeyM') pressed.mute = true;
    if (e.code === 'KeyK') pressed.playAs = true;
    if (e.code === 'KeyL') pressed.shiftLegs = true;
    if (e.code === 'KeyB') pressed.trail = true;
    if (e.code === 'KeyO') pressed.shiftWings = true;
    if (e.code === 'KeyI') pressed.shiftGrip = true;
    if (e.code === 'KeyY') pressed.shiftTail = true;
    if (e.code === 'BracketLeft') pressed.prevJoint = true;
    if (e.code === 'BracketRight') pressed.nextJoint = true;
    if (e.code === 'Tab') pressed.poseTarget = true;
    if (e.code === 'Backspace') pressed.poseReset = true;
    const digit = /^Digit([1-9])$/.exec(e.code);
    if (digit) pressed.emote = Number(digit[1]) - 1;
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  // Mouse: drag to look; a click also asks for pointer lock where the browser allows it.
  let dragging = false, lastX = 0, lastY = 0;
  const touch = { stickId: null, lookId: null, ox: 0, oy: 0, x: 0, y: 0, lx: 0, ly: 0 };
  const STICK_R = 56;
  const stickEl = $('stick'), knobEl = $('knob');

  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus();
    if (e.pointerType === 'mouse') {
      setDevice('kbm');
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      if (canvas.requestPointerLock && !document.pointerLockElement && !PM.on) {
        try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) { /* optional */ }
      }
    } else {
      setDevice('touch');
      if (e.clientX < window.innerWidth * 0.5 && touch.stickId === null) {
        touch.stickId = e.pointerId; touch.ox = e.clientX; touch.oy = e.clientY; touch.x = 0; touch.y = 0;
        stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px';
      } else if (touch.lookId === null) {
        touch.lookId = e.pointerId; touch.lx = e.clientX; touch.ly = e.clientY;
      }
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
    clickStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      if (document.pointerLockElement === canvas) {
        input.dYaw -= e.movementX * TUNE.mouseLook; input.dPitch += e.movementY * TUNE.mouseLook;
      } else if (dragging) {
        input.dYaw -= (e.clientX - lastX) * TUNE.mouseLook; input.dPitch += (e.clientY - lastY) * TUNE.mouseLook;
        lastX = e.clientX; lastY = e.clientY;
      }
    } else if (e.pointerId === touch.stickId) {
      let dx = e.clientX - touch.ox, dy = e.clientY - touch.oy;
      const len = Math.hypot(dx, dy);
      if (len > STICK_R) { dx *= STICK_R / len; dy *= STICK_R / len; }
      touch.x = dx / STICK_R; touch.y = dy / STICK_R;
      knobEl.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    } else if (e.pointerId === touch.lookId) {
      input.dYaw -= (e.clientX - touch.lx) * TUNE.touchLook; input.dPitch += (e.clientY - touch.ly) * TUNE.touchLook;
      touch.lx = e.clientX; touch.ly = e.clientY;
    }
  });
  let clickStart = null;
  function pointerEnd(e) {
    if (PM.on && clickStart && clickStart.id === e.pointerId && Math.hypot(e.clientX - clickStart.x, e.clientY - clickStart.y) < 6) pickJoint(e.clientX, e.clientY);
    clickStart = null;
    if (e.pointerType === 'mouse') dragging = false;
    if (e.pointerId === touch.stickId) {
      touch.stickId = null; touch.x = touch.y = 0;
      knobEl.style.transform = ''; stickEl.style.left = ''; stickEl.style.top = '';
    }
    if (e.pointerId === touch.lookId) touch.lookId = null;
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { input.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });

  function tap(id, fn) {
    $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
    $(id).addEventListener('click', (e) => { if (e.detail === 0) fn(); });   // keyboard activation
  }
  tap('bJump', () => { pressed.jump = true; });
  tap('bCrouch', () => { pressed.crouch = true; });
  tap('bSprint', () => { touchSprint = !touchSprint; $('bSprint').classList.toggle('on', touchSprint); });
  tap('bJoints', () => { pressed.joints = true; });
  tap('bReset', () => { pressed.reset = true; });
  tap('bRide', () => { pressed.ride = true; });
  tap('bRoll', () => { pressed.roll = true; });
  tap('bEmote', () => { pressed.emoteNext = true; });
  tap('bCall', () => { pressed.call = true; });
  tap('bHelp', () => { pressed.help = true; });
  tap('bHelpClose', () => { pressed.help = true; });
  tap('bThrow', () => { pressed.throwBall = true; });
  tap('bPose', () => { pressed.pose = true; });
  tap('bTrick', () => { pressed.dogTrick = true; });
  tap('bSound', () => { pressed.mute = true; });
  tap('bPlayAs', () => { pressed.playAs = true; });
  tap('bFlop', () => { pressed.flop = true; });
  tap('bMorph', () => { pressed.morph = true; });
  tap('bShift', () => { pressed.shiftCycle = true; });
  tap('bTrail', () => { pressed.trail = true; });
  // Jump and crouch also count while held: on the mount they climb and dive.
  for (const [id, k] of [['bJump', 'jump'], ['bCrouch', 'crouch']]) {
    $(id).addEventListener('pointerdown', () => { touchHeld[k] = true; });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(ev, () => { touchHeld[k] = false; });
  }

  const HINTS = {
    kbm: [['WASD', 'move'], ['Z', 'walk'], ['Space', 'jump, again in the air'], ['Shift', 'sprint'], ['C', 'crouch / slide'], ['Q', 'roll'], ['F', 'kick'], ['X', 'flop'], ['N', 'transform'], ['G', 'command: snare / air: vine / crouch: launch / sprint: wall'], ['L O I Y', 'cat legs / wings / grip / tail'], ['B', 'motion trail'], ['E', 'ride / pet'], ['T', 'throw ball'], ['V', 'dog trick'], ['1-9', 'emotes'], ['P', 'pose mode'], ['H', 'all controls']],
    pad: [['Hold LB', 'transform'], ['Tap LB', 'command: roots'], ['L stick', 'move (tilt a little to walk; click to flop)'], ['A', 'jump, again in the air'], ['RT', 'sprint'], ['B', 'crouch / slide'], ['RB', 'roll (standing: kick)'], ['X', 'ride / pet'], ['LT', 'throw ball'], ['Y', 'dog trick (hold: partial shift)'], ['D-pad', 'emotes'], ['View', 'controls (hold: pose mode)']],
    touch: [['Thumbs', 'move and look'], ['Buttons', 'jump, sprint, crouch, roll'], ['Transform', 'become a beast'], ['Shift', 'cat legs, wings, grip, tail'], ['Controls', 'everything else']],
    kbmRide: [['WASD', 'steer'], ['Space', 'jump, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'boost'], ['Q', 'dash'], ['1-6', 'emotes'], ['E', 'get off']],
    padRide: [['L stick', 'steer'], ['A', 'jump, again to fly, hold to climb'], ['B', 'hold to dive'], ['RT', 'boost'], ['RB', 'dash'], ['D-pad', 'emotes'], ['X', 'get off']],
    touchRide: [['UP', 'jump, again to fly, hold to climb'], ['DOWN', 'hold to dive'], ['ROLL', 'dash'], ['Emote', 'ocelot emotes']]
  };
  // Hints for the creatures you can play as, written for the keyboard and translated for the other devices.
  const CHAR_HINTS = {
    dog: [['WASD', 'move'], ['Shift', 'run'], ['Space', 'jump'], ['Q', 'bark'], ['K', 'next character']],
    spider: [['WASD', 'move'], ['Shift', 'run'], ['Space', 'jump'], ['Walls', 'walk into one to climb it'], ['Q', 'rear up'], ['K', 'next character']],
    eagle: [['WASD', 'steer'], ['Space', 'hop, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'boost'], ['Q', 'screech'], ['K', 'next character']],
    snake: [['WASD', 'slither'], ['Shift', 'faster'], ['Q', 'strike'], ['C', 'coil up'], ['K', 'next character']]
  };
  const KEY_ON = {
    pad: { WASD: 'L stick', Space: 'A', Shift: 'RT', C: 'B', Q: 'RB', K: 'Menu', N: 'Hold LB', T: 'LT', E: 'X' },
    touch: { WASD: 'Left thumb', Space: 'JUMP', Shift: 'SPRINT', C: 'CROUCH', Q: 'ROLL', K: 'Play as', N: 'Transform', T: 'Tail', E: 'BIG TAIL' }
  };
  const FORM_HINTS = {
    shiba: [['WASD', 'move'], ['Shift', 'run'], ['Space', 'jump (hooked: hold to reel in)'], ['T', 'stretchy tail: grab / throw (in the air: hook and swing)'], ['C', 'squeeze'], ['E', 'big tail (Q: whip round, C: slam)'], ['Q', 'bark'], ['G', 'tail too']],
    spider: [['WASD', 'move'], ['Shift', 'run'], ['Space', 'jump'], ['Walls', 'walk into one to climb it'], ['Q', 'rear up'], ['G', 'web: wrap it / zip to a wall']],
    rat: [['WASD', 'scurry'], ['Shift', 'run'], ['Space', 'jump'], ['Q', 'squeak'], ['G', 'squeeze through gaps']],
    snake: [['WASD', 'slither'], ['Shift', 'faster'], ['Q', 'strike'], ['C', 'coil up'], ['G', 'constrict']],
    eagle: [['WASD', 'steer'], ['Space', 'hop, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'boost'], ['Q', 'screech'], ['G', 'dive and grab / drop']],
    ocelot: [['WASD', 'steer'], ['Space', 'jump, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'gallop / boost'], ['Q', 'roar'], ['G', 'pounce']]
  };
  function renderHints() {
    let list = HINTS[device + (riding ? 'Ride' : '')];
    if (ctrl !== 'human') list = CHAR_HINTS[ctrl].map(([k, v]) => [(KEY_ON[device] && KEY_ON[device][k]) || k, v]);
    else if (heroForm === 'human') { try { list = itemHintList().concat(list); } catch (err) { /* items not set up yet */ } }
    if (ctrl === 'human' && heroForm !== 'human') {
      list = FORM_HINTS[heroForm].concat(device === 'kbm' ? [['N', 'next form'], ['U', 'back to human']] : [['N', 'next form']])
        .map(([k, v]) => [(KEY_ON[device] && KEY_ON[device][k]) || k, v]);
    }
    // Leave out hints for kit modules this game has switched off.
    const offWords = [[!MOD.shapeshift || (CFG.forms && !CFG.forms.length), /transform|next form|back to human|become a beast/], [!MOD.powers && !MOD.mount, /^command|roots|launch/],
      [!MOD.shifts, /cat legs|wings|grip/], [!MOD.dog, /dog trick|throw ball|pet/], [!MOD.mount, /^ride/]];
    list = list.filter((h) => !offWords.some(([off, re]) => off && re.test(h[1])));
    $('hints').innerHTML = list.map((h) => '<span class="key">' + h[0] + '</span> ' + h[1]).join(' · ');
  }
  function setDevice(d) {
    if (d === device) return;
    device = d;
    renderHints();
    $('touch').hidden = d !== 'touch';
    document.body.classList.toggle('touch', d === 'touch');
  }
  setDevice(window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'kbm');

  // The Tune panel: live sliders for movement and city numbers, saved on this device. Copy sends the values as JSON.
  const TUNE_UI = [
    ['Movement', [['jog', 'Jog speed', 2, 6, 0.1, ' m/s'], ['sprint', 'Sprint speed', 4, 9, 0.1, ' m/s'], ['sprintMax', 'Top sprint speed', 5, 11, 0.1, ' m/s'],
      ['jumpV', 'Jump strength', 4, 9, 0.1, ''], ['catJump', 'Cat legs: extra jump', 0, 1, 0.05, ''], ['glideSink', 'Glide: sink speed', 0.5, 5, 0.1, ' m/s'],
      ['glideSpeed', 'Glide: forward speed', 5, 16, 0.5, ' m/s'], ['hangPump', 'Tail hang: pump strength', 0.5, 5, 0.1, ''],
      ['tripChance', 'Trip sprinting down steps', 0, 1, 0.05, ''], ['shoveSpeed', 'Shoved by walkers faster than', 0.2, 3, 0.1, ' m/s']]],
    ['City', [['reaction', 'Driver reaction time', 0, 1.2, 0.05, ' s'], ['carSpeed', 'Car speed', 4, 16, 0.5, ' m/s'], ['cars', 'Cars', 0, 10, 1, ''],
      ['peds', 'Pedestrians', 0, 40, 1, ''], ['pedKnock', 'Knock people over above', 2, 9, 0.5, ' m/s']]]
  ];
  const TUNE_KEY = 'greybox-tune:' + (CFG.title || 'greybox');   // each game keeps its own tuning
  const TUNE_DEFAULT = Object.fromEntries(TUNE_UI.flatMap(([, rows]) => rows.map(([k]) => [k, TUNE[k]])));
  try { Object.assign(TUNE, JSON.parse(localStorage.getItem(TUNE_KEY) || '{}')); } catch (err) { /* storage blocked */ }
  (function buildTunePanel() {
    const panel = document.createElement('div');
    panel.id = 'tunePanel'; panel.hidden = true;
    let html = '<div class="trow"><b>Tune</b><span class="grow"></span><button id="tReset" type="button">Reset all</button><button id="tCopy" type="button">Copy values</button><button id="tClose" type="button">Close</button></div>';
    for (const [title, rows] of TUNE_UI) {
      html += '<h3>' + title + '</h3>';
      for (const [k, label, lo, hi, st, unit] of rows) {
        html += '<label class="tslider"><span>' + label + '</span><input type="range" min="' + lo + '" max="' + hi + '" step="' + st + '" data-k="' + k + '" data-u="' + unit +
          '"><output></output></label>';
      }
    }
    html += '<textarea id="tJson" readonly hidden aria-label="Tuning values"></textarea>';
    panel.innerHTML = html;
    document.body.appendChild(panel);
    const sync = () => panel.querySelectorAll('input[type=range]').forEach((r) => {
      r.value = TUNE[r.dataset.k];
      r.nextElementSibling.textContent = (+r.value).toFixed(r.step < 1 ? (r.step < 0.1 ? 2 : 1) : 0) + r.dataset.u;
    });
    const save = () => { try { localStorage.setItem(TUNE_KEY, JSON.stringify(Object.fromEntries(Object.keys(TUNE_DEFAULT).map((k) => [k, TUNE[k]])))); } catch (err) { /* storage blocked */ } };
    panel.addEventListener('input', (e) => { const r = e.target; if (!r.dataset.k) return; TUNE[r.dataset.k] = +r.value; save(); sync(); });
    panel.addEventListener('keydown', (e) => e.stopPropagation());
    $('tReset').addEventListener('click', () => { Object.assign(TUNE, TUNE_DEFAULT); save(); sync(); toast('Tuning reset'); });
    $('tCopy').addEventListener('click', () => {
      const txt = JSON.stringify(Object.fromEntries(Object.keys(TUNE_DEFAULT).map((k) => [k, TUNE[k]])));
      const ta = $('tJson'); ta.hidden = false; ta.value = txt; ta.select();
      try { navigator.clipboard.writeText(txt).then(() => toast('Values copied')); } catch (err) { /* select it instead */ }
    });
    const toggle = () => { panel.hidden = !panel.hidden; $('bTune').classList.toggle('on', !panel.hidden); if (!panel.hidden) sync(); };
    $('tClose').addEventListener('click', toggle);
    tap('bTune', toggle);
    sync();
  })();
  // On a phone the tool buttons fold into a menu; Transform, Shift and Throw / Tail stay out.
  tap('bMenu', () => { const open = !$('tools').classList.contains('open'); $('tools').classList.toggle('open', open); document.body.classList.toggle('menu-open', open); $('bMenu').textContent = open ? 'Close' : 'Menu'; });
  tap('bCmd', () => { pressed.call = true; });

  // Gamepad (standard / Xbox layout), polled once a frame.
  const padPrev = [];
  const padView = { down: false, start: 0, fired: false };
  const padMenu = { down: false, start: 0, fired: false };
  const padLB = { down: false, start: 0, fired: false };
  const padY = { down: false, start: 0, fired: false };
  const dz = (v) => { const a = Math.abs(v); return a < TUNE.deadzone ? 0 : Math.sign(v) * (a - TUNE.deadzone) / (1 - TUNE.deadzone); };
  // Controllers, if the browser lets this page have them (a frame without permission, or none plugged in: none).
  function gamepads() { try { return (navigator.getGamepads && navigator.getGamepads()) || []; } catch (err) { return []; } }
  function readPad() {
    const out = { mx: 0, my: 0, lx: 0, ly: 0, sprint: false, up: false, down: false, lb: false, rb: false };
    const nowMs = performance.now();
    const list = gamepads();
    let gp = null;
    for (const g of list) if (g && g.connected && !(TWO.on && g.index === TWO.padIndex)) { gp = g; if (g.mapping === 'standard') break; }   // not player two's
    if (!gp) return out;
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    const edge = (i) => { const now = b(i), was = padPrev[i]; padPrev[i] = now; return now && !was; };
    out.mx = dz(gp.axes[0] || 0); out.my = -dz(gp.axes[1] || 0);
    out.lx = dz(gp.axes[2] || 0); out.ly = dz(gp.axes[3] || 0);
    out.sprint = b(7);                                   // RT
    if (edge(10)) pressed.flop = true;                   // left stick click: go limp
    if (edge(6) && !(MOD.items && ITEMS.hand)) pressed.throwBall = true;   // LT: throw the ball (with an item in hand, LT aims)
    out.lb = b(4); out.rb = b(5);                        // held: Z rotation in pose mode
    // View: tap for the controls panel, hold for pose mode.
    const view = b(8);
    if (view && !padView.down) { padView.down = true; padView.start = nowMs; padView.fired = false; }
    if (view && !padView.fired && nowMs - padView.start > 600) { pressed.pose = true; padView.fired = true; }
    if (!view && padView.down) { padView.down = false; if (!padView.fired) pressed.help = true; }
    if (edge(0)) pressed.jump = true;                    // A
    if (edge(1)) pressed.crouch = true;                  // B
    if (edge(2)) pressed.ride = true;                    // X
    out.up = b(0); out.down = b(1);                      // held A / B: climb and dive on the mount
    // Y: tap for a dog trick, hold for the next partial shift.
    const yb = b(3);
    if (yb && !padY.down) { padY.down = true; padY.start = nowMs; padY.fired = false; }
    if (yb && !padY.fired && nowMs - padY.start > 500) { pressed.shiftCycle = true; padY.fired = true; }
    if (!yb && padY.down) { padY.down = false; if (!padY.fired) pressed.dogTrick = true; }
    // Menu: tap to change character, hold to reset.
    const menu = b(9);
    if (menu && !padMenu.down) { padMenu.down = true; padMenu.start = nowMs; padMenu.fired = false; }
    if (menu && !padMenu.fired && nowMs - padMenu.start > 600) { pressed.reset = true; padMenu.fired = true; }
    if (!menu && padMenu.down) { padMenu.down = false; if (!padMenu.fired) pressed.playAs = true; }
    if (edge(5)) pressed.roll = true;                    // RB: roll, or the mount's dash
    // LB: tap to call the ocelot, hold to transform.
    const lb = b(4);
    if (lb && !padLB.down) { padLB.down = true; padLB.start = nowMs; padLB.fired = false; }
    if (lb && !padLB.fired && nowMs - padLB.start > 500) { pressed.morph = true; padLB.fired = true; }
    if (!lb && padLB.down) { padLB.down = false; if (!padLB.fired) pressed.call = true; }
    if (edge(12)) { if (LOCK.target || pickLock()) pressed.lock = true; else pressed.emote = 0; }   // d-pad up: lock on (with someone near), else the first emote; d-pad: the first four emotes
    if (edge(15)) { if (MOD.items && ITEMS.carried.length) pressed.itemNext = true; else pressed.emote = 1; }   // d-pad right: next item, if she has any
    if (edge(13)) pressed.emote = 2;
    if (edge(14)) pressed.emote = 3;
    if (edge(11)) { if (MOD.stretch && stretchOn()) pressed.stilts = true; else pressed.emoteNext = true; }   // right stick click: stilts (stretch) or the next emote
    if (out.mx || out.my || out.lx || out.ly || gp.buttons.some((x) => x.pressed)) setDevice('pad');
    if (!SFX.ctx || SFX.ctx.state !== 'running') if (gp.buttons.some((x) => x.pressed)) audioUnlock();   // controller players start the sound too (where the browser allows it)
    return out;
  }

  function readInput() {
    const k = (c) => keys.has(c) ? 1 : 0;
    let mx = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft');
    let my = k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown');
    const pad = readPad();
    mx += pad.mx + touch.x; my += pad.my - touch.y;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    input.mx = mx; input.my = my;
    input.lookX = pad.lx; input.lookY = pad.ly;
    input.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || pad.sprint || touchSprint;
    input.up = keys.has('Space') || pad.up || touchHeld.jump;
    input.down = keys.has('KeyC') || keys.has('ControlLeft') || pad.down || touchHeld.crouch;
    input.lb = pad.lb; input.rb = pad.rb;
    for (const n in pressed) { input[n] = pressed[n]; pressed[n] = false; }
  }

