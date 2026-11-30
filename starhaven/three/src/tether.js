'use strict';
// Starhaven (3D): Chapter 2, the Tether, spoken. Night, on the flat roof of the Five's house (a terrace beside the
// Training Ring, high over the city). Caelum speaks to her along the Tether, inside her head, and teaches her to
// shield it: his thoughts come at her as sparks of violet light from all round, and she raises a wall of painted
// light (PAINT, or STRIKE) just as each one reaches her. One she misses lands in her head as whatever he was thinking.
// Later, the Iron King's glass will whisper the same way, and the shield will be what keeps him out.
(function (S) {
  const T = S.tether = { built: false, on: false, sparks: [], blocked: 0, missed: 0 };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  T.Y = 6;   // the terrace floor
  T.at = () => ({ x: S.ring.RX + 14, z: -26 });
  T.inside = (x, z) => { const c = T.at(); return Math.abs(x - c.x) < 5.2 && Math.abs(z - c.z) < 5.2; };
  T.clamp = (x, z) => { const c = T.at(); return [S.clamp(x, c.x - 4.4, c.x + 4.4), S.clamp(z, c.z - 4.4, c.z + 4.4)]; };
  T.build = function () {
    if (T.built) return; T.built = true; S.ring.build(); const c = T.at(), g = T.scene = new THREE.Group(); g.position.set(c.x, 0, c.z); S.gfx.scene.add(g);
    const stone = S.gfx.texMat('#6a5a7a', 'stone', 3, 2);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(10, T.Y, 10), stone); tower.position.y = T.Y / 2; tower.castShadow = true; S.gfx.ink(tower, 1.2); g.add(tower);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), S.gfx.texMat('#8a7a8a', 'paving', 4, 4)); floor.rotation.x = -Math.PI / 2; floor.position.y = T.Y + 0.01; floor.receiveShadow = true; g.add(floor);
    for (const [x, z, w, d] of [[0, 5, 10, 0.4], [0, -5, 10, 0.4], [5, 0, 0.4, 10], [-5, 0, 0.4, 10]]) { const pw = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, d), stone); pw.position.set(x, T.Y + 0.45, z); S.gfx.ink(pw, 0.8); g.add(pw); }
    for (const [x, z] of [[-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6], [4.6, 4.6]]) { const lp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), S.gfx.glow('#ffd890')); lp.position.set(x, T.Y + 1.2, z); g.add(lp); if (S.gfx.glowSprite) { const gs = S.gfx.glowSprite('#ffc070', 2, 0.5); gs.position.copy(lp.position); g.add(gs); } }
    // two chairs, a low table, a bottle of the plum stuff
    for (const sd of [-1, 1]) { const ch = M(new THREE.BoxGeometry(0.8, 0.5, 0.8), '#5a3a2a', { inkW: 0.6 }); ch.position.set(sd * 1.6, T.Y + 0.25, -2.6); g.add(ch); const bk = M(new THREE.BoxGeometry(0.8, 0.8, 0.12), '#5a3a2a', { inkW: 0.6 }); bk.position.set(sd * 1.6, T.Y + 0.8, -3.0); g.add(bk); }
    { const tb = M(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 12), '#4a2a1a', { inkW: 0.6 }); tb.position.set(0, T.Y + 0.25, -2.6); g.add(tb); const bt = M(new THREE.CylinderGeometry(0.07, 0.09, 0.32, 8), '#5a2a5a', { inkW: 0.3 }); bt.position.set(0.1, T.Y + 0.66, -2.6); g.add(bt); }
    // her shield: a dome of light that flashes up round her
    const sm = new THREE.MeshBasicMaterial({ color: '#c8a8ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    T.shield = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), sm); S.gfx.scene.add(T.shield);
    T.ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.42, 48), new THREE.MeshBasicMaterial({ color: '#e8d8ff', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide })); T.ring.rotation.x = -Math.PI / 2; S.gfx.scene.add(T.ring);
  };
  // the sparks: each comes in from a direction round her, slowly then quickly; she must raise the shield as it arrives
  T.start = function (n, speed, gap) { T.on = true; T.queue = n; T.speed = speed; T.gap = gap; T.nextT = 0.8; T.blocked = 0; T.missed = 0; T.sparks = []; T.shieldT = 0; T.cool = 0; };
  T.stop = function () { T.on = false; for (const s of T.sparks) S.gfx.scene.remove(s.g); T.sparks = []; if (T.ring) T.ring.material.opacity = 0; };
  T.THOUGHTS = ['...is she going to drink that or just hold it...', '...the left boot, she always leads with the left...', '...don\'t think about the sketchbook. Don\'t think about...', '...Garrick owes me four silver...', '...she has paint on her nose. Do I tell her...', '...hold, hold, she\'s doing well...'];
  T.tick = function (dt) {
    if (!T.built) return; const p = A().player, I = S.input;
    // the shield's glow fades
    T.shieldT = Math.max(0, T.shieldT - dt); T.cool = Math.max(0, T.cool - dt);
    if (T.shield) { T.shield.position.set(p.pos.x, p.pos.y + 0.1, p.pos.z); T.shield.material.opacity = T.shieldT * 1.4; T.shield.scale.setScalar(1 + (0.25 - T.shieldT) * 0.4); }
    if (!T.on) return;
    p.control = false; p.vx = p.vz = 0;   // she stands still while she holds the wall; the buttons are the shield's
    if (T.ring) { T.ring.position.set(p.pos.x, p.pos.y + 0.05, p.pos.z); T.ring.material.opacity = 0.35 + Math.sin((S.now || 0) * 4) * 0.1; }
    // raise the shield
    if ((I.take('paint') || I.take('attack') || I.take('interact')) && T.cool <= 0) {
      T.shieldT = 0.25; T.cool = 0.35; S.audio.sfx('chime');
      const hit = T.sparks.filter(s => !s.done && s.d < 2.2 && s.d > 0.8);
      if (hit.length) for (const s of hit) { s.done = true; T.blocked++; S.fx.burst(s.g.position, ['#ffffff', '#c8a8ff', '#ffe8a0'], 14, 3, 0.2, { life: 0.4 }); S.gfx.scene.remove(s.g); S.story.event('tetherBlock'); }
      else if (!T.sparks.some(s => !s.done && s.d < 3.4)) S.story.event('tetherEarly');
    }
    // new sparks
    T.nextT -= dt; if (T.queue > 0 && T.nextT <= 0) { T.queue--; T.nextT = T.gap * (0.8 + Math.random() * 0.4);
      const a = Math.random() * Math.PI * 2, g = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), S.gfx.glow('#e8d8ff')); g.add(core); if (S.gfx.glowSprite) g.add(S.gfx.glowSprite('#a888ff', 1.4, 0.8));
      S.gfx.scene.add(g); T.sparks.push({ g, a, d: 9, y: 0.6 + Math.random() * 1.6, done: false }); S.audio.sfx('word'); }
    // move them in
    for (const s of T.sparks) { if (s.done) continue; s.d -= dt * T.speed * (s.d < 3 ? 1.6 : 1); s.g.position.set(p.pos.x + Math.sin(s.a) * s.d, p.pos.y + 0.8 + s.y * (s.d / 9), p.pos.z + Math.cos(s.a) * s.d);
      if (Math.random() < dt * 20) S.fx.mote(s.g.position, '#a888ff', 0.1, 0.3);
      if (s.d <= 0.5) { s.done = true; T.missed++; S.gfx.scene.remove(s.g); S.fx.burst(V(p.pos.x, p.pos.y + 1.5, p.pos.z), ['#a888ff', '#ffffff'], 10, 2, 0.2, { life: 0.4 }); S.cam.shake(0.25); S.story.event('tetherMiss', T.THOUGHTS[(T.missed - 1) % T.THOUGHTS.length]); } }
    T.sparks = T.sparks.filter(s => !s.done);
    if (T.queue === 0 && !T.sparks.length) { T.on = false; if (T.ring) T.ring.material.opacity = 0; S.story.event('tetherRound'); }
  };
})(window.SH);
