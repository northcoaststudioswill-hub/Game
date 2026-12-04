/* =====================================================================
   THE STREET AT NIGHT.
   - Fireflies in the meadow, by the pond and around the Lantern after dark.
   - A telescope at the plaza: eight constellations to find, alone, with
     Erin (blanket, Louie on her feet) or with Ranger (he names them).
   - Night-shift neighbors: after midnight Derek is still tinkering on the
     van, Ranger does his rounds with River, and Marcus is out on
     "a normal late-night thing" carrying nothing.
   ===================================================================== */
const TEL=[LANTERN[0]+3.4,LANTERN[1]-2.6];
const nightNow=()=>hour()>=19.5||hour()<5;
on('drawOut',near=>{if(!S||!nightNow())return;
 for(const [cx,cz,rr,n] of[[33,-9.5,8,16],[LANTERN[0],LANTERN[1],6,10],[POND[0],POND[1],5,8]]){if(!near(cx,cz))continue;for(let i=0;i<n;i++){const a=i*2.4+time*(.12+(i%3)*.05),q=time*1.7+i*1.3;if(Math.sin(q)<-.35)continue;const x=cx+Math.cos(a)*rr*(.35+(i%5)*.15),z=cz+Math.sin(a*1.3)*rr*(.35+(i%4)*.18),y=.4+Math.abs(Math.sin(time*.8+i))*1.1;c3Box(x-.03,y,z-.03,x+.03,y+.06,z+.03,'#e8f860','#f8ff90',1)}}
 if(near(TEL[0],TEL[1])){c3Push();c3T(TEL[0],0,TEL[1]);for(const a of[0,2.1,4.2]){c3Push();c3RY(a);c3Box(-.02,0,.28,.02,1,.34,'#4a4258');c3Pop()}c3Box(-.06,.95,-.06,.06,1.08,.06,'#6a6078');c3Push();c3T(0,1.1,0);c3RY(2.6);c3RZ(-.75);c3Cyl(6,.07,.05,-.42,.42,'#4a5a78','#8aa0c8');c3Pop();c3Pop()}});
on('objsOut',out=>out.push({k:'scope',x:TEL[0],z:TEL[1],r:1.3,label:'TELESCOPE'}));
const CONS=[['THE LANTERN','A big bright dot, a small bright dot, and a line between them. It looks like a lantern. It looks like THE lantern.'],['THE DOG','Four legs, one tail, definitely a dog. Possibly a Louie. Ranger insists he looks fed.'],['THE SPROUT','A tiny hopping shape. It seems to wave. It definitely just waved.'],['THE VAN','Four wheels, a roof, and one very small Derek.'],
 ['THE BOWL','A perfect circle. It looks full. Louie would like a word.'],['THE J','A letter "J," made of stars. Marcus has already claimed it. In writing.'],['THE PODIUM','A box with a tiny star on top. Bibi has requested naming rights.'],['THE LOADING SCREEN','Three dots in a row. Pause. Three dots. It keeps blinking. Nobody likes this one.']];
const starsLeft=()=>CONS.map((c,i)=>i).filter(i=>!(S.stars||[]).includes(i));
function findStar(){const L=starsLeft();if(!L.length)return null;const i=pick(L);(S.stars||(S.stars=[])).push(i);S.stats.stars=S.stars.length;SFX.ok();return CONS[i]}
on('use',o=>{if(o.k!=='scope')return false;if(!nightNow()){say(null,pick(["A telescope. In daylight it shows: a tree, a sprout waving, and Marcus's dogs doing something unrepeatable.","Too bright to see stars. You see Erin's flowers instead. They look great from here.","You look through it. A very detailed view of the Lantern. It hums at you."]));return true}
 const n=(S.stars||[]).length,O=[{l:'LOOK ALONE',r:n+' / '+CONS.length,f:starAlone}];
 O.push({l:'WITH ERIN',r:'A BLANKET',off:S.talked.starsE?'ALREADY DID TONIGHT':0,f:starsErin},{l:'WITH RANGER',r:'HE KNOWS THEM',off:!(S.met||{}).RANGER?'MEET RANGER FIRST':S.talked.starsR?'ALREADY DID TONIGHT':0,f:starsRanger},{l:'NEVER MIND',f:()=>{}});choose('THE NIGHT SKY',O);return true});
function starAlone(){S.min+=25;const c=findStar();if(!c){say(null,"You've found them all. The sky is a lot more friendly when you know its names.");return}
 say(null,['You find one.',c[0]+'. '+c[1],'STARS FOUND: '+S.stars.length+' / '+CONS.length+'.']);if(!starsLeft().length)talk.then=starsDone}
function starsDone(){if(S.talked.starsDone||S.starsDone)return;S.starsDone=1;S.shek+=80;toast('ALL EIGHT CONSTELLATIONS FOUND. +₪80. THE LOADING SCREEN BLINKS AT YOU.')}
const starStage=(o)=>t=>{const [x,z]=[TEL[0]-1.4,TEL[1]+1.8];c3Box(x-.9,0,z-.7,x+.9,.04,z+.7,'#c06048','#e88868');
 c3Person(x-.4,z,Math.PI/2,Object.assign({},WILL_LOOK,{y:.05,lie:1,eyes:'happy'}));c3Person(x+.4,z,Math.PI/2,Object.assign({},o.ranger?LOOK.RANGER:C3ERIN,{y:.05,lie:1,eyes:'happy',arm:o.t>1?.9:0}));
 if(o.ranger)c3Dog(x+1.2,z+.2,-1.2,{sit:1,band:RIVER.band,col:RIVER.col,col2:RIVER.col2,s:RIVER.s});c3Dog(x-1.2,z-.1,1.2,{sit:1,up:-.4,eyes:'sleepy',band:DOGS[0].band})};
function starScene(who,lines,after){const x=TEL[0]-1.4,z=TEL[1]+1.8,sh=(w,s)=>({cap:[w,s],sc:'out',env:'night',night:1,cam:t=>[x+.2,.9,z-2.8+t*.03,x,.5,z+.1,52],stage:starStage({ranger:who==='RANGER',t:1})});cut=mkCut(lines.map(([w,s])=>sh(w,s)),after)}
function starsErin(){S.talked.starsE=1;S.min+=60;const c=findStar();const L=[['',"Erin brings a blanket. A thermos. A second thermos, for Louie, who gets water in it. They lie down by the telescope."],['ERIN',pick(["Okay. Which one's the good one?","I read a book about this. I'm going to be wrong about all of it."])]];
 if(c)L.push(['ERIN',"Look. That one. "+c[0]+". See it?"],['',c[1]],['WILL',"I see it. ...I see it now."]);else L.push(['WILL',"We found them all, you know."],['ERIN',"I know. I'm just looking at the rest of them. For fun."]);
 L.push(['ERIN',pick(["It's weird. It looks like somebody put them there on purpose.","I like how small we are. It makes the pasta thing feel smaller."])],['',"Louie sleeps on Erin's feet. The stars do their thing. Nobody checks the time."]);
 starScene('ERIN',L,()=>{addHeart('ERIN',1);S.stats.starDates=(S.stats.starDates||0)+1;toast('STARGAZING WITH ERIN. +1 HEART.'+(c?' STARS FOUND: '+S.stars.length+' / '+CONS.length:''));if(c&&!starsLeft().length)starsDone()})}
function starsRanger(){S.talked.starsR=1;S.min+=50;const c=findStar();const L=[['',"Ranger turns up with River and a flask of something warm. He doesn't say why. He doesn't have to."],['RANGER',pick(["Out here you get the whole sky. No walls. I like that.","You look up long enough, it starts to look back. In a friendly way."])]];
 if(c)L.push(['RANGER',"There. "+c[0]+". Took me a month to see it. Then I couldn't unsee it."],['',c[1]]);else L.push(['RANGER',"Found them all, huh. Good. Now you can just look."]);
 L.push(['RANGER',pick(["I was in a lot of weird places before this one. The stars were the same in all of them. That was nice.","Don't tell River. He thinks the Dog constellation is named after him."])],['',"River looks up. River also looks very proud. He's just a dog. He's an excellent dog."]);
 starScene('RANGER',L,()=>{addHeart('RANGER',1);toast('STARGAZING WITH RANGER. +1 HEART.'+(c?' STARS FOUND: '+S.stars.length+' / '+CONS.length:''));if(c&&!starsLeft().length)starsDone()})}
/* ---------- the night shift ---------- */
NIGHT.DEREK=h=>h<25.6;NIGHT.RANGER=h=>h<25.4;NIGHT.MARCUS=h=>h>=24.1&&h<25.2;
const PATROL=[['out',LANTERN[0]-3,LANTERN[1]+3.2],['out',-14,3.2],['out',22,6],['out',POND[0]-4,POND[1]-3],['out',2,2.6]];
const SRn=SCHED.RANGER,SMn=SCHED.MARCUS;
SCHED.RANGER=(h,d)=>h>=24&&h<25.4?PATROL[Math.floor((h-24)*2.6)%PATROL.length]:SRn(h,d);
SCHED.MARCUS=(h,d)=>h>=24.1&&h<25.2?(h<24.6?['out',VAN[0]+3.2,VAN[1]+3.6]:['out',LANTERN[0]+4.4,LANTERN[1]-3.2]):SMn(h,d);
const NLINES={DEREK:["...Can't sleep. The engine's humming. It's a good hum.","...I do my best work at two. It's quiet. The van talks to me.","...Don't tell Marcus I'm up. He'll want to be up too. Loudly.","...Come look. Under the hood. That's a pipe. Look at it. It's so clean."],
 RANGER:["Rounds. Somebody has to. Foxes don't check themselves.","Quiet tonight. River's got his ears up. He hears something. It's probably nothing.","Look up. See that one? The Dog. Don't tell Louie he's in the sky. It'll go to his head.","Couldn't sleep either. It's a good street. I like walking it when nobody's looking."],
 MARCUS:["Bro. Bro. Shh. I'm not doing anything. I'm doing a normal late-night thing.","I'm taking out the trash. ...I don't have a bag. It's a metaphor.","Don't tell Erin I'm out here. She'll write me up. She writes me up in her sleep.","I found a business idea at the bottom of the fridge. It's a pickle. ...It's just a pickle."]};
const talkTo11=talkTo;talkTo=function(id){if(hour()>=24&&NLINES[id]&&NIGHT[id]&&NIGHT[id](hour())){hook('talk',id);say(id,bagPick('NL'+id,NLINES[id]));const nm=S.nightMet||(S.nightMet={});if(!nm[id]){nm[id]=1;addHeart(id,1);S.stats.nightTalks=(S.stats.nightTalks||0)+1;later(()=>toast('A NIGHT-SHIFT NEIGHBOR: '+id+'. +1 HEART. ('+Object.keys(nm).length+' / 3)'),500)}return}talkTo11(id)};
ACH.push(['STAR CHARTS','Find all 8 constellations',()=>(S.stars||[]).length>=CONS.length,25],['BLANKET AND LOUIE','Stargaze with Erin 3 times',()=>(S.stats.starDates||0)>=3,15],['NIGHT SHIFT','Meet Derek, Ranger and Marcus after midnight',()=>Object.keys(S.nightMet||{}).length>=3,20]);
Object.assign(NEWS_T,{stars:['A NEW STAR IS NAMED','Local couple stares at the sky for an hour. The sky "did not object."'],nightTalks:['NIGHT SHIFT SPOTTED','Several neighbors were seen out after midnight. Nobody will say why. Marcus "had a bag."'],starDates:['STARGAZING ON THE PLAZA','Two residents, a blanket, a thermos, and a dog on somebody\'s feet.']});
