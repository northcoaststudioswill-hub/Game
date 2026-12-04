/* =====================================================================
   DAY 100: THE LANTERN FESTIVAL, AND WHAT COMES AFTER.
   The street builds toward day 100. That evening the whole street comes
   out to the Lantern. Then you choose:
   - SEE IT TO THE END: epilogues for everyone, credits, and a detailed
     sheet of everything you did, saved for good (YOUR STREETS on the
     title screen). The save is sealed at the ending.
   - GO TO BED: Day 101. "7:01." "...Again, then." The front flower bed
     bites, the slop comes up the hatch, and you go down. You wake in
     David's Hour Garden. He offers a deal: stay on the street, forever,
     on account, and another you, in another timeline, does THE SEEP.
     Take it and the street goes on (endless). Refuse and you go back up
     to do it properly: the story continues in THE SEEP.
   Also: quiet tracking for the sheet (real time, money earned, distance,
   the day each achievement happened), a countdown, and five days of
   things that are slightly wrong before day 101.
   ===================================================================== */
const FDAY=100,LKEY='hearthside3d.streets.v1';
/* ---------- tracking ---------- */
let trkX=null,trkZ=null,trkS=null,trkSc=null;
on('tick',dt=>{if(!S||!P||state!=='play')return;const st=S.stats;st.playSec=(st.playSec||0)+(dt||1/60);
 if(trkS!==null&&S.shek>trkS)st.earned=(st.earned||0)+(S.shek-trkS);trkS=S.shek;
 if(trkX!==null&&P.scene===trkSc){const d=Math.hypot(P.x-trkX,P.z-trkZ);if(d<1)st.dist=(st.dist||0)+d}trkX=P.x;trkZ=P.z;trkSc=P.scene;
 if(S.ach){const D=S.achDay||(S.achDay={});for(const k in S.ach)if(!D[k])D[k]=S.day}});
on('load',()=>{trkX=trkZ=trkS=null});
/* no surprise scenes while the finale plays out */
const finHold=()=>!!(S&&S.fin&&!S.fin.done);
on('tick',()=>{for(const m of META)if(!m._fh){const f=m.test;m.test=()=>!finHold()&&f();m._fh=1}});
/* ---------- countdown + the calendar ---------- */
CALEV.push([d=>d===FDAY&&!(S.fin&&S.fin.done)?[19,23]:null,"THE LANTERN FESTIVAL","THE PLAZA"]);BIG.add("THE LANTERN FESTIVAL");
const FCOUNT={[FDAY-30]:["BIBI","Thirty days until the Lantern Festival. Day 100. I have a clipboard about it. Several."],[FDAY-10]:["MARCUS","bro. 10 days till lantern fest. day 100. i'm making shirts. dont ask how many"],[FDAY-3]:["ERIN","three days till the festival!! I already know what I'm wearing. you don't. that's fine. I'll tell you"],[FDAY-1]:["RANGER","Festival tomorrow night. Even River's excited. He doesn't know why. He just knows."]};
on('day',()=>{if(!S||S.fin&&S.fin.done)return;const c=FCOUNT[S.day];if(c)later(()=>{chatPost(c[0],c[1]);S.unread=(S.unread||0)+1},1800);
 if(S.day>=FDAY-5&&S.day<FDAY&&!(S.deal))later(()=>{const L=["SOMEWHERE ON THE STREET, A CLOCK TICKS. NOBODY ON THE STREET OWNS A CLOCK THAT TICKS.","THORNBACK IS AWAKE AT DAWN. HE NEVER IS. HE IS LOOKING AT THE GROUND.","THE POND IS STILL THIS MORNING. TOO STILL. LIKE IT'S LISTENING.","RANGER IS STANDING IN HIS YARD, LOOKING AT THE FRONT BEDS. HE DOESN'T SAY WHY.","FOR ONE SECOND THE LANTERN FLICKERS. 7:01. THEN IT'S FINE."];toast(L[(S.day-(FDAY-5))%L.length])},2600)});
/* ---------- the festival ---------- */
on('tick',()=>{if(!S||S.day!==FDAY||hour()<19||hour()>=25.5||S.fin||cut||modalOn()||state!=='play')return;S.fin={st:1};festival()});
const hrt=id=>(S.hearts||{})[id]||0,partner=()=>heroErin()?'WILL':'ERIN';
function festStage(t){const L=LANTERN;TITLE_CREW(t);for(let i=0;i<18;i++){const k=((t*.06+i*.37)%1),a=i*2.4;c3Glow(L[0]+Math.cos(a)*(2+k*6),1.5+k*9,L[1]+Math.sin(a)*(2+k*6),.22,['#f8c060','#f89040','#f8e090'][i%3],.85*(1-k*.5))}}
function festival(){const L=LANTERN,cam=t=>[L[0]+Math.sin(t*.08)*9,2.6+t*.04,L[1]+12-t*.1,L[0],2.2+t*.06,L[1],54],sh=(w,c)=>({cap:[w,c],sc:'out',night:1,cam,stage:festStage});
 const lines=[['',"Day 100. Somebody counted. It was Bibi. The whole street comes out to the Lantern."]];
 const fp=S.fp||{};lines.push(['MARCUS',(fp.jobs||0)>=3?"Flow Pros is a real business now. It has a logo. The logo is a toilet. I'm so proud.":"Bro. A hundred days. I've had nine businesses. You were there for at least four of them."]);
 lines.push(['RANGER',(S.rt&&S.rt.rib)?"The trail's open, the trees stay put, and River's wearing a bow. Somebody put a bow on him. I'm not saying who.":"A hundred days. When I got here I counted the stars every night to make sure they stayed. They stayed. So did we."]);
 if((S.fish||{}).got&&S.fish.got.prof)lines.push(['RANGER',"Heard The Professor came to the festival too. Swam right up to the bank. Paying his respects."]);
 lines.push(['MAMA',(S.talked||{}).rubyCar||(S.fish&&S.fish.got&&S.fish.got.car)?"Ruby told everyone about the car in the pond. Everyone. Twice. Thank you, baby.":"Look at this street. A hundred days and nobody's moved away. That's how you know."]);
 lines.push(['SAV',"Hydrated, all of you? Good. Happy hundred. I'm proud of this block. Don't make it weird."]);
 const mv=typeof mayorNow==='function'?mayorNow():'bibi';lines.push(['',mv==='louie'?"Mayor Louie gives a speech. It is one bark. It is the best speech anyone has ever given.":mv==='bibi'?"Mayor Bibi gives a speech. It goes long. Nobody minds, because of the lanterns.":"The mayor gives a speech. Everyone claps at the parts about the dogs."]);
 if(typeof arcFestLines==='function'){const AL=arcFestLines();for(let i=AL.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[AL[i],AL[j]]=[AL[j],AL[i]]}AL.slice(0,3).forEach(l=>lines.push(l))}
 lines.push(['',"Everyone gets a paper lantern. Everyone lets go at once. The sky fills up, gold, slow, all the way to the hills."]);
 const p=partner(),h=hrt(p);lines.push([p,h>=8?(p==='ERIN'?"A hundred days of you. I'd do a hundred more. I'd do all of them.":"A hundred days. Best ones I've had. You know that, right?"):"It's nice, isn't it. All of it. Us. I'm glad we're here."]);
 cut=mkCut(lines.map(([w,c])=>sh(w,c)),()=>{S.fin.st=2;(()=>choose('THE END OF DAY 100',[{l:'SEE IT TO THE END',r:'CREDITS',f:()=>ending('end')},{l:'GO HOME TO BED',r:'DAY 101',f:day101}]))()})}
/* ---------- epilogues + credits ---------- */
const EPI={ERIN:["Erin hits level "+0+" of Sprout Pop. She tells nobody. She tells everybody.","Erin plants the front bed again in spring. It comes up exactly how she pictured it.","Erin and Louie take the long way home every night now. On purpose."],
 WILL:["Will keeps his Will-OS running. It crashes less. It still crashes.","Will learns to make Erin's good pasta. Erin pretends it's not as good. It's exactly as good.","Will still gets called a J. He has made his peace with it."],
 MARCUS:["Marcus's van finally gets a second coat of paint. It says FLOW PROS on one side and nothing on the other. He ran out.","Marcus starts a podcast. It has three listeners. One of them is Louie.","The dogs all sleep on Marcus. All six. Every night. He's never been happier."],
 DEREK:["Derek fixes the van's radio. It only gets one station. He says that's the right one.","Derek finds his other boot. It was in the pond. Somebody left it on a rock for him.","Derek naps in the van every afternoon, and nobody ever asks him to do anything else. He earned it."],
 RANGER:["Ranger keeps the trail. River keeps Ranger. The trees stay put.","Ranger names the green star after somebody. He never says who.","Every evening, Ranger walks River around the block. Every evening, somebody walks with them."],
 SAV:["Sav's beat tape gets played at the lot every Friday. People dance. Sav hydrates.","Sav never does smoke. He's there for every sesh anyway. Holding the water.","Sav's lavender takes over the garden. Nobody complains. It smells like a good day."],
 MAMA:["Mama comes every other Sunday, and every time, she brings too much food. On purpose.","Mama has a key now. She uses it to drop off soup."],
 RUBY:["Ruby keeps her toy car in a little box. She tells it about her day.","Ruby learns to say Louie's full name. She says it constantly."],
 THORNBACK:["Thornback sleeps through the whole winter, warm, next to the Lantern. He snores. It's nice.","Thornback opens one eye when you walk by. It means hello."]};
function epiLine(id){const ae=typeof arcEpi==='function'&&arcEpi(id);if(ae)return ae;const L=EPI[id];if(!L)return '';let s=L[(S.day+id.length)%L.length];if(id==='ERIN')s=s.replace(' 0 ',' '+(((S.eg||{}).swap||{}).lv||12)+' ');return s}
function ending(kind){S.fin=S.fin||{};S.fin.done=kind;const ppl=['ERIN','WILL','MARCUS','DEREK','RANGER','SAV','MAMA','RUBY','THORNBACK'].filter(id=>id!==(heroErin()?'ERIN':'WILL')&&(id==='THORNBACK'||id==='ERIN'||id==='WILL'||(S.met||{})[id]||hrt(id)>3));
 const L=LANTERN,cam=t=>[L[0]+Math.sin(t*.05)*11,3.4,L[1]+13,L[0],3,L[1],56],shots=[];
 ppl.forEach(id=>shots.push({cap:[id==='THORNBACK'?'':'',epiLine(id)],sc:'out',env:'dawn',cam,stage:festStage}));
 const CR=["SEE ONE, SEND ONE","A NORTH COAST STUDIOS GAME","WILL AND ERIN AND LOUIE","MARCUS. DEREK. RANGER AND RIVER. SAV. MAMA AND RUBY. MAYOR BIBI. OLD THORNBACK.","PRINCE, BISCUIT, NOVA, CHEECH, PEANUT, DIESEL","THANK YOU FOR LIVING HERE."];
 CR.forEach(c=>shots.push({cap:['',c],sc:'set',cam:t=>[0,1.5,6,0,1.2,0,50],stage:t=>{c3EN.sky=[c3C('#101018'),c3C('#201830')];for(let i=0;i<12;i++){const k=((t*.1+i*.31)%1);c3Glow(-4+i*.7,k*5-1,-2,.12,'#f8c060',.8*(1-k))}}}));
 cut=mkCut(shots,()=>{const sh=buildSheet(kind);keepSheet(sh);openSheet(sh,()=>{if(kind==='deal')return;S.ended=kind;save();toTitle()})})}
function toTitle(){if(devW){menu=null;return}try{if(coop&&typeof endCoop==='function')endCoop()}catch(e){}menu=null;cut=null;talk=null;state='title';S=null;anyPressed=true;titleSel=0}
/* ---------- Day 101 ---------- */
const CLK=[4.4,-2.7],BED=[-.4,-4.1],HATCH=[4.4,-1.9];
function tallClock(x,z,t,run){c3Push();c3T(x,0,z);c3Box(-.32,0,-.22,.32,2.3,.22,'#4a2a18','#7a4a28');c3Box(-.38,2.3,-.26,.38,2.45,.26,'#3a2010','#5a3018');c3Box(-.24,1.55,.22,.24,2.05,.26,'#f0e8d0','#fff8e8');
 const a=run?-t*2:0;c3Push();c3T(0,1.8,.27);c3Box(-.015,0,0,.015,.17,.02,'#181010');c3Pop();c3Push();c3T(0,1.8,.27);c3Box(0,-.015,0,.12,.015,.02,'#181010');c3Pop();
 c3Box(-.04,.5+Math.sin(run?t*3:0)*.0,.2,.04,1.3,.24,'#c8a040','#f0d060');c3Box(-.12,.45,.2,.12,.6,.25,'#c8a040','#f0d060');c3Pop()}
function biteBed(x,z,t,o){o=o||{};c3Push();c3T(x,0,z);c3Box(-1.2,0,-.5,1.2,.3,.5,'#5a3818','#7a5028');for(let i=0;i<3;i++){const bx=-.8+i*.8,up=o.up===undefined?1:o.up,sn=Math.abs(Math.sin(t*5+i*1.7)),hh=.4+up*(.8+Math.sin(t*2+i)*.15);
 c3Box(bx-.06,.3,-.06,bx+.06,.3+hh,.06,'#2c7a30','#48a048');c3Push();c3T(bx,.3+hh,0);c3Ball(.3,.26,.3,['#e83878','#f8a020','#a060f0'][i],'#ffffff',7,4);c3Box(-.2,-.06-sn*.08,.2,.2,.02,.32,'#300818');for(let k=0;k<4;k++){c3Box(-.16+k*.09,0,.27,-.11+k*.09,.07,.31,'#ffffff')}c3Pop()}c3Pop()}
function slopBlob(x,z,t,s,c){s=s||1;const w=1+Math.sin(t*4+x)*.08;c3Push();c3T(x,0,z);c3Ball(.5*s*w,.42*s/w,.5*s*w,c||'#7030a0','#40e8a8',7,4);c3Box(-.16*s,.42*s,.38*s,-.06*s,.54*s,.44*s,'#f8f8a0');c3Box(.06*s,.42*s,.38*s,.16*s,.54*s,.44*s,'#f8f8a0');c3Pop()}
function helpHand(x,z,t){c3Push();c3T(x,0,z);c3Box(-.12,0,-.12,.12,1.1+Math.sin(t*3)*.1,.12,'#a060c0','#d0a0f0');c3T(0,1.2+Math.sin(t*3)*.1,0);c3Box(-.3,-.1,-.08,.3,.25,.08,'#e8c8f0');for(let k=0;k<4;k++)c3Box(-.27+k*.15,.25,-.06,-.17+k*.15,.55+Math.sin(t*6+k)*.08,.06,'#e8c8f0');c3Pop()}
const DAVID={cap:'#101018',capL:'#2a2030',coat:'#2a1a3a',coatL:'#4a3060',legs:'#2a1a3a',skin:'#e8c8a8',kind:'will'};
function davidAt(x,z,ang,o){o=o||{};c3Person(x,z,ang,Object.assign({},DAVID,o));const hy=(o.y||0)+(o.sit?1.2:1.6);c3Push();c3T(x,hy,z);c3RY(ang);c3Cyl(14,.46,.46,0,.035,'#101018','#2a2030');c3Cyl(10,.22,.2,.035,.3,'#101018','#2a2030');c3Box(-.2,-.2,.2,-.04,-.13,.23,'#f0c95a');c3Box(.04,-.2,.2,.2,-.13,.23,'#f0c95a');c3Ball(.07,.07,.03,'#f0c95a','#fff0a0',6,3);c3Pop();c3Push();c3T(x,(o.y||0)+(o.sit?.85:1.15),z);c3RY(ang);c3T(0,0,.2);c3Ball(.07,.07,.03,'#f0c95a','#fff0a0',6,3);c3Pop()}
function gardenSky(){c3EN.sky=[c3C('#f8e8c0'),c3C('#c8e0f8')];c3EN.fog=c3C('#f8e8d8');c3EN.fn=12;c3EN.ff=48;c3EN.amb=[.9,.85,.8];c3EN.sun=[.6,.55,.45]}
function hourGarden(t,o){gardenSky();c3Box(-30,-.1,-30,30,0,30,'#58a848','#80c870');c3Box(-.8,0,-12,.8,.02,6,'#d8c8a0','#e8d8b0');
 for(let i=0;i<70;i++){const px=-9+((i*37)%18)+Math.sin(t*.7+i)*.4,pz=-11+((i*53)%16),py=6-((t*.6+i*.29)%1)*6.2;c3Push();c3T(px,py,pz);c3RY(t+i);c3Box(-.05,-.01,-.04,.05,.01,.04,'#f8c0d8','#ffe0ee');c3Pop()}
 for(let i=0;i<6;i++){const bx=(i%2?1:-1)*(3+(i>>1)*2.2),bz=-2-(i>>1)*3;c3Push();c3T(bx,0,bz);c3Cyl(6,.15,.12,0,1.8,'#5a3a28');c3T(0,2.1,0);c3Ball(1,.8,1,'#f0a0c0','#ffe0f0',7,4);c3Pop()}
 const th=[0,-9];c3Box(th[0]-.9,0,th[1]-.6,th[0]+.9,.5,th[1]+.6,'#a88030','#f0d060');c3Box(th[0]-.8,.5,th[1]-.6,th[0]+.8,2.1,th[1]-.4,'#a88030','#f0d060');c3Box(th[0]-1,.5,th[1]-.6,th[0]-.8,1.3,th[1]+.6,'#a88030','#f0d060');c3Box(th[0]+.8,.5,th[1]-.6,th[0]+1,1.3,th[1]+.6,'#a88030','#f0d060');
 [[-2.6,-8.4],[2.6,-8.4],[-2,-10.6],[2,-10.6]].forEach(([x,z])=>tallClock(x,z,t,0));
 davidAt(th[0],th[1]+.1,0,{y:.5,sit:1,arms:o&&o.talk?.4+Math.sin(t*4)*.15:0});
 const PALE={cap:'#e0e0f0',capL:'#f8f8ff',coat:'#d0d0e8',coatL:'#f0f0ff',legs:'#c0c0d8',skin:'#f0f0f8',kind:'will'};
 for(let i=0;i<10;i++){const x=(i%2?1:-1)*(1.6+(i>>1)*.9),z=-1-(i>>1)*1.4,turn=o&&o.turn?Math.min(1,t*.8):0;c3Person(x,z,lerp(i%2?-1.2:1.2,Math.atan2(-x,6-z),turn),Object.assign({},PALE,{kind:i%3?'will':'erin'}))}
 if(o&&o.us){c3Person(-.5,4.2,Math.PI,Object.assign({},WILL_LOOK));c3Person(.5,4.2,Math.PI,Object.assign({},C3ERIN));c3Dog(0,5,Math.PI,{sit:1,up:.3})}}
function streetStage(ph){return t=>{tallClock(CLK[0],CLK[1],t,ph>=3);if(ph>=4){c3Box(HATCH[0]-.5,.01,HATCH[1]-.4,HATCH[0]+.5,.03,HATCH[1]+.4,'#101010')}
 biteBed(BED[0],BED[1],t,{up:ph>=2?1:0});const down=ph>=6;c3Person(1.4,-1.4,down?0:-2.3,Object.assign({},WILL_LOOK,down?{lie:1}:{arms:ph>=2?.6+Math.sin(t*8)*.3:0}));c3Person(2.6,-1.2,down?0:-2.6,Object.assign({},C3ERIN,ph>=7?{lie:1}:{arms:ph>=2?.5:0}));c3Dog(2,-.3,-2.8,{up:.4,sit:ph>=7?1:0});
 if(ph>=2&&ph<6){const k=(t*1.2)%1;c3Glow(lerp(1.4,BED[0],k),1+Math.sin(k*3.14),lerp(-1.4,BED[1],k),.18,ph===5?'#a060f0':'#f8e060',.9)}
 if(ph>=4){slopBlob(HATCH[0]+.4,HATCH[1]+1,t,.9);slopBlob(HATCH[0]-1.2,HATCH[1]+.6,t+1,.7,'#40a060');helpHand(HATCH[0]+1.2,HATCH[1]+.2,t)}if(ph>=5){slopBlob(3,.6,t+2,1.1);helpHand(.4,.4,t+1)}}}
function day101(){if(S.day===FDAY)newDay();S.min=7*60+1;S.fin.st=3;const sc='out',camS=t=>[3.2+Math.sin(t*.1)*.6,1.9,2.6,2,1,-2.6,50];
 const blk=c=>({cap:['',c],sc:'set',night:1,cam:t=>[0,1,5,0,1,0,50]});const st=(w,c,ph,cm)=>({cap:[w,c],sc,env:'dawn',cam:cm||camS,stage:streetStage(ph)});
 const G=(w,c,o,cm)=>({cap:[w,c],sc:'set',cam:cm||(t=>[0,2.2,9-t*.15,0,1.4,-6,50]),stage:t=>hourGarden(t,o||{})});
 cut=mkCut([blk("7:01."),blk("...Again, then."),blk("DAY 101"),
  st('',"Morning. Something is standing on the sidewalk that was not there yesterday. A tall clock. Stopped at 7:02.",0,t=>[CLK[0]+2,1.8,CLK[1]+3.2,CLK[0],1.6,CLK[1],46]),
  st('',"A note is tucked in the clock's door. Four words: \"ON ACCOUNT. SEE YOU. -D.\"",0,t=>[CLK[0]+1,1.9,CLK[1]+1.8,CLK[0],1.8,CLK[1],40]),
  st(heroErin()?'WILL':'ERIN',heroErin()?"Erin. The flower bed. It's... is it chewing?":"Will. The flower bed. It's... is it chewing?",1),
  st('',"The front flower bed bites.",2,t=>[BED[0]+2.5,1.2,BED[1]+3,BED[0],.9,BED[1],44]),
  st('',"SEE ONE, SEND ONE. Will sends the front sprout. It's an ember. BLOOM. The bed screams like a kettle.",2),
  st('ERIN',"LEASH LASSO! Louie, now! ...Louie, that's a stick. Fine. Good. Bring the stick.",2),
  st('',"Under the clock, a hatch opens. The clock starts running. Backwards. Slop comes up the ladder. A lot of it. Some of it has hands. It wants to help.",4,t=>[CLK[0]+3,2.2,CLK[1]+4,CLK[0],.8,CLK[1]+.5,50]),
  st('',"Will sends the next sprout. It's a slop sprout. FLOP.",5),
  st('',"Will goes down on the front step. Erin goes down next to him. Louie stands over them both and barks at all of it, which is the bravest thing anyone on the street has ever done.",7,t=>[2,1.4,1.6,1.8,.4,-1.2,48]),
  {cap:['',"Everything goes the colour of a screen left on all night."],sc:'slop',cam:t=>[Math.sin(t*.3)*4,2+t*.2,6,0,1,0,60],stage:t=>slopWorld(t)},
  G('',"Sunlight. Grass. Blossom coming down like snow. And people in it, pale as breath on glass, who turn round all together.",{us:1,turn:1}),
  G('',"At the end of the path, on a gold throne, with four stopped clocks around him, a man in a black hat. He does not get up.",{us:1},t=>[0,1.9,-3.5+t*.05,0,1.5,-9,44]),
  G('DAVID',"David. Oracle of Time. I turn clocks back for a living. This is my garden. You died on your own front step, meat. Quickly. I have seen slower.",{us:1,talk:1},t=>[.8,1.7,-6.2,0,1.6,-9,40]),
  G('DAVID',"Here is my offer. I keep days. You have had a hundred very nice ones. I will keep the street for you. The Lantern, the dogs, the man with the van. It goes on. You never go down the hatch.",{us:1,talk:1},t=>[.8,1.7,-6.2,0,1.6,-9,40]),
  G('DAVID',"Somebody will. Another you, on another morning, in another timeline. That one does the Seep. Not you. Everything is on account. Do not do the sum, it will only upset you.",{us:1,talk:1},t=>[-.6,1.6,-6,0,1.6,-9,38])],
  ()=>choose("DAVID'S DEAL",[{l:'TAKE THE DEAL',r:'STAY',f:takeDeal},{l:'NO DEAL',r:'GO BACK UP',f:refuseDeal}]))}
function takeDeal(){S.deal=1;S.fin.done='deal';const G=(w,c,cm)=>({cap:[w,c],sc:'set',cam:cm||(t=>[.8,1.7,-6.2,0,1.6,-9,40]),stage:t=>hourGarden(t,{us:1,talk:w==='DAVID'})});
 const st=(w,c)=>({cap:[w,c],sc:'out',env:'dawn',cam:t=>[CLK[0]+2.2,1.7,CLK[1]+3.4,CLK[0],1.5,CLK[1],46],stage:t=>{tallClock(CLK[0],CLK[1],t,1);biteBed(BED[0],BED[1],t,{up:0});c3Person(1.6,-1.2,-2.4,Object.assign({},WILL_LOOK));c3Person(2.6,-1.1,-2.6,Object.assign({},C3ERIN));c3Dog(2.1,-.3,-2.8,{sit:1,up:.3})}});
 cut=mkCut([G('DAVID',"Done. On account. Go home, meat. Water the bed. It will behave."),G('',"He reaches over and winds one of the stopped clocks. Forwards. Just the one. He looks surprised that it works."),
  st('',"7:02. The clock on the sidewalk is ticking. Forwards. The flower bed is just a flower bed."),st(heroErin()?'WILL':'ERIN',"Weird dream. You were in it. So was a man in a big hat. ...Did we always have a clock out here?"),
  st('',"Somewhere else, on another morning, another Will and Erin and Louie go down the hatch. Here, it's just Day 101 on Hearthside Street. And then Day 102.")],
  ()=>{const sh=buildSheet('deal');keepSheet(sh);openSheet(sh,()=>{toast('THE STREET GOES ON. FOREVER, ON ACCOUNT.');save()})})}
function refuseDeal(){const G=(w,c)=>({cap:[w,c],sc:'set',cam:t=>[.8,1.7,-6.2,0,1.6,-9,40],stage:t=>hourGarden(t,{us:1,talk:w==='DAVID'})});
 cut=mkCut([G('DAVID',"No? ...No. Then go back up and do it properly. Bring the dog. The dog is the only one of you who has been paying attention."),G('',"The garden folds up like a letter. You wake on the front step. The slop is still there. So is Louie. So is the clock. 7:01."),
  {cap:['',"TO BE CONTINUED IN  THE SEEP"],sc:'slop',cam:t=>[Math.sin(t*.3)*4,2,6,0,1,0,60],stage:t=>slopWorld(t)}],()=>{S.fin.done='seep';const sh=buildSheet('seep');keepSheet(sh);openSheet(sh,()=>{S.ended='seep';save();toTitle()})})}
/* David's clock on the street, if you took the deal */
on('drawOut',near=>{if(S&&S.deal&&near(CLK[0],CLK[1]))tallClock(CLK[0],CLK[1],time,1)});
on('objsOut',out=>{if(S&&S.deal)out.push({k:'dclock',x:CLK[0],z:CLK[1]+.9,r:1,label:"DAVID'S CLOCK"})});
on('use',o=>{if(o.k!=='dclock')return false;say(null,vRot('dclock',["The tall clock. It keeps perfect time now. Somebody winds it every morning at 7:02. You never see who.","A brass tag on the side: PAID IN INSTALMENTS.","The clock ticks. Forwards. Louie sits by it sometimes, like he's keeping an eye on it.","There's a new note in the door: \"STILL ON ACCOUNT. ENJOY THE STREET. -D.\""]));return true});
/* ---------- the sheet ---------- */
const N=v=>v||0,fmtT=s=>{s=Math.round(s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+'H '+m+'M':m+' MIN'};
function buildSheet(kind){const st=S.stats||{},F=S.fish||{},Rg=S.rgr||{},E=S.eg||{},C=S.cg||{},fp=S.fp||{},A=S.ach||{},hearts=S.hearts||{};
 const top=Object.keys(hearts).filter(k=>k!=='WILL'||heroErin()).filter(k=>k!==(heroErin()?'ERIN':'WILL')).sort((a,b)=>hearts[b]-hearts[a]);
 const sec=(t,rows)=>[t,rows.filter(r=>r[1]!==undefined&&r[1]!==null&&r[1]!==0&&r[1]!=='0'&&r[1]!=='')];
 const big=F.big||{},bigK=Object.keys(big).sort((a,b)=>big[b]-big[a])[0],bigF=bigK&&typeof FISH!=='undefined'?FISH.find(f=>f.k===bigK):null;
 const sheet={v:1,date:new Date().toISOString().slice(0,10),hero:heroErin()?'ERIN':'WILL',coop:!!coop,ending:kind,day:S.day,title:(heroErin()?'ERIN':'WILL')+(coop?' & '+(heroErin()?'WILL':'ERIN'):'')+' ON HEARTHSIDE',
 secs:[sec('THE BASICS',[['ENDING',{end:'SAW IT TO THE END',deal:'MADE A DEAL WITH DAVID. STAYED.',seep:'WENT BACK UP. THE SEEP.'}[kind]],['DAYS LIVED',S.day],['REAL TIME PLAYED',fmtT(st.playSec)],['SHEKELS NOW','₪'+N(S.shek)],['SHEKELS EARNED','₪'+N(st.earned)],['DISTANCE WALKED',Math.round(N(st.dist)*1.6)+' M'],['ACHIEVEMENTS',Object.keys(A).length+' / '+ACH.length],['MEMORIES SAVED',(S.mems||[]).length],['CLOSEST NEIGHBOR',top[0]],['CALLED A J',(S.j||{}).total?S.j.total+' TIMES':0]]),
  sec('THE PEOPLE',top.map(id=>[id,'♥'.repeat(Math.max(0,Math.min(10,Math.round(hearts[id]||0))))+' '+(hearts[id]||0)+'/10'])),
  sec('HOME',[['COOKED WITH ERIN',st.cooks],['SESHES',st.seshes],['GARDEN HARVESTS',st.harvests],['TIMES ON THE COUCH',st.couch],['GAMES ON THE COUCH',st.games],['NIGHT TALKS',st.nightTalks],['DATES',st.dates],['DECOR PLACED',(S.decor||[]).length],['PETS (LOUIE & CO.)',st.pets],['SPROUT PETS',st.sproutPets]]),
  sec('THE STREET',[['FAVORS DONE',st.favors],['ERRANDS',st.errands],['FLOW PROS JOBS',st.fpJobs||fp.jobs],['STAND SHIFTS',st.fpShifts],['TOWN HALLS',st.halls],['ELECTIONS',st.elections],['MAYOR AT THE END',typeof mayorNow==='function'?String(mayorNow()).toUpperCase():''],['RALLIES',st.rallies],['COMMUNITY GARDEN HARVESTS',st.cgHarv],['HARVEST PARTIES',st.cgParty],['KARAOKE NIGHTS',st.karaoke],['MOVIE NIGHTS',st.movies],['MARCUS PITCHES HEARD',st.pitches],['ROAD TRIPS',st.trips],['BAKE-OUTS',st.bakes],['LAWNS MOWED',st.mows],['PAPERS READ',st.paperReads]]),
  sec('OUTDOORS',[['FISH CAUGHT',F.n],['FISH KINDS',F.got?Object.keys(F.got).length+' / '+(typeof FISH!=='undefined'?FISH.length:11):''],['BIGGEST FISH',bigF?bigF.n+', '+big[bigK]+' IN':''],['THE PROFESSOR',F.got&&F.got.prof?'CAUGHT. LET GO.':''],['FISH LET GO',F.rel],['TREES DROPPED',Rg.trees],['ROUNDS SPLIT',Rg.split],['WALKS WITH RIVER',Rg.walks],['SMOKES WITH RANGER',Rg.smokes],['HIKES',st.hikes],['STARS FOUND',(S.starsDone&&Object.keys(S.starsDone).length)||st.stars],['STAR DATES',st.starDates],['DOG PARK DAYS',st.dogpark],['AGILITY GOLDS',st.agiGold],['SPROUT RACES WON',st.raceWins],['TRAIL',S.rt&&S.rt.rib?'OPEN':'']]),
  sec('STORIES',typeof arcSheet==='function'?arcSheet():[]),
  sec('GAMES',[['KNOCKOUT DUELS',st.duels],['DUELS WON',st.duelWins],['BETS WON',st.betsWon],['SPROUT POP LEVEL',(E.swap||{}).lv],['BLOOM MERGE GARDEN LEVEL',(E.merge||{}).lv],['TINY DINER SHIFT',(E.cook||{}).lv],['WATCHED ERIN PLAY',st.egWatch],['CORNHOLE',st.cornhole],['HOOPS',st.hoops],['FOOSBALL',st.foos],['HIDE AND SEEK',st.hideSeek],['BEATS MADE',st.beats],['BEATS SOLD',st.beatsSold],['GAMES SHIPPED',st.gamesShipped],['PROJECTS FINISHED',st.projects]])],
 timeline:Object.keys(A).map(k=>[(S.achDay||{})[k]||0,k]).sort((a,b)=>a[0]-b[0])};
 const shown=new Set(['playSec','earned','dist']);sheet.secs.forEach(x=>0);const src=buildSheet.toString();
 const more=Object.keys(st).filter(k=>typeof st[k]==='number'&&st[k]>0&&!shown.has(k)&&!src.includes('st.'+k+']')&&!src.includes('st.'+k+'|')).sort().map(k=>[k.replace(/([a-z])([A-Z])/g,'$1 $2').toUpperCase(),Math.round(st[k])]);
 sheet.secs.push(sec('EVERYTHING ELSE WE COUNTED',more));sheet.secs=sheet.secs.filter(s=>s[1].length);sheet.secs.push(['TIMELINE',sheet.timeline.map(([d,k])=>[d?'DAY '+d:'EARLIER',k])]);return sheet}
function keepSheet(sh){if(devW)return;try{const L=JSON.parse(localStorage.getItem(LKEY)||'[]');L.unshift(sh);localStorage.setItem(LKEY,JSON.stringify(L.slice(0,20)))}catch(e){}}
function sheets(){try{return JSON.parse(localStorage.getItem(LKEY)||'[]')}catch(e){return[]}}
/* inside the claude.ai viewer, files go through the downloads capability; elsewhere a plain download */
let dlNS;try{if(window.claude&&window.claude.use)window.claude.use('downloads').then(d=>{dlNS=d}).catch(()=>{})}catch(e){}
function saveSheetFile(sh){const name='hearthside-day'+sh.day+'.txt',txt=sheetText(sh);
 if(dlNS){dlNS.save({filename:name,data:new Blob([txt],{type:'text/plain'})}).then(()=>toast('SAVED A COPY AS A TEXT FILE')).catch(e=>toast(e&&e.code==='declined'?'NOT SAVED':'COULD NOT SAVE HERE. IT IS STILL IN YOUR STREETS.'));return}
 if(window.claude){toast('IT IS SAVED IN YOUR STREETS ON THE TITLE SCREEN');return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'}));a.download=name;a.click();toast('SAVED A COPY AS A TEXT FILE')}catch(e){}}
function openSheet(sh,done){menu={k:'sheet',sh,p:0,s:0,done}}
function sheetText(sh){let o=sh.title+'\nDAY '+sh.day+'  ('+sh.date+')\n\n';for(const [t,rows] of sh.secs){o+='== '+t+' ==\n';for(const [a,b] of rows)o+=a+(b===undefined?'':'  '+b)+'\n';o+='\n'}return o}
on('menu',m=>{if(m.k!=='sheet')return;const sh=m.sh,n=sh.secs.length;if(pressed('right')){m.p=(m.p+1)%n;m.s=0;SFX.blip()}if(pressed('left')){m.p=(m.p+n-1)%n;m.s=0;SFX.blip()}
 const rows=sh.secs[m.p][1].length;if(pressed('down'))m.s=Math.min(Math.max(0,rows-11),m.s+1);if(pressed('up'))m.s=Math.max(0,m.s-1);
 if(pressed('y'))saveSheetFile(sh);
 if(pressed('a')||pressed('b')||pressed('menu')){const d=m.done;menu=m.back||null;SFX.ok();if(d)d()}});
on('drawMenu',m=>{if(m.k!=='sheet')return false;const sh=m.sh,w=284,h=H-10,x=Math.round(W/2-w/2),y=5;r('rgba(6,5,12,.92)',0,0,W,H);r('#f8e060',x-1,y-1,w+2,h+2);r('#14101c',x,y,w,h);
 text('YOUR STREET',x+8,y+5,1,'#f8e060',null);rtext('DAY '+sh.day+'  '+sh.date,x+w-8,y+5,1,'#a098b0',null);text(sh.title,x+8,y+15,1,'#fff8e0',null);
 const [t,rows]=sh.secs[m.p];r('#2a2234',x+4,y+26,w-8,11);ctext('< '+t+' >   '+(m.p+1)+'/'+sh.secs.length,y+28,1,'#78e0c8',null);
 rows.slice(m.s,m.s+11).forEach(([a,b],i)=>{const yy=y+42+i*11;if(i%2)r('rgba(255,255,255,.03)',x+4,yy-2,w-8,11);text(String(a).slice(0,30),x+8,yy,1,'#d8d4e8',null);if(b!==undefined)rtext(String(b).slice(0,24),x+w-8,yy,1,'#f8e060',null)});
 if(rows.length>11)rtext((m.s>0?'^ ':'')+(m.s+11<rows.length?'v':''),x+w-8,y+h-22,1,'#a098b0',null);
 text('LEFT/RIGHT: PAGES  '+gl('y')+': SAVE AS TEXT  '+gl('a')+': DONE',x+8,y+h-11,1,'#a098b0',null);return true});
/* ---------- YOUR STREETS on the title screen ---------- */
const titleItemsF=titleItems;titleItems=function(){const L=titleItemsF();return sheets().length?L.slice(0,2).concat(['YOUR STREETS'],L.slice(2)):L};
const updateTitleF=updateTitle;updateTitle=function(dt){if(!menu&&anyPressed&&!confirmNew&&pressed('a')&&titleItems()[titleSel]==='YOUR STREETS'){SFX.ok();menu={k:'streets',i:0};return}return updateTitleF(dt)};
on('menu',m=>{if(m.k!=='streets')return;const L=sheets();m.i=nav(m.i,L.length);if(pressed('b')||pressed('menu')){menu=null;SFX.back();return}if(pressed('a')&&L[m.i]){menu={k:'sheet',sh:L[m.i],p:0,s:0,back:{k:'streets',i:m.i}};SFX.ok()}});
on('drawMenu',m=>{if(m.k!=='streets')return false;const L=sheets(),w=240,rows=Math.min(8,L.length),h=rows*14+30,x=Math.round(W/2-w/2),y=Math.round(H/2-h/2);panel(x,y,w,h,'YOUR STREETS');
 L.slice(0,8).forEach((s,i)=>{const yy=y+20+i*14,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+2,yy-2,w-4,13);text(s.title.slice(0,26),x+8,yy,1,sel?'#f8e060':'#d8d4e8',null);rtext('DAY '+s.day+' '+({end:'THE END',deal:'STAYED',seep:'THE SEEP'}[s.ending]||''),x+w-8,yy,1,'#a098b0',null)});return true});
/* quit in the middle of the finale? pick up where it was */
on('load',()=>{const f=S&&S.fin;if(!f||f.done||S.ended)return;if(f.st===1&&S.day===FDAY){S.fin=undefined;return}
 later(()=>{cut=null;menu=null;if(f.st===2&&S.day===FDAY)choose('THE END OF DAY 100',[{l:'SEE IT TO THE END',r:'CREDITS',f:()=>ending('end')},{l:'GO HOME TO BED',r:'DAY 101',f:day101}]);else day101()},500)});
/* an ended save opens its sheet, then goes back to the title */
on('load',()=>{if(S&&S.ended){const s=sheets().find(x=>x.day===S.day&&x.ending===S.ended)||buildSheet(S.ended);later(()=>{cut=null;openSheet(s,()=>toTitle())},300)}});
ACH.push(['A HUNDRED DAYS','Make it to the Lantern Festival',()=>!!(S.fin&&S.fin.st>=2),50],['ON ACCOUNT','Make a deal with David',()=>!!S.deal,25]);
