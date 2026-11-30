/* EDITOR: build and change the level in the running game, made for a phone first (from the "Level editor on phone"
   card). Edit (the menu button, or F2) freezes the world and puts a cursor on the ground:
     move the cursor (or what is picked) with the stick / WASD; drag the right side (or the mouse) to look round;
     tap a thing to pick it (it gets a box round it); the panel then moves it up and down, turns it, sizes it,
     changes its kind (a crate to a ball, a bench to a chair), copies or deletes it;
     Add places any thing type at the cursor; Undo steps back; Play goes back to the game with the changes in it.
   Everything edited is the game file's `things`, so Save file downloads the new game.greybox.js (or Copy puts it on
   the clipboard), and Keep stores it on this device: index.html?boot=draft opens the kept one. Things a content pack
   or the game's code places are not in the game file; Copy pack into file (on the panel) adds the pack's things to it
   so they can be edited too. */
GB.module('editor', { needs: ['render', 'ui', 'input', 'camera', 'level', 'character', 'hero'] }, (gb) => {
  const L = gb.level, { scene } = gb.render, I = gb.input;
  const EXTRAS = [];   // other kits add rows to the panel for what is picked: { html(spec, rec), act(action, spec, rec, ED) -> new spec }
  const ED = { on: false, cursor: new T.Vector3(0, 0, 0), sel: null, undo: [], acc: new T.Vector3(), moveT: 0, grid: 0.5 };
  // ---- the cursor and the selection box
  const cursor = new T.Group();
  const ring = new T.Mesh(new T.RingGeometry(0.32, 0.4, 32), new T.MeshBasicMaterial({ color: 0xffb020, side: T.DoubleSide, depthTest: false, transparent: true }));
  ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10;
  const stem = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 6), new T.MeshBasicMaterial({ color: 0xffb020, depthTest: false, transparent: true }));
  stem.position.y = 0.5; stem.renderOrder = 10;
  cursor.add(ring, stem); cursor.visible = false;
  cursor.traverse((o) => { o.userData.noBatch = true; o.userData.editorUI = true; });
  scene.add(cursor);
  const selBox = new T.Box3Helper(new T.Box3(), 0xffb020); selBox.visible = false; selBox.userData.noBatch = true; selBox.userData.editorUI = true; scene.add(selBox);
  // ---- what a placed thing is made of (whatever its module returned for it)
  function objectsOf(h) {
    const out = [];
    const add = (v) => { if (v && v.isObject3D && !out.includes(v)) out.push(v); };
    if (!h) return out;
    add(h);
    for (const v of Object.values(h)) {
      add(v);
      if (Array.isArray(v)) for (const e of v) { add(e); if (e && typeof e === 'object') { add(e.mesh); add(e.m); add(e.g); add(e.root); } }
    }
    return out;
  }
  function boxOf(h) {
    const b = new T.Box3();
    for (const o of objectsOf(h)) if (o.parent) b.expandByObject(o);
    if (b.isEmpty() && h && h.state && h.state.pos) b.setFromCenterAndSize(h.state.pos.clone().setY(h.state.pos.y + 0.8), new T.Vector3(0.6, 1.7, 0.6));
    if (b.isEmpty() && h && h.pos && h.pos.isVector3) b.setFromCenterAndSize(h.pos.clone(), new T.Vector3(0.5, 0.5, 0.5));
    return b;
  }
  const records = () => gb.kit.placed();
  function pickAt(x, y) {
    const ray = new T.Raycaster(), ndc = new T.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, gb.render.camera);
    const owner = new Map();
    for (const r of records()) for (const o of objectsOf(r.handle)) owner.set(o, r);
    const hits = ray.intersectObjects(scene.children, true);
    for (const hit of hits) {
      if (hit.object.userData.editorUI || !hit.object.visible) continue;
      for (let o = hit.object; o; o = o.parent) if (owner.has(o)) return owner.get(o);
    }
    return null;
  }
  // ---- changing a spec
  const snap = (v) => Math.round(v / ED.grid) * ED.grid;
  function moveSpec(s, dx, dy, dz) {
    const n = JSON.parse(JSON.stringify(s));
    const shift = (a) => { if (!Array.isArray(a) || typeof a[0] !== 'number') return; if (a.length >= 3) { a[0] += dx; a[1] += dy; a[2] += dz; } else if (a.length === 2) { a[0] += dx; a[1] += dz; } };
    for (const k of ['at', 'from', 'to']) shift(n[k]);
    if (Array.isArray(n.area)) { n.area[0] += dx; n.area[2] += dx; n.area[1] += dz; n.area[3] += dz; }
    if (Array.isArray(n.route)) n.route.forEach((p) => { p[0] += dx; p[1] += dz; });
    if (typeof n.x0 === 'number') { n.x0 += dx; n.x1 += dx; n.z0 += dz; n.z1 += dz; if (typeof n.y === 'number') n.y += dy; }
    if (Array.isArray(n.stairs)) { n.stairs[0] += dx; n.stairs[2] += dx; n.stairs[1] += dz; n.stairs[3] += dz; }
    if (Array.isArray(n.walls)) n.walls.forEach((w) => { w[0] += dx; w[2] += dx; w[1] += dz; w[3] += dz; });
    if (Array.isArray(n.furniture)) n.furniture.forEach((f) => { f[1] += dx; f[2] += dz; });
    return n;
  }
  const DIRS = ['+z', '+x', '-z', '-x'];
  function turnSpec(s) {
    const n = JSON.parse(JSON.stringify(s));
    if (n.dir) n.dir = DIRS[(DIRS.indexOf(n.dir) + 1) % 4];
    else if ('alongX' in n || ['bar', 'ladder', 'door', 'zipline'].includes(n.type)) n.alongX = !n.alongX;
    else n.yaw = Math.round((((n.yaw || 0) + Math.PI / 4) % (Math.PI * 2)) * 1e4) / 1e4;
    if (Array.isArray(n.size) && !n.dir && n.type !== 'mover' && n.size.length === 3 && n.type === 'box') { const w = n.size[0]; n.size[0] = n.size[2]; n.size[2] = w; delete n.yaw; }   // a box turns by swapping its sides
    return n;
  }
  function sizeSpec(s, axis, d) {
    const n = JSON.parse(JSON.stringify(s));
    const i = { w: 0, h: 1, d: 2 }[axis];
    if (Array.isArray(n.size)) n.size[i] = Math.max(0.1, Math.round((n.size[i] + d) * 100) / 100);
    else if (axis === 'h' && typeof n.height === 'number') n.height = Math.max(0.5, n.height + d);
    else if (axis === 'h' && typeof n.length === 'number') n.length = Math.max(0.5, n.length + d);
    else if (typeof n.r === 'number') n.r = Math.max(0.3, n.r + d * 0.5);
    else if (Array.isArray(n.area)) { if (axis === 'w') n.area[2] += d; if (axis === 'd') n.area[3] += d; if (axis === 'h') n.depth = Math.max(1, (n.depth || 3) + d); }
    else if (typeof n.size === 'number' || n.type === 'character' || n.type === 'dog' || n.type === 'mount') n.size = Math.max(0.3, Math.round(((n.size || 1) + d * 0.2) * 100) / 100);
    else return null;
    return n;
  }
  function apply(oldSpec, newSpec, note) {
    if (!newSpec) { gb.ui.toast('That does not change'); return; }
    const h = gb.kit.replace(oldSpec, newSpec);
    ED.undo.push({ kind: 'replace', from: oldSpec, to: newSpec });
    select(records().find((r) => r.spec === newSpec) || null);
    if (note) gb.ui.toast(note);
    return h;
  }
  function select(r) {
    ED.sel = r;
    selBox.visible = !!r;
    if (r) { selBox.box.copy(boxOf(r.handle)); const c = selBox.box.getCenter(new T.Vector3()); ED.cursor.set(c.x, selBox.box.min.y, c.z); }
    render();
  }
  // ---- adding: a sensible first spec for each type, at the cursor
  function defaultSpec(type, at) {
    const [x, y, z] = [snap(at.x), Math.max(0, Math.round(at.y * 2) / 2), snap(at.z)];
    const D = {
      box: { at: [x, y, z], size: [2, 1, 2] }, ramp: { at: [x, y, z], size: [2, 1, 3], dir: '+z' }, pool: { area: [x - 3, z - 3, x + 3, z + 3], depth: 3 },
      mover: { size: [3, 0.3, 3], from: [x, y, z], to: [x, y + 4, z], period: 8, wait: 1 }, zipline: { from: [x, y + 5, z], to: [x + 10, y + 2, z] },
      pole: { at: [x, y, z], height: 4 }, bar: { at: [x, y + 2.4, z], length: 3, alongX: true }, ladder: { at: [x, y, z], height: 4, alongX: true },
      trampoline: { at: [x, y, z], size: [3, 0.4, 3] }, rope: { at: [x, y + 6, z], length: 5 }, seat: { kind: 'bench', at: [x, y, z], yaw: 0 },
      prop: { kind: 'crate', at: [x, y, z] }, pins: { at: [x, z] }, dominoes: { from: [x, z], count: 16 }, seesaw: { at: [x, y + 1, z] }, wreckingball: { at: [x, y + 9, z] },
      character: { design: { name: 'Person', body: 'woman' }, at: [x, y, z], brain: 'wander' }, item: { item: 'bat', at: [x, y, z] },
      door: { at: [x, z], alongX: true }, key: { name: 'red', at: [x, y, z] }, switch: { at: [x, y, z], id: 'switch' + Math.floor(Math.random() * 1000) },
      lift: { at: [x, z], size: [3, 3], from: 0, to: 4 }, breakable: { at: [x, y, z], size: [2, 2, 0.2], material: 'glass' }, checkpoint: { at: [x, y, z], name: 'Checkpoint' },
      crew: { role: 'scout', at: [x, y, z], route: [[x, z], [x + 6, z]] }, interior: { preset: 'shop', at: [x, z] }, ring: { at: [x, y + 3, z], r: 2 }, flag: { at: [x, y, z] },
      dog: { at: [x, y, z] }, mount: { species: 'ocelot', at: [x, y, z] }
    };
    return Object.assign({ type }, D[type] || { at: [x, y, z] });
  }
  function add(type) {
    const s = defaultSpec(type, ED.cursor);
    const h = gb.kit.place(s);
    if (!h) { gb.ui.toast('Could not place a ' + type); return; }
    ED.undo.push({ kind: 'add', spec: s });
    select(records().find((r) => r.spec === s) || null);
    gb.ui.toast('Added ' + ((gb.kit.thingDef(type) || {}).label || type));
  }
  function remove() {
    const r = ED.sel; if (!r) return;
    const i = gb.game.things.indexOf(r.spec);
    gb.kit.unplace(r.spec);
    ED.undo.push({ kind: 'remove', spec: r.spec, index: i });
    select(null); gb.ui.toast('Deleted');
  }
  function duplicate() {
    const r = ED.sel; if (!r) return;
    const s = moveSpec(r.spec, 1, 0, 1);
    gb.kit.place(s); ED.undo.push({ kind: 'add', spec: s });
    select(records().find((q) => q.spec === s) || null); gb.ui.toast('Copied');
  }
  function undo() {
    const u = ED.undo.pop();
    if (!u) { gb.ui.toast('Nothing to undo'); return; }
    if (u.kind === 'add') gb.kit.unplace(u.spec);
    if (u.kind === 'remove') { gb.kit.place(u.spec); const g = gb.game.things, j = g.indexOf(u.spec); if (j >= 0 && u.index >= 0) { g.splice(j, 1); g.splice(u.index, 0, u.spec); } }
    if (u.kind === 'replace') gb.kit.replace(u.to, u.from);
    select(null); gb.ui.toast('Undone');
  }
  function cycleField(field) {
    const r = ED.sel; if (!r) return;
    const def = gb.kit.thingDef(r.spec.type), opts = def && def.fields && def.fields[field];
    if (!opts) return;
    const n = JSON.parse(JSON.stringify(r.spec));
    n[field] = opts[(opts.indexOf(n[field]) + 1) % opts.length];
    apply(r.spec, n, field + ': ' + n[field]);
  }
  // ---- saving
  function fileText() { return gb.kit.gameFile(); }
  function download() {
    const blob = new Blob([fileText()], { type: 'text/javascript' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'game.greybox.js'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    gb.ui.toast('Saved game.greybox.js');
  }
  function copy() {
    const text = fileText();
    try { navigator.clipboard.writeText(text).then(() => gb.ui.toast('Game file copied'), () => gb.ui.toast('Could not copy')); } catch (err) { gb.ui.toast('Could not copy'); }
  }
  function keep() {
    try { localStorage.setItem('greybox-draft', JSON.stringify(gb.kit.exportGame())); gb.ui.toast('Kept on this device (open with ?boot=draft)'); } catch (err) { gb.ui.toast('Could not keep it'); }
  }
  function copyPacks() {   // content packs' things into the game file, and the packs switched off, so they can be edited
    let n = 0;
    for (const r of records()) if (!r.saved) { gb.game.things.push(r.spec); n++; }
    for (const name of Object.keys(gb.modules)) if (gb.layer(name) === 'content' && gb.modules[name] && name !== 'dog' && name !== 'mount' && gb[name] && gb[name].THINGS) gb.game.modules[name] = false;
    gb.ui.toast(n + ' things now in the game file');
  }
  // ---- the panel
  const panel = gb.ui.sheet('editor', 'Edit level', null, { top: true });
  panel.el.querySelector('header button').textContent = 'Play';
  function render() {
    const r = ED.sel, b = [];
    const btn = (a, label, extra) => '<button type="button" data-a="' + a + '"' + (extra || '') + '>' + label + '</button>';
    if (r) {
      const def = gb.kit.thingDef(r.spec.type) || {};
      b.push('<p><b>' + (def.label || r.spec.type) + '</b>' + (r.saved ? '' : ' (from a pack or code: not in the game file)') + '</p>');
      b.push('<div class="row">' + btn('up', 'Up') + btn('down', 'Down') + btn('turn', 'Turn') + '</div>');
      b.push('<div class="row">' + btn('w+', 'Wider') + btn('w-', 'Narrower') + btn('h+', 'Taller') + btn('h-', 'Shorter') + btn('d+', 'Deeper') + btn('d-', 'Shallower') + '</div>');
      if (def.fields) b.push('<div class="row">' + Object.keys(def.fields).map((f) => btn('field:' + f, f + ': ' + (r.spec[f] || def.fields[f][0]))).join('') + '</div>');
      for (const x of EXTRAS) { const html = x.html(r.spec, r); if (html) b.push(html); }
      b.push('<div class="row">' + btn('dup', 'Copy') + btn('del', 'Delete') + btn('none', 'Done') + '</div>');
      b.push('<p class="hint">The stick (or WASD) moves it. Tap another thing to pick it.</p>');
    } else b.push('<p class="hint">Tap a thing to pick it. The stick (or WASD) moves the cursor; Up / Down raise it.</p><div class="row">' + btn('cup', 'Cursor up') + btn('cdown', 'Cursor down') + '</div>');
    b.push('<h2>Add at the cursor</h2><div class="row">' + gb.kit.thingTypes().filter((t) => t !== 'world').map((t) => btn('add:' + t, ((gb.kit.thingDef(t) || {}).label || t))).join('') + '</div>');
    b.push('<h2>File</h2><div class="row">' + btn('undo', 'Undo') + btn('save', 'Save file') + btn('copy', 'Copy') + btn('keep', 'Keep on device') + btn('packs', 'Copy pack into file') + '</div>');
    panel.body.innerHTML = b.join('');
  }
  gb.ui.tap(panel.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, r = ED.sel;
    if (a.startsWith('x:')) {   // a panel extra (kits/brains ...): it gives back the changed spec
      for (const x of EXTRAS) { const n = r && x.act(a.slice(2), r.spec, r, ED); if (n) return apply(r.spec, n); }
      return;
    }
    if (a.startsWith('add:')) return add(a.slice(4));
    if (a.startsWith('field:')) return cycleField(a.slice(6));
    if (a === 'undo') return undo();
    if (a === 'save') return download();
    if (a === 'copy') return copy();
    if (a === 'keep') return keep();
    if (a === 'packs') return copyPacks();
    if (a === 'cup') { ED.cursor.y += ED.grid; return; }
    if (a === 'cdown') { ED.cursor.y = Math.max(-10, ED.cursor.y - ED.grid); return; }
    if (!r) return;
    if (a === 'up') return apply(r.spec, moveSpec(r.spec, 0, ED.grid, 0));
    if (a === 'down') return apply(r.spec, moveSpec(r.spec, 0, -ED.grid, 0));
    if (a === 'turn') return apply(r.spec, turnSpec(r.spec));
    if (/^[whd][+-]$/.test(a)) return apply(r.spec, sizeSpec(r.spec, a[0], a[1] === '+' ? ED.grid : -ED.grid));
    if (a === 'dup') return duplicate();
    if (a === 'del') return remove();
    if (a === 'none') return select(null);
  });
  // ---- on and off
  function toggle(on) {
    on = on === undefined ? !ED.on : !!on;
    if (on === ED.on) return ED.on;
    ED.on = on;
    gb.freeze('edit', on);
    cursor.visible = on;
    if (on) {
      const h = gb.hero.hero.state.pos; ED.cursor.set(snap(h.x), Math.max(0, Math.round(h.y * 2) / 2), snap(h.z + 2));
      ED.view = { dist: gb.camera.cam.dist, pitch: gb.camera.cam.pitch };
      gb.camera.cam.dist = Math.max(gb.camera.cam.dist, 9); gb.camera.cam.pitch = 0.6;
      select(null); panel.open();
    } else { select(null); panel.close(); if (ED.view) { gb.camera.cam.dist = ED.view.dist; gb.camera.cam.pitch = ED.view.pitch; } }
    document.body.classList.toggle('editing', on);
    gb.emit('editing', on);
    return ED.on;
  }
  gb.on('sheet', (id, open) => { if (id === 'editor' && !open && ED.on) toggle(false); });
  I.action('edit', { keys: ['F2'], hint: 'edit the level', players: 'one', touch: { label: 'Edit', menu: true } });
  I.action('editUp', { keys: ['Space'], players: 'one', when: () => ED.on });
  I.action('editDown', { keys: ['KeyC'], players: 'one', when: () => ED.on });
  I.action('editDelete', { keys: ['Delete', 'Backspace'], players: 'one', when: () => ED.on });
  I.action('editUndo', { keys: ['KeyZ'], players: 'one', when: () => ED.on });
  let down = null;
  gb.on('pointerdown', (e) => { if (ED.on) down = { x: e.clientX, y: e.clientY }; });
  gb.on('pointerup', (e) => {
    if (!ED.on || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) { down = null; return; }
    down = null;
    select(pickAt(e.clientX, e.clientY));
  });
  gb.phase('ui', (dt) => {
    const p = I.one;
    if (p.pressed('edit')) toggle();
    if (!ED.on) return;
    if (p.pressed('editDelete')) remove();
    if (p.pressed('editUndo')) undo();
    // the stick moves the cursor, or what is picked (in grid steps)
    const yaw = gb.camera.cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
    const mx = p.mx, my = -p.my, sp = 6 * dt;
    const dx = (fx * my + rx * mx) * sp, dz = (fz * my + rz * mx) * sp;
    if (ED.sel) {
      ED.acc.x += dx; ED.acc.z += dz;
      if (p.pressed('editUp')) ED.acc.y += ED.grid;
      if (p.pressed('editDown')) ED.acc.y -= ED.grid;
      const sx = Math.trunc(ED.acc.x / ED.grid) * ED.grid, sy = Math.trunc(ED.acc.y / ED.grid) * ED.grid, sz = Math.trunc(ED.acc.z / ED.grid) * ED.grid;
      ED.moveT -= dt;
      if ((sx || sy || sz) && ED.moveT <= 0) {
        ED.acc.x -= sx; ED.acc.y -= sy; ED.acc.z -= sz; ED.moveT = 0.08;
        const r = ED.sel, n = moveSpec(r.spec, sx, sy, sz), prev = ED.undo[ED.undo.length - 1];
        gb.kit.replace(r.spec, n);
        if (prev && prev.kind === 'replace' && prev.to === r.spec && prev.moving) prev.to = n; else ED.undo.push({ kind: 'replace', from: r.spec, to: n, moving: true });
        select(records().find((q) => q.spec === n) || null);
      }
    } else {
      ED.cursor.x += dx; ED.cursor.z += dz;
      if (p.pressed('editUp')) ED.cursor.y += ED.grid;
      if (p.pressed('editDown')) ED.cursor.y = Math.max(-10, ED.cursor.y - ED.grid);
      ED.cursor.x = L.inRoomX(ED.cursor.x, 0.2); ED.cursor.z = L.inRoomZ(ED.cursor.z, 0.2);
    }
    cursor.position.set(snap(ED.cursor.x), ED.cursor.y + 0.02, snap(ED.cursor.z));
    if (ED.sel) { selBox.box.copy(boxOf(ED.sel.handle)); }
  });
  gb.camera.focus('editor', () => ED.on ? { x: cursor.position.x, y: cursor.position.y + 0.5, z: cursor.position.z, follow: 12, followY: 12 } : null, 85);
  return { ED, toggle, objectsOf, moveSpec, turnSpec, sizeSpec, extra: (x) => { EXTRAS.push(x); return x; }, refresh: () => render(),
    kit: {
      edit: (on) => toggle(on), editing: () => ED.on, editAdd: (type) => add(type), editPick: (spec) => select(records().find((r) => r.spec === spec) || null),
      editPickAt: (x, y) => select(pickAt(x, y)), editSelected: () => (ED.sel ? ED.sel.spec : null), editCursor: (x, y, z) => { if (x !== undefined) ED.cursor.set(x, y, z); return ED.cursor.clone(); },
      editMove: (dx, dy, dz) => ED.sel && apply(ED.sel.spec, moveSpec(ED.sel.spec, dx, dy, dz)), editTurn: () => ED.sel && apply(ED.sel.spec, turnSpec(ED.sel.spec)),
      editSize: (axis, d) => ED.sel && apply(ED.sel.spec, sizeSpec(ED.sel.spec, axis, d)), editDelete: () => remove(), editUndo: () => undo(), editDuplicate: () => duplicate(),
      editKeep: () => keep()
    } };
});
