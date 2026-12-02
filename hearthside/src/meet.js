/* =====================================================================
   MEET THE CREW and BACK TO NORMAL.
   The first time you talk to each person after landing, a short scene: a
   name card, their one line about the slopverse, and what "normal" means to
   them now. Those wants become the game's direction: a line at the bottom
   of the screen points at the next thing somebody wants, and the phone's
   NORMAL app lists them all. New features hook in by adding a want:
   addWant(id, text, doneTest, hint).
   Erin's scene plays the first morning, so you always know where to start.
   ===================================================================== */
const WANTS={};
const meetIds=()=>Object.keys(MEET).filter(id=>id!=='WILL'||(typeof heroErin==='function'&&heroErin()));
function addWant(id,t,done,hint){(WANTS[id]||(WANTS[id]=[])).push({t,done,hint});}
const MEET={
 ERIN:{sub:"WILL'S PARTNER. GARDENER. READER. WILL ROAST YOU, LOVINGLY.",
  mem:"The slopverse? My flowers grew teeth. Louie's bowl was always full and he still begged. So, honestly, same as here.",
  want:["Normal, for me: a garden. Good Homes on the weekend. A book on the couch.","And Louie's bowl. Which is a daily battle. He says he didn't eat. He ate."],
  end:"Go say hi to everybody. They're figuring it out too. ...And Will? Check Louie's bowl."},
 MARCUS:{sub:'PLUMBER. BUSINESSMAN. SUPERVISOR. SIX DOGS.',mem:"Slopverse, bro? Pipes went everywhere and nowhere. I unclogged a cloud. It was a J of a cloud.",
  want:["Normal: Flow Pros. Real jobs. My gym in the garage. Pitch nights on your porch.","And when I FaceTime, you pick up. Every time. That's the rule."],end:"I supervise. You know this."},
 DEREK:{sub:'DRIVES THE VAN. THAT IS HIS WHOLE PART.',mem:"...In the slopverse the van was a different color every second. Purple. Then a sound. Then a smell. I didn't mind. I just drove.",want:["Normal: the van, parked. Right here. Marcus in the passenger seat, talking. Me, driving nowhere.","Come sit in the van sometime. The seats are good. ...That's the whole invite."],end:"*kkhhh* ...Hoo. Okay. Welcome to the van."},
 SAV:{sub:'REALTOR. MUSICIAN. A NORMAL GUY.',mem:"In the slopverse I sold a house that was also a horse. Never again.",
  want:["Normal: showings in the morning, the studio at night. You make beats? Bring me beats. I pay. Real money.","And I need somebody to record me. And mix my files. You good? For real?"],end:"Hydrate."},
 RANGER:{sub:'LIVES BY THE WOODS. FOLLOWED THE SPROUTS OUT.',mem:"The slopverse? ...Yeah. I was there. Out past the melting trees. I don't talk about it. I grabbed the last sprout and held on.",want:["Normal: quiet. The fire's lit after dark. Come sit.","Be kind to the sprouts. They got us all out."],end:"...Welcome, I guess."},
 THORNBACK:{sub:'VERY OLD. VERY WARM. VERY ASLEEP.',mem:"...I flew through the light behind the little ones. It was bright. I would like to sleep now.",want:["Keep the Lantern warm, little keeper. Visit me at night."],end:"...zzz."},
 MAMA:{sub:'UP SINCE FOUR.',mem:"The slopverse? I had a roommate there too. Somehow she was worse. No. Same. She's the same.",want:["Normal: coffee. MY order. Remember it. Make it right."],end:"I have been up since four."},
 RUBY:{sub:'BOSS OF THE HOUSE.',mem:"I liked the slop. It was SOFT.",want:["FIND MY CARS. They're red. They're MINE."],end:"NO NAP!"}};
/* what everyone wants (each points at something to do) */
const st=k=>(S.stats[k]||0);
addWant('ERIN','Plant and harvest something out back',()=>!!(S.garden&&S.garden.total),"THE GARDEN BEDS, BEHIND THE HOUSE");
addWant('ERIN',"Check Louie's food bowl",()=>st('bowl')>=1,"LOUIE'S BED, BY THE DOOR");
addWant('ERIN','Cook something together',()=>st('cooks')>=1,'THE KITCHEN COUNTER');
addWant('ERIN','Read with her on the couch',()=>st('read')>=1,'THE COUCH, EVENINGS');
addWant('ERIN','Go to Good Homes with her',()=>st('goodhomes')>=1,"ERIN'S CAR, DAYTIME");
addWant('MARCUS','Help on a Flow Pros job',()=>st('jobs')>=1,"THE VAN, 9 AM TO 4 PM");
addWant('MARCUS','Work out in his garage gym',()=>st('gym')>=1,"MARCUS'S PLACE");
addWant('MARCUS','Answer his FaceTime',()=>st('calls')>=1,'WHEN IT RINGS, PRESS '+'A');
addWant('MARCUS','Go to a pitch night',()=>st('pitches')>=1,'YOUR PORCH, 7 PM, EVERY 5 DAYS');
addWant('DEREK','Hang out in the van',()=>!!(S.seshSpots&&(S.seshSpots.VAN||S.seshSpots.VANLATE)),"DEREK'S LOT, EVENINGS");
addWant('SAV','Visit his place',()=>!!S.seen.savHouse,'THE WEST END OF THE STREET');
addWant('SAV','Sell him a beat',()=>st('beatsSold')>=1,"MAKE ONE ON WILL'S COMPUTER");
addWant('SAV','Record him in his studio',()=>st('recorded')>=1,"SAV'S STUDIO, EVENINGS");
addWant('SAV','Mix his files',()=>st('mixed')>=1,"WILL'S COMPUTER, WHEN HE SENDS THEM");
addWant('RANGER','Sit by his fire after dark',()=>st('fire')>=1,"RANGER'S YARD, AFTER 5 PM");
addWant('RANGER','Pet a sprout',()=>st('sproutPets')>=1,'THE MEADOW, OR BY THE LANTERN');
addWant('THORNBACK','Visit him at night',()=>st('thornNight')>=1,'THE LANTERN, AFTER 5 PM');
addWant('MAMA','Make her coffee the right way',()=>st('coffeeRight')>=1,'ASK HER ORDER, THEN THE KITCHEN');
addWant('RUBY',"Find one of her toy cars",()=>st('cars')>=1,'AROUND THE HOUSE AND YARD');
function openWants(){const out=[];for(const id of meetIds())if((S.met||{})[id])for(const w of WANTS[id]||[]){let ok=false;try{ok=w.done()}catch(e){}if(!ok)out.push({id,...w})}return out;}
/* counters the wants need */
const fire0=interact2;interact2=function(n){const o=n&&n.o;if(o&&o.k==='fire'&&hour()>=17)S.stats.fire=st('fire')+1;return fire0(n)};
on('bud',()=>{S.stats.sproutPets=st('sproutPets')+1});
on('talk',id=>{if(id==='THORNBACK'&&hour()>=17)S.stats.thornNight=st('thornNight')+1});
on('give',(id,item)=>{if(id==='MAMA'&&item==='coffee'&&S.coffeeKind===mamaOrder())S.stats.coffeeRight=st('coffeeRight')+1;return false});
/* ---------- the meet scenes ---------- */
function meetScene(id,after){const M=MEET[id];(S.met||(S.met={}))[id]=1;if(id==='DEREK'&&P.scene==='out'){P.x=VAN[0]+2.6;P.z=VAN[1]+2.4;P.ang=-2.2;P.sit=null}if(id==='THORNBACK'&&P.scene==='out'){P.x=THORN[0]-2.6;P.z=THORN[1]+2.4;P.ang=Math.PI*.85;P.sit=null}const n=npc[id],sc=n?n.sc:P.scene,x=n?(n.seat?n.seat[0]:n.x):P.x,z=n?(n.seat?n.seat[1]:n.z):P.z,a=Math.atan2(P.x-x,P.z-z)||0;
 const a2=a+1.05;if(n&&!n.seat){n.ang=a+.5;n.mv=0;n.route=[]}const thorn=id==='THORNBACK',tx=thorn?THORN[0]:x,tz=thorn?THORN[1]:z,d=thorn?6:2.5,y0=thorn?1.6:1.4,ex=tx+Math.sin(a2)*d,ez=tz+Math.cos(a2)*d;
 const cam=k=>t=>[ex+Math.cos(a2)*(k?.5:-.3)+t*.05,y0+(k?.1:.3),ez-Math.sin(a2)*(k?.5:-.3),tx,thorn?1.4:1.15,tz,thorn?48:42];
 const DC=[t=>[VAN[0]+2.6,1.6,VAN[1]+5.6-t*.05,VAN[0]-.6,1.1,VAN[1]+.6,44],t=>[VAN[0]+.9,1.45,VAN[1]+3.4,VAN[0]-.85,1.35,VAN[1]+1.05,38]],TC=[t=>[THORN[0]-4.6,2.4,THORN[1]+3.4,THORN[0]-1.2,1.2,THORN[1]-.2,48],t=>[THORN[0]-3.6,1.7,THORN[1]+1.6,THORN[0]-1.7,1.3,THORN[1]-.5,42]];
 const sh=(w,s,k,card)=>({cap:[w,s],sc:id==='DEREK'||thorn?'out':sc==='away'?'out':sc,cam:id==='DEREK'?DC[k?1:0]:thorn?TC[k?1:0]:cam(k),van:id==='DEREK'?(people('out').some(q=>q.id==='MARCUS')?1:2):undefined,rip:id==='DEREK'?.3:undefined,nameCard:card?{n:id,sub:M.sub}:null,thornUp:thorn?1:undefined});
 cut=mkCut([sh(id,pick(GREET[id]||['Hey.']),0,1),sh(id,M.mem,1),...M.want.map((s,i)=>sh(id,s,i%2)),...(id==='ERIN'?[sh('WILL',"And dabs.",1),sh('ERIN',"And dabs. Sure. ...That's going in your file, by the way. HR has been notified. HR is me.",0)]:[]),sh(id,M.end,1)],
  ()=>{addHeart(id,1);toast(id+' WANTS: '+(WANTS[id]||[]).map(w=>w.t.toUpperCase()).slice(0,1).join(''));later(()=>toast('SEE EVERYTHING ON YOUR PHONE: NORMAL'),1500);if(after)after()});}
on('cutFrame',s=>{if(!s.nameCard)return;const c=cut;if(c.t>3.2)return;const al=Math.min(1,c.t/.4,(3.2-c.t)/.5);g.globalAlpha=al;const nm=s.nameCard.n,w=Math.max(tw(nm,4)+20,tw(s.nameCard.sub,1)+20);
 r('rgba(6,5,12,.82)',8,10,w,40);r(WHO[nm]||'#f8e060',8,10,4,40);text(nm,18,13,4,WHO[nm]||'#f8e060','#181020');text(s.nameCard.sub,18,36,1,'#fff8e0',null);g.globalAlpha=1;});
const talkTo2=talkTo;talkTo=function(id){if(MEET[id]&&!(S.met||{})[id]&&S.seen.opening&&!asleep(id,hour())){hook('talk',id);if(!S.talked[id]){S.talked[id]=1}meetScene(id);return}talkTo2(id)};
/* Erin's scene plays the first morning (in two-player mode too, where Erin is a player) */
on('tick',()=>{if(S.seen.opening&&!(S.met||{}).ERIN&&!cut&&!modalOn()&&S.min>=8*60+6){if(!(typeof heroErin==='function'&&heroErin())&&(coop||P.scene==='in:home'))erinMorning()}});
function erinMorning(){S.met=S.met||{};S.met.ERIN=1;const M=MEET.ERIN,st2=t=>{c3Person(2.3,1.3,.63,Object.assign({},C3ERIN,{arm:.4+Math.sin(t*2)*.2}));c3Person(3.9,1.1,-1.9,Object.assign({},WILL_LOOK,{eyes:'sleepy'}));c3Dog(1.3,5.4,.4,{sit:1,up:.4,band:DOGS[0].band})},
  cam=t=>[4.6,1.9,4.6,2.8,1,1.6,46],close=t=>[3.4,1.3,2.9,2.3,1.25,1.3,42],sh=(w,s,c,card)=>({cap:[w,s],sc:'in:home',cam:c||cam,stage:st2,nameCard:card?{n:'ERIN',sub:M.sub}:null});
 cut=mkCut([sh('',"A few weeks in. Boxes unpacked. Coffee maker found. It already feels like theirs.",cam),sh('ERIN',"Morning. Coffee's on. Three weeks and I still can't believe we live here.",close,1),sh('ERIN',M.mem,close),...M.want.map(s=>sh('ERIN',s,close)),sh('WILL',"And dabs."),sh('ERIN',"And dabs. Sure. ...That's going in your file, by the way. HR has been notified. HR is me.",close),
  sh('ERIN',"Everybody's moved in. Everybody's still figuring out normal. Go check in on them. They'll tell you what they want."),sh('ERIN',M.end,close)],()=>{addHeart('ERIN',1);toast('TALK TO EVERYONE. THEY WILL TELL YOU WHAT NORMAL MEANS TO THEM.')});}
/* ---------- the direction line, and the NORMAL app ---------- */
function nextWant(){const L=openWants();if(!L.length){const unmet=meetIds().filter(id=>!(S.met||{})[id]&&id!=='MAMA'&&id!=='RUBY'&&!(coop&&id==='ERIN'));if(unmet.length)return{id:null,t:'Meet '+unmet[0][0]+unmet[0].slice(1).toLowerCase(),hint:'SAY HI. THEY WILL TELL YOU WHAT THEY WANT.'};return null}return L[(S.day+((time/40)|0))%Math.min(3,L.length)];}
on('overlay',()=>{if(!opts.tips||talk||menu||ring||P.deco||P.place||!S.seen.opening)return;if(!coop&&typeof tutStep==='function'&&tutStep())return;const w2=nextWant();if(!w2)return;
 const msg=(w2.id?(w2.id===P.who?'TO DO: ':w2.id+' WANTS: '):'')+w2.t.toUpperCase(),hint=w2.hint||'',x0=coop?54:4,wMax=W-x0-4,w=Math.min(wMax,Math.max(tw(msg,1),tw(hint,1))+14),x=coop?x0:Math.round(W/2-w/2),y=H-27;
 r('rgba(6,5,12,.78)',x,y,w,24);r(w2.id?WHO[w2.id]:'#78e0c8',x,y,2,24);const k=Math.min(1,(w-12)/tw(msg,1)),k2=Math.min(1,(w-12)/Math.max(1,tw(hint,1)));
 g.save();g.translate(x+7,y+1);g.scale(k,1);text(msg,0,0,1,'#fff8e0',null);g.restore();g.save();g.translate(x+7,y+12);g.scale(k2,1);text(hint,0,0,1,'#a8a0b8',null);g.restore()});
PTABS.push('NORMAL');
on('phoneUpdate',m=>{if(PTABS[m.tab]!=='NORMAL')return false;if(pressed('down'))m.scroll=(m.scroll||0)+1;if(pressed('up'))m.scroll=Math.max(0,(m.scroll||0)-1);if(pressed('b')||pressed('pocket')||pressed('menu')){if(m.back)menu={k:m.back,i:2};else closeMenu()}return true});
on('phoneDraw',(m,x,y,w,h,top,bot)=>{if(PTABS[m.tab]!=='NORMAL')return false;const TH=phoneTheme(),rows=[['h','BACK TO NORMAL']];
 for(const id of meetIds()){if(!(S.met||{})[id]){rows.push(['u',id+': NOT MET YET']);continue}rows.push(['p',id]);for(const w2 of WANTS[id]||[]){let ok=false;try{ok=w2.done()}catch(e){}rows.push([ok?'d':'t',(ok?'[x] ':'[ ] ')+w2.t])}}
 const n=Math.floor((bot-top-4)/10),sc=clamp(m.scroll||0,0,Math.max(0,rows.length-n));m.scroll=sc;rows.slice(sc,sc+n).forEach(([t,s],i)=>text(s,x+(t==='t'||t==='d'?14:10),top+2+i*10,1,t==='h'?TH.ac:t==='p'?(WHO[s]||'#fff'):t==='d'?'#58d878':t==='u'?'#6a6078':'#fff8e0',null));
 if(rows.length>n)text(sc+n<rows.length?'v MORE':'^',x+w-40,bot-10,1,TH.ac,null);return true});
/* Erin's humor: HR jokes, sassy but firm, a good roast */
LINES.ERIN.d.push("Will. That's a write-up. I'm writing you up. HR is me.","Marcus, babe, I say this with love: no.","You look nice today. Suspicious. What did you do.","Louie needs something. I don't know what. Go find out.","I'm not mad. I'm just going to say it one more time, slower.");
LINES.ERIN.e.push("Okay, I'm reading. If you talk to me I will put you in the book. As a villain.","That outfit's a choice. I support you. It's a choice.");
LINES.ERIN.c.push("You're so red. You look like a tomato that got a promotion.","Babe. You sent too big of one. I'm filing a report.");
ACH.push(['NEW NEIGHBORS','Meet the whole crew',()=>meetIds().every(id=>(S.met||{})[id]),25],['BACK TO NORMAL',"Do everything everyone wants",()=>meetIds().every(id=>(S.met||{})[id])&&!openWants().length,100]);
