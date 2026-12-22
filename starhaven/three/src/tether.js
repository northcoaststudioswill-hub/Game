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
    T.garden(g);
    { const tp = new THREE.Group(); tp.position.set(3.4, T.Y, 2.8); g.add(tp); for (let k = 0; k < 3; k++) { const leg = M(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 5), '#c8a060', { ink: false }); const a = k / 3 * Math.PI * 2; leg.position.set(Math.sin(a) * 0.25, 0.62, Math.cos(a) * 0.25); leg.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); tp.add(leg); }
      const tube = M(new THREE.CylinderGeometry(0.06, 0.1, 1.0, 10), '#c8a060', { inkW: 0.4 }); tube.position.set(0, 1.35, 0); tube.rotation.set(-0.9, 0.6, 0); tp.add(tube); }
    // her shield: a dome of light that flashes up round her
    const sm = new THREE.MeshBasicMaterial({ color: '#c8a8ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    T.shield = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), sm); S.gfx.scene.add(T.shield);
    T.ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.42, 48), new THREE.MeshBasicMaterial({ color: '#e8d8ff', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide })); T.ring.rotation.x = -Math.PI / 2; S.gfx.scene.add(T.ring);
  };
  // the terrace, lived in: a timber frame over the seats grown through with night-flowers and hung with lamps, two deep
  // chairs and a low table with the plum stuff on it, planters down the parapet, a bench, Thane's books not given back.
  // Everything keeps to the edges and to the seats: the middle is where she stands and holds the wall
  T.garden = function (g) {
    const D = S.decor, y = T.Y, R = k => S.rnd(k + 640), c = T.at(), P = D.painter(), lt = '#a89ab4', oak = '#6e4c38', dk = '#4e3428';
    // the parapet: capped, with piers at the corners and halfway
    for (const s of [-1, 1]) { P.box(lt, 10.7, 0.14, 0.62, 0, y + 0.96, s * 5); P.box(lt, 0.62, 0.14, 10.7, s * 5, y + 0.96, 0); for (const q of [-1, 0, 1]) { P.box('#8a7c98', 0.72, 1.12, 0.72, q * 5, y + 0.56, s * 5); P.box(lt, 0.86, 0.16, 0.86, q * 5, y + 1.16, s * 5); } P.box('#8a7c98', 0.72, 1.12, 0.72, s * 5, y + 0.56, 0); P.box(lt, 0.86, 0.16, 0.86, s * 5, y + 1.16, 0); }
    for (const [x, z] of [[-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6], [4.6, 4.6]]) { P.cyl('#2c2840', 0.05, 0.07, 1.2, 6, x, y + 0.6, z); P.add(new THREE.ConeGeometry(0.26, 0.2, 6), '#2c2840', x, y + 1.46, z); }
    // the frame over the seats
    for (const x of [-4.45, 4.45]) for (const z of [-4.45, -1.5]) { P.box(oak, 0.18, 3.1, 0.18, x, y + 1.55, z);   /* out at the parapet, so that no post ever stands between her and the camera */ P.box(dk, 0.3, 0.2, 0.3, x, y + 0.1, z); P.box(oak, 0.1, 1, 0.1, x - Math.sign(x) * 0.34, y + 2.7, z, { rz: Math.sign(x) * 0.75 }); }
    for (const z of [-4.45, -1.5]) P.box(oak, 9.7, 0.2, 0.16, 0, y + 3.15, z); for (let k = 0; k < 11; k++) P.box(k % 2 ? oak : '#7c5842', 0.1, 0.12, 3.9, -4.4 + k * 0.88, y + 3.3, -2.98);
    // the table: a cloth, a bottle, two glasses, a dish of plums, a candle in a jar; the books on a stool
    P.cyl(dk, 0.09, 0.3, 0.5, 9, 0, y + 0.25, -2.9); P.cyl(oak, 0.62, 0.62, 0.07, 16, 0, y + 0.53, -2.9); P.cyl('#8a6ab0', 0.44, 0.44, 0.02, 14, 0, y + 0.575, -2.9); P.cyl('#5a2a5a', 0.07, 0.08, 0.26, 8, 0.12, y + 0.71, -3.05); P.cyl('#5a2a5a', 0.025, 0.05, 0.14, 7, 0.12, y + 0.9, -3.05); P.cyl('#c8a060', 0.03, 0.03, 0.05, 6, 0.12, y + 0.99, -3.05);
    for (const x of [-0.3, 0.36]) { P.cyl('#d8d0f0', 0.05, 0.03, 0.12, 8, x, y + 0.68, -2.72); P.cyl('#d8d0f0', 0.04, 0.04, 0.02, 8, x, y + 0.59, -2.72); } P.cyl('#e8dcd0', 0.17, 0.1, 0.06, 10, -0.18, y + 0.62, -3.12); for (let k = 0; k < 5; k++) P.ball('#6a3a78', 0.05, -0.18 + Math.sin(k * 1.3) * 0.08, y + 0.67, -3.12 + Math.cos(k * 1.3) * 0.08);
    P.box(oak, 0.5, 0.06, 0.44, 2.35, y + 0.44, -3.7); for (const a of [-1, 1]) for (const b of [-1, 1]) P.box(dk, 0.06, 0.42, 0.06, 2.35 + a * 0.18, y + 0.21, -3.7 + b * 0.15); for (let k = 0; k < 6; k++) { P.box(['#2e4a6a', '#6a2a2e', '#7a6434', '#3a5a3a', '#5a3a6a', '#8a4a3a'][k], 0.36, 0.075, 0.28, 2.35 + R(k) * 0.04, y + 0.51 + k * 0.08, -3.7, { ry: k * 0.35 }); P.box('#e8dcc0', 0.33, 0.05, 0.285, 2.36 + R(k) * 0.04, y + 0.51 + k * 0.08, -3.7, { ry: k * 0.35 }); }
    // the bench by the parapet, a blanket left on it, his sketchbook open; a watering can, a trowel, a sack of earth
    P.box(oak, 2.4, 0.08, 0.24, -2.2, y + 0.48, 4.16); P.box('#7c5842', 2.4, 0.08, 0.24, -2.2, y + 0.48, 3.88); P.box(oak, 2.4, 0.3, 0.07, -2.2, y + 0.86, 4.32, { rx: 0.1 }); for (const x of [-3.2, -1.2]) { P.box(dk, 0.12, 0.46, 0.5, x, y + 0.23, 4.02); P.box(dk, 0.1, 0.6, 0.08, x, y + 0.72, 4.3); } for (const [x, k] of [[-2.95, '#8a4a7a'], [-1.5, '#4a5a9a']]) P.box(k, 0.5, 0.4, 0.14, x, y + 0.72, 4.14, { rx: 0.3 }); P.box('#e8dcc0', 0.4, 0.03, 0.3, -2.2, y + 0.54, 3.98, { ry: 0.3 }); P.box('#7a4a34', 0.42, 0.02, 0.32, -2.2, y + 0.525, 3.98, { ry: 0.3 });
    P.cyl('#7a8aa8', 0.16, 0.18, 0.3, 10, 4.1, y + 0.15, 1.3); P.cyl('#7a8aa8', 0.025, 0.04, 0.4, 6, 3.85, y + 0.24, 1.3, { rz: 0.8 }); P.add(new THREE.TorusGeometry(0.13, 0.02, 4, 10, 3.6), '#7a8aa8', 4.24, y + 0.24, 1.3); P.add(new THREE.SphereGeometry(0.3, 8, 6), '#b09a78', 4.2, y + 0.22, -4.1, { sy: 0.8 }); P.cyl('#b09a78', 0.16, 0.1, 0.12, 8, 4.2, y + 0.48, -4.1);
    // the planters: boards and an iron band, earth, and what grows in them
    const lf = [], bl = [], cols = ['#c8a8ff', '#ffb8d8', '#e8e0ff', '#a8c8ff'], boxes = [[-0, 4.3, 0, 1.7], [2.6, 4.3, 0, 1.7], [4.3, -2.2, 1, 2.2], [4.3, 2.8, 1, 1.4], [-4.3, 1.4, 1, 2.2], [-4.3, -1.6, 1, 2]];
    for (const [x, z, r, l] of boxes) { const w = r ? 0.56 : l, d = r ? l : 0.56; P.box('#6a5068', w, 0.46, d, x, y + 0.25, z); P.box('#8a6c86', w + 0.07, 0.09, d + 0.07, x, y + 0.5, z); P.box('#3a3048', w + 0.04, 0.05, d + 0.04, x, y + 0.2, z); P.box('#3a2c34', w - 0.08, 0.04, d - 0.08, x, y + 0.53, z);
      for (let k = 0; k < l * 26; k++) { const u = (R(k + x * 9 + z) - 0.5) * (l - 0.2), v = (R(k * 3 + z * 7) - 0.5) * 0.38, h = 0.16 + R(k * 5 + x) * 0.3, X = c.x + x + (r ? v : u), Z = c.z + z + (r ? u : v); lf.push({ x: X, y: y + 0.5 + h * 0.45, z: Z, ry: k * 2.1, rx: (R(k) - 0.5) * 0.7, sy: h * 3.4, s: 1, c: ['#4a7a64', '#3a6656', '#5c8a62'][k % 3] }); if (k % 2 === 0) bl.push({ x: X, y: y + 0.54 + h, z: Z, ry: k, rx: -0.5 + R(k) * 0.5, s: 0.8 + R(k + 3) * 0.7, c: cols[(k / 2 + Math.round(x)) % 4 | 0] || cols[0] }); } }
    // the flowers over the frame: strings of them hanging between the beams
    for (let k = 0; k < 46; k++) { const u = R(k + 70), side = u < 0.7 ? Math.sign(u - 0.35) * (2.5 + Math.abs(u - 0.35) / 0.35 * 1.9) : (u - 0.85) * 26, x = S.clamp(side, -4.4, 4.4), z = u < 0.7 ? -4.5 + R(k + 170) * 3.3 : -4.5, n = 3 + Math.floor(R(k + 270) * (u < 0.7 ? 6 : 3));   /* thickest at the two ends, thin along the back, open in the middle */ for (let j = 0; j < n; j++) (j % 3 === 2 && j < 3 ? lf : bl).push({ x: c.x + x + Math.sin(j + k) * 0.05, y: y + 3.2 - j * 0.12, z: c.z + z + Math.cos(j * 2 + k) * 0.05, ry: j * 2 + k, rx: 1.2, s: 1.15 - j * 0.09, sy: 1, c: j % 3 === 2 && j < 3 ? '#4a7a64' : ['#b898f0', '#d0b0ff', '#9a80d8'][j % 3] }); }
    for (let k = 0; k < 150; k++) lf.push({ x: c.x - 4.6 + R(k + 400) * 9.2, y: y + 3.3 + R(k + 500) * 0.16, z: c.z - 4.7 + R(k + 600) * 3.6, ry: k, rx: 1.2, s: 1.3, sy: 1.2, c: ['#4a7a64', '#3a6656', '#5c8a62'][k % 3] });
    { const l = new THREE.ConeGeometry(0.06, 0.3, 4); l.scale(1, 1, 0.4); D.inst(l, '#ffffff', lf, { ink: false, cast: false, mat: S.gfx.mat('#ffffff', { flat: true }) }); const f = D.painter(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; f.add(new THREE.SphereGeometry(0.05, 5, 4), '#ffffff', Math.sin(a) * 0.06, 0, Math.cos(a) * 0.06, { sy: 0.45 }); } f.ball('#ffe8a0', 0.035, 0, 0.02, 0); D.inst(f.geo(), '#ffffff', bl, { ink: false, cast: false, mat: S.gfx.mat('#ffffff', { vc: true, emissive: '#5a4a80', ei: 0.55 }) }); }
    { const m = S.gfx.mesh(P.geo(), '#ffffff', { mat: S.gfx.texMat('#ffffff', 'plaster', 1, 1, { vc: true }), inkW: 0.5 }); g.add(m); }
    for (const sd of [-1, 1]) { const ch = S.house.couch(1.15, sd < 0 ? '#5a4884' : '#7a3a52', sd < 0 ? '#c8a050' : '#4a7a72'); ch.position.set(sd * 1.6, y, -3.1); ch.rotation.y = -sd * 0.55; g.add(ch); }
    // the rug: a night sky with a border, worn in the middle
    { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d'); q.fillStyle = '#5a3a72'; q.beginPath(); q.arc(128, 128, 127, 0, 6.3); q.fill(); for (const [r, k, w] of [[118, '#d8b060', 5], [106, '#7a4a8a', 10], [92, '#d8b060', 2]]) { q.strokeStyle = k; q.lineWidth = w; q.beginPath(); q.arc(128, 128, r, 0, 6.3); q.stroke(); } q.fillStyle = '#3a2a62'; q.beginPath(); q.arc(128, 128, 90, 0, 6.3); q.fill(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; q.fillStyle = i % 2 ? '#e8c070' : '#c8a8ff'; q.beginPath(); q.arc(128 + Math.sin(a) * 105, 128 + Math.cos(a) * 105, 3, 0, 6.3); q.fill(); } q.fillStyle = '#e8d8a8'; q.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? 16 : i % 4 ? 38 : 62; q.lineTo(128 + Math.sin(a) * r, 128 - Math.cos(a) * r); } q.fill(); for (let i = 0; i < 30; i++) q.fillRect(60 + R(i) * 136, 60 + R(i + 40) * 136, 2.4, 2.4);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const rug = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshToonMaterial({ map: t, gradientMap: S.gfx.gmap })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, y + 0.02, -2.6); rug.receiveShadow = true; g.add(rug); }
    // small lamps strung under the frame and out to the corners of the parapet
    { const pts = [], ln = [], wire = (a, b, n, sag) => { for (let i = 0; i <= n; i++) { const t = i / n, q = V(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t); if (i && i < n) pts.push({ x: c.x + q.x, y: q.y - 0.08, z: c.z + q.z, c: ['#ffd890', '#ffc8a0', '#e8d0ff'][i % 3] }); if (i) ln.push(ln.last, q); ln.last = q; } };
      for (const s of [-1, 1]) { wire([s * 4.45, y + 3.1, -4.45], [s * 4.45, y + 3.1, -1.5], 7, 0.25); wire([s * 4.45, y + 3.1, -1.5], [s * 4.6, y + 1.5, 4.6], 11, 0.5); } wire([-4.45, y + 3.1, -1.5], [4.45, y + 3.1, -1.5], 15, 0.3); wire([-4.6, y + 1.5, 4.6], [4.6, y + 1.5, 4.6], 13, 0.12);
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ln), new THREE.LineBasicMaterial({ color: '#2a2440' }))); D.inst(new THREE.SphereGeometry(0.055, 7, 5), '#ffffff', pts, { ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ color: '#ffffff' }) }); const po = D.pool(2.6, '#ffc890', 0.35); po.position.set(0, y + 0.03, -2.9); g.add(po); }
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
