/* =====================================================================
   SAV, from Grok Fable Astra (and the sitcom): a real estate agent who
   makes music on the side. A normal guy. He doesn't smoke, so he's never
   in a sesh. He has the house at the west end, a studio inside, and a
   seven-track tape he plays you one track at a time.
   Lines and the tape are his, from grok-fable-astra/index.html (ACT 39).
   ===================================================================== */
LOOK.SAV={cap:'#1a1410',capL:'#2c2420',coat:'#22344e',coatL:'#3a5478',legs:'#c8b48a',skin:'#b88a60',kind:'sav'};
WHO.SAV='#f4e4b0';
const SAVH={id:'sav',name:"SAV'S PLACE",owner:'SAV',x:-34,wall:['#c8ccd4','#f4f4f8'],roof:['#2c2c38','#4a4a58'],door:'#22344e',couch:['#585868','#8a8a9a'],
 inWall:['#dcdce4','#f4f4f8'],floor:['#8a7a68','#b8a890'],
 furn:[['fridge',1,.5],['counter',2.7,.45],['plant',4.7,.45],['studio',6.4,.6],['tv',.45,3.6],['couch',3.3,3.6],['rug',2.4,3.6],['bed',9.7,1.3],['plant',10.4,6.2]],
 yard:[['patio',-34,-14.6],['planter',-37.6,-11],['planter',-30.4,-11],['realtor',-31.3,-3.8]]};
HOUSES.push(SAVH);HB.sav=SAVH;
FSZ.studio=[1.8,.9];FLAB.studio='STUDIO';
Object.assign(YLAB,{patio:'PATIO',planter:'PLANTER',realtor:'REALTOR SIGN'});
/* his day: showings in the morning, gone at three, the studio after dinner */
SCHED.SAV=h=>h<9?['in:sav',2.4,1.5]:h<12?['out',-27.6,-2.3]:h<15?null:h<18?['out',-4,4.2]:h<21?['in:sav',6.4,1.55]:h<24?['in:sav',3.25,3.6]:['in:sav',9.7,1.3];
LINES.SAV={m:["Morning. Showing at nine. You good?","Woke up, coffee, showing at nine. That's the whole flex.","Yo. You good? For real?"],
 d:["Hold on, I got a showing at three.","3 bed 2 bath, nice yard. No portals.","I got a client on the other line, one sec.","Marcus tried to get me in on a coin flip for his rent. I showed him a one bedroom he could actually afford. He flipped a coin on it.",
  "Derek's van has better square footage than half my listings. Quiet guy. Respect.","Will says he's making a game. I told him bro, you're in one. He said \"GG, pushing to main.\" I don't know what that means.",
  "Erin's got a garden going that's actually nice. Like normal nice. That's the most real thing on this street.","That dog Louie is the only one out here with his priorities straight. Food, nap, ball.",
  "This street's actually normal. Weird. I like it.","Cut the grass, paint the door, put a plant on the stair. It's not that deep."],
 e:["Gotta hit the studio after this.","Just made a banger. Like an actual one.","I got a session tonight. Just me, a mic, and the beat."],
 n:["Hydrate.","Market's actually alright. Go to sleep.","My mom called. I always pick up for my mom."],
 c:["You good? For real? ...Hydrate.","You smell like Marcus's van. No judgement. Drink some water.","Bro, your eyes. Sit down. Water. Then sit down again."],
 g:["Real talk, this is the best block I've ever sold on. And I didn't even sell it. I just live here."]};
LINES.MARCUS.d.push("Sav says my house is worth more without six dogs in it. Bro. The dogs ARE the value.");
LINES.ERIN.d.push("Sav brought me a housewarming plant. A normal plant. I love him.");
['pasta','pancakes','sunflower','daisy'].forEach(k=>ITEMS[k].love=(ITEMS[k].love||[]).concat('SAV'));
CHAT_DAY.push([11.5,'SAV',["got a showing at three","hydrate","just made a banger. like an actual one","3 bed 2 bath on hearthside st. no portals. dm me"]]);

/* ---------- the tape ---------- */
const SAV_TAPE=[['Closing Costs','woke up, coffee, showing at nine / client wants a pool, I said that\'s fine / closed by noon, studio by two / that\'s the whole flex, I just do what I do'],
 ['Open House','shoes off at the door, that\'s respect / no I don\'t know what a basilisk is, I didn\'t check / kitchen got light, the counters are real / you want the place? cool, let\'s talk about the deal'],
 ['Escrow (Freestyle)','thirty days, then the keys in your hand / that\'s not a flex, that\'s just how it\'s planned / everybody here forty feet or a toilet / I\'m just a guy with a lockbox, don\'t spoil it'],
 ['3 Bed 2 Bath','three bed two bath and a nice little yard / I don\'t got aura, I got a business card / mom called, said she proud of me, that\'s the real win / hang up, call back a client, do it again'],
 ['Comps','ran the comps, house down the street went for less / I tell it to you straight, I don\'t do the mess / no course, no crate, no rented car / I just show up on time, that\'s why I go far'],
 ['Curb Appeal','cut the grass, paint the door, put a plant on the stair / it\'s not that deep, people just want to live there / the world outside here is boring, I know / but boring got groceries and a place to go'],
 ['Final Walkthrough','lights on, water on, the windows all close / sign right here, initial by those / I\'ll see you around when the light comes through / this game\'s fried, bro, but I believe in you']];
TRACKS.push({n:"SAV'S TAPE",ch:[[45,48,52,55],[41,45,48,52],[43,47,50,55],[40,43,47,50]],bpm:86,lead:'square'});
function savStage(t){c3Person(6.4,1.75,0,Object.assign({},LOOK.SAV,{arm:.5+Math.sin(t*5)*.35,up:.1}));c3Person(4.4,3.3,2.4,Object.assign({},WILL_LOOK,{up:.05}));c3Dog(7.4,2.5,-2.4,{y:0,sit:1,up:.2,band:DOGS[0].band});}
function savTape(){const n=(S.savTape||(S.savTape=[])).length;if(n>=SAV_TAPE.length)return false;const [title,bars]=SAV_TAPE[n],b=bars.split(' / ');S.talked.savTape=1;
 const cam=t=>[4.4,1.7,4.2,6.2,1.1,1.6,46],close=t=>[6.75,1.4,3.6,6.4,1.3,1.75,40];
 cut=mkCut([{cap:['SAV',"Oh, here. I made this one last night. Not the slop version. The real one."],sc:'in:sav',cam,stage:savStage},
  {cap:['',"\u{1F3A7} SAV: \""+title+"\" (demo)"],sc:'in:sav',cam:close,stage:savStage},
  {cap:['SAV',"\""+b[0]+" / "+b[1]+"\""],sc:'in:sav',cam:close,stage:savStage},{cap:['SAV',"\""+b[2]+" / "+b[3]+"\""],sc:'in:sav',cam:close,stage:savStage},
  {cap:['SAV',n+1>=SAV_TAPE.length?"That's the whole tape. You got every track. Nobody has every track. My mom doesn't have every track.":pick(["That's it. That's the track. Hydrate.","Keep that one. It's not real aura, it's just a good song.","Tell Marcus it's not for sale. He'll ask."])],sc:'in:sav',cam,stage:savStage}],
  ()=>{S.savTape.push(n);addHeart('SAV',1);toast('TRACK '+(n+1)+'/7: SAV, "'+title+'". NOW ON YOUR RECORD PLAYER.');SFX.ok()});return true;}
ACH.push(['OPEN HOUSE',"Visit Sav's place",()=>!!(S.seen&&S.seen.savHouse),10],['THE FULL TAPE',"Collect all 7 of Sav's tracks",()=>(S.savTape||[]).length>=7,30]);

/* ---------- his house's things ---------- */
function savFurn(k){/* drawn inside furn() at the furniture's spot */
 if(k==='studio'){c3Box(-.9,.72,-.42,.9,.8,.42,'#383848','#585868');for(const sx of[-.82,.82])c3Box(sx-.04,0,-.38,sx+.04,.72,.38,'#202028');c3Box(-.5,.8,-.3,.5,.84,-.05,'#e8e8f0','#ffffff');for(let i=0;i<9;i++)c3Box(-.46+i*.1,.84,-.28,-.42+i*.1,.86,-.12,'#101018');
  for(const sx of[-.75,.75])c3Box(sx-.12,.8,-.35,sx+.12,1.15,-.1,'#181820','#303040');c3Box(-.25,.8,-.38,.25,1.15,-.34,'#203048','#3878d0',.6);
  c3Push();c3T(.3,0,.55);c3Cyl(5,.15,.15,0,.03,'#202028');c3Box(-.015,0,-.015,.015,1.5,.015,'#202028');c3T(0,1.5,0);c3Ball(.06,.09,.06,'#383848','#888898',5,3);c3Cyl(8,.12,.12,-.02,.0,'#202028','#202028',0,0,0,2,.4);c3Pop();
  c3Push();c3T(-.3,.86,.15);c3Ball(.12,.04,.12,'#e8e8f0','#ffffff',6,2);c3Pop();}}
function savYard(k,x,z){switch(k){
 case 'patio':c3Push();c3T(x,0,z);c3Cyl(8,.6,.6,.68,.74,'#e8e8f0','#ffffff');c3Box(-.03,0,-.03,.03,.68,.03,'#383848');for(const s of[-1,1]){c3Push();c3T(s*1,0,0);c3Box(-.25,.4,-.25,.25,.45,.25,'#383848','#585868');c3Box(s>0?.2:-.25,.45,-.25,s>0?.25:-.2,.9,.25,'#383848','#585868');for(const a of[-.2,.2])for(const b of[-.2,.2])c3Box(a-.02,0,b-.02,a+.02,.4,b+.02,'#202028');c3Pop()}
  c3T(0,.74,0);c3Cyl(6,.05,.04,0,1.6,'#c8c0b0');c3T(0,1.6,0);c3Cyl(8,1,.05,0,.3,'#e8e8f0','#ffffff',0,1);c3Pop();COLL.push({c:[x,z,1.3]});break;
 case 'planter':c3Box(x-.6,0,z-.25,x+.6,.4,z+.25,'#e8e8f0','#ffffff');for(let i=0;i<5;i++){c3Push();c3T(x-.48+i*.24,.48,z);c3Ball(.1,.08,.1,['#f8e060','#f85888','#ffffff','#a070e8','#f8a030'][i],'#ffffff',5,2);c3Pop()}COLL.push({b:[x-.6,z-.25,x+.6,z+.25]});break;
 case 'realtor':c3Box(x-.04,0,z-.04,x+.04,1.4,z+.04,'#f4f4f8');c3Box(x-.04,1.25,z-.04,x+.7,1.31,z+.04,'#f4f4f8');c3Box(x+.05,.65,z-.02,x+.65,1.2,z+.02,'#ffffff','#ffffff');c3Box(x+.05,1,z-.03,x+.65,1.12,z+.03,'#22344e','#3a5478');c3Box(x+.1,.7,z-.03,x+.6,.82,z+.03,'#c02838','#e04050');break;}}
function savInteract(o){switch(o.k){
 case 'studio':if(people('in:sav').some(n=>n.id==='SAV'&&!asleep('SAV',hour()))&&!S.talked.savTape&&savTape())return true;say(null,"Sav's studio. A mic, a keyboard, two speakers, and a sticky note: \"HYDRATE.\"");return true;
 case 'patio':say(null,"A patio set. Staged. It's always staged. Sav says it helps the listing even when there's no listing.");return true;
 case 'planter':say(null,'Curb appeal.');return true;
 case 'realtor':say(null,"SAV REALTY. 3 BED 2 BATH. SOLD. Someone drew tiny headphones on the logo.");return true;}return false;}
