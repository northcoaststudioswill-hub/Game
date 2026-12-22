'use strict';
// Starhaven (3D): the faded places. The Eclipse took the names out of the city first; in a few corners it took the
// colour too: a planter gone grey, a floor nobody remembers the pattern of, a tree with no season. Each stands in a
// thin pale light that shows from a long way off. Wren paints the colour back, it runs out over the ground from her
// brush, the place wakes, and it stays woken (kept in the save). Waking one gives back a heart and fills her paint;
// waking all of one place's wakes a spark of her borrowed light.
(function (S) {
  const Fd = S.faded = { live: {}, waves: [] };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), TAU = Math.PI * 2;
  // where they are: x, z from the middle of their place; `on` is when that place can be walked about in
  const roof = i => S.roofs.ROOFS[i][4];
  const PLACES = {
    roofs: { name: 'THE ROOFTOPS', ox: () => S.roofs.OX, on: () => S.story.step === 'roofs' && S.roofs.active, spots: [
      { id: 'r0', x: 2.7, z: -2.6, y: () => roof(0), kind: 'garden', say: 'Somebody\'s roof garden, in flower again. They will think it was the rain.' },
      { id: 'r4', x: -3.7 + 1.5, z: 32.2, y: () => roof(4), kind: 'lanterns', say: 'Paper lanterns, lit for a festival nobody could remember the name of.' },
      { id: 'r6', x: -4.8, z: 53.6, y: () => roof(6), kind: 'tree', say: 'A tree in a tub, on a roof, in blossom. It has been waiting nine years to do that.' }] },
    vault: { name: 'THE HANGING VAULT', ox: s => S.vault.X0 + s.floor * S.vault.DX, on: s => S.story.step === 'vault' && S.vault.active && S.vault.floor === s.floor, spots: [
      { id: 'v0', floor: 0, x: 6.2, z: 34, y: () => 0, kind: 'mosaic', say: 'A floor of blue and gold. She can almost hear people dancing on it.' },
      { id: 'v1', floor: 1, x: 4.6, z: 34.2, y: () => 0, kind: 'tree', say: 'The orchard had one tree left with any life in it. Now it has one tree with all of it.' },
      { id: 'v2', floor: 2, x: -6.2, z: 32.6, y: () => 0, kind: 'coral', say: 'Coral, growing between the shelves, as bright as the day the sea came in.' }] },
    tide: { name: 'THE TIDE\'S BAY', ox: () => S.tide.TX, on: () => S.story.step === 'tide' || S.story.step === 'tideAfter', spots: [
      { id: 't0', x: -26, z: -119, y: null, kind: 'coral', say: 'The tide pools remember being beautiful, all at once.' },
      { id: 't1', x: 102, z: -54, y: null, kind: 'tree', say: 'The old beach tree. Sailors used to steer by the colour of it.' },
      { id: 't2', x: 6, z: 132, y: null, kind: 'garden', say: 'The lighthouse keeper\'s garden. There are more flowers here than there were lamps.' }] },
    city: { name: 'STARHAVEN', ox: () => S.star.SX, on: () => S.story.step === 'hub', spots: [
      { id: 'c0', x: -3.2, z: 37.4, y: null, kind: 'garden', say: 'Window-box flowers, on the corner where the flower seller used to stand.' },
      { id: 'c1', x: 3.7, z: -11.8, y: null, kind: 'lanterns', say: 'The lantern-maker\'s samples, every colour he ever sold.' },
      { id: 'c2', x: -4.6, z: -42.4, y: null, kind: 'mosaic', say: 'By the North Gate: a star in the paving, with a point for every House.' }] } };
  Fd.PLACES = PLACES; const ALL = Object.entries(PLACES).flatMap(([k, p]) => p.spots.map(s => Object.assign(s, { place: k })));
  const saved = () => S.save.get().faded || {};
  Fd.woken = id => !!saved()[id]; Fd.count = () => ALL.filter(s => Fd.woken(s.id)).length; Fd.total = ALL.length;

  // a material that starts as the grey of its colour, and is painted back to it
  function paintable(col, em) { const c = new THREE.Color(col), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11, g = new THREE.Color(0.1 + l * 0.42, 0.1 + l * 0.41, 0.12 + l * 0.46);
    const m = new THREE.MeshToonMaterial({ color: g.clone(), gradientMap: S.gfx.gmap, side: THREE.DoubleSide, emissive: c.clone(), emissiveIntensity: 0 }); m.userData = { full: c, grey: g, em: em || 0.22 }; return m; }
  function make(s) {
    const g = new THREE.Group(), mats = {}, grow = [], mat = (c, em) => mats[c] || (mats[c] = paintable(c, em));
    const add = (geo, c, x, y, z, o) => { o = o || {}; const m = new THREE.Mesh(geo, mat(c, o.em)); m.position.set(x, y, z); if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]); if (o.ink) S.gfx.ink(m, o.ink); m.castShadow = !!o.ink; g.add(m); return m; };
    // many small ones that open as the colour reaches them
    const many = (geo, c, list, em) => { const im = new THREE.InstancedMesh(geo, mat(c, em), list.length); im.frustumCulled = false; g.add(im); grow.push({ im, list }); };
    const rnd = k => S.rnd(k + s.id.charCodeAt(0) * 31 + s.id.charCodeAt(1) * 7), petals = ['#ff8ab0', '#ffd45a', '#8ab8ff', '#c89aff'];
    if (s.kind === 'garden') {
      for (const [x, z, w, d, k] of [[-0.55, 0, 0.9, 1.5, 0], [0.55, 0.1, 0.9, 1.3, 1]]) { add(new THREE.BoxGeometry(w, 0.36, d), '#a8643c', x, 0.18, z, { ink: 0.6 }); add(new THREE.BoxGeometry(w - 0.14, 0.06, d - 0.14), '#4a3226', x, 0.36, z);
        const leaf = [], fl = [[], [], [], []]; for (let i = 0; i < 26; i++) { const a = x + (rnd(i + k * 50) - 0.5) * (w - 0.2), b = z + (rnd(i + 90 + k * 50) - 0.5) * (d - 0.2), h = 0.2 + rnd(i + 170) * 0.3; leaf.push({ x: a, y: 0.38 + h / 2, z: b, sy: h * 4, ry: i }); if (i % 2) fl[(i >> 1) % 4].push({ x: a, y: 0.42 + h, z: b, ry: i, s: 0.8 + rnd(i + 7) * 0.6 }); }
        many(new THREE.ConeGeometry(0.05, 0.25, 4), '#5aa84a', leaf); fl.forEach((l, i) => many(new THREE.DodecahedronGeometry(0.075, 0), petals[i], l, 0.5)); }
      for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 5), '#8a5a3a', -0.95 + i * 0.63, 0.75, -0.8); add(new THREE.BoxGeometry(2.0, 0.05, 0.05), '#8a5a3a', 0, 1.35, -0.8); add(new THREE.BoxGeometry(2.0, 0.05, 0.05), '#8a5a3a', 0, 0.85, -0.8);   // a trellis behind
      many(new THREE.DodecahedronGeometry(0.09, 0), '#b89aff', Array.from({ length: 24 }, (_, i) => ({ x: -1 + rnd(i + 300) * 2, y: 0.7 + rnd(i + 330) * 0.75, z: -0.76, s: 0.7 + rnd(i) * 0.7 })), 0.45); }
    if (s.kind === 'tree') {
      add(new THREE.CylinderGeometry(0.75, 0.62, 0.5, 12), '#3a6a9a', 0, 0.25, 0, { ink: 0.7 }); add(new THREE.TorusGeometry(0.76, 0.05, 5, 20), '#e8b850', 0, 0.48, 0, { r: [Math.PI / 2, 0, 0] });
      add(new THREE.CylinderGeometry(0.09, 0.17, 1.6, 7), '#7a4a3a', 0, 1.25, 0, { ink: 0.5, r: [0, 0, 0.06] }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add(new THREE.CylinderGeometry(0.03, 0.07, 1.1, 5), '#7a4a3a', Math.sin(a) * 0.36, 2.25, Math.cos(a) * 0.36, { r: [Math.cos(a) * 0.75, 0, -Math.sin(a) * 0.75] }); }
      const bl = [[], []]; for (let i = 0; i < 90; i++) { const a = i * 2.4, h = rnd(i), r = Math.sin(0.35 + h * 2.4) * (0.75 + rnd(i + 40) * 0.5); bl[i % 2].push({ x: Math.sin(a) * r, y: 2.0 + h * 1.5, z: Math.cos(a) * r, ry: a, s: 0.7 + rnd(i + 9) * 0.8 }); }
      many(new THREE.DodecahedronGeometry(0.17, 0), '#ff9ac0', bl[0], 0.32); many(new THREE.DodecahedronGeometry(0.14, 0), '#ffd0e0', bl[1], 0.32);
      many(new THREE.CircleGeometry(0.07, 5), '#ffb0cc', Array.from({ length: 34 }, (_, i) => ({ x: Math.sin(i * 2.4) * (0.9 + rnd(i) * 0.9), y: 0.03, z: Math.cos(i * 2.4) * (0.9 + rnd(i) * 0.9), rx: -Math.PI / 2 })), 0.3); }
    if (s.kind === 'mosaic') {   // a compass star let into the floor
      add(new THREE.RingGeometry(1.55, 1.75, 40), '#e8b850', 0, 0.035, 0, { r: [-Math.PI / 2, 0, 0], em: 0.35 }); add(new THREE.CircleGeometry(1.55, 40), '#24508a', 0, 0.03, 0, { r: [-Math.PI / 2, 0, 0], em: 0.3 }); add(new THREE.RingGeometry(0.98, 1.06, 32), '#e8b850', 0, 0.04, 0, { r: [-Math.PI / 2, 0, 0], em: 0.35 });
      const ray = (n, r, w, c, off, y) => { const sh = new THREE.Shape(); sh.moveTo(0, r); sh.lineTo(w, 0); sh.lineTo(0, -w); sh.lineTo(-w, 0); const geo = new THREE.ShapeGeometry(sh); for (let i = 0; i < n; i++) add(geo, c, 0, y, 0, { r: [-Math.PI / 2, 0, i / n * TAU + off], em: 0.4 }); };
      ray(5, 0.95, 0.16, '#5ac8c0', TAU / 10, 0.045); ray(5, 1.45, 0.22, '#ffd878', 0, 0.05);
      many(new THREE.BoxGeometry(0.09, 0.02, 0.09), '#ff9a7a', Array.from({ length: 30 }, (_, i) => ({ x: Math.sin(i / 30 * TAU) * 1.3, y: 0.05, z: Math.cos(i / 30 * TAU) * 1.3, ry: i / 30 * TAU })), 0.45); }
    if (s.kind === 'coral') {
      for (let i = 0; i < 3; i++) { const m = add(new THREE.DodecahedronGeometry(0.42 - i * 0.07, 0), '#6a7a8a', [-0.5, 0.45, 0.05][i], 0.16, [0.1, -0.15, 0.55][i], { ink: 0.5 }); m.scale.y = 0.6; }
      const cs = ['#ff6a7a', '#ffa04a', '#d86aff', '#4ad0c0']; cs.forEach((c, j) => many(new THREE.ConeGeometry(0.075, 0.62, 5), c, Array.from({ length: 11 }, (_, i) => { const a = j * 1.57 + i * 0.5, r = 0.2 + rnd(i + j * 20) * 0.6; return { x: Math.sin(a) * r, y: 0.45 + rnd(i + j) * 0.12, z: Math.cos(a) * r, rx: Math.cos(a) * r * 0.7, rz: -Math.sin(a) * r * 0.7, s: 0.7 + rnd(i + j * 9) * 0.8 }; }), 0.35));
      many(new THREE.SphereGeometry(0.06, 7, 5), '#fff0c8', Array.from({ length: 16 }, (_, i) => ({ x: Math.sin(i * 2.4) * (0.8 + rnd(i) * 0.5), y: 0.05, z: Math.cos(i * 2.4) * (0.8 + rnd(i) * 0.5), s: 0.6 + rnd(i + 3) }))); }
    if (s.kind === 'lanterns') {
      for (const x of [-1.0, 1.0]) add(new THREE.CylinderGeometry(0.04, 0.06, 2.5, 6), '#6a4a3a', x, 1.25, 0, { ink: 0.4 }); add(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 5), '#6a4a3a', 0, 2.45, 0, { r: [0, 0, Math.PI / 2] });
      ['#ff6a5a', '#ffc04a', '#6ad08a', '#6aa8ff', '#d88aff'].forEach((c, i) => { const x = -0.8 + i * 0.4, y = 2.05 - (i % 2) * 0.32, m = add(new THREE.SphereGeometry(0.19, 10, 8), c, x, y, 0, { ink: 0.4, em: 0.85 }); m.scale.y = 1.2; add(new THREE.CylinderGeometry(0.008, 0.008, 2.45 - y, 3), '#6a4a3a', x, (2.45 + y) / 2, 0); }); }
    // the pale light over it, to be seen from far off
    const beam = new THREE.Group(), tall = s.place === 'vault' ? 6 : s.place === 'tide' ? 26 : 11; for (const r of [0, Math.PI / 2]) { const sh = S.decor.shaft(tall, s.place === 'tide' ? 1.6 : 0.9, '#d8ccff', 0.3); sh.position.y = tall / 2 - 0.4; sh.rotation.y = r; beam.add(sh); } g.add(beam);
    return { g, mats, grow, beam, k: -1 };
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V();
  function look(L, k) {   // k 0: grey and shut; 1: painted, open
    if (L.k === k) return; L.k = k; const e = k * k * (3 - 2 * k);
    for (const c in L.mats) { const m = L.mats[c], u = m.userData; m.color.lerpColors(u.grey, u.full, e); m.emissiveIntensity = u.em * e; }
    for (const G of L.grow) { G.list.forEach((t, i) => { const o = S.clamp(k * 1.7 - (i % 9) * 0.08, 0, 1), z = (0.32 + 0.68 * o + Math.sin(o * Math.PI) * 0.25) * (t.s || 1); _e.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ'); _q.setFromEuler(_e); _p.set(t.x, t.y, t.z); _s.set(z, z * (t.sy || 1), z); G.im.setMatrixAt(i, _m.compose(_p, _q, _s)); }); G.im.instanceMatrix.needsUpdate = true; }
    L.beam.visible = k < 1; L.beam.children.forEach(b => { b.material.opacity = 0.3 * (1 - k); });
  }
  const at = s => { const x = PLACES[s.place].ox(s) + s.x; return V(x, s.y ? s.y() : S.world.height(x, s.z), s.z); };
  Fd.at = id => { const s = ALL.find(q => q.id === id); return s && at(s); };

  function wake(s) {
    if (Fd.woken(s.id)) return; const L = Fd.live[s.id], p = S.actors.player, c = L.g.position, sv = saved(); sv[s.id] = 1; S.save.put('faded', sv); L.wave = 0;
    p.yaw = Math.atan2(c.x - p.pos.x, c.z - p.pos.z); if (p.state === 'free' && !p.air) { p.state = 'paint'; p.st = p.t; p.k = 0; p.painted = true; }   // the brush, and no ward with it
    S.audio.sfx('ward'); S.audio.sfx('chime'); S.input.rumble(0.35, 180); S.fx.shockwave(c.clone().setY(c.y + 0.08), '#ffe8a8', 4.5, 1.1);
    S.fx.burst(c.clone().setY(c.y + 0.9), ['#ff8ab0', '#ffd45a', '#8ab8ff', '#c89aff', '#8ae0a0'], 46, 3.4, 0.2, { up: 2.4, life: 1.2 });
    p.hp = Math.min(S.T.hearts, p.hp + 1); p.ink = S.T.inkMax; S.ui.wings(); S.ui.toast(s.say);
    const P = PLACES[s.place], n = P.spots.filter(q => Fd.woken(q.id)).length;
    if (n >= P.spots.length) setTimeout(() => { S.ui.area('EVERY COLOUR BACK', P.name); S.story.spark('faded:' + s.place); }, 2600); else setTimeout(() => S.ui.toast('Colour brought back: ' + n + ' of ' + P.spots.length + ' in this place'), 3200);
  }
  let look4 = 0, calm = 0, step = null;   // calm: seconds in this part with nothing being said, so the tip never lands on top of the part's own first lesson
  Fd.tick = function (dt) {
    const p = S.actors.player, St = S.story; if (!p || !S.faded) return;
    if (St.step !== step) { step = St.step; calm = 0; } if (!St.busy) calm += dt;
    look4 -= dt; if (look4 <= 0) { look4 = 0.4;
      for (const s of ALL) { const P = PLACES[s.place], on = P.on(s); let L = Fd.live[s.id]; if (!on) { if (L) L.g.visible = false; const i = St.things.findIndex(t => t.id === 'fd-' + s.id); if (i >= 0) St.things.splice(i, 1); continue; }
        if (!L) { L = Fd.live[s.id] = make(s); L.g.position.copy(at(s)); S.gfx.scene.add(L.g); look(L, Fd.woken(s.id) ? 1 : 0); }
        const d = Math.hypot(L.g.position.x - p.pos.x, L.g.position.z - p.pos.z); L.g.visible = d < 130;
        const fight = !!((s.place === 'vault' && S.vault.sealed) || (s.place === 'roofs' && S.roofs.fight) || (s.place === 'tide' && S.tide.fight)), t = St.things.find(q => q.id === 'fd-' + s.id);
        if (Fd.woken(s.id)) { if (t) St.things.splice(St.things.indexOf(t), 1); continue; }
        if (!t) St.things.push({ id: 'fd-' + s.id, x: L.g.position.x, z: L.g.position.z, r: 2.4, label: 'PAINT the colour back', fn: () => wake(s), hidden: fight }); else t.hidden = fight;
        if (d < 14 && calm > 12 && !fight && !S.save.get().toldFaded && !St.busy) { S.save.put('toldFaded', 1); S.ui.tip('Something here has lost its colour. Where a pale light stands, {paint} can bring it back.', 6000); } } }
    for (const id in Fd.live) { const L = Fd.live[id]; if (!L.g.visible) continue;
      if (L.wave != null) { L.wave += dt / 1.5; look(L, Math.min(1, L.wave)); if (L.wave >= 1) L.wave = null; }
      else if (L.k === 0) { const o = 0.24 + 0.09 * Math.sin((S.now || 0) * 1.6); L.beam.children.forEach(b => { b.material.opacity = o; }); }
      else if (Math.random() < dt * 2.5 && Math.abs(L.g.position.x - p.pos.x) < 20) S.fx.mote(V(L.g.position.x + (Math.random() - 0.5) * 2, L.g.position.y + 0.5 + Math.random() * 1.8, L.g.position.z + (Math.random() - 0.5) * 2), ['#ffc0d8', '#ffe8a8', '#c8d8ff'][Math.floor(Math.random() * 3)], 0.16, 2); }
  };
})(window.SH);
