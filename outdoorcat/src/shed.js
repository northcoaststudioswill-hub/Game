/* =====================================================================
   OUTDOOR CAT — GRANDPA JOE'S SHED (the hook)
   In the corner of the yard there is an old shed nobody has opened
   since Grandpa Joe died. It is padlocked, and something inside is
   scratching. The first time you come home from a trip Will tells you
   about it: the key is out there, "by the bench at the playground".
   THE KEY  A gold arrow on your trips points to it until you carry it
        home. Then the shed opens.
   SPROUT  The scratching was a kitten, living in the shed, scared of
        everything. Win him over: sit with him quietly (sneak or hold
        still near him), put food in his dish, play with a toy (each
        once a day; a lamp in the shed makes him braver). HIDING,
        PEEKING, CURIOUS, FRIEND (he follows you round the yard), BUDDY
        (he comes on trips: he sniffs out a bin now and then, carries
        one thing for you, and runs to you when something comes close;
        nothing out there can hurt him, and he finds his own way home).
   THE JUNK  Three piles of Grandpa's junk to dig through, once each:
        finds, and the first pages of his journal.
   FIX IT UP  Four things to fix with exact finds, each for good:
        GRANDPA'S WORKBENCH (TINKER: three of one kind and rarity for
        one of the next rarity), THE POTTING BENCH (three planters in the
        yard: plant an apple, berries, a carrot or catnip and it grows
        over your trips), THE OLD RADIO (once a day, retune what kind
        of day it is) and THE LAMP (Sprout trusts you faster, and the
        shed is warm and lit).
   GRANDPA'S JOURNAL  Six pages about his cat, CAPTAIN, and the route he
        walked every day. Three are in the junk; the last three are out
        along Captain's route, one at a time, each page pointing to the
        next. All six open GRANDPA'S TRUNK.
   ===================================================================== */
'use strict';
ITEMS.q_shedkey={n:"GRANDPA'S KEY",v:0,r:2,c:'#c8a040',q:1};
ITEMS.q_page={n:"A JOURNAL PAGE",v:0,r:2,c:'#f0e0b0',q:1};
const SH=()=>{const s=SV.shed||(SV.shed={quest:0,key:0,open:0,piles:{},pages:0,read:0,trust:0,day:-1,gq:0,gf:0,gp:0,fix:{},trunk:0,plots:[null,null,null],radio:-1,stay:0,seen:0});if(!s.plots)s.plots=[null,null,null];if(!s.fix)s.fix={};if(!s.piles)s.piles={};return s};
const SHEDPT={x:28,y:64,door:{x:58,y:70}};
const PLOTS=[[104,106],[124,106],[144,106]];
/* the shed stands in the yard's top corner, by the house */
solid(HOME,SHEDPT.x-20,SHEDPT.y-17,40,34);mapIndex(HOME);

/* ---------------- Sprout ---------------- */
const KSTAGE=[[0,'HIDING'],[25,'PEEKING'],[50,'CURIOUS'],[75,'FRIEND'],[100,'BUDDY']];
const kStage=()=>{const t=SH().trust;let i=0;for(let k=0;k<KSTAGE.length;k++)if(t>=KSTAGE[k][0])i=k;return i};
const kName=()=>KSTAGE[kStage()][1];
/* he is a grey tabby, unless you are; then a tuxedo */
const kModel=()=>catModel((SV.cat&&SV.cat.coat===2)?3:2,kStage()>=4?4:1);
function kDay(){const S=SH(),d=SV.stats.trips;if(S.day!==d){S.day=d;S.gq=0;S.gf=0;S.gp=0}return S}
function kTrust(n,why){const S=SH(),was=kStage();if(S.fix.lamp)n*=1.5;S.trust=Math.min(100,S.trust+n);const now=kStage();
 if(now>was){const L=['','HE PEEKS OUT AT YOU.','HE COMES OUT. HE IS CURIOUS ABOUT YOU.','SPROUT IS YOUR FRIEND. HE WILL FOLLOW YOU AROUND THE YARD.','SPROUT IS YOUR BUDDY. HE WANTS TO COME OUT WITH YOU.'][now];
  say('SPROUT: '+KSTAGE[now][1]+'. '+L,4.5,'#c8d8e8');snd(660,.08,990,'triangle');setTimeout(()=>snd(880,.12,0,'triangle'),120)}
 else if(why)shSay(why)}
/* a kitten walking: to a spot, at a kitten's pace */
function kWalk(K,tx,ty,dt,sp){const dx=tx-K.x,dy=ty-K.y,d=Math.hypot(dx,dy);K.mv=d>3;if(d>3){const s=Math.min(d,(sp||70)*dt);K.x+=dx/d*s;K.y+=dy/d*s;K.ax=dx/d;K.ay=dy/d}}
function kDraw(K,o){if(!MESH.disc)return;shadow(K.x,K.y,3.6,.3);drawBeast(kModel(),'kit',K.x,K.y,Math.atan2(K.ax||0,K.ay||1),Object.assign({scale:.58,cat:1,happy:true,nosit:K.mv},o||{}))}
/* a message from the shed or the yard (no RUN there) */
function shSay(s){say(s,2.6,'#c8d8e8')}

/* ---------------- reading: Will's story, the journal ---------------- */
let SHREAD=null;   /* {pages:[[title,text]...], i} */
const JOURNAL=[
 ['GRANDPA\'S JOURNAL · 1',"Spring. A kitten came out from under the porch today, grey as a rain cloud, and walked across the yard like he owned it. I am calling him CAPTAIN. He already runs the place. - J."],
 ['GRANDPA\'S JOURNAL · 2',"Captain is out all day now. He comes home with a bottle cap every single time and drops it on my boot. I think he is paying rent. I cut him a door in the back of the house. The neighbors laughed. Let them."],
 ['GRANDPA\'S JOURNAL · 3',"Captain has a route. Out the gate, down to the creek, the culvert, up to the old willow, home by dark. Never misses dinner. I am going to write down where he goes, and why. If you are reading this, kid: go and see. Start at THE CREEK."],
 ['GRANDPA\'S JOURNAL · 4',"The creek. He sits on the flat rock and watches the water for an hour. Never catches a thing. I do not think he wants to. When it thunders he goes to THE CULVERT. Look there."],
 ['GRANDPA\'S JOURNAL · 5',"The culvert. Dry and loud and his. He waited out a storm in here once and came and got me, in the rain, so I would know where he would be. One more: UP THE CREEK, where the willow leans. That is where he goes to be alone."],
 ['GRANDPA\'S JOURNAL · 6',"He is getting old. He sleeps more. But every evening he still walks to the willow and back. I put his collar in the trunk with his things, for whoever comes next. The yard needs a cat. It always has. - Joe"]];
/* where the last three pages wait, along Captain's route */
const PAGESPOT=[null,null,null,'creek','culvert','upcreek'];
function readOpen(pages,i){SHREAD={pages,i:i||0};snd(440,.05,660,'triangle',.03)}
function readUpdate(){const R=SHREAD;if(pressed('left')&&R.i>0){R.i--;snd(400,.03)}if(pressed('right')&&R.i<R.pages.length-1){R.i++;snd(440,.03)}
 if(pressed('b')||(pressed('a')&&R.i>=R.pages.length-1)){SHREAD=null;snd(360,.04);return}if(pressed('a')){R.i++;snd(440,.03)}}
function hudRead(){const R=SHREAD,P=R.pages[R.i],W=Math.min(VW-40,340),x=(VW-W)/2,L=wrapPx(P[1],W-28,1),h=L.length*12+58,y=(VH-h)/2;
 r('rgba(8,6,12,.55)',0,0,VW,VH);panel(x,y,W,h,'#f0e4c8','#8a6a48');ctext(P[0],y+10,1,'#6a4a30',null,VW/2);L.forEach((l,i)=>text(l,x+14,y+28+i*12,1,'#3a2a1a',null));
 const more=R.i<R.pages.length-1;ctext((R.pages.length>1?(R.i+1)+'/'+R.pages.length+'   ':'')+(more?bn('a')+' NEXT':bn('a')+' CLOSE')+(R.pages.length>1?'   ◀ ▶':''),y+h-16,1,'#8a6a48',null,VW/2)}

/* ---------------- the hook: Will tells you, the first time you come home ---------------- */
const WILLSHED=[["WILL","That noise? It's coming from Grandpa Joe's old shed, in the corner. Nobody's been in there since he died. Something is scratching in there."],
 ["WILL","The key's long gone. He used to say he 'left it with the bench by the playground' in Grove Park. I always thought that was a joke."],
 ["WILL","...If anybody could find it, it'd be you."]];
(()=>{const he=homeEnter;homeEnter=function(){const r=he.apply(this,arguments);const S=SH();if(SV.stats.trips>=1&&!S.quest){S.quest=1;svSave();setTimeout(()=>{if(state==='home'&&!SHREAD)readOpen(WILLSHED)},900)}return r}})();

/* ---------------- out there: the key, the pages ---------------- */
function shedGoal(){const S=SH();if(S.quest&&!S.key)return{it:'q_shedkey',n:"GRANDPA'S KEY",at:'playE'};if(S.open&&S.pages>=3&&S.pages<6&&S.read>=S.pages)return{it:'q_page',n:'JOURNAL PAGE '+(S.pages+1),at:PAGESPOT[S.pages]};return null}
(()=>{const rs=raidStart;raidStart=function(){const r=rs.apply(this,arguments);try{const g=shedGoal();if(g&&RUN){const p=nbPlaces(CITY)[g.at];if(p)RUN.drops.push({it:g.it,x:p[0],y:p[1],t:9,q:1,shed:1});RUN.shedGoal=g}kitStart()}catch(e){}return r}})();
(()=>{const nf=nbFound;nbFound=function(it){const S=SH();
 if(it==='q_shedkey'&&!S.key){S.key=1;setTimeout(()=>say("GRANDPA'S KEY. THE OLD SHED CAN BE OPENED.",4,'#ffd94d'),400)}
 if(it==='q_page'&&S.pages<6){S.pages++;setTimeout(()=>say('A PAGE OF GRANDPA\'S JOURNAL. READ IT AT HIS TRUNK, IN THE SHED.',4,'#f0e0b0'),400)}
 return nf.apply(this,arguments)}})();
function hudShedArrow(){if(state!=='raid'||!RUN||RUN.inside||RUN.M!==CITY||C.down)return;const g=RUN.shedGoal;if(!g)return;
 const d0=RUN.drops.find(d=>d.shed&&!d.got);const carry=RUN.pack.includes(g.it);if(carry||!d0)return;const t={x:d0.x,y:d0.y},d=Math.hypot(t.x-C.x,t.y-C.y);if(d<30)return;
 let p=null;try{p=project(t.x,6,t.y)}catch(e){}if(p&&p.x>20&&p.x<VW-20&&p.y>20&&p.y<VH-20){ctext(g.n,p.y-18,1,'#ffd94d','#120a18',p.x);return}
 const a=Math.atan2(t.y-C.y,t.x-C.x),ax=VW/2+Math.cos(a)*VW*.3,ay=clamp(VH/2+Math.sin(a)*VH*.28,60,VH-50);
 hx.save();hx.translate(ax,ay);hx.rotate(a);hx.fillStyle='#ffd94d';hx.strokeStyle='#120a18';hx.lineWidth=2;hx.beginPath();hx.moveTo(9,0);hx.lineTo(-5,-6);hx.lineTo(-2,0);hx.lineTo(-5,6);hx.closePath();hx.stroke();hx.fill();hx.restore();
 ctext(g.n+' '+Math.round(d/MU)+'m',ay+9,1,'#ffd94d','#120a18',clamp(ax,60,VW-60))}
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='raid'&&!coop()){hx.setTransform(hudS,0,0,hudS,0,0);hudShedArrow();hudKitRaid()}}})();
HUDX.push(hudShedArrow);
/* on the map: a gold square for it */
(()=>{if(typeof teamMini!=='function')return;const tm=teamMini;teamMini=function(mx,my,k){tm.apply(this,arguments);if(!RUN||!RUN.shedGoal)return;const d=RUN.drops.find(q=>q.shed&&!q.got);if(!d)return;r('#120a18',mx+d.x*k-3,my+d.y*k-3,6,6);r('#f0e0b0',mx+d.x*k-2,my+d.y*k-2,4,4)}})();

/* ---------------- Sprout comes out with you ---------------- */
function kitStart(){if(!RUN)return;RUN.kit=null;const S=SH();if(coop()||kStage()<4||S.stay)return;RUN.kit={x:C.x+8,y:C.y+10,ax:0,ay:1,t:12,mark:null,hide:0,mv:false,said:0}}
(()=>{const cs=catStats;catStats=function(){const s=cs.apply(this,arguments);if(RUN&&RUN.kit&&state==='raid')s.pack+=1;if(RUN&&RUN.nipT>0)s.spd*=1.15;return s}})();
function kitRaid(dt){const K=RUN.kit;if(!K||coop())return;if(RUN.nipT>0)RUN.nipT-=dt;
 if((C.space||'city')!=='city'||RUN.inside){K.away=1;return}if(K.away){K.away=0;K.x=C.x+10;K.y=C.y+10}
 if(C.down){K.home=1;return}
 const M=RUN.M,dC=Math.hypot(C.x-K.x,C.y-K.y);if(dC>260){K.x=C.x-C.ax*14;K.y=C.y-C.ay*14;K.mark=null}
 /* something coming: run to you */
 const th=RUN.foes.find(e=>!e.dead&&(e.al||FOES[e.kind].boss)&&Math.hypot(e.x-K.x,e.y-K.y)<55);
 if(th){K.hide=1.5;if(!K.said||time-K.said>6){K.said=time;ftxt(K.x,K.y-4,'MEW!','#c8d8e8')}}
 if(K.hide>0){K.hide-=dt;kWalk(K,C.x-C.ax*6,C.y-C.ay*6,dt,140);mapCollide(M,K,3);return}
 /* now and then he sniffs out a bin you have not searched */
 K.t-=dt;if(K.t<=0&&!K.mark){K.t=22+Math.random()*10;let b=null,bd=230;for(const c of M.cont){if(RUN.looted[c.id])continue;const d=Math.hypot(c.x-C.x,c.y-C.y);if(d<bd&&d>40){bd=d;b=c}}
  if(b){K.mark={x:b.x,y:b.y,id:b.id,t:16};ftxt(K.x,K.y-4,'SPROUT SMELLS SOMETHING','#c8d8e8');snd(990,.05,1320,'triangle',.03)}}
 if(K.mark){K.mark.t-=dt;if(K.mark.t<=0||RUN.looted[K.mark.id])K.mark=null}
 if(K.mark){const m=K.mark;if(Math.hypot(m.x-K.x,m.y-K.y)>12)kWalk(K,m.x+8,m.y+8,dt,95);else K.mv=false}
 else if(dC>22)kWalk(K,C.x-C.ax*14-C.ay*6,C.y-C.ay*14+C.ax*6,dt,dC>80?130:Math.max(60,catStats().spd*.9));else K.mv=false;
 mapCollide(M,K,3)}
(()=>{const ru=raidUpdate;raidUpdate=function(dt){const r=ru.apply(this,arguments);try{if(RUN&&state==='raid')kitRaid(dt)}catch(e){}return r}})();
(()=>{const dc=drawCats;drawCats=function(){const r=dc.apply(this,arguments);const K=RUN&&RUN.kit;if(K&&!K.away&&!K.home&&!coop()&&(C.space||'city')==='city'&&!RUN.inside){kDraw(K,{crouch:K.hide>0});
  if(K.mark&&seen(K.mark.x,K.mark.y))sprite(K.mark.x,16+Math.sin(time*5)*2,K.mark.y,5,hex('#c8d8e8'),.85,true)}return r}})();
function hudKitRaid(){}
/* at the gate: is he coming? */
(()=>{const du=deployUpdate;deployUpdate=function(){if(kStage()>=4&&!coop()&&pressed('sup')){const S=SH();S.stay=S.stay?0:1;snd(S.stay?360:660,.05);svSave();return}return du.apply(this,arguments)}})();
(()=>{const hd=hudDeploy;hudDeploy=function(){hd.apply(this,arguments);if(kStage()<4)return;const S=SH();ctext(S.stay?'SPROUT STAYS HOME   ·   '+bn('sup')+': BRING HIM':'SPROUT COMES ALONG (CARRIES ONE THING, SNIFFS OUT BINS)   ·   '+bn('sup')+': LEAVE HIM HOME',VH-22,1,S.stay?'#8d94a8':'#c8d8e8','#120a18')}})();

/* ---------------- in the yard ---------------- */
const KY={x:40,y:96,ax:0,ay:1,t:0,tx:40,ty:96,mv:false};
(()=>{const ht=homeTargets;homeTargets=function(){const L=ht(),S=SH(),dd=SHEDPT.door;
 L.push({k:'shed',x:dd.x,y:dd.y,n:S.open?"INTO GRANDPA'S SHED":S.key?"UNLOCK GRANDPA'S SHED":'THE OLD SHED (PADLOCKED)',r:14});
 if(S.fix.pots)PLOTS.forEach((p,i)=>{const P=S.plots[i];L.push({k:'plot',i,x:p[0],y:p[1]+10,n:plotLabel(i),r:9})});
 return L}})();
(()=>{const hu=homeUpdate;homeUpdate=function(dt){const S=SH();
 if(kStage()>=3&&S.open){/* Sprout pads after you round the yard */KY.t-=dt;const d=Math.hypot(C.x-KY.x,C.y-KY.y);if(d>30)kWalk(KY,C.x-C.ax*16+8,C.y-C.ay*16,dt,d>90?120:80);else KY.mv=false;mapCollide(HOME,KY,3)}
 /* near the locked shed: scratching */
 if(!S.open&&Math.hypot(C.x-SHEDPT.door.x,C.y-SHEDPT.door.y)<60&&Math.random()<dt*.8)snd(1400+Math.random()*400,.03,900,'square',.012);
 let T0=null;if(IN.pa){let bd=1e9;for(const t of homeTargets()){const d=Math.hypot(C.x-t.x,C.y-t.y);if(d<t.r&&d<bd){bd=d;T0=t}}}
 if(T0&&(T0.k==='shed'||T0.k==='plot')){shedAct(T0);return}
 /* stepping up to the door and pressing A in the same moment: the yard picks the shed after the move */
 const was=state,r=hu.apply(this,arguments);if((state==='shed'||state==='plot')&&PROMPT){state=was;shedAct(PROMPT)}return r}})();
function shedAct(T){const S=SH();PROMPT=T;snd(520,.05);
 if(T.k==='plot'){plotUse(T.i);return}
 if(!S.open&&!S.key){if(!S.quest){S.quest=1;svSave();readOpen(WILLSHED)}else say('PADLOCKED. SOMETHING IN THERE SCRATCHES, AND STOPS, AND LISTENS. THE KEY IS BY THE PLAYGROUND BENCH IN GROVE PARK.',4.5,'#c8d8e8');return}
 if(!S.open){S.open=1;svSave();noise(.2,.3,600);snd(300,.1,200,'square',.04);setTimeout(()=>snd(220,.3,160,'sawtooth',.03),200)}
 shedEnter()}
function shedEnter(){state='shedin';catReset(SHD.door.x,SHD.door.y-18);C.ay=-1;CAM.init=false;const S=SH();
 KIN.x=kStage()>=2?SHD.door.x+20:SHD.hide.x;KIN.y=kStage()>=2?SHD.door.y-30:SHD.hide.y;
 if(!S.seen){S.seen=1;svSave();setTimeout(()=>{if(state==='shedin')readOpen([["GRANDPA'S SHED","Dust, cobwebs, a smell of oil and old wood. Junk piled to the rafters. And behind the big crate, two eyes: a kitten, all fur and fright, who hisses at you with everything he has. Go slow. Sit with him. Bring him something to eat."]])},500)}}
(()=>{const dy=drawYard;drawYard=function(){dy.apply(this,arguments);if(!MESH.shed)return;const S=SH();shadow(SHEDPT.x,SHEDPT.y,24,.3);prop(MESH.shed,SHEDPT.x,0,SHEDPT.y,0);
 if(!S.open){prop(MESH.padlock,SHEDPT.x+20.6,0,SHEDPT.y+6,0);/* eyes in the window, now and then */if(Math.sin(time*.7)>.3&&((time*3)%5)>.4){sprite(SHEDPT.x+21,13,SHEDPT.y-6,1.1,hex('#f8e070'),.95,true);sprite(SHEDPT.x+21,13,SHEDPT.y-3.4,1.1,hex('#f8e070'),.95,true)}}
 else if(S.fix.lamp)sprite(SHEDPT.x+21,14,SHEDPT.y-5,9,hex('#ffe9a0'),.35+.05*Math.sin(time*3),true);
 if(S.fix.pots)PLOTS.forEach((p,i)=>{prop(MESH.planter,p[0],0,p[1],0);const P=S.plots[i];if(!P)return;const g=plotGrow(i),m=MESH.crop[P.it];if(!m)return;prop(m,p[0],2,p[1],0,.35+.65*g);if(g>=1)sprite(p[0],14+Math.sin(time*4)*1.2,p[1],3,hex('#a8f080'),.8,true)});
 if(S.open&&kStage()>=3)kDraw(KY);
 if(S.quest&&!S.open)sprite(SHEDPT.door.x-4,26+Math.sin(time*3)*1.5,SHEDPT.door.y-6,5,hex(S.key?'#a8f080':'#ffd94d'),.85,true)}})();
/* the yard shows the way: the shed is new to you */

/* ---------------- the garden, from the potting bench ---------------- */
const CROPS={apple:{n:'APPLE TREE',g:2,y:4},berries:{n:'BERRY BUSH',g:2,y:5},carrot:{n:'CARROTS',g:2,y:4},catnip:{n:'CATNIP',g:3,y:3,buff:1}};
const plotGrow=i=>{const P=SH().plots[i];if(!P)return 0;return clamp((SV.stats.trips-P.d)/CROPS[P.it].g,0,1)};
function plotLabel(i){const P=SH().plots[i];if(!P){const s=seedPick();return s?'PLANT '+ITEMS[s].n+' ('+stashN(s)+')':'A PLANTER (PLANT AN APPLE, BERRIES, A CARROT OR CATNIP)'}
 const C0=CROPS[P.it],g=plotGrow(i);return g>=1?'PICK THE '+C0.n:C0.n+': '+Math.ceil(C0.g-(SV.stats.trips-P.d))+' MORE TRIP'+(C0.g-(SV.stats.trips-P.d)>1?'S':'')}
function seedPick(){const K=denKeep();return Object.keys(CROPS).filter(id=>stashN(id)>(K[id]||0)).sort((a,b)=>stashN(b)-stashN(a))[0]||null}
function plotUse(i){const S=SH(),P=S.plots[i];
 if(!P){const s=seedPick();if(!s){say('NOTHING TO PLANT. AN APPLE, BERRIES, A CARROT OR CATNIP WILL GROW HERE.',3.5,'#a8f080');return}SV.stash[s]--;S.plots[i]={it:s,d:SV.stats.trips};svSave();say('PLANTED: '+CROPS[s].n+'. READY IN '+CROPS[s].g+' TRIPS.',3,'#a8f080');return}
 if(plotGrow(i)<1){say(plotLabel(i)+'. ERIN WATERS IT.',2.6,'#a8f080');return}
 const C0=CROPS[P.it];SV.stash[P.it]=(SV.stash[P.it]||0)+C0.y;S.plots[i]=null;let t='PICKED: '+C0.y+' '+ITEMS[P.it].n;if(C0.buff){SV.buff=Object.assign(SV.buff||{},{nip:1});t+=' · CATNIP RUSH: FASTER FOR THE FIRST 90 SECONDS NEXT TRIP'}
 svSave();say(t,4,'#a8f080');snd(660,.08,990,'triangle')}
(()=>{const hb=houseBuffs;houseBuffs=function(){const B=SV.buff;const nip=B&&B.nip;const r=hb.apply(this,arguments);if(nip&&RUN){RUN.nipT=90;say('CATNIP RUSH!',2,'#a8f080')}return r}})();

/* ---------------- inside the shed ---------------- */
let SHEDM=null;
const SHD={door:{x:110,y:166},hide:{x:186,y:20},crate:{x:186,y:42},piles:[{x:50,y:56},{x:110,y:84},{x:150,y:128}],bowl:{x:72,y:146},
 bench:{x:22,y:100},pots:{x:204,y:100},radio:{x:110,y:14},lamp:{x:60,y:14},trunk:{x:34,y:150}};
const FIX={bench:{n:"GRANDPA'S WORKBENCH",need:[['nails',3],['plank',2],['rope',1]],does:'TINKER: THREE OF A KIND FOR ONE RARER'},
 pots:{n:'THE POTTING BENCH',need:[['cardboard',2],['twigs',3],['string',2]],does:'THREE PLANTERS IN THE YARD'},
 radio:{n:'THE OLD RADIO',need:[['screw',2],['band',2],['foil',2]],does:'RETUNE WHAT KIND OF DAY IT IS, ONCE A DAY'},
 lamp:{n:'THE LAMP',need:[['cork',1],['foil',1],['string',1]],does:'LIGHT, AND SPROUT TRUSTS YOU FASTER'}};
const fixOK=k=>FIX[k].need.every(([id,n])=>stashN(id)>=n);
const fixList=k=>FIX[k].need.map(([id,n])=>ITEMS[id].n+' '+Math.min(stashN(id),n)+'/'+n).join(' · ');
function shedBuild(){const M=mkMap(220,170,'#7a6248');SHEDM=M;M.night=[];M.home={x:110,y:150};M.cell=()=>-1;paint(M,0,0,220,170,'#7a6248');
 for(let i=0;i<11;i++)paint(M,i*20,0,1,170,'#6a5238');
 const wall=(x,y,w,h)=>{solid(M,x,y,w,h);M.ops.push(b=>b.box(x+w/2,12,y+h/2,w,24,h,'#6a4a30','#8a6a48'))};wall(-12,-12,244,12);wall(-12,0,12,170);wall(220,0,12,170);wall(-12,170,112,12);wall(120,170,112,12);
 M.ops.push(b=>{b.box(110,2.4,169,14,4.8,1,'#2a1a10');b.box(150,16,1,26,12,.6,'#9ac8e0','#c8e8f8');b.box(150,16,1.4,1,12,.4,'#6a4a30');
  /* tools on the back wall, shelves */b.box(30,22,1,40,1,4,'#5a3a20');b.box(190,22,1,30,1,4,'#5a3a20');for(let i=0;i<4;i++)b.box(18+i*8,26,1.5,2,6,1,['#8a8a98','#c03a3a','#8a8a98','#3a6ad8'][i])});
 solid(M,SHD.crate.x-14,SHD.crate.y-10,28,18);solid(M,SHD.bench.x-12,SHD.bench.y-18,18,36);solid(M,SHD.pots.x-6,SHD.pots.y-18,18,36);solid(M,SHD.trunk.x-12,SHD.trunk.y-7,24,14);
 mapIndex(M);reachFix(M)}
function shedTargets(){const S=kDay(),T=[{k:'out',x:SHD.door.x,y:SHD.door.y-6,n:'OUT TO THE YARD',r:14}];
 SHD.piles.forEach((p,i)=>{if(!S.piles[i])T.push({k:'pile',i,x:p.x,y:p.y+12,n:'DIG THROUGH GRANDPA\'S JUNK',r:16})});
 for(const k in FIX){const p=SHD[k],fx=S.fix[k];let n;
  if(!fx)n='FIX '+FIX[k].n+': '+fixList(k);else if(k==='bench')n='TINKER AT THE WORKBENCH';else if(k==='pots')n='THE POTTING BENCH (THE PLANTERS ARE IN THE YARD)';else if(k==='radio')n=S.radio===SV.stats.trips?'THE RADIO: '+DAYS[TODAY].n:'TUNE THE RADIO ('+DAYS[TODAY].n+')';else n='THE LAMP IS ON';
  T.push({k:'fix',f:k,x:p.x+(k==='bench'?16:k==='pots'?-16:0),y:p.y+(k==='radio'||k==='lamp'?18:0),n,r:16})}
 T.push({k:'trunk',x:SHD.trunk.x+4,y:SHD.trunk.y-14,n:S.trunk?"GRANDPA'S TRUNK (READ THE JOURNAL)":S.pages>=6?"OPEN GRANDPA'S TRUNK":S.pages?"GRANDPA'S TRUNK: READ THE JOURNAL ("+S.pages+'/6 PAGES)':"GRANDPA'S TRUNK (LOCKED: IT WANTS ALL SIX JOURNAL PAGES)",r:14});
 const food=pickFree('food');{if(!S.gf)T.push({k:'feed',x:SHD.bowl.x,y:SHD.bowl.y,n:food?'PUT '+ITEMS[food].n+' IN SPROUT\'S DISH':'SPROUT\'S DISH (BRING HOME SOMETHING TO EAT)',r:14});
  const toy=pickFree('toy');if(!S.gp&&kStage()>=1&&Math.hypot(C.x-KIN.x,C.y-KIN.y)<40)T.push({k:'play',x:KIN.x,y:KIN.y,n:toy?'PLAY WITH SPROUT ('+ITEMS[toy].n+')':'PLAY WITH SPROUT (BRING HOME A TOY)',r:30})}
 return T}
function pickFree(k){const K=denKeep();return Object.keys(SV.stash).filter(id=>SV.stash[id]>(K[id]||0)&&fListed(id)&&fCat(id)===k).sort((a,b)=>ITEMS[a].v-ITEMS[b].v)[0]||null}
const PILELOOT=[['nails','plank','oldphoto','screw'],['string','cork','band','compass'],['foil','twigs','cardboard','mixtape']];
const KIN={x:186,y:20,ax:0,ay:1,mv:false,t:0,tx:110,ty:90};
function shedInUpdate(dt){moveCat(SHEDM,dt,catStats().spd*(IN.sup?.5:1));C.sneak=IN.sup;const S=kDay(),st=kStage();
 /* Sprout: behind the crate, then peeking out beside it, then about the shed, then at your heels */
 const dC=Math.hypot(C.x-KIN.x,C.y-KIN.y);
 if(st===0){kWalk(KIN,SHD.hide.x,SHD.hide.y,dt,90)}
 else if(st===1){if(dC<34&&C.mv&&!C.sneak)kWalk(KIN,SHD.hide.x,SHD.hide.y,dt,110);else kWalk(KIN,SHD.crate.x-20,SHD.crate.y+16,dt,50)}
 else if(st===2){KIN.t-=dt;if(KIN.t<=0){KIN.t=2+Math.random()*3;KIN.tx=clamp(C.x+(Math.random()-.5)*90,20,200);KIN.ty=clamp(C.y+(Math.random()-.5)*70,40,150)}kWalk(KIN,KIN.tx,KIN.ty,dt,60)}
 else{if(dC>24)kWalk(KIN,C.x-C.ax*14+6,C.y-C.ay*14,dt,dC>70?110:75);else KIN.mv=false}
 /* sitting with him, quietly: trust, up to ten a day */
 if(st<4&&dC<60&&(C.sneak||!C.mv)&&S.gq<10){const was=S.gq;S.gq=Math.min(10,S.gq+dt*2.5);kTrust(S.gq-was);if(Math.floor(was)!==Math.floor(S.gq)&&Math.random()<.4)shSay(st===0?'SPROUT WATCHES YOU FROM BEHIND THE CRATE.':st===1?'SPROUT CREEPS A LITTLE CLOSER.':'SPROUT PURRS, VERY QUIETLY.');if(S.gq>=10&&was<10)say('THAT IS ALL THE SITTING HE CAN TAKE TODAY. FOOD AND PLAY HELP TOO.',3,'#c8d8e8')}
 PROMPT=null;let bd=1e9;for(const t of shedTargets()){const d=Math.hypot(C.x-t.x,C.y-t.y);if(d<t.r&&d<bd){bd=d;PROMPT=t}}
 if(IN.pa&&PROMPT){const P=PROMPT,k=P.k;snd(520,.05);
  if(k==='out'){state='home';catReset(SHEDPT.door.x+6,SHEDPT.door.y+4);C.ay=1;C.ax=.4;CAM.init=false;KY.x=C.x+8;KY.y=C.y+6;return}
  if(k==='pile'){S.piles[P.i]=1;const L=PILELOOT[P.i],got=[L[(Math.random()*3)|0],L[(Math.random()*3)|0]];if(Math.random()<.35)got.push(L[3]);for(const it of got)SV.stash[it]=(SV.stash[it]||0)+1;
   S.pages=Math.max(S.pages,Object.keys(S.piles).length);noise(.25,.35,700);snd(260,.08,180,'square',.04);svSave();
   say('IN THE JUNK: '+got.map(i=>ITEMS[i].n).join(', ')+'. AND A PAGE OF GRANDPA\'S JOURNAL.',4,'#ffd94d');setTimeout(()=>{if(state==='shedin'){S.read=Math.max(S.read,S.pages);readOpen(JOURNAL.slice(0,S.pages),S.pages-1)}},700);return}
  if(k==='fix'){const f=P.f;if(S.fix[f]){if(f==='bench'){tinkSel=0;tinkT=0;state='tinker'}else if(f==='radio')radioTune();return}
   if(!fixOK(f)){say('STILL NEEDS: '+fixList(f),3.5,'#ff8a7a');snd(140,.12,90,'sawtooth');return}
   for(const[id,n]of FIX[f].need)SV.stash[id]-=n;S.fix[f]=1;svSave();say('FIXED: '+FIX[f].n+'. '+FIX[f].does+'.',4.5,'#ffd94d');snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.16,0,'triangle'),110);return}
  if(k==='trunk'){if(S.pages>=6&&!S.trunk){trunkOpen();return}if(S.pages){S.read=Math.max(S.read,S.pages);readOpen(JOURNAL.slice(0,S.pages),S.pages-1)}else say('A BIG OLD TRUNK. LOCKED. THE LID SAYS "CAPTAIN".',3,'#c8d8e8');return}
  if(k==='feed'){const f=pickFree('food');if(!f){say('NOTHING TO EAT IN THE STASH. BRING SOMETHING HOME.',3,'#ff8a7a');return}SV.stash[f]--;S.gf=1;kTrust(st===0?12:10);if(kStage()===st)shSay(st===0?'YOU LEAVE THE '+ITEMS[f].n+' AND BACK AWAY. A PAW COMES OUT AND TAKES IT.':'SPROUT EATS THE '+ITEMS[f].n+' LIKE HE HAS NEVER EATEN.');svSave();return}
  if(k==='play'){const t=pickFree('toy');if(!t){say('NOTHING TO PLAY WITH. BRING HOME A TOY.',3,'#ff8a7a');return}SV.stash[t]--;S.gp=1;kTrust(12);if(kStage()===st)shSay('SPROUT ATTACKS THE '+ITEMS[t].n+'. HE WINS.');svSave();return}}
 else if(IN.pa){meow();if(st===0)shSay('A TINY HISS FROM BEHIND THE CRATE.')}
 if(IN.pstart){uiSel=0;pauseFrom='shedin';state='pause'}}
const RADIOK=['quiet','rain','trash','picnic','dogout','early'];
function radioTune(){const S=SH();if(!RADIOK.includes(TODAY)){say('THE RADIO: NOTHING BUT '+DAYS[TODAY].n+' ON EVERY STATION TODAY.',3,'#c8d8e8');return}if(S.radio===SV.stats.trips){say('THE RADIO: STILL '+DAYS[TODAY].n+'. THE DIAL IS STUCK TILL TOMORROW.',3,'#c8d8e8');return}
 const k=RADIOK.filter(d=>d!==TODAY&&DAYS[d]);TODAY=k[(Math.random()*k.length)|0];S.radio=SV.stats.trips;svSave();
 noise(.4,.25,2200);setTimeout(()=>snd(520,.15,0,'triangle',.03),300);say('KSSHH... "...AND OUT THERE TODAY: '+DAYS[TODAY].n+'."',4,'#c8d8e8')}
function trunkOpen(){const S=SH();S.trunk=1;if(!COLLARS.some(c=>c[0]==='CAPTAIN'))COLLARS.push(['CAPTAIN','#5a7a9a']);const up=addXP(250);svSave();snd(392,.15,0,'triangle');setTimeout(()=>snd(523,.15,0,'triangle'),160);setTimeout(()=>snd(784,.3,0,'triangle'),320);
 readOpen([["GRANDPA'S TRUNK","Inside: an old brass bell, a tin of bottle caps (forty-one of them, one for every week of rent), and a collar, blue-grey and worn soft. CAPTAIN'S COLLAR is yours (YOUR CAT, in the pause menu at home)."],
  ["AN OLD PHOTO","Grandpa Joe on the back step with a grey cat on his shoulder, both squinting at the sun. On the back, in pencil: 'Captain and me. Look after the yard.'"],
  ["SPROUT","Sprout sits by the photo for a long time. Then he climbs into the trunk and goes to sleep on the bottle caps. +250 XP"+(up?' · LEVEL '+SV.lvl+'!':'')]])}
function shedCollars(){if(SV.shed&&SV.shed.trunk&&!COLLARS.some(c=>c[0]==='CAPTAIN'))COLLARS.push(['CAPTAIN','#5a7a9a'])}
/* ---------------- tinker: three of one kind and rarity for one of the next ---------------- */
let tinkSel=0,tinkT=0;const RARN=['COMMON','UNCOMMON','RARE'];
function tinkRows(){const K=denKeep(),out=[];for(const[k,n,c]of FKINDS)for(const r of[0,1]){const have=Object.keys(SV.stash).filter(id=>fListed(id)&&fCat(id)===k&&ITEMS[id].r===r).reduce((a,id)=>a+Math.max(0,SV.stash[id]-(K[id]||0)),0);
  const pool=Object.keys(ITEMS).filter(id=>fListed(id)&&fCat(id)===k&&ITEMS[id].r===r+1);if(pool.length)out.push({k,n,c,r,have,pool})}return out}
function tinkerUpdate(dt){tinkT+=dt;const L=tinkRows();tinkSel=nav(tinkSel,L.length);if(pressed('b')||pressed('start')){state='shedin';return}
 if(pressed('a')&&tinkT>.15){const R=L[tinkSel];if(R.have<3){snd(140,.12,90,'sawtooth');say('NEEDS THREE '+RARN[R.r]+' '+R.n+' FINDS TO SPARE.',2.6,'#ff8a7a');return}
  const K=denKeep();let left=3;for(const id of Object.keys(SV.stash).filter(id=>fListed(id)&&fCat(id)===R.k&&ITEMS[id].r===R.r).sort((a,b)=>ITEMS[a].v-ITEMS[b].v)){while(left>0&&SV.stash[id]>(K[id]||0)){SV.stash[id]--;left--}if(!left)break}
  const it=R.pool[(Math.random()*R.pool.length)|0];SV.stash[it]=(SV.stash[it]||0)+1;svSave();noise(.15,.3,1200);snd(660,.08,990,'triangle');setTimeout(()=>snd(880,.1,0,'triangle'),100);say('TINKERED: A '+ITEMS[it].n+'!',3,ITEMS[it].c)}}
function hudTinker(){const L=tinkRows(),W=Math.min(VW-30,330),x=(VW-W)/2,y=26;panel(x,y,W,L.length*15+44,'rgba(14,18,26,.94)','#8a6a48');ctext("GRANDPA'S WORKBENCH · TINKER",y+8,1,'#ffd94d',null,VW/2);
 L.forEach((R,i)=>{const yy=y+26+i*15,on=i===tinkSel;if(on)r('rgba(255,217,77,.16)',x+4,yy-2,W-8,14);text('3 '+RARN[R.r]+' '+R.n+'  >  1 '+RARN[R.r+1],x+10,yy,1,on?'#ffffff':'#c8d0e0',null);rtext('YOU HAVE '+R.have,x+W-10,yy,1,R.have>=3?'#a8f080':'#8d94a8',null)});
 ctext(bn('a')+' TINKER   ·   '+bn('b')+' BACK',y+L.length*15+30,1,'#8d94a8',null,VW/2)}
/* ---------------- wiring: update, scene, HUD, pause ---------------- */
(()=>{const gu=gameUpdate;gameUpdate=function(dt){
 if(SHREAD&&(state==='home'||state==='shedin'||state==='house')){time+=dt;IN=readIn();if(banT>0)banT-=dt;readUpdate();return}
 if(state==='shedin'){time+=dt;IN=readIn();if(banT>0)banT-=dt;shedInUpdate(dt);return}
 if(state==='tinker'){time+=dt;IN=readIn();if(banT>0)banT-=dt;tinkerUpdate(dt);return}
 return gu(dt)}})();
function sceneShedIn(dt){const lit=SH().fix.lamp;setLight([.3,.9,.4],lit?[1,.86,.62]:[.7,.66,.6],lit?[.55,.46,.36]:[.36,.34,.34]);setFog('#1a120a',500,1000);camSet(lerp(110,C.x,.35),lerp(90,C.y,.4),dt,230,1.05);frameBegin();drawMap(SHEDM);const S=SH();
 if(!MESH.shedIn){drawCat(false);frameEnd();return}const I=MESH.shedIn;
 prop(I.crate,SHD.crate.x,0,SHD.crate.y,0);SHD.piles.forEach((p,i)=>{if(!S.piles[i]){shadow(p.x,p.y,14,.3);prop(I.pile[i],p.x,0,p.y,0)}});
 for(const k in FIX){const p=SHD[k],m=I[k][S.fix[k]?1:0];prop(m,p.x,0,p.y,0)}
 if(S.fix.lamp)sprite(SHD.lamp.x,26,SHD.lamp.y+2,14,hex('#ffe9a0'),.32+.04*Math.sin(time*3),true);
 prop(I.trunk[S.trunk?1:0],SHD.trunk.x,0,SHD.trunk.y,0);prop(I.bowl,SHD.bowl.x,0,SHD.bowl.y,0);
 const st=kStage();if(st===0){/* only his eyes, past the crate */if(((time*2.3)%4)>.3){sprite(KIN.x-1.4,4.5,KIN.y+8,.9,hex('#f8e070'),.95,true);sprite(KIN.x+1.4,4.5,KIN.y+8,.9,hex('#f8e070'),.95,true)}}
 else kDraw(KIN,{crouch:st===1});
 drawCat(false);frameEnd()}
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='shedin'||(state==='pause'&&pauseFrom==='shedin'))return sceneShedIn(state==='shedin'?dt:0);if(state==='tinker'){ADT=0;return sceneShedIn(0)}return ds(dt)}})();
function hudShedIn(){hudLevel();const S=SH();ctext("GRANDPA'S SHED",8,1,'#ffffff','#120a18');ctext('SPROUT: '+kName()+(kStage()<4?' · TRUST '+Math.floor(S.trust)+'/100':''),20,1,'#c8d8e8','#120a18');
 const fx=Object.keys(S.fix).length;ctext('FIXED '+fx+'/4 · JOURNAL '+S.pages+'/6',31,1,'#ffd94d','#120a18');
 if(PROMPT)banner((touchSeen?'':bn('a')+'  ')+PROMPT.n,VH-64,'#ffffff')}
(()=>{const dh=drawHud;drawHud=function(){dh();hx.setTransform(hudS,0,0,hudS,0,0);if(state==='shedin')hudShedIn();if(state==='tinker')hudTinker();if(state==='pause'&&pauseFrom==='shedin'){}
 if(SHREAD&&(state==='home'||state==='shedin'||state==='house'))hudRead();
 if(state==='home'&&SV.shed&&SV.shed.quest&&!SV.shed.open)ctext(SV.shed.key?"YOU HAVE GRANDPA'S KEY: OPEN THE SHED":VW<420?"THE SHED KEY: GROVE PARK PLAYGROUND":"GRANDPA'S SHED: THE KEY IS BY THE PLAYGROUND BENCH IN GROVE PARK",VH-14,1,SV.shed.key?'#a8f080':'#ffd94d','#120a18')}})();
/* ---------------- the models ---------------- */
function buildShed(){let b=new MB();
 /* the shed in the yard: weathered boards, a tin roof, a door on the yard side, a window */
 b.box(0,10,0,40,20,32,'#7a5a3a','#9a7a50');for(let i=-3;i<=3;i++)b.box(i*6,10,16.4,.6,20,.4,'#5a4028');b.box(0,21,0,44,2,36,'#6a6a70','#8a8a90');b.box(0,24,0,40,4,30,'#5a5a60','#7a7a80');
 b.box(20.3,8,6,.6,16,10,'#5a3a22','#6a4a30');b.box(20.4,13,-5,.4,6,6,'#2a2a30');b.box(20.6,13,-5,.2,5,5,'#3a3a48','#4a4a58');
 b.box(-10,2,17,10,4,2,'#4a3a2a');b.sph(14,3,18,3,3,3,6,4,'#4a7a30','#68a048');MESH.shed=b.done();
 b=new MB();b.box(0,8,0,.6,3,2.4,'#c8a040','#e8c860');b.cyl(0,10,0,.9,.9,1.2,8,'#a8a8b0');MESH.padlock=b.done();
 b=new MB();b.box(0,1.5,0,14,3,10,'#7a5a3a','#5a3a20');MESH.planter=b.done();
 const crop={};b=new MB();b.cyl(0,0,0,.6,.5,7,5,'#6a4a28');b.sph(0,9,0,4.6,4,4.6,7,5,'#3a8a3a','#58b048');for(let k=0;k<4;k++)b.sph(Math.cos(k*1.6)*3,8+k%2,Math.sin(k*1.6)*3,1,1,1,5,3,'#e8483a');crop.apple=b.done();
 b=new MB();b.sph(0,3,0,5,3.4,4,7,4,'#2c6a30','#48a048');for(let k=0;k<6;k++)b.sph(Math.cos(k)*3,4+k%2,Math.sin(k)*2.4,.8,.8,.8,4,3,'#7a3ad0');crop.berries=b.done();
 b=new MB();for(let k=-1;k<=1;k++){b.box(k*3.6,2.5,0,.6,5,.6,'#48a048');b.box(k*3.6,.6,0,1.4,1.2,1.4,'#f08a30')}crop.carrot=b.done();
 b=new MB();for(let k=0;k<5;k++){const a=k*1.25;b.box(Math.cos(a)*2,2.5+k%2,Math.sin(a)*2,1.6,5,1.6,'#58b048','#88e070')}crop.catnip=b.done();MESH.crop=crop;
 /* inside */
 const I={};b=new MB();b.box(0,8,0,28,16,18,'#8a6a40','#a8885a');b.box(0,8,9.2,26,1,.4,'#6a4a28');b.box(0,12,9.2,10,4,.3,'#c8b090');I.crate=b.done();
 I.pile=[0,1,2].map(i=>{const m=new MB();const C0=[['#7a7a80','#c8925a','#3a6ad8'],['#a8885a','#c03a3a','#6a6a70'],['#5a8a4a','#8a6a48','#c8c0a8']][i];for(let k=0;k<9;k++){const a=k*2.3+i,d=(k%3)*4;m.box(Math.cos(a)*d,2+k*.9,Math.sin(a)*d*.7,6+k%3,3,5,C0[k%3])}return m.done()});
 const two=(f0,f1)=>{const x=new MB();f0(x);const y=new MB();f1(y);return[x.done(),y.done()]};
 I.bench=two(m=>{m.box(0,6,0,10,1,30,'#6a5a48');m.box(0,3,-12,8,6,2,'#5a4a38');m.box(-1,7.2,4,3,1,6,'#7a7a80')},m=>{m.box(0,7,0,12,1.4,32,'#a87a48','#c8945a');for(const z of[-13,13])m.box(0,3.5,z,10,7,2,'#7a5a3a');m.box(-1,8.4,-6,3,1.6,8,'#c03a3a');m.box(-2,8.2,6,1,1,6,'#a8a8b0');m.box(-4.6,14,0,1,8,26,'#5a3a20');for(let k=0;k<4;k++)m.box(-4.2,14,-9+k*6,.6,5,1.4,['#8a8a98','#e8b030','#3a6ad8','#8a8a98'][k])});
 I.pots=two(m=>{m.box(0,5,0,10,1,30,'#6a5a48');m.cyl(0,6,-6,2,1.6,3,6,'#8a5a3a')},m=>{m.box(0,7,0,12,1.4,32,'#8a6a40','#a8885a');for(const z of[-13,13])m.box(0,3.5,z,10,7,2,'#6a4a30');for(let k=0;k<4;k++){m.cyl(0,7.7,-10+k*6.6,2.2,1.8,3.6,7,'#c86a3a','#e89060');m.sph(0,12,-10+k*6.6,2,2,2,5,3,'#48a048')}});
 I.radio=two(m=>{m.box(0,14,0,12,1,6,'#5a3a20');m.box(0,17,0,9,6,4,'#5a5048')},m=>{m.box(0,14,0,14,1,6,'#6a4a28');m.box(0,18,0,11,7,4.4,'#c8a868','#e0c888');m.cyl(-2.4,18,2.3,1.8,1.8,.4,8,'#6a5a40');m.box(2.6,18,2.3,3,3.6,.4,'#3a2a1a');m.box(4.4,23,0,.3,5,.3,'#a8a8b0')});
 I.lamp=two(m=>{m.box(0,30,0,.4,6,.4,'#3a3a40')},m=>{m.box(0,30,0,.4,8,.4,'#3a3a40');m.cyl(0,24,0,3.4,1.4,3,8,'#2a5a3a','#3a7a4a');m.sph(0,23,0,1.4,1.4,1.4,6,4,'#fff4c0')});
 I.trunk=two(m=>{m.box(0,4,0,22,8,12,'#4a3a5a','#5a4a6a');m.box(0,8.6,0,23,1.2,13,'#c8a040');m.box(0,6,6.2,3,3,.4,'#c8a040')},m=>{m.box(0,4,0,22,8,12,'#4a3a5a','#5a4a6a');m.box(0,12,-6,23,8,1.2,'#5a4a6a');for(let k=0;k<6;k++)m.cyl(-7+k*2.8,8.3,(k%2)*2,1,1,.4,6,'#c8c8d0')});
 b=new MB();b.cyl(0,0,0,4,3.4,1.6,10,'#c84a4a','#e86a6a');I.bowl=b.done();MESH.shedIn=I;
 shedBuild();buildMap(SHEDM)}
(()=>{const bh=buildHomeUp;buildHomeUp=function(){const r=bh.apply(this,arguments);buildShed();return r}})();
(()=>{const sl=svLoad;svLoad=function(){const r=sl.apply(this,arguments);shedCollars();return r}})();
