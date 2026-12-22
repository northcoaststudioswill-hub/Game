/* =====================================================================
   LIGHTSWARM 64 - drawing
   The cartridge's flat field, stood up in 3D. Cartridge (x, y) is world
   (x, 0, y): one cartridge pixel is one world unit, so every range and
   speed in sim.js lands where it always did. The camera hangs behind and
   above the keeper and pulls back on a narrow (portrait) screen so the
   view is at least as wide as the cartridge's 240.

   The dark is moonlight and fog; the keeper's light is a warm pool on the
   grass that shrinks as the light (your life) runs down, like the
   cartridge's cut-out. Buddies are dim until they are lit; their eyes
   glow in the dark.

   The HUD and menus are the cartridge's own layouts, redrawn crisp on
   the HUD canvas in cartridge units (240 wide).
   ===================================================================== */
'use strict';
/* ---------- the HUD's cartridge space ---------- */
let HW=240,HH=300,HK=1,MX=0,CW=240,GT=0;
const FPX=[0,6.5,9,13,17,23];
const FAM='"Arial Black","Avenir Next Heavy","Trebuchet MS",Arial,sans-serif';
function hudSpace(){HK=Math.min(VW/240,VH/250);HW=VW/HK;HH=VH/HK;H=clamp(Math.round(HH),200,420)}
const fnt=sz=>{hx.font='900 '+FPX[sz]+'px '+FAM};
function tw(s,sz){fnt(sz);return hx.measureText(s).width}
function r(c,x,y,w,h){hx.fillStyle=c;hx.fillRect(x,y,w,h)}
function text(s,x,y,sz,col,ol){fnt(sz);hx.textBaseline='top';hx.textAlign='left';if(ol!==null){hx.lineJoin='round';hx.lineWidth=Math.max(1.6,FPX[sz]*.3);hx.strokeStyle=ol||'#141018';hx.strokeText(s,x,y)}hx.fillStyle=col;hx.fillText(s,x,y)}
function ctext(s,y,sz,col,ol){text(s,CW/2-tw(s,sz)/2,y,sz,col,ol)}
/* text squeezed to fit a width, as the cartridge did with g.scale */
function ftext(s,x,y,sz,col,ol,mw){const w=tw(s,sz);if(w<=mw){text(s,x,y,sz,col,ol);return}hx.save();hx.translate(x,0);hx.scale(mw/w,1);text(s,0,y,sz,col,ol);hx.restore()}
function wrap(s,mw,sz){const o=[];let l='';for(const w of String(s).split(' ')){const t=l?l+' '+w:w;if(tw(t,sz)>mw&&l){o.push(l);l=w}else l=t}if(l)o.push(l);return o}
function circ(c,x,y,rad){hx.fillStyle=c;hx.beginPath();hx.arc(x,y,rad,0,7);hx.fill()}
/* a sprout as a flat icon: body, two eyes, a leaf */
function spr2(x,y,t,s){s=s||1;const T=TYPES[t];circ(K,x,y,4.6*s);circ(T.c,x,y,3.6*s);circ(T.l,x-1.2*s,y-1.4*s,1.1*s);r(K,x-1.6*s,y-.6*s,.9*s,1.6*s);r(K,x+.8*s,y-.6*s,.9*s,1.6*s);r('#2c6030',x-.3*s,y-6.4*s,.7*s,2.4*s);circ('#58c048',x+1.4*s,y-6.6*s,1.4*s)}
/* a keeper's face tag: their colour and their initial */
function face(h,x,y,s){r(K,x-1,y-1,s+2,s+2);r(h.col,x,y,s,s);const i=h.n[0],z=s>=18?3:2;text(i,x+s/2-tw(i,z)/2,y+s/2-FPX[z]*.55,z,'#ffffff')}
/* pick tiles and menu rows (the cartridge's tile) */
function tile(x,y,w,h,on){r(on?'#ffd23f':'#14101e',x,y,w,h);r(on?'#fff3b0':'#1f2236',x+1,y+1,w-2,h-2);if(!on)r('#2a2c46',x+1,y+1,w-2,1)}
/* tap targets, registered in cartridge units and stored in HUD units for input.js */
function hb(x,y,w,h,on,set){hitbox((x+MX)*HK,y*HK,w*HK,h*HK,on,set)}

/* ---------- camera and light ---------- */
const VIEWD=()=>clamp(74/(.483*GL3.asp),150,240)*camK();
let camX=0,camZ=0;
const FOGC={hollow:'#0a0826',woods:'#061410',yard:'#16100a',badlands:'#1c0822',block:'#0e0c14',wastes:'#200a04',gloom:'#04141e',thornback:'#140810',tower:'#060a18',peak:'#2a3040'},AMBC={hollow:'#48486e',woods:'#3a5048',yard:'#5a4c40',badlands:'#5a3a60',block:'#4a4858',wastes:'#6a4030',gloom:'#305068',thornback:'#4a3040',tower:'#344068',peak:'#7a8090'};
function lightField(k,pl){ /* k: 0 = the dark, 1 = morning (the Guardian lit) */
 pl=AMBC[pl]?pl:'hollow';const am=mix3(AMBC[pl],'#8a8478',k),am2=mix3(am,'#5a5c74',.35*(1-k));setLight([.62,.9,.34],mix3([.4,.46,.74],[1.05,.96,.82],k),am2.map(v=>v*lerp(.72,1,k)));const d=VIEWD();setFog(k>.5?'#506080':FOGC[pl],d*lerp(1.05,1.4,k),d*lerp(2.1,2.6,k))}
function ground(cx,cz,rx,rf,rb,clear,pl){pl=LAND[pl]?pl:'hollow';const PR=PROPS[pl]||PROP;GL3.gnd={pl,x:cx,z:cz-(rf-rb)/2,R:Math.max(rx,(rf+rb)/2)};scatter(pl,cx,cz,rx,rf,rb);air(pl,cx,cz-(rf-rb)/3,Math.max(rx,(rf+rb)/2)*.95);
 const p0=Math.floor((cx-rx)/72)-1,p1=Math.floor((cx+rx)/72),q0=Math.floor((cz-rf)/72)-1,q1=Math.floor((cz+rb)/72);
 for(let i=p0;i<=p1;i++)for(let j=q0;j<=q1;j++){const p=propAt(i,j);if(!p||!PR[p.k]||(clear&&Math.hypot(p.x-cx,p.z-cz)<clear))continue;if(p.x*p.x+p.z*p.z<2600)continue; /* never on the spot where a run starts */
  const kd=KEYL?Math.hypot(p.x-KEYL.x,p.z-KEYL.z):99,dk=kd<32?.12+.88*clamp((kd-13)/19,0,1):1; /* they duck when the keeper walks through */
  mPush();mT(p.x,0,p.z);mRY(p.ry);if(dk<1)mS(1,dk,1);draw(PR[p.k],{rim:.25});mPop();
  if(p.k===2&&PR===PROP){sprite(p.x,5,p.z,16,[.4,.8,1],.35+.1*Math.sin(GT*2+i),true);if(Math.hypot(p.x-cx,p.z-cz)<130)addLight(p.x,8,p.z,46,'#60c0ff',.7)}}}
function pool(x,z,rad,col,a){if(rad<1)return;mPush();mT(x,.6,z);mS(rad,1,rad);drawT(MESH.flat,{tex:TEXGLOW,c:hex(col),a,unlit:true,glow:true,nocull:true});mPop()}
function ringAt(x,z,rad,col,a,y){if(rad<.5||a<=0)return;mPush();mT(x,(y||.9)+1.2,z);mS(rad*1.12,1,rad*1.12);drawT(MESH.flat,{tex:ringTex(),c:hex(col),a:Math.min(1,a*1.15),unlit:true,glow:true,nocull:true});mPop()}
function zig(pts,col,w){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],c=hex(col);ribbon([a[0],a[1]-w,a[2]],[a[0],a[1]+w,a[2]],[b[0],b[1]+w,b[2]],[b[0],b[1]-w,b[2]],c,c,c,c)}}
const DIM=[.86,.83,.96],FOEC=[1,.97,1.08];

/* ---------- any keeper: the jointed cast, Louie, or one of the rigid ones (the King, Grok, Fable, Astra) ---------- */
const KST={};
function drawKeeper(kind,x,z,yaw,o){if(KSC[kind])o=Object.assign({},o,{scale:(o.scale||1)*KSC[kind]});if(!KMESH[kind])return drawCast(kind,x,z,yaw,o.scale&&kind==='LOUIE'?Object.assign({},o,{scale:o.scale*1.25}):o);
 const S=KST[o.id||kind]||(KST[o.id||kind]={x,z,sp:0,yaw});const dt=ADT,mv=Math.hypot(x-S.x,z-S.z);S.sp=lerp(S.sp,dt>0?mv/dt:0,Math.min(1,dt*10));S.x=x;S.z=z;
 let dy=wrapA(yaw-S.yaw);S.yaw+=dy*Math.min(1,dt*12);if(o.hide)return S;const t=time,run=clamp(S.sp/40,0,1),s=(o.scale||1)*.9;
 let y=o.y||0,sq=1;if(kind==='KING'||kind==='GROK'||kind==='RIBBERT'||kind==='CROWK'){const h=Math.abs(Math.sin(t*(kind==='GROK'?7:9)))*run;y+=h*(kind==='GROK'?3:4);sq=1+(1-run)*.03*Math.sin(t*3)}
 else y+=2+Math.sin(t*2.4)*1.4+(kind==='FABLE'?2:0);
 if(o.cast>=0)sq*=1+.25*Math.sin(Math.min(1,o.cast)*Math.PI);if(o.sup>=0)y+=Math.sin(Math.min(1,o.sup)*Math.PI)*6;
 mPush();mT(x,y,z);mRY(S.yaw);if(kind==='FABLE')mRX(-.15+Math.sin(t*3)*.06);mS(s,s*sq,s);draw(KMESH[kind],o.c?{c:o.c}:o.hurt>=0?{add:.4}:null);mPop();
 if(kind==='ASTRA')for(let i=0;i<3;i++){const a=t*2+i*2.094+(o.cast>=0?o.cast*6:0),rr=12*s+(o.cast>=0?Math.sin(o.cast*3.14)*10:0);mPush();mT(x+Math.cos(a)*rr,y+11*s+Math.sin(t*3+i)*2,z+Math.sin(a)*rr);mRY(-a);mS(s*1.4);draw(MESH.hand);mPop()}
 return S}
/* ---------- the field ---------- */
const A3={aT:9,prevA:0,hurt:9,py:[]};
/* on a tall phone screen the camera sits further out, so the keeper is drawn bigger to match (looks only: hits are the same) */
const keeperK=()=>clamp(1+(VIEWD()/camK()-150)/90*.4,1,1.4);
function heroOpts(N,P){const o={id:'hero',scale:.9*(G.s==='super'?1:keeperK())};if(A3.aT<.55){o.cast=A3.aT/.55;o.act=ACT[N.mvId||N.h.id]}if(N.hurtT>0)o.hurt=clamp(1-N.hurtT/.3,0,1);if(N.cheer>0)o.cheer=1;if(G.s==='super'){o.cast=Math.min(.5,G.su.t*.9);o.act=ACT[N.h.id]==='stomp'||ACT[N.h.id]==='flex'||ACT[N.h.id]==='shout'?'flex':'point'}if(N.spy>0)o.c=[.45,.5,.85];
 if(P.inv>0&&N.hurtT<=0&&A3.aT>.7&&((GT*20)|0)%2&&!N.ch&&N.dome<=0&&!(N.supQ>0))o.hide=1;if(N.dead>1.2)o.hide=1;return o}
function poseM(p){if(!p)return;if(p.lean)mRX(p.lean);if(p.roll)mRZ(p.roll);if(p.w!==1||p.h!==1)mS(p.w,p.h,p.w);if(p.spin){mT(0,5,0);mRX(p.spin);mT(0,-5,0)}}
function buddy(id,x,z,yaw,o){const m=BUDDY[id];if(!m)return;mPush();mT(x,o.y||0,z);mRY(yaw);const sc=(o.s||1)*(BSCALE[id]||1);if(sc!==1)mS(sc);poseM(o.pose);const tn=BTINT[id];if(tn){const c=o.c||[1,1,1];o=Object.assign({},o,{c:[c[0]*tn[0],c[1]*tn[1],c[2]*tn[2]]})}draw(m,o);mPop()}
function eyes(id,x,z,yaw,sz,col,y0){const E=BEYE[id];if(!E)return;const f=[Math.sin(yaw),Math.cos(yaw)],rr=[Math.cos(yaw),-Math.sin(yaw)],y=(y0||0)+E[0]*sz;
 for(const s of[-1,1]){const ex=x+f[0]*E[1]*sz+rr[0]*s*E[2]*sz,ez=z+f[1]*E[1]*sz+rr[1]*s*E[2]*sz;sprite(ex,y,ez,sz>30?4.6:3.4,hex(col),.95,true)}}
/* the other lights on the field, the brightest things first */
function fieldLights(N){const P=N.P,b=N.boss;if(b&&!b.gone)addLight(b.x,34,b.y,120,b.D.shot||'#c060ff',.95);if(N.nk>0)addLight(P.x,60,P.y,420,'#ffffff',N.nk*2);if(N.ob&&N.ob.x!==undefined)addLight(N.ob.x,12,N.ob.y,60,N.ob.k==='dare'?'#ff4040':N.ob.k==='gold'?'#ffc030':'#90f080',1);
 for(const q of N.su)if(q.k==='beamS'||q.k==='trio'){const a=q.ang||0;addLight(P.x+Math.cos(a)*60,14,P.y+Math.sin(a)*60,110,'#ff4030',1.6)}
 for(const f of N.fx)if(f.k==='boom'&&f.rad>30&&LT.n<7)addLight(f.x,16,f.y,f.rad*2.4,'#ffb060',1.5*(1-f.t/.4));for(let i=N.fx.length-1;i>=0&&LT.n<6;i--){const f=N.fx[i];if(f.k==='boom'&&f.rad<=30&&!(N.supQ>2))addLight(f.x,12,f.y,54,'#ffc070',1.1*(1-f.t/.4))}}
const _cpo={tex:null,c:null,a:1,nocull:true};
function cloudPuff(x,y,z,s,c,a){_cpo.tex=puffTex();_cpo.c=c;_cpo.a=a;drawTM(MESH.quad,face4(x,y,z,s,s),_cpo)}
function drawField(dt,closeUp){const N=RN,P=N.P;if(!N)return;
 const k=N.won?clamp(N.won/2.5,0,1):N.wl>0?.42*Math.min(1,N.wl,(8-N.wl)*3):0;lightField(k,N.pl);
 /* camera */
 const sh=N.shake>0?N.shake*8*shakeK():0;camX=lerp(camX,P.x,Math.min(1,dt*9));camZ=lerp(camZ,P.y,Math.min(1,dt*9));if(Math.abs(camX-P.x)>200||Math.abs(camZ-P.y)>200){camX=P.x;camZ=P.y}
 const d=VIEWD(),cx=camX+R(-sh,sh),cz=camZ+R(-sh,sh);
 let cex=1e9,cez=1e9;if(closeUp){const a=Math.atan2(P.fx,P.fy)+closeUp.a;cex=P.x+Math.sin(a)*34;cez=P.y+Math.cos(a)*34;setCam([P.x+Math.sin(a)*34,22,P.y+Math.cos(a)*34],[P.x,11,P.y],.8)}
 else setCam([cx,d*.78,cz+d*.62],[cx,0,cz-8],.9);
 frameBegin();
 /* the keeper's light */
 const lf=N.dead?Math.max(0,1-N.dead/1.2):1,pr=(44+52*(N.hp/N.max)+Math.min(22,N.sw.length*.9)+(N.r.shard?22:0)+(N.h.id==='scout'?18:0)+Math.sin(GT*7)*1.5)*lf;
 const pk=closeUp?.35:1;addLight(P.x,27,P.y,pr*2.05,'#ffc484',1.45*lf*(closeUp?.6:1));KEYL={x:P.x,z:P.y,r:pr*1.75};pool(P.x,P.y,pr*.8,'#ffd890',.07*pk);if(closeUp){const f=Math.atan2(P.fx,P.fy)+closeUp.a+.5;addLight(P.x+Math.sin(f)*36,28,P.y+Math.cos(f)*36,95,'#fff0dc',1.05)}fieldLights(N);
 ground(cx,cz,d*1.1,d*1.9,d*.8,closeUp?60:0,N.pl);
 /* patches, clouds, the post */
 for(const q of N.pt){const kk=Math.min(1,q.t*4)*Math.min(1,(q.dur-q.t)*2);
  if(q.resort){mPush();mT(q.x,0,q.y);mS(1.2);draw(MESH.resort,{add:.08});mPop();pool(q.x,q.y,q.rad*1.2,'#ffd400',.35*kk)}
  else if(q.post){mPush();mT(q.x,0,q.y);draw(MESH.post);mPop();sprite(q.x+5,18,q.y,14,[1,.9,.4],.8,true);pool(q.x,q.y,q.rad*1.2,'#f8e060',.35*kk)}
  else if(q.cl){for(let i=0;i<11;i++){const a=i*2.1+q.x,dd=q.rad*(.15+.65*((i*37)%10)/10),s=q.rad*(.95+.12*Math.sin(GT*2+i));cloudPuff(q.x+Math.cos(a+GT*.4)*dd,s*.26,q.y+Math.sin(a+GT*.3)*dd*.8,s,N.h.id==='gasguy'?[.72,.84,.42]:[.9,.92,1],.34*kk)}}
  else{pool(q.x,q.y,q.rad*1.15,'#b0f090',.4*kk);for(let i=0;i<7;i++){const a=i*.9+q.x,rr=q.rad*(.3+.6*((i*37)%10)/10)*kk;sprite(q.x+Math.cos(a)*rr,3,q.y+Math.sin(a)*rr*.8,4,i%2?[1,1,1]:[1,.9,.4],.8,true)}}}
 /* falling stars: where they will land */
 for(const s of N.st)ringAt(s.x,s.y,s.rad*.8,'#ffc8e8',.5);
 for(const b of N.lob)if(b.u>=0)shadow(b.tx,b.ty,6+b.u*8);
 /* buddies */
 for(const e of N.en){const D=e.D;if(Math.hypot(e.x-cex,e.y-cez)<30||closeUp&&Math.hypot(e.x-P.x,e.y-P.y)<62)continue;if(Math.abs(e.x-P.x)>d*1.3||e.y-P.y>d*.9||P.y-e.y>d*1.9)continue;
  const yaw=Math.atan2(P.x-e.x,P.y-e.y),ps=foePose(e,D.boss&&BIGM[e.id]||BUDDY[e.id]||(e.id==='STONESQUIRE'?MESH.squire:e.id==='BOTTIEPRIME'?MESH.prime:null),dt,P),hop=ps.y+(e.hopY||0),ln=Math.sin(ps.lean)*D.sz*.55,fx=Math.sin(yaw)*ln,fz=Math.cos(yaw)*ln;
  if(D.boss){if(e.id==='PYTHORN')drawBoss(e,yaw);else if(BIGM[e.id]||e.id==='STONESQUIRE'||e.id==='BOTTIEPRIME'||e.id==='ALGORITHM')drawBig(e,yaw,ps);else{buddy(e.id,e.x,e.y,yaw,{y:hop,c:e.fl>0?WHITE:FOEC,add:e.fl>0?.22:0,s:3,rim:.5,an:ps.an,pose:ps});eyes(e.id,e.x+fx,e.y+fz,yaw,D.sz,'#ff70a0',hop)}continue}
  shadow(e.x,e.y,D.sz*.34);
  if(D.wisp){const by=6+Math.sin(GT*3+e.a)*2;buddy(e.id,e.x,e.y,yaw,{y:by,unlit:true,add:.25});sprite(e.x,by+10,e.y,30,[1,.92,.55],.55+.2*Math.sin(GT*6),true);pool(e.x,e.y,26,'#f8e896',.3);continue}
  const o={y:hop,c:e.fl>0?WHITE:e.gold?[1.7,1.35,.35]:FOEC,add:e.gold?[.2,.14,0]:e.fl>0?[.42,.36,.28]:e.stun>0?[.05,.08,.02]:0,rim:.55,an:ps.an,pose:ps};buddy(e.id,e.x,e.y,yaw,o);
  if(((e.a*1.3)|0)%9!==0)eyes(e.id,e.x+fx,e.y+fz,yaw,D.sz,D.elite?'#ff70a0':'#c890ff',hop);
  if(EMOJI[e.id])emo(EMOJI[e.id][((e.a*.5)|0)%EMOJI[e.id].length],e.x,D.sz*.95+hop+4,e.y,D.elite?16:9)}
 /* the swarm */
 const fy=Math.atan2(P.fx,P.fy);
 for(const s of N.sw){const hop=N.cheer>0?Math.abs(Math.sin(GT*11+s.i*.9))*5:s.mv?Math.abs(Math.sin(GT*10+s.a*3))*1.6:0;shadow(s.x,s.y,3.2,.3);const ev=N.evo&&N.evo[s.t];drawBud(s.t,s.x,s.y,fy,hop,ev?1.2:.85,ev?{add:.1}:null);if(ev)sprite(s.x,6,s.y,12,hex(TYPES[s.t].l),.3,true)}
 if(N.w[2]){const lv=N.w[2],n=lv>=5?6:lv>=4?5:lv>=2?4:3,rad=lv>=3?40:31,sp=lv>=5?3.6:2.7;for(let i=0;i<n;i++){const a=N.t*sp+i*TAU/n,x=P.x+Math.cos(a)*rad,z=P.y-1+Math.sin(a)*rad;drawBud(2,x,z,a*3,5,.8);sprite(x,8,z,12,[.4,.7,1],.45,true)}}
 /* friends who walk with you, Louie */
 for(const f of N.fr){const s=(f.sig?13:f.sm?20:30)/EN[f.id].sz,y=Math.abs(Math.sin(GT*8+f.x))*1.4;f._ph=(f._ph||0)+dt*(f.tg?14:8);const wo=walkPose(BUDDY[f.id],{s,add:f.star?[.12,.1,0]:0,rim:.3},f._ph,1,f.cd>.45?1:0);shadow(f.x,f.y,EN[f.id].sz*.3*s);buddy(f.id,f.x,f.y,f.tg?Math.atan2(f.tg.x-f.x,f.tg.y-f.y):(f.fx>0?1.57:-1.57),wo);pool(f.x,f.y,24,'#f8e060',.2)}
 if(N.lou){const L=N.lou;shadow(L.x,L.y,5);drawCast('LOUIE',L.x,L.y,L.fx>0?1.57:-1.57,{id:'lou',scale:.75});if(L.n)sprite(L.x,14,L.y,5,[1,.95,.6],.9,true);pool(L.x,L.y,14,'#ffd890',.2)}
 /* the keeper and the lantern */
 if(!(N.dead>1.2)){shadow(P.x,P.y,6*keeperK());const ho=heroOpts(N,P);drawKeeper(KIND[N.h.id],P.x,P.y,fy,ho);
  const side=P.fx<0?-1:1,kk=ho.scale/.9,lx=P.x+Math.cos(fy)*7*kk*side*-1,lz=P.y-Math.sin(fy)*7*kk*side*-1;if(!ho.hide){mPush();mT(lx,8*kk,lz);mS(kk);draw(MESH.lantern,{unlit:true,add:.15});mPop()}sprite(lx,9*kk,lz,9*kk,[1,.9,.5],.9,true)}
 /* things in flight */
 for(const p of N.pr){if(p.g==='heart'){sprite(p.x,7,p.y,10,[1,.35,.55],.9,true);sprite(p.x,7,p.y,4,[1,.85,.9],1,true)}else if(p.g==='rock'){mPush();mT(p.x,6,p.y);mRY(p.a);mRX(p.a*.7);mS(1.6);draw(MESH.rock);mPop()}
  else if(p.g==='bullet')sprite(p.x,6,p.y,5,[.3,.65,1],1,true);
  else if(p.g==='sprout'){drawBud(4,p.x,p.y,p.a,3,1.1);sprite(p.x,6,p.y,12,[.6,1,.5],.5,true)}
  else if(p.g==='sandwich'){mPush();mT(p.x,6,p.y);mRY(p.a);mS(7,2.4,5);draw(MESH.cube,{c:[.95,.8,.5]});mPop();sprite(p.x,6,p.y,10,[1,.9,.5],.4,true)}
  else if(p.g==='page'){sprite(p.x,6,p.y,6,[1,.97,.9],.95,false);sprite(p.x,6,p.y,10,[.6,.3,1],.4,true)}
  else if(PGLY[p.g]){emo(emoTex(PGLY[p.g]),p.x,8,p.y,9);sprite(p.x,6,p.y,12,[1,.95,.7],.35,true)}
  else if(p.g==='note'){sprite(p.x,6,p.y,12,[1,.6,.2],.9,true);sprite(p.x,6,p.y,5,[1,1,1],1,true)}else{drawBud(0,p.x,p.y,p.a,4,.55);sprite(p.x,6,p.y,10,[1,.6,.25],.55,true)}}
 for(const b of N.lob){if(b.u<0)continue;const u=b.u,x=lerp(b.sx,b.tx,u),z=lerp(b.sy,b.ty,u),y=Math.sin(u*Math.PI)*(b.rock?70:46)+4+(b.rock?(1-u)*60:0);
  if(b.rock===4){emo(emoTex(b.g||'💥'),x,y,z,13);sprite(x,y,z,12,[1,.6,.2],.6,true)}else if(b.rock===5){mPush();mT(x,y-10,z);mS(1.2);draw(MESH.resort,{add:.1});mPop();sprite(x,y+30,z,40,[1,.85,.3],.5,true)}else if(b.rock===2){mPush();mT(x,y,z);mS(2.2,3.4,2.2);draw(MESH.cube,{c:[.67,.7,.75]});mPop();sprite(x,y+5,z,8,[1,.6,.2],.9,true)}else if(b.rock===3){mPush();mT(x,y-6,z);mRY(u*6);mS(.55);draw(KMESH.GROK);mPop()}else if(b.rock){mPush();mT(x,y,z);mRY(u*9);mS(2.4);draw(MESH.rock);mPop()}else drawBud(1,x,z,u*12,y-3,.8)}
 for(const s of N.st){const y=4+s.t*260;if(s.g){emo(emoTex(s.g),s.x,y,s.y,11);sprite(s.x,y,s.y,14,s.c?hex(s.c):[1,.55,.85],.5,true)}else{sprite(s.x,y,s.y,9,[1,.55,.85],.95,true);sprite(s.x,y+10,s.y,4,[1,.85,.95],.6,true)}}
 for(const q of N.ep)sprite(q.x,7,q.y,6,q.c?hex(q.c):[.75,.38,1],1,true);
 for(const z of N.zl){const pts=z.pts.map((p,i)=>[p[0]+(i?R(-2,2):0),7+(i?R(-2,2):0),p[1]+6]);zig(pts,'#fff8a0',1.2*z.t/.2*1.5);for(const p of pts)sprite(p[0],p[1],p[2],10,[1,.97,.6],.6,true)}
 for(const m of N.mo){const b=m.v>2,my=4.4+Math.sin(m.a)*1.5;mPush();mT(m.x,my,m.y);mRY(m.a*1.5);mS(b?1.5:.95);draw(MESH.gem,{add:[.35,.26,.05],rim:.5});mPop();sprite(m.x,my,m.y,b?10:6,[1,.8,.3],.45,true);if(b)sprite(m.x,4,m.y,14,[1,.95,.6],.3,true)}
 for(const it of N.it){const y=Math.abs(Math.sin(it.t*4))*3;mPush();mT(it.x,y,it.y);mRY(GT);draw(it.k==='berry'?MESH.berry:MESH.chest,{add:.1});mPop();pool(it.x,it.y,15,it.k==='berry'?'#ff8aa0':'#f8e060',.35)}
 for(const p of N.pa)sprite(p.x,5+Math.max(0,p.l)*14,p.y,2.5,hex(p.c),.9,true);
 /* effects */
 for(const f of N.fx){
  if(f.k==='thump'||f.k==='star')ringAt(f.x,f.y,f.rad*(.4+f.t*1.5),f.k==='star'?'#ffc8e8':'#dce2ea',1-f.t/.4);
  else if(f.k==='poof'){for(let i=0;i<3;i++)sprite(f.x+(i-1)*f.t*40,10,f.y,4,[1,.95,.6],1-f.t/.4,true)}
  else if(f.k==='lvl'){const q=f.t/.4;ringAt(f.x,f.y,10+q*46,'#a8f080',1-q);for(let i=0;i<8;i++){const a=i*.785;sprite(f.x+Math.cos(a)*(8+q*40),6+q*12,f.y+Math.sin(a)*(8+q*40),3,[1,.9,.4],1-q,true)}}
  else if(f.k==='calm'){const dd=Math.hypot(f.ax,f.ay)||1,run=Math.max(0,f.t-.35),x=f.x+f.ax/dd*run*95,z=f.y+f.ay/dd*run*95,hop=f.t<.35?Math.abs(Math.sin(f.t/.35*Math.PI*2))*5:Math.abs(Math.sin(GT*12))*2,sc=clamp((1.1-f.t)*2.2,0,1);
   if(sc>.05){const D=EN[f.id];if(D&&D.boss){}else buddy(f.id,x,z,Math.atan2(f.ax,f.ay),{y:hop,s:sc,add:f.t<.07?.8:.12});pool(x,z,(f.big?70:26)*Math.max(0,1-f.t),'#fff0c0',.35)}
   if(f.t<.5)for(let i=0;i<2;i++)sprite(x+(i?3:-3),(f.sz||18)*.9+f.t*20,z,4,[1,.35,.55],1-f.t*2,true)}}
 if(N.ring){const q=N.ring,kk=q.t/.35;ringAt(P.x,P.y,q.rad*(.3+.7*kk),q.col,1-kk);pool(P.x,P.y,q.rad*1.2,q.col,.3*(1-kk))}
 if(N.wh>0)ringAt(P.x,P.y,86*(1-N.wh/.5)+8,'#fff8a0',N.wh/.5);
 if(N.ch){const f=Math.min(1,N.ch.t/.4);pool(P.x+N.ch.dx*(18+f*62),P.y+N.ch.dy*(18+f*62),46,'#ffd890',.4)}
 if(N.dome>0||(N.h.id==='bibi'&&N.domeCd<=0)){mPush();mT(P.x,0,P.y);mS(N.dome>0?16:13);drawT(MESH.dome,{c:[.66,.78,1],a:N.dome>0?.3+.12*Math.sin(GT*20):.12,unlit:true});mPop()}
 if(N.bigDome>0){mPush();mT(P.x,0,P.y);mS(50,36,50);drawT(MESH.dome,{c:[.66,.78,1],a:.2+.08*Math.sin(GT*12),unlit:true});mPop();ringAt(P.x,P.y,50,'#e0f0ff',.7)}
 /* supers out on the field */
 for(const q of N.su){
  if(q.k==='bikes')for(const b of q.pts){mPush();mT(b[0],0,b[1]);mRY(Math.atan2(q.dx,q.dy));draw(MESH.bike);mPop();sprite(b[0]+q.dx*10,10,b[1]+q.dy*10,12,[1,.95,.7],.8,true);pool(b[0],b[1],26,'#ffd890',.35)}
  else if(q.k==='wisp'){buddy('LANTERNWISP',q.px,q.py,0,{y:6,unlit:true,add:.3});sprite(q.px,16,q.py,40,[1,.92,.55],.6,true);pool(q.px,q.py,40,'#f8e896',.4)}
  else if(q.k==='truck'){mPush();mT(q.px,0,q.py);mRY(q.dir>0?0:Math.PI);draw(q.yuk?MESH.yukon:MESH.truck);mPop();pool(q.px,q.py,44,'#ffd890',.3)}
  else if(q.k==='plane'&&q.zoom){const hd=q._x!==undefined?Math.atan2(q.px-q._x,q.py-q._z):0;q._x=q.px;q._z=q.py;drawCast('LOUIE',q.px,q.py,hd,{id:'zoom',scale:1.1});pool(q.px,q.py,30,'#ffd890',.3);sprite(q.px,6,q.py,18,[1,.8,.4],.3,true)}
  else if(q.k==='plane'){const hd=q._x!==undefined?Math.atan2(q.px-q._x,q.py-q._z):0;q._x=q.px;q._z=q.py;mPush();mT(q.px,16,q.py);mRY(hd);mS(1.6);drawT(MESH.plane,{nocull:true,a:1});mPop();drawCast('LOUIE',q.px,q.py,hd,{id:'plane',scale:.5,y:16});pool(q.px,q.py,44,'#ffd890',.3)}
  else if(q.k==='tantrum'&&q.hands){for(let i=0;i<3;i++){const a=i*2.094+q.t,x=P.x+Math.cos(a)*40,z=P.y+Math.sin(a)*40,j=Math.abs(Math.sin(q.t*12.6+i))*30;mPush();mT(x,j,z);mS(5);draw(MESH.hand);mPop();if(j<4)ringAt(x,z,26,'#ffd400',.6)}}
  else if(q.k==='tantrum'){const j=Math.abs(Math.sin(q.t*12.6))*8;drawCast('RUBY',P.x+16,P.y,0,{id:'ruby',scale:.5,y:j,hurt:j<2?.5:-1})}
  else if(q.k==='dab'){const kk=Math.min(1,q.t*2)*Math.min(1,(q.dur-q.t))*1.1;for(let i=0;i<20;i++){const a=i*2.1+3,dd=150*(.12+.75*((i*37)%19)/19),s=66+Math.sin(GT*2+i)*8;cloudPuff(P.x+Math.cos(a+GT*.4)*dd,s*.25,P.y+Math.sin(a+GT*.3)*dd*.8,s,[.92,.93,1],.3*kk)}}
  else if(q.k==='wave'){ringAt(P.x,P.y,q.rr||1,'#78b8f8',Math.max(0,1-q.t/q.dur));ringAt(P.x,P.y,(q.rr||1)+4,'#e0f8ff',Math.max(0,1-q.t/q.dur)*.7,3)}}
 drawChaos3D(N);
 if(N.won&&N.won>.6){const y=22+Math.min(60,N.won*14);mPush();mT(P.x,y,P.y);mRY(GT*2);draw(MESH.sigil,{unlit:true,add:.2});mPop();sprite(P.x,y,P.y,30,[1,.9,.5],.6,true)}
 frameEnd()}
/* a camera-facing picture (the hallucinations' emoji) */
/* what used to be a flat emoji is a turning model now, when there is one for it (things.js) */
function emo(tex,x,y,z,s){const m=tex.g&&GLM[tex.g];if(m){mPush();mT(x,y,z);mRY(GT*3.4+(x+z)*.02);mRX(.25);mS(s*.135);draw(m,{rim:.45,add:.07});mPop();return}
 drawTM(MESH.quad,face4(x,y,z,s,s),{tex,a:1,unlit:true,nocull:true})}
/* the other Guardians: one big model each */
function drawBig(e,yaw,ps){const o={c:e.fl>0?WHITE:FOEC,add:e.fl>0?.22:0,rim:.45,an:ps.an},m=BIGM[e.id]||(e.id==='STONESQUIRE'?MESH.squire:e.id==='BOTTIEPRIME'?MESH.prime:MESH.algo),bob=e.id==='BOTTIEPRIME'?6+Math.sin(GT*2)*3:e.id==='ALGORITHM'?8+Math.sin(GT*1.5)*4:ps.y+(e.hopY||0);
 shadow(e.x,e.y,26);mPush();mT(e.x,bob,e.y);mRY(e.id==='ALGORITHM'?yaw*.6:yaw);mS(BIGS[e.id]||(e.id==='ALGORITHM'?1.1:1));poseM(ps);draw(m,o);mPop();
 eyes(e.id,e.x,e.y,yaw,64,'#ff70a0',bob);pool(e.x,e.y,34,e.D.shot||'#c060ff',.18);
 if(e.id==='BOTTIEPRIME'){sprite(e.x-9,bob,e.y,10,[.34,.72,1],.8,true);sprite(e.x+9,bob,e.y,10,[.34,.72,1],.8,true)}
 if(e.id==='ALGORITHM'){for(let i=0;i<3;i++)ringAt(e.x,e.y,40+i*10,['#ff2e88','#ffd400','#40a0ff'][i],.5,20+bob+i*8+Math.sin(GT*2+i)*4);const L=['👍','❤️','🔔','📉','💬','👀'];if(!EMOJI._algo)EMOJI._algo=L.map(s=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='48px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,32,36);return mkTex(c,true)});
  for(let i=0;i<6;i++){const a=GT*1.2+i*1.047;emo(EMOJI._algo[i],e.x+Math.cos(a)*44,40+bob,e.y+Math.sin(a)*44,10)}}
 if(e.ph===1&&e.cx!==undefined){const c=[1,.2,.45],a=.25+.2*Math.sin(GT*30),cc=[c[0]*a,c[1]*a,c[2]*a],px=-e.cy*6,pz=e.cx*6,x1=e.x+e.cx*170,z1=e.y+e.cy*170;ribbon([e.x-px,1,e.y-pz],[e.x+px,1,e.y+pz],[x1+px,1,z1+pz],[x1-px,1,z1-pz],cc,cc,cc,cc)}}
/* PYTHORN: one head, a body that follows the path the head took */
function drawBoss(e,yaw){const T=A3.py,last=T[0];if(!last||Math.hypot(last[0]-e.x,last[1]-e.y)>3){T.unshift([e.x,e.y]);if(T.length>90)T.length=90}
 const hd=(e.ph===2||e.ph===1)&&e.cx!==undefined?Math.atan2(e.cx,e.cy):yaw,o={c:e.fl>0?WHITE:DIM,add:e.fl>0?.6:0};
 /* segments, every 10 units along the path */
 let acc=0,want=10,n=0;for(let i=1;i<T.length&&n<13;i++){const a=T[i-1],b=T[i];acc+=Math.hypot(a[0]-b[0],a[1]-b[1]);if(acc>=want){want+=10;n++;const s=1.25-n*.05;shadow(b[0],b[1],8*s);mPush();mT(b[0],Math.abs(Math.sin(GT*4+n*.7))*1.5,b[1]);mS(s);draw(MESH.pySeg,o);mPop()}}
 shadow(e.x,e.y,14);mPush();mT(e.x,0,e.y);mRY(hd);mS(1.25);draw(MESH.pyHead,o);mPop();
 eyes('PYTHORN',e.x,e.y,hd,64*1.25*.6,'#ff70a0');pool(e.x,e.y,30,'#c060ff',.18);
 if(e.ph===1){const c=[1,.2,.45],a=.25+.2*Math.sin(GT*30),cc=[c[0]*a,c[1]*a,c[2]*a],px=-e.cy*5,pz=e.cx*5,x1=e.x+e.cx*170,z1=e.y+e.cy*170;ribbon([e.x-px,1,e.y-pz],[e.x+px,1,e.y+pz],[x1+px,1,z1+pz],[x1-px,1,z1-pz],cc,cc,cc,cc)}}

/* ---------- the camp: the menus' backdrop. The keeper in a pool of light, the swarm about, eyes in the dark ---------- */
function drawCamp(dt,hid,ny,dist,swarm,el,pl){const h=heroOf(hid);lightField(0,pl);const a=GT*.12,d=dist||70,e=el===undefined?.55:el,cy=9-ny*d*.45;
 setCam([Math.sin(a)*d,cy+d*e,Math.cos(a)*d],[0,cy,0],.84);frameBegin();addLight(5,26,9,130+Math.sin(GT*2)*3,'#ffc484',1.5);KEYL={x:0,z:0,r:110};ground(0,0,190,260,200,70,pl);shadow(0,0,7,.4);
 
 if(swarm!==0)for(let i=0;i<13;i++){const aa=i*2.4+Math.sin(GT+i)*.4,dd=12+Math.sqrt(i+.6)*7;shadow(Math.cos(aa)*dd*1.3,Math.sin(aa)*dd,3.2,.3);drawBud([0,2,3,1,4,5][i%6],Math.cos(aa)*dd*1.3,Math.sin(aa)*dd,aa+1.57,Math.abs(Math.sin(GT*8+i))*1.5,.85)}
 for(let i=0;i<14;i++){const aa=i*1.9+GT*.25,dd=84+((i*29)%34);if(((GT*1.1+i)|0)%7===0)continue;const x=Math.cos(aa)*dd,z=Math.sin(aa)*dd,c=i%5?[.78,.56,1]:[1,.44,.63];sprite(x-1.4,8,z,2.6,c,.95,true);sprite(x+1.4,8,z,2.6,c,.95,true)}
 drawKeeper(KIND[h.id],0,0,a,{id:'camp-'+h.id,scale:.8});mPush();mT(5,8,2);draw(MESH.lantern,{unlit:true,add:.15});mPop();sprite(5,9,2,9,[1,.9,.5],.9,true);
 frameEnd()}

/* ---------- 3D per state ---------- */
function drawScene(dt){GT=G.t;const s=G.s;ADT=s==='cards'||s==='pause'?0:dt;
 if(RN&&RN.h&&A3.prevA<RN.aCd-.1)A3.aT=0;if(RN)A3.prevA=RN.aCd;A3.aT+=dt;
 if(s==='play'||s==='cards'||s==='pause')drawField(s==='play'?dt:0);
 else if(s==='super'){const u=G.su;drawField(0,{a:.9-u.t*.35})}
 else if(s==='place'){const op=PLACES.filter(placeOpen),p=op[G.li]||op[0];drawCamp(dt,G.hid,.2,80,0,.18,p&&p.id)}
 else if(s==='pick'){const h=HERO[G.si];drawCamp(dt,heroOpen(h)?h.id:SV.hero,.2,80,0,.18)}
 else drawCamp(dt,SV.hero,s==='title'?.35:0,s==='title'?150:120)}

/* ---------- HUD ---------- */
function drawHud(){hx.setTransform(1,0,0,1,0,0);hx.clearRect(0,0,hudCv.width,hudCv.height);HIT=[];hudSpace();
 hx.setTransform(hudS*HK,0,0,hudS*HK,0,0);MX=0;CW=HW;
 switch(G.s){case 'play':hudPlay();break;case 'cards':hudPlay(1);menuCards();break;case 'pause':hudPlay(1);menuPause();break;case 'super':menuSuper();break;
  default:{r('rgba(8,6,24,'+(G.s==='title'?0:G.s==='pick'||G.s==='place'||G.s==='codex'?.35:.74)+')',0,0,HW,HH);MX=(HW-240)/2;CW=240;hx.translate(MX,0);
   (XDRAW[G.s]||({title:menuTitle,story:menuStory,how:menuHow,pick:menuPick,place:menuPlace,trail:menuTrail,shop:menuShop,report:menuReport})[G.s])()}}}
function hudPlay(under){const N=RN,M=mul(),W=HW;if(!N)return;
 /* projected words: what buddies say going home, the keeper's own line */
 {const seen=new Set();for(const f of N.fx)if(f.k==='txt'){if(N.supQ>0){if(seen.has(f.s))continue;seen.add(f.s)}const p=project(f.x,14+f.t*14,f.y);if(p)text(f.s,p.x/HK-tw(f.s,1)/2,p.y/HK,1,f.c)}}
 if(!under&&N.say&&!N.ban&&!N.dead){const p=project(N.P.x,30,N.P.y);if(p){const s=N.say.s,w2=Math.min(W-6,tw(s,1)+8),px=p.x/HK,py=p.y/HK,bx=Math.max(3,Math.min(W-w2-3,px-w2/2)),by=Math.max(46,py-16);hx.globalAlpha=Math.min(1,N.say.t*4);
  r(K,bx-1,by-1,w2+2,13);r('#ffffff',bx,by,w2,11);r('#ffffff',px-1,by+11,3,3);ftext(s,bx+4,by+2,1,'#281c30',null,w2-8);hx.globalAlpha=1}}
 const fl=N.fx.find(f=>f.k==='flash');if(fl){hx.globalAlpha=Math.max(0,1-fl.t/.4);r('#ffffff',0,0,W,HH);hx.globalAlpha=1}
 hudChaos(N,W);
 if(N.hurtT>0)r('rgba(255,60,90,'+(N.hurtT*.8).toFixed(2)+')',0,0,W,HH);
 if(N.hp<N.max*.3&&!N.dead&&!N.won){const a=(.12+.08*Math.sin(GT*8)).toFixed(2),c='rgba(255,60,90,'+a+')';r(c,0,0,W,3);r(c,0,HH-3,W,3);r(c,0,0,3,HH);r(c,W-3,0,3,HH)}
 /* top bar: xp, light, super, clock, calm */
 r(K,0,0,W,3);r('#3a3060',0,0,W,2);r('#a8f080',0,0,W*Math.min(1,N.xp/N.need),2);r('rgba(12,10,24,.72)',0,3,W,22);
 r(K,4,6,5,9);r('#f8e060',5,8,3,6);r('#c04848',5,6,3,2);r(K,12,6,62,8);r('#3a2a2a',13,7,60,6);const f=N.hp/N.max;r(f<.3?'#ff5a6e':'#f8e060',13,7,60*f,6);r('#fff8c0',13,7,60*f,1);
 const sf=Math.min(1,N.sm/N.smNeed),full=sf>=1;r(K,12,15,62,5);r('#2a2040',13,16,60,3);r(full?(((GT*6)|0)%2?'#fff8a0':'#f8a030'):'#c060ff',13,16,60*sf,3);r(full?'#f8e060':'#c060ff',5,16,3,3);
 text('LV'+N.lv,78,5,1,'#a8f080',null);if(N.notes>0)text('NOTES '+Math.ceil(N.notes),78,15,1,'#a8f080',null);
 const tl=N.boss||N.won?'GUARDIAN':mmss(BOSS_AT-N.t);text(tl,W/2+22-tw(tl,2)/2,6,2,N.boss?'#ff70a0':BOSS_AT-N.t<30?'#f8e060':'#ffffff');
 const cs=String(N.calm);text(cs,W-5-tw(cs,2),6,2,'#a8f080');circ('#f85888',W-tw(cs,2)-14,11,2.2);circ('#f85888',W-tw(cs,2)-10,11,2.2);hx.fillStyle='#f85888';hx.beginPath();hx.moveTo(W-tw(cs,2)-16.4,11.6);hx.lineTo(W-tw(cs,2)-7.6,11.6);hx.lineTo(W-tw(cs,2)-12,16);hx.fill();
 if(under)return;
 /* the swarm you have built, and what you carry */
 let x=4;for(let t=0;t<6;t++)if(N.w[t]){const ev=N.evo&&N.evo[t];r(ev?'rgba(90,64,8,.85)':'rgba(12,10,24,.6)',x-1,27,13,16);if(ev)r('#ffd23f',x-1,26,13,1);spr2(x+5.5,37,t,ev?1:.85);for(let i=0;i<N.w[t];i++)r('#f8e060',x+i*2+1,40,1,2);x+=15}
 for(const p of PS)if(N.p[p.id]){r('rgba(12,10,24,.6)',x-1,27,13,16);const s=p.n[0];text(s,x+5.5-tw(s,1)/2,31,1,'#a8f080',null);for(let i=0;i<N.p[p.id];i++)r('#a8f080',x+i*2+1,40,1,2);x+=15}
 for(const q of RL)if(N.r[q.id]&&x<W-14){r('rgba(40,30,8,.7)',x-1,27,13,16);r('#f8e060',x-1,42,13,1);const s=q.n[0];text(s,x+5.5-tw(s,1)/2,31,1,'#f8a030',null);x+=15}
 if(full&&!N.won&&((GT*3)|0)%3){const s=bn('sel')+': '+supName(N.h,N.sk);ctext(s,N.boss?HH-76:HH-56,1,'#f8e060')}
 if(N.pop){const u=N.pop.t,k=u<.15?u/.15*1.3:u<.25?1.3-(u-.15)*3:1,a=Math.min(1,(1.6-u)*3);hx.save();hx.globalAlpha=Math.max(0,a);hx.translate(W/2,N.ob||N.dareT>0?78:62);hx.scale(k,k);text(N.pop.s,-tw(N.pop.s,3)/2,-8,3,'#f8e060','#141018');hx.restore();hx.globalAlpha=1}
 if(N.rad&&!N.dead){const q=N.rad,u=q.t,sl=u<.25?(1-u/.25):u>3.9?(u-3.9)/.3:0,y=HH-68-(N.boss?24:0),X=-sl*W;r(K,X+3,y-1,W-6,22);r('#16222c',X+4,y,W-8,20);face(q.h,X+5,y+1,18);
  text(q.h.n,X+30,y+2,1,'#f8e060',null);if(((u*6)|0)%2)r('#58c048',X+W-12,y+3,4,4);ftext(q.s,X+30,y+11,1,'#ffffff',null,W-38)}
 if(N.boss){const b=N.boss,w=W-40;r(K,19,HH-52,w+2,8);r('#3a2040',20,HH-51,w,6);r('#c060ff',20,HH-51,w*Math.max(0,b.hp/b.max),6);r('#f0c8ff',20,HH-51,w*Math.max(0,b.hp/b.max),1);ctext((EN[PL().g].n||PL().g)+'  DIM GUARDIAN',HH-63,1,'#f0c8ff')}
 /* A and B: what they do and when they are back */
 const btn=(bx,lab,nm,cd,fu,col)=>{const y=HH-40,rd=cd<=0;r(K,bx,y,72,16);r(rd?col:'#2a2238',bx+1,y+1,70,14);if(!rd)r('#4a4068',bx+1,y+1,70*(1-cd/fu),14);text(lab,bx+4,y+2,2,rd?'#fff':'#8f86a8',rd?K:null);ftext(nm,bx+16,y+4,1,rd?'#fff':'#8f86a8',null,52)};
 btn(4,bn('b'),'WHISTLE',N.bCd,12*M.cd,'#3a3050');btn(W-76,bn('a'),N.h.an,N.aCd,N.h.acd*M.cd,'#e23b5e');
 if(N.ban){const b=N.ban,a=Math.min(1,b.t*3,(b.T-b.t)*4),y=HH*.26;hx.globalAlpha=Math.max(0,a);r('rgba(12,10,24,.82)',0,y-4,W,b.b?32:20);r('#f8e060',0,y-4,W,1);r('#f8e060',0,y+(b.b?27:15),W,1);ctext(b.a,y,2,'#f8e060');if(b.b){const s=b.b;if(tw(s,1)>W-8)ftext(s,4,y+15,1,'#ffffff',null,W-8);else ctext(s,y+15,1,'#ffffff',null)}hx.globalAlpha=1}
 if(N.won&&N.won>4.2){hx.globalAlpha=Math.min(1,(N.won-4.2)*2);r('#ffffff',0,0,W,HH);hx.globalAlpha=1}
 if(N.dead>.5){r('rgba(8,6,20,'+Math.min(.8,(N.dead-.5)).toFixed(2)+')',0,0,W,HH);if(N.dead>1){ctext('THE LIGHT WENT OUT',HH/2-10,3,'#c8c0d8');ctext('SKILL ISSUE',HH/2+14,4,'#ff3060','#141018')}}
}

/* ---------- menus (cartridge layouts, 240 wide) ---------- */
function head(t,sub){r('#1d2b18',-MX,0,HW,20);r('#f8e060',-MX,20,HW,1);r(K,-MX,21,HW,1);spr2(10,13,2,.9);text(t,20,5,2,'#f8e060');if(sub)text(sub,235-tw(sub,1),7,1,'#a8f080',null)}
function hint(s,y){ctext(s,y||HH-13,1,'#8f86a8',null)}
function menuTitle0(){const cy=HH*.3;
 ctext('LIGHTSWARM',Math.max(6,cy-70),5,'#f8e060','#403010');ctext('64',Math.max(6,cy-70)+25,3,'#ffd890','#403010');
 ctext('AN EXPEDITION FROM SUNKEEP',Math.max(56,cy-20),1,'#a8f080',null);
 const M=TMENU(),y0=Math.min(HH-M.length*21-22,HH*.56);M.forEach((m,i)=>{const on=i===G.mi,y=y0+i*21;tile(44,y,152,18,on);text(m,120-tw(m,1)/2,y+5,1,on?'#281c30':'#d8d0ec',null);hb(44,y,152,18,on,()=>{G.mi=i})});
 text('SEEDS '+SV.seeds+'   RANK '+krOf(SV.stat.calm)[0],5,HH-14,1,'#f8e060',null);const b=SV.wins?'GUARDIANS LIT '+SV.wins:SV.best.t?'BEST '+mmss(SV.best.t):'ROOTDEEP 64 ENGINE';text(b,235-tw(b,1),HH-14,1,'#8f86a8',null)}
function menuStory(){const p=STORY[G.ip],y=HH*.46;r('rgba(8,6,24,.6)',-MX,y-8,HW,HH-y);
 if(p[1]){r('#f8e060',30,y,tw(p[1],1)+8,12);text(p[1],34,y+3,1,'#281c30',null)}
 wrap(p[0],184,1).forEach((l,i)=>text(l,30,y+18+i*12,1,'#ffffff',null));
 hint(bn('a')+': GO ON    '+bn('b')+': SKIP    '+(G.ip+1)+' / '+STORY.length)}
function menuHow(){head('HOW IT WORKS');const L=['STICK: WALK. THAT IS ALL YOU STEER.','THE SPROUTS THROW LIGHT BY THEMSELVES.','LIT BUDDIES GO HOME CALM AND LEAVE MOTES.','MOTES LEVEL YOU UP: PICK 1 OF 3.',bn('a')+": YOUR KEEPER'S OWN MOVE.",bn('b')+': WHISTLE. CALLS EVERY MOTE, SHOVES THE DARK.',bn('sel')+': YOUR SUPER, WHEN ITS BAR IS FULL.','YOUR LIGHT IS YOUR LIFE. IT SHRINKS AS IT DIMS.','A LV 5 SPROUT AND ITS PAIR FROM HOME EVOLVE.','RED ON THE GROUND: GET OUT OF IT.','AT 5:00 THE GUARDIAN WAKES. LIGHT IT.',"THE KEEPER'S TRAIL OPENS PEOPLE, SPROUTS, ITEMS.",'SEEDS BUY LASTING UPGRADES AT SUNKEEP.',(bn('start'))+': PAUSE.'];
 const dy=Math.min(18,(HH-46)/L.length);L.forEach((l,i)=>{const y=28+i*dy;r('#f8e060',6,y+3,3,3);ftext(l,13,y,1,'#ffffff',null,222)});hint(bn('a')+': BACK')}
function menuPick(){head('WHO CARRIES THE LIGHT?',HERO.filter(heroOpen).length+' / '+HERO.length);const h=HERO[G.si],open=heroOpen(h),C=6,cw=36.6,chh=15,nr=Math.ceil(HERO.length/C),vr=Math.max(3,Math.min(nr,Math.floor((HH-190)/(chh+3)))),sr=Math.floor(G.si/C),r0=Math.max(0,Math.min(nr-vr,sr-((vr/2)|0)));
 if(r0>0)text('^',118,21,1,'#f8e060',null);if(r0+vr<nr)text('v',118,25+vr*(chh+3)-3,1,'#f8e060',null);
 HERO.forEach((q,i)=>{const rw=(i/C)|0;if(rw<r0||rw>=r0+vr)return;const x=5+(i%C)*(cw+1.6),y=25+(rw-r0)*(chh+3),on=i===G.si,un=heroOpen(q);tile(x,y,cw,chh,on);
  if(un){r(q.col,x+2,y+2,3,chh-4);ftext(q.n,x+7,y+4,1,on?'#281c30':'#d8d0ec',null,cw-9);const rk=rankOf(q.id);for(let k=0;k<rk-1;k++)r('#f8a030',x+cw-5-k*4,y+1,3,2)}
  else{const s='?';text(s,x+cw/2-tw(s,2)/2,y+3,2,on?'#281c30':'#585070',null)}
  hb(x,y,cw,chh,on,()=>{G.si=i})});
 let y=25+vr*(chh+3)+8;r('rgba(8,6,24,.78)',-MX,y-6,HW,HH-y+6);
 text(open?h.n:'???',8,y,2,'#f8e060');const rk=rankOf(h.id);if(open){const s='RANK '+rk+' / 5';text(s,232-tw(s,1),y+3,1,'#f8a030',null)}y+=15;
 const line=(s,c,mw=224,x=8)=>{wrap(s,mw,1).forEach(l=>{if(y<HH-26)text(l,x,y,1,c,null);y+=10})};
 line(h.tag,'#a8f080');y+=2;
 if(!open){const q=GOALS.find(o=>o.id===h.goal),[a,b]=q.p(SV.stat);line('ON THE TRAIL: '+q.n,'#ff8aa0');line(q.d+'.','#ffffff');const f=q.f||String;line(f(Math.min(a,b))+' / '+f(b),'#8f86a8')}
 else{spr2(13,y+4,h.st,.8);text('LEADS WITH '+TYPES[h.st].n+' SPROUTS',22,y,1,'#ffffff',null);y+=12;{const sw=SIGW[h.id];if(sw){text('AUTO',8,y,1,'#9ffcff',null);line(sw.n,'#ffffff',200,30)}}line(h.pas,'#d8d0ec');y+=2;
  text(bn('a'),8,y,1,'#ff8aa0',null);line(h.an+': '+h.ad,'#ffffff',200,26);y+=2;const sk=supOf(h);text('SUPER',8,y,1,'#f8e060',null);if(rk>=3){const s2=bn('sel')+': '+supName(h,1-sk);text(s2,232-tw(s2,1),y,1,'#8f86a8',null)}y+=10;line(supName(h,sk)+': '+(sk?h.sd2:h.sd),'#ffffff');y+=2;
  if(BIO[h.id]){const L=wrap(BIO[h.id],224,1);if(y+2+L.length*10<=HH-26){y+=2;line(BIO[h.id],'#c8b8e0')}}
  if(rk<5&&y<HH-26){const c=SV.mast[h.id]||0;line('RANK '+(rk+1)+' AT '+MR[rk]+' CALMED ('+c+'): '+(rk===2?h.s2:MRW[rk].toUpperCase()),'#8f86a8')}}
 if(G.noteT>0){r('#0c0a1c',-MX,HH-28,HW,14);ctext(G.note,HH-26,1,'#ff8aa0',null)}hint(open?bn('a')+': GO    '+bn('b')+': BACK':bn('b')+': BACK')}
function menuTrail(){const n=GOALS.filter(q=>SV.done[q.id]).length;head("KEEPER'S TRAIL",n+' / '+GOALS.length);const rh=31,vis=Math.max(3,Math.floor((HH-56)/rh)),top=cl(G.gi-((vis/2)|0),0,Math.max(0,GOALS.length-vis));
 for(let i=top;i<Math.min(GOALS.length,top+vis);i++){const q=GOALS[i],y=25+(i-top)*rh,on=i===G.gi,dn=!!SV.done[q.id],[a,b]=q.p(SV.stat),f=q.f||String;tile(5,y,230,rh-3,on);hb(5,y,230,rh-3,on,()=>{G.gi=i});
  r(K,9,y+4,9,9);r(dn?'#58c048':on?'#c8b060':'#2a2c46',10,y+5,7,7);if(dn){r('#ffffff',11,y+8,2,2);r('#ffffff',13,y+9,1,2);r('#ffffff',14,y+6,2,4)}
  text(q.n,22,y+4,1,on?'#281c30':dn?'#a8f080':'#f8e060',null);const pg=dn?'DONE':f(Math.min(a,b))+' / '+f(b);text(pg,230-tw(pg,1),y+4,1,on?'#281c30':'#8f86a8',null);
  ftext(q.d,22,y+15,1,on?'#4a3a50':'#a8a0c0',null,206);if(!dn){r(K,22,y+25,206,2);r('#58c048',22,y+25,206*Math.min(1,a/b),2)}}
 const q=GOALS[G.gi];r('#0c0a1c',-MX,HH-30,HW,30);if(G.noteT>0)ctext(G.note,HH-27,1,'#a8f080',null);else ftext('REWARD: '+q.rw.toUpperCase(),Math.max(4,120-tw('REWARD: '+q.rw.toUpperCase(),1)/2),HH-27,1,'#ff8aa0',null,232);hint(bn('a')+': BACK')}
function menuShop(){head('SUNKEEP');const s=String(SV.seeds);text('SEEDS '+s,232-tw('SEEDS '+s,1),7,1,'#f8e060',null);const rh=Math.min(40,Math.floor((HH-52)/UPS.length));
 UPS.forEach((u,i)=>{const y=25+i*rh,on=i===G.ui,lv=SV.up[u.id];tile(5,y,230,rh-3,on);hb(5,y,230,rh-3,on,()=>{G.ui=i});text(u.n,10,y+4,1,on?'#281c30':'#f8e060',null);if(rh>=30)text(u.d,10,y+16,1,on?'#4a3a50':'#a8a0c0',null);
  for(let k=0;k<3;k++){r(K,170+k*8,y+4,6,6);r(k<lv?'#58c048':on?'#c8b060':'#2a2c46',171+k*8,y+5,4,4)}const c=lv>=3?'MAX':String(u.c[lv]);text(c,230-tw(c,1),y+4,1,on?'#281c30':SV.seeds>=u.c[lv]||lv>=3?'#a8f080':'#8f86a8',null)});
 if(G.noteT>0)ctext(G.note,HH-26,1,'#ff8aa0',null);hint(bn('a')+': BUY    '+bn('b')+': BACK')}
function menuCards(){r('rgba(8,6,24,.78)',0,0,HW,HH);MX=(HW-240)/2;CW=240;hx.translate(MX,0);const n=G.cards.length,chh=Math.min(64,Math.floor((HH-62)/Math.max(3,n))),y0=(HH-(n*(chh+4))-34)/2+26;
 const t=G.find?'A FIND FROM THE VALLEY':G.gift?'A GIFT OF LIGHT':'LEVEL '+RN.lv+'!';ctext(t,y0-24,tw(t,3)>232?2:3,'#f8e060');
 G.cards.forEach((c,i)=>{const y=y0+i*(chh+4),on=i===G.ci,sl=Math.max(0,1-((G.ct||0)-i*.07)/.22),ofs=sl*sl*HW;hx.save();hx.translate(ofs,0);tile(8,y,224,chh,on);if(c.k==='r'||c.k==='e'){const gc=c.k==='e'?((GT*5|0)%2?'#ffffff':'#ffd23f'):'#f8a030',gw=c.k==='e'?2:1;r(gc,8,y,224,gw);r(gc,8,y+chh-gw,224,gw)}r(on?'#281c30':'#0c0a1c',12,y+4,22,chh-8);
  if(c.k==='w'||c.k==='e')spr2(23,y+chh/2+2,c.t,c.k==='e'?1.9:1.4);else{const s=c.k==='p'?c.p.n[0]:c.k==='r'?c.r.n[0]:'+';text(s,23-tw(s,2)/2,y+chh/2-5,2,c.k==='r'?'#f8a030':c.k==='b'?'#ff8aa0':'#a8f080',null)}
  text(cardName(c),39,y+5,chh>=50?2:1,on?'#281c30':'#f8e060',null);const s=cardSub(c);if(s)text(s,227-tw(s,1),y+6,1,on?'#a02848':s==='NEW'?'#ff8aa0':'#a8f080',null);
  wrap(cardDesc(c),186,1).slice(0,chh>=50?3:2).forEach((l,k)=>text(l,39,y+(chh>=50?21:17)+k*11,1,on?'#281c30':'#d8d0ec',null));hx.restore();hb(8,y,224,chh,on,()=>{G.ci=i})});
 const f=G.lock>0?'...':bn('a')+': TAKE IT'+(RN.rr>0&&G.cards[0].k!=='b'&&G.cards[0].k!=='r'?'    '+bn('sel')+': REROLL ('+RN.rr+')':'');ctext(f,Math.min(HH-13,y0+n*(chh+4)+3),1,'#c8c0d8',null)}
function menuPause0(){r('rgba(8,6,24,.8)',0,0,HW,HH);MX=(HW-240)/2;CW=240;hx.translate(MX,0);const y=HH*.2;ctext('PAUSED',y,3,'#f8e060');
 ['RESUME','START OVER','GO HOME'].forEach((m,i)=>{const on=i===G.pi;tile(54,y+26+i*21,132,18,on);text(m,120-tw(m,1)/2,y+31+i*21,1,on?'#281c30':'#d8d0ec',null);hb(54,y+26+i*21,132,18,on,()=>{G.pi=i})});
 const N=RN;let yy=y+98;for(let t=0;t<6;t++)if(N.w[t]&&yy<HH-14){spr2(20,yy+4,t,.8);text(WP[t].n+'  LV '+N.w[t],30,yy,1,'#ffffff',null);yy+=12}for(const p of PS)if(N.p[p.id]&&yy<HH-14){text(p.n+'  LV '+N.p[p.id],30,yy,1,'#a8f080',null);yy+=12}for(const q of RL)if(N.r[q.id]&&yy<HH-14){text(q.n,30,yy,1,'#f8a030',null);yy+=12}}
function menuPlace(){head('WHERE TO?',(HERO.find(h=>h.id===G.hid)||{n:''}).n);const op=PLACES.filter(placeOpen),rh=Math.min(56,Math.floor((HH-60)/Math.max(op.length,PLACES.length)));let y=26;
 PLACES.forEach(p=>{const i=op.indexOf(p),open=i>=0,on=open&&i===G.li;tile(5,y,230,rh-3,on);
  if(open){hb(5,y,230,rh-3,on,()=>{G.li=i});text(p.n,10,y+4,1,on?'#281c30':'#f8e060',null);const w=SV.stat.winsAt&&SV.stat.winsAt[p.id];if(w)text('LIT',230-tw('LIT',1),y+4,1,on?'#281c30':'#a8f080',null);
   const g='GUARDIAN: '+(EN[p.g].n||p.g);text(g,10,y+15,1,on?'#a02848':'#ff8aa0',null);if(rh>=44)wrap(p.d,214,1).slice(0,Math.floor((rh-30)/10)).forEach((l,k)=>text(l,10,y+27+k*10,1,on?'#4a3a50':'#a8a0c0',null))}
  else{text('???',10,y+4,1,'#585070',null);const q=GOALS.find(o=>o.id===p.goal);if(q)ftext('ON THE TRAIL: '+q.n,10,y+15,1,'#8f86a8',null,214)}
  y+=rh});
 hint(bn('a')+': GO    '+bn('b')+': BACK')}
/* the super: the cartridge's cut-in (bands in the keeper's colour, the name slamming in), over the keeper in 3D */
const SUPLINE={will:'I JUST HAD AN IDEA.',marcus:'BRO.',erin:'GOOD BOY.',derek:'ON TIME. EVERY TIME.',mama:"RUBY. MOMMY'S BUSY.",corbin:'CAN I GET A KISS?',scout:'WRITING THAT DOWN.',ranger:'MIND YOUR HEADS.',bibi:'THE COALITION HOLDS.',bottie:'OOPS IN ADVANCE.',louie:'WOOF.',king:'KNEEL, LITTLE ONES.',pip:'ALL THE STARS!',elder:'THE ROOTS REMEMBER.',points:'IS THAT A DAB?',grok:'HUNGRY.',fable:'ONCE UPON A TIME.',astra:'I AM ONE OF THE STARS.'};
function menuSuper(){const u=G.su,h=u.h,t=u.t,W=HW,cy=HH/2,e=Math.min(1,t/.16),sl=(1-e)*W*1.4,sn=supName(h,u.k),bh=56;
 /* one band in the keeper's colour, the super's name, who, and their line. Nothing else. */
 hx.globalAlpha=.55*e;r('#08060c',0,0,W,HH);hx.globalAlpha=1;
 hx.save();hx.translate(W/2,cy);hx.rotate(-.12);r(h.col,-W+sl,-bh/2,W*2,bh);hx.globalAlpha=.35;r('#ffffff',-W+sl,-bh/2,W*2,3);hx.globalAlpha=1;hx.restore();
 CW=W;if(t>.16){const z=tw(sn,4)>W-12?3:4;ctext(sn,cy-12,z,'#ffffff','#141018')}
 if(t>.3)ctext(h.n,cy-bh/2-16,1,'#ffffff','#141018');
 if(t>.75){const l=u.k?h.q2:SUPLINE[h.id]||'';if(l)ctext(l,cy+bh/2+14,tw(l,2)>W-8?1:2,'#f8e060','#141018')}
 hb(0,0,W,HH,true,()=>{})}
function menuReport(){const R_=G.rep;head('EXPEDITION REPORT');let y=Math.max(28,HH*.12);
 const PQ=placeOf(R_.pl),gn=(EN[PQ.g].n||PQ.g).toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());ctext(R_.won?(PQ.id==='hollow'?'THE HOLLOW REMEMBERS':'THE '+PQ.sig+' IS HOME'):'THE LIGHT WENT OUT',y,R_.won&&tw('THE '+PQ.sig+' IS HOME',3)>232?2:3,R_.won?'#f8e060':'#c8c0d8');y+=20;
 wrap(R_.won?PQ.rw[R_.first?0:1]:R_.t>=BOSS_AT?'So close. '+gn+' was awake. Louie dragged you home by the collar.':'Louie dragged you home by the collar. The sprouts walked back by themselves.',220,1).forEach(l=>{ctext(l,y,1,'#ffffff',null);y+=11});y+=6;
 [['LASTED',mmss(R_.t)],['BUDDIES CALMED',String(R_.calm)],['LEVEL',String(R_.lv)]].forEach(q=>{tile(30,y,180,15,0);text(q[0],36,y+4,1,'#d8d0ec',null);text(q[1],204-tw(q[1],1),y+4,1,'#f8e060',null);y+=17});
 tile(30,y,180,19,1);text('SEEDS HOME',36,y+6,1,'#281c30',null);const s='+'+R_.seeds;text(s,204-tw(s,2),y+4,2,'#281c30',null);y+=25;
 if(R_.rec.length&&y<HH-40){ctext('NEW RECORD: '+R_.rec.join(', '),y,1,'#ff8aa0',null);y+=13}
 if(R_.kr&&y<HH-40){const k=R_.kr,s='KEEPER RANK '+k[0];text(s,30,y,1,R_.kup?'#f8e060':'#d8d0ec',null);r(K,110,y+2,100,6);r('#2a2c46',111,y+3,98,4);r('#f8a030',111,y+3,98*k[1]/k[2],4);y+=12;if(R_.kup){ctext('RANK UP!  +'+R_.kpay+' SEEDS',y,1,'#f8e060',null);y+=12}}
 if(R_.rank&&y<HH-40){ftext(R_.hero.n+' IS RANK '+R_.rank+': '+MRW[R_.rank-1].toUpperCase(),10,y,1,'#f8a030',null,220);y+=13}
 for(const q of R_.un)if(y<HH-40){r('#1d2b18',10,y-2,220,13);r('#58c048',10,y-2,2,13);ftext('TRAIL: '+q.rw.toUpperCase(),16,y+1,1,'#a8f080',null,212);y+=15}
 let x=120-(R_.w.filter(v=>v).length*14)/2;if(y<HH-40)for(let t=0;t<6;t++)if(R_.w[t]){if(R_.evo&&R_.evo[t])circ('#ffd23f',x+6,y+10,7.5);spr2(x+6,y+10,t,1);x+=14}
 if(G.lock<=0){ctext(bn('a')+': GO AGAIN',HH-28,2,'#f8e060');hint(bn('b')+': SUNKEEP ('+SV.seeds+' SEEDS)    '+bn('sel')+': TITLE',HH-12)}}
