/* v0.69 spacing: one man on the puck, the rest hold a spot. Measured through half a minute with a person chasing the puck the whole time */
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:200}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();S.life.games=1;/* (offside is off in your first game) */startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
const u=await p.evaluate(()=>{const f={x:0,z:0,vx:0,vz:0,human:'local'},t={x:40,z:0},q={x:10,z:10};const stand=goSecond(f,q,t);f.vx=50;const going=goSecond(f,q,t);f.human=null;f.vx=0;const ai=goSecond(f,q,t);return[stand,going,ai]});
chk('second man goes only if the person nearest is not going',u[0]===true&&u[1]===false&&u[2]===false,u);
await p.evaluate(()=>{localInput=function(q){const pk=GM.puck,I=q.in,dx=pk.x-q.x,dz=pk.z-q.z,l=Math.hypot(dx,dz)||1;if(pk.own===q){I.mx=tdir(q.team);I.mz=-q.z/60;I.turbo=false}else{I.mx=dx/l;I.mz=dz/l;I.turbo=l>40}};window.__c={n:0,n3:0,m12:0}});
for(let i=0;i<350;i++){await p.clock.runFor(100);await p.evaluate(()=>{const G=GM,pk=G.puck,c=__c;if(G.phase==='over'){G.score=[0,0];G.phase='faceoff';G.pt=.5;faceoffSpots()}if(G.phase!=='live'||G.t-(G.foD||0)<2.5)return;const S=G.P.filter(q=>q.box<=0);c.n++;if(S.filter(q=>Math.hypot(q.x-pk.x,q.z-pk.z)<22).length>=3)c.n3++;/* pairs of mates within a stride. The stand-in chases the puck even when a mate has it, so him on his own carrier's back is his doing, not the computer's: counted apart */
 const me=G.P[G.you];let ai=0,own=0;for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],q=S[j];if(a.team!==q.team||Math.hypot(a.x-q.x,a.z-q.z)>=12)continue;if((a===me||q===me)&&(pk.own===a||pk.own===q))own=1;else ai=1}if(ai)c.m12++;if(own)c.self=(c.self||0)+1})}
const c=await p.evaluate(()=>__c),a=100*c.n3/Math.max(1,c.n),m=100*c.m12/Math.max(1,c.n);
chk('rarely three on the puck',c.n>60&&a<16,[c.n,+a.toFixed(1)]);chk('teammates keep off each other',m<22,[+m.toFixed(1),'and the stand-in on his own carrier',+(100*(c.self||0)/Math.max(1,c.n)).toFixed(1)]);
chk('no caught frame errors',await p.evaluate(()=>(S.errs||[]).length===0));
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
