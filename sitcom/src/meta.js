/* ================================================================
   MISTAKE BAY - everything around the show. No DOM in here.
   The engine stays in charge of what happens. This file only LISTENS
   to the structured events the engine emits (E.emit / LE.Meta.on) and,
   for network orders, hands the engine a few circumstances to work
   with (LE.Meta.direct). It never writes dialogue.

     MEMORY     always on. Scene and episode memory are the engine's own
                (E.*). Here: RECURRING memories that fade unless they
                are brought back, and CANON for the big ones.
     ARCHIVE    always on. One bounded entry per episode.
     PREDICTIONS  optional (opt.bets). Markets are generated from the
                current state, priced from estimated probabilities, and
                resolved from events and state, never from the words.
     NETWORK    optional (opt.net). A simulated audience scores what
                actually happened; fans post about it; the player can
                place orders for the next episode.
   ================================================================ */
(function(){
const LE=globalThis.LE;
const M=LE.Meta={opt:{bets:false,net:false,notify:true,auto:false,chat:false},live:null,onChange:null,seq:0};
const nm=id=>(LE.CAST[id]||{}).name||id,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ping=(k,d)=>{if(M.onChange)try{M.onChange(k,d)}catch(e){}};
const GROUPS={absurd:'Absurd comedy',edgy:'Offensive and proud',character:'Here for the characters',chaos:'Chaos',satire:'Social satire',gags:'Running gags',heart:'The feelings people',experimental:'Weird episodes'};
M.GROUPS=GROUPS;
M.PREMS={scheme:'A get-rich scheme',coverup:'A cover-up',decree:"A Mayor's decree",viral:'Somebody goes viral',bet:'A bet that goes too far',baby:'They lose the baby',audit:'An audit',cult:'Somebody starts a religion',dead:'Somebody is legally dead',war:'The town picks sides',drug:'A miracle drug',friday:'A day with no H.R.',gen:'Let the town improvise it'};
M.TONES={chaos:['More chaos',{game:3,idea:3,job:2,drive:3,wreck:4}],heart:['More hanging out',{sesh:3,ft:3,wedding:3,date:4}],satire:['More satire',{pod:3,camp:3,feud:2,trial:3,dome:3,jshow:2,press:4}],weird:['Weirder',{game:3,pod:2,idea:2,soul:3,spawns:3,timeline:4,wheel:2,exile:4}]};
const TIERS=[[0,'Channel 6 Public Access'],[350,'Regional cable'],[800,'Basic cable, after midnight'],[1600,'Prime time'],[3200,'A streaming deal nobody understands']];
M.TIERS=TIERS;
const SEGQ={errands:'Will June go on an errand day tonight?',dianerage:'Will Trish crash out about Diane tonight?',beefpov:"Will we see a day from Beef's point of view tonight?",bropod:'Will Brick and Zeke record an episode of Bro and J tonight?',heist:"Will Brick and Zeke try to steal the Mayor's podium tonight?",bootcamp:'Will Brick put Zeke through bootcamp tonight?',bzsit:'Will Brick and Zeke babysit Saphhy tonight?',ridealong:'Will Zeke go on a plumbing job tonight?',lockdown:'Will the Dome lock everyone in the Gutter tonight?',fair:'Will it be the town fair tonight?',townphoto:'Will they take the town photo tonight?',flood:"Will the lake that isn't there come back tonight?",reality:'Will Channel 9 make a reality show about the town tonight?',debate:'Will Mort and the Mayor debate tonight?',mortmayor:'Will Mort run for Mayor tonight?',soulaudit:"Will Mort audit the Mayor's soul tonight?",saphday:'Will Trish spend the day with Saphhy tonight?',firstword:'Will Saphhy say something she learned in the Yukon tonight?',playdate:'Will Saphhy have a playdate tonight?',savtape:"Will Sav's tape come up tonight?",diane:'Will Diane do something in Trish\'s house tonight?',brickwife:"Will Brick's wife call tonight?",saphparents:"Will Saphhy's parents almost show up tonight?",channel9:'Will Channel 9 come to town tonight?',vet:'Will Beef end up at the vet tonight?',walk:'Will June and Zeke take Beef for a walk tonight?',bday:"Will it be Beef's birthday tonight?",otherdog:'Will Zeke bring home another dog tonight?',night3am:'Will we see June and Zeke at 3 a.m. tonight?',brotrip:'Will Brick and Zeke go on a bro trip tonight?',bzbet:'Will Brick and Zeke make a bet they both lose tonight?',alphatest:"Will Brick playtest Zeke's game tonight?",funeral:"Will Brick fake his own funeral tonight?",brotalk:'Will Brick and Zeke have a real talk on the roof tonight?',roast:'Will the town roast one of its own tonight?',groupchat:'Will somebody send the wrong thing to the group chat tonight?',swap:'Will two of them swap lives tonight?',potluck:'Will there be a potluck tonight?',blackout:'Will the Dome lose power tonight?',scoop:'Will June and Zeke go on an ice cream run tonight?',crashout:'Will a rude stranger make June crash out tonight?',redpill:'Will Zeke have to save Brick from the pill tonight?',hasbara:'Will Zeke be found at the Department of Explaining tonight?',hanukkah:'Will tonight have the Hanukkah party?',haters:"Will Mort and Brick hold Haters' Hour tonight?",biz:"Will Brick's current business move forward tonight?",meeting:'Will there be a town meeting tonight?',beefday:'Will Beef get his own scene tonight?',live:'Will Volt go live tonight?',clerk:"Will somebody visit the clerk's office tonight?",gary:'Will Gary say a whole sentence tonight?',vern:'Will Vern review the town tonight?',exile:'Will Mort tell the story of a timeline he was thrown out of tonight?',date:'Will June and Zeke attempt a date night tonight?',wheel:"Will Mort spin his Wheel of Fortune tonight?",timeline:'Will Mort show somebody another timeline tonight?',lines:'Will Brick call the lines tonight?',press:'Will the Mayor hold a press conference tonight?',wreck:'Will the Drain Daddies wreck a house tonight?',dome:'Will something happen at the edge of the Dome tonight?',garden:"Will anybody visit Mort's garden tonight?",jshow:"Will Brick host WHO'S THAT J? tonight?",wedding:'Will June and Zeke try to pick a wedding date tonight?',spawns:'Will there be a spawn report from Cache tonight?',drive:'Will Trish take somebody for a drive in the Yukon tonight?',soul:'Will anybody go down to Mort\'s cellar tonight?',trial:"Will the Mayor's hearing come up (and get postponed) tonight?",idea:'Will Brick pitch a business idea tonight?',game:'Will Zeke patch the game tonight?',pod:'Will somebody end up on a podcast tonight?',feud:'Will Mort and the Mayor have it out tonight?',job:'Will the Drain Daddies get a house call tonight?',sesh:'Will the crew light up tonight?',camp:'Will there be a campaign meeting tonight?',ft:'Will anybody FaceTime tonight?',sav:'Will the light come down tonight?'};
const SEGN={errands:"June's errand day",dianerage:'Trish versus Diane',beefpov:"a dog's day",bropod:'Bro and J',heist:'the heist',bootcamp:'bro bootcamp',bzsit:'the babysitting',ridealong:'the ride-along',lockdown:'the lockdown',fair:'the fair',townphoto:'the town photo',flood:'the flood',reality:'the reality show',debate:'the debate',mortmayor:'Mort for Mayor',soulaudit:'the soul audit',saphday:'a day with Saphhy',firstword:"Saphhy's first words",playdate:'the playdate',savtape:"Sav's tape",diane:'Diane',brickwife:"Brick's wife",saphparents:"Saphhy's parents",channel9:'Channel 9 in town',vet:'the vet',walk:'the walk',bday:"Beef's birthday",otherdog:'the other dog',night3am:'3 a.m.',brotrip:'a bro trip',bzbet:'the bet',alphatest:'the alpha test',funeral:"Brick's funeral",brotalk:'a bro talk',roast:'a roast',groupchat:'the group chat',swap:'a life swap',potluck:'the potluck',blackout:'a blackout',scoop:'an ice cream run',crashout:'a June crash-out',redpill:'the pill',hasbara:'the Department of Explaining',hanukkah:'the Hanukkah party',haters:"Haters' Hour",biz:"Brick's business",meeting:'a town meeting',beefday:"Beef's day",live:'a livestream',clerk:"the clerk's office",gary:'a Gary sentence',vern:"Vern's reviews",exile:'one of Mort\'s stories',date:'a date night',wheel:"Mort's wheel",timeline:'another timeline',lines:"Brick's betting lines",press:'a press conference',wreck:'a wrecked house',dome:'a Dome incident',garden:'a trip to the garden',jshow:"an episode of Who's That J?",wedding:'wedding planning',spawns:'a spawn report',drive:'a ride in the Yukon',soul:'a trip to the cellar',trial:'a hearing',idea:'a Brick idea',game:'a patch',pod:'a podcast',feud:'a Mort and Mayor fight',job:'a house call',sesh:'a sesh',camp:'a campaign meeting',ft:'a FaceTime',sav:'the light'};

M.SEGN=SEGN;
M.TYPEN={arcend:'Season arcs',war:'Ratings war',parlay:'Parlays',exit:'Walk-outs',seg:'Which segments run',combo:'Combos',ideawin:"Brick's ideas",runner:'Running jokes',gen:'Written or improvised',callback:'Callbacks',share:'Ratings',appr:"The Mayor's approval",top:'Who talks most',burn:'Who gets insulted',big:'Who gets the big laugh',enter:'Walk-ins',bro:"Brick's bros",goal:'Episode goals',next:'Who shows up next',fallout:'Falling out',worse:'Worse terms',brickwin:'Season: Brick',patchto:'Season: the game',apprx:'Season: approval',tape:"Season: Sav's tape",cnt:'Season: the town',bizend:"Season: Brick's business"};
function need(S){
 S.mem=S.mem||{rec:[],canon:[],n:0};
 S.stat=S.stat||{gy:4,gn:6,scn:20,ent:8,nobig:3,big:{},lines:{},share:[],bscn:4,bbro:30,top:{lead:16,foil:4,brick:1,other:1},up:5,down:5,eps:0};
 S.arch=S.arch||[];S.archOld=S.archOld||{n:0,best:null};
 S.bank=S.bank||{coin:1000,won:0,lost:0,n:0,hit:0,big:null,hist:[],long:[],refills:0,rivals:null};
 if(!S.net){const g={};for(const k in GROUPS)g[k]=1/8;S.net={budget:120,viewers:120,rating:0,ret:60,cult:5,contro:10,approval:55,fatigue:0,tier:0,pop:{},groups:g,scores:{},feed:[],awards:[],order:{},low:0,home:TIERS[0][1],pairs:{},lastSegs:[],lastPrems:[],cancels:0,eps:0,hist:[]}}
 return S}
M.need=need;
const mrng=(S,salt)=>LE.rng(((S.seed>>>0)^Math.imul(S.ep+1,40503)^salt)>>>0);

/* ---------------- memory ---------------- */
function addMem(S,o){const mm=S.mem;if(mm.rec.concat(mm.canon).some(x=>x.np===o.np))return;const it={id:'r'+(++mm.n),np:o.np,ep:S.ep,w:o.w||1,uses:0,who:o.who||[],kind:o.kind||''};
 if(o.canon){mm.canon.push(it);if(mm.canon.length>12)mm.canon.shift()}else{mm.rec.push(it);if(mm.rec.length>20){mm.rec.sort((a,b)=>b.w-a.w);mm.rec.length=20}}}
function fadeMem(S){const mm=S.mem;for(const x of mm.rec)x.w*=.78;mm.rec=mm.rec.filter(x=>x.w>=.3)}
/* the engine asks, once an episode, whether anybody brings up the past */
M.recall=function(S,R,DIR){need(S);if(DIR&&DIR.recall)return{id:'order',np:DIR.recall};const mm=S.mem,c=mm.rec.filter(x=>x.ep<S.ep).concat(mm.canon.filter(x=>x.ep<S.ep).map(x=>Object.assign({cn:1},x)));
 if(!c.length||!R.chance(.55))return null;const m=R.weighted(c,x=>x.cn?.45:x.w),real=mm.rec.find(x=>x.id===m.id);
 if(real){real.uses++;real.w+=.35;if(real.uses>=3)mm.rec.splice(mm.rec.indexOf(real),1)}/* a callback is good for three goes, then it is retired */
 return{id:m.id,np:m.np,kind:m.kind||'',who:m.who||[]}};
M.canRecall=S=>{need(S);return S.mem.rec.concat(S.mem.canon).some(x=>x.ep<S.ep)};

/* ---------------- predictions ---------------- */
const odds=p=>Math.max(1.05,Math.min(40,Math.round(.93/Math.max(p,.012)*20)/20));
function mk(def){const m=Object.assign({id:'m'+(++M.seq),st:'open',bet:null,res:null,tags:[]},def);let t=0;for(const o of m.opts)t+=o.p;for(const o of m.opts){o.p=clamp(o.p/(t||1),.015,.97);o.odds=odds(o.p)}return m}
const yn=(p,y,n)=>[{k:'y',t:y||'Yes',p},{k:'n',t:n||'No',p:1-p}];
function open(L,m){if(L.markets.filter(x=>x.st==='open').length>=8)return;L.markets.push(m);ping('new',m)}
const TRIG=.22;
const E0pace=(S,dir)=>{const b=(LE.LENGTHS[S.len]||LE.LENGTHS.std);return b/900<.6?.3:.55};
function segSim(S,dir){const r=mrng(S,911),N=400,K=['feud','ft','camp','job','sesh','idea','game','pod','soul','trial','drive','wedding','spawns','dome','garden','jshow','press','wreck','lines','wheel','timeline','date','exile','meeting','beefday','live','clerk','gary','vern','biz','haters','hasbara','hanukkah','redpill','scoop','crashout','roast','groupchat','swap','potluck','blackout','brotrip','bzbet','alphatest','funeral','brotalk','vet','walk','bday','otherdog','night3am','diane','brickwife','saphparents','channel9','savtape','debate','mortmayor','soulaudit','saphday','firstword','playdate','lockdown','fair','townphoto','flood','reality','bropod','heist','bootcamp','bzsit','ridealong','dianerage','beefpov','errands'],smp=[],sure=!S.segs.sav&&S.ep>=2;
 for(let i=0;i<N;i++){const got={},cnt=Object.assign({},S.segs),cold=dir.cold?dir.cold:r.chance(E0pace(S,dir))?r.pick(['sesh','job','ft','idea','game','pod','soul','dome','jshow','press','wreck','date']):null;if(cold){got[cold]=1;cnt[cold]=(cnt[cold]||0)+1}
  let ks=K.filter(k=>k!==cold);const cn=S.stat.crewN||[];let n;if(cn.length>=4){n=r.pick(cn);if((dir.segs||3)>3)n+=1;else if(dir.segs&&dir.segs<3)n=Math.min(n,dir.segs)}else n=Math.min(2,(dir.segs||3))-(r.chance(TRIG)?1:0);for(let j=0;j<n&&ks.length;j++){const k=j===0&&dir.seg&&ks.indexOf(dir.seg)>=0?dir.seg:r.weighted(ks,x=>LE.segWeight(S,x,dir,cnt));got[k]=1;cnt[k]=(cnt[k]||0)+1;ks=ks.filter(x=>x!==k)}
  if(sure||r.chance(.5)||(got.game&&r.chance(.35)))got.sav=1;smp.push(got)}
 return{p:k=>smp.filter(g=>g[k]).length/N,both:(a,b)=>smp.filter(g=>g[a]&&g[b]).length/N,sure}}
function startMarkets(S,E,L){const r=mrng(S,77),dir=E.dir||{},sim=segSim(S,dir),K=r.shuffle(['idea','game','pod','feud','job','sesh','camp','ft','soul','trial','drive','wedding','spawns','dome','garden','jshow','press','wreck','lines','wheel','timeline','date','exile','meeting','beefday','live','clerk','gary','vern','biz','haters','hasbara','hanukkah','redpill','scoop','crashout','roast','groupchat','swap','potluck','blackout','brotrip','bzbet','alphatest','funeral','brotalk','vet','walk','bday','otherdog','night3am','diane','brickwife','saphparents','channel9','savtape','debate','mortmayor','soulaudit','saphday','firstword','playdate','lockdown','fair','townphoto','flood','reality','bropod','heist','bootcamp','bzsit','ridealong','dianerage','beefpov','errands']);
 let n=0;for(const k of K){const p=sim.p(k);if(p>.1&&p<.9&&n<2){n++;open(L,mk({q:SEGQ[k],dur:'ep',type:'seg',k,tags:[k],opts:yn(p)}))}}
 if(!sim.sure){const p=sim.p('sav');open(L,mk({q:SEGQ.sav,dur:p<.15?'long':'ep',type:'seg',k:'sav',tags:['sav'],opts:yn(p)}))}
 {const a=K[2],b=K[3],p=sim.both(a,b);if(p>.02)open(L,mk({q:'Combo: both '+SEGN[a]+' and '+SEGN[b]+' tonight?',dur:'combo',type:'combo',ks:[a,b],seen:{},tags:[a,b],opts:yn(p,'Both happen','Not both')}))}
 if(r.chance(.5)||dir.premise){let t=0;const w=LE.RUNNERS.map(x=>{const v=1/(1+(S.gags[x.id]||0));t+=v;return v});open(L,mk({q:"Which running joke comes back tonight?",dur:'ep',type:'runner',opts:LE.RUNNERS.map((x,i)=>({k:x.id,t:x.name[0].toUpperCase()+x.name.slice(1),p:w[i]/t}))}))}
 else open(L,mk({q:"Is tonight's plot one of the written ones, or does the town improvise it?",dur:'ep',type:'gen',opts:[{k:'wr',t:'Written',p:.5},{k:'gen',t:'Improvised',p:.5}]}));
 if(M.canRecall(S)&&!dir.recall)open(L,mk({q:'Will somebody bring up an old episode tonight?',dur:'ep',type:'callback',opts:yn(.55)}));
 if(r.chance(.5)){const sh=S.stat.share.slice().sort((a,b)=>a-b),line=sh.length>=3?sh[Math.floor(sh.length/2)]+.05:14.55;open(L,mk({q:"Tonight's audience share: over or under "+line.toFixed(2)+'?',dur:'ep',type:'share',line,opts:[{k:'over',t:'Over',p:.5},{k:'under',t:'Under',p:.5}]}))}
 else{const u=S.stat.up/(S.stat.up+S.stat.down);open(L,mk({q:"The Mayor's approval is "+S.town.approval+"%. Up or down by the credits?",dur:'ep',type:'appr',opts:[{k:'up',t:'Up',p:u},{k:'down',t:'Down',p:1-u}]}))}}
function titleMarkets(S,E,L,e){const T=S.stat.top,t=T.lead+T.foil+T.brick+T.other,o=[{k:'lead',id:e.lead,t:nm(e.lead),p:T.lead/t},{k:'foil',id:e.foil,t:nm(e.foil),p:T.foil/t}];
 if(e.lead!=='brick'&&e.foil!=='brick')o.push({k:'brick',id:'brick',t:'Brick',p:T.brick/t});o.push({k:'other',t:'Somebody else',p:(T.other+(o.length<3?T.brick:0))/t});
 open(L,mk({q:'Who gets the most lines tonight?',dur:'ep',type:'top',opts:o}));
 if(e.lead&&e.foil&&e.lead!==e.foil){const rk=e.lead<e.foil?e.lead+'|'+e.foil:e.foil+'|'+e.lead,w=S.stat.pw||[9,20];open(L,mk({q:'Will '+nm(e.lead)+' and '+nm(e.foil)+' end tonight on worse terms than they started?',dur:'ep',type:'worse',rk,sum:0,tags:['worse'],opts:yn(w[0]/w[1],'Worse terms','Same or better')}))}}
function sceneMarkets(S,E,L,e){if(e.mode==='ft')return;const r=mrng(S,E.evn*13+5),on=e.on.filter(id=>LE.CAST[id]&&!LE.CAST[id].silent),St=S.stat,kinds=r.shuffle(['burn','big','enter','bro','next','fallout','exit']);let n=0;
 for(const k of kinds){if(n>=(r.chance(.35)?2:1))break;
  if(k==='burn'&&on.length>=3){n++;open(L,mk({q:'Who gets insulted next?',dur:'now',type:'burn',tags:['burn'],opts:on.slice(0,5).map(id=>{let w=1;for(const o of on)if(o!==id){const rk=o<id?o+'|'+id:id+'|'+o;w+=Math.max(0,-(S.rel[rk]||0))*.25}return{k:id,t:nm(id),p:w}})}))}
  else if(k==='big'&&on.length>=2){n++;const none=clamp(St.nobig/St.scn*.75,.04,.5),o=on.slice(0,4).map(id=>({k:id,t:nm(id),p:((St.big[id]||0)+2)/((St.lines[id]||0)+30)}));let t=0;for(const x of o)t+=x.p;const rest=on.length>4?.09:.05;for(const x of o)x.p=x.p/t*(1-none-rest);
   o.push({k:'other',t:'Somebody else',p:rest},{k:'none',t:'Nobody, this scene',p:none});open(L,mk({q:'Who lands the next big laugh?',dur:'now',type:'big',tags:['big'],opts:o}))}
  else if(k==='enter'){n++;open(L,mk({q:'Will anybody else walk into this scene?',dur:'scene',type:'enter',tags:['enter'],opts:yn(clamp(St.ent/St.scn,.06,.9))}))}
  else if(k==='next'&&L.x.prevOn){n++;const cand=LE.CAST_IDS.filter(id=>!LE.CAST[id].silent||id==='gary'),id=r.pick(cand),inn=e.on.indexOf(id)>=0,b=nxStat(S,id)[inn?'s':'c'];
   open(L,mk({q:inn?'Will '+nm(id)+' still be around in the next scene?':'Will '+nm(id)+' turn up in the next scene?',dur:'scene',type:'next',who:id,tags:['next'],opts:yn(b[0]/b[1])}))}
  else if(k==='exit'&&on.length>=2){n++;const f=St.exs||[1,8];open(L,mk({q:'Will anybody walk out before this scene ends?',dur:'scene',type:'exit',tags:['exit'],opts:yn(f[0]/f[1],'Somebody walks out','Everybody stays')}))}
  else if(k==='fallout'&&on.length>=2){n++;const f=St.fo||[2,10];open(L,mk({q:'Will two of them fall out with each other before this scene ends?',dur:'scene',type:'fallout',tags:['fallout'],opts:yn(f[0]/f[1],'Yes, somebody falls out','No, they hold it together')}))}
  else if(k==='bro'&&e.on.indexOf('brick')>=0){n++;const line=Math.max(1,Math.round(St.bbro/St.bscn))-.5;open(L,mk({q:"Brick says 'bro' over or under "+line+' times before the scene changes?',dur:'scene',type:'bro',b0:e.bro,line,tags:['bro'],opts:[{k:'over',t:'Over',p:.5},{k:'under',t:'Under',p:.5}]}))}}}
/* what an event means for one market: a winning key, '__exp', or nothing yet */
function resolve(m,e,S,E){const t=e.t;switch(m.type){
 case'seg':if(t==='seg'&&e.k===m.k)return'y';if(t==='act2'||t==='end')return'n';break;
 case'combo':if(t==='seg'&&m.ks.indexOf(e.k)>=0){m.seen[e.k]=1;if(m.ks.every(k=>m.seen[k]))return'y'}if(t==='act2'||t==='end')return'n';break;
 case'ideawin':if(t==='idea')return e.win?'y':'n';if(t==='end')return'__exp';break;
 case'runner':if(t==='runner'&&e.i===0)return e.id;if(t==='end')return'__exp';break;
 case'gen':if(t==='title')return e.gen?'gen':'wr';if(t==='end')return'__exp';break;
 case'callback':if(t==='callback')return'y';if(t==='end')return'n';break;
 case'share':if(t==='end')return e.share>m.line?'over':'under';break;
 case'appr':if(t==='end')return e.appr1>e.appr0?'up':e.appr1<e.appr0?'down':'__void';break;
 case'top':if(t==='end'){const o=m.opts.find(x=>x.id===e.top);return o?o.k:'other'}break;
 case'burn':if(t==='burn'&&m.opts.some(o=>o.k===e.to))return e.to;if(t==='scene'||t==='end')return'__exp';break;
 case'big':if(t==='line'&&e.sfx==='biglaugh')return m.opts.some(o=>o.k===e.who)?e.who:'other';if(t==='scene'||t==='end')return'none';break;
 case'enter':if(t==='enter'&&!e.couch)return'y';if(t==='scene'||t==='end')return'n';break;
 case'goal':if(t==='goalres')return e.win?'y':'n';if(t==='end')return'__exp';break;
 case'bro':if(t==='scene'||t==='end')return(E.bro-m.b0)>m.line?'over':'under';break;
 case'exit':if(t==='exit'&&!e.couch)return'y';if(t==='scene'||t==='end')return'n';break;
 case'next':if(t==='scene')return e.on.indexOf(m.who)>=0?'y':'n';if(t==='end')return'__exp';break;
 case'fallout':if(t==='rel'&&e.d<0)return'y';if(t==='scene'||t==='end')return'n';break;
 case'worse':if(t==='rel'&&e.k===m.rk)m.sum+=e.d;if(t==='end')return m.sum<0?'y':'n';break}}
/* how often somebody who is (s) or is not (c) in a scene is in the next one */
function nxStat(S,id){const N=S.stat.nx=S.stat.nx||{};return N[id]=N[id]||{s:[3,5],c:[1,6]}}
function longResolve(m,S){const T=S.town;switch(m.type){
 case'brickwin':if(((T.brick||{}).w||0)>m.w0)return'y';if(S.ep>=m.until)return'n';break;
 case'patchto':if((T.patch||0)>=m.target)return'y';if(S.ep>=m.until)return'n';break;
 case'apprx':if(S.ep>=m.until)return T.approval>m.x?'y':'n';break;
 case'tape':if((T.tape||0)>=7)return'y';if(S.ep>=m.until)return'n';break;
 case'cnt':if((T[m.key]||0)>m.v0)return'y';if(S.ep>=m.until)return'n';break;
 case'arcend':{const h=(S.arcHist||[]).find(z=>z.id===m.arcId&&z.season===m.season);if(h)return h.win?'y':'n';if(S.ep>=m.until)return'__exp';break}
 case'bizend':{const g=T.bizlog||{};if((g.w||0)>m.w0)return'sell';if((g.l||0)>m.l0)return'close';if(S.ep>=m.until)return'__exp';break}}}
/* town counters the long markets can ask about: [key, question] */
const CNT=[['crashes','Will a rude stranger make June crash out by the end of episode {u}?'],['scoops','Will June and Zeke go on an ice cream run by the end of episode {u}?'],['wife','Will Brick mouth off to his wife again by the end of episode {u}?'],['garys','Will Gary say a whole sentence by the end of episode {u}?'],['wheel',"Will Mort spin the Wheel of Fortune by the end of episode {u}?"],['jshow',"Will Brick host WHO'S THAT J? by the end of episode {u}?"],['junepct',"Will Zeke get June even one point further onto the Mayor's side by the end of episode {u}?"],['hates',"Will Mort and Brick hold Haters' Hour by the end of episode {u}?"],['dates','Will June and Zeke attempt a date night by the end of episode {u}?']];
function trStat(S,k){const t=S.stat.tr=S.stat.tr||{};return t[k]=t[k]||[1,6]}
function newLong(S){const r=mrng(S,3301),T=S.town,B=S.bank,bz=T.biz,k=r.pick(['brickwin','patchto','apprx','tape','cnt','cnt','bizend','arcend','arcend'].filter(t=>(t!=='arcend'||S.arcs&&S.arcs.list.some(a=>!a.res&&!B.long.some(z=>z.type==='arcend'&&z.arcId===a.id&&z.st==='open')))&&!B.long.some(m=>m.type===t&&m.st==='open')&&(t!=='tape'||(T.tape||0)<7)&&(t!=='bizend'||bz&&bz.stage>=1&&bz.stage<=3)));if(!k)return;const u=S.ep+3;let m;
 if(k==='arcend'){const ar=S.arcs.list.find(a=>!a.res&&!B.long.some(z=>z.type==='arcend'&&z.arcId===a.id&&z.st==='open')),A=LE.ARCS[ar.id],SL=LE.SEASON_LEN,fin=S.arcs.season*SL;m={q:'Season arc: will "'+A.name+'" pay off by the finale (episode '+fin+')?',type:k,arcId:ar.id,season:S.arcs.season,until:fin,opts:yn(Math.min(.6,.2+.13*Math.min(3,ar.stage+Math.max(0,fin-S.ep)*.27)))}}
 else if(k==='cnt'){const c=r.pick(CNT),q=trStat(S,c[0]),p=q[0]/q[1];m={q:c[1].replace('{u}',u),type:k,key:c[0],v0:T[c[0]]||0,opts:yn(1-Math.pow(1-p,3))}}
 else if(k==='bizend'){const g=T.bizlog||{},w=g.w||0,l=g.l||0;m={q:"Brick's business, "+bz.name+': does it end in a sale or does it close?',type:k,w0:w,l0:l,opts:[{k:'sell',t:'Somebody buys it',p:(w+1)/(w+l+3)},{k:'close',t:'It closes',p:(l+2)/(w+l+3)}]}}
 else 
 if(k==='brickwin')m={q:'Will one of Brick\'s ideas actually work by the end of episode '+u+'?',type:k,w0:(T.brick||{}).w||0,opts:yn(1-Math.pow(1-.42*.3,3))};
 else if(k==='patchto'){const tg=(T.patch||0)+2;m={q:"Will Zeke's game reach patch 0."+tg+' by the end of episode '+u+'?',type:k,target:tg,opts:yn(.34)}}
 else if(k==='apprx'){const x=clamp(Math.round(T.approval/5)*5,20,80);m={q:"Will the Mayor's approval be above "+x+'% after episode '+u+'?',type:k,x,opts:yn(T.approval>x+4?.7:T.approval<x-4?.25:.47)}}
 else m={q:'Long shot: will Sav finish his whole seven-track tape by the end of episode '+(S.ep+5)+'?',type:k,opts:yn(clamp(.03+(T.tape||0)*.06,.03,.6))};
 m=mk(Object.assign(m,{dur:k==='tape'||k==='bizend'||k==='arcend'?'long':'multi',until:k==='tape'?S.ep+5:k==='bizend'?S.ep+12:k==='arcend'?m.until:u,born:S.ep}));B.long.push(m);ping('new',m)}
function settle(S,L,m,k){m.res=k;const B=S.bank;parlayLeg(S,L,m,k);if(!m.bet){m.st=k==='__void'?'void':k==='__exp'?'expired':'closed';return}
 const b=m.bet,h={ep:S.ep,q:m.q,pick:b.t,stake:b.stake,pay:0,st:''};
 if(k==='__void'||k==='__exp'){B.coin+=b.stake;m.st=h.st=k==='__void'?'void':'expired';h.pay=b.stake}
 else if(k===b.k){const pay=Math.round(b.stake*b.odds);B.coin+=pay;B.won+=pay-b.stake;B.n++;B.hit++;m.st=h.st='won';h.pay=pay;if(!B.big||pay>B.big.pay)B.big={pay,q:m.q,pick:b.t,ep:S.ep,odds:b.odds};if(L&&L.x){L.x.bw++;L.x.bnet+=pay-b.stake}}
 else{B.lost+=b.stake;B.n++;m.st=h.st='lost';if(L&&L.x){L.x.bl++;L.x.bnet-=b.stake}}
  h.type=m.type;if(h.st==='won'||h.st==='lost'){const bt=B.byType=B.byType||{},z=bt[m.type]=bt[m.type]||[0,0];z[1]++;if(h.st==='won'){z[0]++;B.streak=(B.streak||0)+1;B.bestStreak=Math.max(B.bestStreak||0,B.streak)}else B.streak=0}
 h.ans=(m.opts.find(o=>o.k===k)||{}).t||'';B.hist.unshift(h);if(B.hist.length>40)B.hist.length=40;ping(m.st,m)}
/* ---------------- parlays: two to four outcomes from any open markets, all or nothing ---------------- */
const PMARGIN=.9,pOdds=os=>Math.min(500,Math.round(os.reduce((a,b)=>a*b,1)*(os.length>1?PMARGIN:1)*100)/100);
M.parlayOdds=function(S,legs){const ms=M.markets(S),os=[];for(const l of legs){const m=ms.find(x=>x.id===l.m),o=m&&m.opts.find(z=>z.k===l.k);if(!o)return 0;os.push(o.odds)}return pOdds(os)};
M.parlay=function(S,legs,stake){need(S);const B=S.bank,ms=M.markets(S);stake=Math.floor(stake);if(!legs||legs.length<2||legs.length>4)return'legs';if(new Set(legs.map(l=>l.m)).size!==legs.length)return'legs';
 const out=[];for(const l of legs){const m=ms.find(x=>x.id===l.m);if(!m||m.st!=='open')return'closed';const o=m.opts.find(z=>z.k===l.k);if(!o)return'closed';out.push({m:m.id,k:l.k,t:o.t,q:m.q,odds:o.odds,type:m.type,st:'open'})}
 if(!(stake>=1)||B.coin<stake)return'broke';B.coin-=stake;const p={id:'p'+(++M.seq),legs:out,stake,odds:pOdds(out.map(l=>l.odds)),st:'open',ep:S.ep};B.parlays=(B.parlays||[]).concat([p]);ping('bet',p);return'ok'};
const inParlay=(S,id)=>(S.bank.parlays||[]).some(p=>p.st==='open'&&p.legs.some(l=>l.m===id&&l.st==='open'));
function parlayLeg(S,L,m,k){const B=S.bank;for(const p of B.parlays||[]){if(p.st!=='open')continue;let hit=false;for(const l of p.legs)if(l.m===m.id&&l.st==='open'){hit=true;l.st=k==='__void'||k==='__exp'?'void':k===l.k?'won':'lost'}if(!hit)continue;
  const q='PARLAY: '+p.legs.map(l=>l.t).join(' + '),h={ep:S.ep,q,pick:p.legs.length+' legs',stake:p.stake,pay:0,st:'',type:'parlay'};
  if(p.legs.some(l=>l.st==='lost')){p.st='lost';B.lost+=p.stake;B.n++;B.streak=0;h.st='lost'}
  else if(p.legs.every(l=>l.st!=='open')){const won=p.legs.filter(l=>l.st==='won');if(!won.length){p.st='void';B.coin+=p.stake;h.st='void';h.pay=p.stake}else{p.odds=pOdds(won.map(l=>l.odds));const pay=Math.round(p.stake*p.odds);B.coin+=pay;B.won+=pay-p.stake;B.n++;B.hit++;B.streak=(B.streak||0)+1;B.bestStreak=Math.max(B.bestStreak||0,B.streak);p.st='won';h.st='won';h.pay=pay;if(!B.big||pay>B.big.pay)B.big={pay,q,pick:won.length+' legs',ep:S.ep,odds:p.odds}}}
  if(h.st){const bt=B.byType=B.byType||{},z=bt.parlay=bt.parlay||[0,0];if(h.st!=='void'){z[1]++;if(h.st==='won')z[0]++}B.hist.unshift(h);if(B.hist.length>40)B.hist.length=40;if(L&&L.x&&h.st!=='void'){if(h.st==='won'){L.x.bw++;L.x.bnet+=h.pay-p.stake}else{L.x.bl++;L.x.bnet-=p.stake}}ping(h.st,{q,bet:{stake:p.stake,odds:p.odds}})}}
 const open=(B.parlays||[]).filter(p=>p.st==='open'),done=(B.parlays||[]).filter(p=>p.st!=='open').slice(-6);B.parlays=done.concat(open)}
/* which open markets a couch action materially interferes with */
const VOID={ctx:['enter','burn','big','next','exit','bro','fallout'],kick:['exit'],makeup:['fallout','worse'],feud:['fallout','worse'],fight:['burn','big','bro','fallout','worse'],walkin:['enter','burn','big'],patch:['big','bro','game'],ft:['ft','big','bro'],booth:[],conf:[]};
const CHAL=[['fightwith',220,x=>'Start a fight with '+nm(x)+' in it'],['patch2',180,()=>'Get Zeke to patch the game twice tonight'],['walk3',160,()=>'Make three people walk in tonight'],['boothsesh',260,()=>'Throw to the booth in the middle of a sesh'],['four',200,()=>'Fire four couch actions inside one scene'],['makeup2',170,()=>'Make people make up twice tonight'],['rant2',190,()=>'Make two people lose their shit tonight'],['dabsesh',150,()=>'Rip a dab in the middle of a sesh'],['kickx',200,x=>'Throw somebody out of a scene '+nm(x)+' is in'],['confessx',230,x=>'Get '+nm(x)+' to confess something (press Somebody confesses right after they talk)']];
function newChal(S){const r=mrng(S,515),c=r.pick(CHAL),x=r.pick(LE.TALKERS);return{type:c[0],reward:c[1],x,q:c[2](x),st:'open',n:0}}
function chalEvent(S,L,e){const c=L.chal;if(!c||c.st!=='open')return;let win=false;
 if(c.type==='fightwith'&&e.t==='fight'&&(e.a===c.x||e.b===c.x))win=true;
 if(c.type==='patch2'&&e.t==='patch'&&e.couch&&++c.n>=2)win=true;
 if(c.type==='walk3'&&e.t==='enter'&&e.couch&&++c.n>=3)win=true;
 if(c.type==='boothsesh'&&e.t==='couch'&&e.kind==='booth'&&e.mode==='sesh')win=true;
 if(c.type==='four'&&e.t==='couch'&&L.x.scn&&L.x.scn.couch>=4)win=true;
 if(c.type==='makeup2'&&e.t==='couch'&&e.kind==='makeup'&&++c.n>=2)win=true;
 if(c.type==='rant2'&&e.t==='couch'&&e.kind==='rant'&&++c.n>=2)win=true;
 if(c.type==='dabsesh'&&e.t==='couch'&&e.kind==='dab'&&e.mode==='sesh')win=true;
 if(c.type==='confessx'&&e.t==='confess'&&e.who===c.x)win=true;
 if(c.type==='kickx'&&e.t==='couch'&&e.kind==='kick'&&(L.x.on||[]).indexOf(c.x)>=0)win=true;
 if(win){c.st='won';S.bank.coin+=c.reward;S.bank.hist.unshift({ep:S.ep,q:'CHALLENGE: '+c.q,pick:'done',stake:0,pay:c.reward,st:'won'});L.x.bw++;L.x.bnet+=c.reward;ping('chal',c)}else if(e.t==='end')c.st='expired'}
/* BRICK'S BOOK: props he calls on the show, priced from the same estimates as every other market */
M.book=function(S,E){need(S);const St=S.stat,out=[],seen=t=>E.ev.some(v=>v.t===t);
 if(E.goal&&E.goalWin===undefined)out.push({type:'goal',p:(St.gy||4)/((St.gy||4)+(St.gn||6)),q:'Will '+nm(E.roles.lead)+' manage to '+E.goal+' tonight?',say:nm(E.roles.lead)+' actually gets to '+E.goal,y:'Somehow, yes',n:'No'});
 {const sh=St.share.slice().sort((a,b)=>a-b),line=sh.length>=3?sh[Math.floor(sh.length/2)]+.05:14.55;out.push({type:'share',line,p:.5,q:"Tonight's audience share: over "+line.toFixed(2)+'?',say:'the ratings come in over '+line.toFixed(1),y:'Over',n:'Under',ky:'over',kn:'under'})}
 {const u=St.up/(St.up+St.down);out.push({type:'appr',p:u,q:"The Mayor's approval ("+S.town.approval+'%) is up by the credits?',say:"the Mayor's numbers go UP",y:'Up',n:'Down',ky:'up',kn:'down'})}
 if(!seen('callback')&&!seen('act2')&&M.canRecall(S))out.push({type:'callback',p:.55,q:'Will somebody bring up an old episode tonight?',say:'somebody drags up old business',y:'Yes',n:'No'});
 if(!seen('act2')&&!E.ev.some(v=>v.t==='seg'&&v.k==='sav')&&!(!S.segs.sav&&S.ep>=2))out.push({type:'seg',k:'sav',p:.5,q:'Will the light come down tonight?',say:'the calm guy shows up in the light',y:'Yes',n:'No'});
 return out};
M.bet=function(S,id,k,stake){need(S);const L=M.live,m=((L&&L.markets)||[]).concat(S.bank.long).find(x=>x.id===id);if(!m||m.st!=='open'||m.bet)return'closed';stake=Math.floor(stake);if(!(stake>=1)||S.bank.coin<stake)return'broke';
 const o=m.opts.find(x=>x.k===k);if(!o)return'closed';S.bank.coin-=stake;m.bet={k,stake,odds:o.odds,t:o.t};ping('bet',m);return'ok'};
M.refill=function(S){need(S);S.bank.sfree=(S.bank.sfree||0)+Math.max(0,1000-S.bank.coin);S.bank.coin=Math.max(S.bank.coin,1000);S.bank.refills++;ping('bank')};
M.markets=S=>{need(S);const L=M.live;return((L&&L.markets)||[]).concat(S.bank.long)};
M.board=function(S){need(S);const B=S.bank,rows=Object.entries(B.rivals||{}).map(e=>({u:e[0],coin:e[1]}));rows.push({u:'YOU (the couch)',coin:B.coin,me:1});return rows.sort((a,b)=>b.coin-a.coin)};

/* ---------------- the audience ---------------- */
const FANS=[{u:'@domewatcher',g:'satire',fav:'glenn',tic:' the lid is not temporary.'},{u:'@brickhive',g:'chaos',fav:'brick',tic:' BRO.'},{u:'@june_did_nothing_wrong',g:'character',fav:'june',tic:' filing this.'},{u:'@row_k_forever',g:'heart',fav:'rhett',tic:' ...nine. ten. eleven.'},{u:'@dale_was_here',g:'gags',fav:'gary',tic:' (he still is.)'},{u:'@mortposting',g:'edgy',fav:'mort',tic:' meat.'},{u:'@patchnotes_enjoyer',g:'experimental',fav:'zeke',tic:' (not a bug)'},{u:'@kevin_the_hot_dog',g:'absurd',fav:'vern',tic:' one star. i loved it.'},{u:'@firsttimewatcher',g:'character',fav:'trish',tic:' is it always like this?'},{u:'@cancel_this_show',g:'edgy',fav:'cache',tic:' i will be watching next week to stay mad.',hater:1}];
M.FANS=FANS;
function newNote(S,N,x,r){const pk=Object.keys(N.pop).filter(id=>LE.TALKERS.indexOf(id)>=0),lo=pk.sort((a,b)=>N.pop[a]-N.pop[b])[0]||r.pick(LE.TALKERS),opts=[];
 opts.push({k:'more',id:lo,t:'More '+nm(lo)+'. The focus group asked who '+nm(lo)+' was. Give them a reason to know.'});
 if(N.fatigue>25)opts.push({k:'fresh',t:'Stop repeating yourselves. Same bits, different shirts. Surprise us.'});
 if(N.contro>55)opts.push({k:'calm',t:'Standards and Practices called. Twice. Keep the swear jar under five tonight.'});
 opts.push({k:'laughs',t:'We need laughs. Big ones. Six of them, minimum. Our accountant is sad.'});
 opts.push({k:'heart',t:'Make us feel something. The parents group likes a hug.'});
 const sk=r.pick(Object.keys(SEGN).filter(k=>(S.segs[k]||0)<2));if(sk&&N.tier>=1)opts.push({k:'seg',seg:sk,t:'Do '+SEGN[sk]+'. A sponsor asked for it by name. We did not ask why.'});
 const o=r.pick(opts);o.ep=S.ep+1;o.from=r.pick(['the network','a vice president of comedy','legal, somehow','the sponsor','an intern with authority']);ping('note',o);return o}
function noteMet(nt,S,E,x,tot,fat){switch(nt.k){case'more':return(x.lines[nt.id]||0)/tot>=.13;case'fresh':return fat<.2;case'calm':return E.swears<5;case'laughs':return Object.values(x.big).reduce((a,b)=>a+b,0)>=6;case'heart':return E.m.heart>=2||x.aww>0;case'seg':return x.segs.indexOf(nt.seg)>=0}return false}
const POST={
 errands:[()=>'"you\'re going to negotiate with a woman who is half clean?" june for mayor',()=>'june asking where number four is. nobody has ever met four. I need to meet four.'],
 dianerage:[()=>'trish calling a towel swan "a threat" is the most real thing ever said on television',()=>'diane replying "ok! 💕" to four paragraphs and a threat. diane is the strongest character on this show.'],
 beefpov:[()=>'beef thinking "bro" is his second name. I am sobbing.',()=>'the dog\'s day episode. everything is legs. this show is art.'],
 heist:[()=>'the mayor\'s podium has a mini fridge in it. this changes everything.',()=>'he caught them and gave brick a cigar. this is the healthiest relationship in town.'],
 bzsit:[()=>'brick not moving for two hours because the baby fell asleep on him. I am DESTROYED.',()=>'"she\'s a good little J, bro." crying.'],
 bropod:[()=>'I am one of the three listeners of Bro and J and I will not be taking criticism',()=>'zeke\'s mom calling in to say "both of you" and hanging up. peak.'],
 ridealong:[()=>'zeke fixed a pipe FIRST TRY. gary said huh. that is a standing ovation from gary.',()=>'"it\'s always warm, that\'s how you know it\'s alive" I will never recover'],
 lockdown:[()=>'the mayor using brick as a pillow during the lockdown. neither will ever know. WE know.',()=>'gary said one nice thing about everybody and then went to sleep. nobody could follow it. legend.'],
 flood:[()=>'"...turned it off." what did gary turn off. WHAT IS UNDER THE TOWN.',()=>'gary reached into a manhole up to the shoulder and fixed the lake. I need him to fix my life.'],
 fair:[()=>'mort and the mayor stuck at the top of the ferris wheel holding hands. canon.',()=>'gary won best booth without having a booth. this is the gary show.'],
 reality:[()=>'channel 9 made a reality show about mistake bay and it is more popular than mistake bay. I am losing my mind.',()=>'the villain edit asked for by the robot. iconic.'],
 firstword:[()=>'the baby said it. THE BABY SAID IT. and mort clapped.',()=>'"she gets it from the yukon" is the best excuse ever written'],
 debate:[()=>'june throwing the bell is the most presidential thing anyone in this town has done',()=>'"you\'re a coat rack in two" I am deceased'],
 mortmayor:[()=>'beef was mayor for eleven minutes and it was the best administration in mistake bay history',()=>'mort\'s campaign ad just zooming on his face with a hum. vote mort.'],
 playdate:[()=>'saphhy demolished a sandcastle like a mob enforcer. trish has retired the yukon.',()=>'not the hot dog brayden. a different brayden. this show.'],
 war9:[()=>'gary ended a network war with two words. "go home." I would follow that man into the lake that isn\'t there.',()=>'the crossover war was the highest rated night in fictional television history and beef bit chad lakeview'],
 savtape:[(d)=>d.party?'SAV FINISHED THE TAPE. a realtor finished a seven-track tape before zeke finished a door.':'new sav track just dropped and it is about escrow and I have it on repeat',()=>'the calm guy in the light is the only person on this show with his life together'],
 arcend:[(d)=>d.win?'"'+d.name.toLowerCase()+'" PAID OFF. a whole season. I am a wreck.':'"'+d.name.toLowerCase()+'" did not happen and honestly that is the most realistic thing on this show',()=>'season arcs on a show with no writers. explain that.'],
 diane:[()=>'we will never see diane\'s face and that is the best decision this show has made',()=>'diane folding the good towels perfectly as a threat. icon.'],
 channel9:[()=>'channel 9 coming to town to get slapped by gary. GOOD.',()=>'chad lakeview walking into the lake that isn\'t there. iconic.'],
 saphparents:[()=>'saphhy\'s parents sending a teddy bear to her birthday. I am going to throw up.',()=>'"gramma. yukon. go." first words. trish raised her. trish IS the parent.'],
 brickwife:[()=>'"bartholomew." one word. he folded instantly. she is the strongest character on this show and we have never seen her.',()=>'mort knowing brick\'s wife by name is the scariest thing that has happened in this town'],
 vet:[(d)=>'beef ate '+d.what+' and I have never related to anyone more',()=>'zeke threatening to sue god over a beagle is the most zeke thing ever'],
 otherdog:[(d)=>'beef facing the wall when '+d.name+' came home. I sobbed. I am a grown man.',()=>'"it\'s not a second dog, it\'s DLC" I am screaming'],
 bday:[()=>'he ate the whole cake during the photo. there is a PHOTO of him eating the cake. legend.',()=>'trish matching sweaters with the dog. the most wholesome thing this cursed show has done.'],
 night3am:[()=>'the 3am episode. "you\'re not broken" is the most romantic line on television',()=>'beef taking up two thirds of the bed. me and my dog. every night.'],
 walk:[()=>'beef picks the route. beef has always picked the route.',()=>'the walk episode is the only twelve minutes of peace this town has ever had'],
 funeral:[()=>'brick faked his own funeral and six people came. one of them was DALE. who is dale. WHO IS DALE.',()=>'zeke calling brick "the dumbest man I have ever loved" at his fake funeral is the most romantic thing on television'],
 alphatest:[()=>'"a hate crime against fun" is the only game review I trust now',()=>'the pause menu works. THE PAUSE MENU WORKS. I am so proud of zeke.'],
 brotrip:[(d)=>'they drove to '+d.where+' and gary said one word the entire time. "out." perfect episode.',()=>'gary driving with his head out the window like a dog is my new lock screen'],
 bzbet:[()=>'zeke lasted eleven seconds without mentioning the mayor. ELEVEN.',()=>'brick saying bro three times in one sentence while trying not to say bro. a genius.'],
 brotalk:[()=>'the roof episode. brick asking if zeke would cry. I am not okay.',()=>'two idiots on a roof being honest for nine seconds is peak television'],
 roast:[(d)=>'the roast of '+nm(d.who).toLowerCase()+' was a hate crime and I was laughing the whole time',()=>'nobody gets out of a roast clean. except gary. gary is fireproof.'],
 blackout:[()=>'the blackout episode broke me. vern gives the town four stars?? in the DARK??',()=>'everyone said one true thing in the dark and then pretended it never happened. this is my family.'],
 potluck:[()=>'what was gary\'s dish. WHAT WAS IT. I need to know.',()=>'brick brought the word meat on a card. iconic.'],
 groupchat:[()=>'the group chat episode is too real. I have left three chats since.',()=>'whoever is in THE ONES WE DON\'T INVITE, I want in.'],
 swap:[(d)=>nm(d.a).toLowerCase()+' and '+nm(d.b).toLowerCase()+' swapping lives was the best thing this show has ever done and I need it every week',()=>'the swap proved everybody in this town is in the wrong job. except gary.'],
 scoop:[(d)=>'june is '+(d.pct||0)+'% converted. zeke is keeping a chart. june MADE the chart. this is the love story of our time.',()=>'every ice cream run turns into a mission and brick is ALWAYS already there. how. HOW.',()=>'two cones, one mystery, zero solved. best relationship on television.'],
 crashout:[()=>'june put the purse down. I put my phone down. we all knew.',()=>'sweetest woman in the bay, one rude driver away from a war crime. I am her.',()=>'june said "no worries" twice. that was the warning. the man did not take the warning.'],
 idea:[(d)=>'"'+d.name+'" '+(d.win?'WORKING is the most unrealistic thing this show has done and I include the Dome.':'failing is the only stable thing in my life.'),(d)=>d.win?'he won. brick won. I do not know how to feel. I bought a visor.':'they laughed at the lazy river too. and they were right to.'],
 patch:[(d)=>'the patch that "'+d.note+'" is canon to me now. never fix it.',(d)=>'STOP. FUCKING. WITH. THE GAME. (please never stop)'],
 pod:[(d)=>nm(d.who)+' on '+d.show+' is the best four minutes this show has done.',(d)=>'every time they do '+d.show+' I learn nothing and feel great.'],
 sav:[()=>'who is the realtor. WHO IS THE REALTOR. why is he the only one who seems okay.',()=>'the light guy told them to hydrate and I went and got a glass of water. what is this show doing to me.'],
 fight:[(d)=>nm(d.a)+' vs '+nm(d.b)+' had no reason to go that hard.',(d)=>'the couch made '+nm(d.a)+' and '+nm(d.b)+' fight and honestly? correct.'],
 callback:[(d)=>'they brought back '+d.np+'!!! the writers remember!!! (there are no writers)',(d)=>'if you did not get the '+d.np+' bit, good. be free.'],
 goal:[(d)=>d.win?nm(d.who)+' actually did it. '+nm(d.who)+' set out to '+d.goal+' and DID it. I do not know this show any more.':nm(d.who)+' was never going to '+d.goal+' and I watched all of it anyway.',(d)=>d.win?'a goal got ACHIEVED on this show. check outside. is the Dome still there.':'"'+d.goal+'" lol. lmao, even.'],
 soul:[(d)=>d.kind==='signed'?nm(d.who)+' really signed it. page two is going to be SO bad.':'the jar with the name already on it. I have not been right since.',(d)=>'mort has the best job on television and it is not even his main job.'],
 redpill:[(d)=>d.saved?'zeke saying "bro" to get brick back. "that is how far I am willing to go." I am WELL.':'brick walked into a door with the sunglasses on and kept going. he will be back. he has to be.',()=>'triston: "no refunds. look into it." gary: *one step*. triston: *finds the money*. cinema.'],
 hasbara:[()=>'zeke replying "it\'s more complicated than that" to a grocery list. I have BEEN zeke. I have also been the grocery list.',()=>'"the tone is the problem" is going on a mug.'],
 hanukkah:[()=>'the hanukkah one. nobody fought. gary said two whole words. I cried into a latke.',()=>'mort being wrong about the oil is the only time he has ever looked happy. best episode.'],
 haters:[()=>'mort and brick agreeing that everyone is the worst is the healthiest relationship on this show.',()=>'"he is on the back. in pencil." THEY LOVE ZEKE. I knew it.'],
 biz:[(d)=>d.stage===4?(/Sold/.test(d.note)?'BRICK SOLD '+d.name.toUpperCase()+'. A REAL BUSINESS. I am crying in a visor.':'he folded the banner himself. he keeps every one. I was not ready.'):'I am following '+d.name+' like it is a real stock. '+d.note,(d)=>'gary doing the books for '+d.name+' is the real love story of this show.'],
 meeting:[()=>'the motion failed. they ALWAYS fail. this is the most realistic show on television.'],
 gary:[()=>'GARY SAID A SENTENCE. I screamed. my neighbour screamed. we have never met.',()=>'what does gary KNOW.'],
 exile:[(d)=>'mort telling the story of '+d.what+' is the darkest thing I have ever laughed at. I need to call my mother.',(d)=>'"I always take something." I have chills. I have a rash. same thing.'],
 date:[(d)=>'date night '+d.n+'. he brought the LAPTOP. june deserves a medal and a different restaurant.',()=>'"I\'ve been engaged to a progress bar for four years" I am deceased.'],
 wheel:[()=>'three wedges say MORT. THREE. and they still spin.',()=>'"nobody won. their fortunes are in my coat." best host on television.'],
 timeline:[(d)=>'the timeline where '+d.what+' has ruined my week. I want to live there.',(d)=>'mort saying he picked the one with them in it. I am FINE. I am not fine.'],
 press:[(d)=>d.leak?'the Mayor announcing "'+d.leak+'" like he thought of it. zeke you SNAKE. (I love him.)':'two podiums. TWO. in case.',(d)=>'"no follow-ups. follow-ups are how they get you." is my whole personality now.'],
 wreck:[(d)=>'gary fighting '+d.fam+' is the best action sequence on television and he said two words.',(d)=>'the money is ALWAYS good. where does the money COME from. I need a spinoff.'],
 dome:[()=>'"TEMPORARILY!" I have it tattooed. temporarily.',()=>'the Dome episodes are the best ones and I will die under this lid.'],
 garden:[(d)=>'mort growing people\'s afternoons in a garden is the most normal thing he does.',(d)=>'what is the black rose. WHAT IS THE BLACK ROSE.'],
 jshow:[(d)=>"WHO'S THAT J is the only game show I respect. nobody knows the rules. nobody wins anything.",(d)=>'episode '+d.n+' and they STILL have not said what a J is. cowards. geniuses.'],
 wedding:[(d)=>'attempt '+d.n+' at a wedding date. I have been engaged to this engagement for years.',(d)=>'just get MARRIED. in the Yukon. I do not care.'],
 spawns:[(d)=>'the spawns '+d.what+' and honestly good for them.',(d)=>d.n+' spawns and not one of them will stream the album. iconic.'],
 drive:[(d)=>nm(d.who)+' in the Yukon is the most scared I have ever seen a cartoon.',(d)=>'"I\'M GONNA HIT YOU" is my ringtone now. my mother is concerned.'],
 trial:[(d)=>'hearing number '+d.n+'. postponed. I have aged. the Mayor has not.',(d)=>'"there will be nothing because there is nothing" is on my wall now.'],
 job:[(d)=>'what was IN '+nm(d.owner)+"'s house. I need a list. I need a lawyer.",(d)=>'the drain daddies have seen things and gary has said four words about it.']};
function audience(S,E,L,e){const N=S.net,x=L.x,r=mrng(S,2024),has=k=>x.segs.indexOf(k)>=0?1:0,tot=Math.max(1,E.total);
 const rep=N.lastSegs.length?x.segs.filter(k=>N.lastSegs.indexOf(k)>=0).length/Math.max(1,x.segs.length):0,samePrem=N.lastPrems.indexOf(x.prem)>=0&&x.prem!=='gen'?1:0;
 const fat=clamp(rep*.5+samePrem*.4+(x.runner&&(S.gags[E.runner&&E.runner.id]||0)>4?.2:0),0,1),nov=clamp(x.newPairs/6,0,1);
 const f={absurd:clamp((has('game')+has('sav')+has('idea'))/2.2+nov*.3,0,1),edgy:clamp(E.swears/tot*9+E.m.filth*.08,0,1),character:clamp((has('sesh')+has('feud')+has('ft'))/2.4+x.callbacks*.25+nov*.2,0,1),
  chaos:clamp(E.m.chaos*.1+x.couch*.05+x.fights*.2,0,1),satire:clamp((has('pod')+has('camp')+has('trial'))/1.8+has('feud')*.2,0,1),gags:clamp((x.runner?.35:0)+x.callbacks*.3+E.bro/tot*1.2,0,1),
  heart:clamp(E.m.heart*.13+x.aww*.1+has('sav')*.25,0,1),experimental:clamp((x.gen?.35:0)+has('game')*.3+has('sav')*.3+((E.dir||{}).special?.35:0)+nov*.3,0,1)};
 let rating=0;const sc={};for(const g in GROUPS){sc[g]=clamp(4.2+5.2*f[g]-2.2*fat+(r.next()-.5)*1.2,1,10);rating+=N.groups[g]*sc[g]}
 /* the crowd drifts toward whoever is being fed */
 {let t=0;for(const g in GROUPS){N.groups[g]=clamp(N.groups[g]*(1+(sc[g]-6)*.03),.04,.4);t+=N.groups[g]}for(const g in GROUPS)N.groups[g]/=t}
 N.scores=sc;N.rating=Math.round(rating*10)/10;N.fatigue=Math.round(fat*100);N.ret=Math.round(clamp(N.ret*.5+(52+(rating-5)*9-fat*18)*.5,20,97));
 N.viewers=Math.max(40,Math.round(N.viewers*(.86+rating/40)+(N.ret-50)+N.cult*.4));N.contro=Math.round(clamp(N.contro*.6+(f.edgy*80+x.fights*8-f.heart*20)*.4,0,100));
 N.cult=Math.round(clamp(N.cult*.9+((sc.experimental+sc.gags+sc.absurd)/3-5.5)*5,0,100));N.approval=Math.round(clamp(N.approval*.55+((rating-5.8)*30+42-N.contro*.12+(r.next()-.5)*26)*.45,0,100));
 for(const id in N.pop)N.pop[id]*=.85;for(const id in x.lines)N.pop[id]=(N.pop[id]||0)+x.lines[id]/tot*40+(x.big[id]||0)*2.5;
 {const bigs=Object.values(x.big).reduce((a,b)=>a+b,0),arc=x.evs.filter(v=>['idea','patch','biz','goal','scoop','redpill','sav','exile','timeline','soul','wedding','date'].indexOf(v.k)>=0).length;
  N.comedy=Math.round(clamp(bigs/tot*420+E.laughs*3-E.boos*4+(r.next()-.5)*8,0,100));N.story=Math.round(clamp(28+arc*9+x.callbacks*12+(E.goalWin?12:0)-fat*30+(r.next()-.5)*8,0,100));
  N.returning=Math.round(N.viewers*N.ret/100)}
 N.eps++;N.hist.push({ep:S.ep,r:N.rating,v:N.viewers,c:N.comedy,s:N.story});if(N.hist.length>24)N.hist.shift();
 N.lastSegs=x.segs.slice();N.lastPrems.push(x.prem);if(N.lastPrems.length>3)N.lastPrems.shift();
 /* the fans */
 const posts=[],top=e.top,fans=r.shuffle(FANS).slice(0,5),evs=x.evs.slice(),say=(fan,t,kind)=>posts.push({u:fan.u,t:t+(r.chance(.3)?fan.tic:''),k:kind,ep:S.ep});
 for(const fan of fans){const s=sc[fan.g],kinds=['review'];if(evs.length)kinds.push('event','event');if(S.facts&&S.facts.length)kinds.push('theory');kinds.push('debate');if(!x.lines[fan.fav]||fat>.3)kinds.push('complaint','complaint');kinds.push('predict','request');
  const k=r.pick(kinds),fav=nm(fan.fav);
  if(k==='review'){const st=clamp(Math.round(s/2-(fan.hater?1:0)),1,5);say(fan,st+'/5. '+(st>=4?r.pick(['"'+e.title+'" is why I pay for nothing and watch this.','best one in weeks. '+nm(top)+' was unreal.','I laughed so hard my landlord texted.']):st===3?r.pick(['fine. a normal amount of unhinged.','mid, but '+nm(top)+' carried.']):r.pick(['"'+e.title+'" felt like a rerun of a thing they have not done yet.','not enough '+GROUPS[fan.g].toLowerCase()+'. I know what I like.'])),'review')}
  else if(k==='event'){const ev=evs.splice(r.int(evs.length),1)[0],p=POST[ev.k];if(p)say(fan,r.pick(p)(ev),'post');else say(fan,'what did I just watch.','post')}
  else if(k==='theory'){const fc=r.pick(S.facts.slice(-8));say(fan,'THEORY: '+nm(fc.who)+' '+fc.d+' because of the hum under the hill. it all connects. I have a corkboard.','theory')}
  else if(k==='debate'){const o=r.pick(FANS.filter(z=>z!==fan));say(fan,nm(top)+' carried tonight and I will not be taking questions.','debate');posts.push({u:o.u,t:'replying to '+fan.u+': '+nm(top)+' had '+(x.lines[top]||0)+' lines and I counted the jokes. I ran out of fingers at two.',k:'debate',ep:S.ep})}
  else if(k==='complaint')say(fan,fat>.3?r.pick(['we get it. '+(SEGN[x.segs[0]]||'that bit')+' again. find a new toy.','same plot as last week with different shirts.']):r.pick(['where was '+fav+'?? justice for '+fav+'.',fav+' got '+(x.lines[fan.fav]||0)+' lines tonight. I am writing to the network. I AM the network.']),'complaint')
  else if(k==='predict')say(fan,r.pick(['calling it now: next week '+fav+' finds out about the game.','prediction: the Mayor loses an election to an empty chair by episode '+(S.ep+4)+'.','brick lands a winner within three episodes. I have money on it.','the light guy is coming back. he always comes back.']),'predict')
  else say(fan,r.pick(['petition for a whole episode of just '+fav+' and Gary in the van.','more '+fav+'. that is the note. that is the whole note.',S.arch.length?'bring back "'+r.pick(S.arch).title+'". unfinished business.':'do a holiday one.']),'request')}
 N.feed=posts.concat(N.feed).slice(0,40);
 /* money, reach, awards, and the axe */
 N.budget+=Math.round(10+N.rating*4+N.tier*8);
 let tier=0;for(let i=0;i<TIERS.length;i++)if(N.viewers>=TIERS[i][0])tier=i;const aw=t=>{if(!N.awards.some(a=>a.t===t)){N.awards.push({ep:S.ep,t});if(N.awards.length>40)N.awards.splice(0,N.awards.length-40);ping('award',t)}};
 if(tier>N.tier){for(const d of M.ORDERS)if(d[3]&&d[3]>N.tier&&d[3]<=tier)aw('New order unlocked: '+d[2]);N.tier=tier;N.home=TIERS[tier][1];N.budget+=100;aw('Picked up by: '+TIERS[tier][1]);addMem(S,{np:'the week the show moved to '+TIERS[tier][1].toLowerCase(),canon:1})}
 if(N.rating>=8)aw('First episode rated 8 or better');if(N.eps>=10)aw('Ten episodes on the air');if(N.eps>=50)aw('Fifty episodes. Syndication money.');if(N.cult>=50)aw('A cult following');if(N.contro>=70)aw('A strongly worded letter from a parents group');
 if(N.viewers>=1000)aw('One million viewers (the network counts in thousands and rounds up)');{const pk=Object.keys(N.pop).sort((a,b)=>N.pop[b]-N.pop[a])[0];if(pk&&N.pop[pk]>60)aw('The Golden Plunger for Most Popular Resident: '+nm(pk))}
 /* a note from the network: settle last week's, maybe send a new one */
 if(N.note&&N.note.ep<S.ep){const nt=N.note,ok=noteMet(nt,S,E,x,tot,fat);nt.res=ok?'met':'ignored';N.notes=(N.notes||[]).concat([nt]).slice(-12);N.note=null;
  if(ok){N.budget+=45;N.approval=Math.round(clamp(N.approval+7,0,100));aw('Did what the network asked: '+nt.t.split('.')[0])}else{N.approval=Math.round(clamp(N.approval-6,0,100));posts.push({u:'@network_exec',t:'re: my note about "'+nt.t.split('.')[0].toLowerCase()+'". I see you ignored it. I have scheduled a meeting about the meeting.',k:'complaint',ep:S.ep})}}
 if(!N.note&&(N.rating<5.6||N.fatigue>40||N.contro>72||N.approval<42||r.chance(.2)))N.note=newNote(S,N,x,r);
 N.low=N.approval<36?N.low+1:0;
 if(N.low>=2&&N.eps>=5){N.low=0;N.cancels++;N.revive=1;N.approval=55;N.viewers=Math.round(N.viewers*.7);N.cult=clamp(N.cult+20,0,100);N.home=r.pick(['a streaming service nobody has heard of','an independent production, paid for by Brick','a rival network that picked it up out of spite','public access again, by popular demand']);
  L.x.cancelled=1;aw('Cancelled, then un-cancelled (number '+N.cancels+')');addMem(S,{np:'the time the show got cancelled',canon:1});N.feed.unshift({u:'@cancel_this_show',t:'they cancelled it. I did this. ...wait, why is it back. WHY IS IT BACK.',k:'post',ep:S.ep});ping('cancel',N.home)}
 return posts}
M.ORDERS=[['theme',40,'Commission a plot'],['push',30,'More screen time for'],['guest',30,'Book a guest star'],['tone',35,'Lean the comedy'],['len',20,'Episode length'],['home',25,'Feature a location'],['rivalry',35,'Start a rivalry'],['holiday',50,'Holiday special'],['exp',60,'Experimental episode'],['clip',25,'Clip show'],['comeback',45,'Bring back an old storyline'],['segment',35,'Commission a segment',1],['crossover',50,'Feed crossover night',2],['finale',70,'Season finale',3],['build',120,'Build a new location',2]];
M.order=function(S,k,v){need(S);const N=S.net,def=M.ORDERS.find(o=>o[0]===k);if(!def)return'no';if((def[3]||0)>N.tier&&!(k in N.order))return'locked';if(k in N.order){N.budget+=def[1];delete N.order[k];ping('order');return'off'}if(N.budget<def[1])return'broke';N.budget-=def[1];N.order[k]=v===undefined?1:v;ping('order');return'ok'};
/* network orders become circumstances for the engine, never lines */
M.direct=function(S){need(S);const N=S.net,d={},r=mrng(S,808);
 if(N.revive){N.revive=0;d.boothOpen=["We were cancelled last week, Nigel.","And yet here we are, Hal, on "+N.home+". Like a rash."];d.card=['PREVIOUSLY CANCELLED','now on '+N.home]}
 if(!M.opt.net)return d;const o=N.order||{};N.aired=o;N.order={};
 if(o.theme)d.premise=o.theme;if(o.push)d.push=o.push;if(o.guest)d.guest=o.guest;if(o.tone&&M.TONES[o.tone])d.tone=M.TONES[o.tone][1];if(o.len)d.segs=o.len==='short'?1:5;if(o.home)d.home=o.home;
 if(o.rivalry){const p=String(o.rivalry).split('|');if(p.length===2){const k=p[0]<p[1]?p[0]+'|'+p[1]:p[1]+'|'+p[0];S.rel[k]=Math.min(S.rel[k]||0,-3)}}
 if(o.holiday){d.special='holiday';d.titlePre=r.pick(['A Very Mistake Bay Hanukkah: ','The Hanukkah One: ','Eight Nights Under The Dome: ']);d.card=['A MISTAKE BAY HOLIDAY SPECIAL','the network asked for one'];d.tone=d.tone||M.TONES.heart[1]}
 if(o.exp){d.special='exp';d.premise='gen';d.segs=Math.max(d.segs||0,4);d.tone=M.TONES.weird[1];d.card=d.card||['AN EXPERIMENTAL EPISODE','nobody approved this']}
 if(o.clip){const c=r.shuffle(S.arch.filter(a=>a.quote)).slice(0,3).map(a=>({ep:a.ep,title:a.title,who:a.quote.who,quote:a.quote.text}));if(c.length){d.clips=c;d.special=d.special||'clip'}}
 if(o.build&&LE.PLACES&&LE.PLACES[o.build]&&!(S.town.built||{})[o.build]){S.town.built=S.town.built||{};S.town.built[o.build]=S.ep+1;d.opening=o.build;N.awards.push({ep:S.ep+1,t:'New location: '+LE.SETS[o.build]});addMem(S,{np:'the grand opening of '+LE.SETS[o.build].toLowerCase(),canon:1})}
 if(N.rival&&S.ep%LE.SEASON_LEN===0&&(N.rival.streak<=-2?r.chance(.6):r.chance(.25))){d.crossover9=1;d.card=['THE CROSSOVER WAR','mistake bay vs '+N.rival.show.toLowerCase()];d.seg=d.seg||'channel9';d.boothOpen=["It's war, Nigel. Channel 9 crossed the line.","The town line, Hal. Literally. They're parked on it."]}
 if(N.sponsor){N.sponsor.started=1;d.sponsor=[N.sponsor.name,N.sponsor.line];d.push=d.push||N.sponsor.who}
 if(o.segment&&SEGN[o.segment])d.seg=o.segment;
 if(o.crossover){d.guest=LE.CAST[o.crossover]?o.crossover:'kyron';d.seg=d.seg||'pod';d.card=d.card||['CROSSOVER NIGHT','the feed came to Mistake Bay']}
 if(o.finale){d.finale=1;d.segs=Math.max(d.segs||0,5);d.titlePre=(d.titlePre||'')+'Season Finale: ';d.card=['SEASON FINALE','the network paid for this one'];d.boothOpen=["It's the season finale, Nigel.","Everything is at stake, Hal. Same as every week, only louder."]}
 if(o.comeback){const a=S.arch.find(z=>z.ep===+o.comeback);if(a){if(a.prem&&a.prem!=='gen'&&!d.premise)d.premise=a.prem;d.recall='the whole "'+a.title+'" business'}}
 return d};

/* ---------------- the event tap ---------------- */
const newX=()=>({rs:{},on:null,prevOn:null,lines:{},big:{},quotes:[],segs:[],notes:[],evs:[],scenes:0,couch:0,fights:0,callbacks:0,aww:0,newPairs:0,scn:null,bw:0,bl:0,bnet:0,runner:null,title:'',prem:'',gen:false,guest:null,posts:null});
function closeScene(S,E,x){const s=x.scn;if(!s)return;const St=S.stat;St.scn++;{const f=St.fo=St.fo||[2,10];f[1]++;if(s.neg)f[0]++;if(f[1]>400){f[0]/=2;f[1]/=2}}{const f=St.exs=St.exs||[1,8];f[1]++;if(s.ex)f[0]++;if(f[1]>400){f[0]/=2;f[1]/=2}}if(s.ent)St.ent++;if(!s.big)St.nobig++;if(s.brick){St.bscn++;St.bbro+=E.bro-s.bro0}
 if(St.scn>400){for(const k of['scn','ent','nobig','bscn','bbro'])St[k]=Math.round(St[k]/2)}x.scn=null}
M.on=function(S,E,e){need(S);let L=M.live;if(!L||L.E!==E){/* a new episode: anything left unsettled from the last one is refunded */
  if(L)for(const m of L.markets)if(m.st==='open'&&(m.bet||inParlay(S,m.id)))settle(S,null,m,'__void');L=M.live={E,x:newX(),markets:[],chal:null};if(M.opt.bets&&!E.dir.endless&&e.t==='start')L.chal=newChal(S)}
 const x=L.x;
 switch(e.t){
  case'start':if(M.opt.net&&!E.dir.endless){const rv=rival(S);x.rivalNext=rivalNext(S,mrng(S,4242));if(M.opt.bets&&S.net.eps>=1)open(L,mk({q:(E.dir.crossover9?'CROSSOVER WAR: ':'Ratings war: ')+'will Mistake Bay beat '+rv.net+"'s "+rv.show+' tonight?',dur:'ep',type:'war',tags:[],opts:yn(warOdds(S,x.rivalNext),'We win the night','They win the night')}))}if(E.epIn===1||!S.bank.season){const B=S.bank;B.season={n:E.season,coin0:B.coin,r0:Object.assign({},B.rivals||{})};B.sfree=0}x.t0={};for(const c of CNT)x.t0[c[0]]=S.town[c[0]]||0;if(M.opt.bets){startMarkets(S,E,L);if(!S.bank.rivals){S.bank.rivals={};for(const f of FANS)S.bank.rivals[f.u]=1000}}break;
  case'title':x.title=e.title;x.prem=e.prem;x.gen=e.gen;if(e.lead&&e.foil)x.lf=e.lead<e.foil?e.lead+'|'+e.foil:e.foil+'|'+e.lead;break;
  case'rel':x.rs[e.k]=(x.rs[e.k]||0)+e.d;if(e.d<0&&x.scn)x.scn.neg=1;break;
  case'scene':closeScene(S,E,x);x.curSet=e.set;x.reel=e.mode==='reel';break;
  case'line':if(x.reel)break;x.lines[e.who]=(x.lines[e.who]||0)+1;if(e.sfx==='biglaugh'){x.big[e.who]=(x.big[e.who]||0)+1;if(x.scn)x.scn.big++;if(x.quotes.length<14&&e.text.length<150)x.quotes.push({who:nm(e.who),text:e.text,id:e.who,set:x.curSet||''})}else if(e.sfx==='aww')x.aww++;break;
  case'enter':if(!e.couch&&x.scn)x.scn.ent++;if(x.on&&x.on.indexOf(e.who)<0)x.on.push(e.who);break;
  case'seg':x.segs.push(e.k);if(x.inCrew&&e.k!=='sav')x.crew++;break;
  case'idea':x.notes.push('Brick pitched "'+e.name+'". It '+(e.win?'worked.':'did not work.'));x.evs.push({k:'idea',name:e.name,win:e.win});addMem(S,{np:'the "'+e.name+'" thing',w:e.win?1.3:1,who:['brick'],canon:e.win&&!((S.town.brick||{}).w>1)});break;
  case'patch':x.notes.push('Zeke shipped patch 0.'+e.n+' ("'+e.note+'").');x.evs.push({k:'patch',note:e.note});addMem(S,{np:'the patch that "'+e.note+'"',who:['zeke']});break;
  case'pod':x.notes.push(nm(e.who)+' ended up on '+e.show+'.');x.evs.push({k:'pod',show:e.show,who:e.who});addMem(S,{np:'the time '+nm(e.who)+' went on '+e.show,who:[e.who],kind:'embarrassing'});break;
  case'sav':x.notes.push('A light came down for '+nm(e.who)+'.');x.evs.push({k:'sav',who:e.who});addMem(S,{np:e.first?'the guy in the light':'the light coming back for '+nm(e.who),canon:e.first,w:.8});break;
  case'job':x.notes.push('The Drain Daddies did '+nm(e.owner)+"'s house.");x.evs.push({k:'job',owner:e.owner});addMem(S,{np:'what they found in '+nm(e.owner)+"'s bathroom",w:.8,who:[e.owner],kind:'embarrassing'});break;
  case'fight':x.fights++;x.notes.push('The couch started a fight between '+nm(e.a)+' and '+nm(e.b)+'.');x.evs.push({k:'fight',a:e.a,b:e.b});addMem(S,{np:'the fight between '+nm(e.a)+' and '+nm(e.b),w:.9,who:[e.a,e.b],kind:'rivalry'});break;
  case'exit':if(!e.couch&&x.scn)x.scn.ex=1;if(x.on){const i=x.on.indexOf(e.who);if(i>=0&&false)x.on.splice(i,1)}break;
  case'confess':addMem(S,{np:'what '+nm(e.who)+' confessed in episode '+S.ep,w:1.2,who:[e.who],kind:'secret'});x.notes.push(nm(e.who)+' confessed something.');break;
  case'couch':x.couch++;if(x.scn)x.scn.couch++;break;
  case'runner':if(e.i===0)x.runner=e.name;break;
  case'callback':x.callbacks++;x.notes.push('Somebody brought up '+e.np+'.');x.evs.push({k:'callback',np:e.np});break;
  case'guest':x.guest=e.id;x.inCrew=1;x.crew=0;break;
  case'act2':x.inCrew=0;break;
  case'arcbeat':x.evs.push({k:'arcbeat',id:e.id});break;
  case'arcend':x.notes.unshift((e.win?'Season arc paid off: ':'Season arc fell short: ')+e.name+'.');x.evs.push({k:'arcend',id:e.id,win:e.win,name:e.name});S.arcHist=(S.arcHist||[]).concat([{season:S.arcs?S.arcs.season:0,id:e.id,name:e.name,win:e.win}]).slice(-24);addMem(S,{who:[(LE.ARCS[e.id]||{}).who||e.id],np:e.win?'the season '+e.name.toLowerCase().replace(/^the /,'')+' finally happened':'the season '+e.name.toLowerCase().replace(/^the /,'')+' fell apart',canon:1});break;
  case'savtape':if(e.party){x.notes.push("Sav finished his tape. The whole town came to the listening party.");addMem(S,{np:"Sav's listening party",canon:1,who:['sav']})}else x.notes.push("Sav's tape came up.");x.evs.push({k:'savtape',party:e.party});break;
  case'war9':x.notes.unshift('A crossover war with Channel 9.');x.evs.push({k:'war9'});addMem(S,{np:'the crossover war with Channel 9',canon:1,who:['gary','glenn']});break;
  case'debate':x.notes.push('Mort and the Mayor debated. June threw the bell.');x.evs.push({k:'debate'});addMem(S,{np:'the debate where June threw the bell',w:1,who:['mort','glenn','june'],kind:'embarrassing'});break;
  case'mortmayor':x.notes.push('Mort ran for Mayor.');x.evs.push({k:'mortmayor'});addMem(S,{np:'the week Mort ran for Mayor',w:1.1,who:['mort','glenn'],kind:'rivalry'});break;
  case'soulaudit':x.notes.push("Mort audited the Mayor's soul.");x.evs.push({k:'soulaudit'});addMem(S,{np:"the Mayor's laminated soul",w:1,who:['glenn','mort'],kind:'secret'});break;
  case'saphday':x.notes.push('Trish and Saphhy ran errands.');x.evs.push({k:'saphday'});break;
  case'firstword':x.notes.push('Saphhy said what she learned in the Yukon, in public.');x.evs.push({k:'firstword'});addMem(S,{np:'what Saphhy said at '+'the christening',w:1.2,who:['trish'],kind:'embarrassing'});break;
  case'playdate':x.notes.push('Saphhy got her shovel back herself.');x.evs.push({k:'playdate'});break;
  case'lockdown':x.notes.push('The Dome locked everybody in the Gutter overnight.');x.evs.push({k:'lockdown'});addMem(S,{np:'the night everybody got locked in the Gutter',w:1.2,who:['brick','june','glenn']});break;
  case'fair':x.notes.push('The town fair.');x.evs.push({k:'fair'});addMem(S,{np:'the fair',w:.9,who:['june','mort']});break;
  case'townphoto':x.notes.push('The town photo took nine takes.');x.evs.push({k:'townphoto'});break;
  case'flood':x.notes.push("The lake that isn't there came back. Gary turned it off.");x.evs.push({k:'flood'});addMem(S,{np:'the day Gary turned the lake off',w:1.2,who:['gary']});break;
  case'reality':x.notes.push('Channel 9 made a reality show about the town.');x.evs.push({k:'reality'});addMem(S,{np:'MISTAKE BAY: UNSCRIPTED',w:1,who:['june','brick'],kind:'embarrassing'});break;
  case'bropod':x.notes.push('Brick and Zeke recorded Bro and J.');x.evs.push({k:'bropod'});addMem(S,{np:'Bro and J, the podcast',w:1,who:['brick','zeke'],kind:'embarrassing'});break;
  case'heist':x.notes.push("Brick and Zeke tried to steal the Mayor's podium.");x.evs.push({k:'heist'});addMem(S,{np:'the podium heist',w:1.2,who:['brick','zeke','glenn'],kind:'secret'});break;
  case'bootcamp':x.notes.push('Bro bootcamp lasted one morning.');x.evs.push({k:'bootcamp'});break;
  case'bzsit':x.notes.push('Brick and Zeke babysat Saphhy.');x.evs.push({k:'bzsit'});addMem(S,{np:'the day Brick and Zeke babysat',w:1,who:['brick','zeke','trish']});break;
  case'ridealong':x.notes.push('Zeke fixed a pipe on a plumbing job.');x.evs.push({k:'ridealong'});addMem(S,{np:'the pipe Zeke fixed',w:.9,who:['zeke','gary']});break;
  case'dianerage':x.notes.push('Trish crashed out about Diane.');x.evs.push({k:'dianerage'});addMem(S,{np:'the time Trish threatened Diane with a thermostat',w:1,who:['trish'],kind:'embarrassing'});break;
  case'beefpov':x.notes.push("A day from Beef's point of view.");x.evs.push({k:'beefpov'});addMem(S,{np:"Beef's day",w:.9,who:['beef']});break;
  case'errands':x.notes.push('June ran three errands and crashed out at all three.');x.evs.push({k:'errands'});addMem(S,{np:'June at the car wash, half clean',w:1,who:['june'],kind:'embarrassing'});break;
  case'diane':x.notes.push('Diane did something in Trish\'s house.');x.evs.push({k:'diane'});addMem(S,{np:"Diane and the good towels",w:1,who:['trish'],kind:'secret'});break;
  case'brickwife':x.notes.push("Brick's wife called. She won.");x.evs.push({k:'brickwife'});break;
  case'saphparents':x.notes.push("Saphhy's parents almost showed up.");x.evs.push({k:'saphparents'});break;
  case'channel9':x.notes.push('Channel 9 came to town.');x.evs.push({k:'channel9'});addMem(S,{np:'the day Channel 9 came to town',w:1,who:['glenn','brick']});break;
  case'vet':x.notes.push('Beef ate '+e.what+' and went to the vet.');x.evs.push({k:'vet',what:e.what});addMem(S,{np:'the time Beef ate '+e.what,w:1.1,who:['beef','zeke','june'],kind:'embarrassing'});break;
  case'walk':x.notes.push('June and Zeke walked Beef. Beef picked the route.');x.evs.push({k:'walk'});break;
  case'bday':x.notes.push("Beef's birthday. He ate the cake during the photo.");x.evs.push({k:'bday'});addMem(S,{np:"Beef's birthday cake",w:1,who:['beef']});break;
  case'otherdog':x.notes.push('Zeke brought home a foster dog called '+e.name+'.');x.evs.push({k:'otherdog',name:e.name});addMem(S,{np:e.name+', the other dog',w:1.2,who:['zeke','june','beef'],canon:!S.town.fosters||S.town.fosters<2});break;
  case'night3am':x.notes.push('June and Zeke talked at 3 a.m.');x.evs.push({k:'night3am'});addMem(S,{np:'what Zeke said at three in the morning',w:.9,who:['zeke','june'],kind:'secret'});break;
  case'brotrip':x.notes.push('Brick and Zeke went on a bro trip to '+e.where+'.');x.evs.push({k:'brotrip',where:e.where});addMem(S,{np:'the bro trip to '+e.where,w:1,who:['brick','zeke'],kind:'embarrassing'});break;
  case'bzbet':x.notes.push('Brick and Zeke both lost a bet and had to '+e.pen+'.');x.evs.push({k:'bzbet'});addMem(S,{np:'the time Brick and Zeke had to '+e.pen,w:1.1,who:['brick','zeke'],kind:'embarrassing'});break;
  case'alphatest':x.notes.push("Brick playtested Zeke's game.");x.evs.push({k:'alphatest'});addMem(S,{np:"Brick's review of the game",w:1,who:['brick','zeke']});break;
  case'funeral':x.notes.push('Brick faked his own funeral.');x.evs.push({k:'funeral'});addMem(S,{np:"Brick's fake funeral",w:1.3,who:['brick','zeke'],kind:'embarrassing',canon:!S.town.funerals||S.town.funerals<2});break;
  case'brotalk':x.notes.push('Brick and Zeke had a real conversation on the roof.');x.evs.push({k:'brotalk'});addMem(S,{np:'what Brick said on the roof',w:1,who:['brick','zeke'],kind:'secret'});break;
  case'roast':x.notes.push('The town roasted '+nm(e.who)+'.');x.evs.push({k:'roast',who:e.who});addMem(S,{np:'the roast of '+nm(e.who),w:1,who:[e.who],kind:'embarrassing'});break;
  case'groupchat':x.notes.push(nm(e.who)+' sent the wrong thing to the group chat.');x.evs.push({k:'groupchat',who:e.who});addMem(S,{np:'what '+nm(e.who)+' sent to the group chat',w:1,who:[e.who],kind:'embarrassing'});break;
  case'swap':x.notes.push(nm(e.a)+' and '+nm(e.b)+' swapped lives for a day.');x.evs.push({k:'swap',a:e.a,b:e.b});addMem(S,{np:'the day '+nm(e.a)+' and '+nm(e.b)+' swapped',w:.9,who:[e.a,e.b]});break;
  case'potluck':x.notes.push("Gary's dish won the potluck.");x.evs.push({k:'potluck'});addMem(S,{np:"Gary's grandma's dish",w:1,who:['gary']});break;
  case'blackout':x.notes.push('The Dome lost power. People said true things in the dark.');x.evs.push({k:'blackout',who:e.who});addMem(S,{np:'what got said in the blackout',w:1.2,who:[e.who],kind:'secret'});break;
  case'scoop':x.evs.push({k:'scoop',pct:e.pct});x.notes.push('June and Zeke went for ice cream and ended up on a mission.');addMem(S,{np:'the ice cream run',w:.8,who:['june','zeke']});break;
  case'crashout':x.evs.push({k:'crashout'});x.notes.push('Somebody was rude to June. June crashed out.');addMem(S,{np:'the day June put her purse down',w:1,who:['june']});break;
  case'redpill':x.notes.push('Zeke tried to get Brick back from the pill. '+(e.saved?'It worked.':'It did not work.'));x.evs.push({k:'redpill',saved:e.saved});addMem(S,{np:'the week Brick took the pill',w:1.1,who:['brick','zeke'],kind:'embarrassing'});break;
  case'wife':x.notes.push("Brick mouthed off to his wife. It went the way it always goes.");break;
  case'hasbara':x.notes.push('Zeke spent the day at the Department of Explaining.');x.evs.push({k:'hasbara'});addMem(S,{np:"Zeke's binder",w:.9,who:['zeke']});break;
  case'hanukkah':x.notes.push('The whole town came to the Hanukkah party.');x.evs.push({k:'hanukkah'});addMem(S,{np:'the Hanukkah party',w:1.2,canon:e.n===1});break;
  case'haters':x.notes.push("Mort and Brick held Haters' Hour.");x.evs.push({k:'haters'});break;
  case'biz':x.notes.push("BRICK'S BUSINESS IDEAS: "+e.name+'. '+e.note);x.evs.push({k:'biz',name:e.name,stage:e.stage,note:e.note});if(e.stage===4)addMem(S,{np:'the whole '+e.name+' business',w:1.2,who:['brick','gary'],canon:/Sold/.test(e.note)});break;
  case'meeting':x.notes.push('The town met about a motion '+e.m+'.');x.evs.push({k:'meeting'});break;
  case'gary':x.notes.push('Gary said a whole sentence.');x.evs.push({k:'gary'});addMem(S,{np:'the thing Gary said in the van',w:1,who:['gary','brick']});break;
  case'clerk':x.notes.push(nm(e.who)+" went to the clerk's office.");break;
  case'live':x.notes.push('Volt went live and got banned.');break;
  case'vern':x.notes.push('Vern reviewed the town.');break;
  case'beefday':x.notes.push('Beef had a day.');break;
  case'exile':x.notes.push('Mort told '+nm(e.who)+' about '+e.what+' (number '+e.n+').');x.evs.push({k:'exile',what:e.what});addMem(S,{np:"Mort's story about "+e.what,w:1,who:['mort',e.who]});break;
  case'date':x.notes.push('Date night number '+e.n+'. Zeke brought the game.');x.evs.push({k:'date',n:e.n});break;
  case'wheel':x.notes.push("Mort's Wheel of Fortune: nobody won.");x.evs.push({k:'wheel'});break;
  case'timeline':x.notes.push('Mort showed '+nm(e.who)+' the timeline where '+e.what+'.');x.evs.push({k:'timeline',who:e.who,what:e.what});addMem(S,{np:'the timeline where '+e.what,w:.9,who:['mort',e.who]});break;
  case'book':x.notes.push('Brick called the lines.');if(M.opt.bets)for(const p of e.props||[]){const m=mk({q:"BRICK'S BOOK: "+p.q,dur:'book',type:p.type,k:p.k,line:p.line,opts:[{k:p.ky||'y',t:p.y,p:p.p},{k:p.kn||'n',t:p.n,p:1-p.p}]});for(const o of m.opts)o.odds=Math.round(o.odds*1.12*20)/20;open(L,m)}break;
  case'goal':x.goal=e;break;
  case'goalres':{const St=S.stat;St.gy=(St.gy||4)+(e.win?1:0);St.gn=(St.gn||6)+(e.win?0:1);x.notes.unshift(nm(e.who)+' set out to '+e.goal+'. '+(e.win?'It happened.':'It did not happen.'));x.evs.push({k:'goal',who:e.who,goal:e.goal,win:e.win});if(!e.win)addMem(S,{np:nm(e.who)+' swearing they would '+e.goal,w:.8,who:[e.who],kind:'promise'});break}
  case'soul':x.notes.push(e.kind==='signed'?nm(e.who)+' sold Mort a soul for '+e.want+'.':e.kind==='pit'?nm(e.who)+' saw the pit under the cellar.':nm(e.who)+' went down to the cellar and came back up unsigned.');x.evs.push({k:'soul',who:e.who,kind:e.kind});if(e.kind==='signed')addMem(S,{np:'the soul '+nm(e.who)+' sold for '+e.want,who:[e.who,'mort'],kind:'secret'});break;
  case'press':x.notes.push('The Mayor held a press conference'+(e.leak?' and announced "'+e.leak+'" as his own idea.':'.'));x.evs.push({k:'press',leak:e.leak});if(e.leak)addMem(S,{np:'the time the Mayor stole "'+e.leak+'"',who:['glenn','brick','zeke']});break;
  case'wreck':x.notes.push('The Drain Daddies wrecked '+e.fam+"' house. Gary fought the family. They got paid.");x.evs.push({k:'wreck',fam:e.fam,pay:e.pay});addMem(S,{np:'what happened at '+e.fam+"' place",w:.9,who:['gary','brick']});break;
  case'dome':x.notes.push('Something happened at the edge of the Dome.');x.evs.push({k:'dome'});break;
  case'garden':x.notes.push(nm(e.who)+(e.pick?' picked something in Mort\'s garden.':' visited Mort\'s garden and touched nothing.'));x.evs.push({k:'garden',who:e.who});break;
  case'jshow':x.notes.push("Brick hosted WHO'S THAT J? (episode "+e.n+').');x.evs.push({k:'jshow',n:e.n});break;
  case'wedding':x.notes.push('June and Zeke failed to pick a wedding date (attempt '+e.n+').');x.evs.push({k:'wedding',n:e.n});break;
  case'spawns':x.notes.push("Cache's spawns "+e.what+'.');x.evs.push({k:'spawns',what:e.what,n:e.n});addMem(S,{np:"the time Cache's spawns "+e.what,w:.8,who:['cache']});break;
  case'drive':x.notes.push('Trish took '+nm(e.who)+' for a drive in the Yukon.');x.evs.push({k:'drive',who:e.who});addMem(S,{np:'the drive '+nm(e.who)+' took in the Yukon',w:.8,who:['trish',e.who]});break;
  case'trial':x.notes.push("The Mayor's hearing was postponed (number "+e.n+').');x.evs.push({k:'trial',n:e.n});break;
  case'trigger':x.notes.push({grudge:'Bad blood boiled over.',bromance:'Two of them got suspiciously nice.',rumors:'There was an intervention.',recall:'The Mayor faced a recall.',statue:'The Mayor ordered a statue of himself.',jar:'The town met about the swear jar.'}[e.id]||'Something came due.');break}
 if(M.opt.bets){
  if(e.t==='couch'){const tg=VOID[e.kind]||['big','bro'];for(const m of L.markets)if(m.st==='open'&&m.tags.some(t=>tg.indexOf(t)>=0))settle(S,L,m,'__void')}
  for(const m of L.markets)if(m.st==='open'){const k=resolve(m,e,S,E);if(k!==undefined)settle(S,L,m,k)}
  chalEvent(S,L,e);
  if(e.t==='scene')sceneMarkets(S,E,L,e);
  else if(e.t==='title')titleMarkets(S,E,L,e);
  else if(e.t==='goal'){const St=S.stat;St.gy=St.gy||4;St.gn=St.gn||6;open(L,mk({q:'Will '+nm(e.who)+' manage to '+e.goal+' tonight?',dur:'ep',type:'goal',opts:yn(St.gy/(St.gy+St.gn),'Somehow, yes','No')}))}
  else if(e.t==='seg'&&e.k==='idea')open(L,mk({q:"Brick's idea: will it actually work?",dur:'now',type:'ideawin',opts:yn(.3,'It works','It fails')}));
  if(L.markets.length>30)L.markets=L.markets.filter(m=>m.st==='open').concat(L.markets.filter(m=>m.st!=='open').slice(-14))}
 if(e.t==='scene'){if(x.on){for(const id of LE.CAST_IDS){const b=nxStat(S,id)[x.on.indexOf(id)>=0?'s':'c'];b[1]++;if(e.on.indexOf(id)>=0)b[0]++;if(b[1]>240){b[0]/=2;b[1]/=2}}}x.prevOn=x.on;x.on=e.on.slice();
  x.scn={big:0,ent:0,couch:0,neg:0,bro0:e.bro,brick:e.on.indexOf('brick')>=0};x.scenes++;const on=e.on.filter(id=>LE.TALKERS.indexOf(id)>=0);for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){const k=on[i]<on[j]?on[i]+'|'+on[j]:on[j]+'|'+on[i];if(!S.net.pairs[k]){S.net.pairs[k]=1;x.newPairs++}}}
 if(M.opt.chat&&!E.dir.endless)liveChat(S,E,L,e);
 if(e.t==='end')endEpisode(S,E,L,e);
 ping('ev',e)};
function endEpisode(S,E,L,e){const x=L.x,St=S.stat,B=S.bank;closeScene(S,E,x);
 for(const id in x.lines)St.lines[id]=(St.lines[id]||0)+x.lines[id];for(const id in x.big)St.big[id]=(St.big[id]||0)+x.big[id];St.share.push(e.share);if(St.share.length>12)St.share.shift();St.eps++;
 {const R0=E.roles,k=e.top===R0.lead?'lead':e.top===R0.foil?'foil':e.top==='brick'?'brick':'other';St.top[k]++}if(e.appr1>e.appr0)St.up++;else if(e.appr1<e.appr0)St.down++;
 if(x.crew!==undefined&&!E.dir.endless){St.crewN=(St.crewN||[]).concat([x.crew]).slice(-30)}
 {const fd=S.mem.feud=S.mem.feud||{};for(const k in S.rel){const v=S.rel[k],p=k.split('|');if(!LE.CAST[p[0]]||!LE.CAST[p[1]])continue;if(v<=-3&&!fd[k]){fd[k]=1;addMem(S,{np:'the feud between '+nm(p[0])+' and '+nm(p[1]),w:1.1,who:p,kind:'rivalry',canon:v<=-5});x.notes.push(nm(p[0])+' and '+nm(p[1])+' are officially feuding.')}else if(v>=0&&fd[k])delete fd[k]}}
 if(x.lf){const w=St.pw=St.pw||[9,20];w[1]++;if((x.rs[x.lf]||0)<0)w[0]++;if(w[1]>200){w[0]/=2;w[1]/=2}}
 if(x.t0)for(const c of CNT){const q=trStat(S,c[0]);q[1]++;if((S.town[c[0]]||0)>x.t0[c[0]])q[0]++;if(q[1]>120){q[0]/=2;q[1]/=2}}
 if(M.opt.bets){for(const m of L.markets)if(m.st==='open'&&m.type!=='war')settle(S,L,m,'__exp');
  for(const m of B.long)if(m.st==='open'){const k=longResolve(m,S);if(k!==undefined)settle(S,L,m,k)}B.long=B.long.filter(m=>m.st==='open').concat(B.long.filter(m=>m.st!=='open').slice(-4));
  if(B.long.filter(m=>m.st==='open').length<3)newLong(S);
  const r=mrng(S,6006);for(const u in B.rivals){B.rivals[u]=Math.round(B.rivals[u]+(r.next()-.47)*520);if(B.rivals[u]<50)B.rivals[u]=500}}
 fadeMem(S);addMem(S,{np:'the whole "'+e.title+'" business',w:.75,who:[E.roles.lead]});
 const fin=E.finale;if(fin){x.notes.unshift('The network ordered a season finale.');addMem(S,{np:'the season finale, "'+e.title+'"',canon:1})}
 if(M.opt.net)x.posts=audience(S,E,L,e);
 /* settle the ratings war and the sponsor after the ratings are in */
 if(M.opt.net&&x.rivalNext!==undefined){const N=S.net,rv=rival(S),won=N.rating>x.rivalNext;rv.rating=x.rivalNext;rv.last={us:N.rating,them:x.rivalNext,won,ep:S.ep};if(E.dir.crossover9){N.awards.push({ep:S.ep,t:(won?'Won':'Lost')+' the crossover war with '+rv.show});if(won){N.budget+=80;rv.streak=Math.max(4,rv.streak)}else{N.approval=Math.round(clamp(N.approval-8,0,100))}}
  if(won){rv.w++;rv.streak=Math.max(0,rv.streak)+1;N.budget+=15}else{rv.l++;rv.streak=Math.min(0,rv.streak)-1}
  x.notes.push((won?'Beat ':'Lost to ')+rv.show+' on '+rv.net+', '+N.rating.toFixed(1)+' to '+x.rivalNext.toFixed(1)+'.');
  if(rv.streak<=-3){N.approval=Math.round(clamp(N.approval-5,0,100));(x.posts=x.posts||[]).unshift({u:'@channel9_official',t:'thank you to everyone who watched '+rv.show+' instead of that other show. third week in a row. we are not saying which show. it is the dome one.',k:'post',ep:S.ep});rv.streak=-1}
  if(rv.streak>=4){const nx=(rv.idx+1)%RIVALS.length,r=RIVALS[nx];(x.posts=x.posts||[]).unshift({u:'@channel9_official',t:rv.show+' has been cancelled. coming next week: '+r[1]+', '+r[2]+'.',k:'post',ep:S.ep});N.awards.push({ep:S.ep,t:'Ran '+rv.show+' off the air'});Object.assign(rv,{idx:nx,net:r[0],show:r[1],about:r[2],streak:0})}
  for(const m of L.markets)if(m.st==='open'&&m.type==='war')settle(S,L,m,won?'y':'n')}
 for(const m of L.markets)if(m.st==='open'&&m.type==='war')settle(S,L,m,'__exp');
 if(M.opt.net){const N=S.net,sp=N.sponsor;if(sp&&sp.started){const tot=Math.max(1,E.total),ok=(x.lines[sp.who]||0)/tot>=.08;if(ok){sp.met++;N.budget+=sp.pay}else{sp.missed++;N.budget=Math.max(0,N.budget-Math.round(sp.pay/2));N.approval=Math.round(clamp(N.approval-3,0,100))}
   x.notes.push(sp.name+(ok?' paid $'+sp.pay+'.':' pulled $'+Math.round(sp.pay/2)+': not enough '+nm(sp.who)+'.'));if(--sp.left<=0){N.awards.push({ep:S.ep,t:'Sponsor deal ended: '+sp.name+' ('+sp.met+' of '+(sp.met+sp.missed)+' weeks delivered)'});N.sponsor=null}}
  if(!N.sponsor&&!N.offer&&N.eps>=2&&mrng(S,8181).chance(.4))N.offer=newOffer(S,mrng(S,8182))}
 /* the archive */
 const logs=S.log.filter(l=>l.ep===S.ep).map(l=>l.t),cast=Object.keys(x.lines).sort((a,b)=>x.lines[b]-x.lines[a]).slice(0,4).map(nm),r2=mrng(S,4004),N=S.net;
 const a={ep:S.ep,title:e.title,prem:e.prem,sum:logs.length?logs.slice(-2).join(' '):'The town talked. Nobody learned anything.',cast,guest:e.guest?nm(e.guest):'',events:x.notes.slice(0,7),quote:x.quotes.length?r2.pick(x.quotes):null,runner:x.runner||'',share:e.share,
  bets:M.opt.bets&&(x.bw+x.bl)?{w:x.bw,l:x.bl,net:x.bnet}:null,aud:M.opt.net?{rating:N.rating,viewers:N.viewers,posts:(x.posts||[]).slice(0,3)}:null,order:M.opt.net&&N.aired&&Object.keys(N.aired).length?Object.keys(N.aired):null};
 {const tg=[],has=k=>x.evs.some(v=>v.k===k);if(fin)tg.push('Season finale');if(x.cancelled)tg.push('The episode that got it cancelled');if(e.share>=(S.best||0))tg.push('Best share yet');if(a.aud&&a.aud.rating>=8)tg.push('Rated 8 or better');
  if(x.evs.some(v=>v.k==='idea'&&v.win))tg.push("One of Brick's ideas worked");if(x.evs.some(v=>v.k==='sav'&&S.town.sav===1))tg.push('First visit from the light');if(x.evs.some(v=>v.k==='biz'&&v.stage===4&&/Sold/.test(v.note)))tg.push('A business sold');
  if(x.evs.some(v=>v.k==='redpill'&&v.saved))tg.push('Zeke got Brick back');if(has('gary'))tg.push('Gary said a sentence');{const k=S.ep>=8&&x.segs.find(k=>S.segs[k]===1&&SEGN[k]);if(k)tg.push('First time: '+SEGN[k])}
  if(x.couch>=6)tg.push('The couch went wild');if(x.bnet>=400)tg.push('Big night for predictions');if(x.callbacks>=2)tg.push('Deep cuts');a.tags=tg.slice(0,5)}
 a.star=!!(e.share>=(S.best||0)||(a.aud&&a.aud.rating>=8)||x.evs.some(v=>v.k==='idea'&&v.win)||x.evs.some(v=>v.k==='sav'&&S.town.sav===1)||fin||x.cancelled||a.tags.some(t=>/sold|got Brick back|Gary said/.test(t)));
 a.couch=x.couch;a.season=E.season;
 S.arch.push(a);while(S.arch.length>40){const o=S.arch.shift();S.archOld.n++;if(!S.archOld.best||o.share>S.archOld.best.share)S.archOld.best={ep:o.ep,title:o.title,share:o.share}}
 L.last=a;L.season=null;
 if(E.epIn===LE.SEASON_LEN)L.season=seasonWrap(S,E.season)}
/* ---------------- the ratings war: a rival network, same night, every week ---------------- */
const RIVALS=[["Channel 9","Lake Bay Heights","a soap about rich people with lake views"],["Channel 9","Dome Sweet Dome","a copycat sitcom about a town under a dome. Theirs has a nicer dome."],["Channel 9","COPS: Mistake Bay","nine officers, one car, zero arrests"],["Channel 9","The Real Housewives of Row K","five women and one hot tub, which is the Mayor's"]];
function rival(S){const N=S.net;if(!N.rival){const r=RIVALS[0];N.rival={net:r[0],show:r[1],about:r[2],idx:0,rating:5.7,w:0,l:0,streak:0,last:null}}return N.rival}
function rivalNext(S,r){const N=S.net,rv=rival(S),cp=rv.streak<=-2?.35:0;return Math.round(Math.max(3,Math.min(9.6,rv.rating*.5+5.7*.5+cp+(r.next()-.5)*2.2))*10)/10}
const PHI=z=>1/(1+Math.exp(-1.702*z));
function warOdds(S,rv){const h=S.net.hist.slice(-8).map(x=>x.r);if(h.length<2)return .5;const mu=h.reduce((a,b)=>a+b,0)/h.length,sd=Math.max(.72,Math.sqrt(h.reduce((a,b)=>a+(b-mu)*(b-mu),0)/h.length));return Math.max(.06,Math.min(.94,PHI((mu-rv)/sd)))}
/* ---------------- sponsors: money for putting somebody on screen ---------------- */
const SPONS=[["Kevin's Hot Dogs","the roller is a lifestyle","vern"],["Dome Air","bottled under the lid, for freshness","glenn"],["Brick's Van Rentals","bro, it's a van","brick"],["Diane's Essential Oils","she lives in your house now","trish"],["Golden Garden Fertilizer","grows anything. asks for something back.","mort"],["Bark Box But Worse","it's a box. your dog will eat it.","beef"],["Clipboard Monthly","for the woman who has already written you up","june"],["Spawn Energy","one can, nine of you","cache"],["Ring Light Depot","you're not ugly, you're underlit","volt"],["Laptop Insurance Plus","for when the dog eats it","zeke"]];
function newOffer(S,r){const N=S.net,sp=r.pick(SPONS.filter(s=>LE.CAST[s[2]]));return{name:sp[0],line:sp[1],who:sp[2],pay:Math.round(25+N.tier*10+r.next()*15),eps:4}}
M.sponsor=function(S,yes){need(S);const N=S.net;if(!N.offer)return'none';if(yes){N.sponsor=Object.assign({},N.offer,{left:N.offer.eps,met:0,missed:0});N.awards.push({ep:S.ep,t:'Signed a sponsor: '+N.offer.name})}N.offer=null;ping('order');return'ok'};
/* ---------------- live chat: the fans, typing along while it airs ---------------- */
const short=t=>{t=String(t).replace(/\s+/g,' ').trim();return t.length>60?t.slice(0,57).replace(/\s\S*$/,'')+'...':t};
const CH={
 big:[(d,f)=>'"'+short(d.text)+'" I am on the FLOOR',(d,f)=>nm(d.who).toLowerCase()+' has never missed. never.',(d,f)=>'LMAOOOO '+nm(d.who).toUpperCase(),(d,f)=>'rewinding that. rewinding it again.',(d,f)=>'"'+short(d.text)+'" put it on a shirt'],
 seg:[(d)=>'oh it is '+(SEGN[d.k]||'that bit')+' night',(d)=>'THEY ARE DOING '+String(SEGN[d.k]||'it').toUpperCase(),(d)=>'not '+(SEGN[d.k]||'this')+' again (I am thrilled)',(d)=>'chat. CHAT. '+(SEGN[d.k]||'it')+'.'],
 fight:[(d)=>'FIGHT FIGHT FIGHT',(d)=>'the couch made '+nm(d.a)+' and '+nm(d.b)+' fight and I support the couch',(d)=>nm(d.b).toLowerCase()+' did NOT deserve that. ok maybe a little'],
 couch:[(d)=>'whoever is on that couch is unwell',(d)=>'the couch pressed a button again. I love this couch',(d)=>'COUCH. WHY.',(d)=>'the couch is the real main character'],
 enter:[(d,f)=>f&&f.fav===d.who?'MY FAVORITE IS HERE':'oh no it is '+nm(d.who),(d)=>nm(d.who).toLowerCase()+' walking in like they pay rent',(d)=>'here comes '+nm(d.who).toLowerCase()+'. everybody act natural'],
 fall:[()=>'friendship ENDED',()=>'oh that is going in the group chat',()=>'they will make up by the tag. they always do. (they never do)'],
 goalwin:[(d)=>nm(d.who).toUpperCase()+' DID IT. WHAT.',()=>'I have money on the other thing. I have lost money.'],
 goallose:[()=>'of course not lmao',(d)=>'never in doubt. it was never going to happen.',()=>'the lesson is there is no lesson'],
 sav:[()=>'THE LIGHT GUY',()=>'hydrate. he said hydrate. I am hydrating.'],
 patch:[()=>'STOP FUCKING WITH THE GAME',()=>'patch notes are canon to me'],
 callback:[(d)=>'DEEP CUT. '+short(d.np),()=>'the writers remember (there are no writers)'],
 title:[(d)=>'"'+d.title+'" lets GOOO',()=>'first time watcher, what am I in for',()=>'sat down. snacks out. ready.'],
 end:[()=>'see you next week. I have a theory.',()=>'that was the best episode (I say this every week)',()=>'ok but what about the hum']};
const HATE=['this show is bad and I have watched every episode','I am only here to be mad','turned it off. turned it back on.','worst episode yet (lying)'];
function liveChat(S,E,L,e){const t=e.t,r=mrng(S,E.evn*31+7);let k=null,d=e;L.cgap=(L.cgap||0)+1;
 if(t==='line'&&e.sfx==='biglaugh')k='big';else if(t==='seg'&&e.k!=='sav')k='seg';else if(t==='seg')k='sav';else if(t==='fight')k='fight';else if(t==='couch'&&e.kind!=='fight')k='couch';else if(t==='enter'&&!e.couch&&LE.CAST[e.who])k='enter';
 else if(t==='rel'&&e.d<0)k='fall';else if(t==='goalres')k=e.win?'goalwin':'goallose';else if(t==='patch')k='patch';else if(t==='callback')k='callback';else if(t==='title')k='title';else if(t==='end')k='end';
 if(!k)return;const must=k==='title'||k==='end'||k==='goalwin'||k==='goallose'||k==='sav'||k==='fight';if(!must&&(L.cgap<5||r.chance(k==='big'?.35:.55)))return;L.cgap=0;
 const fan=d.who?FANS.find(f=>f.fav===d.who&&r.chance(.6))||r.pick(FANS):r.pick(FANS);let text=fan.hater&&r.chance(.6)?r.pick(HATE):r.pick(CH[k])(d,fan);if(r.chance(.2)&&fan.tic)text+=fan.tic;
 const p={u:fan.u,t:text,k};(L.chat=L.chat||[]).push(p);if(L.chat.length>40)L.chat.shift();ping('chat',p)}
M.chat=()=>{const L=M.live;return L&&L.chat?L.chat.slice():[]};
/* ---------------- the cast, as the season has seen them ---------------- */
M.castBoard=function(S){need(S);const St=S.stat,N=S.net,L=M.live,x=L&&L.x,out=[];
 for(const id of LE.CAST_IDS){const C=LE.CAST[id];if(!C)continue;let fr=null,en=null;for(const k in S.rel){const p=k.split('|');if(p.indexOf(id)<0)continue;const o=p[0]===id?p[1]:p[0];if(!LE.CAST[o])continue;const v=S.rel[k];if(v>0&&(!fr||v>fr[1]))fr=[o,v];if(v<0&&(!en||v<en[1]))en=[o,v]}
  const mem=S.mem.rec.concat(S.mem.canon).filter(z=>(z.who||[]).indexOf(id)>=0).slice(-1)[0];
  out.push({id,name:C.name,col:C.col,tag:C.tag,lines:St.lines[id]||0,big:St.big[id]||0,pop:M.opt.net&&N.eps?Math.round(N.pop[id]||0):null,tonight:x?x.lines[id]||0:0,friend:fr?nm(fr[0]):'',enemy:en?nm(en[0]):'',mem:mem?mem.np:''})}
 return out.sort((a,b)=>b.lines-a.lines)};
/* ---------------- seasons ---------------- */
function seasonWrap(S,n){const eps=S.arch.filter(a=>a.season===n),B=S.bank,N=S.net,cnt=f=>{const c={};for(const a of eps){const k=f(a);if(k)c[k]=(c[k]||0)+1}return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]};
 const best=eps.slice().sort((a,b)=>b.share-a.share)[0],mvp=cnt(a=>a.cast[0]),quoted=cnt(a=>a.quote&&a.quote.who),wild=eps.slice().sort((a,b)=>(b.couch||0)-(a.couch||0))[0],aw=[];
 if(best)aw.push(['EPISODE OF THE SEASON','"'+best.title+'" (episode '+best.ep+', share '+best.share.toFixed(1)+')']);if(mvp)aw.push(['MOST LINES, MOST WEEKS',mvp[0]+' ('+mvp[1]+' episodes)']);if(quoted)aw.push(['BIGGEST LAUGHS',quoted[0]+' ('+quoted[1]+' episodes)']);
 if(best&&best.quote)aw.push(['LINE OF THE SEASON',best.quote.who+': "'+best.quote.text+'"']);if(wild&&wild.couch)aw.push(['THE COUCH WENT HARDEST ON','"'+wild.title+'" ('+wild.couch+' interruptions)']);
 const T=S.town,g=T.goals||{w:0,l:0};aw.push(['GOALS ACTUALLY ACHIEVED',g.w+' of '+(g.w+g.l)+', all time']);
 const w={n,eps:eps.length,awards:aw,best:best?{ep:best.ep,title:best.title}:null};
 if(M.opt.bets&&B.season&&B.season.n===n){const mine=B.coin-B.season.coin0-(B.sfree||0),rows=Object.keys(B.rivals||{}).map(u=>({u,net:(B.rivals[u]||0)-(B.season.r0[u]||1000)}));rows.push({u:'YOU (the couch)',net:mine,me:1});rows.sort((a,b)=>b.net-a.net);
  w.bets={net:mine,rank:rows.findIndex(r=>r.me)+1,of:rows.length,champ:rows[0].u};B.seasonHist=(B.seasonHist||[]).concat([{n,net:mine,rank:w.bets.rank,of:rows.length}]).slice(-20);if(w.bets.rank===1)aw.push(['PREDICTION CHAMPION','You, the couch, up '+mine+' coins'])}
 if(M.opt.net){const rt=eps.filter(a=>a.aud).map(a=>a.aud.rating);if(rt.length){w.net={avg:rt.reduce((a,b)=>a+b,0)/rt.length,viewers:N.viewers,home:N.home};N.budget+=60;N.awards.push({ep:S.ep,t:'Season '+n+' wrapped, averaging '+w.net.avg.toFixed(1)});N.seasons=(N.seasons||[]).concat([{n,avg:w.net.avg,viewers:N.viewers}]).slice(-20)}}
 S.seasons=(S.seasons||[]).concat([w]).slice(-12);addMem(S,{np:'the end of season '+n,canon:1});return w}
/* ongoing storylines, for the town page: [what, where it stands, how far along 0..1] */
M.storylines=function(S){const T=S.town||{},out=[],nmc=id=>(LE.CAST[id]||{}).name||id;
 if(T.biz&&T.biz.stage<=4)out.push(["Brick's business: "+T.biz.name,['about to be pitched','funded, not open yet','open','in trouble, or growing','about to end'][T.biz.stage]+', $'+Math.round(T.biz.cash).toLocaleString()+' on hand',T.biz.stage/4]);
 if(T.junepct!==undefined)out.push(["Zeke bringing June round to the Mayor's side",T.junepct+'% converted. He keeps the number on his phone.',T.junepct/49]);
 if(T.patch)out.push(["Zeke's game",'Patch 0.'+T.patch+'. Ninety percent done, as ever.',.9]);
 if(T.tape)out.push(["Sav's seven-track tape",T.tape+' of 7 tracks',T.tape/7]);
 if(T.wed)out.push(['Picking a wedding date',T.wed+' attempts. No date.',Math.min(.95,T.wed/12)]);
 if(T.hearings)out.push(["The Mayor's hearing",'Postponed '+T.hearings+(T.hearings===1?' time':' times')+'. Approval '+T.approval+'%.',T.approval/100]);
 if(T.pills)out.push(['Getting Brick off the pill',(T.pillsaved||0)+' of '+T.pills+(T.pills===1?' rescue':' rescues')+' worked',(T.pillsaved||0)/T.pills]);
 if(T.brick)out.push(["Brick's ideas",(T.brick.w||0)+' worked, '+(T.brick.l||0)+' did not',(T.brick.w||0)/Math.max(1,(T.brick.w||0)+(T.brick.l||0))]);
 if(T.spawns)out.push(["Cache's spawns",T.spawns+' made so far',Math.min(1,T.spawns/40)]);
 if(T.crashes)out.push(["June's patience",'Purse put down '+T.crashes+(T.crashes===1?' time':' times'),Math.min(1,T.crashes/10)]);
 if(S.arcs)for(const ar of S.arcs.list){const A=LE.ARCS[ar.id];if(A)out.unshift(['Season arc: '+A.name,ar.res?(ar.res==='win'?'It happened.':'Not this season.'):A.goal+'. Part '+Math.min(3,ar.stage)+' of 3 so far.',ar.res==='win'?1:ar.stage/3])}
 const SL=LE.SEASON_LEN,ep=S.ep||0,inS=ep%SL;out.unshift(['Season '+(Math.floor(ep/SL)+1),inS===0&&ep?'Season '+ep/SL+' is wrapped. A premiere is next.':(SL-inS)+' episodes until the finale',inS/SL]);
 return out};
M.report=function(S){const L=M.live;return L&&L.last?{arch:L.last,bets:M.opt.bets,net:M.opt.net,season:L.season}:null};
})();
