/* =====================================================================
   MAMA AND RUBY come to visit Will and Erin.
   Mama (from Knockout: RUNS ON NO SLEEP) and Ruby, from the Pocket Lantern
   alt build: curls, pigtails with green bows, pink hoodie, black leggings,
   white sneakers. Some visits Mama backs the big white Yukon in, reverse
   beeper going ("I DID NOT SEE YOU!!"); other days they meet at the Lantern.
   Nobody sessions with Ruby around.
   ===================================================================== */
LOOK.MAMA={cap:'#2e1e1a',capL:'#4e342a',coat:'#7a2434',coatL:'#a03848',legs:'#34486c',skin:'#e8b890',kind:'erin'};
LOOK.RUBY={cap:'#3a2418',capL:'#6a4428',coat:'#f070a8',coatL:'#f8a0c8',legs:'#202028',skin:'#e8b890',kind:'ruby',kid:.62};
WHO.MAMA='#e86878';WHO.RUBY='#f8a0c8';
const visitDay=d=>d===2||d%4===2,visitKind=d=>d%8===6?'plaza':'home';
SCHED.MAMA=(h,d)=>!visitDay(d)?null:visitKind(d)==='home'?(h>=13.3&&h<15?['in:home',2.2,2.4]:h>=15&&h<17?['out',.8,-11.8]:null):(h>=14&&h<17?['out',-1.6,7.6]:null);
SCHED.RUBY=(h,d)=>!visitDay(d)?null:visitKind(d)==='home'?(h>=13.3&&h<15?['in:home',5.4,4.8]:h>=15&&h<17?['out',2.4,-13.2]:null):(h>=14&&h<17?['out',5.6,10.2]:null);
LINES.MAMA={m:["I have been up since 4."],d:["I have been up since 4. FOUR, Will.","Shhh. Nap time. Not you. Her.","Use your inside fists. Ruby. RUBY. Inside fists.","Coffee? Is there coffee? Will, is there coffee.",
  "Erin, your garden is so nice. Ruby, don't touch it. RUBY.","She's been like this since breakfast. Since birth, honestly.","I DID NOT SEE YOU!! ...The curb. I did not see the curb.","Ruby wanted to see Louie. Louie did not want to see Ruby."],
 e:["We have to go before she melts down. She's melting down. We're going."],n:["Why are you awake. Go to sleep. I can't, but you can."],
 c:["Will. Will, look at me. ...Oh my God. Okay. Water. Both of you. Water."],g:["You two are good with her. Seriously. She likes you. She threw a car at you, that's how you know."]};
LINES.RUBY={m:["Hi."],d:["NO.","NO NAP!","MINE!","LOUIE! LOUIE!","Hi. Hi. Hi.","*throws a red toy car*","Big red guy! BIG RED GUY!","No."],e:["NO NAP!"],n:["..."],c:["Why your eyes red?"],g:["I love you. MINE."]};
['snack','pasta'].forEach(k=>ITEMS[k].love=(ITEMS[k].love||[]).concat('MAMA'));['pancakes','berry','daisy'].forEach(k=>ITEMS[k].love=(ITEMS[k].love||[]).concat('RUBY'));
CHAT_DAY.push([12.2,'MAMA',null]);
FIGHTER.MAMA='mama';

/* ---------- the Yukon ---------- */
function yukonNow(){if(!S||!visitDay(S.day)||visitKind(S.day)!=='home')return null;const h=hour();
 if(h>=13&&h<13.3){const k=smooth(13,13.3,h);return{x:lerp(22,3.4,k),z:1,ang:1.5708,rev:1}}if(h>=13.3&&h<17)return{x:3.4,z:1,ang:1.5708};
 if(h>=17&&h<17.3){const k=smooth(17,17.3,h);return{x:lerp(3.4,-30,k),z:-.9,ang:-1.5708,go:1}}return null;}
function drawYukon(x,z,ang,rev){const K='#181420',Wh='#e8e8f0',W2='#ffffff';c3Shadow(x,0,z,2);c3Push();c3T(x,0,z);c3RY(ang);
 c3Box(-1,.5,-2.5,1,1.45,2.5,Wh,W2);c3Box(-.95,1.45,-2.4,.95,2.35,1.2,Wh,W2);c3Box(-.9,1.5,1.18,.9,2.25,1.24,'#202838','#3a4a68');c3Box(-.9,1.5,-2.44,.9,2.25,-2.38,'#202838','#3a4a68');
 for(const s of[-1,1])c3Box(s*.97-.01,1.55,-2.2,s*.97+.01,2.25,1,'#202838','#3a4a68');c3Box(-.98,2.35,-2.3,.98,2.42,1.1,'#c8c8d0');for(const s of[-1,1])c3Box(s*.7-.04,2.42,-2,s*.7+.04,2.5,.8,'#383848');
 c3Box(-.8,.65,2.5,.8,1.2,2.56,'#888898','#c8c8d8');c3Box(-.85,1,2.5,-.5,1.18,2.58,'#f8f0c0','#ffffff',.8);c3Box(.5,1,2.5,.85,1.18,2.58,'#f8f0c0','#ffffff',.8);
 c3Box(-.95,1,-2.56,-.6,1.3,-2.5,'#c02838','#f04050',.6);c3Box(.6,1,-2.56,.95,1.3,-2.5,'#c02838','#f04050',.6);if(rev){c3Box(-.5,1,-2.56,-.3,1.15,-2.5,'#ffffff','#ffffff',1);c3Box(.3,1,-2.56,.5,1.15,-2.5,'#ffffff','#ffffff',1)}
 for(const wz of[-1.6,1.6])for(const s of[-1,1]){c3Push();c3T(s*1,.48,wz);c3RZ(1.5708);c3Cyl(8,.48,.48,-.16,.16,K,'#383048',0,1);c3Cyl(6,.25,.25,.16,.18,'#b0b0c0','#e0e0f0',0,1);c3Pop()}c3Pop();
 if(rev)c3Glow(x+Math.sin(ang)*-2.6,1.1,z+Math.cos(ang)*-2.6,.6,'#ffffff',.4);}
function drawYukonNow(near){const y=yukonNow();if(y&&near(y.x,y.z))drawYukon(y.x,y.z,y.ang,y.rev);}
const yukonBlocks=(x,z)=>{const y=yukonNow();return !!(y&&!y.rev&&!y.go&&x>y.x-2.7&&x<y.x+2.7&&z>y.z-1.2&&z<y.z+1.2)};

/* ---------- visits: the beeper, Ruby's tantrums, Louie hiding ---------- */
let beepT=0,yukonSayT=0,rubyT=8;
function mamaTick(dt){const y=yukonNow();
 if(y&&y.rev&&P.scene==='out'&&Math.hypot(P.x-y.x,P.z-y.z)<34){beepT-=dt;if(beepT<=0){beepT=.55;snd(1250,.22,0,'square',.035)}if(!S.talked.yukon){S.talked.yukon=1;yukonSayT=3;toast('MAMA IS HERE. IN THE YUKON.')}}
 if(yukonSayT>0)yukonSayT-=dt;
 const ruby=people(P.scene).find(n=>n.id==='RUBY');if(ruby){if(!S.talked.rubyMet){S.talked.rubyMet=1;toast('MAMA AND RUBY ARE VISITING')}rubyT-=dt;
  if(rubyT<=0){rubyT=R(14,26);ruby.say={s:pick(['NO.','NO NAP!','MINE!','LOUIE!','NO.']),t:2};if(Math.random()<.35)later(()=>toast('RUBY THREW A RED TOY CAR.'),400);
   const L=dogs[0];if(L.scene===P.scene&&Math.hypot(L.x-ruby.x,L.z-ruby.z)<4){L.say={s:'eep',t:1.6};later(()=>toast('LOUIE HIDES BEHIND WILL. RUBY IS HIS NATURAL PREDATOR.'),900)}}
  if(ruby.say){ruby.say.t-=dt;if(ruby.say.t<=0)ruby.say=null}}}
function mamaOverlay(){const y=yukonNow();if(y&&yukonSayT>0&&P.scene==='out'){const q=proj(y.x,2.9,y.z);if(q)bubble('I DID NOT SEE YOU!!',q[0],q[1])}
 for(const n of people(P.scene))if(n.say&&n.say.t>0&&Math.hypot(n.x-P.x,n.z-P.z)<14){const q=proj(n.x,n.id==='RUBY'?1.2:1.9,n.z);if(q)bubble(n.say.s,q[0],q[1])}}
function chatMama(){return visitKind(S.day)==='home'?"coming over at 1. ruby is in a mood. have snacks.":"we're at the lantern later. ruby wants to see the big red guy";}
