'use strict';
/* SECOND CHANCE - main: boot and the frame loop. */
(function () {
  const G = SC.gfx, pl = SC.player;
  let last = 0, t = 0, slowAcc = 0, slowN = 0, hsPrev = 0;
  /* ONE GAME, TOLD IN NIGHTS. Each night is a story module (its script, its people, its save); the game plays one at a
     time and hands over to the next in place, without a reload, carrying Dez with it: his path, what Tally sold him,
     his scrip, what he knows. Friday is story.js on the Ferry Street block; Saturday and Sunday are part2.js, played in
     areas. A later night is one more entry here and one more script. The title shows one game: New Game starts on
     Friday, Continue goes back to whichever night you are in. */
  const ACT = 'second-chance-act';
  SC.ACTS = [{ id: 'friday', name: 'FRIDAY' }, { id: 'weekend', name: 'SATURDAY AND SUNDAY' }];
  SC.act = 'friday';
  const own = (S, fn) => { SC.owner = S; try { fn(); } finally { SC.owner = null; } };
  /* the night you were last playing, from this device's saves (older saves from before the nights were joined count too) */
  SC.savedAct = function () {
    let a = null; try { a = localStorage.getItem(ACT); if (!a && localStorage.getItem('second-chance-part') === '2') a = 'weekend'; } catch (e) { /* private mode */ }
    return a === 'weekend' && SC.story2 && SC.story2.hasSave() ? 'weekend' : 'friday';
  };
  SC.setAct = function (a) { SC.act = a; (SC.humanoids || []).forEach(h => { if (h.act === 'friday') h.group.visible = a === 'friday' ? !!h.alwaysOn || h.group.visible : false; }); try { localStorage.setItem(ACT, a); localStorage.removeItem('second-chance-part'); } catch (e) { /* private mode */ } };
  /* on to the weekend: 'new' straight on from the end of Friday, 'load' back to a weekend save */
  SC.toAct = function (id, mode) {
    if (id !== 'weekend' || !SC.story2) return;
    const S2 = SC.story2, U = SC.ui;
    U.closeMenu(); U.boss(null); SC.clearEnemies(); SC.echo.stop(); SC.emit('letterbox', false); if (U.coach) U.coach(null); SC.cam.lock = null;
    SC.story = S2; SC.setAct('weekend'); U.hints();   // the HUD's buttons in the weekend's words (NOTES, not CASE) from the first frame
    if (!S2.inited) { own(S2, () => S2.init()); S2.inited = true; }
    if (mode === 'load') S2.load(); else S2.newGame();
  };
  /* ---------- CHAPTERS, on the title: every chapter of every night, open, each from a ready save. For playtesting.
     It keeps a copy of the player's own game the first time, and offers it back. ---------- */
  const KEYS = ['second-chance-save-v2', 'second-chance-p2-v1', 'second-chance-act'], BAK = 'second-chance-backup';
  const fri = { intro: 1, co_intro: 1, co_fight: 1, tip_scrip: 1, tip_climb: 1, tip_board: 1 };
  const friMid = Object.assign({}, fri, { e_alley: 1, clue_casings: 1, clue_otis: 1, e_street: 1, clue_runner: 1, clue_bike: 1, ch_1: 1, ch_2: 1 });
  const sat = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1 };
  const satDone = Object.assign({}, sat, { front: 1, knocked: 1, word: 1, inside: 1, opened: 1, counted: 1, order: 1, list: 1, c_parcel: 1, c_tally: 1, c_word: 1, c_crates: 1, c_order: 1, c_list: 1, e_crypt: 1, debrief: 1, v_canal: 1, v_market: 1, v_chapel: 1 });
  const sunEnd = Object.assign({}, satDone, { sunday: 1, josie_note: 1, josie_done: 1, hask_ok: 1, key: 1, hask_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1 });
  const mon = Object.assign({}, sunEnd, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, tip_grey: 1 });
  const tue = Object.assign({}, mon, { midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_inside: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, ch_m7: 1, ch_m12: 1, tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'saved' });
  const wedDone = { w_terms: 1, bc_terms: 1, w_nell: 1, w_josie: 1, bc_hand: 1, td_met: 1 };
  const thuDone = { thursday: 1, u_nell: 1, u_josie: 1, u_court: 1, u_t1: 1, u_t2: 1, u_t3: 1, u_t4: 1, u_t5: 1, u_verdict: 1, u_tut: 1, bc_log: 1, bc_copy: 1, bc_struck: 1, bc_card: 1, bc_ticket: 1 };
  const wedOut = { wednesday: 1, w_aber: 1, w_office: 1, w_gate: 1, w_file: 1, w_docket: 1, w_fight: 1, w_out: 1, bc_plea: 1, bc_docket: 1 };
  const CH = SC.CHAPTERS = [
    { n: 1, night: 'FRIDAY', title: 'ELEVEN FORTY-SEVEN', where: 'Halloran Alley, just after 11:48', act: 'friday', cp: 'alley', flags: fri },
    { n: 2, night: 'FRIDAY', title: 'NO SERVICE', where: 'The ferry landing', act: 'friday', cp: 'landing', flags: friMid },
    { n: 3, night: 'FRIDAY', title: 'THE WINDOW', where: 'Salt Lane, on the way to the wharf', act: 'friday', cp: 'lane', flags: Object.assign({}, friMid, { e_pier: 1, clue_manifest: 1, clue_photo: 1 }) },
    { n: 4, night: 'FRIDAY', title: 'EVERYBODY PAYS', where: 'The cold store roof, Voss below', act: 'friday', cp: 'roof', flags: Object.assign({}, friMid, { e_pier: 1, clue_manifest: 1, clue_photo: 1, e_yard: 1, seen_red: 1, v_hideout: 1, e_top: 1, e_roof: 1, sky_seen: 1, ch_3: 1 }) },
    { n: 5, night: 'SATURDAY', title: 'BY HAND', where: 'Dawn on the Meridian roof', act: 'weekend', fresh: true },
    { n: 6, night: 'SATURDAY', title: 'THE HYMN', where: 'Inside the Long Night Chapel', act: 'weekend', cp: { area: 'chapel', at: 'vestry' }, flags: Object.assign({}, sat, { front: 1, knocked: 1, word: 1, inside: 1, v_canal: 1, v_market: 1 }) },
    { n: 7, night: 'SUNDAY', title: 'THE LOCK', where: 'Canal Street, the mist on the water', act: 'weekend', cp: { area: 'canal', at: 'cross' }, flags: Object.assign({}, satDone, { sunday: 1 }) },
    { n: 8, night: 'SUNDAY', title: 'THE LOADING', where: 'Lock 4, ten-fifty, and Mother Mercy', act: 'weekend', cp: { area: 'canal', at: 'cross' }, flags: Object.assign({}, satDone, { sunday: 1, josie_note: 1, josie_done: 1, hask_ok: 1, key: 1, hask_done: 1 }) },
    { n: 10, night: 'MONDAY', title: 'THE ACCOUNT', where: 'Dusk at Nell\'s stall', act: 'weekend', cp: { area: 'canal', at: 'cross' }, flags: sunEnd, then: () => SC.story.startMonday() },
    { n: 11, night: 'MONDAY', title: 'THE RISE', where: 'Midnight, and the stair in the west wall', act: 'weekend', cp: { area: 'canal', at: 'start' }, flags: Object.assign({}, mon, { midnight: 1 }) },
    { n: 12, night: 'MONDAY', title: 'THE PEN', where: 'Inside the house at the top', act: 'weekend', cp: { area: 'house', at: 'hall' }, flags: Object.assign({}, mon, { midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_inside: 1 }) },
    { n: 13, night: 'TUESDAY', title: 'ON THE HOUSE', where: 'Ferry Street, and the Lethe', act: 'weekend', cp: { area: 'house', at: 'study' }, flags: Object.assign({}, mon, { midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_inside: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1 }), then: () => SC.story.startTuesday() },
    { n: 14, night: 'WEDNESDAY', title: 'THE RECORDS ROOM', where: 'The Hall of Justice, after hours', act: 'weekend', cp: { area: 'block', at: 'ferry' }, flags: tue, then: () => SC.story.startWednesday() },
    { n: 15, night: 'WEDNESDAY', title: 'THE TERMS', where: 'The foot of the Rise, the file under his coat', act: 'weekend', cp: { area: 'hill', at: 'stair' }, flags: Object.assign({}, tue, wedOut) },
    { n: 16, night: 'WEDNESDAY', title: 'THE TRUTH', where: 'Canal Street, and the lift bridge', act: 'weekend', cp: { area: 'canal', at: 'rise' }, flags: Object.assign({}, tue, wedOut, { w_terms: 1, bc_terms: 1, w_nell: 1 }) },
    { n: 17, night: 'THURSDAY', title: 'THE WITNESSES', where: 'Canal Street at dusk, Nell, and Josie on the bridge', act: 'weekend', cp: { area: 'canal', at: 'bridge' }, flags: Object.assign({}, tue, wedOut, wedDone), then: () => SC.story.startThursday() },
    { n: 18, night: 'THURSDAY', title: 'HER COURT', where: 'The Hall of Justice at midnight', act: 'weekend', cp: { area: 'court', at: 'door' }, flags: Object.assign({}, tue, wedOut, wedDone, { thursday: 1, u_nell: 1, u_josie: 1, u_court: 1, bc_log: 1, bc_copy: 1 }) },
    { n: 19, night: 'FRIDAY, ONE WEEK', title: 'ONE WEEK', where: 'Ferry Street, a week later', act: 'weekend', cp: { area: 'canal', at: 'bridge' }, flags: Object.assign({}, tue, wedOut, wedDone, thuDone), then: () => SC.story.startFinale() },
    { n: 20, night: 'FRIDAY, ONE WEEK', title: 'ELEVEN FORTY-SEVEN', where: 'Halloran Alley', act: 'weekend', cp: { area: 'block', at: 'ferry' }, flags: Object.assign({}, tue, wedOut, wedDone, thuDone, { finale: 1, f_lethe: 1 }) }];
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  // the player's own game is copied aside when a chapter starts, unless a chapter session is already running (then the
  // copy already holds their own game); NEW GAME ends the session and drops the copy, so a new game is never lost
  const CHS = 'second-chance-chapter-session';
  function backup() { if (ls.get(BAK) && ls.get(CHS)) return; const b = {}; KEYS.forEach(k => { b[k] = ls.get(k); }); ls.set(BAK, JSON.stringify(b)); ls.set(CHS, '1'); }
  SC.ownNewGame = () => { ls.set(BAK, null); ls.set(CHS, null); };
  SC.restoreOwnGame = function () { const raw = ls.get(BAK); if (!raw) return; let b; try { b = JSON.parse(raw); } catch (e) { b = null; }
    if (b && typeof b === 'object') KEYS.forEach(k => ls.set(k, b[k] === undefined ? null : b[k])); ls.set(BAK, null); ls.set(CHS, null); SC.toTitle(); };
  SC.startChapter = function (c, path) {
    SC.chapterReady = false;
    backup();
    const up = c.n >= 10 ? { hp: 2, dmg: 1, well: 1 } : c.n >= 5 ? { hp: 1 } : {}, scrip = c.n >= 10 ? 150 : c.n >= 5 ? 80 : 40, rank = c.n >= 5 ? 2 : 1;
    // the Friday save carries the path into the weekend, as a finished Friday would
    ls.set(KEYS[0], JSON.stringify(c.act === 'friday' ? { v: 1, cp: c.cp, flags: Object.assign({ path }, c.flags), path, rank, echoes: 2 + c.n, time: 300 * c.n, scrip, up }
      : { v: 1, cp: 'roof', flags: { intro: 1, boss: 1, path }, path, rank: 1, echoes: 12, time: 1800, scrip: 60, up: {} }));
    ls.set(KEYS[1], c.act === 'weekend' && !c.fresh ? JSON.stringify({ v: 1, cp: c.cp, flags: c.flags, path, rank, echoes: 6 + c.n, time: 300 * c.n, scrip, up }) : null);
    SC.ui.closeMenu();
    if (c.act === 'friday') { SC.setAct('friday'); SC.story.load(); setTimeout(() => { SC.chapterReady = true; }, 600); return; }
    SC.toAct('weekend', c.fresh ? 'new' : 'load');
    // the chapter's own start (a night's cold open) only once the save it stands on has finished loading: a fixed delay
    // raced the load on a slow device, and the load won
    if (c.then) { const t0 = Date.now(); const wait = () => { const st = SC.story, ready = st && SC.act === 'weekend' && SC.state === 'play' && SC.world.areaId && st.flags && st.flags().arrived;
      if (ready || Date.now() - t0 > 8000) setTimeout(() => { if (SC.ui.blocking()) SC.ui.closeMenu(); c.then(); SC.chapterReady = true; }, 150); else setTimeout(wait, 60); }; setTimeout(wait, 120); } else setTimeout(() => { SC.chapterReady = true; }, 600);
  };
  /* Chapters open as the player reaches them in their own game; finishing the story opens them all. A testers' switch
     (five taps on the CHAPTERS heading, or SC.allChapters in a test) opens every one. */
  const REACH = 'second-chance-reached', ALLKEY = 'second-chance-all-chapters';
  const LOOSE = /^(bc_|tip_|cl_|c_|ch_m|mb_|rj_|am_|td_|cs_|u_tut$|deal$|otis$|path$)/;   // leads, tips and choices a player may not have
  const reached = () => { try { const a = JSON.parse(ls.get(REACH) || '[]'); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); } };
  SC.chapterOpen = i => { if (i === 0 || SC.allChapters || ls.get(ALLKEY) === '1') return true; const r = reached(); return r.has('all') || r.has(CH[i].n); };
  function noteReached() {
    const st = SC.story; if (!st || !st.flags || SC.state !== 'play') return; const F = st.flags(); if (!F) return;
    const got = reached(), n0 = got.size; let top = -1;
    if (F.f_done) got.add('all');
    CH.forEach((c, i) => { const has = Object.keys(c.flags || {}).every(k => LOOSE.test(k) || F[k]);
      if (c.act === 'friday' ? SC.act === 'weekend' || SC.act === 'friday' && has : SC.act === 'weekend' && has) top = i; });
    for (let i = 0; i <= top; i++) got.add(CH[i].n);
    if (got.size !== n0) ls.set(REACH, JSON.stringify([...got]));
  }
  SC.noteReached = noteReached; setInterval(noteReached, 2500);
  SC.openChapters = function (back) {
    const U = SC.ui, bak = !!ls.get(BAK);
    let h = '<div class="card chapters"><h2>CHAPTERS</h2><p class="sub">Replay any chapter you have reached; finish the story and every chapter opens. Starting one puts your own game aside; ' + (bak ? '<b>it is kept</b>, and BACK TO MY OWN GAME brings it back.' : 'it is kept, and you can have it back from here.') + '</p><div class="chlist">';
    // a controller's cursor starts on the newest chapter reached, not on BACK
    let night = '', last = -1; CH.forEach((c, i) => { if (SC.chapterOpen(i)) last = i; });
    CH.forEach((c, i) => { if (c.night !== night) { night = c.night; h += '<div class="chnight">' + night + '</div>'; }
      h += SC.chapterOpen(i) ? '<div class="mbtn s ch' + (i === last ? ' pf' : '') + '" data-go="c' + i + '"><b>' + c.n + ' &middot; ' + c.title + '</b><small>' + c.where + '</small></div>'
        : '<div class="mbtn s ch locked" aria-disabled="true"><b>' + c.n + ' &middot; &#9679;&#9679;&#9679;</b><small>Not reached yet</small></div>'; });
    h += '</div><div class="row">' + (bak ? '<div class="mbtn s" data-go="own">BACK TO MY OWN GAME</div>' : '') + '<div class="mbtn y" data-go="b">BACK</div></div></div>';
    const fns = { b: () => { U.closeMenu(); back(); }, own: () => SC.restoreOwnGame() };
    CH.forEach((c, i) => { if (SC.chapterOpen(i)) fns['c' + i] = () => { U.closeMenu(); U.choosePath(pick => SC.startChapter(c, pick), null, c.n + ' \u00b7 ' + c.title + ': HOW WILL YOU COLLECT?', () => SC.openChapters(back)); }; });
    U.openMenu(h, fns); U.freeze = true;
    const hd = document.querySelector('#menu .chapters h2'); let taps = [];
    if (hd) hd.addEventListener('click', () => { const t = Date.now(); taps = taps.filter(x => t - x < 2500).concat(t); if (taps.length < 5) return; taps = [];
      const on = ls.get(ALLKEY) !== '1'; ls.set(ALLKEY, on ? '1' : null); U.toast(on ? 'EVERY CHAPTER OPEN (TESTING)' : 'CHAPTERS OPEN AS YOU REACH THEM', 2.2); U.closeMenu(); SC.openChapters(back); });
  };
  /* back to the title: the cleanest way to put every night back as it was is to start the page again */
  SC.toTitle = function () {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* a frame that will not take it */ }
    location.reload();
  };
  function boot() {
    // #weekend (or the older #part2) starts on Saturday's script directly: a way in for tests and for working on it
    const dev = /part2|weekend/i.test(location.hash);
    SC.storyOne = SC.story;
    G.init(document.getElementById('gl'));
    if (!dev) SC.world.loadArea('block', null);
    pl.init(); SC.cam.init(); SC.input.init(); SC.ui.init();
    if (dev) { SC.story = SC.story2; SC.act = 'weekend'; own(SC.story2, () => SC.story2.init()); SC.story2.inited = true; }
    else SC.world.capture(() => own(SC.storyOne, () => SC.storyOne.init()));
    window.addEventListener('resize', () => { G.resize(); SC.ui.resize(); });
    document.addEventListener('visibilitychange', () => {
      const ctx = SC.audio && SC.audio.ctx;   // a hidden tab goes quiet, and comes back with its sound
      if (document.hidden) { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); if (SC.state === 'play' && !SC.ui.blocking()) SC.ui.pause(); }
      else if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
    });
    const st = SC.settings; SC.input.sens = [0.65, 1, 1.5].indexOf(+st.sens) >= 0 ? +st.sens : 1; if (!st.sound) SC.audio.toggle(); if (st.quality) { G.setQuality(st.quality); SC.ui.userQuality = true; }
    SC.story.title();
    requestAnimationFrame(frame);
  }
  function tick(rdt) {
    const frozen = SC.ui.freeze;
    SC.input.frame(rdt);
    let dt = rdt; const tm = SC.time;
    if (frozen) { dt = 0; rdt = 0; }
    else if (tm.hitstop > 0) { if (tm.hitstop > hsPrev + 0.01) SC.input.rumble(tm.hitstop * 6, tm.hitstop * 9, 50 + tm.hitstop * 900); tm.hitstop -= rdt; dt = 0; }
    else if (tm.slowT > 0) { tm.slowT -= rdt; dt = rdt * tm.slowK; }
    hsPrev = Math.max(0, tm.hitstop);
    t += dt;
    pl.update(dt, rdt);
    SC.updateEnemies(dt);
    SC.world.update(dt, t);
    SC.story.update(dt, rdt);
    SC.cine.tick(frozen ? 0 : rdt);
    SC.cam.update(rdt, dt);
    G.update(dt, rdt, pl.pos);
    SC.ui.hud(rdt || 0.016);
    return frozen;
  }
  SC.tick = tick;
  function frame(ts) {
    requestAnimationFrame(frame);
    const rdt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    if (SC.manual) { G.render(); return; }          // tests drive the clock themselves
    const frozen = tick(rdt);
    SC.audio.tick(SC.combat.active && SC.state === 'play');
    G.render();
    // drop to the fast picture by itself if this device cannot hold the frame rate
    if (!frozen && !SC.ui.userQuality && G.quality >= 1 && SC.state === 'play') {
      slowAcc += rdt; slowN++;
      if (slowN >= 150) { if (slowAcc / slowN > 0.03) G.setQuality(0.5); slowAcc = 0; slowN = 0; }
    }
  }
  SC.debug = {
    warp(x, y, z) { pl.place(x, y, z); SC.cam.snapBehind(); },
    flags(list) { list.forEach(k => { SC.flags[k] = 1; }); ['gate', 'hatch'].forEach(k => { if (SC.flags[k]) SC.world.openDoor(k, true); }); if (SC.flags.breaker) SC.world.openDoor('shutter', true); SC.story.objective(); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
