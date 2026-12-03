/* BOBBY SCREWDRIVER: THE SCREWDRIVER PODCAST (the other fighter sat in the other chair, the transactions on the screen,
   the screwed level, Bobby talking, the screen coming down on them) against every fighter, the skip, and his new swings.
   node test/bobby.js [shot dir] */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+(e.stack||'').split('\n').slice(0,3).join(' | ')));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
const out=process.argv[2]||'/tmp/lanternbay-bobby';require('fs').mkdirSync(out,{recursive:true});const shot=n=>p.screenshot({path:out+'/'+n+'.png'});
const ev=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||160)};

/* every opponent, stepped by hand */
const res=await ev(()=>{window.__hold=1;const L=__lb,out=[];for(const c of L.CH.concat([L.CHX.kaelg,L.CHX.vexa].filter(Boolean))){
  L.fight('bobbys',c.id,'studio',{mode:'cpu',skip:1});const[a,v]=L.FT.f;a.ctl={type:'dummy',mode:0};v.ctl={type:'dummy',mode:1};a.x=-20;v.x=16;for(const q of[a,v]){q.st='idle';q.mv=null;q.t=0}
  L.step(1/60,5);startSuper(a,v);let n=0,cine=0,seat=0,sheet=null,maxT=0;while(n<60*30){L.step(1/60,1);n++;const C=L.FT.cine;if(C&&C.k==='pod'){cine=1;sheet=C.S;maxT=C.T;if(v.st==='seat'&&v.seat)seat=1}if(!isFinite(a.x+v.x+v.hp))throw new Error('NaN '+c.id);if(n>60*3&&!L.FT.cine&&!L.FT.pod&&a.st==='idle')break}
  out.push({id:c.id,cine,seat,items:sheet?sheet.items.length:0,canon:sheet&&sheet.canon,lv:sheet&&sheet.lv,T:+maxT.toFixed(1),dmg:Math.round(v.max-v.hp),vst:v.st,ast:a.st,pod:!!L.FT.pod,seatLeft:a.seat||v.seat,inFloor:inFloor(L.FT.stage,v.x,v.z,-2),secs:+(n/60).toFixed(1)})}window.__hold=0;return out});
let bad=0;for(const r of res){const good=r.cine&&r.seat&&r.items===4&&r.dmg>=22&&r.dmg<=45&&!r.pod&&!r.seatLeft&&r.ast==='idle';if(!good){bad++;console.log('  BAD',JSON.stringify(r))}}
console.log('  '+res.map(r=>r.id+':'+r.dmg+'/'+r.T+'s'+(r.canon?'*':'')).join(' '));
ok(bad===0,'the podcast runs against all '+res.length+' opponents: sat down, four transactions, 22-45 damage, set cleared, both stand up');
ok(res.filter(r=>r.canon).map(r=>r.id).sort().join()===['bibi','bottie','derek','louie','marcus','oracle','will'].sort().join(),'canon episodes: Will, Marcus, King Bibi, Lil Bottie, Louie, David, Derek');
ok(Math.max(...res.map(r=>r.T))<16,'longest episode under 16 seconds ('+Math.max(...res.map(r=>r.T))+')');

/* the real thing, on screen, against Marcus */
await ev(()=>{__lb.SET.hazard=0;__lb.fight('bobbys','marcus','studio',{mode:'train',skip:1});const F=__lb.FT.f;F[0].meter=100;F[0].x=-16;F[1].x=16;F[0].z=F[1].z=0});
await p.waitForTimeout(300);const hp0=await ev(()=>{window.__mn=__lb.FT.f[1].hp;setInterval(()=>{window.__mn=Math.min(window.__mn,__lb.FT.f[1].hp)},16);return __lb.FT.f[1].hp});
await key('KeyM',100);await p.waitForTimeout(1100);
ok(await ev(()=>__lb.FT.cine&&__lb.FT.cine.k==='pod'&&__lb.FT.f[1].st==='seat'),'Marcus is sat in the other chair');
await p.waitForTimeout(900);await shot('pod1_rows');
await p.waitForTimeout(2600);await shot('pod2_talk');
await p.waitForTimeout(2600);await shot('pod3_talk');
const vt=await ev(()=>__lb.FT.cine&&__lb.FT.cine.vt-__lb.FT.cine.t);if(vt>0)await p.waitForTimeout(vt*1000+600);await shot('pod4_verdict');
const rest=await ev(()=>__lb.FT.cine?__lb.FT.cine.T-__lb.FT.cine.t:0);await p.waitForTimeout(rest*1000+700);await shot('pod5_charges');
await p.waitForTimeout(450);await shot('pod6_tear');await p.waitForTimeout(500);await shot('pod7_land');await p.waitForTimeout(1300);await shot('pod8_after');
const hp1=await ev(()=>window.__mn);console.log('  marcus lowest hp',hp0,'->',Math.round(hp1));ok(hp0-hp1>22,'the charges and the screen landed');
await p.waitForTimeout(2200);ok(await ev(()=>!__lb.FT.pod&&__lb.FT.f[0].st==='idle'&&!__lb.FT.f[1].seat),'the studio is gone and the fight goes on');

/* skip: A jumps to the verdict */
await ev(()=>{const F=__lb.FT.f;F[0].meter=100;F[0].st='idle';F[1].st='idle';F[0].x=-16;F[1].x=16;F[0].z=F[1].z=0;F[1].hp=F[1].max});await p.waitForTimeout(300);
await key('KeyM',100);await p.waitForTimeout(2200);await key('KeyK',200);
ok(await ev(()=>__lb.FT.cine&&__lb.FT.cine.t>=__lb.FT.cine.vt),'{a} skips to the screwed level');await p.waitForTimeout(300);await shot('pod9_skip');

/* his swings */
await ev(()=>{__lb.fight('bobbys','marcus','studio',{mode:'train',skip:1});const F=__lb.FT.f;F[0].x=-8;F[1].x=60;F[0].z=F[1].z=0;F[1].ctl={type:'dummy',mode:0}});await p.waitForTimeout(400);
for(const sl of['x1','x2','x3','fx','dx','bx','y1','y2','fy','dy','by','b1','b2','fb','rn','c2']){const w=await ev(sl=>{const F=__lb.FT.f,a=F[0];a.st='idle';a.x=-8;a.z=0;a.yaw=1.5708;startMove(a,sl,F[1]);return a.mv?(a.su+a.ac*.9):0},sl);
 ok(w>0,'move '+sl+' starts');await p.waitForTimeout(w*1000);await shot('mv_'+sl);await p.waitForTimeout(700)}
ok(errs.length===0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' || '):''));await b.close()})();
