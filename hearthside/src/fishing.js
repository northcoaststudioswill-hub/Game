/* =====================================================================
   FISHING AT THE POND.
   Ranger leaves an old rod by the water. Cast (time the power bar), wait
   for a real bite (not a nibble), hook it, then keep the fish inside the
   green bar while you reel. What bites depends on the hour and the
   weather. Every catch goes in the FISH journal on the phone. Keep it
   (cook fish tacos with Erin, or give it to Ranger or Derek) or let it
   go (chill, and Louie watches it swim off). There is a legend.
   ===================================================================== */
ITEMS.fish={n:'FISH',c:'#8aa8c8',gift:2,love:['RANGER','DEREK'],desc:'From the pond. Still looks surprised.'};
ITEMS.fishtaco={n:'FISH TACOS',c:'#e8c070',gift:3,love:['MARCUS','ERIN'],desc:'Erin\'s fish tacos. Lime is not optional.'};
const FISH=[
 {k:'minnow',n:'POND MINNOW',c:'#a8b8c8',sz:[2,5],d:.6,w:6,ok:()=>true,ln:"Tiny. Determined. Mostly eyeball."},
 {k:'perch',n:'SUNNY PERCH',c:'#f8c040',sz:[6,11],d:.9,w:5,ok:h=>h>=7&&h<19,ln:"Striped like it's going to a party."},
 {k:'gilly',n:'BLUE GILLY',c:'#5888d8',sz:[5,9],d:.8,w:4,ok:h=>h>=10&&h<21,ln:"Blue on the sides. Smug about it."},
 {k:'carp',n:'LILY CARP',c:'#e08848',sz:[12,26],d:1.3,w:3,ok:()=>true,ln:"Big, slow, unbothered. Has lived here longer than Marcus."},
 {k:'whisker',n:'MUD WHISKER',c:'#7a6850',sz:[10,22],d:1.2,w:4,ok:h=>h>=19||h<5,ln:"A night fish with a mustache. Looks like a retired uncle."},
 {k:'trout',n:'RAIN TROUT',c:'#c87898',sz:[9,16],d:1.4,w:5,ok:()=>typeof rainNow==='function'&&rainNow(),ln:"Only comes up when it rains. Speckled like a wet window."},
 {k:'koi',n:'GOLDEN KOI',c:'#f8a820',sz:[14,22],d:1.6,w:1.2,ok:h=>h>=5&&h<8.5,ln:"Gold. Bright. Erin says it's good luck. Louie says it's lunch."},
 {k:'eel',n:'MOON EEL',c:'#a8b0f0',sz:[18,30],d:1.8,w:1.2,ok:h=>h>=22||h<3,ln:"Long and silver and it glows a little. Kind of rude about it."},
 {k:'boot',n:'OLD BOOT',c:'#584838',sz:[9,11],d:.4,w:1.5,ok:()=>true,junk:1,ln:"A boot. Size 11. Derek says it's not his. Derek is missing a boot."},
 {k:'car',n:"RUBY'S TOY CAR",c:'#e83838',sz:[3,3],d:.4,w:.8,ok:()=>!(S.fish&&S.fish.got.car),junk:1,ln:"A tiny red car. Ruby's been looking for this for a month."},
 {k:'prof',n:'THE PROFESSOR',c:'#3a6a58',sz:[38,44],d:2.6,w:.7,ok:h=>(h>=20||h<2)&&S.fish&&Object.keys(S.fish.got).length>=6&&S.talked.profLore,legend:1,ln:"The oldest fish in the pond. Wears his wrinkles like a sweater vest. Ranger was right."},
];
const fI=()=>S.fish||(S.fish={rod:0,n:0,got:{},big:{},rel:0});
function fishRoll(far){const h=hour(),L=FISH.filter(f=>f.ok(h));let tot=0;const W=L.map(f=>{let w=f.w;if(far&&!f.junk&&f.w<2)w*=1.6;if(f.legend)w=far?1:.3;tot+=w;return w});let x=Math.random()*tot;for(let i=0;i<L.length;i++){x-=W[i];if(x<=0)return L[i]}return L[0]}
function fishStart(){const F=fI();if(!F.rod){F.rod=1;say(null,["Leaning on the rock by the pond: an old rod and a note in pencil.",'"BORROW IT. BRING IT BACK WITH A STORY. -R"']);talk.then=()=>fishOpen();return}fishOpen()}
function fishOpen(){menu={k:'fish',ph:'ready',t:0,pow:0,pd:1,msg:'',bob:0,fishy:null,bar:.3,bv:0,fz:.5,fv:0,prog:.3,ft:0};if(!S.seen.fishTip){S.seen.fishTip=1;later(()=>toast('HOLD '+gl('a')+' TO REEL. KEEP THE FISH IN THE GREEN.'),300)}}
on('use',o=>{if(o.k!=='pond')return false;if(hour()>=2&&hour()<5){say(null,"Too dark to see the line. Even the fish are asleep.");return true}
 choose('THE POND',[{l:'FISH',r:fI().rod?'':'?',f:fishStart},{l:'LOOK',f:()=>say(null,heroErin()&&Math.random()<.6?bagPick('EOpond',EOBJ.pond):chill>0?['You stare at the pond.','The pond stares back.','...Deep.']:pick(['Little fish dart under the lily pads.','A ring spreads where something big just turned over.','A frog sits on a lily pad like a tiny mayor.']))}]);return true});
on('menu',m=>{if(m.k!=='fish')return;const dt=1/60;m.t+=dt;
 if(m.ph==='ready'){if(pressed('b')){menu=null;return}if(pressed('a')){m.ph='cast';m.pow=0;m.pd=1;SFX.blip()}return}
 if(m.ph==='cast'){m.pow+=m.pd*dt*1.4;if(m.pow>1){m.pow=1;m.pd=-1}if(m.pow<0){m.pow=0;m.pd=1}if(pressed('a')){m.far=m.pow>.8;m.ph='wait';m.wt=R(2,6)*(typeof rainNow==='function'&&rainNow()?.7:1);m.nib=R(.6,1.4);m.t=0;SFX.water();m.msg=m.far?'A LONG CAST. NICE.':m.pow<.25?'A LITTLE PLOP.':''}if(pressed('b')){m.ph='ready'}return}
 if(m.ph==='wait'){m.bob=Math.sin(m.t*2)*.5;m.nib-=dt;if(m.nib<0){m.nib=R(.8,1.8);m.bob=2;m.dip=.25;SFX.pluck()}if(m.dip>0){m.dip-=dt;m.bob=2.5}
  if(pressed('a')){m.ph='ready';m.msg=pick(['TOO EARLY. JUST A NIBBLE.','YOU YANK AT NOTHING. A FISH LAUGHS.','THAT WAS A NIBBLE. PATIENCE.']);SFX.back();S.min+=5;return}
  if(pressed('b')){m.ph='ready';m.msg='YOU REEL IN.';return}if(m.t>=m.wt){m.ph='bite';m.t=0;m.fishy=fishRoll(m.far);m.win=Math.max(.42,.85-m.fishy.d*.15);SFX.bark(true)}return}
 if(m.ph==='bite'){m.bob=5;if(pressed('a')){m.ph='reel';m.t=0;m.bar=.35;m.bv=0;m.fz=.5;m.fv=0;m.prog=.3;SFX.ok();return}if(m.t>m.win){m.ph='ready';m.msg=pick(['IT GOT AWAY. TOO SLOW.','THE BOBBER POPS BACK UP. GONE.','SOMETHING STOLE THE BAIT.']);SFX.back();S.min+=10}return}
 if(m.ph==='reel'){const f=m.fishy,d=f.d,bh=.24+(chill>0?.06:0)-(f.legend?.04:0);
  m.ft-=dt;if(m.ft<=0){m.ft=R(.3,1.1)/d;m.ftar=clamp(m.fz+R(-.5,.5)*Math.min(1.2,d*.7),.04,.96)}m.fz+=(m.ftar-m.fz)*Math.min(1,dt*2.2*d);
  m.bv+=(held.a?2.6:-2.2)*dt;m.bv*=.97;m.bar+=m.bv*dt;if(m.bar<0){m.bar=0;m.bv=Math.max(0,m.bv)*-.3}if(m.bar>1-bh){m.bar=1-bh;m.bv=Math.min(0,m.bv)}
  const inz=m.fz>=m.bar&&m.fz<=m.bar+bh;m.inz=inz;m.prog+=(inz?.32:-.22/(f.junk?2:1))*dt*(f.junk?1.6:1);
  if(m.prog>=1){fishCaught(m);return}if(m.prog<=0){m.ph='ready';m.msg=f.legend?'THE PROFESSOR SNAPS THE LINE. HE IS NOT IMPRESSED. YET.':pick(['IT SHAKES LOOSE.','THE LINE GOES SLACK. NEXT TIME.','IT WINS THIS ROUND.']);SFX.back();S.min+=10}return}
 if(m.ph==='got'){if(pressed('a')||pressed('b'))fishKeep(m,pressed('a'))}});
function fishCaught(m){const F=fI(),f=m.fishy,sz=Math.round(R(f.sz[0],f.sz[1]));F.n++;S.min+=15;const first=!F.got[f.k];F.got[f.k]=(F.got[f.k]||0)+1;const rec=sz>(F.big[f.k]||0);if(rec)F.big[f.k]=sz;
 m.ph='got';m.sz=sz;m.first=first;m.rec=rec&&!first;SFX.heart();if(first)later(()=>SFX.ok(),200);
 if(f.legend){S.min+=30;addHeart('RANGER',2);chatPost('RANGER',"You caught HIM? ...I need to sit down. Let him go, would you. He's earned it.")}}
function fishKeep(m,keep){const f=m.fishy;if(f.k==='car'){give('toycar');toast("RUBY'S CAR. SHE WILL WANT IT BACK.");menu=null;return}
 if(f.junk){toast(f.k==='boot'?'YOU LEAVE THE BOOT ON THE ROCK. FOR DEREK.':'BACK IT GOES.');fishOpen();return}
 if(keep&&!f.legend){give('fish');toast('+1 FISH')}else{fI().rel++;chill=Math.min(240,(chill||0)+25);const d=dogs[0];if(d&&d.scene===P.scene)d.say={s:'!',t:1.5};toast(f.legend?'THE PROFESSOR SINKS AWAY, SLOW AND DIGNIFIED.':pick(['IT SWIMS OFF. LOUIE WATCHES IT GO.','SPLASH. FREE AGAIN.','IT FLICKS ITS TAIL. A THANK YOU, PROBABLY.']))}
 fishOpen()}
/* Ruby gets her car back */
Object.assign(PRICE,{fish:3,fishtaco:7});
ITEMS.toycar={n:"RUBY'S TOY CAR",c:'#e83838',desc:'Fished out of the pond. Give it back to Ruby.'};
const giveToF=giveTo;giveTo=function(id,item){if(item==='toycar'&&id==='RUBY'){take('toycar');addHeart('RUBY',2);addHeart('MAMA',1);say('RUBY',["MY CAR! MY CAR!! Where was it??","...In the POND? It was swimming? Cool."]);return}if(item==='toycar'){say(id,"That's Ruby's. She's been looking everywhere.");return}return giveToF(id,item)};
/* draw */
on('drawMenu',m=>{if(m.k!=='fish')return false;const w=196,h=86,x=Math.round(W/2-w/2),y=H-h-6;r('#0c0a14',x-2,y-2,w+4,h+4);r('#18283a',x,y,w,h);
 const wy=y+40;for(let i=0;i<w;i+=8)r(((i/8)+Math.floor(time*2))%2?'#2a4868':'#24405e',x+i,wy+Math.round(Math.sin(time*2+i*.2)),8,h-40);r('#3a5878',x,wy,w,1);
 for(let i=0;i<3;i++){const lx=x+30+i*60;r('#2c7a38',lx,wy+6+i*3,12,4);r('#48a050',lx+2,wy+5+i*3,6,2)}
 const fx=x+(m.far?150:m.pow<.25?70:110),bob=Math.round(m.bob||0);
 if(m.ph!=='ready'&&m.ph!=='cast'){r('#e8e0d0',x+14,y+8,1,1);for(let i=0;i<10;i++)r('#c8c0b0',Math.round(x+14+(fx-x-14)*i/10),Math.round(y+8+(wy-y-6)*(i/10)*(i/10)),1,1);
  r('#e83838',fx-2,wy-4+bob,5,3);r('#ffffff',fx-2,wy-1+bob,5,2);if(m.ph==='bite'){text('!',fx-1,wy-16,2,'#f8e060',null);r('#a8c8e0',fx-6,wy+2,13,1)}}
 text(gl('a'),x+6,y+4,1,'#5a5068',null);
 if(m.ph==='ready'){text('THE POND',x+8,y+6,1,'#f8e060',null);text(m.msg||'A NICE SPOT. THE WATER IS STILL.',x+8,y+18,1,'#d8d4e8',null);text(gl('a')+': CAST   '+gl('b')+': PACK UP',x+8,y+h-10,1,'#a098b0',null)}
 if(m.ph==='cast'){text('CAST! PRESS '+gl('a')+' AT THE TOP',x+8,y+6,1,'#f8e060',null);r('#2c2440',x+8,y+20,120,6);r(m.pow>.8?'#58d878':'#f8a030',x+8,y+20,Math.round(120*m.pow),6);r('#ffffff',x+8+96,y+19,1,8)}
 if(m.ph==='wait'||m.ph==='bite'){text(m.ph==='bite'?'NOW! '+gl('a')+'!':'WAIT FOR A REAL BITE...',x+8,y+6,1,m.ph==='bite'?'#f8e060':'#d8d4e8',null);if(m.msg)text(m.msg,x+8,y+18,1,'#a8d8a0',null)}
 if(m.ph==='reel'){const f=m.fishy,mx=x+w-22,my=y+4,mh=h-8,bh=.24+(chill>0?.06:0)-(f.legend?.04:0);r('#0c1420',mx,my,12,mh);r(m.inz?'#58d878':'#3a8a48',mx+1,my+Math.round((1-m.bar-bh)*mh),10,Math.round(bh*mh));
  const fy=my+Math.round((1-m.fz)*mh)-3;r(f.c,mx+2,fy,8,5);r('#181020',mx+7,fy+1,1,1);r(f.c,mx,fy+1,2,3);
  r('#2c2440',mx-8,my,4,mh);r(m.prog>.7?'#58d878':'#f8e060',mx-8,my+Math.round((1-m.prog)*mh),4,Math.round(m.prog*mh));
  text(f.legend?'SOMETHING HUGE!':'FISH ON!',x+8,y+6,1,'#f8e060',null);text('HOLD '+gl('a')+' TO RAISE THE BAR',x+8,y+18,1,'#d8d4e8',null)}
 if(m.ph==='got'){const f=m.fishy;r('#101820',x+4,y+4,w-8,h-8);text(f.n,x+10,y+8,1,f.c==='#584838'?'#c8a878':f.c,null);rtext(f.junk?'':m.sz+' IN',x+w-10,y+8,1,'#fff8e0',null);
  fishIcon(f,x+10,y+20,2);const L=wrapPx(f.ln,w-62,1);L.slice(0,3).forEach((l,i)=>text(l,x+52,y+22+i*9,1,'#d8d4e8',null));
  if(m.first)text('NEW! ADDED TO YOUR FISH JOURNAL',x+10,y+h-22,1,'#f8e060',null);else if(m.rec)text('NEW SIZE RECORD!',x+10,y+h-22,1,'#f8e060',null);
  text(f.junk?gl('a')+': OKAY':f.legend?gl('a')+': LET HIM GO':gl('a')+': KEEP   '+gl('b')+': LET IT GO',x+10,y+h-12,1,'#a098b0',null)}
 return true});
function fishIcon(f,x,y,s){const c=(a,b,w2,h2,col)=>r(col,x+a*s,y+b*s,w2*s,h2*s);if(f.k==='boot'){c(4,2,6,9,f.c);c(4,9,12,4,f.c);c(5,3,4,1,'#786858');return}if(f.k==='car'){c(2,6,14,5,f.c);c(5,3,8,4,'#f86060');c(4,11,3,3,'#181020');c(11,11,3,3,'#181020');return}
 const L=f.legend?18:f.k==='eel'?18:14;c(2,5,L-4,6,f.c);c(1,6,2,4,f.c);c(L-2,4,3,8,f.c);c(L-8,7,2,2,'#181020');c(4,10,L-8,1,'#ffffff');if(f.k==='whisker'||f.legend){c(L-4,10,4,1,'#c8b898')}if(f.k==='perch')for(let i=0;i<3;i++)c(5+i*3,5,1,6,'#a87818')}
/* the bobber and a rod in the world while you fish */
on('drawOut',near=>{if(!menu||menu.k!=='fish'||P.scene!=='out'||!near(POND[0],POND[1]))return;const m=menu,bx=POND[0]+(m.far?.4:0),bz=POND[1]-1.2,b=(m.bob||0)*.01;
 if(m.ph!=='ready'&&m.ph!=='cast'){c3Push();c3T(bx,.05-b,bz);c3Ball(.07,.06,.07,'#e83838','#ffffff',6,4);c3Pop()}});
/* the journal */
PTABS.push('FISH');const FT=PTABS.length-1;
on('phoneUpdate',m=>{if(m.tab!==FT)return false;if(pressed('b')||pressed('pocket')||pressed('menu')){if(m.back)menu={k:m.back,i:2};else closeMenu();return true}
 m.sel=m.sel||0;if(pressed('down'))m.sel=Math.min(FISH.length-1,m.sel+1);if(pressed('up'))m.sel=Math.max(0,m.sel-1);return true});
on('phoneDraw',(m,x,y,w,h,top,bot)=>{if(m.tab!==FT)return false;const TH=phoneTheme(),F=fI(),got=Object.keys(F.got).length;text('FISH JOURNAL',x+10,top+2,1,TH.ac,null);rtext(got+' / '+FISH.length,x+w-10,top+2,1,'#f8e060',null);
 if(!F.rod){egWrap(["Nothing yet.","There's a pond at the east end of the street, past the meadow. Somebody says Ranger keeps a rod there."],x+10,top+16,w-20,'#d8d4e8');return true}
 const NR=6,sel=m.sel||0,s0=clamp(sel-2,0,FISH.length-NR);for(let i=s0;i<Math.min(FISH.length,s0+NR);i++){const f=FISH[i],yy=top+14+(i-s0)*12,k=F.got[f.k];if(i===sel)r('rgba(248,224,96,.15)',x+6,yy-1,w-12,11);
  text(k?f.n:'??????',x+10,yy,1,k?(i===sel?TH.ac:'#fff8e0'):'#5a5068',null);if(k)rtext((f.junk?'':(F.big[f.k]+' IN  '))+'x'+k,x+w-10,yy,1,'#a098b0',null)}
 const f=FISH[sel],yy=top+14+NR*12+3;r('rgba(255,255,255,.05)',x+6,yy,w-12,32);if(F.got[f.k]){fishIcon(f,x+10,yy+8,1);egWrap([f.ln],x+32,yy+3,w-44,'#d8d4e8',3)}
 else egWrap([f.legend?(S.talked.profLore?"Ranger's story. Night time. You'll need to know this pond well first.":"Ask Ranger about the pond sometime."):fishHint(f)],x+10,yy+3,w-20,'#7a7090',3);
 text('CAUGHT '+F.n+'   LET GO '+F.rel,x+10,bot-12,1,'#a098b0',null);return true});
function fishHint(f){return{perch:'Bites in the daytime.',gilly:'Late morning to evening.',whisker:'Comes out at night.',trout:'Only when it rains.',koi:'Early. Like, sunrise early.',eel:'Late, late at night.',boot:'Bites any time. Unfortunately.',car:'Someone lost something.'}[f.k]||'Bites any time.'}
/* Ranger knows the legend */
const talkToF=talkTo;talkTo=function(id){const F=S.fish;if(id==='RANGER'&&F&&F.n>=3&&!S.talked.profLore&&!asleep('RANGER',hour())){S.talked.profLore=1;hook('talk',id);
 say('RANGER',["Heard you've been using my rod. Good. It was getting lonely.","There's a fish in that pond older than this street. We call him The Professor.","Comes up at night. Only bites for somebody who knows the pond. Learn the pond. Then try."]);return}return talkToF(id)};
/* fish tacos with Erin */
const cookExtraF=cookExtra;cookExtra=function(){return cookExtraF().concat([{l:'FISH TACOS',r:'1 FISH',off:!S.inv.fish?'NEED A FISH (THE POND)':0,f:()=>cook('fishtaco',{fish:1},2,"Fish tacos. Erin insists on the lime. Louie insists on a taco.")}])};
ACH.push(['FIRST CAST','Catch your first fish',()=>((S.fish||{}).n||0)>=1,5],['ANGLER','Fill 8 pages of the fish journal',()=>Object.keys((S.fish||{}).got||{}).length>=8,20],['THE PROFESSOR','Catch the legend of the pond',()=>!!((S.fish||{}).got||{}).prof,40],['CATCH AND RELEASE','Let 10 fish go',()=>((S.fish||{}).rel||0)>=10,10]);
