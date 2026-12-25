// STUB by Leader. Juno replaces this.
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false }), keys = new Set(); let ov = null;
  addEventListener('keydown', e => keys.add(e.code)); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const I = { move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, jump: b(), throw: b(), slam: b(), pause: b(), device: 'kb', touch: { move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, jump: false, throw: false, slam: false },
    override(o) { ov = o; }, endFrame() { },
    frame() {
      const k = (...c) => c.some(x => keys.has(x)), s = ov || { move: { x: k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), y: k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') }, jump: k('Space'), throw: k('KeyJ'), slam: k('KeyK'), pause: k('Escape') };
      I.move.x = s.move?.x || 0; I.move.y = s.move?.y || 0; I.look.x = s.look?.x || 0; I.look.y = s.look?.y || 0;
      for (const n of ['jump', 'throw', 'slam', 'pause']) { const d = !!s[n], o = I[n]; o.pressed = d && !o.down; o.released = !d && o.down; o.down = d; }
    } };
  return I;
}
