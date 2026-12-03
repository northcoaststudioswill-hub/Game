/* =====================================================================
   THE SEEP: fights. Turn order, ground to walk, one action, one bonus,
   aimed shapes, things left on the ground, and the ROW in place of dice.
   Because nothing is rolled, the number you see while aiming is the
   number that happens.
   ===================================================================== */
let CB=null;
function mkFoe(id,x,z,tier,o){const D=FOES[id],k=(1+.22*(tier||0))*[.8,1,1.3][OPT.diff];
 const u=mkActor(D.model,x,z,Object.assign({foe:D,name:id==='halluc'?HALLUC_NAMES[(Math.random()*HALLUC_NAMES.length)|0]:D.n,team:1,hp:Math.round(D.hp*k),mhp:Math.round(D.hp*k),mv:D.mv,moves:D.moves,st:{},
  pow:1+.16*(tier||0),spd:D.spd,r:D.r||6,sc:D.sc||1,tint:D.tint,h:D.model==='horsehouse'||D.model==='unrend'?44:D.model==='algo'?52:(22*(D.sc||1)),face:3.14,fl:{}},o||{}));pushOut(u,u.r);return u}
function startFight(enc){if(typeof enc==='string')enc=Object.assign({id:enc},FIGHTS[enc]);
 DLG=null;const snap=JSON.stringify(G.roster),units=[];
 PA.forEach((a,i)=>{const id=a.hero,s=heroStats(id),R0=G.roster[id];Object.assign(a,{team:0,slot:i,hp:Math.max(1,Math.min(R0.hp,s.mhp)),mhp:s.mhp,mv:s.mv,row:liveRow(id),light:R0.light,mlight:s.mlight,glow:0,moves:s.moves,st:{},pow:s.pow,spd:s.spd,downed:false,dead:false,h:a.model==='louie'?14:24});
  if(enc.at){a.x=enc.at[0]-i*14+14;a.z=enc.at[1]+(i%2)*12;pushOut(a,a.r)}units.push(a)});
 for(const f of enc.foes)units.push(mkFoe(f[0],f[1],f[2],enc.tier,f[3]));for(const f of enc.allies||[])units.push(mkFoe(f[0],f[1],f[2],0,{team:0}));
 for(const u of units)if(u.team===1){const n=units.filter(h=>h.team===0).sort((a,b)=>dist(a,u)-dist(b,u))[0];u.face=angTo(u,n)}else{const n=units.filter(h=>h.team===1).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(n)u.face=angTo(u,n)}
 const order=units.slice().sort((a,b)=>b.spd-a.spd||a.team-b.team);
 CB={enc,snap,units,order,ti:-1,round:1,surfs:[],q:[],phase:'start',sel:0,aim:null,call:null,cur:null,yT:0,won:null};
 MODE='combat';musKey=enc.music||'fight';NEAR=null;G.fought++;stat('fights');
 CB.call={s:enc.name||'THE SLOP SEEPS IN',sub:'SEE ONE. SEND ONE.',t:2,col:'#ffd94d'};seq(1.2);seq(0,nextTurn)}
function seq(dur,on){CB.q.push({t:0,dur,on})}
function alive(u){return!u.gone&&!u.dead&&!u.downed}
function sideOf(u){return u.st.charm?1-u.team:u.team}
function valvesUp(){return CB.units.some(v=>v.foe&&v.foe.id==='valve'&&alive(v))}

/* ----- turns ----- */
function fightOver(){const C=CB,E=C.enc;if(!C.units.some(u=>u.hero&&!u.downed)||(E.lose&&E.lose()))return'lost';
 if(!C.units.some(u=>u.team===1&&!u.dead&&!u.gone)){if(E.waves&&(C.wave||0)<E.waves.length){const w=E.waves[C.wave||0];C.wave=(C.wave||0)+1;for(const f of w){const q=mkFoe(f[0],f[1],f[2],E.tier,f[3]);C.units.push(q);C.order.push(q);burst(q.x,10,q.z,'#b048e0',14,50,5)}SFX.slop();C.call={s:E.waveSay?E.waveSay[C.wave-1]||'MORE RISE':'THE DEEP STIRS - MORE RISE',who:'',col:'#ff8ad0',t:2.2};return''}return'won'}return''}
function nextTurn(){const C=CB;const over=fightOver();if(over){endFight(over);return}
 for(let n=0;n<C.order.length+1;n++){C.ti++;if(C.ti>=C.order.length){C.ti=0;C.round++;if(C.enc.onRound)C.enc.onRound(C.round);for(let i=C.surfs.length-1;i>=0;i--)if(--C.surfs[i].turns<=0)C.surfs.splice(i,1)}
  const u=C.order[C.ti];if(u.gone||u.dead||u.downed)continue;if(u.foe&&u.foe.ai==='none')continue;beginTurn(u);return}
 endFight(fightOver()||'won')}
function beginTurn(u){const C=CB;C.cur=u;C.aim=null;C.yT=0;
 if(u.st.burn){hurt(u,4,null,'#f07830')}
 const sf=surfAt(u.x,u.z);
 if(sf){if(sf.k==='fire'){addSt(u,'burn',2);hurt(u,3,null,'#f07830')}else if(sf.k==='water')addSt(u,'wet',2);
  else if(sf.k==='slop'){if(u.hero){slopRow(u,1)}else{heal(u,5)}}else if(sf.k==='garden'&&u.team===0)heal(u,4)}
 if(!alive(u)){seq(.5);seq(0,nextTurn);return}
 if(u.st.stun||u.st.sleep){floatText(u,u.st.sleep?'ASLEEP':'STUNNED','#f0d020',2);seq(.7);seq(0,()=>endTurn(u));C.phase='wait';return}
 const hs=u.st.haste?1:0;u.mvLeft=u.st.root?0:u.mv*(hs?2:1);u.act=1+hs;u.bon=1;u.replanted=false;u.plan=null;u.think=.55;
 if(u.hero){C.phase='move';C.sel=0}else C.phase='ai';
 SFX.turn()}
function endTurn(u){for(const k in u.st){if(--u.st[k]<=0)delete u.st[k]}CB.phase='wait';CB.aim=null;seq(.2);seq(0,nextTurn)}
function surfAt(x,z){for(const s of CB.surfs)if(Math.hypot(x-s.x,z-s.z)<s.r)return s;return null}
function addSurf(x,z,rad,k){CB.surfs=CB.surfs.filter(s=>Math.hypot(s.x-x,s.z-z)>rad*.6);CB.surfs.push({x,z,r:rad,k,turns:3})}

/* ----- what can be done ----- */
function itemMove(id){const I=ITEMS[id],b={id:'item_'+id,n:I.n,item:id,k:'b',l:0,d:I.d,t:null};
 if(I.dmg)return Object.assign(b,{rng:85,sh:'circle',rad:I.rad,dmg:I.dmg,st:['burn',2],who:'enemy',surf:'fire'});
 if(I.extra||I.light)return Object.assign(b,{sh:'self',who:'ally',sp:I.extra?'extra':'soda'});
 return Object.assign(b,{rng:50,sh:'one',who:'ally',heal:I.heal||(I.revive?1:0),sp:I.revive?'revive':I.cleanse?'cleanse':null})}
function acts(u){const a=u.moves.map(id=>M[id]);if(u.hero)for(const id in G.bag)if(G.bag[id]>0)a.push(itemMove(id));return a}
function usable(u,m){if(!m)return'—';if(m.sup){if(u.glow<3)return'NEEDS 3 GLOW (BLOOM TO FILL)';if(u.act<1)return'NO ACTION LEFT'}else if(m.k==='a'){if(u.act<1)return'NO ACTION LEFT'}else if(u.bon<1)return'NO BONUS LEFT';
 if(m.l>u.light)return'NOT ENOUGH LIGHT';return''}
/* what the front sprout will do to this move */
function outcome(u,m){if(!u.hero||m.item)return'ok';if(u.st.advice)return'bloom';const f=u.row[0];if(f==='SLOP')return'flop';if(f===m.t||f==='LUCKY')return'bloom';return'ok'}
function eff(m,out){if(out==='bloom'&&m.bl)return Object.assign({},m,m.bl,{_bl:1});if(out==='flop')return Object.assign({},m,{st:null,push:0,pull:0,surf:null,sp:m.heal?m.sp:null,_fl:1});return m}
function calcDmg(u,t,e,out){let d=e.dmg||0;if(e.sp==='ratio')d+=4*CB.units.filter(a=>alive(a)&&a.team===sideOf(u)&&a!==u&&dist(a,t)<44).length;if(!d)return 0;
 d*=u.pow||1;if(out==='bloom'&&!(e._bl&&M[e.id]&&M[e.id].bl&&(M[e.id].bl.dmg||M[e.id].bl.hits)))d*=1.5;if(out==='flop')d*=.5;
 if(u.st.blind)d*=.5;if(t.st.guard)d*=.5;if(t.st.mark)d*=1.25;if(t.st.wet&&e.t==='ZIP')d*=1.5;if(t.st.wet&&e.t==='EMBER')d*=.75;
 if((e.rng||0)<=30&&e.sh==='one'&&backside(u,t))d*=1.25;
 if(t.foe&&t.foe.boss==='bottie'&&valvesUp())return 0;if(!u.hero&&u.team===1)d*=[.75,1,1.3][OPT.diff];return Math.max(1,Math.round(d))}
function backside(u,t){const fx=Math.sin(t.face),fz=Math.cos(t.face),dx=u.x-t.x,dz=u.z-t.z,d=Math.hypot(dx,dz)||1;return(fx*dx+fz*dz)/d<-.35}
function reach(u,t,m){return dist(u,t)-t.r-u.r<=(m.rng||0)+2}
function getTargets(u,m,aim){const side=sideOf(u),pool=CB.units.filter(x=>!x.gone&&!x.dead);
 const ok=t=>{if(t.downed&&!(m.heal||m.sp==='revive'))return false;if(t.foe&&t.foe.id==='valve'&&m.who==='ally')return false;
  if(m.who==='any')return t!==u;if(m.who==='ally')return t.team===side;return m.ff?t!==u:t.team!==side};
 if(m.sh==='self')return[u];if(m.sh==='allies')return pool.filter(ok);
 if(m.sh==='one'){if(aim.unit&&ok(aim.unit)&&reach(u,aim.unit,m))return[aim.unit];let b=null,bd=16;for(const t of pool){if(!ok(t)||!reach(u,t,m))continue;const d=Math.hypot(t.x-aim.x,t.z-aim.z)-t.r;if(d<bd){bd=d;b=t}}return b?[b]:[]}
 if(m.sh==='circle'){const cx=m.rng?aim.x:u.x,cz=m.rng?aim.z:u.z;return pool.filter(t=>ok(t)&&Math.hypot(t.x-cx,t.z-cz)<m.rad+t.r*.6)}
 const dx=Math.sin(aim.dir),dz=Math.cos(aim.dir);
 if(m.sh==='line')return pool.filter(t=>{if(!ok(t))return false;const px=t.x-u.x,pz=t.z-u.z,al=px*dx+pz*dz,pe=Math.abs(px*dz-pz*dx);return al>0&&al<m.len+t.r&&pe<m.wid/2+t.r});
 if(m.sh==='cone')return pool.filter(t=>{if(!ok(t))return false;const px=t.x-u.x,pz=t.z-u.z,d=Math.hypot(px,pz);if(d>m.len+t.r)return false;return d<u.r+t.r+4||(px*dx+pz*dz)/d>Math.cos(.56)});
 return[]}

/* ----- things that happen to units ----- */
function hurt(t,n,src,col){if(t.st.sleep)delete t.st.sleep;t.hp-=n;t.an.hurt=1;t.flash=1;floatText(t,'-'+n,col||'#ff6a6a',3);SFX.hit();burst(t.x,(t.h||22)*.5,t.z,col||'#ff6a6a',6,30,3);CAM.shake=Math.min(3,n*.15);if(t.hero)rumble(Math.min(1,.25+n*.04),140);
 if(t.hp<=0){t.hp=0;if(t.hero){t.downed=true;t.st={};floatText(t,'WILTED','#c8c0e0',3);stat('wilts');const al=CB.units.find(a=>a.foe&&a.foe.boss==='algo'&&alive(a));if(al){heal(al,18);floatText(al,'IT WATCHED THAT','#ff2e88',2)}}
  else{t.dead=true;burst(t.x,10,t.z,'#b048e0',16,60,5);SFX.slop();const tt=t;setTimeout(()=>{tt.gone=true},650)}}}
function heal(t,n){if(t.dead||t.gone)return;if(t.downed){t.downed=false;floatText(t,'BACK UP','#a8f080',2)}n=Math.min(n,t.mhp-t.hp);t.hp+=n;if(n>0)floatText(t,'+'+n,'#a8f080',3);burst(t.x,12,t.z,'#a8f080',6,24,3);SFX.heal()}
function addSt(t,k,n){if(!alive(t))return;if(t.foe&&t.foe.boss&&(k==='stun'||k==='charm'||k==='sleep')){floatText(t,'SHRUGS IT OFF','#c8c0e0',1);return}if(t.foe&&t.foe.id==='valve')return;
 if(k==='burn'&&t.st.wet){delete t.st.wet;floatText(t,'STEAM','#e8e4f5',1);return}if(k==='wet'&&t.st.burn)delete t.st.burn;
 t.st[k]=Math.max(t.st[k]||0,n);floatText(t,STATUS[k][0],STATUS[k][1],1)}
function slopRow(t,n){if(!t.hero||!alive(t))return;for(let i=0;i<n;i++)t.row.splice(Math.min(1,t.row.length),0,'SLOP');floatText(t,'+'+n+' SLOP IN THE ROW','#b048e0',1);SFX.slop()}
function cleanse(t,all){if(!t.row)return;let n=0;for(let i=t.row.length-1;i>=0;i--)if(t.row[i]==='SLOP'&&(all||!n)&&!(t.hero==='bottie'&&t.row.filter(s=>s==='SLOP').length<=1)){t.row.splice(i,1);n++}if(n)floatText(t,'ROW WASHED','#48a0f0',1)}
function shove(t,dx,dz,d){if(!alive(t)||(t.foe&&(t.foe.mv===0||t.foe.boss)))return;const step=4;for(let s=0;s<d;s+=step){const nx=t.x+dx*step,nz=t.z+dz*step;if(isBlocked(nx,nz,t.r)){hurt(t,3,null,'#dce2ea');return}
  const o=CB.units.find(a=>a!==t&&alive(a)&&Math.hypot(a.x-nx,a.z-nz)<a.r+t.r);if(o){hurt(t,4,null,'#dce2ea');hurt(o,4,null,'#dce2ea');return}t.x=nx;t.z=nz}}

/* ----- doing a move ----- */
function exec(u,m,aim){const C=CB,out=outcome(u,m),e=eff(m,out),col=m.t?TYPES[m.t][0]:'#f8f0d8';
 if(m.sup)u.glow=0;if(m.sup||m.k==='a')u.act--;else u.bon--;u.light-=m.l||0;if(m.item)G.bag[m.item]--;
 if(u.hero&&!m.item){if(u.st.advice)delete u.st.advice;const f=u.row.shift();if(f!=='SLOP')u.row.push(f);else if(u.hero==='bottie')u.row.push(f);
  if(out==='bloom'){if(!m.sup)u.glow=Math.min(3,u.glow+1);stat('blooms',1,u.slot)}if(out==='flop')stat('flops',1,u.slot)}
 const tg=getTargets(u,m,aim),cx=m.sh==='circle'&&!m.rng?u.x:aim.x,cz=m.sh==='circle'&&!m.rng?u.z:aim.z;
 if(m.sh==='line'||m.sh==='cone')u.face=aim.dir;else if(tg[0]&&tg[0]!==u)u.face=angTo(u,tg[0]);
 const melee=m.sh==='one'&&(m.rng||0)<=30;if(melee)u.an.act=1;else u.an.cast=1;
 C.call={s:m.n,sub:out==='bloom'?'BLOOM!':out==='flop'?'FLOP':'',t:1.6,col:out==='bloom'?'#ffc8e8':out==='flop'?'#b048e0':col,who:u.name};C.phase='anim';
 if(out==='bloom'){SFX.bloom();burst(u.x,20,u.z,'#f078c0',14,50,4)}else if(out==='flop')SFX.flop();else SFX.cast();
 seq(.3,()=>{const ex=u.x+Math.sin(aim.dir||0)*(m.len||0),ez=u.z+Math.cos(aim.dir||0)*(m.len||0);
  if(m.sh==='line'){beam(u.x,u.z,ex,ez,col,m.wid*.8,.45);SFX.zap()}
  else if(m.sh==='cone'){for(let i=0;i<16;i++){const a=aim.dir+R(-.5,.5),d=R(.3,1)*m.len;orb(u.x,12,u.z,u.x+Math.sin(a)*d,R(4,16),u.z+Math.cos(a)*d,col,.3,5)}}
  else if(m.sh==='circle'){if(m.rng)orb(u.x,16,u.z,cx,4,cz,col,.28,8,26);}
  else if(m.sh==='one'&&!melee&&tg[0])orb(u.x,14,u.z,tg[0].x,12,tg[0].z,col,.26,7,m.rng>80?18:4)});
 seq(.3,()=>{
  if(m.sh==='circle'){for(let i=0;i<14;i++){const a=i/14*6.28;burst(cx+Math.cos(a)*m.rad*.7,3,cz+Math.sin(a)*m.rad*.7,col,2,26,4)}if((e.dmg||0)>10)SFX.boom()}
  const side=sideOf(u);
  for(const t of tg){const friend=t.team===side&&!(m.ff&&t!==u&&m.who==='enemy');
   if(e.heal&&t.team===side){if(e.sp==='revive'||t.downed){if(t.downed){t.downed=false;t.hp=0;heal(t,e.sp==='revive'?Math.round(t.mhp/2):Math.round((e.heal||10)*(out==='flop'?.5:1)))}else if(e.heal>1)heal(t,Math.round(e.heal*(u.pow||1)*(out==='flop'?.5:1)))}
    else heal(t,Math.round(e.heal*(u.pow||1)*(out==='bloom'&&!(m.bl&&m.bl.heal)?1.5:out==='flop'?.5:1)))}
   const hostile=(m.who==='enemy'&&(t.team!==side||m.ff))||(m.who==='any'&&t.team!==side);
   if(hostile){if(e.sp==='light'&&t.foe&&!t.foe.nolight&&t.hp<=t.mhp*(out==='bloom'?.5:.34)){t.dead=true;t.shown=true;G.shown++;stat('shown');floatText(t,'REMEMBERS','#fff6b8',3);burst(t.x,12,t.z,'#ffd94d',22,50,5);SFX.bloom();const tt=t;setTimeout(()=>{tt.gone=true},650);continue}
    const n=calcDmg(u,t,e,out);if(t.foe&&t.foe.boss==='bottie'&&valvesUp()&&(e.dmg||0)>0)floatText(t,'FIREWALL','#40a0ff',2);
    for(let h=0;h<(e.hits||1)&&n>0&&!t.dead&&!t.downed;h++)hurt(t,n,u,col);
    if(e.st&&alive(t)){addSt(t,e.st[0],e.st[1]);if(e.st[0]==='taunt')t.taunter=u}
    if(e.sp==='slop1')slopRow(t,1);if(e.sp==='slop2')slopRow(t,2)}
   else if(e.st&&STATUS[e.st[0]][2]&&t.team===side)addSt(t,e.st[0],e.st[1]);
   const dx=t.x-u.x,dz=t.z-u.z,d=Math.hypot(dx,dz)||1;
   if(e.push&&hostile)shove(t,dx/d,dz/d,e.push);
   if(e.pull&&alive(t)&&(hostile||m.who==='any')){const want=Math.max(0,Math.min(e.pull,d-u.r-t.r-3));if(!(t.foe&&(t.foe.boss||t.foe.mv===0))){for(let s=0;s<want;s+=4){const nx=t.x-dx/d*4,nz=t.z-dz/d*4;if(isBlocked(nx,nz,t.r)||CB.units.some(a=>a!==t&&a!==u&&alive(a)&&Math.hypot(a.x-nx,a.z-nz)<a.r+t.r))break;t.x=nx;t.z=nz}}}
   if(e.sp==='cleanse')cleanse(t,1);if(e.sp==='cleanse1')cleanse(t,0);if(e.sp==='unburn')delete t.st.burn;
   if(e.sp==='clear'){for(const k in t.st)if(!STATUS[k][2])delete t.st[k]}
   if((e.sp==='advice'||e.sp==='extra+')&&t.team===side)addSt(t,'advice',3);
   if((e.sp==='extra'||e.sp==='extra+')&&t.team===side){t.act=(t.act||0)+1;floatText(t,'+1 ACTION','#fff8a0',1)}
   if(e.sp==='soda'){t.light=Math.min(t.mlight,t.light+2);floatText(t,'+2 LIGHT','#ffd94d',1)}
   if(e.sp==='behind'&&alive(t)){const bx=t.x-Math.sin(t.face)*(t.r+u.r+3),bz=t.z-Math.cos(t.face)*(t.r+u.r+3);if(!isBlocked(bx,bz,u.r)){burst(u.x,12,u.z,col,8);u.x=bx;u.z=bz;u.face=t.face}}}
  if(e.self)addSt(u,e.self[0],e.self[1]);if(m.cost)hurt(u,m.cost,null,'#f0c95a');
  if(e.sp==='seal'){CB.surfs=CB.surfs.filter(s=>Math.hypot(s.x-cx,s.z-cz)>m.rad+s.r*.5)}
  if(e.surf){if(m.sh==='line'){for(let d=18;d<m.len;d+=22)addSurf(u.x+Math.sin(aim.dir)*d,u.z+Math.cos(aim.dir)*d,13,e.surf)}else if(m.sh==='circle')addSurf(cx,cz,m.rad,e.surf);else if(tg[0])addSurf(tg[0].x,tg[0].z,14,e.surf)}
  if(m.sp==='dash'){let d=m.len;for(;d>0;d-=4){const nx=u.x+Math.sin(aim.dir)*d,nz=u.z+Math.cos(aim.dir)*d;if(!isBlocked(nx,nz,u.r)&&!CB.units.some(a=>a!==u&&alive(a)&&Math.hypot(a.x-nx,a.z-nz)<a.r+u.r)){u.x=nx;u.z=nz;break}}}
 });
 seq(.55,null);seq(0,()=>{const over=fightOver();if(over){endFight(over);return}
  if(u.hero&&alive(u)){if(u.act<1&&u.bon<1&&u.mvLeft<4)endTurn(u);else{C.phase='move';C.aim=null;C.sel=clamp(C.sel,0,acts(u).length-1)}}else if(!u.hero){if(u.act>0&&alive(u)&&!u.plan2){u.plan2=1;u.plan=null;u.think=.3;C.phase='ai'}else{u.plan2=0;endTurn(u)}}else endTurn(u)})}

/* ----- the slop's turn ----- */
function aiPlan(u){const side=sideOf(u),foes=CB.units.filter(t=>alive(t)&&t.team!==side&&t!==u&&!(t.foe&&t.foe.id==='valve'));if(!foes.length||!u.moves.length)return null;
 let tgt=null;if(u.st.taunt&&u.taunter&&alive(u.taunter))tgt=u.taunter;
 let m=M[u.moves[(Math.random()*u.moves.length)|0]];
 if(u.foe&&u.foe.boss){const s=bossScript(u,foes);if(s===null)return null;if(s){m=s.m||m;tgt=s.tgt||tgt}}
 if(!tgt){if(u.foe&&u.foe.ai==='ranged'){const inr=foes.filter(t=>dist(u,t)<u.mvLeft+(m.rng||m.len||40));tgt=(inr.length?inr:foes).sort((a,b)=>inr.length?a.hp-b.hp:dist(a,u)-dist(b,u))[0]}else tgt=foes.sort((a,b)=>dist(a,u)-dist(b,u))[0]}
 const need=m.sh==='one'?m.rng:m.sh==='circle'?(m.rng||m.rad*.7):m.len*.72;return{m,tgt,need,t:0}}
function summon(u,list,say){for(const id of list){const a=R(0,6.28),f=mkFoe(id,u.x+Math.cos(a)*40,u.z+Math.sin(a)*40,CB.enc.tier);f.face=u.face;CB.units.push(f);CB.order.push(f);burst(f.x,10,f.z,'#b048e0',14,50,5)}SFX.slop();if(say)floatText(u,say,'#ffd94d',2)}
/* bosses: returns {m,tgt} to pick the move, null to do nothing this turn, undefined for default */
const BOSSX={};
function bossScript(u,foes){const B=u.foe.boss,fl=u.fl,far=foes.slice().sort((a,b)=>dist(b,u)-dist(a,u))[0],weak=foes.slice().sort((a,b)=>a.hp-b.hp)[0],hf=u.hp/u.mhp;fl.n=(fl.n||0)+1;
 if(BOSSX[B])return BOSSX[B](u,foes,fl,{far,weak,hf});
 if(B==='horse'){if(hf<.5&&!fl.s){fl.s=1;summon(u,['hand','hand'],'OPEN HOUSE! VIEWERS WELCOME!');return null}return fl.n%2?{m:M.e_charge,tgt:far}:{m:M.e_kick}}
 if(B==='unrend'){if(hf<.55&&!fl.s){fl.s=1;summon(u,['halluc','halluc'],'[ MISSING ]');return null}return fl.n%3===0?{m:M.e_glitch}:{m:M.e_claw}}
 if(B==='bottie'){if(fl.n%3===0){summon(u,['robot','robot'],'SPAWNS GOT SPAWNS');return null}return{m:[M.e_bguns,M.e_bchain,M.e_bnuke][fl.n%3],tgt:fl.n%3===2?far:weak}}
 if(B==='bibi'){if(fl.n%3===1){u.st.guard=2;floatText(u,'IRON DOME (TEMPORARILY)','#98a0b0',2);for(const a of CB.units)if(a.team===1&&alive(a))a.st.guard=2}
  if(hf<.5&&!fl.s){fl.s=1;summon(u,['reply','reply','clanker'],'COALITION!');return null}return fl.n%2?{m:M.e_redline,tgt:far}:{m:M.e_nextq}}
 if(B==='hollow'){if(hf<.5&&!fl.s){fl.s=1;for(let i=0;i<5;i++){const a=i/5*6.28;addSurf(u.x+Math.cos(a)*46,u.z+Math.sin(a)*46,16,'slop')}floatText(u,'EVERYTHING, MELTING AT ONCE','#b048e0',2);return null}return fl.n%2?{m:M[u.moves[0]],tgt:far}:{m:M[u.moves[1]]}}
 if(B==='algo'){if(hf<.66&&!fl.s1){fl.s1=1;summon(u,['halluc','reply','reply'],'RECOMMENDED FOR YOU');return null}if(hf<.33&&!fl.s2){fl.s2=1;summon(u,['clanker','halluc','hand'],'ONE MORE VIDEO');return null}
  return{m:[M.e_gold,M.e_content,M.e_feed][fl.n%3],tgt:fl.n%3===0?weak:far}}}
function aiUpdate(u,dt){if((u.think-=dt)>0)return;
 if(!u.plan){u.plan=aiPlan(u);if(!u.plan){if(CB.q.length===0){seq(.7);seq(0,()=>endTurn(u))}CB.phase='wait';return}}
 const P=u.plan,t=P.tgt,m=P.m;if(!alive(t)){endTurn(u);return}
 const d=dist(u,t)-t.r-u.r;P.t+=dt;
 if(d>P.need&&u.mvLeft>1&&P.t<4){const sp=Math.min(100*dt,u.mvLeft,d-P.need+1),ox=u.x,oz=u.z;toward(u,t.x,t.z,sp);pushOut(u,u.r);
  for(const a of CB.units){if(a===u||!alive(a))continue;const dd=dist(a,u),mn=a.r+u.r;if(dd<mn&&dd>.01){u.x=a.x+(u.x-a.x)/dd*mn;u.z=a.z+(u.z-a.z)/dd*mn}}
  const moved=Math.hypot(u.x-ox,u.z-oz);u.mvLeft-=Math.max(moved,sp*.5);turnTo(u,angTo(u,t),dt*10);u.moving=true;return}
 if(d<=P.need+3)exec(u,m,{x:t.x,z:t.z,dir:angTo(u,t),unit:t});else endTurn(u)}

/* ----- the player's turn ----- */
function startAim(u,m){const C=CB,side=sideOf(u),pool=CB.units.filter(x=>!x.gone&&!x.dead&&x!==u);
 const cand=pool.filter(t=>(m.who==='ally'?t.team===side:m.who==='any'?true:t.team!==side)&&(!t.downed||m.heal||m.sp==='revive'));
 let pick=null;if(m.who==='ally'){const c=cand.concat([u]).filter(t=>m.sh!=='one'||reach(u,t,m));pick=c.sort((a,b)=>(a.downed?-1:a.hp/a.mhp)-(b.downed?-1:b.hp/b.mhp))[0]||u}
 else pick=cand.sort((a,b)=>dist(a,u)-dist(b,u))[0];
 const a={m,x:u.x+Math.sin(u.face)*30,z:u.z+Math.cos(u.face)*30,dir:u.face,unit:null};
 if(pick){a.dir=pick===u?u.face:angTo(u,pick);if(m.sh==='one'){a.unit=pick;a.x=pick.x;a.z=pick.z}else if(m.sh==='circle'&&m.rng){const d=Math.min(dist(u,pick),m.rng);a.x=u.x+Math.sin(a.dir)*d;a.z=u.z+Math.cos(a.dir)*d}}
 C.aim=a;C.phase='aim';SFX.sel()}
function moveWheel(u){const C=CB;return acts(u).map((m,i)=>{const why=usable(u,m),out=outcome(u,m);return{n:m.n,ic:m.t,col:m.t?TYPES[m.t][1]:'#555c66',dis:why,d:m.d,sub:why?'':m.item?'×'+G.bag[m.item]:out==='bloom'?'BLOOM!':out==='flop'?'FLOP':m.sup?'SUPER':m.k==='b'?'BONUS':'',go:()=>{C.sel=i;startAim(u,m)}}})}
function lookList(){return CB.units.filter(t=>!t.gone&&!t.dead)}
function heroUpdate(u,dt){const C=CB,seat=SEATS.length>u.slot?u.slot:0,inp=seatIn(seat),A=acts(u);
 if(WHEEL){wheelUpdate(dt);return}
 if(inp.backp||inp.r3p)camToggle();if(inp.startp){openPause();return}
 if(C.look){const L=lookList();if(inp.bp||inp.ltp||!L.length){C.look=null;SFX.no();return}let i=Math.max(0,L.indexOf(C.look.u));if(inp.rbp||inp.r||inp.dn){i=(i+1)%L.length;SFX.sel()}if(inp.lbp||inp.l||inp.u){i=(i+L.length-1)%L.length;SFX.sel()}C.look.u=L[i];return}
 if(inp.ltp){C.phase='move';C.aim=null;const L=lookList();C.look={u:L.find(t=>t.team===1)||L[0]};SFX.sel();return}
 if(inp.rtp){C.phase='move';C.aim=null;wheelOpen(moveWheel(u),'rt',seat,'MOVES');return}
 if(OPT.autoEnd&&C.phase==='move'&&u.act<=0&&u.bon<=0&&!C.q.length){endTurn(u);return}
 if(C.phase==='move'){
  const d=stickDir(inp);if(d&&u.mvLeft>.5){const sp=Math.min(84*d.m*dt,u.mvLeft),ox=u.x,oz=u.z;u.x+=d.x/d.m*sp;u.z+=d.z/d.m*sp;pushOut(u,u.r);
   for(const a of C.units){if(a===u||a.gone||a.dead)continue;const dd=dist(a,u),mn=a.r+u.r;if(dd<mn&&dd>.01){u.x=a.x+(u.x-a.x)/dd*mn;u.z=a.z+(u.z-a.z)/dd*mn}}
   u.mvLeft-=Math.hypot(u.x-ox,u.z-oz);turnTo(u,Math.atan2(d.x,d.z),dt*14);u.moving=true}
  if(inp.rbp||inp.drp){C.sel=(C.sel+1)%A.length;SFX.sel()}if(inp.lbp||inp.dlp){C.sel=(C.sel+A.length-1)%A.length;SFX.sel()}
  if(inp.dup)CAM.zoom=clamp(CAM.zoom-.15,.5,1.7);if(inp.ddp)CAM.zoom=clamp(CAM.zoom+.15,.5,1.7);
  if(inp.ap){const m=A[C.sel],why=usable(u,m);if(why){toast(why,1.4);SFX.no()}else startAim(u,m)}
  if(inp.xp){if(u.replanted||u.row.length<2){toast('ALREADY REPLANTED THIS TURN',1.2);SFX.no()}else{u.replanted=true;u.row.push(u.row.shift());floatText(u,'REPLANT','#b0f090',1);SFX.sel()}}
  if(OPT.endTurn===1){if(inp.y){C.yH=(C.yH||0)+dt;if(C.yH>.55){C.yH=0;SFX.ok();endTurn(u);return}}else C.yH=0}
  else if(inp.yp){if(OPT.endTurn===0&&u.act>0&&C.yT<=0){C.yT=1.6;toast('ACTION STILL UNUSED. AGAIN TO END THE TURN.',1.6)}else{SFX.ok();endTurn(u);return}}
  C.yT-=dt;return}
 if(C.phase==='aim'){const a=C.aim,m=a.m;
  if(inp.bp){C.phase='move';C.aim=null;SFX.no();return}
  const d=stickDir(inp);
  if(m.sh==='line'||m.sh==='cone'){if(d)a.dir=Math.atan2(d.x,d.z)}
  else if((m.sh==='one'||m.sh==='circle')&&m.rng){if(d){a.x+=d.x/d.m*130*d.m*dt;a.z+=d.z/d.m*130*d.m*dt;a.unit=null;const dx=a.x-u.x,dz=a.z-u.z,dd=Math.hypot(dx,dz),mx=m.rng+(m.sh==='one'?14:0);if(dd>mx){a.x=u.x+dx/dd*mx;a.z=u.z+dz/dd*mx}}
   if(m.sh==='one'&&(inp.rbp||inp.lbp||inp.drp||inp.dlp)){inp.rbp=inp.rbp||inp.drp;const side=sideOf(u),c=C.units.filter(t=>!t.gone&&!t.dead&&(m.who==='ally'?t.team===side:m.who==='any'?t!==u:t.team!==side)&&reach(u,t,m)&&(!t.downed||m.heal));if(c.length){const cur=getTargets(u,m,a)[0],i=c.indexOf(cur);a.unit=c[(i+(inp.rbp?1:c.length-1))%c.length];a.x=a.unit.x;a.z=a.unit.z;SFX.sel()}}}
  a.tg=getTargets(u,m,a);if(m.sh==='line'||m.sh==='cone')turnTo(u,a.dir,dt*12);else if(a.tg[0]&&a.tg[0]!==u)turnTo(u,angTo(u,a.tg[0]),dt*12);
  const ok=a.tg.length>0||((m.sh==='circle'||m.sh==='line')&&m.surf)||m.sp==='dash';
  if(inp.ap){if(!ok){toast(m.sh==='one'?'NOTHING IN REACH. MOVE CLOSER.':'NOTHING IN IT.',1.2);SFX.no()}else exec(u,m,a)}}}

function combatUpdate(dt){const C=CB;dt*=[1,1.5,2][OPT.bspd]||1;
 for(const u of C.units)animActor(u,dt);for(const n of NPCS)animActor(n,dt);
 if(C.call&&(C.call.t-=dt)<=0)C.call=null;
 if(C.phase==='won'||C.phase==='lost'){const inp=seatIn(0);if(inp.ap){SFX.ok();closeFight()}camUpdate(dt,C.cur||PA[0],null,false);return}
 if(C.q.length){const s=C.q[0];if(!s.go){s.go=1;if(s.on)s.on()}if(CB!==C||MODE!=='combat')return;s.t+=dt;if(s.t>=s.dur)C.q.shift()}
 else if(C.phase==='ai')aiUpdate(C.cur,dt);
 else if(C.phase==='move'||C.phase==='aim')heroUpdate(C.cur,dt);
 if(MODE!=='combat'||!CB)return;
 const u=(C.look&&C.look.u)||C.cur||PA[0],a=C.look?null:C.aim;let fx=u.x,fz=u.z;if(a&&(a.m.sh==='one'||a.m.sh==='circle')&&a.m.rng){fx=(u.x+a.x)/2;fz=(u.z+a.z)/2}
 {const lo=CAM.style==='iso'?34*CAM.zoom:0;fx+=Math.sin(CAM.yaw)*lo;fz+=Math.cos(CAM.yaw)*lo}
 camUpdate(dt,{x:fx,z:fz},u.hero?seatIn(SEATS.length>u.slot?u.slot:0):seatIn(0),false)}
function endFight(res){const C=CB;C.phase=res;C.q.length=0;C.aim=null;
 if(res==='won'){SFX.win();let xp=0,sh=0;for(const u of C.units)if(u.foe){xp+=u.foe.xp;sh+=u.foe.sh}
  for(const a of PA){const s=G.roster[a.hero];s.hp=Math.max(1,a.hp);s.light=Math.min(a.mlight,a.light+1)}
  const ups=addXP(xp);G.shek+=sh;C.won={xp,sh,ups:ups.filter((v,i,arr)=>arr.indexOf(v)===i),shown:C.units.filter(u=>u.shown).length}}
 else{SFX.flop()}}
function closeFight(){const C=CB,res=C.phase,enc=C.enc;for(const a of PA){a.downed=false;a.dead=false;a.st={};a.tint=null}
 if(res==='lost'){G.roster=JSON.parse(C.snap);CB=null;startFight(enc);return}
 CB=null;MODE='explore';musKey=AREA.music||'hearth';if(enc.id)setF('won_'+enc.id);refreshArea();if(enc.win)enc.win();if(MODE==='explore')saveRun()}

/* ----- drawing the fight ----- */
function combatDraw3D(time){const C=CB;
 for(const s of C.surfs){drawDisc(s.x,s.z,s.r,SURF[s.k][1],.3+Math.sin(time*3+s.x)*.05,.3);drawRing(s.x,s.z,s.r,SURF[s.k][1],.6,.34)}
 const u=C.cur;if(!u)return;
 if(u.hero&&(C.phase==='move'||C.phase==='aim')){drawRing(u.x,u.z,u.r+3,'#ffd94d',.9);if(C.phase==='move'&&u.mvLeft>2)drawRing(u.x,u.z,u.mvLeft+u.r,'#e8e4f5',.28)}
 else if(alive(u))drawRing(u.x,u.z,u.r+3,'#e23b5e',.8);
 const a=C.aim;if(a&&C.phase==='aim'){const m=a.m,col=m.t?TYPES[m.t][0]:'#f8f0d8',ok=a.tg&&a.tg.length;
  if(m.rng&&(m.sh==='one'||m.sh==='circle'))drawRing(u.x,u.z,m.rng+u.r,col,.35);
  if(m.sh==='circle'){const cx=m.rng?a.x:u.x,cz=m.rng?a.z:u.z;drawDisc(cx,cz,m.rad,col,.25,.5);drawRing(cx,cz,m.rad,col,.9,.55)}
  if(m.sh==='one')drawRing(a.x,a.z,5,ok?'#ffffff':'#806878',.9,.6);
  if(m.sh==='line'){mPush();mT(u.x,.6,u.z);mRY(a.dir);mS(m.wid,1,m.len);drawT(MESH.strip,{c:hex(col),a:.35,unlit:true,nocull:true});mPop()}
  if(m.sh==='cone'){mPush();mT(u.x,.6,u.z);mRY(a.dir);mS(m.len,1,m.len);drawT(MESH.cone,{c:hex(col),a:.35,unlit:true,nocull:true});mPop()}
  for(const t of a.tg||[])drawRing(t.x,t.z,t.r+2,t.team===sideOf(u)?'#a8f080':'#ff6a6a',1,.7)}}
function rowDraw(u,x,y,m){const out=m?outcome(u,m):'';text('ROW',x,y+2,1,'#c8c0e0');let cx=x+36;
 u.row.slice(0,7).forEach((t,i)=>{const s=i===0?7.5:4.6;if(i===0){r(out==='bloom'?'#f078c0':out==='flop'?'#b048e0':'#ffd94d',cx-10,y-6,20,22);r('#1d1530',cx-9,y-5,18,20)}sproutIcon(t,cx,y+5+(i===0?0:2),s);cx+=i===0?22:12});
 if(u.row.length>7)text('+'+(u.row.length-7),cx,y+2,1,'#c8c0e0');
 if(u.st.advice)text('NEXT BLOOMS',x+140,y+17,1,'#ffc8e8')}
function combatHUD(time){const C=CB,u=C.cur;
 /* health over every head */
 for(const t of C.units){if(t.gone||t.dead)continue;const q=project(t.x,(t.h||22)+5,t.z);if(!q)continue;const w=t.foe&&t.foe.boss?44:24;
  bar(q.x-w/2,q.y,w,3,t.hp/t.mhp,t.team?'#e23b5e':'#58d078');let sx=q.x-w/2;for(const k in t.st){r(STATUS[k][1],sx,q.y+5,4,3);sx+=5}
  if(t===u||(t.foe&&t.foe.boss)||C.phase==='aim'&&C.aim.tg&&C.aim.tg.includes(t))ctext(t.name,q.y-10,1,t.team?'#ffc0c0':'#e8ffe0',undefined,q.x);
  if(t.downed)ctext('WILTED',q.y-10,1,'#c8c0e0',undefined,q.x)}
 /* turn order */
 let ox=8;text('ROUND '+C.round,ox,6,1,'#c8c0e0');ox+=tw('ROUND '+C.round,1)+8;
 for(let i=0,n=0;n<9&&i<C.order.length;i++){const t=C.order[(Math.max(0,C.ti)+i)%C.order.length];if(!t||t.gone||t.dead||t.downed||(t.foe&&t.foe.ai==='none'))continue;const cur=i===0,w=cur?tw(t.name,1)+10:14;
  r('#0c0814',ox-1,4,w+2,12);r(t.team?(cur?'#e23b5e':'#7a2434'):(cur?(HEROES[t.hero].col):'#3a5a48'),ox,5,w,10);text(cur?t.name:t.name[0],ox+(cur?5:4),6,1,'#fff',null);ox+=w+3;n++}
 if(C.call){const y=30;ctext((C.call.who?C.call.who+': ':'')+C.call.s,y,3,C.call.col);if(C.call.sub)ctext(C.call.sub,y+17,C.call.sub==='BLOOM!'?4:2,C.call.sub==='FLOP'?'#b048e0':'#ffc8e8')}
 if(C.phase==='won'){const W=C.won,L=[];L.push('+'+W.xp+' XP     +'+W.sh+' SHEKELS');if(W.shown)L.push(W.shown+' SHOWN THE LIGHT');
  for(const id of W.ups){const lv=G.roster[id].lv,nm=HEROES[id].moves.filter(m=>M[m].lv===lv).map(m=>M[m].n);L.push('PATCHED: '+HEROES[id].n+' v'+lv+'.0'+(nm.length?'  ·  NEW: '+nm.join(', '):''))}
  const hgt=58+L.length*13;panel(VW/2-150,70,300,hgt,'#1d1530','#ffd94d');logoText('THE SLOP RECEDES',VW/2,78,20);L.forEach((l,i)=>ctext(l,108+i*13,2,i?'#a8f080':'#f8f0d8'));hints([['a','CONTINUE']],70+hgt-14);return}
 if(C.phase==='lost'){panel(VW/2-140,90,280,74,'#1d1530','#b048e0');ctext('EVERYONE WILTED',100,4,'#b048e0');ctext('Nothing is lost. The fight starts over.',128,2,'#f8f0d8');hints([['a','TRY AGAIN']],148);return}
 if(C.look&&C.look.u){const t=C.look.u,q=project(t.x,(t.h||22)+12,t.z);if(q)ctext('▼',q.y-4+Math.sin(time*6)*2,3,'#ffd94d',undefined,q.x);
  const w=Math.min(250,VW-HL-HR-8),x=(HL+VW-HR)/2-w/2,sts=Object.keys(t.st),lore=t.hero?HEROES[t.hero].tag:(t.foe&&t.foe.lore)||'',L=wrapPx(lore,w-14,1).slice(0,3),h=44+L.length*9+(sts.length?11:0)+(t.hero?16:0),y=VH-h-10;
  panel(x,y,w,h,'#1d1530',t.team?'#e23b5e':'#58d078');text(t.name,x+7,y+4,3,'#fff');rtext(t.team?'SLOP':HEROES[t.hero].cls,x+w-7,y+7,1,t.team?'#ffc0c0':'#ffd94d');
  bar(x+7,y+22,w-14,6,t.hp/t.mhp,t.team?'#e23b5e':'#58d078');text(t.downed?'WILTED':t.hp+' / '+t.mhp,x+9,y+21,1,'#fff');let yy=y+33;
  if(sts.length){let sx=x+7;for(const k of sts){const n=STATUS[k][0]+(t.st[k]>1?' '+t.st[k]:''),ww=tw(n,1)+6;r(STATUS[k][1],sx,yy,ww,9);text(n,sx+3,yy+.5,1,'#1a1020',null);sx+=ww+3}yy+=11}
  if(t.hero){text('ROW',x+7,yy+2,1,'#c8c0e0');t.row.slice(0,9).forEach((s,i)=>sproutIcon(s,x+34+i*12,yy+6,4.6));yy+=16}
  L.forEach((l,i)=>text(l,x+7,yy+i*9,1,'#c8c0e0',null));if(t.foe&&!t.foe.nolight&&t.team)rtext('LIGHT AT '+Math.ceil(t.mhp*.34)+' HP',x+w-7,y+h-11,1,'#fff6b8');
  if(!(HL>0))hints([['lb','/'],['rb','NEXT'],['b','DONE']],y-13);return}
 if(WHEEL){wheelDraw();return}
 if(!u||!u.hero||(C.phase!=='move'&&C.phase!=='aim')){if(u&&!u.hero&&alive(u))ctext(u.name+' IS UP',VH-22,2,'#ffc0c0');return}
 /* the active keeper's panel */
 const A=acts(u),m=C.phase==='aim'?C.aim.m:A[C.sel],H=HEROES[u.hero],px=8,T=HL>0,pm=VH-84-(T?2:0),py=T?20:pm;
 panel(px,py,132,76,'#1d1530',H.col);text(u.name,px+6,py+4,3,'#fff');if(SEATS.length>1)rtext('P'+((SEATS.length>u.slot?u.slot:0)+1),px+126,py+5,1,'#ffd94d');
 bar(px+6,py+22,120,6,u.hp/u.mhp,'#58d078');text(u.hp+'/'+u.mhp,px+8,py+21,1,'#fff');
 text('LIGHT',px+6,py+32,1,'#c8c0e0');for(let i=0;i<u.mlight;i++){r('#0d0a14',px+38+i*8,py+32,7,7);r(i<u.light?'#ffd94d':'#3a3350',px+39+i*8,py+33,5,5)}
 text('GLOW',px+6,py+42,1,'#c8c0e0');for(let i=0;i<3;i++){r('#0d0a14',px+38+i*8,py+42,7,7);r(i<u.glow?'#f078c0':'#3a3350',px+39+i*8,py+43,5,5)}if(u.glow>=3)text('SUPER!',px+66,py+42,1,'#ffc8e8');
 text('GROUND',px+6,py+53,1,'#c8c0e0');bar(px+44,py+54,60,4,u.mvLeft/(u.mv*2),'#e8e4f5');
 text((u.act>0?'● ':'○ ')+'ACT   '+(u.bon>0?'● ':'○ ')+'BONUS',px+6,py+64,1,'#a8f080');
 /* the row and the move tiles */
 const bx=T?HL+2:148,bw=T?VW-HL-HR-4:VW-bx-8;panel(bx,pm,bw,76,'#1d1530');rowDraw(u,bx+8,pm+9,m);
 const tileW=62,vis=Math.max(2,Math.floor((bw-10)/tileW)),first=clamp(C.sel-Math.floor(vis/2),0,Math.max(0,A.length-vis));
 for(let i=first;i<Math.min(A.length,first+vis);i++){const a=A[i],tx=bx+6+(i-first)*tileW,ty=pm+37,sel=i===C.sel,why=usable(u,a),col=a.t?TYPES[a.t][0]:'#f8f0d8';
  r(sel?'#ffd94d':'#0c0814',tx-1,ty-1,tileW-3,34);r(why?'#201828':'#2c2440',tx,ty,tileW-5,32);r(col,tx,ty,tileW-5,3);
  const L=wrapPx(a.n,tileW-9,1).slice(0,2);L.forEach((l,j)=>text(l,tx+2,ty+5+j*8,1,why?'#806878':'#fff',null));
  let ix=tx+2;if(a.sup){text('SUPER',ix,ty+23,1,u.glow>=3?'#ffc8e8':'#806878',null)}else{text(a.item?'×'+G.bag[a.item]:a.k==='b'?'BONUS':'ACT',ix,ty+23,1,a.k==='b'?'#a8f080':'#c8c0e0',null);for(let l=0;l<(a.l||0);l++)r('#ffd94d',tx+tileW-12-l*5,ty+25,4,4)}
  if(a.t&&!why&&outcome(u,a)==='bloom')r('#f078c0',tx,ty+31,tileW-5,2)}
 if(first>0)text('◀',bx-1,pm+50,1,'#ffd94d');if(first+vis<A.length)text('▶',bx+bw-7,pm+50,1,'#ffd94d');
 /* what the chosen move does, exactly */
 if(m){let iy=pm-12;const out=outcome(u,m),why=usable(u,m),dw=Math.min(300,VW-16,T?VW-150-HT:999),dx=VW-dw-8-(T?0:0),L=wrapPx(m.d||'',dw-12,1),dh=24+L.length*9+(m.bd?9:0);if(T)iy=34+dh+5;panel(dx,iy-dh-5,dw,dh,'#1d1530',m.t?TYPES[m.t][0]:'#0c0814');
  text(m.n,dx+6,iy-dh-2,2,'#fff');if(m.t){sproutIcon(m.t,dx+dw-10,iy-dh+3,4);rtext(m.t,dx+dw-18,iy-dh-1,1,TYPES[m.t][2])}
  L.forEach((l,i)=>text(l,dx+6,iy-dh+12+i*9,1,'#e8e4f5',null));if(m.bd)text('BLOOM: '+m.bd,dx+6,iy-dh+12+L.length*9,1,'#ffc8e8',null);
  const fr=u.row[0],ln=why?why:m.item?'USES NO SPROUT':out==='bloom'?'SENDS '+fr+'  →  BLOOM!':out==='flop'?'SENDS SLOP  →  FLOP (X: REPLANT, OR ERIN WATERS IT OUT)':'SENDS '+fr+'  →  CLEAN HIT';
  text(ln,dx+6,iy-14,1,why?'#e23b5e':out==='bloom'?'#ffc8e8':out==='flop'?'#b048e0':'#c8c0e0')}
 if(C.phase==='aim'){const a=C.aim,e=eff(a.m,outcome(u,a.m));for(const t of a.tg||[]){const q=project(t.x,(t.h||22)+24,t.z);if(!q)continue;const side=sideOf(u);
   if(t.team!==side||a.m.ff){const n=calcDmg(u,t,e,outcome(u,a.m))*(e.hits||1);if(e.sp==='light'&&t.foe&&!t.foe.nolight&&t.hp<=t.mhp*(outcome(u,a.m)==='bloom'?.5:.34))ctext('WILL REMEMBER',q.y,2,'#fff6b8',undefined,q.x);else if(n)ctext('-'+n+(n>=t.hp?' ☠':''),q.y,3,'#ff6a6a',undefined,q.x)}
   else if(e.heal)ctext('+'+Math.min(t.mhp-t.hp,Math.round(e.heal*(u.pow||1))),q.y,3,'#a8f080',undefined,q.x)}
  if(!T)hints([['a','SEND IT'],['b','BACK']].concat(a.m.sh==='one'?[['rb','NEXT TARGET']]:[]),pm-12,12)}
 else if(!T)hints([['a','AIM'],['rb','MOVES'],['rt','WHEEL'],['x','REPLANT'],['y',OPT.endTurn===1?'HOLD: END TURN':'END TURN'],['lt','LOOK']],pm-12,12)
 if(OPT.endTurn===1&&C.yH>0)bar(VW/2-40,pm-22,80,4,C.yH/.55,'#e8b820')}
