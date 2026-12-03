'use strict';
// Starhaven (3D): the studio. The same page as the game, opened as studio.html: no story; five tabs over the game's
// own renderer, so everything here is exactly what the game draws.
//   CAST: every character, animal and enemy. People: every garment and detail the rig can draw (worn or not, its
//     colour, its length), body, hair, face, manner, and Wren's outfits. Animals and enemies: size and colours.
//   ANIMATE: any of the cast doing any move, slowed, paused and scrubbed, from any side; or PLAY as Wren in the Ring.
//   MAPS: every place from above. Tap to drop a pin (needs work, spawn point, idea, bug) with a note.
//   REQUESTS: what has been asked of Claude, and the pins, with their state.
//   SETTINGS: the backdrop, the hour, a grid, outlines, bloom, quality, the lens, the turntable, text size.
// Requests and pins go into the artifact's own store (the db capability), where Claude reads them; without it they
// are kept in this browser and can be copied out. On a phone the panel is a sheet over a bottom tab bar.
(function (S) {
  const St = S.studio = { playing: false };
  St.wanted = () => !!window.SH_STUDIO || new URLSearchParams(location.search).has('studio');
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const $ = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const A = () => S.actors;
  let tab = 'cast', base = null;

  // ---------------------------------------------------------------- settings, kept in this browser
  const DEF = { backdrop: 'studio', hour: 'morning', grid: true, ink: true, bloom: true, quality: 'auto', fov: 38, spin: 0.35, text: 'normal' };
  let SET = Object.assign({}, DEF); try { Object.assign(SET, JSON.parse(localStorage.getItem('starhaven.studio.settings') || '{}')); } catch (e) {}
  const saveSet = () => { try { localStorage.setItem('starhaven.studio.settings', JSON.stringify(SET)); } catch (e) {} };

  // ---------------------------------------------------------------- the store: requests and pins, for Claude to read
  let db = null; const local = { requests: [], pins: [] }; let rows = { requests: [], pins: [] }; const listeners = [];
  try { const l = JSON.parse(localStorage.getItem('starhaven.studio') || '{}'); local.requests = l.requests || []; local.pins = l.pins || []; } catch (e) {}
  const saveLocal = () => { try { localStorage.setItem('starhaven.studio', JSON.stringify(local)); } catch (e) {} };
  const changed = () => { for (const f of listeners) f(); };
  function startStore() {
    rows = { requests: local.requests.slice(), pins: local.pins.slice() }; changed();
    if (!window.claude || !window.claude.use) return;
    window.claude.use('db').then(d => { if (!d) return; db = d; St.dbOn = true;
      for (const c of ['requests', 'pins']) d.collection(c).onSnapshot(snap => { rows[c] = snap.docs.map(s => Object.assign({ id: s.id }, s.data())); changed(); }, () => { St.dbOn = false; changed(); });
      changed(); }).catch(() => {});
  }
  async function add(coll, body) {
    body = Object.assign({ status: 'open', at: Date.now() }, body);
    if (db) { try { await db.collection(coll).add(body); return 'sent'; } catch (e) { /* fall through to local */ } }
    body.id = 'l' + Date.now().toString(36); local[coll].push(body); saveLocal(); rows[coll] = local[coll].slice(); changed(); return 'kept';
  }
  async function setStatus(coll, row, status) { if (db && !String(row.id).startsWith('l')) { try { await db.collection(coll).doc(row.id).update({ status }); return; } catch (e) {} } const l = local[coll].find(q => q.id === row.id); if (l) { l.status = status; saveLocal(); rows[coll] = local[coll].slice(); changed(); } }
  async function remove(coll, row) { if (db && !String(row.id).startsWith('l')) { try { await db.collection(coll).doc(row.id).delete(); return; } catch (e) {} } local[coll] = local[coll].filter(q => q.id !== row.id); saveLocal(); rows[coll] = local[coll].slice(); changed(); }

  // ---------------------------------------------------------------- the cast: people (the rig), animals, enemies
  const NAME = id => (S.ui && S.ui.NAMES && S.ui.NAMES[id]) || id.charAt(0).toUpperCase() + id.slice(1);
  function crab() { const g = new THREE.Group(), bd = S.gfx.mesh(new THREE.SphereGeometry(0.16, 8, 6), '#d8503a', { ink: false }); bd.scale.set(1.3, 0.55, 1); bd.position.y = 0.1; g.add(bd); for (const sx of [-1, 1]) { const cl = S.gfx.mesh(new THREE.SphereGeometry(0.07, 6, 4), '#e86a4a', { ink: false }); cl.position.set(sx * 0.2, 0.12, 0.14); g.add(cl); } g.scale.setScalar(3); return g; }
  function gull() { const g = new THREE.Group(), bd = S.gfx.mesh(new THREE.SphereGeometry(0.18, 8, 6), '#ffffff', { inkW: 0.4 }); bd.scale.set(0.8, 0.7, 1.6); bd.position.y = 1; g.add(bd); for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ color: '#f4f4f4', side: THREE.DoubleSide })); w.position.set(sd * 0.5, 1.02, 0); g.add(w); } const bk = S.gfx.mesh(new THREE.ConeGeometry(0.04, 0.16, 5), '#f0b040', { ink: false }); bk.rotation.x = Math.PI / 2; bk.position.set(0, 1.04, 0.32); g.add(bk); g.scale.setScalar(2); return g; }
  function tidecaller() { const g = S.vault.wardenModel(true); g.scale.setScalar(2.0); const U = g.userData, crown = new THREE.Group(); crown.position.set(0, 2.2, 0); U.body.add(crown); const band = S.gfx.mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 16), '#c8a050', { inkW: 0.3 }); band.rotation.x = Math.PI / 2; crown.add(band);
    for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.9, gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), S.gfx.glow('#9fe8ff')); gm.position.set(Math.sin(a) * 0.3, 0.12, Math.cos(a) * 0.3); crown.add(gm); } return g; }
  const CREATURES = [
    ['wolf', 'Animals', 'Wolf', () => S.actors.wolfModel()], ['alpha', 'Animals', 'The Pale Alpha', () => { const g = S.actors.wolfModel({ fur: '#c4c8da', furD: '#8a90a8', furL: '#f4f6ff', mane: true, scar: true }); g.scale.setScalar(1.6); return g; }],
    ['crab', 'Animals', 'Crab (the bay)', crab], ['gull', 'Animals', 'Gull (the bay)', gull],
    ['wisp', 'Enemies', 'Ash wisp', () => S.ash.wispModel()], ['walker', 'Enemies', 'Ash walker', () => S.ash.bruteModel({})], ['brute', 'Enemies', 'Shielded brute', () => S.ash.bruteModel({ shield: true })],
    ['ashwarden', 'Enemies', 'The Ash Warden', () => { const g = S.ash.bruteModel({ cape: true, eye: '#ffe8a0', col: '#36303e' }); g.scale.setScalar(2.2 / 1.25); return g; }],
    ['glassling', 'Enemies', 'Glassling', () => S.roofs.glassModel()], ['hound', 'Enemies', 'The Glasswright\'s Hound', () => S.wall.houndModel()],
    ['drowned', 'Enemies', 'Drowned warden', () => S.vault.wardenModel(false)], ['captain', 'Enemies', 'The Warden Captain', () => S.vault.wardenModel(true)], ['tidecaller', 'Enemies', 'The Tidecaller', tidecaller]];
  const cast = () => Object.keys(S.rig.LOOKS).map(id => [id, 'People', NAME(id), null]).concat(CREATURES);
  let castGroup = 'People';

  // every garment and detail the rig knows, grouped; its kind worked out from how the cast already wears it
  const GROUPS = [
    ['Body', ['h', 'build', 'fem', 'young', 'skin', 'sculpt', 'face', 'freckles', 'lips', 'lipsL']],
    ['Hair', ['hairStyle', 'hair', 'hairD', 'hairL', 'bangs', 'beard']],
    ['Head and face', ['eye', 'glasses', 'earring', 'hat', 'hood', 'circlet', 'crown', 'halo']],
    ['Top', ['top', 'topD', 'trim', 'tunic', 'sleeve', 'collar', 'vest', 'bodice', 'under', 'coatOpen', 'open', 'pattern', 'pauldron', 'bracer']],
    ['Cloaks and wraps', ['cloak', 'lining', 'mantle', 'scarf', 'shawl', 'sash', 'train']],
    ['Lower half', ['legs', 'boots', 'skirt', 'apron', 'hem', 'belt', 'buckle', 'pouch']],
    ['Gear and carried things', ['quiver', 'bow', 'daggers', 'basket', 'broom', 'pole', 'scales', 'carry']],
    ['Manner and light', ['idle', 'lit', 'glowCol', 'skinned']]];
  const LABEL = { h: 'height', build: 'build (slim to broad)', fem: 'feminine frame', young: 'young', sculpt: 'sculpted face', face: 'face style', lipsL: 'lip light', hairStyle: 'hair style', hairD: 'hair shadow', hairL: 'hair light', bangs: 'fringe',
    eye: 'eyes', topD: 'top shadow', tunic: 'tunic length', coatOpen: 'coat open', open: 'open collar', under: 'undershirt', lining: 'cloak lining', train: 'gown train', skinned: 'smooth skin', glowCol: 'glow colour', lit: 'lit from within', idle: 'how they stand', carry: 'carrying wood' };
  const ENUMS = { hairStyle: ['wren', 'long', 'short', 'swept', 'messy', 'bun', 'twinbraids', 'bald'], face: ['heroine', 'pretty', 'cute', 'elder'], sleeve: ['', 'bell'], idle: ['', 'wren', 'hip', 'clasp', 'cross', 'regal', 'harp', 'bounce', 'sweep', 'snowball'] };
  const kinds = {}; function learnKinds() { const all = Object.values(S.rig.LOOKS); if (S.story.OUTFIT_AURELLE) all.push(S.story.OUTFIT_AURELLE(), S.story.OUTFIT_DUSK(), S.story.OUTFIT_LIT());
    for (const L of all) for (const k in L) { const v = L[k]; if (kinds[k]) continue; if (ENUMS[k]) kinds[k] = { t: 'enum' }; else if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) kinds[k] = { t: 'color', d: v }; else if (typeof v === 'number') kinds[k] = { t: 'num', d: v }; else if (typeof v === 'boolean') kinds[k] = { t: 'bool' }; }
    for (const [k, d] of [['crown', '#ffe8a8'], ['halo', '#ffffff'], ['circlet', '#e8c070'], ['mantle', '#3a3a6a'], ['hood', '#3a3060'], ['hat', '#5a3e6a'], ['train', '#fff6e8'], ['glowCol', '#c8a8ff'], ['hem', '#e8c070']]) if (!kinds[k]) kinds[k] = { t: 'color', d };
    for (const k of ['glasses', 'earring', 'bow', 'daggers', 'basket', 'broom', 'pole', 'scales', 'carry', 'lit', 'open', 'pattern', 'freckles', 'sculpt', 'fem', 'young', 'skinned', 'bangs', 'quiver']) if (!kinds[k]) kinds[k] = { t: 'bool' };
    for (const k in ENUMS) kinds[k] = { t: 'enum' }; }
  const RANGE = { h: [0.9, 2.3], build: [-0.6, 1.2], tunic: [0, 0.8], skirt: [0, 1.2], coatOpen: [0, 1] };

  let userZoom = false, sel = 'wren', obj = null, fig = null, over = {}, mats = [], scale = 1, spin = true, ang = 0.4, zoom = 3.2, focus = 'body', outfit = '';
  const overs = {}, matCols = {}, openGroups = { Body: true };
  function stageOff() { if (fig) S.gfx.scene.remove(fig.group); if (obj) S.gfx.scene.remove(obj); fig = obj = null; }
  function show(id) {
    stageOff(); sel = id; userZoom = false; const c = cast().find(q => q[0] === id); over = overs[id] = overs[id] || {};
    if (!c[3]) { fig = S.rig.build(id, over); fig.group.position.copy(base); S.gfx.scene.add(fig.group); fig.isPlayer = id === 'wren'; mats = []; zoom = 3.2; }
    else { obj = c[3](); obj.userData.baseScale = obj.scale.x; S.gfx.scene.add(obj); obj.position.copy(base);
      const seen = new Map(); obj.traverse(m => { if (!m.isMesh || m.userData.isInk || !m.material || Array.isArray(m.material) || !m.material.color) return; const k = m.material.uuid; if (!seen.has(k)) seen.set(k, m.material); });
      mats = [...seen.values()].slice(0, 14); matCols[id] = matCols[id] || {}; mats.forEach((m, i) => { if (!m.userData.orig) m.userData.orig = '#' + m.color.getHexString(); if (matCols[id][i]) m.color.set(matCols[id][i]); });
      scale = (overs[id] && overs[id].__scale) || 1; obj.scale.setScalar(obj.userData.baseScale * scale);
      const bx = new THREE.Box3().setFromObject(obj), sz = bx.getSize(V(0, 0, 0)); obj.userData.h = Math.max(0.4, sz.y); zoom = Math.max(1.6, Math.max(sz.y, sz.x, sz.z) * 1.9 + 0.8); }
    applyInk(); render();
  }
  let rebuildT = null; const rebuild = () => { clearTimeout(rebuildT); rebuildT = setTimeout(() => { if (fig) { const p = fig.group.position.clone(), r = fig.group.rotation.y; S.gfx.scene.remove(fig.group); fig = S.rig.build(sel, over); fig.group.position.copy(p); fig.group.rotation.y = r; S.gfx.scene.add(fig.group); fig.isPlayer = sel === 'wren'; applyInk(); } }, 90); };

  // ---------------------------------------------------------------- the animator
  const MOVES = [['idle', 'Idle', 2], ['walk', 'Walk', 2.6], ['run', 'Run', 1.6], ['cut1', 'Cut 1', 0.6], ['cut2', 'Cut 2', 0.6], ['cut3', 'Cut 3', 0.7], ['combo', 'Combo 1-2-3', 2.0], ['parry', 'Parry', 0.7],
    ['roll', 'Roll', 0.8], ['aerial', 'Aerial', 0.8], ['cart', 'Cartwheel', 0.8], ['flip', 'Flip', 0.8], ['bow', 'Bow', 3.4], ['jump', 'Jump', 1.1], ['hurt', 'Hurt', 0.6], ['down', 'Down', 2],
    ['talk', 'Talk', 3], ['turn', 'Turn', 3], ['kneel', 'Kneel', 2], ['cheer', 'Cheer', 2], ['cross', 'Arms crossed', 2], ['twirl', 'Twirl', 2], ['hold-hand', 'Hold up', 2]];
  let who = 'wren', move = 'walk', u = 0, playing = true, speed = 1, camAng = 0.6, aFig = null, path = 0, camName = '¾', aZoom = 3.6;
  function aShow() { if (aFig) S.gfx.scene.remove(aFig.group); aFig = S.rig.build(who, Object.assign({}, overs[who] || {})); aFig.group.position.copy(base); S.gfx.scene.add(aFig.group); aFig.isPlayer = who === 'wren'; path = 0; applyInk(); }
  function pose(dt) {
    const m = MOVES.find(q => q[0] === move), D = m[2], a = aFig.anim, g = aFig.group; if (playing) u = (u + dt * speed / D) % 1;
    a.mode = 'idle'; a.speed = 0; a.armed = false; a.k = 0; a.combo = 0; a.speaking = false; a.rising = false; a.fullT = 0; a.release = 0; a.style = 'roll'; a.land = 0;
    let y = 0; g.rotation.y = 0; const cut = (c, k) => { a.mode = k <= 1 ? 'attack' : 'idle'; a.k = Math.min(1, k); a.combo = c; a.armed = true; };
    if (move === 'walk' || move === 'run') { a.speed = move === 'run' ? S.T.run : S.T.walk; }
    else if (/^cut[123]$/.test(move)) cut(+move[3] - 1, u * 1.35);
    else if (move === 'combo') { const c = Math.min(2, Math.floor(u * 3)), k = (u * 3 - c) * 1.25; cut(c, k); }
    else if (move === 'parry') { a.mode = 'parry'; a.k = u; a.armed = true; }
    else if (['roll', 'aerial', 'cart', 'flip'].includes(move)) { a.mode = u < 0.8 ? 'roll' : 'idle'; a.k = Math.min(1, u / 0.8); a.style = move; }
    else if (move === 'bow') { a.mode = u < 0.82 ? 'bow' : 'idle'; a.k = Math.min(1, u / 0.42); a.fullT = Math.max(0, (u - 0.42) * D); a.release = u > 0.66 && u < 0.82 ? 1 - (u - 0.66) / 0.16 : 0; a.armed = true; }
    else if (move === 'jump') { a.mode = u < 0.85 ? 'air' : 'idle'; a.rising = u < 0.42; y = Math.max(0, Math.sin(Math.min(1, u / 0.85) * Math.PI)) * 1.3; a.land = u > 0.85 ? 1 - (u - 0.85) / 0.15 : 0; }
    else if (move === 'hurt') { a.mode = 'hurt'; a.k = u; }
    else if (move === 'talk') { a.mode = 'talk'; a.speaking = true; if (!a.say || u < dt) a.say = { text: 'Moon, see who I found! The Vault is falling.', t: 0 }; }
    else if (move === 'turn') { g.rotation.y = Math.sin(u * Math.PI * 2) * 1.6; }
    else if (move !== 'idle') a.mode = move;
    if (move === 'walk' || move === 'run') { const R = 2.4; path += dt * speed * a.speed / R; g.position.set(base.x + Math.sin(path) * R, base.y, base.z + Math.cos(path) * R - R); g.rotation.y = path + Math.PI / 2; }
    else g.position.set(base.x, base.y + y, base.z);
    aFig.update(playing ? dt * speed : 0.0001, a); if (S.rig.setBowDraw) S.rig.setBowDraw(aFig, a.mode === 'bow' ? a.k : 0);
  }

  // ---------------------------------------------------------------- the maps
  const AREAS = [
    ['hollowmere', 'Hollowmere and the Winter Wood', () => {}, [60, 0], 260], ['dawn', 'The Dawnhold', () => S.dawn.build(), [0, 414], 90], ['umbra', 'The Umbra', () => S.umbra.build(), [0, -390], 110],
    ['starhaven', 'Starhaven', () => S.star.build(), [500, 4], 110], ['ash', 'The Ash Yard', () => S.ash.build(), [800, 22], 110], ['ring', 'The Training Ring', () => S.ring.build(), [1200, 18], 90],
    ['lib', 'The Library', () => S.lib.build(), [1500, 0], 30], ['roofs', 'The Rooftops', () => S.roofs.build(), [1800, 44], 110], ['wall', 'The North Wall', () => S.wall.build(), [2100, 0], 70],
    ['house', 'The Five\'s House', () => S.house.build(), [2400, 0], 22],
    ['vault1', 'Vault: Flooded Hall', () => S.vault.build(0), [2800, 30], 64], ['vault2', 'Vault: Drifting Gardens', () => S.vault.build(1), [3060, 32], 70], ['vault3', 'Vault: Sunken Library', () => S.vault.build(2), [3320, 30], 66], ['vault4', 'Vault: the Throne', () => S.vault.build(3), [3580, 18], 46],
    ['tide', 'The Tide\'s Bay', () => S.tide.build(), [4200, 0], 410]];
  let area = 'tide', mapC = null, mapSize = 100, pinDraft = null;
  const PIN_TYPES = [['work', 'Needs work', '#f0a050'], ['spawn', 'Spawn point', '#6ab8e8'], ['enemy', 'Enemy spawn', '#e8506a'], ['item', 'Item or chest', '#e8c070'], ['idea', 'Idea', '#a888ff'], ['bug', 'Bug', '#ff3a3a']];
  function goArea(id) { const a = AREAS.find(q => q[0] === id); area = id; try { a[2](); } catch (e) { S.logError && S.logError(e); } if (id === 'tide') S.tide.active = true; mapC = { x: a[3][0], z: a[3][1] }; mapSize = a[4]; render(); }
  function mapCam() { const c = S.gfx.camera, fov = 40, h = mapSize / 2 / Math.tan(fov / 2 * Math.PI / 180) * 1.05; if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.up.set(0, 0, -1); c.position.set(mapC.x, h + 20, mapC.z); c.lookAt(mapC.x, 0, mapC.z); if (c.far < h + 200) { c.far = h + 400; c.updateProjectionMatrix(); } }
  function screenToWorld(px, py) { const c = S.gfx.camera, r = S.gfx.renderer.domElement.getBoundingClientRect(), v = V((px - r.left) / r.width * 2 - 1, -(py - r.top) / r.height * 2 + 1, 0.5).unproject(c), d = v.sub(c.position).normalize(), t = -c.position.y / d.y; return { x: c.position.x + d.x * t, z: c.position.z + d.z * t }; }
  function worldToScreen(x, z) { const r = S.gfx.renderer.domElement.getBoundingClientRect(), v = V(x, 0, z).project(S.gfx.camera); return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height, on: v.z < 1 }; }

  // ---------------------------------------------------------------- the studio set: a plain round stage, so the cast is seen clearly
  let set = null, grid = null; const SETPOS = V(-640, 0, 0);
  function buildSet() {
    if (set) return; set = new THREE.Group(); const y = S.world.height(SETPOS.x, SETPOS.z); set.position.set(SETPOS.x, y, SETPOS.z); S.gfx.scene.add(set);
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a3466'); gr.addColorStop(0.55, '#8a80b8'); gr.addColorStop(1, '#d8d0e8'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const cyc = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 30, 48, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })); cyc.position.y = 14; set.add(cyc);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(26, 48), new THREE.MeshToonMaterial({ color: '#cfc8e0', gradientMap: S.gfx.gmap })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; fl.receiveShadow = true; set.add(fl);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.68, 64), new THREE.MeshBasicMaterial({ color: '#8a7ab8' })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; set.add(ring);
    grid = new THREE.GridHelper(16, 32, '#7a6aa8', '#a89ac8'); grid.position.y = 0.035; set.add(grid);
  }
  function placeBase() {
    if (SET.backdrop === 'studio') { buildSet(); base = V(SETPOS.x, set.position.y, SETPOS.z); set.visible = tab !== 'maps'; } else { if (set) set.visible = false; base = V(-5, 0, 4); base.y = S.world.height(base.x, base.z); }
    if (grid) grid.visible = SET.grid && SET.backdrop === 'studio';
  }
  function applyInk() { const vis = SET.ink; const walk = o => o && o.traverse(m => { if (m.userData && m.userData.isInk) m.visible = vis; }); walk(fig && fig.group); walk(obj); walk(aFig && aFig.group); }
  function applySettings() {
    placeBase(); if (tab !== 'maps') S.gfx.setHour(SET.hour);
    if (S.gfx.post) S.gfx.post.on = SET.bloom && (!S.gfx.T || S.gfx.T.post !== false);
    if (SET.quality !== 'auto' && S.gfx.applyTier) S.gfx.applyTier(+SET.quality);
    document.body.classList.toggle('st-large', SET.text === 'large'); applyInk();
    if (fig) fig.group.position.copy(base); if (obj) obj.position.copy(base); if (aFig) aFig.group.position.copy(base);
  }

  // ---------------------------------------------------------------- the panel: a side panel on a wide screen, a sheet over a tab bar on a phone
  const el = $('div'); el.id = 'studio'; const pins = $('div'); pins.id = 'spins'; const stg = $('div'); stg.id = 'sstage'; const nav = $('nav'); nav.id = 'snav'; nav.setAttribute('aria-label', 'Studio');
  const handle = $('button', 'handle'); handle.type = 'button'; handle.setAttribute('aria-label', 'Resize the panel'); handle.append($('span'));
  let sheet = 'half'; const SHEETS = ['peek', 'half', 'full'];
  const phone = () => innerWidth < 760;
  const css = $('style'); css.textContent = `
#studio{--ink:#f4ecdc;--dim:#b8aecc;--gold:#e8c070;--deep:#141028;--card:#211b3c;--line:#3e3466;--fs:13px;position:fixed;right:0;top:0;bottom:0;width:min(400px,42vw);display:flex;flex-direction:column;background:rgba(16,13,32,.96);color:var(--ink);font:var(--fs)/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;z-index:50;border-left:1px solid var(--line);box-sizing:border-box}
body.st-large #studio{--fs:15px}
#studio .head{padding:12px 16px 0;flex:none}#studio h1{font:800 13px/1 system-ui,sans-serif;letter-spacing:.24em;margin:2px 0 0;color:var(--gold)}
#studio .tabs{display:flex;gap:4px;padding:10px 16px;flex:none;border-bottom:1px solid var(--line)}
#studio .tabs button{flex:1;font-weight:700;font-size:10px;letter-spacing:.08em;padding:7px 2px}
#studio .body{flex:1;overflow:auto;padding:4px max(16px,env(safe-area-inset-right,0px)) 24px 16px;overscroll-behavior:contain}
#studio h3{font:800 11px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin:16px 0 8px}
#studio button,#snav button{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:7px 10px;font:inherit;font-size:calc(var(--fs) - 1px);cursor:pointer;min-height:36px;touch-action:manipulation}
#studio button:hover{border-color:var(--gold)}#studio button.on{background:var(--gold);color:#1a1530;border-color:var(--gold)}
#studio :focus-visible,#snav :focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#studio .row{display:flex;flex-wrap:wrap;gap:6px}
#studio .chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scroll-snap-type:x proximity;scrollbar-width:thin}#studio .chips button{flex:none;scroll-snap-align:start;white-space:nowrap}
#studio .seg{display:flex;border:1px solid var(--line);border-radius:9px;overflow:hidden}#studio .seg button{flex:1;border:0;border-radius:0;background:transparent}#studio .seg button.on{background:var(--gold)}
#studio select,#studio textarea,#studio input[type=text]{width:100%;box-sizing:border-box;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px;font:inherit;min-height:38px}
#studio textarea{min-height:78px;resize:vertical}
#studio details{border:1px solid var(--line);border-radius:10px;margin:8px 0;background:rgba(33,27,60,.55)}#studio summary{cursor:pointer;padding:10px 12px;font-weight:700;list-style:none;display:flex;justify-content:space-between;align-items:center;min-height:24px}
#studio summary::-webkit-details-marker{display:none}#studio summary::after{content:'+';color:var(--gold);font-size:18px;line-height:1}#studio details[open] summary::after{content:'\\2013'}#studio summary small{color:var(--dim);font-weight:400;margin-left:auto;margin-right:10px}
#studio details .in{padding:0 12px 10px}
#studio .f{display:grid;grid-template-columns:minmax(90px,40%) 1fr;gap:8px;align-items:center;min-height:40px;border-bottom:1px solid rgba(62,52,102,.5)}#studio .f:last-child{border-bottom:0}
#studio .f label{color:var(--dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#studio .f.ch label{color:var(--gold)}#studio .f.wrap{grid-template-columns:1fr auto}#studio .f.wrap label{white-space:normal}#studio .f output{font:11px ui-monospace,monospace;color:var(--dim);min-width:34px;text-align:right;font-variant-numeric:tabular-nums}
#studio .f .ctl{display:flex;gap:8px;align-items:center;min-width:0}#studio input[type=range]{width:100%;min-width:0;accent-color:#e8c070;height:30px}#studio input[type=color]{width:52px;height:32px;border:1px solid var(--line);border-radius:7px;background:none;padding:0;flex:none}
#studio input[type=checkbox]{width:24px;height:24px;accent-color:#e8c070;flex:none}
#studio .note{color:var(--dim);font-size:calc(var(--fs) - 1px);margin-top:6px}#studio .ok{color:#9fe8b0}
#studio .req{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;margin:8px 0;display:grid;gap:6px}
#studio .req .meta{font-size:11px;color:var(--dim)}#studio .req .txt{white-space:pre-wrap;overflow-wrap:anywhere}
#studio .chip{display:inline-block;font:800 10px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:2px 7px;border-radius:999px;background:#2e2852;color:var(--dim);margin-right:6px}#studio .chip.open{background:#5a3a18;color:#ffd890}#studio .chip.done{background:#1e4a30;color:#a8f0c0}
#studio .ask{background:#221b40;border:1px solid var(--gold);border-radius:12px;padding:12px;margin-top:16px}#studio .ask h3{margin-top:0}
#studio .top{flex:none;padding:0 16px}#studio .top:empty{display:none}#studio .bar{padding:8px 0;display:grid;gap:6px;border-bottom:1px solid var(--line)}
#studio .handle{display:none}
#sstage{position:fixed;left:0;top:0;bottom:0;right:min(400px,42vw);z-index:40;touch-action:none;cursor:grab}
#snav{display:none}
#spins{position:fixed;inset:0;pointer-events:none;z-index:45}#spins .pin{position:absolute;width:18px;height:18px;margin:-18px 0 0 -9px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.5)}
#spins .lab{position:absolute;transform:translate(12px,-26px);font:600 12px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000;white-space:nowrap;max-width:220px;overflow:hidden;text-overflow:ellipsis}
#splay{position:fixed;left:max(12px,env(safe-area-inset-left,0px));top:max(12px,env(safe-area-inset-top,0px));z-index:60;background:rgba(16,13,32,.94);color:#f4ecdc;border:1px solid #e8c070;border-radius:12px;padding:10px 12px;font:13px system-ui,sans-serif;display:grid;gap:8px;max-width:min(380px,calc(100vw - 24px))}
#splay button{background:#211b3c;color:#f4ecdc;border:1px solid #3e3466;border-radius:8px;padding:8px 10px;cursor:pointer;min-height:38px;font:inherit}#splay .row{display:flex;flex-wrap:wrap;gap:6px}
@media (max-width:759px){
 #studio{left:0;right:0;top:auto;width:auto;bottom:calc(58px + env(safe-area-inset-bottom,0px));height:var(--sheet,46vh);border-left:0;border-top:1px solid var(--line);border-radius:16px 16px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.4);transition:height .22s ease}
 #studio .tabs{display:none}#studio .head{padding:0 16px}#studio h1{display:none}
 #studio .handle{display:flex;justify-content:center;align-items:center;width:100%;min-height:26px;background:none;border:0;padding:8px 0 4px;cursor:ns-resize;touch-action:none}#studio .handle span{width:44px;height:5px;border-radius:3px;background:#6a5a9a}
 #studio .body{padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
 #sstage{right:0;bottom:calc(var(--sheet,46vh) + 58px + env(safe-area-inset-bottom,0px))}
 #snav{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:55;background:rgba(12,10,26,.98);border-top:1px solid #3e3466;padding:6px max(8px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px));gap:4px}
 #snav button{flex:1;display:grid;justify-items:center;gap:2px;font:700 10px system-ui,sans-serif;letter-spacing:.04em;padding:6px 2px;background:none;border:0;color:#b8aecc;min-height:46px}#snav button.on{color:#e8c070;background:none}#snav button i{font-style:normal;font-size:17px;line-height:1}
 #studio .f{grid-template-columns:minmax(84px,36%) 1fr}
}
@media (prefers-reduced-motion:reduce){#studio{transition:none!important}}`;
  document.head.appendChild(css);
  const btn = (label, on, fn, title) => { const b = $('button', on ? 'on' : '', label); b.type = 'button'; b.onclick = fn; if (title) b.title = title; return b; };
  const h3 = t => $('h3', null, t);
  const field = (label, ch, ...ctl) => { const r = $('div', 'f' + (ch ? ' ch' : '')), l = $('label', null, label), c = $('div', 'ctl'); c.append(...ctl.filter(Boolean)); r.append(l, c); return r; };
  const mark = i => { const f = i.closest && i.closest('.f'); if (f) f.classList.add('ch'); };
  const range = (v, min, max, step, onIn, label) => { const i = $('input'), o = $('output', null, (+v).toFixed(2)); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = v; i.setAttribute('aria-label', label); i.oninput = () => { o.textContent = (+i.value).toFixed(2); onIn(+i.value); mark(i); }; return [i, o]; };
  const colorIn = (v, onIn, label) => { const i = $('input'); i.type = 'color'; i.value = v; i.setAttribute('aria-label', label); i.oninput = () => { onIn(i.value); mark(i); }; return i; };
  const check = (v, onIn, label) => { const i = $('input'); i.type = 'checkbox'; i.checked = !!v; i.setAttribute('aria-label', label); i.onchange = () => { onIn(i.checked); mark(i); }; return i; };
  const choose = (v, opts, onIn, label) => { const s = $('select'); s.setAttribute('aria-label', label); for (const o of opts) { const op = $('option', null, Array.isArray(o) ? o[1] : (o || '(none)')); op.value = Array.isArray(o) ? o[0] : o; if (op.value === String(v == null ? '' : v)) op.selected = true; s.append(op); } s.onchange = () => { onIn(s.value); mark(s); }; return s; };
  function askBox(title, hint, kind, target, data) {
    const box = $('div', 'ask'); box.append(h3(title)); const ta = $('textarea'); ta.id = 'ask-' + kind; ta.placeholder = hint; box.append(ta);
    const row = $('div', 'row'), note = $('div', 'note'); row.append(btn('Send to Claude', false, async () => { const text = ta.value.trim(); if (!text) { note.textContent = 'Write what you want changed first.'; return; }
      const d = typeof data === 'function' ? data() : data; const res = await add('requests', { kind, target, targetName: NAME(target), text, data: d || {} }); ta.value = '';
      note.textContent = res === 'sent' ? 'Sent. Tell Claude "check the studio" and it will read it.' : 'Kept in this browser (the shared store is not available here). Copy it from Requests.'; note.className = 'note ok'; }));
    box.append(row, note); return box; }
  const TABS = [['cast', 'CAST', '☺'], ['anim', 'ANIMATE', '▶'], ['fight', 'FIGHT', '⚔'], ['maps', 'MAPS', '⌖'], ['reqs', 'REQUESTS', '✉'], ['set', 'SETTINGS', '⚙']];
  let bodyEl = null, topEl = null;
  function render() {
    const keep = bodyEl ? bodyEl.scrollTop : 0; el.innerHTML = '';
    const head = $('div', 'head'); head.append(handle, $('h1', null, 'STARHAVEN STUDIO')); el.append(head);
    const tabs = $('div', 'tabs'); for (const [t, n] of TABS) tabs.append(btn(n, tab === t, () => setTab(t))); el.append(tabs);
    nav.innerHTML = ''; for (const [t, n, ic] of TABS) { const b = btn('', tab === t, () => setTab(t)); b.append($('i', null, ic), $('span', null, n)); b.setAttribute('aria-label', n); nav.append(b); }
    topEl = $('div', 'top'); bodyEl = $('div', 'body'); el.append(topEl, bodyEl);
    if (tab === 'cast') renderCast(); else if (tab === 'anim') renderAnim(); else if (tab === 'maps') renderMaps(); else if (tab === 'reqs') renderReqs(); else if (tab === 'fight') renderFight(); else renderSet();
    bodyEl.scrollTop = keep;
  }
  const add2 = (...n) => bodyEl.append(...n);
  function setTab(t) { if (St.playing) stopPlay(); const was = tab; tab = t; if (bodyEl) bodyEl.scrollTop = 0;
    if (t === 'maps') { S.gfx.setHour('morning'); goArea(area); } else { S.gfx.camera.up.set(0, 1, 0); if (was === 'maps') S.gfx.setHour(SET.hour); if (t === 'cast' || t === 'set') show(sel); if (t === 'fight') show('wren'); if (t === 'anim') aShow(); }
    if (t !== 'cast' && t !== 'set' && t !== 'fight') stageOff(); if (t !== 'anim' && aFig) { S.gfx.scene.remove(aFig.group); aFig = null; } if (set) set.visible = SET.backdrop === 'studio' && t !== 'maps'; bodyEl = null; render(); }
  function renderCast() {
    const bar = $('div', 'bar'); topEl.append(bar);
    const seg = $('div', 'seg'); for (const g of ['People', 'Animals', 'Enemies']) seg.append(btn(g, castGroup === g, () => { castGroup = g; render(); })); bar.append(seg);
    const chips = $('div', 'chips'); for (const c of cast().filter(q => q[1] === castGroup)) chips.append(btn(c[2], c[0] === sel, () => { show(c[0]); })); bar.append(chips);
    setTimeout(() => { const on = chips.querySelector('.on'); if (on) chips.scrollLeft = on.offsetLeft - chips.clientWidth / 2 + on.clientWidth / 2; }, 0);
    const name = (cast().find(q => q[0] === sel) || [])[2] || sel;
    const tr = $('div', 'row'); tr.append(btn('spin', spin, () => { spin = !spin; render(); })); for (const [n, a] of [['front', 0], ['¾', 0.75], ['side', 1.57], ['back', 3.14]]) tr.append(btn(n, false, () => { spin = false; ang = a; render(); }));
    if (fig) tr.append(btn('face', focus === 'face', () => { focus = focus === 'face' ? 'body' : 'face'; zoom = focus === 'face' ? 1.0 : 3.2; render(); })); add2(h3('View · ' + name), tr);
    if (fig) {
      if (sel === 'wren' && S.story.OUTFIT_DUSK) { add2(h3('Wren\'s outfits')); const r = $('div', 'row');
        for (const [k, n, f] of [['', 'Village', () => ({})], ['aurelle', 'Aurelle\'s gown', S.story.OUTFIT_AURELLE], ['lit', 'Lit gown', S.story.OUTFIT_LIT], ['dusk', 'Dusk (Starhaven)', S.story.OUTFIT_DUSK]]) r.append(btn(n, outfit === k, () => { outfit = k; overs.wren = Object.assign({}, f()); show('wren'); }));
        add2(r, $('div', 'note', 'An outfit is a starting point: change anything below on top of it.')); }
      const L = Object.assign({}, S.rig.LOOKS[sel], over), used = new Set();
      for (const [gname, keys] of GROUPS) { const det = $('details'); if (openGroups[gname]) det.open = true; det.ontoggle = () => { openGroups[gname] = det.open; };
        const worn = keys.filter(k => L[k] !== undefined && L[k] !== false && L[k] !== '').length; const sm = $('summary'); sm.append(document.createTextNode(gname), $('small', null, worn + ' set')); det.append(sm); const inn = $('div', 'in');
        for (const k of keys) { used.add(k); const K = kinds[k]; if (!K) continue; inn.append(editor(k, K, L)); } det.append(inn); add2(det); }
      const rest = Object.keys(L).filter(k => !used.has(k) && kinds[k] && kinds[k].t !== 'enum'); if (rest.length) { const det = $('details'), sm = $('summary'); sm.append(document.createTextNode('Other'), $('small', null, rest.length + '')); det.append(sm); const inn = $('div', 'in'); for (const k of rest) inn.append(editor(k, kinds[k], L)); det.append(inn); add2(det); }
    } else {
      add2(h3('Size and colours · ' + name));
      const [r, o] = range(scale, 0.3, 3, 0.01, x => { scale = x; overs[sel] = Object.assign(overs[sel] || {}, { __scale: x }); if (obj) obj.scale.setScalar(obj.userData.baseScale * x); }, 'size'); add2(field('size', scale !== 1, r, o));
      mats.forEach((m, i) => add2(field('colour ' + (i + 1), !!matCols[sel][i], colorIn('#' + m.color.getHexString(), x => { m.color.set(x); matCols[sel][i] = x; }, 'colour ' + (i + 1)), $('output', null, m.userData.orig))));
    }
    const rr = $('div', 'row'); rr.style.marginTop = '10px'; rr.append(btn('Reset ' + name, false, () => { overs[sel] = {}; if (sel === 'wren') outfit = ''; if (matCols[sel]) { mats.forEach(m => m.userData.orig && m.color.set(m.userData.orig)); matCols[sel] = {}; } show(sel); })); add2(rr);
    add2(askBox('Ask Claude about ' + name, 'What should change about ' + name + '? Everything you set above is sent with it, so you can say "make this the game\'s look".', 'character', sel, () => ({ outfit: sel === 'wren' ? outfit : undefined, changes: Object.assign({}, overs[sel] || {}), colours: Object.assign({}, matCols[sel] || {}), colourNames: mats.map(m => m.userData.orig) })));
  }
  // one row of the clothes editor: worn or not, and what it is
  function editor(k, K, L) {
    const v = L[k], ch = over[k] !== undefined, lab = LABEL[k] || k.replace(/([A-Z])/g, ' $1').toLowerCase(), set2 = x => { over[k] = x; rebuild(); };
    if (K.t === 'color') { const worn = typeof v === 'string' && v !== ''; const col = colorIn(worn ? v : (K.d || '#888888'), x => { set2(x); if (wear) wear.checked = true; }, lab);
      const always = ['skin', 'top', 'legs', 'hair', 'eye', 'boots', 'topD', 'hairD', 'hairL'].includes(k), wear = always ? null : check(worn, on => { set2(on ? col.value : false); }, 'wear ' + lab); return field(lab, ch, wear, col); }
    if (K.t === 'num') { const [lo, hi] = RANGE[k] || (K.d > 0 ? [0, +(K.d * 2).toFixed(2)] : [-1, 1.5]); const cur = typeof v === 'number' ? v : (K.d || 0); const [r, o] = range(cur, Math.min(lo, cur), Math.max(hi, cur), 0.01, set2, lab); return field(lab, ch, r, o); }
    if (K.t === 'bool') return field(lab, ch, check(v, set2, lab));
    return field(lab, ch, choose(v || '', ENUMS[k] || [''], x => set2(x || undefined), lab));
  }
  function renderAnim() {
    const bar = $('div', 'bar'); topEl.append(bar);
    const pr = $('div', 'row'); pr.append(btn(playing ? '❚❚ pause' : '▶ play', playing, () => { playing = !playing; render(); }), btn('step ›', false, () => { playing = false; u = (u + 1 / 30) % 1; render(); }), btn('⟲ restart', false, () => { u = 0; path = 0; }));
    bar.append(pr); const [sr, so] = range(u, 0, 0.999, 0.001, x => { playing = false; u = x; }, 'moment'); const scr = field('moment', false, sr, so); scr.id = 'anim-scrub'; bar.append(scr);
    const [vr, vo] = range(speed, 0.05, 2, 0.05, x => { speed = x; }, 'speed'); bar.append(field('speed', speed !== 1, vr, vo));
    add2(h3('Who')); const ws = choose(who, Object.keys(S.rig.LOOKS).map(id => [id, NAME(id)]), x => { who = x; aShow(); }, 'who'); ws.id = 'anim-who'; add2(ws);
    add2(h3('Move')); const chips = $('div', 'row'); for (const [id, n] of MOVES) chips.append(btn(n, id === move, () => { move = id; u = 0; path = 0; render(); })); add2(chips);
    add2(h3('Camera')); const cr = $('div', 'row'); for (const [n, a] of [['front', 0], ['¾', 0.6], ['side', 1.57], ['back', 3.14], ['other side', -1.57]]) cr.append(btn(n, camName === n, () => { camName = n; camAng = a; render(); })); cr.append(btn('close', aZoom < 2, () => { aZoom = aZoom < 2 ? 3.6 : 1.6; render(); })); add2(cr);
    add2(h3('Play it yourself')); const pl = $('div', 'row'); pl.append(btn('▶ PLAY as Wren in the Ring', false, startPlay)); add2(pl, $('div', 'note', 'The real controls: move, cut, roll, parry, bow, paint. Spar with Garrick or Vesper, or loose a wolf. On a phone the game\'s touch buttons appear.'));
    add2(askBox('Ask Claude about this move', 'What looks wrong or could be better? e.g. "her back arm swings too far on cut 2", "the run looks stiff from the side". The move, the moment and the camera are sent with it.', 'animation', who, () => ({ move, moveName: MOVES.find(q => q[0] === move)[1], moment: +u.toFixed(3), speed, camera: camName })));
  }
  function renderMaps() {
    const ws = choose(area, AREAS.map(a => [a[0], a[1]]), x => { pinDraft = null; goArea(x); }, 'place'); add2(h3('Place'), ws, $('div', 'note', 'Drag to look around; scroll or pinch to zoom. Tap the map to drop a pin.'));
    if (pinDraft) { const box = $('div', 'ask'); box.append(h3('New pin at ' + Math.round(pinDraft.x) + ', ' + Math.round(pinDraft.z)));
      const ty = choose(pinDraft.type, PIN_TYPES.map(t => [t[0], t[1]]), x => { pinDraft.type = x; }, 'pin type'); ty.id = 'pin-type'; box.append(ty);
      const ta = $('textarea'); ta.id = 'pin-note'; ta.placeholder = 'What is here, or what it needs: "this corner is empty", "a wolf pack should start here", "the path should bend toward the shrine".'; ta.style.marginTop = '8px'; box.append(ta);
      const r = $('div', 'row'); r.style.marginTop = '8px'; r.append(btn('Save pin', false, async () => { const a = AREAS.find(q => q[0] === area); await add('pins', { area, areaName: a[1], x: +pinDraft.x.toFixed(1), z: +pinDraft.z.toFixed(1), type: pinDraft.type, note: ta.value.trim() }); pinDraft = null; render(); }), btn('Cancel', false, () => { pinDraft = null; render(); })); box.append(r); add2(box); }
    const here = rows.pins.filter(p => p.area === area); add2(h3('Pins here · ' + here.length));
    for (const p of here) add2(reqCard('pins', p, (PIN_TYPES.find(t => t[0] === p.type) || [, p.type])[1] + ' at ' + Math.round(p.x) + ', ' + Math.round(p.z), p.note || '(no note)'));
    add2(askBox('Ask Claude about this place', 'What should change here? The pins on this map are sent with it.', 'map', area, () => ({ areaName: AREAS.find(q => q[0] === area)[1], pins: here.map(p => ({ type: p.type, x: p.x, z: p.z, note: p.note })) })));
  }
  function reqCard(coll, r, head, body) { const c = $('div', 'req'), top = $('div', 'meta'); top.append($('span', 'chip ' + (r.status || 'open'), r.status || 'open'), document.createTextNode(head + ' · ' + new Date(r.at || 0).toLocaleString()));
    const row = $('div', 'row'); row.append(btn(r.status === 'done' ? 'Reopen' : 'Mark done', false, () => setStatus(coll, r, r.status === 'done' ? 'open' : 'done')), btn('Delete', false, () => remove(coll, r))); c.append(top, $('div', 'txt', body), row); return c; }
  function renderReqs() {
    add2($('div', 'note' + (St.dbOn ? ' ok' : ''), St.dbOn ? 'Connected: what you send is saved where Claude reads it. When you want it done, tell Claude "check the studio".' : 'Not connected to the shared store here, so requests are kept in this browser. Use Copy all and paste it to Claude.'));
    const rq = rows.requests.slice().sort((a, b) => (b.at || 0) - (a.at || 0)), open = rq.filter(r => r.status !== 'done');
    add2(h3('Requests · ' + open.length + ' open of ' + rq.length)); if (!rq.length) add2($('div', 'note', 'Nothing yet. Every tab has an "Ask Claude" box at the bottom.'));
    for (const r of rq) { const d = r.data || {}; add2(reqCard('requests', r, (r.kind === 'fight' ? 'Fight \u00b7 Wren vs ' + (d.opponent || '') + ' \u00b7 ' + ((d.marks || []).length) + ' marks' : r.kind === 'animation' ? 'Animation · ' + (r.targetName || r.target) + ' · ' + (d.moveName || '') + (d.moment != null ? ' @ ' + d.moment : '') : r.kind === 'map' ? 'Map · ' + (d.areaName || r.target) : 'Character · ' + (r.targetName || r.target)), r.text)); }
    const pp = rows.pins.slice().sort((a, b) => (b.at || 0) - (a.at || 0)); add2(h3('Pins · ' + pp.length));
    for (const p of pp) add2(reqCard('pins', p, (p.areaName || p.area) + ' · ' + ((PIN_TYPES.find(t => t[0] === p.type) || [, p.type])[1]) + ' at ' + Math.round(p.x) + ', ' + Math.round(p.z), p.note || '(no note)'));
    const r = $('div', 'row'); r.style.marginTop = '10px'; const note = $('div', 'note');
    r.append(btn('Copy all', false, () => { const txt = JSON.stringify({ requests: rq, pins: pp }, null, 1); try { navigator.clipboard.writeText(txt).then(() => { note.textContent = 'Copied.'; }, () => { note.textContent = 'Copy was refused here.'; }); } catch (e) { note.textContent = 'Copy was refused here.'; } }));
    add2(r, note);
  }
  function renderSet() {
    const s1 = (k, v) => { SET[k] = v; saveSet(); applySettings(); };
    add2(h3('Stage'));
    add2(field('backdrop', SET.backdrop !== DEF.backdrop, choose(SET.backdrop, [['studio', 'Plain studio'], ['village', 'In the village']], x => s1('backdrop', x), 'backdrop')));
    add2(field('time of day', SET.hour !== DEF.hour, choose(SET.hour, Object.keys(S.gfx.HOURS).map(h => [h, h]), x => s1('hour', x), 'time of day')));
    add2(field('floor grid', SET.grid !== DEF.grid, check(SET.grid, x => s1('grid', x), 'floor grid')));
    add2(h3('Picture'));
    add2(field('ink outlines', SET.ink !== DEF.ink, check(SET.ink, x => s1('ink', x), 'ink outlines')));
    add2(field('glow (bloom)', SET.bloom !== DEF.bloom, check(SET.bloom, x => s1('bloom', x), 'glow')));
    add2(field('quality', SET.quality !== DEF.quality, choose(String(SET.quality), [['auto', 'Automatic'], ['1', 'Low'], ['2', 'Medium'], ['3', 'High'], ['4', 'Highest']], x => s1('quality', x), 'quality')));
    add2(h3('Camera'));
    { const [r, o] = range(SET.fov, 20, 70, 1, x => { SET.fov = x; saveSet(); }, 'lens'); add2(field('lens (field of view)', SET.fov !== DEF.fov, r, o)); }
    { const [r, o] = range(SET.spin, 0, 1.5, 0.05, x => { SET.spin = x; saveSet(); }, 'turntable speed'); add2(field('turntable speed', SET.spin !== DEF.spin, r, o)); }
    add2(h3('Panel'));
    add2(field('text size', SET.text !== DEF.text, choose(SET.text, [['normal', 'Normal'], ['large', 'Large']], x => s1('text', x), 'text size')));
    add2(h3('Requests store'), $('div', 'note' + (St.dbOn ? ' ok' : ''), St.dbOn ? 'Connected: Claude reads what you send.' : 'Not connected here: requests stay in this browser.'));
    const r = $('div', 'row'); r.style.marginTop = '10px'; r.append(btn('Reset settings', false, () => { SET = Object.assign({}, DEF); saveSet(); applySettings(); render(); })); add2(r);
  }
  listeners.push(() => { if (tab === 'reqs' || tab === 'maps' || tab === 'set') render(); });

  // ---------------------------------------------------------------- the sheet on a phone: drag the handle, or tap it to step
  const sheetPx = () => phone() ? (sheet === 'peek' ? 132 : sheet === 'full' ? innerHeight * 0.78 : innerHeight * 0.46) : 0;
  const applySheet = () => { document.body.style.setProperty('--sheet', Math.round(sheetPx()) + 'px'); };
  let hd = null;
  handle.addEventListener('pointerdown', e => { hd = { y: e.clientY, h: sheetPx(), moved: false }; handle.setPointerCapture(e.pointerId); });
  handle.addEventListener('pointermove', e => { if (!hd) return; const h = S.clamp(hd.h - (e.clientY - hd.y), 90, innerHeight * 0.86); if (Math.abs(e.clientY - hd.y) > 6) hd.moved = true; document.body.style.setProperty('--sheet', Math.round(h) + 'px'); hd.cur = h; });
  handle.addEventListener('pointerup', () => { if (!hd) return; if (!hd.moved) sheet = SHEETS[(SHEETS.indexOf(sheet) + 1) % 3]; else { const h = hd.cur, opts = SHEETS.map(s => [s, s === 'peek' ? 132 : s === 'full' ? innerHeight * 0.78 : innerHeight * 0.46]); sheet = opts.sort((a, b) => Math.abs(a[1] - h) - Math.abs(b[1] - h))[0][0]; } hd = null; applySheet(); });
  addEventListener('resize', applySheet);
  // the picture is centred in what the panel leaves showing
  // done by sliding the camera sideways (no view offset: that broke the glow pass on a phone)
  // how far back the camera must stand for a subject this tall to fit in what the panel leaves showing
  const fitD = (h, fov) => { const cover = phone() ? (parseFloat(getComputedStyle(document.body).getPropertyValue('--sheet')) || sheetPx()) + 58 : 0, f = Math.max(0.2, (innerHeight - cover) / innerHeight), asp = phone() ? innerWidth / Math.max(1, innerHeight - cover) : 1; return h * 1.3 / (2 * Math.tan(fov * Math.PI / 360) * f) * Math.max(1, 0.75 / asp); };
  function frameView(on, d) { const c = S.gfx.camera; if (c.view && c.view.enabled) c.clearViewOffset(); if (!on || St.playing) return;
    const W = innerWidth, H = innerHeight, half = Math.tan(c.fov * Math.PI / 360) * (d || 4); c.updateMatrixWorld();
    const up = V(0, 1, 0).applyQuaternion(c.quaternion), right = V(1, 0, 0).applyQuaternion(c.quaternion);
    if (phone()) { const cover = (parseFloat(getComputedStyle(document.body).getPropertyValue('--sheet')) || sheetPx()) + 58; c.position.addScaledVector(up, -half * cover / H); }
    else { const pw = el.getBoundingClientRect().width; c.position.addScaledVector(right, half * (W / H) * pw / W); } }

  // ---------------------------------------------------------------- fight: the real Wren, the real controls, against anything (src/arena.js)
  function startPlay() {
    if (aFig) { S.gfx.scene.remove(aFig.group); aFig = null; } stageOff(); frameView(false); if (set) set.visible = false; pins.innerHTML = '';
    St.playing = true; el.style.display = 'none'; stg.style.display = 'none'; nav.style.display = 'none'; S.arena.start();
  }
  function stopPlay() { if (S.arena.on) S.arena.stop(); }
  St.api = {
    askBox, wrenLook: () => Object.assign({}, overs.wren || {}),
    back: () => { St.playing = false; el.style.display = ''; stg.style.display = ''; nav.style.display = ''; S.gfx.camera.up.set(0, 1, 0);
      for (const n of A().npcs) if (n.fig && n.hidden && Math.abs(n.pos.x - S.ring.RX) < 40) n.fig.group.visible = false;
      if (S.vault.built && S.vault.built[3]) S.gfx.setHour(SET.hour); if (set) set.visible = SET.backdrop === 'studio'; if (tab === 'anim') aShow(); if (tab === 'cast' || tab === 'set' || tab === 'fight') show(sel); render(); } };
  function renderFight() {
    const O = S.arena.opts; add2(h3('Who she fights'));
    let grp = null, row = null; for (const q of S.arena.OPP) { if (q[1] !== grp) { grp = q[1]; add2($('div', 'note', grp)); row = $('div', 'row'); add2(row); } row.append(btn(q[2], O.opp === q[0], () => { O.opp = q[0]; render(); })); }
    add2(h3('How many')); { const r = $('div', 'row'); for (const n of [1, 2, 3]) r.append(btn(String(n), O.count === n, () => { O.count = n; render(); })); add2(r, $('div', 'note', 'For the ones that come in numbers: wolves, the ash, glasslings, drowned wardens.')); }
    add2(h3('Her kit')); add2(choose(O.kit, [['c1', 'Chapter 1: cuts, roll, bow'], ['c2', 'Chapter 2: + cartwheel, paint'], ['full', 'Everything: + front aerial, silver arrows']], x => { O.kit = x; }, 'kit'));
    add2($('div', 'note', 'She wears what you set for her on the CAST tab (the gown has no bow).'));
    add2(h3('Help for studying her'));
    for (const [k, n] of [['endless', 'Health never runs out'], ['ink', 'Paint never runs out'], ['hold', 'Foes hold still (a dummy to practise chains on)'], ['again', 'Bring them back when beaten'], ['labels', 'Labels over her and them: the move, its progress, their state and health']]) { const f = field(n, false, check(O[k], x => { O[k] = x; }, n)); f.classList.add('wrap'); add2(f); }
    const r = $('div', 'row'); r.style.marginTop = '12px'; const go = btn('\u2694 FIGHT', false, startPlay); go.id = 'fight-go'; go.style.fontWeight = '800'; go.style.minWidth = '140px'; r.append(go); add2(r);
    add2($('div', 'note', 'The game\'s controls: WASD or the stick to move, then cut, roll (into a swing to parry), the bow, paint. Once in: slow it to a tenth, stop it and step a frame at a time, watch from the side or the front, and mark (\u2691) what looks wrong. The log and the marks go to Claude with your note.'));
  }

  // ---------------------------------------------------------------- the stage: drag, zoom, tap
  let drag = null, pinch = null, moved = 0;
  stg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, a: ang, ca: camAng, c: mapC && { ...mapC } }; moved = 0; stg.setPointerCapture(e.pointerId); stg.style.cursor = 'grabbing'; });
  stg.addEventListener('pointermove', e => { if (!drag || pinch) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.hypot(dx, dy));
    if (tab === 'cast') { spin = false; ang = drag.a - dx * 0.01; } else if (tab === 'set') { spin = false; ang = drag.a - dx * 0.01; } else if (tab === 'anim') camAng = drag.ca - dx * 0.01;
    else if (tab === 'maps' && drag.c) { const k = mapSize / Math.max(200, stg.clientHeight); mapC.x = drag.c.x - dx * k; mapC.z = drag.c.z - dy * k; } });
  stg.addEventListener('pointerup', e => { stg.style.cursor = 'grab'; if (drag && moved < 8 && tab === 'maps') { const w = screenToWorld(e.clientX, e.clientY); pinDraft = { x: w.x, z: w.z, type: (pinDraft && pinDraft.type) || 'work' }; if (phone() && sheet === 'peek') { sheet = 'half'; applySheet(); } render(); setTimeout(() => { const n = document.getElementById('pin-note'); if (n) { n.scrollIntoView({ block: 'center' }); n.focus(); } }, 60); } drag = null; });
  stg.addEventListener('wheel', e => { e.preventDefault(); const f = 1 + Math.sign(e.deltaY) * 0.12; if (tab === 'maps') mapSize = S.clamp(mapSize * f, 8, 600); else if (tab === 'anim') aZoom = S.clamp(aZoom * f, 0.6, 14); else { zoom = S.clamp(zoom * f, 0.6, 14); userZoom = true; } }, { passive: false });
  stg.addEventListener('touchmove', e => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) { const f = pinch / d; if (tab === 'maps') mapSize = S.clamp(mapSize * f, 8, 600); else if (tab === 'anim') aZoom = S.clamp(aZoom * f, 0.6, 14); else { zoom = S.clamp(zoom * f, 0.6, 14); userZoom = true; } } pinch = d; } }, { passive: true });
  stg.addEventListener('touchend', () => { pinch = null; });

  // ---------------------------------------------------------------- every frame
  St.frame = function (dt) {
    const c = S.gfx.camera, fov = SET.fov;
    if (tab === 'cast' || tab === 'set' || tab === 'fight') { if (spin) ang += dt * SET.spin;
      if (fig) { const a = fig.anim; a.mode = 'idle'; a.speed = 0; fig.update(dt, a); }
      if (obj) obj.position.y = base.y + Math.sin(S.now * 1.6) * 0.04;
      const H = fig ? fig.H : (obj ? (obj.userData.h || 1.6) * scale : 1.6), t = (fig ? fig.group : obj || { position: base }).position.clone();
      if (focus === 'face' && fig && fig.J.head) t.copy(V(0, 0, 0).setFromMatrixPosition(fig.J.head.matrixWorld)); else t.y += H * 0.5;
      const d = focus === 'face' && fig ? zoom * 38 / fov : Math.max(zoom * 38 / fov, phone() && !userZoom ? fitD(H, fov) : 0); c.position.set(t.x + Math.sin(ang) * d, t.y + (focus === 'face' && fig ? 0.03 : 0.35), t.z + Math.cos(ang) * d); c.lookAt(t); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } frameView(true, d); }
    else if (tab === 'anim' && aFig) { pose(dt); const g = aFig.group, round = move === 'walk' || move === 'run', t = round ? V(base.x, base.y, base.z - 2.4) : g.position.clone(), d = Math.max((round ? Math.max(aZoom, 6.5) : aZoom) * 38 / fov, phone() && aZoom > 2 ? fitD(aFig.H * (round ? 1.8 : 1.1), fov) : 0);
      t.y = base.y + aFig.H * (aZoom < 2 ? 0.8 : 0.5); c.position.set(t.x + Math.sin(camAng) * d, t.y + 0.4, t.z + Math.cos(camAng) * d); c.lookAt(t); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } frameView(true, d);
      const sc = document.querySelector('#anim-scrub input'), so = document.querySelector('#anim-scrub output'); if (sc && playing) { sc.value = u; if (so) so.textContent = u.toFixed(2); } }
    else if (tab === 'maps' && mapC) { mapCam(); frameView(true, S.gfx.camera.position.y); if (S.gfx.scene.fog) { S.gfx.scene.fog.near = 4000; S.gfx.scene.fog.far = 6000; }
      let html = ''; for (const p of rows.pins.filter(q => q.area === area).concat(pinDraft ? [Object.assign({ draft: true, note: 'new pin' }, pinDraft)] : [])) { const s = worldToScreen(p.x, p.z); if (!s.on) continue; const col = (PIN_TYPES.find(t => t[0] === p.type) || [0, 0, '#ffffff'])[2];
        html += `<div class="pin" style="left:${s.x.toFixed(1)}px;top:${s.y.toFixed(1)}px;background:${col}${p.draft ? ';outline:2px dashed #fff' : ''}"></div><div class="lab" style="left:${s.x.toFixed(1)}px;top:${s.y.toFixed(1)}px">${esc(p.note || '')}</div>`; }
      if (pins.innerHTML !== html) pins.innerHTML = html; }
    if (tab !== 'maps' && pins.innerHTML) pins.innerHTML = '';
    if (S.tide && S.tide.tick && S.tide.built && tab === 'maps') S.tide.tick(dt);
  };
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[ch]);
  St.init = function () {
    S.ui.title(false); for (const idn of ['hud', 'menu-btn', 'touch', 'stick']) { const d = document.getElementById(idn); if (d) d.style.display = 'none'; }
    for (const idn of ['title', 'fade', 'loading']) { const d = document.getElementById(idn); if (d) d.classList.remove('on', 'show'); }
    document.body.classList.remove('titling'); document.body.append(stg, pins, el, nav);
    if (S.gfx.post) S.gfx.post.dof = 0; A().player.fig.group.visible = false; learnKinds();
    placeBase(); for (const n of A().npcs) if (n.pos.distanceTo(V(-5, 0, 4)) < 8) n.fig.group.visible = false;
    applySettings(); applySheet(); startStore(); show(sel); render(); St.on = true;
    const h = (location.hash || '').slice(1); const map = { cast: 'cast', anim: 'anim', fight: 'fight', maps: 'maps', reqs: 'reqs', 'studio-settings': 'set' }; if (map[h]) setTab(map[h]);
  };
})(window.SH = window.SH || {});
