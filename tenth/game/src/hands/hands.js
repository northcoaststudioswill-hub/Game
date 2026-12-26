// The hands (after Ada's): pad, keys and thumb are one thing: {x, z, a}. x to the right, z towards us, a = the foot. Relative to the picture: the eye turns it into the land. (Dov)
export function createHands(G) {
  const keys = new Set(), taps = new Set(), H = { kind: matchMedia('(pointer:coarse)').matches ? 'touch' : 'kb', x: 0, z: 0, a: false, pressed: false, start: false, startPressed: false, any: false, stick: null, thumb: false }; let was = false, swas = false, tap = false, seen = false;
  const any = (...k) => k.some(c => keys.has(c) || taps.has(c)), round = (x, z, dead = .16, full = .94) => { const l = Math.hypot(x, z); if (l < dead) return [0, 0]; const k = Math.min(1, (l - dead) / (full - dead)) / l; return [x * k, z * k]; };
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; if (!e.repeat) { keys.add(e.code); taps.add(e.code); H.kind = 'kb'; seen = true; } if (/^(Arrow|Space|Enter|Tab)/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); taps.clear(); H.stick = null; H.thumb = false; }); addEventListener('contextmenu', e => e.preventDefault());
  // the whole picture belongs to the thumbs: left half steers from wherever it lands, right half is the foot. A mouse button is the foot, too
  const R = () => Math.min(innerWidth, innerHeight) * .13, skip = e => e.target.closest?.('button,[data-tap]'); let fid = null;
  addEventListener('pointerdown', e => { if (skip(e)) return; seen = true; if (e.pointerType === 'mouse') { H.kind = 'kb'; H.thumb = tap = true; fid = e.pointerId; return; } H.kind = 'touch'; if (e.clientX < innerWidth * .5 && !H.stick) H.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, sx: 0, sz: 0 }; else { H.thumb = tap = true; fid = e.pointerId; } });
  addEventListener('pointermove', e => { const s = H.stick; if (!s || s.id !== e.pointerId) return; const r = R(); let x = e.clientX - s.x, y = e.clientY - s.y; const l = Math.hypot(x, y); if (l > r * 1.25) { s.x = e.clientX - x / l * r * 1.25; s.y = e.clientY - y / l * r * 1.25; x = x / l * r; y = y / l * r; } s.cx = s.x + x; s.cy = s.y + y;[s.sx, s.sz] = round(x / r, y / r, .12, .95); });
  const up = e => { if (H.stick?.id === e.pointerId) H.stick = null; if (fid === e.pointerId) { fid = null; H.thumb = false; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const pad = () => { let g = null; try { for (const p of navigator.getGamepads?.() || []) if (p?.connected && p.buttons.length > 9 && (!g || p.buttons.some(b => b.pressed) || Math.hypot(p.axes[0], p.axes[1]) > .4)) g = p; } catch { } return g; };
  H.rumble = (k = .5, s = .08) => { try { if (H.kind === 'pad') pad()?.vibrationActuator?.playEffect?.('dual-rumble', { duration: s * 1000, strongMagnitude: Math.min(1, k), weakMagnitude: Math.min(1, k * .7) })?.catch?.(() => { }); else if (H.kind === 'touch' && k > .3) navigator.vibrate?.(Math.round(6 + 30 * k)); } catch { } };
  H.frame = () => {
    const g = pad(), B = (...n) => !!g && n.some(i => g.buttons[i]?.pressed || g.buttons[i]?.value > .4); let x = any('KeyD', 'ArrowRight') - any('KeyA', 'ArrowLeft'), z = any('KeyS', 'ArrowDown') - any('KeyW', 'ArrowUp'), a = any('Space', 'KeyJ', 'KeyK', 'ShiftLeft', 'ShiftRight') || H.thumb || tap, st = any('Escape', 'KeyP', 'Enter');
    if (g) { const [sx, sz] = round(g.axes[0] || 0, g.axes[1] || 0), px = B(15) - B(14) || sx, pz = B(13) - B(12) || sz, pa = B(0, 1, 2, 5, 6, 7); if (px || pz || pa || B(9)) { H.kind = 'pad'; seen = true; } if (px || pz) { x = px; z = pz; } a = a || pa; st = st || B(9); }
    if (H.stick) { x = H.stick.sx; z = H.stick.sz; } const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } H.x = x; H.z = z; H.a = a; H.pressed = a && !was; was = a; H.startPressed = st && !swas; swas = H.start = st; H.any = seen; seen = false; tap = false; taps.clear();
  };
  // towards the picture: up on the stick is away from the lens
  H.input = () => { const y = G.eye?.yaw ?? 0, s = Math.sin(y), c = Math.cos(y); return { x: H.x * c - H.z * s, z: H.x * s + H.z * c, a: H.a }; };
  return H;
}
