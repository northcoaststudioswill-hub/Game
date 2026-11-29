/* =====================================================================
   OUTDOOR CAT — THE LOST AND FOUND BOARD
   A corkboard on Fairlook Plaza, covered in notes from people you have
   never met. Read it (A) and three notes go up for the trip; the things
   they lost are out there somewhere (pink on the map). Find one, carry
   it back to the board, and the stranger's thank-you is waiting: a few
   coins, a good word around town. Eight notes in all; find them all and
   the board says THANK YOU, CAT in big letters.
   ===================================================================== */
'use strict';
const LFNOTES=[
 {id:'keys',it:'lf_keys',n:'LOST: CAR KEYS',note:'Silver, a little flashlight on the ring. Grove Park, near the benches I think.',at:'parkE',c:'#c8ccd4',thx:'MY KEYS. I have been taking the bus for a week.'},
 {id:'nugget',it:'lf_nugget',n:'MISSING: NUGGET (HAMSTER)',note:'Golden, round, answers to nothing. Last seen heading for the playground.',at:'playW',c:'#e8b070',thx:'NUGGET! He is fine. He is fatter.'},
 {id:'kite',it:'lf_kite',n:'RUNAWAY KITE',note:'A red dragon kite with a long tail. It went over the shelter at Grove Park.',at:'shelter',c:'#e84a3a',thx:'The dragon flies again. Thank you, mysterious cat.'},
 {id:'retainer',it:'lf_retainer',n:'LOST: MY RETAINER',note:'Please. My orthodontist will end me. Somewhere around the school.',at:'school',c:'#c8e0f8',thx:'You found my... gross. Thank you. Gross.'},
 {id:'remote',it:'lf_remote',n:"GRANDMA'S TV REMOTE",note:'She took it on her walk. Do not ask. Down by the gas station.',at:'gas',c:'#3a3a48',thx:'Grandma says you can come over for her shows.'},
 {id:'ball',it:'lf_ball',n:'SIGNED BASEBALL',note:'My dad\'s. Signed by somebody. Marigold Park, by the courts.',at:'parkW',c:'#f8f4e8',thx:'Dad never knew it was gone. Now he never will.'},
 {id:'ring',it:'lf_ring',n:'WEDDING RING',note:'It went down the storm drain. Gone forever, I guess. Reward.',at:'culvert',c:'#ffd94d',thx:'...We have been married 40 years. Thank you. Thank you.'},
 {id:'dino',it:'lf_dino',n:'TOY DINOSAUR (REX)',note:'Green. Small. Very important. The big playground sandbox.',at:'playE',c:'#58b048',thx:'REX!!! Rex says thank you. ROAR.'}];
for(const N of LFNOTES)ITEMS[N.it]={n:N.n.replace(/^(LOST|MISSING): /,'').replace(/ \(HAMSTER\)/,''),v:20,r:2,c:N.c,q:1,lf:N.id};
BADGES.push(['lostfound','LOST AND FOUND','Return everything on the lost and found board.',()=>LFNOTES.every(N=>SV.lfDone&&SV.lfDone[N.id]),'#e8c080']);
function lfBoard(){const P=nbPlaces(CITY);return P.plaza?nbWalkable(CITY,P.plaza[0]-40,P.plaza[1]-20):null}
function lfStart(){RUN.lf=null;RUN.lfShow=0}
/* read the board: up to three notes not yet answered, and the things go out into town */
function lfRead(){const D=SV.lfDone||{},P=nbPlaces(CITY),open=LFNOTES.filter(N=>!D[N.id]&&P[N.at]);RUN.lfShow=7;snd(660,.05,0,'triangle',.03);
 if(RUN.lf)return;RUN.lf=open.slice(0,3);for(const N of RUN.lf){if(RUN.drops.some(d=>d.it===N.it))continue;const a=R(0,6.283),p=nbWalkable(CITY,P[N.at][0]+Math.cos(a)*40,P[N.at][1]+Math.sin(a)*40);RUN.drops.push({it:N.it,x:p[0],y:p[1],t:9,q:1})}
 if(!RUN.lf.length)say('THE BOARD IS EMPTY. EVERYTHING ON IT WAS FOUND. SOMEBODY WROTE: THANK YOU, CAT.',4,'#e8c080');else say(RUN.lf.length+' NOTES ON THE BOARD. WHAT THEY LOST IS OUT THERE (PINK ON THE MAP).',3.5,'#e8c080')}
/* bring something back */
function lfReturn(){const D=SV.lfDone||(SV.lfDone={});let n=0;for(const N of LFNOTES){const i=RUN.pack.indexOf(N.it);if(i<0)continue;RUN.pack.splice(i,1);D[N.id]=1;n++;
  for(let k=0;k<2;k++)dropItem('coin',C.x+R(-8,8),C.y+R(-8,8),true);addXP(25);repAdd(3);say('A NOTE ON THE BOARD: "'+N.thx+'"',4.5,'#e8c080');RUN.lf=(RUN.lf||[]).filter(x=>x!==N)}
 if(n){snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.16,0,'triangle'),110);svSave()}return n}
function lfNear(){const B=lfBoard();if(!B||RUN.inside||Math.hypot(C.x-B[0],C.y-B[1])>20)return null;const has=LFNOTES.some(N=>RUN.pack.includes(N.it));return{k:'board',n:has?'PIN IT BACK ON THE BOARD':'READ THE LOST AND FOUND BOARD'}}
function lfUse(){if(!lfReturn())lfRead()}
/* found something off the board while out: a word about where it goes */
function lfTick(){if(!RUN.lf||RUN.lfTold)return;if(LFNOTES.some(N=>RUN.pack.includes(N.it))){RUN.lfTold=1;say('FROM THE LOST AND FOUND BOARD. TAKE IT BACK TO THE PLAZA.',3,'#e8c080')}}
/* drawing: the board, and the notes when you read it */
function drawBoard(){if(RUN.inside)return;const B=lfBoard();if(!B||!seen(B[0],B[1]))return;prop(MESH.lfboard,B[0],0,B[1]-6,0);if(RUN.lf&&RUN.lf.length&&LFNOTES.some(N=>RUN.pack.includes(N.it)))sprite(B[0],30,B[1]-6,6,hex('#e8c080'),.6+.3*Math.sin(time*4),true)}
function hudLF(){if(!RUN||!(RUN.lfShow>0)||state!=='raid')return;RUN.lfShow-=1/60;const L=RUN.lf||[];if(!L.length)return;const w=Math.min(VW-40,380),x=VW/2-w/2,y=34,h=20+L.length*34;
 r('#8a6238',x-4,y-4,w+8,h+8);r('#c89a60',x,y,w,h);text('THE LOST AND FOUND BOARD',x+w/2,y+4,1,'#3a2410',null,'center');
 L.forEach((N,i)=>{const yy=y+18+i*34;r('#fff8e0',x+8,yy,w-16,30);r('#e84a3a',x+w/2-2,yy-2,4,4);text(N.n,x+14,yy+3,1,'#282038',null);wrapPx(N.note,w-30,1).slice(0,2).forEach((l,j)=>text(l,x+14,yy+12+j*9,1,'#5a5060',null))})}
function buildLF(){const b=new MB();b.box(-12,9,0,1.6,18,1.6,'#5a4030');b.box(12,9,0,1.6,18,1.6,'#5a4030');b.box(0,20,0,28,16,1.6,'#8a6238');b.box(0,20,.9,24,12,.2,'#c89a60');
 for(const[x,y,c]of[[-7,23,'#fff8e0'],[1,21,'#f8e8a0'],[8,24,'#e0f0ff'],[-3,17,'#ffe0e8'],[6,17,'#fff8e0']])b.box(x,y,1.1,5,5,.2,c);b.box(0,28.6,0,30,1.2,3,'#5a4030');MESH.lfboard=b.done()}
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='raid'&&!coop()){hx.setTransform(hudS,0,0,hudS,0,0);hudLF()}}})();
