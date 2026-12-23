/* =====================================================================
   FIVE HOLE — the game on the ice
   Team 0 shoots at +x, team 1 at -x. Everything steps at 60 Hz.
   ===================================================================== */
let GM=null;
const DT=1/60;
/* which way a team attacks. v0.47 half ice: the side with the puck cleared attacks the one net (+x), the other side defends it */
const tdir=t=>GM&&GM.half?(t===GM.hoff?1:-1):t?-1:1;
const fwd=p=>[Math.sin(p.yaw),Math.cos(p.yaw)];
const dist=(a,b)=>hyp(a.x-b.x,a.z-b.z);
function mkSkater(i,team,spec,slot){const ch=spec.ch;return{i,id:'sk'+i,team,slot,ch,stick:spec.stick||'st0',celly:spec.celly!==undefined&&spec.celly>=0?spec.celly:[...(ch.id||'x')].reduce((h,c)=>h+c.charCodeAt(0),i)%CELLYS.length,name:spec.name||ch.n,attr:Object.assign({},spec.attr),human:spec.human||null,
 x:0,z:0,vx:0,vz:0,yaw:team?-1.5708:1.5708,st:'skate',t:0,dur:0,stam:100,juice:spec.juice||0,chg:0,cdP:0,cdC:0,cdD:0,cdM:0,lax:0,mvT:-9,reach:0,box:0,out:0,dk:1,lock:false,
 fx:{turbo:0,cannon:0,giant:0,frozen:0},fire:false,recvAt:-9,hadT:-9,callT:-9,stats:{g:0,a:0,h:0,stl:0,sog:0,sup:0,onet:0,pen:0,mv:0,mvg:0,ps:0,blk:0,tip:0,tipg:0,ppg:0,shg:0,brkg:0,rebg:0},bd:spec.human==='local'&&!GM.net?badgeAll():null,
 in:{mx:0,mz:0,turbo:false,a:false,bDown:false,bHeld:false,bUp:false,sp:false,sup:false},ai:{t:rnd(0,.3),tx:0,tz:0,turbo:false,shootT:0,lat:pick([-1,1])},sayT:0,sayS:''}}
function mkGoalie(team,ch){return{team,ch:skCh(ch,'goal'),id:'gk'+team,x:-tdir(team)*(GX-5),z:0,tz:0,yaw:tdir(team)*1.5708,st:'skate',t:9,hold:0,goalie:true,saves:0}}
/* cfg: {mode,tier,teams:[[spec..],[spec..]],goalies:[id,id],bet,lad,net} */
function startMatch(cfg){const md=MODES[cfg.mode],T=TIERS[cfg.tier||0];
 cutsReset();for(const k in SPV)delete SPV[k];GM={cfg,md,tier:T,ruckus:!!md.ruckus,to:md.to,P:[],G:[],score:[0,0],phase:'intro',pt:0,t:0,ev:[],evn:0,pw:[],pwT:6,streak:{id:-1,n:0},slow:0,shake:0,you:-1,
  puck:{x:0,z:0,y:0,vx:0,vz:0,vy:0,own:null,gown:null,last:null,lastTeam:-1,to:null,toT:0,hot:false,sup:false,low:false,onet:false,noPick:null,noT:0,tested:false,shooter:null,px:0,pz:0,trail:[]},
  so:cfg.mode==='so'?{n:0,goals:0,t:0,done:false}:null,dr:cfg.mode==='dr'?drillNew(cfg):null,playc:0,cam:{x:0,z:0,k:0,ldx:0,ldz:0,drv:0,hz:0,hq:null,init:0,fs:0,rear:0},gkq:[clamp(T.ai,.6,1),T.ai],over:null,goalT:0,net:cfg.net||null,ai:T.ai,cheer:0};
 let i=0;for(let t=0;t<2;t++)cfg.teams[t].forEach((sp,s)=>{const p=mkSkater(i++,t,sp,s);if(sp.lp)p.lp=sp.lp;insInit(p,sp);GM.P.push(p);if(sp.human==='local'&&!sp.lp)GM.you=p.i});GM.me=GM.you;
 GM.bench=[0,1].map(t=>cfg.spares&&cfg.spares[t]&&!cfg.net?{ch:cfg.spares[t].ch,name:cfg.spares[t].name||cfg.spares[t].ch.n,attr:Object.assign({},cfg.spares[t].attr),stick:cfg.spares[t].stick||'st0',celly:cfg.spares[t].celly||0,stats:null,fat:0,off:0,team:t}:null);GM.chgT=[0,0];
 for(let t=0;t<2;t++)GM.G.push(cfg.goalies[t]?mkGoalie(t,CHX[cfg.goalies[t]]||CHX.merv):null);
 /* v0.47 one on one is half ice: one net, the far goalie goes home */
 if(md.half&&!cfg.net){GM.half=1;GM.hoff=0;GM.hck=0;GM.tib=0;const g=GM.G[1]||GM.G[0];GM.G=[null,null];if(g){g.team=1;g.x=GX-5;GM.G[1]=g}}
 if(cfg.lad!==undefined)GM.ai=clamp(.4+cfg.lad*.11,.3,1.05),GM.gkq=[.9,clamp(.6+cfg.lad*.07,.5,1)];
 useVenue(T.id);ANIM.clear();faceoffSpots(true);
 GM.rec=recOn(GM)?[]:null;
 GM.rv=[];for(const p of GM.P)if(p.team===0){const r=rivOf(p);if(r)GM.rv.push([p,r])}
 if(cfg.mode!=='hub'){if(GM.rv.length&&cfg.mode!=='dr'&&cfg.mode!=='so'&&cfg.mode!=='fs'){const[a,b]=pick(GM.rv);callB('riv',{n:a.name,m:b.name});burn(b,a)}else callB('open',{v:T.n});persOpen();music(jukeOf('game'))}return GM}
const SPOTS=[[-15,0],[-34,30],[-58,-12]];
/* v0.41 line changes. Each side has one skater over the boards by its own gate. A tired AI skater changes at a stoppage, or on the
   fly with the puck in the other half: he skates to the gate and the fresh one steps on there. You are never changed. */
const benchOK=t=>GM.bench&&GM.bench[t]&&!GM.net&&GM.phase!=='over';
const benchSpot=t=>[-tdir(t)*GATES[1],RZ-5];
function benchSwap(p){const B=GM.bench[p.team],now=GM.t;if(!B)return;
 const out={ch:p.ch,name:p.name,attr:p.attr,stick:p.stick,celly:p.celly,stats:p.stats,fat:p.fat||0,off:now,team:p.team};
 p.ch=B.ch;p.name=B.name;p.attr=Object.assign({},B.attr);p.stick=B.stick;p.celly=B.celly;p.stats=B.stats||{g:0,a:0,h:0,stl:0,sog:0,sup:0,onet:0,pen:0,mv:0,mvg:0,ps:0,blk:0,tip:0,tipg:0,ppg:0,shg:0,brkg:0,rebg:0};
 p.fat=Math.max(0,B.fat-(now-B.off)/35);p.stam=100;p.lock=false;p.ai.chg=0;p.played=1;GM.bench[p.team]=out;GM.chgT[p.team]=now;
 if(p.team===GM.P[GM.you].team)call('LINE CHANGE',p.name+' ON · '+out.name+' OFF','#9ff5e8')}
function benchStop(){for(const t of[0,1]){if(!benchOK(t))continue;const c=GM.P.filter(q=>q.team===t&&q.human===null&&q.box<=0&&(q.fat||0)>.4).sort((a,b)=>b.fat-a.fat)[0];if(c)benchSwap(c)}}
function faceoffSpots(first,fx,fz){const pk=GM.puck;GM.fox=fx||0;GM.foz=fz||0;GM.ps=null;GM.foW=0;GM.tie=null;for(const p of GM.P)p.drawAt=undefined;if(!first){for(const p of GM.P)p.fat=(p.fat||0)*.7;benchStop()}Object.assign(pk,{x:GM.fox,z:GM.foz,px:GM.fox,y:first?0:26,vx:0,vz:0,vy:0,own:null,gown:null,to:null,hot:false,sup:false,last:null,lastTeam:-1});
 for(const p of GM.P){if(p.box>0)continue;const s=SPOTS[p.slot%3],d=tdir(p.team);p.x=s[0]*d+GM.fox;p.z=clamp(s[1]*d+GM.foz,-RZ+12,RZ-12);p.vx=p.vz=0;p.yaw=d*1.5708;p.st='skate';p.t=0;p.chg=0;p.fx.frozen=0}
 for(const g of GM.G)if(g){g.z=0;g.tz=0;g.hold=0;g.st='skate';g.t=9}
 if(GM.so){const y=GM.P[0];y.x=-30;y.z=0;pk.x=-22;pk.y=0;pk.own=y;GM.so.t=8}
 if(GM.half)halfSpots()}
/* ---- v0.47 half ice: one net at +x, a wall at the red line, and the pond's rule: take the puck off him and you carry it back
   past the blue line before you can score. After a goal the side that gave it up checks it at the top ---- */
function halfFlip(t){const G=GM;G.hoff=t;G.tib=0;const g=G.G[0]||G.G[1];G.G=[null,null];if(g){g.team=1-t;G.G[1-t]=g}}
function halfSpots(){const G=GM,pk=G.puck,t=G.hck;halfFlip(t);const a=G.P.find(p=>p.team===t),b=G.P.find(p=>p.team!==t);
 if(a){a.x=BLX-10;a.z=0;a.yaw=1.5708}if(b){b.x=BLX+52;b.z=0;b.yaw=-1.5708;b.cdC=1.2}if(a){pk.x=a.x+6;pk.z=0;pk.y=0;pk.own=a;pk.last=a;pk.lastTeam=t}}
function halfStep(){const G=GM,pk=G.puck,o=pk.own;if(!G.half||G.phase!=='live')return;
 if(o&&!o.goalie&&o.team!==G.hoff){if(!G.tib){G.tib=1;if(o.human==='local')call('TAKE IT BACK','PAST THE BLUE LINE','#ffd94d')}if(o.x<BLX-2){halfFlip(o.team);if(o.human==='local')call('CLEARED','GO','#58d078');fxs2('tick')}}
 else if(o&&o.team===G.hoff)G.tib=0;
 /* the goalie has it: it goes to the man defending, who has to take it back */
 if(pk.gown&&!G.tib)G.tib=2}
/* the far half is shut: a row of cones along the red line */
function halfDraw(){for(let z=-RZ+10;z<=RZ-10;z+=13){mPush();mT(-2,2,z);mS(2.4,4,2.4);draw(MESH.cube,{c:[1,.5,.12]});mPop();mPush();mT(-2,2.6,z);mS(2.6,.9,2.6);draw(MESH.cube,{c:[1,1,1]});mPop()}}
function halfNoGoal(){const G=GM;fxs('whistle');call('NO GOAL','TAKE IT BACK FIRST','#e84a5f');G.hck=G.hoff;G.phase='faceoff';G.pt=0;faceoffSpots()}
/* ---- events: calls, sounds and speech go through here so an online guest hears the same game ---- */
function ev(o){o.n=++GM.evn;GM.ev.push(o);if(GM.ev.length>10)GM.ev.shift();playEv(o)}
function fxs(s){if(GM.net==='host')ev({k:'s',s});else sfx(s)}
/* v0.43 feel: what happened to YOU, in the hands. A flash at the screen's edge, a buzz on a phone, rumble on a pad.
   Phones: navigator.vibrate where the browser has it (Android); iPhone Safari has none, so it flips a hidden switch, which some
   newer iPhones answer with a tick. Settings: FEEL. */
const FEELK={hitme:{c:'232,74,95',a:.55,v:[38],r:[.9,.6,140]},ihit:{c:'255,255,255',a:.32,v:[22],r:[.5,.7,90]},boards:{c:'232,74,95',a:.4,v:[28],r:[.7,.4,110]},
 post:{c:'125,227,255',a:.38,v:[12,40,14],r:[.2,.8,70]},goal:{c:'255,217,77',a:.5,v:[30,60,30,60,70],r:[.8,.8,380]},goalvs:{c:'40,40,60',a:.35,v:[16],r:[.3,.2,80]}};
let FEELT=0,FEELSW=null;
function feel(k,s){const F=FEELK[k];if(!F||S.set.feel===0)return;const now=performance.now();if(now-FEELT<70)return;FEELT=now;s=clamp(s===undefined?1:s,.3,1);
 const el=document.getElementById('feel');if(el){el.style.boxShadow='inset 0 0 '+Math.round(60+90*s)+'px '+Math.round(10+30*s)+'px rgba('+F.c+','+(F.a*s).toFixed(2)+')';el.style.transition='none';el.style.opacity='1';void el.offsetWidth;el.style.transition='opacity .45s ease-out';el.style.opacity='0'}
 if(IN.touch){try{if(navigator.vibrate)navigator.vibrate(F.v.map(x=>Math.round(x*(.6+.4*s))));else{if(!FEELSW){const l=document.createElement('label');l.style.cssText='position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');l.appendChild(i);document.body.appendChild(l);FEELSW=l}FEELSW.click()}}catch(e){}}
 if(IN.px&&IN.px.on&&navigator.getGamepads){for(const g of navigator.getGamepads())if(g&&g.connected&&g.vibrationActuator&&(!couchOn()||devP1().pad(g.index)))try{g.vibrationActuator.playEffect('dual-rumble',{duration:F.r[2],strongMagnitude:F.r[0]*s,weakMagnitude:F.r[1]*s})}catch(e){}}}
const isMe=p=>p&&GM.you>=0&&p.i===GM.you&&p.human==='local';
/* v0.44 reactions: what the body does about what just happened, over the top of the skating (the legs keep going) */
const RXD={lifted:.7,rue:1.1,ping:1.4,shake:1.3,pump:.95,tap:1.0,slump:1.1};
function react(p,k,ch){if(!p||p.goalie||p.box>0||GM.fight||Math.random()>(ch===undefined?1:ch))return;if(p.rx&&GM.t-p.rxT<RXD[p.rx]*.6)return;p.rx=k;p.rxT=GM.t}
function stickTaps(p,r){for(const q of GM.P)if(q!==p&&q.team===p.team&&q.st==='skate'&&GM.puck.own!==q&&hyp(q.x-p.x,q.z-p.z)<(r||50))react(q,'tap',.45)}
function call(a,b,c,big){ev({k:'c',a,b:b||'',c:c||'#ffd94d',g:big?1:0})}
function callB(kind,v){const L=pick(BOOTH[kind]),f=s=>s.replace(/\{(\w)\}/g,(m,k)=>v&&v[k]||'');ev({k:'b',a:f(L[0]),b:f(L[1])})}
function sayP(p,s){if(!s)return;ev({k:'y',i:p.i,s})}
/* rivals: every Pocket Lantern skater has an opposite in Mistake Bay, and they say so */
function isRiv(a,b){return!!a&&!!b&&a.team!==b.team&&!a.goalie&&!b.goalie&&(a.ch.opp===b.ch.id||b.ch.opp===a.ch.id)}
function rivOf(p){return GM.P.find(q=>isRiv(p,q))}
function burn(p,t){const L=p.ch.burn;if(L&&L.length&&t)sayP(p,pick(L).replace(/\{T\}/g,t.name))}
/* ---- one skater, one step ---- */
function maxSpd(p){let v=(52+p.attr.spd*.36)*(atRink('first')?1.05:1);if(p.human===null)v*=p.team===0&&GM.you>=0&&!GM.cfg.vs?.96:(.84+.16*GM.ai);if(p.fx.turbo>0)v*=1.25;if(p.fx.frozen>0)v*=.4;if(p.fx.giant>0)v*=.94;if(GM&&GM.puck.own===p)v*=.95;return v}
function stepSkater(p,dt){const I=p.in,pk=GM.puck,has=pk.own===p;
 for(const k in p.fx)if(p.fx[k]>0)p.fx[k]-=dt;if(p.human){const b=!!(I.bHeld||I.wrist);if(b&&!p.bh0)p.bhT=GM.t;p.bh0=b}p.cdP-=dt;p.cdC-=dt;p.cdD-=dt;p.cdM-=dt;p.t+=dt;if(p.lax>0){p.lax-=dt;if(!has||p.st==='down')p.lax=0}if(p.mvShowT>0)p.mvShowT-=dt;if(p.dgT>0)p.dgT-=dt;if(!has)p.sh=0;p.reach=has&&p.lax<=0?I.reach||0:0;if(p.sayT>0)p.sayT-=dt;
 if(p.box>0){p.box-=dt;p.st='box';if(p.box<=0){p.st='skate';p.x=tdir(p.team)*-24;p.z=RZ-9;p.vx=p.vz=0;fxs('drop')}return}
 if(p.st==='down'){const bel=p.fall!==-1&&p.fall!==2&&p.fall!==-2&&p.fall!==3,fr=bel&&p.t<p.dur-.45?1.1:2.4;p.vx*=1-fr*dt;p.vz*=1-fr*dt;
  {const lg=((p.attr.spd||60)+(p.attr.sta||60))/2;p.t+=dt*Math.max(-.25,(lg-60)*.006+(I.turbo?.5:0))}
  if(GM.phase==='live'&&hyp(p.vx,p.vz)<40)for(const q of GM.P){if(q===p||q.st!=='skate'||q.goalie||q.box>0||dist(p,q)>14.3||GM.t-(q.tripT||-9)<3)continue;/* v0.65 the bubble got wider in v0.57 and nobody could get near enough to trip: it's at contact now, going at him, and not the man who just put him there */if(q===p.hitBy&&GM.t-(p.hitT||-9)<1.6)continue;const qs=hyp(q.vx,q.vz),ql=dist(p,q)||1;if(qs<58||(q.vx*(p.x-q.x)+q.vz*(p.z-q.z))/ql<40||Math.random()>.55)continue;q.tripT=GM.t;q.st='down';q.t=0;q.dur=.95;q.fall=1;q.vx*=.8;q.vz*=.8;q.chg=0;fxs2('stop');if(GM.puck.own===q)loose(q.vx*.5,q.vz*.5,null,q);if(q.human==='local'||p.human==='local')pop('TRIPPED UP',q.x,15,q.z,'#ffd94d')}if(p.spin){p.yaw+=p.spin*dt;p.spin*=1-3.5*dt}if(p.t>=p.dur){p.st='skate';p.t=0;p.spin=0;react(p,'shake',.6)}}
 else if(p.st==='stag'){p.vx*=1-1.8*dt;p.vz*=1-1.8*dt;if(p.t>=p.dur){p.st='skate';p.t=0}}
 else if(p.st==='block'){p.vx*=1-3*dt;p.vz*=1-3*dt;
   /* v0.56 drop to block: held, you stay down in the lane (it costs legs); bite on a fake and you're down a while longer */
   if(p.blkH){p.stam=Math.max(0,p.stam-9*dt);if((p.blkBit>GM.t)||((I.blkHold||GM.t<(p.blkUntil||0))&&p.t<2.2&&p.stam>4))p.t=Math.min(p.t,.28)}
   if(p.t>=.55){p.st='skate';p.t=0;p.blkH=0}}
 else if(p.st==='bord'){p.vx=p.vz=0;if(!GM.bb){p.st='skate';p.t=0;p.pinR=0}}
 else if(p.st==='pin'){p.vx*=1-5*dt;p.vz*=1-5*dt;if(p.t>=p.dur){p.st='skate';p.t=0;p.pinR=0}}
 else if(p.st==='celeb'||p.st==='sad'){const sc=GM.scorer;if(p.st==='celeb'&&(partyStep(p,dt)||pileStep(p,dt))){}else
  if(p.st==='celeb'&&GM.phase==='goal'&&sc&&sc!==p&&sc.team===p.team&&sc.box<=0){/* v0.75 a side of the scorer each, or the two of them end up in the same place */const sd=GM.P.find(q=>q.team===p.team&&q!==sc)===p?1:-1,hx=sc.x+Math.sin(sc.yaw+sd*1.2)*10.5,hz=sc.z+Math.cos(sc.yaw+sd*1.2)*10.5,far=hyp(hx-p.x,hz-p.z)>3.5,dx=far?hx-p.x:sc.x-p.x,dz=far?hz-p.z:sc.z-p.z,l=hyp(dx,dz)||1,k=Math.min(1,dt*3);
   if(far){p.vx+=(dx/l*62-p.vx)*k;p.vz+=(dz/l*62-p.vz)*k;p.yaw+=clamp(wrapA(Math.atan2(p.vx,p.vz)-p.yaw),-8*dt,8*dt);p.hug=0}
   else{p.vx+=(sc.vx-p.vx)*k;p.vz+=(sc.vz-p.vz)*k;p.yaw+=clamp(wrapA(Math.atan2(dx,dz)-p.yaw),-8*dt,8*dt);p.hug=1;sc.hug=1}}
  else{p.vx*=1-2*dt;p.vz*=1-2*dt}}
 else{
  let turbo=I.turbo&&!p.lock&&(I.mx||I.mz);if(p.stam<=0)p.lock=true;if(p.lock&&p.stam>16)p.lock=false;
  /* v0.41 shift fatigue: time on the ice wears the legs down. LEGS comes back slower and not all the way; a stoppage is a breather, the bench is a rest */
  if(GM.phase==='live'&&!p.goalie&&GM.cfg.mode!=='hub'){const sp0=hyp(p.vx,p.vz);p.fat=clamp((p.fat||0)+dt*(turbo?1/40:sp0>30?1/120:sp0<8?-1/45:1/200)*(1-.004*(p.attr.sta-50)),0,1)}
  const fat=p.fat||0,cap=100-38*fat;
  p.stam=clamp(p.stam+(turbo?-19*(1+.25*plG(p,'rocket')-.25*plG(p,'tank'))*(1-.08*bl(p,'motor'))*insFlag(p,'sdr',1):p.stam<cap?(9+p.attr.sta*.07)*(1-.45*fat)*(1+.08*bl(p,'wind'))*insFlag(p,'srec',1):0)*dt,insFlag(p,'sfl',0),100);
  if(p.soT>0){p.soT-=dt;p.yaw+=(p.soD||1)*15*dt}
  /* v0.44 open ice at speed: the top hand only, the puck pushed out in front on the forehand. A man near, a move, protect or vision: both hands back on */
  {const sp0=hyp(p.vx,p.vz),open=has&&p.st==='skate'&&sp0>62&&!I.protect&&!I.vision&&Math.abs(p.sh||0)<.3&&GM.phase==='live'&&!GM.P.some(q=>q.team!==p.team&&!q.goalie&&q.box<=0&&hyp(q.x-p.x,q.z-p.z)<30);
   p.ohK=clamp((p.ohK||0)+(open?dt*2.5:-dt*7),0,1);p.oh=p.ohK>.5}
  /* v0.68 out of legs you don't hit a wall: the extra speed bleeds off over a second or so as you glide down */
  p.tbK=clamp((p.tbK||0)+(turbo?dt*4:-dt*.85),0,1);
  let mv=maxSpd(p)*(1+(.3+.07*plG(p,'rocket'))*p.tbK)*(1-.03*(plG(p,'magnet')+plG(p,'brakes')+plG(p,'tank')))*(p.st==='wind'?.6:1)*(p.lax>0||p.reach?.86:1)*(p.st==='toe'?.8:1)*(I.protect&&has?.84:1)*(p.oh&&has?1.03:1);
  if(p.sled)sledPhys(p,I,dt);
  else if(p.st==='check'){const f=fwd(p);/* v0.78 once it lands he's spent it: he stops there, he doesn't ride along with the man he hit */if(p.hitDone){p.vx*=1-Math.min(1,5.5*dt);p.vz*=1-Math.min(1,5.5*dt)}else{p.vx=f[0]*mv*1.55;p.vz=f[1]*mv*1.55}if(p.t>(p.hitDone?.34:.28)){p.st='skate';p.t=0}}
  else if(p.land)walkPhys(p,I,turbo,dt);
  else if(I.strafe&&(!has||I.vision)&&p.st==='skate'&&GM.phase==='live'){if(!p.sf0)pivot(p,I,1);p.sf0=1;strafePhys(p,I,mv*(has?.86:1),dt)}
  else{if(p.sf0){p.sf0=0;if(p.st==='skate')pivot(p,I,0)}skatePhys(p,I,mv,dt);if(turbo&&Math.random()<dt*7)fxs2('skate')}
  if((p.st==='follow'&&p.t>.3)||(p.st==='pass'&&p.t>.22)||(p.st==='poke'&&p.t>.26)||(p.st==='deke'&&p.t>MV.deke.dur)||(mvIs(p)&&p.t>MV[p.st].dur)||(p.st==='laxup'&&p.t>.3)||(p.st==='draw'&&p.t>.32)){
   /* out of a toe drag you go: the puck's back in front and you push off past him */
   if(MSH[p.st]){p.exT=GM.t;p.exK=p.st;p.exD=(MVEX[p.st]||1)*(p.dk||1)}if(p.st==='toe')p.toeE=GM.t;if(p.st==='deke')p.dkE=GM.t;if(p.st==='toe'&&has){const f=fwd(p);p.vx+=f[0]*(10+p.attr.spd*.06);p.vz+=f[1]*(10+p.attr.spd*.06)}p.st='skate';p.t=0}
  /* facing: where you are going, or the net while you load one up */
  const sp=hyp(p.vx,p.vz);let want=p.yaw;if(I.vision&&has&&p.st==='skate'){want=Math.atan2(tdir(p.team)*GX-p.x,-p.z)}else if(I.strafe&&!has&&p.st==='skate'){const c=pk.own&&pk.own.team!==p.team?pk.own:pk;want=Math.atan2(c.x-p.x,c.z-p.z)}else if(p.st==='wind'||p.st==='follow'){want=Math.atan2(tdir(p.team)*GX-p.x,(p.aimZ||0)-p.z)}else if(sp>9){want=Math.atan2(p.vx,p.vz);
   /* a CPU defender backing up on a carrier turns to face him and skates it backwards */
   const c=pk.own;if(!p.human&&c&&c.team!==p.team&&!c.goalie&&p.st==='skate'){const dx=c.x-p.x,dz=c.z-p.z,dl=hyp(dx,dz);if(dl<80&&dl>6&&p.vx*dx+p.vz*dz<-.35*sp*dl)want=Math.atan2(dx,dz)}}
  else if(hyp(I.mx,I.mz)>.3)want=Math.atan2(I.mx,I.mz);
  if(p.sled)want=p.yaw;
  /* v0.58 a deke goes sideways, the skater doesn't: you keep facing up ice while the puck goes wide, then ease back round */
  if(p.st==='deke'||p.st==='fors'||p.st==='fslap'||p.st==='kick')want=p.yaw;
  {const tr=GM.t-(p.dkE||-9)<.4&&p.st==='skate'?3.5:GM.t-(p.pivT||-9)<.28?21:(sp<30?14:sp<60?11:9)*(p.sf0?1:legK(p).t);p.yaw+=clamp(wrapA(want-p.yaw),-tr*dt,tr*dt)}
  /* the buttons */
  if(GM.phase==='live'&&p.st!=='check'&&!p.land&&p.st!=='emote'){
   if(has){
    if(I.sup&&p.juice>=100){superShot(p)}
    else if(I.wrist&&p.st!=='follow'&&p.st!=='wind'){p.aimZ=aimZ(p);if(I.qc)p.acc=1;shoot(p,I.qc||.4)}
    else if(p.st==='wind'&&I.fake){p.st='skate';p.t=0;p.chg=0;for(const q of GM.P)if(q.team!==p.team&&q.st==='block'&&q.blkH&&dist(p,q)<48&&!(q.blkBit>GM.t)){q.blkBit=GM.t+.9;q.blkUntil=0;if(q.human==='local'||p.human==='local')pop('BIT ON THE FAKE',q.x,13,q.z,'#ff9a6a');playMark('fake',p)}const g=GM.G[1-p.team];if(g&&Math.random()>GM.gkq[g.team]*.55){g.bite=.5;g.bz=p.aimZ||1}fxs2('tick')}
    else if(I.bHeld&&p.st!=='follow'){if(p.st!=='wind'){p.st='wind';p.t=0;p.chg=0}p.chg=Math.min(1,p.chg+dt/.62*(1+.12*bl(p,'quick')+.35*plG(p,'whip')-.18*plG(p,'anvil')));p.aimZ=aimZ(p)}
    else if(p.st==='wind'&&!I.bHeld){if(I.roll)p.acc=1;shoot(p,I.slap?Math.max(.55,p.chg):I.roll?clamp(.4+p.chg*.5,.44,.8):p.chg)}
    else if(I.cut&&p.st!=='wind'&&p.st!=='follow'){cut(p,I.cut,I.cutK||'cut')}
    else if(I.mv&&startMove(p,I.mv,I.mvSide)){}
    else if(p.passTo){const m=p.passTo;p.passTo=null;if(m.box<=0&&m.team===p.team&&p.st!=='wind')pass(p,m)}
    else if(I.a)pass(p);
    else if(I.sp&&p.cdD<=0){p.st='deke';p.t=0;p.cdD=.9;p.stam=Math.max(0,p.stam-7);const f=fwd(p),cr=I.mx*f[1]-I.mz*f[0];p.dk=I.dkDir?I.dkDir:Math.abs(cr)>.2?sgn(cr):-p.dk;p.mvFree=0;fxs2('stop');if(I.dkName)beatGuess(p,p.dk,.08);if(p.human==='local'&&(!(p.mvShowT>0)||I.dkName)){p.mvName=I.dkName||'DEKE';p.mvShowT=.6}}}
   else{if(p.st==='wind'){p.st='skate';p.chg=0}
    if(I.sup&&p.human&&canScrap(p)){GM.fq={a:p.i,b:p.hitBy.i,t:GM.t+.05};I.sup=false;I.bDown=false;call('DROPS THE GLOVES',p.name+' WANTS '+p.hitBy.name,'#e84a5f')}
    if(I.bDown&&p.cdP<=0&&p.st==='skate'){p.st='poke';p.t=0;p.cdP=.55;p.pk=false;p.liftP=0}
    else if(I.sp&&p.cdC<=0&&p.st==='skate'&&p.stam>10){if(I.ckx||I.ckz)p.yaw=Math.atan2(I.ckx,I.ckz);p.st='check';p.hip=p.hipNext||(!p.human&&Math.random()<.25)?1:0;p.hipNext=0;p.shv=!p.hip&&hyp(p.vx,p.vz)<30?1:0;p.t=0;p.cdC=1.15;p.stam-=13;p.hitDone=false;fxs2('stop')}
    else if(I.a&&GM.swT===GM.t){}
    else if(I.a){if(p.human==='local'&&lineOn()&&!(pk.own&&pk.own.team===p.team)){let b=null,bd=1e9;for(const q of GM.P)if(q.team===p.team&&q!==p&&q.box<=0&&q.st!=='down'){const d=hyp(q.x-pk.x,q.z-pk.z);if(d<bd){bd=d;b=q}}if(b)switchTo(b)}
     else{p.callT=GM.t;if(pk.own&&pk.own.team===p.team&&p.sayT<=0){sayP(p,'HEY!')}}}}}
  if(p.st==='poke'&&!p.pk&&p.t>.07){p.pk=true;doPoke(p)}
  if(p.st==='check'&&!p.hitDone)doCheck(p)}
 moveShift(p,dt);handsStep(p,dt);p.x+=p.vx*dt;p.z+=p.vz*dt;if(has)p.hadT=GM.t;
 const n=GM.cfg.mode==='hub'&&p.human?(p.sled?sledClamp(p):hubClamp(p)):rinkClamp(p,p.st==='down'?5+6.5*Math.min(1,p.t/.3):5+(p.wr=Math.max(0,(p.wr||0)-dt*13)));if(p.st==='down')p.wr=6.5*Math.min(1,p.t/.3);if(n){const d=p.vx*n[0]+p.vz*n[1];if(d<0){p.vx-=d*n[0]*1.2;p.vz-=d*n[1]*1.2;if((p.st==='down'||p.st==='stag')&&d<-38&&GM.t-(p.bdT||-9)>.6)boardsHit(p,-d);else if(d<-60)fxs2('board')}}
 /* nobody skates through a net */
 for(const s of[-1,1]){const gx=s*(GX+GD/2);if(Math.abs(p.x-gx)<GD/2+4&&Math.abs(p.z)<GW+4){const dx=p.x-gx,dz=p.z;if(Math.abs(dx)/(GD/2+4)>Math.abs(dz)/(GW+4)){p.x=gx+sgn(dx)*(GD/2+4);p.vx*=-.2}else{p.z=sgn(dz)*(GW+4);p.vz*=-.2}}}}
/* the defensive strafe: square to the play, feet shuffling, you can go any way at once and stay facing him.
   You give up some top speed for it.
   Each axis has its own momentum: you're quickest going the way you face, a bit slower backwards, slowest across; to
   change direction the edges have to dig in and stop you first (that's quicker than getting going) */
function strafePhys(p,I,mv,dt){const m=Math.min(1,hyp(I.mx,I.mz)),f=fwd(p),L=legK(p),ts=mv*.8,
  kA=(3.6+p.attr.spd*.02)*L.a,kB=(6.4+p.attr.spd*.02)*Math.sqrt(L.a),
  ua=m>.05?I.mx*f[0]+I.mz*f[1]:0,ub=m>.05?I.mx*f[1]-I.mz*f[0]:0,ta=ua*ts*(ua>0?1.05:.95),tb=ub*ts*.88;
 let va=p.vx*f[0]+p.vz*f[1],vb=p.vx*f[1]-p.vz*f[0];
 const ax=(v,t)=>v+(t-v)*Math.min(1,(t*v<0||Math.abs(t)<Math.abs(v)?kB:kA)*dt);va=ax(va,ta);vb=ax(vb,tb);
 p.vx=va*f[0]+vb*f[1];p.vz=va*f[1]-vb*f[0];p.carve=0;p.hst=0}
/* switching between skating and the strafe at speed is a pivot: the hips come round fast and you keep your speed.
   Into it (on): a mohawk to face the play. Out of it (off): open up and drive out the way you're going */
function pivot(p,I,on){const sp=hyp(p.vx,p.vz);if(sp<18)return;p.pivT=GM.t;
 if(!on){const m=hyp(I.mx,I.mz);if(m>.3&&(I.mx*p.vx+I.mz*p.vz)/(m*sp)>.5){const k=(sp+6+p.attr.spd*.05)/sp;p.vx*=k;p.vz*=k}}
 if(p.human==='local'&&!(p.mvShowT>0)&&sp>30){p.mvName=on?'PIVOT':'OPEN UP';p.mvShowT=.45}}
/* a one-touch deke. CUT: a hard 45 that way, puck dragged across. PULL: back to the heel, brake. CHIP: past him, go get it */
function cut(p,side,k){const G=GM,pk=G.puck,f=fwd(p),sp=hyp(p.vx,p.vz),t=G.t,ch=t-(p.cutT||-9)<.6?(p.cutN||1)+1:1;p.cutN=ch;p.cutT=t;
 p.stam=Math.max(0,p.stam-4);p.mvT=t;p.st='deke';p.t=0;p.mvFree=1;p.dk=side;p.cdD=Math.max(p.cdD,.25);fxs2('stop');
 if(k==='chip'){const c=G.P.filter(q=>q.team!==p.team&&dist(q,p)<34);loose(f[0]*(sp+28),f[1]*(sp+28),p,p);pk.last=p;pk.lastTeam=p.team;for(const q of c){pk.noPick=q;pk.noT=t+.45}
  if(p.human==='local'){p.mvName='CHIP AND CHASE';p.mvShowT=.8}return}
 if(k==='pull'){p.vx*=.62;p.vz*=.62;p.sh=0;p.pullT=t;if(p.human==='local'){p.mvName='PULL BACK';p.mvShowT=.7}}
 else{const lat=34+p.attr.hnd*.22+p.attr.spd*.1,keep=.9;p.vx=p.vx*keep+f[1]*side*lat;p.vz=p.vz*keep-f[0]*side*lat;p.sh=side*.85;
  if(p.human==='local'){p.mvName=ch>=3?'TRIPLE CUT':ch===2?'DOUBLE CUT':'CUT';p.mvShowT=.6}}
 if(p.human==='local'){p.stats.mv++;if(!p.lp)life('moves')}
 /* a tired or clumsy pair of hands loses it on the third and fourth */
 if(ch>=3&&Math.random()<(ch-2)*.14*(1-p.attr.hnd/105)){loose(p.vx+rnd(-30,30),p.vz+rnd(-30,30),p,p);if(p.human==='local'){p.mvName='BOBBLED';p.mvShowT=.7}return}
 /* whoever is in front of you has to guess */
 beatGuess(p,side,k==='pull'?.08:0)}
/* a deke in front of a defender: he has to guess, and a wrong guess leaves him leaning the wrong way, no stick, no hit */
function beatGuess(p,side,bonus){const G=GM,f=fwd(p),t=G.t;
 for(const q of G.P){if(q.team===p.team||q.box>0||q.st!=='skate')continue;const dx=q.x-p.x,dz=q.z-p.z,l=hyp(dx,dz);if(l>30||(dx*f[0]+dz*f[1])/(l||1)<.3)continue;
  if(Math.random()<.32+p.attr.hnd*.004-q.attr.hnd*.0025+bonus){q.cdP=Math.max(q.cdP,.5);q.cdC=Math.max(q.cdC,.6);q.vx-=f[1]*side*26;q.vz+=f[0]*side*26;q.vx*=.7;q.vz*=.7;q.beatT=t;
   if(t-(p.beatT||-9)>1.2){p.beatT=t;pop(q.human==='local'?'BEATEN':'BEAT HIM',q.x,13,q.z,'#7de3ff')}}}}
/* skating on edges. You push along your blades and they grip sideways, so the velocity turns, it doesn't slide over;
   the tightest turn you can hold opens up with speed, and leaning into one scrubs a little off. Let go and you glide.
   Ask for the opposite way at speed and it's a hockey stop: blades across, snow up, then a push off the other way. */
function skatePhys(p,I,mv,dt){let vx=p.vx,vz=p.vz,sp=hyp(vx,vz);const m=Math.min(1,hyp(I.mx,I.mz));
 if(p.hst>0){p.hst-=dt;const d=Math.min(sp,(205+p.attr.spd*1.1)*(1+.45*plG(p,'brakes'))*dt);if(sp>0){vx*=(sp-d)/sp;vz*=(sp-d)/sp}sp-=d;
  if(sp<10||p.hst<=0){p.hst=0;if(m>.3){const k=Math.max(sp,24+p.attr.spd*.14+12*plG(p,'brakes'));vx=I.mx/m*k;vz=I.mz/m*k;p.pushT=GM.t}}
  p.vx=vx;p.vz=vz;return}
 if(m>.05){const ux=I.mx/m,uz=I.mz/m,ts=mv*m*(1+.06*(p.xo||0));
  if(sp<6){vx=ux*sp;vz=uz*sp}
  else{const a=wrapA(Math.atan2(ux,uz)-Math.atan2(vx,vz));
   if(Math.abs(a)>1.95&&sp>34&&m>.5&&p.st==='skate'&&!p.lax){p.hst=.6;p.hsS=a>0?1:-1;p.hsT=GM.t;fxs2('stop');return}
   /* slower, a short stop: a quick snow-plough and back the other way */
   if(Math.abs(a)>2.3&&sp>16&&m>.5&&p.st==='skate'&&!p.lax){p.hst=.3;p.hsS=a>0?1:-1;p.hsT=GM.t;return}
   const L=legK(p),tr=(1.8+150/(sp+20)+(1-m)*2)*L.t*(I.turbo&&sp>50?.82:1),r=clamp(a,-tr*dt,tr*dt),c=Math.cos(r),sn=Math.sin(r),nx=vx*c+vz*sn,nz=vz*c-vx*sn;
   vx=nx;vz=nz;/* v0.81 crossovers: hold a turn at speed with your feet going and you come out of it quicker than you went in. Coast round it and you don't */p.xo=clamp((p.xo||0)+(sp>40&&m>.7&&Math.abs(r)>dt*.75&&p.st==='skate'?dt*1.5:-dt*.9),0,1);sp*=1-Math.min(.5,Math.abs(r)*(.22-.15*p.xo));p.carve=r/dt;const al=Math.cos(a-r);
   if(sp<ts)sp+=(ts-sp)*Math.min(1,3.4*L.a*dt*(sp<ts*.5?1.6+p.attr.spd*.007:1))*clamp(al,.15,1);else sp-=(sp-ts)*Math.min(1,(m<.5?3.4:1.4)*dt);
   const l=hyp(vx,vz)||1;vx=vx/l*sp;vz=vz/l*sp}
  if(sp<6){const k=Math.min(ts,sp+(ts-sp)*Math.min(1,5*dt)+(70+p.attr.spd*.6)*dt);vx=ux*k;vz=uz*k}}
 else{const k=p.st==='skate'?.5:1.1;vx*=1-k*dt;vz*=1-k*dt;p.carve=0}
 p.vx=vx;p.vz=vz}
let _sfxT=0;function fxs2(s){if(GM.t-_sfxT<.09)return;_sfxT=GM.t;fxs(s)}
function aimZ(p){const g=GM.G[1-p.team],gz=g?g.z:0;if(p.human&&Math.abs(p.in.mz)>.35&&!p.autoAim)return sgn(p.in.mz)*(GW-3);return(gz>0?-1:1)*(GW-3.2)}
function loose(vx,vz,by,noPick){const pk=GM.puck;pk.high=false;pk.ed=0;pk.coO=null;if(pk.own){pk.last=pk.own;pk.lastTeam=pk.own.team}pk.own=null;pk.gown=null;pk.vx=vx;pk.vz=vz;pk.to=null;pk.hot=false;pk.sup=false;pk.onet=false;pk.tested=false;pk.offMv=false;pk.laxS=false;pk.sauce=false;pk.tip=0;if(noPick){pk.noPick=noPick;pk.noT=GM.t+.45}}
const windKind=c=>c<.22?'SNAP':c<.7?'WRIST':'SLAP';
function shoot(p,chg,one){/* v0.79 off the backhand if that's where it was */p.shBh=!(p.lax>0)&&GM.puck.own===p&&!!p.co&&p.co[1]<-.8;p.lastShotG=p.stats.g;p.lastShotT=GM.t;const pk=GM.puck,d=GM.half?1:tdir(p.team),gx=d*GX;one=one||(GM.t-p.recvAt<.5);const I=p.in;
 p.lastSk=pk.sk=p.lax>0?'MICHIGAN':one?'ONE-TIMER':I.wrist?(I.qc?'WRIST':'SNAP'):I.roll?'WRIST':I.slap?'SLAP':windKind(chg);pk.sx=p.x;pk.sz=p.z;pk.sT=GM.t;
 const tz=p.aimZ!==undefined&&p.st==='wind'?p.aimZ:aimZ(p);const sprd=GW*(.95-p.attr.sht*.0075)*(.45+chg*.65)*(p.human?1:1.5-GM.ai*.5)*(1-.08*bl(p,'snipe'))*(p.acc?.68:1);p.acc=0;
 let zz=tz+rnd(-1,1)*sprd,dx=gx-pk.x,dz=zz-pk.z,l=hyp(dx,dz)||1;
 const late=one&&p.human&&!p.in.bHeld&&GM.t-p.recvAt>.18&&GM.t-p.recvAt<.5;if(late)otPop(p,'LATE');else if(one&&p.human&&!p.in.bHeld&&GM.t-p.recvAt<=.18)otPop(p,'GOOD');
 let sp=(150+chg*95*(1+.28*plG(p,'anvil')-.18*plG(p,'whip'))+p.attr.sht*.85)*(1-.05*(plG(p,'feather')+plG(p,'hook')))*(p.fx.cannon>0?1.25:1)*(p.fire?1.12:1)+(one?(late?15:p.acc&&chg>.9?65:45):0);
 /* v0.56 the wraparound: carried behind the net in the last second and now coming out by a post, it's a tuck at that post along the ice. The keeper has to have got across */
 const wrap=!GM.dr&&GM.t-(p.behindT||-9)<1.1&&p.x*d>GX-16&&p.x*d<GX+3&&Math.abs(p.z)>GW-4&&Math.abs(p.z)<GW+18;
 if(wrap){zz=sgn(p.z)*(GW-1.6);dx=gx-d*1.2-pk.x;dz=zz-pk.z;l=hyp(dx,dz)||1;sp=Math.min(sp,150);p.lastSk=pk.sk='WRAPAROUND';p.mvName='WRAPAROUND';p.mvShowT=.7}
 loose(dx/l*sp,dz/l*sp,p,p);fromBlade(p,dx/l,dz/l);
 /* v0.55 lift: every shot picks a height at the net and leaves the stick at the angle that gets it there. A human chooses with the
    skating stick at release: toward the net roofs it (top shelf), away from the net keeps it on the ice, neither is the shot's own height */
 const up=p.human&&!wrap?(I.mx||0)*d:0,kind=pk.sk,hi=wrap?false:p.human?up>.45:Math.random()<.22+GM.ai*.12,lo=p.human?up<-.45:!hi&&Math.random()<.25;
 let th=hi?rnd(6.6,8.4)+(p.human?rnd(-.6,1.2)*(1-p.attr.sht*.006):0):lo?rnd(.2,1):kind==='WRAPAROUND'?rnd(.3,2.2):kind==='SNAP'?rnd(.6,4):kind==='SLAP'?rnd(1,6.2):kind==='ONE-TIMER'?rnd(.8,5.5):lerp(2,6.4,chg)+rnd(-1.4,1.4);
 th=clamp(th,.2,11);const T=Math.max(.06,l/sp);pk.y=1;pk.vy=clamp((th-1)/T+75*T,0,140);pk.th=th;p.lastTh=th;pk.hot=true;pk.low=th<1.6;pk.high=th>6;
 if(p.human&&hi){p.mvName='TOP SHELF';p.mvShowT=.6}pk.onet=one;pk.perf=0;pk.shooter=p;pk.sd=hyp(d*GX-p.x,p.z);pk.last=p;pk.lastTeam=p.team;pk.offMv=GM.t-(p.mvT||-9)<.7;if(pk.offMv)pk.vy+=3;if(p.lax>0){p.lax=0;pk.y=6.4;pk.vy=6;if(hyp(d*GX-p.x,p.z)<44){pk.laxS=true;pk.vy=2}}
 if(GM.cfg.mode==='hub')xbLift(p,chg);
 p.st='follow';p.t=0;p.chg=0;p.stats.sog++;fxs(chg>.55||one?'slap':'shot')}
/* the puck leaves from where it is on the blade; only if it has drifted somewhere silly (behind, or way off) does it
   start a stick-length out along the line it's going */
function fromBlade(p,ux,uz){const pk=GM.puck,dx=pk.x-p.x,dz=pk.z-p.z,fw=dx*ux+dz*uz;if(fw<3||hyp(dx,dz)>11){pk.x=p.x+ux*7;pk.z=p.z+uz*7}pk.rel=GM.t;pk.relK='shot';const g=GM.G[1-p.team];pk.scn=g?screenOf(g,pk,p.x,p.z):0}
function superShot(p){const pk=GM.puck,d=GM.half?1:tdir(p.team),tz=aimZ(p),dx=d*GX-pk.x,dz=tz-pk.z,l=hyp(dx,dz)||1;
 loose(dx/l*400,dz/l*400,p,p);pk.vy=14;pk.y=2;pk.hot=true;pk.sup=true;pk.shooter=p;pk.last=p;pk.lastTeam=p.team;p.juice=0;p.st='follow';p.t=0;p.stats.sog++;GM.slow=.55;GM.shake=.5;
 fxs('sup');const nm=(p.ch.su&&p.ch.su.n)||'THE BIG ONE';call(nm,p.name,p.ch.col,1);pk.supN=nm}
function mates(p){return GM.P.filter(q=>q.team===p.team&&q!==p&&q.box<=0&&q.st!=='down')}
/* who a pass would go to right now: the mate most in line with where you're pushing, the one calling for it first */
function passPick(p){const f=fwd(p);let ax=p.in.mx,az=p.in.mz;if(hyp(ax,az)<.3){ax=f[0];az=f[1]}let best=-9,to=null;
 for(const m of mates(p)){const dx=m.x-p.x,dz=m.z-p.z,l=hyp(dx,dz)||1,sc=(dx*ax+dz*az)/l-l*.0016+(GM.t-m.callT<1.2?.8:0);if(sc>best){best=sc;to=m}}return to}
function pass(p,to){const pk=GM.puck,f=fwd(p);if(!to&&isDrop(p)){dropPass(p);return}let ax=p.in.mx,az=p.in.mz;if(hyp(ax,az)<.3){ax=f[0];az=f[1]}
 if(!to)to=passPick(p);
 p.st='pass';p.t=0;p.psT=GM.t;p.psK=p.in.sauce?'sc':(p.in.passK||1)>1.1?'hd':pk.own===p&&p.co&&p.co[1]<-.8?'bh':'n';p.stats.ps++;
 if(!to){loose(ax*150,az*150,p,p);GM.puck.last=p;fxs('pass');return}
 const d0=dist(p,to),sp=Math.min(140+p.attr.pas*.8,d0*3.2+105)*(1+.04*bl(p,'tape'))*(p.in.passK||1),tt=d0/sp,tx=to.x+to.vx*tt*.8,tz=to.z+to.vz*tt*.8,er=(1-p.attr.pas/112)*.14*(p.human?.6:1)*(1-.15*bl(p,'tape'));
 const a=Math.atan2(tx-p.x,tz-p.z)+rnd(-er,er);loose(Math.sin(a)*sp,Math.cos(a)*sp,p,p);pk.to=to;pk.toT=GM.t+1.3;pk.last=p;pk.lastTeam=p.team;fromBlade(p,Math.sin(a),Math.cos(a));pk.rel=GM.t;pk.relK='pass';if(p.in.sauce){pk.vy=38;pk.y=2;pk.sauce=true;pk.toT+=.4;if(p.i===GM.you){p.mvName='SAUCER';p.mvShowT=.8}}fxs('pass')}
/* you got flattened: for a few seconds you can go and see about it */
function canScrap(p){const G=GM,h=p.hitBy;return!!h&&G.t-p.hitT<4&&!G.so&&!G.dr&&G.cfg.mode!=='hub'&&G.cfg.mode!=='fs'&&(G.fights|0)<3&&!G.fq&&G.phase==='live'&&h.box<=0&&!h.goalie&&p.st!=='down'&&p.box<=0&&dist(p,h)<70}
/* v0.78 what the hit did to him: which way it sent him in his own frame (side, ahead), how hard, and clear of the man who threw it, so nobody is standing inside anybody */
function impact(t,from,pow){const dx=t.x-from.x,dz=t.z-from.z,l=hyp(dx,dz)||1,f=fwd(t),ux=dx/l,uz=dz/l;t.imT=GM.t;t.imS=ux*f[1]-uz*f[0];t.imF=ux*f[0]+uz*f[1];t.imP=clamp(pow/80,.25,1.3);padBuzz(t,.5+pow/160,.6,220);padBuzz(from,.25+pow/300,.4,120);if(!from.goalie&&l<12.5){t.x=from.x+ux*12.5;t.z=from.z+uz*12.5}
 const cx=(t.x+from.x)/2,cz=(t.z+from.z)/2,n=Math.round(4+10*Math.min(1,pow/80));for(let i=0;i<n&&SPRAY.length<150;i++)SPRAY.push({x:cx+rnd(-3,3),y:rnd(1,3),z:cz+rnd(-3,3),vx:ux*rnd(20,70)+rnd(-22,22),vy:rnd(10,34),vz:uz*rnd(20,70)+rnd(-22,22),t:0,d:rnd(.3,.7),s:i%3?1:1.9});
 if(pow>30)RELF.push({x:cx,y:10,z:cz,t:0});if(pow>63&&!GM.fight)yardSale(t,ux,uz,pow)}
/* off his feet for a moment on a big one */
const hopY=p=>(p.pil?pileY(p):leapY(p))||hopY0(p);
const hopY0=p=>{const a=GM.t-(p.imT===undefined?-9:p.imT),h=p.st==='down'&&p.fall!==3?clamp((p.imP-.3)*8,0,5.5):0,D=.3;return a<D&&h>0?h*4*(a/D)*(1-a/D):0};
/* a really big one: his stick and gloves go everywhere. They lie there till he gets up and gets them */
const YARD=[];
function yardSale(t,ux,uz,pow){if(YARD.length>6)return;for(const k of['st','gl','gl'])YARD.push({k,p:t,t:0,x:t.x,y:9,z:t.z,vx:ux*rnd(40,95)+rnd(-35,35),vy:rnd(28,52),vz:uz*rnd(40,95)+rnd(-35,35),a:rnd(0,6),w:rnd(-11,11),b:rnd(0,6),wb:rnd(-9,9)});t.yard=1;if(isMe(t)||GM.t-(GM.yardT||-9)>9){GM.yardT=GM.t;pop('YARD SALE!',t.x,19,t.z,'#ffd94d')}}
function drawYard(){const dt=ADT;for(let i=YARD.length-1;i>=0;i--){const q=YARD[i],P=q.p;q.t+=dt;if(!GM.P.includes(P)||P.st!=='down'&&q.t>.2||q.t>6){YARD.splice(i,1);P.yard=0;continue}
  q.vy-=130*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const fl=q.y<=.7;if(fl)q.hit=1;if(q.hit){q.b=wrapA(q.b);if(Math.abs(q.b)>1.571)q.b-=sgn(q.b)*3.1416;q.b*=1-Math.min(1,14*dt)}if(fl){q.y=.7;q.vy=q.vy<-20?-q.vy*.3:0;const k=1-Math.min(1,1.6*dt);q.vx*=k;q.vz*=k;q.w*=1-Math.min(1,2*dt);q.wb=0}if(Math.abs(q.x)>RX-4){q.vx*=-.5;q.x=sgn(q.x)*(RX-4)}if(Math.abs(q.z)>RZ-4){q.vz*=-.5;q.z=sgn(q.z)*(RZ-4)}q.a+=q.w*dt;q.b+=q.wb*dt;
  const f=skF(P);f.kit=1;f.bare=0;mPush();mT(q.x,q.y,q.z);mRY(q.a);mRX(q.b);if(q.k==='st'){const m=WM[f.ch.wpn];mT(0,0,-7);if(m)draw(m)}else{mS(1.15);kitGlove(f,null)}mPop();if(fl&&q.k!=='st')shadow(q.x,q.z,2.4,.3)}}
function knock(t,from,pow){if(from)impact(t,from,pow);if(from&&!from.goalie&&pow>55){react(from,'pump',.45);stickTaps(from)}const dx=t.x-from.x,dz=t.z-from.z,l=hyp(dx,dz)||1,f=fwd(t);t.st='down';t.t=0;t.dur=clamp(.85+pow*.012,.7,1.9)*(1-.12*bl(t,'chin'));t.vx=dx/l*(72+Math.min(46,pow*.45));t.vz=dz/l*(72+Math.min(46,pow*.45));t.chg=0;
 t.fall=(dx*f[0]+dz*f[1])/l>.1?1:-1;t.spin=rnd(-1,1)*(3+pow*.05);t.hitBy=from;t.hitT=GM.t;
 /* v0.45 where it landed decides how you go: from the side you go over sideways; a lighter one drops you to your knees */
 {const lt=(dx*f[1]-dz*f[0])/l;if(Math.abs(lt)>.65){t.fall=lt>0?-2:2;t.spin*=.4}else if(pow<70&&Math.random()<.35){t.fall=3;t.dur=.75;t.vx*=.55;t.vz*=.55;t.spin=0}}
 if(GM.puck.own===t)loose(dx/l*40+rnd(-30,30),dz/l*40+rnd(-30,30),from,t);if(t.ch.hurt)sayP(t,pick(t.ch.hurt))}
/* ---- contact: bodies have weight. Skate into somebody and somebody gives ---- */
const POPW=['POW!','BONK!','OOF!','WHAM!','THWACK!','CRUNCH!'];
/* v0.66 brushing by: two skaters passing inside arm's reach feel each other. Each one knows which side the other is on and how close (the pose leans
   and turns a shoulder off it), and two who are just skating ease apart to shoulder room instead of standing in each other */
function brush(a,b,dx,dz,l,dt){if(l>14.5||l<.01||a.st==='down'||b.st==='down')return;const k=clamp((14.5-l)/4.4,0,1);
 for(const[p,x,z]of[[a,dx,dz],[b,-dx,-dz]]){const lat=Math.cos(p.yaw)*x-Math.sin(p.yaw)*z;if(k>(p.brK||0)){p.brK=k;p.brS=lat<0?-1:1}}
 if(GM.phase==='live'&&l<12&&l>9.4&&a.st==='skate'&&b.st==='skate'&&!GM.tie&&!GM.foW&&!GM.fight){const m=(12-l)*dt*2.4/2/l;a.x-=dx*m;a.z-=dz*m;b.x+=dx*m;b.z+=dz*m}}
/* v0.67 coming into the boards with speed: how hard, and which shoulder is toward the wall (the pose braces) */
function wallK(p){const sp=hyp(p.vx,p.vz);if(sp<30||p.st!=='skate'||GM.cfg.mode==='hub')return 0;const dx=RX-Math.abs(p.x),dz=RZ-Math.abs(p.z),ex=dx<dz,d=ex?dx:dz,cl=ex?p.vx*sgn(p.x):p.vz*sgn(p.z),nx=ex?sgn(p.x):0,nz=ex?0:sgn(p.z);
 const k=clamp((cl-25)/40,0,1)*clamp((22-d)/13,0,1);if(k<=0)return 0;const lat=Math.cos(p.yaw)*nx-Math.sin(p.yaw)*nz;return k*(lat<0?-1:1)}
/* ---- v0.68 offside. The puck has to cross the attacking blue line before any attacker does. Checked the moment the puck crosses: an attacker
   (not the man carrying it) already over the line blows it dead, and the faceoff comes outside the line. Team games only; not online, drills, shootouts or half ice ---- */
const offsOn=()=>{const G=GM;return!!G&&S.set.offs!==0&&!G.net&&!G.so&&!G.dr&&!G.half&&!G.ps&&!G.fight&&G.cfg.mode!=='hub'&&G.cfg.mode!=='fs'&&G.md.size>1&&((S.life.games|0)>0||couchOn())};/* (never in your very first game) */
function offsideStep(){const G=GM,pk=G.puck;if(G.phase!=='live'||!offsOn()||pk.gown)return;const t=pk.own?pk.own.team:pk.lastTeam;if(t!==0&&t!==1)return;const d=tdir(t),a=(pk.px===undefined?pk.x:pk.px)*d,b=pk.x*d;
 /* your own warning: you're in there ahead of it */
 {const y=G.P[G.you];if(y&&y.human==='local'&&y.team===t&&pk.own!==y&&b<=BLX&&y.x*d>BLX+2.5&&b>BLX-70){y.mvName='OFFSIDE! GET BACK';y.mvShowT=.25}}
 if(!(a<=BLX&&b>BLX))return;const off=G.P.find(q=>q.team===t&&!q.goalie&&q.box<=0&&q!==pk.own&&q.st!=='down'&&q.x*d>BLX+2.5);if(!off)return;
 G.offs=(G.offs|0)+1;fxs('whistle');call('OFFSIDE',off.name+' WAS IN EARLY','#7de3ff');G.phase='faceoff';G.pt=0;faceoffSpots(false,d*(BLX-20),(pk.z<0?-1:1)*28)}
/* v0.69 does the second-nearest man go too? Only when the nearest is a person who isn't going for it (standing off, or skating away), or is beaten:
   well behind the play. Two computer skaters never both chase */
function goSecond(first,p,tgt){if(!first)return true;const dx=tgt.x-first.x,dz=tgt.z-first.z,l=hyp(dx,dz)||1;if(!first.human)return false;
 const cl=(first.vx*dx+first.vz*dz)/l;return!(cl>16||l<15)&&hyp(p.x-tgt.x,p.z-tgt.z)<l+30}
/* v0.70 three on three is man to man. One of us is on the puck; the others each take one of their men who hasn't got it: the one of theirs nearest our net
   goes to the one of ours nearest our net. Stand goal-side of him and a shade to the middle, tighter the nearer he is to the net. A spare man with nobody
   to take sits in the slot between the puck and the net. Returns false if there is nobody to mark (the old spots take over) */
function manMark(p,A,d,own,mine,opp){const gxo=-d*GX,N=x=>hyp(x.x-gxo,x.z),free=mine.slice(1).sort((a,b)=>N(a)-N(b)),men=opp.filter(q=>!q.goalie&&q!==own&&q.box<=0).sort((a,b)=>N(a)-N(b)),i=free.indexOf(p);
 if(i<0)return false;const m=men[i];if(!m){if(!men.length)return false;const k=own.x*-d>BLX?.3:.42;A.tx=gxo+(own.x-gxo)*k;A.tz=own.z*.3;return true}
 const dn=N(m),k=clamp(.1+dn/520,.12,.3);A.tx=m.x+(gxo-m.x)*k;A.tz=m.z*(1-k)*.9+own.z*.06;A.turbo=dist(p,{x:A.tx,z:A.tz})>42&&p.stam>40;A.mk=m.i;return true}
function mass(p){return(1+p.attr.chk/160)*(1+.3*plG(p,'heavy')-.12*plG(p,'ghost'))*(1+.04*bl(p,'freight'))*(FM[p.ch.id]?FM[p.ch.id].s:1)*(p.fx.giant>0?2.6:1)*(p.st==='check'?1.7:1)*(p.st==='down'?.5:1)}
/* how heavy your legs are: bigger bodies get going and turn slower, tired legs push less */
function legK(p){const w=mass(p)/(p.st==='check'?1.7:1)/1.375;return{a:Math.pow(w,-.6)*(p.stam<25?.8+p.stam*.008:1),t:Math.pow(w,-.25)*(1+.05*bl(p,'edge'))}}
function pop(s,x,y,z,c){ev({k:'w',s,x:Math.round(x),y:Math.round(y),z:Math.round(z),c:c||'#ffd94d'})}
function hitStop(s){if(!GM.net&&!GM.so)GM.hs=Math.max(GM.hs||0,s)}
/* off balance, not off your feet: you keep your legs, maybe not the puck */
function stagger(t,from,pw){if(t.st==='down'||t.box>0)return;impact(t,from,pw*.6);const dx=t.x-from.x,dz=t.z-from.z,l=hyp(dx,dz)||1,f=fwd(t);t.st='stag';t.t=0;t.dur=clamp(.3+pw*.005,.3,.62);t.chg=0;t.fall=(dx*f[0]+dz*f[1])/l>.1?1:-1;{const lt=(dx*f[1]-dz*f[0])/l;if(Math.abs(lt)>.6)t.fall=lt>0?-2:2}t.hitBy=from;t.hitT=GM.t;
 t.vx+=dx/l*(28+pw*.3);t.vz+=dz/l*(28+pw*.3);if(GM.puck.own===t&&Math.random()<clamp(pw/100-.05*bl(t,'velcro'),.12,.7))loose(dx/l*30+rnd(-25,25),dz/l*30+rnd(-25,25),from,t)}
/* two bodies meet. n points from a to b; va/vb are how hard each was skating into the other */
function bump(a,b,va,vb){const G=GM;if(G.phase!=='live'||a.team===b.team)return;if((a.st==='check'&&!a.hitDone)||(b.st==='check'&&!b.hitDone))return;
 if(G.t-(a.bumpT||-9)<.45||G.t-(b.bumpT||-9)<.45)return;a.bumpT=b.bumpT=G.t;
 const ma=mass(a),mb=mass(b),pa=ma*Math.max(0,va)+a.attr.chk*.2,pb=mb*Math.max(0,vb)+b.attr.chk*.2,hit=pa>=pb?a:b,vic=hit===a?b:a,pw=(Math.abs(pa-pb)*.55+Math.max(va,vb,0)*.25)/brace(vic,hit);
 if(vic.goalie||pw<40){fxs2('board');return}
 /* v0.45 board play: a medium hit on a carrier at the boards pins him there. Both lock up a second; the puck squirts loose for whoever gets there */
 if(pw<=85&&G.puck.own===vic&&G.puck.own!==hit&&vic.st==='skate'&&hit.st!=='down'&&Math.min(RX-Math.abs(vic.x),RZ-Math.abs(vic.z))<13&&Math.random()<.55){if(bordOn()&&!G.bb&&(vic.bbT||0)<G.t&&(hit.bbT||0)<G.t&&!(Math.abs(vic.z)<GW+8&&Math.abs(vic.x)>GX-6)){hit.stats.h++;bordStart(vic,hit);return}
  const bx=RX-Math.abs(vic.x)<RZ-Math.abs(vic.z),nx=bx?sgn(vic.x):0,nz=bx?0:sgn(vic.z),yw=Math.atan2(nx,nz);
  for(const q of[vic,hit]){q.st='pin';q.t=0;q.dur=.95;q.vx=nx*6;q.vz=nz*6;q.yaw=yw;q.pinR=q===hit?1:0}hit.x=vic.x-nx*6.5;hit.z=vic.z-nz*6.5;
  loose(-nx*12+rnd(-18,18)*(bx?0:1),-nz*12+rnd(-18,18)*(bx?1:0),hit,vic);fxs('board');G.shake=Math.max(G.shake,.15);pop('PINNED!',vic.x,13,vic.z,'#ffc080');hit.stats.h++;
  if(isMe(vic))feel('boards',.6);else if(isMe(hit))feel('ihit',.5);if(vic.i===G.you){vic.mvName='PINNED';vic.mvShowT=.8}else if(hit.i===G.you){hit.mvName='PIN';hit.mvShowT=.8}return}
 if(pw>85&&Math.random()<.5){knock(vic,hit,pw*.6);hitStop(.05);pop(pick(POPW),vic.x,14,vic.z);G.shake=Math.max(G.shake,.25);fxs('hit');hit.stats.h++;beefUp(hit,vic);if(pw>95)callB('hit',{n:vic.name})}
 else if(G.puck.own===vic&&vic.st==='skate'&&pw<85&&(()=>{const f=fwd(vic),dx=vic.x-hit.x,dz=vic.z-hit.z,l=hyp(dx,dz)||1;vic.soD=(dx*f[1]-dz*f[0])/l>0?1:-1;return Math.abs((dx*f[1]-dz*f[0])/l)>.45})()&&Math.random()<(.15+vic.attr.hnd*.004)*(vic.human?1:.6+.4*G.ai)){
  /* v0.45 spun off it: clipped from the side with the puck, you roll off the check and keep it */
  vic.soT=.42;fxs2('stop');pop('SPUN OFF!',vic.x,13,vic.z,'#9ff5e8');if(vic.i===G.you){vic.mvName='SPIN OFF';vic.mvShowT=.7}}
 else{stagger(vic,hit,pw);fxs('hit');G.shake=Math.max(G.shake,.12);if(pw>50)pop('OOF!',vic.x,13,vic.z,'#ffc080')}
 if(isMe(vic))feel('hitme',pw/100);else if(isMe(hit))feel('ihit',pw/100);
 if(vic.i===G.you&&vic.st==='stag'){vic.mvName='SHAKEN UP';vic.mvShowT=.7}}
/* how ready you were for it: squared up in the strafe, or shielding the puck with your back, you take it better;
   turned away and not ready, worse */
function brace(v,o){const f=fwd(v),dx=o.x-v.x,dz=o.z-v.z,l=hyp(dx,dz)||1,fc=(dx*f[0]+dz*f[1])/l,I=v.in||{};
 if(I.strafe&&fc>.5)return 1.25;if(I.protect&&GM.puck.own===v&&fc<-.3)return 1.2;if(fc<-.4)return .85;return 1}
/* the boards don't move. You do */
function boardsHit(p,s){const G=GM;p.bdT=G.t;fxs('board');if(isMe(p))feel('boards',clamp(s/150,.3,1));G.shake=Math.max(G.shake,clamp(s/180,.15,.45));if(p.st==='stag'&&s>55){p.st='down';p.t=0;p.dur=.9;p.fall=-1}
 if(s>60){hitStop(.06);pop(s>95?'CRUNCH!':'THUD!',p.x,12,p.z,'#fff');const h=p.hitBy;if(s>95&&h&&G.t-p.hitT<1.2&&h.team!==p.team)playMark('crunch',h);if(h&&G.t-p.hitT<1.2&&h.team!==p.team&&s>80&&G.t-(G.glassT||-9)>4){G.glassT=G.t;callB('glass',{n:p.name,m:h.name});call('INTO THE GLASS',h.name+' ON '+p.name,'#ffd94d')}}}
/* stick on stick: chips, and a flash at the blades */
function clack(x,z,f){for(let i=0;i<7&&SPRAY.length<150;i++)SPRAY.push({x,y:.7,z,vx:f[0]*rnd(5,50)+rnd(-28,28),vy:rnd(10,26),vz:f[1]*rnd(5,50)+rnd(-28,28),t:0,d:rnd(.2,.45),s:.75});RELF.push({x,y:1.4,z,t:.04})}
function doPoke(p){const pk=GM.puck,c=pk.own;if(!c||c.team===p.team||c.goalie)return;const f=fwd(p),tx=p.x+f[0]*11,tz=p.z+f[1]*11;
 if(hyp(pk.x-tx,pk.z-tz)>8.5+3.5*plG(p,'hook')&&dist(p,c)>11+3*plG(p,'hook'))return;
 if(c.st==='deke'){return}
 {const cy=c.yaw,bk=(p.x-c.x)*Math.sin(cy)+(p.z-c.z)*Math.cos(cy);if(bk<-1.5&&dist(p,c)<15&&pokeMod(p,c,1)>=0&&Math.random()<.62+(p.attr.hnd-c.attr.hnd)*.006-(p.human?0:.15*(1-GM.ai))){p.liftP=1;const cf=fwd(c);loose(c.vx*.6+cf[0]*8,c.vz*.6+cf[1]*8,p,c);c.rx=null;react(c,'lifted');c.frT=GM.t+.25;p.stats.stl++;p.juice=Math.min(100,p.juice+14);fxs('poke');if(p.human==='local'||c.human==='local')pop('STICK LIFT',c.x,17,c.z,p.human==='local'?'#58d078':'#ff9a6a');playMark('lift',p);return}}
 const ch=pokeMod(p,c,.5+.04*bl(p,'pick')-.04*bl(c,'velcro')+(p.attr.hnd-c.attr.hnd)*.007+(GM.ruckus?.1:0)-(p.human?0:.22*(1-GM.ai)));if(ch<0){fxs2('tick');return}
 if(Math.random()<ch){loose(f[0]*55+rnd(-25,25),f[1]*55+rnd(-25,25),p,c);p.stats.stl++;p.juice=Math.min(100,p.juice+12);fxs('poke');clack(pk.x,pk.z,f);c.pkdT=GM.t;c.pkdS=sgn(f[0]*Math.cos(c.yaw)-f[1]*Math.sin(c.yaw))||1;c.vx*=.72;c.vz*=.72;if(Math.random()<.5)c.frT=GM.t+.3}else fxs2('tick')}
function doCheck(p){const pk=GM.puck;for(const t of GM.P){if(t.team===p.team||t.st==='down'||t.box>0)continue;if(dist(p,t)>12)continue;p.hitDone=true;p.ckT=GM.t;
  const legal=GM.ruckus||pk.own===t||GM.t-t.hadT<.7||hyp(t.x-pk.x,t.z-pk.z)<17,fromBehind=psCan()&&pk.own===t&&GM.brk&&GM.brk.p===t&&(p.x-t.x)*tdir(t.team)<-1.5;
  if(Math.random()<evadeOf(t)){p.vx*=.4;p.vz*=.4;if(t.i===GM.you&&t.st!=='deke'){t.mvName='MISSED YOU';t.mvShowT=.7}return}
  const pw=p.attr.chk+6*bl(p,'wall')+hyp(p.vx,p.vz)*.22+(p.fx.giant>0?60:0)+(GM.ruckus?12:0),df=t.attr.chk*.62+rnd(0,22)+(t.fx.giant>0?60:0);
  if(fromBehind&&pw>df){psStart(t,p);return}if(pw>df&&pw-df<12&&pk.own!==t){if(isMe(t))feel('hitme',.45);else if(isMe(p))feel('ihit',.45);stagger(t,p,40+pw-df);p.stats.h++;fxs('hit');GM.shake=Math.max(GM.shake,.15);pop('OOF!',t.x,13,t.z,'#ffc080')}
  else if(pw>df){if(isMe(t))feel('hitme',.6+(pw-df)/80);else if(isMe(p))feel('ihit',.6+(pw-df)/80);knock(t,p,(pw-df)*(p.shv?.5:1));/* v0.65 the hit takes the hitter's speed: he stops on it instead of skating on over the body */p.vx*=.4;p.vz*=.4;hitStop(clamp(.04+(pw-df)*.0012,.04,.09));pop(pick(POPW),t.x,14,t.z);p.stats.h++;beefUp(p,t);p.juice=Math.min(100,p.juice+15);fxs('hit');GM.shake=Math.max(GM.shake,.3);if(isRiv(p,t)){p.stats.rh=(p.stats.rh|0)+1;callB('rivh',{n:p.name,m:t.name});burn(p,t)}else{if(pw-df>26)callB('hit',{n:t.name});if(Math.random()<.2)burn(p,t)}
   if(!legal){p.box=15;p.st='box';p.stats.pen++;p.vx=p.vz=0;if(pk.own===p)loose(0,0);p.x=tdir(p.team)*-24;p.z=RZ+9;fxs('whistle');callB('pen',{n:p.name});ppStart(p)}}
  else{const dx=t.x-p.x,dz=t.z-p.z,l=hyp(dx,dz)||1;t.vx+=dx/l*40;t.vz+=dz/l*40;p.vx*=-.3;p.vz*=-.3;fxs('board')}
  return}}
/* ---- the puck ---- */
function stepPuck(dt){const pk=GM.puck;pk.px=pk.x;pk.pz=pk.z;
 if(pk.gown){const g=pk.gown;if(g.sv==='glove'){const c=Math.cos(g.yaw),s=Math.sin(g.yaw),u=Math.min(1,g.t/.25);pk.x=g.x-c*6.5+Math.sin(g.yaw)*3;pk.z=g.z+s*6.5+Math.cos(g.yaw)*3;pk.y=7+7*u}else{pk.x=g.x+tdir(g.team)*4;pk.z=g.z;pk.y=1}pk.vx=pk.vz=0;return}
 if(pk.own){const p=pk.own,sy=p.yaw+spinYaw(p),f=[Math.sin(sy),Math.cos(sy)],o=carryAt(p,dt);{const d=GM.half?1:tdir(p.team);if(p.x*d>GX+1&&Math.abs(p.z)<GW+16)p.behindT=GM.t}
  /* carrying, the puck rocks heel to toe on the blade in time with the stride; it is on a spring to the blade, so it
     lags out wide on a hard turn, gets dragged on a stop and swings back, and a pass coming in is cushioned, not glued */
  const cr=p.st==='skate'&&!p.sh&&!p.reach&&!(p.lax>0)&&!o[2]&&GM.phase==='live',spd=hyp(p.vx,p.vz);
  /* v0.56 rough ice: at full turbo the puck jumps off the blade now and then; on fresh ice it hardly ever does */
  if(cr&&p.in.turbo&&spd>55&&Math.random()<dt*iceRough()*(.5+spd/90)*(1-.17*Math.min(5,bl(p,'soft')))){p.bobT=GM.t;pk.vx+=f[0]*rnd(14,28)+f[1]*rnd(-14,14);pk.vz+=f[1]*rnd(14,28)-f[0]*rnd(-14,14);if(p.human==='local'&&GM.t-(GM.bobC||-9)>8){GM.bobC=GM.t;pop('BOBBLED',p.x,15,p.z,'#bfe3ff')}}
  if(cr){p.drb=(p.drb||0)+dt*(4.2+spd*.05);const oh=p.ohK||0;o[1]+=Math.sin(p.drb)*(1.1+.5*clamp(spd/70,0,1))*(1-.7*oh);o[0]+=.5*Math.cos(p.drb*2)+2.6*oh;o[1]+=1.2*oh}
  const tx=p.x+f[0]*o[0]+f[1]*o[1],tz=p.z+f[1]*o[0]-f[0]*o[1],K=o[2]||p.st!=='skate'?1500:760,D=2*Math.sqrt(K)*.8;
  let rx=pk.vx-p.vx,rz=pk.vz-p.vz;const rl=hyp(rx,rz);if(rl>90){rx*=90/rl;rz*=90/rl}
  rx+=(K*(tx-pk.x)-D*rx)*dt;rz+=(K*(tz-pk.z)-D*rz)*dt;pk.vx=p.vx+rx;pk.vz=p.vz+rz;pk.x+=pk.vx*dt;pk.z+=pk.vz*dt;
  {const ex=pk.x-tx,ez=pk.z-tz,e=hyp(ex,ez),mx=o[2]?1.5:GM.t-(p.kickT||-9)<.32||GM.t-(p.bobT||-9)<.3?6:3.4;if(e>mx){pk.x=tx+ex/e*mx;pk.z=tz+ez/e*mx}}
  pk.y=o[2];pk.vy=0;
  if(p.st==='down'||p.box>0)loose(p.vx,p.vz,null,p);return}
 edgeStep(pk,dt);const fr=pk.ed>.2&&pk.y<.2?.2:pk.y>.2?.12:.52*(.85+.6*iceRough())*(atRink('first')?.62:1);pk.vx*=1-fr*dt;pk.vz*=1-fr*dt;pk.x+=pk.vx*dt;pk.z+=pk.vz*dt;
 if(pk.y>0||pk.vy>0){pk.vy-=150*dt;pk.y+=pk.vy*dt;if(pk.y<=0){pk.y=0;if(pk.vy<-34&&!pk.sauce)edgeUp(pk,.45,.55);pk.vy=pk.vy<-30?-pk.vy*(pk.sauce?.12:.34):0;pk.sauce=false}}
 const sp=hyp(pk.vx,pk.vz);
 /* goals, posts, and the back of the net */
 for(const s of[-1,1]){const gx=s*GX;
  if((pk.px-gx)*s<0&&(pk.x-gx)*s>=0){const k=(gx-pk.px)/((pk.x-pk.px)||1e-6),zc=pk.pz+(pk.z-pk.pz)*k;
   if(Math.abs(zc)<GW-.4&&pk.y<GH){if(GM.phase==='live'){if(pk.y>6&&!GM.dr)pop('TOP SHELF',pk.x,GH+8,pk.z,'#ffd94d');goal(s>0?0:1);return}}
   else if(Math.abs(Math.abs(zc)-GW)<1.7&&pk.y<GH+1){pk.x=pk.px;pk.vx*=-.55;pk.vz+=sgn(zc)*sp*.3*(Math.abs(zc)>GW?1:-1);fxs('post');feel('post',clamp(sp/200,.4,1));{const g=GM.G.find(q=>q&&sgn(q.x)===sgn(pk.x));if(g&&g.st==='skate'){g.rx='post';g.rxT=GM.t+.25;g.rxS=sgn(zc)}}if(pk.shooter)react(pk.shooter,'ping');if(sp>150){callB('post');if(pk.shooter&&pk.shooter.human==='local'&&!pk.shooter.lp)life('posts')}pk.hot=false;if(GM.cfg.mode==='hub')xbRes('post')}
   /* v0.46 the crossbar: just over the top of the net, it rings and drops back out */
   else if(Math.abs(zc)<GW+.6&&pk.y>=GH&&pk.y<GH+1.4){pk.x=pk.px;pk.vx*=-.35;pk.vz*=.6;pk.vy=Math.abs(pk.vy)*.25+16;fxs('post');feel('post',clamp(sp/200,.4,1));if(pk.shooter)react(pk.shooter,'ping');{const g=GM.G.find(q=>q&&Math.abs(q.x-pk.x)<30);if(g){g.rx='bar';g.rxT=GM.t}}pop('BAR!',pk.x,GH+6,pk.z,'#ffd94d');if(pk.shooter&&pk.shooter.human==='local'&&!pk.shooter.lp)life('bars');pk.hot=false;if(GM.cfg.mode==='hub')xbRes('bar')}}
  const inx=(pk.x-gx)*s,pinx=(pk.px-gx)*s;
  if(inx>0&&inx<GD+1&&Math.abs(pk.z)<GW+1&&!(pinx>0&&pinx<GD+1&&Math.abs(pk.pz)<GW+1)&&pinx>=0){pk.x=pk.px;pk.z=pk.pz;pk.vx*=-.4;pk.vz*=-.4}}
 const n=rinkClamp(pk,1.3);if(n){const d=pk.vx*n[0]+pk.vz*n[1];if(d<0){pk.vx-=1.6*d*n[0];pk.vz-=1.6*d*n[1];if(sp>70){fxs2('board');if(d<-45)edgeUp(pk,.4,.6)}}pk.hot=pk.hot&&sp>120}
 if(sp<60)pk.hot=false;
 if(pk.to&&GM.t>pk.toT)pk.to=null;
 if(pk.sup||pk.hot&&(sp>190||pk.y>3)){pk.trail.push([pk.x,pk.y+1,pk.z,GM.t]);if(pk.trail.length>14)pk.trail.shift()}else if(pk.trail.length)pk.trail.shift();
 /* who gets it */
 if(GM.phase!=='live'&&GM.phase!=='faceoff')return;
 if(pk.y<6&&!GM.foW&&!GM.tie)for(const p of GM.P){if(p.box>0||p.st==='down'||p.st==='celeb')continue;if(pk.noPick===p&&GM.t<pk.noT)continue;if(pk.sauce&&pk.y>.6&&p!==pk.to)continue;const f=fwd(p),bx=p.x+f[0]*7,bz=p.z+f[1]*7;
  const d=Math.min(hyp(pk.x-bx,pk.z-bz),hyp(pk.x-p.x,pk.z-p.z)),rch=(pk.to===p?11.5:p.st==='block'&&pk.lastTeam!==p.team?(p.blkH?14.5:12)+.7*bl(p,'shin'):p.in.strafe&&pk.lastTeam!==p.team?9.6:7.4+(pk.own?0:.45*bl(p,'hound')+2.4*plG(p,'magnet')))*(p.fx.giant>0?1.3:1);if(d>rch)continue;
  const rel=hyp(pk.vx-p.vx,pk.vz-p.vz);
  if(pk.sup&&p.team!==pk.lastTeam)continue;
  if(pk.hot&&!pk.tip&&p.team===pk.lastTeam&&p!==pk.shooter&&pk.to!==p&&rel>=180&&tipTry(p))return;
  if(rel<180||pk.to===p){take(p);return}
  if(p!==pk.shooter&&p.team!==pk.lastTeam){const shot=pk.hot&&pk.shooter&&pk.shooter.team!==p.team,a=Math.atan2(pk.vx,pk.vz)+rnd(-1.2,1.2)+3.14*(Math.random()<.5?1:0),k=shot?.24:.35;pk.vx=Math.sin(a)*sp*k;pk.vz=Math.cos(a)*sp*k;pk.hot=false;pk.noPick=p;pk.noT=GM.t+.3;fxs('board');
   if(shot){pk.vy=rnd(8,26);pk.y=Math.max(pk.y,1);p.stats.blk++;p.juice=Math.min(100,p.juice+8);if(p.st==='skate'){p.st='block';p.t=0}pop('BLOCKED',p.x,13,p.z,'#9ff5e8');stickTaps(p,60);if(Math.random()<.45)callB('blk',{n:p.name});GM.shake=Math.max(GM.shake,.12)}return}}}
/* a tip: a teammate in front of the net gets a blade on a shot going by and redirects it at the net. The keeper was
   set for the first one. Holding shoot (yours) makes you a lot likelier to get a piece of it */
/* v0.56 parked on purpose: in front of their net, slow, a mate has it (or a shot is coming) and you're not carrying. You hold shoot; the computer does it when it crashes */
function tipSet(p){const pk=GM.puck,d=GM.half?1:tdir(p.team),gx=d*GX;if(p.goalie||p.st!=='skate'||pk.own===p||GM.phase!=='live')return false;const dn=hyp(gx-p.x,p.z);if(dn>40||(gx-p.x)*d<6||hyp(p.vx,p.vz)>40)return false;
 const ours=pk.own&&pk.own.team===p.team||pk.hot&&pk.lastTeam===p.team;if(!ours)return false;return p.human?!!(p.in.bHeld||p.in.strafe):dn<30}
function tipTry(p){const pk=GM.puck,d=tdir(p.team),gx=d*GX,dn=hyp(gx-p.x,p.z);if(dn>44||(gx-p.x)*d<4||p.st==='down'||p.st==='box'||p.goalie)return false;
 const I=p.in,ts=tipSet(p),want=(p.human?(I.bHeld||I.wrist?.8:.4):.2+p.attr.hnd*.003+.04*bl(p,'garbage'))+(ts?.3:0);if(Math.random()>want){pk.noPick=p;pk.noT=GM.t+.3;return false}
 const sh=pk.shooter,sp=hyp(pk.vx,pk.vz)*rnd(.78,.92),tz=(Math.random()<.5?-1:1)*rnd(GW*.3,GW-1.5),dx=gx-pk.x,dz=tz-pk.z,l=hyp(dx,dz)||1;
 pk.vx=dx/l*sp;pk.vz=dz/l*sp;pk.vy=ts?(pk.y>4?-rnd(0,6):rnd(12,24)):Math.random()<.5?rnd(5,15):0;pk.tip=ts?2:1;if(ts)playMark('tip',p);pk.tested=false;pk.shooter=p;pk.last=p;pk.lastTeam=p.team;if(sh&&sh!==p)p.from=sh;pk.noPick=p;pk.noT=GM.t+.4;pk.rel=GM.t;pk.relK='tip';
 p.stats.tip++;p.stats.sog++;pop('TIP!',p.x,12,p.z,'#7de3ff');fxs('tick');if(p.st==='wind'){p.st='skate';p.chg=0}return true}
/* power plays: a cheap shot sits you 15 seconds, and the other side skates a man up until it ends or they score */
const tName=t=>{const G=GM;if(G.names)return G.names[t];const s=G.P.find(p=>p.team===t);return s&&s.ch.side==='MB'?'BAY':'LANTERN'},tCol=t=>{const s=GM.P.find(p=>p.team===t);return sideCol(s?s.ch.side:t?'MB':'PL')};
/* t is a man up when more of the other side are sitting than of its own. The clock shown is the shortest sentence that would even it */
function ppOf(t){let a=[],b=0;for(const p of GM.P){if(p.box>0&&p.st==='box'){if(p.team!==t)a.push(p.box);else b++}}if(a.length<=b)return null;a.sort((x,y)=>y-x);return{n:a.length-b,t:a[b]}}
function ppStart(p){const t=1-p.team;if(!ppOf(t)||GM.so||GM.dr)return;call('POWER PLAY',tName(t)+' · 15 SECONDS',tCol(t))}
/* v0.53 penalty shots: checked from behind on a breakaway (not in RUCKUS, the drills, the shootout, half ice or online).
   The whistle goes, the fouler's side and yours go to the boards, and the shooter gets it at centre, alone with the keeper. It
   replaces the penalty. Saved, missed, the puck dies, or eight seconds: whistle, faceoff. A goal is a goal */
function psCan(){const G=GM;return G&&!G.ruckus&&!G.so&&!G.dr&&!G.half&&!G.net&&!G.ps&&G.md&&G.md.size>1&&G.cfg.mode!=='hub'&&G.phase==='live'}
function psStart(sh,fo){const G=GM,pk=G.puck,d=tdir(sh.team);fxs('whistle');G.ps={p:sh,t:8,fo};G.shake=Math.max(G.shake,.3);
 const mine=G.P[G.you]&&G.P[G.you].team===sh.team;try{CALLS.length=0}catch(e){}call('PENALTY SHOT!',sh.name+' · '+fo.name+' FROM BEHIND',mine?'#58d078':'#e84a5f',1);try{callB('ps',{n:fo.name,m:sh.name})}catch(e){}fo.stats.pen++;
 let i=0;for(const q of G.P){if(q.goalie||q===sh)continue;q.x=-d*30+(i%3)*-d*14;q.z=RZ-10-((i/3)|0)*8;q.vx=q.vz=0;q.st='skate';q.t=0;q.yaw=d>0?1.5708:-1.5708;i++}
 sh.x=-d*4;sh.z=0;sh.vx=d*18;sh.vz=0;sh.yaw=d>0?1.5708:-1.5708;sh.st='skate';sh.t=0;sh.chg=0;
 Object.assign(pk,{x:sh.x+d*4,z:0,y:0,vx:0,vz:0,vy:0,own:sh,gown:null,hot:false,shooter:null});G.brk={p:sh,t:G.t};
 for(const g of G.G)if(g){g.x=-tdir(g.team)*(GX-5);g.z=0;g.vx=g.vz=0}if(isMe(sh)&&!G.net)G.slow=Math.max(G.slow,.35)}
function psStep(dt){const G=GM,P=G.ps,pk=G.puck,sh=P.p;P.t-=dt;const d=tdir(sh.team);
 if(P.t<=0||(!pk.own&&!pk.gown&&!pk.hot&&hyp(pk.vx,pk.vz)<25)||(pk.own&&pk.own!==sh)||pk.gown||(!pk.own&&(pk.x-sh.x)*d<-14)){
  const saved=!!pk.gown;fxs('whistle');try{if(saved)callB('pssave',{m:sh.name})}catch(e){}call(saved?'SAVED!':'NO GOAL',saved?'THE KEEPER WINS IT':'PENALTY SHOT',saved?'#ffd94d':'#a8a0c0');G.ps=null;G.brk=null;G.phase='faceoff';G.pt=0;faceoffSpots()}}
/* breakaways: the carrier is past centre with nobody back but the keeper. The keeper comes out to cut the angle */
function brkStep(dt){const G=GM,pk=G.puck,c=pk.own;
 for(const g of G.G)if(g){const b=G.brk,w=b&&b.p===c&&c&&c.team!==g.team&&dist(c,g)>46?13:0;g.out=(g.out||0)+(w-(g.out||0))*Math.min(1,dt*2.4);g.x=-tdir(g.team)*(GX-5)+tdir(g.team)*g.out}
 if(!c||c.goalie){if(G.brk&&G.t-G.brk.t>.6&&!(pk.hot&&pk.shooter===G.brk.p))G.brk=null;return}
 if(G.brk){if(G.brk.p!==c)G.brk=null;return}
 const d=tdir(c.team);if(c.x*d<6||c.x*d>GX-20)return;
 if(G.P.some(q=>q.team!==c.team&&q.box<=0&&q.st!=='down'&&(q.x-c.x)*d>-10))return;
 G.brk={p:c,t:G.t};if(G.P.filter(q=>q.team!==c.team).length<2||G.t-(G.brkCall||-99)<10)return;G.brkCall=G.t;const mine=G.P[G.you]&&G.P[G.you].team===c.team;call('BREAKAWAY!',c.name,mine?'#58d078':'#e84a5f');if(Math.random()<.6)callB('brk',{n:c.name});fxs('ooh');if(c.i===G.you&&!G.net)G.slow=Math.max(G.slow,.3)}
/* who wins if this team scores next */
function gamePoint(){const G=GM;if(G.so||G.dr||G.cfg.mode==='fs'||G.cfg.mode==='hub'||G.phase==='over')return;const w=[0,1].map(t=>{G.score[t]++;const r=winner()===t;G.score[t]--;return r});
 if(w[0]&&w[1])callB('ngw',{});else if(w[0]||w[1]){const t=w[0]?0:1;call('GAME POINT',tName(t),tCol(t));if(Math.random()<.5)callB('gp',{})}}
function take(p){const pk=GM.puck,pass_=pk.to===p&&pk.last&&pk.last!==p;
 if(pk.lastTeam>=0&&pk.lastTeam!==p.team&&pk.last){p.stats.stl+=pk.hot?0:0}
 {const rx=pk.vx-p.vx,rz=pk.vz-p.vz,rl=hyp(rx,rz),cap=pass_?55:35;{const sy=p.yaw,fw=(pk.x-p.x)*Math.sin(sy)+(pk.z-p.z)*Math.cos(sy);if(pass_&&!(p.in.bHeld&&GM.phase==='live')&&p.st==='skate'&&(fw<2.5||rl>62)&&!GM.dr){p.kickT=GM.t;if(p.human==='local'&&Math.random()<.4)pop('SKATE TO STICK',p.x,16,p.z,'#bfe3ff')}}if(rl>cap){pk.vx=p.vx+rx/rl*cap;pk.vz=p.vz+rz/rl*cap}}p.rcvT=GM.t;
 pk.own=p;pk.to=null;pk.hot=false;pk.sup=false;pk.tested=false;pk.tip=0;pk.perf=0;pk.laxS=false;pk.offMv=false;pk.sauce=false;pk.y=0;pk.vy=0;
 if(pk.last&&pk.last.team===p.team&&pk.last!==p)p.from=pk.last;else if(!pk.last||pk.last.team!==p.team)p.from=null;
 if(pass_){p.recvAt=GM.t;if(p.in.bHeld&&GM.phase==='live'){p.aimZ=aimZ(p);if(p.human){const lead=GM.t-(p.bhT||GM.t),g=lead<=.3?'PERFECT':lead<=.65?'GOOD':'EARLY';p.otG=g;
   if(g==='PERFECT'){p.acc=1;shoot(p,.97,true);pk.perf=1}else shoot(p,g==='GOOD'?.72:.5,true);otPop(p,g)}else shoot(p,.72,true)}
  else if(!p.human&&p.ai&&GM.phase==='live'&&!GM.dr&&!GM.so)aiOneTimer(p)}}
/* NHL 25's skill one-timer: the ring closes on you as the pass comes; be on it as it lands */
function otPop(p,g){p.otShow=.9;p.otG=g;pop(g,p.x,15,p.z,g==='PERFECT'?'#ffd94d':g==='GOOD'?'#58d078':'#e88020');if(g==='PERFECT'){fxs('ooh');GM.shake=Math.max(GM.shake,.12)}}
/* v0.56 the highlight reel's notebook: big moments as they happen (scored at the end of the game) */
function playMark(k,who,x){const G=GM;if(!G||G.dr||G.so||G.net||G.cfg.mode==='hub'||G.cfg.mode==='fs')return;const M=G.marks||(G.marks=[]);M.push(Object.assign({k,t:G.t,n:who?(who.name||(who.ch&&who.ch.n)||''):'',team:who?who.team:-1},x||{}));if(M.length>40)M.shift();
 {const sc={snag:3,lift:3,fake:3,crunch:3}[k];if(sc)reelGrab('rl_'+(k==='crunch'?'hit':k),sc+(who&&who.human==='local'?2:0),who)}}
/* v0.56 the highlight reel: the three best plays of the game, kept off the replay recorder a beat after they happen */
function reelGrab(kind,score,who,bk){const G=GM;if(!G.rec||G.dr||G.so||G.net||G.half)return;(G.reelP=G.reelP||[]).push({due:G.t+.8,kind,bk:bk||kind,score,n:who?who.name:'',t:G.t})}
function reelTick(){const G=GM,P=G.reelP;if(!P||!P.length||!G.rec)return;for(let i=P.length-1;i>=0;i--){const c=P[i];if(G.t<c.due)continue;P.splice(i,1);if(G.rec.length<30)continue;c.f=G.rec.slice(-150);const R=G.reel=G.reel||[];R.push(c);R.sort((a,b)=>b.score-a.score||a.t-b.t);if(R.length>3)R.length=3}}
const RLN={goal:'GOAL',reb:'REBOUND GOAL',tip:'TIP-IN',brkg:'BREAKAWAY GOAL',onet:'ONE-TIMER',sup:'SUPER SHOT',five:'FIVE HOLE',ppg:'POWER-PLAY GOAL',shg:'SHORTHANDED GOAL',rivg:'RIVALRY GOAL',rl_top:'TOP SHELF',rl_snag:'GLOVE SNAG',rl_lift:'STICK LIFT',rl_fake:'THE FAKE',rl_hit:'BIG HIT'};
function reelStart(){const G=GM;G.reelQ=G.reel.slice().sort((a,b)=>a.t-b.t);G.reelI=0;reelPlay()}
function reelPlay(){const G=GM,c=G.reelQ[G.reelI];G.rp={i:0,f:c.f,keep:G.P.map(rpSave),gk:G.G.map(g=>g?rpSave(g):0),sc:null,reel:c};rpPick(G.rp,c.kind);if(G.rp.ang===2)G.rp.ang=1;G.phase='replay';G.pt=0;G.cam.rp=0;G.puck.trail.length=0;
 try{if(BOOTH[c.bk])callB(c.bk,{n:c.n})}catch(e){}}
function G_cam(pk){const G=GM;G.gcam=null;if(G.net||G.so||G.dr||G.half||S.set.gcam===0)return;const top=pk.y>5.2,w=winner()>=0;if(!top&&!w)return;G.gcam={x:pk.x,y:pk.y,z:pk.z,top,w};G.slow=Math.max(G.slow,.75)}
function goal(team){{const k=GM.puck;netHit(k.x,k.z,k.y,hyp(k.vx,k.vz))}if(GM.dr){drillGoal(team);return}if(GM.ps){const n=GM.ps.p.name;GM.ps=null;GM.brk=null;try{callB('psin',{m:n})}catch(e){}}if(GM.half){const sh=GM.puck.shooter;if(sh&&!sh.goalie&&sh.team!==GM.hoff){halfNoGoal();return}team=GM.hoff;GM.hck=1-team}if(GM.cfg.mode==='hub'&&XB.on){xbRes('in');return}if(VEN===VENUE.pond)fireworks(GM.cfg.mode==='hub'?3:2);if(GM.cfg.mode==='hub'||GM.cfg.mode==='fs'){const pk=GM.puck;GM.cheer=1.5;fxs('horn');call('GOAL!','','#58d078',1);if(GM.cfg.mode==='fs'){life('fsGoals')}
  pk.x=0;pk.z=GM.cfg.mode==='hub'?10:0;pk.y=0;pk.vx=pk.vz=pk.vy=0;pk.hot=false;pk.sup=false;pk.own=null;pk.gown=null;return}
 const pk=GM.puck,sc=pk.shooter&&pk.shooter.team===team?pk.shooter:(pk.last&&pk.last.team===team?pk.last:null);GM.score[team]++;if(GM.you>=0&&GM.P[GM.you])feel(team===GM.P[GM.you].team?'goal':'goalvs');GM.phase='goal';GM.pt=0;GM.goalT=GM.t;GM.cheer=3;GM.shake=.6;GM.hl=sc||null;GM.gEnd=tdir(team);GM.scorer=sc;for(const q of GM.P)q.hug=0;if(GM.rec)GM.rpBuf=GM.rec;
 G_cam(pk);pk.vx*=.1;pk.vz*=.1;pk.hot=false;{const y=GM.P[GM.you],h=gearOn('horn');fxs(y&&y.team===team&&y.human==='local'&&!GM.net&&h.q?h.id:'horn')}fxs('crowd');goalFx(sc);if(sc&&sc.human==='local'&&!sc.lp&&GM.t-(sc.tuck===undefined?-9:sc.tuck)<1.5)life('tuckG');
 if(GM.so){GM.so.goals++;call('GOAL!',GM.so.goals+' FOR '+(GM.so.n+1),'#58d078',1);for(const p of GM.P){p.st='celeb';p.t=0}return}
 let kind='goal';const g=GM.G[1-team];keeperParty(team);
 if(sc){sc.stats.g++;sc.juice=Math.min(100,sc.juice+40);if(pk.onet){sc.stats.onet++;kind='onet'}if(pk.sup){sc.stats.sup++;kind='sup'}else if(pk.low&&g&&Math.abs(pk.z-g.z)<2.4)kind='five';
  if(sc.from&&sc.from!==sc&&sc.from.team===team){sc.from.stats.a++;sc.from.juice=Math.min(100,sc.from.juice+25)}
  if(GM.streak.id===sc.i)GM.streak.n++;else GM.streak={id:sc.i,n:1};for(const p of GM.P)p.fire=false;if(GM.streak.n>=2){sc.fire=true}
  {const pp=ppOf(team),sh=ppOf(1-team);if(GM.t-(pk.rebT||-9)<1.6){kind='reb';sc.stats.rebg++}if(pk.tip&&!pk.sup){kind='tip';sc.stats.tipg++;call('TIP-IN',sc.name,'#7de3ff')}if(GM.brk&&GM.brk.p===sc&&!pk.sup){kind='brkg';sc.stats.brkg++}
   if(pp&&!pk.sup){kind='ppg';sc.stats.ppg++;let q=null;for(const o of GM.P)if(o.team!==team&&o.box>0&&o.st==='box'&&(!q||o.box<q.box))q=o;if(q){q.box=.01;call('POWER-PLAY GOAL',q.name+' IS OUT','#ffd94d')}}else if(sh&&!pk.sup){kind='shg';sc.stats.shg++}}GM.brk=null;if(pk.perf&&sc.human==='local'&&!sc.lp){life('perfG');call('PERFECT ONE-TIMER',sc.name,'#ffd94d')}
  const rv=kind==='goal'&&rivOf(sc);if(rv){sc.stats.rg=(sc.stats.rg|0)+1;sc.juice=Math.min(100,sc.juice+15);callB('rivg',{n:sc.name,m:rv.name})}else callB(kind,{n:sc.name,m:pk.supN||''});if(pk.laxS){call('THE MICHIGAN!',sc.name,'#ffd94d',1);if(sc.human==='local'&&!sc.lp)life('laxG')}else if(pk.offMv){call('OFF THE DEKE','','#7de3ff');if(sc.human==='local'&&!sc.lp)life('mvG')}if(pk.offMv||pk.laxS)sc.stats.mvg++;GM.scorer=sc;{const r=rivOf(sc);if(r&&Math.random()<.75)burn(sc,r);else if(sc.ch.q)sayP(sc,pick(sc.ch.q))}if(GM.streak.n===2)call(sc.name+' IS ON FIRE','','#ff8a3c')}
 else call('GOAL!','','#ffd94d',1);
 for(const p of GM.P){if(p.box>0)continue;p.st=p.team===team?'celeb':'sad';p.t=0;p.chg=0}
 GM.lastKind=kind;reelGrab(kind,(sc?6:4)+(pk.y>5.2?3:0)+(winner()>=0?3:0)+(kind!=='goal'?2:0)+(sc&&sc.human==='local'?2:0),sc,pk.y>5.2&&kind==='goal'?'rl_top':kind);
 if(g){g.st='gdown';g.t=0}}
/* v0.56 the ice wears in: snow from every stop and the minutes on it. Rough ice slows the puck and makes it jump off the blade at speed */
function iceRough(){const G=GM;if(!G)return .2;const b={pond:.35,lot:.22,cage:.12,dome:.05,valve:.3,first:0}[G.tier&&G.tier.id];return clamp((b===undefined?.15:b)+(G.wear||0)*.55,0,1)}
/* past halfway worn, the next stoppage gets a flood: Mort and the Flood Crew go down the sheet and the ice behind them comes up new */
const FLOODT=4.4;
function floodMaybe(){const G=GM;if(G.flooded||G.net||G.dr||G.so||G.half||G.cfg.mode==='hub'||G.cfg.mode==='fs'||(G.wear||0)<.5)return;G.flooded=1;G.fl={t0:G.t};G.pt=-FLOODT;call('THE FLOOD','MORT AND THE FLOOD CREW','#9ff5e8');fxs('ooh')}
function floodX(){const G=GM;return-RX-10+(2*RX+20)*clamp((G.t-G.fl.t0)/FLOODT,0,1)}
function floodStep(){const G=GM,x=floodX();for(let z=-RZ;z<=RZ;z+=12){decalWipe(ICECUT,x-6,z,13);decalWipe(ICESNOW,x-6,z,13)}if(G.t-G.fl.t0>=FLOODT){G.fl=null;G.wear=0}}
function floodDraw(){const G=GM,x=floodX(),c=CHX.mort;
 mPush();mT(x,1.5,0);mS(2.2,3,RZ*1.6);draw(MESH.cube,{c:[.75,.8,.9]});mPop();
 for(let i=0;i<14;i++){const z=-RZ*.8+i*RZ*1.6/13,ph=(time*1.8+i*.37)%1;sprite(x-4-ph*14,.6,z,6+ph*8,[.75,.9,1],.35*(1-ph),true)}
 if(c){const zm=Math.sin(time*1.4)*RZ*.5;drawSkater({id:'mort',ch:skCh(c,'st0'),x:x+9,z:zm,yaw:Math.PI/2,st:'skate',t:time,spd:30},{nokit:1})}}
function afterGoal(){const G=GM;G.rpBuf=null;G.rec=G.rec?[]:null;const w=winner();if(w>=0){G.phase='over';G.pt=0;G.over={win:w};callB('win');fxs('horn');keeperParty(w);for(const p of G.P){p.st=p.team===w?'celeb':'sad';p.t=0;p.pil=0}}else{G.phase='faceoff';G.pt=0;faceoffSpots();gamePoint();floodMaybe()}}
function winner(){const a=GM.score[0],b=GM.score[1],to=GM.to;if(GM.so||GM.cfg.mode==='fs')return-1;if(GM.ruckus){return a>=to?0:b>=to?1:-1}
 if(a>=to+3)return 0;if(b>=to+3)return 1;if(a>=to&&a-b>=2)return 0;if(b>=to&&b-a>=2)return 1;return-1}
/* ---- goalies ---- */
/* where on the goalie the puck is going, and so which save: high glove / blocker / chest, low butterfly / kick / stack */
function saveKind(g,pk){const s=Math.sin(g.yaw),lat=-s*(pk.z-g.z),y=pk.y||0,a=Math.abs(lat);g.sd=lat<0?-1:1;
 return keeperKind(g,pk,a,lat,y)}
function stepGoalie(g,dt){const pk=GM.puck,d=-tdir(g.team),q=GM.gkq[g.team];g.t+=dt;if(g.fat>0){g.fat=Math.max(0,g.fat-dt*(GM.phase==='live'?.035:.25));if(g.fat<.35)g.gassed=0}
 {const base=tdir(g.team)*1.5708,want=pk.gown===g?base:base+clamp(wrapA(Math.atan2(pk.x-g.x,pk.z-g.z)-base),-.7,.7);g.yaw+=wrapA(want-g.yaw)*Math.min(1,dt*7);
  g.vz=dt>0?((g.z-(g.pz===undefined?g.z:g.pz))/dt):0;g.pz=g.z}if(g.st==='gsave'&&g.t>.6)g.st='skate';if(g.st==='gdown'){if(GM.phase!=='goal')g.st='skate';return}
 let want;const toward=pk.vx*d>40&&!pk.own;
 if(toward){const tt=(g.x-pk.x)/pk.vx;want=pk.z+pk.vz*tt}else{const dx=Math.abs(pk.x-g.x);want=pk.z*clamp(1-dx/170,.25,.8)}
 if(g.bite>0){g.bite-=dt;if(!toward)want=sgn(g.bz)*(GW-2.5)}
 want=clamp(want,-(GW-2.5),GW-2.5);g.tz+=(want-g.tz)*Math.min(1,dt*(4+q*7));keeperStep(g,dt);
 const mv=(30+q*34)*gsty(g).mv*(scrOn(g)?1.15:1)*dt;g.z+=clamp(g.tz-g.z,-mv,mv);
 if(g.hold>0){g.hold-=dt;if(g.hold<=0&&pk.gown===g){const ms=GM.P.filter(p=>p.team===g.team&&p.box<=0);pk.gown=null;
   if(GM.so){soNext();return}
   if(ms.length){const m=ms.sort((a,b)=>dist(a,g)-dist(b,g))[0],a=Math.atan2(m.x-g.x,m.z-g.z);pk.vx=Math.sin(a)*120;pk.vz=Math.cos(a)*120;pk.to=m;pk.toT=GM.t+1.4}else{pk.vx=-d*90;pk.vz=rnd(-40,40)}
   pk.x=g.x-d*6;pk.last=null;pk.lastTeam=g.team;fxs('pass')}return}
 if(pk.own||pk.gown||GM.phase!=='live')return;
 const dx=(pk.x-g.x)*-d; /* in front of him is positive */
 if(!pk.tested&&toward&&dx<5&&dx>-3&&pk.y<GH+1){pk.tested=true;if(!GM.so&&!GM.dr){const q=GM.t-(g.lastShot||-9)<3.5;g.fat=Math.min(1,(g.fat||0)+(q?.2:.1));g.lastShot=GM.t;if(g.fat>=.7&&!g.gassed){g.gassed=1;pop('GASSED',g.x,16,g.z,'#e88020');callB('gas',{n:(g.ch&&g.ch.n)||'THE KEEPER'})}}const sp=hyp(pk.vx,pk.vz),dz=Math.abs(pk.z-g.z);
  if(dz<(scrOn(g)?8.2:7.4)){let ps=keeperOdds(g,pk,dz)+1-clamp((sp-185)/470,0,.34)-(pk.onet?.14:0)-(dz>5?.2:0)-(pk.low&&dz<1.8?.2:0)-(pk.high&&dz>3?.08:0);const sh=pk.shooter;ps-=pk.offMv?.12+.03*bl(sh,'flash'):0;if(sh){if(pk.onet)ps-=.03*bl(sh,'onet');if(GM.to&&Math.max(GM.score[0],GM.score[1])>=GM.to-1)ps-=.03*bl(sh,'clutch');if(pk.sd<36)ps-=.03*bl(sh,'garbage');if(sh.from&&sh.from.team===sh.team)ps-=.025*bl(sh.from,'vision')}if(pk.scn>.15&&pk.sd>34){ps-=.24*pk.scn;pk.scS=1}if(pk.laxS)ps*=.45;if(pk.perf)ps-=.08;ps-=(g.fat||0)*.2;if(pk.tip)ps-=pk.tip>1?.21:.15;if(GM.brk&&GM.brk.p===pk.shooter)ps+=.06;ps*=.74+.26*q;if(GM.dr&&GM.dr.pk)ps*=.6;/* Merv's game: the keeper is one of his cousins and half asleep */if(pk.sup)ps=Math.min(.12,ps*.15);
   const was=scrOn(g),sk=saveKind(g,pk);g.sv=sk;g.miss=0;
   if(Math.random()<ps){g.st='gsave';g.t=0;g.saves++;if(sp>200&&Math.random()<.6){g.rx='flash';g.rxT=GM.t+.35}if(sh&&sh.st!=='down'){if(sp>150&&Math.random()<.5)sh.frT=GM.t+.3;else if(hyp(sh.x-tdir(sh.team)*GX,sh.z)<75)react(sh,'rue',.8)}pk.hot=false;pk.sup=false;if(sp>215)callB('save');fxs('save');if(sp>215)fxs('ooh');
    if(pk.shooter)pk.shooter.juice=Math.min(100,pk.shooter.juice+6);
    /* v0.56 high saves read: a glove on a high one is a snag (held, shown off); the blocker punches it away to the corner */
    keeperSaved(g,sk,was);if(sk==='mill'||sk==='glove'&&pk.y>4){pk.gown=g;g.hold=GM.so?.9:1.05;g.rx='snag';g.rxT=GM.t+.12;if(sk!=='mill'&&!was)pop('SNAG!',g.x,17,g.z,'#9ff5e8');if(!GM.so)playMark('snag',g)}
    else if(sk==='blk'&&pk.y>3.2){const sz=sgn(pk.z-g.z)||1;pk.vx=-d*rnd(30,60);pk.vz=sz*rnd(95,135);pk.x=g.x-d*4;pk.vy=14;pk.last=null;pk.lastTeam=g.team;pk.to=null;pk.rebT=GM.t;g.rx='blkr';g.rxT=GM.t;if(!was)pop('BLOCKER',g.x,17,g.z,'#9ff5e8');keeperReb(g,pk);if(GM.so)GM.so.t=Math.min(GM.so.t,.9)}
    else if(Math.random()<.5+(pk.high?.16:0)+(sp>210?.14:0)||sp>300){const a=rnd(-1.15,1.15),live=pk.high||sp>210,rs=live?rnd(28,80):rnd(45,120);pk.vx=-d*Math.abs(Math.cos(a))*rs;pk.vz=Math.sin(a)*rs;pk.x=g.x-d*5;pk.vy=20;pk.last=null;pk.lastTeam=g.team;pk.to=null;pk.rebT=GM.t;keeperReb(g,pk);if(GM.so)GM.so.t=Math.min(GM.so.t,.9)}
    else{pk.gown=g;g.hold=GM.so?.9:.75}}
   else{g.st='gsave';g.t=-.06;g.miss=1}}}
 else if(!toward&&hyp(pk.x-g.x,pk.z-g.z)<8.5&&hyp(pk.vx,pk.vz)<90){if(scrOn(g)){g.scr=0;if(GM.t-(GM.smT||-99)>12){GM.smT=GM.t;pop('SMOTHERED',g.x,15,g.z,'#9ff5e8')}}pk.gown=g;g.hold=.7;g.sv='cover';g.st='gsave';g.t=0;g.miss=0}}
function soNext(){const so=GM.so;if(!so||so.done)return;so.n++;if(so.n>=5){so.done=true;GM.phase='over';GM.pt=0;GM.over={win:so.goals>=3?0:1};call(so.goals+' FOR 5',so.goals>=5?'PERFECT':so.goals>=3?'NOT BAD':'TWO STARS',so.goals>=3?'#58d078':'#e84a5f',1);return}GM.phase='faceoff';GM.pt=.6;faceoffSpots()}
/* v0.56 crash the net: a live rebound in their end sends a man to the crease; on the CRASH play your winger goes the moment the shot is off */
function crashOn(p,d){const pk=GM.puck,G=GM,mine=G.playc===1&&G.you>=0&&G.P[G.you]&&p.team===G.P[G.you].team;if(pk.x*d<GX-80)return false;
 if(mine&&(pk.hot&&pk.lastTeam===p.team||G.t-(pk.rebT||-9)<1.6&&pk.lastTeam!==p.team))return true;
 return G.t-(pk.rebT||-9)<1.4&&pk.lastTeam!==p.team&&p.slot!==2&&G.ai>.45}
/* v0.79 a net is in the way: go round it. In front with somewhere behind the goal line to be (or the other way about), it's the near post first, then the corner of the net, then there. [x, z, still going round] */
function roundNet(p,tx,tz,A){for(const s of GM.half?[1]:[-1,1]){const gx=s*GX,a=(p.x-gx)*s,b=(tx-gx)*s;if(Math.max(a,b)<1||a>GD+6&&b>GD+3)continue;if(a>GD+6&&b>-1||a<-60)continue;
  const sz=Math.abs(p.z)>4?sgn(p.z):sgn(tz||(A&&A.lat)||1),w=GW+9;
  if(a<2&&b>1){const zc=p.z+(tz-p.z)*clamp(-a/((b-a)||1),0,1);if(Math.abs(p.z)<GW+6&&Math.abs(zc)<GW+7)return[gx+s*1,sz*w,1]}
  if(a>=-3&&a<=GD+6&&Math.abs(p.z)>GW-2&&b>GD-1&&tz*sz<GW+3)return[gx+s*(GD+8),sz*(GW+7),1];
  if(a>1&&b<=1&&Math.abs(p.z)<GW+7&&Math.abs(tz)<GW+40)return a>GD+1&&Math.abs(p.z)<GW+4?[gx+s*(GD+7),sz*w,1]:[gx-s*4,sz*w,1]}
 return[tx,tz,0]}
/* ---- the computer's players ---- */
function aiStep(p,dt){const A=p.ai,I=p.in,pk=GM.puck,d=tdir(p.team),own=pk.own,ai=p.team===0&&!GM.cfg.vs?Math.max(GM.ai,.7):GM.ai;
 I.a=I.sp=I.sup=I.bDown=I.bUp=I.protect=I.vision=false;if(p.st==='bord'){bordHands(p);return}if(own!==p){A.prT=0;A.visT=0}
 if(GM.phase!=='live'){I.mx=I.mz=0;I.turbo=false;I.bHeld=false;return}
 if(p.feeder){drillFeeder(p,I);return}
 A.t-=dt;
 if(A.shootT>0){A.shootT-=dt;I.bHeld=A.shootT>0;if(!I.bHeld){if(own===p){if(A.sk===1)I.roll=true;else if(A.sk===2)I.slap=true}A.sk=0;if(own!==p)A.shootT=0}}
 if(A.t<=0){A.t=.3-.17*ai+rnd(0,.08);A.turbo=false;const g0=A.gap;A.gap=0;A.pri=0;/* v0.77 who's going is decided here and holds until the next look (it used to be wiped every frame, and the man on the puck got pushed off it) */
  const gx=d*GX,dg=hyp(gx-p.x,p.z),ms=mates(p),opp=GM.P.filter(q=>q.team!==p.team&&q.box<=0&&q.st!=='down');
  const near=(o,L)=>{let b=null,bd=1e9;for(const q of L){const dd=dist(o,q);if(dd<bd){bd=dd;b=q}}return[b,bd]};
  if(own===p&&aiGiveGo(p,A,I,opp,d,gx,ai,near)){}
  else if(own===p){const[no,nd]=near(p,opp);aiLax(p,I);
   /* v0.40 a forechecker coming head-on in our half: skate it backwards facing up ice to buy a second, then open up */
   if(no&&!(A.visT>0)&&nd<30&&nd>7&&(no.x-p.x)*d>2&&p.x*d<10&&hyp(p.x+d*GX,p.z)>44&&p.st==='skate'&&p.attr.hnd>45&&Math.random()<.4*ai){const sd=no.z>p.z?-1:1;A.visT=.7+Math.random()*.5;A.vtx=p.x-d*22;A.vtz=clamp(p.z+sd*16,-GW*.8,GW*.8)}if(p.lax>0){A.tx=d*(GX-16);A.tz=clamp(p.z*.4,-10,10);A.turbo=false}
   const ahead=opp.some(q=>(q.x-p.x)*d>0&&(q.x-p.x)*d<46&&Math.abs(q.z-p.z)<11);
   if(p.lax>0){}else if(GM.t-p.mvT<.45&&dg<80&&(gx-p.x)*d>8&&Math.random()<.7*ai){p.aimZ=aimZ(p);I.wrist=true}else if(p.juice>=100&&dg<115&&(gx-p.x)*d>10){I.sup=true}
   else if(dg<104&&(gx-p.x)*d>12&&A.shootT<=0&&Math.random()<(dg<58?.85:nd<16?.55:laneClear(p,{x:gx,z:clamp(p.z*.2,-6,6)},opp.filter(q=>!q.goalie))?.42:GM.md.size>1?.05:.14)*(.5+.5*ai)*(1+tyAI(p).sh)){const r=Math.random(),far=dg>70;
    if(!far&&r<.22){p.aimZ=aimZ(p);I.wrist=true}                                      /* snap it off the rush */
    else if(far&&nd>20&&r<.45){A.sk=2;A.shootT=rnd(.5,.75);I.bHeld=true;p.autoAim=true}  /* time and room: load up the slapper */
    else{A.sk=r<.75?1:0;A.shootT=rnd(.12,.5)*(dg<50?.6:1);I.bHeld=true;p.autoAim=true}}
   else{const caller=ms.find(m=>GM.t-m.callT<(m.pers==='call'?1.6:.9));let open=null;

    if(caller)open=caller;
    /* v0.31 the set-up: in their zone, a mate alone in the slot with a clear lane gets it, for the one-timer */
    else if((p.x*d>=BLX)&&Math.random()<.3+.3*ai){for(const m of ms){const[,md]=near(m,opp),mg=hyp(gx-m.x,m.z);if(md>14&&mg<52&&mg<dg-8&&(gx-m.x)*d>6&&laneClear(p,m,opp)){open=m;break}}}
    if(open){}else if(nd<17||ahead){let bs=0;for(const m of ms){const[,md]=near(m,opp);const adv=(m.x-p.x)*d,sc=md+adv*.25+(hyp(d*GX-m.x,m.z)<70?14:0)+(m.pers==='call'?16:0)+(m.human?9:0);if(md>(m.pers==='call'?13:17)&&sc>bs+18){bs=sc;open=m}}}
    /* v0.70 three on three is about keeping it: in their end with a man on me and nothing on, it goes back to the high man and we go again */
    if(!open&&(p.x*d>=BLX)&&nd<20&&GM.md.size>1&&GM.t-(A.rgT||-9)>2.2){const hm=ms.filter(m=>m!==p&&(m.x-p.x)*d<-14&&m.x*d>BLX+4).sort((a,b)=>a.x*d-b.x*d)[0];if(hm&&near(hm,opp)[1]>17&&laneClear(p,hm,opp)){open=hm;A.rgT=GM.t;A.rg=1}}
    if(open&&offsOn()&&pk.x*d<BLX+1&&open.x*d>BLX-3)open=null;/* v0.68 not to a man who's over the line ahead of it */
    if(open&&(caller||A.rg||Math.random()<.35+.5*ai+tyAI(p).ps)){p.passTo=open;I.a=true;A.rg=0}
    else if(no&&nd<20&&(no.x-p.x)*d>-2&&(p.cdD<=0||p.cdM<=0)&&Math.random()<.65*ai*(1+tyAI(p).dk)){if(!aiMove(p,I,no)){const f=fwd(p),sd=sgn((no.x-p.x)*f[1]-(no.z-p.z)*f[0])||1;if(p.attr.hnd>55&&Math.random()<.4){I.cut=-sd;I.cutK=Math.random()<.18?'pull':'cut'}else if(p.cdD<=0)I.sp=true}}
    let tz=clamp(p.z+(no&&nd<30?sgn(p.z-no.z||A.lat)*24:0),-RZ+16,RZ-16);if(dg<110)tz=clamp(tz*.5,-26,26);
    A.tx=d*(GX-30);A.tz=tz;if((gx-p.x)*d<24){A.tx=d*(GX-60);A.tz=sgn(p.z||1)*8}A.turbo=!ahead&&p.stam>35&&dg>70;
    /* v0.31 the cycle: pinned low with a stick on you and nothing on, curl back up the wall and come again */
    if(A.cyc>GM.t||(gx-p.x)*d<34&&no&&nd<13&&(no.x-p.x)*d>-4&&!I.a&&!(A.cycCd>GM.t)&&Math.random()<.3*ai+.15){if(!(A.cyc>GM.t)){A.cyc=GM.t+rnd(.6,.95);A.cycCd=GM.t+3.5}A.tx=d*(GX-66);A.tz=sgn(p.z||A.lat)*(RZ-18);A.turbo=false}}}
  else if(own&&own.team===p.team){ /* support */
   if(pk.to===p){A.pri=1;A.tx=pk.x+pk.vx*.3;A.tz=pk.z+pk.vz*.3;}
   else{const r=p.slot,c=own;supportSpot(p,A,c,d,r);mateScreen(p,A,c,d)
    A.turbo=dist(p,{x:A.tx,z:A.tz})>(c.x*d>=BLX?34:60)&&p.stam>(c.x*d>=BLX?30:50);playAI(p,A,c,d);
    /* open in a good spot: shout for it, so the carrier (you) knows. It also makes PASS pick me */
    {const[,od]=near(p,opp),lane=laneClear(c,p,opp);if(c.human&&od>20&&lane&&dg<90&&(gx-p.x)*d>6&&GM.t-(p.callT||-9)>2.6&&Math.random()<.5){p.callT=GM.t;sayP(p,pick(['HEY!','YEAH YEAH!','HERE!','TAPE!','I\'M OPEN!']))}}}}
  else if(own){ /* they have it */
   const mine=GM.P.filter(q=>q.team===p.team&&q.box<=0&&q.st!=='down').sort((a,b)=>dist(a,own)-dist(b,own));
   if(mine[0]===p||(mine[1]===p&&goSecond(mine[0],p,own))){A.pri=1;const gxo=-d*GX;A.tx=own.x+own.vx*.22+(gxo-own.x)*.07;A.tz=own.z+own.vz*.22-own.z*.07;const dd=dist(p,own);A.turbo=dd>30&&p.stam>30;
    /* v0.70 angle him: come at the carrier from the middle of the ice, so the only way he has left is the boards */
    if(Math.abs(own.z)>10&&dd>9&&dd<60)A.tz-=sgn(own.z)*Math.min(6,dd*.2);
    /* v0.70 the last man back against two: don't chase the puck. Sit between the two of them, nearer the net, take the pass away and leave the shooter to the goalie */
    {const back=mine.filter(m=>(m.x-own.x)*-d>-4).length,att=opp.filter(q=>!q.goalie&&q!==own&&(q.x-p.x)*-d>-18&&hyp(q.x-own.x,q.z-own.z)<70).sort((a,b)=>hyp(a.x-gxo,a.z)-hyp(b.x-gxo,b.z))[0];
     A.odd=0;if(back<=1&&att&&(p.x-own.x)*-d>2&&own.vx*-d>10&&hyp(gxo-own.x,own.z)>42){A.odd=1;A.tx=(own.x+att.x)/2+(gxo-(own.x+att.x)/2)*.3;A.tz=(own.z*.4+att.z*.6)*.8;A.turbo=false}}
    /* v0.39 gap control: a carrier coming at our net and me goal-side of him: skate it backwards facing him and hold a gap
       (wider the faster he comes, tighter near our net). He slows or I'm beaten: turn and close as before */
    {const vg=own.vx*-d,gs=(p.x-own.x)*-d,og=hyp(gxo-own.x,own.z),u=[(gxo-own.x)/(og||1),-own.z/(og||1)];
     if(!own.goalie&&vg>14&&gs>3&&og>55&&dd>12&&(g0||Math.random()<.55+.4*ai)){A.gap=1;const G=clamp(6+vg*.1,8,16)*clamp((og-20)/80,.5,1);A.tx=own.x+u[0]*G;A.tz=own.z+u[1]*G;A.turbo=false}else A.gap=0}
    /* v0.56 a shooter winding up with me in the lane: drop to block it, held for a beat */
    if(own.st==='wind'&&dd<38&&dd>6&&!(A.blkCd>GM.t)&&p.st==='skate'){A.blkCd=GM.t+2.5;const lx=gxo-own.x,lz=-own.z,ll=hyp(lx,lz)||1,ax=(p.x-own.x)*lx/ll+(p.z-own.z)*lz/ll,off=Math.abs((p.x-own.x)*lz/ll-(p.z-own.z)*lx/ll);if(ax>4&&off<7&&Math.random()<.25+.45*ai){dropBlock(p);p.blkUntil=GM.t+rnd(.5,1.1)}}
    if(dd<15&&!(A.odd&&dd>9)){const r=Math.random();if(r<.5*ai+.12&&p.cdP<=0)I.bDown=true;else if(r>.72-tyAI(p).ht&&dd<12&&p.cdC<=0&&(GM.ruckus||ai>.5))I.sp=true}}
   else if(GM.md.size>1&&mine.length>=2&&manMark(p,A,d,own,mine,opp)){}
   else{const gxo=-d*GX,deep=own.x*-d>BLX;if(p.slot===2||mine.length<3){const k=deep?.32:.45;A.tx=gxo+(own.x-gxo)*k;A.tz=own.z*(deep?.3:.45)}
    else{const o=opp.filter(q=>q!==own).sort((a,b)=>dist(a,{x:gxo,z:0})-dist(b,{x:gxo,z:0}))[0];if(o){A.tx=o.x+(gxo-o.x)*.22;A.tz=o.z*.8+own.z*.08;A.turbo=dist(p,{x:A.tx,z:A.tz})>45&&p.stam>40}else{A.tx=gxo+d*50;A.tz=0}}}}
  else{ /* loose */
   const mine=GM.P.filter(q=>q.team===p.team&&q.box<=0&&q.st!=='down').sort((a,b)=>hyp(a.x-pk.x,a.z-pk.z)-hyp(b.x-pk.x,b.z-pk.z));
   if(pk.gown){A.tx=p.x*.6+(pk.gown.team===p.team?d*-60:d*-30)*.4;A.tz=p.z*.8+(p.slot-1)*10}
   else if(mine[0]===p||mine[1]===p&&goSecond(mine[0],p,pk)||pk.to===p){A.pri=1;const tt=clamp(hyp(p.x-pk.x,p.z-pk.z)/90,0,.6);A.tx=pk.x+pk.vx*tt;A.tz=pk.z+pk.vz*tt;A.turbo=p.stam>25}
   else if(crashOn(p,d)){A.pri=1;A.tx=d*(GX-10);A.tz=clamp(pk.z,-10,10)*.6+(p.slot===2?-5:5);A.turbo=p.stam>15}
   else if(p.slot===2){A.tx=clamp(pk.x-d*60,-GX+30,GX-30);A.tz=pk.z*.3}else{A.tx=pk.x+d*30;A.tz=-sgn(pk.z||A.lat)*28}}}
 I.strafe=!!(A.gap&&own&&own.team!==p.team&&p.st==='skate');if(!own||own.team===p.team)A.gap=0;
 /* a chaser on the back shoulder: shield it (the pad's A held). Better hands read it sooner; it holds for a beat so it doesn't flicker */
 if(own===p&&p.st==='skate'){if((A.prT||0)<=0){for(const q of GM.P){if(q.team===p.team||q.goalie||q.box>0)continue;const dx=q.x-p.x,dz=q.z-p.z,nd=hyp(dx,dz);if(nd>17||nd<1)continue;const f=fwd(p);if((dx*f[0]+dz*f[1])/nd<-.1&&Math.random()<dt*(1.5+p.attr.hnd*.04)*ai){A.prT=.6+Math.random()*.6;break}}}
  if(A.prT>0){A.prT-=dt;I.protect=true}}
 /* v0.41 on the fly: tired, not carrying, the puck in their half, nobody else going: head for our gate */
 if(benchOK(p.team)&&GM.phase==='live'&&p.box<=0){const d=tdir(p.team),bs=benchSpot(p.team);
  if(!p.ai.chg&&(p.fat||0)>.7&&own!==p&&pk.x*d>BLX*.5&&GM.t-GM.chgT[p.team]>8&&!GM.P.some(q=>q.team===p.team&&q.ai&&q.ai.chg))p.ai.chg=1;
  if(p.ai.chg){if(own===p||pk.x*d<-BLX)p.ai.chg=0;else{A.tx=bs[0];A.tz=bs[1];A.turbo=false;if(hyp(p.x-bs[0],p.z-bs[1])<9)benchSwap(p)}}}
 if(I.a&&own===p){pass(p,p.passTo);p.passTo=null;I.a=false}
 if(own!==p)p.autoAim=false;
 /* v0.69 spacing. One man on the puck; everybody else plays a spot. A skater who isn't the one going (not carrying, not first to it, not the one
    pressuring, not taking a pass) keeps his spot off the puck and off his mates: if where he's headed is on top of a teammate or the puck, it's moved
    out to working room on the side he's already on */
 {const pri=A.pri||own===p;if(!pri&&GM.phase==='live'&&!GM.so&&!GM.dr){
   const push=(cx,cz,r)=>{let dx=A.tx-cx,dz=A.tz-cz,l=hyp(dx,dz);if(l<r){if(l<1){dx=p.x-cx;dz=p.z-cz;l=hyp(dx,dz);if(l<1){dx=0;dz=p.slot===1?1:-1;l=1}}A.tx=cx+dx/l*r;A.tz=cz+dz/l*r}};
   if(!pk.gown)push(pk.x,pk.z,own&&own.team===p.team?26:22);
   for(const q of GM.P)if(q.team===p.team&&q!==p&&!q.goalie&&q.box<=0&&q.st!=='down'){push(q.x,q.z,A.scr?15:24);if(!q.human&&q.ai&&q.i<p.i&&q.ai.tx!==undefined&&!q.ai.wasPri)push(q.ai.tx,q.ai.tz,22)}
   A.tz=clamp(A.tz,-RZ+12,RZ-12);A.wasPri=0}else A.wasPri=1}
 /* v0.68 onside, for every computer skater: the puck goes over the blue line first (the carrier goes when he likes, unless a mate is still in there: then he holds up at the line till they're out) */
 if(offsOn()&&pk.x*d<BLX+1&&A.tx*d>BLX-(own===p?20:5)&&(own!==p||GM.P.some(q=>q.team===p.team&&q!==p&&!q.goalie&&q.box<=0&&q.x*d>BLX+2.5))){/* v0.70 mates ride the line and go the moment it's over; the carrier only holds up for a mate who is properly in there */A.tx=d*(BLX-(own===p?22:own&&own.team===p.team&&p.x*d<BLX-1?5:12));if(own===p){I.wrist=I.slap=I.bHeld=false;A.turbo=false}else if(p.x*d>BLX-2)A.turbo=p.stam>20}
 /* v0.77 going nowhere with it (wedged on a keeper or a net): step out sideways */
 if(own===p&&p.st==='skate'){A.stk=hyp(p.vx,p.vz)<9?(A.stk||0)+dt:Math.max(0,(A.stk||0)-dt*2);if(A.stk>1.5){A.stk=0;A.sdT=GM.t+.9;A.sdZ=(p.z>0?1:-1)*(Math.abs(p.z)>60?-1:1)}if(A.sdT>GM.t){A.tx=p.x+d*8;A.tz=p.z+A.sdZ*34}}else A.stk=0;
 const W=roundNet(p,A.tx,A.tz,A),dx=W[0]-p.x,dz=W[1]-p.z,l=hyp(dx,dz);if(l>4){const k=W[2]?1:Math.min(1,l/16);I.mx=dx/l*k;I.mz=dz/l*k}else{I.mx=I.mz=0}
 /* v0.40 vision skating (the pad's LT held): face up ice, skate it back. When it runs out, the strafe drops and pivot() opens him up */
 if(own===p&&A.visT>0&&p.st==='skate'){A.visT-=dt;if(GM.P.some(q=>q.team!==p.team&&!q.goalie&&hyp(q.x-p.x,q.z-p.z)<9))A.visT=Math.min(A.visT,.001);const vx=A.vtx-p.x,vz=A.vtz-p.z,vl=hyp(vx,vz);if(vl>3){I.mx=vx/vl;I.mz=vz/vl}I.vision=I.strafe=true;if(A.visT<=0){const d=tdir(p.team);I.mx=d;I.mz=0}}
 /* a toe drag with the man still in front: the second one, back the other way */
 if(own===p&&p.st==='toe'&&p.t>.2&&!p.dbl&&p.attr.hnd>60&&!A.dblT){A.dblT=1;const f=fwd(p);if(GM.P.some(q=>q.team!==p.team&&!q.goalie&&hyp(q.x-p.x,q.z-p.z)<20&&((q.x-p.x)*f[0]+(q.z-p.z)*f[1])>-2)&&Math.random()<(.4+p.attr.hnd*.004)*ai){I.mv='toe'}}
 if(p.st!=='toe')A.dblT=0;
 if(MVP[p.st]&&own===p){/* v0.79 finish what you started */I.wrist=I.slap=I.roll=I.bHeld=I.a=I.sp=false;I.cut=0;I.mv=0;A.shootT=0;p.passTo=null}
 I.turbo=A.turbo&&!p.lock;if(own===p&&p.lax<=0)aiHands(p,dt,ai)}
/* v0.31 team shape on the big sheet. On the rush: the D trails as the outlet, the winger takes the far lane and stays
   onside till the puck crosses the blue line. In their zone: the D holds the point, a forward goes backdoor or, with the
   carrier low, up to the high slot. Nobody parks on top of the carrier */
function supportSpot(p,A,c,d,r){const ax=c.x*d,side=sgn(c.z||A.lat||1),dman=r===2&&GM.md.size>1;
 if(ax<BLX){ /* the rush */
  if(dman){A.tx=c.x-d*32;A.tz=clamp(c.z*.3,-RZ*.3,RZ*.3)}
  else{const lead=Math.min(ax+46,BLX-3);A.tx=d*Math.max(lead,ax+18);A.tz=-side*RZ*.58;if(ax>BLX-30){A.tx=d*(BLX+30);A.tz=-side*RZ*.42}}}
 else{ /* set up in their zone */
  const low=ax>GX-36;
  if(dman){A.tx=d*(BLX+9);A.tz=clamp(c.z*.45,-RZ*.45,RZ*.45)}
  else if(r===1||c.slot===0&&r===0||GM.md.size<2){if(low){A.tx=d*(GX-58);A.tz=-side*10}else{A.tx=d*(GX-24);A.tz=-side*16}}
  else{A.tx=d*(GX-40);A.tz=side*RZ*.5}}
 /* v0.68 onside: nobody but the carrier goes over their blue line before the puck does */
 if(offsOn()&&GM.puck.own!==p&&GM.puck.x*d<BLX+1&&A.tx*d>BLX-6)A.tx=d*(BLX-6);
 A.tx=clamp(A.tx,-GX+20,GX-14);A.tz=clamp(A.tz,-RZ+12,RZ-12);
 const dx=A.tx-c.x,dz=A.tz-c.z,l=hyp(dx,dz);if(l<28){const k=28/(l||1);A.tx=c.x+(dx||1)*k;A.tz=c.z+dz*k}}
/* give-and-go: you gave it to me and you're breaking for the net with room. It goes straight back */
function aiGiveGo(p,A,I,opp,d,gx,ai,near){if(p.rcvT!==A.ggR){A.ggR=p.rcvT;A.gg=0}const g=p.from,t=GM.t-(p.rcvT||-9);
 if(A.gg||!g||!g.human||g.team!==p.team||g.box>0||t<.3||t>2.6)return false;const[,gd]=near(g,opp),adv=(g.x-p.x)*d;
 const dG=hyp(gx-g.x,g.z),dP=hyp(gx-p.x,p.z);if(gd>15&&(dG<dP-6||dG<dP+20&&g.vx*d>30&&dP>45)&&dG<105&&laneClear(p,g,opp)&&Math.random()<.6+.35*ai){A.gg=1;pass(p,g);if(Math.random()<.5)sayP(p,pick(['GO!','GIVE AND GO!','BACK TO YOU!']));return true}return false}
/* a computer skater taking your pass in shooting range with nobody on him one-times it: better shooters more often */
function aiOneTimer(p){const d=tdir(p.team),gx=d*GX,dg=hyp(gx-p.x,p.z);if(dg>85||(gx-p.x)*d<8||Math.abs(p.z)>34)return;let od=1e9;for(const q of GM.P)if(q.team!==p.team&&q.box<=0)od=Math.min(od,dist(p,q));
 const ai=p.team===0&&!GM.cfg.vs?Math.max(GM.ai,.7):GM.ai;if(od<9||Math.random()>(.3+.4*ai)*(.6+p.attr.sht*.006))return;p.aimZ=aimZ(p);shoot(p,.72,true)}
/* LINE CONTROL (Options): you're the whole line, NHL '94 style. You take over whoever gets your pass, and on defense
   whoever is nearest the puck. YOUR PLAYER (the default) keeps you on your own skater all game */
const lineOn=()=>{const G=GM;return S.set.line===1&&G&&!G.net&&!G.dr&&!G.so&&G.cfg.mode!=='hub'&&G.cfg.mode!=='fs'&&G.you>=0&&G.md.size>1&&!(G.couch&&G.couch.length)};
function switchTo(q,why){const G=GM,y=G.P[G.you];if(!y||!q||q===y||q.team!==y.team||q.box>0||q.human)return false;
 y.human=null;y.ai.t=0;y.ai.shootT=0;y.passTo=null;y.in.bHeld=false;q.human='local';G.you=q.i;q.ai.shootT=0;q.in.bHeld=false;q.mvName='▼';q.mvShowT=.5;G.swT=G.t;RSG.w=0;RSG.path.length=0;return true}
function lineStep(){const G=GM;if(!lineOn()||G.phase!=='live')return;const y=G.P[G.you],pk=G.puck;if(!y)return;
 /* the pass landed on a linemate: he's you now */
 if(pk.own&&pk.own.team===y.team&&pk.own!==y&&!pk.own.goalie){switchTo(pk.own);return}
 /* and the moment it leaves your stick for him: you're on the receiving end, ring and all */
 if(!pk.own&&pk.to&&pk.to.team===y.team&&pk.to!==y&&pk.last===y){switchTo(pk.to);return}
 /* they have it, or nobody does: take the man nearest the puck, with a bit of stickiness so it doesn't flicker */
 if((!pk.own||pk.own.team!==y.team)&&!(pk.to&&pk.to.team===y.team)&&G.t-(G.swT||-9)>.7){let b=null,bd=1e9;for(const q of G.P)if(q.team===y.team&&q.box<=0&&q.st!=='down'){const d=hyp(q.x-pk.x,q.z-pk.z);if(d<bd){bd=d;b=q}}
  if(b&&b!==y&&hyp(y.x-pk.x,y.z-pk.z)>bd+28)switchTo(b)}}
/* is the line from a to b free of the other side's sticks? */
function laneClear(a,b,opp){const dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz||1;for(const q of opp){const t=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/L,0,1),ex=a.x+dx*t-q.x,ez=a.z+dz*t-q.z;if(t>.08&&t<.95&&ex*ex+ez*ez<81)return false}return true}
/* the computer's hands: the puck rides away from the nearest stick, and good hands dangle when one closes in */
function aiHands(p,dt,ai){const A=p.ai;let no=null,nd=1e9;for(const q of GM.P)if(q.team!==p.team&&q.box<=0&&q.st!=='down'){const dd=dist(p,q);if(dd<nd){nd=dd;no=q}}
 const f=fwd(p),hk=p.attr.hnd/100*(.45+.55*ai);let t=Math.sin(GM.t*2.3+p.id)*.35;
 if(no&&nd<26){const away=-sgn((no.x-p.x)*f[1]-(no.z-p.z)*f[0]||A.lat||1);t=away*(nd<14&&hk>.55?.85:.62)}
 if(A.dgUntil>GM.t){if(GM.t>=A.dgN){A.dgS=-(A.dgS||1);A.dgN=GM.t+.13}t=A.dgS*.9}
 else if(no&&nd<17&&p.cdM<=0&&!(A.dgCd>GM.t)&&Math.random()<dt*2.2*hk){A.dgUntil=GM.t+.5;A.dgN=GM.t;A.dgS=sgn(p.sh||1);A.dgCd=GM.t+2.4}
 stickhandle(p,t,dt)}
/* ---- power-ups (RUCKUS) ---- */
const PWR={turbo:['TURBO','#58d078'],cannon:['CANNON','#e84a5f'],freeze:['FREEZE','#7de3ff'],giant:['GIANT','#ffd94d']};
function stepPower(dt){GM.pwT-=dt;if(GM.pwT<=0&&GM.pw.length<2){GM.pwT=8;GM.pw.push({k:pick(Object.keys(PWR)),x:rnd(-90,90),z:rnd(-50,50),t:0})}
 for(let i=GM.pw.length-1;i>=0;i--){const w=GM.pw[i];w.t+=dt;for(const p of GM.P){if(p.box>0||p.st==='down'||hyp(p.x-w.x,p.z-w.z)>9)continue;
   if(w.k==='freeze'){for(const q of GM.P)if(q.team!==p.team)q.fx.frozen=3.5}else p.fx[w.k]=w.k==='giant'?7:8;
   call(PWR[w.k][0],p.name,PWR[w.k][1]);fxs('pow');GM.pw.splice(i,1);break}}}
/* ---- one tick ---- */
function matchStep(dt){const G=GM,pk=G.puck;if(G.hs>0){G.hs-=dt;if(G.shake>0)G.shake-=dt;return}if(G.slow>0){G.slow-=dt;dt*=.3}G.t+=dt;G.pt+=dt;if(G.shake>0)G.shake-=dt;if(G.cheer>0)G.cheer-=dt;if(G.dr)drillStep(dt);
 if(G.dr&&G.phase!=='live'&&G.phase!=='over'){camStep(dt);return}
 if(G.phase==='intro'){if(G.pt>2.4){G.phase='faceoff';G.pt=0}}
 else if(G.phase==='faceoff'){const fo=!G.so&&!G.half;
  /* v0.55 the drop you can see: the puck hangs over the dot, falls from 1.2 s, lands at 1.5 s */
  if(fo){pk.x=G.fox||0;pk.z=G.foz||0;pk.vx=pk.vz=pk.vy=0;pk.own=null;const k=clamp((G.pt-1.2)/.3,0,1);pk.y=14*(1-k*k)}
  if(G.pt>1.5){G.phase='live';G.pt=0;if(!G.so){fxs('drop');if(fo){pk.y=0;G.foD=G.t;G.foW=G.t+.3}else faceoffDraw()}}}
 /* the puck sits on the dot for up to 0.3 s after it lands, so a pull made as it hits the ice still counts. A human centre who has pulled ends it early */
 if(G.tie)tieStep(dt);reelTick();
 if(G.phase==='live'&&G.cfg.mode!=='hub')G.wear=Math.min(1,(G.wear||0)+dt/420);if(G.fl)floodStep();
 if(G.foW){const hs=G.P.filter(p=>p.human==='local'&&p.slot===0&&p.box<=0);if(G.t>=G.foW||hs.length&&hs.every(p=>p.drawAt!==undefined&&p.drawAt>G.foD-.35)){G.foW=0;faceoffDraw()}}
 else if(G.phase==='goal'){if(G.rec&&G.pt<.8)recFrame();if(G.pt>(G.so?1.6:2.9)){if(G.so){soNext();return}if(G.rpBuf&&rpStart()){G.rec=[];return}afterGoal()}}
 else if(G.phase==='replay'){rpStep(dt);camStep(dt);return}
 else if(G.phase==='over'){if(G.pt>3.4&&!G.done){if(G.reel&&G.reel.length&&!G.reelDone&&S.set.reel!==0&&G.reel.some(c=>c.f)){G.reelDone=1;G.reel=G.reel.filter(c=>c.f);reelStart();return}G.done=true;matchDone()}}
 if(G.so&&G.phase==='live'){G.so.t-=dt;const y=G.P[0];if(G.so.t<=0||(!pk.own&&!pk.gown&&!pk.hot&&hyp(pk.vx,pk.vz)<25&&pk.noT<G.t)||(!pk.own&&!pk.gown&&(Math.abs(pk.x)>GX+2||pk.vx<-20&&pk.x<y.x-10))){fxs('whistle');soNext();return}}
 if(G.phase==='fight'){stepFight(dt);return}
 halfStep();
 if(G.fq&&G.phase==='live'&&G.t>=G.fq.t)startFight();if(G.phase==='fight')return;
 lineStep();ventStep(dt);crewStep(dt);netHold(dt);mateTalk(dt);bordStep(dt);
 if(G.ps&&G.phase==='live')psStep(dt);
 for(const p of G.P){if(G.ps&&p!==G.ps.p&&!p.goalie){p.vx*=.8;p.vz*=.8}else if(p.human===null)aiStep(p,dt);else if(p.human==='local'){if(p.lp)couchInput(p);else localInput(p)}else netInput(p);insStep(p,dt);persJuice(p);if(G.phase!=='live'&&p.st==='wind'){p.st='skate';p.chg=0}stepSkater(p,dt);const I=p.in;I.cut=0;I.dkDir=0;I.dkName=null;I.qc=0;I.a=I.sp=I.sup=I.bDown=I.bUp=I.wrist=I.fake=I.slap=I.roll=false;I.dkDir=0;I.ckx=I.ckz=0;I.mv=0;I.mvSide=0;I.reach=0;I.sauce=false;I.roll=false}
 /* bodies shove each other along */
 for(const p of G.P)p.brK=0;
 const B=G.P.filter(p=>p.box<=0);for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],dx=b.x-a.x,dz=b.z-a.z,l=hyp(dx,dz),/* v0.65 a man lying on the ice takes up more of it: nobody stands on his legs */br=a.st==='down'||b.st==='down'?13.5:9.4;brush(a,b,dx,dz,l,dt);if(l<br&&l>.01){
  const nx=dx/l,nz=dz/l,ma=mass(a),mb=mass(b),k=(br-l)/(ma+mb)*(br>10?Math.min(1,dt*9):1);a.x-=nx*k*mb;a.z-=nz*k*mb;b.x+=nx*k*ma;b.z+=nz*k*ma;
  const va=a.vx*nx+a.vz*nz,vb=-(b.vx*nx+b.vz*nz),rv=va+vb;if(rv>0&&br<10){if(rv>44)bump(a,b,va,vb);const J=1.15*rv/(1/ma+1/mb);a.vx-=J*nx/ma;a.vz-=J*nz/ma;b.vx+=J*nx/mb;b.vz+=J*nz/mb;
   /* rubbing shoulders: a glancing contact drags a little speed off both */
   const rt=(b.vx-a.vx)*-nz+(b.vz-a.vz)*nx,Jt=.12*rt/(1/ma+1/mb);a.vx-=Jt*nz/ma;a.vz+=Jt*nx/ma;b.vx+=Jt*nz/mb;b.vz-=Jt*nx/mb}}}
 for(const g of G.G)if(g){for(const p of B){const dx=p.x-g.x,dz=p.z-g.z,l=hyp(dx,dz),gr=11.5;if(l<gr&&l>.01){creaseBump(p,g,dx/l,dz/l);p.x=g.x+dx/l*gr;p.z=g.z+dz/l*gr}}stepGoalie(g,dt)}
 stepPuck(dt);offsideStep();if(G.ruckus&&G.phase==='live')stepPower(dt);
 if(G.phase==='live'&&!G.so&&!G.dr&&G.cfg.mode!=='hub'&&G.cfg.mode!=='fs'&&G.net!=='guest')brkStep(dt);
 if(G.cfg.mode==='fs'&&G.phase==='live'&&!pk.own&&!pk.gown&&Math.abs(pk.x)>GX+1&&hyp(pk.vx,pk.vz)<20){pk.x=0;pk.z=0;pk.vx=pk.vz=0}
 /* the camera */
 camStep(dt);if(G.rec&&G.phase==='live')recFrame()}
/* =====================================================================
   The camera. GOT NEXT's: it sits behind your skater and looks up the ice
   at the net you shoot on. It follows YOU, leans toward the puck (more on a
   shot or a loose puck), leads the skating a little, and never jumps.
   0 = TV side-on (the old one), 1 = follow (default), 2 = high and fixed.
   ===================================================================== */
const CAMT={b:97,u:54,a:30,y:5,f:.9,tb:8,tu:6,ta:4,ty:-3,tf:.24};
/* CLOSE: the same camera pulled in, so you can see the hands and the skates */
const CAMC={b:62,u:33,a:22,y:6,f:.9,tb:7,tu:4,ta:3,ty:-2,tf:.22};
function camMode(){if(GM&&GM.cfg.mode==='hub')return 1;if(GM&&GM.couch&&GM.couch.length)return 0;const c=S.set.cam;return c===1?0:c===2?2:1}
function myDir(){const y=GM&&GM.P[GM.you];return GM&&GM.half?1:y?tdir(y.team):1}
/* the direction on the ice that is "up" on the screen */
function camFwd(){if(GM&&GM.cfg.mode==='hub'){const a=GM.cam.yaw||0;return[Math.sin(a),Math.cos(a)]}const d=GM?myDir():1;return camMode()===0?[0,-d]:[d,0]}
function camDir(x,y){const f=camFwd();return[-y*f[0]-x*f[1],-y*f[1]+x*f[0]]}
function stickWorld(){return camDir(IN.mx,IN.my)}
function camStep(dt){if(GM.phase==='replay'){rpCam(dt);return}const G=GM,C=G.cam,pk=G.puck,y=G.P[G.you],me=y&&!(y.box>0)?y:null,hub=G.cfg.mode==='hub',m=camMode(),d=myDir();
 if(m!==1){const fx=y?pk.x*.7+y.x*.3:pk.x,fz=y?pk.z*.7+y.z*.3:pk.z,k=Math.min(1,dt*3.2);C.x+=(fx-C.x)*k;C.z+=(fz-C.z)*k;C.init=0;return}
 const tall=clamp((1.7-RN.asp)/.8,0,1),T=S.set.cam===3&&!hub?CAMC:CAMT,BK=T.b+tall*T.tb,UP=T.u+tall*T.tu,AH=T.a+tall*T.ta,LY=T.y+tall*T.ty,ke=1-Math.exp(-4*dt),kl=1-Math.exp(-5*dt);
 let ex,ey,ez,lx,ly,lz,fov=T.f+tall*T.tf;
 if(hub&&me){
  /* the pond: a third-person camera. It settles in behind the way you're skating; skate at it and it backs away
     instead of whipping round. Right stick (or a drag on the right of the screen) swings it round by hand when you
     aren't carrying a puck, and it leaves your aim alone for a moment after. */
  if(C.yaw===undefined)C.yaw=me.yaw||0;
  {const f0=[Math.sin(C.yaw),Math.cos(C.yaw)],sp=hyp(me.vx,me.vz),hasP=pk.own===me,orb=hasP?0:(IN.rx||0);
   if(Math.abs(orb)>.15){C.yaw+=orb*2.8*dt;C.man=1.4}else C.man=Math.max(0,(C.man||0)-dt);
   if(sp>6&&!(C.man>0)&&me.st!=='emote'){const mf=[me.vx/sp,me.vz/sp],dot=mf[0]*f0[0]+mf[1]*f0[1],ms=hyp(IN.mx||0,IN.my||0),w=clamp((dot+.35)/.8,0,1)*clamp(sp/45,0,1)*(ms>.3?clamp((-IN.my/ms+.4)/.8,0,1):1);
    let da=Math.atan2(mf[0],mf[1])-C.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));C.yaw+=da*(1-Math.exp(-2.4*w*dt))}}
  const f=[Math.sin(C.yaw),Math.cos(C.yaw)];
  const ic=SHORE.ic,back=BK*.9*(1-.4*ic),up=UP*.9*(1+.08*ic);C.x=me.x;C.z=me.z;
  ex=me.x-f[0]*back;ez=me.z-f[1]*back;ey=up+(me.y||0);lx=me.x+f[0]*AH;lz=me.z+f[1]*AH;ly=LY+(me.y||0)*.85}
 else{
  let fs,fz,rear;
  if(me){const loose=!pk.own&&!pk.gown,wb=pk.hot?.42:loose?.38:.25,mv=pk.own||me,k=1-Math.exp(-2.2*dt);
   C.ldx+=(clamp(mv.vx*.14,-9,9)-C.ldx)*k;C.ldz+=(clamp(mv.vz*.14,-9,9)-C.ldz)*k;
   fs=(me.x+(pk.x-me.x)*wb*.8+C.ldx)*d;fz=me.z+(pk.z-me.z)*wb+C.ldz;rear=Math.min(fs,me.x*d+6,pk.x*d+10)}
  else{fs=pk.x*d;fz=pk.z;rear=fs}
  /* the aim never jumps: a long pass or a turnover glides over */
  if(C.init){const dx=fs-C.fs,dz=fz-C.z,l=hyp(dx,dz),mx=170*dt;if(l>mx){fs=C.fs+dx/l*mx;fz=C.z+dz/l*mx}const dr=rear-C.rear,mr=210*dt;rear=C.rear+clamp(dr,-mr,mr)}
  C.fs=fs;C.z=fz;C.x=fs*d;C.rear=rear;
  const back=BK,up=UP,rush=me&&pk.own===me&&me.in&&me.in.turbo&&fs>30?1:0;C.drv+=(rush-C.drv)*(1-Math.exp(-3*dt));
  const es=Math.max(rear-back,-RX-22);
  ex=es*d;ez=fz*.62;ey=up+clamp((GX-fs)*.035,0,9)+(es-(rear-back))*.45;
  lx=(Math.max(fs,rear)+AH)*d;lz=fz*.5;ly=LY;
  {/* v0.81 the faster you go the more of the rink you see, and it lets go of you slowly */const k=me?ss(66,98,hyp(me.vx,me.vz)):0;C.spk=(C.spk||0)+(k-(C.spk||0))*(1-Math.exp(-(k>(C.spk||0)?3.2:1.8)*dt))}
  fov+=.075*C.spk;fov-=(G.slow>0?.12:0)+C.drv*.03}
 if(!C.init){C.init=1;C.ex=ex;C.ey=ey;C.ez=ez;C.lx=lx;C.ly=ly;C.lz=lz;C.fov=fov}
 C.ex+=(ex-C.ex)*ke;C.ey+=(ey-C.ey)*ke;C.ez+=(ez-C.ez)*ke;C.lx+=(lx-C.lx)*kl;C.ly+=(ly-C.ly)*kl;C.lz+=(lz-C.lz)*kl;C.fov+=(fov-C.fov)*(1-Math.exp(-9*dt));
 /* a goal: push in on whoever scored it, from where the camera already is */
 const ovq=G.phase==='over'&&!G.net&&G.over&&G.scorer&&G.scorer.team===G.over.win&&G.scorer.box<=0&&!couchOn(),q=ovq?G.scorer:G.phase==='goal'&&!G.so?G.hl:null,ht=q?ovq?clamp(G.pt/.5,0,1):clamp(Math.min(G.pt/.45,(2.9-G.pt)/.5),0,1):0;C.hz+=(ht-C.hz)*(1-Math.exp(-7*dt));C.hq=q||C.hq}
/* v0.68 the faceoff starts from straight up over the dot and comes down to the game camera as the puck drops */
function foCam(e,l,fov){const G=GM;let k=0;if(G&&G.phase==='faceoff'&&!G.so&&!G.dr&&!G.fight&&G.cfg.mode!=='hub')k=1-ss(.5,1.45,G.pt);
 if(k>0){const pk=G.puck,t=[pk.x+(e[0]-l[0])*.07,170,pk.z+(e[2]-l[2])*.07],lt=[pk.x,0,pk.z],u=k*k*(3-2*k);e=[e[0]+(t[0]-e[0])*u,e[1]+(t[1]-e[1])*u,e[2]+(t[2]-e[2])*u];l=[l[0]+(lt[0]-l[0])*u,l[1]+(lt[1]-l[1])*u,l[2]+(lt[2]-l[2])*u]}
 setCam(e,l,fov)}
function matchCam(){const G=GM,C=G.cam,m=camMode(),d=myDir();if(G.fight){fightCam();return}if(G.phase==='replay'){if(!C.rp)rpCam(0);foCam([C.ex,C.ey,C.ez],[C.lx,C.ly,C.lz],C.fov);return}const sh=G.shake>0&&S.set.shake?rnd(-1,1)*G.shake*(m===1?2.2:4):0;
 if(m===2){const cx=clamp(C.x,-RX+40,RX-40),z=C.z*.55;const back=portrait?150:128,up=portrait?150:104;foCam([cx-d*back+sh,up,z],[cx+d*30,0,z*.9],portrait?.86:.72)}
 else if(m===0&&G.cfg.duo)duoCam(sh);
 else if(m===0){const cx=clamp(C.x,-RX+70,RX-70),wide=RN.asp<1.5?1.28:1;foCam([cx+sh,128*wide,d*176*wide],[cx,0,d*12],.62)}
 else{if(!C.init)camStep(0);let e=[C.ex+sh,C.ey+sh*.6,C.ez],l=[C.lx,C.ly,C.lz],fov=C.fov;const hz=C.hz*C.hz*(3-2*C.hz),q=C.hq;
  if(hz>.002&&q){const dx=e[0]-q.x,dz=e[2]-q.z,n=hyp(dx,dz)||1,r=portrait?78:72,t=[q.x+dx/n*r,42,q.z+dz/n*r];for(let i=0;i<3;i++)e[i]+=(t[i]-e[i])*hz;l=[l[0]+(q.x-l[0])*hz,l[1]+(12-l[1])*hz,l[2]+(q.z-l[2])*hz];fov-=hz*.16}
  /* v0.56 goal camera: a top-shelf goal or the winner gets a slow push-in on the puck in the twine, then it snaps back for the celly */
  {const gc=G.gcam;if(gc&&G.phase==='goal'&&G.pt<1){const k=ss(0,.12,G.pt)*(1-ss(.7,.95,G.pt)),sg=sgn(gc.x)||1,r=50-22*ss(0,.7,G.pt),zs=gc.z>=0?1:-1,t=[gc.x-sg*r*.62,9+gc.y*.5,gc.z+zs*r*.8],lt=[gc.x,Math.max(2,gc.y*.8),gc.z];for(let i=0;i<3;i++){e[i]+=(t[i]-e[i])*k;l[i]+=(lt[i]-l[i])*k}fov-=.1*k}}
  foCam(e,l,fov)}}
/* the moment the puck comes off the blade: ice chips, and a hard one gets a crack of light */
const RELF=[];
function relFx(){const pk=GM.puck;if(pk.rel===relFx.r)return;relFx.r=pk.rel;if(!pk.rel||ADT<=0)return;const sp=hyp(pk.vx,pk.vz),hard=pk.relK==='shot'&&sp>225,n=pk.relK==='shot'?(hard?10:5):2,l=sp||1;
 for(let i=0;i<n&&SPRAY.length<160;i++)SPRAY.push({x:pk.x,y:.6,z:pk.z,vx:pk.vx/l*rnd(8,26)+rnd(-12,12),vy:rnd(8,hard?30:18),vz:pk.vz/l*rnd(8,26)+rnd(-12,12),t:0,d:rnd(.2,.42),s:.65});
 if(hard)RELF.push({x:pk.x,y:pk.y+1.5,z:pk.z,t:0})}
/* v0.64 in the air the puck wobbles: a saucer pass flutters, a shot tumbles a little */
function puckWob(pk){if(pk.ed>.02){const t=pk.ed*1.3,a=pk.wa||0;mT(0,Math.sin(t)*1.75,0);mRY(a);mRX(t);mRY(-a);return}
 if(pk.y>.6&&!pk.own&&!pk.gown){const w=pk.sauce?.3:.16;mRX(Math.sin(GM.t*31)*w);mRZ(Math.cos(GM.t*27)*w)}}
function drawPuck(){const pk=GM.puck;if(pk.own&&pk.ed>0){/* it lies down on the blade, not in mid air */pk.ed=Math.max(0,pk.ed-ADT*3.2);pk.wa=(pk.wa||0)+ADT*36}mvTrail();
 /* v0.55 the drop cue: a ring on the dot closes to the puck's size the moment it lands. Pull back then */
 if(GM.phase==='faceoff'&&!GM.so&&!GM.half&&!GM.dr&&MESH.ring){const k=clamp((GM.pt-.5)/1,0,1),r=lerp(14,2.2,k*k);mPush();mT(GM.fox||0,.35,GM.foz||0);mS(r,1,r);drawT(MESH.ring,{c:k>.97?[1,1,1]:[1,.85,.3],a:.35+.5*k,unlit:true});mPop()}relFx();for(let i=RELF.length-1;i>=0;i--){const f=RELF[i];f.t+=ADT;if(f.t>.14){RELF.splice(i,1);continue}const k=1-f.t/.14;sprite(f.x,f.y,f.z,9+10*(1-k),[1,.95,.8],.8*k,true)}if(myPuckGlow())sprite(pk.x,pk.y+.8,pk.z,7,[1,.9,.5],.5,true);mPush();mT(pk.x,pk.y+.2,pk.z);puckWob(pk);mS(1.3,1.2,1.3);draw(myPuck());
 /* and its silhouette through bodies, so a dangle in front of you is never lost behind your own head */
 if(!RN.mir){XRAY={c:[1,.86,.3],a:.85,unlit:true,behind:1};mS(1.15,1.4,1.15);draw(RK.puck);XRAY=null}mPop();shadow(pk.x,pk.z,2.4,.34);
 if(!pk.own&&!pk.gown){const r=4.2+.7*Math.sin(time*9);mPush();mT(pk.x,.31,pk.z);mS(r,1,r);draw(MESH.ring,{c:[1,.55,.1],unlit:true});mPop()}
 if(pk.sup||pk.trail.length>1){const T=pk.trail,c=pk.sup?[1,.6,.15]:[1,1,1];for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i],k=i/T.length;ribbon([a[0],a[1]+1.4*k,a[2]],[a[0],a[1]-1,a[2]],[b[0],b[1]-1,b[2]],[b[0],b[1]+1.4*k,b[2]],shade(c,k*.2),shade(c,k*.2),shade(c,k*.7),shade(c,k*.7))}
  if(pk.sup)sprite(pk.x,pk.y+2,pk.z,16,[1,.7,.2],.9,true)}}
const TEAMC=[[.25,.8,.7],[.95,.62,.2]];
/* v0.68 who is who, at a glance. Your side is blue, theirs is red, whatever anybody is wearing; you are gold. Each skater stands on a filled
   pad of that colour with a thick bright rim (two rings), and whoever has the puck gets a white ring pulsing round the outside */
const MATEC=[.2,.62,1],FOEC=[1,.24,.2],YOUC=[1,.85,.3];
function sideCol3(p){const G=GM,y=G.P[G.you];if(p.i===G.you)return YOUC;if(couchOn()&&p.lp)return hex(COUCHC[p.lp]||'#ffffff');if(G.cfg.mode==='hub')return TEAMC[p.team];return p.team===(y?y.team:0)?MATEC:FOEC}
function sideRing(p,you){const c=sideCol3(p),r=you?7:6.2,has=GM.puck.own===p;
 mPush();mT(p.x,.28,p.z);mS(r,1,r);drawT(MESH.disc,{c,a:.3,unlit:true});mPop();
 for(const k of[1,.9]){mPush();mT(p.x,.3,p.z);mS(r*k,1,r*k);draw(MESH.ring,{c,unlit:true});mPop()}
 if(has&&GM.phase==='live'){const q=r+2.2+.7*Math.sin(time*8);for(const k of[1,.93]){mPush();mT(p.x,.32,p.z);mS(q*k,1,q*k);draw(MESH.ring,{c:[1,1,1],unlit:true});mPop()}}}
/* the ice: a smear of each skater on the sheet (it reads as a wet shine), and snow off the blades on a hard stop or cut */
const SPRAY=[],SPV={};
function sheen(x,z,c){const f=RN.fwd,l=hyp(f[0],f[2])||1;mPush();mT(x+f[0]/l*5,.29,z+f[2]/l*5);mRY(Math.atan2(f[0],f[2]));mS(3.4,1,8.5);drawT(MESH.disc,{c,a:.13,unlit:true});mPop()}
function iceFx(p,noSheen){if(!noSheen)sheen(p.x,p.z,TEAMC[p.team]);const v=SPV[p.id]||(SPV[p.id]={x:p.vx,z:p.vz,ph:0}),dt=ADT;
 if(dt>0){const ax=(p.vx-v.x)/dt,az=(p.vz-v.z)/dt,sp=hyp(v.x,v.z),a=hyp(ax,az),f=fwd(p);
  /* the hockey stop: a fan of snow thrown ahead off both blades, chips and powder */
  if(p.hst>0&&sp>8&&SPRAY.length<150){const l=sp||1,ux=v.x/l,uz=v.z/l,n=sp>40?4:2;
   for(let i=0;i<n;i++){const s=Math.random()<.5?-1:1,pw=Math.random()<.4;SPRAY.push({x:p.x+ux*3+uz*s*rnd(0,2.4),y:.6,z:p.z+uz*3-ux*s*rnd(0,2.4),vx:ux*sp*rnd(.45,.95)+uz*s*rnd(6,22),vy:rnd(pw?5:10,pw?12:26),vz:uz*sp*rnd(.45,.95)-ux*s*rnd(6,22),t:0,d:rnd(pw?.6:.3,pw?1.1:.6),s:pw?2.2:1}) }}
  else if(sp>26&&a>150&&(ax*v.x+az*v.z<0||a>260)&&p.st!=='down'&&SPRAY.length<90){const n=a>300?3:2;for(let i=0;i<n;i++)SPRAY.push({x:p.x+rnd(-2,2),y:.6,z:p.z+rnd(-2,2),vx:v.x*.35+rnd(-9,9),vy:rnd(9,20),vz:v.z*.35+rnd(-9,9),t:0,d:rnd(.3,.55)})}
  /* a hard carve kicks a little off the outside edge */
  else if(Math.abs(p.carve||0)>2.4&&sp>45&&SPRAY.length<90&&Math.random()<dt*14){const s=-sgn(p.carve);SPRAY.push({x:p.x+f[1]*s*2,y:.5,z:p.z-f[0]*s*2,vx:f[1]*s*rnd(10,20)+v.x*.3,vy:rnd(6,14),vz:-f[0]*s*rnd(10,20)+v.z*.3,t:0,d:rnd(.25,.45),s:.8})}
  mvSnow(p,v);iceCut(p,v,dt);v.x=p.vx;v.z=p.vz}}
/* v0.76 the plant: snow off the outside skate at the moment a move pushes off it */
const PLANT={deke:[[.24,-1]],toe:[[.3,1],[.8,1]],btl:[[.16,-1]],spin:[[.14,-1],[.7,1]]};
function mvSnow(p,v){const L=PLANT[p.st];if(!L||p.mvFree){v.mu=0;return}const u=mvU(p),a=v.mu||0;v.mu=u;if(u<a)return;const f=fwd(p);for(const[w,sd]of L)if(a<w&&u>=w){const s=sd*(p.dk||1),rx=f[1]*s,rz=-f[0]*s;
 for(let i=0;i<9&&SPRAY.length<150;i++){const pw=i%3===0;SPRAY.push({x:p.x+rx*3+rnd(-1.5,1.5),y:.6,z:p.z+rz*3+rnd(-1.5,1.5),vx:rx*rnd(14,40)+p.vx*.4,vy:rnd(pw?5:10,pw?11:24),vz:rz*rnd(14,40)+p.vz*.4,t:0,d:rnd(.3,pw?.95:.6),s:pw?1.9:1})}
 decalAdd(ICESNOW,p.x+rx*2.4-f[0]*2,p.z+rz*2.4-f[1]*2,p.x+rx*3.4+f[0]*2.6,p.z+rz*3.4+f[1]*2.6,.8,1.6,[.12,.13,.15],1)}}
/* v0.76 the puck is a disc. A hard bounce or a bad landing can stand it on its edge: it rolls, curls off line, wobbles faster and faster as it falls over, and only then lies down */
function edgeUp(pk,ch,k){if(pk.own||pk.gown||Math.random()>ch)return;pk.ed=Math.max(pk.ed||0,rnd(k,1));pk.edS=Math.random()<.5?-1:1}
function edgeStep(pk,dt){if(!(pk.ed>0))return;const sp=hyp(pk.vx,pk.vz);pk.ed=Math.max(0,pk.ed-dt*(sp>70?.5:1.1));pk.wa=(pk.wa||0)+dt*(7+34*Math.pow(1-pk.ed,2));
 if(pk.y<.2&&sp>12&&!pk.to){const a=pk.edS*pk.ed*.7*dt,c=Math.cos(a),s=Math.sin(a),x=pk.vx*c+pk.vz*s;pk.vz=pk.vz*c-pk.vx*s;pk.vx=x}}
/* the streak a puck leaves when the hands really go */
const MTR=[];
function mvTrail(){const pk=GM.puck,p=pk.own;if(!p||ADT<=0){if(!p)MTR.length=0;else mvTrDraw(p);return}const go=p.st!=='skate'?!!MSH[p.st]:Math.abs((p.co?p.co[1]:0)-(p.coL||0))/ADT>42;p.coL=p.co?p.co[1]:0;
 if(go)MTR.push([pk.x-p.x,pk.y+.5,pk.z-p.z]);else if(MTR.length)MTR.shift();if(MTR.length>9)MTR.shift();mvTrDraw(p)}
function mvTrDraw(p){for(let i=1;i<MTR.length;i++){const a=MTR[i-1],b=MTR[i],k=i/MTR.length,q=k*.42,q0=(i-1)/MTR.length*.42,c=[.75*q,.92*q,q],c0=[.75*q0,.92*q0,q0];ribbon([p.x+a[0],a[1]+1.1*k,p.z+a[2]],[p.x+a[0],a[1]-.3,p.z+a[2]],[p.x+b[0],b[1]-.3,p.z+b[2]],[p.x+b[0],b[1]+1.1*k,p.z+b[2]],c0,c0,c,c)}}
/* v0.81 air going by: thin streaks that stand still while you go past them. Only at full tilt, only for you */
const WIND=[];
function windFx(y){const dt=ADT;if(dt>0){const sp=hyp(y.vx,y.vz),k=GM.phase==='live'&&y.st!=='down'&&GM.cfg.mode!=='hub'?ss(76,102,sp):0;if(k>0&&WIND.length<16&&Math.random()<k*dt*34){const ux=y.vx/sp,uz=y.vz/sp,s=(Math.random()<.5?-1:1)*rnd(8,34),a=rnd(14,46);WIND.push({x:y.x+ux*a+uz*s,z:y.z+uz*a-ux*s,y:rnd(.6,Math.random()<.6?2.5:15),ux,uz,l:rnd(9,20)*(.6+.4*k),t:0,d:.42,k})}
  for(let i=WIND.length-1;i>=0;i--){WIND[i].t+=dt;if(WIND[i].t>WIND[i].d)WIND.splice(i,1)}}
 for(const q of WIND){const a=Math.sin(q.t/q.d*3.14)*.17*q.k,c=[a*.85,a*.95,a],o=[0,0,0],h=.16;ribbon([q.x-q.ux*q.l,q.y+h,q.z-q.uz*q.l],[q.x-q.ux*q.l,q.y-h,q.z-q.uz*q.l],[q.x,q.y-h,q.z],[q.x,q.y+h,q.z],o,o,c,c)}}
/* v0.81 the toe digs in at the end of a hard push: a flick of snow off that skate, more of it on a start or at full turbo */
function strideSnow(p,v,sp){const n=Math.floor((v.ph-1.35)/3.14159);if(n===v.sn)return;const first=v.sn===undefined;v.sn=n;if(first||p.st!=='skate'||p.hst>0||!p.in||sp<9)return;const m=hyp(p.in.mx,p.in.mz),st=sp<48&&m>.6,tb=p.in.turbo&&p.tbK>.3;if(m<.3||!st&&!tb||SPRAY.length>110)return;
 const s=(n%2?1:-1)*HND(p),f=fwd(p),x=p.x+f[1]*s*4-f[0]*3,z=p.z-f[0]*s*4-f[1]*3,N=st?6:3;for(let i=0;i<N;i++){const pw=i%3===0;SPRAY.push({x:x+rnd(-1,1),y:.5,z:z+rnd(-1,1),vx:f[1]*s*rnd(6,18)-f[0]*rnd(8,30),vy:rnd(pw?4:9,pw?9:19),vz:-f[0]*s*rnd(6,18)-f[1]*rnd(8,30),t:0,d:rnd(.25,pw?.8:.5),s:pw?1.7:.9})}
 if(isMe(p)&&GM.phase!=='over'){const now=time;if(now-(strideSnow.t||0)>.14){strideSnow.t=now;noise(.05,.018+.014*(st?1:.5),st?2600:3400,'bandpass')}}}
/* the cuts each blade leaves: a stride is a V of pushes out to the side, a glide is two straight lines, a carve digs
   in deeper, and a stop scrapes a wide white band of snow */
function iceCut(p,v,dt){const sp=hyp(p.vx,p.vz);if(p.box>0||p.st==='box'||p.goalie){v.L=v.R=null;return}
 const w=clamp(sp/72,0,1),stop=p.hst>0||(p.st==='down'&&sp>20),cv=Math.min(1,Math.abs(p.carve||0)/3),coast=!p.in||hyp(p.in.mx,p.in.mz)<.12;
 v.ph=ANIM.has(p.id)?ANIM.get(p.id).ph:(v.ph||0)+sp*dt/8.5;strideSnow(p,v,sp);const y=p.yaw,fx=Math.sin(y),fz=Math.cos(y),rx=fz,rz=-fx;
 for(const s of[-1,1]){const k=s<0?'L':'R',push=coast?0:Math.max(0,Math.sin(v.ph+(s>0?3.1416:0)));
  const lat=s*(stop?1.5:1.2+1.8*push*w),x=p.x+rx*lat,z=p.z+rz*lat,q=v[k];
  if(!q||sp<3){v[k]=[x,z];continue}
  const d=hyp(x-q[0],z-q[1]);if(d>30){v[k]=[x,z];continue}if(d<(stop?1.4:2.8))continue;
  if(stop){if(GM.phase==='live')GM.wear=Math.min(1,(GM.wear||0)+.0012);decalAdd(ICESNOW,q[0],q[1],x,z,1.5,1.9,[.09,.1,.115],clamp(sp/50,.4,1));decalAdd(ICECUT,q[0],q[1],x,z,.7,.7,[.6,.68,.82],.7)}
  else{const out=cv>.2&&s===-sgn(p.carve),st=clamp(.22+.5*push*w+(out?.55*cv:.15*cv)+(p.in&&p.in.turbo?.12:0),0,1);
   decalAdd(ICECUT,q[0],q[1],x,z,.55,.55+.5*st,/* v0.71 lighter: a sheet with a few minutes on it should look skated, not scribbled on */[.62,.7,.84],.28+.5*st);if(out&&cv>.7)decalAdd(ICESNOW,q[0],q[1],x,z,.5,1.1,[.12,.13,.15],cv)}
  v[k]=[x,z]}}
function drawSpray(){const dt=ADT;for(let i=SPRAY.length-1;i>=0;i--){const q=SPRAY[i];q.t+=dt;if(q.t>q.d){SPRAY.splice(i,1);continue}const dr=q.s>1?2.4:.6;q.vx*=1-dr*dt;q.vz*=1-dr*dt;q.vy-=(q.s>1?22:46)*dt;q.x+=q.vx*dt;q.y=Math.max(.4,q.y+q.vy*dt);q.z+=q.vz*dt;const k=1-q.t/q.d,sc=q.s||1;sprite(q.x,q.y,q.z,(2.2+2.4*(1-k))*sc,[1,1,1],(q.s>1?.42:.75)*k,false)}}
/* what a skater looks like this frame (shared by the skater and its reflection) */
/* v0.61 skate into the keeper at speed and you bounce off him: he rocks, you stumble */
function creaseBump(p,g,nx,nz){const G=GM;if(G.phase!=='live'||G.so||G.dr||p.st!=='skate'||G.t-(p.gbT||-9)<2)return;const cl=-(p.vx*nx+p.vz*nz);if(cl<70)return;p.gbT=G.t;
 const hb=p.hitBy,ht=p.hitT;stagger(p,g,30+cl*.3);p.hitBy=hb;p.hitT=ht;p.vx=nx*cl*.35;p.vz=nz*cl*.35;g.rx='bump';g.rxT=G.t;g.rxS=nz*-Math.sin(g.yaw)<0?-1:1;fxs('board');pop('OFF THE KEEPER',g.x,16,g.z,'#ffc080');G.shake=Math.max(G.shake,.12)}
function gkF(g){const pk=GM.puck;return{id:g.id,ch:g.ch,x:g.x,z:g.z,yaw:g.yaw,st:g.st,t:g.t,goalie:true,spd:0,gv:-Math.sin(g.yaw)*(g.vz||0),gd:hyp(pk.x-g.x,pk.z-g.z),sv:g.sv,sd:g.sd||1,miss:g.miss,hold:pk.gown===g,py:pk.y,look:Math.atan2(pk.x-g.x,pk.z-g.z),grx:g.rx,grxA:GM.t-(g.rxT===undefined?-9:g.rxT),grxS:g.rxS||1,vh:scrOn(g)?0:gkVH(g),scr:scrOn(g)?1:0,kit:0,gkm:gkKit(g)}}
/* v0.61 the puck's down by the goal line off to one side: seal that post (which side, 0 for no) */
function gkVH(g){const pk=GM.puck,d=-tdir(g.team),fr=(pk.x-g.x)*d*-1,lat=-Math.sin(g.yaw)*(pk.z-g.z);if(GM.phase!=='live'||pk.gown||g.st!=='skate')return 0;return fr<8&&Math.abs(pk.z)>GW-1&&hyp(pk.x-g.x,pk.z-g.z)<70&&pk.y<4?(lat<0?-1:1):0}
function skF(p){const pk=GM.puck,has=pk.own===p,G=GM;return{hs:p.hst>0?p.hsS:0,exA:G.t-(p.exT||-9),y:hopY(p),imA:G.t-(p.imT===undefined?-9:p.imT),imS:p.imS||0,imF:p.imF||0,imP:p.imP||0,ckA:p.ckT===undefined?9:G.t-p.ckT,pkdA:p.pkdT===undefined?9:G.t-p.pkdT,pkdS:p.pkdS||1,pkHit:p.pkHit?1:0,shA:p.lastShotT===undefined?9:G.t-p.lastShotT,bh:p.shBh?1:0,tuck:G.t-(p.tuck===undefined?-9:p.tuck)<.5?1:0,psA:p.psT===undefined?9:G.t-p.psT,psk:p.psK||'n',exK:p.exK,exD:p.exD||1,free:p.mvFree?1:0,has,qx:pk.x,qz:pk.z,look:has?undefined:Math.atan2(pk.x-p.x,pk.z-p.z),rcv:!pk.own&&(pk.to===p&&hyp(pk.x-p.x,pk.z-p.z)<70||!pk.gown&&pk.to!==p&&pk.y<3&&G.phase==='live'&&p.st==='skate'&&hyp(pk.x-p.x,pk.z-p.z)<20&&hyp(pk.vx,pk.vz)<150)?1:0,fo:G.phase==='faceoff'&&p.slot===0&&!G.so||G.tie&&G.tie.C.includes(p)?1:0,tie:G.tie&&G.tie.C.includes(p)?1:0,hug:p.st==='celeb'&&p.hug?1:0,coast:p.in&&hyp(p.in.mx,p.in.mz)<.12?1:0,burst:p.in&&hyp(p.in.mx,p.in.mz)>.6&&hyp(p.vx,p.vz)<46&&(p.st==='skate')?1:0,px:has?pk.x:undefined,pz:pk.z,py:pk.y,vx:p.vx,vz:p.vz,sk:p.lastSk,th:p.lastTh,kickA:GM.t-(p.kickT||-9),tipS:tipSet(p)?1:0,digA:p.digT===undefined?9:G.t-p.digT,lift:p.st==='poke'&&p.liftP?1:0,turbo:p.in&&p.in.turbo&&hyp(p.vx,p.vz)>40,id:p.id,ch:p.st==='fsp'&&p.spk==='weapon'?p.ch:skCh(p.ch,p.human==='local'&&!p.lp&&!GM.net?stickKey(p.stick):p.stick),x:p.x,z:p.z,yaw:p.yaw+spinYaw(p)+(p.st==='check'&&p.hip?1.25*ss(0,.08,p.t)*(1-ss(.22,.3,p.t)):0),st:!has&&pk.to===p&&p.in&&p.in.bHeld&&p.st==='skate'&&G.phase==='live'?'otw':p.lax>0&&p.st==='skate'?'laxhold':p.reach&&p.st==='skate'?'reach':p.st,t:p.t,dur:p.dur,chg:p.chg,dk:p.dk,celly:p.celly,fall:p.fall,prot:p.in&&p.in.protect?1:0,pinR:p.pinR||0,oh:p.ohK||0,rx:p.rx,rxA:GM.t-(p.rxT===undefined?-9:p.rxT),callA:GM.t-(p.callT===undefined?-9:p.callT),frA:GM.t-(p.frT===undefined?-9:p.frT),br:(p.brK||0)*(p.brS||1),tired:clamp(1-(p.stam===undefined?100:p.stam)/38,0,1),stopd:G.phase!=='live'?1:0,wall:wallK(p),hip:p.st==='check'&&p.hip?1:0,shv:p.st==='check'&&p.shv?1:0,pil:p.pil?1:0,pilY:p.pilY||0,pilA:p.pil?G.t-p.pilT:0,spd:hyp(p.vx,p.vz),big:p.fx.giant>0?1.35:1,fc:p.fc,hk:p.hk,spk:p.spk,bare:p.yard&&p.st==='down'?1:0,nowpn:p.yard&&p.st==='down'?1:FST[p.st]&&!(p.st==='fsp'&&p.spk==='weapon')||(GM.fight&&p.st==='down'&&(p.i===GM.fight.a||p.i===GM.fight.b))?1:0}}
function matchRefl(){const G=GM,F=G.fight,fd=F?myDir():0;SKALE=SKS;
 for(const p of G.P){if(p.box>0||F&&p.i!==F.a&&p.i!==F.b&&(p.z-G.P[F.a].z)*fd>-6)continue;drawSkater(skF(p),{noshadow:1})}
 for(const g of G.G)if(g)drawSkater(gkF(g),{scale:1.08,noshadow:1});
 const pk=GM.puck;if(pk.y<12){mPush();mT(pk.x,pk.y+.2,pk.z);puckWob(pk);mS(1.3,1.2,1.3);draw(myPuck());mPop()}SKALE=1}
/* v0.71 a body right in front of the lens (your own keeper, a man cutting behind you) goes see-through so you never lose the play. How solid to draw him */
function ghostOf(o){const G=GM;if(camMode()!==1||G.phase!=='live'&&G.phase!=='goal'||G.fight||G.cfg.mode==='hub')return 0;const f=G.phase==='goal'&&G.cam.hz>.3&&G.cam.hq?G.cam.hq:G.P[G.you];if(!f||f===o||f.box>0||G.puck.own===o)return 0;
 const e=RN.eye,D=q=>Math.hypot(q.x-e[0],9-e[1],q.z-e[2]),k=D(o)/D(f);const hi=o.st!==undefined&&G.G.includes(o)?.74:.62;/* keepers are the biggest thing on the ice and never the play down that end: they go sooner */if(k>hi)return 0;return lerp(.14,.85,clamp((k-hi+.22)/.22,0,1))}
function drawMatch(){const G=GM;matchCam();frameBegin();drawRink({cheer:G.cheer>0,refl:matchRefl,cuts:1});if(G.half)halfDraw();SKALE=SKS;
 if(G.phase==='goal'&&G.gEnd&&VEN.glass){const k=.5+.5*Math.sin(time*22);sprite(G.gEnd*(RX+1.5),19,0,26+30*k,[1,.2,.12],.5+.4*k,true)}
 const F=G.fight,fd=F?myDir():0;
 for(const p of G.P){const y=p.i===G.you;if(F&&p.i!==F.a&&p.i!==F.b&&p.box<=0&&(p.z-G.P[F.a].z)*fd>-6)continue;
  if(p.box>0){drawSkater({id:p.id,ch:p.st==='fsp'&&p.spk==='weapon'?p.ch:skCh(p.ch,p.human==='local'&&!p.lp&&!GM.net?stickKey(p.stick):p.stick),x:p.x,z:p.z,y:6,yaw:p.team?0:3.14,st:'box',t:p.t,spd:0});continue}
  sideRing(p,y);iceFx(p);trailFx(p,ADT);if(p===y&&!couchOn())windFx(y);
  const f=skF(p);
  const o={};if(p.fx.frozen>0)o.c=[.6,.85,1.2];else if(p.fire)o.add=[.22+.1*Math.sin(time*20),.07,0];else if(p.fx.turbo>0)o.add=[0,.12,.04];
  SEETHRU=ghostOf(p);try{drawSkater(f,o)}finally{SEETHRU=0}if(p.fire)sprite(p.x,16,p.z,13+2*Math.sin(time*17),[1,.5,.1],.6,true);if(p.juice>=100)sprite(p.x,2,p.z,15,[1,.85,.3],.35+.2*Math.sin(time*8),true)}
 for(const g of G.G)if(g){sheen(g.x,g.z,[.9,.9,1]);SEETHRU=ghostOf(g);try{drawSkater(gkF(g),{scale:1.08})}finally{SEETHRU=0}}
 if(G.fl)floodDraw();
 /* v0.41 the spare, over the boards by his gate, watching */
 if(G.bench)for(const B of G.bench)if(B){const bs=benchSpot(B.team);drawSkater({id:'bench'+B.team,ch:skCh(B.ch,B.stick),x:bs[0]+tdir(B.team)*6,z:RZ+7,y:benchMood(B.team)==='celeb'?Math.abs(Math.sin(time*7))*3:0,yaw:Math.atan2(G.puck.x-bs[0],G.puck.z-RZ),st:benchMood(B.team)||'stand',celly:0,t:time,spd:0})}
 for(const w of G.pw){mPush();mT(w.x,3+Math.sin(w.t*4)*1.2,w.z);mRY(w.t*2.4);draw(RK.crate,{c:hex(PWR[w.k][1]),add:.12});mPop();sprite(w.x,5,w.z,16,hex(PWR[w.k][1]),.4,true);shadow(w.x,w.z,4,.3)}
 if(G.dr)drillDraw();if(F)drawFightFx();drawSpray();rinkFx();coastFlags(0);drawGfx();drawYard();drawPuck();SKALE=1;frameEnd()}
