// Starhaven — the scenes the story of names needed and never had, and the two it was showing in the wrong place.
// Every one is a place the story actually goes: the word on her palm, the Square of Names at evening, Garrick's Ring,
// the Eclipse's court, the reading hall under its dome, and the Cartographer's desk across the sea. (ART.md, 7e)
(function (SH) {
  const C = SH.cine, { W, H, rnd, R, sky, glow, cam, layer, starfield, shooting, moon, drift, person } = C._h;
  const { HOUSES, houseSign, star4, glyphRing } = C._names;
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  const cel = (g, path, col, r, o) => SH.body3.cel(g, path, col, r, o);

  // ---- shared pieces
  // a cloud: lumps lit from above, the underside in the cloud's own shade
  function cloud(g, x, y, w, h, base, lit, seed) {
    const n = 6, puffs = [];
    for (let i = 0; i < n; i++) { const k = i / (n - 1), r = h * (0.45 + 0.55 * Math.sin(k * Math.PI)) * (0.7 + rnd(seed + i) * 0.5); puffs.push([x - w / 2 + k * w, y - r * 0.4, r]); }
    g.fillStyle = lit; g.beginPath(); for (const [px, py, r] of puffs) { g.moveTo(px + r, py); g.arc(px, py, r, 0, 6.3); } g.fill();
    g.fillStyle = base; g.beginPath(); for (const [px, py, r] of puffs) { g.moveTo(px + r * 0.95 + r * 0.06, py + r * 0.3); g.arc(px + r * 0.06, py + r * 0.3, r * 0.95, 0, 6.3); } g.rect(x - w / 2 - h, y, w + h * 2, h); g.fill();
  }
  // a moonstone house of Starhaven: pale walls, a steep night-blue roof, a spire with a star on it, warm windows
  function house(g, x, w, top, base, seed, t, o) {
    o = o || {};
    const lit = o.lit || '#c4bee2', shade = o.shade || '#8a84b6', roof = o.roof || '#33336e';
    R(g, x, top, w, base - top, lit); R(g, x + w * 0.62, top, w * 0.38, base - top, shade); R(g, x, top, w, 1, '#efeaff');
    for (let y = top + 6; y < base; y += 6) R(g, x, y, w, 0.5, 'rgba(60,50,110,0.25)');   // the courses of the stone
    g.fillStyle = roof; g.beginPath(); g.moveTo(x - 2, top); g.lineTo(x + w / 2, top - w * 0.7); g.lineTo(x + w + 2, top); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(x - 2, top); g.lineTo(x + w / 2, top - w * 0.7); g.lineTo(x + w / 2, top); g.fill();
    const sx = x + w / 2, sy = top - w * 0.7; R(g, sx - 0.5, sy - 8, 1, 8, '#c8c4e8');
    const tw = 0.6 + 0.4 * Math.sin(t * 0.05 + seed * 3); g.globalAlpha = 0.25 * tw; g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(sx, sy - 9, 5, 0, 6.3); g.fill(); g.globalAlpha = 1; star4(g, sx, sy - 9, 2.6 + tw, '#fff6d8');   // the finial: every roof in Starhaven ends in a star
    const cols = Math.max(1, Math.floor(w / 9));
    for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < cols; c2++) {
      const wx = x + 3 + c2 * ((w - 6) / cols), wy = top + 6 + r * 12; if (wy > base - 10) continue;
      const on = rnd(seed * 17 + r * 5 + c2) < 0.62, ww = Math.min(5, (w - 6) / cols - 2);
      g.fillStyle = on ? '#ffd9a0' : '#2a2850'; g.beginPath(); g.moveTo(wx, wy + 7); g.lineTo(wx, wy + 2); g.arc(wx + ww / 2, wy + 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww, wy + 7); g.fill();
      if (on) { g.fillStyle = 'rgba(255,210,150,0.12)'; g.fillRect(wx - 2, wy - 2, ww + 4, 11); }
    }
    if (o.name) SH.nameMark(g, x + 3, base - 9, seed, Math.max(2, Math.floor((w - 6) / 5)), 'rgba(70,60,130,0.8)', 0.7);   // its name, cut over the door
  }
  // the Dusk House's banner on a pole
  function banner(g, x, top, len, t) {
    R(g, x - 1, top - 2, 2, len + 30, '#14122a'); R(g, x - 7, top - 3, 15, 2, '#14122a');
    const sw = Math.sin(t * 0.03 + x) * 1.5;
    g.fillStyle = '#23255e'; g.beginPath(); g.moveTo(x - 6, top); g.lineTo(x + 7, top); g.lineTo(x + 7 + sw, top + len); g.lineTo(x + 0.5 + sw * 0.6, top + len - 6); g.lineTo(x - 6 + sw, top + len); g.fill();
    g.strokeStyle = '#cfd6ff'; g.lineWidth = 0.5; g.stroke();
    g.fillStyle = '#dfe6ff'; g.beginPath(); g.arc(x + 0.5, top + 12, 4, 0, 6.3); g.moveTo(x + 4.6, top + 10); g.arc(x + 2, top + 10.2, 3.3, 0, 6.3); g.fill('evenodd'); star4(g, x + 2.4, top + 10.4, 1.8, '#fff6d8');
  }
  // a hand, palm up, as she looks at it: the one drawing both scenes that happen on her palm
  // mode: 'word' (the night of the hunt: a word she cannot read) or 'flame' (Starhaven: the Flame House's sign wakes under it)
  function hand(g, t, mode) {
    const starborn = mode === 'flame';
    const skin = '#f2d2bc', sleeve = starborn ? '#4a46a6' : '#2f8f7a', cuff = starborn ? '#cfd6ff' : '#6a4430', ink = '#3a2230';
    const cap = (ax, ay, bx, by, ra, rb) => (ox, oy) => { const an = Math.atan2(by - ay, bx - ax), h = Math.PI / 2; g.moveTo(ax + ox + Math.cos(an + h) * ra, ay + oy + Math.sin(an + h) * ra); g.arc(ax + ox, ay + oy, ra, an + h, an + h * 3); g.arc(bx + ox, by + oy, rb, an - h, an + h); g.closePath(); };
    const breathe = Math.sin(t * 0.03) * 0.8, curl = Math.sin(t * 0.017) * 0.04;
    g.save(); g.translate(158, 92 + breathe); g.rotate(-0.22 + curl);
    const O = { inkW: 0.9, ink };
    cel(g, cap(6, 16, 20, 70, 13, 14), skin, 14, O);                                                  // the wrist
    cel(g, (ox, oy) => { g.moveTo(-2 + ox, 42 + oy); g.quadraticCurveTo(18 + ox, 30 + oy, 40 + ox, 40 + oy); g.lineTo(56 + ox, 140 + oy); g.lineTo(-10 + ox, 140 + oy); g.closePath(); }, sleeve, 26, O);   // the sleeve
    cel(g, (ox, oy) => { g.moveTo(-4 + ox, 40 + oy); g.quadraticCurveTo(18 + ox, 28 + oy, 41 + ox, 38 + oy); g.lineTo(43 + ox, 47 + oy); g.quadraticCurveTo(19 + ox, 37 + oy, -2 + ox, 50 + oy); g.closePath(); }, cuff, 6, O);   // the cuff: her bracer Below, silver once she is Starborn
    if (starborn) for (let i = 0; i < 3; i++) SH.glyph(g, 4 + i * 9, 39 - i * 1.4, 401 + i * 7, '#2e2b78', 1);   // his name, stitched into the cuff
    const F = [[-14, -13, -18, -44, 5.4, 4.4], [-4, -16, -5, -52, 5.6, 4.6], [7, -15, 10, -48, 5.4, 4.4], [17, -10, 24, -34, 4.6, 3.8]];
    for (const f of F) { cel(g, cap(...f), skin, 6, O);
      g.strokeStyle = 'rgba(150,80,70,0.45)'; g.lineWidth = 0.6; for (const k of [0.38, 0.68]) { const x = f[0] + (f[2] - f[0]) * k, y = f[1] + (f[3] - f[1]) * k, r = f[4] * 0.7; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y + 1.2, x + r, y); g.stroke(); } }
    cel(g, (ox, oy) => { g.moveTo(22 + ox, 4 + oy); g.ellipse(ox + 1, oy + 4, 21, 19, 0, 0, 6.3); }, skin, 20, O);   // the palm
    cel(g, cap(-17, 10, -34, -10, 7, 5), skin, 7, O);                                                 // the thumb
    g.strokeStyle = 'rgba(150,80,70,0.5)'; g.lineWidth = 0.7;                                          // the lines of her palm
    g.beginPath(); g.moveTo(-16, -4); g.quadraticCurveTo(0, -1, 16, -8); g.moveTo(-17, 2); g.quadraticCurveTo(-2, 6, 12, 2); g.moveTo(-9, -6); g.quadraticCurveTo(-14, 10, -6, 20); g.stroke();
    // what is written there
    const pulse = 0.6 + 0.4 * Math.sin(t * 0.06);
    glow(g, 0, 4, 24, starborn ? 'rgba(255,170,80,0.35)' : 'rgba(150,170,255,' + 0.25 * pulse + ')');
    for (let i = 0; i < 3; i++) SH.glyph(g, -9 + i * 6.6, starborn ? -6 : 0, 77 + i * 7, starborn ? 'rgba(80,90,170,0.7)' : 'rgba(70,80,190,' + (0.7 + 0.3 * pulse) + ')', 1.5);   // the star's name, the word that will not scrub off
    if (starborn) {
      houseSign(g, 'flame', 0, 9, 6, '#ffb060'); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) { const k = i / 5, h = (22 - i * 3) * (0.85 + 0.15 * Math.sin(t * 0.21 + i * 1.7)), sw = Math.sin(t * 0.11 + i) * 2.4 * (1 - k);
        g.fillStyle = ['rgba(255,110,50,0.55)', 'rgba(255,150,70,0.55)', 'rgba(255,200,110,0.6)', 'rgba(255,230,160,0.7)', 'rgba(255,250,230,0.9)'][i];
        g.beginPath(); g.moveTo(-6 + k * 4, 6); g.quadraticCurveTo(-7 + k * 3, -h * 0.5, sw, -h); g.quadraticCurveTo(7 - k * 3, -h * 0.5, 6 - k * 4, 6); g.fill(); }
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }

  // ---------------------------------------------------------------- That night: the word on her palm
  C.palm = function (g, t) {
    const c = cam(t), fl = 0.8 + 0.2 * Math.sin(t * 0.17) * Math.sin(t * 0.11 + 1);
    R(g, 0, 0, W, H, '#120a08');
    layer(g, c, 0.4, () => {   // the cottage behind her, out of focus: the fire high for once, the mirror back on its nail
      glow(g, 40, 70, 110 * fl, 'rgba(255,150,70,0.4)');
      for (let i = 0; i < 6; i++) { g.globalAlpha = 0.2; g.fillStyle = '#3a2418'; g.beginPath(); g.arc(rnd(i) * W, 30 + rnd(i * 3) * 60, 20 + rnd(i * 5) * 30, 0, 6.3); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = 'rgba(200,190,170,0.35)'; g.beginPath(); g.ellipse(270, 46, 14, 18, 0, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(120,90,50,0.6)'; g.lineWidth = 2; g.stroke();   // Mother's mirror
    });
    layer(g, c, 0.8, () => {   // the basin she washed in; the water still moving
      g.fillStyle = '#3a2a22'; g.beginPath(); g.ellipse(160, 150, 120, 26, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#1a2230'; g.beginPath(); g.ellipse(160, 152, 108, 20, 0, Math.PI, 0); g.fill();
      for (let i = 0; i < 4; i++) { const k = ((t * 0.008 + i / 4) % 1); g.strokeStyle = 'rgba(200,210,240,' + 0.3 * (1 - k) + ')'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(168, 140, 10 + k * 60, 2 + k * 10, 0, Math.PI, 0); g.stroke(); }
    });
    layer(g, c, 1, () => hand(g, t, 'word'));
    for (let i = 0; i < 3; i++) { const k = ((t * 0.01 + i / 3) % 1); g.globalAlpha = 1 - k; R(g, 150 + i * 9, 110 + k * 30, 1, 2, '#cfe0ff'); } g.globalAlpha = 1;   // water dripping from her fingers
    C.post(g, t);
  };

  // ---------------------------------------------------------------- The morning after: the same hand, and Flame wakes under the word
  C.spark = function (g, t) {
    const c = cam(t);
    sky(g, ['#0e0a1c', '#1c1430', '#2a1a2a', '#3a2020']);
    layer(g, c, 0.3, () => {   // the Rooftop House at dawn: a window, the first grey of morning on the sheets
      const mg = g.createLinearGradient(20, 0, 140, 150); mg.addColorStop(0, 'rgba(170,190,240,0.30)'); mg.addColorStop(1, 'rgba(170,190,240,0)'); g.fillStyle = mg; g.beginPath(); g.moveTo(20, 0); g.lineTo(70, 0); g.lineTo(190, 150); g.lineTo(60, 150); g.fill();
      R(g, 22, 8, 40, 50, 'rgba(150,170,230,0.18)'); R(g, 41, 8, 2, 50, 'rgba(10,8,20,0.5)'); R(g, 22, 32, 40, 2, 'rgba(10,8,20,0.5)');
    });
    layer(g, c, 0.7, () => {   // the sheets, rumpled
      for (let i = 0; i < 7; i++) { const x = -20 + i * 56, y = 118 + rnd(i) * 10; cel(g, (ox, oy) => { g.moveTo(x - 40 + ox, 160 + oy); g.quadraticCurveTo(x - 20 + ox, y - 12 + oy, x + ox, y + oy); g.quadraticCurveTo(x + 24 + ox, y - 6 + oy, x + 44 + ox, 160 + oy); g.closePath(); }, i % 2 ? '#cfc8e0' : '#bdb4d6', 20, { inkW: 0.6 }); }
    });
    layer(g, c, 1, () => hand(g, t, 'flame'));
    drift(g, t, 16, ['#ffb060', '#ffd27a', '#fff6d8'], true, 3);
    C.post(g, t);
  };

  // ---------------------------------------------------------------- Evening: Starhaven. The Square of Names, the island's edge, the cloud sea
  C.city = function (g, t) {
    const c = cam(t);
    sky(g, ['#0b0a28', '#231a50', '#5a3a76', '#b86a8a', '#f0a888']);
    layer(g, c, 0.05, () => { starfield(g, t, 90, 21, 64); shooting(g, t, 430); moon(g, 62, 24, 8); });
    layer(g, c, 0.1, () => {   // the cloud sea, all the way to the end of the world, and two islands of other Houses far off
      const sg = g.createLinearGradient(0, 88, 0, 120); sg.addColorStop(0, '#d89098'); sg.addColorStop(1, '#5a3a6a'); g.fillStyle = sg; g.fillRect(-30, 92, W + 60, 40);
      for (let i = 0; i < 9; i++) cloud(g, ((i * 46 + t * 0.03) % (W + 80)) - 40, 96 + rnd(i) * 6, 50, 7, '#a0688a', '#ffd0b8', i * 9);
      for (const [x, y, s] of [[244, 66, 1], [292, 78, 0.6]]) { g.fillStyle = '#6a4a7e'; g.beginPath(); g.ellipse(x, y, 16 * s, 3 * s, 0, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(x - 15 * s, y); g.lineTo(x + 2 * s, y + 18 * s); g.lineTo(x + 15 * s, y); g.fill(); R(g, x - 3 * s, y - 9 * s, 3 * s, 9 * s, '#6a4a7e'); star4(g, x - 1.5 * s, y - 11 * s, 2 * s, '#ffe9c8'); }
    });
    layer(g, c, 0.3, () => {   // the far rail of the square, at the island's edge
      R(g, 70, 100, 180, 4, '#cfc8ea'); R(g, 70, 100, 180, 1, '#ffffff'); for (let i = 0; i < 19; i++) R(g, 73 + i * 9.6, 104, 3, 9, '#a8a2cc'); R(g, 70, 112, 180, 3, '#9a94c2');
    });
    layer(g, c, 0.45, () => {   // the houses round the square, and the Library's tower over them
      house(g, 26, 22, 24, 116, 3, t, { roof: '#2a2a60', name: true });                // the Library tower
      house(g, -26, 30, 62, 116, 5, t, { name: true }); house(g, 50, 26, 70, 116, 7, t, { name: true }); house(g, 4, 20, 80, 116, 9, t);
      house(g, 244, 28, 60, 116, 11, t, { name: true }); house(g, 274, 34, 52, 116, 13, t, { roof: '#2a2a60', name: true }); house(g, 312, 26, 72, 116, 15, t);
    });
    layer(g, c, 0.75, () => {   // the square itself: moonstone, and the names of everyone who lives here, inlaid in a ring
      const pg = g.createLinearGradient(0, 114, 0, 150); pg.addColorStop(0, '#9a94c4'); pg.addColorStop(1, '#4e4880'); g.fillStyle = pg; g.fillRect(-30, 114, W + 60, 40);
      g.strokeStyle = 'rgba(40,30,90,0.35)'; g.lineWidth = 0.5; for (let i = 0; i < 6; i++) { const y = 116 + i * i * 1.2; g.beginPath(); g.moveTo(-30, y); g.lineTo(W + 30, y); g.stroke(); }
      for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(160 + i * 14, 114); g.lineTo(160 + i * 40, 154); g.stroke(); }
      g.strokeStyle = '#d8b060'; g.lineWidth = 1; g.beginPath(); g.ellipse(160, 132, 120, 13, 0, 0, 6.3); g.stroke(); g.strokeStyle = 'rgba(216,176,96,0.5)'; g.beginPath(); g.ellipse(160, 132, 102, 10, 0, 0, 6.3); g.stroke();
      for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, x = 160 + Math.cos(a) * 111, y = 132 + Math.sin(a) * 11.5, s = 0.45 + (y - 120) * 0.02; SH.glyph(g, x - 2 * s, y - 2 * s, i * 13 + 5, 'rgba(255,233,168,' + (0.5 + 0.3 * Math.sin(t * 0.03 + i)) + ')', s); }
      // the waystone at its heart, its faces written over with the names of the people who have touched it
      g.fillStyle = '#d8d2f0'; g.beginPath(); g.moveTo(152, 132); g.lineTo(154, 92); g.lineTo(160, 84); g.lineTo(166, 92); g.lineTo(168, 132); g.fill();
      g.fillStyle = '#a8a0d0'; g.beginPath(); g.moveTo(160, 84); g.lineTo(166, 92); g.lineTo(168, 132); g.lineTo(160, 132); g.fill();
      g.strokeStyle = '#3a3270'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(152, 132); g.lineTo(154, 92); g.lineTo(160, 84); g.lineTo(166, 92); g.lineTo(168, 132); g.stroke();
      for (let r = 0; r < 7; r++) SH.nameMark(g, 154.5, 94 + r * 5, r + 30, 2, 'rgba(90,80,190,' + (0.6 + 0.4 * Math.sin(t * 0.04 + r)) + ')', 0.6);
      glow(g, 160, 82, 12, 'rgba(255,246,216,0.4)'); star4(g, 160, 81, 3, '#fff6d8');
    });
    layer(g, c, 1, () => { person(g, 'mirelle', 250, 130, -1, t, { scale: 1.05 }); person(g, 'wren', 118, 138, 1, t); });   // Wren, reading the names
    drift(g, t, 12, ['#fff6d8', '#ffe9c8'], true, 12);
    layer(g, c, 1.8, () => { g.fillStyle = '#0a0820'; R(g, -40, 0, 34, H, '#0a0820'); R(g, -40, 0, 40, 8, '#0a0820'); R(g, -8, 4, 6, H, '#1a1840'); R(g, 334, 0, 40, H, '#0a0820'); });   // a colonnade, close to the eye
    C.post(g, t);
  };

  // ---------------------------------------------------------------- The Training Ring: the shield wall, the empty hook, the circle in the stone
  C.ring = function (g, t) {
    const c = cam(t);
    sky(g, ['#3a4a8e', '#6a7ab8', '#b8bce0', '#f0d8c8']);
    layer(g, c, 0.08, () => { for (let i = 0; i < 5; i++) cloud(g, ((i * 80 + t * 0.04) % (W + 80)) - 40, 30 + rnd(i) * 20, 50, 7, '#9aa0cc', '#fff0e8', i * 4); });
    layer(g, c, 0.25, () => { for (let i = -1; i < 10; i++) house(g, i * 36, 26, 60 + rnd(i) * 14, 110, 40 + i, t, { lit: '#b4b0d8', shade: '#8a86b8', roof: '#4a4a86' }); });
    layer(g, c, 0.55, () => {   // the shield wall: the company Garrick lost, one shield over each name. One hook is empty
      const x0 = 50, x1 = 270, top = 34, base = 118;
      R(g, x0 - 3, top - 5, x1 - x0 + 6, 5, '#141230'); R(g, x0 - 2, top - 4, x1 - x0 + 4, 1, '#c8bcff');
      R(g, x0, top, x1 - x0, base - top, '#2c2a58'); for (let r = 0; r * 11 < base - top; r++) { R(g, x0, top + r * 11, x1 - x0, 0.6, '#1e1c40'); for (let k = 0; k < 12; k++) R(g, x0 + k * 20 + (r % 2) * 10, top + r * 11, 0.6, 11, '#1e1c40'); }
      const sun = g.createLinearGradient(x0, top, x1, base); sun.addColorStop(0, 'rgba(255,230,200,0)'); sun.addColorStop(0.6, 'rgba(255,230,200,0.10)'); sun.addColorStop(1, 'rgba(255,230,200,0)'); g.fillStyle = sun; g.fillRect(x0, top, x1 - x0, base - top);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) {
        const sx = x0 + 14 + k * 19.2, sy = top + 13 + r * 24, i = r * 11 + k, missing = i === 16;
        R(g, sx - 0.5, sy - 9, 1, 3, '#0a0818');
        if (!missing) { g.fillStyle = '#0a0818'; g.beginPath(); g.arc(sx, sy + 0.6, 7, 0, 6.3); g.fill(); g.fillStyle = ['#8f96c0', '#7a80aa', '#9aa0c8'][i % 3]; g.beginPath(); g.arc(sx, sy, 6.2, 0, 6.3); g.fill(); g.fillStyle = 'rgba(30,26,70,0.35)'; g.beginPath(); g.arc(sx, sy, 6.2, -0.6, 2.4); g.arc(sx - 1.6, sy - 2.2, 6.2, 2.4, -0.6, true); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 0.6; g.beginPath(); g.arc(sx, sy, 5.2, 3.4, 4.6); g.stroke();
          g.fillStyle = '#dfe4f8'; g.beginPath(); g.arc(sx, sy, 1.6, 0, 6.3); g.fill(); if (i % 4 === 1) { g.strokeStyle = '#4a4e7a'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(sx - 3, sy - 3); g.lineTo(sx + 1, sy + 2); g.stroke(); } }
        R(g, sx - 6, sy + 9, 12, 4, missing ? '#56527e' : '#c9a050'); if (!missing) SH.nameMark(g, sx - 5, sy + 9.4, i * 7 + 3, 2, '#5a3e1c', 0.5);   // the name under it; under the empty hook, a blank plaque
      }
      banner(g, x0 - 12, top - 8, 46, t); banner(g, x1 + 12, top - 8, 46, t);
    });
    layer(g, c, 1, () => {   // the floor of the Ring, and the sparring circle inlaid in it
      const pg = g.createLinearGradient(0, 118, 0, 150); pg.addColorStop(0, '#9a96c8'); pg.addColorStop(1, '#5a5690'); g.fillStyle = pg; g.fillRect(-30, 118, W + 60, 40);
      g.strokeStyle = '#c9a050'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(160, 134, 124, 11, 0, 0, 6.3); g.stroke(); g.strokeStyle = 'rgba(201,160,80,0.5)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(160, 134, 100, 8.5, 0, 0, 6.3); g.stroke();
      g.save(); g.translate(160, 134); g.scale(1, 0.25); star4(g, 0, 0, 16, '#ffe9a8'); g.restore();
      person(g, 'bram', 214, 136, -1, t); person(g, 'wren', 110, 137, 1, t);
    });
    for (let i = 0; i < 16; i++) { const k = ((t * 0.004 + rnd(i)) % 1); g.globalAlpha = 0.5 * Math.sin(k * Math.PI); R(g, 120 + rnd(i * 3) * 180 - k * 40, 40 + rnd(i * 7) * 80 + k * 20, 1, 1, '#fff0d8'); } g.globalAlpha = 1;   // dust in the sun
    layer(g, c, 1.8, () => { g.fillStyle = '#0c0a20'; R(g, 296, 70, 4, 80, '#0c0a20'); R(g, 316, 70, 4, 80, '#0c0a20'); R(g, 290, 90, 40, 3, '#0c0a20'); for (let i = 0; i < 4; i++) R(g, 298 + i * 6, 54 + (i % 2) * 6, 1.5, 40, '#1c1a38'); });   // the practice-blade rack
    C.post(g, t);
  };

  // ---------------------------------------------------------------- The Umbra: the Eclipse's court. Seven Lords in seven cages, and Caelum at her shoulder
  C.court = function (g, t) {
    const c = cam(t);
    sky(g, ['#030208', '#0a0716', '#140e26', '#08060e']);
    layer(g, c, 0.1, () => { glow(g, 160, 40, 130, 'rgba(120,90,220,0.22)'); for (let i = 0; i < 24; i++) { g.globalAlpha = 0.2 + 0.3 * Math.abs(Math.sin(t * 0.02 + i)); R(g, rnd(i + 9) * W, rnd(i * 4) * 90, 1, 1, '#a898e8'); } g.globalAlpha = 1; });
    layer(g, c, 0.4, () => {   // the throne: black glass, grown up behind her like a crown
      for (let i = -6; i <= 6; i++) { const a = -Math.PI / 2 + i * 0.16, l = 70 - Math.abs(i) * 6 + rnd(i + 20) * 8; g.fillStyle = i % 2 ? '#0c0a18' : '#14102a'; g.beginPath(); g.moveTo(160 + Math.cos(a - 0.05) * 14, 118 + Math.sin(a - 0.05) * 14); g.lineTo(160 + Math.cos(a) * l, 118 + Math.sin(a) * l); g.lineTo(160 + Math.cos(a + 0.05) * 14, 118 + Math.sin(a + 0.05) * 14); g.fill(); g.strokeStyle = 'rgba(200,184,255,0.35)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(160 + Math.cos(a) * 16, 118 + Math.sin(a) * 16); g.lineTo(160 + Math.cos(a) * l, 118 + Math.sin(a) * l); g.stroke(); }
      for (let s = 0; s < 3; s++) { R(g, 118 - s * 12, 118 + s * 5, 84 + s * 24, 5, s % 2 ? '#0e0c1c' : '#16122a'); R(g, 118 - s * 12, 118 + s * 5, 84 + s * 24, 0.6, '#5a4a9a'); }   // the dais
    });
    layer(g, c, 0.6, () => {   // seven cages of black glass on chains; in each, a Lord, and his House's sign gone dim
      HOUSES.forEach(([kind, col], i) => {
        const x = i < 4 ? 18 + i * 26 : 226 + (i - 4) * 32, y = 34 + (i % 2) * 14 + Math.sin(t * 0.015 + i) * 1.5;
        R(g, x - 0.5, 0, 1, y - 14, '#1c1830');
        g.fillStyle = 'rgba(10,8,20,0.9)'; g.beginPath(); g.moveTo(x - 9, y - 10); g.quadraticCurveTo(x, y - 20, x + 9, y - 10); g.lineTo(x + 9, y + 16); g.lineTo(x - 9, y + 16); g.fill();
        g.globalAlpha = 0.5; houseSign(g, kind, x, y - 2, 3.6, col); g.globalAlpha = 1;
        g.fillStyle = '#05040c'; g.beginPath(); g.arc(x, y + 3, 2.6, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(x - 4.5, y + 16); g.quadraticCurveTo(x, y + 4, x + 4.5, y + 16); g.fill();   // the one inside, on his knees
        g.strokeStyle = 'rgba(160,140,230,0.55)'; g.lineWidth = 0.6; for (let b = -2; b <= 2; b++) { g.beginPath(); g.moveTo(x + b * 4, y - 12 + Math.abs(b) * 1.2); g.lineTo(x + b * 4.2, y + 16); g.stroke(); }
        R(g, x - 10, y + 16, 20, 1.5, '#2a2444');
      });
    });
    layer(g, c, 0.85, () => { R(g, -30, 132, W + 60, 20, '#07060e'); for (let i = 0; i < 10; i++) { g.globalAlpha = 0.15; R(g, rnd(i) * W, 133 + rnd(i * 2) * 14, 20 + rnd(i * 3) * 40, 0.6, '#a898e8'); } g.globalAlpha = 1; });   // a floor of black glass, giving nothing back
    layer(g, c, 1, () => { person(g, 'queen', 160, 118, 1, t, { scale: 1.3 }); person(g, 'caelum', 192, 118, -1, t, { scale: 1.25 }); person(g, 'wren', 82, 142, 1, t); });
    drift(g, t, 18, ['#a898e8', '#241f3a'], true, 33);
    C.post(g, t);
  };

  // ---------------------------------------------------------------- The reading hall: a dome of glass and stars, and what hangs from the top gallery
  C.hall = function (g, t, cue) {
    const c = cam(t), after = cue && cue.name === 'letter', k = after ? ease(cue.t / 60) : 0;
    R(g, 0, 0, W, H, '#0a0818');
    layer(g, c, 0.1, () => {   // the dome: leaded glass, and the sky through it
      g.save(); g.beginPath(); g.arc(160, 120, 150, Math.PI, 0); g.clip();
      const dg = g.createRadialGradient(160, 40, 10, 160, 80, 170); dg.addColorStop(0, '#2a2a6a'); dg.addColorStop(1, '#0c0a24'); g.fillStyle = dg; g.fillRect(0, 0, W, H);
      starfield(g, t, 90, 41, 110);
      g.strokeStyle = '#2a2240'; g.lineWidth = 1.6; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; g.beginPath(); g.moveTo(160, 120); g.lineTo(160 + Math.cos(a) * 160, 120 + Math.sin(a) * 160); g.stroke(); }
      for (const r of [50, 90, 130]) { g.beginPath(); g.arc(160, 120, r, Math.PI, 0); g.stroke(); }
      g.restore();
    });
    layer(g, c, 0.4, () => {   // two galleries of books, curving round under the dome
      for (let tier = 0; tier < 2; tier++) { const y = 62 + tier * 34;
        R(g, -30, y, W + 60, 26, '#2a1a14'); for (let i = 0; i < 70; i++) { const bx = -30 + i * 5.5, bh = 14 + rnd(i + tier * 70) * 8; R(g, bx, y + 24 - bh, 4.5, bh, ['#6a2a2a', '#2a4a6a', '#5a4a2a', '#3a2a5a', '#2a5a4a'][Math.floor(rnd(i * 3 + tier) * 5)]); }
        R(g, -30, y + 24, W + 60, 3, '#4a3020'); R(g, -30, y - 3, W + 60, 3, '#4a3020'); for (let i = 0; i < 40; i++) R(g, -30 + i * 10, y - 9, 1.2, 6, '#5a3a24'); R(g, -30, y - 10, W + 60, 1.5, '#6a4a2e'); }
    });
    layer(g, c, 0.55, () => {   // the Shadow: hanging from the top rail like a folded coat. Then it opens
      if (k < 1) { g.globalAlpha = 1 - k; const open = after ? 1 : ease((t - 60) / 120), x = 214, y = 52;
        g.fillStyle = '#04030a'; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x - 10 - open * 34, y + 14 + open * 4, x - 6 - open * 26, y + 40 - open * 6); g.quadraticCurveTo(x, y + 32, x + 6 + open * 26, y + 40 - open * 6); g.quadraticCurveTo(x + 10 + open * 34, y + 14 + open * 4, x + 4, y); g.fill();
        if (open > 0.3) { R(g, x - 4, y + 26, 2, 1, '#ff6a5a'); R(g, x + 2, y + 26, 2, 1, '#ff6a5a'); }
        if (after) for (let i = 0; i < 30; i++) { const a = rnd(i) * 6.283, d = k * 60 * rnd(i * 3); g.globalAlpha = (1 - k) * 0.6; g.fillStyle = '#05040c'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + 24 + Math.sin(a) * d - k * 20, 3 + k * 6, 0, 6.3); g.fill(); }
        g.globalAlpha = 1; }
    });
    layer(g, c, 1, () => {
      R(g, -30, 130, W + 60, 24, '#2a1c14'); for (let i = -2; i < 16; i++) R(g, i * 24, 130, 23, 0.6, '#4a3020');
      g.save(); g.translate(160, 140); g.scale(1, 0.22); g.strokeStyle = 'rgba(255,210,122,0.5)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 60, 0, 6.3); g.stroke(); glyphRing(g, 0, 0, 50, 18, 77, 'rgba(255,233,168,0.6)', 1.2, 0); g.restore();   // a constellation set in the floor
      if (after) { glow(g, 196, 132, 18 * k, 'rgba(255,200,90,0.5)'); g.fillStyle = '#efe6d0'; g.beginPath(); g.moveTo(186, 134); g.lineTo(206, 131); g.lineTo(208, 136); g.lineTo(188, 139); g.fill(); g.fillStyle = '#d89a2a'; g.beginPath(); g.arc(197, 135, 2.6, 0, 6.3); g.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; R(g, 197 + Math.cos(a) * 3.6 - 0.4, 135 + Math.sin(a) * 3.6 - 0.4, 0.8, 0.8, '#ffd27a'); } }   // the letter, and a sunburst pressed in gold wax
      person(g, 'thane', 70, 136, 1, t); person(g, 'wren', 128, 138, 1, t); person(g, 'caelum', 248, 136, -1, t);
    });
    drift(g, t, 12, ['#fff6d8', '#cfd6ff'], false, 5);
    C.post(g, t);
  };

  // ---------------------------------------------------------------- Across the sea, a house nobody finds twice. A pen stops
  C.cartographer = function (g, t) {
    const c = cam(t), stop = ease((t - 80) / 30), lit = ease((t - 100) / 60);
    R(g, 0, 0, W, H, '#0c0c12');
    layer(g, c, 0.2, () => {   // the window: grey sea, fog, no moon
      R(g, 210, 10, 90, 70, '#1a2230'); const fg = g.createLinearGradient(0, 10, 0, 80); fg.addColorStop(0, '#2a3446'); fg.addColorStop(1, '#4a5466'); g.fillStyle = fg; g.fillRect(210, 10, 90, 70);
      for (let i = 0; i < 6; i++) { g.globalAlpha = 0.25; R(g, 210 + ((i * 30 + t * 0.05) % 90), 50 + i * 4, 40, 1, '#8a96a8'); } g.globalAlpha = 1;
      R(g, 254, 10, 2, 70, '#0c0c12'); R(g, 210, 44, 90, 2, '#0c0c12'); R(g, 206, 6, 98, 4, '#1a1a22'); R(g, 206, 80, 98, 5, '#1a1a22');
      for (const [x, y, w, h, s] of [[16, 14, 46, 34, 1], [70, 8, 36, 44, 2], [114, 20, 50, 30, 3], [40, 54, 40, 28, 4], [150, 56, 34, 26, 5]]) {   // the wall: maps pinned over maps, every one of somewhere nobody else has been
        R(g, x, y, w, h, '#8a8068'); R(g, x, y, w, 1, '#a89c80'); g.strokeStyle = 'rgba(40,40,50,0.6)'; g.lineWidth = 0.5; g.beginPath(); for (let i = 0; i <= 10; i++) { const xx = x + 3 + i * (w - 6) / 10, yy = y + h * 0.5 + Math.sin(i * 1.3 + s) * h * 0.25; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); R(g, x + w / 2 - 1, y + 1, 2, 2, '#5a2a2a'); }
      for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(160,150,120,0.25)'; g.beginPath(); g.moveTo(60 + i * 30, 30); g.lineTo(90 + i * 20, 70); g.stroke(); }   // red thread between them, pin to pin
    });
    layer(g, c, 0.7, () => {   // the desk, and the map on it: every coast drawn by one hand, in iron-grey ink
      R(g, -30, 92, W + 60, 70, '#2a2018');
      g.fillStyle = '#d8ccb0'; g.beginPath(); g.moveTo(30, 96); g.lineTo(290, 92); g.lineTo(300, 150); g.lineTo(20, 150); g.fill(); g.fillStyle = 'rgba(120,90,50,0.25)'; g.fillRect(20, 140, 280, 10);
      g.strokeStyle = 'rgba(70,70,80,0.8)'; g.lineWidth = 0.8;
      g.beginPath(); for (let i = 0; i <= 30; i++) { const x = 40 + i * 5, y = 120 + Math.sin(i * 0.9) * 6 + Math.sin(i * 2.3) * 2; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();   // a coast
      g.beginPath(); g.ellipse(230, 112, 18, 5, 0, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(213, 112); g.lineTo(232, 128); g.lineTo(247, 112); g.stroke();   // an island in the sky: Starhaven, drawn from below
      SH.nameMark(g, 216, 132, 9, 6, 'rgba(70,70,80,0.9)', 0.6);
      g.save(); g.translate(80, 132); g.strokeStyle = 'rgba(70,70,80,0.7)'; for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, i % 2 ? -6 : -11); g.stroke(); } g.restore();   // a compass rose
      for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(70,70,80,0.35)'; g.beginPath(); g.moveTo(30 + i * 60, 96); g.lineTo(24 + i * 62, 150); g.stroke(); }
      // the star it did not draw: one point of light on the map, beside Starhaven, that no pen put there
      if (lit > 0) { glow(g, 206, 104, 16 * lit, 'rgba(255,246,216,' + 0.6 * lit + ')'); star4(g, 206, 104, 3 * lit, '#fff6d8'); }
    });
    layer(g, c, 1, () => {   // the hand: a grey glove, a steel pen, and it stops
      const px = 236 - (1 - stop) * 20 + Math.sin(t * 0.08) * (1 - stop) * 3, py = 116;
      g.strokeStyle = 'rgba(60,60,70,0.9)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(216, 118); g.lineTo(px, py + 1); g.stroke();   // the line it was drawing
      const cap = (ax, ay, bx, by, ra, rb) => (ox, oy) => { const an = Math.atan2(by - ay, bx - ax), h = Math.PI / 2; g.moveTo(ax + ox + Math.cos(an + h) * ra, ay + oy + Math.sin(an + h) * ra); g.arc(ax + ox, ay + oy, ra, an + h, an + h * 3); g.arc(bx + ox, by + oy, rb, an - h, an + h); g.closePath(); };
      g.strokeStyle = '#2a2a30'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 18, py - 30); g.stroke(); R(g, px - 0.5, py - 1, 1, 2, '#9aa0b0');
      cel(g, cap(px + 30, py - 12, px + 80, py + 26, 10, 13), '#3a3a44', 12, { inkW: 0.8 });                // the sleeve, iron-grey wool
      cel(g, cap(px + 24, py - 16, px + 30, py - 8, 7, 7.5), '#7a6a50', 7, { inkW: 0.7 });                  // the cuff of the glove
      cel(g, (ox, oy) => { g.moveTo(px + 24 + ox, py - 16 + oy); g.ellipse(px + 16 + ox, py - 14 + oy, 9, 7, -0.6, 0, 6.3); }, '#5e5e6a', 8, { inkW: 0.8 });   // the gloved hand
      for (let f = 0; f < 3; f++) cel(g, cap(px + 12 - f * 1.5, py - 9 + f * 2.5, px + 6 - f * 0.5, py - 2 + f * 2, 2.6, 2.3), '#5e5e6a', 3, { inkW: 0.6 });   // fingers curled under
      cel(g, cap(px + 13, py - 21, px + 5, py - 10, 2.6, 2.1), '#6a6a78', 3, { inkW: 0.6 });   // the forefinger, along the pen
      g.strokeStyle = 'rgba(30,30,40,0.6)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(px + 18, py - 20); g.lineTo(px + 22, py - 10); g.stroke();   // a seam in the leather
    });
    C.post(g, t);
  };

  // ---------------------------------------------------------------- The Horizon: the mare of morning, climbing the white Stair
  C._mare = function (g, x, y, s, t, riders) {   // Rowan's mare, made of morning: drawn small, side on, climbing
    const gal = Math.sin(t * 0.25);
    g.save(); g.translate(x, y); g.scale(s, s);
    glow(g, 0, -10, 30, 'rgba(255,246,216,0.5)');
    for (let i = 0; i < 6; i++) { const k = i / 6; g.globalAlpha = 0.5 * (1 - k); g.strokeStyle = '#fff6d8'; g.lineWidth = 2 - k; g.beginPath(); g.moveTo(-12, -14); g.quadraticCurveTo(-20 - k * 8, -14 + Math.sin(t * 0.1 + i) * 3, -26 - k * 10, -8 + k * 6); g.stroke(); } g.globalAlpha = 1;   // her tail, streaming light
    g.strokeStyle = '#e8ecfa'; g.lineWidth = 2; g.lineCap = 'round';
    for (const [lx, ph] of [[-9, 0], [-6, 2], [7, 1], [10, 3]]) { const a = Math.sin(t * 0.25 + ph) * 0.5; g.beginPath(); g.moveTo(lx, -8); g.lineTo(lx + Math.sin(a) * 6, -1 + Math.cos(a) * 0); g.stroke(); }
    g.fillStyle = '#f6f8ff'; g.beginPath(); g.ellipse(0, -13 + gal * 0.6, 13, 6, -0.25, 0, 6.3); g.fill();
    g.beginPath(); g.moveTo(8, -17); g.quadraticCurveTo(13, -26, 16, -28); g.lineTo(21, -25); g.lineTo(19, -22); g.quadraticCurveTo(14, -18, 12, -11); g.fill();   // neck and head
    g.fillStyle = '#d8def4'; g.beginPath(); g.ellipse(-2, -10 + gal * 0.6, 10, 3, -0.25, 0, 6.3); g.fill();
    g.strokeStyle = '#ffe9a8'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(9, -18); g.quadraticCurveTo(6, -26, 2, -24); g.stroke();   // her mane
    if (riders) { g.fillStyle = '#8a5a2a'; g.beginPath(); g.ellipse(-2, -22, 3.4, 6, 0.1, 0, 6.3); g.fill(); g.fillStyle = '#e8c070'; g.beginPath(); g.arc(-2, -29, 2.6, 0, 6.3); g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-3, -31); g.lineTo(-5, -35); g.moveTo(-1, -31); g.lineTo(1, -35); g.stroke();   // Rowan, his antler crown
      g.fillStyle = '#2f8f7a'; g.beginPath(); g.ellipse(3, -20, 2.8, 4.6, 0.1, 0, 6.3); g.fill(); g.fillStyle = '#e0703f'; g.beginPath(); g.arc(3, -26, 2.3, 0, 6.3); g.fill(); }   // Wren in front of him
    g.restore();
  };
  // ---- painted pieces for the Dawn House: a white arch, a tree in blossom, a guard in the Dawn's livery
  function arch(g, x, w, top, base, col, shade) {
    g.fillStyle = col; g.fillRect(x, top, w, base - top);
    g.fillStyle = shade; g.fillRect(x + w - 3, top, 3, base - top);
    g.fillStyle = '#fff8e8'; g.fillRect(x, top, w, 1);
  }
  function bloomTree(g, x, base, h, seed, t, cols) {
    g.strokeStyle = '#6a4a3a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x - 4, base - h * 0.5, x + 2, base - h * 0.75); g.moveTo(x - 1, base - h * 0.45); g.lineTo(x - 12, base - h * 0.7); g.moveTo(x + 1, base - h * 0.55); g.lineTo(x + 12, base - h * 0.78); g.stroke();
    for (let i = 0; i < 9; i++) { const a = rnd(seed + i) * 6.283, d = rnd(seed * 3 + i) * h * 0.32, bx = x + Math.cos(a) * d * 1.3, by = base - h * 0.8 + Math.sin(a) * d * 0.7 + Math.sin(t * 0.02 + i) * 0.6, r = h * (0.16 + rnd(seed + i * 5) * 0.1);
      g.fillStyle = cols[0]; g.beginPath(); g.arc(bx, by, r, 0, 6.3); g.fill(); g.fillStyle = cols[1]; g.beginPath(); g.arc(bx - r * 0.25, by - r * 0.3, r * 0.7, 0, 6.3); g.fill(); }
  }
  function guard(g, x, base, s, facing) {   // a Dawn guard: tall, gold, a spear and a sunburst on the shield. Drawn small and far
    g.save(); g.translate(x, base); g.scale(s * facing, s);
    g.fillStyle = '#8a6a3a'; g.fillRect(-3, -22, 6, 14); g.fillStyle = '#d8b060'; g.fillRect(-3, -22, 2, 14);
    g.fillStyle = '#5a4428'; g.fillRect(-2.5, -8, 2, 8); g.fillRect(0.5, -8, 2, 8);
    g.fillStyle = '#e8c890'; g.beginPath(); g.arc(0, -25, 2.6, 0, 6.3); g.fill(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(-3, -26); g.lineTo(0, -31); g.lineTo(3, -26); g.fill();
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(5, 0); g.lineTo(5, -38); g.stroke(); g.fillStyle = '#fff6d8'; g.beginPath(); g.moveTo(5, -42); g.lineTo(6.6, -37); g.lineTo(3.4, -37); g.fill();
    g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(-4, -16, 3.6, 0, 6.3); g.fill(); g.strokeStyle = '#a87a2a'; g.lineWidth = 0.5; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.beginPath(); g.moveTo(-4, -16); g.lineTo(-4 + Math.cos(a) * 3.2, -16 + Math.sin(a) * 3.2); g.stroke(); }
    g.restore();
  }

  // ---------------------------------------------------------------- The Dawnhold, three months later: always early morning, guards at every door, and the pull east
  C.spring = function (g, t) {
    const c = cam(t);
    sky(g, ['#e8a888', '#f4c8a0', '#fbe0b8', '#f0d4b0']);
    layer(g, c, 0.05, () => { glow(g, 250, 52, 60, 'rgba(255,240,200,0.6)'); g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(250, 52, 13, 0, 6.3); g.fill(); });   // a sun that never gets any higher
    layer(g, c, 0.12, () => { for (let i = 0; i < 7; i++) cloud(g, ((i * 58 + t * 0.02) % (W + 80)) - 40, 86 + rnd(i) * 8, 54, 8, '#f0c8a8', '#fff6e8', i * 7);
      for (const [x, y, s] of [[60, 60, 1], [300, 70, 0.7]]) { g.fillStyle = '#e8c898'; g.beginPath(); g.ellipse(x, y, 18 * s, 3 * s, 0, 0, 6.3); g.fill(); g.beginPath(); g.arc(x, y - 2 * s, 8 * s, Math.PI, 0); g.fill(); g.fillStyle = '#f8e0a8'; g.beginPath(); g.arc(x - 2 * s, y - 4 * s, 4 * s, Math.PI, 0); g.fill(); star4(g, x, y - 11 * s, 2 * s, '#fff6d8'); } });   // domes of the Dawnhold on their own islands
    layer(g, c, 0.4, () => {   // the arcade: white columns, gold under the arches, a guard at each door
      g.fillStyle = '#f4ead8'; g.fillRect(-30, 28, W + 60, 10); g.fillStyle = '#d8b060'; g.fillRect(-30, 37, W + 60, 1.5);
      g.fillStyle = 'rgba(120,80,60,0.18)'; g.fillRect(-30, 38, W + 60, 6);   // the arcade's shadow under its roof
      for (let i = -1; i < 7; i++) { const x = i * 56 + 14; arch(g, x, 12, 38, 120, '#f8f0e0', '#c8b49a'); g.fillStyle = 'rgba(120,80,60,0.25)'; g.fillRect(x + 12, 44, 5, 76); g.fillStyle = '#e8d8b8'; g.fillRect(x - 2, 116, 16, 4); g.fillRect(x - 2, 38, 16, 3);
        g.strokeStyle = '#d8b060'; g.lineWidth = 1; g.beginPath(); g.arc(x + 40, 62, 28, Math.PI, 0); g.stroke(); }
      guard(g, 98, 120, 1, 1); guard(g, 210, 120, 1, -1);
    });
    layer(g, c, 0.7, () => { bloomTree(g, 40, 128, 60, 3, t, ['#f8b8c0', '#ffe0e4']); bloomTree(g, 296, 128, 54, 9, t, ['#f8c8a0', '#fff0d8']);
      g.fillStyle = '#e8d8c0'; g.beginPath(); g.ellipse(170, 124, 30, 6, 0, 0, 6.3); g.fill(); g.fillStyle = '#b8d0e0'; g.beginPath(); g.ellipse(170, 122.5, 26, 4, 0, 0, 6.3); g.fill();   // the fountain
      g.fillStyle = '#f4ead8'; g.fillRect(167, 100, 6, 22); g.beginPath(); g.ellipse(170, 101, 12, 3, 0, 0, 6.3); g.fill();
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI + 0.1, k = (t * 0.03 + i * 0.3) % 1; g.strokeStyle = 'rgba(220,240,255,0.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(170, 98); g.quadraticCurveTo(170 + Math.cos(a) * 14, 88, 170 + Math.cos(a) * 22, 122); g.stroke(); R(g, 170 + Math.cos(a) * 22 * k, 98 + k * 24 - Math.sin(k * Math.PI) * 10, 1, 1, '#ffffff'); }
    });
    layer(g, c, 1, () => {
      const pg = g.createLinearGradient(0, 128, 0, 150); pg.addColorStop(0, '#f0dcc0'); pg.addColorStop(1, '#d8bc98'); g.fillStyle = pg; g.fillRect(-30, 128, W + 60, 30);
      for (let i = -2; i < 16; i++) R(g, i * 24 + 6, 128, 0.6, 22, 'rgba(160,120,80,0.3)');
      person(g, 'wren', 128, 138, 1, t);
      C._names.glyphFlow(g, 140, 104, 230, 80, 340, 96, 8, 401, 'rgba(120,100,200,0.85)', 0.8, t, 0.002);   // the pull in her chest: his name, drifting east, toward the Dusk
    });
    for (let i = 0; i < 26; i++) { const x = ((rnd(i) * W + t * (0.2 + rnd(i * 2) * 0.2)) % (W + 20)) - 10, y = ((rnd(i * 3) * H + t * 0.15) % H); g.fillStyle = i % 2 ? '#f8b8c0' : '#fff0f0'; g.beginPath(); g.ellipse(x, y, 1.6, 0.9, t * 0.02 + i, 0, 6.3); g.fill(); }   // petals
    C.post(g, t);
  };

  // ---------------------------------------------------------------- Midnight at the Dawnhold: he falls into her window like a star
  C.window = function (g, t) {
    const c = cam(t), arrive = ease((t - 60) / 70);
    R(g, 0, 0, W, H, '#20121e');
    layer(g, c, 0.25, () => {
      g.save(); g.beginPath(); g.moveTo(122, 122); g.lineTo(122, 46); g.quadraticCurveTo(160, 4, 198, 46); g.lineTo(198, 122); g.closePath(); g.clip();
      sky(g, ['#0a0a2a', '#1e1a4a', '#3a2a5a']); starfield(g, t, 50, 9, 100); moon(g, 178, 40, 9);
      for (let i = 0; i < 4; i++) cloud(g, 110 + i * 30, 112 + rnd(i) * 4, 34, 6, '#3a2a5a', '#6a5a8a', i * 3);
      if (arrive < 1) for (let q = 0; q < 12; q++) { const kk = q / 12, hx = 150 + (1 - arrive) * 60, hy = 116 - (1 - arrive) * 70; g.globalAlpha = (1 - kk) * 0.8 * (1 - arrive); g.fillStyle = q % 2 ? '#c8b8ff' : '#fff6d8'; g.beginPath(); g.ellipse(hx + kk * 26, hy - kk * 22, 4 * (1 - kk * 0.5), 2, -0.7, 0, 6.3); g.fill(); }
      g.globalAlpha = 1; g.restore();
      g.strokeStyle = '#c8a050'; g.lineWidth = 2; g.beginPath(); g.moveTo(122, 122); g.lineTo(122, 46); g.quadraticCurveTo(160, 4, 198, 46); g.lineTo(198, 122); g.stroke();
      g.lineWidth = 1; g.beginPath(); g.moveTo(160, 18); g.lineTo(160, 122); g.moveTo(122, 76); g.lineTo(198, 76); g.stroke();
      // the curtains: silk, stirring where the window stands open
      for (const [x0, d] of [[112, -1], [208, 1]]) { const sw = Math.sin(t * 0.03 + x0) * 3 + arrive * 6 * d; cel(g, (ox, oy) => { g.moveTo(x0 + ox, 10 + oy); g.quadraticCurveTo(x0 + d * 6 + sw + ox, 70 + oy, x0 + d * 2 + sw * 1.6 + ox, 128 + oy); g.lineTo(x0 + d * 18 + sw + ox, 128 + oy); g.quadraticCurveTo(x0 + d * 16 + ox, 60 + oy, x0 + d * 14 + ox, 10 + oy); g.closePath(); }, '#8a3a5a', 10, { inkW: 0.6 }); }
    });
    layer(g, c, 0.6, () => {   // the room: the canopy bed, the silks he gave her, a guard's shadow under the door
      g.fillStyle = 'rgba(190,200,255,0.10)'; g.beginPath(); g.moveTo(122, 122); g.lineTo(198, 122); g.lineTo(230, 150); g.lineTo(90, 150); g.fill();   // moonlight on the floor
      R(g, 6, 70, 4, 60, '#6a4a2a'); R(g, 76, 70, 4, 60, '#6a4a2a'); R(g, 4, 66, 78, 5, '#8a6a3a');
      cel(g, (ox, oy) => { g.moveTo(10 + ox, 71 + oy); g.quadraticCurveTo(20 + ox, 100 + oy, 14 + ox, 126 + oy); g.lineTo(24 + ox, 126 + oy); g.quadraticCurveTo(30 + ox, 96 + oy, 40 + ox, 71 + oy); g.closePath(); }, '#d8b8c8', 10, { inkW: 0.5 });
      cel(g, (ox, oy) => { g.moveTo(8 + ox, 112 + oy); g.quadraticCurveTo(44 + ox, 104 + oy, 80 + ox, 110 + oy); g.lineTo(80 + ox, 128 + oy); g.lineTo(8 + ox, 128 + oy); g.closePath(); }, '#f0e4e8', 12, { inkW: 0.6 });
      R(g, 250, 52, 40, 76, '#3a1c24'); R(g, 252, 54, 36, 72, '#4a2830'); R(g, 252, 124, 36, 2, '#ffd9a0');   // the door, and lamplight under it from the guard outside
      R(g, 284, 88, 2, 3, '#c8a050');
    });
    layer(g, c, 1, () => {
      R(g, -30, 128, W + 60, 26, '#2a1620'); for (let i = -2; i < 16; i++) R(g, i * 24, 128, 0.6, 26, 'rgba(0,0,0,0.25)');
      person(g, 'wren', 98, 138, 1, t);
      if (arrive > 0) { g.globalAlpha = arrive; person(g, 'caelum', 168, 136, -1, t, { scale: 1.35 }); g.globalAlpha = 1; }
    });
    C.post(g, t);
  };

  // ---------------------------------------------------------------- The Rooftop House: his roof, over his city, over the cloud sea
  C.rooftop = function (g, t) {
    const c = cam(t);
    sky(g, ['#05061c', '#10123a', '#24245a', '#3a3270']);
    layer(g, c, 0.05, () => { starfield(g, t, 120, 31, 90); shooting(g, t, 380); moon(g, 252, 26, 10); });
    layer(g, c, 0.1, () => { const sg = g.createLinearGradient(0, 84, 0, 110); sg.addColorStop(0, '#5a5a9a'); sg.addColorStop(1, '#24245a'); g.fillStyle = sg; g.fillRect(-30, 88, W + 60, 30);
      for (let i = 0; i < 8; i++) cloud(g, ((i * 50 + t * 0.02) % (W + 80)) - 40, 92 + rnd(i) * 5, 50, 6, '#3a3a78', '#a8b0e0', i * 5); });   // the cloud sea under the moon
    layer(g, c, 0.3, () => { house(g, 56, 14, 66, 118, 77, t, { lit: '#4a4880', shade: '#34326a', roof: '#16143a' }); for (let i = -1; i < 16; i++) { const x = i * 22 + rnd(i) * 6; if (x > 120 && x < 220) continue; house(g, x, 14 + rnd(i * 2) * 6, 94 + rnd(i * 3) * 10, 118, 60 + i, t, { lit: '#45437a', shade: '#302e64', roof: '#16143a' }); } });   // Starhaven asleep below his roof, and the Library's tower   // Starhaven asleep, and the Library's tower
    layer(g, c, 1, () => {   // his roof: moonstone tiles, a parapet with his House's name cut in it, a table for two
      g.fillStyle = '#1a1a3e'; g.fillRect(-30, 124, W + 60, 30); for (let i = -2; i < 18; i++) { g.fillStyle = i % 2 ? '#22224a' : '#1e1e44'; g.beginPath(); g.arc(i * 20, 132, 10, Math.PI, 0); g.fill(); }
      R(g, -30, 116, W + 60, 8, '#5a5690'); R(g, -30, 116, W + 60, 1, '#a8a4d8'); SH.nameMark(g, 20, 118, 33, 12, 'rgba(30,26,70,0.8)', 0.7); SH.nameMark(g, 200, 118, 34, 12, 'rgba(30,26,70,0.8)', 0.7);
      R(g, 148, 112, 30, 3, '#3a2a40'); R(g, 150, 115, 2, 14, '#2a1e30'); R(g, 174, 115, 2, 14, '#2a1e30'); R(g, 154, 108, 4, 4, '#e8e4f8'); R(g, 166, 108, 4, 4, '#e8e4f8');   // two cups
      for (const x of [16, 300]) { g.fillStyle = '#3a2a40'; g.fillRect(x - 5, 112, 10, 8); g.fillStyle = '#2a4a3a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x - 4 + i * 2, 104 + Math.sin(t * 0.03 + i) * 0.5, 2, 7, (i - 2) * 0.3, 0, 6.3); g.fill(); } }   // night-blooms in pots
      person(g, 'wren', 128, 136, 1, t); person(g, 'caelum', 200, 135, -1, t);
      C._names.glyphFlow(g, 136, 102, 166, 88, 194, 98, 5, 401, 'rgba(255,210,122,0.75)', 0.6, t, 0.0025, 0.6 + 0.3 * Math.sin(t * 0.05));   // the name they share, going back and forth between them
    });
    drift(g, t, 10, ['#fff6d8', '#cfd6ff'], true, 9);
    C.post(g, t);
  };

  // ---------------------------------------------------------------- The Dawnhold's garden: she paints, and is never allowed past the wall
  C.garden = function (g, t) {
    const c = cam(t);
    sky(g, ['#f8d0a8', '#fde4c0', '#fff4dc']);
    layer(g, c, 0.05, () => { glow(g, 270, 40, 70, 'rgba(255,240,200,0.8)'); g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(270, 40, 11, 0, 6.3); g.fill(); });
    layer(g, c, 0.2, () => { for (let i = 0; i < 6; i++) cloud(g, i * 64 + 10, 70 + rnd(i) * 10, 50, 7, '#f0c8a8', '#fff6e8', i * 4); });
    layer(g, c, 0.4, () => {   // the garden wall: white, gold-capped, too high to see over. The gate is shut
      R(g, -30, 82, W + 60, 44, '#f4ead8'); R(g, -30, 80, W + 60, 3, '#d8b060'); for (let i = 0; i < 26; i++) R(g, -30 + i * 16, 83, 0.6, 43, 'rgba(160,130,90,0.25)');
      R(g, 236, 70, 40, 56, '#e8dcc4'); g.fillStyle = '#e8dcc4'; g.beginPath(); g.arc(256, 70, 20, Math.PI, 0); g.fill();
      g.strokeStyle = '#a8803a'; g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(240 + i * 5.3, 126); g.lineTo(240 + i * 5.3, 74 - Math.sin(i / 6 * Math.PI) * 10); g.stroke(); }   // the gate, gold bars
      guard(g, 226, 126, 1.1, 1); guard(g, 286, 126, 1.1, -1);
    });
    layer(g, c, 0.7, () => { bloomTree(g, 30, 132, 70, 5, t, ['#f8b8c0', '#ffe0e4']); bloomTree(g, 190, 130, 46, 11, t, ['#f8c8a0', '#fff0d8']);
      for (let i = 0; i < 30; i++) { const x = rnd(i + 40) * W, y = 128 + rnd(i * 2) * 4; R(g, x, y - 4, 0.6, 4, '#5a8a3a'); g.fillStyle = ['#ffd27a', '#f8a8c0', '#fff0f0'][i % 3]; g.beginPath(); g.arc(x + 0.3, y - 4, 1.4, 0, 6.3); g.fill(); } });
    layer(g, c, 1, () => {
      const pg = g.createLinearGradient(0, 132, 0, 150); pg.addColorStop(0, '#8ab86a'); pg.addColorStop(1, '#5a8a4a'); g.fillStyle = pg; g.fillRect(-30, 132, W + 60, 30);
      // the easel, and what she is painting: not the garden. The winter wood, and a cottage with one light
      g.strokeStyle = '#6a4a2a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(150, 140); g.lineTo(158, 92); g.lineTo(166, 140); g.moveTo(158, 92); g.lineTo(158, 140); g.stroke();
      R(g, 140, 96, 36, 28, '#f8f4ec'); const pc = g.createLinearGradient(0, 98, 0, 122); pc.addColorStop(0, '#2a3a6a'); pc.addColorStop(1, '#c8d4ec'); g.fillStyle = pc; g.fillRect(142, 98, 32, 24);
      g.fillStyle = '#1c2a3a'; for (let i = 0; i < 6; i++) { const x = 144 + i * 5.4, h = 8 + rnd(i + 3) * 6; g.beginPath(); g.moveTo(x, 118 - h); g.lineTo(x - 2.4, 118); g.lineTo(x + 2.4, 118); g.fill(); }
      R(g, 142, 117, 32, 5, '#eef2fa'); R(g, 160, 113, 6, 5, '#3a2a22'); R(g, 162, 115, 2, 2, '#ffd27a');
      R(g, 140, 124, 36, 2, '#6a4a2a');
      person(g, 'wren', 130, 140, 1, t); person(g, 'rowan', 214, 139, -1, t);
    });
    for (let i = 0; i < 18; i++) { const x = ((rnd(i) * W + t * 0.25) % (W + 20)) - 10, y = (rnd(i * 3) * H + t * 0.2) % H; g.fillStyle = i % 2 ? '#f8b8c0' : '#fff0f0'; g.beginPath(); g.ellipse(x, y, 1.5, 0.9, t * 0.02 + i, 0, 6.3); g.fill(); }
    C.post(g, t);
  };
})(window.SH = window.SH || {});
