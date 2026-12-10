/* IMPORTER: bring a world made in another game into greybox, as a thing in the game file.

     { "type": "world", "grid": ["....##..", ...], "legend": { "#": "wall", "~": "water" }, "colors": { "#": "#7b8189" },
       "cell": 1, "spawn": [col, row], "climbable": false }

   Tile kinds: floor, grass, path, sand, wall, building, water, tree, bush, rock, object, void (a space is void).
   A world is a thing like any other: the game file places it, and removing it takes every piece away again.

     kit.worldFromGrid(world)       place a tile world (recorded in the game file; it replaces the last one)
     kit.worldFromImage(src, opts)  read a picture of a world (URL, File, Blob or canvas) by colour into tiles, then place it:
                                    blue water, greens grass and trees, browns paths, greys walls
     kit.gridFromImage(src, opts)   just the tiles, to look at or edit first
     kit.bootImport(world)          open it as a NEW game in a window over this one (this one pauses; Close comes back)
     kit.bootImportImage(src)       the same from a picture. Dropping a picture on the page does this, and so does
                                    the Import button (a file picker, so it works on a phone)
   node import_game.js other-game.html plays another HTML game, takes its world and writes a greybox game with it. */
GB.module('importer', { needs: ['level', 'ui', 'hero', 'motion'] }, (gb) => {
  const L = gb.level;
  const KIND = { floor: 1, grass: 1, path: 1, sand: 1, wall: 1, building: 1, water: 1, tree: 1, bush: 1, rock: 1, void: 1, object: 1 };
  const KIND_H = { wall: 3, building: 4.5, rock: 0.9, bush: 0.7, object: 1 };
  const KIND_COL = { floor: '#9aa0a7', grass: '#7fae5a', path: '#c8ab7a', sand: '#d9c48f', wall: '#7b8189', building: '#b9b1a3', rock: '#8a8f96', bush: '#4f8a3e', object: '#c0503a' };
  const KIND_CH = { floor: '.', grass: ',', path: ':', sand: ';', wall: '#', building: 'B', water: '~', tree: 'T', bush: 'b', rock: 'o', void: ' ', object: 'x' };
  const STATE = { last: null, spec: null };

  // ---- a tile grid into boxes and pools
  function build(W) {
    const grid = W.grid, legend = W.legend || {}, colors = W.colors || {}, cell = W.cell || 1;
    if (!Array.isArray(grid) || !grid.length) throw new Error('world: grid is an array of strings');
    const rows = grid.length, cols = Math.max(...grid.map((r) => r.length));
    const off = W.at || [0, 0];
    const ox = off[0] - cols * cell / 2, oz = off[1] - rows * cell / 2;   // centred on `at` (the room's middle)
    const kindAt = (c, r) => { const ch = (grid[r] || '')[c]; if (ch === undefined || ch === ' ') return 'void'; const k = legend[ch] || (KIND[ch] ? ch : 'floor'); return KIND[k] ? k : 'floor'; };
    const colAt = (c, r) => { const ch = (grid[r] || '')[c]; return colors[ch] || KIND_COL[kindAt(c, r)] || '#9aa0a7'; };
    const pieces = [], pools = [], stats = {};
    const box = (x, y, z, w, h, d, col) => { const b = L.box(x, y, z, w, h, d, col); pieces.push(b); return b; };
    // run-length boxes row by row: the same kind and colour side by side become one
    for (let r = 0; r < rows; r++) {
      let c = 0;
      while (c < cols) {
        const k = kindAt(c, r), col = colAt(c, r);
        let e = c + 1;
        while (e < cols && kindAt(e, r) === k && colAt(e, r) === col) e++;
        const x = ox + (c + e) / 2 * cell, z = oz + (r + 0.5) * cell, w = (e - c) * cell;
        stats[k] = (stats[k] || 0) + (e - c);
        if (KIND_H[k]) {
          const made = box(x, 0, z, w, (W.heights && W.heights[k]) || KIND_H[k], cell, col);
          if (k === 'bush') made.solid.surface = 'grass';
          if (k === 'wall' || k === 'building') made.solid.climb = !!W.climbable;
        } else if (k !== 'void' && k !== 'water' && k !== 'tree') {
          const made = box(x, 0, z, w, 0.04, cell, col);
          made.solid.surface = k === 'grass' ? 'grass' : k === 'path' || k === 'sand' ? 'gravel' : 'concrete';
        } else if (k === 'tree') box(x, 0, z, w, 0.04, cell, KIND_COL.grass).solid.surface = 'grass';
        c = e;
      }
    }
    // trees: one every other tile of a patch, so a forest is not a wall
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (kindAt(c, r) === 'tree' && (r + c) % 2 === 0) {
      const x = ox + (c + 0.5) * cell, z = oz + (r + 0.5) * cell;
      box(x, 0, z, 0.35 * cell, 2.6, 0.35 * cell, L.colors.WARM);
      box(x, 2.6, z, 1.6 * cell, 1.8, 1.6 * cell, colors[(grid[r] || '')[c]] || '#4f8a3e');
    }
    // water: the biggest rectangles of water tiles, each cut into the floor; tiny puddles stay floor
    const used = grid.map(() => new Array(cols).fill(false));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (used[r][c] || kindAt(c, r) !== 'water') continue;
      let e = c; while (e + 1 < cols && kindAt(e + 1, r) === 'water' && !used[r][e + 1]) e++;
      const rowFree = (rr) => { for (let k = c; k <= e; k++) if (kindAt(k, rr) !== 'water' || used[rr][k]) return false; return true; };
      let b = r; while (b + 1 < rows && rowFree(b + 1)) b++;
      for (let rr = r; rr <= b; rr++) for (let k = c; k <= e; k++) used[rr][k] = true;
      if ((e - c + 1) * (b - r + 1) < 4 || pools.length > 24) { for (let rr = r; rr <= b; rr++) box(ox + (c + e + 1) / 2 * cell, 0, oz + (rr + 0.5) * cell, (e - c + 1) * cell, 0.04, cell, KIND_COL.sand); continue; }
      pools.push(L.pool(ox + c * cell, oz + r * cell, ox + (e + 1) * cell, oz + (b + 1) * cell, W.waterDepth || 2.5));
    }
    // spawn: the given tile, or the walkable tile nearest the middle
    let sp = W.spawn;
    if (!sp) {
      let best = null, bd = Infinity;
      const walk = (k) => k === 'floor' || k === 'grass' || k === 'path' || k === 'sand';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (walk(kindAt(c, r))) { const d = Math.hypot(c - cols / 2, r - rows / 2); if (d < bd) { bd = d; best = [c, r]; } }
      sp = best || [cols / 2, rows / 2];
    }
    const spawn = [ox + (sp[0] + 0.5) * cell, 0.05, oz + (sp[1] + 0.5) * cell];
    return { pieces, pools, info: { rows, cols, cell, stats, pools: pools.length, spawn } };
  }
  function unbuild(h) {
    if (!h) return;
    for (const p of h.pieces) L.removePiece(p);
    for (const q of h.pools) L.removePool(q);
    if (STATE.last === h) STATE.last = STATE.spec = null;
  }
  function moveHeroTo(h) {   // the hero (and where she comes back to) goes to the world's spawn
    const [x, y, z] = h.info.spawn, hero = gb.hero.hero;
    hero.respawn = { x, y, z, yaw: 0 };
    gb.motion.teleport(hero, x, y, z);
  }
  gb.thing('world', { label: 'Imported world',
    place: (s) => {
      const h = build(s);
      STATE.last = h; STATE.spec = s;
      if (s.moveHero !== false) moveHeroTo(h);
      gb.emit('import', h.info);
      return h;
    },
    remove: unbuild });

  function worldFromGrid(W, opts) {
    const spec = Object.assign({ type: 'world' }, W, opts || {});
    delete spec.picture; delete spec.how;
    if (STATE.spec) gb.kit.unplace(STATE.spec);   // another import replaces the last one
    gb.kit.place(spec);
    return STATE.last.info;
  }

  // ---- reading a picture of a world (import_game.js reads this same code from here)
  function classify(r, g, b) {   // a colour to a kind of ground
    const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, v = mx, s = mx ? (mx - mn) / mx : 0;
    let h = 0;
    if (mx !== mn) { const d = (mx - mn) * 255; h = mx * 255 === r ? ((g - b) / d) % 6 : mx * 255 === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
    if (v < 0.12) return 'void';
    if (s > 0.25 && h >= 185 && h <= 250 && v > 0.3) return 'water';
    if (s > 0.22 && h >= 65 && h <= 165) return v < 0.42 ? 'tree' : 'grass';
    if (s > 0.15 && h >= 18 && h < 65) return v > 0.75 && s < 0.35 ? 'sand' : v > 0.4 ? 'path' : 'wall';
    if (s < 0.14) return v > 0.82 ? 'floor' : 'wall';
    if (s > 0.45 && v > 0.45) return 'object';
    return 'floor';
  }
  function gridFromPixels(data, w, h, opts) {
    opts = opts || {};
    const maxCells = opts.maxCells || 64, px = opts.cellPx || Math.max(1, Math.ceil(Math.max(w, h) / maxCells));
    const cols = Math.floor(w / px), rows = Math.floor(h / px), grid = [], colors = {}, legend = {}, palette = new Map();
    const CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!$%&*+-/<=>?@^_|';
    const KCH = { floor: '.', grass: ',', path: ':', sand: ';', wall: '#', building: 'B', water: '~', tree: 'T', bush: 'b', rock: 'o', void: ' ', object: 'x' };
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
        if (!palette.has(key)) { const ch = kind === 'void' ? ' ' : palette.size < CH.length ? CH[palette.size] : KCH[kind]; palette.set(key, ch); if (ch !== ' ') { legend[ch] = kind; colors[ch] = hex; } }
        line += palette.get(key);
      }
      grid.push(line);
    }
    return { grid, legend, colors, cell: opts.cell || 1 };
  }
  function imageToCanvas(src) {
    return new Promise((resolve, reject) => {
      if (src && src.getContext) return resolve(src);
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); resolve(c); };
      img.onerror = () => reject(new Error('Could not load the picture' + (location.protocol === 'file:' ? ' (a page opened from disk cannot read files by name: drop the picture onto the page instead)' : '')));
      img.src = (typeof Blob !== 'undefined' && src instanceof Blob) ? URL.createObjectURL(src) : src;
    });
  }
  async function gridFromImage(src, opts) {
    const c = await imageToCanvas(src);
    return gridFromPixels(c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height, opts);
  }
  const worldFromImage = async (src, opts) => worldFromGrid(await gridFromImage(src, opts), opts);

  /* Booting an import: a new copy of the engine in a window over this one (this page with ?boot=import, which starts
     blank), so the running game is left exactly as it was. This one holds still underneath; Close (or Escape) comes
     back. The world goes over by message, which works from disk too. */
  const BOOTED = { wrap: null, iframe: null, world: null };
  function bootImport(world, opts) {
    if (BOOTED.wrap) closeImport();
    const W = Object.assign({}, world, opts || {});
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0c0f12';
    const f = document.createElement('iframe');
    f.allow = 'gamepad; autoplay; fullscreen';
    f.title = 'Imported world';
    f.style.cssText = 'width:100%;height:100%;border:0;display:block';
    f.src = location.pathname + '?boot=import';
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = 'Close'; close.id = 'bImportClose';
    close.style.cssText = 'position:absolute;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:61;padding:8px 14px';
    close.addEventListener('click', closeImport);
    wrap.append(f, close); document.body.appendChild(wrap);
    Object.assign(BOOTED, { wrap, iframe: f, world: W });
    gb.hold('import', true);
    f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (err) { /* from disk: focus by tapping */ } });
    gb.ui.toast('Booting the imported world');
    return f;
  }
  function closeImport() {
    if (!BOOTED.wrap) return;
    BOOTED.wrap.remove(); BOOTED.wrap = BOOTED.iframe = null;
    gb.hold('import', false);
    gb.ui.toast('Back');
  }
  const bootImportImage = async (src, opts) => bootImport(await gridFromImage(src, opts), opts);
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === 'greybox-ready' && BOOTED.iframe && e.source === BOOTED.iframe.contentWindow) e.source.postMessage({ type: 'greybox-world', world: BOOTED.world }, '*');
    else if (d.type === 'greybox-close' && BOOTED.iframe && e.source === BOOTED.iframe.contentWindow) closeImport();
    else if (d.type === 'greybox-world' && gb.booted === 'import' && !STATE.last) {   // we are the booted copy: build what we were sent
      const r = worldFromGrid(d.world);
      gb.ui.toast('Imported: ' + r.cols + ' x ' + r.rows + ' tiles');
    }
  });
  if (gb.booted === 'import') {   // tell whoever booted us we are ready for the world; Escape asks to close
    setTimeout(() => { try { if (window.parent !== window) window.parent.postMessage({ type: 'greybox-ready' }, '*'); } catch (err) { /* not in a window */ } }, 0);
    window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && window.parent !== window) window.parent.postMessage({ type: 'greybox-close' }, '*'); });
  }
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && BOOTED.wrap) closeImport(); });
  const fromFile = (f) => (gb.booted === 'import' ? worldFromImage(f) : bootImportImage(f)).catch((err) => gb.ui.toast(String(err.message || err)));
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {   // a picture dropped on the page: its world, as a new game (or here, if this is one)
    const f = [...(e.dataTransfer ? e.dataTransfer.files : [])].find((q) => /\.(png|jpe?g|webp|gif)$/i.test(q.name));
    if (!f) return;
    e.preventDefault(); fromFile(f);
  });
  gb.ui.button('bImport', 'Import', () => {   // a file picker: on a phone, a picture from Photos or Files
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.addEventListener('change', () => { if (inp.files && inp.files[0]) fromFile(inp.files[0]); });
    inp.click();
  });

  return { build, classify, gridFromPixels, KIND_CH,
    kit: {
      worldFromGrid, worldFromImage, gridFromImage, classifyColor: classify, gridFromPixels,
      bootImport, bootImportImage, closeImport,
      importedWorld: () => STATE.last && STATE.last.info
    } };
});
