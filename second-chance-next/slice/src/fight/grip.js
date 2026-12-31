/* FIGHT: the first thing that happens to you. You are running; a man comes round a parked truck and gets hold of your coat; you run on the spot. Every press
   puts an elbow in him. The third and the coat is yours again, and he is sitting in the road. It cannot be lost, only put up with.
   { "kind": "grip", "man": { "id", "cast" }, "from": [x, z] (out of sight), "come": seconds until he has you, "look": [x, y, z], "blows": 3, "patience": 7, "loose": [effects], "after": [[seconds, [effects]], ...], "won": [effects] } */
import { turnTo } from '../core/game.js';
export function makeGrip(game, F) {
  const { bus, player, people, world, input, cam } = game, p = player.body, at = { x: 0, y: 0, z: 0, k: 0 }, tail = []; let G = null, sitting = null;
  const HIT = { over: 0.05 }, EASE = { over: 0.3 }, ELBOW = { over: 0.05, hold: 0.15, then: 'd_strain_a' }, REEL = { over: 0.05, hold: 0.22, then: 'm_coat' }, STRAIN = { over: 0.1 };
  cam.register('grip', { enter() { at.k = 0; }, fixed(dt) { at.k = Math.min(1, at.k + dt / 3); }, view(o) { if (!G) return; const L = G.d.look, dx = L[0] - p.x, dz = L[2] - p.z, l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l; o.x = G.x - fx * (2.5 + at.k * 0.25) - fz * 1.5; o.z = G.z - fz * 2.5 + fx * 1.5; o.y = 1.28; o.tx = G.x + fx * 6; o.ty = 1.12; o.tz = G.z + fz * 6; o.fov = 46; } });
  const Q = {
    held: () => !!G && G.phase === 'held',
    start(d) {
      const id = d.man.id || 'grip', had = people.get(id), f = had || people.make(d.man.cast, 'tonight', [d.from[0], 0, d.from[1], 1.2], id); G = { d, f, id, phase: 'lunge', t: 0, n: 0, wait: 0, x: p.x, z: p.z, step: 0, yaw: Math.atan2(d.look[0] - p.x, d.look[2] - p.z), come: d.come || 0.75, hat: null }; F.grip = Q; f.pose('run'); f.speed = 5; f.lookAt(player.figure); G.hat = wear(); game.mode.push('fight'); bus.emit('fight.begin', F.on); },
    fixed(dt, w) {
      later(w); if (!G) return; const f = G.f, b = f.mover, me = player.figure; G.t += dt; if (G.stop > 0) { G.stop--; f.frozen = me.frozen = G.stop > 0; return; }
      /* round the front of the truck, at you, and past your shoulder with a hand out */
      if (G.phase === 'lunge') { const left = Math.max(dt, G.come - G.t), sx = Math.sin(G.yaw), sz = Math.cos(G.yaw), tx = p.x + (p.vx || 0) * left * 0.9 + sz * 0.55 - sx * 0.2, tz = p.z + (p.vz || 0) * left * 0.9 - sx * 0.55 - sz * 0.2, dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz) || 1, v = Math.min(8, d / left); b.x += dx / d * v * dt; b.z += dz / d * v * dt; b.y = world.ground(b.x, b.z, b.y); b.yaw += turnTo(b.yaw, Math.atan2(p.x - b.x, p.z - b.z)) * 0.3; f.speed = v; if (left < 0.22) f.pose('m_coat', EASE); if (G.t >= G.come || Math.hypot(p.x - b.x, p.z - b.z) < 0.62) grab(); return; }
      if (G.phase === 'held') {
        G.wait -= dt; G.step += dt; p.yaw += turnTo(p.yaw, G.yaw) * 0.2; const pull = Math.min(1, Math.hypot(input.x, input.y)); world.move(p, Math.sin(G.yaw) * 0.32 * pull * dt, Math.cos(G.yaw) * 0.32 * pull * dt); const bx = p.x - Math.sin(p.yaw) * 0.86, bz = p.z - Math.cos(p.yaw) * 0.86; b.x += (bx - b.x) * 0.3; b.z += (bz - b.z) * 0.3; b.yaw = p.yaw;
        if (G.step > 0.13 && me.poseName !== 'd_elbow') { G.step = 0; G.leg = !G.leg; me.pose(G.leg ? 'd_strain_a' : 'd_strain_b', STRAIN); } me.speed = 0; if (G.t > 0.7 && !G.said) { G.said = 1; bark('the man by the truck has hold of the coat'); } if (G.t > 2.1 && G.said === 1) { G.said = 2; bark('one breath after that, while he is still holding'); }
        if ((G.wait <= 0 && (input.take('hit', 0.3) || input.take('use', 0.2) || input.take('step', 0.2))) || G.t > (G.d.patience || 7)) { G.n++; G.wait = 0.3; G.stop = 5; me.pose('d_elbow', ELBOW); f.pose('m_head', REEL); cam.shake(0.3); input.rumble(0.5, 0.4, 90); bus.emit('fight.elbow', f, G.n); if (G.n >= (G.d.blows || 3) || G.t > (G.d.patience || 7)) tear(); } return;
      }
      if (G.phase === 'loose') { const q = Math.max(0, 1 - G.t / 0.55); world.move(p, Math.sin(G.yaw) * 4.2 * q * dt, Math.cos(G.yaw) * 4.2 * q * dt); world.move(b, -Math.sin(G.yaw) * 2 * q * dt, -Math.cos(G.yaw) * 2 * q * dt); if (G.t > 0.24 && !G.sat) { G.sat = true; f.pose('m_sit', EASE); } if (G.t > 0.5) done(); }
    },
    reset() { G = null; sitting = null; tail.length = 0; F.grip = null; }, wear
  };
  F.wear = wear; game.rules.effect('hat', ['?'], () => wear()); 
  /* his own hat, on his own head, until the first man of the night. The effect "hat on" puts it there from the first picture */
  function wear() { const f = player.figure; if (!f) return null; const had = f.joint('head').getObjectByName('hat'); if (had) return { o: had }; const o = F.props.brim(f.height / 1.8); o.position.y = (f.joints ? 0.17 : 0.19) * f.height / 1.8; o.rotation.x = 0.06; f.hang('head', o); return { o }; }
  function bark(on) { const L = game.content.barks && game.content.barks.opening, l = L && L.lines.find(x => x.on === on); if (l) bus.emit('flow.say', l.who, l.say, l); }
  function grab() { const f = G.f; G.phase = 'held'; G.t = 0; G.x = p.x; G.z = p.z; G.yaw = Math.atan2(G.d.look[0] - p.x, G.d.look[2] - p.z); player.hold('fight'); f.pose('m_coat', HIT); f.speed = 0; player.figure.pose('d_strain_a', HIT); if (G.hat) { const h = F.props.takeHat(G.hat, player.figure); G.hat = null; F.props.fly(h, -Math.sin(G.yaw) * 1.6 + 0.4, 2.8, -Math.cos(G.yaw) * 1.6 + 0.8, 6, 0); bus.emit('fight.hat', f, h); } cam.use('grip', 0.45); cam.shake(0.45); input.rumble(0.7, 0.5, 160); input.calm(0.05); bus.emit('fight.grabbed', f); }
  function tear() { G.phase = 'loose'; G.t = 0; player.figure.pose('d_tear', HIT); G.f.pose('m_gut', HIT); G.f.lookAt(null); cam.shake(0.5); bus.emit('fight.loose', G.f); bus.emit('flow.hush'); game.rules.run(G.d.loose); for (const [s, e] of G.d.after || []) tail.push({ s, e }); player.view.yaw = G.yaw; player.view.pitch = 0.1; }
  function done() { const g = G, id = F.on; sitting = g.f; G = null; F.grip = null; F.on = null; game.mode.pop('fight'); player.release('fight'); player.figure.pose('run', EASE); p.vx = Math.sin(g.yaw) * 2.4; p.vz = Math.cos(g.yaw) * 2.4; cam.use('street', 0.7); game.rules.run(g.d.won); bus.emit('fight.end', id, true); }
  function later(w) { for (let i = tail.length - 1; i >= 0; i--) if ((tail[i].s -= w) <= 0) { const e = tail[i].e; tail.splice(i, 1); game.rules.run(e); } if (sitting && Math.hypot(sitting.mover.x - p.x, sitting.mover.z - p.z) > 16) { if (people.get(sitting.id) === sitting) people.remove(sitting.id); sitting = null; } }
  return Q;
}
