/* WHEEL: a radial wheel for quick choices. Open it and time slows right down; pick a slice and it closes.
   It holds what she carries (draw it, or empty hands), a row of emotes, and anything another kit or the game adds
   with kit.wheelAdd(label, fn, { icon, group, when }). Open: ' (quote key), hold X on a controller, or the Wheel
   button on a phone. Pick: tap or click a slice, a number key, or aim the left stick and press A; tap the middle to
   close. Game file: "wheel": { "emotes": ["wave", "cheer", "dance", "point", "bow", "sit"], "slow": 0.15 } or false.
   Kit: wheel(open), wheelAdd(label, fn, opts), wheelItems(), wheelPick(i). Events: wheel (open|closed), wheelPick (label). */
GB.module('wheel', { needs: ['ui', 'input', 'hero'], uses: ['items', 'character'] }, (gb) => {
  if (gb.config.wheel === false) return { kit: {} };
  const CFG = Object.assign({ emotes: ['wave', 'cheer', 'dance', 'point', 'bow', 'sit'], slow: 0.15 }, gb.config.wheel || {});
  const EXTRA = [];
  const W = { open: false, list: [], sel: -1, keep: 1 };
  const LABEL = (gb.character && gb.character.EMOTE_LABEL) || {};
  function entries() {
    const out = [], h = gb.hero.hero;
    if (gb.kit.inventory) {
      const inv = gb.kit.inventory(), held = gb.kit.held && gb.kit.held();
      for (const it of inv) out.push({ label: it.replace(/(^|[_-])(\w)/g, (m, a, b) => (a ? ' ' : '') + b.toUpperCase()), icon: '✋', group: 'item', on: it === held, fn: () => gb.kit.draw(it) });
      if (held) out.push({ label: 'Empty hands', icon: '🖐', group: 'item', fn: () => gb.kit.draw(null) });
    }
    for (const e of EXTRA) if (!e.when || e.when()) out.push(e);
    for (const n of CFG.emotes) out.push({ label: LABEL[n] || n[0].toUpperCase() + n.slice(1), icon: '☺', group: 'emote', fn: () => { if (h && h.state && !h.state.act) h.state.act = { type: 'emote', name: n, t: 0 }; } });
    return out.slice(0, 12);
  }
  // ---- the picture: a ring of slices round the middle of the screen
  const css = document.createElement('style');
  css.textContent = `.gb-wheel{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(10,14,20,.35),rgba(10,14,20,.6));touch-action:none}
.gb-wheel[hidden]{display:none}.gb-wheel .ring{position:relative;width:min(84vw,340px);height:min(84vw,340px)}
.gb-wheel button{position:absolute;width:84px;min-height:54px;margin:-27px 0 0 -42px;border-radius:14px;border:2px solid rgba(255,255,255,.25);background:rgba(28,34,44,.92);color:#fff;font:600 12px system-ui,sans-serif;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer}
.gb-wheel button .i{font-size:18px;line-height:1}.gb-wheel button.on{border-color:#ffd36a}.gb-wheel button.sel{background:#ffd36a;color:#14181d;transform:scale(1.08)}
.gb-wheel .mid{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.3);color:#fff;font:600 11px system-ui,sans-serif}
.gb-wheel .mid.sel{background:rgba(255,255,255,.12);color:#fff;transform:none}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.className = 'gb-wheel'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Quick wheel');
  const ring = document.createElement('div'); ring.className = 'ring'; el.appendChild(ring); document.body.appendChild(el);
  el.addEventListener('pointerdown', (e) => { if (e.target === el) close(); });
  function draw() {
    ring.textContent = '';
    const n = W.list.length;
    W.list.forEach((e, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, r = 40;   // percent of the ring
      const b = document.createElement('button'); b.style.left = 50 + Math.cos(a) * r + '%'; b.style.top = 50 + Math.sin(a) * r + '%';
      b.className = (e.on ? 'on ' : '') + (i === W.sel ? 'sel' : '');
      const ic = document.createElement('span'); ic.className = 'i'; ic.textContent = e.icon || '•';
      const tx = document.createElement('span'); tx.textContent = (i < 9 ? i + 1 + ' ' : '') + e.label;
      b.append(ic, tx); b.addEventListener('click', (ev) => { ev.stopPropagation(); pick(i); }); ring.appendChild(b);
    });
    const mid = document.createElement('button'); mid.className = 'mid'; mid.textContent = 'Close'; mid.addEventListener('click', (ev) => { ev.stopPropagation(); close(); }); ring.appendChild(mid);
  }
  function open() {
    if (W.open || gb.frozen) return false;
    W.list = entries(); if (!W.list.length) return false;
    W.open = true; W.sel = -1; W.keep = gb.time.scale; gb.time.scale = CFG.slow;
    if (document.pointerLockElement) document.exitPointerLock();
    draw(); el.hidden = false; gb.emit('wheel', 'open'); return true;
  }
  function close() {
    if (!W.open) return; W.open = false; el.hidden = true; gb.time.scale = W.keep || 1; gb.emit('wheel', 'closed');
  }
  function pick(i) {
    const e = W.list[i]; if (!e) return false;
    close(); try { e.fn(); } catch (err) { console.warn('greybox wheel:', err); }
    gb.emit('wheelPick', e.label); return true;
  }
  gb.input.action('wheel', { keys: ['Quote'], padHold: 2, players: 'one', hint: 'quick wheel', touch: { label: 'Wheel', menu: true, pin: true } });
  gb.input.action('wheelOk', { pad: 0, players: 'one', priority: 9, when: () => W.open });
  document.addEventListener('keydown', (e) => { if (!W.open) return; const d = /^Digit([1-9])$/.exec(e.code); if (d) { e.preventDefault(); e.stopPropagation(); pick(+d[1] - 1); } else if (e.code === 'Escape') { e.stopPropagation(); close(); } }, true);
  gb.phase('input', () => {
    const p = gb.input.player(0);
    if (p.consume ? p.consume('wheel') : p.pressed('wheel')) { if (W.open) close(); else open(); }
    if (!W.open) return;
    gb.time.scale = CFG.slow;   // hold it slow while the wheel is up (juice may have changed it)
    const m = Math.hypot(p.mx, p.my);
    if (m > 0.5) { const a = Math.atan2(-p.my, p.mx), n = W.list.length; let i = Math.round(((a + Math.PI / 2) / (Math.PI * 2)) * n); i = ((i % n) + n) % n; if (i !== W.sel) { W.sel = i; draw(); } }
    if (p.pressed('wheelOk') && W.sel >= 0) pick(W.sel);
  });
  return { W, open, close, pick,
    kit: { wheel: (on) => (on === false ? (close(), false) : open()), wheelAdd: (label, fn, o) => { EXTRA.push(Object.assign({ label, fn }, o || {})); return EXTRA.length; },
      wheelItems: () => entries().map((e) => e.label), wheelPick: (i) => pick(i) } };
});
