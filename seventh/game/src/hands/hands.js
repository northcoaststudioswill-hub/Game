// The hands (Ada): every device is one thing: {id, kind, x, z, a, b, start}. Pads, two halves of a keyboard, two thumbs. x to the right, z towards us, so stick up is z = -1.
export function createHands({ has = () => false, gone = () => { } } = {}) {
  const keys = new Set(), taps = new Set(), D = new Map(), touch = { x: 0, z: 0, a: false, tap: false }, dev = (id, kind) => D.get(id) || D.set(id, { id, kind, x: 0, z: 0, a: false, was: false, pressed: false, b: false, start: false, startWas: false, startPressed: false, seen: -99, t: 0 }).get(id);
  let wasd = -99, clock = 0, np = 0; const any = (...k) => k.some(c => keys.has(c) || taps.has(c));
  addEventListener('keydown', e => { if (!e.repeat) { keys.add(e.code); taps.add(e.code); } if (/^(Arrow|Space|Enter)/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); taps.clear(); touch.x = touch.z = 0; touch.a = false; }); addEventListener('contextmenu', e => e.preventDefault());
  const round = (x, z, dead = .2, full = .92) => { const l = Math.hypot(x, z); if (l < dead) return [0, 0]; const k = Math.min(1, (l - dead) / (full - dead)) / l; return [x * k, z * k]; };
  const pads = () => { try { return [...(navigator.getGamepads?.() || [])].filter(g => g?.connected); } catch { return []; } };
  // two thumbs: the left half steers from wherever it lands, the right half is one big button
  let st = null; const R = () => Math.min(innerWidth, innerHeight) * .13, skip = e => e.pointerType === 'mouse' || !!e.target.closest?.('button,[data-tap]');
  addEventListener('pointerdown', e => { if (skip(e)) return; dev('touch', 'touch').seen = clock; if (e.clientX < innerWidth * .5 && !st) { st = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY }; } else { touch.a = touch.tap = true; touch.aid = e.pointerId; } });
  addEventListener('pointermove', e => { if (st?.id !== e.pointerId) return; const r = R(); let x = e.clientX - st.x, y = e.clientY - st.y; const l = Math.hypot(x, y); if (l > r * 1.25) { st.x = e.clientX - x / l * r * 1.25; st.y = e.clientY - y / l * r * 1.25; x = x / l * r; y = y / l * r; } st.cx = st.x + x; st.cy = st.y + y;[touch.x, touch.z] = round(x / r, y / r, .15, .95); });
  const up = e => { if (st?.id === e.pointerId) { st = null; touch.x = touch.z = 0; } else if (e.pointerId === touch.aid) touch.a = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const H = {
    list: D, touch, get stick() { return st; }, split: false,                             // split: the arrows belong to somebody else than WASD
    get pads() { return np; }, coarse: !!globalThis.matchMedia?.('(pointer:coarse)').matches, get thumb() { return { id: st ? st.id : null, ox: st ? st.x : 0, oy: st ? st.y : 0, x: st ? st.cx : 0, y: st ? st.cy : 0, a: touch.a }; },
    rumble(id, k = .5, s = .1) { try { if (id?.startsWith('pad')) navigator.getGamepads()[+id.slice(3)]?.vibrationActuator?.playEffect?.('dual-rumble', { duration: s * 1000, strongMagnitude: Math.min(1, k * .8), weakMagnitude: Math.min(1, k) })?.catch?.(() => { }); else if (id === 'touch' && k > .3) navigator.vibrate?.(Math.round(10 + 60 * k * s)); } catch { } },
    frame(dt) {
      clock += dt; const put = (d, x, z, a, b, start) => { const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } d.x = x; d.z = z; d.pressed = a && !d.was; d.was = d.a = a; d.b = b; d.startPressed = start && !d.startWas; d.startWas = d.start = start; if (a || l > .1 || start) d.seen = clock; d.t = clock; };
      const here = new Set(); np = 0; for (const g of pads()) { const id = 'pad' + g.index, B = (...n) => n.some(i => g.buttons[i]?.pressed || g.buttons[i]?.value > .4), [sx, sz] = round(g.axes[0] || 0, g.axes[1] || 0), dx = B(15) - B(14), dz = B(13) - B(12); here.add(id); np++; put(dev(id, 'pad'), dx || sx, dz || sz, B(0, 2, 5, 7), B(1), B(9)); }
      for (const d of [...D.values()]) if (d.kind === 'pad' && !here.has(d.id)) { D.delete(d.id); gone(d.id); }
      const wx = any('KeyD') - any('KeyA'), wz = any('KeyS') - any('KeyW'), ax = any('ArrowRight') - any('ArrowLeft'), az = any('ArrowDown') - any('ArrowUp'); if (wx || wz) wasd = clock; const entr = any('Enter', 'NumpadEnter', 'ControlRight', 'Slash');
      // one alone may use either half. Whoever presses Enter while another steers with WASD is a second person
      if (!H.split && entr && clock - wasd < 4 && has('kb')) { H.split = true; }
      if (H.split) { put(dev('kb', 'kb'), wx, wz, any('Space', 'KeyJ', 'KeyE'), any('KeyQ'), any('Escape', 'KeyP')); put(dev('kb2', 'kb2'), ax, az, entr, any('Backspace'), false); } else if (keys.size || taps.size || D.has('kb')) put(dev('kb', 'kb'), wx || ax, wz || az, any('Space', 'KeyJ', 'KeyE') || entr, any('KeyQ'), any('Escape', 'KeyP'));
      if (D.has('touch')) { put(D.get('touch'), touch.x, touch.z, touch.a || touch.tap, false, false); touch.tap = false; } taps.clear();
    },
  };
  return H;
}
