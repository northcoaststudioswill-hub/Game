/* FLOW: knocked flat, and getting up. Black, rain, and Nell telling the one about the goat wrong. Correcting her is what gets him up: each time he
   answers there is more of the street and less of the ground. Nothing is lost but the hat. Nobody has to press anything quickly.
     down(why)   'fight' or 'height'. Also the effect "down fight" and the event player.flat(why). Counts the flag "falls" itself
   Emits: flow.fall(why), flow.up(why) */
const STAGE = [[0.955, 'down'], [0.72, 'half_down'], [0.36, 'knee_down'], [0, 'idle']];
export function makeFall(game) {
  const { bus, player, talk, rules } = game; let on = null, k = 0, t = 0, said = 0, dark = 0, top = 0, wait = 0;
  const F = {
    get on() { return on; }, get dark() { return on || dark > 0 ? dark : 0; },
    down(why = 'fight') { if (on || game.mode.is('scene')) return; on = why; k = 0; t = 0; said = 0; dark = 0; wait = 0.9; game.store.add('falls'); if (talk.now) talk.stop(); talk.radio.drop(); game.mode.push('scene'); player.hold('fall'); player.figure.pose('down', { over: 0.12 }); game.cam.shake(0.8); game.input.rumble(0.9, 0.7, 260); bus.emit('flow.fall', why); },
    fixed(dt) {
      const b = player.body; if (!on) { if (dark > 0) dark = Math.max(0, dark - dt / 0.6); if (b.state === 'fall') top = Math.max(top, b.y); else if (b.state === 'climb') top = b.y; else if (top !== 0 && (b.state === 'walk' || b.state === 'down')) { const drop = top - b.y; top = 0; if (drop > 4.4 && game.mode.is('street')) F.down('height'); } else top = 0; return; }
      t += dt; const s = STAGE[k]; dark += (s[0] - dark) * Math.min(1, dt * (k ? 1.6 : 7)); if (player.figure.poseName !== s[1]) player.figure.pose(s[1], { over: 0.5 });
      if (wait > 0) { wait -= dt; if (wait <= 0) { if (on === 'fight') { if (game.fight.on) game.fight.stop(true); F.clear && F.clear(); } talk.call('nell_up', { now: true }); } return; }
      if (!talk.radio.now && t > 1.2) { const why = on; on = null; player.figure.pose('idle'); player.release('fall'); game.mode.pop('scene'); bus.emit('flow.up', why); }
    },
    /* called while it is black after a lost fight: the night puts the men back where they were */
    clear: null, reset() { on = null; dark = 0; top = 0; k = 0; }
  };
  bus.on('radio.line', l => { if (!on) return; if (l.who === 'dez') { said++; if (said === 1) k = Math.max(k, 1); else if (said === 3) k = Math.max(k, 2); } else if (l.do === 'One knee.') k = 2; });
  bus.on('player.flat', why => F.down(why || 'fight')); rules.effect('down', ['?'], why => F.down(why)); return F;
}
