/* ---------- auto teammates: a fight brain that plays a hero's turn ----------
   OPTIONS > AUTO TEAMMATES: OFF, MY TEAMMATES (everyone but the one each player leads) or EVERYONE (watch it play).
   In a fight the moves wheel has AUTO THIS TURN. On an auto turn, B takes the turn back.
   The brain scores every move it can use against every target it can reach this turn: damage (with blooms, marks,
   wet and backstabs, through the game's own calcDmg), kills, healing who is hurt, getting people up, statuses,
   SHOW THEM THE LIGHT on the worn down, and what it costs in light and items. It walks into range, replants when that
   turns a hit into a bloom, acts, and goes again while it has an action or bonus left. */
if(OPT.auto==null)OPT.auto=0;if(OPT.smart==null)OPT.smart=0;
{const i=OPTROWS.findIndex(r=>r.k==='autoEnd');OPTROWS.splice(i+1,0,{k:'auto',n:'AUTO TEAMMATES',v:['OFF','MY TEAMMATES','EVERYONE (WATCH)'],d:'The game plays your fights for you. B takes a turn back.'});OPTROWS.splice(OPTROWS.findIndex(r=>r.k==='diff')+1,0,{k:'smart',n:'SMART SLOP',v:['OFF','ON'],d:'The slop plays its fights properly. Harder. Bosses are unchanged.'})}
const AUTO={brain:null,log:null};
{
 const led=()=>{const L=[];if(SEATS.length>1&&typeof coopN==='function'&&coopN()>1){for(let s=0;s<coopN();s++){const b=seatBody(s);if(b)L.push(b)}}else if(PA[LEAD])L.push(PA[LEAD]);return L};
 const isAuto=u=>{if(!u||!u.hero||u.manual)return false;if(u.autoOnce||OPT.auto===2)return true;return OPT.auto===1&&!led().includes(u)};
 window.isAutoHero=isAuto;
 const BAD=['burn','stun','sleep','blind','root','wet','mark','taunt','charm'];
 /* how good is it to do m, with this result, to these targets */
 const value=(u,m,out,tg)=>{const side=sideOf(u),e=eff(m,out);let v=0;
  for(const t of tg){const friend=t.team===side&&!(m.ff&&t!==u&&m.who==='enemy');
   if(!friend){if(t.foe&&t.foe.id==='valve'&&!(valvesUp&&valvesUp()))continue;
    const d=calcDmg(u,t,e,out)*(e.hits||1),kill=d>=t.hp;v+=Math.min(d,t.hp)*(t.foe&&t.foe.boss?1.15:1)+(kill?18:0);
    if(e.st&&!kill)v+=t.st[e.st[0]]?1:6;if((e.push||e.pull)&&!kill)v+=1.5;
    if(m.sp==='light'){const thr=out==='bloom'?.5:1/3,left=t.hp-d;if(t.foe&&!t.foe.boss&&(t.hp<=t.mhp*thr||left>0&&left<=t.mhp*thr))v+=40}
    if(e.sp&&!['light','dash','ratio','behind'].includes(e.sp))v+=4}
   else{const hurtBy=m.who==='enemy'&&t!==u?calcDmg(u,t,e,out):0;if(hurtBy){v-=hurtBy*1.6;continue}
    if(e.heal){if(t.downed)v+=50;else{const miss=t.mhp-t.hp;v+=Math.min(e.heal,miss)*(t.hp<t.mhp*.45?1.8:1.1)}}
    if(e.sp==='cleanse'||e.sp==='cleanse1'||e.sp==='unburn'){let n=0;for(const k of BAD)if(t.st[k])n++;v+=n*5}
    if(e.st&&m.who==='ally')v+=t.st[e.st[0]]?1:5;
    if(e.sp==='advice'&&t!==u)v+=t.downed?0:7;if(e.sp==='extra'&&t!==u)v+=9}}
  if(m.self){const k=m.self[0],foes=CB.units.filter(t=>alive(t)&&t.team!==side),near=foes.length?Math.min(...foes.map(t=>dist(t,u))):999;
   if(u.st[k])v+=0;else if(k==='guard')v+=u.hp<u.mhp*.5&&near<90?14:2;else if(k==='haste')v+=near>u.mvLeft+40?11:7;else v+=4}
  if(m.sh==='self'&&!m.self&&e.heal)v+=Math.min(e.heal,u.mhp-u.hp)*(u.hp<u.mhp*.45?1.8:1);
  if(v<=0)return v;
  if(out==='bloom'&&!m.sup&&!m.item)v+=3;if(out==='flop')v-=2;
  v-=(m.l||0)*3;if(m.item)v=Math.min(v,0)+(v>0?v-12:0);if(m.sup&&v<20)v-=6;return v};
 /* where it could stand and aim for each target */
 const cands=(u,m)=>{const side=sideOf(u),pool=CB.units.filter(x=>!x.gone&&!x.dead),C=[],here={x:u.x,z:u.z};
  const okT=t=>{if(t.downed&&!(m.heal||m.sp==='revive'))return false;if(m.who==='ally')return t.team===side;if(m.who==='any')return t!==u;return t.team!==side};
  const free=(x,z)=>!isBlocked(x,z,u.r)&&!CB.units.some(a=>a!==u&&!a.gone&&!a.dead&&Math.hypot(a.x-x,a.z-z)<a.r+u.r-1);
  /* the nearest open spot within reach of t: straight in if that is clear, otherwise round the side */
  const from=(t,need)=>{const d=dist(u,t);if(d<=need)return here;const k=(d-need+1)/d,s={x:u.x+(t.x-u.x)*k,z:u.z+(t.z-u.z)*k};if(free(s.x,s.z))return s;
   let b=null,bd=1e9;const a0=Math.atan2(u.x-t.x,u.z-t.z);for(const rr of[need-2,need*.7])for(let i=1;i<16;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.39,x=t.x+Math.sin(a)*rr,z=t.z+Math.cos(a)*rr;if(!free(x,z))continue;const dd=Math.hypot(x-u.x,z-u.z);if(dd<bd){bd=dd;b={x,z}}}
   return b||s};
  if(m.sh==='self'||m.sh==='allies'){C.push({dest:here,aim:{x:u.x,z:u.z,dir:u.face,unit:u}});return C}
  for(const t of pool){if(!okT(t))continue;
   if(m.sh==='one'){const need=(m.rng||0)+t.r+u.r;C.push({dest:t===u?here:from(t,need),aim:{x:t.x,z:t.z,dir:t===u?u.face:angTo(u,t),unit:t}})}
   else if(m.sh==='circle'&&m.rng){C.push({dest:from(t,m.rng),aim:{x:t.x,z:t.z,dir:angTo(u,t),unit:null}})}
   else if(m.sh==='circle'){C.push({dest:t===u?here:from(t,Math.max(t.r+u.r+3,m.rad*.55)),aim:null})}
   else{for(const f of[1,.62]){const dst=from(t,m.len*f);C.push({dest:dst,aim:{dir:Math.atan2(t.x-dst.x,t.z-dst.z),x:t.x,z:t.z,unit:null}})}}}
  return C};
 /* the best thing to do now */
 const think=u=>{const ox=u.x,oz=u.z,row=u.row;let best=null;
  const rows=[{rp:false,row}];if(!u.replanted&&row&&row.length>1&&!u.st.advice)rows.push({rp:true,row:row.slice(1).concat(row[0])});
  try{for(const m of acts(u)){if(usable(u,m))continue;
   for(const c of cands(u,m)){const mv=Math.hypot(c.dest.x-ox,c.dest.z-oz);if(mv>u.mvLeft+.5)continue;if(mv>1&&isBlocked(c.dest.x,c.dest.z,u.r))continue;
    u.x=c.dest.x;u.z=c.dest.z;const aim=c.aim||{x:u.x,z:u.z,dir:u.face,unit:null};
    for(const R of rows){u.row=R.row;const out=outcome(u,m),tg=getTargets(u,m,aim);u.row=row;if(!tg.length)continue;
     const v=value(u,m,out,tg)-mv*.012-(R.rp?.4:0);if(AUTO.log){const k=u.name+' '+m.n;AUTO.log[k]=Math.max(AUTO.log[k]??-999,v)}if(v>.5&&(!best||v>best.v))best={v,m,dest:c.dest,aim:c.aim,rp:R.rp}}}
    u.x=ox;u.z=oz}}finally{u.x=ox;u.z=oz;u.row=row}
  return best};
 AUTO.brain=think;AUTO.cands=cands;AUTO.value=value;
 const walk=(u,x,z,dt)=>{const C=CB,dd=Math.hypot(x-u.x,z-u.z);if(dd<1.5||u.mvLeft<.5)return false;const sp=Math.min(110*dt,u.mvLeft,dd),ox=u.x,oz=u.z;
  u.x+=(x-u.x)/dd*sp;u.z+=(z-u.z)/dd*sp;pushOut(u,u.r);
  for(const a of C.units){if(a===u||a.gone||a.dead)continue;const d=dist(a,u),mn=a.r+u.r;if(d<mn&&d>.01){u.x=a.x+(u.x-a.x)/d*mn;u.z=a.z+(u.z-a.z)/d*mn}}
  const moved=Math.hypot(u.x-ox,u.z-oz);u.mvLeft-=Math.max(moved,sp*.5);turnTo(u,Math.atan2(x-ox,z-oz),dt*12);u.moving=true;return moved>sp*.15};
 const autoTurn=(u,dt)=>{const C=CB,inp=seatIn(seatFor(u.slot));
  if(inp.startp){openPause();return}
  if(inp.bp){u.manual=1;u.autoOnce=0;u.aplan=null;toast('YOU HAVE THIS TURN',1.4);SFX.ok();return}
  if(C.phase==='aim'){C.phase='move';C.aim=null}
  if((u.athink=(u.athink==null?.35:u.athink)-dt)>0)return;
  if(!u.aplan){const p=think(u);
   if(p){u.aplan=Object.assign(p,{t:0});if(p.rp){u.replanted=true;u.row.push(u.row.shift());floatText(u,'REPLANT','#b0f090',1);SFX.sel()}}
   else{const foes=C.units.filter(t=>alive(t)&&t.team!==sideOf(u)).sort((a,b)=>dist(a,u)-dist(b,u)),f=foes[0];
    const rg=Math.max(20,...acts(u).filter(m=>m.dmg&&!m.item).map(m=>m.rng||(m.len||0)*.6||16));
    if(!u.adv&&(u.act>0||!u.did)&&f&&u.mvLeft>4&&dist(u,f)>f.r+u.r+rg){const d=dist(u,f),k=Math.min(u.mvLeft,d-f.r-u.r-rg+2)/d;u.aplan={adv:1,t:0,dest:{x:u.x+(f.x-u.x)*k,z:u.z+(f.z-u.z)*k}}}
    else{u.athink=null;endTurn(u);return}}}
  const P=u.aplan;P.t+=dt;
  if(P.t<3.2&&walk(u,P.dest.x,P.dest.z,dt))return;
  if(Math.hypot(P.dest.x-u.x,P.dest.z-u.z)>=1.5&&P.t<3.2&&u.mvLeft>=.5)return;
  u.aplan=null;u.athink=.3;
  if(P.adv){u.adv=1;return}
  if(usable(u,P.m)){if(++u.fails>2)endTurn(u);return}
  let aim=P.aim;if(!aim)aim={x:u.x,z:u.z,dir:u.face,unit:null};else if(aim.unit&&aim.unit!==u)aim=Object.assign({},aim,{x:aim.unit.x,z:aim.unit.z,dir:angTo(u,aim.unit)});
  else if(P.m.sh==='line'||P.m.sh==='cone')aim=Object.assign({},aim,{dir:Math.atan2(aim.x-u.x,aim.z-u.z)});
  if(!getTargets(u,P.m,aim).length){if(++u.fails>2)endTurn(u);return}
  u.did=1;C.sel=Math.max(0,acts(u).indexOf(P.m));exec(u,P.m,aim)};
 const hu=heroUpdate;heroUpdate=function(u,dt){if(isAuto(u)&&!WHEEL)return autoTurn(u,dt);return hu(u,dt)};
 /* SMART SLOP: the same brain plays the slop (bosses keep their own scripts, taunted things still go for the taunter) */
 const smartFoe=u=>OPT.smart&&u&&!u.hero&&u.foe&&!u.foe.boss&&u.foe.ai!=='none'&&!(u.st.taunt&&u.taunter&&alive(u.taunter));
 const foeTurn=(u,dt)=>{const C=CB;if((u.think-=dt)>0)return;
  if(!u.splan){const p=think(u);
   if(p)u.splan=Object.assign(p,{t:0});
   else{const f=C.units.filter(t=>alive(t)&&t.team!==sideOf(u)).sort((a,b)=>dist(a,u)-dist(b,u))[0],rg=Math.max(16,...u.moves.map(id=>M[id]).filter(m=>m&&m.dmg).map(m=>m.rng||(m.len||0)*.6||16));
    if(!u.adv&&f&&u.mvLeft>4&&dist(u,f)>f.r+u.r+rg){const d=dist(u,f),k=Math.min(u.mvLeft,d-f.r-u.r-rg+2)/d;u.splan={adv:1,t:0,dest:{x:u.x+(f.x-u.x)*k,z:u.z+(f.z-u.z)*k}}}
    else{u.adv=0;if(!C.q.length){seq(.4);seq(0,()=>endTurn(u))}C.phase='wait';return}}}
  const P=u.splan;P.t+=dt;
  if(P.t<3.2&&walk(u,P.dest.x,P.dest.z,dt))return;
  if(Math.hypot(P.dest.x-u.x,P.dest.z-u.z)>=1.5&&P.t<3.2&&u.mvLeft>=.5)return;
  u.splan=null;u.think=.25;
  if(P.adv){u.adv=1;return}
  let aim=P.aim;if(!aim)aim={x:u.x,z:u.z,dir:u.face,unit:null};else if(aim.unit&&aim.unit!==u)aim=Object.assign({},aim,{x:aim.unit.x,z:aim.unit.z,dir:angTo(u,aim.unit)});
  else if(P.m.sh==='line'||P.m.sh==='cone')aim=Object.assign({},aim,{dir:Math.atan2(aim.x-u.x,aim.z-u.z)});
  if(usable(u,P.m)||!getTargets(u,P.m,aim).length){if(++u.fails>2){C.phase='wait';seq(.2);seq(0,()=>endTurn(u))}return}
  exec(u,P.m,aim)};
 const au=aiUpdate;aiUpdate=function(u,dt){if(smartFoe(u))return foeTurn(u,dt);return au(u,dt)};
 const bt=beginTurn;beginTurn=function(u){if(u){u.aplan=null;u.splan=null;u.athink=null;u.adv=0;u.did=0;u.manual=0;u.autoOnce=0;u.fails=0}return bt(u)};
 const mw=moveWheel;moveWheel=function(u){const L=mw(u);L.push({n:'AUTO THIS TURN',ic:null,col:'#6a7a8a',dis:'',d:'The game plays the rest of this turn for you.',sub:'AUTO',go:()=>{u.autoOnce=1;u.manual=0;SFX.ok()}});return L};
 /* say plainly that it is the game playing */
 let AH=false;const hi=hints;hints=function(L,y,x){if(AH)L=[['b','AUTO  ·  TAKE OVER']];return hi.call(this,L,y,x)};
 const ch=combatHUD;combatHUD=function(time){const C=CB,u=C&&C.cur;AH=!!(u&&u.hero&&isAuto(u)&&!WHEEL&&C.phase!=='won'&&C.phase!=='lost');try{ch(time)}finally{AH=false}}}
