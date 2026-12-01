/* =====================================================================
   SESH 2.0 AND WEATHER: rainy days (the garden waters itself, the street
   goes grey and cozy), new sesh spots (the truck bed, the van late at
   night, the back porch in the rain, the dab nook), and game night: Will,
   Erin and Marcus on the couch, Marcus trash-talks and loses.
   ===================================================================== */
/* ---------- rain ---------- */
const rainNow=()=>!!(opts.wx!==0&&S&&S.wx&&S.wx.day===S.day&&S.wx.k==='rain'&&hour()>=S.wx.a&&hour()<S.wx.b);
on('day',()=>{const r2=S.day>2&&Math.random()<.22;S.wx=r2?{day:S.day,k:'rain',a:pick([7,9,12]),b:pick([18,21,26])}:{day:S.day,k:'clear'};if(r2)later(()=>chatPost('ERIN',pick(["rain today. perfect couch day","it's raining!! louie refuses to go out","rain. the garden's happy. louie isn't"])),1200)});
on('tick',()=>{if(!rainNow())return;let any=0;S.plots.forEach(p=>{if(p.st>0&&p.st<3&&!p.wet){p.wet=true;any=1}});if(S.grow&&S.grow.st>0&&S.grow.st<4&&!S.grow.wet){S.grow.wet=true;any=1}
 if(any&&!S.talked.rainWater){S.talked.rainWater=1;toast("IT'S RAINING. THE GARDEN WATERS ITSELF.")}});
on('env',v=>{if(!rainNow()&&!(v&&v.rain))return;const E=c3EN,gr=[110,118,132],mx=(a,k)=>[lerp(a[0],gr[0]*(a[0]+a[1]+a[2])/360,k),lerp(a[1],gr[1]*(a[0]+a[1]+a[2])/360,k),lerp(a[2],gr[2]*(a[0]+a[1]+a[2])/360,k)];
 E.sky=[mx(E.sky[0],.7),mx(E.sky[1],.7)];E.fog=mx(E.fog,.6);E.sun=E.sun.map(v=>v*.45);E.amb=E.amb.map(v=>v*.92);E.ff=Math.min(E.ff,70);E.fn=Math.min(E.fn,18);});
function drawRain(k){const n=Math.round(70*(k||1));g.strokeStyle='rgba(200,215,240,.45)';g.lineWidth=1;g.beginPath();for(let i=0;i<n;i++){const sx=(i*73.13+time*40*(1+(i%3)*.2))%(W+40)-20,sy=(i*41.7+time*260*(1+(i%4)*.15))%(H+20)-10;g.moveTo(sx,sy);g.lineTo(sx-3,sy+9)}g.stroke();r('rgba(40,52,74,.14)',0,0,W,H);}
on('overlay',()=>{if(P.scene==='out'&&rainNow())drawRain(1);else if(inside()&&rainNow()){r('rgba(40,52,74,.08)',0,0,W,H)}});
on('cutFrame',s=>{if(s.rain||(rainNow()&&(s.sc||'out')==='out'&&!s.env))drawRain(1)});
/* everyone has something to say about it */
['ERIN','MARCUS','SAV','RANGER','DEREK'].forEach(id=>{const L=LINES[id];L.rain={ERIN:["Rain day. Blanket, couch, Louie. That's the whole plan.","The garden's so happy. Listen to it."],MARCUS:["Bro. It's wet. Everything's wet. The dogs are VERY wet.","Rain's good for business. Gutters, bro. Gutters."],
 SAV:["Rain's bad for showings. Good for the studio. Hydrate. Ha. Get it.","No showings today. Just me and the beat."],RANGER:["Good rain. The woods needed it.","Sprouts love the rain. Watch the LEAF ones."],DEREK:["...Van's got a good roof. Told you."]}[id]});
const talkTo0=talkTo;talkTo=function(id){if(rainNow()&&LINES[id]&&LINES[id].rain&&!asleep(id,hour())&&Math.random()<.45&&S.talked[id]){hook('talk',id);say(id,pick(LINES[id].rain));return}talkTo0(id)};

/* ---------- new sesh spots ---------- */
Object.assign(SPOTS,{
 TRUCKBED:{n:"THE TRUCK BED",sc:'out',host:'MARCUS',need:['MARCUS'],allow:['MARCUS','ERIN'],truck:1,seats:[[TRUCK[0]-.42,TRUCK[1]-1.1,1.5708,1.15,1],[TRUCK[0]+.42,TRUCK[1]-1.5,-1.5708,1.15,1],[TRUCK[0]-.42,TRUCK[1]-1.9,1.5708,1.15,1],[TRUCK[0]+1.6,TRUCK[1]-1.2,-1.2,undefined,0]],center:[TRUCK[0],2,TRUCK[1]-1.4],dogs:1,
  cams:[t=>[TRUCK[0]+3.6,2.6,TRUCK[1]+.8-t*.05,TRUCK[0],1.4,TRUCK[1]-1.4,46],t=>[TRUCK[0]-3.2,2.2,TRUCK[1]-3.6,TRUCK[0],1.4,TRUCK[1]-1.2,44]],set:["The bed of Marcus's truck. Tailgate down. The dogs know this is not for them.","Sitting in the truck bed in Marcus's driveway. The truck isn't going anywhere. Neither are you."]},
 VANLATE:{n:"THE VAN, LATE",sc:'out',env:'night',host:'DEREK',allow:['DEREK','MARCUS'],need:['DEREK'],seats:[[VAN[0]+.4,VAN[1]+1.9,Math.PI,undefined,0],[VAN[0]+1.2,VAN[1]+2,Math.PI+.4,undefined,0]],center:[VAN[0]-.4,1.6,VAN[1]+1],
  van:1,late:1,cams:[t=>[VAN[0]+3.6-t*.06,1.7,VAN[1]+6,VAN[0]-.6,1.2,VAN[1]+.8,40],t=>[VAN[0]-3.4,1.6,VAN[1]+4.2,VAN[0]-.2,1.1,VAN[1]+.8,42]],set:["Two in the morning, in the van. The dome light's the only light on the street.","Late. The van radio's on so low it's basically a feeling."]},
 PORCH:{n:"THE BACK PORCH",sc:'out',allow:['ERIN','MARCUS'],rain:1,seats:[[1.3,-10.35,Math.PI,.12,1],[2.1,-10.35,Math.PI,.12,1],[2.9,-10.35,Math.PI,.12,1],[3.8,-10.8,Math.PI-.6,undefined,0]],center:[2.1,1.5,-10.6],
  cams:[t=>[2.1+Math.sin(t*.1)*1.2,1.5,-13.6,2.1,1,-10.3,46],t=>[5.2,1.6,-12.4,2.1,1,-10.4,44]],set:["The back porch, in the rain. It's loud on the roof. It's quiet everywhere else.","Rain on the back porch. The garden's drinking. You're drinking too. Water. Mostly water."]},
 NOOK:{n:"THE DAB NOOK",sc:'in:home',allow:['ERIN','MARCUS'],req:()=>!!(S.built||{}).nook,seats:[[7.85,1.75,Math.PI*.75,.05,1],[7.2,2.6,Math.PI*.9,.05,1],[8.6,2.7,-Math.PI*.8,.05,1],[6.6,1.9,Math.PI*.6,undefined,0]],center:[7.9,1.4,1.6],
  cams:[t=>[6,2,4.6,7.9,.9,1.4,46],t=>[9.4,1.6,4.2,7.8,.9,1.6,42]],set:["The dab nook Marcus built. Rig shelf, lava lamp, string lights. It's a lot. It's perfect.","The nook. Marcus calls it 'the office.' It is not an office."]}});
SPOTKEYS.push('TRUCKBED','VANLATE','PORCH','NOOK');
const seshStage0=seshStage;seshStage=function(spot,crew,shot){const st=seshStage0(spot,crew,shot),sp=SPOTS[spot];return t=>{if(sp.truck){drawTruck(TRUCK[0],TRUCK[1],0,false,0);c3Box(TRUCK[0]-.85,.5,TRUCK[1]-2.6,TRUCK[0]+.85,.6,TRUCK[1]-2.2,'#284878','#5080b8')}if(sp.late)c3Glow(VAN[0]-.3,1.6,VAN[1]+.4,1,'#ffe8b0',.5);st(t)}};
const genSesh0=genSesh;genSesh=function(spot,crew,after){genSesh0(spot,crew,after);const sp=SPOTS[spot];if(cut)cut.shots.forEach(s=>{if(sp.truck)s.noTruck=1;if(sp.rain)s.rain=1})};
randomSesh=(function(rs0){return function(){const h=hour(),keys=SPOTKEYS.filter(k=>{const sp=SPOTS[k];if(sp.req&&!sp.req())return false;if((k==='VAN'||k==='VANLATE')&&asleep('DEREK',h))return false;if(k==='TRUCKBED'&&!truckHere())return false;return true});
 const save0=SPOTKEYS.slice();SPOTKEYS.length=0;SPOTKEYS.push(...keys);try{rs0()}finally{SPOTKEYS.length=0;SPOTKEYS.push(...save0)}}})(randomSesh);
/* where you can start them yourself */
on('objsOut',out=>{if(truckHere()&&hour()>=18)out.push({k:'truckbed',x:TRUCK[0]+1.3,z:TRUCK[1]-1.6,r:1.1,label:'TAILGATE'});if(rainNow())out.push({k:'porch',x:2.1,z:-10.9,r:1,label:'BACK PORCH',h:HB.home})});
on('use',o=>{if(o.k==='truckbed'){if(!people('out').some(n=>n.id==='MARCUS')&&!truckHere()){say(null,"Marcus's truck. He's not around.");return true}const f=friendsHere();
  if(f.includes('RUBY')){say('MAMA',"Not with Ruby here. Absolutely not.");return true}genSesh('TRUCKBED',['WILL','MARCUS',...(f.includes('ERIN')||erinNear()?['ERIN']:[])]);return true}
 if(o.k==='porch'){if(friendsHere().includes('RUBY')){say('MAMA',"Not with Ruby here. Absolutely not.");return true}genSesh('PORCH',['WILL',...(erinNear()?['ERIN']:[])]);return true}return false});
/* the van after midnight is its own spot */
const vanHang0=vanHang;vanHang=function(){if(hour()>=24&&!asleep('DEREK',hour())){if(!S.talked.van){S.talked.van=1;addHeart('DEREK',1)}genSesh('VANLATE',['WILL','DEREK',...(people('out').some(p=>p.id==='MARCUS')?['MARCUS']:[])]);return}vanHang0()};
function nookMenu(){const f=friendsHere();choose('THE DAB NOOK',[{l:'DAB SESH IN THE NOOK',off:f.includes('RUBY')?'NOT WITH RUBY HERE':chill>150?"YOU'RE GOOD. WATER.":0,f:()=>genSesh('NOOK',['WILL',...f.filter(id=>SPOTS.NOOK.allow.includes(id))])},
 {l:'LOOK AT THE RIGS',f:()=>{const own=['bubbler',...(S.owned||[]).filter(q=>q.startsWith('rig:')).map(q=>q.slice(4)).filter(q=>q!=='bubbler')];say(null,['The rig shelf: '+own.map(k=>RIGS[k].n).join(', ')+'.','Marcus put a sticker on it that says SEE ONE SEND ONE.'])}}]);}

/* ---------- game night: Marcus comes over, trash-talks, loses ---------- */
const gameNightDay=d=>d>=2&&d%6===4;
const SM1=SCHED.MARCUS;SCHED.MARCUS=(h,d)=>{if(gameNightDay(d)&&h>=20&&h<23.5)return['in:home',3.25,2.75];return SM1(h,d)};
on('tick',()=>{if(gameNightDay(S.day)&&hour()>=17&&!S.talked.gnChat){S.talked.gnChat=1;chatPost('MARCUS','GAME NIGHT. ur place. 8pm');chatPost('MARCUS','i have been practicing. u are not ready');later(()=>chatPost('ERIN','he has not been practicing'),1500)}});
const games0=CUTS.games;CUTS.games=f=>{if(!(gameNightDay(S.day)&&f.includes('MARCUS')&&P.scene==='in:home'))return games0(f);
 const h=curHouse(),crew=f.includes('ERIN')||coop?['MARCUS','ERIN',...f.filter(id=>id!=='MARCUS'&&id!=='ERIN')]:f,st=couchStage(h,crew,{pads:1}),cam=t=>[1.5+Math.sin(t*.2)*.3,2.1,6.6,2.6,.85,3.4,50],close=t=>[1.2,1.2,2.4,3.25,1.05,2.75,40],sh=(w,s,c)=>({cap:[w,s],sc:P.scene,cam:c||cam,stage:st,tv:1});
 const L=[sh('',"Game night. Marcus brought his own controller. He calls it 'the tournament controller.' It's a regular controller."),
  sh('MARCUS',pick(["Best of three. Loser's a J. Winner's a legend. I'm the legend. Let's go.","I've been practicing, bro. In my head. That counts."]),close),
  sh('',"ROUND ONE. Erin takes it without looking up from her phone."),sh('MARCUS',pick(["That doesn't count. My thumb slipped. My whole hand slipped.","Lag. That was lag. We're on the same couch, but that was lag."]),close),
  sh('',"ROUND TWO. Will wins on the last hit. Louie barks once, which counts as a cheer."),sh('MARCUS',pick(["Bro. BRO. I let you win. For your confidence. You're welcome.","Okay that's two J's. That's a J for each of you. That's the rules."]),close),
  sh('ERIN',pick(["Marcus. Babe. You're 0 and 2.","Want to play the one with the dogs? You might win that one. You might not."])),
  sh('',"Marcus calls a rematch. Marcus loses the rematch. Marcus calls himself a J. It's the first time anyone has seen it.")];
 later(()=>{S.stats.marcusLosses=(S.stats.marcusLosses||0)+1},100);return L;};
ACH.push(['RAIN DAY','Sesh on the back porch in the rain',()=>!!(S.seshSpots&&S.seshSpots.PORCH),15],['MARCUS IS A J',"Beat Marcus at game night",()=>(S.stats.marcusLosses||0)>=1,15]);
