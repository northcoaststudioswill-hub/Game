/* =====================================================================
   RANGER'S TRAIL.
   Ranger wants a real trail through the meadow. Help him: mark four stakes,
   clear three brush patches, pick the scenic spot for the bench. Then
   the opening-day ribbon (Mayor Bibi, scissors, Louie runs it first).
   After that the trail is a place to go: hike with Ranger, with your
   partner (Will's or Erin's version of the walk), or alone.
   ===================================================================== */
const TRW=[[26.6,-5.3],[29.4,-5.1],[32.2,-6.6],[35.4,-8.2],[37.6,-11.2],[40,-10.2]];
const TH=TRW[0];
const TRBR=[[28,-5.2],[30.8,-5.8],[36.5,-9.7]];
const TRB=[{x:40.4,z:-8.4,n:'WHERE IT ENDS',t:"The whole meadow, laid out flat. The sprout patch, the picnic spot, a tiny Ranger waving."},{x:33.4,z:-4.9,n:'THE LOW HILL',t:"From here the street looks like a toy set. The Lantern's glow is a little yellow dot."},{x:36.6,z:-12.4,n:'BY THE PICNIC',t:"Shade, a view of the patch, and a flat spot for a thermos. Ranger's practical pick."}];
const rtI=()=>S.rt||(S.rt={st:0,stk:[0,0,0,0],br:[0,0,0],bench:-1,rib:0,hikes:0,ribDay:0});
const rtP=()=>heroErin()?'ERIN':'WILL';
on('world',pickM=>{});
on('drawOut',near=>{if(!S||!S.rt||!near(33,-8))return;const R2=S.rt;
 if(R2.st>=1){R2.stk.forEach((v,i)=>{if(!v)return;const [x,z]=TRW[i+1];c3Box(x-.025,0,z-.025,x+.025,.9,z+.025,'#8a5a38');c3Box(x,.7,z-.02,x+.3,.88,z+.02,'#e03030','#ff6060')})}
 if(R2.st>=1&&R2.st<4)R2.stk.forEach((v,i)=>{if(v)return;const [x,z]=TRW[i+1];c3Box(x-.03,0,z-.03,x+.03,.7,z+.03,'#d8c8a0');c3Box(x-.15,.65,z-.01,x+.15,.7,z+.01,'#f8f0a0')});
 if(R2.st===2||R2.st===1&&R2.stk.every(v=>v))TRBR.forEach((b,i)=>{if(R2.br[i])return;const [x,z]=b;for(let q=0;q<6;q++){c3Push();c3T(x+Math.cos(q*1.1)*.4,0,z+Math.sin(q*1.1)*.4);c3Ball(.25,.28,.25,'#6a5a2a','#8a7a3a',5,3);c3Pop()}});
 if(R2.st>=3&&R2.bench<0)TRB.forEach(b=>{c3Box(b.x-.02,0,b.z-.02,b.x+.02,1.3,b.z+.02,'#8a5a38');c3Box(b.x,1.0,b.z-.02,b.x+.4,1.3,b.z+.02,'#f8c020')});
 if(R2.st>=4&&R2.bench>=0){const b=TRB[R2.bench];c3Box(b.x-.5,.25,b.z-.2,b.x+.5,.32,b.z+.2,'#a8683a','#c88848');c3Box(b.x-.5,0,b.z-.15,b.x-.4,.25,b.z+.15,'#6a4428');c3Box(b.x+.4,0,b.z-.15,b.x+.5,.25,b.z+.15,'#6a4428');c3Box(b.x-.5,.32,b.z-.22,b.x+.5,.62,b.z-.18,'#a8683a','#c88848')}
 if(R2.st>=4){c3Box(TH[0]-.05,0,TH[1]-.05,TH[0]+.05,1.3,TH[1]+.05,'#8a5a38');c3Box(TH[0]-.55,.9,TH[1]-.06,TH[0]+.55,1.4,TH[1]+.06,'#58a048','#88d070');c3Box(TH[0]-.45,1.1,TH[1]-.08,TH[0]+.45,1.14,TH[1]-.06,'#fff8d8');c3Box(TH[0]-.3,1.2,TH[1]-.08,TH[0]+.3,1.24,TH[1]-.06,'#fff8d8')}
 if(R2.st>=5){for(let i=0;i<TRW.length-1;i++){const [a,b]=[TRW[i],TRW[i+1]];for(let u=0;u<1;u+=.18){c3Box(a[0]+(b[0]-a[0])*u-.2,.0,a[1]+(b[1]-a[1])*u-.2,a[0]+(b[0]-a[0])*u+.2,.015,a[1]+(b[1]-a[1])*u+.2,'#b8986a','#d8b888',0)}}}});
on('objsOut',out=>{if(!S||!S.rt)return;const R2=S.rt;
 if(R2.st===1)R2.stk.forEach((v,i)=>{if(!v){const [x,z]=TRW[i+1];out.push({k:'rtstake',x,z,r:1,i,label:'MARK THE TRAIL (STAKE '+(i+1)+' / 4)'})}});
 if(R2.st===2)TRBR.forEach((b,i)=>{if(!R2.br[i])out.push({k:'rtbrush',x:b[0],z:b[1],r:1,i,label:'CLEAR THE BRUSH'})});
 if(R2.st===3&&R2.bench<0)TRB.forEach((b,i)=>out.push({k:'rtspot',x:b.x+.2,z:b.z,r:1,i,label:'BENCH SPOT: '+b.n}));
 if(R2.st>=4)out.push({k:'rttrail',x:TH[0],z:TH[1]+.6,r:1.3,label:'RANGER\'S TRAIL'});
 if(R2.st>=4&&R2.bench>=0){const b=TRB[R2.bench];out.push({k:'rtbench',x:b.x,z:b.z+.5,r:1,label:'THE BENCH'})}});
/* ---- chapter work ---- */
function rtWork(msg,m){S.min+=m||10;toast(msg)}
on('use',o=>{const R2=S.rt;
 if(o.k==='rtstake'){R2.stk[o.i]=1;SFX.pluck();rtWork('STAKE '+(o.i+1)+' IS IN. ('+R2.stk.filter(v=>v).length+' / 4)',10);if(R2.stk.every(v=>v)){R2.st=2;later(()=>toast('ALL FOUR STAKES SET. NOW THE BRUSH. (RANGER WILL BE PLEASED.)'),900);rtMsg()}return true}
 if(o.k==='rtbrush'){R2.br[o.i]=1;SFX.pluck();const r=pick(['berry','seed','berry']);give(r);S.stats.rtBrush=(S.stats.rtBrush||0)+1;rtWork('BRUSH CLEARED. YOU FOUND SOMETHING IN IT. ('+R2.br.filter(v=>v).length+' / 3)',15);if(R2.br.every(v=>v)){R2.st=3;later(()=>toast('THE PATH IS CLEAR. NOW PICK THE SCENIC SPOT FOR THE BENCH.'),900)}return true}
 if(o.k==='rtspot'){const b=TRB[o.i];choose(b.n,[{l:'BUILD THE BENCH HERE',r:'FINAL',f:()=>{R2.bench=o.i;R2.st=4;R2.ribDay=S.day+1;SFX.ok();rtWork('THE BENCH IS UP. TELL RANGER! OPENING DAY IS TOMORROW AT NOON.',30)}},{l:'LOOK AROUND FIRST',f:()=>say(null,b.t)}]);return true}
 if(o.k==='rtbench'){const b=TRB[R2.bench];say(null,[b.t,"You sit. The bench holds. A tiny plaque reads: DONATED BY SOMEONE WHO KNOWS WHAT HE'S DOING."]);return true}
 if(o.k==='rttrail'){trailMenu();return true}return false});
function rtMsg(){}
/* ---- Ranger's talk ---- */
const rtLines={1:["First thing. Four stakes. I want a real trail through the meadow, not a path, a TRAIL. Spots are marked with a little sign. Go set them. I'll be right here. Supervising. Like Marcus.","Red flag on a stake. That's all it is. Place it and walk on."],
 2:["Good stakes. Straight enough to be proud of. Now there's brush on the line. Three patches. You'll find stuff in it, bonus.","Hands, mostly. And patience. I have patience. I don't have a brush hog."],
 3:["Clear line. Now the best part. A bench. Three flagged spots out there. Pick where the view is best. There's no wrong answer. There IS a best answer. Pick it. I'll know."],
 4:["Bench is up. Opening day's at noon. I told the Mayor. The Mayor said 'will there be a podium.' I said 'there'll be a trail.' I think he's coming."]};
const talkTo22=talkTo;talkTo=function(id){
 if(id==='RANGER'&&(S.met||{}).RANGER&&!asleep(id,hour())){const R2=rtI();
  if(R2.st===0&&S.day>=5&&!R2.asked){R2.asked=1;hook('talk',id);say('RANGER',["Got a minute? ...Not a work thing. A weekend thing.","I want to make a trail. Out in the meadow. A proper one with stakes and a bench. I've got the lumber. I need hands.",S.hearts.RANGER>=3?"You're one of the people I'd trust with the stakes.":"Don't tell the Mayor. He'll want a plaque."]);
   talk.then=()=>choose('HELP RANGER WITH THE TRAIL?',[{l:"I'M IN",f:()=>{R2.st=1;SFX.heart();addHeart('RANGER',1);toast('RANGER\'S TRAIL STARTED. FOUR STAKES IN THE MEADOW.')}},{l:'LATER',f:()=>{R2.asked=0;say('RANGER',"No rush. The meadow's been there for years. It can wait a day.")}}]);return}
  if(R2.st>=1&&R2.st<4&&!S.talked['rt'+R2.st]){S.talked['rt'+R2.st]=1;hook('talk',id);say('RANGER',rtLines[R2.st]);return}
  if(R2.st>=4&&R2.rib===0&&!S.talked.rtRib){S.talked.rtRib=1;hook('talk',id);say('RANGER',S.day>=R2.ribDay?"It's opening day. Come to the trailhead at noon. Walk on, don't look nervous.":rtLines[4][0]);return}}
 talkTo22(id)};
/* ---- the ribbon ---- */
const RIB=[['RANGER',-1.3,0],['BIBI',0,-.3],['MARCUS',1.6,.6],['SAV',2.6,-.2],['MAMA',-2.6,.5],['RUBY',-1.8,1.2],['ERIN',2.4,1.1],['WILL',.6,1.3]];
const ribAng=Math.atan2(TRW[1][0]-TH[0],TRW[1][1]-TH[1]);
function ribbon(){const R2=S.rt;R2.rib=1;const [tx,tz]=TH;
 const cam=w=>{const e=RIB.find(c=>c[0]===w);return e?t=>[tx+e[1]*.5-1.6,1.2,tz-2.4-t*.04,tx+e[1]*.7,1,tz+e[2],46]:t=>[tx-4,2.2-t*.05,tz-5.5,tx+.3,.9,tz+.4,54]};
 const stage=o=>t=>{c3Box(tx-.04,0,tz-.04,tx+.04,1.4,tz+.04,'#8a5a38');c3Box(tx+2.6-.04,0,tz-.04,tx+2.6+.04,1.4,tz+.04,'#8a5a38');
  if(!o.cut){c3Box(tx,.95,tz-.015,tx+2.6,1.02,tz+.015,'#e83030','#ff6060');c3Box(tx+1.1,.82,tz-.016,tx+1.5,.95,tz+.016,'#e83030')}else{c3Box(tx,.6,tz-.015,tx+1.2,.66,tz+.015,'#e83030');c3Box(tx+1.4,.5,tz-.015,tx+2.6,.56,tz+.015,'#e83030')}
  for(const [id,dx,dz] of RIB){c3Person(tx+1.3+dx,tz+dz+.7,Math.PI,Object.assign({},lookOf(id),{arm:id===o.who?.5+Math.abs(Math.sin(t*4))*.5:o.cheer?Math.abs(Math.sin(t*3+dx))*1.2:0}))}
  c3Dog(tx+.4+(o.run?Math.min(t*3.5,9):0)*Math.cos(0.4),tz-.8+(o.run?Math.min(t*3.5,9):0)*Math.sin(-.5)*-1,.6,{band:DOGS[0].band,eyes:'happy'});};
 const sh=(w,s,o)=>({cap:[w,s],sc:'out',env:'gold',cam:cam(w),stage:stage(Object.assign({who:w},o||{}))});
 const hp=heroErin();
 cut=mkCut([{cap:['',"The trailhead. A new sign, a new bench out in the grass, and a ribbon strung between two posts. Everybody who owns a hat is wearing it."],sc:'out',env:'gold',cam:cam(''),stage:stage({}),nameCard:{n:"RANGER'S TRAIL",sub:'OPENING DAY. NOON. NO PODIUM.'}},
  sh('BIBI',"Citizens. Neighbors. Fellow hikers. We are gathered to... open a path. Which was, I'm told, always here. Today we make it official."),
  sh('RANGER',"I just want people to walk on it. That's the whole speech. ...Mr. Mayor, the scissors."),
  sh('BIBI',"Under the authority of the office of... me... I declare this trail—"),
  sh('RANGER',"Cut it, Bibi."),
  sh('BIBI',"—open. Snip.",{cut:1,cheer:1}),
  sh(hp?'ERIN':'WILL',hp?"I helped with the brush. I didn't expect to get emotional about brush.":"I knocked in four stakes. They're the best four stakes I've ever done."),
  sh(hp?'WILL':'ERIN',hp?"Don't say it, Erin. You're proud. You're allowed to be proud of brush.":"I'll be proud of this for a while. And then I'll want to hike it every weekend."),
  sh('MARCUS',"That's a TRAIL, bro. I'm gonna run it. At speed. With a dog. Wait. A DOG GOT THERE FIRST.",{run:1,cheer:1}),
  {cap:['RANGER',"Louie. Louie, that was fast. That's a hero's first lap. Scout, you're next. ...Scout. Next. ...Scout, I said next."],sc:'out',env:'gold',cam:t=>[tx+5,1.5,tz-3,tx+3.5,.7,tz-1,46],stage:stage({who:'RANGER',cut:1,cheer:1,run:1})}],
  ()=>{R2.st=5;S.shek+=40;give('pack');addHeart('RANGER',2);addHeart('MARCUS',1);addHeart('SAV',1);addHeart('MAMA',1);addHeart('BIBI',1);addHeart('ERIN',1);S.stats.trailOpen=1;toast("THE TRAIL IS OPEN. +₪40, A CARD PACK. HIKE IT FROM THE TRAILHEAD SIGN.");
   (S.postcards||(S.postcards=[])).push({k:'trail',n:"RANGER'S TRAIL",t:'Opened. The ribbon is in a drawer somewhere.',d:S.day})})}
/* ---- trail menu and hikes ---- */
function trailMenu(){const R2=S.rt;
 if(R2.rib===0&&S.day>=R2.ribDay&&hour()>=11.5){ribbon();return}
 if(R2.rib===0){say(null,S.day<R2.ribDay?'The ribbon is up. Opening day is tomorrow at noon. Ranger has already rehearsed his not-a-speech.':'Opening day starts at noon. Ranger is pacing.');return}
 const O=[{l:'HIKE ALONE',r:'1.5 HOURS',f:()=>hike('alone')}];
 const heroName=heroErin()?'ERIN':'WILL',other=coop?'EACH OTHER':(heroErin()?'WILL':'ERIN');
 O.push({l:coop?'HIKE TOGETHER (YOU TWO)':'HIKE WITH '+other,r:'1.5 HOURS',f:()=>hike('partner')});
 O.push({l:'HIKE WITH RANGER',r:(S.hearts.RANGER||0)>=2?'1.5 HOURS':'NEEDS 2 HEARTS',off:(S.hearts.RANGER||0)<2,f:()=>hike('ranger')});
 O.push({l:'SIT ON THE BENCH',f:()=>say(null,pick(["You sit. The meadow does its thing. A bird does a small bird thing.","Ten quiet minutes. Somebody walked past and nodded at the bench. Seems it has fans.","The bench is solid. You're a little proud."]))});
 choose("RANGER'S TRAIL",O)}
const HK={
 alone:{WILL:[[['','The trail goes a long way for a trail Ranger built in a month. You walk until the street is a toy.'],['WILL',"Out here nobody's trying to be funny at me. I can hear the grass. That's... fine. Actually great."],['',"At the bench, you find a coin under it. Maybe from a nervous hiker. Maybe from Ranger's plan."]],
  [['','Louie runs ahead and waits at every stake. Like a very small ranger.'],['WILL',"Good boy. You're better at this than me. We should do this on a day I'm sad. It'd help."]]],
  ERIN:[[['','You walk slowly on purpose. The trail is built for it.'],['ERIN',"It's the first time all week I haven't opened my laptop. I counted the stakes. There are four. That's the right number."],['','You write a few lines in your phone notes. A line about the bench. Another about the light.']],
  [['ERIN',"Marcus is going to run this. Sav will meditate here. Mama will bring snacks. It's like the trail was designed for them, by someone who watched."],['','Louie sniffs every flag, then sits on a stake base. Nobody told him that\'s not what it\'s for.']]]},
 partner:{WILL:[[['WILL',"Wait up. You walk so slow."],['ERIN',"You walk so fast. We balance. Look. There's a bird."],['WILL',"I'd have missed that. I'd have missed all of it."]],
  [['ERIN',"You haven't said anything in a while. That's usually when you're thinking about something good."],['WILL',"I'm thinking this is the best day I've had in a long time. And I'm not saying it again."]],
  [['WILL',"I'm gonna say something dumb. I think this trail was built so we could do this."],['ERIN',"That's not dumb. Keep going. Louie's ahead of us."]]],
  ERIN:[[['ERIN',"Your pace is a lot. But I'll keep up. For the record."],['WILL',"Look at that bird. I'm pointing at the bird. I want credit."],['ERIN',"You get credit. Next time I'll point at a different bird."]],
  [['ERIN',"Do you ever notice how a walk with someone is a different kind of talking?"],['WILL',"Yeah. You don't have to look at each other. It just comes out."]],
  [['WILL',"You ever think about how this is the best part of the street? The part nobody built until now."],['ERIN',"I think about it constantly. That's why I come out here. And why I'm glad you came."]]]},
 ranger:{WILL:[[['RANGER',"Walk where I walk. That root isn't a root. It's an opinion."],['WILL',"Got it. Root with opinion."],['RANGER',"That's the spirit. You'd make an average ranger."]],
  [['RANGER',"People ask why I like the trail. It's honest. Takes you from here to there. No notes. No comments. Just there."],['WILL',"I think I need that."],['RANGER',"I know. That's why I asked you."]]],
  ERIN:[[['RANGER',"You walk like someone who writes things down."],['ERIN',"I do. I wrote down the bench. And the wind."],['RANGER',"Put that in. 'Wind: present. Ranger: also present.'"]],
  [['RANGER',"You and your mom ought to bring Mom out here. Saturday. Thermos. Books."],['ERIN',"She'd love it. She'd also correct your trail map. Lovingly."],['RANGER',"I look forward to the notes."]]]}};
const FINDS=[['A feather.','seed'],['A smooth rock shaped like a sprout.','berry'],['A forgotten sandwich. (Gone before you notice. Louie.)',null],['A coin under the bench.','shek'],['A paw print that is not Louie\'s. Not Scout\'s.',null],['A tiny wildflower on the trail, trying its best.','seed']];
function hike(kind){const R2=S.rt;if(S.talked.rtHike){say(null,'You already hiked today. The trail will keep.');return}
 S.talked.rtHike=1;R2.hikes=(R2.hikes||0)+1;S.stats.hikes=(S.stats.hikes||0)+1;
 const me=rtP(),pool=kind==='partner'&&coop?HK.partner.WILL.concat(HK.partner.ERIN):HK[kind][me],S1=bagPick('hk'+kind+me,pool);
 const [sx,sz]=TRW[0],trailAt=u=>{const k=Math.min(TRW.length-2,Math.floor(u*(TRW.length-1))),f=u*(TRW.length-1)-k;return[TRW[k][0]+(TRW[k+1][0]-TRW[k][0])*f,TRW[k][1]+(TRW[k+1][1]-TRW[k][1])*f]};
 const stage=(u,pa)=>t=>{const [x,z]=trailAt(u);c3Person(x,z,2,Object.assign({},lookOf(me),{arm:Math.sin(t*5)*.3}));
  if(pa==='partner')c3Person(x+.7,z-.3,2,Object.assign({},lookOf(coop?(me==='WILL'?'ERIN':'WILL'):(me==='WILL'?'ERIN':'WILL')),{arm:Math.sin(t*5+2)*.3}));
  if(pa==='ranger'){c3Person(x+.7,z-.3,2,Object.assign({},LOOK.RANGER,{arm:Math.sin(t*5+2)*.3}));c3Dog(x+1.4,z-.6,2,{band:'#4a9a40'})}
  c3Dog(x-.5+Math.sin(t*3)*.3,z+.6,2,{band:DOGS[0].band,eyes:'happy'})};
 const n=S1.length,shots=S1.map(([w,s],i)=>{const u=.12+.76*i/Math.max(1,n-1),[x,z]=trailAt(u);return{cap:[w,s],sc:'out',env:'gold',cam:t=>[x+.2+t*.05,1.25,z+4.6,x+.35,.95,z-.1,42],stage:stage(u,kind)}});
 cut=mkCut(shots,()=>{S.min+=90;SFX.heart();const f=pick(FINDS);let m='';if(f[1]==='shek'){const c=RI(5,15);S.shek+=c;m=f[0]+' ₪'+c+'.'}else if(f[1]){give(f[1]);m=f[0]+' IT WENT IN YOUR BAG.'}else m=f[0];
  if(kind==='partner'){addHeart(coop?'ERIN':(me==='WILL'?'ERIN':'WILL'),1);if(coop)addHeart('WILL',1)}else if(kind==='ranger')addHeart('RANGER',1);else addHeart(me==='ERIN'?'ERIN':'WILL',1);
  toast(m+'  HIKES: '+R2.hikes)})}
ACH.push(["TRAIL BOSS",'Finish building Ranger\'s Trail',()=>!!S.stats.trailOpen,25],['BRUSH WITH GREATNESS','Clear all three patches',()=>(S.stats.rtBrush||0)>=3,10],['TRAIL REGULAR','Hike 5 times',()=>(S.stats.hikes||0)>=5,25]);
Object.assign(NEWS_T,{trailOpen:["A NEW TRAIL OPENS IN THE MEADOW","The ribbon was cut. A dog went first. Hikers are advised that the meadow now has, in the words of the Ranger, 'a spine.'"],hikes:['HIKERS SPOTTED','A bench with a view, a trail with a spine, and a Mayor who wants a plaque. Locals say yes to all three.'],rtBrush:['BRUSH CLEARED. BRUSH ANGRY.','Three brush patches were cleared on the meadow line. The brush declined to comment.']});
