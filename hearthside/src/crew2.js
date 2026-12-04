/* =====================================================================
   THE CREW 2.0: Erin's garden (new plants, her own goals and rewards),
   Ruby's sleepover (the fort, the 3 AM wakeup, Mama's pickup; Louie hides
   all night), Ruby's red toy cars hidden around the house, and studio
   sessions with Sav (make a beat together).
   ===================================================================== */
/* ---------- Erin's garden 2.0 ---------- */
Object.assign(ITEMS,{rose:{n:'ROSE',c:'#d02040',gift:4,love:['ERIN','MAMA','SAV'],desc:'A red rose from the garden. Erin grew the first one.'},
 lavender:{n:'LAVENDER',c:'#a080e0',gift:3,love:['ERIN','RANGER','THORNBACK'],desc:'Lavender. The whole house smells like it.'},
 tomato:{n:'TOMATO',c:'#e83828',gift:2,love:['MARCUS','MAMA'],desc:'Garden tomato. Cook it into salsa with Erin.'},
 pepper:{n:'PEPPER',c:'#48a838',gift:2,love:['MARCUS','DEREK'],desc:'Garden pepper. Spicy. Marcus says it is not spicy.'},
 salsa:{n:'GARDEN SALSA',c:'#e05030',gift:4,love:['MARCUS','SAV','DEREK'],desc:"Erin's garden salsa. Marcus puts it on everything."},
 seed_rose:{n:'ROSE SEEDS',c:'#c04060',desc:'Plant in the garden beds out back.'},seed_lav:{n:'LAVENDER SEEDS',c:'#8060c0',desc:'Plant in the garden beds out back.'},
 seed_tomato:{n:'TOMATO SEEDS',c:'#c03828',desc:'Plant in the garden beds out back.'},seed_pepper:{n:'PEPPER SEEDS',c:'#388828',desc:'Plant in the garden beds out back.'}});
Object.assign(PRICE,{rose:14,lavender:9,tomato:4,pepper:4,salsa:8});
FLOWERS.push('rose','lavender','tomato','pepper');Object.assign(FCOL,{rose:['#d02040','#f8c0c8'],lavender:['#a080e0','#e0d0f8'],tomato:['#e83828','#3c8030'],pepper:['#48a838','#2c6820']});
const SEEDOF={seed:null,seed_rose:4,seed_lav:5,seed_tomato:6,seed_pepper:7};
SHOPS.find(s=>s.id==='nursery').items.push({n:'ROSE SEEDS x2',p:10,give:['seed_rose',2]},{n:'LAVENDER SEEDS x2',p:8,give:['seed_lav',2]},{n:'TOMATO SEEDS x3',p:6,give:['seed_tomato',3]},{n:'PEPPER SEEDS x3',p:6,give:['seed_pepper',3]});
const plotAct0=plotAct;plotAct=function(p){
 if(p.st===0){const kinds=Object.keys(SEEDOF).filter(k=>S.inv[k]);if(kinds.length>1){choose('PLANT WHAT?',kinds.map(k=>({l:ITEMS[k].n,r:'x'+S.inv[k],f:()=>plantSeed(p,k)})));return}if(kinds.length===1){plantSeed(p,kinds[0]);return}return plotAct0(p)}
 if(p.st===3){const f=FLOWERS[p.f];const G=S.garden||(S.garden={});G[f]=(G[f]||0)+1;G.total=(G.total||0)+1;plotAct0(p);gardenCheck();return}return plotAct0(p);};
function plantSeed(p,k){take(k);p.st=1;p.wet=false;p.f=SEEDOF[k]===null?RI(0,S.day>3?3:2):SEEDOF[k];SFX.pluck();toast('PLANTED '+(SEEDOF[k]===null?'A MYSTERY FLOWER':ITEMS[FLOWERS[p.f]].n));}
/* veggies look different from flowers: a little bush with fruit */
const plotsMesh0=plotsMesh;plotsMesh=function(){plotsMesh0();HB.home.yard.filter(y=>y[0]==='plot').forEach(([k,x,z],i)=>{const p=S.plots[i];if(p.st!==3||p.f<4)return;const c=FCOL[FLOWERS[p.f]];
 if(p.f>=6){c3Push();c3T(x,.12,z);c3Ball(.3,.28,.3,'#2c7030','#58a848',6,3);for(let j=0;j<4;j++){c3Push();c3T(Math.cos(j*1.6)*.22,.25+(j%2)*.12,Math.sin(j*1.6)*.22);c3Ball(.08,.08,.08,c[0],c[0],5,2);c3Pop()}c3Pop()}
 else{for(let j=0;j<3;j++){c3Push();c3T(x-.18+j*.18,.62+(j%2)*.08,z+(j-1)*.08);c3Ball(.09,.08,.09,c[0],c[1],5,2);c3Pop()}}});};
const GGOALS=[['FIRST BLOOM','Harvest anything',G=>G.total>=1,{short:'ANYTHING',shek:5}],['BOUQUET','Harvest 3 kinds of flower',G=>['daisy','tulip','sunflower','moonbloom','rose','lavender'].filter(f=>G[f]).length>=3,{short:'3 KINDS',shek:10,give:['seed_rose',2]}],
 ['MOONLIGHT','Harvest 2 moonblooms',G=>(G.moonbloom||0)>=2,{short:'2 MOONBLOOMS',shek:15}],['FARM STAND','Harvest 5 veggies',G=>(G.tomato||0)+(G.pepper||0)>=5,{short:'5 VEGGIES',shek:15,give:['salsa',1]}],
 ['ROSE GARDEN','Harvest 3 roses',G=>(G.rose||0)>=3,{short:'3 ROSES',shek:20}],['LAVENDER HOUSE','Harvest 4 lavender',G=>(G.lavender||0)>=4,{short:'4 LAVENDER',shek:15}],['GREEN THUMBS','Harvest 25 things',G=>(G.total||0)>=25,{short:'25 TOTAL',shek:40,decor:'birdbath'}]];
function gardenCheck(){const G=S.garden||{},D=S.gGoals||(S.gGoals={});for(const [n,d,f,rw] of GGOALS)if(!D[n]&&f(G)){D[n]=1;S.shek+=rw.shek||0;if(rw.give)give(rw.give[0],rw.give[1]);if(rw.decor)give(rw.decor);addHeart('ERIN',1);
 later(()=>toast("ERIN'S GARDEN GOAL: "+n+'  +₪'+(rw.shek||0)+(rw.give?' +'+ITEMS[rw.give[0]].n:'')+(rw.decor?' +'+DECOR[rw.decor].n:'')),700);later(()=>{if(erinHome()||people(P.scene).some(q=>q.id==='ERIN'))say('ERIN',pick(["Will! Look at it. LOOK at it. We did that.","I'm putting this one in the window. Don't let Louie eat it.","Okay. Garden people. We're garden people now."]))},1600)}}
const JOURNAL=[3.6,-14.3];
on('objsOut',out=>out.push({k:'gjournal',x:JOURNAL[0],z:JOURNAL[1]+.4,r:1,label:"ERIN'S GARDEN BOOK",h:HB.home}));
on('use',o=>{if(o.k!=='gjournal')return false;const G=S.garden||{},D=S.gGoals||{};choose("ERIN'S GARDEN  ("+(G.total||0)+' HARVESTED)',GGOALS.map(([n,d,f,rw])=>({l:n,r:D[n]?'DONE':rw.short,f:()=>{}})).concat([{l:'CLOSE',f:()=>{}}]));return true});
on('drawOut',near=>{if(!near(JOURNAL[0],JOURNAL[1]))return;c3Push();c3T(JOURNAL[0],0,JOURNAL[1]);c3Box(-.04,0,-.04,.04,.8,.04,'#583018','#8a5a3a');c3RX(-.5);c3Box(-.3,.78,-.2,.3,.82,.2,'#58a848','#90d070');c3Box(-.26,.82,-.16,.26,.84,.16,'#f8f0e0','#ffffff');c3Pop()});
on('blocked',(x,z)=>Math.hypot(x-JOURNAL[0],z-JOURNAL[1])<.3);
function cookExtra(){return[{l:'GARDEN SALSA',r:'TOMATO + PEPPER',off:!(S.inv.tomato&&S.inv.pepper)?'NEED A TOMATO AND A PEPPER':0,f:()=>cook('salsa',{tomato:1,pepper:1},2,"Garden salsa. Erin chops. Will cries over the onions. There are no onions.")}];}
ACH.push(['GARDEN PEOPLE',"Finish 4 of Erin's garden goals",()=>Object.keys(S.gGoals||{}).length>=4,25]);

/* ---------- Ruby's sleepover ---------- */
const sleepDay=d=>!!(S&&S.sleepover===d),pickupDay=d=>!!(S&&S.sleepover===d-1);
const SR0=SCHED.RUBY,SM0=SCHED.MAMA;
SCHED.RUBY=(h,d)=>{if(sleepDay(d)&&h>=17)return['in:home',5.6,4.4];if(pickupDay(d)&&h<9.4)return['in:home',5.6,4.4];return SR0(h,d)};
SCHED.MAMA=(h,d)=>{if(pickupDay(d)&&h>=8.5&&h<9.4)return['in:home',4.4,5.4];return SM0(h,d)};
on('tick',()=>{const h=hour();if(cut||modalOn())return;
 if(!S.sleepover&&visitDay(S.day)&&visitKind(S.day)==='home'&&S.day>=5&&!(S.lastSleep&&S.day-S.lastSleep<8)&&!S.talked.sleepAsk&&h>=16.3&&h<17&&(P.scene==='in:home'||(P.scene==='out'&&Math.hypot(P.x-2,P.z+8)<14))){S.talked.sleepAsk=1;
  say('MAMA',["Will. Erin. I have a question and the answer is yes.","Can Ruby sleep over tonight. Please. I have been up since four. FOUR."]);talk.then=()=>choose('RUBY SLEEPS OVER?',[{l:'YES. WE GOT HER.',f:()=>{S.sleepover=S.day;addHeart('MAMA',2);say('MAMA',"Oh thank God. She doesn't nap. She won't nap. Good luck. I love you. Bye.");toast('RUBY IS SLEEPING OVER. LOUIE HAS LEFT THE ROOM.')}},{l:'NOT TONIGHT',f:()=>{say('MAMA',"That's fair. That's so fair. I'd say no too. Okay. Okay. Coffee. More coffee.")}}]);return}
 if(sleepDay(S.day)&&h>=19.5&&P.scene==='in:home'&&!S.talked.fort){S.talked.fort=1;fortCut();return}
 if(pickupDay(S.day)&&h>=8.5&&!S.talked.pickup){S.talked.pickup=1;pickupCut();return}});
/* Louie hides all night */
on('tick',dt=>{if(!(sleepDay(S.day)&&hour()>=17)&&!(pickupDay(S.day)&&hour()<9.4))return;const L=dogs[0];if(L.scene!=='in:home')return;L.x=10.55;L.z=2.75;L.ang=-2.4;L.hold=.5;L.nap=1;L.ny=0;if(!L.say&&Math.random()<dt*.2)L.say={s:pick(['eep','...','(hiding)']),t:2}});
function fortStage(t,o){o=o||{};c3Push();c3T(4.4,0,5.2);c3Box(-1,0,-.8,1,.5,.8,'#a04838','#d87858');for(const s of[-1,1])c3Box(s*.95-.08,0,-.85,s*.95+.08,1.3,.85,'#a04838','#d87858');c3Box(-1.1,1.25,-.95,1.1,1.33,.95,'#9070d0','#c0a8f0',0,2,.85);c3Box(-1.1,.4,.9,-.1,1.3,.95,'#9070d0','#c0a8f0',0,2,.8);c3Pop();
 c3Glow(4.4,.7,5.2,.7,'#fff0a0',.4);c3Person(4.6,5.1,o.ang||Math.PI,Object.assign({},LOOK.RUBY,{y:.3,sit:!o.up,arm:Math.abs(Math.sin(t*6))*.9}));
 c3Person(3.25,3.6,-1.5708,Object.assign({},WILL_LOOK,{y:.22,sit:1,up:o.tired?-.35:.05}));c3Person(3.25,2.75,-1.5708,Object.assign({},C3ERIN,{y:.22,sit:1,up:o.tired?-.35:.05}));c3Dog(10.55,2.75,-2.4,{y:0,sit:1,up:-.6,band:DOGS[0].band});}
const homeCam=t=>[1.2,2.3,7.2,4.6,.8,4.2,48];
function fortCut(){const sh=(w,s,o,cam)=>({cap:[w,s],sc:'in:home',night:1,cam:cam||homeCam,stage:t=>fortStage(t,o)});
 cut=mkCut([sh('',"The sleepover. Ruby has built a fort out of every cushion in the house. Including the ones you were sitting on."),sh('RUBY',"MY FORT. MINE. NO BOYS. ...Louie can come.",{}),
  sh('',"Louie cannot come. Louie is behind the bed. Louie has been behind the bed since four o'clock.",{},t=>[9.2,1.6,5.6,10.4,.4,2.8,44]),sh('ERIN',"Okay, Ruby. Movie, one more snack, then bed. Then bed. Then BED.",{tired:1}),sh('RUBY',"NO NAP!",{up:1})],()=>{S.min+=60;addHeart('RUBY',1)});}
const sleep0=CUTS.sleep;CUTS.sleep=()=>{if(!sleepDay(S.day))return sleep0();const sh=(w,s,o,cam)=>({cap:[w,s],sc:'in:home',night:1,cam:cam||(t=>[8,2.6,4.6,9.7,.5,1.3,46]),stage:t=>{c3Person(9.4,1.4,0,Object.assign({},WILL_LOOK,{y:.22,lie:1}));c3Person(10,1.4,0,Object.assign({},C3ERIN,{y:.22,lie:1}));if(o&&o.ruby)c3Person(9.7,.6+Math.sin(t*3)*.2,Math.PI,Object.assign({},LOOK.RUBY,{y:.5+Math.abs(Math.sin(t*7))*.25,arm:1}));c3Dog(10.55,2.75,-2.4,{y:0,sit:1,up:-.6,band:DOGS[0].band})}});
 return[sh('',"Bedtime. Ruby is asleep on the couch fort. Everyone tiptoes. Nobody breathes."),sh('',"3:00 AM.",{ruby:1}),sh('RUBY',"HI. HI. HI. I'M AWAKE. ARE YOU AWAKE. NO NAP!",{ruby:1}),
  sh('ERIN',"...Will. Will. It's your turn. It's been your turn since three.",{ruby:1}),sh('',"Nobody sleeps. Louie stays behind the bed until sunrise. He considers it a win.",{ruby:1}),{cap:['',"A new day on Hearthside Street. A tired one."],env:'dawn',cam:t=>[-20+t*2,6.5+t*.2,11,2,1,-6,52],title:1}];};
function pickupCut(){const sh=(w,s,cam,st)=>({cap:[w,s],env:'day',cam,stage:st});const yk=t=>{drawYukon(3.4,1,1.5708,false);c3Person(2.4,-1.8,.4,Object.assign({},LOOK.MAMA,{arm:.6}));c3Person(1.6+Math.sin(t*3)*.3,-2.6,0,Object.assign({},LOOK.RUBY,{walk:t,arm:Math.abs(Math.sin(t*6))}));c3Person(.6,-3.6,0,Object.assign({},WILL_LOOK,{up:-.2}));c3Person(-.2,-3.8,.2,Object.assign({},C3ERIN,{up:-.2}))};
 cut=mkCut([sh('MAMA',"I DID NOT SEE YOU!! ...Morning. How did she sleep.",t=>[-2.8,1.9,1.4,1.6,1,-2.6,46],yk),sh('ERIN',"She didn't.",t=>[2.4,1.4,-.4,.2,1.2,-3.7,40],yk),sh('MAMA',"Yeah. Yeah, she doesn't. Thank you. I slept nine hours. I'm a new woman. Ruby, say thank you.",t=>[-2.8,1.9,1.4,1.6,1,-2.6,46],yk),
  sh('RUBY',"NO. ...Thank you. I left you cars. FIND THEM.",t=>[3.2,1,-.6,1.6,.7,-2.6,40],yk)],()=>{S.lastSleep=S.day;S.sleepover=null;addHeart('MAMA',1);addHeart('RUBY',1);dropCars(4);dogs[0].nap=0;dogs[0].ny=undefined;toast('RUBY LEFT RED TOY CARS AROUND THE HOUSE. FIND THEM.')});}
ACH.push(['NO NAP','Survive a sleepover with Ruby',()=>!!S.lastSleep,25]);

/* ---------- Ruby's red toy cars ---------- */
ITEMS.toycar={n:'RED TOY CAR',c:'#e03040',gift:2,love:['RUBY'],desc:"One of Ruby's red toy cars. She will want it back. Loudly."};
const CARSPOTS=[['in:home',9.9,3.1],['in:home',5.2,2.6],['in:home',1.6,5],['in:home',7.6,6.2],['in:home',3.9,1.4],['in:home',10.3,6.1],['in:home',.8,1.7],['in:home',6.9,4.6],
 ['out',6.8,-11.3],['out',-1,-17.2],['out',4.9,-18.2],['out',.5,-11],['out',3.6,-3.9],['out',-.6,-2.8]];
function dropCars(n){const used=new Set((S.toycars||[]).map(c=>c.i));const free=CARSPOTS.map((c,i)=>i).filter(i=>!used.has(i)).sort(()=>Math.random()-.5).slice(0,n);(S.toycars||(S.toycars=[])).push(...free.map(i=>({i})));}
on('tick',()=>{/* Ruby leaves one or two after a home visit */if(visitDay(S.day)&&visitKind(S.day)==='home'&&hour()>=17&&!S.talked.carsDropped&&!sleepDay(S.day)){S.talked.carsDropped=1;dropCars(RI(1,2))}});
function toyCarMesh(x,y,z,a){c3Push();c3T(x,y,z);c3RY(a);c3Box(-.08,.03,-.14,.08,.09,.14,'#d02030','#f05060');c3Box(-.06,.09,-.06,.06,.14,.06,'#d02030','#f05060');for(const s of[-1,1])for(const w of[-.09,.09])c3Box(s*.085-.012,0,w-.03,s*.085+.012,.06,w+.03,'#181420');c3Pop();}
on('drawActors',sc=>{for(const c of S.toycars||[]){const p=CARSPOTS[c.i];if(p[0]===sc)toyCarMesh(p[1],sc==='out'?0:0,p[2],c.i)}});
on('objsIn',(h,out)=>{if(!h.home)return;for(const c of S.toycars||[]){const p=CARSPOTS[c.i];if(p[0]==='in:home')out.push({k:'toycar',x:p[1],z:p[2],r:.9,label:'RED TOY CAR',ci:c.i})}});
on('objsOut',out=>{for(const c of S.toycars||[]){const p=CARSPOTS[c.i];if(p[0]==='out')out.push({k:'toycar',x:p[1],z:p[2],r:.9,label:'RED TOY CAR',ci:c.i})}});
on('use',o=>{if(o.k!=='toycar')return false;S.toycars=(S.toycars||[]).filter(c=>c.i!==o.ci);give('toycar');S.stats.cars=(S.stats.cars||0)+1;SFX.pluck();toast('FOUND A RED TOY CAR ('+S.stats.cars+' FOUND)');if(dogs[0].scene===P.scene)dogs[0].say={s:'!',t:1.2};return true});
ACH.push(['CAR COLLECTOR',"Find 10 of Ruby's toy cars",()=>(S.stats.cars||0)>=10,20]);

/* ---------- studio sessions with Sav: make a beat ---------- */
const BEAT_ROWS=['KICK','SNARE','HAT','KEYS'],BEAT_N=8;
function studioMenu(){const O=[{l:'MAKE A BEAT WITH SAV',f:startBeat}];if(!S.talked.savTape&&(S.savTape||[]).length<SAV_TAPE.length)O.unshift({l:'HEAR A NEW TRACK',f:()=>{savTape()}});
 if((S.beats||[]).length)O.push({l:'YOUR BEATS ('+S.beats.length+')',f:()=>say('SAV',['Your beats: '+S.beats.slice(0,4).map(b=>'"'+b.n+'"').join(', ')+'.','I play them for clients. Not the slop ones. The real ones.'])});choose("SAV'S STUDIO",O.concat([{l:'JUST HANG',f:()=>say('SAV',pick(LINES.SAV.e))}]));}
let noiseBuf=null;function noiseBuffer(){if(!ac)return null;if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return noiseBuf;}
function drum(row,t){if(!ac||!opts.sfx)return;const v=Math.pow(opts.sfx/10,1.2)*1.2,g2=ac.createGain();g2.connect(ac.destination);
 if(row===0){const o=ac.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g2.gain.setValueAtTime(.35*v,t);g2.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g2);o.start(t);o.stop(t+.3)}
 else if(row===3){const ch=[[57,60,64],[55,59,62],[53,57,60],[52,55,59]][beat.bar%4];ch.forEach(n=>{const o=ac.createOscillator(),gg=ac.createGain();o.type='triangle';o.frequency.value=mf(n);gg.gain.setValueAtTime(.05*v,t);gg.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(gg);gg.connect(ac.destination);o.start(t);o.stop(t+.4)})}
 else{const s=ac.createBufferSource();s.buffer=noiseBuffer();const f=ac.createBiquadFilter();f.type=row===2?'highpass':'bandpass';f.frequency.value=row===2?7000:1800;s.connect(f);f.connect(g2);g2.gain.setValueAtTime((row===2?.08:.22)*v,t);g2.gain.exponentialRampToValueAtTime(.001,t+(row===2?.05:.16));s.start(t);s.stop(t+.2)}}
let beat=null;
function startBeat(){beat={g:BEAT_ROWS.map((r,i)=>Array(BEAT_N).fill(0).map((_,c)=>i===0&&c%4===0?1:0)),r:1,c:0,step:0,next:0,bar:0,say:"Kick's in. Your turn. Put something on the two and the four.",t:0};menu={k:'beat',i:0};audioOn();}
on('menu',m=>{if(m.k!=='beat')return;const b=beat;b.t+=1/60;
 if(ac&&ac.state==='running'){const spb=60/92/2;if(b.next<ac.currentTime)b.next=ac.currentTime+.05;while(b.next<ac.currentTime+.15){for(let r2=0;r2<4;r2++)if(b.g[r2][b.step])drum(r2,b.next);b.step=(b.step+1)%BEAT_N;if(b.step===0)b.bar++;b.next+=spb}}
 if(pressed('left')){b.c=(b.c+BEAT_N-1)%BEAT_N;SFX.blip()}if(pressed('right')){b.c=(b.c+1)%BEAT_N;SFX.blip()}if(pressed('up')){b.r=(b.r+3)%4}if(pressed('down')){b.r=(b.r+1)%4}
 if(pressed('a')){b.g[b.r][b.c]^=1;if(b.g[b.r][b.c]&&ac)drum(b.r,ac.currentTime)}if(pressed('x')){b.g=b.g.map(r2=>r2.map(()=>0));b.say="Clean slate. I like that. That's how I start every listing."}
 const n=b.g.flat().filter(Boolean).length;if(pressed('b')||pressed('menu')){menu=null;beat=null;say('SAV',"All good. Come back when you got a feeling.");return}if(pressed('y')){if(n<5){b.say="Needs more. Like, at least five things. That's the rule. I made it up just now.";return}finishBeat()}});
function finishBeat(){const b=beat,g=b.g,n=g.flat().filter(Boolean).length,rows=g.filter(r2=>r2.some(Boolean)).length;let score=3+rows+(g[0][0]?1:0)+(g[1][2]||g[1][6]?1:0)+(n>=8&&n<=18?1:0)-(n>22?2:0);score=clamp(score,2,10);
 const name=pick(['Escrow Nights','Open House (Late)','Curb Appeal Pt. 2','Final Walkthrough Freestyle','Three Bed Two Bath Bounce','The Lockbox','Hydrate (Remix)','Showing at Nine','Comps Don\'t Lie','Louie Allows It']);
 (S.beats||(S.beats=[])).unshift({n:name,s:score,g:g.map(r2=>r2.slice())});S.beats=S.beats.slice(0,8);menu=null;beat=null;S.min+=45;if(!S.talked.beatH){S.talked.beatH=1;addHeart('SAV',1)}S.stats.beats=(S.stats.beats||0)+1;
 const line=score>=8?"Okay. OKAY. That's a real one. I'm calling it \""+name+".\" I'm using it for a listing video. Here, a cut. Ten shekels.":score>=5?"That's solid. Not slop. I'm calling it \""+name+".\" Keep it.":"It's a start. \""+name+".\" Everybody's first one is like that. My first one was worse. Hydrate.";
 if(score>=8)S.shek+=10;say('SAV',line);if(score>=8)later(()=>toast('SAV RATES YOUR BEAT '+score+'/10. +₪10'),300);else later(()=>toast('SAV RATES YOUR BEAT '+score+'/10'),300);}
on('drawMenu',m=>{if(m.k!=='beat')return false;const b=beat,w=Math.min(W-12,270),h=118,x=Math.round(W/2-w/2),y=Math.max(4,H-h-4);r('rgba(6,5,12,.35)',0,0,W,H);panel(x,y,w,h,"SAV'S STUDIO");
 const gx=x+44,gw=w-54,cw=gw/BEAT_N,top=y+20;BEAT_ROWS.forEach((nm,ri)=>{text(nm,x+6,top+ri*15+1,1,ri===b.r?'#f8e060':'#d8d4e8',null);for(let c=0;c<BEAT_N;c++){const on2=b.g[ri][c],cur=ri===b.r&&c===b.c,play=c===(b.step+BEAT_N-1)%BEAT_N;
  r(cur?'#f8e060':'#181020',Math.round(gx+c*cw),top+ri*15,Math.round(cw-2),12);r(on2?['#e23b5e','#f8a030','#60d8a8','#a070e8'][ri]:play?'#3a3050':'#2c2440',Math.round(gx+c*cw)+1,top+ri*15+1,Math.round(cw-4),10)}});
 const ls=wrapPx(b.say,w-16,1).slice(0,2);ls.forEach((l,i)=>text((i?'':'SAV: ')+l,x+8,top+62+i*10,1,'#f4e4b0',null));prompt([['a','TOGGLE'],['x','CLEAR'],['y','FINISH'],['b','LEAVE']],x+8,y+h-13);return true;});
ACH.push(['STUDIO TIME','Make a beat with Sav',()=>(S.stats.beats||0)>=1,10]);
