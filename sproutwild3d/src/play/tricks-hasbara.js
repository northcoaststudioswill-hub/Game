/* HASBARA. The big one, once a fight, borrowed from the King. No noise and no bang: a warm light, a reasonable voice, and for 5 s they are sure that stopping was their own idea. They sit.
   A Guardian or Bottie is not talked into anything: its next blow only comes later.
   Out of a fight the sprouts agree with him: they line up and salute. */
import {pose} from './tricks-pose.js';import {elbow,H} from '../actors/chars-poses.js';import {NX,NZ,CX,CY} from '../actors/chars-rig.js';
export const HASBARA={r:14,t:5,up:.35,talk:1.1};
/* phone up high like a candle, the other hand explaining */
pose('preach',(P,c,t)=>{const e=Math.sin(t*5.2),f=Math.sin(t*3.1);P[CX]-=.07;P[NX]-=.06;P[NZ]+=.05*e;P[CY]+=.08*f;H(c,1,0,-(c.ax+.02),c.sy+.3,c.F+.16,-.4,.1,-.1);elbow(c,1,-.9,-.8,-.1);H(c,0,0,c.ax+.1+.05*f,c.sy-.16+.05*e,c.F+.24,-.5,-.5,1.35);elbow(c,0,1,-.8,-.2)});
/* what they say. All ours, none longer than a breath */
const SAY=['MY IDEA.','I WAS DONE.','FAIR POINT.','WE AGREE.','SO TRUE.','ALWAYS SAID SO.','LET\'S TALK.','I STARTED IT?'];
export function createHasbara(K){const {G,P,C}=K,sat=[],a=new K.THREE.Vector3();let row=null,say=0;
 function*talk(f){let t=0,done=false,ph,ring=0,n=0;const yaw0=f?K.aim():P.yaw;try{ph=K.phone(1,{x:-.3,y:1.5,z:.35,rx:.1,ry:0,s:1.45});K.words(P.pos,2.45,'HASBARA','#ffe9a8',1.2);K.snd('hasbara');
   while(t<HASBARA.up+HASBARA.talk){const dt=yield 0;t+=dt;ring-=dt;K.pose('preach');if(f)K.face(yaw0);if(P.model.playing==='preach')K.grip(ph,'R',0,.13,.02);
    if(ring<=0){ring=.3;K.fx('ring',C.v(P.pos.x,P.pos.y+.14,P.pos.z),{color:'#ffe9a8',r:f?HASBARA.r:6,t:1.1})}
    if(!done&&t>=HASBARA.up){done=true;K.lens(a,.08);K.fx('burst','light',a,{color:'#ffe9a8',n:16});if(!f){muster();n=0}else for(const w of K.foes()){if(K.far(w)>HASBARA.r)continue;n++;K.fx('column',C.v(w.pos.x,w.pos.y,w.pos.z),{color:'#ffe9a8',h:6,t:1.5,r:C.rad(w)+.5,k:.8});K.fx('swirl',w.pos,{color:'#ffe9a8',r:C.rad(w)+.35,h:K.top(w)+.4,t:1.1,w:.12});if(K.boss(w)){K.hold(w);K.words(w.pos,K.top(w)*.75,'NOT NOW.','#ffe9a8');continue}
       if(w.drone){C.cancel(w);w.t=Math.max(w.t||0,0)+HASBARA.t;continue}sit(w)}K.tell('hasbara',n)}}}finally{K.phone(0);if(P.model.playing==='preach')P.model.play(null)}}
 function sit(w){if(w.down>0)return;C.stun(w,HASBARA.t);w.dizzy=HASBARA.t+1;sat.push({w,t:HASBARA.t,s:.25+sat.length*.35,a:0,say:say++%SAY.length})}
 /* they sit it out: eyes half shut, very sure of themselves */
 function sitting(dt){for(let i=sat.length-1;i>=0;i--){const q=sat[i],w=q.w;q.t-=dt;if(q.t<=0||!C.ok(w)||!C.foes.includes(w)||w.stagger>0||w.down>0||!(w.stunT>0)){sat.splice(i,1);continue}if((q.a-=dt)<=0){q.a=2.6;C.anim(w,'sit')}if(q.s>0&&(q.s-=dt)<=0)K.words(w.pos,K.top(w)+.95,SAY[q.say],'#ffe9a8',.85)}}
 /* the sprouts: a line in front of him, big to small makes no sense with sprouts, so by colour */
 function muster(){const g=G.sprouts._&&G.sprouts._.games;if(g)for(const s of G.sprouts.list)if(s.state==='play')g.drop(s);const L=G.sprouts.list.filter(s=>(s.state==='follow'||s.state==='play')&&!s.ride&&!s.wet&&!s.item).sort((x,y)=>x.type-y.type).slice(0,10);if(!L.length)return;const y=P.yaw,sn=Math.sin(y),cs=Math.cos(y);row={t:4.4,L:L.map((s,i)=>{const o=(i-(L.length-1)/2)*.62;s.state='idle';s.t=4.6;return{s,x:P.pos.x+sn*1.9+cs*o,z:P.pos.z+cs*1.9-sn*o,h:0,c:i*.05}}),yaw:y+Math.PI};K.snd('whistle',{vol:.4})}
 function drill(dt){if(!row)return;row.t-=dt;const go=1-Math.exp(-7*dt),old=row.t+dt;for(const q of row.L){const s=q.s;if(s.state!=='idle'||s.gone)continue;const dx=q.x-s.pos.x,dz=q.z-s.pos.z,d=Math.hypot(dx,dz);if(d>.06){s.pos.x+=dx*go;s.pos.z+=dz*go;if(!s.air&&d>.35){s.vy=2;s.air=true}}s.yaw+=K.angDiff(s.yaw,row.yaw)*Math.min(1,dt*9)}
  for(const at of[3.3,1.7])if(old>at&&row.t<=at){K.snd('sprout_happy',{vol:.6});for(const q of row.L)if(q.s.state==='idle'){q.s.vy=2.7;q.s.air=true;q.s.model.play('cheer')}if(at<2)P.model.play('salute')}
  if(row.t<=0){for(const q of row.L)if(q.s.state==='idle')q.s.t=0;row=null}}
 return{id:'hasbara',name:'HASBARA',label:'HASBARA',cd:20,once:1,
  text:'They stop, and it was their idea. Once a fight.',
  art:'<svg viewBox="0 0 48 48"><g stroke="#14101e" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path fill="#ffe9a8" d="M10 24 45 6v36Z" opacity=".9"/><path fill="#ffd83a" d="M10 24 45 16v16Z"/><rect x="3" y="12" width="13" height="24" rx="3.500" fill="#2a2834"/><circle cx="34" cy="24" r="8" fill="#fff"/><path d="M30.500 23.500v-1M37.500 23.500v-1M30.500 27c2 2 5 2 7 0"/></g></svg>',
  notes:['ADDED: they stop, and it was their own idea.','{key}. Once a fight. Being right is exhausting.','BORROWED FROM: the King. He says you\'re welcome.'],/* ours */
  good(){let n=0;for(const w of K.foes())if(!K.boss(w)&&!w.drone&&!(w.down>0)&&!(w.stagger>0)&&K.far(w)<HASBARA.r)n++;return n>1||n>0&&P.hp<45},
  act:f=>talk(f),tick(dt,on){if(on){sitting(dt);drill(dt)}},reset(){sat.length=0;row=null}}}
