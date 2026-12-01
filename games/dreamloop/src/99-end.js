
  /* ================================================================ START
     Start every module in order, then lie awake in the house with one lamp until the player falls asleep. */
  const dl = { T, DL };
  for (const d of DL.defs) {
    try { dl[d.name] = d.factory(dl) || {}; } catch (err) { console.error('dreamloop: module ' + d.name + ' failed to start', err); throw err; }
  }
  dl.ui.BASE.lines = dl.core.PIC.lines;
  dl.ui.bindTitle(); dl.journal.bind();
  dl.ui.titleScene();
  dl.ui.title(true);
  const unlock = () => { dl.audio.unlock(); dl.audio.pending(); };
  window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
  if (QS.has('play')) setTimeout(() => dl.director.startDream(parseSeed(QS.get('seed')), { place: QS.get('place') || undefined }), 50);
  window.dreamloop = dl;
})();
