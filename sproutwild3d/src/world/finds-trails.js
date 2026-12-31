/* LIGHT TRAILS: lines of eight lights, each made for one bond ability. Pale until you are a buddy that can follow; then touch them in order.
   Standing still for a while only lets the lights drift back. Each trail pays once. Drawing is done by the one shared mesh in finds.js. */
import {sp as spOf,TYPES} from '../core/data.js';import {CRAG} from './finds-crag.js';
export const BONDS=['DASH','SWIM','CLIMB','GLIDE','SMASH','DIG','GLOW'];
export const TINT={DASH:'#ffb52e',SWIM:'#35b0ff',CLIMB:'#7ae04a',GLIDE:'#b497ff',SMASH:'#ff7a3c',DIG:'#f0a848',GLOW:'#ff9fe6'};
/* p: x, z and, for lights that do not stand on the ground, their own height (a: above the water line, y: metres above sea) */
const up=(n,r,a0,da)=>{const L=[];for(let i=0;i<n;i++){const q=a0+da*i;L.push([CRAG.x+Math.sin(q)*r[i],CRAG.z+Math.cos(q)*r[i]])}return L};
const PLAN=[
 {id:'dash',bond:'DASH',p:[[-13.5,102],[-2.5,111.9],[9.5,129.2],[22.8,141],[42.2,143.9],[60.5,148.5],[76.7,153.9],[95.1,163.6]]},
 {id:'pond',bond:'SWIM',level:7.6,p:[[42,98,.25],[47.5,85.5,.25],[58.5,81,-1.9],[70.5,85,-1.9],[74,96.5,.25],[68,108.5,-1.9],[54,108,-2],[61,94,.35]]},
 {id:'crag',bond:'CLIMB',p:up(8,[12.8,10,9.2,8.4,7.4,6.2,4.9,.4],.95,1.16)},
 {id:'wood',bond:'DIG',p:[[-20.2,214.3],[-25.7,228.7],[-33.2,241.2],[-38,252.8],[-46.1,264.5],[-53.7,276.7],[-58,288.7],[-60.4,303.4]]},
 {id:'root',bond:'DIG',p:[[165.7,149.8],[161.6,162.8],[157.8,174.5],[151.9,188.9],[144.3,202.3],[138.9,216.5],[139.2,230.9],[144.3,242.3]]},
 {id:'rock',bond:'SMASH',p:[[203,-71],[213,-58.5],[220,-48.7],[226.7,-37.4],[233.3,-26.3],[242,-13.4],[254.8,-1.3],[268.5,8]]},
 {id:'sea',bond:'SWIM',level:0,p:[[-427.5,-29,.25],[-432.5,-33,.25],[-445,-36,-2.2],[-455,-24,-3],[-460,-8,-2.6],[-451,2,.25],[-441,4,-1.9],[-428.5,2,.35]]},
 {id:'gloom',bond:'GLOW',p:[[211.5,-243],[200.9,-247.8],[192.3,-256.3],[183.2,-265.8],[173.1,-275.2],[165.7,-285.7],[159.9,-298.2],[153.7,-310.3]]},
 {id:'peak',bond:'GLIDE',air:[78.7,77.3,75.9,74.5,73.1,71.7,70.3],p:[[-62,-263],[-62,-247],[-62,-231],[-65,-215.5],[-71,-201],[-78.5,-187],[-86,-173],[-93,-159]]}];
const NOTE=[0,2,4,5,7,9,11,12].map(n=>Math.pow(2,n/12)),NAP=6,HOME={x:0,z:105};
const HINT={DASH:'run fast',SWIM:'SWIM',CLIMB:'CLIMB',GLIDE:'GLIDE',SMASH:'SMASH rocks',DIG:'DIG',GLOW:'GLOW'};
export function createTrails(G,W,F){
 const L=[],own=F.own,done=t=>!!own().tr[t.id],say=(t,o)=>G.ui&&G.ui.toast&&G.ui.toast(t,o);let run=null,back=0,said=-99,ready=false,focus=null,seen='';
 for(const q of PLAN)L.push({id:q.id,bond:q.bond,n:0,rest:0,best:1e9,plan:q,region:'',pos:null,P:[]});
 /* stand every light on the real ground, half a metre or more from anything solid */
 function place(){ready=true;for(const t of L){const q=t.plan;t.P=q.p.map((c,i)=>{let[x,z]=c,y;if(q.level!==undefined)y=q.level+c[2];else{if(!(q.air&&i)&&W.free&&!W.free(x,z,.7))out:for(let r=.6;r<5;r+=.5)for(let a=0;a<6.28;a+=.52){const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(W.free(X,Z,.75)&&W.waterAt(X,Z)===null){x=X;z=Z;break out}}
    y=q.air&&i?q.air[i-1]:W.heightAt(x,z)+(q.bond==='DIG'?.1:1.05)}const v=new G.THREE.Vector3(x,y,z);if(q.bond==='CLIMB'&&i&&i<7){/* off the rock face, along its own slope */const e=.9,H=W.heightAt,gx=(H(x+e,z)-H(x-e,z))/(2*e),gz=(H(x,z+e)-H(x,z-e))/(2*e),l=Math.hypot(gx,1,gz);v.set(x-gx/l*1.1,y-1.05+1.1/l,z-gz/l*1.1)}return v});t.pos=t.P[0];t.region=W.regionAt(t.pos.x,t.pos.z).id;t.goal={pos:t.P[0],bond:t.bond}}}
 const kind=()=>{const P=G.player;return P&&P.bonded?P.bondKind||spOf(P.bonded.sp).bond:null},awake=t=>kind()===t.bond;
 /* which look every light has now */
 function paint(){const k=kind();let i=0;for(const t of L){const c=TINT[t.bond],fin=done(t),on=k===t.bond,hid=t.bond==='GLOW'&&!on;for(let j=0;j<8;j++,i++){const p=t.P[j],gone=fin||j<t.n&&!t.drift||hid;
    F.put(i,p.x,p.y,p.z,c,gone?0:t.bond==='DIG'?1.5:t.bond==='GLIDE'&&j?1.75:1.3,on?j===t.n?2:1:0,j*.8,t.bond==='DIG'?1:0)}
   F.put(F.SIGN+i/8-1,t.P[0].x,t.P[0].y+(t.bond==='DIG'?2.5:t.bond==='SWIM'?2.1:1.75),t.P[0].z,c,fin||t.n?0:on?.95:.82,on?1:hid?.6:.45,i,5+BONDS.indexOf(t.bond));
   if(t.bond==='DIG')for(let j=0;j<8;j++)F.put(F.ORB+(t.id==='root'?8:0)+j,t.P[j].x,t.P[j].y,t.P[j].z,c,fin||j<t.n&&!t.drift?0:.62,on?j===t.n?2:1:0,j*1.3,3)}
  F.flush();lead()}
 /* the small motes that run ahead from one light to the next */
 function lead(){const t=run||focus;if(!t||!awake(t)||done(t))return F.motes(null);const a=t.P[Math.max(0,t.n-1)],b=t.P[Math.min(7,Math.max(1,t.n))];F.motes(a,b,TINT[t.bond],t.bond==='DIG'?.35:t.bond==='CLIMB'?1.5:0)}
 const centre=P=>P.pos.y+(P.bodyHeight||1)*.5;
 function touch(t,p){const P=G.player,dx=p.x-P.pos.x,dz=p.z-P.pos.z,k=t.bond,r=(k==='DASH'?2.5:k==='GLIDE'?3.4:k==='CLIMB'?1.7:2)+(P.radius||.4),d=dx*dx+dz*dz;if(d>r*r)return false;const dy=Math.abs(p.y-centre(P));
  if(k==='DIG'){if(!P.hidden){tip('These lights are under the soil. DIG.');return false}return dy<3}
  if(k==='SWIM'){if(dy<1.2)return true;if(p.y<centre(P)&&!P.diving)tip('This one is under the water. DIVE.');return false}return dy<(k==='GLIDE'?4.6:2.4)}
 const tip=s=>{if(G.time-said<9)return;said=G.time;say(s)};
 function step(t){const p=t.P[t.n],c=TINT[t.bond];if(run!==t){if(run)drop(run,true);run=t}t.drift=0;t.rest=0;t.best=1e9;F.snd('trail',{pos:p,rate:NOTE[t.n]});G.fx.burst&&G.fx.burst('light',p,{color:c,n:t.n===7?34:12,size:t.n===7?1.3:.8});t.n++;if(t.n>=8)win(t);else{G.fx.ring&&t.bond!=='GLIDE'&&G.fx.ring(p,{color:c,r:2.2,t:.4});t.goal.pos=t.P[t.n];paint()}}
 function win(t){const p=t.P[7],d=G.save.d,b=G.player.bonded,type=b?spOf(b.sp).t[0]:0,o=own();run=null;t.n=0;t.goal.pos=t.P[0];if(o.tr[t.id])return;o.tr[t.id]=1;d.flags.trail=1;F.snd('trail_end',{pos:p});
  if(G.fx.column)G.fx.column(p,{color:TINT[t.bond],h:14,t:1.1});else F.column(p,TINT[t.bond]);G.fx.flash&&G.fx.flash('#fff6d0',.35,.28);G.fx.burst&&G.fx.burst('star',p,{n:20,color:TINT[t.bond]});const m=G.player.bondModel;m&&m.play&&m.play('happy');
  /* a sprout in full flower, of the kind that led you here */
  const S=G.sprouts,a=/^[AEIOU]/.test(TYPES[type].n)?'An ':'A ';let text=a+TYPES[type].n+' sprout in full flower, and 15 petals';G.save.give('petal',15,true);if(S.count()<S.cap())(S.join||S.add)(type,2,p);else if(S.garden&&S.garden.plant&&S.garden.plant(type,280))text='15 petals. '+a+TYPES[type].n+' sprout in flower waits at Sunkeep';else{G.save.give('petal',10,true);text='25 petals. Your squad and soil are full'}
  say('Trail finished! '+text+'.',{icon:'sprout'});G.emit('trail',{id:t.id,bond:t.bond});F.dirty();paint()}
 function drop(t,now){if(run===t)run=null;if(!t.n)return;t.n0=t.n;t.n=0;t.goal.pos=t.P[0];t.drift=now?0:1;if(!now)back=1.1;paint()}
 /* lights you had touched float home from where you stopped */
 function drift(dt){back-=dt;let i=0;for(const t of L){if(t.drift){const k=Math.max(0,back/1.1),e=k*k,s=t.P[Math.min(7,t.n0)];for(let j=0;j<Math.min(8,t.n0);j++){const p=t.P[j],x=p.x+(s.x-p.x)*e,y=p.y+(s.y-p.y)*e+Math.sin(k*3.14)*1.5,z=p.z+(s.z-p.z)*e;F.move(i+j,x,y,z)}if(back<=0){t.drift=0}}i+=8}F.flush();if(back<=0)paint()}
 function slow(){const P=G.player,k=kind(),o=own();let b=null,bd=80;for(const t of L){if(done(t)||F.barred(t.pos))continue;const p=t.pos,d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);if(t.bond===k&&d<bd){bd=d;b=t}
   if(d<26&&!o.shown['t'+t.id]&&Math.abs(p.y-P.pos.y)<14){o.shown['t'+t.id]=1;F.dirty()}
   if(d<6.5&&k!==t.bond&&G.bond&&!G.bond.on){/* ours, and only till he can do something about it */if(!o.hint['p'+t.id]&&G.playing&&!G.battle.active){o.hint['p'+t.id]=1;say('A trail of light. Something could follow it.')}}
   else if(d<6.5&&k!==t.bond&&!o.hint[t.id]&&G.playing&&!(G.battle&&G.battle.active)){o.hint[t.id]=1;const l=G.party.lead,can=l&&spOf(l.sp).bond===t.bond;say(can?'BOND and follow the light.':'A trail of light. A buddy that can '+HINT[t.bond]+' could follow it.')}}
  if(b!==focus){focus=b;lead()}}
 return{list:L,PLAN,place,paint,done,awake,slow,get running(){return run},/* the light to touch next, while you are one who can and it is not far */
  get next(){const t=run||focus;return t&&!done(t)&&awake(t)&&Math.hypot(t.P[t.n].x-G.player.pos.x,t.P[t.n].z-G.player.pos.z)<32?t.P[t.n]:null},
  reset(){run=null;back=0;focus=null;seen='';for(const t of L){t.n=0;t.drift=0;if(t.goal)t.goal.pos=t.P[0]}if(ready)paint()},
  update(dt){if(!ready)return;if(back>0)drift(dt);const k=kind()||'';if(k!==seen){seen=k;slow();paint()}
   if(run){const t=run,P=G.player,p=t.P[t.n],d=Math.hypot(p.x-P.pos.x,p.y-centre(P),p.z-P.pos.z);if(k===t.bond&&d<t.best-.4){t.best=d;t.rest=0}else if((t.rest+=dt)>NAP){drop(t);return}if(k===t.bond&&touch(t,p))step(t);return}
   if(k)for(const t of L)if(t.bond===k&&!done(t)&&touch(t,t.P[0]))return step(t)},
  /* the nearest unfinished one your lead could do, if it is close to the Meadow. Not a goal of the story any more. Reused objects: nothing is made here */
  first(){if(!ready)return null;const b=G.player.bonded||G.party.lead;if(!b)return null;const k=spOf(b.sp).bond;let o=null,bd=215;for(const t of L){if(t.bond!==k||done(t)||F.barred(t.pos))continue;const d=Math.hypot(t.pos.x-HOME.x,t.pos.z-HOME.z);if(d<bd){bd=d;o=t}}return o?o.goal:null}}}
