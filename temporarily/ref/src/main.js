/* MISTAKE BAY - the director. Pulls cues from the writers' room and performs them:
   types the script, moves the cast, runs captions, the booth, the couch's choices and the credits. */
(function(){
const LE=globalThis.LE,St=LE.Stage,Au=LE.Audio,$=id=>document.getElementById(id);
const KEY='mistakebay.v1';
const D={S:null,E:null,players:[],turn:0,rating:'ma',speed:1,paused:false,skip:null,running:false,gen:0};
/* settings live under KEY; each of the three shows lives in its own slot */
const SKEY='mistakebay.slot',MKEY='mistakebay.slots',SLOTNAMES=['Mistake Bay','Mistake Bay Too','Mistake Bay: Again'];
D.slot=0;D.meta=[null,null,null];D.theme='full';D.scr='title';D.scrPrev='title';
function readSlot(i){try{return JSON.parse(localStorage.getItem(SKEY+i)||'null')}catch(e){return null}}
function sum(S,prev,i){const p=prev||{},A=S.arch||[],a=A[A.length-1],top=Object.entries(S.apps||{}).filter(e=>LE.CAST[e[0]]&&!LE.CAST[e[0]].guest).sort((x,y)=>y[1]-x[1]).slice(0,4).map(e=>e[0]);
 return{name:p.name||SLOTNAMES[i||0],made:p.made||Date.now(),played:Date.now(),ep:S.ep||0,best:S.best||0,approval:(S.town||{}).approval,title:a?a.title:'',top}}
function load(){let j=null;try{j=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
 if(j){Au.crowd=j.crowd||'light';Au.music=j.music!==false;D.players=j.players||[];D.rating=j.rating||'ma';Au.voice=j.voice&&j.voice!=='blip'?j.voice:'speech';Au.on=j.sound!==false;D.narr=j.narr!==false;D.len=j.len==='long'?'long':'std';D.allActs=!!j.allActs;D.choices=!!j.choices;LE.CHOICES_ON=D.choices;D.theme=j.theme==='short'||j.theme==='off'?j.theme:'full';if(j.vol&&Au.vol)for(const k in Au.vol)if(typeof j.vol[k]==='number')Au.vol[k]=j.vol[k]}
 let m=null;try{m=JSON.parse(localStorage.getItem(MKEY)||'null')}catch(e){}
 if(!m||!Array.isArray(m.meta)){m={active:0,meta:[null,null,null]};/* an older single save becomes show 1 */if(j&&j.S&&j.S.ep>0){try{localStorage.setItem(SKEY+'0',JSON.stringify(j.S));m.meta[0]=sum(j.S,null,0)}catch(e){}}try{localStorage.setItem(MKEY,JSON.stringify(m))}catch(e){}}
 D.meta=[0,1,2].map(i=>m.meta[i]||null);D.slot=Math.max(0,Math.min(2,m.active|0));D.S=D.meta[D.slot]?readSlot(D.slot):null}
function saveMeta(){try{localStorage.setItem(MKEY,JSON.stringify({active:D.slot,meta:D.meta}))}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({players:D.players,rating:D.rating,voice:Au.voice,sound:Au.on,crowd:Au.crowd,music:Au.music,narr:D.narr,len:D.len,allActs:!!D.allActs,choices:!!D.choices,vol:Au.vol,theme:D.theme}))}catch(e){}
 if(D.S){try{localStorage.setItem(SKEY+D.slot,JSON.stringify(D.S));D.meta[D.slot]=sum(D.S,D.meta[D.slot],D.slot)}catch(e){D.saveFail=true}}saveMeta()}
const txt=c=>D.rating==='14'?c.clean:c.text;
const esc=s=>String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));

/* a line too long for one caption is shown in two, split at the sentence break nearest the middle */
function splitLong(t){if(t.length<=230)return[t];const mid=t.length/2;let best=-1;const re=/[.!?]["')]?\s+/g;let m;while((m=re.exec(t))){const at=m.index+m[0].length;if(at>40&&at<t.length-30&&(best<0||Math.abs(at-mid)<Math.abs(best-mid)))best=at}
 if(best<0){const sp=t.lastIndexOf(', ',Math.round(mid)+30);best=sp>40?sp+2:-1}return best<0?[t]:[t.slice(0,best).trim(),t.slice(best).trim()]}
/* what people wear for the big events */
const COSTUME={funeral:'funeral',wedding:'wedding',night3am:'pjs',lockdown:'pjs',heist:'heist',bootcamp:'gym',ridealong:'hazmat',fair:'party',reality:'party',roast:'party',potluck:'party',bday:'party'};
/* waits that respect pause, speed and a tap to skip */
function wait(sec,fixed){const my=D.gen;return new Promise(res=>{let left=sec/(fixed?1:D.speed),last=performance.now();
  const done=()=>{D.skip=null;res()};D.skip=fixed?null:done;
  (function loop(){if(my!==D.gen)return res();const n=performance.now();if(!D.paused)left-=(n-last)/1000;last=n;if(left<=0)return done();setTimeout(loop,40)})()})}

/* ---------- script pane ---------- */
function page(cls,html){const el=document.createElement('div');el.className='ln '+cls;el.innerHTML=html;const p=$('script');p.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));el.classList.add('now');p.appendChild(el);p.scrollTop=p.scrollHeight;return el}

/* ---------- performing one cue ---------- */
async function perform(c){
 if(c.t==='slug'){St.hush();$('cap').hidden=true;St.costume=COSTUME[c.seg]||null;$('stage').setAttribute('aria-label','The stage: '+(c.label||c.name||''));
  if(!c.back&&c.mode!=='reel'&&c.mode!=='ft'&&c.set!=='ft'&&D.ln>0&&Math.random()<.38&&c.name){St.estab(c.name);Au.bumper(c.set);await wait(1.3,true);St.estab(null);D.estab=1}
  St.setScene(c.set==='ft'?'living':c.set,c.on,c.flags);St.fx.spot=null;St.fx.bars=0;St.fx.calm=0;St.fx.glitch=0;St.fx.ft=c.mode==='ft'?c.on.slice():null;if(c.mode!=='ft'&&c.mode!=='sesh')St.setHolds(c.set);St.fx.haze=c.mode==='sesh'?1:0;St.fx.reel=c.mode==='reel'?c.label:null;if(c.mode==='reel'){St.fade=0;St.trans=null;St.fx.flash=.7;Au.fxs('scratch');D.ln=0;D.prev=null;D.dutch=0;page('slug',esc(c.label));await wait(.55,true);return}if(c.mode==='sesh')for(const a of St.actors)a.emo='high';if(c.mode==='ft'){St.tod='day';Au.phrase('conf')}if(c.back){St.fade=0;St.trans=null;St.fx.flash=1;D.ln=1;page('slug','BACK TO: '+esc(c.name));await wait(.35,true);return}St.fade=1;if(!D.estab)Au.bumper(c.set);D.estab=0;D.ln=0;D.prev=null;D.dutch=0;page('slug',esc(c.label||('INT. '+c.name)));await wait(1.5)}
 else if(c.t==='enter'){St.shot('wide');const en=St.enter(c.who)||{};if(en.fx)Au.fxs(en.fx);page('act',esc(en.say?en.say.replace('{N}',c.name.toUpperCase()):c.name.toUpperCase()+' enters.'));if(en.appear){await wait(.35);St.shot('close',c.who)}await wait(en.wait||.8)}
 else if(c.t==='exit'){St.shot('wide');const ex=St.exit(c.who)||{};page('act',esc(ex.say?ex.say.replace('{N}',c.name.toUpperCase()):c.name.toUpperCase()+' exits.'));if(ex.fx&&!ex.late)Au.fxs(ex.fx);await wait(ex.late||.7);if(ex.fx&&ex.late)Au.fxs(ex.fx);if(ex.late)await wait(.3)}
 else if(c.t==='action'){St.hush();St.shot('wide');page('act',esc(c.text));cap('', c.text,'#b8b0c8',true);const w=c.text.split(' ').length,scr=/^[A-Z][A-Z' ]+:/.test(c.text);sound(c.text);
  if(scr){$('cap').classList.add('scr');$('capTag').textContent='ON SCREEN';Au.fxs('typing');await wait(Math.max(1.6,w*.26))}
  else if(D.narr!==false){$('cap').classList.add('narr');$('capTag').textContent='THE NARRATOR';await voice(c.text.replace(/\b[A-Z][A-Z']{2,}\b/g,x=>x[0]+x.slice(1).toLowerCase()),NARR,'narr',Math.max(1.6,w*.3))}
  else await wait(Math.max(1.6,w*.26));await react(c.sfx)}
 else if(c.t==='line'){const full=txt(c),parts=splitLong(full);page('dl','<b style="color:'+c.col+'">'+esc(c.name.toUpperCase())+'</b>'+(c.paren?'<i>('+esc(c.paren)+')</i>':'')+'<span>'+esc(full)+'</span>');
  for(let pi=0;pi<parts.length;pi++){const t=parts[pi],first=pi===0;
  cap(c.name,t,c.col);if(first&&!D.tagged[c.who]&&LE.CAST[c.who]&&LE.CAST[c.who].tag){D.tagged[c.who]=1;$('capTag').textContent=LE.CAST[c.who].tag;$('cap').classList.add('lt')}St.speak(c.who,t,Math.max(1.8,Math.min(8,1.4+t.split(' ').length*.33))/D.speed);if(first){if(Math.random()<(c.sfx==='biglaugh'?.45:.07))setTimeout(()=>St.sig(c.who),250);{const words=t.split(' ').length,lid=D.lid=(D.lid||0)+1;if(words>12&&St.actors.length>1&&Math.random()<.3)setTimeout(()=>{if(D.lid!==lid||D.paused)return;const id=St.reaction(['side','roll','deadpan','shock','cringe'][Math.floor(Math.random()*5)]);if(id){St.shot('close',id);setTimeout(()=>{if(D.lid===lid)St.shot('med',c.who)},850)}},Math.min(4,words*.33*.45)*1000/D.speed)}if(D.prev&&D.prev!==c.who&&Math.random()<.22)St.cross(c.who,D.prev);frame(c,t);if(Math.random()<.5)sound(t,1);if(D.rage){D.rage=0;Au.fxs('dundun');St.rage(c.who);St.fx.lines=2.2;St.fx.shake=1.2;St.shot('xclose',c.who)}else if(/!["']?$/.test(t)||/[A-Z]{5,}/.test(t))St.hop(c.who,260)}const words=t.split(' ').length,dur=Math.max(1.8,Math.min(8,1.4+words*.33));
  if(first&&D.rating==='14'&&c.swears)Au.bleep();await voice(t,LE.CAST[c.who]||{},c.who,dur)}
  St.hush();D.prev=c.who;D.ln++;await react(c.sfx,c.who)}
 else if(c.t==='booth'){St.hush();$('cap').hidden=true;const b=$('booth');b.hidden=false;b.className=c.kind==='reporter'?'rep':'';$('boothTag').textContent=c.kind==='reporter'?'SIDELINE':c.quick?'BOOTH CUT-IN':'THE BOOTH';if(c.quick)Au.phrase('conf');
  St.boothShow(c.kind==='reporter'?['tess']:['hal','nigel']);await wait(.3,true);
  for(const l of c.lines){St.boothSpeak({Hal:'hal',Nigel:'nigel',Tess:'tess'}[l.name]||null);page('vo','<b>'+esc(l.name.toUpperCase())+' (V.O.)</b><span>'+esc(l.text)+'</span>');$('boothName').textContent=l.name;$('boothName').style.color=l.col;$('boothText').textContent=l.text;
   if(l.id)St.speak(l.id);await voice(l.text,l.v,l.id||l.name,Math.max(1.6,1+l.text.split(' ').length*.25));St.hush()}
  St.boothHide();b.hidden=true}
 else if(c.t==='card'&&c.kind==='open'&&D.theme!=='off'&&Au.themeSong){await themeIntro(c)}
 else if(c.t==='card'){St.hush();$('cap').hidden=true;const k=$('card');k.className='card '+c.kind;$('cardTitle').textContent=c.title;$('cardSub').textContent=c.sub||'';k.hidden=false;
  jingle(c);if(c.kind==='title'||c.kind==='prev'||c.kind==='guest')page('note',esc(c.title)+(c.sub?' - '+esc(c.sub):''));
  await wait(c.kind==='open'?3:c.kind==='prev'?4:2.4,true);k.hidden=true}
 else if(c.t==='couch'){St.hush();St.shot('wide');D.dutch=c.kind==='fight'?5:c.kind==='weird'?2:0;page('note',esc(c.text));Au.stab();St.react('!');const k=$('card');k.className='card time';$('cardTitle').textContent=c.text;$('cardSub').textContent='';k.hidden=false;await wait(1.25,true);k.hidden=true}
 else if(c.t==='do'){const d=St.act(c.who,c.kind,c.to,c.prop);if(d){St.hush();const snd={punch:'slap',clap:'slap',dig:'squelch',jump:'whoosh',spin:'whoosh',wave:null,sign:'click',cry:null,torch:'torch',dab:'bubble',cough:'cough',plunge:'squelch',wrench:'clank',snake:'squelch',hydro:'spray',spray:'spray',mop:'squelch',photo:'click',slap:'slap',throw:'whoosh',send:'whoosh',pass:'whoosh',drink:'gulp',gag:'cough'}[c.kind];if(snd&&Au.fxs)Au.fxs(snd);
   if(!c.bg){St.shot(c.kind==='dab'||c.kind==='cough'||c.kind==='gag'||c.kind==='torch'?'close':c.to?'two':'med',c.who,c.to);await wait(Math.min(d,c.kind==='dab'?2.6:1.5))}}}
 else if(c.t==='sfx'){await react(c.sfx)}
 else if(c.t==='save'){save()}
 else if(c.t==='fx'){if(c.fx==='shake'){St.fx.shake=.9;St.gasp();Au.fxs('thunder')}else if(c.fx==='rant')D.rage=1;else if(c.fx==='glitch'){St.hush();St.shot('wide');St.fx.glitch=1.6;St.fx.shake=.5;St.gasp();if(Au.fxs)Au.fxs('glitch');await wait(1.3)}else if(c.fx==='beam'){St.hush();St.shot('wide');St.fx.calm=1;if(Au.fxs)Au.fxs('chord');await wait(1.3)}else if(c.fx==='beamup'){St.shot('wide');St.beamUp('sav');if(Au.fxs)Au.fxs('chorddown');await wait(1.2)}else if(c.fx==='beamoff'){St.fx.calm=0}else if(c.fx==='wheel'){St.shot('wide');St.fx.wheel=2.2;if(Au.fxs)Au.fxs('ratchet');await wait(2.3)}else if(c.fx==='spawn'){St.spawn(c.who);if(Au.fxs)Au.fxs('glitch');await wait(.9)}else if(c.fx==='grow'||c.fx==='shrink'){St.size(c.who,c.fx==='grow'?1.22:0);St.shot('wide');if(Au.fxs)Au.fxs(c.fx==='grow'?'slide':'slidedown');await wait(.8)}else if(c.fx==='haze'){St.fx.haze=1;for(const a of St.actors)a.emo='high'}}
 else if(c.t==='cut'){St.hush();$('cap').hidden=true;St.fx.flash=1;St.fx.sepia=c.on;if(c.on)Au.phrase('cut');await wait(.25,true)}
 else if(c.t==='conf'){St.hush();if(!St.actors.find(a=>a.id===c.who&&!a.leaving)){St.enter(c.who);await wait(.7)}const t=txt(c);page('dl','<b style="color:'+c.col+'">'+esc(c.name.toUpperCase())+'</b><i>(to camera)</i><span>'+esc(t)+'</span>');
  St.fx.bars=1;St.fx.spot=c.who;St.fx.flash=.8;St.shot('close',c.who);Au.phrase('conf');cap(c.name,t,c.col);$('cap').classList.add('conf');$('capTag').textContent=c.tag;St.speak(c.who,t,Math.max(2,1.4+t.split(' ').length*.33)/D.speed);
  if(D.rating==='14'&&c.swears)Au.bleep();await voice(t,LE.CAST[c.who]||{},c.who,Math.max(2,1.4+t.split(' ').length*.33));St.hush();St.express(c.who,['deadpan','side','roll'][Math.floor(Math.random()*3)],1.2);await wait(.9);
  St.fx.bars=0;St.fx.spot=null;St.fx.flash=.6;$('cap').classList.remove('conf');$('cap').hidden=true;St.shot('wide')}
 else if(c.t==='news'){St.hush();$('cap').hidden=true;const k=$('card');k.className='card news';$('cardTitle').innerHTML='<span class="nbanner">CHANNEL SIX · MISTAKE BAY NEWS</span>';$('cardSub').innerHTML='<div class="nhead">'+esc(c.lines[0]||'')+'</div>'+(c.lines.length>1?'<div class="nsub">'+c.lines.slice(1).map(l=>'<span>'+esc(l)+'</span>').join('')+'</div>':'')+'<div class="crawl" aria-hidden="true"><div class="crawlin">'+(c.lines.concat(c.lines)).map(l=>'<span>'+esc(l)+'</span>').join('<b>●</b>')+'</div></div>';k.hidden=false;Au.phrase('news');for(const l of c.lines)page('note','CHANNEL SIX: '+esc(l));await wait(2.2+c.lines.length*1.6,true);k.hidden=true}
 else if(c.t==='choice'){if(!D.choices)return null;return await choice(c)}
 else if(c.t==='picked'){page('note',"WRITERS' ROOM: "+esc(c.text)+(c.auto?' (the algorithm picked)':''));await wait(.5)}
 else if(c.t==='credits'){credits(c)}}
/* ---------- the narrator, sound words and jingles ---------- */
const NARR={pitch:.8,rate:.94};
/* [what the words say, the sound, the word that pops on screen, ok to fire under a spoken line] */
const SND=[[/gonna hit you|\bhonks?\b|lays on the horn/i,'honk','HONK!',1],[/phone (rings|buzzes|goes off)|\bincoming call\b|\brings\.|it's time\b.*send one/i,'ring','RING RING',1],[/explod|blows up|detonat|\bnukes?\b|\bboom\b/i,'boom','BOOM!',1],
 [/crash|smash|shatter|collaps|falls (over|off|through|down)|breaks (it|in half|off)/i,'crash','CRASH!',0],[/door (opens|slams|bursts|flies)|kicks (in|open)|bursts in|slams/i,'slam','SLAM!',0],[/\bknocks?\b|knocking/i,'knock','KNOCK KNOCK',0],
 [/gavel/i,'gavel','BANG! BANG!',0],[/screams?\b|shriek|rage mode/i,'scream','AAAAAH!',0],[/\bbarks?\b|waddles in|growls/i,'bark','WOOF!',0],[/\bclinks?\b|toast\b/i,'clink','',0],
 [/warm light|golden|\bgold\b|glows|halo/i,'shimmer','',0],[/lights go out|power (goes|cuts|dies)|stops humming|goes dark/i,'powerdown','',0],[/thunder|lightning strikes|storm/i,'thunder','KRAKOOM!',0],
 [/applau|\bcheers?\b|standing ovation|crowd goes/i,'applause','',0],[/siren|police|\bcops?\b|ambulance/i,'siren','WEE-OO',1],[/splash|floods?|sewage|geyser|the pipe (bursts|goes)|toilet/i,'splash','SPLOOSH!',0],
 [/laptop|typing|keyboard|uploads|buffering/i,'typing','',0],[/glitch|static|flickers/i,'glitch','',0],[/spotlight|music starts|ta-?da/i,'tada','TA-DA!',0],[/it works\b|somehow, yes|actually works/i,'tada','',0],
 [/nothing happens|does not work|doesn't work|it does not help|still broken/i,'womp','',0],[/\$[0-9]|cash register|wad of|pays (him|her|them|up)|ka-?ching/i,'kaching','KA-CHING!',1],[/\bsigns\b|contract|soul\b/i,'dundun','',0],
 [/records\b|recording|camera|goes live|red light/i,'rec','REC',0],[/snowflake|wind\b|draft|the crack/i,'wind','',0],[/wheel (spins|turns|clicks)|spins the wheel/i,'ratchet','',0],[/swings|punch|slaps|tackles|headbutt|throws a/i,'slap','POW!',0],
 [/a pause|silence|nobody (speaks|moves|says|answers)|long one|crickets/i,'cricket','',0],[/everybody stops|freezes|stops (dead|cold)|record scratch/i,'scratch','',0],[/cries|crying|wails/i,'waah','WAAAH!',0],[/runs|sprints|bolts|is gone\b/i,'whoosh','ZOOM!',0],[/zaps?\b|shock|sparks/i,'zap','ZAP!',0]];
const COOL={};let lastSnd=0;
function sound(t,line){if(!Au.on||!Au.fxs)return;const n=performance.now();if(line&&n-lastSnd<6000)return;for(const [re,fx,word,ok] of SND){if(line&&!ok)continue;if(!re.test(t))continue;if(COOL[fx]&&n-COOL[fx]<(line?30000:7000))continue;COOL[fx]=lastSnd=n;Au.fxs(fx);if(fx==='honk'||fx==='boom'||fx==='thunder')St.fx.shake=.6;if(word)burst(word);return fx}}
function burst(w){const b=$('burst');b.hidden=true;b.textContent=w;void b.offsetWidth;b.hidden=false;clearTimeout(burst.t);burst.t=setTimeout(()=>{b.hidden=true},960)}
/* every kind of card has its own music: [title, jingle, sound] */
const JING=[[/WHO'S THAT J|WHEEL OF FORTUNE/,'gameshow','applause'],[/MESSAGE FROM YOUR MAYOR|CAMPAIGN|RECALL|DEPARTMENT OF EXPLAINING/,'press',''],[/TOWN MEETING|TRIBUNAL|CLERK/,'pomp','gavel'],[/DATE NIGHT|WEDDING/,'romance',''],
 [/PATCH NOTES/,'chip',''],[/IT IS BACK/,'chipdown','glitch'],[/BUSINESS IDEAS|HAS AN IDEA/,'hustle','kaching'],[/BRICK'S LINES/,'sports',''],[/LIGHT AGAIN|LIGHT COMES DOWN|SUSPICIOUSLY NICE/,'heaven','shimmer'],[/GARDEN/,'gold','shimmer'],
 [/MORT|TIMELINE/,'mystic',''],[/TRISH VERSUS DIANE/,'rock',''],[/ERRAND DAY/,'rock',''],[/A DOG'S DAY/,'playful',''],[/HANUKKAH/,'klez',''],[/HOUSE CALL|ON THE JOB/,'work','clank'],[/YUKON/,'rock','honk'],[/HATERS/,'grump',''],[/BRO AND J/,'block','rec'],[/^THE HEIST$/,'spooky','alarm'],[/BOOTCAMP/,'rock','whistle'],[/BABYSITTING/,'lullaby','waah'],[/RIDE-ALONG/,'work','splash'],[/LOCKDOWN/,'dark','alarm'],[/^THE FAIR$/,'playful','applause'],[/TOWN PHOTO/,'titlecard','click'],[/^THE FLOOD$/,'spooky','splash'],[/UNSCRIPTED/,'press','rec'],[/^THE DEBATE$/,'press','gavel'],[/MORT FOR MAYOR/,'press','dundun'],[/SOUL AUDIT/,'mystic','kaching'],[/DAY WITH SAPHHY/,'playful','honk'],[/FIRST WORDS/,'lullaby','scratch'],[/PLAYDATE/,'playful','waah'],[/SAV'S TAPE/,'heaven','shimmer'],[/CROSSOVER WAR/,'sports','boom'],[/^(VOLT HITS TEN THOUSAND|KAEL BECOMES ONE PERSON|GARY'S SECRET|BEEF AND THE FOSTER|THE MAYOR LEARNS HIS NAME|A BUSINESS THAT LASTS|SAPHHY'S PARENTS COME HOME|MORT GOES HOME|SPAWN 212 RETURNS|KEVIN VERSUS THE NEW DOG)$/,'titlecard',''],[/^DIANE$/,'spooky','knock'],[/BRICK'S WIFE/,'dark','ring'],[/SAPHHY'S PARENTS/,'sad','ring'],[/OTHER CHANNEL/,'press','scratch'],[/^(ZEKE SHIPS A DEMO|JUNE SETS A DATE|THE DOME SWITCH|MORT'S DRAWER|THE ALBUM|VERN'S FIVE STARS)$/,'titlecard',''],[/THE VET/,'spooky','bark'],[/^THE WALK$/,'playful','bark'],[/BIRTHDAY/,'fanfare','applause'],[/OTHER DOG/,'romance','bark'],[/^3 A\.M\.$/,'night',''],[/BRO TRIP/,'rock','honk'],[/^THE BET$/,'sports','drumroll'],[/ALPHA TEST/,'chip','glitch'],[/FUNERAL/,'sad','dundun'],[/BRO TALK/,'night',''],[/^THE ROAST/,'sports','rimshot'],[/GROUP CHAT/,'synth','typing'],[/^THE SWAP/,'playful','slide'],[/POTLUCK/,'lounge','clink'],[/BLACKOUT/,'dark','powerdown'],[/^MEANWHILE, WITH/,'titlecard',''],[/ICE CREAM/,'playful','pop'],[/HAD ENOUGH/,'','dundun'],[/STILL TALKING|STALE|RATCHET|PILE-ON/,'grump','scratch'],[/THE PILL|INTERVENTION/,'synth',''],[/SPAWN|GOING LIVE|^LIVE:/,'block','rec'],
 [/GARY SAYS/,'','drumroll'],[/BEEF'S DAY/,'playful','bark'],[/NIGHT SHIFT/,'night',''],[/DOME WATCH/,'spooky','wind'],[/INCOMING CALL/,'','ring'],[/WHAT DID WE LEARN/,'lesson',''],[/^ACT TWO$/,'titlecard','']];
function jingle(c){if(c.kind==='open')return Au.theme();if(c.kind==='title')return Au.phrase('titlecard');if(c.kind==='guest'){Au.phrase('guest');Au.fxs('applause');return}if(c.kind==='prev')return Au.phrase('prev');
 if(c.win===true){Au.phrase('fanfare');Au.fxs('applause');return}if(c.win===false)return Au.fxs('womp');
 for(const [re,ph,fx] of JING)if(re.test(c.title)){if(ph)Au.phrase(ph);if(fx)Au.fxs(fx);return}Au.sting()}
LE.SND=SND;LE.JING=JING;
function cap(name,text,col,act){const el=$('cap');el.hidden=false;el.className=act?'act':'';$('capTag').textContent='';$('capName').textContent=name;$('capName').style.background=col;$('capName').hidden=!name;$('capText').textContent=text}
/* one line out loud: the character's spoken voice if the device has one, otherwise their cartoon voice */
async function voice(text,v,key,dur){if(/^\s*\(/.test(text)&&/\)\s*$/.test(text)){await wait(dur);return}
 if(Au.voice==='speech'&&!Au.broken){Au.rate=D.speed>1?1.2:1;const p=Au.say(text,v,key);D.skip=()=>Au.hush();if(await p){await wait(.12);return}D.skip=null}
 if(Au.voice!=='off')Au.toon(text,v,key,dur/D.speed);const w=wait(dur);const sk=D.skip;D.skip=()=>{Au.hush();sk&&sk()};await w}
/* the director picks a shot for each line: close-ups, two-shots, low angles, a tilted frame for fights */
function frame(c,t){const who=c.who,others=St.actors.filter(a=>a.id!==who&&!a.leaving),r=Math.random(),loud=/!["']?$/.test(t)||/[A-Z]{5,}/.test(t)&&t!==t.toUpperCase();
 if(D.dutch>0){D.dutch--;return St.shot('dutch',who)}
 if(D.ln===0)return St.shot(others.length?'wide':'med',who);
 if(D.prev&&D.prev!==who&&others.length&&r<.22)return St.whip(who,r<.1?'close':'med');
 if(c.aside||loud&&r<.6){if(loud)St.fx.lines=.9;return St.shot('xclose',who)}
 if(r<.38)return St.shot('close',who);
 if(r<.62&&others.length)return St.shot('two',who,D.prev&&D.prev!==who&&others.find(a=>a.id===D.prev)?D.prev:others[0].id);
 if(r<.78)return St.shot('med',who);if(r<.9)return St.shot('low',who);St.shot('wide')}
/* after a punchline the audience answers and the camera cuts to somebody's face */
async function react(sfx,who){if(!sfx){if(who&&Math.random()<.22){const id=St.reaction(['deadpan','side','roll','shock'][Math.floor(Math.random()*4)]);if(id){St.shot('close',id);await wait(.9)}}return}
 const ex=sfx==='gasp'?'shock':sfx==='aww'?['love','cry','sparkle'][Math.floor(Math.random()*3)]:sfx==='boo'?'cringe':['deadpan','side','laugh','roll','shock','cringe'][Math.floor(Math.random()*6)],id=St.reaction(ex,sfx==='gasp'?'?':sfx==='aww'?'♥':'!');
 if(id)St.shot(sfx==='biglaugh'?'xclose':'close',id);else St.shot('wide');
 if(sfx==='laugh'){Au.laugh(false);St.bounce();await wait(.9)}else if(sfx==='biglaugh'){if(who&&Math.random()<.35){St.dolly(who);await wait(.6)}Au.laugh(true);if(Math.random()<.18)Au.fxs('rimshot');St.crackup();if(id&&Math.random()<.35)St.spit(id);await wait(1.4)}else if(sfx==='gasp'){Au.gasp();St.gasp();await wait(1)}else if(sfx==='aww'){Au.aww();await wait(1.3)}
 if(sfx==='biglaugh'&&id){const id2=St.reaction('laugh');if(id2&&id2!==id){St.shot('close',id2);await wait(.8)}}}

/* ---------- the couch decides ---------- */
function choice(c){return new Promise(res=>{const my=D.gen;St.hush();$('cap').hidden=true;const box=$('choice');box.hidden=false;
  const pl=D.players.length?D.players[D.turn++%D.players.length]:'';
  $('chKind').textContent=c.kind==='cut'?'WHERE DO WE CUT TO?':c.kind==='note'?'NETWORK NOTE':"WRITERS' ROOM";
  $('chWho').textContent=pl?pl+', your call':'Couch, your call';$('chQ').textContent=c.q;
  const list=$('chOpts');list.innerHTML='';let left=25,done=false;
  Au.bedStart();const fin=k=>{if(done)return;done=true;Au.bedStop();box.hidden=true;document.removeEventListener('keydown',key);Au.pick();res(k)};
  c.options.forEach((o,i)=>{const b=document.createElement('button');b.className='opt';b.id='opt'+(i+1);b.innerHTML='<em>'+(i+1)+'</em><span><strong>'+esc(o.t)+'</strong>'+(o.sub?'<small>'+esc(o.sub)+'</small>':'')+'</span>';b.onclick=()=>fin(o.k);list.appendChild(b)});
  const dice=document.createElement('button');dice.className='opt dice';dice.id='optAuto';dice.innerHTML='<em>0</em><span><strong>Let the algorithm write it</strong></span>';dice.onclick=()=>fin(null);list.appendChild(dice);
  const key=e=>{const n=+e.key;if(n>=1&&n<=c.options.length)fin(c.options[n-1].k);else if(e.key==='0')fin(null)};document.addEventListener('keydown',key);
  (function tick(){if(done||my!==D.gen)return;if(!D.paused){left-=.25;$('chTime').style.width=Math.max(0,left/25*100)+'%';if(left<=5&&Math.abs(left%1)<.01)Au.tick()}if(left<=0)return fin(null);setTimeout(tick,250)})()})}

/* ---------- running an episode ---------- */
/* the episode clock under the stage: which act, and roughly how long is left */
const PHASE=[[/^TONIGHT$/,'Act one'],[/^MEANWHILE$/,'Meanwhile'],[/^ACT TWO$/,'Act two'],[/^LATER$/,'The tag'],[/^DID |^WHAT DID WE LEARN/,'The ending']];
function prog(c,opt){const el=$('prog');if(opt&&opt.endless||!D.E||!D.E.budget){el.hidden=true;return}el.hidden=false;
 if(c&&c.t==='card'){if(c.kind==='open')D.phase='Cold open';else if(c.kind==='title')D.phase='Act one';else for(const [re,n] of PHASE)if(re.test(c.title)){D.phase=n;break}}if(c&&c.t==='credits')D.phase='Credits';
 const E=D.E,tot=Math.max(E.budget,E.secs+45),left=Math.max(0,tot-E.secs)/D.speed/60;$('progFill').style.width=(c&&c.t==='credits'?100:Math.min(99,E.secs/tot*100)).toFixed(1)+'%';
 $('progLbl').textContent='S'+E.season+' E'+E.epIn+(E.finale?' (finale)':'')+' · '+(D.phase||'Cold open')+(c&&c.t==='credits'?'':' · '+(left<1?'under a minute left':'about '+Math.round(left)+' min left'))}
async function runEpisode(opt){const my=++D.gen;D.running=true;opt=Object.assign({len:D.len||'std'},opt||{});D.E=LE.startEpisode(D.S,opt);D.act=0;D.tagged={};$('script').innerHTML='';show('show');page('note',LE.TITLE+(opt.endless?' - THE ENDLESS CHANNEL':' - SEASON '+D.E.season+', EPISODE '+D.E.epIn));
 let ans,c;while((c=D.E.next(ans))){ans=undefined;if(my!==D.gen)return;prog(c,opt);if(c.t==='slug'){const sc=$('script');sc.scrollTop=sc.scrollHeight}const r=await guard(c);if(c.t==='choice')ans=r;if(my!==D.gen)return;
  /* the wall clock: if a long night has run well past the episode's budget, the town is told to wrap it up */
  if(!opt.endless&&!D.E.forceWrap&&D.act*D.speed>D.E.budget*1.45)D.E.hurry()}
 D.running=false;save()}
/* a watchdog on every cue: nothing gets to hang the show. Paused time does not count. */
function guard(c){const p=perform(c);if(c.t==='choice'||c.t==='credits')return p;const lim=c.t==='card'&&c.kind==='open'?100:c.t==='booth'||c.t==='news'?40:25;let done=false,t=0;p.then(()=>{done=true},()=>{done=true});
 return new Promise(res=>{p.then(res,()=>res());(function tick(){if(done)return;if(!D.paused)t+=.5;if(t>lim){done=true;try{if(D.skip)D.skip();Au.hush()}catch(e){}return res()}setTimeout(tick,500)})()})}
setInterval(()=>{if(D.running&&!D.paused)D.act=(D.act||0)+1},1000);
function credits(c){St.hush();$('cap').hidden=true;{const E=D.E,nm=id=>(LE.CAST[id]||{}).name||id,ids=E?Object.keys(E.lines||{}).sort((a,b)=>E.lines[b]-E.lines[a]):[],w=E&&E.roles&&E.roles.wild,gst=w&&LE.CAST[w]&&LE.CAST[w].guest?w:null,reg=ids.filter(id=>id!==gst&&LE.CAST[id]);
  const roll=[['STARRING',reg.slice(0,4).map(nm)],reg.length>4?['WITH',reg.slice(4,10).map(nm)]:null,gst?['SPECIAL GUEST STAR',[nm(gst)]]:null,['WRITTEN BY',[D.choices?'The Couch':'The Algorithm']],['IN THE BOOTH',['Hal','Nigel']],['THEME SONG',['"Mistake Bay"','Lil Cache ft. June']],['FILMED UNDER THE DOME',['Mistake Bay']],['A NORTH COAST STUDIOS PRODUCTION',['No towns were harmed. Several were inconvenienced.']]].filter(Boolean);
  $('crRoll').innerHTML='<div class="rollin">'+roll.map(r=>'<div><small>'+esc(r[0])+'</small>'+r[1].map(x=>'<b>'+esc(x)+'</b>').join('')+'</div>').join('')+'</div>'}$('crTitle').textContent='"'+c.title+'"';$('crEp').textContent='EPISODE '+c.ep;$('crShare').textContent=c.share.toFixed(1);$('crReview').textContent=c.review;
 $('crStats').innerHTML=[['SWEAR JAR','$'+c.fines.toLocaleString()],['LAUGHS / BOOS',c.laughs+' / '+c.boos],['LINES',c.lines],['SEASON BEST',c.best.toFixed(1)]].concat(c.awards).map(a=>'<div><dt>'+esc(a[0])+'</dt><dd>'+esc(a[1])+'</dd></div>').join('');
 {const hd=$('crChoices').previousElementSibling;if(hd)hd.textContent=D.choices?'WHAT THE COUCH WROTE':'WHAT THE ALGORITHM WROTE'}$('crChoices').innerHTML=c.choices.map(x=>'<li>'+esc(x.t)+(x.auto&&D.choices?' <i>(algorithm)</i>':'')+'</li>').join('');$('crTease').textContent=c.teaser;$('crEp').textContent='SEASON '+(c.season||1)+' · EPISODE '+(c.epIn||c.ep)+(c.finale?' · FINALE':'');
 {const w=c.meta&&c.meta.season,el=$('crSeason');if(w){el.innerHTML='<h3>END OF SEASON '+w.n+'</h3><p class="dimp">The Mistakeys, as voted by nobody.</p><dl>'+w.awards.map(a=>'<div><dt>'+esc(a[0])+'</dt><dd>'+esc(a[1])+'</dd></div>').join('')+'</dl>'+(w.bets?'<p>Predictions this season: '+(w.bets.net>=0?'+':'')+w.bets.net+' coins, '+w.bets.rank+' of '+w.bets.of+'.</p>':'')+(w.net?'<p>The network: averaged '+w.net.avg.toFixed(1)+', '+w.net.viewers+'k watching, on '+esc(w.net.home)+'.</p>':'')+'<p class="dimp">Season '+(w.n+1)+' starts next episode. Same town.</p>';el.hidden=false}else el.hidden=true}if(LE.MetaUI)LE.MetaUI.credits(c);show('credits');Au.phrase('credits')}
function show(id){for(const s of['menu','show','credits','castPage','townPage'])$(s).hidden=s!==id;if(id==='menu'){menu();if(LE.MetaUI){LE.MetaUI.menu();document.body.classList.remove('clean')}}}
function menu(){
 $('players').value=D.players.join(', ');seg('rating',D.rating);seg('voice',Au.voice);seg('crowd',Au.crowd);seg('music',Au.music?'on':'off');seg('narr',D.narr!==false?'on':'off');seg('len',D.len||'std');seg('chs',D.choices?'on':'off');{const pr=$('playersRow');if(pr)pr.hidden=!D.choices}seg('theme',D.theme||'full');$('voiceNote').textContent=Au.ctx?Au.status():'';screen(D.scr||'title')}
/* ---------- menu screens ---------- */
function screen(n){if(n==='back')n=D.scrPrev||'title';if(n!==D.scr)D.scrPrev=D.scr;D.scr=n;const cap=n.charAt(0).toUpperCase()+n.slice(1);for(const id of['Title','Slots','Setup','Settings','Extras','Help']){const el=$('scr'+id);if(el)el.hidden=id!==cap}
 if(n==='slots')slotsUI();if(n==='setup')setupUI();if(n==='title')parade();try{window.scrollTo(0,0)}catch(e){}}
function parade(){const p=$('parade');if(!p||p.children.length)return;['brick','june','zeke','trish','mort','glenn','vern','gary','cache','beef'].forEach((id,i)=>{if(!LE.CAST[id])return;const c=St.portrait(id,72);c.style.animationDelay=(i*.13)+'s';p.appendChild(c)})}
const ago=t=>{const s=(Date.now()-(t||0))/1000;return s<90?'just now':s<3600?Math.round(s/60)+' minutes ago':s<86400?Math.round(s/3600)+' hours ago':Math.round(s/86400)+' days ago'};
function slotsUI(){const L=$('slotList');L.innerHTML='';const SL=LE.SEASON_LEN;for(let i=0;i<3;i++){const m=D.meta[i],d=document.createElement('div');d.className='slot'+(m?'':' empty')+(m&&i===D.slot?' active':'');d.dataset.i=i;
  if(!m)d.innerHTML='<div class="sn">SHOW '+(i+1)+'</div><h3>Empty</h3><p class="last">A brand-new town. Nobody has made a mistake yet.</p><div class="acts"><button class="big" data-sl="new">Start a new show</button></div>';
  else{const n=m.ep,next=n%SL+1,season=Math.floor(n/SL)+1;
   d.innerHTML='<div class="sn">SHOW '+(i+1)+(i===D.slot?' · LAST PLAYED':'')+'</div><h3>'+esc(m.name)+'</h3><div class="faces"></div><dl><div><dt>NEXT UP</dt><dd>Season '+season+', ep '+next+'</dd></div><div><dt>EPISODES</dt><dd>'+n+'</dd></div><div><dt>BEST RATING</dt><dd>'+(+m.best||0).toFixed(1)+'</dd></div><div><dt>APPROVAL</dt><dd>'+(m.approval!=null?m.approval+'%':'-')+'</dd></div></dl>'+(m.title?'<p class="last">Last aired: "'+esc(m.title)+'"</p>':'')+'<p class="last">Played '+ago(m.played)+'</p><div class="acts"><button class="big" data-sl="open">'+(n?'Continue':'Start')+'</button><button data-sl="rename">Rename</button><button data-sl="del">Delete</button></div>';
   const f=d.querySelector('.faces');for(const id of(m.top&&m.top.length?m.top:['june','zeke','brick']))if(LE.CAST[id])f.appendChild(St.portrait(id,48))}
  L.appendChild(d)}}
function slotClick(ev){const b=ev.target.closest('button');if(!b)return;const card=b.closest('.slot');if(!card)return;const i=+card.dataset.i,k=b.dataset.sl;Au.init();
 if(k==='new'){D.slot=i;D.S=LE.createSeason((Date.now()^(Math.random()*1e9))>>>0);D.meta[i]=sum(D.S,null,i);save();screen('setup')}
 else if(k==='open'){const S=readSlot(i);if(!S){D.meta[i]=null;saveMeta();slotsUI();return}D.slot=i;D.S=S;D.meta[i].played=Date.now();saveMeta();screen('setup')}
 else if(k==='rename'){const h=card.querySelector('h3');h.outerHTML='<form class="rn"><input maxlength="40" aria-label="Show name" value="'+esc(D.meta[i].name).replace(/"/g,'&quot;')+'"><div class="acts" style="margin-top:6px"><button class="big" type="submit">Save name</button></div></form>';const f=card.querySelector('form'),inp=f.querySelector('input');inp.focus();inp.select();f.onsubmit=e=>{e.preventDefault();D.meta[i].name=inp.value.trim()||SLOTNAMES[i];saveMeta();slotsUI()}}
 else if(k==='del'){const a=card.querySelector('.acts');a.outerHTML='<div class="confirm">Delete "'+esc(D.meta[i].name)+'" for good?<button class="big" data-sl="delyes">Delete it</button><button data-sl="delno">Keep it</button></div>'}
 else if(k==='delyes'){try{localStorage.removeItem(SKEY+i)}catch(e){}D.meta[i]=null;if(D.slot===i){D.S=null;const o=D.meta.findIndex(x=>x);D.slot=o<0?0:o;D.S=o<0?null:readSlot(o)}saveMeta();slotsUI()}
 else if(k==='delno')slotsUI()}
const PRESETS=[['watch','📺','Just watch','The show plays itself. Laugh, boo and poke it with the buttons whenever you like.',{bets:false,net:false,notify:false,chat:true},false],
 ['couch','🛋️','Couch party','At the big moments the show stops and asks the room what happens next. Take turns.',{bets:false,net:false,notify:false,chat:true},true],
 ['network','📈','Run the network','Bet coins on what happens, chase the ratings, order episodes, beat the rival channel.',{bets:true,net:true,notify:true,chat:true},false],
 ['all','🔥','All of it','Couch choices, predictions, the network and the live chat, all at once.',{bets:true,net:true,notify:true,chat:true},true]];
function presetsUI(){const P=$('presets');if(!P)return;const o=(LE.Meta&&LE.Meta.opt)||{};P.innerHTML='';for(const [k,ic,t,dsc,opt,ch] of PRESETS){const on=Object.keys(opt).every(x=>!!o[x]===opt[x])&&!!D.choices===ch,b=document.createElement('button');b.className='preset'+(on?' on':'');b.setAttribute('aria-pressed',String(on));b.innerHTML='<i aria-hidden="true">'+ic+'</i><b>'+t+'</b><small>'+dsc+'</small>';
  b.onclick=()=>{if(LE.MetaUI&&LE.MetaUI.setOpts)LE.MetaUI.setOpts(opt);D.choices=ch;LE.CHOICES_ON=ch;seg('chs',ch?'on':'off');$('playersRow').hidden=!ch;if(ch)$('fineTune').open=true;save();presetsUI()};P.appendChild(b)}}
function setupUI(){const m=D.meta[D.slot]||{name:SLOTNAMES[D.slot]},S=D.S,SL=LE.SEASON_LEN,n=S?S.ep:0,season=Math.floor(n/SL)+1,next=n%SL+1;
 $('setupKick').textContent='SHOW '+(D.slot+1);$('setupName').textContent=m.name;$('setupSub').textContent=n?'Season '+season+', episode '+next+' is next'+(next===SL?': the finale':next===1?': a premiere':'')+'. '+n+' aired so far.':'Nothing has aired yet.';
 $('btnContinue').textContent=n?'Play season '+season+', episode '+next:'Play the first episode';$('btnTown').hidden=!n;presetsUI();if(LE.MetaUI)LE.MetaUI.menu()}
/* ---------- the opening titles: a music video for the whole song, cut on the beat, skippable ---------- */
const ex=(id,e,t)=>{const a=St.actors.find(q=>q.id===id);if(a){a.expr=e;a.exprT=t||3}};
const tx=(id,d)=>{const a=St.actors.find(q=>q.id===id);if(a){a.tx+=d;a.spd=2.4}};
const PINK='#ff4f8b',TEAL='#3fd0c0',GOLD='#ffc83d',PURP='#8c5aff',ORNG='#ff8a3d';
const CREW=['brick','zeke','trish','glenn','mort','june','cache'],PIERC=['vern','volt','june','cache','beef'];
/* t: when the cut happens (seconds into the song). rap: Lil Cache raps it. sing: June sings it. pip: Cache raps in the corner. */
const MV=[
 {t:0,set:'lantern',on:['june','zeke','brick','trish','beef'],shot:'wide',tint:PURP,go:()=>{for(const id of['june','zeke','brick','trish'])ex(id,'shock',2)}},
 {t:1.83,set:'roof',on:['zeke','june'],shot:'wide',tint:TEAL,go:()=>{St.act('zeke','point');ex('june','side',2)}},
 {t:3.66,set:'gutter',on:['cache'],f:'cache',shot:'low',spot:1,beams:1,tint:PINK,go:()=>St.act('cache','point')},
 {t:5.6,set:'gutter',on:['cache'],f:'cache',shot:'med',rap:1,spot:1,beams:1,tint:PINK,name:'cache',mtv:1},
 {t:7.5,set:'gutter',on:['june','brick','cache','zeke','trish'],shot:'wide',dance:1,beams:1,tint:PURP},
 {t:9.3,set:'van',on:['brick'],f:'brick',shot:'close',tint:GOLD,go:()=>{St.act('brick','dab');St.fx.flash=.6}},
 /* the verse: a cutaway per line, then Cache or a second angle */
 {t:11.7,set:'wall',on:['zeke','june','beef'],shot:'wide',tint:TEAL,pip:1,go:()=>{ex('zeke','shock',3);ex('june','shock',3);St.act('zeke','point')}},
 {t:13.53,set:'gutter',on:['cache'],f:'cache',shot:'low',rap:1,beams:1,tint:PINK},
 {t:15.36,set:'van',on:['brick','gary'],f:'brick',shot:'close',pip:1,tint:GOLD,name:'brick',go:()=>St.act('brick','dab')},
 {t:17.19,set:'van',on:['brick','gary'],shot:'wide',pip:1,tint:GOLD,go:()=>{tx('brick',190);ex('brick','laugh',2);St.act('brick','spin')}},
 {t:19.02,set:'basement',on:['zeke'],f:'zeke',shot:'close',pip:1,tint:TEAL,name:'zeke',go:()=>St.act('zeke','send')},
 {t:20.85,set:'basement',on:['zeke','cache'],f:'cache',shot:'close',rap:1,tint:TEAL,go:()=>{St.fx.glitch=1.6;St.fx.shake=.3;ex('zeke','shock',2)}},
 {t:22.68,set:'hall',on:['glenn','zeke'],f:'glenn',shot:'two',two:'zeke',pip:1,tint:GOLD,name:'glenn',go:()=>{St.speak('glenn','ZACK!',1);St.act('glenn','point','zeke')}},
 {t:24.51,set:'hall',on:['glenn','zeke'],f:'zeke',shot:'close',pip:1,tint:PINK,go:()=>{ex('zeke','love',3);St.hop('zeke',300)}},
 {t:26.34,set:'gas',on:['june','kyron','vern'],f:'june',shot:'two',two:'kyron',pip:1,tint:PINK,name:'june',go:()=>{ex('june','love',2);St.act('june','wave')}},
 {t:28.17,set:'gas',on:['june','kyron','vern'],f:'june',shot:'close',pip:1,tint:TEAL,go:()=>{St.cross('kyron','vern');ex('june','shock',2)}},
 {t:30.0,set:'lot',on:['june','kyron'],f:'june',shot:'dutch',pip:1,tint:'#ff3030',go:()=>{St.rage('june');St.fx.shake=.6;St.speak('june','PICK UP THE CUP!',1.5);setTimeout(()=>{St.act('june','punch','kyron');ex('kyron','shock',2)},700)}},
 {t:31.85,set:'gutter',on:['cache'],f:'cache',shot:'xclose',rap:1,beams:1,tint:PINK},
 {t:33.68,set:'yukon',on:['trish'],f:'trish',shot:'low',pip:1,tint:ORNG,name:'trish',go:()=>{ex('trish','mad',2);Au.fxs('honk');St.fx.shake=.25}},
 {t:35.51,set:'yukon',on:['trish'],f:'trish',shot:'dutch',pip:1,tint:'#ff3030',go:()=>{ex('trish','mad',2);St.fx.shake=.5;St.hop('trish',260)}},
 {t:37.34,set:'cellar',on:['vern'],f:'vern',shot:'wide',pip:1,tint:PURP,go:()=>{setTimeout(()=>{St.enter('mort');Au.fxs('pop');St.shot('two','mort','vern')},250)}},
 {t:39.17,set:'cellar',on:['mort','vern'],f:'mort',shot:'close',pip:1,tint:PURP,name:'mort',go:()=>{ex('mort','laugh',2);St.act('vern','sign')}},
 /* chorus one: June sings it at the Gutter */
 {t:41.0,set:'gutter',on:['june'],f:'june',shot:'med',sing:1,spot:1,beams:1,tint:PINK,conf:1,mtv:2},
 {t:42.83,set:'gutter',on:CREW,shot:'wide',dance:1,beams:1,tint:PURP,conf:1},
 {t:44.66,set:'gutter',on:['june','cache'],f:'june',shot:'two',two:'cache',sing:1,beams:1,tint:PINK,go:()=>St.act('cache','point','june')},
 {t:46.49,set:'gutter',on:CREW,f:'brick',shot:'close',dance:1,beams:1,tint:GOLD,go:()=>St.act('brick','spin')},
 {t:48.32,set:'gutter',on:['trish','june','zeke'],f:'june',shot:'wide',sing:1,dance:1,beams:1,tint:TEAL,conf:1},
 {t:50.15,set:'gutter',on:['gary','brick','zeke'],f:'gary',shot:'close',dance:1,beams:1,tint:PURP,name:'gary',go:()=>ex('gary','laugh',3)},
 {t:51.98,set:'gutter',on:['june'],f:'june',shot:'xclose',sing:1,spot:1,beams:1,tint:PINK},
 {t:53.81,set:'gutter',on:CREW,shot:'wide',dance:1,beams:1,tint:GOLD,conf:1,go:()=>St.crackup()},
 /* chorus two: the pier at sunset */
 {t:55.64,set:'pier',on:PIERC,f:'june',shot:'wide',sing:1,dance:1,tint:ORNG,conf:1},
 {t:57.47,set:'pier',on:PIERC,f:'beef',shot:'close',dance:1,tint:ORNG,go:()=>St.hop('beef',320)},
 {t:59.3,set:'pier',on:['vern','volt','kyron','gary','beef'],shot:'wide',dance:1,tint:GOLD},
 {t:61.13,set:'pier',on:PIERC,f:'june',shot:'close',sing:1,dance:1,tint:PINK},
 {t:62.96,set:'hall',on:['mort','glenn'],f:'mort',shot:'two',two:'glenn',dance:1,tint:PURP,go:()=>{ex('mort','deadpan',3);ex('glenn','laugh',3)}},
 {t:64.79,set:'pier',on:['june','cache','vern','volt','beef','gary'],shot:'wide',dance:1,tint:ORNG,conf:1,go:()=>St.crackup()},
 {t:66.4,set:'pier',on:['june','cache'],f:'june',shot:'xclose',sing:1,tint:PINK,go:()=>St.fx.flash=.4},
 /* the break */
 {t:67.4,set:'gutter',on:['cache'],f:'cache',shot:'wide',spot:1,beams:1,tint:PINK,go:()=>{setTimeout(()=>{St.fx.spot=null;St.enter('brick');Au.fxs('slide');setTimeout(()=>{St.speak('brick',"Bro! It's TIME, bro!",1.3);ex('brick','mad',2);St.fx.shake=.4;St.shot('close','brick');ex('cache','shock',2)},350)},150)}},
 {t:69.2,set:'basement',on:['zeke','brick','june','trish','cache'],shot:'wide',tint:'#ff3030',go:()=>{St.fx.glitch=1.8;St.gasp();St.fx.shake=.7;St.speak('june','STOP FUCKING WITH THE GAME!',1.2)}},
 {t:70.4,set:'gutter',on:['cache'],f:'cache',shot:'xclose',tint:TEAL,go:()=>{St.fx.flash=.9;St.fx.glitch=.6;ex('cache','shock',1)}}];
const VERSE_RAP=()=>LE.THEME_LYRICS||['yeah'];
function nameCard(id){const el=$('introName'),c=LE.CAST[id];if(!el||!c)return;el.innerHTML='<b>'+esc(c.name)+'</b><small>'+esc(c.tag||'')+'</small>';el.style.setProperty('--nc',c.col||'#ffc83d');el.hidden=false;el.classList.remove('in');void el.offsetWidth;el.classList.add('in');clearTimeout(D.ncT);D.ncT=setTimeout(()=>{el.hidden=true},2200)}
function mtvTag(n){const el=$('mtvTag');if(!el)return;el.innerHTML=n===2?'<b>JUNE</b><span>"Mistake Bay" (Chorus)</span><small>Under The Dome (Deluxe)</small><small>North Coast Studios</small>':'<b>LIL CACHE ft. JUNE</b><span>"Mistake Bay"</span><small>Under The Dome (Deluxe)</small><small>North Coast Studios</small>';el.hidden=false;el.classList.remove('in');void el.offsetWidth;el.classList.add('in');clearTimeout(D.mtvT);D.mtvT=setTimeout(()=>{el.hidden=true},5200)}
async function movieIntro(c,r){document.body.classList.add('intro');try{return await movieIntro2(c,r)}finally{document.body.classList.remove('intro')}}
async function movieIntro2(c,r){const my=D.gen,sk=$('btnSkipIntro'),k=$('card'),beat=60/131,rap=VERSE_RAP();let skipped=false,i=-1,lastBeat=-1,ri=0;const t0=performance.now();
 D.skip=()=>{skipped=true};sk.hidden=false;sk.onclick=e=>{e.stopPropagation();skipped=true};$('cap').hidden=true;k.hidden=true;$('introLyric').hidden=true;
 const cut=n=>{const s=MV[n];if(!s)return;St.setScene(s.set,s.on.filter(id=>LE.CAST[id]),{});St.fade=0;St.trans=null;St.fx.flash=Math.max(St.fx.flash||0,.45);St.fx.reel=null;St.fx.bars=1;St.fx.tint=s.tint||null;St.fx.beams=!!s.beams;St.fx.spot=s.spot?(s.sing?'june':'cache'):null;St.fx.haze=s.beams?.45:0;St.hush();
  for(const a of St.actors){if(a.id==='cache')a.mic=true;if(a.id==='june'&&(s.sing||n>=22))a.hold='mic'}
  const nx=MV[n+1]?MV[n+1].t:r.dur,dur=Math.max(1,nx-s.t-.15);
  if(s.f&&s.shot!=='wide')St.shot(s.shot,s.f,s.two);else St.shot('wide');
  if(s.rap){St.speak('cache',rap[ri++%rap.length],dur);St.act('cache',ri%2?'point':'wave')}
  if(s.sing)St.speak('june','Mistake Bay! Shake it, baby, nobody learns a thing, same old, always spring',dur);
  St.pipShow(!!s.pip);if(s.pip)St.pipTalk(true);
  if(s.name)setTimeout(()=>nameCard(s.name),s.name==='mort'?400:200);if(s.mtv)setTimeout(()=>mtvTag(s.mtv),300);if(s.conf)St.confetti(70);if(s.go)try{s.go()}catch(e){}};
 while(!skipped&&my===D.gen){const el=(performance.now()-t0)/1000;if(el>=r.dur)break;
  while(i+1<MV.length&&el>=MV[i+1].t){i++;cut(i)}
  /* on the beat: the camera kicks, dancers hop, the chorus strobes and throws confetti */
  const s=MV[i],b=Math.floor(el/beat);if(s&&b!==lastBeat){lastBeat=b;St.kick(s.sing||s.dance?.045:.02);
   if(s.dance)St.actors.forEach((a,n)=>{if((b+n)%2===0&&a.oy===0)a.vy=150+(n%3)*45;a.face=(b+n)%4<2?1:-1});
   if(s.sing&&b%2===0){const j=St.actors.find(a=>a.id==='june');if(j&&j.oy===0)j.vy=120}
   if((s.sing||s.dance)&&b%4===0){St.fx.flash=Math.max(St.fx.flash||0,.22);if(s.conf)St.confetti(25)}}
  await new Promise(res=>setTimeout(res,30))}
 D.skip=null;sk.hidden=true;St.hush();St.fx.glitch=0;St.fx.spot=null;St.fx.haze=0;St.fx.tint=null;St.fx.beams=false;St.fx.bars=0;St.pipShow(false);St.pipTalk(false);for(const a of St.actors)if(a.hold==='mic')a.hold=null;{const n=$('introName');if(n)n.hidden=true;const m=$('mtvTag');if(m)m.hidden=true}if(skipped&&Au.themeStop)Au.themeStop();
 /* the button: the logo slams in */
 if(my===D.gen){k.className='card open theme';$('cardTitle').textContent=c.title;$('cardSub').textContent=c.sub||'';$('cardLyric').hidden=true;k.hidden=false;await wait(skipped?.8:1.6,true);k.hidden=true}}
/* ---------- the theme song on the intro card ---------- */
async function themeIntro(c){const my=D.gen,k=$('card'),ly=$('cardLyric'),SL=LE.SEASON_LEN,ein=((c.ep||1)-1)%SL+1,snd=Au.on&&Au.music&&Au.ctx;
 const mode=D.theme==='short'?'short':'full';D.themeSeen=true;
 St.hush();$('cap').hidden=true;k.className='card open theme';$('cardTitle').textContent=c.title;$('cardSub').textContent=c.sub||'';ly.textContent='';ly.hidden=false;k.hidden=false;
 if(snd&&Au.themeLoad)await Promise.race([Au.themeLoad(),new Promise(res=>setTimeout(res,1500))]);const r=snd?Au.themeSong(mode):{dur:3,lines:[]};if(r.rec&&mode==='full'){D.themeSeen=true;return movieIntro(c,r)}const t0=performance.now();let i=-2,skipped=false;D.skip=()=>{skipped=true};
 while(!skipped&&my===D.gen){const el=(performance.now()-t0)/1000;if(el>=r.dur)break;let j=-1;for(let q=0;q<r.lines.length;q++)if(el>=r.lines[q].t-.05)j=q;if(j!==i){i=j;ly.hidden=j<0;if(j>=0){const raw=r.lines[j].text,tx=D.rating==='14'&&LE.themeClean?LE.themeClean(raw):raw;ly.textContent=tx;if(tx!==raw&&Au.bleep)setTimeout(()=>Au.bleep(),900);ly.classList.remove('pop');void ly.offsetWidth;ly.classList.add('pop')}}await new Promise(res=>setTimeout(res,50))}
 D.skip=null;if(skipped&&Au.themeStop)Au.themeStop();ly.hidden=true;k.hidden=true}
/* ---------- the first-launch tour ---------- */
const TOURK='mistakebay.toured';
const TOUR=[
 {t:'Welcome to Mistake Bay',x:"A sitcom nobody wrote. Every episode is made up live, from the cast, the town's memory and whatever you do to it. Under a Dome. Temporarily.",art:'cast'},
 {t:'Three shows, three towns',x:'Pick a show to play. Each one is its own town and remembers everything that happens in it. Rename them, start over, keep up to three going.',art:'slots'},
 {t:'Watch it, or mess with it',x:"Laugh and Boo any time. Gold buttons are moves for this scene; teal ones work anywhere. Pause (P or Esc) for speed, sound and the script. Tap the screen to move a line along.",art:'buttons'},
 {t:'How are you watching?',x:"Just watch, a Couch party that asks the room what happens next, or Run the network and bet on it. You can change it any time. Help on the title screen has the rest.",art:'presets'}];
function tourArt(k){const el=$('tourArt');el.innerHTML='';if(k==='cast'){for(const id of['brick','june','zeke','trish','mort','cache'])if(LE.CAST[id])el.appendChild(St.portrait(id,60))}
 else if(k==='slots')el.innerHTML='<span class="pill g">SHOW 1</span><span class="pill">SHOW 2</span><span class="pill">SHOW 3</span>';
 else if(k==='buttons')el.innerHTML='<span class="pill p">LAUGH</span><span class="pill p" style="background:#ff4f8b">BOO</span><span class="pill g">THE YUKON PULLS UP</span><span class="pill t">START A FIGHT</span>';
 else el.innerHTML='<span class="pill">Just watch</span><span class="pill">Couch party</span><span class="pill g">Run the network</span><span class="pill">All of it</span>'}
function tourShow(i){const s=TOUR[i];$('tourTitle').textContent=s.t;$('tourText').textContent=s.x;tourArt(s.art);$('tourDots').innerHTML=TOUR.map((x,j)=>'<i class="'+(j<=i?'on':'')+'"></i>').join('');$('tourNext').textContent=i===TOUR.length-1?(D.meta.some(Boolean)?'Pick a show':'Start my first show'):'Next';$('tour').hidden=false;D.tourI=i;$('tourNext').focus()}
function tourEnd(go){$('tour').hidden=true;try{localStorage.setItem(TOURK,'1')}catch(e){}if(go){Au.init();if(!D.meta.some(Boolean)){D.slot=0;D.S=LE.createSeason((Date.now()^(Math.random()*1e9))>>>0);D.meta[0]=sum(D.S,null,0);save();screen('setup')}else screen('slots')}}
function tourMaybe(){let seen=null;try{seen=localStorage.getItem(TOURK)}catch(e){}if(!seen&&!D.meta.some(Boolean))tourShow(0)}
/* keep Tab inside an open dialog */
function trapTab(e){if(e.key!=='Tab')return;const box=!$('tour').hidden?$('tour'):!$('pauseMenu').hidden?$('pauseMenu'):null;if(!box)return;const f=[...box.querySelectorAll('button,input,select,[tabindex]')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
/* ---------- the pause menu ---------- */
function pauseOpen(){if(!D.E)return;$('pmSound').textContent='Sound: '+(Au.on?'on':'off');$('pmClean').textContent=document.body.classList.contains('clean')?'Show the buttons':'Clean view';D.paused=true;Au.hush();$('btnPause').textContent='Play';const m=D.meta[D.slot];$('pmTitle').textContent=(m&&m.name)||'Mistake Bay';document.querySelectorAll('[data-pspeed]').forEach(b=>b.classList.toggle('on',+b.dataset.pspeed===D.speed));document.querySelectorAll('#pauseMenu [data-vol]').forEach(r=>{r.value=Math.round((Au.vol[r.dataset.vol]||0)*100)});if(LE.MetaUI)LE.MetaUI.menu();$('pmScript').textContent=$('script').classList.contains('mini')?'Show the script':'Hide the script';$('pauseMenu').hidden=false;$('pmResume').focus()}
function pauseClose(){$('pauseMenu').hidden=true;D.paused=false;$('btnPause').textContent='Pause'}
function seg(name,val){document.querySelectorAll('[data-'+name+']').forEach(b=>{const on=b.dataset[name]===val;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
function readPlayers(){D.players=$('players').value.split(/[,\n]/).map(s=>s.trim()).filter(Boolean).slice(0,8)}
function townPage(){const S=D.S,nm=id=>(LE.CAST[id]||{}).name||id,T=S.town||{approval:50,jar:0},rel=Object.entries(S.rel||{}).filter(e=>e[1]).sort((a,b)=>b[1]-a[1]),row=e=>'<li>'+esc(e[0].split('|').map(nm).join(' and '))+' <b>'+(e[1]>0?'+':'')+e[1]+'</b></li>';
 const gags=Object.entries(S.gags||{}).sort((a,b)=>b[1]-a[1]).map(e=>'<li>'+esc((LE.RUNNERS.find(r=>r.id===e[0])||{name:e[0]}).name)+' <b>'+e[1]+'</b></li>').join('');
 const fl=[];if(S.flags.dome2)fl.push('The Mayor lives in a second, smaller Dome.');if(S.flags.fountain)fl.push('There is a memorial fountain for someone who is not dead.');if(S.flags.nuggetjob)fl.push('The baby has a job. Tuesdays and Thursdays.');if(T.biz&&T.biz.stage<=4)fl.push("Brick's current business: "+T.biz.name+' ('+['about to be pitched','funded, not open yet','open','in trouble or growing','about to end'][T.biz.stage]+'), $'+Math.round(T.biz.cash).toLocaleString()+' on hand.');if(T.bizlog)fl.push("Brick's businesses, start to finish: "+T.bizlog.w+' sold, '+T.bizlog.l+' closed'+(T.bizlog.best?'. Best sale: $'+T.bizlog.best.toLocaleString():'')+'.');if(T.scoops)fl.push('Ice cream runs that turned into missions: '+T.scoops+'. June, converted to the Mayor\'s side so far: '+(T.junepct||0)+'%.');if(T.crashes)fl.push('Times June has put her purse down: '+T.crashes+'.');if(T.wife)fl.push('Times Brick has mouthed off to his wife: '+T.wife+'. Times it went his way: 0.');if(T.pills)fl.push('Times Zeke has tried to get Brick off the pill: '+T.pills+'. Times it worked: '+(T.pillsaved||0)+'.');if(T.garys)fl.push('Whole sentences Gary has said: '+T.garys+'.');if(T.meets)fl.push('Town meetings held: '+T.meets+'. Things decided: 0.');if(T.exiles)fl.push('Timelines Mort has admitted being thrown out of: '+T.exiles+' (of four hundred).');if(T.dates)fl.push('Date nights attempted: '+T.dates+'. Date nights Zeke did not bring the game to: 0.');if(T.wheel)fl.push("Shows of Mort's Wheel of Fortune: "+T.wheel+'. Winners: 0.');if(T.times)fl.push('Other timelines Mort has shown people: '+T.times+'.');if(T.book)fl.push("Brick's book, all time: "+T.book.w+' right, '+T.book.l+' wrong.');if(T.press)fl.push('Mayoral press conferences: '+T.press+'. Ideas of Brick\'s the Mayor has announced as his own: '+(T.leaks||0)+'.');if(T.wrecks)fl.push('Houses the Drain Daddies have wrecked: '+T.wrecks+'. Fights Gary has lost: 0.');if(T.jshow)fl.push("Episodes of WHO'S THAT J?: "+T.jshow+'. Explanations of what a J is: 0.');if(T.garden)fl.push("Visits to Mort's garden: "+T.garden+'.');if(T.wed)fl.push('Attempts to pick a wedding date: '+T.wed+'. Dates picked: 0.');if(T.spawns)fl.push("Cache's spawns: "+T.spawns+', and counting.');if(T.honks)fl.push('Times Trish has taken the Yukon out: '+T.honks+'. Nobody was hit. Officially.');if(T.goals)fl.push('Things people set out to do: '+(T.goals.w+T.goals.l)+'. Things that got done: '+T.goals.w+'.');if(T.souls)fl.push('Souls on the shelf in Mort\'s cellar: '+T.souls+'.');if(T.hearings)fl.push('The Mayor\'s hearing has been postponed '+T.hearings+' time'+(T.hearings>1?'s':'')+'.');if(T.brick)fl.push("Brick's business ideas: "+T.brick.w+" worked, "+T.brick.l+" did not. The latest was \""+T.brick.last+"\".");if(T.patch)fl.push("Zeke's game is on patch 0."+T.patch+". Everybody has asked him to stop.");if(T.sav)fl.push("A light has come down "+T.sav+" time"+(T.sav>1?"s":"")+". Sav's tape: "+(T.tape||0)+" of 7 tracks.");if(S.flags.lindaate)fl.push('The lake monster ate her date. He is "fine".');
 $('townBody').innerHTML='<dl id="townStats"><div><dt>EPISODES AIRED</dt><dd>'+S.ep+'</dd></div><div><dt>DOME, DAY</dt><dd>'+(1461+S.ep*7)+'</dd></div><div><dt>MAYOR APPROVAL</dt><dd>'+T.approval+'%</dd></div><div><dt>SWEAR JAR</dt><dd>$'+T.jar.toLocaleString()+'</dd></div><div><dt>BEST RATING</dt><dd>'+(S.best||0).toFixed(1)+'</dd></div></dl>'
  +(fl.length?'<div><div class="kicker">STATE OF THE TOWN</div><ul>'+fl.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul></div>':'')
  +(rel.length?'<div><div class="kicker">WHO LIKES WHO</div><ul>'+rel.slice(0,4).map(row).join('')+(rel.length>4?rel.slice(-3).map(row).join(''):'')+'</ul></div>':'')
  +(gags?'<div><div class="kicker">RUNNING GAGS, TIMES SEEN</div><ul>'+gags+'</ul></div>':'')
  +(LE.Meta?'<div><div class="kicker">STORYLINES</div><div class="stl">'+LE.Meta.storylines(S).map(r=>'<div><b>'+esc(r[0])+'</b><small>'+esc(r[1])+'</small><span class="bar"><i style="width:'+Math.round(Math.max(.02,Math.min(1,r[2]||0))*100)+'%"></i></span></div>').join('')+'</div></div>':'')
  +((S.facts||[]).length?'<div><div class="kicker">RUMORS GOING ROUND</div><ul>'+S.facts.slice(-10).reverse().map(f=>'<li>'+esc(nm(f.who)+' '+f.d)+'.</li>').join('')+'</ul></div>':'')
  +'<div><div class="kicker">WHAT HAS HAPPENED</div><ol>'+(S.log||[]).map(l=>'<li>Episode '+l.ep+': '+esc(l.t)+'</li>').join('')+'</ol></div>';show('townPage')}
function castPage(){const wrap=$('castGrid');if(!wrap.children.length){const add=(id,c)=>{const d=document.createElement('div');d.className='cc';d.tabIndex=0;d.setAttribute('role','button');d.onclick=()=>{Au.init();Au.hush();const l=c.hi[0];if(Au.voice==='speech'&&!Au.broken)Au.say(l,c,id).then(ok=>{if(!ok)Au.toon(l,c,id,3)});else Au.toon(l,c,id,3);$('castSay').textContent=c.name+': '+l};d.appendChild(St.portrait(id,96));d.insertAdjacentHTML('beforeend','<div><b>'+esc(c.name)+'</b><small>'+esc(c.tag)+'</small>'+(c.world?'<i>from '+esc(c.world)+'</i>':'')+'</div>');wrap.appendChild(d)};
  for(const id of LE.CAST_IDS)add(id,LE.CAST[id]);for(const id of LE.GUEST_IDS)add(id,LE.CAST[id])}show('castPage')}

function start(){load();if(LE.MetaUI)LE.MetaUI.init();St.init($('stage'));St.setScene('living',['june','zeke','beef','brick'],{});St.fade=0;
 let last=performance.now();(function frame(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(!D.paused)St.tick(dt);St.draw();requestAnimationFrame(frame)})(last);
 const go=fresh=>{Au.init();readPlayers();if(fresh||!D.S)D.S=LE.createSeason((Date.now()^(Math.random()*1e9))>>>0);D.turn=0;save();runEpisode()};
 $('btnNew').onclick=()=>go(true);$('btnPlay').onclick=()=>{Au.init();screen('slots')};$('btnSettings').onclick=()=>screen('settings');$('btnExtras').onclick=()=>screen('extras');document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>screen(b.dataset.go));$('slotList').addEventListener('click',slotClick);
 $('btnTownX').onclick=()=>{if(D.S&&D.S.ep>0)townPage();else{$('btnTownX').querySelector('small').textContent='Play an episode first. The town has not done anything yet.'}};
 $('btnSong').onclick=()=>{const b=$('songBox');b.hidden=!b.hidden;$('songLyrics').innerHTML=(LE.themeLines?LE.themeLines():LE.THEME_LYRICS||[]).map(l=>'<li>'+esc(D.rating==='14'&&LE.themeClean?LE.themeClean(l):l)+'</li>').join('');Au.init()};
 $('btnSongPlay').onclick=async()=>{Au.init();if(!Au.themeSong)return;if(Au.themeLoad)await Au.themeLoad();const r=Au.themeSong('full'),li=[...$('songLyrics').children],t0=performance.now();clearInterval(D.songT);D.songT=setInterval(()=>{const el=(performance.now()-t0)/1000;let j=-1;r.lines.forEach((l,q)=>{if(el>=l.t)j=q});li.forEach((x,q)=>x.classList.toggle('now',q===j));if(el>r.dur){clearInterval(D.songT);li.forEach(x=>x.classList.remove('now'))}},80)};
 /* tap along to fix the lyric timing for the recorded song */
 $('btnSongReset').onclick=()=>{if(LE.themeSetTimes)LE.themeSetTimes(null);$('tDone').hidden=false;$('tDone').textContent='Back to the original timing.';$('songTimer').hidden=false;$('btnTap').hidden=true;$('tNext').textContent=''};
 $('btnSongTime').onclick=async()=>{Au.init();if(!LE.themeLines||!LE.THEME_MP3)return;if(Au.themeLoad)await Au.themeLoad();const L=LE.themeLines(),T=LE.themeTimes().slice();let i=0;$('songTimer').hidden=false;$('tDone').hidden=true;$('btnTap').hidden=false;
  const r=Au.themeSong('full'),t0=performance.now(),li=[...$('songLyrics').children],show=()=>{$('tNext').textContent=i<L.length?L[i]:'That was the last line.';li.forEach((x,q)=>x.classList.toggle('now',q===i-1))};show();
  const finish=()=>{if(D.tapT){clearTimeout(D.tapT);D.tapT=null}D.tap=null;document.removeEventListener('keydown',key,true);if(LE.themeSetTimes)LE.themeSetTimes(T);$('btnTap').hidden=true;$('tDone').hidden=false;$('tDone').textContent='Saved. The intro uses these times now. Times: '+T.map(x=>x.toFixed(1)).join(', ')};
  D.tap=()=>{if(i>=L.length)return;T[i]=Math.round((performance.now()-t0)/100)/10;i++;show();if(i>=L.length)finish()};
  const key=e=>{if(e.key===' '&&D.tap){e.preventDefault();e.stopPropagation();D.tap()}};document.addEventListener('keydown',key,true);
  D.tapT=setTimeout(finish,(r.dur+.5)*1000)};
 $('btnTap').onclick=()=>{if(D.tap)D.tap()};
 document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{D.theme=b.dataset.theme;seg('theme',D.theme);save()});
 document.addEventListener('click',e=>{if(e.target.closest('[data-opt],[data-chs]'))setTimeout(presetsUI,0)});
 $('pmResume').onclick=pauseClose;$('pmSound').onclick=()=>{$('btnSound').click();$('pmSound').textContent='Sound: '+(Au.on?'on':'off')};$('pmClean').onclick=()=>{pauseClose();$('btnClean').click()};
 $('btnHelp').onclick=()=>screen('help');$('btnTourAgain').onclick=()=>tourShow(0);$('tourNext').onclick=()=>{if(D.tourI<TOUR.length-1)tourShow(D.tourI+1);else tourEnd(true)};$('tourSkip').onclick=()=>tourEnd(false);
 document.addEventListener('keydown',trapTab);
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('tour').hidden){tourEnd(false);return}if(!$('menu').hidden&&D.scr!=='title'){const b=[...document.querySelectorAll('#menu [data-go]')].find(x=>x.offsetParent!==null);if(b){e.preventDefault();b.click()}}});
 St.reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
$('pmLeave').onclick=()=>{pauseClose();$('btnQuit').click()};$('pmScript').onclick=()=>{$('scriptTog').click();$('pmScript').textContent=$('script').classList.contains('mini')?'Show the script':'Hide the script'};
 document.querySelectorAll('[data-pspeed]').forEach(b=>b.onclick=()=>{D.speed=+b.dataset.pspeed;$('btnSpeed').textContent='Speed '+D.speed+'x';document.querySelectorAll('[data-pspeed]').forEach(x=>x.classList.toggle('on',x===b))});
$('btnEndless').onclick=()=>{Au.init();readPlayers();if(!D.S)D.S=LE.createSeason((Date.now()^(Math.random()*1e9))>>>0);D.turn=0;save();runEpisode({endless:true})};
 {const z=LE.Improv.size();$('sizeNote').textContent='Right now the town can say about '+z.lines.toLocaleString()+' different generated lines across '+z.topics+' topics, and build '+z.plots.toLocaleString()+' different plots before one repeats.'}$('btnContinue').onclick=()=>go(false);$('btnCast').onclick=castPage;$('btnTown').onclick=townPage;$('btnTownBack').onclick=()=>show('menu');
 document.querySelectorAll('[data-chs]').forEach(b=>b.onclick=()=>{D.choices=b.dataset.chs==='on';LE.CHOICES_ON=D.choices;seg('chs',D.choices?'on':'off');{const pr=$('playersRow');if(pr)pr.hidden=!D.choices}save()});
 document.querySelectorAll('[data-len]').forEach(b=>b.onclick=()=>{D.len=b.dataset.len;seg('len',D.len);save()});
 document.querySelectorAll('[data-narr]').forEach(b=>b.onclick=()=>{Au.init();D.narr=b.dataset.narr==='on';seg('narr',D.narr?'on':'off');if(D.narr){Au.hush();const l='Meanwhile, in Mistake Bay, nobody had learned anything.';if(Au.voice==='speech'&&!Au.broken)Au.say(l,NARR,'narr').then(ok=>{if(!ok)Au.toon(l,NARR,'narr',3)});else if(Au.voice!=='off')Au.toon(l,NARR,'narr',3)}save()});
 document.querySelectorAll('[data-vol]').forEach(r=>{const k=r.dataset.vol;r.value=Math.round((Au.vol[k]||0)*100);r.oninput=()=>{Au.init();Au.setVol(k,r.value/100)};r.onchange=()=>{save();if(k==='fx')Au.fxs('pop');else if(k==='crowd')Au.laugh(true,true);else if(k==='music')Au.phrase('titlecard')}});
 document.querySelectorAll('[data-crowd]').forEach(b=>b.onclick=()=>{Au.init();Au.crowd=b.dataset.crowd;seg('crowd',Au.crowd);if(Au.crowd!=='off')Au.laugh(true,true);save()});
 document.querySelectorAll('[data-music]').forEach(b=>b.onclick=()=>{Au.init();Au.music=b.dataset.music==='on';seg('music',Au.music?'on':'off');seg('narr',D.narr!==false?'on':'off');seg('len',D.len||'std');seg('chs',D.choices?'on':'off');{const pr=$('playersRow');if(pr)pr.hidden=!D.choices}if(Au.music)Au.phrase('funk');save()});$('btnCastBack').onclick=()=>show('menu');
 $('btnNext').onclick=()=>{Au.init();runEpisode()};$('btnMenu').onclick=()=>{D.gen++;show('menu')};$('btnQuit').onclick=()=>{$('pauseMenu').hidden=true;$('btnPause').textContent='Pause';D.gen++;Au.hush();St.boothHide();Au.bedStop();St.fx.sepia=false;St.fx.bars=0;St.fx.spot=null;St.fx.ft=null;St.fx.haze=0;D.paused=false;show('menu')};
 $('btnCopy').onclick=()=>{const t=D.E.scriptText();const ok=()=>{$('btnCopy').textContent='Copied'};const fb=()=>{const ta=$('copyBox');ta.hidden=false;ta.value=t;ta.select()};try{navigator.clipboard.writeText(t).then(ok,fb)}catch(e){fb()}};
 document.querySelectorAll('[data-rating]').forEach(b=>b.onclick=()=>{D.rating=b.dataset.rating;seg('rating',D.rating);save()});
 document.querySelectorAll('[data-voice]').forEach(b=>b.onclick=()=>{Au.init();Au.voice=b.dataset.voice;Au.broken=false;Au.fails=0;seg('voice',Au.voice);$('voiceNote').textContent=Au.status();save()});
 $('btnTest').onclick=async()=>{Au.init();Au.hush();Au.theme();await new Promise(r=>setTimeout(r,2300));for(const id of['brick','june','cache']){const c=LE.CAST[id],l=c.hi[0];$('voiceNote').textContent=c.name+': '+l;const ok=await Au.say(l,c,id);if(!ok){Au.toon(l,c,id,2.5);await new Promise(r=>setTimeout(r,2600))}}$('voiceNote').textContent=Au.status()};
 const acts=$('acts'),PRIM=['more','fight','makeup','weird','walkin','rant','dab'];for(const k in LE.ACTIONS){const b=document.createElement('button');b.id='act_'+k;if(PRIM.indexOf(k)<0)b.className='extra';b.textContent=LE.ACTIONS[k].t;b.onclick=()=>{if(!D.E||!D.running)return;if(D.E.act(k)){b.classList.add('fired');setTimeout(()=>b.classList.remove('fired'),1200);Au.pick()}};acts.appendChild(b)}
 /* the moves for this scene: rebuilt whenever the cast on stage changes */
 {let sig='';D.ctxRefresh=()=>{const el=$('ctx');if(!el)return;const E=D.E;if(!E||!D.running||!LE.ctxMoves||E.set==='ft'){if(sig){el.innerHTML='';sig=''}return}const on=E.stage.slice(),s=on.join(',')+'|'+(E.set||'');if(s===sig)return;sig=s;let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;
   el.innerHTML='';for(const k of LE.ctxMoves(on,D.S,h)){const b=document.createElement('button');b.textContent=LE.MOVES[k].t;b.onclick=()=>{if(!D.E||!D.running)return;if(D.E.act('ctx:'+k)){b.classList.add('fired');setTimeout(()=>b.classList.remove('fired'),1200);Au.pick()}};el.appendChild(b)}};setInterval(()=>D.ctxRefresh&&D.ctxRefresh(),500)}
 {const mo=document.createElement('button');mo.className='more';mo.id='actMore';const lab=()=>{mo.textContent=acts.classList.contains('all')?'Fewer moves':'More moves ('+(Object.keys(LE.ACTIONS).length-PRIM.length)+')'};if(D.allActs)acts.classList.add('all');lab();mo.onclick=()=>{acts.classList.toggle('all');D.allActs=acts.classList.contains('all');lab();save()};acts.appendChild(mo)}
 {const tg=$('scriptTog'),sc=$('script');sc.classList.add('mini');tg.onclick=()=>{const m=sc.classList.toggle('mini');tg.setAttribute('aria-expanded',String(!m));sc.scrollTop=sc.scrollHeight}}
 const aud=k=>{if(!D.E||!D.running)return;D.E.audience(k);if(k==='laugh'){Au.laugh(false);St.react('!')}else{Au.boo();St.react('?');St.reaction('cringe')}};
 $('btnLaugh').onclick=()=>aud('laugh');$('btnBoo').onclick=()=>aud('boo');
 $('btnPause').onclick=()=>{$('pauseMenu').hidden?pauseOpen():pauseClose()};
 $('btnSpeed').onclick=()=>{D.speed=D.speed===1?1.5:D.speed===1.5?2.5:1;$('btnSpeed').textContent='Speed '+D.speed+'x'};
 $('btnSound').onclick=()=>{Au.on=!Au.on;$('btnSound').textContent=Au.on?'Sound on':'Sound off';if(!Au.on)Au.hush();else Au.init();save()};
 $('stageWrap').addEventListener('click',e=>{if(e.target.closest('button'))return;if(D.skip)D.skip()});
 document.addEventListener('keydown',e=>{if($('show').hidden||e.target.tagName==='INPUT')return;if(e.key===' '){e.preventDefault();if(D.skip)D.skip()}else if(e.key==='l'||e.key==='L')aud('laugh');else if(e.key==='b'||e.key==='B')aud('boo');else if(e.key==='p'||e.key==='P'||e.key==='Escape'){e.preventDefault();$('btnPause').click()}});
 show('menu');setTimeout(tourMaybe,350)}
LE.D=D;LE.save=save;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
