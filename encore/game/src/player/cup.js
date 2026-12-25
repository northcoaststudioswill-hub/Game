// The teacup on the left horn. Rattle 0..1 rises with speed, jolts and litter; at 1 it cracks. Owned by Juno.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const CUP = { safe: 9.6, perSpeed: .07, fall: .55, carpet: 2.2, maxCracks: 3, lands: 12, landK: .038, grace: 1.1 };
export function createCup(G, P) {
  let grace = 0, level = 0, quiet = 0; const C = {
    held: false, rattle: 0, cracks: 0, breaks: 0, swing: 0, swingV: 0, safePos: null, why: '',
    take() { C.held = true; C.rattle = 0; C.cracks = C.breaks = 0; G.events.emit('cup:take', {}); }, drop() { C.held = false; C.rattle = 0; },
    // one jolt. amount 0..1; a full meter is one crack
    bump(amount, why = 'bump') { if (!C.held || G.game.state !== 'playing') return; quiet = 0; C.why = why; C.rattle = Math.min(1, C.rattle + amount * ease()); C.swingV += amount * 9; if (C.rattle >= 1 && grace <= 0) crack(why); },
    step(dt) {
      C.swingV += (-C.swing * 60 - C.swingV * 3.2 + (P.accelF || 0) * .25) * dt; C.swing = clamp(C.swing + C.swingV * dt, -1.2, 1.2); if (!C.held) return; grace -= dt; quiet += dt;
      const over = Math.max(0, P.speed - CUP.safe), carpet = P.surface === 'carpet', litter = P.grounded && P.speed > 3 ? G.stock.litterAt?.(P.pos.x, P.pos.z, P.pos.y) || 0 : 0; let add = over * CUP.perSpeed * (P.state === 'drift' ? .35 : 1);
      if (litter > 0) add += litter * (P.speed > 6 ? .5 : .12); if (add > 0) { C.why = over ? 'speed' : 'litter'; quiet = 0; C.rattle = Math.min(1, C.rattle + add * dt * (carpet ? .5 : 1) * ease()); }
      if (quiet > .35) C.rattle = Math.max(0, C.rattle - CUP.fall * (carpet ? CUP.carpet : P.speed < 3 ? 1.5 : 1) * dt); if (C.rattle >= 1 && grace <= 0) crack(C.why);
      const l = C.rattle < .05 ? 0 : C.rattle < .4 ? 1 : C.rattle < .75 ? 2 : 3; if (l !== level) { level = l; G.events.emit('cup:rattle', { level }); }
    },
  };
  function ease() { return G.save.data.settings.assistCup ?? 1; }   // 1, .6 or .3 from the assists page
  function crack(why) {
    C.cracks++; G.game.stats.cupCracks = (G.game.stats.cupCracks || 0) + 1; C.rattle = .35; grace = CUP.grace; G.hitstop(.08); G.haptics?.play('crack'); G.events.emit('cup:crack', { cracks: C.cracks, why });
    if (C.cracks >= CUP.maxCracks) { C.breaks++; C.cracks = 0; C.rattle = 0; G.events.emit('cup:break', { why, breaks: C.breaks }); G.game.die('cup'); }   // glued with gold at the last carpet
  }
  return C;
}
