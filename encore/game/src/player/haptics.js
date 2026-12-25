// Gamepad rumble and phone vibration. G.haptics.play(name, strength). Switch: settings.haptics (default on). Owned by Juno.
const P = { smash: [.4, .7, 60, 12], heavy: [1, .9, 160, 35], clonk: [1, .4, 200, [40, 30, 40]], stomp: [1, .5, 170, 45], hurt: [1, .9, 240, [60, 40, 60]], boost: [.6, .6, 110, 22], land: [.4, .15, 60, 0], crack: [.2, 1, 120, [15, 25, 15]] };
export function createHaptics(G) {
  let last = 0; return { get on() { return G.save.data.settings.haptics !== false; }, play(name, k = 1) {
    const p = P[name]; if (!p || G.save.data.settings.haptics === false || G.game?.state !== 'playing') return; const now = performance.now(); if (p[2] < 100 && now - last < 70) return; last = now;
    try { if (G.input.device === 'pad') { for (const g of navigator.getGamepads?.() || []) if (g?.connected) g.vibrationActuator?.playEffect?.('dual-rumble', { duration: p[2], strongMagnitude: Math.min(1, p[0] * k), weakMagnitude: Math.min(1, p[1] * k) })?.catch?.(() => { }); } else if (G.input.device === 'touch' && p[3]) navigator.vibrate?.(p[3]); } catch { }
  } };
}
