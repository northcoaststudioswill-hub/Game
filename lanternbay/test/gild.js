/* KAEL'S GILDING: the super plays the scene, he turns gilded, counts ELEVEN, stays gilded across rounds
   at the same power, narrates, and his next super is ELEVEN with no scene. Also the ring-out teeter. */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
const out=process.argv[2]||'/tmp/lanternbay-gild';require('fs').mkdirSync(out,{recursive:true});const shot=n=>p.screenshot({path:out+'/'+n+'.png'});
const ev=f=>p.evaluate(f);const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||160)};
await ev(()=>{__lb.SET.rounds=2;__lb.SET.hazard=0;__lb.fight('kael','edric','cinder',{mode:'train',skip:1});const F=__lb.FT.f;F[0].meter=100;F[0].x=-14;F[1].x=14;F[0].z=F[1].z=0});
await p.waitForTimeout(300);const hp0=await ev(()=>__lb.FT.f[1].hp);
await key('KeyM',100);await p.waitForTimeout(1100);
ok(await ev(()=>__lb.FT.cine&&__lb.FT.cine.k==='gild'),'the super opens the Gilding scene');
for(let i=0;i<5;i++){await shot('page'+i);await p.waitForTimeout(1150)}
await p.waitForTimeout(600);await shot('gold');
ok(await ev(()=>__lb.FT.f[0].ch.id==='kaelg'&&__lb.FT.f[0].gilded),'he comes out gilded');
await p.waitForTimeout(700);await shot('reveal');await p.waitForTimeout(900);await shot('eleven');await p.waitForTimeout(1600);
const hp1=await ev(()=>__lb.FT.f[1].hp);console.log('edric hp',hp0,'->',Math.round(hp1));ok(hp0-hp1>25,'ELEVEN landed after the scene');
await shot('after');
ok(await ev(()=>__lb.FT.f[0].ch.pow===__lb.CHX.kael.pow&&__lb.FT.f[0].ch.hp===__lb.CHX.kael.hp),'gilded is the same power as the valve tech');
ok(await ev(()=>__lb.FT.f[0].ch.MV.x1.nm==='NOTED'&&__lb.FT.f[0].ch.MV.x1.gild),'he has the gilded move set');
// gilded moves narrate when they land
await ev(()=>{const F=__lb.FT.f;F[0].x=-8;F[1].x=8;F[0].z=F[1].z=0;F[1].hp=F[1].max;F[0].narT=0;__lb.FT.narr=null});await p.waitForTimeout(500);
for(let i=0;i<3;i++)await key('KeyJ',260);await p.waitForTimeout(200);await shot('narrate');
const nt=await ev(()=>__lb.FT.narr&&__lb.FT.narr.txt);console.log('narration:',nt);ok(!!nt,'a landed gilded move is narrated');
await ev(()=>{__lb.FT.f[0].narT=0;__lb.FT.narr=null});await key('Enter',300);await key('KeyS');await shot('movelist');await key('Enter',300);
// next super: ELEVEN, no scene
await ev(()=>{const F=__lb.FT.f;F[0].meter=100;F[0].x=-14;F[1].x=14;F[1].hp=F[1].max;F[0].st='idle'});await p.waitForTimeout(300);const h2=await ev(()=>__lb.FT.f[1].hp);
await key('KeyM',100);await p.waitForTimeout(1300);ok(await ev(()=>!__lb.FT.cine),'second super has no scene');await p.waitForTimeout(2400);
const h3=await ev(()=>__lb.FT.f[1].hp);ok(h2-h3>25,'second ELEVEN lands ('+Math.round(h2-h3)+')');
// stays gilded into the next round of a real match
await ev(()=>{__lb.SET.rounds=2;__lb.fight('kael','will','garden',{mode:'cpu',skip:1});const F=__lb.FT.f;F[0].meter=100;F[0].ctl={type:'cpu',lvl:5};F[1].ctl.lvl=1;});
await ev(()=>{const L=__lb;window.__hold=1;let n=0;while(n<60*40&&L.FT.f[0].ch.id!=='kaelg'){L.step(1/60,1);if(L.FT.cine){L.FT.cine.t=99}n++}
 const F=L.FT.f;F[1].hp=1;F[1].wins=0;n=0;while(L.FT.round===1&&n<60*40){L.step(1/60,1);if(F[1].hp>1&&L.FT.phase==='fight')F[1].hp=1;n++}window.__hold=0});
const st=await ev(()=>({round:__lb.FT.round,id:__lb.FT.f[0].ch.id}));console.log(JSON.stringify(st));ok(st.round===2&&st.id==='kaelg','still gilded in round 2');
// A skips the scene
await ev(()=>{window.__hold=0;__lb.fight('kael','will','garden',{mode:'train',skip:1});const F=__lb.FT.f;F[0].meter=100;F[0].x=-14;F[1].x=14});await p.waitForTimeout(300);
await key('KeyM',100);await p.waitForTimeout(1900);await key('KeyK',100);await p.waitForTimeout(700);ok(await ev(()=>!__lb.FT.cine&&__lb.FT.f[0].ch.id==='kaelg'),'A skips the scene and he still comes out gilded');
// training pause toggles the gold
await p.waitForTimeout(3000);await ev(()=>{__lb.FT.f[0].st='idle'});await key('Enter',300);
const items=await ev(()=>pauseItems().map(x=>x[1]));const gi=items.indexOf('gild');ok(gi>=0,'training pause has KAEL: GILDED / VALVE TECH');
for(let i=0;i<gi;i++)await key('KeyS');await key('KeyK',300);ok(await ev(()=>__lb.FT.f[0].ch.id==='kael'),'it turns him back to the valve tech');
await key('KeyK',300);ok(await ev(()=>__lb.FT.f[0].ch.id==='kaelg'),'and gilded again');await key('Enter',300);
// team battle: a gilded Kael who wins keeps the gold into his next bout
const tm=await ev(()=>{const C=__lb.CHX;G.mode='team';G.tm={team:[[C.kael,C.will,C.erin],[C.june,C.zeke,C.brick]]};teamRe();window.__hold=1;startMatch();const F=__lb.FT;F.pt=9;gildSet(F.f[0],true);F.winner=0;teamEnd(0);startMatch();const id=__lb.FT.f[0].ch.id;window.__hold=0;return id});
ok(tm==='kaelg','team battle: still gilded in his next bout');
console.log(errs.length?'ERRORS '+errs.join('\n'):'no page errors');if(errs.length)process.exitCode=1;await b.close()})();
