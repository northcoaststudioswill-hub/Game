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
  St.ROOF = { x0: -12.4, x1: -6.6, z0: 38.6, z1: 49.6, y: 0 };
  St.onRoof = (x, z) => { const r = St.ROOF, lx = x - SX; return lx > r.x0 + 0.3 && lx < r.x1 - 0.3 && z > r.z0 + 0.3 && z < r.z1 - 0.3; };
  St.height = function (x, z) {
    const lx = x - SX; if (St.roofOn && St.onRoof(x, z)) return St.ROOF.y; if (S.low && S.low.open) { const h = S.low.height(lx, z); if (h != null) return h; }   /* the Low Town, east of the road's foot */ if (lx < B.x0 - 3 || lx > B.x1 + 3 || z < B.z0 - 3 || z > B.z1 + 3) return -12;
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
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const g = new THREE.Mesh(geo, S.gfx.texMat('#ffffff', 'cobble', 14, 40, { vc: true })); g.receiveShadow = true; scene.add(g); }
    // Dusk townhouses up both sides of the road: tall and narrow, slate, gable-on to the street, arched windows and
    // doors, iron balconies, a silver star on every gable. All of them merged by material into a few meshes.
    const batch = new Batch(), pal = [['#5c5a7e', '#2c3a72'], ['#6a6690', '#3c2c66'], ['#50547a', '#263a6a'], ['#666284', '#30305e']];
    St.houses = [];
    for (let i = 0; i < 11; i++) for (const sd of [-1, 1]) {
      const z = -35 + i * 6.7, lx = sd * 8.4; if (z > 34) continue;
      const [wall, roof] = pal[(i * 3 + (sd > 0 ? 1 : 0)) % 4], floors = 2 + ((i + (sd > 0 ? 1 : 0)) % 3 === 0 ? 1 : 0), y = H(SX + lx, z);
      const m = new THREE.Matrix4().compose(V(SX + lx, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), sd > 0 ? -Math.PI / 2 : Math.PI / 2), V(1, 1, 1));
      townhouse(batch, m, { w: 5.9, d: 6, floors, wall, roof, lamp: nearestLamp(z), seed: i * 2 + (sd > 0 ? 1 : 0), banner: (i + (sd > 0 ? 1 : 0)) % 3 === 1, flank: i === 10 ? sd : i === 0 ? -sd : 0 });
      W.box(SX + lx, z, 3.2, 3.1, 0, 9); St.houses.push({ x: SX + lx, z, sd, y, floors });
    }
    batch.flush(scene);
    St.windowMeshes = batch.windows;
    // the Dusk House's banners on the house fronts, violet and silver, their stars gone grey where the names were taken
    const bannerTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 160; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#7a62b8'); gr.addColorStop(1, '#4e3c88'); g.fillStyle = gr; g.fillRect(0, 0, 64, 160);
      g.fillStyle = '#c8c4dc'; g.fillRect(0, 0, 64, 6); g.fillRect(4, 8, 2, 140); g.fillRect(58, 8, 2, 140);
      g.fillStyle = '#9a96b0'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 7 : 16; g.lineTo(32 + Math.cos(a) * r, 62 + Math.sin(a) * r); } g.fill();
      g.fillStyle = 'rgba(160,156,180,0.35)'; for (let i = 0; i < 6; i++) g.fillRect(14 + i * 6, 96 + (i % 2) * 6, 3, 30);   // where the name was stitched, picked out
      g.fillStyle = '#2e2452'; g.beginPath(); g.moveTo(0, 150); g.lineTo(32, 160); g.lineTo(64, 150); g.lineTo(64, 160); g.lineTo(0, 160); g.fill();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    St.banners = [];
    for (const bm of St.bannerSpots || []) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.2), new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 }));
      const hold = new THREE.Group(); hold.applyMatrix4(bm); scene.add(hold); p.position.y = -1.6; hold.add(p);
      const rod = M(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 5), '#c8c4dc', { ink: false }); rod.rotation.z = Math.PI / 2; hold.add(rod); St.banners.push(hold); hold.userData.lamp = nearestLamp(hold.position.z); }
    // pennants strung across the road, high up
    { const flags = []; for (const z of [-14, 8, 26]) { const y = H(SX, z) + 7.2, n = 14; const pts = [];
        for (let k = 0; k <= n; k++) { const u = k / n, x = SX - 5.6 + u * 11.2, yy = y - Math.sin(u * Math.PI) * 0.8; pts.push(V(x, yy, z)); if (k > 0 && k < n) flags.push({ x, y: yy - 0.45, z, sy: 1, c: k % 2 ? '#4a3a7a' : '#c8c4dc' }); }
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#22202e' }))); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([-0.18, 0.45, 0, 0.18, 0.45, 0, 0, -0.5, 0], 3)); fg.computeVertexNormals();
      S.decor.inst(fg, '#ffffff', flags, { ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }) }); }
    // chalk on a door: someone trying names, one after another
    { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#e8e4f4'; g.font = 'bold 15px Georgia, serif'; ['TESSA?', 'THEA?', 'TAMSIN', 'T...?'].forEach((s, i) => g.fillText(s, 10 + (i % 2) * 14, 24 + i * 26)); g.strokeStyle = '#e8e4f4'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, 48); g.lineTo(70, 40); g.stroke();
      const t = new THREE.CanvasTexture(c); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: t, transparent: true })); const hz = -35 + 3 * 6.7;
      p.position.set(SX - 8.4 + 3.06, H(SX - 8.4, hz) + 1.3, hz); p.rotation.y = Math.PI / 2; scene.add(p); St.chalkZ = hz; }
    // cats, who still know their names (they never told anyone)
    St.cats = [];
    for (const [lx, z, y, r, col] of [[-5.2, -27.4, 0.2, 1.2, '#2a2a3a'], [5.3, -6.5, 0.2, -1.6, '#e8e0d0'], [-6.1, 42.6, 0.62, 0.4, '#d88a3a'], [5.4, 22.4, 0.2, -2.0, '#5a5a70'], [-11.8, 47, 5.05, 1.6, '#2a2a3a']]) {
      const g = cat(col); g.position.set(SX + lx, H(SX + lx, z) + y, z); g.rotation.y = r; scene.add(g); St.cats.push({ g, x: SX + lx, z, ph: z, col }); }
    // the Lamp Square: the blank wall for the mural, two benches, and the steps up to the palace road
    { const g = new THREE.Group(); put(g, 0, St.WALL.z, 0);
      const w = M(new THREE.BoxGeometry(14, 6.5, 0.8), '#c8c0d8'); w.position.y = 3.25; g.add(w);
      const cap = M(new THREE.BoxGeometry(14.4, 0.3, 1.1), '#8a84a8'); cap.position.y = 6.6; g.add(cap);
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#d8d0e4'; x.fillRect(0, 0, 512, 256);
      for (let k = 0; k < 40; k++) { x.fillStyle = 'rgba(80,70,110,' + (0.05 + (k % 4) * 0.03) + ')'; x.fillRect((k * 97) % 512, (k * 53) % 256, 30 + (k % 5) * 20, 8); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; St.mural = { ctx: x, tex, canvas: c };
      const face = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.6), new THREE.MeshToonMaterial({ map: tex, gradientMap: S.gfx.gmap })); face.position.set(0, 3.2, -0.41); face.rotation.y = Math.PI; g.add(face);
      W.box(SX, St.WALL.z, 7.2, 0.6, 0, 7);
      for (const sd of [-1, 1]) { const fw = new THREE.Mesh(new THREE.BoxGeometry(6.2, 5, 0.8), S.gfx.texMat('#5e5878', 'stone', 3, 2)); fw.castShadow = true; S.gfx.ink(fw, 0.8); fw.position.set(SX + sd * 10.1, H(SX + sd * 10.1, St.WALL.z) + 2.5, St.WALL.z + 0.2); scene.add(fw);   // the square closed either side of the mural wall
        const fc = M(new THREE.BoxGeometry(6.3, 0.25, 1.0), '#8a84a8', { ink: false }); fc.position.set(fw.position.x, fw.position.y + 2.6, fw.position.z); scene.add(fc); W.box(SX + sd * 10.1, St.WALL.z + 0.2, 3.1, 0.4, 0, 5); } }
    for (const sd of [-1, 1]) { const b = new THREE.Group(); put(b, sd * 6, 42, sd * Math.PI / 2);
      const s = M(new THREE.BoxGeometry(2.2, 0.12, 0.5), '#4a4a68'); s.position.y = 0.5; b.add(s); for (const k of [-0.9, 0.9]) { const l = M(new THREE.BoxGeometry(0.12, 0.5, 0.45), '#2a2a40', { ink: false }); l.position.set(k, 0.25, 0); b.add(l); }
      W.box(SX + sd * 6, 42, 0.3, 1.1, 0, 0.8); }
    // walls closing the square's sides, so the city ends where the street does
    { const sm = S.gfx.texMat('#6a6078', 'stone', 2, 1), z0 = B.z0 - 0.3, z1 = -38.1, lx = B.x0 - 0.3;   // a parapet at the road's south-west corner, where the cobbles end at the drop
      const pw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, z1 - z0), sm); pw.castShadow = true; S.gfx.ink(pw, 0.7); pw.position.set(SX + lx, H(SX + lx + 1, (z0 + z1) / 2) + 0.4, (z0 + z1) / 2); scene.add(pw);
      const cap = M(new THREE.BoxGeometry(0.62, 0.1, z1 - z0 + 0.1), '#8a8098', { ink: false }); cap.position.set(SX + lx, pw.position.y + 0.55, (z0 + z1) / 2); scene.add(cap);
      const pw2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.0, 0.5), sm); S.gfx.ink(pw2, 0.7); pw2.position.set(SX + B.x0 + 2.3, H(SX + B.x0 + 2.3, B.z0) + 0.4, B.z0 - 0.3); scene.add(pw2);
      const cap2 = M(new THREE.BoxGeometry(5.3, 0.1, 0.62), '#8a8098', { ink: false }); cap2.position.set(pw2.position.x, pw2.position.y + 0.55, pw2.position.z); scene.add(cap2); }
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
    { const T = S.town, gy = (x, z) => { const lx = Math.abs(x - SX), d = Math.max(0, lx - 14, -45 - z, z - 53); return d < 0.5 ? H(SX, S.clamp(z, -46, 54)) - 0.3 : H(SX, S.clamp(z, -46, 54)) - 0.15 + (S.noise2(x * 0.04, z * 0.04) - 0.5) * Math.min(3, d * 0.15) - Math.min(7, Math.max(0, lx - 22) * 0.07); }, X = SX, east = x => x > X;
      // the Low Town lies east of the road's foot, on its own ground: this side of the city stands there only until it is opened
      const pal = ['#5c5a7e', '#6a6690', '#50547a', '#666284'], far = (x, z) => Math.abs(x - X) > 46 || z > 84 || z < -72, side = (w, x0, x1, z0, z1, seed) => { const hs = T.rows(x0, x1, z0, z1, { y: gy, step: 9.4, street: 18, seed, pal, far, lit: 0.4, keep: (x, z) => !(Math.abs(x - X) < 18.5 && z > -52 && z < 60) && !(Math.abs(x - X - 4) < 26 && z > 88) }); return T.houses(hs, { seed, glow: ['#ffcf8a', '#ffc070', '#ffe0a8'] }); };
      T.land(X - 64, 10, gy, 100, 200, { a: '#4e4e70', b: '#38385a' }); T.land(X, 85, gy, 36, 64, { a: '#4e4e70', b: '#38385a' }); T.land(X + 64, 42, gy, 100, 136, { a: '#4e4e70', b: '#38385a' }); const foot = T.land(X, -71, gy, 36, 52, { a: '#4e4e70', b: '#38385a' }), e2 = T.land(X + 64, -58, gy, 100, 64, { a: '#4e4e70', b: '#38385a' });
      St.far = [side('w', X - 88, X - 12, -82, 84, 21), side('e', X + 20, X + 88, -18, 84, 33)]; const low = side('se', X - 4, X + 88, -82, -26, 45); St.far.push(low); St.farLow = [e2, ...low.meshes, low.windows]; for (const f of St.far) f.lit(false);
      St.farLit = () => { const on = St.lamps.filter(l => l.lit).length >= 2; for (const f of St.far) f.lit(on); if (S.low && S.low.open) for (const m of St.farLow) if (m) m.visible = false; }; }
    { const crag = M(new THREE.ConeGeometry(18, 30, 9), '#1a1a30', { flat: true, ink: false }); crag.position.set(SX + 4, 2, 110); scene.add(crag);
      for (const [dx, h, r] of [[0, 26, 3], [-6, 18, 2], [6, 20, 2.2], [-2, 34, 1.6]]) { const t = M(new THREE.CylinderGeometry(r, r * 1.15, h, 9), '#24244a', { ink: false }); t.position.set(SX + 4 + dx, 14 + h / 2, 108); scene.add(t);
        const rf = M(new THREE.ConeGeometry(r * 1.4, r * 3, 9), '#3a3a8a', { ink: false }); rf.position.set(SX + 4 + dx, 14 + h + r * 1.5, 108); scene.add(rf); }
      const star = S.gfx.glowSprite('#c8b8ff', 10, 0.5); star.position.set(SX + 2, 52, 108); scene.add(star); St.palaceStar = star; }
    // washing strung high across the road between upper windows, stiff with cold; and a cart by the square
    { const cols = ['#e8e0d0', '#6a8ad8', '#c86a7a', '#d8c8a0', '#8aa8c8']; const cl = [];
      for (const z of [-24, -4.5, 18.5]) { const y = H(SX, z) + 5.6, pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(V(SX - 5.3 + u * 10.6, y - Math.sin(u * Math.PI) * 0.6, z)); }
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2a2838' })));
        for (let k = 1; k < 10; k += 2) { const p = pts[k]; cl.push({ x: p.x, y: p.y - 0.35, z, sx: 1, sy: 1, c: cols[(((k + Math.round(z)) % 5) + 5) % 5] }); } }
      S.decor.inst(new THREE.BoxGeometry(0.6, 0.65, 0.04), '#ffffff', cl, { ink: false, cast: false, mat: new THREE.MeshLambertMaterial({ color: '#ffffff' }) }); }
    { const g = new THREE.Group(), x = SX + 5.4, z = 30; g.position.set(x, H(x, z), z); g.rotation.y = 0.4; scene.add(g);
      const bed = M(new THREE.BoxGeometry(1.4, 0.4, 2.2), '#5a4a5a'); bed.position.y = 0.6; g.add(bed);
      for (const sd of [-1, 1]) { const w = M(new THREE.TorusGeometry(0.4, 0.06, 6, 14), '#2a2838'); w.position.set(sd * 0.75, 0.4, 0.4); w.rotation.y = Math.PI / 2; g.add(w); }
      for (let i = 0; i < 3; i++) { const sack = M(new THREE.SphereGeometry(0.28, 8, 6), '#a8988a'); sack.scale.y = 0.75; sack.position.set(-0.3 + i * 0.3, 0.95, -0.4 + (i % 2) * 0.5); g.add(sack); }
      S.world.circle(x, z, 1.3, 1.5); }
    // a street sign at the foot of the road, and pots by the doors, with nothing in them yet but stems
    { const g = new THREE.Group(); g.position.set(SX + 4.2, H(SX + 4.2, -38), -38); scene.add(g);
      const post = M(new THREE.CylinderGeometry(0.06, 0.08, 2.6, 6), '#2a2838'); post.position.y = 1.3; g.add(post);
      const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#2e2a52'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#c8c4dc'; x.lineWidth = 4; x.strokeRect(4, 4, 248, 56);
      x.fillStyle = '#e8e4f4'; x.font = 'bold 26px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE LAMP ROAD', 128, 34);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; for (const sd of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.36), new THREE.MeshBasicMaterial({ map: t })); p.position.set(0, 2.3, sd * 0.02); if (sd < 0) p.rotation.y = Math.PI; g.add(p); }
      S.world.circle(SX + 4.2, -38, 0.15, 2.6);
      const pots = []; for (const h of St.houses) { const fx = h.sd > 0 ? -1 : 1, front = h.x + fx * 3.3; pots.push({ x: front + fx * 0.3, y: h.y + 0.25, z: h.z + 1.1 }, { x: front + fx * 0.3, y: h.y + 0.25, z: h.z - 1.1 }); }
      S.decor.inst(new THREE.LatheGeometry([[0, -0.25], [0.16, -0.25], [0.21, 0.1], [0.25, 0.12], [0.25, 0.25], [0.2, 0.25], [0.19, 0.18], [0, 0.18]].map(q => new THREE.Vector2(q[0], q[1])), 7), '#7a5a62', pots); St.pots = pots; }
    // the moon: huge and pale over the palace, with a ring of cold light
    { const m = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: '#e8e8ff', fog: false })); m.position.set(SX - 30, 70, 160); m.lookAt(SX, 10, 0); scene.add(m);
      const mh = S.gfx.glowSprite('#b8c0ff', 60, 0.5); mh.position.copy(m.position); scene.add(mh);
      for (let i = 0; i < 5; i++) { const cr = new THREE.Mesh(new THREE.CircleGeometry(0.8 + i * 0.5, 16), new THREE.MeshBasicMaterial({ color: '#c8c8e8', fog: false })); cr.position.copy(m.position).add(V(-3 + i * 1.7, 2 - (i % 3) * 2.2, 0.1)); cr.lookAt(SX, 10, 0); scene.add(cr); } }
    // chimney smoke from a few houses (someone is keeping warm, names or not), and the baker's door spilling warm light
    St.smokes = [];
    for (const h of St.houses.filter((q, i) => i % 5 === 2)) { const sm = S.props.smoke(); sm.position.set(h.x + h.sd * -0.2, h.y + h.floors * 2.7 + 0.6 + 4.2, h.z + 1.2); scene.add(sm); St.smokes.push(sm); }
    { const bx = SX - 4.8, bz = 4.2; const g = S.gfx.glowSprite('#ffb860', 4, 0.6); g.position.set(bx - 0.4, H(bx, bz) + 1.1, bz); scene.add(g);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.9), S.gfx.glow('#ffcf8a')); door.position.set(SX - 8.4 + 3.06, H(SX - 8.4, bz) + 0.95, bz); door.rotation.y = Math.PI / 2; scene.add(door);
      for (let i = 0; i < 3; i++) { const lf = M(new THREE.CapsuleGeometry(0.11, 0.22, 3, 8), '#c88a4a', { inkW: 0.5 }); lf.rotation.z = Math.PI / 2; lf.position.set(SX - 5.3, H(SX - 5.3, bz) + 0.92, bz - 0.9 + i * 0.3); scene.add(lf); }
      const tb = M(new THREE.BoxGeometry(0.7, 0.08, 1.2), '#7a5a3a'); tb.position.set(SX - 5.3, H(SX - 5.3, bz) + 0.8, bz - 0.6); scene.add(tb); }
    // doorstep life: dead flower boxes under windows, crates, a barrel or two
    { const D = S.decor, boxes = [], dead = [], crates = [];
      for (const h of St.houses) { const fx = h.sd > 0 ? -1 : 1, front = h.x + fx * 3.12;
        if ((h.z * 7) % 3 < 1.2) { boxes.push({ x: front + fx * 0.15, y: h.y + 3.0, z: h.z - 1.8, sx: 1, sy: 1, sz: 1 }); (St.boxSpots = St.boxSpots || []).push({ x: front + fx * 0.15, y: h.y + 3.3, z: h.z - 1.8, lamp: nearestLamp(h.z) }); for (let k = 0; k < 4; k++) dead.push({ x: front + fx * 0.15, y: h.y + 3.25, z: h.z - 2.1 + k * 0.2, rz: (k - 1.5) * 0.3, s: 1 }); }
        if ((h.z * 13) % 4 < 1.1) crates.push({ x: front + fx * 0.9, y: h.y + 0.35, z: h.z + 1.9, ry: h.z }); }
      S.decor.inst(new THREE.BoxGeometry(0.3, 0.25, 0.9), '#4a3a3a', boxes);
      S.decor.inst(new THREE.CylinderGeometry(0.01, 0.02, 0.4, 3), '#6a5a5a', dead, { ink: false, cast: false });
      S.decor.inst(D.crateGeo(), '#ffffff', crates, { mat: D.tinted('#8a6a58'), inkW: 0.7 }); }
    dressSquare();
    S.sky.buildStar();
    // ash, falling
    { const n = 500, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = SX + (Math.random() - 0.5) * 40; p[i * 3 + 1] = Math.random() * 18; p[i * 3 + 2] = (Math.random() - 0.5) * 60; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); St.ash = new THREE.Points(g, new THREE.PointsMaterial({ color: '#a8a4b8', size: 0.08, transparent: true, opacity: 0.8, depthWrite: false })); St.ash.frustumCulled = false; scene.add(St.ash); }
  };
  // ---- the Lamp Square, closed round as a square is: arches and pilasters along the bare walls, ivy, stone tubs with
  // clipped trees, and the House's star laid in the paving where everybody crosses it
  function dressSquare() {
    const P = S.decor.painter(), y = St.height(SX, 44), W = S.world, st = '#7a7698', dk = '#3a3856', lt = '#a8a2c4', R = S.rnd;
    for (const sd of [1, -1]) { P.at(SX + sd * 12.2, y, 44, -sd * Math.PI / 2); const niche = sd > 0 ? [-4.85, 4.85] : [-4.85, 0, 4.85];   // two walls, facing: one has the way through to the Ring in the middle of it. From here x runs along the wall, z comes out of it
    P.box(st, 14, 0.5, 0.2, 0, 0.25, 0.08); P.box(lt, 14.2, 0.24, 1.1, 0, 5.1, -0.3); P.box(st, 14, 0.18, 0.24, 0, 4.4, 0.06);
    for (const x of [-6.7, -3.0, 3.0, 6.7]) { P.box(st, 0.62, 4.4, 0.26, x, 2.2, 0.1); P.box(lt, 0.8, 0.22, 0.4, x, 4.4, 0.12); P.box(lt, 0.8, 0.3, 0.4, x, 0.5, 0.12); P.add(new THREE.OctahedronGeometry(0.24, 0), '#d8d4f0', x, 5.56, -0.3, { sy: 1.5 }); }
    for (const x of niche) { P.box(dk, 1.9, 2.1, 0.06, x, 1.65, 0.02); P.add(new THREE.CircleGeometry(0.95, 14, 0, Math.PI), dk, x, 2.7, 0.052); P.arch(lt, 1.04, 0.11, 0.26, x, 2.7, 0.06); for (const s of [-1, 1]) P.box(lt, 0.22, 2.1, 0.26, x + s * 1.04, 1.65, 0.06); P.box(lt, 2.5, 0.16, 0.42, x, 0.62, 0.14);
      P.add(new THREE.OctahedronGeometry(0.3, 0), '#c8c4e8', x, 2.75, 0.12, { sy: 1.3, sz: 0.35 }); for (const a of [-0.7, 0.7]) P.add(new THREE.OctahedronGeometry(0.13, 0), '#8a86b0', x + a * 0.85, 2.5 - Math.abs(a) * 0.1, 0.1, { sz: 0.4 }); }   // a niche with a star carved in it
    for (const x of niche) for (let k = 0; k < 5; k++) { const cx = x - 0.7 + k * 0.35, h = 0.1 + R(k + x) * 0.16; P.cyl('#f4ecdc', 0.035, 0.04, h, 6, cx, 0.7 + h / 2, 0.2); } }   // candle ends along its shelf: someone still comes
    // the walls either side of the mural: pilasters, a panel, and the same coping
    for (const sd of [-1, 1]) { P.at(SX + sd * 10.1, y, St.WALL.z - 0.2, Math.PI); P.box(st, 6.2, 0.5, 0.2, 0, 0.25, 0.08); P.box(st, 6.2, 0.16, 0.2, 0, 4.4, 0.06); for (const x of [-2.75, 0, 2.75]) { P.box(st, 0.5, 4.4, 0.24, x, 2.2, 0.08); P.box(lt, 0.66, 0.2, 0.34, x, 4.4, 0.1); } for (const x of [-1.38, 1.38]) { P.arch(lt, 0.74, 0.08, 0.2, x, 2.9, 0.02); for (const s of [-1, 1]) P.box(lt, 0.16, 2.3, 0.2, x + s * 0.74, 1.75, 0.02); P.box(dk, 1.3, 2.3, 0.03, x, 1.75, 0); P.add(new THREE.CircleGeometry(0.68, 12, 0, Math.PI), dk, x, 2.9, 0.016); } }
    // the tubs
    for (const [lx, z] of [[11.35, 38.4], [11.35, 49.2], [7.75, 49.25], [-5.95, 49.25]]) { P.at(SX + lx, y, z, R(z + lx) * 6); P.cyl(st, 0.5, 0.4, 0.55, 8, 0, 0.28, 0); P.cyl(lt, 0.56, 0.54, 0.12, 8, 0, 0.58, 0); P.cyl('#3a2c30', 0.46, 0.46, 0.04, 8, 0, 0.65, 0); P.cyl('#4a3436', 0.05, 0.07, 0.9, 5, 0, 1.05, 0); P.ball('#3f6e62', 0.56, 0, 1.75, 0); P.ball('#4c8068', 0.4, 0, 2.4, 0, { ry: 1 }); P.ball('#5a9270', 0.22, 0, 2.86, 0, { ry: 2 }); W.circle(SX + lx, z, 0.55, 2.5); }
    // the benches: backs, arms, and iron feet instead of a plank on two blocks
    for (const sd of [-1, 1]) { P.at(SX + sd * 6, y, 42, sd * Math.PI / 2); for (const v of [0.72, 0.92]) P.box('#5a4a5e', 2.2, 0.14, 0.05, 0, v, 0.26, { rx: 0.12 }); for (const x of [-0.95, 0.95]) { P.box('#2a2a40', 0.07, 1.0, 0.07, x, 0.5, 0.27); P.box('#2a2a40', 0.07, 0.06, 0.5, x, 0.74, 0.02); P.box('#2a2a40', 0.07, 0.3, 0.06, x, 0.6, -0.2); } }
    P.done();
    // the star in the paving: the Dusk House's, eight points and the thin moon, in pale and dark stone, worn by feet
    { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.stroke(); };
      g.fillStyle = '#55527a'; g.beginPath(); g.arc(0, 0, 250, 0, 6.3); g.fill(); ring(244, 10, '#a29cc0'); ring(206, 5, '#8a84ac');
      for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832; g.fillStyle = i % 2 ? '#7a759c' : '#a8a2c2'; g.beginPath(); g.moveTo(Math.sin(a) * 212, Math.cos(a) * 212); g.lineTo(Math.sin(a + 0.09) * 225, Math.cos(a + 0.09) * 225); g.lineTo(Math.sin(a) * 238, Math.cos(a) * 238); g.lineTo(Math.sin(a - 0.09) * 225, Math.cos(a - 0.09) * 225); g.fill(); }
      const point = (a, l, w, l1, l2) => { for (const s of [-1, 1]) { g.fillStyle = s < 0 ? l1 : l2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a + s * w) * l * 0.36, Math.cos(a + s * w) * l * 0.36); g.lineTo(Math.sin(a) * l, Math.cos(a) * l); g.fill(); } };
      for (let i = 0; i < 8; i++) point(i / 8 * 6.2832 + 0.3927, 150, 0.38, '#8d87b2', '#6d6894'); for (let i = 0; i < 8; i++) point(i / 8 * 6.2832, i % 2 ? 168 : 202, 0.36, '#cfc9e2', '#9b95ba');
      g.fillStyle = '#46436a'; g.beginPath(); g.arc(0, 0, 48, 0, 6.3); g.fill(); ring(48, 5, '#cfc9e2'); g.fillStyle = '#e6dcb8'; g.beginPath(); g.arc(0, 0, 33, 0, 6.3); g.fill(); g.fillStyle = '#46436a'; g.beginPath(); g.arc(13, -6, 28, 0, 6.3); g.fill();
      g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 260; i++) { g.strokeStyle = 'rgba(40,36,66,' + (0.1 + R(i) * 0.2) + ')'; g.lineWidth = 1 + R(i * 3); const a = R(i * 7) * 6.28, r = R(i * 11) * 250, x = Math.cos(a) * r, z = Math.sin(a) * r, q = R(i * 5) * 6.28; g.beginPath(); g.moveTo(x, z); g.lineTo(x + Math.cos(q) * 20, z + Math.sin(q) * 20); g.stroke(); }   // cracks, and the joints between the stones
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshToonMaterial({ map: t, gradientMap: S.gfx.gmap, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(SX, y + 0.004, 44); m.receiveShadow = true; S.gfx.scene.add(m); }
    // ivy, where the walls are oldest
    const iv = (lx, z, face, w, h, seed) => ({ x: SX + lx, y: St.height(SX + lx, z), z, face, w, h, seed });
    S.decor.ivy([iv(12.15, 38.6, -Math.PI / 2, 2.2, 4.6, 1), iv(12.15, 47.1, -Math.PI / 2, 1.6, 3.6, 2), iv(11.4, 49.95, Math.PI, 2.4, 4.4, 3), iv(8.4, 35.06, 0, 2.6, 5.4, 4), iv(-7.6, 35.06, 0, 2.2, 5.8, 5), iv(-5.35, -38.3, Math.PI / 2, 0.5, 3, 6), iv(5.35, -31.7, -Math.PI / 2, 1.2, 5, 7), iv(-5.35, 8.5, Math.PI / 2, 1.1, 5.2, 8), iv(5.35, 15.2, -Math.PI / 2, 1.2, 5.6, 9), iv(-5.35, -11.5, Math.PI / 2, 1.0, 4.4, 10)]);
  }
  // ---- merging: many small parts, one mesh per colour (windows kept per lamp, so they can wake one street at a time)
  function Batch() { this.parts = {}; this.windows = []; }
  Batch.prototype.add = function (geo, key, m) { let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); (this.parts[key] = this.parts[key] || []).push(g); };
  Batch.prototype.flush = function (scene) {
    for (const key in this.parts) {
      const list = this.parts[key]; let n = 0; for (const g of list) n += g.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      for (const g of list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.computeBoundingSphere();
      const [kind, col, extra] = key.split('|');
      if (kind === 'win') { const mesh = new THREE.Mesh(geo, S.gfx.mat('#4a4a7a', { flat: true })); scene.add(mesh); this.windows[+extra] = mesh; continue; }
      const mesh = new THREE.Mesh(geo, kind === 'roof' ? S.gfx.texMat(col, 'shingle', 1.2, 1.2) : kind === 'wall' ? S.gfx.texMat(col, 'stone', 2, 3) : S.gfx.mat(col, kind === 'flat' ? { flat: true } : {})); mesh.castShadow = kind !== 'trim'; mesh.receiveShadow = true; if (kind !== 'trim') S.gfx.ink(mesh, 1.1); scene.add(mesh);
    }
  };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const part = (b, geo, key, M0, x, y, z, rx, ry, rz) => { _e.set(rx || 0, ry || 0, rz || 0); _m.compose(V(x, y, z), _q.setFromEuler(_e), V(1, 1, 1)); b.add(geo, key, M0.clone().multiply(_m)); };
  const G = { box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (r0, r1, h, n, open, a0, al) => new THREE.CylinderGeometry(r0, r1, h, n || 10, 1, !!open, a0 || 0, al == null ? Math.PI * 2 : al) };
  St.kit = { Batch, townhouse: (b, m, o) => townhouse(b, m, o), sign: t => signTex(t), cat: c => cat(c) };   // for the Low Town, built of the same houses
  function nearestLamp(z) { let b = 0, bd = 1e9; St.LAMPS.forEach(([, lz], i) => { const d = Math.abs(lz - z); if (d < bd) { bd = d; b = i; } }); return b; }
  function townhouse(b, M0, o) {
    const w = o.w, d = o.d, fh = 2.7, hb = o.floors * fh + 0.6, rh = w * 0.85, trim = 'trim|#c8c4dc', wall = 'wall|' + o.wall, roof = 'roof|' + o.roof, win = 'win|x|' + o.lamp, door = 'solid|#3a2a4e', iron = 'trim|#22202e', stone = 'solid|#4a4660';
    part(b, G.box(w + 0.3, 2.2, d + 0.3), 'solid|#3e3c56', M0, 0, -0.8, 0);                         // a plinth, deep enough for the slope
    part(b, G.box(w, hb, d), wall, M0, 0, hb / 2, 0);
    for (let f = 1; f <= o.floors; f++) part(b, G.box(w + 0.14, 0.14, d + 0.14), trim, M0, 0, 0.3 + f * fh, 0);   // string courses between floors
    // the roof: a steep gable facing the street, slate-blue, with the wall's triangle under it and a silver star at the peak
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.35, 0); sh.lineTo(0, rh); sh.lineTo(w / 2 + 0.35, 0); sh.lineTo(-w / 2 - 0.35, 0);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.5, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.5) / 2); part(b, rg, roof, M0, 0, hb, 0);
    const gs = new THREE.Shape(); gs.moveTo(-w / 2, 0); gs.lineTo(0, rh * 0.93); gs.lineTo(w / 2, 0); gs.lineTo(-w / 2, 0);
    const gg = new THREE.ExtrudeGeometry(gs, { depth: 0.1, bevelEnabled: false }); part(b, gg, wall, M0, 0, hb, d / 2 + 0.2);
    part(b, new THREE.OctahedronGeometry(0.22, 0), 'trim|#e8e8ff', M0, 0, hb + rh + 0.3, d / 2 + 0.25);
    part(b, G.box(0.7, 1.6, 0.7), 'solid|#4a4660', M0, w * 0.28, hb + rh * 0.55, -d * 0.2);                 // chimney
    // the front: an arched door with a step, two tall arched windows on every floor, a round window in the gable
    const fz = d / 2 + 0.03;
    part(b, G.box(1.1, 2.0, 0.12), door, M0, 0, 1.0, fz); part(b, G.cyl(0.55, 0.55, 0.12, 12, false, Math.PI / 2, Math.PI), door, M0, 0, 2.0, fz, Math.PI / 2);   // the arch: the top half of a disc
    part(b, G.box(1.5, 0.18, 0.6), 'solid|#5a5878', M0, 0, 0.09, fz + 0.3);
    // the door's stone surround, its strap hinges and a ring to knock with
    part(b, new THREE.TorusGeometry(0.64, 0.09, 4, 9, Math.PI), stone, M0, 0, 2.0, fz + 0.03); for (const s of [-1, 1]) part(b, G.box(0.18, 1.85, 0.18), stone, M0, s * 0.64, 1.07, fz + 0.03);
    for (const y of [0.6, 1.7]) part(b, G.box(0.72, 0.07, 0.04), iron, M0, -0.17, y, fz + 0.07); part(b, new THREE.TorusGeometry(0.075, 0.02, 4, 8), 'trim|#e8e8ff', M0, 0.36, 1.12, fz + 0.09); part(b, G.box(0.03, 2.2, 0.03), iron, M0, 0, 1.3, fz + 0.055);
    // a window: glass, with bars across it, a stone hood and jambs round it, a sill; and shutters thrown back, if there are any
    const window = (Mw, wx, wy, z, shut) => {
      part(b, G.box(0.72, 1.1, 0.06), win, Mw, wx, wy, z + 0.02); part(b, G.cyl(0.36, 0.36, 0.06, 10, false, Math.PI / 2, Math.PI), win, Mw, wx, wy + 0.55, z + 0.02, Math.PI / 2);
      part(b, G.box(0.9, 0.1, 0.22), trim, Mw, wx, wy - 0.6, z + 0.08);                                        // a sill
      part(b, G.box(0.04, 1.44, 0.03), iron, Mw, wx, wy + 0.17, z + 0.06); for (const y of [-0.16, 0.34]) part(b, G.box(0.72, 0.035, 0.03), iron, Mw, wx, wy + y, z + 0.06);
      part(b, new THREE.TorusGeometry(0.42, 0.07, 3, 6, Math.PI), trim, Mw, wx, wy + 0.55, z + 0.04); if (!o.plain) for (const s of [-1, 1]) part(b, G.box(0.09, 1.1, 0.1), trim, Mw, wx + s * 0.41, wy, z + 0.03);
      if (shut) for (const s of [-1, 1]) { part(b, G.box(0.4, 1.16, 0.05), 'solid|' + shut, Mw, wx + s * 0.68, wy + 0.02, z + 0.05); if (!o.plain) for (const y of [-0.3, 0.3]) part(b, G.box(0.28, 0.4, 0.02), 'trim|#3a2a4e', Mw, wx + s * 0.68, wy + y, z + 0.08); } };
    const shutCol = '#5a6aa0';
    for (let f = 0; f < o.floors; f++) for (const sx of [-1, 1]) {
      const wx = sx * w * 0.3, wy = 0.6 + f * fh + 1.25, bal = f === 1 && o.seed % 2 === 0; window(M0, wx, wy, fz, !bal && (f || o.seed % 3 === 0) ? shutCol : null);
      if (bal) {   // an iron balcony
        part(b, G.box(1.3, 0.1, 0.7), iron, M0, wx, wy - 0.68, fz + 0.35);
        for (let k = 0; k < 6; k++) part(b, G.box(0.04, 0.6, 0.04), iron, M0, wx - 0.6 + k * 0.24, wy - 0.35, fz + 0.68);
        part(b, G.box(1.3, 0.05, 0.05), iron, M0, wx, wy - 0.05, fz + 0.68);
      }
    }
    // dressed stones up the two front corners, long and short by turns; a carved board up each side of the gable; a pipe down from the gutter
    for (const s of [-1, 1]) { if (!o.plain) for (let k = 0; k < o.floors * 4; k++) { const long = k % 2 ? 0.34 : 0.56; part(b, G.box(long, 0.46, 0.14), stone, M0, s * (w / 2 + 0.05 - long / 2), 0.62 + k * 0.67, d / 2 + 0.01); }
      const L = Math.hypot(w / 2 + 0.35, rh); part(b, G.box(0.16, L, 0.1), trim, M0, s * (w / 4 + 0.13), hb + rh / 2 - 0.05, d / 2 + 0.3, 0, 0, s * Math.atan2(w / 2 + 0.35, rh));
      part(b, G.cyl(0.14, 0.17, 0.42, 7), stone, M0, w * 0.28 + s * 0.17, hb + rh * 0.55 + 0.98, -d * 0.2); }
    part(b, G.cyl(0.045, 0.045, hb - 0.3, 5), iron, M0, -w / 2 + 0.72, hb / 2 + 0.15, fz + 0.05);
    if (o.flank) { const M1 = M0.clone().multiply(new THREE.Matrix4().makeRotationY(o.flank * Math.PI / 2)); for (let f = 0; f < o.floors; f++) for (const wx of [-1.5, 1.5]) window(M1, wx, 0.6 + f * fh + 1.25, w / 2 + 0.03, f ? shutCol : null); }   // the last house of a row has a side that shows
    part(b, G.cyl(0.45, 0.45, 0.06, 14), win, M0, 0, hb + rh * 0.4, d / 2 + 0.31, Math.PI / 2);
    part(b, new THREE.TorusGeometry(0.47, 0.06, 4, 14), trim, M0, 0, hb + rh * 0.4, d / 2 + 0.33);
    if (o.banner) { const bm = M0.clone().multiply(new THREE.Matrix4().makeTranslation(0, hb - 0.3, d / 2 + 0.12)); St.bannerSpots = St.bannerSpots || []; St.bannerSpots.push(bm); }
  }

  // Caelum's roof, over the square: slate, a parapet, chimney pots, his sketchbook and two cups set out
  St.buildRoof = function () {
    if (St.roofBuilt) return; St.roofBuilt = true; St.buildFive(); if (St.fiveBox) St.fiveBox.off = true; const r = St.ROOF, scene = S.gfx.scene, cz = (r.z0 + r.z1) / 2, y = r.y;
    // the sketchbook, open on the parapet, and two cups
    const book = new THREE.Group(); book.position.set(SX + r.x1 - 0.2, y + 0.82, cz + 0.5); book.rotation.y = -Math.PI / 2; scene.add(book);
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#3a2a3a'; g.lineWidth = 2;
    for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(10 + k * 12, 110); g.lineTo(10 + k * 12, 60 - (k * 37 % 40)); g.lineTo(20 + k * 12, 50 - (k * 37 % 40)); g.stroke(); }   // the city, before
    g.beginPath(); g.arc(190, 64, 26, 0, 6.3); g.stroke(); g.beginPath(); g.arc(184, 56, 4, 0, 6.3); g.arc(198, 56, 4, 0, 6.3); g.stroke();   // and a face he has drawn a great many times
    const t = new THREE.CanvasTexture(c); const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: t })); pg.rotation.x = -Math.PI / 2; book.add(pg);
    for (const dz of [-0.6, -0.9]) { const cup = M(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 8), '#c8c4dc', { inkW: 0.5 }); cup.position.set(SX + r.x1 - 0.2, y + 0.85, cz + dz); scene.add(cup); }
    St.roofOn = true;
  };
  // the house under it, where the Five live: it closes the west side of the square, and its door is one of the hub's
  St.buildFive = function () {
    if (St.fiveBuilt) return; St.fiveBuilt = true; const r = St.ROOF, scene = S.gfx.scene, cx = SX + (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    r.y = St.height(SX, 44) + 6.2; const y = r.y;
    const deck = M(new THREE.BoxGeometry(r.x1 - r.x0, 0.4, r.z1 - r.z0), '#3e3c5a'); deck.position.set(cx, y - 0.2, cz); scene.add(deck);
    const under = M(new THREE.BoxGeometry(r.x1 - r.x0 - 0.2, 6.2, r.z1 - r.z0 - 0.2), '#4e4e6c'); under.position.set(cx, y - 3.3, cz); scene.add(under);
    for (const [px, pz, w, d] of [[cx, r.z0, r.x1 - r.x0, 0.3], [cx, r.z1, r.x1 - r.x0, 0.3], [SX + r.x0, cz, 0.3, r.z1 - r.z0], [SX + r.x1, cz, 0.3, r.z1 - r.z0]]) { const p = M(new THREE.BoxGeometry(w, 0.8, d), '#5a587a'); p.position.set(px, y + 0.4, pz); scene.add(p); }
    for (let i = 0; i < 3; i++) { const c = M(new THREE.CylinderGeometry(0.22, 0.26, 0.9, 8), '#7a5a5a'); c.position.set(SX + r.x0 + 0.8, y + 0.45, r.z0 + 1.2 + i * 0.6); scene.add(c); }
    // the front of the house under it, on the square: windows with the lamps lit behind them, dressed corners, a cornice, a lantern over the door
    { const P = S.decor.painter(), G = S.decor.painter(), y0 = St.height(SX, 44), lt = '#a8a2c4', st = '#7a7698', ir = '#22202e', win = (P, x, yy, h) => { G.box('#ffcf8a', 0.9, h, 0.05, x, yy, 0.02); P.box(ir, 0.045, h, 0.04, x, yy, 0.06); P.box(ir, 0.9, 0.045, 0.04, x, yy + h * 0.14, 0.06); for (const s of [-1, 1]) { P.box(lt, 0.12, h + 0.1, 0.14, x + s * 0.51, yy, 0.05); P.box('#5a6aa0', 0.44, h, 0.06, x + s * 0.8, yy, 0.05); for (const v of [-0.24, 0.24]) P.box('#3a4a7a', 0.3, h * 0.36, 0.02, x + s * 0.8, yy + v * h, 0.09); } P.box(lt, 1.3, 0.16, 0.2, x, yy + h / 2 + 0.08, 0.07); P.box(lt, 1.3, 0.1, 0.28, x, yy - h / 2 - 0.05, 0.11); };
      const front = SX + r.x1 - 0.1, len = r.z1 - r.z0 - 0.2; for (const Q of [P, G]) Q.at(front, y0, cz, Math.PI / 2);
      for (const x of [-3.7, 3.7]) { win(P, x, 1.75, 1.4); win(P, x, 4.65, 1.3); } win(P, 0.1, 4.95, 1.0); P.box('#3a2a4e', 1.3, 2.5, 0.06, 0.1, 1.25, 0.02); for (const q of [-1, 1]) P.box(lt, 0.18, 2.6, 0.1, 0.1 + q * 0.74, 1.3, 0.02); P.box(lt, 1.8, 0.2, 0.1, 0.1, 2.65, 0.02); P.box(st, len, 0.45, 0.2, 0, 0.22, 0.06); P.box(lt, len + 0.2, 0.18, 0.16, 0, 3.55, 0.05); P.box(lt, len + 0.3, 0.2, 0.3, 0, 6.0, 0.1); for (let i = 0; i < 18; i++) P.box(st, 0.22, 0.18, 0.16, -len / 2 + 0.35 + i * (len - 0.7) / 17, 5.82, 0.1);
      for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const l = k % 2 ? 0.36 : 0.6; P.box(st, l, 0.5, 0.14, s * (len / 2 + 0.03 - l / 2), 0.72 + k * 0.68, 0.03); }
      for (const Q of [P, G]) Q.at(cx, y0, r.z0 + 0.1, Math.PI); win(P, 0, 1.75, 1.4); win(P, 0, 4.65, 1.3); P.box(lt, r.x1 - r.x0, 0.18, 0.16, 0, 3.55, 0.05); P.box(lt, r.x1 - r.x0 + 0.1, 0.2, 0.3, 0, 6.0, 0.1); P.box(st, r.x1 - r.x0, 0.45, 0.2, 0, 0.22, 0.06);
      P.done(); const gm = G.done({ ink: false, cast: false, mat: S.gfx.glow('#ffcf8a') }); gm.userData.glow = true;
      S.decor.ivy([{ x: front + 0.02, y: y0, z: cz - 4.4, face: Math.PI / 2, w: 1.5, h: 5.8, seed: 21 }, { x: cx - 2.2, y: y0, z: r.z0 + 0.08, face: Math.PI, w: 1.6, h: 5, seed: 22 }]); }
  };
  // the thread of the Tether: a fine line of light from her heart to his
  St.tether = function (a, b) {
    if (!St.tetherLine) { St.tetherLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V(), V()]), new THREE.LineBasicMaterial({ color: '#d8c0ff', transparent: true, opacity: 0.9 })); St.tetherLine.frustumCulled = false; S.gfx.scene.add(St.tetherLine); }
    St.tetherLine.visible = !!a; if (!a) return; St.tetherA = a; St.tetherB = b;
  };
  // ---- the names still glowing in the ash: a warm flake drifting over the road, a few sparks round it; caught, it
  // circles her; given back, it flies to its owner and writes itself in the air above them
  St.names = [];
  St.addNames = function (spots) {
    spots.forEach(([lx, z], i) => { const g = new THREE.Group(); g.position.set(SX + lx, St.height(SX + lx, z) + 1.4, z); S.gfx.scene.add(g);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), S.gfx.glow('#fff4d0')); g.add(core);
      g.add(S.gfx.glowSprite('#ffd890', 1.3, 0.9)); g.add(S.gfx.glowSprite('#c8a8ff', 3.2, 0.35));
      St.names.push({ g, home: V(SX + lx, St.height(SX + lx, z) + 1.4, z), ph: i * 1.7, state: 'drift', i }); });
  };
  function nameLabel(text) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d'); g.font = 'italic 54px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ffd890'; g.shadowBlur = 18; g.fillStyle = '#fff8e0'; g.fillText(text, 256, 48);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false })); s.scale.set(3.2, 0.6, 1); return s;
  }
  St.caught = function (i, p) { const n = St.names[i]; n.state = 'carried'; n.who = p; S.fx.burst(n.g.position.clone(), ['#ffd890', '#fff4d0', '#c8a8ff'], 16, 2, 0.2, { life: 0.8 }); };
  St.giveBack = function (i, owner) { const n = St.names[i]; n.state = 'giving'; n.to = owner; n.t = 0; n.from = n.g.position.clone(); };
  St.thinAsh = function () { if (St.ash) St.ash.material.opacity = Math.max(0.15, St.ash.material.opacity - 0.16); };
  function tickNames(dt, t) {
    const p = S.actors.player;
    for (const n of St.names) {
      if (n.state === 'drift') { n.g.position.set(n.home.x + Math.sin(t * 0.5 + n.ph) * 1.2, n.home.y + Math.sin(t * 1.3 + n.ph) * 0.3, n.home.z + Math.cos(t * 0.4 + n.ph) * 1.2);
        if (Math.random() < dt * 4) S.fx.mote(n.g.position, '#ffd890', 0.12, 0.6);
        if (p && Math.hypot(p.pos.x - n.g.position.x, p.pos.z - n.g.position.z) < 1.5 && !S.story.busy) S.story.catchName(n.i); }
      else if (n.state === 'carried') { const a = t * 2.4 + n.ph; n.g.position.set(p.pos.x + Math.cos(a) * 0.7, p.pos.y + 1.3 + Math.sin(t * 3 + n.ph) * 0.15, p.pos.z + Math.sin(a) * 0.7); }
      else if (n.state === 'giving') { n.t += dt; const k = Math.min(1, n.t / 0.8), to = V(n.to.pos.x, n.to.pos.y + 1.6, n.to.pos.z); n.g.position.lerpVectors(n.from, to, S.smooth(k)); n.g.position.y += Math.sin(k * Math.PI) * 0.8;
        if (k >= 1) { n.state = 'home'; n.g.visible = false; S.fx.burst(to, ['#ffd890', '#ffffff', '#c8a8ff'], 24, 2.5, 0.22, { life: 1, up: 0.6 }); S.fx.shockwave(to, '#ffd890', 2.4, 0.8, true); S.audio.sfx('chime');
          const lab = nameLabel(['Tamsin', 'Edmund', 'Bryn', 'Wick'][n.i]); lab.position.set(to.x, to.y + 0.9, to.z); S.gfx.scene.add(lab); n.label = lab; n.lt = 0; } }
      if (n.label) { n.lt += dt; n.label.position.y += dt * 0.25; n.label.material.opacity = Math.max(0, 1 - Math.max(0, n.lt - 2.2) / 1.5); if (n.lt > 4) { S.gfx.scene.remove(n.label); n.label = null; } }
    }
  }
  // the wall, painted: a cool glow on the square
  St.wallGlow = function () { const g = S.gfx.glowSprite('#a8b8ff', 16, 0.45); g.position.set(SX, St.height(SX, 50) + 3.2, St.WALL.z - 1.2); S.gfx.scene.add(g); };
  // a lamp coming alight: the glass warms to gold, light spills, and the nearest windows answer
  // what grows by the doors, once the lamp nearest is lit: green in the window boxes and the pots, and flowers in the green
  St.bloom = function (li) {
    St.blown = St.blown || {}; const lis = [].concat(li).filter(i => !St.blown[i]); if (!lis.length) return; for (const i of lis) St.blown[i] = 1; const on = i => lis.includes(i), fl = [], lf = [], bx = [], R = S.rnd, pick = k => ['#ff7a9a', '#ffd27a', '#ffffff', '#c88aff', '#ff9a50'][k % 5];
    for (const b of St.boxSpots || []) if (on(b.lamp)) for (let k = 0; k < 6; k++) { const z = b.z - 0.36 + k * 0.145; bx.push({ x: b.x, y: b.y - 0.1 + R(k + b.z) * 0.05, z, s: 0.13 + R(k * 3 + b.z) * 0.05, ry: k, c: k % 2 ? '#4f8a5a' : '#6a9c58' }); for (let n = 0; n < 2; n++) fl.push({ x: b.x + (R(k * 5 + n + b.z) - 0.5) * 0.26, y: b.y + R(k * 7 + n) * 0.12, z: z + (n - 0.5) * 0.07, ry: k, rz: (R(k + n * 3) - 0.5) * 0.9, s: 0.8 + R(k * 11 + n) * 0.5, c: pick(k + b.lamp) }); }
    (St.pots || []).forEach((p, i) => { if (!on(nearestLamp(p.z))) return; const tree = i % 4 < 2;   // a pair of clipped bushes to one door, a pair of flowerpots to the next
      if (tree) { lf.push({ x: p.x, y: p.y + 0.44, z: p.z, s: 0.27, c: '#3f7a58' }, { x: p.x, y: p.y + 0.78, z: p.z, s: 0.2, ry: 1, c: '#4f8a5a' }, { x: p.x, y: p.y + 1.02, z: p.z, s: 0.12, ry: 2, c: '#5c9a60' }); }
      else { for (let k = 0; k < 3; k++) lf.push({ x: p.x + Math.sin(k * 2.1) * 0.1, y: p.y + 0.31, z: p.z + Math.cos(k * 2.1) * 0.1, s: 0.16, ry: k, c: '#5c9458' }); for (let k = 0; k < 7; k++) { const a = k * 2.4; fl.push({ x: p.x + Math.sin(a) * 0.05 * Math.sqrt(k + 1) * 1.4, y: p.y + 0.5 - k * 0.012, z: p.z + Math.cos(a) * 0.05 * Math.sqrt(k + 1) * 1.4, ry: a, rx: 0.5, s: 0.9 + R(k + i) * 0.5, c: pick(i + (k % 3 ? 0 : 1)) }); } } });
    const D = S.decor; if (bx.length) D.inst(new THREE.IcosahedronGeometry(1, 0), '#ffffff', bx, { flat: true, ink: false, cast: false }); if (lf.length) D.inst(new THREE.IcosahedronGeometry(1, 1), '#ffffff', lf, { flat: true, inkW: 0.5, cast: false }); if (fl.length) D.inst(S.garnish.petals(), '#ffffff', fl, { ink: false, cast: false, mat: S.gfx.mat('#ffffff', { side: THREE.DoubleSide, flat: true }) }); };
  // when a name comes home, its stretch of the street wakes: the window boxes bloom, the banners take back their colour,
  // and people step out of their doors to see
  St.wake = function (li) {
    St.bloom(li);
    for (const b of St.banners || []) if (b.userData.lamp === li) { b.children[0].material.color.set('#ffffff'); b.children[0].material.color.multiplyScalar(1.25); }
    const L = St.LAMPS[li], folk = [['folk1', { top: '#6a5a9a', apron: null, beard: null }], ['folk2', { top: '#8a6a9a', shawl: '#c8a8e8' }], ['folk4', { top: '#d8803a' }]];
    for (let k = 0; k < 2; k++) { const [look, over] = folk[(li + k) % 3], sd = k ? 1 : -1, hz = L[1] + (k ? 4 : -3);
      const n = S.actors.addNpc('woke' + li + k, look, SX + sd * 5.2, hz, sd > 0 ? -Math.PI / 2 : Math.PI / 2, { over, talk: null }); n.walkTo = { x: SX + sd * (2.2 + k * 0.6), z: hz + 0.5 }; n.walkSpeed = 1.1; n.fig.anim.storyExpr = 'joy'; }
  };
  // the pool of light a lit lamp lays on the cobbles (tilted to the road, which climbs)
  let poolTex = null;
  function pool(lamp) {
    if (lamp.pool) return lamp.pool;
    if (!poolTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,140,0.85)'); g.addColorStop(0.35, 'rgba(255,196,120,0.38)'); g.addColorStop(1, 'rgba(255,180,100,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); poolTex = new THREE.CanvasTexture(c); poolTex.colorSpace = THREE.SRGBColorSpace; }
    const px = lamp.x - Math.sign(lamp.lx) * 1.1, m = new THREE.Mesh(new THREE.CircleGeometry(4.4, 28), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2 - Math.atan((St.height(px, lamp.z + 1.5) - St.height(px, lamp.z - 1.5)) / 3); m.position.set(px, St.height(px, lamp.z) + 0.07, lamp.z); m.renderOrder = 2; S.gfx.scene.add(m); lamp.pool = m; return m;
  }
  St.light = function (lamp) {
    if (lamp.lit) return; lamp.lit = true; St.farLit(); const wi = St.lamps.indexOf(lamp); if (St.windowMeshes && St.windowMeshes[wi]) St.windowMeshes[wi].material = S.gfx.glow('#ffcf8a');   /* the houses near it wake */ lamp.glass.material = S.gfx.glow('#ffd890'); lamp.glow.material.opacity = 0.85; lamp.t = 0; pool(lamp).visible = true;
    S.fx.burst(V(lamp.x, lamp.g.position.y + 3.95, lamp.z), ['#ffd890', '#fff4dc', '#c8a8ff'], 18, 2.5, 0.25, { life: 0.8 }); S.audio.sfx('chime');
    S.fx.shockwave(V(lamp.x, lamp.g.position.y + 3.95, lamp.z), '#ffd890', 3, 0.7, true); S.fx.shockwave(V(lamp.x, lamp.g.position.y + 0.1, lamp.z), '#ffcf8a', 9, 1.4);   // light rolling out down the street
  };
  // a lamp put out again (the Night of Glass): its glass dull, the windows round it dark
  St.unlight = function (lamp) {
    lamp.lit = false; St.farLit(); const wi = St.lamps.indexOf(lamp); if (St.windowMeshes && St.windowMeshes[wi]) St.windowMeshes[wi].material = S.gfx.mat('#23233c', { flat: true });
    lamp.glass.material = S.gfx.mat('#2c2a44', { flat: true }); lamp.glow.material.opacity = 0; if (lamp.pool) lamp.pool.visible = false;
  };
  // a cat: a round body, a head with two ears, a tail that never stops
  function cat(col) {
    const g = new THREE.Group(), dark = S.shade(col, 0.7);
    const body = M(new THREE.SphereGeometry(0.2, 12, 8), col, { inkW: 0.7 }); body.scale.set(0.9, 0.85, 1.35); body.position.set(0, 0.2, 0); g.add(body);
    const head = new THREE.Group(); head.position.set(0, 0.38, 0.2); g.add(head);
    head.add(M(new THREE.SphereGeometry(0.13, 12, 8), col, { inkW: 0.7 }));
    for (const sd of [-1, 1]) { const e = M(new THREE.ConeGeometry(0.05, 0.11, 4), col, { ink: false }); e.position.set(sd * 0.075, 0.12, 0); e.rotation.z = -sd * 0.25; head.add(e);
      const ey = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), S.gfx.glow('#e8d060')); ey.position.set(sd * 0.05, 0.02, 0.11); head.add(ey); }
    const tail = new THREE.Group(); tail.position.set(0, 0.18, -0.26); g.add(tail);
    const tm = M(new THREE.CylinderGeometry(0.025, 0.035, 0.42, 5), dark, { ink: false }); tm.position.y = 0.2; tail.add(tm);
    g.userData = { head, tail }; return g;
  }
  St.tick = function (dt, t) {
    if (!St.built) return;
    tickNames(dt, t);
    for (const c of St.cats || []) { const U = c.g.userData, cyc = (t + c.ph * 3) % 14; U.tail.rotation.z = Math.sin(t * 2.2 + c.ph) * 0.5; U.tail.rotation.x = -0.4 + Math.sin(t * 1.3 + c.ph) * 0.15;
      const body = c.g.children[0], wash = cyc > 4 && cyc < 7.5, stretch = cyc > 10 && cyc < 11.6, sk = stretch ? Math.sin((cyc - 10) / 1.6 * Math.PI) : 0;   // they wash, they stretch, they look about
      body.scale.set(0.9, 0.85 - sk * 0.15, 1.35 + sk * 0.35); body.rotation.x = sk * 0.25; U.head.position.y = 0.38 - sk * 0.12;
      U.head.rotation.set(wash ? 0.6 + Math.sin(t * 9) * 0.18 : 0, wash ? 0.2 : Math.sin(t * 0.5 + c.ph) * 0.5, wash ? Math.sin(t * 9) * 0.15 : 0); }
    for (const sm of St.smokes || []) S.props.tickSmoke(sm, dt, t);
    { const lit = St.lamps.filter(l => l.lit).length, pl = S.actors.player; St.musT = (St.musT || 0) - dt;   // the street remembers a tune, one lamp at a time
      if (lit && pl && pl.pos.x > 300 && St.musT <= 0) { const seq = [0, 2, 4, 2, 5, 4, 2, 0, 3, 2, 1, 0]; St.musI = (St.musI || 0) + 1; St.musT = 0.55; if (St.musI % 12 < lit * 3) S.audio.harp(seq[St.musI % 12] + (St.musI % 24 < 12 ? 0 : 1), 0.35 + lit * 0.12); } }
    if (St.tetherLine && St.tetherLine.visible) { const a = St.tetherA.pos, b = St.tetherB.pos, p = St.tetherLine.geometry.attributes.position, h = 1.25;
      p.setXYZ(0, a.x, a.y + h, a.z); p.setXYZ(1, (a.x + b.x) / 2, (a.y + b.y) / 2 + h + 0.15 + Math.sin(t * 3) * 0.05, (a.z + b.z) / 2); p.setXYZ(2, b.x, b.y + h + 0.1, b.z); p.needsUpdate = true; St.tetherLine.material.opacity = 0.6 + Math.sin(t * 4) * 0.3; }
    for (const b of St.banners || []) b.children[0].rotation.x = Math.sin(t * 0.9 + b.position.z) * 0.05 * (0.6 + S.wind(t));
    if (St.ash) { const a = St.ash.geometry.attributes.position.array, c = S.gfx.camera.position;
      for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * (0.35 + (i % 5) * 0.05); a[i] += Math.sin(t * 0.5 + i) * dt * 0.2; if (a[i + 1] < c.y - 6) { a[i + 1] = c.y + 12; a[i] = c.x + (Math.random() - 0.5) * 40; a[i + 2] = c.z + (Math.random() - 0.5) * 50; } }
      St.ash.geometry.attributes.position.needsUpdate = true; }
    for (const l of St.lamps) if (l.lit) l.glow.scale.setScalar(5 + Math.sin(t * 2 + l.z) * 0.3);
    for (const m of St.doorMarks || []) { m.position.y = m.userData.y0 + Math.sin(t * 2.2) * 0.15; m.material.opacity = 0.6 + Math.sin(t * 3) * 0.25; }
  };
  // ---- Chapter 2: the doors along the Lamp Road, each to one of the places of the Five. A frame and a door on the house
  // front (or an arch standing on its own, for a gate; or a ladder up the house, for the roofs), the place's name
  // painted on a board over it, and a gold glint over the one she is wanted at.
  function signTex(text) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
    g.fillStyle = '#2a1a3a'; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#e8c070'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 84);
    g.fillStyle = '#f4e4c0'; g.font = '700 44px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 50);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  // Chapter 2's city, lived in again: a notice board, a shrine of names in a house front
  St.hubDressing = function () {
    if (St.dressed) return; St.dressed = true; const scene = S.gfx.scene, H = St.height; St.shutters(); St.bloom([0, 1, 2, 3]);
    if (!St.roofOn) { St.buildFive(); St.fiveBox = S.world.box(SX + (St.ROOF.x0 + St.ROOF.x1) / 2, 44.1, 2.85, 5.5, 0, 6.2); }   // the Five's house stands behind its own door
    { const c = St.cats[4]; c.g.position.set(SX - 6.0, H(SX - 6, 46.7) + 0.02, 46.7); c.g.rotation.y = 1.3; c.x = c.g.position.x; c.z = c.g.position.z; }   // and the cat that sat on the old wall has come down to its doorstep
    // the top of the square, where the city ends for her: the palace steps' iron railing, across, so she can see why
    { const y = H(SX, B.z1); for (let i = -12; i <= 12; i++) { const bar = M(new THREE.BoxGeometry(0.07, 1.3, 0.07), '#2a2440', { ink: false }); bar.position.set(SX + i, y + 0.65, B.z1 + 0.05); scene.add(bar); }
      for (const yy of [0.25, 1.25]) { const r = M(new THREE.BoxGeometry(25, 0.08, 0.08), '#2a2440', { inkW: 0.5 }); r.position.set(SX, y + yy, B.z1 + 0.05); scene.add(r); } }
    { const g = new THREE.Group(); g.position.set(SX - 5.1, H(SX - 5.1, 5.2), 5.2); g.rotation.y = Math.PI / 2; scene.add(g);
      const bd = M(new THREE.BoxGeometry(1.6, 1.1, 0.08), '#5a3a26', { inkW: 0.6 }); bd.position.y = 1.55; g.add(bd);
      for (let i = 0; i < 7; i++) { const n = M(new THREE.PlaneGeometry(0.32 + (i % 3) * 0.06, 0.38), ['#f4ecdc', '#e8dcc0', '#d8c8e8'][i % 3], { ink: false }); n.position.set(-0.6 + (i % 4) * 0.4, 1.75 - Math.floor(i / 4) * 0.45, 0.05); n.rotation.z = (i % 2 ? 0.08 : -0.06); g.add(n); } }
    { const g = new THREE.Group(); g.position.set(SX - 5.15, H(SX - 5.15, -14.9), -14.9); g.rotation.y = Math.PI / 2; scene.add(g);
      const ni = M(new THREE.BoxGeometry(1.0, 1.2, 0.3), '#2a2440', { ink: false }); ni.position.set(0, 1.3, -0.08); g.add(ni);
      const fr = M(new THREE.BoxGeometry(1.2, 0.1, 0.4), '#8a8aa8', { inkW: 0.5 }); fr.position.set(0, 0.72, 0.05); g.add(fr);
      for (let i = 0; i < 5; i++) { const c = M(new THREE.CylinderGeometry(0.03, 0.03, 0.12 + (i % 3) * 0.05, 6), '#f4ecdc', { ink: false }); c.position.set(-0.36 + i * 0.18, 0.84, 0.05); g.add(c);
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), S.gfx.glow('#ffc060')); f.position.set(-0.36 + i * 0.18, 0.95 + (i % 3) * 0.05, 0.05); g.add(f); }
      for (let i = 0; i < 6; i++) { const sl = M(new THREE.PlaneGeometry(0.14, 0.2), '#f4ecdc', { ink: false }); sl.position.set(-0.35 + i * 0.14, 1.35 + (i % 2) * 0.22, 0.08); sl.rotation.z = (i % 2 ? 0.1 : -0.1); g.add(sl); } }
  };
  // Sabine's shutters, grey since the Eclipse, beside her door; painted, the Winter Wood and a cottage with two in the window
  St.shutters = function (painted) {
    if (!St.shutterM) { const g = new THREE.Group(); g.position.set(SX - 5.12, St.height(SX - 5.12, 30.5), 30.5); g.rotation.y = Math.PI / 2; S.gfx.scene.add(g); St.shutterM = [];
      for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.1), new THREE.MeshBasicMaterial({ color: '#7a7a88' })); m.position.set(sd * 0.3, 2.2, 0.06); g.add(m); St.shutterM.push(m); } }
    if (painted === false) return; if (painted == null && !(S.save.get().errands || {}).sabine) return; if ((S.save.get().errands || {}).sabine !== 2 && painted !== true) return;
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 128); sky.addColorStop(0, '#6a7ad8'); sky.addColorStop(1, '#f0c8d8'); g.fillStyle = sky; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#f4f4ff'; g.fillRect(0, 92, 128, 36); g.fillStyle = '#c8d8f0'; g.fillRect(0, 104, 128, 6);
    for (let i = 0; i < 7; i++) { g.fillStyle = '#e8e8f0'; g.fillRect(8 + i * 18, 30 + (i % 3) * 8, 3, 64); g.fillStyle = '#3a3a4a'; g.fillRect(8 + i * 18, 50 + (i % 2) * 14, 3, 2); }
    g.fillStyle = '#8a5a4a'; g.fillRect(52, 70, 30, 24); g.fillStyle = '#5a3a4a'; g.beginPath(); g.moveTo(48, 72); g.lineTo(67, 56); g.lineTo(86, 72); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(60, 78, 12, 8); g.fillStyle = '#3a2a3a'; g.fillRect(62, 80, 3, 5); g.fillRect(67, 80, 3, 5);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; St.shutterM.forEach((m, i) => { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(0.5, 1); tt.offset.set(i * 0.5, 0); m.material = new THREE.MeshBasicMaterial({ map: tt }); });
  };
  // the mural by the North Gate: half a city under a starless sky until she finishes it (the Five, Hollowmere, or the stars)
  St.alleyMural = function (stage, pick) {
    if (!St.alleyM) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); m.position.set(SX - 5.09, St.height(SX - 5.1, -37.2) + 1.4, -37.2); m.rotation.y = Math.PI / 2; S.gfx.scene.add(m); St.alleyM = m; }
    const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 160); sky.addColorStop(0, '#1a1848'); sky.addColorStop(1, '#5a4a90'); g.fillStyle = sky; g.fillRect(0, 0, 128, 160);
    g.fillStyle = '#2a2440'; for (let i = 0; i < 8; i++) { const h = 30 + (i * 37 % 40); g.fillRect(i * 16, 160 - h, 15, h); g.beginPath(); g.moveTo(i * 16, 160 - h); g.lineTo(i * 16 + 7.5, 150 - h); g.lineTo(i * 16 + 15, 160 - h); g.fill(); }
    g.fillStyle = '#ffd27a'; for (let i = 0; i < 10; i++) g.fillRect(4 + (i * 13) % 120, 120 + (i * 7) % 30, 3, 4);
    if (stage >= 2 && pick === 1) { for (let i = 0; i < 5; i++) { g.fillStyle = ['#c84a4a', '#1a1428', '#e8c070', '#3a3a5a', '#4a3a8a'][i]; g.fillRect(20 + i * 20, 60 - (i === 0 ? 8 : 0), 10, 18 + (i === 0 ? 8 : 0)); g.beginPath(); g.arc(25 + i * 20, 54 - (i === 0 ? 8 : 0), 5, 0, 6.3); g.fill(); } g.fillStyle = '#5a5a78'; g.fillRect(0, 78, 128, 6); }
    if (stage >= 2 && pick === 2) { g.fillStyle = '#f4f4ff'; g.fillRect(14, 40, 100, 50); g.fillStyle = '#8a5a4a'; g.fillRect(48, 52, 32, 26); g.fillStyle = '#5a3a4a'; g.beginPath(); g.moveTo(44, 54); g.lineTo(64, 38); g.lineTo(84, 54); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(58, 60, 10, 8); }
    if (stage >= 2 && pick === 3) { g.fillStyle = '#fff4dc'; for (let i = 0; i < 40; i++) { const x = (i * 37) % 124 + 2, y = (i * 23) % 90 + 4; g.fillRect(x, y, 2, 2); if (i % 3 === 0) { g.fillStyle = 'rgba(255,244,220,0.5)'; g.fillRect(x + 3, y + 1, 5, 1); g.fillStyle = '#fff4dc'; } } }
    if (stage < 2) { g.fillStyle = 'rgba(30,26,50,0.55)'; g.fillRect(0, 0, 128, 100); }   // the top half never finished
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; St.alleyM.material.map = t; St.alleyM.material.needsUpdate = true; St.alleyM.visible = stage >= 1;
  };
  St.door = function (d, marked) {
    St.doors = St.doors || {}; St.doorMarks = St.doorMarks || [];
    let g = St.doors[d.id];
    if (!g) { g = new THREE.Group(); const x = SX + d.lx, y = St.height(x, d.z); g.position.set(x, y, d.z); g.rotation.y = d.face; S.gfx.scene.add(g); St.doors[d.id] = g;
      const wood = '#4a3020', gold = '#e8c070';
      if (d.ladder) { for (const sd of [-1, 1]) { const r = M(new THREE.BoxGeometry(0.09, 8.6, 0.09), wood, { inkW: 0.5 }); r.position.set(sd * 0.32, 4.3, 0.12); g.add(r); }
          for (let i = 0; i < 17; i++) { const rg = M(new THREE.BoxGeometry(0.64, 0.06, 0.06), wood, { ink: false }); rg.position.set(0, 0.35 + i * 0.5, 0.12); g.add(rg); } }
      else if (d.arch) { for (const sd of [-1, 1]) { const po = M(new THREE.BoxGeometry(0.6, 4.4, 0.6), '#5a5a78', { inkW: 0.8 }); po.position.set(sd * 2.4, 2.2, 0); g.add(po); }
          const top = M(new THREE.BoxGeometry(5.6, 0.7, 0.7), '#5a5a78', { inkW: 0.8 }); top.position.set(0, 4.6, 0); g.add(top);
          const gate = M(new THREE.BoxGeometry(4.2, 3.6, 0.12), wood, { inkW: 0.6 }); gate.position.set(0, 1.8, -0.2); g.add(gate);
          for (const sd of [-1, 1]) S.world.box(x + Math.cos(d.face) * sd * 2.4, d.z - Math.sin(d.face) * sd * 2.4, 0.35, 0.35, 0, 5.4);   // its posts are solid, to her and to the camera
          S.world.box(x - Math.sin(d.face) * 0.2, d.z - Math.cos(d.face) * 0.2, 2.9, 0.45, d.face, 5.4);   // and the gate between them
          for (let i = -3; i <= 3; i++) { const bar = M(new THREE.BoxGeometry(0.06, 3.5, 0.06), gold, { ink: false }); bar.position.set(i * 0.55, 1.8, -0.12); g.add(bar); } }
      else { const fr = M(new THREE.BoxGeometry(1.7, 2.8, 0.14), wood, { inkW: 0.6 }); fr.position.set(0, 1.4, 0.02); g.add(fr);
          const dr = M(new THREE.BoxGeometry(1.3, 2.5, 0.1), '#6a3a2a', { inkW: 0.5 }); dr.position.set(0, 1.25, 0.08); g.add(dr);
          const knob = M(new THREE.SphereGeometry(0.06, 8, 6), gold, { ink: false }); knob.position.set(0.45, 1.2, 0.16); g.add(knob);
          const step = M(new THREE.BoxGeometry(1.9, 0.14, 0.6), '#5a5a78', { ink: false }); step.position.set(0, 0.07, 0.35); g.add(step); }
      const sw = d.arch ? 4.4 : 2.4, sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sw * 96 / 512), new THREE.MeshBasicMaterial({ map: signTex(d.name), fog: false }));
      sign.position.set(0, d.arch ? 5.4 : d.ladder ? 2.6 : 3.15, d.ladder ? 0.2 : 0.12); g.add(sign); g.userData.sign = sign; }
    if (g.userData.mark) { St.doorMarks = St.doorMarks.filter(m => m !== g.userData.mark); g.remove(g.userData.mark); g.userData.mark = null; }
    if (marked) { const m = S.gfx.glowSprite('#ffd890', 1.1, 0.8), y0 = d.arch ? 6.4 : d.ladder ? 3.6 : 3.9; m.position.set(0, y0, 0.4); m.userData.y0 = y0; g.add(m); g.userData.mark = m; St.doorMarks.push(m); }
    return g;
  };
})(window.SH);
