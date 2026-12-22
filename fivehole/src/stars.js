/* ---------------- v0.75 two more rinks, and a reason to go back to all of them ----------------
   Below the Dome: THE VALVE WORKS, where the vents blow. Out past the Pond: THE FIRST ICE, where nothing slows down.
   RINK STARS: five things to do at every rink. Each pays once; all five gets you that rink's sweater. */
RANKS.push(['FOLKLORE',16000],['OLDER THAN THE POND',30000]);
TIERS.push({id:'valve',n:'THE VALVE WORKS',sub:'Crew Three\'s floor, a long way down. The vents blow. They do not care who is on them.',rank:7,ai:1.05,ovr:17,mult:4.6},
 {id:'first',n:'THE FIRST ICE',sub:'Out past the Pond, where the stones hum. The oldest ice there is. Nothing on it slows down.',rank:8,ai:1.2,ovr:28,mult:6});
/* a pipe lying down: along x, or along z */
const pipeX=(b,x0,x1,y,z,r,c,c2)=>b.xf(x0,y,z,0,0,-1.5708).cyl(0,0,0,r,r,x1-x0,8,c,c2).rst(),pipeZ=(b,z0,z1,x,y,r,c,c2)=>b.xf(x,y,z0,1.5708,0,0).cyl(0,0,0,r,r,z1-z0,8,c,c2).rst();
VENUE.valve={fog:['#1a0e0c',430,1050],light:[[.35,.76,.34],[.86,.76,.66],[.58,.5,.5]],ice:[.8,.76,.76],
 build(b){b.box(0,-1.5,0,1300,3,1000,'#1e1614','#2c201c');const wx=RX+92,wz=RZ+92,w1='#33241f',w2='#4e352b';
  for(const s of[-1,1]){b.box(0,80,s*wz,wx*2+16,176,8,w1,w2);b.box(s*wx,80,0,8,176,wz*2,w1,w2);
   /* pipes along every wall, with collars */
   for(const[y,r,c]of[[52,6,'#8a4a2a'],[70,4,'#5a6a72'],[118,9,'#6a3a24'],[142,4,'#5a6a72']]){pipeX(b,-wx,wx,y,s*(wz-12),r,c,shade(c,1.35));pipeZ(b,-wz,wz,s*(wx-12),y,r,c,shade(c,1.35));
    for(let i=0;i<7;i++){b.box(-wx+30+i*(wx*2-60)/6,y,s*(wz-12),5,r*2.5,r*2.5,'#c08a50','#e8b878');if(i<5)b.box(s*(wx-12),y,-wz+40+i*(wz*2-80)/4,r*2.5,r*2.5,5,'#c08a50','#e8b878')}}
   /* a valve wheel at each end, bigger than the goal */
   const x=s*(wx-24);for(let i=0;i<16;i++){const a=i/16*TAU;b.xf(x,44+Math.sin(a)*27,Math.cos(a)*27,-a,0,0).box(0,0,0,6,12,6,'#c83030','#ff6a4a').rst()}
   for(let i=0;i<3;i++)b.xf(x,44,0,i*1.0472,0,0).box(0,0,0,4,52,4,'#a02828','#e84a3a').rst();b.box(x,44,0,10,12,12,'#e8c25a','#fff0b0');
   /* furnace mouths */
   for(const z of[-64,64]){b.box(s*(wx-10),30,z,16,46,46,'#241a18','#3a2a24');b.box(s*(wx-19),27,z,2,26,30,'#ff7a20','#ffd060')}
   for(const px of[-130,0,130]){b.box(px,28,s*(wz-10),52,42,16,'#241a18','#3a2a24');b.box(px,26,s*(wz-19),36,24,2,'#ff7a20','#ffd060')}
   /* gauges */
   for(const px of[-66,66]){b.xf(px,96,s*(wz-14),1.5708,0,0).cyl(0,-3,0,13,13,6,14,'#e8e0d0','#ffffff').rst();b.xf(px,96,s*(wz-18.5),0,0,px>0?.7:-.9).box(0,4.5,0,1.6,11,1,'#c83030').rst()}}
  /* lift shaft, and girders over the top */
  for(let i=0;i<7;i++)b.box(-210+i*70,166,0,7,9,wz*2,'#3a2c28','#5a4438');for(let i=0;i<5;i++)for(const z of[-56,56])b.box(-200+i*100,158,z,30,4,12,'#ffd9a0','#fff4dc')},
 glow:[[-RX-72,27,-64,74,[1,.48,.14]],[-RX-72,27,64,74,[1,.48,.14]],[RX+72,27,-64,74,[1,.48,.14]],[RX+72,27,64,74,[1,.48,.14]],[-130,26,-RZ-72,70,[1,.48,.14]],[0,26,-RZ-72,70,[1,.48,.14]],[130,26,-RZ-72,70,[1,.48,.14]],[-100,154,-56,60,[1,.85,.6]],[100,154,56,60,[1,.85,.6]]],crowd:0,glass:1,ads:0};
/* where the stones stand: a ring round the ice, open on nobody's side */
const STONES=[];for(let i=0;i<14;i++){const a=(i+.5)/14*TAU;STONES.push({x:Math.cos(a)*(RX+44),z:Math.sin(a)*(RZ+50),h:30+((i*37)%19),r:a})}
VENUE.first={fog:['#0a1c30',420,1150],light:[[.45,.72,.4],[.68,.74,.82],[.52,.55,.64]],ice:[.7,.8,.9],gloss:1.1,refl:.34,
 build(b){b.cyl(0,-2,0,640,640,2,20,'#9fc4dc','#d8f0fb');
  for(const s of STONES){b.xf(s.x,0,s.z,0,-s.r,((s.h%5)-2)*.03).box(0,s.h/2,0,9,s.h,15,'#4a5668','#7c8ca0').box(0,s.h+1.5,0,10,3,16,'#d8ecf8','#ffffff').rst();b.sph(s.x,0,s.z,14,4,14,7,3,'#c4dcec','#f4fbff')}
  /* pressure ridges out on the bay, and the hills a long way off */
  for(let i=0;i<30;i++){const a=i/30*TAU+.1,r=300+((i*53)%120),h=16+((i*29)%34);b.xf(Math.cos(a)*r*1.1,0,Math.sin(a)*r*.9,.2,a*3,.35).cyl(0,-4,0,15,0,h,4,'#6fb0d4','#d0f2ff').rst()}
  for(let i=0;i<12;i++){const a=i/12*TAU;b.sph(Math.cos(a)*560,-24,Math.sin(a)*500,130,62+((i*31)%40),110,8,4,'#2c4a6c','#8ab4d0')}
  /* the bucket, on a stump. It was the first Cup */
  b.cyl(0,0,-RZ-26,5,4.4,7,8,'#5a3a26','#8a6448');b.cyl(0,7,-RZ-26,2.6,3.6,6,10,'#a8b0bc','#e8f0fb');b.cyl(0,12.6,-RZ-26,3.9,3.9,.8,10,'#d8e0ea','#ffffff')},
 glow:[[0,11,-RZ-26,22,[1,.9,.55]]],crowd:0,glass:0};
SKY.valve=null;SKY.first={top:'#02060f',mid:'#08203c',hor:'#1c5068',stars:240,aurora:1,snow:1};
GRADE.valve=Object.assign({},NGG,{sat:1.1,con:.2,sh:[1.03,.95,.95],hi:[1.05,1,.92],bk:[.42,.55,.16],stc:[1,.6,.3],th:.45,vg:.46});
GRADE.first=Object.assign({},NGG,{sat:1.12,con:.17,sh:[.9,1,1.1],hi:[.98,1.02,1.02],bk:[.45,.6,.2],stc:[.4,1,.85],th:.42,vg:.44});

/* ---- the vents: every eight seconds one of four rumbles, glows, and blows for a second. Off over the Link: both sides would have to agree when ---- */
const VENTS=[[-36,-72],[36,72],[36,-72],[-36,72]],VENTT=8,VENTR=15;
const atRink=id=>!!(GM&&GM.tier&&GM.tier.id===id&&GM.cfg.mode!=='hub');
function ventNow(){if(!atRink('valve')||GM.net)return null;const G=GM,n=Math.floor(G.t/VENTT),u=G.t-n*VENTT;if(n<1||u<4.4||u>7.2)return null;const v=VENTS[(n*7+((n/4)|0))%4];return{n,x:v[0],z:v[1],warn:u<6?(u-4.4)/1.6:0,blow:u>=6?(u-6)/1.2:0}}
function ventStep(dt){const G=GM;if(G.phase!=='live')return;const v=ventNow();if(!v)return;
 if(v.warn&&G.ventW!==v.n){G.ventW=v.n;fxs('rumble')}if(!v.blow)return;const first=G.ventB!==v.n;if(first){G.ventB=v.n;fxs('steam');G.ventHit={}}
 const pk=G.puck,push=(o,k)=>{const dx=o.x-v.x,dz=o.z-v.z,l=hyp(dx,dz);if(l>VENTR)return false;const a=l>.5?1/l:0;o.vx+=(a?dx*a:1)*k;o.vz+=(a?dz*a:0)*k;return true};
 for(const p of G.P){if(p.box>0||p.st==='down')continue;if(push(p,190*dt)&&!G.ventHit[p.i]){G.ventHit[p.i]=1;p.vx*=.6;p.vz*=.6;if(pk.own===p){loose(p.vx*.5+rnd(-30,30),p.vz*.5+rnd(-30,30),null,p);pk.vy=46;pk.noT=G.t+.25}if(p.human==='local'&&!p.lp){pop('STEAMED',p.x,17,p.z,'#ffb070');G.shake=.18}}}
 if(!pk.own&&!pk.gown&&push(pk,260*dt)&&pk.ventN!==v.n){pk.ventN=v.n;pk.vy=Math.max(pk.vy||0,52)}}
SFX.rumble=()=>{for(let i=0;i<5;i++)setTimeout(()=>snd(48+i*5,.32,40,'sawtooth',.04),i*260)};SFX.steam=()=>{noise(.9,.09,3200);snd(180,.7,60,'sawtooth',.03)};
/* the puffs */
const STM=[];
function rinkFx(){const G=GM,dt=ADT;if(atRink('valve')&&!G.net){for(const q of VENTS){mPush();mT(q[0],.27,q[1]);mS(9,1,9);draw(MESH.disc,{c:[.2,.16,.16],unlit:true});mPop();for(let i=-2;i<3;i++)flat(q[0]+i*3,q[1],1,15-Math.abs(i)*2.4,[.42,.32,.28])}
  const v=ventNow();if(v){const k=v.blow?1:v.warn;mPush();mT(v.x,.3,v.z);mS(VENTR,1,VENTR);draw(MESH.ring,{c:[1,.55-.3*k,.15],unlit:true});mPop();sprite(v.x,3,v.z,14+20*k*(.8+.2*Math.sin(time*31)),[1,.45,.12],.35+.4*k,true);
   if((v.blow||Math.random()<.25)&&STM.length<60&&dt>0)for(let i=0;i<(v.blow?2:1);i++)STM.push({x:v.x+rnd(-5,5),z:v.z+rnd(-5,5),y:1,vx:rnd(-9,9),vz:rnd(-9,9),vy:v.blow?rnd(50,85):rnd(9,16),t:0,d:rnd(.8,1.5)})}}
 for(let i=STM.length-1;i>=0;i--){const q=STM[i];q.t+=dt;if(q.t>q.d){STM.splice(i,1);continue}const u=q.t/q.d;q.vy*=1-1.6*dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;sprite(q.x,q.y,q.z,7+22*u,[1,.93,.88],.34*(1-u))}
 /* one stone lights for every goal: ours from one end, theirs from the other. They all go when somebody wins */
 if(atRink('first')){const a=G.score[0],b=G.score[1],all=G.phase==='over';STONES.forEach((s,i)=>{const c=all||i<a?[.35,1,.85]:i>=STONES.length-b?[1,.62,.25]:null,p=.75+.25*Math.sin(time*2.2+i);if(c)for(let j=0;j<3;j++){const y=s.h*(.25+j*.25),q=j===1?5:3;mPush();mT(s.x-Math.cos(s.r)*4.6,y,s.z-Math.sin(s.r)*4.6);mRY(-s.r);mRX(.785);mS(1,q,q);draw(MESH.cube,{c,unlit:true});mPop();sprite(s.x-Math.cos(s.r)*7,y,s.z-Math.sin(s.r)*7,24,c,.6*p,true)}else sprite(s.x-Math.cos(s.r)*6,s.h*.6,s.z-Math.sin(s.r)*6,14,[.4,.7,.9],.2*p,true)})}}

/* ---- rink stars ---- */
const STAR5=[['W','WIN THERE','Any 3-on-3.'],['3','WIN BY 3','Or more.'],['H','A HAT TRICK','Three of them yours. Win or lose.'],['O','SHUT THEM OUT','And win it.'],['L','WIN ON LEGEND','HOW HARD: LEGEND.']];
function starS(){if(!S.stars||typeof S.stars!=='object')S.stars={};return S.stars}
const starN=id=>{let n=0;for(let i=0;i<5;i++)if(starS()[id]>>i&1)n++;return n},starAll=()=>TIERS.reduce((s,t)=>s+starN(t.id),0);
const starPay=T=>Math.round(60*T.mult/5)*5;
/* after a game: hand over anything new. Real 3-on-3s only, not the Link and not the couch */
function starsEarn(G,st,win,L){if(G.net||G.cfg.couch||!MODES[G.cfg.mode]||(G.cfg.mode!=='s3'&&G.cfg.mode!=='r3'))return 0;const T=G.tier,y=G.P[G.you],ms=G.score[y.team],ts=G.score[1-y.team],o=starS();let hc=0;
 [win,win&&ms-ts>=3,st.g>=3,win&&ts===0,win&&G.cfg.diff===2].forEach((ok,i)=>{if(!ok||o[T.id]>>i&1)return;o[T.id]=(o[T.id]|0)|1<<i;hc+=starPay(T);L.push(['STAR: '+STAR5[i][1],'+'+starPay(T)+' HC','#ffd94d'])});
 if(hc)L.push([T.n+': '+starN(T.id)+' OF 5 STARS',starN(T.id)===5?'ALL FIVE':'','#ffd94d']);starCount();return hc}
function starCount(){for(const t of TIERS)lifeMax('st_'+t.id,starN(t.id));lifeMax('stars',starAll())}
function starsMenu(){const rk=rankOf(S.rep);openMenu({title:'RINK STARS',sub:()=>starAll()+' OF '+TIERS.length*5+' · ALL FIVE GETS YOU THE RINK\'S SWEATER',rows:()=>{const R=[];for(const T of TIERS){const n=starN(T.id),lock=T.rank>rk;R.push({sep:1,t:T.n+' · '+n+' OF 5'+(lock?' · OPENS AT '+RANKS[T.rank][0]:'')});
  STAR5.forEach((q,i)=>{const got=starS()[T.id]>>i&1;R.push({t:q[1],col:got?'#ffd94d':lock?'#6a6280':undefined,r:got?'GOT IT':starPay(T)+' HC',rc:got?'#ffd94d':lock?'#6a6280':'#58d078',d:lock?'Get to '+RANKS[T.rank][0]+' ('+RANKS[T.rank][1]+' Respect) and it opens.':q[2]+(got?'':' Press to go and play there.'),on:()=>{if(got||lock){sfx('no');return}sfx('ok');S.tier=TIERS.indexOf(T);if(i===4)S.diff=2;closeAll();setupMenu('s3')}})})}return R}})}

/* what they get you */
const RINKSW=[['pond','dw36','POND SWEATER',{c:'#2a5aa8',s:'#f4f8ff',s2:'#ffd94d',k:'#ffffff'},'Smells of bonfire. Always will.'],['lot','dw37','LOT SWEATER',{c:'#c83030',s:'#ffffff',s2:'#ffd94d',k:'#ffffff'},'VERN: "EMPLOYEE OF THE MONTH. THERE IS ONE EMPLOYEE."'],['cage','dw38','CAGE SWEATER',{c:'#24222c',s:'#ff4f8b',s2:'#3fd0c0',k:'#ff4f8b'},'The Champ signed it. He signed it "THE CHAMP".'],
 ['dome','dw39','DOME SWEATER',{c:'#5a48a8',s:'#ffd94d',s2:'#c8c0f0',k:'#ffd94d'},'GLENN: "THE SWEATER IS TEMPORARY."'],['valve','dw40','CREW THREE SWEATER',{c:'#3a2c28',s:'#ff7a20',s2:'#ffd060',k:'#ffd060',nc:'#ffd060'},'KAEL: "BALANCED."'],['first','dw41','FIRST ICE SWEATER',{c:'#d8f0fb',s:'#58f0b0',s2:'#58a8f8',k:'#1c4a6a',nc:'#1c4a6a'},'THE ELDER looked at it for a long time. He said it was the right colour.']];
RINKSW.forEach(([t,id,n,c,say],i)=>{const T=TIERS.find(q=>q.id===t),w=Object.assign({id,slot:'sweater',n,cost:1,need:'e'+(i+1),needT:'5 STARS AT '+T.n,say},c);DRIP.push(w);DRIPX[id]=w;ACH.push({id:'e'+(i+1),n:'ALL FIVE: '+T.n,d:'Every star at '+T.n+'.',k:'st_'+t,t:5,hc:Math.round(150*T.mult/10)*10})});
ACH.push({id:'e7',n:'TEN STARS',d:'Ten rink stars, anywhere.',k:'stars',t:10,hc:300},{id:'e8',n:'TWENTY STARS',d:'Twenty rink stars.',k:'stars',t:20,hc:900},{id:'e9',n:'THE WHOLE SKY',d:'All thirty rink stars.',k:'stars',t:30,hc:3000});
{const h={id:'hn10',n:'THE BUCKET',cost:1,need:'e8',needT:'20 RINK STARS',v:'square',q:[[880,0,.05],[660,.06,.3],[880,.4,.05],[660,.46,.3],[990,.8,.05],[740,.86,.6]],d:'Somebody hits it with a stick. It was the first Cup.'};HORNS.push(h);SFX.hn10=()=>{for(const[f,at,len]of h.q)setTimeout(()=>{snd(f,len,f*.97,'square',.05);snd(f*2.76,len*.7,f*2.7,'triangle',.03)},at*1000)}}
TRAILS.push({id:'tr10',n:'STARDUST',c:['#fff3b0','#9ff5ff','#ffffff'],g:1,cost:1,need:'e7',needT:'10 RINK STARS',d:'Off all the ones you picked up.'});
SKATES.push({id:'sk13',n:'THE ELDER\'S OWN',c:'#6a5a48',c2:'#58f0b0',cost:1,need:'e9',needT:'ALL 30 RINK STARS',buff:{spd:5,sta:5,hnd:4,sht:3},d:'THE ELDER: "I DO NOT NEED THEM. I REMEMBER THEM."'});
TITLES.push({id:'st10',n:'STARGAZER',how:'10 rink stars.',ok:()=>starAll()>=10},{id:'st30',n:'THE WHOLE SKY',how:'All 30 rink stars.',ok:()=>starAll()>=30},{id:'valve',n:'CREW FOUR',how:'Win at the Valve Works.',ok:()=>!!(starS().valve&1)},{id:'first',n:'WAS THERE',how:'Win on the First Ice.',ok:()=>!!(starS().first&1)});
COLL.push(['RINK STARS',starAll,()=>TIERS.length*5]);
