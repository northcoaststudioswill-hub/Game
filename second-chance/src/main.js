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
  SC.setAct = function (a) { SC.act = a; try { localStorage.setItem(ACT, a); localStorage.removeItem('second-chance-part'); } catch (e) { /* private mode */ } };
  /* on to the weekend: 'new' straight on from the end of Friday, 'load' back to a weekend save */
  SC.toAct = function (id, mode) {
    if (id !== 'weekend' || !SC.story2) return;
    const S2 = SC.story2, U = SC.ui;
    U.closeMenu(); U.boss(null); SC.clearEnemies(); SC.echo.stop(); SC.emit('letterbox', false); if (U.coach) U.coach(null); SC.cam.lock = null;
    SC.story = S2; SC.setAct('weekend');
    if (!S2.inited) { own(S2, () => S2.init()); S2.inited = true; }
    if (mode === 'load') S2.load(); else S2.newGame();
  };
  /* back to the title: the cleanest way to put every night back as it was is to start the page again */
  SC.toTitle = function () {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* a frame that will not take it */ }
    location.reload();
  };
  SC.switchPart = n => SC.toTitle();   // older buttons
  function boot() {
    // #weekend (or the older #part2) starts on Saturday's script directly: a way in for tests and for working on it
    const dev = /part2|weekend/i.test(location.hash);
    SC.storyOne = SC.story; SC.part = dev ? 2 : 1;
    G.init(document.getElementById('gl'));
    if (!dev) SC.world.loadArea('block', null);
    pl.init(); SC.cam.init(); SC.input.init(); SC.ui.init();
    if (dev) { SC.story = SC.story2; SC.act = 'weekend'; own(SC.story2, () => SC.story2.init()); SC.story2.inited = true; }
    else SC.world.capture(() => own(SC.storyOne, () => SC.storyOne.init()));
    window.addEventListener('resize', () => { G.resize(); SC.ui.resize(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && SC.state === 'play' && !SC.ui.blocking()) SC.ui.pause(); });
    const st = SC.settings; SC.input.sens = st.sens || 1; if (!st.sound) SC.audio.toggle(); if (st.quality) { G.setQuality(st.quality); SC.ui.userQuality = true; }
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
