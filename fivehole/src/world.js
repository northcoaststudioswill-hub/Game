/* =====================================================================
   FIVE HOLE — the world around the ice. A real sky over the outdoor
   sheets (stars and the northern lights over the Pond), snow coming
   down, the bonfire and string lights on the Pond, light shafts under
   the barn roof, and the regulars skating laps while you stand around.
   All of it is drawn around the game, never in it: nothing here touches
   the sim.
   ===================================================================== */
const SKY={
 pond:{top:'#03061a',mid:'#0c1a44',hor:'#24386a',stars:170,aurora:1,snow:1,fire:1,lights:1},
 lot:{top:'#06050c',mid:'#151020',hor:'#2c1e30',stars:40},
 cage:{top:'#05040a',mid:'#0e0b18',hor:'#1e1828',stars:20},
 dome:{shafts:[[-100,-52],[0,-52],[100,-52],[-100,52],[0,52],[100,52],[-200,-52],[200,52]]}};
const skyOf=()=>{for(const k in VENUE)if(VENUE[k]===VEN)return SKY[k]||null;return null};
const FIRE={x:0,z:-136};
/* lamp posts round the Pond, strung together with bulbs */
const POSTS=[[-RX-30,-RZ-34],[-RX*.5,-RZ-40],[RX*.5,-RZ-40],[RX+30,-RZ-34],[RX+40,0],[RX+30,RZ+34],[-RX-30,RZ+34],[-RX-40,0]];

function skyBuild(s){const b=new MB(),T=hex(s.top),M=hex(s.mid),H=hex(s.hor),R=640,seg=24,rings=9;
 const col=e=>e<.3?mix3(H,M,e/.3):mix3(M,T,Math.min(1,(e-.3)/.7));
 const P=(t,e)=>{const a=e*1.5708;return[Math.cos(t)*Math.cos(a)*R,Math.sin(a)*R,Math.sin(t)*Math.cos(a)*R,col(e)]};
 for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const t0=i/seg*TAU,t1=(i+1)/seg*TAU,e0=j/rings,e1=(j+1)/rings;
  const A=P(t0,e0),B=P(t1,e0),C=P(t1,e1),D=P(t0,e1);for(const q of[A,C,B,A,D,C])b.p(q[0],q[1],q[2],0,1,0,q[3])}
 /* a skirt under the horizon, so a low camera never sees the clear colour */
 for(let i=0;i<seg;i++){const t0=i/seg*TAU,t1=(i+1)/seg*TAU,A=P(t0,0),B=P(t1,0),C=[B[0],-200,B[2],H],D=[A[0],-200,A[2],H];for(const q of[A,B,C,A,C,D])b.p(q[0],q[1],q[2],0,1,0,q[3])}
 let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<(s.stars|0);i++){const t=rn()*TAU,e=.12+Math.pow(rn(),.7)*.85,a=e*1.5708,r=R*.97,k=rn(),sz=k>.93?4.2:k>.7?2.8:1.9;
  const c=k>.93?'#fff6d8':k>.5?'#e8eeff':'#a8b8e8';b.box(Math.cos(t)*Math.cos(a)*r,Math.sin(a)*r,Math.sin(t)*Math.cos(a)*r,sz,sz,sz,c)}
 return b.done()}
/* the sky goes first, behind everything, with no fog and no depth */
function drawSky(){const s=skyOf();if(!s||!s.top||RN.mir)return;if(!VEN.skyMesh)VEN.skyMesh=skyBuild(s);
 gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.uniform2f(U.uFog,1e6,2e6);mPush();mId();mT(RN.eye[0],-30,RN.eye[2]);_issue(VEN.skyMesh,RN.m,{unlit:true});mPop();
 gl.uniform2f(U.uFog,RN.fog[0],RN.fog[1]);gl.enable(gl.CULL_FACE);gl.depthMask(true)}

/* the northern lights: curtains of additive ribbon that breathe and drift */
function aurora(){const t=time;
 const band=(cx,cz,r,a0,a1,y0,hgt,ph,g)=>{const N=26;let pa=null;
  for(let i=0;i<=N;i++){const u=i/N,a=a0+(a1-a0)*u,w=Math.sin(u*9+t*.35+ph)*22+Math.sin(u*23-t*.6+ph)*8,x=cx+Math.cos(a)*(r+w),z=cz+Math.sin(a)*(r+w),
    k=(.55+.45*Math.sin(u*14+t*.8+ph))*Math.sin(u*3.1416)*g,yb=y0+Math.sin(u*7+t*.4)*12,h=hgt*(.8+.3*Math.sin(u*5-t*.3+ph));
   const q={x,z,yb,h,k};if(pa){const A=pa,B=q,G=k2=>[.12*k2,.95*k2,.55*k2],Pp=k2=>[.45*k2,.2*k2,.75*k2],Z=[0,0,0];
     ribbon([A.x,A.yb,A.z],[B.x,B.yb,B.z],[B.x,B.yb+14,B.z],[A.x,A.yb+14,A.z],Z,Z,G(B.k),G(A.k));
     ribbon([A.x,A.yb+14,A.z],[B.x,B.yb+14,B.z],[B.x,B.yb+B.h*.55,B.z],[A.x,A.yb+A.h*.55,A.z],G(A.k),G(B.k),Pp(B.k*.7),Pp(A.k*.7));
     ribbon([A.x,A.yb+A.h*.55,A.z],[B.x,B.yb+B.h*.55,B.z],[B.x,B.yb+B.h,B.z],[A.x,A.yb+A.h,A.z],Pp(A.k*.7),Pp(B.k*.7),Z,Z)}pa=q}};
 band(0,0,420,-2.7,-.45,150,150,0,.75);band(0,0,460,.5,2.6,170,120,2.1,.5)}

/* snow: a box of flakes that follows the camera, wraps round it and never runs out */
const SNOW={f:null,lt:0};
/* frame-rate guard: when the picture has had to step down, the extras thin out first */
const WQ=()=>typeof RS==='undefined'||RS>=.7;
function snowfall(){if(RN.mir)return;const e=RN.eye,N=(portrait?110:150)*(WQ()?1:.5)|0,dt=Math.min(.05,Math.max(0,time-SNOW.lt));SNOW.lt=time;
 if(SNOW.f&&SNOW.f.length>N)SNOW.f.length=N;if(!SNOW.f||SNOW.f.length<N){SNOW.f=SNOW.f||[];while(SNOW.f.length<N)SNOW.f.push({x:e[0]+rnd(-170,170),y:rnd(0,120),z:e[2]+rnd(-170,170),s:rnd(.7,1.5),p:rnd(0,TAU)})}
 for(const f of SNOW.f){f.y-=(7+f.s*5)*dt;f.x+=Math.sin(time*.9+f.p)*6*dt+3*dt;f.z+=Math.cos(time*.7+f.p)*4*dt;
  if(f.y<0){f.y=rnd(90,130);f.x=e[0]+rnd(-170,170);f.z=e[2]+rnd(-170,170)}
  if(f.x-e[0]>170)f.x-=340;else if(f.x-e[0]<-170)f.x+=340;if(f.z-e[2]>170)f.z-=340;else if(f.z-e[2]<-170)f.z+=340;
  sprite(f.x,f.y,f.z,f.s*1.6,[1,1,1],.8)}}

/* the fire: logs, a ring of stones, flames that never sit still, and sparks going up */
const EMB=[];
function fireMesh(b){const x=FIRE.x,z=FIRE.z;for(let i=0;i<9;i++){const a=i/9*TAU;b.sph(x+Math.cos(a)*9,1,z+Math.sin(a)*9,3,2.2,3,6,3,'#5a5a68','#9a9aa8')}
 for(let i=0;i<4;i++)b.xf(x,1.6,z,0,i*.8+.3,.18).box(0,0,0,13,2.2,2.2,'#4a2c18','#6a4028').rst();
 for(const p of[[-22,8],[20,10],[-6,22]]){b.box(x+p[0],2.5,z+p[1],14,4,5,'#5a3a22','#7a5434')}}
function bonfire(){if(RN.mir)return;const x=FIRE.x,z=FIRE.z,t=time,fl=.85+.15*Math.sin(t*17)*Math.sin(t*7.3);
 sprite(x,14,z,58*fl,[1,.45,.12],.42,true);sprite(x,9,z,26*fl,[1,.62,.2],.7,true);
 for(let i=0;i<5;i++){const ph=t*(5+i)+i*1.7,h=6+i*2.2+Math.sin(ph)*1.5;sprite(x+Math.sin(ph*.7)*2.5,h,z+Math.cos(ph*.9)*2,(11-i*1.4)*fl,i<2?[1,.85,.35]:[1,.5,.15],.8,true)}
 sprite(x,5,z,7,[1,.95,.75],.9,true);
 if(EMB.length<(WQ()?26:10)&&Math.random()<.5)EMB.push({x:x+rnd(-3,3),y:8,z:z+rnd(-3,3),vx:rnd(-3,3),vy:rnd(14,26),vz:rnd(-3,3),l:rnd(1.2,2.4)});
 const dt=1/60;for(let i=EMB.length-1;i>=0;i--){const e=EMB[i];e.l-=dt;e.x+=e.vx*dt+Math.sin(t*3+i)*.08;e.y+=e.vy*dt;e.z+=e.vz*dt;if(e.l<=0){EMB.splice(i,1);continue}
  sprite(e.x,e.y,e.z,1.4,[1,.6+.3*Math.min(1,e.l),.25],Math.min(1,e.l),true)}}

/* lamp posts and strings of bulbs between them */
function postMesh(b){for(const p of POSTS){b.cyl(p[0],0,p[1],1.1,.8,30,6,'#2a2838','#4a4858');b.box(p[0],31.5,p[1],4.6,5,4.6,'#2a2838');b.box(p[0],31.5,p[1],3.4,3.8,3.4,'#ffe9a0','#fff6d8');b.cyl(p[0],34,p[1],3.2,0,2.6,4,'#2a2838')}}
const BULB=['#ff5a6a','#ffd94d','#58d078','#58a8f8','#f078a8','#ffffff'].map(hex);
function stringLights(){if(RN.mir)return;const t=time;
 for(const p of POSTS)sprite(p[0],31.5,p[1],16+Math.sin(t*2+p[0])*.6,[1,.86,.5],.55,true);
 for(let i=0;i<POSTS.length;i++){const a=POSTS[i],b=POSTS[(i+1)%POSTS.length],d=hyp(b[0]-a[0],b[1]-a[1]),n=Math.max(4,Math.round(d/15));
  for(let j=1;j<n;j++){const u=j/n,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,y=29-Math.sin(u*3.1416)*9,c=BULB[(i*7+j)%BULB.length],tw=.55+.45*Math.max(0,Math.sin(t*2.2+j*1.7+i));
   sprite(x,y,z,3.4,c,.95,true);if(WQ())sprite(x,y,z,9,c,.18*tw,true)}}}

/* the barn's roof lamps throw shafts of light down through the haze */
function shafts(list){if(RN.mir)return;for(const s of list){mPush();mT(s[0],0,s[1]);mS(34,176,34);drawT(MESH.cone,{c:[1,.93,.78],a:.035,unlit:true,glow:true,nocull:true});mPop();
 mPush();mT(s[0],0,s[1]);mS(16,176,16);drawT(MESH.cone,{c:[1,.95,.85],a:.045,unlit:true,glow:true,nocull:true});mPop()}}

/* booths behind each station on the Pond: a counter and a striped awning in the station's colour */
function boothMesh(){const B0=new MB(),B1=new MB();for(const s of STN){const b=s.z<0?B0:B1,g=sgn(s.z),bz=s.z+g*16,c=s.c,w=19;
  b.box(s.x,2.8,bz,w,5.6,5,'#5a3a26','#7a5236');b.box(s.x,5.9,bz,w+1.2,.7,6,c);
  for(const sx of[-1,1])b.cyl(s.x+sx*(w/2-.7),0,bz+g*1.8,.5,.5,14.5,4,'#d8d4e6');
  for(let i=0;i<5;i++){const x=s.x-w/2+w/10+i*w/5;b.xf(x,14.6,bz-g*.6,g*.42,0,0).box(0,0,0,w/5,.5,8,i%2?'#f4f0ff':c).rst()}
  b.box(s.x,18,bz+g*2.6,w*.8,4,.7,'#1d1530');b.box(s.x,18,bz+g*2.1,w*.74,2.9,.5,c,'#ffffff')}
 const P=new MB();fireMesh(P);postMesh(P);
 const back=B0.done();return{back,front:B1.done(),pond:P.done()}}
let WM2=null;
const wm2=()=>WM2||(WM2=boothMesh());

/* the regulars: skating laps round the middle of the Pond. Skate up to one and they stop for you:
   one on one, first to 3, on the Pond. They keep score against you forever. */
const LAPS=[{id:'erin',a:96,b:30,w:.34,p:0,say:'NICE AND STEADY. ONE ON ONE, FIRST TO 3?'},
 {id:'louie',a:96,b:30,w:.34,p:3.1,say:'WOOF. WOOF? (HE HAS BROUGHT YOU A PUCK. FIRST TO 3.)'},
 {id:'zeke',a:64,b:18,w:-.46,p:1.2,say:'QUICK THING: YOU, ME, FIRST TO 3. THEN I\'M BACK TO WORK.'},
 {id:'saphhy',a:118,b:38,w:.27,p:4.6,say:'HI. (SAPHHY IS ALREADY HOLDING A PUCK.)'}];
const SPARE=[{id:'marcus',say:'FIRST TO 3. I DON\'T DO WARM-UPS.'},{id:'bottie',say:'ONE ON ONE. FIRST TO 3. BEEP.'}];
let REGT=0,HUBR=null;
/* who is skating tonight: never you, so a regular you are playing as is swapped for a spare */
function regOf(i){const L=LAPS[i],me=typeof S!=='undefined'&&S.ch;if(L.id!==me||!CHX[me])return L;const sp=SPARE.find(q=>q.id!==me&&CHX[q.id])||SPARE[0];return Object.assign({},L,{id:sp.id,say:sp.say,spare:1})}
/* the laps move on their own clock, which stops while somebody is talking to you */
function regTick(){const dt=Math.min(.1,Math.max(0,time-REGT));REGT=time;for(const L of LAPS){if(L.th===undefined)L.th=L.p;if(!L.hold)L.th+=L.w*dt}}
function lapsOf(i){const L=LAPS[i],th=L.th===undefined?L.p:L.th,x=Math.cos(th)*L.a,z=Math.sin(th)*L.b,s=sgn(L.w),tx=-Math.sin(th)*L.a*s,tz=Math.cos(th)*L.b*s;
 return{x,z,yaw:Math.atan2(tx,tz),spd:L.hold?0:Math.abs(L.w)*hyp(tx,tz)}}
function drawRegulars(you){regTick();for(let i=0;i<LAPS.length;i++){const L=LAPS[i],R=regOf(i),c=CHX[R.id];if(!c)continue;const q=lapsOf(i);
 /* v0.46 while you take Brick's five pucks they stop and watch from the boards */
 if(typeof XB!=='undefined'&&XB.on){const d=tdir(0),x=d*(96+i*13),z=-(RZ-12);drawSkater({id:'reg'+i,ch:skCh(c,'st'+(i%6)),x,z,yaw:Math.atan2(d*GX-x,-z),st:'stand',t:time,spd:0,nowpn:1});continue}
 if(L.hold&&you){mPush();mT(q.x,.3,q.z);mS(8,1,8);draw(MESH.ring,{c:[.6,1,.7],unlit:true});mPop()}
 drawSkater({id:'reg'+i,ch:skCh(c,'st'+(i%6)),x:q.x,z:q.z,yaw:L.hold&&you?Math.atan2(you.x-q.x,you.z-q.z):q.yaw,st:L.hold?'stand':'skate',t:time,spd:q.spd,nowpn:L.hold?1:0})}}
/* the hub: the nearest regular within reach stops and talks; the others keep going */
function regNear(y){let best=null,bd=17;for(let i=0;i<LAPS.length;i++){const q=lapsOf(i),d=hyp(q.x-y.x,q.z-y.z);if(d<bd){bd=d;best=i}}
 for(let i=0;i<LAPS.length;i++)LAPS[i].hold=i===best;HUBR=best===null?null:{i:best,R:regOf(best)};return HUBR}
function regRelease(){for(const L of LAPS)L.hold=false;HUBR=null}
function regChallenge(i){const R=regOf(i),me=myCh();if(!CHX[R.id])return;sfx('ok');regRelease();
 startGame({mode:'p1',tier:0,cap:R.id,bet:0,boost:-1,pond:R.id,diff:1})}
const regRec=id=>(S.pr&&S.pr[id])||[0,0];

/* fireworks: a rocket goes up in front of the camera, bursts into a ring of colour and droops */
const FWK=[];let FWT=0;
function fireworks(n){for(let i=0;i<n&&FWK.length<8;i++)FWK.push({t:-i*.38,c:BULB[(Math.random()*5)|0],c2:BULB[(Math.random()*6)|0],n:WQ()?40:20,sd:rnd(-.5,.5),d:rnd(160,230)})}
/* where it goes is worked out in the frame it first draws, from the camera actually in use: upper part of the picture, off to one side */
function fwPlace(w){const e=RN.eye,f=RN.fwd,r=RN.right,l=hyp(f[0],f[2])||1,d=w.d,sx=(w.sd<0?-1:1)*(.25+Math.abs(w.sd))*d*.75;
 w.x=e[0]+f[0]/l*d+r[0]*sx;w.z=e[2]+f[2]/l*d+r[2]*sx;w.placed=1;
 /* the height that puts the burst about a third of the way down the picture */
 let best=90,bd=1e9;for(let h=18;h<=220;h+=6){const q=project(w.x,h,w.z);if(!q)continue;const dd=Math.abs(q.y-VH*.34);if(dd<bd){bd=dd;best=h}}w.h=best}
function drawFireworks(){const dt=Math.min(.05,Math.max(0,time-FWT));FWT=time;if(RN.mir)return;
 for(let i=FWK.length-1;i>=0;i--){const w=FWK[i];w.t+=dt;if(w.t<0)continue;if(!w.placed)fwPlace(w);if(w.t>2.9){FWK.splice(i,1);continue}
  if(w.t<.9){const u=w.t/.9,y=w.h*(1-(1-u)*(1-u));sprite(w.x,y,w.z,3,[1,.9,.6],.95,true);sprite(w.x,y-5,w.z,2,[1,.6,.3],.5,true);continue}
  const k=w.t-.9,r=62*(1-Math.exp(-3.2*k)),a=Math.max(0,1-k/2),dr=7*k*k;if(k<.15)sprite(w.x,w.h,w.z,60*(1-k/.15),[1,.95,.8],.7,true);
  for(let j=0;j<w.n;j++){const ph=j*2.39996,zz=1-2*(j+.5)/w.n,rr=Math.sqrt(1-zz*zz),dx=Math.cos(ph)*rr,dy=zz,dz=Math.sin(ph)*rr;
   const tw=k>1.1?.6+.4*Math.sin(time*30+j):1;sprite(w.x+dx*r,w.h+dy*r-dr,w.z+dz*r,5,j%3?w.c:w.c2,a*tw,true);if(j%2)sprite(w.x+dx*r*.55,w.h+dy*r*.55-dr,w.z+dz*r*.55,3.4,w.c2,a*.8*tw,true)}}}

/* everything above, for whichever venue is up; called between the rink and frameEnd */
function worldFx(o){o=o||{};const s=skyOf();if(!s)return;
 if(s.aurora)aurora();
 if(s.fire){draw(wm2().pond);bonfire()}
 if(s.lights)stringLights();
 if(s.shafts)shafts(s.shafts);
 if(s.snow&&!o.nosnow)snowfall();
 drawFireworks()}
/* a soft vignette over the picture: the edges fall off like a broadcast camera */
let VIG=null;
function vignette(){if(S.set.gfx===1||S.set.gfx===0&&NG.ok&&NG.lvl>0)return;const k=VW+'x'+VH;if(!VIG||VIG.k!==k){const g=hx.createRadialGradient(VW/2,VH*.48,Math.min(VW,VH)*.35,VW/2,VH/2,Math.hypot(VW,VH)*.62);
  g.addColorStop(0,'rgba(4,2,12,0)');g.addColorStop(1,'rgba(4,2,12,.42)');VIG={k,g}}
 hx.fillStyle=VIG.g;hx.fillRect(0,0,VW,VH)}

/* NEXT-GEN film grade per venue: saturation, contrast, shadow and highlight tints, bloom (near, wide, streak), the bloom threshold */
const GRADE={
 pond:Object.assign({},NGG,{sat:1.1,con:.18,sh:[.92,.96,1.08],hi:[1.02,1,.97],bk:[.45,.6,.16],stc:[.55,.7,1],th:.42,vg:.46}),
 lot:Object.assign({},NGG,{sat:1.06,con:.2,sh:[.96,.95,1.04],hi:[1.04,1,.94],bk:[.4,.55,.12],stc:[1,.7,.45],th:.45}),
 cage:Object.assign({},NGG,{sat:.96,con:.24,sh:[.94,.96,1.06],hi:[1.04,1.01,.98],bk:[.36,.45,.1],stc:[.7,.6,1],th:.5,vg:.5,gr:.022}),
 dome:Object.assign({},NGG,{sat:1.14,con:.12,sh:[.97,.98,1.04],hi:[1.02,1,.98],bk:[.36,.45,.22],stc:[.6,.78,1],th:.5,vg:.34})};

/* the cut-up ice: every match starts on a fresh sheet (see iceCut in sim.js) */
const ICECUT=decalNew(7000,75),ICESNOW=decalNew(1200,35);
function cutsReset(){decalReset(ICECUT);decalReset(ICESNOW)}
function drawCuts(){decalDraw(ICECUT,false);decalDraw(ICESNOW,true)}
