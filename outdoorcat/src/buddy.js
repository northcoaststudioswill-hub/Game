/* =====================================================================
   OUTDOOR CAT — BETTER TOGETHER (Play Together, round two)
   Two blind bots on one keyboard showed where a couch session sagged:
   a player who was done (home, the vet, out cold) sat looking at a dark
   screen for up to two minutes while the other played on, a downed cat
   could only lie there, and nobody could find the team job without
   reading the minimap. So:
     BACK OUT AGAIN  A cat that is done can go back out while a friend is
          still out: from your porch after you bank (a few seconds), or
          once you have come round from the vet, the shelter or a nap in
          your yard (a little longer). What you lost stays lost. Not after
          dark: then you wait at home like everyone else.
     WATCHING  While you wait, your half of the screen follows your friend.
     DOWN, NOT OUT  A downed cat can crawl (slowly) and press A to call
          for help: the friend's pointer turns red and shows how far.
     THE WAY TO EACH OTHER  The friend's pointer says how far they are.
     THE TEAM JOB  A gold pointer on each screen to the job (or where the
          job goes next) when it is off screen.
     ONE BANNER  The messages for everyone sit below the two HUDs, not
          across them.
   ===================================================================== */
'use strict';
const BACKW={home:4,ko:10,vet:16,caught:16};
const canBack=p=>p.out&&BACKW[p.out]!==undefined&&RUN.t<RAID.night&&PARTY.some(q=>q!==p&&!q.out);
/* a finished cat comes back out at its own porch */
function partyBack(p){const was=CUR;useP(p);const x=C.homeX,y=C.homeY+(C.house==='HOME'?2:0);catReset(x,y);C.space='city';C.taken=[];C.eject=null;
 if(p.out!=='home')C.hp=Math.round(catStats().hp*.6);C.inv=2;
 RUN.pack=[];RUN.search=null;RUN.ext=null;RUN.extT=0;RUN.leftHome=false;RUN.warn=null;
 p.lostSum=(p.lostSum||0)+(p.lost||0);p.lost=0;p.backs=(p.backs||0)+1;p.out=null;p.by=null;p.downT=0;p.rev=0;p.backT=0;p.cam.init=false;CAM.init=false;
 RUN.rings.push({x:C.x,y:C.y,r:34,t:.6,c:p.c.col});say(p.look.name+' IS BACK OUT',2.5,p.c.col);snd(523,.08,784,'triangle',.04);useP(was)}
/* banking twice adds up; losing twice adds up */
(()=>{const ph=partyHome;partyHome=function(){const p=CUR,v0=p.val||0,n0=p.n||0;const r=ph.apply(this,arguments);p.val+=v0;p.n+=n0;return r}})();
(()=>{const pe=partyEnd;partyEnd=function(){if(state!=='pend')for(const p of PARTY){p.lost=(p.lost||0)+(p.lostSum||0);p.lostSum=0}return pe.apply(this,arguments)}})();
(()=>{const pu=partyUpdate;partyUpdate=function(dt){for(const p of PARTY)p.in=readDev(p.dev);
 /* down, not out: crawl, and call */
 for(const p of PARTY){const c=p.c;if(p.out||!c.down){p.callT=0;continue}const I=p.in||{};const m=Math.hypot(I.mx||0,I.my||0);
  if(m>.2){const sp=spOf(p);spaceUse(sp);c.x+=I.mx/Math.max(1,m)*13*dt;c.y+=I.my/Math.max(1,m)*13*dt;mapCollide(RUN.M,c,4);c.ax=I.mx;c.ay=I.my;spaceUse('city')}
  p.callT=Math.max(0,(p.callT||0)-dt);
  if(I.pa&&p.callT<=0){p.callT=2.5;p.called=time;RUN.rings.push({x:c.x,y:c.y,r:60,t:.6,c:p.c.col});snd(780,.18,520,'triangle',.05);setTimeout(()=>snd(700,.2,460,'triangle',.04),200);
   const was=CUR;useP(p);ftxt(c.x,c.y-8,'MRRROW! HELP!',p.c.col);useP(was)}}
 /* done for now: count down to going back out */
 for(const p of PARTY){if(!p.out){p.backT=0;continue}p.backT=(p.backT||0)+dt;if(canBack(p)&&p.backT>=BACKW[p.out]&&p.in&&p.in.pa)partyBack(p)}
 return pu.apply(this,arguments)}})();
/* watching: a waiting player's half follows a friend who is still out */
function watched(p){return PARTY.find(q=>q!==p&&!q.out&&!q.c.down)||PARTY.find(q=>q!==p&&!q.out)}
(()=>{const ps=partyScene;partyScene=function(dt){const keep=[];for(const p of PARTY){if(!p.out)continue;const q=watched(p);if(!q)continue;keep.push([p,p.c.x,p.c.y,p.c.space]);p.c.x=q.c.x;p.c.y=q.c.y;p.c.space=q.c.space;p.c.ax=q.c.ax;p.c.ay=q.c.ay}
 const r=ps.apply(this,arguments);for(const[p,x,y,sp]of keep){if(p.out){p.c.x=x;p.c.y=y;p.c.space=sp}}return r}})();
/* what a waiting player's half says */
function partyOutHud(p){const T={home:['HOME SAFE','#a8f080'],ko:['OUT COLD','#ff8a7a'],vet:['AT THE VET','#ff6a5a'],caught:['AT THE SHELTER','#ff8a7a'],quit:['WENT HOME','#c8c8d0']}[p.out];const q=watched(p);
 r('rgba(8,12,20,.78)',0,VH*.62,VW,58);ctext(T[0],VH*.62+6,2,T[1],'#120a18');
 const sub=p.out==='home'?(p.n?p.n+' THING'+(p.n>1?'S':'')+' BANKED':'CAME HOME EMPTY'):'';
 let line;if(canBack(p)){const w=BACKW[p.out]-(p.backT||0);line=w>0?'BACK OUT IN '+Math.ceil(w):null}else line=q?(RUN.t>=RAID.night?'TOO DARK TO GO BACK OUT':'WAITING FOR THE OTHERS'):'WAITING FOR THE OTHERS';
 if(sub)ctext(sub,VH*.62+24,1,'#e0e0e8','#120a18');
 if(line)ctext(line,VH*.62+(sub?36:28),1,'#c8d0e0','#120a18');
 else{hx.globalAlpha=.65+.35*Math.sin(time*5);ctext(bn('a')+'  BACK OUT',VH*.62+(sub?36:28),1,'#ffd94d','#120a18');hx.globalAlpha=1}
 if(q){const s='WATCHING '+q.look.name;r('rgba(8,12,20,.7)',VW/2-tw(s,1)/2-6,VH-30,tw(s,1)+12,13);ctext(s,VH-28,1,q.c.col,null)}}
/* the down screen: crawl, call */
function partyDownHud(p){r('rgba(40,8,8,.35)',0,0,VW,VH);ctext('DOWN!',VH/2-40,3,'#ff6a5a','#120a18');ctext('A FRIEND CAN HELP YOU UP',VH/2-14,1,'#ffffff','#120a18');
 bar(VW/2-60,VH/2,120,7,p.rev/2.2,p.c.col);bar(VW/2-60,VH/2+12,120,4,1-p.downT/45,'#ff8a7a');
 const can=!(p.callT>0);hx.globalAlpha=can?.7+.3*Math.sin(time*5):.45;ctext('MOVE: CRAWL   ·   '+bn('a')+': CALL FOR HELP',VH/2+24,1,can?'#ffd94d':'#c8d0e0','#120a18');hx.globalAlpha=1}
/* the friend's pointer: how far, and red when they need you */
function partyTags(me){let ty=VH-30;for(const p of PARTY){if(p===me||p.out)continue;if(spOf(p)!==spOf(me)){const n=spOf(p)==='city'?'OUTSIDE':(ROOMS[spOf(p)]||{}).n||'INSIDE';rtext(p.look.name+': '+n,VW-6,ty,1,p.c.col,'#120a18');ty-=10;continue}
  const c=p.c,q=project(c.x,22,c.y),help=c.down,flash=help&&(Math.sin(time*8)>0||time-(p.called||-9)<1),col=flash?'#ff6a5a':c.col,dm=Math.round(Math.hypot(c.x-me.c.x,c.y-me.c.y)/MU);
  if(q&&q.x>10&&q.x<VW-10&&q.y>10&&q.y<VH-10){ctext(p.look.name+(help?' - HELP!':''),q.y-6,1,col,'#120a18',q.x)}
  else{const a=Math.atan2(c.y-me.c.y,c.x-me.c.x),ax=VW/2+Math.cos(a)*VW*.4,ay=clamp(VH/2+Math.sin(a)*VH*.36,40,VH-40),sz=help?1.4:1;hx.save();hx.translate(ax,ay);hx.rotate(a);hx.scale(sz,sz);hx.fillStyle=col;hx.strokeStyle='#120a18';hx.lineWidth=2;hx.beginPath();hx.moveTo(8,0);hx.lineTo(-5,-5);hx.lineTo(-5,5);hx.closePath();hx.stroke();hx.fill();hx.restore();
   /* the name above the arrow: the way home writes under its own */
   ctext(p.look.name+(help?' HELP! ':' ')+dm+'m',ay-17,1,col,'#120a18',clamp(ax,40,VW-40))}}}
/* the team job: where it is, when you cannot see it */
function teamTarget(me){const T=RUN.team;if(!T||T.done)return null;const J=T.J.id;
 if(J==='haul')return{x:T.sack.x,y:T.sack.y,n:'THE SACK'};if(J==='rat')return T.rat&&!T.rat.dead?{x:T.rat.x,y:T.rat.y,n:'THE BIG RAT'}:null;
 const carry=PARTY.find(p=>!p.out&&(p===CUR?RUN.pack:p.s.pack).includes('q_bunny'));if(carry)return carry===me?{x:T.to[0],y:T.to[1],n:"MAMA'S"}:null;
 const b=RUN.drops.find(d=>d.it==='q_bunny');return b?{x:b.x,y:b.y,n:'THE BUNNY'}:null}
function hudTeamArrow(me){if(!RUN||RUN.inside||spOf(me)!=='city'||me.c.down||me.out)return;const t=teamTarget(me);if(!t)return;const d=Math.hypot(t.x-me.c.x,t.y-me.c.y);if(d<40)return;
 let p=null;try{p=project(t.x,6,t.y)}catch(e){}if(p&&p.x>20&&p.x<VW-20&&p.y>20&&p.y<VH-20)return;
 const a=Math.atan2(t.y-me.c.y,t.x-me.c.x),ax=VW/2+Math.cos(a)*VW*.3,ay=clamp(VH/2+Math.sin(a)*VH*.28,60,VH-50);
 hx.save();hx.translate(ax,ay);hx.rotate(a);hx.fillStyle='#ffd94d';hx.strokeStyle='#120a18';hx.lineWidth=2;hx.beginPath();hx.moveTo(9,0);hx.lineTo(-5,-6);hx.lineTo(-2,0);hx.lineTo(-5,6);hx.closePath();hx.stroke();hx.fill();hx.restore();
 ctext(t.n+' '+Math.round(d/MU)+'m',ay+9,1,'#ffd94d','#120a18',clamp(ax,50,VW-50))}
