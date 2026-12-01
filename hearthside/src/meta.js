/* =====================================================================
   MILDLY AWARE. Everyone got out of the slopverse. Everyone is pretty sure
   this is real life. Everyone has small doubts. Nobody says the word
   "game." Just hints in what they say, a look at the camera now and then,
   people noticing the pause, the edge of the map, repeated lines, and a
   handful of one-time scenes that poke at it in a funny way.
   ===================================================================== */
const HINTS={
 ERIN:["Do you ever feel watched? Like, lovingly. From slightly above and behind you.","The fridge restocks every night. I'm not asking questions. I'm just noticing.","Why do we only ever have, like, ten things to do? Not complaining.","If you could see yourself from above right now, you'd fix your posture.","Our neighbors say the same things a lot. Like they only have a few lines. ...Rude of me. Ignore that."],
 MARCUS:["Bro. Why does my truck only ever go to the meadow and back.","You ever notice my dogs never leave the yard? Like there's a rule. I didn't make that rule.","I keep saying 'see one, send one.' I can't stop. It's like it's my line.","Bro, the sky did a thing. Like a blink. Like it reloaded.","You ever feel like somebody's holding a controller? ...Nah. Nah. Forget it."],
 SAV:["I tried to list a house past the trees. There's no past the trees.","My mom calls every day. I never see her. I always pick up though.","Every buyer has one of two faces. I'm just noticing. I'm a details guy.","I don't know how I know this, but my tape has exactly seven tracks. Not six. Not eight."],
 DEREK:["...I've never moved the van more than forty feet. I don't think I'm allowed.","Sometimes I think I only exist right here. In this spot. By the van."],
 RANGER:["Been here forever. Or since this morning. Hard to say.","The woods go on forever. You just can't walk into them. Nobody can. Nobody's ever wanted to.","Funny. The fire's always lit at exactly five."],
 THORNBACK:["...Sometimes the whole world holds very still, little keeper. As if someone has paused it. Then it goes on."],
 MAMA:["I have been up since four. I've ALWAYS been up since four. Has it always been four?","My roommate never leaves the house. Neither does anybody, really. Have you noticed? We all just... stay on this street."],
 RUBY:["Why does Will have a remote for everything?","THE SKY IS A PICTURE.","Louie looked at me through the TV."]};
const SIDE={ERIN:'ERIN (TO NOBODY)',MARCUS:'MARCUS (TO NOBODY)',SAV:'SAV (TO NOBODY)'};
/* sometimes a line is a little too aware */
const talkTo3=talkTo;talkTo=function(id){if(HINTS[id]&&(S.met||{})[id]&&S.talked[id]&&!asleep(id,hour())&&Math.random()<.16){hook('talk',id);say(id,pick(HINTS[id]));S.stats.hints=(S.stats.hints||0)+1;if(Math.random()<.4)talk.then=()=>{const n=npc[id];if(n){n.say={s:'...',t:1.6};n.look=2}};return}talkTo3(id)};
/* a look at the camera */
on('tick',dt=>{if(Math.random()>dt*.012||cut||modalOn())return;const L=people(P.scene).filter(n=>!n.player&&!travelling(n)&&!asleep(n.id,hour())&&Math.hypot(n.x-P.x,n.z-P.z)<8);if(!L.length)return;const n=pick(L);n.look=2.2;n.say={s:pick(['...?','(looks right at you)','...hm.','huh.']),t:2}});
on('tick',dt=>{for(const n of Object.values(npc))if(n.look>0){n.look-=dt;if(camPos)n.ang=Math.atan2(camPos.x-n.x,camPos.z-n.z)}});
/* they notice the pause */
const openMenu1=openMenu;openMenu=function(k){openMenu1(k);if(k==='pause'&&S&&S.seen.opening)S._paused=1};
on('tick',()=>{if(!S._paused)return;S._paused=0;if(Math.random()>.3)return;const near=people(P.scene).filter(n=>!n.player&&!asleep(n.id,hour())&&Math.hypot(n.x-P.x,n.z-P.z)<9);const who=near.length?pick(near).id:dogs[0].scene===P.scene?'LOUIE':null;if(!who)return;
 toast(who==='LOUIE'?'LOUIE NOTICED THAT. HE IS NOT GOING TO SAY ANYTHING.':who+': '+pick(['"...DID EVERYTHING JUST STOP?"','"WEIRD. I LOST LIKE A SECOND."','"YOU GOOD? YOU FROZE."','"I BLINKED. EVERYONE BLINKED."']))});
/* ---------- the one-time scenes ---------- */
const META=[];
function metaOnce(k,test,shots,after){META.push({k,test,shots,after});}
on('tick',()=>{if(cut||modalOn())return;for(const m of META){if((S.metaSeen||{})[m.k])continue;let ok=false;try{ok=m.test()}catch(e){}if(ok){(S.metaSeen||(S.metaSeen={}))[m.k]=1;cut=mkCut(m.shots(),()=>{S.stats.metaScenes=(S.stats.metaScenes||0)+1;if(m.after)m.after()});return}}});
/* the edge of the map */
metaOnce('edge',()=>P.scene==='out'&&S.day>=2&&(P.x<-39||P.x>40||P.z<-19.3||P.z>15.4),()=>{const x=P.x,z=P.z,a=P.ang,st=t=>{c3Person(x+Math.sin(t*6)*.04,z,a,Object.assign({},WILL_LOOK,{walk:t*.8}))};return[
 {cap:['',"Will keeps walking. The trees don't get any closer. His legs are going. He is not."],cam:t=>[x-Math.sin(a)*2.6-Math.cos(a)*2.4,4.2,z-Math.cos(a)*2.6+Math.sin(a)*2.4,x+Math.cos(a)*.7,1,z-Math.sin(a)*.7,50],stage:st},
 {cap:['RANGER',"Nobody goes past the trees. Nobody's ever wanted to. Weird, right?"],cam:t=>[x-Math.sin(a)*2.6-Math.cos(a)*2.4,4.2,z-Math.cos(a)*2.6+Math.sin(a)*2.4,x+Math.cos(a)*.7,1,z-Math.sin(a)*.7,50],stage:t=>{st(t);c3Person(x+Math.cos(a)*1.4,z-Math.sin(a)*1.4,a-1.57,Object.assign({},C3RANG))}},
 {cap:['RANGER',"...Don't think about it. Go home. Have a snack."],cam:t=>[x-Math.sin(a)*2.6-Math.cos(a)*2.4,4.2,z-Math.cos(a)*2.6+Math.sin(a)*2.4,x+Math.cos(a)*.7,1,z-Math.sin(a)*.7,50],stage:t=>{st(t);c3Person(x+Math.cos(a)*1.4,z-Math.sin(a)*1.4,a+1.2,Object.assign({},C3RANG))}}]});
/* Marcus repeats himself */
metaOnce('repeat',()=>S.day>=3&&P.scene==='out'&&people('out').some(n=>n.id==='MARCUS'&&Math.hypot(n.x-P.x,n.z-P.z)<3.2)&&(S.met||{}).MARCUS,()=>{const n=npc.MARCUS,x=n.x,z=n.z,cam=t=>[x+2.6,1.6,z+2.2,x,1.2,z,44],st=t=>{c3Person(x,z,.9,Object.assign({},C3MARC,{arm:.5}));c3Person(x+.9,z+1.4,-2.4,Object.assign({},C3ERIN));c3Person(x-.9,z+1.4,2.4,Object.assign({},WILL_LOOK))};const sh=(w,s)=>({cap:[w,s],cam,stage:st});
 return[sh('MARCUS',"Bro. Six dogs, one truck, zero regrets."),sh('ERIN',"You said that yesterday. Word for word. Same face."),sh('MARCUS',"...It's a good line."),sh('ERIN',"You said it the day before too."),sh('MARCUS',"Bro, everybody has a catchphrase. That's normal. That's a normal thing to have. ...Right?"),sh('',"Nobody answers. Somewhere, Derek says \"I drive the van\" to no one.")]});
/* Will's desk at night */
metaOnce('desk',()=>S.day>=4&&hour()>=21&&P.scene==='in:home'&&Math.hypot(P.x-6.4,P.z-1.2)<1.6&&(erinHome()||coop),()=>{const cam=t=>[8.4,1.9,3.8,6.2,1,.6,46],st=t=>{deskStage(t);c3Person(5.5,1.7,2.6,Object.assign({},C3ERIN,{up:-.2}))},sh=(w,s)=>({cap:[w,s],sc:'in:home',night:1,cam,stage:st});
 return[sh('',"Late. Will's at the desk. Erin looks over his shoulder at the screen."),sh('ERIN',"Why is there a file called louie_final_FINAL_v2."+"js?"),sh('WILL',"...Work stuff."),sh('ERIN',"Why does it have a picture of our house in it. From above."),sh('WILL',"Reference."),sh('ERIN',"Okay. ...Okay. I'm going to bed. I'm going to think about this in bed."),sh('',"Louie walks in, looks at the screen, looks at Will, and walks out. He knows exactly what it is.")]});
/* Derek and the forty feet */
metaOnce('derek',()=>S.day>=3&&P.scene==='out'&&Math.hypot(P.x-VAN[0],P.z-VAN[1]-1.6)<2.6&&hour()>=17&&!asleep('DEREK',hour()),()=>{const cam=t=>[VAN[0]+2.4,1.6,VAN[1]+4.8,VAN[0]-.6,1.2,VAN[1]+.8,42],sh=(w,s)=>({cap:[w,s],cam,van:2});
 return[sh('DEREK',"...Will. Can I tell you something."),sh('DEREK',"I tried to drive to the next town. The van just... stopped. At the end of the road. Like it hit a feeling."),sh('DEREK',"So I parked. Right here. Where I always park. It felt right. It felt like where I go."),sh('WILL',"...That's normal."),sh('DEREK',"Yeah. Yeah. ...I drive the van. That's my whole part.")]});
/* Sav's weirdest showing */
metaOnce('sav',()=>S.day>=5&&P.scene==='out'&&people('out').some(n=>n.id==='SAV'&&Math.hypot(n.x-P.x,n.z-P.z)<3)&&(S.met||{}).SAV,()=>{const n=npc.SAV,x=n.x,z=n.z,cam=t=>[x+2.2,1.5,z+2,x,1.25,z,42],st=t=>c3Person(x,z,.8,Object.assign({},LOOK.SAV,{arm:.4})),sh=(w,s)=>({cap:[w,s],cam,stage:st});
 return[sh('SAV',"Weird listing today. Three bed, two bath. I went in the third bedroom. It was the same bedroom. As the second one. Like, exactly."),sh('SAV',"Same plant. Same lamp. Same angle on the lamp."),sh('WILL',"...Saves on furniture."),sh('SAV',"That's what I told the buyer. You good? For real? ...You looked away just now. Right when I said it."),sh('SAV',"Hydrate.")]});
/* split screen: Will and Erin notice the line */
metaOnce('split',()=>coop&&S.day>=2&&hour()>=9&&PLAYERS,()=>{const cam=t=>[3,1.6,4.6,3,1.2,2,46],st=t=>{c3Person(2.2,2.2,.6,Object.assign({},WILL_LOOK));c3Person(3.8,2.2,-.6,Object.assign({},C3ERIN))},sh=(w,s)=>({cap:[w,s],sc:'in:home',cam,stage:st});
 return[sh('ERIN',"Do you ever feel like there's a line between us? Like, right down the middle?"),sh('WILL',"...Emotionally?"),sh('ERIN',"No. Like a LINE. A yellow one. Sometimes it's sideways."),sh('WILL',"Don't be weird."),sh('ERIN',"YOU don't be weird. ...It's gone now. It's back. It's gone.")]});
/* after the first Knockout */
metaOnce('hasbara',()=>(S.stats.games||0)>=1&&!!(S.stats.hasbara)&&P.scene==='in:home'&&(friendsHere().includes('MARCUS')||S.day>=6),()=>{const cam=t=>[1.5,2.1,6.6,2.6,.85,3.4,50],st=couchStage(HB.home,['MARCUS','ERIN']),sh=(w,s)=>({cap:[w,s],sc:'in:home',cam,stage:st,tv:1});
 return[sh('MARCUS',"Bro. You put yourself in your own fighting game. With a super move."),sh('MARCUS',"And Erin's in it. And Louie's in it. And I'M in it. ...How'd you get my face so right."),sh('WILL',"...References."),sh('MARCUS',"Bro, if you can put us in a game, what if somebody put US in a— ...nah. Nah. That's a J thought."),sh('ERIN',"Play the next round. Stop thinking. Thinking is how we got in the slop.")]});
/* Thornback, at night, on the nature of things */
metaOnce('thorn',()=>S.day>=7&&hour()>=21&&P.scene==='out'&&Math.hypot(P.x-THORN[0],P.z-THORN[1])<5,()=>{const cam=t=>[THORN[0]+5,2.2,THORN[1]+5.4,THORN[0],1.2,THORN[1]+.6,48],sh=(w,s)=>({cap:[w,s],env:'night',thornUp:1,cam});
 return[sh('THORNBACK',"...Little keeper. Do you ever wonder who keeps you?"),sh('WILL',"...Erin, mostly."),sh('THORNBACK',"...Hm. Yes. Erin. ...And someone else, I think. Someone who comes back every day. And turns on the lights."),sh('THORNBACK',"...They are very kind. They let us sleep. zzz...")]});
ACH.push(['DONT THINK ABOUT IT','See 4 of the strange moments',()=>(S.stats.metaScenes||0)>=4,20]);
