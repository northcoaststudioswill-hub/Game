// ---------------------------------------------------------------- main loop
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = clamp((now - last) / 1000, 0, .05); last = now; // never backwards: a frame's stamp can be older than the load that came before it, and one negative step throws the camera out of the system
  if (GLX.lost) return;
  if (G.paused) { updateCamera(0); present(); return; } // a real pause: the game clock, timers and story beats all wait
  if (G.hitstop > 0) { G.hitstop -= dt; dt *= .08; }
  fightFxTick(dt); if (G.slowmo > 0) { G.slowmo -= dt; dt *= G.slowK + (1 - G.slowK) * clamp(1 - G.slowmo / .55, 0, 1) ** 3; }
  G.t += dt;
  if (G.panelOpen) { if (G.panelOpen) uiTick(0); updateCamera(dt); present(); return; }
  if (G.phase === 'play' || G.phase === 'end') {
    uiTick(dt);
    updatePlayer(dt);
    for (const e of enemies) updateEnemy(e, dt);
    for (const a of allies) updateAlly(a, dt);
    for (const h of ragdolls.slice()) if (h.rd && h.rd.on && !h.rd.sleep) rdStep(h, dt);
    updateCrates(dt); updateBolts(dt); runTimers(); updateEncounters(); MH.update && MH.update(dt); updateCaptions(dt);
    if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hintEl.classList.remove('on'); }
    const hpw = Math.round(player.hp); if (hpw !== G.hpShown) { G.hpShown = hpw; $('hpbar').style.width = hpw + '%'; }
  } else if (player.ready) {
    // title: let her idle in the airlock
    updatePlayer(dt); for (const a of allies) updateAlly(a, dt);
  }
  updateWorld(dt); updateCamera(dt); updateAudio(dt); suitWeather(dt); envTick(); gfxTick(dt);
  present();
}
requestAnimationFrame(frame);

