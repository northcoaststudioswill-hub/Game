/* The signature moves of the ten newer ones from Northeast Ohio: UPSTREAM, JUMPER CABLES, LOOK AWAY, GAS LIGHTNING, LAST CALL, OFF THE SHELF, GOOD GAME, INDOOR RAIN, RETURN MEAL,
   ONE MORE SONG. Same rules as battle-moves.js, which lends its tools M: generators, a foe shows its shape first, both sides use the same ones. What flies is drawn in battle-tele-ohio.js. */
import {clamp} from '../core/kit.js';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
export const REACH_OHIO={upstream:8,jumpercables:7,lookaway:8,gaslightning:8,lastcall:10,offtheshelf:9,goodgame:5,indoorrain:9,returnmeal:9,onemoresong:4};
export const WIND_OHIO={upstream:.9,jumpercables:.8,lookaway:.75,gaslightning:.95,lastcall:.95,offtheshelf:1,goodgame:.8,indoorrain:.95,returnmeal:.85,onemoresong:1};
export function ohioMoves(C,M){const {T,B,h,them,col,lunge,shoot,lob,burst,ready,at,line,aim,gap,cloud,linger,slope,shatter}=M;
 /* what it leaves behind on its way */
 function*wake(c,time){let k=0,l=0;while(k<time){const dt=yield 0;k+=dt;if((l-=dt)<=0){l=.03;const p=C.body(c);C.run(linger(p.x,p.z,'water',.5),c);B('water',p.x,p.y+.5,p.z,{n:4,size:.8})}}}
 /* flat on the ground for t seconds */
 function*flat(kind,x,z,r,t){const p=T.prop(kind,r);let k=0;p.x=x;p.z=z;p.y=h(x,z)+.03;slope(p,x,z);p.ry=x*2;while(k<t){k+=yield 0;const e=Math.min(1,k*9)*clamp((t-k)/.4,0,1);p.sx=p.sz=Math.max(.05,e);p.sy=Math.max(.05,e);p.put()}p.end()}
 const land=(s,t)=>{if(C.ok(t)){const b=C.body(t);s.x=b.x;s.z=b.z}};
 /* where it stood a moment ago: a lawn ornament. It falls over when nobody is looking any more */
 function*lawn(x,z,yaw){const p=T.prop('lawn',1.5);p.x=x;p.z=z;p.y=h(x,z);p.ry=yaw;let k=0;while(k<1.35){k+=yield 0;const f=clamp((k-.75)/.35,0,1);p.rz=1.5*f*f+(k<.5?.1*sin(k*40)*(.5-k):0);const e=clamp((1.35-k)/.15,0,1);p.sx=p.sy=p.sz=Math.max(.05,e);p.put()}p.end()}
 /* the sky, indoors: a small cloud over somebody. st.go: now it rains */
 function*weather(s,st,size){const p=T.prop('raincloud',size),D=[];let k=0,t=0;while(t<1.25){const dt=yield 0;k=Math.min(1,k+dt*2.4);if(st.go)t+=dt;const g=h(s.x,s.z),y=g+3.1+.08*sin(k*5+t*4),e=k*clamp((1.25-t)/.25,0,1);p.x=s.x;p.z=s.z;p.y=y;p.ry=t*.4;p.sx=p.sz=Math.max(.05,e*(1+.05*sin(t*22)));p.sy=Math.max(.05,e);p.put();
   if(st.go&&t<.95&&D.length<18){const d=T.prop('drop',1),a=D.length*2.4,r=s.r*Math.sqrt((D.length%9+.5)/9)*.92;d.x=s.x+sin(a)*r;d.z=s.z+cos(a)*r;d.y=y-.2-D.length%3*.4;d.g=h(d.x,d.z);D.push(d)}for(const d of D)if(!d.dead){d.y-=dt*11;if(d.y<d.g+.15){B('water',d.x,d.g+.15,d.z,{n:3,size:.5});d.end()}else d.put()}}p.end();for(const d of D)d.end()}
 return{
  /* the river goes along */
  *upstream(c,t,m){yield*lunge(c,t,m,{w:2,time:.18,hop:.25,through:2.2,max:9,go(){C.snd('splash',C.body(c));C.run(wake(c,.26),c)},fx(){const b=C.body(t);C.fx('ring',C.v(b.x,b.y+.15,b.z),{color:'#c8ecff',r:2.6,t:.35});C.knock(c,t,m.strong?2.4:1.4)}})},
  /* red to red. Black to you */
  *jumpercables(c,t,m){const big=m.strong?1.35:1,s=line(c,t,them(c)?Math.min(8,gap(c,t)+3):gap(c,t)+1.8+C.rad(c),1.7*big);yield*ready(c,t,m,s);if(!them(c)){s.yaw=aim(c,t);s.len=gap(c,t)+C.rad(c)+C.rad(t)+.6}C.anim(c,'attack');C.snd('throw',C.body(c));const L=T.prop('clampr',1.25*big),K=T.prop('clampb',1.25*big),sn=sin(s.yaw),cs=cos(s.yaw),far=them(c)?s.len-.7:s.len-.5,q=[L,K];let k=0,hit=0,z=0;
   while(k<.62){const dt=yield 0;k+=dt;const e=Math.min(1,k/.15),f=C.rad(c)+(far-C.rad(c))*e,a=C.body(c);q.forEach((p,i)=>{const l=(i?-1:1)*(.18+.62*big*Math.min(1,e*1.4)-(k>.2?.12*Math.abs(sin(k*30)):0));p.x=s.x+sn*f+cs*l;p.z=s.z+cs*f-sn*l;p.y=h(p.x,p.z)+.8+.5*sin(e*3.1);p.ry=s.yaw+(k>.15?(i?1.1:-1.1):0);const o=clamp((.62-k)/.1,0,1);p.sx=p.sy=p.sz=Math.max(.05,o);p.put();if(k<.5)C.fx('beam',C.v(a.x,a.y+(c.height||1)*.5,a.z),C.v2(p.x,p.y,p.z),{color:i?'#4a58a0':'#ff4030',t:.07,w:.09})});
    if(!hit&&e>=1){hit=1;C.strike(c,s,m,{sure:t});C.snd('zap',s,1);C.snd('clang',L,.4);if(C.ok(t))C.stun(t,m.strong?1:.6);C.fx('shake',.22)}if(hit&&k<.5&&(z-=dt)<=0){z=.055;C.fx('beam',C.v(L.x,L.y+.1,L.z),C.v2(K.x,K.y+.1*sin(k*50),K.z),{color:'#fff48a',t:.09,w:.2});B('spark',(L.x+K.x)/2,(L.y+K.y)/2,(L.z+K.z)/2,{n:6,size:.8})}}L.end();K.end()},
  /* it is still standing there. That is not where it is */
  *lookaway(c,t,m){const a=C.body(c),x=a.x,z=a.z;yield*lunge(c,t,m,{w:1.7,time:.08,hop:0,through:2.6,max:9.5,go(){C.run(lawn(x,z,c.yaw),c);C.snd('tick',a,.9)},fx(){const b=C.body(t);B('petal',b.x,b.y+1,b.z,{color:'#ff9cc4',n:16});B('star',b.x,b.y+1.1,b.z,{color:'#ffd0e4',n:6})}});const b=C.body(c);if(C.ok(t))c.yaw=aim(c,t);C.fx('ring',C.v(b.x,b.y+.1,b.z),{color:'#ff8cba',r:1.4,t:.3})},
  /* excuse her */
  *gaslightning(c,t,m){C.snd('burp',C.body(c),.5);yield*burst(c,t,m,{r:2.4,kind:'gas',n:9,size:1.1,snd:'zap',fx(s){C.snd('burp',s,1);const y=h(s.x,s.z);for(let i=0;i<3;i++){const a=i*2.1+s.x,X=s.x+sin(a)*s.r*.55,Z=s.z+cos(a)*s.r*.55,mx=X+.7*cos(a*3),mz=Z+.7*sin(a*5);C.fx('beam',C.v(s.x+sin(a)*2.2,y+7,s.z+cos(a)*2.2),C.v2(mx,y+3.2,mz),{color:'#f4ff70',t:.26,w:.22});C.fx('beam',C.v(mx,y+3.2,mz),C.v2(X,y+.1,Z),{color:'#f4ff70',t:.26,w:.26});B('spark',X,y+.3,Z,{n:9,color:'#f4ff90'})}if(C.ok(t))C.stun(t,m.strong?.9:.5)}})},
  /* somebody threw a stool, and it was not empty handed */
  *lastcall(c,t,m){yield*lob(c,t,m,{kind:'stool',r:1.7,size:1.25,high:3.4,time:.6,*after(s){C.snd('tree_fall',s,.35);C.snd('splash',s,.7);B('water',s.x,h(s.x,s.z)+.4,s.z,{color:'#ffd070',n:16});C.run(flat('spill',s.x,s.z,s.r,m.tag?.8:1.25),c);if(!them(c)&&C.ok(t))C.slowFoe(t,2.2)}})},
  /* it looks at you. The pot looks at you. The pot is on its way */
  *offtheshelf(c,t,m){yield*lob(c,t,m,{kind:'pot',r:1.45,size:1.5,high:5.2,time:.78,*after(s){C.snd('shield_crack',s,1);const y=h(s.x,s.z);C.run(shatter(s.x,y+.5,s.z,c.yaw,8),c);B('rock',s.x,y+.3,s.z,{color:'#d0703c',n:14});B('leaf',s.x,y+.6,s.z,{n:9});if(C.ok(t))C.stun(t,.3)}})},
  /* eight sweaty handshakes */
  *goodgame(c,t,m){const s=at(t,2*(m.strong?1.25:1));yield*ready(c,t,m,s,'at');if(!them(c))land(s,t);C.anim(c,'happy');C.strike(c,s,m,{sure:t,debuff:true});const H=[];let k=0,n=0;while(k<.95){const dt=yield 0;k+=dt;while(n<8&&k>n*.075){const a=n*2.36+c.yaw,p=T.prop('hand',1.5);p.a=a;p.b=k;H.push(p);C.snd('hit_soft',s,.6);B('water',s.x+sin(a)*.6,h(s.x,s.z)+1,s.z+cos(a)*.6,{n:3,size:.5,color:'#d8f0ff'});n++}
    for(const p of H){const q=k-p.b,e=Math.min(1,q/.09),o=clamp((.34-q)/.1,0,1),r=1.55-.85*e;p.x=s.x+sin(p.a)*r;p.z=s.z+cos(p.a)*r;p.y=h(s.x,s.z)+.55+.55*((n*3+H.indexOf(p))%4)/4+.18*sin(q*34)*e;p.ry=p.a+Math.PI;p.rx=.25*sin(q*34);p.sx=p.sy=p.sz=o;p.put()}}for(const p of H)p.end()},
  /* its own weather, and now yours */
  *indoorrain(c,t,m){const s=at(t,2.7*(m.strong?1.25:1)),st={go:0};C.run(weather(s,st,1.5*(m.strong?1.25:1)),c);yield*ready(c,t,m,s,'at');if(!them(c))land(s,t);C.anim(c,'strong');st.go=1;C.snd('splash',s,.7);C.snd('puff',s);yield .12;C.strike(c,s,m,{sure:t});B('water',s.x,h(s.x,s.z)+.4,s.z,{n:22});C.fx('ring',C.v(s.x,h(s.x,s.z)+.1,s.z),{color:'#a8dcff',r:s.r,t:.5});if(!them(c)&&C.ok(t))C.slowFoe(t,2.5);yield .3},
  /* ten feet, with a bow afterwards */
  *returnmeal(c,t,m){const mess=(x,z)=>{C.snd('splash',{x,y:h(x,z),z},.8);C.run(flat('mess',x,z,1.5*(m.strong?1.3:1),1.05),c);C.run(cloud({x,z,r:1.7},1,6),c)};yield*shoot(c,t,m,{kind:'gulp',speed:12,r:.85,size:1.15,boom:1.7,spin:5,go(){C.snd('burp',C.body(c),1)},land(p){mess(p.x,p.z)}});yield .32;C.anim(c,'bow')},
  /* OOM. Pa. Pa */
  *onemoresong(c,t,m){const w=them(c)?3:1;C.run(function*(){for(let i=0;i<w;i++){const p=C.body(c);C.fx('ring',C.v(p.x,p.y+.12,p.z),{color:i?'#ffd0a0':'#ff9a80',r:i?2.2:3.2,t:.3});B('note',p.x,p.y+(c.height||1),p.z,{n:3});C.snd(i?'plink':'thud',p,.6);yield .3}}(),c);yield*burst(c,t,m,{r:4,on:'c',kind:'tune',n:16,size:1.15,snd:'guitar',fx(s){C.snd('honk',s,.5);B('note',s.x,h(s.x,s.z)+1.4,s.z,{n:12,size:1.3});C.fx('ring',C.v(s.x,h(s.x,s.z)+.1,s.z),{color:'#ffd27a',r:s.r*1.2,t:.6});if(C.ok(t))C.stun(t,m.strong?1:.7)}})}}}
