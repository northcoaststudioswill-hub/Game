
  /* ================================================================ ENV
     The place library. Each place is its own file (06-place-*.js) and registers itself:

       ds.env.define({ id, name, short, color, motifs: { home: 0.9, ... }, base: { time, weather },
         sky(m) -> setSky spec, bed(m) -> ambience layers, music(m, r) -> music piece, build(w, m, r) })

     build() places anchors (w.anchor(name, x, y, z, yaw, tags)): 'start' at least, and entrances tagged by how a dream
     can arrive (door, window, sky, vehicle, photo, sleep, water). Places share props from here (trees, cars, lamps,
     poles) and react to the mutation (m): the time of day, weather, age, scale, what is missing, what moved. */
  DS.module('env', (ds) => {
    const PLACES = {}, ORDER = [];
    function define(p) { PLACES[p.id] = Object.assign({ motifs: {}, base: {} }, p); ORDER.push(p.id); }

    // ---- time of day: a place's own sky, pushed toward night, day or dawn when the mutation asks
    const TIMES = {
      dusk: { top: 0x2a1f52, mid: 0xe1879b, bot: 0xffb27a, ground: 0x3b2a40, sun: [205, 4], sunCol: 0xffd6a0, sunSize: 0.45, clouds: 0.55, cloudCol: 0xff9fae, stars: 0.15, fog: [0xc98d9d, 14, 95], hemi: [0xffc7b8, 0x50405a, 1.05], light: [0xffb88a, 1.1] },
      night: { top: 0x04050e, mid: 0x15193a, bot: 0x2d2950, ground: 0x0b0b14, sun: [140, 28], sunCol: 0xdfe6ff, sunSize: 0.35, clouds: 0.25, cloudCol: 0x2a2d55, stars: 1, fog: [0x14162c, 6, 60], hemi: [0x5a64a8, 0x10101a, 0.55], light: [0x8090d0, 0.35] },
      day: { top: 0x3f7fd8, mid: 0x9fcaf0, bot: 0xe3eef2, ground: 0x8c8a80, sun: [150, 55], sunCol: 0xfffbe8, sunSize: 0.5, clouds: 0.6, cloudCol: 0xffffff, stars: 0, fog: [0xc6dcec, 30, 150], hemi: [0xe8f2ff, 0x8a8478, 1.15], light: [0xfff4e0, 1.25] },
      noon: { top: 0x2f8ae0, mid: 0x88c8f8, bot: 0xd8f0ff, ground: 0x9a9a88, sun: [180, 70], sunCol: 0xffffff, sunSize: 0.45, clouds: 0.35, cloudCol: 0xffffff, stars: 0, fog: [0xbfe0f6, 40, 170], hemi: [0xffffff, 0x9a9a88, 1.25], light: [0xffffff, 1.3] },
      dawn: { top: 0x5a7ab8, mid: 0xc8b8d8, bot: 0xffd8b0, ground: 0x5a5868, sun: [70, 3], sunCol: 0xfff0d0, sunSize: 0.4, clouds: 0.5, cloudCol: 0xffd8d0, stars: 0.05, fog: [0xd2c4d4, 16, 100], hemi: [0xf0e0f0, 0x605868, 0.95], light: [0xffe0c0, 0.9] },
      afternoon: { top: 0x4a86c8, mid: 0xb8d4e0, bot: 0xfff0c8, ground: 0x8a8070, sun: [235, 18], sunCol: 0xfff0c0, sunSize: 0.6, clouds: 0.5, cloudCol: 0xfff8f0, stars: 0, fog: [0xd8e0dc, 30, 140], hemi: [0xfff4e0, 0x7a7060, 1.1], light: [0xffe8c0, 1.2] }
    };
    function skyFor(time, over) {
      const s = Object.assign({}, TIMES[time] || TIMES.day, over || {});
      return s;
    }
    // Weather changes the sky a little and adds particles (the director runs them around the camera).
    function weatherSky(s, m) {
      const out = Object.assign({}, s);
      if (m.weather === 'fog') out.fog = [s.fog[0], 2, 26];
      if (m.weather === 'snow') { out.fog = [m.time === 'night' ? 0x2a3048 : 0xd8dce8, 4, 55]; out.clouds = 0.9; out.cloudCol = 0xe8ecf4; out.stars = 0; }
      if (m.weather === 'rain') { out.fog = [0x4a5460, 5, 50]; out.clouds = 1; out.cloudCol = 0x5a6070; out.sunKind = 'none'; out.stars = 0; out.top = 0x2a3038; out.mid = 0x5a6470; out.bot = 0x707880; out.hemi = [0x9098a8, 0x303438, 0.7]; out.light = [0xa0a8b8, 0.4]; }
      if (m.weather === 'ash') { out.fog = [0x8a7a70, 4, 40]; out.top = 0x4a3a38; out.mid = 0x9a8070; out.bot = 0xb09880; out.clouds = 0.8; out.cloudCol = 0x6a5a50; }
      if (m.weather === 'petals') { out.cloudCol = 0xffd0e0; }
      if (m.lightsOut) { out.hemi = [out.hemi[0], out.hemi[1], out.hemi[2] * 0.45]; out.light = [out.light[0], out.light[1] * 0.3]; }
      if (m.watchingSun) out.sunKind = 'eye';
      return out;
    }

    // ---- shared props, written with the builder (so they work full size and in miniature)
    const P = {};
    P.ground = (w, m, base, o) => {   // the ground's material, snowed on or aged by the mutation
      o = o || {};
      if (m.weather === 'snow' && !o.indoor) return w.mat('noise', { c: 0xe6eaf2, k: 0.3 }, { texOpts: { tile: 4 } });
      return w.mat(base.kind, base.paint, { texOpts: { tile: base.tile } });
    };
    P.tree = (w, x, z, s, r, o) => {
      o = o || {};
      s = s || 1;
      const leaf = o.leaf || w.mat('leaves', { c: o.c || r.pick([0x3f6a3a, 0x4a7a3c, 0x365c40, 0x5a7c36]) });
      const bark = w.mat('bark', { c: 0x5a4636 });
      const h = (2.2 + r() * 1.4) * s;
      w.cyl(x, 0, z, 0.18 * s, h, bark, { seg: 6, solid: !o.noCollide });
      if (o.kind === 'pine') { for (let i = 0; i < 3; i++) w.cone(x, h * 0.55 + i * 1.1 * s, z, (1.8 - i * 0.45) * s, 1.8 * s, leaf, { seg: 7 }); return; }
      w.blob(x, h + 0.8 * s, z, 1.6 * s, leaf, { sy: 0.85, jitter: 0.2 });
      w.blob(x + r.range(-0.8, 0.8) * s, h + 1.7 * s, z + r.range(-0.8, 0.8) * s, 1.1 * s, leaf, { jitter: 0.2 });
      if (m0(w).weather === 'snow') w.blob(x, h + 2.2 * s, z, 0.9 * s, w.col(0xeef2f8), { sy: 0.5 });
    };
    const m0 = (w) => w.m || {};
    P.car = (w, x, z, ry, color, r) => {
      const body = w.mat('metal', { c: color }), dark = w.col(0x1c1f28), chrome = w.col(0xb8bcc4);
      const along = Math.abs(Math.sin(ry)) > 0.5;   // turned 90 degrees: long along x
      const L = 4.2, W = 1.8;
      const sx = along ? L : W, sz = along ? W : L;
      w.box(x, 0.3, z, sx, 0.75, sz, body);
      w.box(x, 1.05, z, along ? L * 0.55 : W * 0.92, 0.6, along ? W * 0.92 : L * 0.55, w.col(0x2a3040), { solid: false });
      w.box(x, 1.62, z, along ? L * 0.5 : W * 0.86, 0.06, along ? W * 0.86 : L * 0.5, body, { solid: false });
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const wx = x + (along ? a * L * 0.33 : b * W * 0.45), wz = z + (along ? b * W * 0.45 : a * L * 0.33);
        w.cyl(wx, 0.02, wz, 0.32, 0.25, dark, { seg: 8, rz: Math.PI / 2, ry: along ? 0 : Math.PI / 2, solid: false });
      }
      w.box(x + (along ? L / 2 : 0), 0.55, z + (along ? 0 : L / 2), along ? 0.05 : W * 0.8, 0.12, along ? W * 0.8 : 0.05, chrome, { solid: false });
      w.collider(x, 0, z, sx, 1.4, sz);
    };
    P.lamp = (w, x, z, h, on, side) => {
      const pole = w.col(0x3a3c44);
      w.cyl(x, 0, z, 0.08, h, pole, { seg: 6, solid: true });
      w.box(x + side * 0.6, h - 0.1, z, 1.3, 0.08, 0.1, pole, { solid: false });
      const head = w.box(x + side * 1.2, h - 0.35, z, 0.5, 0.25, 0.32, on ? w.glow(0xfff0b0) : w.col(0x60646c), { solid: false, dyn: true });
      return head;
    };
    P.pole = (w, x, z, h) => {
      const wood = w.mat('bark', { c: 0x4a3a2e });
      w.cyl(x, 0, z, 0.13, h, wood, { seg: 6, solid: true });
      w.box(x, h - 0.6, z, 2.2, 0.1, 0.12, wood, { solid: false });
      w.box(x, h - 1.1, z, 1.6, 0.1, 0.12, wood, { solid: false });
    };
    // Sagging wires between pole tops: lines (one pixel wide at any distance, like the old games).
    P.wires = (w, pts, color) => {
      const g = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, px = -(b[2] - a[2]) / L, pz = (b[0] - a[0]) / L;
        for (const off of [-0.9, 0, 0.9]) for (let k = 0; k < 8; k++) {
          const t0 = k / 8, t1 = (k + 1) / 8;
          const sag = (t) => -Math.sin(t * Math.PI) * 0.7;
          g.push(lerp(a[0], b[0], t0) + px * off, lerp(a[1], b[1], t0) + sag(t0), lerp(a[2], b[2], t0) + pz * off, lerp(a[0], b[0], t1) + px * off, lerp(a[1], b[1], t1) + sag(t1), lerp(a[2], b[2], t1) + pz * off);
        }
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(g, 3));
      const line = new T.LineSegments(geo, new T.LineBasicMaterial({ color: color || 0x1a1418 }));
      w.add(line);
      return line;
    };
    P.bench = (w, x, z, ry) => {
      const wood = w.mat('wood', { c: 0x8a5a3a }), iron = w.col(0x2a2c30);
      const along = Math.abs(Math.sin(ry)) > 0.5;
      w.box(x, 0.42, z, along ? 0.5 : 1.8, 0.07, along ? 1.8 : 0.5, wood);
      w.box(x + (along ? Math.sin(ry) * -0.22 : 0), 0.5, z + (along ? 0 : Math.cos(ry) * -0.22), along ? 0.06 : 1.8, 0.45, along ? 1.8 : 0.06, wood, { solid: false });
      for (const s of [-0.75, 0.75]) w.box(x + (along ? 0 : s), 0, z + (along ? s : 0), 0.08, 0.42, 0.08, iron, { solid: false });
    };
    P.vending = (w, x, z, ry, color, label) => {
      const m = w.box(x, 0, z, 0.9, 1.85, 0.75, w.mat('metal', { c: color || 0xd83a3a }), { ry, dyn: true });
      w.collider(x, 0, z, 0.9, 1.85, 0.9);
      const f = new T.Mesh(new T.PlaneGeometry(0.62, 1.1), ds.look.mat(ds.look.textTex(label || 'COLD\nDRINKS', { bg: '#f8f4e8', fg: '#c82828', w: 64, h: 112 }), 0xffffff, { glow: true }));
      f.position.set(0, 0.15, 0.38); m.add(f);
      return m;
    };
    // Snow, rain, ash or petals falling around the camera.
    function particles(kind, k) {
      const n = Math.round((kind === 'rain' ? 900 : 600) * (k || 1));
      const pos = new Float32Array(n * 3), seed = rngOf('particles', kind);
      for (let i = 0; i < n; i++) { pos[i * 3] = seed.range(-18, 18); pos[i * 3 + 1] = seed.range(0, 16); pos[i * 3 + 2] = seed.range(-18, 18); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const col = { snow: 0xffffff, rain: 0x9fb0c8, ash: 0x5a5250, petals: 0xffb0c8, dust: 0xfff0c0, motes: 0xc0f0ff }[kind] || 0xffffff;
      const mat = new T.PointsMaterial({ color: col, size: kind === 'rain' ? 0.05 : kind === 'petals' ? 0.12 : 0.09, sizeAttenuation: true, fog: true, transparent: kind === 'motes', opacity: 0.8 });
      const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.userData.noBatch = true;
      const fall = { snow: 1.1, rain: 14, ash: 0.6, petals: 0.8, dust: 0.15, motes: -0.2 }[kind] || 1;
      const drift = { snow: 0.6, rain: 0.2, ash: 0.4, petals: 1.4, dust: 0.3, motes: 0.3 }[kind] || 0.4;
      pts.userData.tick = (dt, t) => {
        const c = gb.render.camera.position, p = geo.attributes.position.array;
        for (let i = 0; i < n; i++) {
          let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
          y -= fall * dt * (0.7 + (i % 7) * 0.07); x += Math.sin(t * 0.7 + i) * drift * dt; z += Math.cos(t * 0.5 + i * 1.3) * drift * dt * 0.6;
          if (y < c.y - 4) y += 20; if (y > c.y + 16) y -= 20;
          if (x < c.x - 18) x += 36; if (x > c.x + 18) x -= 36; if (z < c.z - 18) z += 36; if (z > c.z + 18) z -= 36;
          p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
        }
        geo.attributes.position.needsUpdate = true;
      };
      return pts;
    }
    return { define, PLACES, ORDER, get: (id) => PLACES[id], list: () => ORDER.slice(), TIMES, skyFor, weatherSky, P, particles };
  });
