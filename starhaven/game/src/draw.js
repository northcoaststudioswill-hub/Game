// Starhaven — drawing. Placeholder art with a fixed direction: moody painted-style depth behind,
// a near-black play layer with lit edges, and a bright, clearly outlined Wren in front.
// Each place has its own palette (DESIGN.md "Palette by place"): the Deep in pale greens and roses,
// the road at dusk in violet and rose, Starhaven in night blues and starlight gold, the Thornwood in cold blue.
(function (SH) {
  const PAL = {
    star: '#ffffff', starDim: '#a9b8ff',
    plank: '#29233f', plankTop: '#cbb8ff',
    thornDark: '#0c0a16', thornMid: '#2a2244', thornTip: '#e0d4ff',   // the Eclipse's black glass
    gold: '#ffd27a', goldDeep: '#d9973f', warm: '#ffe9a8',
    hair: '#e0703f', hairDark: '#a8452a', skin: '#f6dcc6', tunic: '#2f8f7a', tunicDark: '#1f6656',
    cloak: '#2c3d74', cloakRim: '#9fc2ff', legs: '#3b3150', boots: '#6a4430', blade: '#eef8ff',
    sprite: '#1c1830', spriteRim: '#a898e8', spriteEye: '#e8e0ff', spriteAngry: '#ff8a3a',   // glasslings: black glass, lit edges
  };
  SH.PAL = PAL;

  const THEMES = {
    deep: {
      sky: ['#05040c', '#0c0a1a', '#151228', '#1e1a36'], stars: true, far: 'void', mid: 'shards',   // the Umbra: the dark between stars, floored with black glass
      farA: '#16132a', farB: '#0e0c1e', midC: '#090714', mist: 'rgba(170,150,255,0.10)', glow: 'rgba(190,150,255,0.20)',
      ground: '#07060e', speck: '#1c1a30', edgeLight: '#e0d8ff', edgeMid: '#5a5290', grass: '#a898e8', grassDark: '#4a427a', side: '#18152c',
      motes: ['#e0d8ff', '#ffd8f0'],
    },
    dusk: {
      sky: ['#0d0c26', '#2a2058', '#5a3270', '#9a5070'], stars: true, far: 'clouds', mid: 'trees', consts: true,
      farA: '#2e2560', farB: '#221b4a', midC: '#16123a', mist: 'rgba(255,150,170,0.12)',
      ground: '#0b0a18', speck: '#151230', edgeLight: '#ffd6e0', edgeMid: '#8a5a8a', grass: '#7aa89a', grassDark: '#3f6a66', side: '#241c46',
      motes: ['#ffe9a8', '#ffc0d0'],
    },
    city: {
      sky: ['#070a22', '#151a48', '#2a2a60', '#3a3270'], stars: true, far: 'clouds', mid: 'spires', consts: true,
      farA: '#1e2458', farB: '#161b46', midC: '#121540', mist: 'rgba(150,140,230,0.12)',
      ground: '#0b0b1a', speck: '#141632', edgeLight: '#e6dcff', edgeMid: '#6a62a8', grass: '#6a7ab8', grassDark: '#3a4278', side: '#22264e',
      motes: ['#ffe9a8', '#fff6d8'],
    },
    winter: {
      sky: ['#46557e', '#7a8cbc', '#b4c2e2', '#e2eafa'], stars: false, far: 'mountains', mid: 'pines', snow: true, horizon: true,
      farA: '#8a9ac4', farB: '#6a7aa6', midC: '#34405e', mist: 'rgba(255,255,255,0.22)',
      ground: '#1a2236', speck: '#222c44', edgeLight: '#ffffff', edgeMid: '#c8d6f0', grass: '#ffffff', grassDark: '#dfe8f8', side: '#2a3450',
      motes: ['#ffffff', '#e8f0ff'],
    },
    mountain: {
      sky: ['#1c2433', '#3a4a62', '#7a8aa6', '#c8d2e2'], stars: false, far: 'mountains', mid: 'pines', snow: true, cloudSea: true,
      farA: '#5a6a86', farB: '#44526e', midC: '#232c3c', mist: 'rgba(220,230,245,0.18)',
      ground: '#141a24', speck: '#1c2432', edgeLight: '#ffffff', edgeMid: '#9aa6c0', grass: '#e8eef8', grassDark: '#b8c4d8', side: '#2a3446',
      motes: ['#ffffff', '#dfe8f8'],
    },
    thornwood: {   // the Rim: the north edge of Starhaven's island, open to the sky, where the Eclipse's glass creeps in
      sky: ['#080a24', '#1a1c4c', '#34306a', '#5a4a86'], stars: true, far: 'clouds', mid: 'shards', consts: true,
      farA: '#3a3470', farB: '#262256', midC: '#141230', mist: 'rgba(170,150,255,0.14)', glow: 'rgba(170,140,255,0.18)',
      ground: '#0a0b17', speck: '#121430', edgeLight: '#c3cdff', edgeMid: '#56609c', grass: '#5ba39a', grassDark: '#2f6a66', side: '#20264d',
      motes: ['#cfe0ff', '#ffe9a8'],
    },
    library: {   // Starhaven's Library: lamplight on old wood, shelves going up into the dark
      sky: ['#0e0806', '#1e120c', '#2e1c12', '#3c2616'], stars: false, far: 'hall', mid: 'stacks',
      farA: '#2a1a12', farB: '#20140d', midC: '#170e09', mist: 'rgba(255,190,120,0.10)', glow: 'rgba(255,190,110,0.22)',
      ground: '#0b0705', speck: '#2e1d13', edgeLight: '#ffe2b0', edgeMid: '#a8784a', grass: '#c89a5a', grassDark: '#7a5a3a', side: '#2a1a12',
      motes: ['#ffe9a8', '#fff6d8'],
    },
  };
  SH.THEMES = THEMES;

  // Deterministic random so the art is the same every time.
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  const D = { off: {} };
  let room, layers = { bg: {}, fg: {}, haze: {} };

  D.init = function (r, viewW) {
    room = r;
    const def = r.def;
    layers.level = makeLevel(r, THEMES[def.theme]);
    const themes = def.zones ? def.zones.map(z => z.theme) : [def.theme];
    for (const th of themes) { if (!layers.bg[th]) layers.bg[th] = makeBackdrop(THEMES[th], th); if (!layers.fg[th]) layers.fg[th] = makeForeground(th); }
    if (!layers.stars) layers.stars = makeStars();
    D.resize(viewW);
  };
  D.resize = function (viewW) {
    layers.viewW = viewW;
    layers.vignette = makeVignette(viewW);
    layers.dark = canvas(Math.ceil(viewW / 2), SH.VIEW_H / 2);
    if (!layers.hole) {   // a soft round light, stamped out of the darkness wherever something glows
      const h = layers.hole = canvas(128, 128), g = h.getContext('2d');
      const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      const wm = layers.warm = canvas(128, 128), g2 = wm.getContext('2d');
      const g3 = g2.createRadialGradient(64, 64, 2, 64, 64, 64); g3.addColorStop(0, 'rgba(255,190,110,0.5)'); g3.addColorStop(1, 'rgba(255,150,60,0)');
      g2.fillStyle = g3; g2.fillRect(0, 0, 128, 128);
    }
  };
  // How dark each place is away from a light: [colour, strength].
  // (v0.18: about half what it was. The dark was laid over everything, and everything went the same muddy violet.)
  const DARK = { library: ['#0a0503', 0.2], deep: ['#03020a', 0.3], thornwood: ['#06041a', 0.16], winter: ['#04061a', 0.14], dusk: ['#06041a', 0.16], city: ['#06041a', 0.12], mountain: ['#040818', 0.16] };
  // The air of each place: laid over its backdrop so distance reads lighter and softer than the ground she stands on.
  // That value step, light behind and dark in front, is what makes the playable world read at a glance.
  const AIR = { deep: ['#4a3f80', 0.16], dusk: ['#c08aa8', 0.24], city: ['#7a74c4', 0.24], winter: ['#e8eefc', 0.22], mountain: ['#d4dcec', 0.22], thornwood: ['#7e70c4', 0.24], library: ['#a8723e', 0.18] };
  function drawLight(ctx, w, cx, cy, vw, VH, t, themeA, themeB, k) {
    const a = DARK[themeA] || DARK.dusk, b = DARK[themeB] || a, strength = a[1] + (b[1] - a[1]) * k;
    const c = layers.dark, g = c.getContext('2d');
    g.setTransform(0.5, 0, 0, 0.5, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, vw + 2, VH);
    g.fillStyle = k > 0.5 ? b[0] : a[0]; g.globalAlpha = strength; g.fillRect(0, 0, vw + 2, VH);
    g.globalCompositeOperation = 'destination-out';
    const warm = [];
    const hole = (x, y, r, al, glow) => { const X = x - cx, Y = y - cy; if (X < -r || X > vw + r) return; g.globalAlpha = al; g.drawImage(layers.hole, X - r, Y - r, r * 2, r * 2); if (glow) warm.push(X, Y, r * glow); };
    const p = w.player, fl = Math.sin(t * 0.13) * 3;
    hole(p.x, p.y - 22, 105, 0.85);
    for (const e of w.things) {   // anything that flies at her carries a little light, so it can be seen coming
      if (e.kind === 'spy' && !e.dead && e.active()) hole(e.x, e.y - 12, 56, 0.7);
      else if (e.kind === 'shadow' && !e.dead && e.state !== 'idle') { hole(e.x, e.y - 20, 110, 0.85); for (const d of e.darts) hole(d.x, d.y, 34, 0.8); }
    }
    if (p.charging) hole(p.x + p.facing * 12, p.y - 24, 40 + Math.min(40, p.chargeT), 0.9, 0.7);
    for (const l of w.lanterns) hole(l.px, l.py - 30, 60, 0.55);   // waystones stand out pale against the dark; they give no light
    for (const n of w.npcs) if (!n.hidden) hole(n.x, n.y - 24, 70, 0.6);
    for (const m of w.motes || []) if (!m.got) hole(m.x, m.y, 20, 0.7);
    for (const f of w.fireballs || []) hole(f.x, f.y, f.big ? 110 : 70, 1, 0.8);
    for (const e of w.things) {
      if (e.kind === 'brazier' && !e.lit) hole(e.x, e.y - 20, 50, 0.6);
      else if (e.kind === 'stag' && e.state !== 'down') hole(e.x, e.y - 22, 80, 0.8);
      else if (e.kind === 'wyrm' && !e.dead && e.boss) hole(e.x, e.y - e.h / 2, 120, 0.6);
      else if (e.kind === 'bulb') hole(e.x, e.y, 34, 0.5);
    }
    const def = w.room.def, TS = SH.TILE;
    if (def.exitLight != null) hole(def.exitLight * TS, 13 * TS, 190, 1);
    if (def.cottage != null) hole((def.cottage + 3) * TS, 14 * TS, 120, 0.8, 0.6);
    if (def.mural && SH.game.flags[def.mural.flag]) hole((def.mural.x + 2) * TS, 13 * TS, 110, 0.8);
    for (const pt of SH.fx.parts) if (pt.glow && pt.life > 6) hole(pt.x, pt.y, 12, 0.35);
    ctx.drawImage(c, 0, 0, c.width * 2, c.height * 2);
    // a little warm bloom around flames, so fire feels like light and not just a shape
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < warm.length; i += 3) { const r = warm[i + 2]; ctx.globalAlpha = 0.5; ctx.drawImage(layers.warm, warm[i] - r, warm[i + 1] - r, r * 2, r * 2); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // a canvas painted at twice its size (where the screen is drawn sharp), for layers near enough to show detail
  function hdc(w, h) { const k = SH.RS > 1 ? 2 : 1, c = canvas(w * k, h * k); c._s = k; return c; }
  function hdg(c) { const g = c.getContext('2d'); g.scale(c._s, c._s); return g; }

  function makeBackdrop(T, name) {
    const out = {};
    out.sky = makeSky(T, name);
    out.far = T.far === 'cave' ? makeCave(T) : T.far === 'void' ? makeVoid(T) : T.far === 'clouds' ? makeCloudSea(T) : T.far === 'hall' ? makeHall(T) : makeMountains(T);
    if (T.consts) out.consts = makeConstellations();
    out.near = makeNear(T, name);
    out.mid = T.mid === 'stacks' ? makeStacks(T) : T.mid === 'roots' ? makeRoots(T) : T.mid === 'shards' ? makeShards(T) : T.mid === 'spires' ? makeSpires(T) : T.mid === 'pines' ? makePines(T) : makeTrees(T);
    return out;
  }
  // ---- the painter's brushes, for skies and far things. Everything here is soft on purpose: it is laid in smoothed.
  function softBlob(g, x, y, rx, ry, rgb, a) { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(0.55, 'rgba(' + rgb + ',' + a * 0.45 + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }
  // a bank of cloud: a run of soft blobs along a slow wave, lit along the top, dark underneath
  function cloudBank(g, r, w, y, amp, size, body, top, under, n) {
    for (let i = 0; i < n; i++) { const x = (i / n) * (w + size * 2) - size + r() * size * 0.5, yy = y + Math.sin(i * 0.9 + r() * 2) * amp + r() * amp * 0.5, rx = size * (0.7 + r() * 0.8);
      softBlob(g, x, yy + rx * 0.22, rx, rx * 0.42, under, 0.5); softBlob(g, x, yy, rx, rx * 0.38, body, 0.75); softBlob(g, x - rx * 0.15, yy - rx * 0.16, rx * 0.6, rx * 0.16, top, 0.55); }
  }
  // dry-brush: long faint horizontal strokes, so the sky shows the hand that painted it
  function dryBrush(g, r, w, h, rgb, n, a) { for (let i = 0; i < n; i++) { const y = r() * h, x = r() * w, len = 60 + r() * 220; g.fillStyle = 'rgba(' + rgb + ',' + (a * (0.4 + r() * 0.6)) + ')'; g.fillRect(x, y, len, 0.6 + r() * 1.4); if (x + len > w) g.fillRect(x - w, y, len, 1); } }
  // The sky of each place, painted once. It does not scroll: it is too far away.
  function makeSky(T, name) {
    const w = 720, h = 360, c = canvas(w, h), g = c.getContext('2d'), r = rng(name.length * 91 + 17);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, T.sky[0]); gr.addColorStop(0.45, T.sky[1]); gr.addColorStop(0.78, T.sky[2]); gr.addColorStop(1, T.sky[3]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const night = name === 'city' || name === 'dusk' || name === 'thornwood';
    if (night) {
      // the river of stars: a band of dusk rose and violet poured across the sky, thick with small stars
      for (let i = 0; i < 46; i++) { const u = i / 45, x = u * (w + 120) - 60, y = 40 + u * 130 + (r() - 0.5) * 50; softBlob(g, x, y, 60 + r() * 70, 26 + r() * 30, i % 3 ? '120,90,200' : '200,110,160', 0.10 + r() * 0.07); }
      for (let i = 0; i < 12; i++) { const u = r(), x = u * w, y = 46 + u * 130 + (r() - 0.5) * 30; softBlob(g, x, y, 30 + r() * 40, 10 + r() * 12, '10,8,34', 0.35); }   // dark lanes in it
      for (let i = 0; i < 520; i++) { const u = r(), off = (r() + r() + r() - 1.5) * 46, x = u * w, y = 46 + u * 130 + off; g.fillStyle = 'rgba(255,246,226,' + (0.25 + r() * 0.6) + ')'; g.fillRect(x, y, r() < 0.1 ? 1.2 : 0.7, 0.7); }
      dryBrush(g, r, w, 200, '170,150,255', 34, 0.05);
      // the moon: a crescent, craters, two halo rings
      const mx = name === 'thornwood' ? 150 : 560, my = 62;
      softBlob(g, mx, my, 90, 90, '200,196,255', 0.16); softBlob(g, mx, my, 44, 44, '255,246,216', 0.22);
      g.strokeStyle = 'rgba(220,214,255,0.12)'; g.lineWidth = 1; g.beginPath(); g.arc(mx, my, 34, 0, 6.3); g.stroke(); g.strokeStyle = 'rgba(220,214,255,0.06)'; g.beginPath(); g.arc(mx, my, 52, 0, 6.3); g.stroke();
      g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(mx, my, 17, 0, 6.3); g.fill(); g.fillStyle = 'rgba(200,190,160,0.5)'; for (const [dx, dy, rr] of [[-6, -4, 3], [-9, 5, 2.2], [-3, 8, 1.6]]) { g.beginPath(); g.arc(mx + dx, my + dy, rr, 0, 6.3); g.fill(); }
      g.fillStyle = T.sky[1]; g.beginPath(); g.arc(mx + 8, my - 5, 15.5, 0, 6.3); g.fill(); softBlob(g, mx + 8, my - 5, 17, 17, '42,32,88', 0.5);
      // low cloud, lit from underneath by the city
      cloudBank(g, r, w, 250, 14, 70, name === 'city' ? '60,52,120' : '70,50,110', name === 'city' ? '150,130,220' : '200,130,170', '20,16,50', 16);
      softBlob(g, w * 0.5, 350, 380, 70, name === 'thornwood' ? '120,90,200' : '255,190,120', name === 'thornwood' ? 0.10 : 0.16);
    } else if (name === 'winter') {
      // a low white sun behind snow cloud; the whole sky brushed sideways by the wind
      softBlob(g, 170, 120, 150, 110, '255,250,240', 0.5); softBlob(g, 170, 120, 40, 40, '255,255,255', 0.75);
      cloudBank(g, r, w, 70, 20, 110, '150,165,205', '235,240,252', '90,104,150', 14); cloudBank(g, r, w, 170, 16, 90, '176,190,224', '250,252,255', '120,134,176', 14);
      dryBrush(g, r, w, h, '255,255,255', 60, 0.07); dryBrush(g, r, w, h, '60,76,120', 30, 0.06);
      // to the east, the Horizon: the sky comes down to the ground there, in a standing curtain
      for (let i = 0; i < 26; i++) { const x = 500 + i * 9 + r() * 4, hh = 150 + r() * 80; const cg = g.createLinearGradient(0, 300 - hh, 0, 300); cg.addColorStop(0, 'rgba(255,240,205,0)'); cg.addColorStop(1, 'rgba(' + (i % 3 ? '255,236,196' : '206,226,255') + ',' + (0.10 + r() * 0.10) + ')'); g.fillStyle = cg; g.fillRect(x, 300 - hh, 9, hh); }
    } else if (name === 'mountain') {
      softBlob(g, 520, 90, 170, 120, '255,244,225', 0.4);
      for (let i = 0; i < 9; i++) { const y = 30 + i * 22 + r() * 10, x = r() * w; softBlob(g, x, y, 150 + r() * 120, 8 + r() * 6, '236,242,252', 0.28); softBlob(g, x - w, y, 150, 8, '236,242,252', 0.28); }   // high thin cloud, pulled long
      cloudBank(g, r, w, 280, 14, 100, '200,210,232', '255,255,255', '120,134,170', 14);
      dryBrush(g, r, w, h, '255,255,255', 50, 0.06);
    } else if (name === 'deep') {
      // not a sky: the dark between the stars, with a slow violet smoke in it, and her ring
      for (let i = 0; i < 30; i++) softBlob(g, r() * w, r() * h, 70 + r() * 120, 30 + r() * 50, i % 4 ? '60,44,120' : '120,80,170', 0.06 + r() * 0.05);
      for (let i = 0; i < 14; i++) softBlob(g, r() * w, r() * h, 60 + r() * 80, 40 + r() * 40, '2,1,8', 0.5);
      const ex = 520, ey = 96; softBlob(g, ex, ey, 110, 110, '170,140,255', 0.14);
      for (let i = 0; i < 40; i++) { const a2 = i / 40 * 6.283, len = 14 + r() * 26; g.strokeStyle = 'rgba(210,196,255,' + (0.05 + r() * 0.10) + ')'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(ex + Math.cos(a2) * 40, ey + Math.sin(a2) * 40); g.lineTo(ex + Math.cos(a2) * (40 + len), ey + Math.sin(a2) * (40 + len)); g.stroke(); }
      g.fillStyle = '#020108'; g.beginPath(); g.arc(ex, ey, 40, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(232,224,255,0.75)'; g.lineWidth = 1.2; g.beginPath(); g.arc(ex, ey, 40, 0, 6.3); g.stroke();
    } else if (name === 'library') {
      for (let i = 0; i < 24; i++) softBlob(g, r() * w, r() * h, 80 + r() * 100, 40 + r() * 50, i % 3 ? '120,70,36' : '200,130,60', 0.07);
      dryBrush(g, r, w, h, '255,200,130', 30, 0.035);
    }
    // the weave of the canvas, very faint
    for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)'; g.fillRect(r() * w, r() * h, 1, 1); }
    return c;
  }
  // The nearest background layer: things with real detail, just behind where Wren walks.
  function makeNear(T, name) {
    if (name === 'city') return null;
    const w = 1100, h = 300, c = hdc(w, h), g = hdg(c), r = rng(name.length * 13 + 5);
    const dark = SH.shade(T.midC, 0.75), lite = SH.shade(T.midC, 1.5);
    for (let i = 0; i < 9; i++) {
      const x = 50 + i * 122 + r() * 46;
      if (name === 'library') {   // a reading-room column, and a tall ladder leaning on a case
        const pw = 18, top = 20;
        g.fillStyle = dark; g.fillRect(x, top, pw, h - top); g.fillRect(x - 5, top, pw + 10, 8); g.fillRect(x - 5, h - 14, pw + 10, 14);
        g.fillStyle = lite; g.fillRect(x + 2, top + 8, 2, h - top - 22);
        g.strokeStyle = dark; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 50, h); g.lineTo(x + 78, 40); g.moveTo(x + 64, h); g.lineTo(x + 92, 40); g.stroke();
        g.lineWidth = 2; for (let k = 0; k < 12; k++) { const yy = h - 18 - k * 20, xx = x + 50 + (h - yy) * 0.108; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + 14, yy); g.stroke(); }
      } else if (name === 'deep') {   // columns of black glass, cut in facets, one edge catching the violet light
        const pw = 16 + r() * 16, top = 20 + r() * 70, lean = (r() - 0.5) * 14;
        g.fillStyle = dark; g.beginPath(); g.moveTo(x - 4, h); g.lineTo(x + lean, top + 10); g.lineTo(x + pw * 0.5 + lean, top - 18); g.lineTo(x + pw + lean, top + 10); g.lineTo(x + pw + 4, h); g.fill();
        g.strokeStyle = 'rgba(190,170,255,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + pw * 0.5 + lean, top - 18); g.lineTo(x + pw * 0.45, h); g.stroke();
        g.strokeStyle = lite; g.beginPath(); g.moveTo(x - 3, h); g.lineTo(x + lean + 1, top + 10); g.lineTo(x + pw * 0.5 + lean, top - 18); g.stroke();
        for (let k = 0; k < 3; k++) { g.fillStyle = '#e0d8ff'; g.globalAlpha = 0.5; g.fillRect(x + 3 + r() * (pw - 6), top + 20 + r() * 180, 1, 1); g.globalAlpha = 1; }
        g.fillStyle = dark; for (let k = 0; k < 3; k++) { const sx = x + pw + 20 + k * 26 + r() * 10, sl = 20 + r() * 60; g.beginPath(); g.moveTo(sx - 4, 0); g.lineTo(sx + 4, 0); g.lineTo(sx + 1, sl); g.fill(); }
      } else if (name === 'thornwood') {   // the Rim: the old north wall, broken, with black glass growing up through it
        const ww = 26 + r() * 30, wh = 60 + r() * 90;
        g.fillStyle = dark; g.fillRect(x, h - wh, ww, wh); for (let k = 0; k < 4; k++) g.fillRect(x + k * (ww / 4), h - wh - 6 - (k % 2) * 4, ww / 4 - 2, 8);   // crenels, half fallen
        g.fillStyle = lite; g.fillRect(x, h - wh, 2, wh);
        for (let k = 0; k < 3; k++) { const sx = x + ww + 6 + k * 14 + r() * 8, sl = 40 + r() * 90, wd = 4 + r() * 5;
          g.fillStyle = '#0a0818'; g.beginPath(); g.moveTo(sx - wd, h); g.lineTo(sx + (r() - 0.5) * 8, h - sl); g.lineTo(sx + wd, h); g.fill();
          g.strokeStyle = 'rgba(190,170,255,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx - wd + 1, h); g.lineTo(sx, h - sl + 2); g.stroke(); }
      } else if (name === 'thornwood-old') {   // (the old thorn trunks, unused)
        g.strokeStyle = dark; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + 14, h - 90, x - 6, h - 170); g.stroke();
        for (let k = 0; k < 4; k++) { const by = h - 70 - k * 30, dir = k % 2 ? 1 : -1; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 4, by); g.quadraticCurveTo(x + dir * 30, by - 20, x + dir * 52, by - 8 - r() * 20); g.stroke(); g.fillStyle = dark; for (let q = 0; q < 3; q++) { const tx = x + dir * (16 + q * 12), ty = by - 12 - q * 2; g.beginPath(); g.moveTo(tx - 2, ty); g.lineTo(tx, ty - 7); g.lineTo(tx + 2, ty); g.fill(); } }
        g.strokeStyle = lite; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 3, h); g.quadraticCurveTo(x + 10, h - 90, x - 9, h - 168); g.stroke();
      } else {   // pines with a trunk, tiers of boughs, and snow or moonlight on each tier
        const th = 150 + r() * 90, base = h;
        g.fillStyle = SH.shade(T.midC, 0.6); g.fillRect(x - 3, base - th * 0.3, 6, th * 0.3);
        for (let k = 0; k < 6; k++) { const ty = base - th * 0.22 - k * th * 0.13, tw = (34 - k * 4.6) * (th / 200);
          g.fillStyle = dark; g.beginPath(); g.moveTo(x, ty - th * 0.2); g.lineTo(x - tw, ty); g.lineTo(x - tw * 0.55, ty - 3); g.lineTo(x, ty + 4); g.lineTo(x + tw * 0.55, ty - 3); g.lineTo(x + tw, ty); g.fill();
          g.fillStyle = T.snow ? 'rgba(255,255,255,0.6)' : lite; g.beginPath(); g.moveTo(x, ty - th * 0.2); g.lineTo(x - tw * 0.8, ty - 3); g.lineTo(x - tw * 0.3, ty - th * 0.08); g.fill(); }
      }
    }
    return c;
  }
  function makeStars() {
    const r = rng(7), out = [];
    for (let i = 0; i < 140; i++) out.push({ x: r() * 2400, y: r() * 230, s: r() < 0.12 ? 2 : 1, tw: r() * 6, sp: 0.02 + r() * 0.05 });
    return out;
  }
  function ridge(g, w, base, amp, color, light, seed) {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, 360);
    const pts = [];
    for (let x = 0; x <= w; x += 8) {
      const n = Math.sin(x * 0.004 + seed) * amp + Math.sin(x * 0.011 + seed * 2) * amp * 0.45 + Math.sin(x * 0.031 + 2) * amp * 0.12;
      const y = base - Math.abs(n); pts.push([x, y]); g.lineTo(x, y);
    }
    g.lineTo(w, 360); g.closePath(); g.fill();
    if (light) { g.strokeStyle = light; g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.globalAlpha = 1; }
  }
  function makeMountains(T) {
    const w = 1600, c = canvas(w, 360), g = c.getContext('2d');
    ridge(g, w, 250, 80, T.farA, 'rgba(255,255,255,0.25)', 1.3);
    const m = g.createLinearGradient(0, 200, 0, 300); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, T.mist);
    g.fillStyle = m; g.fillRect(0, 200, w, 160);
    if (T.cloudSea) {   // up here the peaks stand out of a sea of cloud, and Below is somewhere under it
      for (let x = 0; x < w; x += 4) { const y = 268 - Math.abs(Math.sin(x * 0.011) * 10) - Math.abs(Math.sin(x * 0.033 + 1)) * 5; g.fillStyle = 'rgba(236,240,250,0.85)'; g.fillRect(x, y, 4, 360 - y); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(x, y, 4, 1); }
      g.fillStyle = 'rgba(160,170,200,0.35)'; for (let x = 0; x < w; x += 4) { const y = 300 - Math.abs(Math.sin(x * 0.017 + 2) * 8); g.fillRect(x, y, 4, 360 - y); }
      return c;
    }
    ridge(g, w, 300, 46, T.farB, null, 2.1);
    return c;
  }
  function makeTrees(T) {
    const w = 1400, c = hdc(w, 360), g = hdg(c), r = rng(11);
    for (let i = 0; i < 26; i++) {
      const x = r() * w, top = 70 + r() * 150, tw = 5 + r() * 9;
      g.fillStyle = T.midC;
      g.fillRect(x, top, tw, 360 - top);
      for (let b = 0; b < 4; b++) {
        const by = top + 10 + r() * 90, dir = r() < 0.5 ? -1 : 1, len = 14 + r() * 26;
        g.save(); g.translate(x + tw / 2, by); g.rotate(dir * (0.5 + r() * 0.5)); g.fillRect(0, -1.5, dir * len, 3); g.restore();
      }
      g.beginPath(); g.ellipse(x + tw / 2, top + 6, 22 + r() * 22, 14 + r() * 12, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = T.midC; g.fillRect(0, 330, w, 30);
    return c;
  }
  function makePines(T) {
    const w = 1300, c = hdc(w, 360), g = hdg(c), r = rng(41);
    for (let i = 0; i < 34; i++) {
      const x = r() * w, h = 120 + r() * 150, base = 340;
      g.fillStyle = T.midC; g.fillRect(x - 2, base - 30, 4, 40);
      for (let k = 0; k < 4; k++) { const y = base - 30 - k * h / 5, wd = 26 - k * 5; g.beginPath(); g.moveTo(x, y - h / 4); g.lineTo(x - wd, y); g.lineTo(x + wd, y); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x - wd + 4, y - 2, wd * 2 - 8, 2); g.fillStyle = T.midC; }
    }
    g.fillRect(0, 336, w, 24);
    return c;
  }
  function makeSpires(T) {
    // Starhaven's skyline: towers with gold windows
    const w = 1500, c = hdc(w, 360), g = hdg(c), r = rng(31);
    for (let i = 0; i < 40; i++) {
      const x = r() * w, bw = 14 + r() * 26, top = 120 + r() * 140;
      g.fillStyle = T.midC; g.fillRect(x, top, bw, 360 - top);
      g.beginPath(); g.moveTo(x - 2, top); g.lineTo(x + bw / 2, top - 14 - r() * 20); g.lineTo(x + bw + 2, top); g.fill();
      for (let wy = top + 8; wy < 330; wy += 12) for (let wx = x + 4; wx < x + bw - 4; wx += 8) if (r() < 0.35) { g.fillStyle = r() < 0.5 ? '#ffd27a' : '#c9a050'; g.fillRect(wx, wy, 2, 3); }
    }
    return c;
  }
  // Starhaven's far view: it stands on the sky. Far below, a sea of cloud; through the gaps, the lamps of Below;
  // between, other islands of the sky drift, rock underneath and towers on top.
  function makeCloudSea(T) {
    const w = 1600, c = canvas(w, 360), g = c.getContext('2d'), r = rng(23);
    for (let i = 0; i < 6; i++) {   // islands of the other Houses, far off
      const x = 80 + i * 270 + r() * 120, y = 150 + r() * 70, iw = 50 + r() * 70;
      g.fillStyle = T.farB; g.beginPath(); g.moveTo(x - iw / 2, y); g.lineTo(x + iw / 2, y); g.lineTo(x + iw * 0.18, y + iw * 0.55); g.lineTo(x - iw * 0.05, y + iw * 0.8); g.lineTo(x - iw * 0.25, y + iw * 0.45); g.fill();
      for (let k = 0; k < 4; k++) { const tx = x - iw / 2 + 6 + r() * (iw - 14), th = 8 + r() * 24; g.fillRect(tx, y - th, 5, th); g.beginPath(); g.moveTo(tx - 1, y - th); g.lineTo(tx + 2.5, y - th - 7); g.lineTo(tx + 6, y - th); g.fill(); if (r() < 0.6) { g.fillStyle = '#ffd27a'; g.fillRect(tx + 2, y - th + 4, 1, 2); g.fillStyle = T.farB; } }
      g.fillStyle = 'rgba(255,220,150,0.18)'; g.fillRect(x - iw / 2, y, iw, 1);
    }
    // the cloud sea, in two banks, lit from above by the stars
    const bank = (base, amp, col, rim, seed) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, 360);
      for (let x = 0; x <= w; x += 6) { const y = base - Math.abs(Math.sin(x * 0.013 + seed) * amp) - Math.abs(Math.sin(x * 0.037 + seed * 3)) * amp * 0.4; g.lineTo(x, y); }
      g.lineTo(w, 360); g.fill();
      g.strokeStyle = rim; g.lineWidth = 1.5; g.beginPath();
      for (let x = 0; x <= w; x += 6) { const y = base - Math.abs(Math.sin(x * 0.013 + seed) * amp) - Math.abs(Math.sin(x * 0.037 + seed * 3)) * amp * 0.4; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    };
    bank(268, 16, SH.shade(T.farA, 1.25), 'rgba(230,220,255,0.35)', 0.4);
    for (let i = 0; i < 16; i++) {   // gaps in the cloud, and Below's lamps far down through them
      const x = r() * w, y = 290 + r() * 30, gw = 30 + r() * 40;
      g.fillStyle = SH.shade(T.farB, 0.55); g.beginPath(); g.ellipse(x, y, gw, 5 + r() * 4, 0, 0, Math.PI * 2); g.fill();
      for (let k = 0; k < 5; k++) { g.fillStyle = r() < 0.5 ? '#ffd27a' : '#ffb070'; g.fillRect(x - gw * 0.6 + r() * gw * 1.2, y - 2 + r() * 4, 1, 1); }
    }
    bank(332, 12, SH.shade(T.farA, 1.05), 'rgba(230,220,255,0.25)', 2.2);
    return c;
  }
  // Constellations: a few figures in the sky with faint lines between their stars. The Houses are named for them.
  function makeConstellations() {
    const w = 2400, c = canvas(w, 240), g = c.getContext('2d'), r = rng(77);
    const figs = [
      [[0, 30], [22, 10], [48, 18], [70, 4], [92, 26], [70, 44]],            // the Bow
      [[0, 0], [16, 22], [40, 30], [62, 22], [78, 0], [40, 54]],              // the Crown
      [[0, 40], [24, 26], [36, 0], [52, 24], [80, 34], [102, 18]],            // the Comet
      [[0, 10], [30, 0], [44, 26], [30, 50], [0, 40], [14, 24]],              // the Lamp
      [[0, 0], [20, 14], [44, 12], [60, 32], [86, 36]],                       // the Wren
    ];
    for (let i = 0; i < 9; i++) {
      const f = figs[i % figs.length], ox = 120 + i * 260 + r() * 80, oy = 20 + r() * 110, sc = 0.9 + r() * 0.5;
      g.strokeStyle = 'rgba(200,210,255,0.16)'; g.lineWidth = 1; g.beginPath();
      f.forEach(([x, y], k) => { const px = ox + x * sc, py = oy + y * sc; k ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
      for (const [x, y] of f) { const px = ox + x * sc, py = oy + y * sc; g.fillStyle = 'rgba(255,246,216,0.95)'; g.fillRect(px - 1, py - 1, 2, 2); g.fillStyle = 'rgba(255,246,216,0.25)'; g.fillRect(px - 2, py, 5, 1); g.fillRect(px, py - 2, 1, 5); }
      SH.nameMark(g, ox + 10 * sc, oy + 62 * sc, i * 13 + 5, 3 + (i % 3), 'rgba(232,192,112,0.38)', 1.1);   // each one's name, written under it
    }
    return c;
  }
  // The Umbra's far dark: dead stars, the ones the Eclipse swallowed, hanging as cold grey rings; and her ring above.
  function makeVoid(T) {
    const w = 1400, c = canvas(w, 360), g = c.getContext('2d'), r = rng(5);
    for (let i = 0; i < 7; i++) {
      const x = r() * w, gr = g.createRadialGradient(x, 220 + r() * 80, 4, x, 240, 150);
      gr.addColorStop(0, T.glow); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - 150, 90, 300, 270);
    }
    for (let i = 0; i < 22; i++) {
      const x = r() * w, y = 30 + r() * 220, rad = 2 + r() * 7;
      g.strokeStyle = 'rgba(150,140,190,' + (0.18 + r() * 0.2).toFixed(2) + ')'; g.lineWidth = 1;
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#05040c'; g.beginPath(); g.arc(x, y, rad - 1, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(200,170,255,0.22)'; g.lineWidth = 2; g.beginPath(); g.arc(w * 0.3, 70, 46, 0, Math.PI * 2); g.stroke();   // the Eclipse's ring
    g.strokeStyle = 'rgba(200,170,255,0.08)'; g.lineWidth = 8; g.beginPath(); g.arc(w * 0.3, 70, 50, 0, Math.PI * 2); g.stroke();
    g.fillStyle = T.farA;   // great slabs of black glass, leaning, far off
    for (let x = 0; x < w; x += 60) { const h = 50 + r() * 110, lean = (r() - 0.5) * 30; g.beginPath(); g.moveTo(x, 360); g.lineTo(x + 8 + lean, 360 - h); g.lineTo(x + 30 + lean, 360 - h - 14); g.lineTo(x + 58, 360); g.fill(); }
    g.strokeStyle = 'rgba(168,152,232,0.18)'; for (let x = 0; x < w; x += 120) { g.beginPath(); g.moveTo(x + 20, 360); g.lineTo(x + 30 + (r() - 0.5) * 20, 230 + r() * 60); g.stroke(); }
    return c;
  }
  // Shards of eclipse glass, hanging from the dark and standing up out of it.
  function makeShards(T) {
    const w = 1200, c = hdc(w, 360), g = hdg(c), r = rng(9);
    const shard = (x, y0, len, wd, down) => {
      const tip = down ? y0 + len : y0 - len;
      g.fillStyle = T.midC; g.beginPath(); g.moveTo(x - wd, y0); g.lineTo(x + wd, y0); g.lineTo(x + wd * 0.3, tip); g.fill();
      g.strokeStyle = 'rgba(168,152,232,0.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - wd + 1, y0); g.lineTo(x + wd * 0.3, tip); g.stroke();
    };
    for (let i = 0; i < 26; i++) shard(r() * w, 0, 50 + r() * 170, 3 + r() * 9, true);
    for (let x = 0; x < w; x += 26) shard(x + r() * 20, 360, 24 + r() * 70, 5 + r() * 10, false);
    return c;
  }
  function makeCave(T) {
    // the Deep: far rock walls and a faint rose glow from somewhere below
    const w = 1400, c = canvas(w, 360), g = c.getContext('2d'), r = rng(5);
    for (let i = 0; i < 9; i++) {
      const x = r() * w, gr = g.createRadialGradient(x, 200 + r() * 80, 4, x, 240, 140);
      gr.addColorStop(0, T.glow); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - 140, 100, 280, 260);
    }
    g.fillStyle = T.farA;
    for (let x = 0; x < w; x += 40) { const h = 60 + r() * 120; g.fillRect(x, 0, 42, h); g.beginPath(); g.moveTo(x, h); g.lineTo(x + 20, h + 20 + r() * 40); g.lineTo(x + 42, h); g.fill(); }
    for (let x = 0; x < w; x += 50) { const h = 40 + r() * 90; g.fillRect(x, 360 - h, 52, h); }
    return c;
  }
  // the Library: tall arched windows full of night sky far behind, and the dark of the stacks between them
  function makeHall(T) {
    const w = 1400, c = canvas(w, 360), g = c.getContext('2d'), r = rng(41);
    g.fillStyle = T.farA; g.fillRect(0, 0, w, 360);
    for (let x = 60; x < w; x += 230) {
      const ww = 70, top = 40, bot = 300;
      const sg = g.createLinearGradient(0, top, 0, bot); sg.addColorStop(0, '#0c0e2e'); sg.addColorStop(1, '#2a2458'); g.fillStyle = sg;
      g.beginPath(); g.moveTo(x, bot); g.lineTo(x, top + 35); g.quadraticCurveTo(x + ww / 2, top - 20, x + ww, top + 35); g.lineTo(x + ww, bot); g.fill();
      for (let i = 0; i < 18; i++) { g.fillStyle = r() < 0.2 ? '#fff6d8' : '#a8a2d8'; g.fillRect(x + 4 + r() * (ww - 8), top + 20 + r() * 200, 1, 1); }
      g.fillStyle = T.farB; g.fillRect(x + ww / 2 - 2, top, 4, bot - top); g.fillRect(x, top + 110, ww, 4); g.fillRect(x, top + 200, ww, 4);   // the leading
      const mg = g.createLinearGradient(0, bot - 40, 0, 360); mg.addColorStop(0, 'rgba(160,170,255,0.16)'); mg.addColorStop(1, 'rgba(160,170,255,0)'); g.fillStyle = mg; g.fillRect(x - 20, bot - 40, ww + 40, 100);   // moonlight on the floor
    }
    return c;
  }
  function makeStacks(T) {   // bookcases, shelf over shelf, a few spines catching the lamplight
    const w = 1200, c = hdc(w, 360), g = hdg(c), r = rng(17);
    for (let x = 0; x < w; x += 150) {
      const cw = 110 + r() * 20, top = 20 + r() * 60;
      g.fillStyle = T.midC; g.fillRect(x, top, cw, 360 - top); g.fillRect(x - 6, top - 8, cw + 12, 10);
      for (let sy = top + 14; sy < 360; sy += 34) {
        g.fillStyle = SH.shade(T.midC, 0.6); g.fillRect(x + 4, sy + 26, cw - 8, 4);
        for (let bx = x + 6; bx < x + cw - 8;) { const bw = 3 + r() * 5, bh = 16 + r() * 9, lit = r() < 0.18; g.fillStyle = lit ? ['#6a3a2a', '#3a4a6a', '#5a5a2a', '#4a2a4a'][(r() * 4) | 0] : SH.shade(T.midC, 1.3 + r() * 0.4); g.fillRect(bx, sy + 26 - bh, bw, bh); bx += bw + (r() < 0.1 ? 6 : 1); }
      }
    }
    return c;
  }
  function makeRoots(T) {
    const w = 1200, c = hdc(w, 360), g = hdg(c), r = rng(9);
    g.strokeStyle = T.midC; g.lineCap = 'round';
    for (let i = 0; i < 30; i++) {
      let x = r() * w, y = 0; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, y);
      const len = 80 + r() * 200;
      while (y < len) { x += (r() - 0.5) * 18; y += 12; g.lineTo(x, y); }
      g.stroke();
    }
    g.fillStyle = T.midC;
    for (let x = 0; x < w; x += 30) { const h = 20 + r() * 50; g.beginPath(); g.moveTo(x, 360); g.lineTo(x + 15, 360 - h); g.lineTo(x + 30, 360); g.fill(); }
    return c;
  }
  // A strip of near things in silhouette along the bottom edge: boughs and grass outdoors, rock teeth in the Deep,
  // railings and crates in the city. Sparse, so it frames the picture without hiding the ground Wren stands on.
  function makeForeground(name) {
    const w = 900, h = 64, c = canvas(w, h), g = c.getContext('2d'), r = rng(name.length * 7 + 3);
    const col = { library: '#060302', deep: '#030208', thornwood: '#040208', winter: '#0a1020', mountain: '#060a14', city: '#05040f', dusk: '#06040f' }[name] || '#05040f';
    g.fillStyle = col;
    for (let x = 0; x < w; x += 2) { const gh = 3 + Math.sin(x * 0.05) * 2 + r() * 5; g.fillRect(x, h - gh, 2, gh); }   // a low uneven edge
    for (let i = 0; i < 7; i++) {
      const x = 40 + i * 128 + r() * 50;
      if (name === 'library') { for (let k = 0; k < 5; k++) { const bw = 26 - k * 3, bx = x - bw / 2 + (k % 2) * 3; g.fillRect(bx, h - 8 - k * 7, bw, 7); } }   // piles of books
      else if (name === 'deep') { const hh = 26 + r() * 34; g.beginPath(); g.moveTo(x - 10, h); g.lineTo(x - 2, h - hh); g.lineTo(x + 3, h - hh * 0.55); g.lineTo(x + 9, h - hh * 0.8); g.lineTo(x + 14, h); g.fill(); }
      else if (name === 'city') { if (i % 2) { g.fillRect(x - 14, h - 26, 28, 26); g.fillRect(x - 17, h - 30, 34, 5); } else { for (let k = 0; k < 5; k++) g.fillRect(x - 40 + k * 20, h - 30, 3, 30); g.fillRect(x - 44, h - 30, 90, 4); } }
      else if (name === 'thornwood') { for (let k = 0; k < 3; k++) { const hh = 18 + r() * 30, sx = x - 14 + k * 12; g.beginPath(); g.moveTo(sx - 5, h); g.lineTo(sx + (r() - 0.5) * 6, h - hh); g.lineTo(sx + 5, h); g.fill(); } }   // glass shards
      else { for (let k = 0; k < 9; k++) { const bx = x - 26 + k * 6.5, bh = 14 + Math.sin(k * 0.8) * 10 + r() * 10; g.beginPath(); g.moveTo(bx - 4, h); g.lineTo(bx, h - bh); g.lineTo(bx + 4, h); g.fill(); }   // a tuft of tall grass, or a pine bough
        if (i % 3 === 0) { g.beginPath(); g.moveTo(x + 40, h); g.lineTo(x + 58, h - 52); g.lineTo(x + 76, h); g.fill(); g.beginPath(); g.moveTo(x + 46, h - 18); g.lineTo(x + 58, h - 62); g.lineTo(x + 70, h - 18); g.fill(); } }
    }
    return c;
  }
  function makeVignette(w) {
    const VH = SH.VIEW_H, c = canvas(w, VH), g = c.getContext('2d');
    const gr = g.createRadialGradient(w / 2, VH / 2, 120, w / 2, VH / 2, w * 0.62);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(3,3,12,0.55)');
    g.fillStyle = gr; g.fillRect(0, 0, w, VH);
    return c;
  }

  // A glyph of the sky's script: three or four short cut strokes in a 4 x 6 cell, the same for the same seed.
  // Everything that carries a name is written in it: kerbs, plaques, waystones, banners (ART.md, "Named").
  SH.glyph = function (g, x, y, seed, col, sc) {
    sc = sc || 1; let h = (seed * 2654435761) >>> 0; const r = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
    g.strokeStyle = col; g.lineWidth = 0.55 * sc; g.lineCap = 'round'; g.beginPath();
    const n = 3 + (r() < 0.4 ? 1 : 0); let px = x + r() * 2 * sc, py = y + r() * 2 * sc;
    for (let i = 0; i < n; i++) { const qx = x + r() * 4 * sc, qy = y + (i % 2 ? 3 + r() * 3 : r() * 3) * sc; g.moveTo(px, py); if (r() < 0.35) g.quadraticCurveTo(x + r() * 4 * sc, y + r() * 6 * sc, qx, qy); else g.lineTo(qx, qy); if (r() < 0.6) { px = qx; py = qy; } else { px = x + r() * 4 * sc; py = y + r() * 6 * sc; } }
    g.stroke();
  };
  // A name: a short run of glyphs.
  SH.nameMark = function (g, x, y, seed, len, col, sc) { for (let i = 0; i < len; i++) SH.glyph(g, x + i * 5 * (sc || 1), y, seed * 31 + i * 7, col, sc); };

  THEMES.winter.gstyle = 'earth'; THEMES.dusk.gstyle = 'moonstone'; THEMES.thornwood.gstyle = 'rock'; THEMES.deep.gstyle = 'glass'; THEMES.mountain.gstyle = 'strata'; THEMES.city.gstyle = 'moonstone'; THEMES.library.gstyle = 'brick';
  function groundTile(g, T, style, x, y, tx, ty, depth, TS) {
    const H = (a, b) => { let h = (tx * 73856093) ^ (ty * 19349663) ^ (a * 83492791) ^ ((b || 0) * 2654435761); h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const lift = [1.42, 1.24, 1.12, 1.05, 1][depth], base = SH.shade(T.speck, lift);   // the ground stays a step quieter than the people on it
    if (style === 'brick') {   // two courses a tile, joints staggered, each stone lit top-left and dark bottom-right
      for (let row = 0; row < 2; row++) {
        const by = y + row * 12, off = ((ty * 2 + row) % 2) * 12 + ((tx * 7 + ty * 3) % 3) * 2;
        for (let bx = x - 24 + (off % 24); bx < x + TS; bx += 24) {
          const x0 = Math.max(x, bx), x1 = Math.min(x + TS, bx + 24); if (x1 <= x0) continue;
          const tone = 0.86 + ((((bx * 13 + by * 7) % 5) + 5) % 5) * 0.07;
          g.fillStyle = SH.shade(base, tone); g.fillRect(x0, by, x1 - x0, 12);
          g.fillStyle = SH.shade(base, tone * 1.3); g.fillRect(x0, by, x1 - x0, 1); if (bx >= x) g.fillRect(bx, by, 1, 11);
          g.fillStyle = T.ground; g.fillRect(x0, by + 11, x1 - x0, 1); if (bx + 23 < x + TS && bx + 23 >= x) g.fillRect(bx + 23, by, 1, 12);
        }
      }
      if (H(1) < 0.25) { g.fillStyle = T.ground; const cx0 = x + 3 + ((H(2) * 14) | 0), cy0 = y + 2 + ((H(3) * 14) | 0); g.fillRect(cx0, cy0, 1, 4); g.fillRect(cx0 + 1, cy0 + 3, 1, 3); }
    } else if (style === 'earth') {   // packed soil in soft bands, buried stones, roots near the top
      g.fillStyle = SH.shade(base, 0.8); g.fillRect(x, y, TS, TS);
      for (let i = 0; i < 4; i++) { g.fillStyle = SH.shade(base, 0.72 + H(10 + i) * 0.22); g.fillRect(x, y + i * 6 + ((tx + i) % 2), TS, 3); }
      for (let i = 0; i < 7; i++) { g.fillStyle = SH.shade(base, H(20 + i) < 0.5 ? 1.25 : 0.55); g.fillRect(x + ((H(30 + i) * TS) | 0), y + ((H(40 + i) * TS) | 0), 1 + (H(50 + i) * 2 | 0), 1); }
      const n = H(60) < 0.55 ? 1 : H(60) < 0.8 ? 2 : 0;
      for (let i = 0; i < n; i++) {
        const w = 5 + (H(61 + i) * 8 | 0), h = 4 + (H(63 + i) * 4 | 0), sx = x + 1 + (H(65 + i) * (TS - w - 2) | 0), sy = y + 2 + (H(67 + i) * (TS - h - 4) | 0), tone = 1.05 + H(69 + i) * 0.5;
        g.fillStyle = T.ground; g.fillRect(sx - 1, sy, w + 2, h + 1); g.fillRect(sx, sy - 1, w, h + 2);
        g.fillStyle = SH.shade(base, tone); g.fillRect(sx, sy, w, h); g.fillRect(sx + 1, sy - 0, w - 2, h);
        g.fillStyle = SH.shade(base, tone * 1.4); g.fillRect(sx + 1, sy, w - 3, 1); g.fillRect(sx, sy + 1, 1, h - 2);
        g.fillStyle = SH.shade(base, tone * 0.6); g.fillRect(sx + 1, sy + h - 1, w - 1, 1);
      }
      if (depth <= 1 && H(70) < 0.6) {   // a root working down through the soil
        g.fillStyle = SH.shade(base, 1.5); let rx = x + 2 + (H(71) * 18 | 0);
        for (let ry = 0; ry < TS; ry += 2) { rx += H(72, ry) < 0.4 ? -1 : H(72, ry) > 0.7 ? 1 : 0; g.fillRect(rx, y + ry, depth === 0 ? 2 : 1, 2); }
      }
    } else if (style === 'rock') {   // boulders: each tile is split into two to four stones of different sizes
      g.fillStyle = SH.shade(T.ground, 0.8); g.fillRect(x, y, TS, TS);
      const vx = 8 + (H(1) * 3 | 0) * 4, hy1 = 8 + (H(2) * 3 | 0) * 4, hy2 = 8 + (H(3) * 3 | 0) * 4;
      const stones = [[0, 0, vx, H(4) < 0.35 ? TS : hy1], [vx, 0, TS - vx, H(5) < 0.35 ? TS : hy2]];
      if (stones[0][3] < TS) stones.push([0, hy1, vx, TS - hy1]); if (stones[1][3] < TS) stones.push([vx, hy2, TS - vx, TS - hy2]);
      stones.forEach((st, i) => {
        const tone = 0.8 + H(6 + i) * 0.5, sx = x + st[0], sy = y + st[1], w = st[2] - 1, h = st[3] - 1;
        g.fillStyle = SH.shade(base, tone); g.fillRect(sx + 1, sy, w - 1, h); g.fillRect(sx, sy + 1, w + 1 - 1, h - 2);
        g.fillStyle = SH.shade(base, tone * 1.45); g.fillRect(sx + 1, sy, w - 3, 1); g.fillRect(sx, sy + 1, 1, Math.max(1, h - 4));
        g.fillStyle = SH.shade(base, tone * 0.6); g.fillRect(sx + 2, sy + h - 1, w - 2, 1); g.fillRect(sx + w - 1, sy + 2, 1, h - 3);
        if (H(12 + i) < 0.3) { g.fillStyle = SH.shade(base, tone * 0.55); g.fillRect(sx + 2 + (H(14 + i) * (w - 5) | 0), sy + 2, 1, Math.min(h - 3, 4)); }
      });
      if (depth <= 1) for (let i = 0; i < 4; i++) if (H(20 + i) < 0.5) { g.fillStyle = H(24 + i) < 0.5 ? T.grassDark : T.edgeMid; g.fillRect(x + (H(28 + i) * 22 | 0), y + (H(32 + i) * (depth ? 22 : 9) | 0), 2, 1); }   // moss
    } else if (style === 'moonstone') {   // Starhaven's streets: pale slabs of moonstone, set in a running bond, with a gold star set in now and then
      const off = (ty % 2) * 12, tone = 0.95 + H(1) * 0.22, stone = SH.shade('#2c2a58', tone * [1.25, 1, 0.9, 0.84, 0.8][depth]);
      g.fillStyle = SH.shade(stone, 0.55); g.fillRect(x, y, TS, TS);
      for (const sx of [x - 24 + off, x + off]) {
        const x0 = Math.max(x, sx + 1), x1 = Math.min(x + TS, sx + 23); if (x1 <= x0) continue;
        g.fillStyle = stone; g.fillRect(x0, y + 1, x1 - x0, TS - 2);
        g.fillStyle = SH.shade(stone, 1.35); g.fillRect(x0, y + 1, x1 - x0, 1);
        g.fillStyle = SH.shade(stone, 0.72); g.fillRect(x0, y + TS - 2, x1 - x0, 1);
      }
      for (let i = 0; i < 3; i++) if (H(4 + i) < 0.5) { g.fillStyle = SH.shade(stone, 1.5); g.fillRect(x + (H(8 + i) * 22 | 0), y + 3 + (H(12 + i) * 18 | 0), 1, 1); }   // flecks of light in the stone
      if (depth === 0 && H(20) < 0.16) {   // a star of gold set into the street
        const cx0 = x + 12, cy0 = y + 9; g.fillStyle = '#c9a050';
        g.fillRect(cx0 - 3, cy0, 7, 1); g.fillRect(cx0, cy0 - 3, 1, 7); g.fillStyle = '#ffe9a8'; g.fillRect(cx0, cy0, 1, 1); g.fillRect(cx0 - 1, cy0 - 1, 3, 3);
      }
    } else if (style === 'glass') {   // the Umbra: black eclipse glass, broken into facets that catch a violet light
      g.fillStyle = SH.shade(T.ground, 0.9); g.fillRect(x, y, TS, TS);
      const k = H(1), ax = x + 4 + (k * 16 | 0), dir = H(2) < 0.5 ? 1 : -1, lite = depth === 0 ? 1 : 0.7 / depth;
      g.fillStyle = SH.shade(T.speck, 0.9 + H(3) * 0.4);
      g.beginPath(); g.moveTo(x, y); g.lineTo(ax, y); g.lineTo(ax + dir * 8, y + TS); g.lineTo(x, y + TS); g.fill();
      g.fillStyle = SH.shade(T.speck, 0.6 + H(4) * 0.3);
      g.beginPath(); g.moveTo(ax, y); g.lineTo(x + TS, y); g.lineTo(x + TS, y + TS); g.lineTo(ax + dir * 8, y + TS); g.fill();
      g.strokeStyle = 'rgba(168,152,232,' + (0.35 * lite).toFixed(3) + ')'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(ax + 0.5, y); g.lineTo(ax + dir * 8 + 0.5, y + TS); g.stroke();
      if (H(5) < 0.4) { g.beginPath(); g.moveTo(x, y + 4 + (H(6) * 14 | 0)); g.lineTo(ax + dir * 4, y + 10 + (H(7) * 8 | 0)); g.stroke(); }
      if (H(8) < 0.3 * lite) { g.fillStyle = '#e0d8ff'; const gx = x + 2 + (H(9) * 20 | 0), gy = y + 2 + (H(10) * 18 | 0); g.fillRect(gx, gy, 1, 1); g.globalAlpha = 0.5; g.fillRect(gx - 1, gy, 3, 1); g.fillRect(gx, gy - 1, 1, 3); g.globalAlpha = 1; }
    } else {   // strata: the mountain's rock lies in tilted layers, with a crack here and there
      let yy = 0, i = 0;
      while (yy < TS) {
        const h = 4 + ((((ty * 4 + i) * 7) % 3 + 3) % 3), tone = 0.7 + ((((ty * 4 + i) * 5) % 4 + 4) % 4) * 0.14, sl = (tx % 3) - 1;
        g.fillStyle = SH.shade(base, tone); g.fillRect(x, y + yy, TS, h);
        g.fillStyle = SH.shade(base, tone * 1.35); g.fillRect(x, y + yy + (sl > 0 ? 1 : 0), 12, 1); g.fillRect(x + 12, y + yy + (sl < 0 ? 1 : 0), 12, 1);
        if (H(40 + i) < 0.3) { g.fillStyle = SH.shade(base, tone * 0.6); g.fillRect(x + (H(44 + i) * 20 | 0), y + yy + 1, 5 + (H(48 + i) * 6 | 0), 1); }
        yy += h; i++;
      }
      if (H(60) < 0.3) { g.fillStyle = T.ground; let cx0 = x + 4 + (H(61) * 14 | 0); for (let cy0 = 0; cy0 < 16; cy0 += 3) { g.fillRect(cx0, y + 3 + cy0, 1, 3); cx0 += H(62, cy0) < 0.5 ? -1 : 1; } }
    }
  }
  // The painter's pass over a ground tile, at half-pixel fineness: mottling like a wash that pooled, grain, the
  // dark that gathers in joints, and for each material what belongs to it: frost on the woods' earth, a violet
  // reflection sliding in the Umbra's glass, and, along the kerbs of Starhaven, the names of the city cut in a row.
  function paintTile(g, T, style, x, y, tx, ty, depth, TS) {
    const H = (a, b) => { let h = (tx * 73856093) ^ (ty * 19349663) ^ (a * 83492791) ^ ((b || 0) * 2654435761); h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    g.save(); g.beginPath(); g.rect(x, y, TS, TS); g.clip();
    // mottling: three soft pools of lighter and darker wash, bigger than a stone, so the wall is not a grid
    for (let i = 0; i < 3; i++) { const px = x + H(100 + i) * TS, py = y + H(110 + i) * TS, pr = 9 + H(120 + i) * 12, dk = H(130 + i) < 0.55;
      const gr = g.createRadialGradient(px, py, 1, px, py, pr); gr.addColorStop(0, dk ? 'rgba(6,4,20,0.20)' : 'rgba(210,200,255,0.085)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, TS, TS); }
    // grain
    for (let i = 0; i < 14; i++) { g.fillStyle = H(140 + i) < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.16)'; g.fillRect(x + H(150 + i) * TS, y + H(160 + i) * TS, 0.5 + H(170 + i) * 0.8, 0.5); }
    // depth: the further under the surface, the more shadow
    if (depth > 0) { g.fillStyle = 'rgba(4,3,14,' + Math.min(0.42, depth * 0.11) + ')'; g.fillRect(x, y, TS, TS); }
    if (style === 'moonstone') {
      // a chipped corner, a hairline crack, wear polished pale where feet go
      if (H(1, 2) < 0.3) { g.fillStyle = 'rgba(5,4,14,0.55)'; const cx0 = x + (H(2, 2) < 0.5 ? 0 : TS - 3), cy0 = y + (H(3, 2) < 0.5 ? 1 : TS - 4); g.beginPath(); g.moveTo(cx0, cy0); g.lineTo(cx0 + 3, cy0); g.lineTo(cx0 + 1, cy0 + 3); g.fill(); }
      if (H(4, 2) < 0.22) { g.strokeStyle = 'rgba(5,4,14,0.6)'; g.lineWidth = 0.5; g.beginPath(); let cx0 = x + 3 + H(5, 2) * 16, cy0 = y + 2; g.moveTo(cx0, cy0); for (let k = 0; k < 5; k++) { cx0 += (H(6, k) - 0.5) * 4; cy0 += 3 + H(7, k) * 2; g.lineTo(cx0, cy0); } g.stroke(); g.strokeStyle = 'rgba(200,190,255,0.18)'; g.beginPath(); g.moveTo(cx0 + 0.6, cy0); g.lineTo(cx0 + 0.6, cy0 - 4); g.stroke(); }
      if (depth === 0) {
        g.fillStyle = 'rgba(232,226,255,0.10)'; g.fillRect(x, y + 1, TS, 1.5);
        // the kerb: a band cut along the top of the street, and in it the names of Starhaven, one after another
        g.fillStyle = 'rgba(5,4,14,0.45)'; g.fillRect(x, y + 5.5, TS, 0.5); g.fillRect(x, y + 13.5, TS, 0.5);
        const worn = H(8, 2) < 0.18;   // here and there a name has been walked away
        if (!worn) { SH.nameMark(g, x + 2.5, y + 7, tx * 131 + ty, 4, 'rgba(5,4,14,0.75)', 1); SH.nameMark(g, x + 2.9, y + 7.3, tx * 131 + ty, 4, 'rgba(232,192,112,0.55)', 1); }
        else { g.fillStyle = 'rgba(200,190,255,0.08)'; g.fillRect(x + 2, y + 7.5, TS - 4, 4.5); }
      }
    } else if (style === 'earth') {
      if (T.snow && depth <= 1) {   // frost working down into the soil in fingers
        g.strokeStyle = 'rgba(232,240,255,0.5)'; g.lineWidth = 0.5;
        for (let i = 0; i < 5; i++) { let fx = x + H(20 + i, 3) * TS, fy = y + (depth ? 0 : 4); g.beginPath(); g.moveTo(fx, fy); const len = 3 + H(30 + i, 3) * (depth ? 5 : 9); for (let k = 0; k < len; k += 2) { fx += (H(40 + i, k) - 0.5) * 1.6; fy += 2; g.lineTo(fx, fy); } g.stroke(); }
      }
      for (let i = 0; i < 3; i++) if (H(50 + i, 3) < 0.5) { g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.5; g.beginPath(); const rx = x + H(60 + i, 3) * TS, ry = y + H(70 + i, 3) * TS; g.moveTo(rx, ry); g.quadraticCurveTo(rx + 3, ry + 2 + H(80 + i, 3) * 3, rx + 6 + H(90 + i, 3) * 4, ry + 1); g.stroke(); }   // fine roots
    } else if (style === 'glass') {
      // a reflection that does not belong to anything in the room: one pale bar sliding across each facet
      const bx = x + H(1, 4) * TS; g.fillStyle = 'rgba(190,170,255,0.07)'; g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + 3, y); g.lineTo(bx - 5, y + TS); g.lineTo(bx - 8, y + TS); g.fill();
      if (depth === 0) { g.fillStyle = 'rgba(224,216,255,0.5)'; g.fillRect(x, y, TS, 0.6); g.fillStyle = 'rgba(224,216,255,0.12)'; g.fillRect(x, y + 0.6, TS, 2); }
      if (H(2, 4) < 0.2) { g.strokeStyle = 'rgba(224,216,255,0.35)'; g.lineWidth = 0.4; const sx0 = x + 4 + H(3, 4) * 14, sy0 = y + 4 + H(4, 4) * 14; g.beginPath(); for (let k = 0; k < 5; k++) { const an = k * 1.26 + H(5, 4) * 6; g.moveTo(sx0, sy0); g.lineTo(sx0 + Math.cos(an) * (3 + H(6, k) * 5), sy0 + Math.sin(an) * (3 + H(6, k) * 5)); } g.stroke(); }   // a star crack
    } else if (style === 'rock' || style === 'strata') {
      if (T.snow && depth === 0) { g.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 4; i++) g.fillRect(x + H(20 + i, 5) * TS, y + 4 + H(30 + i, 5) * 6, 2 + H(40 + i, 5) * 4, 0.6); }   // snow caught in the seams
      for (let i = 0; i < 2; i++) if (H(50 + i, 5) < 0.4) { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 0.5; let cx0 = x + H(60 + i, 5) * TS, cy0 = y + H(70 + i, 5) * 10; g.beginPath(); g.moveTo(cx0, cy0); for (let k = 0; k < 4; k++) { cx0 += (H(80 + i, k) - 0.5) * 5; cy0 += 3; g.lineTo(cx0, cy0); } g.stroke(); }
    } else if (style === 'brick') {
      g.fillStyle = 'rgba(255,200,130,0.05)'; g.fillRect(x, y, TS, TS); if (H(1, 6) < 0.25) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + H(2, 6) * 18, y + (H(3, 6) < 0.5 ? 0 : 12), 5, 0.6); }
    }
    g.restore();
  }
  function makeLevel(r, T) {
    const LS = layers.levelScale = (SH.RS > 1 && r.pxW * 2 <= 8100) ? 2 : 1;   // the ground is painted at twice its size where the canvas allows
    const TS = SH.TILE, c = canvas(r.pxW * LS, r.pxH * LS), g = c.getContext('2d'), rand = rng(21); g.scale(LS, LS);
    const get = (x, y) => r.get(x, y);
    const solid = (x, y) => get(x, y) === SH.T_SOLID;
    // a room that changes place (city -> mountain) changes its ground with it
    const zones = r.def.zones, themeAt = tx => { if (!zones) return THEMES[r.def.theme]; let z = zones[0]; for (const q of zones) if (tx >= q.x) z = q; return THEMES[z.theme]; };
    for (let ty = 0; ty < r.h; ty++) for (let tx = 0; tx < r.w; tx++) {
      const t = get(tx, ty), x = tx * TS, y = ty * TS;
      T = themeAt(tx);
      if (t === SH.T_SOLID) {
        g.fillStyle = T.ground; g.fillRect(x, y, TS, TS);
        {   // what the ground is made of depends on where you are: laid brick in the city, earth and stones in the
            // woods, boulders Under the Mountain, layered rock on the mountain. Near open air it is lighter.
          let depth = 0; while (depth < 4 && solid(tx, ty - depth - 1) && ty - depth - 1 >= 0) depth++;
          const d = r.def, inCity = d.cityFrom != null && tx >= d.cityFrom - 1 && (d.cityTo == null || tx <= d.cityTo + 1);
          const style = inCity ? 'moonstone' : (T.gstyle || 'brick');
          groundTile(g, T, style, x, y, tx, ty, depth, TS);
          paintTile(g, T, style, x, y, tx, ty, depth, TS);
          if (depth === 0 && !(ty > 0 && solid(tx, ty - 1))) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x, y + 4, TS, 3); }   // shadow under the lip
        }
        const openUp = !solid(tx, ty - 1) && ty > 0, openL = !solid(tx - 1, ty), openR = !solid(tx + 1, ty), openDown = !solid(tx, ty + 1) && ty < r.h - 1;
        if (openL) { g.fillStyle = T.side; g.fillRect(x, y, 2, TS); }
        if (openR) { g.fillStyle = T.side; g.fillRect(x + TS - 2, y, 2, TS); }
        if (openUp && get(tx, ty - 1) === 0) {   // depth: the top of the block, seen a little from above. People stand on its near edge.
          const dp = 7, back = SH.shade(T.edgeMid, T.snow ? 0.92 : 0.62), front = SH.shade(T.edgeMid, T.snow ? 1.0 : 0.9);
          const eL = !solid(tx - 1, ty) ? 3 : 0, eR = !solid(tx + 1, ty) ? 3 : 0;   // the far corners are cut back where the block ends
          g.fillStyle = back; g.beginPath(); g.moveTo(x, y); g.lineTo(x + eL, y - dp); g.lineTo(x + TS - eR, y - dp); g.lineTo(x + TS, y); g.fill();
          g.fillStyle = front; g.beginPath(); g.moveTo(x, y); g.lineTo(x + eL * 0.45, y - 3); g.lineTo(x + TS - eR * 0.45, y - 3); g.lineTo(x + TS, y); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x + eL, y - dp, TS - eL - eR, 1);
          g.fillStyle = 'rgba(0,0,0,0.22)'; if ((tx + ty) % 2 === 0) { g.beginPath(); g.moveTo(x + 11, y); g.lineTo(x + 12, y - dp); g.lineTo(x + 13, y - dp); g.lineTo(x + 12.5, y); g.fill(); }   // a joint running back
          if (solid(tx - 1, ty - 1)) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, y - dp, 5, dp); } if (solid(tx + 1, ty - 1)) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + TS - 5, y - dp, 5, dp); }   // a wall's shadow lying on it
        }
        if (openDown) { // a roof edge: hanging roots
          g.fillStyle = T.side; g.fillRect(x, y + TS - 2, TS, 2);
          if (rand() < 0.5) { g.fillStyle = T.grassDark; g.fillRect(x + ((rand() * TS) | 0), y + TS, 1, 3 + ((rand() * 8) | 0)); }
        }
        if (openUp) {
          g.fillStyle = T.edgeMid; g.fillRect(x, y + 2, TS, 2);
          g.fillStyle = T.edgeLight; g.fillRect(x, y, TS, 2);
          if (T.snow) {   // a real cap of snow: thick, with an uneven underside
            g.fillStyle = T.edgeLight; g.fillRect(x, y, TS, 4);
            for (let i = 0; i < TS; i += 3) { const dh = ((tx * 5 + i * 7) % 4); g.fillStyle = T.edgeLight; g.fillRect(x + i, y + 4, 3, dh); g.fillStyle = T.edgeMid; g.fillRect(x + i, y + 4 + dh, 3, 1); }
          }
          for (let i = 0; i < 5; i++) {
            const gx = x + ((rand() * TS) | 0), gh = 1 + ((rand() * 4) | 0);
            g.fillStyle = rand() < 0.5 ? T.grass : T.grassDark; g.fillRect(gx, y - gh, 1, gh);
          }
          // Gold glint on a ledge that drops into a pit: "careful, edge here".
          const pitL = openL && r.groundY(tx - 1, ty) === null, pitR = openR && r.groundY(tx + 1, ty) === null;
          if (pitL) { g.fillStyle = PAL.gold; g.fillRect(x, y, 5, 2); g.fillRect(x, y, 2, 6); }
          if (pitR) { g.fillStyle = PAL.gold; g.fillRect(x + TS - 5, y, 5, 2); g.fillRect(x + TS - 2, y, 2, 6); }
        }
      } else if (t === SH.T_ONEWAY) {
        // a ledge is a thing in its place: a balcony in the city, a hung slab in the Deep, a shelf of rock outdoors, woven thorn in the thornwood
        const d = r.def, inCity = d.cityFrom != null && tx >= d.cityFrom - 1 && (d.cityTo == null || tx <= d.cityTo + 1);
        const endL = get(tx - 1, ty) !== SH.T_ONEWAY, endR = get(tx + 1, ty) !== SH.T_ONEWAY, hsh = (tx * 7 + ty * 13) % 5;
        if (T === THEMES.thornwood && !inCity) {
          g.fillStyle = '#0a0818'; g.fillRect(x, y - 1, TS, 9); g.fillStyle = '#36325e'; g.fillRect(x, y, TS, 7); g.fillStyle = '#9a90d8'; g.fillRect(x, y, TS, 1); g.fillStyle = '#5a5490'; g.fillRect(x, y + 1, TS, 1);   // a broken moonstone ledge
          g.fillStyle = '#24204a'; for (let i = 0; i < 4; i++) g.fillRect(x + i * 6 + (hsh % 3), y + 3, 4, 1);
          g.fillStyle = '#0e0c20'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 2 + i * 8, y + 7); g.lineTo(x + 5 + i * 8, y + 12 + (i + hsh) % 3); g.lineTo(x + 7 + i * 8, y + 7); g.fill(); }   // glass hanging under it
          if (hsh === 0) { g.fillStyle = '#c8b8ff'; g.fillRect(x + 10, y + 9, 1, 1); }
        } else if (T === THEMES.library) {   // a wooden gallery with a rail and turned balusters
          g.fillStyle = '#0a0604'; g.fillRect(x, y - 1, TS, 9); g.fillStyle = '#6a4228'; g.fillRect(x, y, TS, 6); g.fillStyle = '#9a6a3e'; g.fillRect(x, y, TS, 2); g.fillStyle = '#3a2416'; g.fillRect(x, y + 5, TS, 2);
          g.fillStyle = '#4a2e1c'; g.fillRect(x, y - 13, TS, 2); for (let i = 0; i < 3; i++) { g.fillRect(x + 3 + i * 8, y - 12, 2, 12); }
          g.fillStyle = '#c8a050'; if (endL) g.fillRect(x, y - 15, 3, 15); if (endR) g.fillRect(x + TS - 3, y - 15, 3, 15);
          g.fillStyle = '#2a1a10'; g.beginPath(); g.moveTo(x + (endL ? 2 : 0), y + 7); g.lineTo(x + TS - (endR ? 2 : 0), y + 7); g.lineTo(x + TS - (endR ? 8 : 0), y + 11); g.lineTo(x + (endL ? 8 : 0), y + 11); g.fill();
        } else if (T === THEMES.deep) {
          g.fillStyle = '#05040a'; g.fillRect(x, y - 1, TS, 10); g.fillStyle = '#1e1a36'; g.fillRect(x, y, TS, 8); g.fillStyle = '#8a7ad0'; g.fillRect(x, y, TS, 1); g.fillStyle = '#3a3266'; g.fillRect(x, y + 1, TS, 1); g.fillStyle = '#120f24'; g.fillRect(x, y + 6, TS, 2);
          g.fillStyle = '#2c2650'; g.beginPath(); g.moveTo(x + 4 + hsh * 3, y + 1); g.lineTo(x + 10 + hsh * 3, y + 1); g.lineTo(x + 6 + hsh * 3, y + 7); g.fill(); if (hsh === 1) { g.fillStyle = '#e0d8ff'; g.fillRect(x + 15, y, 1, 1); }
          for (const [e, ex] of [[endL, x + 3], [endR, x + TS - 4]]) if (e) { for (let cy2 = y - 4; cy2 > y - 96; cy2 -= 5) { g.fillStyle = (cy2 / 5 | 0) % 2 ? '#3a3458' : '#221e38'; g.fillRect(ex, cy2, 2, 4); } g.fillStyle = '#8a7ad0'; g.fillRect(ex - 1, y - 3, 4, 2); }
          g.fillStyle = '#120f24'; g.beginPath(); g.moveTo(x + 2, y + 8); g.lineTo(x + 7, y + 8); g.lineTo(x + 4, y + 13 + hsh); g.fill(); g.beginPath(); g.moveTo(x + 13, y + 8); g.lineTo(x + 19, y + 8); g.lineTo(x + 16, y + 11 + (hsh % 2) * 3); g.fill();
        } else if (inCity || T.gstyle === 'brick' || !T.gstyle) {
          g.fillStyle = '#0a0818'; g.fillRect(x, y - 1, TS, 9); g.fillStyle = '#4e4a86'; g.fillRect(x, y, TS, 7); g.fillStyle = '#c8bcff'; g.fillRect(x, y, TS, 1); g.fillStyle = '#c9a050'; g.fillRect(x, y + 1, TS, 1); g.fillStyle = '#322c58'; g.fillRect(x, y + 5, TS, 2);
          g.fillStyle = '#2a2450'; g.fillRect(x + 11, y + 2, 1, 3);
          // a striped awning valance hangs under it, scalloped
          for (let i = 0; i < 4; i++) { g.fillStyle = (tx * 4 + i) % 2 ? '#8a3a5a' : '#e8d8c0'; g.fillRect(x + i * 6, y + 7, 6, 5); g.beginPath(); g.arc(x + i * 6 + 3, y + 12, 3, 0, Math.PI); g.fill(); }
          g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + 7, TS, 1);
          for (const [e, sd, ex] of [[endL, 1, x], [endR, -1, x + TS]]) if (e) { g.fillStyle = '#17132a'; g.beginPath(); g.moveTo(ex, y + 7); g.lineTo(ex + sd * 9, y + 7); g.lineTo(ex, y + 20); g.fill(); g.fillStyle = '#e8c070'; g.fillRect(ex + (sd > 0 ? 0 : -2), y + 18, 2, 3); }
        } else {
          const snowy = T === THEMES.mountain || d.theme === 'woods';
          g.fillStyle = '#0a0818'; g.fillRect(x, y - 1, TS, 8); g.fillStyle = SH.shade(T.ground, 1.25); g.fillRect(x, y, TS, 6);
          g.fillStyle = SH.shade(T.ground, 0.8); g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + TS, y + 6); g.lineTo(x + TS - (endR ? 8 : 0), y + 10 + hsh); g.lineTo(x + 12, y + 13 + (hsh % 3)); g.lineTo(x + (endL ? 8 : 0), y + 9 + (hsh % 2) * 2); g.fill();
          g.fillStyle = snowy ? '#f2f6ff' : SH.shade(T.grass || T.ground, 1.2); g.fillRect(x, y - 1, TS, 3); if (snowy) { g.fillRect(x + 3 + hsh, y + 2, 6, 1); g.fillStyle = '#c8d4f0'; g.fillRect(x, y + 1, TS, 1); }
          if (snowy && hsh === 1) { g.fillStyle = '#dfe8ff'; g.fillRect(x + 6, y + 9, 2, 6); g.fillRect(x + 7, y + 15, 1, 2); }   // an icicle
        }
      } else if (t === SH.T_THORNS) {
        // shards of the Eclipse's black glass: dark, sharp, with a cold lit edge
        const glow = g.createLinearGradient(0, y - 8, 0, y + TS); glow.addColorStop(0, 'rgba(170,140,255,0)'); glow.addColorStop(1, 'rgba(170,140,255,0.22)');
        g.fillStyle = glow; g.fillRect(x, y - 8, TS, TS + 8);
        g.fillStyle = PAL.thornDark; g.fillRect(x, y + TS - 6, TS, 6);
        for (let i = 0; i < 3; i++) {
          const bx = x + i * 8 + rand() * 3, h = 10 + rand() * 9, lean = (rand() - 0.5) * 6;
          g.fillStyle = '#05040a'; g.beginPath(); g.moveTo(bx - 1, y + TS); g.lineTo(bx + 3 + lean, y + TS - h - 1); g.lineTo(bx + 8, y + TS); g.fill();
          g.fillStyle = PAL.thornMid; g.beginPath(); g.moveTo(bx, y + TS); g.lineTo(bx + 3 + lean, y + TS - h); g.lineTo(bx + 7, y + TS); g.fill();
          g.fillStyle = '#4a3e7a'; g.beginPath(); g.moveTo(bx + 3 + lean, y + TS - h); g.lineTo(bx + 7, y + TS); g.lineTo(bx + 5, y + TS); g.fill();   // the lit face
          g.fillStyle = PAL.thornTip; g.fillRect(Math.round(bx + 2 + lean), Math.round(y + TS - h), 2, 2);
        }
      }
    }
    // props: the things that make a place look lived in (data in rooms.js)
    for (const p of r.def.props || []) {
      const fn = PROPS[p.t]; if (!fn) continue;
      const px = p.x * TS, top = p.t === 'chain' || p.t === 'stal' ? ceilY(r, Math.floor(p.x)) : r.groundY(Math.floor(p.x), p.from || 0);
      if (top != null) fn(g, Math.round(px), top, p, themeAt(Math.floor(p.x)), rng(Math.floor(p.x * 31) + 5));
    }
    return c;
  }
  function ceilY(r, tx) { let ty = 0; while (ty < r.h && r.get(tx, ty) === SH.T_SOLID) ty++; return ty * SH.TILE; }

  // Each prop draws at (x, y) where y is the ground (or the ceiling, for hanging things).
  const PROPS = {
    bookcase(g, x, y, p) {   // a tall case standing on the floor, h tiles high
      const TS = SH.TILE, h = (p.h || 4) * TS, w = (p.w || 3) * TS, x0 = x - w / 2, r = rng(Math.floor(x));
      g.fillStyle = '#0a0604'; g.fillRect(x0 - 2, y - h - 2, w + 4, h + 2); g.fillStyle = '#3a2416'; g.fillRect(x0, y - h, w, h); g.fillStyle = '#5a3a22'; g.fillRect(x0 - 3, y - h - 4, w + 6, 5);
      for (let sy = y - h + 6; sy < y - 4; sy += 22) {
        g.fillStyle = '#1e120a'; g.fillRect(x0 + 3, sy, w - 6, 18); g.fillStyle = '#6a4228'; g.fillRect(x0 + 2, sy + 18, w - 4, 3);
        for (let bx = x0 + 4; bx < x0 + w - 6;) { const bw = 3 + ((r() * 4) | 0), bh = 11 + r() * 6; g.fillStyle = ['#7a2a2a', '#2a4a6a', '#5a5a2a', '#4a2a4a', '#6a4a2a', '#2a5a4a'][(r() * 6) | 0]; g.fillRect(bx, sy + 18 - bh, bw, bh); g.fillStyle = 'rgba(255,230,180,0.25)'; g.fillRect(bx, sy + 18 - bh + 2, bw, 1); bx += bw + (r() < 0.12 ? 5 : 0); }
      }
    },
    table(g, x, y) { g.fillStyle = '#0a0604'; g.fillRect(x - 26, y - 16, 52, 4); g.fillStyle = '#6a4228'; g.fillRect(x - 25, y - 15, 50, 2); g.fillStyle = '#3a2416'; g.fillRect(x - 22, y - 12, 3, 12); g.fillRect(x + 19, y - 12, 3, 12);
      g.fillStyle = '#e8dcc0'; g.fillRect(x - 14, y - 19, 10, 3); g.fillStyle = '#7a2a2a'; g.fillRect(x + 2, y - 22, 12, 6); g.fillStyle = '#ffd27a'; g.fillRect(x + 17, y - 24, 2, 8); },
    globe(g, x, y) { g.fillStyle = '#3a2416'; g.fillRect(x - 1, y - 20, 2, 20); g.fillRect(x - 8, y - 2, 16, 2); g.fillStyle = '#0a0604'; g.beginPath(); g.arc(x, y - 28, 10, 0, 6.3); g.fill(); g.fillStyle = '#2a4a6a'; g.beginPath(); g.arc(x, y - 28, 9, 0, 6.3); g.fill(); g.fillStyle = '#5a7a4a'; g.fillRect(x - 5, y - 32, 6, 4); g.fillRect(x + 1, y - 26, 5, 4); g.strokeStyle = '#c8a050'; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 28, 11, -2.2, 0.9); g.stroke(); },
    cage(g, x, y) {   // a cage of woven thorn, hung from the roof on a chain
      g.fillStyle = '#1a1c22'; g.fillRect(x - 1, y - 150, 2, 92); g.fillStyle = '#2a0e1a'; g.fillRect(x - 22, y - 60, 44, 4); g.fillRect(x - 22, y - 2, 44, 3);
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#3a1226' : '#4a1830'; g.fillRect(x - 21 + i * 8, y - 58, 2, 57); g.fillStyle = '#ff4a5a'; if (i % 2) g.fillRect(x - 21 + i * 8, y - 40 + i * 4, 2, 2); }
      g.fillStyle = '#2a0e1a'; g.beginPath(); g.moveTo(x - 22, y - 60); g.lineTo(x, y - 74); g.lineTo(x + 22, y - 60); g.fill(); },
    log(g, x, y, p) { const w = (p.w || 2) * SH.TILE, h = SH.TILE; g.fillStyle = '#4a3020'; g.fillRect(x, y, w, h); g.fillStyle = '#5e3e28'; for (let i = 3; i < h; i += 6) g.fillRect(x + 4, y + i, w - 8, 2);
      g.fillStyle = '#7a5636'; g.beginPath(); g.ellipse(x + w - 3, y + h / 2, 5, h / 2, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#4a3020'; g.beginPath(); g.ellipse(x + w - 3, y + h / 2, 2.5, h / 4, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#ffffff'; g.fillRect(x, y, w - 4, 3); g.fillRect(x + 6, y + 3, 10, 2); },
    boulder(g, x, y, p) { const w = (p.w || 2) * SH.TILE, h = (p.h || 2) * SH.TILE; g.fillStyle = '#3a4258'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + 2, y + 8); g.lineTo(x + w * 0.3, y); g.lineTo(x + w * 0.8, y + 3); g.lineTo(x + w, y + h * 0.5); g.lineTo(x + w, y + h); g.fill();
      g.fillStyle = '#4c566e'; g.beginPath(); g.moveTo(x + 4, y + 10); g.lineTo(x + w * 0.3, y + 2); g.lineTo(x + w * 0.6, y + 6); g.lineTo(x + w * 0.4, y + h * 0.5); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x + w * 0.25, y, w * 0.5, 3); },
    bush(g, x, y, p, T) { g.fillStyle = T.midC; g.beginPath(); g.ellipse(x, y - 5, 13, 8, 0, 0, Math.PI * 2); g.ellipse(x + 9, y - 3, 9, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = T.grass; g.fillRect(x - 8, y - 12, 10, 2); g.fillRect(x + 6, y - 8, 7, 2); },
    drift(g, x, y, p, T) { g.fillStyle = T.edgeLight; g.beginPath(); g.ellipse(x, y, 20, 6, 0, Math.PI, 0); g.fill(); g.fillStyle = T.edgeMid; g.fillRect(x - 12, y - 1, 24, 1); },
    pine(g, x, y, p, T) { g.fillStyle = '#2a1c18'; g.fillRect(x - 1, y - 8, 3, 8); g.fillStyle = T.midC; for (let k = 0; k < 3; k++) { const yy = y - 8 - k * 9, w = 11 - k * 3; g.beginPath(); g.moveTo(x, yy - 12); g.lineTo(x - w, yy); g.lineTo(x + w + 1, yy); g.fill(); g.fillStyle = T.snow ? '#ffffff' : T.grass; g.fillRect(x - w + 3, yy - 2, w * 2 - 5, 1); g.fillStyle = T.midC; } },
    deadtree(g, x, y, p, T) { g.strokeStyle = T.midC; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 30); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x + 1, y - 18); g.lineTo(x - 12, y - 32); g.moveTo(x + 2, y - 26); g.lineTo(x + 14, y - 40); g.moveTo(x + 2, y - 30); g.lineTo(x - 4, y - 46); g.moveTo(x + 9, y - 34); g.lineTo(x + 18, y - 32); g.stroke(); g.lineWidth = 1; },
    bones(g, x, y) { g.fillStyle = '#c8ccd0'; g.fillRect(x - 10, y - 3, 20, 2); for (let i = 0; i < 4; i++) { g.fillRect(x - 8 + i * 5, y - 10 + (i % 2), 2, 8); } g.fillRect(x + 12, y - 7, 6, 6); g.fillStyle = '#1a1a20'; g.fillRect(x + 14, y - 5, 2, 2); },
    shroom(g, x, y, p, T, r) { for (let i = 0; i < 3; i++) { const sx = x + i * 7 - 7, h = 5 + ((r() * 6) | 0), col = i % 2 ? '#ffb8c8' : '#bff0d0'; const gl = g.createRadialGradient(sx, y - h, 1, sx, y - h, 14); gl.addColorStop(0, i % 2 ? 'rgba(255,184,200,0.35)' : 'rgba(190,240,208,0.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(sx - 14, y - h - 14, 28, 28); g.fillStyle = '#d8e8dc'; g.fillRect(sx, y - h, 1, h); g.fillStyle = col; g.fillRect(sx - 2, y - h - 2, 5, 3); } },
    chain(g, x, y, p) { const n = (p.len || 4) * 4; g.fillStyle = '#3a4640'; for (let i = 0; i < n; i++) g.fillRect(x + (i % 2), y + i * 6, 3, 5); g.fillStyle = '#566a60'; g.fillRect(x - 2, y + n * 6, 7, 5); },
    stal(g, x, y, p, T) { const h = (p.len || 2) * 12; g.fillStyle = T.ground; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x, y + h); g.lineTo(x + 7, y); g.fill(); g.fillStyle = T.side; g.fillRect(x - 6, y, 2, 4); },
    banner(g, x, y, p) { g.fillStyle = '#16142c'; g.fillRect(x - 1, y - 70, 3, 70); g.fillRect(x - 1, y - 70, 18, 2); g.fillStyle = p.c || '#23255e'; g.beginPath(); g.moveTo(x + 3, y - 68); g.lineTo(x + 17, y - 68); g.lineTo(x + 17, y - 38); g.lineTo(x + 10, y - 44); g.lineTo(x + 3, y - 38); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 13, y - 68, 4, 28); g.strokeStyle = p.c ? '#ffd27a' : '#cfd6ff'; g.lineWidth = 0.6; g.stroke();
      // the Dusk House's crescent and star; on Starhaven's own red, the city's eight-pointed star
      const st = (sx, sy, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(sx, sy - r); g.quadraticCurveTo(sx, sy, sx + r, sy); g.quadraticCurveTo(sx, sy, sx, sy + r); g.quadraticCurveTo(sx, sy, sx - r, sy); g.quadraticCurveTo(sx, sy, sx, sy - r); g.fill(); };
      if (p.c) { g.save(); g.translate(x + 10, y - 56); g.rotate(Math.PI / 4); st(0, 0, 4, '#c89a3a'); g.restore(); st(x + 10, y - 56, 5, '#ffd27a'); }
      else { g.fillStyle = '#dfe6ff'; g.beginPath(); g.arc(x + 10, y - 56, 4.4, 0, 6.3); g.moveTo(x + 15.5, y - 58); g.arc(x + 12, y - 58, 3.6, 0, 6.3); g.fill('evenodd'); st(x + 12.6, y - 57.8, 2, '#fff6d8'); } },
    crate(g, x, y) { g.fillStyle = '#5a3e2a'; g.fillRect(x - 9, y - 18, 18, 18); g.fillStyle = '#7a5638'; g.fillRect(x - 9, y - 18, 18, 2); g.fillRect(x - 9, y - 10, 18, 2); g.fillStyle = '#3a2618'; g.fillRect(x - 9, y - 18, 2, 18); g.fillRect(x + 7, y - 18, 2, 18); },
    barrel(g, x, y) { g.fillStyle = '#4a3424'; g.fillRect(x - 7, y - 20, 14, 20); g.fillStyle = '#8a8a96'; g.fillRect(x - 7, y - 16, 14, 2); g.fillRect(x - 7, y - 6, 14, 2); g.fillStyle = '#6a4c34'; g.fillRect(x - 5, y - 20, 10, 2); },
    rack(g, x, y) { g.fillStyle = '#3a2a1e'; g.fillRect(x - 14, y - 26, 3, 26); g.fillRect(x + 11, y - 26, 3, 26); g.fillRect(x - 14, y - 22, 28, 3); g.fillStyle = '#c8d2e2'; for (let i = 0; i < 3; i++) { g.fillRect(x - 8 + i * 8, y - 44, 2, 40); g.fillRect(x - 9 + i * 8, y - 48, 4, 6); } },
    fence(g, x, y, p) { const w = (p.w || 6) * SH.TILE; g.fillStyle = '#3a2a1e'; g.fillRect(x, y - 22, w, 3); g.fillRect(x, y - 12, w, 3); for (let i = 0; i <= w; i += 24) g.fillRect(x + i - 2, y - 28, 4, 28); },
    cairn(g, x, y) { g.fillStyle = '#4c566e'; g.fillRect(x - 9, y - 6, 18, 6); g.fillRect(x - 6, y - 12, 13, 6); g.fillRect(x - 3, y - 17, 7, 5); g.fillStyle = '#ffffff'; g.fillRect(x - 3, y - 18, 7, 2); },
  };

  // ---------------------------------------------------------------- per frame
  // Everything is drawn at the screen's full sharpness (SH.RS): painted backdrops laid in soft, the ground and the
  // people on it crisp. Only the overlays (the dark, the vignette) are made small and enlarged.
  D.frame = function (main, w) {
    const vw = layers.viewW, cam = w.cam, fx = SH.fx, t = w.time, VH = SH.VIEW_H;
    let ctx = main; ctx.imageSmoothingEnabled = false;
    let sx = 0, sy = 0;
    if (fx.shake > 0) { sx = Math.round((Math.random() - 0.5) * fx.shake * 2); sy = Math.round((Math.random() - 0.5) * fx.shake * 2); }
    const cx = Math.round(cam.x), cy = Math.round(cam.y);
    const def = w.room.def;

    // backdrop: one theme, or two blended where the room changes place
    const zones = def.zones || [{ x: 0, theme: def.theme }];
    const mid = (cx + vw / 2) / SH.TILE;
    let zi = 0; for (let i = 0; i < zones.length; i++) if (mid >= zones[i].x - 6) zi = i;
    // the camera director's zoom: everything in the world is scaled about the point it is looking at
    const zoom = cam.zoom || 1, zfx = cam.sx != null ? cam.sx : vw / 2, zfy = cam.sy != null ? cam.sy : VH * 0.6;
    ctx.save();
    if (zoom !== 1) { ctx.translate(zfx, zfy); ctx.scale(zoom, zoom); if (cam.roll) ctx.rotate(cam.roll); ctx.translate(-zfx, -zfy); }
    {   // one backdrop, unless the camera is in the stretch where one place turns into the next
      const k = zi > 0 ? Math.min(1, (mid - (zones[zi].x - 6)) / 12) : 0;
      if (k < 1) drawBackdrop(ctx, w, zones[Math.max(0, zi - 1)].theme, cx, cy, vw, VH, 1);
      if (zi > 0) drawBackdrop(ctx, w, zones[zi].theme, cx, cy, vw, VH, k);
    }

    ctx.save();
    ctx.translate(-cx + sx, -cy + sy);
    if (def.cityFrom != null) drawStreet(ctx, w, cx, vw, t);
    if (SETS[def.id]) SETS[def.id](ctx, w, cx, vw, t, false);   // this room's own set: what makes it this place and no other
    if (def.arch != null) drawArch(ctx, w, def.arch);
    if (def.cottage != null) drawCottage(ctx, w, def.cottage, t);
    { const LS = layers.levelScale; ctx.drawImage(layers.level, cx * LS, cy * LS, vw * LS, VH * LS, cx, cy, vw, VH); }
    if (!D.off.ink) inkEdges(ctx, w, THEMES[zones[zi].theme], cx, cy, vw, VH);
    {   // wind: tufts on open ground bend together in slow gusts (dry grass through the snow, weeds at the Rim and on the road)
      const TS = SH.TILE, room = w.room, zname = zones[zi].theme, col = { winter: ['#8a94b0', '#e8eefc'], mountain: ['#7a86a0', '#eef2fa'], dusk: ['#3f6a66', '#7aa89a'], thornwood: ['#3a3668', '#8a7ad0'] }[zname];
      if (col) { const gust = Math.sin(t * 0.021) * 0.6 + Math.sin(t * 0.007 + 1) * 0.5; ctx.lineCap = 'round'; ctx.lineWidth = 0.7;
        const blades = [new Path2D(), new Path2D()];   // every blade of one colour in one path, stroked once: one stroke per blade cost a third of the frame
        for (let tx = Math.floor(cx / TS) - 1; tx <= Math.floor((cx + vw) / TS) + 1; tx++) { const hh = ((tx * 2654435761) >>> 0) / 4294967296; if (hh > 0.42) continue;
          let ty = -1; for (let q = Math.floor(cy / TS); q < Math.floor((cy + VH) / TS) + 1; q++) if (room.get(tx, q) === SH.T_SOLID && room.get(tx, q - 1) === 0) { ty = q; break; } if (ty < 0) continue;
          const bx = tx * TS + 3 + hh * 40 % 16, by = ty * TS - 3;
          for (let k = 0; k < 4; k++) { const len = 5 + ((tx * 7 + k * 13) % 6), bend = (gust + Math.sin(t * 0.05 + tx + k) * 0.25) * (2 + k * 0.6), pb = blades[k % 2]; pb.moveTo(bx + k * 1.8, by); pb.quadraticCurveTo(bx + k * 1.8 + bend * 0.3, by - len * 0.6, bx + k * 1.8 + bend, by - len); } }
        ctx.strokeStyle = col[0]; ctx.stroke(blades[0]); ctx.strokeStyle = col[1]; ctx.stroke(blades[1]); }
    }
    if (w.street && (w.cityLight || 0) > 0.2) {   // light from the windows and doors of a lit street lies on the paving in warm pools
      const gy = 16 * SH.TILE, li = Math.min(1, w.cityLight); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const b of w.street) { if (b.x + b.bw < cx - 60 || b.x > cx + vw + 60 || b.hue * 0.5 + 0.25 > li) continue; const mx = b.x + (b.bw - 6) / 2, fl = 0.85 + 0.15 * Math.sin(t * 0.05 + b.x);
        const pg = ctx.createRadialGradient(mx, gy - 3, 2, mx, gy - 3, b.bw * 0.55); pg.addColorStop(0, 'rgba(255,196,110,' + (0.30 * li * fl).toFixed(3) + ')'); pg.addColorStop(1, 'rgba(255,196,110,0)');
        ctx.save(); ctx.translate(0, gy - 3); ctx.scale(1, 0.16); ctx.translate(0, -(gy - 3)); ctx.fillStyle = pg; ctx.fillRect(mx - b.bw, gy - 3 - b.bw, b.bw * 2, b.bw * 2); ctx.restore();
        const dg = ctx.createLinearGradient(0, gy - 26, 0, gy); dg.addColorStop(0, 'rgba(255,214,140,0)'); dg.addColorStop(1, 'rgba(255,214,140,' + (0.22 * li).toFixed(3) + ')'); ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(mx - 6, gy - 22); ctx.lineTo(mx + 6, gy - 22); ctx.lineTo(mx + 13, gy); ctx.lineTo(mx - 13, gy); ctx.fill(); }
      ctx.restore();
    }
    if (SETS[def.id]) SETS[def.id](ctx, w, cx, vw, t, true);    // ...and the marks on its floor
    if (def.house) drawHouse(ctx, w, def.house);
    if (def.mural) drawMural(ctx, w, def.mural, t);
    for (const g of w.gates) drawGate(ctx, g);
    for (const t of w.thorns || []) if (t.solid) drawThornWall(ctx, t, w.time);
    if (def.exitLight != null) drawExitLight(ctx, def.exitLight, t);
    for (const l of w.lanterns) drawLantern(ctx, l, t);
    for (const m of w.motes || []) {
      if (m.got || m.x < cx - 20 || m.x > cx + vw + 20) continue;
      const my = m.y + Math.sin(t * 0.08 + m.x * 0.05) * 2, tw = 0.6 + 0.4 * Math.sin(t * 0.15 + m.x);
      // stardust: a small four-pointed star, turning slowly in a soft halo (never a pixel cross)
      ctx.globalAlpha = 0.22 * tw; ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(m.x, my, 6.5, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(m.x + 0.5, my); ctx.rotate(Math.sin(t * 0.03 + m.x) * 0.3);
      for (const [r, col] of [[5.2 + tw, '#e8a840'], [3.8 + tw * 0.6, '#ffd27a'], [1.8, '#fffbe8']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.fill(); }
      ctx.restore();
    }
    for (const e of w.things) {
      if (!e.boss && (e.x < cx - 80 || e.x > cx + vw + 80)) continue;
      if (SH.ch4 && SH.ch4.draws(e.kind)) { SH.ch4.draw(ctx, e, t); continue; }
      if (e.kind === 'thornSprite') drawSprite(ctx, e, t);
      else if (e.kind === 'dummy') drawDummy(ctx, e);
      else if (e.kind === 'bulb') drawBulb(ctx, e, t);
      else if (e.kind === 'stag') drawStag(ctx, e, t);
      else if (e.kind === 'brazier') drawBrazier(ctx, e, t);
      else if (e.kind === 'wyrm') drawWyrm2(ctx, e, t);
      else if (e.kind === 'pickup' || e.kind === 'snare' || e.kind === 'target' || e.kind === 'wolf') drawWoods(ctx, e, t);
      else if (e.kind === 'altar') drawAltar(ctx, e, t);
    }
    for (const f of w.fireballs || []) {
      const R = f.big ? 34 : 16;
      const gl = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, R); gl.addColorStop(0, 'rgba(255,200,110,0.9)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = gl; ctx.fillRect(f.x - R, f.y - R, R * 2, R * 2);
      if (f.big) {   // a flame wave: a tall burning crescent
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.dir, 1);
        const fl = Math.sin(t * 0.9) * 2;
        ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.moveTo(-10, -24 - fl); ctx.quadraticCurveTo(22, 0, -10, 24 + fl); ctx.quadraticCurveTo(4, 0, -10, -24 - fl); ctx.fill();
        ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.moveTo(-6, -18); ctx.quadraticCurveTo(17, 0, -6, 18); ctx.quadraticCurveTo(6, 0, -6, -18); ctx.fill();
        ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.moveTo(-1, -10); ctx.quadraticCurveTo(13, 0, -1, 10); ctx.quadraticCurveTo(7, 0, -1, -10); ctx.fill();
        ctx.restore();
      } else {
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.dir, 1);
        ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.quadraticCurveTo(0, -7, -14 - Math.sin(t * 0.8) * 3, 0); ctx.quadraticCurveTo(0, 7, 6, 0); ctx.fill();
        ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(1, 0, 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    for (const sw of w.waves || []) {
      const k = Math.min(1, sw.life / 14), hgt = 20 + Math.sin(sw.t * 0.7) * 3;
      ctx.save(); ctx.translate(sw.x, sw.y); ctx.scale(sw.dir, 1); ctx.globalAlpha = k;
      ctx.fillStyle = '#0a0818'; ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-7, -hgt * 0.55 - 1); ctx.lineTo(-2, -5); ctx.lineTo(7, -hgt - 2); ctx.lineTo(13, 0); ctx.fill();
      ctx.fillStyle = '#8a96b8'; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(-7, -hgt * 0.55); ctx.lineTo(-2, -4); ctx.lineTo(6, -hgt); ctx.lineTo(11, 0); ctx.fill();
      ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(6, -hgt); ctx.lineTo(11, 0); ctx.fill();
      ctx.restore();
    }
    for (const r of w.rocks || []) {
      if (r.ground != null) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(r.x, r.ground - 1, 12, 3, 0, 0, Math.PI * 2); ctx.fill(); }
      if (r.warn <= 0) { ctx.fillStyle = '#5a6680'; ctx.fillRect(r.x - 9, r.y - 16, 18, 16); ctx.fillStyle = '#8a96b8'; ctx.fillRect(r.x - 9, r.y - 16, 18, 3); }
    }
    for (const a of w.arrows || []) {
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(a.vy, a.vx)); ctx.globalAlpha = Math.min(1, a.life / 20);
      ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-14, -1, 14, 2); ctx.fillStyle = '#c8d0e0'; ctx.fillRect(0, -2, 4, 4); ctx.fillStyle = '#e8e0c8'; ctx.fillRect(-16, -2, 3, 4);
      ctx.restore();
    }
    for (const n of w.npcs) (SH.people.has(n.id) ? SH.people.draw : SH.art.npc)(ctx, n, t);   // people are drawn sharp, like Wren
    {   // her shadow, cast straight down onto whatever is under her: smaller and fainter the higher she is
      const p = w.player, TS = SH.TILE, room = w.room, tx = Math.floor(p.x / TS); let gy2 = null;
      for (let ty = Math.floor((p.y - 1) / TS); ty < Math.floor(p.y / TS) + 9; ty++) { const tt = room.get(tx, ty); if (SH.isSolid(tt) || tt === SH.T_ONEWAY) { gy2 = ty * TS; break; } }
      if (gy2 != null && !p.hidden) { const hgt = Math.max(0, gy2 - p.y), k = Math.max(0.25, 1 - hgt / 150);
        ctx.fillStyle = 'rgba(4,3,14,' + (0.42 * k).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(p.x, gy2 - 2.5, 11 * k + 2, 2.6 * k + 0.6, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    for (const g of fx.ghosts) SH.wren.draw(ctx, w.player, { ghost: g });
    if (!w.player.hidden && !D.off.air) { const p = w.player, air = AIR[zones[zi].theme] || AIR.dusk, key = 'back' + air[0]; let bl = layers[key];   // a soft backlight: the protagonist always stands out of what is behind her
      if (!bl) { bl = layers[key] = canvas(64, 64); const bg = bl.getContext('2d'), gr = bg.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, air[0]); gr.addColorStop(1, 'rgba(0,0,0,0)'); bg.fillStyle = gr; bg.fillRect(0, 0, 64, 64); }
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.42; ctx.drawImage(bl, p.x - 30, p.y - 54, 60, 60); ctx.restore(); }
    SH.wren.draw(ctx, w.player, {});
    { const p = w.player;   // guard: crossed blades held in front; bright for the first instant (the parry window)
      if (p.guard > 0) {
        const gx = Math.round(p.x + p.facing * 13), gy = Math.round(p.y - 25), hot = p.guard <= 14;
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = '#0a0818'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gx - 5, gy - 13); ctx.lineTo(gx + 5, gy + 11); ctx.moveTo(gx + 5, gy - 13); ctx.lineTo(gx - 5, gy + 11); ctx.stroke();
        ctx.strokeStyle = hot ? '#fff6d8' : '#c8d2e2'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gx - 5, gy - 13); ctx.lineTo(gx + 5, gy + 11); ctx.moveTo(gx + 5, gy - 13); ctx.lineTo(gx - 5, gy + 11); ctx.stroke();
        ctx.globalAlpha = hot ? 0.9 : 0.45; ctx.strokeStyle = hot ? '#ffd27a' : '#9fc8ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x + p.facing * 4, gy, 20, p.facing > 0 ? -1.1 : Math.PI - 1.1, p.facing > 0 ? 1.1 : Math.PI + 1.1); ctx.stroke();
        ctx.restore();
      }
      if (p.parryT > 0 && w.time % 6 < 3) { ctx.fillStyle = '#ffd27a'; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 52, 2, 2); } }
    for (const m of fx.marks) {   // her mark, the Starborn's: a four-pointed star written in four strokes, then left to dry and fade (it used to spell a W)
      const strokes = [[0, -9, 0, 9], [-9, 0, 9, 0], [-3.2, -3.2, 3.2, 3.2], [3.2, -3.2, -3.2, 3.2]], a = m.t > 40 ? Math.max(0, 1 - (m.t - 40) / 24) : 1;
      ctx.save(); ctx.translate(m.x, m.y - Math.min(6, m.t * 0.12)); ctx.scale(m.dir * 1.25, 1.25); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const pass of [0, 1]) { ctx.strokeStyle = pass ? '#fbf6e6' : '#0a0818'; ctx.lineWidth = pass ? 2 : 4; ctx.globalAlpha = a;
        strokes.forEach((s4, i) => { const k = Math.max(0, Math.min(1, (m.t - i * 3) / 4)); if (k <= 0) return; ctx.beginPath(); ctx.moveTo(s4[0], s4[1]); ctx.lineTo(s4[0] + (s4[2] - s4[0]) * k, s4[1] + (s4[3] - s4[1]) * k); ctx.stroke(); }); }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (w.wyrm && w.wyrm.on) drawWyrm(ctx, w.wyrm, cy, t);
    drawParticles(ctx, fx);
    ctx.restore();

    // the overlays (foreground shapes, the dark, the vignette) go onto one native-size canvas and are laid on once
    if (!layers.post || layers.post.width !== vw) layers.post = canvas(vw, VH);
    const hd = ctx; ctx = layers.post.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, vw, VH); ctx.save();
    if (zoom !== 1) { ctx.translate(zfx, zfy); ctx.scale(zoom, zoom); if (cam.roll) ctx.rotate(cam.roll); ctx.translate(-zfx, -zfy); }
    // the foreground: dark shapes close to the eye, sliding past faster than the world (depth, as in Hollow Knight)
    { const fgName = zones[zi].theme, fg = layers.fg[fgName] || (layers.fg[fgName] = makeForeground(fgName)), fxo = ((cx * 1.45) % fg.width + fg.width) % fg.width;
      ctx.globalAlpha = 0.9; for (let x0 = -fxo; x0 < vw; x0 += fg.width) ctx.drawImage(fg, Math.round(x0), Math.round(w.room.pxH - cy - fg.height + ((w.room.pxH - VH) - cy) * 0.35)); ctx.globalAlpha = 1; }
    if (!D.off.light) { const kk = zi > 0 ? Math.min(1, (mid - (zones[zi].x - 6)) / 12) : 0; drawLight(ctx, w, cx - sx, cy - sy, vw, VH, t, zones[Math.max(0, zi - 1)].theme, zones[zi].theme, kk); }
    ctx.restore();
    ctx.drawImage(layers.vignette, 0, 0);
    hd.restore(); ctx = hd; ctx.drawImage(layers.post, 0, 0);
    if (!D.off.bloom) bloom(ctx, vw, VH);
    if (!D.off.paper) paper(ctx, vw, VH);
    SH.arts.draw(ctx, w, vw, VH);
    // cinema bars slide in while people are talking
    w.letter = (w.letter || 0) + ((SH.game.state === 'talk' ? 1 : 0) - (w.letter || 0)) * 0.15;
    if (w.letter > 0.02) { const lh = Math.round(w.letter * 22); ctx.fillStyle = '#05050d'; ctx.fillRect(0, 0, vw, lh); ctx.fillRect(0, VH - lh, vw, lh); }
    if (fx.flash > 0) { ctx.fillStyle = fx.flashColor; ctx.globalAlpha = Math.min(1, fx.flash / 6); ctx.fillRect(0, 0, vw, VH); ctx.globalAlpha = 1; }
    if (fx.slowmo > 0) { ctx.fillStyle = 'rgba(120,190,255,0.10)'; ctx.fillRect(0, 0, vw, VH); }
    if (w.fade > 0) { ctx.fillStyle = w.fadeColor || '#05050d'; ctx.globalAlpha = Math.min(1, w.fade); ctx.fillRect(0, 0, vw, VH); ctx.globalAlpha = 1; }
  };

  // ---- the hand-drawn finish (v0.18)
  // Inked edges: every face of the ground that meets the air gets an ink line, and every top a lip of light in the
  // place's own colour, drawn with a little waver so it reads as a pen line, not a ruler.
  function inkEdges(ctx, w, T, cx, cy, vw, VH) {
    const TS = SH.TILE, room = w.room, x0 = Math.floor(cx / TS) - 1, x1 = Math.floor((cx + vw) / TS) + 1, y0 = Math.floor(cy / TS) - 1, y1 = Math.floor((cy + VH) / TS) + 1;
    const ink = new Path2D(), lip = new Path2D(), shine = new Path2D(), solid = tt => SH.isSolid(tt), deep = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    const wv = (x, y) => Math.sin(x * 0.37 + y * 0.71) * 0.35;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const tt = room.get(tx, ty); if (!solid(tt) && tt !== SH.T_ONEWAY) continue;
      const X = tx * TS, Y = ty * TS, up = room.get(tx, ty - 1);
      if (!solid(up) && up !== SH.T_ONEWAY) {   // a top in the open air
        ink.moveTo(X, Y + wv(X, Y)); ink.lineTo(X + TS, Y + wv(X + TS, Y));
        lip.moveTo(X, Y + 1.3 + wv(X, Y) * 0.6); lip.lineTo(X + TS, Y + 1.3 + wv(X + TS, Y) * 0.6);
        if ((tx * 7 + ty * 3) % 5 === 0) { shine.moveTo(X + 3, Y + 1.2); shine.lineTo(X + 3 + (tx % 3 + 3), Y + 1.2); }   // a glint along the lip
      }
      if (tt === SH.T_ONEWAY) continue;
      { let d = 0; while (d < 4 && solid(room.get(tx, ty - d - 1))) d++; if (d > 0) deep[d - 1].rect(X, Y, TS, TS); }   // the further from the air, the darker the stone
      if (!solid(room.get(tx - 1, ty))) { ink.moveTo(X + wv(X, Y), Y); ink.lineTo(X + wv(X, Y + TS), Y + TS); }
      if (!solid(room.get(tx + 1, ty))) { ink.moveTo(X + TS + wv(X + TS, Y), Y); ink.lineTo(X + TS + wv(X + TS, Y + TS), Y + TS); }
      if (!solid(room.get(tx, ty + 1)) && room.get(tx, ty + 1) !== SH.T_THORNS) { ink.moveTo(X, Y + TS); ink.lineTo(X + TS, Y + TS); }
    }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = '#05040e'; deep.forEach((pth, i) => { ctx.globalAlpha = [0.1, 0.2, 0.29, 0.36][i]; ctx.fill(pth); }); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(6,4,16,0.9)'; ctx.lineWidth = 1.6; ctx.stroke(ink);
    ctx.strokeStyle = T.edgeLight; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.1; ctx.stroke(lip);
    ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.85; ctx.lineWidth = 0.8; ctx.stroke(shine);
    ctx.restore();
  }
  // Shine: what is bright glows into the air round it. The frame is shrunk, its darks crushed away (multiplied by
  // itself), softened by enlarging it again, and laid back over the picture as light.
  function bloom(ctx, vw, VH) {
    const cv = ctx.canvas, bw = Math.max(8, Math.round(vw / 8)), bh = Math.max(6, Math.round(VH / 8));
    const fresh = !layers.bl1 || layers.bl1.width !== bw;
    if (fresh) { layers.bl1 = canvas(bw, bh); layers.bl2 = canvas(bw, bh); layers.bl3 = canvas(bw * 2, bh * 2); }
    layers.blN = (layers.blN || 0) + 1;
    if (!fresh && layers.blN % 2) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.7; ctx.drawImage(layers.bl3, 0, 0, cv.width, cv.height); ctx.restore(); return; }   // the glow is worked out every other frame; it changes too slowly to tell
    const a = layers.bl1.getContext('2d'), b = layers.bl2.getContext('2d'), c = layers.bl3.getContext('2d');
    a.imageSmoothingEnabled = b.imageSmoothingEnabled = c.imageSmoothingEnabled = true;
    a.globalCompositeOperation = 'copy'; a.drawImage(cv, 0, 0, bw, bh);
    b.globalCompositeOperation = 'copy'; b.drawImage(layers.bl1, 0, 0); b.globalCompositeOperation = 'multiply'; b.drawImage(layers.bl1, 0, 0); b.drawImage(layers.bl1, 0, 0);   // x cubed: only the bright survives
    c.globalCompositeOperation = 'copy'; c.drawImage(layers.bl2, 0, 0, bw * 2, bh * 2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.7; ctx.drawImage(layers.bl3, 0, 0, cv.width, cv.height); ctx.restore();
  }
  // Paper: the faint tooth of a page under everything, so the picture reads as drawn rather than rendered.
  function paper(ctx, vw, VH) {
    if (!layers.paper) { const p = layers.paper = canvas(128, 128), g = p.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
      let h = 12345; const r = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 2600; i++) { const v = 222 + Math.floor(r() * 33); g.fillStyle = 'rgb(' + v + ',' + (v - 4) + ',' + (v - 12) + ')'; g.fillRect(r() * 128, r() * 128, 1 + r() * 1.5, 1 + r()); }
      for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(200,190,170,0.35)'; g.lineWidth = 0.5; g.beginPath(); const x = r() * 128, y = r() * 128; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 14, y + (r() - 0.5) * 4); g.stroke(); }   // fibres
      // laid over the stage by the browser (CSS, multiplied), not painted into every frame: the compositor does it for free
      const st = document.getElementById('stage'); if (st) st.style.setProperty('--paper', 'url(' + p.toDataURL() + ')'); }
  }

  function drawBackdrop(ctx, w, theme, cx, cy, vw, VH, alpha) {
    const T = THEMES[theme], L = layers.bg[theme], t = w.time;
    ctx.save(); ctx.translate(0, VH - SH.VIEW_H0);   // the backdrops were composed for a taller view: keep their horizons in the picture
    ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true;   // painted things are laid in soft
    ctx.drawImage(L.sky, 0, 0, vw, 360);
    if (T.stars) {
      for (const s of layers.stars) {
        const x = ((s.x - cx * s.sp) % 2400 + 2400) % 2400;
        if (x > vw) continue;
        ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(t * 0.03 + s.tw)));
        ctx.fillStyle = s.s > 1 ? PAL.star : PAL.starDim; ctx.fillRect(x, s.y - cy * 0.02, s.s, s.s);
      }
      ctx.globalAlpha = alpha;
    }
    if (L.consts && !D.off.haze) { ctx.globalAlpha = alpha * (0.75 + 0.25 * Math.sin(t * 0.01)); tile(ctx, L.consts, cx * 0.03, 6 - cy * 0.02, vw); ctx.globalAlpha = alpha; }
    if (w.room.def.cityGlowX != null) drawCity(ctx, w, vw, cx, cy);
    // Depth by air: each layer further away loses contrast and takes the colour of the sky; nearer layers are
    // darker, sharper and more detailed, and slide faster. (Atmospheric perspective + detail gradient + parallax.)
    const haze = (a, y0) => { if (D.off.haze) return; const key = theme + y0; let hc = layers.haze[key]; if (!hc) { const H0 = SH.VIEW_H0; hc = layers.haze[key] = canvas(4, H0); const hx = hc.getContext('2d'), hg = hx.createLinearGradient(0, y0, 0, H0); hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(0.55, T.sky[2]); hg.addColorStop(1, T.sky[3]); hx.fillStyle = hg; hx.fillRect(0, 0, 4, H0); } ctx.globalAlpha = alpha * a; ctx.drawImage(hc, 0, 0, vw, SH.VIEW_H0); ctx.globalAlpha = alpha; };   // the full height of the space it is drawn in (it was cut off mid-screen once the camera came in)
    tile(ctx, L.far, cx * 0.12, 10 - cy * 0.08, vw);
    if (T.horizon) {   // Below: the Horizon, always there to the east, a standing curtain of light where the sky comes down
      for (let i = 0; i < 48; i++) {
        const x = ((i * 34 - cx * 0.04) % 1632 + 1632) % 1632 - 16; if (x > vw) continue;
        const ph = Math.sin(t * 0.02 + i * 0.7), hh = 120 + ph * 22 + (i % 5) * 8, y0 = 200 - cy * 0.08;
        const gr = ctx.createLinearGradient(0, y0 - hh, 0, y0); gr.addColorStop(0, 'rgba(255,240,210,0)'); gr.addColorStop(1, 'rgba(' + (i % 3 ? '255,236,200' : '210,225,255') + ',' + (0.3 + ph * 0.07) * alpha + ')');
        ctx.fillStyle = gr; ctx.fillRect(x, y0 - hh, 34, hh);
      }
    }
    haze(0.5, 40);
    ctx.globalAlpha = alpha * 0.6; tile(ctx, L.mid, cx * 0.2 + 370, 6 - cy * 0.16, vw); ctx.globalAlpha = alpha;   // the same wood again, further off
    haze(0.42, 90);
    ctx.globalAlpha = alpha * 0.9; tile(ctx, L.mid, cx * 0.38, 30 - cy * 0.3, vw); ctx.globalAlpha = alpha;
    haze(0.2, 150);
    if (L.near) tile(ctx, L.near, cx * 0.62, 78 - cy * 0.55, vw);
    const mist = ctx.createLinearGradient(0, 180 - cy * 0.3, 0, SH.VIEW_H0);
    mist.addColorStop(0, 'rgba(0,0,0,0)'); mist.addColorStop(1, T.mist);
    ctx.fillStyle = mist; ctx.fillRect(0, 0, vw, SH.VIEW_H0);
    { const air = AIR[theme]; if (air && !D.off.air) { ctx.globalAlpha = alpha * air[1]; ctx.fillStyle = air[0]; ctx.fillRect(0, 0, vw, SH.VIEW_H0); ctx.globalAlpha = alpha; } }
    // shafts of light slanting down through the air (moonlight outdoors, a rose glow Under the Mountain)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (D.off.shafts ? 0 : 5); i++) {
      const sx0 = ((i * 211 - cx * 0.22) % (vw + 260) + vw + 260) % (vw + 260) - 130, wd = 26 + (i * 17) % 30, a = alpha * (0.035 + 0.02 * Math.sin(t * 0.012 + i * 1.7));
      const sg = ctx.createLinearGradient(0, 0, 0, VH * 0.8); sg.addColorStop(0, 'rgba(' + (theme === 'deep' ? '190,160,255' : theme === 'city' ? '255,214,150' : '200,214,255') + ',' + a * 3 + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(sx0, 0); ctx.lineTo(sx0 + wd, 0); ctx.lineTo(sx0 + wd - 90, VH * 0.8); ctx.lineTo(sx0 - 110, VH * 0.8); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // drifting motes
    for (let i = 0; i < (T.snow ? 70 : 22); i++) {
      const px = ((i * 137 + t * (0.15 + (i % 5) * 0.05) - cx * 0.6 + Math.sin(t * 0.02 + i) * 8) % (vw + 40) + vw + 40) % (vw + 40) - 20;
      const py = T.snow ? ((i * 53 + t * (0.5 + (i % 4) * 0.2) - cy * 0.5) % VH + VH) % VH : (i * 53 + Math.sin(t * 0.01 + i) * 20 - cy * 0.5 + 400) % VH;
      ctx.globalAlpha = alpha * (0.3 + 0.3 * Math.sin(t * 0.04 + i));
      ctx.fillStyle = T.motes[i % 2]; ctx.fillRect(px, py, 2, 2);
    }
    ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    ctx.restore();
  }

  function tile(ctx, img, ox, oy, vw) {
    const k = img._s || 1, iw = img.width / k, ih = img.height / k; let x = -(((ox % iw) + iw) % iw);
    for (; x < vw; x += iw) ctx.drawImage(img, Math.round(x * 2) / 2, Math.round(oy * 2) / 2, iw, ih);
  }

  function drawCity(ctx, w, vw, cx, cy) {
    // Starhaven on the far horizon: the place you are working toward.
    const worldX = w.room.def.cityGlowX * SH.TILE;
    const x = Math.round(vw * 0.5 + (worldX - cx - vw * 0.5) * 0.06), y = 232 - cy * 0.05;
    if (x < -120 || x > vw + 120) return;
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 110);
    glow.addColorStop(0, 'rgba(255,210,122,0.38)'); glow.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 120, y - 120, 240, 240);
    ctx.fillStyle = '#2a2558';
    const spires = [[-34, 18], [-24, 30], [-14, 22], [-6, 44], [4, 26], [12, 36], [22, 20], [30, 28]];
    for (const [dx, h] of spires) { ctx.fillRect(x + dx, y - h, 6, h + 20); ctx.beginPath(); ctx.moveTo(x + dx, y - h); ctx.lineTo(x + dx + 3, y - h - 8); ctx.lineTo(x + dx + 6, y - h); ctx.fill(); }
    ctx.fillStyle = PAL.gold;
    for (const [dx, h] of spires) for (let k = 6; k < h; k += 8) ctx.fillRect(x + dx + 2, y - h + k, 2, 2);
    const tw = 0.7 + 0.3 * Math.sin(w.time * 0.05);
    ctx.save(); ctx.globalAlpha *= tw; ctx.fillStyle = '#fff6d8';
    ctx.fillRect(x - 1, y - 74, 3, 3); ctx.fillRect(x - 5, y - 73, 11, 1); ctx.fillRect(x, y - 79, 1, 13);
    ctx.restore();
  }

  // ---------------------------------------------------------------- set pieces, one per room (ART.md: every place says who it belongs to)
  // Each is called twice: once behind the ground (decal = false) and once on top of it (decal = true).
  const SETS = {
    // Garrick's Ring. A general's yard: the shields of the company he lost hang on the wall behind it, each over its
    // owner's name, one hook empty; the Dusk House's banners; a sparring circle inlaid in the moonstone. Past the
    // north gate, the Rim: the same city with the names taken out. Posts whose plaques are scraped blank, and a
    // waystone gone under the glass.
    ring(ctx, w, cx, vw, t, decal) {
      const TS = SH.TILE, gy = 16 * TS, R = (x, y, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), ww, hh); };
      if (decal) {
        // the sparring circle, inlaid in the street: seen edge-on, two gold lines and the House's star at its heart
        const ccx = 24.5 * TS, yy = gy - 3;
        ctx.strokeStyle = '#c9a050'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(ccx, yy, 78, 3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = 'rgba(201,160,80,0.5)'; ctx.beginPath(); ctx.ellipse(ccx, yy, 60, 2.2, 0, 0, Math.PI * 2); ctx.stroke();
        R(ccx - 5, yy, 11, 1, '#ffe9a8'); R(ccx - 1, yy - 2, 3, 5, '#ffe9a8');
        // the Rim: plaques scraped blank on leaning posts
        for (const [px, lean] of [[70, -0.06], [78.5, 0.09], [88, -0.12], [99, 0.07], [109, -0.05]]) {
          ctx.save(); ctx.translate(px * TS, gy); ctx.rotate(lean);
          R(-1.5, -30, 3, 30, '#0a0818'); R(-0.5, -29, 1, 29, '#3a3660'); R(-9, -30, 18, 11, '#0a0818'); R(-8, -29, 16, 9, '#56527e'); R(-8, -29, 16, 1, '#7a76a8');
          ctx.strokeStyle = '#2a2650'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, -27); ctx.lineTo(5, -22); ctx.moveTo(-5, -22); ctx.lineTo(6, -26); ctx.moveTo(-6, -24.5); ctx.lineTo(6, -24); ctx.stroke();   // the name, scraped out
          ctx.restore();
        }
        // a waystone the glass has taken: the names on it run under the black and stop
        ctx.save(); ctx.translate(74 * TS, gy); ctx.rotate(0.5);
        R(-6, -34, 12, 34, '#0a0818'); R(-5, -33, 10, 33, '#8a8ea6'); R(-5, -33, 2, 33, '#b8bcd0'); for (let r = 0; r < 4; r++) R(-2, -29 + r * 4, 5 - r, 1, '#5a5e78');
        ctx.fillStyle = '#0a0818'; ctx.beginPath(); ctx.moveTo(-7, -18); ctx.lineTo(-2, -24); ctx.lineTo(2, -15); ctx.lineTo(7, -20); ctx.lineTo(7, 1); ctx.lineTo(-7, 1); ctx.fill();
        ctx.strokeStyle = 'rgba(154,138,224,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-7, -18); ctx.lineTo(-2, -24); ctx.lineTo(2, -15); ctx.lineTo(7, -20); ctx.stroke();
        ctx.restore();
        return;
      }
      // ---- behind the ground: the shield wall
      const x0 = 2.3 * TS, ww = 116, wh = 54, top = gy - wh;
      R(x0 - 2, top - 5, ww + 4, 5, '#0a0818'); R(x0 - 1, top - 4, ww + 2, 4, '#4e4a86'); R(x0 - 1, top - 4, ww + 2, 1, '#c8bcff');
      R(x0, top, ww, wh, '#2c2a58'); for (let r = 0; r < 5; r++) { R(x0, top + r * 11, ww, 1, '#1e1c40'); for (let c = 0; c < 6; c++) R(x0 + c * 20 + (r % 2) * 10, top + r * 11, 1, 11, '#1e1c40'); }
      for (let r = 0; r < 3; r++) for (let c = 0; c < 14; c++) {
        const sx = x0 + 6 + c * 8, sy = top + 9 + r * 16, i = r * 14 + c, missing = i === 17;
        R(sx - 0.5, sy - 5.5, 1, 2, '#0a0818');   // the hook
        if (!missing) {
          ctx.fillStyle = '#0a0818'; ctx.beginPath(); ctx.arc(sx, sy, 3.6, 0, 6.3); ctx.fill();
          ctx.fillStyle = ['#8f96c0', '#7a80aa', '#9aa0c8'][i % 3]; ctx.beginPath(); ctx.arc(sx, sy, 2.9, 0, 6.3); ctx.fill();
          R(sx - 2, sy - 2, 2, 1, '#dfe4f8'); if (i % 4 === 1) R(sx, sy, 2, 1, '#555a86'); if (i % 5 === 2) R(sx - 1, sy + 1, 1, 2, '#555a86');   // a dent, a cut: no two alike
          R(sx - 0.5, sy - 0.5, 1, 1, '#ffd27a');
        }
        R(sx - 3, sy + 5, 6, 2, missing ? '#56527e' : '#c9a050'); if (!missing) R(sx - 2, sy + 5.5, 3 + (i % 3), 1, '#5a3e1c');   // the name under it; under the empty hook, a blank
      }
      // the Dusk House's banners, either side: indigo, a silver crescent and star, the hem stirring
      for (const bx of [x0 - 9, x0 + ww + 9]) {
        R(bx - 1, gy - 92, 3, 92, '#0a0818'); R(bx, gy - 91, 1, 91, '#5a5490'); R(bx - 6, gy - 93, 13, 3, '#0a0818'); R(bx - 5, gy - 92, 11, 1, '#c8bcff');
        const sw = Math.sin(t * 0.03 + bx) * 1.5;
        ctx.fillStyle = '#0a0818'; ctx.beginPath(); ctx.moveTo(bx - 6, gy - 90); ctx.lineTo(bx + 7, gy - 90); ctx.lineTo(bx + 7 + sw, gy - 50); ctx.lineTo(bx + 0.5 + sw * 0.6, gy - 56); ctx.lineTo(bx - 6 + sw, gy - 50); ctx.fill();
        ctx.fillStyle = '#2a2a7a'; ctx.beginPath(); ctx.moveTo(bx - 5, gy - 89); ctx.lineTo(bx + 6, gy - 89); ctx.lineTo(bx + 6 + sw, gy - 52); ctx.lineTo(bx + 0.5 + sw * 0.6, gy - 58); ctx.lineTo(bx - 5 + sw, gy - 52); ctx.fill();
        ctx.fillStyle = '#dfe6ff'; ctx.beginPath(); ctx.arc(bx + 0.5, gy - 76, 3.4, 0, 6.3); ctx.fill(); ctx.fillStyle = '#2a2a7a'; ctx.beginPath(); ctx.arc(bx + 2, gy - 77, 3, 0, 6.3); ctx.fill(); R(bx + 2, gy - 69, 1, 3, '#dfe6ff'); R(bx + 1, gy - 68, 3, 1, '#dfe6ff');
      }
    },
  };

  // ---------------------------------------------------------------- Starhaven pieces
  // House fronts along the street. Their windows light up as the street is restored (w.cityLight 0..1).
  function drawStreet(ctx, w, cx, vw, t) {
    const TS = SH.TILE, def = w.room.def, x0 = def.cityFrom * TS, x1 = (def.cityTo != null ? def.cityTo : def.house ? def.house.x0 : def.width) * TS;
    const gy = 16 * TS, light = w.cityLight || 0;
    if (!w.street) { // lay the street out once per room so it never shifts
      const r = rng(77); w.street = [];
      for (let x = x0; x < x1;) {
        const b = { x, bw: 70 + ((r() * 50) | 0), bh: 90 + ((r() * 70) | 0), hue: r(), wins: [] };
        for (let wy = gy - b.bh + 14; wy < gy - 26; wy += 22) for (let wx = x + 10; wx < x + b.bw - 22; wx += 22) b.wins.push({ wx, wy, k: r() });
        w.street.push(b); x += b.bw;
      }
    }
    // Starhaven's houses: moonstone walls, arched windows, and roofs that end in a dome with a crescent or a spire
    // with a star on it. When the street is lit, the stars on the roofs light too, and bridges of light join them.
    const star = (sx, sy, rad, col) => { ctx.fillStyle = col; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? rad * 0.42 : rad; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.fill(); };
    w.street.forEach((b, i) => {
      const x = b.x, bw = b.bw - 6, bh = b.bh, top = gy - bh, cxm = x + bw / 2, kind = (b.hue * 3) | 0;
      if (x + b.bw < cx - 40 || x > cx + vw + 40) return;
      const wall = ['#24224a', '#2a2652', '#211f44'][kind];
      {   // depth: the side wall of each house shows on the side away from the middle of the screen, and swings as you pass
        const off = Math.max(-1, Math.min(1, ((x + bw / 2) - (cx + vw / 2)) / (vw * 0.5))), sd = Math.round(Math.abs(off) * 11);
        if (sd > 0) { ctx.fillStyle = SH.shade(wall, 0.55); const sx0 = off > 0 ? x - sd : x + bw;
          ctx.beginPath(); ctx.moveTo(sx0, top + 4); ctx.lineTo(sx0 + sd, top + (off > 0 ? 0 : 4)); if (off > 0) { ctx.lineTo(sx0 + sd, gy); ctx.lineTo(sx0, gy - 2); } else { ctx.lineTo(sx0 + sd, top + 4); ctx.lineTo(sx0 + sd, gy - 2); ctx.lineTo(sx0, gy); ctx.lineTo(sx0, top); }
          ctx.fill();
          ctx.fillStyle = SH.shade(wall, 0.4); for (let yy = top + 30; yy < gy - 30; yy += 44) ctx.fillRect(sx0, yy + 1, sd, 2); }
      }
      ctx.fillStyle = wall; ctx.fillRect(x, top, bw, bh);
      ctx.fillStyle = SH.shade(wall, 1.35); ctx.fillRect(x, top, 2, bh); ctx.fillRect(x, top, bw, 2);
      ctx.fillStyle = SH.shade(wall, 0.7); ctx.fillRect(x + bw - 3, top, 3, bh);
      for (let yy = top + 30; yy < gy - 30; yy += 44) { ctx.fillStyle = SH.shade(wall, 1.2); ctx.fillRect(x - 2, yy, bw + 4, 2); }   // a moulding at each floor
      // the roof
      let tipY;
      if (kind === 0) {   // a dome with a crescent
        ctx.fillStyle = '#3a3470'; ctx.beginPath(); ctx.ellipse(cxm, top, bw * 0.42, bw * 0.34, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = 'rgba(220,210,255,0.25)'; ctx.beginPath(); ctx.ellipse(cxm - bw * 0.12, top - bw * 0.16, bw * 0.08, bw * 0.12, -0.4, 0, Math.PI * 2); ctx.fill();
        tipY = top - bw * 0.34 - 6; ctx.fillStyle = '#3a3470'; ctx.fillRect(cxm - 1, tipY + 2, 2, 6);
      } else {            // a steep spire
        const sh = 26 + bw * 0.3; ctx.fillStyle = kind === 1 ? '#34306a' : '#2e2a60';
        ctx.beginPath(); ctx.moveTo(x - 4, top); ctx.lineTo(cxm, top - sh); ctx.lineTo(x + bw + 4, top); ctx.fill();
        ctx.fillStyle = 'rgba(220,210,255,0.18)'; ctx.beginPath(); ctx.moveTo(x - 4, top); ctx.lineTo(cxm, top - sh); ctx.lineTo(cxm - 4, top); ctx.fill();
        tipY = top - sh - 6;
      }
      const lit = light > 0.25 + b.hue * 0.5, tw = 0.75 + 0.25 * Math.sin(t * 0.06 + i * 1.7);
      if (kind === 0) { ctx.fillStyle = lit ? '#ffe9a8' : '#5a5290'; ctx.beginPath(); ctx.arc(cxm, tipY, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#3a3470'; ctx.beginPath(); ctx.arc(cxm + 2.5, tipY - 1.5, 4.2, 0, Math.PI * 2); ctx.fill(); }
      else star(cxm, tipY, 5, lit ? '#ffe9a8' : '#5a5290');
      if (lit) { ctx.globalAlpha = 0.28 * tw; const g = ctx.createRadialGradient(cxm, tipY, 1, cxm, tipY, 26); g.addColorStop(0, 'rgba(255,233,168,1)'); g.addColorStop(1, 'rgba(255,233,168,0)'); ctx.fillStyle = g; ctx.fillRect(cxm - 26, tipY - 26, 52, 52); ctx.globalAlpha = 1; }
      b.tip = [cxm, tipY];
      // arched windows; a round one under the roof
      for (const { wx, wy, k } of b.wins) {
        if (wx + 10 > x + bw - 4) continue;
        const on = k < light * 1.1;
        ctx.fillStyle = on ? (Math.sin(t * 0.05 + wx) > -0.9 ? '#ffd98a' : '#e8b860') : '#0e0c22';
        ctx.beginPath(); ctx.moveTo(wx, wy + 13); ctx.lineTo(wx, wy + 4); ctx.arc(wx + 4.5, wy + 4, 4.5, Math.PI, 0); ctx.lineTo(wx + 9, wy + 13); ctx.fill();
        if (on) { ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffd27a'; ctx.fillRect(wx - 6, wy - 6, 21, 25); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(120,80,40,0.5)'; ctx.fillRect(wx + 4, wy + 1, 1, 12); }
      }
      ctx.fillStyle = light > 0.5 ? '#ffe9a8' : '#14122c'; ctx.beginPath(); ctx.arc(cxm, top + 14, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = SH.shade(wall, 0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cxm - 6, top + 14); ctx.lineTo(cxm + 6, top + 14); ctx.moveTo(cxm, top + 8); ctx.lineTo(cxm, top + 20); ctx.stroke();
      // the door, arched, with a step
      ctx.fillStyle = '#0c0a1e'; ctx.beginPath(); ctx.moveTo(cxm - 7, gy); ctx.lineTo(cxm - 7, gy - 18); ctx.arc(cxm, gy - 18, 7, Math.PI, 0); ctx.lineTo(cxm + 7, gy); ctx.fill();
      ctx.fillStyle = SH.shade(wall, 1.4); ctx.fillRect(cxm - 10, gy - 2, 20, 2);
    });
    // bridges of light from roof to roof, once the street is lit
    if (light > 0.6) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,214,150,' + (0.25 * (light - 0.6) / 0.4).toFixed(3) + ')'; ctx.lineWidth = 1.5;
      for (let i = 0; i + 1 < w.street.length; i += 2) { const a = w.street[i].tip, c = w.street[i + 1].tip; if (!a || !c || c[0] < cx - 40 || a[0] > cx + vw + 40) continue; const my = Math.min(a[1], c[1]) - 18; ctx.beginPath(); ctx.moveTo(a[0], a[1] + 6); ctx.quadraticCurveTo((a[0] + c[0]) / 2, my, c[0], c[1] + 6); ctx.stroke(); }
      ctx.restore();
    }
    // street lamps: a small caught star in an iron cage
    for (let lx = x0 + 60; lx < x1; lx += 200) {
      const on = light > 0.3;
      if (on) { const g = ctx.createRadialGradient(lx, gy - 56, 2, lx, gy - 56, 54); g.addColorStop(0, 'rgba(255,224,160,0.42)'); g.addColorStop(1, 'rgba(255,224,160,0)'); ctx.fillStyle = g; ctx.fillRect(lx - 54, gy - 110, 108, 108); }
      ctx.fillStyle = '#16142c'; ctx.fillRect(lx - 1, gy - 48, 3, 48); ctx.fillRect(lx - 4, gy - 2, 9, 2);
      ctx.strokeStyle = '#16142c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lx + 0.5, gy - 56, 7, 0, Math.PI * 2); ctx.stroke();
      star(lx + 0.5, gy - 56, 4.5, on ? '#fff3c0' : '#2a2850');
    }
  }
  function drawArch(ctx, w, ax) {
    const TS = SH.TILE, x = ax * TS, gy = 16 * TS;
    ctx.fillStyle = '#1e1a3c';
    ctx.fillRect(x - 40, gy - 120, 16, 120); ctx.fillRect(x + 24, gy - 120, 16, 120);
    ctx.beginPath(); ctx.moveTo(x - 44, gy - 116); ctx.quadraticCurveTo(x, gy - 170, x + 44, gy - 116); ctx.lineTo(x + 44, gy - 104); ctx.quadraticCurveTo(x, gy - 150, x - 44, gy - 104); ctx.fill();
    ctx.fillStyle = PAL.gold; ctx.fillRect(x - 1, gy - 150, 3, 10); ctx.fillRect(x - 5, gy - 146, 11, 2);
    ctx.font = "800 9px 'Cinzel', Georgia, serif"; ctx.textAlign = 'center'; ctx.fillStyle = '#cfc4ff'; ctx.fillText('STARHAVEN', x, gy - 128);
  }
  function drawHouse(ctx, w, h) {
    const TS = SH.TILE, x0 = h.x0 * TS, x1 = h.x1 * TS, top = h.top * TS, gy = 16 * TS;
    ctx.fillStyle = '#1c1a3a'; ctx.fillRect(x0, top + 4, x1 - x0, gy - top - 4);
    ctx.fillStyle = '#d6ccff'; ctx.fillRect(x0, top, x1 - x0, 2);
    const light = w.cityLight || 0;
    for (let x = x0 + 18; x < x1 - 30; x += 40) { ctx.fillStyle = light > 0.5 ? '#ffd98a' : '#0e0c22'; ctx.fillRect(x, top + 26, 14, 18); ctx.fillRect(x, top + 74, 14, 18); }
    ctx.fillStyle = '#3a2a1e'; ctx.fillRect(x1 - 52, gy - 40, 22, 40); ctx.fillStyle = PAL.gold; ctx.fillRect(x1 - 34, gy - 22, 2, 2);
    // rooftop rail and a lantern
    ctx.fillStyle = '#2a2650'; for (let x = x0; x < x1; x += 10) ctx.fillRect(x, top - 10, 2, 10); ctx.fillRect(x0, top - 12, x1 - x0, 2);
  }
  function drawMural(ctx, w, m, t) {
    const TS = SH.TILE, x = m.x * TS, wd = m.w * TS, gy = 16 * TS, ht = 96, y = gy - ht - 6;
    ctx.fillStyle = '#2a2648'; ctx.fillRect(x - 4, y - 4, wd + 8, ht + 10);
    ctx.fillStyle = '#4a4668'; ctx.fillRect(x, y, wd, ht);
    for (let by = y; by < y + ht; by += 12) { ctx.fillStyle = '#3e3a5c'; ctx.fillRect(x, by, wd, 1); }
    const k = w.muralProgress || 0;
    if (k > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, wd * k, ht); ctx.clip();
      const g = ctx.createLinearGradient(0, y, 0, y + ht); g.addColorStop(0, '#1a2a7a'); g.addColorStop(0.6, '#6a3a9a'); g.addColorStop(1, '#ff9a7a');
      ctx.fillStyle = g; ctx.fillRect(x, y, wd, ht);
      ctx.fillStyle = '#fff6d8'; for (let i = 0; i < 14; i++) ctx.fillRect(x + (i * 37) % wd, y + 6 + (i * 13) % 40, 2, 2);
      ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(x + wd * 0.75, y + 24, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1438';
      for (let i = 0; i < 7; i++) { const bx = x + 8 + i * 15, bh = 20 + (i % 3) * 12; ctx.fillRect(bx, y + ht - bh, 11, bh); }
      ctx.fillStyle = '#ffd27a'; for (let i = 0; i < 7; i++) ctx.fillRect(x + 12 + i * 15, y + ht - 14, 3, 3);
      ctx.restore();
      if (k < 1) { ctx.fillStyle = '#fff6d8'; ctx.fillRect(x + wd * k - 1, y, 2, ht); }
    }
    if (w.muralNear && k < 1) {
      const bob = Math.round(Math.sin(t * 0.1) * 2);
      ctx.fillStyle = PAL.gold; ctx.fillRect(x + wd / 2 - 1, y - 18 + bob, 3, 8); ctx.fillRect(x + wd / 2 - 1, y - 8 + bob, 3, 3);
    }
  }
  function drawGate(ctx, g) {
    if (!g.closed && (g.lift || 0) >= 1) return;
    const TS = SH.TILE, x = g.x * TS, top = g.top * TS, bot = g.bottom * TS, lift = (g.lift || 0) * (bot - top);
    ctx.fillStyle = '#3a2a1e'; ctx.fillRect(x + 2, top - lift, TS - 4, bot - top);
    ctx.fillStyle = '#5a4430'; for (let y = top - lift + 6; y < bot - lift; y += 14) ctx.fillRect(x + 2, y, TS - 4, 3);
    ctx.fillStyle = '#ffd27a'; ctx.fillRect(x + TS / 2 - 2, bot - lift - 40, 4, 4);
  }
  function drawExitLight(ctx, ex, t) {
    const TS = SH.TILE, x = ex * TS + TS / 2;
    const g = ctx.createRadialGradient(x, 300, 6, x, 300, 150 + Math.sin(t * 0.05) * 10);
    g.addColorStop(0, 'rgba(255,250,230,0.85)'); g.addColorStop(0.3, 'rgba(255,220,180,0.35)'); g.addColorStop(1, 'rgba(255,220,180,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 160, 140, 320, 280);
    ctx.fillStyle = 'rgba(255,252,240,0.9)'; ctx.fillRect(x - 10, 96, 20, 288);
  }
  function drawWyrm(ctx, wy, cy, t) {
    // the Swallowing Dark: the Eclipse's hunger, a wall of nothing that eats the light as it comes
    const x = wy.x, top = cy - 20, bot = cy + SH.VIEW_H + 20;
    ctx.fillStyle = '#000000'; ctx.fillRect(x - 2000, top, 2000, bot - top);
    ctx.beginPath(); ctx.moveTo(x, top);
    for (let y = top; y <= bot; y += 12) ctx.lineTo(x + 16 + Math.sin(y * 0.06 + t * 0.25) * 12 + Math.sin(y * 0.17 - t * 0.4) * 5, y);
    ctx.lineTo(x - 10, bot); ctx.fill();
    for (let i = 0; i < 26; i++) {   // the light it is eating: specks pulled into its edge
      const k = ((t * 0.02 + i * 0.137) % 1), yy = top + ((i * 97) % (bot - top)), xx = x + 70 - k * 70;
      ctx.globalAlpha = 1 - k; ctx.fillStyle = i % 3 ? '#c8b8ff' : '#fff6d8'; ctx.fillRect(Math.round(xx), Math.round(yy), 2, 2);
    }
    ctx.globalAlpha = 1;
    const ey = cy + 150 + Math.sin(t * 0.07) * 10, bl = (t % 160) < 6;
    if (!bl) { ctx.fillStyle = '#e0d8ff'; ctx.fillRect(x - 8, ey, 12, 3); ctx.fillRect(x - 8, ey + 34, 12, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, ey, 3, 3); ctx.fillRect(x - 3, ey + 34, 3, 3); }
  }

  function drawParticles(ctx, fx) {
    for (const r of fx.rings) {
      ctx.globalAlpha = r.life / r.max; ctx.strokeStyle = r.color; ctx.lineWidth = r.width;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    }
    for (const p of fx.parts) {
      const a = Math.min(1, p.life / p.max * 1.4);
      if (p.glow) { ctx.globalAlpha = a * 0.3; ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size, p.y - p.size, p.size * 3, p.size * 3); }
      ctx.globalAlpha = a; ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.lineCap = 'round';
    for (const l of fx.lines) {
      const k = l.life / l.max, c = Math.cos(l.ang), sn = Math.sin(l.ang);
      ctx.globalAlpha = k; ctx.strokeStyle = l.slash ? '#ffffff' : '#ffe9a8'; ctx.lineWidth = l.slash ? 3 * k + 1 : 2;
      ctx.beginPath();
      if (l.slash) { ctx.moveTo(l.x - c * l.len * (1.2 - k * 0.4), l.y - sn * l.len * (1.2 - k * 0.4)); ctx.lineTo(l.x + c * l.len * (1.2 - k * 0.4), l.y + sn * l.len * (1.2 - k * 0.4)); }
      else { ctx.moveTo(l.x + c * l.dist, l.y + sn * l.dist); ctx.lineTo(l.x + c * (l.dist + l.len * k), l.y + sn * (l.dist + l.len * k)); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.font = "italic 12px 'IM Fell English', Georgia, serif"; ctx.lineJoin = 'round';   // words in the air are ink, written
    for (const wd of fx.words) {
      ctx.globalAlpha = Math.min(1, wd.life / 15);
      ctx.strokeStyle = 'rgba(5,5,13,0.85)'; ctx.lineWidth = 2.6; ctx.strokeText(wd.text, wd.x, wd.y);
      ctx.fillStyle = wd.color; ctx.fillText(wd.text, wd.x, wd.y);
    }
    ctx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- props
  // Waystones: standing stones along the road, carved with the names of travellers who passed. Touching one, Wren
  // cuts her own mark into it (that is what 'lit' means in the code: marked). No light; a fresh cut catches the sky.
  function drawLantern(ctx, l, t) {
    const x = l.px, y = l.py, big = l.end, h = big ? 52 : 38, w = big ? 16 : 12;
    ctx.fillStyle = '#0a0818'; ctx.fillRect(x - w / 2 - 1, y - h - 1, w + 2, h + 1); ctx.fillRect(x - w / 2 + 1, y - h - 4, w - 2, 4);
    ctx.fillStyle = '#8a8ea6'; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillRect(x - w / 2 + 2, y - h - 3, w - 4, 3);
    ctx.fillStyle = '#b8bcd0'; ctx.fillRect(x - w / 2, y - h, 2, h); ctx.fillStyle = '#5a5e78'; ctx.fillRect(x + w / 2 - 2, y - h, 2, h);
    ctx.fillStyle = '#5a5e78'; for (let r = 0; r < (big ? 9 : 6); r++) ctx.fillRect(x - w / 2 + 3, y - h + 5 + r * 4, w - 6 - ((r * 3) % 4), 1);   // other travellers' names
    ctx.fillStyle = '#e8eef8'; ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 2);   // snow or dust at its foot
    if (big) { ctx.fillStyle = '#e8c070'; ctx.fillRect(x - 1, y - h - 12, 2, 8); ctx.fillRect(x - 4, y - h - 9, 8, 2); }   // a star cut on the top of the last stone
    if (l.lit) {   // her mark, freshly cut: a little W of a wing, catching the sky
      const k = 0.7 + 0.3 * Math.sin(t * 0.05 + x), my = y - h + (big ? 18 : 12);
      ctx.fillStyle = 'rgba(223,230,255,' + k + ')'; ctx.fillRect(x - 4, my, 1, 4); ctx.fillRect(x - 3, my + 4, 2, 1); ctx.fillRect(x - 1, my + 2, 1, 3); ctx.fillRect(x + 1, my + 4, 2, 1); ctx.fillRect(x + 3, my, 1, 4);
    }
  }

  function drawDummy(ctx, d) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.tilt);
    ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-2, -40, 4, 40);
    ctx.fillStyle = d.flash > 0 ? '#ffffff' : '#c89c52'; ctx.fillRect(-10, -36, 20, 22);
    ctx.fillStyle = '#8a6630'; ctx.fillRect(-10, -26, 20, 2); ctx.fillRect(-12, -34, 24, 3);
    ctx.fillStyle = d.flash > 0 ? '#ffffff' : '#e2c48a'; ctx.fillRect(-7, -48, 14, 13);
    ctx.fillStyle = '#5a3f22'; ctx.fillRect(-3, -44, 2, 2); ctx.fillRect(2, -44, 2, 2);
    ctx.restore();
  }

  function drawBulb(ctx, b, t) {
    const y = b.y + Math.sin(b.t) * 3, x = b.x;
    if (b.closed > 0) {
      ctx.fillStyle = '#2a2444'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      return;
    }
    const g = ctx.createRadialGradient(x, y, 2, x, y, 26); g.addColorStop(0, 'rgba(159,232,255,0.45)'); g.addColorStop(1, 'rgba(159,232,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 26, y - 26, 52, 52);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + b.t * 0.6;
      ctx.fillStyle = i % 2 ? '#4a8ac8' : '#9fe8ff';
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 7, 4, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    // a down-arrow hint above: strike down here
    const bob = Math.round(Math.sin(t * 0.12) * 2);
    ctx.fillStyle = 'rgba(255,233,168,0.8)';
    ctx.fillRect(x - 1, y - 30 + bob, 2, 6); ctx.fillRect(x - 3, y - 25 + bob, 6, 2); ctx.fillRect(x - 1, y - 23 + bob, 2, 2);
  }

  function drawCottage(ctx, w, cx0, t) {
    // the sisters' cottage at the edge of the village
    const TS = SH.TILE, x = cx0 * TS, gy = 16 * TS;
    ctx.fillStyle = '#3a2a24'; ctx.fillRect(x, gy - 70, 110, 70);
    ctx.fillStyle = '#4a3a30'; for (let y = gy - 66; y < gy; y += 10) ctx.fillRect(x, y, 110, 2);
    ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.moveTo(x - 10, gy - 70); ctx.lineTo(x + 55, gy - 112); ctx.lineTo(x + 120, gy - 70); ctx.fill();
    ctx.fillStyle = '#2a1c18'; ctx.fillRect(x + 80, gy - 112, 12, 30);
    for (let i = 0; i < 6; i++) { const k = ((t * 0.4 + i * 20) % 120) / 120; ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = '#c8d0e0'; ctx.beginPath(); ctx.arc(x + 86 + Math.sin(k * 6 + i) * 6, gy - 116 - k * 70, 4 + k * 8, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(x + 30, gy - 40, 2, x + 30, gy - 40, 40); g.addColorStop(0, 'rgba(255,190,110,0.5)'); g.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 10, gy - 80, 80, 80);
    ctx.fillStyle = '#ffc070'; ctx.fillRect(x + 20, gy - 50, 20, 16); ctx.fillStyle = '#3a2a24'; ctx.fillRect(x + 29, gy - 50, 2, 16);
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(x + 66, gy - 40, 18, 40);
  }
  function drawThornWall(ctx, tw, t) {
    const TS = SH.TILE, x = tw.x * TS, top = tw.top * TS, bot = 16 * TS, wd = tw.w * TS;
    // a wall of the Eclipse's black glass: facets, cold highlights, a violet sheen
    ctx.fillStyle = '#0c0a16'; ctx.fillRect(x + 2, top, wd - 4, bot - top);
    for (let y = top; y < bot; y += 14) for (let k = 0; k < 3; k++) {
      const sx = x + 2 + k * (wd - 4) / 3, w3 = (wd - 4) / 3, o = ((y / 14 | 0) + k) % 2;
      ctx.fillStyle = o ? '#1c1830' : '#2a2444'; ctx.beginPath(); ctx.moveTo(sx, y + (o ? 0 : 6)); ctx.lineTo(sx + w3, y + (o ? 6 : 0)); ctx.lineTo(sx + w3, y + 14); ctx.lineTo(sx, y + 14); ctx.fill();
      ctx.fillStyle = 'rgba(224,212,255,0.55)'; ctx.fillRect(Math.round(sx + 2), Math.round(y + (o ? 1 : 6)), Math.round(w3 * 0.4), 1);
    }
    for (let k = 0; k < 4; k++) { const sx = x + 4 + k * (wd - 8) / 3, sh = 12 + (k % 2) * 8; ctx.fillStyle = '#2a2444'; ctx.beginPath(); ctx.moveTo(sx - 4, top); ctx.lineTo(sx, top - sh); ctx.lineTo(sx + 4, top); ctx.fill(); ctx.fillStyle = '#e0d4ff'; ctx.fillRect(sx - 1, top - sh, 1, 3); }
    const g = ctx.createLinearGradient(x - 20, 0, x + wd + 20, 0); g.addColorStop(0, 'rgba(170,140,255,0)'); g.addColorStop(0.5, 'rgba(170,140,255,0.14)'); g.addColorStop(1, 'rgba(170,140,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 20, top, wd + 40, bot - top);
  }
  // The Eclipse's seals: knots of black glass that nothing but fire will move. Melted ('lit'), they are a puddle of slag.
  function drawBrazier(ctx, b, t) {
    const x = b.x, y = b.y;
    if (b.lit) {
      ctx.fillStyle = '#1a1626'; ctx.beginPath(); ctx.ellipse(x, y - 2, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2a3a'; ctx.beginPath(); ctx.ellipse(x - 2, y - 3, 8, 2, 0, 0, Math.PI * 2); ctx.fill();
      const cool = Math.max(0, 1 - ((b.litT = (b.litT || 0) + 1) / 240)); if (cool > 0) { ctx.globalAlpha = cool; ctx.fillStyle = '#ff8a3a'; ctx.fillRect(x - 6, y - 4, 12, 2); ctx.globalAlpha = 1; }
      return;
    }
    ctx.fillStyle = '#0a0818'; ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x - 9, y - 22); ctx.lineTo(x - 2, y - 34); ctx.lineTo(x + 4, y - 26); ctx.lineTo(x + 11, y - 30); ctx.lineTo(x + 13, y); ctx.fill();
    ctx.fillStyle = '#1e1a36'; ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x - 8, y - 20); ctx.lineTo(x - 2, y - 31); ctx.lineTo(x + 3, y - 24); ctx.lineTo(x + 10, y - 27); ctx.lineTo(x + 11, y); ctx.fill();
    ctx.strokeStyle = 'rgba(190,170,255,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 2, y - 31); ctx.lineTo(x - 1, y - 2); ctx.moveTo(x + 10, y - 27); ctx.lineTo(x + 5, y - 2); ctx.stroke();
    ctx.fillStyle = '#c8b8ff'; ctx.fillRect(x - 3, y - 16, 2, 2);   // her mark, an eye of glass
  }
  // Wyrms: a long, low, armored body; the head glows red while winding up; stars circle it when dazed.
  // Drawn twice: once enlarged in the outline colour, then in colour, so it reads against any ground.
  function wyrmBody(ctx, e, t, ol) {
    const fl = e.flash > 0 && !ol;
    const body = ol || (fl ? '#ffffff' : '#2e2a52'), dark = ol || (fl ? '#ffffff' : '#1c1a36'), belly = ol || (fl ? '#ffffff' : '#4a4280'), plate = ol || (fl ? '#ffffff' : '#9a8ae0');   // a star-eater: night-dark hide, black glass plates, and the light it has swallowed showing through
    const g = ol ? 1.6 : 0;   // outline growth
    const wave = e.state === 'charge' ? Math.sin(e.t * 0.8) * 2 : Math.sin(t * 0.05) * 1;
    const open = e.state === 'inhale' || e.state === 'breath' || e.state === 'roar';
    const headUp = e.state === 'roar' ? -6 : e.state === 'inhale' ? -3 : e.state === 'stun' ? 4 : 0;
    // tail
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-24, -15 - g); ctx.quadraticCurveTo(-36, -14 + wave, -44 - g, -4 + wave * 2); ctx.lineTo(-24, -5 + g); ctx.fill();
    // legs
    ctx.fillStyle = dark;
    for (let i = 0; i < 4; i++) { const lift = (e.state === 'charge' || e.state === 'wander' || (e.state === 'rest' && e.vx)) && Math.floor(t / 4 + i) % 2 ? 2 : 0; ctx.fillRect(-19 + i * 10 - g, -6, 4 + g * 2, 6 - lift + (ol ? 1 : 0)); }
    // body segments
    ctx.fillStyle = body;
    for (let i = 0; i < 5; i++) { const bx = -22 + i * 9, by = -12 + Math.sin(i * 0.9 + t * 0.08) * wave; ctx.beginPath(); ctx.ellipse(bx, by, 8 + g, 8 + g, 0, 0, Math.PI * 2); ctx.fill(); }
    if (!ol) {
      ctx.fillStyle = belly; ctx.fillRect(-26, -7, 40, 4);
      // back plates
      ctx.fillStyle = plate;
      for (let i = 0; i < 5; i++) { const bx = -22 + i * 9, by = -19 + Math.sin(i * 0.9 + t * 0.08) * wave; ctx.beginPath(); ctx.moveTo(bx - 4, by + 2); ctx.lineTo(bx - 1, by - 5); ctx.lineTo(bx + 4, by + 2); ctx.fill(); }
      ctx.fillStyle = dark; for (let i = 0; i < 4; i++) ctx.fillRect(-18 + i * 9, -13, 1, 6);
      // scales: overlapping arcs down each segment, lighter where the light catches them; spines along the tail; pale claws
      for (let i = 0; i < 5; i++) { const bx = -22 + i * 9, by = -12 + Math.sin(i * 0.9 + t * 0.08) * wave; ctx.strokeStyle = dark; ctx.lineWidth = 1; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(bx - 2 + k * 4, by - 1 + k * 3, 3, 0.2, Math.PI - 0.2); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(bx - 4, by - 7, 5, 1); }
      ctx.fillStyle = plate; for (let i = 0; i < 3; i++) { const tx = -28 - i * 5, ty = -13 + i * 3 + wave * (0.5 + i * 0.4); ctx.beginPath(); ctx.moveTo(tx - 2, ty + 2); ctx.lineTo(tx, ty - 3); ctx.lineTo(tx + 2, ty + 2); ctx.fill(); }
      ctx.fillStyle = '#e8eef8'; for (let i = 0; i < 4; i++) ctx.fillRect(-17 + i * 10, -1, 3, 1);
      for (let i = 0; i < 7; i++) {   // swallowed stars, glowing under the skin of its belly
        const sx = -24 + i * 6 + Math.sin(i * 2.3) * 2, sy = -10 + Math.sin(i * 1.7 + t * 0.04) * 2, a = 0.5 + 0.5 * Math.sin(t * 0.07 + i * 1.3);
        ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#ffd27a'; ctx.fillRect(sx - 1.5, sy - 1.5, 4, 4); ctx.globalAlpha = 0.6 + a * 0.4; ctx.fillStyle = '#fff6d8'; ctx.fillRect(sx, sy, 1, 1);
      }
      ctx.globalAlpha = 1;
    }
    // head
    ctx.save(); ctx.translate(14, -14 + headUp); ctx.rotate(headUp * -0.03);
    ctx.fillStyle = body; ctx.fillRect(-g, -7 - g, 15 + g * 2, 8 + g * 2);                       // skull
    ctx.fillRect(2 - g, 1 + (open ? 3 : 0) - g * 0.5, 12 + g * 2, 4 + g);                          // jaw
    ctx.fillStyle = plate; ctx.fillRect(1 - g, -9 - g, 14 + g * 2, 5 + g); ctx.fillRect(12, -8 - g, 4 + g, 9 + g);   // brow plate
    ctx.beginPath(); ctx.moveTo(1 - g, -9); ctx.lineTo(-4 - g, -18 - g); ctx.lineTo(6 + g, -9); ctx.fill();          // horn
    if (!ol) {
      const angry = e.state === 'windup' || e.state === 'charge' || e.state === 'crouch' || e.state === 'leap';
      ctx.fillStyle = e.state === 'stun' ? '#6a7690' : angry ? '#ff4a4a' : (e.state === 'inhale' || e.state === 'breath') ? '#7ad8ff' : '#ffd27a'; ctx.fillRect(8, -3, 3, 2);
      if (open) { ctx.fillStyle = e.state === 'roar' ? '#7a2a3a' : '#bfe8ff'; ctx.fillRect(4, 1, 9, 3); }
      ctx.fillStyle = '#e8eef8'; ctx.fillRect(11, 1, 2, 2); ctx.fillRect(7, 1, 2, 2);                                 // teeth
    }
    ctx.restore();
  }
  function drawWyrm2(ctx, e, t) {
    if (e.dead) return;
    const s = e.def.scale, x = e.x, y = e.y;
    const shakeX = (e.state === 'windup' || e.state === 'roar') ? Math.sin(e.t * 1.6) * 1.5 : 0;
    const sq = e.state === 'crouch' ? 1 - Math.min(0.22, e.t * 0.012) : e.state === 'slamrest' && e.t < 8 ? 0.8 + e.t * 0.025 : e.state === 'leap' ? 1.08 : 1;
    if ((e.state === 'leap' || e.state === 'crouch') && e.leapX != null) {   // where it will come down: a shadow that pulses, drawn the moment it decides
      const pk = 0.45 + 0.25 * Math.sin(t * 0.4); ctx.fillStyle = 'rgba(0,0,0,' + pk + ')'; ctx.beginPath(); ctx.ellipse(e.leapX, e.home.y, 40, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,90,90,' + pk + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(e.leapX, e.home.y, 44, 7, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (e.state === 'breath') {   // the frost cone
      const hb = e.breathBox(), hx = x + e.dir * e.w / 2, k = Math.min(1, e.t / 8) * (0.5 + Math.sin(t * 0.6) * 0.08);
      const g = ctx.createLinearGradient(hx, 0, hx + e.dir * e.def.breathReach, 0); g.addColorStop(0, 'rgba(200,236,255,' + k + ')'); g.addColorStop(1, 'rgba(200,236,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(hx, y - e.h * 0.5 - 4); ctx.lineTo(hx + e.dir * e.def.breathReach, hb.t - 6); ctx.lineTo(hx + e.dir * e.def.breathReach, y); ctx.lineTo(hx, y - e.h * 0.5 + 6); ctx.fill();
    }
    ctx.save(); ctx.translate(Math.round(x + shakeX), Math.round(y)); ctx.scale(e.dir * s * (2 - sq), s * sq);
    wyrmBody(ctx, e, t, '#0a0818'); wyrmBody(ctx, e, t, null);
    ctx.restore();
    const hx = x + e.dir * 22 * s, hy = y - 16 * s;
    const glow = (e.state === 'windup' || e.state === 'charge' || e.state === 'crouch') ? '255,70,70' : (e.state === 'inhale' || e.state === 'breath') ? '120,210,255' : null;
    if (glow) { const r = (e.state === 'inhale' ? 12 + e.t * 0.35 : 18) * s; const g = ctx.createRadialGradient(hx, hy, 1, hx, hy, r); g.addColorStop(0, 'rgba(' + glow + ',0.5)'); g.addColorStop(1, 'rgba(' + glow + ',0)'); ctx.fillStyle = g; ctx.fillRect(hx - r, hy - r, r * 2, r * 2); }
    if (e.state === 'stun') for (let i = 0; i < 3; i++) { const a = t * 0.12 + i * 2.1; ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x + e.dir * 20 * s + Math.cos(a) * 10 * s, y - 34 * s + Math.sin(a) * 3, 3, 3); }
    if (!e.boss && e.hp < e.def.hp) { const n = 10; for (let i = 0; i < n; i++) { ctx.fillStyle = i < Math.ceil(e.hp / e.def.hp * n) ? '#c8d2e2' : '#2a2a3a'; ctx.fillRect(x - 25 + i * 5, y - e.h * s - 14, 4, 3); } }
  }
  function drawAltar(ctx, e, t) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(e.x + x), Math.round(e.y + y), w, h); };
    const col = { voice: '#ffd27a', paint: '#b9a8ff', laugh: '#9fe8ff' }[e.what], asked = !!SH.game.flags.asked, done = !!SH.game.flags.riddle;
    R(-13, -4, 26, 4, '#0a0818'); R(-12, -3, 24, 3, '#2a2438'); R(-9, -22, 18, 19, '#0a0818'); R(-8, -21, 16, 18, '#1a1626'); R(-8, -21, 16, 2, '#6a5aa8'); R(-12, -25, 24, 4, '#0a0818'); R(-11, -24, 22, 3, '#2c2444');   // black glass
    if (e.broken) { R(-6, -24, 3, 14, '#0a0818'); R(2, -22, 2, 10, '#0a0818'); R(-1, -27, 2, 2, '#6a5aa8'); return; }
    if (!asked || done) return;
    const by = -40 + Math.round(Math.sin(t * 0.07 + e.x) * 2), gl = ctx.createRadialGradient(e.x, e.y + by, 1, e.x, e.y + by, 26); gl.addColorStop(0, col + '88'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(e.x - 26, e.y + by - 26, 52, 52);
    if (e.what === 'voice') { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x - 4, e.y + by, 9, -1.2, 1.2); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(e.x - 1, e.y + by - 8); ctx.lineTo(e.x - 1, e.y + by + 8); ctx.stroke(); }   // a bowstring
    else if (e.what === 'paint') { R(-1, by - 9, 2, 12, '#8a6444'); R(-2, by + 3, 4, 3, '#c8a050'); R(-2, by + 6, 4, 4, col); R(-1, by + 10, 2, 1, col); }   // a brush
    else { const fl = Math.sin(t * 0.3) * 3; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(e.x - 4, e.y + by, 5, 3 + fl * 0.5, -0.4, 0, 6.3); ctx.ellipse(e.x + 4, e.y + by, 5, 3 - fl * 0.5, 0.4, 0, 6.3); ctx.fill(); R(-1, by - 3, 2, 7, '#fff6d8'); }   // a laugh, caught like a moth
    if (e.near) { const nm = { voice: 'FATHER\'S VOICE', paint: 'THE FIRST PAINTING', laugh: 'NESSA LAUGHING' }[e.what], tw = SH.ptextW(nm, 1) + 8; R(-tw / 2, by - 24, tw, 9, '#0a0818'); SH.ptext(ctx, nm, Math.round(e.x - tw / 2 + 4), Math.round(e.y + by - 22), col, 1); }
  }
  function drawWoods(ctx, e, t) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(e.x + x), Math.round(e.y + y), w, h); };
    if (e.kind === 'pickup') {
      if (e.what === 'lamp') {   // (called lamps in the code) a bare name plaque on a door, or a lost book in the Library
        const lib = SH.game.world && SH.game.world.room.def.id === 'library', bob = Math.round(Math.sin(t * 0.1 + e.x) * 2);
        if (lib) {   // a book of names, flung down open on the gallery; put back, it is gone to its shelf
          if (e.got) return;
          R(-8, -6, 16, 6, '#0a0818'); R(-7, -5, 7, 4, '#f4f0e0'); R(0, -5, 7, 4, '#e8e0c8'); R(-1, -6, 2, 6, '#6a2a3a'); for (let k = 0; k < 3; k++) { R(-6, -4 + k, 5, 1, '#8a7a9a'); R(1, -4 + k, 5, 1, '#8a7a9a'); }
          R(-1, -16 + bob, 2, 2, '#ffd27a'); return;
        }
        R(-9, -40, 18, 10, '#0a0818'); R(-8, -39, 16, 8, e.got ? '#e8dcc0' : '#3a3660');   // a plaque by the door
        if (e.got) { R(-6, -37, 12, 1, '#2a2650'); R(-5, -35, 10, 1, '#2a2650'); R(-7, -33, 2, 1, '#c8a050'); }   // her letters, still wet
        else { R(-6, -36, 12, 1, '#4a4678'); R(-1, -48 + bob, 2, 2, '#ffd27a'); }   // scraped bare
        return;
      }
      if (e.what === 'shields') { if (!e.got) R(-1, -70 + Math.round(Math.sin(t * 0.1) * 2), 2, 2, '#ffd27a'); return; }   // the wall itself is the room's set
      if (e.what === 'cages') {   // dead stars in black glass cages, hanging in the dark
        for (let i = 0; i < 3; i++) { const cx0 = -16 + i * 16, cy0 = -46 + (i % 2) * 8 + Math.round(Math.sin(t * 0.03 + i) * 1.5); R(cx0, -90, 1, cy0 + 90 - 8, '#3a3458'); R(cx0 - 5, cy0 - 8, 11, 14, '#0a0818'); R(cx0 - 4, cy0 - 7, 9, 12, '#1a1630'); for (let k = 0; k < 3; k++) R(cx0 - 3 + k * 3, cy0 - 7, 1, 12, '#6a5aa8'); R(cx0 - 1, cy0 - 3, 3, 3, i === 1 ? '#1a1630' : '#8a8a96'); }
        return;
      }
      if (e.what === 'rail') {   // the overlook rail; past it, nothing but cloud
        R(-22, -16, 44, 2, '#0a0818'); R(-22, -15, 44, 1, '#c8bcff'); for (const px of [-20, -8, 4, 16]) R(px, -14, 2, 14, '#2a2650');
        if (!e.got) { R(-1, -26 + Math.round(Math.sin(t * 0.1) * 2), 2, 2, '#ffd27a'); }
        return;
      }
      if (e.what === 'forge') {   // Garrick's forge: an anvil, and a lump of star-steel with a light inside
        R(-14, -10, 28, 10, '#0a0818'); R(-13, -9, 26, 9, '#3a3446'); R(-8, -16, 16, 6, '#0a0818'); R(-7, -15, 14, 5, '#4a4a5a'); R(-7, -15, 14, 1, '#8a8aa0');
        const gl = 0.6 + 0.4 * Math.sin(t * 0.08); R(-2, -20, 5, 4, '#1c1a36'); ctx.globalAlpha = gl; R(-1, -19, 3, 2, '#b9a8ff'); ctx.globalAlpha = 1;
        R(16, -22, 3, 22, '#2a2418'); R(14, -24, 7, 3, '#5a5e72');   // the hammer, propped
        return;
      }
      if (e.what === 'camp') {   // an abandoned prospectors' camp, half under snow
        ctx.fillStyle = '#3a3e52'; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-10, -18); ctx.lineTo(2, 0); ctx.fill(); ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.moveTo(-18, -4); ctx.lineTo(-10, -18); ctx.lineTo(-4, -8); ctx.fill();
        R(8, -8, 10, 8, '#4a3020'); R(8, -8, 10, 1, '#6a4a2a'); R(10, -10, 6, 2, '#e8eef8'); R(20, -16, 2, 16, '#5a5e6e'); R(17, -17, 8, 2, '#8a8e9e');
        return;
      }
      if (e.what === 'orrery') {   // the sky as it was: seven lamps round a disc of black glass
        R(-1, -60, 2, 60, '#8a6a3a'); R(-10, -2, 20, 2, '#6a4a2a');
        ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(e.x, e.y - 60, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 7; i++) { const a = t * 0.006 + i * Math.PI * 2 / 7, ox = Math.cos(a) * 30, oy = Math.sin(a) * 9; R(ox - 1.5, -61.5 + oy, 3, 3, ['#ffd27a', '#b9a8ff', '#ff8a5a', '#cfe8ff', '#7ad8d0', '#8ac06a', '#e0e8ff'][i]); }
        R(-5, -65, 10, 10, '#0a0818'); R(-4, -64, 8, 8, '#1a1630'); R(-4, -64, 8, 1, '#6a5aa8');
        return;
      }
      if (e.what === 'stone') {   // an Accord stone: white, never takes the snow, a sun cut on one face
        R(-7, -2, 14, 2, '#0a0818'); R(-5, -34, 10, 33, '#0a0818'); R(-4, -33, 8, 32, '#e8ecf4'); R(-4, -33, 2, 32, '#c8d0e0'); R(2, -33, 2, 32, '#ffffff'); R(-3, -36, 6, 3, '#0a0818'); R(-2, -35, 4, 2, '#e8ecf4');
        R(-2, -26, 4, 4, '#e8c070'); R(-1, -28, 2, 1, '#e8c070'); R(-1, -21, 2, 1, '#e8c070'); R(-4, -25, 1, 2, '#e8c070'); R(3, -25, 1, 2, '#e8c070');
        if (!e.got) { const gl = ctx.createRadialGradient(e.x, e.y - 20, 1, e.x, e.y - 20, 26); gl.addColorStop(0, 'rgba(255,246,216,' + (0.25 + 0.1 * Math.sin(t * 0.06)) + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(e.x - 26, e.y - 46, 52, 52); }
        return;
      }
      if (e.what === 'crater') {   // an old star-fall, dug out by the Iron King's prospectors
        ctx.fillStyle = '#2a3048'; ctx.beginPath(); ctx.ellipse(e.x, e.y, 22, 5, 0, 0, Math.PI); ctx.fill(); R(-22, -1, 44, 1, '#e8eef8');
        for (const sx of [-18, -6, 9, 19]) { R(sx, -14, 2, 14, '#5a5e6e'); R(sx, -14, 2, 1, '#9aa0b0'); }
        R(-26, -4, 10, 3, '#4a3020'); R(-25, -5, 2, 1, '#6a4a2a');   // a broken sledge
        R(10, -6, 6, 6, '#0a0818'); R(11, -5, 4, 4, '#8a6a3a'); R(12, -4, 2, 1, '#c8a050');   // a miner's lamp, its crown stamped in the brass
        return;
      }
      if (e.what === 'darklamp') {   // the nail where Mother's mirror hung, with the pawn ticket tucked behind it
        R(-8, -44, 16, 20, 'rgba(0,0,0,0.25)');   // the paler patch where the mirror was
        R(-1, -42, 2, 3, '#8a8ea0'); R(-4, -39, 8, 10, '#0a0818'); R(-3, -38, 6, 8, '#e8dcc0'); R(-2, -36, 4, 1, '#8a6a4a'); R(-2, -34, 3, 1, '#8a6a4a'); R(-2, -32, 4, 1, '#c84a3a');
        if (!e.got) R(-1, -50 + Math.round(Math.sin(t * 0.1 + e.x) * 2), 2, 2, '#ffd27a');
        return;
      }
      if (e.got) return;
      const bob = Math.round(Math.sin(t * 0.08 + e.x) * 1.5);
      const gl = ctx.createRadialGradient(e.x, e.y - 8, 1, e.x, e.y - 8, 22); gl.addColorStop(0, 'rgba(255,246,216,0.3)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(e.x - 22, e.y - 30, 44, 44);
      if (e.what === 'cat') { const tl = Math.sin(t * 0.1) * 2; R(-7, -9, 13, 8, '#0a0818'); R(-6, -8, 11, 7, '#2a2630'); R(3, -13, 7, 7, '#0a0818'); R(4, -12, 5, 5, '#2a2630'); R(4, -14, 2, 2, '#2a2630'); R(7, -14, 2, 2, '#2a2630'); R(5, -10, 1, 1, '#ffd27a'); R(7, -10, 1, 1, '#ffd27a'); R(-9, -10 + tl, 2, 6, '#2a2630'); R(-5, -5, 3, 1, '#f4f0e0'); }
      else if (e.what === 'plums') { R(-7, -9 + bob, 14, 9, '#0a0818'); R(-6, -8 + bob, 12, 7, '#6a4a34'); R(-6, -8 + bob, 12, 1, '#a8743a'); for (let i = 0; i < 3; i++) { R(-5 + i * 4, -12 + bob, 3, 4, '#7a3a8a'); R(-5 + i * 4, -12 + bob, 1, 1, '#ffffff'); } }
      else if (e.what === 'page') { R(-6, -12 + bob, 12, 14, '#0a0818'); R(-5, -11 + bob, 10, 12, '#f4f0e0'); for (let i = 0; i < 4; i++) R(-3, -9 + i * 3 + bob, 6, 1, '#6a5aa8'); R(-5, -11 + bob, 3, 3, '#e8c070'); }
      else if (e.what === 'pack') { R(-9, -11 + bob, 18, 12, '#0a0818'); R(-8, -10 + bob, 16, 10, '#6a4a34'); R(-8, -10 + bob, 16, 2, '#8a6444'); R(-2, -7 + bob, 4, 4, '#3a2618'); R(6, -13 + bob, 2, 6, '#ff9ac0'); R(8, -12 + bob, 2, 3, '#ff9ac0'); }
      else if (e.what === 'tally') { for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) R(-11 + i * 6 + k, -26 + bob * 0, 1, 6, '#c8ccd0'); for (let i = 0; i < 4; i++) R(-12 + i * 6, -23, 6, 1, '#c8ccd0'); R(-10, -16, 20, 1, '#ff7a8a'); R(-8, -13, 16, 1, '#ff7a8a'); }
      else if (e.what === 'wood') { R(-10, -9 + bob, 20, 9, '#0a0818'); R(-9, -8 + bob, 18, 3, '#7a5636'); R(-9, -5 + bob, 18, 3, '#5e3e28'); R(-9, -2 + bob, 18, 1, '#4a3020'); R(-9, -8 + bob, 2, 6, '#c8a878'); R(-2, -10 + bob, 3, 10, '#c8b890'); R(-9, -8 + bob, 18, 1, '#ffffff'); }
      else { R(-1, -12 + bob, 2, 12, '#3f6a3f'); R(-6, -12 + bob, 5, 3, '#8fd16b'); R(1, -15 + bob, 5, 3, '#8fd16b'); R(-5, -7 + bob, 4, 3, '#6ab04a'); R(2, -9 + bob, 4, 3, '#6ab04a'); R(-1, -17 + bob, 2, 2, '#ff9ac0'); }
    } else if (e.kind === 'snare') {
      R(-10, -2, 20, 2, '#0a0818'); R(-9, -14, 2, 14, '#5e3e28'); R(-9, -15, 12, 2, '#5e3e28');
      ctx.strokeStyle = e.checked ? '#6a6a7a' : '#c8b890'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(e.x + 2, e.y - 14); ctx.lineTo(e.x + 2, e.y - 8); ctx.stroke(); ctx.beginPath(); ctx.arc(e.x + 2, e.y - 5, 3, 0, 6.3); ctx.stroke();
      if (!e.checked) { const by = e.y - 34 + Math.round(Math.sin(t * 0.1) * 2); ctx.fillStyle = '#0a0818'; ctx.fillRect(e.x - 5, by - 1, 10, 13); ctx.fillStyle = '#ffd27a'; ctx.fillRect(e.x - 4, by, 8, 11); SH.ptext(ctx, '?', e.x - 1, by + 3, '#1c1430', 1); }
    } else if (e.kind === 'target') {
      const wob = Math.round(Math.sin(e.wob * 0.9) * e.wob * 0.12);
      ctx.strokeStyle = '#5e3e28'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(e.x, e.y - 40); ctx.lineTo(e.x + wob, e.y - 12); ctx.stroke();
      if (e.blade) {   // Garrick's rings: an iron hoop bound in cord, a paper slip with a name hung in the middle of it
        const x = e.x + wob, y = e.y; ctx.strokeStyle = '#0a0818'; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.3); ctx.stroke();
        ctx.strokeStyle = '#8a8ea6'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.3); ctx.stroke(); ctx.strokeStyle = '#d8dcf0'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(x, y, 11.4, 3.5, 5.2); ctx.stroke();
        ctx.strokeStyle = '#c89a5a'; ctx.lineWidth = 1.2; for (let k = 0; k < 10; k++) { const a = -1.2 + k * 0.09; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 9.4, y + Math.sin(a) * 9.4); ctx.lineTo(x + Math.cos(a + 0.05) * 12.6, y + Math.sin(a + 0.05) * 12.6); ctx.stroke(); }   // the cord binding
        if (!e.hit) { ctx.strokeStyle = '#5e3e28'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x, y - 5); ctx.stroke(); ctx.fillStyle = '#efe6d0'; ctx.fillRect(x - 3.5, y - 5, 7, 10); SH.glyph(ctx, x - 2, y - 3.5, Math.round(e.x), '#3a3270', 0.9); }
      } else for (const [r, c] of [[12, '#0a0818'], [11, '#d8c08a'], [8, '#a8844a'], [5, '#d8c08a'], [2, '#6a4a2a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(e.x + wob, e.y, r, 0, 6.3); ctx.fill(); }   // a straw butt, Below: her father's way of teaching
      if (e.hit && e.blade) { ctx.strokeStyle = '#0a0818'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(e.x + wob - 10, e.y - 9); ctx.lineTo(e.x + wob + 10, e.y + 9); ctx.stroke(); ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(e.x + wob - 10, e.y - 9); ctx.lineTo(e.x + wob + 10, e.y + 9); ctx.stroke(); }   // a clean cut across it
      else if (e.hit) { R(wob - 12, -1, 12, 2, '#6a4a2a'); R(wob - 14, -2, 3, 4, '#e8e0c8'); }
    } else if (e.kind === 'wolf') {
      if (e.gone) return;
      ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.dir, 1);
      if (e.dead) ctx.rotate(1.45);
      const run = e.state === 'lunge' || e.state === 'flee' ? Math.sin(t * 0.6) * 3 : e.state === 'prowl' || e.state === 'back' ? Math.sin(t * 0.2) * 1.5 : 0, low = e.state === 'crouch' ? 3 : e.state === 'hurt' ? 2 : 0;
      for (const ol of ['#0a0818', null]) {
        const g = ol ? 1.5 : 0, body = ol || (e.flash > 0 ? '#ffffff' : '#7a8296'), dark = ol || '#565e72', lite = ol || '#aab2c6';
        ctx.strokeStyle = dark; ctx.lineWidth = 3 + g * 2; ctx.lineCap = 'round';
        for (const [lx, sw] of [[-11, -run], [-7, run], [8, run], [12, -run]]) { ctx.beginPath(); ctx.moveTo(lx, -9 + low); ctx.lineTo(lx + sw, -1); ctx.stroke(); }
        ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-15 - g, -16 + low); ctx.quadraticCurveTo(0, -21 - g + low, 12, -18 + low - g); ctx.lineTo(15 + g, -11 + low); ctx.quadraticCurveTo(0, -5 + g + low, -14, -8 + low + g); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = body; ctx.lineWidth = 4 + g * 2; ctx.beginPath(); ctx.moveTo(-14, -14 + low); ctx.quadraticCurveTo(-22, -12 + low, -24, -5 + low + (e.state === 'hurt' ? 4 : 0)); ctx.stroke();   // tail, tucked when hurt
        const hx = 15, hy = -19 + low + (e.state === 'hurt' ? 4 : 0);
        ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(hx - 5 - g, hy - 5 - g); ctx.lineTo(hx + 4, hy - 4 - g); ctx.lineTo(hx + 12 + g, hy + 1); ctx.lineTo(hx + 11 + g, hy + 4 + g); ctx.lineTo(hx - 4 - g, hy + 5 + g); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(hx - 4, hy - 5); ctx.lineTo(hx - 3, hy - 11 - g); ctx.lineTo(hx + 1, hy - 5); ctx.fill();
        if (!ol) { ctx.fillStyle = lite; ctx.fillRect(-10, -9 + low, 20, 2); ctx.fillStyle = e.state === 'crouch' || e.state === 'lunge' ? '#ff5a5a' : '#ffd27a'; ctx.fillRect(hx + 2, hy - 2, 2, 2); ctx.fillStyle = '#1a1430'; ctx.fillRect(hx + 10, hy, 2, 2);
          ctx.fillStyle = dark; for (let i = 0; i < 4; i++) ctx.fillRect(-8 + i * 5, -15 + low, 1, 5); }   // ribs: it is starving too
      }
      ctx.restore();
    }
  }
  // The white stag: slender, long-necked, a crown of antlers, lit from within. Drawn once in the outline colour, once in white.
  function stagBody(ctx, e, t, ol) {
    const g = ol ? 1.5 : 0, W = ol || '#f4f6ff', S = ol || '#c9d2f2', D = ol || '#9aa6d8';
    const run = e.state === 'flee' ? Math.sin(t * 0.5) : 0, graze = e.state === 'graze' && Math.sin(t * 0.02) > 0.2, breathe = Math.sin(t * 0.06) * 0.6;
    const leg = (x, sw, back) => { ctx.strokeStyle = back ? D : W; ctx.lineWidth = 3 + g * 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, -17); ctx.lineTo(x + sw * 5, -9); ctx.lineTo(x + sw * 2, -1); ctx.stroke(); if (!ol) { ctx.fillStyle = '#3a4270'; ctx.fillRect(x + sw * 2 - 2, -2, 4, 2); } };
    leg(-12, -run, true); leg(9, run, true);
    // body: a deep chest tapering to the haunch
    ctx.fillStyle = W; ctx.beginPath(); ctx.moveTo(-20 - g, -25 + breathe); ctx.quadraticCurveTo(-8, -33 - g + breathe, 10, -30 - g + breathe); ctx.quadraticCurveTo(18 + g, -26, 16 + g, -19); ctx.quadraticCurveTo(2, -12 + g, -14, -15 + g); ctx.quadraticCurveTo(-23 - g, -17, -20 - g, -25 + breathe); ctx.fill();
    if (!ol) { ctx.fillStyle = S; ctx.beginPath(); ctx.moveTo(-17, -18); ctx.quadraticCurveTo(0, -12, 15, -19); ctx.quadraticCurveTo(2, -16, -17, -18); ctx.fill(); ctx.fillStyle = W; ctx.fillRect(-23, -26, 4, 5); }   // belly shade, the tail
    leg(-16, run, false); leg(13, -run, false);
    // neck and head: up and watchful, or down to graze
    const hx = graze ? 26 : 22, hy = graze ? -10 : -47 + breathe;
    ctx.strokeStyle = W; ctx.lineWidth = 7 + g * 2; ctx.beginPath(); ctx.moveTo(11, -26); ctx.quadraticCurveTo(graze ? 22 : 13, graze ? -22 : -38, hx - 3, hy + 3); ctx.stroke();
    ctx.fillStyle = W; ctx.beginPath(); ctx.moveTo(hx - 6 - g, hy - 3 - g); ctx.lineTo(hx + 2, hy - 4 - g); ctx.lineTo(hx + 9 + g, hy + 2); ctx.lineTo(hx + 8 + g, hy + 5 + g); ctx.lineTo(hx - 4 - g, hy + 5 + g); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx - 5, hy - 3); ctx.lineTo(hx - 10 - g, hy - 8 - g); ctx.lineTo(hx - 3, hy - 1); ctx.fill();    // ear
    if (!ol) { ctx.fillStyle = '#1a1430'; ctx.fillRect(hx, hy - 1, 2, 2); ctx.fillStyle = '#3a4270'; ctx.fillRect(hx + 7, hy + 2, 2, 2); }
    // antlers: two beams, three tines each
    ctx.strokeStyle = ol || '#e6ebff'; ctx.lineWidth = 2 + g * 2; ctx.lineCap = 'round';
    for (const sd of [0, 1]) { const ax = hx - 3 + sd * 4, lean = sd ? 5 : -5; ctx.beginPath(); ctx.moveTo(ax, hy - 4); ctx.quadraticCurveTo(ax + lean * 0.4, hy - 14, ax + lean, hy - 24); ctx.moveTo(ax + lean * 0.3, hy - 11); ctx.lineTo(ax + lean * 0.3 + (sd ? 6 : -6), hy - 16); ctx.moveTo(ax + lean * 0.6, hy - 17); ctx.lineTo(ax + lean * 0.6 + (sd ? 6 : -6), hy - 23); ctx.moveTo(ax + lean, hy - 24); ctx.lineTo(ax + lean + (sd ? -3 : 3), hy - 30); ctx.stroke(); }
  }
  function drawStag(ctx, e, t) {
    ctx.save(); ctx.translate(e.x, e.y);
    if (e.state !== 'down') {
      const gl = ctx.createRadialGradient(0, -24, 2, 0, -24, 60); gl.addColorStop(0, 'rgba(230,236,255,0.34)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(-60, -84, 120, 120);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 3, 0, 0, Math.PI * 2); ctx.fill();
      if (t % 9 === 0) SH.fx.burst(e.x + (Math.random() - 0.5) * 40, e.y - 10 - Math.random() * 40, 1, { speed: 0.3, life: 40, gravity: -0.02, colors: ['#fff6d8', '#cfd6ff'], glow: true });
    }
    // a low star: a ball of white light drifting over the snow, trailing light like a veil
    const out = Math.min(1, e.fall), bob = e.state === 'down' ? 0 : Math.sin(t * 0.05) * 4, cy = -30 + bob + out * 26;
    const R = 11 * (1 - out * 0.45), tail = e.state === 'flee' ? 46 : 26;
    for (let i = 0; i < 7; i++) {   // the veil behind it
      const k = i / 7; ctx.globalAlpha = (1 - k) * 0.45 * (1 - out * 0.8); ctx.fillStyle = i % 2 ? '#cfd6ff' : '#fff6d8';
      ctx.beginPath(); ctx.ellipse(-e.dir * (8 + k * tail), cy + Math.sin(t * 0.08 + i) * 3 * k, R * (1 - k * 0.7), R * 0.5 * (1 - k * 0.6), 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const gl = ctx.createRadialGradient(0, cy, 1, 0, cy, R * 3.2); gl.addColorStop(0, `rgba(255,250,235,${0.9 - out * 0.7})`); gl.addColorStop(0.35, `rgba(220,228,255,${0.4 - out * 0.3})`); gl.addColorStop(1, 'rgba(200,210,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(-R * 3.2, cy - R * 3.2, R * 6.4, R * 6.4);
    ctx.fillStyle = out < 1 ? '#ffffff' : '#c8c8d8'; ctx.beginPath(); ctx.arc(0, cy, R * 0.55, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + t * 0.01; ctx.fillStyle = `rgba(255,255,255,${0.7 - out * 0.6})`; ctx.fillRect(Math.round(Math.cos(a) * R * 1.4) - 1, Math.round(cy + Math.sin(a) * R * 1.4) - 1, 2, 2); }   // its points
    if (e.state === 'down' && out >= 1 && t % 6 === 0) SH.fx.burst(e.x + (Math.random() - 0.5) * 16, e.y - 6, 1, { speed: 0.2, life: 50, gravity: -0.02, colors: ['#fff6d8', '#cfd6ff'], glow: true });   // its light leaving
    ctx.restore();
  }
  // A glassling: a piece of the Eclipse's glass, woken and sent walking. It is UNNAMED (ART.md): no eyes, no mouth,
  // only a smooth blank plate where a face would be, a cluster of shards and four needle legs. It moves in stops,
  // like glass: skitter, freeze. Before it lunges it rears and its plate flares white. Hurt, it cracks.
  function drawSprite(ctx, e, t) {
    if (e.dead) return;
    const d = e.def, dir = e.dir || 1, st = e.state, cyy = e.y - d.h / 2;
    const rear = st === 'windup' ? Math.min(1, e.t / d.windup) : 0, lunge = st === 'lunge' ? 1 : 0, slump = st === 'recover' || st === 'stagger' ? 1 : 0;
    const step = st === 'wander' ? Math.floor(t / 5) % 4 : 0;                  // legs move on the beat, then hold: a skitter
    const x = Math.round(e.x) + (st === 'windup' ? Math.round(Math.sin(e.t * 2.1) * rear * 1.2) : 0);
    const hurt = 1 - e.hp / d.hp, white = e.flash > 0;
    const glass = white ? '#ffffff' : '#141126', glassL = white ? '#ffffff' : '#2e2752', edge = white ? '#ffffff' : '#9a8ae0';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, e.y, 12, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(x, cyy + slump * 4); ctx.scale(dir, 1); ctx.rotate(-rear * 0.42 + lunge * 0.3 + slump * 0.12);
    // needle legs: two joints, planted wide
    for (let i = 0; i < 4; i++) {
      const lx = -8 + i * 5.4, lift = (st === 'wander' && step === i) ? -3 : 0, out = (i < 2 ? -1 : 1) * (4 + (i % 2) * 2) + lunge * -4;
      for (const pass of [0, 1]) { ctx.strokeStyle = pass ? edge : '#0a0818'; ctx.lineWidth = pass ? 0.8 : 2.4; ctx.beginPath(); ctx.moveTo(lx, 3); ctx.lineTo(lx + out * 0.6, 6 + lift); ctx.lineTo(lx + out, d.h / 2 - slump * 4 + lift); ctx.stroke(); }
    }
    // the cluster: shards fanned from the core; they spread when it rears and lie back when it lunges
    const fan = 1 + rear * 0.5 - lunge * 0.45 - slump * 0.3;
    const SH5 = [[-2.5, 15, 3.2], [-1.6, 19, 3.8], [-0.7, 17, 3.4], [0.15, 13, 3.0], [-3.3, 11, 2.6], [0.9, 9, 2.4]];
    for (const pass of [0, 1, 2]) for (const [a0, len, wd] of SH5) {
      const a = -Math.PI / 2 + (a0 * 0.42) * fan, tx = Math.cos(a) * len, ty = Math.sin(a) * len, nx = -Math.sin(a) * wd, ny = Math.cos(a) * wd;
      if (pass === 0) { ctx.fillStyle = '#0a0818'; ctx.beginPath(); ctx.moveTo(nx * 1.35, ny * 1.35 + 2); ctx.lineTo(tx * 1.08, ty * 1.08); ctx.lineTo(-nx * 1.35, -ny * 1.35 + 2); ctx.fill(); }
      else if (pass === 1) { ctx.fillStyle = glass; ctx.beginPath(); ctx.moveTo(nx, ny + 2); ctx.lineTo(tx, ty); ctx.lineTo(-nx, -ny + 2); ctx.fill(); ctx.fillStyle = glassL; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(tx, ty); ctx.lineTo(-nx, -ny + 2); ctx.fill(); }
      else { ctx.strokeStyle = edge; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-nx, -ny + 2); ctx.lineTo(tx, ty); ctx.stroke(); }
    }
    ctx.fillStyle = '#0a0818'; ctx.beginPath(); ctx.ellipse(0, 3, 9.5, 6.5, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = glass; ctx.beginPath(); ctx.ellipse(0, 3, 8.2, 5.4, 0, 0, 6.3); ctx.fill();
    // the plate where a face would be: smooth, pale, blank. It flares white as the lunge comes.
    const px = 5.5, py = 1.5, flare = rear;
    ctx.fillStyle = '#0a0818'; ctx.beginPath(); ctx.ellipse(px, py, 5.4, 6.6, 0.15, 0, 6.3); ctx.fill();
    ctx.fillStyle = white ? '#ffffff' : SH.shade('#b4b0cc', 1 + flare * 0.5); ctx.beginPath(); ctx.ellipse(px, py, 4.4, 5.6, 0.15, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + flare * 0.65) + ')'; ctx.beginPath(); ctx.ellipse(px + 1.2, py - 2, 1.6, 2.6, 0.5, 0, 6.3); ctx.fill();
    if (flare > 0) { ctx.globalAlpha = flare * 0.5; ctx.fillStyle = '#e8e0ff'; ctx.beginPath(); ctx.ellipse(px, py, 8 + flare * 4, 9 + flare * 4, 0.15, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
    // cracks: the more it is hurt, the further they run across the plate and into the shards
    if (hurt > 0.01) { ctx.strokeStyle = '#0a0818'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(px + 2, py - 5); ctx.lineTo(px + 0.5, py - 1.5); ctx.lineTo(px + 2.2, py + 1);
      if (hurt > 0.34) { ctx.lineTo(px - 0.5, py + 4.5); ctx.moveTo(px + 0.5, py - 1.5); ctx.lineTo(px - 3, py - 2.5); }
      if (hurt > 0.6) { ctx.moveTo(px - 3, py - 2.5); ctx.lineTo(-4, -6); ctx.lineTo(-3, -12); ctx.moveTo(px + 2.2, py + 1); ctx.lineTo(px + 4.2, py + 2); }
      ctx.stroke(); }
    ctx.restore();
  }   // (no health pips: its cracks say how close it is to breaking)
  function star(ctx, x, y, R, r, n, rot) {
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * Math.PI * 2, rr = i % 2 ? r : R; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }

  SH.draw = D;
})(window.SH = window.SH || {});
