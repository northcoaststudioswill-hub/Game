/* =====================================================================
   SESH GENERATOR: 12 places to smoke on and around the street, and a
   little grammar per character, so every sesh is a new live 3D scene:
   who's there, who hits, what they think about, who calls who a J.
   ===================================================================== */
const SV={/* the voices */
 WILL:{open:["Sesh? Sesh.","I just shipped something. That's a sesh.","Okay. One. Then I'm going back to work. ...I'm not going back to work."],
  prep:["Low temp. I read about it.","Clean banger, fresh torch. This is my one skill.","I'll load it. I'm the developer."],
  hit:["*kkhhh* ...","*kkhhhhhh* ...okay. Okay okay.","*cough* ...shipped it.","*kkhhh* ...that's a feature, not a bug."],
  thought:["What if Louie is the developer and I'm the bug.","We should make a game about this. ...Wait.","I could build an app for {thing}. I won't. But I could.","{thing} is just {thing2} with better marketing.","If {coin} hits a dollar, I'm buying {thing}.","Every street needs a Lantern. That's the pitch. That's the whole pitch."],
  close:["Snacks. Then I'm shipping something. Then snacks.","Same time tomorrow?"]},
 MARCUS:{open:["Bro. Sesh. Now.","Long day, bro. You know the rule. See one, send one.","Pull up, bro. I supervise.","I got off a job, my hands smell like pipe. Hand me the rig."],
  prep:["Low temp. Trust me. I'm a plumber.","Torch is hot, rig is clean, vibes are supervised.","Water level's perfect. I'd know. Plumber."],
  hit:["See one... *kkhhh* ...send one.","*kkhhh* BRO.","*kkhhh* ...that's a plumbing-grade rip.","*kkhhh* ...all gas, bro."],
  thought:["Business idea: {idea}","Bro. What if {place} had {thingA}. Patent pending.","You know what this street needs? {idea}","Bro. Hear me out. {idea}","Six dogs. One truck. Zero regrets. Write that down.","I'm putting everything into {coin}. Everything, bro."],
  toWill:["Will. You took a small one. J.","You're J-lighting again, bro.","That's J behavior, Will. I respect it, but it's J behavior.","Will has the face. Look at his face. J."],
  toErin:["Erin. Erin. Tell him.","Erin gets it. Erin always gets it.","Don't tell Erin about the idea. ...Erin's right here, isn't she."],
  close:["Alright. Dogs need dinner. Six of 'em.","Same time tomorrow, bro. I'll FaceTime.","Bro. Best sesh. Every sesh is the best sesh."]},
 ERIN:{open:["Okay, one. Then we're doing something productive.","I'll join. Small one.","Fine. But I'm picking the music."],
  prep:["Small one, babe. We have plans tomorrow.","Let me load it. You both pack it like a crime."],
  hit:["*kkh* ...okay that was not small.","*cough* ...Will. Why did you let me.","*kkhh* ...oh, that's nice. That's really nice."],
  thought:["The moonblooms are probably listening to us right now.","I love this. I love this street. I love that dog.","What if plants get high off us. Like, from the air.","Show them the light. ...I don't know why I said that."],
  toWill:["You're doing the face.","Drink some water. Both of you.","I love you. You're a J. Both things."],
  toMarcus:["Marcus, no.","Marcus, that is not a business.","Marcus. That's just a hot tub with extra steps."],
  close:["Snacks. Now. Then bed.","Okay. That was nice. Everybody drink water."]},
 DEREK:{open:["...Van's open.","Sit. The seats are good.","*kkhhh* ...oh, you're here. Hi."],
  prep:["Low temp. Slow pull. That's the whole trick."],
  hit:["*kkhhh* ...Hoo. Okay. That's the one.","*kkhhh* ...yeah.","*kkhh* ...yep."],
  thought:["I drive the van. ...What drives me?","The van has seen things.","...","I'm in. On whatever it is. I drive."],
  toMarcus:["I'm in. I drive.","Sure, Marcus."],
  close:["...I'm gonna sit here a while."]},
 RANGER:{open:["Fire's good tonight.","Pull up a stump.","Don't tell the sprouts."],
  prep:["Old way. Slow. Like a campfire."],
  hit:["*kkh* ...hm. Strong.","*cough* ...that's the woods talking.","*kkhh* ...ah."],
  thought:["Saw claw marks again. Big ones. ...Probably fine.","The stars move slower when you watch them.","Thornback snores like a landslide.","Every tree out there has a name. I just don't know them."],
  close:["Put the fire out proper before you go."]}};
const SFILL={thing:['the Lantern','a hot tub','the van','Louie','pate','a sprout','the moon','a pipe wrench','Thornback','the pond','a lazy river'],thingA:['a hot tub','a lazy river','a dab bar','a Louie statue','a second Lantern','a drive-thru','a waterslide','a food truck'],place:['the street','the pond','the meadow','the van','the Lantern','the hot tub']};
function sfill(s){s=s.replace(/\{idea\}/g,()=>pick(IDEAS_M)).replace(/\{coin\}/g,()=>S.coin?S.coin.name:'the coin').replace(/\{thingA\}/g,()=>pick(SFILL.thingA)).replace(/\{thing2?\}/g,()=>pick(SFILL.thing)).replace(/\{place\}/g,()=>pick(SFILL.place));return s[0].toUpperCase()+s.slice(1);}

/* ---------- the places ----------
   seats: [x, z, facing, y, sit]; cams: wide shots; sc: which scene; env: forced light (else the clock) */
const ring3=(cx,cz,rr,y,sit,a0)=>[0,1,2,3].map(i=>{const a=(a0||0)+i/4*6.283;return[cx+Math.cos(a)*rr,cz+Math.sin(a)*rr,Math.atan2(-Math.cos(a),-Math.sin(a)),y,sit]});
const SPOTS={
 WILL_COUCH:{n:"YOUR COUCH",sc:'in:home',allow:['ERIN','MARCUS'],seats:[[3.25,3.6,-1.5708,.22,1],[3.25,2.75,-1.5708,.22,1],[3.25,4.45,-1.5708,.22,1],[4.45,5.2,-1.9,.1,1]],center:[3,1.6,3.6],
  cams:[t=>[.75,1.5,5.4-t*.05,3,.8,3.4,50],t=>[1.5,2.1,6.6,2.6,.85,3.4,50]],set:["The couch. The good one. The rig's on the coffee table.","Your living room. The TV's paused on a loading screen."]},
 MARCUS_COUCH:{n:"MARCUS'S COUCH",sc:'in:marcus',host:'MARCUS',allow:['MARCUS','ERIN'],seats:[[3.25,3.6,-1.5708,.22,1],[3.25,2.75,-1.5708,.22,1],[3.25,4.45,-1.5708,.22,1],[4.45,5.2,-1.9,.1,1]],center:[3,1.6,3.6],
  cams:[t=>[.75,1.5,5.4-t*.05,3,.8,3.4,50],t=>[1.5,2.1,6.6,2.6,.85,3.4,50]],dogs:1,set:["Marcus's living room. Six dog beds, one couch, zero rules.","Marcus's couch. The speaker's playing Bake-Out Funk. It's always Bake-Out Funk."]},
 VAN:{n:"THE VAN",sc:'out',host:'DEREK',allow:['DEREK','MARCUS'],need:['DEREK'],seats:[[VAN[0]+.4,VAN[1]+1.9,Math.PI,undefined,0],[VAN[0]+1.2,VAN[1]+2,Math.PI+.4,undefined,0]],center:[VAN[0]-.4,1.6,VAN[1]+1],
  van:1,cams:[t=>[VAN[0]+3.2-t*.08,2,VAN[1]+6.6,VAN[0]-.6,1,VAN[1]+.8,40],t=>[VAN[0]+1.6,1.4,VAN[1]+4,VAN[0]-.4,1.2,VAN[1]+.8,44]],set:["Derek's van. FLOW PROS. The windows are fogged from the inside.","The van door's open. Something lo-fi is on the van radio."]},
 TUB:{n:"THE HOT TUB",sc:'out',host:'MARCUS',allow:['MARCUS','ERIN'],seats:ring3(C3TUB[0],C3TUB[1],.75,.15,1,.5),center:[C3TUB[0],1.6,C3TUB[1]],tub:1,
  cams:[t=>{const a=.9+t*.05;return[C3TUB[0]+Math.cos(a)*5,2.6,C3TUB[1]+Math.sin(a)*5,C3TUB[0],1,C3TUB[1],46]}],dogs:1,set:["Marcus's hot tub. Five Embers keep it warm.","The hot tub. Steam, smoke, and three dogs watching from the edge."]},
 GRILL:{n:"THE GRILL",sc:'out',host:'MARCUS',allow:['MARCUS','ERIN'],seats:[[19.9,-13.7,2.3,undefined,0],[19.1,-14.6,1.6,undefined,0],[19.5,-15.6,.9,undefined,0],[18.8,-13.6,2,undefined,0]],center:[20,1.6,-14.4],
  cams:[t=>{const a=.35+t*.05;return[20.6+Math.cos(a)*5.4,2.4,-14.4+Math.sin(a)*5.4,19.8,1,-14.2,48]}],dogs:1,grill:1,set:["Marcus's grill. Burgers on, rig out.","The grill's smoking. So is everybody else."]},
 LOT:{n:"THE OLD COUCH",sc:'out',allow:['MARCUS','ERIN'],seats:[[-13.4,-9.35,0,.12,1],[-14.1,-9.35,0,.12,1],[-12.7,-9.35,0,.12,1],[-12,-8.4,-.8,undefined,0]],center:[-13.4,1.6,-9],
  cams:[t=>[-13.4+Math.sin(t*.1)*2,1.8,-5.4,-13.4,.9,-9.2,48]],set:["The old couch on Derek's lot. It has been rained on. It has been forgiven.","Derek's lot. The couch is outside. That's where it lives now."]},
 LANTERN:{n:"THE LANTERN",sc:'out',env:'night',allow:['ERIN','MARCUS','RANGER'],seats:[[-2.6,8.4,1.5708,.2,1],[-2.6,9.2,1.5708,.2,1],[-1.6,10.3,2.2,undefined,0],[-1.4,7.2,.9,undefined,0]],center:[-2,1.8,8.8],
  cams:[t=>{const a=2.6+t*.04;return[LANTERN[0]+Math.cos(a)*8,2.6,LANTERN[1]+Math.sin(a)*8,-1.4,1.4,8.8,50]}],thorn:1,set:["Night, by the Great Lantern. Thornback is awake and very interested.","The bench by the Lantern. The whole street is asleep except you."]},
 MEADOW:{n:"THE MEADOW",sc:'out',env:'gold',allow:['ERIN','MARCUS','RANGER'],seats:ring3(34,-12.6,1.1,0,1,.3),center:[34,1.4,-12.6],
  cams:[t=>{const a=1+t*.05;return[34+Math.cos(a)*5,1.8,-12.6+Math.sin(a)*5,34,.6,-12.6,48]}],sprouts:1,set:["The meadow at golden hour. The sprouts are hopping around you in circles.","Sitting in the meadow grass. Somewhere, a sprout sneezes."]},
 CAMPFIRE:{n:"RANGER'S FIRE",sc:'out',env:'night',host:'RANGER',allow:['RANGER','MARCUS','ERIN'],seats:ring3(-21,-14.5,1.6,.3,1,.6),center:[-21,1.4,-14.5],fire:1,
  cams:[t=>{const a=.4+t*.04;return[-21+Math.cos(a)*5.5,2.2,-14.5+Math.sin(a)*5.5,-21,.8,-14.5,48]}],set:["Ranger's campfire. The woods are loud and nobody minds.","Stumps round the fire. Ranger poked it once and called it a night's work."]},
 POND:{n:"THE POND",sc:'out',env:'dusk',allow:['ERIN','RANGER','MARCUS'],seats:[[33,4.3,0,0,1],[31.8,4.5,.25,0,1],[34.2,4.5,-.25,0,1],[30.8,5,.5,0,1]],center:[33,1.4,5.2],
  cams:[t=>[33+Math.sin(t*.1)*1.5,1.6,1.2,33,.8,5.6,46],t=>[36.5,1.4,4.4,33,.8,5,44]],set:["The edge of the pond at dusk. Little fish come up to look.","The pond. The lily pads are doing a lot right now."]},
 BACKYARD:{n:"YOUR BACKYARD",sc:'out',allow:['ERIN','MARCUS'],seats:[[5.1,-12.95,0,.3,1],[6.1,-12.95,0,.3,1],[4.2,-12.1,1,undefined,0],[7,-12.2,-1,undefined,0]],center:[5.6,1.6,-12.8],
  cams:[t=>[5.6+Math.sin(t*.1)*1.5,1.8,-9.9,5.6,.9,-13,48]],set:["The bench out back. The garden's right there, judging you.","Your backyard. The mower is watching. You have not mowed."]},
 CAR:{n:"THE HOTBOX",sc:'out',host:'ERIN',allow:['ERIN'],need:['ERIN'],seats:[],center:[CAR[0],1.5,CAR[1]],car:1,
  cams:[t=>[CAR[0]+3.4,1.6,CAR[1]+2.8,CAR[0],1.2,CAR[1]+.2,44],t=>[CAR[0]-2.6,1.5,CAR[1]+3,CAR[0],1.3,CAR[1],42]],set:["Erin's car, in the driveway, engine off, windows up. A hotbox.","The car. Going nowhere. Fogging up fast."]}};
const SPOTKEYS=Object.keys(SPOTS);

/* ---------- writing a sesh ---------- */
function seshScript(spot,crew){const sp=SPOTS[spot],L=[],host=sp.host&&crew.includes(sp.host)?sp.host:crew.length>1?crew[1]:'WILL',has=id=>crew.includes(id);
 const line=(who,text,o)=>L.push(Object.assign({who,text},o||{}));
 line('',pick(sp.set));line(host,pick(SV[host].open));{const pw=host==='WILL'||Math.random()<.4?'WILL':host;line(pw,pick(SV[pw].prep))}
 const order=crew.slice().sort(()=>Math.random()-.5).slice(0,3);for(const id of order)line(id,pick(SV[id].hit),{hit:crew.indexOf(id)});
 if(order.length===1)line('',pick(["You sit in the quiet for a minute. Just you and the smoke.","The smoke hangs there. You let it."]));
 const nT=RI(2,3),used=new Set();for(let i=0,tries=0;i<nT&&tries<20;tries++){const id=pick(crew),raw=pick(SV[id].thought);if(used.has(raw))continue;used.add(raw);line(id,sfill(raw));i++}
 if(has('MARCUS')&&Math.random()<.75){line('MARCUS',pick(SV.MARCUS.toWill),{j:1})}
 if(has('MARCUS')&&has('ERIN')){if(Math.random()<.5)line('ERIN',pick(SV.ERIN.toMarcus));else line('MARCUS',pick(SV.MARCUS.toErin))}
 if(has('ERIN')&&Math.random()<.5)line('ERIN',pick(SV.ERIN.toWill));if(has('DEREK')&&has('MARCUS')&&Math.random()<.6)line('DEREK',pick(SV.DEREK.toMarcus));
 const side=[];if(sp.sc==='in:home'||spot==='BACKYARD'||spot==='CAR'||Math.random()<.4)side.push(pick(["Louie stares at you. He knows.","Louie leaves the room. He'll be back for snacks.","Louie judges the last hit. Six out of ten.","Louie sneezes once, with intent."]));
 if(sp.thorn)side.push(pick(["Thornback: \"...It smells like warm leaves. I like it.\"","Thornback: \"Little keeper. Your eyes are two small lanterns.\""]));
 if(sp.dogs)side.push(pick(["PRINCE watches the cloud with royal disapproval.","CHEECH lies down right in the smoke. He seems very relaxed.","DIESEL arrives four minutes late to the smell.","PEANUT barks at the smoke. The smoke wins."]));
 if(sp.sprouts)side.push("A LEAF sprout tries to catch the smoke. It is delighted.");if(sp.car)side.push("The windows are fully white now. Somebody outside knocks. Nobody answers.");
 if(side.length)line('',pick(side));
 const cl=crew.filter(id=>id!=='WILL'),cw=cl.length?pick(cl):'WILL';line(cw,pick(SV[cw].close));
 return L;}
function seatOf(spot,crew,i){const sp=SPOTS[spot];if(sp.van){if(crew[i]==='DEREK')return[VAN[0]-.88,VAN[1]+1.1,.15,1.3];if(crew[i]==='MARCUS'&&crew.includes('DEREK'))return[VAN[0]-.12,VAN[1]+1.1,0,1.3]}
 if(sp.car){return[CAR[0]+(crew[i]==='ERIN'?.36:i===0?-.36:0),CAR[1]+(i<2?.4:-.6),0,1.35]}
 const s=sp.seats[Math.min(i,sp.seats.length-1)],k=sp.sc==='out'&&s[3]===undefined?c3G(s[0],s[1]):0,y=(s[3]===undefined?k:s[3])+(s[4]?1.05:1.42);return[s[0],s[1],s[2],y];}
function seshStage(spot,crew,shot){const sp=SPOTS[spot];return t=>{const hi=shot.hit;
 crew.forEach((id,i)=>{if(sp.van&&(id==='DEREK'||(id==='MARCUS'&&crew.includes('DEREK'))))return;if(sp.car)return;const s=sp.seats[Math.min(i,sp.seats.length-1)];const hitting=hi===i&&t>.4&&t<2.3;
  c3Person(s[0],s[1],s[2],Object.assign({},LOOK[id],{y:s[3],sit:s[4],arms:hitting?.9:0,up:hitting?-.15:.1,eyes:(shot.idx||0)>3?'red':undefined}))});
 if(sp.car)drawCar(CAR[0],CAR[1],0,{crew:1});if(sp.car&&crew.includes('MARCUS'))c3Person(CAR[0],CAR[1]-.6,0,Object.assign({},C3MARC,{y:.3,sit:1}));
 if(sp.dogs)DOGS.slice(1,4).forEach((d,i)=>{const c=sp.center;c3Dog(c[0]+1.8+i*.6,c[2]+1.4-i*.4,-2.4,{col:d.col,col2:d.col2,band:d.band,s:d.s,sit:1,up:.2,y:sp.sc==='out'?undefined:0})});
 if(sp.sprouts)for(let k=0;k<6;k++){const a=t*.6+k*1.05;c3Sprout(sp.center[0]+Math.cos(a)*2.4,sp.center[2]+Math.sin(a)*2.4,k,{ang:a+1.57,hop:Math.abs(Math.sin(t*6+k))*.15})}
 if(sp.grill){c3Glow(20.6,1.05,-14.4,.45,'#ff9040',.5)}
 if(sp.fire){const f=.75+.25*Math.sin(t*11);c3Push();c3T(-21,.1,-14.5);c3Cyl(5,.3,0,0,.7*f,'#f08030','#f8e060',1,1);c3Pop();c3Glow(-21,.5,-14.5,1+f*.4,'#ffb050',.5)}
 if(sp.sc==='in:home'||spot==='BACKYARD')c3Dog(sp.center[0]-1.2,sp.center[2]+1.4,1.2,{sit:1,up:.3,band:DOGS[0].band,y:sp.sc==='out'?undefined:0});
 if(hi!==undefined&&hi>=0&&t>.4&&t<2.3){const f=seatOf(spot,crew,hi),a=f[2];c3Glow(f[0]+Math.sin(a)*.32,f[3]-.15,f[1]+Math.cos(a)*.32,.2,hi===0&&S.rig==='erig'?'#40a0ff':'#ff9040',.9)}
 const c=sp.center,k=Math.min(1,(shot.idx||0)/6);for(let i=0;i<5+((k*5)|0);i++){const q=((t*.22+i/9)%1);c3Puff(c[0]+Math.sin(i*2.3)*.9,c[1]+q*2.2,c[2]+Math.cos(i*1.7)*.9,(.25+q*.7)*(.4+k*.8),.35*(1-q)*(.4+k))}};}
function seshCam(spot,crew,shot,i){const sp=SPOTS[spot],who=shot.who,ci=crew.indexOf(who);
 if(who&&ci>=0&&i%2===1&&!sp.car){const f=seatOf(spot,crew,ci),a=f[2];return t=>[f[0]+Math.sin(a)*1.8+Math.cos(a)*.5,f[3]+.05,f[1]+Math.cos(a)*1.8-Math.sin(a)*.5,f[0],f[3]-.05,f[1],42]}
 return sp.cams[i%sp.cams.length];}
function genSesh(spot,crew,after){const sp=SPOTS[spot],L=seshScript(spot,crew);let jPending=0;
 const shots=L.map((l,i)=>{const shot={cap:[l.who||'',l.text],sc:sp.sc,env:sp.env,hit:l.hit,idx:i,who:l.who,tub:sp.tub,van:sp.van?(crew.includes('MARCUS')?1:2):undefined,vanHit:sp.van&&crew[l.hit]==='DEREK'?.6:0,thornUp:sp.thorn,rip:sp.van?.4+i*.08:undefined,noCar:sp.car};
  shot.cam=seshCam(spot,crew,shot,i);shot.stage=seshStage(spot,crew,shot);if(l.j)jPending++;return shot});
 S.min+=35;S.stats.seshes++;(S.seshSpots||(S.seshSpots={}))[spot]=1;crew.forEach(id=>{if(id!=='WILL'&&!S.talked['sesh'+id]){S.talked['sesh'+id]=1;addHeart(id,1)}});
 cut=mkCut(shots,()=>{for(let k=0;k<jPending;k++)jCall(pick(J_REASONS));chill=Math.min(240,chill+(S.rig&&sp.sc==='in:home'?RIGS[S.rig].chill:150));if(after)after();
  if(Object.keys(S.seshSpots).length===SPOTKEYS.length&&!S.talked.allSpots){S.talked.allSpots=1;toast('SESH AT EVERY SPOT. LEGEND.')}});}
/* a random sesh from the phone: a place, a crew that makes sense there, and you end up there */
function randomSesh(){const h=hour();let keys=SPOTKEYS.filter(k=>!(k==='VAN'&&asleep('DEREK',h)));const spot=pick(keys),sp=SPOTS[spot];
 let crew=['WILL'];for(const id of sp.need||[])crew.push(id);if(sp.host&&!crew.includes(sp.host))crew.push(sp.host);
 for(const id of sp.allow)if(!crew.includes(id)&&crew.length<4&&Math.random()<.55)crew.push(id);
 const where=sp.sc,c=sp.center;genSesh(spot,crew,()=>{P.scene=where;if(where==='out'){P.x=c[0]+1.6;P.z=c[2]+1.6}else{P.x=5.5;P.z=5}P.ang=0;camPos=null;lastYard=null;dogs[0].scene=where;dogs[0].x=P.x-1;dogs[0].z=P.z;showPlace()});
 chatPost(crew.includes('MARCUS')?'MARCUS':crew.includes('ERIN')?'ERIN':crew.includes('RANGER')?'RANGER':'DEREK',pick(['sesh at '+sp.n.toLowerCase()+'. now.','pull up. '+sp.n.toLowerCase()+'.','u coming? '+sp.n.toLowerCase()]));}

ACH.push(['SESH TOURIST','Sesh at all 12 spots',()=>S.seshSpots&&Object.keys(S.seshSpots).length>=12,40]);
