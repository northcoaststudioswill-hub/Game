
  /* ================================================================ PLACE: the house with one lamp (lighting)
     A dark house of nine rooms at night, lit by nothing but the torch you carry, one bulb swinging on its cord, a
     television, and moonlight through the windows: real lights casting real shadows. Wallpaper, a bed, a kitchen, a
     piano, photographs on the walls. The dream begins and ends in its bedroom.
     Anomalies: a corridor that goes on for ever (houseLoops), things that exist only in the torchlight (onlyInLight),
     the bulb goes out when you look away (bulbOut), a ceiling that rises while you are not looking up (roomGrows),
     and the false awakening (falseAwakening). */
  DL.module('lamp', (dl) => {
    function merge(list) {
      let n = 0; const parts = list.map((p) => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; n += g.attributes.position.count; return { g, m: p.m }; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), v = new T.Vector3(), nm = new T.Matrix3(); let o = 0;
      for (const { g, m } of parts) { nm.getNormalMatrix(m); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.set([v.x, v.y, v.z], (o + i) * 3); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (o + i) * 3); uv.set([U.getX(i), U.getY(i)], (o + i) * 2); }
        o += P.count; g.dispose(); }
      const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('uv', new T.BufferAttribute(uv, 2)); return out;
    }
    function paper(kind, a, b, r) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.strokeStyle = b;
      if (kind === 'stripes') for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 6, 128);
      else if (kind === 'flowers') for (let i = 0; i < 12; i++) { const x = (i % 4) * 32 + 16 + (Math.floor(i / 4) % 2) * 16, y = Math.floor(i / 4) * 43 + 20; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 5, y + Math.sin(k * 1.26) * 5, 4, 0, TAU); g.fill(); } }
      else if (kind === 'diamond') for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) { g.beginPath(); g.moveTo(x + 16, y + 4); g.lineTo(x + 28, y + 16); g.lineTo(x + 16, y + 28); g.lineTo(x + 4, y + 16); g.closePath(); g.stroke(); }
      else if (kind === 'wood') { for (let x = 0; x < 128; x += 2) { g.fillStyle = 'rgba(0,0,0,' + (0.05 + Math.abs(Math.sin(x * 0.3 + r() * 2)) * 0.12) + ')'; g.fillRect(x, 0, 1, 128); } g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 1, 128); }
      else for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(0,0,0,' + r() * 0.06 + ')'; g.fillRect(r() * 128, r() * 128, 2, 2); }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    dl.world.define({
      id: 'lamp', name: 'a house with one lamp', short: 'the house with one lamp', color: '#e8c070',
      motifs: { home: 1, night: 0.9, sleep: 0.8, childhood: 0.6, door: 0.7, window: 0.6, mirror: 0.5, light: 0.5, music: 0.3, empty: 0.4, loop: 0.5 },
      anomalies: ['houseLoops', 'onlyInLight', 'bulbOut', 'roomGrows'], noBeings: ['whale'],
      look: (m) => ({ sky: { visible: false }, hemi: 0.1, fog: [0x020203, 4, 26], filters: { bloom: 0.45, chroma: 0.002, feedback: 0.08, grain: 0.1, vignette: 0.75, contrast: 1.1 } }),
      bed: () => [{ type: 'room', k: 0.4 }, { type: 'clock', k: 0.35 }, { type: 'wind', f: 220, k: 0.15 }, { type: 'talk', at: [6, 1.5, 6], k: 0.3, range: 10 }],
      music: (m, r) => ({ inst: r.pick(['musicbox', 'epiano']), tempo: 1.0, k: 0.35, density: 0.45, octave: 1 }),
      build(w, m, r) {
        const lr = rngOf('lamp', m.layoutSeed), C = dl.core;
        const H = 3 * (m.scale || 1), RS = 6, HALF = 9;
        const STATIC = new Map();
        const mat = (key, make) => { if (!STATIC.has(key)) STATIC.set(key, { mat: make(), list: [] }); return STATIC.get(key); };
        const block = (mk, x0, y0, z0, x1, y1, z1, solid) => {
          const sx = Math.abs(x1 - x0), sy = Math.abs(y1 - y0), sz = Math.abs(z1 - z0); if (sx < 0.01 || sy < 0.01 || sz < 0.01) return;
          const g = new T.BoxGeometry(sx, sy, sz), uv = g.attributes.uv, dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
          for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / 1.5, uv.getY(k) * dims[f][1] / 1.5); }
          mk.list.push({ geo: g, m: new T.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) });
          if (solid !== false) w.box(x0, y0, z0, x1, y1, z1);
        };
        const std = (o) => () => { const M = new T.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, o)); M.userData.own = true; return M; };
        const papers = [['stripes', '#6a7a5a', '#5a6a4a'], ['flowers', '#8a6a7a', '#a88a96'], ['diamond', '#4a5a7a', '#6a7aa0'], ['plain', '#a89a80', '#000'], ['stripes', '#9a7050', '#806040'], ['flowers', '#5a7a8a', '#7a9aaa']];
        const floorM = mat('floor', std({ map: paper('wood', '#5a3a26', '#000', lr) }));
        const ceilM = mat('ceil', std({ color: 0x8a8478 }));
        const roomPaper = [];
        for (let i = 0; i < 9; i++) { const p = lr.pick(papers); roomPaper.push(mat('paper' + i, std({ map: paper(p[0], p[1], p[2], lr) }))); }
        // floors and ceilings
        block(floorM, -HALF, -0.2, -HALF, HALF, 0, HALF);
        const ceilY = { v: H };
        // walls: internal walls with doorways (a spanning tree of rooms, plus a few more), outer walls with windows
        const open = new Set();
        const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
        const visited = new Set([4]), stack = [4];
        while (stack.length) { const c = stack[stack.length - 1], ix = c % 3, iz = Math.floor(c / 3); const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [ix + a, iz + b]).filter(([a, b]) => a >= 0 && a < 3 && b >= 0 && b < 3).map(([a, b]) => b * 3 + a).filter((q) => !visited.has(q));
          if (!nb.length) { stack.pop(); continue; } const nx = lr.pick(nb); open.add(key(c, nx)); visited.add(nx); stack.push(nx); }
        for (let i = 0; i < 3; i++) { const a = lr.int(0, 8), b = a + (lr.chance(0.5) ? 1 : 3); if (b < 9 && (b - a === 3 || Math.floor(a / 3) === Math.floor(b / 3))) open.add(key(a, b)); }
        const T2 = 0.15, DW = 1.2, DH = 2.2;
        const wallX = (x, z0, z1, mk, hole) => { if (!hole) return block(mk, x - T2, 0, z0, x + T2, H, z1); const c = (z0 + z1) / 2; block(mk, x - T2, 0, z0, x + T2, H, c - hole.w / 2); block(mk, x - T2, 0, c + hole.w / 2, x + T2, H, z1); block(mk, x - T2, hole.y1, c - hole.w / 2, x + T2, H, c + hole.w / 2); if (hole.y0) block(mk, x - T2, 0, c - hole.w / 2, x + T2, hole.y0, c + hole.w / 2); };
        const wallZ = (z, x0, x1, mk, hole) => { if (!hole) return block(mk, x0, 0, z - T2, x1, H, z + T2); const c = (x0 + x1) / 2; block(mk, x0, 0, z - T2, c - hole.w / 2, H, z + T2); block(mk, c + hole.w / 2, 0, z - T2, x1, H, z + T2); block(mk, c - hole.w / 2, hole.y1, z - T2, c + hole.w / 2, H, z + T2); if (hole.y0) block(mk, c - hole.w / 2, 0, z - T2, c + hole.w / 2, hole.y0, z + T2); };
        const door = { w: DW, y1: DH }, win = { w: 1.4, y0: 0.9, y1: 2.1 };
        for (let iz = 0; iz < 3; iz++) for (let ix = 0; ix < 2; ix++) { const a = iz * 3 + ix; wallX(-HALF + (ix + 1) * RS, -HALF + iz * RS, -HALF + (iz + 1) * RS, roomPaper[a], open.has(key(a, a + 1)) ? door : null); }
        for (let iz = 0; iz < 2; iz++) for (let ix = 0; ix < 3; ix++) { const a = iz * 3 + ix; wallZ(-HALF + (iz + 1) * RS, -HALF + ix * RS, -HALF + (ix + 1) * RS, roomPaper[a], open.has(key(a, a + 3)) ? door : null); }
        const windows = [];
        for (let i = 0; i < 3; i++) {
          const zc = -HALF + i * RS + RS / 2, xc = -HALF + i * RS + RS / 2;
          const wW = lr.chance(0.6), wE = lr.chance(0.6);
          wallX(-HALF, -HALF + i * RS, -HALF + (i + 1) * RS, roomPaper[i * 3], wW ? win : null); if (wW) windows.push([-HALF, zc, Math.PI / 2]);
          wallX(HALF, -HALF + i * RS, -HALF + (i + 1) * RS, roomPaper[i * 3 + 2], wE ? win : null); if (wE) windows.push([HALF, zc, -Math.PI / 2]);
          wallZ(-HALF, -HALF + i * RS, -HALF + (i + 1) * RS, roomPaper[i], i === 1 ? door : null);                         // the front door (south, middle)
          wallZ(HALF, -HALF + i * RS, -HALF + (i + 1) * RS, roomPaper[6 + i], i === 1 && m.anoms.has('houseLoops') ? door : (lr.chance(0.5) ? win : null));
        }
        // moonlight in the windows: pale panes, and a cold light falling in through one of them
        const paneMat = new T.MeshBasicMaterial({ color: 0x5a6a9a }); paneMat.userData.own = true;
        for (const [x, z, ry] of windows) { const p = new T.Mesh(new T.PlaneGeometry(1.4, 1.2), paneMat); p.position.set(x + Math.sin(ry) * 0.2, 1.5, z); p.rotation.y = ry; w.add(p);
          w.touch({ at: p, r: 0.7, key: 'lamp:window', verb: 'climb out', motifs: ['window', 'night'], use: () => dl.director.link({ kind: 'window', motifs: ['window', 'night'], key: 'lamp:window', label: 'climbed out of a window into the night' }) }); }
        if (windows.length) { const [x, z, ry] = windows[0]; const moon = new T.SpotLight(0x8090ff, 18, 16, 0.6, 0.6, 1.5); moon.position.set(x + Math.sin(ry) * -4, 4, z + Math.cos(ry) * -4); moon.target.position.set(x + Math.sin(ry) * 3, 0, z); w.add(moon); w.add(moon.target); }
        // the front door
        const fd = new T.Mesh(new T.PlaneGeometry(DW, DH), new T.MeshStandardMaterial({ color: 0x5a3020, roughness: 0.7 })); fd.material.userData.own = true; fd.position.set(0, DH / 2, -HALF - 0.16); w.add(fd);
        w.touch({ at: fd, r: 0.7, key: 'lamp:frontdoor', verb: 'open the front door', motifs: ['door', 'home', 'night'], use: () => dl.director.link({ kind: 'door', motifs: ['door', 'home'], key: 'lamp:frontdoor', label: 'opened the front door of the house' }) });
        // ---- the rooms' contents
        const roles = lr.shuffle(['kitchen', 'living', 'piano', 'study', 'bath', 'nursery', 'store', 'hall']);
        const roomOf = []; for (let i = 0; i < 9; i++) roomOf.push(i === 1 ? 'bedroom' : roles.pop() || 'hall');
        const wood = mat('wood', std({ color: 0x6a4a34 })), cloth = mat('cloth', std({ color: 0xa04a4a })), white = mat('white', std({ color: 0xd8d4cc })), dark = mat('dark', std({ color: 0x1a1818 }));
        const furn = (mk, cx, cz, ox, oz, sx, sy, sz, y0) => block(mk, cx + ox - sx / 2, y0 || 0, cz + oz - sz / 2, cx + ox + sx / 2, (y0 || 0) + sy, cz + oz + sz / 2);
        let bedLamp = null, bedAt = null, tvAt = null, pianoAt = null, mirrorAt = null, photoSpots = [];
        roomOf.forEach((role, i) => {
          const cx = -HALF + (i % 3) * RS + RS / 2, cz = -HALF + Math.floor(i / 3) * RS + RS / 2;
          if (role === 'bedroom') { furn(wood, cx, cz, 1.6, 1.2, 1.4, 0.45, 2.1); furn(cloth, cx, cz, 1.6, 1.3, 1.36, 0.15, 1.9, 0.45); furn(white, cx, cz, 1.6, 0.45, 0.9, 0.12, 0.4, 0.6); furn(wood, cx, cz, 0.6, -0.2, 0.5, 0.6, 0.5); bedAt = [cx + 1.6, cz + 1.2]; bedLamp = [cx + 0.6, cz - 0.2]; }
          if (role === 'kitchen') { furn(wood, cx, cz, 0, 0, 1.6, 0.75, 1.0); furn(white, cx, cz, -2.3, 2.3, 0.8, 1.8, 0.7); furn(white, cx, cz, 0.5, 2.5, 3, 0.9, 0.6); w.touch({ at: new T.Vector3(cx - 2.3, 1, cz + 2.3), r: 0.6, key: 'lamp:fridge', verb: 'open the fridge', motifs: ['cold', 'home', 'light'], use: () => dl.director.link({ kind: 'cold', motifs: ['cold', 'light'], key: 'lamp:fridge', label: 'opened the fridge in the dark kitchen' }) }); }
          if (role === 'living') { furn(cloth, cx, cz, 0, 1.8, 2.2, 0.8, 0.9); furn(dark, cx, cz, 0, -2.3, 1.2, 0.9, 0.6); tvAt = [cx, cz - 2.3]; }
          if (role === 'piano') { furn(dark, cx, cz, 0, 2.2, 1.6, 1.3, 0.7); pianoAt = [cx, cz + 2.2]; }
          if (role === 'study') { furn(wood, cx, cz, 1.8, 0, 1.4, 0.75, 0.8); for (let k = 0; k < 3; k++) furn(wood, cx, cz, -2.6, -1.8 + k * 1.8, 0.4, 2.2, 1.6); }
          if (role === 'bath') { furn(white, cx, cz, 1.8, 1.6, 1.6, 0.6, 0.8); mirrorAt = [cx - 2.82, cz, Math.PI / 2]; }
          if (role === 'nursery') { furn(white, cx, cz, 1.6, -1.6, 1.2, 0.9, 0.7); }
          if (role === 'store') { for (let k = 0; k < 6; k++) furn(wood, cx, cz, lr.range(-2, 2), lr.range(-2, 2), 0.7, 0.6 + (k % 3) * 0.3, 0.7); }
          if (lr.chance(0.7)) photoSpots.push([cx + lr.range(-1.5, 1.5), cz - RS / 2 + 0.17, 0]);
        });
        // build the merged house
        for (const { mat: M, list } of STATIC.values()) { if (!list.length) continue; const mesh = new T.Mesh(merge(list), M); mesh.castShadow = true; mesh.receiveShadow = true; w.add(mesh); }
        // a ceiling (separate, so it can rise)
        const ceil = new T.Mesh(new T.PlaneGeometry(HALF * 2, HALF * 2), ceilM.mat); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; ceil.receiveShadow = true; w.add(ceil);
        w.box(-HALF, H, -HALF, HALF, H + 0.3, HALF);
        // the bulb, swinging on its cord, in the middle room
        const bulbPivot = new T.Group(); bulbPivot.position.set(0, H, 0); w.add(bulbPivot);
        const cord = new T.Mesh(new T.BoxGeometry(0.01, 0.9, 0.01), dark.mat); cord.position.y = -0.45; bulbPivot.add(cord);
        const bulb = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), new T.MeshBasicMaterial({ color: 0xfff0c0 })); bulb.material.userData.own = true; bulb.position.y = -0.95; bulbPivot.add(bulb);
        const bulbL = new T.PointLight(0xffd8a0, 14, 16, 1.7); bulbL.castShadow = true; bulbL.shadow.mapSize.set(512, 512); bulbL.shadow.bias = -0.003; bulbL.position.y = -1.0; bulbPivot.add(bulbL);
        w.touch({ at: bulb, r: 0.4, key: 'lamp:bulb', verb: 'pull the cord', motifs: ['light', 'home'], use: () => { bulbL.visible = !bulbL.visible; bulb.visible = bulbL.visible; dl.audio.play('knock', { k: 0.3 }); if (!bulbL.visible) dl.director.link({ kind: 'light', motifs: ['light', 'night'], key: 'lamp:bulb', delay: 2.5, label: 'pulled the light cord and stood in the dark' }); } });
        // the one lamp that is still on, by the bed
        if (bedLamp) { const shade = new T.Mesh(new T.CylinderGeometry(0.14, 0.24, 0.26, 10, 1, true), new T.MeshBasicMaterial({ color: 0xffd8a0, side: T.DoubleSide })); shade.material.userData.own = true; shade.position.set(bedLamp[0], 0.85, bedLamp[1]); w.add(shade);
          const bl = new T.PointLight(0xffb870, 16, 10, 1.5); bl.castShadow = true; bl.shadow.mapSize.set(256, 256); bl.shadow.bias = -0.003; bl.position.set(bedLamp[0], 0.9, bedLamp[1]); w.add(bl); w.data.bedLamp = bedLamp;
          w.touch({ at: shade, r: 0.35, key: 'lamp:bedlamp', verb: 'switch it off', motifs: ['light', 'sleep', 'home'], use: () => { bl.visible = shade.visible = false; dl.director.link({ kind: 'sleep', motifs: ['sleep', 'light'], key: 'lamp:bedlamp', delay: 1.5, label: 'switched off the last lamp' }); } }); }
        // the television glow, the piano, the mirror, the bed, photographs
        if (tvAt) { const ph = dl.director.photoFor('lamp', lr); const scr = new T.Mesh(new T.PlaneGeometry(0.9, 0.7), new T.MeshBasicMaterial({ map: ph ? ph.tex : dl.gfx.textTex('', { bg: '#30406a' }) })); scr.material.userData.own = true; scr.position.set(tvAt[0], 0.95, tvAt[1] + 0.31); w.add(scr);
          const tvL = new T.PointLight(0x6a8aff, 3, 7, 1.5); tvL.position.set(tvAt[0], 1, tvAt[1] + 0.9); w.add(tvL); w.each((dt, t) => { tvL.intensity = 2.5 + Math.sin(t * 9) * Math.sin(t * 3.1) * 1.2; });
          w.touch({ at: scr, r: 0.5, gaze: 2, key: 'lamp:tv', verb: 'watch', motifs: ['photo', 'machine', 'light'], use: () => ph ? dl.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'lamp:tv', label: 'watched the television until it was a place' }) : dl.director.link({ kind: 'thing', motifs: ['machine'], key: 'lamp:tv', label: 'watched the blue television' }) }); }
        if (pianoAt) w.touch({ at: new T.Vector3(pianoAt[0], 1, pianoAt[1] - 0.3), r: 0.7, key: 'lamp:piano', verb: 'play a note', motifs: ['music', 'home'], use: () => { dl.psyche.observe('music'); dl.audio.setMusic({ inst: 'epiano', tempo: 0.9, k: 0.6, at: new T.Vector3(pianoAt[0], 1, pianoAt[1]), range: 14, transform: 'slow' }); } });
        if (mirrorAt) { const mm = new T.Mesh(new T.PlaneGeometry(0.8, 1.2), new T.MeshStandardMaterial({ color: 0xc8d0d8, metalness: 1, roughness: 0.05 })); mm.material.userData.own = true; mm.position.set(mirrorAt[0], 1.5, mirrorAt[1]); mm.rotation.y = mirrorAt[2]; w.add(mm);
          w.touch({ at: mm, r: 0.5, gaze: 2.2, key: 'lamp:mirror', verb: 'look into it', motifs: ['mirror', 'eye'], use: () => { dl.anomaly.seen('mirror'); dl.psyche.observe('mirror'); dl.core.filters.now({ mirror: 1, flash: 0.7 }); dl.core.filters.to({ flash: 0 }); dl.director.note('mirrored'); } }); }
        if (bedAt) w.touch({ at: new T.Vector3(bedAt[0], 0.6, bedAt[1]), r: 0.9, key: 'lamp:bed', verb: 'go back to sleep', motifs: ['sleep', 'home'], use: () => { dl.director.deeper(); dl.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'lamp:bed', label: 'went back to sleep inside the dream', resolved: dl.beings.deeperTarget() }); } });
        for (const [x, z] of photoSpots) { const ph = dl.director.photoFor('__any', rngOf('wall', x, z)); if (!ph) continue; const f = new T.Mesh(new T.PlaneGeometry(0.64, 0.48), new T.MeshStandardMaterial({ map: ph.tex, roughness: 0.6 })); f.material.userData.own = true; f.position.set(x, 1.6, z); w.add(f);
          const fr = new T.Mesh(new T.PlaneGeometry(0.76, 0.6), wood.mat); fr.position.set(x, 1.6, z - 0.005); w.add(fr);
          w.touch({ at: f, r: 0.4, gaze: 1.6, reach: 2.6, key: 'lamp:photo', verb: 'look closer', motifs: ['photo', 'home'], use: () => dl.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'lamp:photo', label: 'looked into a photograph on the wall' }) }); }
        // ---- things that are only there in the torchlight
        const torch = dl.player.torch;
        if (m.anoms.has('onlyInLight')) {
          const lit = new T.ShaderMaterial({ uniforms: { uTP: { value: new T.Vector3() }, uTD: { value: new T.Vector3() }, uCol: { value: new T.Color(0xe8e0f0) } },
            vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
            fragmentShader: 'uniform vec3 uTP, uTD, uCol; varying vec3 vW; void main() { vec3 d = vW - uTP; float k = dot(normalize(d), normalize(uTD)); if (k < 0.9 || length(d) > 12.0) discard; gl_FragColor = vec4(uCol * smoothstep(0.9, 0.97, k) / (1.0 + length(d) * 0.15), 1.0); }', side: T.DoubleSide });
          lit.userData.own = true;
          for (let i = 0; i < 6; i++) { const f = dl.beings.humanoid(1.75); const g = new T.Group();
            for (const s of f.segs) { const a = new T.Vector3(s[0], s[1], s[2]), b = new T.Vector3(s[3], s[4], s[5]); const len = a.distanceTo(b) + s[6] * 2; const cyl = new T.Mesh(new T.CapsuleGeometry(s[6], Math.max(0.01, len - s[6] * 2), 4, 8), lit); cyl.position.copy(a).add(b).multiplyScalar(0.5); cyl.lookAt(b); cyl.rotateX(Math.PI / 2); g.add(cyl); }
            const rx = lr.int(0, 8); g.position.set(-HALF + (rx % 3) * RS + RS / 2 + lr.range(-1.5, 1.5), 0, -HALF + Math.floor(rx / 3) * RS + RS / 2 + lr.range(-1.5, 1.5)); g.rotation.y = lr.range(0, TAU); w.add(g); }
          const writing = new T.Mesh(new T.PlaneGeometry(4, 1), lit); writing.position.set(0, 1.6, HALF - 0.17); writing.rotation.y = Math.PI; w.add(writing);
          w.each(() => { lit.uniforms.uTP.value.copy(torch.position); lit.uniforms.uTD.value.subVectors(torch.target.position, torch.position); });
          w.zone({ x0: -HALF, x1: HALF, z0: -HALF, z1: HALF }, () => setTimeout(() => dl.anomaly.seen('onlyInLight'), 6000));
        }
        // ---- a corridor that goes on for ever (through the north door)
        if (m.anoms.has('houseLoops')) {
          const seg = 6, len = seg * 5, z0 = HALF, cw = 1.2;
          const corr = mat('corr', std({ map: paper('stripes', '#5a4a3a', '#4a3a2a', lr) })), cfl = mat('cfloor', floorM.mat ? () => floorM.mat : null);
          for (let k = 0; k < 5; k++) { const zz = z0 + k * seg; block(corr, -cw - T2, 0, zz, -cw + T2, H, zz + seg); block(corr, cw - T2, 0, zz, cw + T2, H, zz + seg); block(cfl, -cw, -0.2, zz, cw, 0, zz + seg); }
          block(corr, -cw, 0, z0 + len - T2, cw, H, z0 + len + T2);
          for (const q of [corr, cfl]) { const cm = new T.Mesh(merge(q.list), q.mat); cm.receiveShadow = true; w.add(cm); q.list = []; }
          const cc = new T.Mesh(new T.PlaneGeometry(cw * 2, len), ceilM.mat); cc.rotation.x = Math.PI / 2; cc.position.set(0, H, z0 + len / 2); w.add(cc);
          const sconces = [];
          for (let k = 0; k < 5; k++) { const s = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), new T.MeshBasicMaterial({ color: 0xffd090 })); s.material.userData.own = true; s.position.set(cw - 0.2, 2, z0 + 3 + k * seg); w.add(s); sconces.push(s); }
          const cl = new T.PointLight(0xffc880, 4, 9, 1.8); w.add(cl);
          let loops = 0;
          w.each(() => {
            const B = C.body.pos;
            cl.position.set(0.5, 2, z0 + 3 + Math.round((B.z - z0 - 3) / seg) * seg);
            if (B.z > z0 + seg * 3 && Math.abs(B.x) < cw) {
              B.z -= seg * 2; loops++; dl.anomaly.seen('houseLoops'); dl.psyche.observe('loop');
              if (loops === 3) sconces.forEach((s) => s.material.color.set(0x60a0ff));
              if (loops === 5) C.filters.to({ hue: C.F.hue + 1.2, warp: 0.004 });
              if (loops >= 7) dl.director.link({ kind: 'edge', motifs: ['loop', 'empty', 'night'], key: 'lamp:corridor', label: 'walked the corridor until it let me go' });
            }
          });
        }
        // ---- the bulb goes out while you look away; the ceiling rises while you do not look up
        w.each((dt, t) => {
          bulbPivot.rotation.z = Math.sin(t * 1.1) * 0.22; bulbPivot.rotation.x = Math.sin(t * 0.7) * 0.12;
          bulbPivot.position.y = ceilY.v;
          if (m.anoms.has('bulbOut')) { const seen = dl.player.sees(bulb.getWorldPosition(new T.Vector3()), 0.3); if (!seen && Math.random() < dt * 0.25) { bulbL.visible = !bulbL.visible; bulb.visible = bulbL.visible; if (!w.data.bulbSeen) { w.data.bulbSeen = true; dl.anomaly.seen('bulbOut'); } } }
          if (m.anoms.has('roomGrows') && C.body.pitch < 0.4) { ceilY.v = Math.min(H * 3, ceilY.v + dt * 0.03); ceil.position.y = ceilY.v; if (ceilY.v > H + 1 && !w.data.growSeen && C.body.pitch > 0.3) { w.data.growSeen = true; dl.anomaly.seen('roomGrows'); } }
        });
        // ---- standing: flat floor inside, the boxes are the walls
        w.ground = (x, z) => (Math.abs(x) <= HALF + 0.3 && z >= -HALF - 0.3 && z <= HALF + (m.anoms.has('houseLoops') ? 31 : 0.3)) ? 0 : -60;
        w.room = 60;
        // ---- anchors
        const bc = bedAt || [0, 0];
        w.anchor('start', bc[0] - 1.2, 0, bc[1] - 0.3, Math.PI / 2, ['spawn', 'sleep']);
        w.anchor('hall', 0, 0, -HALF + 1.5, Math.PI, ['spawn', 'door', 'home']);
        w.anchor('middle', 0.8, 0, 0.8, lr.range(0, TAU), ['spawn', 'being']);
        for (let i = 0; i < 3; i++) { const q = lr.int(0, 8); w.anchor('room' + i, -HALF + (q % 3) * RS + RS / 2, 0, -HALF + Math.floor(q / 3) * RS + RS / 2, 0, ['being', 'sleep', i === 0 ? 'far' : 'watch']); }
        w.data.bed = bc;
      }
    });
    return {};
  });
