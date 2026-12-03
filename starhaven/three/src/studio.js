'use strict';
// Starhaven (3D): the studio. The same page as the game, opened as studio.html: no story; four tabs over the game's
// own renderer, so everything here is exactly what the game draws.
//   CAST: every character, animal and enemy on a turntable, with sliders (sizes, colours) and a request box per one.
//   ANIMATE: any of the cast doing any move, slowed, paused and scrubbed, from any side; or PLAY as Wren in the Ring
//     with the real controls, against a sparring partner or a wolf. A request here carries the move and the moment.
//   MAPS: every place from above. Tap to drop a pin (needs work, spawn point, idea, bug) with a note.
//   REQUESTS: what has been asked of Claude, and the pins, with their state.
// Requests and pins go into the artifact's own store (the db capability), where Claude reads them; without it they
// are kept in this browser and can be copied out.
(function (S) {
  const St = S.studio = { playing: false };
  St.wanted = () => !!window.SH_STUDIO || new URLSearchParams(location.search).has('studio');
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const $ = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const A = () => S.actors;
  let tab = 'cast', base = null;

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
  let sel = 'wren', obj = null, fig = null, over = {}, mats = [], scale = 1, spin = true, ang = 0.4, zoom = 3.2, focus = 'body';
  const overs = {}, matCols = {};
  function stageOff() { if (fig) S.gfx.scene.remove(fig.group); if (obj) S.gfx.scene.remove(obj); fig = obj = null; }
  function show(id) {
    stageOff(); sel = id; const c = cast().find(q => q[0] === id); over = overs[id] = overs[id] || {};
    if (!c[3]) { fig = S.rig.build(id, over); fig.group.position.copy(base); S.gfx.scene.add(fig.group); fig.isPlayer = id === 'wren'; mats = []; }
    else { obj = c[3](); obj.userData.baseScale = obj.scale.x; S.gfx.scene.add(obj); obj.position.copy(base);
      const seen = new Map(); obj.traverse(m => { if (!m.isMesh || m.userData.isInk || !m.material || Array.isArray(m.material) || !m.material.color) return; const k = m.material.uuid; if (!seen.has(k)) seen.set(k, m.material); });
      mats = [...seen.values()].slice(0, 14); matCols[id] = matCols[id] || {}; mats.forEach((m, i) => { if (!m.userData.orig) m.userData.orig = '#' + m.color.getHexString(); if (matCols[id][i]) m.color.set(matCols[id][i]); });
      scale = (overs[id] && overs[id].__scale) || 1; obj.scale.setScalar(obj.userData.baseScale * scale); }
    if (obj) { const bx = new THREE.Box3().setFromObject(obj), sz = bx.getSize(V(0, 0, 0)); obj.userData.h = Math.max(0.4, sz.y); zoom = Math.max(1.6, Math.max(sz.y, sz.x, sz.z) * 1.9 + 0.8); } else zoom = 3.2; render();
  }
  let rebuildT = null; const rebuild = () => { clearTimeout(rebuildT); rebuildT = setTimeout(() => { if (fig) { const p = fig.group.position.clone(), r = fig.group.rotation.y; S.gfx.scene.remove(fig.group); fig = S.rig.build(sel, over); fig.group.position.copy(p); fig.group.rotation.y = r; S.gfx.scene.add(fig.group); fig.isPlayer = sel === 'wren'; } }, 90); };

  // ---------------------------------------------------------------- the animator
  const MOVES = [['idle', 'Idle', 2], ['walk', 'Walk', 2.6], ['run', 'Run', 1.6], ['cut1', 'Cut 1', 0.6], ['cut2', 'Cut 2', 0.6], ['cut3', 'Cut 3', 0.7], ['combo', 'Combo 1-2-3', 2.0], ['parry', 'Parry', 0.7],
    ['roll', 'Roll', 0.8], ['aerial', 'Aerial', 0.8], ['cart', 'Cartwheel', 0.8], ['flip', 'Flip', 0.8], ['bow', 'Bow: draw, hold, loose', 3.4], ['jump', 'Jump', 1.1], ['hurt', 'Hurt', 0.6], ['down', 'Down', 2],
    ['talk', 'Talk', 3], ['turn', 'Turn on the spot', 3], ['kneel', 'Kneel', 2], ['cheer', 'Cheer', 2], ['cross', 'Arms crossed', 2], ['twirl', 'Twirl', 2], ['hold-hand', 'Hold up', 2]];
  let who = 'wren', move = 'walk', u = 0, playing = true, speed = 1, camAng = 0.6, aFig = null, path = 0, camName = '¾';
  function aShow() { if (aFig) S.gfx.scene.remove(aFig.group); aFig = S.rig.build(who, overs[who] || {}); aFig.group.position.copy(base); S.gfx.scene.add(aFig.group); aFig.isPlayer = who === 'wren'; path = 0; }
  function pose(dt) {
    const m = MOVES.find(q => q[0] === move), D = m[2], a = aFig.anim, g = aFig.group; if (playing) u = (u + dt * speed / D) % 1;
    a.mode = 'idle'; a.speed = 0; a.armed = false; a.k = 0; a.combo = 0; a.speaking = false; a.rising = false; a.fullT = 0; a.release = 0; a.style = 'roll'; a.land = 0;
    let y = 0; g.rotation.y = 0; const cut = (c, k) => { a.mode = k <= 1 ? 'attack' : 'idle'; a.k = Math.min(1, k); a.combo = c; a.armed = true; };
    if (move === 'walk' || move === 'run') { const sp = move === 'run' ? S.T.run : S.T.walk; a.speed = sp; a.armed = false; }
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
    // walking and running go round a circle so the feet plant on the ground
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
    ['vault1', 'The Vault: Flooded Hall', () => S.vault.build(0), [2800, 30], 64], ['vault2', 'The Vault: Drifting Gardens', () => S.vault.build(1), [3060, 32], 70], ['vault3', 'The Vault: Sunken Library', () => S.vault.build(2), [3320, 30], 66], ['vault4', 'The Vault: the Throne', () => S.vault.build(3), [3580, 18], 46],
    ['tide', 'The Tide\'s Bay', () => S.tide.build(), [4200, 0], 410]];
  let area = 'tide', mapC = null, mapSize = 100, pinDraft = null, fogSave;
  const PIN_TYPES = [['work', 'Needs work', '#f0a050'], ['spawn', 'Spawn point', '#6ab8e8'], ['enemy', 'Enemy spawn', '#e8506a'], ['item', 'Item or chest', '#e8c070'], ['idea', 'Idea', '#a888ff'], ['bug', 'Bug', '#ff3a3a']];
  function goArea(id) { const a = AREAS.find(q => q[0] === id); area = id; try { a[2](); } catch (e) { S.logError && S.logError(e); } if (id === 'tide') { S.tide.active = true; } mapC = { x: a[3][0], z: a[3][1] }; mapSize = a[4]; render(); }
  function mapCam() { const c = S.gfx.camera, fov = 40, h = mapSize / 2 / Math.tan(fov / 2 * Math.PI / 180) * 1.05; if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.up.set(0, 0, -1); c.position.set(mapC.x, h + 20, mapC.z); c.lookAt(mapC.x, 0, mapC.z); if (c.far < h + 200) { c.far = h + 400; c.updateProjectionMatrix(); } }
  function screenToWorld(px, py) { const c = S.gfx.camera, r = S.gfx.renderer.domElement.getBoundingClientRect(), v = V((px - r.left) / r.width * 2 - 1, -(py - r.top) / r.height * 2 + 1, 0.5).unproject(c), d = v.sub(c.position).normalize(), t = -c.position.y / d.y; return { x: c.position.x + d.x * t, z: c.position.z + d.z * t }; }
  function worldToScreen(x, z) { const r = S.gfx.renderer.domElement.getBoundingClientRect(), v = V(x, 0, z).project(S.gfx.camera); return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height, on: v.z < 1 }; }

  // ---------------------------------------------------------------- the panel
  const el = $('div'); el.id = 'studio'; const pins = $('div'); pins.id = 'spins'; const stg = $('div'); stg.id = 'sstage';
  const css = $('style'); css.textContent = `
#studio{--ink:#f4ecdc;--dim:#b8aecc;--gold:#e8c070;--deep:#141028;--card:#1f1a38;--line:#3e3466;position:fixed;right:0;top:0;bottom:0;width:min(380px,44vw);overflow:auto;background:rgba(16,13,32,.94);color:var(--ink);font:13px/1.4 Georgia,'Times New Roman',serif;z-index:50;border-left:1px solid var(--line);padding:0 max(12px,env(safe-area-inset-right,0px)) 18px 14px;box-sizing:border-box}
#studio h1{font:700 15px/1 system-ui,sans-serif;letter-spacing:.22em;margin:14px 0 2px;color:var(--gold)}#studio .sub{color:var(--dim);font-size:12px;margin-bottom:10px}
#studio .tabs{position:sticky;top:0;background:rgba(16,13,32,.98);display:flex;gap:4px;padding:8px 0;z-index:2;border-bottom:1px solid var(--line);margin-bottom:8px}
#studio .tabs button{flex:1;font:700 11px system-ui,sans-serif;letter-spacing:.12em}
#studio h3{font:700 11px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin:14px 0 6px}
#studio button{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:6px 9px;font:12px system-ui,sans-serif;cursor:pointer;min-height:32px}
#studio button:hover{border-color:var(--gold)}#studio button.on{background:var(--gold);color:#1a1530;border-color:var(--gold)}#studio button:focus-visible,#studio input:focus-visible,#studio select:focus-visible,#studio textarea:focus-visible{outline:2px solid var(--gold);outline-offset:1px}
#studio .row{display:flex;flex-wrap:wrap;gap:4px}#studio .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:4px}
#studio .grid button{text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#studio select,#studio textarea,#studio input[type=text]{width:100%;box-sizing:border-box;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:7px;font:13px system-ui,sans-serif}
#studio textarea{min-height:74px;resize:vertical}
#studio .sl{display:grid;grid-template-columns:96px 1fr 46px;gap:6px;align-items:center;margin:3px 0}#studio .sl label{color:var(--dim);font:12px system-ui,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#studio .sl.ch label{color:var(--gold)}#studio .sl output{font:11px ui-monospace,monospace;color:var(--dim);text-align:right;font-variant-numeric:tabular-nums}
#studio input[type=range]{width:100%;accent-color:#e8c070}#studio input[type=color]{width:100%;height:26px;border:1px solid var(--line);border-radius:6px;background:none;padding:0}
#studio .note{color:var(--dim);font-size:12px;margin-top:6px}#studio .ok{color:#9fe8b0}
#studio .req{background:var(--card);border:1px solid var(--line);border-radius:9px;padding:8px 10px;margin:6px 0;display:grid;gap:4px}
#studio .req .meta{font:11px system-ui,sans-serif;color:var(--dim);letter-spacing:.04em}#studio .req .txt{white-space:pre-wrap;overflow-wrap:anywhere}
#studio .chip{display:inline-block;font:700 10px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:2px 7px;border-radius:999px;background:#2e2852;color:var(--dim)}#studio .chip.open{background:#5a3a18;color:#ffd890}#studio .chip.done{background:#1e4a30;color:#a8f0c0}
#studio .ask{background:#221b40;border:1px solid var(--gold);border-radius:10px;padding:10px;margin-top:12px}#studio .ask h3{margin-top:0}
#sstage{position:fixed;left:0;top:0;bottom:0;right:min(380px,44vw);z-index:40;touch-action:none;cursor:grab}
#spins{position:fixed;inset:0;pointer-events:none;z-index:45}#spins .pin{position:absolute;width:16px;height:16px;margin:-16px 0 0 -8px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.5)}
#spins .lab{position:absolute;transform:translate(10px,-24px);font:600 11px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000;white-space:nowrap;max-width:220px;overflow:hidden;text-overflow:ellipsis}
#splay{position:fixed;left:max(12px,env(safe-area-inset-left,0px));top:max(12px,env(safe-area-inset-top,0px));z-index:60;background:rgba(16,13,32,.92);color:#f4ecdc;border:1px solid #e8c070;border-radius:10px;padding:10px 12px;font:13px system-ui,sans-serif;display:grid;gap:6px;max-width:min(360px,90vw)}
#splay button{background:#1f1a38;color:#f4ecdc;border:1px solid #3e3466;border-radius:7px;padding:6px 9px;cursor:pointer}#splay .row{display:flex;flex-wrap:wrap;gap:4px}
@media (max-width:760px){#studio{left:0;right:0;top:auto;width:auto;height:54vh;border-left:0;border-top:1px solid #3e3466;padding-left:max(12px,env(safe-area-inset-left,0px));padding-right:max(12px,env(safe-area-inset-right,0px))}#sstage{right:0;bottom:54vh}}
@media (prefers-reduced-motion:reduce){#studio *{transition:none!important}}`;
  document.head.appendChild(css);
  const btn = (label, on, fn, title) => { const b = $('button', on ? 'on' : '', label); b.type = 'button'; b.onclick = fn; if (title) b.title = title; return b; };
  const h3 = t => $('h3', null, t);
  const slider = (label, v, min, max, step, onIn, changedNow) => { const r = $('div', 'sl' + (changedNow ? ' ch' : '')), l = $('label', null, label), i = $('input'), o = $('output', null, (+v).toFixed(2)); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = v; i.setAttribute('aria-label', label);
    i.oninput = () => { o.textContent = (+i.value).toFixed(2); r.classList.add('ch'); onIn(+i.value); }; r.append(l, i, o); return r; };
  const color = (label, v, onIn, changedNow) => { const r = $('div', 'sl' + (changedNow ? ' ch' : '')), l = $('label', null, label), i = $('input'), o = $('output', null, ''); i.type = 'color'; i.value = v; i.setAttribute('aria-label', label); i.oninput = () => { r.classList.add('ch'); onIn(i.value); }; r.append(l, i, o); return r; };
  // a request box: what to ask Claude, with what this tab knows attached
  function askBox(title, hint, kind, target, data) {
    const box = $('div', 'ask'); box.append(h3(title)); const ta = $('textarea'); ta.id = 'ask-' + kind; ta.placeholder = hint; box.append(ta);
    const row = $('div', 'row'), note = $('div', 'note'); row.append(btn('Send to Claude', false, async () => { const text = ta.value.trim(); if (!text) { note.textContent = 'Write what you want changed first.'; return; }
      const d = typeof data === 'function' ? data() : data; const res = await add('requests', { kind, target, targetName: NAME(target), text, data: d || {} }); ta.value = '';
      note.textContent = res === 'sent' ? 'Sent. Tell Claude "check the studio" and it will read it.' : 'Kept in this browser (the shared store is not available here). Copy it from REQUESTS.'; note.className = 'note ok'; }));
    box.append(row, note); return box; }
  function render() {
    el.innerHTML = ''; el.append($('h1', null, 'STARHAVEN STUDIO'), $('div', 'sub', 'The game\'s own cast, moves and places. Change, look, and ask.'));
    const tabs = $('div', 'tabs'); for (const [t, n] of [['cast', 'CAST'], ['anim', 'ANIMATE'], ['maps', 'MAPS'], ['reqs', 'REQUESTS']]) tabs.append(btn(n, tab === t, () => setTab(t))); el.append(tabs);
    if (tab === 'cast') renderCast(); else if (tab === 'anim') renderAnim(); else if (tab === 'maps') renderMaps(); else renderReqs();
  }
  function setTab(t) { if (St.playing) stopPlay(); tab = t; if (t === 'maps') { S.gfx.setHour('morning'); goArea(area); } else { S.gfx.camera.up.set(0, 1, 0); S.gfx.setHour('dusk'); if (t === 'cast') show(sel); if (t === 'anim') aShow(); }
    if (t !== 'cast') stageOff(); if (t !== 'anim' && aFig) { S.gfx.scene.remove(aFig.group); aFig = null; } render(); }
  function renderCast() {
    const groups = {}; for (const c of cast()) (groups[c[1]] = groups[c[1]] || []).push(c);
    for (const g of ['People', 'Animals', 'Enemies']) { el.append(h3(g + ' · ' + groups[g].length)); const gr = $('div', 'grid'); for (const c of groups[g]) gr.append(btn(c[2], c[0] === sel, () => { show(c[0]); })); el.append(gr); }
    el.append(h3('Turntable')); const tr = $('div', 'row'); tr.append(btn('spin', spin, () => { spin = !spin; render(); })); for (const [n, a] of [['front', 0], ['¾', 0.75], ['side', 1.57], ['back', 3.14]]) tr.append(btn(n, false, () => { spin = false; ang = a; }));
    if (fig) tr.append(btn('face', focus === 'face', () => { focus = focus === 'face' ? 'body' : 'face'; zoom = focus === 'face' ? 1.0 : 3.2; render(); })); el.append(tr);
    const name = (cast().find(q => q[0] === sel) || [])[2] || sel;
    el.append(h3('Sliders · ' + name));
    if (fig) { const L = Object.assign({}, S.rig.LOOKS[sel], S.rig.saved ? S.rig.saved(sel) : {}, over);
      for (const k of Object.keys(L)) { const v = L[k], base0 = S.rig.LOOKS[sel][k], ch = over[k] !== undefined;
        if (typeof v === 'number') { const lo = base0 > 0 ? +(base0 * 0.5).toFixed(2) : -1, hi = base0 > 0 ? +(base0 * 1.6).toFixed(2) : 1.5; el.append(slider(k, v, Math.min(lo, v), Math.max(hi, v), 0.01, x => { over[k] = x; rebuild(); }, ch)); }
        else if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) el.append(color(k, v, x => { over[k] = x; rebuild(); }, ch));
        else if (typeof v === 'boolean') { const r = $('div', 'sl' + (ch ? ' ch' : '')), l = $('label', null, k), i = $('input'); i.type = 'checkbox'; i.checked = v; i.onchange = () => { over[k] = i.checked; r.classList.add('ch'); rebuild(); }; r.append(l, i, $('output')); el.append(r); } } }
    else { el.append(slider('size', scale, 0.3, 3, 0.01, x => { scale = x; overs[sel] = Object.assign(overs[sel] || {}, { __scale: x }); if (obj) obj.scale.setScalar(obj.userData.baseScale * x); }, scale !== 1));
      mats.forEach((m, i) => el.append(color('colour ' + (i + 1), '#' + m.color.getHexString(), x => { m.color.set(x); matCols[sel][i] = x; }, !!matCols[sel][i]))); }
    const r = $('div', 'row'); r.style.marginTop = '8px'; r.append(btn('reset ' + name, false, () => { overs[sel] = {}; if (matCols[sel]) { mats.forEach(m => m.userData.orig && m.color.set(m.userData.orig)); matCols[sel] = {}; } show(sel); })); el.append(r);
    el.append(askBox('Ask Claude about ' + name, 'What should change about ' + name + '? The sliders you moved are sent with it.', 'character', sel, () => ({ changes: Object.assign({}, overs[sel] || {}), colours: Object.assign({}, matCols[sel] || {}), colourNames: mats.map(m => m.userData.orig) })));
  }
  function renderAnim() {
    el.append(h3('Who')); const ws = $('select'); ws.id = 'anim-who'; for (const id of Object.keys(S.rig.LOOKS)) { const o = $('option', null, NAME(id)); o.value = id; if (id === who) o.selected = true; ws.append(o); } ws.onchange = () => { who = ws.value; aShow(); }; el.append(ws);
    el.append(h3('Move')); const g = $('div', 'grid'); for (const [id, n] of MOVES) g.append(btn(n, id === move, () => { move = id; u = 0; path = 0; render(); })); el.append(g);
    el.append(h3('Playback')); const pr = $('div', 'row'); pr.append(btn(playing ? 'pause' : 'play', playing, () => { playing = !playing; render(); }), btn('step', false, () => { playing = false; u = (u + 1 / 30) % 1; render(); }), btn('restart', false, () => { u = 0; path = 0; })); el.append(pr);
    el.append(slider('speed', speed, 0.05, 2, 0.05, x => { speed = x; }));
    const sc = slider('moment', u, 0, 0.999, 0.001, x => { playing = false; u = x; }); sc.id = 'anim-scrub'; el.append(sc);
    el.append(h3('Camera')); const cr = $('div', 'row'); for (const [n, a] of [['front', 0], ['¾', 0.6], ['side', 1.57], ['back', 3.14], ['other side', -1.57]]) cr.append(btn(n, camName === n, () => { camName = n; camAng = a; render(); })); cr.append(btn('close', zoom < 2, () => { zoom = zoom < 2 ? 3.6 : 1.6; render(); })); el.append(cr);
    el.append(h3('Play it yourself')); const pl = $('div', 'row'); pl.append(btn('PLAY as Wren in the Ring', false, startPlay)); el.append(pl, $('div', 'note', 'The real controls: move, cut, roll, parry, bow, paint. Spar with Garrick or Vesper, or loose a wolf.'));
    el.append(askBox('Ask Claude about this move', 'What looks wrong or could be better? e.g. "her back arm swings too far on cut 2" or "the run looks stiff from the side".', 'animation', who, () => ({ move, moveName: MOVES.find(q => q[0] === move)[1], moment: +u.toFixed(3), speed, camera: camName })));
  }
  function renderMaps() {
    el.append(h3('Place')); const g = $('div', 'grid'); for (const a of AREAS) g.append(btn(a[1], a[0] === area, () => { goArea(a[0]); })); el.append(g);
    el.append($('div', 'note', 'Drag to look around; wheel or pinch to zoom. Tap the map to drop a pin.'));
    if (pinDraft) { const box = $('div', 'ask'); box.append(h3('New pin at ' + Math.round(pinDraft.x) + ', ' + Math.round(pinDraft.z)));
      const ty = $('select'); ty.id = 'pin-type'; for (const [k, n] of PIN_TYPES) { const o = $('option', null, n); o.value = k; if (k === pinDraft.type) o.selected = true; ty.append(o); } ty.onchange = () => { pinDraft.type = ty.value; }; box.append(ty);
      const ta = $('textarea'); ta.id = 'pin-note'; ta.placeholder = 'What is here, or what it needs: "this corner is empty", "a wolf pack should start here", "the path should bend toward the shrine".'; ta.style.marginTop = '6px'; box.append(ta);
      const r = $('div', 'row'); r.style.marginTop = '6px'; r.append(btn('Save pin', false, async () => { const a = AREAS.find(q => q[0] === area); await add('pins', { area, areaName: a[1], x: +pinDraft.x.toFixed(1), z: +pinDraft.z.toFixed(1), type: pinDraft.type, note: ta.value.trim() }); pinDraft = null; render(); }), btn('cancel', false, () => { pinDraft = null; render(); })); box.append(r); el.append(box); }
    const here = rows.pins.filter(p => p.area === area); el.append(h3('Pins here · ' + here.length));
    for (const p of here) el.append(reqCard('pins', p, (PIN_TYPES.find(t => t[0] === p.type) || [, p.type])[1] + ' at ' + Math.round(p.x) + ', ' + Math.round(p.z), p.note || '(no note)'));
    el.append(askBox('Ask Claude about this place', 'What should change here? Pins on this map are sent with it.', 'map', area, () => ({ areaName: AREAS.find(q => q[0] === area)[1], pins: here.map(p => ({ type: p.type, x: p.x, z: p.z, note: p.note })) })));
  }
  function reqCard(coll, r, head, body) { const c = $('div', 'req'), top = $('div', 'meta'); const chip = $('span', 'chip ' + (r.status || 'open'), r.status || 'open'); top.append(chip, document.createTextNode('  ' + head + ' · ' + new Date(r.at || 0).toLocaleString()));
    const t = $('div', 'txt', body); const row = $('div', 'row'); row.append(btn(r.status === 'done' ? 'reopen' : 'mark done', false, () => setStatus(coll, r, r.status === 'done' ? 'open' : 'done')), btn('delete', false, () => remove(coll, r))); c.append(top, t, row); return c; }
  function renderReqs() {
    el.append($('div', 'note' + (St.dbOn ? ' ok' : ''), St.dbOn ? 'Connected: what you send is saved where Claude reads it. When you want it done, tell Claude "check the studio".' : 'Not connected to the shared store here, so requests are kept in this browser. Use Copy all and paste it to Claude.'));
    const rq = rows.requests.slice().sort((a, b) => (b.at || 0) - (a.at || 0)), open = rq.filter(r => r.status !== 'done');
    el.append(h3('Requests · ' + open.length + ' open of ' + rq.length));
    for (const r of rq) { const d = r.data || {}; el.append(reqCard('requests', r, (r.kind === 'animation' ? 'Animation · ' + (r.targetName || r.target) + ' · ' + (d.moveName || '') + (d.moment != null ? ' @ ' + d.moment : '') : r.kind === 'map' ? 'Map · ' + (d.areaName || r.target) : 'Character · ' + (r.targetName || r.target)), r.text)); }
    const pp = rows.pins.slice().sort((a, b) => (b.at || 0) - (a.at || 0)); el.append(h3('Pins · ' + pp.length));
    for (const p of pp) el.append(reqCard('pins', p, (p.areaName || p.area) + ' · ' + ((PIN_TYPES.find(t => t[0] === p.type) || [, p.type])[1]) + ' at ' + Math.round(p.x) + ', ' + Math.round(p.z), p.note || '(no note)'));
    const r = $('div', 'row'); r.style.marginTop = '8px'; const note = $('div', 'note');
    r.append(btn('Copy all', false, () => { const txt = JSON.stringify({ requests: rq, pins: pp }, null, 1); try { navigator.clipboard.writeText(txt).then(() => { note.textContent = 'Copied.'; }, () => { note.textContent = 'Copy was refused here.'; }); } catch (e) { note.textContent = 'Copy was refused here.'; } }));
    el.append(r, note);
  }
  listeners.push(() => { if (tab === 'reqs' || tab === 'maps') render(); });

  // ---------------------------------------------------------------- play: the real Wren, the real controls, in the Ring
  const playBox = $('div'); playBox.id = 'splay';
  function startPlay() {
    const R = S.ring; R.build(); const p = A().player, X = R.RX; if (aFig) { S.gfx.scene.remove(aFig.group); aFig = null; }
    S.studioStart(); S.story.step = 'studio'; S.flags.armed = 1; S.flags.dressed = 1; S.flags.canPaint = 1; R.armed = false;
    p.fig.group.visible = true; p.hidden = false; p.pos.set(X, 0, -6); p.yaw = 0; p.control = true; p.state = 'free'; p.hp = S.T.hearts; p.ink = S.T.inkMax; S.gfx.camera.up.set(0, 1, 0); S.cam.mode = 'follow'; S.cam.snapBehind();
    for (const id of ['garrick', 'vesper']) { let n = A().npcs.find(q => q.id === id); if (!n) n = A().addNpc(id, id, X + (id === 'garrick' ? 3 : -3), 4, Math.PI); Object.assign(n, { hidden: false, fixed: true, talk: null }); n.pos.set(X + (id === 'garrick' ? 3 : -3), 0, 4); }
    St.playing = true; el.style.display = 'none'; stg.style.display = 'none'; const hud = document.getElementById('hud'); if (hud) hud.style.display = '';
    playBox.innerHTML = ''; playBox.append($('b', null, 'Playing as Wren'), $('div', null, 'The game\'s own controls: WASD or the stick to move, the buttons to cut, roll, parry, draw the bow and paint.'));
    const row = $('div', 'row'); row.append(btn('Spar: Garrick', false, () => { R.endSpar(); R.spar(2, 'garrick'); }), btn('Spar: Vesper', false, () => { R.endSpar(); R.spar(2, 'vesper'); }), btn('Loose a wolf', false, () => { A().addWolf(p.pos.x + 6, p.pos.z + 6, { hp: 3 }); A().wolves.forEach(w => { w.aggro = true; }); S.flags.wolvesAwake = 1; }), btn('Stop', false, stopPlay));
    playBox.append(row); document.body.append(playBox);
  }
  function stopPlay() {
    const R = S.ring; R.endSpar && R.endSpar(); for (const w of A().wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); }
    St.playing = false; playBox.remove(); el.style.display = ''; stg.style.display = ''; const hud = document.getElementById('hud'); if (hud) hud.style.display = 'none'; A().player.fig.group.visible = false; S.ui.boss && S.ui.boss(null);
    if (tab === 'anim') aShow(); render();
  }

  // ---------------------------------------------------------------- the stage: drag, zoom, tap
  let drag = null, pinch = null, moved = 0;
  stg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, a: ang, ca: camAng, c: mapC && { ...mapC } }; moved = 0; stg.setPointerCapture(e.pointerId); stg.style.cursor = 'grabbing'; });
  stg.addEventListener('pointermove', e => { if (!drag || pinch) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.hypot(dx, dy));
    if (tab === 'cast') { spin = false; ang = drag.a - dx * 0.01; } else if (tab === 'anim') camAng = drag.ca - dx * 0.01;
    else if (tab === 'maps' && drag.c) { const k = mapSize / stg.clientHeight; mapC.x = drag.c.x - dx * k; mapC.z = drag.c.z - dy * k; } });
  stg.addEventListener('pointerup', e => { stg.style.cursor = 'grab'; if (drag && moved < 6 && tab === 'maps') { const w = screenToWorld(e.clientX, e.clientY); pinDraft = { x: w.x, z: w.z, type: (pinDraft && pinDraft.type) || 'work' }; render(); setTimeout(() => { const n = document.getElementById('pin-note'); if (n) n.focus(); }, 30); } drag = null; });
  stg.addEventListener('wheel', e => { e.preventDefault(); const f = 1 + Math.sign(e.deltaY) * 0.12; if (tab === 'maps') mapSize = S.clamp(mapSize * f, 8, 600); else zoom = S.clamp(zoom * f, 0.6, 14); }, { passive: false });
  stg.addEventListener('touchmove', e => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) { const f = pinch / d; if (tab === 'maps') mapSize = S.clamp(mapSize * f, 8, 600); else zoom = S.clamp(zoom * f, 0.6, 14); } pinch = d; } }, { passive: true });
  stg.addEventListener('touchend', () => { pinch = null; });

  // ---------------------------------------------------------------- every frame
  St.frame = function (dt) {
    const c = S.gfx.camera;
    if (tab === 'cast') { if (spin) ang += dt * 0.4;
      if (fig) { const a = fig.anim; a.mode = 'idle'; a.speed = 0; fig.update(dt, a); }
      if (obj) { obj.position.y = base.y + Math.sin(S.now * 1.6) * 0.04; }
      const H = fig ? fig.H : (obj ? (obj.userData.h || 1.6) * scale : 1.6), t = (fig || obj) ? (fig ? fig.group : obj).position.clone() : base.clone();
      if (focus === 'face' && fig && fig.J.head) { const hp = V(0, 0, 0).setFromMatrixPosition(fig.J.head.matrixWorld); t.copy(hp); } else t.y += H * 0.5;
      c.position.set(t.x + Math.sin(ang) * zoom, t.y + (focus === 'face' && fig ? 0.03 : 0.35), t.z + Math.cos(ang) * zoom); c.lookAt(t); if (c.fov !== 40) { c.fov = 40; c.updateProjectionMatrix(); } }
    else if (tab === 'anim' && aFig) { pose(dt); const g = aFig.group, t = (move === 'walk' || move === 'run') ? V(base.x, base.y, base.z - 2.4) : g.position.clone(), d = (move === 'walk' || move === 'run') ? Math.max(zoom, 6.5) : zoom;
      t.y = base.y + aFig.H * (zoom < 2 ? 0.8 : 0.5); c.position.set(t.x + Math.sin(camAng) * d, t.y + 0.4, t.z + Math.cos(camAng) * d); c.lookAt(t); if (c.fov !== 40) { c.fov = 40; c.updateProjectionMatrix(); }
      const sc = document.querySelector('#anim-scrub input'), so = document.querySelector('#anim-scrub output'); if (sc && playing) { sc.value = u; if (so) so.textContent = u.toFixed(2); } }
    else if (tab === 'maps' && mapC) { mapCam(); if (S.gfx.scene.fog) { S.gfx.scene.fog.near = 4000; S.gfx.scene.fog.far = 6000; }
      let html = ''; for (const p of rows.pins.filter(q => q.area === area).concat(pinDraft ? [Object.assign({ draft: true, note: 'new pin' }, pinDraft)] : [])) { const s = worldToScreen(p.x, p.z); if (!s.on) continue; const col = (PIN_TYPES.find(t => t[0] === p.type) || [0, 0, '#ffffff'])[2];
        html += `<div class="pin" style="left:${s.x.toFixed(1)}px;top:${s.y.toFixed(1)}px;background:${col}${p.draft ? ';outline:2px dashed #fff' : ''}"></div><div class="lab" style="left:${s.x.toFixed(1)}px;top:${s.y.toFixed(1)}px">${esc(p.note || '')}</div>`; }
      if (pins.innerHTML !== html) pins.innerHTML = html; }
    if (tab !== 'maps' && pins.innerHTML) pins.innerHTML = '';
    if (S.tide && S.tide.tick && S.tide.built) S.tide.tick(dt);
  };
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[ch]);
  St.init = function () {
    S.ui.title(false); const hud = document.getElementById('hud'); if (hud) hud.style.display = 'none'; for (const idn of ['title', 'fade', 'loading']) { const d = document.getElementById(idn); if (d) d.classList.remove('on', 'show'); }
    document.body.classList.remove('titling'); document.body.append(stg, pins, el);
    if (S.gfx.post) S.gfx.post.dof = 0; const p = A().player; base = V(-14, 0, -6); base.y = S.world.height(base.x, base.z); p.fig.group.visible = false; for (const n of A().npcs) if (n.pos.distanceTo(base) < 8) n.fig.group.visible = false;
    S.gfx.setHour('dusk'); startStore(); show(sel); render(); St.on = true;
    const h = (location.hash || '').slice(1); if (['cast', 'anim', 'maps', 'reqs'].includes(h)) setTab(h);
  };
})(window.SH = window.SH || {});
