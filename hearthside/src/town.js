/* =====================================================================
   BATCH 3: errands with Erin (her car, the drive, the shops in town),
   rigs, outfits and collars, achievements, Louie's dreams, zoomies.
   ===================================================================== */
const CAR=[6.3,-4.1];
function drawCar(x,z,ang,o){o=o||{};const K='#181420';c3Shadow(x,0,z,1.3);c3Push();c3T(x,o.t?Math.abs(Math.sin(o.t*13))*.025:0,z);c3RY(ang);
 c3Box(-.8,.35,-1.6,.8,.95,1.6,'#7050b0','#a080e0');c3Box(-.75,.95,-1.2,.75,1.85,.7,'#7050b0','#a080e0');c3Box(-.72,1,.66,.72,1.78,.74,'#5888b8','#a8d0f0');c3Box(-.72,1,-1.22,.72,1.78,-1.18,'#5888b8','#a8d0f0');
 for(const s of[-1,1])c3Box(s*.76-.01,1.02,-1.1,s*.76+.01,1.76,.6,'#5888b8','#a8d0f0');
 c3Box(-.6,.6,1.6,-.3,.78,1.64,'#f8e060','#fff8a0',.7);c3Box(.3,.6,1.6,.6,.78,1.64,'#f8e060','#fff8a0',.7);c3Box(-.6,.6,-1.64,-.3,.75,-1.6,'#c02838','#f05060',.5);c3Box(.3,.6,-1.64,.6,.75,-1.6,'#c02838','#f05060',.5);
 for(const wz of[-1.05,1.05])for(const s of[-1,1]){c3Push();c3T(s*.78,.32,wz);c3RZ(1.5708);c3Cyl(8,.32,.32,-.12,.12,K,'#383048',0,1);c3Pop()}
 if(o.crew){c3Person(.36,.2,0,Object.assign({},C3ERIN,{y:.3,sit:1}));c3Person(-.36,.2,0,Object.assign({},WILL_LOOK,{y:.3,sit:1}));c3Dog(.62,-.75,1.5708,{y:.85,sit:1,up:.25,band:DOGS[0].band})}
 c3Pop();}

/* ---------- town: a short street of shops, drawn in the same 3D ---------- */
const SHOPS=[
 {id:'grocery',n:'GROCERY',x:-12,c:['#3c8840','#78c870'],items:[{n:'SNACK',p:4,give:['snack',1]},{n:'BERRIES x2',p:5,give:['berry',2]},{n:'PASTA (PANTRY)',p:6,give:['pasta',1]}]},
 {id:'nursery',n:'NURSERY',x:-6,c:['#5aa048','#b0e090'],items:[{n:'SEEDS x3',p:6,give:['seed',3]},{n:'SEEDS x8',p:14,give:['seed',8]}]},
 {id:'pet',n:'PET STORE',x:0,c:['#e88020','#f8c060'],items:[{n:'DOG TREATS x2',p:6,give:['treat',2]},{n:'GOLD COLLAR',p:12,collar:'#f8d030'},{n:'BLUE COLLAR',p:12,collar:'#3070e0'},{n:'PINK COLLAR',p:12,collar:'#f070a8'},{n:'RED COLLAR',p:0,collar:'#e03040'}]},
 {id:'smoke',n:'SMOKE SHOP',x:6,c:['#6030b0','#a878e0'],items:[{n:'STRAIN SEEDS',p:20,give:['kseed',1]},{n:'RECYCLER',p:40,rig:'recycler'},{n:'BIG BEAKER',p:60,rig:'beaker'},{n:'E-RIG',p:90,rig:'erig'},{n:'BUBBLER (YOURS)',p:0,rig:'bubbler'}]},
 {id:'thrift',n:'THRIFT',x:12,c:['#c03068','#f070a0'],items:[{n:'BERRY CAP',p:10,cap:['#c02848','#f06080']},{n:'SKY CAP',p:10,cap:['#3878d0','#78b0f8']},{n:'GOLD CAP',p:25,cap:['#d0a010','#f8e060']},
  {n:'EMBER COAT',p:15,coat:['#e06028','#f8a868']},{n:'ROYAL COAT',p:25,coat:['#6030b0','#a878e0']},{n:'SHADOW COAT',p:20,coat:['#282030','#685878']},{n:'THE CLASSIC',p:0,cap:['#9a5a2c','#c88848'],coat:['#30a898','#78e0c8']}]}];
let TOWN=null;
function townMesh(){if(TOWN)return TOWN;c3M=c3New();c3X=I3();c3XS=[];
 for(let z=-30;z<20;z+=4)for(let x=-40;x<40;x+=4){const k=.5+nz(x*1.3,z*1.7)*.25,c=c3Mix('#3c9848','#70c060',k),q=[[x,z],[x+4,z],[x+4,z+4],[x,z+4]].map(([px,pz])=>c3V(px,0,pz,0,1,0,c));c3Q(q[0],q[3],q[2],q[1])}
 c3Box(-40,-.1,-1.6,40,.03,1.6,'#4c4458','#585068');c3Box(-40,-.1,1.6,40,.1,3.6,'#a8a098','#d0c8b8');for(let d=-39;d<40;d+=3)c3Box(d,.03,-.07,d+1.4,.04,.07,'#f8d860','#f8d860',.3);
 for(const s of SHOPS){c3Push();c3T(s.x,0,6);c3RY(Math.PI);c3Box(-2.5,0,-2,2.5,3,2,'#d8d0c0','#f0e8e0');c3Box(-2.7,3,-2.2,2.7,3.3,2.2,s.c[0],s.c[1]);
  c3Box(-2.3,.2,1.98,-.5,2,2.04,'#88c8f0','#d0f0ff',.5);c3Box(.6,.2,1.98,2.3,2,2.04,'#88c8f0','#d0f0ff',.5);c3Box(-.4,0,1.98,.4,1.9,2.06,'#583018','#8a5a3a');
  for(let i=0;i<5;i++)c3Box(-2.5+i,2.05,2.04,-1.5+i,2.5,2.9,i%2?s.c[1]:'#ffffff',i%2?s.c[1]:'#ffffff');c3Box(-1.6,2.55,2.05,1.6,2.95,2.12,s.c[0],s.c[1],.4);c3Pop()}
 if(typeof townExtras==='function')townExtras();
 for(let k=0;k<12;k++)c3Tree(-34+k*6+c3Hs(k,1,5)*2,12+c3Hs(k,2,5)*4,3+c3Hs(k,3,5)*2,k);
 for(const x of[-15,-3,9,15])lampPost(x,3.3,false);
 TOWN=c3M;c3M=c3New();return TOWN;}
function renderSpecial(view){surfTown=view.sc==='town';try{renderSpecial0(view)}finally{surfTown=false}}
function renderSpecial0(view){c3Size(H);c3D=c3M=c3New();c3X=I3();c3XS=[];c3stat.tris=0;
 if(view.sc==='town'){const T=townMesh(),nt=view.env==='night'||view.env==='dusk';c3Env(view.env||'day');if(nt){for(const x of[-15,-3,9,15,21,27])c3Lamp(x,2.6,3.3,'#ffe0a0',4.5,1.1);townNight()}c3Cam(...view.cam);if(view.stage)view.stage(view.t||0);c3Sky(time);c3Show([],[T,c3D])}
 else if(view.sc==='set'){const E=c3Env(view.night?'night':'day');E.sky=[[14,10,22],[14,10,22]];E.fog=[14,10,22];E.fn=60;E.ff=200;E.stars=0;E.amb=view.night?[.3,.28,.36]:[.6,.56,.52];E.sun=view.night?[.12,.12,.18]:[.45,.42,.38];if(view.lamps)view.lamps();c3Cam(...view.cam);if(view.stage)view.stage(view.t||0);c3Sky(time);c3Show([],[c3D])}
 else if(view.sc==='slop'){slopEnv();c3Cam(...view.cam);if(view.stage)view.stage(view.t||0);c3Sky(time);c3Show([],[c3D])}
 else{/* a dream: pink and gold, no ground to speak of (after Sprouts TV's c3Dream) */c3Env('gold');c3EN.sky=[c3C('#f078c0'),c3C('#f8e098')];c3EN.fog=c3C('#f8c8a8');c3EN.fn=14;c3EN.ff=60;c3EN.amb=[.8,.7,.7];
  c3Cam(...view.cam);for(let k=0;k<9;k++)c3Puff(-16+k*5+((time*.8)%5),-.6+(k%3)*1.1,-3+(k%4)*2.2,1.6+(k%3)*.5,.5);if(view.stage)view.stage(view.t||0);c3Sky(time);c3Show([],[c3D])}
 if(c3cx)c3cx.putImageData(c3im,0,0);}

/* ---------- the errand run ---------- */
function errands(){const h=hour();if(!erinHome()&&!people('out').some(n=>n.id==='ERIN'&&Math.hypot(n.x-P.x,n.z-P.z)<12)){say(null,"Erin's car. Errands are better with Erin. She's not around.");return}
 if(h<9||h>=19){say('ERIN',h<9?"Shops aren't open yet, babe.":"Everything's closed. Tomorrow.");return}
 const drive=t=>{const k=smooth(0,6,t),x=lerp(CAR[0],42,k);drawCar(x,.8,1.5708,{crew:1,t})};
 cut=mkCut([{cap:['ERIN',pick(["I'll drive. You navigate. Louie, window.","Got the list? Doesn't matter, I've got the list.","Seatbelts. Louie, that means you."])],env:'day',cam:t=>[CAR[0]+3.2,1.8,CAR[1]+4,CAR[0],1,CAR[1],44],noCar:1,stage:t=>drawCar(CAR[0],CAR[1],0,{crew:1})},
  {cap:['',"Erin drives. The radio's on. Louie rides with his whole head out the window."],env:'day',cam:t=>{const k=smooth(0,6,t),x=lerp(CAR[0],42,k);return[x-4,1.6,4.2,x,1,.8,46]},stage:drive,noTruck:1,noCar:1},
  {cap:['',"Town. Five shops on one little street."],sc:'town',cam:t=>[-14+t*1.2,3.4,-6,-4+t*1.2,1.6,5,50],stage:t=>{drawCar(-3,.8,1.5708,{});c3Person(-1.2,2.6,0,Object.assign({},C3ERIN));c3Person(-.3,2.6,.2,Object.assign({},WILL_LOOK));c3Dog(-.8,3.2,.3,{sit:1,band:DOGS[0].band})}}],
  ()=>{menu={k:'town',town:1,i:0};S.stats.errands=(S.stats.errands||0)+1;if(!S.talked.errand){S.talked.errand=1;addHeart('ERIN',1)}S.min+=40});}
function headHome(){menu=null;S.min+=40;const drive=t=>{const k=smooth(0,6,t),x=lerp(42,CAR[0],k);drawCar(x,-.8,-1.5708,{crew:1,t})};
 cut=mkCut([{cap:['ERIN',pick(["Good haul. Louie, that bag is not for you.","We forgot the one thing. We always forget the one thing.","That was nice. Let's do that more."])],sc:'town',cam:t=>[2,2.2,-4,-1,1.2,3,48],stage:t=>{drawCar(-1,.8,1.5708,{crew:1})}},
  {cap:['',"Home again. Louie is asleep before the car is parked."],env:hour()<17?'day':'gold',cam:t=>{const k=smooth(0,6,t),x=lerp(42,CAR[0],k);return[x+3,1.8,3.6,x,1,-.8,46]},stage:drive,noTruck:1,noCar:1}],
  ()=>{P.scene='out';P.x=CAR[0]-1.4;P.z=-2.6;P.ang=0;camPos=null;dogs[0].scene='out';dogs[0].x=P.x-1;dogs[0].z=P.z;showPlace()});}
function updateTown(){const m=menu;
 if(m.k==='town'){m.i=nav(m.i,SHOPS.length+1);if(pressed('a')){SFX.ok();if(m.i===SHOPS.length)headHome();else menu={k:'shop',town:1,shop:m.i,i:0}}else if(pressed('b')){SFX.blip();m.i=SHOPS.length}return}
 const s=SHOPS[m.shop];m.i=nav(m.i,s.items.length);if(pressed('b')||pressed('menu')){menu={k:'town',town:1,i:m.shop};SFX.back();return}
 if(pressed('a')){const it=s.items[m.i],own=ownedOf(it);if(!own&&S.shek<it.p){SFX.back();toast('NOT ENOUGH SHEKELS');return}if(!own)S.shek-=it.p;SFX.ok();buy(it);}}
const keyOf=it=>it.rig?'rig:'+it.rig:it.collar?'col:'+it.collar:it.cap||it.coat?'look:'+it.n:null;
function ownedOf(it){const k=keyOf(it);return k&&(it.p===0||(S.owned||[]).includes(k));}
function buy(it){const k=keyOf(it);if(k&&!(S.owned||(S.owned=[])).includes(k))S.owned.push(k);
 if(it.give){give(it.give[0],it.give[1]);toast('+'+it.give[1]+' '+ITEMS[it.give[0]].n)}
 if(it.rig){S.rig=it.rig;toast('YOUR RIG: '+it.n+'. IT\'S ON THE COFFEE TABLE.');for(const k2 in ROOMS)if(k2.startsWith('home'))delete ROOMS[k2]}
 if(it.collar){S.collar=it.collar;applyLook();toast('LOUIE HAS A NEW COLLAR. HE ALLOWS IT.')}
 if(it.cap||it.coat){if(it.cap)S.cap=it.cap;if(it.coat)S.coat=it.coat;applyLook();toast('NEW FIT: '+it.n)}}
function applyLook(){if(!S)return;Object.assign(WILL_LOOK,{cap:'#9a5a2c',capL:'#c88848',coat:'#30a898',coatL:'#78e0c8'});DOGS[0].band='#e03040';if(dogs[0])dogs[0].band=DOGS[0].band;if(S.cap){WILL_LOOK.cap=S.cap[0];WILL_LOOK.capL=S.cap[1]}if(S.coat){WILL_LOOK.coat=S.coat[0];WILL_LOOK.coatL=S.coat[1]}if(S.collar){DOGS[0].band=S.collar;if(dogs[0])dogs[0].band=S.collar}}
function drawTownFrame(){const m=menu,cx=m.k==='shop'?SHOPS[m.shop].x:-2+Math.sin(time*.1)*6;
 renderSpecial({sc:'town',cam:[cx+Math.sin(time*.15)*1.5,2.6,-4.5,cx,1.6,5,50],stage:()=>{drawCar(-3,.8,1.5708,{});c3Person(cx-.5,2.8,0,Object.assign({},C3ERIN));c3Person(cx+.4,2.8,.1,Object.assign({},WILL_LOOK));c3Dog(cx,3.4,.2,{sit:1,band:DOGS[0].band})}});blit3D();
 for(const s of SHOPS){const q=proj(s.x,3.6,3.6);if(q){const w2=tw(s.n,1)+8;r('rgba(6,5,12,.7)',q[0]-w2/2,q[1]-6,w2,11);text(s.n,q[0]-w2/2+4,q[1]-7,1,'#fff8e0',null)}}
 if(m.k==='town'){const L=[...SHOPS.map(s=>s.n),'HEAD HOME'],rows=Math.min(L.length,Math.floor((H-40)/13)),top=clamp(m.i-rows+1,0,L.length-rows),w=150,h=rows*13+26,x=8,y=Math.max(8,H/2-h/2);panel(x,y,w,h,'ERRANDS');
  L.slice(top,top+rows).forEach((s,k)=>{const i=k+top,yy=y+20+k*13,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+2,yy-1,w-4,12);text(s,x+12,yy,1,sel?'#f8e060':'#d8d4e8',null)});
  if(top>0)text('^',x+w-12,y+18,1,'#f8e060',null);if(top+rows<L.length)text('v',x+w-12,y+h-12,1,'#f8e060',null)}
 else{const s=SHOPS[m.shop],rows=Math.min(s.items.length,Math.floor((H-52)/13)),top=clamp(m.i-rows+1,0,s.items.length-rows),w=200,h=rows*13+40,x=8,y=Math.max(8,H/2-h/2);panel(x,y,w,h,s.n);
  s.items.slice(top,top+rows).forEach((it,k)=>{const i=k+top,yy=y+20+k*13,sel=i===m.i,own=ownedOf(it),wear=(it.rig&&S.rig===it.rig)||(it.collar&&S.collar===it.collar);if(sel)r('rgba(248,224,96,.18)',x+2,yy-1,w-4,12);
   text(it.n,x+10,yy,1,sel?'#f8e060':'#d8d4e8',null);rtext(wear?'USING':own?'OWNED':it.p?'₪'+it.p:'FREE',x+w-8,yy,1,wear?'#58d878':'#f8e060',null)});if(top>0)text('^',x+w-12,y+5,1,'#f8e060',null);if(top+rows<s.items.length)text('v',x+w-30,y+h-12,1,'#f8e060',null);
  text('WALLET ₪'+S.shek,x+10,y+h-13,1,'#fff8e0',null);prompt([['a','BUY'],['b','BACK']],x+w-promptW([['a','BUY'],['b','BACK']])-4,y+h-13)}}

/* ---------- rigs ---------- */
const RIGS={bubbler:{n:'BUBBLER',chill:150,glow:'#ff9040'},recycler:{n:'RECYCLER',chill:180,glow:'#ff9040'},beaker:{n:'BIG BEAKER',chill:200,glow:'#ff9040'},erig:{n:'E-RIG',chill:170,glow:'#40a0ff'}};
function rigMesh(kind){if(kind==='recycler'){c3Cyl(8,.12,.12,0,.12,'#80c8e0','#c0f0ff',.15,0,0,2,.55);c3Cyl(6,.03,.03,.12,.55,'#a8e0f0','#e0f8ff',.2,0,0,2,.6);c3Push();c3T(.12,.12,0);c3Cyl(6,.03,.03,0,.32,'#a8e0f0','#e0f8ff',.2,0,0,2,.6);c3Pop();c3Push();c3T(.06,.44,0);c3Ball(.07,.05,.07,'#a8e0f0','#e0f8ff',5,2,.2,0,1,2,.55);c3Pop()}
 else if(kind==='beaker'){c3Cyl(8,.18,.07,0,.38,'#80c8e0','#c0f0ff',.15,0,0,2,.5);c3Cyl(6,.05,.05,.38,.7,'#a8e0f0','#e0f8ff',.2,0,0,2,.6)}
 else if(kind==='erig'){c3Cyl(8,.11,.11,0,.2,'#202028','#383848');c3Cyl(8,.115,.115,.08,.1,'#40a0ff','#80d0ff',1);c3Cyl(6,.07,.04,.2,.42,'#a8e0f0','#e0f8ff',.2,0,0,2,.55)}
 else{c3Cyl(8,.12,.1,0,.2,'#80c8e0','#c0f0ff',.15,0,0,2,.55);c3Cyl(6,.03,.03,.2,.48,'#a8e0f0','#e0f8ff',.2,0,0,2,.6);c3T(.12,.12,0);c3RZ(-1);c3Cyl(5,.02,.02,0,.16,'#c0d8e8')}}
function rigMenu(h){const own=(S.owned||[]).filter(k=>k.startsWith('rig:')).map(k=>k.slice(4));if(!own.length||!h.home)return dabSesh(h);
 const all=['bubbler',...own.filter(k=>k!=='bubbler')];choose('THE RIG: '+RIGS[S.rig||'bubbler'].n,[{l:'DAB SESH',f:()=>dabSesh(h)},...all.filter(k=>k!==(S.rig||'bubbler')).map(k=>({l:'SWAP TO '+RIGS[k].n,f:()=>{S.rig=k;for(const k2 in ROOMS)if(k2.startsWith('home'))delete ROOMS[k2];toast('SWAPPED TO THE '+RIGS[k].n)}}))]);}

/* ---------- achievements ---------- */
const ACH=[['FIRST DAB',()=>S.stats.seshes>=1,10],['CERTIFIED J','Get called a J 10 times',()=>S.j.total>=10,15],['HALL OF J','Get called a J 100 times',()=>S.j.total>=100,50],
 ['THE WHOLE CREW','Meet all six of Marcus\'s dogs',()=>DOGS.slice(1).every(d=>S.seen['dog_'+d.id]),20],['LAWN GUY','Mow the whole lawn',()=>(S.stats.mows||0)>=1,10],['EDGE LORD','Edge the driveway 3 times',()=>(S.stats.edges||0)>=3,15],
 ['SHIPPED IT','Finish a project on Will-OS',()=>(S.stats.projects||0)>=1,10],['TO THE MOON','Hold a bag worth ₪100',()=>coinVal()>=100,25],['HOME COOKING','Cook 5 times with Erin',()=>(S.stats.cooks||0)>=5,20],
 ['GREEN THUMB','Harvest from the grow tent',()=>(S.stats.harvests||0)>=1,15],['BAKE-OUT REGULAR','Go to 3 bake-outs',()=>(S.stats.bakes||0)>=3,20],['PICKED UP','Answer 5 FaceTimes',()=>(S.stats.calls||0)>=5,15],
 ['COUCH POTATO','3 couch nights',()=>(S.stats.couch||0)>=3,15],['GAMER','10 game nights',()=>S.stats.games>=10,25],['ERRAND BUDDIES','Run errands with Erin',()=>(S.stats.errands||0)>=1,10]].map(a=>a.length===3?[a[0],'Take your first dab',a[1],a[2]]:a);
let achT=0;
function achTick(dt){achT-=dt;if(achT>0)return;achT=1;S.ach=S.ach||{};for(const [n,d,f,rw] of ACH)if(!S.ach[n]&&f()){S.ach[n]=1;S.shek+=rw;toast('ACHIEVEMENT: '+n+'  +₪'+rw);SFX.ok();later(()=>SFX.heart(),150);break}}
function drawGoals(x,y,w,top){const done=Object.keys(S.ach||{}).length;text('GOALS '+done+' / '+ACH.length,x+10,top+2,1,'#f8e060',null);const sc=menu.scroll||0;
 ACH.slice(sc,sc+goalRows()).forEach(([n,d,f,rw],i)=>{const ok=S.ach&&S.ach[n],yy=top+16+i*20;r(ok?'#3aa858':'#2c2440',x+8,yy,8,8);text(n,x+20,yy-2,1,ok?'#fff8e0':'#a098b0',null);text(d,x+20,yy+6,1,'#6a6078',null);rtext('₪'+rw,x+w-8,yy,1,'#f8e060',null)})}

/* ---------- Louie's dreams ---------- */
const DREAMS=[
 [["Louie dreams of a can of pate the size of a house.",t=>{c3Push();c3T(0,-.5,-2);c3Cyl(12,2.4,2.4,0,2.6,'#c8c0d0','#f0e8f8');c3Cyl(12,2.3,2.3,2.6,2.7,'#e8b860','#f8e0a0');c3Pop();c3Dog(-1+Math.sin(t)*.2,2.4,.3,{y:1.6+Math.abs(Math.sin(t*3))*.2,walk:t,band:DOGS[0].band})}],
  ["He eats the whole thing. He is still hungry.",t=>{c3Dog(0,2.4,Math.sin(t)*.4,{y:.2+Math.abs(Math.sin(t*2))*.1,sit:1,up:.4,band:DOGS[0].band})}]],
 [["In the dream, Marcus is a cloud. He is still talking about business.",t=>{c3Push();c3T(0,1.5,-3);c3Puff(0,0,0,2.4,.8);c3Pop();c3Person(0,-3,0,Object.assign({},C3MARC,{y:2.2,arm:Math.sin(t*3)*.6+.6}));c3Dog(1.6,2,-.6,{y:-.4,sit:1,up:.6,band:DOGS[0].band})}],
  ["Louie barks once. The cloud says \"bro\" and drifts away.",t=>{c3Push();c3T(-t*.8,1.5,-3);c3Puff(0,0,0,2.4,.6);c3Pop();c3Dog(1.6,2,-.6,{y:-.4,sit:0,up:.3,band:DOGS[0].band})}]],
 [["Louie dreams he's running with all six of Marcus's dogs, very fast, for no reason.",t=>{DOGS.forEach((d,i)=>{const a=t*1.5+i*1.05;c3Dog(Math.cos(a)*2.6,Math.sin(a)*2.6-1,a+3.14,{y:-.3,walk:t*1.6,col:d.col,col2:d.col2,band:i?d.band:DOGS[0].band,s:d.s})})}]]];
function dreamShots(){return pick(DREAMS).map(([s,st])=>({cap:['',s],sc:'dream',cam:t=>[Math.sin(t*.2)*2,2.4,6,0,.8,0,50],stage:st}));}

/* ---------- zoomies ---------- */
let zoomT=0;
function zoomTick(dt){if(zoomT>0){zoomT-=dt;return}if(S.talked.zoom||P.scene!=='out'||P.z>YARD0||(P.x<10||P.x>24.5)||marcusDogScene()!=='out')return;S.talked.zoom=1;if(Math.random()<.6){zoomT=7;toast('ZOOMIES!');SFX.bark(true)}}
