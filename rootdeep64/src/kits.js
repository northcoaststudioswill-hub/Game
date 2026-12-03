/* =====================================================================
   ROOTDEEP 64 — keeper kits
   Each of the four keepers plays a run their own way, on top of the
   shared attack / cast / dash / special / super:

   WILL    FLOW        Clean hits stack Flow (up to 5, +6% damage each).
                       Getting hit drops it. Clear a chamber untouched:
                       SHIPPED IT, +12 petals and you keep a stack.
   ERIN    THE GARDEN  She never goes down alone (a bud if she has none).
                       Her buds grow every chamber she clears: each
                       growth fires 12% faster; fully grown buds bloom
                       and mend her a little at every clear.
   LOUIE   ZOOMIES     His dashes bite whatever he runs through and stop
                       it for a beat. He fetches from almost twice as far,
                       and every 25 petals he brings in mends him.
   MARCUS  GRUDGE      Whatever hits him gets a grudge: he does 40% more
                       to it. Taking it down is PETTY: he mends 8 and his
                       super jumps 20.
   ===================================================================== */
'use strict';
const KIT={WILL:{n:'FLOW',d:'Clean hits stack Flow; a hit resets it'},ERIN:{n:'THE GARDEN',d:'Her buds grow every chamber'},
 LOUIE:{n:'ZOOMIES',d:'Dashes bite; fetches from far'},MARCUS:{n:'GRUDGE',d:'Pays back whoever hit him'}};
const PETTY=['PETTY.','I REMEMBER FACES.','SETTLED.','NOTED. HANDLED.','THAT WAS PERSONAL.','I WROTE YOUR NAME DOWN FIRST.'];
function kitInit(p){Object.assign(p,{flow:0,flowHits:0,chHurt:false,grudge:null,fetchN:0,bite:null,_dashing:false})}
/* a new run: Erin brings a bud of her own if the bank gave her none */
function kitRunStart(){for(const p of PL){kitInit(p);
 if(p.char==='ERIN'&&!RUN.buds.some(b=>b.own===p.ix)&&RUN.buds.length<6){const ty=[0,2,4][(Math.random()*3)|0];RUN.buds.push({type:ty,x:p.x,y:p.y,a:Math.random()*6,cd:0,z:0,own:p.ix,g:0,erinOwn:1})}}}
function kitChamber(){for(const p of PL){p.chHurt=false;p.grudge=null}}
/* damage dealt: Flow and Grudge */
function kitDmgMul(p,e,src){if(!p)return 1;let m=1;
 if(p.char==='WILL'&&p.flow)m*=1+.06*p.flow;
 if(p.char==='MARCUS'&&p.grudge===e&&src!=='bud')m*=1.4;
 return m}
function kitHit(p,e,src){if(!p||p.down)return;
 if(p.char==='WILL'&&(src==='atk'||src==='heavy'||src==='cast'||src==='special'||src==='sig')){p.flowHits=(p.flowHits||0)+1;
  if(p.flowHits>=4&&p.flow<5){p.flowHits=0;p.flow++;if(p.flow===5){ftext(p.x,p.y-30,'IN THE ZONE','#7fe8ff');snd(1320,.08,1760,'triangle',.05)}else snd(880+p.flow*90,.04,0,'triangle',.03)}}}
/* getting hit */
function kitHurt(p){p.chHurt=true;
 if(p.char==='WILL'&&p.flow>0){ftext(p.x,p.y-30,'FLOW LOST','#8a96b8');p.flow=0;p.flowHits=0}
 if(p.char==='MARCUS'){let e=RUN.hitE&&RUN.hitE.hp>0?RUN.hitE:null;
  if(!e){let bd=70;for(const o of RUN.enemies){const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd&&o.hp>0){bd=d;e=o}}}
  if(e&&p.grudge!==e){p.grudge=e;ftext(e.x,e.y-e.r-16,'GRUDGE','#ff7a6b')}}
 RUN.hitE=null}
/* a foe taken down by p */
function kitKill(e,p){if(!p)return;
 if(p.char==='MARCUS'&&p.grudge===e){p.grudge=null;const s=rdStats(p);p.hp=Math.min(s.maxHp,p.hp+8);meterGain(p,20);ftext(p.x,p.y-30,PETTY[(Math.random()*PETTY.length)|0],'#ff9a8a');snd(220,.08,440,'square',.05)}
 for(const q of PL)if(q.grudge===e)q.grudge=null}
/* a chamber cleared */
function kitClear(){for(const p of PL){if(p.down)continue;
 if(p.char==='WILL'&&!p.chHurt){RUN.petals+=12;if(p.flow<5)p.flow++;ftext(p.x,p.y-34,'SHIPPED IT  +12','#7fe8ff')}
 if(p.char==='WILL'&&p.chHurt&&p.flow>0)p.flow=Math.max(0,p.flow-1);
 if(p.char==='ERIN'){let grew=0,bloom=0;for(const b of RUN.buds){if(b.own!==p.ix)continue;if((b.g||0)<3){b.g=(b.g||0)+1;grew++}else bloom++}
  if(bloom)rdHeal(bloom,p);if(grew)ftext(p.x,p.y-34,grew>1?'THE BUDS GREW':'A BUD GREW','#a8f080');else if(bloom)ftext(p.x,p.y-34,'IN BLOOM  +'+bloom,'#a8f080')}}}
/* how fast a bud fires: Erin's grow */
function budCdMul(b){return 1-.12*(b.g||0)}
/* every frame, per keeper */
function kitTick(p,dt){if(p.flow===undefined)kitInit(p); /* dropped in mid-run */
 if(p.char==='LOUIE'){if(p.dashT>0){if(!p._dashing){p._dashing=true;p.bite=new Set()}
   for(const e of RUN.enemies.slice()){if(p.bite.has(e)||e.born>0||e.hp<=0)continue;const q=nearPt(e,p.x,p.y);if(Math.hypot(q[0]-p.x,q[1]-p.y)<q[2]+8){p.bite.add(e);
    if(e.kind!=='boss')e.root=Math.max(e.root,.35);hitEnemy(e,7*moveMul(p),'sig',0,0,p);ftext(e.x,e.y-e.r-12,'CHOMP','#f8c070');if(!RUN)return}}}
  else p._dashing=false}
 if(p.grudge&&(p.grudge.hp<=0||p.grudge.dead||!RUN.enemies.includes(p.grudge)))p.grudge=null}
/* a pickup comes home */
function kitPick(q,kind,val){if(!q||q.char!=='LOUIE'||kind!=='petal')return;q.fetchN=(q.fetchN||0)+val;
 if(q.fetchN>=25){q.fetchN-=25;rdHeal(2,q);ftext(q.x,q.y-24,'GOOD BOY +2','#f8c070')}}
const kitMag=()=>PL.some(p=>p.char==='LOUIE'&&!p.down)?1.8:1;
/* the line under a keeper's panel */
function kitHud(p){const c=p.char;
 if(c==='WILL'){let s='FLOW ';for(let i=0;i<5;i++)s+=i<p.flow?'■':'□';return[s,p.flow>=5?'#7fe8ff':'#9fc8e0']}
 if(c==='ERIN'){const B=RUN.buds.filter(b=>b.own===p.ix);if(!B.length)return['GARDEN: NO BUDS','#8d84a8'];return['GARDEN '+B.map(b=>['.','o','O','@'][b.g||0]).join(' '),'#a8f080']}
 if(c==='LOUIE')return['ZOOMIES · FETCH '+(p.fetchN||0)+'/25','#f8c070'];
 if(c==='MARCUS')return[p.grudge?'GRUDGE: '+(p.grudge.kind==='boss'?BOSSES[p.grudge.bossIx].s:(FOES[p.grudge.kind]&&FOES[p.grudge.kind].n||p.grudge.kind).toUpperCase()):'GRUDGE: NOBODY. YET.','#ff9a8a'];
 return null}
