'use strict';
// Starhaven (3D): the character builder. The same page as the game, opened as builder.html (or with ?builder): no
// story, just one of the cast on a turntable, built by the game's own rig, so what you see here is always what the
// game draws. Pick who, play a move (idle, walk, run, a cut, the bow, a roll, a line of speech, a turn), change an
// expression, turn and zoom the camera; edit the look (colours, sizes, what they wear) and SAVE TO GAME, which keeps
// the changes in this browser for the game to use, or copy them out as a line for R.LOOKS.
(function (S) {
  const B = S.builder = {};
  B.wanted = () => !!window.SH_BUILDER || new URLSearchParams(location.search).has('builder');
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  let fig = null, id = 'wren', over = {}, mode = 'idle', k = 0, combo = 0, t = 0, ang = 0.3, zoom = 2.6, focus = 'body', path = 0, rollI = 0, expr = 'calm', spin = false, base = null, line = 'Moon, see who I found!';
  const MODES = ['idle', 'walk', 'run', 'cut', 'bow', 'roll', 'talk', 'turn'];
  function stage() { const p = S.actors.player; base = p.pos.clone(); p.fig.group.visible = false; for (const n of S.actors.npcs) if (n.pos.distanceTo(base) < 6) n.fig.group.visible = false; }
  function rebuild() {
    if (fig) { S.gfx.scene.remove(fig.group); }
    fig = B.fig = S.rig.build(id, over); fig.group.position.copy(base); S.gfx.scene.add(fig.group); fig.isPlayer = id === 'wren'; path = 0; k = 0;
    panel();
  }
  // ---- the panel
  const el = document.createElement('div'); el.id = 'builder';
  const css = document.createElement('style'); css.textContent = `#builder{position:fixed;right:0;top:0;bottom:0;width:min(330px,46vw);overflow:auto;background:rgba(14,12,28,.86);color:#f4ecdc;font:13px/1.35 system-ui,sans-serif;padding:10px 12px;z-index:50;box-sizing:border-box}
#builder h2{font-size:15px;margin:2px 0 8px;letter-spacing:.06em}#builder h3{font-size:12px;margin:12px 0 4px;color:#e8c070;letter-spacing:.08em;text-transform:uppercase}
#builder select,#builder input[type=text],#builder textarea{width:100%;box-sizing:border-box;background:#221d3a;color:#f4ecdc;border:1px solid #4a3f6a;border-radius:6px;padding:5px}
#builder .row{display:flex;flex-wrap:wrap;gap:4px}#builder button{background:#2f2852;color:#f4ecdc;border:1px solid #5a4d86;border-radius:6px;padding:5px 8px;font:inherit;cursor:pointer;min-height:30px}
#builder button.on{background:#e8c070;color:#1a1530;border-color:#e8c070}#builder .kv{display:grid;grid-template-columns:1fr auto;gap:3px 8px;align-items:center}
#builder .kv label{opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#builder input[type=color]{width:46px;height:24px;border:0;background:none;padding:0}
#builder input[type=number]{width:70px;background:#221d3a;color:#f4ecdc;border:1px solid #4a3f6a;border-radius:6px;padding:3px}#builder textarea{height:76px;font:11px monospace}
#builder .note{opacity:.7;font-size:11px;margin-top:4px}#bstage{position:fixed;left:0;top:0;right:min(330px,46vw);bottom:0;z-index:40;touch-action:none}`;
  document.head.appendChild(css);
  function btn(label, on, fn) { const b = document.createElement('button'); b.textContent = label; if (on) b.classList.add('on'); b.onclick = fn; return b; }
  function panel() {
    const L = Object.assign({}, S.rig.LOOKS[id], over); el.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = 'STARHAVEN · CHARACTER BUILDER'; el.appendChild(h);
    const sel = document.createElement('select'); for (const n of Object.keys(S.rig.LOOKS)) { const o = document.createElement('option'); o.value = n; o.textContent = (S.ui && S.ui.NAMES && S.ui.NAMES[n]) || n; if (n === id) o.selected = true; sel.appendChild(o); }
    sel.onchange = () => { id = sel.value; over = loadOver()[id] || {}; rebuild(); }; el.appendChild(sel);
    const sec = (title) => { const s = document.createElement('h3'); s.textContent = title; el.appendChild(s); const r = document.createElement('div'); r.className = 'row'; el.appendChild(r); return r; };
    let r = sec('Move'); for (const m of MODES) r.appendChild(btn(m, m === mode, () => { mode = m; k = 0; path = 0; if (m === 'talk') say(); panel(); }));
    r = sec('Expression'); const es = document.createElement('select'); for (const n of Object.keys(S.rig.EXPR)) { const o = document.createElement('option'); o.value = n; o.textContent = n; if (n === expr) o.selected = true; es.appendChild(o); } es.onchange = () => { expr = es.value; }; r.appendChild(es);
    r = sec('Line to speak'); const li = document.createElement('input'); li.type = 'text'; li.value = line; li.onchange = () => { line = li.value; mode = 'talk'; say(); panel(); }; r.appendChild(li);
    r = sec('Camera'); for (const [n, a] of [['front', 0], ['¾', 0.75], ['side', 1.57], ['back', 3.14]]) r.appendChild(btn(n, false, () => { ang = a; }));
    r.appendChild(btn('face', focus === 'face', () => { focus = focus === 'face' ? 'body' : 'face'; zoom = focus === 'face' ? 0.9 : 2.6; panel(); })); r.appendChild(btn('spin', spin, () => { spin = !spin; panel(); }));
    // the look: every colour, number and switch the rig reads for this one
    sec('Look');
    const kv = document.createElement('div'); kv.className = 'kv'; el.appendChild(kv);
    for (const key of Object.keys(L)) {
      const v = L[key], lab = document.createElement('label'); lab.textContent = key + (over[key] !== undefined ? ' •' : ''); let inp;
      if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) { inp = document.createElement('input'); inp.type = 'color'; inp.value = v; inp.onchange = () => { over[key] = inp.value; rebuild(); }; }
      else if (typeof v === 'number') { inp = document.createElement('input'); inp.type = 'number'; inp.step = 0.01; inp.value = v; inp.onchange = () => { over[key] = +inp.value; rebuild(); }; }
      else if (typeof v === 'boolean') { inp = document.createElement('input'); inp.type = 'checkbox'; inp.checked = v; inp.onchange = () => { over[key] = inp.checked; rebuild(); }; }
      else continue;
      kv.appendChild(lab); kv.appendChild(inp);
    }
    r = sec('Export'); const ta = document.createElement('textarea'); ta.readOnly = true; ta.value = id + ': ' + JSON.stringify(Object.assign({}, S.rig.LOOKS[id], over)).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'") + ',';
    r.appendChild(btn('save to game', false, () => { const all = loadOver(); all[id] = over; try { localStorage.setItem('starhaven3d.looks', JSON.stringify(all)); } catch (e) {} note.textContent = 'Saved: the game in this browser now uses this look.'; }));
    r.appendChild(btn('copy line', false, () => { ta.select(); try { navigator.clipboard.writeText(ta.value); } catch (e) { document.execCommand('copy'); } note.textContent = 'Copied: paste it over this one in R.LOOKS (src/rig.js).'; }));
    r.appendChild(btn('reset', false, () => { over = {}; const all = loadOver(); delete all[id]; try { localStorage.setItem('starhaven3d.looks', JSON.stringify(all)); } catch (e) {} rebuild(); }));
    el.appendChild(ta); const note = document.createElement('div'); note.className = 'note'; note.textContent = 'Changes marked • differ from the game\'s own look.'; el.appendChild(note);
  }
  function loadOver() { try { return JSON.parse(localStorage.getItem('starhaven3d.looks') || '{}'); } catch (e) { return {}; } }
  function say() { if (!fig) return; fig.anim.say = { text: line, t: 0 }; t = 0; }
  // ---- turning the camera: drag to orbit, wheel or pinch to zoom
  const stg = document.createElement('div'); stg.id = 'bstage'; let drag = null, pinch = null;
  stg.addEventListener('pointerdown', e => { drag = { x: e.clientX, a: ang }; stg.setPointerCapture(e.pointerId); });
  stg.addEventListener('pointermove', e => { if (drag && !pinch) ang = drag.a - (e.clientX - drag.x) * 0.01; });
  stg.addEventListener('pointerup', () => { drag = null; });
  stg.addEventListener('wheel', e => { zoom = S.clamp(zoom * (1 + Math.sign(e.deltaY) * 0.1), 0.5, 8); e.preventDefault(); }, { passive: false });
  stg.addEventListener('touchmove', e => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) zoom = S.clamp(zoom * pinch / d, 0.5, 8); pinch = d; } }, { passive: true });
  stg.addEventListener('touchend', () => { pinch = null; });
  // ---- every frame: play the move, keep the camera on them
  B.frame = function (dt) {
    t += dt; S.now = (S.now || 0) + dt; const a = fig.anim, g = fig.group; a.mode = 'idle'; a.speed = 0; a.armed = false; a.storyExpr = expr; a.expr = expr; a.speaking = false;
    if (spin) ang += dt * 0.5;
    if (mode === 'walk' || mode === 'run') {   // round a circle, so the feet plant on real ground
      const sp = mode === 'run' ? S.T.run : S.T.walk, R = 2.2; path += dt * sp / R; a.speed = sp;
      g.position.set(base.x + Math.sin(path) * R - R * 0, base.y, base.z + Math.cos(path) * R - R); g.position.y = S.world.height ? S.world.height(g.position.x, g.position.z) : base.y; g.rotation.y = path + Math.PI / 2;
    } else { g.position.lerp(V(base.x, S.world.height ? S.world.height(base.x, base.z) : base.y, base.z), 1); if (mode !== 'turn') g.rotation.y = S.damp(g.rotation.y, 0, 6, dt); }
    if (mode === 'turn') g.rotation.y = Math.sin(t * 0.9) * 1.6;
    if (mode === 'cut') { k += dt / 0.45; if (k > 1.25) { k = 0; combo = (combo + 1) % 3; } a.mode = k <= 1 ? 'attack' : 'idle'; a.k = Math.min(1, k); a.combo = combo; a.armed = true; }
    if (mode === 'bow') { k += dt / 1.4; const d = Math.min(1, k); a.mode = k < 1.8 ? 'bow' : 'idle'; a.k = d; a.fullT = Math.max(0, k - 1) * 1.4; a.release = k >= 1.8 && k < 2.2 ? 1 - (k - 1.8) / 0.4 : 0; if (k > 2.6) k = 0; }
    if (mode === 'roll') { k += dt / 0.62; if (k > 1.5) { k = 0; rollI++; } a.mode = k <= 1 ? 'roll' : 'idle'; a.k = Math.min(1, k); a.style = ['roll', 'aerial', 'cart', 'flip'][rollI % 4]; }
    if (mode === 'talk') { a.speaking = !!a.say; if (!a.say && t > 3) say(); }
    fig.update(dt, a); if (S.rig.setBowDraw) S.rig.setBowDraw(fig, a.mode === 'bow' ? a.k : 0);
    // the camera
    const c = g.position.clone(), H = fig.H, J = fig.J;
    if (focus === 'face' && J.head) { const hp = V(0, 0, 0).setFromMatrixPosition(J.head.matrixWorld); hp.y += (J.headR || H * 0.08) * 0.6; c.copy(hp); } else c.y += H * 0.52;
    const yaw = (mode === 'walk' || mode === 'run' ? 0 : g.rotation.y) + ang, cam = S.gfx.camera;
    cam.position.set(c.x + Math.sin(yaw) * zoom, c.y + (focus === 'face' ? 0.02 : 0.2), c.z + Math.cos(yaw) * zoom); cam.lookAt(c); if (cam.fov !== 40) { cam.fov = 40; cam.updateProjectionMatrix(); }
  };
  B.init = function () {
    S.ui.title(false); const hud = document.getElementById('hud'); if (hud) hud.style.display = 'none';
    for (const idn of ['title', 'fade']) { const d = document.getElementById(idn); if (d) d.classList.remove('on', 'show'); }
    document.body.classList.remove('titling'); document.body.appendChild(stg); document.body.appendChild(el);
    if (S.post) S.gfx.post.dof = 0; stage(); over = loadOver()[id] || {}; rebuild(); B.on = true;
  };
})(window.SH = window.SH || {});
