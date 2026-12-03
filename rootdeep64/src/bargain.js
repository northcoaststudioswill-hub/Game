/* ---------------- the Root Below's Bargain (Rootdeep's Chaos gate) ----------------
   A cracked door that costs blood to enter. Inside, the Root Below offers three deals:
   a curse for the next three chambers, then a blessing for the rest of the run. */
const BCURSE=[
 {id:'brittle',n:'BRITTLE',d:'you take 35% more damage',f:s=>{s.armor-=.35}},
 {id:'mire',   n:'MIRE',   d:'you move 18% slower',f:s=>{s.speedMul*=.82}},
 {id:'dull',   n:'DULL',   d:'you deal 20% less damage',f:s=>{s.dmgMul*=.8}},
 {id:'thirst', n:'THIRST', d:'healing is halved',f:s=>{s.healMul*=.5}},
 {id:'swarm',  n:'SWARM',  d:'every chamber brings more foes',f:s=>{}},
 {id:'stiff',  n:'STIFF',  d:'you lose a dash charge',f:s=>{s.dashCharges=Math.max(1,s.dashCharges-1)}}];
const BBLESS=[
 {id:'might', n:'ROOTSTRENGTH',d:'attacks deal 30% more',f:s=>{s.atkMul*=1.3}},
 {id:'arcane',n:'DEEP SAP',    d:'casts deal 40% more',f:s=>{s.castMul*=1.4}},
 {id:'swift', n:'UNDERCURRENT',d:'move 15% faster',f:s=>{s.speedMul*=1.15}},
 {id:'crit',  n:'BLIND LUCK',  d:'+12% critical chance',f:s=>{s.crit+=.12}},
 {id:'life',  n:'OLD GROWTH',  d:'+30 max health',f:s=>{s.maxHp+=30}},
 {id:'bark',  n:'HEARTBARK',   d:'take 12% less damage',f:s=>{s.armor+=.12}},
 {id:'wind',  n:'TAILWIND',    d:'+1 dash charge',f:s=>{s.dashCharges+=1}}];
const BARGG={n:'THE ROOT BELOW',t:'OFFERS A BARGAIN',c:'#9058d8',l:'#d8b8ff'};
const BARGSAY=["You came down. Everything comes down. Let us trade.","Blood for the door. I keep the change.",
 "Three rooms of hurt. Then I give you something the gods would not.","The gods are leaves. I am what they grow from.",
 "Do not thank me. Nothing down here is a gift.","You bleed so sweetly into my floor. Pick one."];
const BARGN=3;
function bargOffer(){const cs=BCURSE.slice(),bs=BBLESS.slice(),out=[];
 for(let i=0;i<3;i++){const c=cs.splice((Math.random()*cs.length)|0,1)[0],b=bs.splice((Math.random()*bs.length)|0,1)[0];
  out.push({kind:'barg',god:'DEEP',id:c.id+'>'+b.id,level:1,rar:1,rarN:'BARGAIN'})}
 offerGod='DEEP';boonQuote=BARGSAY[(Math.random()*BARGSAY.length)|0];return out}
function bargParts(id){const[c,b]=id.split('>');return[BCURSE.find(x=>x.id===c),BBLESS.find(x=>x.id===b)]}
function bargName(b){const[c,bl]=bargParts(b.id);return c.n+' → '+bl.n}
function bargDesc(b){const[c,bl]=bargParts(b.id);return'For '+BARGN+' chambers, '+c.d+'. Then '+bl.d+' for the rest of the run.'}
function bargOpen(){return(RUN.bargN||0)<2}
/* the door takes its toll as you walk through */
function bargToll(){for(const p of alive()){const s=rdStats(p),t=Math.round(s.maxHp*.08);p.hp=Math.max(1,p.hp-t);ftext(p.x,p.y-16,'-'+t,'#d8b8ff')}
 burst(lead().x,lead().y,'#9058d8',14,40);snd(110,.3,55,'sawtooth',.08)}
function bargTake(b){RUN.bargs=RUN.bargs||[];RUN.bargs.push({id:b.id,left:BARGN+1});RUN.bargN=(RUN.bargN||0)+1;
 const[c]=bargParts(b.id);say2('CURSED: '+c.n+'  ·  '+BARGN+' CHAMBERS',3);RD.stats.bargains=(RD.stats.bargains||0)+1}
/* each new chamber wears a curse down; at zero the blessing wakes */
function bargChamber(){for(const g of RUN.bargs||[]){if(g.left<=0)continue;g.left--;const[c,b]=bargParts(g.id);
 if(g.left<=0){say2('THE ROOT BELOW KEEPS ITS WORD: '+b.n,3.4);snd(220,.2,440,'triangle',.06)}
 else say2(c.n+'  ·  '+g.left+' CHAMBER'+(g.left>1?'S':'')+' LEFT',2.2)}}
function bargStats(s){for(const g of(RUN&&RUN.bargs)||[]){const[c,b]=bargParts(g.id);(g.left>0?c:b).f(s)}return s}
function bargSwarm(){return(RUN.bargs||[]).some(g=>g.left>0&&g.id.startsWith('swarm>'))?4:0}
function bargLines(){return(RUN.bargs||[]).map(g=>{const[c,b]=bargParts(g.id);return g.left>0?'CURSE  ·  '+c.n+'  ·  '+Math.min(g.left,BARGN)+' LEFT, THEN '+b.n:'BLESSING  ·  '+b.n})}
