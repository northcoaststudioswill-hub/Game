
  /* ================================================================ START
     Start every dream module in order, then lie down in the bedroom and wait at the title. */
  const ds = { gb, kit, T, DS };
  for (const d of DS.defs) {
    try { ds[d.name] = d.factory(ds) || {}; } catch (err) { console.error('dreamstate: module ' + d.name + ' failed to start', err); throw err; }
  }
  ds.look.LOOK.baseRes = ds.look.LOOK.res;
  ds.ui.bindTitle(); ds.journal.bind();
  ds.ui.titleScene();
  ds.ui.title(true);
  // the first touch anywhere unlocks sound (browsers ask for a gesture)
  const unlock = () => { ds.audio.unlock(); ds.audio.pending(); };
  window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
  // ?play starts a dream at once (tests, links); ?seed=... with it replays that seed; ?place=... starts there
  if (QS.has('play')) setTimeout(() => ds.director.startDream(parseSeed(QS.get('seed')), { place: QS.get('place') || undefined }), 50);
  window.dreamstate = ds;
})();
