/* =====================================================================
   OUTDOOR CAT — THE WORKSHOP (crafting at the Den)
   The Den's second tab. Make things from the exact finds you bring home.
   FOR THE NEXT TRIP (packed at the gate, used up on the way):
     SNACK PACK       eaten on its own when your health runs low: +30
     TARP CAPE        rain, puddles, sprinklers, the creek: dry and fast
     CARDBOARD DECOY  hurt and cornered, you drop it; they go for it
     FOIL LURE        animal control or the police get hold of you: they
                      chase the shine instead, once
     LUCKY KAZOO      heat cools twice as fast once nobody can see you
   FOR GOOD:
     MOSS BED, QUILT HAMMOCK   for the yard
     LUCKY COMPASS    every wild place named on your town map
     SIDECAR SATCHEL  carry one more
   ===================================================================== */
'use strict';
const RECIPES=[
 {id:'snack',n:'SNACK PACK',trip:1,need:[['hotdog',1],['cheese',1],['apple',2]],d:'Eaten on its own when your health runs low: +30.'},
 {id:'cape',n:'TARP CAPE',trip:1,need:[['tarp',1],['string',2]],d:'Rain, puddles, sprinklers, the creek: you stay dry and fast.'},
 {id:'decoy',n:'CARDBOARD DECOY',trip:1,need:[['cardboard',3],['twigs',2]],d:'Hurt and cornered, you drop it. Whatever is after you goes for the decoy.'},
 {id:'lure',n:'FOIL LURE',trip:1,need:[['foil',2],['string',1],['feather',1]],d:'Animal control or the police get hold of you: they chase the shine instead. Once.'},
 {id:'kazoo',n:'LUCKY KAZOO',trip:1,need:[['kazoo',1],['cork',1]],d:'Heat cools twice as fast once nobody can see you.'},
 {id:'mossbed',n:'MOSS BED',deco:1,need:[['moss',4],['fluff',3],['wool',2]],d:'For the yard: the comfiest spot in town. Into the toy box.'},
 {id:'hammock',n:'QUILT HAMMOCK',deco:1,need:[['quilt',2],['rope',2],['flannel',1]],d:'For the yard: a hammock between two posts. Into the toy box.'},
 {id:'compass',n:'LUCKY COMPASS',perm:1,need:[['compass',1],['string',2]],d:'For good: every wild place, named on your town map, found or not.'},
 {id:'satchel',n:'SIDECAR SATCHEL',perm:1,need:[['plank',1],['nails',3],['tarp',1],['flannel',1]],d:'For good: carry one more.'}];
DECOR.push({id:'mossbed',n:'MOSS BED',lock:'craft'},{id:'hammock',n:'QUILT HAMMOCK',lock:'craft'});
const crS=()=>SV.craft||(SV.craft={next:{},own:{}});
const crOn=id=>!!(SV.craftOn&&SV.craftOn[id]);
function crState(R){const S=crS();if(R.trip)return S.next[R.id]?'packed':'';if(R.deco)return SV.deco.owned[R.id]?'own':'';return S.own[R.id]?'own':''}
function crCan(R){return R.need.every(([it,n])=>stashN(it)>=n)}
function crMake(R){if(crState(R))return R.trip?'PACKED':'OWN';if(!crCan(R))return'NEED';for(const[it,n]of R.need)SV.stash[it]-=n;const S=crS();
 if(R.trip)S.next[R.id]=1;else if(R.deco)SV.deco.owned[R.id]=1;else S.own[R.id]=1;svSave();return'OK'}
/* the den screen gets two tabs: ROOMS and WORKSHOP */
let denTab=0,crSel=0;
(()=>{const du=denUpdate;denUpdate=function(){if(pressed('left')||pressed('right')){denTab=1-denTab;snd(520,.04);return}if(!denTab)return du();
 crSel=nav(crSel,RECIPES.length);if(pressed('b')||pressed('start')){state='home';return}
 if(pressed('a')){const R=RECIPES[crSel],res=crMake(R);if(res==='OK'){denMsg='MADE: '+R.n+(R.trip?'. PACKED FOR NEXT TRIP.':R.deco?'. IT IS IN THE TOY BOX.':'. YOURS FOR GOOD.');denMsgT=3;snd(660,.08,0,'triangle');setTimeout(()=>snd(990,.14,0,'triangle'),90)}
  else{denMsg=res==='NEED'?'NOT ENOUGH: '+R.need.filter(([it,n])=>stashN(it)<n).map(([it,n])=>ITEMS[it].n).join(', '):res==='PACKED'?'ALREADY PACKED FOR NEXT TRIP.':'YOU HAVE ONE.';denMsgT=2.4;snd(200,.1,0,'square',.03)}}
 if(denMsgT>0)denMsgT-=1/60}})();
function denTabs(){['ROOMS','WORKSHOP'].forEach((t,i)=>{const x=PX+150+i*72,on=i===denTab;hitbox(x,12,70,16,false,()=>{denTab=i});r(on?'#ffd94d':'#1a2230',x,12,70,16);ctext(t,15,1,on?'#120a18':'#c8d0e0',null,x+35)})}
(()=>{const hd=hudDen;hudDen=function(){if(!denTab){hd();denTabs();return}shell('THE DEN','');denTabs();
 text('MAKE THINGS FROM WHAT YOU BRING HOME.',PX+12,36,1,'#c8c8d8',null);const rh=Math.min(22,Math.floor((VH-118)/RECIPES.length));
 RECIPES.forEach((R,i)=>{const y=48+i*rh,on=i===crSel,st=crState(R),can=crCan(R);hitbox(PX+8,y,284,rh-1,on,()=>{crSel=i});
  r(on?'#ffd94d':'#0c0814',PX+7,y-1,286,rh+1);r(on?'#2a3242':'#1a2230',PX+8,y,284,rh-1);r(R.trip?'#58c8f8':R.deco?'#a8f080':'#ffd94d',PX+8,y,3,rh-1);
  text(R.n,PX+15,y+2,1,st?'#a8f080':'#ffffff',null);rtext(st==='packed'?'PACKED':st==='own'?'MADE':R.trip?'NEXT TRIP':'FOR GOOD',PX+286,y+2,1,st?'#a8f080':'#8d94a8',null);
  const lab=sh=>R.need.map(([it,n])=>n+' '+(sh?ITEMS[it].n.split(' ').pop():ITEMS[it].n)),full=lab(0),L=full.reduce((a,s)=>a+hudW(s)+14,0)>270?lab(1):full;
  let x=PX+15;R.need.forEach(([it,n],j)=>{const h=stashN(it),s=L[j];r(ITEMS[it].c,x,y+12,5,5);text(s,x+7,y+11,1,st?'#5a6274':h>=n?'#c8e8a0':'#ff8a7a',null);x+=hudW(s)+14})});
 const R=RECIPES[crSel];text(R.d,PX+12,VH-58,1,'#e8e0c8',null);if(denMsgT>0)ctext(denMsg,VH-44,1,'#a8f080',null);denBack();
 text(touchSeen?'TAP A RECIPE, TAP AGAIN TO MAKE IT':'',PX+12,VH-30,1,'#8d94a8',null);if(!touchSeen)ctext(keyName('a')+': MAKE · LEFT/RIGHT: ROOMS · '+keyName('b')+': BACK',VH-30,1,'#8d94a8',null)}})();
function hudW(s){hx.font=FONT(FSZ[1]);return hx.measureText(s).width}
/* the gate: what is packed */
(()=>{const hd=hudDeploy;hudDeploy=function(){hd();const P=RECIPES.filter(R=>R.trip&&crS().next[R.id]);if(P.length)text('PACKED: '+P.map(R=>R.n).join(', '),PX+14,VH-134,1,'#58c8f8',null)}})();
/* a trip starts: what was packed comes along, and is used up */
(()=>{const rs=raidStart;raidStart=function(){const S=crS();SV.craftOn=Object.assign({},S.next);S.next={};const r0=rs.apply(this,arguments);if(RUN){RUN.snackUsed=RUN.decoyUsed=RUN.lureUsed=0;RUN.decoy=null}
 const P=RECIPES.filter(R=>SV.craftOn[R.id]);if(P.length)setTimeout(()=>say('PACKED: '+P.map(R=>R.n).join(', '),3,'#58c8f8'),1400);return r0}})();
(()=>{const he=homeEnter;homeEnter=function(){SV.craftOn=null;return he.apply(this,arguments)}})();
/* what they do */
(()=>{const cs=catStats;catStats=function(){const s=cs();if(SV.craft&&SV.craft.own&&SV.craft.own.satchel)s.pack+=1;return s}})();
function craftTick(dt){if(!RUN||coop()||C.down)return;const mx=catStats().hp;
 if(crOn('cape'))C.wet=0;
 if(crOn('snack')&&!RUN.snackUsed&&C.hp<mx*.35){RUN.snackUsed=1;C.hp=Math.min(mx,C.hp+30);say('YOU EAT THE SNACK PACK. +30.',2.4,'#a8f080');snd(523,.08,0,'triangle');ftxt(C.x,C.y,'+30','#a8f080')}
 if(crOn('decoy')&&!RUN.decoyUsed&&C.hp<mx*.3){const F=RUN.foes.filter(e=>!e.dead&&e.al&&(e.mad>0||e.hunt)&&Math.hypot(e.x-C.x,e.y-C.y)<160);
  if(F.length){RUN.decoyUsed=1;RUN.decoy={x:C.x,y:C.y,t:7};for(const e of F){e.al=false;e.aw=0;e.mad=0;e.hunt=0;e.stun=Math.max(e.stun||0,3)}say('THE DECOY! THEY GO FOR THE CARDBOARD CAT. RUN.',3,'#c8a070');snd(300,.12,180,'square',.04)}}
 if(RUN.decoy){RUN.decoy.t-=dt;if(RUN.decoy.t<=0)RUN.decoy=null}}
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);craftTick(dt)}})();
(()=>{const su=stormUpdate;stormUpdate=function(dt){su(dt);if(RUN&&!coop()&&crOn('cape'))C.wet=0}})();
(()=>{const hu=heatUpdate;heatUpdate=function(dt){hu(dt);if(crOn('kazoo')&&RUN&&RUN.heat>0&&(RUN.heatUnseen||0)>0)RUN.heatUnseen+=dt}})();
(()=>{const ca=caught;caught=function(){if(!C.down&&!coop()&&crOn('lure')&&RUN&&!RUN.lureUsed){RUN.lureUsed=1;RUN.heat=Math.min(RUN.heat||0,1.2);C.inv=2.5;C.daze=0;
  say('THE FOIL LURE! THEY CHASE THE SHINE. YOU SLIP AWAY.',3.2,'#e0e4ec');snd(1200,.1,600,'triangle',.04);RUN.lureAt={x:C.x,y:C.y,t:3};return}return ca.apply(this,arguments)}})();
(()=>{const dl=drawLoot;drawLoot=function(){dl();if(!RUN)return;const D=RUN.decoy;if(D&&seen(D.x,D.y)){shadow(D.x,D.y,7);prop(MESH.decoy,D.x,0,D.y,Math.sin(time*2)*.1)}
 const L=RUN.lureAt;if(L){L.t-=1/60;if(L.t<=0)RUN.lureAt=null;else for(let k=0;k<4;k++)sprite(L.x+Math.cos(time*8+k*1.6)*8,6+Math.sin(time*5+k)*3,L.y+Math.sin(time*8+k*1.6)*8,3,hex('#f0f4ff'),.9,true)}}})();
/* the compass: every wild place named on the map */
(()=>{const hm=hudMap;hudMap=function(){hm();if(!(SV.craft&&SV.craft.own&&SV.craft.own.compass)||!CITY.wilds)return;const M=CITY,top=22,AH=VH-top-20,LW=Math.min(190,VW*.36),AW=VW-LW-28,k0=Math.min(AH/M.h,AW/M.w),k=mapZ?k0*4:k0;
 const ox=10+(mapZ?AW/2-mapC[0]*k:(AW-M.w*k)/2),oy=top+(mapZ?AH/2-mapC[1]*k:(AH-M.h*k)/2);hx.save();hx.beginPath();hx.rect(10,top,AW,AH);hx.clip();
 for(const P of M.wilds){if(wildHave(P.id))continue;const W=WILDS.find(w=>w.id===P.id),x=ox+P.x*k,y=oy+P.y*k;gDiamond(x,y,'#8d94a8',mapZ?5:3.6);if(mapZ)text(W.n+' (NOT YET)',x,y+7,1,'#c8c8d8','#0c0814','center')}hx.restore()}})();
/* the finds book says what a thing makes */
(()=>{const fw=fWhere;fWhere=function(id){const s=fw(id),R=RECIPES.filter(R=>R.need.some(n=>n[0]===id)).map(R=>R.n);return R.length?s+'. MAKES: '+R.join(', '):s}})();
/* what they look like */
function buildCraft(){let b=new MB();b.box(0,5,0,10,10,8,'#c8a070','#e0bc88');b.box(0,12,2,8,6,6,'#c8a070','#e0bc88');for(const u of[-2.4,2.4])b.box(u,16,2,2,3,1,'#b08858');b.box(0,12,5.1,5,2,.3,'#3a2a1a');b.box(-6,4,-4,1,8,1,'#c8a070');MESH.decoy=b.done();
 b=new MB();b.cyl(0,0,0,14,13,3,12,'#4a8a3a','#68b048');b.sph(0,3,0,11,2,11,10,3,'#5aa848','#78c058');b.sph(-5,4.6,3,3,1.2,2,6,3,'#f8f8ff');DM.mossbed=b.done();
 b=new MB();for(const u of[-20,20])b.box(u,10,0,2,20,2,'#6a4a30');b.box(0,7,0,32,1.2,9,'#e8a040','#f8c060');for(let i=0;i<4;i++)b.box(-12+i*8,7.8,0,6,.4,8,['#c84a4a','#58a8f8','#68c050','#f8e070'][i]);b.box(0,16,0,40,.4,.4,'#e8e0d0');DM.hammock=b.done()}
