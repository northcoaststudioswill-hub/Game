/* A grown buddy bonds better than a small one. STEP: what each ability gains, in the words the player sees and the numbers player-bond.js uses.
   Grown means the species is something another grows into. The four Guardians are one of a kind and never count.
   bondStep(sp) -> {n,d} for a grown form, else null. createGrownBond(G,P,I,h) -> what the bigger abilities do in the world. */
import {THREE,clamp} from '../core/kit.js';import {EVO,GUARDIANS,sp} from '../core/data.js';
export const SMALL={turn:2.2,flaps:4,leaps:1,breach:0,ring:0,nose:0,lay:0,rest:0};
export const STEP={
 DASH:{n:'SHARP CHARGE',d:'Bursts thorns and brambles, and turns twice as sharply.',turn:4.4},
 SMASH:{n:'GREAT SMASH',d:'Ends in a ring that breaks everything close by.',ring:5},
 GLIDE:{n:'SEVEN FLAPS',d:'Flaps seven times before it must land.',flaps:7},
 SWIM:{n:'HIGH LEAP',d:'Leaps high out of the water. Hold JUMP.',breach:18.2},
 DIG:{n:'DEEP NOSE',d:'Underground it feels what is hidden close by.',nose:20},
 GLOW:{n:'KIND SHINE',d:'SHINE lays a little light on wild buddies too.',lay:12},
 CLIMB:{n:'TWO LEAPS',d:'Leaps twice, and rests on a cliff without tiring the bond.',leaps:2,rest:1}};
const KEEP=new Set(GUARDIANS.map(g=>g.sp)),FORMS=new Set(Object.values(EVO).filter(id=>!KEEP.has(id)));
export const isGrown=id=>FORMS.has(id);
export function bondStep(id){const s=id&&typeof id==='object'?id:sp(id);if(!s||!isGrown(s.id||s.sp))return null;const k=STEP[(s.bond||(sp(s.sp)||{}).bond)];return k?{n:k.n,d:k.d}:null}
/* the numbers for one species: the small ones, with its step laid over them if it is grown */
const cache={};export const powers=id=>cache[id]||(cache[id]=Object.assign({grown:isGrown(id)},SMALL,isGrown(id)?STEP[sp(id).bond]:null));
/* Some bodies walk like nobody else. Laid over KIND (player-bond.js): walk, run, jump in metres a second.
   step: metres between two footfalls you can hear, thud how loud, quake how much the ground minds · horn: what a charge says first · roll: dust and grit while it is a wheel ·
   waltz: it goes in three-four time, and so do you: a long step and two short ones · hic: seconds between hiccups · puff: it leaks a little on the way */
export const FORM={HONKOLITH:{walk:2.5,run:5.7,jump:7.2,step:1.75,thud:.75,quake:.13,horn:'honk'},NUTSACKER:{walk:3,run:6.7,step:1.5,thud:.35},DUNKLUMP:{walk:2.7,run:6.1,jump:7.4,step:1.6,thud:.6,quake:.09},CODPIECE:{walk:2.7,run:6.1,step:.8,thud:.2},
 TOADHOLE:{walk:2.1,run:9.4,jump:7.2,roll:1},ABYSMAL:{walk:1.9,run:8.6,jump:7,roll:1.8,step:3.2,thud:.5,quake:.08},OOMPAPAW:{walk:3.2,run:7.4,waltz:1},NEIGHSAYER:{walk:4.4,run:13.6,step:2.6,thud:.3},RIVETROUT:{walk:3,run:11.6,step:1.7,thud:.4},
 FLAMINGONE:{walk:3.4,run:13.4},PECKLET:{run:7.9},PECKERHEAD:{walk:3.9,run:8.8},LUCKNUT:{run:7.9,jump:10},DAMNIT:{run:8.4,step:2,thud:.3},HAGWASH:{walk:3,run:6.7},NICKELKID:{run:8,jump:10,hic:6},HICCENTAUR:{run:8.6,step:2,thud:.35,hic:5},
 SOURPUFF:{walk:3,run:8.2},OHFER:{run:8.4},BLIMPLE:{walk:2.9,run:6.4,jump:11.4,puff:1},ZEPPELOAF:{walk:2.5,run:5.7,jump:11,puff:2},RETCHLING:{walk:2.9,run:6.9},RETCHARD:{walk:3,run:7.2}};
export const BAR=1.45; /* seconds of one OOM pa pa */
export function createGrownBond(G,P,I,{fx,snd,hitAround}){const v=new THREE.Vector3(),g0=new THREE.Vector3();
 const gateOf=r=>G.sprouts&&G.sprouts.gateNear?G.sprouts.gateNear(P.pos,r):null;
 /* thorns take LEAF, brambles take EMBER, rocks take PEB: the body does what the right sprout would */
 const TYPE={thorn:4,bramble:0,boulder:1};
 const open=g=>{for(let i=0;i<8&&g.alive;i++)if(!G.sprouts.hitGate(g,{type:TYPE[g.kind],stage:2}))break;return!g.alive};
 const near=(p,r2)=>{const x=p.x-P.pos.x,z=p.z-P.pos.z;return x*x+z*z<r2};
 let pulseT=0,seekT=0,close=0,gone=0,beatT=0,beatN=0,hicT=0,puffT=0;const R={
  /* once a frame while you are it, on your own feet. spec: this body's own copy of the numbers, f: its FORM */
  gait(dt,spec,f,quiet){const v0=Math.hypot(P.vel.x,P.vel.z),on=P.grounded&&!P.swimming&&!quiet&&v0>.6;
   if(f.waltz){beatT+=dt;if(!on)beatT=beatN=0;const u=(beatT/BAR)%1,k=u<.34?1.34-.5*u:.84+.12*Math.sin((u-.34)*19);spec.walk=f.walk*k;spec.run=f.run*k;const n=Math.floor(beatT/BAR*3);if(on&&n!==beatN){beatN=n;const one=n%3===0;snd(one?'thud':'plink',{pos:P.pos,vol:one?.5:.22,rate:one?1.1:.8});if(one){v.copy(P.pos);v.y+=P.bodyHeight;fx('burst','note',v,{n:2,color:'#ffe0a0'})}}}
   if(!on){gone=0;return}
   if(f.step&&(gone+=v0*dt)>f.step*(v0>5?1.35:1)){gone=0;if(f.thud)snd('thud',{pos:P.pos,vol:f.thud*(.55+.06*v0),rate:f.quake?.85:1.15});fx('burst','dust',P.pos,{n:f.quake?6:3,size:f.quake?1:.7});if(f.quake)fx('shake',f.quake)}
   if(f.roll&&v0>5.5&&(puffT-=dt)<=0){puffT=.09;fx('burst','dust',P.pos,{n:2,size:.8*f.roll,color:'#8a8c98'});if(Math.random()<.22){fx('burst','rock',P.pos,{n:2,size:.5});snd('step_stone',{pos:P.pos,vol:.8})}}
   if(f.puff&&(puffT-=dt)<=0){puffT=.7;v.copy(P.pos);v.y+=P.bodyHeight*.6;fx('burst','puff',v,{n:f.puff,size:.45})}
   if(f.hic&&(hicT-=dt)<=0){hicT=f.hic*(.7+Math.random()*.7);v.copy(P.pos);v.y+=P.bodyHeight+.4;fx('number',v,'HIC','#c8f0ff');snd('burp',{pos:P.pos,vol:.35,rate:1.7})}},
  /* DASH: straight through what grows over a patch */
  burst(){const g=gateOf(P.radius+.9);if(!g||g.kind!=='thorn'&&g.kind!=='bramble')return false;return open(g)},
  /* SMASH: the last step of the charge */
  ring(r){let n=0;const N=G.flora.nodes||[],r2=r*r;for(let i=0;i<N.length;i++){const o=N[i];if(o.alive===false||o.hidden||!o.pos)continue;if(near(o.pos,o.big?(r+o.r)*(r+o.r):r2)&&Math.abs(o.pos.y-P.pos.y)<5){if(G.gather.smash(o,P.bonded.sp)||!o.big)n++}}
   for(let i=0;i<4;i++){const g=gateOf(Math.max(.1,r-1.75));if(!g||TYPE[g.kind]===undefined||!open(g))break;n++}
   hitAround(r,40);fx('ring',P.pos,{color:'#ffe0a0',r,t:.5});fx('burst','dust',P.pos,{n:26,size:1.7});fx('shake',.55);snd('boom',{pos:P.pos,vol:.7});return n},
  /* GLOW: a little light on everyone near, and never the last of it */
  lay(r){let n=0;const W=G.wild,L=W&&W.list||[];for(let i=0;i<L.length;i++){const w=L[i];if(!w.pos||w.gone||w.guardian||w.minion||w.boss||w.onShine||w.state==='calm'||!(w.hp>0)||!near(w.pos,r*r))continue;
    const need=W.need?W.need(w.lv):6+w.lv*.9,room=(.88-(w.light||0))*need/3.4,k=Math.min(.8,room);if(k<.05)continue;W.shine(w,k,{unseen:false,by:'bond'});v.copy(P.pos);v.y+=P.bodyHeight;g0.copy(w.pos);g0.y+=.7;fx('beam',v.clone(),g0.clone(),{color:'#ffe9a8',t:.4,w:.07});n++}return n},
  /* DIG: 0 nothing, 1 right on top of it. Looks three times a second, beats faster the closer it is */
  smell(dt,range){if((seekT-=dt)<=0){seekT=.33;let b=range;const see=p=>{if(!p)return;const d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);if(d<b)b=d};
     const S=G.world.secrets;if(S)for(let i=0;i<S.length;i++)if(!S[i].found)see(S[i].pos);
     const Q=G.sprouts&&G.sprouts.gates;if(Q)for(let i=0;i<Q.length;i++)if(Q[i].taken<Q[i].n)see(Q[i].pos);
     const F=G.finds;if(F){if(F.marks)for(let i=0;i<F.marks.length;i++)see(F.marks[i]);if(F.near)try{see(F.near(P.pos,range))}catch(e){}}
     close=b<range?1-b/range:0;R.scent=close}
   if(!close){pulseT=Math.min(pulseT,.2);return 0}
   if((pulseT-=dt)<=0){pulseT=1.15-.9*close;fx('ring',P.pos,{color:close>.75?'#fff2b0':'#ffc870',r:1.3+2.2*close,t:.5});if(close>.45){v.copy(P.pos);v.y+=.4;fx('burst','light',v,{n:Math.round(2+7*close),size:.5+.4*close})}snd('beat',{pos:P.pos,vol:.35+.5*close,rate:.8+.7*close});G.input.rumble(.15+.45*close,.05)}
   return close},
  quiet(){beatT=beatN=gone=0;hicT=3;pulseT=seekT=0;close=R.scent=0},scent:0};
 return R}
