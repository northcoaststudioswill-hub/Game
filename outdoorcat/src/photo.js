/* =====================================================================
   OUTDOOR CAT — THE COLLAR CAM AND THE SCRAPBOOK
   Lil Bottie lends you a collar cam the next time you talk to him ("the
   feed needs a cat's-eye view").
   SELECT (Q, the pad's Back, the CAM button on a phone) looks through it:
   the view swings out to where you are facing, and the viewfinder names
   what is in the frame and whether it is NEW. A snaps. Twelve shots a
   trip. B or SELECT puts it away. A flash at night startles animals.
   What counts: every kind of animal (for Scout's field guide), every
   neighbor, the street's vehicles, and MOMENTS: lightning over the street,
   the raccoon crew on a job, recess, the pool party, a car going over the
   underpass, a branch on a car, a cat on the lazy river, Old Thornback
   awake, the Dumpster King, a wreck, a sunset.
   Every new one goes in the SCRAPBOOK with the real picture (a little
   copy of the screen) and the trip it was taken on: SELECT on the pause
   screen or in the yard opens it. Eight animals and Scout puts your
   photos in his guide (a scrapbook stand for the yard); three moments and
   Bottie's feed makes you a little famous.
   ===================================================================== */
'use strict';
const FILM=12;
DECOR.push({id:'album',n:"SCOUT'S SCRAPBOOK STAND",lock:'nb_SCOUT'});
/* the moments, in the order they win the frame */
const MOMENTS=[
 ['lightning','LIGHTNING OVER THE STREET',()=>RUN.today==='storm'&&RUN.flash>.25],
 ['heist','THE CREW ON THE JOB',()=>{const J=RUN.heist;return J&&(J.ph==='work'||J.ph==='go')&&J.crew.some(c=>inFrame(c.x,c.y))}],
 ['recess','RECESS',()=>RUN.recess&&!RUN.recess.end&&RUN.recess.kids.filter(k=>!k.gone&&inFrame(k.x,k.y)).length>=3],
 ['pool','THE POOL PARTY',()=>{const W=RUN.today==='pool'&&wwSite(RUN.M);return W&&inFrame(W.x,W.y)}],
 ['deck','A CAR UNDER THE OVERPASS',()=>RUN.vehs.some(v=>deckZ(v)<-4&&(RUN.M.overpass||[]).some(o=>Math.hypot((v.rx??v.x)-o.x,(v.ry??v.y)-o.y)<o.span)&&inFrame(v.rx??v.x,v.ry??v.y))],
 ['branch','A BRANCH ON A CAR',()=>(RUN.branches||[]).some(b=>b.t<=0&&b.car&&inFrame(b.x,b.y))],
 ['ride','THE LAZY RIVER',()=>{const W=wwSite(RUN.M);return W&&wwStage()>=2&&!RUN.wwDrained&&inFrame(W.x,W.y)}],
 ['thornback','OLD THORNBACK, AWAKE',()=>{const n=RUN.npcs&&RUN.npcs.find(n=>n.id==='THORNBACK');return n&&inFrame(n.x,n.y)&&(n.hd||0)>.6}],
 ['king','THE DUMPSTER KING',()=>RUN.foes.some(e=>e.kind==='king'&&!e.dead&&inFrame(e.x,e.y))],
 ['wreck','A WRECK',()=>RUN.vehs.some(v=>v.wreck&&inFrame(v.x,v.y))],
 ['sunset','SUNSET ON THE STREET',()=>RUN.t>=RAID.dusk+20&&RUN.t<RAID.night-30&&!RUN.inside&&!RAINY[RUN.today]]];
/* in the frame: ahead of the cat, not too far, nothing in the way */
function inFrame(x,y){const dx=x-C.x,dy=y-C.y,d=Math.hypot(dx,dy);if(d<4||d>200)return false;const a=Math.atan2(dy,dx)-Math.atan2(C.ay,C.ax);if(Math.abs(wrapA(a))>.62)return false;return mapLOS(RUN.M,C.x,C.y,x,y)}
/* everything a photo could be of, best first */
function photoSubjects(){const L=[];for(const[id,n,f]of MOMENTS){let ok=false;try{ok=!!f()}catch(e){}if(ok)L.push({k:'m:'+id,n,m:1})}
 for(const e of RUN.foes){if(e.dead||!inFrame(e.x,e.y))continue;L.push({k:'s:'+(e.kind==='bigrat'?'rat':e.kind),n:FOES[e.kind].n,s:1,e})}
 for(const n of RUN.npcs||[]){if(n.hidden||!inFrame(n.x,n.y))continue;L.push({k:'p:'+n.id,n:n.B.n})}
 for(const p of RUN.peds||[]){if(p.gone||!inFrame(p.x,p.y))continue;const t=p.staff?null:p.type==='mail'?'THE MAIL CARRIER':p.type==='catcher'?'AN ANIMAL CONTROL OFFICER':p.type==='cop'?'A POLICE OFFICER':p.type==='dogwalker'?'A DOG ON A LEASH':null;if(t)L.push({k:'p:'+p.type,n:t})}
 for(const v of RUN.vehs||[]){if(v.wreck||!inFrame(v.x,v.y)||v.kind==='car')continue;L.push({k:'v:'+v.kind,n:VNAME[v.kind]||v.kind.toUpperCase()})}
 const A=SV.album||{};return L.map(s=>Object.assign(s,{nw:!A[s.k]}))}
function bestSubject(L){return L.find(s=>s.nw)||L[0]||null}
/* the viewfinder: a frame on the HUD, a swing of the view, A to snap */
function photoTick(dt){if(!SV.cam||state!=='raid')return;
 if(IN.psel){C.camOn=!C.camOn;snd(C.camOn?880:440,.05,0,'square',.03);if(C.camOn&&!SV.camTold){SV.camTold=1;say('LOOKING THROUGH THE COLLAR CAM. '+bn('a')+' SNAPS. '+bn('b')+' PUTS IT AWAY.',3,'#40a0ff')}IN.psel=false}
 if(!C.camOn)return;if(C.down){C.camOn=false;return}
 if(IN.pb){C.camOn=false;IN.pb=false;IN.b=false;return}IN.b=false;
 if(IN.pa){IN.pa=false;IN.a=false;photoSnap()}IN.a=false}
function photoSnap(){RUN.film=RUN.film===undefined?FILM:RUN.film;if(RUN.film<=0){ftxt(C.x,C.y-8,'OUT OF FILM','#ff8a7a');snd(200,.1,0,'square',.03);return}RUN.film--;
 noise(.04,.2,3000);setTimeout(()=>snd(1400,.03,0,'square',.03),40);RUN.camFlash=1;
 const L=photoSubjects(),s=bestSubject(L);
 /* the flash, at night: whatever was close in the frame jumps */
 if(darkness()>.4)for(const e of RUN.foes){if(!e.dead&&!FOES[e.kind].boss&&inFrame(e.x,e.y)&&Math.hypot(e.x-C.x,e.y-C.y)<90){if(FLY[e.kind]){e.st='fly';e.t=R(6,9)}else{e.flee=1.5;e.al=false}}}
 if(!s){ftxt(C.x,C.y-8,'A NICE PHOTO OF NOTHING','#c8c8d8');return}
 if(!s.nw){ftxt(C.x,C.y-8,s.n+' (ALREADY IN THE BOOK)','#c8c8d8');return}
 const A=SV.album||(SV.album={});A[s.k]={n:s.n,trip:SV.stats.trips||0,day:RUN.today,t:Math.round(RUN.t)};PHOTOQ=s.k;
 const xp=s.m?25:10;addXP(xp);ftxt(C.x,C.y-10,'NEW FOR THE SCRAPBOOK: '+s.n,'#40a0ff');snd(784,.08,0,'triangle',.04);setTimeout(()=>snd(1046,.12,0,'triangle',.04),90);
 photoMilestones();svSave()}
function photoMilestones(){const A=SV.album||{},sp=Object.keys(A).filter(k=>k[0]==='s').length,mo=Object.keys(A).filter(k=>k[0]==='m').length;
 if(sp>=8&&!SV.photoScout){SV.photoScout=1;SV.deco.owned.album=1;nbRel('SCOUT',1,true);say("SCOUT: EIGHT SPECIES! YOUR PHOTOS GO IN THE FIELD GUIDE. (A SCRAPBOOK STAND FOR YOUR YARD)",4.5,'#a8f080')}
 if(mo>=3&&!SV.photoFeed){SV.photoFeed=1;repAdd(5);nbRel('BOTTIE',1,true);say('BOTTIE: bzzt. THE FEED LOVES YOUR PHOTOS. YOU ARE A LITTLE BIT FAMOUS NOW.',4.5,'#40a0ff')}}
/* the picture itself: a little copy of the screen, taken right after the frame is drawn */
let PHOTOQ=null;
function photoGrab(){const k=PHOTOQ;PHOTOQ=null;try{const A=SV.album&&SV.album[k];if(!A)return;const c=document.createElement('canvas');c.width=128;c.height=72;const x=c.getContext('2d');
 let r=[0,0,cv.width,cv.height];if(coop()&&CUR&&CUR.vr){const v=CUR.vr;r=[v[0],cv.height-v[1]-v[3],v[2],v[3]]}
 const sa=r[2]/r[3],ta=128/72;let sw=r[2],sh=r[3],sx=r[0],sy=r[1];if(sa>ta){sw=sh*ta;sx+=(r[2]-sw)/2}else{sh=sw/ta;sy+=(r[3]-sh)/2}
 x.drawImage(cv,sx,sy,sw,sh,0,0,128,72);A.img=c.toDataURL('image/jpeg',.62);ALBIMG.delete(k);svSave()}catch(e){}}
/* the gift */
function photoGift(n,lines,after){if(n.id!=='BOTTIE'||SV.cam)return after;lines.push("bzzt. Take this. A collar cam. The feed needs a cat's-eye view.");
 return()=>{if(after)after();SV.cam=1;say('COLLAR CAM! SELECT (Q, OR CAM) TO LOOK THROUGH IT, A TO SNAP. 12 SHOTS A TRIP.',4,'#40a0ff');svSave()}}
/* the HUD: the viewfinder */
function hudCam(){if(!RUN||!C.camOn||state!=='raid')return;const w=VW,h=VH,m=26,c='#ffffff';hx.globalAlpha=.85;
 for(const[x,y,dx,dy]of[[m,m,1,1],[w-m,m,-1,1],[m,h-m,1,-1],[w-m,h-m,-1,-1]]){r(c,x,y,dx*18,dy*2);r(c,x,y,dx*2,dy*18)}r(c,w/2-6,h/2,12,1);r(c,w/2,h/2-6,1,12);hx.globalAlpha=1;
 const s=bestSubject(photoSubjects()),film=RUN.film===undefined?FILM:RUN.film;text('SHOTS '+film+'/'+FILM,w-m-4,m+6,1,film?'#ffffff':'#ff8a7a',null,'right');
 if(s)ctext((s.nw?'NEW: ':'')+s.n,h-m-20,2,s.nw?'#40a0ff':'#c8c8d8');else ctext('NOTHING IN THE FRAME',h-m-20,1,'#8d94a8');
 if(RUN.camFlash>0){hx.globalAlpha=Math.min(1,RUN.camFlash);r('#ffffff',0,0,w,h);hx.globalAlpha=1;RUN.camFlash-=.08}}
/* the scrapbook */
const ALBIMG=new Map();let albumFrom='pause',albumPg=0;
function albumOpen(from){albumFrom=from;albumPg=0;state='album';snd(660,.05,0,'triangle',.03)}
function albumUpdate(){const n=Object.keys(SV.album||{}).length,pages=Math.max(1,Math.ceil(n/8))+1;
 if(pressed('right')||pressed('a')){albumPg=(albumPg+1)%pages;snd(520,.03,0,'square',.02)}if(pressed('left')){albumPg=(albumPg+pages-1)%pages;snd(520,.03,0,'square',.02)}
 if(pressed('b')||pressed('sel')||pressed('start')){state=albumFrom}}
function hudAlbum(){const A=SV.album||{},K=Object.keys(A),pages=Math.max(1,Math.ceil(K.length/8))+1;r('rgba(16,12,22,.96)',0,0,VW,VH);
 if(albumPg===pages-1){ctext('THE BADGE WALL',18,3,'#ffd94d');hudBadges();ctext('PAGE '+(albumPg+1)+'/'+pages+' · LEFT/RIGHT · B TO CLOSE',VH-18,1,'#8d94a8');return}
 ctext('THE SCRAPBOOK',18,3,'#ffd94d');const sp=K.filter(k=>k[0]==='s').length,pp=K.filter(k=>k[0]==='p').length,mo=K.filter(k=>k[0]==='m').length;
 ctext(sp+' ANIMALS · '+pp+' PEOPLE · '+mo+' MOMENTS · '+(K.length-sp-pp-mo)+' ON THE ROAD',42,1,'#8d94a8');
 if(!K.length){ctext(SV.cam?'NO PHOTOS YET. SELECT ON A TRIP TO LOOK THROUGH THE COLLAR CAM.':'BOTTIE HAS A COLLAR CAM FOR YOU. GO SAY HI.',VH/2,1,'#c8c8d8');}
 const tw0=104,th0=58,gx=(VW-tw0*4-18*3)/2;K.slice(albumPg*8,albumPg*8+8).forEach((k,i)=>{const e=A[k],x=gx+(i%4)*(tw0+18),y=62+((i/4)|0)*(th0+46);
  r('#f0e8d8',x-3,y-3,tw0+6,th0+20);let im=ALBIMG.get(k);if(!im&&e.img){im=new Image();im.src=e.img;ALBIMG.set(k,im)}
  if(im&&im.complete&&im.naturalWidth)hx.drawImage(im,x,y,tw0,th0);else r(k[0]==='m'?'#2a3a5a':k[0]==='s'?'#2a4a2a':'#4a3a2a',x,y,tw0,th0);
  text(e.n.length>22?e.n.slice(0,21)+'.':e.n,x+tw0/2,y+th0+3,1,'#282038',null,'center');text('TRIP '+(e.trip+1),x+tw0/2,y+th0+22,1,'#8d94a8',null,'center')});
 ctext('PAGE '+(albumPg+1)+'/'+pages+' · LEFT/RIGHT · B TO CLOSE',VH-18,1,'#8d94a8')}
/* hooks: the states, the HUD, the hints */
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='album'){time+=dt;IN=readIn();albumUpdate();return}
 if((state==='pause'||state==='home')&&IN&&readIn().psel&&(SV.cam||Object.keys(SV.album||{}).length)){gu(dt);if(state==='pause'||state==='home')albumOpen(state);return}gu(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='album'){hx.setTransform(hudS,0,0,hudS,0,0);hudAlbum()}
 else if(state==='raid'&&!coop())hudCam();else if(state==='pause'&&SV.cam)ctext('SELECT: THE SCRAPBOOK',VH-10,1,'#40a0ff')}})();

/* phone: the CAM button only once you have the cam; POUNCE glows when there is something to jump up on */
let padCam=null,padJump=null;
(()=>{const dh=drawHud;drawHud=function(){dh();if(!touchSeen)return;const hc=!!SV.cam;if(hc!==padCam){padCam=hc;document.body.classList.toggle('hascam',hc)}
 const j=state==='raid'&&!!C.perchOK;if(j!==padJump){padJump=j;const el=document.querySelector('.tb[data-b=dash]');if(el)el.classList.toggle('ready',j)}}})();
