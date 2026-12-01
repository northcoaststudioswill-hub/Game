/* =====================================================================
   NEW CUTSCENES: Marcus's pitch nights on Will's porch (and how his
   businesses turn out: the plumbing app and the detail shop are cutscenes
   only), Louie's big days (the vet, a bath, meeting Thornback), and the
   street milestones at 10, 30 and 100 days.
   ===================================================================== */
const PORCH=[2,-4.7];
const porchStage=(o)=>t=>{c3Person(PORCH[0]-.7,PORCH[1]-.1,0,Object.assign({},WILL_LOOK,{y:.05,sit:1,up:o&&o.up?o.up(t):.12}));c3Person(PORCH[0]+.7,PORCH[1]-.1,0,Object.assign({},C3ERIN,{y:.05,sit:1,up:.12}));c3Dog(PORCH[0],PORCH[1]+.6,0,{sit:1,up:.2,band:DOGS[0].band});
 c3Person(PORCH[0]+.2,PORCH[1]+3.3,Math.PI,Object.assign({},C3MARC,{arm:.5+Math.abs(Math.sin(t*(o&&o.hype?6:3.5)))*.7,walk:o&&o.walk?t:0}));if(o&&o.prop)o.prop(t)};
const porchCam=[t=>[PORCH[0]+4.8,1.8,PORCH[1]+4,PORCH[0],1,PORCH[1]+1.2,48],t=>[PORCH[0]-1.1,1.7,PORCH[1]+.2,PORCH[0]+.2,1.3,PORCH[1]+3.3,44],t=>[PORCH[0]-2.2,1.3,PORCH[1]+2.6,PORCH[0]+.1,.9,PORCH[1],42]];
const PITCHES=[
 {k:'app',n:'FLOW PROS: THE APP',biz:1,p:["Okay. Okay okay okay. Picture this. An app.","You need a plumber, you tap the app. The app taps me. I tap the van. Derek drives.","It's called FLOW PROS. The logo is a little toilet. Wearing sunglasses."]},
 {k:'detail',n:'FLOW PROS DETAILING',biz:1,p:["Bro. Every car on this street is dirty. EVERY car.","The van. The truck. The Yukon. Erin's car. I wash them. I wax them. I supervise the shine.","FLOW PROS DETAILING. Same logo. The toilet's holding a sponge now."]},
 {k:'river',n:'THE LAZY RIVER',p:["A lazy river. Around the WHOLE street.","Dews as lifeguards. Embers keep it warm. Ranger does tickets.","I already asked the HOA. There is no HOA. That's a yes."]},
 {k:'daycare',n:'SIX DOG DAYCARE',p:["Dog daycare. I already have six dogs. That's basically staff.","Prince runs security. Cheech runs nap time. Diesel is... on his way.","Louie can come. Louie can be management."]},
 {k:'podcast',n:'SEE ONE, SEND ONE: THE PODCAST',p:["A podcast. About plumbing. And life. Mostly plumbing.","Episode one: what is a pipe, really.","You're the co-host. You don't talk. You just go 'huh.'"]},
 {k:'water',n:'ARTISANAL POND WATER',p:["Bottled pond water. Artisanal. From the pond. Twelve shekels.","It's got minerals. It's got lily pad. It's got a little fish sometimes, that's a bonus.","Ranger says don't drink it. That's marketing, bro."]}];
const pitchDay=d=>d>=3&&d%5===3;
function nextPitch(){const done=S.pitched||[];return PITCHES.find(p=>!done.includes(p.k))||pick(PITCHES);}
on('tick',()=>{const h=hour();if(!pitchDay(S.day))return;
 if(h>=15&&!S.talked.pitchChat){S.talked.pitchChat=1;chatPost('MARCUS','porch. ur porch. 7pm');chatPost('MARCUS','big announcement. dont tell derek. derek knows')}
 if(h<19||h>=21.5||S.talked.pitch||cut||modalOn())return;const near=P.scene==='in:home'||(P.scene==='out'&&Math.hypot(P.x-PORCH[0],P.z-PORCH[1])<9);if(!near)return;
 S.talked.pitch=1;const pt=nextPitch();const env=h<20?'dusk':'night',sh=(w,s,ci,o)=>({cap:[w,s],env,cam:porchCam[ci],stage:porchStage(o)});
 cut=mkCut([sh('',"Pitch night. Marcus is on your porch. He has a whiteboard. Nobody knows where he got the whiteboard.",0,{walk:1,prop:t=>{c3Push();c3T(PORCH[0]+1.3,0,PORCH[1]+3.6);c3Box(-.5,0,-.03,-.46,1.5,.03,'#888898');c3Box(.46,0,-.03,.5,1.5,.03,'#888898');c3Box(-.55,.8,-.04,.55,1.5,.02,'#ffffff','#ffffff');c3Box(-.4,1.1,.02,.3,1.15,.03,'#3878d0');c3Pop()}}),
  sh('MARCUS',pt.p[0],1,{hype:1}),sh('MARCUS',pt.p[1],1,{hype:1}),sh('ERIN',pick(["...Okay. I have questions.","Marcus. Babe. Who is the customer.","Is this the one from the FaceTime? It's the one from the FaceTime."]),2,{}),sh('MARCUS',pt.p[2],1,{hype:1}),
  sh('MARCUS',pt.n+". Bro. Are you in or are you in?",0,{hype:1,up:t=>.15+Math.sin(t*2)*.05})],
  ()=>{(S.pitched||(S.pitched=[])).push(pt.k);S.stats.pitches=(S.stats.pitches||0)+1;addHeart('MARCUS',1);
   choose(pt.n,[{l:'BACK IT',r:'₪20',off:S.shek<20?'NEED ₪20':0,f:()=>{S.shek-=20;bizQ(pt,1);say('MARCUS',"BRO. You're an investor now. That's like a J but rich.")}},
    {l:'JUST LISTEN',f:()=>{bizQ(pt,0);say('MARCUS',pick(["That's fair. That's a J move, but it's fair.","You'll be back. They always come back."]));jCall('didn\'t back '+pt.n.toLowerCase())}}])});});
function bizQ(pt,backed){(S.biz||(S.biz=[])).push({k:pt.k,day:S.day+2,backed});}
/* two days later: how it went. The app and the detail shop get their own scenes. */
on('tick',()=>{if(!S.biz||!S.biz.length||cut||modalOn()||hour()<10||P.scene!=='out')return;const q=S.biz.find(b=>b.day<=S.day);if(!q)return;S.biz=S.biz.filter(b=>b!==q);
 const win=Math.random()<.5,pt=PITCHES.find(p=>p.k===q.k),pay=()=>{if(q.backed&&win){S.shek+=50;toast(pt.n+' PAID OFF. +₪50')}else if(q.backed)toast(pt.n+' DID NOT PAY OFF. THE ₪20 IS GONE. LIKE A J.');(S.bizLog||(S.bizLog=[])).unshift(pt.n+(win?': WORKED':': DID NOT'))};
 if(q.k==='app')cut=mkCut(appScene(win),pay);else if(q.k==='detail')cut=mkCut(detailScene(win),pay);
 else{chatPost('MARCUS',win?{river:'lazy river update: ranger sold 40 tickets. to sprouts. we are rich in sprouts',daycare:'daycare update: 3 clients. all of them are diesel',podcast:'podcast update: 9 listeners. 8 are my mom',water:'pond water update: sold out. it was 3 bottles'}[q.k]:{river:'lazy river update: it is a ditch. a wet ditch',daycare:'daycare update: prince fired me',podcast:'podcast update: i recorded 4 hours. the mic was off',water:'pond water update: ranger called someone. we are done'}[q.k]);pay()}});
function appScene(win){const ph=t=>{c3Glow(VAN[0]+.95,1.35,VAN[1]+2.45,.22,'#80c8ff',.9)},M=t=>c3Person(VAN[0]+1.2,VAN[1]+2.3,Math.PI+.3,Object.assign({},C3MARC,{arm:1.2,up:-.25}));
 const sh=(w,s,o)=>({cap:[w,s],env:'day',cam:t=>[VAN[0]+3.6,1.7,VAN[1]+5.6,VAN[0]+.6,1.1,VAN[1]+1.4,44],van:2,stage:t=>{M(t);ph(t);if(o)o(t)}});
 return win?[sh('',"MEANWHILE, AT FLOW PROS: the app is live. The logo is a toilet in sunglasses. It has 4.8 stars."),sh('MARCUS',"Bro. BRO. Forty-one jobs. FORTY-ONE. The app is a genius. I'm a genius. Derek, start the van."),
   sh('DEREK',"Already started. I drive the van. Now I drive it for an app."),sh('',"Most of the 4.8 stars are from Marcus's mom. Some of them are real. Flow Pros is busy for a week.")]
  :[sh('',"MEANWHILE, AT FLOW PROS: the app is live. Every call goes to Marcus's personal phone. All of them."),sh('MARCUS',"Bro. 212 calls. One guy wants a pizza. One guy is Louie. How is Louie calling me."),
   sh('DEREK',"...I could drive the van somewhere quiet."),sh('',"Flow Pros: The App is down for maintenance. The toilet in sunglasses looks sad.")];}
function detailScene(win){const L=[[-6,'van'],[-1.4,'truck'],[3.4,'yukon'],[7.6,'car']],stage=t=>{for(const [x,k] of L){if(k==='van')c3Van(2,0,time,{pos:[x,-.8,1.5708]});else if(k==='truck')drawTruck(x,-.8,1.5708,false,0);else if(k==='yukon')drawYukon(x,-.8,1.5708,false);else drawCar(x,-.8,1.5708,{})}
  const mx=lerp(-6,7.6,(Math.sin(t*.25)+1)/2);c3Person(mx,1.2,Math.PI,Object.assign({},C3MARC,{arm:.6+Math.abs(Math.sin(t*7))*.6,walk:t}));for(let i=0;i<10;i++){const q=((t*.4+i/10)%1);c3Puff(mx+Math.sin(i*2.1)*.9,.6+q*1.6,.4+Math.cos(i*1.3)*.4,.12+q*.18,.6*(1-q))}
  DOGS.slice(1,4).forEach((d,i)=>c3Dog(-3+i*4,2.4,2.8,{col:d.col,col2:d.col2,band:d.band,s:d.s,sit:1,up:.3}));if(!win)c3Dog(5.4,1.4,0,{col:DOGS[6].col,col2:DOGS[6].col2,band:DOGS[6].band,s:DOGS[6].s,sit:1,up:.1})};
 const sh=(w,s,cam)=>({cap:[w,s],env:'day',noVan:1,noTruck:1,noCar:1,cam:cam||(t=>[-9+t*.8,2.4,6.2,-3+t*.8,1,-.8,48]),stage});
 return win?[sh('',"MEANWHILE, ON THE STREET: FLOW PROS DETAILING is open. The van, the truck, the Yukon and Erin's car, lined up."),sh('MARCUS',"Wax on. Wax on. There is no wax off, bro. Only wax on."),
   sh('',"Two hours later every car on Hearthside Street shines like the Lantern. Mama calls it 'actually nice.' Marcus frames the text.",t=>[2,1.6,5.4,0,1,-.8,52])]
  :[sh('',"MEANWHILE, ON THE STREET: FLOW PROS DETAILING is open. The van, the truck, the Yukon and Erin's car, lined up."),sh('MARCUS',"Okay. Okay. Who put Diesel in the bucket. Diesel. DIESEL. He's not getting out. He lives there now."),
   sh('',"The truck is clean on one side. The Yukon is clean on the other. Erin's car has a paw print on the hood. In wax.",t=>[2,1.6,5.4,0,1,-.8,52])];}

/* ---------- Louie's big days ---------- */
const VET_LOOK={cap:'#3a2418',capL:'#5a3828',coat:'#f4f4f8',coatL:'#ffffff',legs:'#3878c0',skin:'#c89068',kind:'will'};
function vetSet(o){return t=>{c3Box(-5,-.1,-4,5,0,4,'#c8e0e0','#e8f4f4');c3Box(-5,0,-4.2,5,3,-4,'#d8ecec','#f4ffff');c3Box(-5.2,0,-4,-5,3,4,'#c8e0e0','#e8f8f8');c3Box(5,0,-4,5.2,3,4,'#c8e0e0','#e8f8f8');c3Box(-1,0,-1.8,1,.85,-.9,'#a8b0b8','#e0e8f0');c3Box(-1.05,.85,-1.85,1.05,.9,-.85,'#e8f0f4','#ffffff');
 c3Box(2.6,0,-3.9,3.6,1.8,-3.4,'#c8d0d8','#e8f0f4');c3Box(-3.4,1.4,-4,-2,2.2,-3.95,'#f8e060','#fff8a0',.3);
 c3Dog(0,-1.35,o.flip?Math.sin(t*3)*.5:.4,{y:.9,sit:o.sit,up:o.up!==undefined?o.up:.2,band:DOGS[0].band});c3Person(0,-2.6,0,Object.assign({},VET_LOOK,{arm:.9}));c3Person(-1.4,-.4,-2.2,Object.assign({},WILL_LOOK,{up:.1}));if(!coop)c3Person(1.4,-.4,2.2,Object.assign({},C3ERIN,{up:.1}));else c3Person(1.4,-.4,2.2,Object.assign({},C3ERIN,{up:.1}))}}
function vetDay(){S.seen.vet=1;const lamps=()=>c3Lamp(0,2.6,-1,'#f0ffff',7,1.4),sh=(w,s,o,cam)=>({cap:[w,s],sc:'set',lamps,cam:cam||(t=>[2.6,1.8,1.4,0,1,-1.6,46]),stage:vetSet(o||{})});
 cut=mkCut([{cap:['ERIN',"Louie. Louie, it's the car. It's a fun car. It's not going to the vet. ...It's going to the vet."],env:'day',cam:t=>[CAR[0]+3.2,1.8,CAR[1]+4,CAR[0],1,CAR[1],44],noCar:1,stage:t=>drawCar(CAR[0],CAR[1],0,{crew:1})},
  sh('',"The vet. Louie makes himself as heavy as a dog can be. He weighs four hundred pounds now.",{sit:1,up:-.3}),
  sh('',"Ears, teeth, paws. He takes it like a soldier. A soldier who is screaming.",{flip:1,up:.5}),
  sh('',"The vet says Louie is 'very healthy' and 'extremely dramatic'. She gives him a treat. He forgives everyone.",{sit:1,up:.4},t=>[2,1.6,1.2,0,1.1,-1.5,44]),
  {cap:['ERIN',"Good boy. Best boy. You were so brave. You were not brave. You're perfect."],env:'day',cam:t=>{const k=smooth(0,6,t),x=lerp(42,CAR[0],k);return[x+3,1.8,3.6,x,1,-.8,46]},stage:t=>{const k=smooth(0,6,t),x=lerp(42,CAR[0],k);drawCar(x,-.8,-1.5708,{crew:1,t})},noCar:1,noTruck:1}],
  ()=>{bumpDog(dogs[0],2);give('treat');S.min+=120;toast('LOUIE: VERY HEALTHY. EXTREMELY DRAMATIC. +1 DOG TREAT');P.scene='out';P.x=CAR[0]-1.4;P.z=-2.6;P.ang=0;camPos=null;dogs[0].scene='out';dogs[0].x=P.x-1;dogs[0].z=P.z;showPlace()});}
function bathDay(){S.seen.bath=1;const tub=(t,o)=>{c3Push();c3T(8.6,0,4.8);c3Box(-.9,0,-.5,.9,.6,.5,'#e8e8f0','#ffffff');c3Box(-.8,.5,-.4,.8,.55,.4,'#88c8f0','#c8e8ff',.3);c3Pop();
  c3Dog(8.6,4.8,Math.sin(t*(o.shake?18:1))*(o.shake?.4:.2),{y:o.out?0:.25,s:o.wet?.78:1,sit:!o.out,up:o.up||0,band:DOGS[0].band,col:o.wet?'#c87830':'#e89040'});if(!o.out)for(let i=0;i<7;i++){const q=((t*.3+i/7)%1);c3Puff(8.6+Math.sin(i*2.3)*.7,.6+q*.8,4.8+Math.cos(i*1.9)*.35,.1+q*.15,.7*(1-q))}
  if(o.shake)for(let i=0;i<12;i++){const a2=i/12*6.283+t;c3Box(8.6+Math.cos(a2)*(.6+(t*2)%1),.6,4.8+Math.sin(a2)*(.6+(t*2)%1),8.64+Math.cos(a2)*(.6+(t*2)%1),.64,4.84+Math.sin(a2)*(.6+(t*2)%1),'#88c8f0','#c8e8ff',.6)}
  c3Person(7.6,4.3,1.9,Object.assign({},WILL_LOOK,{arm:Math.abs(Math.sin(t*5))*.9}));c3Person(9.6,4.4,-1.9,Object.assign({},C3ERIN,{arm:Math.abs(Math.sin(t*5+1))*.9}))};
 const sh=(w,s,o,cam)=>({cap:[w,s],sc:'in:home',cam:cam||(t=>[8.6,2,7.6,8.6,.6,4.6,46]),stage:t=>tub(t,o||{})});
 cut=mkCut([sh('',"Bath day. Louie knows. Louie has always known. He's under the bed. He's been under the bed since breakfast.",{out:1,up:-.4}),
  sh('',"He's in. He's betrayed. He looks at Will like Will sold him to Marcus.",{up:-.3}),sh('',"Wet Louie is half the size of regular Louie. Nobody says it. Everybody sees it.",{wet:1,up:.1},t=>[8.6,1.3,6.4,8.6,.6,4.8,40]),
  sh('',"He shakes. On everyone. On purpose. Twice.",{wet:1,out:1,shake:1}),sh('ERIN',"...Okay. He smells like the good shampoo. He's perfect. He's furious. He's perfect.",{out:1,up:.3})],()=>{bumpDog(dogs[0],1);addHeart('ERIN',1);S.min+=60;toast('LOUIE IS CLEAN. LOUIE IS NOT SPEAKING TO YOU.')});}
function thornMeet(){S.seen.thornMeet=1;const sh=(w,s,o,cam)=>({cap:[w,s],env:'night',thornUp:1,cam:cam||(t=>[THORN[0]+5.2,2.3,THORN[1]+5.6,THORN[0]-.2,1,THORN[1]+.6,48]),stage:t=>{const k=o.k!==undefined?o.k:smooth(0,4,t);c3Dog(lerp(THORN[0]+2.6,THORN[0]+.9,k),lerp(THORN[1]+2.4,THORN[1]+1.1,k),-2.4,{walk:k<1?t:0,sit:k>=1,up:o.up||.3,band:DOGS[0].band});c3Person(THORN[0]+2.8,THORN[1]+3.2,-2.5,Object.assign({},WILL_LOOK,{up:.15}))}});
 cut=mkCut([sh('',"Louie has never been afraid of anything bigger than him. Tonight he walks right up to Thornback.",{}),sh('',"Thornback lowers his huge head. Louie sniffs it. Once. Twice. A long one.",{k:1,up:.5}),
  sh('THORNBACK',"...Small guardian. Hello. You keep watch too, I think.",{k:1,up:.6},t=>[THORN[0]+3.4,1.5,THORN[1]+3.8,THORN[0]+.2,1.1,THORN[1]+.6,44]),sh('',"Louie boops him on the nose. Thornback allows it. They are friends now. It is decided.",{k:1,up:.7})],
  ()=>{bumpDog(dogs[0],1);addHeart('THORNBACK',1);toast('LOUIE AND THORNBACK ARE FRIENDS NOW. IT IS DECIDED.')});}
on('tick',()=>{if(cut||modalOn())return;const h=hour(),L=dogs[0];
 if(!S.seen.vet&&S.day>=4&&h>=10&&h<13&&(P.scene==='in:home'||(P.scene==='out'&&Math.hypot(P.x-CAR[0],P.z-CAR[1])<10))&&erinNear()&&L.scene===P.scene){vetDay();return}
 if(!S.seen.bath&&S.day>=7&&h>=16&&h<19&&P.scene==='in:home'&&L.scene==='in:home'&&erinNear()){bathDay();return}
 if(!S.seen.thornMeet&&h>=19&&P.scene==='out'&&L.scene==='out'&&Math.hypot(P.x-THORN[0],P.z-THORN[1])<7){thornMeet();return}});

/* ---------- street milestones: 10, 30 and 100 days ---------- */
const MILES=[10,30,100];
on('tick',()=>{const M=MILES.find(m=>S.day>=m&&!(S.seen['ms'+m]));if(!M)return;const h=hour();
 if(h>=12&&!S.talked['msChat'+M]){S.talked['msChat'+M]=1;chatPost('ERIN',M+' days on the street today. lantern tonight. everybody\'s coming');later(()=>chatPost('MARCUS','i am bringing the speaker. and a cake. the cake is a burger'),900)}
 if(h<20.5||cut||modalOn())return;S.seen['ms'+M]=1;
 const crew=['ERIN','MARCUS','SAV','RANGER'],stage=t=>{const pos=[[-1.3,11.2,2.6],[.3,11.6,3.2],[3.8,11.2,3.6],[5.4,10.2,4],[-.8,10.6,2.8]];
   c3Person(LANTERN[0]-2.6,LANTERN[1]+2.6,2.4,Object.assign({},WILL_LOOK,{up:.3}));crew.forEach((id,i)=>{const p=pos[i];c3Person(LANTERN[0]+p[0]-2,p[1],p[2],Object.assign({},LOOK[id],{up:.3,arm:id==='MARCUS'?Math.abs(Math.sin(t*3))*.6:0}))});
   c3Dog(LANTERN[0]-1.8,LANTERN[1]+3.4,2.8,{sit:1,up:.35,band:DOGS[0].band});DOGS.slice(1).forEach((d,i)=>c3Dog(LANTERN[0]+2+i*.6,LANTERN[1]+3.4+(i%2)*.4,3.4,{col:d.col,col2:d.col2,band:d.band,s:d.s,sit:1,up:.3}));
   for(let k=0;k<10;k++){const a=k*.63+.2,rr=4+(k%3)*.4;c3Sprout(LANTERN[0]+Math.cos(a)*rr,LANTERN[1]+Math.sin(a)*rr*.8,k,{ang:Math.atan2(-Math.cos(a),-Math.sin(a)),hop:Math.abs(Math.sin(t*5+k))*.15})}};
 const cam=t=>{const a=1.1+t*.05;return[LANTERN[0]+Math.cos(a)*9.5,3.2,LANTERN[1]+Math.sin(a)*9.5,LANTERN[0],2,LANTERN[1],52]},sh=(w,s)=>({cap:[w,s],env:'night',thornUp:1,cam,stage});
 const T={10:["Ten days on Hearthside Street. The whole crew, around the Lantern.","Ten days. Feels like a hundred. In a good way. Mostly.","Ten days, bro. TEN. I've known you for ten days? No. I've known you for years. But on THIS street, ten."],
  30:["Thirty days. A whole month of this street. The Lantern burns a little brighter tonight. Or everybody's just happy.","A month. Louie owns the street now. We just live on it.","Thirty days and Derek has moved the van zero feet. Forty, once. For a delivery."],
  100:["One hundred days on Hearthside Street. The sprouts came. Thornback is awake. Nobody is going anywhere.","A hundred days. I'd do every one of them again. Even the one with the bath.","A hundred days, bro. We should do something. A business. A lazy river. ...Or this. This is good."]}[M];
 cut=mkCut([sh('',T[0]),sh('ERIN',T[1]),sh('MARCUS',T[2]),sh('SAV',M===100?"Real talk. Best block I've ever lived on. Best block I've ever sold on. And I didn't sell any of it.":"You good? For real? ...Yeah. Me too. Hydrate."),sh('RANGER',"Thornback's awake. He says this is the warmest the street's ever been."),
  {cap:['',"Will looks around the circle. The Lantern hums. Louie falls asleep on his foot. A good night."],env:'night',thornUp:1,cam:t=>[LANTERN[0]-4.6,1.6,LANTERN[1]+5.4,LANTERN[0]-2,1.2,LANTERN[1]+2.4,44],stage}],
  ()=>{const pay={10:25,30:60,100:200}[M];S.shek+=pay;['ERIN','MARCUS','SAV','RANGER','THORNBACK'].forEach(id=>addHeart(id,1));toast(M+' DAYS ON HEARTHSIDE STREET. +₪'+pay);
   P.scene='out';P.x=LANTERN[0]-2.6;P.z=LANTERN[1]+3.4;P.ang=Math.PI;camPos=null;dogs[0].scene='out';dogs[0].x=P.x+.8;dogs[0].z=P.z+.4;showPlace()});});
ACH.push(['INVESTOR','Back one of Marcus\'s businesses',()=>(S.bizLog||[]).length>=1,15],['TEN DAYS','Spend 10 days on Hearthside Street',()=>!!S.seen.ms10,20],['A MONTH','Spend 30 days on Hearthside Street',()=>!!S.seen.ms30,40],['ONE HUNDRED','Spend 100 days on Hearthside Street',()=>!!S.seen.ms100,100]);
