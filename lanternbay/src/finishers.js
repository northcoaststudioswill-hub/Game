/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — four supers restaged
   AIR IS FREE (Gas Guy), FIRST LIGHT (The Elder), GOING LIVE (Nexx) and
   THERE IS ALWAYS ONE MORE (The Algorithm) were rings and beams like
   everyone else's. Each is now its own scene, played in the fight with
   the screen dressed over it. The super names and the fighters' lines are
   theirs; the staging, the chat handles and the chat lines are new.
   ===================================================================== */
'use strict';
function ovSet(k,f,o,T,x){FT.ov=Object.assign({k,f,o,t0:FT.clk,T},x||{})}
let OVC=null;function ovCanvas(){if(!OVC){OVC=document.createElement('canvas')}const w=Math.ceil(VW),h=Math.ceil(VH);if(OVC.width!==w||OVC.height!==h){OVC.width=w;OVC.height=h}return OVC}

/* AIR IS FREE: a pump comes up beside you, the hose goes on, you fill up, and you pop. */
SUPERS.gasguy=function(f,o){f.suEnd=2.9;callout(f,'AIR IS FREE.');const a=dirTo(f,o),side=a+1.5708,px=o.x+Math.sin(side)*15,pz=o.z+Math.cos(side)*15,b0=o.psc||1;
 FT.fx.push({k:'o',fx:'pump',sc:1.8,x:px,z:pz,yaw:side+Math.PI,t:2.4,t0:2.4,rise:1});sfx('thud');
 sDrop(f,o.x,o.z,.05,{track:1,lock:0,r:18,nomark:1,boom:'soft',m:{d:3,stun:2.05,push:0,eff:'stag'}});
 let n=0;for(let i=0;i<30;i++)later(.3+i*.05,()=>{if(o.st==='stag'||o.st==='hit'){n++;o.psc=b0*(1+Math.min(1,n/30)*.85)+Math.sin(n*1.7)*.03;for(let j=0;j<2;j++)FT.fx.push({k:'s',x:px,y:12,z:pz,vx:(o.x-px)*R(2.5,4),vy:R(0,20),vz:(o.z-pz)*R(2.5,4),t:.25,t0:.25,c:'#e8f8ff',s:R(2,4)})}});
 [.6,.95,1.3,1.65].forEach((t,i)=>sDrop(f,o.x,o.z,t,{track:1,lock:.02,r:16,nomark:1,boom:'soft',col:[.9,.97,1],pop:'PSSSH',m:{d:3,stun:.6,push:0,eff:null}}));
 later(1.85,()=>{o.psc=b0});sDrop(f,o.x,o.z,1.85,{track:1,lock:.02,r:18,nomark:1,boom:'big',col:[.9,.97,1],pop:'TWO STARS.',m:{d:15,push:230,eff:'launch'}});
 later(1.86,()=>{glowFx(o.x,14,o.z,70,'#ffffff',.3);spark(o.x,14,o.z,0,1,26,'#e8f8ff',1.6);sfx('boom')})};

/* FIRST LIGHT: the lights go out. He lifts the lantern. It comes down on you. */
SUPERS.elder=function(f,o){f.suEnd=3;ovSet('dark',f,o,2.8);callout(f,'WHEN I WAS YOUR SIZE THIS WAS ALL DARK.');sfx('sup');
 sDrop(f,o.x,o.z,.2,{track:1,lock:.05,r:18,nomark:1,boom:'soft',m:{d:2,stun:1.7,push:0,eff:'stag'}});
 for(let i=0;i<6;i++)later(.5+i*.08,()=>glowFx(f.x,22*f.sc+i*3,f.z,22,'#ffe8a0',.5));
 [1.1,1.3,1.5].forEach(t=>sDrop(f,o.x,o.z,t,{track:1,lock:.02,r:16,nomark:1,boom:'soft',col:[1,.92,.6],m:{d:3.5,stun:.5,push:0,eff:null}}));
 later(1.05,()=>{FT.ov&&(FT.ov.lit=FT.clk);callout(f,'THE LIGHT REMEMBERS.')});
 sDrop(f,o.x,o.z,1.8,{track:1,lock:.05,r:20,nomark:1,boom:'nuke',col:[1,.92,.6],pop:'FIRST LIGHT',m:{d:17,push:130,eff:'launch'}})};

/* GOING LIVE: the stream light locks on and the whole thing is on his phone, with chat. */
const NXCHAT=['W','FIRST','GOJI WRAP CODE??','RATIO','HE DOES NOT WALK ANYWHERE','LINK??','CLIP THAT','HOODIE DROP WHEN','NO WAY','SEND IT'];
SUPERS.nexx=function(f,o){f.suEnd=2.6;ovSet('live',f,o,2.6,{v:400,hearts:[],chat:[]});callout(f,'THIS IS CONTENT.');
 sBeam(f,{r:7,life:1.6,tick:.17,turn:1.6,col:[.4,.95,1],pop:'LIKE',m:{d:4.6,push:40},onHit:r=>{const L=FT.ov;if(!L||L.k!=='live')return;L.v+=r==='hit'?R(900,2400)|0:R(100,300)|0;for(let i=0;i<4;i++)L.hearts.push({t:FT.clk,x:R(-8,8),c:i%2?'#ff4060':'#ff90b0'})}});
 for(let i=0;i<8;i++)later(.15+i*.28,()=>{const L=FT.ov;if(L&&L.k==='live')L.chat.push(i===3?['NEXX','LINK IN BIO.']:i===6?['NEXX','FOUR HUNDRED UNREAD. YOU ARE ONE OF THEM.']:['@'+['goji','wrapz','unread','hoodie','fan','clip','bay','w'][i]+(i*37%90+10),NXCHAT[(i*3+(FT.round||0))%NXCHAT.length]])})};

/* THERE IS ALWAYS ONE MORE: the screen turns into the feed. Every hit is another video. */
SUPERS.algo=function(f,o){f.suEnd=3.1;ovSet('feed',f,o,3.1,{n:0});callout(f,'NOBODY LEAVES. THERE IS ALWAYS ONE MORE.');
 for(let i=0;i<7;i++)sWave(f,.3+i*.36,{spd:150+i*14,col:i%2?'#ff40c0':'#40f0ff',follow:1,heal:.8,pop:i===6?'ONE MORE':'',onHit:r=>{if(FT.ov&&FT.ov.k==='feed'&&r==='hit')FT.ov.n++},
  m:i===6?{d:9,push:150,eff:'launch'}:{d:4.2,push:40,stun:.3}})};

/* the screen over the fight */
function drawOv(){const L=FT.ov;if(!L)return;const e=FT.clk-L.t0;if(e>L.T||FT.phase==='replay'){FT.ov=null;return}const fin=Math.min(1,e*4,(L.T-e)*3),cx=VW/2;
 if(L.k==='dark'){const c=ovCanvas(),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';g.fillStyle='rgba(4,3,10,'+(.9*fin)+')';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-out';
  const hole=(x,y,r)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.8)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()};
  const p=project(L.f.x,18*L.f.sc,L.f.z);if(p)hole(p.x,p.y,34+6*Math.sin(e*5));
  if(L.lit){const k=Math.min(1,(FT.clk-L.lit)*2),q=project(L.o.x,10,L.o.z),top=project(L.o.x,120,L.o.z);if(q){hole(q.x,q.y,30+40*k);if(top)for(let i=0;i<6;i++)hole(lerp(top.x,q.x,i/5),lerp(top.y,q.y,i/5),14+16*k)}}
  g.globalCompositeOperation='source-over';hx.drawImage(c,0,0,VW,VH);
  if(L.lit){const q=project(L.o.x,10,L.o.z),top=project(L.o.x,140,L.o.z);if(q&&top){hx.globalAlpha=.25*fin;hx.fillStyle='#ffe8a0';const w=30;hx.beginPath();hx.moveTo(top.x-w*.4,top.y);hx.lineTo(top.x+w*.4,top.y);hx.lineTo(q.x+w,q.y);hx.lineTo(q.x-w,q.y);hx.fill();hx.globalAlpha=1}}
  return}
 if(L.k==='live'){const w=Math.min(VW*.42,VH*.62),h=VH-24,x=cx-w/2,y=12;hx.globalAlpha=fin;
  r('rgba(6,4,12,.82)',0,0,x-4,VH);r('rgba(6,4,12,.82)',x+w+4,0,VW-x-w-4,VH);r('#1a1a22',x-4,y-4,4,h+8);r('#1a1a22',x+w,y-4,4,h+8);r('#1a1a22',x-4,y-4,w+8,4);r('#1a1a22',x-4,y+h,w+8,4);
  r('#ff2040',x+6,y+6,34,13);text('LIVE',x+23,y+7,1,'#ffffff',null,'center');r('rgba(0,0,0,.55)',x+44,y+6,58,13);text('\u{1F441} '+Math.round(L.v).toLocaleString('en-US'),x+48,y+7,1,'#ffffff',null);
  L.v+=R(3,12);hx.drawImage(PORT[L.f.ch.id],x+w-26,y+4,20,20);
  for(const hh of L.hearts){const u=(FT.clk-hh.t)/1.2;if(u>1)continue;const hx0=x+w-18+hh.x+Math.sin(u*9+hh.x)*5,hy=y+h-60-u*120;hx.globalAlpha=fin*(1-u);text('♥',hx0,hy,2,hh.c,null,'center')}hx.globalAlpha=fin;
  L.chat.slice(-5).forEach((m,i,A)=>{const yy=y+h-14-(A.length-1-i)*13;r('rgba(0,0,0,.45)',x+4,yy-2,w*.78,12);sqText(m[0]+'  '+m[1],x+8,yy,1,w*.74,m[0]==='NEXX'?'#80f0ff':'#ffffff')});
  hx.globalAlpha=1;return}
 if(L.k==='notes'){const w=Math.min(250,VW*.46),x=12,y=46,lh=15,h=40+6*lh;hx.globalAlpha=fin;r('#0a0c10',x-2,y-2,w+4,h+4);r('#e0a820',x-2,y-2,w+4,16);text('PATCH NOTES  v0.0.'+(FT.round||1)+'7',x+4,y,1,'#1a1208',null);
  L.P.slice(0,L.n).forEach((s,i)=>{const last=i===5;text((last?'> ':'- ')+s,x+6,y+20+i*lh,2,last?'#80ff90':i%2?'#ff7090':'#e8e8f0',null)});
  const k=Math.min(1,e/2);r('#202830',x+6,y+h-14,w-12,6);r(L.n>=6?'#80ff90':'#e0a820',x+6,y+h-14,(w-12)*k,6);hx.globalAlpha=1;return}
 if(L.k==='notif'){const w=Math.min(220,VW*.42),x=VW-w-10;hx.globalAlpha=fin;r('#ff3040',x,44,64,16);text(String(Math.min(400,Math.round(e/2.3*400)))+' UNREAD',x+32,46,1,'#ffffff',null,'center');
  L.list.slice(-5).forEach((m,i,A)=>{const u=Math.min(1,(FT.clk-m.t)*6),yy=62+(A.length-1-i)*30,xx=x+(1-u)*(w+20);r('rgba(240,240,248,.93)',xx,yy,w,26);r('#f06828',xx+5,yy+5,16,16);text('V',xx+13,yy+6,2,'#ffffff',null,'center');
   text('VOLT',xx+26,yy+3,1,'#f06828',null);text(m.txt,xx+26,yy+13,1,'#2a2a36',null)});hx.globalAlpha=1;return}
 if(L.k==='feed'){const cw=Math.min(150,VW*.3),ch=VH*.78,gap=10,y0=(VH-ch)/2,scroll=(e*90)%(ch+gap);hx.globalAlpha=fin;r('rgba(10,0,20,.55)',0,0,VW,VH);
  for(const col of[-1,1]){const x=cx+col*(cw+gap)-cw/2;for(let j=-1;j<2;j++){const yy=y0+j*(ch+gap)-scroll*col;r('#120818',x-2,yy-2,cw+4,ch+4);r('#1e0c2a',x,yy,cw,ch);const pi=PORT[L.o.ch.id];if(pi)hx.drawImage(pi,x+cw/2-40,yy+ch*.25,80,80);
    fitText(['ONE MORE','RECOMMENDED FOR YOU','THEY ALWAYS SCROLL BACK.','AUTOPLAY: ON'][(j+2+(col>0?2:0))%4],x+cw/2,yy+ch*.62,2,cw-10,'#ff60d0','center');r('#40f0ff',x+6,yy+ch-12,(cw-12)*((e*.7+j*.3+col)%1),3)}}
  const x=cx-cw/2;r('#ff40c0',x-3,y0-3,cw+6,2);r('#ff40c0',x-3,y0+ch+1,cw+6,2);r('#ff40c0',x-3,y0-3,2,ch+6);r('#ff40c0',x+cw+1,y0-3,2,ch+6);
  ctext('WATCH TIME: '+(4000+L.n*67).toLocaleString('en-US')+' HRS',8,2,'#40f0ff');if(L.n)ctext('ONE MORE x'+L.n,VH-22,3,'#ff60d0');hx.globalAlpha=1}}

/* ---- second batch: PATCH NOTES (Zeke), LAZY RIVER (Brick), FOUR HUNDRED UNREAD (Volt) ----
   The six patch-note lines, "TUBIN', BRO.", "ALL GAS, BRO." and "FOUR HUNDRED UNREAD." are theirs.
   The notification texts, the version number and the staging are new. */
SUPERS.zeke=function(f,o){f.suEnd=2.6;callout(f,'SHIP IT.');const P=['FIXED: NOTHING','KNOWN ISSUE',"WON'T FIX",'WORKS FOR ME','CLOSED AS DUPLICATE','SHIPPED.'];ovSet('notes',f,o,2.5,{P,n:0});o.glT=FT.clk+2.2;
 for(let i=0;i<6;i++)sDrop(f,o.x,o.z,.4+i*.17,{track:1,ox:i===5?0:R(-20,20),oz:i===5?0:R(-20,20),lock:.2,r:13,fall:{fx:'glitch',sc:1,t:.15},col:[1,.3,.8],mc:[1,.3,.8],pop:P[i],onLand:()=>{if(FT.ov&&FT.ov.k==='notes')FT.ov.n=i+1},m:{d:i===5?11:7,push:30,eff:i===5?'launch':null,stun:.4}})};
SUPERS.brick=function(f,o){f.suEnd=3;callout(f,"TUBIN', BRO.");const cx=f.x,cz=f.z;let a=Math.atan2(o.x-cx,o.z-cz);const rad=clamp(Math.hypot(o.x-cx,o.z-cz),18,32);
 FT.riv={x:cx,z:cz,rad,t0:FT.clk,T:2.7,v:o};sfx('splash');
 sDrop(f,o.x,o.z,.15,{track:1,lock:.05,r:18,nomark:1,boom:'water',m:{d:2,stun:1.85,push:0,eff:'stag'}});
 for(let i=0;i<32;i++)later(.25+i*.05,()=>{if(o.st!=='stag'&&o.st!=='hit')return;a+=.12;const nx=cx+Math.sin(a)*rad,nz=cz+Math.cos(a)*rad;if(inFloor(FT.stage,nx,nz,6)){o.x=nx;o.z=nz;o.yaw=a+1.5708}});
 [.55,.9,1.25,1.6].forEach(t=>sDrop(f,o.x,o.z,t,{track:1,lock:.02,r:16,nomark:1,boom:'water',pop:'SPLASH',m:{d:3.5,stun:.6,push:0,eff:null}}));
 sWave(f,1.95,{spd:190,col:'#60b8f8',follow:1,pop:'ALL GAS, BRO.',m:{d:15,push:210,eff:'launch'}})};
const VLN=['NEW DROP: THE HOODIE','4 LEFT. 3 LEFT.','WRAP CODE: VOLT10','VOLT IS LIVE','YOU HAVE 400 UNREAD','REMINDER: HOODIES','SEEN 2 MINS AGO','CONTENT.'];
SUPERS.volt=function(f,o){f.suEnd=2.7;callout(f,'FOUR HUNDRED UNREAD.');ovSet('notif',f,o,2.7,{list:[],n:0});
 for(let i=0;i<40;i++){const p=rndFloor(),near=i%3===0;sDrop(f,near?o.x:p[0],near?o.z:p[1],.3+i*.04+R(0,.2),{track:near,ox:R(-12,12),oz:R(-12,12),lock:.2,r:8.5,fall:{fx:'bubble',sc:5,t:.25},boom:'soft',col:[.7,.95,1],mc:[.6,.9,1],m:{d:3.6,eff:null,stun:.35,push:15}})}
 for(let i=0;i<9;i++)later(.2+i*.24,()=>{const L=FT.ov;if(L&&L.k==='notif'){L.list.push({t:FT.clk,txt:VLN[(i+(FT.round||0))%VLN.length]});snd(1200,.05,0,'sine',.05)}})};
/* the river, in 3D */
function finDraw(){const V=FT.riv;if(!V)return;const e=FT.clk-V.t0;if(e>V.T){FT.riv=null;return}const k=Math.min(1,e*3,(V.T-e)*2.5);
 mPush();mT(V.x,.35,V.z);mS((V.rad+12)*k);drawT(MESH.disc,{c:[.25,.6,.95],a:.55,unlit:true});mPop();
 mPush();mT(V.x,.45,V.z);mS((V.rad-9)*k);drawT(MESH.disc,{c:[.15,.35,.6],a:.5,unlit:true});mPop();
 for(let i=0;i<3;i++){mPush();mT(V.x,.5,V.z);mS(V.rad+((e*14+i*5)%12)-6);drawT(MESH.ring,{c:[.8,.95,1],a:.4,unlit:true,glow:true});mPop()}
 const v=V.v;if(v.st==='stag'||v.st==='hit'){mPush();mT(v.x,7*v.sc+Math.sin(e*7)*.8,v.z);mS(8*v.sc,4,8*v.sc);drawT(MESH.ring,{c:[1,.45,.15],a:1,unlit:true,nocull:true});mPop()}}
