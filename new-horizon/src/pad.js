/*
  New Horizon: Xbox controller support for every page (the Gamepad API's standard mapping).
  Menus and overlays: D-pad or left stick moves a gold highlight between buttons and links, A presses, B goes back,
    LB/RB switch tabs where a page has them, the right stick scrolls long pages.
  In play: the left stick drives the page's own `stick` (the same one the touch joystick uses), the right stick turns the
    camera through the page's `look`, and buttons send the keys the page already understands, held for as long as the
    button is held. A page describes itself with window.NH_PADCFG = { stick, look, map, ui, mode }.
  Key hints on screen switch to controller buttons once a controller is used, and back when the keyboard is.
*/
(function () {
  'use strict';
  var B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, LS: 10, RS: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  var GLYPH = { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'LB', RB: 'RB', LT: 'LT', RT: 'RT', VIEW: 'View', MENU: 'Menu', LS: 'L3', RS: 'R3', UP: 'D-pad ↑', DOWN: 'D-pad ↓', LEFT: 'D-pad ←', RIGHT: 'D-pad →' };
  var prev = [], active = false, focusEl = null, repeatT = 0, lastDir = null, sent = {}, hintsOn = false;
  var DEAD = 0.2, lookHeld = 0;
  // rumble for pages that ask: NH_PAD.rumble(strong 0..1, weak 0..1, ms)
  window.NH_PAD = { rumble: function (strong, weak, ms) { if (!active) return; try { var gp = Array.prototype.filter.call(navigator.getGamepads ? navigator.getGamepads() : [], function (g) { return g && g.connected; })[0]; var va = gp && gp.vibrationActuator; if (va && va.playEffect) va.playEffect('dual-rumble', { duration: ms || 200, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak == null ? strong : weak) }); } catch (e) {} }, active: function () { return active; } };
  // remapped buttons (menu > Options > Controller buttons): { key: buttonName }, applied over the page's own map
  var KEYLABEL = { e: 'E', q: 'Q', f: 'F', c: 'C', ' ': 'Space', x: 'X', shift: 'Shift', z: 'Z', l: 'L', m: 'M' }, remapped = null;
  function cfg() {
    var c = window.NH_PADCFG || {}; if (remapped === c || !c.map) return c; remapped = c;
    var saved = {}; try { saved = JSON.parse(localStorage.getItem('nh.padmap') || '{}'); } catch (e) {}
    Object.keys(saved).forEach(function (k) { var btn = saved[k]; if (!B.hasOwnProperty(btn)) return; Object.keys(c.map).forEach(function (b2) { if (c.map[b2] === k) delete c.map[b2]; }); c.map[btn] = k; if (c.labels && KEYLABEL[k]) c.labels[KEYLABEL[k]] = btn === 'LS' ? 'L3' : btn === 'RS' ? 'R3' : btn === 'UP' ? 'D-pad ↑' : btn === 'DOWN' ? 'D-pad ↓' : btn === 'LEFT' ? 'D-pad ←' : btn === 'RIGHT' ? 'D-pad →' : btn === 'VIEW' ? 'View' : btn === 'MENU' ? 'Menu' : btn; });
    return c;
  }
  function dz(v) { return Math.abs(v) < DEAD ? 0 : (v - Math.sign(v) * DEAD) / (1 - DEAD); }
  function visible(el) { if (!el || el.hidden) return false; var r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; var cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false; for (var p = el.parentElement; p; p = p.parentElement) { if (p.hidden) return false; var c = getComputedStyle(p); if (c.display === 'none' || +c.opacity === 0) return false; } return true; }
  // ---- keys: a held button holds its key
  function key(type, k) {
    var map = { ' ': ['Space', ' '], escape: ['Escape', 'Escape'], shift: ['ShiftLeft', 'Shift'], tab: ['Tab', 'Tab'], arrowup: ['ArrowUp', 'ArrowUp'], arrowdown: ['ArrowDown', 'ArrowDown'], arrowleft: ['ArrowLeft', 'ArrowLeft'], arrowright: ['ArrowRight', 'ArrowRight'] };
    var m = map[k] || ['Key' + k.toUpperCase(), k];
    var ev = new KeyboardEvent(type, { key: m[1], code: m[0], bubbles: true, cancelable: true }); ev.fromPad = true;
    (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(ev);
  }
  function press(k) { if (sent[k]) return; sent[k] = true; key('keydown', k); }
  function release(k) { if (!sent[k]) return; sent[k] = false; key('keyup', k); }
  function releaseAll() { Object.keys(sent).forEach(release); }
  // ---- menus: spatial focus between visible buttons, links and inputs in the active layer
  function scope() { if (!window.NH_PADCFG) return document.body; var c = cfg(); var s = c.ui ? c.ui() : null; if (s === true) return document.body; return s || null; }
  function focusables(root) { return Array.prototype.filter.call(root.querySelectorAll('button, a[href], input, select, [tabindex]:not([tabindex="-1"]), .chap'), function (el) { return !el.disabled && visible(el) && !el.closest('[aria-hidden="true"]'); }); }
  function setFocus(el) {
    if (focusEl && focusEl !== el) focusEl.classList.remove('pad-focus');
    focusEl = el; if (!el) return; el.classList.add('pad-focus');
    try { el.focus({ preventScroll: true }); } catch (e) {}
    var r = el.getBoundingClientRect(); if (r.top < 40 || r.bottom > innerHeight - 40) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function move(dir, root) {
    var list = focusables(root); if (!list.length) return;
    if (!focusEl || list.indexOf(focusEl) < 0) { setFocus(list.filter(function (e) { return e.classList.contains('btn') && !e.classList.contains('ghost'); })[0] || list[0]); return; }
    if (focusEl.tagName === 'INPUT' && focusEl.type === 'range' && (dir === 'left' || dir === 'right')) { var st = +focusEl.step || ((+focusEl.max - +focusEl.min) / 20); focusEl.value = +focusEl.value + (dir === 'right' ? st : -st); focusEl.dispatchEvent(new Event('input', { bubbles: true })); focusEl.dispatchEvent(new Event('change', { bubbles: true })); return; }
    var a = focusEl.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0, best = null, bs = 1e9;
    list.forEach(function (el) { if (el === focusEl) return; var r = el.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, along = x * dx + y * dy, across = Math.abs(x * dy - y * dx); if (along <= 4) return; var sc = along + across * 2.2; if (sc < bs) { bs = sc; best = el; } });
    if (!best) { var i = list.indexOf(focusEl); best = list[(i + (dx + dy > 0 ? 1 : -1) + list.length) % list.length]; }
    setFocus(best);
  }
  function activate() { if (!focusEl) return; if (focusEl.tagName === 'INPUT' && (focusEl.type === 'checkbox' || focusEl.type === 'radio')) { focusEl.click(); return; } focusEl.click(); }
  // Xbox button icons: coloured face buttons, bumpers and triggers as rounded tabs, the D-pad and sticks as small glyphs
  function icons(label) {
    return String(label).replace(/D-pad ([↑↓←→])|Left stick|Right stick|\b(A|B|X|Y|LB|RB|LT|RT|L3|R3|View|Menu)\b/g, function (m, arrow, b) {
      if (arrow) return '<span class="xb xb-dp">' + arrow + '</span>';
      if (m === 'Left stick') return '<span class="xb xb-st">L</span>'; if (m === 'Right stick') return '<span class="xb xb-st">R</span>';
      var cls = { A: 'a', B: 'b', X: 'x', Y: 'y' }[b] ? 'xb xb-face xb-' + b.toLowerCase() : (/^(L|R)(B|T)$/.test(b) ? 'xb xb-sh' : b === 'L3' || b === 'R3' ? 'xb xb-st' : 'xb xb-sys');
      return '<span class="' + cls + '">' + (b === 'View' ? '⧉' : b === 'Menu' ? '≡' : b === 'L3' ? 'L' : b === 'R3' ? 'R' : b) + '</span>';
    });
  }
  // ---- on-screen hints: keyboard letters become controller buttons while the controller is in use
  function hints(on) {
    if (on === hintsOn) return; hintsOn = on; document.body.classList.toggle('pad', on);
    var lab = (cfg().labels) || {};
    Array.prototype.forEach.call(document.querySelectorAll('kbd, .k b, #prompt b, .keys b, dt'), function (el) {
      if (on) { var t = el.textContent.trim(), g = lab[t] || lab[t.toUpperCase()]; if (!g) return; if (el.dataset.kb == null) el.dataset.kb = t; el.innerHTML = icons(g); }
      else if (el.dataset.kb != null) { el.textContent = el.dataset.kb; delete el.dataset.kb; }
    });
  }
  window.addEventListener('keydown', function (e) { if (!e.fromPad && hintsOn) hints(false); }, true);
  window.addEventListener('mousemove', function () { if (hintsOn && !active) hints(false); });
  new MutationObserver(function () { if (hintsOn) { hintsOn = false; hints(true); } }).observe(document.documentElement, { subtree: true, childList: true });
  // ---- the loop
  var last = performance.now();
  function tick(now) {
    requestAnimationFrame(tick); var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var pads = navigator.getGamepads ? navigator.getGamepads() : [], gp = null;
    for (var i = 0; i < pads.length; i++) if (pads[i] && pads[i].connected) { gp = pads[i]; break; }
    if (!gp) { if (active) { active = false; document.body.classList.remove('padui'); releaseAll(); var c0 = cfg(); if (c0.stick) { c0.stick.x = c0.stick.y = 0; } } return; }
    var btn = function (b) { var x = gp.buttons[b]; return !!x && (x.pressed || x.value > 0.5); }, down = function (b) { return btn(b) && !prev[b]; };
    var lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0), rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0), any = lx || ly || rx || ry;
    for (var b = 0; b < 16; b++) if (btn(b)) any = true;
    if (any && !active) { active = true; document.body.classList.add('padui'); }
    if (any) hints(true);
    var c = cfg(), root = scope();
    if (root) {
      // menu mode: let go of anything held in play, steer the highlight
      releaseAll(); if (c.stick) { c.stick.x = c.stick.y = 0; }
      var dir = btn(B.UP) || ly < -0.6 ? 'up' : btn(B.DOWN) || ly > 0.6 ? 'down' : btn(B.LEFT) || lx < -0.6 ? 'left' : btn(B.RIGHT) || lx > 0.6 ? 'right' : null;
      if (dir) { if (dir !== lastDir || repeatT <= 0) { move(dir, root); repeatT = dir === lastDir ? 0.12 : 0.38; } repeatT -= dt; } else repeatT = 0;
      lastDir = dir;
      if (!focusEl || !root.contains(focusEl) || !visible(focusEl)) { var f = focusables(root); if (f.length && (any || !focusEl)) setFocus(f.filter(function (e) { return e.classList.contains('btn') && !e.classList.contains('ghost'); })[0] || f[0]); }
      if (down(B.A)) activate();
      if (down(B.B)) { if (c.back) c.back(); else if (c.map && c.map.B_UI) { key('keydown', c.map.B_UI); key('keyup', c.map.B_UI); } }
      if (down(B.MENU) && c.map && c.map.MENU) { key('keydown', c.map.MENU); key('keyup', c.map.MENU); }
      if (c.tabs && (down(B.LB) || down(B.RB))) c.tabs(down(B.RB) ? 1 : -1);
      if (ry) window.scrollBy(0, ry * dt * 900);
    } else {
      if (focusEl) { focusEl.classList.remove('pad-focus'); focusEl = null; }
      if (c.stick) { c.stick.x = lx; c.stick.y = ly; }
      // look: a response curve (fine aim near the centre, fast at the edge) and a turn boost when the stick is held hard over
      if (c.look && (rx || ry)) { var mag = Math.hypot(rx, ry), cur = Math.pow(mag, 1.7) / (mag || 1); lookHeld = mag > 0.92 ? Math.min(0.6, lookHeld + dt) : 0; var boost = 1 + lookHeld * 1.4; c.look(rx * cur * dt * 640 * boost, ry * cur * dt * 470); } else lookHeld = 0;
      var map = c.map || {};
      Object.keys(B).forEach(function (name) { var k = map[name]; if (!k || name === 'B_UI') return; var ks = typeof k === 'function' ? k() : k; if (!ks) return; if (btn(B[name])) press(ks); else release(ks); });
    }
    for (var j = 0; j < 16; j++) prev[j] = btn(j);
  }
  requestAnimationFrame(tick);
  window.addEventListener('gamepadconnected', function () { var t = document.createElement('div'); t.className = 'pad-toast'; t.textContent = 'Controller connected'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); });
  var st = document.createElement('style');
  st.textContent = '.xb{display:inline-flex;align-items:center;justify-content:center;min-width:1.45em;height:1.45em;padding:0 .3em;margin:0 .1em;font:700 .78em/1 system-ui,sans-serif;color:#fff;border-radius:999px;vertical-align:-.25em;box-shadow:inset 0 -2px 0 rgba(0,0,0,.35),0 1px 2px rgba(0,0,0,.4)}.xb-face{width:1.45em;padding:0}.xb-a{background:#3FA535}.xb-b{background:#D8392B}.xb-x{background:#2F6FD1}.xb-y{background:#E5B11E;color:#2A1E00}.xb-sh{background:#3A3E46;border-radius:.45em;min-width:2.1em;font-size:.68em}.xb-sys{background:#3A3E46;font-size:.85em}.xb-dp{background:#3A3E46;border-radius:.3em}.xb-st{background:radial-gradient(circle at 50% 40%,#5A5F68,#2A2D33);border:1px solid #777}.pad-focus{outline:3px solid #E8C060!important;outline-offset:3px!important;box-shadow:0 0 0 6px rgba(232,192,96,.25)!important}.pad-toast{position:fixed;left:50%;top:18px;transform:translateX(-50%);background:rgba(10,14,22,.92);color:#E8D7A8;border:1px solid #C79A3E;padding:8px 16px;font:14px Georgia,serif;letter-spacing:.06em;z-index:99;border-radius:2px}';
  document.head.appendChild(st);
  window.NH_PAD.B = B; window.NH_PAD.GLYPH = GLYPH; window.NH_PAD.visible = visible;
})();
