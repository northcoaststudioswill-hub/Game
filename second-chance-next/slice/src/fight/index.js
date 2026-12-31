/* FIGHT: few, and each one a scene. Owner: combat designer.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     fight.start(id)      content/fights/<id>: { men: [{ cast, at, wait }], won: [effects], lost: [effects] }. Effect: "fight alley"
     fight.stop()
     fight.on, fight.men  [{ figure, body, state, sees, hurt }]
     fight.state()
   Light is the fight. A man "sees" you when world.sees() his eyes to your chest is true AND (world.lit() on you > 0.3 or you are within 1.6 m).
   Men who see you share it. In the dark they lose you, and each other: they go to where they last saw you and look the wrong way.
   Nothing in this folder may use colour to warn: shape, light, a pale ring and sound.
   While it runs: mode 'fight' (LT squares up, X hits, B steps aside, A uses what is in reach). When the last man sits down, the won effects run.
   Emits: fight.begin(id), fight.sees(man, yes), fight.windup(man), fight.hit(man), fight.struck(by), fight.down(man), fight.end(id, won)
   Saves nothing: a fight begins again from the checkpoint before it.
   TODAY: one man walks at you, swings slowly, and sits down after three blows. Nobody is hurt by losing: he only pushes you back. */
import { turnTo } from '../core/game.js';
export function install(game) {
  const { bus, world, people, player, input, content } = game; let def = null, busy = 0;
  const F = {
    on: null, men: [],
    start(id) { const d = content.fights[id]; if (!d) throw new Error('no fight ' + id); F.stop(true); def = d; F.on = id; for (const [i, m] of d.men.entries()) { const f = people.make(m.cast, 'tonight', m.at, `f${i}`), b = Object.assign(f.mover, { r: 0.28, h: 1.8 }); f.pose('still'); F.men.push({ figure: f, body: b, state: 'wait', t: m.wait || 0.6, hurt: 0, sees: false, lx: b.x, lz: b.z }); } game.mode.push('fight'); bus.emit('fight.begin', id); },
    stop(quiet) { if (!F.on) return; const id = F.on; for (const m of F.men) people.remove(m.figure.id); F.men = []; F.on = null; game.mode.pop('fight'); if (!quiet) bus.emit('fight.end', id, false); },
    state: () => F.on ? { id: F.on, men: F.men.map(m => ({ state: m.state, hurt: m.hurt, sees: m.sees, x: +m.body.x.toFixed(2), z: +m.body.z.toFixed(2) })) } : null,
    reset() { F.men = []; F.on = null; busy = 0; },
    fixed(dt, w) {
      if (!F.on || !player.figure) return; const p = player.body; busy -= dt; let up = 0;
      if (game.mode.is('fight') && busy <= 0 && input.take('hit', 0.25)) { busy = 0.34; let t = null, bd = 1.7; for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state === 'down') continue; const d = Math.hypot(m.body.x - p.x, m.body.z - p.z); if (d < bd) { bd = d; t = m; } } player.figure.pose('punch', PUNCH); if (t) { p.yaw = Math.atan2(t.body.x - p.x, t.body.z - p.z); t.hurt++; t.state = 'hurt'; t.t = 0.5; t.figure.pose('hurt', HURT); world.move(t.body, Math.sin(p.yaw) * 0.28, Math.cos(p.yaw) * 0.28); game.cam.shake(0.35); input.rumble(0.5, 0.3, 80); bus.emit('fight.hit', t); if (t.hurt >= 3) { t.state = 'down'; t.t = 0; t.figure.pose('down'); t.figure.speed = 0; bus.emit('fight.down', t); } } }
      for (let i = 0; i < F.men.length; i++) { const m = F.men[i], b = m.body; if (m.state === 'down') { m.t += w; continue; } up++; const dx = p.x - b.x, dz = p.z - b.z, d = Math.sqrt(dx * dx + dz * dz), sees = d < 14 && (p.lit > 0.3 || d < 1.6) && world.sees(b.x, b.y + 1.65, b.z, p.x, p.y + 1.2, p.z); if (sees !== m.sees) { m.sees = sees; bus.emit('fight.sees', m, sees); } if (sees) { m.lx = p.x; m.lz = p.z; } m.t -= w; let v = 0; const tx = m.lx - b.x, tz = m.lz - b.z, td = Math.sqrt(tx * tx + tz * tz);
        if (m.state === 'wait') { if (m.t <= 0) m.state = 'come'; } else if (m.state === 'hurt') { if (m.t <= 0) m.state = 'come'; }
        else if (m.state === 'come') { if (td > 0.2) b.yaw += turnTo(b.yaw, Math.atan2(tx, tz)) * Math.min(1, w * 7); if (td > (sees ? 1.15 : 0.3)) { v = sees ? 1.7 : 0.9; world.move(b, Math.sin(b.yaw) * v * w, Math.cos(b.yaw) * v * w); } else if (sees && d < 1.4) { m.state = 'windup'; m.t = 0.75; m.figure.pose('windup', WIND); bus.emit('fight.windup', m); } }
        else if (m.state === 'windup' && m.t <= 0) { m.state = 'swing'; m.t = 0.6; m.figure.pose('punch', SWING); if (d < 1.5) { world.move(p, dx / (d || 1) * 0.7, dz / (d || 1) * 0.7); player.figure.pose('hurt', HURT); game.cam.shake(0.7); input.rumble(0.8, 0.6, 160); bus.emit('fight.struck', m); } } else if (m.state === 'swing' && m.t <= 0) m.state = 'come';
        m.figure.speed = v; if (m.state === 'come' || m.state === 'wait') m.figure.pose(v > 0.1 ? 'walk' : 'guard'); b.y = world.ground(b.x, b.z, b.y); }
      if (!up && F.men.length && F.men.every(settled)) { const id = F.on, won = def.won; F.on = null; F.men = []; game.mode.pop('fight'); game.rules.run(won); bus.emit('fight.end', id, true); }
    }
  };
  const PUNCH = { hold: 0.26, over: 0.07, then: 'guard' }, HURT = { hold: 0.35, over: 0.06 }, WIND = { over: 0.3 }, SWING = { hold: 0.4, over: 0.08 }, settled = m => m.t > 0.8;
  game.rules.effect('fight', ['fights'], id => F.start(id)); game.rules.fact('fight', id => F.on === id, 'fights');
  return F;
}
