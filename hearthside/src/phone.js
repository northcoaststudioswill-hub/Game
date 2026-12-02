/* =====================================================================
   BATCH 1: Will's phone (crew chat, J meter, wallet), Marcus's FaceTime
   calls, shekels, and the cookout bake-out at Marcus's.
   ===================================================================== */
const bakeDay=d=>d%4===0;
const bakeNow=()=>bakeDay(S.day)&&hour()>=18.5&&hour()<22;
const PRICE={berry:2,daisy:5,tulip:8,sunflower:12,moonbloom:20,snack:3};
const J_REASONS=["took Bibi's idea and called it yours","said 'actually'","took a small dab","picked up on the fourth ring","wore that hat","didn't buy the coin","asked a follow-up question","called it a 'pipe'","said you'd think about it","laughed at the wrong part","made that face"];
const IDEAS_M=["A lazy river. Around the WHOLE street.","Waterslide off the Lantern. Marcus Waterworks.","Dog daycare. Six dogs is basically staff already.","Hot tub rentals. By the hour. Bring your own Embers.","A plumbing podcast. See One, Send One.","Bottled pond water. Artisanal. Twelve shekels.","Flow Pros franchise. Every street gets a van.","A food truck. But the truck is MY truck.","Dab bar on the van roof. Derek drives it around.","Sprout-powered water heater. Patent pending.","A coin. Like your coin. But mine. MARCOIN."];

/* ---------- the J meter ---------- */
function jCall(reason){S.j.today++;S.j.total++;S.j.log.unshift(reason);S.j.log=S.j.log.slice(0,6);toast('MARCUS CALLED YOU A J ('+S.j.today+' TODAY)');}

/* ---------- the crew chat ---------- */
function chatPost(who,text){S.chat.push({who,text,at:clockStr()});if(S.chat.length>40)S.chat.shift();
 if(who!=='WILL'){S.unread++;snd(1320,.05,0,'sine',.05);later(()=>snd(1760,.06,0,'sine',.05),70)}}
/* [hour, who, lines]; a null pool is a special message worked out on the day */
const CHAT_DAY=[[9,'ERIN',["water the beds before noon pls","morning. coffee's on","louie ate something. investigating"]],
 [10.5,'MARCUS',["bro"]],[10.55,'MARCUS',["bro"]],[10.6,'MARCUS',["BRO"]],[12,'MARCUS',null],[13.5,'DEREK',["\u{1F690}","\u{1F690}\u{1F690}","..."]],
 [15,'MARCUS',null],[18,'ERIN',["dinner? making the good pasta","bring louie in, it's getting cold","moonblooms are opening, come look"]],[18.4,'MARCUS',null],[21,'MARCUS',["u up","dab?","see one send one"]]];
function chatTick(){const h=hour();CHAT_DAY.forEach(([at,who,pool],i)=>{const k='c'+i;if(h<at||S.chatDone[k])return;S.chatDone[k]=1;let t;
 if(pool)t=pick(pool);else if(at===12)t=bakeDay(S.day)?"BAKEOUT TONIGHT AT MINE. bring snacks. dont be a J":"on a job. this guy's pipes bro. crime scene";
 else if(at===15)t="new idea: "+pick(IDEAS_M).toLowerCase();else if(at===12.2){if(!visitDay(S.day))return;t=chatMama()}else if(bakeDay(S.day))t="grill's on. get over here";else return;chatPost(who,t)});}

/* ---------- Marcus's FaceTime calls ---------- */
let ring=null,ft=null,faceUp=0;
function callTick(){if(!S.callAt)S.callAt=S.min+R(60,150);if(!ring&&!ft&&S.min>=S.callAt&&hour()>=9.5&&hour()<25.5)ring={t:12,beep:0};}
function updateRing(dt){ring.t-=dt;ring.beep-=dt;if(ring.beep<=0){ring.beep=1.3;snd(880,.12,0,'sine',.07);later(()=>snd(660,.12,0,'sine',.07),160)}
 if(pressed('a')){const fr=ring.from;ring=null;answerCall(fr);return true}if(pressed('b')||ring.t<=0){const fr=ring.from;ring=null;dodgeCall(fr);return true}return false;}
function dodgeCall(){S.callAt=S.min+R(80,160);S.stats.dodged=(S.stats.dodged||0)+1;
 if(Math.random()<.25&&dogs[0].scene===P.scene){dogs[0].say={s:'-_-',t:2};toast('LOUIE ANSWERED. HE STARED AT MARCUS. HE HUNG UP.');chatPost('MARCUS','why did ur dog answer');chatPost('MARCUS','he looked at me like i owe him money');return}
 chatPost('MARCUS','bro');chatPost('MARCUS','BRO');chatPost('MARCUS','dodging me?? J behavior');jCall('dodged the FaceTime');
 dogs.forEach(d=>{if(d.scene===P.scene&&d.owner==='MARCUS')d.say={s:d.bark,t:1.4}});SFX.bark(false);}
function answerCall(){S.callAt=S.min+R(150,260);const h=hour(),reason=pick(J_REASONS);
 const lines=[['MARCUS',pick(["Bro. BRO. You up?","Yo. You busy? Doesn't matter.","Bro, quick one. Real quick."])],
  ['MARCUS',"Business idea. "+pick(IDEAS_M)],
  ['',pick(["You nod. You've heard this one. Kind of.","Marcus explains it twice. It's the same both times.","You say \"huh.\" Marcus takes that as a yes."])],
  ['MARCUS',"...Bro. You "+reason+". You're a J for that."],
  ['MARCUS',"Alright. See one, send one."],
  ['WILL',"*kkhhh* ..."],
  ['MARCUS',pick(["That's what I'm talking about. Later, J.","Okay we're so back. I gotta go, the dogs found something.","Bet. Tell Erin I said hi. Don't tell her about the idea."])]];
 ft={lines,i:0,t:0,tt:0,atJob:h>=8&&h<16,reason,fr:0};if(!S.talked.ft){S.talked.ft=1;addHeart('MARCUS',1)}S.stats.calls=(S.stats.calls||0)+1;SFX.ok();}
function updateFT(dt){const f=ft,s=f.lines[f.i][1];f.t+=dt;f.tt+=dt;const n=Math.floor(f.t*TXTSPD[opts.txt]);
 if(pressed('a')||pressed('b')){if(n<s.length)f.t=s.length/TXTSPD[opts.txt]+.01;else{f.i++;f.t=0;SFX.blip();if(!f.mama&&!f.erin&&f.i===3)jCall(f.reason);if(!f.mama&&(f.i===4||f.i===5))later(()=>SFX.hit(),400);if(f.mama&&!f.kp&&Math.random()<.4)later(()=>SFX.bark(false),300);
  if(f.i>=f.lines.length&&f.kp){ft=null;kpHangup(f);return}if(f.i>=f.lines.length&&f.mama){ft=null;S.stats.mamaCalls=(S.stats.mamaCalls||0)+1;toast('MAMA HUNG UP. SHE FEELS BETTER. YOU FEEL TIRED.');snd(440,.12,330,'sine',.06);return}
  if(f.i>=f.lines.length){ft=null;chill=Math.min(240,chill+120);if(Math.random()<.4){give('kseed');toast('MARCUS SENT YOU STRAIN SEEDS. DON\'T ASK.')}else toast('MARCUS HUNG UP');snd(440,.12,330,'sine',.06)}}}}
const ftA=document.createElement('canvas'),ftB=document.createElement('canvas');
function drawFT(){const f=ft,line=f.lines[f.i],mh=!f.mama&&f.i===4,wh=!f.mama&&f.i===5,hitK=t=>t>.4&&t<2.3?1:0;f.fr++;
 c3Size(H);for(const c of[ftA,ftB])if(c.width!==c3W||c.height!==c3H){c.width=c3W;c.height=c3H;f.fr=0}
 if(f.fr%2===0||!f.a){/* Marcus's end: in the van on a job, or on his couch with the dogs */
  if(f.kp)ftKP(f);else if(f.mama)ftMama(f);else if(f.where==='truck')ftTruck(mh,mh&&hitK(f.t),f.t);else if(f.where==='dogs')ftDogs(mh,mh&&hitK(f.t),f.t);else if(f.atJob)render3D({sc:'out',cam:[VAN[0]+.2,1.2,VAN[1]+3.4,VAN[0]-.45,1.35,VAN[1]+.6,46],stage:()=>{},o:{van:1,hit:mh?hitK(f.t):0,rip:mh&&f.t>1.2?.8:.25}});
  else render3D({sc:'in:marcus',night:hour()>=19,cam:[1.6,1.1,3,3.25,1.35,3,44],stage:()=>{c3Person(3.25,3,-1.5708,Object.assign({},C3MARC,{y:.22,sit:1,arms:mh&&hitK(f.t)?.9:0,up:.3}));
   if(mh&&hitK(f.t))c3Glow(2.85,1.05,3,.22,'#ff9040',.9);if(mh&&f.t>1.2)for(let i=0;i<6;i++){const q=((f.t*.3+i/6)%1);c3Puff(2.8+Math.sin(i*2)*.4,1.3+q*1.6,3+Math.cos(i*1.6)*.4,.15+q*.5,.4*(1-q))}
   DOGS.slice(1,4).forEach((d,i)=>c3Dog(3.1,4.3+i*.7,-1.5,{y:0,col:d.col,col2:d.col2,band:d.band,s:d.s,sit:1}))}});
  ftA.getContext('2d').drawImage(c3cv,0,0);f.a=1}
 else{/* Will's end: the front camera, wherever he is */
  const a=P.ang,sc=inside()?P.scene:'out',y0=inside()?0:c3G(P.x,P.z);
  render3D({sc,cam:[P.x+Math.sin(a)*1.6,y0+1.15,P.z+Math.cos(a)*1.6,P.x,y0+1.35,P.z,46],stage:()=>{faceUp=.35;drawActors(sc,{});faceUp=0;if(wh&&hitK(f.t))c3Glow(P.x+Math.sin(a)*.35,y0+1.05,P.z+Math.cos(a)*.35,.2,'#ff9040',.9);
   if(wh&&f.t>1.2)for(let i=0;i<5;i++){const q=((f.t*.3+i/5)%1);c3Puff(P.x+Math.sin(a)*.4+Math.sin(i*2)*.3,y0+1.3+q*1.5,P.z+Math.cos(a)*.4,.12+q*.4,.4*(1-q))}}});
  ftB.getContext('2d').drawImage(c3cv,0,0)}
 g.imageSmoothingEnabled=true;g.drawImage(ftA,0,0,c3W,c3H,0,0,W,H);
 const pw=92,ph=56,px=W-pw-8,py=H-BOT-ph-8;r('#06050c',px-2,py-2,pw+4,ph+4);if(f.fr>0)g.drawImage(ftB,c3W*.22,c3H*.08,c3W*.56,c3H*.84,px,py,pw,ph);g.imageSmoothingEnabled=false;
 r('#f8e060',px-2,py-2,pw+4,1);text('YOU',px+3,py+2,1,'#fff8e0');
 r('rgba(6,5,12,.6)',0,0,W,18);r('#3aa858',8,6,6,6);text(f.kp?'MOM':f.mama?'MAMA':'MARCUS',18,3,2,f.kp?WHO.KP:f.mama?WHO.MAMA:'#78c8f8');const s=f.tt|0;rtext('FACETIME  '+((s/60)|0)+':'+String(s%60).padStart(2,'0'),W-8,5,1,'#fff8e0');
 caption(line[0]||null,line[1],f.t,null);}
function drawRing(){const t=ring.t,w=200,x=W/2-w/2,y=H-58+Math.round(Math.sin(time*14)*(t%1.3<.4?1.5:0));r('rgba(6,5,12,.9)',x,y,w,40);r('#3aa858',x,y,w,1);
 const fr=ring.from||'MARCUS';r(WHO[fr]||'#78c8f8',x+8,y+8,14,14);text(fr[0],x+11,y+9,2,'#181020',null);text(fr,x+28,y+5,2,'#fff8e0',null);text(ring.urgent?'URGENT FACETIME!':'FACETIME...',x+28,y+18,1,ring.urgent?'#f05868':'#d8d4e8',null);
 const pp=[['a','ANSWER'],['b','DODGE']];prompt(pp,x+w-promptW(pp)-4,y+27);}

/* ---------- the phone ---------- */
const PTABS=['CHAT','J','\u20AA','GOALS','SESH'];
function updatePhone(){const m=menu,NT=PTABS.length;if(pressed('left')){m.tab=(m.tab+NT-1)%NT;m.scroll=0;SFX.blip()}if(pressed('right')){m.tab=(m.tab+1)%NT;m.scroll=0;SFX.blip()}if(hookAny('phoneUpdate',m))return;if(m.tab===4){if(pressed('a')){menu=null;randomSesh();return}if(pressed('b')||pressed('pocket')||pressed('menu')){if(m.back)menu={k:m.back,i:2};else closeMenu()}return}if(m.tab===3){if(pressed('down'))m.scroll=Math.min(ACH.length-goalRows(),(m.scroll||0)+1);if(pressed('up'))m.scroll=Math.max(0,(m.scroll||0)-1);if(pressed('b')||pressed('pocket')||pressed('menu')){if(m.back)menu={k:m.back,i:2};else closeMenu()}return}
 if(pressed('up'))m.scroll=Math.min(Math.max(0,S.chat.length-1),(m.scroll||0)+1);if(pressed('down'))m.scroll=Math.max(0,(m.scroll||0)-1);
 if(pressed('b')||pressed('pocket')||pressed('menu')){if(m.back)menu={k:m.back,i:2};else closeMenu()}}
function drawPhone(){const m=menu,w=224,h=H-12,x=W/2-w/2,y=6;const TH=phoneTheme();r('#181420',x-3,y-3,w+6,h+6);r(TH.bg,x,y,w,h);if(TH.deco)TH.deco(x,y,w,h);r('#3a3050',x+w/2-16,y+3,32,3);
 {const ws=PTABS.map(t=>tw(t,1)+6+3);let i0=0;const fits=i=>{let w2=0;for(let k=i;k<PTABS.length;k++){w2+=ws[k];if(w2>w-12)return k-1}return PTABS.length-1};while(i0<m.tab&&fits(i0)<m.tab)i0++;const i1=fits(i0);let tx=x+6;
  if(i0>0)text('<',x+1,y+10,1,TH.ac,null);if(i1<PTABS.length-1)text('>',x+w-6,y+10,1,TH.ac,null);
  for(let i=i0;i<=i1;i++){const s2=PTABS[i],tw2=ws[i]-3;r(i===m.tab?TH.ac:'#2c2440',tx,y+10,tw2,11);text(s2,tx+3,y+10,1,i===m.tab?'#181020':'#d8d4e8',null);tx+=tw2+3}}
 const top=y+26,bot=y+h-16;if(hookAny('phoneDraw',m,x,y,w,h,top,bot)){text('LEFT/RIGHT: APPS   '+gl('b')+': CLOSE',x+8,y+h-12,1,'#a098b0',null);return}
 if(m.tab===0){/* newest at the bottom, like a real chat */let yy=bot;const msgs=S.chat.slice(0,S.chat.length-(m.scroll||0));
  for(let i=msgs.length-1;i>=0&&yy>top+10;i--){const c=msgs[i],ls=wrapPx(c.text,w-50,1),bh=ls.length*10+13;yy-=bh+3;if(yy<top)break;const mine=c.who==='WILL',bx=mine?x+40:x+6;
   r(mine?TH.me:'#2c2440',bx,yy,w-46,bh);text(c.who+'  '+c.at,bx+4,yy+1,1,WHO[c.who]||'#d8d4e8',null);ls.forEach((l,k)=>text(l,bx+4,yy+11+k*10,1,'#fff8e0',null))}
  if(!S.chat.length)text('NO MESSAGES YET',x+10,top+10,1,'#d8d4e8',null)}
 else if(m.tab===1){text('CALLED A J TODAY',x+10,top+2,1,'#d8d4e8',null);text(String(S.j.today),x+10,top+12,5,'#f8e060',null);text('ALL TIME: '+S.j.total,x+10,top+40,1,'#fff8e0',null);
  text('LATEST REASONS',x+10,top+56,1,'#d8d4e8',null);S.j.log.slice(0,5).forEach((s,i)=>wrapPx('- '+s,w-20,1).slice(0,1).forEach(l=>text(l,x+10,top+68+i*11,1,'#fff8e0',null)))}
 else if(m.tab===3)drawGoals(x,y,w,top);
 else if(m.tab===4){const got=S.seshSpots||{};text('SESH SPOTS '+Object.keys(got).length+' / '+SPOTKEYS.length,x+10,top+2,1,'#f8e060',null);
  SPOTKEYS.forEach((k,i)=>{const yy=top+14+(i%6)*11,xx=x+10+((i/6)|0)*104;r(got[k]?'#3aa858':'#2c2440',xx,yy+1,6,6);text(SPOTS[k].n,xx+9,yy-1,1,got[k]?'#fff8e0':'#6a6078',null)});
  r('#3aa858',x+10,top+84,w-20,14);text(gl('a')+': CALL A RANDOM SESH',x+16,top+85,1,'#ffffff',null)}
 else{text('SHEKELS',x+10,top+2,1,'#d8d4e8',null);text('₪ '+S.shek,x+10,top+12,5,'#f8e060',null);text('SELL FROM YOUR POCKET ('+gl('y')+')',x+10,top+42,1,'#fff8e0',null);
  Object.keys(PRICE).slice(0,Math.max(3,Math.floor((H-110)/10))).forEach((k,i)=>{text(ITEMS[k].n,x+10,top+56+i*10,1,'#d8d4e8',null);rtext('₪ '+PRICE[k],x+w-10,top+56+i*10,1,'#f8e060',null)})}
 text('LEFT/RIGHT: APPS   '+gl('b')+': CLOSE',x+8,y+h-12,1,'#a098b0',null);}

/* ---------- the cookout bake-out ---------- */
function bakeout(){S.min+=45;S.stats.bakes=(S.stats.bakes||0)+1;['MARCUS','ERIN'].forEach(id=>addHeart(id,1));
 cut=mkCut(CUTS.bakeout(),()=>{give('snack',2);chill=Math.min(240,chill+140);toast('+2 SNACKS. GOOD NIGHT.')});}
CUTS.bakeout=()=>{const gx=20.6,gz=-14.4,cam=t=>{const a=.35+t*.05;return[gx+Math.cos(a)*5.4,2.4,gz+Math.sin(a)*5.4,gx-.8,1,gz+.6,48]},
 stage=t=>{c3Person(gx-.6,gz+.4,1.2,Object.assign({},C3MARC,{arm:.6+Math.sin(t*4)*.4}));c3Person(gx-1.6,gz+1.6,2.2,Object.assign({},C3ERIN,{up:.1}));c3Person(gx-2.4,gz+.6,1.6,Object.assign({},WILL_LOOK,{up:.1}));
  for(let i=0;i<5;i++){const q=((t*.3+i/5)%1);c3Puff(gx+Math.sin(i*2)*.2,1.2+q*2,gz,.15+q*.5,.4*(1-q))}c3Glow(gx,1.05,gz,.5,'#ff9040',.5);
  DOGS.slice(1).forEach((d,i)=>{const a=i*1.05;c3Dog(gx-1.6+Math.cos(a)*2.3,gz+.4+Math.sin(a)*1.6,a+3.6,{col:d.col,col2:d.col2,band:d.band,s:d.s,sit:i%2,walk:i%2?0:t,up:.25})})},
 sh=(who,s)=>({cap:[who,s],env:hour()<19.3?'gold':'dusk',cam,stage});
 return[sh('',"COOKOUT BAKE-OUT. Marcus's yard, the grill going, six dogs on high alert."),sh('MARCUS',"Burgers in one hand, rig in the other. See one, send one. Then eat one."),
  sh('ERIN',"These are actually really good, Marcus."),sh('MARCUS',"I supervise the grill AND the vibes. ...Will, you took a small one. J."),
  sh('',"PRINCE takes a burger right off the plate. Nobody stops him. Nobody could."),sh('',"CHEECH has been lying under the table the whole time. He seems very relaxed.")];};

const goalRows=()=>Math.max(3,Math.floor((H-64)/20)); /* the phone's goals list fits the screen it's on */
