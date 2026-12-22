/* =====================================================================
   LIGHTSWARM 64 - moves and effects
   - Every keeper's A move is its own: before this, seventeen shared one
     stomp and sixteen shared one throw. Names and words are unchanged;
     the move now does what they say.
   - Keepers act their moves: throw, stomp, sweep, shout, dash, flex, aim.
   - Smoke, sparks, fire and dust, lit like everything else; soft beams
     and shockwaves; a super goes off with the keeper's own things flying.
   ===================================================================== */
'use strict';
/* ---------- textures made once ---------- */
let RTEX=null,PTEX=null;
function pixTex(N,f){const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=f((x+.5)/N*2-1,(y+.5)/N*2-1),i=(y*N+x)*4;d[i]=d[i+1]=d[i+2]=clamp(g[0],0,1)*255;d[i+3]=clamp(g[1],0,1)*255}
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);texMode(true);return t}
/* a soft-edged ring: sharp outside, fading inward */
const ringTex=()=>RTEX||(RTEX=pixTex(256,(x,y)=>{const r=Math.hypot(x,y);return[1,r>.93?0:sst(.93,.885,r)*(.12*sst(.3,.9,r)+.88*Math.pow(sst(.6,.885,r),3))]}));
const puffTex=()=>PTEX||(PTEX=pixTex(128,(x,y)=>{const r=Math.hypot(x,y),n=fbm(x*.5+.5,y*.5+.5,4,4,80);return[.72+.4*n-.15*y,sst(1,.25,r+(.5-n)*.7)]}));
/* ---------- particles ---------- */
const vpMax=()=>[60,130,230,320][GFX.q];
function vp(o){const N=RN;if(!N.vp)N.vp=[];if(N.vp.length>=vpMax())N.vp.shift();N.vp.push(Object.assign({vx:0,vy:0,vz:0,t:0,l:.6,s:6,g:0,a:.7,k:'puff',gr:1,r:Math.random()*6},o))}
const rc=(c,k)=>c.map(v=>clamp(v*R(1-k,1+k),0,1.4));
function smoke(x,y,z,n,c,sp,s,l){for(let i=0;i<n;i++){const a=R(0,TAU),v=R(.3,1)*sp;vp({x:x+Math.cos(a)*2,y:y+R(0,3),z:z+Math.sin(a)*2,vx:Math.cos(a)*v,vy:R(4,16),vz:Math.sin(a)*v,c:rc(c,.12),s:s*R(.7,1.2),gr:2.1,l:l*R(.7,1.2),a:.5})}}
function sparks(x,y,z,n,c,sp){for(let i=0;i<n;i++){const a=R(0,TAU),v=R(.4,1)*sp;vp({k:'spark',x,y,z,vx:Math.cos(a)*v,vy:R(20,sp),vz:Math.sin(a)*v,g:260,c:rc(c,.2),s:R(1.2,2.6),l:R(.25,.6),a:1})}}
function fire(x,y,z,n,sp,s){for(let i=0;i<n;i++){const a=R(0,TAU),v=R(.1,1)*sp;vp({k:'fire',x:x+Math.cos(a)*3,y:y+R(0,4),z:z+Math.sin(a)*3,vx:Math.cos(a)*v,vy:R(14,46),vz:Math.sin(a)*v,s:s*R(.6,1.2),gr:.5,l:R(.25,.6),a:.95})}}
const flash=(x,y,rad,c)=>RN.fx.push({k:'glow',x,y,rad,c,t:0});
function shock(x,y,rad,c,T){RN.mv.push({k:'ringfx',x,y,rad,c,T:T||.4,t:0})}
/* everything the field already does gets its smoke and sparks here: one look at each new effect */
function vfxTick(dt){const N=RN,P=N.P;if(!N.vp)N.vp=[];
 for(const f of N.fx){if(f._v)continue;f._v=1;const c=f.c?hex(f.c):[1,.85,.5];
  if(f.k==='thump'){const n=Math.min(9,2+f.rad/7|0);if(N.vp.length<vpMax()*.8)for(let i=0;i<n;i++){const a=i/n*TAU+R(0,.4);vp({x:f.x+Math.cos(a)*f.rad*.45,y:2.5,z:f.y+Math.sin(a)*f.rad*.45,vx:Math.cos(a)*f.rad*1.5,vy:R(3,9),vz:Math.sin(a)*f.rad*1.5,c:[.55,.5,.46],s:R(5,9),gr:1.8,l:R(.35,.6),a:.38})}}
  else if(f.k==='boom'){const b=f.rad>30;fire(f.x,8,f.y,b?14:2,b?70:26,b?13:7);sparks(f.x,9,f.y,b?16:3,c,b?170:100);smoke(f.x,6,f.y,b?10:1,mix3(c,'#50505c',.55),b?46:14,b?17:9,b?1.1:.6)}
  else if(f.k==='poof')smoke(f.x,7,f.y,6,[.6,.6,.7],26,9,.6);else if(f.k==='star')sparks(f.x,4,f.y,5,[1,.8,.95],110)}
 if(P.mv&&!N.dead){N.stepT=(N.stepT||0)-dt;if(N.stepT<=0){N.stepT=.2;vp({x:P.x-P.fx*4+R(-2,2),y:1.5,z:P.y-P.fy*4,vx:-P.fx*9,vy:5,vz:-P.fy*9,c:[.55,.52,.48],s:4,gr:1.8,l:.5,a:.28})}}
 for(const p of N.vp){p.t+=dt;p.vy-=p.g*dt;if(p.k==='puff'){const d=Math.pow(.05,dt);p.vx*=d;p.vz*=d;p.vy*=Math.pow(.4,dt)}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.6){p.y=.6;p.vy*=-.35;p.vx*=.6;p.vz*=.6}}N.vp=N.vp.filter(p=>p.t<p.l)}
function vfxDraw(N){const o={tex:null,c:null,a:1,nocull:true},pt=puffTex();for(const p of N.vp||[]){const u=p.t/p.l;
  if(p.k==='puff'){const s=p.s*(1+u*p.gr);o.tex=pt;o.c=p.c;o.a=p.a*Math.min(1,u*8)*(1-u);drawTM(MESH.quad,face4(p.x,p.y+s*.2,p.z,s,s),o)}
  else if(p.k==='fire'){const s=p.s*(1.1-u*.6);sprite(p.x,p.y,p.z,s,[1.3,lerp(1,.25,u),lerp(.45,.02,u)],p.a*(1-u),true)}
  else if(p.k==='spark'){const v=Math.hypot(p.vx,p.vy,p.vz)||1,l=Math.min(9,v*.045),b=[p.x-p.vx/v*l,p.y-p.vy/v*l,p.z-p.vz/v*l],r_=GL3.right,w=p.s*.28,c=p.c.map(q=>q*1.7*(1-u*u));ribbon([p.x-r_[0]*w,p.y,p.z-r_[2]*w],[p.x+r_[0]*w,p.y,p.z+r_[2]*w],b,b,c,c,[0,0,0],[0,0,0])}
  else if(p.k==='thing'){const m=GLM[p.gl];if(m){mPush();mT(p.x,p.y,p.z);mRY(p.r+p.t*7);mRX(p.r+p.t*9);mS(p.s*.13*(u>.75?(1-u)*4:1));draw(m,{rim:.5,add:.1});mPop()}}}
 for(const f of N.fx)if(f.k==='glow'){const q=f.t/.4;sprite(f.x,12,f.y,f.rad*(.7+q),hex(f.c),(1-q)*.42,true);addLight(f.x,18,f.y,f.rad*2.4,f.c,1.5*(1-q))}}
/* a soft beam: hot in the middle, falling to nothing at the edges */
function softBeam(x0,z0,x1,z1,w,c,k,y){y=y||8;const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,px=-dz/l,pz=dx/l,C=hex(c),O=[0,0,0];for(const [q,m] of[[2.6,.5],[1,1.2]])for(const s of[-1,1]){const col=C.map(v=>v*m*k),a=[x0,y,z0],b=[x1,y,z1],W=w*q*s;ribbon(a,b,[x1+px*W,y,z1+pz*W],[x0+px*W,y,z0+pz*W],col,col,O,O)}
 const h=C.map(v=>(v*.4+.8)*k),W=w*.34;ribbon([x0-px*W,y+.2,z0-pz*W],[x0+px*W,y+.2,z0+pz*W],[x1+px*W,y+.2,z1+pz*W],[x1-px*W,y+.2,z1-pz*W],h,h,h,h)}
/* ---------- the pieces moves are made of ---------- */
const foes=()=>RN.en.filter(e=>!e.gone);
const shove=(e,x,y,k)=>{const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1;return[dx/d*k,dy/d*k]};
function zap(e,d,x,y,kb,st){const s=shove(e,x,y,kb||0);hit(e,d,s[0],s[1]);if(st&&!e.gone&&!e.D.boss)e.stun=Math.max(e.stun,st)}
const add=o=>{o.t=o.t||0;RN.mv.push(o);return o};
const after=(T,fn)=>add({k:'wait',T,fn});
const ringHit=(x,y,rad,dmg,kb,c,st,T)=>add({k:'ring',x,y,rad,dmg,kb,c,st,T:T||.32,hs:new Set()});
const arcHit=(o)=>add(Object.assign({k:'arc',hs:new Set(),T:.35,w:.9,c:'#ffffff'},o));
const front=(a,o)=>add(Object.assign({k:'front',x:RN.P.x,y:RN.P.y,dx:Math.cos(a),dy:Math.sin(a),sp:200,hw:26,T:.6,c:'#ffffff',hs:new Set()},o));
const zone=o=>add(Object.assign({k:'zone',rad:40,T:3,tk:0,vx:0,vy:0,c:'#ffffff'},o));
const rise=(x,y,o)=>add(Object.assign({k:'rise',x,y,rad:13,T:.75,m:'spike',c:null,s:1},o));
const beamHit=o=>add(Object.assign({k:'beam',T:.35,a1:o.a0,len:200,w:6,c:'#ffffff'},o));
const toss=(a,sp,o)=>add(Object.assign({k:'toss',x:RN.P.x,y:RN.P.y-3,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,sp,l:1.2,r:6,s:9,pc:99,hs:new Set(),d:0,h:8},o));
const aimA=()=>Math.atan2(RN.P.fy,RN.P.fx);
const dash=(dist,T,o)=>add(Object.assign({k:'dash',dx:RN.P.fx,dy:RN.P.fy,sp:dist/T,T,hs:new Set()},o));
function mvTick(dt){const N=RN,P=N.P;if(!N.vp)N.vp=[];if(!N.mv)N.mv=[];if(!N.mv.length)return;const L=N.mv;for(let i=0;i<L.length;i++){const q=L[i];if(q.done)continue;q.t+=dt;const u=Math.min(1,q.t/q.T);
  switch(q.k){
   case 'wait':if(q.t>=q.T){q.done=1;q.fn()}break;
   case 'ringfx':if(u>=1)q.done=1;break;
   case 'ring':{const r=q.rad*(1-(1-u)*(1-u));for(const e of N.en)if(!e.gone&&!q.hs.has(e)&&Math.hypot(e.x-q.x,e.y-q.y)<r+e.D.r){q.hs.add(e);zap(e,q.dmg,q.x,q.y,q.kb,q.st)}if(u>=1)q.done=1;break}
   case 'arc':{const a=lerp(q.a0,q.a1,u),dir=q.a1>q.a0?1:-1;q.a=a;for(const e of N.en){if(e.gone||q.hs.has(e))continue;const dx=e.x-P.x,dy=e.y-P.y;if(Math.hypot(dx,dy)>q.r+e.D.r)continue;let k=(a-Math.atan2(dy,dx))*dir;k=((k%TAU)+TAU)%TAU;if(k<Math.min(q.w,Math.abs(q.a1-q.a0)*u+.2)){q.hs.add(e);zap(e,q.dmg,P.x,P.y,q.kb,q.st);if(q.on)q.on(e)}}if(u>=1)q.done=1;break}
   case 'front':{q.x+=q.dx*q.sp*dt;q.y+=q.dy*q.sp*dt;for(const e of N.en){if(e.gone||q.hs.has(e))continue;const dx=e.x-q.x,dy=e.y-q.y;if(Math.abs(dx*q.dx+dy*q.dy)<11+e.D.r&&Math.abs(dx*q.dy-dy*q.dx)<q.hw*(q.grow?1+u*q.grow:1)+e.D.r){q.hs.add(e);hit(e,q.dmg,q.dx*q.kb,q.dy*q.kb);if(q.st&&!e.gone&&!e.D.boss)e.stun=q.st;if(q.on)q.on(e)}}if(q.pf&&Math.random()<dt*60)q.pf(q);if(u>=1)q.done=1;break}
   case 'zone':{q.x+=q.vx*dt;q.y+=q.vy*dt;q.tk-=dt;const tk=q.tk<=0;if(tk)q.tk=.2;for(const e of N.en){if(e.gone||Math.hypot(e.x-q.x,e.y-q.y)>q.rad+e.D.r)continue;if(q.slow)e.slow=.25;if(tk&&q.dps)hit(e,q.dps*.2,0,0,1)}if(u>=1){q.done=1;if(q.end)q.end(q)}break}
   case 'rise':if(!q.hit&&q.t>=(q.dl||0)){q.hit=1;say('rise',.04,()=>noise(.08,.3,400,'lowpass'));if(N.vp.length<vpMax()*.8)smoke(q.x,2,q.y,2,q.m==='blades'?[.4,.6,.3]:[.5,.47,.44],16,6,.4);for(const e of N.en)if(!e.gone&&Math.hypot(e.x-q.x,e.y-q.y)<q.rad+e.D.r)zap(e,q.dmg,q.x,q.y,q.kb||60,q.st)}if(q.t>=q.T+(q.dl||0)){q.done=1;if(q.end)q.end(q)}break;
   case 'beam':{q.a=lerp(q.a0,q.a1,u);if(!q.free){q.x=P.x;q.y=P.y}q.tk=(q.tk||0)-dt;if(q.tk<=0){q.tk=.07;const h0=N.calm;lineHit(q.x,q.y,Math.cos(q.a),Math.sin(q.a),q.len,q.w,q.dps*.07,0,60);if(q.heal)N.hp=Math.min(N.max,N.hp+(N.calm-h0)*q.heal)}if(u>=1)q.done=1;break}
   case 'dash':{const a=q.loop?q.a0+u*TAU:0;if(q.loop){P.x=q.cx+Math.cos(a)*q.loop;P.y=q.cy+Math.sin(a)*q.loop}else{P.x+=q.dx*q.sp*dt;P.y+=q.dy*q.sp*dt}P.inv=Math.max(P.inv,.25);for(const e of N.en)if(!e.gone&&!q.hs.has(e)&&Math.hypot(e.x-P.x,e.y-P.y)<20+e.D.r){q.hs.add(e);zap(e,q.dmg,P.x-q.dx*8,P.y-q.dy*8,260,.4)}q.pt=q.pt||[];q.pt.push([P.x,P.y]);if(q.pt.length>14)q.pt.shift();if(u>=1){q.done=1;if(q.end)q.end(q)}break}
   case 'grab':{for(const e of q.es){if(e.gone)continue;const k=Math.min(1,dt*9);e.x+=(q.x+R(-6,6)-e.x)*k;e.y+=(q.y+R(-6,6)-e.y)*k;if(!e.D.boss)e.stun=.3}if(u>=1){q.done=1;ringHit(q.x,q.y,46,q.dmg,200,'#ffd400',1,.2);flash(q.x,q.y,60,'#ffd060');N.shake=.4;N.fx.push({k:'thump',x:q.x,y:q.y,rad:46,t:0})}break}
   case 'toss':{q.l-=dt;
    if(q.dl>0){q.dl-=dt;q.l+=dt;q.t=0;q.x=P.x+Math.cos(q.oa+q.dl*9)*q.or;q.y=P.y+Math.sin(q.oa+q.dl*9)*q.or;break}
    if(q.home){if(!q.tg||q.tg.gone)q.tg=near(q.x,q.y,1,220)[0];if(q.tg){const dx=q.tg.x-q.x,dy=q.tg.y-q.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,dt*q.home);q.vx+=(dx/d*q.sp-q.vx)*k;q.vy+=(dy/d*q.sp-q.vy)*k}}
    if(q.ret){q.d+=q.sp*dt;if(!q.back&&q.d>q.ret){q.back=1;q.hs.clear()}if(q.back){const dx=P.x-q.x,dy=P.y-q.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,dt*9);q.vx+=(dx/d*q.sp*1.2-q.vx)*k;q.vy+=(dy/d*q.sp*1.2-q.vy)*k;q.l=1;if(d<14){q.done=1;break}}}
    if(q.grow){q.s+=q.grow*dt;q.r+=q.grow*dt*.6}q.x+=q.vx*dt;q.y+=q.vy*dt;q.tp=(q.tp||0)-dt;if(q.tr&&q.tp<=0){q.tp=.035;vp({k:'fire',x:q.x,y:q.h,z:q.y,s:q.s*.55,gr:0,l:.22,a:.45,vy:4});N.vp[N.vp.length-1].k=q.tr==='fire'?'fire':'puff';if(q.tr!=='fire'){const z=N.vp[N.vp.length-1];z.c=hex(q.tr);z.a=.35;z.l=.4}}
    for(const e of N.en){if(e.gone||q.hs.has(e)||Math.abs(e.x-q.x)>e.D.r+q.r||Math.abs(e.y-3-q.y)>e.D.r+q.r)continue;q.hs.add(e);hit(e,q.dmg,q.vx*.5,q.vy*.5);if(q.st&&!e.gone&&!e.D.boss)e.stun=q.st;if(q.on)q.on(e,q);
     if(q.bn){if(q.bn--<=1){q.l=0;break}const n=near(q.x,q.y,1,150,q.hs)[0];if(!n){q.l=0;break}const d=Math.hypot(n.x-q.x,n.y-q.y)||1;q.vx=(n.x-q.x)/d*q.sp;q.vy=(n.y-q.y)/d*q.sp;q.l=Math.max(q.l,.9);break}
     if(q.pc--<=0){q.l=0;break}}
    if(q.l<=0&&!q.done){q.done=1;if(q.end)q.end(q)}}}}
 N.mv=N.mv.filter(q=>!q.done);
 /* anyone thrown hard enough hits whoever they land on */
 for(const e of N.en)if(e.thr>0&&!e.gone){e.thr-=dt;for(const o of N.en)if(o!==e&&!o.gone&&!(o.thr>0)&&Math.abs(o.x-e.x)<e.D.r+o.D.r&&Math.abs(o.y-e.y)<e.D.r+o.D.r&&(o.th||0)<N.t){o.th=N.t+.4;hit(o,e.thd,e.kx*.4,e.ky*.4)}}}
/* ---------- drawing them ---------- */
function mvDraw(N){const P=N.P;for(const q of N.mv||[]){const u=clamp(q.t/q.T,0,1),e=1-(1-u)*(1-u);
  if(q.k==='ring'||q.k==='ringfx'){const r=q.rad*e;ringAt(q.x,q.y,r,q.c,(1-u)*.95);ringAt(q.x,q.y,r*.82,q.c,(1-u)*.35);pool(q.x,q.y,r,q.c,.12*(1-u))}
  else if(q.k==='arc'){const n=12,a=q.a===undefined?q.a0:q.a,dir=q.a1>q.a0?1:-1,W=Math.min(q.w,Math.abs(q.a1-q.a0)*u+.05),C=hex(q.c);for(let i=0;i<n;i++){const f0=i/n,f1=(i+1)/n,b0=a-dir*W*f0,b1=a-dir*W*f1,k0=(1-f0)*1.3,k1=(1-f1)*1.3,ri=q.r*.45,p=(b,r,y)=>[P.x+Math.cos(b)*r,y,P.y+Math.sin(b)*r],c0=C.map(v=>v*k0),c1=C.map(v=>v*k1),O=[0,0,0];ribbon(p(b0,ri,8),p(b0,q.r,7),p(b1,q.r,7),p(b1,ri,8),O,c0,c1,O);ribbon(p(b0,q.r,7),p(b0,q.r+4,7),p(b1,q.r+4,7),p(b1,q.r,7),c0,O,O,c1)}if(q.g){emo(emoTex(q.g),P.x+Math.cos(a)*q.r*.9,9,P.y+Math.sin(a)*q.r*.9,14)}}
  else if(q.k==='front'){const hw=q.hw*(q.grow?1+u*q.grow:1),px=-q.dy*hw,pz=q.dx*hw,h=(q.hgt||20)*Math.sin(Math.min(1,u*3)*1.571)*(1-u*u*.7),C=hex(q.c),k=(1-u)*1.1+.1,c=C.map(v=>v*k),O=[0,0,0],n=8;for(let i=0;i<n;i++){const f0=i/n*2-1,f1=(i+1)/n*2-1,b=f=>-(f*f)*hw*.35,A=(f,y,bk)=>[q.x+px*f+q.dx*(b(f)-bk),y,q.y+pz*f+q.dy*(b(f)-bk)],h0=h*(1-f0*f0*.6),h1=h*(1-f1*f1*.6);ribbon(A(f0,.8,0),A(f1,.8,0),A(f1,h1,6),A(f0,h0,6),c,c,O,O);ribbon(A(f0,.8,0),A(f1,.8,0),A(f1,.8,26),A(f0,.8,26),c,c,O,O)}addLight(q.x,10,q.y,hw*2.2,q.c,1.2*(1-u))}
  else if(q.k==='zone'){const k=Math.min(1,q.t*5)*Math.min(1,(q.T-q.t)*3);pool(q.x,q.y,q.rad*1.1,q.c,.35*k);ringAt(q.x,q.y,q.rad,q.c,.7*k);if(q.dr)q.dr(q,k);addLight(q.x,14,q.y,q.rad*2,q.c,.7*k)}
  else if(q.k==='rise'){const t=q.t-(q.dl||0);if(t>0){const k=t<.08?t/.08:t>q.T-.2?Math.max(0,(q.T-t)/.2):1;mPush();mT(q.x,(k-1)*13,q.y);mRY(q.x*3+q.y);mS(q.s);draw(MESH[q.m],q.c?{c:hex(q.c),rim:.5,add:q.gl?.12:0}:{rim:.4});mPop();if(q.gl)sprite(q.x,8,q.y,18*q.s,hex(q.c),.4*k,true)}}
  else if(q.k==='beam'){const dx=Math.cos(q.a),dy=Math.sin(q.a),k=Math.min(1,(1-u)*4)*(.85+.15*Math.sin(GT*70));softBeam(q.x+dx*7,q.y+dy*7,q.x+dx*q.len,q.y+dy*q.len,q.w,q.c,1.3*k,q.h||10);for(let i=1;i<4;i++)addLight(q.x+dx*q.len*i/4,12,q.y+dy*q.len*i/4,62,q.c,1.1*k);sprite(q.x+dx*8,q.h||10,q.y+dy*8,17,hex(q.c),k,true)}
  else if(q.k==='dash'){const L=q.pt||[],C=hex(q.c||'#ffd890');for(let i=1;i<L.length;i++){const f=i/L.length,c=C.map(v=>v*f*.9),b=C.map(v=>v*(f-1/L.length)*.9);ribbon([L[i-1][0],3,L[i-1][1]],[L[i][0],3,L[i][1]],[L[i][0],17,L[i][1]],[L[i-1][0],17,L[i-1][1]],b,c,c.map(v=>v*.3),b.map(v=>v*.3))}}
  else if(q.k==='grab'){for(let i=0;i<3;i++){const a=i*2.094+.5,d=lerp(100,22,e);mPush();mT(q.x+Math.cos(a)*d,10+Math.sin(u*3.14)*14,q.y+Math.sin(a)*d);mRY(-a-1.571);mS(1.5);draw(MESH.palm,{rim:.5,add:.08});mPop()}pool(q.x,q.y,60,'#ffd400',.3)}
  else if(q.k==='toss'){if(q.m==='rock'){mPush();mT(q.x,q.s*.55,q.y);mRY(-Math.atan2(q.vy,q.vx)+1.571);mRX(q.t*q.sp/(q.s*.6));mS(q.s*.14);draw(MESH.rock,{rim:.35});mPop();shadow(q.x,q.y,q.s*.6)}
   else if(q.m==='bud'){shadow(q.x,q.y,4);drawBud(q.b||4,q.x,q.y,Math.atan2(q.vx,q.vy),3+Math.abs(Math.sin(q.t*14))*7,1.4)}
   else if(q.g)emo(emoTex(q.g),q.x,q.h,q.y,q.s);if(q.c){sprite(q.x,q.m?6:q.h,q.y,q.s*1.7,hex(q.c),.45,true)}}}}
/* ---------- forty-seven moves ---------- */
const BASEA=doA; /* the cartridge's own versions, for the ones that build on them */
const pullMotes=r=>{for(const m of RN.mo)if(Math.hypot(m.x-RN.P.x,m.y-RN.P.y)<r)m.pull=1};
const MV={
 will(N,P,K){BASEA();front(aimA(),{dmg:K,kb:260,c:'#ffd070',hw:22,sp:230,T:.55,hgt:16})},
 erin(N,P,K){const a=aimA();arcHit({a0:a-1,a1:a-1+TAU,r:58,dmg:K,kb:220,c:'#c0a8ff',T:.38});after(.34,()=>arcHit({a0:a,a1:a-TAU,r:74,dmg:K*.7,kb:260,c:'#f0d8ff',T:.42}))},
 marcus(N,P,K){BASEA();const x=P.x+P.fx*42,y=P.y+P.fy*42;for(let i=0;i<14;i++)after(i*.3,()=>smoke(x+R(-26,26),6,y+R(-26,26),2,[.86,.88,.95],8,17,1.6))},
 derek(N,P,K){BASEA();dash(95,.28,{dmg:K+10,c:'#5a9cf0',end:()=>{shock(P.x,P.y,50,'#80b8ff');RN.shake=.25}})},
 mama(N,P,K){for(let i=0;i<3;i++)after(i*.13,()=>ringHit(P.x,P.y,50+i*16,K*.6,90,'#ff8aa0',1.5,.36))},
 corbin(N,P,K){toss(aimA(),150,{g:'❤️',s:15,r:9,dmg:K,l:1.25,c:'#ff4080',tr:'#ff80b0',end:q=>{flash(q.x,q.y,46,'#ff5090');for(let i=0;i<8;i++)toss(i*.785,130,{x:q.x,y:q.y,g:'💋',s:8,dmg:K*.6,l:.6,c:'#ff70a0'})}})},
 scout(N,P,K){const a=aimA();pullMotes(190);arcHit({a0:a-1.9,a1:a+1.9,r:76,dmg:K*.9+10,kb:-160,st:1,c:'#a8f080',T:.4,w:1.2})},
 ranger(N,P,K){toss(aimA(),125,{m:'rock',s:16,r:11,grow:9,dmg:K,l:1.5,tr:'#8a8070',end:q=>{RN.shake=.4;ringHit(q.x,q.y,44,K,240,'#e0c090',.6,.25);RN.fx.push({k:'thump',x:q.x,y:q.y,rad:44,t:0});for(const d of[-.6,0,.6])toss(Math.atan2(q.vy,q.vx)+d,150,{x:q.x,y:q.y,m:'rock',s:10,r:7,dmg:K*.6,l:.6})}})},
 bibi(N,P,K){BASEA();for(let i=0;i<6;i++)toss(i*1.047,150,{g:'🚀',s:9,dmg:K*.7,home:5,pc:0,l:2,tr:'fire',c:'#a8c8ff',dl:i*.07+.05,oa:i*1.047,or:18,end:q=>{flash(q.x,q.y,26,'#a8c8ff');ringHit(q.x,q.y,24,K*.4,80,'#a8c8ff',0,.2)}})},
 bottie(N,P,K){for(let v=0;v<3;v++)after(v*.13,()=>{const a=aimA();for(let i=0;i<5;i++)toss(a+(i-2)*.16+(v-1)*.05,270,{dmg:K*.62,pc:1,l:.75,s:7,c:'#50a8ff',h:9});flash(P.x+Math.cos(a)*12,P.y+Math.sin(a)*12,18,'#50a8ff');snd(880-v*90,.05,440,'square',.04)})},
 louie(N,P,K){BASEA();const a=aimA();dash(1,.75,{dmg:K,loop:54,a0:a+Math.PI,cx:P.x+Math.cos(a)*54,cy:P.y+Math.sin(a)*54,c:'#ffb050'})},
 king(N,P,K){const a=aimA();for(let i=0;i<3;i++)toss(a+(i-1)*.3,210,{m:'bud',b:[4,0,2][i],bn:5,r:8,dmg:K,l:1.1,c:'#a0f080',tr:'#90e070'})},
 pip(N,P,K){toss(aimA(),215,{g:'🥪',s:17,r:11,dmg:K,ret:150,c:'#ffe080',tr:'#f0d090'})},
 elder(N,P,K){ringHit(P.x,P.y,34,K,200,'#f8e060',1,.22);RN.shake=.3;const a=aimA();for(let d=0;d<4;d++)for(let i=0;i<5;i++)rise(P.x+Math.cos(a+d*1.571)*(24+i*17),P.y+Math.sin(a+d*1.571)*(24+i*17),{dl:i*.07,dmg:K*.8,st:.7,s:.95-i*.09})},
 points(N,P,K){front(aimA(),{dmg:K*1.2,kb:620,c:'#ffa040',hw:15,grow:1.8,sp:330,T:.32,hgt:26,st:.6});flash(P.x+P.fx*14,P.y+P.fy*14,40,'#ffb050');for(let i=0;i<6;i++)toss(aimA()+R(-.4,.4),R(200,330),{g:'🎵',s:9,dmg:0,l:.4,pc:99,r:0})},
 grok(N,P,K){for(let i=0;i<9;i++){const a=i*.698;rise(P.x+Math.cos(a)*38,P.y+Math.sin(a)*38,{dmg:K,st:1.4,s:1.25,T:.55,end:q=>toss(a,190,{x:q.x,y:q.y,m:'rock',s:8,dmg:K*.6,l:.55,pc:2})})}RN.shake=.35},
 fable(N,P,K){for(let i=0;i<6;i++)toss(i*1.047,170,{g:'📄',s:11,dmg:K*1.2,home:6,pc:1,l:1.8,c:'#a070ff',dl:.3+i*.07,oa:i*1.047,or:24})},
 astra(N,P,K){pullMotes(200);const es=near(P.x,P.y,14,120).filter(e=>!e.D.boss),c=es[0];add({k:'grab',T:.42,x:c?P.x+(c.x-P.x)*.5:P.x+P.fx*40,y:c?P.y+(c.y-P.y)*.5:P.y+P.fy*40,es,dmg:K+16})},
 hero(N,P,K){const a=aimA();for(let i=0;i<3;i++)after(i*.1,()=>toss(a+(i-1)*.28,235,{g:'📱',s:11,dmg:K*.8,pc:0,l:.8,c:'#40d0ff',end:q=>{flash(q.x,q.y,38,'#c0f0ff');ringHit(q.x,q.y,32,K*.6,60,'#80e0ff',1.2,.22)}}))},
 kael(N,P,K){RN.shake=.3;const a=aimA();for(let d=0;d<6;d++)after(d*.05,()=>{const b=a+d*1.047;beamHit({a0:b,a1:b+.5,T:.45,len:78,w:5,dps:K*3,c:'#4a5a78',h:7});for(let i=0;i<4;i++)smoke(P.x+Math.cos(b)*(18+i*16),6,P.y+Math.sin(b)*(18+i*16),2,[.9,.93,1],20,12,.7)})},
 david(N,P,K){zone({x:P.x+P.fx*52,y:P.y+P.fy*52,rad:46,T:3.4,slow:1,dps:K*.7,c:'#80f0ff',dr:(q,k)=>{for(let i=0;i<12;i++){const a=i*.5236;sprite(q.x+Math.cos(a)*q.rad*.86,4,q.y+Math.sin(a)*q.rad*.86,i%3?4:8,[.6,1,1],.8*k,true)}const a=q.t*q.t*2.6;softBeam(q.x,q.y,q.x+Math.cos(a)*36,q.y+Math.sin(a)*36,1.6,'#a0ffff',k,4);softBeam(q.x,q.y,q.x+Math.cos(a/12)*22,q.y+Math.sin(a/12)*22,2,'#ffffff',k,4);emo(emoTex('⏳'),q.x,16,q.y,14)},end:q=>{flash(q.x,q.y,70,'#80f0ff');ringHit(q.x,q.y,58,K*1.6,180,'#a0ffff',1.2,.3)}})},
 carl(N,P,K){const a=aimA();for(let i=0;i<4;i++)toss(a+(i-1.5)*.36,205,{g:'🛸',s:12,r:8,dmg:K*.75,ret:115+i*8,c:'#a8ffb0'})},
 grindset(N,P,K){BASEA();for(let i=0;i<3;i++)after(.06+i*.12,()=>{ringHit(P.x,P.y,34,K,220,'#ffd060',.3,.24);RN.fx.push({k:'thump',x:P.x,y:P.y,rad:30,t:0})});dash(130,.42,{dmg:K,c:'#ffd060'})},
 trench(N,P,K){const a=aimA();for(let i=0;i<6;i++)toss(a+(i-2.5)*.2,R(215,260),{g:'🪙',s:8,bn:4,dmg:K,l:.8,c:'#ffd840'})},
 deb(N,P,K){const s=new Set();let x=P.x,y=P.y;for(let i=0;i<12;i++){const e=near(x,y,1,i?110:140,s)[0];if(!e)break;s.add(e);const x0=x,y0=y;after(i*.05,()=>{if(e.gone)return;RN.zl.push({pts:[[x0,y0-6],[e.x,e.y-6]],t:.2});zap(e,K,x0,y0,40,1.6);vp({k:'thing',gl:'💬',x:e.x,y:16,z:e.y,vy:26,l:.7,s:9})});x=e.x;y=e.y}},
 marc(N,P,K){toss(aimA(),225,{g:'📓',s:16,r:10,dmg:K,ret:165,c:'#e06050',tr:'#c08070',on:e=>{if(Math.random()<.35)mote(e.x,e.y,1)}})},
 bobby(N,P,K){for(let i=0;i<3;i++)after(i*.17,()=>{ringHit(P.x,P.y,38+i*20,K*.62,200,['#ff70b0','#ff2e88','#ff90c8'][i],0,.28);snd(220+i*110,.12,110,'square',.05)})},
 bigeth(N,P,K){toss(aimA(),230,{g:'🎙️',s:14,r:7,dmg:K,pc:0,l:.7,c:'#ff70a0',end:q=>{RN.shake=.35;for(let i=0;i<3;i++)after(i*.12,()=>ringHit(q.x,q.y,30+i*15,K*.6,150,'#ff2e88',i?0:.8,.25));snd(1760,.5,1700,'sine',.03)}})},
 brad(N,P,K){for(let i=0;i<4;i++)after(i*.1,()=>toss(aimA()+R(-.5,.5),205,{g:'📰',s:11,home:4,pc:0,dmg:K,l:1.6,end:q=>{ringHit(q.x,q.y,26,K*.6,100,'#f0e8d0',0,.2);smoke(q.x,7,q.y,3,[.9,.88,.8],22,8,.5)}}))},
 triston(N,P,K){BASEA();ringHit(P.x,P.y,62,K,340,'#ffd400',1,.3);flash(P.x,P.y,80,'#ffd040');for(let i=0;i<10;i++)rise(P.x+Math.cos(i*.628)*46,P.y+Math.sin(i*.628)*46,{dmg:K*.5,c:'#ffd840',gl:1,s:.8,dl:.05})},
 slopez(N,P,K){const a=aimA();zone({x:P.x+P.fx*24,y:P.y+P.fy*24,vx:Math.cos(a)*62,vy:Math.sin(a)*62,rad:25,T:2,dps:K*3.4,c:'#ffd890',dr:(q,k)=>{emo(emoTex('🔍'),q.x,34,q.y,22);sprite(q.x,18,q.y,20,[1,.85,.5],.5*k,true,34);if(Math.random()<.5)fire(q.x+R(-12,12),2,q.y+R(-12,12),1,8,6)}})},
 nickland(N,P,K){const a=aimA(),x=P.x,y=P.y;beamHit({a0:a,T:.4,len:240,w:8,dps:K*4.5,c:'#9ffcff',free:1,x,y});smoke(x,8,y,6,[.5,.9,1],30,9,.4);P.x+=P.fx*70;P.y+=P.fy*70;P.inv=Math.max(P.inv,.6);ringHit(P.x,P.y,36,K,240,'#9ffcff',0,.22)},
 ribbert(N,P,K){ringHit(P.x,P.y,62,K*.6,40,'#a0f080',1.4,.3);const e=near(P.x,P.y,30,150).sort((a,b)=>b.hp-a.hp)[0];if(e)add({k:'zone',x:P.x,y:P.y,rad:1,T:.3,c:'#ff80a0',tk:9,dr:(q)=>{const u=Math.min(1,q.t/.1),v=q.t>.1?1-(q.t-.1)/.2:1,k=u*v;softBeam(P.x,P.y,P.x+(e.x-P.x)*k,P.y+(e.y-P.y)*k,3.4,'#ff6090',.9,8)},end:()=>{if(!e.gone){if(!e.D.boss){e.x=P.x+P.fx*24;e.y=P.y+P.fy*24}hit(e,K*5);flash(e.x,e.y,30,'#ff80a0')}}})},
 byron(N,P,K){RN.shake=.3;for(let r=0;r<3;r++)for(let i=0;i<7+r*4;i++){const a=i/(7+r*4)*TAU+r*.3,d=24+r*21;rise(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,{m:'blades',dl:r*.12,dmg:K*.62,kb:140,T:.7,s:.95})}},
 chromewell(N,P,K){const a=aimA();beamHit({a0:a-.5,a1:a+.5,T:.6,len:190,w:7,dps:K*4,c:'#ff4060',heal:.7})},
 bessielive(N,P,K){front(aimA(),{dmg:K*1.15,kb:380,c:'#50b8ff',hw:58,sp:165,T:1,hgt:30,pf:q=>smoke(q.x+R(-50,50)*-q.dy,8,q.y+R(-50,50)*q.dx,1,[.75,.9,1],14,10,.5)})},
 kiss(N,P,K){const sp=q=>{flash(q.x,q.y,30,'#ffe060');for(let i=0;i<6;i++)toss(Math.atan2(q.vy,q.vx)+(i-2.5)*.42,230,{x:q.x,y:q.y,g:'⭐',s:8,dmg:K*.6,l:.6,c:'#ffe880',pc:1})};toss(aimA(),260,{g:'⭐',s:14,r:8,dmg:K,pc:0,l:.7,c:'#ffe060',tr:'fire',end:sp})},
 domeguard(N,P,K){BASEA();for(let i=0;i<8;i++)front(i*.785,{dmg:K*.7,kb:300,c:'#2c4a80',hw:17,sp:58,T:1.3,hgt:22})},
 gasguy(N,P,K){BASEA();const x=P.x+P.fx*42,y=P.y+P.fy*42;for(let i=0;i<6;i++)after(i*.22,()=>smoke(x+R(-22,22),5,y+R(-22,22),2,[.75,.85,.45],8,15,1));after(1.5,()=>{RN.shake=.5;fire(x,6,y,18,90,18);flash(x,y,90,'#ff9030');ringHit(x,y,58,K,260,'#ff9030',0,.25);smoke(x,8,y,8,[.3,.28,.26],50,18,1.2);noise(.4,.6,200,'lowpass')})},
 crow(N,P,K){for(let v=0;v<3;v++)after(v*.11,()=>{for(let i=0;i<3;i++)toss(aimA()+(i-1)*(.12+v*.16),300,{g:'🪶',s:10,dmg:K*.7,pc:3,l:.65,c:'#a0b0ff'})})},
 ruby(N,P,K){for(let i=0;i<3;i++)after(i*.24,()=>{RN.shake=.35;ringHit(P.x,P.y,36+i*13,K*.65,190,'#ff90c0',.7,.22);RN.fx.push({k:'thump',x:P.x,y:P.y,rad:36+i*13,t:0});snd(110-i*15,.12,50,'sine',.08)})},
 bean(N,P,K){toss(aimA(),225,{g:'🍼',s:12,r:8,bn:6,dmg:K,l:1,c:'#a0d8ff'})},
 gvir(N,P,K){RN.shake=.35;const a=aimA();for(let i=0;i<4;i++)front(a+i*1.571,{dmg:K,kb:480,st:.9,c:'#6a6a88',hw:32,sp:150,T:.42,hgt:26})},
 trump(N,P,K){front(aimA(),{dmg:K,kb:760,c:'#ffb030',hw:28,grow:.8,sp:240,T:.45,hgt:24,on:e=>{if(!e.D.boss){e.thr=.5;e.thd=K*.8}}});ringHit(P.x,P.y,34,K*.6,300,'#ffd060',0,.2)},
 fenty(N,P,K){const a=aimA();beamHit({a0:a-.75,a1:a+.75,T:.5,len:210,w:6,dps:K*4.4,c:'#ff2828',h:15})},
 keeperbefore(N,P,K){pullMotes(200);for(let i=0;i<6;i++)toss(i*1.047,140,{g:'🕯️',s:9,dmg:K*1.1,home:5,pc:1,st:1,l:2.2,c:'#ffe8a0',dl:.15+i*.06,oa:i*1.047,or:20,tr:'fire'})}};
/* measured with test/moves.js and evened out: what each move's damage is multiplied by */
const MVK={gasguy:0.4,david:0.4,carl:0.4,trench:0.45,triston:0.45,slopez:0.45,kiss:0.5,gvir:0.5,crow:0.5,byron:0.5,bigeth:0.55,bobby:0.6,points:0.6,bottie:0.65,marc:0.65,louie:0.65,bessielive:0.7,nickland:0.7,fenty:0.75,domeguard:0.75,grindset:0.75,hero:0.75,elder:0.8,pip:0.8,erin:0.8,bean:0.8,brad:0.8,king:0.8,scout:0.9,fable:0.9,mama:0.9,derek:0.95,astra:0.95,ruby:0.95,grok:0.95,trump:0.95,chromewell:1,keeperbefore:1.15,kael:1.2,ribbert:1.3,deb:1.3,will:1.35,bibi:1.65,corbin:1.85,ranger:2.15};
/* how each one is acted out */
const ACT={will:'point',erin:'sweep',marcus:'flex',derek:'dash',mama:'shout',corbin:'throw',scout:'sweep',ranger:'heave',bibi:'raise',bottie:'aim',king:'throw',pip:'throw',elder:'stomp',points:'shout',grok:'stomp',fable:'raise',astra:'raise',hero:'throw',kael:'stomp',david:'raise',carl:'throw',grindset:'dash',trench:'throw',deb:'shout',marc:'throw',bobby:'shout',bigeth:'throw',brad:'throw',triston:'flex',slopez:'aim',nickland:'aim',ribbert:'stomp',byron:'stomp',chromewell:'aim',bessielive:'raise',kiss:'throw',domeguard:'raise',gasguy:'aim',crow:'throw',ruby:'stomp',bean:'throw',gvir:'stomp',trump:'point',fenty:'aim',keeperbefore:'raise'};
const ACTP={
 throw(P,a){const w=1-ss(.05,.2,a),h=ss(.1,.28,a)*(1-ss(.6,1,a));ov(P,w*ss(0,.05,a),{rsx:-1.4,re:1.7,rsz:.5,cy:.75,cx:-.15,lsx:.9,le:.4,rhx:-.3,lhx:.4});ov(P,h,{rsx:1.95,re:.05,rsy:.2,cy:-.7,cx:.32,rp:.2,lsx:-.7,le:.6,lsz:.4,lhx:.65,rhx:-.55,lk:.35,rk:.2,hx:.05})},
 heave(P,a){const w=1-ss(.16,.32,a),h=ss(.18,.36,a)*(1-ss(.7,1,a));ov(P,w*ss(0,.08,a),{lsx:2.7,rsx:2.7,le:.5,re:.5,lsz:.2,rsz:.2,cx:-.35,rp:-.12,sq:.08});ov(P,h,squat({lsx:.7,rsx:.7,le:.1,re:.1,cx:.62,rp:.2,hx:-.2,sq:-.12},.7))},
 stomp(P,a){const up=ss(0,.1,a)*(1-ss(.14,.22,a)),h=ss(.16,.24,a)*(1-ss(.62,1,a));ov(P,up,{ry:9,rhx:1.5,rk:1.7,lsx:1.5,rsx:1.5,lsz:.9,rsz:.9,sq:.14});ov(P,h,squat({lsz:1.15,rsz:1.15,lsx:.15,rsx:.15,le:.25,re:.25,cx:.34,hx:.1,sq:-.24},.95))},
 sweep(P,a){const h=ss(0,.08,a)*(1-ss(.75,1,a)),s=lerp(1.5,-1.5,ss(.05,.5,a));ov(P,h,{rsx:1.5,re:0,rsy:s,rsz:.1,cy:s*.7,pt:s*.35,lsx:-.3,lsz:1,le:.5,lhz:.3,rhz:.3,cx:.12,hy:-s*.3})},
 shout(P,a){const w=ss(0,.1,a)*(1-ss(.14,.22,a)),h=ss(.14,.22,a)*(1-ss(.7,1,a));ov(P,w,{cx:-.4,hx:-.3,lsx:-.5,rsx:-.5,le:1,re:1,sq:.1});ov(P,h,{cx:.4,hx:-.32,rp:.12,lsx:.9,rsx:.9,le:2.1,re:2.1,lsz:.35,rsz:.35,lhx:.3,rhx:-.35,rk:.2})},
 dash(P,a){const h=ss(0,.06,a)*(1-ss(.6,.95,a));ov(P,h,{rp:.62,cx:.25,hx:-.5,lsx:-1.2,rsx:-1.2,le:.2,re:.2,lsz:.35,rsz:.35,sq:.1})},
 raise(P,a,t){const h=ss(0,.16,a)*(1-ss(.72,1,a));ov(P,h,{lsx:2.8,rsx:2.8,lsz:.55+.05*Math.sin(t*40),rsz:.55-.05*Math.sin(t*40),le:.1,re:.1,cx:-.25,hx:-.42,ry:2.6*h,sq:.08})},
 flex(P,a){const h=ss(0,.14,a)*(1-ss(.78,1,a));ov(P,h,{lsx:.25,rsx:.25,lsz:1.45,rsz:1.45,le:2.2,re:2.2,cx:-.2,hx:-.1,lhz:.28,rhz:.28,sq:.06,cy:.2})},
 aim(P,a,t){const h=ss(0,.1,a)*(1-ss(.8,1,a));ov(P,h,{rsx:1.55,re:0,lsx:1.45,le:.35,lsy:-.35,cx:-.12+.03*Math.sin(t*60),rp:-.08,lhx:.3,rhx:-.45,lk:.3,rk:.1,hx:0})},
 point(P,a){const w=1-ss(.08,.18,a),h=ss(.08,.2,a)*(1-ss(.72,1,a));ov(P,w*ss(0,.05,a),{rsx:2.7,re:.4,cx:-.2});ov(P,h,{rsx:1.6,re:0,rsz:.02,cy:-.3,cx:.22,rp:.1,lsz:.9,lsx:-.2,le:1.4,lhx:.5,rhx:-.45,lk:.4})}};
doA=function(){const N=RN,P=N.P,h=N.h;if(!N.mv)N.mv=[];let id=h.id;N.mvId=null;
 if(id==='opie'){id=pick(Object.keys(MV));N.mvId=id}const f=MV[id];if(!f){BASEA();return}const src=heroOf(id),K=((src.admg||18)+N.lv*2)*(MVK[id]||1);
 P.inv=Math.max(P.inv,.3);N.h=id===h.id?h:Object.assign({},src,{acd:h.acd});try{f(N,P,K)}finally{N.h=h}N.aCd=h.acd*mul().cd*(N.r.feather?.8:1);
 if(h.id==='opie')dnum(N,P.x,26,P.y,src.an,'#d8c8d0',1);
 const a=ACT[id];if(a==='stomp'){noise(.16,.4,300,'lowpass');snd(120,.16,50,'sine',.07)}else if(a==='throw'||a==='heave'){noise(.08,.25,2400);snd(520,.1,300,'square',.03)}else if(a==='shout'){snd(330,.2,620,'sawtooth',.04)}else if(a==='aim'){snd(1200,.2,300,'sawtooth',.04)}else if(a==='raise'){snd(520,.24,1040,'sine',.05)}else{noise(.14,.3,1200);snd(300,.14,600,'square',.03)}};
/* ---------- supers go off properly ---------- */
const superThing=h=>{for(const S of[h.S1,h.S2])for(const x of S||[])if(x.g)return x.g;const w=SIGW[h.id];return w&&w.gl||'✨'};
{const _s=doSuper;doSuper=function(){const N=RN,P=N.P,h=N.h;if(!N.mv)N.mv=[];_s();const g=superThing(h),c=h.col&&hex(h.col).some(v=>v>.35)?h.col:'#ffd890',n=[4,7,10,12][GFX.q]; /* a dozen things at most: a super should read, not clutter */
 for(let i=0;i<2;i++)after(i*.14+.01,()=>shock(P.x,P.y,120+i*70,c,.7));flash(P.x,P.y,64,c);N.shake=Math.max(N.shake,.8);N.slo=Math.max(N.slo,.3);
 for(let i=0;i<n;i++){const a=i/n*TAU+R(-.1,.1),v=R(120,190);vp({k:'thing',gl:g,x:P.x+Math.cos(a)*16,y:12,z:P.y+Math.sin(a)*16,vx:Math.cos(a)*v,vy:R(90,190),vz:Math.sin(a)*v,g:300,s:R(8,13),l:R(1,1.6)})}smoke(P.x,5,P.y,6,mix3(c,'#a0a0b0',.6),130,11,.7);sparks(P.x,10,P.y,16,hex(c),230)}}
/* a big hit throws sparks */
{const _h=hit;hit=function(e,d,x,y,q){const h0=e.hp;_h(e,d,x,y,q);const N=RN;if(!q&&N.vp&&h0-e.hp>14&&N.vp.length<vpMax()*.6)sparks(e.x,e.D.sz*.5,e.y,2,[1,.9,.6],90)}}
{const _o=others;others=function(dt){mvTick(dt);_o(dt);vfxTick(dt)}}
{const _d=drawChaos3D;drawChaos3D=function(N){_d(N);if(N.mv)mvDraw(N);vfxDraw(N)}}
