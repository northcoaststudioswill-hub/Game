/* PLAYER: the mouse. A click asks for the pointer, and then it turns the picture like any other game. Inside somebody else's page that may be
   refused. Then plain movement still turns, a held button keeps turning past the edge of the picture, and a pointer resting against the edge goes
   on turning, so a whole circle is always possible. The pointer is given back whenever there is something to click, and taken again after.
   Esc takes the pointer away before the game ever hears it: losing it in the middle of the street is a pause. */
const EDGE = 0.055;
export function makeMouse(game, P) {
  const M = { refused: false, locked: false }; P.mouse = M; if (game.headless) return M; const { input, bus, flow } = game; let el = null, x = 0, y = 0, inside = false, asked = 0, mineToGive = false, lost = 0, esc = 0, held = false;
  const free = () => { if (document.pointerLockElement === el && document.exitPointerLock) { mineToGive = true; document.exitPointerLock(); } }, ask = () => { if (M.refused || !el || !el.requestPointerLock || document.pointerLockElement === el) return; try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { M.refused = true; } };
  bus.on('game.ready', () => {
    el = game.render.canvas; if (!el) return;
    document.addEventListener('pointerlockerror', () => { if (!M.locked && asked > 0) M.refused = true; });
    document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === el; if (M.locked && !l && !mineToGive) lost = 3; M.locked = l; if (l) { M.refused = false; asked = 0; M.had = true; } mineToGive = false; });
    addEventListener('keydown', e => { if (e.code === 'Escape') esc = 6; }, true);
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; asked = 40; held = true; if (M.refused || !el.requestPointerLock) { M.refused = true; try { el.setPointerCapture(e.pointerId); } catch (er) { /* gone already */ } } });
    addEventListener('pointerup', () => { held = false; }); addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = el.getBoundingClientRect(); x = (e.clientX - r.left) / (r.width || 1); y = (e.clientY - r.top) / (r.height || 1); inside = true; }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { if (!held) inside = false; }); addEventListener('blur', () => { inside = held = false; });
    bus.on('mode', (now, was) => { if (now === 'menu') free(); else if (was === 'menu' && M.had && input.device === 'keys') ask(); });
  });
  M.frame = real => {
    if (!el) return; if (asked > 0 && --asked === 0 && !M.locked) M.refused = true; if (esc > 0) esc--;
    if (lost > 0 && --lost === 0 && esc === 0 && !game.paused && game.mode.now !== 'menu') game.flow.pause(true);
    if (!M.refused || !inside || input.device !== 'keys' || game.mode.now === 'menu' || game.paused) return; const k = Math.min(0.05, real) * 620, e = v => v < EDGE ? -(1 - Math.max(0, v) / EDGE) : v > 1 - EDGE ? 1 - Math.max(0, 1 - v) / EDGE : 0, a = e(x), c = e(y); if (a || c) input.touchLook(a * k, c * k * 0.5);
  };
  return M;
}
