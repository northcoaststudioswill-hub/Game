/* 1. THE HILL BEHIND THE HOUSE (docs/WORLD.md C.1). At the top a heap of pumpkins and a washtub on a jetty; half way boards to jump from; near the bottom an outhouse; at the end his own back gate.
   ROLL ONE: a pumpkin goes, the way he looks, and explodes on the first thing it meets. The outhouse takes three hits. The tub is place-hill-ride.js, the shapes are place-hill-geo.js.
   Saved in K.mem(): tub, where it was left · n hits since it stood · over 1 it lies there · bare 1 the door is gone, a curtain hangs there · l 1 Marcus has said it. Who is in there? Nobody knows, and nobody will. */
import {THREE,MAT,GLOWMAT,clamp,damp,angDiff,dist2,mesh,part,merge} from '../core/kit.js';import {createRide} from './place-hill-ride.js';
import {pumpkin,place,bale,ramp,sign,tub,hut,door,curtain,paper,moon,HUT} from './place-hill-geo.js';
const {sin,cos,abs,max,min,atan2,hypot,PI}=Math,RND=Math.random,N=34;
export const createHill=(G,W,K)=>{const H=K.H,V=K.V,HX=-3.4,HZ=-170,LX=1,LZ=-167.35,q=new THREE.Quaternion(),q2=new THREE.Quaternion(),e=new THREE.Euler(),m4=new THREE.Matrix4(),v=V(),s=V(),c=V(),ax=V();
 const raw=[];
 /* ---- the heap: three bales hold it, and not very well ---- */
 const hy=H(HX,HZ+.4);for(const[x,z,r,i]of[[-1.55,.75,.5,1],[-.1,1.35,0,2],[1.4,.8,-.5,3]])raw.push(...bale({w:1.5,p:[HX+x,H(HX+x,HZ+z)+.22,HZ+z],r:[.12,r,0],seed:i}));
 const PILE=[[-1.2,-.1,.5],[-.35,.45,.52],[.6,.35,.55],[1.35,-.05,.46],[.95,-.95,.5],[0,-1.1,.55],[-.95,-1,.5],[.1,-.35,.6,.5],[-.7,-.4,.44,.62],[.8,-.35,.46,.66],[.05,-.8,.42,.95],[.25,-.1,.4,1.12]];let top=0,num=0;
 PILE.forEach(([x,z,r,up=0],i)=>{const y=H(HX+x,HZ+z)+(up?up:.1)+r*.55;raw.push(pumpkin({p:[HX+x,up?max(y,hy+up+r*.5):y,HZ+z],r:[(i%3-1)*.3,i*2.1,(i%4-1.5)*.22],s:r}));top=max(top,hy+up+r*1.2)});K.solid({x:HX,z:HZ-.2,r:1.55,top:hy+1.05});
 /* the jetty, and spare tubs, upside down in each other */
 const JY=[H(LX,-171.2)+.02,H(LX,-171.2)+.06,H(LX,-171.2)-.12],J=[LX,-168.9,2.1,4.6];raw.push(place(ramp(J[2],J[3],JY.map(y=>y-JY[0])),{p:[J[0],JY[0],J[1]]}));K.solid({x:J[0],z:J[1],w:J[2],d:J[3],yaw:0,ys:JY,y1:max(...JY)});
 for(const x of[-.53,.53]){const z=-167.2,y=JY[2]-.12,g=H(LX+x,z);for(let k=0;k*.6<y-g+.2;k++)raw.push(...bale({w:1.02,h:.6,d:1,p:[LX+x+(k%2-.5)*.07,y-.31-k*.6,z-(k%2)*.06],r:[0,(k*3+(x>0?2:0))%3*.05-.05,0],seed:k+(x>0?9:1)}))}
 /* and one under the corner that hangs over the slope */raw.push(...bale({w:1.02,h:.6,d:1,p:[LX+.5,JY[0]-.42,-170.66],r:[0,.05,0],seed:5}));
 K.solid({x:LX,z:-167.2,w:2.1,d:1.1,yaw:0,y0:-99,y1:JY[2]-.3});
 {const x=3.9,z=-172.6,y=H(x,z);for(const k of[0,.17])raw.push(place(tub(0),{p:[x+k*.3,y+.62+k,z],r:[PI+.04,k*4,.05-k*.3]}));K.solid({x,z,r:.8,top:y+.75})}
 {const x=-1.35,z=-167.2;raw.push(place(sign('NO ROLLING'),{p:[x,H(x,z),z],r:[-.04,PI,.05]}),pumpkin({p:[x,H(x,z)+1.86,z],s:.33,r:[.3,1,.2]}));K.solid({x,z,r:.16,top:H(x,z)+1.6})}
 /* boards to jump from. The third one is for people who do not hold with gates */
 for(const[x,z,yaw,w,d,up]of[[5.2,-146.5,-.12,2.7,3.6,.95],[-6.6,-129.5,.16,2.7,3.6,1],[-10.2,-94,.16,2.8,4.4,1.75]]){const f=[sin(yaw),cos(yaw)],a=H(x-f[0]*d/2,z-f[1]*d/2)-.06,b=H(x+f[0]*d/2,z+f[1]*d/2),ys=[a,a+(b-a)*.5+up*.36,b+up];raw.push(place(ramp(w,d,ys.map(y=>y-a)),{p:[x,a,z],r:[0,yaw,0]}));K.solid({x,z,w,d,yaw,ys,y1:max(...ys)});
  for(const t of[-1,1]){const X=x+f[0]*(d/2-.45)+f[1]*t*.62,Z=z+f[1]*(d/2-.45)-f[0]*t*.62;raw.push(...bale({w:1.15,h:up*.75,p:[X,b+up*.36,Z],r:[0,yaw,0],seed:t+5}))}}
 /* everything is coloured already */
 const heap=mesh(raw,K.thin(MAT));heap.name='hill';heap.matrixAutoUpdate=false;G.scene.add(heap);
 K.clear([[HX,HZ,5.5],[-4.9,-158.1,.9],[-4.5,-147.5,.9],[-6.5,-116.5,.9],[LX+1,-169,5.5],[LX,-163,3],[-1.4,-97,1.2],[5.2,-146.5,3.2],[-6.6,-129.5,3.2],[-10.2,-95,3.4],[-9.4,-88,2],[-5,-104,2.6],[0,-88,2.4]]);K.quiet(0,-128,46);

 /* ---- pumpkins that roll, that lie about, and what is left of them ---- */
 const im=new THREE.InstancedMesh(pumpkin(),MAT,N);im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.name='pumpkins';G.scene.add(im);const L=[];for(let i=0;i<N;i++)L.push({st:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.4,q:new THREE.Quaternion(),t:0,p:V(),sq:V(1,1,1)});
 const LIE=[[-2.6,-151],[2.6,-137],[6.8,-133],[-3.4,-141],[-8.4,-118],[3.6,-121],[-1.8,-114],[6.4,-109]],get=()=>L.find(p=>!p.st)||L.filter(p=>p.st===3).sort((a,b)=>b.t-a.t)[0]||L.filter(p=>p.st===2).sort((a,b)=>b.t-a.t)[0]||null;
 function lie(){for(const[i,[x,z]]of LIE.entries()){if(L.some(p=>p.st===2&&hypot(p.x-x,p.z-z)<1.2))continue;const p=get();if(!p)return;p.st=2;p.r=.36+.17*((i*7)%4)/3;p.x=x;p.z=z;p.y=H(x,z);p.t=0;p.q.setFromEuler(e.set(.2-(i%3)*.25,i*1.9,.25*(i%2)))}}
 function roll(x,z,yaw,o={}){const live=L.filter(p=>p.st===1);if(live.length>13)return null;const p=get();if(!p)return null;p.st=1;p.t=0;p.r=o.r||.36+RND()*.2;p.x=x;p.z=z;p.y=H(x,z)+(o.up??.5);const k=o.v??3.2;p.vx=sin(yaw)*k;p.vz=cos(yaw)*k;p.vy=o.vy??2;p.air=1;p.b=.5;p.low=0;p.n=++num;p.q.setFromEuler(e.set(RND()*6,RND()*6,0));return p}
 function splat(p,nx=0,nz=0){p.st=0;const y=p.y+p.r*.6,o=v.set(p.x,y,p.z);K.fx('burst','rock',o,{n:18,color:'#ff8a20',size:1.1});K.fx('burst','water',o,{n:10,color:'#ffb040'});K.fx('burst','leaf',o,{n:5});K.snd('rock_break',[p.x,p.z,y],{vol:.6,rate:1.35});K.snd('hit_soft',[p.x,p.z,y],{vol:.9,rate:.7});K.snd('stepwater',[p.x,p.z,y],{vol:.7,rate:.6});
  for(let i=0;i<5;i++){const b=L.find(k=>!k.st);if(!b)break;const a=RND()*6.28;b.st=3;b.t=0;b.x=p.x;b.y=y;b.z=p.z;b.r=p.r;b.vx=sin(a)*(2+RND()*2.5)+nx*3+p.vx*.15;b.vz=cos(a)*(2+RND()*2.5)+nz*3+p.vz*.15;b.vy=3.5+RND()*3.5;b.sq.set(.5+RND()*.25,.16,.3+RND()*.3);b.q.setFromEuler(e.set(RND()*6,RND()*6,RND()*6));b.sx=RND()*9-4.5}}
 function pumps(dt){const P=G.player,wild=G.wild.list;for(const p of L){if(!p.st)continue;p.t+=dt;
   if(p.st===3){if(p.y>p.g||p.vy>0){p.vy-=15*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;q.setFromAxisAngle(ax.set(1,0,.4).normalize(),p.sx*dt);p.q.premultiply(q)}p.g=W.groundAt(p.x,p.z,p.y)+.05;if(p.y<=p.g&&p.vy<0){p.y=p.g;p.vy=p.vy<-2?-p.vy*.35:0;p.vx*=.6;p.vz*=.6;if(!p.vy){p.vx=p.vz=0}}if(p.t>5)p.st=0;continue}
   if(p.st!==1)continue;
   const g=W.groundAt(p.x,p.z,p.y),gx=(H(p.x+.4,p.z)-H(p.x-.4,p.z))/.8,gz=(H(p.x,p.z+.4)-H(p.x,p.z-.4))/.8,sp=hypot(p.vx,p.vz);
   if(p.air){p.vy-=15*dt;p.y+=p.vy*dt;if(p.y<=g){p.y=g;const gv=gx*p.vx+gz*p.vz,hit=gv-p.vy;p.vy=gv;if(hit>2.6){p.vy+=hit*.42;if(p.sn=!p.sn)K.snd('bounce',[p.x,p.z,p.y],{vol:min(.6,hit*.06),rate:.75});K.fx('burst','dust',v.set(p.x,p.y+.1,p.z),{n:3,size:.6})}else p.air=0}}
   else{p.y=g;p.vx-=gx*8.8*dt;p.vz-=gz*8.8*dt;const k=Math.exp(-(.1+.02*sp)*dt);p.vx*=k;p.vz*=k;if((p.b-=dt)<0&&sp>3){p.b=.35+RND()*.7;p.vy=gx*p.vx+gz*p.vz+sp*(.16+RND()*.24);p.air=1;const a=(RND()-.5)*.16;const x=p.vx;p.vx=x*cos(a)+p.vz*sin(a);p.vz=p.vz*cos(a)-x*sin(a)}}
   /* the outhouse draws them a little. It always has */
   if(!hs.over&&p.z<h.z-1&&p.z>h.z-34&&sp>3){const dx=h.x-p.x,want=dx/(h.z-p.z)*p.vz;if(abs(dx)<3.4)p.vx+=clamp(want-p.vx,-6,6)*dt*1.1}
   p.x+=p.vx*dt;p.z+=p.vz*dt;const w=hypot(p.vx,p.vz);if(w>.01){q.setFromAxisAngle(ax.set(p.vz/w,0,-p.vx/w),w*dt/(p.r*.85));p.q.premultiply(q)}
   if(G.flora.bend&&K.d<90&&!p.air)G.flora.bend(v.set(p.x,p.y,p.z),p.r+.4);
   /* the first thing it meets */
   c.set(p.x,p.y+.05,p.z);W.collide(c,p.r*.72);let bx=c.x-p.x,bz=c.z-p.z;if(hypot(bx,bz)>.012){const l=hypot(bx,bz);if(hypot(p.x-h.x,p.z-h.z)<2.3)hit(6,bx<0?1:-1);splat(p,bx/l,bz/l);continue}
   if(p.t>.5){let who=null;for(const o of wild)if(!o.gone&&!o.shutT&&hypot(o.pos.x-p.x,o.pos.z-p.z)<p.r*.8+(o.radius||.4)&&abs(o.pos.y-p.y)<1.4){who=o;break}if(who){/* nobody is hurt. Everybody is orange */if(who.state==='roam'||who.state==='sleep'){who.model.play('hurt');who.hop=.3}K.fx('burst','star',v.set(p.x,p.y+.8,p.z),{n:6});splat(p);continue}
    if(!P.frozen&&!P.bonded&&!P.dead&&P.pos.y<p.y+1.3&&hypot(P.pos.x-p.x,P.pos.z-p.z)<p.r+.35){P.model.play('hurt');P.vel.x+=p.vx*.7;P.vel.z+=p.vz*.7;if(P.grounded)P.vel.y=0;K.fx('shake',.3);splat(p);continue}}
   const wl=W.waterAt(p.x,p.z);if(wl!==null&&wl>p.y+.1){K.snd('splash',[p.x,p.z]);K.fx('burst','water',v.set(p.x,wl,p.z),{n:14});p.st=0;continue}
   if(sp<.5&&!p.air)p.low+=dt;else p.low=0;if(p.low>.8||p.t>30){p.st=2;p.t=0}}
  /* nobody comes back for a pumpkin: those far off go when there are too many */
  let c_=0;for(const p of L){if(!p.st)continue;if(p.st===3)s.copy(p.sq).multiplyScalar(p.r*min(1,(5-p.t)*3));else s.setScalar(p.r*(p.st===1?min(1,.5+p.t*4):1));im.setMatrixAt(c_++,m4.compose(v.set(p.x,p.y+(p.st===3?0:p.r*.74),p.z),p.q,s))}im.count=c_;im.instanceMatrix.needsUpdate=true}
 let cool=0;K.use({pos:[HX,HZ+.3],r:4.2,label:'ROLL ONE',pri:-.4,when:()=>cool<=0,fn(){cool=.32;const P=G.player,a=clamp(angDiff(0,P.camYaw+PI),-.62,.62)*(abs(angDiff(0,P.camYaw+PI))>2?0:1);/* whoever stands in front of the heap has it in his hands: it does not start behind his back */const own=P.pos.z>HZ+.6,p=own?roll(P.pos.x+sin(a)*1.15,P.pos.z+cos(a)*1.15,a+(RND()-.5)*.05,{up:.9,v:4.6,vy:1.8}):roll(HX+sin(a)*.6,HZ+.9,a+(RND()-.5)*.05,{up:1.5,v:4,vy:4.2});if(own)P.yaw=a;P.model.play('throw');if(p){ride.watch(p);K.snd('throw',[HX,HZ]);K.snd('thud',[HX,HZ],{vol:.4,rate:1.2})}}});

 /* ---- the outhouse ---- */
 const h={x:-5,z:-104,yaw:PI-.22},HY=H(h.x,h.z)-.12,root=new THREE.Group(),tip=new THREE.Group(),body=new THREE.Group(),hs={over:0,a:0,v:0,dir:1,t:9,fall:0,d:0,dv:0,sw:0,sv:0,kn:0,far:0};root.name='outhouse';root.position.set(h.x,HY,h.z);root.rotation.y=h.yaw;root.add(tip);tip.add(body);G.scene.add(root);
 const box_=mesh(hut(),MAT),dg=door(),cg=curtain(),dr=mesh(dg,MAT),pap=mesh(paper(),MAT),glow=o=>part(moon(.155),'#ffdc8a',o),behind={p:[0,1.72,-HUT.d/2-.066],r:[0,PI,0]},lampB=glow(behind),lampA=merge([glow(behind),glow({p:[HUT.hx+.46,1.76,HUT.d/2+.112]})]),lamp=new THREE.Mesh(lampA,GLOWMAT);body.add(box_,dr,lamp);root.add(pap);let sol=null,mark=null;
 const slopeX=()=>{const a=h.yaw,k=.8*hs.dir;return atan2(H(h.x,h.z)-H(h.x+cos(a)*k,h.z-sin(a)*k),.8)};
 function solid(){if(sol)sol();const a=h.yaw;sol=hs.over?K.solid({x:h.x+cos(a)*hs.dir*1.75,z:h.z-sin(a)*hs.dir*1.75,w:2.5,d:1.5,yaw:a,y0:HY-3,y1:HY+1.15}):K.solid({x:h.x,z:h.z,w:1.6,d:1.55,yaw:a,y0:HY-3,y1:HY+2.6})}
 function dress(){const m=K.mem();dr.geometry=m.bare&&!m.over?cg:dg;lamp.geometry=dr.geometry===cg?lampB:lampA;hs.over=m.over?1:0;hs.dir=m.dir===-1?-1:1;hs.fall=hs.over?2:0;hs.a=hs.over?rest():0;hs.v=0;hs.d=hs.over?rest2:0;solid();pose()}
 const rest=()=>PI/2+slopeX()-.02,rest2=1.86;
 /* rocks on the edge of its base; hs.a > 0 leans to dir */
 function pose(){const k=hs.dir*(hs.a<0?-1:1),px=k*HUT.w/2;tip.position.set(px,0,0);body.position.set(-px,0,0);tip.rotation.z=-hs.dir*hs.a;
  const cur=dr.geometry===cg;dr.position.set(HUT.hx,cur?.02:.14,HUT.d/2+(cur?.1:.06));dr.rotation.set(0,cur?0:-hs.d,0);if(cur){dr.rotation.x=.05*sin(G.time*1.3)+hs.a*.5;dr.rotation.z=hs.a*hs.dir}
  pap.visible=!!hs.over;if(hs.over){/* it hangs from what is the ceiling now */pap.position.set(hs.dir*1.15,1.42,.5);pap.scale.setScalar(1.25);pap.rotation.set(0,PI/2,hs.sw)}
  /* somebody has a light on in there, until you knock */lamp.visible=!hs.over&&hs.fall!==1&&G.sky&&G.sky.isNight&&hs.dark<=0}
 const LINE=['Occupied.','OCCUPIED!'];
 /* over the outhouse, or, from the top of the hill, a bubble that stands where the outhouse is in the picture */
 const mouth=()=>{v.set(h.x,HY+3.05,h.z);const cam=G.camera.position,d=v.distanceTo(G.player.pos);if(d>12){v.sub(cam);v.multiplyScalar(11/(v.length()||1)).add(cam)}return v},say=t=>{const ok=K.say(mouth,t,{name:'???',far:24});if(!ok)K.say('',t)};
 const shown=()=>{v.set(h.x,HY+1.2,h.z);if(v.distanceTo(G.player.pos)<7)return true;v.project(G.camera);return v.z<1&&abs(v.x)<.95&&abs(v.y)<.95};
 /* what nobody sees does not count */function hit(p,side=1){if(hs.fall===1||hs.lock>0||!shown())return;hs.lock=.5;hs.dark=6;K.snd('thud',[h.x,h.z]);K.snd('step_wood',[h.x,h.z],{vol:1,rate:.6});K.fx('burst','dust',v.set(h.x,HY+.3,h.z),{n:12});if(hs.over){hs.sv+=3;return}
  const m=K.mem();m.n=(m.n|0)+1;if(m.n>=3){hs.dir=side>0?1:-1;hs.fall=1;hs.a=max(.05,abs(hs.a));hs.v=1.7;m.n=0;m.over=1;m.dir=hs.dir;K.snd('crack',[h.x,h.z]);return}
  hs.dir=side>0?1:-1;hs.v=1.1+m.n*.45;say(LINE[m.n-1])}
 function hut_(dt){hs.lock=(hs.lock||0)-dt;hs.dark=(hs.dark||0)-dt;
  if(hs.fall===1){hs.v+=(1.2+5.5*sin(min(PI/2,hs.a)))*dt;hs.a+=hs.v*dt;hs.dv+=(hs.a>.5?5:0)*dt;hs.d=clamp(hs.d+hs.dv*dt,0,rest2);const r=rest();if(hs.a>=r){hs.a=r;if(hs.v>1){hs.v*=-.24;K.snd('boom',[h.x,h.z],{vol:.5});K.snd('tree_fall',[h.x,h.z],{vol:.5,rate:1.5});K.fx('shake',K.d<50?.35:.1);const a=h.yaw;for(let i=0;i<4;i++)K.fx('burst','dust',v.set(h.x+cos(a)*hs.dir*(.7+i*.6),HY+.3,h.z-sin(a)*hs.dir*(.7+i*.6)),{n:9});K.fx('burst','leaf',v,{n:16});hs.sv=5}else{hs.fall=2;hs.over=1;hs.v=0;hs.t=0;K.mem().bare=1;solid()}}hs.over=hs.a>1?1:0}
  else if(!hs.over&&(hs.a||hs.v)){/* a box that rocks from one edge to the other, and every time it comes down it says so */const o=hs.a;hs.v-=Math.sign(hs.a||hs.v)*6.5*dt;hs.a+=hs.v*dt;if(o&&Math.sign(o)!==Math.sign(hs.a)){hs.v*=.62;K.snd('clack',[h.x,h.z],{vol:min(1,abs(hs.v)*.7),rate:.6});if(abs(hs.v)<.16){hs.a=0;hs.v=0}}}
  if(hs.over){hs.t+=dt;hs.d=damp(hs.d,rest2,3,dt);hs.sv+=(-hs.sw*22-hs.sv*.16)*dt;hs.sw+=hs.sv*dt;if(K.near([h.x,h.z],9)&&abs(hs.sw)<.12&&abs(hs.sv)<.3)hs.sv+=.9;
   /* somebody stands it up again while you are away. And hangs a curtain */if(hs.t>25&&!K.near([h.x,h.z],62)){const m=K.mem();delete m.over;m.bare=1;dress()}}
  hs.kn=max(0,hs.kn-dt);if(hs.kn>0)body.rotation.y=sin(hs.kn*60)*.012;else body.rotation.y=0;pose()}
 K.use({pos:()=>[h.x+sin(h.yaw)*.9,h.z+cos(h.yaw)*.9],r:2.7,label:'KNOCK',when:()=>!hs.over&&!hs.fall&&hs.kn<=0,fn(){const m=K.mem();hs.kn=.5;hs.dark=4;for(const d of[0,150,300])setTimeout(()=>K.snd('step_wood',[h.x,h.z],{vol:1,rate:1.25}),d);G.player.model.play('throw',.4);if(m.bare){say('...Lower.');hs.v=.25;hs.a=.01}else say(LINE[min(1,m.n|0)])}});
 K.ready(()=>{mark=G.sprouts.mark({pos:()=>({x:h.x,y:HY,z:h.z}),r:.9,h:2.3,when:()=>!hs.over,hit(b){hit(3,b.pos.x>h.x===cos(h.yaw)>0?-1:1);return'back'}})});

 /* ---- who likes it here ---- */
 const posts=[[4.1,-168.1,-1.9],[2.95,-169.4,1.25]].map(([x,z,y])=>[x,z,y]),HILL={launch:[LX,LZ],posts,nuts:null,house:null,next:()=>L.filter(p=>p.st===1).sort((a,b)=>a.n-b.n)[0]||null,watchFor:()=>hs.fall===1?3.4:hs.v?1.7:.9,set(){lie();/* the heap does not stay behind either */for(let i=0;i<4;i++)later.push([.9+i*.42+RND()*.3,i])},
  meet(R){for(const p of L)if((p.st===1&&p.t>.4||p.st===2)&&hypot(p.x-R.x,p.z-R.z)<p.r+.72&&abs(p.y-R.y)<.95){splat(p,sin(R.dir)*.8,cos(R.dir)*.8);R.v*=.95;R.vy=max(R.vy,-R.v*.3)+1.9;R.air=true;R.w+=(p.x>R.x?1:-1)*3.4;R.sq=.1;G.input.rumble(.4,.1)}}},later=[];HILL.house={x:h.x,z:h.z,hit(v_,side){hit(v_,side)}};
 HILL.nuts=K.guest({id:'nuts',sp:'LUCKNUT',lv:[3,4],at:posts.map(p=>[p[0],p[1]]),yaw:i=>posts[i][2],act:'habit'});
 K.guest({id:'five',sp:'RETCHLING',lv:4,at:[HX,HZ-.35,top-.12],yaw:.2,hour:[5.45,6.7],act:'sit',stays:1});
 /* they are busy staring at each other: Will is not what they are looking at, until something hits them */const calm=()=>{for(const w of HILL.nuts.live)K.mind(w);
  /* and nobody picks a fight with a tub */if(ride.busy)for(const w of G.wild.list)if(!w.guardian&&!w.staged&&w.d<45&&(w.state==='roam'||w.state==='alert')){w.awareness=0;if(w.state==='alert')w.t=min(w.t,.1)}};
 const ride=createRide(G,W,K,HILL),far=K.far(null,{see:190,cast:60,also:[heap,im,root,ride.mesh]});K.ready(()=>{lie();dress()});K.fresh(()=>{for(const p of L)p.st=0;later.length=0;lie();dress()});
 return{x:0,z:-128,r:46,ride,hit,roll,pumpkins:L,hut:hs,house:h,heap:[HX,HZ],far,
  update(dt,d){cool-=dt;for(let i=later.length-1;i>=0;i--)if((later[i][0]-=dt)<=0){if(ride.R.mode==='run'||ride.R.mode==='perch')roll(HX+1+RND()*2.6,HZ+2,.05+(RND()-.5)*.3,{v:5+RND()*2});later.splice(i,1)}ride.update(dt,d);if(d<190||ride.busy){calm();pumps(dt);hut_(dt)}}}};
