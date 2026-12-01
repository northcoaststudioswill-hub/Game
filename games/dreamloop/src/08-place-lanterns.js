
  /* ================================================================ PLACE: the lanterns (layered sprites)
     A night market on a path through a forest, made almost entirely of painted cut-outs: thousands of billboard
     sprites (trees, grass, stalls, paper lanterns, masked figures, foxes, moths, kites) in one instanced draw, lit by
     the lanterns themselves. The ground is a height field; the world repeats every 150 m along the path, so the
     path can loop without a seam.
     Anomalies: the cut-outs show other drawings on their backs (paperBacks), lanterns creep after you while unseen
     (lanternFollow), the path comes round again (endlessPath), figures turn into other things when you look away
     (spriteSwap). */
  DL.module('lanterns', (dl) => {
    const PER = 150, K = TAU / PER;
    const pathX = (z) => Math.sin(z * K * 2) * 9 + Math.sin(z * K * 5 + 1) * 3;
    function height(x, z) {
      const raw = (fbm(x * 0.03 + Math.cos(z * K) * 4 + 10, Math.sin(z * K) * 4 + 10, 4) - 0.5) * 7;
      const d = Math.abs(x - pathX(z));
      return raw * smooth((d - 2.5) / 8) + 0.0;
    }
    dl.world.define({
      id: 'lanterns', name: 'a night market in a forest', short: 'the lantern market', color: '#ff9040',
      motifs: { light: 1, forest: 1, warm: 0.8, crowd: 0.5, home: 0.4, music: 0.5, toy: 0.5, night: 0.7, mask: 0.6, water: 0.3, childhood: 0.5 },
      anomalies: ['paperBacks', 'lanternFollow', 'endlessPath', 'spriteSwap'],
      look: (m) => ({ sky: { top: 0x02030a, mid: 0x0a1428, bot: 0x2a2440, stars: 1, nebula: 0.2, aurora: 0, moonSize: 0.025, moonDir: [0.4, 0.35, -1] },
        fog: [0x0c1220, 6, 48], hemi: 0.9, filters: { bloom: 0.55, chroma: 0.002, feedback: 0.12, grain: 0.06, vignette: 0.65 } }),
      bed: (m) => [{ type: 'crickets', k: 0.5 }, { type: 'wind', f: 300, k: 0.2 }, { type: 'crowd', k: 0.15 }, { type: 'chimes', k: 0.4 }, { type: 'distant', sounds: ['chime', 'crossing'], k: 0.2 }],
      music: (m, r) => ({ inst: r.pick(['flute', 'marimba', 'musicbox']), tempo: 1.4, k: 0.45, density: 0.6, transpose: r.pick([0, 2, -3]) }),
      build(w, m, r) {
        const lr = rngOf('lanterns', m.layoutSeed), C = dl.core;
        const dens = m.sparse ? 0.45 : 1;
        // ---- the ground: periodic along z, a lighter path winding through it
        const ZL = 115, geo = new T.PlaneGeometry(150, ZL * 2, 110, 170); geo.rotateX(-Math.PI / 2);
        const pa = geo.attributes.position, colors = new Float32Array(pa.count * 3), c = new T.Color();
        for (let i = 0; i < pa.count; i++) {
          const x = pa.getX(i), z = pa.getZ(i), h = height(x, z); pa.setY(i, h);
          const d = Math.abs(x - pathX(z)), path = 1 - smooth((d - 1.6) / 1.4);
          c.setRGB(0.07 + fbm(x * 0.3, z * 0.3, 2) * 0.05, 0.12 + fbm(x * 0.2 + 3, z * 0.2, 2) * 0.07, 0.09); c.lerp(new T.Color(0.32, 0.25, 0.18), path);
          colors.set([c.r, c.g, c.b], i * 3);
        }
        geo.setAttribute('color', new T.BufferAttribute(colors, 3)); geo.computeVertexNormals();
        const ground = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })); ground.material.userData.own = true; w.add(ground);
        // ---- the sprites
        const field = dl.gfx.spriteField(dl.gfx.atlas(m.layoutSeed % 7));
        const ZS = PER / 2;   // items are generated in one period, then copied past each end
        const items = [];
        const put = (cell, x, z, wd, ht, o) => items.push([cell, x, z, wd, ht, o || {}]);
        const flip = m.anoms.has('paperBacks');
        for (let i = 0; i < 2600 * dens; i++) {
          const z = lr.range(-ZS, ZS), side = lr.sign(), x = pathX(z) + side * lr.range(4, 60);
          const kind = lr.pick(['pine', 'pine', 'round', 'willow']), s = lr.range(5, 10);
          put(kind, x, z, s * 0.7, s, { sway: lr.range(0.2, 0.6), tint: [lr.range(0.7, 1), lr.range(0.8, 1), lr.range(0.8, 1)], back: flip ? lr.pick(['figure', 'mask', 'fox', 'moth']) : undefined, tree: true });
        }
        for (let i = 0; i < 2200 * dens; i++) { const z = lr.range(-ZS, ZS), x = pathX(z) + lr.sign() * lr.range(1.5, 30); put(lr.chance(0.75) ? 'grass' : 'bush', x, z, lr.range(0.8, 1.6), lr.range(0.6, 1.1), { sway: 0.5 }); }
        for (let i = 0; i < 140; i++) { const z = lr.range(-ZS, ZS), x = pathX(z) + lr.sign() * lr.range(3, 25); put('mushroom', x, z, 0.8, 0.8, { glow: 0.85 }); }
        // stalls with strings of lanterns, figures behind the counters, gates over the path
        const stalls = [], lanterns = [];
        for (let z = -ZS + 4; z < ZS; z += lr.range(7, 11)) {
          const side = lr.sign(), x = pathX(z) + side * 3.6;
          put('stall', x, z, 3.2, 3.0, { glow: 0.25 });
          if (lr.chance(0.7)) put(lr.chance(0.5) ? 'figure' : 'mask', x + side * 0.6, z + 0.3, 1.0, lr.chance(0.5) ? 1.9 : 1.0, { figure: true });
          stalls.push({ x, z, side, item: lr.pick(STALL) });
          for (let k = 0; k < 4; k++) { const lx = lerp(x, pathX(z) - side * 3.6, k / 3), ly = 3.2 + Math.sin(k / 3 * Math.PI) * -0.4; put('lantern', lx, z, 0.8, 0.9, { glow: 1, sway: 0.3, y: ly, lantern: true }); lanterns.push([lx, ly, z]); }
          if (lr.chance(0.3)) put('glyph', x - side * 0.2, z - 1.2, 0.6, 2.2, { glow: 0.2 });
          if (lr.chance(0.4)) put('lamp', pathX(z) - side * 2.6, z + 2, 1.2, 4.2, { glow: 1, lantern: true });
        }
        const gates = [];
        for (let z = -ZS + 20; z < ZS; z += 37) { put('gate', pathX(z), z, 7, 6.4, { glow: 0.15 }); gates.push(z); }
        for (let i = 0; i < 12; i++) { const z = lr.range(-ZS, ZS); put('fox', pathX(z) + lr.sign() * lr.range(3, 12), z, 1.2, 1.2, { figure: true }); }
        for (let i = 0; i < 14; i++) { const z = lr.range(-ZS, ZS); put('kite', pathX(z) + lr.range(-30, 30), z, 2, 2.4, { y: lr.range(14, 26), sway: 0.8, glow: 0.4 }); }
        // copy the near ends past the far ends (the path repeats every period)
        const all = items.slice();
        for (const it of items) { if (it[2] < -ZS + 40) all.push([it[0], it[1], it[2] + PER, it[3], it[4], it[5]]); else if (it[2] > ZS - 40) all.push([it[0], it[1], it[2] - PER, it[3], it[4], it[5]]); }
        const trees = [], figures = [], lanternIdx = [];
        for (const [cell, x, z, wd, ht, o] of all) {
          const y = o.y !== undefined ? height(x, z) + o.y : height(x, z) - 0.05;
          const i = field.add(cell, x, y, z, wd, ht, o);
          if (o.tree) trees.push([x, z]);
          if (o.figure) figures.push(i);
          if (o.lantern) lanternIdx.push(i);
        }
        if (flip) field.mat.uniforms.uFlip.value = 1;
        w.add(field.build());
        // fireflies
        const N = 1800, fp = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) { const z = lr.range(-ZS - 40, ZS + 40); fp.set([pathX(z) + lr.range(-25, 25), 0, z], i * 3); fp[i * 3 + 1] = height(fp[i * 3], z) + lr.range(0.3, 4); }
        const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3));
        const flies = new T.Points(fg, new T.PointsMaterial({ size: 0.09, color: 0xd8ff80, map: dl.gfx.GLOW, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
        flies.material.userData.own = true; flies.frustumCulled = false; w.add(flies);
        // four real lights follow the nearest lanterns (they light the ground); six light the sprites
        const pls = [0, 1, 2, 3].map(() => w.light(0xffa050, 1.6, 12, 0, -50, 0));
        let lightT = 0;
        // ---- touchables: stalls, gates, a pond, the figures
        for (const s of stalls) w.touch({ at: new T.Vector3(s.x, height(s.x, s.z) + 1.2, s.z), r: 1.4, reach: 3.5, key: 'lanterns:' + s.item.key, verb: s.item.verb, motifs: s.item.motifs, use: () => s.item.use(s) });
        for (const z of gates) w.zone({ x0: pathX(z) - 2.5, x1: pathX(z) + 2.5, z0: z - 0.4, z1: z + 0.4 }, () => {
          w.data.gatesPassed = (w.data.gatesPassed || 0) + 1;
          dl.audio.play('chimeUp', { k: 0.5 });
          C.filters.to({ hue: C.F.hue + 0.5 });
          if (w.data.gatesPassed >= 3) dl.director.link({ kind: 'door', motifs: ['door', 'red', 'light'], key: 'lanterns:gate', label: 'walked under the third gate' });
        });
        const pz = lr.range(-40, 40), px = pathX(pz) + 9;
        const pond = new T.Mesh(new T.CircleGeometry(3.2, 28), new T.MeshBasicMaterial({ color: 0x18304a })); pond.material.userData.own = true; pond.rotation.x = -Math.PI / 2; pond.position.set(px, height(px, pz) + 0.05, pz); w.add(pond);
        const moonIn = new T.Mesh(new T.CircleGeometry(0.5, 16), new T.MeshBasicMaterial({ color: 0xfff4d0 })); moonIn.material.userData.own = true; moonIn.rotation.x = -Math.PI / 2; moonIn.position.set(px + 0.8, pond.position.y + 0.01, pz - 0.6); w.add(moonIn);
        w.touch({ at: moonIn, r: 0.8, reach: 4, key: 'lanterns:pond', verb: 'reach for the moon', motifs: ['water', 'sky', 'night'], use: () => dl.director.link({ kind: 'water', motifs: ['water', 'sky'], key: 'lanterns:pond', label: 'reached for the moon in the pond' }) });
        // ---- standing: the height field; trees and stalls stop you
        const grid = new Map(), cellOf = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4);
        for (const [x, z] of trees) { const k = cellOf(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z]); }
        w.ground = (x, z) => height(x, z);
        w.blocked = (x, z) => { if (Math.abs(x) > 72) return true; for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const l = grid.get((Math.floor(x / 4) + i) + ',' + (Math.floor(z / 4) + k)); if (l) for (const t of l) if (Math.hypot(t[0] - x, t[1] - z) < 0.55) return true; } return false; };
        for (const s of stalls) w.box(s.x - 1.2, height(s.x, s.z) - 1, s.z - 1.0, s.x + 1.2, height(s.x, s.z) + 1.2, s.z + 1.0);
        // ---- anchors
        w.anchor('start', pathX(-50), height(pathX(-50), -50), -50, Math.PI, ['spawn']);
        w.anchor('mid', pathX(0), height(pathX(0), 0), 0, Math.PI, ['spawn', 'being']);
        w.anchor('pond', px - 4, height(px - 4, pz), pz, -Math.PI / 2, ['water', 'spawn', 'sleep']);
        w.anchor('far', pathX(40), height(pathX(40), 40), 40, 0, ['far', 'watch', 'being']);
        w.anchor('forest', pathX(10) + 14, height(pathX(10) + 14, 10), 10, 0, ['being', 'sleep']);
        w.anchor('sky', pathX(-30), 16, -30, Math.PI, ['sky']);
        // ---- each frame
        const camP = C.camera.position;
        w.each((dt, t) => {
          field.tick(t, C.scene.fog);
          // the six lanterns nearest her light the cut-outs; four light the ground
          lightT -= dt;
          if (lightT <= 0) {
            lightT = 0.4;
            const near = lanterns.map((l) => [l, (l[0] - camP.x) ** 2 + (l[2] - camP.z) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 6);
            near.forEach((q, i) => { field.lights.pos[i].set(q[0][0], q[0][1], q[0][2]); field.lights.col[i].setRGB(1.6, 0.8, 0.35); if (pls[i]) pls[i].position.set(q[0][0], q[0][1] - 0.3, q[0][2]); });
            field.mat.uniforms.uAmb.value.setRGB(0.24, 0.26, 0.38);
          }
          const fpos = fg.attributes.position.array; for (let i = 0; i < N; i += 7) fpos[i * 3 + 1] += Math.sin(t * 2 + i) * 0.004; fg.attributes.position.needsUpdate = true;
          // the path comes round again
          if (m.anoms.has('endlessPath')) {
            const B = C.body.pos;
            if (B.z > ZS) { B.z -= PER; dl.beings.shift(0, -PER); loopSeen(); } else if (B.z < -ZS) { B.z += PER; dl.beings.shift(0, PER); loopSeen(); }
          }
          if (m.anoms.has('lanternFollow') && lanternIdx.length) {
            for (let n = 0; n < 6; n++) {
              const i = lanternIdx[(Math.floor(t * 10) * 6 + n) % lanternIdx.length], it = field.items[i];
              if (dl.player.sees(new T.Vector3(it.x, it.y, it.z), 0.6)) continue;
              const dx = camP.x - it.x, dz = camP.z - it.z, d = Math.hypot(dx, dz);
              if (d > 3 && d < 30) { field.move(i, it.x + dx / d * 0.05, it.y, it.z + dz / d * 0.05); w.data.crept = (w.data.crept || 0) + 1; if (w.data.crept === 400) dl.anomaly.seen('lanternFollow'); }
            }
          }
          if (m.anoms.has('spriteSwap') && figures.length && Math.random() < dt * 2) {
            const i = figures[Math.floor(Math.random() * figures.length)], it = field.items[i];
            if (!dl.player.sees(new T.Vector3(it.x, it.y + 0.8, it.z), 1)) { field.setCell(i, lr.pick(['figure', 'mask', 'fox', 'moth', 'lantern'])); w.data.swaps = (w.data.swaps || 0) + 1; if (w.data.swaps === 8) dl.anomaly.seen('spriteSwap'); }
          }
          if (flip && !w.data.flipSeen && t > 15) { w.data.flipSeen = true; dl.anomaly.seen('paperBacks'); }
        });
        function loopSeen() { m.loops = (m.loops || 0) + 1; dl.anomaly.seen('endlessPath'); dl.psyche.observe('loop'); }
      }
    });
    // What the stalls hold.
    const STALL = [
      { key: 'mask', verb: 'try on a mask', motifs: ['mask', 'mirror', 'eye'], use: () => { dl.core.filters.now({ flash: 0.6 }); dl.core.filters.to({ flash: 0, kaleido: 0 }); dl.director.link({ kind: 'mirror', motifs: ['mask', 'mirror'], key: 'lanterns:mask', delay: 0.8, label: 'tried on a paper mask' }); } },
      { key: 'goldfish', verb: 'take the goldfish', motifs: ['water', 'childhood', 'warm'], use: () => dl.director.link({ kind: 'water', motifs: ['water', 'childhood'], key: 'lanterns:goldfish', label: 'carried a goldfish in a bag' }) },
      { key: 'sweets', verb: 'take a sweet', motifs: ['childhood', 'warm', 'home'], use: () => dl.director.link({ kind: 'home', motifs: ['childhood', 'home'], key: 'lanterns:sweets', label: 'ate a sweet from the stall' }) },
      { key: 'paperlantern', verb: 'light a lantern', motifs: ['light', 'sky'], use: () => dl.director.link({ kind: 'sky', motifs: ['light', 'sky'], key: 'lanterns:sky', delay: 1, label: 'lit a lantern and went up with it' }) },
      { key: 'fortune', verb: 'draw a fortune', motifs: ['paper', 'eye'], use: () => dl.ui.letter(dl.ui.fortune()) },
      { key: 'windup', verb: 'wind the bird', motifs: ['toy', 'sky', 'machine'], use: () => { dl.audio.play('chimeUp'); dl.director.link({ kind: 'thing', motifs: ['toy', 'sky'], key: 'lanterns:bird', delay: 1.2, label: 'wound up a tin bird' }); } }
    ];
    return { height, pathX };
  });
