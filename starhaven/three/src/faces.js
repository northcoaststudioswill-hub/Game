// Starhaven — portraits, drawn by hand (in code). A bust at three-quarters, facing the words: a face built on a
// real construction (skull, jaw, cheek, the far side foreshortened), almond eyes with a heavy upper lid, hair drawn
// as masses and locks, and each person's own costume. Inked and cel-shaded like the figures in the world.
(function (SH) {
  const F = SH.faces = {};
  const N = 128;
  const sh = (c, k) => SH.shade(c, k);
  // the same hand as body3: flat colour, a hard shadow away from the light, a lit edge, an ink line in the colour
  function cel(g, path, c, R, o) {
    o = o || {}; const LX = -0.55, LY = -0.83, D = R * (o.shade || 0.32), d = R * 0.07;
    g.beginPath(); path(0, 0); g.fillStyle = c; g.fill();
    g.save(); g.beginPath(); path(0, 0); g.clip();
    g.beginPath(); path(0, 0); path(LX * D, LY * D); g.fillStyle = sh(c, o.dark || 0.74); g.fill('evenodd');
    g.beginPath(); path(0, 0); path(-LX * d, -LY * d); g.fillStyle = sh(c, 1.16); g.fill('evenodd');
    if (o.inside) o.inside(g);
    g.restore();
    if (o.ink !== false) { g.beginPath(); path(0, 0); g.strokeStyle = o.ink || sh(c, 0.32); g.lineWidth = o.inkW || 1.4; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  }
  // a closed smooth shape through points (a little rounder than a polygon)
  const blob = pts => (ox, oy) => { const n = pts.length; g0.moveTo((pts[0][0] + pts[n - 1][0]) / 2 + ox, (pts[0][1] + pts[n - 1][1]) / 2 + oy); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g0.quadraticCurveTo(p[0] + ox, p[1] + oy, (p[0] + q[0]) / 2 + ox, (p[1] + q[1]) / 2 + oy); } g0.closePath(); };
  let g0 = null;

  // ---------------------------------------------------------------- the people
  // jaw: how wide the jaw is; chin: how far down and forward; eye: size; age: lines
  const P = {
    wren:    { skin: '#f6dcc6', hair: '#d8653a', hairD: '#9e3f22', hairL: '#f7a878', eye: '#2f8f7a', lips: '#c8706a', brow: '#9e3f22', jaw: 0.95, chin: 0.98, eyeS: 1.1, style: 'wren', cloth: '#4a46a6', clothD: '#2e2b78', trim: '#ffd27a', freckles: true },
    wren_m:  { skin: '#f6dcc6', hair: '#d8653a', hairD: '#9e3f22', hairL: '#f7a878', eye: '#4a7a4a', lips: '#c8706a', brow: '#9e3f22', jaw: 0.95, chin: 0.98, eyeS: 1.1, style: 'wren', cloth: '#2f8f7a', clothD: '#1f6656', trim: '#c8a060', freckles: true, mortal: true },
    caelum:  { skin: '#ecd5c8', hair: '#1a1530', hairD: '#0c0a1a', hairL: '#4a4480', eye: '#a58bff', lips: '#b07a70', brow: '#1a1530', jaw: 0.86, chin: 1.04, eyeS: 0.92, lidHeavy: 1.3, style: 'caelum', cloth: '#211d48', clothD: '#0e0c24', trim: '#cfd6ff' },
    rowan:   { skin: '#f2d8b8', hair: '#e8c070', hairD: '#b8903a', hairL: '#fff0c0', eye: '#4ac06a', lips: '#c8806a', brow: '#b8903a', jaw: 1.05, chin: 1.0, eyeS: 0.98, style: 'rowan', cloth: '#b07a34', clothD: '#7a5222', trim: '#fff0c0' },
    bram:    { skin: '#d9a77f', hair: '#3a2a20', hairD: '#2a1c14', hairL: '#5a4434', eye: '#5a3a22', lips: '#a85a4a', brow: '#3a2a20', jaw: 1.25, chin: 0.96, eyeS: 0.84, browHeavy: 1.6, style: 'garrick', beard: '#8a4426', scar: true, cloth: '#3a3666', clothD: '#24224a', trim: '#c8d0f0' },
    iris:    { skin: '#f2d9c8', hair: '#f4f0ff', hairD: '#c8c0e8', hairL: '#ffffff', eye: '#8fd8ff', lips: '#d88a8a', brow: '#c8c0e8', jaw: 0.9, chin: 0.9, eyeS: 1.22, style: 'iris', cloth: '#3a4a9a', clothD: '#24306a', trim: '#dfe6ff' },
    thane:   { skin: '#8a5a3c', hair: '#9a9a9a', hairD: '#6a6a6a', hairL: '#cfcfcf', eye: '#3a2a1a', lips: '#6a3a2a', brow: '#cfcfcf', jaw: 1.0, chin: 1.0, eyeS: 0.9, style: 'thane', glasses: '#e8c070', age: 0.5, cloth: '#6a2a3a', clothD: '#4a1a26', trim: '#e8c070' },
    mirelle: { skin: '#e8c8a8', hair: '#d8d4e0', hairD: '#a8a4b8', hairL: '#f4f2fa', eye: '#3a2a1a', lips: '#b07a6a', brow: '#a8a4b8', jaw: 0.95, chin: 0.95, eyeS: 0.82, style: 'mirelle', age: 1, cloth: '#5a4a7a', clothD: '#3e345a', trim: '#f4f0e0' },
    nessa:   { skin: '#f0d4c0', hair: '#2a1a14', hairD: '#140c08', hairL: '#5a3a2a', eye: '#5a6a7a', lips: '#b06a62', brow: '#2a1a14', jaw: 0.92, chin: 1.02, eyeS: 0.98, browTilt: -2, style: 'nessa', cloth: '#5a5a6a', clothD: '#3a3a48', trim: '#8a8a9a' },
    lissa:   { skin: '#f6dcc6', hair: '#b8864a', hairD: '#8a5a2a', hairL: '#e8c07a', eye: '#6a9a5a', lips: '#d88a80', brow: '#8a5a2a', jaw: 0.88, chin: 0.9, eyeS: 1.2, style: 'lissa', cloth: '#4a7a4a', clothD: '#2f5a2f', trim: '#c8e0a0' },
    corvin:  { skin: '#e8c8a8', hair: '#6a5a4a', hairD: '#4a3e32', hairL: '#8a7a6a', eye: '#3a2a1a', lips: '#a8705a', brow: '#4a3e32', jaw: 1.22, chin: 0.94, eyeS: 0.78, style: 'corvin', glasses: '#c8a050', age: 0.4, cloth: '#5a4a2a', clothD: '#3a3020', trim: '#c8a050' },
    queen:   { skin: '#e8e4f2', hair: '#0c0a16', hairD: '#05040a', hairL: '#3a3458', eye: '#e8e0ff', lips: '#5a3a8a', brow: '#0c0a16', jaw: 0.84, chin: 1.06, eyeS: 0.95, lidHeavy: 1.5, style: 'queen', cloth: '#1a1630', clothD: '#0e0c1c', trim: '#c8b8ff' },
  };
  F.has = id => !!P[id];

  // ---------------------------------------------------------------- one portrait
  F.draw = function (who, variant, bg) {
    const p = P[who], c = document.createElement('canvas'); c.width = N; c.height = N; const g = c.getContext('2d'); g0 = g;
    if (bg) bg(g, N);
    const t = 0, cx = 62, cy = 58, jw = p.jaw, ch = p.chin, blink = variant === 'blink', talk = variant === 'talk';
    // ---- the head's construction, at three-quarters, facing right (toward the words)
    const head = [[58, 18], [42, 24], [33, 40], [34, 58], [40 - (jw - 1) * 8, 72], [50 - (jw - 1) * 6, 82 * ch], [64, 89 * ch], [74, 86 * ch], [82 + (jw - 1) * 4, 76], [86, 62], [87, 46], [84, 30], [74, 20]];
    // hair behind the head
    HAIR[p.style].back(g, p, cel, blob);
    // ---- the neck and shoulders, and what they wear
    cel(g, blob([[52, 74], [70, 76], [72, 98], [52, 98]]), sh(p.skin, 0.9), 20, { ink: sh(p.skin, 0.45) });
    COSTUME[p.style](g, p, cel, blob);
    // ---- the head
    cel(g, blob(head), p.skin, 30, { ink: sh(p.skin, 0.45), inkW: 1.3, shade: 0.22, dark: 0.84, inside: gg => {
      gg.fillStyle = 'rgba(255,120,120,0.18)'; gg.beginPath(); gg.ellipse(56, 68, 7, 4, 0, 0, 6.3); gg.fill(); gg.beginPath(); gg.ellipse(80, 66, 4, 3.4, 0, 0, 6.3); gg.fill();   // colour in the cheeks
      gg.fillStyle = sh(p.skin, 0.84); gg.beginPath(); gg.moveTo(44, 74); gg.quadraticCurveTo(60, 92 * ch, 82, 78); gg.lineTo(82, 90); gg.lineTo(44, 90); gg.fill();     // the shadow the jaw throws
    } });
    // the ear, on the near side
    cel(g, blob([[37, 50], [32, 52], [32, 62], [37, 66], [40, 60]]), sh(p.skin, 0.96), 6, { ink: sh(p.skin, 0.45), inkW: 1.1 });
    g.strokeStyle = sh(p.skin, 0.6); g.lineWidth = 0.9; g.beginPath(); g.moveTo(35, 55); g.quadraticCurveTo(33.5, 59, 36, 62); g.stroke();
    // ---- the face
    const ey = 54, eNear = [57, ey], eFar = [79, ey - 0.6];
    const brow = (x, y, w, tilt, heavy) => { g.strokeStyle = p.brow; g.lineWidth = 2.2 * (heavy || 1); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w, y + 1 + tilt); g.quadraticCurveTo(x, y - 2.6, x + w, y - tilt * 0.4); g.stroke(); };
    brow(eNear[0], ey - 9, 8, (p.browTilt || 0), p.browHeavy); brow(eFar[0], ey - 9.4, 5.2, -(p.browTilt || 0) * 0.6, p.browHeavy);
    const eye = (x, y, w, h) => {
      if (blink) { g.strokeStyle = '#2a1c18'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + h * 0.6, x + w, y - 0.5); g.stroke(); return; }
      const lid = p.lidHeavy || 1;
      g.save(); g.beginPath(); g.moveTo(x - w, y + 0.5); g.quadraticCurveTo(x - w * 0.15, y - h * 1.55, x + w, y - 0.8); g.quadraticCurveTo(x + w * 0.1, y + h * 1.25, x - w, y + 0.5); g.closePath();
      g.fillStyle = '#fbf7ee'; g.fill(); g.clip();
      const ir = h * 0.95, ix = x + w * 0.18;
      g.fillStyle = sh(p.eye, 0.55); g.beginPath(); g.arc(ix, y, ir, 0, 6.3); g.fill();
      g.fillStyle = p.eye; g.beginPath(); g.arc(ix, y + ir * 0.12, ir * 0.8, 0, 6.3); g.fill();
      g.fillStyle = sh(p.eye, 1.5); g.beginPath(); g.ellipse(ix, y + ir * 0.48, ir * 0.55, ir * 0.3, 0, 0, 6.3); g.fill();
      g.fillStyle = '#0e0a18'; g.beginPath(); g.arc(ix + 0.3, y, ir * 0.42, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(40,24,40,0.28)'; g.fillRect(x - w, y - h * 1.3, w * 2, h * 0.38 * lid);
      g.restore();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ix - ir * 0.3, y - ir * 0.35, ir * 0.27, 0, 6.3); g.fill(); g.beginPath(); g.arc(ix + ir * 0.35, y + ir * 0.3, ir * 0.12, 0, 6.3); g.fill();
      g.strokeStyle = '#1e1418'; g.lineWidth = 1.9 * (lid > 1.2 ? 1.15 : 1); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w - 0.5, y + 0.6); g.quadraticCurveTo(x - w * 0.15, y - h * 1.6, x + w + 1.2, y - 1.1); g.stroke();   // the upper lid
      if (!p.beard && !p.age) { g.lineWidth = 1.1; g.beginPath(); g.moveTo(x + w + 0.4, y - 1); g.lineTo(x + w + 2.6, y - 2.8); g.stroke(); }   // a flick of lash
      g.strokeStyle = sh(p.skin, 0.62); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - w * 0.6, y + h * 1.1); g.quadraticCurveTo(x, y + h * 1.45, x + w * 0.7, y + h * 0.9); g.stroke();     // the lower lid
      if (p.age) { g.strokeStyle = sh(p.skin, 0.66); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x + w + 1, y + 1); g.lineTo(x + w + 4, y + 2.4); g.moveTo(x + w + 1, y + 3); g.lineTo(x + w + 3.6, y + 5); g.stroke(); }
    };
    const es = p.eyeS; eye(eNear[0], eNear[1], 6.2 * es, 3.4 * es); eye(eFar[0], eFar[1], 4.3 * es, 3.3 * es);
    // the nose: a line down from the brow, the tip, one nostril
    g.strokeStyle = sh(p.skin, 0.55); g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(71, ey - 2); g.quadraticCurveTo(76, ey + 8, 77, ey + 12); g.stroke();
    g.fillStyle = sh(p.skin, 0.72); g.beginPath(); g.moveTo(72, ey + 15); g.quadraticCurveTo(77, ey + 16, 78, ey + 12.5); g.quadraticCurveTo(74, ey + 13, 72, ey + 15); g.fill();
    // the mouth
    const my = 77 * Math.min(1.02, ch), mx = 68;
    if (talk) { g.fillStyle = '#4a1a20'; g.beginPath(); g.moveTo(mx - 6, my); g.quadraticCurveTo(mx, my + 5, mx + 6, my - 0.5); g.quadraticCurveTo(mx, my - 1.5, mx - 6, my); g.fill(); g.fillStyle = '#f4ece0'; g.fillRect(mx - 3.5, my - 0.6, 7, 1.2); }
    else { g.strokeStyle = sh(p.lips, 0.6); g.lineWidth = 1.3; g.beginPath(); g.moveTo(mx - 6, my); g.quadraticCurveTo(mx, my + 1.4, mx + 6, my - 0.6); g.stroke(); g.fillStyle = p.lips; g.beginPath(); g.moveTo(mx - 4, my + 1); g.quadraticCurveTo(mx, my + 4, mx + 4, my + 0.6); g.quadraticCurveTo(mx, my + 1.6, mx - 4, my + 1); g.fill(); }
    if (p.age) { g.strokeStyle = sh(p.skin, 0.7); g.lineWidth = 0.8; g.beginPath(); g.moveTo(mx + 7, my - 5); g.quadraticCurveTo(mx + 9, my - 1, mx + 7, my + 3); if (p.age > 0.7) { g.moveTo(mx - 9, my - 6); g.quadraticCurveTo(mx - 10, my, mx - 8, my + 4); g.moveTo(50, 44); g.lineTo(66, 43); } g.stroke(); }
    if (p.freckles) { g.fillStyle = p.mortal ? '#c88a6a' : '#ffe9a8'; for (const [fx, fy] of [[52, 64], [56, 66], [60, 63], [64, 66], [74, 63], [78, 65], [82, 62], [58, 69], [76, 68]]) { g.beginPath(); g.arc(fx, fy, 0.8, 0, 6.3); g.fill(); } if (!p.mortal) { g.globalAlpha = 0.18; g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(58, 66, 9, 4, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; } }
    if (p.scar) { g.strokeStyle = '#a85a4a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(81, ey - 15); g.lineTo(79, ey + 4); g.stroke(); }
    if (p.beard) BEARD(g, p, talk);
    if (p.glasses) { g.strokeStyle = p.glasses; g.lineWidth = 1.2; g.beginPath(); g.ellipse(eNear[0] + 1, eNear[1], 8.4, 6.4, 0, 0, 6.3); g.stroke(); g.beginPath(); g.ellipse(eFar[0] + 1, eFar[1], 5.6, 6.2, 0, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(eNear[0] + 9.4, eNear[1] - 1); g.lineTo(eFar[0] - 4.6, eFar[1] - 1); g.moveTo(eNear[0] - 7.4, eNear[1] - 1); g.lineTo(37, 54); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(eNear[0] - 2, eNear[1] - 2, 3, 1.5, -0.5, 0, 6.3); g.fill(); }
    // hair in front
    HAIR[p.style].front(g, p, cel, blob);
    return c;
  };

  // ---------------------------------------------------------------- beards
  function BEARD(g, p, talk) {
    cel(g, blob([[40, 66], [48, 76], [58, 80], [70, 82], [80, 78], [86, 68], [88, 80], [82, 96], [66, 104], [50, 100], [40, 88]]), p.beard, 24, { ink: sh(p.beard, 0.4) });
    cel(g, (ox, oy) => { g.moveTo(56 + ox, 76 + oy); g.quadraticCurveTo(62 + ox, 69 + oy, 70 + ox, 71 + oy); g.quadraticCurveTo(80 + ox, 68 + oy, 86 + ox, 74 + oy); g.quadraticCurveTo(78 + ox, 73 + oy, 70 + ox, 76 + oy); g.quadraticCurveTo(62 + ox, 73 + oy, 56 + ox, 76 + oy); g.closePath(); }, sh(p.beard, 1.1), 6, { ink: sh(p.beard, 0.4), inkW: 1 });   // the moustache
    g.strokeStyle = sh(p.beard, 1.4); g.lineWidth = 0.8; for (const [x0, y0, x1, y1] of [[54, 84, 56, 96], [64, 86, 64, 100], [74, 84, 74, 96], [80, 80, 82, 90]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 2, (y0 + y1) / 2, x1, y1); g.stroke(); }
    if (talk) { g.fillStyle = '#3a1418'; g.beginPath(); g.ellipse(70, 79, 6, 3.4, 0, 0, 6.3); g.fill(); g.fillStyle = '#f4ece0'; g.fillRect(65, 77, 10, 1.4); }
  }

  // ---------------------------------------------------------------- hair, by person: a back mass and a front
  const HAIR = {
    wren: {   // a full copper crown swept back, three locks of fringe over the brow, the braid brought forward over her shoulder
      back(g, p, cel, blob) { cel(g, blob([[56, 10], [32, 18], [22, 42], [26, 70], [36, 80], [44, 60], [50, 30]]), p.hairD, 30, { ink: sh(p.hair, 0.3) }); },
      front(g, p, cel, blob) {
        cel(g, blob([[30, 54], [26, 32], [36, 14], [56, 7], [78, 11], [91, 24], [94, 42], [89, 36], [84, 44], [78, 34], [70, 40], [62, 30], [52, 34], [44, 30], [38, 40], [36, 56]]), p.hair, 30, { ink: sh(p.hair, 0.32), inside: gg => {
          gg.strokeStyle = p.hairL; gg.lineWidth = 1.2; gg.lineCap = 'round';
          for (const [x0, y0, x1, y1, x2, y2] of [[34, 30, 50, 12, 72, 14], [40, 36, 58, 18, 82, 22], [46, 40, 64, 24, 88, 34], [30, 44, 34, 26, 48, 18]]) { gg.beginPath(); gg.moveTo(x0, y0); gg.quadraticCurveTo(x1, y1, x2, y2); gg.stroke(); }
          gg.strokeStyle = 'rgba(255,230,200,0.55)'; gg.lineWidth = 3; gg.beginPath(); gg.moveTo(44, 18); gg.quadraticCurveTo(60, 12, 76, 18); gg.stroke();
        } });
        // the braid, forward over her near shoulder, plaited, tied with gold
        for (let i = 0; i < 6; i++) { const y = 74 + i * 8, x = 36 - i * 0.8, side = i % 2 ? 1 : -1;
          cel(g, (ox, oy) => { g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + side * 7 + ox, y + 4 + oy, x + ox + side * 0.5, y + 9 + oy); g.quadraticCurveTo(x - side * 4 + ox, y + 4 + oy, x + ox, y + oy); g.closePath(); }, i % 2 ? p.hairD : p.hair, 6, { ink: sh(p.hair, 0.3), inkW: 1 }); }
        g.fillStyle = p.trim; g.beginPath(); g.ellipse(31, 122, 4, 2.4, 0, 0, 6.3); g.fill(); g.strokeStyle = sh(p.trim, 0.5); g.lineWidth = 1; g.stroke();
        g.strokeStyle = p.hair; g.lineWidth = 1.4; g.beginPath(); g.moveTo(86, 38); g.quadraticCurveTo(92, 50, 88, 62); g.stroke();   // a loose strand
      },
    },
    caelum: {   // black, swept back off the brow, one lock that will not stay back; a silver circlet with the evening star
      back(g, p, cel, blob) { cel(g, blob([[58, 12], [34, 20], [28, 44], [32, 72], [42, 70], [46, 36]]), p.hairD, 30, { ink: '#000' }); },
      front(g, p, cel, blob) {
        cel(g, blob([[30, 50], [28, 30], [40, 14], [60, 10], [80, 16], [90, 30], [86, 32], [72, 24], [56, 26], [42, 32], [36, 50]]), p.hair, 30, { ink: '#000', inside: gg => { gg.strokeStyle = p.hairL; gg.lineWidth = 1; for (const [x0, y0, x1, y1, x2, y2] of [[34, 34, 46, 18, 72, 16], [40, 30, 58, 18, 84, 24]]) { gg.beginPath(); gg.moveTo(x0, y0); gg.quadraticCurveTo(x1, y1, x2, y2); gg.stroke(); } } });
        cel(g, blob([[82, 22], [90, 30], [92, 44], [88, 52], [86, 40], [80, 30]]), p.hair, 8, { ink: '#000', inkW: 1 });     // the lock
        g.strokeStyle = p.trim; g.lineWidth = 1.8; g.beginPath(); g.moveTo(32, 36); g.quadraticCurveTo(58, 26, 88, 34); g.stroke();
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(70, 23); g.lineTo(72, 28); g.lineTo(77, 29); g.lineTo(72, 31); g.lineTo(70, 36); g.lineTo(68, 31); g.lineTo(63, 29); g.lineTo(68, 28); g.closePath(); g.fill();
      },
    },
    rowan: {   // golden, to the shoulders, in waves; a crown of morning rays
      back(g, p, cel, blob) { cel(g, blob([[58, 12], [32, 18], [20, 46], [24, 84], [36, 96], [46, 80], [44, 40]]), p.hairD, 34, { ink: sh(p.hair, 0.35) }); cel(g, blob([[84, 30], [96, 50], [96, 78], [88, 90], [84, 70], [88, 50]]), p.hairD, 14, { ink: sh(p.hair, 0.35) }); },
      front(g, p, cel, blob) {
        for (let i = 0; i < 11; i++) { const a = -2.6 + i * 0.2, x0 = 60 + Math.cos(a) * 30, y0 = 30 + Math.sin(a) * 22, x1 = 60 + Math.cos(a) * (44 + (i % 2) * 8), y1 = 30 + Math.sin(a) * (34 + (i % 2) * 6); g.strokeStyle = i % 2 ? '#ffd27a' : '#fff6d8'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
        cel(g, blob([[30, 56], [26, 34], [40, 16], [62, 10], [84, 16], [92, 34], [84, 32], [76, 26], [64, 34], [54, 26], [44, 36], [38, 56]]), p.hair, 30, { ink: sh(p.hair, 0.35), inside: gg => { gg.strokeStyle = p.hairL; gg.lineWidth = 1.2; for (const [x0, y0, x1, y1, x2, y2] of [[32, 40, 44, 18, 66, 16], [40, 30, 62, 16, 86, 26]]) { gg.beginPath(); gg.moveTo(x0, y0); gg.quadraticCurveTo(x1, y1, x2, y2); gg.stroke(); } } });
        g.strokeStyle = '#e8c070'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(30, 30); g.quadraticCurveTo(60, 18, 90, 28); g.stroke();
      },
    },
    garrick: {   // cropped close, a heavy brow
      back() { },
      front(g, p, cel, blob) { cel(g, blob([[34, 44], [32, 28], [44, 16], [62, 13], [80, 18], [88, 30], [80, 26], [60, 22], [42, 28], [38, 44]]), p.hair, 24, { ink: sh(p.hair, 0.4) }); },
    },
    iris: {   // a great knot of white hair with brass star-pins, a silver circlet
      back(g, p, cel, blob) { cel(g, (ox, oy) => { g.moveTo(52 + ox, 10 + oy); g.arc(36 + ox, 18 + oy, 22, 0, 6.3); }, p.hairD, 22, { ink: sh(p.hair, 0.5) }); cel(g, (ox, oy) => { g.moveTo(51 + ox, 16 + oy); g.arc(36 + ox, 16 + oy, 15, 0, 6.3); }, p.hair, 15, { ink: sh(p.hair, 0.5) });
        g.strokeStyle = p.hairD; g.lineWidth = 1; g.beginPath(); g.arc(36, 16, 9, 0.5, 4.2); g.stroke(); g.strokeStyle = '#c8a050'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(14, 2); g.lineTo(52, 28); g.moveTo(18, 30); g.lineTo(50, 0); g.stroke(); g.fillStyle = '#fff6d8'; g.fillRect(12, 0, 4, 4); g.fillRect(16, 28, 4, 4); },
      front(g, p, cel, blob) {
        cel(g, blob([[30, 52], [28, 32], [42, 18], [62, 14], [82, 20], [90, 34], [80, 30], [70, 38], [60, 28], [48, 36], [36, 52]]), p.hair, 28, { ink: sh(p.hair, 0.5) });
        g.strokeStyle = p.trim; g.lineWidth = 1.8; g.beginPath(); g.moveTo(32, 32); g.quadraticCurveTo(60, 22, 90, 32); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(66, 25, 2.2, 0, 6.3); g.fill();
        g.strokeStyle = p.hair; g.lineWidth = 1.3; g.beginPath(); g.moveTo(88, 36); g.quadraticCurveTo(94, 48, 90, 58); g.stroke();
      },
    },
    thane: {   // short and grey, receding
      back() { },
      front(g, p, cel, blob) { cel(g, blob([[34, 50], [30, 34], [38, 22], [48, 20], [44, 34], [40, 50]]), p.hair, 12, { ink: sh(p.hair, 0.45) }); cel(g, blob([[50, 18], [64, 14], [80, 18], [86, 26], [70, 22], [56, 22]]), p.hairL, 10, { ink: sh(p.hair, 0.45) }); },
    },
    mirelle: {   // white, pulled into a bun at the back
      back(g, p, cel, blob) { cel(g, (ox, oy) => { g.moveTo(42 + ox, 20 + oy); g.arc(30 + ox, 22 + oy, 12, 0, 6.3); }, p.hairD, 12, { ink: sh(p.hair, 0.45) }); },
      front(g, p, cel, blob) { cel(g, blob([[30, 50], [28, 30], [42, 16], [62, 12], [82, 18], [90, 32], [80, 26], [62, 22], [44, 28], [36, 50]]), p.hair, 28, { ink: sh(p.hair, 0.45), inside: gg => { gg.strokeStyle = p.hairD; gg.lineWidth = 0.9; for (let i = 0; i < 4; i++) { gg.beginPath(); gg.moveTo(36 + i * 4, 44 - i * 4); gg.quadraticCurveTo(50 + i * 6, 16, 78 + i * 2, 20 + i); gg.stroke(); } } }); },
    },
    nessa: {   // dark, straight, long, parted, a braid at the back
      back(g, p, cel, blob) { cel(g, blob([[56, 10], [30, 18], [22, 50], [24, 100], [40, 104], [44, 60], [48, 30]]), p.hairD, 34, { ink: '#000' }); },
      front(g, p, cel, blob) { cel(g, blob([[30, 58], [26, 32], [40, 14], [62, 10], [84, 16], [92, 32], [94, 60], [88, 64], [86, 40], [74, 24], [60, 18], [46, 26], [38, 44], [36, 64]]), p.hair, 30, { ink: '#000', inside: gg => { gg.strokeStyle = p.hairL; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(60, 12); gg.quadraticCurveTo(52, 20, 40, 40); gg.moveTo(64, 12); gg.quadraticCurveTo(78, 20, 88, 44); gg.stroke(); } }); },
    },
    lissa: {   // honey-brown, long and wavy, a flower over her ear
      back(g, p, cel, blob) { cel(g, blob([[56, 10], [30, 18], [20, 50], [22, 100], [36, 110], [46, 70], [46, 30]]), p.hairD, 34, { ink: sh(p.hair, 0.35) }); cel(g, blob([[86, 30], [98, 54], [98, 92], [90, 100], [86, 72], [90, 50]]), p.hairD, 14, { ink: sh(p.hair, 0.35) }); },
      front(g, p, cel, blob) {
        cel(g, blob([[30, 56], [26, 32], [42, 14], [62, 10], [82, 16], [92, 32], [86, 34], [80, 28], [72, 38], [64, 28], [54, 36], [44, 30], [38, 56]]), p.hair, 30, { ink: sh(p.hair, 0.35), inside: gg => { gg.strokeStyle = p.hairL; gg.lineWidth = 1.2; gg.beginPath(); gg.moveTo(34, 36); gg.quadraticCurveTo(48, 14, 74, 16); gg.stroke(); } });
        for (let i = 0; i < 5; i++) { const a = i * 1.256; g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(36 + Math.cos(a) * 3.4, 44 + Math.sin(a) * 3.4, 2.8, 1.8, a, 0, 6.3); g.fill(); g.strokeStyle = '#c8a050'; g.lineWidth = 0.6; g.stroke(); } g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(36, 44, 1.8, 0, 6.3); g.fill();
      },
    },
    corvin: {   // thin on top, a fringe of grey-brown round the back
      back(g, p, cel, blob) { cel(g, blob([[30, 40], [28, 60], [36, 70], [40, 50]]), p.hairD, 10, { ink: sh(p.hair, 0.45) }); },
      front(g, p, cel, blob) { cel(g, blob([[32, 52], [30, 38], [36, 30], [42, 36], [40, 52]]), p.hair, 10, { ink: sh(p.hair, 0.45) }); g.strokeStyle = p.hair; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(46 + i * 7, 22); g.quadraticCurveTo(54 + i * 7, 16, 62 + i * 7, 20); g.stroke(); } },
    },
    queen: {   // black, straight, falling past the shoulders; a crown of black glass
      back(g, p, cel, blob) { cel(g, blob([[58, 10], [30, 18], [20, 56], [18, 128], [104, 128], [98, 60], [90, 26]]), p.hairD, 44, { ink: '#000' }); },
      front(g, p, cel, blob) {
        for (let i = 0; i < 7; i++) { const x = 38 + i * 8, h = 12 + (i % 2) * 8; g.fillStyle = '#1a1626'; g.beginPath(); g.moveTo(x - 3, 22); g.lineTo(x, 22 - h); g.lineTo(x + 3, 22); g.fill(); g.strokeStyle = '#c8b8ff'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - 2.5, 22); g.lineTo(x, 22 - h); g.stroke(); }
        cel(g, blob([[30, 64], [26, 34], [40, 16], [62, 12], [84, 18], [92, 36], [94, 70], [86, 70], [84, 40], [70, 26], [54, 26], [42, 36], [38, 66]]), p.hair, 30, { ink: '#000', inside: gg => { gg.strokeStyle = p.hairL; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(62, 14); gg.quadraticCurveTo(46, 24, 34, 60); gg.moveTo(66, 14); gg.quadraticCurveTo(84, 26, 90, 64); gg.stroke(); } });
        g.strokeStyle = '#2a2444'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(32, 26); g.quadraticCurveTo(60, 16, 90, 26); g.stroke();
      },
    },
  };

  // ---------------------------------------------------------------- what they wear, at the shoulders
  const COSTUME = {
    wren(g, p, cel, blob) {
      cel(g, blob([[18, 128], [20, 104], [36, 92], [52, 90], [72, 90], [88, 94], [104, 106], [108, 128]]), p.cloth, 40, { ink: sh(p.cloth, 0.35) });
      g.strokeStyle = sh(p.cloth, 0.55); g.lineWidth = 1.1; g.beginPath(); g.moveTo(62, 100); g.lineTo(62, 128); g.stroke();
      if (!p.mortal) { cel(g, blob([[22, 108], [28, 96], [40, 94], [46, 104], [36, 112]]), '#8f96c0', 10, { ink: '#3a3e60' }); g.fillStyle = '#dfe4f8'; g.fillRect(30, 98, 8, 2); }   // the star-steel at her shoulder
      cel(g, blob([[40, 88], [52, 84], [74, 84], [86, 90], [76, 98], [62, 100], [46, 96]]), p.trim, 16, { ink: sh(p.trim, 0.45) });   // the scarf at her throat
      g.strokeStyle = '#5a3e2a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(40, 98); g.lineTo(96, 128); g.stroke(); g.strokeStyle = '#8a5a3c'; g.lineWidth = 1; g.beginPath(); g.moveTo(41, 96.5); g.lineTo(97, 126.5); g.stroke();
    },
    caelum(g, p, cel, blob) {
      cel(g, blob([[10, 128], [12, 100], [30, 90], [50, 92], [56, 128]]), '#0e0b22', 30, { ink: '#000', inside: gg => { for (let i = 0; i < 16; i++) { gg.fillStyle = i % 3 ? '#c8b8ff' : '#fff6d8'; gg.fillRect(14 + (i * 13) % 40, 96 + (i * 7) % 30, 1.6, 1.6); } } });   // the mantle on his far shoulder, with stars in it
      cel(g, blob([[30, 128], [34, 102], [48, 92], [76, 92], [94, 100], [104, 128]]), p.cloth, 40, { ink: '#000' });
      cel(g, blob([[46, 98], [44, 80], [54, 76], [70, 76], [80, 80], [78, 98], [62, 102]]), p.cloth, 18, { ink: '#000' });   // the high collar
      g.strokeStyle = p.trim; g.lineWidth = 1.2; g.beginPath(); g.moveTo(44, 80); g.quadraticCurveTo(62, 74, 80, 80); g.moveTo(62, 102); g.lineTo(64, 128); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = p.trim; g.fillRect(61, 108 + i * 7, 5, 2); }
      g.fillStyle = p.trim; g.beginPath(); g.arc(38, 96, 3.6, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.fillRect(36.5, 94.5, 1.6, 1.6);
    },
    rowan(g, p, cel, blob) {
      cel(g, blob([[14, 128], [18, 102], [38, 92], [86, 92], [106, 102], [110, 128]]), '#a8742c', 40, { ink: sh('#a8742c', 0.35) });
      cel(g, blob([[30, 128], [34, 100], [50, 92], [76, 92], [92, 100], [96, 128]]), p.cloth, 34, { ink: sh(p.cloth, 0.35) });
      g.strokeStyle = p.trim; g.lineWidth = 2.4; g.beginPath(); g.moveTo(50, 94); g.quadraticCurveTo(63, 108, 76, 94); g.moveTo(63, 106); g.lineTo(63, 128); g.stroke();
      cel(g, blob([[26, 106], [32, 94], [46, 92], [48, 104], [38, 112]]), '#e8c070', 10, { ink: '#7a5222' });
    },
    garrick(g, p, cel, blob) {
      for (let i = 0; i < 7; i++) cel(g, (ox, oy) => { g.moveTo(34 + i * 9 + 7 + ox, 92 + oy); g.arc(34 + i * 9 + ox, 92 + (i % 2) * 2 + oy, 7, 0, 6.3); }, i % 2 ? '#5a4634' : '#6e5842', 7, { ink: '#2a1e14', inkW: 1 });   // fur
      cel(g, blob([[8, 128], [10, 104], [28, 96], [96, 96], [114, 104], [118, 128]]), '#8f96c0', 46, { ink: '#3a3e60', inside: gg => { gg.strokeStyle = '#555a86'; gg.lineWidth = 1.2; gg.beginPath(); gg.moveTo(20, 114); gg.quadraticCurveTo(62, 108, 106, 114); gg.stroke(); gg.fillStyle = '#ffd27a'; gg.fillRect(60, 112, 5, 14); gg.fillRect(55, 117, 15, 5); } });
      cel(g, blob([[4, 112], [10, 96], [30, 92], [36, 104], [22, 116]]), '#8f96c0', 14, { ink: '#3a3e60' }); cel(g, blob([[122, 112], [116, 96], [96, 92], [90, 104], [104, 116]]), '#7a80aa', 14, { ink: '#3a3e60' });
    },
    iris(g, p, cel, blob) {
      cel(g, blob([[22, 128], [26, 104], [40, 94], [84, 94], [98, 104], [102, 128]]), p.cloth, 40, { ink: sh(p.cloth, 0.35), inside: gg => { for (let i = 0; i < 9; i++) { gg.fillStyle = '#fff6d8'; gg.fillRect(30 + (i * 17) % 64, 106 + (i * 7) % 20, 1.6, 1.6); } } });
      cel(g, blob([[40, 96], [50, 88], [76, 88], [88, 96], [74, 104], [62, 100], [50, 104]]), p.trim, 14, { ink: sh(p.trim, 0.5) });
    },
    thane(g, p, cel, blob) {
      cel(g, blob([[18, 128], [22, 102], [40, 92], [84, 92], [102, 102], [106, 128]]), p.cloth, 40, { ink: sh(p.cloth, 0.35) });
      g.strokeStyle = p.trim; g.lineWidth = 2; g.beginPath(); g.moveTo(52, 94); g.lineTo(58, 128); g.moveTo(74, 94); g.lineTo(68, 128); g.stroke();
    },
    mirelle(g, p, cel, blob) {
      cel(g, blob([[18, 128], [22, 100], [42, 90], [82, 90], [102, 100], [106, 128]]), p.cloth, 40, { ink: sh(p.cloth, 0.35) });
      cel(g, blob([[30, 104], [44, 92], [80, 92], [94, 104], [62, 116]]), p.clothD, 22, { ink: sh(p.cloth, 0.3) });   // a shawl
    },
    nessa(g, p, cel, blob) {
      cel(g, blob([[20, 128], [24, 102], [42, 92], [82, 92], [100, 102], [104, 128]]), p.cloth, 40, { ink: sh(p.cloth, 0.35) });
      g.strokeStyle = p.trim; g.lineWidth = 1.4; g.beginPath(); g.moveTo(48, 94); g.quadraticCurveTo(62, 104, 76, 94); g.stroke();
    },
    lissa(g, p, cel, blob) {
      cel(g, blob([[24, 128], [28, 104], [44, 94], [80, 94], [96, 104], [100, 128]]), p.cloth, 36, { ink: sh(p.cloth, 0.35) });
      g.strokeStyle = p.trim; g.lineWidth = 1.4; g.beginPath(); g.moveTo(48, 96); g.quadraticCurveTo(62, 106, 76, 96); g.stroke();
    },
    corvin(g, p, cel, blob) {
      cel(g, blob([[12, 128], [14, 102], [36, 92], [88, 92], [110, 102], [114, 128]]), p.cloth, 44, { ink: sh(p.cloth, 0.35) });
      g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(52, 94); g.lineTo(62, 112); g.lineTo(72, 94); g.fill(); g.strokeStyle = p.trim; g.lineWidth = 1.2; g.beginPath(); g.moveTo(40, 120); g.lineTo(84, 120); g.stroke();
    },
    queen(g, p, cel, blob) {
      cel(g, blob([[26, 128], [30, 100], [46, 90], [78, 90], [94, 100], [98, 128]]), p.cloth, 36, { ink: '#000' });
      g.strokeStyle = p.trim; g.lineWidth = 1.2; g.beginPath(); g.moveTo(46, 92); g.quadraticCurveTo(62, 112, 78, 92); g.stroke();
    },
  };
  COSTUME.caelum = COSTUME.caelum; COSTUME.garrick = COSTUME.garrick;
  for (const id in P) if (!COSTUME[P[id].style]) COSTUME[P[id].style] = COSTUME.nessa;
})(window.SH = window.SH || {});
