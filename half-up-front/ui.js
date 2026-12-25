// Half Up Front: controls, and Brick's paperwork.
'use strict';
const Input = (() => {
  const keys = {}, touch = { mx: 0, mz: 0, use: false, move: false }, $ = id => document.getElementById(id); let lastKind = 'key';
  const K1 = { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], use: ['Space', 'KeyE'], move: ['KeyQ', 'KeyF', 'ShiftLeft'], tl: ['KeyZ'], tr: ['KeyC'], toss: ['KeyR'], find: ['KeyG'], back: ['KeyX'], hand: ['KeyH'], aim: ['KeyT'], zoom: ['KeyB'], here: ['Digit1'], help: ['Digit2'], nice: ['Digit3'], dance: ['Digit4'] };
  const K2 = { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], use: ['Enter', 'Slash'], move: ['ShiftRight', 'Period'], tl: ['BracketLeft', 'Comma'], tr: ['BracketRight', 'Quote'], toss: ['Backspace'], find: ['Backslash'], back: ['Equal'], hand: ['Minus'], aim: [], zoom: [], here: ['Digit7'], help: ['Digit8'], nice: ['Digit9'], dance: ['Digit0'] };
  const on = a => a.some(k => keys[k]), padWas = {}, ALL1 = Object.values(K1).flat(), ALL2 = Object.values(K2).flat();
  // Seats. The first one is always 'p1': the left half of the keyboard, plus a controller if one got there first.
  // 'p2' is the right half of the keyboard. 'pad1' to 'pad4' are controllers, by the number the browser gave them.
  let typed = false, p1Pad = null, padsBlocked = false, lastP1 = 'key', lineT = 0;
  const crew = () => HUF.crew, joined = s => crew().some(c => c.src === s), count = () => crew().filter(c => c.src != null).length;
  // whatever was used last decides what the screen says: thumbs, keys or buttons
  function device(k) { lastKind = k; const c = document.body.classList; c.toggle('pad', k === 'pad'); if (k !== 'key') c.toggle('touch', k === 'touch'); }
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') device('touch'); else if (lastKind === 'pad') device('key'); }, true);
  let capture = null, padBrand = 'x';
  const line = () => { const n = performance.now(); if (n - lineT < 260) return; lineT = n; HUF.nextLine(); }; // two people pressing at once is one press
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const el = document.activeElement, menu = UI.menu(), foreign = el && el !== document.body && !/^(BUTTON|CANVAS)$/.test(el.tagName);
    if (foreign && menu && e.code !== 'Escape') return;
    if ([...ALL1, ...ALL2].includes(e.code)) e.preventDefault(); if (e.repeat) return; keys[e.code] = true; device('key'); Sound.wake();
    if (HUF.S.ph === 'scene') { if (e.code === 'Escape') HUF.skipScene(); else if (['Space', 'Enter', 'KeyE', 'Slash'].includes(e.code)) line(); return; }
    // with two people on one keyboard, P, M and V are too close to somebody's elbow. Escape still pauses
    if (e.code === 'Escape') { if (HUF.opts.photo || UI.playing()) UI.pause(); else UI.out('p1'); return; } if (!joined('p2')) { if (e.code === 'KeyP') UI.pause(); if (e.code === 'KeyM') UI.sound(); if (e.code === 'KeyV' && UI.playing()) HUF.opts.far = !HUF.opts.far; }
    if (UI.lobby()) {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) { typed = true; if (p1Pad != null) { UI.bumpPad(); return; } }
      if (e.code === 'ArrowUp' && !joined('p2')) { UI.join('p2'); return; } if (e.code === 'ArrowDown' && joined('p2')) { UI.leave('p2'); return; }
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { UI.cycle(joined('p2') ? 'p2' : 'p1', e.code === 'ArrowRight' ? 1 : -1); return; } if (e.code === 'KeyA' || e.code === 'KeyD') { UI.cycle('p1', e.code === 'KeyD' ? 1 : -1); return; }
      if (e.code === 'KeyW' || e.code === 'KeyS') return;
    }
    if (e.code === 'Tab') return;
    if (!menu) { if (ALL1.includes(e.code) || ALL2.includes(e.code)) typed = true; return; }
    const d = { KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1] }[e.code]; if (d) UI.steer(d[0], d[1]); else if (['Space', 'Enter', 'KeyE', 'Slash'].includes(e.code)) UI.press();
  });
  // Space and Enter are handled above, once, on the way down. A button that still has focus must not fire a second time
  addEventListener('keyup', e => { keys[e.code] = false; const el = document.activeElement; if (e.code === 'Space' && el && el.tagName === 'BUTTON') e.preventDefault(); }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  function pads() { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); } catch (e) { padsBlocked = true; return []; } }
  const padId = i => 'pad' + (i + 1), padOf = src => src === 'p1' ? p1Pad : /^pad/.test(src || '') ? +src.slice(3) - 1 : null, seated = i => p1Pad === i || joined(padId(i)), padAt = i => pads().find(p => p.index === i), padName = (src, act) => { const i = padOf(src), p = padAt(i); return Pads.WORD[p ? Pads.brand(p) : 'x'][Pads.keysFor(i, act)[0]]; };
  const swallow = () => { Pads.swallow(pads()); for (const k of [...K1.use, ...K1.move, ...K1.toss, ...K2.use, ...K2.move, ...K2.toss]) keys[k] = false; };
  // somebody pressed a button on a controller nobody is using
  function claim(i) {
    device('pad');
    const live = pads().map(p => p.index), lost = crew().map(c => c.src).filter(s => padOf(s) != null && !live.includes(padOf(s)));
    if (lost.length) { if (lost[0] === 'p1') p1Pad = i; else UI.reseat(lost[0], padId(i)); UI.back(); return; } // same person, new socket
    if (!typed && p1Pad == null && !(UI.playing() && count() > 1)) { p1Pad = i; lastP1 = 'pad'; UI.back(); if (!UI.lobby() && !UI.playing()) UI.press(); return; }
    if (UI.lobby()) UI.join(padId(i)); else if (UI.playing()) { if (count() === 1 && p1Pad == null) UI.askWho(i); else UI.dropIn(padId(i)); } else return UI.press();
  }
  function poll() {
    const live = pads(), t = performance.now();
    for (const id in padWas) if (!live.some(p => padId(p.index) === id)) { const i = +id.slice(3) - 1; delete padWas[id]; if (seated(i)) UI.unplugged(p1Pad === i ? 'p1' : id); }
    for (const p of live) {
      const i = p.index, id = padId(i), R = Pads.read(p), src = p1Pad === i ? 'p1' : id, now = { dx: 0, dy: 0 }; for (let k = 0; k < 17; k++) now[k] = R.on(k); const was = padWas[id] || { dx: 0, dy: 0, rep: 0 } /* browsers hide a controller until a button is pressed, so that press has to count */, hit = k => now[k] && !was[k];
      const x = R.L[0] + (now[15] ? 1 : 0) - (now[14] ? 1 : 0), y = R.L[1] + (now[13] ? 1 : 0) - (now[12] ? 1 : 0), flip = (v, w) => v > .6 ? 1 : v < -.6 ? -1 : Math.abs(v) < .35 ? 0 : w; now.dx = flip(x, was.dx); now.dy = flip(y, was.dy); now.rep = was.rep; padWas[id] = now;
      let any = now.dx || now.dy || Math.hypot(...R.R) > .3; for (let k = 0; k < 17; k++) any = any || now[k]; if (any) { padBrand = R.brand; if (p1Pad === i) lastP1 = 'pad'; if (seated(i) || UI.menu()) device('pad'); }
      UI.padLive(i, R);
      if (capture) { for (let k = 0; k < 12; k++) if (hit(k)) { const f = capture; capture = null; f(i, k); break; } continue; }
      const menu = UI.menu(), ph = HUF.S.ph, act = a => Pads.keysFor(i, a).some(hit);
      if (HUF.opts.photo && menu === $('lensbar')) { if (!seated(i)) { if (hit(0) || hit(9)) claim(i); continue; } const F = HUF.opts.photo, a = R.R[0] || R.L[0], b = R.R[1] || R.L[1]; if (a || b) HUF.turnView(src, a * 5, b * 2); const z = R.v(7) - R.v(6); if (Math.abs(z) > .1) F.d = Math.max(1.8, Math.min(11, F.d - z * .09)); if (hit(4)) UI.pose(-1); if (hit(5)) UI.pose(1); if (hit(0)) $('lsnap').click(); if (hit(1) || hit(9) || hit(8)) $('ldone').click(); continue; }
      if (ph === 'scene') { if (hit(0)) line(); if (hit(9) || hit(1)) HUF.skipScene(); if (hit(0) || hit(9)) Sound.wake(); continue; }
      if ((hit(0) || hit(9)) && !seated(i) && !(menu && !UI.lobby() && typed && !UI.lostOne())) { Sound.wake(); claim(i); continue; }
      if (UI.playing() && !menu) { if (!seated(i)) continue; if (act('pause')) UI.pause(src); else if (act('photo')) UI.photoNow(src); continue; }
      if (!menu) continue; if (hit(0) || hit(9)) Sound.wake();
      if (hit(0)) UI.press(); else if (hit(9)) { if (HUF.paused) UI.pause(src); else UI.press(true); } else if (hit(1)) UI.out(src); else if (hit(2)) UI.quick('x'); else if (hit(3)) UI.quick('y'); else if (hit(4) || hit(5)) UI.bumper(src, hit(5) ? 1 : -1);
      if (menu.id === 'panel' && R.R[1]) menu.scrollTop += R.R[1] * 16;
      let dx = now.dx !== was.dx ? now.dx : 0, dy = now.dy !== was.dy ? now.dy : 0; if (dx || dy) now.rep = t + 380; else if ((now.dx || now.dy) && t > now.rep) { dx = now.dx; dy = now.dy; now.rep = t + 130; }
      if ((dx || dy) && UI.menu() && (seated(i) || !UI.lobby())) { if (UI.lobby() && dx && !dy) UI.cycle(src, dx); else UI.steer(dx, dy); }
    }
    UI.legend(padBrand);
  }
  function buzz(src, strong, ms, weak, trig) { const p = padOf(src) != null && (src !== 'p1' || lastP1 === 'pad') && padAt(padOf(src)); if (p) Pads.buzz(p, strong, ms, weak, trig); }
  function read(c) {
    const I = c.inp, y = HUF.opts.far ? 0 : c.yaw || 0; let mx = 0, mz = 0; I.look = I.lookY = 0; for (const k of TAPS) I[k] = false; I.shout = '';
    const kb = K => { const l = on(K.l), r = on(K.r), up = on(K.u), d = on(K.d); mx += r - l; mz += d - up; I.look += on(K.tr) - on(K.tl); for (const k of TAPS) if (on(K[k])) I[k] = true; for (const k of ['here', 'help', 'nice', 'dance']) if (on(K[k])) I.shout = k; if (c.src === 'p1' && (l || r || up || d || I.use)) lastP1 = 'key'; };
    if (c.src === 'p1') { kb(K1); if (!joined('p2')) kb(K2); mx += touch.mx; mz += touch.mz; I.use = I.use || touch.use; I.move = I.move || touch.move; } if (c.src === 'p2') kb(K2);
    const g = padOf(c.src), p = g != null && padAt(g); if (p) {
      const R = Pads.read(p), o = Pads.conf(g), bend = v => Math.sign(v) * Math.pow(Math.abs(v), 1.5) * [.62, 1, 1.5][o.look]; mx += R.L[0]; mz += R.L[1]; I.look += bend(R.R[0]); I.lookY += bend(R.R[1]) * (o.flip ? -1 : 1); for (const k of TAPS) if (R.act(k)) I[k] = true;
      if (o.dpad) { mx += R.b(15) - R.b(14); mz += R.b(13) - R.b(12); } else for (const k in Pads.SHOUT) if (R.b(+k)) I.shout = Pads.SHOUT[k];
    }
    const d = Math.hypot(mx, mz); if (d > 1) { mx /= d; mz /= d; } const s = Math.sin(y), k = Math.cos(y); I.mx = mx * k + mz * s; I.mz = -mx * s + mz * k;
  }
  const TAPS = ['use', 'move', 'toss', 'find', 'back', 'hand', 'aim', 'zoom'], KEYS1 = { use: 'SPACE', move: 'Q', toss: 'R', aim: 'T', find: 'G' }, KEYS2 = { use: 'ENTER', move: 'PERIOD', toss: 'BACKSPACE', aim: '', find: '\\' };
  const byPad = src => padOf(src) != null && (src !== 'p1' || lastP1 === 'pad');
  const label = (c, a) => { a = typeof a === 'string' ? a : a ? 'move' : 'use'; const s = c.src; return byPad(s) ? padName(s, a) : s === 'p1' ? (lastKind === 'touch' ? '' : KEYS1[a]) : KEYS2[a] || ''; };
  // the picture of the button, if this person is holding one
  const glyph = (c, a = 'use') => { if (!byPad(c.src)) return null; const i = padOf(c.src), p = padAt(i); return { b: Pads.keysFor(i, a)[0], br: p ? Pads.brand(p) : 'x' }; };
  // thumbs
  const pad = $('stick'), nub = $('nub'); let id = null, sx = 0, sy = 0;
  const zone = $('zone');
  zone.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; device('touch'); typed = true; id = e.pointerId; sx = e.clientX; sy = e.clientY; pad.style.left = sx + 'px'; pad.style.top = sy + 'px'; pad.classList.add('on'); try { zone.setPointerCapture(id); } catch (x) { } Sound.wake(); });
  zone.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let dx = e.clientX - sx, dy = e.clientY - sy; const d = Math.hypot(dx, dy), m = 46; if (d > m) { dx *= m / d; dy *= m / d; } nub.style.transform = `translate(${dx}px,${dy}px)`; touch.mx = Math.hypot(dx, dy) < 8 ? 0 : dx / m; touch.mz = Math.hypot(dx, dy) < 8 ? 0 : dy / m; });
  const up = e => { if (e.pointerId !== id) return; id = null; touch.mx = touch.mz = 0; nub.style.transform = ''; pad.classList.remove('on'); }; zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
  for (const [b, k] of [['bUse', 'use'], ['bMove', 'move']]) { const el = $(b); el.addEventListener('pointerdown', e => { e.preventDefault(); if (e.pointerType !== 'mouse') { device('touch'); typed = true; } touch[k] = true; el.classList.add('dn'); Sound.wake(); }); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(x, () => { touch[k] = false; el.classList.remove('dn'); }); el.addEventListener('contextmenu', e => e.preventDefault()); }
  // drag anywhere that is not a control to look around
  let did = null, dx0 = 0, dy0 = 0, who = 'p1'; const cvs = $('cv'); cvs.addEventListener('pointerdown', e => { did = e.pointerId; dx0 = e.clientX; dy0 = e.clientY; const v = HUF.views; { const h = v.find(q => e.clientX / innerWidth >= q.x && e.clientX / innerWidth < q.x + q.w && 1 - e.clientY / innerHeight >= q.y && 1 - e.clientY / innerHeight < q.y + q.h); who = h && h.c ? h.c.src : 'p1'; } if (e.pointerType !== 'mouse') device('touch'); try { cvs.setPointerCapture(did); } catch (x) { } Sound.wake(); });
  cvs.addEventListener('pointermove', e => { if (e.pointerId !== did) return; HUF.turnView(who, e.clientX - dx0, e.clientY - dy0); dx0 = e.clientX; dy0 = e.clientY; });
  cvs.addEventListener('wheel', e => { const p = HUF.opts.photo; if (p) { e.preventDefault(); p.d = Math.max(1.8, Math.min(11, p.d + e.deltaY * .006)); } }, { passive: false }); for (const x of ['pointerup', 'pointercancel']) cvs.addEventListener(x, e => { if (e.pointerId === did) did = null; });
  if (matchMedia('(pointer:coarse)').matches) device('touch');
  return { poll, read, label, glyph, swallow, pads, padAt, seated, count, joined, buzz, set capture(f) { capture = f; }, get capture() { return capture; }, get brand() { return padBrand; }, byPad, padOf, get blocked() { return padsBlocked; }, get p1Pad() { return p1Pad; }, set p1Pad(v) { p1Pad = v; lastP1 = v == null ? 'key' : 'pad'; }, get typed() { return typed; }, set typed(v) { typed = v; } };
})();

const UI = (() => {
  const $ = id => document.getElementById(id), P = $('panel'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = s => esc(HUF.clean(s)), money = n => '$' + Math.round(n).toLocaleString('en-US');
  let go = null, noteT, openAt = 0, shut = 0, first = 0;
  // Menus work from anything: keys, sticks, thumbs. When one pops up, whoever is still hammering the work button has to let up first
  const menu = () => !$('lensbar').hidden ? $('lensbar') : !P.hidden ? P : null, picks = m => [...m.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent);
  const lobby = () => HUF.S.ph === 'select' && P.classList.contains('select');
  const cur = m => { const l = picks(m), e = document.activeElement; return l.includes(e) ? e : m.querySelector('[data-go]') || (m.id === 'lensbar' ? $('lsnap') : l[0]); };
  function steer(dx, dy) {
    const m = menu(); if (!m) return; const from = cur(m); if (!from) return; if (dx && from.nudge) { document.body.classList.add('steer'); from.focus({ preventScroll: true }); from.nudge(dx); return; }
    if (dy && P.dataset.list && m === P) { const l = picks(m), e = l[l.indexOf(from) + dy]; document.body.classList.add('steer'); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); Sound.fx('grab'); } return; } /* a list with two columns is still one list */ const a = from.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, low = 1e9;
    for (const b of picks(m)) { if (b === from) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, al = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx); if (al < 8 || (dx && off > a.height * .8 + 8)) continue; const v = al + off * (dx ? 3 : .6); if (v < low) { low = v; best = b; } }
    document.body.classList.add('steer'); if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); Sound.fx('grab'); } else if (dy) { from.focus({ preventScroll: true }); m.scrollBy({ top: dy * 150, behavior: 'smooth' }); }
  }
  function out(src) { if (Input.capture) return; if (lobby()) { if (people.length > 1 && src !== 'p1') return leave(src); Sound.fx('grab'); HUF.titleScene(); return title(); } if (away) { Sound.fx('grab'); away(); } }
  function quick(k) { const b = lobby() ? $(k === 'x' ? 'trunk' : 'mood') : k === 'x' ? $('psave') : null; if (b) b.click(); }
  function bumper(src, d) { if (lobby()) return cycle(src, d); const b = $('nxt'); if (b) b.click(); }
  const pose = d => { const n = HUF.POSES; HUF.lens.pose = (HUF.lens.pose + d + n) % n; HUF.strike(); Sound.fx('grab'); };
  // what the buttons do right now, along the bottom, for people holding one
  let legendWas = '';
  function legend(br) {
    const m = document.body.classList.contains('pad') && menu(), L = !m || Input.capture ? [] : m.id === 'lensbar' ? [[0, 'Take it'], [7, 'Closer'], [6, 'Farther'], [5, 'Pose'], [11, 'Move around'], [1, 'Done']]
      : lobby() ? [[0, 'Select'], [5, 'Change character'], [2, 'Hats'], [3, 'Difficulty'], [1, people.length > 1 ? 'Leave' : 'Back']] : [[0, 'Select'], ...(P.dataset.list ? [[10, 'Change']] : []), ...($('nxt') ? [[5, 'Next person']] : []), ...($('psave') ? [[2, 'Save photo']] : []), ...(P.scrollHeight > P.clientHeight + 8 ? [[11, 'Scroll']] : []), ...(away ? [[1, 'Back']] : [])];
    const h = L.map(([b, t]) => `<span>${Pads.html(b, br)}${t}</span>`).join(''); if (h !== legendWas) { legendWas = h; $('legend').innerHTML = h; $('legend').hidden = !h; }
  }
  function press(main) {
    const m = menu(); if (!m) return; const t = performance.now(); if (t < openAt) { if (t < shut) openAt = Math.min(shut, t + 380); return; }
    const b = main ? m.querySelector('[data-go]') : cur(m); if (b) b.click(); else if (go) go();
  }
  let away = null; // where B goes
  function show(html, cls, next, back) { away = back || null; Input.capture = null; delete P.dataset.pad; delete P.dataset.list; P.className = cls || ''; P.innerHTML = html; P.hidden = false; P.scrollTop = 0; go = next || null; { const t = performance.now(), w = /select/.test(cls || '') ? 220 : /shot/.test(cls || '') ? 800 : 280; openAt = t + w; shut = t + 2600; } const b = P.querySelector('[data-go]'); if (b && next) b.onclick = next; if (b && !document.body.classList.contains('touch')) b.focus({ preventScroll: true }); }
  const hide = () => { Input.swallow(); away = null; Input.capture = null; delete P.dataset.pad; delete P.dataset.who; P.hidden = true; P.innerHTML = ''; go = null; if (document.activeElement) document.activeElement.blur(); };
  const playing = () => ['fight', 'build', 'open', 'collapse', 'holds'].includes(HUF.S.ph) && !HUF.paused;
  const btn = (t, a = 'data-go', c = '') => `<button type="button" ${a} class="${c}">${t}</button>`;

  function title() {
    const sv = HUF.store.get();
    show(`<h1 aria-label="Half Up Front"></h1><div class="blurb"><p class="tag">Brick opens a business. You build half of it out of the last one. Try to make rent before it falls down.</p>
      <div class="row">${sv ? btn((sv.season > 1 ? 'Season ' + sv.season + ': ' : 'Continue: ') + esc(BIZ[sv.i].name.toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase())), 'id="cont"') : ''}${btn(sv ? 'New season' : 'Open for business', 'data-go', sv ? 'alt' : '')}${btn('One job', 'id="one"', 'alt')}${btn('Settings', 'id="set"', 'alt')}${btn('Controller', 'id="ctl"', 'alt')}</div>
      <p class="fine">A Mistake Bay game. One to four players on one screen. Crude, loud, and not for kids.</p></div>`, 'title', () => { Sound.wake(); Sound.song('title'); select(null); });
    $('set').onclick = () => { Sound.wake(); settings(title); }; $('ctl').onclick = () => { Sound.wake(); padPanel(null, title); }; $('one').onclick = () => { Sound.wake(); Sound.song('title'); jobs(); };
    if (sv) $('cont').onclick = () => { Sound.wake(); Sound.song('title'); select(sv); };
  }
  let pending = null, twist = '';
  function jobs() {
    show(`<div class="paper"><header><b>Pick a bad idea</b><span>No strikes, no season</span></header><p class="where">Tonight's problem: <button type="button" id="tw" class="alt small"></button></p><div class="jobs">${BIZ.map((b, i) => `<button type="button" class="job" data-i="${i}" style="background:${b.colors[0]};color:${b.colors[1]}"><b>${esc(b.short)}</b></button>`).join('')}</div><div class="row">${btn('Junk fight', 'id="brawl"')}${btn('Training shift', 'id="train"', 'alt')}${btn('Back', 'data-go', 'alt')}</div></div>`, 'mid', title);
    $('brawl').onclick = () => select(HUF.newFight()); $('train').onclick = () => { const r = HUF.newRun(); r.single = true; r.train = true; r.twist = 'none'; select(r); };
    const opt = ['', 'none', ...Object.keys(TWISTS)], nm = () => $('tw').textContent = !twist ? 'Surprise me' : twist === 'none' ? 'None' : TWISTS[twist].name; nm(); $('tw').onclick = () => { twist = opt[(opt.indexOf(twist) + 1) % opt.length]; nm(); Sound.fx('grab'); };
    away = title; P.querySelectorAll('.job').forEach(b => b.onclick = () => { const i = +b.dataset.i, r = HUF.newRun(); r.i = i; r.single = true; r.twist = twist; r.pile = HUF.stock(i); select(r); });
  }
  // who is playing whom. Bots take whatever is left
  let people = [{ src: 'p1', key: 'zeke' }], showing = 'zeke';
  const hired = k => !HERO[k].jobs || HUF.jobsDone >= HERO[k].jobs, seatNo = src => people.findIndex(p => p.src === src) + 1, who = s => people.length < 2 ? 'You' : 'Player ' + seatNo(s);
  const kit = src => Input.byPad(src) ? 'Controller ' + (Input.padOf(src) + 1) : src === 'p2' ? 'Arrows, Enter' : document.body.classList.contains('touch') ? 'Touch' : 'WASD, Space';
  // everybody who has a seat, and how to get one
  const seats = () => { const t = document.body.classList.contains('touch'), l = people.map(p => `<button type="button" class="seat" data-seat="${p.src}" style="--c:${HERO[p.key].color}" ${people.length > 1 ? `aria-label="${who(p.src)} leaves"` : 'disabled'}><b>${people.length > 1 ? 'Player ' + seatNo(p.src) : 'You'}</b><i>${kit(p.src)}</i></button>`);
    if (people.length < 4) l.push(`<div class="seat open"><b>${people.length < 2 ? 'Player 2?' : 'Room for more'}</b><i>${[!t && Input.p1Pad != null && 'W', !t && !people.some(p => p.src === 'p2') && 'Up arrow', !Input.blocked && Pads.html(0, Input.brand) + ' on a controller'].filter(Boolean).join(', or ') || 'Four at most'}</i></div>`); return `<div class="seats">${l.join('')}</div>`; };
  const refresh = () => { if (lobby()) cards(); else if (P.dataset.who) shift(); };
  function setSrc(from, to) { const p = people.find(p => p.src === from), c = HUF.crew.find(c => c.src === from); if (p) p.src = to; if (c) c.src = to; }
  function reseat(from, to) { setSrc(from, to); }
  // the keyboard wants the first seat back: the controller that had it keeps its character and moves over
  function bumpPad() { if (people.length > 3) return; const i = Input.p1Pad, key = ORDER.find(k => hired(k) && !people.some(p => p.key === k)); if (!key) return; setSrc('p1', 'pad' + (i + 1)); Input.p1Pad = null; people.push({ src: 'p1', key }); showing = key; Sound.fx('boing'); refresh(); }
  function leave(src) {
    if (people.length < 2 || !people.some(p => p.src === src)) return; const crew = HUF.crew, off = c => { if (c) { c.src = null; c.job = null; c.inp.use = c.inp.move = false; c.inp.mx = c.inp.mz = 0; } }; Sound.fx('grab');
    if (src === 'p1') { const n = people.find(p => p.src !== 'p1'), i = Input.padOf(n.src); off(crew.find(c => c.src === 'p1')); people = people.filter(p => p.src !== 'p1'); setSrc(n.src, 'p1'); Input.p1Pad = i; if (i != null) Input.typed = false; showing = n.key; } else { off(crew.find(c => c.src === src)); people = people.filter(p => p.src !== src); }
    refresh();
  }
  // a friend walks in halfway through: they take over one of the bots
  function dropIn(src) { const c = HUF.crew.find(c => c.src == null && !(c.stun > 0)) || HUF.crew.find(c => c.src == null); if (!c || people.some(p => p.src === src)) return; people = people.filter(p => p.key !== c.key); people.push({ src, key: c.key }); c.src = src; c.job = null; c.yaw = 0; HUF.hello(c); Sound.fx('boing'); note(`Player ${seatNo(src)} is ${c.hero.name} now.`); hud(); }
  function unplugged(src) { if (playing()) pause(src); if (HUF.paused && !P.hidden) { const w = P.querySelector('.cheat') || P.querySelector('.where') || P.querySelector('.binds') || P.querySelector('table'); if (w) w.insertAdjacentHTML('beforebegin', `<p class="rule tw" id="lost"><b>${who(src)}'s controller came unplugged.</b> Plug it back in and press a button. Or open Players and hand ${HERO[(people.find(p => p.src === src) || people[0]).key].name} to a bot.</p>`); } else refresh(); }
  function back() { const l = $('lost'); if (l) l.remove(); refresh(); }
  const lostOne = () => !!$('lost');
  // you were playing alone and a controller woke up. Is that you, or a friend?
  function askWho(i) {
    HUF.pause(true); document.body.classList.add('paused'); Sound.fx('grab'); const done = f => () => { HUF.pause(false); document.body.classList.remove('paused'); hide(); f(); }, me = HUF.crew.find(c => c.src === 'p1');
    show(`<div class="paper"><header><b>Who is holding that?</b><span>Controller ${i + 1}</span></header><p class="where">Somebody just picked up a controller.</p><div class="col">${btn('Me. I am still ' + esc(me.hero.name) + '.')}${btn('A friend. They take over a bot.', 'id="frnd"', 'alt')}</div></div>`, 'mid ask', done(() => { Input.p1Pad = i; hud(); note(`You are on the controller now.`); }), done(() => { })); $('frnd').onclick = done(() => dropIn('pad' + (i + 1)));
  }
  // ---- the controller page ----
  let watching = 0;
  function padPanel(src, back) {
    const live = Input.pads(), own = src && Input.padOf(src); if (own != null) watching = own; else if (live.length && !live.some(p => p.index === watching)) watching = live[0].index; const i = watching, p = Input.padAt(i), br = p ? Pads.brand(p) : 'x', c = Pads.conf(i), again = () => padPanel(null, back), keep = (el, f) => { const id = el; f(); again(); const b = P.querySelector(`[data-k="${id}"]`); if (b) b.focus({ preventScroll: true }); };
    const row = ([a, t]) => `<button type="button" class="bind" data-k="${a}"><span>${t}</span><i>${Pads.keysFor(i, a).map(b => Pads.html(b, br)).join('')}</i></button>`, opt = (k, t, v) => `<button type="button" class="bind" data-k="o-${k}"><span>${t}</span><b>${v}</b></button>`;
    show(`<div class="paper"><header><b>Controller${live.length > 1 ? ' ' + (i + 1) : ''}</b><span>${p ? { x: 'Xbox', s: 'PlayStation', n: 'Nintendo' }[br] + ' layout' : Input.blocked ? 'Not allowed in this view' : 'None yet'}</span></header>
      ${p ? '' : `<p class="where"><b>${Input.blocked ? 'This view does not let the game see controllers. Open it in its own browser tab.' : 'Plug in or pair a controller, then press any button on it.'}</b></p>`}
      <div class="padgrid"><div>${Pads.picture(br)}<p class="where">Press things. They light up.${live.length > 1 ? ' ' + btn('Next controller', 'data-k="next" id="nextpad"', 'alt small') : ''}</p>
        <div class="binds">${opt('look', 'Look speed', ['Slow', 'Normal', 'Fast'][c.look])}${opt('flip', 'Look up and down', c.flip ? 'Flipped' : 'Normal')}${opt('vib', 'Vibration', ['Off', 'Low', 'Full'][c.vib])}${opt('sticks', 'Sticks', c.sticks ? 'Swapped' : 'Normal')}${opt('dead', 'Stick dead zone', ['Small', 'Normal', 'Large'][c.dead])}${opt('dpad', 'D-pad', c.dpad ? 'Walks' : 'Shouts')}</div></div>
      <div><div class="binds">${Pads.ACTIONS.map(row).join('')}<p class="where">${c.dpad ? 'The D-pad walks.' : `D-pad: ${Pads.html(12, br)} over here ${Pads.html(15, br)} help ${Pads.html(14, br)} nice ${Pads.html(13, br)} dance`}</p></div></div></div>
      <div class="row">${btn('Done')}${btn('Put it all back', 'id="rst"', 'alt')}</div></div>`, 'mid wide', back, back);
    P.dataset.pad = 1; const top = P.querySelector('.padgrid'); P.querySelectorAll('[data-k^="o-"]').forEach(b => b.onclick = () => { const k = b.dataset.k.slice(2), n = { look: 3, vib: 3, dead: 3 }[k] || 2; keep(b.dataset.k, () => Pads.set(i, { [k]: (+c[k] + 1) % n })); Sound.fx('grab'); if (k === 'vib' && p) Pads.buzz(p, .8, 260); });
    P.querySelectorAll('.bind:not([data-k^="o-"])').forEach(b => b.onclick = () => { if (!p) { Sound.fx('no'); return; } b.classList.add('wait'); b.querySelector('i').textContent = 'Press a button'; Input.capture = (j, k) => { if (j === i) { Pads.bind(i, b.dataset.k, k); Sound.fx('fixed'); } Input.swallow(); keep(b.dataset.k, () => { }); }; });
    $('rst').onclick = () => { Pads.reset(i); Sound.fx('fixed'); again(); }; if ($('nextpad')) $('nextpad').onclick = () => { const l = live.map(p => p.index); watching = l[(l.indexOf(i) + 1) % l.length]; again(); };
    padPanel.redo = again; padPanel.had = !!p;
  }
  function padLive(i, R) { if (!P.dataset.pad) return; if (!padPanel.had) { watching = i; padPanel.redo(); return; } if (i === watching) { const s = P.querySelector('.padpic'); if (s) Pads.light(s, R); } }
  function shift() { // pause menu: who is on shift
    const bots = HUF.crew.filter(c => c.src == null), t = document.body.classList.contains('touch');
    show(`<div class="paper"><header><b>Who's on shift</b><span>${people.length} of 4</span></header><p class="where">${bots.length ? 'A friend can take over a bot at any time.' : 'Everybody is a person. That is on you.'}</p><div class="col">${people.map(p => `<div class="mate" style="--c:${HERO[p.key].color}"><b>${who(p.src)}: ${HERO[p.key].name}</b><i>${kit(p.src)}</i>${people.length === 2 && p.src !== 'p1' && Input.padOf(p.src) != null && Input.p1Pad == null ? btn('This is also Player 1', `data-same="${p.src}"`, 'alt small') : ''}${people.length > 1 ? btn('Leave', `data-off="${p.src}"`, 'alt small') : ''}</div>`).join('')}
      ${bots.length && !t && !people.some(p => p.src === 'p2') ? btn('Add a player on the arrow keys', 'id="addk"', 'alt') : ''}${btn('Back')}</div><p class="where">${Input.blocked ? 'This view does not allow controllers. Try opening the game in its own browser tab.' : bots.length ? 'Controllers: press ' + Pads.html(0, Input.brand) + ' while the game is running to jump in.' : ''}</p></div>`, 'mid', () => { delete P.dataset.who; smoke(); });
    away = go; P.dataset.who = 1; P.querySelectorAll('[data-same]').forEach(b => b.onclick = () => { const i = Input.padOf(b.dataset.same); leave(b.dataset.same); Input.p1Pad = i; shift(); }); P.querySelectorAll('[data-off]').forEach(b => b.onclick = () => leave(b.dataset.off)); if ($('addk')) $('addk').onclick = () => { Input.typed = true; dropIn('p2'); shift(); };
  }
  function team() { const keys = people.map(p => p.key); for (const k of ORDER) if (keys.length < 4 && !keys.includes(k) && hired(k)) keys.push(k); return ORDER.filter(k => keys.includes(k)).map(key => ({ key, src: (people.find(p => p.key === key) || {}).src || null })); }
  function select(sv) {
    pending = sv; HUF.mode('select'); Sound.fx('place');
    HUF.S.marquee.visible = false; HUF.S.brick.z = -20; HUF.S.brick.pup.root.visible = false; HUF.S.beef.x = 6.4; HUF.S.pieces.forEach(p => p.fire = 0); cards();
  }
  function pickFor(src, key) { const me = people.find(p => p.src === src); if (!me || !hired(key) || people.some(p => p.key === key && p !== me)) return false; me.key = key; if (src === 'p1') showing = key; cards(); const c = HUF.crew.find(c => c.key === key); if (c) { c.dance = 1; setTimeout(() => c.dance = 0, 900); Sound.voice(key, 'Hey hey hey.', 1); } return true; }
  function cycle(src, dir) { const me = people.find(p => p.src === src); if (!me) return; let i = ORDER.indexOf(me.key); for (let n = 0; n < ORDER.length; n++) { i = (i + dir + ORDER.length) % ORDER.length; if (pickFor(src, ORDER[i])) { Sound.fx('boing'); return; } } }
  function join(src) { if (people.length > 3 || people.some(p => p.src === src)) return; const key = ORDER.find(k => hired(k) && !people.some(p => p.key === k)); if (!key) return; people.push({ src, key }); Sound.fx('boing'); cards(); }
  function cards() {
    const tm = team(), t = document.body.classList.contains('touch'), h = HERO[showing], had = lobby() && document.activeElement && document.activeElement.id; HUF.lineup(tm);
    show(`<h2>Who's working?</h2><div class="cards">${ORDER.map((k, i) => { const x = HERO[k], m = tm.find(q => q.key === k), ok = hired(k); return `<button type="button" class="pick${m && m.src ? ' me' : ''}${ok ? '' : ' no'}${k === showing ? ' on' : ''}" data-i="${i}" style="--c:${x.color}"><b>${ok ? x.name : '???'}</b><i>${m && m.src ? who(m.src) : m ? 'Bot' : ok ? 'Off today' : x.jobs + (x.jobs > 1 ? ' jobs' : ' job')}</i></button>`; }).join('')}</div>
      ${seats()}<p class="about" style="--c:${h.color}">${hired(showing) ? `<b>${h.name}.</b> ${h.does} <em>${h.but}.</em>` : `<b>Not hired yet.</b> Finish ${h.jobs} ${h.jobs > 1 ? 'jobs' : 'job'} and they'll show up. You've finished ${HUF.jobsDone}.`}</p>
      <div class="row">${btn('Clock in')}${btn('Hats: ' + money(HUF.career().wallet), 'id="trunk"', 'alt')}${btn((MOODS[HUF.career().mood] || MOODS.normal).name, 'id="mood"', 'alt')}</div><p class="fine">${t && people.length < 2 ? 'Tap who you want to be. Bots cover the rest.' : people.length > 1 ? 'Left and right to choose. Bots cover the rest.' : 'Click, or A and D, to choose. Bots cover the rest.'}</p>`, 'select', begin);
    P.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => leave(b.dataset.seat)); HUF.S.trunk = 0; $('trunk').onclick = trunk; $('mood').onclick = () => { const c = HUF.career(), k = Object.keys(MOODS); c.mood = k[(k.indexOf(c.mood || 'normal') + 1) % k.length]; HUF.keep(c); Sound.fx('grab'); $('mood').textContent = MOODS[c.mood].name; }; if (had && $(had)) $(had).focus({ preventScroll: true });
    P.querySelectorAll('.pick').forEach(b => b.onclick = () => { const k = ORDER[+b.dataset.i], o = people.find(p => p.key === k); Sound.wake(); showing = k; if (Input.p1Pad == null) Input.typed = true; if (o && o.src !== 'p1') { Sound.fx('no'); cards(); return; } if (!hired(k)) { Sound.fx('no'); cards(); return; } Sound.fx('boing'); if (!pickFor('p1', k)) cards(); });
  }
  // Brick's trunk: hats, on top of whatever hat they already have
  let fit = null;
  function trunk(note) {
    HUF.S.trunk = 1; const c = HUF.career(), me = HUF.crew.find(q => q.key === fit) || HUF.crew.find(q => q.src === 'p1'), k = me.key, on = c.wear[k];
    show(`<div class="paper"><header><b>Brick's trunk</b><span>Your pocket: ${money(c.wallet)}</span></header><p class="where">${typeof note === 'string' ? '<b class="bro">' + esc(note) + '</b>' : 'Money you keep instead of banking ends up here. ' + HERO[k].name + ' is trying things on.'}</p>
      <div class="hats">${Object.keys(HATS).map(id => { const h = HATS[id], own = c.hats.includes(id); return `<button type="button" class="hat${on === id ? ' on' : ''}" data-h="${id}" ${own || c.wallet >= h.cost ? '' : 'data-poor="1"'}><b>${esc(h.name)}</b><i>${on === id ? 'Wearing it' : own ? 'Yours' : money(h.cost)}</i></button>`; }).join('')}</div><div class="row">${btn('Done')}${btn('Next person', 'id="nxt"', 'alt')}</div></div>`, 'mid', () => { fit = null; cards(); });
    away = () => { fit = null; cards(); }; fit = k; HUF.S.trunk = k; $('nxt').onclick = () => { fit = HUF.crew[(HUF.crew.indexOf(me) + 1) % HUF.crew.length].key; Sound.fx('grab'); trunk(); };
    P.querySelectorAll('.hat').forEach(b => b.onclick = () => { const id = b.dataset.h, h = HATS[id], own = c.hats.includes(id); if (!own && c.wallet < h.cost) { Sound.fx('no'); trunk(`Bro, that's ${money(h.cost)}. You've got ${money(c.wallet)}, bro.`); return; } if (!own) { c.wallet -= h.cost; c.hats.push(id); Sound.fx('till'); } else Sound.fx('grab'); if (on === id) delete c.wear[k]; else c.wear[k] = id; HUF.keep(c); HUF.dress1(me); me.dance = 1; setTimeout(() => me.dance = 0, 900); trunk(own ? null : h.line); if (!own) Sound.voice('brick', h.line, 1); });
  }
  function begin() { HUF.S.trunk = 0; HUF.run = pending || HUF.newRun(); HUF.startBiz(HUF.run.i); }

  function pitch() {
    const S = HUF.S, b = S.biz, r = HUF.run, n = b.brings.length;
    const how = { spill: 'Spills. Mop them or slip in them.', goat: 'Goats. They eat walls. Shoo them.', fire: 'Fire. Stomp it before it spreads.', dark: 'The power goes. Hit the generator.', thief: 'Thieves go for the till. Run into them.', reed: 'Reedkin come up the drains for the noise. Bonk them.', wear: S.i ? '' : 'Things come loose. Tape them.' };
    // he actually says it
    { const me = S; let t = .35; for (const l of [...b.pitch, ...(S.twist ? [TWISTS[S.twist].say] : [])]) { setTimeout(() => { if (HUF.S === me && me.ph === 'pitch' && !HUF.paused) me.brick.talk = Sound.voice('brick', l, 1); }, t * 1000); t += .5 + (l.match(/[aeiouy]+/gi) || []).length * .145; } }
    show(`<div class="paper"><header><b>Brick's Whatever, LLC</b><span>${r.single ? 'One job' : (r.season > 1 ? 'Season ' + r.season + ', job ' : 'Job ') + (S.i + 1) + ' of 7'}</span></header><h2 style="background:${b.colors[0]};color:${b.colors[1]}">${esc(b.name)}</h2><p class="where">${esc(b.where)}, ${b.clock}</p>
      <div class="says">${[...b.pitch, ...(S.twist ? [TWISTS[S.twist].say] : [])].map(l => `<p>${say(l)}</p>`).join('')}</div>
      <table><tr><td>${n ? esc(b.half) + ', ' + n + ' pieces' : 'Delivery'}</td><td>${n ? 'Paid' : 'None'}</td></tr><tr><td>From Brickland, whatever you saved</td><td>${S.pieces.filter(p => p.state === 'pile').length} pieces</td></tr><tr><td>The other half, due at closing</td><td><b>${money(S.due)}</b></td></tr></table>
      ${b.rule === 'all' ? '<p class="rule"><b>How it works:</b> it changes every sixteen seconds. You have done all of these before.</p>' : `<p class="rule"><b>How it works:</b> ${RULES[b.rule].how}</p>`}${S.twist ? `<p class="rule tw"><b>Tonight: ${esc(TWISTS[S.twist].name)}.</b> ${TWISTS[S.twist].how}</p>` : ''}<ul>${Object.keys(b.mix).filter(k => how[k]).map(k => `<li>${how[k]}</li>`).join('')}${S.i === 6 ? '<li><b>To keep it up: five walls standing, the invoice paid, and nobody enormous outside.</b></li>' : ''}</ul>
      <div class="row">${btn(S.i === 6 ? 'One more time' : 'Fine, Brick')}</div></div>`, 'mid shot', () => { hide(); HUF.startBuild(); });
  }
  function hud() { const S = HUF.S; $('biz').textContent = S.biz.short; $('due').textContent = money(S.due); const me = HUF.crew.find(c => c.src === 'p1'); $('bMove').firstElementChild.textContent = me ? me.hero.move : ''; $('bMove').style.setProperty('--c', me ? me.hero.color : '#fff'); $('bMove').hidden = !me; coach.n = 0; }
  const put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  function tick() {
    const S = HUF.S; if (!playing()) return; const t = Math.max(0, Math.ceil(S.t)); put($('clock'), S.ph === 'holds' ? '' : t < 60 ? '0:' + String(t).padStart(2, '0') : '1:' + String(t - 60).padStart(2, '0')); $('clock').classList.toggle('hot', t <= 10);
    put($('phase'), { build: 'Build', open: 'Open', collapse: 'Salvage', holds: 'Shh', fight: S.sudden ? 'Next hit' : S.t <= 20 ? 'Double' : 'Fight' }[S.ph]); put($('till'), money(S.till)); $('bar').style.width = Math.min(100, S.till / S.due * 100) + '%'; $('bar').classList.toggle('ok', S.till >= S.due);
    if (S.ph === 'fight') { const l = HUF.crew.slice().sort((a, b) => S.score[b.key] - S.score[a.key]), h = l.map(c => `<b style="--c:${c.hero.color}">${c.hero.name} <i>${S.score[c.key]}</i></b>`).join(''); if ($('scores').dataset.h !== h) { $('scores').dataset.h = h; $('scores').innerHTML = h; } }
    const me = HUF.crew.find(c => c.src === 'p1'); if (me) { $('bMove').style.setProperty('--k', (me.cd / me.hero.cd * 100) + '%'); put($('bUse').firstElementChild, me.tgt ? me.tgt.label.split(' +')[0] : me.carry.length ? S.ph === 'fight' ? 'Throw' : 'Drop' : 'Use'); }
    const R0 = S.ph === 'open' && RULES[S.rule]; put($('rule'), !R0 ? '' : S.rule === 'air' ? 'Air ' + Math.round(S.air * 100) + '%' : S.rule === 'plate' ? (Input.count() > 1 ? 'Plates' : 'Plates ' + ((me && me.plates) || 0) + '/3') : S.rule === 'beef' ? (S.beef.on ? 'Beef is working' : S.beef.rest > 0 ? 'Beef is on break' : 'Beef is free') : R0.chip); $('rule').hidden = !R0;
    coach(S, me);
    document.body.classList.toggle('split', HUF.views.length > 1 && HUF.views[0].w < 1);
  }
  function coach(S, me) {
    let t = ''; const touch = document.body.classList.contains('touch'), empt = S.slots.filter(s => !s.piece), ppl = HUF.crew.filter(c => c.src != null).sort((a, b) => seatNo(a.src) - seatNo(b.src)), list = l => l.length > 2 ? l.slice(0, -1).join(', ') + ' or ' + l[l.length - 1] : l.join(' or '), keysOf = m => list([...new Set(ppl.map(c => { const g = Input.glyph(c, m); if (g) return '{{' + g.b + g.br + '}}'; const l = Input.label(c, m); return l === 'BACKSPACE' ? 'Backspace' : l === 'SPACE' ? 'Space' : l === 'ENTER' ? 'Enter' : l === 'PERIOD' ? 'Period' : l; }).filter(Boolean))]), us = touch ? 'the big button' : keysOf('use'), mv = touch ? 'the small button' : keysOf('move'), th = touch ? 'Let go while running' : 'Press ' + keysOf('toss'); S.coachCash = false;
    if (S.ph === 'build') t = !me ? '' : me.carry.length ? (empt.length ? 'Carry it to an empty outline. Yellow outlines serve customers, white ones hold the place up. Anything goes anywhere.' : 'Everything is full. Drop it.') : empt.length ? (S.i < 2 ? `Grab junk from the blue tarp or the pallet with ${us}.` : 'Fill the outlines.') : 'It stands. Kind of. Hold ' + us + ' at the till to open early.';
    if (S.ph === 'build' && ppl.length > 1 && !S.teach && S.i < 3 && S.t < 34 && S.t > 25) t = th + ' to throw junk to each other. Face it to catch it. Look away and it hurts.';
    if (S.ph === 'open' && ppl.length > 1 && S.i === 1 && S.dur - S.t > 15 && S.dur - S.t < 24) t = 'Stand together with empty hands for a high five. You both work faster for a while.';
    if (S.ph === 'open' && S.i === 0 && me) { const e = S.dur - S.t; if (e < 14) t = `Stand by a customer at the front of a line and hold ${us}.`; else if (e < 30) { t = 'They throw money on the floor. Walk over it, then walk it to the till.'; S.coachCash = true; } else if (e < 44) t = 'When something leans, hold ' + us + ' to tape it. Beef always knows which one is next.'; else if (e < 56) t = ppl.length > 1 ? `Everybody has their own move: ${mv}.` : `Your move is ${me.hero.move}: ${mv}.`; else if (e < 70) t = "Cash you don't bank stays in your pocket. The credits will mention it."; }
    if (S.ph === 'open' && me && RULES[S.rule]) { const lim = S.i === 6 ? 5 : S.i === 0 ? 0 : 15; if (S.ruleT < lim) t = RULES[S.rule].coach.replace('{use}', us); if (S.i === 0 && S.dur - S.t > 14 && S.dur - S.t < 22) t = RULES.air.coach.replace('{use}', us); }
    if (S.ph === 'fight') { const e = S.dur - S.t; t = S.sudden ? 'Next hit wins.' : e < 7 ? `Grab junk with ${us}. ${touch ? 'Press it again' : th} to throw it at somebody.` : e < 14 ? 'Face a throw with empty hands and you catch it. That is worth two.' : e < 21 && me ? FIGHT.moves[me.key][0] + ': ' + FIGHT.moves[me.key][1] : ''; if (e >= 14 && e < 21 && ppl.length > 1) t = `Everybody has a move: ${mv}.`; }
    if (S.ph === 'collapse' && S.boom) t = `Saved ${S.pieces.filter(p => p.state === 'pile').length}. ` + (me && me.carry.length ? 'Get it to the blue tarp.' : 'Grab anything and run. ' + th + ' to throw it.');
    const C = $('coach'), tr = S.teach && TRAINING[S.teach.i]; C.classList.toggle('lesson', !!tr);
    if (tr && me) { const show = S.teach.pause > 0 ? '' : tr.text.replace('Let go while running', th).replace('{use}', us).replace('{move}', mv).replace(' for yours: {name}', ppl.length > 1 ? ' for yours' : ': ' + me.hero.move).replace('{walk}', touch ? 'Left thumb to walk, right thumb to look' : ppl.map(c => Input.byPad(c.src) ? 'Left stick' : c.src === 'p2' ? 'Arrow keys' : 'W, A, S and D').filter((x, i, l) => l.indexOf(x) === i).join(', or ') + (ppl.length > 1 ? '' : Input.byPad('p1') ? '. Right stick to look' : '. Drag the mouse to look')); t = tr.id === 'serve' && S.ph === 'build' && show ? 'Now fill the gaps with the crew. The doors open when it is full.' : tr.id === 'save' && S.ph !== 'collapse' ? "That's the job. Keep it standing until the clock runs out." : show; }
    if (C.dataset.t !== t) { C.dataset.t = t; C.innerHTML = esc(t).replace(/\{\{(\d+)([xsn])\}\}/g, (m, b, br) => Pads.html(+b, br)); } C.hidden = !t;
  }
  function note(t) { $('note').textContent = t; $('note').classList.add('on'); $('hud').classList.add('noting'); clearTimeout(noteT); noteT = setTimeout(() => { $('note').classList.remove('on'); $('hud').classList.remove('noting'); }, 3600); }
  function banner(a, b) { const e = $('banner'); e.innerHTML = `<b>${esc(a)}</b><span>${esc(b || '')}</span>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }

  // cold opens: captions, a title card, and a way out
  function sceneOn(a, b) { hide(); $('ep').innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`; $('ep').hidden = false; $('capbox').hidden = true; }
  function caption(who, text) { $('ep').hidden = true; const h = HERO[who], n = CAST[who] || [h.name, h.color]; $('capbox').hidden = !text; $('cap').innerHTML = `<b style="background:${n[1]}">${esc(n[0])}</b> ${esc(text)}`; }
  function sceneOff() { $('ep').hidden = $('capbox').hidden = true; }
  $('skip').onclick = () => { Sound.wake(); HUF.skipScene(); }; $('scene').addEventListener('pointerdown', e => { if (e.target.id !== 'skip') { Sound.wake(); HUF.nextLine(); } });
  // ---- photographs ----
  let files = null; if (window.claude && claude.use) claude.use('downloads').then(d => { files = d; document.body.classList.toggle('cansave', !!d); }).catch(() => { });
  const polaroid = (p, i = 0) => `<figure class="pol" style="--t:${[-2.5, 1.8, -1.2, 2.6, -.8, 1.4, -2][i % 7]}deg"><img src="${p.src}" alt="${esc(p.cap)}"><figcaption>${esc(p.cap)}</figcaption></figure>`;
  async function savePic(p, b) { // a white border and a caption, like it came out of a camera
    const im = new Image(); im.src = p.src; await im.decode(); const k = im.width / 480, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = im.width + 48 * k; c.height = im.height + 112 * k; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 24 * k, 24 * k); x.fillStyle = '#2a1a3a'; x.textAlign = 'center'; let fs = 27 * k; const F = () => x.font = '800 ' + fs + 'px "Grandstander","Trebuchet MS",sans-serif'; F(); while (x.measureText(p.cap).width > c.width - 40 * k) { fs *= .94; F(); } x.fillText(p.cap, c.width / 2, im.height + 66 * k); x.font = '600 ' + 14 * k + 'px "Grandstander","Trebuchet MS",sans-serif'; x.globalAlpha = .6; x.fillText(p.biz + ', Mistake Bay', c.width / 2, im.height + 92 * k);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .93)); try { await files.save({ filename: 'half-up-front-' + p.biz.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') + '.jpg', data: blob }); b.textContent = 'Saved'; } catch (e) { b.textContent = e && e.code === 'declined' ? 'Save photo' : "Can't save here"; }
  }
  function photo() {
    hide(); document.body.classList.add('photo'); HUF.photoMode(true, star); $('lensbar').hidden = false; const cap = () => { const b = HUF.S.biz.name; return HUF.S.ph === 'collapse' ? 'It was open all day.' : 'Everything is fine.'; };
    $('lpose').onclick = () => pose(1); $('lin').onclick = () => { HUF.opts.photo.d = Math.max(1.8, HUF.opts.photo.d - .7); }; $('lout').onclick = () => { HUF.opts.photo.d = Math.min(11, HUF.opts.photo.d + .7); };
    const done = () => { $('lensbar').hidden = true; document.body.classList.remove('photo'); HUF.photoMode(false); smoke(); }; $('ldone').onclick = done;
    $('lsnap').onclick = () => { HUF.draw(0); const p = { src: HUF.snapNow(), cap: cap(), biz: HUF.S.biz.name }; Sound.fx('snap'); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); $('lensbar').hidden = true;
      show(`<div class="shotout">${polaroid(p, 3)}<div class="row">${files ? btn('Save photo', 'id="psave"') : ''}${btn('Take another', 'data-go', files ? 'alt' : '')}</div>${files ? '' : '<p class="fine">Saving is off in this view. A screenshot works too.</p>'}</div>`, 'pics', () => { hide(); $('lensbar').hidden = false; }); away = go; if (files) $('psave').onclick = e => savePic(p, e.target); };
  }
  function photoNow(src) { pause(src); if (HUF.paused) photo(); }
  // ---- the junk fight ----
  function fightCard() {
    const S = HUF.S, hs = people.length, run = HUF.run; const again = () => { HUF.run = HUF.newFight(); HUF.run.solo = run.solo; HUF.startBiz(HUF.run.i); };
    show(`<div class="paper"><header><b>Brick's Whatever, LLC</b><span>No rent today</span></header><h2 style="background:#2a1a3a;color:#ffe45c">JUNK FIGHT</h2><p class="where">${esc(S.biz.where)}</p><div class="says"><p>${say(FIGHT.start[1])}</p></div>
      <ul>${FIGHT.how.map(l => `<li>${esc(l)}</li>`).join('')}</ul><div class="awards">${HUF.crew.filter(c => c.src != null).map(c => `<div style="--c:${c.hero.color};--t:0deg"><i>${who(c.src)}, ${c.hero.name}</i><b>${esc(FIGHT.moves[c.key][0])}</b><span>${esc(FIGHT.moves[c.key][1])}</span></div>`).join('')}</div>
      <div class="row">${btn('Fight, bro')}${btn('Somewhere else', 'id="lot"', 'alt')}${hs > 1 ? btn('Bots: ' + (run.solo ? 'out' : 'in'), 'id="bots"', 'alt') : ''}</div></div>`, 'mid shot', () => { hide(); HUF.startFight(); }, () => { HUF.titleScene(); jobs(); });
    $('lot').onclick = () => { const i = S.i; again(); if (HUF.S.i === i) { HUF.run.i = (i + 1) % 6; HUF.startBiz(HUF.run.i); } }; if ($('bots')) $('bots').onclick = () => { run.solo = !run.solo; if (!run.solo) HUF.lineup(team()); HUF.startBiz(run.i); };
  }
  function fightOver(r) {
    const run = HUF.run, top = r.rank[0], w = HERO[top.key], name = q => (q.src != null && people.length > 1 ? who(q.src) + ', ' : q.src == null ? 'Bot, ' : '') + HERO[q.key].name;
    show(`<div class="paper"><header><b>Junk fight</b><span>${esc(HUF.S.biz.short)}</span></header><h2 style="background:${r.tie ? '#8a8496' : w.color};color:#1c1626">${r.tie ? 'NOBODY WON' : esc(w.name.toUpperCase()) + ' WINS'}</h2>
      <div class="pk">${r.rank.map(q => `<div><span>${esc(name(q))}</span><i><u style="width:${Math.max(1, q.n / Math.max(1, top.n) * 100)}%;background:${HERO[q.key].color}"></u></i><b>${q.n}</b></div>`).join('')}</div>
      ${r.prize ? `<p class="where"><b>${money(r.prize)} in your pocket.</b> ${r.wins > 1 ? w.name + ' has won ' + r.wins + ' of these.' : 'Brick is not sure whose money that was.'}</p>` : `<p class="where">${FIGHT.verdict[Math.floor(Math.random() * FIGHT.verdict.length)]}</p>`}
      ${r.awards ? `<div class="awards">${r.awards.map((a, i) => `<div style="--c:${HERO[a.key].color};--t:${[-1.2, .9, -.6, 1.1][i]}deg"><i>Player ${a.no}, ${HERO[a.key].name}</i><b>${esc(a.title)}</b><span>${esc(a.line)}</span></div>`).join('')}</div>` : ''}${r.photo ? `<div class="proof">${polaroid(r.photo, 1)}</div>` : ''}
      <div class="row">${btn('Again')}${r.photo && files ? btn('Save photo', 'id="psave"', 'alt') : ''}${btn('Enough', 'id="other"', 'alt')}</div></div>`, 'mid shot', () => { const n = HUF.newFight(); n.solo = run.solo; HUF.run = n; HUF.startBiz(n.i); }, () => { HUF.titleScene(); jobs(); });
    if ($('psave')) $('psave').onclick = e => savePic(r.photo, e.target); $('other').onclick = () => { HUF.titleScene(); jobs(); };
  }
  function bill(r) {
    const S = HUF.S, run = HUF.run, st = ['UNPAID', 'PAID, BARELY', 'PAID'][r.ok]; Sound.fx('stamp');
    show(`<div class="paper"><header><b>Invoice: the other half</b><span>${esc(S.biz.short)}</span></header>
      <table><tr><td>In the till</td><td>${money(r.till)}</td></tr><tr><td>Due</td><td>${money(r.due)}</td></tr>${S.fines ? `<tr><td>H.O.A. fines, already taken</td><td>${money(S.fines)}</td></tr>` : ''}<tr><td>Walked out angry</td><td>${S.walked || 0}</td></tr>${r.kept + r.tip ? `<tr><td>${r.kept ? 'You kept ' + money(r.kept) + (r.tip ? ', plus a tip' : '') : 'Your tip'}</td><td>Pocket: ${money(r.wallet)}</td></tr>` : ''}<tr><td>Junk saved for next time</td><td>${r.saved}</td></tr><tr><td><b>${r.ok ? 'Crew fund' : 'Short by'}</b></td><td><b>${money(r.ok ? run.bank : r.short)}</b></td></tr></table>
      ${r.awards ? `<div class="awards">${r.awards.map((a, i) => `<div style="--c:${HERO[a.key].color};--t:${[-1.2, .9, -.6, 1.1][i]}deg"><i>Player ${a.no}, ${HERO[a.key].name}</i><b>${esc(a.title)}</b><span>${esc(a.line)}</span></div>`).join('')}</div>` : ''}
      <div class="proof">${r.photo ? polaroid(r.photo, S.i) : ''}<div class="stamp s${r.ok}">${st}</div></div>
      <div class="says small"><p><b>Vern:</b> ${say(S.biz.vern)}</p><p><b>Gary:</b> ${say(S.biz.gary)}</p>${r.ok || run.single ? '' : `<p><b>Channel Six:</b> That's strike ${run.strikes} of three. At three, the show is canceled.</p>`}</div>
      ${(r.hired || []).map(k => `<p class="rule hire" style="--c:${HERO[k].color}"><b>New hire: ${HERO[k].name}.</b> ${HERO[k].does} Pick them next time you clock in.</p>`).join('')}
      <div class="row">${r.photo && files ? btn('Save photo', 'id="psave"', 'alt') : ''}${run.single ? btn('Run it again') + btn('Different idea', 'id="other"', 'alt') : btn(run.bank >= 50 ? 'I need a guy' : 'Next bad idea')}</div></div>`, 'mid shot', () => { if (run.single) { const n = HUF.newRun(); n.i = S.i; n.single = true; n.twist = run.twist; n.pile = HUF.stock(S.i); HUF.run = n; HUF.startBiz(S.i); return; } Sound.fx('grab'); run.bank >= 50 ? shop() : next(); });
    if ($('psave')) $('psave').onclick = e => savePic(r.photo, e.target);
    if (run.single) $('other').onclick = () => { HUF.titleScene(); jobs(); };
  }
  function shop() {
    const run = HUF.run, pool = GUYS.filter(g => !run.ups.includes(g.id)).sort(() => Math.random() - .5).slice(0, 3); if (!pool.length) return next();
    show(`<div class="paper"><header><b>"I've got a guy, bro."</b><span>Crew fund ${money(run.bank)}</span></header><p class="where">The guy has three things. You can have one. What you keep also covers you if a job comes up short.</p>
      <div class="guys">${pool.map(g => `<button type="button" class="guy" data-g="${g.id}" ${g.cost > run.bank ? 'disabled' : ''}><b>${esc(g.name)}</b><i>${esc(g.who)}</i><span>${esc(g.does)}</span><em>${money(g.cost)}</em></button>`).join('')}</div><div class="row">${btn('Keep the money', 'data-go', 'alt')}</div></div>`, 'mid', next);
    P.querySelectorAll('.guy').forEach(b => b.onclick = () => { const g = GUYS.find(q => q.id === b.dataset.g); run.bank -= g.cost; run.ups.push(g.id); Sound.fx('till'); HUF.store.set(run); next(); });
  }
  function next() { HUF.startBiz(HUF.run.i); }

  function ending(kind, r) {
    const run = HUF.run, S = HUF.S, win = kind === 'win', can = kind === 'cancelled', per = run.per, best = (k, word) => { const o = ORDER.map(n => [n, (per[n] || {})[k] || 0]).sort((a, b) => b[1] - a[1])[0]; return o[1] ? `<tr><td>${word}</td><td>${HERO[o[0]].name}, ${o[1]}</td></tr>` : ''; };
    const pk = ORDER.filter(n => HUF.crew.some(c => c.key === n) || run.pocket[n]).map(n => [n, run.pocket[n] || 0]).sort((a, b) => b[1] - a[1]), tot = pk.reduce((a, b) => a + b[1], 0);
    const text = win ? ["The Everything stays up. Nobody knows why. Nobody breathes on it.", 'Brick takes a frame out of the van. Six years, empty. He puts the first dollar in it.', '"Bro," he says, and that is the whole speech.', 'By Monday he has a new idea. This time there will be complications.']
      : can ? ['Three unpaid invoices. Channel Six pulls the plug between the weather and the other weather.', '"Bro," says Brick, looking at a lot full of nothing. "I\'ve got an idea."'] : ['It deflates. All of it, at once, in one long, honest noise.', 'Nobody laughs until Gary does.', '"Bro," says Brick. "Same time next season."'];
    show(`<div class="paper end"><header><b>${win ? 'Season finale' : can ? 'Canceled' : 'Season finale'}</b><span>Mistake Bay, Channel Six</span></header><h2 class="${win ? 'w' : 'l'}">${win ? 'It held' : can ? 'Three strikes' : 'One long, honest noise'}</h2>
      ${win ? '<div class="frame"><div>$1</div><p>First dollar</p></div>' : ''}<div class="says plain">${text.map(l => `<p>${say(l)}</p>`).join('')}</div>
      ${(run.photos || []).length ? `<h3>The season, according to Channel Six</h3><div class="wall">${run.photos.map(polaroid).join('')}</div>` : ''}
      <h3>Money that never made it to the till</h3><div class="pk">${pk.map(([n, v]) => `<div><span>${HERO[n].name}${(HUF.crew.find(c => c.key === n) || {}).src ? '' : ' (bot)'}</span><i><u style="width:${tot ? Math.max(1, v / Math.max(1, pk[0][1]) * 100) : 0}%;background:${HERO[n].color}"></u></i><b>${money(v)}</b></div>`).join('')}</div>
      <p class="where">${tot ? `${HERO[pk[0][0]].name} kept the most. Everyone saw.` : 'Nobody pocketed a cent. June is suspicious.'}</p>
      <table>${best('served', 'Served the most')}${best('fixed', 'Taped the most')}${best('placed', 'Hauled the most')}${best('bonk', 'Got flattened the most')}${best('calls', 'Took the most calls from HER')}<tr><td>Invoices paid</td><td>${run.paid} of ${run.last + 1}</td></tr><tr><td>Vern</td><td>${win ? 'He turned a card over, looked at it, and put it back.' : 'Two stars.'}</td></tr></table>
      <div class="row">${btn(win ? 'Season ' + ((run.season || 1) + 1) : 'Do it once more')}</div></div>`, 'mid shot', () => { if (win) { HUF.run = HUF.store.get() || HUF.newRun(2); HUF.startBiz(0); return; } HUF.titleScene(); title(); });
  }
  let star = 'p1';
  // what you need to know, for the thing in your hands and nothing else
  const cheat = () => { const t = document.body.classList.contains('touch') && !document.body.classList.contains('pad'), k = (c, a) => { const g = Input.glyph(c, a); return g ? Pads.html(g.b, g.br) : `<kbd>${esc({ SPACE: 'Space', ENTER: 'Enter', PERIOD: 'Period', BACKSPACE: 'Backspace' }[Input.label(c, a)] || Input.label(c, a) || '')}</kbd>`; };
    if (t) return '<div class="cheat"><p>Left thumb walks, right thumb looks. The big button works, the small one is your own move. Let go of junk while running to throw it.</p></div>';
    return `<div class="cheat">${people.map(p => { const c = HUF.crew.find(c => c.src === p.src); return c ? `<p style="--c:${c.hero.color}">${people.length > 1 ? `<b>${who(p.src)}</b>` : ''}<span>${k(c, 'use')} work</span><span>${k(c, 'toss')} throw</span><span>${k(c, 'move')} ${esc(c.hero.move)}</span>${Input.label(c, 'find') ? `<span>${k(c, 'find')} find trouble</span>` : ''}${Input.byPad(p.src) ? `<span>${k(c, 'aim')} aim</span>` : ''}</p>` : ''; }).join('')}</div>`; };
  // a button that would cost you something asks once
  function sure(b, ask, f) { let t; b.onclick = () => { if (b.dataset.sure) { clearTimeout(t); f(); return; } b.dataset.sure = 1; const was = b.textContent; b.textContent = ask; Sound.fx('no'); t = setTimeout(() => { delete b.dataset.sure; b.textContent = was; }, 3500); }; }
  const resume = () => { HUF.pause(false); document.body.classList.remove('paused'); hide(); };
  function pause(src) {
    if (typeof src === 'string') star = src; else if (!HUF.paused) star = 'p1'; const S = HUF.S; if (HUF.opts.photo) { $('ldone').click(); return; } if (HUF.paused) { resume(); return; } if (!playing()) return; HUF.pause(true); document.body.classList.add('paused'); smoke();
  }
  function smoke() {
    const S = HUF.S, f = S.ph === 'fight', s = star;
    show(`<div class="paper"><header><b>Smoke break</b><span>${f ? 'Junk fight' : esc(S.biz.short)}</span></header>${cheat()}
      <div class="grid2">${btn('Back to work', 'data-go', 'big')}${btn('Players: ' + people.length, 'id="ppl"', 'alt')}${btn('Take a photo', 'id="pix"', 'alt')}${btn('Settings', 'id="set"', 'alt')}${btn('Controller', 'id="ctl"', 'alt')}${btn(f ? 'Start the fight over' : 'Start this job over', 'id="redo"', 'alt')}${btn('Quit to title', 'id="quit"', 'alt')}</div><claude-share></claude-share></div>`, 'mid', resume, resume);
    $('ctl').onclick = () => padPanel(s, smoke); $('set').onclick = () => settings(smoke); $('ppl').onclick = shift; $('pix').onclick = photo;
    sure($('redo'), f ? 'Lose the score?' : 'Lose this job so far?', () => { resume(); f ? HUF.startFight() : HUF.startBiz(S.i); }); sure($('quit'), 'Really quit?', () => { resume(); HUF.titleScene(); Sound.song('title'); title(); });
  }
  // ---- settings: every one of them is remembered ----
  const OPT = 'halfupfront.options', LOUD = ['Off', 'Quiet', 'Normal', 'Loud'], ONOFF = ['Off', 'On'];
  const saveOpts = () => { try { localStorage.setItem(OPT, JSON.stringify({ music: Sound.level('music'), fx: Sound.level('fx'), voice: Sound.level('voice'), laughs: Sound.laughs, muted: Sound.muted, bleep: HUF.opts.bleep, shake: HUF.opts.shake, skits: HUF.opts.skits })); } catch (e) { } };
  function loadOpts() { let o = null; try { o = JSON.parse(localStorage.getItem(OPT)); } catch (e) { } if (!o || typeof o !== 'object') return; for (const k of ['music', 'fx', 'voice']) if ([0, 1, 2, 3].includes(o[k])) Sound.level(k, o[k]); if (typeof o.laughs === 'boolean') Sound.laughs = o.laughs; if (o.muted === true) { Sound.mute(true); $('snd0').textContent = 'Sound off'; } HUF.opts.bleep = o.bleep === true; HUF.opts.shake = o.shake === 0 ? 0 : 1; HUF.opts.skits = o.skits !== false; }
  function settings(back) {
    const L = k => ({ n: 4, get: () => Sound.level(k), set: v => { Sound.level(k, v); if (v && Sound.muted) sound(); Sound.wake(); if (k === 'fx') Sound.fx('till'); if (k === 'voice') Sound.voice('brick', 'Bro, testing, bro.', 1); }, say: LOUD }), B = (get, set, say = ONOFF) => ({ n: say.length, get: () => +get(), set, say });
    const G = [['Sound', [['Music', L('music')], ['Effects', L('fx')], ['Voices', L('voice')], ['Laugh track', B(() => Sound.laughs, v => { Sound.laughs = !!v; if (v) Sound.laugh(); })]]],
      ['Picture', [['Detail', { n: HUF.QN.length, get: () => HUF.quality(), set: v => HUF.quality(v, true), say: HUF.QN.map(q => q.n) }], ['Camera', B(() => HUF.opts.far, v => { HUF.opts.far = !!v; }, ['Behind you', 'Whole set'])], ['Screen shake', B(() => HUF.opts.shake, v => { HUF.opts.shake = v; })]]],
      ['Show', [['Little scenes', B(() => HUF.opts.skits, v => { HUF.opts.skits = !!v; })], ['TV-14 bleeps', B(() => HUF.opts.bleep, v => { HUF.opts.bleep = !!v; })]]]], all = G.flatMap(g => g[1]);
    show(`<div class="paper"><header><b>Settings</b><span>${HUF.paused ? Math.round(HUF.fps) + ' frames a second' : ''}</span></header><div class="setgrid">${G.map(([t, l]) => `<section><h3>${t}</h3><div class="binds">${l.map(([n]) => `<button type="button" class="bind opt" data-o="${n}"><span>${n}</span><b></b></button>`).join('')}</div></section>`).join('')}</div><div class="row">${btn('Done')}</div></div>`, 'mid wide', back, back); P.dataset.list = 1;
    const paint = () => all.forEach(([n, o]) => { const b = P.querySelector(`[data-o="${n}"]`), v = o.get(); b.querySelector('b').innerHTML = `<i class="dots">${o.say.map((_, i) => `<u${i === v ? ' class="at"' : ''}></u>`).join('')}</i>${esc(o.say[v])}`; b.setAttribute('aria-label', n + ': ' + o.say[v]); }); paint();
    all.forEach(([n, o]) => { const b = P.querySelector(`[data-o="${n}"]`); b.nudge = d => { const v = o.get(), w = d === 0 ? (v + 1) % o.n : Math.max(0, Math.min(o.n - 1, v + d)); if (w === v) { Sound.fx('no'); return; } o.set(w); Sound.fx('grab'); paint(); saveOpts(); }; b.onclick = () => b.nudge(0); });
  }
  function sound() { Sound.mute(!Sound.muted); $('snd0').textContent = Sound.muted ? 'Sound off' : 'Sound on'; saveOpts(); }
  $('bPause').onclick = pause; $('snd0').onclick = () => { Sound.wake(); sound(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing()) pause(); Sound.sleep(document.hidden); }); // no kazoo from a tab you are not looking at
  return { sceneOn, sceneOff, caption, title, select, cards, cycle, join, pickFor, pitch, hud, tick, note, banner, bill, shop, ending, pause, sound, playing, menu, lobby, steer, press, leave, bumpPad, reseat, dropIn, unplugged, back, seatNo, out, quick, bumper, pose, legend, fightCard, fightOver, askWho, padPanel, padLive, lostOne, photoNow, settings, loadOpts };
})();

(async () => {
  try { await Promise.race([Promise.all(['40px "Bagel Fat One"', '600 20px "Grandstander"', '800 16px "Grandstander"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  await new Promise(r => setTimeout(r, 30)); UI.loadOpts(); HUF.start(); HUF.quality(HUF.quality()); UI.title(); requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('load').remove()));
})();
