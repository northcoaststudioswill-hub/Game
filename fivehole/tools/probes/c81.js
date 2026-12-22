/* v0.81: the builder (body, type, origin, points, ceilings, upgrades, rebuild), old saves untouched, TAKE THE COAST (order, win, lose, defend, tricks),
   messages, crossovers holding speed, stride legs, no doubled skaters */
const {chromium}=require('playwright');const GAME=process.env.GAME||'file:///home/user/Game/fivehole/index.html';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:900,height:480}});const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(GAME);await p.waitForFunction(()=>window.__fh&&__fh.pick);await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const out=[],ok=(n,v,x)=>out.push((v?'ok ':'BAD ')+n+(v||x===undefined?'':' '+JSON.stringify(x)));requestAnimationFrame=()=>0;sfx=function(){};const top=()=>MENUS[MENUS.length-1],row=t=>rowsOf(top()).find(r=>t.test(r.t));
 /* old players keep what they had */
 S=newSave();S.ch='custom';S.look=newLook();S.style=0;S.name='OLD';S.up.sht=10;delete CHX.me;ok('a skater built before this keeps the old numbers',!mpOn()&&myAttr().sht===clamp(58+13+30,30,99),myAttr());
 S=newSave();__fh.pick('will');{const a=myAttr().spd;S.up.spd=3;ok('roster players too: three points a step',!mpOn()&&myAttr().spd===a+9)}
 /* ceilings */
 const m={t0:1,t:2,h:72,w:0,sig:'pas',org:'walk',pts:{}};let bad=0;for(let t=0;t<8;t++)for(const h of[62,72,80])for(const w of[-3,0,3])for(const o of ORGS){const q={t,h,w,sig:'sht',org:o.id,pts:{}},c=mpCaps(q),a=mpStart(q);for(const k of ATTR)if(!(c[k]>=60&&c[k]<=99&&a[k]<=c[k]&&a[k]>=40))bad++;if(!mpName(q))bad++}ok('every build is legal and has a name',!bad,bad);
 const sm=mpCaps({...m,h:64,w:-2}),bg=mpCaps({...m,h:79,w:3});ok('small is quicker, big hits harder',sm.spd>bg.spd&&sm.hnd>bg.hnd&&bg.chk>sm.chk,[sm,bg]);
 /* the builder, by its own buttons */
 S=newSave();delete CHX.me;SCR='who';creator();ok('three steps',/1 OF 3/.test(top().title));row(/^HEIGHT/).on(1);row(/^HEIGHT/).on(1);row(/NEXT/).on();row(/^TYPE/).on(1);const o0=row(/^FROM/).r;row(/^FROM/).on(-1);ok('a perk changes',row(/^FROM/).r!==o0);row(/NEXT/).on();
 for(let i=0;i<9;i++)row(/^SHOT/).on(1);for(let i=0;i<5;i++)row(/^HANDS/).on(1);ok('five on one at most, twelve in all',/2 LEFT/.test(top().sub()),top().sub());for(let i=0;i<5;i++)row(/^SPEED/).on(1);ok('no thirteenth point',/ALL PLACED/.test(top().sub()));row(/LACE UP/).on();
 ok('built, and on the Pond',S.ch==='custom'&&mpOn()&&SCR==='hub'&&S.mp.h===74&&S.hc===1000,[S.ch,SCR,S.mp,S.hc]);
 const c=mpCaps(S.mp);S.up.sht=10;ok('ten steps gets to the ceiling, gear goes on top',mpAttr().sht===c.sht&&myAttr().sht>=Math.min(99,c.sht));S.up.sht=0;closeAll();lockerMenu();S.hc=5000;row(/^SHOT/).on();ok('the locker room sells the steps',S.up.sht===1&&S.hc<5000);closeAll();
 mySkater();row(/REBUILD/).on();rowsOf(top())[0].on();ok('rebuild opens the builder',/1 OF 3/.test(top().title)&&S.rebuilt===1);const hc=S.hc,ch0=JSON.stringify(S.mp);closeAll();ok('backing out changes nothing',JSON.stringify(S.mp)===ch0&&S.hc===hc);
 const sv=JSON.parse(JSON.stringify(S));save();S=newSave();loadSave();ok('it saves',S.mp&&S.mp.h===sv.mp.h&&mpOn());
 ok('Gas-N-Go nights are cheaper',(()=>{S.mp.org='gas';const a=price({cost:1000});S.mp.org='hill';return a<price({cost:1000})})());
 /* the coast */
 enterHub();ok('only the first crew to start',coastNext()===0&&coastN()===0);const play=(i,win,back)=>{closeAll();const q=CREWS[i],M=crewMen(q);startGame({mode:'s3',tier:TIERS.findIndex(t=>t.id===q.tier),mates:['june','ranger'],foes:M.slice(1),cap:M[0],bet:0,boost:-1,diff:1,crew:i,back});const G=GM,ids=G.P.map(p=>p.ch.id).concat((G.bench||[]).filter(Boolean).map(x=>(x.ch||{}).id));const y=G.P[G.you];G.score=win?[5,1]:[1,5];G.phase='over';G.over={win:win?0:1};const h0=S.hc;matchDone();return{ids,h:S.hc-h0,foe:G.P.filter(p=>p.team).map(p=>p.ch.id),ai:G.ai}};
 let g=play(0,false);ok('lose and they keep it',!coastS().h[0]);g=play(0,true);ok('win and it is yours, with the trick',coastS().h[0]===1&&coastS().eq==='zoom'&&g.h>200,g);ok('the crew turned up',g.foe[0]==='louie'&&g.foe.includes('erin')&&g.foe.includes('zeke'),g.foe);
 for(let i=1;i<7;i++){ok('crew '+(i+1)+' is next',coastNext()===i);play(i,true)}ok('all seven',coastN()===7&&coastS().mv.length===7&&lifeN('coast')===7&&TITLES.find(t=>t.id==='cst7').ok());
 coastS().last=0;coastS().ch=null;const bk=coastBack();ok('one of them comes back',!!bk&&coastS().h[bk.i]===1,bk);play(bk.i,true,1);ok('held: still yours, once a day',coastS().h[bk.i]===1&&bk.done===1&&lifeN('coastD')===1);coastS().last=0;coastS().ch=null;const b2=coastBack();play(b2.i,false,1);ok('lost: their flag, your trick',!coastS().h[b2.i]&&coastS().mv.length===7&&coastNext()===b2.i,[coastS(),b2]);
 /* doubled skaters */
 let dup=0;for(let i=0;i<40;i++){const L=shuffle(ROSTER().filter(c=>c.id!=='will'&&!GOALIES.includes(c.id))).map(c=>c.id);startGame({mode:'s3',tier:0,mates:L.slice(0,2),foes:L.slice(2,4),cap:L[4],bet:0,boost:-1});const G=GM,ids=G.P.map(p=>p.ch.id).concat(['spare'].flatMap(()=>(LASTCFG.spares||[]).filter(Boolean).map(x=>x.ch.id)));if(new Set(ids).size!==ids.length)dup++}ok('nobody is his own spare',!dup,dup);
 /* the tricks, one at a time */
 const T0=Math.random;for(const t of CTRICK){startGame({mode:'s3',tier:0,mates:['june','ranger'],bet:0,boost:-1});let n=0;while(GM.phase!=='live'&&n++<900)matchStep(DT);const G=GM,y=G.P[G.you],d=tdir(0),f=G.P.find(q=>q.team),pk=G.puck;for(const q of G.P)if(q!==y&&q!==f){q.x=-d*150;q.z=80}G.t=30;y.st='skate';y.x=0;y.z=0;f.x=d*18;f.z=0;f.st='skate';Object.assign(pk,{own:y,gown:null,x:6*d,z:0,vx:0,vz:0,y:0,hot:false});
  if(t.id==='zoom')f.x=-d*60;if(t.id==='fill')y.stam=10;if(t.id==='drain'){pk.own=f;f.x=d*40}if(t.id==='measure'){pk.own=f;f.x=-d*(BLX+20)}if(t.id==='blow')y.x=d*(GX-60);if(t.id==='told'){pk.own=null;pk.x=d*40;f.x=d*150}
  coastS().eq=t.id;y.crCd=0;G.crT=0;Math.random=()=>.1;crewStep(DT);Math.random=T0;const did={zoom:y.fx.turbo>0,fill:y.stam===100,drain:y.fx.giant>0,light:f.fx.frozen>0,measure:f.fx.frozen>0,blow:y.fx.cannon>0,told:pk.vx*d<-60}[t.id];ok(t.n+' goes off',did&&y.crCd>G.t)}
 /* messages */
 S.life.games=3;S.life.wins=2;S.msg=[];enterHub();ok('somebody texts',msgNew()===2);closeAll();msgMenu();const h1=S.hc;rowsOf(top())[1].on();ok('read once, paid once',msgNew()===1&&S.hc===h1+30,[msgNew(),S.hc-h1]);closeAll();
 /* skating: a held turn keeps its speed; a drive straightens the leg */
 startGame({mode:'fs',tier:0,bet:0,boost:-1});let n=0;while(GM.phase!=='live'&&n++<900)matchStep(DT);const y=GM.P[GM.you];let mx=1,mz=0;localInput=q=>{q.in.mx=mx;q.in.mz=mz;q.in.turbo=false};const go=(R,N)=>{y.vx=y.vz=0;y.st='skate';y.xo=0;for(let i=0;i<N;i++){const a=R?i*DT*R:0;mx=Math.cos(a);mz=Math.sin(a);y.stam=100;y.fat=0;y.x=y.z=0;matchStep(DT)}return hyp(y.vx,y.vz)};const st=go(0,170),tu=go(2,170);ok('crossovers hold your speed round a turn',tu>st*.96&&tu<st*1.08,[st,tu]);
 const P={};let lo=9,hi=0,zm=9;for(let a=0;a<6.28;a+=.1){strideLeg(P,1,a,1,.82,0,0);lo=Math.min(lo,P.rk);hi=Math.max(hi,P.rk);strideLeg(P,1,a,1,.82,1,1);zm=Math.min(zm,P.rhz)}ok('the drive leg goes nearly straight, the outside skate crosses over',lo<.45&&hi>1.5&&zm<-.5,[lo,hi,zm]);
 return out});
console.log(r.join('\n'));console.log(e.length||r.some(x=>x.startsWith('BAD'))?'FAIL '+e.join('|'):'PASS no errors');await b.close()})();
