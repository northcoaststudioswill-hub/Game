// Gamepad rumble and phone vibration. Owned by Juno. G.haptics.play(name); switch: settings.haptics (default on).
const P = {   // [strong 0..1, weak 0..1, ms, phone pattern]
  ring: [.35, .7, 70, 14], perfect: [1, 1, 180, [30, 25, 45]], slam: [.95, .5, 150, 38], hurt: [1, .8, 230, [60, 40, 60]], bell: [.8, .4, 900, [50, 60, 90, 60, 160]],
  land: [.25, .1, 50, 0], zip: [0, .3, 40, 0], bonk: [.5, .5, 90, 22], light: [.1, .35, 45, 10],
};
export function createHaptics(G) {
  let last = 0; const H = {
    get on() { return G.save.data.settings.haptics !== false; }, plays: 0,
    play(name, k = 1) {
      const p = P[name]; if (!p || !H.on || G.game?.state === 'title') return; const now = performance.now(), big = p[2] > 100; if (!big && now - last < 40) return; last = now; H.plays++; H.last = name;
      try {
        if (G.input.device === 'pad') { for (const g of navigator.getGamepads?.() || []) if (g?.connected && g.vibrationActuator?.playEffect) g.vibrationActuator.playEffect('dual-rumble', { duration: p[2], strongMagnitude: Math.min(1, p[0] * k), weakMagnitude: Math.min(1, p[1] * k) })?.catch?.(() => { }); }
        else if (G.input.device === 'touch' && p[3]) navigator.vibrate?.(p[3]);
      } catch { }
    },
  };
  G.events.on('ring', i => { if (i.kind === 'slam' && !i.target) H.play('slam', Math.min(1, .5 + i.power * .4)); else if (i.target) H.play('ring', 1 + Math.min(.4, i.chain * .04)); else H.play('zip'); });
  G.events.on('enemy:hit', e => { if (e.perfect) H.play('perfect'); }); G.events.on('player:hurt', () => H.play('hurt')); G.events.on('bell:great', () => H.play('bell')); G.events.on('checkpoint', () => H.play('light'));
  G.events.on('player:land', e => { if (e.speed > 20 && !e.slam) H.play('land'); }); G.events.on('collect', e => { if (e.kind === 'relic') H.play('bonk'); });
  return H;
}
