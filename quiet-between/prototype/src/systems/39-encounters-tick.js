// ---------------------------------------------------------------- encounters tick
function updateEncounters() {
  for (const e of ENC) {
    if (!e.started && !e.done && e.trigger() && (!G.enc || G.enc.done)) { e.started = true; G.enc = e; G.checkpoint = e.cp; e.c0 = G.count; flushStale(); e.spawn(); e.start(); }
  }
  const e = G.enc;
  if (e && e.started && !e.done && e.id !== 'bridge' && enemies.length && enemies.every(x => !x.alive)) {
    e.done = true; after(() => { e.clear(); }, 700); skillAfterFight(G.count - (e.c0 || 0));
    if (e.id === 'engine') { alarmLight.intensity = 0; }
  }
  // tidy: remove long-dead enemies from earlier rooms
  for (let i = enemies.length - 1; i >= 0; i--) { const x = enemies[i]; if (!x.alive && G.enc && G.enc.done && x.st > 14) { scene.remove(x.h.root); rdRemove(x.h); if (x.aimLine) scene.remove(x.aimLine); if (x.bar) scene.remove(x.bar.g); enemies.splice(i, 1); } }
}

