/* What each kind of small animal does. A company has: ok(C,g) may it be out now · find(C,g) looks once for a place and puts them there · step(C,g,a,dt,t) one animal, one frame
   · group(C,g,dt,t) the company as a whole · far: gone beyond this many metres · back: seconds until the next company. C is in small.js.
   a.s: the size. Beside Will (1.7 m) a ladybug is 14 cm, a mantis 30, a bird 40: bigger than in life, so a phone shows them, and clearly small */
import {roadDist,riverAt,LAKES} from '../core/height.js';import {HOUSES,LAMPS} from '../home/town-models.js';import {PERCH} from './terrain-rocky.js';
const Q={x:0,z:0},sin=Math.sin,cos=Math.cos,FL=[];
const lawn=C=>!(C.id==='GLOOM'&&C.dome),day=(C,a=6,b=19.3)=>C.hour>a&&C.hour<b,steep=(C,x,z,h)=>Math.max(Math.abs(C.W.heightAt(x+1,z)-h),Math.abs(C.W.heightAt(x,z+1)-h))>.5;
const shadowAt=(C,a)=>{a.gy=C.W.groundAt(a.x,a.z,a.y+.1)};
/* the edge of a lake or of the river near Will: a dry spot in Q, and which way the water is in Q.a */
function bank(C,near,far,w){let ok=riverAt(C.px,C.pz).d<34;for(const[x,z,r]of LAKES)if(C.dist(x,z)<r*1.5+20)ok=true;if(!ok)return false;C.ahead(near,far,w,Q);if(roadDist(Q.x,Q.z)<4||!C.dry(Q.x,Q.z,.35))return false;const b=C.R()*6.283;for(let i=0;i<8;i++){const a=b+i*.785,l=C.W.waterAt(Q.x+sin(a)*1.7,Q.z+cos(a)*1.7);if(l!==null&&l!==0){Q.a=a;Q.y=C.ground(Q.x,Q.z);return Q.y-l<1.1}}return false}
/* ---- birds and gulls ---- */
const folded=(a,k=1)=>{a.wa=-1.18*k;a.fold=k};
function fly(C,a,t,f,glide){const up=a.by>a.ay+1;a.fold=0;a.wa=glide&&!up?.12+sin(t*2+a.seed)*.1:sin(t*f+a.seed)*(up?1.05:.7)+.12;a.hp=a.hy=0;a.pitch=up?-.35:a.u>.86?-.55*(a.u-.86)/.14:.06;a.tail=0;a.leg=0}
function perch(C,g,a,dt,t){a.pitch*=1-Math.min(1,dt*8);a.t-=dt;folded(a);
 if(a.st==='hop'){if(C.move(a,dt,14))a.st='';return}
 if(a.t<=0){const r=C.R();a.hp=0;if(!g.high&&!C.W.free(a.x,a.z,.03)){/* somebody put something here: a camp, a table */C.flee(a,C.R()*6.283,34,12,8);return}if(r<.42&&!g.high){const q=C.R()*6.283,d=.3+C.R()*.7,x=a.x+sin(q)*d,z=a.z+cos(q)*d;if(Math.hypot(x-g.x,z-g.z)<2.6&&C.dry(x,z,.25)&&!steep(C,x,z,C.W.heightAt(x,z))){a.bx=x;C.go(a,x,C.ground(x,z,a.y+.5),z,.16+d*.22,.07+d*.08,'hop');a.st='hop';a.next='';a.t=.2+C.R()*.5}else a.t=.3}else if(r<.72){a.peck=2+(C.R()*3|0);a.t=a.peck*.3}else{a.peck=0;a.hy=(C.R()-.5)*2;a.t=.5+C.R()*1.4}}
 if(a.peck&&a.t>0){a.hp=.95*Math.max(0,sin(a.t*21));a.hy=0}a.tail=Math.max(0,sin(t*1.3+a.seed*9)-.93)*5}
/* along the Rocky River they like a dry stone with water round it */
const stoneFor=C=>{const L=PERCH.filter(p=>{const d=C.dist(p[0],p[2]);return d>6&&d<30});return L[C.R()*L.length|0]};
const flock=(o)=>({far:58,back:[7,16],ok:o.ok,
 find(C,g){const roof=o.roof&&C.id==='TOWN'&&C.R()<.45,wall=o.roof&&C.id==='BASE'&&C.R()<.4,rock=o.roof&&!roof&&!wall&&C.R()<.75&&stoneFor(C);let n=g.L.length,x,z,y,dx=0,dz=0;g.high=roof||wall||!!rock;
  if(roof){const h=HOUSES[C.R()*HOUSES.length|0];if(C.dist(h.x,h.z)>38||h.id==='elder')return false;x=h.x;z=h.z;y=C.W.heightAt(x,z)+h.f*h.h+h.rh+.13;const a=h.yaw+((h.ridge||'x')==='z'?0:Math.PI/2);dx=sin(a);dz=cos(a);n=Math.min(n,3+(C.R()*2|0))}
  else if(rock){[x,y,z]=rock;const a=C.R()*3.14,k=Math.min(1,rock[3]*1.5);n=rock[3]>.9?4:rock[3]>.55?3:2;dx=sin(a)*k;dz=cos(a)*k}
  else if(wall){const a=(C.R()-.5)*6.283;x=sin(a)*43.5;z=-40+cos(a)*43.5;y=C.ground(x,z,40);const e=y-C.W.heightAt(x,z);if(C.dist(x,z)>34||e<.6||e>1.4)return false;dx=cos(a);dz=-sin(a);n=3}
  else{C.ahead(...o.at,Q);x=Q.x;z=Q.z;if(!C.dry(x,z,1.5)||C.G.flora.inTallGrass(x,z))return false;y=C.ground(x,z,C.py+4);if(steep(C,x,z,C.W.heightAt(x,z))||o.place&&!o.place(C,x,z,y))return false;n=Math.max(3,n-(C.R()*3|0))}
  g.x=x;g.z=z;g.y=y;const from=C.R()*6.283;let m=0;for(let i=0;i<n&&i<g.L.length;i++){const a=g.L[i];let X=x,Z=z,Y=y;if(g.high){const k=(i-(n-1)/2)*.55+(C.R()-.5)*.25;X+=dx*k;Z+=dz*k;if(wall){Y=C.ground(X,Z,40);if(Math.abs(Y-y)>.25)continue}}else{const q=C.R()*6.283,d=.4+C.R()*1.7;X+=sin(q)*d;Z+=cos(q)*d;if(!C.dry(X,Z,.25))continue;Y=C.ground(X,Z,y+.6)}
   C.put(a,X,Y,Z);a.s=o.s*(.92+C.R()*.16);a.sh=.13;a.yaw=g.high?Math.atan2(dz,-dx)+(C.R()<.5?Math.PI:0)+(C.R()-.5)*.6:C.R()*6.283;a.peck=0;m++;
   if(C.fresh<=0){/* they come in from the sky */const q=from+(C.R()-.5)*.5;a.x=X+sin(q)*30;a.z=Z+cos(q)*30;a.y=Y+13+C.R()*3;a.yaw=q+Math.PI;C.go(a,X,Y,Z,3.4+i*.25+C.R()*.5,-1.2,'')}}
  return m>0},
 group(C,g,dt){if(!g.up){for(const a of g.L)if(a.on&&(a.st===''||a.st==='hop')){const q=C.scare(a,o.near,7);if(q||!o.ok(C)){g.up=1;g.ux=q?q.x:a.x+C.R()-.5;g.uz=q?q.z:a.z+C.R()-.5;for(const b of g.L)b.wait=Math.hypot(b.x-a.x,b.z-a.z)*.07+C.R()*.22;C.sound('flap',a,.8,o.rate);break}}}},
 step(C,g,a,dt,t){if(a.st==='go'){C.move(a,dt,6);fly(C,a,t,o.f,o.glide);shadowAt(C,a);return}if(g.up){a.wait-=dt;if(a.wait<=0){a.gy=a.y;C.flee(a,C.way(a,g.ux,g.uz),36+C.R()*8,12+C.R()*4,o.v);return}}perch(C,g,a,dt,t);if(a.st==='hop')shadowAt(C,a);else a.gy=a.y}});
/* ---- things that sit on flowers ---- */
const flowers=(C,g,far)=>{C.ahead(4,9,2.6,Q);const L=C.G.flora.flowersNear(Q.x,Q.z,6,FL);if(L.length<3)return false;g.x=Q.x;g.z=Q.z;return true};
const taken=(C,o)=>{for(const g of C.groups)if(g.on&&(g.name==='flies'||g.name==='ladybugs'))for(const b of g.L)if(b.on&&b.f===o)return true;return false};
const settle=(C,a,o)=>{C.G.flora.crest(o,C.V);a.f=o;return C.V};
const nextFlower=(C,g,a,away)=>{const L=C.G.flora.flowersNear(a.x,a.z,away?9:5,FL);let b=null,bd=1e9;for(let i=0;i<L.length;i++){const o=L[C.R()*L.length|0],d=Math.hypot(o.x-a.x,o.z-a.z),w=C.dist(o.x,o.z);if(o===a.f||w<2.6||taken(C,o))continue;const q=d+C.R()*4;if(q<bd){bd=q;b=o}if(i>12)break}return b};
const flies={far:30,back:[4,10],ok:C=>lawn(C)&&C.id!=='PEAK'&&day(C,7,18.9)&&C.wet<.15,
 find(C,g){if(!flowers(C,g))return false;const n=3+(C.R()*(g.L.length-2)|0);for(let i=0;i<n;i++){const a=g.L[i],o=FL[(i*7+(C.R()*3|0))%FL.length];if(taken(C,o)||g.L.some((b,j)=>j<i&&b.f===o))continue;const v=settle(C,a,o);const x=v.x,y=v.y,z=v.z;C.put(a,x,y,z);a.s=1.05+C.R()*.25;a.sh=.09;a.yaw=C.R()*6.283;a.st='sit';a.t=C.R()*4;if(!C.sly(x,y,z,13)){/* they come over the grass from further off */const q=Math.atan2(x-C.px,z-C.pz)+(C.R()-.5)*.8,d=13+C.R()*4;a.x+=sin(q)*d;a.z+=cos(q)*d;a.y=Math.max(y,C.W.heightAt(a.x,a.z))+4;C.go(a,x,y,z,5.5+C.R()*2,.6,'sit')}}return true},
 step(C,g,a,dt,t){if(!flies.ok(C)&&a.st!=='go'){C.flee(a,C.R()*6.283,16,7,2.6);return}
  if(a.st==='go'){C.move(a,dt,5);const w=1-a.u;a.y+=sin(t*7+a.seed*5)*.12*Math.min(1,w*4)*Math.min(1,a.u*5);a.x+=sin(t*3.1+a.seed)*.16*Math.min(1,w*4);a.wa=.25+sin(t*25+a.seed*9)*.95;a.pitch=-.25;a.roll=sin(t*4+a.seed)*.25;shadowAt(C,a);if(a.st==='sit')a.t=2+C.R()*5;return}
  if(a.st==='sit'){a.pitch=0;a.roll=0;a.t-=dt;a.wa=1.02+sin(t*1.7+a.seed)*.42;const q=C.scare(a,2.1,4.6);if(q){const w=Math.atan2(a.x-q.x,a.z-q.z)+(C.R()-.5)*1.4,d=1.6+C.R()*2.2;C.go(a,a.x+sin(w)*d,a.y+1.5+C.R()*1.1,a.z+cos(w)*d,1.1+C.R()*.5,.3,'air');a.n=1;return}if(a.t<=0||a.f&&a.f.hid)move()}
  else if(a.st==='air')move();
  function move(){const f=nextFlower(C,g,a,a.n);a.n=0;if(!f){a.st='sit';C.flee(a,C.R()*6.283,14,6,2.4);return}const v=settle(C,a,f),d=Math.hypot(v.x-a.x,v.z-a.z);C.go(a,v.x,v.y,v.z,d/1.5+.7,.5+d*.08,'sit')}}};
const ladybugs={far:18,back:[6,14],ok:C=>lawn(C)&&C.id!=='PEAK'&&C.id!=='WASTES'&&day(C,7,19)&&C.wet<.3,
 find(C,g){C.ahead(3,10,2.6,Q);const L=C.G.flora.flowersNear(Q.x,Q.z,3.4,FL);if(!L.length)return false;g.x=Q.x;g.z=Q.z;let any=false;for(let i=0;i<g.L.length&&i<L.length;i++){const a=g.L[i];if(taken(C,L[i]))continue;const v=settle(C,a,L[i]);if(!C.sly(v.x,v.y,v.z,8))continue;settle(C,a,L[i]);C.put(a,v.x,v.y-.01,v.z);any=true;a.s=.95;a.sh=0;a.yaw=C.R()*6.283;a.st='sit';a.t=3+C.R()*8}return any},
 step(C,g,a,dt,t){folded(a);a.wa=-1.3;if(a.st==='go'){a.fold=0;a.wa=.35+sin(t*60+a.seed)*.5;C.move(a,dt,9);a.leg=0;if(a.st==='sit')a.t=5+C.R()*9;return}a.t-=dt;const walk=(t*.22+a.seed)%1<.45;if(walk){a.yaw+=dt*1.3;a.leg=sin(t*22)*.5}else a.leg=0;if(C.scare(a,1,2.6)||a.t<=0){const f=nextFlower(C,g,a,1);if(f){const v=settle(C,a,f),d=Math.hypot(v.x-a.x,v.z-a.z);C.go(a,v.x,v.y-.01,v.z,d/2.2+.3,.5,'sit')}else a.t=3}}};
/* ---- a bush has one, and it has manners ---- */
const mantis={far:20,back:[10,25],ok:C=>C.id!=='PEAK'&&C.wet<.4&&C.hour>5.5&&C.hour<21,
 find(C,g){C.ahead(3,9,2.2,Q);let o=C.G.flora.nearestNode(Q,'bush',8);if(!o){const L=C.G.flora.flowersNear(Q.x,Q.z,3,FL);o=L[C.R()*L.length|0]}if(!o||taken(C,o))return false;const a=g.L[0];C.G.flora.crest(o,C.V);const v=C.V,x=v.x,y=v.y,z=v.z;if(!C.sly(x,y,z,9))return false;C.put(a,x,y-.02,z);a.f=o;a.s=.86;a.sh=0;a.yaw=C.R()*6.283;a.n=0;return true},
 step(C,g,a,dt,t){if(a.f.kind?!a.f.alive||a.f.hidden:a.f.hid){C.off(a);return}const d=C.dist(a.x,a.z),to=Math.atan2(C.px-a.x,C.pz-a.z);a.roll=sin(t*1.15+a.seed)*.09;a.n-=dt;let q=to-a.yaw;q-=Math.round(q/6.28319)*6.28319;if(d<7){if(Math.abs(q)>1.1)C.turn(a,to,1.6,dt);a.hy+=(Math.max(-1.2,Math.min(1.2,q))-a.hy)*(1-Math.exp(-7*dt))}else a.hy+=(sin(t*.5)*.9-a.hy)*(1-Math.exp(-3*dt));
  /* bows to everyone */if(d<3&&a.n<=0){a.n=7;a.t=1.5}a.t=Math.max(0,a.t-dt);const b=a.t>0&&a.n>0?sin(Math.min(1,(1.5-a.t)/1.5)*Math.PI):0;a.pitch=b*.55;a.hp=b*.35}};
/* ---- by the water ---- */
const frogs={far:34,back:[14,26],ok:C=>C.id!=='WASTES'&&C.id!=='PEAK'&&lawn(C),
 find(C,g){if(!bank(C,6,15,4.4)||!C.sly(Q.x,Q.y,Q.z,13))return false;const a0=Q.a,x0=Q.x,z0=Q.z;g.x=x0;g.z=z0;g.a=a0;let m=0;for(let i=0;i<g.L.length;i++){const k=(i-1)*1.3,x=x0+cos(a0)*k,z=z0-sin(a0)*k,l=C.W.waterAt(x+sin(a0)*2.2,z+cos(a0)*2.2);if(!C.dry(x,z,.25)||l===null)continue;const a=g.L[m++];C.put(a,x,C.ground(x,z),z);a.s=1.15+C.R()*.25;a.sh=.12;a.yaw=a0+(C.R()-.5)*2.4;a.wait=C.R()*.25}return m>0},
 step(C,g,a,dt,t){if(a.st==='go'){C.move(a,dt,12);a.leg=.8;a.pitch=-.5+a.u;shadowAt(C,a);if(a.st==='plop'){C.burst('water',a,{n:9,size:.55});C.ring(a,{color:'#d8f4ff',r:.9,t:.7});C.sound('splash',a,.35,1.5);a.st='gone'}else if(a.st==='')a.t=2+C.R()*5;return}
  a.pitch=0;a.leg=0;a.gy=a.y;a.wr=.14+.14*sin(t*5+a.seed);a.t-=dt;const q=C.scare(a,2.7,6);if(q||a.lead){a.lead=0;a.wait-=dt;if(a.wait>0){a.lead=1;return}/* the nearest water, mostly straight ahead */for(let i=0;i<14;i++){const w=g.a+(i>>1)*(i&1?.45:-.45),d=i<8?2.3:3.2,X=a.x+sin(w)*d,Z=a.z+cos(w)*d,l=C.W.waterAt(X,Z);if(l!==null){C.go(a,X,l,Z,d*.24,.55,'plop');return}}C.flee(a,C.way(a,q?q.x:a.x,q?q.z:a.z),3,.3,4,'');return}
  if(a.t<=0){a.t=3+C.R()*6;const x=a.x+(C.R()-.5)*.8,z=a.z+(C.R()-.5)*.8;if(Math.hypot(x-g.x,z-g.z)>2.2)return;if(C.dry(x,z,.25)&&!steep(C,x,z,C.W.heightAt(x,z)))C.go(a,x,C.ground(x,z),z,.32,.2,'')}}};
const hell={far:20,back:[16,30],ok:C=>C.id!=='SHORE'&&C.id!=='PEAK'&&C.id!=='WASTES'&&lawn(C),
 find(C,g){if(!bank(C,3.5,8,3)||!C.sly(Q.x,Q.y,Q.z,7))return false;const a=g.L[0];C.put(a,Q.x+sin(Q.a)*.5,0,Q.z+cos(Q.a)*.5);if(C.W.waterAt(a.x,a.z)!==null){a.x=Q.x;a.z=Q.z}a.y=a.gy=C.ground(a.x,a.z);g.a=Q.a;a.yaw=Q.a+Math.PI;a.s=1.15;a.sh=.09;a.st='';return true},
 step(C,g,a,dt,t){if(a.st===''&&C.scare(a,1.8,3.5))a.st='back';const v=a.st==='back'?-1.1:(t*.3+a.seed)%1<.5?.12:0,x=a.x+sin(a.yaw)*v*dt,z=a.z+cos(a.yaw)*v*dt;a.wr=t*(v<0?26:9);a.sq=0;a.tail=v?1:.2;a.leg=v?sin(t*(v<0?40:14))*.6:0;if(v>0){if(!C.dry(x,z,.15)||Math.hypot(x-g.L[0].hx,z-g.L[0].hz)>1e9){a.yaw+=2.4;return}if(C.R()<dt*.6)a.yaw+=(C.R()-.5)*.8}a.x=x;a.z=z;const l=C.W.waterAt(x,z);a.y=a.gy=C.ground(x,z);if(l!==null&&l-a.y>.12){if(a.st==='back'){C.ring(a,{color:'#d8f4ff',r:.5,t:.5});a.st='gone'}else a.yaw+=Math.PI}}};
const mayflies={far:30,back:[6,12],ok:C=>C.hour>14.5&&C.hour<20.4&&C.wet<.2&&lawn(C)&&C.id!=='PEAK',
 find(C,g){if(!bank(C,5,13,3)&&!bank(C,5,13,4.5))return false;g.x=Q.x+sin(Q.a)*1.2;g.z=Q.z+cos(Q.a)*1.2;g.y=Q.y+.7;for(const a of g.L){C.put(a,g.x,g.y,g.z);a.s=1.3;a.sh=0;a.st='sw'}return true},
 step(C,g,a,dt,t){const s=a.seed,u=t*.8+s*3;a.x=g.x+sin(u*.7+s)*.8+sin(t*2.3+s*7)*.12;a.z=g.z+cos(u*.6+s*2)*.8;a.y=g.y+.55*Math.abs(sin(t*1.5+s*4))+.25*sin(s*11);a.yaw=u;a.wa=.9+sin(t*48+s)*.6;a.gy=a.y;if(!mayflies.ok(C)&&C.sly(a.x,a.y,a.z,14))a.st='gone'}};
/* ---- the beach ---- */
const crabs={far:32,back:[8,16],ok:C=>C.id==='SHORE'&&C.px<-300,
 find(C,g){C.ahead(4,14,3,Q);const h=C.W.heightAt(Q.x,Q.z);if(h<.12||h>1.9||Q.x>-300||!C.dry(Q.x,Q.z,.5)||!C.sly(Q.x,h,Q.z,11))return false;g.x=Q.x;g.z=Q.z;let m=0;for(let i=0;i<g.L.length;i++){const x=g.x+(C.R()-.5)*5,z=g.z+(C.R()-.5)*5,y=C.W.heightAt(x,z);if(y<.1||y>2.3||!C.dry(x,z,.3))continue;const a=g.L[m++];C.put(a,x,y,z);a.s=.95+C.R()*.35;a.sh=.15;a.yaw=C.R()*6.283;a.n=1;a.v=0}return m>0},
 step(C,g,a,dt,t){a.t-=dt;const q=C.scare(a,2.8,4.6);let v=0;if(q){const to=Math.atan2(q.x-a.x,q.z-a.z);if(!a.lead){a.lead=1;/* round to whichever side he is already on */const w=C.G.player.vel,s=w?(a.x-q.x)*w.z-(a.z-q.z)*w.x:0;a.n=s>0?1:-1}C.turn(a,to,10,dt);v=2.5;a.hp=-.75+sin(t*14)*.15}else{a.lead=0;a.hp*=1-Math.min(1,dt*4);if(a.t<=0){a.t=.6+C.R()*2.4;a.v=C.R()<.6?.55:0;a.n=C.R()<.5?1:-1;a.yaw+=(C.R()-.5)*.9}v=a.v}
  /* sideways, of course */if(v){const x=a.x+cos(a.yaw)*a.n*v*dt,z=a.z-sin(a.yaw)*a.n*v*dt,h=C.W.heightAt(x,z);if(h>.05&&h<2.6&&C.dry(x,z,.2)){a.x=x;a.z=z;a.y=a.gy=h}else if(h<=.05&&q){a.st='gone';C.ring(a,{color:'#ffffff',r:.6,t:.5});return}else{a.n*=-1;if(q)a.yaw+=.5}a.leg=sin(t*(q?44:20)+a.seed)*.5}else a.leg=0}};
const soar={far:120,back:[4,9],ok:C=>(C.id==='SHORE'&&C.px<-290)&&day(C,5.8,20)&&C.wet<.7,
 find(C,g){g.x=C.px-16-C.R()*14;g.z=C.pz+(C.R()-.5)*30;for(const a of g.L){C.put(a,g.x,0,g.z);a.s=2.6;a.sh=0;a.st='soar';a.r=13+C.R()*9;a.h=11+C.R()*6;a.t=2+C.R()*6}return true},
 step(C,g,a,dt,t){const u=t*(.42-.008*a.r)+a.seed;g.x+=(C.px-20-g.x)*dt*.04;g.z+=(C.pz-g.z)*dt*.04;a.x=g.x+sin(u)*a.r;a.z=g.z+cos(u)*a.r;a.y=C.py+a.h+sin(t*.3+a.seed)*2;a.gy=a.y;a.yaw=u+1.5708;a.roll=-.38;const f=(t*.21+a.seed)%1;a.wa=f<.28?sin(t*9)*.55+.1:.16+sin(t*.9+a.seed)*.07;a.fold=0;a.t-=dt;if(a.t<0){a.t=9+C.R()*12;C.sound('gull',a,.5)}if(!soar.ok(C))a.h+=dt*3;if(a.h>34)a.st='gone'}};
/* ---- on the ground ---- */
const woolly={far:22,back:[14,30],ok:C=>['BASE','MEADOW','TOWN','SQUIRE','HOLLOW'].includes(C.id)&&day(C,7,19.5)&&C.wet<.3,
 find(C,g){C.ahead(4,10,1.8,Q);const d=roadDist(Q.x,Q.z);if(d<1.4||d>3.2||!C.dry(Q.x,Q.z,.4)||!C.sly(Q.x,C.py,Q.z,8))return false;const e=.6,gx=roadDist(Q.x+e,Q.z)-roadDist(Q.x-e,Q.z),gz=roadDist(Q.x,Q.z+e)-roadDist(Q.x,Q.z-e),a=g.L[0];if(Math.abs(gx)+Math.abs(gz)<.05)return false;C.put(a,Q.x,C.ground(Q.x,Q.z,C.py+2),Q.z);a.yaw=Math.atan2(-gx,-gz)+(C.R()-.5)*.6;a.s=1.2;a.sh=.08;a.wait=0;return true},
 step(C,g,a,dt,t){if(C.scare(a,.9,1.8))a.wait=2.4;a.wait-=dt;const c=a.wait>0;a.sq+=((c?.3:0)-a.sq)*(1-Math.exp(-6*dt));a.tail=c?0:1;a.wr=t*7;if(c)return;const v=.11*(.6+.4*sin(t*7)),x=a.x+sin(a.yaw)*v*dt,z=a.z+cos(a.yaw)*v*dt;if(!C.dry(x,z,.12)){a.yaw+=1.2;return}a.x=x;a.z=z;a.y=a.gy=C.ground(x,z,a.y+.3);if(g.t>30&&roadDist(x,z)>3.4&&C.sly(x,a.y,z,9))a.st='gone'}};
/* ---- trees ---- */
const TRUNK=new Set(['round','tall','blossom','fruit','oak','char','palm','lean','twist']);
const treeNear=(C,near,far,w)=>{C.ahead(near,far,w,Q);const o=C.G.flora.nearestNode(Q,'tree',6);return o&&TRUNK.has(o.shape)&&o.s>.75?o:null};
const cling=(C,a,o,h,yaw)=>{C.G.flora.barkAt(o,h,yaw,C.V);const v=C.V;a.x=v.x+sin(yaw)*.012;a.y=v.y;a.z=v.z+cos(yaw)*.012;a.yaw=yaw+Math.PI;a.pitch=-1.45;a.roll=0;a.f=o;a.gy=a.y;a.st='cling'};
const cicadas={far:26,back:[12,26],ok:C=>C.id!=='PEAK'&&lawn(C)&&day(C,8,19.6)&&C.wet<.3,
 find(C,g){let m=0;for(let i=0;i<g.L.length;i++){const o=treeNear(C,4,11,2.4);if(!o||g.L.some(b=>b.on&&b.f===o)||!C.sly(o.x,o.y+1.5,o.z,9))continue;const a=g.L[m],yaw=Math.atan2(C.px-o.x,C.pz-o.z)+(C.R()-.5)*1.2;C.put(a,o.x,o.y,o.z);a.s=1.2;a.sh=0;folded(a,.5);cling(C,a,o,1.15+C.R()*.6,yaw);m++}return m>0},
 step(C,g,a,dt,t){if(a.st==='go'){C.move(a,dt,14);a.fold=0;a.pitch=-.3;a.wa=.2+sin(t*70+a.seed)*.6;return}folded(a,.6);a.wa=-.35;const s=(t*.19+a.seed)%1;/* it sings: a shiver */a.roll=s<.4?sin(t*90)*.03:0;const q=C.scare(a,1.7,4.2);if(!a.f.alive||q||!cicadas.ok(C)){const w=q?C.way(a,q.x,q.z):a.yaw+Math.PI;C.flee(a,w,18,6,8)}}};
const luna={far:40,back:[8,16],ok:C=>C.night>.6&&C.id!=='PEAK'&&C.id!=='WASTES'&&C.wet<.3,
 find(C,g){const o=treeNear(C,5,12,2.2)||(C.id==='GLOOM'?C.G.flora.nearestNode(Q,'tree',7):null);if(!o||!C.sly(o.x,o.y+2,o.z,11))return false;const a=g.L[0];C.put(a,o.x+1.2,o.y+2.4,o.z+1.2);a.f=o;a.s=1.2;a.sh=.15;a.gl=0;a.st='air';return true},
 step(C,g,a,dt,t){const o=a.f;if(a.st==='go'){C.move(a,dt,3);a.y+=sin(t*3+a.seed)*.012;a.wa=.25+sin(t*8+a.seed)*.75;a.pitch=-.3;shadowAt(C,a);return}
  if(a.st==='rest'){if(TRUNK.has(o.shape)){const y=Math.atan2(C.px-o.x,C.pz-o.z);if(!a.lead){a.lead=1;a.t=5+C.R()*6;cling(C,a,o,1.7,y);a.st='rest'}a.wa=.06+sin(t*1.2)*.1;a.t-=dt;if(a.t>0&&!C.scare(a,2,4.5))return}a.lead=0}
  if(!luna.ok(C)){C.flee(a,C.R()*6.283,20,8,2.6);return}const q=C.R()*6.283,r=1.7+C.R()*2,rest=C.R()<.3&&TRUNK.has(o.shape);if(rest){const y=Math.atan2(C.px-o.x,C.pz-o.z);C.G.flora.barkAt(o,1.7,y,C.V);C.go(a,C.V.x,C.V.y,C.V.z,2.4,.4,'rest');return}const x=o.x+sin(q)*r,z=o.z+cos(q)*r;C.go(a,x,C.W.heightAt(x,z)+1.4+C.R()*1.7,z,1.8+C.R()*1.6,.3,'air')}};
/* ---- lamps ---- */
const HOME=[[-3.5,-37.5],[3.5,-33.5],[-3.5,-13],[3.5,-7],[-14,-19.6],[-28,-24.3],[24,-24.3],[14,-61.8]];
function lamp(C,g){let b=20;g.data=g.data||{x:0,y:0,z:0};let ok=false;const G=C.G,see=(x,y,z)=>{const d=C.dist(x,z);if(d<b){b=d;ok=true;g.data.x=x;g.data.y=y;g.data.z=z}};if(C.id==='BASE')for(const[x,z]of HOME)see(x,17.4,z);if(C.id==='TOWN'){const T=G.things&&G.things.lamps;LAMPS.forEach(([x,z,t],i)=>{if(T&&T[i]?T[i].on:t<=G.save.d.sigils.length)see(x,C.W.heightAt(x,z)+3.65,z)})}
 const P=G.town&&G.town.posts;if(P)for(const o of P)if(G.save.d.posts[o.id])see(o.lamp.x,o.lamp.y,o.lamp.z);return ok}
const moths={far:34,back:[3,7],ok:C=>C.night>.5&&C.wet<.45,find(C,g){if(!lamp(C,g))return false;const o=g.data;for(const a of g.L){C.put(a,o.x,o.y,o.z);a.s=1.05+C.R()*.3;a.sh=0;a.st='round'}return true},
 step(C,g,a,dt,t){const o=g.data,s=a.seed,u=t*(1.7+sin(s*5)*.6)*(s>3?-1:1)+s,r=.34+.22*sin(t*2.1+s*3)+.1*sin(t*5.3+s);const x=o.x+sin(u)*r,z=o.z+cos(u)*r;a.yaw=Math.atan2(x-a.x,z-a.z);a.x=x;a.z=z;a.y=o.y+.05+sin(t*2.7+s*2)*.24;a.gy=a.y;a.wa=.2+sin(t*32+s)*.95;a.roll=sin(t*3+s)*.3;if(!moths.ok(C)||g.t>45&&C.dist(o.x,o.z)>16)a.st='gone'}};
const fireflies={far:19,back:[1,3],ok:C=>(C.hour>20.2||C.hour<4.6)&&C.wet<.25&&['BASE','MEADOW','TOWN','SQUIRE','HOLLOW','SHORE'].includes(C.id),
 find(C,g){let m=0;for(const a of g.L){C.ahead(3.5,12,2.6,Q);if(!C.dry(Q.x,Q.z,.3))continue;C.put(a,Q.x,C.ground(Q.x,Q.z,C.py+3)+.5+C.R(),Q.z);a.s=1.35;a.sh=0;a.st='air';a.t=C.R()*2;m++}return m>1},
 step(C,g,a,dt,t){const k=Math.max(0,sin(t*1.35+a.seed*4));a.gl=k*k*k*2.2;a.wa=.3+sin(t*50+a.seed)*.5;const q=C.scare(a,1.3,2.6);if(a.st==='go'){C.move(a,dt,4);if(!q||a.lead)return}if(!fireflies.ok(C)&&a.gl<.02){a.st='gone';return}a.lead=q?1:0;const w=q?Math.atan2(a.x-q.x,a.z-q.z):C.R()*6.283,d=q?1.8:.7+C.R()*1.5,x=a.x+sin(w)*d,z=a.z+cos(w)*d;if(!C.W.free(x,z,.2)){a.st='air';return}const h=C.ground(x,z,a.y);C.go(a,x,h+.45+C.R()*1.15,z,q?.8:1.6+C.R()*1.6,.12,'air');a.gy=h}};
/* ---- the squirrel on the wall by the south gate. Louie sees it every morning. It does not care ---- */
const wall=(C,q)=>{const x=sin(q)*43.5,z=-40+cos(q)*43.5,y=C.ground(x,z,17.5),e=y-C.W.heightAt(x,z);return e>.6&&e<1.7?y:null};
const squirrel={far:60,back:[4,6],ok:C=>C.id==='BASE'&&day(C,6.5,19)&&C.wet<.2&&C.dist(0,3)<19&&seenDay(C)!==C.day,
 find(C,g){const s=C.px>0?1:-1;for(let i=0;i<14;i++){const q=s*(.15+i*.02),y=wall(C,q);if(y===null||C.dist(sin(q)*43.5,-40+cos(q)*43.5)<4)continue;const a=g.L[0];g.q=q;g.s=s;g.t=0;g.left=15;C.put(a,0,y,0);hide(C,g,a);a.s=1.25;a.sh=.14;a.t=.3;const D=C.G.life&&C.G.life.D;if(D&&D.t)D.t.squirrel=C.day;else g.day=C.day;mine=C.day;return true}return false},
 step(C,g,a,dt,t){g.left-=dt;const L=C.G.town&&C.G.town.louie,near=C.dist(a.x,a.z)<3.4;
  if(a.st!=='under'&&L&&L.pos&&Math.hypot(L.pos.x-a.x,L.pos.z-a.z)<18&&(g.bark=(g.bark||0)-dt)<=0){g.bark=1.3+C.R()*1.3;C.G.audio.play('woof',{pos:L.pos,vol:.6});if(L.model&&L.model.play&&!(C.G.ui&&C.G.ui.talking))L.model.play('talk')}
  a.tail=sin(t*2.2)*.12+Math.max(0,sin(t*1.1)-.8)*2.4;
  if(a.st==='go'){C.move(a,dt,16);a.leg=sin(t*34)*.9;a.pitch=a.arc>.1?-.2:0;shadowAt(C,a);if(a.st==='under'){a.t=g.left<0?99:1.3+C.R();if(g.left<0)a.st='gone';else if(near)/* and out again further on */g.q+=g.s*(.1+C.R()*.06)}return}
  a.leg=0;a.gy=a.y;
  if(a.st==='under'){a.y=-99;a.t-=dt;if(a.t<=0){let y=wall(C,g.q);if(y===null){g.q=g.s*.2;y=wall(C,g.q)}if(y===null){a.st='gone';return}hide(C,g,a);C.go(a,sin(g.q)*43.5,y,-40+cos(g.q)*43.5,.34,.25,'sit')}return}
  a.t-=dt;if(near||g.left<0){const x=a.x,z=a.z,y=a.y;hide(C,g,a);const hx=a.x,hy=a.y,hz=a.z;a.x=x;a.y=y;a.z=z;C.go(a,hx,hy,hz,.3,.2,'under');return}
  /* sits up, nibbles, looks at the dog, and runs a little further along */a.hp=a.t>1?Math.abs(sin(t*17))*.14:0;a.hy=a.t<1&&L?.9*g.s:0;if(L&&L.pos&&!a.lead){a.lead=1;a.yaw=Math.atan2(C.px-a.x,C.pz-a.z)}
  if(a.t<-1.2){a.t=1.6+C.R()*2;a.lead=0;const q=g.q+(C.R()<.5?-1:1)*(.035+C.R()*.04),y=wall(C,q);if(y!==null&&Math.abs(q)>.13&&Math.abs(q)<.45){g.q=q;C.go(a,sin(q)*43.5,y,-40+cos(q)*43.5,.55,.06,'sit')}}}};
let mine=-1;const seenDay=C=>{const D=C.G.life&&C.G.life.D;return D&&D.t&&D.t.squirrel!==undefined?D.t.squirrel:mine};
/* down on the side of the wall where Will is not */
function hide(C,g,a){const r=Math.hypot(C.px,C.pz+40)>43.5?-1:1,R=43.5+r*.85,x=sin(g.q)*R,z=-40+cos(g.q)*R;a.x=x;a.z=z;a.y=C.W.heightAt(x,z);a.st='under'}
const birds=flock({s:1.05,f:33,v:8.5,near:2.3,at:[7.5,16,1.7],roof:1,ok:C=>lawn(C)&&!(C.id==='SHORE'&&C.px<-300)&&day(C,5.9,19.4)&&C.wet<.25});
const gulls=flock({s:1.75,f:13,v:9,near:3,glide:1,rate:.6,at:[8,18,2],ok:C=>C.id==='SHORE'&&C.px<-290&&day(C,5.8,19.8)&&C.wet<.8,place:(C,x,z,y)=>x<-310&&y>.15&&y<3.2});
export const WAYS={birds,gulls,soar,squirrel,frogs,crabs,flies,moths,luna,ladybugs,woolly,mantis,mayflies,hell,cicadas,fireflies};
