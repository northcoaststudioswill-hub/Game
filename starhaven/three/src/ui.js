'use strict';
// Starhaven (3D): the interface. Dialogue on an engraved slab with the speaker's hand-drawn portrait (faces.js,
// the same portraits as the 2D game); narration on paper; choices; the goal; a prompt when there is something to
// talk to; the name of a place when she first walks into it; a page of her journal for the still moments; fades,
// and cinema bars while the story has the camera. Every say/choose/page returns a promise the story can await.
(function (S) {
  const U = S.ui = {};
  const $ = id => document.getElementById(id);
  U.NAMES = { wren: 'Wren', nessa: 'Nessa', lissa: 'Lissa', corvin: 'Corvin', rowan: 'Lord Rowan', folk1: 'Tam the smith', folk2: 'Old Mara', folk3: 'Hob', folk4: 'Pip', caelum: 'Caelum', guard: 'Dawn guard', maid: 'Ilse', vael: 'The Eclipse', lady: 'Lady Sorrel', mirelle: 'Mirelle', dusk1: 'A woman with chalk', dusk2: 'An old man', dusk3: 'The baker, probably', dusk4: 'A child', lord: 'Lord Ashe of Dusk', harpist: 'The harpist' };
  const FACE = { wren: 'wren_m', nessa: 'nessa', lissa: 'lissa', corvin: 'corvin', rowan: 'rowan', caelum: 'caelum' };
  let pending = null, typing = null, choosing = null, pageDone = null;

  U.blocking = () => !!(pending || choosing || pageDone || !$('title').hidden);
  U.tap = function () {
    if (!$('title').hidden) return;
    if (pageDone) { const f = pageDone; pageDone = null; $('page').classList.remove('show'); S.audio.sfx('ui'); f(); return; }
    if (choosing) return;
    if (typing) { typing.done(); return; }
    if (pending) { const f = pending; pending = null; $('dialog').classList.remove('show'); S.audio.sfx('ui'); f(); }
    U.syncTalk();
  };
  // while anyone is talking (or the story has the camera), the action buttons step aside
  U.syncTalk = () => document.body.classList.toggle('talking', !!(pending || typing || choosing || pageDone || (S.story && S.story.busy)));
  U.key = function (act) {
    if (act === 'pause') { if ($('title').hidden) U.menu(!$('menu').classList.contains('show')); return true; }
    if ($('menu').classList.contains('show')) return true;
    if (!U.blocking()) return false;
    if (choosing) { if (act === 'interact' || act === 'attack') { const b = choosing.btns[choosing.sel]; if (b) b.click(); } return true; }
    if (act === 'interact' || act === 'attack' || act === 'any' || act === 'dodge') U.tap();
    return true;
  };

  // the portrait is live when the speaker is here to be seen: a small render of their own face, refreshed while they talk
  let liveFig = null;
  setInterval(() => { if (!liveFig || !$('dialog').classList.contains('show') || !S.gfx.bust) return; try { S.gfx.bust(liveFig, $('d-face')); } catch (e) { liveFig = null; } }, 110);
  function portrait(who) {
    const c = $('d-face'); if (c.width !== 168) { c.width = c.height = 168; }
    const sp = who === 'wren' ? S.actors.player : S.actors.npcs.find(n => n.id === who);
    if (sp && sp.fig && !sp.hidden && sp.fig.group.visible !== false && S.gfx.post && S.gfx.post.on && S.gfx.q.shadows) { liveFig = sp.fig; try { S.gfx.bust(liveFig, c); return; } catch (e) { liveFig = null; } }
    liveFig = null; const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 84, 84);
    const id = FACE[who];
    const bg = (gg, N) => { const gr = gg.createRadialGradient(N * 0.5, N * 0.4, 2, N * 0.5, N * 0.5, N * 0.7); gr.addColorStop(0, who === 'rowan' ? '#5a4a2a' : '#2e2858'); gr.addColorStop(1, '#100c20'); gg.fillStyle = gr; gg.fillRect(0, 0, N, N); };
    if (who === 'vael') { g.fillStyle = '#06040e'; g.fillRect(0, 0, 84, 84); const gr = g.createRadialGradient(42, 42, 14, 42, 42, 34); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(240,232,255,1)'); gr.addColorStop(1, 'rgba(138,106,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 84, 84); g.fillStyle = '#000'; g.beginPath(); g.arc(42, 42, 19, 0, 6.3); g.fill(); return; }   // the Eclipse: a black disc ringed in white fire
    if (id && S.faces && S.faces.has(id)) { const p = S.faces.draw(id, null, bg); g.drawImage(p, 0, 0, 84, 84); }
    else {   // no drawn portrait: paint one from their own figure (skin, hair, and the face painted on their head)
      bg(g, 84); const n = S.actors.npcs.find(q => q.id === who), L = n && n.fig.L;
      if (!L) { g.fillStyle = '#e8c8a8'; g.beginPath(); g.arc(42, 40, 18, 0, 6.3); g.fill(); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(42, 32, 19, Math.PI, 0); g.fill(); return; }
      g.fillStyle = L.top; g.beginPath(); g.ellipse(42, 92, 34, 22, 0, 0, 6.3); g.fill();
      g.fillStyle = L.hairD || L.hair; g.beginPath(); g.ellipse(42, 44, 31, 34, 0, 0, 6.3); g.fill();   // hair behind
      g.fillStyle = L.skin; g.beginPath(); g.ellipse(42, 46, 25, 28, 0, 0, 6.3); g.fill();
      const fc = n.fig.J.face.canvas; g.drawImage(fc, 0, 0, fc.width, fc.height, 17, 18, 50, 56);       // the face they wear in the world
      if (L.hairStyle !== 'bald') { g.fillStyle = L.hair; g.beginPath(); g.ellipse(42, 26, 28, 15, 0, Math.PI, 0); g.fill(); g.beginPath(); g.moveTo(16, 28); for (let i = 0; i <= 6; i++) g.lineTo(18 + i * 8, 30 + (i % 2 ? 10 : 2)); g.lineTo(68, 28); g.fill();   // a fringe
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(42, 18, 16, 3, 0, 0, 6.3); g.fill(); }
      if (L.beard) { g.fillStyle = L.beard; g.beginPath(); g.ellipse(42, 68, 18, 12, 0, 0, Math.PI); g.fill(); }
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
  U.say = function (who, text, expr) {
    const d = $('dialog'), narr = who === 'narr'; document.body.classList.add('talking');
    d.classList.toggle('narr', narr); d.classList.add('show'); $('choices').innerHTML = ''; $('d-next').style.display = '';
    if (!narr) { portrait(who); $('d-name').textContent = (U.NAMES[who] || who).toUpperCase(); }
    const el = $('d-text'); el.textContent = '';
    const speaker = S.actors.npcs.find(n => n.id === who) || (who === 'wren' ? S.actors.player : null);
    (U.log = U.log || []).push({ who: narr ? '' : (U.NAMES[who] || who), text }); if (U.log.length > 60) U.log.shift();   // the dialogue log, for the menu
    if (speaker) { if (speaker === S.actors.player) speaker.speaking = true; else speaker.talking = true; speaker.fig.anim.storyExpr = expr || U.guessExpr(text);
      // everyone near turns to the speaker; the speaker looks at Wren (or, if it's Wren, at whoever spoke last)
      const all = [S.actors.player, ...S.actors.npcs.filter(n => !n.hidden)];
      for (const q of all) if (q !== speaker && q.pos.distanceTo(speaker.pos) < 9) q.fig.anim.lookAt = speaker.pos;
      speaker.fig.anim.lookAt = speaker === S.actors.player ? (U.lastSpeaker && U.lastSpeaker !== speaker && !U.lastSpeaker.hidden ? U.lastSpeaker.pos : null) : S.actors.player.pos; U.lastSpeaker = speaker; }
    return new Promise(res => {
      const per = { slow: 1, normal: 2, fast: 5, instant: 9999 }[S.settings.textSpeed] || 2;   // text speed
      let i = 0; const step = () => { if (!typing) return; i += per; el.textContent = text.slice(0, i); if (i % 6 === 0) S.audio.sfx('talk'); if (i >= text.length) typing.done(); };
      const iv = setInterval(step, 22);
      typing = { done: () => { clearInterval(iv); el.textContent = text; typing = null; if (speaker) { if (speaker === S.actors.player) speaker.speaking = false; else speaker.talking = false; } pending = res; if (S.test && S.test.auto) setTimeout(U.tap, S.test.hold || 30);
        else if (S.settings.autoAdvance) { const mine = res; setTimeout(() => { if (pending === mine) U.tap(); }, 1400 + text.length * 38); } } };   // auto-advance, if chosen
      if (S.test && S.test.auto) setTimeout(() => typing && typing.done(), 40);
    });
  };
  // a choice: the options as buttons under the last line
  U.choose = function (opts) {
    document.body.classList.add('talking');
    const d = $('dialog'); d.classList.remove('narr'); d.classList.add('show'); portrait('wren'); $('d-name').textContent = 'WREN'; $('d-text').textContent = ''; $('d-next').style.display = 'none';
    const box = $('choices'); box.innerHTML = '';
    return new Promise(res => {
      const btns = opts.map((o, i) => { const b = document.createElement('button'); b.className = 'choice' + (i ? '' : ' sel'); b.textContent = o; b.onclick = e => { if (e) e.stopPropagation(); choosing = null; box.innerHTML = ''; d.classList.remove('show'); S.audio.sfx('ui'); res(i); }; box.appendChild(b); return b; });
      choosing = { btns, sel: 0 };
      if (S.test && S.test.auto) setTimeout(() => btns[S.test.choice || 0].click(), 30);
    });
  };
  // a page of her journal: a drawing and a few words, for the moments that should be still
  U.page = function (title, draw, text) {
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
  U.prompt = function (text) { const p = $('prompt'); if (text) { p.textContent = text; p.classList.add('show'); } else p.classList.remove('show'); document.querySelector('.btn[data-act="interact"]').classList.toggle('hot', !!text); };
  let toastT = 0; U.toast = function (text) { const t = $('toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); };
  let areaT = 0; U.area = function (name, sub) { $('toast').classList.remove('show');   /* a new place clears any old hint */ const a = $('area'); a.querySelector('h2').textContent = name; a.querySelector('p').textContent = sub || ''; a.classList.add('show'); clearTimeout(areaT); areaT = setTimeout(() => a.classList.remove('show'), 3200); };
  U.fade = function (on) { $('fade').classList.toggle('on', on); return new Promise(r => setTimeout(r, 650)); };
  U.cine = function (on) { document.body.classList.toggle('cine', on); };
  U.wings = function () {
    const p = S.actors.player, box = $('wings'); if (!p) return; let h = '';
    const full = "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2018%2016%27%3E%3Cpath%20d%3D%27M1.5%2014.5C3.5%208%208%203.2%2016.5%201.5C14.6%204.6%2013%206%2010.6%207.2C12.6%207.2%2014%207.4%2015%208C12.8%2010.2%2010.4%2011%208%2011.2C9.2%2012%2010.3%2012.4%2011.4%2012.8C8%2014.6%204.6%2015.2%201.5%2014.5Z%27%20fill%3D%27%23ffd27a%27%20stroke%3D%27%2305040e%27%20stroke-width%3D%271.1%27/%3E%3C/svg%3E\")";
    const empty = full.replace('%23ffd27a', '%231c1a36').replace('%2305040e', '%234a4680');
    box.innerHTML = ''; for (let i = 0; i < S.T.hearts; i++) { const w = document.createElement('i'); w.className = 'wing'; w.style.backgroundImage = i < p.hp ? full : empty; box.appendChild(w); }
  };
  U.title = function (on) { $('title').hidden = !on; document.body.classList.toggle('titling', on); };

  // ---- the menu: pause, how the picture is drawn, sound, the frame rate, start again
  const QN = { auto: 'Auto', sharp: 'Sharp', smooth: 'Smooth' }; let qi = 'auto';
  U.menu = function (open) {
    if (open && S.menu) S.menu.render();
    $('menu').classList.toggle('show', open); S.paused = open; S.audio.sfx('ui');
    if (open) setTimeout(() => $('menu').querySelector('button').focus(), 0);
  };
  function wire() {
    // (the pause menu's buttons are handled in src/menu.js)
    // hold to skip: keep a finger on the words (or the talk key down) and the lines run past
    let holdT = 0; $('dialog').addEventListener('pointerdown', () => { U.holding = true; holdT = performance.now(); }); window.addEventListener('pointerup', () => { U.holding = false; });
    setInterval(() => { if (!S.settings.holdSkip || !$('dialog').classList.contains('show') || choosing) return; const held = (U.holding && performance.now() - holdT > 450) || (S.input.held && S.input.held.interact); if (held) U.tap(); }, 140);
    // tapping the words themselves goes on, as well as tapping the picture
    $('dialog').addEventListener('pointerdown', e => { if (choosing || e.target.closest('.choice')) return; e.preventDefault(); U.tap(); });
    $('page').addEventListener('pointerdown', e => { e.preventDefault(); U.tap(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})(window.SH);
