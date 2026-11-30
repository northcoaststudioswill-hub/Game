// ---------------------------------------------------------------- procedural textures
function canvasTex(w, h, draw, rep = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 4; return t;
}
const TEX = {
  wall: canvasTex(512, 512, (g, w, h) => { // 4 m of bulkhead: two tall panels, a mid rail, bevelled edges, grime that runs down
    g.fillStyle = '#3c4147'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,250,240'},${rnd(.01, .05)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(6, 60), rnd(3, 22), 0, 0, 7); g.fill(); }
    const panel = (x, y, pw, ph) => { const gr = g.createLinearGradient(x, y, x, y + ph); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.08)'); g.fillStyle = gr; g.fillRect(x, y, pw, ph);
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 4; g.strokeRect(x, y, pw, ph); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 3, y + ph - 3); g.lineTo(x + 3, y + 3); g.lineTo(x + pw - 3, y + 3); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.45)'; for (const [a, b] of [[x + 10, y + 10], [x + pw - 10, y + 10], [x + 10, y + ph - 10], [x + pw - 10, y + ph - 10]]) { g.beginPath(); g.arc(a, b, 3.2, 0, 7); g.fill(); } };
    panel(4, 4, w / 2 - 8, h * .58); panel(w / 2 + 4, 4, w / 2 - 8, h * .58); panel(4, h * .66, w - 8, h * .34 - 4);
    g.fillStyle = '#2a2d31'; g.fillRect(0, h * .6, w, h * .05); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, h * .6, w, 2); g.fillStyle = 'rgba(217,162,27,.35)'; g.fillRect(0, h * .615, w, 5); // the rail, an old safety stripe
    for (let i = 0; i < 28; i++) { const x = rnd(0, w), y0 = rnd(0, h * .5), gr = g.createLinearGradient(0, y0, 0, y0 + rnd(60, 260)); gr.addColorStop(0, 'rgba(40,30,20,.22)'); gr.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = gr; g.fillRect(x, y0, rnd(2, 8), 280); } // drip stains
    const pl = g.createRadialGradient(w * .7, h * .28, 0, w * .7, h * .28, 60); pl.addColorStop(0, 'rgba(120,80,40,.2)'); pl.addColorStop(1, 'rgba(120,80,40,0)'); g.fillStyle = pl; g.fillRect(0, 0, w, h);
  }),
  ceil: canvasTex(512, 512, (g, w, h) => { // overhead: ribbed panels and grating
    g.fillStyle = '#2c3035'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y, w, 6); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, y + 6, w, 2); }
    g.fillStyle = '#1b1e21'; g.fillRect(w * .35, 0, w * .3, h); g.strokeStyle = 'rgba(90,96,102,.6)'; g.lineWidth = 2; for (let x = w * .35; x < w * .65; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${rnd(.02, .08)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(4, 40), rnd(2, 8)); }
  }),
  floor: canvasTex(512, 512, (g, w, h) => { // deck plate: two long plates per tile, welded, one with tread, worn shiny where boots go
    g.fillStyle = '#2a2d30'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const v = Math.random(); g.fillStyle = v < .5 ? `rgba(0,0,0,${v * .08})` : `rgba(255,255,255,${(v - .5) * .035})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(4, 40), rnd(3, 20), rnd(0, 3), 0, 7); g.fill(); }
    // tread on the left plate: soft raised lozenges
    for (let y = 10; y < h; y += 26) for (let x = 12; x < w / 2 - 8; x += 26) { const o = (y / 26 | 0) % 2 ? 13 : 0; g.save(); g.translate(x + o, y); g.rotate((y / 26 | 0) % 2 ? .78 : -.78); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(-7, -2, 14, 4); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-7, 2, 14, 1.5); g.restore(); }
    // weld seams with a soft shadow either side, and rivets along them
    for (const [x0, y0, x1, y1] of [[w / 2, 0, w / 2, h], [0, 0, w, 0], [0, h - 1, w, h - 1], [0, 0, 0, h]]) { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + 3, y0 + 3); g.lineTo(x1 + 3, y1 + 3); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; for (let y = 16; y < h; y += 42) for (const x of [10, w / 2 - 10, w / 2 + 10, w - 10]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    // scuffs and long scratches, a rust bloom
    for (let i = 0; i < 90; i++) { const x = rnd(0, w), y = rnd(0, h), L = rnd(10, 80), a = rnd(-.4, .4) + (Math.random() < .5 ? 0 : 1.57); g.strokeStyle = `rgba(255,255,255,${rnd(.02, .07)})`; g.lineWidth = rnd(.5, 1.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    const gr = g.createRadialGradient(w * .72, h * .3, 0, w * .72, h * .3, 70); gr.addColorStop(0, 'rgba(110,60,25,.22)'); gr.addColorStop(1, 'rgba(110,60,25,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }),
  hazard: canvasTex(128, 32, (g, w, h) => { g.fillStyle = '#d9a21b'; g.fillRect(0, 0, w, h); g.fillStyle = '#16140f'; for (let i = -2; i < 10; i++) { g.beginPath(); g.moveTo(i * 16, h); g.lineTo(i * 16 + 8, h); g.lineTo(i * 16 + 8 + h, 0); g.lineTo(i * 16 + h, 0); g.fill(); } }),
  crate: canvasTex(256, 256, (g, w, h) => { // a painted ore crate: ribbed sides, a frame, chipped paint, a stencil
    g.fillStyle = '#a9521d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,220,180'},${rnd(.02, .07)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(3, 26), rnd(2, 12), 0, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { const y = 30 + i * 30; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(16, y + 8, w - 32, 4); g.fillStyle = 'rgba(255,220,180,.12)'; g.fillRect(16, y + 6, w - 32, 2); }
    g.strokeStyle = '#4a2410'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.strokeStyle = 'rgba(255,220,180,.15)'; g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = 'rgba(0,0,0,.5)'; for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(70,70,70,.8)'; const x = Math.random() < .5 ? rnd(4, 20) : rnd(w - 20, w - 4); g.fillRect(x, rnd(0, h), rnd(2, 6), rnd(1, 4)); }
    g.fillStyle = 'rgba(239,230,208,.85)'; g.font = 'bold 36px monospace'; g.textAlign = 'center'; g.fillText('PX-ORE', w / 2, h / 2 + 12);
  }, false),
  cobble: canvasTex(512, 512, (g, w, h) => { // Lowmarket paving: rounded setts in mortar, polished where people walk, patched
    g.fillStyle = '#2a2622'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 40) for (let x = ((y / 40) % 2) * 30 - 30; x < w; x += 60) { const v = rnd(-8, 8) | 0, sx = x + rnd(-2, 2), sy = y + rnd(-2, 2), sw = 54 + rnd(-3, 3), sh = 34 + rnd(-2, 2);
      const gr = g.createLinearGradient(sx, sy, sx, sy + sh); gr.addColorStop(0, `rgb(${78 + v},${73 + v},${66 + v})`); gr.addColorStop(1, `rgb(${54 + v},${50 + v},${45 + v})`); g.fillStyle = gr;
      g.beginPath(); g.roundRect(sx + 3, sy + 3, sw, sh, 9); g.fill(); g.fillStyle = 'rgba(255,245,230,.08)'; g.beginPath(); g.roundRect(sx + 7, sy + 5, sw - 10, 7, 4); g.fill(); }
    for (let i = 0; i < 18; i++) { const x = rnd(0, w), y = rnd(0, h), gr = g.createRadialGradient(x, y, 0, x, y, rnd(30, 90)); gr.addColorStop(0, `rgba(${Math.random() < .5 ? '0,0,0,.18' : '160,120,60,.1'})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    g.fillStyle = 'rgba(70,74,78,.85)'; g.fillRect(rnd(40, 300), rnd(40, 300), 120, 80); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; // a deck-plate patch where the setts gave up
  }),
  ground: canvasTex(512, 512, (g, w, h) => { // Harbor: fine grit, pebbles with a lit side, hairline cracks, faint sulphur
    g.fillStyle = '#4c473c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = rnd(48, 92) | 0; g.fillStyle = `rgba(${v},${v - 5},${v - 15},${rnd(.15, .45)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(.6, 2.2), rnd(.6, 2.2)); }
    for (let i = 0; i < 26; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(40, 120), gr = g.createRadialGradient(x, y, 0, x, y, r); const sul = Math.random() < .35;
      gr.addColorStop(0, sul ? 'rgba(210,190,90,.07)' : `rgba(${Math.random() < .5 ? '0,0,0,.08' : '255,240,210,.05'})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } }
    for (let i = 0; i < 420; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(1.2, 4.5); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 1, y + 1.4, r, r * .75, 0, 0, 7); g.fill();
      const v = rnd(70, 120) | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 18})`; g.beginPath(); g.ellipse(x, y, r, r * .75, rnd(0, 3), 0, 7); g.fill(); g.fillStyle = 'rgba(255,245,220,.18)'; g.beginPath(); g.ellipse(x - r * .3, y - r * .3, r * .45, r * .3, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(20,16,10,.35)'; g.lineWidth = 1; for (let i = 0; i < 30; i++) { let x = rnd(0, w), y = rnd(0, h); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-18, 18); y += rnd(-18, 18); g.lineTo(x, y); } g.stroke(); }
  }),
  hull: canvasTex(512, 512, (g, w, h) => { // voyage hull plate: three hundred years of weather on it
    g.fillStyle = '#5a5850'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,245,225'},${rnd(.02, .07)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(4, 50), rnd(3, 24), rnd(0, 3), 0, 7); g.fill(); }
    for (let i = 0; i < 50; i++) { const x = rnd(0, w), y = rnd(0, h * .8), gr = g.createLinearGradient(0, y, 0, y + rnd(60, 220)); gr.addColorStop(0, 'rgba(120,60,25,.32)'); gr.addColorStop(1, 'rgba(120,60,25,0)'); g.fillStyle = gr; g.fillRect(x, y, rnd(3, 10), 240); }
    for (const [x0, y0, x1, y1] of [[0, h / 3, w, h / 3], [0, h * 2 / 3, w, h * 2 / 3], [w / 2, 0, w / 2, h / 3], [w / 4, h / 3, w / 4, h * 2 / 3], [w * .7, h * 2 / 3, w * .7, h]]) {
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,245,225,.1)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + 2, y0 + 3); g.lineTo(x1 + 2, y1 + 3); g.stroke();
      const n = Math.hypot(x1 - x0, y1 - y0) / 22; for (let k = 1; k < n; k++) { const t = k / n, x = lerp(x0, x1, t) + (y0 === y1 ? 0 : 9), y = lerp(y0, y1, t) + (y0 === y1 ? 9 : 0); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,245,225,.15)'; g.beginPath(); g.arc(x - .8, y - .8, 1.2, 0, 7); g.fill(); } }
    const sc = g.createRadialGradient(w * .3, h * .75, 0, w * .3, h * .75, 160); sc.addColorStop(0, 'rgba(10,8,6,.55)'); sc.addColorStop(1, 'rgba(10,8,6,0)'); g.fillStyle = sc; g.fillRect(0, 0, w, h); // a burn
  }),
  shop: canvasTex(512, 512, (g, w, h) => { // shopfronts: rolled shutters, painted fascias, a doorway, grime at the foot
    g.fillStyle = '#3f3a36'; g.fillRect(0, 0, w, h);
    const cols = ['#6b3b2a', '#2f4b5a', '#5a5a2f', '#4a2f4a', '#2f5a45', '#7a5a2a'];
    for (let i = 0; i < 2; i++) { const x = i * 256, c = cols[(Math.random() * cols.length) | 0];
      g.fillStyle = c; g.fillRect(x + 14, 60, 228, 50); g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(x + 14, 60, 228, 4); // fascia
      g.fillStyle = '#4a4744'; g.fillRect(x + 20, 120, 216, 300); for (let k = 0; k < 30; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.05)'; g.fillRect(x + 20, 120 + k * 10, 216, 5); } // shutter slats
      g.fillStyle = c; g.globalAlpha = .55; g.fillRect(x + 20, 120, 216, 300); g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 20, 410, 216, 10); g.fillStyle = '#1f1c1a'; g.fillRect(x + 236, 130, 14, 290);
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(230,220,200,.18)'; g.fillRect(x + rnd(30, 200), rnd(140, 380), rnd(20, 50), rnd(14, 30)); } } // old bills pasted up
    const gr = g.createLinearGradient(0, h * .78, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a2622'; g.fillRect(0, 440, w, 72);
  }),
  stars: canvasTex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#010205'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const b = Math.random() ** 3; g.fillStyle = `rgba(${200 + rnd(0, 55) | 0},${200 + rnd(0, 55) | 0},255,${.25 + b * .75})`; const s = b > .85 ? 2 : 1; g.fillRect(rnd(0, w), rnd(0, h), s, s); }
    const gr = g.createLinearGradient(0, h * .3, w, h * .7); gr.addColorStop(0, 'rgba(60,70,110,0)'); gr.addColorStop(.5, 'rgba(70,80,130,.12)'); gr.addColorStop(1, 'rgba(60,70,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false),
  harbor: canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#1f5f9a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const y = rnd(0, h), band = Math.sin(y / h * 18) * .5 + .5; g.fillStyle = `rgba(${235 - band * 30 | 0},${235 - band * 20 | 0},${215 - band * 40 | 0},${rnd(.05, .22)})`; g.beginPath(); g.ellipse(rnd(0, w), y, rnd(20, 140), rnd(3, 12), 0, 0, 7); g.fill(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(214,196,120,${rnd(.04, .12)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(30, 160), rnd(6, 20), 0, 0, 7); g.fill(); }
  }, false),
};
function mat(tex, color = 0xffffff, rough = .85, metal = .35) { return new THREE.MeshStandardMaterial({ map: tex || null, color, roughness: rough, metalness: metal }); }
const M = {
  wall: mat(TEX.wall, 0xc9ccd0, .8, .4), floor: mat(TEX.floor, 0xb0b4b8, .9, .5), ceil: mat(TEX.ceil, 0x9aa0a6, .9, .4),
  hazard: mat(TEX.hazard, 0xffffff, .7, .2), crate: mat(TEX.crate, 0xffffff, .8, .2), beam: mat(null, 0x2b2f34, .6, .7),
  stripAmber: new THREE.MeshBasicMaterial({ color: 0xffa640 }), stripCold: new THREE.MeshBasicMaterial({ color: 0x9fd2ff }),
  stripRed: new THREE.MeshBasicMaterial({ color: 0xff3a2a }), glass: new THREE.MeshBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: .07, depthWrite: false }),
  screen: new THREE.MeshBasicMaterial({ color: 0x3fd28a }), dark: mat(null, 0x15181b, .5, .6),
  cobble: mat(TEX.cobble, 0xffffff, .95, .05), ground: mat(TEX.ground, 0xffffff, 1, 0), shop: mat(TEX.shop, 0xffffff, .9, .1),
};
// scale box UVs to world metres so textures tile evenly
function boxGeo(w, h, d, tile = 2, rad) {
  const mn = Math.min(w, h, d), r = rad !== undefined ? rad : mn < .03 ? 0 : Math.min(mn * .22, mn > 1.5 ? .06 : .035);
  const g = r > 0 ? new THREE.BoxGeometry(w, h, d, 3, 3, 3) : new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, P = g.attributes.position, nrm = g.attributes.normal;
  if (r > 0) { // pull the inner grid lines out to the bevel line, then round the outer ring in toward it
    const H = [w / 2, h / 2, d / 2], v = [0, 0, 0], inn = [0, 0, 0];
    for (let i = 0; i < P.count; i++) { v[0] = P.getX(i); v[1] = P.getY(i); v[2] = P.getZ(i);
      for (let a = 0; a < 3; a++) { const t = Math.abs(v[a]); if (t > 1e-6 && t < H[a] - 1e-6) v[a] = Math.sign(v[a]) * (H[a] - r); inn[a] = clamp(v[a], -(H[a] - r), H[a] - r); }
      const dx = v[0] - inn[0], dy = v[1] - inn[1], dz = v[2] - inn[2], L = Math.hypot(dx, dy, dz);
      if (L > 1e-6) { P.setXYZ(i, inn[0] + dx / L * r, inn[1] + dy / L * r, inn[2] + dz / L * r); nrm.setXYZ(i, dx / L, dy / L, dz / L); } else P.setXYZ(i, v[0], v[1], v[2]); }
  }
  // UVs in world metres so textures tile evenly; face order px nx py ny pz nz
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], per = uv.count / 6;
  if (tile !== 'fit') for (let f = 0; f < 6; f++) for (let i = 0; i < per; i++) { const k = f * per + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
  return g;
}
// a crate shows its whole face once; everything else tiles in world metres
function box(w, h, d, m, x, y, z, parent = scene, tile = 2) { const mesh = new THREE.Mesh(boxGeo(w, h, d, m === M.crate ? 'fit' : tile), m); mesh.position.set(x, y, z); parent.add(mesh); return mesh; }

