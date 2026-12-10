/* WORLDMAP: the whole level seen from above, on a card: ground and its floors, hills shaded, water, roads, buildings,
   trees, fences, found places, portals, where to go next and where she is (an arrow the way she faces).
   Menu > Map (the comma key). Tap a found place on the map to travel there (kits/travel).

     "map": { "explore": true }   only what she has been near is drawn (the rest stays as fog); saved with the game
     "map": { "off": true }       no map

   kit.mapOpen(), kit.mapImage() (a data: URL of the map, for tests and pictures), kit.mapExplored() (0..1). */
GB.module('worldmap', { needs: ['ui', 'input', 'hero', 'level', 'render'], uses: ['travel', 'flow', 'links', 'missions', 'materials'] }, (gb) => {
  const L = gb.level, CFG = Object.assign({ explore: false, off: false }, gb.config.map || {});
  const hero = () => gb.hero.hero;
  const FLOOR = { grass: '#7fae5a', meadow: '#93b866', flowers: '#93b866', dirt: '#a8916b', soil: '#8f7a5a', sand: '#d9c48f', snow: '#eef2f4', cobble: '#9c9488', stone: '#a29d94', concrete: '#b0b5bb',
    planks: '#b08a5e', tiles: '#a9b8c6', brick: '#a8796a', water: '#4f8fc0', rock: '#8d8a84', hedge: '#4f7a3a', metal: '#8f949a', asphalt: '#6b6f74', carpet: '#9a6a6a', marble: '#d8d6d0' };
  // the map's extent: the room, or the floors and things when they reach further
  function extent() {
    const r = L.room, e = { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 };
    if (L.terrain && L.terrain.on) { e.x0 = Math.max(e.x0, L.terrain.x0); e.z0 = Math.max(e.z0, L.terrain.z0); }
    return e;
  }
  // ---- explored cells (4 m), kept in the save
  const EXP = new Set(), CELL = 4;
  const ek = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
  gb.on('saving', () => { if (CFG.explore && gb.missions) gb.missions.SAVE.data.mapSeen = Array.from(EXP); });
  gb.on('load', (s) => { if (CFG.explore && s && s.data && s.data.mapSeen) { EXP.clear(); for (const k of s.data.mapSeen) EXP.add(k); dirty = true; } });
  let lastCell = '';
  gb.phase('react', () => {
    if (!CFG.explore) return;
    const h = hero(); if (!h || !h.state) return;
    const k = ek(h.state.pos.x, h.state.pos.z); if (k === lastCell) return; lastCell = k;
    const cx = Math.floor(h.state.pos.x / CELL), cz = Math.floor(h.state.pos.z / CELL);
    let grew = false;
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j <= 10) { const kk = (cx + i) + ',' + (cz + j); if (!EXP.has(kk)) { EXP.add(kk); grew = true; } }
    if (grew) dirty = true;
  });

  // ---- the still layer: drawn once, again when the level changes
  let base = null, dirty = true, view = null;
  gb.on('placed', () => { dirty = true; });
  gb.on('terrain', () => { dirty = true; });
  function drawBase(px) {
    const e = extent(), W = e.x1 - e.x0, D = e.z1 - e.z0, s = px / Math.max(W, D), cw = Math.round(W * s), ch = Math.round(D * s);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), X = (x) => (x - e.x0) * s, Z = (z) => (z - e.z0) * s;
    g.fillStyle = FLOOR[gb.config.floor] || '#c9cdd2'; g.fillRect(0, 0, cw, ch);
    // floors, in the order they were laid
    const placed = gb.placed();
    for (const r of placed) { const sp = r.spec; if (sp.type !== 'floor' || !sp.area) continue; const a = sp.area; g.fillStyle = FLOOR[sp.material || 'grass'] || '#b9bdb3'; g.fillRect(X(a[0]), Z(a[1]), (a[2] - a[0]) * s, (a[3] - a[1]) * s); }
    // gardens (soil) and squares (paving), drawn as their ground
    for (const r of placed) { const sp = r.spec; if (!sp.area || (sp.type !== 'garden' && sp.type !== 'square')) continue; const a = sp.area; g.fillStyle = sp.type === 'garden' ? (sp.kind === 'orchard' ? '#8fb060' : '#8a6a48') : FLOOR[sp.material || 'cobble'] || '#9c9488'; g.fillRect(X(a[0]), Z(a[1]), (a[2] - a[0]) * s, (a[3] - a[1]) * s); }
    // hills shaded and water, a cell at a time
    const terr = L.terrain && L.terrain.on, step = Math.max(0.5, W / 160);
    if (terr || L.POOLS.length) {
      const img = g.getImageData(0, 0, cw, ch), d = img.data;
      for (let z = e.z0; z < e.z1; z += step) for (let x = e.x0; x < e.x1; x += step) {
        const wet = L.inWater(x + step / 2, z + step / 2);
        let col = null, k = 0;
        if (wet) col = [79, 143, 192];
        else if (terr) { const gr = L.gradAt ? L.gradAt(x, z) : null, hy = L.heightAt(x, z); k = clamp01(0.5 + (gr ? (gr[0] - gr[1]) * 0.35 : 0)) * 0.35 - 0.17 + hy * 0.012; }
        for (let pz = Math.floor(Z(z)); pz < Math.min(ch, Math.ceil(Z(z + step))); pz++) for (let pxx = Math.floor(X(x)); pxx < Math.min(cw, Math.ceil(X(x + step))); pxx++) {
          const o = (pz * cw + pxx) * 4;
          if (col) { d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; } else if (k) { for (let q = 0; q < 3; q++) d[o + q] = Math.max(0, Math.min(255, d[o + q] * (1 + k))); }
        }
      }
      g.putImageData(img, 0, 0);
    }
    // roads
    if (gb.links) for (const rd of gb.links.ROADS) {
      g.strokeStyle = '#8c8478'; g.lineWidth = Math.max(2, rd.hw * 2 * s); g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); rd.pts.forEach((q, i) => (i ? g.lineTo(X(q[0]), Z(q[1])) : g.moveTo(X(q[0]), Z(q[1])))); g.stroke();
    }
    // solids: trees as dots, bridges brown, fences thin, everything else by height
    const plants = [];
    for (const so of L.solids) {
      if (so.plant) { plants.push(so); continue; }
      const hgt = so.y1 - Math.max(so.y0, terr ? L.heightAt((so.x0 + so.x1) / 2, (so.z0 + so.z1) / 2) : 0);
      if (!so.bridge && !so.fence && hgt < 0.4) continue;
      g.fillStyle = so.bridge ? '#9c7b55' : so.fence ? '#6d5a46' : hgt > 2.5 ? '#5d6670' : '#7d858e';
      g.fillRect(X(so.x0), Z(so.z0), Math.max(1, (so.x1 - so.x0) * s), Math.max(1, (so.z1 - so.z0) * s));
    }
    g.fillStyle = '#3f6e35';
    for (const so of plants) { const r = Math.max(1.2, Math.min(4, (so.x1 - so.x0) * s * 1.6)); g.beginPath(); g.arc(X((so.x0 + so.x1) / 2), Z((so.z0 + so.z1) / 2), r, 0, 7); g.fill(); }
    base = { c, e, s, cw, ch, X, Z };
    dirty = false;
    return base;
  }
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // ---- the moving layer: fog, places, portals, the goal, her
  function draw(canvas) {
    const px = Math.min(1024, Math.max(320, Math.round(Math.min(window.innerWidth, window.innerHeight) * 1.6)));
    if (dirty || !base) drawBase(px);
    const B = base, g = canvas.getContext('2d');
    canvas.width = B.cw; canvas.height = B.ch;
    g.drawImage(B.c, 0, 0);
    if (CFG.explore) {
      g.fillStyle = 'rgba(30,34,40,.92)';
      for (let z = Math.floor(B.e.z0 / CELL); z < Math.ceil(B.e.z1 / CELL); z++) for (let x = Math.floor(B.e.x0 / CELL); x < Math.ceil(B.e.x1 / CELL); x++) if (!EXP.has(x + ',' + z)) g.fillRect(Math.floor(B.X(x * CELL)), Math.floor(B.Z(z * CELL)), Math.ceil(CELL * B.s) + 1, Math.ceil(CELL * B.s) + 1);
    }
    const font = Math.max(11, Math.round(B.cw / 42));
    g.font = '600 ' + font + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,24,29,.85)';
    const label = (t, x, y, col) => { g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
    const hits = [];
    if (gb.flow) for (const P of gb.flow.PORTALS) { const x = B.X(P.x), y = B.Z(P.z); g.fillStyle = '#9a6cff'; g.beginPath(); g.arc(x, y, font * 0.45, 0, 7); g.fill(); }
    if (gb.travel) for (const P of gb.travel.PLACES) {
      const x = B.X(P.x), y = B.Z(P.z), seen = !CFG.explore || EXP.has(ek(P.x, P.z));
      if (!seen) continue;
      g.fillStyle = P.found ? '#ffd27a' : '#c7ccd2'; g.beginPath(); g.moveTo(x, y - font * 0.5); g.lineTo(x + font * 0.4, y); g.lineTo(x, y + font * 0.5); g.lineTo(x - font * 0.4, y); g.closePath(); g.fill();
      label(P.found ? P.name : '?', x, y - font * 0.75, P.found ? '#fff' : '#c7ccd2');
      if (P.found) hits.push({ x, y, name: P.name });
    }
    const goal = gb.travel && gb.travel.goalAt ? gb.travel.goalAt() : null;
    if (goal) { const gx = B.X(goal[0]), gz = B.Z(goal[goal.length === 2 ? 1 : 2]); g.fillStyle = '#ffb020'; g.beginPath(); g.moveTo(gx, gz); g.lineTo(gx - font * 0.45, gz - font * 0.8); g.lineTo(gx + font * 0.45, gz - font * 0.8); g.closePath(); g.fill(); g.strokeStyle = '#ffb020'; g.lineWidth = 2; g.beginPath(); g.arc(gx, gz, font * 0.6, 0, 7); g.stroke(); }
    const h = hero();
    if (h && h.state) {
      const x = B.X(h.state.pos.x), y = B.Z(h.state.pos.z), yaw = h.state.yaw || 0, r = font * 0.75;
      const dx = Math.sin(yaw), dz = Math.cos(yaw);
      g.fillStyle = '#ffffff'; g.strokeStyle = '#e0483a'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x + dx * r, y + dz * r); g.lineTo(x - dz * r * 0.6 - dx * r * 0.5, y + dx * r * 0.6 - dz * r * 0.5); g.lineTo(x + dz * r * 0.6 - dx * r * 0.5, y - dx * r * 0.6 - dz * r * 0.5); g.closePath(); g.stroke(); g.fill();
    }
    view = { hits, B };
    return canvas;
  }

  // ---- the card
  const sheet = gb.ui.sheet('mapSheet', 'Map', () => render());
  const cv = document.createElement('canvas');
  cv.style.cssText = 'display:block;width:100%;max-height:70vh;object-fit:contain;border-radius:12px;touch-action:none;background:#2a2f36';
  function render() {
    sheet.body.innerHTML = '';
    sheet.body.appendChild(cv); draw(cv);
    const note = document.createElement('p'); note.className = 'note';
    note.textContent = gb.travel && gb.travel.PLACES.some((P) => P.found) ? 'Tap a gold place to travel there. North is up.' : 'North is up. Signposts you find show here.';
    sheet.body.appendChild(note);
  }
  gb.ui.tap(cv, (ev) => {
    if (!view || !gb.travel) return;
    const r = cv.getBoundingClientRect(), sx = cv.width / r.width, x = (ev.clientX - r.left) * sx, y = (ev.clientY - r.top) * sx;
    let best = null, bd = Math.max(26, cv.width / 18);
    for (const q of view.hits) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } }
    if (best) { sheet.close ? sheet.close() : sheet.toggle(); gb.travel.travelTo(best.name); }
  });
  if (!CFG.off) {
    gb.input.action('worldMap', { keys: ['Comma'], hint: '', players: 'one', touch: { label: 'Map', menu: true } });
    gb.phase('input', () => { if (gb.input.one.pressed('worldMap')) sheet.toggle(); });
  }
  // the open card follows her while it is up
  let tick = 0;
  gb.phase('ui', (dt) => { if (!sheet.el || !sheet.el.classList || !cv.isConnected) return; tick += dt || 0.016; if (tick > 0.25) { tick = 0; draw(cv); } });

  return { draw, extent,
    kit: {
      mapOpen: () => { sheet.toggle(); return true; },
      mapImage: () => { const c = document.createElement('canvas'); draw(c); return c.toDataURL('image/png'); },
      mapExplored: () => { const e = extent(); let n = 0, k = 0; for (let z = Math.floor(e.z0 / CELL); z < Math.ceil(e.z1 / CELL); z++) for (let x = Math.floor(e.x0 / CELL); x < Math.ceil(e.x1 / CELL); x++) { n++; if (EXP.has(x + ',' + z)) k++; } return CFG.explore ? k / n : 1; },
      mapHits: () => (view ? view.hits.map((q) => ({ name: q.name, x: q.x, y: q.y })) : [])
    } };
});
