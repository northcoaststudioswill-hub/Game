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
    // the terrace lived in: planters of night-blooming flowers along the parapet, a bench with cushions, a rug, a stack of
    // Thane's books Caelum has not returned, a telescope on its tripod pointed at the stars; and the city below, lit
    for (const [x, z, r] of [[-3.9, 4.2, 0], [0, 4.2, 0], [3.9, 4.2, 0], [4.2, -1, Math.PI / 2], [-4.2, 1.5, Math.PI / 2]]) { const pl = M(new THREE.BoxGeometry(1.6, 0.5, 0.5), '#5a4a5a', { inkW: 0.5 }); pl.position.set(x, T.Y + 0.25, z); pl.rotation.y = r; g.add(pl);
      for (let k = 0; k < 5; k++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), S.gfx.glow(['#c8a8ff', '#ffb8d8', '#e8e0ff'][k % 3], 0.9)); const u = (k - 2) * 0.3; fl.position.set(x + (r ? 0 : u), T.Y + 0.62 + (k % 2) * 0.08, z + (r ? u : 0)); g.add(fl);
        const lf = M(new THREE.ConeGeometry(0.12, 0.3, 5), '#3a5a4a', { ink: false }); lf.position.set(x + (r ? 0.08 : u + 0.08), T.Y + 0.6, z + (r ? u + 0.08 : 0.08)); g.add(lf); } }
    { const rug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 32), S.gfx.texMat('#4a2a5a', 'plaster', 2, 2)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, T.Y + 0.02, -2.2); g.add(rug); }
    { const bn = M(new THREE.BoxGeometry(2.4, 0.42, 0.7), '#4a3020', { inkW: 0.6 }); bn.position.set(-2.2, T.Y + 0.21, 2.6); g.add(bn);
      for (let k = 0; k < 2; k++) { const cu = M(new THREE.BoxGeometry(0.7, 0.16, 0.55), ['#8a4a7a', '#4a5a9a'][k], { inkW: 0.4 }); cu.position.set(-2.9 + k * 1.2, T.Y + 0.5, 2.6); cu.rotation.y = k * 0.2; g.add(cu); } }
    for (let k = 0; k < 4; k++) { const bk = M(new THREE.BoxGeometry(0.36, 0.08, 0.28), ['#2e4a6a', '#6a2a2e', '#5a4a2a', '#3a5a3a'][k], { inkW: 0.3 }); bk.position.set(1.4, T.Y + 0.54 + k * 0.08, -2.6); bk.rotation.y = k * 0.35; g.add(bk); }
    { const tp = new THREE.Group(); tp.position.set(3.4, T.Y, 2.8); g.add(tp); for (let k = 0; k < 3; k++) { const leg = M(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 5), '#c8a060', { ink: false }); const a = k / 3 * Math.PI * 2; leg.position.set(Math.sin(a) * 0.25, 0.62, Math.cos(a) * 0.25); leg.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); tp.add(leg); }
      const tube = M(new THREE.CylinderGeometry(0.06, 0.1, 1.0, 10), '#c8a060', { inkW: 0.4 }); tube.position.set(0, 1.35, 0); tube.rotation.set(-0.9, 0.6, 0); tp.add(tube); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, rr = 22 + (i % 5) * 6, wl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), S.gfx.glow(i % 4 ? '#ffd27a' : '#ffb860')); wl.position.set(Math.sin(a) * rr, T.Y - 4 - (i % 3) * 2.5, Math.cos(a) * rr); wl.lookAt(0, wl.position.y, 0); g.add(wl); }
    // her shield: a dome of light that flashes up round her
    const sm = new THREE.MeshBasicMaterial({ color: '#c8a8ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    T.shield = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), sm); S.gfx.scene.add(T.shield);
    T.ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.42, 48), new THREE.MeshBasicMaterial({ color: '#e8d8ff', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide })); T.ring.rotation.x = -Math.PI / 2; S.gfx.scene.add(T.ring);
  };
  // the sparks: each comes in from a direction round her, slowly then quickly; she must raise the shield as it arrives
  // mixed (the third round): some sparks are his real thoughts, gold, to let through; some are the Iron King's glass
  // whispering in his voice, dark, to shut out
  T.start = function (n, speed, gap, mixed) { T.on = true; T.queue = n; T.total = n; T.speed = speed; T.gap = gap; T.nextT = 0.8; T.blocked = 0; T.missed = 0; T.sparks = []; T.shieldT = 0; T.cool = 0; T.mixed = !!mixed; T.heard = 0; T.shut = 0; T.whisperIn = 0; };
  T.PATTERN = [0, 1, 0, 0, 1, 0, 1, 0, 0, 1];   // 1: his, 0: the glass
  T.TRUE = ['...you\'re doing so well. I mean it...', '...gold. You\'re gold, all the way through...', '...I\'m right here. I\'m always right here...', '...when this is over I\'m taking you to see the north lights...'];
  T.FALSE = ['...let me in, Wren. It\'s only me...', '...you can stop holding the wall now. You\'re safe...', '...tell me where the half is kept. I\'ll keep it safe...', '...they don\'t need you. Come north...', '...it\'s me. Open the door...', '...you trust my voice. Trust it...'];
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
      if (hit.length) for (const s of hit) { s.done = true; S.fx.burst(s.g.position, s.his ? ['#ffe8a8', '#ffffff'] : ['#ffffff', '#c8a8ff', '#ffe8a0'], 14, 3, 0.2, { life: 0.4 }); S.gfx.scene.remove(s.g);
        if (s.his) { T.shut++; S.story.event('tetherShut', T.TRUE[(T.shut - 1) % T.TRUE.length]); } else { T.blocked++; S.story.event('tetherBlock'); } }
      else if (!T.sparks.some(s => !s.done && s.d < 3.4)) S.story.event('tetherEarly');
    }
    // new sparks
    T.nextT -= dt; if (T.queue > 0 && T.nextT <= 0) { T.queue--; T.nextT = T.gap * (0.8 + Math.random() * 0.4);
      const his = T.mixed && T.PATTERN[(T.total - T.queue - 1) % T.PATTERN.length] === 1;
      const a = Math.random() * Math.PI * 2, g = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), S.gfx.glow(his ? '#fff4dc' : T.mixed ? '#2a1a40' : '#e8d8ff')); g.add(core); if (S.gfx.glowSprite) g.add(S.gfx.glowSprite(his ? '#ffd27a' : T.mixed ? '#5a3a8a' : '#a888ff', 1.4, 0.8));
      if (T.mixed && !his) for (let k = 0; k < 3; k++) { const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), S.gfx.glow('#1a1030')); sh.position.set(Math.sin(k * 2.1) * 0.22, Math.cos(k * 2.1) * 0.22, 0); g.add(sh); }
      S.gfx.scene.add(g); T.sparks.push({ g, a, his, d: 9, y: 0.6 + Math.random() * 1.6, done: false }); S.audio.sfx(his ? 'chime' : 'word'); }
    // move them in
    for (const s of T.sparks) { if (s.done) continue; s.d -= dt * T.speed * (s.d < 3 ? 1.6 : 1); s.g.position.set(p.pos.x + Math.sin(s.a) * s.d, p.pos.y + 0.8 + s.y * (s.d / 9), p.pos.z + Math.cos(s.a) * s.d);
      if (Math.random() < dt * 20) S.fx.mote(s.g.position, '#a888ff', 0.1, 0.3);
      if (s.d <= 0.5 && T.mixed) { s.done = true; S.gfx.scene.remove(s.g); if (s.his) { T.heard++; S.fx.burst(V(p.pos.x, p.pos.y + 1.5, p.pos.z), ['#ffe8a8', '#ffffff'], 12, 2, 0.2, { life: 0.5 }); S.story.event('tetherHeard', T.TRUE[(T.heard - 1) % T.TRUE.length]); }
        else { T.whisperIn++; S.fx.burst(V(p.pos.x, p.pos.y + 1.5, p.pos.z), ['#2a1a40', '#5a3a8a'], 14, 2, 0.2, { life: 0.5 }); S.cam.shake(0.4); S.story.event('tetherWhisper', T.FALSE[(T.whisperIn - 1) % T.FALSE.length]); } continue; }
      if (s.d <= 0.5) { s.done = true; T.missed++; S.gfx.scene.remove(s.g); S.fx.burst(V(p.pos.x, p.pos.y + 1.5, p.pos.z), ['#a888ff', '#ffffff'], 10, 2, 0.2, { life: 0.4 }); S.cam.shake(0.25); S.story.event('tetherMiss', T.THOUGHTS[(T.missed - 1) % T.THOUGHTS.length]); } }
    T.sparks = T.sparks.filter(s => !s.done);
    if (T.queue === 0 && !T.sparks.length) { T.on = false; if (T.ring) T.ring.material.opacity = 0; S.story.event('tetherRound'); }
  };
})(window.SH);
