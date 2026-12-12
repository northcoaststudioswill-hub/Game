// Plays games in the page and logs every time a drawn character moves further in one frame than anybody can run: a missing animation. usage: node jumps.js [games] [field]
const {chromium}=require('playwright');const path=require('path');
(async()=>{const NG=+process.argv[2]||3,field=process.argv[3]||'solo';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 const all={};
 for(let g=0;g<NG;g++){
  await p.evaluate(([a,f])=>{LBA.opt.team='PL';LBA.opt.you='watch';LBA.opt.arena=a;LBA.opt.field=f;LBA.opt.replay='off';LBA.opt.innings=7;LBA.setup(true)},[['basement','sidelot','living'][g%3],field]);await p.click('[data-act=next]');await p.waitForTimeout(150);await p.click('[data-act=play]');await p.waitForTimeout(200);
  const r=await p.evaluate(()=>{const G=LBA.G,V=LBA.V,R=V.r,rr=R.render;window.requestAnimationFrame=()=>0;R.render=()=>{};let t=window.__t||performance.now();const prev={},out={};let lastPh='',phT=0,lastRes='';
   const role=(key)=>{const id=key.split(':')[1],ti=+key.split(':')[0];const ru=G.runners.find(q=>q.ch.id===id&&G.t.indexOf(G.off)===ti);if(ru)return'runner:'+ru.st+(ru.isBatter?'(batter)':'');const f=G.fld.find(q=>q.ch.id===id&&G.t.indexOf(G.def)===ti);if(f)return'fielder:'+f.role;return G.t.indexOf(G.off)===ti?'bench':'wall'};
   for(let k=0;k<400000&&!G.over;k++){t+=16.7;LBA.frame(t);if(G.phase==='switch')G.skipBreak();const ph=G.phase;if(ph!==lastPh){phT=0;var from=lastPh;lastPh=ph}phT++;
    {/* the ball too */const bm=V.ball,bq=prev.__ball,bx=bm.position.x,by=bm.position.y,bz=bm.position.z;if(bq&&bq.vis&&bm.visible){const d=Math.hypot(bx-bq.x,by-bq.y,bz-bq.z);if(d>1.2&&!V.tossB/* a new ball starts in the hand of whoever throws it in */){const tag='BALL | '+ph+(phT<3?' (just after '+from+')':'')+' | was '+bq.st+' now '+G.ball.st+(G.result&&ph==='dead'?' res='+G.result.k:'');const o=out[tag]||(out[tag]={n:0,max:0});o.n++;o.max=Math.max(o.max,d)}}prev.__ball={x:bx,y:by,z:bz,vis:bm.visible,st:G.ball.st}}
    for(const key in V.models){if(!/^\d:/.test(key))continue;const m=V.models[key],vis=m.root.visible&&m.used!==false,q=prev[key],x=m.root.position.x,z=m.root.position.z;
     if(q&&q.vis&&vis){const d=Math.hypot(x-q.x,z-q.z);if(d>.5){const tag=role(key)+' | was '+q.role+' | '+ph+(phT<3?' (just after '+from+')':'')+(G.result&&ph==='dead'?' res='+G.result.k:'');const o=out[tag]||(out[tag]={n:0,max:0});o.n++;o.max=Math.max(o.max,d)}}
     else if(q&&q.vis&&!vis&&ph!=='switch'&&ph!=='final'){const tag='VANISHED: was '+q.role+' | '+ph+(G.result&&ph==='dead'?' res='+G.result.k:'');const o=out[tag]||(out[tag]={n:0,max:0});o.n++}
     else if(q&&!q.vis&&vis&&ph!=='switch'&&phT>3){const tag='APPEARED: '+role(key)+' | '+ph;const o=out[tag]||(out[tag]={n:0,max:0});o.n++}
     prev[key]={x,z,vis,role:role(key)}}}
   window.__t=t;R.render=rr;return out});
  for(const k in r){const o=all[k]||(all[k]={n:0,max:0});o.n+=r[k].n;o.max=Math.max(o.max,r[k].max)}
  await p.evaluate(()=>{LBA.paused=false;LBA.G=null;LBA.title()})}
 Object.keys(all).sort((a,b)=>all[b].n-all[a].n).forEach(k=>console.log(String(all[k].n).padStart(5),all[k].max.toFixed(1).padStart(5)+'m ',k));
 await b.close()})();
