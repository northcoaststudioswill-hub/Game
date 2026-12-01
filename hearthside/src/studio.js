/* =====================================================================
   WILL'S GAME STUDIO and SPROUT RACES.
   Studio: on WILL-OS, pick a genre and a theme (some combos are hits), put
   Louie in it or don't, ship it. Launch bugs happen. Fake internet reviews
   come in, sales come in over three mornings, Marcus says it was his idea
   and takes a cut, and every game goes in a box on the shelf over the desk.
   Races: every few days at the meadow. Bet on a sprout and watch. Marcus
   always bets on the wrong one, and if Will wins he says Will rigs everything.
   ===================================================================== */
const GENRES=['PLATFORMER','FIGHTER','COZY','PUZZLE','RACING'],THEMES2=['LOUIE','SPROUTS','PLUMBING','DABS','THE LANTERN'];
const HITS={'COZY|LOUIE':3,'FIGHTER|PLUMBING':3,'PUZZLE|SPROUTS':3,'RACING|DABS':2.5,'PLATFORMER|THE LANTERN':3,'FIGHTER|LOUIE':1.5,'COZY|THE LANTERN':2,'PLATFORMER|SPROUTS':1.5};
const BUGS=[['The dog walks through walls.','I respect it.',1],['Every character is Marcus for one frame.','Haunting.',-1],['The game saves over itself if you sneeze.','Scary.',-2],['You can clip under the map and find a second, worse game.','Better than the first one.',1.5],['The music plays twice, slightly out of sync.','Accidentally a banger.',.5],['Louie is 40 feet tall in the credits.','Correct.',1]];
const NAMEP={LOUIE:['Louie','Pate','Good Boy'],SPROUTS:['Sprout','Leaf','Seedling'],PLUMBING:['Pipe','Flow','Clog'],DABS:['Cloud','Haze','Send One'],'THE LANTERN':['Lantern','Ember','Glow']};
const NAMES2={PLATFORMER:['Jump','Quest','Run'],FIGHTER:['Knockout','Brawl','Showdown'],COZY:['Days','Garden','Home'],PUZZLE:['Puzzle','Blocks','Logic'],RACING:['Racer','Rally','Kart']};
function studioMenu2(){if(S.talked.madeGame){say(null,"You already shipped a game today. Will needs to touch grass. Or at least Louie.");return}
 choose('NEW GAME: GENRE',GENRES.map(gn=>({l:gn,f:()=>choose('NEW GAME: THEME ('+gn+')',THEMES2.map(th=>({l:th,f:()=>choose('PUT LOUIE IN IT?',[{l:'YES. CAMEO.',r:'HE WANTS ROYALTIES',f:()=>shipGame(gn,th,1)},{l:'NO',r:'HE WILL KNOW',f:()=>shipGame(gn,th,0)}])})))})));}
function shipGame(gn,th,cameo){S.talked.madeGame=1;S.min+=180;const bug=Math.random()<.32?pick(BUGS):null;let sc=4+(HITS[gn+'|'+th]||0)+(cameo?1.5:0)+(bug?bug[2]:0)+R(-1,1.2);sc=clamp(sc,1,10);
 const stars=clamp(Math.round(sc/2),1,5),name=(pick(NAMEP[th])+' '+pick(NAMES2[gn])).toUpperCase()+(Math.random()<.2?' 2':''),gm={n:name,g:gn,th,cameo,bug:bug?bug[0]:null,stars,sc,day:S.day,earned:0,left:3,rev:[]};
 const R2=[];R2.push(stars>=4?pick(["Played it for six hours. Forgot to eat. 5 stars.","My kid asked for a sequel. I don't have a kid.","Cozy, weird, perfect. Who is this Will guy."]):stars>=3?pick(["It's fine. It's a game. I played it.","Solid. The menu music slaps.","Better than it has any right to be."]):pick(["I don't know what I just played.","Refunded. Then bought it again. Then refunded.","The title screen was the best part."]));
 R2.push(cameo?pick(["Louie carried this game. 5 stars for Louie, 2 for the game.","Who is the orange dog and why is he judging me. 5 stars.","The dog is the only good character. Correct choice."]):pick(["Louie is not in this game. 2 stars.","Where is the dog. There's always a dog. 1 star.","Fine, but it needed a Shiba."]));
 if(bug)R2.push('"'+bug[0]+'" '+bug[1]);else R2.push(pick(["No bugs. Suspicious. 4 stars.","Ran fine on my toaster.","Shipped on time? In this economy?"]));
 R2.push(th==='PLUMBING'?"Plumbing is very realistic. My sink is now leaking. -Marcus (not Marcus)":th==='DABS'?"I got a contact high from the title screen.":th==='SPROUTS'?"A LEAF sprout reviewed this. It just says 'hop'.":"Played it on the couch. Fell asleep. Good sign.");gm.rev=R2;
 (S.games||(S.games=[])).unshift(gm);S.stats.gamesShipped=(S.stats.gamesShipped||0)+1;for(const k in ROOMS)if(k.startsWith('home'))delete ROOMS[k];S.decorV=(S.decorV||0)+1;
 cut=mkCut([{cap:['',"Three hours. Genre: "+gn.toLowerCase()+". Theme: "+th.toLowerCase()+"."+(cameo?" Louie supervises his own cameo.":" Louie watches from the doorway, uncredited.")],sc:'in:home',cam:t=>[5.6,1.6,2.4,6.4,1.1,.4,46],stage:deskStage},
  ...(bug?[{cap:['WILL',"...Huh. "+bug[0]+" ...Shipping it."],sc:'in:home',cam:t=>[8,1.7,2.9,6.4,1.1,.6,44],stage:deskStage}]:[]),
  {cap:['WILL',"\""+name+"\" is live. GG. Pushing to main."],sc:'in:home',cam:t=>[8,1.7,2.9,6.4,1.1,.6,44],stage:deskStage}],
  ()=>{toast(name+': '+'*'.repeat(stars)+' ('+stars+'/5). SALES COME IN EACH MORNING.');later(()=>{chatPost('MARCUS','bro i saw '+name.toLowerCase());chatPost('MARCUS',stars>=4?'that was my idea. i want 10%':'that was not my idea. 0%')},1200);if(cameo)later(()=>{if(dogs[0])dogs[0].say={s:'royalties.',t:2.4};toast('LOUIE WANTS ROYALTIES. PAID IN PATE.')},2200)});}
on('day',()=>{let tot=0,cutM=0;for(const gm of S.games||[]){if(gm.left<=0)continue;const pay=Math.round(gm.sc*gm.sc*1.1*(gm.left/3));gm.left--;let p=pay;if(gm.stars>=4){const c=Math.round(pay*.1);cutM+=c;p-=c}gm.earned+=p;tot+=p}
 if(tot){S.shek+=tot;later(()=>toast('GAME SALES OVERNIGHT: +₪'+tot+(cutM?'  (MARCUS TOOK ₪'+cutM+')':'')),1800);if(cutM)later(()=>chatPost('MARCUS','took my 10%. consulting fee. see one send one'),2600)}});
function gamesMenu(){const L=S.games||[];if(!L.length){say(null,'No games yet. Make one.');return}choose('YOUR GAMES ('+L.length+')',L.slice(0,7).map(gm=>({l:gm.n,r:'*'.repeat(gm.stars)+' ₪'+gm.earned,f:()=>say(null,[gm.n+': '+gm.g.toLowerCase()+', '+gm.th.toLowerCase()+'. '+gm.stars+' stars.',...gm.rev.map(r2=>'REVIEW: '+r2)])})));}
const openPC1=openPC;openPC=function(){const was=menu;openPC1();if(menu&&menu.k==='choice'){menu.opts.splice(menu.opts.length-1,0,{l:'MAKE A GAME',r:'3 HRS',off:S.talked.madeGame?'ONE GAME A DAY':0,f:studioMenu2},{l:'YOUR GAMES',r:String((S.games||[]).length),f:gamesMenu})}};
/* the shelf over the desk: one box per game */
on('room',(h,coll,night)=>{if(!h.home||!S||!S.games||!S.games.length)return;c3Box(6.1,1.92,.02,7.75,1.98,.3,'#6a4428','#a87048');S.games.slice(0,8).forEach((gm,i)=>{const c=['#e23b5e','#3aa858','#2f7fd0','#e8b820','#a070e8','#e88020','#40a8a0','#f070a8'][(gm.n.length+i)%8];c3Box(6.18+i*.19,1.98,.06,6.32+i*.19,2.24,.26,c,c3Mix(c,'#ffffff',.4))})});
ACH.push(['INDIE DEV','Ship a game from WILL-OS',()=>(S.stats.gamesShipped||0)>=1,10],['STUDIO','Ship 5 games',()=>(S.stats.gamesShipped||0)>=5,30],['CRITICALLY ACCLAIMED','Ship a 5-star game',()=>(S.games||[]).some(gm=>gm.stars>=5),25]);

/* ---------- sprout races ---------- */
const RACERS=[{n:'THE HONORABLE MOSS',who:'RANGER',type:4,w:1.25},{n:'TURBO JR',who:'MARCUS',type:3,w:1},{n:'PEBBLE',who:'THORNBACK',type:1,w:.95},{n:'DEWEY',who:null,type:2,w:1.05}];
const raceDay=d=>d>=2&&d%3===1,RACE=[27.4,-11.2];
on('objsOut',out=>{if(raceDay(S.day)&&hour()>=15&&hour()<19)out.push({k:'race',x:RACE[0]+1,z:RACE[1]+1.6,r:1.6,label:S.talked.race?'RACE IS OVER':'SPROUT RACE'})});
on('tick',()=>{if(raceDay(S.day)&&hour()>=14&&!S.talked.raceChat){S.talked.raceChat=1;chatPost('RANGER','sprout race at the meadow. 3 to 7. moss is ready.');later(()=>chatPost('MARCUS','turbo jr is gonna DESTROY moss. betting everything'),1000)}});
on('drawOut',near=>{if(!raceDay(S.day)||!near(32,RACE[1])||(cut&&cut.race))return;for(const z of[-10.2,-12.6])c3Box(27,0,z-.03,38,.08,z+.03,'#f4f4f8');for(const z of[-12.6,-10.2])c3Box(37.82,0,z-.06,37.94,1.3,z+.06,'#f4f4f8');c3Box(37.82,1.1,-12.6,37.94,1.3,-10.2,'#e23b5e','#f05878');c3Box(37.7,0,-12.6,38.06,.01,-10.2,'#ffffff');
 if(hour()>=15&&hour()<19&&!S.talked.race)RACERS.forEach((rc,i)=>c3Sprout(27.6,-10.5-i*.6,rc.type,{ang:1.5708,hop:Math.abs(Math.sin(time*4+i))*.08}))});
on('use',o=>{if(o.k!=='race')return false;if(S.talked.race){say('RANGER',"That's it for today. Moss needs rest. Moss is a professional.");return true}
 choose('BET ON A SPROUT',RACERS.map(rc=>({l:rc.n,r:rc.who?rc.who:'WILD',f:()=>choose('HOW MUCH?',[5,10,25].map(a=>({l:'₪'+a,off:S.shek<a?'NOT ENOUGH SHEKELS':0,f:()=>runRace(rc,a)})).concat([{l:'JUST WATCH',f:()=>runRace(rc,0)}]))})));return true});
function runRace(bet,amt){S.talked.race=1;S.shek-=amt;const W2=RACERS.map(rc=>rc.w*R(.7,1.3)),wi=W2.indexOf(Math.max(...W2)),win=RACERS[wi],mBet=pick(RACERS.filter((rc,i)=>i!==wi));
 const spd=RACERS.map((rc,i)=>i===wi?1:R(.78,.95)),pos=(i,t)=>27.6+10.2*clamp(smooth(0,7,t)*spd[i]+Math.sin(t*3+i*2)*.02,0,1);
 const stage=t=>{RACERS.forEach((rc,i)=>c3Sprout(pos(i,t),-10.5-i*.6,rc.type,{ang:1.5708,hop:Math.abs(Math.sin(t*9+i*1.7))*.18}));
  c3Person(30,-13.6,0,Object.assign({},C3RANG,{arm:Math.abs(Math.sin(t*3))*.6}));c3Person(32,-13.8,0,Object.assign({},C3MARC,{arm:1+Math.sin(t*8)*.6}));c3Person(34,-13.6,0,Object.assign({},WILL_LOOK,{up:.1}));
  c3Dog(35,-13.4,0,{sit:1,up:.3,band:DOGS[0].band});for(const z of[-10.2,-12.6])c3Box(27,0,z-.03,38,.08,z+.03,'#f4f4f8');for(const z of[-12.6,-10.2])c3Box(37.82,0,z-.06,37.94,1.3,z+.06,'#f4f4f8');c3Box(37.82,1.1,-12.6,37.94,1.3,-10.2,'#e23b5e','#f05878');c3Box(37.7,0,-12.6,38.06,.01,-10.2,'#ffffff')};
 const sh=(w,s,cam,tt)=>({cap:[w,s],env:hour()<18?'day':'gold',cam,stage:tt?(t=>stage(t+tt)):stage}),side=t=>[32+Math.sin(t*.2),2.6,-5.6,32,.4,-11.2,52];
 const c=mkCut([sh('',"Sprout race at the meadow. Four sprouts, one track, zero rules. You bet on "+bet.n+(amt?' (₪'+amt+').':'. Just for fun.')),
  sh('MARCUS',"All in on "+mBet.n+". Bro. It's a lock. I can feel it in my pipes.",t=>[33.2,1.6,-10.6,32,1.1,-13.8,46]),
  sh('',"GO! The sprouts hop. Most of them hop forward.",t=>[26.6+t*1.3,1.2,-8.4,28.6+t*1.4,.3,-11.4,50]),
  sh('RANGER',pick(["Steady, Moss. Steady. Like we practiced.","Moss doesn't sprint. Moss arrives."]),side,3.2),
  sh('',win.n+" WINS!",t=>[40.2,1.4,-8.2,37,.3,-11.4,48],5.5)],()=>{
   const won=win===bet;if(won&&amt){const pay=amt*(bet.w<1?4:3);S.shek+=pay;toast('YOU WON ₪'+pay+'!')}else if(amt)toast('YOUR SPROUT LOST. ₪'+amt+' GONE.');
   if(won){say('MARCUS',pick(["J. You rig everything. I KNOW you rig everything.","Bro. Rigged. This is rigged. You rigged a sprout race. J.","Every time. EVERY time, bro. You're a J and you rig everything."]));jCall('rigged the sprout race');S.stats.raceWins=(S.stats.raceWins||0)+1}
   else say('MARCUS',win===mBet?"...I didn't bet on that one. I said I bet on that one. I meant that one.":pick(["Turbo Jr got distracted. By a bee. That's on the bee.","Next time. Next time I bet on the one that wins."]));S.min+=40;});
 c.race=1;cut=c;}
ACH.push(['RIGGED','Win a sprout race bet',()=>(S.stats.raceWins||0)>=1,15]);
