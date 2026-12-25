// Half Up Front: controls, and Brick's paperwork.
'use strict';
const Input = (() => {
  const keys = {}, touch = { mx: 0, mz: 0, use: false, move: false }, $ = id => document.getElementById(id); let lastKind = 'key';
  const K1 = { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], use: ['Space', 'KeyE'], move: ['KeyQ', 'KeyF', 'ShiftLeft'], tl: ['KeyZ'], tr: ['KeyC'] };
  const K2 = { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], use: ['Enter', 'Slash'], move: ['ShiftRight', 'Period'], tl: ['BracketLeft', 'Comma'], tr: ['BracketRight', 'Quote'] };
  const on = a => a.some(k => keys[k]), padWas = {};
  const crew = () => HUF.crew, joined = s => crew().some(c => c.src === s), count = () => crew().filter(c => c.src != null).length;
  addEventListener('keydown', e => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; keys[e.code] = true; lastKind = 'key'; Sound.wake();
    if (HUF.S.ph === 'scene') { if (e.code === 'Escape') HUF.skipScene(); else if (['Space', 'Enter', 'KeyE'].includes(e.code)) HUF.nextLine(); return; }
    if (e.code === 'Escape' || e.code === 'KeyP') UI.pause(); if (e.code === 'KeyM') UI.sound(); if (e.code === 'KeyV' && UI.playing()) HUF.opts.far = !HUF.opts.far;
    if (HUF.S.ph === 'select') { const two = joined('p2'); if (e.code === 'ArrowUp') join('p2'); if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') UI.cycle(two ? 'p2' : 'p1', e.code === 'ArrowRight' ? 1 : -1); if (e.code === 'KeyA' || e.code === 'KeyD') UI.cycle('p1', e.code === 'KeyD' ? 1 : -1); }
  });
  addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  function join(s) { if (!joined(s)) UI.join(s); }
  function pads() { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); } catch (e) { return []; } }
  const padId = i => 'pad' + (i + 1);
  function poll() { pads().forEach((p, i) => { const id = padId(i), a = p.buttons[0] && p.buttons[0].pressed, st = p.buttons[9] && p.buttons[9].pressed, was = padWas[id] || {}; if (a && !was.a) { Sound.wake(); if (HUF.S.ph === 'select') join(id); else if (HUF.S.ph === 'scene') HUF.nextLine(); else if (!UI.playing()) UI.go(); } { const x = (p.axes[0] || 0) + (p.buttons[15] && p.buttons[15].pressed ? 1 : 0) - (p.buttons[14] && p.buttons[14].pressed ? 1 : 0), dir = x > .6 ? 1 : x < -.6 ? -1 : 0; if (dir && dir !== was.dir && HUF.S.ph === 'select' && joined(id)) UI.cycle(id, dir); padWas[id] = { a, st, dir }; if (st && !was.st) { if (UI.playing() || HUF.paused) UI.pause(); else UI.go(); } } }); }
  function read(c) {
    const I = c.inp; let mx = 0, mz = 0, use = false, move = false, look = 0; const kb = K => { look += on(K.tr) - on(K.tl); mx += on(K.r) - on(K.l); mz += on(K.d) - on(K.u); use = use || on(K.use); move = move || on(K.move); };
    const pad = p => { const dz = v => Math.abs(v) < .22 ? 0 : v; look += dz(p.axes[2] || 0); const b = i => p.buttons[i] && p.buttons[i].pressed; mx += dz(p.axes[0] || 0) + (b(15) ? 1 : 0) - (b(14) ? 1 : 0); mz += dz(p.axes[1] || 0) + (b(13) ? 1 : 0) - (b(12) ? 1 : 0); use = use || b(0); move = move || b(2) || b(1); };
    if (c.src === 'p1') { kb(K1); if (!joined('p2')) kb(K2); mx += touch.mx; mz += touch.mz; use = use || touch.use; move = move || touch.move; }
    if (c.src === 'p2') kb(K2); pads().forEach((p, i) => { if (c.src === padId(i)) pad(p); });
    const d = Math.hypot(mx, mz); if (d > 1) { mx /= d; mz /= d; } const y = HUF.opts.far ? 0 : c.yaw || 0, s = Math.sin(y), k = Math.cos(y); I.look = look; I.mx = mx * k + mz * s; I.mz = -mx * s + mz * k; I.use = use; I.move = move;
  }
  const label = c => c.src === 'p1' ? (lastKind === 'touch' ? '' : 'SPACE') : c.src === 'p2' ? 'ENTER' : 'A';
  // thumbs
  const pad = $('stick'), nub = $('nub'); let id = null, sx = 0, sy = 0;
  const zone = $('zone');
  zone.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; lastKind = 'touch'; document.body.classList.add('touch'); id = e.pointerId; sx = e.clientX; sy = e.clientY; pad.style.left = sx + 'px'; pad.style.top = sy + 'px'; pad.classList.add('on'); try { zone.setPointerCapture(id); } catch (x) { } Sound.wake(); });
  zone.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let dx = e.clientX - sx, dy = e.clientY - sy; const d = Math.hypot(dx, dy), m = 46; if (d > m) { dx *= m / d; dy *= m / d; } nub.style.transform = `translate(${dx}px,${dy}px)`; touch.mx = Math.hypot(dx, dy) < 8 ? 0 : dx / m; touch.mz = Math.hypot(dx, dy) < 8 ? 0 : dy / m; });
  const up = e => { if (e.pointerId !== id) return; id = null; touch.mx = touch.mz = 0; nub.style.transform = ''; pad.classList.remove('on'); }; zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
  for (const [b, k] of [['bUse', 'use'], ['bMove', 'move']]) { const el = $(b); el.addEventListener('pointerdown', e => { e.preventDefault(); lastKind = e.pointerType === 'mouse' ? lastKind : 'touch'; touch[k] = true; el.classList.add('dn'); Sound.wake(); }); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(x, () => { touch[k] = false; el.classList.remove('dn'); }); el.addEventListener('contextmenu', e => e.preventDefault()); }
  // drag anywhere that is not a control to look around
  let did = null, dx0 = 0, dy0 = 0, who = 'p1'; const cvs = $('cv'); cvs.addEventListener('pointerdown', e => { did = e.pointerId; dx0 = e.clientX; dy0 = e.clientY; const v = HUF.views; who = v.length === 2 && v[0].w < 1 && e.clientX > innerWidth / 2 && v[1].c ? v[1].c.src : 'p1'; if (e.pointerType !== 'mouse') { lastKind = 'touch'; document.body.classList.add('touch'); } try { cvs.setPointerCapture(did); } catch (x) { } Sound.wake(); });
  cvs.addEventListener('pointermove', e => { if (e.pointerId !== did) return; HUF.turnView(who, e.clientX - dx0, e.clientY - dy0); dx0 = e.clientX; dy0 = e.clientY; });
  cvs.addEventListener('wheel', e => { const p = HUF.opts.photo; if (p) { e.preventDefault(); p.d = Math.max(1.8, Math.min(11, p.d + e.deltaY * .006)); } }, { passive: false }); for (const x of ['pointerup', 'pointercancel']) cvs.addEventListener(x, e => { if (e.pointerId === did) did = null; });
  if (matchMedia('(pointer:coarse)').matches) { lastKind = 'touch'; document.body.classList.add('touch'); }
  return { poll, read, label, count, joined };
})();

const UI = (() => {
  const $ = id => document.getElementById(id), P = $('panel'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = s => esc(HUF.clean(s)), money = n => '$' + Math.round(n).toLocaleString('en-US');
  let go = null, noteT;
  function show(html, cls, next) { P.className = cls || ''; P.innerHTML = html; P.hidden = false; P.scrollTop = 0; go = next || null; const b = P.querySelector('[data-go]'); if (b && next) b.onclick = next; if (b && !document.body.classList.contains('touch')) b.focus({ preventScroll: true }); }
  const hide = () => { P.hidden = true; P.innerHTML = ''; go = null; if (document.activeElement) document.activeElement.blur(); };
  const playing = () => ['build', 'open', 'collapse', 'holds'].includes(HUF.S.ph) && !HUF.paused;
  const btn = (t, a = 'data-go', c = '') => `<button type="button" ${a} class="${c}">${t}</button>`;

  function title() {
    const sv = HUF.store.get();
    show(`<h1 aria-label="Half Up Front"></h1><div class="blurb"><p class="tag">Brick opens a business. You build half of it out of the last one. Try to make rent before it falls down.</p>
      <div class="row">${sv ? btn((sv.season > 1 ? 'Season ' + sv.season + ': ' : 'Continue: ') + esc(BIZ[sv.i].name.toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase())), 'id="cont"') : ''}${btn(sv ? 'New season' : 'Open for business', 'data-go', sv ? 'alt' : '')}${btn('One job', 'id="one"', 'alt')}</div>
      <p class="fine">A Mistake Bay game. One to four players on one screen. Crude, loud, and not for kids.</p></div>`, 'title', () => { Sound.wake(); Sound.song('title'); select(null); });
    $('one').onclick = () => { Sound.wake(); Sound.song('title'); jobs(); };
    if (sv) $('cont').onclick = () => { Sound.wake(); Sound.song('title'); select(sv); };
  }
  let pending = null, twist = '';
  function jobs() {
    show(`<div class="paper"><header><b>Pick a bad idea</b><span>No strikes, no season</span></header><p class="where">Tonight's problem: <button type="button" id="tw" class="alt small"></button></p><div class="jobs">${BIZ.map((b, i) => `<button type="button" class="job" data-i="${i}" style="background:${b.colors[0]};color:${b.colors[1]}"><b>${esc(b.short)}</b></button>`).join('')}</div><div class="row">${btn('Training shift', 'id="train"')}${btn('Back', 'data-go', 'alt')}</div></div>`, 'mid', title);
    $('train').onclick = () => { const r = HUF.newRun(); r.single = true; r.train = true; r.twist = 'none'; select(r); };
    const opt = ['', 'none', ...Object.keys(TWISTS)], nm = () => $('tw').textContent = !twist ? 'Surprise me' : twist === 'none' ? 'None' : TWISTS[twist].name; nm(); $('tw').onclick = () => { twist = opt[(opt.indexOf(twist) + 1) % opt.length]; nm(); Sound.fx('grab'); };
    P.querySelectorAll('.job').forEach(b => b.onclick = () => { const i = +b.dataset.i, r = HUF.newRun(); r.i = i; r.single = true; r.twist = twist; r.pile = HUF.stock(i); select(r); });
  }
  // who is playing whom. Bots take whatever is left
  let people = [{ src: 'p1', key: 'zeke' }], showing = 'zeke';
  const hired = k => !HERO[k].jobs || HUF.jobsDone >= HERO[k].jobs, who = s => s === 'p1' ? 'You' : s === 'p2' ? 'Player 2' : 'Controller ' + s.slice(3);
  function team() { const keys = people.map(p => p.key); for (const k of ORDER) if (keys.length < 4 && !keys.includes(k) && hired(k)) keys.push(k); return ORDER.filter(k => keys.includes(k)).map(key => ({ key, src: (people.find(p => p.key === key) || {}).src || null })); }
  function select(sv) {
    pending = sv; HUF.mode('select'); Sound.fx('place');
    HUF.S.marquee.visible = false; HUF.S.brick.z = -20; HUF.S.brick.pup.root.visible = false; HUF.S.beef.x = 6.4; HUF.S.pieces.forEach(p => p.fire = 0); cards();
  }
  function pickFor(src, key) { const me = people.find(p => p.src === src); if (!me || !hired(key) || people.some(p => p.key === key && p !== me)) return false; me.key = key; if (src === 'p1') showing = key; cards(); const c = HUF.crew.find(c => c.key === key); if (c) { c.dance = 1; setTimeout(() => c.dance = 0, 900); Sound.voice(key, 'Hey hey hey.', 1); } return true; }
  function cycle(src, dir) { const me = people.find(p => p.src === src); if (!me) return; let i = ORDER.indexOf(me.key); for (let n = 0; n < ORDER.length; n++) { i = (i + dir + ORDER.length) % ORDER.length; if (pickFor(src, ORDER[i])) { Sound.fx('boing'); return; } } }
  function join(src) { if (people.length > 3) return; const key = ORDER.find(k => hired(k) && !people.some(p => p.key === k)); if (!key) return; people.push({ src, key }); Sound.fx('boing'); cards(); }
  function cards() {
    const tm = team(), t = document.body.classList.contains('touch'), h = HERO[showing]; HUF.lineup(tm);
    show(`<h2>Who's working?</h2><div class="cards">${ORDER.map((k, i) => { const x = HERO[k], m = tm.find(q => q.key === k), ok = hired(k); return `<button type="button" class="pick${m && m.src ? ' me' : ''}${ok ? '' : ' no'}${k === showing ? ' on' : ''}" data-i="${i}" style="--c:${x.color}"><b>${ok ? x.name : '???'}</b><i>${m && m.src ? who(m.src) : m ? 'Bot' : ok ? 'Off today' : x.jobs + (x.jobs > 1 ? ' jobs' : ' job')}</i></button>`; }).join('')}</div>
      <p class="about" style="--c:${h.color}">${hired(showing) ? `<b>${h.name}.</b> ${h.does} <em>${h.but}.</em>` : `<b>Not hired yet.</b> Finish ${h.jobs} ${h.jobs > 1 ? 'jobs' : 'job'} and they'll show up. You've finished ${HUF.jobsDone}.`}</p>
      <div class="row">${btn('Clock in')}${btn('Hats: ' + money(HUF.career().wallet), 'id="trunk"', 'alt')}${btn((MOODS[HUF.career().mood] || MOODS.normal).name, 'id="mood"', 'alt')}</div><p class="fine">${t ? 'Tap who you want to be. Bots cover the rest.' : 'Click or use A and D to choose. Second player: up arrow to join, or A on a controller, then left and right.'}</p>`, 'select', begin);
    HUF.S.trunk = 0; $('trunk').onclick = trunk; $('mood').onclick = () => { const c = HUF.career(), k = Object.keys(MOODS); c.mood = k[(k.indexOf(c.mood || 'normal') + 1) % k.length]; HUF.keep(c); Sound.fx('grab'); $('mood').textContent = MOODS[c.mood].name; };
    P.querySelectorAll('.pick').forEach(b => b.onclick = () => { const k = ORDER[+b.dataset.i], o = people.find(p => p.key === k); Sound.wake(); showing = k; if (o && o.src !== 'p1') { people = people.filter(p => p !== o); Sound.fx('grab'); } if (!hired(k)) { Sound.fx('no'); cards(); return; } Sound.fx('boing'); if (!pickFor('p1', k)) cards(); });
  }
  // Brick's trunk: hats, on top of whatever hat they already have
  let fit = null;
  function trunk(note) {
    HUF.S.trunk = 1; const c = HUF.career(), me = HUF.crew.find(q => q.key === fit) || HUF.crew.find(q => q.src === 'p1'), k = me.key, on = c.wear[k];
    show(`<div class="paper"><header><b>Brick's trunk</b><span>Your pocket: ${money(c.wallet)}</span></header><p class="where">${typeof note === 'string' ? '<b class="bro">' + esc(note) + '</b>' : 'Money you keep instead of banking ends up here. ' + HERO[k].name + ' is trying things on.'}</p>
      <div class="hats">${Object.keys(HATS).map(id => { const h = HATS[id], own = c.hats.includes(id); return `<button type="button" class="hat${on === id ? ' on' : ''}" data-h="${id}" ${own || c.wallet >= h.cost ? '' : 'data-poor="1"'}><b>${esc(h.name)}</b><i>${on === id ? 'Wearing it' : own ? 'Yours' : money(h.cost)}</i></button>`; }).join('')}</div><div class="row">${btn('Done')}${btn('Next person', 'id="nxt"', 'alt')}</div></div>`, 'mid', () => { fit = null; cards(); });
    fit = k; HUF.S.trunk = k; $('nxt').onclick = () => { fit = HUF.crew[(HUF.crew.indexOf(me) + 1) % HUF.crew.length].key; Sound.fx('grab'); trunk(); };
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
    put($('phase'), { build: 'Build', open: 'Open', collapse: 'Salvage', holds: '...' }[S.ph]); put($('till'), money(S.till)); $('bar').style.width = Math.min(100, S.till / S.due * 100) + '%'; $('bar').classList.toggle('ok', S.till >= S.due);
    const me = HUF.crew.find(c => c.src === 'p1'); if (me) { $('bMove').style.setProperty('--k', (me.cd / me.hero.cd * 100) + '%'); put($('bUse').firstElementChild, me.tgt ? me.tgt.label.split(' +')[0] : me.carry.length ? 'Drop' : 'Use'); }
    const R0 = S.ph === 'open' && RULES[S.rule]; put($('rule'), !R0 ? '' : S.rule === 'air' ? 'Air ' + Math.round(S.air * 100) + '%' : S.rule === 'plate' ? 'Plates ' + ((me && me.plates) || 0) + '/3' : S.rule === 'beef' ? (S.beef.on ? 'Beef is working' : S.beef.rest > 0 ? 'Beef is on break' : 'Beef is free') : R0.chip); $('rule').hidden = !R0;
    coach(S, me);
  }
  function coach(S, me) {
    let t = ''; const touch = document.body.classList.contains('touch'), empt = S.slots.filter(s => !s.piece), us = touch ? 'the big button' : 'Space'; S.coachCash = false;
    if (S.ph === 'build') t = !me ? '' : me.carry.length ? (empt.length ? 'Carry it to an empty outline. Yellow outlines serve customers, white ones hold the place up. Anything goes anywhere.' : 'Everything is full. Drop it.') : empt.length ? (S.i < 2 ? `Grab junk from the blue tarp or the pallet with ${us}.` : 'Fill the outlines.') : 'It stands. Kind of. Hold ' + us + ' at the till to open early.';
    if (S.ph === 'open' && S.i === 0 && me) { const e = S.dur - S.t; if (e < 14) t = `Stand by a customer at the front of a line and hold ${us}.`; else if (e < 30) { t = 'They throw money on the floor. Walk over it, then walk it to the till.'; S.coachCash = true; } else if (e < 44) t = 'When something leans, hold ' + us + ' to tape it. Beef always knows which one is next.'; else if (e < 56) t = `Your move is ${me.hero.move}: ${touch ? 'the small button' : 'Q'}.`; else if (e < 70) t = "Cash you don't bank stays in your pocket. The credits will mention it."; }
    if (S.ph === 'open' && me && RULES[S.rule]) { const lim = S.i === 6 ? 5 : S.i === 0 ? 0 : 15; if (S.ruleT < lim) t = RULES[S.rule].coach.replace('{use}', us); if (S.i === 0 && S.dur - S.t > 14 && S.dur - S.t < 22) t = RULES.air.coach.replace('{use}', us); }
    if (S.ph === 'collapse' && S.boom) t = `Saved ${S.pieces.filter(p => p.state === 'pile').length}. ` + (me && me.carry.length ? 'Get it to the blue tarp.' : 'Grab anything and run. Let go while running to throw it.');
    const C = $('coach'), tr = S.teach && TRAINING[S.teach.i]; C.classList.toggle('lesson', !!tr);
    if (tr && me) { const show = S.teach.pause > 0 ? '' : tr.text.replace('{use}', us).replace('{move}', touch ? 'the small button' : 'Q').replace('{name}', me.hero.move).replace('{walk}', touch ? 'Left thumb to walk, right thumb to look' : 'W, A, S and D. Drag the mouse to look'); t = tr.id === 'serve' && S.ph === 'build' && show ? 'Now fill the gaps with the crew. The doors open when it is full.' : tr.id === 'save' && S.ph !== 'collapse' ? "That's the job. Keep it standing until the clock runs out." : show; }
    put(C, t); C.hidden = !t;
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
    hide(); document.body.classList.add('photo'); HUF.photoMode(true); $('lensbar').hidden = false; const cap = () => { const b = HUF.S.biz.name; return HUF.S.ph === 'collapse' ? 'It was open all day.' : 'Everything is fine.'; };
    $('lpose').onclick = () => { HUF.lens.pose++; HUF.strike(); Sound.fx('grab'); }; $('lin').onclick = () => { HUF.opts.photo.d = Math.max(1.8, HUF.opts.photo.d - .7); }; $('lout').onclick = () => { HUF.opts.photo.d = Math.min(11, HUF.opts.photo.d + .7); };
    const done = () => { $('lensbar').hidden = true; document.body.classList.remove('photo'); HUF.photoMode(false); HUF.pause(false); pause(); }; $('ldone').onclick = done;
    $('lsnap').onclick = () => { HUF.draw(0); const p = { src: HUF.snapNow(), cap: cap(), biz: HUF.S.biz.name }; Sound.fx('snap'); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); $('lensbar').hidden = true;
      show(`<div class="shotout">${polaroid(p, 3)}<div class="row">${files ? btn('Save photo', 'id="psave"') : ''}${btn('Take another', 'data-go', files ? 'alt' : '')}</div>${files ? '' : '<p class="fine">Saving is off in this view. A screenshot works too.</p>'}</div>`, 'pics', () => { hide(); $('lensbar').hidden = false; }); if (files) $('psave').onclick = e => savePic(p, e.target); };
  }
  function bill(r) {
    const S = HUF.S, run = HUF.run, st = ['UNPAID', 'PAID, BARELY', 'PAID'][r.ok]; Sound.fx('stamp');
    show(`<div class="paper"><header><b>Invoice: the other half</b><span>${esc(S.biz.short)}</span></header>
      <table><tr><td>In the till</td><td>${money(r.till)}</td></tr><tr><td>Due</td><td>${money(r.due)}</td></tr>${S.fines ? `<tr><td>H.O.A. fines, already taken</td><td>${money(S.fines)}</td></tr>` : ''}<tr><td>Walked out angry</td><td>${S.walked || 0}</td></tr>${r.kept + r.tip ? `<tr><td>${r.kept ? 'You kept ' + money(r.kept) + (r.tip ? ', plus a tip' : '') : 'Your tip'}</td><td>Pocket: ${money(r.wallet)}</td></tr>` : ''}<tr><td>Junk saved for next time</td><td>${r.saved}</td></tr><tr><td><b>${r.ok ? 'Crew fund' : 'Short by'}</b></td><td><b>${money(r.ok ? run.bank : r.short)}</b></td></tr></table>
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
      <div class="row">${btn(win ? 'Season ' + ((run.season || 1) + 1) : 'Do it once more')}</div></div>`, 'mid', () => { if (win) { HUF.run = HUF.store.get() || HUF.newRun(2); HUF.startBiz(0); return; } HUF.titleScene(); title(); });
  }
  function pause() {
    const S = HUF.S; if (HUF.opts.photo) { $('ldone').click(); return; } if (HUF.paused) { HUF.pause(false); hide(); document.body.classList.remove('paused'); return; } if (!playing()) return; HUF.pause(true); document.body.classList.add('paused');
    show(`<div class="paper"><header><b>Smoke break</b><span>${esc(S.biz.short)}</span></header><table class="keys"><tr><td>Move</td><td>WASD or arrows, left stick, left thumb</td></tr><tr><td>Grab, place, hold to work</td><td>Space or E, A, the big button</td></tr><tr><td>Your own move</td><td>Q or F, X, the small button</td></tr><tr><td>Look around</td><td>Drag, or Z and C, right stick</td></tr><tr><td>Player 2</td><td>Arrows, Enter, right Shift, [ and ]</td></tr></table>
      <div class="col">${btn('Back to work')}${btn('Take a photo', 'id="pix"', 'alt')}${btn('Start this job over', 'id="redo"', 'alt')}${btn('Sound: ' + (Sound.muted ? 'off' : 'on'), 'id="snd"', 'alt')}${btn('Camera: ' + (HUF.opts.far ? 'Camera Two (whole set)' : 'over the shoulder'), 'id="camb"', 'alt')}${btn('Picture: ' + HUF.QN[HUF.quality()].n + ' (' + Math.round(HUF.fps) + ' fps)', 'id="pic"', 'alt')}${btn('Laugh track: ' + (Sound.laughs ? 'on' : 'off'), 'id="lgh"', 'alt')}${btn('TV-14 bleeps: ' + (HUF.opts.bleep ? 'on' : 'off'), 'id="blp"', 'alt')}${btn('Quit to title', 'id="quit"', 'alt')}</div><claude-share></claude-share></div>`, 'mid', pause);
    $('pix').onclick = photo; $('redo').onclick = () => { pause(); HUF.startBiz(S.i); }; $('quit').onclick = () => { pause(); HUF.titleScene(); Sound.song('title'); title(); };
    $('camb').onclick = e => { HUF.opts.far = !HUF.opts.far; e.target.textContent = 'Camera: ' + (HUF.opts.far ? 'Camera Two (whole set)' : 'over the shoulder'); }; $('pic').onclick = e => { HUF.quality((HUF.quality() + 1) % HUF.QN.length, true); e.target.textContent = 'Picture: ' + HUF.QN[HUF.quality()].n; };
    $('lgh').onclick = e => { Sound.laughs = !Sound.laughs; e.target.textContent = 'Laugh track: ' + (Sound.laughs ? 'on' : 'off'); if (Sound.laughs) Sound.laugh(); };
    $('snd').onclick = e => { sound(); e.target.textContent = 'Sound: ' + (Sound.muted ? 'off' : 'on'); }; $('blp').onclick = e => { HUF.opts.bleep = !HUF.opts.bleep; e.target.textContent = 'TV-14 bleeps: ' + (HUF.opts.bleep ? 'on' : 'off'); };
  }
  function sound() { Sound.mute(!Sound.muted); $('snd0').textContent = Sound.muted ? 'Sound off' : 'Sound on'; }
  $('bPause').onclick = pause; $('snd0').onclick = () => { Sound.wake(); sound(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing()) pause(); });
  return { sceneOn, sceneOff, caption, title, select, cards, cycle, join, pickFor, pitch, hud, tick, note, banner, bill, shop, ending, pause, sound, playing, go() { if (go) go(); } };
})();

(async () => {
  try { await Promise.race([Promise.all(['40px "Bagel Fat One"', '600 20px "Grandstander"', '800 16px "Grandstander"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  await new Promise(r => setTimeout(r, 30)); HUF.start(); HUF.quality(HUF.quality()); UI.title(); requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('load').remove()));
})();
