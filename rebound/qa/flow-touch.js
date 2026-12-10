module.exports = async ({p,tapSel,hold,drag,shot,st,vp})=>{
  const P = process.env.PFX || 'm';
  await shot(P+'_menu.png');
  await tapSel('#btnSettings'); await p.waitForTimeout(300); await shot(P+'_settings.png'); await tapSel('#sub-settings .close');
  await tapSel('#btnNew'); await p.waitForTimeout(3500); await st('started');
  await shot(P+'_dialog.png');
  // the intro is timed: tap the caption when it's up; the silent action beats move on by themselves
  for (let i=0;i<40;i++) { const v = await p.evaluate(()=>({dlg:!!game.dlg, open:document.body.classList.contains('dlg-open')})); if(!v.dlg) break; if(v.open) await tapSel('#dialog'); else await p.waitForTimeout(500); }
  console.log('intro tapped through', JSON.stringify(await p.evaluate(()=>({line:game.opening.line, intro:game.missions.s.intro, dlg:!!game.dlg}))));
  await p.waitForTimeout(400); await shot(P+'_play.png');
  // walk forward with left thumb
  const W=vp.width,H=vp.height;
  const before = await p.evaluate(()=>[game.player.pos.x,game.player.pos.z]);
  await drag(W*0.15,H*0.75,W*0.15,H*0.55,1200);
  const after = await p.evaluate(()=>[game.player.pos.x,game.player.pos.z]);
  console.log('moved', Math.hypot(after[0]-before[0],after[1]-before[1]).toFixed(2));
  await hold('#touch [data-act="jump"]',100); await p.waitForTimeout(100);
  await shot(P+'_jump.png');
  await tapSel('.tb.pause'); await st('paused'); await shot(P+'_pause.png');
  await tapSel('#pMap'); await p.waitForTimeout(400); await shot(P+'_map.png'); await tapSel('#sub-map .close');
  await tapSel('#pGoals'); await p.waitForTimeout(300); await shot(P+'_goals.png'); await tapSel('#sub-goals .close');
  await tapSel('#pTricks'); await p.waitForTimeout(300); await shot(P+'_tricks.png'); await tapSel('#sub-tricks .close');
  await tapSel('#pRuns'); await p.waitForTimeout(300); await shot(P+'_runs.png'); await tapSel('#sub-runs .close');
  await tapSel('#pReplay'); await p.waitForTimeout(800); await st('replay'); await shot(P+'_replay.png');
  { const W=vp.width,H=vp.height; await drag(W*0.5,H*0.4,W*0.75,H*0.45,500); }
  console.log('replay after drag:', await p.evaluate(()=>(game.replay.playing?'playing':'photo mode')+' '+document.querySelector('#replay .what').textContent));
  await tapSel('#rpHide'); await p.waitForTimeout(200); await shot(P+'_replay_clean.png');
  { const W=vp.width,H=vp.height; await drag(W*0.5,H*0.5,W*0.5,H*0.5,60); }
  await tapSel('#rpExit'); await p.waitForTimeout(300); await st('back from replay');
  await tapSel('#pResume'); await st('resumed');
  // HYPE: with a full meter on the board the SPECIAL button appears and fires a special from vert air
  await p.evaluate(()=>{ const g=game,P=g.player; P.tryForm('board'); P.setMode('board',true); P.pos.set(-30,-3.95,-70.3); P.yaw=Math.PI; P.vel.set(0,0,-18); P.state='ground'; P.normal.set(0,1,0); P.groundCol=null; g.camRig.yaw=Math.PI; g.combo.reset(); P.hype=1; });
  await p.waitForTimeout(300);
  const spVis = await p.evaluate(()=>{ const b=document.querySelector('#touch [data-act="special"]'); const r=b.getBoundingClientRect(); return b.offsetParent!==null && r.width>30 && r.bottom<=innerHeight && r.right<=innerWidth && r.left>=0 ? [Math.round(r.left),Math.round(r.top),Math.round(r.width)] : null; });
  console.log((spVis ? "PASS" : "FAIL") + " SPECIAL button on screen: " + JSON.stringify(spVis));
  await shot(P+'_hype.png');
  // Wait on game time, not the wall clock: software rendering on a big tablet viewport runs at a few
  // frames a second, so a wall-clock wait can miss the whole arc. Tap only while Kip is still rising out
  // of the ramp (a tap after landing correctly does nothing); relaunch if the moment was missed.
  const simT = () => p.evaluate(()=>game.input.time);
  const waitSim = async (sec, until) => { const t0 = await simT(); for (let i=0;i<600;i++) { if (until && await p.evaluate(until)) return true; if (await simT() - t0 >= sec) return false; await p.waitForTimeout(20); } return false; };
  let fired = null, tries = 0, seen = [];
  for (; tries < 4 && !fired; tries++) {
    if (tries) await p.evaluate(()=>{ const g=game,P=g.player; P.setMode('board',true); P.pos.set(-30,-3.95,-70.3); P.yaw=Math.PI; P.vel.set(0,0,-18); P.state='ground'; P.normal.set(0,1,0); P.groundCol=null; g.camRig.yaw=Math.PI; g.combo.reset(); P.hype=1; });
    const rising = await waitSim(3, ()=>game.player.vertAir && game.player.vel.y > 2);
    seen.push(await p.evaluate(()=>[game.player.state,game.player.vertAir,+game.player.vel.y.toFixed(1)].join('/')));
    if (!rising) continue;
    // freeze the loop while the real tap is sent: at a few frames a second the harness's own round trip
    // would otherwise cost most of the jump. The tap still goes through the real button and input code.
    await p.evaluate(()=>game.renderer.setAnimationLoop(null));
    await hold('#touch [data-act="special"]',80);
    await p.evaluate(()=>{ game.last=performance.now(); game.renderer.setAnimationLoop(()=>game.frame()); });
    if (await waitSim(1, ()=>!!game.player.special)) fired = await p.evaluate(()=>game.player.special.name);
  }
  // then it must land clean (no bail) and bank: the special alone is worth 1,500 before the multiplier
  await p.evaluate(()=>{ window.__bailed=false; });
  await waitSim(5, ()=>{ if (game.player.state==='bail') window.__bailed=true; return game.player.state==='ground' && !game.player.special && !game.combo.active; });
  const fin = await p.evaluate(()=>({bailed:window.__bailed, best:game.bestCombo||0, state:game.player.state, hype:+game.player.hype.toFixed(2)}));
  console.log((fired && !fin.bailed && fin.best>=1500 ? 'PASS' : 'FAIL') + ` SPECIAL tap in vert air fires ${fired||'nothing'}, lands ${fin.bailed?'in a BAIL':'clean'} and banks ${fin.best} (tries ${tries}, tapped at ${seen.join(' ')}; HYPE after ${fin.hype})`);
  const kb = await p.evaluate(()=>{ const r=[]; document.querySelectorAll('.gp').forEach(e=>{ if(e.offsetParent) r.push(e.textContent)}); return r; });
  console.log((kb.length ? 'FAIL' : 'PASS') + ' no pad glyphs visible on touch (' + kb.length + (kb.length ? ': ' + kb.slice(0,8).join(',') : '') + ')');
};
