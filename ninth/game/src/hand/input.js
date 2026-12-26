// Hands: Xbox pad, keys, one thumb plus two buttons. stick y > 0 = away from us. (Ada, after Juno's input for Dead Stick)
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false }), keys = new Set(), taps = new Set(), set = (o, d) => { o.pressed = d && !o.down; o.released = !d && o.down; o.down = d; }, any = (...k) => k.some(c => keys.has(c) || taps.has(c)); let ov = null, kx = 0, ky = 0, raw = false, shut = false, idle = 0; G.events.on('slack', () => { shut = false; }); G.events.on('again', () => { shut = false; });
  const seen = k => { if (I.kind !== k) { I.kind = k; G.events.emit('hands', { kind: k }); } };
  addEventListener('keydown', e => { if (!e.repeat) { keys.add(e.code); taps.add(e.code); seen('kb'); } if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); taps.clear(); }); addEventListener('contextmenu', e => e.preventDefault());
  const round = (x, y, dead, full) => { const l = Math.hypot(x, y); if (l < dead) return [0, 0]; const k = Math.min(1, (l - dead) / (full - dead)) / l; return [x * k, y * k]; };
  const pad = () => { try { for (const g of navigator.getGamepads?.() || []) if (g?.connected) return g; } catch { } return null; };
  const I = {
    stick: { x: 0, y: 0 }, look: 0, latch: false, up: b(), down: b(), pause: b(), again: b(), kind: matchMedia?.('(pointer:coarse)').matches ? 'touch' : 'kb', touch: { x: 0, y: 0, up: false, down: false, tapped: {} }, override(o) { ov = o; }, endFrame() { taps.clear(); I.touch.tapped = {}; },
    rumble(k = .5, s = .1) { try { if (I.kind === 'pad') pad()?.vibrationActuator?.playEffect?.('dual-rumble', { duration: s * 1000, strongMagnitude: Math.min(1, k * .8), weakMagnitude: Math.min(1, k) })?.catch?.(() => { }); else if (I.kind === 'touch' && k > .4) navigator.vibrate?.(Math.round(8 + 60 * k * s)); } catch { } },
    frame(dt = 1 / 60) {
      const g = pad(), B = (...n) => !!g && n.some(i => g.buttons[i]?.pressed || g.buttons[i]?.value > .3), T = I.touch; let x = 0, y = 0, u = false, d = false, p = false, r = false, lk = 0;
      if (g) { const [sx, sy] = round(g.axes[0] || 0, -(g.axes[1] || 0), .14, .96), dx = B(15) - B(14), dy = B(12) - B(13); if (sx || sy || dx || dy || B(0, 1, 2, 3, 4, 5, 6, 7, 9)) seen('pad'); if (I.kind === 'pad') { x = dx || sx; y = dy || sy; } u ||= B(0, 7, 5); d ||= B(1, 2, 6, 4); p ||= B(9); r ||= B(3, 8); lk = Math.abs(g.axes[2] || 0) > .18 ? g.axes[2] : 0; }
      if (I.kind === 'kb') { const tx = any('KeyD', 'ArrowRight') - any('KeyA', 'ArrowLeft'), ty = any('KeyW', 'ArrowUp') - any('KeyS', 'ArrowDown'), e = 1 - Math.exp(-dt * 10); kx += (tx - kx) * e; ky += (ty - ky) * e; if (!tx && Math.abs(kx) < .03) kx = 0; if (!ty && Math.abs(ky) < .03) ky = 0; x = kx; y = ky; } else kx = ky = 0;
      u ||= any('Space', 'KeyJ'); d ||= any('KeyE', 'KeyK', 'ShiftLeft'); p ||= any('Escape', 'KeyP'); r ||= any('KeyR'); lk ||= any('KeyX') - any('KeyZ');
      if (I.kind === 'touch') { [x, y] = round(T.x, T.y, .1, 1); u ||= T.up || !!T.tapped.up; d ||= T.down || !!T.tapped.down; }
      /* for a hand that cannot hold long: one press closes it, the next one opens it; it opens by itself when there is nothing to hold (Bo) */ if (I.latch && !ov && G.state !== 'paused') { if (u && !raw) { shut = !shut; idle = 0; } raw = u; if (shut) { idle = G.S?.her?.planted ? 0 : idle + dt; if (idle > .35) shut = false; } u = shut; } else { raw = u; shut = false; }
      if (ov) { x = ov.x || 0; y = ov.y || 0; u = !!ov.up; d = !!ov.down; } const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; }
      I.stick.x = x; I.stick.y = y; I.look = ov ? ov.look || 0 : lk; set(I.up, u); set(I.down, d); set(I.pause, !ov && p); set(I.again, !ov && r);
    },
  };
  return I;
}
