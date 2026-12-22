/* =====================================================================
   FIVE HOLE — the loop, as ON TWO and GOT NEXT run it:
   door -> how hard / where / bet -> draft against the other captain ->
   game -> box score, grade, pay -> back at the same door.
   ===================================================================== */
const BETX={0:0,50:1.5,100:2,250:2.5,500:3};
const DIFFS=[['ROOKIE',.8,.7,-5,'Slower, softer, pays 70%.'],['PRO',1,1,0,'The standard.'],['LEGEND',1.18,1.5,5,'Faster, meaner, pays 150%.']];
const GOALIES=['thorn','elder','merv','pappy'];
/* one thing is different every day, the same for everybody */
const DAYEV=[{n:'PAYDAY',d:'Every game pays 25% more HC.',hc:1.25},{n:'BIG CROWD',d:'Every game is worth 50% more Respect.',rep:1.5},{n:'RUCKUS NIGHT',d:'Ruckus pays double today.',ruck:2.667},
 {n:'BREAKAWAY DAY',d:'Shootout goals pay double.',so:2},{n:'BAD BLOOD',d:'Scraps pay triple, and start easier.',scrap:3},{n:'VERN IS HAVING A SALE',d:'Everything in the Pro Shop is 30% off.',shop:.7},{n:'OPEN CUP',d:'The Cup is free to enter today.',cup:1}];
const dayEv=()=>DAYEV[hashS('ev'+dayKey())%DAYEV.length];
const price=it=>Math.round(it.cost*(dayEv().shop||1)*(mpOrg().shop||1));
let HUBD=null; /* the door you went in by: you come back out of it */
function estPay(mode,tier,diff){const T=TIERS[tier],D=DIFFS[diff],md=MODES[mode],e=dayEv(),k=D[2]*(md.pay||1)*(e.hc||1)*(md.ruckus&&e.ruck?e.ruck:1);return[Math.round(70*T.mult*k),Math.round(45*T.mult*(e.rep||1)*D[2])]}
function setupMenu(mode){const md=MODES[mode],st={bet:0,boost:-1};if(S.diff===undefined)S.diff=1;
 openMenu({title:md.n,sub:()=>{const e=estPay(mode,S.tier,S.diff);return'WIN ≈ '+e[0]+' HC · '+e[1]+' RESPECT'},rows:()=>{const T=TIERS[S.tier],rk=rankOf(S.rep),D=DIFFS[S.diff];return[
  {t:'HOW HARD',r:D[0],adj:1,on:d=>{S.diff=(S.diff+d+3)%3},d:D[4]},
  {t:'WHERE',r:T.n,adj:1,on:d=>{let t=S.tier;for(let i=0;i<TIERS.length;i++){t=(t+d+TIERS.length)%TIERS.length;if(TIERS[t].rank<=rk)break}S.tier=t},d:T.sub+' Pays x'+T.mult+'.'+(TIERS.some(t=>t.rank>rk)?' More rinks open as your rank goes up.':'')},
  {t:'RINK STARS',col:'#ffd94d',r:starN(T.id)+' OF 5',rc:'#ffd94d',d:STAR5.filter((q,i)=>!(starS()[T.id]>>i&1)).map(q=>q[1]).join(' · ')||'All five. Go and wear the sweater.',on:starsMenu},
  {t:'BET WITH BRICK',r:st.bet?st.bet+' HC · PAYS x'+BETX[st.bet]:'NO BET',adj:1,on:d=>{let i=BETS.indexOf(st.bet);for(let k=0;k<BETS.length;k++){i=(i+d+BETS.length)%BETS.length;if(BETS[i]<=S.hc)break}st.bet=BETS[i]},d:'"I HAD MONEY ON THAT, BRO." The bigger the bet, the better he pays. Lose and it is his.'},
  {t:'LAST CALL BOOST',r:st.boost<0?'NONE':BOOSTS[st.boost].n+' '+BOOSTS[st.boost].cost,adj:1,on:d=>{st.boost=((st.boost+1+d+BOOSTS.length+1)%(BOOSTS.length+1))-1},d:st.boost<0?'One game only. Paid when the puck drops.':BOOSTS[st.boost].d},
  {sep:1},{t:'PICK TEAMS',col:'#58d078',d:md.sub,on:()=>{const cost=st.bet+(st.boost<0?0:BOOSTS[st.boost].cost);if(cost>S.hc){toast('NOT ENOUGH HC','#e84a5f');sfx('no');return}draft(mode,st)}}]}})}
/* the draft: everybody is standing along the boards. You pick, their captain picks, you pick, they pick. */
function draft(mode,st){const me=myCh(),os=S.side==='PL'?'MB':'PL',T=TIERS[S.tier];
 let cap=me.opp&&CHX[me.opp]&&!CHX[me.opp].cut&&!GOALIES.includes(me.opp)?CHX[me.opp]:null;if(!cap)cap=pick(ROSTER().filter(c=>c.side===os&&!GOALIES.includes(c.id)&&c.id!==me.id));
 const P=shuffle(ROSTER().filter(c=>c.id!==me.id&&c.id!==cap.id&&!GOALIES.includes(c.id))).slice(0,10).map(c=>c.id);
 draftTurn({mode,st,cap,pool:P,mine:[],theirs:[],T})}
function draftAI(D){const k=DIFFS[S.diff][1];let best=null,bv=-1;for(const id of D.pool){const v=ovrOf(chAttr(CHX[id]))+rnd(0,14/k)+(CHX[id].side===D.cap.side?3:0);if(v>bv){bv=v;best=id}}return best}
function draftTake(D,id){D.mine.push(id);D.pool.splice(D.pool.indexOf(id),1);const t=draftAI(D);D.theirs.push(t);D.pool.splice(D.pool.indexOf(t),1);toast(D.cap.n+' TAKES '+CHX[t].n,'#ffc080');
 if(MENUS.length&&MENUS[MENUS.length-1].kind==='pick')MENUS.pop();draftTurn(D)}
function draftTurn(D){if(D.mine.length>=2){closeAll();startGame({mode:D.mode,tier:S.tier,mates:D.mine,foes:D.theirs,cap:D.cap.id,bet:D.st.bet,boost:D.st.boost,diff:S.diff});return}
 const best=()=>{let b=D.pool[0],bv=-1;for(const id of D.pool){const v=ovrOf(chAttr(CHX[id]));if(v>bv){bv=v;b=id}}return b};
 pickMenu({title:'OFF THE BOARDS · PICK '+(D.mine.length+1)+' OF 2',sub:D.cap.n+' picks right after you.'+(D.theirs.length?' They have '+D.theirs.map(i=>CHX[i].n).join(', ')+'.':''),list:D.pool.slice(),
  attr:c=>tAttr(c,D.T.ovr*.5),auto:()=>{sfx('ok');draftTake(D,best())},on:id=>draftTake(D,id)})}
/* results: who did what, how your line rated you, what was the best you have ever done */
function gradeLine(G,y,win,L){const st=y.stats,v=st.g*3+st.a*2+st.h+st.stl*1.5+(win?2:0),g=v>=10?'A':v>=7?'B':v>=4?'C':v>=2?'D':'F',b={A:60,B:35,C:15,D:0,F:0}[g];
 if(G.P.filter(p=>p.team===y.team).length>1)L.push(['YOUR LINE GRADES YOU: '+g,b?'+'+b:'',g==='A'?'#58d078':g==='F'?'#e84a5f':'#d8d4e6']);
 if(st.g>(S.life.bestG||0)&&(S.life.bestG||0)>0)L.push(['NEW RECORD: '+st.g+' GOALS IN A GAME','','#7de3ff']);return b}
let BOX=[];
function boxScore(G,L0){const L=BOX=[];let best=null,bv=0;const ALL=G.P.concat((G.bench||[]).filter(b=>b&&b.stats).map(b=>Object.assign({i:-1},b)));for(const p of ALL){const v=p.stats.g*3+p.stats.a*2+p.stats.h+p.stats.stl*1.5+(G.over&&G.over.win===p.team?1.5:0);if(v>bv){bv=v;best=p}}
 if(best)L0.push(['PUCK OF THE GAME',best.name,'#ffd94d']);L.push(['','G · A · HIT · TAKE','#8d84a8']);
 for(const p of ALL)L.push([(p.i===(G.me!==undefined?G.me:G.you)?'▸ ':'  ')+p.name,p.stats.g+' · '+p.stats.a+' · '+p.stats.h+' · '+p.stats.stl,p.team===G.P[G.you].team?'#9ff5e8':'#ffc080']);
 for(const g of G.G)if(g)L.push(['  '+g.ch.n+' (G)',g.saves+' SAVES',g.team===G.P[G.you].team?'#9ff5e8':'#ffc080'])}
/* first time through: GOT NEXT's RUN ONE NOW */
function firstStop(){enterHub();if(S.life.games||S.seenFirst)return;S.seenFirst=1;save();
 openMenu({title:'FIRST TIME ON THE ICE?',sub:'You start with '+S.hc+' HC.',rows:[{t:'RUN ONE NOW',col:'#58d078',d:'Straight into a pick-up game on the Pond, on Rookie. The buttons are explained as you go.',on:()=>{closeAll();const m=shuffle(pool(S.side,[myCh().id])).slice(0,2).map(c=>c.id);startGame({mode:'s3',tier:0,diff:0,mates:m,bet:0,boost:-1})}},
  {t:'STICK SCHOOL',col:'#7de3ff',d:'Big Merv shows you the sticks, one thing at a time. Three minutes. Pays 200 HC the first time.',on:startSchool},{t:'HIT THE POND',d:'Skate around first. Everybody standing on the ice is a door.',on:closeMenu},{t:'HOW TO PLAY',on:howMenu}]})}
function coachHint(G,y){if(S.life.games||G.dr&&G.dr.D.id==='school'||G.phase!=='live'||G.fight||!y||G.dr&&G.dr.hold)return;const has=G.puck.own===y,T=IN.touch;if(hyp(IN.mx,IN.my)>.3)G.skated=(G.skated||0)+DT/2; /* first: how to move at all, until they've skated ~2 s (v0.54) */
 let s=(G.skated||0)<1?(T?'SKATE: DRAG ANYWHERE ON THE LEFT. TURBO BUTTON TO BURST.':KP('W A S D SKATES. SHIFT IS TURBO.',twoStick()?'LEFT STICK SKATES. LT IS TURBO.':'LEFT STICK SKATES. RB IS TURBO.')):null;if(!s)s=twoStick()?(has?(y.st==='wind'?'NOW PUSH UP TO LET IT GO. LEFT STICK AIMS.':T?'RIGHT STICK: FLICK UP TO SHOOT. PULL BACK THEN UP FOR A SLAPPER.':KP('UP ARROW SHOOTS. DOWN THEN UP FOR A SLAPPER. K PASSES.','RIGHT STICK ▲ SHOOTS. ▼ THEN ▲ FOR A SLAPPER. RT PASSES.')):(G.puck.own&&G.puck.own.team===y.team?(T?'GET OPEN. HOLD THE RIGHT STICK UP FOR A ONE-TIMER.':KP('GET OPEN. HOLD UP ARROW FOR A ONE-TIMER.','GET OPEN. HOLD THE RIGHT STICK ▼ FOR A ONE-TIMER.')):(T?'NO PUCK: FLICK THE RIGHT STICK AT THEM TO HIT. POKE UP CLOSE.':KP('NO PUCK: ARROWS HIT THAT WAY. J POKES.','NO PUCK: RIGHT STICK AT THEM HITS. RB POKES.')))):has?(y.st==='wind'?(T?'LET GO TO SHOOT. SWIPE ▼ TO FAKE IT.':'LET GO TO SHOOT. PUSH THE STICK AT A CORNER TO AIM.'):T?'TAP SHOOT TO SNAP, HOLD FOR A SLAPPER. SWIPE IT ◀▶ TO DEKE.':KP('HOLD J, THEN LET GO.  K PASSES.','HOLD X, THEN LET GO.  A PASSES.')):
  (G.puck.own&&G.puck.own.team===y.team?(T?'GET OPEN. HOLD SHOOT FOR A ONE-TIMER, OR TAP CALL.':KP('GET OPEN. K CALLS FOR THE PUCK.','GET OPEN. A CALLS FOR THE PUCK.')):(T?'GET THE PUCK: CHECK THEM, OR POKE UP CLOSE.':KP('GET THE PUCK: J POKES, L CHECKS.','GET THE PUCK: X POKES, B CHECKS.')));
 const w=Math.min(VW-12,tw(s,1)+16);panel((VW-w)/2,VH*.82,w,14,'rgba(12,8,20,.92)','#ffd94d');fitText(s,VW/2,VH*.82+3,1,w-8,'#ffd94d','center')}
document.addEventListener('visibilitychange',()=>{try{if(document.hidden&&SCR==='match'&&!MENUS.length&&GM&&!GM.net&&GM.phase!=='over')pauseMenu()}catch(e){}});
function titleMenu(){openMenu({title:'FIVE HOLE',sub:'Pocket Lantern vs Mistake Bay, on ice.',rows:[
 {t:'CONTINUE · '+(S.name||myCh().n),col:'#58d078',r:RANKS[rankOf(S.rep)][0]+' · '+S.hc+' HC',on:()=>{closeAll();enterHub()}},
 {t:'NEW PLAYER',d:'Start over from nothing. Your current player is erased.',on:()=>confirmMenu('START OVER?','HC, Respect, trophies, the lot. Gone.','ERASE AND START OVER',()=>{const set=S.set;S=newSave();S.set=set;delete CHX.me;save();closeAll();SCR='who';whoMenu(true)})},
 {t:'STICK SCHOOL',r:S.school?'GRADUATED':'',d:'Big Merv shows you the sticks, one thing at a time.',on:startSchool},{t:'HOW TO PLAY',on:howMenu},{t:'OPTIONS',on:optionsMenu}]})}
