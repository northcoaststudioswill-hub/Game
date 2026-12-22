/* =====================================================================
   LIGHTSWARM 64 - the interface
   Everything flat that sits over the 3D picture: the type, the buttons and
   panels, the display while you play and the main menus.
   - Icons and portraits are photographs. Every keeper, sprout, buddy and
     item is stood in front of a small camera once, in 3D, and the picture
     is kept (snap). Two a frame, so nothing hitches.
   - Same cartridge units as before (240 wide), same buttons, same taps.
   ===================================================================== */
'use strict';
/* ---------- type ---------- */
const FPX=[0,7.3,11,15.5,20.5,29];
const FONT_T='LsTitle,"Arial Black","Trebuchet MS",Arial,sans-serif',FONT_B='LsBody,"Trebuchet MS",Arial,sans-serif';
const OLDPX=[0,6.5,9,13,17,23]; /* the menus were laid out for these; the middle of a line stays where it was */
const TWC=new Map();let TWN=-1;
const fnt=sz=>{hx.font=(sz>1?'400 ':'600 ')+FPX[sz]+'px '+(sz>1?FONT_T:FONT_B)};
function tw(s,sz){if(TWN!==FONTS){TWN=FONTS;TWC.clear()}if(TWC.size>4000)TWC.clear();const k=sz+'|'+s;let w=TWC.get(k);if(w===undefined){fnt(sz);w=hx.measureText(s).width;TWC.set(k,w)}return w}
const GOLD='#f8e060';
function text(s,x,y,sz,col,ol){fnt(sz);hx.textBaseline='alphabetic';hx.textAlign='left';const b=y+OLDPX[sz]*.5+FPX[sz]*.355;
 if(ol!==null){hx.lineJoin='round';hx.strokeStyle=ol||'#141018';hx.lineWidth=Math.max(1.8,FPX[sz]*.24);if(sz>1){hx.strokeText(s,x,b+FPX[sz]*.07)}hx.strokeText(s,x,b)}
 if(sz>2&&col===GOLD){const g=hx.createLinearGradient(0,b-FPX[sz]*.72,0,b);g.addColorStop(0,'#fff6b8');g.addColorStop(.55,'#ffdc4a');g.addColorStop(1,'#ffa82a');col=g}
 hx.fillStyle=col;hx.fillText(s,x,b)}
function ctext(s,y,sz,col,ol){text(s,CW/2-tw(s,sz)/2,y,sz,col,ol)}
/* text squeezed to fit a width, as the cartridge did with g.scale */
function ftext(s,x,y,sz,col,ol,mw){const w=tw(s,sz);if(w<=mw){text(s,x,y,sz,col,ol);return}hx.save();hx.translate(x,0);hx.scale(mw/w,1);text(s,0,y,sz,col,ol);hx.restore()}
const rtext=(s,x,y,sz,col,ol)=>text(s,x-tw(s,sz),y,sz,col,ol);
/* ---------- shapes ---------- */
function rr(x,y,w,h,q){q=Math.max(0,Math.min(q,w/2,h/2));hx.beginPath();hx.moveTo(x+q,y);hx.arcTo(x+w,y,x+w,y+h,q);hx.arcTo(x+w,y+h,x,y+h,q);hx.arcTo(x,y+h,x,y,q);hx.arcTo(x,y,x+w,y,q);hx.closePath()}
function rbox(c,x,y,w,h,q){hx.fillStyle=c;rr(x,y,w,h,q);hx.fill()}
function vgrad(y,h,...c){const g=hx.createLinearGradient(0,y,0,y+h);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));return g}
/* a chunky button: a lip underneath, a lit top edge. on: the one you are about to press */
function tile(x,y,w,h,on){const q=Math.min(5,h*.32),l=h>13?2:1;rbox('rgba(4,3,14,.45)',x-.6,y-.2,w+1.2,h+1.6,q+.6);rbox(on?'#b8650c':'#15112e',x,y,w,h,q);
 rbox(on?vgrad(y,h-l,'#fff0a0','#ffd23f','#ffb52a'):vgrad(y,h-l,'#433c78','#2d2858'),x,y,w,h-l,q);rbox(on?'rgba(255,255,255,.7)':'rgba(255,255,255,.14)',x+q*.6,y+.8,w-q*1.2,.9,.45)}
/* a quiet row: something to read, not to press */
function cell(x,y,w,h,c){rbox(c||'rgba(30,26,62,.82)',x,y,w,h,Math.min(4,h/3))}
function pill(s,x,y,c,bg,right){const w=tw(s,1)+9;if(right)x-=w;rbox(bg,x,y,w,11,5.5);text(s,x+4.5,y+2.3,1,c,null);return w}
/* the panel the bottom of a screen sits on */
function drawer(y,c){const h=HH-y+8;rbox(vgrad(y,h,'rgba(34,29,72,.96)','rgba(14,11,34,.97)'),-MX-1,y,HW+2,h,9);hx.save();rr(-MX-1,y,HW+2,h,9);hx.clip();r(c||GOLD,-MX,y,HW,1.4);hx.restore()}
function card(x,y,w,h,c){rbox('rgba(4,3,14,.4)',x-.8,y+.6,w+1.6,h+1.6,7);rbox(vgrad(y,h,'rgba(44,38,88,.95)','rgba(20,16,46,.96)'),x,y,w,h,6.5);if(c){hx.strokeStyle=c;hx.lineWidth=1.1;rr(x+.5,y+.5,w-1,h-1,6);hx.stroke()}}
function bar(x,y,w,h,f,c1,c2){rbox('rgba(6,4,18,.85)',x-1,y-1,w+2,h+2,h/2+1);f=Math.max(0,Math.min(1,f));if(f>0){const v=Math.max(h,w*f);rbox(vgrad(y,h,c1,c2),x,y,v,h,h/2);rbox('rgba(255,255,255,.45)',x+h*.4,y+h*.14,Math.max(0,v-h*.8),h*.2,h*.1)}}
function toast(s,y){const w=Math.min(CW-8,tw(s,1)+16);rbox('rgba(12,9,30,.94)',CW/2-w/2,y-4,w,15,7);ftext(s,CW/2-w/2+8,y,1,GOLD,null,w-16)}
function heart(x,y,s){hx.fillStyle='#ff5c88';hx.beginPath();hx.moveTo(x,y+s*.9);hx.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.9,y-s*1.15,x,y-s*.35);hx.bezierCurveTo(x+s*.9,y-s*1.15,x+s*1.5,y-s*.1,x,y+s*.9);hx.fill()}
/* ---------- photographs ---------- */
const SNAP={},SNAPQ=[],SPX=256;let SFB=null,SBUF=null,SCV=null;
function snap(k){const s=SNAP[k];if(s!==undefined)return s;SNAP[k]=null;SNAPQ.push(k);return null}
/* one picture: paint() draws around the origin; the view is s units tall, centred on (x,y) */
function snapShot(paint,x,y,s,yaw,pit){const S=SPX,f=.3,d=s/2/Math.tan(f/2),asp=GL3.asp;GL3.asp=1;setCam([x+Math.sin(yaw)*d*Math.cos(pit),y+Math.sin(pit)*d,Math.cos(yaw)*d*Math.cos(pit)],[x,y,0],f);GL3.asp=asp;frameBegin();
 setLight([.45,.75,.7],[1.15,1.08,.98],[.5,.48,.62]);setFog('#000000',1e5,2e5);paint();
 gl.activeTexture(gl.TEXTURE0);if(!SFB){SFB=target(S,S,false,gl.LINEAR);SFB.r=depthBuf(S,S,0);SBUF=new Uint8Array(S*S*4)}
 upload();gl.bindFramebuffer(gl.FRAMEBUFFER,SFB.f);gl.viewport(0,0,S,S);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 SMM.fill(0);SMM[12]=9;SMM[15]=1;curTex=null;for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);setCommon(PRG.lit,.5);flush(Q.solid);
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);flush(Q.alpha);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.readPixels(0,0,S,S,gl.RGBA,gl.UNSIGNED_BYTE,SBUF);gl.bindFramebuffer(gl.FRAMEBUFFER,null);curTex=null}
const TONE=new Uint8ClampedArray(256);for(let i=0;i<256;i++){let c=i/127.5*.8;c=Math.min(1,c*(2.51*c+.03)/(c*(2.43*c+.59)+.14));c=c+(c*c*(3-2*c)-c)*.22;TONE[i]=c*255}
function snapBox(top){const S=SPX;let x0=S,x1=-1,y0=S,y1=-1,n=0,sx=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(SBUF[(y*S+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)return null;for(let y=Math.floor(y1-(y1-y0)*top);y<=y1;y++)for(let x=0;x<S;x++)if(SBUF[(y*S+x)*4+3]>40){n++;sx+=x}return{x0,x1,y0,y1,mx:sx/n}}
function snapOut(bg){const S=SPX;if(!SCV){SCV=document.createElement('canvas');SCV.width=SCV.height=S}const x=SCV.getContext('2d'),im=x.createImageData(S,S),d=im.data;
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const a=((S-1-j)*S+i)*4,b=(j*S+i)*4;d[b]=TONE[SBUF[a]];d[b+1]=TONE[SBUF[a+1]];d[b+2]=TONE[SBUF[a+2]];d[b+3]=SBUF[a+3]}x.putImageData(im,0,0);
 const c=document.createElement('canvas'),n=128;c.width=c.height=n;const g=c.getContext('2d');g.imageSmoothingQuality='high';
 if(bg){const q=n*.2;g.beginPath();g.moveTo(q,0);g.arcTo(n,0,n,n,q);g.arcTo(n,n,0,n,q);g.arcTo(0,n,0,0,q);g.arcTo(0,0,n,0,q);g.closePath();g.clip();const G_=g.createRadialGradient(n*.5,n*.35,4,n*.5,n*.5,n*.8),h=hex(bg),m=(t,k)=>'rgb('+h.map(v=>Math.round(255*Math.min(1,v*k+t))).join(',')+')';G_.addColorStop(0,m(.26,.9));G_.addColorStop(1,m(.02,.42));g.fillStyle=G_;g.fillRect(0,0,n,n)}
 g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=5;g.shadowOffsetY=3;g.drawImage(SCV,0,0,n,n);return c}
function snapMake(k){const t=k[0],id=k.slice(2);let paint,yaw=.42,pit=.24,big=70,bg=null,top=1,span=1.12;
 if(t==='k'){const h=heroOf(id),kd=KIND[id];if(!h)return null;paint=()=>drawKeeper(kd,0,0,0,{id:'snap-'+id,frozen:1});bg=h.col;pit=.1;yaw=.34;if(!KMESH[kd]&&kd!=='LOUIE')top=.46}
 else if(t==='b'){paint=()=>{mId();draw(BUD[+id],{rim:.4})};pit=.12;yaw=.2}
 else if(t==='f'){if(!BUDDY[id])return null;paint=()=>{mId();buddy(id,0,0,0,{rim:.4})}}
 else{const m=GLM[id];if(!m)return null;paint=()=>{mId();draw(m,{rim:.4,add:.02})}}
 const ad=ADT;ADT=0;snapShot(paint,0,8,big,yaw,pit);const b=snapBox(top);if(!b){ADT=ad;return null}
 const u=big/SPX,H=(b.y1-b.y0+1)*u,W=(b.x1-b.x0+1)*u;let s,cy,cxw;
 if(top<1){s=Math.max(H*.6,4);cy=8+(b.y1-SPX/2)*u-s*.47;cxw=(b.mx-SPX/2)*u}else{s=Math.max(H,W)*span;cy=8+((b.y0+b.y1)/2-SPX/2)*u;cxw=((b.x0+b.x1)/2-SPX/2)*u}
 /* slide sideways along the picture, not the world */
 snapShot(()=>{const v=GL3.vp;const k2=-2*cxw/s;for(let i=0;i<4;i++)v[i*4]+=k2*v[i*4+3];paint()},0,cy,s,yaw,pit);ADT=ad;return snapOut(bg)}
function snapTick(){if(!GL3.ok||GFX.q<0)return;for(let n=0;n<2&&SNAPQ.length;n++){const k=SNAPQ.shift();try{SNAP[k]=snapMake(k)}catch(e){SNAP[k]=null;if(navigator.webdriver)console.error('snap '+k+' '+e.message)}}}
{const _d=drawScene;drawScene=function(dt){if(SNAPQ.length)snapTick();_d(dt)}}
function pic(k,x,y,s){const c=snap(k);if(!c)return false;hx.drawImage(c,x-s/2,y-s/2,s,s);return true}
/* what stands for each item */
const ITEMP={louie:'k:louie',bell:'g:🔔',wrench:'g:🔧',coin:'g:🪙',feather:'g:🪶',cuya:'f:CUYAPUP',bess:'f:BESSLING',grass:'f:GRASSKIN',head:'g:i:seed',reroll:'k:erin'};
const itemPic=id=>ITEMP[id]||'g:i:'+id;
function item(id,n,x,y,s,c){if(!pic(itemPic(id),x,y,s))text(n[0],x-tw(n[0],1)/2,y-3.2,1,c||'#a8f080',null)}
/* a sprout; a flat one until its picture is ready */
function spr2(x,y,t,s){s=s||1;if(pic('b:'+t,x,y-1.2*s,14.5*s))return;const T=TYPES[t];circ(T.c,x,y,3.6*s);circ(T.l,x-1.2*s,y-1.4*s,1.1*s);circ('#58c048',x+1.4*s,y-6.6*s,1.4*s)}
/* a keeper's portrait: their face, on their colour */
function face(h,x,y,s,on){rbox(on?'#ffffff':'rgba(6,4,18,.8)',x-1.2,y-1.2,s+2.4,s+2.4,s*.2+1.2);if(pic('k:'+h.id,x+s/2,y+s/2,s))return;rbox(h.col,x,y,s,s,s*.2);const z=s>=18?2:1;text(h.n[0],x+s/2-tw(h.n[0],z)/2,y+s/2-OLDPX[z]*.5,z,'#ffffff',null)}
function avChip(x,y,s,p){face(heroOf(p.av)||HERO[0],x,y,s)}
/* ---------- shared bits ---------- */
/* the left and right edges a heading keeps to: the whole screen when it is wide */
const edL=()=>isWide()?-MX:0,edR=()=>isWide()?HW-MX:240;
function head(t,sub){r(vgrad(0,30,'rgba(12,9,30,.96)','rgba(12,9,30,.8)','rgba(12,9,30,0)'),-MX,0,HW,30);if(t)text(t,edL()+8,5,3,GOLD);if(sub)pill(sub,edR()-5,5,'#c8f8a0','rgba(40,72,44,.92)',true)}
function hint(s,y){ctext(s,y||HH-13,1,'#a8a0cc',null)}
function hd(to,t,sub){head('',sub);let x=edL()+8;if(to){backBtn(to);x+=20}ftext(t,x,5,3,GOLD,'#141018',(sub?edR()-12-tw(sub,1)-9:edR()-8)-x)}
function backBtn(to){const X=edL();tile(X+3,3,20,16,false);hx.strokeStyle='#ffffff';hx.lineWidth=2;hx.lineCap=hx.lineJoin='round';hx.beginPath();hx.moveTo(X+15,6.6);hx.lineTo(X+10.6,10.4);hx.lineTo(X+15,14.2);hx.stroke();hb(X,0,26,22,false,()=>{if(typeof to==='function')to();else back(to)})}
function tabs(list,i,y,set){const w=232/list.length;rbox('rgba(10,8,26,.85)',3,y-1,234,16,6);list.forEach((t,k)=>{const on=k===i,x=4+k*w;if(on)tile(x,y,w-1,14,true);ftext(t,x+(w-1)/2-Math.min(tw(t,1),w-6)/2,y+3.4,1,on?'#3a1c08':'#b0a8d4',null,w-6);hb(x,y,w-1,14,false,()=>set(k))})}
const btnText=(m,x,y,w,h,on,c)=>{tile(x,y,w,h,on);ftext(m,x+w/2-Math.min(tw(m,1),w-6)/2,y+(h-2)/2-3.2,1,on?'#3a1c08':c||'#efeaff',null,w-6)};

/* the thumb buttons show their own cooldown */
const TCD={};function thumbCd(b,v){v=Math.round(Math.max(0,Math.min(1,v))*50)/50;if(TCD[b]===v)return;TCD[b]=v;const e=document.querySelector('.tb[data-b='+b+']');if(e)e.style.setProperty('--p',v)}
/* ---------- while you play ---------- */
function hudPlay(under){const N=RN,M=mul(),W=HW;if(!N)return;
 /* projected words: what buddies say going home, the keeper's own line */
 {const seen=new Set();for(const f of N.fx)if(f.k==='txt'){if(N.supQ>0){if(seen.has(f.s))continue;seen.add(f.s)}const p=project(f.x,14+f.t*14,f.y);if(p)text(f.s,p.x/HK-tw(f.s,1)/2,p.y/HK,1,f.c)}}
 if(!under&&N.say&&!N.ban&&!N.dead){const p=project(N.P.x,30,N.P.y);if(p){const s=N.say.s,w2=Math.min(W-6,tw(s,1)+12),px=p.x/HK,py=p.y/HK,bx=Math.max(3,Math.min(W-w2-3,px-w2/2)),by=Math.max(50,py-18),k=Math.min(1,N.say.t*4);hx.globalAlpha=k;
  rbox('rgba(6,4,18,.5)',bx-.6,by,w2+1.2,14,7);rbox('#ffffff',bx,by,w2,13,6.5);const tx=Math.max(bx+8,Math.min(bx+w2-8,px));hx.beginPath();hx.moveTo(tx-3.5,by+12);hx.lineTo(tx+3.5,by+12);hx.lineTo(tx,by+17);hx.fill();ftext(s,bx+6,by+3.2,1,'#2a1c40',null,w2-12);hx.globalAlpha=1}}
 const fl=N.fx.find(f=>f.k==='flash');if(fl){hx.globalAlpha=Math.max(0,1-fl.t/.4);r('#ffffff',0,0,W,HH);hx.globalAlpha=1}
 hudChaos(N,W);
 /* hurt, and nearly out: the edges of the picture go red */
 const low=N.hp<N.max*.3&&!N.dead&&!N.won?.34+.14*Math.sin(GT*8):0,ed=Math.max(low,Math.min(.9,N.hurtT*2.6));
 if(ed>0){const g=hx.createRadialGradient(W/2,HH/2,Math.min(W,HH)*.36,W/2,HH/2,Math.hypot(W,HH)*.54);g.addColorStop(0,'rgba(255,40,80,0)');g.addColorStop(1,'rgba(255,40,80,'+ed.toFixed(2)+')');r(g,0,0,W,HH)}
 r(vgrad(0,52,'rgba(8,6,22,.82)','rgba(8,6,22,.5)','rgba(8,6,22,0)'),0,0,W,52);
 /* light, super, level */
 r('rgba(6,4,18,.8)',0,0,W,3.4);r(vgrad(0,3,'#d8ffa8','#6ad850'),0,0,W*Math.min(1,N.xp/N.need),2.8);
 face(N.h,5,7,22);const f=N.hp/N.max,sf=Math.min(1,N.sm/N.smNeed),full=sf>=1;
 bar(33,9,60,7,f,f<.3?'#ff90a0':'#fff4a0',f<.3?'#ff2c58':'#ffb020');bar(33,20,60,4.4,sf,full&&((GT*6)|0)%2?'#ffffff':full?'#fff4a0':'#e0a0ff',full?'#ff9020':'#9038f0');
 {const s=String(N.lv),w=Math.max(10,tw(s,1)+5);rbox('#2c7a30',5+22-w*.5,23.4,w,9.6,4.8);text(s,5+22-tw(s,1)/2,25,1,'#ffffff',null)}
 if(N.notes>0)text('NOTES '+Math.ceil(N.notes),40,28,1,'#a8f080');
 if(!under){const tl=N.boss||N.won?'GUARDIAN':mmss(BOSS_AT-N.t),z=N.boss||N.won?2:3,late=BOSS_AT-N.t<30;text(tl,W/2+18-tw(tl,z)/2,z===2?9:7,z,N.boss?'#ff86b0':late?GOLD:'#ffffff')}
 {const cs=String(N.calm);rtext(cs,W-6,9,2,'#ffffff');heart(W-tw(cs,2)-14,14,4.6)}
 if(under)return;
 /* the swarm you have built, and what you carry */
 let x=5,ry=37;const slot=(ev,bd,n,c,fn)=>{if(x>W*.62&&ry<50){x=5;ry=57}if(ev)rbox(GOLD,x-.9,ry-.9,17.8,19.8,5);rbox(bd,x,ry,16,18,4.4);fn(x+8,ry+7.4);for(let i=0;i<n;i++)rbox(c,x+8-n*1.4+i*2.8,ry+14.8,2,2,1);x+=18.5};
 for(let t=0;t<6;t++)if(N.w[t]){const ev=N.evo&&N.evo[t];slot(ev,ev?'#6a4608':'rgba(24,20,52,.78)',ev?0:N.w[t],GOLD,(a,b)=>spr2(a,b+1.8+(ev?1.4:0),t,ev?1.05:.92))}
 for(const p of PS)if(N.p[p.id])slot(0,'rgba(20,44,34,.78)',N.p[p.id],'#a8f080',(a,b)=>item(p.id,p.n,a,b,13));
 for(const q of RL)if(N.r[q.id])slot(0,'rgba(74,46,10,.8)',0,GOLD,(a,b)=>item(q.id,q.n,a,b+1.6,15,'#f8a030'));
 if(full&&!N.won&&((GT*3)|0)%3){const s=bn('sel')+': '+supName(N.h,N.sk),w=tw(s,1)+16,y=N.boss?HH-80:HH-59;rbox('rgba(90,40,4,.85)',W/2-w/2,y-4,w,15,7);CW=W;ctext(s,y,1,GOLD,null)}
 if(N.pop){const u=N.pop.t,k=u<.15?u/.15*1.3:u<.25?1.3-(u-.15)*3:1,a=Math.min(1,(1.6-u)*3);hx.save();hx.globalAlpha=Math.max(0,a);hx.translate(W/2,N.ban?HH*.27+48:(N.ob||N.dareT>0?84:70)+(ry>50?16:0));hx.scale(k,k);text(N.pop.s,-tw(N.pop.s,3)/2,-8,3,GOLD);hx.restore();hx.globalAlpha=1}
 if(N.rad&&!N.dead){const q=N.rad,u=q.t,sl=u<.25?(1-u/.25):u>3.9?(u-3.9)/.3:0,y=HH-72-(N.boss?26:0),X=-sl*W;card(X+4,y,W-8,24);face(q.h,X+7,y+3,18);
  text(q.h.n,X+31,y+3,1,GOLD,null);if(((u*6)|0)%2)circ('#7af060',X+W-13,y+7,1.9);ftext(q.s,X+31,y+13,1,'#ffffff',null,W-44)}
 if(N.boss){const b=N.boss,w=W-44;bar(22,HH-52,w,6.5,b.hp/b.max,'#f0b0ff','#9a30f0');CW=W;ctext(EN[PL().g].n||PL().g,HH-67,2,'#f4dcff')}
 /* A and B: what they do and when they are back */
 const btn=(bx,lab,nm,cd,fu,c1,c2,lip)=>{const y=HH-40,w=74,h=19,rd=cd<=0;rbox('rgba(4,3,14,.45)',bx-.6,y-.2,w+1.2,h+1.6,7);rbox(rd?lip:'#100d24',bx,y,w,h,6.5);rbox(rd?vgrad(y,h-2,c1,c2):'#262048',bx,y,w,h-2,6.5);
  if(!rd){hx.save();rr(bx,y,w,h-2,6.5);hx.clip();r('#4c4384',bx,y,w*(1-cd/fu),h-2);hx.restore()}else rbox('rgba(255,255,255,.35)',bx+4,y+1,w-8,.9,.45);
  circ(rd?'rgba(20,8,30,.4)':'rgba(8,6,22,.5)',bx+9.5,y+8.5,6);text(lab,bx+9.5-tw(lab,2)/2,y+4,2,rd?'#ffffff':'#8f86b8',null);ftext(nm,bx+19,y+5.3,1,rd?'#ffffff':'#9a90c4',null,w-23)};
 const tch=lastDev==='touch';if(tch){thumbCd('a',N.aCd/(N.h.acd*M.cd));thumbCd('b',N.bCd/(12*M.cd))}
 if(!tch||HH>HW)btn(5,bn('b'),'WHISTLE',N.bCd,12*M.cd,'#8a80d8','#5a4ea8','#2c2460');if(!tch||HH>HW)btn(W-79,bn('a'),N.h.an,N.aCd,N.h.acd*M.cd,'#ff7a90','#e02c58','#7a0c2c');
 if(N.ban){const b=N.ban,a=Math.min(1,b.t*3,(b.T-b.t)*4),y=HH*.27,h=b.b?37:24,g=hx.createLinearGradient(0,0,W,0),e=hx.createLinearGradient(0,0,W,0);for(const [p,v] of[[0,.1],[.2,.86],[.8,.86],[1,.1]])g.addColorStop(p,'rgba(16,11,40,'+v+')');for(const [p,v] of[[0,0],[.5,1],[1,0]])e.addColorStop(p,'rgba(255,214,74,'+v+')');
  hx.globalAlpha=Math.max(0,a);r(g,0,y-6,W,h);r(e,0,y-6,W,1.2);r(e,0,y+h-7,W,1.2);CW=W;const z=tw(b.a,3)<W-14?3:2;if(tw(b.a,z)>W-8)ftext(b.a,4,y,z,GOLD,'#141018',W-8);else ctext(b.a,y-(z===3?2:0),z,GOLD);if(b.b){if(tw(b.b,1)>W-8)ftext(b.b,4,y+18,1,'#ffffff',null,W-8);else ctext(b.b,y+18,1,'#ffffff',null)}hx.globalAlpha=1}
 if(N.won&&N.won>4.2){hx.globalAlpha=Math.min(1,(N.won-4.2)*2);r('#ffffff',0,0,W,HH);hx.globalAlpha=1}
 if(N.dead>.5){r('rgba(8,6,20,'+Math.min(.8,(N.dead-.5)).toFixed(2)+')',0,0,W,HH);if(N.dead>1){CW=W;ctext('THE LIGHT WENT OUT',HH/2-12,3,'#d8d0ec');ctext('SKILL ISSUE',HH/2+14,4,'#ff3060')}}
}

/* ---------- who carries the light ---------- */
const isWide=()=>HW>HH*1.25;
/* the grid of faces, shared by the picker and the avatar screen. Six across, as the buttons expect */
function faces(sel,x0,y0,cw,ch,vr,openF,pick){const nr=Math.ceil(HERO.length/6),sr=Math.floor(sel/6),r0=Math.max(0,Math.min(nr-vr,sr-((vr/2)|0))),s=Math.min(cw-4,ch-6);
 HERO.forEach((q,i)=>{const rw=(i/6)|0;if(rw<r0||rw>=r0+vr)return;const x=x0+(i%6)*(cw+1.6),y=y0+(rw-r0)*(ch+2),on=i===sel,un=openF(q);tile(x,y,cw,ch,on);
  if(un){const rk=openF===heroOpen?rankOf(q.id):1;face(q,x+(cw-s)/2-(rk>1?2:0),y+(ch-2-s)/2,s);for(let k=0;k<rk-1;k++)circ(on?'#a04a08':'#ffb43c',x+cw-3.4,y+ch-6-k*4.4,1.5)}else text('?',x+cw/2-tw('?',2)/2,y+(ch-2)/2-4.5,2,on?'#3a1c08':'#6a62a0',null);
  hb(x,y,cw,ch,on,()=>pick(i))});
 const bh=vr*(ch+2)-2;if(nr>vr){const X=x0+6*(cw+1.6)+.2;rbox('rgba(255,255,255,.12)',X,y0,2,bh,1);rbox(GOLD,X,y0+bh*r0/nr,2,bh*vr/nr,1)}return bh}
function menuPick(){const h=HERO[G.si],open=heroOpen(h),wide=isWide();let x,y,w,bot=HH-17;
 if(wide){const cw=25;faces(G.si,-MX+6,27,cw,23,Math.max(3,Math.floor((HH-42)/25)),heroOpen,i=>{G.si=i});w=Math.min(190,HW*.42);x=-MX+HW-w-2;card(x-6,28,w+2,HH-46);y=35;bot=HH-24;w-=12}
 else{const vr=Math.max(2,Math.floor((HH-300)/36));faces(G.si,5,28,36,34,vr,heroOpen,i=>{G.si=i});y=Math.max(28+vr*36+4,HH-172);drawer(y);y+=8;x=9;w=222}
 head('WHO CARRIES THE LIGHT?',HERO.filter(heroOpen).length+' / '+HERO.length);
 const rk=rankOf(h.id);if(open)pill('RANK '+rk,x+w,y-1,'#ffd890','rgba(110,62,10,.9)',true);ftext(open?h.n:'???',x,y,3,GOLD,'#141018',w-(open?46:0));y+=17;
 const line=(s,c,dx=0)=>{for(const l of wrap(s,w-dx,1)){if(y<bot-5)text(l,x+dx,y,1,c,null);y+=9.6}};
 const row=(t,bg,s,c)=>{if(y>bot-6)return;const k=wide?0:36;rbox(bg,x,y-1.6,32,10.4,3.4);text(t,x+16-tw(t,1)/2,y+.4,1,'#ffffff',null);if(wide){y+=0;const q=wrap(s,w,1);const f=s.indexOf(': ');if(f>0){ftext(s.slice(0,f),x+36,y+.4,1,'#ffffff',null,w-36);y+=11;line(s.slice(f+2),c)}else{ftext(s,x+36,y+.4,1,'#ffffff',null,w-36);y+=11}}else line(s,c,k);y+=2.4};
 line(h.tag,'#a8f080');y+=2.4;
 if(!open){const q=GOALS.find(o=>o.id===h.goal),[a,b]=q.p(SV.stat),f=q.f||String;line('ON THE TRAIL: '+q.n,'#ff9ab0');line(q.d+'.','#ffffff');y+=3;bar(x+1,y,w*.6,5,a/b,'#d8ffa8','#58c048');text(f(Math.min(a,b))+' / '+f(b),x+w*.6+8,y-.6,1,'#c8c0e8',null)}
 else{const sk=supOf(h),sw=SIGW[h.id];if(sw)row('AUTO','#1c7a8c',sw.n,'#ffffff');row(bn('a'),'#c02850',h.an+': '+h.ad,'#e8e2fa');row('SUPER','#b06a08',supName(h,sk)+': '+(sk?h.sd2:h.sd),'#e8e2fa');if(rk>=3){text(bn('sel')+': SWITCH TO '+supName(h,1-sk),x,y,1,'#ffd890',null);y+=11}
  if(y<bot-6){spr2(x+5,y+5,h.st,.85);text('LEADS WITH '+TYPES[h.st].n+' SPROUTS',x+15,y+1,1,'#ffffff',null);y+=12}line(h.pas,'#d8d0ec');
  if(BIO[h.id]){const L=wrap(BIO[h.id],w,1);if(y+2+L.length*9.6<=bot){y+=2;line(BIO[h.id],'#a89cd0')}}
  if(rk<5&&y<bot-6){const c=SV.mast[h.id]||0;line('RANK '+(rk+1)+' AT '+MR[rk]+' CALMED ('+c+'): '+(rk===2?h.s2:MRW[rk].toUpperCase()),'#8f86b8')}}
 if(G.noteT>0)toast(G.note,HH-32);hint(open?bn('a')+': GO    '+bn('b')+': BACK':bn('b')+': BACK')}
XDRAW.avatar=()=>{const p=pfById(G.avId)||curP(),h=HERO[G.avi],all=()=>true,pick=i=>{G.avi=i},wide=isWide();
 if(wide)faces(G.avi,-MX+6,27,25,23,Math.max(3,Math.floor((HH-42)/25)),all,pick);else faces(G.avi,5,28,36,34,Math.max(2,Math.floor((HH-190)/36)),all,pick);
 hd(avBack,'PICK YOUR AVATAR',p.name);let y=HH-(wide?70:82),x=9,w=222;if(wide){w=Math.min(178,HW*.4);x=-MX+HW-w-8;card(x-7,y-7,w+12,52)}else drawer(y-7);text(h.n,x,y,3,GOLD);y+=17;for(const l of wrap(BIO[h.id]||h.tag,w,1).slice(0,3)){text(l,x,y,1,'#d8d0ec',null);y+=9.6}
 ctext('JUST FOR LOOKS. PLAY AS ANYONE YOU HAVE OPENED.',HH-24,1,'#8f86b8',null);hint(bn('a')+': THIS ONE    '+bn('b')+': BACK');if(G.noteT>0)toast(G.note,HH-36)};

/* ---------- the trail and Sunkeep ---------- */
function menuTrail(){const n=GOALS.filter(q=>SV.done[q.id]).length,rh=33,vis=Math.max(3,Math.floor((HH-66)/rh)),top=cl(G.gi-((vis/2)|0),0,Math.max(0,GOALS.length-vis));
 for(let i=top;i<Math.min(GOALS.length,top+vis);i++){const q=GOALS[i],y=27+(i-top)*rh,on=i===G.gi,dn=!!SV.done[q.id],[a,b]=q.p(SV.stat),f=q.f||String;tile(5,y,230,rh-3,on);hb(5,y,230,rh-3,on,()=>{G.gi=i});
  circ(dn?'#48b840':on?'#c8841c':'#1a1638',15.5,y+14,6);if(dn){hx.strokeStyle='#ffffff';hx.lineWidth=2;hx.lineCap=hx.lineJoin='round';hx.beginPath();hx.moveTo(12.7,y+14.2);hx.lineTo(14.8,y+16.4);hx.lineTo(18.6,y+11.8);hx.stroke()}
  const pg=dn?'DONE':f(Math.min(a,b))+' / '+f(b);rtext(pg,229,y+5,1,on?'#7a3c08':dn?'#8ed878':'#b0a8d4',null);ftext(q.n,27,y+5,1,on?'#3a1c08':dn?'#a8f080':GOLD,null,194-tw(pg,1));
  ftext(q.d,27,y+(dn?16:14.5),1,on?'#6a3c14':'#c4bce4',null,202);if(!dn)bar(28,y+24,200,2.4,a/b,'#d8ffa8','#58c048')}
 head("KEEPER'S TRAIL",n+' / '+GOALS.length);const q=GOALS[G.gi];if(G.noteT>0)toast(G.note,HH-28);else{const s='REWARD: '+q.rw.toUpperCase();ftext(s,Math.max(4,120-tw(s,1)/2),HH-28,1,'#ffa0b4',null,232)}hint(bn('a')+': BACK')}
function menuShop(){const rh=Math.min(44,Math.floor((HH-60)/UPS.length));
 UPS.forEach((u,i)=>{const y=28+i*rh,on=i===G.ui,lv=SV.up[u.id],s=Math.min(30,rh-9);tile(5,y,230,rh-3,on);hb(5,y,230,rh-3,on,()=>{G.ui=i});rbox(on?'#7a4208':'#14102e',10,y+(rh-5-s)/2,s,s,5);item(u.id,u.n,10+s/2,y+(rh-5)/2,s*(ITEMP[u.id]&&ITEMP[u.id][0]==='k'?.9:.96));
  const X=17+s;text(u.n,X,y+(rh>=34?6:4),rh>=34?2:1,on?'#3a1c08':GOLD,on?null:undefined);text(u.d,X,y+(rh>=34?21:15),1,on?'#6a3c14':'#c4bce4',null);
  for(let k=0;k<3;k++)circ(k<lv?'#58c048':on?'#c8841c':'#14102e',206+k*8,y+(rh>=34?26:18),2.7);const can=SV.seeds>=u.c[lv],c=lv>=3?'MAX':String(u.c[lv]);rtext(c,228,y+6,rh>=34?2:1,on?(lv>=3||can?'#2c7020':'#a02040'):lv>=3||can?'#a8f080':'#8f86b8',null)});
 head('SUNKEEP','SEEDS '+SV.seeds);if(G.noteT>0)toast(G.note,HH-28);hint(bn('a')+': BUY    '+bn('b')+': BACK')}

/* ---------- picks: level up, gifts, finds ---------- */
function menuCards(){r(vgrad(0,HH,'rgba(10,7,30,.62)','rgba(10,7,30,.86)'),0,0,HW,HH);MX=(HW-240)/2;CW=240;hx.translate(MX,0);const n=G.cards.length,chh=Math.min(66,Math.floor((HH-66)/Math.max(3,n))),y0=(HH-(n*(chh+5))-36)/2+28;
 const t=G.find?'A FIND FROM THE VALLEY':G.gift?'A GIFT OF LIGHT':'LEVEL '+RN.lv+'!',tz=tw(t,4)>228?3:4;ctext(t,y0-(tz===4?28:25),tz,GOLD);
 G.cards.forEach((c,i)=>{const y=y0+i*(chh+5),on=i===G.ci,sl=Math.max(0,1-((G.ct||0)-i*.07)/.22),ev=c.k==='e',s=chh-14,big=chh>=50;hx.save();hx.translate(sl*sl*HW,0);
  if(ev||c.k==='r'){rbox(ev?((GT*5|0)%2?'#ffffff':'#ffd23f'):'#f8942c',6,y-2,228,chh+3,8)}tile(8,y,224,chh,on);const sx=14,sy=y+6;rbox(on?vgrad(sy,s,'#8a4c0c','#5c2c08'):vgrad(sy,s,'#1c1740','#100c28'),sx,sy,s,s,6);
  if(on||ev){const g=hx.createRadialGradient(sx+s/2,sy+s/2,1,sx+s/2,sy+s/2,s*.55);g.addColorStop(0,'rgba(255,224,120,.55)');g.addColorStop(1,'rgba(255,224,120,0)');rbox(g,sx,sy,s,s,6)}
  const cx=sx+s/2,cy=sy+s/2+(on?Math.sin(GT*4)*.8:0);if(c.k==='w'||ev)spr2(cx,cy+3,c.t,s/(ev?14.5:16.5));else item(c.k==='p'?c.p.id:c.k==='r'?c.r.id:'jam',c.k==='p'?c.p.n:c.k==='r'?c.r.n:'+',cx,cy,s*.92);
  const X=sx+s+7,W=226-X,sb=cardSub(c),pw=sb?tw(sb,1)+13:0;if(sb)pill(sb,227,y+5,on?'#ffffff':ev?'#3a1c08':'#ffffff',on?'#a0400c':ev?GOLD:sb==='NEW'?'#c02850':c.k==='r'?'#b06a08':'#3c8a38',true);
  ftext(cardName(c),X,y+(big?7:5),big?2:1,on?'#3a1c08':GOLD,on?null:undefined,W-pw);wrap(cardDesc(c),W,1).slice(0,big?4:3).forEach((l,k)=>text(l,X,y+(big?22:16)+k*9.4,1,on?'#54300c':'#dcd6f2',null));hx.restore();hb(8,y,224,chh,on,()=>{G.ci=i})});
 const f=G.lock>0?'...':bn('a')+': TAKE IT'+(RN.rr>0&&G.cards[0].k!=='b'&&G.cards[0].k!=='r'?'    '+bn('sel')+': REROLL ('+RN.rr+')':'');ctext(f,Math.min(HH-13,y0+n*(chh+5)+4),1,'#d8d0ec',null)}

/* ---------- pause ---------- */
function menuPause(){r(vgrad(0,HH,'rgba(10,7,30,.7)','rgba(10,7,30,.88)'),0,0,HW,HH);const N=RN,wide=isWide();MX=(HW-240)/2;CW=240;hx.translate(MX,0);
 const y=wide?HH*.24:HH*.16,bx=wide?4:44,bw=wide?104:152;text('PAUSED',bx+bw/2-tw('PAUSED',4)/2,y-8,4,GOLD);PM2.forEach((m,i)=>{const on=i===G.pi,yy=y+24+i*23;btnText(m,bx,yy,bw,20,on);hb(bx,yy,bw,20,on,()=>{G.pi=i})});
 const L=[];for(let t=0;t<6;t++)if(N.w[t]){const ev=N.evo&&N.evo[t];L.push([(x,q)=>spr2(x,q+1.6,t,.9),wName(t),ev?'EVOLVED':'LV '+N.w[t],ev?GOLD:'#ffffff',!ev&&N.w[t]>=5?'EVOLVES WITH '+psOf(EVO[t].w).n:''])}
 for(const p of PS)if(N.p[p.id])L.push([(x,q)=>item(p.id,p.n,x,q,12),p.n,'LV '+N.p[p.id],'#b8f498','']);for(const q of RL)if(N.r[q.id])L.push([(x,k)=>item(q.id,q.n,x,k,12,'#f8a030'),q.n,'FIND','#ffc060','']);
 const px=wide?114:12,pw=wide?HW-MX-px-4>216?216:122:216,py=wide?y-10:y+126,room=HH-py-12;card(px,py,pw,Math.min(room,24+Math.max(1,L.length)*13+L.filter(q=>q[4]).length*9));
 {const s=PL().n+'  ·  '+mmss(N.t)+'  ·  LV '+N.lv;ftext(s,px+8,py+7,1,'#a8f080',null,pw-16)}let yy=py+20;for(const q of L){if(yy>py+room-14)break;q[0](px+14,yy+3.6);ftext(q[1],px+25,yy,1,q[3],null,pw-68);rtext(q[2],px+pw-8,yy,1,'#b0a8d4',null);yy+=13;if(q[4]){ftext(q[4],px+25,yy-2.4,1,GOLD,null,pw-34);yy+=9}}}

/* ---------- the title ---------- */
function logo(y){const p=1+.012*Math.sin(GT*2);hx.save();hx.translate(120,y+14);hx.scale(p,p);const s='LIGHTSWARM',k=Math.min(1.36,226/tw(s,5));const g=hx.createRadialGradient(0,2,4,0,2,120);g.addColorStop(0,'rgba(255,190,70,.34)');g.addColorStop(1,'rgba(255,190,70,0)');hx.save();hx.scale(1,.42);hx.fillStyle=g;hx.fillRect(-130,-130,260,260);hx.restore();
 hx.scale(k,k);const w=tw(s,5);hx.lineJoin='round';fnt(5);hx.textBaseline='alphabetic';hx.strokeStyle='#5a1e08';hx.lineWidth=9;hx.strokeText(s,-w/2,12.6);hx.strokeStyle='#28103a';hx.lineWidth=6;hx.strokeText(s,-w/2,10.4);text(s,-w/2,-11.5,5,GOLD,'#28103a');hx.restore();
 rbox('#5a1e08',103,y+32.4,34,15.6,7.8);rbox(vgrad(y+30,15,'#ff8a5a','#e03a4c'),103,y+30.6,34,15.6,7.8);text('64',120-tw('64',2)/2,y+34,2,'#ffffff',null)}
function menuTitle(){const cy=HH*.3,p=curP();r(vgrad(HH*.52,HH*.48,'rgba(8,6,24,0)','rgba(8,6,24,.72)'),-MX,HH*.52,HW,HH*.48);r(vgrad(0,HH*.3,'rgba(8,6,24,.5)','rgba(8,6,24,0)'),-MX,0,HW,HH*.3);
 const M=TM2,two=HH-HH*.5<M.length*19+26,rows=two?Math.ceil(M.length/2):M.length,y0=two?Math.max(84,HH-rows*19-24):Math.min(HH-M.length*19-24,HH*.5);
 logo(Math.max(20,cy-78));if(!two)ctext('AN EXPEDITION FROM SUNKEEP',Math.max(20,cy-78)+53,1,'#c8f8a0');
 M.forEach((m,i)=>{const on=i===G.mi,c=two?(i<rows?0:1):0,rw=two?i%rows:i,x=two?(c?122:6):44,ww=two?112:152,y=y0+rw*19;btnText(m,x,y,ww,17,on);hb(x,y,ww,17,on,()=>{G.mi=i})});
 /* who is playing, top left; tap to switch */
 const w=tw(p.name,1)+28,X=edL();tile(X+3,3,w,19,false);avChip(X+6,5,13,p);text(p.name,X+23,8.6,1,'#ffffff',null);hb(X+3,3,w,19,false,()=>{titleGo('PROFILES')});
 if(G.noteT>0)toast(G.note,HH-30);
 text('SEEDS '+SV.seeds+'   RANK '+krOf(SV.stat.calm)[0],X+5,HH-14,1,GOLD,null);rtext(SV.wins?'GUARDIANS LIT '+SV.wins:SV.best.t?'BEST '+mmss(SV.best.t):'ROOTDEEP 64 ENGINE',edR()-5,HH-14,1,'#a8a0cc',null)}

/* ---------- the map ---------- */
function menuPlace(){const op=PLACES.filter(placeOpen),wins=SV.stat.winsAt||{},lit=PLACES.filter(p=>wins[p.id]).length;
 const W=HW,wide=isWide(),bot=HH-(wide?74:98),K_=.62,cx=120,cy=(24+bot)/2+4,sel=op[Math.min(G.li||0,op.length-1)]||PLACES[0],t=mxy(sel);
 if(G.mcx===undefined){G.mcx=t[0];G.mcy=t[1]}G.mcx+=(t[0]-G.mcx)*.15;G.mcy+=(t[1]-G.mcy)*.15;const P=id=>{const q=MAPXY[id]||[0,0];return[cx+(q[0]-G.mcx)*K_,cy+(q[1]-G.mcy)*K_]};
 r(vgrad(0,bot,'#1a1444','#0c0a24'),-MX,0,W,HH);
 for(let i=0;i<70;i++){const x=((i*137.5-G.mcx*.25)%W+W)%W-MX,y=((i*71.3-G.mcy*.25)%bot+bot)%bot;hx.globalAlpha=.2+.3*Math.abs(Math.sin(GT*.8+i));circ('#ffffff',x,y,i%7?.5:.95)}hx.globalAlpha=1;
 hx.save();hx.beginPath();hx.rect(-MX,0,W,bot+9);hx.clip();
 /* regions: a pool of each game's colour */
 const rg={};for(const p of PLACES){const g=REGION[p.id]||'?';(rg[g]=rg[g]||[]).push(P(p.id))}
 for(const g in rg){const L=rg[g],x=L.reduce((a,q)=>a+q[0],0)/L.length,y=L.reduce((a,q)=>a+q[1],0)/L.length;let q0=36;for(const q of L)q0=Math.max(q0,Math.hypot(q[0]-x,q[1]-y)+30);const c=hex(RGC[g]||'#ffffff').map(v=>Math.round(v*255)).join(','),G_=hx.createRadialGradient(x,y,2,x,y,q0);G_.addColorStop(0,'rgba('+c+',.34)');G_.addColorStop(.6,'rgba('+c+',.17)');G_.addColorStop(1,'rgba('+c+',0)');hx.fillStyle=G_;hx.fillRect(x-q0,y-q0,q0*2,q0*2);
  const ly=y-q0+12,lw=tw(g,1)/2+4,hit=PLACES.some(p=>{const q=P(p.id);return Math.abs(q[0]-x)<lw+24&&ly>q[1]-14&&ly<q[1]+20});if(!hit){hx.globalAlpha=.6;text(g,x-tw(g,1)/2,ly,1,mixs(RGC[g]||'#ffffff'),null);hx.globalAlpha=1}}
 /* paths */
 hx.lineCap='round';for(const [a,b] of MAPEDGE){const pa=PLACES.find(p=>p.id===a),pb=PLACES.find(p=>p.id===b);if(!pa||!pb)continue;const A=P(a),B=P(b),la=wins[a]&&wins[b],o=placeOpen(pa)&&placeOpen(pb),dr=(c,w,d)=>{hx.strokeStyle=c;hx.lineWidth=w;hx.setLineDash(d);hx.beginPath();hx.moveTo(A[0],A[1]);hx.lineTo(B[0],B[1]);hx.stroke()};if(la){dr('rgba(255,200,60,.25)',6,[]);dr('#ffd84a',2,[])}else dr(o?'#8a7cc0':'#3a3364',o?1.8:1.4,[.1,4.4])}hx.setLineDash([]);
 /* places */
 for(const p of PLACES){const [x,y]=P(p.id),i=op.indexOf(p),open=i>=0,on=p===sel,w=wins[p.id],q=on?9:7,rc=RGC[REGION[p.id]]||'#ffffff';
  if(w||on){const g=hx.createRadialGradient(x,y,2,x,y,22);g.addColorStop(0,w?'rgba(255,214,80,.6)':'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,214,80,0)');hx.fillStyle=g;hx.fillRect(x-22,y-22,44,44)}
  circ('rgba(4,3,14,.5)',x,y+1.8,q+.6);circ(open?rc:'#2c2650',x,y,q);circ(!open?'#1c1838':w?vgrad(y-q,q*2,'#fff4b0','#ffb52a'):vgrad(y-q,q*2,'#ffffff','#b8b0e0'),x,y,q-2);
  if(!open)text('?',x-tw('?',1)/2,y-3.2,1,'#6a62a0',null);else if(w)heart(x,y+.2,2.9);if(on){hx.strokeStyle='#ffffff';hx.lineWidth=1.3;hx.beginPath();hx.arc(x,y,12+Math.sin(GT*6)*1.4,0,7);hx.stroke()}
  const nm=open?p.n:'???';if(open||on)text(nm,x-tw(nm,1)/2,y+(on?15:10),1,on?'#ffffff':w?GOLD:'#cfc8ea','#120e2c');if(open)hb(x-13,y-13,26,26,on,()=>{G.li=i})}
 hx.restore();head('THE MAP',lit+' / '+PLACES.length+' LIT');
 /* the chosen place */
 const rc=RGC[REGION[sel.id]]||GOLD;drawer(bot,rc);let y=bot+8;text(sel.n,9,y,3,GOLD);if(wins[sel.id])pill('LIT',232,y,'#ffffff','#3c8a38',true);y+=18;
 text(REGION[sel.id]||'',9,y,1,mixs(rc),null);rtext('GUARDIAN: '+(EN[sel.g].n||sel.g),232,y,1,'#ff9ab0',null);y+=11.5;wrap(sel.d,222,1).slice(0,wide?2:3).forEach(l=>{text(l,9,y,1,'#dcd6f2',null);y+=9.6});
 hint(bn('a')+': GO    '+bn('b')+': BACK    STICK: MOVE')}
/* a region's colour, light enough to read */
const mixs=c=>'rgb('+hex(c).map(v=>Math.round(255*(v*.55+.45))).join(',')+')';

/* ---------- the report ---------- */
function menuReport(){const R_=G.rep;let y=Math.max(30,HH*.1);head('EXPEDITION REPORT');
 const PQ=placeOf(R_.pl),gn=(EN[PQ.g].n||PQ.g).toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()),t=R_.won?(PQ.id==='hollow'?'THE HOLLOW REMEMBERS':'THE '+PQ.sig+' IS HOME'):'THE LIGHT WENT OUT';ctext(t,y,tw(t,3)>232?2:3,R_.won?GOLD:'#d8d0ec');y+=20;
 wrap(R_.won?PQ.rw[R_.first?0:1]:R_.t>=BOSS_AT?'So close. '+gn+' was awake. Louie dragged you home by the collar.':'Louie dragged you home by the collar. The sprouts walked back by themselves.',220,1).forEach(l=>{ctext(l,y,1,'#ffffff',null);y+=10});y+=6;
 [['LASTED',mmss(R_.t)],['CALMED',String(R_.calm)],['LEVEL',String(R_.lv)]].forEach((q,i)=>{const x=22+i*66;card(x,y,64,34);text(q[1],x+32-tw(q[1],3)/2,y+6,3,'#ffffff');text(q[0],x+32-tw(q[0],1)/2,y+22.5,1,'#b0a8d4',null)});y+=39;
 tile(22,y,196,22,1);text('SEEDS HOME',32,y+7,1,'#54300c',null);rtext('+'+R_.seeds,208,y+4.6,3,'#3a1c08',null);y+=29;
 const wn=R_.w.filter(v=>v).length;if(wn&&y<HH-70){let x=120-(wn*20)/2;for(let i=0;i<6;i++)if(R_.w[i]){const ev=R_.evo&&R_.evo[i];rbox(ev?'#8a5a08':'rgba(30,26,62,.85)',x+1,y,18,18,5);spr2(x+10,y+10.8,i,1.05);x+=20}y+=25}
 if(R_.rec.length&&y<HH-40){const s='NEW RECORD: '+R_.rec.join(', ');ftext(s,120-Math.min(220,tw(s,1))/2,y,1,'#ff9ab0',null,220);y+=13}
 if(R_.kr&&y<HH-40){const k=R_.kr;text('KEEPER RANK '+k[0],24,y,1,R_.kup?GOLD:'#dcd6f2',null);bar(112,y+1,102,5.4,k[1]/k[2],'#ffe090','#f8942c');y+=13;if(R_.kup){ctext('RANK UP!  +'+R_.kpay+' SEEDS',y,1,GOLD,null);y+=12}}
 if(R_.rank&&y<HH-40){ftext(R_.hero.n+' IS RANK '+R_.rank+': '+MRW[R_.rank-1].toUpperCase(),12,y,1,'#ffc060',null,216);y+=13}
 for(const q of R_.un)if(y<HH-44){cell(12,y-2,216,13,'rgba(36,74,40,.9)');ftext('TRAIL: '+q.rw.toUpperCase(),19,y+1,1,'#c8f8a0',null,202);y+=15}
 if(G.lock<=0){ctext(bn('a')+': GO AGAIN',HH-30,2,GOLD);hint(bn('b')+': SUNKEEP ('+SV.seeds+' SEEDS)    '+bn('sel')+': TITLE',HH-13)}}

/* ---------- the story, how it works ---------- */
function menuStory(){const p=STORY[G.ip],who=p[1]&&HERO.find(h=>h.n===p[1]),L=wrap(p[0],who?162:206,1),h=Math.max(who?56:34,L.length*11+(p[1]?32:20)),y=Math.min(HH*.56,HH-h-34);card(6,y,228,h);const x=who?62:17;if(who)face(who,13,y+8,40);let ty=y+10;
 if(p[1]){text(p[1],x,ty,2,GOLD);ty+=16}L.forEach((l,i)=>text(l,x,ty+i*11,1,'#ffffff',null));for(let i=0;i<STORY.length;i++)circ(i===G.ip?GOLD:'rgba(255,255,255,.28)',120+(i-(STORY.length-1)/2)*9,y+h+9,i===G.ip?2.6:1.8);hint(bn('a')+': GO ON    '+bn('b')+': SKIP')}
function menuHow(){const L=[['g:👣','STICK: WALK. THAT IS ALL YOU STEER.'],['b:0','THE SPROUTS THROW LIGHT BY THEMSELVES.'],['f:PEBBLIT','LIT BUDDIES GO HOME CALM AND LEAVE MOTES.'],['g:⭐','MOTES LEVEL YOU UP: PICK 1 OF 3.'],[bn('a'),"YOUR KEEPER'S OWN MOVE."],[bn('b'),'WHISTLE. CALLS EVERY MOTE, SHOVES THE DARK.'],[bn('sel'),'YOUR SUPER, WHEN ITS BAR IS FULL.'],['g:❤️','YOUR LIGHT IS YOUR LIFE. IT SHRINKS AS IT DIMS.'],['b:2','A LV 5 SPROUT AND ITS PAIR FROM HOME EVOLVE.'],['!','RED ON THE GROUND: GET OUT OF IT.'],['g:⏳','AT 5:00 THE GUARDIAN WAKES. LIGHT IT.'],['g:i:key',"THE KEEPER'S TRAIL OPENS PEOPLE, SPROUTS, ITEMS."],['g:i:seed','SEEDS BUY LASTING UPGRADES AT SUNKEEP.'],[bn('start'),'PAUSE.']];
 const dy=Math.min(26,(HH-46)/L.length);L.forEach(([k,l],i)=>{const y=27+i*dy,h=dy-2,q=Math.min(20,h-1);cell(5,y,230,h);if(k[1]===':')pic(k,18,y+h/2,q);else{const w=Math.min(24,tw(k,1)+7);rbox(k==='!'?'#d02848':'#5a4ea8',18-w/2,y+h/2-5.5,w,11,4);ftext(k,18-Math.min(tw(k,1),w-3)/2,y+h/2-3.2,1,'#ffffff',null,w-3)}ftext(l,34,y+h/2-3.2,1,'#ffffff',null,196)});head('HOW IT WORKS');hint(bn('a')+': BACK')}

/* ---------- the super: a band in the keeper's colour under their face, the name slamming in, over the keeper in 3D ---------- */
function menuSuper(){const u=G.su,h=u.h,t=u.t,W=HW,cy=HH*(isWide()?.68:.64),e=Math.min(1,t/.16),sl=(1-e)*W*1.4,sn=supName(h,u.k),bh=54;
 hx.globalAlpha=e;r(vgrad(0,HH,'rgba(8,6,12,.5)','rgba(8,6,12,.12)','rgba(8,6,12,.72)'),0,0,W,HH);hx.globalAlpha=1;hx.save();hx.translate(W/2,cy);hx.rotate(-.1);const c=hex(h.col),m=(k,a)=>'rgb('+c.map(v=>Math.round(255*Math.min(1,v*k+a))).join(',')+')',g=hx.createLinearGradient(0,-bh/2,0,bh/2);g.addColorStop(0,m(.95,.14));g.addColorStop(1,m(.5,0));
 r('rgba(4,3,14,.5)',-W+sl,-bh/2+3,W*2,bh);r(g,-W+sl,-bh/2,W*2,bh);r('rgba(255,255,255,.75)',-W+sl,-bh/2,W*2,1.6);r('rgba(4,3,14,.35)',-W+sl,bh/2-3,W*2,3);
 for(let i=0;i<7;i++){const x=((i*97+GT*260)%(W*1.6))-W*.8;hx.globalAlpha=.16*e;r('#ffffff',x,-bh/2+6+(i*13)%(bh-14),46,1.6)}hx.globalAlpha=1;
 if(t>.16){const z=tw(sn,5)<W-20?5:tw(sn,4)<W-16?4:3,k=1+Math.max(0,.3-t)*3;hx.scale(k,k);text(sn,-tw(sn,z)/2,-OLDPX[z]*.5,z,'#ffffff')}hx.restore();CW=W;
 if(t>.3)text(h.n,W/2-tw(h.n,2)/2,cy-bh/2-22,2,'#ffffff');if(t>.75){const l=u.k?h.q2:SUPLINE[h.id]||'';if(l){const z=tw(l,2)>W-8?1:2;ctext(l,cy+bh/2+16,z,GOLD)}}
 hb(0,0,W,HH,true,()=>{})}
