/* Who is in the cottage besides Will: Louie and the buddy come along by themselves (inside.js), sprouts too. ERIN at night (in bed), in rain, and once after every new thing. MARCUS, uninvited.
   list who is in · has(id) · enter() · leave() · update(dt) inside · after(dt) every frame, also outside: whoever was in comes out by the door once Will is out · react(k)
   People are lent from G.life with claim(id,'house') and go back with release. King Bibi and Bottie never come in. */
import {SAY} from './cottage-things.js';
const BY='house';
export function createGuests(G,C,{say,bagOf}){
 const L=[],S=()=>C.S(),npc=id=>G.town&&G.town.npcs[id],P=()=>G.player;let t=0,quiet=0,firstT=0,scene=false,marcus=0,due=[],back=[],mState='',mT=0,erinT=0,visit=0;
 const R=()=>C.room,at=(x,z,yaw,o={})=>[R().x+x,R().z+z,yaw,o];
 const has=id=>L.includes(id);
 function take(id,spot,o={}){if(has(id))return true;const n=npc(id);if(!n||n.none||!G.life||!G.life.claim(id,BY))return false;if(!G.life.put(id,spot,o)){G.life.release(id,BY);return false}L.push(id);const b=back.indexOf(id);if(b>=0)back.splice(b,1);return true}
 function free(id){const i=L.indexOf(id);if(i<0)return;L.splice(i,1);const n=npc(id);if(n)n.turn=null;back.push(id)}
 /* a place on the floor nobody stands on: tried in this order, each away from Will and from the furniture */
 function spot(list){const p=P().pos;for(const[x,z]of list){const X=R().x+x,Z=R().z+z;if(Math.hypot(X-p.x,Z-p.z)<.9)continue;if(C.things.some(e=>!e.t.flat&&Math.abs(x-e.x)<e.w/2+.25&&Math.abs(z-e.z)<e.d/2+.25))continue;return[x,z]}return[0,-1]}
 const face=(x,z)=>{const p=P().pos;return Math.atan2(p.x-R().x-x,p.z-R().z-z)};
 const bedOf=()=>C.things.find(e=>e.k==='bed')||C.things.find(e=>e.k==='mattress');
 const night=()=>G.sky.hour>=22.5||G.sky.hour<6;
 function enter(){t=0;quiet=2.5;scene=false;due=[];mState='';visit=S().vis.n;const c=S();
  if(!c.first){firstT=.35;return}
  if(!seatErin()&&due.length===0)wish()}
 /* she is home anyway: at night in bed, in rain at the window */
 function seatErin(){const w=G.life&&G.life.where('ERIN');if(!w)return false;if(night()){const e=bedOf();if(!e)return false;const s=e.k==='bed'?.5:.2,c=Math.cos(e.yaw),n=Math.sin(e.yaw),x=.42;if(!take('ERIN',at(e.x+x*c,e.z-x*n,e.yaw-Math.PI/2,{h:s,set:1}),{act:'sleep'}))return false;return true}
  if((G.sky.wet||0)>.35){const[x,z]=spot([[-1.9,-2.2],[-.6,-1.8],[.6,-1.2]]);return take('ERIN',at(x,z,Math.PI),{act:'sip',item:'mug'})}return false}
 /* she has seen something new: she is standing there when you come in, one line, once for each thing */
 function wish(){const c=S(),k=Object.keys(SAY.new).find(k=>!c.said['new'+k]&&C.has(k)&&(k!=='frame'||C.count('frame')>1));if(!k||night())return;const e=C.things.find(e=>e.k===k),[x,z]=spot([[e?e.x*.5:0,e?e.z*.4:-.6],[0,-.8],[-1,.3],[1,.4]]);if(take('ERIN',at(x,z,e?Math.atan2(e.x-x,e.z-z):0)))due.push([2,'ERIN',SAY.new[k],()=>{c.said['new'+k]=1}],...(SAY.newWill[k]?[[2.2,'WILL',SAY.newWill[k]]]:[]))}
 /* the first time in, once: six seconds, he keeps the stick */
 function first(){const c=S(),[x,z]=spot([[.4,-.5],[-.9,-.4],[1.1,.5],[.3,-1.3]]);if(!take('ERIN',at(x,z,face(x,z))))return false;scene=true;const n=npc('ERIN'),turn=()=>{n.turn={x:P().pos.x,z:P().pos.z}};turn();
  G.voice.play(SAY.first.map(([w,s],i)=>[w,s,{act:i===2?'offer':undefined}]),{far:30,need:()=>C.in?true:'cut'}).then(r=>{scene=false;if(!C.in)return;c.first=1;c.own.frame=(c.own.frame||0)+1;G.audio.play('pick',{pos:P().pos});G.save.write();const go=()=>{if(C.in&&!C.placing&&G.mode==='play'&&C.spare('frame'))C.place('frame',SAY.frame)};if(G.mode==='play')go()},()=>{scene=false});return true}
 /* ---- Marcus. He does not knock ---- */
 function mayMarcus(){const c=S(),w=G.life&&G.life.where('MARCUS');if(!w||w.in||!c.first||night()||c.vis.day===G.sky.day||G.sky.hour<8||Math.hypot(w.x,w.z+40)>75)return false;return !c.marcus?visit>=2:visit%3===0}
 function marcusIn(){const c=S(),n=npc('MARCUS');if(!take('MARCUS',at(0,2.55,Math.PI)))return false;c.vis.day=G.sky.day;G.audio.play('door',{pos:n.pos});G.things&&G.things.door&&G.things.door('cottage',0);mState='walk';mT=0;
  const co=C.things.find(e=>e.k==='couch'),th=C.things.find(e=>e.k==='throne'),busy=co&&Math.hypot(P().pos.x-R().x-co.x,P().pos.z-R().z-co.z)<1.2;
  let to,then;if(co&&!busy){const c1=Math.cos(co.yaw),s1=Math.sin(co.yaw),fx=co.x+s1*.95,fz=co.z+c1*.95;to=[at(fx,fz).slice(0,2)];then=()=>{G.life.put('MARCUS',at(co.x+s1*.34,co.z+c1*.34,co.yaw,{h:.46,set:1}),{act:'',item:'mug'/* not Erin's watering can, through the seat */})}}else{const[x,z]=spot([[-.2,.2],[1.2,.8],[-1,-.6],[.2,-1.2]]);to=[at(x,z).slice(0,2)]}
  G.life.send('MARCUS',to,{speed:2,face:P().pos}).then(ok=>{if(!C.in||!has('MARCUS'))return;if(then)then();mState='talk';mT=0;
   if(!c.marcus){n.turn={x:P().pos.x,z:P().pos.z};G.voice.play(SAY.marcusFirst.map(([w,s])=>[w,s,{wait:.2}]),{far:30,need:()=>C.in&&has('MARCUS')?true:'cut'}).then(()=>{if(!c.marcus){c.marcus=1;G.save.write();if(C.in)G.ui.slip&&G.ui.slip({kind:'news',title:'THE COUCH',text:'You can build it now.',icon:'hammer'})}});return}
   const b=co&&!busy?bagOf('mCouch',SAY.marcusCouch):th&&Math.random()<.4?SAY.marcusThrone[0]:bagOf('marcus',SAY.marcus);due.push([.3,'MARCUS',b[0]])});return true}
 function marcusTick(dt){if(!has('MARCUS'))return;mT+=dt;const n=npc('MARCUS');if(mState==='talk'&&mT>38){mState='out';if(n.L)n.L.act='';G.life.send('MARCUS',[at(0,1.9).slice(0,2),at(0,2.75).slice(0,2)],{speed:1.8}).then(()=>{if(has('MARCUS')){G.audio.play('door',{pos:n.pos});free('MARCUS');home('MARCUS',true)}});say('MARCUS',"Later, bro.",{t:2})}}
 function update(dt){t+=dt;lost();const c=S();if(firstT>0&&(firstT-=dt)<=0){if(!first())firstT=1.2}
  if(has('ERIN')&&!scene){const n=npc('ERIN');if(!n.asleep&&!n.sit)n.turn={x:P().pos.x,z:P().pos.z}}
  if(due.length&&!scene&&(due[0][0]-=dt)<=0){const q=due[0];if(say(q[1],q[2],{t:2.8})){due.shift();q[3]&&q[3]()}else q[0]=.6}
  else if(has('ERIN')&&!scene&&!due.length&&G.sky.wet>.35&&(quiet-=dt)<0){quiet=22;say('ERIN',bagOf('erin',SAY.erin),{t:3})}
  if(t>25&&!has('MARCUS')&&mState===''&&!scene&&!C.placing&&G.mode==='play'&&!(G.voice&&G.voice.busy)){mState='no';if(mayMarcus()&&!marcusIn())mState=''}marcusTick(dt);scootTick(dt)}
 /* once an evening Louie drags his arse across the whole rug, looking you in the eye */
 let sc=null;const scootTick=dt=>{const l=G.town&&G.town.louie,c=S(),h=G.sky.hour;if(!sc){if(h<18||h>22||c.scoot===G.sky.day||scene||!l||!l.model||t<6||G.mode!=='play'||!G.save.d.party.length)return;const e=C.things.find(e=>e.k==='rug');if(!e)return;const y=e.r%2,a=(y?e.d:e.w)/2-.35,p=q=>y?[R().x+e.x,R().z+e.z+q*a]:[R().x+e.x+q*a,R().z+e.z];c.scoot=G.sky.day;sc={a:p(-1),b:p(1),k:-1,w:0};l.go(sc.a[0],sc.a[1],{act:'sit',t:12,run:2.6});return}
  if(sc.k<0){if(Math.hypot(l.pos.x-sc.a[0],l.pos.z-sc.a[1])<.45){sc.k=0;l.sit(5.4)}else if((sc.w+=dt)>7)sc=null;return}sc.k+=dt/4.6;const u=Math.min(1,sc.k),j=u+Math.sin(u*28)*.012;l.pos.x=sc.a[0]+(sc.b[0]-sc.a[0])*j;l.pos.z=sc.a[1]+(sc.b[1]-sc.a[1])*j;if((sc.w+=dt)>.5){sc.w=0;G.audio.play('cut',{pos:l.pos,vol:.35,rate:.6});G.fx.burst('dust',l.pos,{n:3,size:.4})}if(sc.k>=1){sc=null;l.model.play('cheer')}};
 const late=()=>{if(!sc||sc.k<0)return;const l=G.town.louie,p=P().pos;l.model.root.rotation.y=Math.atan2(p.x-l.pos.x,p.z-l.pos.z)};
 function react(k){if(has('ERIN')&&k==='throne'&&!npc('ERIN').asleep)say('ERIN',"I'm RIGHT here.",{t:2.4})}
 /* out by the door, a step to the side, and back to their day */
 function home(id,now){const i=back.indexOf(id);if(i>=0)back.splice(i,1);const r=G.home.list.find(r=>r.b.k==='cottage');if(!r){G.life.release(id,BY);return}const a=r.b.yaw||0,o=id==='ERIN'?-1.5:1.5,x=r.front.x+Math.cos(a)*o+Math.sin(a)*.4,z=r.front.z-Math.sin(a)*o+Math.cos(a)*.4;G.life.put(id,[x,z,a],{});G.life.release(id,BY)}
 function leave(){for(const id of L.slice())free(id);scene=false;sc=null;due=[];mState='';outT=.12;firstT=0}let outT=0;
 function after(dt){if(!back.length||G.inside.busy)return;if((outT-=dt)<=0)for(const id of back.slice()){const n=npc(id);if(n&&n.by===BY)home(id);else back.splice(back.indexOf(id),1)}}
 /* the hour jumped: life has put everybody where they belong in the morning. Whoever was in here is up and out */
 const lost=()=>{for(const id of L.slice()){const n=npc(id);if(!n||n.by!==BY)L.splice(L.indexOf(id),1)}};G.on('slept',()=>{for(const id of L.slice()){const n=npc(id);if(n&&n.by===BY)free(id)}L.length=0});
 const reset=()=>{L.length=0;back.length=0;due=[];scene=false;mState='';firstT=0};G.on('newgame',reset);G.on('loaded',reset);
 return{list:L,has,late,get scoot(){return sc},enter,leave,update,after,react,_take:take,_marcus:()=>{mState='no';return marcusIn()},get scene(){return scene}}}
