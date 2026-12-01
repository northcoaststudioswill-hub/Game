/* =====================================================================
   OUTDOOR CAT — TOGETHER, THE SAME GAME
   Playing together is the whole game for every player, not a cut-down one:
     THE SAME RULES  every cat gets the car warning, the knock-down
          instead of straight to the vet, cars backing out of driveways,
          getting unstuck, its crafted gear, what the wild places do for
          it, and a soft catch (the vet) when the heat is low.
     THE SAME SCREEN  every player's view has the solo extras: the car
          warning, the arrow home (to your own porch), what is new in your
          pack, sniffing, the lost-and-found notes, the camera.
     THE SAME MOMENTS  the cutscenes play together, and the tips come up.
   LIVING TOGETHER  The second player lives at Will & Erin's too, unless
          they pick another house: two cats, one home, one gate.
   PLAY AS LOUIE  In the lobby, IS A can be LOUIE: one player is the dog.
          He looks like Louie, barks instead of hissing and yowling, and
          dogs do not climb trees or jump up on things. On a day Louie
          would get out, he is out with you instead.
   ===================================================================== */
'use strict';
HUDX.push(hudWarn,hudHomeArrow,hudPackKinds,hudLF,hudSmell,hudCam);
const isLouie=c=>!!(c&&c.look&&c.look.louie);
/* ---------------- the lobby: IS A (girl cat, boy cat, Louie); a new player lives with you ---------------- */
(()=>{const lj=lobbyJoin;lobbyJoin=function(dev){const n=LOBBY.length;lj.apply(this,arguments);const s=LOBBY.find(q=>q.dev===dev);
 if(s&&LOBBY.length>n&&s.seat>0&&!((SV.party||[])[s.seat]))s.house='HOME';
 if(s&&s.look.louie&&LOBBY.some(q=>q!==s&&q.look.louie))s.look.louie=false}})();
(()=>{const lu=lobbyUpdate;lobbyUpdate=function(){
 /* IS A, taken over: left and right step GIRL CAT, BOY CAT, LOUIE (only one Louie) */
 for(const s of LOBBY){const d=s.dev,P=b=>d.pr[b];if(s.ready||s.justJoined||s.row!==3)continue;const lr=(P('right')?1:0)-(P('left')?1:0)||(P('a')?1:0);if(!lr)continue;
  const kinds=['girl','boy'].concat(LOBBY.some(q=>q!==s&&q.look.louie)?[]:['louie']),cur=s.look.louie?'louie':s.look.girl?'girl':'boy',i=kinds.indexOf(cur),nx=kinds[(i+lr+kinds.length)%kinds.length];
  if(nx==='louie'){s.look.prevName=s.look.name;s.look.louie=true;s.look.name='LOUIE';s.house='HOME'}else{if(s.look.louie){s.look.louie=false;s.look.name=s.look.prevName||CATNAMES[s.seat]}s.look.girl=nx==='girl'}
  snd(520,.04);d.pr.right=d.pr.left=d.pr.a=false}
 /* Louie's name and home do not change */
 for(const s of LOBBY)if(s.look.louie&&!s.ready&&(s.row===0||s.row===1||s.row===2||s.row===4)){const d=s.dev;d.pr.right=d.pr.left=false;if(s.row!==5)d.pr.a=false}
 lu.apply(this,arguments);for(const s of LOBBY)if(s.look.louie){s.look.name='LOUIE';s.house='HOME'}}})();
(()=>{const hl=hudLobby;hudLobby=function(){hl.apply(this,arguments);const R0=lobbyRects();
 for(const s of LOBBY){if(!s.look.louie)continue;const[x,y,w,h]=R0[s.seat],top=y+h*.46,rh=Math.min(15,(y+h-top-4)/6);
  for(const i of[1,2,3]){const yy=top+i*rh,on=i===s.row&&!s.ready;r(on?'rgba(255,217,77,.18)':'rgba(10,14,22,.95)',x+3,yy,w-6,rh-1);text(LROWS[i],x+6,yy+(rh-9)/2,1,on?'#ffd94d':'#8d94a8',null);
   rtext(i===3?(on?'< LOUIE (THE DOG) >':'LOUIE (THE DOG)'):'SHIBA',x+w-6,yy+(rh-9)/2,1,i===3?'#f0a050':'#c8c0b0',null)}
  if(!s.ready){r('rgba(10,14,22,.85)',x+3,y+14,w-6,14);ctext('WOOF',y+16,1,'#f0a050',null,x+w/2)}}
 /* the rows read GIRL CAT / BOY CAT now */
 for(const s of LOBBY){if(s.look.louie)continue;const[x,y,w,h]=R0[s.seat],top=y+h*.46,rh=Math.min(15,(y+h-top-4)/6),yy=top+3*rh,on=3===s.row&&!s.ready;
  r(on?'rgba(255,217,77,.18)':'rgba(10,14,22,.95)',x+3,yy,w-6,rh-1);text(LROWS[3],x+6,yy+(rh-9)/2,1,on?'#ffd94d':'#8d94a8',null);const v=(s.look.girl?'GIRL':'BOY')+' CAT';rtext(on?'< '+v+' >':v,x+w-6,yy+(rh-9)/2,1,'#ffffff',null)}}})();
/* two cats from one house do not start in one spot */
(()=>{const ps=partyStart;partyStart=function(seats){ps.apply(this,arguments);const seen={};for(const p of PARTY){const k=p.house;seen[k]=(seen[k]||0)+1;if(seen[k]>1){useP(p);C.x+=(seen[k]-1)*16;C.homeX=C.homeX;useP(PARTY[0])}}}})();
/* ---------------- Louie ---------------- */
(()=>{const dc=drawCat;drawCat=function(run){if(!isLouie(C))return dc.apply(this,arguments);
 const yaw=Math.atan2(C.ax,C.ay),J=jumpArc(C);let px=C.x,pz=C.y;const o={happy:!run||C.cheer>0,hurt:C.hurt>0?1-C.hurt/.25:-1,down:C.down,atk:C.swing>0?1-C.swing/C.swingD:-1,dash:C.dashT>0,talk:C.hissA>0,
  add:C.hurt>0?.6:(C.inv>0&&C.dashT<=0&&!C.down?.12+.1*Math.sin(time*26):0)};if(J){px=J.x;pz=J.y;o.y=J.z}
 shadow(px,pz,7);if(run&&RUN&&C.sneak&&hideSpot(RUN.M,C.x,C.y))o.c=[.6,.8,.6];drawBeast(CAST.LOUIE,'louie'+(C.seat||''),px,pz,yaw,o);if(run)drawMouth()}})();
/* a bark, not a hiss or a yowl */
function bark(big){const n=big?3:1;for(let k=0;k<n;k++)setTimeout(()=>snd(big?240:300,.09,big?150:190,'square',.06),k*180);ftxt(C.x,C.y-6,big?'WOOF WOOF WOOF':'WOOF!','#f0a050')}
(()=>{const h=hiss;hiss=function(){const cd=C.hissCd;const r0=h.apply(this,arguments);if(isLouie(C)&&C.hissCd>(cd||0))bark(false);return r0}})();
(()=>{const y=yowl;yowl=function(){const r0=y.apply(this,arguments);if(isLouie(C))bark(true);return r0}})();
/* dogs do not climb trees, or hop up on fences and cars */
(()=>{const cu=climbUp;climbUp=function(t){if(isLouie(C)){if(!(C.noClimbT>time)){C.noClimbT=time+1.5;ftxt(C.x,C.y-6,'DOGS CAN\'T CLIMB','#f0a050')}pounce();return}return cu.apply(this,arguments)}})();
(()=>{const ju=jumpUp;jumpUp=function(p){if(isLouie(C)){pounce();return}return ju.apply(this,arguments)}})();
/* the day Louie would get out: he is out with you */
(()=>{const ls=louStart;louStart=function(){if(state==='lobby'&&LOBBY.some(s=>s.look&&s.look.louie)){RUN.lou=null;return}return ls.apply(this,arguments)}})();
/* a cutscene together: one picture across the whole screen, not one in each player's view */
(()=>{const ps=partyScene;partyScene=function(dt){if(typeof CINE!=='undefined'&&CINE){RN.view=null;sceneRaid(dt);return}return ps.apply(this,arguments)}})();
