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
const WOODPILE=[-84,184],BARREL=[-22,172],FILMSPOT=[52,128],FENCE={x0:150,x1:204,z:236};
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
 for(let i=0;i<5;i++)BJ.cans.push({x:FENCE.x0+5+i*11,z:FENCE.z,up:1,y:7.5,vy:0,vx:0,ry:0,t:0})}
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
  if(c.t>9&&!(jobOn('cans'))){c.up=1;c.y=7.5;c.x=FENCE.x0+5+BJ.cans.indexOf(c)*11;c.z=FENCE.z;c.ry=0}}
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
function bankStep2(dt,y){sfStep(dt,y);fishStep(dt,y);if(BJ.splat>0)BJ.splat=Math.max(0,BJ.splat-dt*1.4)}
function drawBank2(inC){if(inC){drawGifts(1);return}drawGifts(0);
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
