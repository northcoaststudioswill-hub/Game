/* =====================================================================
   FIVE HOLE — odd jobs on the bank (v0.29). The people on the Shore
   need things done, a few of them a day: dig out Trish's path, find
   Ruby's coal and Gary's keys, carry Hank's firewood, fetch Desmond's
   laces from Edric, dance for Nexx's camera, knock Edric's cans off the
   fence. Each one pays HC and Respect; do the day's lot for a bonus.
   And there are snowballs. Anyone on the bank is fair game.
   ===================================================================== */
const JOBS=[
 {id:'shovel',who:'trish',n:'DIG OUT THE PATH',ask:'THE PATH GOT SNOWED IN AGAIN. KICK THROUGH THE DRIFTS FOR ME? SIX OF THEM.',thx:'LOOK AT THAT PATH. I COULD CRY. I WON\'T. I MIGHT.',hc:50,rep:10,k:'drift',need:6},
 {id:'coal',who:'ruby',n:'COAL FOR RUBY',ask:'RUBY NEEDS BUTTONS. THREE BITS OF COAL, SOMEWHERE ON THE BANK.',thx:'HE HAS BUTTONS NOW. HE IS VERY FORMAL.',hc:45,rep:10,k:'find',need:3,c:'#2a2834'},
 {id:'keys',who:'gary',n:'GARY\'S KEYS',ask:'DROPPED MY KEYS. VAN\'S STILL RUNNING. THAT IS NOT THE POINT.',thx:'MY KEYS. I WILL NOW NOT USE THEM.',hc:60,rep:10,k:'find',need:1,c:'#ffd94d'},
 {id:'wood',who:'hank',n:'FIREWOOD',ask:'BARREL\'S LOW. LOGS ARE STACKED BY YOUR CRIB. THREE. ONE AT A TIME, MY BACK SAYS.',thx:'THAT\'LL BURN TILL THE BOULDERS GET HERE.',hc:55,rep:12,k:'carry',need:3},
 {id:'laces',who:'desmond',n:'LACES',ask:'EDRIC HAS LACES. I HAVE FEET. PLEASE.',thx:'BOTH SKATES. BOTH FEET. WHICH ONE IS LEFT, AGAIN?',hc:40,rep:10,k:'fetch',need:1},
 {id:'film',who:'nexx',n:'CONTENT',ask:'STAND IN MY RING AND DANCE. OR FLEX. IT\'S FOR THE CONTENT.',thx:'POSTED. FOUR VIEWS. ONE IS MY MUM. LEGEND.',hc:50,rep:15,k:'film',need:1},
 {id:'cans',who:'edric',n:'TIN CANS',ask:'KIDS LEFT CANS ON THE FENCE. KNOCK THEM OFF WITH SNOWBALLS. ALL FIVE. IT IS ALLOWED.',thx:'VERY CLEAN THROWING. I WILL PUT THEM BACK UP. THAT IS MY JOB.',hc:50,rep:12,k:'cans',need:5}];
const JOBX={};for(const j of JOBS)JOBX[j.id]=j;
const JOBDAY=4,JOBBONUS=100;
/* the bank's fixtures for the jobs */
const DRIFTS=[[-160,146],[-100,146],[-40,146],[30,146],[95,146],[160,146]];
const WOODPILE=[-84,184],BARREL=[-22,172],FILMSPOT=[52,128],FENCE={x0:128,x1:176,z:236};
const FINDSPOTS=[[-205,128],[-196,236],[-62,122],[-74,232],[-14,222],[38,118],[58,234],[86,166],[176,226],[224,196],[-226,150],[18,162],[-56,166],[148,126],[100,232],[-180,120],[226,120],[-118,236]];
const BANKSAY={trish:['UP SINCE FOUR.','SNOW IS JUST WATER THAT GOT AMBITIOUS.'],ruby:['HIS NAME IS ALSO RUBY.','WE ARE BOTH RUBY. IT IS FINE.'],gary:['THE VAN IS RUNNING. THE VAN IS ALWAYS RUNNING.','I HAVE A GOOD FEELING ABOUT TODAY. I HAD ONE YESTERDAY TOO.'],
 desmond:['WHICH ONE IS THE LEFT SKATE.','I HAVE BEEN LACING UP SINCE TUESDAY.'],nexx:['STAY THERE. NO, THERE.','THIS IS GOING VIRAL. IN MY HOUSE.'],hank:['THE BOULDERS ARE MOVING.'],edric:['I AM THE CLERK.']};
const HITSAY={trish:['HEY! I AM WORKING!','RUDE. ACCURATE, BUT RUDE.'],ruby:['NOT THE SNOWMAN!','RUBY SAW THAT.'],gary:['NOT THE VAN! ...OK, ME. FINE.','I FELT THAT IN MY KEYS.'],desmond:['MY LACES!','I WAS ALMOST DONE!'],nexx:['DID YOU GET THAT? AGAIN!','CONTENT!'],hank:['I HAVE BEEN HIT BY WORSE. BY A BOULDER.'],edric:['THAT IS NOT FOR SALE.']};
const BJ={sb:[],puff:[],flt:[],cans:[],cd:0,film:0,ok:0};

function jobsToday(){const k=dayKey();shoreSave();let J=S.jobs;
 if(!J||J.k!==k){const ids=JOBS.map(j=>j.id),h=hashS('jobs'+k),pick=[];let s=h;while(pick.length<JOBDAY&&ids.length){s=Math.imul(s^(s>>>13),2654435761)>>>0;pick.push(ids.splice(s%ids.length,1)[0])}
  const sp=FINDSPOTS.slice(),pl=[];s=h^0x5bd1e995;for(let i=0;i<4&&sp.length;i++){s=Math.imul(s^(s>>>15),2246822519)>>>0;pl.push(sp.splice(s%sp.length,1)[0])}
  J=S.jobs={k,on:pick,st:{},pr:{},got:[],coal:pl.slice(0,3),keys:pl[3],hold:0,lace:0,bonus:0};save()}
 return J}
const jobOn=id=>{const J=jobsToday();return J.on.includes(id)&&J.st[id]===1};
const jobState=id=>{const J=jobsToday();return J.on.includes(id)?(J.st[id]||0):-1};
function jobFor(who){const J=jobsToday();for(const id of J.on)if(JOBX[id].who===who)return JOBX[id];return null}
function jobProg(id,n){const J=jobsToday();if(J.st[id]!==1)return;J.pr[id]=Math.min(JOBX[id].need,(J.pr[id]||0)+(n||1));save()}
function jobReady(id){const J=jobsToday();return J.st[id]===1&&(J.pr[id]||0)>=JOBX[id].need}
function jobPay(j){const J=jobsToday();J.st[j.id]=2;S.hc+=j.hc;S.rep+=j.rep;life('jobs');sfx('buy');setTimeout(giftCheck,0);toast(j.n+' · +'+j.hc+' HC · +'+j.rep+' RESPECT','#58d078');
 const B=BANK.find(b=>b.id===j.who);if(B){const q=bankPos(B);flt(j.thx,q.x,24,q.z,'#58d078')}
 if(!J.bonus&&J.on.every(id=>J.st[id]===2)){J.bonus=1;S.hc+=JOBBONUS;S.rep+=20;life('jobdays');toast('THE WHOLE BANK THANKS YOU · +'+JOBBONUS+' HC','#ffd94d')}
 save();refreshMe()}
/* talking: take the job, hand it in, or just chat */
function jobLine(who){const j=jobFor(who),st=j?jobState(j.id):-1,c=CHX[who],name=c?c.n:'';
 if(j&&st===0)return{s:j.ask,b:'TAKE IT',j};if(j&&st===1)return jobReady(j.id)?{s:'YOU DID IT?',b:'HAND IT IN',j}:{s:j.n+': '+jobLeft(j),b:'',j};if(j&&st===2)return{s:j.thx,b:''};
 const L=BANKSAY[who]||[''];return{s:L[(Math.floor(time/6)+name.length)%L.length],b:''}}
function jobLeft(j){const J=jobsToday(),n=J.pr[j.id]||0;if(j.k==='fetch')return J.lace?'BRING THE LACES BACK.':'EDRIC HAS THEM, AT THE CORNER STORE.';if(j.k==='film')return'THE RING BY THE BOARDS. DANCE OR FLEX IN IT.';
 if(j.k==='carry')return n+' OF '+j.need+' LOGS'+(J.hold?' · TO THE BARREL':' · THE STACK BY YOUR CRIB');return n+' OF '+j.need}
function jobTalk(who){const L=jobLine(who);if(!L.j||!L.b)return;const J=jobsToday();
 if(L.b==='TAKE IT'){J.st[L.j.id]=1;J.pr[L.j.id]=0;save();sfx('ok');toast('JOB: '+L.j.n,'#7de3ff')}else if(L.b==='HAND IT IN'){if(L.j.k==='fetch')J.lace=0;jobPay(L.j)}}
/* the corner store and the bench take their jobs as menu rows */
function jobRows(who){const R=[];const j=jobFor(who),J=jobsToday();
 if(j){const st=jobState(j.id);if(st===0)R.push({t:'ODD JOB: '+j.n,r:j.hc+' HC',rc:'#58d078',d:j.ask,on:()=>{jobTalk(who)}});
  else if(st===1)R.push(jobReady(j.id)?{t:'HAND IN: '+j.n,r:'+'+j.hc+' HC',rc:'#58d078',on:()=>{jobTalk(who)}}:{t:j.n,r:jobLeft(j),dis:1,why:'',d:j.ask});else R.push({t:j.n+' · DONE',dis:1,why:'',d:j.thx})}
 if(who==='edric'&&jobOn('laces')&&!J.lace&&!jobReady('laces'))R.push({t:'LACES FOR DESMOND',r:'FREE',rc:'#58d078',d:'EDRIC: HE ASKS EVERY WEEK. HERE.',on:()=>{J.lace=1;jobProg('laces');sfx('ok');toast('GOT THE LACES · BACK TO DESMOND','#7de3ff')}});
 if(R.length)R.unshift({sep:1,t:'ODD JOBS'});return R}

/* ---------------- step ---------------- */
function bankInit(){if(BJ.ok)return;BJ.ok=1;SHOREOB.push([FENCE.x0-2,FENCE.z-2,FENCE.x1+2,FENCE.z+2],[WOODPILE[0]-5,WOODPILE[1]-7,WOODPILE[0]+5,WOODPILE[1]+7]);
 for(let i=0;i<5;i++)BJ.cans.push({x:FENCE.x0+5+i*9,z:FENCE.z,up:1,y:7.5,vy:0,vx:0,ry:0,t:0})}
function flt(s,x,y,z,c){BJ.flt.push({s,x,y,z,c:c||'#ffd94d',t:0});if(BJ.flt.length>4)BJ.flt.shift()}
function bankStep(dt,y){bankInit();const J=jobsToday();BJ.cd-=dt;bankStep2(dt,y);
 for(const f of BJ.flt)f.t+=dt;BJ.flt=BJ.flt.filter(f=>f.t<2.6);
 if(!MENUS.length&&!HUBN&&!FSH.on&&SHORE.near&&IN.pr.a)jobTalk(SHORE.near.id);
 /* snowballs: SHOOT on the snow */
 if(!MENUS.length&&y.land&&!SHORE.inCrib&&IN.pr.b&&BJ.cd<=0&&!HUBN&&!FSH.on)throwSnow(y);
 for(const b of BJ.sb){b.t+=dt;b.vy-=90*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
  if(b.foe){if(hyp(b.x-y.x,b.z-y.z)<4.2&&b.y<15&&y.land){b.dead=1;if(SBF.on)sfHitMe(y,b)}}
  else for(const c of BJ.cans)if(c.up&&hyp(b.x-c.x,b.z-c.z)<3.4&&b.y>5&&b.y<11){c.up=0;c.t=0;c.vy=24;c.vx=b.vx*.25;c.vz=b.vz*.25;b.dead=1;flt('CLANK!',c.x,14,c.z,'#e8e4f5');sfx2('post');if(jobOn('cans'))jobProg('cans')}
  if(!b.dead&&!b.foe)for(const B of BANK){const q=bankPos(B);if(hyp(b.x-q.x,b.z-q.z)<4.5&&b.y<15){b.dead=1;sfx2('board');life('snowhits');
   if(SBF.on&&SBF.who===B.id){SBF.me++;flt('GOT '+(CHX[B.id]?CHX[B.id].n:''),q.x,24,q.z,'#58d078');break}
   const L=HITSAY[B.id]||['HEY!'];BJ.lh=BJ.lh||{};const again=time-(BJ.lh[B.id]||-99)<6;BJ.lh[B.id]=time;
   if(again&&!SBF.on&&!FSH.on&&SFIGHT.includes(B.id))sfStart(B);else flt(again&&SFNO[B.id]?SFNO[B.id]:L[(Math.random()*L.length)|0],q.x,24,q.z,'#a8c8ff');break}}
  if(!b.dead&&(b.y<=0||b.t>2)){b.dead=1}
  if(b.dead)for(let i=0;i<5;i++)BJ.puff.push({x:b.x,y:Math.max(1,b.y),z:b.z,vx:rnd(-14,14),vy:rnd(6,18),vz:rnd(-14,14),t:0})}
 BJ.sb=BJ.sb.filter(b=>!b.dead);
 for(const p of BJ.puff){p.t+=dt;p.vy-=40*dt;p.x+=p.vx*dt;p.y=Math.max(.5,p.y+p.vy*dt);p.z+=p.vz*dt}BJ.puff=BJ.puff.filter(p=>p.t<.6);
 for(const c of BJ.cans)if(!c.up){c.t+=dt;if(c.y>.8||c.vy>0){c.vy-=80*dt;c.y=Math.max(.8,c.y+c.vy*dt);c.x+=c.vx*dt;c.z+=c.vz*dt;c.ry+=dt*9}
  if(c.t>9&&!(jobOn('cans'))){c.up=1;c.y=7.5;c.x=FENCE.x0+5+BJ.cans.indexOf(c)*9;c.z=FENCE.z;c.ry=0}}
 if(!y.land)return;
 /* the jobs that happen where you walk */
 if(jobOn('shovel')){J.dr=J.dr||[];for(let i=0;i<DRIFTS.length;i++){if(J.dr.includes(i))continue;const d=DRIFTS[i];if(hyp(y.x-d[0],y.z-d[1])<8){J.dr.push(i);jobProg('shovel');flt('DUG OUT',d[0],12,d[1],'#e8f0fb');sfx2('stop');for(let k=0;k<12;k++)BJ.puff.push({x:d[0]+rnd(-4,4),y:3,z:d[1]+rnd(-4,4),vx:rnd(-30,30),vy:rnd(12,30),vz:rnd(-30,30),t:0})}}}
 if(jobOn('coal')){J.cg=J.cg||[];J.coal.forEach((c,i)=>{if(!J.cg.includes(i)&&hyp(y.x-c[0],y.z-c[1])<6){J.cg.push(i);jobProg('coal');flt('COAL',c[0],10,c[1],'#e8e4f5');sfx('ok')}})}
 if(jobOn('keys')&&!(J.pr.keys>0)&&hyp(y.x-J.keys[0],y.z-J.keys[1])<6){jobProg('keys');flt('KEYS!',J.keys[0],10,J.keys[1],'#ffd94d');sfx('ok')}
 if(jobOn('wood')&&!jobReady('wood')){if(!J.hold&&hyp(y.x-WOODPILE[0],y.z-WOODPILE[1])<12){J.hold=1;sfx2('stop');flt('A LOG',WOODPILE[0],16,WOODPILE[1],'#e8c070')}
  else if(J.hold&&hyp(y.x-BARREL[0],y.z-BARREL[1])<13){J.hold=0;jobProg('wood');flt('IN IT GOES',BARREL[0],20,BARREL[1],'#ff9040');sfx2('board')}}
 if(jobOn('film')&&!jobReady('film')){if(y.st==='emote'&&(y.em==='dance'||y.em==='flex')&&hyp(y.x-FILMSPOT[0],y.z-FILMSPOT[1])<9){BJ.film+=dt;if(BJ.film>1.6){BJ.film=0;jobProg('film');flt('GOT IT!',FILMSPOT[0],20,FILMSPOT[1],'#ff6ad5');sfx('ok')}}else BJ.film=0}}
function throwSnow(y){BJ.cd=.42;let a=y.yaw,best=null,bs=.55;const tg=[];for(const c of BJ.cans)if(c.up)tg.push([c.x,c.z,8.5]);for(const B of BANK){const q=bankPos(B);tg.push([q.x,q.z,10])}
 for(const t of tg){const dx=t[0]-y.x,dz=t[1]-y.z,d=hyp(dx,dz);if(d<4||d>110)continue;const da=Math.abs(wrapA(Math.atan2(dx,dz)-y.yaw));if(da<bs){bs=da;best=[t,d]}}
 const sp=110;let vy=20,h0=9;if(best){a=Math.atan2(best[0][0]-y.x,best[0][1]-y.z);const tt=best[1]/sp;vy=(best[0][2]-h0+.5*90*tt*tt)/tt}
 y.yaw=a;y.vx*=.4;y.vz*=.4;emote(y,'throw');BJ.sb.push({x:y.x+Math.sin(a)*3,y:h0,z:y.z+Math.cos(a)*3,vx:Math.sin(a)*sp,vy,vz:Math.cos(a)*sp,t:0});life('snowballs');sfx2('poke')}

/* ---------------- draw ---------------- */
function drawBank(inC){bankInit();drawBank2(inC);if(inC)return;const J=jobsToday(),W=[.93,.96,1.02];
 /* the fence and its cans, the woodpile */
 for(let x=FENCE.x0;x<=FENCE.x1;x+=9){mPush();mT(x,3,FENCE.z);mS(1,6,1);draw(MESH.cube,{c:hex('#6a4a38')});mPop()}
 mPush();mT((FENCE.x0+FENCE.x1)/2,5.6,FENCE.z);mS(FENCE.x1-FENCE.x0,.8,1.4);draw(MESH.cube,{c:hex('#8a6448')});mPop();
 for(const c of BJ.cans){mPush();mT(c.x,c.y,c.z);if(!c.up){mRY(c.ry);mRX(1.5708)}mS(1.3,1.6,1.3);draw(MESH.cyl,{c:hex(c.up?'#c8c8d0':'#a8a8b0')});mPop()}
 for(let r=0;r<3;r++)for(let i=0;i<3-r;i++){mPush();mT(WOODPILE[0],1.4+r*2.6,WOODPILE[1]-5+i*3.4+r*1.7);mRX(0);mRZ(1.5708);mS(1.3,8,1.3);draw(MESH.cyl,{c:hex(i%2?'#7a5038':'#5a3c2c')});mPop()}
 /* the jobs you've taken: drifts, coal, keys, the film ring */
 if(jobOn('shovel'))DRIFTS.forEach((d,i)=>{if((J.dr||[]).includes(i))return;mPush();mT(d[0],0,d[1]);mS(7,3.2,5);draw(MESH.sph,{c:W});mPop();sprite(d[0],7,d[1],4,[1,1,1],.4+.3*Math.sin(time*4+i),true)});
 if(jobOn('coal'))J.coal.forEach((c,i)=>{if((J.cg||[]).includes(i))return;mPush();mT(c[0],.8,c[1]);mS(1.3,1.1,1.3);draw(MESH.sph,{c:hex('#2a2834')});mPop();sprite(c[0],4,c[1],5,[1,.9,.5],.35+.35*Math.sin(time*5+i),true)});
 if(jobOn('keys')&&!(J.pr.keys>0)){const k=J.keys;mPush();mT(k[0],.6,k[1]);mRY(time);mS(1.6,.3,.8);draw(MESH.cube,{c:hex('#ffd94d')});mPop();sprite(k[0],4,k[1],6,[1,.9,.4],.4+.4*Math.sin(time*6),true)}
 if(jobOn('film')&&!jobReady('film')){mPush();mT(FILMSPOT[0],.35,FILMSPOT[1]);mS(9,1,9);draw(MESH.ring,{c:hex('#ff6ad5'),unlit:true});mPop()}
 if(jobOn('wood')&&!jobReady('wood')){const y=GM.P[0];if(J.hold){mPush();mT(y.x,17,y.z);mRY(y.yaw);mRZ(1.5708);mS(1.3,8,1.3);draw(MESH.cyl,{c:hex('#7a5038')});mPop()}else sprite(WOODPILE[0],10,WOODPILE[1],10,[1,.85,.5],.25+.2*Math.sin(time*4),true)}
 /* snowballs and their puffs */
 for(const b of BJ.sb){mPush();mT(b.x,b.y,b.z);mS(1.1,1.1,1.1);draw(MESH.sph,{c:W});mPop()}
 for(const p of BJ.puff)sprite(p.x,p.y,p.z,2.4*(1-p.t/.6)+.6,[1,1,1],.7*(1-p.t/.6))}
function drawBankHud(y){drawBankHud2(y);if(SHORE.inCrib)return;const J=jobsToday();
 for(const f of BJ.flt){const a=f.t<2.2?1:(2.6-f.t)/.4;hx.globalAlpha=Math.max(0,a);tag(f.s,f.x,f.y+f.t*4,f.z,f.c,1);hx.globalAlpha=1}
 /* who has a job for you: a ! over them (a ? when it's ready to hand in) */
 for(const B of BANK){const j=jobFor(B.id);if(!j)continue;const st=jobState(j.id),q=bankPos(B);if(st===0)tag('!',q.x,30,q.z,'#ffd94d',2);else if(st===1&&jobReady(j.id))tag('?',q.x,30,q.z,'#58d078',2)}
 /* the job list, under TODAY */
 const act=J.on.filter(id=>J.st[id]===1),done=J.on.filter(id=>J.st[id]===2).length;if(!y.land&&!act.length)return;
 const x=7,y0=48,pw=Math.min(Math.min(VW*.6,260),Math.max(tw('ODD JOBS 0/0 · ALL DONE',1),...act.map(id=>{const j=JOBX[id];return tw('· '+j.n+'  '+(jobReady(id)?'BACK TO '+(CHX[j.who]?CHX[j.who].n:''):jobLeft(j)),1)})))+8;panel(x-3,y0-3,pw,13+act.length*10,'rgba(12,8,20,.72)','#3a2a68');text('ODD JOBS '+done+'/'+J.on.length+(J.bonus?' · ALL DONE':''),x,y0,1,'#ffd94d');
 act.forEach((id,i)=>{const j=JOBX[id];fitText((jobReady(id)?'✓ ':'· ')+j.n+'  '+(jobReady(id)?'BACK TO '+(CHX[j.who]?CHX[j.who].n:''):jobLeft(j)),x,y0+10+i*10,1,Math.min(VW*.6,260),jobReady(id)?'#58d078':'#e8e4f5')})}

/* =====================================================================
   v0.30 — snowball fights, ice fishing, the bank's gifts.
   Hit somebody on the bank twice and they throw back: a 25-second fight,
   most hits wins. Out west there's a patch of open ice and a hole in it:
   sit, wait for the bite, reel in on the ring. And the bank remembers
   who helped: gifts turn up at your crib.
   ===================================================================== */
const SFIGHT=['trish','ruby','gary','desmond','nexx'];
const SFNO={hank:'I DON\'T THROW. I HAVE THROWN. IT WAS A WHOLE THING.',edric:'I AM AT WORK.'};
const SFWIN={trish:'FINE. YOU\'RE QUICK. I\'M TIRED. SINCE FOUR.',ruby:'RUBY SAYS GOOD GAME. RUBY IS A SNOWMAN.',gary:'I LET YOU WIN. I DIDN\'T. I WANTED TO SAY IT.',desmond:'I COULD NOT FEEL MY HANDS. OR MY FEET. BIG DAY.',nexx:'THAT\'S A W FOR YOU AND CONTENT FOR ME.'};
const SFLOSE={trish:'SHOVELS UP, LOSER. JOKING. MOSTLY.',ruby:'RUBY AND RUBY WIN. TWO RUBIES.',gary:'THE VAN IS PROUD OF ME.',desmond:'I WON? I WON. WHICH HAND DID I THROW WITH?',nexx:'CLIPPED IT. YOU LOOK HORRIBLE. LOVE IT.'};
const FISHAT=[-212,212],FISHSEAT=[-212,201];
const FISH=[
 {id:'perch',n:'PERCH',w:30,hc:10,hard:1,d:'A PERCH. PERCHED, NOW, IN YOUR BUCKET.'},
 {id:'pike',n:'PIKE',w:16,hc:16,hard:2,d:'ALL TEETH, NO MANNERS.'},
 {id:'walleye',n:'WALLEYE',w:14,hc:18,hard:2,d:'IT IS LOOKING AT YOU FUNNY. IT LOOKS AT EVERYONE FUNNY.'},
 {id:'burbot',n:'BURBOT',w:9,hc:22,hard:2,d:'THE UGLIEST FISH IN THE POND. HANK\'S FAVOURITE. HE WILL NOT SAY WHY.'},
 {id:'trout',n:'LAKE TROUT',w:7,hc:28,hard:3,d:'A BIG ONE. GARY WILL SAY HE CAUGHT A BIGGER ONE. HE DID NOT.'},
 {id:'mitten',n:'A MITTEN',w:9,hc:2,hard:1,d:'SOMEBODY\'S. NOT YOURS. STILL WARM, SOMEHOW.'},
 {id:'puck',n:'A PUCK FROM 1987',w:6,hc:6,hard:1,d:'IT HAS SEEN THINGS. MOSTLY THE BOTTOM OF THE POND.'},
 {id:'whistle',n:'MERV\'S WHISTLE',w:3,hc:40,hard:2,d:'HE WILL WANT THAT BACK. HE HAS NOT NOTICED.'},
 {id:'gperch',n:'THE GOLDEN PERCH',w:1.2,hc:150,hard:3,d:'PAPPY SAYS IT IS A MYTH. PAPPY IS WRONG. EDRIC WANTS IT. YOU KEEP IT.'}];
const FISHX={};for(const f of FISH)FISHX[f.id]=f;
const FISHDAY=6; /* Edric pays full price for this many a day; after that his freezer is full */
const GIFTS=[
 {id:'g_snowjr',n:'RUBY JR.',d:'Ruby made a smaller Ruby, for your porch. Do 3 odd jobs.',k:'jobs',t:3},
 {id:'g_card',n:'THE THANK-YOU CARD',d:'Signed by the whole bank. Gary signed it twice. Finish a whole day of jobs.',k:'jobdays',t:1},
 {id:'g_stool',n:'HANK\'S OTHER STOOL',d:'For the crib. He has a third one. Do 10 odd jobs.',k:'jobs',t:10},
 {id:'g_perch',n:'THE GOLDEN PERCH, MOUNTED',d:'Over the tube. Catch the Golden Perch.',k:'gperch',t:1},
 {id:'g_mitt',n:'THE FIGHTING MITTEN',d:'Frozen solid, on a nail by the door. Win 3 snowball fights.',k:'sfwins',t:3}];
const giftHas=id=>!!(S.crib&&S.crib.gifts&&S.crib.gifts.includes(id));
function giftCheck(){shoreSave();if(!S.crib.gifts)S.crib.gifts=[];for(const g of GIFTS)if(!giftHas(g.id)&&(S.life[g.k]||0)>=g.t){S.crib.gifts.push(g.id);toast('GIFT AT YOUR CRIB: '+g.n,'#f078a8');sfx('rank')}
 for(const a of checkAch())toast('TROPHY: '+a.n+' · +'+a.hc+' HC','#58d078');save()}
const SBF={on:0},FSH={on:0};

/* ---------------- the snowball fight ---------------- */
function sfStart(B){SBF.on=1;SBF.who=B.id;SBF.t=0;SBF.me=0;SBF.them=0;SBF.nx=1.2;SBF.B=B;if(B.walk){const q=bankPos(B);SBF.pos=[q.x,q.z]}else SBF.pos=[B.x,B.z];
 const c=CHX[B.id];toast('SNOWBALL FIGHT! '+(c?c.n:''),'#a8c8ff');flt('OH, IT\'S ON.',SBF.pos[0],24,SBF.pos[1],'#a8c8ff');sfx('whistle')}
function sfEnd(y){const w=SBF.me>SBF.them,B=SBF.B,c=CHX[SBF.who];SBF.on=0;const J=jobsToday();J.sf=J.sf||[];
 flt((w?SFWIN:SFLOSE)[SBF.who]||'',SBF.pos[0],24,SBF.pos[1],w?'#58d078':'#e84a5f');
 if(w){life('sfwins');if(!J.sf.includes(SBF.who)){J.sf.push(SBF.who);S.hc+=30;S.rep+=8;toast('YOU WIN THE FIGHT '+SBF.me+'-'+SBF.them+' · +30 HC','#58d078')}else toast('YOU WIN '+SBF.me+'-'+SBF.them+' · '+(c?c.n:'')+' ALREADY PAID UP TODAY','#a8a0c0');sfx('buy')}
 else toast((SBF.me===SBF.them?'A DRAW ':'YOU LOSE ')+SBF.me+'-'+SBF.them,'#e84a5f');save();giftCheck()}
function sfStep(dt,y){if(!SBF.on)return;SBF.t+=dt;SBF.nx-=dt;const P=SBF.pos;
 if(SBF.t>25||!y.land||SHORE.inCrib||hyp(y.x-P[0],y.z-P[1])>170){sfEnd(y);return}
 if(SBF.nx<=0){SBF.nx=rnd(1.1,1.9);const d=hyp(y.x-P[0],y.z-P[1]),sp=95,tt=d/sp,tx=y.x+y.vx*tt*.7+rnd(-4,4),tz=y.z+y.vz*tt*.7+rnd(-4,4),dx=tx-P[0],dz=tz-P[1],l=hyp(dx,dz)||1,t2=l/sp,vy=(8-12+.5*90*t2*t2)/t2;
  BJ.sb.push({x:P[0]+dx/l*3,y:12,z:P[1]+dz/l*3,vx:dx/l*sp,vy,vz:dz/l*sp,t:0,foe:1})}}
function sfHitMe(y,b){SBF.them++;BJ.splat=1;y.vx+=b.vx*.25;y.vz+=b.vz*.25;flt('OOF',y.x,22,y.z,'#ffffff');sfx2('hit')}

/* ---------------- ice fishing ---------------- */
function fishStart(){const y=GM.P[0];if(FSH.on)return;y.x=FISHSEAT[0];y.z=FISHSEAT[1];y.vx=y.vz=0;y.yaw=0;GM.cam.yaw=0;emote(y,'sit');FSH.on=1;FSH.ph='wait';FSH.t=0;FSH.nx=rnd(2,5);FSH.f=null;sfx('ok')}
function fishStop(s){FSH.on=0;if(s)toast(s,'#a8a0c0');const y=GM.P[0];if(y.st==='emote'){y.st='skate';y.t=0}}
function fishPick(){let tot=0;for(const f of FISH)tot+=f.w;let r=Math.random()*tot;for(const f of FISH){r-=f.w;if(r<=0)return f}return FISH[0]}
function fishStep(dt,y){if(!FSH.on)return;FSH.t+=dt;
 if(MENUS.length)return;if(hyp(y.in.mx,y.in.mz)>.4||IN.pr.back||hyp(y.x-FISHSEAT[0],y.z-FISHSEAT[1])>6){fishStop('REELED IN. THE HOLE WILL BE HERE.');return}
 if(y.st!=='emote'){y.st='emote';y.em='sit';y.t=0;y.seat=0}
 const pr=IN.pr.a||IN.pr.b;
 if(FSH.ph==='wait'){if(pr){FSH.ph='early';FSH.t=0;flt('TOO EARLY. SHH.',FISHAT[0],10,FISHAT[1],'#a8a0c0')}else if(FSH.t>FSH.nx){FSH.ph='bite';FSH.t=0;FSH.f=fishPick();sfx('tick')}}
 else if(FSH.ph==='early'){if(FSH.t>1.4){FSH.ph='wait';FSH.t=0;FSH.nx=rnd(2.5,5.5)}}
 else if(FSH.ph==='bite'){if(pr){FSH.ph='reel';FSH.t=0;FSH.hit=0;FSH.miss=0;FSH.rt=0;FSH.rl=fishRing(FSH.f)}else if(FSH.t>.85){fishLost('IT TOOK THE BAIT. AND LEFT.')}}
 else if(FSH.ph==='reel'){FSH.rt+=dt;const u=FSH.rt/FSH.rl;
  if(pr){if(u>.72&&u<1.06){FSH.hit++;sfx('ok');FSH.rt=0;FSH.rl=fishRing(FSH.f);if(FSH.hit>=FSH.f.hard)fishGot(y)}else{FSH.miss++;sfx2('tick');FSH.rt=0;FSH.rl=fishRing(FSH.f);if(FSH.miss>=2)fishLost('THE LINE WENT SLACK.')}}
  else if(u>1.12){FSH.miss++;FSH.rt=0;FSH.rl=fishRing(FSH.f);if(FSH.miss>=2)fishLost('IT GOT AWAY. IT WAS HUGE. PROBABLY.')}}
 else if(FSH.ph==='got'||FSH.ph==='lost'){if(FSH.t>1.6){FSH.ph='wait';FSH.t=0;FSH.nx=rnd(2.5,6)}}}
const fishRing=f=>({1:1.1,2:.9,3:.72})[f.hard]*rnd(.92,1.08);
function fishLost(s){FSH.ph='lost';FSH.t=0;flt(s,FISHAT[0],12,FISHAT[1],'#a8a0c0')}
function fishGot(y){const f=FSH.f;FSH.ph='got';FSH.t=0;shoreSave();const k=dayKey();if(!S.fish||typeof S.fish!=='object')S.fish={c:{},k:0,n:0};if(S.fish.k!==k){S.fish.k=k;S.fish.n=0}
 const first=!S.fish.c[f.id];S.fish.c[f.id]=(S.fish.c[f.id]||0)+1;S.fish.n++;const pay=S.fish.n<=FISHDAY?f.hc:1;S.hc+=pay;life('fish');if(f.id==='gperch')life('gperch');
 flt(f.n+'!',FISHAT[0],14,FISHAT[1],f.id==='gperch'?'#ffd94d':'#7de3ff');toast((first?'NEW! ':'')+f.n+' · +'+pay+' HC'+(pay===1?' (EDRIC\'S FREEZER IS FULL)':''),first?'#ffd94d':'#58d078');sfx(f.id==='gperch'?'rank':'buy');save();refreshMe();giftCheck()}
function bucketMenu(){shoreSave();const c=(S.fish&&S.fish.c)||{},n=FISH.filter(f=>c[f.id]).length;
 openMenu({title:'THE BUCKET',sub:n+' OF '+FISH.length+' FOUND · EDRIC BUYS '+FISHDAY+' A DAY',rows:[{t:'FISH',col:'#58d078',d:'Sit by the hole. When it bites (!), press PASS. Then press again each time the ring closes on the line.',on:()=>{closeAll();fishStart()}}].concat(FISH.map(f=>c[f.id]?{t:f.n,r:'x'+c[f.id]+' · '+f.hc+' HC',rc:'#7de3ff',d:f.d}:{t:'? ? ?',r:'NOT YET',rc:'#8d84a8',dis:1,why:'',d:'Something is down there.'}))})}

/* ---------------- step, draw ---------------- */
function bankStep2(dt,y){sfStep(dt,y);fishStep(dt,y);mrcStep(dt);mortStep(dt);if(BJ.splat>0)BJ.splat=Math.max(0,BJ.splat-dt*1.4)}
function drawBank2(inC){if(inC){drawGifts(1);return}drawGifts(0);drawHill();
 /* the open ice out west, the hole, the stool, the bucket */
 mPush();mT(FISHAT[0],.25,FISHAT[1]);mS(16,1,13);draw(MESH.disc,{c:[.62,.8,.95]});mPop();mPush();mT(FISHAT[0],.32,FISHAT[1]);mS(3.4,1,3.4);draw(MESH.disc,{c:[.05,.08,.16],unlit:true});mPop();
 mPush();mT(FISHSEAT[0],1.6,FISHSEAT[1]-2);mS(3.4,3.2,3.4);draw(MESH.cyl,{c:hex('#7a5038')});mPop();mPush();mT(FISHSEAT[0]+6,1.4,FISHSEAT[1]+1);mS(2,2.8,2);draw(MESH.cyl,{c:hex('#5a8ac8')});mPop();
 if(FSH.on){const bob=FSH.ph==='bite'?Math.abs(Math.sin(time*30))*1.2:FSH.ph==='reel'?.6:Math.sin(time*2)*.25;mPush();mT(FISHAT[0],.9+bob,FISHAT[1]-.8);mS(.8,.8,.8);draw(MESH.sph,{c:hex('#e84a5f')});mPop()}}
function drawGifts(inC){const B=CRIBB;
 if(!inC&&giftHas('g_snowjr')){const x=-150,z=160;mPush();mT(x,2.4,z);mS(3,2.6,3);draw(MESH.sph,{c:[.93,.96,1.02]});mPop();mPush();mT(x,5.9,z);mS(2.1,2,2.1);draw(MESH.sph,{c:[.93,.96,1.02]});mPop();mPush();mT(x,7.9,z-1.6);mRX(1.5708);mS(.3,1.4,.3);draw(MESH.cone,{c:hex('#e88020')});mPop()}
 if(!inC)return;
 if(giftHas('g_card')){mPush();mT(B.x0+1,13,186);mS(.3,4,3);draw(MESH.cube,{c:hex('#ffd94d')});mPop()}
 if(giftHas('g_stool')){mPush();mT(-142,1.6,190);mS(2.6,3.2,2.6);draw(MESH.cyl,{c:hex('#7a5038')});mPop()}
 if(giftHas('g_perch')){mPush();mT(-108,17,B.z1-1);mS(5,4,.5);draw(MESH.cube,{c:hex('#5a3c2c')});mPop();mPush();mT(-108,17,B.z1-1.5);mS(3.6,1.4,.6);draw(MESH.sph,{c:hex('#ffd94d')});mPop();sprite(-108,17,B.z1-2.5,8,[1,.85,.3],.35,true)}
 if(giftHas('g_mitt')){mPush();mT(-124,10,B.z0+1.2);mS(1.6,2.2,.6);draw(MESH.cube,{c:hex('#c83030')});mPop()}}
function drawBankHud2(y){if(BJ.splat>0){hx.globalAlpha=BJ.splat*.7;hx.fillStyle='#f4f8ff';for(let i=0;i<7;i++){const a=i*2.4,r=VH*(.12+.05*(i%3));hx.beginPath();hx.arc(VW/2+Math.cos(a)*VW*.3,VH/2+Math.sin(a)*VH*.28,r,0,6.3);hx.fill()}hx.globalAlpha=1}
 if(SBF.on){const c=CHX[SBF.who],s='SNOWBALL FIGHT · YOU '+SBF.me+' - '+SBF.them+' '+(c?c.n:'')+' · '+Math.max(0,Math.ceil(25-SBF.t)),w=Math.min(VW-20,tw(s,1)+16);panel((VW-w)/2,30,w,14,'rgba(12,8,20,.85)','#a8c8ff');ctext(s,33,1,'#fff')}
 if(FSH.on){const cy=VH*.62,cx=VW/2;
  if(FSH.ph==='wait'||FSH.ph==='early')ctext(FSH.ph==='early'?'SHH. WAIT FOR IT.':'WAITING FOR A BITE...',cy,2,'#a8c8ff');
  else if(FSH.ph==='bite')ctext('!  BITE  !  '+(IN.touch?'TAP REEL':KP('PRESS K','PRESS A')),cy,3,Math.sin(time*30)>0?'#ffd94d':'#ffffff');
  else if(FSH.ph==='reel'){const u=Math.min(1.12,FSH.rt/FSH.rl),R0=34,r=R0*(1.9-u*.9);hx.lineWidth=3;hx.strokeStyle='#7de3ff';hx.beginPath();hx.arc(cx,cy,R0,0,6.3);hx.stroke();hx.strokeStyle=u>.72&&u<1.06?'#58d078':'#ffd94d';hx.beginPath();hx.arc(cx,cy,r,0,6.3);hx.stroke();
   ctext('REEL '+FSH.hit+'/'+FSH.f.hard,cy-6,2,'#fff');ctext('ON THE RING',cy+8,1,'#a8c8ff')}
  else if(FSH.ph==='got')ctext(FSH.f.n,cy,3,'#58d078');
  hit(0,VH*.3,VW,VH*.55,()=>{TS.latch.a=true});ctext(IN.touch?'MOVE TO GET UP':KP('MOVE TO GET UP · K TO REEL','LEFT STICK TO GET UP · A TO REEL'),VH-22,1,'#e8e4f5')}}

/* ---------------- v0.46 THE HILL: Derek's sled run, east of the store ----------------
   One sled. You ride from the top, steer with the stick, catch air off the two bumps,
   and coast out onto the bank. How far down you get is the score. Gary's van is at the bottom. */
const HILL={x:210,z0:192,z1:300,w:15,h:44};
let SLEDG=175;const SLED={on:0,t:0,air:0,big:0,dt:1/60,gP:0,dist:0};
function hillY(z){if(z<=HILL.z0)return 0;const u=Math.min(1,(z-HILL.z0)/(HILL.z1-HILL.z0));return HILL.h*Math.pow(u,1.7)+3.2*Math.exp(-(((z-226)/5)**2))+3.6*Math.exp(-(((z-258)/5.5)**2))}
function hillAt(x,z){/* the mesh: the run in the middle, falling away at the sides and behind the top */
 const dx=Math.abs(x-HILL.x),e=dx<HILL.w?1:Math.max(0,1-(dx-HILL.w)/14),es=e*e*(3-2*e);let y=hillY(Math.min(z,HILL.z1));
 if(z>HILL.z1+12)y*=Math.max(0,1-(z-HILL.z1-12)/18);return y*es}
function hillBuild(){if(SH.hill)return;const b=new MB(),x0=HILL.x-HILL.w-14,x1=HILL.x+HILL.w+14,z0=HILL.z0-2,z1=HILL.z1+30,nx=18,nz=44;
 const col=(y,dx)=>{const k=clamp(y/HILL.h,0,1),r=Math.round(214+30*k),g=Math.round(224+24*k),bb=Math.round(240+15*k);return'#'+[r,g,Math.min(255,bb)].map(v=>Math.min(255,v).toString(16).padStart(2,'0')).join('')};
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const xa=x0+(x1-x0)*i/nx,xb=x0+(x1-x0)*(i+1)/nx,za=z0+(z1-z0)*j/nz,zb=z0+(z1-z0)*(j+1)/nz;
  const A=[xa,hillAt(xa,za)+.05,za],B=[xb,hillAt(xb,za)+.05,za],C=[xb,hillAt(xb,zb)+.05,zb],D=[xa,hillAt(xa,zb)+.05,zb];
  const run=Math.abs((xa+xb)/2-HILL.x)<HILL.w-2&&(za+zb)/2<HILL.z1;b.quad(B,A,D,C,run?col(A[1])+'':col(A[1]),col(B[1]),col(C[1]),col(D[1]))}
 /* the groove the sleds have worn down the middle */
 for(let j=0;j<36;j++){const za=HILL.z0+(HILL.z1-HILL.z0)*j/36,zb=HILL.z0+(HILL.z1-HILL.z0)*(j+1)/36;for(const sx of[-2.4,2.4]){const x=HILL.x+sx;b.quad([x+.5,hillY(za)+.1,za],[x-.5,hillY(za)+.1,za],[x-.5,hillY(zb)+.1,zb],[x+.5,hillY(zb)+.1,zb],'#c8d4ea')}}
 /* steps up the west side, a rail, a flag at the top, a rack of sleds and Derek's sign at the foot */
 for(let z=198;z<HILL.z1;z+=6){const y=hillY(z);b.box(HILL.x-HILL.w-3,y+.4,z,6,.8,3.4,'#6a4a38','#8a6448')}
 for(let z=200;z<HILL.z1;z+=16){const y=hillY(z);b.box(HILL.x-HILL.w-6.2,y+3.5,z,.7,7,.7,'#4a3020')}
 for(let z=200;z<HILL.z1-16;z+=16){const y0=hillY(z),y1=hillY(z+16),m=(y0+y1)/2,a=Math.atan2(y1-y0,16);b.xf(HILL.x-HILL.w-6.2,m+6.6,z+8,-a,0,0).box(0,0,0,.5,.5,16.4,'#6a4a38').rst()}
 b.cyl(HILL.x,HILL.h,HILL.z1+6,.4,.4,16,5,'#c8c8d0');b.box(HILL.x,HILL.h+14,HILL.z1+6+3.2,.3,4,6,'#e88020','#ffb050');
 b.box(HILL.x-HILL.w-10,.6,206,5,1.2,10,'#5a3a28');for(let i=0;i<3;i++)b.xf(HILL.x-HILL.w-10,2.6,203+i*3,.2,0,0).box(0,0,0,10,4,.6,['#c83030','#2850c0','#30a898'][i]).rst();
 for(const sz of[-5,5])b.box(HILL.x+HILL.w+12,5,202+sz,.8,10,.8,'#4a3020');b.box(HILL.x+HILL.w+12,10.5,202,.6,5,14,'#2a2440');
 SH.hill=b.done();
 const g=new MB();g.box(HILL.x+HILL.w+11.6,10.5,202,.3,3.4,12,'#9ff5e8','#d8fff8');SH.hillGlow=g.done();
 const s=new MB();s.box(0,.5,0,5,.5,12,'#c83030','#e85050');for(const sx of[-2.2,2.2])s.box(sx,.25,0,.5,.6,12.4,'#8a2020');
 for(let i=0;i<4;i++){const a=i*.42;s.xf(0,.5+Math.sin(a)*2.2,6+(1-Math.cos(a))*.2+i*.55,-a,0,0).box(0,0,0,5,.5,1.4,'#c83030','#e85050').rst()}s.box(0,2.6,7.6,4,.3,.3,'#e8e4d8');SH.sled=s.done()}
function sledStart(){const y=GM&&GM.P[0];if(!y||SLED.on)return;const pk=GM.puck;if(pk.own===y)pk.own=null;closeAll();shoreSave();
 SLED.on=1;SLED.t=0;SLED.air=0;SLED.big=0;SLED.maxAir=0;SLED.hit=null;y.sled=1;y.land=1;y.x=HILL.x;y.z=HILL.z1-3;y.y=hillY(y.z);SLED.gP=y.y;y.vx=0;y.vz=-8;y.vy=0;y.yaw=Math.PI;
 y.st='emote';y.em='sit';y.seat=0;y.t=0;GM.cam.yaw=Math.PI;GM.cam.init=0;sfx('ok');flt('GO!',y.x,y.y+20,y.z-6,'#58d078')}
function sledPhys(p,I,dt){SLED.dt=dt;SLED.t+=dt;const g=hillY(p.z),sl=(hillY(p.z+.8)-hillY(p.z-.8))/1.6,ground=p.y<=g+.15;
 if(ground&&p.z>HILL.z0)p.vz+=-SLEDG*sl/Math.sqrt(1+sl*sl)*dt;
 const sp0=hyp(p.vx,p.vz);p.vx+=(I.mx||0)*70*dt*Math.min(1,sp0/30);p.vx*=1-1.6*dt;
 const sp=hyp(p.vx,p.vz),fr=(p.z<HILL.z0?55:4)*dt*(ground?1:.1);if(sp>0){const k=Math.max(0,sp-fr)/sp;p.vx*=k;p.vz*=k}
 if(sp>3)p.yaw+=wrapA(Math.atan2(p.vx,p.vz)-p.yaw)*Math.min(1,dt*6);
 p.st='emote';p.em='sit';p.seat=0;p.t=Math.min(p.t,1)}
/* after the move: the height, the air, the sides of the run, and what you hit at the bottom */
function sledClamp(p){const dt=SLED.dt,g=hillY(p.z);p.vy-=150*dt;p.y+=p.vy*dt;
 if(p.y<=g){if(SLED.air>.32){const big=SLED.air>.42;flt(big?'BIG AIR!':'AIR',p.x,p.y+18,p.z,big?'#ffd94d':'#ffffff');if(big)SLED.big++;sfx2('stop');const s=1-(big?.06:.03);p.vx*=s;p.vz*=s;if(typeof feel==='function')feel('hit',.4)}
  SLED.maxAir=Math.max(SLED.maxAir,SLED.air);SLED.air=0;p.vy=(g-SLED.gP)/Math.max(dt,1e-3);p.y=g}else SLED.air+=dt;SLED.gP=g;
 let n=null;if(p.z>HILL.z0-4){const lim=HILL.w-3;if(Math.abs(p.x-HILL.x)>lim){p.x=HILL.x+sgn(p.x-HILL.x)*lim;p.vx*=-.3}}
 if(p.z<RZ+6){p.z=RZ+6;n=[0,1];SLED.hit='boards'}if(Math.abs(p.x)>LANDX){p.x=sgn(p.x)*LANDX;n=[-sgn(p.x),0]}
 const vx0=p.vx,vz0=p.vz,o=p.z<HILL.z0?pushOut(p,4,SHOREOB):null;if(o){n=o;if(!SLED.hit)SLED.hit=p.x>188&&p.x<222&&p.z>124&&p.z<178?'van':'thing'}
 if(n){const d=Math.min(p.vx*n[0]+p.vz*n[1],vx0*n[0]+vz0*n[1]);if(p.vx*n[0]+p.vz*n[1]<0){const e=p.vx*n[0]+p.vz*n[1];p.vx-=e*n[0];p.vz-=e*n[1]}if(-d>34){sledEnd(p,1);return n}SLED.hit=null}
 if(p.z<HILL.z0&&hyp(p.vx,p.vz)<4)sledEnd(p,0);return n}
function sledEnd(p,crash){if(!SLED.on)return;SLED.on=0;p.sled=0;p.y=0;p.vy=0;const dist=Math.max(0,Math.round((HILL.z1-p.z)*.55));SLED.dist=dist;shoreSave();
 const k=dayKey();if(!S.sled||typeof S.sled!=='object')S.sled={best:0,k:'',n:0};const R=S.sled;if(R.k!==k){R.k=k;R.n=0}R.n++;life('sleds');
 let pay=0,msg=dist+' FT';if(R.n===1){pay+=20;msg+=' · FIRST RUN TODAY +20 HC'}if(dist>R.best){if(R.best>0){pay+=40;msg+=' · NEW BEST +40 HC'}else msg+=' · YOUR FIRST RUN';R.best=dist}
 S.hc+=pay;save();toast(msg,dist>=R.best?'#ffd94d':'#58d078');
 if(crash){p.st='down';p.t=0;p.dur=1.1;p.fall=1;p.vx*=.3;p.vz*=.3;sfx2('hit');const who=SLED.hit==='van'?'gary':null;flt(who?'INTO THE VAN':'WIPEOUT',p.x,22,p.z,'#e84a5f');
  if(who){const L=HITSAY.gary;setTimeout(()=>{const B=BANK.find(b=>b.id==='gary');if(B)flt(L[0],B.x,26,B.z,'#a8c8ff')},500)}}
 else{p.st='skate';p.t=0;if(dist>=R.best)emote(p,'flex')}}
function drawHill(){hillBuild();barrelBuild();drawMrc();drawMort();draw(SH.hill);draw(SH.hillGlow,{unlit:true});sprite(HILL.x+HILL.w+10,10,202,30,[.6,1,.9],.25,true);
 const y=GM&&GM.P[0];
 /* the spare sleds at the foot, and yours under you */
 for(let i=0;i<(SLED.on?1:2);i++){mPush();mT(HILL.x-HILL.w-16-i*7,0,198+i*3);mRY(1.3+i*.3);draw(SH.sled);mPop()}
 if(y&&SLED.on){const sl=(hillY(y.z+.8)-hillY(y.z-.8))/1.6,cz=Math.cos(y.yaw),pt=SLED.air>0?-.15*Math.min(1,SLED.air*3):Math.atan(sl)*-cz;mPush();mT(y.x,y.y,y.z);mRY(y.yaw);mRX(pt);draw(SH.sled);mPop()}}
function sledPitch(y){if(!SLED.on)return 0;const sl=(hillY(y.z+.8)-hillY(y.z-.8))/1.6;return SLED.air>0?0:Math.atan(sl)*-Math.cos(y.yaw)}
Object.assign(HOSTSAY,{derek:'YEP. ONE SLED. NO BRAKES. GARY PARKS AT THE BOTTOM.',brick:'BRO. FIVE PUCKS. HIT THE BAR. THAT IS THE WHOLE THING, BRO.'});
Object.assign(BANKSAY,{derek:['YEP.','THE HILL WAS HERE FIRST. THEN THE VAN. THEN ME.','STEER RIGHT AT THE BOTTOM. OR DON\'T. GARY LIKES COMPANY.']});
Object.assign(HITSAY,{derek:['YEP. FAIR.','THAT ONE WAS ALSO FAIR.']});

/* ---------------- v0.46 CROSSBAR: Brick's challenge at the east net ----------------
   Five pucks from behind the orange line. Bar down is 3, a post is 1, in the net is nothing.
   On this one the charge is the height: hold it longer, the puck rises higher. The meter shows where the bar is. */
const XB={on:0,n:0,pts:0,ph:'',t:0,res:[],H:0};
const XBPLACE=[0,-9,9,-4,4];
function xbLine(){return tdir(0)*(GX-50)}
function xbStart(){const y=GM&&GM.P[0];if(!y||y.land)return;closeAll();regRelease();XB.on=1;XB.n=0;XB.pts=0;XB.res=[];XB.H=0;xbNext(y);sfx('ok')}
function xbNext(y){const d=tdir(0),pk=GM.puck;XB.ph='aim';XB.t=0;y.x=d*(GX-64);y.z=XBPLACE[XB.n%5];y.vx=y.vz=0;y.yaw=d>0?Math.PI/2:-Math.PI/2;y.st='skate';y.t=0;
 pk.x=y.x+d*6;pk.z=y.z;pk.vx=pk.vz=0;pk.y=0;pk.vy=0;pk.last=null;pk.shooter=null;take(y);GM.cam.yaw=y.yaw;GM.cam.init=0}
function xbStop(s){if(!XB.on)return;XB.on=0;if(s)toast(s,'#a8a0c0')}
function xbLift(p,chg){if(!XB.on||XB.ph!=='aim'||p!==GM.P[0])return;const pk=GM.puck,d=tdir(0),D=Math.max(8,Math.abs(d*GX-pk.x)),sp=Math.max(60,hyp(pk.vx,pk.vz)),t=D/sp,H=1.2+chg*12.5+rnd(-.45,.45);
 pk.vy=(H-pk.y+75*t*t)/t;XB.H=H;XB.ph='fly';XB.t=0}
function xbRes(k){if(!XB.on||XB.ph!=='fly')return;XB.ph='res';XB.t=0;const v={bar:3,post:1,in:0,miss:0}[k];XB.pts+=v;XB.res.push(k);const d=tdir(0),x=d*GX-d*6;
 const T={bar:['BAR DOWN! +3','#ffd94d'],post:['POST. +1','#7de3ff'],in:['IN. DOESN\'T COUNT, BRO.','#a8a0c0'],miss:['MISSED THE NET','#e84a5f']}[k];flt(T[0],x,20,0,T[1]);
 if(k==='bar'){GM.cheer=1;sfx('rank')}else if(k==='post')sfx('ok')}
function xbStep(dt,y){if(!XB.on)return;XB.t+=dt;const pk=GM.puck,d=tdir(0);
 if(y.land){xbStop('YOU WALKED OFF. BRICK KEPT THE PUCKS.');return}
 if(XB.ph==='aim'){if(pk.own===y&&(y.x-xbLine())*d>0){flt('BEHIND THE LINE, BRO',y.x,20,y.z,'#e84a5f');xbNext(y)}else if(pk.own!==y&&XB.t>1.2)xbNext(y)}
 else if(XB.ph==='fly'){if(XB.t>2.4||(pk.x-d*GX)*d>3||(XB.t>.5&&hyp(pk.vx,pk.vz)<20)||pk.own)xbRes('miss')}
 else if(XB.ph==='res'&&XB.t>1){XB.n++;if(XB.n>=5)xbEnd(y);else xbNext(y)}}
function xbEnd(y){XB.on=0;shoreSave();const k=dayKey();if(!S.xb||typeof S.xb!=='object')S.xb={best:0,k:'',n:0};const R=S.xb;if(R.k!==k){R.k=k;R.n=0}R.n++;life('xbars');
 let pay=0,msg='CROSSBAR: '+XB.pts+' OF 15';if(R.n===1&&XB.pts>0){pay+=XB.pts*6;msg+=' · +'+pay+' HC'}if(XB.pts>R.best){if(R.best>0){pay+=30;msg+=' · NEW BEST +30 HC'}R.best=XB.pts}
 S.hc+=pay;save();toast(msg,XB.pts>=10?'#ffd94d':'#58d078');const c=CHX.brick;if(c)flt(XB.pts>=10?'BRO. BRO!':XB.pts>=5?'NOT BAD, BRO.':'BRO...',tdir(0)*84,24,-14,'#ff8a3a');if(XB.pts>=10)emote(y,'flex')}
function xbMenu(){shoreSave();const R=S.xb&&typeof S.xb==='object'?S.xb:{best:0};openMenu({title:'CROSSBAR',sub:'BRICK · YOUR BEST '+(R.best||0)+' OF 15',rows:[
 {t:'TAKE FIVE PUCKS',d:'From behind the orange line. Bar down 3, a post 1, in the net 0. The longer you hold the shot, the higher it goes. First go of the day pays 6 HC a point.',on:xbStart},
 {t:'NOT NOW',on:()=>closeAll()}]})}
function drawXB(){const d=tdir(0),x=xbLine();if(XB.on){for(let i=-6;i<=6;i++){mPush();mT(x,.32,i*7);mS(.9,.05,4.2);draw(MESH.cube,{c:[1,.55,.2],unlit:true});mPop()}
  /* the bar itself, lit while you are at it */
  mPush();mT(d*GX,GH+.5,0);mS(.6,.6,GW*2);draw(MESH.cube,{c:[1,.85,.3],unlit:true});mPop()}}
function xbHud(y){if(!XB.on)return;const w=176,x=(VW-w)/2,yy=portrait?58:30;panel(x,yy,w,30,'rgba(29,21,48,.9)','#ff8a3a');fitText('CROSSBAR · PUCK '+Math.min(5,XB.n+1)+' OF 5',x+6,yy+4,1,w-60,'#fff');rtext(XB.pts+' PTS',x+w-6,yy+4,1,'#ffd94d');
 for(let i=0;i<5;i++){const r=XB.res[i],c=r==='bar'?'#ffd94d':r==='post'?'#7de3ff':r?'#5a5470':'#2a2440';panel(x+6+i*16,yy+17,12,9,c,i===XB.n?'#ffffff':'#3a3458')}
 /* the height meter: the net, the bar, and where this shot is going */
 const mx=VW-28,my=portrait?110:70,mh=110,sc=mh/14,Y=h=>my+mh-h*sc;panel(mx,my,14,mh,'rgba(10,6,24,.85)','#3a3458');panel(mx+1,Y(GH),12,GH*sc-1,'rgba(88,168,248,.25)');panel(mx-2,Y(GH+1.4),18,1.4*sc,'#ffd94d');
 const cur=y.st==='wind'?1.2+(y.chg||0)*12.5:XB.H;if(cur>0){const cy=Y(Math.min(14,cur));panel(mx-5,cy-1,24,3,y.st==='wind'?'#ffffff':'#ff8a3a')}
 text('BAR',mx-18,Y(GH+1.4),1,'#ffd94d');text('NET',mx-18,Y(GH/2),1,'#7de3ff')}

/* v0.46.1 Marcus rides the hill on his own: walks back from the bottom, climbs the steps, sits at the top,
   rides it out past the van (he knows to steer right), and does it all again. He waits at the top while you ride. */
const MRC={ph:'walk',t:0,x:226,z:160,y:0,vx:0,vz:0,vy:0,yaw:0,air:0};
function mrcStep(dt){const M=MRC,sp=22,go=(tx,tz,nx)=>{const dx=tx-M.x,dz=tz-M.z,d=hyp(dx,dz);if(d<1.5){M.ph=nx;M.t=0;return}M.x+=dx/d*Math.min(d,sp*dt);M.z+=dz/d*Math.min(d,sp*dt);M.yaw=Math.atan2(dx,dz)};
 M.t+=dt;const SX=HILL.x-HILL.w-3;
 if(M.ph==='walk'){go(228,186,'walk2');M.y=0}
 else if(M.ph==='walk2'){go(SX-4,194,'climb');M.y=0}
 else if(M.ph==='climb'){go(SX,HILL.z1-2,'cross');M.y=hillY(M.z)}
 else if(M.ph==='cross'){go(HILL.x,HILL.z1-3,'wait');M.y=hillY(M.z)}
 else if(M.ph==='wait'){M.yaw=Math.PI;M.y=hillY(M.z);if(M.t>2.5&&!SLED.on){M.ph='ride';M.t=0;M.vx=0;M.vz=-8;M.vy=0}}
 else if(M.ph==='ride'){const g=hillY(M.z),sl=(hillY(M.z+.8)-hillY(M.z-.8))/1.6,gr=M.y<=g+.15;if(gr&&M.z>HILL.z0)M.vz+=-SLEDG*sl/Math.sqrt(1+sl*sl)*dt;
  if(M.z<232)M.vx+=(Math.min(1,(229-M.x)/6))*60*dt;M.vx*=1-1.6*dt;
  const s=hyp(M.vx,M.vz),fr=(M.z<HILL.z0?55:4)*dt*(gr?1:.1);if(s>0){const k=Math.max(0,s-fr)/s;M.vx*=k;M.vz*=k}
  M.x+=M.vx*dt;M.z+=M.vz*dt;if(M.z>HILL.z0-4)M.x=clamp(M.x,HILL.x-HILL.w+3,HILL.x+HILL.w-3);M.x=Math.min(M.x,LANDX-4);
  M.vy-=150*dt;M.y+=M.vy*dt;const g2=hillY(M.z);if(M.y<=g2){M.vy=(g2-M.y0)/Math.max(dt,1e-3);M.y=g2;M.air=0}else M.air+=dt;M.y0=g2;
  if(s>3)M.yaw+=wrapA(Math.atan2(M.vx,M.vz)-M.yaw)*Math.min(1,dt*6);if(M.z<HILL.z0&&s<4){M.ph='walk';M.t=0;M.y=0}}}
function drawMrc(){const c=CHX.marcus;if(!c||S.ch==='marcus')return;const M=MRC,ride=M.ph==='ride'||M.ph==='wait',k0=SKALE;SKALE=SKS;
 const sl=(hillY(M.z+.8)-hillY(M.z-.8))/1.6,pt=ride&&M.air<=0?Math.atan(sl)*-Math.cos(M.yaw):0;
 drawSkater({id:'mrc',ch:skCh(c,'st0'),x:M.x,y:M.y+(ride?.9:0),z:M.z,yaw:M.yaw,pitch:pt,st:ride?'emote':'skate',em:'sit',seat:0,t:ride?1:time,spd:ride?0:22,land:1,nowpn:1},{nokit:1});
 if(ride){mPush();mT(M.x,M.y,M.z);mRY(M.yaw);mRX(pt);draw(SH.sled);mPop()}
 else{/* he carries it on his back */mPush();mT(M.x-Math.sin(M.yaw)*2.4,M.y+9,M.z-Math.cos(M.yaw)*2.4);mRY(M.yaw);mRX(1.35);mS(.8,.8,.8);draw(SH.sled);mPop()}SKALE=k0}

/* v0.46.1 MORT floods the pond. Every two and a half minutes on the dot (he is never once late) he walks out of the
   east gate with a barrel on a sled and a hose, goes up and down the sheet, and the ice behind him comes up new:
   the cuts are gone. Then he walks off. */
const MORT={on:0,next:150,t:0,i:0,x:0,z:0,yaw:0,P:null};
function mortPath(){const P=[[GATES[1],RZ+16],[GATES[1],RZ-12]];const rows=[-78,-52,-26,0,26,52,78];rows.forEach((z,i)=>{const a=-(RX-34),b=RX-34;if(i%2)P.push([b,z],[a,z]);else P.push([a,z],[b,z])});P.push([GATES[1],RZ-12],[GATES[1],RZ+16],[GATES[1]+30,RZ+40]);return P}
function decalWipe(D,x,z,r){if(!D||!D.cnt)return;const A=D.a,r2=r*r;for(let i=0;i<D.cnt;i++){const o=i*66;if(A[o+10]<=0)continue;const dx=A[o]-x,dz=A[o+2]-z;if(dx*dx+dz*dz<r2){for(let k=0;k<6;k++)A[o+k*11+10]=0;if(i<D.lo)D.lo=i;if(i>D.hi)D.hi=i}}}
function mortStep(dt){const M=MORT;M.t+=dt;
 if(!M.on){M.next-=dt;if(M.next<=0&&!XB.on){M.on=1;M.P=mortPath();M.i=1;M.x=M.P[0][0];M.z=M.P[0][1];M.t=0;toast('MORT IS FLOODING THE POND. NEVER ONCE LATE.','#9ff5e8')}return}
 const q=M.P[M.i],dx=q[0]-M.x,dz=q[1]-M.z,d=hyp(dx,dz),sp=onIce(M.x,M.z)?34:24;
 if(d<1){M.i++;if(M.i>=M.P.length){M.on=0;M.next=150;return}}else{M.x+=dx/d*Math.min(d,sp*dt);M.z+=dz/d*Math.min(d,sp*dt);M.yaw+=wrapA(Math.atan2(dx,dz)-M.yaw)*Math.min(1,dt*5)}
 /* the barrel trails behind him; behind the barrel the ice is new */
 if(onIce(M.x,M.z)){const bx=M.x-Math.sin(M.yaw)*12,bz=M.z-Math.cos(M.yaw)*12;if(typeof ICECUT!=='undefined')decalWipe(ICECUT,bx,bz,14);if(typeof ICESNOW!=='undefined')decalWipe(ICESNOW,bx,bz,14);if(FOOTS)decalWipe(FOOTS,bx,bz,8)}}
function drawMort(){const M=MORT,c=CHX.mort;if(!M.on||!c||S.ch==='mort')return;const k0=SKALE;SKALE=SKS;
 drawSkater({id:'mort',ch:skCh(c,'st0'),x:M.x,z:M.z,yaw:M.yaw,st:'skate',t:time,spd:24,land:1,nowpn:1},{nokit:1});SKALE=k0;
 const bx=M.x-Math.sin(M.yaw)*12,bz=M.z-Math.cos(M.yaw)*12;mPush();mT(bx,0,bz);mRY(M.yaw);draw(SH.sled);mPop();
 mPush();mT(bx,1,bz);mRY(M.yaw);draw(SH.barrel);mPop();
 /* the rope, the hose and the water spreading out behind */
 mPush();mT((M.x+bx)/2,4,(M.z+bz)/2);mRY(M.yaw);mS(.25,.25,10);draw(MESH.cube,{c:[.85,.75,.5]});mPop();
 if(onIce(bx,bz)){for(let i=0;i<5;i++){const ph=(time*1.6+i/5)%1,ox=Math.sin(M.yaw)*(-5-ph*8)+Math.cos(M.yaw)*(i-2)*3,oz=Math.cos(M.yaw)*(-5-ph*8)-Math.sin(M.yaw)*(i-2)*3;sprite(bx+ox,.6,bz+oz,4+ph*6,[.75,.9,1],.35*(1-ph),true)}
  sprite(bx-Math.sin(M.yaw)*9,2,bz-Math.cos(M.yaw)*9,22,[.85,.95,1],.12,true)}}
function barrelBuild(){if(SH.barrel)return;const b=new MB();b.cyl(0,0,0,3.4,3.4,7,10,'#3a5a88','#5a7aa8');for(const y of[1.2,5.8])b.cyl(0,y,0,3.55,3.55,.5,10,'#2a2a34');b.cyl(0,7,0,3.4,3.4,.3,10,'#7de3ff','#c8f4ff');
 b.xf(0,2,-3.4,1.2,0,0).cyl(0,0,0,.6,.6,5,6,'#2a2a34').rst();SH.barrel=b.done()}
