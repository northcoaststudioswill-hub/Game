// ---------------------------------------------------------------- flow
function begin() {
  if (G.levelLoading) { G.beginQueued = true; return; } // a lifted level is still loading
  audio(); $('title').hidden = true; G.phase = 'play'; G.started = performance.now(); G.t0 = G.t; /* the game clock: stops while paused */ SFX.ui();
  SAVE.at = MISSION === 'run' || MISSION === 'daily' ? 'tug' : MISSION; saveGame(); // where Continue picks up
  if (HB) { HBS.dropT = 0; G.input = false; player.x = -6.4; player.z = 1.4; if (!inWalk(player.x, player.z, .38)) player.x = -5.4; /* step off onto the pad, wherever it ends */ SFX.rumble(3); }
  if (!OX) { MH.intro && MH.intro(); return; }
  objective('Board the Patient Ox · the airlock is cycling');
  let cycled = false; const cycle = () => { if (cycled) return; cycled = true; setDoor('lock', true); SFX.rumble(.5); objective('Board the Patient Ox'); hint('The inner hatch is open · aft, into ore hold one', 5); };
  after(cycle, 45000); // never held longer than this, whatever happens to the lines
  say(L('IDRIS~', 'Cutter\'s holding against your hull. Santos says she can keep us here nine minutes.'),
    L('SANTOS~', 'Eight and a half. I was being nice.'),
    'The Patient Ox is a hauler the size of a district, carrying nine thousand tonnes of ore toward six hundred thousand people.',
    'Somebody has stolen her. That isn\'t a crime. That\'s a bullet with a mortgage.',
    L('TENDER', 'Ledger, Quill, on me. Quill, first boarding. Try not to enjoy it.'),
    L('QUILL', 'Not enjoying it, Commander.'), L('LEDGER', 'He\'s enjoying it.'),
    L('QUILL', 'Any advice, Commander?'), L('TENDER', 'Check your line. Then check it again.'), L('QUILL', 'We\'re not on lines, Commander.'), L('TENDER', 'Everyone\'s on a line, Quill. Find out what\'s holding you up before you lean on it.'), { fn: cycle });
  hint(`${KEY.move} · ${KEY.look}`, 6);
}
$('start').onclick = begin;
$('retry').onclick = () => { if (G.reloadOnRetry) { location.reload(); return; } $('dead').hidden = true; restartEncounter(); };
$('again').onclick = () => { if (location.hash.slice(1) === MISSION) location.reload(); else location.hash = MISSION; }; // by name: Continue already points at the next chapter
const NEXT = { coldopen: ['ox', 'Fifty days earlier'], ox: ['berth', 'Chapter Two'], berth: ['ff2', 'Harbor · Day 63'], ff2: ['medals', 'Interlude · Medals'], medals: ['midwatch', 'Chapter Three'], midwatch: ['struck', 'Chapter Four'], struck: ['tug', 'To the Second Opinion'], harbor: ['tug', 'Back to the tug'], terra: ['tug', 'Back to the tug'], landing: ['tug', 'Back to the tug'], run: ['tug', 'Back to the tug'], daily: ['tug', 'Back to the tug'], outworks: ['tug', 'Back to the tug'], outpost: ['tug', 'Back to the tug'], escape: ['tug', 'Back to the tug'], orbit: ['tug', 'Back to the tug'] }[MISSION];
if (NEXT) { $('next').hidden = false; $('next').textContent = NEXT[1]; $('next').onclick = () => { location.hash = NEXT[0]; }; }
// a finished chapter stays finished: from the end card on, Continue goes to the next one (it used to start the finished one over)
function placeSaved() { if (NEXT) { SAVE.at = NEXT[0]; saveGame(); } }
if (QS.has('auto')) setTimeout(function w() { if (player.ready) begin(); else setTimeout(w, 200); }, 100);


function restartEncounter() {
  const e = G.enc; player.hp = 100; player.state = 'idle'; G.input = true; player.vx = player.vz = 0;
  if (HB) HBS.filter = Math.max(HBS.filter, .5);
  for (const en of enemies.splice(0)) { scene.remove(en.h.root); rdRemove(en.h); if (en.aimLine) scene.remove(en.aimLine); if (en.bar) scene.remove(en.bar.g); }
  if (player.h.rd && player.h.rd.on) rdEnd(player.h);
  for (const b of bolts.splice(0)) scene.remove(b.m);
  // down in a fight: the fight starts over and its lines with it. Down anywhere else (acid, the storm, an empty filter): whatever was
  // about to happen still happens, so a story beat waiting behind the last line isn't lost
  if (e && !e.done) queue.length = 0; else for (let i = queue.length - 1; i >= 0; i--) if (!queue[i].fn && !queue[i].keep) queue.splice(i, 1);
  if (e && !e.done) { G.count = e.c0; $('cnt').textContent = G.count; timers.length = 0; player.x = e.cp.x; player.z = e.cp.z; e.spawn(); if (e.id === 'door') setDoor('press', true); if (e.id === 'engine') { G.trickUsed = false; consoleScr.material = M.stripRed; G.fuel = 1; } say('Again. Slower this time. No — faster.'); }
  else { player.x = G.checkpoint.x; player.z = G.checkpoint.z; }
  // a dressed site can put a tent on a checkpoint (the Outworks camp did): she got up inside it and could never walk out
  stepClear(player); clearGround();
}

