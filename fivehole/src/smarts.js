/* =====================================================================
   FIVE HOLE — RINK SMARTS (GOT NEXT's "street smarts" badges) and replays.
   Badges: every game you play earns XP in four kinds of hockey, from what you
   actually did (goals and shots, passes, moves, hits and takeaways). 100 XP is a
   point; points buy badge tiers BRONZE / SILVER / GOLD / ICED OUT (1 / 2 / 3 / 4
   points), each tier gated by one of your attributes, as in GOT NEXT.
   Replays: after a goal, the last few seconds again, slow, from the boards.
   ===================================================================== */
const BCAT={F:['FINISHING','#e84a5f'],H:['HANDS','#ffd94d'],P:['PLAYMAKING','#58a8f8'],D:['DEFENSE','#58d078']};
const BTIER=['','BRONZE','SILVER','GOLD','ICED OUT'],BTC=['#a8a0c0','#d08a50','#d8dce8','#ffd94d','#9ff5ff'];
const BADGES=[
 {id:'snipe',cat:'F',n:"SNIPER'S EYE",d:'Shots land closer to where you aim.',req:['sht',55,68,80,92]},
 {id:'quick',cat:'F',n:'QUICK RELEASE',d:'Wind-ups load faster.',req:['sht',52,64,76,88]},
 {id:'onet',cat:'F',n:'ONE-TIMER',d:'Your one-timers are harder to save.',req:['sht',58,70,82,93]},
 {id:'garbage',cat:'F',n:'GARBAGE MAN',d:'Shots from in tight are harder to save.',req:['hnd',50,62,74,86]},
 {id:'silk',cat:'H',n:'SILK MITTS',d:'Dekes and moves come back sooner.',req:['hnd',55,68,80,92]},
 {id:'velcro',cat:'H',n:'VELCRO',d:'Pokes and stick lifts against you miss more.',req:['hnd',50,64,78,90]},
 {id:'flash',cat:'H',n:'FLASH THE LEATHER',d:'Shots right off a move beat goalies more.',req:['hnd',58,70,82,93]},
 {id:'tape',cat:'P',n:'TAPE TO TAPE',d:'Passes go quicker and truer.',req:['pas',52,64,76,88]},
 {id:'vision',cat:'P',n:'VISION',d:'Linemates score more off your passes.',req:['pas',58,70,82,93]},
 {id:'pick',cat:'D',n:'PICKPOCKET',d:'Your pokes and stick lifts work more.',req:['hnd',55,68,80,92]},
 {id:'wall',cat:'D',n:'THE WALL',d:'Your checks land harder.',req:['chk',55,68,80,92]},
 {id:'chin',cat:'D',n:'IRON CHIN',d:'You get up quicker when you are flattened.',req:['chk',50,62,74,86]},
 {id:'motor',cat:'D',n:'MOTOR',d:'Turbo burns slower.',req:['sta',52,64,76,88]},
 /* v0.73 */
 {id:'clutch',cat:'F',n:'CLUTCH',d:'With either side one goal from winning, your shots are harder to save.',req:['sht',60,72,84,94]},
 {id:'edge',cat:'H',n:'EDGE WORK',d:'You turn tighter at speed.',req:['spd',55,68,80,92]},
 {id:'wind',cat:'P',n:'SECOND WIND',d:'Your legs come back quicker.',req:['sta',55,68,80,92]},
 {id:'shin',cat:'D',n:'SHIN PADS',d:'Drop to block and you cover more of the lane.',req:['chk',52,64,76,88]}];
const BADGE={};BADGES.forEach(b=>BADGE[b.id]=b);
/* a skater's level in a badge (only your own skater carries them) */
const bl=(p,id)=>p&&p.bd?(p.bd[id]|0):0;
function smartsInit(){if(!S.bd)S.bd={};if(!S.bp)S.bp={F:0,H:0,P:0,D:0};if(!S.bxp)S.bxp={F:0,H:0,P:0,D:0}}
/* the XP a game is worth, from what you did in it */
function smartsEarn(st,win,L){smartsInit();const w=win?1.25:1,x={F:Math.round((st.g*30+st.sog*5)*w),H:Math.round(((st.mv|0)*7+(st.mvg|0)*20)*w),P:Math.round((st.a*30+(st.ps|0)*3)*w),D:Math.round((st.h*12+st.stl*15)*w)};
 const parts=[];for(const c in x){if(!x[c])continue;S.bxp[c]+=x[c];parts.push(c+' +'+x[c]);let up=0;while(S.bxp[c]>=100){S.bxp[c]-=100;S.bp[c]++;up++}if(up)L.push(['+'+up+' '+BCAT[c][0]+' POINT'+(up>1?'S':''),'LOCKER ROOM',BCAT[c][1]])}
 if(parts.length)L.push(['RINK SMARTS',parts.join(' · '),'#a8a0c0'])}
function badgesMenu(){smartsInit();openMenu({title:'RINK SMARTS',sub:()=>'POINTS  '+Object.keys(BCAT).map(c=>c+' '+S.bp[c]).join('  ·  '),rows:()=>{const a=myAttr(),R=[];
 for(const c in BCAT){R.push({sep:1,t:BCAT[c][0]+' · '+S.bp[c]+' POINTS · '+S.bxp[c]+'/100 XP'});
  for(const b of BADGES.filter(b=>b.cat===c)){const lv=S.bd[b.id]|0,nx=lv+1,need=b.req[nx],have=a[b.req[0]],cost=nx;
   const can=nx<=4&&have>=need&&S.bp[c]>=cost;
   R.push({t:b.n,col:BTC[lv],r:lv>=4?'ICED OUT':(lv?BTIER[lv]+' > ':'')+BTIER[nx]+' · '+cost+' PT',rc:nx>4?BTC[4]:can?'#58d078':'#8d84a8',
    d:b.d+(lv<4?' '+BTIER[nx]+' needs '+ATTRN[b.req[0]]+' '+need+' (you have '+have+') and '+cost+' '+BCAT[c][0]+' point'+(cost>1?'s':'')+'.':' Maxed.'),
    on:()=>{if(nx>4){sfx('no');return}if(have<need){sfx('no');toast(ATTRN[b.req[0]]+' '+need+' FIRST','#e84a5f');return}if(S.bp[c]<cost){sfx('no');toast('NOT ENOUGH '+BCAT[c][0]+' POINTS','#e84a5f');return}
     S.bp[c]-=cost;S.bd[b.id]=nx;sfx('buy');toast(b.n+': '+BTIER[nx],BTC[nx]);life('badgeTiers');save()}})}}
 return R}})}
/* ---- replays ---- */
const RPLEN=210;
function recOn(G){return!G.net&&!G.so&&!G.dr&&G.cfg.mode!=='fs'&&G.cfg.mode!=='hub'&&S.set.rp!==0}
function recFrame(){const G=GM;if(!G.rec)return;const pk=G.puck;
 G.rec.push({P:G.P.map(p=>[p.x,p.z,p.yaw,p.st,p.t,p.dk,p.lax>0?1:0,p.reach,p.box,p.vx,p.vz]),G:G.G.map(g=>g?[g.x,g.z,g.st,g.t]:0),k:[pk.x,pk.y,pk.z,pk.sup?1:0,pk.hot?1:0]});if(G.rec.length>RPLEN)G.rec.shift()}
function rpSave(o){return{x:o.x,z:o.z,yaw:o.yaw,st:o.st,t:o.t,dk:o.dk,lax:o.lax,reach:o.reach,box:o.box,vx:o.vx,vz:o.vz}}
function rpStart(){const G=GM;const f=G.rpBuf;G.rpBuf=null;if(!f||f.length<20)return false;
 G.rp={i:Math.max(0,f.length-RPLEN),f,keep:G.P.map(rpSave),gk:G.G.map(g=>g?rpSave(g):0),sc:G.scorer};G.phase='replay';G.pt=0;G.cam.rp=0;return true}
function rpApply(fr){const G=GM;fr.P.forEach((a,i)=>{const p=G.P[i];if(!p)return;p.x=a[0];p.z=a[1];p.yaw=a[2];p.st=a[3];p.t=a[4];p.dk=a[5];p.lax=a[6];p.reach=a[7];p.box=a[8];p.vx=a[9];p.vz=a[10]});
 fr.G.forEach((a,i)=>{const g=G.G[i];if(g&&a){g.x=a[0];g.z=a[1];g.st=a[2];g.t=a[3]}});const pk=G.puck;pk.x=fr.k[0];pk.y=fr.k[1];pk.z=fr.k[2];pk.sup=!!fr.k[3];pk.hot=!!fr.k[4]}
function rpEnd(){const G=GM,R=G.rp;if(!R)return;G.P.forEach((p,i)=>Object.assign(p,R.keep[i]));G.G.forEach((g,i)=>{if(g&&R.gk[i])Object.assign(g,R.gk[i])});G.rp=null;G.puck.trail.length=0;
 if(R.reel){G.reelI++;if(G.reelI<G.reelQ.length)reelPlay();else{G.phase='over';G.pt=3.5}return}afterGoal()}
function rpStep(dt){const G=GM,R=G.rp;if(!R)return;const sk=IN.pr.a||IN.pr.b||IN.pr.sp||IN.pr.sup;R.i+=dt*60*.6;const fi=Math.floor(R.i);
 if(sk||fi>=R.f.length){rpEnd();return}rpApply(R.f[fi]);const pk=G.puck;if(pk.hot||pk.sup){pk.trail.push([pk.x,pk.y+1,pk.z,G.t]);if(pk.trail.length>14)pk.trail.shift()}else if(pk.trail.length)pk.trail.shift()}
/* low on the near boards, a little behind the play, looking at the puck */
function rpCam(dt){const G=GM,C=G.cam,pk=G.puck,gd=sgn(pk.x)||1,ke=1-Math.exp(-3*dt),kl=1-Math.exp(-5*dt);
 const ex=clamp(pk.x-gd*34,-RX-10,RX+10),ey=34,ez=RZ+17 /* v0.58 just outside the glass and over the box: further out is inside the crowd */,lx=pk.x+gd*6,ly=4,lz=pk.z*.9;
 if(!C.rp){C.rp=1;C.ex=ex;C.ey=ey;C.ez=ez;C.lx=lx;C.ly=ly;C.lz=lz}C.ex+=(ex-C.ex)*ke;C.ey+=(ey-C.ey)*ke;C.ez+=(ez-C.ez)*ke;C.lx+=(lx-C.lx)*kl;C.ly+=(ly-C.ly)*kl;C.lz+=(lz-C.lz)*kl;C.fov=portrait?1.0:.66;C.hz=0}
function rpHud(){const G=GM;if(G.phase!=='replay')return;const bh=portrait?26:22;hx.fillStyle='rgba(0,0,0,.78)';hx.fillRect(0,0,VW,bh);hx.fillRect(0,VH-bh,VW,bh);
 if(Math.sin(time*6)>-.2){hx.fillStyle='#e84a5f';hx.beginPath();hx.arc(14,bh/2,4,0,6.3);hx.fill()}text('REPLAY',22,bh/2-4,2,'#fff');
 const s=G.rp&&G.rp.sc,rl=G.rp&&G.rp.reel;if(rl){text('HIGHLIGHTS '+(G.reelI+1)+'/'+G.reelQ.length,90,bh/2-4,1,'#a8a0c0');rtext((RLN[rl.bk]||RLN[rl.kind]||'BIG PLAY')+(rl.n?' · '+rl.n:''),VW-8,bh/2-4,2,'#ffd94d')}else if(s)rtext(s.name+' SCORES',VW-8,bh/2-4,2,'#ffd94d');ctext('TAP TO SKIP',VH-bh/2-4,1,'#a8a0c0');HIT.push({x:0,y:0,w:VW,h:VH,fn:()=>{if(GM&&GM.rp)rpEnd()}})}
