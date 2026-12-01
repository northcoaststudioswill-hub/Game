/* =====================================================================
   KARAOKE, DOG PARK DAY, RUBY PLAYDATES, AND MORE MAMA.
   Karaoke night (Thursdays at the hangout): everyone does their signature
   song. Sav's banger, Marcus's Flow Pros jingle, Erin's power ballad,
   Derek's one note from the van, and then it's Will's turn.
   Dog park day (Sundays at the meadow): all seven dogs plus Scout. Throw
   the ball; whoever gets it brings it back. Diesel never gets it.
   Ruby playdates on visit days: hide and seek, and "Louie is the bad guy."
   Mama: more of the roommate saga, Ruby updates, Ruby grabbing the phone,
   and you can call Mama yourself from the phone's CHAT app.
   ===================================================================== */
/* ---------- karaoke night ---------- */
TRACKS.push({n:"ERIN'S POWER BALLAD",ch:[[48,52,55,60],[45,48,52,57],[41,45,48,53],[43,47,50,55]],bpm:70,lead:'triangle'});
const curTrack2=curTrack;curTrack=function(){const cs=cut&&cut.shots[cut.i];if(cs&&cs.track)return TR(cs.track)||curTrack2();return curTrack2()};
const karaokeDay=d=>d>=3&&d%7===4,KMIC=()=>{const s=lotHas('stage');return s?[s.x,s.z]:[-22,10]};
on('tick',()=>{if(karaokeDay(S.day)&&hour()>=15&&!S.talked.kChat){S.talked.kChat=1;chatPost('SAV','karaoke tonight. the hangout. 7pm. bring your voice');later(()=>chatPost('MARCUS','i have been practicing the jingle'),900);later(()=>chatPost('ERIN','i have been practicing the ballad. do not test me'),1800)}});
on('objsOut',out=>{if(karaokeDay(S.day)&&hour()>=19&&hour()<23.5){const m=KMIC();out.push({k:'karaoke',x:m[0],z:m[1]+1.6,r:1.4,label:S.talked.karaoke?'KARAOKE (DONE)':'KARAOKE NIGHT'})}});
on('drawOut',near=>{if(!karaokeDay(S.day)||hour()<19||hour()>=23.5||lotHas('stage'))return;const [x,z]=KMIC();if(!near(x,z))return;c3Push();c3T(x,0,z);c3Cyl(5,.14,.14,0,.03,'#202028');c3Box(-.015,0,-.015,.015,1.4,.015,'#202028');c3T(0,1.4,0);c3Ball(.05,.07,.05,'#383848','#888898',5,2);c3Pop()});
on('use',o=>{if(o.k!=='karaoke')return false;if(S.talked.karaoke){say(null,"Karaoke's over. Marcus is still humming the jingle. He will be humming it for days.");return true}karaoke();return true});
function karaoke(){S.talked.karaoke=1;S.min+=120;S.stats.karaoke=(S.stats.karaoke||0)+1;const [mx,mz]=KMIC(),crowd=['WILL','ERIN','MARCUS','SAV','RANGER'];
 const stg=(who,o)=>t=>{if(lotHas('stage'))decorMesh('stage',mx,mz,0);else{c3Push();c3T(mx,0,mz);c3Box(-.015,0,-.015,.015,1.4,.015,'#202028');c3Pop()}
  if(who)c3Person(mx,mz-(lotHas('stage')?.2:0),0,Object.assign({},LOOK[who],{y:lotHas('stage')?.4:undefined,arm:1+Math.sin(t*(o&&o.fast?9:4))*.5,up:o&&o.up?.4:.1}));
  crowd.filter(c=>c!==who).forEach((id,i)=>c3Person(mx-1.8+i*.9,mz+2.8,Math.PI,Object.assign({},LOOK[id],{arm:Math.abs(Math.sin(t*3+i))*(o&&o.cheer?1.4:.3)})));c3Dog(mx+2,mz+3.2,Math.PI,{sit:1,up:.3,band:DOGS[0].band});for(let i=0;i<4;i++)c3Glow(mx-1.2+i*.8,2.4,mz-.8,.3,['#f85888','#f8e060','#60d8a8','#60b8f8'][i],.5)};
 const wide=t=>[mx+.6,3,mz+6.4,mx,1.2,mz,50],close=t=>[mx+1.3,1.5,mz+2.2,mx,1.6,mz,42],sh=(w,s,st,cam,track)=>({cap:[w,s],env:'night',cam:cam||wide,stage:st,track});
 cut=mkCut([sh('',"KARAOKE NIGHT at the hangout. One mic. A speaker Marcus swears is professional. The whole street on the grass.",stg(null)),
  sh('SAV',"Alright. This is my banger. Not the slop version. The real one.",stg('SAV'),close,"SAV'S TAPE"),sh('',"Sav does 'Closing Costs' like it's a stadium. Ranger nods along. Scout howls on the chorus.",stg('SAV',{fast:1,cheer:1}),wide,"SAV'S TAPE"),
  sh('MARCUS',"This one's an original. Ladies and gentlemen. Flow Pros.",stg('MARCUS'),close,'FLOW PROS JINGLE'),sh('MARCUS',"🎵 FLOW PROS. WE SEND IT. FLOW PROS. WE MEND IT. FLOW PROS. YOUR PIPES ARE, A CRIME SCENE 🎵",stg('MARCUS',{fast:1}),close,'FLOW PROS JINGLE'),
  sh('ERIN',"Okay. Okay. Nobody look at me. Everybody look at me.",stg('ERIN'),close,"ERIN'S POWER BALLAD"),sh('',"Erin goes for the big note. She gets the big note. Marcus stands up. Marcus cries a little. He says it's allergies. It isn't.",stg('ERIN',{up:1,cheer:1}),wide,"ERIN'S POWER BALLAD"),
  {cap:['DEREK',"...One note."],env:'night',cam:t=>[VAN[0]+2.2,1.4,VAN[1]+4.4,VAN[0]-.8,1.3,VAN[1]+1,40],van:2,track:'VAN RADIO'},{cap:['',"Derek sings one note from the van door. He holds it for eleven seconds. The whole street can hear it. It's beautiful. He goes back inside."],env:'night',cam:t=>[VAN[0]+3.4,1.8,VAN[1]+6,VAN[0]-.6,1.1,VAN[1]+.6,44],van:2},
  sh('MARCUS',"Bro. Your turn. Pick a song. Any song. I'm judging.",stg(null),wide)],()=>choose('WILL SINGS:',[['A SLOW ONE',"You sing a slow one. Erin mouths every word with you. Louie howls once, at the right part."],['A FAST ONE',"You sing a fast one. You lose the words halfway. Marcus does the rest. It's a duet now."],["SAV'S SONG","You do Sav's song. Sav does the ad-libs. Sav says it's the second best version. His is the first."],['THE FLOW PROS JINGLE',"You do the Flow Pros jingle. Marcus loses it. Marcus calls you a J. Marcus says it's the best night of his life."]].map(([l,s])=>({l,f:()=>{const sc=RI(6,10);say(null,[s,'THE CREW RATES IT: '+sc+'/10.']);['ERIN','MARCUS','SAV'].forEach(id=>addHeart(id,1));if(l.includes('JINGLE'))jCall('sang my jingle better than me')}}))));}
/* ---------- dog park day ---------- */
const dogParkDay=d=>d>=2&&d%7===0,DPARK=[31,-10.8];
const dogParkNow=()=>dogParkDay(S.day)&&hour()>=14&&hour()<17;
const SM6=SCHED.MARCUS;SCHED.MARCUS=(h,d)=>dogParkDay(d)&&h>=14&&h<17?['out',DPARK[0]-1.6,DPARK[1]+1.6]:SM6(h,d);
const SR2=SCHED.RANGER;SCHED.RANGER=(h,d)=>dogParkDay(d)&&h>=14&&h<17?['out',DPARK[0]+2,DPARK[1]+1.8]:SR2(h,d);
on('tick',dt=>{if(dogParkDay(S.day)&&hour()>=12.5&&!S.talked.dpChat){S.talked.dpChat=1;chatPost('MARCUS','DOG PARK. meadow. 2pm. all of them');later(()=>chatPost('RANGER','bringing scout'),900)}
 if(!dogParkNow()){for(const d of dogs)if(d.dpark){d.dpark=0;if(d.owner==='MARCUS'){d.x=R(12,20);d.z=R(-18,-11)}}return}
 DOGS.forEach((dd,i)=>{const d=dogs.find(q=>q.id===dd.id);if(!d||d.leash||d.lost||(i===0&&(P.scene!=='out'||d.stay)))return;if(i===0&&Math.hypot(P.x-DPARK[0],P.z-DPARK[1])>9)return;d.dpark=1;d.scene='out';
  if(d.fetchT>0)return;const a=time*(.5+i*.07)+i*.9,r2=2.2+(i%3)*.9,tx=DPARK[0]+Math.cos(a)*r2,tz=DPARK[1]+Math.sin(a)*r2*.7,dx=tx-d.x,dz=tz-d.z,l=Math.hypot(dx,dz);
  if(l>10){d.x=tx;d.z=tz}else if(l>.15){const s=Math.min(l,(dd.id==='diesel'?1.2:3.2)*dt);d.x+=dx/l*s;d.z+=dz/l*s;d.ang=Math.atan2(dx,dz);d.mv=1;d.walk+=dt}});});
on('drawOut',near=>{if(!dogParkNow()||!near(DPARK[0],DPARK[1]))return;const n=npc.RANGER;if(n&&n.sc==='out')return;/* Scout is drawn with Ranger */});
on('objsOut',out=>{if(dogParkNow())out.push({k:'dpball',x:DPARK[0],z:DPARK[1]+2.6,r:1.4,label:'THROW THE BALL'})});
on('use',o=>{if(o.k!=='dpball')return false;dogParkFetch();return true});
function dogParkFetch(){S.stats.dogpark=(S.stats.dogpark||0)+1;const r2=Math.random(),win=r2<.12?'diesel':r2<.45?'prince':pick(['biscuit','nova','cheech','peanut','louie','scout']),bx=DPARK[0]+R(-1,3),bz=DPARK[1]-3.2;
 const pack=[...DOGS.map(d=>({id:d.id,col:d.col,col2:d.col2,band:d.band,s:d.s})),{id:'scout',col:SCOUT.col,col2:SCOUT.col2,band:SCOUT.band,s:SCOUT.s}],spd={diesel:.25,cheech:.55,peanut:.8,prince:1,louie:.85,scout:.95,biscuit:.9,nova:.92};
 const st=t=>{c3Person(DPARK[0],DPARK[1]+2,Math.PI,Object.assign({},WILL_LOOK,{arm:t<.6?2.6-t*3:.2}));const k=t<.6?0:Math.min(1,(t-.6)/1.4);c3Push();c3T(lerp(DPARK[0],bx,k),.15+Math.sin(k*Math.PI)*3,lerp(DPARK[1]+1.6,bz,k));c3Ball(.12,.12,.12,'#a0c020','#e8f060',6,3);c3Pop();
  pack.forEach((d,i)=>{const kk=Math.min(1,Math.max(0,(t-.8)/2.2)*(d.id===win?1:spd[d.id]*.85)),x0=DPARK[0]-3+i*.8,z0=DPARK[1]+1;c3Dog(lerp(x0,bx+(i-4)*.2,kk),lerp(z0,bz+.3,kk),Math.atan2(bx-x0,bz-z0),{col:d.col,col2:d.col2,band:d.band,s:d.s,walk:kk<1?t*1.6:0,sit:kk>=1&&d.id!==win})})};
 const cam=t=>[DPARK[0]+5,2.6,DPARK[1]+4,DPARK[0],.6,DPARK[1]-1,52],nm=win==='scout'?'SCOUT':DOGS.find(d=>d.id===win).name;
 cut=mkCut([{cap:['',"Dog park day. Seven dogs, plus Scout. You throw the ball. Eight dogs leave at once."],env:'day',cam,stage:st},
  {cap:['',win==='diesel'?"...DIESEL gets it. Diesel. Prince stopped. Prince let him have it. Prince will never speak of this.":nm+" gets it."+(win==='louie'?" Louie brings it back to you. Then lies on it.":win==='prince'?" Of course Prince gets it. Prince always gets it. Diesel arrives a minute later, proud of the effort.":" Diesel is still on his way. He'll get there.")],env:'day',cam:t=>[bx+2.6,1.4,bz+2.6,bx,.4,bz,44],stage:t=>st(t+3)},
  {cap:[pick(['MARCUS','RANGER']),win==='diesel'?"BRO. DIESEL. DIESEL GOT IT. I'm calling everybody.":pick(["Again. Throw it again. They're not even tired.","Scout and Louie are inseparable now. Look at 'em.","Best day of the week. Every week."])],env:'day',cam,stage:t=>st(t+4)}],()=>{for(const d of dogs)if(d.id===win||Math.random()<.4)bumpDog(d,1);addHeart('MARCUS',1);addHeart('RANGER',1);if(win==='diesel')toast('DIESEL GOT THE BALL. HISTORY.')});}
/* Louie and Scout are best friends now */
on('tick',()=>{if(!dogParkNow())return;const L=dogs[0],n=npc.RANGER;if(L.scene==='out'&&n&&n.sc==='out'&&Math.hypot(L.x-n.x,L.z-n.z)<3&&!L.say&&Math.random()<.004)L.say={s:'*plays with Scout*',t:2}});
/* ---------- Ruby playdates ---------- */
const HIDES=[['in:home',3.9,4.6,'behind the couch'],['in:home',9.7,2.7,'next to the bed'],['in:home',1.5,.9,'behind the fridge'],['out',5.9,-17.9,'under the hammock'],['out',-2.5,-12,'behind the grow tent'],['out',6.3,-14.2,'by the shed']];
on('talk',id=>{});
const talkTo5=talkTo;talkTo=function(id){if(id==='RUBY'&&(S.met||{}).RUBY&&!asleep(id,hour())&&people(P.scene).some(n=>n.id==='RUBY')&&!S.rubyHide){hook('talk',id);choose('RUBY WANTS TO PLAY',[{l:'HIDE AND SEEK',off:S.talked.hideSeek?'ONE ROUND. SHE IS TIRED. SHE IS NOT TIRED.':0,f:hideSeek},{l:'LOUIE IS THE BAD GUY',f:louieVillain},{l:'JUST SAY HI',f:()=>talkTo5(id)}]);return}talkTo5(id)};
function hideSeek(){S.talked.hideSeek=1;const hs=HIDES.filter(x=>x[0]===P.scene),h=pick(hs.length?hs:HIDES);S.rubyHide={sc:h[0],x:h[1],z:h[2],where:h[3],until:S.min+90};say('RUBY',"COUNT TO TEN. NO PEEKING. ...ONE. TWO. TEN!");talk.then=()=>toast('RUBY IS HIDING. FIND HER. SHE GIGGLES WHEN YOU ARE CLOSE.');}
const SR3=SCHED.RUBY;SCHED.RUBY=(h,d)=>{const H2=S&&S.rubyHide;return H2?[H2.sc,H2.x,H2.z]:SR3(h,d)};
on('tick',()=>{const H2=S.rubyHide;if(!H2)return;const r2=npc.RUBY;if(r2){r2.x=H2.x;r2.z=H2.z;r2.sc=H2.sc;r2.route=[];r2.mv=0;r2.hide=1}
 if(S.min>H2.until){S.rubyHide=null;if(r2)r2.hide=0;toast('RUBY JUMPS OUT FROM '+H2.where.toUpperCase()+'. "I WIN!"');return}
 if(P.scene===H2.sc&&Math.hypot(P.x-H2.x,P.z-H2.z)<3&&r2&&!r2.say&&Math.random()<.02)r2.say={s:pick(['*giggle*','hee hee','*GIGGLE*','shhh']),t:1.4}});
const talkTo6=talkTo;talkTo=function(id){const H2=S.rubyHide;if(id==='RUBY'&&H2){S.rubyHide=null;if(npc.RUBY)npc.RUBY.hide=0;addHeart('RUBY',2);S.stats.hideSeek=(S.stats.hideSeek||0)+1;say('RUBY',pick(["YOU FOUND ME. HOW. HOW DID YOU FIND ME.","NO. NO FAIR. AGAIN. ...No, I'm tired. AGAIN."]));later(()=>{if(npc.MAMA)say('MAMA',"She's been talking about hiding "+H2.where+" all week. All. Week.")},2500);return}talkTo6(id)};
function louieVillain(){S.stats.villain=(S.stats.villain||0)+1;addHeart('RUBY',1);const inH=P.scene==='in:home',bx=inH?5.5:3,bz=inH?3.4:-14;
 const st=t=>{c3Person(bx-.9,bz+.4,1.2,Object.assign({},LOOK.RUBY,{walk:Math.sin(t*2)>0?t:0,arm:1.6+Math.sin(t*8)*.6}));c3Push();c3T(bx-.6,.5,bz+.4);c3RZ(-.6+Math.sin(t*8)*.4);c3Box(-.02,0,-.02,.02,.5,.02,'#8a5a34');c3Pop();
  c3Dog(bx+.9,bz,-1.6,{sit:1,up:t>4?-.5:.1,eyes:t>4?'sleepy':'side',band:DOGS[0].band,y:inH?0:undefined});c3Person(bx-1.7,bz+.3,1.2,Object.assign({},WILL_LOOK,{arm:.8,y:inH?0:undefined}))};
 const cam=t=>[bx+.2,1.6,bz+3.6,bx,.6,bz+.3,46],sc=inH?'in:home':'out',sh=(w,s)=>({cap:[w,s],sc,cam,stage:st});
 cut=mkCut([sh('RUBY',"LOUIE IS THE BAD GUY. HE STOLE THE MOON. WILL, YOU'RE MY HORSE."),sh('',"Louie accepts the role. He has always been ready for this role."),sh('RUBY',"BAD GUY! GIVE BACK THE MOON!"),sh('',"Louie yawns. The villain yawns. Ruby is FURIOUS."),
  sh('RUBY',"...He's a good bad guy. He can stay."),sh('',"Louie falls asleep mid-battle. Ruby declares victory. The moon is safe.")]);}
/* ---------- Mama: more saga, Ruby updates, Ruby on the call, and you can call her ---------- */
ROOMMATE.push("The pitbull ate the TV remote. Then she ordered a new remote. Then the pitbull ate the new remote. Will. She ordered a THIRD remote.",
 "She has eleven packages at the door. Eleven. She doesn't open them. They just live there now. They're roommates too.","She turned the thermostat to eighty. I turned it to sixty-two. We haven't spoken in a day. The pitbull picked a side. It was hers.",
 "She asked if I could 'be quieter when I breathe.' I was asleep, Will. I was ASLEEP.","The pitbull growls at my coffee. Only my coffee. She says he 'senses energy.' My energy is COFFEE.");
const RUBYNEWS=["Ruby learned a new word. It's 'no' but longer. 'Noooooooo.'","Ruby put a grape in the DVD player. We don't have DVDs. Where did she find a DVD player.","Ruby told the pitbull it was a 'good boy.' The pitbull cried. Real tears. I've never seen it.","Ruby wants to be a plumber. Like Marcus. Marcus is going to be insufferable.","Ruby drew a picture of you. You're very tall in it. Louie is taller.","Ruby is obsessed with the word 'escrow.' She learned it from Sav. She uses it for everything."];
const answerCall3=answerCall;answerCall=function(fr){answerCall3(fr);if(fr!=='MAMA'||!ft||!ft.mama)return;const L=ft.lines;L.splice(4,0,['MAMA','Also. Ruby update. '+pick(RUBYNEWS)]);if(Math.random()<.6)L.splice(5,0,['RUBY',pick(["HI WILL. HI. WHERE'S LOUIE. SHOW ME LOUIE.","GIVE ME THE PHONE. I HAVE THE PHONE. HI.","I'M THE BOSS OF THE PHONE NOW."])],['',"Ruby has the phone. Ruby shows you the ceiling. Then her ear. Then the pitbull's door. Mama gets the phone back."]);};
const ftMama0=ftMama;ftMama=function(f){const w=f.lines[f.i]&&f.lines[f.i][0];if(w!=='RUBY'){ftMama0(f);return}render3D({sc:'set',night:1,lamps:()=>c3Lamp(0,2.6,-1,'#ffe8c0',6,1.3),cam:[0,1,.6,0,.85,-.6,46],stage:t=>{c3Box(-4,-.1,-4,4,0,3,'#a89078','#c8b098');c3Box(-4,0,-3,4,3,-2.8,'#d8c0a0','#f0dcc0');c3Person(0,-.6,0,Object.assign({},LOOK.RUBY,{arm:1.4+Math.sin(time*8)*.4,up:.3}))}});};
on('phoneUpdate',m=>{if(PTABS[m.tab]!=='CHAT'||!pressed('a'))return false;menu=null;choose('CALL SOMEONE',[{l:'CALL MAMA',r:'SHE IS UP',f:()=>{S.stats.calledMama=(S.stats.calledMama||0)+1;answerCall('MAMA')}},{l:'CALL MARCUS',r:'HE WILL PICK UP',f:()=>answerCall()},{l:'NEVER MIND',f:()=>{}}]);return true});
on('phoneDraw',(m,x,y,w,h,top,bot)=>{if(PTABS[m.tab]==='CHAT'){r('#3aa858',x+w-58,top-1,52,11);text(gl('a')+': CALL',x+w-54,top-1,1,'#ffffff',null)}return false});
ACH.push(['KARAOKE NIGHT','Sing at karaoke night',()=>(S.stats.karaoke||0)>=1,15],['DOG PARK','Throw the ball at dog park day',()=>(S.stats.dogpark||0)>=1,10],['FOUND YOU','Find Ruby in hide and seek',()=>(S.stats.hideSeek||0)>=1,10],['MAMA\'S FAVORITE','Call Mama yourself 3 times',()=>(S.stats.calledMama||0)>=3,10]);
