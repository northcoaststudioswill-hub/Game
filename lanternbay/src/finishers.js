/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — four supers restaged
   AIR IS FREE (Gas Guy), FIRST LIGHT (The Elder), GOING LIVE (Nexx) and
   THERE IS ALWAYS ONE MORE (The Algorithm) were rings and beams like
   everyone else's. Each is now its own scene, played in the fight with
   the screen dressed over it. The super names and the fighters' lines are
   theirs; the staging, the chat handles and the chat lines are new.
   ===================================================================== */
'use strict';
function sqPlain(s,x,y,sz,maxW,col){const w=tw(s,sz);hx.save();hx.translate(x,0);if(w>maxW)hx.scale(maxW/w,1);text(s,0,y,sz,col,null);hx.restore()}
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
function glFilter(v){if(cv.style.filter!==v)cv.style.filter=v}
function drawOvCore(){const L=FT.ov;glFilter(L&&L.k==='film'&&FT.phase!=='replay'&&FT.clk-L.t0<=L.T?'sepia(.9) contrast(1.15) brightness('+(.92+.08*Math.sin(FT.clk*47))+')':'');if(!L)return;const e=FT.clk-L.t0;if(e>L.T||FT.phase==='replay'){FT.ov=null;return}const fin=Math.min(1,e*4,(L.T-e)*3),cx=VW/2;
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
 if(L.k==='notes'){const w=Math.min(250,VW*.46),x=12,y=46,lh=15,h=40+Math.max(1,L.n)*lh;hx.globalAlpha=fin;r('rgba(10,12,16,.88)',x-2,y-2,w+4,h+4);if(!L.n&&Math.sin(FT.clk*14)>0)text('- BUILDING...',x+6,y+20,2,'#8a92a0',null);r('#e0a820',x-2,y-2,w+4,16);text('PATCH NOTES  v0.0.'+(FT.round||1)+'7',x+4,y,1,'#1a1208',null);
  L.P.slice(0,L.n).forEach((s,i)=>{const last=i===5;text((last?'> ':'- ')+s,x+6,y+20+i*lh,2,last?'#80ff90':i%2?'#ff7090':'#e8e8f0',null)});
  const k=Math.min(1,e/2);r('#202830',x+6,y+h-14,w-12,6);r(L.n>=6?'#80ff90':'#e0a820',x+6,y+h-14,(w-12)*k,6);hx.globalAlpha=1;return}
 if(L.k==='notif'){const w=Math.min(220,VW*.42),x=VW-w-10;hx.globalAlpha=fin;r('#ff3040',x,44,64,16);text(String(Math.min(400,Math.round(e/2.3*400)))+' UNREAD',x+32,46,1,'#ffffff',null,'center');
  L.list.slice(-5).forEach((m,i,A)=>{const u=Math.min(1,(FT.clk-m.t)*6),yy=62+(A.length-1-i)*30,xx=x+(1-u)*(w+20);r('rgba(240,240,248,.93)',xx,yy,w,26);r('#f06828',xx+5,yy+5,16,16);text('V',xx+13,yy+6,2,'#ffffff',null,'center');
   text('VOLT',xx+26,yy+3,1,'#f06828',null);text(m.txt,xx+26,yy+13,1,'#2a2a36',null)});hx.globalAlpha=1;return}
 if(L.k==='review'){const w=Math.min(240,VW*.46),x=12,y=46,h=92,typed='WOULD NOT RECOMMEND.'.slice(0,Math.max(0,Math.floor((e-1.5)*26)));hx.globalAlpha=fin;r('#f4f0e4',x,y,w,h);r('#c83030',x,y,w,15);text('GAS-N-GO  CUSTOMER REVIEWS',x+5,y+2,1,'#ffffff',null);
  const pi=PORT[L.o.ch.id];if(pi)hx.drawImage(pi,x+6,y+20,40,40);r('#2a2a36',x+6,y+20,40,1);text(L.o.ch.n,x+52,y+21,2,'#2a2a36',null);text('REVIEWED BY VERN',x+52,y+36,1,'#8a8478',null);
  for(let i=0;i<5;i++){const on=i<L.n,pu=on&&i===L.n-1?Math.max(0,1-(FT.clk-L.nt)*5):0;text('★',x+60+i*20,y+46-pu*4,3,on?'#f0a020':'#d0cabc',null,'center')}
  text(typed+(typed.length<20&&e>1.5&&(e*6|0)%2?'_':''),x+6,y+70,2,'#2a2a36',null);hx.globalAlpha=1;return}
 if(L.k==='rew'){hx.globalAlpha=fin;r('rgba(20,110,104,.2)',0,0,VW,VH);for(let yy=((e*60)%6)|0;yy<VH;yy+=6)r('rgba(0,0,0,.14)',0,yy,VW,1);const jy=VH*((e*1.7)%1);r('rgba(255,255,255,.12)',0,jy,VW,5);
  if((e*5|0)%2)text('◄◄ REW',14,64,3,'#e8fffa',null);const back=Math.max(0,1.2-e);text('-0:0'+back.toFixed(2),VW-14,64,3,'#e8fffa',null,'right');
  if(e>.5)ctext('ON TIME.',VH-40,3,'#38e8d8');hx.globalAlpha=1;return}
 if(L.k==='rage'){const pk=.5+.5*Math.sin(e*31),g=hx.createRadialGradient(cx,VH/2,VH*.3,cx,VH/2,VH*.85);g.addColorStop(0,'rgba(200,20,40,0)');g.addColorStop(1,'rgba(200,20,40,'+(.5*fin*(.6+.4*pk))+')');hx.fillStyle=g;hx.fillRect(0,0,VW,VH);
  hx.globalAlpha=fin;hx.lineWidth=1.2;for(const c of L.cr){const u=Math.min(1,(FT.clk-c.t)*7),X=c.x*VW,Y=c.y*VH;for(let j=0;j<7;j++){let a=j/7*6.2832+c.s,px=X,py=Y;hx.beginPath();hx.moveTo(px,py);
     for(let q=1;q<=4;q++){a+=Math.sin(c.s*13+j*7+q*3)*.5;const len=(10+16*Math.abs(Math.sin(c.s*5+j+q)))*u;px+=Math.cos(a)*len;py+=Math.sin(a)*len;hx.lineTo(px,py)}hx.strokeStyle=j%2?'rgba(255,255,255,.85)':'rgba(180,220,255,.6)';hx.stroke()}
    r('rgba(255,255,255,.9)',X-1.5,Y-1.5,3,3)}
  const bx=VW-26,bh=VH*.5,by=VH*.25,lv=Math.min(1,.55+e*.3)*(.9+.1*pk);r('rgba(0,0,0,.6)',bx-2,by-2,14,bh+4);r(lv>.85?'#ff2040':'#f0c030',bx,by+bh*(1-lv),10,bh*lv);text('dB',bx+5,by+bh+5,1,'#ffffff',null,'center');hx.globalAlpha=1;return}
 if(L.k==='stmt'){const w=Math.min(250,VW*.48),x=12,y=46,lh=15,h=40+L.rows.length*lh;hx.globalAlpha=fin;r('#f6f4ec',x,y,w,h);r('#2a3a5a',x,y,w,15);text('STATEMENT  —  '+L.o.ch.n,x+5,y+2,1,'#ffffff',null);text('READ ALOUD BY B. RATCHET',x+5,y+19,1,'#8a8478',null);
  L.rows.slice(0,L.n).forEach((rw,i)=>{const yy=y+32+i*lh;if(i===L.n-1)r('rgba(240,200,40,.35)',x+3,yy-2,w-6,lh-1);sqPlain(rw[0],x+6,yy,1,w*.62,'#2a2a36');text(rw[1],x+w-6,yy,1,rw[1][0]==='-'?'#c02030':'#2a2a36',null,'right')});
  if(L.n>=L.rows.length&&L.nt){const u=Math.min(1,(FT.clk-L.nt)*6);hx.save();hx.translate(x+w/2,y+h/2+8);hx.rotate(-.14);hx.scale(2-u,2-u);hx.globalAlpha=fin*u;r('rgba(200,30,40,.12)',-84,-11,168,22);hx.strokeStyle='#c81e28';hx.lineWidth=2;hx.strokeRect(-84,-11,168,22);text('COMPLETELY SCREWED',0,-6,2,'#c81e28',null,'center');hx.restore()}
  hx.globalAlpha=1;return}
 if(L.k==='tab'){const w=Math.min(150,VW*.3),x=VW-w-12,y=72,n=Math.min(L.n,6),h=58+n*12;hx.globalAlpha=fin;r('#fbfaf4',x,y,w,h);for(let i=0;i<w;i+=8)r('#fbfaf4',x+i,y+h,4,3);text('ALL YOU CAN EAT',x+w/2,y+4,1,'#2a2a36',null,'center');text("TODAY'S SPECIAL:",x+w/2,y+16,1,'#8a8478',null,'center');sqPlain(L.o.ch.n,x+8,y+27,1,w-16,'#c02030');
  r('#c8c4b8',x+6,y+39,w-12,1);for(let i=0;i<n;i++){text('PLATE '+(L.n-n+i+1),x+8,y+43+i*12,1,'#2a2a36',null);text('NOM',x+w-8,y+43+i*12,1,'#5a9a20',null,'right')}
  text('YOU GONNA FINISH THAT?',x+w/2,y+h-12,1,'#8a8478',null,'center');hx.globalAlpha=1;return}
 if(L.k==='ad'){const w=Math.min(270,VW*.52),x=cx-w/2,y=44,h=50,left=Math.max(0,5-Math.floor(e/.36)),tw0=L.tw;hx.globalAlpha=fin;r('#14081c',x-2,y-2,w+4,h+4);r(tw0?'#e838a8':'#241030',x,y,w,h);r('#f8e040',x+4,y+4,22,11);text('AD',x+15,y+5,1,'#14081c',null,'center');text(Math.min(3,1+(L.n>>1))+' OF 3',x+30,y+5,1,'#ffffff',null);
  const pi=PORT[L.o.ch.id];if(pi)hx.drawImage(pi,x+6,y+18,28,28);fitText(tw0?'A TWIST':['THIS FIGHTER HATES ONE WEIRD TRICK','YOU WILL NOT BELIEVE ROUND TWO','WATCH TO THE END'][Math.min(2,L.n>>1)],x+40,y+24,2,w-110,'#ffffff');
  r(tw0?'#14081c':left?'#3a2a48':'#f8e040',x+w-62,y+h-17,58,13);text(tw0?'NO SKIP.':left?'SKIP IN '+left:'SKIP ▶',x+w-33,y+h-15,1,tw0?'#e838a8':left?'#b8a8c8':'#14081c',null,'center');
  r('#f8e040',x,y+h-2,w*Math.min(1,e/1.9),2);hx.globalAlpha=1;return}
 if(L.k==='scope'){const c=ovCanvas(),g=c.getContext('2d'),o=L.o,q=project(o.x,14*o.sc,o.z);if(q){L.sx=L.sx===undefined?q.x:lerp(L.sx,q.x,.25);L.sy=L.sy===undefined?q.y:lerp(L.sy,q.y,.25)}
  const kick=L.kick?Math.max(0,1-(FT.clk-L.kick)*7):0,X=L.sx||cx,Y=(L.sy||VH/2)-kick*14,late=e>1.2,u=late?ss(1.2,L.T,e):0,Rs=VH*.3;
  g.clearRect(0,0,c.width,c.height);g.fillStyle='rgba(4,2,8,'+(.93*(1-u)*Math.min(1,e*5))+')';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();
  if(!late)g.arc(X,Y,Rs,0,6.2832);else{const f2=L.f,p2=project(f2.x,14*f2.sc,f2.z),mx=p2?(X+p2.x)/2:X,my=p2?(Y+p2.y)/2:Y,S=Rs*(2+3*u);heart(g,mx,my-S*.55,S)}g.fill();g.globalCompositeOperation='source-over';hx.drawImage(c,0,0,VW,VH);
  if(!late){hx.globalAlpha=Math.min(1,e*5);hx.strokeStyle='rgba(10,10,14,.9)';hx.lineWidth=1.2;hx.beginPath();hx.arc(X,Y,Rs,0,6.2832);hx.stroke();hx.lineWidth=.8;hx.beginPath();hx.moveTo(X-Rs,Y);hx.lineTo(X-6,Y);hx.moveTo(X+6,Y);hx.lineTo(X+Rs,Y);hx.moveTo(X,Y-Rs);hx.lineTo(X,Y-6);hx.moveTo(X,Y+6);hx.lineTo(X,Y+Rs);hx.stroke();
   for(let i=1;i<5;i++){const d=i*Rs/5;hx.beginPath();hx.moveTo(X-3,Y+d);hx.lineTo(X+3,Y+d);hx.moveTo(X+d,Y-3);hx.lineTo(X+d,Y+3);hx.moveTo(X-d,Y-3);hx.lineTo(X-d,Y+3);hx.stroke()}
   r('rgba(255,60,90,.9)',X-1,Y-1,2,2);if(kick>.5){hx.globalAlpha=kick*.5;r('#ffffff',0,0,VW,VH);hx.globalAlpha=1}
   text('007',14,46,3,'#f078a8',null);text('TARGET: '+o.ch.n,14,66,1,'#e8e0f0',null);text('RANGE: '+(412-L.n*3)+' M',14,78,1,'#e8e0f0',null);text('SHOTS: '+L.n+' / 3',14,90,1,L.n>=3?'#f078a8':'#e8e0f0',null);
   if(L.n>=3&&e>1)ctext('...WHERE DID HE GO?',VH-58,2,'#e8e0f0')}
  else{hx.globalAlpha=1-u;hx.strokeStyle='#f078a8';hx.lineWidth=2;const f2=L.f,p2=project(f2.x,14*f2.sc,f2.z),mx=p2?(X+p2.x)/2:X,my=p2?(Y+p2.y)/2:Y,S=Rs*(2+3*u);hx.beginPath();heart(hx,mx,my-S*.55,S);hx.stroke()}
  hx.globalAlpha=1;return}
 if(L.k==='mirror'){const w=Math.min(200,VW*.36),h=36,x=cx-w/2,y=48,tc=L.tc;hx.globalAlpha=fin;
  r('#1a1a22',x-4,y-4,w+8,h+8);r('#3a3a48',x-2,y-2,w+4,h+4);r('#f0c8b0',x,y,w,h);r('#d85828',x,y,w,8);for(let i=0;i<9;i++)r('#e86a38',x+i*w/9+4,y+3,w/14,6);
  const glare=e>1.05&&e<1.5,look=L.hit?0:Math.sin(e*3)*3;
  for(const sx of[-1,1]){const ex=cx+sx*w*.2,ey=y+h*.6;r('#ffffff',ex-11,ey-5,22,10);r('#3a2418',ex-4+look,ey-5,8,10);r('#101010',ex-2+look,ey-3,4,6);
   hx.save();hx.translate(ex,ey-10);hx.rotate(sx*(glare?.42:.28));r('#a04020',-13,-2,26,4);hx.restore();if(glare){r('#f0c8b0',ex-11,ey-5,22,3)}}
  r('#d8a890',x,y+h-4,w,4);
  const msg=e<1.05?"DON'T MAKE ME...":"TURN. THIS. AROUND.";const n=Math.max(0,Math.floor((e<1.05?e:e-1.05)*24));r('rgba(10,6,14,.7)',x,y+h+8,w,14);text(msg.slice(0,n),cx,y+h+10,1,e<1.05?'#ffffff':'#ff7090',null,'center');
  if(e>1.05){const q=project(L.o.x,0,L.o.z);if(q){const b=VH-4,k=Math.min(1,(e-1.05)*5);hx.globalAlpha=fin*k;hx.lineWidth=2.5;
    const seg=(t0,t1,col)=>{const ax=lerp(cx-VW*.3,q.x-28,t0),ay=lerp(b,q.y,t0),bx=lerp(cx-VW*.3,q.x-28,t1),by=lerp(b,q.y,t1),cx2=lerp(cx+VW*.3,q.x+28,t0),cy2=lerp(b,q.y,t0),dx2=lerp(cx+VW*.3,q.x+28,t1),dy2=lerp(b,q.y,t1);hx.strokeStyle=col;hx.beginPath();hx.moveTo(ax,ay);hx.lineTo(bx,by);hx.moveTo(cx2,cy2);hx.lineTo(dx2,dy2);hx.moveTo(bx,by);hx.lineTo(dx2,dy2);hx.stroke()};
    seg(0,.34,'#ff3040');seg(.34,.67,'#ffd030');seg(.67,1,'#40e070');
    r('rgba(0,0,0,.6)',14,VH-96,96,30);text('REAR CAM',20,VH-93,1,'#c8c8d0',null);text('FINE',20,VH-82,2,(e*6|0)%2||!L.hit?'#40e070':'#c8ffd8',null)}}
  hx.globalAlpha=1;return}
 if(L.k==='news'){const by=VH-92,w=Math.min(VW*.8,560),x=cx-w/2;hx.globalAlpha=fin;const sl=Math.min(1,e*4);
  r('#c81e28',x,by,92*sl,18);text('BREAKING',x+46,by+3,2,'#ffffff',null,'center');r('#f4f4f8',x+92,by,(w-92)*sl,18);text('THE GOOSE PROBLEM',x+100,by+3,2,'#1a1a2a',null);
  text('GEESE: '+L.n,x+w-8,by+4,2,'#c81e28',null,'right');r('#1a2a5a',x,by+18,w*sl,14);
  hx.save();hx.beginPath();hx.rect(x,by+18,w,14);hx.clip();const T0="THE DOME IS TEMPORARY. IT'S IN WRITING. I WROTE IT.   •   CITIZENS. STAY CALM. I AM.   •   MAYOR. AGAIN. AND AGAIN. NEXT QUESTION.   •   THE COALITION HOLDS.   •   ",tw0=tw(T0,1),sx=x+w-((e*70)%tw0);text(T0,sx,by+21,1,'#ffffff',null);text(T0,sx+tw0,by+21,1,'#ffffff',null);hx.restore();
  r('#c81e28',VW-92,72,8,8);if((e*2|0)%2)r('#ff8090',VW-91,73,6,6);text('LIVE · CITY HALL',VW-80,71,1,'#ffffff',null);text('APPROVAL: 100%',VW-80,82,1,'#f8d030',null);hx.globalAlpha=1;return}
 if(L.k==='film'){const fl=.85+.15*Math.sin(FT.clk*53);hx.globalAlpha=fin;const g=hx.createRadialGradient(cx,VH/2,VH*.25,cx,VH/2,VH*.8);g.addColorStop(0,'rgba(40,24,8,0)');g.addColorStop(1,'rgba(30,16,4,'+(.75*fl)+')');hx.fillStyle=g;hx.fillRect(0,0,VW,VH);
  for(let i=0;i<40;i++)r(i%3?'rgba(255,240,210,.35)':'rgba(20,10,0,.4)',Math.random()*VW,Math.random()*VH,1.4,1.4);
  const sc1=(Math.sin(FT.clk*7.3)*.5+.5)*VW,sc2=(Math.sin(FT.clk*3.1+2)*.5+.5)*VW;r('rgba(255,245,220,.25)',sc1,0,1,VH);if(Math.sin(FT.clk*19)>.3)r('rgba(20,10,0,.3)',sc2,0,1.2,VH);
  const card=L.card,cw=Math.min(300,VW*.56),ch=40,x=cx-cw/2,y=44;r('#0a0806',x,y,cw,ch);hx.strokeStyle='#e8dcc0';hx.lineWidth=1;hx.strokeRect(x+3,y+3,cw-6,ch-6);hx.strokeRect(x+6,y+6,cw-12,ch-12);
  for(const[a,b]of[[x+6,y+6],[x+cw-6,y+6],[x+6,y+ch-6],[x+cw-6,y+ch-6]])r('#e8dcc0',a-2,b-2,4,4);text(card,cx,y+14,2,'#f4ecd8',null,'center');hx.globalAlpha=1;return}
 if(L.k==='ticket'){const w=Math.min(220,VW*.42),x=12,y=46,lh=14,V=['PAPERS (NOT SHOWN)','SNACKS (ON THE GROUND)','BEING UNDER... SOMETHING',"I'LL LOOK IT UP"],h=74+V.length*lh;hx.globalAlpha=fin;
  r('#fff6c8',x,y,w,h);for(let i=0;i<w;i+=7)r('#e8dcb0',x+i,y,3,3);r('#58783a',x,y+3,w,14);text('DOME GUARD  ·  CITATION No. 0004',x+5,y+5,1,'#ffffff',null);
  text('OFFENDER:',x+6,y+22,1,'#7a6a48',null);text(L.o.ch.n,x+58,y+21,2,'#2a3a7a',null);r('#c8b888',x+6,y+35,w-12,1);text('VIOLATION(S):',x+6,y+39,1,'#7a6a48',null);
  V.forEach((v,i)=>{const yy=y+52+i*lh,on=i<L.n;r('#ffffff',x+8,yy,9,9);hx.strokeStyle='#7a6a48';hx.lineWidth=1;hx.strokeRect(x+8,yy,9,9);if(on){text('X',x+12.5,yy-1,1,'#2a3a7a',null,'center');text(v,x+22,yy,1,'#2a3a7a',null)}});
  if(L.st){const u=Math.min(1,(FT.clk-L.st)*6);hx.save();hx.translate(x+w/2,y+h-12);hx.rotate(-.1);hx.scale(2-u,2-u);hx.globalAlpha=fin*u;hx.strokeStyle='#c81e28';hx.lineWidth=2;hx.strokeRect(-70,-10,140,18);text("MAYOR'S ORDERS",0,-6,2,'#c81e28',null,'center');hx.restore();
   hx.globalAlpha=fin*Math.min(1,(FT.clk-L.st-.35)*3);if(FT.clk-L.st>.35)text('I THINK.',x+w-10,y+h+2,1,'#2a3a7a',null,'right')}
  if(L.st&&FT.clk-L.st>.7){hx.globalAlpha=fin;r('rgba(10,14,10,.8)',x,y+h+16,w,16);text("RADIO: IS THAT ALLOWED? I DON'T KNOW WHAT'S ALLOWED.",x+4,y+h+19,1,'#a8e890',null)}hx.globalAlpha=1;return}
 if(L.k==='monitor'){const w=74,h=118,sh=L.lv>=4?Math.sin(FT.clk*70)*3:0,x=VW-w-14+sh,y=74;hx.globalAlpha=fin;
  r('#e8e4dc',x+w-14,y-16,4,18);r('#c8c4bc',x+w-15,y-18,6,4);r('#d8d4cc',x,y,w,h);r('#f4f0e8',x+2,y+2,w-4,4);r('#3a3a44',x+7,y+10,w-14,48);
  const st=L.lv>=4?1:.25+.15*L.lv;for(let i=0;i<14;i++)r('rgba(120,255,140,'+(Math.random()*.35*st)+')',x+7,y+10+Math.random()*46,w-14,1.5);
  r('#5aa060',x+15,y+40,w-30,3);r('#5aa060',x+15,y+30,2,12);r('#5aa060',x+w-17,y+30,2,12);for(let i=0;i<5;i++)r('#5aa060',x+19+i*8,y+30,1.5,10);
  if(L.lv>=4){const j=Math.sin(FT.clk*40)*1.5;text('WAAAAH!',x+w/2+j,y+16,1,'#c8ffd0',null,'center')}else text('NURSERY',x+w/2,y+14,1,'#78c888',null,'center');
  const C=['#40d060','#40d060','#e8d030','#f08a20','#ff2030'];for(let i=0;i<5;i++){const on=i<L.lv+(L.lv>=4?1:0);r(on?C[i]:'#6a6864',x+10+i*11,y+66,8,8)}
  text('RUBY',x+w/2,y+82,1,'#5a5650',null,'center');r('#bcb8b0',x+w/2-12,y+96,24,10);text(L.lv>=4?'NAP TIME: CANCELLED':'',VW-14,y+h+6,1,'#ff90b0',null,'right');hx.globalAlpha=1;return}
 if(L.k==='feed'){const cw=Math.min(150,VW*.3),ch=VH*.78,gap=10,y0=(VH-ch)/2,scroll=(e*90)%(ch+gap);hx.globalAlpha=fin;r('rgba(10,0,20,.55)',0,0,VW,VH);
  for(const col of[-1,1]){const x=cx+col*(cw+gap)-cw/2;for(let j=-1;j<2;j++){const yy=y0+j*(ch+gap)-scroll*col;r('#120818',x-2,yy-2,cw+4,ch+4);r('#1e0c2a',x,yy,cw,ch);const pi=PORT[L.o.ch.id];if(pi)hx.drawImage(pi,x+cw/2-40,yy+ch*.25,80,80);
    fitText(['ONE MORE','RECOMMENDED FOR YOU','THEY ALWAYS SCROLL BACK.','AUTOPLAY: ON'][(j+2+(col>0?2:0))%4],x+cw/2,yy+ch*.62,2,cw-10,'#ff60d0','center');r('#40f0ff',x+6,yy+ch-12,(cw-12)*((e*.7+j*.3+col)%1),3)}}
  const x=cx-cw/2;r('#ff40c0',x-3,y0-3,cw+6,2);r('#ff40c0',x-3,y0+ch+1,cw+6,2);r('#ff40c0',x-3,y0-3,2,ch+6);r('#ff40c0',x+cw+1,y0-3,2,ch+6);
  ctext('WATCH TIME: '+(4000+L.n*67).toLocaleString('en-US')+' HRS',8,2,'#40f0ff');if(L.n)ctext('ONE MORE x'+L.n,VH-22,3,'#ff60d0');hx.globalAlpha=1}}

/* ---- second batch: PATCH NOTES (Zeke), LAZY RIVER (Brick), FOUR HUNDRED UNREAD (Volt) ----
   The six patch-note lines, "TUBIN', BRO.", "ALL GAS, BRO." and "FOUR HUNDRED UNREAD." are theirs.
   The notification texts, the version number and the staging are new. */
SUPERS.zeke=function(f,o){f.suEnd=2.6;callout(f,'SHIP IT.');const P=['FIXED: NOTHING','KNOWN ISSUE',"WON'T FIX",'WORKS FOR ME','CLOSED AS DUPLICATE','SHIPPED.'];ovSet('notes',f,o,2.5,{P,n:0});o.glT=FT.clk+2.2;
 for(let i=0;i<6;i++)sDrop(f,o.x,o.z,.4+i*.17,{track:1,ox:i===5?0:R(-7,7),oz:i===5?0:R(-7,7),lock:.2,r:13,fall:{fx:'glitch',sc:1,t:.15},col:[1,.3,.8],mc:[1,.3,.8],pop:P[i],onLand:()=>{if(FT.ov&&FT.ov.k==='notes')FT.ov.n=i+1},m:{d:i===5?10:6,push:30,eff:i===5?'launch':null,stun:.4}})};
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
function finDraw(){clkDraw();const V=FT.riv;if(!V)return;const e=FT.clk-V.t0;if(e>V.T){FT.riv=null;return}const k=Math.min(1,e*3,(V.T-e)*2.5);
 mPush();mT(V.x,.35,V.z);mS((V.rad+12)*k);drawT(MESH.disc,{c:[.25,.6,.95],a:.55,unlit:true});mPop();
 mPush();mT(V.x,.45,V.z);mS((V.rad-9)*k);drawT(MESH.disc,{c:[.15,.35,.6],a:.5,unlit:true});mPop();
 for(let i=0;i<3;i++){mPush();mT(V.x,.5,V.z);mS(V.rad+((e*14+i*5)%12)-6);drawT(MESH.ring,{c:[.8,.95,1],a:.4,unlit:true,glow:true});mPop()}
 const v=V.v;if(v.st==='stag'||v.st==='hit'){mPush();mT(v.x,7*v.sc+Math.sin(e*7)*.8,v.z);mS(8*v.sc,4,8*v.sc);drawT(MESH.ring,{c:[1,.45,.15],a:1,unlit:true,nocull:true});mPop()}}

/* ---- third batch: YOUR HOUR IS UP (The Oracle), WOULD NOT RECOMMEND (Vern), NEVER ONCE LATE (Mort), RAGE MODE (Saphhy) ----
   "STOP.", "HOW TEDIOUS.", "ONE.", "TWO STARS.", "ALREADY HAPPENED.", "(RAGE MODE.)" and "HI." were already theirs.
   The clock on the floor, the review card, the rewind and the cracked screen are new staging; the damage is what it was. */
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
SUPERS.oracle=function(f,o){f.suEnd=2.7;FT.clkfx={v:o,t0:FT.clk,T:2.2,n:0,nt:0};
 sDrop(f,o.x,o.z,.4,{track:1,lock:.12,r:16,mc:[1,.85,.3],boom:'soft',pop:'STOP.',m:{d:2,eff:'stag',stun:1.9,push:0}});
 for(let i=0;i<12;i++)sHit(f,o,.62+i*.095,i*.5236,Object.assign({onHit:()=>{const C=FT.clkfx;if(C){C.n=i+1;C.nt=FT.clk}snd(i===11?330:880,.06,0,'triangle',.06)}},i===11?{pop:'HOW TEDIOUS.',m:{d:14,push:90,eff:'launch'}}:{pop:ROM[i],m:{d:2.2,eff:'stag',stun:1.2,push:0}}))};
function clkDraw(){const C=FT.clkfx;if(!C)return;const e=FT.clk-C.t0;if(e>C.T){FT.clkfx=null;return}const k=Math.min(1,e*4,(C.T-e)*4),x=C.v.x,z=C.v.z,R0=21*k,gold=[1,.85,.35];
 mPush();mT(x,.4,z);mS(R0+2);drawT(MESH.disc,{c:[.05,.16,.2],a:.6,unlit:true});mPop();
 mPush();mT(x,.5,z);mS(R0+2);drawT(MESH.ring,{c:[.62,.99,1],a:.9,unlit:true,glow:true});mPop();
 for(let i=1;i<=12;i++){const a=i*.5236,on=i<=C.n,pu=on&&i===C.n?Math.max(0,1-(FT.clk-C.nt)*6):0;mPush();mT(x+Math.sin(a)*R0*.86,.9+pu*3,z+Math.cos(a)*R0*.86);mRY(a);mS(i%3?1.1:1.8,on?1.6+pu*3:.5,i%3?2.6:3.6);drawT(MESH.cube,{c:on?gold:[.3,.5,.55],a:1,unlit:true,glow:on});mPop()}
 const ha=lerp(Math.max(0,C.n-1),C.n,Math.min(1,(FT.clk-C.nt)*10))*.5236;mPush();mT(x,1.2,z);mRY(ha);mT(0,0,R0*.36);mS(1.1,.6,R0*.72);drawT(MESH.cube,{c:gold,a:1,unlit:true,glow:true});mPop();
 mPush();mT(x,1.3,z);mS(1.8,1,1.8);drawT(MESH.sph,{c:gold,a:1,unlit:true});mPop()}
SUPERS.vern=function(f,o){f.suEnd=2.5;callout(f,'HM.');ovSet('review',f,o,2.9,{n:0,nt:0});
 ['ONE.','TWO STARS.'].forEach((p,i)=>sDrop(f,o.x,o.z,.85+i*.65,{track:1,lock:.25,r:17,fall:{fx:'star',sc:4.5,t:.4,spd:380},rest:{t:1},pop:p,onLand:()=>{const L=FT.ov;if(L&&L.k==='review'){L.n=i+1;L.nt=FT.clk}},m:i?{d:17,push:60}:{d:15,push:20,eff:null,stun:.8}}))};
SUPERS.mort=function(f,o){f.suEnd=1.5;ovSet('rew',f,o,1.5);pop('ALREADY HAPPENED.',o.x,30*o.sc,o.z,'#38e8d8',1.2);
 for(let i=0;i<5;i++){sHit(f,o,.02+i*.075,i*1.3,{lock:0,m:i===4?{d:9,push:120,eff:'launch'}:{d:6.4,eff:null,stun:.3,push:10}});
  later(.45+i*.11,()=>{const a=i*1.3;FT.fx.push({k:'s',x:o.x+Math.sin(a)*11,y:12,z:o.z+Math.cos(a)*11,vx:0,vy:0,vz:0,t:.3,t0:.3,c:'#38e8d8',s:9})})}};
SUPERS.saphhy=function(f,o){f.suEnd=3;callout(f,'(RAGE MODE.)');ovSet('rage',f,o,2.55,{cr:[]});for(let i=0;i<12;i++)later(i*.2,()=>{FT.shake=Math.max(FT.shake,6)});
 for(let i=0;i<10;i++){const p=rndFloor(),near=i%2===0;sDrop(f,near?o.x:p[0],near?o.z:p[1],.35+i*.2,{track:near,ox:R(-9,9),oz:R(-9,9),lock:.16,r:11,fall:{fx:'box',sc:2.2,t:.22},boom:'soft',pop:near?'CRASH':'',
   onLand:()=>{const L=FT.ov;if(L&&L.k==='rage'){L.cr.push({x:R(.12,.88),y:R(.18,.82),s:R(0,6),t:FT.clk});snd(1800,.05,900,'square',.04)}},m:{d:4.6,eff:null,stun:.35,push:20}})}
 sWave(f,2.4,{spd:240,col:'#88c8f0',follow:1,quake:1,pop:'HI.',m:{d:10,push:180,eff:'launch'}})};

/* ---- fourth batch: THE RATCHET REPORT (Bobby Ratchet), ALL YOU CAN EAT (Desmond), A TWIST AND AN AD (The Feed), Vexa's crowns ----
   The statement Ratchet reads is the same sheet Bobby Screwdriver's podcast uses for that fighter (pod.js says which of those are canon).
   "SCREWED", "COMPLETELY SCREWED", "NOM", "YOU GONNA FINISH THAT?", "AD", "SKIP IN", "A TWIST", "NEXT." and "IT IS BRASS" were already in the game or its sources.
   The statement window, the receipt, the ad banner and its three headlines, "NO SKIP." and the dark arena with one light are new. Damage is what it was. */
SUPERS.ratchet=function(f,o){f.suEnd=2.8;callout(f,"SIT. OTHER CHAIR. DON'T TOUCH THE SCREEN.");const E=POD[o.ch.form||o.ch.id],src=(E?E[0]:'WANTS=-ALL;NEEDS=0;SAVINGS=0;"I GOT A GUY"=-???').split(';').slice(0,4).map(t=>{const i=t.lastIndexOf('=');return[t.slice(0,i),t.slice(i+1)]});
 ovSet('stmt',f,o,3,{rows:src,n:0,nt:0});haz(f,{kind:'suck',life:1.1,tick:.3,r:16,reach:150,near:15,pull:150,super:1,front:10,nomark:1,pop:'CLICK',m:SUM({d:3,eff:null,stun:.4,push:0})});
 later(1.15,()=>{for(let i=0;i<4;i++)sHit(f,o,.05+i*.22,i*1.9,{pop:i<3?'SCREWED':'COMPLETELY SCREWED',onHit:()=>{const L=FT.ov;if(L&&L.k==='stmt'){L.n=Math.min(L.rows.length,Math.max(L.n,i+1));if(i===3){L.n=L.rows.length;L.nt=FT.clk}snd(700,.04,0,'square',.04)}},m:i<3?{d:4.5,stun:.4,push:0}:{d:9,push:160,eff:'launch'}})})};
SUPERS.desmond=function(f,o){f.suEnd=2.4;const st=Math.min(o.meter,30);o.meter-=st;f.meter=st;ovSet('tab',f,o,2.3,{n:0});
 haz(f,{kind:'suck',life:1.4,tick:.2,r:17,reach:110,near:12,pull:95,super:1,heal:.9,front:10,nomark:1,pop:'NOM',onHit:r0=>{const L=FT.ov;if(r0==='hit'&&L&&L.k==='tab'){L.n++;o.psc=Math.max(.7,1-.045*L.n)}},m:SUM({d:4.6,eff:null,stun:.3,push:0})});later(1.7,()=>{o.psc=1})};
SUPERS.feed=function(f,o){f.suEnd=2.8;callout(f,'THIS SCENE IS LOSING VIEWERS.');ovSet('ad',f,o,2.6,{n:0,tw:0});
 ['AD','SKIP IN 5','AD','SKIP IN 4','AD'].forEach((t,i)=>sDrop(f,o.x,o.z,.3+i*.28,{track:1,ox:R(-5,5),oz:R(-5,5),lock:.14,r:10,fall:{fx:'ad',sc:1.6,t:.2},rest:{t:.6},boom:'soft',mc:[.9,.2,.65],pop:t,onLand:()=>{const L=FT.ov;if(L&&L.k==='ad')L.n=i+1},m:{d:3.8,eff:null,stun:.45,push:0}}));
 later(1.75,()=>{const a=dirTo(f,o),x=o.x+Math.sin(a)*14,z=o.z+Math.cos(a)*14;if(inFloor(FT.stage,x,z,5)){f.x=x;f.z=z;f.yaw=a+3.1416}glowFx(f.x,12,f.z,30,'#e838a8',.3);if(FT.ov&&FT.ov.k==='ad')FT.ov.tw=1;sHit(f,o,.15,a+3.1416,{pop:'A TWIST',r:18,m:{d:13,push:170,eff:'launch'}})})};
SUPERS.vexa=function(f,o){f.suEnd=2.6;callout(f,'NEXT.');ovSet('dark',f,o,2.2,{lit:FT.clk+.25});
 for(let i=0;i<5;i++)sDrop(f,o.x,o.z,.3+i*.28,{track:1,ox:i===4?0:R(-7,7),oz:i===4?0:R(-7,7),lock:.12,r:i===4?13:10,fall:{fx:'crown',sc:i===4?1.7:.8,t:.2},rest:{t:.5},boom:i===4?'big':'soft',pop:i===4?'IT IS BRASS.':'',m:{d:6.5,eff:i===4?'launch':'stag',stun:.7,push:0}})};

/* ---- fifth batch: 007 (Corbin), DON'T MAKE ME TURN THIS AROUND (Trish), THE GOOSE PROBLEM (Glenn), THREE TENTS AND A DREAM (Pappy),
   MAYOR'S ORDERS (Todd), RUBY TEMPER TANTRUM (Mama).
   Theirs: "CAN I GET A KISS?", "don't make me turn this ... around", "the backup camera said FINE", the ticker's four lines (Glenn's own),
   "when I was your size this town was three tents and a dream", "you're under... something. I'll look it up.", "Papers. Snacks.
   All of it, on the ground.", "Is that allowed? I don't know what's allowed.", "Halt. Mayor's orders. I think.", RUBY, "RUBY. MOMMY'S BUSY.", WAAAAH.
   New: the scope, the range, "...WHERE DID HE GO?", the heart iris, the mirror and its eyes, the rear cam, the news graphics, GEESE and
   APPROVAL: 100%, the old film and its intertitles, the citation and its number, the baby monitor, "NAP TIME: CANCELLED". Damage is unchanged. */
function heart(g,x,y,s){g.moveTo(x,y+.3*s);g.bezierCurveTo(x,y,x-.5*s,y,x-.5*s,y+.3*s);g.bezierCurveTo(x-.5*s,y+.6*s,x,y+.75*s,x,y+s);g.bezierCurveTo(x,y+.75*s,x+.5*s,y+.6*s,x+.5*s,y+.3*s);g.bezierCurveTo(x+.5*s,y,x,y,x,y+.3*s)}
const ovN=(k,fn)=>()=>{const L=FT.ov;if(L&&L.k===k)fn(L)};
SUPERS.corbin=function(f,o){f.suEnd=2.2;f.vis=0;ovSet('scope',f,o,2.2,{n:0,kick:0});
 for(let i=0;i<3;i++)sDrop(f,o.x,o.z,.35+i*.33,{track:1,lock:.1,r:11,mc:[1,.2,.2],boom:'soft',col:[1,.5,.7],onLand:ovN('scope',L=>{L.n=i+1;L.kick=FT.clk;snd(160,.12,60,'sawtooth',.09);snd(1400,.03,0,'square',.04)}),m:{d:6,eff:null,stun:.45,push:15}});
 later(1.25,()=>{const a=dirTo(f,o);let nx=o.x+Math.sin(a)*13,nz=o.z+Math.cos(a)*13;if(!inFloor(FT.stage,nx,nz,5)){nx=o.x-Math.sin(a)*13;nz=o.z-Math.cos(a)*13}if(inFloor(FT.stage,nx,nz,4)){f.x=nx;f.z=nz}f.vis=1;f.yaw=dirTo(f,o);glowFx(f.x,10,f.z,30,f.ch.col,.3)});
 sDrop(f,o.x,o.z,1.5,{track:1,lock:.1,r:14,fall:{fx:'heart',sc:4,t:.25},col:[1,.4,.6],pop:'CAN I GET A KISS?',m:{d:15,push:90}})};
SUPERS.trish=function(f,o){f.suEnd=2.5;ovSet('mirror',f,o,2.5,{hit:0});const[s,c]=V(f),A=CAMF.aa||0,sd=(c*Math.sin(A)-s*Math.cos(A))>0?-1:1;sRun(f,f.x-s*70+c*24*sd,f.z-c*70-s*24*sd,f.yaw,280,{obj:'car',sc:1.2,r:9,life:1.1,m:{d:8,push:100}});
 for(let i=0;i<9;i++)later(1.1+i*.045*(9-i)*.5,()=>snd(1900,.04,0,'square',.05));
 later(1.05,()=>{const a=dirTo(f,o)+3.1416;sRun(f,o.x-Math.sin(a)*150,o.z-Math.cos(a)*150,a,330,{obj:'car',sc:1.2,r:13,life:1.2,pop:'I TURNED IT AROUND.',onHit:ovN('mirror',L=>{L.hit=1}),m:{d:28,push:190}});sfx('sup')})};
SUPERS.glenn=function(f,o){f.suEnd=2.4;callout(f,'NEXT QUESTION.');ovSet('news',f,o,2.6,{n:0});
 for(let i=0;i<8;i++)later(i*.15,()=>{const a=i*2.4+f.yaw;sRun(f,o.x-Math.sin(a)*120,o.z-Math.cos(a)*120,a,235,{obj:'goose',sc:1.25,r:7.5,life:1.1,hopy:1,onHit:ovN('news',L=>{L.n++}),m:{d:5.5,push:70,eff:i===7?'launch':null,stun:.35}});snd(420,.09,300,'sawtooth',.04)})};
SUPERS.pappy=function(f,o){f.suEnd=2.6;const W=['ONE TENT.','TWO TENTS.','THREE TENTS.'];ovSet('film',f,o,3,{card:'WHEN I WAS YOUR SIZE...'});later(.42,ovN('film',L=>{L.card='THIS TOWN WAS'}));
 for(let i=0;i<40;i++)later(i*.075,()=>{if(FT.ov&&FT.ov.k==='film')snd(90,.02,0,'square',.025)});
 for(let i=0;i<3;i++)sDrop(f,o.x,o.z,.6+i*.42,{track:1,lock:.22,r:15,fall:{fx:'tent',sc:1.5,t:.35},rest:{t:1.4},onLand:ovN('film',L=>{L.card=W[i]}),m:{d:9,push:30,eff:i===2?'launch':null,stun:.45}});
 later(1.6,()=>{haz(f,{kind:'cloud',x:o.x,z:o.z,r:20,life:2.6,tick:.5,fx:'sleep',super:1,m:SUM({d:2,eff:'stag',stun:.7,push:0})});const L=FT.ov;if(L&&L.k==='film')L.card='AND A DREAM.'})};
SUPERS.todd=function(f,o){f.suEnd=2.4;callout(f,'HALT.');ovSet('ticket',f,o,2.9,{n:0,st:0});
 later(.3,()=>{const X=o.x,Z=o.z;for(let i=0;i<8;i++){const a=i/8*6.2832;sDrop(f,X+Math.cos(a)*17,Z+Math.sin(a)*17,.05+i*.07,{r:7,fall:{fx:'cone',sc:.6,t:.2},rest:{t:1.9},boom:'soft',onLand:i%2?ovN('ticket',L=>{L.n=(i+1)/2;snd(2400,.02,1800,'triangle',.03)}):null,m:{d:3.5,eff:null,stun:.35,push:25}})}
  sDrop(f,X,Z,1.05,{r:14,fall:{fx:'cone',sc:2,t:.3},rest:{t:1},onLand:ovN('ticket',L=>{L.n=4;L.st=FT.clk;sfx('hit')}),m:{d:24,push:50}});later(1.3,()=>FT.fx.push({k:'o',fx:'cone',sc:.5,x:f.x,z:f.z,y:22*f.sc,t:1.2,t0:1.2}))})};
SUPERS.mama=function(f,o){f.suEnd=2.4;callout(f,"RUBY. MOMMY'S BUSY.");ovSet('monitor',f,o,2.5,{lv:0});
 for(let i=0;i<4;i++){later(.1+i*.38,ovN('monitor',L=>{L.lv=i+1;snd(500+i*180,.18,900+i*200,'sawtooth',.03)}));sWave(f,.1+i*.38,{col:'#ff90b0',follow:1,pop:i===3?'WAAAAH!':'',m:i===3?{d:13,push:160,eff:'launch'}:{d:7,push:45}})}};
