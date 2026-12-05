// HUD check for the timed / turn-based overlays: S.K.A.T.E. (match phase with a long trick and its how-to,
// your-set phase) and a Two-Minute Run with spot goals. Works under pad-ui.js (pad) and touch-ui.js (touch).
// Writes PFX_hud_*.png and prints any HUD box that runs off screen or overlaps the minimap/hearts.
module.exports = async (h)=>{
  const p=h.p, P=process.env.PFX||'h';
  const startTouch = async()=>{ await h.tapSel('#btnNew'); await p.waitForTimeout(3500); if(await p.evaluate(()=>document.body.classList.contains('dlg-skip'))) await h.tapSel('#dSkip'); for (let i=0;i<30;i++){ const v=await p.evaluate(()=>({dlg:!!game.dlg, open:document.body.classList.contains('dlg-open')})); if(!v.dlg) break; if(v.open) await h.tapSel('#dialog'); else await p.waitForTimeout(500); } };
  const startPad = async()=>{ await h.tap(12); await h.tap(0); await p.waitForTimeout(4500); await h.tap(12); await h.tap(9); await p.waitForTimeout(300); for (let i=0;i<10;i++){ if(!await p.evaluate(()=>document.body.classList.contains('dlg-open'))) break; await h.tap(0); await p.waitForTimeout(200);} };
  if (h.tapSel) await startTouch(); else await startPad();
  const check = async(name)=>{ await p.waitForTimeout(250); await p.screenshot({path:`${P}_hud_${name}.png`});
    const r = await p.evaluate(()=>{ const box=(s)=>{ const e=document.querySelector(s); if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed') return null; const b=e.getBoundingClientRect(); return b.width?b:null; };
      const c=box('#challenge'), W=innerWidth, H=innerHeight, bad=[];
      if(!c) return 'no challenge box';
      if(c.left<0||c.right>W||c.top<0||c.bottom>H) bad.push(`off screen ${JSON.stringify([c.left,c.top,c.right,c.bottom].map(Math.round))} in ${W}x${H}`);
      for (const s of ['#minimap','#hearts','#bolts','#forms','#touch .tb.pause']) { const o=box(s); if(o && !(o.right<=c.left||o.left>=c.right||o.bottom<=c.top||o.top>=c.bottom)) bad.push('overlaps '+s); }
      for (const t of document.querySelectorAll('#toasts .toast')) { const o=t.getBoundingClientRect(); if(!(o.right<=c.left||o.left>=c.right||o.bottom<=c.top||o.top>=c.bottom)) bad.push('a toast covers it'); }
      for (const s of ['#objective','#school']) { const e=document.querySelector(s); if (e && getComputedStyle(e).display!=='none') bad.push(s+' still showing'); }
      return bad.join('; ')||`ok ${Math.round(c.width)}x${Math.round(c.height)}`; });
    console.log(`${/^ok/.test(r)?'PASS':'FAIL'} hud ${name}: ${r}`); };
  // S.K.A.T.E. match phase with a two-part trick, on the last letter (2 tries)
  await p.evaluate(()=>{ const S=game.skate; S.start(); const t={elems:['Varial Flip','180 Spin'],key:'x',name:'Varial Flip + 180 Spin'}; S.active.trick=t; S.active.you=4; S.active.fig=2; S.go('match',12); });
  await check('skate_match');
  await p.evaluate(()=>{ const S=game.skate; S.go('youSet',15); });
  await check('skate_set');
  await p.evaluate(()=>{ game.skate.end('left'); game.runs.start({id:'bighalf'}); game.runs.active.score=48250; });
  await check('run');
  await p.evaluate(()=>{ game.runs.active=null; game.hud.challenge(false); });
};
