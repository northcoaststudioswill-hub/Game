/* SELFIE FLASH. He turns his back on whoever wants to kill him, holds the phone out, winks, and takes a picture of everybody.
   Whoever is within 9 m and looks at him is blind for 1.6 s: its wind-up breaks, nearly half its balance goes. Who looks away, or sleeps, sees nothing.
   Out of a fight it is a lamp: 6 s of light that goes with him. */
import {pose} from './tricks-pose.js';import {createPhoto} from './tricks-photo.js';import {elbow,H} from '../actors/chars-poses.js';import {NX,NY,NZ,CX,CY,SX,HZ} from '../actors/chars-rig.js';
export const FLASH={r:9,wide:75*Math.PI/180,blind:1.6,poise:.45,up:.2,keep:.42,lamp:6};
/* left arm out with the phone, right hand two fingers beside the cheek, head to one side */
pose('snap',(P,c,t)=>{P[HZ]+=.05;P[SX]-=.05;P[CX]-=.05;P[CY]+=.16;P[NY]+=.12;P[NX]-=.03;P[NZ]-=.2;H(c,0,0,.26,c.sy+.21,c.F+.3,-.35,-.2,.1);elbow(c,0,.9,-.7,0);H(c,1,0,-(c.ax+.03),c.sy+.2,c.F+.13,-1.45,.12,-1.35);elbow(c,1,-.9,-1,-.2);c.fingers=2});
export function createFlash(K){const {G,P,C}=K,at=new K.THREE.Vector3();photo=K.photo=createPhoto(K);let lamp=null,lampT=0,shown=0;
 const looks=w=>K.far(w)<FLASH.r&&!(w.down>0)&&w.state!=='sleep'&&K.toMe(w)<=FLASH.wide;
 function*snap(f){const yaw=P.yaw;let t=0,done=false;/* he looks into the camera: that is where the phone is, and where you are */const turn=()=>K.face(P.camYaw+.18);
  let ph;try{ph=K.phone(1,{x:.3,y:1.4,z:.5,rx:.1,ry:Math.PI+.28,rz:-.12,s:1.5});K.snd('pick',{vol:.35,rate:1.5});
   while(t<FLASH.up+FLASH.keep){t+=yield 0;K.pose('snap');turn();if(P.model.playing==='snap')K.grip(ph,'L',.01,.13,.035);if(t>.08)K.wink();if(!done&&t>=FLASH.up){done=true;burst(f)}}}finally{K.phone(0);if(P.model.playing==='snap')P.model.play(null);if(!P.vel.x&&!P.vel.z)P.yaw=yaw}}
 function burst(f){let near=null,nd=99;for(const w of f?K.foes():[])if(!w.drone&&K.far(w)<nd-(looks(w)?0:4)){nd=K.far(w);near=w}photo.take(near,K.phone(1,null));K.lens(at,0,-.05);K.snd('selfie');/* no shaking in the settings: no full white either */K.fx('flash','#ffffff',.36,[0,false].includes((G.save.d.set||{}).shake)?.4:.86);K.fx('burst','star',C.v(at.x,at.y,at.z),{color:'#ffffff',n:10,size:1.1});K.fx('ring',C.v(P.pos.x,P.pos.y+.12,P.pos.z),{color:'#ffffff',r:FLASH.r,t:.42});K.fx('hitstop',.05);
  if(!f){light();K.tell('flash',0);return}
  let n=0;for(const w of K.foes()){if(K.far(w)>FLASH.r)continue;if(!looks(w)){if(!(w.down>0)&&w.state!=='sleep'&&!w.drone)K.words(w.pos,K.top(w)+.7,'LOOKED AWAY','#aab4c4',.8);continue}
   n++;if(K.boss(w)){K.hold(w);K.words(w.pos,K.top(w)*.75,'BLINKS','#ffffff');continue}
   if(w.drone){C.cancel(w);w.t=Math.max(w.t||0,0)+FLASH.blind;K.fx('burst','spark',C.v(w.pos.x,w.pos.y+1.9,w.pos.z),{color:'#ffffff',n:8});continue}
   blind(w)}
  K.tell('flash',n)}
 function blind(w){const open=w.stagger>0;C.stun(w,FLASH.blind);w.dizzy=0;w.model.flash&&w.model.flash('#ffffff');K.fx('burst','star',C.v(w.pos.x,w.pos.y+K.top(w)*.9,w.pos.z),{color:'#ffffff',n:9,size:.8});if(!open){C.anim(w,'hurt');C.rattle(w,FLASH.poise)}if(!(w.stagger>0))K.words(w.pos,K.top(w)+1.15,'BLIND!','#ffffff')}
 function light(){off();if(!(G.sky&&G.sky.glows))return;lampT=FLASH.lamp;lamp=G.sky.glows.add(()=>P.pos,{color:'#f4f8ff',r:13,k:.02,y:2.3,flicker:0});shown=0}
 function off(){if(lamp){lamp();lamp=null}lampT=0}
 return{id:'flash',name:'SELFIE FLASH',label:'FLASH',cd:14,inside:1,
  text:'Blinds whoever looks at you.',
  art:'<svg viewBox="0 0 48 48"><g stroke="#14101e" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><rect x="14" y="5" width="20" height="38" rx="4.500" fill="#2a2834" transform="rotate(8 24 24)"/><path d="m13.500 33 20-9.500 1 5-20 9.500Z" fill="#d8cba4" stroke-width="1.600"/><path d="M27 1.500 30 9l7.500-3-3 7.500 7.500 3-7.500 3 3 7.500-7.500-3-3 7.500-3-7.500-7.500 3 3-7.500-7.500-3 7.500-3-3-7.500 7.500 3Z" fill="#fff" transform="translate(3.500 -.500) scale(.92)"/></g></svg>',
  notes:['ADDED: the phone does something.','{key} in a fight. They have to look at you.','KNOWN ISSUE: your good side.'],/* ours */
  good(){let n=0;for(const w of K.foes())if(looks(w)&&!(w.stagger>0))n++;return n>0},
  act:f=>snap(f),
  tick(dt){photo.tick(dt);if(!lamp)return;lampT-=dt;if(lampT<=0||P.bonded){off();return}const k=.52*Math.min(1,lampT/1.2)*Math.min(1,(FLASH.lamp-lampT)/.12);if(Math.abs(k-shown)>.01)lamp.set({k:shown=k})},
  reset(){off();photo.off()}}}
