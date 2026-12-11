'use strict';
/* =====================================================================
   FRANCHISE (Will, Dec 11). Six sides, a fantasy draft, fifteen games (three against each), contracts in shekels,
   free agents, trades, cuts, development, records, ten awards, and a three-team playoff.
   His rules: your first pick is your GM and stays for good. Everyone drafted signs for two seasons; two seasons is
   the longest deal there is. No rookies and no rookie draft: the 42 are the 42. You pick your pitcher game to game.
   Playoffs: first place goes straight to the championship; second and third play one game for the other place,
   unless they finished more than three games apart, and even then the game is played if their run difference
   per game is within two (losing close ones counts for more than losing blowouts).
   Firing (also his): a GM whose side finishes last two seasons running, or is bad for long enough, is let go; a new GM is
   picked and the side put back together. If it is you, you carry on: your record as the one in charge follows you from GM
   to GM (and into a new league if you start one), so the book shows who you ran and how it went.
   Everything else here (the six names, the money scale, how trades are judged, what the awards are called) is ours.
   FRX is the league with no screen attached, so a whole season can be run and checked headless.
   ===================================================================== */
const FR_KEY='lba.fr1',FR_CAP=230,FR_MAX=6,FR_GAMES=15;
const FR_TEAMS=[{n:'SUNKEEP',s:'SUNKEEP',col:'#ffbe3b',home:'basement'},{n:'LANTERN TOWN',s:'LANTERN',col:'#35d8ae',home:'living'},{n:'CROOKED HOLLOW',s:'HOLLOW',col:'#7ae86a',home:'sidelot'},
 {n:'GUTTER LANES',s:'GUTTER',col:'#ff6a5c',home:'basement'},{n:'THE PIER',s:'PIER',col:'#6aa8ff',home:'sidelot'},{n:'GAS-N-GO',s:'GAS-N-GO',col:'#c58cff',home:'living'}];
const FR_AWARDS=[['mvp','THE GREAT LANTERN','Did the most for their side'],['avg','THE GOLDEN BUNT','Best average'],['hr','OFF THE WALL','Most home runs'],['r','THE WHEELS','Most runs scored'],['pw','THE HILL','Most wins pitching'],
 ['pk','THE BIG WINDUP','Most strikeouts thrown'],['pra','THE IRON DOME','Fewest runs allowed a game'],['imp','FIRST LIGHT','Came on the most'],['gm','THE FRONT OFFICE','GM of the best side'],['po','SHOW THEM THE LIGHT','Best in the playoffs']];
const FRX={
 rnd:()=>Math.random(),
 blank:()=>({g:0,ab:0,h:0,hr:0,r:0,k:0,bb:0,pg:0,pw:0,pl:0,pk:0,pp:0,ph:0,pr:0,pbb:0}),
 make(me,o){o=o||{};const two=o.me2!=null&&o.me2!==me;const F={coach:o.coach||{w:0,l:0,pw:0,pl:0,titles:0,seasons:0,fired:0,stints:[]},me2:two?o.me2:null,coach2:two?{w:0,l:0,pw:0,pl:0,titles:0,seasons:0,fired:0,stints:[]}:null,owner:0,v:1,season:1,me,inn:o.inn||7,diff:o.diff===undefined?1:o.diff,field:o.field||'solo',phase:'draft',day:0,
   teams:FR_TEAMS.map((t,i)=>({i,n:t.n,s:t.s,col:t.col,home:t.home,gm:null,gmSince:1,fin:[],roster:[],pit:null,bench:null,w:0,l:0,rf:0,ra:0,strk:0})),con:{},dev:{},fa:ROSTER.map(c=>c.id),stats:{},pstats:{},arch:[],rec:{},news:[],last:null,po:null,off:null,titles:{},tend:[0,1,2,3,4,5].map(()=>TRK.blank()),ptend:{}};
  F.draft={ord:[0,1,2,3,4,5].sort(()=>FRX.rnd()-.5),n:0,picks:[]};return F},
 /* numbers */
 eff(F,id){const c=CHX[id],d=F.dev[id]||{},o={};for(const k in c.st)o[k]=clamp(c.st[k]+(d[k]||0),0,1.15);return o},
 bat:s=>(s.pop+s.touch+s.wheels+s.glove*.5)/3.5,pit:s=>(s.arm*1.3+s.touch+s.glove*.3)/2.6,
 ovr(F,id){const s=FRX.eff(F,id);return Math.round(50+Math.max(FRX.bat(s),FRX.pit(s)*.97)*46)},
 role(F,id){const s=FRX.eff(F,id);return FRX.pit(s)*.97>FRX.bat(s)?'P':'H'},
 ask(F,id){return Math.max(6,Math.round(Math.pow(Math.max(0,FRX.ovr(F,id)-50)/40,1.6)*60+6))},
 val(F,id){return Math.pow(Math.max(1,FRX.ovr(F,id)-48),1.5)},
 pay(F,t){return t.roster.reduce((a,id)=>a+(F.con[id]?F.con[id].sal:0),0)},
 teamOf(F,id){return F.teams.find(t=>t.roster.indexOf(id)>=0)||null},
 news(F,s){F.news.unshift('S'+F.season+(F.phase==='season'?' G'+Math.min(FR_GAMES,F.day+1):'')+': '+s);if(F.news.length>40)F.news.length=40},
 /* the draft: a snake, five rounds, everybody signs for two seasons, the first one you take is your GM */
 pickAt(F,n){const r=Math.floor(n/6),k=n%6;return F.draft.ord[r%2?5-k:k]},
 draftPick(F,id){const D=F.draft,ti=FRX.pickAt(F,D.n),t=F.teams[ti];if(F.fa.indexOf(id)<0)return false;t.roster.push(id);if(!t.gm){t.gm=id;if(ti===F.me)FRX.stint(F);else if(F.me2!=null&&ti===F.me2)FRX.stint(F,1)}F.fa.splice(F.fa.indexOf(id),1);F.con[id]={sal:FRX.ask(F,id),yrs:2};D.picks.push([ti,id]);D.n++;if(D.n>=30)FRX.startSeason(F);return true},
 cpuChoice(F,ti){const t=F.teams[ti],has=t.roster.some(id=>FRX.pit(FRX.eff(F,id))>.5),left=5-t.roster.length,sc=id=>{const s=FRX.eff(F,id),b=FRX.bat(s),p=FRX.pit(s);return(!has&&left<=2?p*1.6:Math.max(b,p*.9))+FRX.rnd()*.06};
  return F.fa.slice().sort((a,b)=>sc(b)-sc(a))[0]},
 /* the one in charge: a new line in your book every time you have a new GM */
 /* TWO OWNERS (Will: "total 2-player control in franchise"). A second person can own a side in the same league: F.me2 and F.coach2.
    Everything else in here is written for one owner, F.me, so the two take turns being F.me: swapOwner changes places, and F.owner says who is in the chair (0 player one, 1 player two). */
 hum(F,i){return i===F.me||(F.me2!=null&&i===F.me2)},
 swapOwner(F){if(F.me2==null)return;const m=F.me;F.me=F.me2;F.me2=m;const c=F.coach;F.coach=F.coach2;F.coach2=c;F.owner=1-(F.owner||0);F.offerT=null;if(F.off){const O=F.off,e=O.exp;O.exp=O.exp2||[];O.exp2=e;const f=O.me;O.me=O.me2||null;O.me2=f}},
 stint(F,other){const C=other?F.coach2:F.coach,t=F.teams[other?F.me2:F.me];C.stints.push({gm:t.gm,t:t.i,from:F.season,to:null,w:0,l:0,pw:0,pl:0,titles:0,fired:false})},
 cur(F){const s=F.coach.stints;return s[s.length-1]},
 /* fifteen games: three times round the other five */
 schedule(){const T=[0,1,2,3,4,5].sort(()=>FRX.rnd()-.5),rounds=[];for(let r=0;r<5;r++){const g=[];for(let k=0;k<3;k++)g.push([T[k],T[5-k]]);rounds.push(g);T.splice(1,0,T.pop())}
  const S=[];for(let c=0;c<3;c++)rounds.forEach((g,r)=>S.push(g.map((m,k)=>(r+k+c)%2?[m[0],m[1]]:[m[1],m[0]])));return S},
 startSeason(F){F.teams.forEach(t=>{t.w=t.l=t.rf=t.ra=t.strk=0;if(!FRX.hum(F,t.i)){t.pit=null;t.bench=null}});F.day=0;F.sched=FRX.schedule();F.phase='season';F.stats={};F.pstats={};F.tend=[0,1,2,3,4,5].map(()=>TRK.blank());F.ptend={};F.po=null;F.last=null;F.off=null;delete F.draft},
 /* who plays: the pitcher they name (or their best arm), then the four best bats of the rest */
 lineup(F,t){const ids=t.roster.slice(),A=F.arm||{};/* a CPU side goes with its best arm unless it is sore, then the next one */let p=t.pit&&ids.indexOf(t.pit)>=0?t.pit:ids.slice().sort((a,b)=>FRX.pit(FRX.eff(F,b))-(A[b]||0)/160-(FRX.pit(FRX.eff(F,a))-(A[a]||0)/160))[0],h=ids.filter(id=>id!==p);
  if(h.length>4&&t.bench&&h.indexOf(t.bench)>=0)h=h.filter(id=>id!==t.bench);h.sort((a,b)=>FRX.bat(FRX.eff(F,b))-FRX.bat(FRX.eff(F,a)));return[p].concat(h.slice(0,4))},
 /* a night's sleep takes most of yesterday out of an arm */
 rest(F){const A=F.arm=F.arm||{};for(const id in A){A[id]*=.35;if(A[id]<1)delete A[id]}},
 days(F,ids){const d={};ids.forEach(id=>{const r=FRX.rnd();if(r<.17)d[id]=1;else if(r<.34)d[id]=-1});return d},
 /* every side plays the way its GM is built: a big hitter's side goes for the wall, a soft-handed one lays it down, a big arm throws heat. When your own game is simmed, your side plays from your book. */
 gmStyle(F,t){if(!t.gm)return null;const s=FRX.eff(F,t.gm);return{pm:{heat:.7+s.arm*.8,float:.7+(1-s.arm)*.6,hook:.7+s.touch*.7},bm:{soft:.7+s.touch*.6,aim:.7+s.wheels*.6,power:.7+s.pop*.9},hi:clamp((s.pop-.5)*.5,-.25,.25),inz:(s.touch-.5)*.06}},
 game(F,hi,ai,human,vip){const H=F.teams[hi],A=F.teams[ai],lh=FRX.lineup(F,H),la=FRX.lineup(F,A),sty=t=>t.i===F.me&&human<0&&TRK.style(vip)||FRX.gmStyle(F,t);DEVMOD=F.dev;
  return new Game({arena:H.home,innings:F.inn,diff:F.diff,fielders:F.field,noTie:true,tired:Object.assign({},F.arm||{}),vip:human>=0?vip:null,days:FRX.days(F,lh.concat(la)),teams:[{name:A.n,short:A.s,col:A.col,roster:la,human:human===ai,style:human===ai?null:sty(A)},{name:H.n,short:H.s,col:H.col,roster:lh,human:human===hi,style:human===hi?null:sty(H)}]})},
 /* the league keeps a book on every side and on every player's bunts */
 feed(F,G,e,hi,ai){TRK.feed(G,e,k=>F.tend[k?hi:ai],id=>F.ptend[id]||(F.ptend[id]={}))},
 sim(F,hi,ai,vip){const G=FRX.game(F,hi,ai,-1,vip);G.breakT=.01;let n=0;while(!G.over&&n++<9e5){G.update(1/60);if(G.ev.length){for(const e of G.ev)FRX.feed(F,G,e,hi,ai);G.ev.length=0}}if(!G.over||G.winner<0)G.winner=1;return G},
 S(F,id,po){const B=po?F.pstats:F.stats;return B[id]||(B[id]=FRX.blank())},
 best(F,k,v,id,ti){const r=F.rec[k];if(!r||v>r.v)F.rec[k]={v,id:id||null,t:ti,s:F.season}},
 /* write a finished game into the books. Game teams are [away, home]. */
 record(F,G,hi,ai,po){[ai,hi].forEach((ti,k)=>{const T=G.t[k],O=G.t[1-k],tm=F.teams[ti],won=G.winner===k;
   {const C=ti===F.me?F.coach:F.me2!=null&&ti===F.me2?F.coach2:null;if(C){const st=C.stints[C.stints.length-1];if(po){C.pw+=won?1:0;C.pl+=won?0:1;st.pw+=won?1:0;st.pl+=won?0:1}else{C.w+=won?1:0;C.l+=won?0:1;st.w+=won?1:0;st.l+=won?0:1}}}
   if(!po){tm.w+=won?1:0;tm.l+=won?0:1;tm.rf+=T.runs;tm.ra+=O.runs;tm.strk=won?(tm.strk>0?tm.strk+1:1):(tm.strk<0?tm.strk-1:-1)}FRX.best(F,'gRuns',T.runs,null,ti);
   T.roster.forEach(c=>{const s=FRX.S(F,c.id,po),q=T.pits[c.id],b=T.box[c.id];s.g++;/* anyone who came to the plate has a batting line, anyone who took the hill a pitching one; the decision goes to whoever started */
    if(c!==T.start||b.ab||b.bb){s.ab+=b.ab;s.h+=b.h;s.hr+=b.hr;s.r+=b.r;s.k+=b.k;s.bb+=b.bb;FRX.best(F,'gH',b.h,c.id,ti);FRX.best(F,'gHR',b.hr,c.id,ti);FRX.best(F,'gR',b.r,c.id,ti)}
    if(q){s.pg++;if(c===T.start){s.pw+=won?1:0;s.pl+=won?0:1}s.pk+=q.k;s.pp+=q.p;s.ph+=q.h;s.pr+=q.r;s.pbb+=q.bb;FRX.best(F,'gK',q.k,c.id,ti);/* what the arm takes into tomorrow */(F.arm=F.arm||{})[c.id]=(F.arm[c.id]||0)+q.p*.4}})});
  return{h:hi,a:ai,hs:G.t[1].runs,as:G.t[0].runs}},
 myGame(F){const g=F.sched[F.day];return g?g.find(m=>m[0]===F.me||m[1]===F.me):null},
 /* one day: your game (played, if you played it) and the other two */
 /* A day is three games. With two owners it can take two sittings: F.done says which of today's are in the books, and the day only turns over when both owners' games are.
    playDay puts the game of whoever is in the chair in the books (the one handed in, or a simulated one) and ends the day if it can. simDay does it for both. */
 dayStart(F){if(F.doneDay!==F.day||!F.done){F.doneDay=F.day;F.done=[0,0,0];F.dres=[];FRX.rest(F)}},
 played(F){const g=F.sched[F.day];if(!g||F.doneDay!==F.day||!F.done)return false;return!!F.done[g.findIndex(m=>m[0]===F.me||m[1]===F.me)]},
 playDay(F,myG,vip){const g=F.sched[F.day];if(!g)return false;FRX.dayStart(F);const put=(i,G)=>{const m=g[i];if(!G)G=FRX.sim(F,m[0],m[1],vip);if(!G.over||G.winner<0)G.winner=1;F.dres[i]=FRX.record(F,G,m[0],m[1],false);F.done[i]=1};
  const i=g.findIndex(m=>m[0]===F.me||m[1]===F.me);if(!F.done[i])put(i,myG);
  const j=F.me2==null?-1:g.findIndex(m=>m[0]===F.me2||m[1]===F.me2);if(j>=0&&!F.done[j])return false;
  g.forEach((m,k)=>{if(!F.done[k])put(k,null)});F.last={day:F.day,res:F.dres.slice()};F.done=null;F.day++;FRX.cpuMoves(F);FRX.offer(F);if(F.day>=FR_GAMES)FRX.seed(F);return true},
 simDay(F,vip){if(!FRX.playDay(F,null,vip)){FRX.swapOwner(F);FRX.playDay(F,null,vip);FRX.swapOwner(F)}},
 standings(F){return F.teams.slice().sort((a,b)=>b.w-a.w||(b.rf-b.ra)-(a.rf-a.ra)||b.rf-a.rf)},
 /* the playoffs, by Will's rule */
 seed(F){const st=FRX.standings(F),a=st[1],b=st[2],gap=a.w-b.w,rd=t=>(t.rf-t.ra)/Math.max(1,t.w+t.l),close=Math.abs(rd(a)-rd(b))<=2,playIn=gap<=3||close;
  F.po={seeds:[st[0].i,a.i,b.i],gap,rd2:rd(a),rd3:rd(b),close,playIn,g1:playIn?{h:a.i,a:b.i}:null,g2:{h:st[0].i,a:playIn?null:a.i},champ:null};F.phase='playoffs';
  FRX.news(F,playIn?F.teams[a.i].n+' and '+F.teams[b.i].n+' play for the last place in the championship.':F.teams[a.i].n+' go straight through: '+F.teams[b.i].n+' finished '+gap+' back and were not close on runs.')},
 poNext(F){const P=F.po;if(!P||P.champ!==null)return null;return P.g1&&!P.g1.done?P.g1:P.g2},
 poPlay(F,G,vip){const P=F.po,g=FRX.poNext(F),sim=!G;if(!g)return;FRX.rest(F);if(sim)G=FRX.sim(F,g.h,g.a,vip);if(!G.over||G.winner<0)G.winner=1;const r=FRX.record(F,G,g.h,g.a,true);g.done=true;g.hs=r.hs;g.as=r.as;g.w=G.winner===1?g.h:g.a;
  if(g===P.g1){P.g2.a=g.w;FRX.news(F,F.teams[g.w].n+' win the play-in '+Math.max(g.hs,g.as)+'-'+Math.min(g.hs,g.as)+'.')}else{P.champ=g.w;F.titles[g.w]=(F.titles[g.w]||0)+1;if(g.w===F.me){F.coach.titles++;FRX.cur(F).titles++}else if(F.me2!=null&&g.w===F.me2){F.coach2.titles++;const s2=F.coach2.stints;s2[s2.length-1].titles++}FRX.news(F,F.teams[g.w].n+' ARE CHAMPIONS OF SEASON '+F.season+'.');FRX.endSeason(F)}},
 /* --- moves --- */
 sign(F,ti,id,yrs){const t=F.teams[ti];if(F.fa.indexOf(id)<0)return'NOT A FREE AGENT';if(t.roster.length>=FR_MAX)return'ROSTER IS FULL (SIX)';const sal=FRX.ask(F,id);if(FRX.pay(F,t)+sal>FR_CAP)return'OVER THE CAP';
  t.roster.push(id);F.fa.splice(F.fa.indexOf(id),1);F.con[id]={sal,yrs:Math.min(2,Math.max(1,yrs||1))};return''},
 cut(F,ti,id){const t=F.teams[ti];if(t.gm===id)return'THE GM STAYS';const k=t.roster.indexOf(id);if(k<0)return'NOT ON THE ROSTER';t.roster.splice(k,1);delete F.con[id];F.fa.push(id);if(t.pit===id)t.pit=null;if(t.bench===id)t.bench=null;return''},
 /* would the other side do it? They want a little more coming back than going out, a legal roster, room under the cap, and somebody who can pitch. */
 trade(F,ti,give,get,dry){const A=F.teams[F.me],B=F.teams[ti];if(!give.length||!get.length)return{ok:false,msg:'PICK SOMEBODY FROM EACH SIDE'};if(give.indexOf(A.gm)>=0||get.indexOf(B.gm)>=0)return{ok:false,msg:'A GM IS NOT FOR SALE'};
  const na=A.roster.length-give.length+get.length,nb=B.roster.length-get.length+give.length;if(na<5||na>FR_MAX||nb<5||nb>FR_MAX)return{ok:false,msg:'THAT LEAVES A SIDE WITH THE WRONG NUMBER'};
  const sal=a=>a.reduce((x,id)=>x+F.con[id].sal,0),pa=FRX.pay(F,A)-sal(give)+sal(get),pb=FRX.pay(F,B)-sal(get)+sal(give);if(pa>FR_CAP)return{ok:false,msg:'THAT PUTS YOU OVER THE CAP'};if(pb>FR_CAP)return{ok:false,msg:'THAT PUTS THEM OVER THE CAP'};
  /* the other side has an owner in the room: nobody works out whether it is fair. It goes across as an offer and they say yes or no in their own office. */
  if(F.me2!=null&&ti===F.me2){const them='PLAYER '+(2-(F.owner||0));if(dry)return{ok:true,msg:'THE NUMBERS WORK. '+them+' DECIDES: SEND IT ACROSS.'};F.prop={from:F.owner||0,give:give.slice(),get:get.slice()};return{ok:true,msg:'SENT ACROSS. '+them+' WILL FIND IT IN THEIR OFFICE.'}}
  const v=a=>a.reduce((x,id)=>x+FRX.val(F,id),0),vin=v(give),vout=v(get),rest=B.roster.filter(id=>get.indexOf(id)<0).concat(give);if(!rest.some(id=>FRX.pit(FRX.eff(F,id))>.42))return{ok:false,msg:B.n+' SAY NO: THAT LEAVES THEM NOBODY TO PITCH'};
  if(vin<vout*1.06)return{ok:false,msg:B.n+' SAY NO: NOT ENOUGH COMING BACK'};if(dry)return{ok:true,msg:B.n+' WOULD DO IT'};
  FRX.swap(F,A,B,give,get);FRX.news(F,A.n+' trade '+give.map(i=>CHX[i].n).join(' and ')+' to '+B.n+' for '+get.map(i=>CHX[i].n).join(' and ')+'.');return{ok:true,msg:'DONE. '+B.n+' SHAKE ON IT.'}},
 swap(F,A,B,give,get){give.forEach(id=>{A.roster.splice(A.roster.indexOf(id),1);B.roster.push(id)});get.forEach(id=>{B.roster.splice(B.roster.indexOf(id),1);A.roster.push(id)});[A,B].forEach(t=>{if(t.roster.indexOf(t.pit)<0)t.pit=null;if(t.roster.indexOf(t.bench)<0)t.bench=null})},
 /* the other five tinker now and then: a better free agent for their worst, or a like-for-like swap with each other */
 /* the owner being asked answers the other owner's offer. Whoever is in the chair is the one answering; the one who offered is F.me2. */
 answerProp(F,yes){const o=F.prop;F.prop=null;if(!o||F.me2==null)return'';if(!yes){FRX.news(F,F.teams[F.me].n+' turn down '+F.teams[F.me2].n+'.');return'TURNED DOWN'}const A=F.teams[F.me2],B=F.teams[F.me];
  if(o.give.some(id=>A.roster.indexOf(id)<0)||o.get.some(id=>B.roster.indexOf(id)<0))return'THAT ONE HAS GONE';const na=A.roster.length-o.give.length+o.get.length,nb=B.roster.length-o.get.length+o.give.length,sal=a=>a.reduce((x,id)=>x+F.con[id].sal,0);
  if(na<5||na>FR_MAX||nb<5||nb>FR_MAX)return'THAT LEAVES A SIDE WITH THE WRONG NUMBER NOW';if(FRX.pay(F,A)-sal(o.give)+sal(o.get)>FR_CAP||FRX.pay(F,B)-sal(o.get)+sal(o.give)>FR_CAP)return'THAT PUTS A SIDE OVER THE CAP NOW';
  FRX.swap(F,A,B,o.give,o.get);FRX.news(F,A.n+' and '+B.n+' trade: '+o.give.map(id=>CHX[id].n).join(', ')+' for '+o.get.map(id=>CHX[id].n).join(', ')+'.');return'DONE'},
 cpuMoves(F){F.teams.forEach(t=>{if(FRX.hum(F,t.i)||FRX.rnd()>.12||!F.fa.length)return;const fa=F.fa.slice().sort((a,b)=>FRX.ovr(F,b)-FRX.ovr(F,a))[0],worst=t.roster.filter(id=>id!==t.gm).sort((a,b)=>FRX.ovr(F,a)-FRX.ovr(F,b))[0];
   if(worst&&FRX.ovr(F,fa)>=FRX.ovr(F,worst)+4&&FRX.pay(F,t)-F.con[worst].sal+FRX.ask(F,fa)<=FR_CAP){FRX.cut(F,t.i,worst);FRX.sign(F,t.i,fa,1+(FRX.rnd()<.5?1:0));FRX.news(F,t.n+' cut '+CHX[worst].n+' and sign '+CHX[fa].n+'.')}});
  if(FRX.rnd()<.07){const cp=F.teams.filter(t=>!FRX.hum(F,t.i)).sort(()=>FRX.rnd()-.5),A=cp[0],B=cp[1],a=A.roster.filter(id=>id!==A.gm).sort(()=>FRX.rnd()-.5)[0],b=B.roster.filter(id=>id!==B.gm).sort(()=>FRX.rnd()-.5)[0];
   if(a&&b&&Math.abs(FRX.val(F,a)-FRX.val(F,b))<FRX.val(F,a)*.15&&FRX.pay(F,A)-F.con[a].sal+F.con[b].sal<=FR_CAP&&FRX.pay(F,B)-F.con[b].sal+F.con[a].sal<=FR_CAP){FRX.swap(F,A,B,[a],[b]);FRX.news(F,A.n+' and '+B.n+' swap '+CHX[a].n+' for '+CHX[b].n+'.')}}},
 /* now and then one of the other five rings you up: one of theirs for one of yours, about even. It is good for a day. */
 offer(F){F.offerT=null;if(F.phase!=='season'||FRX.rnd()>.16)return;const me=F.teams[F.me],B=F.teams.filter(t=>!FRX.hum(F,t.i)).sort(()=>FRX.rnd()-.5)[0],mine=me.roster.filter(id=>id!==me.gm).sort(()=>FRX.rnd()-.5)[0];if(!mine)return;
  const vy=FRX.val(F,mine),x=B.roster.filter(id=>id!==B.gm&&FRX.role(F,id)!==FRX.role(F,mine)&&FRX.val(F,id)>vy*.85&&FRX.val(F,id)<vy*1.12).sort(()=>FRX.rnd()-.5)[0];if(!x)return;
  if(FRX.pay(F,me)-F.con[mine].sal+F.con[x].sal>FR_CAP||FRX.pay(F,B)-F.con[x].sal+F.con[mine].sal>FR_CAP)return;F.offerT={t:B.i,give:mine,get:x};FRX.news(F,B.n+' ask about '+CHX[mine].n+' and offer '+CHX[x].n+'.')},
 takeOffer(F){const o=F.offerT;if(!o)return'';const A=F.teams[F.me],B=F.teams[o.t];F.offerT=null;if(A.roster.indexOf(o.give)<0||B.roster.indexOf(o.get)<0)return'THAT ONE HAS GONE';FRX.swap(F,A,B,[o.give],[o.get]);FRX.news(F,A.n+' send '+CHX[o.give].n+' to '+B.n+' for '+CHX[o.get].n+'.');return'DONE'},
 /* THE LANTERN GAME (ours): halfway through, the valley's best this season against the show's best. It counts for nothing but who gets to say so. */
 ASG_DAY:8,
 allStars(F){const sc=id=>{const s=F.stats[id];return s?FRX.score(s):-1},side=k=>{const L=ROSTER.filter(c=>c.side===k).map(c=>c.id),p=L.slice().sort((a,b)=>{const x=F.stats[a]||{},y=F.stats[b]||{};return(y.pw||0)*3+(y.pk||0)*.35-(y.pr||0)*.3-((x.pw||0)*3+(x.pk||0)*.35-(x.pr||0)*.3)||FRX.pit(FRX.eff(F,b))-FRX.pit(FRX.eff(F,a))})[0];
   return[p].concat(L.filter(id=>id!==p).sort((a,b)=>sc(b)-sc(a)||FRX.ovr(F,b)-FRX.ovr(F,a)).slice(0,4))};return{PL:side('PL'),MB:side('MB')}},
 asgDue(F){return F.phase==='season'&&F.day>=FRX.ASG_DAY&&!(F.asg&&F.asg.s===F.season)},
 asgGame(F,human){const A=FRX.allStars(F);DEVMOD=F.dev;return new Game({arena:['living','sidelot','basement'][F.season%3],innings:F.inn,diff:F.diff,fielders:F.field,noTie:true,days:{},teams:[{name:'MISTAKE BAY',short:'BAY',col:'#ff6a5c',roster:A.MB,human:human==='MB'},{name:'POCKET LANTERN',short:'LANTERN',col:'#35d8ae',roster:A.PL,human:human==='PL'}]})},
 asgDone(F,G){if(!G){G=FRX.asgGame(F,'');G.breakT=.01;let n=0;while(!G.over&&n++<9e5){G.update(1/60);G.ev.length=0}}const w=G.winner===0?'MB':'PL';F.asg={s:F.season,w,pl:G.t[1].runs,mb:G.t[0].runs};(F.asgAll=F.asgAll||[]).push(F.asg);
  FRX.news(F,'THE LANTERN GAME: '+(w==='PL'?'POCKET LANTERN':'MISTAKE BAY')+' win it '+Math.max(F.asg.pl,F.asg.mb)+'-'+Math.min(F.asg.pl,F.asg.mb)+'.')},
 /* --- the end of a season: awards, who came on and who fell off, the books closed, contracts a year shorter --- */
 score(s){return s.h+s.hr*2.5+s.r*1.2+s.bb*.5+s.pw*3+s.pk*.35-s.pr*.3},
 awards(F,dev){const ids=Object.keys(F.stats),S=F.stats,top=(f,ok)=>{let b=null,bv=-1e9;ids.forEach(id=>{if(ok&&!ok(S[id]))return;const v=f(S[id],id);if(v>bv){bv=v;b=id}});return b?{id:b,v:bv}:null},q=s=>s.ab>=20,qp=s=>s.pg>=5,A={};
  A.mvp=top(FRX.score);A.avg=top(s=>s.h/s.ab,q);A.hr=top(s=>s.hr+s.h*.001,q);A.r=top(s=>s.r+s.h*.001);A.pw=top(s=>s.pw+s.pk*.001,qp);A.pk=top(s=>s.pk,s=>s.pg>0);A.pra=top(s=>-s.pr/s.pg,qp);
  const d=dev.slice().sort((a,b)=>b.d-a.d)[0];A.imp=d&&d.d>0?{id:d.id,v:d.d}:null;const st=FRX.standings(F)[0];A.gm={id:st.gm,v:st.w,t:st.i};
  let pb=null,pv=-1e9;Object.keys(F.pstats).forEach(id=>{const v=FRX.score(F.pstats[id]);if(v>pv){pv=v;pb=id}});A.po=pb?{id:pb,v:pv}:null;
  Object.keys(A).forEach(k=>{if(A[k]&&A[k].t===undefined){const t=FRX.teamOf(F,A[k].id);A[k].t=t?t.i:-1}});return A},
 develop(F){const S=F.stats,ids=Object.keys(S);let ab=0,h=0,hr=0,r=0,g=0,pg=0,pk=0,pr=0;ids.forEach(id=>{const s=S[id];ab+=s.ab;h+=s.h;hr+=s.hr;r+=s.r;g+=s.ab?s.g:0;pg+=s.pg;pk+=s.pk;pr+=s.pr});
  const la=h/Math.max(1,ab),lh=hr/Math.max(1,ab),lr=r/Math.max(1,g),lk=pk/Math.max(1,pg),lp=pr/Math.max(1,pg),out=[],n=()=>(FRX.rnd()-.5)*.03,cl=v=>clamp(v,-.07,.07);
  ROSTER.forEach(c=>{const s=S[c.id],d={pop:n(),touch:n(),wheels:n(),arm:n(),glove:n()};
   if(s&&s.ab>=15){d.touch+=(s.h/s.ab-la)*.5;d.pop+=(s.hr/s.ab-lh)*1.2;d.wheels+=(s.r/Math.max(1,s.g)-lr)*.06}else if(!s||!s.pg){d.touch-=.012;d.pop-=.012}
   if(s&&s.pg>=4){d.arm+=(s.pk/s.pg-lk)*.012;d.touch+=(lp-s.pr/s.pg)*.012}
   const cur=F.dev[c.id]||(F.dev[c.id]={pop:0,touch:0,wheels:0,arm:0,glove:0}),o0=FRX.ovr(F,c.id);for(const k in d)cur[k]=clamp(cur[k]*.85+cl(d[k]),-.25,.25);out.push({id:c.id,d:FRX.ovr(F,c.id)-o0})});return out},
 endSeason(F){const dev=FRX.develop(F),aw=FRX.awards(F,dev),st=FRX.standings(F).map(t=>({i:t.i,w:t.w,l:t.l,rf:t.rf,ra:t.ra}));
  F.arch.push({season:F.season,champ:F.po.champ,st,aw,stats:F.stats,pstats:F.pstats,po:F.po});
  /* season bests go in the book */
  Object.keys(F.stats).forEach(id=>{const s=F.stats[id],t=FRX.teamOf(F,id),ti=t?t.i:-1;FRX.best(F,'sH',s.h,id,ti);FRX.best(F,'sHR',s.hr,id,ti);FRX.best(F,'sR',s.r,id,ti);FRX.best(F,'sK',s.pk,id,ti);FRX.best(F,'sW',s.pw,id,ti);if(s.ab>=20)FRX.best(F,'sAVG',Math.round(s.h/s.ab*1000),id,ti)});
  /* where everybody finished, and who pays for it. Last two seasons running, or three seasons in the bottom half at under four wins in ten, and the GM goes. */
  F.coach.seasons++;if(F.coach2)F.coach2.seasons++;const fired=[];FRX.standings(F).forEach((t,k)=>{t.fin.push(k+1)});
  F.teams.forEach(t=>{const why=FRX.fireWhy(F,t);if(!why)return;const old=t.gm;fired.push({t:t.i,gm:old,why});FRX.news(F,t.n+' fire '+CHX[old].n+' as GM: '+why+'.');
   if(FRX.hum(F,t.i)){const C=t.i===F.me?F.coach:F.coach2,st=C.stints[C.stints.length-1];st.fired=true;st.to=F.season;C.fired++;t.gm=null;FRX.cut(F,t.i,old)}else FRX.replaceGM(F,t)});
  /* every deal is a year shorter. The other five sort their own out now; yours wait for you. */
  const exp=[],exp2=[];Object.keys(F.con).forEach(id=>{F.con[id].yrs--});
  F.teams.forEach(t=>{t.roster.slice().forEach(id=>{const c=F.con[id];if(c.yrs>0)return;if(id===t.gm){F.con[id]={sal:Math.max(6,Math.round(FRX.ask(F,id)*.8)),yrs:2};return}if(t.i===F.me){exp.push(id);return}if(F.me2!=null&&t.i===F.me2){exp2.push(id);return}
    const bestFa=F.fa.length?Math.max.apply(null,F.fa.map(x=>FRX.ovr(F,x))):0,ask=FRX.ask(F,id);if(FRX.ovr(F,id)>=bestFa-2&&FRX.pay(F,t)-c.sal+ask<=FR_CAP)F.con[id]={sal:ask,yrs:1+(FRX.rnd()<.6?1:0)};else{FRX.cut(F,t.i,id);FRX.news(F,t.n+' let '+CHX[id].n+' walk.')}})});
  F.teams.forEach(t=>{if(!FRX.hum(F,t.i))FRX.fill(F,t)});
  F.phase='off';F.off={aw,dev:dev.filter(x=>x.d!==0).sort((a,b)=>b.d-a.d),exp,exp2,step:0,fired,me:fired.find(f=>f.t===F.me)||null,me2:F.me2!=null&&fired.find(f=>f.t===F.me2)||null}},
 fireWhy(F,t){const n=F.season-t.gmSince+1,f=t.fin.slice(-Math.min(n,3));if(n>=2&&f.length>=2&&f[f.length-1]===6&&f[f.length-2]===6)return'last two seasons running';
  if(n>=3&&f.length>=3&&f.every(r=>r>=4)){let w=0,g=0;F.arch.slice(-3).forEach(a=>{const r=a.st.find(x=>x.i===t.i);w+=r.w;g+=r.w+r.l});if(w/g<.4)return'three bad seasons'}return''},
 /* a new GM for a side that fired theirs: the best one out there who is not the one they just fired. Then the side is put back together around them. */
 replaceGM(F,t,id){const old=t.gm;if(old){t.gm=null;FRX.cut(F,t.i,old)}const nw=id||F.fa.filter(x=>x!==old).sort((a,b)=>FRX.ovr(F,b)-FRX.ovr(F,a))[0];
  while(t.roster.length>=FR_MAX){const w=t.roster.slice().sort((a,b)=>FRX.ovr(F,a)-FRX.ovr(F,b))[0];FRX.cut(F,t.i,w)}
  t.roster.push(nw);F.fa.splice(F.fa.indexOf(nw),1);F.con[nw]={sal:Math.max(6,Math.round(FRX.ask(F,nw)*.8)),yrs:2};t.gm=nw;t.gmSince=F.season+1;
  let guard=0;while(FRX.pay(F,t)>FR_CAP&&t.roster.length>1&&guard++<8){const w=t.roster.filter(x=>x!==nw).sort((a,b)=>F.con[b].sal-F.con[a].sal)[0];FRX.cut(F,t.i,w)}
  FRX.news(F,CHX[nw].n+' is the new GM of '+t.n+'.');if(t.i===F.me)FRX.stint(F);else if(F.me2!=null&&t.i===F.me2)FRX.stint(F,1);else FRX.fill(F,t);return nw},
 fill(F,t){let guard=0;while(t.roster.length<5&&F.fa.length&&guard++<20){const room=FR_CAP-FRX.pay(F,t),c=F.fa.slice().sort((a,b)=>FRX.ovr(F,b)-FRX.ovr(F,a)).find(id=>FRX.ask(F,id)<=room)||F.fa.slice().sort((a,b)=>FRX.ask(F,a)-FRX.ask(F,b))[0];
   t.roster.push(c);F.fa.splice(F.fa.indexOf(c),1);F.con[c]={sal:Math.min(FRX.ask(F,c),Math.max(6,room)),yrs:1+(FRX.rnd()<.5?1:0)};FRX.news(F,t.n+' sign '+CHX[c].n+'.')}},
 resign(F,id,yrs){const t=F.teams[F.me],ask=FRX.ask(F,id);if(FRX.pay(F,t)-F.con[id].sal+ask>FR_CAP)return'OVER THE CAP';F.con[id]={sal:ask,yrs:Math.min(2,Math.max(1,yrs))};F.off.exp.splice(F.off.exp.indexOf(id),1);return''},
 letGo(F,id){FRX.cut(F,F.me,id);F.off.exp.splice(F.off.exp.indexOf(id),1);FRX.news(F,F.teams[F.me].n+' let '+CHX[id].n+' walk.')},
 canAdvance(F){const a=FRX.canAdv1(F);if(a||F.me2==null)return a;FRX.swapOwner(F);const b=FRX.canAdv1(F);FRX.swapOwner(F);return b?'PLAYER '+(2-(F.owner||0))+': '+b:''},
 canAdv1(F){const t=F.teams[F.me];return !t.gm?'HIRE A NEW GM FIRST':F.off.exp.length?'DEAL WITH EVERY EXPIRING CONTRACT FIRST':t.roster.length<5?'YOU NEED FIVE ON THE ROSTER':FRX.pay(F,t)>FR_CAP?'YOU ARE OVER THE CAP':''},
 nextSeason(F){F.teams.forEach(t=>{if(!FRX.hum(F,t.i))FRX.fill(F,t)});F.season++;FRX.startSeason(F)},
 career(F,id){const o=FRX.blank(),add=s=>{if(s)for(const k in o)o[k]+=s[k]||0};F.arch.forEach(a=>add(a.stats[id]));if(F.phase!=='off')add(F.stats[id]);return o}
};
if(typeof module!=='undefined')module.exports=Object.assign(module.exports||{},{FRX,FR_TEAMS,FR_AWARDS,FR_CAP});
