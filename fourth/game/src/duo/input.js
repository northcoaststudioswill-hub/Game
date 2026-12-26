// Two people, any mix of pads and one keyboard. No Ctrl, Alt, Cmd or Shift: they close tabs and open windows. Owned by Juno, join screen by Echo.
const KB = { kbL: { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], hold: ['Space', 'KeyF'], hop: ['KeyE', 'KeyQ'] }, kbR: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], hold: ['Enter', 'KeyL', 'NumpadEnter'], hop: ['Period', 'Slash'] } };
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false, buffer: 0 }), mk = i => ({ i, move: { x: 0, y: 0 }, world: null, hold: b(), hop: b(), device: i ? 'kbR' : 'kbL', joined: true, lost: null }), keys = new Set(), taps = new Set(), was = {}; let ov = null;
  addEventListener('keydown', e => { if (e.target?.tagName === 'INPUT') return; if (!e.repeat) { keys.add(e.code); taps.add(e.code); } if (/^(Arrow|Space|Enter|Slash|Quote)/.test(e.code) && G.game?.state !== 'title') e.preventDefault(); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); taps.clear(); });
  // a tap shorter than a frame still counts
  const any = l => l.some(k => keys.has(k) || taps.has(k)), set = (o, d, dt) => { o.pressed = d && !o.down; o.released = !d && o.down; o.down = d; o.buffer = o.pressed ? .13 : Math.max(0, o.buffer - dt); };
  const dead = v => { const a = Math.abs(v); return a < .22 ? 0 : Math.sign(v) * (a - .22) / .78; };
  function read(dev) {
    if (KB[dev]) { const k = KB[dev]; return { x: any(k.right) - any(k.left), y: any(k.up) - any(k.down), hold: any(k.hold), hop: any(k.hop) }; }
    const g = pads[dev]; if (!g) return { x: 0, y: 0, hold: false, hop: false }; const B = (...n) => n.some(i => g.buttons[i]?.pressed || g.buttons[i]?.value > .4);
    return { x: Math.max(-1, Math.min(1, dead(g.axes[0] || 0) + B(15) - B(14))), y: Math.max(-1, Math.min(1, -dead(g.axes[1] || 0) + B(12) - B(13))), hold: B(0, 1, 2, 3, 6, 7), hop: B(4, 5), start: B(9), pad: g };
  }
  let pads = {};
  const I = {
    p: [mk(0), mk(1)], pause: b(), devices: ['kbL', 'kbR'], pressed: [], override(o) { ov = o; }, endFrame() { taps.clear(); },
    // dev null: nobody holds this place. A device can only sit in one place.
    assign(i, dev) { const p = I.p[i]; if (dev) for (const q of I.p) if (q !== p && q.device === dev) { q.device = null; q.joined = false; } p.device = dev || null; p.joined = !!dev; p.lost = null; if (dev) G.events.emit('join', { i, device: dev }); },
    rumble(i, k = .5, s = .12) { const g = pads[I.p[i]?.device]; if (!g || G.save?.data?.settings?.rumble === false) return; try { g.vibrationActuator?.playEffect?.('dual-rumble', { duration: s * 1000, strongMagnitude: Math.min(1, k), weakMagnitude: Math.min(1, k * .7) })?.catch?.(() => { }); } catch { } },
    frame(dt = 1 / 60) {
      pads = {}; try { for (const g of navigator.getGamepads?.() || []) if (g?.connected) pads['pad' + g.index] = g; } catch { }
      I.devices = ['kbL', 'kbR', ...Object.keys(pads)]; I.pressed = []; const now = {}; for (const d of I.devices) { now[d] = read(d); if (now[d].hold && !was[d]) I.pressed.push(d); was[d] = now[d].hold; }
      for (const p of I.p) {
        if (!ov) {
          if (p.device?.startsWith('pad') && !pads[p.device]) { p.lost = p.device; p.device = null; p.joined = false; G.events.emit('pad:lost', { i: p.i }); }
          if (p.lost && pads[p.lost] && !I.p.some(q => q.device === p.lost)) { const d = p.lost; I.assign(p.i, d); G.events.emit('pad:back', { i: p.i }); }
        }
        const o = ov ? ov[p.i] || {} : p.device ? now[p.device] : null; let x = 0, y = 0, h = false, j = false; p.world = ov ? o.world || null : null;
        if (ov) { x = o.move?.x || 0; y = o.move?.y || 0; h = !!o.hold; j = !!o.hop; } else if (o) { x = o.x; y = o.y; h = o.hold; j = o.hop; }
        const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } p.move.x = x; p.move.y = y; set(p.hold, h, dt); set(p.hop, j, dt);
      }
      set(I.pause, !ov && (any(['Escape', 'KeyP']) || Object.keys(pads).some(d => now[d].start)), dt);
    },
  };
  return I;
}
