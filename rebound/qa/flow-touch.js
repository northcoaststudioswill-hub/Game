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
  await tapSel('#pResume'); await st('resumed');
  const kb = await p.evaluate(()=>{ const r=[]; document.querySelectorAll('.gp').forEach(e=>{ if(e.offsetParent) r.push(e.textContent)}); return r; });
  console.log('pad glyphs visible on touch:', kb.length, kb.slice(0,8).join(','));
};
