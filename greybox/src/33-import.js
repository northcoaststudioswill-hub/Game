  /* ---------------------------------------------------------------- IMPORT: OTHER GAMES' WORLDS
     Bring a world built in another game into greybox as a 3D level to move through.
       kit.worldFromGrid(world)   a tile grid: { grid: ['....##..', ...], legend: { '#': 'wall', '~': 'water', ... },
                                  colors: { '#': '#7b8189', ... } (optional), cell: 1 (metres a tile), spawn: [col, row] }
                                  Kinds: floor, grass, path, sand, wall, building, water, tree, bush, rock, void.
       kit.worldFromImage(src, opts)  a picture of a world (a screenshot or map: URL, File, Blob or <canvas>), read by
                                  colour into such a grid: blue water, greens grass and trees, browns paths, greys walls
       kit.bootImport(world) / kit.bootImportImage(src)  boot it as a NEW game in a cartridge window over this one: the
                                  engine and the running game are left untouched (dropping a PNG or JPG does this)
     The import tool (node import_game.js your-game.html) opens any HTML game, plays a few keys to reach its world,
     captures it (or asks the game's window.greyboxWorld() for exact tiles) and writes a greybox game with it baked in.
     Inside a game's own code, worldFromGrid builds into that game (a booted import uses it to build itself); another
     call replaces the last one (walls, ground, trees; water stays). */
  const IMPORT = { solids: [], meshes: [], pieces: [], last: null };
  const KIND = { floor: 1, grass: 1, path: 1, sand: 1, wall: 1, building: 1, water: 1, tree: 1, bush: 1, rock: 1, void: 1, object: 1 };
  const KIND_H = { wall: 3, building: 4.5, rock: 0.9, bush: 0.7, object: 1 };
  const KIND_COL = { floor: '#9aa0a7', grass: '#7fae5a', path: '#c8ab7a', sand: '#d9c48f', wall: '#7b8189', building: '#b9b1a3', rock: '#8a8f96', bush: '#4f8a3e', object: '#c0503a' };
  function clearImport() {
    for (const s of IMPORT.solids) { const i = solids.indexOf(s); if (i >= 0) solids.splice(i, 1); }
    for (const m of IMPORT.meshes) { m.removeFromParent(); const i = levelMeshes.indexOf(m); if (i >= 0) levelMeshes.splice(i, 1); }
    for (const g of IMPORT.pieces) { g.removeFromParent(); const i = CITY.pieces.indexOf(g); if (i >= 0) CITY.pieces.splice(i, 1); }
    IMPORT.solids.length = 0; IMPORT.meshes.length = 0; IMPORT.pieces.length = 0;
  }
  function trackBuild(fn) {   // whatever fn adds to the level is remembered, so the next import can take it away
    const s0 = solids.length, m0 = levelMeshes.length, p0 = CITY.pieces.length;
    fn();
    IMPORT.solids.push(...solids.slice(s0)); IMPORT.meshes.push(...levelMeshes.slice(m0)); IMPORT.pieces.push(...CITY.pieces.slice(p0));
  }
  function worldFromGrid(W, opts) {
    opts = Object.assign({}, W, opts || {});
    const grid = opts.grid, legend = opts.legend || {}, colors = opts.colors || {}, cell = opts.cell || 1;
    if (!Array.isArray(grid) || !grid.length) throw new Error('kit.worldFromGrid: grid is an array of strings');
    const rows = grid.length, cols = Math.max(...grid.map((r) => r.length));
    const ox = -cols * cell / 2, oz = -rows * cell / 2;   // centred on the room
    const kindAt = (c, r) => { const ch = (grid[r] || '')[c]; if (ch === undefined || ch === ' ') return 'void'; const k = legend[ch] || (KIND[ch] ? ch : 'floor'); return KIND[k] ? k : 'floor'; };
    const colAt = (c, r) => { const ch = (grid[r] || '')[c]; return colors[ch] || KIND_COL[kindAt(c, r)] || '#9aa0a7'; };
    clearImport();
    const stats = {};
    trackBuild(() => {
      // run-length boxes row by row: same kind and colour side by side become one
      for (let r = 0; r < rows; r++) {
        let c = 0;
        while (c < cols) {
          const k = kindAt(c, r), col = colAt(c, r);
          let e = c + 1;
          while (e < cols && kindAt(e, r) === k && colAt(e, r) === col) e++;
          const x = ox + (c + e) / 2 * cell, z = oz + (r + 0.5) * cell, w = (e - c) * cell;
          stats[k] = (stats[k] || 0) + (e - c);
          if (k === 'wall' || k === 'building' || k === 'rock' || k === 'bush' || k === 'object') {
            const made = box(x, 0, z, w, (opts.heights && opts.heights[k]) || KIND_H[k], cell, parseInt(col.slice(1), 16));
            if (k === 'bush') made.solid.surface = 'grass';
            if (k === 'wall' || k === 'building') made.solid.climb = !!opts.climbable;
          } else if (k !== 'void' && k !== 'water') {
            const made = box(x, 0, z, w, 0.04, cell, parseInt(col.slice(1), 16));
            made.solid.surface = k === 'grass' ? 'grass' : k === 'path' || k === 'sand' ? 'gravel' : 'concrete';
          }
          c = e;
        }
      }
      // trees: one every other tile of a tree patch, so a forest doesn't become a wall
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (kindAt(c, r) === 'tree' && (r + c) % 2 === 0) {
        const x = ox + (c + 0.5) * cell, z = oz + (r + 0.5) * cell;
        box(x, 0, z, 0.35 * cell, 2.6, 0.35 * cell, WARM);
        box(x, 2.6, z, 1.6 * cell, 1.8, 1.6 * cell, parseInt((colors[(grid[r] || '')[c]] || '#4f8a3e').slice(1), 16));
      }
    });
    // water: the biggest rectangles of water tiles, each cut into the floor
    const used = grid.map((row) => [...row].map(() => false));
    let pools = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (used[r][c] || kindAt(c, r) !== 'water') continue;
      let e = c; while (e + 1 < cols && kindAt(e + 1, r) === 'water' && !used[r][e + 1]) e++;
      let b = r; outer: while (b + 1 < rows) { for (let k = c; k <= e; k++) if (kindAt(k, b + 1) !== 'water' || used[b + 1][k]) break outer; b++; }
      for (let rr = r; rr <= b; rr++) for (let k = c; k <= e; k++) used[rr][k] = true;
      if ((e - c + 1) * (b - r + 1) < 4 || pools > 24) continue;   // tiny puddles stay floor
      addWater(ox + c * cell, oz + r * cell, ox + (e + 1) * cell, oz + (b + 1) * cell, opts.waterDepth || 2.5); pools++;
    }
    // spawn: the given tile, or the walkable tile nearest the middle
    let sp = opts.spawn;
    if (!sp) {
      let best = null, bd = Infinity;
      const walk = (k) => k === 'floor' || k === 'grass' || k === 'path' || k === 'sand';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (walk(kindAt(c, r))) { const d = Math.hypot(c - cols / 2, r - rows / 2); if (d < bd) { bd = d; best = [c, r]; } }
      sp = best || [cols / 2, rows / 2];
    }
    const at = new T.Vector3(ox + (sp[0] + 0.5) * cell, 0.05, oz + (sp[1] + 0.5) * cell);
    if (opts.teleport !== false) { P.pos.copy(at); P.vel.set(0, 0, 0); P.visY = at.y; RESPAWN.at = at.clone(); }
    IMPORT.last = { rows, cols, cell, stats, pools, spawn: at.toArray() };
    EVT.emit('import', IMPORT.last);
    return IMPORT.last;
  }
  // ---- reading a picture of a world
  function classify(r, g, b) {   // a colour to a kind of ground
    const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, v = mx, s = mx ? (mx - mn) / mx : 0;
    let h = 0;
    if (mx !== mn) { const d = (mx - mn) * 255; h = mx * 255 === r ? ((g - b) / d) % 6 : mx * 255 === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
    if (v < 0.12) return 'void';
    if (s > 0.25 && h >= 185 && h <= 250 && v > 0.3) return 'water';
    if (s > 0.22 && h >= 65 && h <= 165) return v < 0.42 ? 'tree' : 'grass';
    if (s > 0.15 && h >= 18 && h < 65) return v > 0.75 && s < 0.35 ? 'sand' : v > 0.4 ? 'path' : 'wall';
    if (s < 0.14) return v > 0.82 ? 'floor' : v > 0.3 ? 'wall' : 'wall';
    if (s > 0.45 && v > 0.45) return 'object';
    return 'floor';
  }
  function gridFromPixels(data, w, h, opts) {
    opts = opts || {};
    const maxCells = opts.maxCells || 64, px = opts.cellPx || Math.max(1, Math.ceil(Math.max(w, h) / maxCells));
    const cols = Math.floor(w / px), rows = Math.floor(h / px), grid = [], colors = {}, legend = {}, palette = new Map();
    const CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!$%&*+-/<=>?@^_|';
    for (let r = 0; r < rows; r++) {
      let line = '';
      for (let c = 0; c < cols; c++) {
        let R = 0, G = 0, B = 0, n = 0;
        for (let y = r * px; y < (r + 1) * px; y += Math.max(1, px >> 2)) for (let x = c * px; x < (c + 1) * px; x += Math.max(1, px >> 2)) { const i = (y * w + x) * 4; R += data[i]; G += data[i + 1]; B += data[i + 2]; n++; }
        R /= n; G /= n; B /= n;
        const kind = classify(R, G, B);
        const q = (v) => Math.min(255, Math.round(v / 24) * 24);   // quantised, so similar colours share a block
        const hex = '#' + [q(R), q(G), q(B)].map((v) => v.toString(16).padStart(2, '0')).join('');
        const key = kind + hex;
        if (!palette.has(key)) { const ch = palette.size < CH.length ? CH[palette.size] : KIND_CH[kind]; palette.set(key, ch); legend[ch] = kind; colors[ch] = hex; }
        line += palette.get(key);
      }
      grid.push(line);
    }
    return { grid, legend, colors, cell: opts.cell || 1 };
  }
  const KIND_CH = { floor: '.', grass: ',', path: ':', sand: ';', wall: '#', building: 'B', water: '~', tree: 'T', bush: 'b', rock: 'o', void: ' ', object: 'x' };
  function imageToCanvas(src) {
    return new Promise((resolve, reject) => {
      if (src && src.getContext) return resolve(src);
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); resolve(c); };
      img.onerror = () => reject(new Error('Could not load the picture' + (location.protocol === 'file:' ? ' (a page opened from disk cannot read files: drop the picture onto the page or serve the folder)' : '')));
      img.src = (typeof Blob !== 'undefined' && src instanceof Blob) ? URL.createObjectURL(src) : src;
    });
  }
  async function worldFromImage(src, opts) {
    const c = await imageToCanvas(src);
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const W = gridFromPixels(data, c.width, c.height, opts);
    return worldFromGrid(W, opts);
  }
  /* Booting an import: a new instance of the engine in a cartridge window over this one (index.html?boot=import), so
     the running game and the engine are left exactly as they were. This game pauses underneath; Close (or Escape)
     comes back to it. The world goes over by message, which works from disk too. */
  const BOOTED = { frame: null, world: null };
  function bootImport(world, opts) {
    if (BOOTED.frame) closeImport();
    const W = Object.assign({}, world, opts || {});
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0c0f12';
    const f = document.createElement('iframe');
    f.allow = 'gamepad; autoplay; fullscreen';   // before it loads, so its controller works
    f.title = 'Imported world';
    f.style.cssText = 'width:100%;height:100%;border:0;display:block';
    f.src = location.pathname + '?boot=import';
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = 'Close'; close.style.cssText = 'position:absolute;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:61;padding:8px 14px';
    close.addEventListener('click', closeImport);
    wrap.append(f, close); document.body.appendChild(wrap);
    BOOTED.frame = wrap; BOOTED.iframe = f; BOOTED.world = W;
    f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (err) { /* cross-origin from disk: focus by clicking */ } });
    toast('Booting the imported world');
    return f;
  }
  function closeImport() {
    if (!BOOTED.frame) return;
    BOOTED.frame.remove(); BOOTED.frame = BOOTED.iframe = null;
    last = performance.now();   // no giant first frame after the pause
    toast('Back');
  }
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === 'greybox-ready' && BOOTED.iframe && e.source === BOOTED.iframe.contentWindow) e.source.postMessage({ type: 'greybox-world', world: BOOTED.world }, '*');
    else if (d.type === 'greybox-close' && BOOTED.iframe && e.source === BOOTED.iframe.contentWindow) closeImport();
    else if (d.type === 'greybox-world' && BOOT === 'import' && !IMPORT.last) {   // we are the booted instance: build what we were sent
      const r = worldFromGrid(d.world);
      toast('Imported: ' + r.cols + ' x ' + r.rows + ' tiles');
    }
  });
  if (BOOT === 'import') {   // tell whoever booted us that we are ready for the world; Escape asks to close
    setTimeout(() => { try { window.parent.postMessage({ type: 'greybox-ready' }, '*'); } catch (err) { /* not in a frame */ } }, 0);
    window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && $('help').hidden) window.parent.postMessage({ type: 'greybox-close' }, '*'); });
  }
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && BOOTED.frame) closeImport(); });
  async function bootImportImage(src, opts) {
    const c = await imageToCanvas(src);
    const W = gridFromPixels(c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height, opts);
    return bootImport(W, opts);
  }
  window.addEventListener('drop', (e) => {   // a picture dropped on the page: boot its world as a new game (here, if this is one)
    const f = [...(e.dataTransfer ? e.dataTransfer.files : [])].find((q) => /\.(png|jpe?g|webp|gif)$/i.test(q.name));
    if (!f) return;
    e.preventDefault();
    (BOOT === 'import' ? worldFromImage(f) : bootImportImage(f)).catch((err) => toast(String(err.message || err)));
  });
