/* ---------------- the Ranger's Whetstone (Rootdeep's Daedalus Hammer) ----------------
   A door that changes the weapon itself for the rest of the run. Two per run at most,
   three choices for the weapon you carry. Offered through the boon screen as kind 'whit'. */
const WHITS={
 blade:[
  {id:'reach', n:'LONG PETAL', d:'Slashes reach 40% farther and swing wider.',f:w=>{w.range*=1.4;w.arc*=1.25}},
  {id:'quick', n:'QUICKCUT',   d:'Attack 30% faster.',f:w=>{w.rate*=.7}},
  {id:'finish',n:'FULL BLOOM', d:'The third hit of the combo deals double damage.',f:w=>{w.dmg=w.dmg.map((d,i,a)=>i===a.length-1?d*2:d)}},
  {id:'wave',  n:'PETAL WAVE', d:'The third hit throws a petal wave through every foe in a line.',f:w=>{w.wave=1}}],
 maul:[
  {id:'quake', n:'AFTERSHOCK', d:'Every swing cracks the floor and hits all foes around you.',f:w=>{w.quake=1}},
  {id:'heft',  n:'HEARTWOOD',  d:'+50% damage. Swings a little slower.',f:w=>{w.dmg=w.dmg.map(d=>d*1.5);w.rate*=1.15}},
  {id:'brisk', n:'GREEN WOOD', d:'Swing 30% faster.',f:w=>{w.rate*=.7}},
  {id:'sweep', n:'TRUNK SWEEP',d:'Swings hit all the way around you.',f:w=>{w.arc=6.3;w.range+=4}}],
 bow:[
  {id:'triple',n:'TRIPLE NOCK', d:'Fire three thorns in a spread.',f:w=>{w.spread=3}},
  {id:'pierce',n:'BRIAR TIP',   d:'Thorns pass through every foe they hit.',f:w=>{w.pierce=1}},
  {id:'draw',  n:'QUICKDRAW',   d:'Fire 30% faster.',f:w=>{w.rate*=.7}},
  {id:'iron',  n:'IRONWOOD TIP',d:'+60% damage, and thorns fly faster.',f:w=>{w.dmg=w.dmg.map(d=>d*1.6);w.proj*=1.25}}],
 all:[
  {id:'grip',  n:'GRIP TAPE',   d:'Heavy attacks hit 80% harder.',f:w=>{w.heavyMul=(w.heavyMul||1)*1.8}},
  {id:'keen',  n:'WHETTED',     d:'+20% weapon damage on every hit.',f:w=>{w.dmg=w.dmg.map(d=>d*1.2)}}]};
const WHITG={n:'THE RANGER',t:'LEFT A WHETSTONE',c:'#8fb86a',l:'#d8f0b0'};
const WHITSAY=["Found your weapon in the dark. Fixed it. Don't thank me, just stop dropping it.",
 "A good edge is a promise. Pick one and keep it.","I sharpen. You swing. That's the whole partnership.",
 "Paths shift down here. A blade that fits your hand doesn't.","Left this on the stone for you. Mind the burrs.",
 "Two of these a trip, tops. The stone wears out faster than you do."];
function whitAll(wid){const no=aspOf(wid).no||[];return(WHITS[wid]||[]).concat(WHITS.all).filter(m=>!no.includes(m.id))}
function whitDef(id){for(const k in WHITS){const m=WHITS[k].find(x=>x.id===id);if(m)return m}return null}
let WPNC=null,WPNK='';
/* the weapon as it swings right now: the Armory's numbers, then every whetstone in order */
function wpn(){const b=WEAPONS[RD.weapon],ms=(RUN&&RUN.whit)||[],asp=aspOf();
 const key=RD.weapon+'/'+asp.id+':'+ms.join(',');if(key===WPNK&&WPNC)return WPNC;
 const w={...b,dmg:b.dmg.slice()};asp.f(w);for(const id of ms){const m=whitDef(id);if(m)m.f(w)}
 WPNK=key;WPNC=w;return w}
function whitOffer(){const own=RUN.whit||[],pool=whitAll(RD.weapon).filter(m=>!own.includes(m.id)),out=[];
 while(out.length<3&&pool.length)out.push(pool.splice((Math.random()*pool.length)|0,1)[0]);
 offerGod='WHIT';boonQuote=WHITSAY[(Math.random()*WHITSAY.length)|0];
 return out.map(m=>({kind:'whit',god:'WHIT',id:m.id,level:1,rar:1,rarN:aspOf().cost?aspOf().n:WEAPONS[RD.weapon].n}))}
function whitOpen(){return(RUN.whitN||0)<2&&whitAll(RD.weapon).some(m=>!(RUN.whit||[]).includes(m.id))}
function whitTake(b){RUN.whit=RUN.whit||[];RUN.whit.push(b.id);RUN.whitN=(RUN.whitN||0)+1;WPNK='';
 say2('WHETSTONE: '+whitDef(b.id).n,3);RD.stats.whits=(RD.stats.whits||0)+1}
/* the extra strikes some whetstones add to a swing */
function whitSwing(p,w,base,ax,ay){
 if(w.wave&&p.combo===w.dmg.length-1){RUN.projs.push({x:p.x+ax*10,y:p.y+ay*10,vx:ax*230,vy:ay*230,dmg:base*.6,kind:'wave',r:8,life:.55,pin:1,o:p,c:'#f8a0c8'});snd(980,.06,1600,'triangle',.04)}
 if(w.quake){RUN.rings=RUN.rings||[];RUN.rings.push({x:p.x,y:p.y,r:38,t:.3,c:'#c8a878'});RUN.shake=Math.max(RUN.shake||0,1.4);
  for(const e of RUN.enemies.slice()){const np=nearPt(e,p.x,p.y);if(Math.hypot(np[0]-p.x,np[1]-p.y)<38+np[2])hitEnemy(e,base*.4,'sig',0,0,p)}}}
function whitShoot(p,w,base,ax,ay){const n=w.spread||1,a0=Math.atan2(ay,ax);
 for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.22,dx=Math.cos(a),dy=Math.sin(a);
  RUN.projs.push({x:p.x+dx*8,y:p.y+dy*8,vx:dx*w.proj,vy:dy*w.proj,dmg:base*(n>1?.8:1),kind:'arrow',r:2,life:1.1,o:p,pin:w.pierce?1:0})}}
/* ---------------- weapon aspects (Hades' weapon forms) ----------------
   Each weapon has three forms; the first is free, the others cost keys at the Armory.
   The aspect is applied before any whetstone; 'no' lists whetstones it already covers. */
const ASPECTS={
 blade:[{id:'stem',n:'ASPECT OF THE STEM',d:'The Petal Blade as it grew. Balanced.',cost:0,f:w=>{}},
  {id:'bramble',n:'ASPECT OF THE BRAMBLE',d:'The third hit throws a petal wave through every foe. Hits deal 10% less.',cost:2,no:['wave'],f:w=>{w.wave=1;w.dmg=w.dmg.map(d=>d*.9)}},
  {id:'shade',n:'ASPECT OF NIGHTSHADE',d:'Cuts 35% faster and 10% shorter. Heavies hit 50% harder.',cost:3,f:w=>{w.rate*=.65;w.range*=.9;w.heavyMul=(w.heavyMul||1)*1.5}}],
 maul:[{id:'root',n:'ASPECT OF THE ROOT',d:'The Root Maul as it was pulled up. Heavy and honest.',cost:0,f:w=>{}},
  {id:'boulder',n:'ASPECT OF THE BOULDER',d:'Every swing cracks the floor around you. 10% slower.',cost:2,no:['quake'],f:w=>{w.quake=1;w.rate*=1.1}},
  {id:'sapling',n:'ASPECT OF THE SAPLING',d:'Swings 40% faster for 30% less, and hit all the way around.',cost:3,no:['sweep'],f:w=>{w.rate*=.6;w.dmg=w.dmg.map(d=>d*.7);w.arc=6.3}}],
 bow:[{id:'thorn',n:'ASPECT OF THE THORN',d:'The Thornbow as it was strung. Quick and true.',cost:0,f:w=>{}},
  {id:'hail',n:'ASPECT OF THE HAIL',d:'Every shot is a spread of three thorns, each 25% weaker.',cost:2,no:['triple'],f:w=>{w.spread=3;w.dmg=w.dmg.map(d=>d*.94)}},
  {id:'long',n:'ASPECT OF THE LONGSHOT',d:'Thorns pierce every foe and hit 30% harder. Fires 25% slower.',cost:3,no:['pierce'],f:w=>{w.pierce=1;w.dmg=w.dmg.map(d=>d*1.3);w.rate*=1.25}}]};
function aspOf(wid){wid=wid||RD.weapon;RD.aspect=RD.aspect||{};const own=RD.aspOwn||{},id=RD.aspect[wid];
 return ASPECTS[wid].find(a=>a.id===id&&(a.cost===0||own[wid+':'+a.id]))||ASPECTS[wid][0]}
/* the Armory's rows: each weapon, then (once owned) its aspects */
function armRows(){const out=[];for(const id of Object.keys(WEAPONS)){out.push({w:id});if((RD.weapons||[]).includes(id))for(const a of ASPECTS[id])out.push({w:id,a})}return out}
