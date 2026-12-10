module.exports = async ({p,tap,stick,st})=>{
  const P = process.env.PFX;
  await tap(12); await st('menu'); await p.screenshot({path:P+'_menu.png'}); // the first press only wakes the controller
  await tap(0); await p.waitForTimeout(4500); await tap(12);
  await p.screenshot({path:P+'_intro.png'}); await tap(9); await p.waitForTimeout(300); // Start skips the intro to the Opening Line
  console.log('skip', JSON.stringify(await p.evaluate(()=>({line:game.opening.line, intro:game.missions.s.intro, dlg:!!game.dlg}))));
  for (let i=0;i<10;i++){ const d=await p.evaluate(()=>document.body.classList.contains('dlg-open')); if(!d) break; await tap(0); await p.waitForTimeout(200);}
  await st('play'); await stick(1,-1,1200); await p.screenshot({path:P+'_play.png'});
  await tap(9); await st('pause'); await p.screenshot({path:P+'_pause.png'});
  // Replay & photo (second item): opens, shows the pad hints, B comes back to the pause menu
  await tap(13,300); await tap(0,300); await p.waitForTimeout(900); await st('replay'); await p.screenshot({path:P+'_replay.png'});
  await tap(0,200); await p.waitForTimeout(300); await st('photo'); await tap(1,200); await p.waitForTimeout(300); await st('back from replay');
  await tap(13,300); await tap(13,300); await tap(0,300); await p.waitForTimeout(400); await st('map'); await p.screenshot({path:P+'_map.png'});
  await tap(1); await tap(1); await st('back');
  // Trick Book: pause, down to it, open; the stick scrolls the read-only list
  await tap(9); await p.waitForTimeout(300); for (let i=0;i<4;i++) await tap(13,250); await st('on trick book');
  await tap(0,300); await p.waitForTimeout(400); await st('trick book'); await p.screenshot({path:P+'_tricks.png'});
  for (let i=0;i<6;i++) await tap(13,200); await p.screenshot({path:P+'_tricks2.png'});
  await tap(1); await tap(1); await st('back2');
  // Two-Minute Runs: down to it, open, A on the first spot starts a run
  await tap(9); await p.waitForTimeout(300); for (let i=0;i<5;i++) await tap(13,250); await st('on runs');
  await tap(0,300); await p.waitForTimeout(400); await st('runs'); await p.screenshot({path:P+'_runs.png'});
  await tap(0,300); await p.waitForTimeout(800); await st('run started'); await p.screenshot({path:P+'_run.png'});
  const r = await p.evaluate(()=>({id:game.runs.active?.q.id, t:game.runs.active?.t})); console.log('run', JSON.stringify(r));
  await p.evaluate(()=>{ game.runs.active=null; game.hud.challenge(false); });
};
