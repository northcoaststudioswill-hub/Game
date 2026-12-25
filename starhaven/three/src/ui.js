'use strict';
// Starhaven (3D): the interface. Dialogue on an engraved slab with the speaker's hand-drawn portrait (faces.js,
// the same portraits as the 2D game); narration on paper; choices; the goal; a prompt when there is something to
// talk to; the name of a place when she first walks into it; a page of her journal for the still moments; fades,
// and cinema bars while the story has the camera. Every say/choose/page returns a promise the story can await.
(function (S) {
  const U = S.ui = {};
  const $ = id => document.getElementById(id);
  U.NAMES = { sf1: 'Old Mara', sf2: 'Tam the smith', sf3: 'Pip', sf4: 'Hob', iris: 'Iris', vesper: 'Vesper', mind: 'Caelum, in her head', garrick: 'Garrick', thane: 'Thane', wren: 'Wren', nessa: 'Nessa', lissa: 'Lissa', corvin: 'Corvin', rowan: 'Lord Rowan', folk1: 'Tam the smith', folk2: 'Old Mara', folk3: 'Hob', folk4: 'Pip', caelum: 'Caelum', guard: 'Dawn guard', maid: 'Ilse', vael: 'The Eclipse', lady: 'Lady Sorrel', mirelle: 'Mirelle', king: 'The Iron King', dusk1: 'A woman with chalk', dusk2: 'An old man', dusk3: 'The baker, probably', dusk4: 'A child', lord: 'Lord Ashe of Dusk', harpist: 'The harpist',
    lt1: 'Maris, who sells lanterns', lt2: 'Hob, who sells pies', lt3: 'Sister Quill, who reads palms', lt4: 'Pell, a boatman', lt5: 'Dorrit, the bell-keeper', lt6: 'Junie', lt7: 'Old Orrin', lt8: 'A market-goer', lt9: 'A dock hand', hf1: 'Nell, with the bread', hf2: 'Odile', hf3: 'Bryn the cooper', hf4: 'A lamplighter', hf5: 'Old Fen', hf6: 'Sabine, at her door', herald: 'A Dawn herald', tidelord: 'Lord Halloran of the Tide', nerys: 'Lady Nerys', keeper: 'A canal-keeper', baker: 'Ottilie, the baker', coral: 'Coral', brannoc: 'Old Brannoc', tw1: 'A fishwife', tw2: 'A canal boatman', tw3: 'A flower-seller', tw4: 'A dock-hand', tw5: 'A lady of Halcyon', hm1: 'A net-mender', hm2: 'A fisher-child' };   // Starhaven's people, Chapter 2
  const FACE = { mind: 'caelum', garrick: 'bram', wren: 'wren_m', nessa: 'nessa', lissa: 'lissa', corvin: 'corvin', rowan: 'rowan', caelum: 'caelum' };
  let pending = null, typing = null, choosing = null, pageDone = null, howDone = null;

  U.blocking = () => !!(pending || typing || choosing || pageDone || howDone || !$('title').hidden);   // (while the words are still being written too: A, E or a click finishes them)
  // a passing remark, said while she is still in the middle of something (a fight, a run): it never takes her hands. The
  // talk button puts it away, everything else goes on working, and left alone it goes by itself
  const remark = () => !!(pending || typing) && !choosing && !pageDone && !howDone && $('title').hidden && !(S.story && S.story.busy) && S.cam.mode === 'follow' && !!S.actors.player && S.actors.player.control;
  U.remark = remark;
  U.navActive = () => $('menu').classList.contains('show') || !$('title').hidden || !!choosing || !!howDone || !!U.padHook;   // (padHook: a scene that wants the pad's directions and A, like the mural)   // the pad and the arrows navigate, rather than play
  U.tap = function () {
    if (!$('title').hidden) return;
    if (pageDone) { const f = pageDone; pageDone = null; $('page').classList.remove('show'); S.audio.sfx('ui'); f(); return; }
    if (choosing) return;
    if (typing) { typing.done(); return; }
    if (pending) { const f = pending; pending = null; $('dialog').classList.remove('show'); S.voice.stop(); S.audio.sfx('ui'); f(); }
    U.syncTalk();
  };
  // ---- the title and the chapter list by pad or keys: a gold ring round the one you are on
  let titleI = 1;
  U.focus = function (list, i) { document.querySelectorAll('.navf').forEach(e => e.classList.remove('navf')); const b = list[i]; if (b) { b.classList.add('navf'); try { b.focus({ preventScroll: true }); } catch (e) {} b.scrollIntoView({ block: 'nearest' }); } };
  function titleList() { const ch = $('chapters'); return !ch.hidden ? [...ch.querySelectorAll('button')] : [...$('title-btns').querySelectorAll('button')].filter(b => !b.hidden); }
  function titleKey(act) {
    const L = titleList(); if (!L.length) return; if (titleI >= L.length) titleI = 0;
    if (!document.querySelector('#title .navf')) { titleI = Math.max(0, L.findIndex(b => b.id === 'continue' && !b.hidden)); if (titleI < 0) titleI = 0; }
    if (MOVE[act]) { titleI = (titleI + MOVE[act] + L.length) % L.length; S.audio.sfx('talk'); }
    else if (PICK[act]) { const b = L[titleI]; S.audio.sfx('ui'); const wasCh = b && b.id === 'chapters-btn'; b && b.click(); if (wasCh) titleI = 0; }
    else if (act === 'back' && !$('chapters').hidden) { $('chapters').hidden = true; titleI = titleList().findIndex(b => b.id === 'chapters-btn'); S.audio.sfx('ui'); }
    U.focus(titleList(), titleI);
  }
  U.titleFocus = () => { if (S.input.device === 'pad') { titleI = Math.max(0, titleList().findIndex(b => b.id === 'continue' && !b.hidden)); U.focus(titleList(), titleI); } };
  // ---- how to play: the controls for whatever she is being played with, before the story starts (and in the menu)
  const CTRL = {
    pad: [['Move', 'Left stick'], ['Look', 'Right stick'], ['Talk, look, give', '<k class="pa">A</k>'], ['Strike', '<k class="px">X</k>'], ['Roll out of the way', '<k class="pb">B</k>'],
      ['Draw the bow', 'hold <k class="py">Y</k> or <k>LT</k>, let go to loose'], ['Strike (also)', '<k>RT</k>'], ['Paint a ward of light', '<k>LB</k>'], ['Lock on', '<k>RB</k> or click <k>R3</k>'],
      ['Parry', 'roll with <k class="pb">B</k> INTO an attack, as it comes'], ['Next target', 'd-pad left / right while locked'], ['Show the last tip again', 'd-pad up'], ['Menu', '<k>START</k> (<k>☰</k>)']],
    keys: [['Move', '<k>W</k><k>A</k><k>S</k><k>D</k>'], ['Look', 'move the mouse (click the game first to capture it), or the arrow keys'], ['Talk, look, give', '<k>E</k>'], ['Strike', '<k>J</k> or left click'], ['Roll out of the way', '<k>K</k> or <k>Space</k>'],
      ['Draw the bow', 'hold <k>B</k> or the right mouse button, let go to loose'], ['Paint a ward of light', '<k>Q</k>'], ['Lock on', '<k>Tab</k>'], ['Parry', 'roll INTO an attack, as it comes'], ['Menu', '<k>Esc</k>']],
    touch: [['Move', 'left thumb, anywhere on the left'], ['Look', 'drag on the right'], ['Talk, look, give', 'TALK'], ['Strike', 'STRIKE'], ['Roll out of the way', 'ROLL'],
      ['Draw the bow', 'hold BOW, let go to loose'], ['Paint a ward of light', 'PAINT'], ['Lock on', 'LOCK'], ['Parry', 'ROLL into an attack, as it comes'], ['Menu', 'MENU']],
  };
  const DEVN = { pad: 'CONTROLLER', keys: 'KEYBOARD', touch: 'TOUCH' }, DEVS = ['pad', 'keys', 'touch'];
  U.controlsHTML = function (dev) {
    return '<div class="c-devs">' + DEVS.map(d => `<button data-dev="${d}" class="${d === dev ? 'on' : ''}">${DEVN[d]}</button>`).join('') + '</div><table class="c-tab">' + CTRL[dev].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('') + '</table>'
      + '<p class="c-tip">Strike straight out of a dodge for a move of its own. In menus: ' + (dev === 'pad' ? 'the stick or d-pad moves, <k class="pa">A</k> picks, <k class="pb">B</k> goes back, <k>LB</k> <k>RB</k> change tabs.' : dev === 'keys' ? 'arrows move, <k>Enter</k> picks, <k>Esc</k> closes.' : 'tap.') + '</p>';
  };
  let howDev = 'keys';
  function howtoTab(d) { howDev = DEVS[(DEVS.indexOf(howDev) + d + 3) % 3]; $('howto').querySelector('.h-body').innerHTML = U.controlsHTML(howDev); S.audio.sfx('talk'); }
  // the first time: only what she needs in the first minute, big and clear, and a plain way on. The rest is taught
  // when it matters, and all of it is in MENU, CONTROLS.
  U.howtoHTML = function (dev) {
    const five = CTRL[dev].filter(r => /^(Move|Look|Talk, look, give|Strike|Roll out of the way)$/.test(r[0]));
    const go = dev === 'pad' ? '<k class="pa">A</k> Let\'s go' : dev === 'keys' ? '<k>E</k> or click: let\'s go' : 'Tap to begin';
    return '<div class="c-devs">' + DEVS.map(d => `<button data-dev="${d}" class="${d === dev ? 'on' : ''}">${DEVN[d]}</button>`).join('') + '</div><table class="c-tab h-five">' + five.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('') + '</table>'
      + '<p class="c-tip">The bow, the parry and painting are shown to you as you need them. Every control is in MENU, CONTROLS.</p><p class="h-go">' + go + '</p>'; };
  U.howto = function () {
    howDev = S.input.device || 'keys'; const el = $('howto'); el.querySelector('.h-body').innerHTML = U.howtoHTML(howDev); el.classList.add('show'); document.body.classList.add('talking');
    el.onclick = e => { const d = e.target.closest('[data-dev]'); if (d) { howDev = d.dataset.dev; el.querySelector('.h-body').innerHTML = U.howtoHTML(howDev); return; } U.howtoClose(); };
    return new Promise(res => { howDone = res; if (S.test && S.test.auto) setTimeout(U.howtoClose, 40); });
  };
  U.howtoClose = function () { if (!howDone) return; const f = howDone; howDone = null; $('howto').classList.remove('show'); S.audio.sfx('ui'); try { localStorage.setItem('starhaven3d.howto', '1'); } catch (e) {} U.syncTalk(); f(); };
  U.howtoSeen = () => { try { return !!localStorage.getItem('starhaven3d.howto'); } catch (e) { return true; } };
  // the button for a prompt, on whatever she is being played with
  U.glyph = act => { const d = S.input.device; if (d === 'touch') return ''; const P = { interact: '<k class="pa">A</k>', attack: '<k class="px">X</k>', dodge: '<k class="pb">B</k>', bow: '<k class="py">Y</k>', paint: '<k>LB</k>', lock: '<k>RB</k>' }, K = { interact: '<k>E</k>', attack: '<k>J</k>', dodge: '<k>K</k>', bow: '<k>B</k>', paint: '<k>Q</k>', lock: '<k>Tab</k>' }; return (d === 'pad' ? P : K)[act] || ''; };
  // while anyone is talking (or the story has the camera), the action buttons step aside
  U.syncTalk = () => { const r = remark(), B = document.body.classList; B.toggle('remark', r); B.toggle('talking', !(r && B.contains('touch')) && !!(pending || typing || choosing || pageDone || howDone || (S.story && S.story.busy && !(S.flight && S.flight.on)))); };   /* in the flight the controls stay: she is steering */
  const PICK = { interact: 1, attack: 1, dodge: 1 }, MOVE = { up: -1, left: -1, down: 1, right: 1 };
  U.key = function (act) {
    if (act === 'dev') { if ($('menu').classList.contains('show') && S.menu.tab === 'dev') U.menu(false); else if ($('title').hidden && S.dev) S.dev.open(); return true; }   // the controller's View button, with developer options on
    if (act === 'pause') { if (howDone) { U.howtoClose(); return true; } if (!$('title').hidden) { if (S.input.device === 'pad' && $('chapters').hidden) $($('continue').hidden ? 'start' : 'continue').click(); return true; }   /* the START button starts, or goes on from where she left off */ if ($('title').hidden) U.menu(!$('menu').classList.contains('show')); return true; }
    if ($('menu').classList.contains('show')) { if (S.menu && S.menu.key) S.menu.key(act); return true; }
    if (U.padHook && U.padHook(act)) return true;
    if (howDone) { if (PICK[act] || act === 'back' || act === 'any') U.howtoClose(); else if (act === 'tabL' || act === 'tabR' || MOVE[act]) howtoTab(MOVE[act] || (act === 'tabL' ? -1 : 1)); return true; }
    if (!$('title').hidden) { titleKey(act); return true; }
    if (!U.blocking() || (remark() && act !== 'interact')) return false;
    if (choosing) {
      if (MOVE[act]) { choosing.sel = (choosing.sel + MOVE[act] + choosing.btns.length) % choosing.btns.length; choosing.btns.forEach((b, i) => b.classList.toggle('sel', i === choosing.sel)); S.audio.sfx('talk'); }
      else if (PICK[act] && performance.now() - choosing.at > 350) { /* (never by the press that was hurrying the last line along) */ const b = choosing.btns[choosing.sel]; if (b) b.click(); }
      return true;
    }
    if (PICK[act] || act === 'any' || act === 'back') U.tap();
    return true;
  };

  // the portrait is live when the speaker is here to be seen: a small render of their own face, refreshed while they talk
  let liveFig = null;
U.face = dt => { if (!S.gfx.bustTick) return; const on = liveFig && $('dialog').classList.contains('show'); try { S.gfx.bustTick(dt, on ? liveFig : null, $('d-face')); } catch (e) { console.warn('portrait:', e); liveFig = null; } };   // called once a frame, when the picture has been drawn
  const CAST = { mind: 'caelum', herald: 'guard', baker: 'folk5', keeper: 'folk1' };   // who plays those who speak from out of sight
  function portrait(who, expr) {
    const c = $('d-face'); if (c.width !== 168) { c.width = c.height = 168; }
    const sp = who === 'wren' ? S.actors.player : S.actors.npcs.find(n => n.id === who);
    if (sp && sp.fig && !sp.hidden && sp.fig.group.visible !== false && S.gfx.post && S.gfx.post.on && S.gfx.q.shadows) { liveFig = sp.fig; try { S.gfx.bustStart(liveFig, c); return; } catch (e) { liveFig = null; } }
    liveFig = null; const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 84, 84);
    const id = FACE[who];
    const bg = (gg, N) => { const gr = gg.createRadialGradient(N * 0.5, N * 0.4, 2, N * 0.5, N * 0.5, N * 0.7); gr.addColorStop(0, who === 'rowan' ? '#5a4a2a' : '#2e2858'); gr.addColorStop(1, '#100c20'); gg.fillStyle = gr; gg.fillRect(0, 0, N, N); };
    if (who === 'vael') { g.fillStyle = '#06040e'; g.fillRect(0, 0, 84, 84); const gr = g.createRadialGradient(42, 42, 14, 42, 42, 34); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(240,232,255,1)'); gr.addColorStop(1, 'rgba(138,106,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 84, 84); g.fillStyle = '#000'; g.beginPath(); g.arc(42, 42, 19, 0, 6.3); g.fill(); return; }   // the Eclipse: a black disc ringed in white fire
    {   // one is taken in the studio, of them as they look now if they have been met, or of whoever they are cast as: the same face she sees when they stand before her
      const n = sp || S.actors.npcs.find(q => q.id === (CAST[who] || who)), L = n && n.fig && n.fig.L, cast = CAST[who] || who; if (L || S.rig.LOOKS[cast]) { try { if (S.gfx.headshot(who, L || S.rig.LOOKS[cast], expr, c)) return; } catch (e) { console.warn('portrait:', e); } g.setTransform(2, 0, 0, 2, 0, 0); }
      if (id && S.faces && S.faces.has(id)) { const p = S.faces.draw(id, null, bg); g.drawImage(p, 0, 0, 84, 84); return; }   // (the drawn ones, if the studio cannot)
      bg(g, 84); g.fillStyle = '#1a1630'; g.beginPath(); g.ellipse(42, 90, 36, 28, 0, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(42, 12); g.bezierCurveTo(70, 18, 66, 56, 62, 74); g.lineTo(22, 74); g.bezierCurveTo(18, 56, 14, 18, 42, 12); g.fill(); g.fillStyle = '#08060f'; g.beginPath(); g.ellipse(42, 46, 14, 20, 0, 0, 6.3); g.fill(); }   // no one she has ever seen: a hood, and the dark in it
  }
  // whoever is about to speak sits for a portrait beforehand, one at a time while something else is being said, so that nobody's
  // first word has to wait for their picture (only where portraits are taken in the studio: see portrait())
  let warmT = 0, warmQ = [], spare = null;
  U.warm = function (ids) { if (S.test && S.test.fast || S.gfx.post && S.gfx.post.on && S.gfx.q.shadows) return; for (const id of ids) if (id !== 'narr' && !warmQ.includes(id) && !S.gfx.hasSat(id)) warmQ.push(id); if (warmT || !warmQ.length) return;
    const next = () => { const id = warmQ.shift(); warmT = 0; if (id == null) return; if (!S.gfx.hasSat(id)) { const n = id === 'wren' ? S.actors.player : S.actors.npcs.find(q => q.id === id) || S.actors.npcs.find(q => q.id === (CAST[id] || id)), L = n && n.fig && n.fig.L || S.rig.LOOKS[CAST[id] || id]; if (L) { if (!spare) { spare = document.createElement('canvas'); spare.width = spare.height = 168; } try { S.gfx.headshot(id, L, 'calm', spare); } catch (e) {} } } if (warmQ.length) warmT = setTimeout(next, 420); }; warmT = setTimeout(next, 260); };
  // the storyteller. No box: one thought at a time, low on the picture, its words coming up one after another, and for each
  // thought a picture of its own (see broll.js). While the game is hers to play, it is only a caption, and asks for nothing
  // each line has the box to itself. One that is overtaken by another (a remark, when a scene begins) stops writing at once, and
  // whatever was waiting for it goes on when the box is free again: it never finishes, or writes over, the line that came after it
  let cur = null;
  function claim(res) { const old = cur; cur = res; if (!old || !(typing || pending === old)) return; pending = null; typing = null; const go = () => { if (S.paused || S.story.busy || U.blocking()) return setTimeout(go, 150); old(); }; setTimeout(go, 150); }
  async function tell(text) {
    const d = $('dialog'), el = $('d-text'), own = !!(S.story && S.story.busy), beats = own ? S.broll.beats(text) : [text]; (U.log = U.log || []).push({ who: '', text }); if (U.log.length > 60) U.log.shift();
    for (let i = 0; i < beats.length; i++) {
      if (own) S.broll.show(beats[i], i); document.body.classList.add('talking'); d.classList.add('narr', 'show'); $('choices').innerHTML = ''; $('d-next').style.display = '';
      const per = { slow: 85, normal: 48, fast: 22, instant: 0 }[S.settings.textSpeed]; el.textContent = ''; let k = 0; const bits = beats[i].split(/(\s+)/), gap = per == null ? 48 : S.settings.calm ? 0 : per;
      for (const w of bits) { if (!w.trim()) { el.appendChild(document.createTextNode(w)); continue; } const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.style.animationDelay = (gap * k++) + 'ms'; el.appendChild(s); } if (!gap) el.classList.add('now'); else el.classList.remove('now');
      await new Promise(res => {
        let tm = 0; claim(res); const mine = typing = { done: () => { clearTimeout(tm); el.classList.add('now'); typing = null; pending = res; if (S.test && S.test.auto) setTimeout(U.tap, S.test.hold || 30);
          else if (S.settings.autoAdvance || remark()) { const go = () => { if (S.paused) return setTimeout(go, 300); if (pending === res && (S.settings.autoAdvance || remark())) U.tap(); }; setTimeout(go, 2200 + beats[i].length * 62); } } };
        tm = setTimeout(() => typing === mine && mine.done(), S.test && S.test.auto ? 40 : gap * k + (gap ? 260 : 20)); U.syncTalk(); });
    }
  }
  // a line of dialogue: typed out, then a tap to go on
  // a face to go with each line: given by the story, or read from the words
  U.guessExpr = function (text) {
    if (/sorry|gone|lost|nobody|nothing left|dead|never|miss|alone|all that's left/i.test(text)) return 'sad';
    if (/\?!|!\?/.test(text)) return 'surprise';
    if (/^\.\.\.|^\u2026/.test(text)) return 'worry';
    if (/!/.test(text)) return 'smile';
    if (/\?$/.test(text)) return 'ask';
    return 'calm';
  };
  // 'go on' on whatever she is played with: the A button, E or a click, or a tap
  U.contHTML = (what) => { const d = S.input.device; return d === 'pad' ? '<k class="pa">A</k> ' + (what || '') + ' &#9656;' : d === 'keys' && !S.input.touch ? '<k>E</k> / click ' + (what || '') + ' &#9656;' : 'TAP ' + (what || '') + ' &#9656;'; };
  U.contRefresh = () => { const n = $('d-next'); if (n) n.innerHTML = U.contHTML(); const pg = $('page') && $('page').querySelector('small'); if (pg) pg.innerHTML = U.contHTML('to turn the page'); };
  // one passing remark waits for another to be said, rather than cutting it off; if a scene has begun by then, or it has waited too long, it is let go
  let queue = Promise.resolve();
  function after(who, text, expr) { const t0 = performance.now(); return queue = queue.then(() => new Promise(res => { const go = () => { if (S.paused) return setTimeout(go, 200); if (S.story.busy || performance.now() - t0 > 9000) return res(); if (U.blocking()) return setTimeout(go, 90); U.say(who, text, expr).then(res); }; go(); })); }
  U.say = function (who, text, expr) {
    if (remark() && S.voice.on() && S.voice.left() > 0) return after(who, text, expr);
    U.contRefresh();
    const d = $('dialog'), narr = who === 'narr'; if (narr) return tell(text); const vo = S.voice.say(who, text), rate = vo ? text.length / vo.dur : 0; document.body.classList.add('talking');
    d.classList.toggle('narr', narr); d.classList.add('show'); $('choices').innerHTML = ''; $('d-next').style.display = '';
    if (!narr) { portrait(who, expr || U.guessExpr(text)); $('d-name').textContent = (U.NAMES[who] || who).toUpperCase(); }
    const el = $('d-text'); el.textContent = '';
    const speaker = S.actors.npcs.find(n => n.id === who) || (who === 'wren' ? S.actors.player : null);
    (U.log = U.log || []).push({ who: narr ? '' : (U.NAMES[who] || who), text }); if (U.log.length > 60) U.log.shift();   // the dialogue log, for the menu
    if (speaker) { if (speaker === S.actors.player) speaker.speaking = true; else speaker.talking = true; speaker.fig.anim.storyExpr = expr || U.guessExpr(text); speaker.fig.anim.say = vo ? { text, t: -vo.wait * rate, rate } : { text, t: 0 };   /* the line itself, for the mouth to shape */
      // everyone near turns to the speaker; the speaker looks at Wren (or, if it's Wren, at whoever spoke last)
      const all = [S.actors.player, ...S.actors.npcs.filter(n => !n.hidden)];
      for (const q of all) if (q !== speaker && q.pos.distanceTo(speaker.pos) < 9) q.fig.anim.lookAt = speaker.pos;
      speaker.fig.anim.lookAt = speaker._to ? speaker._to.pos : speaker === S.actors.player ? (U.lastSpeaker && U.lastSpeaker !== speaker && !U.lastSpeaker.hidden ? U.lastSpeaker.pos : null) : speaker.saysTo || S.actors.player.pos; U.lastSpeaker = speaker; }
    return new Promise(res => {
      const per = { slow: 1, normal: 2, fast: 5, instant: 9999 }[S.settings.textSpeed] || 2;   // text speed
      let i = 0, t0 = performance.now(); const pace = vo && per <= 2, step = () => { if (typing !== me) { clearInterval(iv); if (speaker && !(speaker.fig.anim.say && speaker.fig.anim.say.text !== text)) { if (speaker === S.actors.player) speaker.speaking = false; else speaker.talking = false; } return; }
        if (vo) { const at = S.voice.at(), sy = speaker && speaker.fig.anim.say; if (at != null && at >= 0) { if (sy && sy.text === text && !sy.kept) { sy.t = at * rate; sy.kept = true; } }   /* the mouth begins when the voice does */
          if (pace && at != null) { if (at < 0 && performance.now() - t0 < 900) return; i = at < 0 ? i + 0.6 : Math.max(i, Math.ceil(at * rate * 1.12) + 1); } else i += per; } else i += per;   /* the words come as they are said, never far ahead of her */
        i = Math.max(1, i); el.textContent = text.slice(0, Math.floor(i)); if (!vo && i % 6 === 0) S.audio.sfx('talk'); if (i >= text.length) me.done(); };
      claim(res); const iv = setInterval(step, 22), me = typing = { done: () => { clearInterval(iv); el.textContent = text; typing = null; const hush = () => { if (speaker) { if (speaker === S.actors.player) speaker.speaking = false; else speaker.talking = false; } }; if (vo && S.voice.left() > 0) S.voice.whenDone(hush); else hush(); pending = res; if (S.test && S.test.auto) setTimeout(U.tap, S.test.hold || 30);
        else if (S.settings.autoAdvance || remark()) { const mine = res, go = () => { if (S.paused) return setTimeout(go, 300); if (pending === mine && S.voice.left() > 0) return setTimeout(go, S.voice.left() * 1000 + 350); if (pending === mine && (S.settings.autoAdvance || remark())) U.tap(); }; setTimeout(go, vo && S.voice.left() > 0 ? S.voice.left() * 1000 + 450 : 2000 + text.length * 58); } } };   // auto-advance, if chosen; and a passing remark always
      if (S.test && S.test.auto) setTimeout(() => typing === me && me.done(), 40); U.syncTalk();
    });
  };
  // a choice: the options as buttons under the last line
  U.choose = function (opts) {
    document.body.classList.add('talking');
    const d = $('dialog'); d.classList.remove('narr'); d.classList.add('show'); portrait('wren'); $('d-name').textContent = 'WREN'; $('d-text').textContent = ''; $('d-next').style.display = 'none';
    const box = $('choices'); box.innerHTML = '';
    return new Promise(res => {
      const btns = opts.map((o, i) => { const b = document.createElement('button'); b.className = 'choice' + (i ? '' : ' sel'); b.textContent = o; b.onclick = e => { if (e) e.stopPropagation(); choosing = null; box.innerHTML = ''; S.audio.sfx('ui'); const q = /^["\u201c](.+)["\u201d]$/.exec(o), over = () => { d.classList.remove('show'); res(i); };
        if (!q || !S.voice.say('wren', q[1], true)) return over();   /* what she says, in her own voice: it stays up, hers alone, till it is said (or a press moves it on) */
        const p = S.actors.player; $('d-text').textContent = q[1]; $('d-next').style.display = ''; p.speaking = true; p.fig.anim.say = { text: q[1], t: 0, rate: q[1].length / S.voice.left() }; S.voice.whenDone(() => { p.speaking = false; }); pending = over; const go = () => { if (pending !== over) return; if (S.paused || S.voice.left() > 0) return setTimeout(go, 120); setTimeout(() => { if (pending === over) U.tap(); }, 260); }; go(); }; box.appendChild(b); return b; });
      choosing = { btns, sel: 0, at: performance.now() };
      if (S.test && S.test.auto) setTimeout(() => btns[S.test.choice || 0].click(), 30);
    });
  };
  // a page of her journal: a drawing and a few words, for the moments that should be still
  // a card's picture, when a scene has not drawn its own: the place it belongs to, painted (a skyline under stars, the
  // wood, the wall, the Library's stacks, a dawn, the Umbra), with a gold rule and a little star, in the storybook's manner
  function cardArt(title) {
    const T = (title || '').toUpperCase(), kind = /TIDE|VAULT|THEFT|HALCYON/.test(T) ? 'sea' : /RING|FIVE|TETHER|ROOF|STARHAVEN|CHAPTER 1|ASHES|EVENING/.test(T) ? 'city' : /WALL|HOUND/.test(T) ? 'wall' : /LIBRARY|WORD/.test(T) ? 'stacks' : /DAWN|FIRST LIGHT|HORIZON|AURELLE/.test(T) ? 'dawn' : /UMBRA|DARK|CLIMB|FLIGHT/.test(T) ? 'umbra' : /ASH YARD|INTERLUDE/.test(T) ? 'ash' : 'wood';
    return (g, w, h) => {
      const skies = { sea: ['#3a5aa8', '#e8a8a0', '#ffd8a0'], city: ['#141236', '#3a2c6a', '#8a5a8a'], wall: ['#0e1030', '#2a2a5a', '#5a4a7a'], stacks: ['#2a1a20', '#5a3a2a', '#8a6a3a'], dawn: ['#6a7ad8', '#f0b8c8', '#ffe0a8'], umbra: ['#05040c', '#1a1038', '#3a1a5a'], ash: ['#140a14', '#3a1a1a', '#7a3a2a'], wood: ['#1a2448', '#4a5a98', '#b8b8e0'] }[kind];
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, skies[0]); sky.addColorStop(0.6, skies[1]); sky.addColorStop(1, skies[2]); g.fillStyle = sky; g.fillRect(0, 0, w, h);
      let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
      if (kind !== 'dawn' && kind !== 'stacks' && kind !== 'sea') for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,246,220,${0.3 + rnd() * 0.6})`; const s = rnd() < 0.1 ? 2 : 1; g.fillRect(rnd() * w, rnd() * h * 0.6, s, s); }
      const sil = kind === 'dawn' ? '#c88a8a' : kind === 'stacks' ? '#2a1812' : kind === 'ash' ? '#1a0c0c' : '#0c0a1e';
      g.fillStyle = sil;
      if (kind === 'city' || kind === 'ash') { for (let x = 0; x < w; x += 22 + rnd() * 18) { const bh = h * (0.18 + rnd() * 0.28), bw = 18 + rnd() * 16; g.fillRect(x, h - bh, bw, bh); g.beginPath(); g.moveTo(x - 2, h - bh); g.lineTo(x + bw / 2, h - bh - 14); g.lineTo(x + bw + 2, h - bh); g.fill();
          g.fillStyle = kind === 'ash' ? '#ff8a3a' : '#ffd27a'; for (let k = 0; k < 3; k++) if (rnd() < 0.6) g.fillRect(x + 4 + rnd() * (bw - 8), h - bh + 8 + rnd() * (bh - 16), 3, 4); g.fillStyle = sil; }
        g.fillRect(w * 0.62, h * 0.22, 16, h * 0.5); g.beginPath(); g.moveTo(w * 0.62 - 6, h * 0.22); g.lineTo(w * 0.62 + 8, h * 0.08); g.lineTo(w * 0.62 + 22, h * 0.22); g.fill(); }
      else if (kind === 'wall') { g.fillRect(0, h * 0.62, w, h * 0.38); for (let x = 0; x < w; x += 18) g.fillRect(x, h * 0.56, 10, h * 0.08); for (const x of [w * 0.1, w * 0.85]) g.fillRect(x, h * 0.3, 30, h * 0.4); g.fillStyle = '#ffb060'; for (let i = 0; i < 6; i++) g.fillRect(30 + i * w / 6, h * 0.58, 4, 4); }
      else if (kind === 'stacks') { for (let row = 0; row < 3; row++) for (let x = 0; x < w; x += 6 + rnd() * 6) { g.fillStyle = ['#6a2a2e', '#2e4a6a', '#5a4a2a', '#3a5a3a', '#4a2a5a'][Math.floor(rnd() * 5)]; g.fillRect(x, h * (0.18 + row * 0.27), 5 + rnd() * 3, h * 0.22); } g.fillStyle = 'rgba(255,220,160,0.25)'; g.beginPath(); g.moveTo(w * 0.45, 0); g.lineTo(w * 0.6, 0); g.lineTo(w * 0.7, h); g.lineTo(w * 0.35, h); g.fill(); }
      else if (kind === 'dawn') { g.fillStyle = '#fff4dc'; g.beginPath(); g.arc(w * 0.5, h * 0.78, 34, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8b0b8'; g.fillRect(0, h * 0.78, w, h * 0.22); g.fillStyle = '#f4e8d8'; for (let i = 0; i < 8; i++) g.fillRect(w * 0.18 + i * w * 0.09, h * 0.5, 6, h * 0.3); }
      else if (kind === 'sea') { const sea = g.createLinearGradient(0, h * 0.62, 0, h); sea.addColorStop(0, '#5ab8d0'); sea.addColorStop(1, '#2a6a98'); g.fillStyle = sea; g.fillRect(0, h * 0.62, w, h * 0.38);
          g.fillStyle = 'rgba(255,240,200,0.7)'; for (let i = 0; i < 16; i++) g.fillRect(rnd() * w, h * 0.66 + rnd() * h * 0.3, 8 + rnd() * 14, 1.5);
          for (let i = 0; i < 9; i++) { const x = i * 16, bh = h * (0.08 + rnd() * 0.12); g.fillStyle = '#f4ece0'; g.fillRect(x, h * 0.62 - bh, 14, bh); g.fillStyle = '#3a7ab8'; g.beginPath(); g.moveTo(x - 1, h * 0.62 - bh); g.lineTo(x + 7, h * 0.62 - bh - 7); g.lineTo(x + 15, h * 0.62 - bh); g.fill(); }
          const vx = w * 0.6, vy = h * 0.22; g.strokeStyle = '#2a2a3a'; g.lineWidth = 2; for (const [ex, ey] of [[w * 0.32, h * 0.62], [w * 0.95, h * 0.6], [w * 0.7, h * 0.64]]) { g.beginPath(); g.moveTo(vx, vy + 10); g.quadraticCurveTo((vx + ex) / 2, (vy + ey) / 2 + 22, ex, ey); g.stroke(); }
          g.fillStyle = '#6a7a98'; g.beginPath(); g.moveTo(vx - 26, vy); g.lineTo(vx + 26, vy); g.lineTo(vx + 8, vy + 22); g.lineTo(vx - 8, vy + 22); g.fill(); g.fillRect(vx - 18, vy - 16, 36, 16); g.fillStyle = '#3a6aa8'; for (const dx of [-16, 16]) { g.beginPath(); g.moveTo(vx + dx - 5, vy - 16); g.lineTo(vx + dx, vy - 28); g.lineTo(vx + dx + 5, vy - 16); g.fill(); }
          g.fillStyle = 'rgba(160,224,255,0.45)'; g.fillRect(vx - 3, vy + 22, 6, h * 0.3); }
      else if (kind === 'umbra') { for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(160,120,255,0.5)'; const x = rnd() * w, y = h * 0.4 + rnd() * h * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 30 - rnd() * 30); g.lineTo(x + 12, y); g.fill(); } }
      else { for (let x = -10; x < w; x += 16 + rnd() * 14) { const th = h * (0.3 + rnd() * 0.35); g.beginPath(); g.moveTo(x, h); g.lineTo(x + 14, h - th); g.lineTo(x + 28, h); g.fill(); } g.fillStyle = '#e8ecff'; g.fillRect(0, h * 0.9, w, h * 0.1); }
      g.strokeStyle = 'rgba(232,192,112,0.9)'; g.lineWidth = 2; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#e8c070'; g.font = '20px Georgia, serif'; g.textAlign = 'center'; g.fillText('\u2726', w / 2, 24);
    }; }
  U.page = function (title, draw, text) {
    if (!draw) draw = cardArt(title);   // every card gets its picture
    U.contRefresh();
    const pg = $('page'); pg.querySelector('h3').textContent = title; pg.querySelector('p').textContent = text || '';
    const c = pg.querySelector('canvas'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); if (draw) draw(g, c.width, c.height); c.style.display = draw ? '' : 'none';
    document.body.classList.add('talking'); pg.classList.add('show'); return new Promise(res => { pageDone = res; if (S.test && S.test.auto) setTimeout(U.tap, S.test.pageHold || 60); });
  };
  // the alpha's name and how much fight is left in it, along the bottom of the screen
  U.boss = function (w) {
    const el = $('boss'); if (!w || w.dead) { el.classList.remove('on'); return; }
    el.classList.add('on'); el.querySelector('b').textContent = w.name || ''; el.querySelector('i').style.width = Math.max(0, w.hp / w.maxHp * 100) + '%';
  };
  U.goal = function (text) { const g = $('goal'); g.innerHTML = text ? '<b>&#10022;</b>' + text : ''; g.style.opacity = text ? 1 : 0; };
  U.prompt = function (text) { const p = $('prompt'); if (text) { const h = U.glyph('interact') + '<span>' + String(text).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]) + '</span>'; if (p.dataset.h !== h) { p.innerHTML = h; p.dataset.h = h; } p.classList.add('show'); } else p.classList.remove('show'); document.querySelector('.btn[data-act="interact"]').classList.toggle('hot', !!text); };
  let toastT = 0; U.toast = function (text) { const t = $('toast'); t.textContent = text; t.classList.add('show'); U.lastTip = null; clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); };
  // a tip that names buttons: {attack}, {dodge}, {jump}, {dash}, {bow}, {paint}, {lock}, {interact}, {move}, {look},
  // {menu} are drawn for whatever she is being played with (the Xbox buttons, the keys, or the touch buttons), and
  // redrawn if that changes while the tip is up. D-pad up shows the last one again.
  const BTN = {
    attack: ['<k class="px">X</k>', '<k>J</k>', 'STRIKE'], dodge: ['<k class="pb">B</k>', '<k>K</k>/<k>Space</k>', 'ROLL'], jump: ['<k class="pb">B</k>', '<k>K</k>/<k>Space</k>', 'JUMP'],
    dash: ['<k class="py">Y</k>', '<k>B</k>', 'DASH'], bow: ['hold <k class="py">Y</k> or <k>LT</k>', 'hold <k>B</k>', 'hold BOW'], paint: ['<k>LB</k>', '<k>Q</k>', 'PAINT'], lock: ['<k>RB</k>', '<k>Tab</k>', 'LOCK'],
    interact: ['<k class="pa">A</k>', '<k>E</k>', 'TALK'], move: ['the left stick', '<k>W</k><k>A</k><k>S</k><k>D</k>', 'your left thumb'], look: ['the right stick', 'the mouse (or the arrows)', 'a drag on the right'],
    menu: ['<k>☰</k>', '<k>Esc</k>', 'MENU'], pick: ['<k class="pa">A</k>', 'a click (or <k>E</k>)', 'a tap'], swap: ['<k>&#9664;</k><k>&#9654;</k> on the d-pad', '<k>1</k> / <k>2</k>', 'the &#8644; button by PAINT'], aim: ['the d-pad (or the left stick)', '<k>A</k>/<k>D</k> (or the arrows)', 'a tap'] };
  U.btn = act => { const d = S.input.device, b = BTN[act]; if (!b) return act; return d === 'pad' ? b[0] : d === 'touch' || S.input.touch ? b[2] : b[1]; };
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  U.tip = function (tpl, ms) { const t = $('toast'); U.lastTip = tpl; U.tipRefresh(); t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 4200); };
  U.tipRefresh = function () { if (!U.lastTip) return; $('toast').innerHTML = esc(U.lastTip).replace(/\{(\w+)\}/g, (m, k) => BTN[k] ? U.btn(k) : m); };
  U.tipAgain = function () { if (U.lastTip) U.tip(U.lastTip); const g = $('goal'); if (g) { g.classList.remove('pulse'); void g.offsetWidth; g.classList.add('pulse'); } };
  let areaT = 0; U.area = function (name, sub) { $('toast').classList.remove('show');   /* a new place clears any old hint */ const a = $('area'); a.querySelector('h2').textContent = name; a.querySelector('p').textContent = sub || ''; a.classList.add('show'); clearTimeout(areaT); areaT = setTimeout(() => a.classList.remove('show'), 3200); };
  U.fade = function (on) { if (!on && S.dark && S.dark() && !(S.test && S.test.noRender)) S.gfx.render();   /* the first picture of a place is the slow one: it is drawn while the screen is still black */
    $('fade').classList.toggle('on', on); if (!on && $('loading')) $('loading').classList.remove('on'); return new Promise(r => setTimeout(r, 650)); };
  U.cine = function (on) { document.body.classList.toggle('cine', on); };
  U.wings = function () {
    const p = S.actors.player, box = $('wings'); if (!p) return;
    const full = "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2018%2016%27%3E%3Cpath%20d%3D%27M1.5%2014.5C3.5%208%208%203.2%2016.5%201.5C14.6%204.6%2013%206%2010.6%207.2C12.6%207.2%2014%207.4%2015%208C12.8%2010.2%2010.4%2011%208%2011.2C9.2%2012%2010.3%2012.4%2011.4%2012.8C8%2014.6%204.6%2015.2%201.5%2014.5Z%27%20fill%3D%27%23ffd27a%27%20stroke%3D%27%2305040e%27%20stroke-width%3D%271.1%27/%3E%3C/svg%3E\")";
    const empty = full.replace('%23ffd27a', '%231c1a36').replace('%2305040e', '%234a4680');
    box.innerHTML = ''; for (let i = 0; i < S.T.hearts; i++) { const w = document.createElement('i'); w.className = 'wing'; w.style.backgroundImage = i < Math.floor(p.hp + 1e-6) ? full : empty; if (p.hp - i > 0.01 && p.hp - i < 0.99) { w.style.backgroundImage = full; w.classList.add('half'); } box.appendChild(w); }
  };
  U.title = function (on) { $('title').hidden = !on; document.body.classList.toggle('titling', on); };

  // ---- the menu: pause, how the picture is drawn, sound, the frame rate, start again
  U.menu = function (open) {
    if (open && S.menu) { S.menu.padOn = S.input.device === 'pad'; S.menu.navI = 0; S.menu.confirm = null; S.menu.render(); }
    $('menu').classList.toggle('show', open); S.paused = open; S.audio.sfx('ui');
    if (open && !(S.menu && S.menu.padOn)) setTimeout(() => { const b = $('menu').querySelector('.m-body button'); if (b) b.focus(); }, 0);
  };
  function wire() {
    // (the pause menu's buttons are handled in src/menu.js)
    // hold to skip: keep the talk key or button down and the lines run past. Never by finger: a finger rests, and slides, and a
    // phone does not always say when it is lifted, so on glass every line waits for a tap of its own
    setInterval(() => { U.syncTalk(); if (!S.settings.holdSkip || !$('dialog').classList.contains('show') || choosing) return; const I = S.input; if (I.talkT && performance.now() - I.talkT > 550 && !S.paused) U.tap(); }, 140);
    // tapping the words themselves goes on, as well as tapping the picture
    $('dialog').addEventListener('pointerdown', e => { if (choosing || e.target.closest('.choice')) return; if (e.pointerType === 'touch') { U.touch(e); return; } e.preventDefault(); U.tap(); });
    // on glass: a tap is a finger put down and lifted again in the same place, and not the second of a stutter
    let dn = null, last = 0; U.touch = e => { dn = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; };
    window.addEventListener('pointerup', e => { const d = dn; if (!d || e.pointerId !== d.id) return; dn = null; const t = performance.now(); if (t - d.t > 700 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || t - last < 280) return; last = t; if (!choosing) U.tap(); }); window.addEventListener('pointercancel', () => { dn = null; });
    $('page').addEventListener('pointerdown', e => { e.preventDefault(); U.tap(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})(window.SH);
