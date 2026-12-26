// Two seats, any mix: Xbox pads first, two halves of one keyboard, touch, and THE MATE for whoever plays alone. No Ctrl, Alt, Cmd or Shift: they close tabs and open windows. Owned by Juno, join screen and touch buttons by Echo, the mate by Knox.
import createMate from './mate.js';
const KB = { kbL: { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], hold: ['Space', 'KeyF'], hop: ['KeyE', 'KeyQ'] }, kbR: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], hold: ['Enter', 'KeyL', 'NumpadEnter'], hop: ['Period', 'Slash'] } };
const NIL = { x: 0, y: 0, hold: false, hop: false }, IDLE = 30, kindOf = d => !d ? null : d.startsWith('pad') ? 'pad' : d.startsWith('touch') ? 'touch' : d === 'mate' ? 'mate' : 'kb';
export default function create(G) {
  const b = () => ({ down: false, pressed: false, released: false, buffer: 0 }), mk = i => ({ i, move: { x: 0, y: 0 }, world: null, hold: b(), hop: b(), device: i ? 'kbR' : 'kbL', joined: true, lost: null, away: null, quiet: 0, get mate() { return this.device === 'mate'; }, get kind() { return kindOf(this.device); } }), keys = new Set(), taps = new Set(), was = {}, twice = {}, tt = () => ({ x: 0, y: 0, hold: false, hop: false, pause: false, on: false, tapped: {} }); let ov = null, pads = {}, clock = 0, rep = 0, repK = '', wasStart = false, wasYes = {}, wasNo = {}, cant = false;
  addEventListener('keydown', e => { if (e.target?.tagName === 'INPUT') return; if (!e.repeat) { keys.add(e.code); taps.add(e.code); I.last = 'kb'; } if (/^(Arrow|Space|Enter|Slash|Quote)/.test(e.code) && G.game?.state !== 'title') e.preventDefault(); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); taps.clear(); });
  // a tap shorter than a frame still counts
  const any = l => l.some(k => keys.has(k) || taps.has(k)), set = (o, d, dt) => { o.pressed = d && !o.down; o.released = !d && o.down; o.down = d; o.buffer = o.pressed ? .13 : Math.max(0, o.buffer - dt); };
  // round dead zone, so that slowly round the stick stays round
  const stick = g => { const x = g.axes[0] || 0, y = -(g.axes[1] || 0), l = Math.hypot(x, y); if (l < .22) return [0, 0]; const k = Math.min(1, (l - .22) / .7) / l; return [x * k, y * k]; }, clip = v => Math.max(-1, Math.min(1, v));
  function read(dev) {
    if (KB[dev]) { const k = KB[dev]; return { x: any(k.right) - any(k.left), y: any(k.up) - any(k.down), hold: any(k.hold), hop: any(k.hop) }; }
    if (dev === 'touch' || dev === 'touch2') { const t = I[dev]; return { x: clip(t.move?.x || t.x || 0), y: clip(t.move?.y || t.y || 0), hold: !!t.hold || !!t.tapped.hold, hop: !!t.hop || !!t.tapped.hop, start: !!t.pause || !!t.tapped.pause }; }
    const g = pads[dev]; if (!g) return NIL; const B = (...n) => n.some(i => g.buttons[i]?.pressed || g.buttons[i]?.value > .4), [x, y] = stick(g);
    return { x: clip(x + B(15) - B(14)), y: clip(y + B(12) - B(13)), hold: B(0, 1, 2, 3, 6, 7), hop: B(4, 5), start: B(9), a: B(0), b: B(1), pad: g };
  }
  const busy = o => !!o && (o.hold || o.hop || Math.abs(o.x) + Math.abs(o.y) > .3);
  const I = {
    p: [mk(0), mk(1)], pause: b(), devices: ['kbL', 'kbR'], pressed: [], last: 'kb', touch: tt(), touch2: tt(), menu: { x: 0, y: 0, yes: false, no: false, start: false, dev: null, get ok() { return { pressed: this.yes }; }, get back() { return { pressed: this.no }; } }, get kind() { return I.last; },
    get mate() { return I.p.findIndex(p => p.mate); }, get humans() { return I.p.filter(p => p.joined && !p.mate).length; },
    override(o) { ov = o; }, endFrame() { taps.clear(); I.touch.tapped = {}; I.touch2.tapped = {}; }, tap(what, second) { (second ? I.touch2 : I.touch).tapped[what] = true; I.last = 'touch'; },
    // dev null: nobody holds this place. A device can only sit in one place; there is only one mate.
    assign(i, dev, why) { const p = I.p[i], old = p.device; if (dev) for (const q of I.p) if (q !== p && q.device === dev) { q.device = null; q.joined = false; } p.device = dev || null; p.joined = !!dev; p.lost = p.away = null; p.quiet = 0; if (old === 'mate' && dev !== 'mate') G.events.emit('mate:out', { i, by: dev }); if (dev === 'mate') { if (old !== 'mate') G.events.emit('mate:in', { i, why: why || 'asked' }); } else if (dev) G.events.emit('join', { i, device: dev }); },
    rumble(i, k = .5, s = .12) { const d = I.p[i]?.device, g = pads[d]; if (G.save?.data?.settings?.rumble === false) return; try { if (g) g.vibrationActuator?.playEffect?.('dual-rumble', { duration: s * 1000, strongMagnitude: Math.min(1, k), weakMagnitude: Math.min(1, k * .7) })?.catch?.(() => { }); else if (d === 'touch' && k > .45) navigator.vibrate?.(Math.round(12 + 40 * k * s * 5)); } catch { } },
    frame(dt = 1 / 60) {
      clock += dt; pads = {}; try { for (const g of navigator.getGamepads?.() || []) if (g?.connected) pads['pad' + g.index] = g; } catch { }
      I.devices = ['kbL', 'kbR', ...Object.keys(pads)]; for (const t of ['touch', 'touch2']) if (I[t].on) I.devices.push(t); I.pressed = []; const now = {}; for (const d of I.devices) { now[d] = read(d); if (now[d].hold && !was[d]) I.pressed.push(d); was[d] = now[d].hold; if (busy(now[d]) || now[d].start) I.last = kindOf(d); }
      if (!ov) seats(now, dt); menu(now, dt);
      // the human first: the mate answers to what he does in this very frame
      for (const p of I.p[0].mate ? [I.p[1], I.p[0]] : I.p) {
        const mine = ov && ov[p.i] != null && ov[p.i] !== 'mate', bot = !mine && p.mate, o = mine ? ov[p.i] : bot ? G.mate?.input?.(p.i, dt) || NIL : ov ? NIL : p.device ? now[p.device] || NIL : NIL, w = (mine || bot) ? o.world || null : null; let x = w ? 0 : o.move?.x ?? o.x ?? 0, y = w ? 0 : o.move?.y ?? o.y ?? 0; p.world = w;
        const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } p.move.x = x || 0; p.move.y = y || 0; set(p.hold, !!o.hold, dt); set(p.hop, !!o.hop, dt);
      }
      set(I.pause, !ov && (cant || any(['Escape', 'KeyP']) || I.devices.some(d => now[d].start)), dt); cant = false;
    },
  };
  // who sits where, also in the middle of play
  function seats(now, dt) {
    const st = G.game?.state, play = st === 'playing' || st === 'paused';
    for (const p of I.p) {
      const q = I.p[1 - p.i], other = q.joined && !q.mate;
      if (p.device?.startsWith('pad') && !pads[p.device]) { const d = p.device; G.events.emit('pad:lost', { i: p.i }); if (play && other) { I.assign(p.i, 'mate', 'lost'); p.lost = d; } else { p.device = null; p.joined = false; p.lost = d; if (play) cant = true; } }
      if (p.lost && pads[p.lost] && !I.p.some(x => x !== p && x.device === p.lost)) { const d = p.lost; I.assign(p.i, d); G.events.emit('pad:back', { i: p.i }); }
      if (p.away && busy(now[p.away])) { const d = p.away; I.assign(p.i, d); G.events.emit('pad:back', { i: p.i }); }
      if (p.joined && !p.mate) p.quiet = busy(now[p.device]) ? 0 : p.quiet + (st === 'playing' ? dt : 0);
    }
    if (st !== 'playing') return; const [a, c] = I.p; for (const [p, q] of [[a, c], [c, a]]) if (p.joined && !p.mate && q.joined && !q.mate && p.quiet > IDLE && q.quiet < 5) { const d = p.device; I.assign(p.i, 'mate', 'idle'); p.away = d; }
    const m = I.p.find(p => p.mate); for (const d of I.pressed) { if (!m || I.p.some(p => p.device === d || p.away === d)) continue; const h = I.p[1 - m.i]; if (h.joined && !h.mate && h.quiet > 4 && kindOf(h.device) !== 'pad' || !h.joined) { I.assign(h.i, d); break; } if (kindOf(d) === 'kb') { if (clock - (twice[d] ?? -9) > 1.5) { twice[d] = clock; continue; } } I.assign(m.i, d); break; }
  }
  // one place for every menu: pulses, not levels
  function menu(now, dt) {
    const M = I.menu; M.x = M.y = 0; M.yes = M.no = M.start = false; let x = 0, y = 0, start = false; for (const d of I.devices) { const o = now[d], k = kindOf(d); if (k === 'touch') continue; if (Math.abs(o.x) > .5) x = Math.sign(o.x); if (Math.abs(o.y) > .5) y = Math.sign(o.y); if (o.start) start = true; const yes = k === 'pad' ? o.a : o.hold, no = k === 'pad' && o.b; if (yes && !wasYes[d]) { M.yes = true; M.dev = d; } if (no && !wasNo[d]) { M.no = true; M.dev = d; } wasYes[d] = yes; wasNo[d] = no; if (x || y) M.dev = d; }
    const esc = any(['Escape']); if (esc && !wasNo.esc) M.no = true; wasNo.esc = esc; M.start = start && !wasStart; wasStart = start; const key = x + ',' + y; if (key === '0,0') { repK = ''; rep = 0; } else if (key !== repK) { repK = key; rep = .35; M.x = x; M.y = y; } else if ((rep -= dt) <= 0) { rep = .12; M.x = x; M.y = y; }
  }
  G.mate = createMate(G); const q = G.params?.get('mate'); if (q === '0' || q === '1') { I.p[+q].device = 'mate'; if (q === '0') I.p[1].device = 'kbL'; }
  return I;
}
