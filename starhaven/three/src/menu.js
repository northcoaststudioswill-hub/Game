'use strict';
// Starhaven (3D): the pause menu, in tabs. GAME: where you are (chapter, place, what to do now), and the ways out
// (resume, restart this chapter, the chapter list, start over). JOURNAL: what you have found and what you chose.
// LOG: the last things anyone said. SETTINGS: picture and effects, text, sound, camera. ACCESS: larger text, high
// contrast, calmer effects, hold to skip. Every setting is kept in this browser and applies at once.
(function (S) {
  const M = S.menu = { tab: 'game' };
  const $ = id => document.getElementById(id);
  const CH = { jumpBelow: 'Chapter 5 · The Road Below', jumpHub: 'Starhaven · The Open City', jumpVault: 'Chapter 3 · The Hanging Vault', begin: 'Prologue · Hollowmere', jumpDawn: 'Prologue · The Dawnhold', jumpUmbra: 'Prologue · The Umbra', jumpClimb: 'Prologue · The Climb', jumpCh1: 'Chapter 1 · Ashes', jumpAsh: 'Interlude · The Ash Yard' , jumpRing: 'Chapter 2 · The Training Ring', jumpLib: 'Chapter 2 · The Library', jumpTether: 'Chapter 2 · The Tether', jumpRoofs: 'Chapter 2 · The Rooftops', jumpWall: 'Chapter 2 · The North Wall', jumpEvening: 'Chapter 2 · The Evening', jumpTide: 'Chapter 3 · The Tide\'s Bay', jumpSiege: 'Chapter 4 · The Night of Glass', jumpLamps: 'Chapter 4 · The Lamplighter' };
  M.chapter = function () {   // which chapter the story is in now
    const st = S.story.step, p = S.actors.player;
    if (st === 'hub') return 'jumpHub'; if (st === 'below') return 'jumpBelow'; if (st === 'lamps') return 'jumpLamps'; if (st === 'siege') return 'jumpSiege'; if (st === 'vault' || st === 'tideFall' || st === 'tideEnd') return 'jumpVault'; if (st === 'tide' || st === 'tideNight' || st === 'tideAfter') return 'jumpTide'; if (st === 'evening') return 'jumpEvening'; if (st === 'wall') return 'jumpWall'; if (st === 'roofs') return 'jumpRoofs'; if (st === 'tether') return 'jumpTether'; if (st === 'lib') return 'jumpLib'; if (st === 'ring') return 'jumpRing'; if (st === 'ash') return 'jumpAsh'; if (st === 'ch1') return 'jumpCh1'; if (st === 'umbra') return p && p.climb ? 'jumpClimb' : 'jumpUmbra';
    if (st === 'dawnhold' || st === 'eclipse') return 'jumpDawn'; return 'begin';
  };
  const TABS = [['game', 'GAME'], ['map', 'MAP'], ['journal', 'JOURNAL'], ['log', 'LOG'], ['controls', 'CONTROLS'], ['settings', 'SETTINGS'], ['access', 'ACCESS']];
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const tabList = () => S.dev && S.dev.on ? TABS.concat([['dev', 'DEV']]) : TABS;
  function tabs() { return '<div class="m-tabs">' + tabList().map(([k, n]) => `<button data-tab="${k}" class="${M.tab === k ? 'on' : ''}">${n}</button>`).join('') + '</div>'; }
  // the graphics slider: Auto, then five levels; a tap on a step, or left and right on a controller
  const gfxRow = s => { const G = S.gfx, cur = s.graphics == null ? 'auto' : String(s.graphics), d = G.device || {}, now = G.TIERS[G.tier] ? G.TIERS[G.tier].name : '';
    const hint = cur === 'auto' ? 'Auto: ' + now + (d.mobile ? ' for this phone' : ' for this device') + (G.stepped ? ', stepped down for speed' : '') : { 0: 'Fewest pixels, no shadows or effects: for older phones', 1: 'No shadows or effects, softer picture', 2: 'Shadows and effects, one pixel per pixel', 3: 'Sharper, smoother edges', 4: 'Everything, finest bodies and shadows: for a strong PC' }[cur];
    const steps = [['auto', 'Auto'], ['0', 'Lowest'], ['1', 'Low'], ['2', 'Med'], ['3', 'High'], ['4', 'Ultra']];
    return `<div class="m-gfx"><span>Graphics<small>${hint}</small></span><div class="m-seg">` + steps.map(([v, l], i) => `<button data-gfx="${v}" class="${v === cur ? 'on' : ''}${v !== 'auto' && cur === 'auto' && +v === G.tier ? ' auto' : ''}"><i style="height:${i ? 4 + i * 3 : 8}px"></i>${l}</button>`).join('') + '</div></div>'; };
  const row = (key, label, val, hint) => `<button class="m-row" data-set="${key}"><span>${label}${hint ? `<small>${hint}</small>` : ''}</span><b>${val}</b></button>`;
  const onoff = v => v ? 'On' : 'Off';
  function body() {
    const s = S.settings, F = S.flags, St = S.story, p = S.actors.player;
    if (M.tab === 'game') {
      const ar = p ? S.world.areaAt(p.pos.x, p.pos.z) : null, goal = ($('goal').textContent || '').replace(/^✦/, '') || '—';
      return `<div class="m-where"><b>${esc(CH[M.chapter()])}</b><span>${esc(ar ? ar.name : '')}</span><p>${esc(goal)}</p></div>
        <button class="m-big" data-act="resume">Resume</button>${St.step === 'ash' ? '<button class="m-big" data-act="checkpoint">Back to the last checkpoint</button>' : ''}<button class="m-big${M.confirm === 'restart' ? ' warn' : ''}" data-act="restart">${M.confirm === 'restart' ? 'Press again: restart this chapter' : 'Restart this chapter'}</button>
        <button class="m-big${M.confirm === 'chapters' ? ' warn' : ''}" data-act="chapters">${M.confirm === 'chapters' ? 'Press again: leave for the chapter list' : 'Chapters'}</button><button class="m-big" data-act="feedback">Send feedback</button><button class="m-big ghost${M.confirm === 'over' ? ' warn' : ''}" data-act="over">${M.confirm === 'over' ? 'Press again: start over from the beginning' : 'Start over from the beginning'}</button>`;
    }
    if (M.tab === 'feedback') {
      return `<div class="m-fb"><p>Write what happened, what felt wrong, or what you loved. Then copy the report and send it to whoever sent you the game.</p>
        <textarea id="fb-note" rows="3" placeholder="What happened? (optional)">${esc(M.note || '')}</textarea>
        <pre id="fb-report">${esc(M.report())}</pre>
        <button class="m-big" data-act="copy">Copy report</button><button class="m-big ghost" data-act="back">Back</button><span id="fb-done"></span></div>`;
    }
    if (M.tab === 'dev') return S.dev && S.dev.on ? S.dev.html() : (M.tab = 'game', body());
    if (M.tab === 'map') return M.mapHTML();
    if (M.tab === 'journal') {
      const sec = (t, items) => `<h4>${t}</h4>` + (items.length ? '<ul>' + items.map(i => `<li>${i}</li>`).join('') + '</ul>' : '<p class="m-none">Nothing yet.</p>');
      const found = St.foundNames || [], given = St.given || 0, gave = { father: 'Father\'s voice', paint: 'The fox on the wall', nessa: 'Nessa laughing' }[F.gave];
      const things = [];
      if (F.readStone) things.push('<b>The Accord stone:</b> what is struck from the sky is paid for with a name.');
      if (F.shot) things.push('<b>The low star</b>, shot down in the glade. It was the Dawn House\'s heir.');
      if (St.step && ['night', 'dawn', 'stair', 'end', 'dawnhold', 'eclipse', 'umbra', 'ch1'].includes(St.step)) things.push('<b>The word on her palm</b>, in letters that are not letters.');
      if (F.silver) things.push('<b>Father\'s satchel:</b> his snare tally, a page in his hand, four silver arrowheads.');
      if (F.debt) things.push('<b>The debt:</b> a ring of tiny stars round her left wrist. Caelum\'s name.');
      if (F.ranDark) things.push('<b>Half of a star:</b> Caelum\'s, given in the dark. She is Lit.');
      const choices = [];
      if (F.painted) choices.push('She painted ' + ({ wood: 'the winter wood', sisters: 'Nessa and Lissa', dawn: 'the Dawnhold, empty' })[F.painted] + ' for Rowan.');
      if (gave) choices.push('In the Weighing she gave the dark: <b>' + gave + '</b>. She does not remember it.');
      if (F.muralName) choices.push('She named the constellation <b>' + ({ Lamplighter: 'the Lamplighter', Lantern: 'the Lamplighter', Wren: 'the Wren', Lamps: 'Mirelle\'s Lamps' })[F.muralName] + '</b>.');
      if (F.tether) choices.push('On the roof, told of the Tether, she ' + ({ angry: 'was angry, and he let her be', undo: 'asked if it could be undone', hand: 'took his hand' })[F.tether] + '.');
      { const bonds = S.save.get().bonds || {}, who = { garrick: 'Garrick', iris: 'Iris', thane: 'Thane', vesper: 'Vesper', caelum: 'Caelum' }, got = Object.keys(who).filter(k => bonds[k]).map(k => '&#9829; ' + who[k]); { const c = S.side.count(); if (c.found) choices.push('Curiosities found: ' + c.found + ' of ' + c.total); }
        if (S.faded && S.faded.count()) choices.push('Colour brought back: ' + S.faded.count() + ' of ' + S.faded.total + ' faded places.');
        if (S.story.sparkCount && S.story.sparkCount()) { const n = S.story.sparkCount(), G = S.story.GIFTS, nx = G.find(g => n < g[0]); choices.push('Her borrowed light: ' + n + ' sparks woken' + (nx ? ' (' + nx[0] + ' for the next gift)' : '') + '. ' + G.filter(g => n >= g[0]).map(g => '&#10022; ' + g[1].charAt(0).toUpperCase() + g[1].slice(1) + '\'s gift').join(', ')); }
        if (S.story.errands) for (const [name, st] of S.story.errands()) choices.push('Errand: ' + name + (st === 2 ? ' &#10003;' : ' (in hand)'));
        if (S.story.hubMet && S.story.hubMet()) choices.push('In the city with the Five: ' + S.story.hubMet() + ' of 6'); if (got.length) choices.push('Evenings in the Five\'s house: ' + got.join(', ') + '.'); }
      let book = ''; if (S.wren) { const P = S.wren.PAGES, pg = S.wren.pages, keys = S.wren.order, n = keys.filter(k => pg[k]).length;
        book = '<h4>HER SKETCHBOOK (' + n + ' of ' + keys.length + ')</h4>' + (n ? '<div class="m-sketch">' + keys.map((k, i) => pg[k] ? `<figure data-sketch="${k}" style="--r:${((i * 37) % 5 - 2) * 0.6}deg">${pg[k].img ? `<img src="${pg[k].img}" alt="">` : '<div class="blank">(the page is too full to keep)</div>'}<figcaption>${esc(P[k][0])}</figcaption><p>${esc(P[k][1])}</p></figure>` : '').join('') + '</div>' : '<p class="m-none">Nothing drawn yet. Stand still somewhere, and she may want to draw it.</p>'); }
      return book + sec('LOST NAMES IN THE WOOD (' + found.length + ' of 5)', found.map(esc)) + sec('NAMES GIVEN BACK IN STARHAVEN (' + given + ' of 4)', (St.givenNames || []).map(esc)) + sec('THINGS SHE CARRIES', things) + sec('WHAT SHE CHOSE', choices);
    }
    if (M.tab === 'controls') return '<div class="m-ctrl">' + S.ui.controlsHTML(M.dev || S.input.device || 'keys') + '</div>';
    if (M.tab === 'log') { const L = S.ui.log || []; return L.length ? '<div class="m-log">' + L.slice(-30).map(l => `<p><b>${esc(l.who)}</b> ${esc(l.text)}</p>`).join('') + '</div>' : '<p class="m-none">Nobody has said anything yet.</p>'; }
    if (M.tab === 'settings') {
      return gfxRow(s) + row('difficulty', 'Difficulty', { easy: 'Easy', normal: 'Normal', hard: 'Hard' }[s.difficulty || 'normal'], { easy: 'Half damage, slower wind-ups, your cuts hit harder', normal: 'As it was made', hard: 'Quicker wind-ups, tougher foes, shorter grace after a hit' }[s.difficulty || 'normal'])
        + row('aimAssist', 'Aim assist', onoff(s.aimAssist), 'With a controller or touch: the bow eases onto a target')
 + row('bloom', 'Bloom (glow on bright things)', onoff(s.bloom)) + row('dof', 'Soft focus in scenes', onoff(s.dof))
        + row('rumble', 'Controller rumble', onoff(s.rumble), 'A buzz when she is hit, parries, or lands a heavy cut') + row('textSpeed', 'Text speed', { slow: 'Slow', normal: 'Normal', fast: 'Fast', instant: 'Instant' }[s.textSpeed]) + row('autoAdvance', 'Auto-advance dialogue', onoff(s.autoAdvance))
        + row('music', 'Music volume', Math.round(s.music * 100) + '%') + row('sfx', 'Sound effects volume', Math.round(s.sfx * 100) + '%') + row('voice', 'Voice volume', Math.round(s.voice * 100) + '%')
        + row('sens', 'Camera sensitivity', Math.round(s.sens * 100) + '%') + row('invert', 'Invert look up/down', onoff(s.invert)) + row('mouseLock', 'Mouse look', s.mouseLock ? 'Capture' : 'Drag', 'Capture: click the game and the mouse turns the camera (Esc frees it). Drag: hold a button and drag') + row('hints', 'Control hints', onoff(s.hints)) + row('fps', 'Show frame rate', onoff(s.fps))
        + row('devOn', 'Developer options', onoff(S.dev && S.dev.on), 'Adds a DEV tab: warps, god mode, fly, game speed, time of day, enemies, wireframe. Also the ` key, or View on a controller');
    }
    return row('largeText', 'Larger text', onoff(s.largeText)) + row('contrast', 'High-contrast dialogue', onoff(s.contrast)) + row('calm', 'Calmer effects', onoff(s.calm), 'Much less screen shake, flashing and glow')
      + row('holdSkip', 'Hold to skip dialogue', onoff(s.holdSkip), 'Keep the talk key or button down to run through lines (on a touch screen, tap for each line)');
  }
  // ---- the feedback report: where they are, how it runs on this device, what went wrong. Nothing leaves the
  // device unless they copy it and send it themselves.
  M.report = function () {
    const p = S.actors.player, st = S.settings, r = S.gfx.renderer, info = r && r.info ? r.info.render : {}, ar = p ? S.world.areaAt(p.pos.x, p.pos.z) : null;
    const L = ['STARHAVEN 3D feedback', 'build: ' + (window.SH_BUILD || '?'), 'where: ' + (CH[M.chapter()] || '?') + ' / ' + (ar ? ar.name : '?') + ' / step ' + (S.story.step || '-') + (p ? ' / at ' + Math.round(p.pos.x) + ',' + Math.round(p.pos.z) + ' hp ' + p.hp : ''),
      'goal: ' + (($('goal').textContent || '').replace(/^✦/, '') || '-'),
      'fps: ' + (S.fpsAvg ? Math.round(S.fpsAvg) : '?') + ' (low ' + (S.fpsLow ? Math.round(S.fpsLow) : '?') + ')   draws ' + (info.calls || '?') + '   tris ' + (info.triangles || '?'),
      'screen: ' + innerWidth + 'x' + innerHeight + ' @' + (devicePixelRatio || 1) + (S.input.touch ? ' touch' : '') + '   graphics ' + (st.graphics === 'auto' || st.graphics == null ? 'auto→' : '') + (S.gfx.T ? S.gfx.T.name : '?') + (S.gfx.post && S.gfx.post.on ? ' +effects' : ''),
      'gpu: ' + ((S.gfx.device && S.gfx.device.gpu) || '?') + (S.gfx.device ? '   mem ' + (S.gfx.device.mem || '?') + 'GB   cores ' + (S.gfx.device.cores || '?') : ''),
      'device: ' + navigator.userAgent];
    if (S.errors && S.errors.length) L.push('errors:', ...S.errors.slice(-5).map(e => '  ' + e.split('\n')[0]));
    if (M.note) L.push('', 'note: ' + M.note);
    return L.join('\n');
  };
  // ---- the map: every place she has been, joined in the order of her journey; where she is now, pulsing
  const PLACES = [
    { id: 'hollowmere', part: 'begin', name: 'Hollowmere', sub: 'Home, the last village Below', x: 40, y: 150 }, { id: 'wood', part: 'begin', name: 'The Winter Wood', sub: 'Snares, wolves, a fallen star', x: 92, y: 132 },
    { id: 'dawnhold', part: 'jumpDawn', name: 'The Dawnhold', sub: 'Rowan\'s court, Above the Horizon', x: 70, y: 34 }, { id: 'umbra', part: 'jumpUmbra', name: 'The Umbra', sub: 'The dark between the stars', x: 140, y: 182 },
    { id: 'starhaven', part: 'jumpCh1', name: 'Starhaven', sub: 'The Dusk House\'s city', x: 232, y: 112 }, { id: 'ashyard', part: 'jumpAsh', name: 'The Ash Yard', sub: 'The burned quarter', x: 262, y: 150 },
    { id: 'ring', part: 'jumpRing', name: 'The Training Ring', sub: 'Garrick\'s sand, the glass pit', x: 212, y: 74 }, { id: 'library', part: 'jumpLib', name: 'The Library', sub: 'Thane, three storeys of books', x: 252, y: 56 },
    { id: 'roofs', part: 'jumpRoofs', name: 'The Rooftops', sub: 'Behind the spymaster, by night', x: 292, y: 86 }, { id: 'wall', part: 'jumpWall', name: 'The North Wall', sub: 'Where the glass came up', x: 262, y: 22 },
    { id: 'house', part: 'jumpEvening', name: 'The Five\'s House', sub: 'The hearth, the last night', x: 196, y: 128 }];
  const AREA2PLACE = { home: 'hollowmere', road: 'hollowmere', hollowmere: 'hollowmere', wood: 'wood', dawnhold: 'dawnhold', umbra: 'umbra', starhaven: 'starhaven', ashyard: 'ashyard', ring: 'ring', library: 'library', roofs: 'roofs', wall: 'wall', house: 'house' };
  // a chart of where she is now, for the big places: the Tide's Bay, and the Vault (once she has its chart)
  function localMap(p) {
    const W = S.world, goal = ($('goal').textContent || '').replace(/^✦/, ''), foot = (a, b) => `<p class="m-here"><b>${a}</b>${b ? ' · ' + b : ''}${goal ? `<br><span>&#10022; ${goal}</span>` : ''}</p></div>`;
    if (W.inTide(p.pos.x) && S.tide.built) { const T = S.tide, X = v => (165 + v * 0.42).toFixed(1), Y = v => (100 - v * 0.42).toFixed(1); let shore = '';
      for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; let r = 190; while (r > 0 && !T.seaAt(T.TX + Math.cos(a) * r, 10 + Math.sin(a) * r)) r -= 2; shore += (i ? 'L' : 'M') + X(Math.cos(a) * r) + ' ' + Y(10 + Math.sin(a) * r); }
      const C = T.CITY, P = T.PIER, sites = T.ORDER.map(k => { const s = T.SITES[k], st = T.freed(k) ? 'done' : T.won(k) ? 'won' : ''; return `<g class="mp ${st}"><circle cx="${X(s.at[0])}" cy="${Y(s.at[1])}" r="5"/><text x="${X(s.at[0])}" y="${Y(s.at[1]) - 8}">${s.name.replace('THE ', '')}${st === 'done' ? ' ✓' : ''}</text></g>`; }).join('');
      const glass = T.GLASS.filter((q, i) => T.flag('glass', i)).length, br = T.BRIDGES.filter(b => T.flag('bridged', b.id)).map(b => `<line x1="${X(b.a[0])}" y1="${Y(b.a[1])}" x2="${X(b.b[0])}" y2="${Y(b.b[1])}" class="bridge"/>`).join('');
      const me = `<g class="mp here"><circle cx="${X(p.pos.x - T.TX)}" cy="${Y(p.pos.z)}" r="4"/><circle class="ring" cx="${X(p.pos.x - T.TX)}" cy="${Y(p.pos.z)}" r="8"/></g>`;
      return `<div class="m-map"><svg viewBox="0 0 330 200" role="img" aria-label="Chart of the Tide's Bay"><rect x="0" y="0" width="330" height="200" rx="10" fill="#c8b48a"/><path d="${shore}Z" fill="#3a8ab0"/>
        <rect x="${X(C.x0)}" y="${Y(C.z1)}" width="${(C.x1 - C.x0) * 0.42}" height="${(C.z1 - C.z0) * 0.42}" fill="#f0e8d8" opacity=".8"/><text x="${X(-150)}" y="${Y(0)}" class="hz2">HALCYON</text>
        <circle cx="${X(30)}" cy="${Y(-40)}" r="${15 * 0.42}" fill="#c8b48a"/><rect x="${X(P.x0)}" y="${Y(P.z1)}" width="${(P.x1 - P.x0) * 0.42}" height="2" fill="#8a6a4a"/>${br}${sites}${me}</svg>` + foot('THE TIDE\'S BAY', 'chains loosed ' + T.freedCount() + ' of 3 · sea-glass ' + glass + ' of ' + T.GLASS.length); }
    if (W.inVault(p.pos.x)) { const V = S.vault, F = V.FLOORS[V.floor], vs = V.state(), op = vs.opened || {}, chests = V.chestCount(), got = chests - V.chestsLeft().length;
      if (!V.has('chart')) return `<div class="m-map"><p class="m-here">The Vault's rooms are a maze in the dark. Somewhere on the first floor, someone who drowned here drew a chart.</p>` + foot(F.name, 'chests ' + got + ' of ' + chests);
      const xs = F.rooms.flatMap(r => [r.x0, r.x1]), zs = F.rooms.flatMap(r => [r.z0, r.z1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), k = Math.min(300 / (x1 - x0), 180 / (z1 - z0));
      const X = v => (165 + (v - (x0 + x1) / 2) * k).toFixed(1), Y = v => (100 + ((z0 + z1) / 2 - v) * k).toFixed(1), OX = V.X0 + V.floor * V.DX;
      const rooms = F.rooms.map(r => `<rect x="${X(r.x0)}" y="${Y(r.z1)}" width="${((r.x1 - r.x0) * k).toFixed(1)}" height="${((r.z1 - r.z0) * k).toFixed(1)}" class="room"/>`).join('') + F.gaps.map(g => `<rect x="${X(g.x0)}" y="${Y(g.z1)}" width="${((g.x1 - g.x0) * k).toFixed(1)}" height="${((g.z1 - g.z0) * k).toFixed(1)}" class="gap"/>`).join('');
      const marks = (V.has('compass') ? F.chests.filter(c => !op[c.id]).map(c => `<rect x="${X(c.x) - 3}" y="${Y(c.z) - 3}" width="6" height="6" class="chest"/>`).join('') : '') + F.doors.filter(d => !op[d.id]).map(d => `<circle cx="${X(d.x)}" cy="${Y(d.z)}" r="3" class="door"/>`).join('');
      const me = `<g class="mp here"><circle cx="${X(p.pos.x - OX)}" cy="${Y(p.pos.z)}" r="4"/></g>`;
      return `<div class="m-map"><svg viewBox="0 0 330 200" role="img" aria-label="The Vault's chart"><rect x="0" y="0" width="330" height="200" rx="10" fill="#141030"/>${rooms}${marks}${me}</svg>` + foot(F.name, 'chests ' + got + ' of ' + chests + (V.has('compass') ? ' · the gull\'s eye marks the shut ones' : '')); }
    return null;
  }
  M.mapHTML = function () {
    { const p0 = S.actors.player, lm = p0 && localMap(p0); if (lm) return lm; }
    const sv = S.save.get(), reached = sv.reached || {}, p = S.actors.player, ar = p ? S.world.areaAt(p.pos.x, p.pos.z) : null, here0 = ar ? AREA2PLACE[ar.id] || ar.id : null, lastQ = PLACES.slice().reverse().find(q => q.part === sv.last);
    // a part still setting up leaves her at the world's start for a moment: trust the part she is in then
    const here = here0 === 'hollowmere' && lastQ && sv.last !== 'begin' ? lastQ.id : here0;
    const ORD = ['begin', 'jumpDawn', 'jumpUmbra', 'jumpClimb', 'jumpCh1', 'jumpAsh', 'jumpRing', 'jumpLib', 'jumpTether', 'jumpRoofs', 'jumpWall', 'jumpEvening'], far = Math.max(-1, ...ORD.map((k, i) => reached[k] ? i : -1));
    const seen = PLACES.filter(q => q.id === here || (S.story.seen || {})[q.id] || ORD.indexOf(q.part) < far || (reached[q.part] && q.id !== 'wood'));
    const path = seen.map(q => q.x + ',' + q.y).join(' ');
    const dots = seen.map(q => { const on = q.id === here; return `<g class="mp${on ? ' here' : ''}"><circle cx="${q.x}" cy="${q.y}" r="${on ? 7 : 5}"/>${on ? `<circle class="ring" cx="${q.x}" cy="${q.y}" r="11"/>` : ''}<text x="${q.x}" y="${q.y - (on ? 14 : 10)}">${q.name}</text></g>`; }).join('');
    const cur = PLACES.find(q => q.id === here), goal = ($('goal').textContent || '').replace(/^\u2726/, '');
    return `<div class="m-map"><svg viewBox="0 0 330 200" role="img" aria-label="Map of the places she has been"><defs><radialGradient id="mg" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#2a2550"/><stop offset="1" stop-color="#141030"/></radialGradient></defs>
      <rect x="0" y="0" width="330" height="200" rx="10" fill="url(#mg)"/><path d="M0 100 Q 80 92 165 104 T 330 98" class="horizon"/><text x="8" y="94" class="hz">ABOVE THE HORIZON</text><text x="8" y="114" class="hz">BELOW</text>
      <polyline points="${path}" class="journey"/>${dots}</svg>
      <p class="m-here">${cur ? `<b>${cur.name}</b> · ${cur.sub}` : ''}${goal ? `<br><span>&#10022; ${goal}</span>` : ''}</p></div>`;
  };
  M.render = function () { $('menu').querySelector('.card').innerHTML = '<h3>PAUSED</h3>' + tabs() + '<div class="m-body">' + body() + '</div>'; if (M.padOn) paint(); };
  // ---- by pad or keys: up and down through what is on the page, left and right (or LB, RB) through the tabs,
  // A or Enter picks, B or Esc goes back (out of the feedback page, then out of the menu)
  M.navI = 0;
  const items = () => [...$('menu').querySelectorAll('.m-body button, .m-body [data-dev]')];
  function paint() { const L = items(); if (M.navI >= L.length) M.navI = L.length - 1; if (M.navI < 0) M.navI = 0; S.ui.focus(L, M.navI); }
  M.key = function (act) {
    M.padOn = true; const L = items();
    if (act === 'up' || act === 'down') { if (L.length) { M.navI = (M.navI + (act === 'up' ? -1 : 1) + L.length) % L.length; S.audio.sfx('talk'); } else $('menu').querySelector('.card').scrollTop += act === 'up' ? -110 : 110;   /* the log, the map: nothing to pick, so it scrolls */ paint(); return; }
    if (act === 'left' || act === 'right' || act === 'tabL' || act === 'tabR') {
      const b = L[M.navI];
      if (b && b.dataset.dev && (act === 'left' || act === 'right')) { const i = L.indexOf(b) + (act === 'left' ? -1 : 1); if (L[i] && L[i].dataset.dev) { M.navI = i; L[i].click(); } return; }   // the device row in CONTROLS
      if (b && b.dataset.gfx && (act === 'left' || act === 'right')) { const i = L.indexOf(b) + (act === 'left' ? -1 : 1); if (L[i] && L[i].dataset.gfx) { M.navI = i; L[i].click(); } return; }   // the graphics slider
      if (b && b.dataset.set && (act === 'left' || act === 'right')) { set(b.dataset.set, act === 'left' ? -1 : 1); return; }   // a setting: left takes it down, right up
      if (M.tab === 'feedback') return; const ids = tabList().map(t => t[0]), i = ids.indexOf(M.tab); M.tab = ids[(i + (act === 'left' || act === 'tabL' ? -1 : 1) + ids.length) % ids.length]; M.navI = 0; S.audio.sfx('ui'); M.render(); return; }
    if (act === 'interact' || act === 'attack' || act === 'dodge') { const b = L[M.navI]; if (b) b.click(); return; }
    if (act === 'back') { if (M.tab === 'feedback') { M.tab = 'game'; M.navI = 0; M.render(); } else S.ui.menu(false); return; }
  };
  const cyc = (v, list, d) => list[(list.indexOf(v) + (d || 1) + list.length) % list.length];
  M.apply = function () {   // make every setting true now
    const s = S.settings, b = document.body.classList;
    if (S.gfx.renderer) S.gfx.setQuality();
    S.audio.setVolumes && S.audio.setVolumes(); S.voice.volume();
    b.toggle('large-text', s.largeText); b.toggle('hi-contrast', s.contrast); b.toggle('calm', s.calm);
    $('fps').hidden = !s.fps;
  };
  function set(key, dir) {   // dir: -1 or 1 when it is moved by left and right; picked, it goes round
    const s = S.settings, step = (v, lo, hi) => S.clamp(Math.round((v + dir * 0.2) * 10) / 10, lo, hi);
    if (key === 'difficulty') s.difficulty = cyc(s.difficulty || 'normal', ['easy', 'normal', 'hard'], dir);
    else if (key === 'textSpeed') s.textSpeed = cyc(s.textSpeed, ['slow', 'normal', 'fast', 'instant'], dir);
    else if (dir && (key === 'music' || key === 'sfx' || key === 'voice')) s[key] = step(s[key], 0, 1);
    else if (dir && key === 'sens') s.sens = step(s.sens, 0.4, 1.6);
    else if (key === 'music' || key === 'sfx' || key === 'voice') s[key] = s[key] >= 0.99 ? 0 : Math.min(1, Math.round((s[key] + 0.2) * 10) / 10);   // 0, 20%, 40% ... 100%, then round again
    else if (key === 'sens') s.sens = s.sens >= 1.6 ? 0.4 : Math.round((s.sens + 0.2) * 10) / 10;
    else if (key === 'devOn') { S.dev.on = !S.dev.on; S.dev.save(); }
    else s[key] = !s[key];
    S.saveSettings(); M.apply(); S.audio.sfx('ui'); M.render();
  }
  let confirmT = 0;
  function act(a) {
    const go = (k, v) => { if (k === 'starhaven3d.autostart' && S.go) return S.go(v, true); try { sessionStorage.setItem(k, v); } catch (e) {} location.reload(); };
    if ((a === 'restart' || a === 'chapters' || a === 'over') && M.confirm !== a) {   // anything that loses where she is asks twice
      M.confirm = a; S.audio.sfx('talk'); M.render(); clearTimeout(confirmT); confirmT = setTimeout(() => { M.confirm = null; if ($('menu').classList.contains('show')) M.render(); }, 3500); return; }
    M.confirm = null;
    if (a === 'resume') S.ui.menu(false);
    else if (a === 'restart') { if (M.chapter() === 'jumpAsh') S.save.put('ash', null); S.save.put('cp', null);   /* from the very start of the part, not the last checkpoint */ go('starhaven3d.autostart', M.chapter()); }
    else if (a === 'chapters') go('starhaven3d.openChapters', '1');
    else if (a === 'over') go('starhaven3d.autostart', 'begin');
    else if (a === 'checkpoint') { S.ui.menu(false); S.story.toCheckpoint && S.story.toCheckpoint(); }
    else if (a === 'feedback') { M.tab = 'feedback'; M.render(); }
    else if (a === 'back') { M.tab = 'game'; M.render(); }
    else if (a === 'copy') { const txt = M.report(), done = $('fb-done');
      const ok = () => { done.textContent = 'Copied. Paste it into a message.'; }, fail = () => { const pre = $('fb-report'), rg = document.createRange(); rg.selectNodeContents(pre); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); done.textContent = 'Selected: copy it with your device\'s Copy.'; };
      try { navigator.clipboard.writeText(txt).then(ok, fail); } catch (e) { fail(); } }
  }
  function wire() {
    const card = $('menu').querySelector('.card');
    card.addEventListener('input', e => { if (e.target.id === 'fb-note') { M.note = e.target.value; const pre = $('fb-report'); if (pre) pre.textContent = M.report(); } });
    $('menu').addEventListener('click', e => {
      { const fg = e.target.closest('figure[data-sketch]'); if (fg) { e.stopPropagation(); const was = fg.classList.contains('big'); document.querySelectorAll('.m-sketch figure.big').forEach(q => q.classList.remove('big')); if (!was) fg.classList.add('big'); S.audio.sfx('ui'); return; } }
      const b = e.target.closest('button'); if (!b) { if (e.target.id === 'menu') S.ui.menu(false); return; }
      e.stopPropagation();
      if (b.dataset.tab) { M.tab = b.dataset.tab; M.navI = 0; S.audio.sfx('ui'); M.render(); }
      else if (b.dataset.dev) { M.dev = b.dataset.dev; S.audio.sfx('talk'); M.render(); }
      else if (b.dataset.gfx) { const v = b.dataset.gfx; S.settings.graphics = v === 'auto' ? 'auto' : +v; S.gfx.stepped = 0; S.saveSettings(); M.apply(); S.audio.sfx('ui'); M.render(); }
      else if (b.dataset.dv) { S.dev.toggle(b.dataset.dv); S.audio.sfx('ui'); M.render(); }
      else if (b.dataset.da) { S.audio.sfx('ui'); S.dev.act(b.dataset.da); }
      else if (b.dataset.set) set(b.dataset.set);
      else if (b.dataset.act) act(b.dataset.act);
    }, true);
    M.apply(); const wait = setInterval(() => { if (S.gfx.renderer) { clearInterval(wait); M.apply(); } }, 100);   // again, once the renderer exists
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})(window.SH);
