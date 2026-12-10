/* ================================================================
   MISTAKE BAY - the writers' room. No DOM in here: it runs in node
   for the soak test and in the page for the show.
   An episode is a generator of cues. It stops at each 'choice' cue
   and waits for the couch; everything after is written from that
   answer and from the season's memory (relationships, flags, log).
   ================================================================ */
(function(){
const LE=globalThis.LE;
LE.TITLE='MISTAKE BAY';
LE.BLEEP=/\b(mother)?fuck\w*|\bdipshit\w*|\bprick\w*|\bbastard\w*|\bbullshit\b|\bshit\w*|\basshole\w*|\bass\b|\bbitch\w*|\bdick\w*|\bgoddamn\w*/gi;

function rng(seed){let a=seed>>>0;const next=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const R={next,int:n=>Math.floor(next()*n),chance:p=>next()<p,pick:a=>a[Math.floor(next()*a.length)],
  shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
  weighted:(items,w)=>{let t=0;const ws=items.map(x=>{const v=Math.max(0,w(x));t+=v;return v});if(t<=0)return R.pick(items);let r=next()*t;for(let i=0;i<items.length;i++){r-=ws[i];if(r<=0)return items[i]}return items[items.length-1]}};
 return R}
LE.rng=rng;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};

LE.createSeason=function(seed){return{v:1,seed:seed>>>0,ep:0,rel:{},flags:{},log:[],used:{},lastPrem:[],lastGuests:[],apps:{},best:0}};
const relKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
/* scenes where nobody wanders in or cuts across: somebody is telling a story */
const QUIET={sav:1,exile:1,timeline:1,beefday:1,gary:1,haters:1,hasbara:1,redpill:1,crashout:1,blackout:1,brotalk:1,funeral:1,alphatest:1,night3am:1};

/* how long a cue plays, roughly, at normal speed: the same sums the player uses */
LE.cueSecs=function(c){const w=s=>String(s||'').split(' ').length;switch(c.t){case'line':return Math.max(1.8,Math.min(8,1.4+w(c.text)*.33))+.5;case'conf':return 3+w(c.text)*.33;case'action':return Math.max(1.6,w(c.text)*.3)+.3;case'slug':return 1.5;case'card':return 2.6;case'booth':return(c.lines||[]).reduce((a,l)=>a+1+w(l.text)*.25,.3);case'choice':return LE.CHOICES_ON?12:.4;case'news':return 2.2+(c.lines||[]).length*1.6;case'do':return 1.2;case'enter':return .8;case'exit':return .7;case'couch':return 1.3;default:return .3}};
/* how somebody brings up the past depends on what kind of past it is: [the one who remembers, the answer] */
LE.RECALL={
 secret:[["Should I tell everybody about {m}? Because I will. I've been dying to.","You PROMISED. You promised on the dog."],["Everybody here knows about {m} now, by the way.","Who told? WHO TOLD?"],["I've been very good about {m}. I've only told nine people.","Nine is EVERYBODY."],["{M}. I think about it every time you talk.","Then stop listening. Everyone else has."]],
 promise:[["Remember {m}? How's that going?","It's in progress. It's been in progress the whole time."],["You know what I still remember? {M}.","Things came up. Mostly me."],["I wrote down {m}. I've got it laminated.","Laminate THIS."],["Hey. {M}. Any update?","I'm waiting for the right moment. It's not this one."]],
 rivalry:[["Is this about {m}? This is about {m}.","It's ALWAYS about {m}."],["We are not doing {m} again. Not in front of the couch.","The couch LOVES {m}."],["After {m}, I'd have thought you'd learned.","I learned. I learned to win next time."],["I haven't forgiven anybody for {m}.","Nobody asked you to. Nobody ever asks you anything."]],
 embarrassing:[["I'm sorry, I can't look at you without thinking about {m}.","We said we would never bring that up."],["Nobody's mentioned {m} in weeks. Until now. I just did.","Why are you like this?"],["Do you want to talk about {m}? Because the town still does.","The town needs a hobby."],["{M}. Still the funniest thing I've ever seen.","It was a medical event."]]};
/* places the network can build. Once built they are part of the town for good. */
LE.PLACES={
 mall:{name:'THE MISTAKE BAY MALL (HALF OPEN)',sub:'three stores. one is closed forever. the fountain works.',
  open:["*A ribbon. A pair of novelty scissors the size of a child. MAYOR GLENN holds them like a sword.","glenn: Citizens. Today we open a mall. The first mall under a Dome in recorded history, because nobody else would do this.","brick: Bro. The mall was MY idea, bro. I said 'what if a mall', bro. In 2019. To Gary.","glenn: And I heard you, through my staff. Zeke.","*The ribbon is cut. One of the three stores immediately closes. Forever. ^^","vern: Two stars. The fountain's nice. The pretzel's wet.","mort: I bought the fountain. Every coin in it is mine. Make a wish. Go on. ^","brick: Bro, I'm getting a phone case, bro. For the van. The van doesn't have a phone. It's a statement, bro. ^^","#log The mall opened. One store closed during the ribbon cutting.","%chaos 1"],
  beat:["The mall. The pretzel stand is open. The store next to it is CLOSED (FOREVER), with a little sign that says 'sorry'.","The mall fountain has three coins in it. Mort put all three in. He checks on them.","The mall's escalator only goes up. Nobody has worked out how anyone gets down.","The mall. Somebody is walking a dog past PHONE CASES 4 U. It's Beef. He's alone.","A kiosk at the mall sells one thing: lotion. Nobody has ever bought the lotion."]},
 casino:{name:'THE LUCKY DOME CASINO',sub:'the house always wins. the house is mort.',
  open:["*A red carpet that is actually a regular carpet painted red. Still wet. MAYOR GLENN cuts the ribbon. It is also wet.","glenn: Citizens. A casino. For the economy. And for the jar. The swear jar now has a craps table.","mort: Welcome to the Lucky Dome. I'm not the owner. The owner is a company. The company is me. I'm also the dealer. ^","brick: Bro, I've been waiting for this my whole life, bro. I've got lines on everything in here, bro. Even the carpet. ^^","vern: One star. The slot machines are just my scratch-offs, glued to a box.","*The first spin of the roulette wheel lands on a number that isn't on the wheel. MORT smiles. ^o","#log The casino opened. The house won the first spin with a number that isn't on the wheel.","%chaos 1"],
  beat:["The Lucky Dome. Every slot machine plays the same three notes. Two of them are a little flat.","The casino. Mort is dealing. Everybody at the table is losing, including a man who isn't playing.","The Lucky Dome. A sign by the door: 'NO SOULS AS CHIPS. (UNLESS.)'","The casino. Brick has a table. He's not gambling at it. He's taking bets on the other tables."]},
 lanes:{name:'GUTTER LANES',sub:'four lanes. three work. gary has a perfect game.',
  open:["*Four lanes. Rental shoes in a pile. MAYOR GLENN cuts a ribbon tied between two pins. Both pins fall over. Strike.","glenn: Bowling. The sport of mayors. I bowled a perfect game once, in a dream, and I've had it certified.","brick: Bro, I invented bowling, bro. Not the first one. A better one. Where you're allowed to walk down the lane, bro.","gary: ...Excuse me.","*GARY bowls. Strike. Strike. Strike. The screen reads 300 before he's finished his second frame. Nobody speaks. ^^","vern: Four stars. The first four stars I've given since the eighties. It's for Gary. The shoes are one star.","#log Gutter Lanes opened. Gary bowled a perfect game during the ribbon cutting.","%heart 1"],
  beat:["Gutter Lanes. Lane four only takes left-handed balls. Nobody knows how it knows.","Gutter Lanes. The scoreboard still says GARY 300. Nobody has the heart to reset it.","Gutter Lanes. The rental shoes smell like a decision.","Gutter Lanes. Brick is on lane two, explaining his technique. It's mostly yelling."]}};
for(const k in LE.PLACES)LE.SETS[k]=LE.PLACES[k].name;
/* how likely each crew segment is: its base weight, the network's tone, how often it has run, and the season plan:
   a boost the longer it has been away, and a bigger one if a regular has had none of their own events yet this season */
LE.segWeight=function(S,x,dir,cnt){const SL=LE.SEASON_LEN,season=Math.floor(((S.ep||1)-1)/SL)+1,inS=((S.ep||1)-1)%SL+1,last=(S.segLast||{})[x],since=last?S.ep-last:S.ep+20;
 let w=(x==='biz'?2.5:(LE.SEGW&&LE.SEGW[x])||1)*(((dir||{}).tone||{})[x]||1)/(1+((cnt||S.segs||{})[x]||0)*.6);w*=1+Math.min(2.5,since/24);
 const own=LE.SEGOWN&&LE.SEGOWN[x];if(own&&inS>=3){const cov=(S.cover&&S.cover.season===season&&S.cover.n)||{};if(own.some(id=>!cov[id]))w*=2.2}return w};
LE.LENGTHS={short:330,std:450,long:720};LE.SEASON_LEN=12;
LE.startEpisode=function(S,opts){
 opts=opts||{};S.ep++;S.gags=S.gags||{};for(const l of S.log)l.t=l.t.replace(/^log /,'');S.town=S.town||{approval:50,jar:0};S.segs=S.segs||{};S.town.houses=S.town.houses||[];
 const R=rng(hash(S.seed+':'+S.ep)),C=LE.CAST,REG=LE.CAST_IDS,TALK=LE.TALKERS;
 const E={n:S.ep,title:'',m:{chaos:0,heart:0,filth:0},lines:{},total:0,bro:0,swears:0,lies:0,laughs:0,boos:0,auto:0,script:[],roles:{},vars:{},stage:[],set:null,guest:null,heck:false,heckled:false,choices:[],q:[],couch:0,last:null,fights:0};
 const name=id=>C[id]?C[id].name:id;
 /* structured events: everything the optional systems (memory, predictions, audience, archive) know about the show comes through here */
 E.ev=[];E.evn=0;const ev=(t,d)=>{const e=Object.assign({t,n:E.evn++},d||{});E.ev.push(e);if(E.ev.length>300)E.ev.shift();if(LE.Meta)LE.Meta.on(S,E,e);return e};E.emit=ev;
 const DIR=Object.assign({},(LE.Meta&&!opts.endless&&LE.Meta.direct(S))||{});E.dir=DIR;
 /* ---- seasons: twelve episodes, the last one is the finale, the next one is a premiere ---- */
 const SL=LE.SEASON_LEN;E.season=Math.floor((S.ep-1)/SL)+1;E.epIn=(S.ep-1)%SL+1;S.relLast=Object.assign({},S.rel);E.relWas=S.relSeason&&S.relSeason.season!==E.season?S.relSeason.rel:null;if(!S.relSeason||S.relSeason.season!==E.season)S.relSeason={season:E.season,rel:Object.assign({},S.rel)};
 if(!opts.endless){if(E.epIn===SL&&!DIR.finale){DIR.finale=1;DIR.segs=Math.max(DIR.segs||3,4);DIR.titlePre=(DIR.titlePre||'')+'Season Finale: ';DIR.card=DIR.card||['SEASON '+E.season+' FINALE','everything is at stake. same as every week, only louder.'];DIR.boothOpen=DIR.boothOpen||["It's the season finale, Nigel.","Twelve weeks, Hal. Nobody's learned a thing. Let's see them not learn it one more time."]}
  if(E.epIn===1&&E.season>1){DIR.card=DIR.card||['SEASON '+E.season+' PREMIERE','previously, on everything'];DIR.boothOpen=DIR.boothOpen||["Welcome back, Nigel. Season "+E.season+".","Same town, Hal. Same Dome. Same people, somehow, slightly worse."]}}
 /* the season plan: one event for every regular, plus extra Brick and Zeke and household nights, in a shuffled queue */
 if(!opts.endless&&LE.SEGOWN&&(!S.plan||S.plan.season!==E.season)){const R1=rng(hash(S.seed+':plan:'+E.season)),q=[],owned=id=>Object.keys(LE.SEGOWN).filter(k=>LE.SEGX[k]&&LE.SEGOWN[k].indexOf(id)>=0);
  for(const id of R1.shuffle(LE.CAST_IDS)){const ks=owned(id).filter(k=>q.indexOf(k)<0);if(ks.length)q.push(R1.pick(ks))}
  for(const g of [['brotrip','bzbet','alphatest','funeral','brotalk','bropod','heist','bootcamp','bzsit','ridealong'],['brotrip','bzbet','alphatest','funeral','brotalk','bropod','heist','bootcamp','bzsit','ridealong'],['vet','walk','bday','otherdog','night3am','beefpov'],['dianerage'],['crashout','errands']]){const ks=g.filter(k=>LE.SEGX[k]&&q.indexOf(k)<0);if(ks.length)q.push(R1.pick(ks))}
  S.plan={season:E.season,q:R1.shuffle(q)}}
 if(!opts.endless&&!DIR.seg&&S.plan&&S.plan.q.length)DIR.seg=S.plan.q[0];
 if(!opts.endless&&S.plan&&!DIR.opening){const pq=S.plan.q.filter(k=>k!==DIR.seg);if(pq.length&&rng(hash(S.seed+':cold:'+S.ep)).chance(.6))DIR.cold=pq[0]}
 E.finale=!!DIR.finale;
 if(!opts.endless&&LE.ARC_IDS&&(!S.arcs||S.arcs.season!==E.season)){const prev=(S.arcs&&S.arcs.list||[]).map(a=>a.id),R0=rng(hash(S.seed+':arcs:'+E.season)),pool=LE.ARC_IDS.filter(id=>prev.indexOf(id)<0);const pick=[],whos=new Set();for(const id of R0.shuffle(pool.length>=3?pool:LE.ARC_IDS)){const w=LE.ARCS[id].who;if(whos.has(w))continue;whos.add(w);pick.push(id);if(pick.length>=3)break}S.arcs={season:E.season,list:pick.map(id=>({id,stage:0,res:null}))}}const LEN=opts.len||S.len||'std';if(!opts.endless){if(LEN==='short')DIR.segs=Math.min(DIR.segs||3,1);else if(LEN==='long')DIR.segs=Math.max(DIR.segs||3,4)}
 /* ---- runtime: every episode has a budget, so it always gets to its ending ---- */
 E.secs=0;E.budget=(LE.LENGTHS[LEN]||LE.LENGTHS.std)*(E.finale?1.3:1);E.forceWrap=0;
 const late=f=>E.forceWrap||E.secs>E.budget*f;E.late=late;
 /* pace: shorter episodes keep every scene tighter (fewer interruptions, booth riffs and improvised tails) */
 E.pace=Math.min(1,E.budget/900);E.hk=E.pace<.7?.45:E.pace<.9?.7:1;

 /* a pool pick that does not repeat until the pool is used up (remembered across the season) */
 function fresh(key,arr){if(!arr||!arr.length)return'';let u=S.used[key];if(!u||u.length>=Math.min(arr.length,48))u=S.used[key]=[];
  const left=[];for(let i=0;i<arr.length;i++)if(u.indexOf(i)<0)left.push(i);const i=R.pick(left);u.push(i);return arr[i]}
 function fill(s,extra){return s.replace(/\{([a-zA-Z_0-9]+)(?:\.([a-z]+))?\}/g,(m,k,f)=>{
   if(extra&&k in extra)return extra[k];
   if(k in E.vars){const v=E.vars[k];return typeof v==='string'?v:(f?v[f]:v.n)}
   if(k in E.roles)return name(E.roles[k]);if(C[k])return name(k);
   throw new Error('unfilled slot '+m+' in: '+s)})}
 function who(tok){if(E.roles[tok])return E.roles[tok];if(C[tok])return tok;throw new Error('unknown speaker '+tok)}
 function pool(id,p,target){/* yes and no only answer questions; otherwise react */if((p==='yes'||p==='no')&&!(E.lastLine&&/\?["')]?\s*$/.test(E.lastLine.text)))p='huh';if(p==='burn'&&target){ev('burn',{from:id,to:target});if(id!=='zeke'&&LE.ZDEF&&LE.ZDEF[target]&&E.stage.indexOf('zeke')>=0)E.zdef=target}const to=target&&LE.TO&&LE.TO[id+'>'+target]&&LE.TO[id+'>'+target][p];if(to&&R.chance(.7))return fresh(id+'>'+target+'.'+p,to).replace(/\{T\}/g,name(target));const c=C[id],arr=c[p]&&c[p].length?c[p]:c.huh;return fresh(id+'.'+p,arr).replace(/\{T\}/g,target?name(target):'you')}
 function castRole(spec,taken){let from=(spec.from||REG).filter(x=>taken.indexOf(x)<0);if(!from.length)from=REG.filter(x=>taken.indexOf(x)<0);
  return R.weighted(from,x=>(DIR.push===x?5:(LE.RARE&&LE.RARE[x])||1)*((spec.like||[]).indexOf(x)>=0?3:1)/(1+(S.apps[x]||0)*.35))}

 function*say(id,text,o){o=o||{};let sfx=null;const m=text.match(/\s\^(\^|o|a)?$/);
  if(m){sfx=m[1]==='^'?'biglaugh':m[1]==='o'?'gasp':m[1]==='a'?'aww':'laugh';text=text.slice(0,m.index)}
  text=fill(text);if(o.voice&&LE.VOICE[id]&&text[0]!=='(')text=LE.VOICE[id](text,R);if(LE.ALWAYS&&LE.ALWAYS[id])text=LE.ALWAYS[id](text,R);
  if(E.stage.indexOf(id)<0){E.stage.push(id);yield{t:'enter',who:id,name:name(id)}}
  E.lastLine={who:id,text};const sw=(text.match(LE.BLEEP)||[]).length;E.swears+=sw;E.bro+=(text.match(/\bbro\b/gi)||[]).length;
  E.lines[id]=(E.lines[id]||0)+1;E.total++;if(sw)E.m.filth+=.25;E.last=id;E.since=(E.since||0)+1;
  const clean=text.replace(LE.BLEEP,'[BLEEP]');
  E.script.push({k:'line',who:name(id).toUpperCase(),paren:o.paren||'',text});ev('line',{who:id,sfx,text});
  yield{t:'line',who:id,name:name(id),text,clean,paren:o.paren||'',sfx,swears:sw,col:C[id].col};
  E.lastSfx=sfx;if(E.zdef&&id!=='zeke'){const t=E.zdef;E.zdef=null;if(E.stage.indexOf('zeke')>=0&&R.chance(.65))yield*say('zeke',fresh('zdef.'+t,LE.ZDEF[t])+' ^')}
  if(E.heck&&!E.heckled&&!C[id].silent){E.heck=false;E.heckled=true;const h=pool(id,'heck');
   E.lines[id]++;E.total++;E.script.push({k:'line',who:name(id).toUpperCase(),paren:'to the couch',text:h});
   yield{t:'line',who:id,name:name(id),text:h,clean:h.replace(LE.BLEEP,'[BLEEP]'),paren:'to the couch',sfx:'laugh',swears:0,col:C[id].col,aside:true}}}
 /* a voice on the phone: heard, not on stage */
 function*phone(id,text){let sfx=null;const m=text.match(/\s\^(\^|o|a)?$/);if(m){sfx=m[1]==='^'?'biglaugh':'laugh';text=text.slice(0,m.index)}if(LE.ALWAYS&&LE.ALWAYS[id])text=LE.ALWAYS[id](text,R);E.lines[id]=(E.lines[id]||0)+1;E.total++;E.script.push({k:'line',who:name(id).toUpperCase(),paren:'on the phone',text});ev('line',{who:id,sfx,text});yield{t:'line',who:id,name:name(id),text,clean:text.replace(LE.BLEEP,'[BLEEP]'),paren:'on the phone',sfx,swears:0,col:C[id].col,aside:true}}
 function subjects(text){const lo=text.toLowerCase();return E.stage.map(id=>({id,i:lo.indexOf(name(id).toLowerCase().split(' ')[0])})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i).map(x=>x.id)}
 function*action(text){let sfx=null;const m=text.match(/\s\^(\^|o|a)?$/);if(m){sfx=m[1]==='^'?'biglaugh':m[1]==='o'?'gasp':m[1]==='a'?'aww':'laugh';text=text.slice(0,m.index)}text=fill(text);{const sub=subjects(text);if(sub.length)for(const w of LE.ACT_WORDS||[])if(w[0].test(text)){if(E.justDid!==sub[0]+w[1])yield{t:'do',who:sub[0],kind:w[1],to:sub[1]||null,prop:w[2]||null,bg:true};break}E.justDid=null}
  E.script.push({k:'action',text});yield{t:'action',text,sfx}}
 function*pair(a,b){const ex=LE.PAIR[a+'>'+b];
  if(ex&&!C[a].guest){const p=fresh('pair.'+a+'>'+b,ex);for(let i=0;i<p.length;i++)yield*say(i%2?b:a,p[i]+(i===p.length-1?' ^':''))}
  else{yield*say(a,C[a].guest?pool(a,'hi'):pool(a,'burn',b));yield*say(b,(C[a].guest?pool(b,'burn',a):pool(b,'huh'))+' ^')}}
 function*run(list,o){o=o||{};for(const raw of list){
   while(E.q.length)yield*interrupt(E.q.shift());
   if(!o.noRiff&&(E.since||0)>=(E.nextRiff||(E.nextRiff=Math.round((9+R.int(5))/E.hk)))&&E.stage.length){E.since=0;E.nextRiff=Math.round((9+R.int(6))/E.hk);const AX=LE.Anchors&&R.chance(.88)?LE.Anchors.riff(actx()):null;if(AX){yield*anchors(AX,true)}else{const B=LE.BOOTH,p=fresh('riff',B.riff),two=R.chance(.7);E.script.push({k:'booth',text:'HAL (V.O.): '+p[0]});if(two)E.script.push({k:'booth',text:'NIGEL (V.O.): '+p[1]});
    yield{t:'booth',quick:true,lines:two?[{name:B.a.name,col:B.a.col,text:p[0],v:B.a},{name:B.b.name,col:B.b.col,text:p[1],v:B.b}]:[{name:B.b.name,col:B.b.col,text:p[1],v:B.b}]}}}
   /* Triston wanders through: allergies, the bag, and a story nobody asked for */
   if(LE.TRIS&&!o.noK&&E.set!=='ft'&&!(QUIET[E.mode]||E.wrap)&&E.stage.length>=2&&E.stage.indexOf('triston')<0&&(E.tk=(E.tk||0)+E.hk)>=(E.tn||(E.tn=60+R.int(70)))&&E.lastSfx){E.tk=0;E.tn=130+R.int(110);const Tr=LE.TRIS,o1=E.last&&E.stage.indexOf(E.last)>=0&&!C[E.last].silent?E.last:E.stage.find(q=>!C[q].silent),story=R.chance(.6);
    E.stage.push('triston');ev('enter',{who:'triston'});yield{t:'enter',who:'triston',name:name('triston')};yield*action(fresh('trin',Tr.enter).slice(1));yield*say('triston',fresh(story?'trstory':'trbag',story?Tr.story:Tr.bag)+' ^');if(o1)yield*say(o1,(Tr.react[o1]?fresh('trre.'+o1,Tr.react[o1]):fresh('trgen',Tr.gen))+' ^^');yield*say('triston',fresh('trout',Tr.out));{const i=E.stage.indexOf('triston');if(i>=0){E.stage.splice(i,1);yield{t:'exit',who:'triston',name:name('triston')}}}}
   /* Brick's wife turns up, off screen. He mouths off. It never goes his way. */
   if(LE.WIFE&&!o.noK&&E.set!=='ft'&&!(QUIET[E.mode]||E.wrap)&&S.town.cured!==S.ep&&E.stage.indexOf('brick')>=0&&E.stage.length>=2&&(E.wk=(E.wk||0)+E.hk)>=(E.wn||(E.wn=30+R.int(40)))&&E.lastSfx){E.wk=0;E.wn=90+R.int(80);const W=LE.WIFE,o1=R.pick(E.stage.filter(q=>q!=='brick'&&W.react[q]));S.town.wife=(S.town.wife||0)+1;LE.noJ=true;
    yield*action(fresh('wcome',W.come).slice(1));yield*say('brick',fresh('wrude',W.rude)+' ^o');yield{t:'fx',fx:'shake'};yield*action(fresh('wlands',W.lands).slice(1));if(o1)yield*say(o1,W.react[o1]+' ^');if(R.chance(.6))yield*say('brick',fresh('wsorry',W.sorry)+' ^a');LE.noJ=false;ev('wife',{})}
   /* Brick calls Zeke, wherever Zeke is: it's time */
   if(LE.BCALL&&!o.noK&&E.set!=='ft'&&!(QUIET[E.mode]||E.wrap)&&E.mode!=='sesh'&&E.stage.indexOf('zeke')>=0&&E.stage.indexOf('brick')<0&&(E.bk=(E.bk||0)+E.hk)>=(E.bn||(E.bn=18+R.int(16)))&&E.lastSfx){E.bk=0;E.bn=45+R.int(40);const B=LE.BCALL,yes=R.chance(.4);yield*action(fresh('bring',B.ring).slice(1));yield*phone('brick',fresh('bcall',B.call));yield*say('zeke',fresh(yes?'bzyes':'bzno',yes?B.zyes:B.zno));yield*phone('brick',fresh(yes?'bgood':'blate',yes?B.good:B.late)+' ^^');if(!yes)E.jcursed=1;E.wantSesh=1;ev('bcall',{yes})}
   /* Kael Brennick turns up, narrating, every so often */
   if(LE.KENTER&&!o.noK&&E.set!=='ft'&&!(QUIET[E.mode]||E.wrap)&&E.stage.length>=2&&E.stage.indexOf('rhett')<0&&(E.kk=(E.kk||0)+E.hk)>=(E.kn||(E.kn=40+R.int(40)))&&E.lastSfx){E.kk=0;E.kn=70+R.int(60);const o1=E.last&&E.stage.indexOf(E.last)>=0&&!C[E.last].silent?E.last:E.stage.find(x=>!C[x].silent);
    E.stage.push('rhett');ev('enter',{who:'rhett'});yield{t:'enter',who:'rhett',name:name('rhett')};yield*action(fresh('kenter',LE.KENTER).slice(1));yield*say('rhett',fresh('knarr',LE.KNARR)+' ^');if(o1&&LE.KSTOP[o1])yield*say(o1,fresh('kstop.'+o1,LE.KSTOP[o1])+' ^^');else if(o1)yield*say(o1,'Is he... narrating? ^^')}
   /* June is never far away: she walks in, clipboard first, and has a note for whoever is talking */
   if(LE.JROAST&&!o.noK&&E.set!=='ft'&&!(QUIET[E.mode]||E.wrap)&&E.stage.length>=2&&E.stage.indexOf('june')<0&&(E.jw=(E.jw||0)+E.hk)>=(E.jwn||(E.jwn=14+R.int(10)))&&E.last&&!C[E.last].silent&&E.lastSfx){E.jw=0;E.jwn=18+R.int(12);const t=E.last;E.stage.push('june');ev('enter',{who:'june'});yield{t:'enter',who:'june',name:name('june')};yield*action(fresh('jenter',LE.JENTER).slice(1));yield*say('june',pool('june','burn',t)+' ^^');if(E.stage.indexOf(t)>=0)yield*say(t,pool(t,'huh'))}
   /* Saphhy has two moods */
   if(LE.SAPH&&E.set!=='ft'&&!(QUIET[E.mode]||E.wrap)&&E.mode!=='drive'&&E.stage.indexOf('trish')>=0&&(E.sk=(E.sk||0)+E.hk)>=(E.sn||(E.sn=8+R.int(7)))&&E.lastSfx&&E.last){E.sk=0;E.sn=11+R.int(9);const t=E.last!=='trish'&&E.stage.indexOf(E.last)>=0?E.last:(E.stage.find(x=>x!=='trish')||'trish'),K=LE.SAPH,f=l=>l.replace(/\{T\}/g,name(t).toUpperCase()).replace('{w}',R.pick(K.words));
    if(R.chance(.6))yield*action(f(fresh('sapcute',K.cute)).slice(1));else{yield*action(f(fresh('saprage',K.rage)).slice(1));yield{t:'fx',fx:'shake'};yield*action(f(fresh('saprage2',K.rage2)).slice(1));if(K.back[t]&&E.stage.indexOf(t)>=0)yield*say(t,K.back[t]);yield*run([fresh('sapcalm',K.calm)],{noK:true});ev('saph',{rage:1})}}
   /* Lil Cache cannot stay out of it */
   if(LE.JROAST&&!(QUIET[E.mode]||E.wrap)&&E.stage.indexOf('cache')>=0&&(E.ck=(E.ck||0)+E.hk)>=(E.cn||(E.cn=7+R.int(5)))&&E.last&&E.last!=='cache'&&E.lastSfx){E.ck=0;E.cn=8+R.int(6);if(R.chance(.3)){yield{t:'fx',fx:'spawn',who:'cache'};yield*say('cache',fresh('cspawn',LE.CSPAWN)+' ^^')}else yield*say('cache',pool('cache',R.pick(['take','aside','brag','take']))+' ^')}
   /* June roasts whoever just got the laugh */
   if(LE.JROAST&&!(QUIET[E.mode]||E.wrap)&&E.stage.indexOf('june')>=0&&(E.jk=(E.jk||0)+E.hk)>=(E.jn||(E.jn=5+R.int(4)))&&E.last&&E.last!=='june'&&!C[E.last].silent&&E.lastSfx){E.jk=0;E.jn=6+R.int(5);yield*say('june',pool('june','burn',E.last)+' ^^')}
   /* Zeke loses the thread: after a laugh, every so often, if he is in the room */
   if(LE.ZDIS&&E.set!=='ft'&&!(QUIET[E.mode]||E.wrap)&&E.stage.indexOf('zeke')>=0&&(E.zk=(E.zk||0)+E.hk)>=(E.zn||(E.zn=10+R.int(7)))&&E.lastSfx&&E.last&&E.last!=='zeke'){E.zk=0;E.zn=11+R.int(8);const o1=E.last,dog=R.chance(.5);
    if(dog&&E.stage.indexOf('beef')<0){E.stage.push('beef');ev('enter',{who:'beef'});yield{t:'enter',who:'beef',name:name('beef')};yield*action('BEEF waddles in. ZEKE stops hearing words.')}
    yield*say('zeke',fresh(dog?'zdog':'zdis',dog?LE.ZDOG:LE.ZDIS)+' ^');if(R.chance(.45)&&!C[o1].silent&&E.stage.indexOf(o1)>=0)yield*say(o1,fresh('zback',LE.ZBACK))}
   const c=raw[0];
   if(c==='*'){yield*action(raw.slice(1));continue}
   if(c==='+'){const id=who(raw.slice(1));if(E.stage.indexOf(id)<0){E.stage.push(id);E.script.push({k:'action',text:name(id).toUpperCase()+' enters.'});ev('enter',{who:id});yield{t:'enter',who:id,name:name(id)}}continue}
   if(c==='-'){const id=who(raw.slice(1)),i=E.stage.indexOf(id);if(i>=0){E.stage.splice(i,1);ev('exit',{who:id});E.script.push({k:'action',text:name(id).toUpperCase()+' exits.'});yield{t:'exit',who:id,name:name(id)}}continue}
   if(c==='!'){const p=raw.slice(1).split(' ');if(p[0]==='do'){const id=who(p[1]);if(E.stage.indexOf(id)<0){E.stage.push(id);yield{t:'enter',who:id,name:name(id)}}E.justDid=id+p[2];yield{t:'do',who:id,kind:p[2],to:p[3]?who(p[3]):null}}continue}
   if(c==='?'){if(E.pace<.9&&!o.keepRiff&&R.chance(.4))continue;const p=raw.slice(1).split(' ');if(p[0]==='pair')yield*pair(who(p[1]),who(p[2]));else{const id=who(p[1]);yield*say(id,pool(id,p[2],p[3]?who(p[3]):null)+(p[2]==='burn'||p[2]==='aside'||p[2]==='brag'?' ^':''))}continue}
   if(c==='#'){const t=fill(raw.replace(/^#log\s*/,'').trim());S.log.push({ep:S.ep,t});if(S.log.length>12)S.log.shift();continue}
   if(c==='='){const p=raw.slice(1).split(' ');S.flags[p[0]]=+p[1];continue}
   if(c==='~'){const p=raw.slice(1).split(' '),k=relKey(who(p[0]),who(p[1]));ev('rel',{k,d:+p[2]});S.rel[k]=Math.max(-5,Math.min(5,(S.rel[k]||0)+(+p[2])));continue}
   if(c==='@'){const p=raw.slice(1).split(' ');if(p[1]==='cuton'||p[1]==='cutoff'){yield{t:'cut',on:p[1]==='cuton'};continue}yield{t:'fx',fx:p[1],who:p[2]||null};continue}
   if(c==='%'){const p=raw.slice(1).split(' ');E.m[p[0]]+=+p[1];continue}
   const m=raw.match(/^([a-z0-9_]+)(?:\(([^)]*)\))?:\s*([\s\S]*)$/);if(!m)throw new Error('bad line: '+raw);
   const id=who(m[1]),written=(o.inVoice||[]).indexOf(m[1])>=0||(o.fixed||[]).indexOf(id)>=0&&m[1]===id;
   yield*say(id,m[3],{paren:m[2],voice:!written})}}
 function reelClips(season,n){const A=(S.arch||[]).filter(a=>a.season===season&&a.quote&&a.quote.text&&a.quote.text.length<140),byName={};for(const k in C)byName[C[k].name]=k;
  let pick=A.slice().sort((a,b)=>(a.reeled?1:0)-(b.reeled?1:0)||(b.star?1:0)-(a.star?1:0)||b.share-a.share).slice(0,n).sort((a,b)=>a.ep-b.ep);for(const a of pick)a.reeled=1;const out=pick,sets=['living','gutter','gas','diner','hall','pier','stand','van'];
  return out.map(a=>{const id=a.quote.id&&C[a.quote.id]?a.quote.id:byName[a.quote.who];if(!id)return null;const other=(a.cast||[]).map(nm=>byName[nm]).find(k=>k&&k!==id);return{ep:a.ep-(season-1)*LE.SEASON_LEN,title:a.title,id,text:a.quote.text.replace(/\s*\^+[oa]?\s*$/,''),set:a.quote.set&&LE.SETS[a.quote.set]?a.quote.set:R.pick(sets),on:other?[id,other]:[id]}}).filter(Boolean)}
 function*scene(def,o){o=o||{};if(def.set&&!Array.isArray(def.set)&&LE.PLACES[def.set]&&!def.noPlace&&R.chance(.6))def=Object.assign({},def,{do:['*'+fresh('place.'+def.set,LE.PLACES[def.set].beat)].concat(def.do)});
  if(def.set){const set=Array.isArray(def.set)?R.pick(def.set):def.set;E.set=set;E.heckled=false;
   E.stage=[];for(const r of def.on||[]){const id=who(r);if(E.stage.indexOf(id)<0)E.stage.push(id)}
   ev('scene',{set,on:E.stage.slice(),mode:def.mode||'',bro:E.bro});const lab=def.label?fill(def.label):'INT. '+LE.SETS[set];E.script.push({k:'slug',text:lab});yield{t:'slug',set,name:LE.SETS[set],label:lab,mode:def.mode||'',seg:E.segScene||null,on:E.stage.slice(),flags:Object.assign({},S.flags)}}
  yield*run(def.do,o);while(E.q.length)yield*interrupt(E.q.shift())}
 function*choose(kind,q,options,whoId){const got=yield{t:'choice',kind,q,who:whoId||null,options:options.map(x=>({k:x.k,t:x.t,sub:x.sub||''}))};
  let o=options.find(x=>x.k===got),auto=false;if(!o){o=R.pick(options);auto=true;E.auto++}
  if(o.m)for(const k in o.m)E.m[k]+=o.m[k];if(o.lie)E.lies++;
  ev('choice',{kind,k:o.k,auto,lie:!!o.lie});E.choices.push({q,t:o.t,auto});E.script.push({k:'note',text:"WRITERS' ROOM: "+o.t+(auto?' (the algorithm picked)':'')});
  yield{t:'picked',kind,text:o.t,auto};return{o,auto}}
 const share=()=>Math.max(1,Math.min(40,Math.round((7+E.laughs*.5-E.boos*.3+(E.m.chaos+E.m.heart+E.m.filth)*.7+(S.ep%5))*10)/10));
 function actx(){const w=E.roles&&E.roles.wild;return{S,E,R,on:E.stage.slice(),set:E.set,seg:E.seg,mode:E.mode,last:E.lastLine,share:share(),epIn:E.epIn,season:E.season,title:E.title,lead:E.roles&&E.roles.lead,foil:E.roles&&E.roles.foil,guest:w&&C[w]&&C[w].guest?w:null,goal:E.goal,runner:E.runner&&E.runner.name,planned:DIR.seg||DIR.cold||null,finale:!!DIR.finale||E.epIn===LE.SEASON_LEN,premiere:E.epIn===1&&E.season>1,sponsor:DIR.sponsor?DIR.sponsor[0]:null}}
 function*anchors(x,quick){if(!x||!x.lines||!x.lines.length)return false;const B=LE.BOOTH;for(const [w,t] of x.lines)E.script.push({k:'booth',text:(w==='h'?'HAL':'NIGEL')+' (V.O.): '+t});
  yield{t:'booth',quick:!!quick,lines:x.lines.map(([w,t])=>{const v=w==='h'?B.a:B.b;return{name:v.name,col:v.col,text:t,v}})};
  if(x.then&&E.q.length<3)E.q.push('booth:'+x.then);return true}
 function*statsBooth(){if(LE.Anchors&&R.chance(.85)){const x=LE.Anchors.stats(actx());if(x){yield*anchors(x);return}}const sb=sceneBooth();yield*booth(sb.ok,sb.ex)}
 function*booth(pairs,extra){const p=R.pick(pairs),B=LE.BOOTH;const st=Object.assign({ep:S.ep,fines:E.swears*250,laughs:E.laughs,boos:E.boos,share:share(),lies:E.lies,chaos:Math.round(E.m.chaos),heart:Math.round(E.m.heart),bro:E.bro,lines:E.total,swears:E.swears,lead:name(E.roles.lead)},extra||{});
  const f=s=>s.replace(/\{(\w+)\}/g,(m,k)=>k in st?st[k]:m);
  E.script.push({k:'booth',text:'HAL (V.O.): '+f(p[0])});E.script.push({k:'booth',text:'NIGEL (V.O.): '+f(p[1])});
  yield{t:'booth',lines:[{name:B.a.name,col:B.a.col,text:f(p[0]),v:B.a},{name:B.b.name,col:B.b.col,text:f(p[1]),v:B.b}]}}
 /* ----- the couch interrupts: an action fired mid-scene writes new beats for whoever is on stage ----- */
 function*interrupt(k){let who='THE COUCH';if(/^booth:/.test(k)){k=k.slice(6);who='THE BOOTH'}if(/^ctx:/.test(k)){const mv=LE.MOVES[k.slice(4)];if(!mv||E.set==='ft')return;{let ok=false;try{ok=mv.when(E.stage.slice(),S)}catch(e){}if(!ok)return}if(who==='THE COUCH')E.couch++;ev('couch',{kind:'ctx',move:k.slice(4),mode:E.mode||'',booth:who==='THE BOOTH'});E.script.push({k:'note',text:who+': '+mv.t});yield{t:'couch',kind:'ctx',text:mv.t};yield*run(mv.do(E.stage.slice(),S),{noRiff:true,noK:true});return}
  const X=LE.ACTIONS[k];if(!X)return;if(who==='THE COUCH')E.couch++;const tc=fresh('int.'+k,(LE.INTER&&(LE.INTER[k]||LE.INTER.more))||[X.t]);E.script.push({k:'note',text:(who==='THE BOOTH'?'THE BOOTH CALLS IT. ':'')+tc});ev('couch',{kind:k,mode:E.mode||''});yield{t:'couch',kind:k,text:tc};
  const off=()=>LE.CAST_IDS.concat(LE.GUEST_IDS).filter(x=>E.stage.indexOf(x)<0);
  if(k==='patch'){const P=fresh('patch',LE.PATCHES),T=S.town;T.patch=(T.patch||0)+1;if(E.stage.indexOf('zeke')<0){E.stage.push('zeke');E.script.push({k:'action',text:'ZEKE enters, with the laptop.'});yield{t:'enter',who:'zeke',name:name('zeke')}}
   yield*say('zeke',"Patch notes, version 0."+T.patch+": '"+P[0]+"'.");ev('patch',{couch:1,n:T.patch,note:P[0]});yield{t:'fx',fx:'glitch'};yield*action(P[1].slice(1)+' ^^');const o=R.pick(E.stage.filter(x=>x!=='zeke'&&!C[x].silent));
   if(o){const g=LE.GAMESTOP[o];yield*say(o,(g?fresh('gstop.'+o,g):R.pick(['Stop fucking with the game, Zeke.','Zeke. Stop fucking with the game. You idiot.']))+' ^')}yield*say('zeke',fresh('gdef',LE.GDEF));E.m.chaos+=1;return}
  if(k==='walkin'||E.stage.length<2){const pl=off(),id=R.chance(.6)?R.pick(pl.filter(x=>C[x].guest)):R.pick(pl.filter(x=>!C[x].guest));
   E.stage.push(id);E.script.push({k:'action',text:name(id).toUpperCase()+' enters.'});ev('enter',{who:id,couch:1});yield{t:'enter',who:id,name:name(id)};
   const o2=R.pick(E.stage.filter(x=>x!==id));if(o2)yield*pair(id,o2);else yield*say(id,pool(id,'hi'));if(k==='walkin'){E.m.chaos+=.5;return}}
  const sh=R.shuffle(E.stage),a=E.last&&E.stage.indexOf(E.last)>=0?E.last:sh[0],b=sh.find(x=>x!==a),c=sh.find(x=>x!==a&&x!==b);
  const N=(id,arr,t)=>say(id,fresh('act.'+k+arr.length,arr).replace(/\{T\}/g,name(t||b)),{voice:true});
  if(k==='fight'){ev('fight',{a,b});yield*say(a,pool(a,'burn',b));yield*say(b,pool(b,'burn',a)+' ^o');yield*N(a,X.up);yield*N(b,X.back,a);{const up=LE.FIGHT_UP[Math.min(E.fights++,2)];yield{t:'fx',fx:'shake'};for(const l of up)yield*action(l.replace(/^\*/,'').replace(/\{A\}/g,name(a)).replace(/\{B\}/g,name(b)))}if(c)yield*N(c,X.ref);E.m.chaos+=1;const rk=relKey(a,b);S.rel[rk]=Math.max(-5,(S.rel[rk]||0)-1)}
  else if(k==='makeup'){yield*N(a,X.nice);yield*N(b,X.back,a);yield*action(fill(R.pick(X.act),{A:name(a),B:name(b)})+' ^a');E.m.heart+=1;const rk=relKey(a,b);S.rel[rk]=Math.min(5,(S.rel[rk]||0)+1)}
  else if(k==='weird'){yield*action(fresh('act.weird',X.act)+' ^');yield*say(a,pool(a,'aside'));yield*say(b,pool(b,'huh')+' ^');E.m.chaos+=.5}
  else if(k==='kick'){const t=b;ev('exit',{who:t,couch:1});yield*N(a,X.out,t);yield*say(t,pool(t,'exit')+' ^');E.stage.splice(E.stage.indexOf(t),1);E.script.push({k:'action',text:name(t).toUpperCase()+' exits.'});yield{t:'exit',who:t,name:name(t)};E.m.chaos+=.5}
  else if(k==='confess'){ev('confess',{who:a});yield*N(a,X.say);yield*say(b,pool(b,'panic')+' ^^');if(c)yield*say(c,pool(c,'huh'));yield*N(a,X.after);E.m.filth+=.5;E.lies++}
  else if(k==='dirty'){yield*say(a,fresh(a+'.dirty',C[a].dirty||C[a].burn).replace(/\{T\}/g,name(b))+' ^^');yield*say(b,pool(b,R.chance(.5)?'huh':'panic'));if(c&&C[c].dirty&&R.chance(.6))yield*say(c,fresh(c+'.dirty',C[c].dirty)+' ^');E.m.filth+=1}
  else if(k==='rant'){yield{t:'fx',fx:'rant'};yield*say(a,pool(a,'rant')+' ^o');yield{t:'fx',fx:'shake'};if(b)yield*say(b,pool(b,'huh')+' ^^');yield*N(a,LE.RANT_AFTER);E.m.filth+=1;E.m.chaos+=1}
  else if(k==='feud'){const was=E.stage.slice();for(const id of['glenn','mort'])if(E.stage.indexOf(id)<0){E.stage.push(id);E.script.push({k:'action',text:name(id).toUpperCase()+' enters, mid-argument.'});yield{t:'enter',who:id,name:name(id)}}
   yield*run(fresh('feud',LE.FEUDS),{fixed:['glenn','mort','zeke'],noRiff:true});for(const id of['glenn','mort','zeke'])if(was.indexOf(id)<0&&E.stage.indexOf(id)>=0){E.stage.splice(E.stage.indexOf(id),1);yield{t:'exit',who:id,name:name(id)}}E.m.chaos+=1;const rk=relKey('glenn','mort');S.rel[rk]=Math.max(-5,(S.rel[rk]||0)-1)}
  else if(k==='dab'){yield*action(R.pick(["Somebody produces a rig. Nobody asks from where.","A torch clicks. The room agrees, silently, to stop being productive.","See one, send one. The cloud arrives before the decision does."])+' ^');yield{t:'do',who:a,kind:'torch'};yield{t:'do',who:a,kind:'dab'};yield{t:'fx',fx:'haze'};yield*say(a,fresh('high',LE.HIGH),{voice:true});yield{t:'do',who:a,kind:'send',to:b};yield{t:'do',who:b,kind:'dab'};yield*say(b,fresh('high',LE.HIGH)+' ^^',{voice:true});if(c)yield*say(c,pool(c,'huh'));E.m.chaos+=.5;E.m.filth+=.5}
  else if(k==='ft'){const other=R.pick(LE.TALKERS.filter(x=>E.stage.indexOf(x)<0)),set=E.set,stage=E.stage.slice(),lead0=E.roles.lead;if(C[a].silent||!other)return;
   yield*scene({set:'ft',on:[a,other],mode:'ft',label:'FACETIME: '+name(a).toUpperCase()+' / '+name(other).toUpperCase(),do:[]},{});yield*pair(a,other);yield*pair(other,a);yield*say(a,pool(a,'exit'));
   E.set=set;E.stage=stage;E.roles.lead=lead0;E.script.push({k:'slug',text:'BACK TO: '+LE.SETS[set]});yield{t:'slug',set,name:LE.SETS[set],label:'BACK TO: '+LE.SETS[set],on:stage.slice(),flags:Object.assign({},S.flags),back:true}}
  else if(k==='dark'){yield*say(a,pool(a,'dark')+' ^^');yield*say(b,pool(b,'huh'));if(c&&R.chance(.5))yield*say(c,pool(c,'dark')+' ^');E.m.filth+=.5;E.m.chaos+=.5}
  else if(k==='conf'){yield*conf(a)}
  else if(k==='cut'){yield*cutaway(a,{})}
  else if(k==='more'){yield*run(LE.Improv.chain(ctx,E.stage.slice(0,4),x=>x,{n:5,after:b,first:R.pick(['accuse','scheme','assert']),open:true}),{noRiff:true});return}
  else if(k==='more0'){yield*pair(a,b);yield*say(b,pool(b,'brag'));yield*say(a,pool(a,'burn',b)+' ^');if(c)yield*say(c,pool(c,'aside')+' ^')}
  else if(k==='booth'&&E.total>0&&E.roles.lead){yield*statsBooth()}}
 /* a talking head: one character alone, straight to camera */
 function*conf(id,poolName){const t=pool(id,poolName||'conf');E.lines[id]=(E.lines[id]||0)+1;E.total++;const sw=(t.match(LE.BLEEP)||[]).length;E.swears+=sw;
  E.script.push({k:'line',who:name(id).toUpperCase(),paren:'to camera',text:t});yield{t:'conf',who:id,name:name(id),tag:C[id].tag,text:t,clean:t.replace(LE.BLEEP,'[BLEEP]'),col:C[id].col,swears:sw}}
 /* "this is worse than the time..." and a hard cut away, then back to where we were */
 function*cutaway(id,o){const cut=fresh('cut',LE.CUTS),set=E.set,stage=E.stage.slice(),keep=E.roles.lead;yield*say(id,cut.intro);E.roles.lead=id;
  E.script.push({k:'note',text:'CUTAWAY'});yield{t:'cut',on:true};yield*scene({set:cut.set,on:['lead'],do:cut.do},o);yield{t:'cut',on:false};E.roles.lead=keep;
  E.set=set;E.stage=stage;E.script.push({k:'slug',text:'BACK TO: '+LE.SETS[set]});yield{t:'slug',set,name:LE.SETS[set],on:stage.slice(),flags:Object.assign({},S.flags),back:true};
  const other=stage.find(x=>x!==id);if(other)yield*say(other,fresh('cutback',LE.CUT_BACK)+' ^',{voice:true})}
 /* the episode's running gag: beat 0 sets it up, 1 makes it bigger, 2 breaks it */
 function*runner(i){const rn=E.runner;if(rn)ev('runner',{id:rn.id,i,name:rn.name});if(!rn||E.stage.length<2)return;if(i===1&&E.pace<.9&&R.chance(.6))return;const t=E.stage.filter(x=>!C[x].silent);E.roles.ra=t[0]||E.stage[0];E.roles.rb=t[1]||E.stage[1];if(i===0)S.gags[rn.id]=(S.gags[rn.id]||0)+1;yield*run(rn.b[i],{})}
 const arcOn=(A,lines)=>{const s=new Set(A.on);for(const l of lines){const m=/^([a-z]+):/.exec(l);if(m&&C[m[1]]&&!C[m[1]].silent)s.add(m[1])}return[...s].slice(0,5)};
 const built=()=>Object.keys((S.town&&S.town.built)||{}).filter(k=>LE.PLACES[k]);
 const ctx={R,S,fresh,name,E};S.rel['brick|zeke']=Math.max(S.rel['brick|zeke']||0,2);/* whatever they say to each other, those two are best friends */E.vars.jm=fresh('jm',LE.JMEANS);S.facts=S.facts||[];S.fired=S.fired||{};{const fk=Object.keys(S.fired);if(fk.length>80)for(const k of fk.slice(0,fk.length-80))delete S.fired[k]}
 /* a scene that fires because of the state the town is in, if one is due */
 function*trigger(){for(const t of LE.TRIGGERS){const d=t.when(S);if(d&&!S.fired[t.id+':'+d.key]){S.fired[t.id+':'+d.key]=1;ev('trigger',{id:t.id});const b=t.build(d,ctx);yield{t:'card',kind:'act',title:t.card[0],sub:t.card[1]};
    yield*scene({set:b.set||R.pick(LE.Improv.sets),on:b.on,do:b.do},{noRiff:false});return true}}return false}
 /* a scene made of nothing but generated conversation */
 function*freeScene(ids,opt){opt=opt||{};const set=opt.set||R.pick(LE.Improv.sets.concat(built(),built(),built()));E.roles.lead=ids[0];E.roles.foil=ids[1];E.roles.mark=ids[2]||ids[0];
  yield*scene({set,on:ids,do:LE.Improv.chain(ctx,ids,x=>x,{n:opt.n||Math.round((9+R.int(6))*Math.max(.55,E.pace)),topic:opt.topic,first:opt.first})},{})}
 function pickCast(n){const out=[];const pool=LE.TALKERS.slice();while(out.length<n&&pool.length){const id=R.weighted(pool,x=>(DIR.push===x?4:(LE.RARE&&LE.RARE[x])||1)/(1+(E.lines[x]||0)*.15));out.push(id);pool.splice(pool.indexOf(id),1)}
  if(n>=3&&R.chance(.4)){const g=R.pick(LE.GUEST_IDS.filter(x=>!C[x].silent));out[out.length-1]=g}return out}
 function*headlines(){const T2=S.town,st={dome:1461+S.ep*7,approval:T2.approval,jar:T2.jar.toLocaleString('en-US'),buy:R.pick(LE.JARBUYS),hum:9+S.ep*3,elec:2+R.int(5)};let pl=[LE.NEWS[0],LE.NEWS[1],LE.NEWS[3],LE.NEWS[4],LE.NEWS[7]];if(T2.jar)pl.push(LE.NEWS[2]);
  if(T2.houses.length){st.house=T2.houses[T2.houses.length-1].toUpperCase();pl.push(LE.NEWS[8])}const hl=R.shuffle(pl).slice(0,2).map(x=>x.replace(/\{(\w+)\}/g,(m,k)=>st[k]));
  if(S.facts.length){const f=R.pick(S.facts.slice(-8));hl.push(('RUMOR: '+name(f.who)+' '+f.d+'.').toUpperCase())}for(const h of hl)E.script.push({k:'note',text:'CHANNEL SIX: '+h});yield{t:'news',lines:hl}}
 /* ENDLESS: no plot, no credits. The town just keeps talking, and the couch pokes it. */
 function*endless(){yield{t:'card',kind:'open',title:LE.TITLE,sub:'THE ENDLESS CHANNEL'};yield*booth(LE.BOOTH.open);let n=0;
  for(;;){n++;E.heckled=false;
   if(n%3===0&&(yield*trigger())){}
   else{const r=R.next();
    if(r<.46)yield*freeScene(pickCast(2+R.int(3)));
    else if(r<.7)yield*segment(R.weighted(['feud','ft','camp','job','sesh','idea','game','pod','soul','trial','drive','wedding','spawns','dome','garden','jshow','press','wreck','lines','wheel','timeline','date','exile','meeting','beefday','live','clerk','gary','vern','biz','haters','hasbara','hanukkah','redpill','scoop','crashout','roast','groupchat','swap','potluck','blackout','brotrip','bzbet','alphatest','funeral','brotalk','vet','walk','bday','otherdog','night3am','diane','brickwife','saphparents','channel9','savtape','debate','mortmayor','soulaudit','saphday','firstword','playdate','lockdown','fair','townphoto','flood','reality','bropod','heist','bootcamp','bzsit','ridealong','dianerage','beefpov','errands','sav'],x=>1/(1+(S.segs[x]||0))),true);
    else if(r<.8){const gid=R.pick(LE.GUEST_IDS),G=C[gid];E.roles.g=gid;E.roles.pal=R.pick(LE.TALKERS);yield{t:'card',kind:'guest',title:'SPECIAL GUEST STAR',sub:G.name+' · '+G.tag};yield*scene({set:G.bit.set,on:['pal','g'],do:G.bit.do},{inVoice:['g']})}
    else if(r<.88){const two=R.shuffle(LE.TALKERS).slice(0,2);E.roles.x=two[0];E.roles.y=two[1];const cd=fresh('cold',LE.COLD);yield*scene({set:cd.set,on:['x','y'],do:cd.do},{})}
    else{const hooks=[0,1,2].map(i=>{const ids=pickCast(2+(i%2)),tp=fresh('topic',Object.keys(LE.TOPICS)),set=R.pick(LE.Improv.sets);return{k:'abc'[i],ids,tp,set,t:ids.map(name).join(' and ')+', about '+LE.TOPICS[tp].n[0],sub:'at '+LE.SETS[set]}});
     const rc=yield*choose('cut','What does the town talk about next?',hooks);yield*freeScene(rc.o.ids,{set:rc.o.set,topic:rc.o.tp,n:12,first:'accuse'})}}
   if(n%4===0&&E.total>0){yield*statsBooth()}
   if(n%7===0){S.town.jar+=E.swears*250-(E.jarDone||0);E.jarDone=E.swears*250;S.town.approval=Math.max(3,Math.min(97,Math.round(S.town.approval+R.next()*10-5)));yield*headlines()}
   yield{t:'save'}}}
 /* the crew's recurring segments: sesh, facetime, campaign, job, feud */
 const CREW=['brick','zeke','june','gary','glenn','mort'],CO={fixed:CREW,noRiff:true};
 function*segment(k,card){E.seg=k;(E.segsThis=E.segsThis||[]).push(k);S.segs[k]=(S.segs[k]||0)+1;if(S.plan){const i=S.plan.q.indexOf(k);if(i>=0)S.plan.q.splice(i,1)}S.segLast=S.segLast||{};S.segLast[k]=S.ep;{const SL=LE.SEASON_LEN,season=Math.floor((S.ep-1)/SL)+1;if(!S.cover||S.cover.season!==season)S.cover={season,n:{}};for(const id of (LE.SEGOWN&&LE.SEGOWN[k])||[])S.cover.n[id]=(S.cover.n[id]||0)+1}E.vars.jm=fresh('jm',LE.JMEANS);ev('seg',{k});E.mode=k;
  {const X=LE.SEGX&&LE.SEGX[k];if(X){LE.noJ=false;const b=X(ctx);if(card&&b.card)yield{t:'card',kind:'act',title:b.card[0],sub:b.card[1]};E.segScene=k;yield*scene(b.scene,{fixed:LE.CAST_IDS.concat(['sav']),noRiff:true});E.segScene=null;
    if(b.ev)ev(b.ev[0],b.ev[1]);if(b.chain&&(E.pace>=.9||R.chance(E.pace*.55)))yield*run(LE.Improv.chain(ctx,b.chain.ids,x=>x,E.pace<.9?Object.assign({},b.chain.opt,{n:Math.min(b.chain.opt.n||3,2)}):b.chain.opt),{noRiff:true});LE.noJ=false;if(b.then){S.pass=b.pass||{};yield*segment(b.then,false)}return}}
  if(k==='feud'){yield*feudScene();const rk=relKey('glenn','mort');S.rel[rk]=Math.max(-5,(S.rel[rk]||0)-1);return}
  if(k==='sesh'){if(card)yield{t:'card',kind:'act',title:'MEANWHILE',sub:'somebody found the torch'};const set=R.pick(['van','living','basement','lantern','kitchen','dispensary','lot','van','dogpark']);
   yield*scene({set,on:['brick','zeke','june'],mode:'sesh',label:'INT. '+LE.SETS[set]+' - A SESH',do:ritual(['brick','zeke','june']).concat(LE.BONG?LE.BONG(ctx,['brick','zeke','june']):[],fresh('sesh',LE.SESH))},CO);yield*run(LE.Improv.chain(ctx,['brick','zeke','june'],x=>x,{n:E.pace<.9?2:4,after:'brick',first:'assert',open:true}),{noRiff:true});const rk=relKey('brick','zeke');S.rel[rk]=Math.min(5,(S.rel[rk]||0)+1);return}
  if(k==='ft'){const b=fresh('ft',LE.FACETIME);if(card)yield{t:'card',kind:'act',title:'INCOMING CALL',sub:b.on.map(name).join(' and ')};
   yield*scene({set:'ft',on:b.on,mode:'ft',label:'FACETIME: '+b.on.map(x=>name(x).toUpperCase()).join(' / '),do:b.do},CO);return}
  if(k==='camp'){const K=LE.CAMPAIGN;E.vars.cn=String(2+R.int(5));E.vars.plan=fresh('plan',K.plan);E.vars.pitch=fresh('pitch',K.pitch);E.vars.poll=String(Math.max(3,Math.round(S.town.approval/5)));
   if(card)yield{t:'card',kind:'act',title:'CAMPAIGN HEADQUARTERS',sub:'election in '+E.vars.cn+' days. again.'};
   yield*scene({set:R.pick(['hall','hoa','basement','diner','office','office','gym']),on:['glenn','zeke'],do:fresh('campbit',K.bits).concat(R.chance(.6)?fresh('campmort',K.mort):[])},CO);S.town.elections=(S.town.elections||0)+1;return}
  if(k==='job'){const J=LE.JOBS,own=R.pick(LE.CAST_IDS.concat(LE.GUEST_IDS).filter(x=>x!=='brick'&&x!=='gary'&&x!=='beef'&&!C[x].silent));E.vars.owner=name(own);ev('job',{owner:own});E.vars.gross=fresh('gross',J.gross);
   if(card)yield{t:'card',kind:'act',title:'ON THE JOB',sub:'Drain Daddies. We go deep.'};
   yield*scene({set:'house',on:['brick','gary'],label:"INT. "+name(own).toUpperCase()+"'S HOUSE",do:(()=>{const b=fresh('jobbit',J.bits).slice(),w1=fresh('jobbeat',LE.JOBBEATS),w2=fresh('jobbeat',LE.JOBBEATS);b.splice(Math.min(4,b.length-1),0,...w1);b.splice(b.length-1,0,...w2);return b})()},CO);LE.Improv.fact(ctx,own,R.pick(['van','dabs','money','meat']));yield*run(LE.Improv.chain(ctx,['brick','gary'],x=>x,{n:E.pace<.9?2:3,after:'gary',first:'accuse',prevAct:'assert',open:true,pure:true}),{noRiff:true});
   S.town.houses.push(name(own));if(S.town.houses.length>6)S.town.houses.shift();const rk=relKey('brick',own);S.rel[rk]=Math.max(-5,(S.rel[rk]||0)-1);return}}
 /* the sesh opens with somebody actually lighting it and sending it round */
 function ritual(crew){const K=LE.RITUAL,o=R.shuffle(crew),n=Math.min(o.length,R.chance(.5)?3:2),out=[],f=(arr,a,b)=>arr.map(x=>x.replace(/\{a\}/g,a).replace(/\{b\}/g,b||a).replace(/\{A\}/g,name(a).toUpperCase()).replace(/\{B\}/g,b?name(b).toUpperCase():''));
  out.push(...f(R.pick(K.light),o[0]));for(let i=0;i<n;i++){out.push(...f(R.pick(K.hit),o[i]));const af=K.after[o[i]];if(af)out.push(o[i]+': '+fresh('after.'+o[i],af)+(i===n-1?' ^^':' ^'));if(i<n-1)out.push(...f(R.pick(K.send),o[i],o[i+1]))}return out}
 /* Mort and the Mayor, at it again */
 function*feudScene(){const f=fresh('feud',LE.FEUDS),set=R.pick(['hall','hoa','diner','gutter','lantern','office','cellar','court']);yield{t:'card',kind:'act',title:'MEANWHILE',sub:'Mort and the Mayor. Again.'};
  yield*scene({set,on:['glenn','mort'],do:f},{fixed:['glenn','mort','zeke'],noRiff:true})}
 function sceneBooth(){const B=LE.BOOTH.scene,ok=[],ids=Object.keys(E.lines).sort((a,b)=>E.lines[b]-E.lines[a]);
  const A=[E.roles.lead,E.roles.foil,E.roles.mark];let best=null;for(const k in S.rel)if(S.rel[k]&&(!best||Math.abs(S.rel[k])>Math.abs(S.rel[best])))best=k;
  const ex={top:name(ids[0]),topn:E.lines[ids[0]]};const q=A.slice().sort((a,b)=>(E.lines[a]||0)-(E.lines[b]||0))[0];ex.quiet=name(q);ex.quietn=E.lines[q]||0;
  ok.push(B[0],B[5],B[10]);if(E.bro>1)ok.push(B[1]);if(E.swears>0)ok.push(B[2]);if(E.laughs+E.boos>0)ok.push(B[3]);if(E.lies>0)ok.push(B[4]);
  if(best){const p=best.split('|');ex.a=name(p[0]);ex.b=name(p[1]);ex.rel=Math.abs(S.rel[best]);ok.push(S.rel[best]<0?B[6]:B[7])}
  if(E.m.chaos>=3)ok.push(B[8]);if(E.m.heart>=3)ok.push(B[9]);return{ok,ex}}

 function*episode(){
  /* ----- casting ----- */
  const wantP=opts.premise||DIR.premise;let prem=wantP==='gen'||(!wantP&&R.chance(.5))?LE.Improv.premise():wantP&&LE.PREMISES.find(p=>p.id===wantP)?LE.PREMISES.find(p=>p.id===wantP):R.weighted(LE.PREMISES,p=>S.lastPrem.indexOf(p.id)>=0?(S.lastPrem.length>=LE.PREMISES.length-1?.2:0):1);
  S.lastPrem.push(prem.id);if(S.lastPrem.length>4)S.lastPrem.shift();
  const taken=(prem.fixed||[]).slice();
  for(const r of['lead','foil','mark']){E.roles[r]=castRole(prem.roles[r],taken);taken.push(E.roles[r])}
  const gpool=LE.GUEST_IDS.filter(g=>S.lastGuests.indexOf(g)<0);
  E.roles.wild=R.chance(.7)?R.pick(gpool):R.pick(REG.filter(x=>taken.indexOf(x)<0));
  if(prem.build)prem.build(E,ctx);
  for(const k in prem.vars)E.vars[k]=R.pick(prem.vars[k]);
  E.title=(DIR.titlePre||'')+fill(R.pick(prem.title));E.prem=prem.id;
  E.runner=R.weighted(LE.RUNNERS,r=>1/(1+(S.gags[r.id]||0)));
  const acast=taken.slice();for(const id of acast)S.apps[id]=(S.apps[id]||0)+1;
  const o={fixed:prem.fixed||[]};

  ev('start',{ep:S.ep});
  yield{t:'card',kind:'open',title:LE.TITLE,sub:'SEASON '+E.season+' · EPISODE '+E.epIn,ep:S.ep};
  if(LE.GOALS&&!E.goal){const L=E.roles.lead;E.goal=fresh('goal.'+L,LE.GOALS[L]||LE.GOALS.any)}
  {const ox=LE.Anchors?LE.Anchors.open(actx()):null;if(ox)yield*anchors(ox);else yield*booth(DIR.boothOpen?[DIR.boothOpen]:LE.BOOTH.open)}
  if(DIR.card)yield{t:'card',kind:'act',title:DIR.card[0],sub:DIR.card[1]};
  if(DIR.sponsor){const sp=DIR.sponsor;yield*booth([["Tonight's episode is brought to you by "+sp[0]+'.',R.pick([sp[1].charAt(0).toUpperCase()+sp[1].slice(1)+'. They paid us to say that, Hal.','I was told to read the slogan, Hal. "'+sp[1]+'." Lovely. I hate it.','They sent samples, Hal. I\'m not allowed to say what happened to the samples.'])]])}
  /* the recap reel: a season premiere replays last season's best moments; a finale replays this season's */
  const reelS=opts.endless?0:E.epIn===1&&E.season>1?E.season-1:E.epIn===LE.SEASON_LEN&&!opts.noReel?E.season:0,reel=reelS?reelClips(reelS,E.epIn===1?4:3):[];
  if(reel.length>=2){yield{t:'card',kind:'prev',title:E.epIn===1?'PREVIOUSLY ON '+LE.TITLE:'THIS SEASON ON '+LE.TITLE,sub:E.epIn===1?'season '+reelS+', the parts worth keeping':'twelve weeks. here is what happened.'};E.script.push({k:'note',text:(E.epIn===1?'PREVIOUSLY':'THIS SEASON')+' ON '+LE.TITLE});
   for(const c of reel){yield*scene({set:c.set,on:c.on,mode:'reel',label:'S'+reelS+' · EP '+c.ep+' · "'+c.title+'"',do:[c.id+': '+c.text+' ^^']})}
   if(E.epIn===1&&E.relWas){const sh=[];for(const k in S.rel){const d=(S.rel[k]||0)-(E.relWas[k]||0),p=k.split('|');if(Math.abs(d)>=2&&C[p[0]]&&C[p[1]])sh.push([Math.abs(d),name(p[0])+' and '+name(p[1])+(d>0?' got closer':' fell out')])}sh.sort((a,b)=>b[0]-a[0]);if(sh.length)yield*booth([["And in the meantime, Nigel: "+sh.slice(0,2).map(x=>x[1]).join('. ')+".","Nobody's talking about it, Hal. Everybody's talking about it."]])}
   else yield*booth([E.epIn===1?["That's where we left them, Nigel.","Exactly where we left them, Hal. Nobody's moved. Some of them literally."]:["Twelve weeks of that, Nigel.","And somehow they've saved the worst for tonight, Hal."]])}
  else if(S.log.length&&R.chance(.75)){const l=S.log[S.log.length-1];E.script.push({k:'note',text:'PREVIOUSLY: '+l.t});yield{t:'card',kind:'prev',title:'PREVIOUSLY ON '+LE.TITLE,sub:l.t}}
  /* ----- cold open ----- */
  if(DIR.opening&&LE.PLACES[DIR.opening]){const pl=LE.PLACES[DIR.opening];E.coldSeg=null;yield{t:'card',kind:'act',title:'NOW OPEN: '+LE.SETS[DIR.opening],sub:pl.sub};yield*scene({set:DIR.opening,on:['glenn','brick','vern'],noPlace:true,label:'EXT. '+LE.SETS[DIR.opening]+' - THE GRAND OPENING',do:pl.open},{fixed:['glenn','brick','vern','mort','june']})}else
  E.coldSeg=DIR.cold?DIR.cold:R.chance(E.pace<.6?.3:.55)?R.pick(['sesh','job','ft','idea','game','pod','soul','dome','jshow','press','wreck','date']):null;
  if(E.coldSeg)yield*segment(E.coldSeg,false);else
  {const two=R.shuffle(TALK).slice(0,2);E.roles.x=two[0];E.roles.y=two[1];const cd=fresh('cold',LE.COLD);yield*scene({set:cd.set,on:['x','y'],do:cd.do},o)}
  E.mode='';ev('title',{prem:prem.id,gen:!!prem.gen,title:E.title,lead:E.roles.lead,foil:E.roles.foil,mark:E.roles.mark});
  E.script.push({k:'title',text:'"'+E.title+'"'});
  yield{t:'card',kind:'title',title:E.title,sub:'starring '+acast.map(name).join(', ')};
  if(LE.GOALS){const L=E.roles.lead;E.goal=E.goal||fresh('goal.'+L,LE.GOALS[L]||LE.GOALS.any);ev('goal',{who:L,goal:E.goal});E.script.push({k:'note',text:'TONIGHT: '+name(L)+' wants to '+E.goal+'.'});yield{t:'card',kind:'act',title:'TONIGHT',sub:name(L)+' wants to '+E.goal+'.'}}
  /* ----- act one ----- */
  yield*scene(prem.s1,o);
  yield*runner(0);
  const c1=prem.c1,r1=yield*choose('plot',fill(c1.q),c1.o.map(x=>Object.assign({},x,{t:fill(x.t)})),who(c1.who));
  if(LE.Anchors)yield*anchors(LE.Anchors.choice(actx(),r1.auto?'auto':topOf(r1.o.m)));else yield*booth(r1.auto?LE.BOOTH.choice.auto:LE.BOOTH.choice[topOf(r1.o.m)]);
  yield*scene(prem.s2[r1.o.k],o);
  if(R.chance(.55))yield*conf(E.roles.lead,r1.o.lie?'conf':'take');else
  {const T=LE.REPORTER,L=E.roles.lead,qa=R.pick(T.q).replace(/\{who\}/g,name(L)),ans=pool(L,r1.o.lie?'panic':'brag');
   E.script.push({k:'booth',text:'TESS (SIDELINE): '+qa});E.script.push({k:'booth',text:name(L).toUpperCase()+': '+ans});
   yield{t:'booth',kind:'reporter',lines:[{name:T.name,col:T.col,text:qa,v:T},{name:name(L),col:C[L].col,text:ans,v:C[L],id:L}]}}
  /* ----- meanwhile: the couch picks the guest ----- */
  yield{t:'card',kind:'act',title:'MEANWHILE',sub:'somewhere else in '+LE.TITLE};
  const three=R.shuffle(gpool.filter(g=>g!==E.roles.wild)).slice(0,3);if(DIR.guest&&C[DIR.guest]&&C[DIR.guest].bit&&three.indexOf(DIR.guest)<0)three[0]=DIR.guest;
  /* the main cast can be the cut-to as well: one or two of the three options are a regular's own bit */
  const solo={};{const sp=(LE.SOLO_IDS||[]).filter(id=>acast.indexOf(id)<0&&id!==E.roles.wild&&S.lastGuests.slice(-3).indexOf(id)<0);const n=R.chance(.25)?2:R.chance(.75)?1:0;for(const id of R.shuffle(sp).slice(0,n)){const L=LE.SOLO[id];solo[id]=fresh('solo.'+id,L.bits);three[2-Object.keys(solo).length+1]=id}}
  const rg=yield*choose('cut','Cut to:',three.map(g=>solo[g]?{k:g,t:C[g].name+', '+solo[g].t,sub:C[g].tag+' (one of the regulars)'}:{k:g,t:C[g].name+', at '+LE.SETS[C[g].bit.set],sub:C[g].tag+' (from '+C[g].world+')'}));
  const gid=rg.o.k,G=solo[gid]?Object.assign({},C[gid],{bit:solo[gid],crash:LE.SOLO[gid].crash,world:'Mistake Bay',solo:1}):C[gid];E.guest=gid;ev('guest',{id:gid});S.lastGuests.push(gid);if(S.lastGuests.length>9)S.lastGuests.shift();
  E.roles.g=gid;const pals=TALK.filter(x=>acast.indexOf(x)<0&&x!==gid);E.roles.pal=R.pick(pals.length?pals:TALK);S.apps[E.roles.pal]=(S.apps[E.roles.pal]||0)+1;
  yield{t:'card',kind:'guest',title:G.solo?'MEANWHILE, WITH '+G.name.toUpperCase():'SPECIAL GUEST STAR',sub:G.solo?G.bit.t:G.name+' · '+G.tag};
  yield*scene({set:G.bit.set,on:['pal','g'],do:G.bit.do},{inVoice:['g']});
  if(E.pace>=.9||R.chance(.4)){yield*statsBooth()}
  /* a beat of one of this season's character arcs */
  if(S.arcs&&!opts.endless&&!late(.62)&&!(E.epIn===SL)&&R.chance(.8)){const open=S.arcs.list.filter(a=>a.stage<3);if(open.length){const mn=Math.min(...open.map(a=>a.stage)),ar=R.pick(open.filter(a=>a.stage===mn)),A=LE.ARCS[ar.id],beat=A.beats[ar.stage],on=arcOn(A,beat);
    yield{t:'card',kind:'act',title:A.name.toUpperCase(),sub:'part '+(ar.stage+1)+' of 3'};ev('arcbeat',{id:ar.id,stage:ar.stage});yield*scene({set:A.set,on,noPlace:true,do:beat},{fixed:on});ar.stage++}}
  {let ks=['feud','ft','camp','job','sesh','idea','game','pod','soul','trial','drive','wedding','spawns','dome','garden','jshow','press','wreck','lines','wheel','timeline','date','exile','meeting','beefday','live','clerk','gary','vern','biz','haters','hasbara','hanukkah','redpill','scoop','crashout','roast','groupchat','swap','potluck','blackout','brotrip','bzbet','alphatest','funeral','brotalk','vet','walk','bday','otherdog','night3am','diane','brickwife','saphparents','channel9','savtape','debate','mortmayor','soulaudit','saphday','firstword','playdate','lockdown','fair','townphoto','flood','reality','bropod','heist','bootcamp','bzsit','ridealong','dianerage','beefpov','errands'].filter(k=>k!==E.coldSeg);for(let n=0;n<(DIR.segs||3);n++){if(n>=1&&late(.52))break;if(n===0&&!E.promised&&(yield*trigger()))continue;const bz=S.town.biz,k=DIR.seg&&!E.didSeg&&ks.indexOf(DIR.seg)>=0?(E.didSeg=1,DIR.seg):n===1&&bz&&bz.stage>0&&bz.stage<=4&&ks.indexOf('biz')>=0&&R.chance(.7)?'biz':E.wantSesh&&ks.indexOf('sesh')>=0?(E.wantSesh=0,'sesh'):DIR.special==='holiday'&&!E.didHan&&ks.indexOf('hanukkah')>=0?(E.didHan=1,'hanukkah'):R.weighted(ks,x=>LE.segWeight(S,x,DIR));ks=ks.filter(x=>x!==k);yield*segment(k,true)}}
  /* ----- act two ----- */
  if(!late(.8)&&(!S.segs.sav&&S.ep>=2||R.chance(.5)))yield*segment('sav',true);
  E.mode='';ev('act2',{});
  if(DIR.clips&&DIR.clips.length){yield{t:'card',kind:'act',title:'THE CLIP SHOW',sub:'the network asked for a cheap one'};for(const cl of DIR.clips){yield{t:'cut',on:true};yield*action('CLIP, EPISODE '+cl.ep+', "'+cl.title.toUpperCase()+'". '+cl.who.toUpperCase()+': "'+cl.quote+'" ^^');yield{t:'cut',on:false}}}
  yield{t:'card',kind:'act',title:'ACT TWO',sub:E.title};
  {const br=fresh('bridge',LE.BRIDGE),why=fill(r1.o.why||'did that'),set=DIR.home&&LE.SETS[DIR.home]?DIR.home:R.pick(['living','kitchen','diner','gutter','laundry','basement','lantern','lot','dispensary','church','cemetery','dogpark','wall','office','gym'].concat(built(),built(),built(),built()).filter(x=>x!==E.set));
   yield*scene({set,on:['lead','foil'],do:br.map(l=>l.replace('{why}',why)).concat(['?riff lead take'])},o);
   {const m=LE.Meta&&LE.Meta.recall(S,R,DIR);const RK=m&&LE.RECALL[m.kind];if(m&&RK){const F=E.roles.foil,L=E.roles.lead,p=fresh('recall.'+m.kind,RK),f=s=>s.replace(/\{m\}/g,m.np).replace(/\{M\}/g,m.np[0].toUpperCase()+m.np.slice(1));yield*say(F,f(p[0]),{voice:false});yield*say(L,f(p[1])+' ^',{voice:true});ev('callback',{id:m.id,np:m.np,kind:m.kind})}else if(m){const F=E.roles.foil,L=E.roles.lead;yield*say(F,R.pick(['This is {m} all over again.','We said we would never talk about {m}.','You know what this reminds me of? {M}.','I still think about {m}. At night. With the lights on.','Is this going to be like {m}? Because I kept the receipts.']).replace('{m}',m.np).replace('{M}',m.np[0].toUpperCase()+m.np.slice(1)),{voice:false});yield*say(L,R.pick(['That was DIFFERENT.','We agreed that never happened.','Why do you remember everything?','That was one time. It was a bad time. But it was one.','And we learned nothing. Proudly.'])+' ^',{voice:true});ev('callback',{id:m.id,np:m.np})}}
   if(E.goal&&R.chance(.75)){yield*say(E.roles.foil,fresh('gask',LE.GOAL_ASK).replace('{goal}',E.goal),{voice:false});yield*say(E.roles.lead,fresh('gans',LE.GOAL_ANS)+' ^',{voice:true})}
   if(!late(.68)&&R.chance(E.pace>=.9?.7:.25))yield*cutaway(E.roles.lead,o);
   yield*runner(1);
   if(R.chance(E.pace>=.9?.6:.3))yield*say(E.roles.foil,pool(E.roles.foil,'dark')+' ^');
   if(!late(.72)&&E.pace>=.9&&R.chance(.5))yield*conf(E.roles.foil)}
  const c2=prem.c2,r2=yield*choose('plot',fill(c2.q),c2.o.map(x=>Object.assign({},x,{t:fill(x.t)})),who(c2.who));
  if(E.pace>=.6){if(LE.Anchors)yield*anchors(LE.Anchors.choice(actx(),r2.auto?'auto':topOf(r2.o.m)));else yield*booth(r2.auto?LE.BOOTH.choice.auto:LE.BOOTH.choice[topOf(r2.o.m)])}
  const tw=R.shuffle(LE.TWISTS).slice(0,3);
  /* fewer couch decisions: the network's note picks itself and is shown as a card */
  const rt={o:R.pick(tw)};if(rt.o.m)for(const k in rt.o.m)E.m[k]+=rt.o.m[k];E.script.push({k:'note',text:'A NOTE FROM THE NETWORK: '+rt.o.t});yield{t:'card',kind:'act',title:'A NOTE FROM THE NETWORK',sub:rt.o.t};
  const twist=LE.TWISTS.find(x=>x.k===rt.o.k);
  /* ----- act three: the ending, with the twist and the guest crashing in ----- */
  const s3=prem.s3[r2.o.k],body=s3.do.filter(l=>'#=~%'.indexOf(l[0])<0),fx=s3.do.filter(l=>'#=~%'.indexOf(l[0])>=0);
  const i1=Math.max(2,Math.floor(body.length*.4)),i2=Math.max(i1,Math.floor(body.length*.75));
  const crash=['+g',G.crash].concat(G.silent?[]:['?riff lead '+(R.chance(.5)?'take':'huh')]).concat(['?riff g exit','-g']);
  const merged=body.slice(0,i1).concat(twist.do,body.slice(i1,i2),crash,body.slice(i2),fx);
  yield*scene({set:s3.set,on:s3.on,do:merged},{fixed:o.fixed,inVoice:['g']});
  /* ----- tag ----- */
  /* a crossover war with the rival network, when the network called one */
  if(DIR.crossover9&&LE.WAR9){const w=LE.WAR9(ctx);yield{t:'card',kind:'act',title:w.card[0].toUpperCase(),sub:w.card[1]};ev('war9',{});yield*scene(w.scene,{fixed:w.scene.on})}
  /* the season finale pays the arcs off, one way or the other */
  if(S.arcs&&E.epIn===SL&&!opts.endless){for(const ar of S.arcs.list){if(ar.res||ar.stage<1)continue;const A=LE.ARCS[ar.id],win=R.chance(.2+.13*ar.stage),sc=win?A.win:A.lose,on=arcOn(A,sc);ar.res=win?'win':'lose';
    yield{t:'card',kind:'act',title:A.name.toUpperCase(),sub:'the season finale'};ev('arcend',{id:ar.id,win,name:A.name,stage:ar.stage});yield*scene({set:A.set,on,noPlace:true,do:sc.concat(['#log '+A.name+': '+(win?'it happened.':'not this season.')])},{fixed:on})}}
  yield{t:'card',kind:'act',title:'LATER',sub:''};
  {const tg=fresh('tag',LE.TAGS);yield*scene({set:tg.set,on:tg.do.some(l=>/^foil/.test(l))?['lead','foil']:['lead','mark'],do:tg.do},o);yield*runner(2)}
  if(E.goal){const L=E.roles.lead,win=R.chance(Math.max(.12,Math.min(.75,.38+E.m.heart*.04-E.m.chaos*.03-E.lies*.05))),les=R.chance(.6),oth=E.stage.find(x=>x!==L&&!C[x].silent);E.goalWin=win;
   E.script.push({k:'note',text:'DID '+name(L).toUpperCase()+' '+E.goal.toUpperCase()+'? '+(win?'SOMEHOW, YES.':'NO.')});yield{t:'card',kind:'act',title:'DID '+name(L).toUpperCase()+' '+E.goal.toUpperCase()+'?',win:win,sub:win?R.pick(['Somehow, yes.','Yes. Nobody is more surprised than '+name(L)+'.','Technically.']):R.pick(['No.','Not even close.','No. But a lot of other things happened.','Ask again next week.'])};
   if(les){yield*say(L,fresh('lesson',win?LE.LESSON_WIN:LE.LESSON_LOSE).replace('{goal}',E.goal)+' ^a',{voice:false});if(oth)yield*say(oth,fresh('lback',LE.LESSON_BACK)+' ^^',{voice:true})}
   else{const nl=fresh('nolesson',LE.NO_LESSON);E.script.push({k:'note',text:'WHAT DID WE LEARN TODAY? '+nl});yield{t:'card',kind:'act',title:'WHAT DID WE LEARN TODAY?',sub:nl}}
   if(E.jcursed&&(L==='zeke'||E.stage.indexOf('zeke')>=0)&&!win){yield*action("ZEKE's phone buzzes. One text. From BRICK.");yield*phone('brick',fresh('btold',LE.BCALL.told)+' ^^')}
   ev('goalres',{who:L,goal:E.goal,win,lesson:les});S.town.goals=S.town.goals||{w:0,l:0};S.town.goals[win?'w':'l']++}
  {const T=S.town,sh0=share();E.appr0=T.approval;T.jar+=E.swears*250;T.approval=Math.max(3,Math.min(97,Math.round(T.approval+E.m.heart*2-E.m.chaos*1.5+(R.next()*6-3))));
   let best=null;for(const k in S.rel)if(S.rel[k]<0&&(!best||S.rel[k]<S.rel[best]))best=k;const st={dome:1461+S.ep*7,approval:T.approval,jar:T.jar.toLocaleString('en-US'),buy:R.pick(LE.JARBUYS),hum:9+S.ep*3,gag:E.runner.name.toUpperCase(),gagn:(S.gags[E.runner.id]||1)+(S.gags[E.runner.id]===1?' TIME':' TIMES')};
   st.elec=2+R.int(5);let pool2=LE.NEWS.slice(0,6).concat([LE.NEWS[7]]);if(S.town.houses.length){st.house=S.town.houses[S.town.houses.length-1].toUpperCase();pool2.push(LE.NEWS[8])}if(best){const pp=best.split('|');st.a=name(pp[0]).toUpperCase();st.b=name(pp[1]).toUpperCase();pool2.push(LE.NEWS[6])}if(!T.jar)pool2=pool2.filter(x=>x.indexOf('{jar}')<0);
   const hl=R.shuffle(pool2).slice(0,2).map(x=>x.replace(/\{(\w+)\}/g,(m,k)=>st[k]));if(S.log.length&&S.log[S.log.length-1].ep===S.ep)hl.unshift(S.log[S.log.length-1].t.toUpperCase());
   for(const h of hl)E.script.push({k:'note',text:'CHANNEL SIX: '+h});yield{t:'news',lines:hl}}
  if(E.book&&E.book.length){let w=0,l=0;for(const p of E.book){const r=p.type==='goal'?!!E.goalWin:p.type==='share'?share()>p.line:p.type==='appr'?S.town.approval>E.appr0:p.type==='callback'?E.ev.some(v=>v.t==='callback'):p.type==='seg'?E.ev.some(v=>v.t==='seg'&&v.k===p.k):false;if(r===p.pick)w++;else l++}
   S.town.book=S.town.book||{w:0,l:0};S.town.book.w+=w;S.town.book.l+=l;yield*action("A phone buzzes. It's the book.");yield*phone('brick',(w>l?fresh('bookw',LE.BOOKW):w===l?fresh('bookp',LE.BOOKP):fresh('bookl',LE.BOOKL)).replace('{w}',w).replace('{l}',l)+' ^^')}
  {const cx=LE.Anchors?LE.Anchors.close(actx()):null;if(cx)yield*anchors(cx);else yield*booth(LE.BOOTH.close)}
  /* ----- credits ----- */
  const sh=share(),top=Object.keys(E.m).sort((a,b)=>E.m[b]-E.m[a])[0],kind=E.m[top]<2?'flat':top;
  const ids=Object.keys(E.lines).sort((a,b)=>E.lines[b]-E.lines[a]);
  const two=R.shuffle(REG).slice(0,2),teaser=R.pick(LE.TEASERS).replace('{a}',name(two[0])).replace('{b}',name(two[1])).replace('{world}',C[R.pick(LE.GUEST_IDS)].world);
  S.best=Math.max(S.best||0,sh);
  E.script.push({k:'note',text:'END OF EPISODE '+S.ep});
  ev('end',{share:sh,appr0:E.appr0,appr1:S.town.approval,top:ids[0],title:E.title,prem:E.prem,guest:E.guest});
  yield{t:'credits',ep:S.ep,season:E.season,epIn:E.epIn,finale:E.finale,seasonEnd:E.epIn===SL,mins:Math.round(E.secs/60),title:E.title,share:sh,best:S.best,fines:E.swears*250,swears:E.swears,laughs:E.laughs,boos:E.boos,lines:E.total,review:R.pick(LE.REVIEWS[kind]),
   awards:[['MOST LINES',name(ids[0])+' ('+E.lines[ids[0]]+')'],['SPECIAL GUEST',G.name+', from '+G.world],['LIES TOLD',String(E.lies)],['COUCH INTERRUPTIONS',String(E.couch)],['WRITTEN BY',!LE.CHOICES_ON?'the algorithm':E.auto?'the couch, with '+E.auto+' from the algorithm':'the couch']],
   meta:LE.Meta?LE.Meta.report(S):null,choices:E.choices.slice(),teaser,log:S.log.length?S.log[S.log.length-1].t:''};
 }
 const topOf=m=>{let b='chaos',v=-1;for(const k in m||{})if(m[k]>v){v=m[k];b=k}return b};
 const it=opts.endless?endless():episode();
 E.next=ans=>{const r=it.next(ans);if(r.done)return null;E.secs+=LE.cueSecs(r.value);if(!E.wrap&&late(.8))E.wrap=1;return r.value};
 E.hurry=()=>{E.forceWrap=1;E.wrap=1};
 E.heckle=()=>{E.heck=true};
 E.act=k=>{if(E.q.length<3&&(LE.ACTIONS[k]||/^ctx:/.test(k)&&LE.MOVES&&LE.MOVES[k.slice(4)])){E.q.push(k);return true}return false};
 E.audience=k=>{if(k==='laugh')E.laughs++;else{E.boos++;E.heck=true}};
 E.scriptText=()=>[LE.TITLE+' - EPISODE '+S.ep,''].concat(E.script.map(s=>s.k==='slug'?'\n'+s.text+'\n':s.k==='line'?'        '+s.who+(s.paren?' ('+s.paren+')':'')+'\n    '+s.text+'\n':s.k==='action'?s.text+'\n':s.k==='title'?'\n        '+s.text+'\n':'['+s.text+']\n')).join('\n');
 return E};
})();
