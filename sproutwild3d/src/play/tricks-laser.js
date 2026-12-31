/* MAZEL TOV LASER. Both hands on the phone, three party horns, three pulses down a line of 10 x 1 m. Together they are worth one QUICK blow of the buddy beside him, and each pushes back.
   He never takes the last fifth of anybody (TUNE.floor): that is for light. A Guardian only gets its next blow in later.
   Out of a fight: a berry bush within 10 m drops its berries. It has never been so happy. */
import {MOVES,sp} from '../core/data.js';import {inside} from './battle-tele.js';import {pose} from './tricks-pose.js';import {elbow,H} from '../actors/chars-poses.js';import {NX,CX,SX,BY} from '../actors/chars-rig.js';
export const LASER={len:10,w:1,up:.26,gap:.2,n:3,push:.5,stun:.32,poise:.1};
pose('zap',(P,c,t)=>{const k=Math.max(0,Math.sin(t*31))*.02;P[SX]+=.05;P[CX]-=.04+k*2;P[NX]+=.02;P[BY]-=.03*c.k;H(c,1,0,-.075,c.sy-.05-k,c.F+.34-k,.05,.35,-.2);H(c,0,0,.075,c.sy-.05-k,c.F+.34-k,.05,-.35,.2);elbow(c,1,-1,-.6,-.2);elbow(c,0,1,-.6,-.2)});
const COL=['#58b4ff','#ffd83a','#ff7ac8'],PAPER=['#ffd83a','#58b4ff','#ffffff','#ff7ac8','#7ee787'];
export function createLaser(K){const {G,P,C}=K,line={kind:'line',x:0,z:0,yaw:0,len:LASER.len,w:LASER.w},a=new K.THREE.Vector3(),mid=new K.THREE.Vector3();
 /* one QUICK blow with the lightest move of whoever walks with him, as battle.js counts it, of no kind */
 function blow(w){const b=G.party.lead;if(!b)return 6;const s=G.party.stats(b),L=G.party.moves(b).map(id=>MOVES[id].p).filter(Boolean),p=L.length?Math.min(...L):40,d=w.stats||{def:s.def||10};return(((2*b.lv/5+2)*p*.8*s.atk/d.def)/22+2)*G.battle.TUNE.us}
 function bush(){const N=G.flora&&G.flora.nodes||[],y=P.camYaw+Math.PI,sn=Math.sin(y),cs=Math.cos(y);let b=null,bd=LASER.len+.5;for(const o of N){if(o.kind!=='bush'||!o.alive||o.hidden)continue;const dx=o.pos.x-P.pos.x,dz=o.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d>=bd||(dx*sn+dz*cs)<d*.35)continue;b=o;bd=d}return b}
 function*beam(f){const n0=new Set();let ph,yaw=0;const b=f?null:bush(),aim=()=>{yaw=b?Math.atan2(b.pos.x-P.pos.x,b.pos.z-P.pos.z):K.aim();K.face(yaw)};
  try{ph=K.phone(1,{x:0,y:1.15,z:.5,rx:-.12,ry:0,rz:Math.PI/2,s:1.45});let t=0;K.snd('charge',{vol:.35,rate:1.7});const hold=function*(s){while(s>0){s-=yield 0;K.pose('zap');aim()}};yield*hold(LASER.up);
   K.words(P.pos,2.35,'MAZEL TOV!','#ffe27a',1.15);
   for(let i=0;i<LASER.n;i++){fire(i,yaw,n0,b,f);yield*hold(LASER.gap)}yield*hold(.18);K.tell('laser',n0.size)}finally{K.phone(0);if(P.model.playing==='zap')P.model.play(null)}}
 function fire(i,yaw,n0,b,f){const sn=Math.sin(yaw),cs=Math.cos(yaw),len=b?Math.hypot(b.pos.x-P.pos.x,b.pos.z-P.pos.z):LASER.len;K.lens(a,0,.05);const x=P.pos.x+sn*len,z=P.pos.z+cs*len,y=Math.max(C.h(x,z)+(b?.7:.55),b?-1e9:P.pos.y-2.5);
  K.fx('beam',a,C.v2(x,y,z),{color:COL[i%3],t:.3,w:.3});K.fx('beam',a,C.v2(x,y,z),{color:'#ffffff',t:.2,w:.12});K.snd('mazel',{rate:1+i*.12});K.fx('shake',.12);
  /* paper, all along it */for(let q=0;q<4;q++){const k=(q+.6)/4.2;mid.set(a.x+(x-a.x)*k,a.y+(y-a.y)*k+.1,a.z+(z-a.z)*k);K.fx('burst','petal',mid,{color:PAPER[(i*2+q)%5],n:3,size:.55})}K.fx('burst','star',C.v(x,y,z),{color:COL[i%3],n:7,size:.8});
  if(b){if(i===LASER.n-1&&b.alive)G.flora.hitNode(b,99,P);else K.fx('burst','leaf',C.v(b.pos.x,b.pos.y+.7,b.pos.z),{n:4,size:.6});n0.add(b);return}
  if(!f)return;line.x=P.pos.x;line.z=P.pos.z;line.yaw=yaw;
  for(const w of K.foes()){if(!inside(line,w.pos.x,w.pos.z,C.rad(w)+.15))continue;const was=n0.has(w);n0.add(w);
   if(K.boss(w)){if(!was){K.hold(w);K.words(w.pos,K.top(w)*.75,'MAZEL TOV?','#ffffff')}continue}
   if(w.drone){w.boss.hit(1,1,{auto:true});continue}
   /* a third each time, and never into the last fifth */const n=Math.min(Math.max(1,Math.round(blow(w)/LASER.n*K.rnd(.92,1.08))),Math.floor(w.hp-w.maxHp*K.TUNE.floor));
   if(n>0){G.wild.hit(w,{dmg:n,from:P.pos,by:'will'});K.words(w.pos,K.top(w)+.5+i*.25,String(n),COL[i%3])}else if(!was)K.words(w.pos,K.top(w)+.6,'HOLDS BACK','#a0e0ff');K.snd('hit_soft',{pos:w.pos});
   if(!(w.down>0)&&w.hp>0){if(!(w.stagger>0)){C.stun(w,LASER.stun);C.rattle(w,LASER.poise)}K.shove(P.pos.x,P.pos.z,w,LASER.push)}}}
 const hit=()=>{const y=K.aim();line.x=P.pos.x;line.z=P.pos.z;line.yaw=y;let n=0;for(const w of K.foes())if(!w.down&&inside(line,w.pos.x,w.pos.z,C.rad(w)+.15))n++;return n};
 return{id:'laser',name:'MAZEL TOV LASER',label:'LASER',cd:22,
  text:'Three hits in a line. Festive.',
  art:'<svg viewBox="0 0 48 48"><g stroke="#14101e" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path fill="#ffd83a" d="m12 27 27-21 4 5-26 22Z"/><path d="m16 29 25-20.500" stroke="#fff" stroke-width="2.200"/><rect x="3" y="24" width="17" height="19" rx="4" fill="#2a2834" transform="rotate(-38 11.500 33.500)"/><path fill="#58b4ff" d="m27 31 5-1 1 5-5 1Z"/><path fill="#ff7ac8" d="m38 23 5 1.500-1.500 5-5-1.500Z"/><path fill="#7ee787" d="m16 6 5-2 2 5-5 2Z"/></g></svg>',
  notes:['ADDED: lasers. The festive kind.','{key}. Three hits, one line, all of them.','KNOWN ISSUE: you will find paper for years.'],/* ours */
  good:()=>hit()>0,act:f=>beam(f)}}
