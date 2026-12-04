module.exports = async ({p,tapSel,hold,drag,shot,st,vp})=>{
  const P = process.env.PFX || 'm';
  await shot(P+'_menu.png');
  await tapSel('#btnSettings'); await p.waitForTimeout(300); await shot(P+'_settings.png'); await tapSel('#sub-settings .close');
  await tapSel('#btnNew'); await p.waitForTimeout(3500); await st('started');
  await shot(P+'_dialog.png');
  for (let i=0;i<10;i++) { const v = await p.evaluate(()=>document.body.classList.contains('dlg-open')); if(!v) break; await tapSel('#dialog'); }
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
  console.log('SPECIAL button on screen:', JSON.stringify(spVis));
  await shot(P+'_hype.png');
  let seen=[]; for (let i=0;i<80;i++){ const s=await p.evaluate(()=>[game.player.state,game.player.vertAir,+game.player.vel.y.toFixed(1),+game.player.pos.z.toFixed(1),game.player.mode]); seen.push(s.join('/')); if(s[1] && s[2]<9) break; await p.waitForTimeout(25); }
  console.log('vert wait:', seen.filter((_,i)=>i%6==0).join(' '));
  await hold('#touch [data-act="special"]',80);
  console.log('during:', await p.evaluate(()=>(game.player.special?.name||'none')+' '+game.combo.list.join(',')));
  await p.waitForTimeout(1500);
  console.log('special from touch:', await p.evaluate(()=>'hype '+game.player.hype.toFixed(2)+' | best combo '+(game.bestCombo||0)+' | state '+game.player.state));
  const kb = await p.evaluate(()=>{ const r=[]; document.querySelectorAll('.gp').forEach(e=>{ if(e.offsetParent) r.push(e.textContent)}); return r; });
  console.log('pad glyphs visible on touch:', kb.length, kb.slice(0,8).join(','));
};
