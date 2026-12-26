// Hands: Xbox pad, keys, one thumb plus two buttons. stick y > 0 = away from us. (Ada, after Juno's input for Dead Stick)
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false }), keys = new Set(), taps = new Set(), set = (o, d) => { o.pressed = d && !o.down; o.released = !d && o.down; o.down = d; }, any = (...k) => k.some(c => keys.has(c) || taps.has(c)); let ov = null, kx = 0, ky = 0, raw = false, shut = false, idle = 0, mine = -1, halted = false, kept = false, keep = 0, eat = false, rest = 0, hung = false, lost = false, click = false, clicked = false; G.events.on('slack', () => { shut = false; }); G.events.on('again', () => { shut = kept = false; keep = 0; });
  const seen = k => { if (I.kind !== k) { I.kind = k; G.events.emit('hands', { kind: k }); } };
  addEventListener('keydown', e => { if (!e.repeat) { keys.add(e.code); taps.add(e.code); seen('kb'); } if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { click = false; keys.clear(); taps.clear(); }); addEventListener('contextmenu', e => e.preventDefault());
  // the left mouse button is the same hand as Space (Ada; Hana's yes)
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && G.state !== 'paused' && !e.target?.closest?.('button')) { click = clicked = true; seen('kb'); } }); addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && e.button === 0) click = false; });
  const round = (x, y, dead, full) => { const l = Math.hypot(x, y); if (l < dead) return [0, 0]; const k = Math.min(1, (l - dead) / (full - dead)) / l; return [x * k, y * k]; };
  // several things call themselves a pad (a wheel, a headset, one with an empty battery): the one somebody really moves is the one that counts (Ada)
  const alive = g => g.buttons.some(b => b.pressed || b.value > .5) || g.axes.slice(0, 4).some(a => Math.abs(a) > .5 && Math.abs(a) <= 1.001);
  const pad = () => { let first = null, now = null, there = false; try { for (const g of navigator.getGamepads?.() || []) { if (!g?.connected) continue; first ||= g; if (g.index === mine) { now = g; there = true; } else if (alive(g) && !(now && alive(now))) now = g; } } catch { } const g = now || first; if (mine >= 0 && !there && I.kind === 'pad') lost = true; /* his own pad is gone, whatever else is still plugged in */ mine = g ? g.index : -1; return g; };
  const I = {
    stick: { x: 0, y: 0 }, solid: false, look: 0, latch: false, up: b(), down: b(), pause: b(), again: b(), kind: matchMedia?.('(pointer:coarse)').matches ? 'touch' : 'kb', touch: { x: 0, y: 0, up: false, down: false, tapped: {} }, override(o) { ov = o; }, endFrame() { clicked = false; taps.clear(); I.touch.tapped = {}; },
    rumble(k = .5, s = .1) { try { if (I.kind === 'pad') pad()?.vibrationActuator?.playEffect?.('dual-rumble', { duration: s * 1000, strongMagnitude: Math.min(1, k * .8), weakMagnitude: Math.min(1, k) })?.catch?.(() => { }); else if (I.kind === 'touch' && k > .4) navigator.vibrate?.(Math.round(8 + 60 * k * s)); } catch { } },
    frame(dt = 1 / 60) {
      const g = pad(), B = (...n) => !!g && n.some(i => g.buttons[i]?.pressed || g.buttons[i]?.value > .3), T = I.touch; let x = 0, y = 0, u = false, d = false, p = false, r = false, lk = 0;
      if (g) { const [sx, sy] = round(g.axes[0] || 0, -(g.axes[1] || 0), .14, .96), dx = B(15) - B(14), dy = B(12) - B(13); if (Math.hypot(sx, sy) > .3 || dx || dy || B(0, 1, 2, 3, 4, 5, 6, 7, 9)) seen('pad'); if (I.kind === 'pad') { x = dx || sx; y = dy || sy; } u ||= B(0, 7, 5); d ||= B(1, 2, 6, 4); p ||= B(9); if (B(3, 8)) rest += dt; else rest = 0; r ||= rest > .6; /* back to the top only when HELD: Y lies beside A */ lk = I.kind === 'pad' && Math.abs(g.axes[2] || 0) > .18 ? g.axes[2] : 0; } if (lost) { lost = false; if (G.state !== 'paused') p = true; }   // a pad that dies in the air: the world waits
      if (I.kind === 'kb') { const tx = any('KeyD', 'ArrowRight') - any('KeyA', 'ArrowLeft'), ty = any('KeyW', 'ArrowUp') - any('KeyS', 'ArrowDown'), e = 1 - Math.exp(-dt * 10); kx += (tx - kx) * e; ky += (ty - ky) * e; if (!tx && Math.abs(kx) < .03) kx = 0; if (!ty && Math.abs(ky) < .03) ky = 0; x = kx; y = ky; } else kx = ky = 0;
      u ||= any('Space', 'KeyJ') || click || clicked; d ||= any('KeyE', 'KeyK', 'ShiftLeft'); p ||= any('Escape', 'KeyP'); r ||= any('KeyR'); lk ||= any('KeyX') - any('KeyZ');
      if (I.kind === 'touch') { [x, y] = round(T.x, T.y, .1, 1); u ||= T.up || !!T.tapped.up; d ||= T.down || !!T.tapped.down; }
      // THE EDGE OF THE PAUSE (Ada): the press that answers 'Go on' is used up. Whoever hung on the line when he paused still hangs on it, until his own next press takes over (at most 1.5 s)
      if (!ov) { const stop = G.state === 'paused'; if (stop && !halted) { kept = hung; keep = 0; } if (!stop && halted) { eat = u && !(kept && I.solid); keep = kept ? 1.5 : 0; if (I.latch) { shut = kept; raw = u; keep = 0; eat = false; } } if (stop && !u) I.solid = false; if (!stop) I.solid = u; halted = stop;
        if (!stop && !I.latch) { if (eat) { if (!u) eat = false; else u = false; } else if (u) keep = 0; if (keep > 0) { keep -= dt; u = true; } } }
      /* for a hand that cannot hold long: one press closes it, the next one opens it; it opens by itself when there is nothing to hold (Bo) */ if (I.latch && !ov && G.state !== 'paused') { if (u && !raw) { shut = !shut; idle = 0; } raw = u; if (shut) { idle = G.S?.her?.planted ? 0 : idle + dt; if (idle > .35) shut = false; } u = shut; } else { raw = u; if (!I.latch) shut = false; }
      if (G.state !== 'paused') hung = u;   // his own hand, not the lesson's (first.js closes it for one breath)
      if (ov) { x = ov.x || 0; y = ov.y || 0; u = !!ov.up; d = !!ov.down; } const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; }
      I.stick.x = x; I.stick.y = y; I.look = ov ? ov.look || 0 : lk; set(I.up, u); set(I.down, d); set(I.pause, !ov && p); set(I.again, !ov && r);
    },
  };
  return I;
}
