// STUB by Leader, two real players from the first hour. Juno owns and deepens this, Echo draws the join screen.
const KB = [{ up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], hold: ['Space', 'KeyF'], hop: ['ShiftLeft', 'KeyG'] }, { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], hold: ['Enter', 'ControlRight', 'KeyL'], hop: ['ShiftRight', 'KeyK'] }];
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false }), mk = i => ({ i, move: { x: 0, y: 0 }, world: null, hold: b(), hop: b(), device: 'kb', joined: true }), keys = new Set(); let ov = null;
  addEventListener('keydown', e => { keys.add(e.code); if (/Arrow|Space|Enter/.test(e.code) && G.game?.state === 'playing') e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const set = (o, d) => { o.pressed = d && !o.down; o.released = !d && o.down; o.down = d; }, any = l => l.some(k => keys.has(k));
  const I = {
    p: [mk(0), mk(1)], pause: b(), override(o) { ov = o; }, endFrame() { }, rumble() { },
    frame() {
      let pads = []; try { pads = [...(navigator.getGamepads?.() || [])].filter(g => g?.connected); } catch { }
      for (const p of I.p) {
        const o = ov?.[p.i], k = KB[p.i], g = pads.length > 1 ? pads[p.i] : p.i === 1 ? pads[0] : null; let x, y, h, j; p.world = o?.world || null;
        if (ov) { x = o?.move?.x || 0; y = o?.move?.y || 0; h = !!o?.hold; j = !!o?.hop; }
        else { x = any(k.right) - any(k.left); y = any(k.up) - any(k.down); h = any(k.hold); j = any(k.hop); if (g) { const d = v => Math.abs(v) < .2 ? 0 : v, B = (...n) => n.some(i => g.buttons[i]?.pressed); x ||= d(g.axes[0]) + B(15) - B(14); y ||= -d(g.axes[1]) + B(12) - B(13); h ||= B(0, 1, 2, 3, 6, 7); j ||= B(4, 5); } }
        const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } p.move.x = x; p.move.y = y; set(p.hold, h); set(p.hop, j);
      }
      set(I.pause, !ov && (any(['Escape', 'KeyP']) || pads.some(g => g.buttons[9]?.pressed)));
    },
  };
  return I;
}
