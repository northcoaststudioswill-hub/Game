/* =====================================================================
   FEEL: people walk to where they're going (through the gates to the
   backyards, in and out of doors) instead of popping there; they wave and
   greet you, stop and chat with each other, sit on benches and stumps;
   faces change (red eyes after a sesh, sleepy after midnight, Louie's
   side-eye) and little emotes pop over heads; sitting and standing are
   smooth, Louie hops up on the couch next to you, and Louie follows better
   (around furniture, at the new walk speed; hold Y to make him stay).
   ===================================================================== */
/* ---------- walking, not popping ---------- */
const HOMEOF={ERIN:'home',MARCUS:'marcus',SAV:'sav',RANGER:'ranger'};
const doorOut=hid=>[HB[hid].x,HFRONT+.9],DOORIN=[5.5,6.2];
const inYardZ=z=>z<YARD0+.3,yardHouse=x=>HOUSES.find(h=>x>h.x-5.6&&x<h.x+(h.ye||5.5)+.1);
function streetPath(x0,z0,x1,z1){const P2=[],h0=inYardZ(z0)?yardHouse(x0):null,h1=inYardZ(z1)?yardHouse(x1):null;
 if(h0&&h0===h1){P2.push([x1,z1]);return P2}
 if(h0)P2.push([h0.x+4.4,YARD0-1],[h0.x+4.4,YARD0+.6],[h0.x+3.25,-4.4]);
 if(h1)P2.push([h1.x+3.25,-4.4],[h1.x+4.4,YARD0+.6],[h1.x+4.4,YARD0-1]);
 {const L0=zoneAt(x0,z0)==='lot',L1=zoneAt(x1,z1)==='lot';if(L0&&!L1)P2.unshift([-22,6.4],[-22,4.2]);if(L1&&!L0)P2.push([-22,4.2],[-22,6.4])}
 P2.push([x1,z1]);
 /* step round the Lantern and Thornback */
 const out=[];let px=x0,pz=z0;for(const q of P2){for(const [cx,cz,rr] of[[LANTERN[0],LANTERN[1],2.2],[THORN[0],THORN[1],2.8]]){const dx=q[0]-px,dz=q[1]-pz,L=Math.hypot(dx,dz)||1,t=clamp(((cx-px)*dx+(cz-pz)*dz)/(L*L),0,1),ex=px+dx*t-cx,ez=pz+dz*t-cz,d=Math.hypot(ex,ez);
  if(d<rr&&t>0&&t<1){const k=(rr+.4)/(d||.01);out.push([cx+ex*k,cz+ez*k])}}out.push(q);px=q[0];pz=q[1]}return out;}
const pathLen=(x,z,L)=>{let s=0;for(const p of L){if(p.length===2){s+=Math.hypot(p[0]-x,p[1]-z);x=p[0];z=p[1]}}return s};
function someoneSees(sc){if(!P)return false;for(const Q of[P,...(coop&&PLAYERS?otherPlayers():[])])if(Q.scene===sc)return true;return false;}
function planRoute(n,p){const tsc=p?p[0]:'away',tx=p?p[1]:0,tz=p?p[2]:0,R2=[];
 const tele=()=>{n.route=[];n.sc=tsc;if(p){n.x=n.hx=tx;n.z=n.hz=tz}};
 if(n.id==='DEREK'||!(someoneSees('out')||someoneSees(n.sc)||someoneSees(tsc)))return tele();
 let x=n.x,z=n.z,sc=n.sc;const home=HOMEOF[n.id];
 const leave=()=>{if(sc.startsWith('in:')){const d=doorOut(sc.slice(3));R2.push([DOORIN[0],DOORIN[1]],{sc:'out',x:d[0],z:d[1]});x=d[0];z=d[1];sc='out'}else if(sc==='away'){const d=home?doorOut(home):[6,-1.2];R2.push({sc:'out',x:d[0],z:d[1]});x=d[0];z=d[1];sc='out'}};
 if(tsc===sc&&sc!=='away'){if(sc==='out')R2.push(...streetPath(x,z,tx,tz));else R2.push([tx,tz])}
 else if(tsc==='away'){if(sc==='out'){const d=home?doorOut(home):[44,-1.2];R2.push(...streetPath(x,z,d[0],d[1]),{sc:'away'})}else R2.push({sc:'away'})}
 else if(tsc.startsWith('in:')){if(sc==='away'&&!someoneSees('out')){return tele()}leave();const d=doorOut(tsc.slice(3));R2.push(...streetPath(x,z,d[0],d[1]),{sc:tsc,x:DOORIN[0],z:DOORIN[1]},[tx,tz])}
 else{leave();R2.push(...streetPath(x,z,tx,tz))}
 if(pathLen(n.x,n.z,R2)>48)return tele();
 n.route=R2;n.hx=p?tx:n.hx;n.hz=p?tz:n.hz;n.seat=null;}
people=function(sc){const out=[],eh=typeof heroErin==='function'&&heroErin();for(const id in SCHED){if((coop||eh)&&id==='ERIN')continue;if(id==='WILL'&&!eh)continue;let n=npc[id];
  if(!n){const p=SCHED[id](hour(),S.day);n=npc[id]={id,sc:p?p[0]:'away',x:p?p[1]:0,z:p?p[2]:0,hx:p?p[1]:0,hz:p?p[2]:0,t:R(1,4),ang:Math.PI,mv:0,walk:0,route:[],key:p?p.join(','):'away'}}
  if(n.sc===sc)out.push(n)}
 for(const Q of coop&&PLAYERS?[P,...otherPlayers()]:eh?[P]:[])if(Q.who==='ERIN'&&Q.scene===sc)out.push({id:'ERIN',player:1,sc,x:Q.x,z:Q.z,hx:Q.x,hz:Q.z,ang:Q.ang,mv:0,walk:0});return out;};
function routeTick(dt){const h=hour(),d=S.day,eh=typeof heroErin==='function'&&heroErin();for(const id in SCHED){if((coop||eh)&&id==='ERIN')continue;if(id==='WILL'&&!eh)continue;const n=npc[id];if(!n)continue;const p=SCHED[id](h,d),key=p?p.join(','):'away';
 if(n.key!==key){n.key=key;planRoute(n,p)}
 if(n.say){n.say.t-=dt;if(n.say.t<=0)n.say=null}if(n.wave>0)n.wave-=dt;if(n.emo){n.emo.t-=dt;if(n.emo.t<=0)n.emo=null}
 if(!n.route||!n.route.length)continue;const st=n.route[0];
 if(!Array.isArray(st)){n.route.shift();if(st.sc==='away'){n.sc='away';continue}n.sc=st.sc;n.x=st.x;n.z=st.z;continue}
 if(n.id==='MARCUS'&&typeof marcusMowing==='function'&&marcusMowing())continue;
 const dx=st[0]-n.x,dz=st[1]-n.z,l=Math.hypot(dx,dz),sp=(n.id==='RUBY'?2.6:2.3)*dt;if(l<=sp+.02){n.x=st[0];n.z=st[1];n.route.shift();if(!n.route.length){n.mv=0;n.tx=undefined}}else{n.x+=dx/l*sp;n.z+=dz/l*sp;n.ang=Math.atan2(dx,dz);n.mv=1;n.walk+=dt}}}
const travelling=n=>!!(n.route&&n.route.length);

/* ---------- seats: the crew sits too ---------- */
const OSEATS=[[-2.6,8.8,1.5708,.14],[6.6,6.6,-.9,.14],[5.6,-13,0,.14],[-22.6,-13,1.2,.06],[-19.4,-13.2,-1.4,.06],[-13.4,-9.4,0,.14],[-14.1,-9.4,0,.14],[-35,-14.6,1.5708,.06],[-33,-14.6,-1.5708,.06]];
const seatTaken=(s,me)=>(P&&P.sit&&Math.hypot(P.x-s[0],P.z-s[1])<.4)||Object.values(npc).some(q=>q!==me&&q.seat===s);
function seatFor(n){if(n.sc!=='out'||travelling(n)||asleep(n.id,hour()))return null;const hb=Math.floor(hour());const r2=((n.id.charCodeAt(0)*31+hb*17+S.day*7)%10)/10;if(r2>.6)return null;
 let best=null,bd=2.9;for(const s of OSEATS){const dd=Math.hypot(n.hx-s[0],n.hz-s[1]);if(dd<bd&&!seatTaken(s,n)){bd=dd;best=s}}return best;}

/* ---------- greetings, chatter, dogs saying hi ---------- */
const GREET={ERIN:["Hey, babe!","Hi, you.","There he is."],MARCUS:["BRO. Will!","Yo! J! I mean Will.","Bro, perfect timing."],SAV:["Yo, Will. You good?","Will. Hydrate.","My guy."],RANGER:["Will.","Morning, Will.","Evening."],
 MAMA:["WILL!!","Oh good, it's you.","Will. Coffee. Please."],RUBY:["WILL! WILL! WILL!","HI!","...Hi."],DEREK:["...Hey.","Will."],THORNBACK:["...mm? Oh. Hello, little keeper.","...zzz... Oh. It's you."]};
const GREET_E={MARCUS:["Erin! Don't tell him I said that.","Erin. Erin. Big idea."],SAV:["Erin. Love the garden."],RANGER:["Erin."],MAMA:["ERIN!! Hi, sweetie."],RUBY:["ERIN!"],DEREK:["...Hi, Erin."]};
const CHATTER={'ERIN|MARCUS':[["MARCUS","Erin. Erin. What if the garden was a business."],["ERIN","It's a garden, Marcus."]],'MARCUS|SAV':[["MARCUS","Sav. Bro. Lazy river. Hear me out."],["SAV","Hydrate, Marcus."]],
 'ERIN|SAV':[["SAV","Your garden's actually nice. Normal nice."],["ERIN","Thank you! You're the only one who says that."]],'MARCUS|RANGER':[["RANGER","Your dogs were in my woodpile."],["MARCUS","They were inspecting it, bro. Free of charge."]],
 'ERIN|RANGER':[["RANGER","Saw a fox by your beds."],["ERIN","Louie's going to be SO mad."]],'RANGER|SAV':[["SAV","You ever think about selling the cabin?"],["RANGER","No."]],
 'ERIN|MAMA':[["MAMA","Is there coffee. Tell me there's coffee."],["ERIN","There's always coffee for you."]],'MAMA|MARCUS':[["MARCUS","Mama! Big idea."],["MAMA","I have been up since four. No."]],
 'MAMA|SAV':[["SAV","You good? For real?"],["MAMA","No. But thank you for asking. Nobody asks."]],'ERIN|RUBY':[["RUBY","ERIN! Look! LOOK!"],["ERIN","I'm looking! It's a... rock. A great rock."]],'MARCUS|RUBY':[["RUBY","BIG RED GUY!"],["MARCUS","That's Thornback. I'm Marcus. ...Okay, sure."]],
 'RANGER|RUBY':[["RUBY","Are you a bear?"],["RANGER","...Sometimes."]],'MAMA|RUBY':[["MAMA","Ruby. Inside voice."],["RUBY","THIS IS MY INSIDE VOICE."]],'MAMA|RANGER':[["RANGER","Ma'am."],["MAMA","Finally. Manners."]]};
let chatT=6;
function chatterTick(dt){chatT-=dt;if(chatT>0)return;chatT=R(10,18);if(P.scene!=='out')return;const L=people('out').filter(n=>!n.player&&n.id!=='DEREK'&&!travelling(n)&&!asleep(n.id,hour())&&Math.hypot(n.x-P.x,n.z-P.z)<16);
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.hypot(a.x-b.x,a.z-b.z)>6.5)continue;const k=[a.id,b.id].sort().join('|'),lines=CHATTER[k];if(!lines)continue;
  const by={[a.id]:a,[b.id]:b};a.ang=Math.atan2(b.x-a.x,b.z-a.z);b.ang=Math.atan2(a.x-b.x,a.z-b.z);a.chat=b.chat=4.5;lines.forEach(([w,s],li)=>later(()=>{if(by[w])by[w].say={s,t:2.4}},li*2300));return}}
let dogHiT=0;
function dogsHi(dt){dogHiT-=dt;const L=dogs[0];if(dogHiT>0||L.scene!=='out'||P.scene!=='out')return;for(const d of dogs){if(d===L||d.scene!=='out'||d.lost)continue;if(Math.hypot(d.x-L.x,d.z-L.z)<1.3){dogHiT=25;L.say={s:'*sniff*',t:1.6};d.say={s:'*sniff*',t:1.6};L.hold=1.4;d.st='sit';d.t=2;d.ang=Math.atan2(L.x-d.x,L.z-d.z);L.ang=Math.atan2(d.x-L.x,d.z-L.z);
  if(d.id==='prince')later(()=>{d.say={s:'HMPH.',t:1.4}},1300);else if(d.id==='cheech')later(()=>{d.say={s:'zzz',t:1.4}},1300);break}}}
function greetTick(){const who=P.who||'WILL';for(const n of people(P.scene)){if(n.player)continue;const d=Math.hypot(n.x-P.x,n.z-P.z);
 if(d>6)n.greeted=0;else if(d<3.2&&!n.greeted&&!asleep(n.id,hour())&&!travelling(n)){n.greeted=1;if(n.lastGreet&&time-n.lastGreet<40)continue;n.lastGreet=time;n.wave=1.3;const pool=who==='ERIN'?GREET_E[n.id]:GREET[n.id];if(pool&&!n.say)n.say={s:pick(pool),t:1.8};if(!n.seat){n.ang=Math.atan2(P.x-n.x,P.z-n.z)}}}}
on('tick',dt=>{routeTick(dt);greetTick();chatterTick(dt);dogsHi(dt);for(const n of people(P.scene)){if(!n.player)n.seat=seatFor(n)}});

/* ---------- emotes and faces ---------- */
function emote(id,k,t){const n=npc[id];if(n)n.emo={k,t:t||2};}
function eyesOf(id){if(S&&S.red&&S.red[id]>S.min)return 'red';if(id==='WILL'&&chill>90)return 'red';if(hour()>=24)return 'sleepy';return undefined;}
const jCall0=jCall;jCall=function(r2){jCall0(r2);emote('MARCUS','J',2.4)};
on('talk',id=>{if(!S.talked[id])later(()=>emote(id,'heart',2),100)});
const genSesh1=genSesh;genSesh=function(spot,crew,after){genSesh1(spot,crew,after);const r2=S.red||(S.red={});crew.forEach(id=>r2[id]=S.min+180)};
function emoIcon(k,x,y){x=Math.round(x);y=Math.round(y);r('#181020',x-6,y-12,13,12);r('#fff8e0',x-5,y-11,11,10);
 if(k==='heart')heartIcon(x-2,y-8);else if(k==='J')text('J',x-2,y-13,1,'#e23b5e',null);else if(k==='zzz')text('z',x-3,y-13,1,'#6878c8',null);else if(k==='sweat'){r('#48a0f0',x-1,y-9,3,5);r('#48a0f0',x,y-10,1,1)}else if(k==='!')text('!',x-1,y-13,1,'#e8a020',null);else if(k==='note')text('♪',x-3,y-13,1,'#a070e8',null);}
on('overlay',()=>{for(const n of people(P.scene)){if(n.player)continue;let k=n.emo&&n.emo.k;if(!k&&P.scene!=='out'&&asleep(n.id,hour()))k='zzz';if(!k&&n.id==='MARCUS'&&typeof marcusMowing==='function'&&marcusMowing())k='sweat';if(!k&&n.id==='SAV'&&P.scene==='in:sav'&&hour()>=18&&hour()<21)k='note';if(!k)continue;
 if(Math.hypot(n.x-P.x,n.z-P.z)>12)continue;const sx=n.seat?n.seat[0]:n.x,sz=n.seat?n.seat[1]:n.z,q=proj(sx,(n.seat?1.6:2.2)+(P.scene==='out'?c3G(sx,sz):0),sz);if(q&&!(n.say&&n.say.t>0))emoIcon(k,q[0],q[1])}});

/* ---------- smooth sitting, seats facing the right way ---------- */
const SEATY={couch:.24,bench:.14,stump:.06,rocker:.12,beanbag:-.02,oldcouch:.14};
on('use',o=>{if(!(o.k in SEATY))return false;let ang=P.ang;if(o.k==='couch')ang=-1.5708;else if(o.k==='bench'){const s=OSEATS.find(s2=>Math.hypot(s2[0]-o.x,s2[1]-o.z)<.5);ang=s?s[2]:0}else if(o.k==='oldcouch')ang=0;else if(o.k==='rocker')ang=.37;
 if(o.k==='bench'&&OSEATS.some(s=>Math.hypot(s[0]-o.x,s[1]-o.z)<.5&&seatTaken(s,null)&&!(P.sit)))return say(null,'Somebody\'s sitting there.'),true;
 P.sit={x:o.x,z:o.z,y:SEATY[o.k],k:o.k};P.sitY=SEATY[o.k];P.x=o.x-(o.k==='couch'?.05:0);P.z=o.z;P.ang=ang;P.sitK=P.sitK||0;SFX.blip();return true});
on('playerTick',dt=>{const tgt=P.sit?1:0;P.sitK=(P.sitK||0)+(tgt-(P.sitK||0))*Math.min(1,dt*9);if(P.sit&&P.sit.y!==undefined)P.sitY=P.sit.y;return false});
/* Louie hops up on the couch next to you */
on('tick',()=>{const L=dogs[0];if(P.sit&&P.sit.k==='couch'&&L.scene===P.scene&&!L.stay){const z2=P.z+.85<4.8?P.z+.85:P.z-.85;L.x=P.x+.02;L.z=z2;L.ny=.5;L.ang=-1.5708;L.hold=.5;L.st='sit';L.couch=1;if(!S.talked.louieHop){S.talked.louieHop=1;L.say={s:'*hop*',t:1.4}}}
 else if(L.couch){L.couch=0;L.ny=undefined;if(P.scene===L.scene){L.x=P.x+.8;L.z=P.z+.6}}});

/* ---------- Louie follows better ---------- */
function steerMove(d,ux,uz,s){const tries=[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3],sd=d.side||1;for(const a0 of tries){const a=a0*sd,vx=ux*Math.cos(a)-uz*Math.sin(a),vz=ux*Math.sin(a)+uz*Math.cos(a);
  if(!blocked(d.x+vx*.45,d.z+vz*.45)){tryMove(d,vx*s,vz*s);if(a0!==0)d.side=a0>0?sd:-sd;return}}tryMove(d,ux*s,uz*s);}
/* hold Y: Louie stays. Tap Y: Louie comes. */
function louieY(dt){if(held.y){P.yT=(P.yT||0)+dt;if(P.yT>=.5&&!P.yDone){P.yDone=1;const L=dogs[0];if(L.scene===P.scene){L.stay={sc:P.scene};L.st='sit';L.mv=0;L.say={s:'...fine.',t:2};SFX.blip();toast('LOUIE IS STAYING. TAP '+gl('y')+' TO CALL HIM.')}}}
 else{if(P.yT>0&&P.yT<.5)callLouie();P.yT=0;P.yDone=0}}
const callLouie1=callLouie;callLouie=function(){const L=dogs[0];if(L.stay){L.stay=null;toast('LOUIE IS COMING. EVENTUALLY.')}callLouie1()};
let louieStuck=0;on('tick',dt=>{const L=dogs[0];if(L.scene!==P.scene||L.stay||L.hold>0||L.couch||L.nap)return;const l=Math.hypot(L.x-P.x,L.z-P.z);if(l>2.6&&L.mv&&(L.lx!==undefined)&&Math.hypot(L.x-L.lx,L.z-L.lz)<dt*.6)louieStuck+=dt;else louieStuck=0;L.lx=L.x;L.lz=L.z;
 if(louieStuck>1.2){louieStuck=0;const a=P.ang+Math.PI;L.x=P.x+Math.sin(a)*.9;L.z=P.z+Math.cos(a)*.9;if(blocked(L.x,L.z)){L.x=P.x;L.z=P.z}}});
on('load',()=>{if(dogs[0])dogs[0].stay=null});
ACH.push(['STAY','Tell Louie to stay',()=>!!(dogs[0]&&dogs[0].stay),5]);
