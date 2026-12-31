/* UI: words and buttons over the picture. Owner: interface designer.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     ui.layer(name)       an element to draw in. From the back: 'world' (labels pinned to things) 'hud' 'touch' 'talk' 'minute' 'sheet' (the coat) 'menu' 'note'
     ui.note(text, seconds, kind)      one short line at the top. kind 'bad' stays until something is pressed
     ui.menu({ title, items: [{ label, value, run(), turn(dir) }], close })   a list that works with pad, keys, mouse and touch
     ui.pin(element, x, y, z)          keep an element over a place in the street; it hides when that is behind you
     ui.hide(on)          for pictures
     ui.u                 the size of ordinary text in pixels, from what is in the player's hand and the size of the window, times settings.text.
                          Never under 26 on a television with a pad, 18 at a desk, 16 on a phone at the smallest step. Size everything in em
     ui.state()           what is on screen, as words. Works in Node: the menu and note are plain data first and drawn second
   Reads talk.now, talk.picking, minute.near, minute.progress, act.best. It never changes the game except by calling answer(), next(), menu runs and input.touch().
   All English comes from content/lines (data.line('id')) or from content. No marker, no arrow, no objective: the player may ask Nell.
   It must never say or show that an answer is right.
   Saves nothing. Emits nothing; listens for ui.close.
   TODAY: plain boxes. The waybill is still to come. */
export function install(game) {
  const { bus, input, settings, data } = game, L = data.line, head = game.headless; let menu = null, note = null, noteT = 0, u = 18, dev = '';
  const U = {
    get u() { return u; }, layer: () => null, pin() {}, hide() {}, state: () => ({ menu: menu && { title: menu.title, at: menu.i, items: menu.items.map(i => i.label + (i.value ? ': ' + i.value() : '')) }, note }),
    note(text, secs = 4, kind = '') { note = text; noteT = kind === 'bad' ? 1e9 : secs; draw(); }, menu(m) { menu = m ? { i: 0, ...m } : null; draw(); },
    fixed(dt) {
      if (note && (noteT -= dt) <= 0) { note = null; draw(); } if (note && noteT > 1e8 && input.idle === 0 && (noteT -= 0) && !menu && game.mode.is('street') && input.take('ok')) { note = null; draw(); }
      if (menu) { const m = menu, it = m.items[m.i]; if (input.navY) { m.i = (m.i + input.navY + m.items.length) % m.items.length; draw(); } else if (input.navX && it.turn) { it.turn(input.navX); draw(); } if (input.take('ok')) { if (it.run) it.run(); else if (it.turn) it.turn(1); draw(); } else if (input.take('back')) close(); }
      if (game.mode.is('street') && input.take('coat')) coat();
    }, reset() { menu = null; note = null; draw(); }
  };
  let draw = () => {}; const close = () => { const m = menu; if (!m) return; menu = null; if (m.close) m.close(); draw(); }; bus.on('ui.close', close);
  const pick = (key, list, names) => ({ label: L(key), value: () => names[list.indexOf(settings.get(key === 'look' ? 'mouse' : key))] ?? String(settings.get(key)), turn: d => { const i = list.indexOf(settings.get(key)); settings.set(key, list[(i + d + list.length) % list.length]); } });
  const pauseMenu = () => U.menu({ title: L('pause'), close: () => game.flow.pause(false), items: [
    { label: L('resume'), run: close }, { label: L('again'), run: () => { const d = game.saves.latest(); game.flow.pause(false); if (d) game.flow.dip(() => game.flow.load(d)); } }, { label: L('restart'), run: () => { game.flow.pause(false); game.flow.dip(() => game.flow.goto('start')); } },
    pick('text', [1, 1.25, 1.5, 2], ['100%', '125%', '150%', '200%']), pick('holds', ['hold', 'tap'], [L('holds_hold'), L('holds_tap')]), { label: L('sound'), value: () => Math.round(settings.get('master') * 100) + '%', turn: d => settings.set('master', Math.max(0, Math.min(1, Math.round((settings.get('master') + d * 0.1) * 10) / 10))) },
    { label: L('look'), value: () => settings.get('mouse').toFixed(1), turn: d => { const v = Math.max(0.3, Math.min(3, settings.get('mouse') + d * 0.1)); settings.set('mouse', v); settings.set('pad', v); } }, { label: L('invert'), value: () => L(settings.get('invertY') ? 'invert_yes' : 'invert_no'), turn: () => settings.set('invertY', !settings.get('invertY')) },
    { label: L('picture'), value: () => L('picture_' + settings.get('tier')), turn: d => { const T = ['auto', 'phone', 'standard', 'high'], t = T[(T.indexOf(settings.get('tier')) + d + 4) % 4]; settings.set('tier', t); if (t !== 'auto') game.quality.set(t); } },
    { label: L('copy'), run: () => { const c = game.saves.code('code'); try { navigator.clipboard.writeText(c).then(() => U.note(L('copied')), () => U.note(c, 1, 'bad')); } catch (e) { U.note(c, 1, 'bad'); } } }
  ] });
  const coat = () => { game.mode.push('menu'); U.menu({ title: '', close: () => game.mode.pop('menu'), items: game.store.cards().map(id => ({ label: data.card(id).name, value: () => data.card(id).line })).concat({ label: L('resume'), run: close }) }); };
  bus.on('flow.pause', on => { if (on) pauseMenu(); else if (menu) { menu = null; draw(); } }); bus.on('save.failed', r => U.note(L('save_' + r.why), 1, 'bad')); bus.on('flow.ask_nell', s => { if (s) U.note('Nell: ' + s.goal, 6); });
  if (head) return U;

  /* ---------- the page */
  const root = document.getElementById('scn'), el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.append(e); return e; }, lay = {}; for (const n of ['world', 'hud', 'touch', 'talk', 'minute', 'sheet', 'menu', 'note']) { lay[n] = el('div', 'lay l-' + n, root); }
  U.layer = n => lay[n]; U.hide = on => root.classList.toggle('noui', on); const cap = (act, text) => { const k = input.label(act), s = document.createDocumentFragment(); if (k) { const e = el('span', 'key'); e.textContent = k; s.append(e); } s.append(text); return s; };
  function size() { const h = innerHeight, t = settings.get('text'), d = input.device; dev = d; u = (d === 'touch' ? 17.3 : d === 'pad' ? Math.max(19.4, h * 0.026) : Math.max(19.4, h * 0.0205)) * t; root.style.setProperty('--u', u.toFixed(1) + 'px'); draw(); } bus.on('input.device', size); bus.on('settings.change', size); addEventListener('resize', size);
  const pins = []; U.pin = (e, x, y, z) => { const p = pins.find(q => q.e === e); if (p) { p.x = x; p.y = y; p.z = z; } else pins.push({ e, x, y, z }); };
  const lab = el('div', 'lab hid', lay.world), bar = el('div', 'bar hid', lay.minute), fill = el('i', '', bar), hint = el('div', 'col hid', lay.minute), noteEl = el('div', 'note hid', lay.note), menuEl = el('div', 'menu hid', lay.menu), col = el('div', 'col hid', lay.talk);
  bus.on('act.focus', b => { lab.classList.toggle('hid', !b); if (b) lab.replaceChildren(cap('use', `${b.verb || ''} ${b.label || ''}`.trim())); });
  function said(who, text) { col.replaceChildren(); const s = el('div', 'said', col); el('div', 'who', s, who ? data.cast(who).name : ''); el('div', '', s, text); return s; }
  bus.on('talk.line', l => { col.classList.toggle('hid', !l.say); if (l.say) { said(l.who, l.say).onclick = () => game.talk.next(); const n = el('button', 'ans', col); n.append(cap('ok', L('next'))); n.onclick = () => game.talk.next(); } }); bus.on('talk.end', () => col.classList.add('hid'));
  function answers() { const T = game.talk.now; if (!T || !T.choosing) return; col.classList.remove('hid'); [...col.querySelectorAll('.ans')].forEach(e => e.remove()); const P = game.talk.picking; if (P) P.cards.forEach((c, i) => { const b = el('button', 'ans' + (i === P.i ? ' on' : ''), col, data.card(c).name); b.onclick = () => game.talk.answer('show', c); }); else for (const v of T.options) { const b = el('button', 'ans', col); b.append(cap(v, L(v))); b.onclick = () => { if (v === 'show') game.talk.picking = { i: 0, cards: game.store.cards() }; else game.talk.answer(v); answers(); }; } } bus.on('talk.choose', answers);
  bus.on('flow.say', (w, t) => { col.classList.remove('hid'); said(w, t); }); bus.on('flow.beat_end', () => col.classList.add('hid')); bus.on('layer', l => hint.classList.toggle('hid', l !== 'minute')); bus.on('minute.entered', () => U.note(L('entered'), 3));
  draw = () => {
    noteEl.classList.toggle('hid', !note); noteEl.textContent = note || ''; noteEl.onclick = () => { note = null; draw(); }; menuEl.classList.toggle('hid', !menu); if (menu) { menuEl.replaceChildren(); el('h2', '', menuEl, menu.title); menu.items.forEach((it, i) => { const b = el('button', 'ans' + (i === menu.i ? ' on' : ''), menuEl, it.label + (it.value ? ': ' + it.value() : '')); b.onclick = () => { menu.i = i; if (it.run) it.run(); else if (it.turn) it.turn(1); draw(); }; if (i === menu.i) b.scrollIntoView({ block: 'nearest' }); }); }
    touch.classList.toggle('hid', input.device !== 'touch' || !!menu);
  };
  /* thumbs: the left half of the glass is a stick that appears where you touch, the right half looks, and a few buttons act */
  const touch = lay.touch, st = el('div', 'stick hid', touch), nub = el('i', '', st); const ids = { move: null, look: null }; let ox = 0, oy = 0, lx = 0, ly = 0;
  for (const [a, t, r, b] of [['use', 'Use', 24, 92], ['hit', 'Hit', 100, 26], ['attend', 'Look', 104, 118], ['step', 'Aside', 24, 170], ['power', 'Show', 180, 40]]) { const e = el('button', '', touch, t); e.style.right = r + 'px'; e.style.bottom = b + 'px'; e.onpointerdown = ev => { ev.preventDefault(); input.touch(a, true); bus.emit('input.gesture'); }; e.onpointerup = e.onpointercancel = e.onpointerleave = () => input.touch(a, false); } { const e = el('button', '', touch, 'II'); e.style.cssText = 'right:16px;top:16px;width:46px;height:46px'; e.onclick = () => game.flow.pause(true); }
  addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || e.target !== game.render.canvas) return; if (e.clientX < innerWidth * 0.45 && ids.move === null) { ids.move = e.pointerId; ox = e.clientX; oy = e.clientY; st.style.left = ox + 'px'; st.style.top = oy + 'px'; st.classList.remove('hid'); } else if (ids.look === null) { ids.look = e.pointerId; lx = e.clientX; ly = e.clientY; } });
  addEventListener('pointermove', e => { if (e.pointerId === ids.move) { let x = (e.clientX - ox) / 50, y = (e.clientY - oy) / 50; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } nub.style.transform = `translate(${x * 32}px, ${y * 32}px)`; input.touchStick(l < 0.12 ? 0 : x, l < 0.12 ? 0 : -y); } else if (e.pointerId === ids.look) { input.touchLook(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; } });
  const up = e => { if (e.pointerId === ids.move) { ids.move = null; input.touchStick(0, 0); st.classList.add('hid'); nub.style.transform = ''; } if (e.pointerId === ids.look) ids.look = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  let shown = '', pickI = -1; const proj = { x: 0, y: 0 };
  function project(x, y, z) { const m = game.cam.three.matrixWorldInverse.elements, p = game.cam.three.projectionMatrix.elements, vx = m[0] * x + m[4] * y + m[8] * z + m[12], vy = m[1] * x + m[5] * y + m[9] * z + m[13], vz = m[2] * x + m[6] * y + m[10] * z + m[14]; if (vz > -0.1) return false; proj.x = (vx * p[0] / -vz * 0.5 + 0.5) * root.clientWidth; proj.y = (0.5 - vy * p[5] / -vz * 0.5) * root.clientHeight; return true; }
  U.frame = () => {
    if (dev !== input.device) size(); const b = game.act.best; if (b) { const q = game.act.pos(b); if (project(q.x, (q.y || 0) + 1.95, q.z)) lab.style.transform = `translate(${proj.x | 0}px, ${proj.y | 0}px) translate(-50%, -100%)`; }
    for (let i = 0; i < pins.length; i++) { const p = pins[i]; if (project(p.x, p.y, p.z)) { p.e.style.transform = `translate(${proj.x | 0}px, ${proj.y | 0}px)`; p.e.style.visibility = ''; } else p.e.style.visibility = 'hidden'; }
    const P = game.talk.picking; if ((P ? P.i : -1) !== pickI) { pickI = P ? P.i : -1; answers(); }
    if (game.layers.now === 'minute') { const M = game.minute, k = M.progress || 0; bar.classList.toggle('hid', k <= 0); if (k > 0) fill.style.width = k * 100 + '%'; const s = (M.near || '') + (M.near && M.model.isOn(M.near)) + input.device; if (s !== shown) { shown = s; hint.replaceChildren(); const line = (a, id) => { const e = el('div', 'hint', hint); e.append(cap(a, L(id))); }; if (M.near) { const l = M.model.def.lights.find(q => q.id === M.near); el('div', 'said', hint, l.say); line('eyes', 'eyes'); line('putout', M.model.isOn(M.near) ? 'putout' : 'undo'); } line('name', 'name'); line('setdown', 'setdown'); line('leave', 'leave'); } } else if (!bar.classList.contains('hid')) bar.classList.add('hid');
  };
  size(); return U;
}
