/* =====================================================================
   OUTDOOR CAT — CHECKUP DAY
   Now and then the trip starts somewhere else: Will has carried you to
   the vet for a checkup. You are in the waiting room with him, two dogs
   on leashes across the room (they bark; get too close and they lunge),
   and a jar of treats on the counter.
   BEHAVE   stay by Will while you wait (the techs leave a calm cat alone),
            then when the vet calls you, sit still on the exam spot. A
            clean bill of health: full health, a treat, GOOD PATIENT.
   ESCAPE   or go. Off Will's side the techs come for you (caught, and
            you are carried to the exam table anyway); the back door is
            the way out. Out the back, the trip goes on from there.
   Either way, once it is over the back door takes you out into town.
   ===================================================================== */
'use strict';
Object.assign(DAYS,{vet:{n:'CHECKUP DAY',d:'Will carried you to the vet for a checkup. Behave for a treat, or make a break for it.'}});
CONT.treatjar={n:'THE TREAT JAR',t:1.6,n0:1,n1:2,table:[['tuna',3],['catnip',2],['wing',2]]};
BADGES.push(['patient','GOOD PATIENT','Sit still for the vet at a checkup.',()=>(SV.stats.vetGood||0)>=1,'#a8e0f0'],['escape','ESCAPE ARTIST','Get out of the vet before your checkup.',()=>(SV.stats.vetEscape||0)>=1,'#f8a070']);
(()=>{const roll=rollDay;rollDay=function(){roll();if((SV.stats.trips||0)>=4&&['quiet','trash','picnic','early'].includes(TODAY)&&Math.random()<.08)TODAY='vet'}})();
const VWILL=[60,150],VEXAM=[160,146],VDOGS=[[262,196],[296,196]];
function vetStart(){RUN.vv=null;if(RUN.today!=='vet'||coop())return;const d=(CITY.doors||[]).find(d=>d.id==='vet');if(!d)return;goInside(d);C.x=VWILL[0]+16;C.y=VWILL[1]+8;CAM.init=false;
 const W=pedSpawnAt('walker',VWILL[0],VWILL[1],{staff:'will',friendly:1,see:240,route:[VWILL],ri:0,wait:1e9,mesh:'WILL',lines:['Good kitty. Almost our turn.','It is just a checkup. You love the vet. You hate the vet.','Stay with me, okay?']});
 RUN.cont.push({kind:'treatjar',x:110,y:40,ry:0,id:'vetjar'});
 RUN.vv={ph:'wait',t:0,calm:0,still:0,W,dogs:VDOGS.map(p=>({x:p[0],y:p[1],yaw:3.14,bark:R(0,2),lunge:0}))};
 for(const p of RUN.peds)if(p.staff==='tech'){p.see0=p.see0??p.see}
 say('CHECKUP DAY. WILL CARRIED YOU TO THE VET. STAY BY HIM AND BEHAVE... OR MAKE A BREAK FOR IT.',5,'#a8e0f0')}
function vvUpdate(dt){const V=RUN.vv;if(!V||!RUN.inside||RUN.inside.id!=='vet')return;V.t+=dt;const dW=Math.hypot(C.x-V.W.x,C.y-V.W.y);
 /* the techs leave a calm cat by its person alone */
 for(const p of RUN.peds)if(p.staff==='tech'){if(p.see0===undefined)p.see0=p.see;p.see=(V.ph==='done'||dW<70&&V.ph==='wait'||V.ph==='exam')?0:p.see0;if(p.see===0&&p.st==='shoo'){p.st='idle';p.wait=1}}
 /* caught by a tech: carried to the exam table, no harm done */
 if(C.eject&&V.ph!=='done'){C.eject=null;C.x=VEXAM[0];C.y=VEXAM[1];C.up=null;CAM.init=false;V.ph='exam';V.still=0;say('THE TECH SCOOPS YOU UP AND PUTS YOU ON THE EXAM SPOT. SIT STILL.',3,'#a8e0f0')}
 if(V.ph==='wait'){if(dW<50)V.calm+=dt;if(V.calm>18){V.ph='exam';V.still=0;pedSay(V.W,'That is us. Come on.','#78e0c8');say('THE VET IS READY. SIT STILL ON THE EXAM SPOT.',3,'#a8e0f0')}}
 else if(V.ph==='exam'){const d=Math.hypot(C.x-VEXAM[0],C.y-VEXAM[1]);if(d<16&&!C.mv){V.still+=dt;if(C.hissA>0){V.hissed=1}}else V.still=Math.max(0,V.still-dt*2);
  if(V.still>5){V.ph='done';SV.stats.vetGood=(SV.stats.vetGood||0)+1;C.hp=catStats().hp;dropItem('tuna',C.x+8,C.y,true);repAdd(2);addXP(30);
   say(V.hissed?'A CLEAN BILL OF HEALTH. (YOU HISSED AT THE VET. SHE HAS SEEN WORSE.) A TREAT ANYWAY.':'A CLEAN BILL OF HEALTH! FULL HEALTH AND A TREAT. WILL: "GOOD PATIENT. OUT THE BACK, SEE YOU AT HOME."',5,'#a8f080');svSave()}}
 /* the dogs in the waiting room */
 for(const g of V.dogs){g.bark-=dt;const dd=Math.hypot(C.x-g.x,C.y-g.y);g.yaw=dd<120?Math.atan2(C.x-g.x,C.y-g.y):3.14;if(g.lunge>0)g.lunge-=dt;
  if(dd<70&&g.bark<=0){g.bark=R(.8,1.6);ftxt(g.x,g.y-6,'WOOF','#ffffff');if(typeof ACALL!=='undefined')ACALL.dog(.8)}
  if(dd<20&&g.lunge<=0&&!C.up){g.lunge=2.5;RUN.hitBy='dog';hurtCat(4);const l=dd||1;C.kx=(C.x-g.x)/l*160;C.ky=(C.y-g.y)/l*160;ftxt(g.x,g.y-6,'RRRF!','#ff8a7a')}}}
/* out the back door: a checkup skipped is an escape */
(()=>{const go=goOutside;goOutside=function(e){const V=RUN&&RUN.vv;if(V&&RUN.inside&&RUN.inside.id==='vet'){if(V.ph!=='done'){SV.stats.vetEscape=(SV.stats.vetEscape||0)+1;say('ESCAPED FROM THE VET. WILL: "...FINE. MEET YOU AT HOME, THEN."',4,'#f8a070')}RUN.vv=null}return go.apply(this,arguments)}})();
(()=>{const iu=insideUpdate;insideUpdate=function(dt){iu(dt);vvUpdate(dt)}})();
function drawVet(){const V=RUN&&RUN.vv;if(!V||!RUN.inside||RUN.inside.id!=='vet')return;
 for(const g of V.dogs){shadow(g.x,g.y,6);drawCast('LOUIE',g.x,g.y,g.yaw,{id:'vdog'+g.x,c:g.x<280?[.55,.45,.35]:[.95,.95,.95],happy:false,nosit:g.lunge>0,atk:g.lunge>2?1-(g.lunge-2)/.5:-1})}
 mPush();mT(VEXAM[0],.2,VEXAM[1]);mS(14,.2,14);drawT(MESH.cube,{c:hex(V.ph==='exam'?'#a8e0f0':'#d8e0e8'),a:.5,unlit:true});mPop();
 if(V.ph==='exam'){ringAt(VEXAM[0],VEXAM[1],14,'#a8e0f0',.5+.3*Math.sin(time*4),true);if(V.still>0)discAt(VEXAM[0],VEXAM[1],14*Math.min(1,V.still/5),'#a8f080',.4,true)}}
