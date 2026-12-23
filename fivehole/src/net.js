/* =====================================================================
   FIVE HOLE — the Link: who else is on the pond, invites, and a game
   between two phones. Everything rides on room presence (the one channel
   every viewer may write): the lobby room carries who you are and where
   you are skating; each game gets its own sub-room where the host posts
   the whole sheet about fifteen times a second and the guest posts a pad.
   ===================================================================== */
const NET={room:null,user:null,db:null,uid:null,me:null,peers:[],err:'',lag:0,w:'title',pt:0,hp:{},
 inv:null,seenInv:{},g:null,gin:null,ginAt:0,cnt:[0,0,0,0,0,0,0,0,0],last:[0,0,0,0,0,0,0,0,0],gi:{},evSeen:0,snap:null,snapAt:0,q:0,st:0,ready:false,
 hubPeers(){if(!NET.room||SCR!=='hub')return[];const out=[];for(const p of NET.peers){const h=NET.hp[p.peer];if(h&&p.w==='hub')out.push(h)}return out}};
const PH=['intro','faceoff','live','goal','over','fight'];
/* the goalie's save kind, so a guest sees the same glove, kick or stack the host does */
const SVK=['fly','glove','blk','body','kick','stack','cover','mill','split','paddle'];
const STS=['skate','wind','follow','pass','poke','check','deke','down','celeb','sad','box','stand','gsave','gdown','fidle','fjab','fhay','fduck','fhurt','toe','btl','spin','laxup','stag','fblk','fgrab','fthr','fsp','fsup','fko','draw','pin','kick','fslap','fors','bord'];
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const clean=(s,n)=>String(s||'').toUpperCase().replace(/[^A-Z0-9 .'-]/g,'').slice(0,n||10);
function netCard(){const me=myCh(),a=myAttr();return{c:S.ch==='custom'?'custom':me.id,L:S.ch==='custom'?S.look:0,sd:S.side,n:clean(S.name||me.n),a:ATTR.map(k=>a[k]),s:S.stick,y:Math.max(0,CELLYS.findIndex(c=>c.id===S.celly))}}
function netCh(card,key){if(card.c!=='custom')return CHX[card.c]&&!CHX[card.c].cut?CHX[card.c]:CHX.will;const L=Object.assign(newLook(),card.L||{});for(const k in L)L[k]=Math.max(0,L[k]|0);
 const sig=JSON.stringify(L)+card.n;if(CHX[key]&&CHX[key].sig===sig)return CHX[key];try{const c=buildCustom(key,L,clean(card.n),card.sd==='MB'?'MB':'PL');c.sig=sig;return c}catch(e){return CHX.will}}
async function netInit(){try{if(!window.claude||!window.claude.use){NET.err='The Link works when this page is opened on claude.ai.';return}
  const room=await window.claude.use('room');if(!room){NET.err='The Link is not available in this view. Open the shared page signed in to claude.ai.';return}
  NET.room=room;room.onPeers(ch=>{const L=[];for(const p of ch.peers){if(p.sameTab||p.isMe&&p.sameTab!==false){NET.me=p.peer;continue}const q=p.presence;if(!q||q.v!==1||!q.n)continue;
    L.push({peer:p.peer,n:clean(q.n),card:q,w:q.w,x:+q.x||0,z:+q.z||0,f:+q.f||0,o:q.o|0,r:q.r|0,inv:q.inv,acc:q.acc,go:q.go})}NET.peers=L;netLobby()});
  NET.ready=true;netPub()}catch(e){NET.err='The Link could not connect.'}
 try{NET.user=await window.claude.use('user');NET.db=await window.claude.use('db');if(NET.user&&NET.db){NET.uid=await NET.user.id();netCloudLoad()}}catch(e){}}
function netDoc(){return NET.db.collection('data/users/'+NET.uid).doc('save')}
async function netCloudLoad(){try{const d=await netDoc().get(),v=d&&(d.data?(typeof d.data==='function'?d.data():d.data):d);if(v&&v.save&&v.save.v===1&&(v.ts||0)>(S.ts||0)&&(SCR==='title'||SCR==='who'||SCR==='hub')){
   S=Object.assign(newSave(),v.save);S.up=Object.assign(newSave().up,v.save.up||{});S.set=Object.assign(newSave().set,v.save.set||{});try{localStorage.setItem(SAVEKEY,JSON.stringify(S))}catch(e){}
   delete CHX.me;toast('CLOUD SAVE LOADED','#58d078');if(SCR!=='title'&&S.ch){closeAll();enterHub()}}}catch(e){}}
function netSaveTick(dt){if(saveT>0){saveT-=dt;if(saveT<=0&&NET.db&&NET.uid){try{const p=netDoc().set({ts:S.ts,save:S});if(p&&p.catch)p.catch(()=>{})}catch(e){}}}}
function netPub(extra){if(!NET.room)return;const y=GM&&SCR==='hub'?GM.P[0]:null,c=netCard();
 const o=Object.assign({v:1,n:c.n,c:c.c,L:c.L,sd:c.sd,o:ovrOf(myAttr()),r:rankOf(S.rep),w:NET.w,x:y?Math.round(y.x):0,z:y?Math.round(y.z):0,f:y?r1(y.yaw):0},extra||{});try{NET.room.presence(o)}catch(e){}}
function netWhere(w){NET.w=w;netPub()}
function netHub(dt){NET.pt-=dt;if(NET.pt<=0){NET.pt=.18;netPub()}
 const seen={};for(const p of NET.peers){seen[p.peer]=1;if(p.w!=='hub')continue;let h=NET.hp[p.peer];if(!h)h=NET.hp[p.peer]={peer:p.peer,x:p.x,z:p.z,f:p.f};const k=Math.min(1,dt*9);h.x+=(p.x-h.x)*k;h.z+=(p.z-h.z)*k;h.f+=wrapA(p.f-h.f)*k;h.n=p.n;h.ch=netCh(p.card,'p_'+p.peer)}
 for(const k in NET.hp)if(!seen[k])delete NET.hp[k];
 if(NET.inv){NET.inv.t-=dt;if(NET.inv.t<=0){NET.inv=null;netPub({inv:null});toast('NO ANSWER','#e84a5f')}}}
/* lobby traffic: somebody asked, somebody said yes, the host said go */
function netLobby(){if(NET.g||!NET.me)return;for(const p of NET.peers){
  const iv=p.inv;if(iv&&iv.to===NET.me&&!NET.seenInv[iv.id]&&SCR==='hub'&&!MENUS.length){NET.seenInv[iv.id]=1;sfx('rank');
   openMenu({title:p.n+' WANTS A GAME',sub:iv.k==='co'?'SAME TEAM: the two of you against the Bay.':'VERSUS: your line against theirs.',rows:[
    {t:'LACE UP',col:'#58d078',on:()=>{closeMenu();netPub({acc:{to:p.peer,id:iv.id,p:netCard()}});toast('WAITING FOR THE PUCK DROP')}},{t:'NOT NOW',on:closeMenu}]})}
  const ac=p.acc;if(ac&&NET.inv&&ac.to===NET.me&&ac.id===NET.inv.id&&ac.p){const k=NET.inv.k;NET.inv=null;netHost(p,ac.p,ac.id,k);return}
  const go=p.go;if(go&&go.to===NET.me&&go.cfg&&!NET.seenInv['g'+go.id]){NET.seenInv['g'+go.id]=1;netGuest(p,go);return}}}
function netInvite(p,k){const id=Math.random().toString(36).slice(2,8);NET.inv={id,k,to:p.peer,t:25};netPub({inv:{to:p.peer,id,k},acc:null,go:null});closeAll();toast('ASKED '+p.n+'. HANG ABOUT.')}
function wireSpec(card,h){return{c:card.c,L:card.L||0,sd:card.sd,n:card.n,a:card.a,s:card.s,y:card.y|0,h}}
function aiWire(c,add){const a=tAttr(c,add);return{c:c.id,n:c.n,a:ATTR.map(k=>a[k]),s:aiStick(c),y:hashS(c.id+'c')%CELLYS.length,h:0}}
function netBuild(w,host){const cfg={mode:w.m==='r3'?'r3':'s3',tier:clamp(w.tier|0,0,TIERS.length-1),teams:[[],[]],goalies:w.g,net:host?'host':'guest',vs:w.k==='vs',wire:w};
 w.T.forEach((T,t)=>T.forEach((s,i)=>{const ch=netCh(s,'n'+t+i),attr={};ATTR.forEach((k,j)=>attr[k]=clamp((s.a&&s.a[j])|0||60,30,99));
  cfg.teams[t].push({ch,attr,stick:ITEM[s.s]&&ITEM[s.s].buff!==undefined||STICKS.some(x=>x.id===s.s)?s.s:'st0',celly:clamp(s.y|0,0,CELLYS.length-1),name:clean(s.n,14)||ch.n,human:s.h===0?null:(s.h===1)===host?'local':(host?'net':null)})}));return cfg}
async function netJoin(id){try{NET.g=await NET.room.join('g-'+id)}catch(e){NET.g=null}if(!NET.g){toast('THE LINK DROPPED','#e84a5f');return false}
 NET.gin=null;NET.ginAt=performance.now();NET.cnt=[0,0,0,0,0,0,0,0,0];NET.last=[0,0,0,0,0,0,0,0,0];NET.evSeen=0;NET.snap=null;NET.snapAt=performance.now();NET.q=0;NET.st=0;NET.lag=0;
 NET.g.onPeers(ch=>{for(const p of ch.peers){if(p.sameTab)continue;const q=p.presence;if(!q)continue;
   if(q.i&&GM&&GM.net==='host'){NET.gin=q.i;NET.ginAt=performance.now()}
   if(q.s&&GM&&GM.net==='guest'&&q.s.q>NET.q){NET.q=q.s.q;NET.snap=q.s;NET.snapAt=performance.now();netApply(q.s)}}});return true}
async function netHost(p,card,id,k){const os=S.side==='PL'?'MB':'PL',T=TIERS[S.tier],mine=wireSpec(netCard(),1),theirs=wireSpec(card,2),used=[mine.c,theirs.c];let w;
 const take=(side,n,add)=>{const P=shuffle(pool(side,used)).slice(0,n);P.forEach(c=>used.push(c.id));return P.map(c=>aiWire(c,add))};
 if(k==='co'){const A=[mine,theirs].concat(take(S.side,1,T.ovr*.5)),B=take(os,3,T.ovr);w={k,tier:S.tier,T:[A,B]}}
 else{const A=[mine].concat(take(S.side,2,0)),B=[theirs].concat(take(os,2,0));w={k,tier:S.tier,T:[A,B]}}
 w.g=[goalieFor(S.side,used),goalieFor(os,used)];
 if(!await netJoin(id))return;NET.w='game';netPub({go:{to:p.peer,id,cfg:w},inv:null});
 closeAll();SCR='match';scrT=0;CALLS.length=0;BOOTHQ=null;LASTCFG=null;startMatch(netBuild(w,true));GM.names=k==='vs'?[mine.n,theirs.n]:null;NET.w='game';toast('THE LINK IS LIVE','#58d078')}
async function netGuest(p,go){if(!await netJoin(go.id))return;closeAll();SCR='match';scrT=0;CALLS.length=0;BOOTHQ=null;LASTCFG=null;
 const w=go.cfg;try{startMatch(netBuild(w,false))}catch(e){netLeave();enterHub();return}GM.ev.length=0;
 GM.names=w.k==='vs'?[clean(w.T[0][0].n),clean(w.T[1][0].n)]:null;NET.w='game';netPub({acc:null});toast('THE LINK IS LIVE','#58d078')}
function netLeave(){if(NET.g){try{NET.g.presence({s:null,i:null})}catch(e){}try{NET.g.leave()}catch(e){}}NET.g=null;NET.snap=null;NET.inv=null;if(NET.room)netPub({inv:null,acc:null,go:null})}
/* ---- host: read the guest's pad, post the sheet ---- */
function netInput(p){const I=p.in,g=NET.gin;if(!g||performance.now()-NET.ginAt>5000){if(performance.now()-NET.ginAt>9000&&p.human==='net'){p.human=null;toast(p.name+' DROPPED. THE BENCH TAKES OVER.','#e84a5f')}I.mx=I.mz=0;I.turbo=I.bHeld=false;return}
 I.mx=clamp((g[0]|0)/100,-1,1);I.mz=clamp((g[1]|0)/100,-1,1);I.turbo=!!(g[2]&1);I.bHeld=!!(g[2]&2);I.strafe=!!(g[2]&16);const L=NET.last;
 if(g.length>17&&g[16]!==L[8]){L[8]=g[16];const c=g[17]|0;if(c){I.cut=sgn(c);I.cutK=['','cut','pull','chip'][Math.abs(c)]||'cut'}}
 if(g[3]!==L[0]){L[0]=g[3];I.a=true}if(g[4]!==L[1]){L[1]=g[4];I.bDown=true;I.bHeld=true}if(g[5]!==L[2]){L[2]=g[5];I.sp=true}if(g[6]!==L[3]){L[3]=g[6];I.sup=true}p.autoAim=false;
 if(g.length>12){if(g[7]!==L[4]){L[4]=g[7];I.wrist=true}if(g[8]!==L[5]){L[5]=g[8];I.fake=true}if(g[2]&4)I.slap=true;if(g[2]&8)I.roll=true;if(g.length>15)p.sh=clamp((g[15]|0)/100,-1,1);I.dkDir=clamp(g[9]|0,-1,1);I.ckx=clamp((g[10]|0)/100,-1,1);I.ckz=clamp((g[11]|0)/100,-1,1);if(g[12]!==L[6]){L[6]=g[12];p.drawAt=GM.t}if(g.length>14&&g[13]!==L[7]){L[7]=g[13];const c=g[14]|0;I.mv=MVC[Math.abs(c)]||0;I.mvSide=sgn(c)||1}}}
function netSnap(){const G=GM,pk=G.puck;return{q:++NET.q,ph:PH.indexOf(G.phase),pt:r2(G.pt),sc:G.score,ch:G.cheer>0?1:0,sh:G.shake>0?r1(G.shake):0,
 P:G.P.map(p=>[r1(p.x),r1(p.z),r2(p.yaw),STS.indexOf(p.st),r2(p.t),r2(p.dur||0),r2(p.chg),Math.round(p.stam),Math.round(p.juice),r1(Math.max(0,p.box)),(p.fire?1:0)|(p.fx.turbo>0?2:0)|(p.fx.frozen>0?4:0)|(p.fx.giant>0?8:0)|(p.lock?16:0)|(p.lax>0?32:0)|(p.reach?64:0),p.dk,Math.round(p.vx),Math.round(p.vz)]),
 G:G.G.map(g=>g?[r1(g.x),r1(g.z),STS.indexOf(g.st),r2(Math.min(g.t,9)),SVK.indexOf(g.sv)+1,g.sd||1,g.miss?1:0]:0),
 k:[r1(pk.x),r1(pk.y),r1(pk.z),Math.round(pk.vx),Math.round(pk.vz),pk.own?pk.own.i:pk.gown?10+pk.gown.team:-1,(pk.sup?1:0)|(pk.hot?2:0)],
 w:G.pw.map(w=>[w.k,Math.round(w.x),Math.round(w.z)]),e:G.ev.slice(-5),
 o:G.over?{w:G.over.win,st:G.P.map(p=>[p.stats.g,p.stats.a,p.stats.h,p.stats.stl,p.stats.sup,p.stats.onet,p.stats.pen,p.stats.fw|0])}:0,f:G.fight?[G.fight.a,G.fight.b,G.fight.hp[0],G.fight.hp[1],G.fight.end>0?1:0,G.fight.mt[0]|0,G.fight.mt[1]|0,r1(G.fight.t),G.fight.fin?1:0]:0}}
function netHostTick(dt){if(!NET.g)return;NET.st-=dt;if(NET.st>0)return;NET.st=1/15;let s=netSnap();try{if(JSON.stringify(s).length>3600)s.e=s.e.slice(-2);NET.g.presence({s})}catch(e){}}
/* ---- guest: the sheet arrives; lean the picture toward it ---- */
function netApply(s){const G=GM;if(!G||!s||!Array.isArray(s.P))return;G.phase=PH[s.ph]||'live';if(Math.abs(G.pt-s.pt)>.25)G.pt=+s.pt||0;G.score=[s.sc[0]|0,s.sc[1]|0];if(s.ch)G.cheer=.4;G.shake=+s.sh||0;
 s.P.forEach((a,i)=>{const p=G.P[i];if(!p)return;p.tx=a[0];p.tz=a[1];p.tyaw=a[2];const st=STS[a[3]]||'skate';if(st!==p.st||Math.abs(p.t-a[4])>.3)p.t=a[4];p.st=st;p.dur=a[5];p.chg=a[6];p.stam=a[7];p.juice=a[8];p.box=a[9];
  p.fire=!!(a[10]&1);p.fx.turbo=a[10]&2?1:0;p.fx.frozen=a[10]&4?1:0;p.fx.giant=a[10]&8?1:0;p.lock=!!(a[10]&16);p.lax=a[10]&32?1:0;p.reach=a[10]&64?(a[11]||1):0;p.dk=a[11];p.vx=a[12];p.vz=a[13];if(p.tele===undefined||hyp(p.x-p.tx,p.z-p.tz)>40){p.x=p.tx;p.z=p.tz;p.yaw=p.tyaw;p.tele=1}});
 (s.G||[]).forEach((a,i)=>{const g=G.G[i];if(!g||!a)return;g.x=a[0];g.tz2=a[1];const st=STS[a[2]]||'skate';if(st!==g.st)g.t=a[3];g.st=st;if(a.length>4){g.sv=SVK[a[4]-1];g.sd=a[5];g.miss=a[6]}});
 const k=s.k,pk=G.puck;pk.tx=k[0];pk.ty=k[1];pk.tz_=k[2];pk.vx=k[3];pk.vz=k[4];pk.own=k[5]>=0&&k[5]<10?G.P[k[5]]:null;pk.gown=k[5]>=10?G.G[k[5]-10]:null;pk.sup=!!(k[6]&1);pk.hot=!!(k[6]&2);
 if(hyp(pk.x-pk.tx,pk.z-pk.tz_)>50){pk.x=pk.tx;pk.z=pk.tz_;pk.y=pk.ty}
 G.pw=(s.w||[]).map(w=>({k:PWR[w[0]]?w[0]:'turbo',x:w[1],z:w[2],t:time}));
 G.fight=s.f?{a:s.f[0],b:s.f[1],hp:[s.f[2],s.f[3]],end:s.f[4],mt:[s.f[5]|0,s.f[6]|0],t:s.f[7],fin:s.f[8]?{s:s.f[2]<=0?1:0,done:0}:null,sx:[],pj:[]}:null;
 for(const e of s.e||[]){if(e&&e.n>NET.evSeen){NET.evSeen=e.n;try{playEv(e)}catch(_){}}}
 if(s.o&&!G.over){G.over={win:s.o.w};G.pt=0;(s.o.st||[]).forEach((a,i)=>{const p=G.P[i];if(p)p.stats={g:a[0]|0,a:a[1]|0,h:a[2]|0,stl:a[3]|0,sup:a[4]|0,onet:a[5]|0,pen:a[6]|0,fw:a[7]|0,sog:0}})}}
function netGuestStep(dt){const G=GM,pk=G.puck,y=G.P[G.you];G.t+=dt;G.pt+=dt;NET.lag=(performance.now()-NET.snapAt)/1000;
 const k=Math.min(1,dt*13),age=Math.min(.15,NET.lag);
 for(const p of G.P){if(p.tx===undefined)continue;p.x+=(p.tx+p.vx*age-p.x)*k;p.z+=(p.tz+p.vz*age-p.z)*k;p.yaw+=wrapA(p.tyaw-p.yaw)*k;p.t+=dt;if(p.sayT>0)p.sayT-=dt}
 for(const g of G.G)if(g){if(g.tz2!==undefined)g.z+=(g.tz2-g.z)*k;g.t+=dt}
 if(pk.tx!==undefined){if(pk.own){const q=pk.own,f=fwd(q),o=carryOff(q);pk.x+=(q.x+f[0]*o[0]+f[1]*o[1]-pk.x)*Math.min(1,dt*26);pk.z+=(q.z+f[1]*o[0]-f[0]*o[1]-pk.z)*Math.min(1,dt*26);pk.y=o[2]}
  else{const kk=Math.min(1,dt*18);pk.x+=(pk.tx+pk.vx*age-pk.x)*kk;pk.z+=(pk.tz_+pk.vz*age-pk.z)*kk;pk.y+=(pk.ty-pk.y)*kk}
  pk.trail.push([pk.x,pk.y+1,pk.z]);if(pk.trail.length>(pk.hot||pk.sup?9:1))pk.trail.shift()}
 /* your pad goes up the wire */
 const C=NET.cnt,gi=NET.gi;if(IN.pr.a)C[0]++;if(IN.pr.b)C[1]++;if(IN.pr.sp&&(!y||pk.own===y||!twoStick()))C[2]++;if(IN.pr.sup)C[3]++;NET.st-=dt;
 gi.bHeld=IN.cur.b&&!MENUS.length;if(G.phase==='faceoff'&&IN.pr.b)C[6]++;
 if(y&&twoStick()&&!MENUS.length){const d0=y.drawAt;if(IN.pr.sp&&IN.touch&&pk.own===y)RSG.dkArm=GM.t+1.1;if(pk.own!==y&&IN.pr.sup)C[1]++;stickGesture(y,gi,dt);if(gi.a){C[0]++;gi.a=false}if(gi.bDown){C[1]++;gi.bDown=false}if(gi.sp){C[2]++;gi.sp=false;NET.gdk=gi.dkDir|0;NET.gck=[gi.ckx||0,gi.ckz||0];NET.gdt=.25}if(gi.wrist){C[4]++;gi.wrist=false}if(gi.fake){C[5]++;gi.fake=false}if(gi.slap){NET.gsl=.25;gi.slap=false}if(gi.roll){NET.grl=.25;gi.roll=false}if(y.drawAt!==d0){C[6]++}if(gi.mv){C[7]=(C[7]|0)+1;NET.gmv=MVC.indexOf(gi.mv)*(gi.mvSide||1);gi.mv=0}gi.dkDir=0;gi.ckx=gi.ckz=0;
  if(pk.own===y&&G.phase==='live'){gi.cut=0;oneTouch(y,gi,stickWorld());if(gi.cut){C[8]=(C[8]|0)+1;NET.gct=gi.cut*({cut:1,pull:2,chip:3}[gi.cutK]||1);gi.cut=0}}else OTD.c=GM.t}
 /* a phone guest: SHOOT swipes go up as a deke or a toe drag (a fake first, so a wind never fires), no puck SHOOT checks and SUPER pokes */
 if(y&&phone()&&!MENUS.length&&G.phase==='live'&&!G.fight){const sw=TS.sw;TS.sw=null;
  if(pk.own===y){if(sw){C[5]++;if(sw.d==='D'){C[7]=(C[7]|0)+1;NET.gmv=1*(y.dk||1)}else{C[2]++;NET.gdk=sw.d==='L'?1:-1;NET.gdt=.25}}}
  else{const mate=pk.own&&pk.own.team===y.team;if(IN.pr.b&&!mate){C[1]--;C[2]++}if(IN.pr.sup&&!canScrap(y))C[1]++}}
 if(NET.gdt>0)NET.gdt-=dt;else{NET.gdk=0;NET.gck=[0,0]}if(NET.gsl>0)NET.gsl-=dt;if(NET.grl>0)NET.grl-=dt;
 if(NET.st<=0&&NET.g){NET.st=1/15;const w=MENUS.length?[0,0]:stickWorld();try{NET.g.presence({i:[Math.round(w[0]*100),Math.round(w[1]*100),(IN.cur.dash?1:0)|(gi.bHeld?2:0)|(NET.gsl>0?4:0)|(NET.grl>0?8:0)|(IN.cur.sp&&y&&pk.own!==y?16:0),C[0],C[1],C[2],C[3],C[4],C[5],NET.gdk|0,Math.round((NET.gck?NET.gck[0]:0)*100),Math.round((NET.gck?NET.gck[1]:0)*100),C[6],C[7]|0,NET.gmv|0,Math.round(((y&&y.sh)||0)*100),C[8]|0,NET.gct|0]})}catch(e){}}
 camStep(dt);
 if(G.phase==='over'&&G.over&&G.pt>3.4&&!G.done){G.done=true;matchDone();return}
 if(NET.lag>10&&!G.done){G.done=true;toast('THE HOST LEFT THE ICE','#e84a5f');netLeave();enterHub()}}
/* ---- the Link station ---- */
function linkMenu(){const WN={hub:'ON THE POND',game:'IN A GAME',title:'AT THE DOOR'};
 openMenu({title:'THE LINK',sub:()=>!NET.room?(NET.err||'Connecting...'):NET.peers.length?'Whoever has this page open right now.':'Nobody else has this page open right now.',rows:()=>{const R=[];
  if(!NET.room){R.push({t:'HOW IT WORKS',d:'Share this page with a friend on claude.ai. When you both have it open, you see each other skating on the pond and can call a game here.',on:()=>{}})}
  else{for(const p of NET.peers)R.push({t:p.n,r:RANKS[clamp(p.r,0,RANKS.length-1)][0]+' · '+(p.o||60)+' · '+(WN[p.w]||'AWAY'),dis:p.w!=='hub',why:'THEY ARE BUSY',d:'Ask them for a game.',on:()=>openMenu({title:'ASK '+p.n,rows:[
     {t:'VERSUS',d:'Your line against theirs. You each get two linemates off the boards.',on:()=>netInvite(p,'vs')},{t:'SAME TEAM',d:'The two of you and one more, against three from the other side.',on:()=>netInvite(p,'co')},{t:'NEVER MIND',on:closeMenu}]})});
   if(!NET.peers.length)R.push({t:'HOW IT WORKS',d:'Send a friend this page. When you both have it open you will see each other on the pond, and can call a game from here. Your game runs on the phone of whoever asked.',on:()=>{}})}
  R.push({sep:1},{t:'BACK',on:closeMenu});return R}})}
