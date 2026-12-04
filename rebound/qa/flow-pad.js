module.exports = async ({p,tap,stick,st})=>{
  const P = process.env.PFX;
  await tap(12); await tap(13); await st('menu'); await p.screenshot({path:P+'_menu.png'});
  await tap(0); await p.waitForTimeout(4500); await tap(12);
  for (let i=0;i<10;i++){ const d=await p.evaluate(()=>document.body.classList.contains('dlg-open')); if(!d) break; await tap(0); await p.waitForTimeout(200);}
  await st('play'); await stick(1,-1,1200); await p.screenshot({path:P+'_play.png'});
  await tap(9); await st('pause'); await p.screenshot({path:P+'_pause.png'});
  await tap(13,300); await tap(0,300); await p.waitForTimeout(400); await st('map'); await p.screenshot({path:P+'_map.png'});
  await tap(1); await tap(1); await st('back');
};
