/* ODDFOES: foes that break the rules of sight. Any enemy kind can take these fields:
     watched: 'freeze'   it cannot move while it is on screen (look away and it comes closer)
     blink: 5            every few seconds it vanishes and turns up behind her, out of view
   Two kinds come ready: statue (freezes when watched, fast otherwise, heavy) and phantom (blinks behind her).
   Prompt words: weeping statues, don't look away, statues that move, phantoms, blinks, teleporting ghosts.
   Kit: watched(c) says whether a character is on screen now. */
GB.module('oddfoes', { needs: ['enemies', 'render', 'hero'], uses: ['nav', 'particles', 'sound'] }, (gb) => {
  const K = gb.enemies.KINDS, cam = gb.render.camera;
  if (!K.statue) K.statue = Object.assign({}, K.grunt, { colors: { spine: 0x9a9a94, skin: 0xb8b8b0 }, watched: 'freeze', speed: 1.7, health: 120, damage: 20, sight: 40, fov: 360, hearing: 30, notice: 0 });
  if (!K.phantom) K.phantom = Object.assign({}, K.grunt, { colors: { spine: 0x6a5aa0, skin: 0xc8c0e8 }, blink: 5, speed: 0.9, health: 25, damage: 10, notice: 0 });
  const v = new T.Vector3(), fwd = new T.Vector3();
  function watched(c) {
    const p = c.state.pos; v.set(p.x, p.y + 1, p.z);
    if (v.distanceTo(cam.position) > 45) return false;
    cam.updateMatrixWorld(); v.project(cam);
    return v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.98;
  }
  const HELD = new Map();
  // before anyone moves: who is being looked at
  gb.phase('think', () => {
    HELD.clear();
    for (const c of gb.enemies.ENEMIES) {
      const k = c.enemy && c.enemy.K; if (!k || c.off || c.enemy.dead) continue;
      if (k.watched === 'freeze' && watched(c)) { HELD.set(c, c.state.pos.clone()); c.intent.world = true; c.intent.wx = c.intent.wz = 0; c.intent.mx = c.intent.my = 0; c.intent.jump = c.intent.sprint = false; c.enemy.stuckT = 0; }
    }
  });
  // after moving: the watched ones are put back where they stood, perfectly still
  gb.phase('react', (dt) => {
    for (const [c, p] of HELD) { c.state.pos.x = p.x; c.state.pos.z = p.z; c.state.vel.x = c.state.vel.z = 0; if (c.enemy) c.enemy.atk = null; }
    const h = gb.hero.hero; if (!h) return;
    for (const c of gb.enemies.ENEMIES) {
      const k = c.enemy && c.enemy.K; if (!k || !k.blink || c.off || c.enemy.dead) continue;
      if (c.state.pos.distanceTo(h.state.pos) > 32) continue;
      c.enemy.blinkT = (c.enemy.blinkT == null ? k.blink * (0.5 + Math.random()) : c.enemy.blinkT) - dt;
      if (c.enemy.blinkT > 0) continue;
      c.enemy.blinkT = k.blink * (0.8 + Math.random() * 0.5);
      cam.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
      for (let i = 0; i < 8; i++) {   // a spot behind her that can be walked on
        const d = 3.5 + Math.random() * 2, a = (Math.random() - 0.5) * 1.2, x = h.state.pos.x - (fwd.x * Math.cos(a) - fwd.z * Math.sin(a)) * d, z = h.state.pos.z - (fwd.z * Math.cos(a) + fwd.x * Math.sin(a)) * d;
        if (gb.nav && gb.nav.walkable && !gb.nav.walkable(x, z)) continue;
        const o = c.state.pos;
        if (gb.particles) { gb.particles.emit('puff', o.x, o.y + 1, o.z, 10, { c0: [0.5, 0.45, 0.8], jitter: 0.5 }); gb.particles.emit('puff', x, o.y + 1, z, 10, { c0: [0.5, 0.45, 0.8], jitter: 0.5 }); }
        o.x = x; o.z = z; c.state.vel.set(0, 0, 0);
        if (gb.sound) gb.sound.sfx('hiss', 0.4, o);
        gb.emit('blink', c); break;
      }
    }
  });
  return { watched, kit: { watched: (c) => watched(c) } };
});
