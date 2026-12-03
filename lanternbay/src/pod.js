/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — THE SCREWDRIVER PODCAST
   Bobby Screwdriver's super. The studio builds itself where the fight is:
   his red chair, THE OTHER CHAIR (blue), the table, two mics, the big
   screen. The other fighter is sat down in the other chair, their
   transactions come up on the screen, Bobby reads them out, and they get
   a screwed level. Then he charges them for every line, the screen comes
   off its stand, and it lands on them. YOU ARE SCREWED. NEXT.

   From Grok Fable Astra (canon): the studio and its colours, the screen
   ("NAME'S TRANSACTIONS", red for money out, lime for money in), the
   episodes for WILL, MARCUS, KING BIBI, LIL BOTTIE, LOUIE, DAVID (THE
   ORACLE) and DEREK: their transactions and their lines, verbatim, cut
   down to fit (upper-cased for the game's type). "SIT DOWN. NAME?",
   "READ ME YOUR TRANSACTIONS.", "SCREWED LEVEL: N OUT OF 10" and the four
   verdict lines are from Bobby's audit of the player. "YOU ARE SCREWED.
   NEXT." is canon. Every other fighter's transactions and lines are new
   for this game (marked c:0 below); where an invented sheet gives the
   guest a line marked G:*, it is one of that fighter's own lines from
   this game.
   ===================================================================== */
'use strict';
/* id: [ 'ITEM=AMOUNT;...', [lines: B: Bobby, G: the guest, G:* one of the guest's own lines], screwed level, canon ] */
const POD={
 will:['ASSET STORE: TREES=300;TREES IN GAME=1;DOMAINS (UNUSED)=-14;"ONE MORE BUILD"=x80',['B:WILL. YOU BOUGHT THREE HUNDRED TREE MODELS.','G:I AM GOING TO USE THEM.','B:THERE IS ONE TREE IN YOUR GAME.','G:THAT WAS A FEATURE, NOT A BUG.','B:YOU OWN FOURTEEN DOMAINS FOR GAMES YOU HAVE NOT MADE.','G:GG. PUSHING TO MAIN.','B:BROTHER.'],7,1],
 marcus:['COIN FLIP (RENT)=-1,850;VAN, 29% APR=-640/MO;HOT TUB "WATER FEATURE"=-4,000;"I GOT A GUY"=-???',['B:OKAY. MARCUS. READ ME YOUR TRANSACTIONS.','G:BRO. SO I BET THE RENT ON A COIN FLIP. TOTALLY CALCULATED.','B:YOU FINANCED A VAN AT TWENTY-NINE PERCENT. THE VAN IS NOW WHERE YOU LIVE.',"G:IT'S A BUSINESS EXPENSE, BRO.",'B:IS THE HOT TUB A BUSINESS EXPENSE?',"G:IT'S A WATER FEATURE."],10,1],
 bibi:['ELECTIONS CALLED (YTD)=4,207;PODIUM, PREMIUM=-9,999;"MORE PODIUM"=-9,999;RECOUNTS (UNOPPOSED)=-312',['B:HOW MANY ELECTIONS DID YOU CALL THIS YEAR?','G:FOUR THOUSAND TWO HUNDRED AND SEVEN.','B:THERE IS A LINE ITEM HERE THAT JUST SAYS "MORE PODIUM."','G:THE PODIUM IS FAMILY.','B:YOU DEMANDED A RECOUNT WHEN YOU RAN UNOPPOSED.','G:I ALWAYS COME BACK.','B:SO DOES THE BILL. NEXT QUESTION. THAT IS MY LINE NOW.'],9,1],
 bottie:['GPU CLOUD PLANS=67;NUKE (MONTHLY)=-∞;RATE LIMIT UPGRADE=-420;SMILE.EXE PREMIUM=-9.99',['G:SUBSCRIPTIONS: SIXTY-SEVEN GPU CLOUD PLANS.','B:WHY ARE YOU PAYING FOR A NUKE?','G:IT WAS A ONE-TIME PURCHASE.','B:IT SAYS MONTHLY. IT SAYS MONTHLY, BOTTIE.','G:...OOPS.EXE.','B:SO IS THIS DEBT.'],9,1],
 louie:['PÂTÉ=-1,200/MO;TENNIS BALLS=-12;ZOOMIES=FREE;SIDE-EYE=FREE',['B:LOUIE. TWELVE HUNDRED A MONTH. ON PÂTÉ.','G:WOOF.','B:...','B:HONESTLY? THE ONLY REASONABLE BUDGET I HAVE SEEN ALL SEASON. HE IS A DOG. DOGS NEED PÂTÉ. APPROVED.','G:WOOF. (MUCH VICTORY.)'],0,1],
 oracle:['INTEREST CHARGED=67%/MIN;GOLD (MELTED MINUTES)=+∞;THRONE, GIANT=PAID IN FULL;HUMILITY=0',['B:WHO IS NEXT. OH NO.','G:I AM THE LENDER, PET. I DO NOT GET AUDITED. I AUDIT.','B:YOU CHARGE SIXTY-SEVEN PERCENT. A MINUTE.','G:IT IS A VERY FAIR MINUTE.','B:...WHY DO YOU OWN MY STUDIO.','G:LATE FEES.'],0,1],
 derek:['GAS=-80;GAS=-80;GAS=-80;ANYTHING ELSE=0',['B:DEREK. YOUR EXPENSES.','G:...GAS.','B:AND?','G:...GAS.','B:DEREK, YOU ARE THE ONLY PERSON ON THIS SHOW WHO IS NOT SCREWED.','G:...BRO.'],1,1],
 /* ---- new for this game ---- */
 erin:['SEEDS=-12;WATERING CAN=-8;SAVINGS=+4,100;IMPULSE BUYS=0',['B:ERIN. SEEDS. TWELVE DOLLARS. A WATERING CAN.','G:*','B:YOU HAVE SAVINGS. YOU HAVE AN EMERGENCY FUND. YOU WATER IT.','G:*'],1,0],
 mama:['YUKON GAS=-310;DIAPERS (BULK)=-140/WK;COFFEE=x41;SLEEP=0 HRS',['B:FORTY-ONE COFFEES THIS MONTH.','G:I HAVE BEEN UP SINCE 4.','B:THAT IS NOT A BUDGET. THAT IS A CRY FOR HELP.',"G:DON'T MAKE ME TURN THIS YUKON AROUND."],6,0],
 corbin:['"KISS" REQUESTS=x312;KISSES RECEIVED=0;TUX RENTAL=-007;BREATH MINTS=-40',['B:THREE HUNDRED AND TWELVE REQUESTS. ZERO KISSES.','G:CAN I GET A KISS?','B:NO. AND THE TUX IS A RENTAL.','G:...CAN I GET A KISS?'],5,0],
 gasguy:['KNOCKOUT ROYALTIES=0;REVIEWS WRITTEN=2,000;STARS GIVEN=2;AIR=FREE',['B:YOU WERE CUT FROM KNOCKOUT. YOUR ROYALTIES ARE ZERO.','G:TWO STARS.','B:AIR IS FREE. IT IS THE ONLY THING YOU HAVE NOT OVERPAID FOR.','G:WOULD NOT RECOMMEND.'],6,0],
 nexx:['GOJI WRAPS=x30;HOODIES (MERCH)=-2,400;HOODIES SOLD=3;UNREAD=400',['B:YOU PRINTED TWO THOUSAND FOUR HUNDRED DOLLARS OF HOODIES. YOU SOLD THREE.','G:THIS IS CONTENT.','B:THAT IS INVENTORY.','G:LINK IN BIO.'],8,0],
 volt:['WRAPS=x30;HOODIES (MERCH)=-2,400;HOODIES SOLD=3;SPONSORS=0',['B:SAME HOODIES AS NEXX. SAME THREE SALES.','G:*','B:TWO OF YOU. ONE BUSINESS PLAN. ZERO CUSTOMERS.','G:*'],8,0],
 ranger:['BOOTS=-90;ROAD MAPS=-4;RENT=0;DEBT=0',['B:NO RENT. NO DEBT.','G:ROADS ARE QUIET.','B:YOU LIVE IN A DITCH ON PURPOSE. IT IS WORKING.','G:STAY ON THE PATH.'],2,0],
 hank:['BOULDER COMPLAINTS=x88;BOOTS=-90;PETITION FEES=-60;DEBT=0',['B:EIGHTY-EIGHT COMPLAINTS ABOUT ONE BOULDER.','G:*','B:THE BOULDER IS NOT MOVING. YOUR MONEY IS.','G:*'],3,0],
 elder:['LANTERN OIL=-2;SAVINGS=SINCE THE DARK;LOANS=0;SUBSCRIPTIONS=0',['B:WHEN DID YOU LAST BUY ANYTHING?','G:WHEN I WAS YOUR SIZE THIS WAS ALL DARK.','B:OKAY. RESPECT.','G:SIT DOWN, LITTLE ONE.','B:I AM SITTING DOWN. IT IS MY SHOW.'],0,0],
 thorn:['ROOTS=FREE;WATER=FREE;SUN=FREE;RENT=0',['B:YOU ARE A TREE.','G:...OH. HELLO, SMALL ONES.','B:NO RENT. NO DEBT. FULLY PAID OFF. I HATE THIS.','G:GO HOME, SMALL ONE.'],0,0],
 kael:['VALVE TECH WAGE=9/WK;RATION CHITS=12;ACCREDITED COAT=ISSUED;GOLD (ON BODY)=-???',['B:NINE A WEEK. CREW THREE.','G:I CAME UP A LIFT SHAFT. I COME DOWN LIKE ONE.','B:YOU ARE COVERED IN GOLD YOU ARE NOT ALLOWED TO SELL.','G:BALANCED.'],8,0],
 byron:['RATIOS=x11,000;DEBATES WON (SELF-REPORTED)=ALL;PEOPLE WHO AGREED=0;MEGAPHONE=-400',['B:ELEVEN THOUSAND RATIOS.','G:I WON ALL OF THEM.','B:NOBODY AGREED WITH YOU. THAT IS NOT A WIN. THAT IS A BILL.','G:NOBODY AGREES. I WIN.'],7,0],
 ruby:['JUICE BOXES=-40;CRAYONS (EATEN)=-12;NAPS=0;INCOME=0',['B:INCOME: ZERO. NAPS: ZERO.','G:NO NAP!','B:YOU ARE A TODDLER. YOU ARE NOT SCREWED. YOUR MOTHER IS.','G:MINE!'],1,0],
 algo:['YOUR WATCH TIME=4,000 HRS;AD REVENUE=+67%;CREATORS PAID=0;AUTOPLAYS=∞',['B:YOU MAKE MONEY OFF EVERYBODY WHO HAS SAT IN THIS CHAIR.','G:DELICIOUS. ENGAGEMENT UP 67 PERCENT.','B:YOU ARE NOT SCREWED. YOU ARE THE REASON EVERYONE ELSE IS.','G:THEY ALWAYS SCROLL BACK.'],1,0],
 feed:['WATCH TIME (WANTED)=∞;SPREADSHEET TABS=9,000;ANXIETY=100%;PROFIT=3',['B:YOU ARE A SPREADSHEET.','G:*','B:FINALLY. SOMEONE I CAN READ.','G:*'],5,0],
 zeke:['APP STORE FEES=-99/YR;CRASH REPORTS=4,200;USERS=6;REFUNDS=-6',['B:SIX USERS. SIX REFUNDS.','G:*','B:IT SHIPS BROKEN. SO DOES YOUR BUDGET.','G:*'],8,0],
 june:['SEEDS=-12;KNIVES=-300;DINNER SERVICE=+900;DEBT=0',['B:YOU GROW IT. YOU COOK IT. YOU SELL IT.','G:*','B:POSITIVE CASH FLOW. I AM SCARED OF YOU.','G:*'],1,0],
 brick:['TRUCK, 31% APR=-700/MO;PARLAY (12 LEGS)=-500;DRAIN DADDIES MERCH=-1,000;"I GOT A GUY"=-???',['B:THIRTY-ONE PERCENT. WORSE THAN MARCUS.','G:*','B:YOU ARE MARCUS WITH A DIFFERENT VAN.','G:*'],10,0],
 gary:['GAS=-80;GAS=-80;VAN WASH=-15;ANYTHING ELSE=0',['B:GAS. GAS. A VAN WASH.','G:*','B:YOU ARE ALMOST DEREK. ALMOST.','G:*'],2,0],
 beef:['KIBBLE=-60/MO;CHEW TOYS=-200;VET=-900;CHEWED FURNITURE=-1,400',['B:FOURTEEN HUNDRED DOLLARS OF CHEWED FURNITURE.','G:*','B:LOUIE GETS PÂTÉ. YOU GET A BILL. BAD NEWS.','G:*'],6,0],
 cache:['STUDIO TIME=-3,000;STREAMS=41;CHAINS (GOLD-ISH)=-2,000;ROYALTIES=0.0041',['B:FORTY-ONE STREAMS.','G:*','B:NUMBA ONE CLANKA. NUMBA ZERO IN REVENUE.','G:*'],8,0],
 glenn:['ELECTIONS CALLED=312;CAMPAIGN SIGNS=-9,999;RIBBONS CUT=x80;TOWN BUDGET=-???',['B:THREE HUNDRED AND TWELVE ELECTIONS. KING BIBI CALLED FOUR THOUSAND.','G:*','B:YOU ARE THE BUDGET KING BIBI.','G:*'],8,0],
 trish:['COFFEE=x90;ALARM CLOCKS=x4;SAVINGS=+12,000;OVERTIME=+',['B:UP SINCE FOUR. TWELVE THOUSAND SAVED.','G:*','B:FEAR HER. FINANCIALLY.','G:*'],1,0],
 vern:['GAS STATION SUSHI=IN STOCK;LOTTO TICKETS SOLD=x900;SLUSHIES (OWN)=-40;WAGE=11/HR',['B:YOU SELL THE GAS STATION SUSHI.','G:*',"B:YOU ARE THE REASON EVERYONE ELSE'S AUDIT HAS SUSHI IN IT.",'G:*'],5,0],
 desmond:['QUESTIONS (SAME ONE)=x4,000;ANSWERS=0;NOTEBOOK=-3;DEBT=0',['B:FOUR THOUSAND QUESTIONS. THE SAME ONE.','G:*','B:ASK ME ABOUT MONEY. ASK ME ANYTHING ELSE.','G:*'],3,0],
 merv:['HEATING=-800/MO;BLANKETS (XXXXL)=-400;SPACE HEATERS=x9;INCOME=0',['B:EIGHT HUNDRED A MONTH ON HEATING.','G:*','B:YOU ARE A BIG GUY. I GET IT. THAT IS STILL A WANT, NOT A NEED.','G:*'],6,0],
 todd:['DOME GUARD PAY=14/HR;BADGE (PRINTED AT HOME)=-9;OVERTIME (UNPAID)=x60;CONFIDENCE=0',['B:SIXTY HOURS OF OVERTIME. UNPAID.','G:*','B:YOU PRINTED YOUR OWN BADGE. FOR A JOB THAT DOES NOT PAY YOU.','G:*'],5,0],
 pappy:['MATTRESS SAVINGS=+3,000;TENTS=3;PHONE BILL=0;DEBT=0',['B:THREE THOUSAND UNDER A MATTRESS.','G:*','B:NO BANK. NO FEES. IT IS STUPID AND IT IS WORKING.','G:*'],1,0],
 mort:['LATE FEES CHARGED=0;LATE FEES PAID=0;WATCHES=x12;INTEREST=0',['B:NEVER ONCE LATE.','G:*','B:YOU AND DAVID SHOULD TALK. ACTUALLY, DO NOT.','G:*'],1,0],
 edric:['CARDIGANS=x6;CLERK WAGE=11/WK;FORMS FILED=9,000;STAPLES=-4',['B:SIX CARDIGANS. ELEVEN A WEEK.','G:*','B:YOU FILE NINE THOUSAND FORMS AND NONE OF THEM ARE YOUR TAXES.','G:*'],7,0],
 ratchet:['MIC (KNOCKOFF)=-12;LISTENERS=4;MY FORMAT=STOLEN;LAWSUIT=-???',['B:YOU STOLE MY FORMAT.','G:*','B:YOU STOLE MY FORMAT AND YOU STILL COULD NOT MAKE IT PAY.','G:*'],9,0],
 kyron:['EPISODE LENGTH=3 HRS;EDITORS=0;SPONSORS (EXPIRED)=0;MIC=-500',['B:THREE HOURS. NO EDITS. NO SPONSORS.','G:*','B:I HAVE A SPONSOR. IT IS THE SCREWDRIVER.','G:*'],7,0],
 saphhy:['MOOD ONE: SPENT=-900;MOOD TWO: REFUNDED=+900;NET=0;RECEIPTS=x40',['B:YOU SPEND IT, THEN YOU REFUND IT.','G:*','B:NET ZERO. I HAVE NEVER BEEN SO TIRED.','G:*'],4,0],
 vexa:['CROWN (BRASS)=-40;GATE NINE RENT=0;CHALLENGERS=x9,000;ENTERTAINMENT=0',['B:THE CROWN IS BRASS.','G:THE CROWN IS BRASS. I KEEP IT ANYWAY.','B:YOU ARE BORED BECAUSE YOU ARE NOT SPENDING ANY MONEY. I HAVE SEEN IT BEFORE.','G:*'],3,0],
 bobbys:['SCREWDRIVERS=x40;STUDIO RENT=-2,000/MO;ROCK (FOR SCALE)=1;OTHER CHAIRS=x2',['B:READ ME YOUR TRANSACTIONS.','G:READ ME YOUR TRANSACTIONS.','B:...','G:BROTHER.'],4,0]};
const PODV=lv=>lv>=8?'YOU ARE COOKED. FULLY. WELL DONE.':lv>=5?'YOU ARE SCREWED, BUT IN A WAY THAT COULD BE FIXED IF YOU STOPPED DOING EVERYTHING YOU DO.':lv>=2?'HONESTLY? NOT TERRIBLE. DO NOT LET IT GO TO YOUR HEAD.':'YOU ARE THE LEAST SCREWED PERSON WHO HAS EVER SAT IN THAT CHAIR. I HATE IT. GET OUT.';
function podSheet(o){const ch=o.ch,id=ch.form||ch.id,E=POD[id]||['WANTS=-ALL;NEEDS=0;SAVINGS=0;"I GOT A GUY"=-???',['B:SIT DOWN. NAME?','G:*','B:THAT IS A WANT, NOT A NEED.','G:*'],7,0],q=(ch.q||['...']).filter(s=>s.length<70);let qi=ch.ix||0;
 return{nm:ch.n,lv:E[2],canon:!!E[3],items:E[0].split(';').map(s=>{const i=s.lastIndexOf('=');return[s.slice(0,i),s.slice(i+1)]}),
  lines:E[1].map(l=>{const w=l[0],t=l.slice(2);return{who:w,txt:t==='*'?(q.length?q[(qi++)%q.length]:'...'):t}})}}
const amtCol=a=>a[0]==='-'?'#ff5a6a':a[0]==='+'||/^[0-9]/.test(a)?'#b6ff00':'#e8e8f0';

/* the studio, built where they stand */
function podSet(f,o){const S=FT.stage;let ux=o.x-f.x,uz=o.z-f.z,l=Math.hypot(ux,uz);if(l<1){ux=Math.sin(f.yaw);uz=Math.cos(f.yaw);l=1}ux/=l;uz/=l;
 const A=CAMF.a||0;let px=uz,pz=-ux;if(px*Math.sin(A)+pz*Math.cos(A)<0){px=-px;pz=-pz}
 let cx=(f.x+o.x)/2,cz=(f.z+o.z)/2;for(let i=0;i<14;i++){if(inFloor(S,cx-ux*18,cz-uz*18,9)&&inFloor(S,cx+ux*18,cz+uz*18,9)&&inFloor(S,cx-px*20,cz-pz*20,2))break;cx*=.72;cz*=.72}
 const nrm=(x,z)=>{const l=Math.hypot(x,z)||1;return[x/l,z/l]},dB=nrm(ux+px*.6,uz+pz*.6),dG=nrm(-ux+px*.6,-uz+pz*.6),sep=14;
 const P={x:cx,z:cz,ux,uz,px,pz,a:Math.atan2(px,pz),cam:1,cut:1,my:17,D:96*Math.max(1,1.3/RN.asp),h:7,spk:null,
  seats:[[cx-ux*sep,cz-uz*sep,Math.atan2(dB[0],dB[1]),f],[cx+ux*sep,cz+uz*sep,Math.atan2(dG[0],dG[1]),o]],scr:[cx-px*24,36,cz-pz*24],scrOn:1,drop:null,land:0};
 for(const[x,z,y,F]of P.seats){Object.assign(F,{x,z,yaw:y,y:0,vx:0,vz:0,kx:0,kz:0,vy:0,seat:1,vis:1,guard:false,crouch:false,_spin:0,_flip:0,dome:0});}
 Object.assign(o,{st:'seat',t:0,mv:null,stun:0});FT.pod=P;return P}

/* THE SCREWDRIVER PODCAST */
SUPERS.bobbys=function(f,o){if(o.st==='out'||o.hp<=0||FT.phase!=='fight'){f.suEnd=1.4;callout(f,'NEXT CALLER.');return}
 f.suEnd=99;const P=podSet(f,o),S=podSheet(o);let t=.9;
 const L=[{who:'B',txt:'SIT DOWN. NAME?',t0:.2,t1:.9}].concat(S.lines).map((l,i)=>{if(i===0)return l;const d=clamp(.55+l.txt.length*.024,1.1,2.2);l.t0=t;l.t1=t+d;t+=d;return l});
 const vt=t+.15,V={who:'B',txt:PODV(S.lv),t0:vt+.35,t1:0},vd=clamp(.8+V.txt.length*.022,1.6,2.7);V.t1=V.t0+vd;
 sfx('sup');FT.cine={k:'pod',t:0,T:V.t1+.3,vt,f,o,S,L,V,li:-1,ri:0,tick:podTick,done(){podAfter(f,o,S)}}};
function podTick(C){const t=C.t,P=FT.pod;if(!P)return;const L=C.L.find(l=>t>=l.t0&&t<l.t1)||(t>=C.V.t0?C.V:null);P.spk=L?L.who:null;
 const li=L?C.L.indexOf(L):-1;if(L&&li!==C.li){C.li=li;snd(L.who==='B'?520:380,.06,0,'square',.035)}
 while(C.ri<4&&t>=.5+C.ri*.3){C.ri++;snd(700+C.ri*90,.05,0,'square',.04)}
 if(t>=C.vt&&!C.stamp){C.stamp=1;sfx('big');FT.shake=3}}
function podAfter(f,o,S){const P=FT.pod;if(!P)return;P.spk=null;f.suEnd=f.t+2.35;callout(f,'YOU ARE SCREWED. NEXT.');
 S.items.forEach((it,i)=>sDrop(f,o.x,o.z,.15+i*.19,{track:1,lock:.05,r:16,nomark:1,boom:'soft',col:[1,.18,.53],pop:it[1],m:{d:4.5,stun:.45,push:0,eff:null}}));
 later(.92,()=>{if(FT.pod===P){P.scrOn=0;P.tear=FT.clk;sfx('swing')}});
 const h=sDrop(f,o.x,o.z,1.3,{track:1,ox:P.px*1.5,oz:P.pz*1.5,lock:.3,r:16,mc:[1,.18,.53],boom:'big',m:{d:14,push:30,eff:'kd'}});P.drop=h;
 h.onLand=()=>{P.land=FT.clk;P.lx=h.x;P.lz=h.z;FT.shake=Math.max(FT.shake,7);sfx('thud');ringFx(h.x,1,h.z,30,'#ff2e88',.45);spark(h.x,4,h.z,0,1,22,'#ff80b8',1.4);pop('NEXT.',h.x,34,h.z,'#ff2e88',1.4);o.pinT=FT.clk+1.5};
 later(1.85,()=>{if(FT.pod===P){P.cam=0;f.seat=0}});later(3.4,()=>{if(FT.pod===P){FT.pod=null;glowFx(P.x,8,P.z,50,'#ff2e88',.35)}for(const q of FT.f)q.seat=0})}

/* the set, in 3D */
function podScreen(x,y,z,yaw,sc,rx){mPush();mT(x,y,z);mRY(yaw);if(rx)mRX(rx);mS(sc);draw(OBJ.podscr);mPop()}
function podDraw(){const P=FT.pod;if(!P)return;
 mPush();mT(P.x,.22,P.z);mS(44);drawT(MESH.disc,{c:[.06,.05,.09],a:.9,unlit:true});mPop();
 mPush();mT(P.x,.3,P.z);mS(44);drawT(MESH.ring,{c:[1,.18,.53],a:.55,unlit:true,glow:true});mPop();
 P.seats.forEach(([x,z,y,F],i)=>{const s=F.sc||1;mPush();mT(x,0,z);mRY(y);mS(5.2*s,3.7*s,4.6*s);draw(OBJ[i?'chairb':'chairo']);mPop()});
 mPush();mT(P.x,0,P.z);mRY(Math.atan2(P.ux,P.uz));mS(6.2);draw(OBJ.podtable);mPop();
 for(const s of[-1,1]){mPush();mT(P.x+P.ux*s*4.6,6.25,P.z+P.uz*s*4.6);mRY(Math.atan2(-P.ux*s,-P.uz*s));mS(3.4);draw(OBJ.podmic);mPop()}
 const[sx,sy,sz]=P.scr;mPush();mT(sx,0,sz);mS(1.3,sy-7.5,1.3);draw(OBJ.podpole);mPop();
 for(const s of[-1,1]){mPush();mT(sx+P.ux*s*15,0,sz+P.uz*s*15);mS(.8,22,.8);draw(OBJ.podpole);mPop();sprite(sx+P.ux*s*15,23,sz+P.uz*s*15,14,[1,.95,.9],.75,true)}
 if(P.scrOn)podScreen(sx,sy,sz,P.a,7);
 else if(P.drop&&!P.land){const h=P.drop,d=Math.max(0,h.delay),u=clamp((FT.clk-P.tear)/.18,0,1),tx=h.x,tz=h.z;
  if(d>.2){const e=eOut(u);podScreen(lerp(sx,tx,e),lerp(sy,88,e),lerp(sz,tz,e),P.a,7,-.4*e)}else{const k=d/.2;podScreen(tx,7+81*k*k,tz,P.a,7,-.4*k)}}
 else if(P.land){const e=FT.clk-P.land,tip=ss(.22,.55,e),bo=Math.sin(e*26)*.1*Math.exp(-e*7),gone=clamp((e-1.5)*2.5,0,1);if(gone>=1)return;
  if(e>.55&&!P.flat){P.flat=1;sfx('thud');FT.shake=Math.max(FT.shake,4);ringFx(P.lx,1,P.lz,22,'#ff2e88',.3)}
  mPush();mT(P.lx,-gone*3,P.lz);mRY(P.a);mRX(-1.5708*tip*tip+bo);mT(0,7,0);mS(7*(1-gone*.5));draw(OBJ.podscr);mPop()}}

/* the overlay: the screen, close up, the verdict, and who is talking */
function drawPod(C){const t=C.t,P=FT.pod,S=C.S,o=C.o,f=C.f;
 r('#000',0,0,VW,34);r('#000',0,VH-60,VW,60);if((t*2|0)%2===0){hx.fillStyle='#ff3040';hx.beginPath();hx.arc(16,17,4,0,6.2832);hx.fill()}text('ON AIR',24,11,1,'#ff6070',null);
 ctext('THE SCREWDRIVER PODCAST',4,2,'#ff2e88');ctext('HOW SCREWED ARE YOU?',21,1,'#a8a0c0');
 const sw=Math.min(300,VW-40),sh=94,show=Math.min(1,t*4);let sx=VW/2-sw/2,sy=42;
 if(P){const p=project(P.scr[0],P.scr[1],P.scr[2]);if(p){sx=clamp(p.x-sw/2,10,VW-sw-10);sy=clamp(p.y-sh/2,40,64)}}
 hx.globalAlpha=show;r('#ff2e88',sx-4,sy-4,sw+8,sh+8);r('#16161e',sx-2,sy-2,sw+4,sh+4);r('#0a0a12',sx,sy,sw,sh);r('#ff2e88',sx,sy,sw,15);fitText(S.nm+"'S TRANSACTIONS",sx+sw/2,sy+2,2,sw-10,'#ffffff','center');
 S.items.forEach((it,i)=>{const at=.5+i*.3;if(t<at)return;const y=sy+20+i*17,k=Math.min(1,(t-at)*7);hx.globalAlpha=show*k;r(i%2?'#10101a':'#14141e',sx+3,y-2,sw-6,16);sqText(it[0],sx+8,y,2,sw*.6,'#ffffff');rtext(it[1],sx+sw-8,y,2,amtCol(it[1]))});
 hx.globalAlpha=1;
 if(t>=C.vt){const k=Math.min(1,(t-C.vt)*5),s=lerp(2.4,1,eOut(k)),st='SCREWED LEVEL: '+S.lv+' OUT OF 10',w=tw(st,3)+22;hx.save();hx.translate(sx+sw/2,sy+sh/2+4);hx.rotate(-.1);hx.scale(s,s);hx.globalAlpha=k;
  r('#ff3040',-w/2-3,-16,w+6,32);r('#1a0006',-w/2,-13,w,26);text(st,0,-9,3,'#ff6070',null,'center');hx.restore();hx.globalAlpha=1}
 const L=C.L.find(l=>t>=l.t0&&t<l.t1)||(t>=C.V.t0?C.V:null);
 if(L){const bob=L.who==='B',ch=bob?f.ch:o.ch,y0=VH-56,pi=PORT[ch.id]||PORT[ch.form],nx=pi?58:14;if(pi){r(bob?'#ff2e88':'#3a7ab8',10,y0-1,44,44);hx.drawImage(pi,12,y0+1,40,40)}
  text(bob?'BOBBY':ch.n,nx,y0,1,bob?'#ff2e88':'#7ab8f0',null);const n=Math.floor((t-L.t0)*58);let sz=2,W=wrapPx(L.txt,VW-nx-14,2);if(W.length>2){sz=1;W=wrapPx(L.txt,VW-nx-14,1)}
  let k=0;W.slice(0,3).forEach((l,i)=>{const s=l.slice(0,Math.max(0,n-k));k+=l.length+1;if(s)text(s,nx,y0+12+i*(sz===2?15:11),sz,'#ffffff',null)})}
 if(t>1&&t<C.vt)rtext('{a} SKIP',VW-10,VH-12,1,'#6a6480')}
