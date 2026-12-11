// The two-owner league through the page: make it, both draft, a day played in two sittings, the office changing hands. usage: node test/owners-page.js <outdir>
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true});const errs=[],log=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' @ '+((e.stack||'').split('\n')[1]||'').trim()));
 const ok=(c,m)=>{log.push((c?'ok   ':'FAIL ')+m);if(!c)errs.push('CHECK '+m)};
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 await p.evaluate(()=>{try{localStorage.removeItem('lba.fr1')}catch(e){}LBA.F=null;LBA.frSel=0;LBA.frSel2=null;LBA.fr()});await p.waitForTimeout(200);
 await p.click('[data-act="fr:side2:3"]');await p.waitForTimeout(150);await p.screenshot({path:out+'/own-new.png'});await p.click('[data-act="fr:start"]');await p.waitForTimeout(200);
 ok(await p.evaluate(()=>FRX.hum(LBA.F,0)&&FRX.hum(LBA.F,3)&&!!LBA.F.coach2),'a league with two owners is made');
 // the draft: whenever it is a person's pick the heading says which player, and they pick
 const seen={1:0,2:0};for(let i=0;i<60;i++){const st=await p.evaluate(()=>({ph:LBA.F.phase,hum:LBA.F.phase==='draft'&&FRX.hum(LBA.F,FRX.pickAt(LBA.F,LBA.F.draft.n)),h:document.querySelector('#scr h2')?document.querySelector('#scr h2').textContent:'',own:LBA.F.owner}));if(st.ph!=='draft')break;
  if(st.hum){const m=/PLAYER (\d)/.exec(st.h);if(m)seen[m[1]]++;if(seen[1]+seen[2]===1)await p.screenshot({path:out+'/own-draft.png'});await p.evaluate(()=>LBA.frAct('draft'))}else await p.evaluate(()=>LBA.frAct('skip'));await p.waitForTimeout(60)}
 ok(seen[1]===5&&seen[2]===5,'each player made five picks under their own heading ('+seen[1]+', '+seen[2]+')');
 const r=await p.evaluate(()=>{const F=LBA.F,a=F.teams[F.owner?F.me2:F.me],b=F.teams[F.owner?F.me:F.me2];return{a:a.roster.length,b:b.roster.length,ph:F.phase,day:F.day}});ok(r.a===5&&r.b===5&&r.ph==='season','both sides are drafted and the season starts');
 // day one: whoever is in the office sims theirs; the office should pass to the other, and the day should not turn until they have played
 const o0=await p.evaluate(()=>LBA.F.owner||0);await p.screenshot({path:out+'/own-hub.png'});await p.evaluate(()=>LBA.frAct('sim'));await p.waitForFunction(()=>!document.querySelector('#scr h2')||!/PLAYING/.test(document.querySelector('#scr h2').textContent),{timeout:60000});await p.waitForTimeout(200);
 const s1=await p.evaluate(()=>({own:LBA.F.owner||0,day:LBA.F.day,strip:(document.querySelector('.row.own b')||{}).textContent||''}));
 const vs=await p.evaluate(()=>{const F=LBA.F;return F.sched[0].some(m=>FRX.hum(F,m[0])&&FRX.hum(F,m[1]))});
 if(vs)ok(s1.day===1,'they met on day one, so one game turned the day over');else{ok(s1.day===0&&s1.own!==o0,'after one owner plays, the office passes and the day waits ('+s1.strip+')');
  await p.evaluate(()=>LBA.frAct('sim'));await p.waitForFunction(()=>LBA.F.day===1,{timeout:60000}).catch(()=>{});ok(await p.evaluate(()=>LBA.F.day===1),'after both, the day turns over')}
 await p.waitForTimeout(200);await p.screenshot({path:out+'/own-day2.png'});
 // a trade from one owner to the other: offered through the rules, then found on the other desk and answered on the page (once turned down, once taken)
 {const off=()=>p.evaluate(()=>{const F=LBA.F,A=F.teams[F.me],B=F.teams[F.me2];for(const g of A.roster.slice(1))for(const t of B.roster.slice(1)){if(g===A.gm||t===B.gm)continue;const r=FRX.trade(F,F.me2,[g],[t]);if(r.ok)return{g,t,ai:A.i,bi:B.i}}return null});
  let o=await off();if(!o)log.push('     (no one-for-one offer was possible between the two this time)');else{
   await p.evaluate(()=>LBA.frHub());await p.waitForTimeout(120);ok((await p.textContent('#menu')).includes('YOUR OFFER'),'the one who offered sees it is on the other desk');
   await p.click('[data-act="fr:own"]');await p.waitForTimeout(150);ok(!!(await p.$('[data-act="fr:prop:yes"]')),'the other owner finds the offer in their office');await p.screenshot({path:out+'/own-offer.png'});
   await p.click('[data-act="fr:prop:no"]');await p.waitForTimeout(120);ok(await p.evaluate(o=>!LBA.F.prop&&LBA.F.teams[o.ai].roster.indexOf(o.g)>=0&&LBA.F.teams[o.bi].roster.indexOf(o.t)>=0,o),'NO THANKS clears it and nobody moves');
   await p.click('[data-act="fr:own"]');await p.waitForTimeout(120);o=await off();if(o){await p.click('[data-act="fr:own"]');await p.waitForTimeout(150);await p.click('[data-act="fr:prop:yes"]');await p.waitForTimeout(150);
    const sw=await p.evaluate(o=>{const F=LBA.F,A=F.teams[o.ai],B=F.teams[o.bi];return{moved:B.roster.indexOf(o.g)>=0&&A.roster.indexOf(o.t)>=0&&A.roster.indexOf(o.g)<0&&B.roster.indexOf(o.t)<0,both5:A.roster.length===5&&B.roster.length===5,prop:!!F.prop}},o);ok(sw.moved&&sw.both5&&!sw.prop,'TAKE IT: the two players change sides, five each, and the desk is clear ('+JSON.stringify(sw)+')')}}}
 // hand the office over by the button and back
 const o1=await p.evaluate(()=>LBA.F.owner||0);await p.click('[data-act="fr:own"]');await p.waitForTimeout(150);ok(await p.evaluate(o=>(LBA.F.owner||0)!==o,o1),'HAND OVER changes who is in the office');
 // sim to the playoffs and through an offseason for both
 await p.evaluate(()=>LBA.frAct('simall'));await p.waitForFunction(()=>LBA.F.phase!=='season',{timeout:240000}).catch(()=>{});ok(await p.evaluate(()=>LBA.F.phase==='playoffs'&&LBA.F.teams.every(t=>t.w+t.l===15)),'SIM TO THE PLAYOFFS plays both owners out: fifteen games each');
 for(let i=0;i<4;i++){if(await p.evaluate(()=>LBA.F.phase!=='playoffs'))break;await p.evaluate(()=>LBA.frAct('posim'));await p.waitForTimeout(400);await p.waitForFunction(()=>!/PLAYING/.test((document.querySelector('#scr h2')||{}).textContent||''),{timeout:60000}).catch(()=>{})}
 ok(await p.evaluate(()=>LBA.F.phase==='off'),'the playoffs finish and the offseason opens');await p.screenshot({path:out+'/own-off.png'});
 console.log(log.join('\n'));console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close();if(errs.length)process.exit(1)})();
