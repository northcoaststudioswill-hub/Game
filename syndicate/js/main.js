// Underground Syndicate — boot, input (keyboard, mouse, touch), scene switching and the main loop
(function () {
  const G = window.G, gfx = G.gfx, W = G.world;
  const cv = document.getElementById('cv'), $ = id => document.getElementById(id);
  let T = 0, preview = null, tagEls = [], tagPlace = null;
  G.scene = 'boot';
  G.input = { keys: {}, mouse: { cx: 0, cy: 0, down: false }, stick: { x: 0, y: 0, active: false }, touchAtk: false, pressed: [], touch: false, autoAim: false };
  const In = G.input;

  gfx.init(cv);
  window.addEventListener('resize', gfx.resize);
  window.addEventListener('orientationchange', () => setTimeout(gfx.resize, 200));

  // ---------------------------------------------------------------- scenes without gameplay
  G.enterTitle = function () {
    const a = W.get('arena'); gfx.setScene(a.scene);
    if (!G.titleChars) {
      G.titleChars = [['fighter', 'human', -1.6, 0.8, 0.9], ['sorcerer', 'tiefling', 1.6, -0.8, -2.2]].map(q => { const c = G.makeChar({ cls: q[0], race: q[1] }); c.root.position.set(q[2], 0, q[3]); c.root.rotation.y = q[4]; a.scene.add(c.root); return c; });
    }
    G.titleChars.forEach(c => c.root.visible = true);
  };
  G.enterCreate = function () { const a = W.get('arena'); gfx.setScene(a.scene); if (a.garden && a.inGarden && a.inGarden()) a.garden(false); if (a.cineWall) a.cineWall(false); if (a.setHype) a.setHype(0.35); if (G.titleChars) G.titleChars.forEach(c => c.root.visible = false); if (W.walker.char) W.walker.char.root.visible = false;
    if (a.flash) { a.flash.color.set(0xffe2b0); a.flash.position.set(0, 3.2, 0.8); a.flash.intensity = 10; } };
  let previewKey = '', showT = -9;
  G.setPreview = function (look) {
    const a = W.get('arena'), key = JSON.stringify(look);
    if (preview && key === previewKey && preview.root.parent === a.scene) return;
    const showOff = !previewKey || JSON.parse(previewKey).cls !== look.cls || JSON.parse(previewKey).arm !== look.arm; previewKey = key;
    if (preview && preview.root.parent) preview.root.parent.remove(preview.root);
    preview = G.makeChar(look); preview.root.position.set(0, 0, 0); a.scene.add(preview.root); if (showOff) showT = T;
  };
  G.clearPreview = () => { if (preview) { preview.root.parent && preview.root.parent.remove(preview.root); preview = null; previewKey = ''; } };       // a bout never starts with the builder's figure still standing in the middle of the sand
  function leaveSpecial() {
    if (G.titleChars && G.scene !== 'title') G.titleChars.forEach(c => c.root.visible = false);
    if (preview && G.scene !== 'create') { preview.root.parent && preview.root.parent.remove(preview.root); preview = null; previewKey = ''; const a = W.cache.arena; if (a && a.flash) a.flash.intensity = 0; }
    if (W.walker.char) W.walker.char.root.visible = true;
  }

  // ---------------------------------------------------------------- input
  const KEYMAP = { Space: 'dodge', ShiftLeft: 'parry', ShiftRight: 'parry', KeyX: 'parry', KeyT: 'assist', KeyG: 'taunt', KeyV: 'taunt', KeyQ: 'a0', KeyE: 'a1', KeyR: 'a2', KeyF: 'ult', KeyC: 'potion', Digit1: 'a0', Digit2: 'a1', Digit3: 'a2', Digit4: 'ult' };
  window.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (G.bootSkip) return;
    if (G.talk && !G.ui.isOpen()) { if (G.talkApi.choosing()) { if (e.code === 'ArrowLeft' || e.code === 'ArrowUp' || e.code === 'KeyA' || e.code === 'KeyW') G.talkApi.move(-1); else if (e.code === 'ArrowRight' || e.code === 'ArrowDown' || e.code === 'KeyD' || e.code === 'KeyS' || e.code === 'Tab') { e.preventDefault(); G.talkApi.move(1); } else if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && !e.repeat) { e.preventDefault(); G.talkApi.confirm(); } return; }
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') { e.preventDefault(); if (!e.repeat) G.talkApi.next(); } else if (e.code === 'Escape') G.talkApi.skip(); return; }
    if (G.scene === 'cine') { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') e.preventDefault(); return; }      // the intro is skipped by holding, in cine.js
    G.audioInit();
    if (G.scene === 'fight') {
      if (e.code === 'Escape' || e.code === 'KeyP') { if (G.fight.paused) { if (e.code === 'Escape' && G.ui.isOpen() && !document.querySelector('#panel #pset') && G._pad && G._pad.back()) return; G.ui.close(); G.fight.paused = false; } else G.ui.pause(); }       // Escape inside Settings or Controls steps back to the pause menu, like B
      if (KEYMAP[e.code] && !e.repeat && !G.fight.paused && !G.ui.isOpen()) In.pressed.push(KEYMAP[e.code]);       // a key pressed on the pause card does nothing in the bout
    } else if (G.scene === 'title') {
      if (e.code === 'Escape' && G.ui.isOpen()) { if (!(G._pad && G._pad.back())) G.ui.title(); }       // Esc steps back out of How to Play, Settings and the rest
    } else if (G.scene === 'hub' || G.scene === 'hideout') {
      if (e.code === 'Tab' && !G.ui.isOpen()) e.preventDefault();       // held, Tab shows every place's name
      if (e.code === 'Escape' && G.ui.isOpen()) { if (!(G._pad && G._pad.back()) && document.querySelector('#panel .card-x, #panel #x')) G.ui.close(); G.ui.topbar(); }       /* a card with no way out (a round already staked) is not dropped by Esc */ // a page's own Back first (the Finisher list back to the Guildmaster), then close
      else if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && !G.ui.isOpen() && !G.placing && !G.talk && !e.repeat) { if (G.near) G.near.go(); else if (G.scene === 'hideout' && G.itemFront() >= 0) { const i = G.itemFront(); if (!(G.ui.useItem && G.ui.useItem(i))) G.ui.pickUp(i); } else G.reachNear(); }
    }
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    In.keys[e.code] = true;
  });
  window.addEventListener('keyup', e => { In.keys[e.code] = false; });
  window.addEventListener('blur', () => { In.keys = {}; In.mouse.down = false; });
  function setTouch() { if (!In.touch) { In.touch = true; if (G.scene === 'fight') $('hud').classList.add('touch'); } }
  function tapWorld(cx, cy) { if (performance.now() - (G.talkEndAt || 0) < 300) return;       // the tap that closed a conversation does not also walk the fighter off
    if (G.ui.isOpen()) return;
    const g = gfx.groundAt(cx, cy);
    if (G.scene === 'hideout') {
      if (G.placing) return G.ui.placeMove(g.x, g.z);
      const j = W.get('hideout').wallAt(g.x, g.z); if (j >= 0) { G.sfx('ui'); return G.ui.wallMenu(j); }
      let i = W.get('hideout').itemAt(g.x, g.z);
      for (let k = 1; i < 0 && k <= 3; k++) { const g2 = gfx.groundAt(cx, cy + k * 12); if (g2) i = W.get('hideout').itemAt(g2.x, g2.z); }       /* a tap on the body of a tall piece lands on the floor behind it: its foot is a little lower on screen */
      if (i >= 0) { G.sfx('ui'); return G.ui.pickUp(i); }
    }
    if (G.scene === 'hub' || G.scene === 'hideout') W.walkTo({ x: g.x, z: g.z, r: 0.3 });
  }
  cv.addEventListener('mousemove', e => { In.mouse.cx = e.clientX; In.mouse.cy = e.clientY; if (G.scene === 'hideout' && !G.ui.isOpen()) { const g = gfx.groundAt(e.clientX, e.clientY); W.get('hideout').hover(g.x, g.z); } if (G.placing && In.mouse.down2) tapWorld(e.clientX, e.clientY); });
  cv.addEventListener('mousedown', e => {
    G.audioInit(); In.mouse.cx = e.clientX; In.mouse.cy = e.clientY;
    if (G.scene === 'fight') { if (e.button === 0) { In.mouse.down = true; In.tapAtk = true; } if (e.button === 2) { In.pressed.push('parry'); In.mouse.rdown = true; } }
    else { In.mouse.down2 = true; tapWorld(e.clientX, e.clientY); }
  });
  window.addEventListener('mouseup', () => { In.mouse.rdown = false; In.mouse.down = false; In.mouse.down2 = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('touchstart', setTouch, { passive: true, capture: true });
  cv.addEventListener('touchstart', e => { G.audioInit(); setTouch(); e.preventDefault(); if (G.scene !== 'fight') { const t = e.changedTouches[0]; tapWorld(t.clientX, t.clientY); } }, { passive: false });
  cv.addEventListener('touchmove', e => { e.preventDefault(); if (G.placing) { const t = e.changedTouches[0]; tapWorld(t.clientX, t.clientY); } }, { passive: false });

  // thumb stick + fight buttons
  const zone = $('stickZone'), base = $('stickBase'), nub = $('stickNub');
  let stickId = null, sO = null;
  zone.addEventListener('touchstart', e => {
    e.preventDefault(); G.audioInit(); setTouch(); const t = e.changedTouches[0]; stickId = t.identifier; sO = { x: t.clientX, y: t.clientY, t: performance.now(), far: 0 };
    const r = zone.getBoundingClientRect(); base.style.left = (t.clientX - r.left) + 'px'; base.style.top = (t.clientY - r.top) + 'px'; base.classList.add('on'); In.stick.active = true; In.stick.x = In.stick.y = 0;
  }, { passive: false });
  zone.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) if (t.identifier === stickId) {
      const max = base.offsetWidth * 0.45; let dx = t.clientX - sO.x, dy = t.clientY - sO.y; const d = Math.hypot(dx, dy); if (d > 12) sO.far = 1;
      if (d > max) { dx *= max / d; dy *= max / d; }
      nub.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; In.stick.x = dx / max; In.stick.y = dy / max;
    }
  }, { passive: false });
  // outside a fight the stick corner still has the market under it: a quick tap that never moved is a tap on whatever is drawn there (a name tag, a piece of furniture, the floor)
  const tapThrough = t => { if (G.scene !== 'hub' && G.scene !== 'hideout') return; if (!sO || sO.far || performance.now() - sO.t > 350 || G.ui.isOpen() || G.talk) return;
    const x = t.clientX, y = t.clientY; zone.style.pointerEvents = 'none'; let el; try { el = document.elementFromPoint(x, y); } finally { zone.style.pointerEvents = ''; }
    if (el && el !== document.body && el.tagName !== 'CANVAS' && el.closest && el.closest('#tags .tag, #prompt, button, #roomchip, #objective')) { el.closest('#tags .tag, #prompt, button, #roomchip, #objective').click(); return; }
    tapWorld(x, y); };
  const endStick = e => { for (const t of e.changedTouches) if (t.identifier === stickId) { tapThrough(t); stickId = null; In.stick.active = false; In.stick.x = In.stick.y = 0; base.classList.remove('on'); base.style.left = base.style.top = ''; nub.style.transform = ''; } };
  zone.addEventListener('touchend', endStick); zone.addEventListener('touchcancel', endStick);
  const tAtk = $('tAtk'), tDodge = $('tDodge');
  tAtk.addEventListener('touchstart', e => { e.preventDefault(); In.touchAtk = true; In.tapAtk = true; }, { passive: false });       // tapAtk remembers a press even if it is let go before the next frame
  tAtk.addEventListener('touchend', e => { e.preventDefault(); In.touchAtk = false; }); tAtk.addEventListener('touchcancel', () => { In.touchAtk = false; });
  tDodge.addEventListener('touchstart', e => { e.preventDefault(); In.pressed.push('dodge'); }, { passive: false });
  if ($('tTaunt')) $('tTaunt').addEventListener('touchstart', e => { e.preventDefault(); In.pressed.push('taunt'); }, { passive: false });
  $('tParry').addEventListener('touchstart', e => { e.preventDefault(); In.pressed.push('parry'); In.touchBlk = true; }, { passive: false });
  ['touchend', 'touchcancel'].forEach(ev => $('tParry').addEventListener(ev, () => { In.touchBlk = false; }));
  $('pauseBtn').addEventListener('click', () => G.ui.pause());
  G.ui.placeInit();


  // ---------------------------------------------------------------- gamepad (Xbox layout / any "standard" pad)
  // Fight: left stick move, right stick aim (auto-aims when centred), X or RT attack, A or LT dodge,
  // LB / RB / Y abilities, B ultimate, D-pad up potion, Menu pause. Menus: D-pad or stick to move, A select, B back.
  let prevB = {}, navT = 0, usedPad = false;
  const setPad = on => { if (In.usingPad !== on) { In.usingPad = on; document.body.classList.toggle('pad', on); G.ui.refreshKeys(); } };
  window.addEventListener('mousemove', () => setPad(false)); window.addEventListener('keydown', () => setPad(false)); window.addEventListener('touchstart', () => setPad(false), { passive: true });
  G.rumble = (ms, strong, idx) => { try { const two = idx != null, gp = two ? navigator.getGamepads()[idx] : In.gp != null && navigator.getGamepads()[In.gp]; if ((two || In.usingPad) && gp && gp.vibrationActuator) gp.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * 0.6 }); } catch (e) { } };
  // E or A with nothing quite in reach: the closest stall within a few steps is walked to and opened, rather than nothing happening
  G.itemFront = () => { if (G.scene !== 'hideout' || G.ui.isOpen() || G.placing || G.talk) return -1; const w = W.walker, H = W.get('hideout'); let i = H.itemAt(w.x + Math.sin(w.face), w.z + Math.cos(w.face)); if (i < 0) i = H.itemAt(w.x + Math.sin(w.face) * 1.6, w.z + Math.cos(w.face) * 1.6); if (i < 0) i = H.itemAt(w.x, w.z); return i; };
  G.reachNear = () => { const pl = W.walker.place; if (!pl || !pl.spots || G.ui.isOpen() || G.placing || G.talk) return false; let b = null, bd = 4.4; pl.spots.forEach(sp => { if (sp.x < -50 || (sp.isLocked && sp.isLocked())) return; const d = Math.hypot(sp.x - W.walker.x, sp.z - W.walker.z); if (d < bd) { bd = d; b = sp; } }); if (!b) return false; G.sfx('ui'); W.walkTo(b); return true; };
  function menuButtons() {
    const roots = G.ui.isOpen() ? [$('panel')] : G.dicing ? [document.getElementById('dicebar')] : [$('placebar'), $('prompt'), $('decorBtn'), $('topbar')];
    const out = [];
    roots.forEach(r => { if (!r || r.classList.contains('hidden')) return; (r.tagName === 'BUTTON' ? [r] : r.querySelectorAll('button, summary, input[type=text], input:not([type])')).forEach(el => { if (!el.disabled && el.offsetParent !== null) out.push(el); });       /* folded sections and the name box are reachable by pad too */ });
    return out;
  }
  const sigOf = el => !el ? '' : el.id ? '#' + el.id : [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join('&') || 't:' + (el.textContent || '').trim().slice(0, 40);
  const cardOf = () => { const h = document.querySelector('#panel h2'), st = document.querySelector('#panel .bsteps .sel'); return (h ? (h.firstChild && h.firstChild.textContent || h.textContent).trim() : '') + (st ? '|' + st.textContent : ''); };
  let lastSig = '', lastSet = [], lastCard = '', openCard = '', openAt = 0; let titleSig = ''; document.addEventListener('focusin', e => { if (e.target && /^(BUTTON|SUMMARY|INPUT)$/.test(e.target.tagName)) { lastSig = sigOf(e.target); lastCard = cardOf(); try { lastSet = menuButtons().map(sigOf); } catch (_) { lastSet = []; } if (G.scene === 'title' && !lastCard) titleSig = lastSig; } });
  // after a card redraws itself (picking a class, a weapon, an art), focus goes back to the same choice instead of jumping to the big button.
  // A different card starts on its big button: never on a close button left over from the last menu
  /* a button that spends, stakes or signs is never where a card starts: one stray A must not buy anything */
  const commits = b => !b.dataset.pick && (['sg', 'sign', 'ti', 'pot', 'sc', 'buy', 'hone', 'pay', 'eq', 'cpGo', 'dgo', 'dagain'].includes(b.id) || ['boon', 'gear', 'charm', 'buy', 'learn', 'st', 's', 'in', 'take', 'hire', 'job', 'stake', 'bet', 'kit', 'arm'].some(k => k in b.dataset) || /\b\d+\s*(coin|chits?)\b|^\s*(\([A-Z]+\)\s*)?(pay|stake|buy|sign|take it|throw|hone|learn|hire|bet|wager|play for)\b/i.test(b.textContent || ''));
  const isClose = b => b.id === 'x' || b.id === 'gmback' || b.classList.contains('card-x');
  const sameCard = list => { const now = new Set(list.map(sigOf)), k = lastSet.filter(x => now.has(x)).length; return lastSet.length >= 3 && k >= Math.ceil(lastSet.length * 0.6); };       /* the same card redrawn (a shop with one thing bought out), not a new card that happens to share its title (an intro, then the place) */
  const refocus = list => (lastSig && lastCard === cardOf() && list.find(b => sigOf(b) === lastSig && !isClose(b))) || (lastSig && lastCard === cardOf() && G.ui.isOpen() && sameCard(list) && (list.find(b => b.id === 'x') || list.find(isClose) || list.find(b => /^(back|done|close|leave)/i.test((b.textContent || '').replace(/^[^a-z]*/i, ''))))) ||       /* the choice you were on is gone (bought out, now Full): rest on the way out, never on the next thing to buy */
    (G.scene === 'title' && !cardOf() && titleSig && list.find(b => sigOf(b) === titleSig)) || list.find(b => b.classList.contains('sel') && !b.closest('.bsteps') && !commits(b)) || list.find(b => b.classList.contains('big') && !isClose(b) && !commits(b)) || list.find(b => !isClose(b) && !commits(b)) || list.find(b => b.id === 'x' || b.id === 'b') || list.find(b => b.classList.contains('big')) || list.find(b => !b.classList.contains('card-x')) || list[0];
  function navigate(dx, dy) {
    const list = menuButtons(); if (!list.length) return;
    const cur = list.includes(document.activeElement) ? document.activeElement : null;
    if (!cur) { refocus(list).focus({ preventScroll: true }); return; }
    const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bs = 1e9;
    const inFoot = el => !!el.closest('.foot'), curFoot = inFoot(cur);       // the sticky footer is reached after the last row, not before rows scrolled under it
    for (const pass of [0, 1, 2]) { if (best) break; list.forEach(el => {       /* a third pass for left and right: the nearest thing that way, even a row off */
      if (el === cur || (!pass && !curFoot && inFoot(el))) return; const q = el.getBoundingClientRect(), ex = q.left + q.width / 2 - cx, ey = q.top + q.height / 2 - cy;
      const along = ex * dx + ey * dy, perp = Math.abs(ex * dy) + Math.abs(ey * dx);
      if (dx && pass < 2 && Math.abs(ey) > Math.max(r.height, q.height) * 0.75) return;
      if (along > 4) { const sc = along + perp * 2.5; if (sc < bs) { bs = sc; best = el; } }
    }); }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); clearFoot(best); G.sfx('ui'); }
  }
  // a sticky footer on a long card can sit over the row just focused: scroll the card until the row clears it
  function clearFoot(el) { const cd = el.closest('.card'), ft = cd && cd.querySelector(':scope > .foot'); if (!ft || ft.contains(el)) return; const over = el.getBoundingClientRect().bottom - ft.getBoundingClientRect().top; if (over > 0) cd.scrollTop += over + 10; }
  let padT = 0;
  // B on a menu: the card's own way out, whatever it is called
  function padBack() { const pn = $('panel'); { const cd = pn.querySelector('.card'); if (cd && cd._back && cd._back()) return true; } let back = pn.querySelector('#x, #n, #rs'); if (!back || back.disabled || !back.offsetParent) back = [...pn.querySelectorAll('button')].filter(q => !q.disabled && q.offsetParent).find(q => /^(✕|×|back|done|close|step back|not now|not tonight|leave|leave (them|him|her) be|cancel|later|no|climb out|go back down|carry on|good|go on|keep fighting|back to [a-z ’']+)$/i.test(q.textContent.trim())); if (back) { back.click(); return true; } return false; }
  G._pad = { nav: (x, y) => navigate(x, y), back: padBack, list: () => menuButtons() };
  function pollPad(dt) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null; if (G.versus && G.padReserved == null) for (const p of pads) if (p && p.connected && p.buttons.some(b => b && b.pressed)) { gp = p; break; }       // on the couch result card either player can answer
    if (!gp) for (const p of pads) if (p && p.connected && p.mapping === 'standard' && p.index !== G.padReserved) { gp = p; break; }       // a pad lent to player two on the couch is not read for player one
    if (!gp) for (const p of pads) if (p && p.connected && p.index !== G.padReserved) { gp = p; break; }
    if (!gp) { In.pad = null; return; }
    In.gp = gp.index;
    const dz = v => Math.abs(v) < 0.22 ? 0 : v, ax = i => dz(gp.axes[i] || 0);
    const now = {}; for (let i = 0; i < 17; i++) now[i] = !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    const hit = i => now[i] && !prevB[i];
    const lx = ax(0), ly = ax(1), rx = ax(2), ry = ax(3);
    if (lx || ly || rx || ry || Object.keys(now).some(i => now[i])) { setPad(true); G.audioInit(); }
    In.pad = { lx, ly, rx, ry, atk: now[2] || now[7], blk: now[6] };
    if (G.bootSkip) { if (Object.keys(now).some(i => now[i] && !prevB[i])) G.bootSkip(); prevB = now; return; }
    if (!In.usingPad) { prevB = now; return; }
    if (G.talk && !G.ui.isOpen()) { const tnx = (hit(15) ? 1 : 0) - (hit(14) ? 1 : 0) + (hit(13) ? 1 : 0) - (hit(12) ? 1 : 0); padT -= dt; let sx = 0; if (Math.abs(lx) > 0.6 || Math.abs(ly) > 0.6) { if (padT <= 0) { sx = Math.abs(lx) > Math.abs(ly) ? Math.sign(lx) : Math.sign(ly); padT = 0.25; } } else padT = 0;
      if (G.talkApi.choosing()) { if (tnx || sx) G.talkApi.move(tnx || sx); if (hit(0)) G.talkApi.confirm(); } else { if (hit(0)) G.talkApi.next(); if (hit(1) || hit(9)) G.talkApi.skip(); } prevB = now; return; }
    const sc = G.scene, open = G.ui.isOpen(), paused = sc === 'fight' && G.fight.paused;
    // one step per press for D-pad, repeating for a held stick
    let nx = (hit(15) ? 1 : 0) - (hit(14) ? 1 : 0), ny = (hit(13) ? 1 : 0) - (hit(12) ? 1 : 0);
    navT -= dt;
    if (!nx && !ny && (Math.abs(lx) > 0.6 || Math.abs(ly) > 0.6)) { if (navT <= 0) { if (Math.abs(lx) > Math.abs(ly)) nx = Math.sign(lx); else ny = Math.sign(ly); navT = 0.22; } } else if (!lx && !ly) navT = 0;
    if (sc === 'cine') { if (hit(1) && G.cine.back) G.cine.back(); /* hold (A) to skip: handled in cine.js */ }
    else if (sc === 'fight' && !open && !paused) {
      if (hit(0)) In.pressed.push('dodge'); if (hit(6)) In.pressed.push('parry'); if (hit(14)) In.pressed.push('assist'); if (hit(13)) In.pressed.push('taunt');
      if (hit(4)) In.pressed.push('a0'); if (hit(5)) In.pressed.push('a1'); if (hit(3)) In.pressed.push('a2');
      if (hit(1)) In.pressed.push('ult'); if (hit(12)) In.pressed.push('potion'); if (hit(9)) G.ui.pause();
    } else if (G.placing && !open) {
      if (nx || ny) { const pl = G.placing;
        if (pl.wallItem) { const d = nx || ny, s2 = pl.s + d;       /* along the two house walls as one line: past the corner it carries on along the other wall */
          if (s2 < 0) { pl.wall = pl.wall === 'n' ? 'w' : 'n'; pl.s = 0; } else pl.s = Math.min(pl.wall === 'n' ? 9 : 6, s2); }
        else { pl.x += nx; pl.z += ny; }
        W.get('hideout').setGhost(pl); G.ui.placeBar(); }
      if (hit(0)) $('plOk').click(); if (hit(2)) $('plRot').click(); if (hit(1)) $('plCancel').click(); if (hit(3)) { const so = $('plStore'); if (so && so.style.display !== 'none') so.click(); }
    } else if (G.dicing && !open) {
      if (nx || ny) navigate(nx, ny); const list = menuButtons(); if (list.length && !list.includes(document.activeElement)) (list.find(b => b.classList.contains('big') && !commits(b)) || list.find(b => !commits(b)) || list[0]).focus({ preventScroll: true });
      if (hit(0) && list.includes(document.activeElement)) document.activeElement.click(); if (hit(1)) { const bk = document.querySelector('#dicebar #dback, #dicebar #dleave'); if (bk) bk.click(); }
    } else if (open || sc === 'title' || sc === 'create') {
      if (nx || ny) navigate(nx, ny);
      const list = menuButtons(), fresh = list.length && !list.includes(document.activeElement); if (fresh) refocus(list).focus({ preventScroll: true });
      { const ck = cardOf() + '#' + list.length; if (ck !== openCard) { if (cardOf() !== openCard.split('#')[0]) openAt = performance.now(); openCard = ck; } }
      if (hit(0) && !fresh && list.includes(document.activeElement) && performance.now() - openAt > (list.some(b => b.classList.contains('danger')) ? 1000 : 350)) document.activeElement.click();       // an A press carried over from the last screen does not buy, take or leave anything on a card that has just opened
      if (hit(4) || hit(5)) { const tabs = [...document.querySelectorAll('#panel .bsteps button')]; if (tabs.length) { const i = tabs.findIndex(b => b.classList.contains('sel')), j = Math.max(0, Math.min(tabs.length - 1, i + (hit(5) ? 1 : -1))); if (j !== i) { tabs[j].click(); G.sfx('ui'); const l2 = menuButtons(), f = l2.find(b => b.classList.contains('sel') && !b.closest('.bsteps')) || l2.find(b => !b.closest('.bsteps') && !isClose(b)); if (f) f.focus({ preventScroll: true }); } } }       // LB / RB step through the builder's tabs
      if (hit(1) || (paused && hit(9))) padBack();
    } else if (sc === 'hub' || sc === 'hideout') {
      if (hit(0)) { if (G.near) { G.sfx('ui'); G.near.go(); } else if (sc === 'hideout' && G.itemFront() >= 0) { const i = G.itemFront(); if (!(G.ui.useItem && G.ui.useItem(i))) G.ui.pickUp(i); } else G.reachNear(); }       /* A on a piece of furniture uses it, rather than walking you to the door */
      if (hit(3)) { G.sfx('ui'); if (sc === 'hideout') G.ui.catalog(); else G.ui.sheet(); }
      if (hit(8)) { const tp = $('tbPlaces'); if (tp) tp.click(); else if (sc === 'hideout' && G.ui.homePerks) { G.sfx('ui'); G.ui.homePerks(); } }       // View / Back shows every name in the market, as the Places button does
      if (hit(2) && sc === 'hideout') { const i = G.itemFront(); if (i >= 0) G.ui.pickUp(i); }
    }
    prevB = now;
  }

  // ---------------------------------------------------------------- floating name tags over doors and stalls
  // a Places button beside Menu shows every name in the market; otherwise only nearby names and pins for where to go
  let showAll = false; try { showAll = localStorage.getItem('guttercrown_allplaces') === '1'; } catch (e) { }
  const placesBtn = place => { const tb = $('topbar'), m = $('tbMute'); let b = $('tbPlaces'); const want = !!place && G.scene === 'hub';
    if (!want) { if (b) b.remove(); document.body.classList.remove('allplaces'); return; }
    if (!b && tb && m) { b = document.createElement('button'); b.id = 'tbPlaces'; b.className = 'mini'; b.onclick = e => { e.stopPropagation(); showAll = !showAll; try { localStorage.setItem('guttercrown_allplaces', showAll ? '1' : '0'); } catch (er) { } G.sfx && G.sfx('ui'); }; m.parentNode.insertBefore(b, m); }
    if (b) { const t2 = (In.usingPad ? '(View) ' : '') + (showAll ? 'Hide places' : 'Places'); if (b.textContent !== t2) b.textContent = t2; b.classList.toggle('on', showAll); }
    document.body.classList.toggle('allplaces', showAll || !!In.keys.Tab); };
  function tags(place, near) {
    placesBtn(place);
    const host = $('tags');
    if (tagPlace !== place) {
      host.innerHTML = ''; tagEls = []; tagPlace = place;
      if (place) place.spots.forEach(sp => { const el = document.createElement('button'); el.className = 'tag'; el.textContent = sp.label; el.onclick = () => { G.audioInit(); G.sfx('ui'); if (!G.ui.isOpen() && !G.placing && !G.talk) W.walkTo(sp); }; host.appendChild(el); tagEls.push(el); });
    }
    if (!place) return;
    const hide = G.ui.isOpen() || !!G.placing || !!G.talk;
    const tb = $('topbar'), top0 = tb && tb.offsetHeight ? tb.getBoundingClientRect().bottom + 4 : 0, placed = [];
    { const ob = $('objective'); if (ob && ob.offsetParent && !hide) { const r = ob.getBoundingClientRect(); if (r.width) placed.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }); } }       // names step around the objective line instead of hiding under it
    // names are laid out most important first: the one you are at, the goal, then by distance. A name off the screen is not drawn
    // (except the goal, which slides in to the edge), and a name that would land on another one moves down a line or is left out
    const order = place.spots.map((sp, i) => i).sort((a, b) => { const r = i => { const sp = place.spots[i]; return sp === near ? 0 : G.goalSpot && G.goalSpot() === sp ? 1 : sp.badge && sp.badge() ? 2 : 3 + Math.hypot(sp.x - W.walker.x, sp.z - W.walker.z) / 100; }; return r(a) - r(b); });
    order.forEach(i => { const sp = place.spots[i], el = tagEls[i], p = gfx.project(sp.x, sp.y, sp.z), w = el._w = el.offsetWidth || el._w || 80, h = el._h = el.offsetHeight || el._h || 18, hw = w / 2 + 6, keep = sp === near || (G.goalSpot && G.goalSpot() === sp);
      const vis = keep || Math.hypot(sp.x - W.walker.x, sp.z - W.walker.z) < 4.4 || !!(sp.badge && sp.badge()) || document.body.classList.contains('allplaces');       // a faded-out name takes no room
      const off = p.x < -w / 2 || p.x > innerWidth + w / 2 || p.y < top0 || p.y > innerHeight - 8;
      let px = hw * 2 < innerWidth ? Math.max(hw, Math.min(innerWidth - hw, p.x)) : p.x, py = Math.max(top0 + h / 2, p.y), ok = !off || keep;
      if (ok && vis) { let tries = 0; const hits = () => placed.some(q => Math.abs(q.x - px) < (q.w + w) / 2 + 2 && Math.abs(q.y - py) < (q.h + h) / 2 + 1);
        const x0 = px, y0 = py; while (hits() && tries < 2) { py += h + 2; tries++; }
        if (hits()) { for (const dx of [w + 8, -(w + 8)]) { px = Math.max(hw, Math.min(innerWidth - hw, x0 + dx)); py = y0; if (!hits()) break; } }
        if (hits()) { px = x0; py = y0 + (h + 2) * 2; if (keep) while (hits() && tries < 6) { py += h + 2; tries++; } }
        if (hits() && !keep) ok = false; }
      el._lay = ok; if (ok) { if (vis) placed.push({ x: px, y: py, w, h }); el.style.transform = 'translate(' + px.toFixed(0) + 'px,' + py.toFixed(0) + 'px) translate(-50%,-50%)'; } });
    place.spots.forEach((sp, i) => {
      const el = tagEls[i];
      // a name only when you are close to it; a small marker from further off, and only where there is a reason to go
      const locked = sp.x < -50 || !!(sp.isLocked && sp.isLocked()), wk = W.walker, close = sp === near || Math.hypot(sp.x - wk.x, sp.z - wk.z) < 4.4, badge = !!(sp.badge && sp.badge()), goal = !!(G.goalSpot && G.goalSpot() === sp);
      el.classList.toggle('near', sp === near); el.classList.toggle('far', !close); el.classList.toggle('goal', goal); el.classList.toggle('badge', badge);
      el.classList.toggle('shut', locked); el.style.zIndex = sp === near ? 4 : goal ? 3 : close ? 2 : badge ? 1 : 0;
      el.style.display = hide || sp.x < -50 || !el._lay ? 'none' : '';       // names stay on: small from a distance, full size up close
    });
  }

  // ---------------------------------------------------------------- loop
  let last = performance.now(), lastScene = '';
  let fno = 0;
  // one bad frame must never stop the game: the next frame is always scheduled, whatever this one threw
  let errN = 0;
  function frame(now) { try { frame1(now); } catch (e) { if (errN++ < 20) console.error(e); } requestAnimationFrame(frame); }
  function frame1(now) {
    const raw = Math.max(0, (now - last) / 1000), simDt = Math.min(0.1, raw), dt = Math.min(0.05, raw); last = now; T += simDt;       // a slow device keeps real time: the fight and walking run in small steps to catch up, instead of the whole game sliding into slow motion
    const steps = Math.max(1, Math.ceil(simDt / 0.034)), sub = simDt / steps;
    gfx.pace(now);
    const sc = G.scene, cam = gfx.cam, port = gfx.portrait;
    if (sc !== lastScene) { leaveSpecial(); lastScene = sc; G.music({ title: 'title', create: 'title', hub: 'hub', hideout: 'home', fight: G.fightTrack || 'fight', cine: 'boss' }[sc]); }
    pollPad(dt);
    let near = null;
    if (sc === 'fight') { if (G.talk) G.talkApi.update(dt, T); else for (let k = 0; k < steps; k++) G.fight.update(sub); }      // a scene in the pit (the Oracle fetching you back) runs in place of the bout
    else if (sc === 'cine') { G.cine.update(dt, T); }
    else if (sc === 'hub' || sc === 'hideout') {
      { const busy = G.ui.isOpen() || !!G.placing || !!G.talk || !!G.dicing; for (let k = 0; k < steps; k++) near = W.updateWalk(sub, T, busy); }
      if (G.talk) G.talkApi.update(dt, T);
      if (G.placing) { const k = Math.min(1, dt * 6); cam.x += (G.placing.x - cam.x) * k; cam.z += (G.placing.z - cam.z) * k; }
    } else if (sc === 'title') {
      cam.x = Math.sin(T * 0.12) * 1.2; cam.z = Math.cos(T * 0.1) * 1.2; cam.y = 0.9; cam.vh = port ? 23 : 16; cam.fx = 0.5; cam.fy = port ? 0.6 : 0.58; cam.shake = 0;
      if (G.titleChars) G.titleChars.forEach((c, i) => c.pose({ t: T + i * 1.3, act: 'idle' }));
    } else if (sc === 'create') {
      cam.x = 0; cam.z = 0; cam.y = 1.0; cam.shake = 0;
      if (port) { cam.vh = 8; cam.fx = 0.5; cam.fy = 0.22; } else { cam.vh = 4.7; cam.fx = 0.3; cam.fy = 0.56; }
      if (preview) { const sh = T - showT; if (sh >= 0 && sh < 1.1) { preview.root.rotation.y += (0.6 - preview.root.rotation.y) * Math.min(1, dt * 8); preview.pose({ t: T, act: 'swing', prog: Math.min(0.98, sh / 1.1), step: 0, ready: 1 }); if (sh < 0.05) G.sfx('swing'); }
        else { preview.root.rotation.y = 0.6 + Math.sin(T * 0.5) * 0.55; preview.pose({ t: T, act: 'idle', ready: sh < 3 ? 1 : 0 }); } }
      const ar = W.cache.arena; if (ar && ar.flash) ar.flash.intensity = 9 + Math.sin(T * 1.7) * 1.2;
    }
    if (gfx.scene() === (W.cache.arena && W.cache.arena.scene)) W.cache.arena.update(T);
    G.near = (sc === 'hub' || sc === 'hideout') && !G.ui.isOpen() && !G.placing && !G.talk ? near : null;
    tags((sc === 'hub' || sc === 'hideout') ? W.walker.place : null, G.near);
    const pr = $('prompt'), fi = !G.near && sc === 'hideout' && !In.touch ? G.itemFront() : -1; if (G.near) { pr.textContent = (In.usingPad ? '(A) ' : '') + G.near.act; pr.className = 'big'; } else if (fi >= 0) { const p = G.state.items[fi], d = p && G.DECOR_BY[p.id], u = p && G.ROOM_USE && G.ROOM_USE[p.id], t2 = (In.usingPad ? '(A) ' : 'E: ') + (u ? u[0] : 'Move') + ' · ' + (d ? d.name : ''); if (pr.textContent !== t2) pr.textContent = t2; pr.className = 'big'; } else pr.className = 'big hidden';       /* facing a piece at home, the prompt says what it does */
    { const rc = $('roomchip'), on = sc === 'hideout' && !G.placing && !G.ui.isOpen(); rc.className = on ? '' : 'hidden'; if (on) { const t2 = (In.usingPad ? '(View) ' : '') + 'Comfort ' + (G.roomComfort || 0) + ' · ' + G.comfortName(G.roomComfort || 0); if (rc.textContent !== t2) rc.textContent = t2; } }
    { const ob = $('objective'), on = (sc === 'hub' || sc === 'hideout') && !G.ui.isOpen() && !G.placing && !G.talk; ob.className = on ? '' : 'hidden'; if (on && (T * 2 | 0) !== ob._t) { ob._t = T * 2 | 0; const tx = G.objective(); if (ob.textContent !== tx) ob.textContent = tx; } 
      /* the objective line and the comfort chip sit under the top bar wherever it ends: on a phone held upright it can wrap to three rows */
      const tb = $('topbar'), rc = $('roomchip'), port = innerHeight > innerWidth; let y = tb && tb.offsetHeight ? tb.getBoundingClientRect().bottom + 6 : 0;
      if (on && y) { const v = y.toFixed(0) + 'px'; if (ob.style.top !== v) ob.style.top = v; y = ob.getBoundingClientRect().bottom + 6; } else if (ob.style.top) ob.style.top = '';
      if (rc && port && y && rc.className === '' && !In.touch) { const v = y.toFixed(0) + 'px'; if (rc.style.top !== v) rc.style.top = v; } else if (rc && rc.style.top) rc.style.top = ''; }
    $('decorBtn').textContent = In.usingPad ? '(Y) Decorate' : 'Decorate'; $('decorBtn').className = sc === 'hideout' && !G.placing && !G.ui.isOpen() ? '' : 'hidden';
    $('touch').className = In.touch && (sc === 'fight' || ((sc === 'hub' || sc === 'hideout') && !G.placing && !G.ui.isOpen())) ? (sc === 'fight' ? 'fight' : '') : 'hidden';
    gfx.updateFires(T); gfx.updateParticles(dt); gfx.updateFloats(dt);
    // behind a full menu the world is only half-seen: draw it every other frame and give the time back
    { const pn = $('panel'), covered = !pn.classList.contains('hidden') && !G.talk && sc !== 'title' && sc !== 'create' && !/right|cellar|title/.test(pn.className); if (!covered || (fno++ & 1)) gfx.render(); }
  }

  G.applyOpts();
  G.ui.title();
  G.ui.boot();
  requestAnimationFrame(frame);
})();
