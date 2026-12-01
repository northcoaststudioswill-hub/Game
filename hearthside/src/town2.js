/* =====================================================================
   THE BIGGER TOWN: a diner, a movie theater, a gas station and a
   hardware store past the plaza. Date nights for Will and Erin (the diner,
   a movie, a night drive) and the late-night munchies run all start from
   Erin's car. Everything here is a live 3D scene, Sprouts TV style.
   ===================================================================== */
Object.assign(ITEMS,{
 pie:{n:'PIE SLICE',c:'#e8b070',gift:3,love:['ERIN','MAMA','THORNBACK'],desc:'Diner pie. Cherry. Still warm, somehow.'},
 popcorn:{n:'POPCORN',c:'#f8f0c0',gift:2,love:['RUBY','MARCUS','DEREK'],desc:'Theater popcorn. Extra butter. Louie can smell it from anywhere.'},
 soda:{n:'GAS STATION SODA',c:'#e04050',gift:2,love:['DEREK','RUBY'],desc:'A big red soda. Derek drinks these in the van.'}});
Object.assign(PRICE,{pie:3,popcorn:2,soda:2});
let musicOverride=null;

/* ---------- the four new places ---------- */
SHOPS.push(
 {id:'diner',n:'DINER',x:-18,c:['#c02838','#f05868'],items:[{n:'PANCAKES',p:6,give:['pancakes',1]},{n:'PIE SLICE',p:5,give:['pie',1]},{n:'CREW BREAKFAST',p:15,f:()=>crewBreakfast()}]},
 {id:'gas',n:'GAS STATION',x:-25,c:['#2858b0','#5890e8'],gas:1,items:[{n:'SNACK',p:3,give:['snack',1]},{n:'NACHOS',p:5,give:['nachos',1]},{n:'GAS STATION SODA',p:3,give:['soda',1]},{n:'SCRATCH TICKET',p:2,f:()=>scratch()}]},
 {id:'theater',n:'THEATER',x:25,c:['#6a2080','#b058d0'],items:[{n:'POPCORN',p:3,give:['popcorn',1]},{n:'MATINEE WITH ERIN',p:10,f:()=>movieDate(false)}]},
 {id:'hardware',n:'HARDWARE',x:31,c:['#d86018','#f8a048'],items:[]});
/* items that run something instead of going in your pocket */
const buy0=buy;buy=function(it){if(it.kit&&ownedOf(it)){toast('YOU ALREADY HAVE THAT');return}if(it.f){it.f();return}buy0(it)};
/* the gas station gets a canopy and pumps; the theater gets a marquee */
function townExtras(){c3Push();c3T(-25,0,0);c3Box(-3,3.2,-.4,3,3.45,2.8,'#f4f4f8','#ffffff');c3Box(-3,3.05,-.4,3,3.2,2.8,'#2858b0','#5890e8',.3);for(const sx of[-2.6,2.6])c3Box(sx-.12,0,1.1,sx+.12,3.2,1.34,'#d8d8e0','#ffffff');
  for(const sx of[-1.2,1.2]){c3Box(sx-.3,0,1,sx+.3,1.4,1.4,'#e8e8f0','#ffffff');c3Box(sx-.26,.9,1.4,sx+.26,1.25,1.42,'#202838','#58c048',.6);c3Box(sx-.3,1.4,1,sx+.3,1.55,1.4,'#2858b0')}c3Box(-.3,0,.95,.3,.15,1.45,'#d8d0c0');c3Pop();
 c3Push();c3T(25,0,6);c3RY(Math.PI);c3Box(-2.6,2.6,2.05,2.6,3.2,2.9,'#281830','#483058');for(let i=0;i<11;i++)c3Box(-2.4+i*.46,3.12,2.88,-2.3+i*.46,3.2,2.96,'#f8e060','#fff8a0',1);c3Box(-1.8,2.7,2.9,1.8,3.05,2.95,'#ffffff','#fff8e0',.7);c3Pop();}
/* windows and signs glow after dark */
function townNight(){for(const s of SHOPS){c3Glow(s.x-1.4,1.1,4,1.3,'#ffd890',.35);c3Glow(s.x+1.4,1.1,4,1.3,'#ffd890',.35);c3Glow(s.x,2.75,3.9,1.2,s.c[1],.4)}c3Glow(-25,3,1.2,2.4,'#c8e0ff',.35);c3Glow(25,3,3.1,2,'#f8e060',.4)}

/* ---------- the sets: a diner booth, the theater, the gas station aisle ---------- */
function dinerSet(crew,o){o=o||{};return t=>{c3Box(-6,-.1,-4,6,0,4,'#e8e0e8','#ffffff');for(let i=-6;i<6;i++)for(let k=-4;k<4;k++)if((i+k)%2===0)c3Box(i,0,k,i+1,.005,k+1,'#202028');
  c3Box(-6,0,-4.3,6,3.2,-4,'#c02838','#f05868');c3Box(-6,1.1,-4.02,6,1.25,-3.98,'#e8e8f0');c3Box(-5,1.5,-4,-1,2.6,-3.94,o.night?'#182040':'#88c8f0',o.night?'#283868':'#d0f0ff',.5);c3Box(1,1.5,-4,5,2.6,-3.94,o.night?'#182040':'#88c8f0',o.night?'#283868':'#d0f0ff',.5);
  c3Box(-1.2,.72,-3.6,1.2,.8,-2.4,'#e8e8f0','#ffffff');c3Box(-.08,0,-3.1,.08,.72,-2.9,'#888898');for(const sz of[-3.9,-2.1]){c3Box(-1.3,0,sz-.3,1.3,.45,sz+.3,'#c02838','#f05868');c3Box(-1.3,.45,sz+(sz<-3?-.3:.15),1.3,1.15,sz+(sz<-3?-.15:.3),'#c02838','#f05868')}
  c3Push();c3T(-.5,.8,-3);c3Cyl(8,.2,.2,0,.02,'#ffffff');c3Cyl(6,.14,.14,.02,.08,o.food||'#e8a860');c3Pop();c3Push();c3T(.5,.8,-3);c3Cyl(8,.2,.2,0,.02,'#ffffff');c3Cyl(6,.14,.14,.02,.08,o.food2||'#e8b070');c3Pop();
  c3Push();c3T(0,.8,-3.4);c3Cyl(6,.06,.06,0,.2,'#e8e8f0');c3Cyl(6,.05,.05,.2,.24,'#c02838');c3Pop();c3Glow(0,2.9,-4,1.4,'#f05868',.45);
  const seats=[[-.45,-3.85,0],[.45,-3.85,0],[-.45,-2.15,Math.PI],[.45,-2.15,Math.PI]];crew.slice(0,4).forEach((id,i)=>{const s=seats[i];c3Person(s[0],s[1],s[2],Object.assign({},LOOK[id],{y:.1,sit:1,arm:i===0&&o.talk?Math.abs(Math.sin(t*4))*.6:0,up:o.up?o.up(t,i):.05}))});
  if(o.louie!==false)c3Dog(1.7,-1.6,-2.4,{y:0,sit:1,up:.3,band:DOGS[0].band});if(o.stage)o.stage(t)}}
function theaterSet(o){o=o||{};return t=>{c3Box(-6,-.1,-6,6,0,6,'#301828','#482838');c3Box(-6,0,-6.2,6,4.4,-6,'#180c18','#281828');
  const f=.6+.4*Math.sin(t*3)*Math.sin(t*1.3),c=['#4890e0','#f8a060','#58c048','#f070a8'][((t/2.5)|0)%4];c3Box(-4.2,1.2,-5.98,4.2,3.9,-5.9,c,c3Mix(c,'#ffffff',.5),f);
  for(let row=0;row<4;row++)for(let i=0;i<7;i++){const x=-3+i,z=-2.5+row*1.3,y=row*.25;c3Box(x-.4,y,z-.4,x+.4,y+.45,z+.4,'#781828','#a03040');c3Box(x-.4,y+.45,z+.25,x+.4,y+1.05,z+.4,'#781828','#a03040')}
  c3Person(-.5,-1.2,Math.PI,Object.assign({},C3ERIN,{y:.35,sit:1,up:.15,arm:o.pop?Math.abs(Math.sin(t*2))*.7:0}));c3Person(.5,-1.2,Math.PI+(o.asleep?.25:0),Object.assign({},WILL_LOOK,{y:.35,sit:1,up:o.asleep?-.45:.15}));
  if(o.pop){c3Push();c3T(0,.8,-1.35);c3Cyl(6,.12,.15,0,.3,'#e03040','#ffffff');c3Ball(.13,.08,.13,'#f8f0c0','#fffff0',5,2);c3Pop()}if(o.stage)o.stage(t)}}
const SETCAM={diner:t=>[2.4,1.7,-.4,0,.9,-3,46],dinerClose:t=>[1.3,1.25,-2.6+Math.sin(t*.2)*.1,-.2,1.05,-3.6,40],theater:t=>[2.2,1.6,1.4,0,1.2,-2,46],screen:t=>[0,1.5,1.6,0,1.9,-6,50]};
const setLamps=(col)=>()=>{c3Lamp(0,2.8,-3,col||'#fff0d0',6,1.4)};

/* ---------- the diner ---------- */
function crewBreakfast(){const crew=['WILL','ERIN','MARCUS','SAV'].filter(id=>id==='WILL'||id==='ERIN'||!asleep(id,hour()));menu=null;S.min+=60;
 const st=dinerSet(crew,{talk:1,food:'#e8a860',food2:'#f8d878'}),sh=(w,s,cam)=>({cap:[w,s],sc:'set',lamps:setLamps(),cam:cam||SETCAM.diner,stage:st});
 cut=mkCut([sh('',"The diner. Red booths, a checkered floor, coffee that never runs out. The crew piles into the big booth."),
  sh('MARCUS',pick(["Bro. Pancakes are a business model. Hear me out.","I'm getting the big one. The one with the picture.","They know me here. They don't love me. But they know me."])),
  sh('SAV',pick(["I'm good with coffee. And eggs. And some of Marcus's pancakes.","Showing at eleven. I got time. Not a lot. Some."])),
  sh('ERIN',pick(["Louie, under the table. That's the rule here.","Everybody's getting a different thing so we can all try everything."]),SETCAM.dinerClose),
  sh('',"Marcus splits the check four ways, then forgets his wallet. Sav covers it. Sav always covers it.")],
  ()=>{['ERIN','MARCUS','SAV'].forEach(id=>addHeart(id,1));S.stats.diner=(S.stats.diner||0)+1;menu={k:'town',town:1,i:SHOPS.findIndex(s=>s.id==='diner')}});}
function scratch(){const w=Math.random();const won=w<.04?50:w<.18?10:w<.45?3:0;S.shek+=won;SFX[won?'ok':'back']();toast(won?'SCRATCH TICKET: YOU WON ₪'+won+'!':'SCRATCH TICKET: NOTHING. MARCUS WOULD HAVE KEPT GOING.');if(won>=50)chatPost('WILL','won 50 on a scratcher');if(won>=50)later(()=>chatPost('MARCUS','BRO. invest it in '+(S.coin?S.coin.name:'my lazy river')),900);}

/* ---------- the car: errands, date night, munchies ---------- */
const erinNear=()=>coop||erinHome()||people('out').some(n=>n.id==='ERIN'&&Math.hypot(n.x-P.x,n.z-P.z)<12);
errands=function(){const h=hour(),O=[];const day=h>=9&&h<19,night=h>=18&&h<24.5,late=h>=21;
 if(!erinNear()&&!late){say(null,"Erin's car. Errands are better with Erin. She's not around.");return}
 if(day)O.push({l:'RUN ERRANDS',r:'TOWN',off:erinNear()?0:"ERIN'S NOT AROUND",f:errandRun});
 if(night)O.push({l:'DATE NIGHT',r:'WITH ERIN',off:!erinNear()?"ERIN'S NOT AROUND":S.talked.date?'ONE DATE A NIGHT':0,f:dateMenu});
 if(late)O.push({l:'MUNCHIES RUN',r:'GAS STATION',off:S.talked.munch?'YOU ALREADY WENT. YOU ATE IT ALL.':0,f:munchiesRun});
 if(!O.length){say('ERIN',h<9?"Shops aren't open yet, babe.":"Everything's closed. Tomorrow.");return}
 if(O.length===1&&!O[0].off)return O[0].f();choose("ERIN'S CAR",O);};
function dateMenu(){choose('DATE NIGHT',[{l:'DINER DATE',r:'₪12',off:S.shek<12?'NEED ₪12':0,f:dinerDate},{l:'MOVIE NIGHT OUT',r:'₪16',off:S.shek<16?'NEED ₪16':0,f:()=>movieDate(true)},{l:'NIGHT DRIVE',r:'FREE',f:nightDrive}]);}
const driveOut=(env)=>[{cap:['ERIN',pick(["I'll drive. You pick the music. Not the van radio.","Louie's staying home. Louie is furious.","Okay. Date night. Phones away. ...After this one text."])],env,cam:t=>[CAR[0]+3.2,1.8,CAR[1]+4,CAR[0],1,CAR[1],44],noCar:1,stage:t=>drawCar(CAR[0],CAR[1],0,{crew:1})},
 {cap:['',"Erin drives. The street lights slide by. The radio's on low."],env,cam:t=>{const k=smooth(0,6,t),x=lerp(CAR[0],42,k);return[x-4,1.6,4.2,x,1,.8,46]},stage:t=>{const k=smooth(0,6,t),x=lerp(CAR[0],42,k);drawCar(x,.8,1.5708,{crew:1,t})},noTruck:1,noCar:1,radio:1}];
function homeAgain(){P.scene='out';P.x=CAR[0]-1.4;P.z=-2.6;P.ang=0;camPos=null;dogs[0].scene='out';dogs[0].x=P.x-1;dogs[0].z=P.z;showPlace();musicOverride=null}
function dateDone(k){S.talked.date=1;S.stats.dates=(S.stats.dates||0)+1;addHeart('ERIN',2);S.min+=120;homeAgain();toast('DATE NIGHT: '+k+'. ERIN +2 HEARTS');if(dogs[0])dogs[0].say={s:'-_-',t:3};later(()=>toast('LOUIE WAS LEFT HOME. HE HAS NOTES.'),1400)}
function dinerDate(){S.shek-=12;const st=dinerSet(['ERIN','WILL'],{night:1,louie:false,food:'#f8d878',food2:'#e8b070',up:(t,i)=>.1+Math.sin(t*.8+i)*.05}),sh=(w,s,cam)=>({cap:[w,s],sc:'set',night:1,lamps:setLamps('#ffd0a0'),cam:cam||SETCAM.dinerClose,stage:st});
 cut=mkCut([...driveOut('night'),
  {cap:['',"The diner at night. Neon hum, the good booth by the window."],sc:'town',env:'night',cam:t=>[-18+Math.sin(t*.2),2.4,-5,-18,1.6,5,48],stage:t=>{drawCar(-15,.8,1.5708,{})}},
  sh('ERIN',pick(["You order for me. If you get it wrong, we're done. Kidding. Mostly.","Okay. I'm getting the pie. Don't let me get the pie. ...I'm getting the pie."]),SETCAM.diner),
  sh('WILL',pick(["Two slices of cherry. And the fries. For the table.","She'll have the pie. I'll have the pie she doesn't finish."])),
  sh('ERIN',pick(["This is nice. Just us. No Marcus calling.","Remember our first one of these? You talked about a game for an hour.","I love this street. But I love getting off it with you sometimes."])),
  sh('',"Your phone buzzes. MARCUS. You put it face down. Erin notices. Erin smiles.")],()=>{dateDone('THE DINER');give('pie')});}
function movieDate(night){if(night){if(S.shek<16){toast('NOT ENOUGH SHEKELS');return}S.shek-=16}menu=null;const env=night?'night':'day',lamps=()=>{c3Lamp(0,2.6,-5,'#a0b8ff',9,1.2)};
 const st=o=>theaterSet(o),sh=(w,s,o,cam)=>({cap:[w,s],sc:'set',night:1,lamps,cam:cam||SETCAM.theater,stage:st(o||{})});
 const film=pick(['a space movie with a lot of yelling','a romance where everybody is a lighthouse keeper','a dog movie. The dog lives. You checked.','a heist movie where the heist is a sandwich']);
 cut=mkCut([...(night?driveOut('night'):[]),
  {cap:['',night?"The theater. The marquee is missing three letters. It says HEAR SIDE CINEM.":"A matinee. The theater's nearly empty. Perfect."],sc:'town',env,cam:t=>[25+Math.sin(t*.2),2.2,-5,25,2,5,48],stage:t=>{if(night)drawCar(22,.8,1.5708,{})}},
  sh('ERIN',"I picked "+film+". You're going to love it. You're going to sit through it.",{pop:1}),
  sh('',"The lights go down. Erin holds the popcorn. Will holds Erin's hand. Nobody holds the popcorn for Will.",{pop:1},SETCAM.screen),
  sh('',"Forty minutes in, Will is asleep. Fully asleep. Erin watches the whole thing anyway.",{asleep:1}),
  sh('ERIN',pick(["You slept through the best part. I'm telling you all of it in the car.","...He's snoring. In a movie theater. I love this man."]),{asleep:1})],()=>{S.stats.movies=(S.stats.movies||0)+1;if(night)dateDone('THE MOVIES');else{addHeart('ERIN',1);S.min+=120;menu={k:'town',town:1,i:SHOPS.findIndex(s=>s.id==='theater')};toast('MATINEE WITH ERIN. ERIN +1 HEART')}});}
function nightDrive(){musicOverride=TRACKS.find(t=>t.n==='CAR RADIO')||null;
 cut=mkCut([...driveOut('night'),
  {cap:['',"No plan. Just driving. Past the town lights, past the diner, out where the road goes dark."],sc:'town',env:'night',cam:t=>{const x=-30+t*5;return[x-3,1.4,-3.2,x+4,1.1,0,50]},stage:t=>drawCar(-30+t*5,-.8,1.5708,{crew:1,t}),radio:1},
  {cap:['ERIN',pick(["Turn it up. No, this song. THIS song.","We should just keep going. ...We have to feed Louie. Okay, we go back.","I like the street at night from out here. You can see the Lantern from the hill."])],sc:'town',env:'night',cam:t=>[-6+t*.3,1.3,-2.6,-4,1.2,-.8,40],stage:t=>drawCar(-4,-.8,1.5708,{crew:1,t:t*.2}),radio:1},
  {cap:['',"From the hill, the whole street is one warm dot. The Lantern, and every porch light around it."],env:'night',cam:t=>[-30+t*3,9,16,2,2,-4,56],radio:1},
  {cap:['WILL',"...Good drive."],env:'night',cam:t=>{const k=smooth(0,6,t),x=lerp(42,CAR[0],k);return[x+3,1.8,3.6,x,1,-.8,46]},stage:t=>{const k=smooth(0,6,t),x=lerp(42,CAR[0],k);drawCar(x,-.8,-1.5708,{crew:1,t})},noTruck:1,noCar:1,radio:1}],()=>dateDone('A NIGHT DRIVE'));}
function munchiesRun(){S.talked.munch=1;const crew=erinNear();musicOverride=TRACKS.find(t=>t.n==='CAR RADIO')||null;
 const aisle=t=>{c3Box(-5,-.1,-4,5,0,4,'#d8d8e0','#f4f4f8');c3Box(-5,0,-4.2,5,3,-4,'#e8e8f0','#ffffff');[-2.2,0,2.2].forEach((ax,ai)=>{c3Box(ax-.4,0,-3.2,ax+.4,1.7,1,'#d8d8e0','#f4f4f8');for(let j=0;j<4;j++)for(let i=0;i<8;i++)c3Box(ax+.4,.2+j*.4,-3+i*.5,ax+.48,.5+j*.4,-2.6+i*.5,['#e04050','#f8c030','#3878d0','#58c048','#f070a8'][(i+j+ai*2)%5])});
  c3Box(3.4,0,-3.9,4.9,2,-3.3,'#a8d8ff','#e0f4ff',.6);c3Person(-1.1,-.5+Math.sin(t*.6)*.6,0,Object.assign({},WILL_LOOK,{walk:t*.6}));if(crew)c3Person(1.1,.4,Math.PI,Object.assign({},C3ERIN,{arm:.8}))};
 cut=mkCut([{cap:['',pick(["It's late. You need chips. You need them more than you have needed anything.","Late. Something salty. Something sweet. Something blue that glows."])],env:'night',cam:t=>[CAR[0]+3.2,1.8,CAR[1]+4,CAR[0],1,CAR[1],44],noCar:1,stage:t=>drawCar(CAR[0],CAR[1],0,{crew:crew})},
  {cap:['',"The gas station. Open all night. The only light for a mile."],sc:'town',env:'night',cam:t=>[-25+Math.sin(t*.2)*1.5,2.6,-5.5,-25,1.6,1.4,48],stage:t=>drawCar(-24,1.2,1.5708,{})},
  {cap:[crew?'ERIN':'WILL',crew?pick(["We need a basket. Will. Will, we need a basket.","Okay, one each. One. ...Why do you have four."]):"...One of everything. For Louie. Louie doesn't eat chips. For Louie."],sc:'set',night:1,lamps:()=>c3Lamp(0,2.8,-1,'#e8f0ff',8,1.5),cam:t=>[3.6,1.8,2.4,0,.9,-1.4,48],stage:aisle},
  {cap:['',"The cashier has seen it all. The cashier rings up nine snacks and a soda without looking up."],sc:'set',night:1,lamps:()=>c3Lamp(0,2.8,-1,'#e8f0ff',8,1.5),cam:t=>[-3.2,1.6,2,0,1,-1,46],stage:aisle},
  {cap:['',"Home. You eat it all on the couch. Louie gets the crumbs, and the judgement."],sc:'in:home',night:1,cam:t=>[.75,1.5,5.4,3,.8,3.4,50],stage:couchStage(HB.home,crew?['ERIN']:[])}],
  ()=>{give('snack',2);give('nachos');give('soda');S.stats.munchies=(S.stats.munchies||0)+1;S.min+=60;musicOverride=null;P.scene='in:home';P.x=4.4;P.z=3.6;P.ang=-1.5708;camPos=null;dogs[0].scene='in:home';dogs[0].x=3.4;dogs[0].z=5;showPlace();toast('+2 SNACKS  +1 NACHOS  +1 SODA');if(crew)addHeart('ERIN',1)});}
/* the original run into town, now one of the car's options */
function errandRun(){const drive=t=>{const k=smooth(0,6,t),x=lerp(CAR[0],42,k);drawCar(x,.8,1.5708,{crew:1,t})};
 cut=mkCut([{cap:['ERIN',pick(["I'll drive. You navigate. Louie, window.","Got the list? Doesn't matter, I've got the list.","Seatbelts. Louie, that means you."])],env:'day',cam:t=>[CAR[0]+3.2,1.8,CAR[1]+4,CAR[0],1,CAR[1],44],noCar:1,stage:t=>drawCar(CAR[0],CAR[1],0,{crew:1})},
  {cap:['',"Erin drives. The radio's on. Louie rides with his whole head out the window."],env:'day',cam:t=>{const k=smooth(0,6,t),x=lerp(CAR[0],42,k);return[x-4,1.6,4.2,x,1,.8,46]},stage:drive,noTruck:1,noCar:1,radio:1},
  {cap:['',"Town. A diner, a theater, a gas station, the hardware store, and every shop in between."],sc:'town',cam:t=>[-24+t*3.4,3.4,-6,-14+t*3.4,1.6,5,50],stage:t=>{drawCar(-3,.8,1.5708,{});c3Person(-1.2,2.6,0,Object.assign({},C3ERIN));c3Person(-.3,2.6,.2,Object.assign({},WILL_LOOK));c3Dog(-.8,3.2,.3,{sit:1,band:DOGS[0].band})}}],
  ()=>{musicOverride=null;menu={k:'town',town:1,i:0};S.stats.errands=(S.stats.errands||0)+1;if(!S.talked.errand){S.talked.errand=1;addHeart('ERIN',1)}S.min+=40});}
ACH.push(['DATE NIGHT','Go on a date with Erin',()=>(S.stats.dates||0)>=1,15],['REGULARS','Eat at the diner 3 times',()=>(S.stats.diner||0)>=3,15],['SLEPT THROUGH IT','See a movie with Erin',()=>(S.stats.movies||0)>=1,10],['2 AM SNACKS','Go on a munchies run',()=>(S.stats.munchies||0)>=1,10]);
