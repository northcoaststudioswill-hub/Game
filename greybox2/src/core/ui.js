/* UI: the corner panel (title, stats, status, hints), toasts, the prompt line, menu buttons, touch pad buttons and
   sheets (full-screen cards such as Controls and Tune). Modules add their own buttons; nothing here names them. */
GB.module('ui', { needs: [] }, (gb) => {
  document.title = gb.config.title || 'Greybox';
  $('title').textContent = gb.config.title || 'Greybox';
  let toastTimer = 0;
  function toast(text, seconds) { const el = $('toast'); el.textContent = text; el.hidden = false; toastTimer = seconds || 1.8; gb.emit('toast', text); }
  gb.phase('ui', (dt) => { if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').hidden = true; });
  const line = (id) => (html) => { const el = $(id); if (el.innerHTML !== html) el.innerHTML = html; };

  // tap(el, fn): a press on touch and mouse, and Enter / Space from the keyboard.
  function tap(el, fn) {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(e); });
    el.addEventListener('click', (e) => { if (e.detail === 0) fn(e); });
  }
  // A menu button: gb.ui.button('bTune', 'Tune', fn, { pin: true }). Pinned buttons stay out of the phone's folded menu.
  // Buttons keep the order they are made in, except `before` (another button's id).
  function button(id, label, fn, opts) {
    opts = opts || {};
    let b = $(id);
    if (!b) {
      b = document.createElement('button'); b.id = id; b.type = 'button';
      $('tools').insertBefore(b, (opts.before && $(opts.before)) || null);
    }
    b.textContent = label;
    if (opts.pin) b.classList.add('pin');
    if (fn) tap(b, fn);
    return b;
  }
  const show = (id, on) => { const b = $(id); if (b) b.style.display = on === false ? 'none' : ''; };
  const lit = (id, on) => { const b = $(id); if (b) b.classList.toggle('on', !!on); };
  tap($('bMenu'), () => {
    const open = !$('tools').classList.contains('open');
    $('tools').classList.toggle('open', open); document.body.classList.toggle('menu-open', open); $('bMenu').textContent = open ? 'Close' : 'Menu';
  });

  // A sheet: a card over the game with a title and a Close button; returns { el, body, open, close, toggle }.
  // opts.side: docked down the right side instead of over the middle, so the game stays in view (builders).
  // opts.top: a short strip across the top, so the stick, the pad and the middle of the screen stay free (the editor).
  function sheet(id, title, onOpen, opts) {
    const el = document.createElement('div');
    el.className = 'sheet' + (opts && opts.side ? ' side' : '') + (opts && opts.top ? ' top' : ''); el.id = id; el.hidden = true;
    el.innerHTML = '<div class="card"><header><h1></h1><button type="button">Close</button></header><div class="body"></div></div>';
    el.querySelector('h1').textContent = title;
    el.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); });
    document.body.appendChild(el);
    const s = { el, body: el.querySelector('.body'), open() { el.hidden = false; if (onOpen) onOpen(s); gb.emit('sheet', id, true); }, close() { el.hidden = true; gb.emit('sheet', id, false); },
      toggle() { if (el.hidden) s.open(); else s.close(); return !el.hidden; }, get isOpen() { return !el.hidden; } };
    tap(el.querySelector('header button'), () => s.close());
    return s;
  }
  // Floating labels over 3D points (names over heads, joint names): gb.ui.label(text) -> { el, at(vec3), hide() }.
  const tmp = new T.Vector3();
  function label(text, style) {
    const el = document.createElement('span');
    el.textContent = text; if (style) el.style.cssText = style;
    $('labels').appendChild(el);
    return { el, at(v, camera) {
      tmp.copy(v).project(camera);
      const on = tmp.z < 1 && Math.abs(tmp.x) < 1.2 && Math.abs(tmp.y) < 1.2;
      el.style.display = on ? '' : 'none';
      if (on) el.style.transform = 'translate(' + ((tmp.x + 1) / 2 * innerWidth).toFixed(0) + 'px,' + ((1 - tmp.y) / 2 * innerHeight).toFixed(0) + 'px)';
    }, hide() { el.style.display = 'none'; }, remove() { el.remove(); } };
  }
  // saveFile(name, text, type): offer a file to save. In a Claude artifact it asks the artifact (its downloads
  // capability; a plain download link does nothing there); elsewhere a download link; if neither can work, the text is
  // copied. Resolves 'saved' | 'cancelled' | 'downloaded' | 'copied' | 'failed'.
  async function saveFile(name, text, type) {
    const C = window.claude;
    if (C && C.use) {
      let d = null; try { d = await C.use('downloads'); } catch (err) { d = null; }
      if (d) { try { await d.save({ filename: name, data: text }); return 'saved'; } catch (err) { if (err && err.code === 'cancelled') return 'cancelled'; } }
      try { await navigator.clipboard.writeText(text); toast('Copied ' + name + ' (this page cannot save files)'); return 'copied'; } catch (err) { toast('This page cannot save files'); return 'failed'; }
    }
    try {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'downloaded';
    } catch (err) {
      try { await navigator.clipboard.writeText(text); toast('Copied ' + name); return 'copied'; } catch (e2) { toast('Could not save ' + name); return 'failed'; }
    }
  }
  return { saveFile, toast, tap, button, show, lit, sheet, label, stats: line('stats'), status: line('status'), hints: line('hints'),
    prompt: (text) => { const el = $('prompt'); el.hidden = !text; if (text && el.textContent !== text) el.textContent = text; },
    kit: { toast, button: (id, label, fn, opts) => button(id, label, fn, opts) } };
});
