/* =====================================================================
   OUTDOOR CAT — rules
   An extraction game with claws instead of guns.

   HOME is safe: talk to Will, Erin, Louie, Marcus (over the fence) and
   the Crow for missions, spend skill points at the scratching post,
   look at the stash, decorate the yard, and walk out of the gate.

   OUTSIDE you search bins, porches, feeders and dumpsters and fight or
   sneak past squirrels, alley cats, crows, raccoons and one dog. You
   can only carry so much. Nothing counts until you get it home: walk
   onto a way home and hold still. Get knocked out and everything in
   your mouth stays out there. Day turns to dusk, then night, and night
   belongs to the raccoons.
   ===================================================================== */
'use strict';
let HSTOP=0; /* a few frozen frames when a claw lands */
let state='splash',time=0,HIT=[],RUN=null,joinMsg='',joinT=0;
const NET={client:false,host:false};function netPoll(){}  /* the shared input layer asks; this game is offline */

/* ---------------- sound ---------------- */
let ac=null;
function audioWake(){try{if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(AC)ac=new AC()}if(ac&&ac.state==='suspended')ac.resume()}catch(e){}}
function snd(f,d=.08,f2=0,type='square',vol=.045){if(!ac)return;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
 ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d=.05,vol=.2,freq=2000,type='highpass'){if(!ac)return;try{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),ga=ac.createGain();s.buffer=b;fl.type=type;fl.frequency.value=freq;ga.gain.value=vol*.5;s.connect(fl);fl.connect(ga);ga.connect(ac.destination);s.start()}catch(e){}}
/* music: a small tune that makes itself up, in a mood that follows what is going on:
   MENU (the lighthouse theme), YARD (bright), DAY / DUSK / NIGHT out on the street, INSIDE (a music box), CHASE (when
   two paws of heat are on you or something is after you: fast and minor), TOGETHER (Play Together: two voices),
   HALLOWEEN (a spooky minor waltz). One tick every 150ms; each mood plays every 1, 2 or 4 ticks. */
let musT=null,musI=0,musMood='';
const MOODS={menu:{div:3,sc:[392,440,523,587,659,784,880,1046],pat:[0,4,2,4,1,4,2,5],wave:'sine',dec:1.1,bass:[0,3,4,1],vol:.02},
 yard:{div:2,sc:[262,294,330,392,440,523,587,659],pat:[0,2,4,2,5,4,2,1,0,2,4,7,5,4,2,4],wave:'triangle',dec:.42,bass:[0,3,4,3],vol:.022},
 day:{div:2,sc:[262,294,330,392,440,523,587,659],pat:[0,2,4,2,5,4,2,1,0,2,4,7,5,4,2,4],wave:'triangle',dec:.42,bass:[0,3,4,3],vol:.022},
 dusk:{div:2,sc:[220,262,294,330,392,440,523,587],pat:[0,2,4,2,5,4,2,1,0,2,4,7,5,4,2,4],wave:'triangle',dec:.5,bass:[0,3,4,3],vol:.02},
 night:{div:4,sc:[110,131,147,165,196,220,262,294],pat:[0,2,4,2,5,4,2,1],wave:'sine',dec:1.2,bass:[0,3,4,3],vol:.022},
 inside:{div:3,sc:[523,587,659,784,880,1046,1175,1318],pat:[0,2,4,7,4,2,5,3,1,3,5,7],wave:'sine',dec:.9,bass:null,vol:.014},
 chase:{div:1,sc:[220,247,262,294,330,349,392,440],pat:[0,0,3,0,5,0,3,4,0,0,3,0,6,5,4,3],wave:'square',dec:.12,bass:[0,0,5,4],vol:.012},
 party:{div:2,sc:[294,330,370,440,494,587,659,740],pat:[0,4,2,5,4,7,5,2,0,4,2,5,7,5,4,2],wave:'triangle',dec:.36,bass:[0,4,5,3],vol:.02,two:1},
 halloween:{div:3,sc:[196,208,247,262,294,311,370,392],pat:[0,3,2,0,6,5,3,2],wave:'triangle',dec:.8,bass:[0,5,6,5],vol:.02}};
function musMoodNow(){if(state==='splash'||state==='menu'||state==='lobby'||state==='settings'||state==='credits'||state==='keys'||state==='cat')return'menu';
 if(!RUN||!(state==='raid'||state==='pause'))return'yard';
 if(heatLv()>=2||catcherNear()||RUN.foes.some(e=>!e.dead&&e.al&&e.mad>0&&Math.hypot(e.x-C.x,e.y-C.y)<120))return'chase';
 if(RUN.inside)return'inside';if(coop())return'party';if(RUN.today==='halloween'&&dusk())return'halloween';return night()?'night':dusk()?'dusk':'day'}
function musNote(f,t,w,v,dec){const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dec);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dec+.05)}
function musStart(){if(musT)return;let tick=0;musT=setInterval(()=>{try{if(!ac||SV.mus===0||document.hidden||state==='title')return;
  const md=musMoodNow();if(md!==musMood){musMood=md;musI=0}const Mo=MOODS[md];if((tick++)%Mo.div)return;const i=musI++,t=ac.currentTime;
  /* a note (or a rest, -1), a second voice, the bass (its own wave and length if the mood says), the storm's rumble */
  const pv=Mo.pat[i%Mo.pat.length];if(pv>=0){const n=Mo.sc[(pv+((i>>4)%3===2?1:0))%8];musNote(n,t,Mo.wave,Mo.vol,Mo.dec)}
  if(Mo.two&&i%2&&pv>=0)musNote(Mo.sc[(Mo.pat[(i+3)%Mo.pat.length]+2+8)%8]/2,t,'sine',Mo.vol*.8,Mo.dec);
  if(Mo.bass&&i%(Mo.bstep||4)===0)musNote(Mo.sc[Mo.bass[Math.floor(i/(Mo.bstep||4))%Mo.bass.length]]/2,t,Mo.bw||(md==='chase'?'sawtooth':'sine'),Mo.vol*(Mo.bv||(md==='chase'?1:1.5)),Mo.bd||(md==='chase'?.25:1.1));
  if(Mo.rumble&&i%16===0)noise(2.4,.05,80,'lowpass')}catch(e){}},150)}
/* the cat's name and words in what people say. {name} {he} {He} {him} {his} {boy} {Handsome} */
function cf(s){const c=SV.cat||{name:'KITTY'},g=c.girl,nm=c.name?c.name[0]+c.name.slice(1).toLowerCase():'Kitty';
 return s.replace(/\{name\}/g,nm).replace(/\{He\}/g,g?'She':'He').replace(/\{he\}/g,g?'she':'he').replace(/\{him\}/g,g?'her':'him').replace(/\{his\}/g,g?'her':'his').replace(/\{boy\}/g,g?'girl':'boy').replace(/\{Handsome\}/g,g?'Gorgeous':'Handsome')}
const honk=()=>{snd(380,.16,300,'sawtooth',.035);setTimeout(()=>snd(360,.2,270,'sawtooth',.035),170)};
const meow=()=>{snd(720,.22,430,'triangle',.07);snd(1440,.18,900,'sine',.02)};

/* ---------------- save ---------------- */
const SAVEKEY='outdoorcat-v1';
function newCat(){const old=SV,name=old.cat&&old.cat.name||'THE CAT',f=freshSave();f.deco=old.deco;f.nb=old.nb;f.stats.trips=old.stats.trips;f.lost=(old.lost||[]).concat([name]);
 f.deco.owned.stone=1;SV=f;svSave();catOpen(true);say('WILL AND ERIN BROUGHT HOME A NEW CAT. THE YARD REMEMBERS '+name+'.',5,'#c8c8d0')}
function freshSave(){const m={};for(const w in MISSIONS)m[w]={ix:0,given:false,prog:0};
 return{v:1,cat:null,xp:0,lvl:1,skills:{},stash:{},m,deco:{owned:{},placed:[]},stats:{trips:0,home:0,ko:0,kills:{},best:0}}}
let SV=freshSave();
function svLoad(){try{const s=JSON.parse(localStorage.getItem(SAVEKEY)||'null');if(s&&s.v===1){const f=freshSave();SV=Object.assign(f,s);for(const w in MISSIONS)if(!SV.m[w])SV.m[w]={ix:0,given:false,prog:0}}}catch(e){}nbUnlocks()}
function svSave(){try{localStorage.setItem(SAVEKEY,JSON.stringify(SV))}catch(e){}}
const has=id=>!!SV.skills[id];
function nodeOf(id){for(const br of TREE)for(const n of br.nodes)if(n.id===id)return n;return null}
function ptsLeft(){let s=0;for(const id in SV.skills)if(SV.skills[id])s+=nodeOf(id).cost;return SV.lvl-1-s}
function stashN(it){return SV.stash[it]||0}
/* a yard you have made your own is a cat that sleeps well: every decoration out in the yard is +2 health */
const comfort=()=>SV.deco.placed.length*2;
function catStats(){const ts=SV.trSets||{};return{hp:CATBASE.hp+comfort()+(ts[2]?10:0),spd:CATBASE.spd*(has('quick')?1.12:1),claw:CATBASE.claw*(1+(has('sharp')?.3:0)+(has('razor')?.3:0)),
 pack:CATBASE.pack+(has('pockets')?2:0)+(has('packrat')?3:0)+(ts[0]?1:0),pounceCd:CATBASE.pounceCd*(has('quick')?.7:1),charges:has('double')?2:1,
 trapCap:has('trap')?(has('trapper')?4:2):0,ambush:has('ambush')?4:2,search:has('nose')?.65:1}}
/* XP always counts, even from a trip that ended badly */
function addXP(n){SV.xp+=n;let up=0;while(SV.xp>=xpFor(SV.lvl)){SV.xp-=xpFor(SV.lvl);SV.lvl++;up++}return up}

/* ---------------- missions ---------------- */
/* a favour is made up when someone's own missions run out, from what they like, the same one until it is done */
function favor(who){const s=SV.m[who],L=FAVORS[who],f=L[(s.ix*7+who.length)%L.length],I=ITEMS[f[0]],T=FAVORTALK[who],num=f[1];
 const fill=l=>l.replace('{n}',String(num)).replace('{i}',num>1&&!/S$|CATNIP$/.test(I.n)?I.n+'S':I.n);
 return{id:'fav'+who+s.ix,n:'A FAVOR',k:'bring',it:f[0],num,xp:Math.round(I.v*num*1.4),fav:true,ask:T[0].map(fill),done:T[1].map(fill)}}
const here=who=>!!MISSIONS[who]&&(who!=='OPIE'||!!SV.opie);
const mis=who=>!here(who)?null:MISSIONS[who][SV.m[who].ix]||favor(who);
function misReady(who){const m=mis(who),s=SV.m[who];if(!m||!s.given)return false;if(m.k==='bring')return stashN(m.it)>=m.num;return s.prog>=(m.num||1)}
function misProg(who){const m=mis(who),s=SV.m[who];if(!m)return'';const n=m.num||1;return(m.k==='bring'?Math.min(n,stashN(m.it)):Math.min(n,s.prog))+'/'+n}
function misCount(kind,key){for(const who in MISSIONS){const m=mis(who),s=SV.m[who];if(!m||!s.given||m.k!==kind)continue;if(kind==='kill'&&m.foe!==key)continue;if(kind==='find'&&m.it!==key)continue;s.prog++}}
/* a one-line list of what is open, for the pause and head-out screens */
function misList(){const out=[];for(const who in MISSIONS){const m=mis(who),s=SV.m[who];if(m&&s.given)out.push({who,n:m.n,p:misProg(who),ok:misReady(who),hint:misHint(m)})}return out.concat(nbMisList())}
const plural=(s,n)=>n>1&&!/S$|CATNIP$/.test(s)?s+'S':s;
function misHint(m){if(m.k==='bring')return'Bring home '+m.num+' '+plural(ITEMS[m.it].n,m.num);if(m.k==='find')return'Find '+ITEMS[m.it].n+' and bring it home';if(m.k==='kill')return'Chase off '+(m.num>1?m.num+' '+plural(FOES[m.foe].n,m.num):FOES[m.foe].n);if(m.k==='night')return'Come home after dark';return'Go out and come home'}

/* ---------------- the cat ---------------- */
let C={x:160,y:70,ax:0,ay:1,hp:60,mv:false,sneak:false,swing:0,swingD:.26,combo:0,comboT:0,hitAt:-1,dashT:0,dashCd:0,charges:1,inv:0,hurt:0,hissCd:0,hissA:0,cheer:0,down:false};
let IN={mx:0,my:0};
function readIn(){let mx=0,my=0;const o={};for(const b of BTN){o[b]=false;o['p'+b]=false}
 for(const id in DEV){const d=DEV[id];if(Math.hypot(d.mx,d.my)>Math.hypot(mx,my)){mx=d.mx;my=d.my}for(const b of BTN){if(d.cur[b])o[b]=true;if(d.pr[b])o['p'+b]=true}}
 const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}o.mx=mx;o.my=my;return o}
function moveCat(M,dt,spd){if(C.vaultT>0){C.vaultT-=dt;C.mv=true;return}   /* in the air over something (its own clock, not the picture's) */
 const l=Math.hypot(IN.mx,IN.my),want=l>.12,mag=Math.min(1,l);const tx=want?IN.mx/l*spd*mag:0,ty=want?IN.my/l*spd*mag:0;
 C.vx=C.vx||0;C.vy=C.vy||0;
 /* turning hard: most of the speed comes round with you (a cat pivots), the rest bleeds off */
 const k=Math.min(1,dt*(want?(C.vx*tx+C.vy*ty<0?MOVE.turn:MOVE.acc):MOVE.dec));C.vx+=(tx-C.vx)*k;C.vy+=(ty-C.vy)*k;
 if(!want&&Math.hypot(C.vx,C.vy)<4){C.vx=0;C.vy=0}
 if(want){C.ax=IN.mx/l;C.ay=IN.my/l}
 const x0=C.x,y0=C.y;C.x+=C.vx*dt;C.y+=C.vy*dt;mapCollide(M,C,5,state==='raid'&&C.sneak);
 /* what the wall took away, the cat does not keep pushing into */
 if(dt>0){const ax=(C.x-x0)/dt,ay=(C.y-y0)/dt;if(Math.abs(ax)<Math.abs(C.vx)*.5)C.vx=ax;if(Math.abs(ay)<Math.abs(C.vy)*.5)C.vy=ay}
 C.mv=want||Math.hypot(C.vx,C.vy)>10;
 /* pushing into something hoppable: over it */
 if(want&&state==='raid'&&RUN&&!RUN.inside&&!C.up&&!C.down&&!isDog(C)&&!C.mouth&&!C.sneak){const moved=Math.hypot(C.x-x0,C.y-y0),meant=spd*mag*dt;
  if(moved<meant*.35){C.pushT=(C.pushT||0)+dt;if(C.pushT>=MOVE.vaultPush){C.pushT=0;tryVault(M,C.ax,C.ay)}}else C.pushT=0}else C.pushT=0   /* sneaking, a cat fits under a parked car */
 if(want&&!(C.vaultT>0))catSlide(M,x0,y0,IN.mx/l,IN.my/l,spd*mag*dt)}
/* clipping the edge of a post or a trunk: ease round it instead of stopping dead (only when a step of a few pixels clears it) */
function catSlide(M,x0,y0,fx,fy,meant){if(meant<=0||Math.hypot(C.x-x0,C.y-y0)>=meant*.35)return;const px=-fy,py=fx;
 for(let o=2;o<=10;o+=2)for(const sd of[1,-1]){const cx=C.x+px*o*sd,cy=C.y+py*o*sd;if(!mapBlocked(M,cx,cy,5)&&!mapBlocked(M,cx+fx*6,cy+fy*6,5)){const n=Math.min(meant*.8,o);C.x+=px*sd*n;C.y+=py*sd*n;mapCollide(M,C,5,state==='raid'&&C.sneak);return}}}
function catReset(x,y){Object.assign(C,{jA:null,stretch:0,mouth:null,yowlCd:0,bHold:0,x,y,wet:0,kx:0,ky:0,daze:0,held:0,up:null,z:0,upT:0,stink:0,ax:0,ay:1,swing:0,combo:0,comboT:0,hitAt:-1,dashT:0,dashCd:0,inv:0,hurt:0,hissCd:0,hissA:0,cheer:0,down:false,sneak:false});const s=catStats();C.hp=s.hp;C.charges=s.charges}

/* ---------------- title / home ---------------- */
let PROMPT=null,banT=0,banMsg='',banCol='#a8f080';
function say(msg,t,col){banMsg=msg;banT=t||2.4;banCol=col||'#a8f080'}
const LOU={x:180,y:176,tx:180,ty:176,t:0,yaw:0};
function homeEnter(fromGate){state='home';RUN=null;banT=0;rollDay();catReset(fromGate?HOMEPT.gate.x:160,fromGate?HOMEPT.gate.y-18:56);if(fromGate)C.ay=-1;svSave()}
function homeTargets(){const out=[];for(const k of['tree','stash','decor'])out.push({k,x:HOMEPT[k].x,y:HOMEPT[k].y,n:HOMEPT[k].n,r:22});
 for(const who in WHO){if(NBS[who]||!here(who))continue;const p=who==='LOUIE'?LOU:HOMEPT[who];out.push({k:'npc',who,x:p.x,y:p.y,n:WHO[who].n,r:who==='LOUIE'?20:26})}
 out.push({k:'gate',x:HOMEPT.gate.x,y:HOMEPT.gate.y,n:'HEAD OUT',r:16});out.push({k:'house',x:160,y:50,n:'IN THROUGH THE CAT DOOR',r:12});return out}
function homeUpdate(dt){moveCat(HOME,dt,catStats().spd*(IN.sup?.5:1));C.sneak=IN.sup;
 /* Louie follows you around the yard, at a polite distance, and loses interest, and comes back */
 LOU.t-=dt;if(LOU.t<=0){LOU.t=R(1.6,4);const near=Math.random()<.6;LOU.tx=clamp(near?C.x+R(-46,46):R(40,280),30,290);LOU.ty=clamp(near?C.y+R(-40,40):R(100,230),96,236)}
 {const dx=LOU.tx-LOU.x,dy=LOU.ty-LOU.y,d=Math.hypot(dx,dy);if(d>4&&Math.hypot(C.x-LOU.x,C.y-LOU.y)>15){LOU.x+=dx/d*58*dt;LOU.y+=dy/d*58*dt;LOU.yaw=Math.atan2(dx,dy)}}
 PROMPT=null;let bd=1e9;for(const t of homeTargets()){const d=Math.hypot(C.x-t.x,C.y-t.y);if(d<t.r&&d<bd){bd=d;PROMPT=t}}
 if(IN.pa&&PROMPT){snd(520,.05);
  if(PROMPT.k==='npc')talkStart(PROMPT.who);else if(PROMPT.k==='house'){state='house';C.x=HPT.door.x;C.y=HPT.door.y-22;C.ay=-1;CAM.init=false}else if(PROMPT.k==='gate'){uiSel=0;state='deploy'}else{uiSel=0;treeC=0;treeR=0;state=PROMPT.k}}
 else if(IN.pa)meow();
 if(IN.pstart){uiSel=0;pauseFrom='home';state='pause'}}

/* ---------------- talking ---------------- */
let talkWho='',talkPages=[],talkIx=0,talkEnd=null,talkT=0;
function talkStart(who){const m=mis(who),s=SV.m[who];talkWho=who;talkIx=0;talkT=0;talkEnd=null;
 if(!m)talkPages=[CHAT[who][(Math.random()*CHAT[who].length)|0]];
 else if(!s.given){talkPages=m.ask;talkEnd=()=>{s.given=true;s.prog=0;say((m.fav?'FAVOR: ':'NEW MISSION: ')+(m.fav?'':m.n+' - ')+misHint(m),4,'#ffd94d');snd(660,.1,990,'triangle')}}
 else if(misReady(who)){talkPages=m.done;talkEnd=()=>{if(m.k==='bring')SV.stash[m.it]-=m.num;s.ix++;s.given=false;s.prog=0;const up=addXP(m.xp);
   let t=(m.fav?'FAVOR DONE +':'MISSION DONE +')+m.xp+' XP';if(m.deco){SV.deco.owned[m.deco]=1;t+=' · NEW FOR THE YARD: '+DECOR.find(d=>d.id===m.deco).n}if(up)t+=' · LEVEL '+SV.lvl+'!';say(t,5,'#ffd94d');snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.16,0,'triangle'),110)}}
 else talkPages=[m.ask[m.ask.length-1],CHAT[who][(Math.random()*CHAT[who].length)|0]];
 talkPages=talkPages.map(cf);state='talk'}
function talkUpdate(dt){talkT+=dt;if(pressed('b')){state='home';return}
 if(pressed('a')&&talkT>.15){talkIx++;talkT=0;snd(440,.03);if(talkIx>=talkPages.length){state='home';if(talkEnd){talkEnd();svSave()}}}}

/* ---------------- menus at home ---------------- */
let stashPage=0,uiSel=0,treeC=0,treeR=0,pauseFrom='home',placing=null;
function treeCan(n,br,ri){if(has(n.id))return'OWNED';if(ri>0&&!has(br.nodes[ri-1].id))return'LOCKED';if(ptsLeft()<n.cost)return'NEED '+n.cost+' POINT'+(n.cost>1?'S':'');if(n.need&&stashN(n.need[0])<n.need[1])return'NEED '+n.need[1]+' '+ITEMS[n.need[0]].n;return''}
function treeUpdate(){if(pressed('left'))treeC=(treeC+2)%3;if(pressed('right'))treeC=(treeC+1)%3;treeR=nav(treeR,5);
 if(pressed('a')){const br=TREE[treeC],n=br.nodes[treeR],why=treeCan(n,br,treeR);
  if(!why){SV.skills[n.id]=1;if(n.need)SV.stash[n.need[0]]-=n.need[1];svSave();snd(523,.08,0,'triangle');setTimeout(()=>snd(784,.14,0,'triangle'),90);say('LEARNED: '+n.n,2.6,'#ffd94d')}else snd(140,.12,90,'sawtooth')}
 if(pressed('b')||pressed('start'))state='home'}
function decoState(d){if(SV.deco.owned[d.id])return'own';if(d.lock)return'lock';return d.cost.every(c=>stashN(c[0])>=c[1])?'make':'short'}
function decorUpdate(){uiSel=nav(uiSel,DECOR.length+1);
 if(pressed('a')){if(uiSel===DECOR.length){SV.deco.placed=[];svSave();snd(300,.1,200);return}
  const d=DECOR[uiSel],st=decoState(d);
  if(st==='make'){for(const c of d.cost)SV.stash[c[0]]-=c[1];SV.deco.owned[d.id]=1;svSave();snd(660,.1,990,'triangle')}
  else if(st==='own'){placing=d.id;state='place';snd(520,.05)}else snd(140,.12,90,'sawtooth')}
 if(pressed('b')||pressed('start'))state='home'}
function placeOK(){return C.y>92&&C.y<244&&C.x>14&&C.x<306&&!(C.x>140&&C.x<180&&C.y>196)}
function placeUpdate(dt){moveCat(HOME,dt,catStats().spd);
 if(IN.pa){if(placeOK()){SV.deco.placed=SV.deco.placed.filter(p=>p.id!==placing);SV.deco.placed.push({id:placing,x:Math.round(C.x+C.ax*12),y:Math.round(C.y+C.ay*12),r:+Math.atan2(-C.ax,-C.ay).toFixed(2)});svSave();snd(392,.08,0,'triangle');noise(.05,.2,900,'lowpass');state='decor'}else snd(140,.12,90,'sawtooth')}
 if(IN.pb||IN.pstart)state='decor'}
function trapsToBring(){return Math.min(catStats().trapCap,stashN('rope'))}
function deployUpdate(){if(pressed('sp')){const it=crowBuy();if(it)say('THE CROW TAKES THE '+ITEMS[it].n+'. HE WILL TELL YOU OUT THERE.',3,'#b8b8d0')}else if(pressed('a')){raidStart()}else if(pressed('b')||pressed('start'))state='home'}

/* ---------------- OUTSIDE ---------------- */
function mkFoe(kind,x,y,o){const F=FOES[kind];return Object.assign({kind,x,y,hx:x,hy:y,hp:F.hp,max:F.hp,r:F.r,yaw:Math.random()*6,st:'idle',t:R(0,2),wt:0,wx:x,wy:y,aw:0,al:false,lost:0,flash:0,stun:0,root:0,flee:0,bleed:0,z:0,dx:0,dy:1,n:0,id:Math.random()},o||{})}
/* what kind of day it is out there. Rolled each time you come home; the first trip is always an ordinary one. */
const DAYS={quiet:{n:'AN ORDINARY DAY',d:''},
 rain:{n:'RAINY DAY',d:'Fewer animals out, and the rain covers the noise of a dumpster lid.'},
 trash:{n:'BIN DAY',d:'Every can and bin is full to the top, and two garbage trucks are out emptying them. Get there first.'},
 picnic:{n:'PICNIC IN THE PARK',d:'Baskets on the grass. The crows have noticed too.'},
 dogout:{n:'THE DOG GOT OUT',d:'He is loose up by Peppermint. Nobody is guarding Grove Park.'},
 early:{n:'SHORT DAY',d:'Dark comes early. People leave better things out when they rush home.'}};
let TODAY='quiet';const RAINY={rain:1,storm:1};
function rollDay(){const k=['quiet','quiet','trash','picnic','dogout','early','rain'];TODAY=SV.stats.trips<1?'quiet':k[(Math.random()*k.length)|0]}
function raidStart(){const M=CITY,tr=trapsToBring();if(tr)SV.stash.rope-=tr;SV.stats.trips++;
 RUN={M,t:0,phase:0,pack:[],foes:M.spawns.map(sp=>mkFoe(sp.kind,sp.x,sp.y)),looted:{},bowls:{},drops:[],projs:[],traps:[],parts:[],txt:[],rings:[],
  clouds:[],traps0:tr,trapN:tr,xp:0,kills:0,nine:false,extT:0,ext:null,search:null,shake:0,spawnT:8,fullT:0,was:{lvl:SV.lvl},leftHome:false,kingAdds:false};
 for(const who in MISSIONS){const m=mis(who);if(m&&SV.m[who].given&&m.k==='find'&&SV.m[who].prog<1&&M.quest[m.it])RUN.drops.push({it:m.it,x:M.quest[m.it].x,y:M.quest[m.it].y,t:9,q:1})}
 RUN.today=TODAY;
 /* a hawk over each park by day; sprinklers in the front yards in the morning */
 if(!RAINY[TODAY])for(const sp of[CITY.spots.parkE,CITY.spots.parkW])RUN.foes.push(mkFoe('hawk',sp[0]+R(-80,80),sp[1]+R(-80,80)));
 RUN.spr=[];if(!RAINY[TODAY]&&TODAY!=='early'){const H=M.blds.filter(B=>B.win&&B.win.length);for(let k=0;k<70;k++){const B=H[(Math.random()*H.length)|0],w=B.win[0],cx=B.x+B.w/2,cz=B.y+B.h/2,dx=w[0]-cx,dz=w[2]-cz,l=Math.hypot(dx,dz)||1,x=w[0]+dx/l*20,y=w[2]+dz/l*20;if(!mapBlocked(M,x,y,3)&&M.cell(x,y)===0)RUN.spr.push({x,y,ph:Math.random()*6.28,sp:R(1.2,2)})}}
 if(TODAY==='early')RUN.t=75;
 if(RAINY[TODAY])RUN.foes=RUN.foes.filter(e=>FOES[e.kind].boss||e.kind==='goose'||e.kind==='dog'||Math.random()<.62);
 if(TODAY==='picnic')for(const c of M.cont)if(c.ev==='picnic')RUN.foes.push(mkFoe('crow',c.x+20,c.y+14));
 if(TODAY==='dogout'){const d=RUN.foes.find(e=>e.kind==='dog');if(d){d.x=M.home.x+210;d.y=M.home.y-330;mapCollide(M,d,12);d.hx=d.wx=d.x;d.hy=d.wy=d.y}}
 catReset(M.home.x,M.home.y+2);C.ay=-1;state='raid';svSave();say(TODAY==='quiet'?'OUT THE GATE':DAYS[TODAY].n,2.6,'#ffffff');trafficStart();nbStart();goodStart();lootStart();wxStart();stormStart();heistStart();wwStart();siteStart();tutStart();escStart();lfStart();crowTipApply();houseBuffs();spacesInit();vetStart()}
const night=()=>RUN&&RUN.t>=RAID.night,dusk=()=>RUN&&RUN.t>=RAID.dusk;
function ftxt(x,y,s,c){if(RUN.txt.some(q=>q.s===s&&q.t>.4&&Math.abs(q.x-x)<40&&Math.abs(q.y-y)<40))return;RUN.txt.push({x,y,z:16,s,c:c||'#ffffff',t:.8});if(RUN.txt.length>9)RUN.txt.shift()}
function puff(x,y,c,n){for(let i=0;i<(n||5);i++)RUN.parts.push({x,y,z:5,vx:R(-40,40),vy:R(-40,40),vz:R(10,50),life:R(.25,.5),c})}
function dropItem(it,x,y,pop){const a=Math.random()*6.28,d=pop?R(8,18):0;RUN.drops.push({it,x,y,tx:x+Math.cos(a)*d,ty:y+Math.sin(a)*d,t:pop?0:9,q:ITEMS[it].q})}
/* far = 0 on your own street, 1 out past the edges of the neighborhood: good things get likelier, junk rarer */
const farness=(x,y)=>RUN&&RUN.M.home?clamp((Math.hypot(x-RUN.M.home.x,y-RUN.M.home.y)-FAR.near)/(FAR.far-FAR.near),0,1):0;
function rollTable(tb,lucky,far){far=far||0;let tot=0;const w=tb.map(e=>{const r=ITEMS[e[0]].r;let k=e[1]*(lucky&&r>0?1.6:1)*(r===0?1-far*.55:1+far*(r===2?3:1.4));tot+=k;return k});let r=Math.random()*tot;for(let i=0;i<tb.length;i++){r-=w[i];if(r<=0)return tb[i][0]}return tb[0][0]}

/* ---- fighting ---- */
function hurtFoe(e,n,src){if(e.dead)return;if(ratAlone(e))return;const F=FOES[e.kind];let crit=false;
 if(!e.al&&src==='claw'){n*=catStats().ambush;crit=true;ftxt(e.x,e.y-4,'AMBUSH!','#ffd94d')}
 if(e.snare>0)n*=has('trapper')?2:1.5;
 if((src==='claw'||src==='pounce')&&!F.prey)crime(.3,e.x,e.y,'fight',['LOOK AT THAT CAT GO!','WHOA, CAT FIGHT!','STOP THAT!'][(Math.random()*3)|0]);
 n=Math.round(n);e.hp-=n;if(!FLY[e.kind])e.mad=Math.max(e.mad||0,F.boss?14:7);e.flash=.14;e.al=true;e.aw=1;e.lost=0;ftxt(e.x+R(-4,4),e.y,String(n),crit?'#ffd94d':'#ffffff');
 HSTOP=Math.max(HSTOP,crit?.08:src==='claw'&&C.combo===2?.06:.035);if(crit)CAM.punch=.1;
 puff(e.x,e.y,'#ffffff',crit?8:4);noise(.04,.25,crit?900:1600);snd(crit?300:220,.06,110,'square',.05);RUN.shake=Math.max(RUN.shake,crit?5:2);
 /* friends nearby notice */
 for(const o of RUN.foes)if(o!==e&&!o.dead&&o.kind===e.kind&&Math.hypot(o.x-e.x,o.y-e.y)<90){o.al=true;o.aw=1;if(e.kind==='alleycat'||e.kind==='raccoon'||e.kind==='goose')o.mad=5}
 if(e.hp<=0||FLY[e.kind])killFoe(e)}
function killFoe(e){const F=FOES[e.kind];nbKill(e);if(F.prey)preyCaught(e);else crime(.4,e.x,e.y,'kill','THAT CAT IS VICIOUS!');HSTOP=Math.max(HSTOP,F.boss?.25:.09);e.dead=true;e.dyT=0;RUN.kills++;SV.stats.kills[e.kind]=(SV.stats.kills[e.kind]||0)+1;RUN.xp+=F.xp;const up=addXP(F.xp);if(up)say('LEVEL '+SV.lvl+'! A SKILL POINT IS WAITING AT HOME',3.5,'#ffd94d');
 misCount('kill',e.kind);for(const d of F.drop)if(Math.random()<d[1])dropItem(d[0],e.x,e.y,true);
 puff(e.x,e.y,'#ffe9a0',10);snd(180,.2,60,'sawtooth',.05);if(F.boss){RUN.shake=12;say(F.n+' RUNS FOR IT',4,'#ffd94d');RUN.rings.push({x:e.x,y:e.y,r:70,t:.6,c:'#ffd94d'})}}
function hurtCat(n,e){const by=RUN.hitBy;RUN.hitBy=null;if(C.inv>0||C.down)return;C.hp-=n;if(C.mouth&&n>=4)mouthDrop('DROPPED IT');C.hurt=.25;C.inv=.6;RUN.shake=Math.max(RUN.shake,6);RUN.search=null;RUN.extT=0;noise(.09,.4,500,'lowpass');snd(160,.14,70,'sawtooth',.06);ftxt(C.x,C.y,'-'+n,'#ff6a5a');
 if(C.hp<=0){if(has('nine')&&!RUN.nine){RUN.nine=true;C.hp=Math.round(catStats().hp*.3);C.inv=2;say('NINE LIVES',2.5,'#ffd94d');RUN.rings.push({x:C.x,y:C.y,r:50,t:.5,c:'#ffd94d'});for(const f of RUN.foes)if(Math.hypot(f.x-C.x,f.y-C.y)<60)f.stun=1.2}
  else knockedOut(by)}
 else nbMomVoice()}
function knockedOut(by){if(coop())return partyDown(by);C.down=true;C.up=null;C.z=0;C.hp=0;const keep=has('packrat')?RUN.pack.slice(0,2).filter(i=>!ITEMS[i].q):[];for(const it of keep)SV.stash[it]=(SV.stash[it]||0)+1;
 SV.stats.ko++;RUN.result={ok:false,cause:by||null,lost:RUN.pack.length-keep.length,kept:keep,xp:RUN.xp,kills:RUN.kills,t:RUN.t,lvl:SV.lvl-RUN.was.lvl};RUN.overT=1.4;svSave()}
function extractNow(){if(coop())return partyHome();const got={};let val=0;const FD=SV.stats.found||(SV.stats.found={});const trL=[];val+=mouthBank();for(const it of RUN.pack){if(ITEMS[it].q){misCount('find',it);nbFound(it)}else if(ITEMS[it].tr)trL.push(it);else{FD[it]=(FD[it]||0)+1;SV.stash[it]=(SV.stash[it]||0)+1;got[it]=(got[it]||0)+1}val+=ITEMS[it].v}const trNew=trBank(trL);
 misCount('extract');if(night()){misCount('night');if(!SV.opie){SV.opie=1;RUN.opieNew=1}}SV.stats.home++;SV.stats.best=Math.max(SV.stats.best,val);if((RUN.heatPeak||0)<2){SV.clean=(SV.clean||0)+1;if(SV.strikes>0&&SV.clean>=3){SV.strikes--;SV.clean=0;RUN.cleared=1}}else SV.clean=0;const hb=(RUN.heatPeak||0)*12+heatLv()*10;if(hb)SV.stats.wanted=(SV.stats.wanted||0)+1;addXP(val+hb);if(RUN.trapN)SV.stash.rope=(SV.stash.rope||0)+RUN.trapN;
 RUN.result={ok:true,got,trNew,val,hb,peak:RUN.heatPeak||0,xp:RUN.xp+val+hb,kills:RUN.kills,t:RUN.t,lvl:SV.lvl-RUN.was.lvl,n:RUN.pack.length,night:night()};C.cheer=1.1;state='win';svSave();
 snd(523,.1,0,'triangle');setTimeout(()=>snd(659,.1,0,'triangle'),100);setTimeout(()=>snd(784,.2,0,'triangle'),200)}

function clawSwing(){C.combo=C.comboT>0?(C.combo+1)%3:0;C.comboT=.55;C.swing=C.swingD=C.combo===2?.34:.24;C.hitAt=C.swing-.08;C.sneakHit=C.sneak;
 /* face whatever is closest and in reach, so a thumb on glass doesn't have to aim */
 let b=null,bd=CATBASE.range*1.9;for(const e of RUN.foes){if(e.dead||e.z>12)continue;const d=Math.hypot(e.x-C.x,e.y-C.y)-e.r;if(d<bd){bd=d;b=e}}
 if(b){const dx=b.x-C.x,dy=b.y-C.y,l=Math.hypot(dx,dy)||1;C.ax=dx/l;C.ay=dy/l}
 C.x+=C.ax*5;C.y+=C.ay*5;mapCollide(RUN.M,C,5);noise(.05,.16,2600);snd(C.combo===2?520:660+C.combo*80,.05,300,'triangle',.03)}
function clawHit(){const s=catStats(),fin=C.combo===2,dmg=fin?s.claw*CATBASE.finisher/CATBASE.claw:s.claw,rg=CATBASE.range+(fin?5:0);let any=false;
 for(const e of RUN.foes){if(e.dead||e.z>12)continue;const dx=e.x-C.x,dy=e.y-C.y,d=Math.hypot(dx,dy);if(d>rg+e.r)continue;if(d>6&&(dx*C.ax+dy*C.ay)/d<.2)continue;
  hurtFoe(e,dmg,'claw');any=true;if(fin&&!e.dead){if(has('razor'))e.bleed=3;if(!FOES[e.kind].boss&&e.kind!=='dog'){e.kx=dx/(d||1)*90;e.ky=dy/(d||1)*90;e.stun=Math.max(e.stun,.3)}}}
 if(clawPeds(rg))any=true;
 if(any){C.inv=Math.max(C.inv,.08)}}
/* ---- trees: a cat goes up. Dogs, geese, skunks and the bosses cannot follow; alley cats and raccoons can, given a moment ---- */
const CLIMBERS={alleycat:1,raccoon:1};
function climbUp(t){C.jA={x0:C.x,y0:C.y,z0:0,t:0,d:.3,h:6};C.up=t;C.upT=0;C.x=t.x;C.y=t.y;C.swing=0;C.hitAt=-1;RUN.search=null;snd(500,.1,900,'triangle',.04);noise(.12,.15,2200);
 if(!SV.climbed){SV.climbed=1;say('UP A TREE. DOGS CANNOT CLIMB. RACCOONS CAN.',3.5,'#a8f080')}}
function climbDown(){const t=C.up;C.jA={x0:t.x,y0:t.y,z0:C.z||0,t:0,d:.36,h:7};C.up=null;C.z=0;if(Math.hypot(IN.mx,IN.my)>.2){const l=Math.hypot(IN.mx,IN.my);C.ax=IN.mx/l;C.ay=IN.my/l}C.x=t.x+C.ax*10;C.y=t.y+C.ay*10;C.dashT=.16;C.inv=Math.max(C.inv,.3);snd(360,.12,200,'triangle',.04)}
/* hop down the side you are leaning to, landing clear of what you were on */
function hopOff(M){const t=C.up;climbDown();for(let d=10;d<=70;d+=4){const x=t.x+C.ax*d,y=t.y+C.ay*d;if(!mapBlocked(M,x,y,5)){C.x=x;C.y=y;break}}}
function pounce(){const s=catStats();if(C.charges<=0||C.dashT>0)return;C.charges--;if(C.dashCd<=0)C.dashCd=s.pounceCd;C.dashT=.2;C.inv=Math.max(C.inv,.3);C.swing=0;C.hitAt=-1;RUN.search=null;
 if(Math.hypot(IN.mx,IN.my)>.2){const l=Math.hypot(IN.mx,IN.my);C.ax=IN.mx/l;C.ay=IN.my/l}snd(300,.14,700,'triangle',.04);noise(.06,.12,1200)}
function pounceLand(){if(!has('pstrike'))return;let any=false;for(const e of RUN.foes){if(e.dead||e.z>12)continue;const dx=e.x-C.x,dy=e.y-C.y,d=Math.hypot(dx,dy);if(d>20+e.r)continue;hurtFoe(e,14,'pounce');any=true;
  if(!e.dead&&!FOES[e.kind].boss&&e.kind!=='dog'){e.stun=Math.max(e.stun,.8);e.kx=dx/(d||1)*120;e.ky=dy/(d||1)*120}}
 if(any)RUN.rings.push({x:C.x,y:C.y,r:24,t:.25,c:'#ffffff'})}
function hiss(){if(!has('hiss')||C.hissCd>0)return;if((RUN.peds||[]).some(p=>!p.gone&&Math.hypot(p.x-C.x,p.y-C.y)<74))crime(.3,C.x,C.y,'hiss','DID THAT CAT JUST HISS AT ME?');C.hissCd=CATBASE.hissCd;C.hissA=.5;RUN.rings.push({x:C.x,y:C.y,r:74,t:.4,c:'#a8f080'});noise(.4,.35,3200);
 for(const e of RUN.foes){if(e.dead)continue;if(Math.hypot(e.x-C.x,e.y-C.y)>74+e.r)continue;e.al=true;e.aw=1;if(FOES[e.kind].boss||e.kind==='dog')e.stun=Math.max(e.stun,.7);else{e.flee=2.8;e.st='idle'}}}
function layTrap(){if(!has('trap'))return;const ri=RUN.pack.indexOf('rope');if(RUN.trapN<=0&&ri<0){say('NO ROPE',1.2,'#ff8a7a');return}
 if(RUN.trapN>0)RUN.trapN--;else RUN.pack.splice(ri,1);RUN.traps.push({x:C.x+C.ax*8,y:C.y+C.ay*8,arm:.5});snd(240,.08,180,'square',.04);noise(.05,.15,700,'lowpass')}

/* ---- the animals ---- */
/* no pathfinding, but nobody stands there pushing a wall: blocked for a moment, they slide along it, toward whichever side is open */
function foeMove(e,dx,dy,sp,dt){let l=Math.hypot(dx,dy);if(l<.01||e.root>0)return;dx/=l;dy/=l;
 if(e.slide>0){e.slide-=dt;const tx=-dy*e.sdir,ty=dx*e.sdir;dx=tx+dx*.3;dy=ty+dy*.3;l=Math.hypot(dx,dy);dx/=l;dy/=l}
 const ox=e.x,oy=e.y;e.x+=dx*sp*dt;e.y+=dy*sp*dt;e.yaw=Math.atan2(dx,dy);e.mv=true;
 if(e.z<12){mapCollide(RUN.M,e,e.r*.7);if(Math.hypot(e.x-ox,e.y-oy)<sp*dt*.4){e.stk=(e.stk||0)+dt;if(e.stk>.2&&!(e.slide>0)){e.stk=0;e.slide=.8;const a=mapBlocked(RUN.M,e.x-dy*16,e.y+dx*16,e.r*.7),b=mapBlocked(RUN.M,e.x+dy*16,e.y-dx*16,e.r*.7);e.sdir=a&&!b?-1:b&&!a?1:(e.sdir?-e.sdir:(Math.random()<.5?-1:1))}}else e.stk=0}}
function foeWander(e,dt,rad,sp){e.wt-=dt;if(e.wt<=0){e.wt=R(1.5,4.5);const a=Math.random()*6.28,d=R(0,rad);e.wx=e.hx+Math.cos(a)*d;e.wy=e.hy+Math.sin(a)*d;e.rest=Math.random()<.4}
 const dx=e.wx-e.x,dy=e.wy-e.y;if(!e.rest&&Math.hypot(dx,dy)>4)foeMove(e,dx,dy,sp,dt)}
const FLY={crow:1,owl:1,hawk:1};   /* things that fly: they sit, circle, and go when you come near */
/* noticed you, not looking for a fight: shy ones keep their distance; territorial ones warn you off their patch */
function wary(e,dt,d,dx,dy,noticed,T){const F=FOES[e.kind];if(T==='prey')return prey(e,dt,d,dx,dy,noticed);
 if(e.kind==='raccoon'&&night())return forage(e,dt,d,dx,dy,noticed);
 if(T==='shy'){const fr=C.sneak?(has('soft')?22:30):e.kind==='squirrel'?70:85;
  if(noticed&&d<fr&&!C.up){foeMove(e,-dx,-dy,F.spd*(e.kind==='raccoon'?.8:1),dt);if(e.kind==='squirrel'&&Math.random()<dt*.5)ftxt(e.x,e.y,'CHK CHK','#c8b090');return true}
  if(Math.hypot(e.x-e.hx,e.y-e.hy)>140)foeMove(e,e.hx-e.x,e.hy-e.y,F.spd*.4,dt);else foeWander(e,dt,40,F.spd*.3);return true}
 return warnOff(e,dt,d,dx,dy,noticed,T[1],T[2],Math.hypot(C.x-e.hx,C.y-e.hy)<T[1]*2.4)}
function warnOff(e,dt,d,dx,dy,noticed,W,P,onPatch){const F=FOES[e.kind];
 if(noticed&&d<W&&!C.up&&onPatch){e.prov=(e.prov||0)+dt*(C.sneak?.5:1);e.yaw=Math.atan2(dx,dy);e.wn=(e.wn||0)-dt;
  if(e.wn<=0){e.wn=1.1;ftxt(e.x,e.y,WARN[e.kind]||'GRR','#ffb060');if(e.kind==='goose')honk();else snd(e.kind==='dog'?150:700,.12,e.kind==='dog'?110:500,'sawtooth',.025)}
  if(e.prov>=P){e.prov=0;e.mad=F.boss?14:6;e.al=true;e.aw=1;return false}
  if(d>W*.7)foeMove(e,dx,dy,F.spd*.2,dt);return true}
 e.prov=Math.max(0,(e.prov||0)-dt*.6);
 if(e.bin)return true;const far=Math.hypot(e.x-e.hx,e.y-e.hy);if(far>(e.kind==='dog'?150:50))foeMove(e,e.hx-e.x,e.hy-e.y,F.spd*.5,dt);else if(e.kind!=='king')foeWander(e,dt,e.kind==='dog'?110:36,F.spd*.3);return true}
/* after dark the raccoons work the bins. They empty them before you can, and they will fight you for the one they are at */
function forage(e,dt,d,dx,dy,noticed){const F=FOES[e.kind],M=RUN.M;
 if(e.bin&&RUN.looted[e.bin.id]){e.bin=null;e.raid=0}
 if(!e.bin){e.binT=(e.binT||0)-dt;if(e.binT<=0){e.binT=2;let b=null,bd=520;for(const c of M.cont){if(RUN.looted[c.id]||!(c.kind==='can'||c.kind==='bin'||c.kind==='dump'))continue;const dd=Math.hypot(c.x-e.x,c.y-e.y);if(dd<bd){bd=dd;b=c}}e.bin=b;e.raid=0}
  if(!e.bin){foeWander(e,dt,60,F.spd*.3);return true}}
 const c=e.bin,db=Math.hypot(c.x-e.x,c.y-e.y);
 if(db>16)foeMove(e,c.x-e.x,c.y-e.y,F.spd*.6,dt);
 else{e.raid+=dt;if(e.raid>4){RUN.looted[c.id]=1;if(RUN.search&&RUN.search.c===c)RUN.search=null;if(Math.hypot(c.x-C.x,c.y-C.y)<300)ftxt(c.x,c.y,'A RACCOON GOT IT','#c8c8d0');noise(.2,.25,500,'lowpass');e.bin=null}}
 if(db<40)return warnOff(e,dt,d,dx,dy,noticed,46,1.6,true);return true}
function foeUpdate(e,dt){const F=FOES[e.kind],M=RUN.M;e.mv=false;
 if(e.dead){e.dyT+=dt*.8;const ax=e.x-C.x,ay=e.y-C.y,al=Math.hypot(ax,ay)||1;e.x+=ax/al*F.spd*1.5*dt;e.y+=ay/al*F.spd*1.5*dt;e.yaw=Math.atan2(ax,ay);e.mv=true;if(FLY[e.kind])e.z=Math.min(60,(e.z||0)+50*dt);else mapCollide(M,e,e.r*.7);return}
 if(e.flash>0)e.flash-=dt;if(e.root>0)e.root-=dt;if(e.snare>0)e.snare-=dt;
 if(e.bleed>0){e.bleed-=dt;e.bt=(e.bt||0)+dt;if(e.bt>.5){e.bt=0;e.hp-=2;ftxt(e.x,e.y,'2','#ff6a5a');if(e.hp<=0){killFoe(e);return}}}
 if(e.kx||e.ky){e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=.86;e.ky*=.86;if(Math.abs(e.kx)+Math.abs(e.ky)<4)e.kx=e.ky=0;mapCollide(M,e,e.r*.7)}
 if(e.stun>0){e.stun-=dt;return}
 const dx=C.x-e.x,dy=C.y-e.y,d=Math.hypot(dx,dy)||1;
 /* deer graze, and bolt when you get close or hit one: a third of the time the panic takes them straight over you */
 if(e.kind==='deer'){e.al=false;e.aw=0;if(e.bolt>0){e.bolt-=dt;foeMove(e,e.bx,e.by,F.spd*2.8,dt);return}
  if(!C.down&&(d<(C.sneak?32:78)||e.flash>0)){e.bolt=R(1.8,2.6);e.hitC=0;const a=Math.atan2(-dy,-dx)+R(-.7,.7);e.bx=Math.cos(a);e.by=Math.sin(a);(SV.stats.met||(SV.stats.met={})).deer=1;snd(500,.08,800,'triangle',.02);return}
  foeWander(e,dt,60,F.spd*.25);return}
 /* noticing the cat */
 const hidden=C.sneak&&hideSpot(M,C.x,C.y)&&!(C.stink>0);let see=F.see*(C.sneak?(has('soft')?.32:.5):1)*(C.stink>0?1.8:1)*(RAINY[RUN.today]?.78:RUN.today==='fog'?.6:1);if(night()){if(has('shadow'))see*=.45;if(e.kind==='raccoon'||e.kind==='king')see*=1.25}
 if(e.bored>0)e.bored-=dt;
 const can=!(e.bored>0)&&!C.down&&!hidden&&d<see*(C.up&&!e.al?.4:1)&&(d<26||mapLOS(M,e.x,e.y,C.x,C.y));
 if(e.hunt&&!C.down){e.al=true;e.aw=1}
 else if(can){e.aw=Math.min(1,e.aw+dt/(C.sneak?1.1:.45));e.lost=0;if(e.aw>=1&&!e.al){e.al=true;if(!e.noted){e.noted=1;snd(880,.05,1100,'square',.025);(SV.stats.met||(SV.stats.met={}))[e.kind]=1}}}
 else{if(e.al){e.lost+=dt;if(e.lost>(hidden?1.2:4)||C.down){e.al=false;e.aw=0;e.st='idle'}}else e.aw=Math.max(0,e.aw-dt*.5)}
 if(e.flee>0){e.flee-=dt;foeMove(e,-dx,-dy,F.spd*1.15,dt);return}
 /* snares */
 if(e.z<4&&!(e.root>0))for(const t of RUN.traps){if(t.arm>0||t.used)continue;if(Math.hypot(e.x-t.x,e.y-t.y)<e.r+5){t.used=true;const big=F.boss||e.kind==='dog';e.root=big?1.8:(has('trapper')?6.5:4);e.snare=e.root;e.st='idle';ftxt(e.x,e.y,'SNARED','#ffd94d');snd(200,.12,400,'square',.05);noise(.08,.3,800,'lowpass');break}}

 /* most of them want nothing to do with you: they only fight when hit, cornered, or warned you off and you stayed */
 const T=TEMPER[e.kind];if(e.mad>0){e.mad-=dt;if(d>Math.max(260,((T&&T[1])||80)*3))e.mad=0}
 if(T==='pred'&&e.al&&!e.hunt){const ppl=(RUN.peds||[]).some(p=>!p.gone&&Math.hypot(p.x-e.x,p.y-e.y)<150)||(RUN.npcs||[]).some(n=>!n.hidden&&!n.B.turtle&&Math.hypot(n.x-e.x,n.y-e.y)<150);if(ppl){e.al=false;e.aw=0;e.flee=2.5;return}}
 if(T!=='pred'&&T!=='skunk'&&T!=='bird'&&T!=='deer'&&!e.hunt){
  if(e.mad>0&&!C.down){if(e.hp<e.max*.3&&!F.boss){e.mad=0;e.flee=3.5;ftxt(e.x,e.y,'RUNS FOR IT','#c8c8d0');return}e.al=true;e.aw=1}
  else{const noticed=e.al;e.al=false;if(wary(e,dt,d,dx,dy,noticed,T))return}}
 if(e.kind==='squirrel'){foeMove(e,-dx,-dy,F.spd,dt);return}

 /* birds never come for you. They sit, they fly, they circle; walk up on one and it is gone. Sneak up and you might get a swipe in */
 if(FLY[e.kind]){e.t=(e.t||0)-dt;const spook=!C.down&&d<(C.sneak?(has('soft')?15:21):(e.kind==='crow'?45:60))&&e.z<10;
  if(e.st!=='fly'){e.z=Math.max(0,(e.z||0)-45*dt);if(e.z<1)foeWander(e,dt,14,9);
   if(spook||e.t<=0){if(spook&&d<200){ftxt(e.x,e.y,'FLAP','#c8c8d0');noise(.15,.12,2400)}e.st='fly';e.t=R(7,14);e.ang=Math.atan2(e.y-e.hy,e.x-e.hx)}}
  else{e.z=Math.min(e.kind==='crow'?24:38,(e.z||0)+50*dt);e.ang=(e.ang||0)+dt*.8;const r=e.kind==='hawk'?90:55,tx=e.hx+Math.cos(e.ang)*r,ty=e.hy+Math.sin(e.ang)*r;foeMove(e,tx-e.x,ty-e.y,F.spd*.45,dt);
   /* the hawk is after squirrels: when it comes down near one, the squirrel runs */
   if(e.t<=0&&d>110){e.st='perch';e.t=R(6,14);if(e.kind==='hawk')for(const o of RUN.foes)if(o.kind==='squirrel'&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<110)o.flee=3}}
  e.x=clamp(e.x,8,M.w-8);e.y=clamp(e.y,8,M.h-8);return}

 /* the skunk never chases. Get close, or hit it, and it turns its back, stamps, and sprays */
 if(e.kind==='skunk'){if(e.t>0)e.t-=dt;
  if(e.st==='stamp'){e.t2-=dt;e.yaw=Math.atan2(-dx,-dy);if(e.t2<=0){e.st='idle';e.t=4;const r=38;RUN.clouds.push({x:e.x-Math.sin(e.yaw)*16,y:e.y-Math.cos(e.yaw)*16,r,t:5}) /* out of its back end, toward you */;noise(.5,.3,600,'lowpass');snd(90,.4,60,'sawtooth',.04)}return}
  if((d<46||e.flash>0)&&e.t<=0&&!C.down){e.st='stamp';e.t2=.7;snd(200,.06,180,'square',.03);return}
  if(e.al&&d<70)foeMove(e,-dx,-dy,F.spd*.6,dt);else foeWander(e,dt,30,F.spd*.4);return}
 /* geese hold their field: they come at you hard, then go back to their spot */
 if(e.kind==='goose'){if(e.ret>0){e.ret-=dt;e.al=false;e.aw=0;foeMove(e,e.hx-e.x,e.hy-e.y,F.spd*.8,dt);return}
  if(e.al&&Math.hypot(e.x-e.hx,e.y-e.hy)>F.leash&&e.st!=='wind'&&e.st!=='lunge'){e.al=false;e.aw=0;e.st='idle';e.lost=0;e.ret=3;e.mad=0;snd(520,.12,380,'square',.03)}}
 /* the cat is up a tree: the ones that cannot climb wait at the bottom, then lose interest; climbers go up after a moment */
 if(C.up&&e.al&&!CLIMBERS[e.kind]&&e.st!=='lunge'){e.st='idle';e.treeT=(e.treeT||0)+dt;if(d>e.r+14)foeMove(e,...chase(e,dx,dy,d),F.spd*.8,dt);else{e.yaw=Math.atan2(dx,dy);if(Math.random()<dt*.8)ftxt(e.x,e.y,e.kind==='dog'?'WOOF':'...','#c8c8d0')}
  if(e.treeT>6&&!e.hunt){e.al=false;e.aw=0;e.lost=0;e.treeT=0;e.bored=5;ftxt(e.x,e.y,'BORED','#c8c8d0')}return}
 if(!C.up)e.treeT=0;
 /* everything that walks up and hits you: alley cats, raccoons, the dog, the King, geese */
 if(e.st==='wind'){if(e.kind==='goose'&&!e.hk){e.hk=1;honk()}e.t-=dt;if(e.t>F.wind*.4){e.dx=dx/d;e.dy=dy/d;e.yaw=Math.atan2(dx,dy)}if(e.t<=0){e.st='lunge';e.t=.2;e.hit=false;e.hk=0;noise(.05,.2,1400)}return}
 if(e.st==='lunge'){e.t-=dt;const L=e.big?F.leap:F.lunge;if(!(e.root>0)){e.x+=e.dx*L/.2*dt;e.y+=e.dy*L/.2*dt;mapCollide(M,e,e.r*.7)}e.mv=true;if(e.t<=0)e.big=false;
  if(!e.hit&&(C.up?CLIMBERS[e.kind]&&d<e.r+20:d<e.r+8)){e.hit=true;hurtCat(Math.round(F.dmg*(e.hunt?1.15:1)),e)}if(e.t<=0){e.st='rec';e.t=F.cd*(F.boss&&e.hp<e.max*.5?.7:1);e.n++}return}
 if(e.t>0)e.t-=dt;
 if(!e.al){if(e.st!=='idle')e.st='idle';const far=Math.hypot(e.x-e.hx,e.y-e.hy);
  if(far>(e.kind==='dog'?150:60))foeMove(e,e.hx-e.x,e.hy-e.y,F.spd*.6,dt);else if(e.kind!=='king')foeWander(e,dt,e.kind==='dog'?120:40,F.spd*(e.kind==='dog'?.45:.3));return}
 if(!e.hunt&&Math.hypot(e.x-e.hx,e.y-e.hy)>(F.leash||(F.boss?170:400))){e.al=false;e.aw=0;e.mad=0;return}
 /* the King calls for help once, and throws what is lying around */
 if(F.boss){if(!e.added&&e.hp<e.max*.5){e.added=true;RUN.kingAdds=true;say(F.addsLine,2.5,'#ff8a7a');for(const s of[-1,1])RUN.foes.push(mkFoe(F.adds,e.x+s*24,e.y-10,{al:true,aw:1,hunt:true}))}
  /* BIG TOM leaps at you from across the lot: the red strip on the ground shows where */
  if(F.leap){e.lc=(e.lc===undefined?.2:e.lc)-dt;if(d>45&&d<F.leap&&e.lc<=0&&!C.up&&Math.random()<dt*5){e.lc=3.2;e.st='wind';e.t=F.wind+.25;e.big=true;e.dx=dx/d;e.dy=dy/d;snd(300,.2,600,'sawtooth',.04);return}}
  e.pt=(e.pt||2)-dt;if(F.throws&&e.pt<=0&&d>60){e.pt=2.4;for(const a of[-.25,0,.25]){const c=Math.cos(a),s=Math.sin(a);RUN.projs.push({x:e.x,y:e.y,vx:(dx/d*c-dy/d*s)*130,vy:(dx/d*s+dy/d*c)*130,life:1.6,dmg:10,c:'#c8c8d0',big:1})}snd(200,.1,120,'square',.04)}}
 const sp=F.spd*(e.hunt?1.2:1)*(night()&&e.kind==='raccoon'?1.15:1);
 if(C.up&&CLIMBERS[e.kind]&&d<F.reach+e.r){e.treeT=(e.treeT||0)+dt;if(e.treeT<2.2){e.yaw=Math.atan2(dx,dy);if(e.treeT<dt*1.5)ftxt(e.x,e.y,'CLIMBING','#ff8a7a');return}}
 if(d<F.reach+e.r&&e.t<=0){e.st='wind';e.t=F.wind;e.dx=dx/d;e.dy=dy/d;snd(e.kind==='dog'?120:500,.12,e.kind==='dog'?90:700,'sawtooth',.03);return}
 if(e.kind==='alleycat'&&e.t>0&&d<52){e.sd=e.sd||(Math.random()<.5?-1:1);foeMove(e,-dy*e.sd+(d<34?-dx:dx*.3),dx*e.sd+(d<34?-dy:dy*.3),sp*.75,dt);e.yaw=Math.atan2(dx,dy)}
 else if(d>F.reach+e.r-4)foeMove(e,...chase(e,dx,dy,d),sp,dt);else e.yaw=Math.atan2(dx,dy)}

/* ---- finding the way: a distance map spreads out from the cat over the walkable grid a few times a second;
   anything chasing that cannot see a straight way to the cat walks downhill on it, around houses and fences ---- */
const FLOWR=70;
function flowBuild(){const M=RUN.M;if(!M.walk)return;const G=M.wG,cw=M.wcw,ch=M.wch,cx=(C.x/G)|0,cy=(C.y/G)|0,x0=Math.max(0,cx-FLOWR),y0=Math.max(0,cy-FLOWR),w=Math.min(cw,cx+FLOWR+1)-x0,h=Math.min(ch,cy+FLOWR+1)-y0;
 let F=RUN.flow;if(!F||F.d.length<w*h)F=RUN.flow={d:new Int16Array((FLOWR*2+1)*(FLOWR*2+1)),q:new Int32Array((FLOWR*2+1)*(FLOWR*2+1))};F.x0=x0;F.y0=y0;F.w=w;F.h=h;F.t=.3;
 const d=F.d,q=F.q;d.fill(-1);let qh=0,qt=0;const s=(cy-y0)*w+(cx-x0);d[s]=0;q[qt++]=s;
 while(qh<qt){const i=q[qh++],x=i%w,y=(i/w)|0,v=d[i]+1;
  if(x>0){const j=i-1;if(d[j]<0&&M.walk[(y+y0)*cw+x+x0-1]){d[j]=v;q[qt++]=j}}if(x<w-1){const j=i+1;if(d[j]<0&&M.walk[(y+y0)*cw+x+x0+1]){d[j]=v;q[qt++]=j}}
  if(y>0){const j=i-w;if(d[j]<0&&M.walk[(y+y0-1)*cw+x+x0]){d[j]=v;q[qt++]=j}}if(y<h-1){const j=i+w;if(d[j]<0&&M.walk[(y+y0+1)*cw+x+x0]){d[j]=v;q[qt++]=j}}}}
function chase(e,dx,dy,d){if(d<40)return[dx,dy];e.lt=(e.lt||0)-1/60;if(e.lt<=0){e.lt=.3;e.los=mapLOS(RUN.M,e.x,e.y,C.x,C.y)}if(e.los)return[dx,dy];
 const F=RUN.flow,M=RUN.M;if(!F)return[dx,dy];const G=M.wG,cx=((e.x/G)|0)-F.x0,cy=((e.y/G)|0)-F.y0;if(cx<1||cy<1||cx>=F.w-1||cy>=F.h-1)return[dx,dy];
 let bv=F.d[cy*F.w+cx],bx=0,by=0;if(bv<0)bv=1e4;
 for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){if(!ox&&!oy)continue;const v=F.d[(cy+oy)*F.w+cx+ox];if(v>=0&&v<bv&&(!ox||!oy||(F.d[cy*F.w+cx+ox]>=0&&F.d[(cy+oy)*F.w+cx]>=0))){bv=v;bx=ox;by=oy}}
 if(!bx&&!by)return[dx,dy];return[(cx+bx+F.x0+.5)*G-e.x,(cy+by+F.y0+.5)*G-e.y]}
/* ---- one step outside ---- */
function nearThing(){const M=RUN.M;let b=null,bd=1e9;{const dn=doorNear();if(dn)return dn}{const nb=nbNear();if(nb)return nb}{const w=wwNear();if(w)return w}{const w=lfNear();if(w)return w}
 for(const c of M.cont.concat(RUN.cont||[])){if(RUN.looted[c.id]||(c.ev&&c.ev!==RUN.today)||((c.kind==='dig'||c.kind==='tdig')&&!c.found))continue;const d=Math.hypot(C.x-c.x,C.y-c.y);if(d<(c.kind==='dump'||c.kind==='hoard'?27:19)&&d<bd){bd=d;b={k:'cont',c,n:c.kind==='dig'||c.kind==='tdig'?'DIG UP SOMETHING BURIED':'SEARCH '+CONT[c.kind].n}}}
 for(let i=0;i<M.bowls.length;i++){const w=M.bowls[i];if(RUN.bowls[i])continue;const d=Math.hypot(C.x-w.x,C.y-w.y);if(d<16&&d<bd&&C.hp<catStats().hp){bd=d;b={k:'bowl',i,n:'EAT'}}}
 return b}
function raidUpdate(dt){TSTEP=true;if(coop())return partyUpdate(dt);raidStep(dt,true)}
/* one cat's step; W: this is the step that also moves the street (once a frame) */
function raidStep(dt,W){if(C.eject){ejectNow();if(state!=='raid'||C.down)return}photoTick(dt);const M=RUN.M,s=catStats();if(W&&TSTEP){TSTEP=false;RUN.t+=dt;if(RUN.shake>0)RUN.shake=Math.max(0,RUN.shake-dt*30)}if(RUN.fullT>0)RUN.fullT-=dt;
 if(RUN.overT>0){RUN.overT-=dt;for(const e of RUN.foes)foeUpdate(e,dt);if(RUN.overT<=0){state='over';snd(220,.4,80,'triangle',.06)}return}
 if(W&&RUN.phase===0&&dusk()){RUN.phase=1;say('THE SUN IS GOING DOWN',3,'#ffb060')}
 if(W&&RUN.phase===1&&night()){RUN.phase=2;say('NIGHT. THE RACCOONS ARE UP.',3.5,'#9ab0ff');snd(110,.6,70,'triangle',.06)}
 /* timers */
 for(const k of['inv','hurt','hissCd','hissA','comboT','cheer','stink','wet'])if(C[k]>0)C[k]-=dt;
 sprinklers(dt);
 /* the creek: wading soaks you and slows you down */
 if(M.cell&&M.cell(C.x,C.y)===8&&!C.up){if(!(C.wet>0)&&!SV.stats.waded){SV.stats.waded=1;say('THE CREEK. WET PAWS, SLOW CAT.',2.6,'#9ad8ff')}C.wet=12;C.wading=true}else C.wading=false;
 /* skunk spray: it stings, it slows you, and you will smell of it for a while */
 for(const c of RUN.clouds){if(W)c.t-=dt;if(!C.down&&Math.hypot(C.x-c.x,C.y-c.y)<c.r){if(!(C.stink>RAID.stink-1)){C.stink=RAID.stink;say('YOU STINK. EVERYTHING CAN SMELL YOU.',2.5,'#c8e070')}C.hp-=3*dt;C.inCloud=true;if(C.hp<=0){C.hp=0;knockedOut()}}}
 RUN.clouds=RUN.clouds.filter(c=>c.t>0);
 if(C.charges<s.charges){C.dashCd-=dt;if(C.dashCd<=0){C.charges++;C.dashCd=s.pounceCd}}
 C.sneak=IN.sup&&C.dashT<=0;yowlTick(dt);catSounds(dt);
 /* what is in reach */
 PROMPT=C.up?null:nearThing();const threat=RUN.foes.some(e=>!e.dead&&e.al&&Math.hypot(e.x-C.x,e.y-C.y)<60)||catcherNear();
 /* actions */
 if(catPushed(dt)){C.mv=false}
 else if(C.dashT>0){C.dashT-=dt;C.x+=C.ax*300*dt;C.y+=C.ay*300*dt;mapCollide(M,C,5);C.mv=true;if(C.dashT<=0)pounceLand()}
 else{
  if(C.up){C.upT+=dt;RUN.search=null;   /* up on something, the bin below is not being searched */
   C.z=Math.min(C.up.h!==undefined?C.up.h:C.up.s*(C.up.pine?40:44),C.upT*110);C.mv=false;if(Math.hypot(IN.mx,IN.my)>.2){const l=Math.hypot(IN.mx,IN.my);C.ax=IN.mx/l;C.ay=IN.my/l}if(IN.pdash&&C.upT>.25)climbDown();else if(IN.pb)hiss();
   /* on a car or a bin (not a tree, not a fence top): lean one way a moment and you hop off that side */
   else if(C.up&&C.up.perch&&C.up.perch!=='fence'&&C.upT>.5&&Math.hypot(IN.mx,IN.my)>.5){C.upHold=(C.upHold||0)+dt;if(C.upHold>.4){C.upHold=0;hopOff(M)}}else C.upHold=0}
  else{
  if(IN.pdash){if(C.mouth)ftxt(C.x,C.y,'TOO HEAVY TO POUNCE','#ff8a7a');else{const t=treeNear(M,C.x,C.y,17);if(t&&!RUN.search)climbUp(t);else{const p=perchNear(M,C);if(p&&!RUN.search)jumpUp(p);else pounce()}}}
  if(IN.pb)hiss();
  smellTick(dt);
  if(RUN.search){const sc=RUN.search,c=sc.c,K=CONT[c.kind];
   if(!IN.a||Math.hypot(C.x-c.x,C.y-c.y)>30)RUN.search=null;
   else{sc.t+=dt;if(((sc.t*6)|0)!==(((sc.t-dt)*6)|0)){noise(.04,K.loud?.3:.12,K.loud?500:1800,K.loud?'lowpass':'highpass')}
    if(K.loud&&!RAINY[RUN.today])for(const e of RUN.foes)if(!e.dead&&!e.al&&Math.hypot(e.x-c.x,e.y-c.y)<130){e.aw=Math.min(1,e.aw+dt*.5);if(e.aw>=1)e.al=true}
    if(sc.t>=K.t*s.search){RUN.looted[c.id]=1;RUN.search=null;RUN.searched=(RUN.searched||0)+1;if(c.site)siteLooted(c);if(c.onLoot)c.onLoot(c);const n=K.n0+((Math.random()*(K.n1-K.n0+1))|0)+(RUN.today==='trash'&&(c.kind==='can'||c.kind==='bin')?1:0);const fr=farness(c.x,c.y),n2=n+(fr>.6&&Math.random()<fr-.4?1:0);if(c.kind==='pkg')crime(1.1,c.x,c.y,'pkg','HEY! THAT\'S MY PACKAGE!');else if(c.kind==='tshelf'||c.kind==='bargain'||c.kind==='donbox')crime(.6,c.x,c.y,'shoplift','HEY! PUT THAT DOWN!');else if(c.kind==='prep'||c.kind==='fridge')crime(.4,c.x,c.y,'kitchen','HEY! THAT IS AN ORDER!');else if(c.kind==='sale')crime(.8,c.x,c.y,'sale','HEY! THOSE ARE FOR SALE!');else if(c.kind==='basket')crime(.6,c.x,c.y,'basket','THAT\'S OUR LUNCH!');else if(c.kind==='can'||c.kind==='bin'||c.kind==='dump')crime(.25,c.x,c.y,'trash','UGH, OUT OF THE TRASH!');
    if(c.items){for(const it of c.items)dropItem(it,c.x,c.y+6,true);say('YOUR THINGS. NOW THE BACK DOOR.',2.5,'#a8f080')}
    if(c.treasure){dropItem(c.treasure,c.x,c.y+6,true);say('A TREASURE: '+ITEMS[c.treasure].n+'. GET IT HOME.',3.5,'#ffd94d');RUN.shake=Math.max(RUN.shake,4)}
    for(let i=0;i<n2;i++)dropItem(rollTable(K.table,has('nose')||RUN.today==='early',fr),c.x,c.y+6,true);snd(660,.07,990,'triangle',.04)}}}
  else if(IN.pa){
   if(PROMPT&&!threat){if(PROMPT.k==='cont'){RUN.search={c:PROMPT.c,t:0}}else if(PROMPT.k==='npc')nbTalk(PROMPT.nb);else if(PROMPT.k==='door')doorUse(PROMPT);else if(PROMPT.k==='valve')wwValve();else if(PROMPT.k==='board')lfUse();else{RUN.bowls[PROMPT.i]=1;C.hp=Math.min(s.hp,C.hp+35);ftxt(C.x,C.y,'+35','#a8f080');snd(440,.08,660,'triangle')}}
   else if(C.swing<=0)clawSwing()}
  if(C.swing>0){C.swing-=dt;if(C.hitAt>=0&&C.swing<=C.hitAt){C.hitAt=-1;clawHit()}}
  if(!RUN.search)moveCat(M,dt,s.spd*(C.sneak?(has('soft')?.75:.5):1)*(C.swing>0?.45:1)*(C.inCloud?.6:1)*(C.wet>0?.78:1)*(C.wading?.6:1)*(onSnow()?.82:1)*mouthSlow());else C.mv=false}C.inCloud=false}
 if(Math.hypot(C.x-(C.homeX!==undefined?C.homeX:M.home.x),C.y-(C.homeY!==undefined?C.homeY:M.home.y))>70)RUN.leftHome=true;
 /* the animals */
 if(!RUN.flow||(RUN.flow.t-=dt)<=0)flowBuild();
 /* the map is big: only what is within a few blocks of the cat (or hunting it) is awake */
 if(W){const act=RUN.foes.filter(e=>e.hunt||e.dead||nearAnyP(e.x,e.y,800));for(const e of act)withNearest(e.x,e.y,()=>foeUpdate(e,dt));
 for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const a=act[i],b=act[j];if(a.dead||b.dead||a.z>12||b.z>12)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=(a.r+b.r)*.8;if(d<m&&d>.01){const p=(m-d)/2;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p}}
 RUN.foes=RUN.foes.filter(e=>!(e.dead&&e.dyT>=1))}
 /* cars, buses, trucks, bikes, people, accidents */
 if(W){if(RUN.inside){for(const p of RUN.peds)withNearest(p.x,p.y,()=>pedUpdate(p,dt));heatUpdate(dt);insideUpdate(dt)}else{trafficUpdate(dt);heatUpdate(dt);nbUpdate(dt);goodUpdate(dt);wxUpdate(dt);lootUpdate(dt);stormUpdate(dt);heistUpdate(dt);wwUpdate(dt);siteUpdate(dt);animalVoices(dt);tutTick(dt);escUpdate(dt);lfTick()}}
 /* what comes out after dark: coyotes in the parks, owls in the trees */
 if(W&&!RUN.inside&&night()&&!RUN.nightOut){RUN.nightOut=1;for(const sp of[CITY.spots.parkE,CITY.spots.parkW])for(let k=0;k<(sp===CITY.spots.parkE?2:1);k++){const o={x:sp[0]+R(-60,60),y:sp[1]+R(-60,60)};mapCollide(M,o,8);RUN.foes.push(mkFoe('coyote',o.x,o.y))}
  const tr=M.trees.filter(t=>{const d=Math.hypot(t.x-C.x,t.y-C.y);return d>350&&d<1000});for(let k=0;k<3&&tr.length;k++){const t=tr[(Math.random()*tr.length)|0];RUN.foes.push(mkFoe('owl',t.x,t.y+10))}}
 if(W&&!RUN.inside&&night()){RUN.spawnT-=dt;const hunters=RUN.foes.filter(e=>e.night&&!e.dead).length,cap=Math.min(5,2+Math.floor((RUN.t-RAID.night)/60));
  if(RUN.spawnT<=0&&hunters<cap){RUN.spawnT=12;const pts=M.night.filter(p=>Math.hypot(p[0]-C.x,p[1]-C.y)>200).sort((a,b)=>Math.hypot(a[0]-C.x,a[1]-C.y)-Math.hypot(b[0]-C.x,b[1]-C.y));const p=pts[0]||M.night[0];RUN.foes.push(mkFoe('raccoon',p[0],p[1],{night:1}))}}
 /* thrown things */
 for(const p of RUN.projs){if(W){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(mapBlocked(M,p.x,p.y,1)&&!mapLOS(M,p.x-p.vx*.02,p.y-p.vy*.02,p.x,p.y))p.life=0}if(p.life>0&&Math.hypot(p.x-C.x,p.y-C.y)<(p.big?9:7)){p.life=0;RUN.hitBy=p.by||null;hurtCat(p.dmg)}}
 RUN.projs=RUN.projs.filter(p=>p.life>0);
 if(W)for(const t of RUN.traps)if(t.arm>0)t.arm-=dt;RUN.traps=RUN.traps.filter(t=>!t.used);
 /* things on the ground: they hop out of the bin, then you walk over them */
 for(const d of RUN.drops){if(d.t<.35){if(W){d.t+=dt;const u=Math.min(1,d.t/.35);d.x=lerp(d.x,d.tx,u*.3);d.y=lerp(d.y,d.ty,u*.3)}continue}
  {const dd=Math.hypot(d.x-C.x,d.y-C.y);if(dd<34&&dd>1&&RUN.pack.length<s.pack&&!C.down&&!guarded(d)&&!ITEMS[d.it].big){d.x+=(C.x-d.x)/dd*120*dt;d.y+=(C.y-d.y)/dd*120*dt}} /* close enough: it comes to you */
  if(Math.hypot(d.x-C.x,d.y-C.y)<11&&!C.down&&!guarded(d)){if(ITEMS[d.it].big)mouthPick(d);else if(RUN.pack.length<s.pack){d.got=true;RUN.pack.push(d.it);insideTook(d.it);ftxt(C.x,C.y-6,ITEMS[d.it].n,ITEMS[d.it].c);snd(880,.05,1320,'triangle',.035)}
   else{/* full: trade up. The cheapest thing you carry is spat out for anything worth more */
    let mi=-1;for(let i=0;i<RUN.pack.length;i++)if(!ITEMS[RUN.pack[i]].q&&(mi<0||ITEMS[RUN.pack[i]].v<ITEMS[RUN.pack[mi]].v))mi=i;
    if(mi>=0&&(d.q||ITEMS[d.it].v>ITEMS[RUN.pack[mi]].v)){const old=RUN.pack[mi];RUN.pack[mi]=d.it;d.got=true;ftxt(C.x,C.y-6,ITEMS[d.it].n,ITEMS[d.it].c);snd(880,.05,1320,'triangle',.035);RUN.drops.push({it:old,x:C.x-C.ax*14,y:C.y-C.ay*14,t:9})}
    else if(RUN.fullT<=0){RUN.fullT=2.5;say('MOUTH FULL',1.2,'#ff8a7a')}}}}
 RUN.drops=RUN.drops.filter(d=>!d.got);
 /* the way home: stand on it and hold still */
 RUN.ext=null;for(const x of(C.exts||M.ext))if(Math.hypot(C.x-x.x,C.y-x.y)<22)RUN.ext=x;
 if(RUN.ext&&RUN.leftHome&&!threat&&C.dashT<=0&&!C.up){RUN.extT+=dt;if(((RUN.extT*4)|0)!==(((RUN.extT-dt)*4)|0))snd(440+RUN.extT*120,.04,0,'triangle',.03);if(RUN.extT>=RAID.extractT)extractNow()}else RUN.extT=Math.max(0,RUN.extT-dt*2);
 /* bits */
 if(W)for(const q of RUN.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vz-=160*dt;q.life-=dt}RUN.parts=RUN.parts.filter(q=>q.life>0);
 if(W)for(const q of RUN.txt){q.t-=dt;q.z+=22*dt}RUN.txt=RUN.txt.filter(q=>q.t>0);
 if(W)for(const q of RUN.rings)q.t-=dt;RUN.rings=RUN.rings.filter(q=>q.t>0);
 if(IN.pstart&&state==='raid'){uiSel=0;pauseFrom='raid';state='pause'}}

/* ---------------- pause / end screens ---------------- */
/* ---------------- the cat screen ---------------- */
let CT=null,catFirst=false;
function catOpen(first){catFirst=first;CT=Object.assign({name:'',coat:0,collar:0,girl:false},SV.cat||{});uiSel=0;holdRepeat();state='cat'}
function catDone(){CT.name=(CT.name||'').trim().toUpperCase().slice(0,12)||'KITTY';SV.cat=CT;CT=null;svSave();nameBox(false);meow();
 if(catFirst){homeEnter(false);say('WELCOME HOME, '+SV.cat.name,3,'#ffd94d')}else state='home'}
function catUpdate(dt){uiSel=nav(uiSel,5);const lr=(pressed('right')?1:0)-(pressed('left')?1:0);
 if(lr){if(uiSel===1)CT.coat=(CT.coat+lr+COATS.length)%COATS.length;else if(uiSel===2)CT.collar=(CT.collar+lr+COLLARS.length)%COLLARS.length;else if(uiSel===3)CT.girl=!CT.girl;snd(520,.04)}
 if(pressed('a')){if(uiSel===0)nameBox(true,true);else if(uiSel===4)catDone();else if(uiSel===3){CT.girl=!CT.girl;snd(520,.04)}else{if(uiSel===1)CT.coat=(CT.coat+1)%COATS.length;else CT.collar=(CT.collar+1)%COLLARS.length;snd(520,.04)}}
 if(pressed('b')&&!catFirst){CT=null;nameBox(false);state='home'}}
/* ---------------- sprinklers: on in the morning, a wet cat is a slow cat ---------------- */
function sprinklers(dt){if(!RUN.spr||RUN.t>85)return;for(const s of RUN.spr){if(Math.abs(s.x-C.x)>60||Math.abs(s.y-C.y)>60)continue;const a=time*s.sp+s.ph,dx=C.x-s.x,dy=C.y-s.y,d=Math.hypot(dx,dy);
 if(d<40&&d>3&&!C.up&&Math.abs(wrapA(Math.atan2(dy,dx)-a))<.5){if(!(C.wet>0))snd(1200,.1,600,'sine',.03);if(!SV.stats.wet){SV.stats.wet=1;say('SPLASH. A WET CAT IS A SLOW CAT.',2.6,'#9ad8ff')}C.wet=12}}}
let pauseSure=false;
/* the pause menu's rows, by what they do */
function pauseItems(){return pauseFrom==='home'?['go','mus','cat','quit']:['go','mus','quit']}
function pauseUpdate(){const L=pauseItems(),n=L.length;uiSel=nav(uiSel,n);const id=L[uiSel];if(pressed('up')||pressed('down'))pauseSure=false;
 if(pressed('b')||pressed('start')){pauseSure=false;state=pauseFrom;return}
 if(pressed('a')){if(id==='go'){pauseSure=false;state=pauseFrom}
  else if(id==='mus'){SV.mus=SV.mus===0?1:0;svSave();snd(520,.05)}
  else if(id==='cat')catOpen(false);
  else if(pauseFrom==='home'){state='title'}
  else if(!pauseSure){pauseSure=true;snd(300,.08,200)}else if(coop()){pauseSure=false;state='raid';partyQuit()}else{pauseSure=false;state='raid';C.hp=0;knockedOut();RUN.overT=.01}}}
function endUpdate(dt){RUN.endT=(RUN.endT||0)+dt;if(C.cheer>0)C.cheer-=dt;if(RUN.endT>.6&&(pressed('a')||pressed('start'))){const r=RUN;if(r.result&&r.result.putdown){newCat();return}homeEnter(true);if(r.opieNew){say('SOMETHING MOVED IN UNDER THE PORCH',4,'#d8c8d0');return}if(SV.lvl>1&&ptsLeft()>0)say('SKILL POINT WAITING AT THE SCRATCHING POST',4,'#ffd94d')}}

function gameUpdate(dt){time+=dt;IN=readIn();if(banT>0)banT-=dt;
 if(state==='splash')splashUpdate(dt);
 else if(state==='title'){if(pressed('a')||pressed('start')){audioWake();musStart();meow();state='menu';menuSel=0;holdRepeat()}}
 else if(state==='menu')menuUpdate();else if(state==='settings')settingsUpdate();else if(state==='keys'){if(pressed('a')||pressed('b')||pressed('start'))state='settings'}
 else if(state==='credits')creditsUpdate(dt);else if(state==='lobby')lobbyUpdate();else if(state==='pend')partyEndUpdate(dt);
 else if(state==='cat')catUpdate(dt);
 else if(state==='home')homeUpdate(dt);else if(state==='house')houseUpdate(dt);
 else if(state==='talk')talkUpdate(dt);
 else if(state==='tree')treeUpdate();
 else if(state==='stash'){if(stashPage===2)treasureUpdate();if(pressed('left')||pressed('right')){stashPage=(stashPage+(pressed('left')?2:1))%3;snd(520,.04)}else if(pressed('a')||pressed('b')||pressed('start'))state='home'}
 else if(state==='decor')decorUpdate();
 else if(state==='place')placeUpdate(dt);
 else if(state==='deploy')deployUpdate();
 else if(state==='raid'){if(HSTOP>0){HSTOP-=dt;if(IN.pstart){uiSel=0;pauseFrom='raid';state='pause'}}else raidUpdate(dt)}
 else if(state==='pause')pauseUpdate();
 else if(state==='over'||state==='win')endUpdate(dt)}
