/* PLAYER: Dez's body in the player's hands, and the street camera. Owner: movement and climbing.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     player.body          a Mover with r 0.26, h 1.8, and { vx, vz, vy, state, lit, eyes }. state: 'walk' 'climb' 'fall' 'held' 'busy'
                          lit is world.lit() at his chest, refreshed every few steps
     player.figure        his Figure (people.get('dez'))
     player.place(mark | [x,y,z,yaw])     stand there now
     player.hold(why) / player.release(why)   somebody else has his body (a scene, a grab). Several may hold it at once
     player.go(mark, seconds)             walk there without the stick, for staging. Emits player.arrived(mark)
     player.view.yaw      which way the stick's "forward" is
     player.near(x, z)    distance
   Uses input.x/y (move), 'use' (climb, talk, through game.act.use()), 'step' (step aside). Only in mode 'street', 'fight' and 'minute'.
   Camera rigs it owns: 'street' (over the shoulder) and 'minute' (closer, lower, slower). The fight and talk departments own theirs.
   Emits: player.climb(id), player.land(speed), player.step_aside
   Saves: where he stands.
   TODAY: walks, runs when the stick is pushed right over, steps up kerbs, climbs a ladder, falls, steps aside. No coat, no ledges. */
import { Mover, turnTo } from '../core/game.js';
export const FEEL = { walk: 1.9, run: 4.9, accel: 26, stop: 20, turn: 14, step: 6.2, stepTime: 0.24, climb: 1.7, gravity: 18 };
export function install(game) {
  const { input, cam, world, people, bus, act } = game, b = new Mover(); Object.assign(b, { r: 0.26, h: 1.8, vx: 0, vz: 0, vy: 0, state: 'walk', lit: 0, eyes: 1.62 }); const held = new Set(); let fig = null, dodge = 0, dx = 0, dz = 0, ladder = null, tick = 0, walkTo = null;
  const view = { yaw: 0, pitch: 0.16, dist: 3.6, px: 0, py: 0, pz: 0, cx: 0, cy: 0, cz: 0, reach: 3.6 };
  const P = {
    body: b, view, get figure() { return fig; }, FEEL,
    place(at) { const m = typeof at === 'string' ? world.mark(at) : { x: at[0], y: at[1], z: at[2], yaw: at[3] || 0 }; const y = world.ground(m.x, m.z, m.y); b.place(m.x, y > -1e3 ? y : m.y, m.z, m.yaw); b.vx = b.vz = b.vy = 0; b.state = 'walk'; ladder = null; view.yaw = m.yaw; view.pitch = 0.16; snap(); if (!people.get('dez')) { fig = people.make('dez', 'tonight'); game.untrack(fig.mover); game.track(b, fig.root); fig.mover = b; if (game.layers.now) game.layers.groups[game.layers.now].add(fig.root); } fig.root.position.set(b.x, b.y, b.z); fig.root.rotation.y = b.yaw; fig.speed = 0; fig.pose('idle'); },
    hold: w => { held.add(w); b.vx = b.vz = 0; }, release: w => { held.delete(w); }, near: (x, z) => Math.hypot(x - b.x, z - b.z),
    go(mark, secs = 6) { const m = world.mark(mark); walkTo = { m, id: mark, t: secs }; },
    reset() { held.clear(); walkTo = null; dodge = 0; fig = null; },
    fixed(dt) {
      if (!fig) return; const free = held.size === 0 && !game.mode.is('talk') && !game.mode.is('scene'), M = game.mode.now, look = M === 'street' || M === 'fight' || M === 'minute';
      if (look) { view.yaw -= input.lookX; view.pitch = Math.max(-0.75, Math.min(0.95, view.pitch + input.lookY)); }
      let ix = 0, iy = 0, auto = false; if (free && look) { ix = input.x; iy = input.y; }
      if (walkTo) { const m = walkTo.m, ax = m.x - b.x, az = m.z - b.z, d = Math.sqrt(ax * ax + az * az); walkTo.t -= dt; if (d < 0.12 || walkTo.t <= 0) { b.yaw = m.yaw; bus.emit('player.arrived', walkTo.id); walkTo = null; } else { auto = true; dx = ax / d; dz = az / d; } }
      if (b.state === 'climb') { climb(dt, iy); drive(dt); return; }
      const cy = view.yaw, push = Math.min(1, Math.sqrt(ix * ix + iy * iy)); let wx = Math.sin(cy) * iy - Math.cos(cy) * ix, wz = Math.cos(cy) * iy + Math.sin(cy) * ix; const slow = M === 'minute' ? 0.62 : 1; let top = (push > 0.85 ? FEEL.run : FEEL.walk * push / 0.85) * slow; if (auto) { wx = dx; wz = dz; top = FEEL.walk; } else if (push > 0.01) { wx /= push; wz /= push; }
      if (free && look && input.take('use') && !act.use() && !grabLadder(wx, wz)) { /* nothing in reach: nothing happens, on purpose */ }
      if (dodge > 0) dodge -= dt; else if (free && M !== 'minute' && input.take('step', 0.25)) { dodge = FEEL.stepTime; const back = push < 0.2; dx = back ? -Math.sin(b.yaw) : wx; dz = back ? -Math.cos(b.yaw) : wz; bus.emit('player.step_aside'); }
      if (dodge > 0) { b.vx = dx * FEEL.step; b.vz = dz * FEEL.step; }
      else { const on = push > 0.05 || auto, gx = on ? wx * top : 0, gz = on ? wz * top : 0, ax = gx - b.vx, az = gz - b.vz, a = Math.sqrt(ax * ax + az * az), s = (on ? FEEL.accel : FEEL.stop) * dt; if (a <= s) { b.vx = gx; b.vz = gz; } else { b.vx += ax / a * s; b.vz += az / a * s; } if (on) b.yaw += turnTo(b.yaw, Math.atan2(wx, wz)) * (1 - Math.exp(-FEEL.turn * dt)); }
      const ox = b.x, oz = b.z; world.move(b, b.vx * dt, b.vz * dt); const y = world.ground(b.x, b.z, b.y);
      if (y < -1e3) { b.x = ox; b.z = oz; } else if (y < b.y - 0.4 || b.state === 'fall') { b.state = 'fall'; b.vy -= FEEL.gravity * dt; b.y += b.vy * dt; if (b.y <= y) { bus.emit('player.land', -b.vy); if (b.vy < -7) { cam.shake(0.6); fig.pose('crouch', { hold: 0.35, over: 0.08 }); } b.y = y; b.vy = 0; b.state = 'walk'; } } else { b.y += (y - b.y) * Math.min(1, dt * 18); b.vy = 0; }
      const v = Math.sqrt((b.x - ox) ** 2 + (b.z - oz) ** 2) / dt; fig.speed = v; if (!fig.poseName.match(BUSY)) { if (b.state === 'fall') fig.pose('fall'); else fig.pose(v > 3 ? 'run' : v > 0.15 ? 'walk' : M === 'fight' ? 'guard' : 'idle', RUNOVER); }
      drive(dt);
    }
  };
  const BUSY = /punch|hurt|crouch|windup|down/, RUNOVER = { over: 0.22 };
  const shut = l => l.up && !world.ladderDown(l.id);
  function grabLadder() { for (const l of world.ladders) { const a = Math.hypot(b.x - l.at[0], b.z - l.at[2]); if (a > 1.1 || shut(l)) continue; const up = b.y < l.top - 1; if (!up && b.y > l.top + 0.5) continue; const y = (l.yaw || 0) * Math.PI / 180; ladder = l; b.state = 'climb'; b.vx = b.vz = 0; b.x = l.at[0] + Math.sin(y) * 0.32; b.z = l.at[2] + Math.cos(y) * 0.32; b.yaw = y + Math.PI; if (!up) b.y = l.top - 0.3; fig.pose('climb', { over: 0.15 }); bus.emit('player.climb', l.id); return true; } return false; }
  function climb(dt, iy) {
    const l = ladder, y = (l.yaw || 0) * Math.PI / 180, v = iy * FEEL.climb; b.y += v * dt; view.yaw += turnTo(view.yaw, b.yaw) * (1 - Math.exp(-5 * dt)); fig.speed = Math.abs(v) * 0.5; if (v < 0) fig.phase -= fig.speed * dt * 10;
    if (b.y >= l.top) { b.x = l.at[0] - Math.sin(y) * 0.5; b.z = l.at[2] - Math.cos(y) * 0.5; b.y = l.top; b.state = 'walk'; ladder = null; fig.pose('idle'); } else if ((v < 0 && b.y <= l.at[1]) || input.take('back')) { b.y = Math.max(b.y, l.at[1]); b.state = b.y > l.at[1] + 0.3 ? 'fall' : 'walk'; ladder = null; fig.pose('idle'); }
  }
  function snap() { view.px = view.cx = b.x; view.py = view.cy = b.y; view.pz = view.cz = b.z; view.reach = view.dist; }
  /* the camera's own step: it follows a point that follows him, and never goes through a wall */
  function drive(dt) { if (++tick % 6 === 0) b.lit = world.lit(b.x, b.y + 1.2, b.z); view.px = view.cx; view.py = view.cy; view.pz = view.cz; const k = 1 - Math.exp(-14 * dt), q = 1 - Math.exp(-7 * dt); view.cx += (b.x - view.cx) * k; view.cz += (b.z - view.cz) * k; view.cy += (b.y - view.cy) * q; }
  const rig = (dist, side, high, fov) => ({
    enter() { if (game.mode.is('street') || game.mode.is('minute')) snap(); },
    fixed(dt) { const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch), sy = Math.sin(view.yaw), cy = Math.cos(view.yaw), x = view.cx - cy * side, z = view.cz + sy * side, w = world.ray(x, view.cy + high, z, -sy * cp, sp, -cy * cp, dist + 0.3) - 0.3; view.reach += (Math.max(0.5, w) - view.reach) * (w < view.reach ? 1 : 1 - Math.exp(-3 * dt)); },
    view(o, a) { const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch), sy = Math.sin(view.yaw), cy = Math.cos(view.yaw), x = view.px + (view.cx - view.px) * a - cy * side, y = view.py + (view.cy - view.py) * a + high, z = view.pz + (view.cz - view.pz) * a + sy * side; o.x = x - sy * cp * view.reach; o.y = Math.max(world.map ? 0.12 : -9, y + sp * view.reach); o.z = z - cy * cp * view.reach; o.tx = x + sy * cp * 4; o.ty = y - sp * 4; o.tz = z + cy * cp * 4; o.fov = fov; }
  });
  /* he goes wherever the picture goes */
  bus.on('layer', l => { if (fig) { /* fig.layer stays 'tonight': he is not one of the people a layer clears away */ game.layers.groups[l].add(fig.root); } });
  cam.register('street', rig(3.4, 0.42, 1.52, 52)); cam.register('minute', rig(2.3, 0.46, 1.5, 46));
  game.rules.effect('go', ['marks', '?'], (m, s) => P.go(m, +(s || 6)));
  game.saves.part('player', { save: () => ({ x: b.x, y: b.y, z: b.z, yaw: b.yaw, look: view.yaw }), load(o) { P.place([o.x, o.y, o.z, o.yaw]); view.yaw = o.look; }, reset() {} });
  return P;
}
