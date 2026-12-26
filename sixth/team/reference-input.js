// Five hands: Xbox pad, keys, mouse, two thumbs, one thumb. stick.y > 0 always means NOSE DOWN; which way that is on your stick is asked by the first dive. No Shift, Ctrl, Alt. Owned by Juno, touch layer by Echo.
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false }), keys = new Set(), taps = new Set(), set = (o, d) => { o.pressed = d && !o.down; o.released = !d && o.down; o.down = d; }, any = (...k) => k.some(c => keys.has(c) || taps.has(c)), S = () => G.save?.data?.settings || {};
  const m = { x: 0, y: 0, l: false, r: false, tl: false, t: 0 }; let ov = null, askT = 0, rep = 0, repK = '', wasY = false, wasN = false, kx = 0, ky = 0, clock = 0;
  const seen = k => { if (I.kind !== k) { I.kind = k; G.events.emit('hands', { kind: k }); } };
  addEventListener('keydown', e => { if (e.target?.tagName === 'INPUT') return; if (!e.repeat) { keys.add(e.code); taps.add(e.code); seen('kb'); } if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); taps.clear(); m.l = m.r = false; });
  const isMouse = e => e.pointerType === 'mouse'; addEventListener('pointermove', e => { if (!isMouse(e)) return; const k = .42 * Math.min(innerWidth, innerHeight); m.x = (e.clientX - innerWidth / 2) / k; m.y = -(e.clientY - innerHeight / 2) / k; m.t = clock; });
  addEventListener('pointerdown', e => { if (!isMouse(e)) return; if (e.button === 2) m.r = true; else if (e.button === 0) m.l = m.tl = true; if (G.game?.state === 'fly') seen('mouse'); }); addEventListener('pointerup', e => { if (!isMouse(e)) return; if (e.button === 2) m.r = false; else m.l = false; }); addEventListener('contextmenu', e => e.preventDefault());
  const round = (x, y, dead, full) => { const l = Math.hypot(x, y); if (l < dead) return [0, 0]; const k = Math.min(1, (l - dead) / (full - dead)), c = k * (.55 + .45 * k) / l; return [x * c, y * c]; };   // soft in the middle, whole at the rim: centimetres need a soft middle
  const I = {
    stick: { x: 0, y: 0 }, raw: { x: 0, y: 0 }, fold: b(), brake: b(), pause: b(), menu: { x: 0, y: 0, yes: b(), no: b() }, kind: matchMedia?.('(pointer:coarse)').matches ? 'touch' : 'kb', touch: { on: false, x: 0, y: 0, fold: false, brake: false, pause: false, tapped: {} }, asking: false,
    override(o) { ov = o; }, tap(w) { I.touch.tapped[w] = true; }, endFrame() { taps.clear(); m.tl = false; I.touch.tapped = {}; },
    // The first dive asks: whichever way you push then IS down, for this kind of hand, from now on. ask() at the start of the first flight; event 'hands:learned' {kind, up} (up = pushing up dives)
    ask() { if (S().dive?.[I.kind] === undefined) { I.asking = true; askT = 0; } }, get diveUp() { return S().dive?.[I.kind] ?? (I.kind !== 'mouse' && I.kind !== 'touch'); }, set diveUp(v) { (S().dive ||= {})[I.kind] = !!v; G.save.write?.(); },
    rumble(k = .5, s = .1) { if (S().rumble === false) return; try { if (I.kind === 'pad') pad()?.vibrationActuator?.playEffect?.('dual-rumble', { duration: s * 1000, strongMagnitude: Math.min(1, k * .8), weakMagnitude: Math.min(1, k) })?.catch?.(() => { }); else if (I.kind === 'touch' && k > .4) navigator.vibrate?.(Math.round(8 + 60 * k * s)); } catch { } },
    frame(dt = 1 / 60) {
      clock += dt; const g = pad(), B = (...n) => !!g && n.some(i => g.buttons[i]?.pressed || g.buttons[i]?.value > .35), T = I.touch, tp = T.tapped; let x = 0, y = 0, f = false, r = false, p = false, yes = false, no = false;
      if (g) { const [sx, sy] = round(g.axes[0] || 0, -(g.axes[1] || 0), .12, .96), dx = B(15) - B(14), dy = B(12) - B(13); if (sx || sy || dx || dy || B(0, 1, 2, 3, 4, 5, 6, 7, 9)) seen('pad'); if (I.kind === 'pad') { x = dx || sx; y = dy || sy; } f ||= B(0, 7, 5); r ||= B(1, 2, 6, 4); p ||= B(9); yes ||= B(0); no ||= B(1); }
      if (I.kind === 'kb') { const tx = any('KeyD', 'ArrowRight') - any('KeyA', 'ArrowLeft'), ty = any('KeyW', 'ArrowUp') - any('KeyS', 'ArrowDown'), e = 1 - Math.exp(-dt * 7); kx += (tx - kx) * e; ky += (ty - ky) * e; if (!tx && Math.abs(kx) < .03) kx = 0; if (!ty && Math.abs(ky) < .03) ky = 0; x = kx; y = ky; } else kx = ky = 0;
      f ||= any('Space'); r ||= any('KeyE', 'KeyF'); p ||= any('Escape', 'KeyP'); yes ||= any('Enter', 'Space'); no ||= any('Escape', 'Backspace');
      if (I.kind === 'mouse') { [x, y] = round(m.x, m.y, .05, 1); f ||= m.l || m.tl; r ||= m.r; }
      if (T.on && (T.x || T.y || T.fold || T.brake || tp.fold || tp.brake)) seen('touch'); if (I.kind === 'touch') { [x, y] = round(T.x, T.y, .08, 1); f ||= T.fold || !!tp.fold; r ||= T.brake || !!tp.brake; } p ||= T.pause || !!tp.pause;
      if (ov) { x = ov.x || 0; y = ov.y || 0; f = !!ov.fold; r = !!ov.brake; }
      const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } I.raw.x = x; I.raw.y = y;
      if (I.asking && !ov) { if (Math.abs(y) > .45 && Math.abs(y) > Math.abs(x)) { if ((askT += dt) > .12) { I.asking = false; I.diveUp = y > 0; G.events.emit('hands:learned', { kind: I.kind, up: y > 0 }); } } else askT = 0; }
      const d = ov ? 1 : I.asking && Math.abs(y) > .3 ? Math.sign(y) : I.diveUp ? 1 : -1; I.stick.x = x; I.stick.y = y * d + 0;
      if (I.kind === 'touch' && !ov && I.stick.y > .93 && Math.abs(x) < .35) f = true;   // one thumb alone: pushed to the rim, the wings fold
      set(I.fold, f); set(I.brake, r); set(I.pause, !ov && p); set(I.menu.yes, !ov && yes); set(I.menu.no, !ov && no);
      // menus: pulses, first at once, then after a third of a second
      const mx = ov ? 0 : I.kind === 'pad' ? (Math.abs(g?.axes[0] || 0) > .5 ? Math.sign(g.axes[0]) : B(15) - B(14)) : any('KeyD', 'ArrowRight') - any('KeyA', 'ArrowLeft'), my = ov ? 0 : I.kind === 'pad' ? (Math.abs(g?.axes[1] || 0) > .5 ? -Math.sign(g.axes[1]) : B(12) - B(13)) : any('KeyW', 'ArrowUp') - any('KeyS', 'ArrowDown'), k = mx + ',' + my; I.menu.x = I.menu.y = 0; if (k === '0,0') { repK = ''; } else if (k !== repK) { repK = k; rep = .35; I.menu.x = mx; I.menu.y = my; } else if ((rep -= dt) <= 0) { rep = .12; I.menu.x = mx; I.menu.y = my; }
    },
  };
  function pad() { try { for (const g of navigator.getGamepads?.() || []) if (g?.connected) return g; } catch { } return null; }
  return I;
}
