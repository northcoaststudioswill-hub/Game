// STUB by Leader: pad, keys, mouse, one finger. Juno owns and deepens this.
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false }), keys = new Set(), set = (o, d) => { o.pressed = d && !o.down; o.released = !d && o.down; o.down = d; }, any = (...k) => k.some(c => keys.has(c)); let ov = null; const m = { x: 0, y: 0, l: false, r: false, on: false };
  addEventListener('keydown', e => { keys.add(e.code); I.kind = 'kb'; m.on = false; if (/Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); m.l = m.r = false; });
  addEventListener('mousemove', e => { m.x = (e.clientX / innerWidth - .5) * 2.4; m.y = (e.clientY / innerHeight - .5) * 2.4; m.on = true; }); addEventListener('mousedown', e => { if (e.button) m.r = true; else m.l = true; m.on = true; }); addEventListener('mouseup', e => { if (e.button) m.r = false; else m.l = false; }); addEventListener('contextmenu', e => e.preventDefault());
  const I = { stick: { x: 0, y: 0 }, fold: b(), brake: b(), pause: b(), menu: { x: 0, y: 0, yes: b(), no: b() }, kind: 'kb', touch: { on: false, x: 0, y: 0, fold: false, brake: false, pause: false }, override(o) { ov = o; }, rumble() { },
    frame() {
      let x = 0, y = 0, f = false, r = false, p = false, yes = false, no = false, g = null; try { g = [...(navigator.getGamepads?.() || [])].find(q => q?.connected); } catch { }
      if (ov) { x = ov.x || 0; y = ov.y || 0; f = !!ov.fold; r = !!ov.brake; }
      else {
        x = any('KeyD', 'ArrowRight') - any('KeyA', 'ArrowLeft'); y = any('KeyW', 'ArrowUp') - any('KeyS', 'ArrowDown'); f = any('Space'); r = any('KeyE', 'KeyF'); p = any('Escape', 'KeyP'); yes = any('Enter', 'Space'); no = any('Escape');
        if (m.on && !x && !y) { x = m.x; y = m.y * -1; f ||= m.l; r ||= m.r; I.kind = 'mouse'; }
        if (g) { const d = v => Math.abs(v) < .14 ? 0 : v, B = (...n) => n.some(i => g.buttons[i]?.pressed || g.buttons[i]?.value > .4), gx = d(g.axes[0]) + B(15) - B(14), gy = -d(g.axes[1]) + B(12) - B(13); if (gx || gy || B(0, 1, 6, 7, 9)) { I.kind = 'pad'; m.on = false; x = gx; y = gy; } f ||= B(0, 7); r ||= B(1, 6); p ||= B(9); yes ||= B(0); no ||= B(1); }
        const t = I.touch; if (t.on) { x = t.x; y = t.y; f = t.fold; r = t.brake; I.kind = 'touch'; }
      }
      const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } I.stick.x = x; I.stick.y = y; set(I.fold, f); set(I.brake, r); set(I.pause, p); set(I.menu.yes, yes); set(I.menu.no, no); I.menu.x = Math.round(x); I.menu.y = Math.round(y);
    } };
  return I;
}
