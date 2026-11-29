'use strict';
// Starhaven (3D): Starhaven itself, the Dusk House's city, the night after the Eclipse unnamed it. Slate houses
// with blue roofs up both sides of the Lamp Road, which climbs to the Lamp Square and the blank wall where the
// first mural will go; towers against the stars; the Dusk palace on its crag above everything. The windows are
// dark, the four lamps are dead, and ash comes down instead of snow. Built when she first arrives (x around SX).
(function (S) {
  const SX = 500, B = { x0: -13, x1: 13, z0: -44, z1: 52 };
  const St = S.star = { SX, built: false, lamps: [], ash: null };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  // the road climbs from the comet's landing (z -40) to the Lamp Square (z 38..50), in long easy slopes
  St.height = function (x, z) {
    const lx = x - SX; if (lx < B.x0 - 3 || lx > B.x1 + 3 || z < B.z0 - 3 || z > B.z1 + 3) return -12;
    const k = S.clamp((z + 34) / 70, 0, 1); return S.smooth(k) * 8;
  };
  St.bounds = B;
  St.LAMPS = [[-3.4, -20], [3.4, -2], [-3.4, 16], [3.4, 32]];
  St.WALL = { x: SX, z: 50.2 };

  St.build = function () {
    if (St.built) return; St.built = true; const scene = S.gfx.scene, W = S.world, H = St.height;
    const put = (o, lx, z, r) => { o.position.set(SX + lx, H(SX + lx, z), z); if (r) o.rotation.y = r; scene.add(o); return o; };
    // the ground: cobbles down the middle of the road, dark slate pavements, the square paved in a circle
    { const geo = new THREE.PlaneGeometry(40, 110, 60, 160); geo.rotateX(-Math.PI / 2); geo.translate(SX, 0, 4);
      const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), cob = new THREE.Color('#6a6a8a'), cobD = new THREE.Color('#4a4a68'), slate = new THREE.Color('#3a3a54'), sq = new THREE.Color('#7a7898');
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), lx = x - SX; pos.setY(i, H(x, z) - 0.01);
        if (z > 37) { c.copy(sq); if (Math.abs(Math.hypot(lx, z - 44) - 5) < 0.3) c.set('#a8a0c8'); }
        else if (Math.abs(lx) < 3) { c.copy(cob).lerp(cobD, (Math.floor(x * 2.2) + Math.floor(z * 2.2)) % 2 ? 0.6 : 0); } else c.copy(slate);
        c.multiplyScalar(0.92 + S.noise2(x * 0.6, z * 0.6) * 0.16); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const g = new THREE.Mesh(geo, S.gfx.mat('#ffffff', { vc: true })); g.receiveShadow = true; scene.add(g); }
    // houses up both sides of the road, gable-on, their windows dark
    const pal = [['#5a5a7a', '#2a3a6a'], ['#6a6688', '#3a2a5a'], ['#4e5272', '#24365e'], ['#62607e', '#2e2a54']];
    for (let i = 0; i < 12; i++) for (const sd of [-1, 1]) {
      const z = -36 + i * 6.6, lx = sd * 8.2; if (z > 36) continue; const [wall, roof] = pal[(i + (sd > 0 ? 1 : 0)) % 4];
      const h = put(S.props.cottage({ w: 5.2, d: 6, h: 3.4 + (i % 3) * 0.6, rh: 2.6, wall, roof, dark: true, smoke: false }), lx, z, sd > 0 ? -Math.PI / 2 : Math.PI / 2);
      W.box(SX + lx, z, 3.3, 2.9, 0, 7);
    }
    // the Lamp Square: the blank wall for the mural, two benches, and the steps up to the palace road
    { const g = new THREE.Group(); put(g, 0, St.WALL.z, 0);
      const w = M(new THREE.BoxGeometry(14, 6.5, 0.8), '#c8c0d8'); w.position.y = 3.25; g.add(w);
      const cap = M(new THREE.BoxGeometry(14.4, 0.3, 1.1), '#8a84a8'); cap.position.y = 6.6; g.add(cap);
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#d8d0e4'; x.fillRect(0, 0, 512, 256);
      for (let k = 0; k < 40; k++) { x.fillStyle = 'rgba(80,70,110,' + (0.05 + (k % 4) * 0.03) + ')'; x.fillRect((k * 97) % 512, (k * 53) % 256, 30 + (k % 5) * 20, 8); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; St.mural = { ctx: x, tex, canvas: c };
      const face = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.6), new THREE.MeshToonMaterial({ map: tex, gradientMap: S.gfx.gmap })); face.position.set(0, 3.2, -0.41); face.rotation.y = Math.PI; g.add(face);
      W.box(SX, St.WALL.z, 7.2, 0.6, 0, 7); }
    for (const sd of [-1, 1]) { const b = new THREE.Group(); put(b, sd * 6, 42, sd * Math.PI / 2);
      const s = M(new THREE.BoxGeometry(2.2, 0.12, 0.5), '#4a4a68'); s.position.y = 0.5; b.add(s); for (const k of [-0.9, 0.9]) { const l = M(new THREE.BoxGeometry(0.12, 0.5, 0.45), '#2a2a40', { ink: false }); l.position.set(k, 0.25, 0); b.add(l); }
      W.box(SX + sd * 6, 42, 0.3, 1.1, 0, 0.8); }
    // walls closing the square's sides, so the city ends where the street does
    for (const sd of [-1, 1]) { const w = M(new THREE.BoxGeometry(0.8, 5, 14), '#4e4e6c'); w.position.set(SX + sd * 12.6, H(SX, 44) + 2.5, 44); scene.add(w); W.box(SX + sd * 12.6, 44, 0.4, 7, 0, 6); }
    // Mirelle's four lamps: tall iron posts with glass heads, dead
    for (const [lx, z] of St.LAMPS) {
      const g = new THREE.Group(); put(g, lx, z);
      const post = M(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 7), '#2a2838'); post.position.y = 1.8; g.add(post);
      const arm = M(new THREE.BoxGeometry(0.06, 0.06, 0.9), '#2a2838', { ink: false }); arm.position.set(0, 3.55, Math.sign(-lx) * 0.0); g.add(arm);
      const glass = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), S.gfx.mat('#3a3858', { flat: true })); glass.position.y = 3.95; glass.scale.y = 1.3; g.add(glass); S.gfx.ink(glass, 0.8);
      const capm = M(new THREE.ConeGeometry(0.36, 0.3, 6), '#2a2838'); capm.position.y = 4.45; g.add(capm);
      const glow = S.gfx.glowSprite('#ffd890', 5, 0); glow.position.y = 3.95; g.add(glow);
      W.circle(SX + lx, z, 0.2, 3.5);
      St.lamps.push({ g, glass, glow, lx, z, x: SX + lx, lit: false });
    }
    // the city beyond: towers against the stars, and the Dusk palace on its crag
    for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, x = SX + sd * (18 + S.rnd(i * 3) * 30), z = -30 + S.rnd(i * 7) * 90, h = 8 + S.rnd(i * 5) * 16, r = 1.2 + S.rnd(i) * 1.6;
      const t = M(new THREE.CylinderGeometry(r, r * 1.1, h, 8), '#2a2a46', { ink: false }); t.position.set(x, H(SX, z) - 4 + h / 2, z); scene.add(t);
      const roof = M(new THREE.ConeGeometry(r * 1.3, r * 2.2, 8), '#1e2a52', { ink: false }); roof.position.set(x, t.position.y + h / 2 + r * 1.1, z); scene.add(roof);
      if (i % 3 === 0) { const w = S.gfx.glowSprite('#8a9aff', 1.2, 0.5); w.position.set(x, t.position.y + h * 0.3, z); scene.add(w); } }
    { const crag = M(new THREE.ConeGeometry(18, 30, 9), '#1a1a30', { flat: true, ink: false }); crag.position.set(SX + 4, 2, 110); scene.add(crag);
      for (const [dx, h, r] of [[0, 26, 3], [-6, 18, 2], [6, 20, 2.2], [-2, 34, 1.6]]) { const t = M(new THREE.CylinderGeometry(r, r * 1.15, h, 9), '#24244a', { ink: false }); t.position.set(SX + 4 + dx, 14 + h / 2, 108); scene.add(t);
        const rf = M(new THREE.ConeGeometry(r * 1.4, r * 3, 9), '#3a3a8a', { ink: false }); rf.position.set(SX + 4 + dx, 14 + h + r * 1.5, 108); scene.add(rf); }
      const star = S.gfx.glowSprite('#c8b8ff', 10, 0.5); star.position.set(SX + 2, 52, 108); scene.add(star); St.palaceStar = star; }
    // ash, falling
    { const n = 500, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = SX + (Math.random() - 0.5) * 40; p[i * 3 + 1] = Math.random() * 18; p[i * 3 + 2] = (Math.random() - 0.5) * 60; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); St.ash = new THREE.Points(g, new THREE.PointsMaterial({ color: '#a8a4b8', size: 0.08, transparent: true, opacity: 0.8, depthWrite: false })); St.ash.frustumCulled = false; scene.add(St.ash); }
  };
  // a lamp coming alight: the glass warms to gold, light spills, and the nearest windows answer
  St.light = function (lamp) {
    if (lamp.lit) return; lamp.lit = true; lamp.glass.material = S.gfx.glow('#ffd890'); lamp.glow.material.opacity = 0.85; lamp.t = 0;
    S.fx.burst(V(lamp.x, lamp.g.position.y + 3.95, lamp.z), ['#ffd890', '#fff4dc', '#c8a8ff'], 18, 2.5, 0.25, { life: 0.8 }); S.audio.sfx('chime');
  };
  St.tick = function (dt, t) {
    if (!St.built) return;
    if (St.ash) { const a = St.ash.geometry.attributes.position.array, c = S.gfx.camera.position;
      for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * (0.35 + (i % 5) * 0.05); a[i] += Math.sin(t * 0.5 + i) * dt * 0.2; if (a[i + 1] < c.y - 6) { a[i + 1] = c.y + 12; a[i] = c.x + (Math.random() - 0.5) * 40; a[i + 2] = c.z + (Math.random() - 0.5) * 50; } }
      St.ash.geometry.attributes.position.needsUpdate = true; }
    for (const l of St.lamps) if (l.lit) l.glow.scale.setScalar(5 + Math.sin(t * 2 + l.z) * 0.3);
  };
})(window.SH);
