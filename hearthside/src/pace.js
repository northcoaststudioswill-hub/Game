/* =====================================================================
   PACING (from the 100-day sims).
   - Hearts: friendship now grows quickly at first, then slows. Before this,
     a normal player had everyone at 9 or 10 hearts by Day 20.
   - THE STREET FUND: a jar by the Mayor's office. Put money toward things
     the whole street gets: benches, arches, lights, a fountain, fireworks
     for Day 100. Something to save for.
   - THE WEEK: every day of the week has its own thing, and its own
     neighbor who has something to say about it.
   - BIRTHDAYS: everybody gets one. Gifts count double.
   ===================================================================== */
/* ---------- hearts: fast, then slow ---------- */
const HXF=[[2,.6],[4,.36],[6,.22],[8,.13],[11,.08]];
const addHeartP=addHeart;addHeart=function(id,n){if(!S||!(n>0))return addHeartP(id,n);const h=S.hearts[id]||0,f=HXF.find(r=>h<r[0])[1],X=S.hx||(S.hx={});
 X[id]=(X[id]||0)+n*f;const w=Math.floor(X[id]+1e-6);X[id]-=w;if(w>0)addHeartP(id,w)};

/* ---------- THE STREET FUND ---------- */
const JAR=[OFF[0]-1.9,OFF[1]+1.0];
const FUND=[
 {k:'benches',n:'POND BENCHES',c:40,d:1,who:'RANGER',l:"Somebody put benches by the pond. River sat on one. Like a person. I have a picture."},
 {k:'arch',n:'WELCOME ARCHES',c:60,d:10,who:'BIBI',l:"WELCOME TO HEARTHSIDE STREET. Both ends. As mayor I'd like to say I knew about this. I did not. I love it."},
 {k:'lights',n:'STRING LIGHTS',c:90,d:20,who:'SAV',l:"the plaza has string lights now. it looks like a music video. it looks like MY music video"},
 {k:'dogfount',n:'DOG FOUNTAIN',c:70,d:30,who:'MARCUS',l:"BRO the dogs have their own fountain now. Lola drank for like a full minute. respect"},
 {k:'fountain',n:'THE BIG FOUNTAIN',c:180,d:45,who:'MAMA',l:"Ruby made me drive past the new fountain three times. She threw in a penny every time. That's my parking money."},
 {k:'birds',n:'BIRDHOUSE TOWER',c:120,d:55,who:'DEREK',l:"there's a birdhouse tower by the pond. eleven birds live there now. I named them. don't ask"},
 {k:'fireworks',n:'DAY 100 FIREWORKS',c:250,d:70,who:'BIBI',l:"The fund bought fireworks. For Day 100. I am putting them in my office where nobody will touch them. NOBODY, Marcus."},
];
const fundI=()=>S.fund||(S.fund={});
const funded=k=>!!(S&&S.fund&&S.fund[k]);
on('objsOut',out=>{if(S)out.push({k:'fundjar',x:JAR[0],z:JAR[1]+.6,r:.9,label:'THE STREET FUND'})});
on('use',o=>{if(o.k!=='fundjar')return false;openFund();return true});
function openFund(){const F=fundI(),open=FUND.filter(p=>!F[p.k]&&S.day>=p.d),soon=FUND.find(p=>!F[p.k]&&S.day<p.d),done=FUND.filter(p=>F[p.k]).length;
 if(!open.length){say(null,done===FUND.length?["The jar is empty and the street is full of things you paid for.","Somebody taped a note on it: THANK YOU. -EVERYBODY."]:["The jar has a list taped to it. Nothing's up for funding yet.","NEXT: "+soon.n+", DAY "+soon.d+"."]);return}
 choose('STREET FUND  '+done+'/'+FUND.length+'  (YOU: ₪'+S.shek+')',[...open.map(p=>({l:p.n,r:'₪'+p.c,off:S.shek<p.c?'NOT ENOUGH. YOU NEED ₪'+p.c+'.':0,f:()=>fundIt(p)})),
  ...(soon?[{l:'NEXT: '+soon.n,r:'DAY '+soon.d,off:'NOT UP YET. COMES UP ON DAY '+soon.d+'.',f:()=>{}}]:[]),{l:'NOT NOW',f:()=>{}}])}
function fundIt(p){S.shek-=p.c;fundI()[p.k]=S.day;S.stats.fund=(S.stats.fund||0)+p.c;SFX.ok&&SFX.ok();
 toast('YOU FUNDED THE '+p.n+'. THE STREET WILL SEE IT TOMORROW.');later(()=>{chatPost(p.who,p.l);S.unread=(S.unread||0)+1},3200)}
/* things are built overnight */
const fundUp=k=>{const d=S&&S.fund&&S.fund[k];return !!d&&S.day>d};
const FB=[[POND[0]+4.4,POND[1]-1.6],[POND[0]+4.4,POND[1]+1.6]],DOGF=[29.8,5.2],BIGF=[LANTERN[0],LANTERN[1]+7],BIRDS=[POND[0]+5.6,POND[1]+4.8];
function fundBench(x,z){c3Push();c3T(x,0,z);c3RY(Math.PI/2);c3Box(-.8,.38,-.22,.8,.46,.22,'#9a6a3a','#c8945a');c3Box(-.8,.46,.16,.8,.9,.24,'#9a6a3a','#c8945a');c3Box(-.74,0,-.2,-.64,.38,.2,'#3a3a44');c3Box(.64,0,-.2,.74,.38,.2,'#3a3a44');c3Pop()}
function fundArch(x,flip){const z0=-.6,z1=4.4;c3Box(x-.15,0,z0-.15,x+.15,3.4,z0+.15,'#6a4a30','#9a7050');c3Box(x-.15,0,z1-.15,x+.15,3.4,z1+.15,'#6a4a30','#9a7050');
 c3Box(x-.12,2.7,z0,x+.12,3.3,z1,'#2a5a3a','#3a8a5a');for(let i=0;i<10;i++){const z=z0+.5+i*.4;c3Box(x+(flip?.13:-.15),2.88,z-.12,x+(flip?.15:-.13),3.12,z+.12,'#f8f0d0')}c3Glow(x,3.4,z0,.3,'#f8c060',.5);c3Glow(x,3.4,z1,.3,'#f8c060',.5)}
function fundLights(){const L=LANTERN,n=8,nt=nightF(hour());for(let i=0;i<n;i++){const a=i/n*6.283+.2,px=L[0]+Math.cos(a)*5.6,pz=L[1]+Math.sin(a)*5.6;c3Box(px-.05,0,pz-.05,px+.05,2.6,pz+.05,'#4a3a2a');
  for(let j=1;j<6;j++){const k=j/6,x=L[0]+(px-L[0])*k,z=L[1]+(pz-L[1])*k,y=3.6+(2.6-3.6)*k-Math.sin(k*Math.PI)*.5;c3Box(x-.08,y-.08,z-.08,x+.08,y+.08,z+.08,['#f8d060','#f88060','#80c8f8','#a0f080'][(i+j)%4]);if(nt>.3)c3Glow(x,y,z,.22,['#f8d060','#f88060','#80c8f8','#a0f080'][(i+j)%4],.55*nt)}}}
function fundDogF(){const [x,z]=DOGF;c3Box(x-.5,0,z-.5,x+.5,.3,z+.5,'#9098a8','#c0c8d8');c3Box(x-.4,.25,z-.4,x+.4,.32,z+.4,'#58a8e8','#a0d8ff',.8);c3Box(x-.08,.3,z-.08,x+.08,.8,z+.08,'#9098a8');
 const b=(time*3)%1;c3Box(x-.04,.8,z-.04,x+.04,.9+b*.2,z+.04,'#a0d8ff','#ffffff',.7);c3Box(x-.3,.6,z+.45,x+.3,.75,z+.5,'#f8f0d0')}
function fundBigF(){const [x,z]=BIGF;c3Push();c3T(x,0,z);c3Cyl(14,1.45,1.45,0,.42,'#a8a8b0','#d0d0d8');c3Cyl(14,1.3,1.3,.42,.46,'#4a98d8','#90d0ff');c3Cyl(8,.26,.22,0,1.25,'#a8a8b0','#d0d0d8');c3Cyl(10,.65,.65,1.25,1.4,'#a8a8b0','#d0d0d8');c3Cyl(10,.56,.56,1.4,1.42,'#4a98d8','#90d0ff');c3Pop();
 for(let i=0;i<6;i++){const a=i/6*6.283+time*.3,k=(time*1.2+i*.17)%1,r=.3+k*.8,y=1.5+Math.sin(k*Math.PI)*.5-k*1;c3Box(x+Math.cos(a)*r-.05,Math.max(.5,y),z+Math.sin(a)*r-.05,x+Math.cos(a)*r+.05,Math.max(.5,y)+.12,z+Math.sin(a)*r+.05,'#a0d8ff','#ffffff',.7)}}
function fundBirds(){const [x,z]=BIRDS;c3Box(x-.08,0,z-.08,x+.08,3.4,z+.08,'#6a4a30');[[0,1.6,'#e05050'],[.5,2.3,'#50a0e0'],[-.4,2.8,'#f0c040'],[0,3.4,'#70c070']].forEach(([o,y,c])=>{c3Box(x+o-.3,y,z-.25,x+o+.3,y+.45,z+.25,c);c3Box(x+o-.36,y+.45,z-.3,x+o+.36,y+.55,z+.3,'#5a3a2a');c3Box(x+o-.07,y+.12,z+.25,x+o+.07,y+.26,z+.26,'#181410')});
 if(nightF(hour())<.5)for(let i=0;i<3;i++){const a=time*(.9+i*.2)+i*2.1,bx=x+Math.cos(a)*2.2,bz=z+Math.sin(a)*1.6,by=3.2+Math.sin(time*2+i)*.4;c3Box(bx-.1,by,bz-.02,bx+.1,by+.03,bz+.02,'#38303a')}}
on('drawOut',near=>{if(!S)return;const [x,z]=JAR;if(near(x,z)){c3Box(x-.3,0,z-.3,x+.3,.8,z+.3,'#7a5a3a','#a07850');c3Box(x-.22,.8,z-.22,x+.22,1.3,z+.22,'#b8d8e8','#e8f8ff',.55);
  const k=Math.min(1,FUND.filter(p=>funded(p.k)).length/FUND.length);c3Box(x-.18,.82,z-.18,x+.18,.86+k*.36,z+.18,'#e8c050','#f8e090');c3Box(x-.26,1.3,z-.26,x+.26,1.36,z+.26,'#5a4a3a');c3Box(x-.2,.4,z+.31,x+.2,.62,z+.32,'#f0e8d0')}
 if(fundUp('benches')&&near(POND[0],POND[1]))FB.forEach(([bx,bz])=>fundBench(bx,bz));
 if(fundUp('arch')){if(near(-41,2,60))fundArch(-41.2,0);if(near(41,2,60))fundArch(41.6,1)}
 if(fundUp('lights')&&near(LANTERN[0],LANTERN[1]))fundLights();
 if(fundUp('dogfount')&&near(DOGF[0],DOGF[1]))fundDogF();
 if(fundUp('fountain')&&near(BIGF[0],BIGF[1]))fundBigF();
 if(fundUp('birds')&&near(BIRDS[0],BIRDS[1]))fundBirds()});
on('world',pickM=>{COLL.push({b:[JAR[0]-.3,JAR[1]-.3,JAR[0]+.3,JAR[1]+.3]})});
/* funded things are solid once they're built */
const fundColl={};on('tick',()=>{if(!S||!S.fund)return;const add=(k,b)=>{if(fundUp(k)&&!fundColl[k]){fundColl[k]=1;b.forEach(x=>COLL.push({b:x,fund:1}))}};
 add('fountain',[[BIGF[0]-1.4,BIGF[1]-1.4,BIGF[0]+1.4,BIGF[1]+1.4]]);add('dogfount',[[DOGF[0]-.5,DOGF[1]-.5,DOGF[0]+.5,DOGF[1]+.5]]);add('birds',[[BIRDS[0]-.2,BIRDS[1]-.2,BIRDS[0]+.2,BIRDS[1]+.2]])});
on('load',()=>{for(let i=COLL.length-1;i>=0;i--)if(COLL[i].fund)COLL.splice(i,1);for(const k in fundColl)delete fundColl[k]});
const festStageP=festStage;festStage=function(t){festStageP(t);if(!funded('fireworks'))return;const L=LANTERN;for(let i=0;i<5;i++){const k=((t*.18+i*.21)%1),cx=L[0]+Math.sin(i*2.3)*7,cz=L[1]-6+Math.cos(i*1.7)*4,cy=9+i%3*2,col=['#f86080','#60c0f8','#f8e060','#a0f080','#e080f8'][i];
 if(k<.25)c3Glow(cx,2+k*4*(cy-2),cz,.18,'#f8f0c0',.9);else for(let j=0;j<10;j++){const a=j/10*6.283,r=(k-.25)*5;c3Glow(cx+Math.cos(a)*r,cy+Math.sin(a)*r-(k-.25)*2,cz,.24,col,1.1-k)}}};
const arcFestLinesP=arcFestLines;
/* ---------- THE WEEK ---------- */
const wkD=d=>d%7;/* 1 MON ... 6 SAT, 0 SUN */
const partnerNpc=()=>coop?null:(heroErin()?'WILL':'ERIN');
const WEEK={
 1:{n:'MONDAY RESET',host:()=>'MARCUS',hr:[8,13],place:'WHEREVER MARCUS IS',ping:['MARCUS',["this weeks goals: 1. hydrate 2. get a dog walking client 3. no more crypto. same as last week. this is the week tho","goals: hydrate. clients. no crypto. LOCKED IN","NEW WEEK NEW ME. goals are on the fridge. its the same 3. dont look at it"]],
  lines:[["Monday, bro. Goals. Hydrate, clients, no crypto. ...I bought a little crypto. That's a Tuesday problem.","You can pick a goal off my list if you want. I've got extras. I have the same three every week."],["You know what Mondays are? A reset. Clean slate. I'm a whole new Marcus.","...It's the same Marcus. But he's HYDRATED."],["Lola and I did a Monday walk. Four miles. I mean she did four miles. I did like two and she came back for me."]]},
 2:{n:'TACO TUESDAY',host:d=>visitDay(d)?'MAMA':'DEREK',hr:[16,21],place:d=>visitDay(d)?'YOUR PLACE':"DEREK'S VAN",ping:['DEREK',["taco tuesday. van. 5pm. I have a little stove in there. it's fine. it's up to code. there's no code for vans","tacos tonight at the van. bring a plate. I have one plate","tacos. van. you know the deal"]],
  lines:[["Tacos. I've been doing these for six years. In the van. You're the first person I've told that.","Take two. The second one's better. I don't know why. It's the same taco."],["Tuesday. Taco day. Hot sauce is on the dash. Don't touch the green one. That's for me and for emergencies."],["You know what a van's good for? Everything. Tacos. Sleeping. Leaving. Today it's tacos."]],
  mama:[["I brought a pan of tacos because if I don't bring a pan of tacos on Tuesday my roommate eats them. She eats ALL of them.","Ruby picked who sits next to her. It's Louie. It's always Louie."],["Tuesday tacos. Ruby helped. That's why some of them have sprinkles. Eat around it."]]},
 3:{n:'ERRAND DAY',host:()=>'DEREK',hr:[10,16],place:'THE LOT',ping:['DEREK',["supply run today. going to the big store. anybody need anything. I'll bring back something weird regardless","supply run. if you want something say it now. or don't and get what I pick","going out for supplies. van has gas for once"]],
  lines:[["Supply run. Got you something. It's seeds. From a gas station. I don't know what they grow. That's the fun part."],["Errands. I got tape, a hose, a pineapple, and these. Seeds. For you. Don't ask about the pineapple."],["Went to the big store. Too many people. Got seeds. Here. For Erin's garden or yours. Whatever."]],gift:['seed',2]},
 4:{n:'KARAOKE NIGHT',host:()=>'BIBI',hr:[12,19],place:'THE HANGOUT',ping:['BIBI',["Karaoke tonight. I keep the scores. The scores are official. Do not argue with the scores.","KARAOKE. 7. Leaderboard is posted. Marcus is last. Marcus is always last.","Karaoke tonight. I've been warming up since Tuesday."]],
  lines:[["I keep a leaderboard for karaoke. It's in my office. It's laminated. You're on it.","Marcus is last. Marcus is always last. He sings with his whole heart, which is the problem."],["Tonight I'm doing a ballad. I won't say which. It's going to destroy everyone."],["Karaoke is the only time this street is honest. Come tonight. Bring your voice."]]},
 5:{n:'NIGHT AT THE LOT',host:()=>'SAV',hr:[12,20],place:'THE HANGOUT',ping:['SAV',["lot tonight. after 8. I'll play something. maybe new. maybe old. you'll know","friday. lot. 8. thats the post","night at the lot. bring a chair. Derek brings his chair. Derek brings TWO chairs"]],
  lines:[["Friday, man. Lot's gonna be full after eight. I'll play something off the tape.","It's not finished. Nothing's ever finished. You just stop."],["Night at the lot. It's the best part of the week. Don't tell Bibi I said that about something that isn't her karaoke."],["Come by tonight. Bring Louie. Louie's my best listener. He tilts his head at the right parts."]]},
 6:{n:'THE BIG DAY',host:()=>'RANGER',hr:[9,17],place:'THE MEADOW',ping:['RANGER',["Day off. River and I are doing the long walk this morning. Then trees. Then nothing. Nothing is the best part.","Saturday. Long walk. Tree work after. Then a nap that River will interrupt.","Day off. Come help with the trees if you want. Or don't. The trees don't mind."]],
  lines:[["Saturday's my day off. I spend it working on trees. That's not a day off, I know. It is for me."],["River gets the long walk today. Forty minutes. She takes the corners slower. She's checking on everybody's smells."],["You know the best part of a day off? Not knowing what time it is until you get hungry."]]},
 0:{n:'SLOW SUNDAY',host:()=>partnerNpc(),hr:[8,12],place:'YOUR PLACE',ping:[null,["sunday. nothing required. pancakes at home","slow sunday. pancakes. no plans. that's the plan","its sunday. dog park at 2. pancakes now"]],
  linesE:[["Pancakes. Sunday. Sit. You're not allowed to do anything today, it's a rule. I made the rule."],["I made the ones with the burnt edges for you. You like the burnt edges. Don't lie."],["Golden hour tonight, everybody's out. Let's just sit on the porch. Like old people."]],
  linesW:[["Pancakes. I made pancakes. Some of them are shaped like Louie. Most of them are shaped like nothing."],["Sunday. No chores. I mean there are chores. But it's Sunday. They'll be there Monday."],["Golden hour tonight. Everybody's outside. Let's go sit with them."]]},
};
const wkI=()=>{const W=S.wk||(S.wk={});if(W.day!==S.day){W.day=S.day;W.host=0;W.pancake=0;W.lot=0}return W};
const wkHost=d=>{const w=WEEK[wkD(d)];return w&&w.host(d)};
CALEV.push([d=>{const w=WEEK[wkD(d)];return w&&wkHost(d)&&(wkD(d)!==4||karaokeDay(d))?w.hr:null},d=>{const w=WEEK[wkD(d)],h=wkHost(d);return w.n+': SEE '+h},d=>{const w=WEEK[wkD(d)];return typeof w.place==='function'?w.place(d):w.place}]);
CALEV.push([d=>wkD(d)===0?[17,19.5]:null,'GOLDEN HOUR','THE WHOLE STREET']);
on('day',()=>{if(!S||S.day<3||(S.fin&&S.fin.st))return;const w=WEEK[wkD(S.day)];if(!w||!w.ping)return;const who=w.ping[0]||partnerNpc();if(!who)return;const L=w.ping[1];
 later(()=>{if(!S)return;chatPost(who,L[Math.floor(S.day/7)%L.length]);S.unread=(S.unread||0)+1},7000)});
const arcWantsTalk=id=>{if(aI().today===S.day)return false;for(const k in ARCS){if(arcWho(k).includes(id)&&arcReady(k))return true}return false};
const talkToWk=talkTo;talkTo=function(id){if(S&&P&&S.day>=3&&!coopBlock()){const W=wkI(),d=S.day,w=WEEK[wkD(d)],h=hour();
  if(w&&!W.host&&wkHost(d)===id&&h>=w.hr[0]&&h<w.hr[1]&&!asleep(id,h)&&(S.met||{})[id]&&!arcWantsTalk(id)&&!(wkD(d)===4&&!karaokeDay(d))){W.host=1;hook('talk',id);
   const pool=id==='MAMA'?w.mama:wkD(d)===0?(id==='ERIN'?w.linesE:w.linesW):w.lines,L=pool[Math.floor(d/7)%pool.length];say(id,L);
   talk.then=()=>{if(!S.talked[id]){S.talked[id]=1;addHeart(id,1)}addHeart(id,1);if(w.gift){give(w.gift[0],w.gift[1]);toast('+'+w.gift[1]+' '+w.gift[0].toUpperCase()+'S')}S.stats.weekly=(S.stats.weekly||0)+1;const n=npc[id];if(n)heartFx(n.x,1.8,n.z,1);SFX.heart&&SFX.heart()};return}}
 return talkToWk(id)};
/* sunday pancakes, friday night at the lot: two small weekly scenes */
const PANC=[["Sunday. Pancakes. The house smells like butter and coffee and dog.","Louie gets the first one. That's the rule. Louie made the rule."],["Slow Sunday. Nobody has anywhere to be.","The pancakes are lopsided. Nobody says anything. Everybody has seconds."],["Pancakes again. It's a tradition now. Two Sundays makes a tradition.","Louie sits perfectly still under the table, which is how you know he's planning something."],["Sunday morning. The window's open. You can hear the whole street waking up slow.","Somebody's mower. Somebody's radio. Thornback snoring by the Lantern, which you can hear from here somehow."]];
const LOTN=[["Friday night at the lot. Somebody brought a speaker. Somebody brought too many chairs.","Sav plays one track off the tape. Everybody pretends not to be listening. Everybody's listening."],["The lot after eight. Derek's in his folding chair. Marcus is explaining something with both hands.","Bibi is keeping score of something. Nobody knows what."],["Friday. The lot. The string of the week coming loose.","For an hour, nobody checks their phone. Then Marcus does. Then everybody does. That's fine too."]];
function wkPancakes(){const st=t=>{const E=heroErin();c3Person(2.3,1.3,.63,Object.assign({},C3ERIN,{arm:.4+Math.sin(t*2)*.2}));c3Person(3.9,1.1,-1.9,Object.assign({},WILL_LOOK));c3Dog(3.1,2.1,-2.6,{sit:1,up:.6,band:DOGS[0].band});c3Box(2.8,.9,1.1,3.4,.98,1.5,'#f8e8c0','#fff4d8')},
 cam=t=>[4.6,1.9,4.6,2.8,1,1.6,46],L=PANC[Math.floor(S.day/7)%PANC.length];cut=mkCut(L.map(s=>({cap:['',s],sc:'in:home',cam,stage:st})),()=>{S.stats.pancakes=(S.stats.pancakes||0)+1})}
function wkLot(){const L=LOTN[Math.floor(S.day/7)%LOTN.length];
 aCut('HANG',[['DEREK',{look:{sit:1}}],['SAV',{dz:.3}],['ME',{dz:.5}],['MARCUS',{dz:.3}],['BIBI']],L.map(s=>['',s]),{night:1,props:(t,cx,cz)=>c3Glow(cx,1.2,cz,.8,'#f8c060',.35)},()=>{S.stats.lotnights=(S.stats.lotnights||0)+1})}
on('tick',()=>eachPl(()=>{if(!S||!P||state!=='play'||cut||modalOn()||S.day<3||(S.fin&&S.fin.st))return;const W=wkI(),h=hour(),d=S.day;
 if(wkD(d)===0&&!W.pancake&&P.scene==='in:home'&&h>=8&&h<11.5){W.pancake=1;wkPancakes();return true}
 if(wkD(d)===5&&!W.lot&&P.scene==='out'&&h>=20&&h<24&&Math.hypot(P.x-APL.HANG[0],P.z-APL.HANG[1])<9){W.lot=1;wkLot();return true}}));
/* ---------- BIRTHDAYS ---------- */
const BDAY={MARCUS:17,WILL:23,DEREK:27,SAV:37,BIBI:48,RANGER:57,MAMA:66,RUBY:74,ERIN:84};
const bdayOf=d=>Object.keys(BDAY).find(id=>BDAY[id]===d&&(id!=='WILL'&&id!=='ERIN'||id===partnerNpc())&&(id!=='MAMA'&&id!=='RUBY'||visitDay(d)));
/* Mama and Ruby only come on visit days: move their birthday to the next one */
const bdayFix=()=>{for(const id of ['MAMA','RUBY'])while(!visitDay(BDAY[id]))BDAY[id]++};bdayFix();
const pretty=id=>id[0]+id.slice(1).toLowerCase();
CALEV.push([d=>bdayOf(d)?[0,24]:null,d=>bdayOf(d)+"'S BIRTHDAY (GIFTS COUNT DOUBLE)",'EVERYWHERE']);
on('day',()=>{if(!S||(S.fin&&S.fin.st))return;const id=bdayOf(S.day);if(!id)return;later(()=>{if(!S)return;toast("IT'S "+id+"'S BIRTHDAY. GIFTS COUNT DOUBLE TODAY.");
 chatPost(id==='BIBI'?'MARCUS':'BIBI',id==='BIBI'?"its BIBIS birthday. she said not to make a thing of it. so make a thing of it":"Happy birthday to "+pretty(id)+"! As mayor I'd like to declare it officially your birthday. It already was. Now it's official.");S.unread=(S.unread||0)+1},3800)});
on('give',(id,item)=>{if(!S||bdayOf(S.day)!==id||S.gifted[id]||!ITEMS[item]||!ITEMS[item].gift)return false;const B=S.bdays||(S.bdays={});if(!B[id]){B[id]=S.day;later(()=>{addHeart(id,2);toast(pretty(id).toUpperCase()+": BEST. BIRTHDAY. EVER.")},900)}return false});
/* ---------- the record ---------- */
ACH.push(['THE STREET FUND','Fund every project in the Street Fund jar',()=>FUND.every(p=>funded(p.k)),40],['CHIP IN','Fund your first Street Fund project',()=>FUND.some(p=>funded(p.k)),10],
 ['MANY HAPPY RETURNS','Give a birthday gift to 5 neighbors',()=>Object.keys(S.bdays||{}).length>=5,30],['THE WEEK','See every day of the week through, host and all (7 different days)',()=>(S.wkDays||[]).length>=7,25]);
on('talk',id=>{if(!S||!S.wk||!S.wk.host||S.wk.day!==S.day)return;const a=S.wkDays||(S.wkDays=[]);const k=wkD(S.day);if(!a.includes(k))a.push(k)});
arcFestLines=function(){const L=arcFestLinesP();if(funded('fireworks'))L.push(['BIBI',"The fireworks the street paid for go up at nine sharp. I'm doing the countdown. I'm starting at a hundred."]);
 if(FUND.filter(p=>funded(p.k)).length>=4)L.push(['',"Under the string lights, by the fountain, everybody standing on things the street bought for itself."]);return L};
/* ---------- split screen: what comes after a cutscene goes to the player who started it ----------
   (choices, lines and doors after a scene used to land on Will's half even when Erin started it) */
const mkCutOwn=mkCut;mkCut=function(shots,done){const o=typeof act==='number'?act:0;
 const d=done&&function(){if(PLAYERS&&PLAYERS[o]&&o!==act){const a0=act;swapTo(o);try{return done.apply(this,arguments)}finally{swapTo(a0)}}return done.apply(this,arguments)};
 return mkCutOwn(shots,d)};
