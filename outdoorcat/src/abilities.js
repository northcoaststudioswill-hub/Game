/* =====================================================================
   OUTDOOR CAT — WHAT A CAT CAN DO
   HIGH JUMP   POUNCE facing a parked car, a fence or a dumpster right next
               to you and you jump up on top. Up there dogs and coyotes
               cannot reach you (raccoons and alley cats can follow, like a
               tree). POUNCE again to jump off, any way you like: over a
               fence is how a cat gets from one yard to the next.
   SQUEEZE     sneaking, a cat fits under fences (and under parked cars).
   YOWL        hold B: a long awful yowl. Every animal near you runs or
               freezes, birds go up. People hear it too. Once every 20
               seconds.
   MOUTH       some prizes are too big for the collar: a rotisserie
               chicken from the kitchen, a whole baguette from a picnic, a
               giant plush from the thrift store, a whole fish from the
               creek. You carry one in your mouth, slowly, no pouncing, no
               climbing; get hit and you drop it. Get it home: big value.
   And sound: footsteps that know grass from road from snow from water,
   engines that rise as a car comes near, a purr when somebody holds you,
   a chime on the thrift store door.
   ===================================================================== */
'use strict';
Object.assign(ITEMS,{chicken:{n:'A ROTISSERIE CHICKEN',v:90,r:2,c:'#d89048',big:1},baguette:{n:'A WHOLE BAGUETTE',v:55,r:1,c:'#e8c080',big:1},
 plush:{n:'A GIANT PLUSH',v:70,r:2,c:'#f8a8c8',big:1},fish:{n:'A WHOLE FISH',v:80,r:2,c:'#8ab0c8',big:1}});
CONT.fridge.table.push(['chicken',.5]);CONT.basket.table.push(['baguette',.6]);CONT.donbox.table.push(['plush',.6]);CONT.sale.table.push(['plush',.5]);CONT.pond.table.push(['fish',.8]);

/* ---------------- high jump ---------------- */
const PERCH_H={car:16,dump:20,fence:12};
function perchNear(M,c){const fx=c.ax,fy=c.ay,ok=(x,y,d)=>{const dx=x-c.x,dy=y-c.y,l=Math.hypot(dx,dy);return l<d&&(l<3||(dx*fx+dy*fy)/l>.3)};let b=null,bd=1e9;
 for(const r of M.cars||[]){if(Math.abs(r.x+r.w/2-c.x)>60||Math.abs(r.y+r.h/2-c.y)>60)continue;const x=clamp(c.x,r.x+5,r.x+r.w-5),y=clamp(c.y,r.y+5,r.y+r.h-5),d=Math.hypot(x-c.x,y-c.y);if(d<bd&&ok(x,y,16)){bd=d;b={x,y,h:PERCH_H.car,perch:'car'}}}
 for(const p of M.dumps||[]){const x=clamp(c.x,p[0]-16,p[0]+16),y=clamp(c.y,p[1]-6,p[1]+6),d=Math.hypot(x-c.x,y-c.y);if(d<bd&&ok(x,y,18)){bd=d;b={x,y,h:PERCH_H.dump,perch:'dump'}}}
 for(const f of M.fences||[]){if(c.x<Math.min(f.x0,f.x1)-20||c.x>Math.max(f.x0,f.x1)+20||c.y<Math.min(f.y0,f.y1)-20||c.y>Math.max(f.y0,f.y1)+20)continue;const x=clamp(c.x,Math.min(f.x0,f.x1),Math.max(f.x0,f.x1)),y=clamp(c.y,Math.min(f.y0,f.y1),Math.max(f.y0,f.y1)),d=Math.hypot(x-c.x,y-c.y);
  if(d<bd&&ok(x,y,12)){bd=d;b={x,y,h:f.ht||12,perch:'fence'}}}
 return b}
function jumpUp(p){C.jA={x0:C.x,y0:C.y,z0:0,t:0,d:.34,h:10};C.up=p;C.upT=0;C.x=p.x;C.y=p.y;C.swing=0;C.hitAt=-1;RUN.search=null;snd(600,.08,1100,'triangle',.04);noise(.06,.12,3000);
 if(!SV.perched){SV.perched=1;say(p.perch==='fence'?'UP ON THE FENCE. WALK ALONG THE TOP, OR PUSH OFF EITHER SIDE TO HOP DOWN.':'UP ON TOP. DOGS CANNOT REACH YOU UP HERE.',3.5,'#a8f080')}}

/* ---------------- yowl ---------------- */
function yowlTick(dt){if(C.yowlCd>0)C.yowlCd-=dt;if(IN.b&&!C.down){C.bHold=(C.bHold||0)+dt;if(C.bHold>=.7&&!(C.yowlCd>0)){C.bHold=-99;yowl()}}else C.bHold=0}
function yowl(){C.yowlCd=20;RUN.rings.push({x:C.x,y:C.y,r:150,t:.6,c:'#ffb060'});snd(520,.45,940,'sawtooth',.06);setTimeout(()=>snd(940,.5,420,'sawtooth',.05),420);ftxt(C.x,C.y-8,'MROOOWWWRRR','#ffb060');
 for(const e of RUN.foes){if(e.dead)continue;const d=Math.hypot(e.x-C.x,e.y-C.y);if(d>150+e.r)continue;if(FOES[e.kind].boss||e.kind==='dog'){e.stun=Math.max(e.stun||0,1.2)}else if(FLY[e.kind]){e.st='fly';e.t=R(8,12)}else{e.flee=4;e.al=false;e.aw=0;e.mad=0}}
 if(RUN.peds&&RUN.peds.some(p=>!p.gone&&Math.hypot(p.x-C.x,p.y-C.y)<220))crime(.25,C.x,C.y,'yowl','WHAT WAS THAT NOISE?!');
 SV.stats.yowls=(SV.stats.yowls||0)+1}

/* ---------------- the mouth ---------------- */
function mouthPick(d){if(C.mouth)return false;C.mouth=d.it;d.got=true;ftxt(C.x,C.y-6,ITEMS[d.it].n+'!','#ffd94d');snd(300,.12,500,'triangle',.05);if(!SV.mouthTold){SV.mouthTold=1;say('TOO BIG FOR THE COLLAR. IN YOUR MOUTH: SLOW, NO POUNCING. GET IT HOME.',4,'#ffd94d')}return true}
function mouthDrop(why){if(!C.mouth)return;dropItem(C.mouth,C.x,C.y,true);ftxt(C.x,C.y-10,why||'DROPPED IT','#ff8a7a');C.mouth=null}
const mouthSlow=()=>C.mouth?.65:1;
/* home: what is in your mouth counts too */
function mouthBank(){const it=C.mouth;if(!it)return 0;C.mouth=null;SV.stash[it]=(SV.stash[it]||0)+1;const FD=SV.stats.found||(SV.stats.found={});FD[it]=(FD[it]||0)+1;return ITEMS[it].v}
function drawMouth(){if(!C.mouth)return;const I=ITEMS[C.mouth],x=C.x+C.ax*7,y=C.y+C.ay*7;mPush();mT(x,(C.up?C.z:0)+4,y);mRY(Math.atan2(C.ax,C.ay));{const s=C.mouth==='baguette'?[3,3,10]:C.mouth==='fish'?[3,4,9]:[5,5,5];mS(s[0],s[1],s[2])}draw(MESH.sph,{c:hex(I.c)});mPop()}

/* ---------------- sound ---------------- */
function catSounds(dt){/* footsteps */
 if(C.mv&&!C.up&&!C.down){C.stepT=(C.stepT||0)-dt;if(C.stepT<=0){C.stepT=C.sneak?.42:.28;const M=RUN.M,cl=M.cell?M.cell(C.x,C.y):-1,q=C.sneak?.5:1;
  if(onSnow())noise(.05,.09*q,500,'lowpass');else if(cl===8)noise(.06,.1*q,1200,'bandpass');else if(cl===-1)noise(.015,.05*q,4200);else if(cl===1||cl===2||cl===4)noise(.02,.05*q,3000);else noise(.03,.05*q,900,'lowpass')}}
 /* purring when held, groomed or curled up */
 if(C.held>0||C.groom>0){C.purrT=(C.purrT||0)-dt;if(C.purrT<=0){C.purrT=.32;snd(48,.26,44,'triangle',.06)}}if(C.groom>0)C.groom-=dt}
let engT=0;function engineSounds(dt){engT-=dt;if(engT>0||!RUN.vehs)return;engT=.11;let b=null,bd=280;for(const v of RUN.vehs){if(v.wreck||v.spd<5)continue;const d=Math.hypot(v.x-C.x,v.y-C.y);if(d<bd){bd=d;b=v}}
 if(b){const k=1-bd/280,deep=b.kind==='bus'||b.kind==='garbage';noise(.13,.11*k*k,(deep?90:140)+b.spd*1.4,'lowpass')}}
function chime(){snd(1318,.18,0,'sine',.035);setTimeout(()=>snd(1046,.3,0,'sine',.035),160)}
