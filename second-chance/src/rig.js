'use strict';
/* SECOND CHANCE - rig: low-poly people built from parts, skinned to a skeleton, with ink shells and drawn faces. */
(function () {
  const G = SC.gfx;

  const SPECS = SC.SPECS = {
    hero: { h: 1, b: 1, face: 'hero', hair: 'hero', coat: true, scarf: true, glowHand: true,
      pal: { skin: 0xe8b48a, top: 0xc9a063, trim: 0x7a5a2c, shirt: 0xece6d6, tie: 0x8a1f24, pants: 0x1f2233, boots: 0x101018, hair: 0x15151f, streak: 0xf6f2e6, glove: 0x23232e, wrap: 0xece6d6 } },
    hollow: { h: 0.98, b: 1.02, face: 'mask', hood: true,
      pal: { skin: 0xe9e6da, top: 0x56608a, trim: 0x343b5c, shirt: 0x343b5c, tie: 0x343b5c, pants: 0x2b2f47, boots: 0x14141d, hair: 0x343b5c, glove: 0xe9e6da, wrap: 0x56608a } },
    knifer: { h: 0.95, b: 0.9, face: 'maskK', hood: true, weapon: 'knife',
      pal: { skin: 0xe9e6da, top: 0x9c2f3f, trim: 0x5c1a26, shirt: 0x5c1a26, tie: 0x5c1a26, pants: 0x23202c, boots: 0x14141d, hair: 0x5c1a26, glove: 0x14141d, wrap: 0x9c2f3f } },
    bruiser: { h: 1.24, b: 1.5, face: 'maskB', hair: 'bald', weapon: 'pipe', apron: true,
      pal: { skin: 0xe9e6da, top: 0x3f6b55, trim: 0x244234, shirt: 0xb9a57a, tie: 0xb9a57a, pants: 0x2a2c33, boots: 0x14141d, hair: 0xe9e6da, glove: 0xb9a57a, wrap: 0xe9e6da } },
    boss: { h: 1.14, b: 1.08, face: 'skull', hat: 'brim', coat: true, weapon: 'hook',
      pal: { skin: 0xd9c9b0, top: 0xefe9da, trim: 0x15151f, shirt: 0x15151f, tie: 0xb3202a, pants: 0x15151f, boots: 0x0c0c12, hair: 0x15151f, glove: 0xb3202a, wrap: 0xefe9da } },
    caller: { h: 0.97, b: 0.92, face: 'maskC', hood: true, weapon: 'lantern', coat: true,
      pal: { skin: 0xe9e6da, top: 0x5b3f78, trim: 0x2f2244, shirt: 0x2f2244, tie: 0xffb52e, pants: 0x23202c, boots: 0x14141d, hair: 0x2f2244, glove: 0x14141d, wrap: 0x5b3f78 } },
    mercy: { h: 1.2, b: 0.9, face: 'veil', veil: true, robe: true,
      pal: { skin: 0xd9c9b0, top: 0x15151f, trim: 0xefe9da, shirt: 0xefe9da, tie: 0xb3202a, pants: 0x15151f, boots: 0x0c0c12, hair: 0x15151f, glove: 0x15151f, wrap: 0x15151f } },
    ruth: { h: 0.93, b: 0.86, face: 'ruth', hair: 'bun', robe: true,
      pal: { skin: 0xc99a74, top: 0x6f8fb0, trim: 0x3c5078, shirt: 0xece6d6, tie: 0x6f8fb0, pants: 0x3c5078, boots: 0x23232e, hair: 0x2a1e18, glove: 0xc99a74, wrap: 0x6f8fb0 } },
    nell: { h: 0.94, b: 0.86, face: 'nell', hair: 'bob', headset: true,
      pal: { skin: 0xe8b48a, top: 0x6f8f5a, trim: 0x3f5a34, shirt: 0xece6d6, tie: 0x6f8f5a, pants: 0x2a2c33, boots: 0x15151f, hair: 0xc2452e, glove: 0xe8b48a, wrap: 0x6f8f5a } },
    otis: { h: 1.03, b: 1.18, face: 'otis', hair: 'bald', apron: true, bowtie: true,
      pal: { skin: 0x8a5a3c, top: 0xece6d6, trim: 0x2f3f62, shirt: 0x2f3f62, tie: 0x8a1f24, pants: 0x23232e, boots: 0x15151f, hair: 0x15151f, glove: 0x8a5a3c, wrap: 0xece6d6 } },
    mags: { h: 0.86, b: 0.98, face: 'mags', hair: 'bun',
      pal: { skin: 0xd9a37c, top: 0x8a6a9a, trim: 0x5c4470, shirt: 0xece6d6, tie: 0x8a6a9a, pants: 0x3a3f5c, boots: 0x23232e, hair: 0xc9cbd6, glove: 0xd9a37c, wrap: 0x8a6a9a } },
    josie: { h: 0.95, b: 0.86, face: 'josie', hair: 'long', coat: true,
      pal: { skin: 0xe8b48a, top: 0x8a1f24, trim: 0x5c1a26, shirt: 0x15151f, tie: 0x15151f, pants: 0x15151f, boots: 0x0c0c12, hair: 0x15151f, streak: 0xf6f2e6, glove: 0x15151f, wrap: 0x8a1f24 } },
    clerk: { h: 1.06, b: 0.84, face: 'clerk', hat: 'bowler', hair: 'bald', book: true,
      pal: { skin: 0xc9cbd6, top: 0x6f7690, trim: 0x474c62, shirt: 0xe9e6da, tie: 0x15151f, pants: 0x474c62, boots: 0x101018, hair: 0x15151f, glove: 0xe9e6da, wrap: 0x6f7690 } }
  };

  // the runner: a quick, light Hollow in a rust hood, hands empty but for a key
  SPECS.runner = Object.assign({}, SPECS.knifer, { weapon: null, h: 0.93, pal: Object.assign({}, SPECS.knifer.pal, { top: 0xb5613a, trim: 0x6a3418, wrap: 0xb5613a, shirt: 0x6a3418, tie: 0x6a3418, hair: 0x6a3418 }) });
  /* Part Two: the people of Canal Street, and the chapel's men */
  const civ = (base, o, pal) => Object.assign({}, SPECS[base], { civ: true }, o, { pal: Object.assign({}, SPECS[base].pal, pal) });
  SPECS.usher = civ('clerk', { face: 'gen:d8c8b4:stern', h: 1.04, b: 1.06, hat: null, book: false, robe: true, weapon: 'lantern', civ: false },
    { skin: 0xd8c8b4, top: 0x3a3a42, trim: 0x1c1c22, shirt: 0xe9e6da, tie: 0x1c1c22, pants: 0x2a2a30, wrap: 0x3a3a42, glove: 0x1c1c22 });
  SPECS.cole = civ('otis', { face: 'gen:c48d68:stern', h: 1.06, robe: true, apron: false, bowtie: false }, { top: 0x3a3a42, trim: 0x1c1c22, shirt: 0xe9e6da, tie: 0x1c1c22, wrap: 0x3a3a42 });
  SPECS.almoner = civ('clerk', { face: 'gen:e0d0bc:old', h: 1.0, hat: null, book: true, robe: true }, { skin: 0xd8c8b4, top: 0x15151f, trim: 0xe9e6da, shirt: 0xe9e6da, wrap: 0x15151f, hair: 0xc9cbd6 });
  SPECS.tommy = civ('hero', { face: 'gen:e0ae88:young:3a2a1e', h: 0.97, b: 0.9, coat: false, scarf: false, glowHand: false }, { top: 0x6f6a5c, trim: 0x4a4638, shirt: 0xd9d2bf, tie: 0x4a4638, pants: 0x2f3038, streak: 0x3a2a1e, hair: 0x3a2a1e, glove: 0xe8b48a, wrap: 0x6f6a5c });
  SPECS.rosa = civ('mags', { face: 'gen:d6a983:woman:6a5a50', h: 0.88, hair: 'long' }, { skin: 0xd6a983, top: 0x4a3f58, trim: 0x2e2638, hair: 0x6a5a50, wrap: 0x4a3f58 });   // dark hair worn long, going grey: not Mags
  SPECS.ida = civ('nell', { face: 'gen:dcae8a:glass:5a5650', h: 0.9, b: 0.98, hair: 'bun', headset: false }, { skin: 0xdcae8a, top: 0x5a4a3a, trim: 0x2e261e, hair: 0x5a5650, wrap: 0x5a4a3a, tie: 0x8a1f24 });
  SPECS.vendor = civ('otis', { face: 'gen:c48d68:mous:2a2420', h: 1.0 }, { skin: 0xc48d68, top: 0xd9d2bf, trim: 0x3a3f4c, shirt: 0x3a3f4c, tie: 0x3a3f4c, hair: 0x2a2420 });
  SPECS.hask = civ('otis', { face: 'gen:d09a74:beard:8d8a84', h: 1.02, b: 1.08, apron: false, bowtie: false }, { skin: 0xd09a74, top: 0x3c4a3a, trim: 0x232c22, shirt: 0xb9a57a, tie: 0x232c22, hair: 0x8d8a84, wrap: 0x3c4a3a });
  /* Sunday: the bridge man, the waitress, Hask's boy, Rosa's Abe, and the grey men who work for Mr. Tally */
  SPECS.pruitt = civ('otis', { face: 'gen:d6a07c:mous:5a4632', h: 1.0, b: 1.12, apron: false, bowtie: false, hat: 'brim' }, { skin: 0xd6a07c, top: 0x2f3a4a, trim: 0x1c232e, shirt: 0x8a8a7a, tie: 0x1c232e, hair: 0x5a4632, wrap: 0x2f3a4a });
  SPECS.dot = civ('nell', { face: 'gen:e4b896:woman:c8a060', h: 0.92, headset: false, hair: 'bun', apron: true }, { skin: 0xe4b896, top: 0x7a8a8a, trim: 0x4a5656, shirt: 0xece6d6, tie: 0xece6d6, hair: 0xc8a060, wrap: 0xece6d6 });
  SPECS.davey = civ('hero', { face: 'gen:d09a74:young:6a5a48', h: 1.0, b: 0.92, coat: false, scarf: false, glowHand: false }, { skin: 0xd09a74, top: 0x4a4638, trim: 0x2e2a22, shirt: 0xb9a57a, tie: 0x2e2a22, pants: 0x2a2c33, streak: 0x6a5a48, hair: 0x6a5a48, glove: 0xd09a74, wrap: 0x4a4638 });
  SPECS.abe = civ('clerk', { face: 'gen:d9c2a4:old:c9c6bc', h: 0.98, hat: 'brim', book: false }, { skin: 0xd9c2a4, top: 0x4a4440, trim: 0x2a2624, shirt: 0xd9d2bf, tie: 0x3a2a24, pants: 0x2a2c33, hair: 0x7a7a80, wrap: 0x4a4440 });
  SPECS.pickpocket = civ('hero', { face: 'gen:d8a47e:young:2a2420', h: 0.9, b: 0.86, coat: false, scarf: false, glowHand: false, hat: 'brim' }, { skin: 0xd8a47e, top: 0x5a4632, trim: 0x3a2a1e, shirt: 0xb9a57a, tie: 0x3a2a1e, pants: 0x2f3038, streak: 0x2a2420, hair: 0x2a2420, glove: 0xd8a47e, wrap: 0x5a4632 });
  SPECS.adjuster = civ('clerk', { face: 'gen:c9cbd6:stern', h: 1.08, b: 0.9, book: false }, { skin: 0xc9cbd6, top: 0x5a5e6a, trim: 0x3a3e4a, shirt: 0xd8d8d8, tie: 0x15151f, pants: 0x3a3e4a, hair: 0x15151f, glove: 0xd8d8d8, wrap: 0x5a5e6a });
  // Monday: the grey men who collect for whoever Mr. Tally works for. A bowler, a long grey coat, a face like a receipt
  SPECS.grey = civ('clerk', { face: 'gen:c9cbd6:stern', h: 1.05, b: 0.92, hat: 'bowler', book: false, coat: true, civ: false }, { skin: 0xc9cbd6, top: 0x6a6e78, trim: 0x3a3e4a, shirt: 0xd8d8d8, tie: 0x15151f, pants: 0x3a3e4a, hair: 0x15151f, glove: 0x15151f, wrap: 0x6a6e78, boots: 0x101018 });
  // Mrs. Calder, who holds the pen: old the way a cathedral is old. Black silk, a white collar, hair the colour of ash
  SPECS.holloway = civ('ruth', { face: 'gen:e4d8c8:woman:d0d0d0', h: 1.02, b: 0.84, hair: 'bun', robe: true, civ: true }, { skin: 0xe4d8c8, top: 0x121016, trim: 0xefe9da, shirt: 0xefe9da, tie: 0x121016, pants: 0x121016, boots: 0x0c0a10, hair: 0xd0d0d0, glove: 0xe4d8c8, wrap: 0x121016 });
  // the crowd: six looks, mixed and matched
  [['otis', 0x8a5a3c, 0x46505c, 0x2a2c33, 'gen:8a5a3c:mous:1a120c'], ['clerk', 0xd9c2a4, 0x5a4a3a, 0x23232e, 'gen:d9c2a4:old:c9c6bc'], ['hero', 0xe0ae88, 0x3a4250, 0x2a2420, 'gen:e0ae88:beard:2a2420'], ['mags', 0xcf9d78, 0x6a4a4a, 0x8d8a84, 'gen:cf9d78:woman:8d8a84'], ['ruth', 0x9a6a4c, 0x4a5a4a, 0x2a1e18, 'gen:9a6a4c:woman:2a1e18'], ['nell', 0xe8b48a, 0x3a3a52, 0x6a4a2a, 'gen:e8b48a:young:6a4a2a']]
    .forEach((c, i) => { SPECS['civ' + i] = civ(c[0], { face: c[4], coat: c[0] !== 'mags' && c[0] !== 'ruth', scarf: false, glowHand: false, hat: i % 2 ? 'brim' : null, headset: false, book: false, apron: false, bowtie: false },
      { skin: c[1], top: c[2], trim: 0x1c1e24, shirt: 0xb9b2a2, tie: 0x2a2c33, pants: 0x23242b, hair: c[3], streak: c[3], glove: c[1], wrap: c[2] }); });
  function tbox(w, h, d, top, bot, hs) {
    const g = new THREE.BoxGeometry(w, h, d, 1, hs || 1, 1), p = g.attributes.position;
    top = top === undefined ? 1 : top; bot = bot === undefined ? 1 : bot;
    for (let i = 0; i < p.count; i++) { const k = SC.lerp(bot, top, p.getY(i) / h + 0.5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    g.computeVertexNormals(); return g;
  }
  function limb(rt, rb, h) { const g = new THREE.CylinderGeometry(rt, rb, h, 7); return g; }

  /* ---------- faces ---------- */
  const hex = c => '#' + ('000000' + c.toString(16)).slice(-6);
  function drawFace(g, kind, expr, glow, blink) {
    const S = 128, ink = '#07070d';
    const sc = g.canvas.width / S; g.setTransform(sc, 0, 0, sc, 0, 0); g.lineCap = 'round'; g.lineJoin = 'round';   // drawn on a 128 grid, at whatever size the canvas is
    const eye = (x, y, w, h, iris, lid) => {
      g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, w + 3, h + 3, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y + 1, w, h, 0, 0, 7); g.fill();
      g.fillStyle = iris; g.beginPath(); g.arc(x, y + 1, Math.min(h + 1, 6), 0, 7); g.fill();
      g.fillStyle = ink; g.beginPath(); g.arc(x, y + 1, 2.4, 0, 7); g.fill();
      if (h > 2) { g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(x - 2.4, y - 1, 1.7, 0, 7); g.fill(); }   // a catchlight: the eye is wet, and alive
      g.fillStyle = ink; g.fillRect(x - w - 4, y - h - 4, (w + 4) * 2, h * lid + 3);
    };
    const stroke = (pts, w, col) => { g.strokeStyle = col || ink; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
    if (kind.slice(0, 4) === 'gen:') {
      // the people of Part Two: one face, drawn to order. gen:<skin>:<look>[:<hair>]  looks: stern young old mous beard woman glass
      const q = kind.split(':'), skin = '#' + q[1], st = q[2], hair = '#' + (q[3] || '2a2420'), shut = expr === 'shut' || expr === 'dead' || blink, woman = st === 'woman';
      g.fillStyle = skin; g.fillRect(0, 0, S, S);
      g.fillStyle = 'rgba(50,25,15,0.24)'; g.beginPath(); g.moveTo(0, 40); g.lineTo(28, 64); g.lineTo(26, 128); g.lineTo(0, 128); g.fill();
      if (woman) { g.fillStyle = hair; g.beginPath(); g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, 36); g.quadraticCurveTo(92, 30, 60, 40); g.lineTo(0, 46); g.fill(); }
      else if (st !== 'old' && st !== 'stern') { g.fillStyle = hair; g.fillRect(0, 0, S, st === 'young' ? 26 : 18); }
      if (st === 'stern' || st === 'old') { g.fillStyle = 'rgba(30,15,10,0.22)'; [42, 86].forEach(x => { g.beginPath(); g.ellipse(x, 62, 17, 11, 0, 0, 7); g.fill(); }); g.fillRect(18, 74, 8, 30); g.fillRect(102, 74, 8, 30); }
      const ew = st === 'young' || woman ? 10 : st === 'stern' ? 8 : 9, eh0 = st === 'young' || woman ? 6 : st === 'stern' ? 3.6 : 4.8, iris = st === 'stern' ? '#2a2420' : '#3b2a20';
      // the eyes follow the line: wide with shock, hooded with anger, heavy with hurt, one narrowed for a smirk
      const eh = eh0 * (expr === 'shock' ? 1.45 : expr === 'angry' ? 0.95 : 1), lidOf = side => expr === 'angry' ? 0.45 : expr === 'hurt' ? 0.55 : expr === 'smirk' && side > 0 ? 0.4 : st === 'old' ? 0.3 : 0.12;
      g.fillStyle = 'rgba(40,20,15,0.16)'; [42, 86].forEach(x => { g.beginPath(); g.ellipse(x, 69, ew + 2, 3.5, 0, 0, 7); g.fill(); });   // the shadow under each eye
      [[42, -1], [86, 1]].forEach(a => {
        if (shut) { stroke([a[0] - 10, 62, a[0] + 10, 62], 3); return; }
        g.fillStyle = ink; g.beginPath(); g.ellipse(a[0], 61, ew + 2.5, eh + 2.5, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(a[0], 62, ew, eh, 0, 0, 7); g.fill();
        g.fillStyle = iris; g.beginPath(); g.arc(a[0], 62, Math.min(eh + 0.8, 5), 0, 7); g.fill();
        g.fillStyle = ink; g.beginPath(); g.arc(a[0], 62, Math.min(eh * 0.45, 2.2), 0, 7); g.fill();
        if (eh > 2.5) { g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(a[0] - 1.8, 60.6, 1.4, 0, 7); g.fill(); }
        const lid = lidOf(a[1]); if (lid > 0) { const top = 62 - eh - 3, h = (eh * 2 + 3) * lid; g.fillStyle = skin; g.fillRect(a[0] - ew - 4, top - 1, (ew + 4) * 2, h + 1); stroke([a[0] - ew - 1, top + h, a[0] + ew + 1, top + h], 2.6); }
        if (woman) stroke([a[0] + 10 * a[1], 56, a[0] + 15 * a[1], 52], 2.2);
      });
      const bc = st === 'old' ? '#d8d4ca' : st === 'woman' ? hair : ink, bw = st === 'stern' ? 7 : st === 'old' ? 4 : woman ? 3 : 5.5, ang = expr === 'angry' ? 6 : expr === 'hurt' ? -5 : st === 'stern' ? 3 : 0, lift = expr === 'shock' ? -5 : 0;
      stroke([28, 47 + lift - ang * 0.3, 54, 50 + lift + ang], bw, bc); stroke([100, 47 + lift - ang * 0.3, 74, 50 + lift + ang], bw, bc);
      stroke([64, 62, 60, 82, 67, 84], 2.6);
      if (st === 'old') { stroke([24, 70, 30, 76], 1.6); stroke([104, 70, 98, 76], 1.6); stroke([40, 92, 36, 104], 1.6); stroke([88, 92, 92, 104], 1.6); stroke([30, 34, 98, 34], 1.4); stroke([36, 28, 92, 28], 1.2); }
      if (st === 'mous') { g.fillStyle = hair; g.beginPath(); g.moveTo(42, 96); g.quadraticCurveTo(64, 86, 86, 96); g.quadraticCurveTo(88, 102, 78, 100); g.quadraticCurveTo(64, 94, 50, 100); g.quadraticCurveTo(40, 102, 42, 96); g.fill(); }
      if (st === 'beard') { g.fillStyle = hair; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(22, 80); g.quadraticCurveTo(30, 128, 64, 128); g.quadraticCurveTo(98, 128, 106, 80); g.lineTo(96, 84); g.quadraticCurveTo(64, 96, 32, 84); g.fill(); g.globalAlpha = 1; }
      if (st === 'glass') { g.strokeStyle = ink; g.lineWidth = 3; [42, 86].forEach(x => { g.beginPath(); g.ellipse(x, 62, 15, 11, 0, 0, 7); g.stroke(); }); stroke([57, 60, 71, 60], 3); }
      g.fillStyle = 'rgba(60,25,18,0.22)'; g.beginPath(); g.ellipse(64, 112, 11, 3.2, 0, 0, 7); g.fill();   // under the lower lip
      g.fillStyle = ink;
      if (expr === 'smirk') stroke([50, 104, 64, 108, 80, 100], 3.6, woman ? '#8a3a3a' : ink);
      else if (expr === 'shock') { g.beginPath(); g.ellipse(64, 106, 6, 8, 0, 0, 7); g.fill(); }
      else if (expr === 'hurt' || expr === 'dead') stroke([50, 109, 64, 103, 78, 109], 3.6);
      else if (expr === 'angry') stroke([48, 106, 80, 104], 4.5);
      else stroke([52, 105, 76, 105], st === 'stern' ? 2.6 : 3.4, woman ? '#8a3a3a' : ink);
    } else if (kind === 'hero') {
      g.fillStyle = '#e8b48a'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#b97f5c'; g.beginPath(); g.moveTo(0, 40); g.lineTo(34, 62); g.lineTo(30, 96); g.lineTo(52, 128); g.lineTo(0, 128); g.fill();
      g.fillStyle = '#b97f5c'; g.fillRect(40, 106, 60, 22);
      let e = { neutral: [5.5, 0.35, 0, 0], angry: [5, 0.5, 7, 0], hurt: [3, 0.9, -6, 0], shock: [8, 0, -3, -4], smirk: [5, 0.45, 3, 0], shut: [1, 1.2, 0, 0], dead: [1, 1.2, -4, 0] }[expr] || [5.5, 0.35, 0, 0];
      if (blink) e = [1, 1.2, e[2], e[3]];
      eye(42, 60, 11, e[0], '#3b2a20', e[1]); eye(86, 60, 11, e[0], glow, e[1]);
      stroke([28, 44 + e[3] - e[2] * 0.3, 54, 46 + e[3] + e[2]], 7); stroke([100, 44 + e[3] - e[2] * 0.3, 74, 46 + e[3] + e[2]], 7);
      stroke([66, 58, 62, 80, 68, 83], 3);
      stroke([92, 34, 98, 52], 2.5, '#8c4a3a'); stroke([90, 40, 100, 38], 2, '#8c4a3a');
      if (expr === 'angry') { g.fillStyle = ink; g.fillRect(44, 94, 42, 15); g.fillStyle = '#fff'; g.fillRect(47, 97, 36, 9); stroke([56, 97, 56, 106], 1.5); stroke([65, 97, 65, 106], 1.5); stroke([74, 97, 74, 106], 1.5); }
      else if (expr === 'hurt' || expr === 'dead') { g.fillStyle = ink; g.beginPath(); g.ellipse(65, 101, 13, 8, 0, 0, 7); g.fill(); g.fillStyle = '#8a1f24'; g.beginPath(); g.ellipse(65, 103, 8, 4, 0, 0, 7); g.fill(); }
      else if (expr === 'shock') { g.fillStyle = ink; g.beginPath(); g.ellipse(65, 102, 7, 9, 0, 0, 7); g.fill(); }
      else if (expr === 'smirk') stroke([48, 102, 70, 103, 84, 95], 4);
      else stroke([50, 101, 80, 101], 4);
      stroke([58, 112, 72, 112], 2);
      g.fillStyle = 'rgba(7,7,13,0.5)'; for (let i = 0; i < 26; i++) g.fillRect(40 + (i * 37 % 52), 86 + (i * 13 % 34), 1.6, 1.6);
    } else if (kind === 'clerk') {
      g.fillStyle = '#c9cbd6'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#9a9db0'; g.fillRect(0, 0, 30, S); g.fillRect(36, 108, 60, 20);
      [42, 86].forEach(x => { g.fillStyle = ink; g.beginPath(); g.arc(x, 60, 19, 0, 7); g.fill(); g.fillStyle = '#f4f6ff'; g.beginPath(); g.arc(x, 60, 14, 0, 7); g.fill(); g.fillStyle = '#b9c6ff'; g.beginPath(); g.moveTo(x - 10, 68); g.lineTo(x + 4, 48); g.lineTo(x + 10, 52); g.lineTo(x - 4, 72); g.fill(); });
      stroke([58, 58, 70, 58], 4); stroke([64, 70, 62, 84], 2.5);
      stroke([48, 96, 64, 92, 80, 96], 5); stroke([54, 104, 76, 104], 3);
    } else if (kind === 'veil') {
      g.fillStyle = '#d9c9b0'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#15151f'; g.fillRect(0, 0, S, 92);
      g.strokeStyle = 'rgba(239,233,218,0.35)'; g.lineWidth = 1.2;
      for (let i = -S; i < S; i += 9) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 92, 92); g.stroke(); g.beginPath(); g.moveTo(i + 92, 0); g.lineTo(i, 92); g.stroke(); }
      g.fillStyle = ink; g.fillRect(0, 88, S, 5);
      for (let x = 4; x < S; x += 10) { g.beginPath(); g.arc(x, 92, 4, 0, Math.PI); g.fill(); }
      [44, 84].forEach(x => { g.fillStyle = '#efe9da'; g.beginPath(); g.ellipse(x, 56, 7, expr === 'angry' ? 2 : 3, 0, 0, 7); g.fill(); });
      g.fillStyle = '#b3202a'; g.beginPath(); g.moveTo(50, 108); g.quadraticCurveTo(64, 100, 78, 108); g.quadraticCurveTo(64, 116, 50, 108); g.fill();
      stroke([50, 108, 78, 108], 1.5);
      g.fillStyle = '#b09a7c'; g.fillRect(0, 118, S, 10);
    } else if (kind === 'nell' || kind === 'josie' || kind === 'mags') {
      const nell = kind === 'nell', mags = kind === 'mags';
      g.fillStyle = nell ? '#e8b48a' : '#e3ad86'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#b97f5c'; g.beginPath(); g.moveTo(0, 48); g.lineTo(28, 66); g.lineTo(26, 128); g.lineTo(0, 128); g.fill();
      g.fillStyle = nell ? '#c2452e' : mags ? '#c9cbd6' : '#15151f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, 34); g.quadraticCurveTo(nell ? 70 : 96, nell ? 40 : 30, nell ? 30 : 62, 40); g.lineTo(0, 46); g.fill();
      if (!nell) { g.fillStyle = '#f6f2e6'; g.beginPath(); g.moveTo(84, 0); g.lineTo(100, 0); g.lineTo(88, 34); g.lineTo(78, 34); g.fill(); }
      const shut = expr === 'shut' || blink, glad = expr === 'smirk', sad = expr === 'hurt';
      [[42, -1], [86, 1]].forEach(a => {
        g.fillStyle = ink; g.beginPath(); g.ellipse(a[0], 63, 11, shut || glad ? 3 : 7, 0, 0, 7); g.fill();
        if (!shut && !glad) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(a[0], 64, 8, 5, 0, 0, 7); g.fill(); g.fillStyle = nell ? '#3f6b55' : '#3b2a20'; g.beginPath(); g.arc(a[0], 64, 4, 0, 7); g.fill(); }
        stroke([a[0] - 13 * a[1], 56, a[0] - 17 * a[1], 51], 2.5);
        stroke([a[0] - 12, sad ? 48 + a[1] * 3 : expr === 'angry' ? 50 - a[1] * 3 : 49, a[0] + 12, sad ? 48 - a[1] * 3 : expr === 'angry' ? 50 + a[1] * 3 : 47], 3.5);
      });
      if (mags) { stroke([22, 66, 28, 70], 1.8); stroke([106, 66, 100, 70], 1.8); stroke([44, 96, 40, 104], 1.8); stroke([84, 96, 88, 104], 1.8); stroke([50, 116, 78, 116], 1.5); }
      if (nell || mags) { g.strokeStyle = ink; g.lineWidth = 3.5; [[42], [86]].forEach(a => { g.beginPath(); g.moveTo(a[0] - 16, 58); g.lineTo(a[0] + 15, 57); g.lineTo(a[0] + 12, 70); g.lineTo(a[0] - 12, 70); g.closePath(); g.stroke(); }); stroke([57, 60, 71, 60], 3);
        if (nell) { g.fillStyle = 'rgba(185,90,60,0.6)'; for (let i = 0; i < 14; i++) g.fillRect(34 + (i * 29 % 60), 74 + (i * 11 % 10), 2, 2); } }
      stroke([64, 66, 61, 84, 67, 86], 2.5);
      g.fillStyle = '#a83a3a';
      if (glad) { stroke([48, 98, 64, 106, 80, 96], 4); } else if (expr === 'shock') { g.fillStyle = ink; g.beginPath(); g.ellipse(64, 102, 6, 8, 0, 0, 7); g.fill(); }
      else if (sad) stroke([52, 105, 64, 100, 76, 105], 4); else if (nell) stroke([50, 101, 70, 101, 80, 97], 4); else stroke([54, 101, 74, 101], 4);
    } else if (kind === 'otis') {
      g.fillStyle = '#8a5a3c'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#6a3f28'; g.beginPath(); g.moveTo(0, 30); g.lineTo(26, 60); g.lineTo(24, 128); g.lineTo(0, 128); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(80, 18, 26, 9, -0.2, 0, 7); g.fill();
      [[42, -1], [86, 1]].forEach(a => {
        const wink = blink || (expr === 'smirk' && a[1] > 0);
        g.fillStyle = ink; g.beginPath(); g.ellipse(a[0], 60, 10, wink ? 2 : 6, 0, 0, 7); g.fill();
        if (!wink) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(a[0], 61, 7, 4, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(a[0], 61, 3.5, 0, 7); g.fill(); }
      });
      const up = expr === 'angry' ? -4 : 0;
      stroke([28, 48, 54, 52 + up], 7); stroke([74, expr === 'neutral' ? 44 : 50 + up, 100, expr === 'neutral' ? 46 : 48], 7);
      stroke([64, 62, 58, 82, 68, 84], 3);
      g.fillStyle = '#1a120c'; g.beginPath(); g.moveTo(36, 94); g.quadraticCurveTo(64, 82, 92, 94); g.quadraticCurveTo(96, 104, 86, 102); g.quadraticCurveTo(64, 94, 42, 102); g.quadraticCurveTo(32, 104, 36, 94); g.fill();
      if (expr === 'smirk') stroke([52, 108, 66, 112, 78, 106], 3.5); else if (expr === 'shock') { g.fillStyle = ink; g.beginPath(); g.ellipse(64, 110, 6, 6, 0, 0, 7); g.fill(); } else stroke([54, 109, 74, 109], 3.5);
    } else if (kind === 'ruth') {
      g.fillStyle = '#c99a74'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#9a6e4e'; g.beginPath(); g.moveTo(0, 50); g.lineTo(28, 66); g.lineTo(26, 128); g.lineTo(0, 128); g.fill();
      g.fillStyle = '#2a1e18'; g.beginPath(); g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, 30); g.quadraticCurveTo(92, 44, 64, 34); g.quadraticCurveTo(36, 44, 0, 32); g.fill();
      const sad = expr === 'hurt' || expr === 'dead', glad = expr === 'smirk';
      [[42, -1], [86, 1]].forEach(a => {
        g.fillStyle = ink; g.beginPath(); g.ellipse(a[0], 62, 11, glad || blink ? 4 : 7, 0, 0, 7); g.fill();
        if (!glad && !blink) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(a[0], 63, 8, 5, 0, 0, 7); g.fill(); g.fillStyle = '#3b2a20'; g.beginPath(); g.arc(a[0], 63, 4, 0, 7); g.fill(); }
        stroke([a[0] - 12 * a[1], 54, a[0] - 15 * a[1], 50], 2.5);
        stroke([a[0] - 12, sad ? 46 + a[1] * 3 : 48, a[0] + 12, sad ? 46 - a[1] * 3 : 47], 4);
      });
      stroke([64, 64, 61, 82, 67, 84], 2.5);
      if (glad) stroke([50, 98, 64, 106, 78, 98], 4); else if (sad) stroke([52, 104, 64, 99, 76, 104], 4); else stroke([54, 101, 74, 101], 4);
      if (sad) { g.fillStyle = '#bfe9ff'; g.beginPath(); g.ellipse(36, 78, 2.5, 5, 0, 0, 7); g.fill(); }
    } else if (kind === 'skull') {
      g.fillStyle = '#d9c9b0'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#efe9da'; g.fillRect(0, 0, S, 84); g.fillStyle = ink; g.fillRect(0, 82, S, 5);
      [[42, -1], [86, 1]].forEach(a => { g.fillStyle = ink; g.beginPath(); g.moveTo(a[0] - 16, 46); g.lineTo(a[0] + 16, 50 - a[1] * 4); g.lineTo(a[0] + 12, 72); g.lineTo(a[0] - 12, 72); g.fill(); g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(a[0], 61, 4.2, 0, 7); g.fill(); });
      g.fillStyle = ink; g.beginPath(); g.moveTo(64, 66); g.lineTo(71, 80); g.lineTo(57, 80); g.fill();
      stroke([20, 20, 34, 34, 30, 44], 2.5); stroke([100, 14, 92, 30], 2.5);
      g.fillStyle = ink; g.fillRect(38, 94, 54, 16); g.fillStyle = '#fff'; g.fillRect(41, 97, 48, 10);
      for (let x = 49; x < 88; x += 8) stroke([x, 97, x, 107], 1.6);
      g.fillStyle = '#b09a7c'; g.fillRect(0, 112, S, 16);
    } else {
      g.fillStyle = '#e9e6da'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#b7b3a4'; g.beginPath(); g.moveTo(0, 30); g.lineTo(30, 60); g.lineTo(24, 128); g.lineTo(0, 128); g.fill();
      const pupil = expr === 'dead' ? null : (expr === 'bound' ? '#19d3c5' : '#c8ff3a');
      const hole = (x, dir, w, h) => {
        g.fillStyle = ink; g.beginPath(); g.moveTo(x - w, 52 + dir * 5); g.lineTo(x + w, 52 - dir * 5); g.lineTo(x + w * 0.8, 52 + h); g.lineTo(x - w * 0.8, 52 + h); g.fill();
        if (pupil) { g.fillStyle = pupil; g.beginPath(); g.arc(x, 52 + h * 0.55, expr === 'angry' ? 5 : 3.4, 0, 7); g.fill(); }
      };
      if (kind === 'maskC') {
        stroke([28, 56, 54, 60], 7); stroke([74, 60, 100, 56], 7);
        if (pupil) { g.fillStyle = '#ffb52e'; g.fillRect(36, 55, 8, 5); g.fillRect(84, 55, 8, 5); }
        g.fillStyle = ink; g.beginPath(); g.ellipse(64, 98, 13, expr === 'angry' ? 17 : 13, 0, 0, 7); g.fill();
        g.fillStyle = '#5b3f78'; g.beginPath(); g.ellipse(64, 101, 7, expr === 'angry' ? 10 : 7, 0, 0, 7); g.fill();
        stroke([40, 66, 38, 86], 2.5, '#5b3f78'); stroke([88, 66, 90, 90], 2.5, '#5b3f78'); stroke([64, 8, 64, 32], 2);
      } else if (kind === 'maskK') {
        hole(42, -1, 16, 10); hole(86, 1, 16, 10);
        stroke([52, 84, 76, 108], 6, '#9c2f3f'); stroke([76, 84, 52, 108], 6, '#9c2f3f');
        stroke([64, 10, 60, 30, 66, 40], 2.2);
      } else if (kind === 'maskB') {
        hole(40, -1, 17, 20);
        stroke([70, 6, 82, 30, 76, 50, 92, 66, 86, 84], 3.5); stroke([82, 30, 100, 36], 2.5); stroke([92, 66, 110, 62], 2.5);
        g.fillStyle = ink; g.fillRect(34, 92, 62, 20); g.fillStyle = '#e9e6da'; for (let x = 38; x < 92; x += 10) g.fillRect(x, 95, 7, 14);
      } else {
        hole(42, -1, 15, 18); hole(86, 1, 15, 18);
        stroke([64, 8, 60, 24, 68, 34], 2.2); stroke([104, 80, 96, 96, 100, 110], 2.2);
        stroke([46, 100, 82, 100], 3); for (let x = 50; x < 82; x += 8) stroke([x, 95, x, 105], 2);
      }
    }
  }
  SC.drawFace = drawFace;

  function headGeo(rx, ry, rz) {
    const g0 = new THREE.SphereGeometry(1, 10, 7), p0 = g0.attributes.position;
    for (let i = 0; i < p0.count; i++) {
      let x = p0.getX(i), y = p0.getY(i), z = p0.getZ(i);
      if (y < 0) { const k = 1 + 0.34 * y; x *= k; z *= z > 0 ? 1 + 0.1 * y : k; }
      if (z > 0) z *= 0.92;
      p0.setXYZ(i, x * rx, y * ry, z * rz);
    }
    g0.computeVertexNormals();
    const g = g0.toNonIndexed(), p = g.attributes.position, uv = g.attributes.uv;
    for (let t = 0; t < p.count; t += 3) {
      const cz = (p.getZ(t) + p.getZ(t + 1) + p.getZ(t + 2)) / 3;
      for (let k = 0; k < 3; k++) {
        const i = t + k;
        if (cz > rz * 0.12) uv.setXY(i, 0.5 + p.getX(i) / (2 * rx) * 0.94, 0.5 + p.getY(i) / (2 * ry) * 0.94);
        else uv.setXY(i, 0.04, 0.96);
      }
    }
    return g;
  }

  /* ---------- the builder ----------
     One skeleton for everybody: 38 joints. Trunk in four (hips, spine, spine2, chest), collar bones, wrists with fingers and
     a thumb, feet with toes, coat tails and hair in two links. Limbs and trunk are single skins that bend at the joints. */
  const BLINKS = { hero: 1, nell: 1, josie: 1, mags: 1, otis: 1, ruth: 1 };
  const BLOB = {};
  SC.makeHumanoid = function (kind, opts) {
    const sp = opts ? Object.assign({}, SPECS[kind], opts) : SPECS[kind], b = sp.b, pal = sp.pal;
    const defs = [
      ['root', null, 0, 0, 0], ['hips', 'root', 0, 0.96, 0], ['spine', 'hips', 0, 0.1, 0], ['spine2', 'spine', 0, 0.11, 0], ['chest', 'spine2', 0, 0.09, 0],
      ['neck', 'chest', 0, 0.27, 0], ['head', 'neck', 0, 0.07, 0], ['hair', 'head', 0, 0.12, -0.1], ['lock', 'head', 0, 0.26, 0.02],
      ['clL', 'chest', 0.06 * b, 0.2, 0], ['shL', 'clL', 0.155 * b, 0, 0], ['elL', 'shL', 0, -0.29, 0], ['haL', 'elL', 0, -0.26, 0], ['fiL', 'haL', 0, -0.085, 0], ['thuL', 'haL', 0, -0.03, 0.04 * b],
      ['clR', 'chest', -0.06 * b, 0.2, 0], ['shR', 'clR', -0.155 * b, 0, 0], ['elR', 'shR', 0, -0.29, 0], ['haR', 'elR', 0, -0.26, 0], ['fiR', 'haR', 0, -0.085, 0], ['thuR', 'haR', 0, -0.03, 0.04 * b],
      ['thL', 'hips', 0.1 * b, -0.04, 0], ['shnL', 'thL', 0, -0.44, 0], ['ftL', 'shnL', 0, -0.42, 0], ['toL', 'ftL', 0, -0.035, 0.12],
      ['thR', 'hips', -0.1 * b, -0.04, 0], ['shnR', 'thR', 0, -0.44, 0], ['ftR', 'shnR', 0, -0.42, 0], ['toR', 'ftR', 0, -0.035, 0.12],
      ['tailL', 'hips', 0.13 * b, -0.02, 0.02], ['tailL2', 'tailL', 0, -0.29, 0.03], ['tailR', 'hips', -0.13 * b, -0.02, 0.02], ['tailR2', 'tailR', 0, -0.29, 0.03],
      ['tailB', 'hips', 0, -0.02, -0.1 * b], ['tailB2', 'tailB', 0, -0.29, 0],
      ['sc1', 'chest', 0, 0.25, -0.13], ['sc2', 'sc1', 0, 0, -0.27], ['sc3', 'sc2', 0, 0, -0.27]
    ];
    const bones = {}, list = [], world = {};
    defs.forEach((d, i) => {
      const bn = new THREE.Bone(); bn.name = d[0]; bn.position.set(d[2], d[3], d[4]); bn.userData.idx = i; bn.userData.rest = bn.position.clone();
      bones[d[0]] = bn; list.push(bn);
      if (d[1]) { bones[d[1]].add(bn); world[d[0]] = world[d[1]].clone().add(bn.position); } else world[d[0]] = bn.position.clone();
    });
    const bi = nm => bones[nm].userData.idx;
    const A = { pos: [], nor: [], col: [], si: [], sw: [], idx: [] }, O = { pos: [], si: [], sw: [], idx: [] };
    const v = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Matrix4(), m3 = new THREE.Matrix3(), col = new THREE.Color();
    const q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    /* a rigid piece on one joint; with sk = [joint2, yFull, yNone] the part of it past yNone leans over to a second joint */
    function part(bone, geo, x, y, z, color, rot, ol, sk) {
      const w = world[bone], b0 = bi(bone), b1 = sk ? bi(sk[0]) : 0;
      e.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0); q.setFromEuler(e);
      m.compose(v.set(x + w.x, y + w.y, z + w.z), q, one); m3.getNormalMatrix(m); col.set(color);
      const p = geo.attributes.position, nn = geo.attributes.normal, base = A.pos.length / 3, ix = geo.index, wts = [];
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m); A.pos.push(v.x, v.y, v.z);
        const k = sk ? SC.clamp((v.y - sk[2]) / (sk[1] - sk[2]), 0, 1) : 0; wts.push(k);
        n.fromBufferAttribute(nn, i).applyMatrix3(m3).normalize(); A.nor.push(n.x, n.y, n.z);
        A.col.push(col.r, col.g, col.b); A.si.push(b0, b1, 0, 0); A.sw.push(1 - k, k, 0, 0);
      }
      if (ix) for (let i = 0; i < ix.count; i++) A.idx.push(base + ix.getX(i)); else for (let i = 0; i < p.count; i++) A.idx.push(base + i);
      ol = ol === undefined ? 0.022 : ol;
      if (ol > 0) {
        geo.computeBoundingBox(); const bb = geo.boundingBox, ob = O.pos.length / 3;
        const cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, cz = (bb.min.z + bb.max.z) / 2;
        const sx = 1 + 2 * ol / Math.max(0.02, bb.max.x - bb.min.x), sy = 1 + 2 * ol / Math.max(0.02, bb.max.y - bb.min.y), sz = 1 + 2 * ol / Math.max(0.02, bb.max.z - bb.min.z);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i); v.set(cx + (v.x - cx) * sx, cy + (v.y - cy) * sy, cz + (v.z - cz) * sz).applyMatrix4(m);
          O.pos.push(v.x, v.y, v.z); O.si.push(b0, b1, 0, 0); O.sw.push(1 - wts[i], wts[i], 0, 0);
        }
        if (ix) for (let i = 0; i < ix.count; i++) O.idx.push(ob + ix.getX(i)); else for (let i = 0; i < p.count; i++) O.idx.push(ob + i);
      }
    }
    /* a skin drawn through rings, top to bottom. ring: [y, rx, rz, colour, weights, cz, square]; weights: [joint, w, joint, w...] */
    function loft(cx, rings, seg, ol, capT, capB, sq0) {
      const pos = [], idx = [], nr = rings.length;
      for (let i = 0; i < nr; i++) {
        const r = rings[i], ex = 1 - 0.6 * (r[6] === undefined ? sq0 || 0 : r[6]);
        for (let k = 0; k < seg; k++) {
          const a = k / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
          pos.push(cx + r[1] * Math.sign(c) * Math.pow(Math.abs(c), ex), r[0], (r[5] || 0) + r[2] * Math.sign(s) * Math.pow(Math.abs(s), ex));
        }
      }
      for (let i = 0; i < nr - 1; i++) for (let k = 0; k < seg; k++) {
        const a = i * seg + k, b2 = i * seg + (k + 1) % seg, c = a + seg, d = b2 + seg; idx.push(a, b2, c, b2, d, c);
      }
      let top = -1, bot = -1;
      if (capT) { top = pos.length / 3; pos.push(cx, rings[0][0] + rings[0][1] * 0.25, rings[0][5] || 0); for (let k = 0; k < seg; k++) idx.push(top, (k + 1) % seg, k); }
      if (capB) { const o = (nr - 1) * seg, r = rings[nr - 1]; bot = pos.length / 3; pos.push(cx, r[0] - r[1] * 0.2, r[5] || 0); for (let k = 0; k < seg; k++) idx.push(bot, o + k, o + (k + 1) % seg); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const nn = g.attributes.normal, base = A.pos.length / 3, ob = O.pos.length / 3, cnt = pos.length / 3;
      ol = ol === undefined ? 0.02 : ol;
      for (let i = 0; i < cnt; i++) {
        const r = rings[i === top ? 0 : i === bot ? nr - 1 : (i / seg) | 0], w = r[4];
        A.pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); A.nor.push(nn.getX(i), nn.getY(i), nn.getZ(i)); col.set(r[3]); A.col.push(col.r, col.g, col.b);
        const si = [bi(w[0]), w[2] ? bi(w[2]) : 0, w[4] ? bi(w[4]) : 0, 0], sw = [w[1], w[3] || 0, w[5] || 0, 0];
        A.si.push(si[0], si[1], si[2], 0); A.sw.push(sw[0], sw[1], sw[2], 0);
        if (ol > 0) { O.pos.push(pos[i * 3] + nn.getX(i) * ol, pos[i * 3 + 1] + nn.getY(i) * ol, pos[i * 3 + 2] + nn.getZ(i) * ol); O.si.push(si[0], si[1], si[2], 0); O.sw.push(sw[0], sw[1], sw[2], 0); }
      }
      for (let i = 0; i < idx.length; i++) { A.idx.push(base + idx[i]); if (ol > 0) O.idx.push(ob + idx[i]); }
      g.dispose();
    }

    // trunk: one skin from the collar to the seat, shared out over four joints so it curves instead of hinging
    const topC = pal.top, lowC = sp.coat || sp.apron ? pal.top : pal.pants;
    loft(0, [
      [1.535, 0.07, 0.065, topC, ['chest', 1], 0, 0.2], [1.5, 0.17 * b, 0.105 * b, topC, ['chest', 1], 0, 0.3], [1.44, 0.205 * b, 0.126 * b, topC, ['chest', 1]],
      [1.33, 0.21 * b, 0.13 * b, topC, ['chest', 1], 0.004], [1.24, 0.19 * b, 0.12 * b, topC, ['chest', 0.6, 'spine2', 0.4]], [1.16, 0.172 * b, 0.109 * b, topC, ['spine2', 0.7, 'spine', 0.3]],
      [1.09, 0.165 * b, 0.105 * b, topC, ['spine', 0.7, 'spine2', 0.3]], [1.04, 0.168 * b, 0.108 * b, topC, ['spine', 0.5, 'hips', 0.5]],
      [1.04, 0.168 * b, 0.108 * b, lowC, ['spine', 0.5, 'hips', 0.5]], [0.97, 0.176 * b, 0.116 * b, lowC, ['hips', 1]], [0.88, 0.165 * b, 0.11 * b, lowC, ['hips', 1]], [0.855, 0.12 * b, 0.09 * b, lowC, ['hips', 1]]
    ], 10, 0.022, true, true, 0.5);
    loft(0, [[1.072, 0.18 * b, 0.12 * b, pal.trim, ['spine', 0.5, 'hips', 0.5]], [1.022, 0.182 * b, 0.122 * b, pal.trim, ['spine', 0.4, 'hips', 0.6]]], 10, 0.012, false, false, 0.5);
    loft(0, [[1.63, 0.05, 0.05, pal.skin, ['head', 1]], [1.6, 0.052, 0.052, pal.skin, ['head', 0.5, 'neck', 0.5]], [1.55, 0.057, 0.057, pal.skin, ['neck', 1]], [1.5, 0.064, 0.064, pal.skin, ['neck', 0.4, 'chest', 0.6]]], 8, 0.01);
    part('chest', tbox(0.13 * b, 0.26, 0.03), 0, 0.12, 0.126 * b, pal.shirt, null, 0);
    part('chest', tbox(0.04, 0.21, 0.02), 0, 0.11, 0.144 * b, pal.tie, null, 0);
    if (sp.coat) {
      part('chest', tbox(0.1, 0.2, 0.03), 0.1 * b, 0.14, 0.133 * b, pal.trim, [0, 0, -0.2], 0.01);
      part('chest', tbox(0.1, 0.2, 0.03), -0.1 * b, 0.14, 0.133 * b, pal.trim, [0, 0, 0.2], 0.01);
      part('chest', tbox(0.12, 0.13, 0.05), 0.12 * b, 0.32, -0.02, pal.top, [0, 0, 0.5]);
      part('chest', tbox(0.12, 0.13, 0.05), -0.12 * b, 0.32, -0.02, pal.top, [0, 0, -0.5]);
      for (let i = 0; i < 3; i++) part('spine', tbox(0.03, 0.03, 0.02), 0.05 * b, 0.1 - i * 0.075, 0.112 * b, pal.trim, null, 0.006, ['hips', 0.98, 1.08]);
      part('tailL', tbox(0.2 * b, 0.56, 0.05, 1, 1.25, 4), 0.02, -0.28, 0.05, pal.top, [0, -0.5, 0], undefined, ['tailL2', 0.58, 0.72]);
      part('tailR', tbox(0.2 * b, 0.56, 0.05, 1, 1.25, 4), -0.02, -0.28, 0.05, pal.top, [0, 0.5, 0], undefined, ['tailR2', 0.58, 0.72]);
      part('tailB', tbox(0.34 * b, 0.6, 0.05, 1, 1.25, 4), 0, -0.3, 0, pal.top, null, undefined, ['tailB2', 0.58, 0.72]);
    }
    if (sp.apron) part('hips', tbox(0.3 * b, 0.5, 0.04, 1, 0.9), 0, -0.2, 0.13 * b, pal.shirt);
    // arms and legs: one sleeve from shoulder to cuff, one trouser leg from hip to boot
    [['L', 1], ['R', -1]].forEach(s => {
      const L = s[0], d = s[1], hero = kind === 'hero' && L === 'L', sh = 'sh' + L, el = 'el' + L, cl = 'cl' + L, th = 'th' + L, shn = 'shn' + L, ft = 'ft' + L;
      const up = pal.top, fore = hero ? pal.wrap : pal.top, ax = 0.215 * b * d, lx = 0.1 * b * d;
      loft(ax, [
        [1.528, 0.03 * b, 0.03 * b, up, [sh, 0.5, cl, 0.5]], [1.512, 0.062 * b, 0.064 * b, up, [sh, 0.6, cl, 0.4]], [1.47, 0.078 * b, 0.084 * b, up, [sh, 0.85, cl, 0.15]],
        [1.4, 0.07 * b, 0.074 * b, up, [sh, 1]], [1.3, 0.062 * b, 0.064 * b, up, [sh, 1]], [1.215, 0.057 * b, 0.058 * b, up, [sh, 1]],
        [1.19, 0.056 * b, 0.057 * b, up, [sh, 0.72, el, 0.28]], [1.17, 0.057 * b, 0.058 * b, up, [sh, 0.5, el, 0.5], -0.004], [1.15, 0.056 * b, 0.057 * b, up, [sh, 0.28, el, 0.72]],
        [1.125, 0.055 * b, 0.056 * b, up, [el, 1]], [1.125, 0.055 * b, 0.056 * b, fore, [el, 1]], [1.03, 0.05 * b, 0.052 * b, fore, [el, 1]], [0.945, 0.044 * b, 0.046 * b, fore, [el, 1]], [0.918, 0.04 * b, 0.042 * b, fore, [el, 0.6, 'ha' + L, 0.4]]
      ], 8, 0.02, true, true, 0.25);
      if (sp.coat && !hero) loft(ax, [[0.99, 0.058 * b, 0.06 * b, pal.trim, [el, 1]], [0.93, 0.056 * b, 0.058 * b, pal.trim, [el, 1]]], 8, 0.014, true, true, 0.25);
      if (!hero) {
        const hc = L === 'R' || !sp.glowHand ? pal.glove : pal.skin;
        part('ha' + L, tbox(0.05 * b, 0.09, 0.088 * b, 1, 0.92), 0, -0.045, 0.004, hc, null, 0.018);
        part('fi' + L, tbox(0.046 * b, 0.075, 0.084 * b, 1, 0.78), 0, -0.036, 0.002, hc, null, 0.018);
        part('thu' + L, tbox(0.034 * b, 0.062, 0.036 * b, 1, 0.8), 0, -0.03, 0.012, hc, null, 0.014);
      }
      const pc = pal.pants, bc = pal.boots;
      loft(lx, [
        [0.965, 0.07 * b, 0.075 * b, pc, ['hips', 1]], [0.92, 0.09 * b, 0.096 * b, pc, [th, 0.6, 'hips', 0.4]], [0.86, 0.09 * b, 0.096 * b, pc, [th, 1]], [0.74, 0.082 * b, 0.088 * b, pc, [th, 1]],
        [0.58, 0.07 * b, 0.074 * b, pc, [th, 1]], [0.52, 0.067 * b, 0.07 * b, pc, [th, 0.75, shn, 0.25]], [0.48, 0.068 * b, 0.071 * b, pc, [th, 0.5, shn, 0.5], 0.006], [0.44, 0.065 * b, 0.068 * b, pc, [th, 0.25, shn, 0.75]],
        [0.38, 0.064 * b, 0.068 * b, pc, [shn, 1], -0.006], [0.28, 0.06 * b, 0.064 * b, pc, [shn, 1], -0.008], [0.222, 0.053 * b, 0.056 * b, pc, [shn, 1]],
        [0.226, 0.066 * b, 0.07 * b, bc, [shn, 1]], [0.12, 0.062 * b, 0.066 * b, bc, [shn, 1]], [0.07, 0.06 * b, 0.066 * b, bc, [shn, 0.5, ft, 0.5]], [0.03, 0.056 * b, 0.06 * b, bc, [ft, 1]]
      ], 8, 0.02, true, true, 0.25);
      part(ft, tbox(0.118 * b, 0.085, 0.165, 0.86, 1), 0, -0.0175, 0.032, bc);
      part('to' + L, tbox(0.112 * b, 0.06, 0.1, 0.72, 1), 0, 0.005, 0.036, bc);
      part(ft, tbox(0.124 * b, 0.022, 0.172), 0, -0.05, 0.032, 0x2f2f3c, null, 0);
    });
    // hair, hoods, hats, ears
    const hairSk = ['hair', 1.48, 1.68];
    if (sp.hair === 'hero') {
      part('head', tbox(0.25, 0.1, 0.26, 0.8, 1), 0, 0.235, -0.02, pal.hair, [-0.12, 0, 0]);
      part('head', tbox(0.245, 0.2, 0.09, 1, 0.8, 2), 0, 0.13, -0.105, pal.hair, null, undefined, ['hair', 1.6, 1.76]);
      part('head', tbox(0.04, 0.12, 0.14), 0.118, 0.17, -0.03, pal.hair, null, 0.01);
      part('head', tbox(0.04, 0.12, 0.14), -0.118, 0.17, -0.03, pal.hair, null, 0.01);
      part('lock', tbox(0.09, 0.07, 0.17, 0.4, 1), -0.055, 0.015, 0.05, pal.hair, [0.35, 0.25, 0.1]);
      part('lock', tbox(0.075, 0.075, 0.2, 0.4, 1), 0.06, 0.02, 0.055, pal.streak, [0.42, -0.2, -0.1]);
      part('head', tbox(0.07, 0.06, 0.16, 0.3, 1), 0, 0.3, -0.06, pal.hair, [-0.5, 0, 0]);
    }
    if (sp.hair === 'bun') {
      part('head', tbox(0.25, 0.1, 0.26, 0.8, 1), 0, 0.235, -0.02, pal.hair, [-0.12, 0, 0]);
      part('head', tbox(0.245, 0.18, 0.08, 1, 0.85), 0, 0.14, -0.11, pal.hair);
      part('hair', tbox(0.12, 0.12, 0.11), 0, 0.08, -0.06, pal.hair);
    }
    if (sp.robe) {
      part('tailL', tbox(0.22 * b, 0.86, 0.05, 1, 1.35, 5), 0.02, -0.42, 0.05, pal.top, [0, -0.5, 0], undefined, ['tailL2', 0.56, 0.74]);
      part('tailR', tbox(0.22 * b, 0.86, 0.05, 1, 1.35, 5), -0.02, -0.42, 0.05, pal.top, [0, 0.5, 0], undefined, ['tailR2', 0.56, 0.74]);
      part('tailB', tbox(0.36 * b, 0.9, 0.05, 1, 1.35, 5), 0, -0.44, 0, pal.top, null, undefined, ['tailB2', 0.56, 0.74]);
      part('hips', tbox(0.34 * b, 0.82, 0.05, 1, 1.3), 0, -0.4, 0.12 * b, pal.top);
      part('chest', tbox(0.2, 0.07, 0.27 * b), 0, 0.29, 0.005, pal.trim, null, 0.01);
    }
    if (sp.hair === 'bob') {
      part('head', tbox(0.26, 0.11, 0.27, 0.8, 1), 0, 0.235, -0.02, pal.hair, [-0.12, 0, 0]);
      part('head', tbox(0.26, 0.24, 0.1, 1, 1.05, 3), 0, 0.1, -0.11, pal.hair, null, undefined, ['hair', 1.58, 1.74]);
      part('head', tbox(0.05, 0.24, 0.2, 1, 1, 3), 0.125, 0.1, -0.01, pal.hair, null, 0.01, ['hair', 1.56, 1.72]); part('head', tbox(0.05, 0.24, 0.2, 1, 1, 3), -0.125, 0.1, -0.01, pal.hair, null, 0.01, ['hair', 1.56, 1.72]);
      part('lock', tbox(0.22, 0.06, 0.08), 0.02, -0.02, 0.07, pal.hair, [0.3, 0, -0.15]);
    }
    if (sp.hair === 'long') {
      part('head', tbox(0.25, 0.11, 0.27, 0.8, 1), 0, 0.235, -0.02, pal.hair, [-0.12, 0, 0]);
      part('head', tbox(0.25, 0.4, 0.1, 1, 1.1, 4), 0, 0.02, -0.12, pal.hair, null, undefined, hairSk);
      part('head', tbox(0.05, 0.36, 0.18, 1, 1, 4), 0.125, 0.04, -0.02, pal.hair, null, 0.01, hairSk); part('head', tbox(0.05, 0.36, 0.18, 1, 1, 4), -0.125, 0.04, -0.02, pal.hair, null, 0.01, hairSk);
      part('lock', tbox(0.06, 0.08, 0.2, 0.4, 1), 0.07, 0.01, 0.04, pal.streak || pal.hair, [0.4, -0.2, -0.1]);
    }
    if (sp.headset) {
      part('head', tbox(0.26, 0.03, 0.05), 0, 0.285, 0.0, 0x23232e, null, 0.008);
      part('head', tbox(0.04, 0.09, 0.08), 0.14, 0.13, 0.0, 0x23232e, null, 0.01);
      part('head', tbox(0.015, 0.015, 0.13), 0.13, 0.08, 0.08, 0x23232e, [0.3, -0.4, 0], 0.006);
    }
    if (sp.bowtie) { part('chest', tbox(0.11, 0.05, 0.03), 0, 0.27, 0.136 * b, pal.tie, null, 0.008); part('chest', tbox(0.25 * b, 0.24, 0.02, 1, 0.7), 0, 0.12, 0.134 * b, pal.trim, null, 0.006); }
    if (sp.veil) {
      part('head', tbox(0.3, 0.5, 0.31, 0.25, 1), 0, 0.38, -0.02, pal.top);
      part('head', tbox(0.3, 0.3, 0.12, 1, 0.9), 0, 0.12, -0.13, pal.top);
      part('head', tbox(0.05, 0.3, 0.24), 0.14, 0.12, -0.01, pal.top); part('head', tbox(0.05, 0.3, 0.24), -0.14, 0.12, -0.01, pal.top);
      part('chest', tbox(0.5 * b, 0.12, 0.32 * b), 0, 0.27, -0.01, pal.top);
    }
    if (sp.hood) {
      part('head', tbox(0.29, 0.16, 0.29, 0.72, 1), 0, 0.235, -0.025, pal.top);
      part('head', tbox(0.28, 0.26, 0.11, 1, 0.9), 0, 0.11, -0.115, pal.top);
      part('head', tbox(0.05, 0.25, 0.2), 0.13, 0.12, -0.02, pal.top); part('head', tbox(0.05, 0.25, 0.2), -0.13, 0.12, -0.02, pal.top);
      part('chest', tbox(0.36 * b, 0.09, 0.3 * b), 0, 0.29, -0.01, pal.trim);
    }
    if (sp.hat === 'bowler') {
      part('head', limb(0.115, 0.125, 0.13), 0, 0.3, 0, pal.hair); part('head', limb(0.19, 0.19, 0.025), 0, 0.235, 0, pal.hair);
    }
    if (sp.hat === 'brim') {
      part('head', limb(0.11, 0.13, 0.15), 0, 0.31, 0, pal.hair); part('head', limb(0.27, 0.27, 0.025), 0, 0.24, 0, pal.hair);
      part('head', limb(0.132, 0.132, 0.035), 0, 0.26, 0, pal.tie, null, 0);
    }
    if (!sp.hood && !sp.veil) { part('head', tbox(0.03, 0.06, 0.04), 0.118, 0.13, 0, pal.skin, null, 0.008); part('head', tbox(0.03, 0.06, 0.04), -0.118, 0.13, 0, pal.skin, null, 0.008); }

    const mkGeo = (S, full) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(S.pos, 3));
      if (full) { g.setAttribute('normal', new THREE.Float32BufferAttribute(S.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(S.col, 3)); }
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(S.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(S.sw, 4));
      g.setIndex(S.idx); return g;
    };
    const group = new THREE.Group(), inner = new THREE.Group(); group.add(inner); inner.scale.setScalar(sp.h);
    const bodyMat = G.toon({ vertexColors: true, rim: 1 });
    const mesh = new THREE.SkinnedMesh(mkGeo(A, true), bodyMat);
    mesh.add(bones.root); inner.add(mesh); mesh.updateMatrixWorld(true);
    const skel = new THREE.Skeleton(list); mesh.bind(skel);
    const olMat = new THREE.MeshBasicMaterial({ color: G.INK, side: THREE.BackSide });
    const ol = new THREE.SkinnedMesh(mkGeo(O, false), olMat); inner.add(ol); ol.bind(skel, new THREE.Matrix4());
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; ol.frustumCulled = false; ol.visible = G.worldInk;

    // head with a drawn face
    const faces = {}, faceCv = {};
    const faceMat = G.toon({ rim: 1 });
    const model = { kind, spec: sp, group, inner, bones, mesh, ol, bodyMat, faceMat, mats: [bodyMat, faceMat], glow: '#ff5a1f', extra: [] };
    group.userData.textures = () => Object.values(faces);   // every face drawn so far, for G.dispose
    const showFace = function () {
      const key = model.expr + (model.blink ? '~' : '') + (model.talk ? '^' : '');
      let t = faces[key];
      if (!t) {
        const c = faceCv[key] = document.createElement('canvas'); c.width = c.height = 256;   // twice the old size: faces hold up in a close-up
        const g2 = c.getContext('2d'); drawFace(g2, sp.face, model.expr, model.glow, model.blink);
        // talking: the mouth open, over whatever the expression has drawn there
        if (model.talk) { const k = c.width / 128; g2.setTransform(k, 0, 0, k, 0, 0); g2.fillStyle = '#07070d'; g2.beginPath(); g2.ellipse(64, 104, 7, 4.6, 0, 0, 7); g2.fill(); g2.fillStyle = '#6a1f22'; g2.beginPath(); g2.ellipse(64, 105.6, 4.4, 2, 0, 0, 7); g2.fill(); }
        t = faces[key] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      }
      if (faceMat.map !== t) { const first = !faceMat.map; faceMat.map = t; if (first) faceMat.needsUpdate = true; }
    };
    model.face = function (expr) { if (model.expr === expr) return; model.expr = expr; showFace(); };
    model.blinks = !!BLINKS[sp.face] || sp.face.slice(0, 4) === 'gen:'; model.blink = false;
    model.setBlink = function (on) { if (model.blink === on) return; model.blink = on; showFace(); };
    model.talks = model.blinks && !/^(grey|hollow|usher|knifer|bruiser|caller|thug|mercy)$/.test(kind); model.talk = false;
    model.setTalk = function (on) { on = !!on && model.talks; if (model.talk === on) return; model.talk = on; showFace(); };
    const hd = G.inked(headGeo(0.118, 0.142, 0.125), faceMat, 0.02);
    hd.position.set(0, 0.14, 0.012); bones.head.add(hd); model.head = hd;
    model.face('neutral');
    const add = (bone, geo, mat, x, y, z, t) => { const o = G.inked(geo, mat, t); o.position.set(x, y, z); bones[bone].add(o); model.extra.push(o); return o; };

    if (sp.scarf) {
      const sm = model.scarfMat = G.toon({ color: 0xff5a1f }); model.mats.push(sm);
      add('chest', tbox(0.25, 0.09, 0.25), sm, 0, 0.275, 0.005, 0.02);
      add('sc1', tbox(0.15, 0.035, 0.3), sm, 0, 0, -0.13, 0.016);
      add('sc2', tbox(0.14, 0.035, 0.3), sm, 0, 0, -0.13, 0.016);
      add('sc3', tbox(0.12, 0.035, 0.3, 1, 1), sm, 0, 0, -0.13, 0.016);
    }
    if (sp.glowHand) {
      const gm = model.glowMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, fog: false });
      add('haL', tbox(0.054, 0.09, 0.09, 1, 0.92), gm, 0, -0.045, 0.004, 0.018);
      add('fiL', tbox(0.05, 0.075, 0.086, 1, 0.78), gm, 0, -0.036, 0.002, 0.018); add('thuL', tbox(0.036, 0.062, 0.038, 1, 0.8), gm, 0, -0.03, 0.012, 0.014);
      add('elL', tbox(0.115, 0.03, 0.115), gm, 0, -0.07, 0, 0); add('elL', tbox(0.11, 0.03, 0.11), gm, 0, -0.16, 0, 0);
      add('chest', tbox(0.05, 0.05, 0.02), gm, 0.09, 0.16, 0.146, 0).rotation.z = 0.785;
    }
    if (kind === 'hero') {
      // the Parish satchel: across the chest, on the left hip. He only has it for the first four minutes.
      const lm = G.toon({ color: 0x6a4424, rim: 1 }), sm2 = G.toon({ color: 0x3a2412, rim: 1 }); model.mats.push(lm, sm2);
      const bag = add('spine', tbox(0.1, 0.24, 0.3, 1, 0.92), lm, 0.21, -0.12, -0.03, 0.02), flap = add('spine', tbox(0.11, 0.1, 0.31), sm2, 0.212, -0.04, -0.03, 0.012);
      const strap = add('chest', tbox(0.045, 0.62, 0.02), sm2, -0.01, 0.08, 0.15, 0.008); strap.rotation.z = -0.62;
      const strapB = add('chest', tbox(0.045, 0.62, 0.02), sm2, -0.01, 0.08, -0.15, 0.008); strapB.rotation.z = -0.62;
      model.satchel = [bag, flap, strap, strapB]; model.satchel.forEach(o => { o.visible = false; });
      model.setSatchel = on => model.satchel.forEach(o => { o.visible = !!on; });
    }
    const steel = G.toon({ color: 0xd9dde6 }), dark = G.toon({ color: 0x23232e });
    if (sp.weapon === 'knife') { add('haR', tbox(0.025, 0.3, 0.07, 1, 0.2), steel, 0, -0.25, 0.02, 0.014); model.mats.push(steel); }
    if (sp.weapon === 'pipe') { add('haR', limb(0.035, 0.035, 0.9), steel, 0, -0.42, 0, 0.016); add('haR', limb(0.06, 0.06, 0.12), dark, 0, -0.84, 0, 0.016); model.mats.push(steel, dark); }
    if (sp.weapon === 'hook') {
      add('haR', limb(0.022, 0.022, 1.2), dark, 0, -0.5, 0, 0.014);
      add('haR', tbox(0.03, 0.05, 0.3), steel, 0, -1.1, 0.13, 0.014); add('haR', tbox(0.03, 0.18, 0.05, 0.3, 1), steel, 0, -1.0, 0.27, 0.014);
      model.mats.push(steel, dark);
    }
    if (sp.weapon === 'gun') { add('haR', tbox(0.04, 0.24, 0.05), dark, 0, -0.16, 0.02, 0.014); add('haR', tbox(0.04, 0.09, 0.1), dark, 0, -0.05, -0.03, 0.012); model.mats.push(dark); }
    if (sp.weapon === 'lantern') {
      const lm = model.lampMat = new THREE.MeshBasicMaterial({ color: 0xffb52e, fog: false });
      add('haL', limb(0.01, 0.01, 0.16), dark, 0, -0.1, 0, 0.008); add('haL', tbox(0.13, 0.17, 0.13), lm, 0, -0.26, 0, 0.022);
      add('haL', tbox(0.16, 0.03, 0.16), dark, 0, -0.17, 0, 0.012); add('haL', tbox(0.16, 0.03, 0.16), dark, 0, -0.35, 0, 0.012); model.mats.push(dark);
    }
    if (sp.book) { const bk = G.toon({ color: 0x8a1f24 }); add('haL', tbox(0.05, 0.3, 0.22), bk, 0.02, -0.06, 0.08, 0.014); model.mats.push(bk); }

    model.setGlow = function (colorHex, css) {
      model.glow = css;
      if (model.scarfMat) model.scarfMat.color.set(colorHex);
      if (model.glowMat) model.glowMat.color.set(colorHex);
      Object.keys(faceCv).forEach(k => { const bl = k.slice(-1) === '~'; drawFace(faceCv[k].getContext('2d'), sp.face, bl ? k.slice(0, -1) : k, css, bl); faces[k].needsUpdate = true; });
    };
    model.tint = function (k) { for (let i = 0; i < model.mats.length; i++) model.mats[i].emissive.setScalar(k); };
    model.height = 1.82 * sp.h;
    /* the dead, and memories of the living: see-through, lit from inside, inked in a colour instead of black */
    model.setGhost = function (col, opacity) {
      const op = opacity === undefined ? 0.6 : opacity, ink = new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide, transparent: true, opacity: Math.min(1, op + 0.25), fog: false });
      model.mats.forEach(m => { m.transparent = true; m.opacity = op; m.emissive.set(col); m.emissiveIntensity = 0.45; m.needsUpdate = true; });
      if (model.glowMat) { model.glowMat.transparent = true; model.glowMat.opacity = op; }
      if (model.lampMat) { model.lampMat.transparent = true; model.lampMat.opacity = op; }
      model.ol.material = ink;
      group.traverse(o => { if (o.isMesh) { o.castShadow = false; o.renderOrder = 8; if (o.material === G.outlineMat) o.material = ink; } });
      model.ghostInk = ink; model.ghost = true; model.tint = function () {};
    };
    model.fade = function (k) { model.mats.forEach(m => { m.opacity = k * 0.6; }); if (model.ghostInk) model.ghostInk.opacity = Math.min(1, k * 0.85); };
    /* a soft dark patch under the feet: it puts a body on the ground where no lamp casts its shadow */
    if (!BLOB.mat) { BLOB.geo = new THREE.PlaneGeometry(1, 1); BLOB.geo.rotateX(-Math.PI / 2); BLOB.geo.userData.keep = true;
      BLOB.mat = new THREE.MeshBasicMaterial({ map: G.canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,0.75)'); r.addColorStop(0.55, 'rgba(0,0,0,0.42)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }),
        transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); BLOB.mat.userData.keep = true; BLOB.mat.map.userData.keep = true; }
    const blob = new THREE.Mesh(BLOB.geo, BLOB.mat); blob.position.y = 0.03; blob.scale.set(1.05 * b, 1, 0.85 * b); blob.renderOrder = 2; blob.castShadow = false; blob.receiveShadow = false; group.add(blob); model.blob = blob;
    const ghost0 = model.setGhost; model.setGhost = function (c, o) { blob.visible = false; ghost0(c, o); };
    model.anim = new Anim(model);
    if (sp.weapon && sp.weapon !== 'lantern') model.anim.gripMin[1] = 1;
    if (sp.weapon === 'lantern') model.anim.gripMin[0] = 1;
    if (sp.book) model.anim.gripMin[0] = 0.8;
    (SC.humanoids = SC.humanoids || []).push(model); if (SC.humanoids.length > 400) SC.humanoids = SC.humanoids.filter(h => h.group.parent);   // every figure made, for checks (tests/clip.js)
    return model;
  };

  /* ---------- animation ----------
     Every frame a pose is chosen and the joints ease toward it. A pose only has to name the joints it cares about: the
     rest are worked out (collar bones from the upper arms, fingers from how hard the arm is working, toes from the foot,
     the second links of coat and trunk from the first). On top of that sit layers no pose has to think about: the head
     and chest turn to look at something, the body banks into a turn, cloth and hair lag behind, knees give on a landing. */
  const NAMES = ['hips', 'spine', 'spine2', 'chest', 'neck', 'head', 'hair', 'lock', 'clL', 'shL', 'elL', 'haL', 'fiL', 'thuL', 'clR', 'shR', 'elR', 'haR', 'fiR', 'thuR',
    'thL', 'shnL', 'ftL', 'toL', 'thR', 'shnR', 'ftR', 'toR', 'tailL', 'tailL2', 'tailR', 'tailR2', 'tailB', 'tailB2', 'sc1', 'sc2', 'sc3'];
  SC.JOINTS = NAMES;
  const ZERO = [0, 0, 0], REST = { sc1: [-1.12, 0, 0], sc2: [-0.25, 0, 0], sc3: [-0.1, 0, 0] }, _t = [0, 0, 0];
  const DERIVED = { spine2: 1, clL: 1, clR: 1, fiL: 1, fiR: 1, thuL: 1, thuR: 1, toL: 1, toR: 1, tailL2: 1, tailR2: 1, tailB2: 1 };
  function Anim(model) {
    this.m = model; this.cur = {}; NAMES.forEach(nm => { this.cur[nm] = [0, 0, 0]; });
    this.y = 0; this.baseY = model.bones.hips.position.y;
    this.grip = [0.2, 0.2]; this.gripMin = [0, 0];
    this.lk = null; this.lookYaw = 0; this.lookPitch = 0;
    this.sx = 0; this.sz = 0; this.svx = 0; this.svz = 0; this.bank = 0; this.tip = 0; this.dip = 0; this.dipV = 0;
    this.px = null; this.pz = 0; this.pyaw = 0; this.pf = 0; this.blinkT = 1 + Math.random() * 4;
  }
  /* look at a point in the world this frame (ask again next frame to keep looking) */
  Anim.prototype.lookAt = function (x, y, z, w) { const l = this.lk || (this.lk = { x: 0, y: 0, z: 0, w: 0, on: false }); l.x = x; l.y = y; l.z = z; l.w = w === undefined ? 1 : w; l.on = true; };
  Anim.prototype.land = function (k) { this.dipV += k; };
  function derive(nm, pose, an) {
    switch (nm) {
      case 'spine2': { const s = pose.spine || ZERO, c = pose.chest || ZERO; _t[0] = ((s[0] || 0) + (c[0] || 0)) * 0.25; _t[1] = ((s[1] || 0) + (c[1] || 0)) * 0.25; _t[2] = ((s[2] || 0) + (c[2] || 0)) * 0.25; return _t; }
      case 'clL': case 'clR': {
        const d = nm === 'clL' ? 1 : -1, sh = pose[d > 0 ? 'shL' : 'shR'] || ZERO, x = sh[0] || 0, z = (sh[2] || 0) * d;
        const elev = SC.clamp(0.2 * Math.max(0, -x - 1.3) + 0.28 * Math.max(0, z - 0.45), 0, 0.45), prot = x < 0 ? SC.clamp(-x, 0, 1.6) * 0.14 : -SC.clamp(x, 0, 1) * 0.12;
        _t[0] = 0; _t[1] = -d * prot; _t[2] = d * elev; return _t; }
      case 'fiL': case 'fiR': { const d = nm === 'fiL' ? 1 : -1, g = an.grip[d > 0 ? 0 : 1]; _t[0] = 0; _t[1] = 0; _t[2] = -d * (0.22 + 1.4 * g); return _t; }
      case 'thuL': case 'thuR': { const d = nm === 'thuL' ? 1 : -1, g = an.grip[d > 0 ? 0 : 1]; _t[0] = -0.45 * (1 - g); _t[1] = 0; _t[2] = -d * (0.1 + 0.85 * g); return _t; }
      case 'toL': case 'toR': { const L = nm === 'toL' ? 'L' : 'R', a = pose['th' + L] || ZERO, s = pose['shn' + L] || ZERO, f = pose['ft' + L] || ZERO;
        _t[0] = -0.7 * SC.clamp((a[0] || 0) + (s[0] || 0) + (f[0] || 0), 0, 1); _t[1] = 0; _t[2] = 0; return _t; }
      default: { const a = pose[nm.slice(0, -1)] || ZERO; _t[0] = (a[0] || 0) * 0.35; _t[1] = 0; _t[2] = (a[2] || 0) * 0.35; return _t; }
    }
  }
  const gripOf = (pose, L, el) => { const g = pose['grip' + L]; if (g !== undefined) return g; const e = pose[el]; return SC.clamp(((e ? -(e[0] || 0) : 0) - 0.8) / 0.7, 0, 1); };
  Anim.prototype.apply = function (pose, rate, dt) {
    const snap = rate >= 999, k = snap ? 1 : 1 - Math.exp(-rate * dt), M = this.m, b = M.bones, cur = this.cur, own2 = pose.spine2 !== undefined;
    // hands close as the arm works; a hand with a weapon in it never opens
    const kg = snap ? 1 : 1 - Math.exp(-16 * dt), g = this.grip;
    g[0] += (Math.max(this.gripMin[0], gripOf(pose, 'L', 'elL')) - g[0]) * kg; g[1] += (Math.max(this.gripMin[1], gripOf(pose, 'R', 'elR')) - g[1]) * kg;
    for (let i = 0; i < NAMES.length; i++) {
      const nm = NAMES[i], c = cur[nm]; let t = pose[nm], f = 1;
      if (!t) t = DERIVED[nm] ? derive(nm, pose, this) : REST[nm] || ZERO;
      else if (!own2 && (nm === 'spine' || nm === 'chest')) f = 0.75;
      c[0] += ((t[0] || 0) * f - c[0]) * k; c[1] += ((t[1] || 0) * f - c[1]) * k; c[2] += ((t[2] || 0) * f - c[2]) * k;
      b[nm].rotation.set(c[0], c[1], c[2]);
    }
    this.y += ((pose.y || 0) - this.y) * k;

    // how the body is really moving, read off where it was last frame
    const gp = M.group.position, gy = M.group.rotation.y;
    let fv = 0, sv = 0, w = 0, af = 0;
    if (!snap && this.px !== null && dt > 0.002) {
      let vx = (gp.x - this.px) / dt, vz = (gp.z - this.pz) / dt; const sp = Math.hypot(vx, vz);
      if (sp < 40) {
        if (sp > 14) { vx *= 14 / sp; vz *= 14 / sp; }
        fv = vx * Math.sin(gy) + vz * Math.cos(gy); sv = vx * Math.cos(gy) - vz * Math.sin(gy);
        w = SC.clamp(SC.angDiff(this.pyaw, gy) / dt, -10, 10); af = SC.clamp((fv - this.pf) / dt, -50, 50);
      }
    }
    if (snap) { this.sx = this.sz = this.svx = this.svz = this.bank = this.tip = this.dip = this.dipV = 0; this.lookYaw = this.lookPitch = 0; }
    if (dt > 0.002 || snap) { this.px = gp.x; this.pz = gp.z; this.pyaw = gy; this.pf = fv; }
    if (!snap) {
      // cloth and hair: a sprung weight that lags behind every start, stop and turn
      const h = Math.min(dt, 0.033), tx = SC.clamp(af * 0.02, -0.55, 0.55), tz = SC.clamp(-w * 0.085 - sv * 0.05, -0.6, 0.6);
      this.svx += ((tx - this.sx) * 70 - this.svx * 7.5) * h; this.sx += this.svx * h;
      this.svz += ((tz - this.sz) * 70 - this.svz * 7.5) * h; this.sz += this.svz * h;
      this.bank = SC.damp(this.bank, SC.clamp(-w * fv * 0.017, -0.3, 0.3), 7, dt);
      this.tip = SC.damp(this.tip, SC.clamp(af * 0.007, -0.14, 0.18), 5, dt);
      this.dipV += (-this.dip * 150 - this.dipV * 15) * h; this.dip += this.dipV * h;
      // looking: head first, then neck, then the chest comes round
      const l = this.lk; let ty = 0, tp = 0;
      if (l && l.on) {
        const hy = gp.y + 1.6 * M.spec.h, dx = l.x - gp.x, dz = l.z - gp.z, d = Math.hypot(dx, dz), a = SC.angDiff(gy, Math.atan2(dx, dz));
        if (d > 0.25 && Math.abs(a) < 2.1) { ty = SC.clamp(a, -1.15, 1.15) * l.w; tp = SC.clamp(-Math.atan2(l.y - hy, d), -0.55, 0.6) * l.w; }
        l.on = false;
      }
      this.lookYaw = SC.damp(this.lookYaw, ty, 8, dt); this.lookPitch = SC.damp(this.lookPitch, tp, 8, dt);
      if (M.blinks) { this.blinkT -= dt; if (this.blinkT < 0) { if (M.blink) { M.setBlink(false); this.blinkT = SC.rand(1.8, 5.2); } else { M.setBlink(true); this.blinkT = 0.1; } } }
    }
    const sx = this.sx, sz = this.sz, ly = this.lookYaw, lp = this.lookPitch, bk = this.bank, dp = Math.max(0, this.dip);
    let r;
    if (ly || lp) {
      r = b.head.rotation; r.set(r.x + lp * 0.5, r.y + ly * 0.45, r.z); r = b.neck.rotation; r.set(r.x + lp * 0.3, r.y + ly * 0.25, r.z);
      r = b.chest.rotation; r.set(r.x + lp * 0.2, r.y + ly * 0.2, r.z); r = b.spine2.rotation; r.y += ly * 0.1;
    }
    if (bk || this.tip) { r = b.hips.rotation; r.z += bk; b.spine.rotation.x += this.tip; b.spine2.rotation.z += bk * 0.4; r = b.head.rotation; r.set(r.x - this.tip * 0.6, r.y, r.z - bk * 0.8); }
    if (sx || sz) {
      r = b.tailB.rotation; r.set(r.x + sx, r.y, r.z + sz); r = b.tailB2.rotation; r.set(r.x + sx * 1.3, r.y, r.z + sz * 1.3);
      r = b.tailL.rotation; r.set(r.x + sx * 0.8, r.y, r.z + sz); r = b.tailL2.rotation; r.set(r.x + sx * 1.2, r.y, r.z + sz * 1.3);
      r = b.tailR.rotation; r.set(r.x + sx * 0.8, r.y, r.z + sz); r = b.tailR2.rotation; r.set(r.x + sx * 1.2, r.y, r.z + sz * 1.3);
      b.sc1.rotation.y += sz * 1.1; b.sc2.rotation.y += sz * 1.4; r = b.sc3.rotation; r.set(r.x - sx * 0.5, r.y + sz * 1.6, r.z);
      r = b.hair.rotation; r.set(r.x + sx * 0.7, r.y, r.z + sz * 0.8); r = b.lock.rotation; r.set(r.x - sx * 0.5, r.y, r.z + sz * 0.6);
    }
    if (dp > 0.001) {
      b.thL.rotation.x -= dp * 0.9; b.thR.rotation.x -= dp * 0.9; b.shnL.rotation.x += dp * 1.7; b.shnR.rotation.x += dp * 1.7; b.ftL.rotation.x -= dp * 0.8; b.ftR.rotation.x -= dp * 0.8;
      b.spine.rotation.x += dp * 0.35; b.clL.rotation.z += dp * 0.3; b.clR.rotation.z -= dp * 0.3;
    }
    b.hips.position.y = this.baseY + this.y - dp * 0.3;
  };
  SC.Anim = Anim;

  function mix(a, b, t) {
    const o = { y: SC.lerp(a.y || 0, b.y || 0, t) };
    for (let i = 0; i < NAMES.length; i++) {
      const nm = NAMES[i], pa = a[nm], pb = b[nm]; if (!pa && !pb) continue;
      if ((!pa || !pb) && DERIVED[nm]) continue;          // one side leaves it to be worked out: so does the blend
      const x = pa || REST[nm] || ZERO, z = pb || REST[nm] || ZERO;
      o[nm] = [SC.lerp(x[0] || 0, z[0] || 0, t), SC.lerp(x[1] || 0, z[1] || 0, t), SC.lerp(x[2] || 0, z[2] || 0, t)];
    }
    if (a.gripL !== undefined && b.gripL !== undefined) o.gripL = SC.lerp(a.gripL, b.gripL, t);
    if (a.gripR !== undefined && b.gripR !== undefined) o.gripR = SC.lerp(a.gripR, b.gripR, t);
    return o;
  }
  /* keys: [[time, pose], ...] */
  function clip(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return mix(keys[i - 1][1], keys[i][1], SC.smooth((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
    return keys[keys.length - 1][1];
  }
  SC.mixPose = mix; SC.clip = clip;

  const P = SC.pose = {};
  /* standing easy: the weight settled into the right hip, the left hand hooked in a coat pocket, the breath in the shoulders */
  P.idle = t => { const br = Math.sin(t * 1.35) * 0.018, sw = Math.sin(t * 0.43) + Math.sin(t * 0.23) * 0.6; return {
    hips: [0, 0.05, 0.02], spine: [0.015 + br * 0.6, -0.04, 0.02], chest: [0.05 + br, -0.03, 0], neck: [0.06, 0.02, 0], head: [0.07 - br * 0.5, 0.05 * sw, -0.03],
    shL: [0.16, 0.25, 0.2], elL: [-0.62, 0, 0], shR: [0.02, -0.1, -0.09], elR: [-0.36 - br, 0, 0],
    thL: [-0.08, 0, 0.09], shnL: [0.16, 0, 0], ftL: [-0.06, 0, 0], thR: [0.03, 0, -0.03], shnR: [0.03, 0, 0],
    tailL: [0.02, 0, 0.07], tailR: [0.04, 0, -0.04], tailB: [0.03 + br, 0, 0],
    sc1: [-1.18 + br * 1.5, 0, 0.02], sc2: [-0.22, 0, 0], sc3: [-0.12, Math.sin(t * 0.9) * 0.08, 0], y: -0.01 + br * 0.25, ftR: [-0.06, 0, 0]}; };
  /* the guard: bladed and upright, the lead hand pawing at chin height, the right glove parked on the jaw, the chin down;
     the weight rocks from hip to hip and the shoulders roll with it. GU is where the gloves sit, for anything that blends to it. */
  const GU = { shL: [-1.05, 0.18, 0.1], elL: [-1.6, 0, 0], shR: [-0.8, -0.15, -0.1], elR: [-2.3, 0, 0] };
  P.guard = t => { const w = Math.sin(t * 2.1), b = Math.sin(t * 4.2), p = Math.sin(t * 2.1 + 1.2); return {
    hips: [0.02, -0.55 + 0.05 * w, 0.04 * w], spine: [0.05, 0.18 - 0.03 * w, -0.035 * w], chest: [0.06, 0.2 - 0.03 * w, -0.02 * w], neck: [0.07, 0.1, 0], head: [0.1, 0.07, 0.03 * w],
    shL: [GU.shL[0] + 0.06 * p, GU.shL[1], GU.shL[2]], elL: [GU.elL[0] - 0.08 * p, 0, 0], haL: [0.12, 0, 0], shR: GU.shR.slice(), elR: [GU.elR[0] + 0.03 * w, 0, 0], haR: [0.2, 0, 0],
    thL: [-0.42, 0, 0.05], shnL: [0.52, 0, 0], ftL: [-0.12, 0, 0], thR: [0.3, 0, -0.07], shnR: [0.22, 0, 0], ftR: [-0.25, 0, 0],
    tailL: [0.05, 0, 0.08 + 0.03 * w], tailR: [0.08, 0, -0.08 + 0.03 * w], tailB: [0.1, 0, 0.04 * w],
    sc1: [-1.05, 0, 0.05 * w], sc2: [-0.28, 0, 0], sc3: [-0.12, Math.sin(t * 1.7) * 0.12, 0], y: -0.036 + 0.006 * b }; };
  /* the run: a fighter's roadwork. Upright, fists carried high and pumping short, the shoulders rolling over a hip that
     drops from side to side, the knee snapping through under the body. */
  const runLegs = (o, p, f, cf, sf) => { const a = Math.sin(p), c = Math.cos(p), kL = Math.pow(0.5 + 0.5 * Math.cos(p + 0.35), 1.6), kR = Math.pow(0.5 - 0.5 * Math.cos(p + 0.35), 1.6);
    o.thL = [(-0.82 * a * cf - 0.1 - 0.08 * c) * f, 0, 0.04 + 0.5 * a * sf * f]; o.shnL = [(0.26 + 1.1 * kL) * f, 0, 0]; o.ftL = [(0.32 * Math.max(0, -Math.sin(p - 0.4)) - 0.14 * Math.max(0, a)) * f, 0, 0];
    o.thR = [(0.82 * a * cf - 0.1 + 0.08 * c) * f, 0, -0.04 - 0.5 * a * sf * f]; o.shnR = [(0.26 + 1.1 * kR) * f, 0, 0]; o.ftR = [(0.32 * Math.max(0, Math.sin(p - 0.4)) - 0.14 * Math.max(0, -a)) * f, 0, 0];
    return o; };
  P.run = (ph, s) => { const a = Math.sin(ph), c = Math.cos(ph), f = SC.clamp(s, 0.25, 1.15); return runLegs({
    hips: [0.03 * f, -0.09 * a * f, 0.06 * c * f], spine: [0.1 * f, 0.03 * a * f, -0.04 * c * f], chest: [0.05 * f, 0.17 * a * f, 0.05 * a * f], neck: [0.04, -0.12 * a * f, 0], head: [0.06 - 0.1 * f, -0.05 * a * f, 0],
    clL: [0, -0.06 + 0.12 * a * f, 0.05 + 0.03 * c], clR: [0, 0.06 + 0.12 * a * f, -0.05 + 0.03 * c],
    shL: [-0.5 + 0.4 * a * f, 0.15, 0.1], elL: [-1.75 - 0.25 * a * f, 0, 0], shR: [-0.5 - 0.4 * a * f, -0.15, -0.1], elR: [-1.75 + 0.25 * a * f, 0, 0],
    tailL: [0.6 * f + 0.14 * Math.sin(ph * 2 + 0.8), 0, 0.22 * f + 0.06 * a], tailR: [0.6 * f - 0.14 * Math.sin(ph * 2 + 0.8), 0, -0.22 * f + 0.06 * a], tailB: [0.8 * f + 0.1 * Math.sin(ph * 2 + 1.6), 0, 0.08 * c],
    sc1: [-0.3 + 0.12 * Math.sin(ph * 2 + 0.6), 0.1 * c, 0], sc2: [0.06 * a, 0.18 * a, 0], sc3: [0.1 * c, -0.22 * c, 0],
    gripL: 0.85, gripR: 0.85, y: (-0.03 + 0.035 * Math.cos(ph * 2 - 0.5)) * f }, ph, f, 1, 0); };
  /* the enemies keep the gait they always had: a loose, arm-swinging run under the shamble and the Bruiser's charge */
  const run0 = (ph, s) => { const a = Math.sin(ph), c = Math.cos(ph), f = SC.clamp(s, 0.25, 1.15); return {
    hips: [0, -0.14 * a * f, 0], spine: [0.2 * f, 0, 0], chest: [0.1 * f, 0.26 * a * f, 0], neck: [0, -0.1 * a * f, 0], head: [-0.2 * f, 0, 0],
    shL: [0.85 * a * f, 0, 0.12], elL: [-1.25 - 0.35 * a, 0, 0], shR: [-0.85 * a * f, 0, -0.12], elR: [-1.25 + 0.35 * a, 0, 0],
    thL: [(-0.95 * a - 0.12) * f, 0, 0.03], shnL: [(0.22 + 1.15 * Math.max(0, c)) * f, 0, 0], ftL: [0.25 * Math.max(0, -a), 0, 0],
    thR: [(0.95 * a - 0.12) * f, 0, -0.03], shnR: [(0.22 + 1.15 * Math.max(0, -c)) * f, 0, 0], ftR: [0.25 * Math.max(0, a), 0, 0],
    tailL: [0.75 * f + 0.15 * c, 0, 0.3 * f], tailR: [0.75 * f - 0.15 * c, 0, -0.3 * f], tailB: [0.95 * f + 0.12 * Math.sin(ph * 2), 0, 0],
    sc1: [-0.12 + 0.1 * Math.sin(ph * 2), 0.12 * a, 0], sc2: [0.08 * c, 0.2 * c, 0], sc3: [0.12 * a, -0.25 * a, 0],
    y: -0.05 * f + 0.045 * Math.cos(ph * 2) * f }; };
  /* enemies shamble rather than run */
  P.shamble = (ph, s, t, fx, sx) => { const o = fx === undefined ? run0(ph, s * 0.6) : move0(ph, s * 0.6, fx, sx, 0); o.spine = [0.38, o.spine[1], Math.sin(ph) * 0.08]; o.head = [0.05, Math.sin(t * 0.9) * 0.25, 0.18];
    o.shL = [-0.35 + 0.3 * Math.sin(ph), 0, 0.12]; o.elL = [-0.55, 0, 0]; o.shR = [-0.35 - 0.3 * Math.sin(ph), 0, -0.12]; o.elR = [-0.55, 0, 0]; return o; };
  P.lurk = t => ({ spine: [0.36 + Math.sin(t * 1.3) * 0.03, 0, Math.sin(t * 0.7) * 0.05], chest: [0.1, 0, 0], head: [0.1, Math.sin(t * 0.9) * 0.3, 0.2],
    shL: [-0.2, 0, 0.1], elL: [-0.5, 0, 0], shR: [-0.2, 0, -0.1], elR: [-0.5, 0, 0], thL: [-0.12, 0, 0.08], shnL: [0.25, 0, 0], thR: [0.1, 0, -0.08], shnR: [0.2, 0, 0], y: -0.05 });

  /* the string: a snapped left jab off the lead, a straight right behind it with the hips turned through, and a boot to the
     belly to finish, thrown off a chambered knee with the body leaning back from it. The chin stays down behind a shoulder. */
  const A1w = { hips: [0.02, -0.66, 0.03], spine: [0.1, 0.16, -0.04], chest: [0.06, 0.14, 0], neck: [0.08, 0.14, 0], head: [0.12, 0.12, 0], clL: [0, -0.1, 0.1],
    shL: [-0.95, 0.2, 0.15], elL: [-1.95, 0, 0], shR: [-0.82, -0.15, -0.1], elR: [-2.35, 0, 0], thL: [-0.48, 0, 0.05], shnL: [0.62, 0, 0], ftL: [-0.16, 0, 0], thR: [0.32, 0, -0.07], shnR: [0.3, 0, 0], ftR: [-0.3, 0, 0], tailB: [0.15, 0, 0], sc1: [-0.95, 0, 0], y: -0.055 };
  const A1s = { hips: [0.04, -0.72, 0.02], spine: [0.1, 0.07, 0.05], chest: [0.08, 0.05, 0.04], neck: [0.1, 0.28, 0], head: [0.15, 0.3, 0.05], clL: [0, -0.32, 0.22],
    shL: [-1.6, 0.05, 0.55], elL: [-0.06, 0, 0], haL: [0.18, 0, 0], shR: [-0.85, -0.2, -0.08], elR: [-2.4, 0, 0], haR: [0.2, 0, 0],
    thL: [-0.62, 0, 0.06], shnL: [0.6, 0, 0], ftL: [-0.02, 0, 0], thR: [0.45, 0, -0.08], shnR: [0.12, 0, 0], ftR: [-0.3, 0, 0], tailL: [-0.1, 0, 0.1], tailR: [0.25, 0, -0.1], tailB: [0.35, 0, 0], sc1: [-0.6, 0.3, 0], y: -0.072 };
  const A2w = { hips: [0.02, -0.78, 0.04], spine: [0.1, 0.12, 0.06], chest: [0.06, 0.08, 0.04], neck: [0.08, 0.2, 0], head: [0.14, 0.22, -0.04], clR: [0, 0.05, -0.08],
    shL: [-1.2, 0.2, 0.3], elL: [-1.35, 0, 0], shR: [-0.6, -0.25, -0.18], elR: [-2.45, 0, 0], haR: [-0.25, 0, 0],
    thL: [-0.36, 0, 0.06], shnL: [0.4, 0, 0], thR: [0.26, 0, -0.08], shnR: [0.5, 0, 0], ftR: [-0.4, 0, 0], tailB: [0.15, 0, 0.1], sc1: [-1.0, 0.2, 0], y: -0.03, ftL: [-0.06, 0, 0]};
  const A2s = { hips: [0.05, 0.3, -0.04], spine: [0.12, 0.15, -0.06], chest: [0.1, 0.2, -0.04], neck: [0.1, -0.25, 0], head: [0.12, -0.35, -0.05], clR: [0, 0.32, -0.22],
    shR: [-1.62, -0.05, -0.62], elR: [-0.05, 0, 0], haR: [0.2, 0, 0], shL: [-0.85, 0.25, 0.15], elL: [-2.35, 0, 0], haL: [0.2, 0, 0],
    thL: [-0.62, 0, 0.06], shnL: [0.68, 0, 0], ftL: [-0.11, 0, 0], thR: [0.5, 0, -0.08], shnR: [0.22, 0, 0], ftR: [-0.2, 0, 0], tailL: [0.2, 0, 0.2], tailB: [0.35, 0, -0.2], tailR: [-0.1, 0, -0.2], sc1: [-0.5, -0.4, 0], y: -0.072 };
  const A3w = { hips: [-0.08, -0.25, 0], spine: [-0.05, 0.1, 0], chest: [0.04, 0.12, 0], neck: [0.06, 0.05, 0], head: [0.16, 0.05, 0],
    shL: [-1.1, 0.2, 0.1], elL: [-1.9, 0, 0], shR: [-0.85, -0.15, -0.1], elR: [-2.35, 0, 0],
    thL: [0.06, 0, 0.05], shnL: [0.32, 0, 0], ftL: [-0.3, 0, 0], thR: [-1.6, 0, -0.05], shnR: [2.1, 0, 0], ftR: [0.4, 0, 0], tailB: [0.1, 0, 0], tailR: [-0.5, 0, -0.3], sc1: [-0.9, 0, 0], y: -0.022 };
  const A3s = { hips: [-0.2, -0.15, 0], spine: [-0.16, 0.05, 0], chest: [-0.05, 0.08, 0], neck: [0.15, 0, 0], head: [0.25, 0.05, 0],
    shL: [-0.7, 0.1, 0.45], elL: [-1.3, 0, 0], shR: [-0.85, -0.15, -0.12], elR: [-2.3, 0, 0],
    thL: [0.22, 0, 0.05], shnL: [0.2, 0, 0], ftL: [-0.22, 0, 0], thR: [-1.45, 0, -0.03], shnR: [0.08, 0, 0], ftR: [-0.35, 0, 0], tailR: [-1.0, 0, -0.4], tailB: [0.4, 0, 0], tailL: [0.15, 0, 0.2], sc1: [-0.3, 0.3, 0], y: -0.01 };
  // the hook: a left to the body, thrown from the hips
  const A4w = { hips: [0, 0.75, 0], spine: [0.22, 0.3, 0.06], chest: [0.12, 0.45, 0], head: [-0.05, -1.05, 0], shL: [0.55, 0, 0.75], elL: [-1.6, 0, 0], shR: [-0.95, 0, -0.2], elR: [-1.95, 0, 0], thL: [0.15, 0, 0.12], shnL: [0.5, 0, 0], thR: [-0.5, 0, -0.12], shnR: [0.7, 0, 0], tailB: [0.3, 0, 0.3], sc1: [-0.9, -0.3, 0], y: -0.2 };
  const A4s = { hips: [0, -0.85, 0], spine: [0.26, -0.35, -0.08], chest: [0.14, -0.6, 0], head: [-0.05, 1.3, 0], shL: [-0.85, -0.95, 0.75], elL: [-1.55, 0, 0], haL: [0, 0, -0.3], shR: [0.35, 0, -0.45], elR: [-2.1, 0, 0], thL: [-0.55, 0, 0.16], shnL: [0.75, 0, 0], thR: [0.5, 0, -0.14], shnR: [0.35, 0, 0], ftR: [-0.4, 0, 0], tailB: [0.5, 0, -0.4], sc1: [-0.5, 0.6, 0], y: -0.2 };
  // the knee: off a run, both hands pulling down, one knee coming up through whatever is there
  const A5w = { spine: [0.5, 0, 0], chest: [0.2, 0, 0], head: [-0.5, 0, 0], shL: [-1.9, 0, 0.35], elL: [-0.7, 0, 0], shR: [-1.9, 0, -0.35], elR: [-0.7, 0, 0], thL: [-0.9, 0, 0.1], shnL: [1.3, 0, 0], thR: [0.5, 0, -0.1], shnR: [0.9, 0, 0], tailB: [1.1, 0, 0], sc1: [-0.2, 0, 0], y: -0.3 };
  const A5s = { hips: [-0.25, 0, 0], spine: [-0.1, 0, 0], chest: [0.1, 0, 0], head: [0.05, 0, 0], shL: [-0.7, 0, 0.3], elL: [-1.9, 0, 0], shR: [-0.7, 0, -0.3], elR: [-1.9, 0, 0], thL: [0.45, 0, 0.1], shnL: [0.5, 0, 0], ftL: [0.6, 0, 0], thR: [-1.85, 0, -0.05], shnR: [2.2, 0, 0], ftR: [0.5, 0, 0], tailB: [0.2, 0, 0], tailL: [0.4, 0, 0.5], tailR: [0.4, 0, -0.5], sc1: [-0.1, 0, 0], y: 0.05 };
  // the riser: up out of a roll with an elbow leading
  const A6w = { hips: [0, -0.6, 0], spine: [0.85, -0.2, 0], chest: [0.3, -0.3, 0], head: [-0.6, 0.6, 0], shL: [-0.5, 0, 0.4], elL: [-1.9, 0, 0], shR: [0.4, 0, -0.5], elR: [-2.2, 0, 0], thL: [-1.5, 0, 0.15], shnL: [1.9, 0, 0], thR: [-0.5, 0, -0.15], shnR: [1.6, 0, 0], ftR: [0.5, 0, 0], tailB: [1.2, 0, 0], sc1: [-0.3, 0, 0], y: -0.55 };
  const A6s = { hips: [0, 0.7, 0], spine: [-0.3, 0.25, 0], chest: [-0.22, 0.4, 0], head: [0.35, -0.9, 0], clR: [0, 0, -0.45], shR: [-2.75, 0.3, -0.35], elR: [-2.3, 0, 0], shL: [0.45, 0, 0.55], elL: [-1.3, 0, 0], thL: [-0.15, 0, 0.1], shnL: [0.12, 0, 0], ftL: [0.45, 0, 0], toL: [-0.6, 0, 0], thR: [-0.75, 0, -0.1], shnR: [1.2, 0, 0], tailB: [-0.3, 0, 0], sc1: [0.5, -0.4, 0], y: 0.14 };
  // the stomp: on somebody already down, a knee up and a heel through
  const A7w = { spine: [0.2, 0, 0], chest: [0.05, 0, 0], head: [0.45, 0, 0], shL: [-0.9, 0, 0.6], elL: [-1.2, 0, 0], shR: [0.4, 0, -0.6], elR: [-1.0, 0, 0], thL: [-0.1, 0, 0.1], shnL: [0.3, 0, 0], thR: [-1.75, 0, -0.1], shnR: [1.9, 0, 0], ftR: [0.4, 0, 0], tailB: [0.4, 0, 0], y: 0.04 };
  const A7s = { spine: [0.55, 0, 0], chest: [0.2, 0, 0], head: [0.5, 0, 0], shL: [0.5, 0, 0.7], elL: [-0.9, 0, 0], shR: [0.6, 0, -0.7], elR: [-0.9, 0, 0], thL: [-0.55, 0, 0.1], shnL: [1.0, 0, 0], thR: [-0.55, 0, -0.1], shnR: [0.25, 0, 0], ftR: [0.7, 0, 0], tailB: [0.7, 0, 0], sc1: [-0.6, 0, 0], y: -0.3 };
  [A4w, A4s, A5w, A5s, A6w, A6s, A7w, A7s].forEach(p => { p.gripL = 1; p.gripR = 1; });
  /* 0 jab, 1 cross, 2 the kick that ends the string, 3 the PAST DUE leap, 4 hook, 5 running knee, 6 riser out of a dodge */
  P.attack = (i, t) => {
    const g = P.guard(0);
    if (i === 0) return clip([[0, g], [0.05, A1w], [0.1, A1s], [0.18, A1s], [0.33, g]], t);
    if (i === 1) return clip([[0, g], [0.08, A2w], [0.16, A2s], [0.25, A2s], [0.5, g]], t);
    if (i === 2) return clip([[0, g], [0.1, A3w], [0.19, A3s], [0.34, A3s], [0.6, g]], t);
    if (i === 4) return clip([[0, g], [0.07, A4w], [0.14, A4s], [0.26, A4s], [0.44, g]], t);
    if (i === 5) return clip([[0, A5w], [0.08, A5w], [0.15, A5s], [0.3, A5s], [0.5, g]], t);
    if (i === 6) return clip([[0, A6w], [0.07, A6w], [0.15, A6s], [0.34, A6s], [0.55, g]], t);
    if (i === 7) return clip([[0, g], [0.1, A7w], [0.2, A7s], [0.32, A7s], [0.5, g]], t);
    return clip([[0, g], [0.16, P.leap], [0.3, P.slamDown], [0.52, P.slamDown], [0.8, g]], t);
  };
  /* athletics: over a low wall, up onto a high one, feet-first along the ground */
  const V0 = { spine: [0.65, 0, 0], chest: [0.2, 0, 0], head: [-0.55, 0, 0], shL: [-1.35, 0, 0.25], elL: [-0.25, 0, 0], shR: [0.7, 0, -0.35], elR: [-0.9, 0, 0], thL: [-1.25, 0, 0.1], shnL: [1.5, 0, 0], thR: [-0.4, 0, -0.1], shnR: [1.1, 0, 0], tailB: [0.9, 0, 0], sc1: [-0.6, 0, 0], y: -0.18 };
  const V1 = { hips: [0, 1.0, 0.35], spine: [0.35, -0.3, 0], chest: [0.1, -0.3, 0], head: [-0.2, -0.6, 0], shL: [-0.35, 0, 0.15], elL: [-0.05, 0, 0], shR: [-0.4, 0, -1.25], elR: [-0.5, 0, 0], thL: [-1.6, 0, 0.35], shnL: [1.9, 0, 0], thR: [-1.45, 0, 0.1], shnR: [1.8, 0, 0], tailB: [0.6, 0, 0.6], tailL: [0.5, 0, 0.6], sc1: [-0.4, -0.5, 0], y: 0.05 };
  const V2 = { spine: [0.5, 0, 0], chest: [0.15, 0, 0], head: [-0.45, 0, 0], shL: [-0.9, 0, 0.45], elL: [-0.6, 0, 0], shR: [-0.6, 0, -0.55], elR: [-0.7, 0, 0], thL: [-1.0, 0, 0.1], shnL: [1.4, 0, 0], thR: [0.35, 0, -0.1], shnR: [0.9, 0, 0], tailB: [0.8, 0, 0], sc1: [-0.5, 0, 0], y: -0.3 };
  P.vault = k => clip([[0, V0], [0.3, V0], [0.42, V1], [0.68, V1], [0.86, V2], [1, V2]], k);
  const C0 = { spine: [0.05, 0, 0], chest: [-0.05, 0, 0], head: [0.45, 0, 0], shL: [-3.0, 0, 0.2], elL: [-0.15, 0, 0], shR: [-3.0, 0, -0.2], elR: [-0.15, 0, 0], thL: [-0.5, 0, 0.1], shnL: [0.9, 0, 0], thR: [0.2, 0, -0.1], shnR: [0.4, 0, 0], tailB: [-0.1, 0, 0], y: 0.05 };
  const C1 = { spine: [0.3, 0, 0], chest: [0.1, 0, 0], head: [0.15, 0, 0], shL: [-2.2, 0, 0.35], elL: [-1.5, 0, 0], shR: [-2.2, 0, -0.35], elR: [-1.5, 0, 0], thL: [-1.4, 0, 0.1], shnL: [1.8, 0, 0], thR: [-0.2, 0, -0.1], shnR: [0.9, 0, 0], tailB: [0.3, 0, 0], y: -0.1 };
  const C2 = { spine: [0.75, 0, 0], chest: [0.3, 0, 0], head: [-0.5, 0, 0], shL: [-0.4, 0, 0.45], elL: [-0.9, 0, 0], shR: [-0.4, 0, -0.45], elR: [-0.9, 0, 0], thL: [-1.7, 0, 0.15], shnL: [2.1, 0, 0], thR: [-0.9, 0, -0.1], shnR: [1.9, 0, 0], tailB: [1.0, 0, 0], y: -0.5 };
  P.climbUp = k => clip([[0, C0], [0.22, C0], [0.5, C1], [0.72, C2], [0.9, C2], [1, V2]], k);
  P.slide = t => ({ hips: [-0.85, 0, 0.1], spine: [0.7, 0, 0], chest: [0.2, 0, 0], head: [0.15, Math.sin(t * 20) * 0.03, 0], shL: [0.4, 0, 0.9], elL: [-0.4, 0, 0], shR: [-1.4, 0, -0.3], elR: [-0.6, 0, 0],
    thL: [-0.65, 0, 0.12], shnL: [0.15, 0, 0], ftL: [-0.3, 0, 0], thR: [0.15, 0, -0.15], shnR: [1.7, 0, 0], tailB: [-0.9, 0, 0], tailL: [-0.6, 0, 0.4], tailR: [-0.6, 0, -0.4], sc1: [0.8, 0.2, 0], y: -0.74 });
  P.sprint = (ph, s) => { const o = P.run(ph, 1.15), lean = 0.18 * SC.clamp(s - 1, 0, 0.4) / 0.4; o.spine = [(o.spine ? o.spine[0] : 0) + lean, o.spine ? o.spine[1] : 0, o.spine ? o.spine[2] : 0]; o.head = [(o.head ? o.head[0] : 0) - lean * 0.8, o.head ? o.head[1] : 0, 0]; return o; };
  P.ATTACK = [{ dur: 0.34, hit: 0.1, chain: 0.17 }, { dur: 0.5, hit: 0.16, chain: 0.25 }, { dur: 0.62, hit: 0.2, chain: 0.42 }, { dur: 0.82, hit: 0.3, chain: 9 },
    { dur: 0.42, hit: 0.13, chain: 0.21 }, { dur: 0.5, hit: 0.14, chain: 0.3 }, { dur: 0.55, hit: 0.14, chain: 0.32 }, { dur: 0.5, hit: 0.2, chain: 0.34 }];
  /* the landing roll: over the right shoulder on a slant, and up out of it already running */
  /* how high the hips ride through the roll: down onto the shoulder, up over it, down along the back, up onto the feet */
  const ROLLY = [-0.42, -0.39, -0.36, -0.37, -0.39, -0.22, -0.14, -0.28, -0.53, -0.7, -0.78, -0.78, -0.69, -0.53, -0.37, -0.25, -0.16, -0.11, -0.1, -0.1, -0.085];
  P.roll = k => { const r = SC.clamp(k / 0.78, 0, 1), ri = SC.clamp(k, 0, 1) * 20, r0 = Math.min(19, ri | 0), e = SC.smooth(r), u = SC.smooth(SC.clamp((k - 0.62) / 0.38, 0, 1)), s = Math.sin(r * Math.PI), q = 1 - u, cb = Math.max(0, Math.sin(Math.PI * SC.clamp((k - 0.3) / 0.38, 0, 1))); return {
    hips: [e * Math.PI * 2, 0.25 * s, 0.5 * s], spine: [0.85 * q + 0.2 * u, 0, -0.25 * s], chest: [0.45 * q + 0.1 * u, 0.2 * s, 0], neck: [0.2 * q, 0, 0], head: [0.5 * q - 0.15 * u, -0.3 * s, 0],
    shL: [-1.3 * q - 0.6 * u, 0, 0.35 * q + 0.1 * u], elL: [-1.3 * q - 1.6 * u, 0, 0], shR: [-0.5 * q - 0.6 * u, 0.5 * s, -0.55 * q - 0.1 * u], elR: [-1.9 * q - 1.7 * u, 0, 0],
    thL: [-2.1 * q - 0.7 * u, 0, 0.15], shnL: [2.3 * q + 1.0 * u, 0, 0], thR: [-1.5 * q + 0.35 * u, 0, -0.2 * q], shnR: [2.3 * q + 0.7 * u, 0, 0], ftR: [0.3 * q - 0.3 * u, 0, 0],
    tailB: [1.3 * q + 0.6 * u - 2.2 * cb, 0, 0], tailL: [1.0 * q + 0.4 * u - 1.8 * cb, 0, 0.5], tailR: [1.0 * q + 0.4 * u - 1.8 * cb, 0, -0.5], sc1: [-0.2 * q - 0.3 * u, 0.4 * s, 0], gripL: 0.9, gripR: 0.9, y: SC.lerp(ROLLY[r0], ROLLY[r0 + 1], ri - r0) }; };
  /* the dodge: a slip and a duck. Dip off the line to the right, weave under whatever was coming, come up on the left
     with the gloves never leaving the face, the feet shuffling in behind. k runs 0..1 over the dodge */
  const SL1 = { hips: [0.05, -0.5, -0.06], spine: [0.3, 0.1, 0.28], chest: [0.1, 0.1, 0.1], neck: [0.05, 0, -0.12], head: [-0.1, 0.05, -0.22],
    shL: [-1.15, 0.25, 0.05], elL: [-2.1, 0, 0], shR: [-0.95, -0.2, -0.05], elR: [-2.35, 0, 0],
    thL: [-0.95, 0, 0.1], shnL: [1.35, 0, 0], ftL: [-0.45, 0, 0], thR: [0.25, 0, -0.12], shnR: [1.15, 0, 0], ftR: [-0.75, 0, 0], tailB: [0.4, 0, -0.3], tailL: [0.3, 0, 0.4], tailR: [0.2, 0, -0.2], sc1: [-0.4, 0.4, 0], y: -0.2 };
  const SL2 = { hips: [0.1, -0.3, 0], spine: [0.55, 0, 0.02], chest: [0.18, 0, 0], neck: [-0.1, 0, 0], head: [-0.35, 0, 0],
    shL: [-1.55, 0.3, 0.12], elL: [-2.05, 0, 0], shR: [-1.45, -0.3, -0.12], elR: [-2.2, 0, 0],
    thL: [-1.15, 0, 0.1], shnL: [1.7, 0, 0], ftL: [-0.65, 0, 0], thR: [0.2, 0, -0.1], shnR: [1.55, 0, 0], ftR: [-0.95, 0, 0], tailB: [0.9, 0, 0], tailL: [0.6, 0, 0.5], tailR: [0.6, 0, -0.5], sc1: [-0.1, 0, 0], y: -0.305 };
  const SL3 = { hips: [0.04, -0.45, 0.06], spine: [0.25, 0.12, -0.24], chest: [0.08, 0.12, -0.08], neck: [0.05, 0.05, 0.1], head: [0, 0.05, 0.2],
    shL: [-1.2, 0.2, 0.12], elL: [-1.9, 0, 0], shR: [-0.9, -0.2, -0.1], elR: [-2.35, 0, 0],
    thL: [-0.6, 0, 0.06], shnL: [0.85, 0, 0], ftL: [-0.29, 0, 0], thR: [0.1, 0, -0.06], shnR: [0.75, 0, 0], ftR: [-0.5, 0, 0], tailB: [0.4, 0, 0.3], tailL: [0.2, 0, 0.2], tailR: [0.3, 0, -0.4], sc1: [-0.6, -0.4, 0], y: -0.09 };
  P.slip = k => { const g = P.guard(0); return clip([[0, g], [0.24, SL1], [0.52, SL2], [0.78, SL3], [1, g]], k); };
  /* the backstep: a pull, the head drawn back out of range over the rear foot, the gloves still up */
  const PB = { hips: [-0.1, -0.55, 0], spine: [-0.2, 0.18, 0], chest: [-0.1, 0.2, 0], neck: [0.15, 0.1, 0], head: [0.3, 0.07, 0],
    shL: [-1.2, 0.2, 0.12], elL: [-1.85, 0, 0], shR: [-0.9, -0.15, -0.1], elR: [-2.35, 0, 0],
    thL: [-0.25, 0, 0.06], shnL: [0.15, 0, 0], ftL: [-0.2, 0, 0], thR: [0.2, 0, -0.08], shnR: [0.6, 0, 0], ftR: [-0.5, 0, 0], tailB: [-0.2, 0, 0], tailL: [-0.1, 0, 0.3], tailR: [-0.1, 0, -0.3], sc1: [-1.3, 0, 0], y: -0.024 };
  P.pull = k => { const g = P.guard(0); return clip([[0, g], [0.3, PB], [0.7, PB], [1, g]], k); };

  P.dash = () => ({ spine: [0.75, 0, 0], chest: [0.2, 0, 0], head: [-0.75, 0, 0], shL: [1.1, 0, 0.35], elL: [-0.3, 0, 0], shR: [1.1, 0, -0.35], elR: [-0.3, 0, 0], thL: [-1.15, 0, 0], shnL: [1.2, 0, 0], thR: [0.75, 0, 0], shnR: [0.5, 0, 0], tailB: [1.4, 0, 0], tailL: [1.2, 0, 0.4], tailR: [1.2, 0, -0.4], sc1: [0.1, 0, 0], y: -0.3 });
  P.hurt = s => ({ spine: [-0.25, 0.25 * s, 0.1 * s], chest: [-0.15, 0.2 * s, 0], neck: [-0.1, 0, 0], head: [-0.5, 0.35 * s, -0.15 * s], shL: [-0.7, 0.2, 0.55], elL: [-1.5, 0, 0], shR: [-0.35, 0, -0.6], elR: [-1.1, 0, 0],
    thL: [-0.4, 0, 0.12], shnL: [0.85, 0, 0], thR: [0.15, 0, -0.1], shnR: [0.9, 0, 0], ftR: [-0.65, 0, 0], sc1: [-0.3, 0.4, 0], gripL: 0.3, gripR: 0.3, y: -0.02 });
  /* out cold: on his back and half turned, one arm thrown up past his head, the other across his chest, a knee fallen open */
  P.down = () => ({ hips: [-1.48, 0.12, 0], spine: [0.08, 0.1, 0.05], chest: [0.05, 0.1, 0], neck: [0, -0.2, 0], head: [-0.1, -0.55, 0.15], shL: [-2.5, 0, 0.55], elL: [-0.9, 0, 0], shR: [-0.95, 0.5, -0.15], elR: [-1.9, 0, 0],
    thL: [-0.4, 0, 0.4], shnL: [0.65, 0, 0], thR: [-0.05, 0, -0.08], shnR: [0.15, 0, 0], ftR: [0.5, 0, 0], tailB: [-0.3, 0, 0], tailL: [-0.2, 0, 0.6], sc1: [-0.1, -0.7, 0], gripL: 0.2, gripR: 0.4, y: -0.8 });
  P.sit = () => ({ hips: [-0.5, 0, 0], spine: [0.5, 0, 0], chest: [0.3, 0, 0], head: [0.3, 0, 0], shL: [0.5, 0, 0.3], elL: [-0.4, 0, 0], shR: [-0.6, 0, -0.2], elR: [-1.2, 0, 0], thL: [-1.1, 0, 0.2], shnL: [1.5, 0, 0], thR: [-0.9, 0, -0.2], shnR: [1.0, 0, 0], sc1: [-1.2, 0, 0], y: -0.72 });
  P.kneel = () => ({ spine: [0.42, 0, 0], chest: [0.15, 0, 0], head: [0.3, 0, 0], shL: [-1.15, 0, 0.1], elL: [-0.45, 0, 0], shR: [-0.2, 0, -0.2], elR: [-1.3, 0, 0], thL: [-1.5, 0, 0.1], shnL: [1.6, 0, 0], thR: [0.15, 0, -0.1], shnR: [1.6, 0, 0], ftR: [0.6, 0, 0], tailB: [0.9, 0, 0], tailL: [0.3, 0, 0.5], tailR: [0.7, 0, -0.3], sc1: [-1.2, 0, 0], y: -0.46 });
  P.stunned = t => ({ spine: [0.3 + Math.sin(t * 3) * 0.12, 0, Math.sin(t * 2.2) * 0.2], chest: [0.15, 0, 0], head: [0.4, Math.sin(t * 2.6) * 0.5, Math.sin(t * 3.1) * 0.3], shL: [0.05, 0, 0.2], elL: [-0.15, 0, 0], shR: [0.05, 0, -0.2], elR: [-0.15, 0, 0], thL: [-0.3, 0, 0.15], shnL: [0.7, 0, 0], thR: [-0.2, 0, -0.15], shnR: [0.6, 0, 0], y: -0.2 });
  P.bound = t => ({ spine: [-0.15 + Math.sin(t * 17) * 0.05, Math.sin(t * 13) * 0.08, 0], head: [-0.4, Math.sin(t * 9) * 0.3, 0], shL: [0.15, 0, -0.05], elL: [-0.1, 0, 0], shR: [0.15, 0, 0.05], elR: [-0.1, 0, 0], thL: [0, 0, 0.02], shnL: [0.1, 0, 0], thR: [0, 0, -0.02], shnR: [0.1, 0, 0], y: 0.06 + Math.sin(t * 15) * 0.01 });
  // enemy strikes
  const Sw = { hips: [0, -0.4, 0], spine: [-0.1, -0.3, 0], chest: [-0.1, -0.4, 0], head: [0.1, 0.6, 0], shR: [-2.7, 0, -0.4], elR: [-1.0, 0, 0], shL: [-0.9, 0, 0.3], elL: [-1.0, 0, 0], thL: [-0.4, 0, 0.1], shnL: [0.5, 0, 0], thR: [0.3, 0, -0.1], shnR: [0.4, 0, 0], y: -0.08, ftL: [-0.45, 0, 0]};
  const Ss = { hips: [0, 0.5, 0], spine: [0.55, 0.3, 0], chest: [0.2, 0.4, 0], head: [-0.4, -0.7, 0], shR: [-0.75, 0, 0.35], elR: [-0.15, 0, 0], shL: [0.5, 0, 0.4], elL: [-0.8, 0, 0], thL: [-0.8, 0, 0.1], shnL: [0.9, 0, 0], thR: [0.5, 0, -0.1], shnR: [0.3, 0, 0], y: -0.2 };
  P.swing = k => k < 0 ? mix(P.lurk(0), Sw, SC.smooth(SC.clamp(1 + k, 0, 1))) : mix(Sw, Ss, SC.smooth(SC.clamp(k * 5, 0, 1)));
  const Lw = { spine: [0.6, -0.3, 0], chest: [0.2, -0.3, 0], head: [-0.5, 0.5, 0], shR: [0.6, 0, -0.3], elR: [-1.6, 0, 0], shL: [-0.8, 0, 0.3], elL: [-1.0, 0, 0], thL: [-0.9, 0, 0.1], shnL: [1.3, 0, 0], thR: [-0.3, 0, -0.1], shnR: [1.2, 0, 0], y: -0.38 };
  const Ls = { spine: [0.5, 0.3, 0], chest: [0.1, 0.4, 0], head: [-0.5, -0.6, 0], shR: [-1.55, 0, 0.1], elR: [-0.05, 0, 0], shL: [0.9, 0, 0.3], elL: [-0.4, 0, 0], thL: [-1.0, 0, 0], shnL: [0.9, 0, 0], thR: [0.8, 0, 0], shnR: [0.2, 0, 0], y: -0.3 };
  P.lunge = k => k < 0 ? mix(P.lurk(0), Lw, SC.smooth(SC.clamp(1 + k, 0, 1))) : mix(Lw, Ls, SC.smooth(SC.clamp(k * 6, 0, 1)));
  const Ow = { spine: [-0.35, 0, 0], chest: [-0.2, 0, 0], head: [0.3, 0, 0], shR: [-2.9, 0, -0.15], elR: [-0.5, 0, 0], shL: [-2.9, 0, 0.15], elL: [-0.5, 0, 0], thL: [-0.3, 0, 0.15], shnL: [0.4, 0, 0], thR: [0.2, 0, -0.15], shnR: [0.3, 0, 0], y: 0.02 };
  const Os = { spine: [0.85, 0, 0], chest: [0.3, 0, 0], head: [-0.6, 0, 0], shR: [-0.9, 0, 0.1], elR: [-0.1, 0, 0], shL: [-0.9, 0, -0.1], elL: [-0.1, 0, 0], thL: [-0.9, 0, 0.2], shnL: [1.1, 0, 0], thR: [-0.2, 0, -0.2], shnR: [0.9, 0, 0], y: -0.34 };
  P.slam = k => k < 0 ? mix(P.lurk(0), Ow, SC.smooth(SC.clamp(1 + k, 0, 1))) : mix(Ow, Os, SC.smooth(SC.clamp(k * 6, 0, 1)));
  // powers
  /* ember: up off both feet with the right cocked behind the ear and the left out to aim it, then down behind it, an
     overhand driven into the pavement from a split stance */
  P.leap = { hips: [-0.1, -0.35, 0], spine: [-0.12, -0.2, 0.05], chest: [-0.1, -0.3, 0], neck: [0.1, 0.3, 0], head: [0.35, 0.3, 0],
    clR: [0, -0.2, -0.3], shR: [-2.5, -0.3, -0.55], elR: [-2.0, 0, 0], haR: [-0.4, 0, 0], shL: [-1.25, 0.2, 0.3], elL: [-0.5, 0, 0],
    thL: [-1.45, 0, 0.12], shnL: [2.0, 0, 0], ftL: [0.3, 0, 0], thR: [-0.4, 0, -0.1], shnR: [1.4, 0, 0], ftR: [0.5, 0, 0],
    tailB: [-0.5, 0, 0], tailL: [-0.3, 0, 0.6], tailR: [-0.3, 0, -0.6], sc1: [0.4, 0.3, 0], y: 0.06 };
  P.slamDown = { hips: [0.15, 0.35, 0], spine: [0.55, 0.2, -0.1], chest: [0.25, 0.3, 0], neck: [0.05, -0.2, 0], head: [-0.25, -0.3, 0],
    clR: [0, 0.3, -0.15], shR: [-0.95, 0.1, -0.35], elR: [-0.12, 0, 0], haR: [0.4, 0, 0], shL: [0.5, 0, 0.45], elL: [-1.7, 0, 0],
    thL: [-1.25, 0, 0.18], shnL: [1.5, 0, 0], ftL: [-0.4, 0, 0], thR: [0.55, 0, -0.15], shnR: [1.25, 0, 0], ftR: [-1.3, 0, 0],
    tailB: [1.0, 0, 0], tailL: [0.55, 0, 0.6], tailR: [0.7, 0, -0.5], sc1: [-1.6, -0.3, 0], y: -0.285 };
  /* shade: the collar comes up, a forearm across the face and the coat flung out behind, and he is gone; he comes back
     out of the dark behind them on his toes, a right elbow rising through the jaw */
  P.cloak = { hips: [0, -0.45, 0], spine: [0.22, -0.15, 0.05], chest: [0.1, -0.3, 0], neck: [0.2, 0.3, 0], head: [0.35, 0.35, 0.1],
    clR: [0, 0.3, -0.25], shR: [-1.45, 0.6, 0.15], elR: [-2.2, 0, 0], haR: [0.3, 0, 0], shL: [0.45, 0, 0.55], elL: [-0.3, 0, 0],
    thL: [-0.7, 0, 0.1], shnL: [1.15, 0, 0], thR: [0.25, 0, -0.1], shnR: [1.0, 0, 0], ftR: [-0.8, 0, 0],
    tailL: [0.7, 0, 1.2], tailB: [0.6, 0, 0.4], tailR: [0.3, 0, -0.5], sc1: [0.2, 0.6, 0], y: -0.147, ftL: [-0.45, 0, 0]};
  P.riseSlash = { hips: [0, 0.6, 0], spine: [0.05, 0.25, -0.08], chest: [-0.02, 0.3, -0.05], neck: [0.05, -0.4, 0], head: [0.1, -0.45, -0.05],
    clR: [0, 0.3, -0.35], shR: [-2.1, -0.4, -0.35], elR: [-2.55, 0, 0], haR: [0.2, 0, 0], shL: [-0.85, 0.25, 0.12], elL: [-2.3, 0, 0],
    thL: [-0.45, 0, 0.08], shnL: [0.4, 0, 0], thR: [0.35, 0, -0.08], shnR: [0.15, 0, 0], ftR: [-0.05, 0, 0],
    tailB: [0.3, 0, -0.3], tailR: [0.2, 0, -0.4], sc1: [-0.4, -0.5, 0], y: -0.02 };
  /* tether: the left hand cocked across to the right shoulder, flung out backhand with the palm open, then the line hauled
     in hand over hand with the lead heel dug in */
  P.castWind = { hips: [0, -0.5, 0], spine: [0.12, -0.2, 0.06], chest: [0.06, -0.35, 0], neck: [0.05, 0.4, 0], head: [0.1, 0.5, 0],
    clL: [0, -0.3, 0.1], shL: [-1.0, -0.5, -0.45], elL: [-2.1, 0, 0], haL: [-0.5, 0, 0], shR: [-0.55, 0, -0.25], elR: [-1.5, 0, 0],
    thL: [-0.25, 0, 0.12], shnL: [0.55, 0, 0], thR: [0.35, 0, -0.12], shnR: [0.6, 0, 0], ftR: [-0.6, 0, 0], tailB: [0.2, 0, 0.2], sc1: [-0.8, 0.3, 0], y: -0.035, ftL: [-0.3, 0, 0]};
  P.castThrow = { hips: [0, 0.2, 0], spine: [0.15, 0.05, -0.05], chest: [0.08, 0.1, 0], neck: [0.05, -0.15, 0], head: [0.05, -0.2, 0],
    clL: [0, -0.25, 0.15], shL: [-1.5, 0.3, 0.25], elL: [-0.06, 0, 0], haL: [0.35, 0, -0.3], fiL: [0, 0, 0.25], thuL: [-0.8, 0, 0.2], shR: [0.3, 0, -0.3], elR: [-1.3, 0, 0],
    thL: [-0.65, 0, 0.12], shnL: [0.6, 0, 0], thR: [0.45, 0, -0.12], shnR: [0.25, 0, 0], ftR: [-0.4, 0, 0], tailL: [0.4, 0, 0.5], tailB: [0.5, 0, 0], sc1: [-0.3, -0.4, 0], y: -0.09 };
  P.castYank = { hips: [-0.08, -0.3, 0], spine: [-0.22, -0.1, 0], chest: [-0.12, -0.15, 0], neck: [0.15, 0.2, 0], head: [0.2, 0.25, 0],
    shL: [0.35, 0, 0.2], elL: [-1.7, 0, 0], shR: [-1.15, 0.1, -0.05], elR: [-0.5, 0, 0],
    thL: [-0.65, 0, 0.12], shnL: [0.12, 0, 0], ftL: [-0.3, 0, 0], thR: [0.15, 0, -0.12], shnR: [0.75, 0, 0], ftR: [-0.5, 0, 0],
    tailB: [-0.1, 0, 0], tailL: [0.2, 0, 0.3], sc1: [-0.6, 0, 0], y: -0.097 };
  /* the uppercut: the right shoulder dropped toward the rear hip, then the fist brought up the middle with the elbow in,
     feet planted and the rear heel turning */
  P.uppercutW = { hips: [0.05, -0.65, 0], spine: [0.32, 0.05, 0.22], chest: [0.15, 0.1, 0.1], neck: [0, 0.2, 0], head: [-0.15, 0.25, -0.2],
    shL: [-1.1, 0.2, 0.15], elL: [-1.9, 0, 0], shR: [0.25, 0, -0.15], elR: [-1.6, 0, 0],
    thL: [-0.7, 0, 0.08], shnL: [1.0, 0, 0], thR: [0.3, 0, -0.1], shnR: [0.9, 0, 0], ftR: [-0.85, 0, 0], tailB: [0.5, 0, 0], sc1: [-0.6, 0.3, 0], y: -0.115, ftL: [-0.35, 0, 0]};
  P.uppercut = { hips: [-0.02, 0.45, 0], spine: [-0.05, 0.2, -0.12], chest: [-0.08, 0.25, -0.06], neck: [0.05, -0.3, 0], head: [0.05, -0.35, 0.05],
    clR: [0, 0.25, -0.3], shR: [-1.0, -0.2, -0.12], elR: [-1.5, 0, 0], haR: [-0.2, 0, 0], shL: [-0.85, 0.2, 0.15], elL: [-2.3, 0, 0],
    thL: [-0.35, 0, 0.06], shnL: [0.2, 0, 0], thR: [0.3, 0, -0.08], shnR: [0.1, 0, 0], ftR: [-0.05, 0, 0], tailB: [-0.2, 0, 0], tailR: [-0.2, 0, -0.3], sc1: [0.3, -0.3, 0], y: 0.03 };
  /* the finisher: a fistful of collar, the dip, the uppercut, a look down at what is left, and the tie put straight */
  const FGRAB = { hips: [0.02, -0.45, 0], spine: [0.15, 0.1, 0], chest: [0.1, 0.12, 0], neck: [0.05, 0.15, 0], head: [0.12, 0.1, 0], clL: [0, -0.3, 0.12],
    shL: [-1.45, 0.1, 0.15], elL: [-0.55, 0, 0], haL: [0.3, 0, 0], shR: [0.15, 0, -0.25], elR: [-1.95, 0, 0],
    thL: [-0.55, 0, 0.06], shnL: [0.6, 0, 0], thR: [0.3, 0, -0.08], shnR: [0.3, 0, 0], ftR: [-0.4, 0, 0], tailB: [0.2, 0, 0], sc1: [-0.9, 0, 0], gripL: 1, gripR: 1, y: -0.062, ftL: [-0.07, 0, 0]};
  const FDIP = Object.assign({}, P.uppercutW, { clL: [0, -0.3, 0.12], shL: [-1.35, 0.1, 0.2], elL: [-0.75, 0, 0], haL: [0.3, 0, 0], gripL: 1, gripR: 1 });
  const FLOOK = { hips: [0, 0.2, 0], spine: [0.12, 0.05, 0], chest: [0.06, 0.1, 0], neck: [0.15, -0.1, 0], head: [0.3, -0.1, 0],
    shR: [-0.4, 0, -0.15], elR: [-0.9, 0, 0], shL: [-0.3, 0, 0.15], elL: [-0.8, 0, 0],
    thL: [-0.25, 0, 0.06], shnL: [0.25, 0, 0], thR: [0.15, 0, -0.08], shnR: [0.2, 0, 0], sc1: [-1.1, 0, 0], gripL: 0.5, gripR: 0.9, y: -0.03, ftR: [-0.35, 0, 0]};
  const FTIDY = { hips: [0, 0.1, 0.03], spine: [0.04, 0, -0.02], chest: [0.02, 0.04, 0], neck: [0.12, -0.05, 0], head: [0.2, -0.1, 0.06], clR: [0, 0.15, -0.1],
    shR: [-0.75, -0.45, -0.1], elR: [-2.15, 0, 0], haR: [0.4, 0, 0.2], shL: [-0.35, 0.4, 0.2], elL: [-1.8, 0, 0], haL: [0.2, 0, -0.4],
    thL: [-0.12, 0, 0.08], shnL: [0.15, 0, 0], thR: [0.06, 0, -0.05], shnR: [0.05, 0, 0], sc1: [-1.15, 0, 0], gripL: 0.15, gripR: 0.8, y: -0.012, ftR: [-0.11, 0, 0]};
  P.finish = t => clip([[0, P.guard(0)], [0.14, FGRAB], [0.36, FDIP], [0.44, P.uppercut], [0.78, P.uppercut], [1.02, FLOOK], [1.3, FTIDY]], t);
  /* back off the canvas: rolled onto an elbow (or pushed up off the face), up on one knee, and up into the guard.
     P.beatCount is the second chance instead: a fist hammered into the ground from one knee, then up with the gloves */
  const KUP1 = { hips: [-1.0, -1.15, 0], spine: [0.15, 0, -0.35], chest: [0.1, 0, 0], neck: [0, 0, -0.2], head: [0.1, 0.2, -0.3],
    shR: [-0.6, 0, -0.9], elR: [-1.7, 0, 0], shL: [-0.9, 0, 0.4], elL: [-0.9, 0, 0],
    thL: [-1.2, 0, 0.15], shnL: [1.6, 0, 0], thR: [-1.2, 0, -0.1], shnR: [0.6, 0, 0], tailB: [-0.3, 0, 0], sc1: [0.2, 0.4, 0], gripL: 0.3, gripR: 0.5, y: -0.66 };
  const KUPF = { hips: [0.95, 0, 0], spine: [-0.15, 0, 0], chest: [-0.1, 0, 0], neck: [-0.2, 0, 0], head: [-0.4, 0, 0],
    shL: [-0.85, 0, 0.25], elL: [-0.25, 0, 0], shR: [-0.85, 0, -0.25], elR: [-0.25, 0, 0],
    thL: [-0.7, 0, 0.1], shnL: [1.7, 0, 0], ftL: [0.6, 0, 0], thR: [-0.4, 0, -0.1], shnR: [1.75, 0, 0], ftR: [0.6, 0, 0], tailB: [0.8, 0, 0], sc1: [-0.4, 0, 0], gripL: 0, gripR: 0, y: -0.47 };
  const KUP2 = { hips: [0.05, -0.2, 0], spine: [0.4, 0, 0.05], chest: [0.2, 0, 0], neck: [0, 0, 0], head: [-0.2, 0, 0],
    shL: [-0.75, 0.3, 0.15], elL: [-0.75, 0, 0], shR: [-0.35, 0, -0.2], elR: [-1.3, 0, 0],
    thL: [-1.45, 0, 0.12], shnL: [1.55, 0, 0], ftL: [-0.15, 0, 0], thR: [0.25, 0, -0.08], shnR: [1.75, 0, 0], ftR: [0.6, 0, 0], toR: [-0.9, 0, 0],
    tailB: [0.8, 0, 0], tailL: [0.3, 0, 0.4], tailR: [0.6, 0, -0.3], sc1: [-1.1, 0, 0], gripL: 0.4, gripR: 0.7, y: -0.372 };
  const KUP3 = { hips: [0.05, -0.4, 0], spine: [0.25, 0.1, 0], chest: [0.12, 0.12, 0], neck: [0.05, 0.1, 0], head: [0.02, 0.1, 0],
    shL: [-1.0, 0.18, 0.12], elL: [-1.8, 0, 0], shR: [-0.8, -0.15, -0.1], elR: [-2.3, 0, 0],
    thL: [-0.7, 0, 0.06], shnL: [0.95, 0, 0], thR: [0.35, 0, -0.08], shnR: [0.8, 0, 0], ftR: [-0.65, 0, 0], tailB: [0.4, 0, 0], sc1: [-0.9, 0, 0], gripL: 1, gripR: 1, y: -0.11, ftL: [-0.3, 0, 0]};
  const KCOUNT = Object.assign({}, KUP2, { spine: [0.85, -0.1, 0.12], chest: [0.3, -0.1, 0], neck: [-0.2, 0, 0], head: [-0.55, 0.1, 0], clR: [0, 0.2, -0.3], shR: [-1.15, 0, -0.1], elR: [-0.1, 0, 0], haR: [0.3, 0, 0], shL: [-0.6, 0.3, 0.25], elL: [-1.5, 0, 0], gripR: 1, y: -0.372 });
  P.kip = (k, face) => face ? clip([[0, P.downFace()], [0.35, KUPF], [0.65, KUP2], [1, KUP3]], k) : clip([[0, P.down()], [0.35, KUP1], [0.65, KUP2], [1, KUP3]], k);
  P.beatCount = k => clip([[0, P.down()], [0.22, KCOUNT], [0.45, KCOUNT], [0.75, KUP3], [1, P.guard(0)]], k);
  P.present = { spine: [-0.05, 0, 0], chest: [-0.05, 0, 0], head: [0.15, 0.2, 0], shL: [-1.35, 0, 0.3], elL: [-1.2, 0, 0], shR: [0.1, 0, -0.2], elR: [-0.3, 0, 0], thL: [-0.05, 0, 0.1], shnL: [0.08, 0, 0], thR: [0.05, 0, -0.1], shnR: [0.06, 0, 0], sc1: [-1.1, 0, 0], sc2: [-0.2, 0, 0], y: 0 };
  P.climb = ph => { const a = Math.sin(ph), c = Math.cos(ph); return {
    spine: [0.12, 0, 0], chest: [0.05, 0, 0], head: [-0.35, 0, 0],
    shL: [-2.55 + 0.45 * a, 0, 0.32], elL: [-0.7 - 0.45 * Math.max(0, a), 0, 0], shR: [-2.55 - 0.45 * a, 0, -0.32], elR: [-0.7 - 0.45 * Math.max(0, -a), 0, 0],
    thL: [-1.05 - 0.45 * a, 0, 0.12], shnL: [1.35 + 0.3 * c, 0, 0], thR: [-1.05 + 0.45 * a, 0, -0.12], shnR: [1.35 - 0.3 * c, 0, 0],
    tailB: [0.25, 0, 0], tailL: [0.2, 0, 0.1], tailR: [0.2, 0, -0.1], sc1: [-0.5, 0.2 * a, 0], sc2: [-0.5, 0, 0], y: -0.06 }; };
  P.mantle = { spine: [0.85, 0, 0], chest: [0.3, 0, 0], head: [-0.6, 0, 0], shL: [-0.6, 0, 0.5], elL: [-1.2, 0, 0], shR: [-0.6, 0, -0.5], elR: [-1.2, 0, 0],
    thL: [-1.6, 0, 0.15], shnL: [1.9, 0, 0], thR: [-0.4, 0, -0.1], shnR: [0.9, 0, 0], tailB: [1.1, 0, 0], sc1: [-0.3, 0, 0], y: -0.4 };
  P.aim = t => ({ hips: [0, -0.3, 0], spine: [0.02, -0.25, 0], chest: [0, -0.35, 0], head: [0, 0.6, 0],
    shR: [-1.52, 0.25, -0.05], elR: [-0.05, 0, 0], shL: [0.1, 0, 0.12], elL: [-0.3, 0, 0],
    thL: [-0.25, 0, 0.12], shnL: [0.25, 0, 0], thR: [0.25, 0, -0.12], shnR: [0.15, 0, 0], y: -0.03 + Math.sin(t * 2) * 0.005 });
  P.recoil = { hips: [0, -0.3, 0], spine: [-0.12, -0.25, 0], chest: [-0.1, -0.35, 0], head: [-0.1, 0.6, 0], shR: [-2.0, 0.25, -0.05], elR: [-0.4, 0, 0], shL: [0.1, 0, 0.12], elL: [-0.3, 0, 0],
    thL: [-0.25, 0, 0.12], shnL: [0.25, 0, 0], thR: [0.25, 0, -0.12], shnR: [0.15, 0, 0], y: -0.03 };
  P.write = t => ({ spine: [0.38, 0, 0], chest: [0.12, 0, 0], head: [0.45, Math.sin(t * 0.7) * 0.06, 0],
    shL: [-0.7, 0, 0.12], elL: [-1.25, 0, 0], shR: [-0.55 + Math.sin(t * 9) * 0.05, 0, -0.1], elR: [-1.35, 0, 0.2],
    thL: [-0.08, 0, 0.06], shnL: [0.12, 0, 0], thR: [0.05, 0, -0.06], shnR: [0.1, 0, 0], y: -0.04 });
  P.mercy = t => ({ spine: [-0.04, 0, 0], head: [0.12, Math.sin(t * 0.4) * 0.12, 0.1], shL: [-0.55, 0.3, 0.2], elL: [-1.45, 0, 0], shR: [-0.55, -0.3, -0.2], elR: [-1.45, 0, 0],
    tailB: [0.03 + Math.sin(t * 1.1) * 0.03, 0, 0], tailL: [0, 0, 0.06], tailR: [0, 0, -0.06], y: 0.02 + Math.sin(t * 1.3) * 0.02 });
  P.mercyTouch = { spine: [0.1, 0.25, 0], head: [0.3, 0.35, 0.1], shR: [-1.15, 0.3, -0.25], elR: [-0.35, 0, 0], shL: [-0.5, 0.3, 0.2], elL: [-1.45, 0, 0], y: 0 };
  P.ruth = t => ({ spine: [0.04, 0, 0], head: [0.15 + Math.sin(t * 0.6) * 0.05, Math.sin(t * 0.45) * 0.15, 0.08], shL: [-0.75, 0.35, 0.15], elL: [-1.6, 0, 0], shR: [-0.75, -0.35, -0.15], elR: [-1.6, 0, 0],
    tailB: [0.05 + Math.sin(t * 1.2) * 0.04, 0, 0], tailL: [0.02, 0, 0.06], tailR: [0.02, 0, -0.06], y: 0.12 + Math.sin(t * 1.5) * 0.05 });
  P.lob = k => P.swing(k);
  P.seated = t => ({ hips: [0, 0, 0], spine: [0.15, 0, 0], chest: [0.05, 0, 0], head: [0.1 + Math.sin(t * 0.4) * 0.05, Math.sin(t * 0.3) * 0.2, 0], shL: [-0.7, 0.2, 0.15], elL: [-1.3, 0, 0], shR: [-0.75, -0.2, -0.15], elR: [-1.2, 0, 0.1 + Math.sin(t * 0.8) * 0.05],
    thL: [-1.55, 0, 0.08], shnL: [1.5, 0, 0], thR: [-1.55, 0, -0.08], shnR: [1.5, 0, 0], y: -0.43 });
  P.lift = { spine: [-0.15, 0, 0], chest: [-0.1, 0, 0], head: [0.25, 0, 0], shL: [-2.85, 0, 0.35], elL: [-0.55, 0, 0], shR: [-2.85, 0, -0.35], elR: [-0.55, 0, 0],
    thL: [-0.35, 0, 0.15], shnL: [0.45, 0, 0], thR: [0.2, 0, -0.15], shnR: [0.3, 0, 0], tailB: [0.1, 0, 0], y: -0.1 };
  P.hurl = { spine: [0.55, 0, 0], chest: [0.25, 0, 0], head: [-0.45, 0, 0], shL: [-1.5, 0, 0.25], elL: [-0.1, 0, 0], shR: [-1.5, 0, -0.25], elR: [-0.1, 0, 0],
    thL: [-0.9, 0, 0.1], shnL: [0.9, 0, 0], thR: [0.55, 0, -0.1], shnR: [0.2, 0, 0], ftR: [-0.4, 0, 0], tailB: [0.6, 0, 0], sc1: [-0.3, 0, 0], y: -0.2 };
  P.carried = t => ({ hips: [0.2, 0, 1.45], spine: [0.1, 0, 0.1], head: [0.3, 0, 0.2], shL: [0.4 + Math.sin(t * 14) * 0.4, 0, 0.6], elL: [-0.4, 0, 0], shR: [0.4 - Math.sin(t * 14) * 0.4, 0, -0.6], elR: [-0.4, 0, 0],
    thL: [-0.3 + Math.sin(t * 12) * 0.4, 0, 0.1], shnL: [0.6, 0, 0], thR: [-0.3 - Math.sin(t * 12) * 0.4, 0, -0.1], shnR: [0.6, 0, 0], y: 0 });
  P.barkeep = t => ({ spine: [0.05, 0, 0], head: [0.05, Math.sin(t * 0.5) * 0.2, 0], shL: [-0.9, 0.3, 0.2], elL: [-1.4, 0, 0], shR: [-0.8 + Math.sin(t * 5) * 0.08, -0.3, -0.2], elR: [-1.5, 0, 0.2 + Math.sin(t * 5) * 0.15],
    thL: [-0.05, 0, 0.08], thR: [0.05, 0, -0.08], y: Math.sin(t * 1.6) * 0.008 });
  P.radio = t => ({ spine: [0.1, 0, 0], head: [0.1, 0.25, 0.08], shR: [-0.6, 0, -0.5], elR: [-2.2, 0, 0], shL: [-0.35, 0, 0.15], elL: [-1.2, 0, 0], y: 0 });
  P.clerk = t => ({ spine: [0.04, 0, 0], head: [0.1 + Math.sin(t * 0.8) * 0.04, Math.sin(t * 0.6) * 0.1, 0], shL: [-0.5, 0, 0.1], elL: [-1.3, 0, 0], haL: [0.55, 0, 0], shR: [-0.2, 0, -0.1], elR: [-1.7, 0, 0.3], haR: [0.2, 0, 0.3], gripR: 0.8, thL: [0, 0, 0.03], thR: [0, 0, -0.03], y: Math.sin(t * 1.4) * 0.03 + 0.06 });

  /* ---------- habits: every so often, somebody who is only standing there does the thing they always do ----------
     Laid over whatever they are doing, for a couple of seconds in every ten or so, and only when Dez is not right in
     front of them (up close they look at him instead). The phase comes from their own clock, so two never sync. */
  const HABIT = {
    clerk: { every: 11, len: 2.6, pose: t => ({ shR: [-0.95, -0.25, -0.35], elR: [-1.95, 0, 0.45], haR: [0.4, 0, 0], head: [0.42, -0.18, 0], neck: [0.1, 0, 0] }) },     // the pocket watch
    otis: { every: 9, len: 2.4, pose: t => ({ shR: [-1.7, -0.2, -0.3], elR: [-1.4, 0, 0.4], head: [-0.22, -0.12, 0], neck: [-0.06, 0, 0] }) },                         // a glass held up to the light
    nell: { every: 8, len: 1.8, pose: t => ({ shR: [-0.6, 0, -0.5], elR: [-2.25, 0, 0], head: [0.12, 0.25, 0.1] }) },                                                  // a finger to the headset
    mercy: { every: 13, len: 3.2, pose: t => ({ head: [0.5, 0, 0], neck: [0.12, 0, 0], spine: [0.12, 0, 0] }) },                                                       // a bowed head, as if at prayer
    holloway: { every: 12, len: 2.4, pose: t => ({ shR: [-0.75, 0, -0.35], elR: [-2.3, 0, 0], head: [-0.12, 0.1, 0] }) },                                             // a hand to the collar
    hask: { every: 10, len: 2.2, pose: t => ({ shR: [-2.5, 0, -0.55], elR: [-2.0, 0, 0], head: [0.32, 0, 0] }) },                                                       // rubbing the back of his neck
    dot: { every: 7, len: 3, pose: t => ({ spine: [0.25, 0, 0], head: [0.32, 0, 0], shR: [-0.8, -0.25 + Math.sin(t * 6) * 0.2, -0.35], elR: [-1.2, 0, 0.45] }) },   // wiping down
    ida: { every: 8, len: 3, pose: t => ({ head: [0.42, 0, 0], shL: [-0.5, 0.5, 0.4], elL: [-2.0, 0, -0.6], shR: [-0.5, -0.5, -0.4], elR: [-2.0 + Math.sin(t * 9) * 0.12, 0, 0.6] }) },   // counting coins
    josie: { every: 10, len: 3, pose: t => ({ shL: [-0.7, 0.5, 0.4], elL: [-2.2, 0, -0.6], shR: [-0.6, -0.5, -0.4], elR: [-2.2, 0, 0.6], head: [0.05, 0.3, 0] }) },         // arms folded, a look away
    pruitt: { every: 9, len: 1.6, pose: t => ({ head: [0, 0.75, 0], neck: [0, 0.2, 0] }) },                                                                            // a look at the door
    mags: { every: 9, len: 2, pose: t => ({ head: [0.1, Math.sin(t * 7) * 0.25, 0] }) }                                                                              // a shake of the head at the world
  };
  /* whoever has the line in the dialogue box talks with their hands: the upper body from the talk pose over whatever
     they were doing (seated, at a bar, at a desk), so every conversation in every night moves without a script for it */
  const TALK_KEYS = ['chest', 'neck', 'head', 'shL', 'elL', 'wrL', 'hdL', 'shR', 'elR', 'wrR', 'hdR'];
  SC.speaks = who => { const U = SC.ui, d = U && U.dlg, l = d && d.lines && d.lines[d.i]; if (l) return !!(who && l.who === who && !d.choosing); return !!(who && SC.cine && SC.cine.speaker && SC.cine.speaker() === who); };
  SC.habit = function (kind, pose, t, far, who) {
    if (SC.speaks(who || kind)) { const tk = P.talk(t * 1.15), o = Object.assign({}, pose); TALK_KEYS.forEach(k => { if (tk[k]) o[k] = tk[k]; }); return o; }
    const h = HABIT[kind]; if (!h || !far) return pose;
    const k = (t % h.every) - (h.every - h.len); if (k <= 0) return pose;
    const w = SC.smooth(Math.min(1, k / 0.5, (h.len - k) / 0.5)); if (w <= 0) return pose;
    return mix(pose, Object.assign({}, pose, h.pose(t)), w);
  };

  /* ---------- poses that use the new joints ---------- */
  const L3 = (a, b, t) => [SC.lerp(a[0], b[0], t), SC.lerp(a[1], b[1], t), SC.lerp(a[2], b[2], t)];
  /* running in any direction while the chest stays where it was pointed: fx forward, sx to the runner's left (each -1..1),
     guard 0..1 brings the hands up. Hips turn most of the way to the line of travel, the trunk winds back, past about
     100 degrees the legs backpedal. Straight ahead with the hands down it is P.run. */
  P.move = (ph, s, fx, sx, guard) => {
    const th = Math.atan2(sx, fx), g = guard || 0;
    if (Math.abs(th) < 0.04 && g < 0.02) return s < 0.62 ? (s < 0.42 ? P.walk(ph, s) : mix(P.walk(ph, s), P.run(ph, s), (s - 0.42) / 0.2)) : P.run(ph, s);
    const back = Math.abs(th) > 1.75, rel = back ? th - Math.sign(th) * Math.PI : th, tw = SC.clamp(rel, -1.1, 1.1) * 0.6, r = rel - tw;
    const f = SC.clamp(s, 0.25, 1.15) * (back ? 0.8 : 1), p = back ? -ph : ph, a = Math.sin(p), c = Math.cos(p), cf = Math.cos(r), sf = Math.sin(r);
    const lean = (back ? -0.05 : 0.1 * cf) * f, side = Math.sin(th), fw = back ? -0.35 : cf, sw = 1 - g * 0.65;
    return runLegs({
      hips: [0.03 * f * Math.max(0, fw), tw - 0.09 * a * f, 0.06 * c * f], spine: [lean, -tw * 0.4 + 0.03 * a * f, -0.1 * side * f - 0.04 * c * f], chest: [0.05 * f * (back ? 0 : 1), -tw * 0.6 + 0.17 * a * f * sw, 0.05 * a * f * sw],
      neck: [0.04, -0.12 * a * f * (1 - g), 0], head: [0.06 + 0.04 * g - lean, -0.05 * a * f * (1 - g), 0.06 * side * f],
      clL: [0, -0.06 + 0.12 * a * f * sw, 0.05 + 0.03 * c], clR: [0, 0.06 + 0.12 * a * f * sw, -0.05 + 0.03 * c],
      shL: L3([-0.5 + 0.4 * a * f, 0.15, 0.1], GU.shL, g), elL: L3([-1.75 - 0.25 * a * f, 0, 0], GU.elL, g), shR: L3([-0.5 - 0.4 * a * f, -0.15, -0.1], GU.shR, g), elR: L3([-1.75 + 0.25 * a * f, 0, 0], GU.elR, g),
      tailL: [0.6 * f * fw + 0.14 * Math.sin(p * 2 + 0.8), 0, 0.22 * f + 0.06 * a], tailR: [0.6 * f * fw - 0.14 * Math.sin(p * 2 + 0.8), 0, -0.22 * f + 0.06 * a], tailB: [0.8 * f * fw + 0.1 * Math.sin(p * 2 + 1.6), 0, 0.08 * c],
      sc1: [SC.lerp(-1.0, -0.3, Math.max(0, fw) * Math.min(1, f)) + 0.12 * Math.sin(p * 2 + 0.6), 0.1 * c, 0], sc2: [0.06 * a, 0.18 * a, 0], sc3: [0.1 * c, -0.22 * c, 0],
      gripL: 0.85 + 0.15 * g, gripR: 0.85 + 0.15 * g, y: (-0.03 + 0.035 * Math.cos(p * 2 - 0.5)) * f - 0.04 * g }, p, f, cf, sf);
  };
  /* the old directional run and walk, kept for the shamble underneath the Hollows */
  const move0 = (ph, s, fx, sx, guard) => {
    const th = Math.atan2(sx, fx), g = guard || 0;
    if (Math.abs(th) < 0.04 && g < 0.02) return s < 0.62 ? (s < 0.42 ? walk0(ph, s) : mix(walk0(ph, s), run0(ph, s), (s - 0.42) / 0.2)) : run0(ph, s);
    const back = Math.abs(th) > 1.75, rel = back ? th - Math.sign(th) * Math.PI : th, tw = SC.clamp(rel, -1.1, 1.1) * 0.6, r = rel - tw;
    const f = SC.clamp(s, 0.25, 1.15) * (back ? 0.8 : 1), p = back ? -ph : ph, a = Math.sin(p), c = Math.cos(p), cf = Math.cos(r), sf = Math.sin(r);
    const lean = (back ? -0.08 : 0.2 * cf) * f, side = Math.sin(th), fw = back ? -0.35 : cf;
    return {
      hips: [0, tw - 0.14 * a * f, 0], spine: [lean, -tw * 0.4, -0.1 * side * f], chest: [0.1 * f * (back ? 0 : 1), -tw * 0.6 + 0.26 * a * f * (1 - g * 0.7), 0], neck: [0, -0.1 * a * f * (1 - g), 0], head: [-lean, 0, 0.06 * side * f],
      shL: L3([0.85 * a * f, 0, 0.12], [-0.95, 0, 0.25], g), elL: L3([-1.25 - 0.35 * a, 0, 0], [-1.75, 0, 0], g), shR: L3([-0.85 * a * f, 0, -0.12], [-0.45, 0, -0.35], g), elR: L3([-1.25 + 0.35 * a, 0, 0], [-2.05, 0, 0], g),
      thL: [(-0.95 * a * cf - 0.12) * f, 0, 0.03 + 0.5 * a * sf * f], shnL: [(0.22 + 1.15 * Math.max(0, c)) * f, 0, 0], ftL: [0.25 * Math.max(0, -a), 0, 0],
      thR: [(0.95 * a * cf - 0.12) * f, 0, -0.03 - 0.5 * a * sf * f], shnR: [(0.22 + 1.15 * Math.max(0, -c)) * f, 0, 0], ftR: [0.25 * Math.max(0, a), 0, 0],
      tailL: [0.75 * f * fw + 0.15 * c, 0, 0.3 * f], tailR: [0.75 * f * fw - 0.15 * c, 0, -0.3 * f], tailB: [0.95 * f * fw + 0.12 * Math.sin(p * 2), 0, 0],
      sc1: [SC.lerp(-1.0, -0.12, Math.max(0, fw) * Math.min(1, f)) + 0.1 * Math.sin(p * 2), 0.12 * a, 0], sc2: [0.08 * c, 0.2 * c, 0], sc3: [0.12 * a, -0.25 * a, 0],
      gripL: 0.5 + 0.5 * g, gripR: 0.5 + 0.5 * g, y: -0.05 * f + 0.045 * Math.cos(p * 2) * f - 0.05 * g };
  };
  /* flinch the way the blow pushed: fx > 0 from behind, sx > 0 toward the left */
  P.hurtDir = (fx, sx) => ({
    spine: [0.42 * fx, 0.25 * sx, -0.3 * sx], chest: [0.22 * fx, 0.25 * sx, -0.15 * sx], neck: [0, 0, 0.1 * sx], head: [fx > 0 ? -0.35 * fx : 0.45 * fx, 0, 0.3 * sx],
    clL: [0, 0, 0.3], clR: [0, 0, -0.3], shL: [-0.5 - 0.35 * fx, 0, 1.0 - 0.3 * sx], elL: [-0.8, 0, 0], shR: [-0.5 - 0.35 * fx, 0, -1.0 - 0.3 * sx], elR: [-0.8, 0, 0], haL: [-0.4, 0, 0], haR: [-0.4, 0, 0],
    thL: [-0.35 - 0.3 * fx, 0, 0.1 + 0.25 * Math.max(0, sx)], shnL: [0.7, 0, 0], thR: [0.1 - 0.3 * fx, 0, -0.1 + 0.25 * Math.min(0, sx)], shnR: [0.5, 0, 0],
    sc1: [-0.6, 0, 0], gripL: 0, gripR: 0, y: -0.14 });
  /* Dez, left alone: the things a man does with his hands when he has just found out he is dead */
  P.fidgetArm = (t, k) => { const e = Math.sin(Math.min(1, k * 3) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 4) * Math.PI / 2), fl = Math.sin(t * 7);
    return mix(P.idle(t), { spine: [0.04, 0.12, 0], chest: [0.04, 0.16, 0], neck: [0.1, 0.2, 0], head: [0.24, 0.28, 0.08], clL: [0, -0.2, 0.15],
      shL: [-0.8, 0, 0.12], elL: [-1.8, 0, 0], haL: [-0.3 + 0.25 * Math.sin(t * 1.6), 0.9, 0], fiL: [0, 0, -0.7 - 0.55 * fl], thuL: [-0.3, 0, -0.4 - 0.3 * fl],
      shR: [-0.5, 0, -0.5], elR: [-1.6, 0, 0], haR: [0, 0, 0.5], gripR: 0.1, thL: [-0.05, 0, 0.06], shnL: [0.08, 0, 0], thR: [0.05, 0, -0.06], shnR: [0.06, 0, 0], y: -0.012 }, e); };
  P.fidgetCollar = (t, k) => { const e = Math.sin(Math.min(1, k * 3.5) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 4) * Math.PI / 2), tug = Math.sin(k * 26) * 0.08 * e;
    return mix(P.idle(t), { spine: [0.02, 0, 0], chest: [-0.05, 0, 0], neck: [-0.1, 0.25, 0.08], head: [-0.12, 0.3, 0.1], clL: [0, 0, 0.32 + tug], clR: [0, 0, -0.32 - tug],
      shL: [-0.55, 0, 0.55], elL: [-2.35 + tug, 0, 0], haL: [0.3, 0, -0.4], shR: [-0.55, 0, -0.55], elR: [-2.35 - tug, 0, 0], haR: [0.3, 0, 0.4], gripL: 0.9, gripR: 0.9,
      thL: [-0.05, 0, 0.06], shnL: [0.08, 0, 0], thR: [0.05, 0, -0.06], shnR: [0.06, 0, 0], sc1: [-1.0 + tug * 2, 0, 0], y: -0.01 }, e); };
  P.fidgetRain = (t, k) => { const e = Math.sin(Math.min(1, k * 3.5) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 4) * Math.PI / 2), w = Math.sin(k * 14);
    return mix(P.idle(t), { spine: [-0.08, 0, 0], chest: [-0.1, -0.1, 0], neck: [-0.2, 0, 0], head: [-0.3 + 0.1 * w, -0.2 * w, 0], clR: [0, 0, -0.35],
      shR: [-1.75, 0.35, -0.3], elR: [-2.3, 0, 0], haR: [0.3 * w, 0, 0.5], gripR: 0, shL: [0.06, 0, 0.13], elL: [-0.28, 0, 0],
      thL: [-0.05, 0, 0.06], shnL: [0.08, 0, 0], thR: [0.05, 0, -0.06], shnR: [0.06, 0, 0], y: -0.012 }, e); };
  P.FIDGETS = [['fidgetArm', 3.2], ['fidgetCollar', 2.2], ['fidgetRain', 1.9]];
  /* palms up, shoulders to the ears: the punchline */
  P.shrug = k => { const e = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 3) * Math.PI / 2);
    return mix(P.idle(0), { spine: [-0.03, 0, 0], head: [-0.05, 0.12, 0.14], clL: [0, 0, 0.42], clR: [0, 0, -0.42], shL: [-0.12, 0.65, 0.16], elL: [-1.45, 0, 0], haL: [0.45, 1.3, 0],
      shR: [-0.12, -0.65, -0.16], elR: [-1.45, 0, 0], haR: [0.45, -1.3, 0], gripL: 0, gripR: 0, thL: [-0.05, 0, 0.06], shnL: [0.08, 0, 0], thR: [0.05, 0, -0.06], shnR: [0.06, 0, 0], y: -0.012 }, e); };
  /* down on one knee over something on the ground, one hand out to it */
  P.inspect = t => ({ spine: [0.5, 0.12, 0], chest: [0.2, 0.15, 0], neck: [0.25, 0, 0], head: [0.3, Math.sin(t * 0.9) * 0.12, 0], clR: [0, 0.25, 0],
    shL: [-0.5, 0, 0.25], elL: [-1.5, 0, 0], shR: [-1.05, 0, -0.1], elR: [-0.55 + Math.sin(t * 2.2) * 0.06, 0, 0], haR: [-0.35, 0, 0], fiR: [0, 0, 0.15 + 0.12 * Math.sin(t * 5)], thuR: [-0.5, 0, 0.1], gripL: 0.6,
    thL: [-1.5, 0, 0.1], shnL: [1.6, 0, 0], thR: [0.15, 0, -0.1], shnR: [1.6, 0, 0], ftR: [0.6, 0, 0], toR: [-0.9, 0, 0], tailB: [0.9, 0, 0], tailL: [0.3, 0, 0.5], tailR: [0.7, 0, -0.3], sc1: [-1.2, 0, 0], y: -0.46 });
  /* standing and listening, weight on one leg, a hand that will not keep still */
  P.talk = t => { const g = Math.sin(t * 1.9), h = Math.max(0, Math.sin(t * 0.8)); return mix(P.idle(t), { spine: [0.02, 0, -0.03], chest: [0.02, 0, 0], neck: [0, 0, 0.04], head: [0.04 * g, 0.05, 0.05],
    clR: [0, 0, -0.08 * h], shR: [-0.55 * h, 0.2, -0.18], elR: [-1.5 * h - 0.2, 0, 0], haR: [0.3 * g * h, -0.9 * h, 0], gripR: 0.15, shL: [0.05, 0, 0.12], elL: [-0.35, 0, 0],
    hips: [0, 0, 0.05], thL: [-0.05, 0, 0.1], shnL: [0.05, 0, 0], thR: [0.08, 0, -0.03], shnR: [0.14, 0, 0], y: -0.014 }, 0.85); };
  /* reading a wall: chin in hand, the other arm across */
  P.study = t => ({ hips: [0, 0, 0.04], spine: [0.08, 0, -0.03], chest: [0.06, -0.08, 0], neck: [0.05, 0, 0], head: [-0.12 + Math.sin(t * 0.7) * 0.05, Math.sin(t * 0.45) * 0.14, 0.06],
    clR: [0, 0.1, -0.1], shR: [-0.75, 0.25, -0.1], elR: [-2.25, 0, 0], haR: [0.2, 0, 0.3], gripR: 0.55, shL: [-0.35, -0.55, 0.12], elL: [-1.55, 0, 0], haL: [0, 0, -0.2], gripL: 0.4,
    thL: [-0.06, 0, 0.1], shnL: [0.06, 0, 0], thR: [0.08, 0, -0.04], shnR: [0.12, 0, 0], sc1: [-1.15, 0, 0], y: -0.014 });
  /* a walk, for a stick pushed gently: a courier's stroll. The hip drops over each step, the shoulders roll against it,
     the heel goes down first and the hands hang loose and close. */
  P.walk = (ph, s) => { const a = Math.sin(ph), c = Math.cos(ph), f = SC.clamp(s * 2.2, 0.4, 1);
    const kL = Math.pow(Math.max(0, Math.cos(ph + 0.25)), 1.4), kR = Math.pow(Math.max(0, -Math.cos(ph + 0.25)), 1.4); return {
    hips: [0.02, -0.05 * a * f, 0.05 * c * f], spine: [0.03, 0.02 * a, -0.03 * c * f], chest: [0.04, 0.09 * a * f, 0.025 * a * f], neck: [0.03, -0.05 * a, 0], head: [0.03, -0.02 * a, -0.01 * c],
    clL: [0, 0.07 * a * f, 0.03 - 0.02 * c], clR: [0, 0.07 * a * f, -0.03 - 0.02 * c],
    shL: [0.06 + 0.26 * a * f, 0.1, 0.09], elL: [-0.42 - 0.12 * Math.max(0, -a) * f, 0, 0], shR: [0.06 - 0.26 * a * f, -0.1, -0.09], elR: [-0.42 - 0.12 * Math.max(0, a) * f, 0, 0],
    thL: [(-0.46 * a - 0.04 * c - 0.02) * f, 0, 0.03], shnL: [(0.07 + 0.58 * kL) * f, 0, 0], ftL: [(-0.06 * Math.max(0, Math.sin(ph - 0.35)) + 0.3 * Math.max(0, -Math.sin(ph + 0.5))) * f, 0, 0],
    thR: [(0.46 * a + 0.04 * c - 0.02) * f, 0, -0.03], shnR: [(0.07 + 0.58 * kR) * f, 0, 0], ftR: [(-0.06 * Math.max(0, -Math.sin(ph - 0.35)) + 0.3 * Math.max(0, Math.sin(ph + 0.5))) * f, 0, 0],
    tailL: [0.12 * f + 0.07 * Math.sin(ph + 0.6), 0, 0.07], tailR: [0.12 * f - 0.07 * Math.sin(ph + 0.6), 0, -0.07], tailB: [0.16 * f + 0.05 * Math.sin(ph * 2 + 0.9), 0, 0.03 * c],
    sc1: [-1.1 + 0.05 * Math.sin(ph * 2 + 0.5), 0.04 * c, 0], sc2: [-0.2, 0.07 * a, 0], sc3: [-0.12, -0.09 * c, 0], gripL: 0.25, gripR: 0.3, y: (-0.03 + 0.03 * Math.cos(ph * 2 + 0.2)) * f }; };
  const walk0 = (ph, s) => { const a = Math.sin(ph), c = Math.cos(ph), f = SC.clamp(s * 2.2, 0.4, 1); return {
    hips: [0, -0.07 * a, 0.03 * a], spine: [0.05, 0, -0.02 * a], chest: [0.03, 0.12 * a, 0], neck: [0, -0.05 * a, 0], head: [-0.05, 0, 0],
    shL: [0.38 * a * f, 0, 0.1], elL: [-0.32 - 0.14 * Math.max(0, a), 0, 0], shR: [-0.38 * a * f, 0, -0.1], elR: [-0.32 - 0.14 * Math.max(0, -a), 0, 0],
    thL: [(-0.5 * a - 0.03) * f, 0, 0.03], shnL: [(0.1 + 0.62 * Math.max(0, c)) * f, 0, 0], ftL: [-0.22 * Math.max(0, a) + 0.2 * Math.max(0, -a), 0, 0],
    thR: [(0.5 * a - 0.03) * f, 0, -0.03], shnR: [(0.1 + 0.62 * Math.max(0, -c)) * f, 0, 0], ftR: [-0.22 * Math.max(0, -a) + 0.2 * Math.max(0, a), 0, 0],
    tailL: [0.18 * f + 0.06 * c, 0, 0.08], tailR: [0.18 * f - 0.06 * c, 0, -0.08], tailB: [0.22 * f + 0.05 * Math.sin(ph * 2), 0, 0],
    sc1: [-1.05 + 0.04 * Math.sin(ph * 2), 0.05 * a, 0], sc2: [-0.22, 0.06 * c, 0], sc3: [-0.1, -0.1 * a, 0], gripL: 0.2, gripR: 0.2, y: -0.015 + 0.02 * Math.cos(ph * 2) * f }; };
  /* a blow to the body: he folds round it */
  P.hurtGut = s => ({ hips: [0.15, 0, 0], spine: [0.75, 0.1 * s, 0.06 * s], chest: [0.4, 0, 0], neck: [0.2, 0, 0], head: [0.3, 0, 0.12 * s], clL: [0, -0.3, 0], clR: [0, 0.3, 0],
    shL: [-0.5, -0.7, 0.2], elL: [-1.7, 0, 0], shR: [-0.5, 0.7, -0.2], elR: [-1.7, 0, 0], thL: [-0.55, 0, 0.14], shnL: [0.9, 0, 0], thR: [-0.3, 0, -0.14], shnR: [0.8, 0, 0], gripL: 0.2, gripR: 0.2, sc1: [-0.9, 0, 0], y: -0.24 });
  /* down, the other way up: for when it came from behind */
  P.downFace = () => ({ hips: [1.5, 0, 0], spine: [-0.1, 0, 0], head: [-0.35, 0.7, 0], shL: [-2.4, 0, 0.8], elL: [-0.8, 0, 0], shR: [-0.4, 0, -0.9], elR: [-1.2, 0, 0], thL: [0.1, 0, 0.3], shnL: [0.3, 0, 0], thR: [0.25, 0, -0.15], shnR: [0.9, 0, 0], ftL: [0.7, 0, 0], ftR: [0.7, 0, 0], gripL: 0, gripR: 0, y: -0.82 });
  /* what they do while they wait their turn: 0 claws at the air, 1 turns the blade over, 2 the pipe into the palm */
  P.menace = (kind, t, k) => { const e = Math.sin(Math.min(1, k * 3) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 3) * Math.PI / 2), base = P.lurk(t);
    const to = kind === 2 ? { spine: [0.2, 0, 0], head: [0.05, 0, -0.15], shR: [-0.75, 0.2, -0.2], elR: [-1.5, 0, 0], haR: [-0.5 + Math.sin(k * 19) * 0.5, 0, 0], shL: [-0.7, 0.5, 0.15], elL: [-1.4, 0, 0], haL: [0, 1.2, 0], gripL: 0 }
      : kind === 1 ? { spine: [0.25, 0.2, 0], head: [0, 0.3, 0.2], shR: [-0.9, 0, -0.3], elR: [-1.7, 0, 0], haR: [Math.sin(k * 22) * 0.9, Math.cos(k * 22) * 0.9, 0], shL: [-0.3, 0, 0.3], elL: [-0.9, 0, 0] }
        : { spine: [0.15, 0, Math.sin(k * 12) * 0.1], neck: [0, 0, 0.5], head: [-0.2, Math.sin(k * 9) * 0.3, 0.35], clL: [0, 0, 0.4], clR: [0, 0, -0.4], shL: [-1.6 + Math.sin(k * 14) * 0.4, 0, 0.6], elL: [-1.2, 0, 0], shR: [-1.6 - Math.sin(k * 14) * 0.4, 0, -0.6], elR: [-1.2, 0, 0], gripL: 0.5, gripR: 0.5 };
    return mix(base, Object.assign({}, base, to), e); };
  /* the Bruiser's charge: shoulder first, and nothing clever about it */
  const Cw = { hips: [0, 0.5, 0], spine: [0.5, 0.2, 0], chest: [0.2, 0.3, 0], head: [-0.4, -0.7, 0], shL: [-0.6, 0, 0.5], elL: [-1.7, 0, 0], shR: [0.5, 0, -0.4], elR: [-1.2, 0, 0], thL: [-0.9, 0, 0.15], shnL: [1.4, 0, 0], thR: [0.2, 0, -0.15], shnR: [0.9, 0, 0], toR: [-0.6, 0, 0], gripL: 1, gripR: 1, y: -0.4 };
  P.charge = (k, ph) => { if (k < 0) return mix(P.lurk(0), Cw, SC.smooth(SC.clamp(1 + k, 0, 1))); const o = run0(ph || 0, 1.1); o.hips = [0, 0.55, 0]; o.spine = [0.75, 0.2, 0]; o.chest = [0.25, 0.3, 0]; o.head = [-0.7, -0.7, 0];
    o.clL = [0, -0.45, 0.3]; o.shL = [-0.5, -0.4, 0.3]; o.elL = [-1.9, 0, 0]; o.shR = [0.7, 0, -0.5]; o.elR = [-0.9, 0, 0]; o.gripL = 1; o.gripR = 1; return o; };
  /* two fingers to the brim: Voss, when he has something to say */
  P.hatTip = t => ({ hips: [0, -0.2, 0], spine: [0.04, 0.1, 0], chest: [0, 0.1, 0], head: [0.18, 0.15, -0.06], clL: [0, 0, 0.3], shL: [-1.5, 0.5, 0.55], elL: [-2.15 + Math.sin(t * 3) * 0.03, 0, 0], haL: [0.4, 0, -0.3], gripL: 0.75,
    shR: [0.1, 0, -0.2], elR: [-0.25, 0, 0], haR: [0.5, 0, 0], thL: [-0.12, 0, 0.1], shnL: [0.15, 0, 0], thR: [0.1, 0, -0.1], shnR: [0.1, 0, 0], y: -0.02 });
  // hands for the poses that were drawn before anyone had fingers: fists where there is hitting, open where there is not
  const grip = (list, l, r) => list.forEach(p => { p.gripL = l; p.gripR = r; });
  grip([A1w, A1s, A2w, A2s, A3w, A3s, P.uppercutW, P.uppercut, P.slamDown, P.leap, P.cloak, P.castWind, P.castYank, P.lift, Sw, Ss, Lw, Ls, Ow, Os], 1, 1);
  grip([P.castThrow], 0, 1); grip([P.riseSlash, SL1, SL2, SL3, PB], 1, 1); grip([P.hurl, P.present, P.mercyTouch], 0, 0); grip([P.mantle], 0.7, 0.7);
  // a wrist cocks and snaps through; the collar bones wind up with it
  Sw.haR = [-0.55, 0, 0]; Ss.haR = [0.45, 0, 0]; Ow.haR = [-0.6, 0, 0]; Ow.haL = [-0.6, 0, 0]; Os.haR = [0.5, 0, 0]; Os.haL = [0.5, 0, 0]; Lw.haR = [-0.3, 0, 0]; Ls.haR = [0.25, 0, 0];
  A3s.toR = [-0.45, 0, 0]; A3w.toR = [0.4, 0, 0];
  { const g0 = P.guard, r0 = P.lurk, i0 = P.idle, k0 = P.kneel, c0 = P.climb, st0 = P.stunned, sh0 = P.shamble;
    P.guard = t => { const o = g0(t); o.gripL = 1; o.gripR = 1; o.clL = [0, -0.18, 0.12 + Math.sin(t * 2.1) * 0.03]; o.clR = [0, 0.1, -0.1 - Math.sin(t * 2.1) * 0.03]; o.toR = [-0.25, 0, 0]; return o; };
    P.lurk = t => { const o = r0(t), tw = Math.max(0, Math.sin(t * 2.3 + 1) - 0.86) * 5; o.gripL = 0.45; o.gripR = 0.45; o.clL = [0, 0, 0.22 + tw * 0.3]; o.clR = [0, 0, -0.22]; o.haL = [0.3 + tw, 0, -0.2]; o.haR = [0.3, 0, 0.2]; o.neck = [0.1, 0, tw * 0.35]; return o; };
    P.shamble = (ph, s, t, fx, sx) => { const o = sh0(ph, s, t, fx, sx); o.gripL = 0.45; o.gripR = 0.45; o.clL = [0, 0, 0.22]; o.clR = [0, 0, -0.22]; o.haL = [0.4, 0, -0.2]; o.haR = [0.4, 0, 0.2]; return o; };
    P.idle = t => { const o = i0(t), br = Math.sin(t * 1.35), sh = Math.sin(t * 0.31) * 0.5 + Math.sin(t * 0.17) * 0.5;
      o.hips = [o.hips[0], o.hips[1], o.hips[2] + 0.035 * sh]; o.spine[2] -= 0.03 * sh; o.thL[2] -= 0.035 * sh; o.thR[2] -= 0.035 * sh; o.shnL[0] += 0.1 * Math.max(0, -sh); o.shnR[0] += 0.1 * Math.max(0, sh);
      o.clL = [0, 0, 0.03 + 0.025 * br]; o.clR = [0, 0, -0.03 - 0.025 * br]; o.haL = [0, 0, -0.08]; o.haR = [0, 0, 0.08]; o.gripL = 0.12 + 0.06 * Math.sin(t * 0.9); o.gripR = 0.15; return o; };
    P.kneel = () => { const o = k0(); o.toR = [-0.9, 0, 0]; o.gripL = 0.3; o.gripR = 0.5; return o; };
    P.climb = ph => { const o = c0(ph), a = Math.sin(ph); o.gripL = 1; o.gripR = 1; o.clL = [0, 0, 0.3 + 0.15 * a]; o.clR = [0, 0, -0.3 + 0.15 * a]; o.toL = [-0.5, 0, 0]; o.toR = [-0.5, 0, 0]; o.ftL = [-0.3, 0, 0]; o.ftR = [-0.3, 0, 0]; return o; };
    P.stunned = t => { const o = st0(t); o.gripL = 0; o.gripR = 0; o.haL = [0, 0, Math.sin(t * 4) * 0.3]; o.haR = [0, 0, Math.sin(t * 3.4) * 0.3]; o.clL = [0, 0, -0.15]; o.clR = [0, 0, 0.15]; return o; }; }

  /* A studio shot of one character, used for the speaker pictures in dialogue. */
  SC.portrait = function (kind, expr, bg, glow) {
    const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
    scene.add(new THREE.AmbientLight(new THREE.Color(0.27, 0.3, 0.5), Math.PI));
    const d = new THREE.DirectionalLight(new THREE.Color(0.8, 0.76, 0.56), Math.PI); d.position.set(2, 2.2, 3); scene.add(d);
    const m = SC.makeHumanoid(kind); if (glow) m.setGlow(glow[0], glow[1]); m.face(expr || 'neutral');
    m.anim.apply(kind === 'clerk' ? P.clerk(0) : (['hollow', 'knifer', 'runner', 'caller', 'bruiser'].indexOf(kind) < 0 ? P.idle(0) : P.lurk(1)), 999, 0.016);
    if (kind === 'ruth') m.setGhost(0x8fd8ff, 0.95);
    m.group.rotation.y = -0.35; scene.add(m.group);
    const hy = (kind === 'mercy' ? 1.74 : 1.62) * m.spec.h, cam = new THREE.PerspectiveCamera(kind === 'mercy' ? 27 : 24, 1, 0.1, 20);
    cam.position.set(0.25, hy + 0.05, 1.9 * m.spec.h); cam.lookAt(0, hy - 0.02, 0);
    const r = G.renderer, src = r.domElement, old = new THREE.Vector2(); r.getSize(old); const pr = r.getPixelRatio();
    r.setPixelRatio(1); r.setSize(192, 192, false); r.render(scene, cam);
    const c = document.createElement('canvas'); c.width = c.height = 192; c.getContext('2d').drawImage(src, 0, 0);
    r.setPixelRatio(pr); r.setSize(old.x, old.y, false);
    return c.toDataURL('image/png');
  };
})();
