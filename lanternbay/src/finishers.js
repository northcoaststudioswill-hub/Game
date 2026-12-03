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
 sDrop(f,o.x,o.z,.25,{track:1,lock:.05,r:16,nomark:1,boom:'soft',m:{d:3,stun:1.9,push:0,eff:'stag'}});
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
 if(L.k==='feed'){const cw=Math.min(150,VW*.3),ch=VH*.78,gap=10,y0=(VH-ch)/2,scroll=(e*90)%(ch+gap);hx.globalAlpha=fin;r('rgba(10,0,20,.55)',0,0,VW,VH);
  for(const col of[-1,1]){const x=cx+col*(cw+gap)-cw/2;for(let j=-1;j<2;j++){const yy=y0+j*(ch+gap)-scroll*col;r('#120818',x-2,yy-2,cw+4,ch+4);r('#1e0c2a',x,yy,cw,ch);const pi=PORT[L.o.ch.id];if(pi)hx.drawImage(pi,x+cw/2-40,yy+ch*.25,80,80);
    fitText(['ONE MORE','RECOMMENDED FOR YOU','THEY ALWAYS SCROLL BACK.','AUTOPLAY: ON'][(j+2+(col>0?2:0))%4],x+cw/2,yy+ch*.62,2,cw-10,'#ff60d0','center');r('#40f0ff',x+6,yy+ch-12,(cw-12)*((e*.7+j*.3+col)%1),3)}}
  const x=cx-cw/2;r('#ff40c0',x-3,y0-3,cw+6,2);r('#ff40c0',x-3,y0+ch+1,cw+6,2);r('#ff40c0',x-3,y0-3,2,ch+6);r('#ff40c0',x+cw+1,y0-3,2,ch+6);
  ctext('WATCH TIME: '+(4000+L.n*67).toLocaleString('en-US')+' HRS',8,2,'#40f0ff');if(L.n)ctext('ONE MORE x'+L.n,VH-22,3,'#ff60d0');hx.globalAlpha=1}}
