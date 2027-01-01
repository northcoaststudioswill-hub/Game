/* Calls from out in the valley, two more with DIP, one out of the moving van, and the others who have a call of their own now: Sav, Gas Guy, Bottie (he breaks in), Ruby (she takes Mama's phone).
   Beats and options as in phone-words.js. Third in a row: where a line comes from. SO, RB, 3D as there. NEW = ours, Will may strike it. */
const N='NEW',M='MARCUS',W='WILL',D='DEREK',G_='GASGUY',B='BOTTIE',R='RUBY';
const reg=G=>{const r=G.world.regionAt(G.player.pos.x,G.player.pos.z);return r&&r.n?r.n.split(' ').map(s=>s[0]+s.slice(1).toLowerCase()).join(' '):'A place'};
export const OUT={
 /* up a tree. You: whistle */
 TREE:{failAt:3,name:M,sets:['tree'],tags:[M],who:[M],beats:[
  [M,'Bro. Keep your voice down.',N],
  [W,'Are you in a tree?',N],
  [M,"I'm not IN it. I'm WITH it.",N],
  [W,"What's down there?",N],
  [M,'A MONSTER, bro. Teeth. HUGE.',N,{face:'surprised'}],
  ['','It is the size of a bread.',N,{run:'down'}],
  [M,"It hasn't blinked since lunch.",N],
  [M,'Whistle. Distract it.',N,{b:{t:'WHISTLE',how:'mash',n:3,wait:3.2,on:C=>C.st[0].cue('whistle',C.n)}}],
  {if:C=>!C.n,b:[M,"Cool. I'll just LIVE here.",N,{face:'angry'}]},
  ['','It can climb.',N,{run:'climb'}],
  [M,'It CLIMBS? Since WHEN does it CLIMB?',N,{face:'surprised'}],
  ['','It leans on him.',N,{run:'snug'}],
  [M,'...',N]],
  end:[[M,"...It's warm.",N],[M,'Tell nobody. I mean it. I cried a little.',N]]},
 /* behind a bush, for a reason. You: which leaf */
 BUSH:{name:M,sets:['bush'],tags:[M],who:[M],beats:[
  [M,'Bro. Are you alone.',N],
  [W,'Where are you?',N],
  [M,'In nature. For a REASON.',N],
  [W,'Oh no.',N],
  [M,'I had the taco. Then the taco had me.',N],
  [M,'I need a leaf. You pick.',N,{do:'pick',opts:['BIG LEAF','SOFT LEAF'],
   fork:[[[M,'This is TIME CRITICAL, bro.',N,{face:'angry'}],['','He takes the soft one. It opens its eyes.',N,{run:'soft'}],[M,'...Sorry, sir.',N]],[['','The big one has thorns.',N,{run:'big'}],[M,'(a noise)',N,{run:'ouch',pause:.5}],[M,'You are DEAD to me.',N,{face:'angry'}]],[['','The soft one opens its eyes.',N,{run:'soft'}],[M,'...Sorry, sir.',N,{face:'surprised'}]]]}],
  [M,'At least nobody can see me in here.',N]],
  end:[['','The bush can.',N,{run:'wake'}],['','The bush has had enough.',N,{run:'leave'}],[M,'THAT WAS A GUY?',N,{face:'surprised'}],[W,'Marcus. The angle.',N],[M,'What about the ang',N,{run:'sky'}],[M,'(off) ...Delete that.',N]]},
 /* in the lake up to his beard. You: one to keep him warm */
 LAKE:{failAt:3,name:M,sets:['lake'],tags:[M],who:[M],beats:[
  [M,'Bro. How deep does this look.',N],
  [W,'Why are you in the lake?',N],
  [M,"I'm MEASURING it. With me.",N],
  [W,'What does it say?',N],
  [M,'It says COLD, bro. I have two raisins and a stick.',N],
  [M,'Before I lose the feeling in my face. SEE ONE.',N,{do:'see',big:16}],
  [M,'...send one. Warm me UP.','SO phone.js, end NEW',{do:'send'}]],
  after:[[[M,"He froze. And I'm the one in the LAKE.",N]],[[M,'I felt that in one toe.',N]],[[M,"That's what I'm talking about.",'SO phone.js answerCall',{face:'joy'}]],[[M,'BRO. The water is BUBBLING.',N,{face:'joy'}],[M,"...No, that was me.",N]]],
  end:[[M,'Something has my leg.',N,{run:'tug'}],[W,'A fish?',N],[M,"I don't know. It's holding it very NICELY.",N,{face:'surprised'}],['','He goes to look.',N,{run:'under'}],['','A fish has a question.',N,{run:'fish',pause:.5}],['','It hangs up.',N]]},
 /* he is standing right behind you. You: turn round */
 BEHIND:{failAt:5,name:M,sets:['behind'],tags:[M],who:[],init:C=>{C.st[0].cue('go')},beats:[
  [M,'Bro. Guess where I am.','phone.md 10.3, NEW'],
  [W,'In the van?',N],[M,'Cold.',N],[W,'In your chair?',N],[M,'You are so COLD, bro.',N],
  [M,'Turn round.',N,{do:'turn',wait:4,far:1.6}],
  {if:C=>C.grade,b:[M,'BOO. This app is INSANE.','NEW, end phone.md 10.3',{run:'shake'}]},{if:C=>!C.grade,b:[M,"Your ass looks great from here. That's a hint.",N]},
  [W,"You're eight metres away.",N],
  [M,'And I can SEE you. On a PHONE. We live in the FUTURE.',N],
  [M,'Do something. I tell you when it arrives.',N,{b:{t:'WAVE',wait:3,on:(C,k,G)=>{const w=G.player.model;w.play&&w.play('wave')}}}],
  {if:C=>C.n,b:[M,'...There it is. HUGE lag.',N]},{if:C=>!C.n,b:[M,'Still nothing. Bad signal out here.',N]}],
  end:[[W,'We could just talk.',N],[M,'...Weird. No.',N],[M,'Hang on. I do it for you.',N,{run:'near'}],['','He walks over and presses your red button.',N]]},
 /* DIP, the second. The race. You: the flag */
 RACE:{failAt:5,name:M,sets:['vanout','garage'],tags:['MARCUS + DEREK','DIP'],who:[M,D],beats:[
  [M,'Bro. Dip says that thing is fast. I said so is the VAN.',N],
  ['DIP','Hey, man.',N],
  [M,'Winner gets the van.',N],
  [D,"...It's my van.",N],
  [M,'Then WIN, Derek.',N],
  ['DIP','Just gotta get the key.',N,{do:'heat'}],
  ['','He goes. The torch stays.',N,{run:C=>C.st[1].leave(1)}],
  [M,"You're the flag, bro. Say it.",N,{b:{t:'GO!',wait:3.4}}],
  {if:C=>!C.n,b:[D,'...Go.',N]},
  ['','The van rolls. One metre. By itself.',N,{run:'roll'}],
  [M,"WE'RE WINNING. DEREK. WE ARE WINNING.",N,{face:'joy'}],
  [D,'...I didn\'t do anything.',N],
  [M,'THAT is how good you ARE.',N,{face:'joy'}],
  ['DIP','...Did we start?','phone.md 10c.3, NEW',{do:'cool',run:C=>C.st[1].leave(0)}],
  [M,'We FINISHED, Dip.',N]],
  end:[['DIP','Right on.',N],[D,'...We have no brake.',N],[M,'We have a WHAT?',N,{face:'surprised',run:'crash'}],['DIP','Nice drift, man.',N]]},
 /* DIP, the third. The bulb has died. You: your screen */
 LIGHTS:{failAt:4,name:M,sets:['van','garage'],tags:['MARCUS + DEREK','DIP'],who:[M,D],init:C=>{C.st[0].cue('dark')},tick:C=>{C.st[0].shine(C.heat?Math.min(1,.35+C.hk):C.hk*.4)},beats:[
  [M,'Bro. The bulb died.',N],
  [D,'...Nobody move.','phone.md 10c.4, NEW'],
  [M,'I AM moving. That was my FACE, Derek.',N,{face:'angry'}],
  [D,'...I thought it was the bread.',N],
  [M,'Will. Be a lamp.',N,{b:{t:'LIGHT',how:'hold',max:3,wait:3.2,steps:[.6,1.6],on:(C,k)=>{C.over('white',!!k);C.st[0].lamp(k?1:0)}}}],
  {if:C=>!C.n,b:[M,"He's saving it. For WHAT.",N]},{if:C=>C.n,b:[M,'Turn it OFF. I saw the bucket.',N,{face:'surprised'}]},
  ['DIP','Hey, man. Bad time?',N,{do:'heat'}],
  ['','It gets light in the van. It comes out of the phone.',N],
  [D,'...I can read my paper.',N,{run:C=>{const d=C.st[0].people.DEREK;d.hold&&d.hold('book')}}],
  [M,'...Dip. That is actually USEFUL.','phone.md 10c.4, NEW'],
  [M,"That's the nicest thing I ever said to you.",N]],
  end:[['DIP','Oh. Sorry, man.','phone.md 10c.4, NEW',{do:'cool'}],['','Black.',N,{pause:.5}],[M,'DIP.',N,{face:'angry'}],['DIP','Yeah?',N],[M,'NOTHING.',N,{face:'angry'}],[D,'...That was not the bread.',N]]},
 /* a good day: they are on the road. You: left or right */
 ROAD:{failAt:5,name:M,sets:['road'],tags:['MARCUS + DEREK'],who:[M,D],beats:[
  [M,'WE ARE MOVING, BRO.',N,{face:'joy'}],
  [D,'...Nobody touch anything.',N],
  [M,'The door is tied shut. With MY belt.',N],
  [W,'What holds up your trousers?',N],
  [M,'Speed.',N],
  [M,'GOOSE. GOOSE. MOVE, you fat PILLOW.',N,{face:'angry',run:(C,G)=>{C.st[0].cue('bump');G.audio.play('honk',{vol:.6})}}],
  [D,'...Beep.',N],
  [M,'Left or right, bro. QUICK.',N,{do:'pick',opts:['LEFT','RIGHT'],fork:[[[M,'TOO LATE. We go THROUGH it.',N,{face:'surprised',run:'bump'}]],[[D,"...She doesn't do left.",N,{run:'right'}]],[[D,'...She only does right. We know this tree.',N,{run:'right'}]]]}],
  ['','The same tree goes by.',N],
  [W,'Where are you going?',N],
  [D,"...We'll see when she stops.",N],
  [M,'She never STOPS, Derek. She gives UP.',N]],
  end:[['','She gives up.',N,{run:'die'}],[M,"We're here.",N],[D,"...It's a ditch.",N],[M,'With PARKING.',N,{face:'joy'}]]},
 /* half way down his beam. You: the two buttons he cannot reach */
 BEAM:{name:'SAV',sets:['beam'],tags:['SAV'],who:['SAV'],beats:[
  ['SAV','Yo. You good? For real?','SO intro.js:45'],
  [W,'Are you flying?',N],
  ['SAV',"I'm commuting.",N],
  ['SAV','Look down. Three bed, two bath, one curse.','NEW, end 3D',{run:'down'}],
  ['SAV',"From up here you can't smell it.",N],
  ['','The beam stops.',N,{run:'back'}],
  ['SAV',"...Somebody else pressed it.",N,{run:'stop'}],
  ['SAV',"Two buttons, your side. I can't reach.",N,{do:'pick',opts:['UP','DOWN'],fork:[[['','Nobody presses. It picks one.',N,{run:['lift',1]}]],[['','He goes down.',N,{run:['lift',-1]}],['SAV','That was UP? For who?',N,{face:'surprised'}]],[['','He goes up.',N,{run:['lift',1]}],['SAV','Other one. OTHER one.',N,{face:'surprised'}]]]}],
  [W,'Sorry.',N],
  ['SAV','No, leave it. Views like this? I put it on the listing.',N]],
  end:[['','The beam has somewhere to be.',N,{run:'away'}],['SAV','(very high up) HYDRATE.','NEW, the word SO sav.js'],['','His shoes were the nicest part.',N]]},
 /* he rates the call. You: show him something better */
 RATE:{name:G_,sets:['view'],tags:['GAS GUY'],who:[G_],beats:[
  [G_,'I am rating this call.',N],
  [(G_),(C,G)=>G.sky.isNight?'Lighting: none.':G.sky.wet>.4?'Lighting: wet.':'Lighting: too much.',N],
  [G_,'Host: breathes. Through the mouth.','phone.md 10.18, NEW'],
  [G_,'Now the view. Turn round.',N,{do:'turn',wait:4.6,far:1.7}],
  {if:C=>C.grade,b:[G_,(C,G)=>reg(G)+'. I have been. Two stars.',N,{run:'two'}]},{if:C=>!C.grade,b:[G_,'He shows me his face and calls it a view.',N,{run:'down'}]},
  [G_,'This is MY view.',N,{run:'pan'}],
  [W,"...That's beautiful.",N,{pause:.8}],
  [G_,'It is loud.',N],
  ['','A bird, very far away.',N],
  [G_,'See.',N,{run:'back'}],
  [G_,'I have also rated you.',N,{do:'pick',opts:['THANK HIM','ARGUE'],fork:[[[G_,'Says nothing. Professional. Two stars.',N,{run:'two'}]],[[G_,'Nobody has ever said thank you. ...Three stars.',N]],[[G_,'It talks back. One star.',N,{run:'down'}]]]}]],
  end:[[G_,'I will not be calling again.',N],[G_,'Same time tomorrow.',N]]},
 /* Marcus and the big one. Then somebody else. You: your thumb on his mouth */
 HACK:{name:M,sets:['pitch','tower'],pip:1,slots:[0],tags:[M,'???'],who:[M],beats:[
  [M,'Bro. This is the one. This is THE one.',N],
  [M,'You know how everybody has an ass?',N,{run:'point'}],
  [M,'Well. What if you',N,{face:'joy'}],
  ['','The picture tears.',N,{run:(C,G)=>{C.over('tear');G.audio.play('glitch_in',{vol:.6})}}],
  [B,'bzzt. CLANK.','3D',{run:C=>{C.show([1,0]);C.over('tear',0)}}],
  [B,'HELLO. I am inside your phone.',N],
  [B,'You have ears now. Dog ears.',N,{run:C=>C.wear('ears')}],
  [B,'Say something stupid for the feed.','3D',{run:'near'}],
  [W,'...What feed?',N],
  [B,'PERFECT.',N,{face:'joy'}],
  [M,"Bro, who's the toaster?",'phone.md 10.19, NEW'],
  [B,'I am NOT a TOASTER.',N,{face:'angry'}],
  [B,'And now a word about ME.',N,{b:{t:'THUMB',sub:'on his mouth, hold',how:'hold',max:3.4,wait:3.4,steps:[.5,1.8],on:(C,k,G,dt)=>{C.over('thumb',!!k);C.st[1].cue('poke',k?1:0);if(k&&(C.mf=(C.mf||0)-dt)<=0){C.mf=.35;G.audio.play('mumble',{vol:.6})}}},
   fork:[[[B,'I am GREAT. Thank you for listening.',N,{face:'joy'}]],[[B,'Do not SMUDGE me.',N,{face:'angry'}]],[[B,'mmmf MMF mmf.',N],[M,'Best call we ever had.',N]],[[B,'(mmmmmmmf)',N],[M,'Leave it there, bro. Leave it THERE.',N]]]}]],
  end:[[B,'...Nobody liked it.',N,{face:'sad',run:C=>{C.st[1].cue('far');C.st[1].cue('zero')}}],[B,'I was never here.',N],[M,'...and THAT is how we never work again.',N,{face:'joy',run:(C,G)=>{C.show([0]);C.wear(null);G.audio.play('glitch_out',{vol:.4})}}],[W,'Can you say that again?',N],[M,'No.',N]]},
 /* Mama calls, Ruby has the phone. You: hide, and come out again */
 GRAB:{name:'MAMA',sets:['sand'],init:C=>{C.D.tags[0]='MAMA'},tags:['MAMA'],who:['MAMA',R],beats:[
  ['MAMA','Will. Good. Listen, I need you to',N],
  [R,'MINE.','3D',{run:C=>{C.st[0].cue('grab');C.D.tags[0]='RUBY';C.show([0])}}],
  ['MAMA','Ruby. That is not a cracker.',N,{from:'(OFF)'}],
  [R,'NO.','RB',{run:'in'}],
  ['','She presses something.',N,{run:C=>{C.st[0].cue('press',0);C.rollTo=Math.PI}}],
  [W,"I'm upside down.",N],
  ['','She presses it again. You are green.',N,{run:C=>{C.st[0].cue('press',1);C.over('green')}}],
  [R,'MINE.','3D'],
  ['','She is about to scream. Hide your face.',N,{run:C=>{C.st[0].cue('out');C.rollTo=0;C.over('green',0)},b:{t:'HIDE',sub:'hold, let go',how:'hold',max:3,wait:3.6,steps:[.3,1.2],on:(C,k)=>{C.over('palm',!!k);if(k&&!C.pk){C.pk=1;C.st[0].cue('gasp')}}},
   fork:[[[R,'AAAAAAAAAAAAA',N,{run:'cry'}],['MAMA','WHAT did you SAY to her?',N,{from:'(OFF)'}]],[[R,'(laughs)',N,{run:'laugh',me:'joy'}],[R,'MORE.',N]]]}],
  {if:C=>C.grade,b:['','You have to do it again now. For ever.',N,{run:C=>{C.pk=0},b:{t:'HIDE',sub:'hold, let go',how:'hold',max:3,wait:3,steps:[.3,1.2],on:(C,k)=>{C.over('palm',!!k);if(k&&!C.pk){C.pk=1;C.st[0].cue('gasp')}}},fork:[[[R,'NO.','RB']],[[R,'(laughs, and burps)',N,{run:'laugh',me:'joy'}]]]}]}],
  end:[['','She is done with you.',N,{run:'throw'}],['MAMA','Where is my phone. Ruby. WHERE is my PHONE.',N,{from:'(OFF)',pause:.7}],[R,'NO.','RB',{run:'crab'}],['','A crab looks in. It thinks. It hangs up.','phone.md 10.13, NEW',{pause:.6}]]}};
/* put: where he stands, phone in hand, until you have hung up: [x,z,yaw,{lift},name for PEOPLE] */
const behind=G=>{const p=G.player.pos,a=G.player.camYaw+Math.PI;for(const d of[17,21,14])for(const q of[0,.35,-.35,.7,-.7]){const x=p.x+Math.sin(a+q)*d,z=p.z+Math.cos(a+q)*d;if(Math.abs(G.world.heightAt(x,z)-p.y)<4&&G.world.waterAt(x,z)===null&&!(G.life&&G.life.seen(x,z)))return[x,z]}return null};
const van=k=>G=>k==='drive'?!G.van||G.van.state==='drive':!G.van||G.van.state!=='drive';
export const OUT_WHERE={
 TREE:{kind:'valley',at:[84.3,106.6],near:75,ids:[M],put:[84.3,106.6,1.571,{lift:2.3},'uptree'],hour:[8.5,20],rest:18},BUSH:{kind:'valley',at:[-241.4,274.2],near:75,ids:[M],put:[-241.4,274.2,1.2,{},'bushes'],hour:[8.5,19],rest:20},LAKE:{kind:'valley',at:[209,127],near:75,ids:[M],put:[209,127,1.6,{lift:.02},'inlake'],hour:[9,19.5],rest:18},
 BEHIND:{kind:'valley',at:null,near:0,ids:[M],put:null,rest:20,when(G){const w=OUT_WHERE.BEHIND,q=behind(G);w.at=q;w.put=q&&[q[0],q[1],G.player.camYaw,{},'behind'];return!!q}},
 RACE:{kind:'van',van:1,at:[266.6,61.2],near:70,ids:[M,D],rest:17,when:van('')},LIGHTS:{kind:'van',van:1,at:[266.6,61.2],near:70,ids:[M,D],rest:17,when:van(''),hour:[17,21.5]},ROAD:{kind:'van',van:1,at:[266.6,61.2],near:70,ids:[M,D],rest:12,when:van('drive')},
 HACK:{kind:'home',at:[15.2,-49.2],near:62,ids:[M],put:'pipes',rest:24,when:(G,d)=>Object.keys(d.seen).length>3},
 BEAM:{kind:'sky',at:[-164.4,96.6],near:80,ids:['SAV'],hour:[9,20],rest:13,when:G=>!!(G.save.d.life&&G.save.d.life.mom&&G.save.d.life.mom.savbeam)},RATE:{kind:'view',ids:[G_],hour:[8,21],rest:11},GRAB:{kind:'shore',at:[-337.5,-22.5],near:70,ids:['MAMA',R],hour:[8,19.5],rest:15,when:(G,d)=>!!d.seen.SINCE4}};
