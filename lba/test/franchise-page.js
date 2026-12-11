// Walks franchise mode in the real page: new league, the draft, every tab, a simmed day, a played game, the playoffs, the offseason, the next season. Screenshots to the folder given.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.',W=+process.argv[3]||390,H=+process.argv[4]||844;
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:W,height:H},hasTouch:true});const errs=[];
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
 const shot=n=>p.screenshot({path:out+'/'+n+'.png'}),act=a=>p.click('[data-act="'+a+'"]');
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});await p.evaluate(()=>{localStorage.clear()});
 await act('fr:open');await p.waitForTimeout(300);await shot('f1-new');await act('fr:side:2');await act('fr:start');await p.waitForTimeout(500);
 // the draft: take the best one whenever it is ours, skip otherwise
 for(let i=0;i<40;i++){const ph=await p.evaluate(()=>LBA.F.phase);if(ph!=='draft')break;const mine=await p.evaluate(()=>FRX.pickAt(LBA.F,LBA.F.draft.n)===LBA.F.me);if(mine){if(i<2)await shot('f2-draft');await act('fr:draft')}else await p.evaluate(()=>LBA.frAct('skip'));/* the button redraws while the CPU picks, so it is pressed through the page rather than clicked */await p.waitForTimeout(150)}
 await p.waitForTimeout(300);await shot('f3-hub');
 for(const t of ['stand','sched','fa','trade','stats','scout','rec','news','office']){await act('fr:tab:'+t);await p.waitForTimeout(120);if(['stand','fa','trade','office'].indexOf(t)>=0)await shot('f4-'+t)}
 // sign a free agent, set a pitcher, try a trade
 await act('fr:tab:fa');const sg=await p.$('[data-act^="fr:sign:"]:not([disabled])');if(sg)await sg.click();await act('fr:tab:roster');const pt=await p.$('[data-act^="fr:pit:"]');if(pt)await pt.click();await p.waitForTimeout(100);await shot('f5-roster');
 await act('fr:tab:trade');const tg=await p.$('[data-act^="fr:tg:"]'),tv=await p.$('[data-act^="fr:tv:"]');if(tg)await tg.click();const tv2=await p.$('[data-act^="fr:tv:"]');if(tv2)await tv2.click();await act('fr:task');await p.waitForTimeout(100);await shot('f6-trade');
 await act('fr:sim');await p.waitForFunction(()=>LBA.F.day===1,{timeout:60000});await p.waitForTimeout(200);
 // play one: start it, then run the engine to the end with the CPU doing the work
 await act('fr:play');await p.waitForFunction(()=>LBA.G&&LBA.G.phase==='select',{timeout:30000});await p.waitForTimeout(600);await shot('f7-game');
 await p.evaluate(()=>{const G=LBA.G;G.t.forEach(t=>t.human=false);G.breakT=.01;let n=0;while(!G.over&&n++<900000){G.update(1/60);for(const e of G.ev)LBA.on(e);G.ev.length=0}});
 await p.waitForSelector('[data-act="fr:hub"]',{timeout:30000});await shot('f8-final');await act('fr:hub');await p.waitForTimeout(300);
 await act('fr:tab:scout');await p.waitForTimeout(150);await shot('f9-scout');await act('fr:tab:stats');await p.waitForTimeout(100);await shot('f10-stats');
 for(let i=0;i<6;i++){await p.evaluate(()=>{LBA.F.offerT=null;LBA.frSimDay();LBA.frSave()})}await p.evaluate(()=>{const F=LBA.F,me=F.teams[F.me],B=F.teams[(F.me+1)%6];F.offerT={t:B.i,give:me.roster.find(id=>id!==me.gm),get:B.roster.find(id=>id!==B.gm)};LBA.frHub()});await p.waitForTimeout(200);await shot('f10b-lantern-game');console.log('lantern game due:',await p.evaluate(()=>FRX.asgDue(LBA.F)));
 await act('fr:asgsim');await p.waitForTimeout(300);await shot('f10c-offer');await act('fr:offer:yes');await p.waitForTimeout(200);
 await act('fr:simall');await p.waitForFunction(()=>LBA.F.phase==='playoffs',{timeout:120000});await p.waitForTimeout(300);await shot('f11-playoffs');
 for(let i=0;i<3;i++){const ph=await p.evaluate(()=>LBA.F.phase);if(ph!=='playoffs')break;await p.evaluate(()=>{LBA.frAct('posim')});await p.waitForTimeout(1500)}
 await p.waitForFunction(()=>LBA.F.phase==='off',{timeout:60000});await p.waitForTimeout(300);await shot('f12-offseason');
 // deal with whatever is up, hire if fired, and go again
 for(let i=0;i<12;i++){const x=await p.$('[data-act^="fr:hire:"]')||await p.$('[data-act^="fr:re:"]')||await p.$('[data-act^="fr:walk:"]');if(!x)break;await x.click();await p.waitForTimeout(80)}
 const dis=await p.evaluate(()=>FRX.canAdvance(LBA.F));console.log('can advance:',dis||'yes');if(!dis){await act('fr:next');await p.waitForTimeout(300);await shot('f13-season2')}
 await act('title');await p.waitForTimeout(300);await act('fr:vip');await p.waitForTimeout(200);await shot('f14-book');
 console.log('season',await p.evaluate(()=>LBA.F.season),'coach',await p.evaluate(()=>JSON.stringify(LBA.F.coach)));
 console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close()})();
