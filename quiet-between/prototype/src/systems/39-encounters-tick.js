// ---------------------------------------------------------------- encounters tick
function updateEncounters() {
  for (const e of ENC) {
    if (!e.started && !e.done && e.trigger() && (!G.enc || G.enc.done)) { e.started = true; G.enc = e; G.checkpoint = e.cp; e.c0 = G.count; flushStale(); e.spawn(); e.start(); }
  }
  const e = G.enc;
  if (e && e.started && !e.done && e.id !== 'bridge' && enemies.length && enemies.every(x => !x.alive)) {
    e.done = true; after(() => { e.clear(); }, 700); mannerAfterFight(); skillAfterFight(G.count - (e.c0 || 0));
    if (e.id === 'engine') { alarmLight.intensity = 0; }
  }
  // nobody stays wedged: an opponent who hasn't moved for five seconds, out of reach, steps to the nearest clear ground toward her
  if (e && e.started && !e.done) for (const x of enemies) { if (!x.alive || x.fled || x.y > .3 || x.state === 'float') { x.stuckT = 0; continue; }
    const d = Math.hypot(x.x - player.x, x.z - player.z), moved = Math.hypot(x.x - (x.sx ?? x.x), x.z - (x.sz ?? x.z));
    if (d < 2.4 || moved > .6 || (x.T && x.T.ranged) || x.wake > 0) { x.stuckT = 0; x.sx = x.x; x.sz = x.z; continue; }
    x.stuckT = (x.stuckT || 0) + 1 / 60; if (x.stuckT < 5) continue; x.stuckT = 0;
    for (let k = .15; k <= 1; k += .1) { const tx = lerp(x.x, player.x, k), tz = lerp(x.z, player.z, k); if (Math.hypot(tx - x.x, tz - x.z) > 1 && inWalk(tx, tz, .45)) { x.x = tx; x.z = tz; x.sx = tx; x.sz = tz; break; } } }
  // tidy: remove long-dead enemies from earlier rooms
  for (let i = enemies.length - 1; i >= 0; i--) { const x = enemies[i]; if (!x.alive && G.enc && G.enc.done && x.st > 14) { scene.remove(x.h.root); rdRemove(x.h); if (x.aimLine) scene.remove(x.aimLine); if (x.bar) scene.remove(x.bar.g); enemies.splice(i, 1); } }
}

