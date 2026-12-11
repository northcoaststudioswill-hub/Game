// Opens the built game in a browser and walks it: title, setup, draft, a few pitches. Screenshots to the folder given.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.',W=+process.argv[3]||420,H=+process.argv[4]||860,mode=process.argv[5]||'all';
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:true});const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));
 await p.waitForSelector('[data-act=setup]',{timeout:90000});await p.waitForTimeout(600);await p.screenshot({path:out+'/t1-title.png'});
 await p.click('[data-act=setup]');await p.waitForTimeout(400);await p.screenshot({path:out+'/t2-setup.png'});
 if(mode==='draft'||mode==='all'){await p.click('[data-set="team:DRAFT"]');await p.click('[data-act=next]');await p.waitForTimeout(300);
  await p.click('[data-ch=bottie]');await p.waitForTimeout(200);await p.screenshot({path:out+'/t3-draft.png'});await p.click('[data-act=pick]');
  for(const id of ['erin','louie','gary','kyron']){await p.waitForFunction(()=>LBA.D.order[LBA.D.n]===0||LBA.D.n>=10,{timeout:20000});await p.click('[data-ch='+id+']').catch(()=>{});const ok=await p.evaluate(()=>!document.querySelector('[data-act=pick]').disabled);if(!ok){const alt=await p.evaluate(()=>{const t=new Set(LBA.D.mine.concat(LBA.D.theirs));return ROSTER.find(r=>!t.has(r.id)).id});await p.click('[data-ch='+alt+']')}await p.click('[data-act=pick]')}
  await p.waitForFunction(()=>LBA.D.n>=10,{timeout:20000});await p.waitForTimeout(300);await p.screenshot({path:out+'/t4-drafted.png'});await p.click('[data-act=vs]')}
 else{await p.click('[data-act=next]')}
 await p.waitForTimeout(300);await p.screenshot({path:out+'/t5-vs.png'});
 await p.click('[data-act=play]');await p.waitForTimeout(2500);await p.screenshot({path:out+'/t6-bat.png'});
 // bat: wait for a pitch and bunt at the plate
 for(let i=0;i<3;i++){await p.waitForFunction(()=>LBA.G.phase==='flight'&&LBA.G.u>0.93,{timeout:30000}).catch(()=>{});await p.evaluate(()=>LBA.buntBtn('aim'));await p.waitForTimeout(700);await p.screenshot({path:out+'/t7-live'+i+'.png'});await p.waitForFunction(()=>LBA.G.phase==='select'||LBA.G.phase==='intro'||LBA.G.phase==='switch',{timeout:30000}).catch(()=>{})}
 // fast forward to our turn in the field
 await p.evaluate(()=>{const G=LBA.G;let n=0;while(G.def!==G.t[LBA.youIx]&&!G.over&&n++<200000){if(G.phase==='flight'&&G.u>.97&&!G.bunted)G.bunt('soft');G.update(1/60);G.ev.length=0}});
 await p.waitForFunction(()=>LBA.G.phase==='select',{timeout:30000}).catch(()=>{});await p.waitForTimeout(500);await p.screenshot({path:out+'/t8-pitch.png'});
 await p.evaluate(()=>LBA.throwBtn());await p.waitForTimeout(800);await p.screenshot({path:out+'/t9-windup.png'});await p.evaluate(()=>LBA.throwBtn());
 await p.waitForFunction(()=>LBA.G.phase==='live',{timeout:60000}).catch(()=>{});await p.waitForTimeout(600);await p.screenshot({path:out+'/t10-field.png'});
 console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close()})();
