/* =====================================================================
   THE HANGOUT, and things that sit on tables.
   Across the street from Ranger's, an empty lot is fenced off for the crew.
   Buy pieces at the sign by the gate as they unlock, place them inside the
   fence (decorate mode works there too, for both players), and use them.
   When it has a few things in it, the crew throws an opening night, and
   people start hanging out there in the evenings.
   Small things (a lava lamp, candles, a side table's lamp) now sit ON tables,
   desks, counters and shelves instead of under them.
   ===================================================================== */
/* ---------- surfaces ---------- */
for(const k of['lavalamp','candles'])DECOR[k].top=1;
Object.assign(DECOR,{coffeetable:{n:'COFFEE TABLE',p:18,c:'#a87048',sz:[1.2,.7],surf:.45},sidetable:{n:'SIDE TABLE',p:12,c:'#8a5a34',sz:[.5,.5],surf:.6},tablelamp:{n:'TABLE LAMP',p:10,c:'#f8e0a0',sz:[.3,.3],top:1,use:'LOOK'}});
for(const k of['coffeetable','sidetable','tablelamp'])ITEMS[k]={n:DECOR[k].n,c:DECOR[k].c,decor:1,desc:DECOR[k].top?'Small. Put it on a table, a desk or a shelf.':'A table. Small things can go on top of it.'};
SHOPS.find(s=>s.id==='goodhomes').items.push({n:'COFFEE TABLE',p:18,give:['coffeetable',1]},{n:'SIDE TABLE',p:12,give:['sidetable',1]},{n:'TABLE LAMP',p:10,give:['tablelamp',1]});
SHOPS.find(s=>s.id==='furn').items.push({n:'COFFEE TABLE',p:18,give:['coffeetable',1]},{n:'SIDE TABLE',p:12,give:['sidetable',1]});
const BASESURF={rig:[.8,1,.47],desk:[1.6,.8,.8],counter:[1.9,.7,.92]};
function surfaceAt(x,z){if(P.scene!=='in:home')return null;const L=[];for(const f of HB.home.furn){const b=BASESURF[f[0]];if(b&&!f.lift){const [w,d]=fpOf([b[0],b[1]],f[3]);L.push([f[1]-w/2,f[2]-d/2,f[1]+w/2,f[2]+d/2,b[2]])}}
 for(const d of S.decor||[]){const D=DECOR[d.k];if(d.yard||d.y)continue;const h=D.surf||(d.k==='bookshelf'?1.8:d.k==='rigshelf'?1.4:d.k==='aquarium'?1.2:0);if(h){const [w,dd]=fpOf(D.sz,d.a);L.push([d.x-w/2,d.z-dd/2,d.x+w/2,d.z+dd/2,h])}}
 for(const s of L)if(x>s[0]+.05&&x<s[2]-.05&&z>s[1]+.05&&z<s[3]-.05)return s;return null;}
const dm4=decorMesh2;decorMesh2=function(k){switch(k){
 case 'coffeetable':c3Box(-.6,.38,-.35,.6,.45,.35,'#8a5a34','#c89050');for(const sx of[-.52,.52])for(const sz of[-.28,.28])c3Box(sx-.04,0,sz-.04,sx+.04,.38,sz+.04,'#5a3820');return;
 case 'sidetable':c3Box(-.25,.54,-.25,.25,.6,.25,'#6a4428','#a87048');c3Cyl(6,.05,.05,0,.54,'#4a2c18');c3Cyl(8,.18,.18,0,.03,'#4a2c18');return;
 case 'tablelamp':c3Cyl(6,.08,.1,0,.05,'#383048');c3Box(-.015,.05,-.015,.015,.3,.015,'#383048');c3Push();c3T(0,.3,0);c3Cyl(8,.14,.09,-.12,.08,'#f8e0a0','#fff8d0',nightF(hour())>.3?.9:.25);c3Pop();if(nightF(hour())>.3)c3Glow(0,.3,0,.7,'#ffe0a0',.35);return;
 /* the hangout pieces */
 case 'picnic':c3Box(-.9,.7,-.45,.9,.78,.45,'#a86838','#d89858');for(const s of[-1,1]){c3Box(-.9,.4,s*.7-.15,.9,.46,s*.7+.15,'#a86838','#d89858');for(const sx of[-.75,.75])c3Box(sx-.04,0,s*.55-.04,sx+.04,.72,s*.55+.04,'#6a4428')}return;
 case 'cornhole':for(const s of[-1,1]){c3Push();c3T(s*1.1,0,0);c3RX(0);c3Box(-.3,0,-.25,.3,.08,.25,'#3878c0','#78b0f0');c3Box(-.3,.08,-.25,.3,.32,-.2,'#3878c0');c3Push();c3T(0,.2,0);c3Cyl(10,.08,.08,0,.01,'#181020');c3Pop();c3Pop()}c3Box(-.1,0,.3,.1,.05,.45,'#e23b5e');return;
 case 'lotgrill':c3Cyl(6,.05,.05,0,.8,'#383048');c3Push();c3T(0,.8,0);c3Ball(.4,.25,.4,'#202028','#484050',7,3);c3Pop();if(hour()>=17&&hour()<22)c3Glow(0,.9,0,.5,'#ff9040',.4);return;
 case 'firering':for(let i=0;i<10;i++){const a=i/10*6.283;c3Push();c3T(Math.cos(a)*.6,0,Math.sin(a)*.6);c3Ball(.17,.13,.17,'#686078','#988fa8',5,2);c3Pop()}if(hour()>=17||hour()<5||(S.talked&&S.talked.emberFire)){const f=.75+.25*Math.sin(time*11);c3Cyl(5,.3,0,0,.75*f,'#f08030','#f8e060',1,1);c3Glow(0,.5,0,1.1+f*.3,'#ffb050',.5)}else c3Box(-.35,0,-.05,.35,.1,.05,'#583018');return;
 case 'screen':for(const s of[-1,1])c3Box(s*1.5-.05,0,-.05,s*1.5+.05,2.6,.05,'#383048');c3Box(-1.45,.9,-.03,1.45,2.5,.03,'#f4f4f8','#ffffff',hour()>=19||hour()<5?.9:.1);return;
 case 'hoop':c3Box(-.05,0,-.05,.05,2.4,.05,'#888898');c3Box(-.45,2.2,.05,.45,2.75,.1,'#f4f4f8','#ffffff');c3Push();c3T(0,2.3,.3);c3Cyl(10,.2,.2,0,.02,'#f05020','#f87040');c3Pop();return;
 case 'stage':c3Box(-1.5,0,-1,1.5,.4,1,'#383048','#585068');c3Box(-1.5,.4,-1,1.5,2.4,-.9,'#202028','#383848');for(const s of[-1,1]){c3Box(s*1.2-.2,.4,-.8,s*1.2+.2,1.3,-.5,'#181820','#303040')}c3Push();c3T(0,.4,.2);c3Cyl(5,.12,.12,0,.02,'#202028');c3Box(-.015,0,-.015,.015,1.3,.015,'#202028');c3Pop();for(let i=0;i<5;i++)c3Glow(-1.2+i*.6,2.3,-.85,.25,['#f85888','#f8e060','#60d8a8','#60b8f8','#a070e8'][i],.6);return;
 case 'dabhut':c3Box(-.8,0,-.8,.8,.05,.8,'#8a5a34','#c89050');for(const sx of[-.75,.75])for(const sz of[-.75,.75])c3Box(sx-.05,0,sz-.05,sx+.05,1.9,sz+.05,'#6a4428');c3Push();c3T(0,1.9,0);c3Cyl(4,1.25,0,0,.7,'#2c6c3c','#58a868',0,1,.785);c3Pop();c3Box(-.5,0,-.3,.5,.4,.3,'#6a4428','#a87048');c3Push();c3T(0,.4,0);rigMesh('beaker');c3Pop();return;
 case 'lounger':c3Box(-.35,.25,-.8,.35,.32,.8,'#f8e060','#fff0a0');c3Box(-.35,.32,-.8,.35,.7,-.55,'#f8e060','#fff0a0');for(const sx of[-.3,.3])for(const sz of[-.7,.7])c3Box(sx-.03,0,sz-.03,sx+.03,.25,sz+.03,'#e8e8f0');return;
 case 'hangtree':c3Push();c3Tree(0,0,4.2,3);c3Pop();for(const s of[-1,1])c3Box(s*.5-.02,1.4,-.02,s*.5+.02,3.1,.02,'#c8a060');c3Box(-.6,1.36,-.15,.6,1.44,.15,'#8a5a34','#c89050');return;}
 dm4(k);};
const decorUse2=decorUse;decorUse=function(o){const d=S.decor[o.di];if(!d||!LOTUSE[d.k]&&!['coffeetable','sidetable','tablelamp'].includes(d.k))return decorUse2(o);const D=DECOR[d.k];
 const use=LOTUSE[d.k]?{l:D.use,f:()=>LOTUSE[d.k](d)}:{l:'LOOK',f:()=>say(null,d.k==='tablelamp'?'A little lamp. It makes the corner feel like a corner.':d.k==='coffeetable'?'A coffee table. Things go on it now. Real things. Not under it.':'A side table. Exactly big enough for one thing.')};
 choose(D.n,[use,{l:'MOVE IT',f:()=>lift({t:'decor',i:o.di})},{l:'TURN IT',f:()=>turnIt({t:'decor',i:o.di})},{l:'PICK IT UP',f:()=>{S.decor.splice(o.di,1);S.decorV=(S.decorV||0)+1;give(d.k);toast(D.n+' IS IN YOUR POCKET')}},{l:'LEAVE IT',f:()=>{}}]);};

/* ---------- the lot ---------- */
const LOTB=ZB.lot,LOTGATE=[-22,LOTB[1]-.4],LOTSIGN=[-19.4,4.6];
on('world',pickM=>{const B=LOTB,c='#c89050',x0=B[0]-.3,x1=B[2]+.3,z0=B[1]-.3,z1=B[3]+.3;pickM(-22);
 fence(x0,z1,x1,z1,c);fence(x0,z0,x0,z1,c);fence(x1,z0,x1,z1,c);fence(x0,z0,-23.2,z0,c);fence(-20.8,z0,x1,z0,c);
 c3Box(-23.3,0,z0-.1,-23.1,1.4,z0+.1,'#583018','#8a5a3a');c3Box(-20.9,0,z0-.1,-20.7,1.4,z0+.1,'#583018','#8a5a3a');c3Box(-23.3,1.4,z0-.08,-20.7,1.52,z0+.08,'#583018','#8a5a3a');
 for(let x=B[0];x<B[2];x+=2)for(let z=B[1];z<B[3];z+=2)c3Box(x,0,z,x+2,.02,z+2,(Math.floor(x/2)+Math.floor(z/2))%2?'#4ca850':'#58b05c','#68c068');
 c3Push();c3T(LOTSIGN[0],0,LOTSIGN[1]);c3Box(-.05,0,-.05,.05,1.3,.05,'#583018');c3Box(-.6,.9,-.04,.6,1.5,.04,'#f8f0d8','#ffffff');c3Box(-.5,1.25,.04,.5,1.4,.06,'#e88020');c3Box(-.5,1.02,.04,.3,1.12,.06,'#383048');c3Pop();
 for(const x of[x0,x1])for(const z of[z0,z1])COLL.push({c:[x,z,.2]});
 const seg=(ax,az,bx,bz)=>{const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.8);for(let i=0;i<=n;i++)COLL.push({c:[lerp(ax,bx,i/n),lerp(az,bz,i/n),.15]})};seg(x0,z1,x1,z1);seg(x0,z0,x0,z1);seg(x1,z0,x1,z1);seg(x0,z0,-23.2,z0);seg(-20.8,z0,x1,z0);COLL.push({c:[LOTSIGN[0],LOTSIGN[1],.4]});});
const LOT_ITEMS=[
 ['picnic','PICNIC TABLE',20,[1.8,1.6],'SIT / LUNCH',()=>true,''],['cornhole','CORNHOLE',15,[3,.9],'PLAY CORNHOLE',()=>true,''],['lounger','LOUNGE CHAIR',12,[.7,1.6],'SIT',()=>true,''],
 ['firering','FIRE RING',25,[1.5,1.5],'SIT BY THE FIRE',()=>S.day>=3||Object.keys(S.met||{}).length>=4,'MEET 4 PEOPLE (OR DAY 3)'],['lotgrill','GRILL',25,[.9,.9],'COOK OUT',()=>S.day>=3||Object.keys(S.met||{}).length>=4,'MEET 4 PEOPLE (OR DAY 3)'],
 ['hangtree','A TREE WITH A SWING',30,[1.4,1],'SWING',()=>S.day>=4||(S.stats.favors||0)>=3,'3 FAVORS (OR DAY 4)'],['hoop','BASKETBALL HOOP',30,[.8,.8],'SHOOT HOOPS',()=>S.day>=5||(S.stats.favors||0)>=5,'5 FAVORS (OR DAY 5)'],
 ['screen','OUTDOOR MOVIE SCREEN',45,[3.2,.5],'MOVIE NIGHT',()=>S.day>=7||(S.stats.dates||0)>=1,'A DATE NIGHT (OR DAY 7)'],['dabhut','THE DAB HUT',50,[1.7,1.7],'SESH',()=>S.day>=7||(S.stats.seshes||0)>=3,'3 SESHES (OR DAY 7)'],
 ['stage','LITTLE STAGE',60,[3.1,2.1],"SAV'S SHOW",()=>(S.stats.beatsSold||0)>=1||S.day>=10,'SELL SAV A BEAT (OR DAY 10)']];
for(const [k,n,p,sz,use] of LOT_ITEMS){DECOR[k]={n,p,c:'#c89050',sz,yard:1,lot:1,use};ITEMS[k]={n,c:'#c89050',decor:1,desc:'For the hangout lot across the street. Place it inside the fence.'};}
on('objsOut',out=>out.push({k:'lotsign',x:LOTSIGN[0],z:LOTSIGN[1]-.6,r:1.1,label:'THE HANGOUT'}));
on('use',o=>{if(o.k!=='lotsign')return false;if(!S.talked.lotIntro&&!(S.metaSeen||{}).lotIntro){S.talked.lotIntro=1;(S.metaSeen||(S.metaSeen={})).lotIntro=1;say(null,["A hand-painted sign: THE HANGOUT. BUILD WHATEVER. -R","Somebody fenced off the whole lot for you. Buy pieces here, carry them in, put them down."]);talk.then=lotShop;return true}lotShop();return true});
function lotShop(){const n=lotCount();choose('THE HANGOUT  ('+n+' BUILT)',LOT_ITEMS.map(([k,nm,p,sz,use,ok,why])=>{const open=ok();return{l:nm,r:open?'₪'+p:'LOCKED',off:!open?'UNLOCK: '+why:S.shek<p?'NEED ₪'+p:0,f:()=>{S.shek-=p;give(k);SFX.ok();toast(nm+' IS IN YOUR POCKET. PLACE IT INSIDE THE FENCE.')}}}).concat([{l:'DONE',f:()=>{}}]));}
const lotCount=()=>(S.decor||[]).filter(d=>d.zone==='lot').length,lotHas=k=>(S.decor||[]).find(d=>d.zone==='lot'&&d.k===k);
on('load',()=>{for(const [k,n,p,sz,use,ok] of LOT_ITEMS)if(ok())(S.lotSeen||(S.lotSeen={}))[k]=1});
on('tick',()=>{for(const [k,n,p,sz,use,ok] of LOT_ITEMS){if(ok()&&!(S.lotSeen||{})[k]){(S.lotSeen||(S.lotSeen={}))[k]=1;if(S.seen.opening&&k!=='picnic'&&k!=='cornhole'&&k!=='lounger')later(()=>toast('NEW FOR THE HANGOUT: '+n),900)}}});
/* ---------- using the hangout pieces ---------- */
const lotCrew=()=>{const f=people('out').filter(n=>!n.player&&!asleep(n.id,hour())&&zoneAt(n.x,n.z)==='lot').map(n=>n.id);if(coop)f.push('ERIN');return[...new Set(f)];};
const LOTCAM=d=>t=>[d.x+3.4,2.2,d.z+3.6,d.x,.8,d.z,48];
const LOTUSE={
 picnic:d=>{const f=lotCrew();if(f.length&&!S.talked.lotLunch){S.talked.lotLunch=1;S.min+=45;f.forEach(id=>addHeart(id,1));const st=t=>{decorMesh('picnic',d.x,d.z,d.a);['WILL',...f].slice(0,5).forEach((id,i)=>{const s=i%2?1:-1;c3Person(d.x-.6+((i/2)|0)*.6,d.z+s*.7,s>0?Math.PI:0,Object.assign({},LOOK[id],{sit:1,y:.04,arm:Math.abs(Math.sin(t*3+i))*.4}))})};
   cut=mkCut([{cap:['',"Lunch at the hangout. Somebody brought chips. Somebody brought more chips. Nobody brought a main course."],cam:LOTCAM(d),stage:st},{cap:[f[0],pick(["This is nice. Why is this nice? It's a table.","We should do this every day. We won't. But we should."])],cam:LOTCAM(d),stage:st}]);return}
  P.sit={x:d.x,z:d.z+.7,y:.04,k:'bench'};P.x=d.x;P.z=d.z+.7;P.ang=Math.PI;P.sitY=.04;},
 lounger:d=>{P.sit={x:d.x,z:d.z,y:.12,k:'bench'};P.x=d.x;P.z=d.z;P.ang=(d.a||0)+Math.PI;P.sitY=.12;},
 cornhole:d=>{let hits=0;const n=3,res=[];for(let i=0;i<n;i++){const r2=Math.random();res.push(r2<.25?'IN THE HOLE':r2<.6?'ON THE BOARD':'IN THE GRASS');hits+=r2<.25?3:r2<.6?1:0}S.stats.cornhole=(S.stats.cornhole||0)+1;
  say(null,['Three bags: '+res.join(', ')+'. That\'s '+hits+' points.',hits>=6?'A great round. Somewhere, Marcus felt that.':hits?'Respectable.':'The grass is very well hit.']);if(hits>=6)S.shek+=0;},
 firering:d=>{if(hour()<17&&!(S.talked&&S.talked.emberFire)){say(null,'The fire ring. Somebody lights it at sundown. An EMBER sprout could light it early.');return}S.min+=30;const f=lotCrew();if(f.length)f.forEach(id=>addHeart(id,1));
  if(f.includes('MARCUS')&&!S.talked.lotSesh){S.talked.lotSesh=1;genSesh('HANGOUT',['WILL',...f.filter(id=>SPOTS.HANGOUT.allow.includes(id))].slice(0,4));return}say(null,f.length?f[0]+' pulls up a chair. Nobody says much. That\'s the good part.':'You sit by the fire. Louie sits closer.')},
 lotgrill:d=>{if(!S.inv.snack){say(null,'The grill. Bring something to throw on it. A snack works. Marcus says anything works.');return}take('snack');give('burger');S.min+=30;const f=lotCrew();f.forEach(id=>addHeart(id,1));say(f.includes('MARCUS')?'MARCUS':null,f.includes('MARCUS')?"Bro. Let me supervise that. ...Okay you did fine. +1 BURGER":"You grill it. It is technically a burger now. +1 BURGER");},
 hangtree:d=>{S.min+=10;say(null,pick(['You swing for a while. Louie watches, concerned.','Higher. Higher. Okay, that\'s high enough.','The swing creaks. It sounds like summer.']));},
 hoop:d=>{const made=Array.from({length:5},()=>Math.random()<.45).filter(Boolean).length;S.stats.hoops=(S.stats.hoops||0)+1;const m=lotCrew().includes('MARCUS');say(m?'MARCUS':null,m?(made>=3?made+" for 5. ...Bro. You're a J, but you're a J who can shoot.":made+" for 5. I'd have hit all five. I supervise shooting."):'You shoot five. '+made+' go in. Louie retrieves none of them.');},
 screen:d=>{if(hour()<19&&hour()>=5){say(null,'The movie screen. Movie night is after 7.');return}if(S.talked.lotMovie){say(null,'One movie a night. That\'s the rule. Erin made the rule.');return}S.talked.lotMovie=1;S.min+=120;const f=lotCrew();addHeart('ERIN',1);f.forEach(id=>addHeart(id,1));
  const crew=['WILL','ERIN',...f.filter(id=>id!=='ERIN')].slice(0,5),st=t=>{decorMesh('screen',d.x,d.z,d.a);const c=['#4890e0','#f8a060','#58c048','#f070a8'][((t/2.5)|0)%4];c3Box(d.x-1.4,.95,d.z+.05,d.x+1.4,2.45,d.z+.08,c,c3Mix(c,'#ffffff',.5),.9);crew.forEach((id,i)=>c3Person(d.x-1.6+i*.8,d.z+3.2,Math.PI,Object.assign({},LOOK[id],{sit:1,y:.02,up:.25})));c3Dog(d.x+.4,d.z+3.8,Math.PI,{sit:1,up:.3,band:DOGS[0].band})};
  cut=mkCut([{cap:['',"Movie night at the hangout. Blankets on the grass. The projector is held up by three books and a prayer."],env:'night',cam:t=>[d.x,1.6,d.z+6.4,d.x,1.4,d.z,50],stage:st},{cap:[crew.includes('MARCUS')?'MARCUS':'ERIN',crew.includes('MARCUS')?"Bro. What if WE were in a movie. ...Nah. Shh. It's the good part.":"This is my favorite thing we've built. Don't tell the hot tub."],env:'night',cam:t=>[d.x+2.4,1.2,d.z+5.2,d.x,1.2,d.z+2.6,44],stage:st}]);},
 dabhut:d=>{const f=lotCrew();if(f.includes('RUBY')){say('MAMA',"Not with Ruby here. Absolutely not.");return}genSesh('HANGOUT',['WILL',...f.filter(id=>SPOTS.HANGOUT.allow.includes(id))].slice(0,4));},
 stage:d=>{if(hour()<18){say('SAV',"Show's at night, bro. Come back after six. Bring people.");return}if(S.talked.savShow){say(null,'The stage. Still warm from the show.');return}S.talked.savShow=1;S.min+=90;addHeart('SAV',2);const f=lotCrew();f.forEach(id=>addHeart(id,1));
  const st=t=>{decorMesh('stage',d.x,d.z,d.a);c3Person(d.x,d.z-.2,0,Object.assign({},LOOK.SAV,{y:.4,arm:1+Math.sin(t*5)*.5}));['WILL','ERIN',...f.filter(id=>id!=='ERIN'&&id!=='SAV')].slice(0,5).forEach((id,i)=>c3Person(d.x-1.6+i*.8,d.z+2.6,Math.PI,Object.assign({},LOOK[id],{arm:Math.abs(Math.sin(t*4+i))*1.2})))};
  cut=mkCut([{cap:['',"Sav's first show. One mic, two speakers, the whole street in the grass."],env:'night',cam:t=>[d.x,1.6,d.z+5.6,d.x,1.2,d.z,50],stage:st},{cap:['SAV',"This one's called 'Closing Costs.' It's about closing costs. You good? For real? ...Let's go."],env:'night',cam:t=>[d.x+1.4,1.3,d.z+2,d.x,1.6,d.z-.2,42],stage:st},
   {cap:['',"Marcus sells FLOW PROS shirts out of a box. Derek watches from the van, nodding. Louie is the only one who dances."],env:'night',cam:t=>[d.x-3,2.2,d.z+4,d.x,1,d.z+1,50],stage:st}]);}};
ITEMS.burger={n:'BURGER',c:'#a86838',gift:3,love:['MARCUS','DEREK','RANGER'],desc:'From the hangout grill. Technically a burger.'};PRICE.burger=4;
SPOTS.HANGOUT={n:'THE HANGOUT',sc:'out',env:'night',allow:['MARCUS','ERIN','SAV'],seats:[[-22,9.2,0,.04,1],[-21,9.4,-.5,.04,1],[-23,9.4,.5,.04,1],[-22,10.6,Math.PI,undefined,0]],center:[-22,1.6,10],
 cams:[t=>{const a=1.2+t*.05;return[-22+Math.cos(a)*5,2.4,10+Math.sin(a)*5,-22,1,10,48]}],set:["The hangout, after dark. Our fence, our grass, our fire. Built it ourselves. Mostly Marcus supervised.","The hangout at night. You can see every porch light on the street from here."]};SPOTKEYS.push('HANGOUT');
/* the crew hangs out there in the evenings once it has a few things */
const SS2=SCHED.SAV,SM5=SCHED.MARCUS,SE2=SCHED.ERIN;
SCHED.SAV=(h,d)=>S&&lotCount()>=3&&h>=18&&h<20.5?['out',-21.4,9.6]:SS2(h,d);
SCHED.MARCUS=(h,d)=>{const b=SM5(h,d);if(S&&lotCount()>=4&&h>=21&&h<23&&!bakeDay(d)&&!gameNightDay(d)&&(!b||b[0]!=='in:home'))return['out',-23,10.4];return b};
/* opening night, once it has three things in it */
on('tick',()=>{if((S.metaSeen||{}).lotOpen||lotCount()<3||cut||modalOn()||hour()<17||P.scene!=='out')return;(S.metaSeen||(S.metaSeen={})).lotOpen=1;
 const L=(S.decor||[]).filter(d=>d.zone==='lot'),cx=L.reduce((s,d)=>s+d.x,0)/L.length,cz=L.reduce((s,d)=>s+d.z,0)/L.length,crew=['ERIN','MARCUS','SAV','RANGER'],
  st=t=>{crew.forEach((id,i)=>{const a=i/crew.length*6.283+t*.1;c3Person(cx+Math.cos(a)*2.2,cz+Math.sin(a)*2.2,a+Math.PI,Object.assign({},LOOK[id],{arm:Math.abs(Math.sin(t*3+i))*.8}))});c3Person(cx,cz+.4,Math.PI,Object.assign({},WILL_LOOK,{eyes:'happy'}));c3Dog(cx+.7,cz+.8,Math.PI,{sit:1,up:.3,band:DOGS[0].band});DOGS.slice(1).forEach((d,i)=>c3Dog(cx-3+i*.9,cz+3,Math.sin(t*3+i),{col:d.col,col2:d.col2,band:d.band,s:d.s,walk:t}))},
  cam=t=>{const a=.9+t*.06;return[cx+Math.cos(a)*7,3,cz+Math.sin(a)*7,cx,1,cz,52]},sh=(w,s)=>({cap:[w,s],env:hour()<19?'gold':'dusk',cam,stage:st});
 cut=mkCut([sh('',"Opening night at THE HANGOUT. It's a fenced lot with a few things in it. Everybody shows up anyway."),sh('MARCUS',"Bro. We built this. I supervised this. This is a Flow Pros property now. ...It's not. But it feels like it."),
  sh('RANGER',"Fenced it off the week you all landed. Figured you'd need somewhere that was yours."),sh('SAV',"Real talk? Best listing on the street. And it's not even for sale."),sh('ERIN',"Okay. New rule. Every Friday we're here. Every Friday. Louie, you're included. You're always included."),
  sh('',"Somebody lights the fire. Somebody plays Sav's tape. It already feels like it was always here.")],()=>{['ERIN','MARCUS','SAV','RANGER'].forEach(id=>addHeart(id,1));S.stats.lotOpen=1;toast('THE HANGOUT IS OPEN. THE CREW WILL COME BY IN THE EVENINGS.')});});
addWant('ERIN','Build three things at the hangout',()=>lotCount()>=3,'THE FENCED LOT ACROSS THE STREET, BY THE SIGN');
ACH.push(['THE HANGOUT','Open the hangout',()=>!!(S.metaSeen||{}).lotOpen,25],['BUILT IT','Build 8 things at the hangout',()=>lotCount()>=8,40]);
