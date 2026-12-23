/* =====================================================================
   FIVE HOLE — screens and HUD
   Drawn crisp on the 2D canvas over the soft 3D picture (VH = 300),
   in the fighter's lettering: heavy caps, dark outline, gold edges.
   ===================================================================== */
const FSZ=[0,8,10.5,14,20,32];
const FONT=s=>'900 '+s+'px "Arial Black","Avenir Next","Futura","Trebuchet MS","Helvetica Neue",Arial,sans-serif';
function tw(s,sz){hx.font=FONT(FSZ[sz]);return hx.measureText(s).width}
function text(s,x,y,sz,col,ol,al){hx.font=FONT(FSZ[sz]);hx.textBaseline='top';hx.textAlign=al||'left';
 if(ol!==null){hx.lineWidth=Math.max(2,FSZ[sz]*.3);hx.strokeStyle=ol||'#120a18';hx.lineJoin='round';hx.strokeText(s,x,y)}hx.fillStyle=col||'#e8e4f5';hx.fillText(s,x,y)}
const ctext=(s,y,sz,col,ol,cx)=>text(s,cx===undefined?VW/2:cx,y,sz,col,ol,'center'),rtext=(s,x,y,sz,col,ol)=>text(s,x,y,sz,col,ol,'right');
function r(c,x,y,w,h){hx.fillStyle=c;hx.fillRect(x,y,w,h)}
function wrapPx(s,maxW,sz){const out=[];let l='';for(const w of String(s).split(' ')){const t=l?l+' '+w:w;if(l&&tw(t,sz)>maxW){out.push(l);l=w}else l=t}if(l)out.push(l);return out}
function fitText(s,x,y,sz,maxW,col,al,ol){while(sz>1&&tw(s,sz)>maxW)sz--;if(tw(s,sz)>maxW){hx.save();const w=tw(s,sz),ox=al==='center'?x:al==='right'?x:x;hx.translate(ox,0);hx.scale(maxW/w,1);text(s,0,y,sz,col,ol,al);hx.restore();return sz}text(s,x,y,sz,col,ol,al);return sz}
/* v0.71 a speech bubble: rounded, a tail pointing at who said it, plain dark words (they used to be drawn with the thick dark outline and read as a smear).
   Up to two lines, kept on screen and under the scoreboard */
const BUBS=[];
function bubble(s,q){const W=Math.min(VW-16,170),L=wrapPx(s,W-12,1),two=L.length>2?[L[0],L.slice(1).join(' ')]:L,w=Math.min(W,Math.max(...two.map(l=>tw(l,1)))+12),h=two.length*10+5,
  x=clamp(q.x-w/2,6,VW-w-6),y0=clamp(q.y-h-5,40,VH-h-40),tx=clamp(q.x,x+8,x+w-8),R=4;let y=y0;/* two talking at once: the second sits above the first, or below it at the top of the screen */
 if(CALLS.length&&!BUBS.length)CALLS.forEach((c,i)=>{const cw=tw(c.a,4)+8;BUBS.push({x:(VW-cw)/2,y:VH*.24+i*30-4,w:cw,h:36})});/* and clear of the big banners */
 for(const b of BUBS)if(x<b.x+b.w+3&&b.x<x+w+3&&y<b.y+b.h+7&&b.y<y+h+7){y=b.y-h-7;if(y<40)y=b.y+b.h+7}BUBS.push({x,y,w,h});
 hx.beginPath();hx.moveTo(x+R,y);hx.arcTo(x+w,y,x+w,y+h,R);hx.arcTo(x+w,y+h,x,y+h,R);hx.lineTo(tx+4,y+h);hx.lineTo(tx,y+h+5);hx.lineTo(tx-4,y+h);hx.arcTo(x,y+h,x,y,R);hx.arcTo(x,y,x+w,y,R);hx.closePath();
 hx.fillStyle='rgba(255,255,255,.96)';hx.fill();hx.lineWidth=1.5;hx.strokeStyle='#1a1020';hx.stroke();hx.lineWidth=1;
 two.forEach((l,i)=>fitText(l,x+w/2,y+4+i*10,1,w-8,'#1a1020','center',null))}
function panel(x,y,w,h,c,edge){r('rgba(6,4,12,.55)',x+2,y+3,w,h);r(edge||'#0c0814',x-1,y-1,w+2,h+2);r(c||'#1d1530',x,y,w,h);r('rgba(255,255,255,.07)',x,y,w,1)}
function logoText(s,cx,y,px,g0,g1){hx.font=FONT(px);hx.textAlign='center';hx.textBaseline='top';hx.lineJoin='round';
 hx.lineWidth=px*.3;hx.strokeStyle='#1a0e06';hx.strokeText(s,cx,y+px*.07);hx.lineWidth=px*.16;hx.strokeStyle='#3a2208';hx.strokeText(s,cx,y);
 const g=hx.createLinearGradient(0,y,0,y+px);g.addColorStop(0,'#ffffff');g.addColorStop(.45,g0||'#ffd94d');g.addColorStop(1,g1||'#c86010');hx.fillStyle=g;hx.fillText(s,cx,y)}
function bar(x,y,w,h,v,col){r('#0c0814',x-1,y-1,w+2,h+2);r('#2a2038',x,y,w,h);r(col,x,y,w*clamp(v,0,1),h);r('rgba(255,255,255,.25)',x,y,w*clamp(v,0,1),1)}
function hit(x,y,w,h,fn){HIT.push({x,y,w,h,fn})}
function button(s,x,y,w,h,fn,col){panel(x,y,w,h,col||'#3a2a68','#ffd94d');fitText(s,x+w/2,y+(h-FSZ[2])/2-1,2,w-6,'#fff','center');hit(x,y,w,h,fn)}
function portraitAt(id,x,y,s,sel){const p=mug(id);r(sel?'#ffd94d':'#0c0814',x-1,y-1,s+2,s+2);if(p)hx.drawImage(p,x,y,s,s);else r('#2a2038',x,y,s,s)}
const TOAST=[];function toast(s,c){TOAST.push({s,c:c||'#ffd94d',t:3.4});if(TOAST.length>4)TOAST.shift()}

/* ---------------- menus: a stack of panels; the top one has the pad ---------------- */
const MENUS=[];let SCR='title',scrT=0;
function openMenu(m){m.sel=m.sel||0;m.top=0;m.t=0;MENUS.push(m);sfx('ok');return m}
function closeMenu(){const m=MENUS.pop();if(m&&m.onClose)m.onClose();sfx('back')}
function closeAll(){while(MENUS.length){const m=MENUS.pop();if(m.onClose)m.onClose()}}
/* the store's closet row you're on, so you can see yourself in it before you buy */
function tryRow(){const m=MENUS[MENUS.length-1];if(!m||!m.tryOn)return null;const r=rowsOf(m)[m.sel];return r&&r.drip&&typeof DRIPX!=='undefined'?DRIPX[r.drip]:null}
const inPlay=()=>!MENUS.length&&(SCR==='hub'||SCR==='match');
function rowsOf(m){return typeof m.rows==='function'?m.rows():m.rows}
function menuInput(m){if(m.kind==='pick'){pickInput(m);return}const R=rowsOf(m),n=R.length;if(!n)return;
 if(pressed('down')){let i=m.sel;do{i=(i+1)%n}while(R[i].sep&&i!==m.sel);m.sel=i;sfx('move')}
 if(pressed('up')){let i=m.sel;do{i=(i+n-1)%n}while(R[i].sep&&i!==m.sel);m.sel=i;sfx('move')}
 const row=R[m.sel];
 if(row&&row.adj&&(pressed('left')||pressed('right'))){row.on(pressed('left')?-1:1);sfx('move')}
 if(IN.pr.a||IN.pr.start){rowGo(row)}
 else if((IN.pr.back||IN.pr.b)&&m.back!==null){if(m.back)m.back();else closeMenu()}}
function rowGo(row){if(!row||row.sep)return;if(row.dis){sfx('no');if(row.why)toast(row.why,'#e84a5f');return}if(row.on){sfx('ok');row.on(row.adj?1:0)}}
function drawMenu(m,top){if(m.kind==='pick'){drawPick(m,top);return}const R=rowsOf(m),n=R.length;m.sel=clamp(m.sel,0,Math.max(0,n-1));
 const low=m.low&&portrait,side=m.low&&!portrait,W=Math.min(VW-12,side?Math.min(250,VW*.52):330),x=side?VW-W-8:(VW-W)/2,rh=16,head=m.sub?40:28;
 const maxH=(low?VH*.56:VH-16)-head-(m.foot?30:8)-22,vis=Math.max(3,Math.min(n,Math.floor(maxH/rh)));
 if(m.sel<m.top)m.top=m.sel;if(m.sel>=m.top+vis)m.top=m.sel-vis+1;m.top=clamp(m.top,0,Math.max(0,n-vis));
 const H=head+vis*rh+26+(m.foot?26:0),y=low?VH-H-6:Math.max(6,(VH-H)/2);
 if(m.nameMenu&&top){const el=document.getElementById('nameIn'),sr=stage.getBoundingClientRect(),k=sr.width/VW; /* the name box sits in the panel, under OK, not over the title (v0.54) */
  el.style.left=(sr.left+window.scrollX+(x+W/2)*k)+'px';el.style.top=(sr.top+window.scrollY+(y+head+rh+(H-head-rh)/2)*k)+'px';el.style.width=Math.min(320,(W-16)*k)+'px'}
 if(!m.low){hx.fillStyle='rgba(7,5,14,.55)';hx.fillRect(0,0,VW,VH)}
 panel(x,y,W,H,'#1d1530','#ffd94d');r('#2a1e48',x,y,W,head-4);
 fitText(m.title,x+8,y+5,3,W-(m.back===null?16:70),'#ffd94d');if(m.sub)fitText(typeof m.sub==='function'?m.sub():m.sub,x+8,y+23,1,W-16,'#a8a0c0');
 if(m.back!==null&&top){const bw=52;panel(x+W-bw-5,y+4,bw,16,'#3a1420','#e84a5f');ctext('BACK',y+7.5,1,'#fff',null,x+W-bw/2-5);hit(x+W-bw-5,y+1,bw+5,22,()=>{if(m.back)m.back();else closeMenu()})}
 for(let k=0;k<vis;k++){const i=m.top+k,row=R[i];if(!row)break;const ry=y+head+k*rh,sel=i===m.sel&&top;
  if(row.sep){r('#3a2a68',x+8,ry+7,W-16,1);if(row.t)text(row.t,x+10,ry+3,1,'#8d84a8',null);continue}
  if(sel)r('#3a2a68',x+3,ry,W-6,rh-1);if(sel)r('#ffd94d',x+3,ry,2,rh-1);
  const col=row.dis?'#6a6480':row.col||(sel?'#ffffff':'#d8d4e6'),rt=row.r!==undefined?(typeof row.r==='function'?row.r():row.r):'';
  const rw=rt?Math.min(tw(String(rt),2),W*.5):0;
  fitText(typeof row.t==='function'?row.t():row.t,x+10,ry+2.5,2,W-26-rw,col);
  if(rt)fitText(String(rt),x+W-9-(row.adj?8:0),ry+2.5,2,W*.5,row.rc||(row.dis?'#6a6480':'#ffd94d'),'right');
  if(row.adj&&sel){text('<',x+W-rw-26,ry+2.5,2,'#8d84a8',null);text('>',x+W-12,ry+2.5,2,'#8d84a8',null)}
  if(top){if(row.adj){hit(x,ry,W-70,rh,()=>{m.sel=i;rowGo(row)});hit(x+W-70,ry,35,rh,()=>{m.sel=i;if(!row.dis){row.on(-1);sfx('move')}});hit(x+W-35,ry,35,rh,()=>{m.sel=i;if(!row.dis){row.on(1);sfx('move')}})}
   else hit(x,ry,W,rh,()=>{if(row.peek&&m.sel!==i){m.sel=i;sfx('move');return}m.sel=i;rowGo(row)})}}
 if(n>vis){if(m.top>0){text('▲',x+W-14,y+head-9,1,'#ffd94d',null);hit(x+W-40,y+head-12,40,12,()=>{m.sel=Math.max(0,m.top-1)})}
  if(m.top+vis<n){text('▼',x+W-14,y+head+vis*rh,1,'#ffd94d',null);hit(x,y+head+vis*rh-2,W,14,()=>{m.sel=Math.min(n-1,m.top+vis)})}}
 if(top&&m.card)m.card(x,y,W,H);
 const row=R[m.sel],d=row&&(typeof row.d==='function'?row.d():row.d);if(d){const L=wrapPx(d,W-18,1).slice(0,2);L.forEach((s,i)=>text(s,x+9,y+head+vis*rh+6+i*9,1,'#a8a0c0',null))}
 if(m.foot)m.foot(x,y+H-28,W)}
function confirmMenu(title,sub,yes,fn){openMenu({title,sub,rows:[{t:yes,on:()=>{closeMenu();fn()}},{t:'NEVER MIND',on:closeMenu}]})}
function infoMenu(title,lines,then){openMenu({title,rows:lines.map(l=>({t:l[0],r:l[1],col:l[2],d:l[3]})).concat([{sep:1},{t:'OK',on:()=>{closeMenu();if(then)then()}}]),sel:lines.length+1,back:()=>{closeMenu();if(then)then()}})}

/* ---------------- the roster grid (pick one, or draft a few) ---------------- */
function pickMenu(o){return openMenu(Object.assign({kind:'pick',cur:0,got:[]},o))}
function pickGeom(m){const n=m.list.length,cs=VW<380?26:30,cols=Math.max(4,Math.min(n,Math.floor((VW-20)/cs))),rows=Math.ceil(n/cols),gx=(VW-cols*cs)/2,gy=VH-rows*cs-(m.count?30:12);return{n,cs,cols,rows,gx,gy}}
function pickInput(m){if(m.auto&&IN.pr.sp){m.auto();return}const g=pickGeom(m);let c=m.cur;
 if(pressed('right'))c=(c+1)%g.n;if(pressed('left'))c=(c+g.n-1)%g.n;if(pressed('down'))c=Math.min(g.n-1,c+g.cols);if(pressed('up'))c=Math.max(0,c-g.cols);
 if(c!==m.cur){m.cur=c;sfx('move')}
 if(IN.pr.a||IN.pr.start)pickGo(m);else if((IN.pr.back||IN.pr.b)&&m.back!==null){if(m.back)m.back();else closeMenu()}}
function pickGo(m){const id=m.list[m.cur];if(!m.count){sfx('ok');m.on(id);return}
 const k=m.got.indexOf(id);if(k>=0)m.got.splice(k,1);else if(m.got.length<m.count)m.got.push(id);else{sfx('no');return}sfx('ok')}
function drawPick(m,top){const g=pickGeom(m);hx.fillStyle='rgba(7,5,14,.72)';hx.fillRect(0,0,VW,VH);
 const id=m.list[m.cur],c=CHX[id],a=m.attr?m.attr(c):chAttr(c);
 ctext(m.title,6,3,'#ffd94d');if(m.sub)ctext(m.sub,23,1,'#a8a0c0');
 if(m.back!==null&&top){panel(6,5,46,16,'#3a1420','#e84a5f');ctext('BACK',8.5,1,'#fff',null,29);hit(0,0,58,26,()=>{if(m.back)m.back();else closeMenu()})}
 if(m.auto&&top){panel(VW-62,5,56,16,'#3a2a68','#ffd94d');ctext('AUTO',8.5,1,'#fff',null,VW-34);hit(VW-68,0,68,26,m.auto)}
 /* the card */
 const ch=Math.max(70,g.gy-44),cw=Math.min(VW-16,330),cx=(VW-cw)/2,cy=36;panel(cx,cy,cw,ch,'#1d1530',sideCol(c.side));
 const ps=Math.min(ch-10,84);portraitAt(id,cx+5,cy+5,ps);const tx=cx+ps+12,tw_=cw-ps-18;
 fitText(c.n,tx,cy+5,3,tw_,'#fff');fitText(sideName(c.side)+' · '+STYLES[typeOf(c)][0]+' · '+ovrOf(a)+' OVR',tx,cy+22,1,tw_,sideCol(c.side));
 const L=wrapPx(c.tag||'',tw_,1).slice(0,2);L.forEach((s,i)=>text(s,tx,cy+33+i*9,1,'#a8a0c0',null));
 let by=cy+33+L.length*9+3;const half=tw_/2-4;ATTR.forEach((k,i)=>{const bx=tx+(i%2)*(half+8),yy=by+((i/2)|0)*11;if(yy+8>cy+ch)return;text(ATTRN[k].slice(0,3),bx,yy,1,'#d8d4e6',null);bar(bx+24,yy+2,half-46,5,a[k]/99,'#58a8f8');rtext(String(a[k]),bx+half,yy,1,'#ffd94d',null)});
 if(c.su&&by+38<cy+ch)fitText('SUPER: '+c.su.n,tx,by+35,1,tw_,'#ffd94d');
 for(let i=0;i<g.n;i++){const x=g.gx+(i%g.cols)*g.cs,y=g.gy+((i/g.cols)|0)*g.cs,q=CHX[m.list[i]],sel=i===m.cur,got=m.got.includes(m.list[i]);
  portraitAt(m.list[i],x+2,y+2,g.cs-4,sel);r(sideCol(q.side),x+2,y+g.cs-4,g.cs-4,2);if(got){r('rgba(88,208,120,.45)',x+2,y+2,g.cs-4,g.cs-4);ctext('✓',y+g.cs/2-7,3,'#fff',undefined,x+g.cs/2)}
  if(top)hit(x,y,g.cs,g.cs,()=>{if(m.cur===i||m.count){m.cur=i;pickGo(m)}else{m.cur=i;sfx('move')}})}
 if(m.count){const ok=m.got.length===m.count;button(ok?m.go||'GO':'PICK '+(m.count-m.got.length)+' MORE',VW/2-70,VH-25,140,20,()=>{if(ok){sfx('ok');m.on(m.got.slice())}else sfx('no')},ok?'#1e6a3a':'#2a2038');if(ok&&IN.pr.sp){sfx('ok');m.on(m.got.slice())}}
 else if(top&&ch>96){button('PICK '+c.n,cx+cw-126,cy+ch-25,120,20,()=>pickGo(m),'#1e6a3a')}}

/* ---------------- who are you ---------------- */
function whoMenu(first){openMenu({title:'WHO ARE YOU?',sub:'Take a face off the roster, or build your own.',back:first?null:undefined,rows:[
 {t:'PICK FROM THE ROSTER',d:'Forty faces from Pocket Lantern and Mistake Bay. Their supers come with them.',on:()=>pickMenu({title:'THE ROSTER',sub:'Pocket Lantern on top. Their opposites underneath.',list:ROSTER().map(c=>c.id),cur:Math.max(0,ROSTER().findIndex(c=>c.id===S.ch)),
   on:id=>{S.ch=id;S.side=CHX[id].side;if(!S.name)S.name=CHX[id].n.slice(0,10);save();closeAll();toast('YOU ARE '+CHX[id].n);firstStop()}})},
 {t:'BUILD YOUR OWN',col:'#58d078',d:'Height, weight, type, a signature, where you came from. What you build is how far you can go.',on:()=>creator()}]})}
function askName(then){const el=document.getElementById('nameIn');el.value=S.name||'';el.style.display='block';el.placeholder='TAP TO TYPE';
 const done=()=>{S.name=el.value.toUpperCase().replace(/[^A-Z0-9 .'-]/g,'').trim().slice(0,10)||'ROOKIE';el.style.display='none';el.onkeydown=null;el.style.left=el.style.top=el.style.width='';if(MENUS.length&&MENUS[MENUS.length-1].nameMenu)MENUS.pop();save();if(then)then()};
 el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done()}};try{el.focus()}catch(e){}
 openMenu({title:'YOUR NAME',sub:'Up to ten letters.',low:true,nameMenu:1,back:done,rows:[{t:'OK',on:done}]})}
let SHOW=null; /* a character standing for the camera behind a menu */

/* ---------------- the lot: a walk-around lobby on the pond, like the Block and the Corner ---------------- */
const STN=[
 {id:'s3',n:'PICK-UP 3 ON 3',host:'june',x:-104,z:-52,c:'#58d078'},{id:'r3',n:'RUCKUS',host:'beef',x:-62,z:-56,c:'#e84a5f'},{id:'l1',n:'THE LADDER',host:'glenn',x:-20,z:-58,c:'#8a78d8'},
 {id:'so',n:'DRILLS',host:'merv',x:22,z:-58,c:'#58a8f8'},{id:'link',n:'THE LINK',host:'cache',x:64,z:-56,c:'#58d8b0'},{id:'board',n:'THE BOARD',host:'pappy',x:104,z:-52,c:'#ffd94d'},
 {id:'locker',n:'LOCKER ROOM',host:'mama',x:-70,z:52,c:'#f078a8'},{id:'cup',n:'THE CUP',host:'elder',x:0,z:56,c:'#ffd94d'},{id:'shop',n:'PRO SHOP',host:'vern',x:70,z:52,c:'#e88020'},
 {id:'xbar',n:'CROSSBAR',host:'brick',x:128,z:-30,c:'#ff8a3a'}];
const HOSTSAY={elder:'I REMEMBER THE FIRST CUP. IT WAS A BUCKET.',june:'NOBODY TOUCH MY SEEDS. OR MY PUCKS.',beef:'WOOF. (NO WHISTLE.)',glenn:'SIX RUNGS. I AM THE LAST ONE. TEMPORARILY.',merv:'HELLO, SMALL ONE. FIVE TRIES.',cache:'IT IS NOT STEALING. IT IS MATCHMAKING.',pappy:'THIS WAS THREE TENTS AND A POND.',mama:'I HAVE BEEN UP SINCE 4. LACE UP.',vern:'TWO STARS. CASH ONLY.'};
let HUBN=null; /* the station you are standing at */
function enterHub(){SCR='hub';scrT=0;closeAll();XB.on=0;SLED.on=0;if(S.cup&&S.cup.live){S.cup=null;save();toast('YOU WALKED OUT OF THE CUP','#e84a5f')}if(S.pc&&S.pc.live){const P=S.pc;P.live=0;P.out=1;const o=pcOpp(P);(P.res[P.r]=P.res[P.r]||[]).push({a:0,b:o,w:o,sa:0,sb:5});while(!P.done)pcRound(P);save();toast('YOU WALKED OUT OF THE CLASSIC','#e84a5f')}ensureDaily();weekS();const me=myCh();
 startMatch({mode:'hub',tier:0,teams:[[{ch:me,attr:myAttr(),human:'local',stick:S.stick,celly:CELLYS.findIndex(c=>c.id===S.celly),name:S.name||me.n,juice:100}],[]],goalies:[null,null]});
 GM.phase='live';GM.ev.length=0;CALLS.length=0;BOOTHQ=null;music(jukeOf('hub'));const y=GM.P[0];y.x=0;y.z=30;GM.puck.x=10;GM.puck.z=20;y.land=0;SHORE.ic=0;{const d=STN.find(s=>s.id===HUBD),e=BANKSPOT.find(s=>s.id===HUBD);if(d){y.x=d.x*.8;y.z=d.z*.62;y.yaw=Math.atan2(-y.x,-y.z);GM.cam.x=y.x;GM.cam.z=y.z;GM.cam.yaw=y.yaw;GM.cam.init=0}
  else if(e){y.land=1;y.x=e.x;y.z=e.z-(e.crib?4:10);y.yaw=3.1416;SHORE.ic=e.crib?1:0;GM.cam.yaw=y.yaw;GM.cam.init=0}}
 const rk=rankOf(S.rep);if(rk>S.seenRank){S.seenRank=rk;save()}msgCheck();netWhere('hub')}
function hubStep(dt){matchStep(dt);const y=GM.P[0];shoreStep(dt,y);HUBN=null;let bd=19;xbStep(dt,y);if(XB.on||SLED.on||ACT.on){}else if(!y.land){for(const s of STN){const d=hyp(y.x-s.x,y.z-s.z);if(d<bd){bd=d;HUBN=s}}}else HUBN=spotNear(y);
 SHORE.near=HUBN||XB.on||SLED.on||ACT.on?null:shoreTalk(y);bankStep(dt,y);
 if(HUBN||MENUS.length||y.land||XB.on)regRelease();else regNear(y);
 if(!MENUS.length){if(HUBR&&IN.pr.a){regChallenge(HUBR.i)}else if(HUBN&&IN.pr.a){openStation(HUBN.id)}else if(IN.pr.start||IN.pr.back){if(XB.on)xbStop('CHALLENGE OVER');hubMenu()}}
 netHub(dt)}
function openStation(id){if(BANKSPOT.some(s=>s.id===id)){openSpot(id);return}sfx('ok');HUBD=id;if(id==='s3'||id==='r3')setupMenu(id);else if(id==='l1')ladderMenu();else if(id==='so')drillsMenu();
 else if(id==='link')linkMenu();else if(id==='cup')cupMenu();else if(id==='board')boardMenu();else if(id==='locker')lockerMenu();else if(id==='shop')shopMenu();else if(id==='xbar')xbMenu()}
function hubMenu(){openMenu({title:'THE POND',sub:'Skate up to anybody, or go straight there.',rows:[{t:'TAKE THE COAST',col:'#ffd94d',r:(()=>{const b=coastBack();return b&&!b.done&&coastS().h[b.i]?'THEY WANT ONE BACK':coastN()+' / '+CREWS.length})(),d:'Seven crews hold the rinks. Take them, one at a time, and keep what their captains know.',on:()=>{closeMenu();coastMenu()}},{t:'MY SKATER',col:'#58d078',r:mpOn()?ovrOf(myAttr())+' OVR':'BUILD ONE',d:mpOn()?mpName(S.mp):'Your own, from the skates up: size, type, ceilings, a signature.',on:()=>{closeMenu();mySkater()}},{t:'MESSAGES',col:'#9ff5ff',r:msgNew()?msgNew()+' NEW':'',on:()=>{closeMenu();msgMenu()}},{t:'THE ROAD',col:'#ffd94d',r:roadWait()?roadWait()+' WAITING':roadS().at+' / '+ROAD.length,rc:roadWait()?'#58d078':'#a8a0c0',d:'A hundred steps. Every one pays, and a lot of them are something new to do.',on:()=>{closeMenu();roadMenu()}},{t:'EVERYTHING YOU CAN EARN',col:'#9ff5ff',r:collPct()+'%',d:'All of it in one place, and where it comes from.',on:earnMenu},{t:'TWO PLAYERS',col:'#58d8ff',r:padsNow().length>1?padsNow().length+' PADS':'',d:'One screen. 1 on 1, 2 on 2, 3 on 3. Press A on the other pad.',on:()=>{closeMenu();duoMenu()}}].concat(STN.map(s=>({t:s.n,on:()=>{closeMenu();openStation(s.id)}})).concat([{t:'GO HOME',d:'Straight to your crib, on the bank.',on:()=>{closeAll();goHome()}},{t:'ON THE BANK',d:'The store, the bench, the Shack, the fishing hole.',on:()=>openMenu({title:'ON THE BANK',rows:[['road','THE ROAD SIGN'],['store','CORNER STORE'],['bench','THE BENCH'],['shack','THE SHACK'],['hill','THE HILL'],['classic','THE POND CLASSIC'],['fish','ICE FISHING'],['market','NIGHT MARKET']].concat(yardOn()?[['pad','THE BACK YARD']].filter(()=>cribHas('yd_pad')).concat(cribHas('yd_fire')?[['fire','THE FIRE PIT']]:[]):[]).map(([id,n])=>({t:n,on:()=>{closeAll();goSpot(id)}}))})},{t:'EMOTES',on:emoteMenu},{t:'FREE SKATE',on:()=>{closeMenu();startGame({mode:'fs',tier:S.tier})}},{t:'THE COUCH',col:'#ffd94d',d:'Local play: up to four on one screen, a pad each (the keyboard counts).',on:couchMenu},{t:'YOUR LINE',on:homiesMenu},{t:'THE MOVES',on:movesMenu},{sep:1},{t:'OPTIONS',on:optionsMenu},{t:'HOW TO PLAY',on:howMenu}]))})}
function hubRefl(){const y=GM.P[0];SKALE=SKS;for(const s of STN){const hc=CHX[s.host];drawSkater({id:'st'+s.id,ch:skCh(hc,'st0'),x:s.x,z:s.z,yaw:Math.atan2(y.x-s.x,y.z-s.z),st:'stand',t:time,spd:0,nowpn:1},{noshadow:1})}
 if(!y.land)drawSkater({id:y.id,ch:skCh(y.ch,y.stick),x:y.x,z:y.z,yaw:y.yaw,st:y.st,t:y.t,dur:y.dur,chg:y.chg,dk:y.dk,celly:y.celly,spd:hyp(y.vx,y.vz),em:y.em},{noshadow:1});SKALE=1}
function drawHub(){const y=GM.P[0];matchCam();frameBegin();const inC=SHORE.inCrib;drawRink({plain:false,refl:hubRefl,cuts:1,gates:1,inCrib:inC});if(FOOTS)decalDraw(FOOTS,false);if(!y.land)iceFx(y,1);drawShorePeople(inC);drawBank(inC);drawXB();SKALE=SKS;
 for(const s of STN){const hc=CHX[s.host];mPush();mT(s.x,.3,s.z);mS(11,1,11);draw(MESH.ring,{c:hex(s.c),unlit:true});mPop();
  drawSkater({id:'st'+s.id,ch:skCh(hc,'st0'),x:s.x,z:s.z-sgn(s.z)*0,yaw:Math.atan2(y.x-s.x,y.z-s.z),st:'stand',t:time,spd:0,nowpn:1});sprite(s.x,3,s.z,22,hex(s.c),s===HUBN?.5:.22,true)}
 for(const p of NET.hubPeers()){drawSkater({id:'np'+p.peer,ch:skCh(p.ch,'st0'),x:p.x,z:p.z,yaw:p.f,st:'skate',t:time,land:onIce(p.x,p.z)?0:1});mPush();mT(p.x,.3,p.z);mS(6.4,1,6.4);draw(MESH.ring,{c:[.6,.6,1],unlit:true});mPop()}
 draw(wm2().back);draw(wm2().front);if(!inC)coastFlags(1);drawRegulars(y);trailFx(y,ADT);drawGfx();
 mPush();mT(y.x,.3,y.z);mS(7.6,1,7.6);draw(MESH.ring,{c:[1,.85,.3],unlit:true});mPop();
 drawSkater({id:y.id,ch:skCh(y.ch,y.stick),x:y.x,y:(y.y||0)+(SLED.on?.9:0),z:y.z,pitch:sledPitch(y),yaw:y.yaw,st:y.st,t:y.t,dur:y.dur,chg:y.chg,dk:y.dk,celly:y.celly,spd:hyp(y.vx,y.vz),land:y.land,em:y.em,seat:y.seat,fall:y.fall});drawPuck();SKALE=1;frameEnd()}
/* the playtest readout: frames, both sticks, the DEKE state and the last few things the game recognised, so a thumb can be checked against what it meant */
const PT={f:0,t0:0,fps:0,lo:[],sk:null,mv:null,skT:-1};
function ptHud(G,y){const now=performance.now();PT.f++;if(now-PT.t0>500){PT.fps=Math.round(PT.f*1000/(now-PT.t0));PT.f=0;PT.t0=now}
 if(y){const k=G.puck.sT;if(y.lastSk&&k!==PT.skT&&G.puck.shooter===y){PT.skT=k;PT.lo.unshift(y.lastSk==='ONE-TIMER'&&y.otShow>0?'OT '+(y.otG||''):y.lastSk)}if(y.mvShowT>0&&y.mvName!==PT.mv){PT.mv=y.mvName;PT.lo.unshift(y.mvName)}if(y.mvShowT<=0)PT.mv=null;PT.lo.length=Math.min(PT.lo.length,4)}
 const R=RSG,f=n=>(n<0?'-':'+')+Math.abs(n).toFixed(1),w=stickWorld(),dk=IN.cur.sp?'HELD':GM.t<R.dkArm?'ARMED':'-',x=6,yy=VW<420?58:28;
 panel(x,yy,128,46,'rgba(10,6,24,.82)','#7de3ff');const L=[['FPS '+PT.fps+'  '+innerWidth+'x'+innerHeight+(IN.touch?' TOUCH':KP(' KEYS',' PAD')),PT.fps<45?'#e84a5f':'#58d078'],['MOVE '+f(w[0])+' '+f(w[1])+'  STK '+f(IN.rx||0)+' '+f(IN.ry||0),'#d8d4e6'],phone()?['SHOOT '+(IN.cur.b?'HELD':'-')+(y&&y.st==='wind'?' WIND '+Math.round(y.chg*100)+'%':'')+'  SWIPE '+(TS.lsw||'-'),'#9ff5ff']:['DEKE '+dk+'  PATH '+(R.path.join('')||'-')+(R.w?' WOUND':''),'#9ff5ff'],['LAST '+(PT.lo.join(' < ')||'-'),'#ffd94d']];
 L.forEach((l,i)=>fitText(l[0],x+4,yy+4+i*10,1,120,l[1]))}
/* a label under a skater's ring */
/* v0.71 the names are collected, then placed: yours first, then the carrier, your mates, theirs. One that would land on another steps down a line; if there is
   still no room it is left off (the ring says whose side he's on) */
const LOWT=[];
function lowFlush(){LOWT.sort((a,b)=>a.pr-b.pr);const done=[];for(const t of LOWT){const w=tw(t.s,1)/2+2,hit=y=>done.some(o=>Math.abs(o.x-t.x)<o.w+w&&Math.abs(o.y-y)<9);const y=(t.pr>1?[0,9.5]:[0,9.5,19,-9.5,28.5]).map(o=>t.y+o).find(v=>v<=VH-10&&!hit(v));if(y===undefined&&t.pr)continue;if(y===undefined){done.push({x:t.x,y:t.y,w});ctext(t.s,t.y,1,t.col,undefined,t.x);continue}
  done.push({x:t.x,y,w});ctext(t.s,y,1,t.col,undefined,t.x)}LOWT.length=0;BUBS.length=0}
function tagLow(s,x,z,col,pr){const p=project(x,0,z),q=project(x,0,z+7);if(!p||p.x<-40||p.x>VW+40)return;const hw=tw(s,1)/2+3,yy=Math.min(VH-12,Math.max(p.y,q?q.y:p.y)+3);LOWT.push({s,x:clamp(p.x,hw,VW-hw),y:yy,col,pr:pr||0})}
function tag(s,x,y,z,col,sz){const p=project(x,y,z);if(!p||p.x<-40||p.x>VW+40)return;const hw=tw(s,sz||1)/2+3;ctext(s,Math.max(p.y,34),sz||1,col,undefined,clamp(p.x,hw,VW-hw))}
function hudTop(){const rk=rankOf(S.rep),nx=RANKS[rk+1],me=myCh();panel(5,5,128,30,'rgba(29,21,48,.85)',sideCol(S.side));portraitAt(me.id,7,7,26);
 fitText(S.name||me.n,37,7,2,92,'#fff');fitText(RANKS[rk][0]+(S.title?' · '+myTitle():''),37,18,1,56,'#ffd94d',undefined,null);rtext(S.hc+' HC',130,18,1,'#58d078',null);
 bar(37,29,93,3,nx?(S.rep-RANKS[rk][1])/(nx[1]-RANKS[rk][1]):1,'#7de3ff')}
function drawHubHud(){hudTop();{const e=dayEv();text('TODAY: '+e.n,7,38,1,'#7de3ff')}const yy0=GM.P[0];if(!ACT.on)drawBankHud(yy0);xbHud(yy0);if(!SHORE.inCrib&&!ACT.on)for(const s of STN)tag(s.n,s.x,25,s.z,s===HUBN?'#ffffff':s.c,s===HUBN?2:1);
 for(const s of BANKSPOT){if(ACT.on||s.id==='fish'&&FSH.on||!!s.crib!==SHORE.inCrib||s.need&&!cribHas(s.need)||s.id==='mirror'&&s!==HUBN)continue;tag(s.n,s.x,s.crib?18:25,s.z+(s.crib?4:0),s===HUBN?'#ffffff':s.c,s===HUBN?2:1)}
 if(!SHORE.inCrib){tag((S.name||myCh().n)+'\'S CRIB',-130,45,168,'#ffd94d',1);for(const g of GATES)tag(yy0.land?'TO THE ICE':'TO THE BANK',g,27,RZ,'#a8c8ff',1)}if(HUBR){const q=lapsOf(HUBR.i);tag('1 ON 1',q.x,25,q.z,'#58d078',2)}
 for(const p of NET.hubPeers())tag(p.n,p.x,23,p.z,'#a8c8ff',1);if(MORT.on&&CHX.mort)tag('MORT · FLOODING',MORT.x,25,MORT.z,'#9ff5e8',1);
 if(!MENUS.length){if(!IN.touch&&!document.body.classList.contains('touch')){panel(VW-50,5,45,16,'#3a2a68','#ffd94d');ctext('MENU',8.5,1,'#fff',null,VW-27.5);hit(VW-56,0,56,26,hubMenu)}
  if(HUBN&&!FSH.on){const w=Math.min(VW-20,250),x=(VW-w)/2,yy=VH-50;panel(x,yy,w,38,'rgba(29,21,48,.92)',HUBN.c);fitText(HUBN.n,x+8,yy+4,3,w-70,'#fff');fitText(spotSay(HUBN),x+8,yy+24,1,w-16,'#a8a0c0');
   panel(x+w-56,yy+4,50,17,'#1e6a3a','#58d078');ctext(IN.touch?'TAP':KP('A / K','A'),yy+8,1,'#fff',null,x+w-31);hit(x,yy,w,38,()=>openStation(HUBN.id))}
  else if(HUBR){const R=HUBR.R,c=CHX[R.id],rc=regRec(R.id),w=Math.min(VW-20,270),x=(VW-w)/2,yy=VH-50;panel(x,yy,w,38,'rgba(29,21,48,.92)','#58d078');
   fitText(c.n+(rc[0]+rc[1]?'  '+rc[0]+'-'+rc[1]:''),x+8,yy+4,3,w-76,'#fff');fitText(c.n+': '+R.say,x+8,yy+24,1,w-16,'#a8a0c0');
   panel(x+w-64,yy+4,58,17,'#1e6a3a','#58d078');ctext(IN.touch?'TAP: GO':KP('A / K','A'),yy+8,1,'#fff',null,x+w-35);hit(x,yy,w,38,()=>regChallenge(HUBR.i))}
  else if(SHORE.near){const B=SHORE.near,c=CHX[B.id],L=jobLine(B.id),w=Math.min(VW-20,290),x=(VW-w)/2,yy=VH-44;panel(x,yy,w,32,'rgba(29,21,48,.85)',L.b?'#ffd94d':'#a8c8ff');fitText(c.n,x+8,yy+4,2,w-(L.b?80:16),'#fff');fitText(L.s,x+8,yy+19,1,w-16,'#a8a0c0');
   if(L.b){panel(x+w-74,yy+3,68,14,'#1e6a3a','#58d078');ctext(L.b+(IN.touch?'':KP(' · K',' · A')),yy+6,1,'#fff',null,x+w-40);hit(x,yy,w,32,()=>jobTalk(B.id))}}
  else if(actHud()){}
  else if(FSH.on){}
  else if(yy0.sled)ctext(IN.touch?'STEER WITH THE LEFT STICK. MIND THE VAN.':'STEER LEFT AND RIGHT. MIND THE VAN.',VH-22,1,'#e8e4f5');
  else if(XB.on)ctext('WIND IT UP LONGER, IT GOES HIGHER. LET GO ON THE GOLD LINE.',VH-22,1,'#e8e4f5');
  else if(yy0.st==='emote')ctext('MOVE TO STOP',VH-22,1,'#e8e4f5');
  else if(scrT<9)ctext(yy0.land?(IN.touch?'A ! MEANS THEY NEED A HAND. THROW: SNOWBALLS. GATES: BACK TO THE ICE.':KP('A ! MEANS THEY NEED A HAND. J THROWS SNOWBALLS. THE GATES GO BACK ON THE ICE.','A ! MEANS THEY NEED A HAND. X THROWS SNOWBALLS. THE GATES GO BACK ON THE ICE.')):'SKATE UP TO SOMEBODY. OR HIT MENU. THE GATES LEAD OFF THE ICE.',VH-22,1,'#e8e4f5')}}

/* ---------------- setting up a game ---------------- */
const BETS=[0,50,100,250,500];
function pool(side,not){return ROSTER().filter(c=>c.side===side&&!not.includes(c.id)&&c.id!=='thorn'&&c.id!=='merv')}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function tAttr(c,add){const a=chAttr(c);for(const k of ATTR)a[k]=clamp(Math.round(a[k]+add),30,99);return a}
function mySpec(o){const me=myCh(),a=myAttr();let juice=0;if(o&&o.boost>=0){const b=BOOSTS[o.boost];if(b.k==='juice')juice=b.v;else a[b.k]=clamp(a[b.k]+b.v,30,99)}if(cribHas('cr_kettle'))juice=Math.max(juice,25);{const q=o&&o.mode!=='fs'&&o.mode!=='hub'&&pocketSnack();if(q)a[q.k]=clamp(a[q.k]+q.v,30,99)}
 return{ch:me,attr:a,human:'local',stick:S.stick,celly:Math.max(0,CELLYS.findIndex(c=>c.id===S.celly)),name:S.name||me.n,juice}}
const aiStick=c=>STICKS[1+hashS(c.id)%5].id;
/* v0.80 each side has two and either might turn up. Yours is whoever you asked for, if he isn't out skating */
const goalieFor=(side,not)=>{const L=(side==='PL'?['thorn','elder']:['merv','pappy']).filter(i=>!not.includes(i)),w=side===S.side&&S.gkp;return w&&L.includes(w)?w:L.length?L[(Math.random()*L.length)|0]:side==='PL'?'thorn':'merv'};
function startGame(o){const md=MODES[o.mode],T=TIERS[o.tier||0],me=myCh(),os=S.side==='PL'?'MB':'PL',DF=DIFFS[o.diff===undefined?1:o.diff];
 const cost=(o.bet||0)+(o.boost>=0?BOOSTS[o.boost].cost:0);S.hc-=cost;
 const A=[mySpec(o)],B=[];{const q=o.mode!=='fs'&&o.mode!=='hub'&&pocketSnack();if(q){S.pocket=null;save();toast(q.n+' · DOWN THE HATCH','#ff8a3a')}}let gl=[null,null];
 if(o.mode==='dr'){const D=drillOf(o.drill);if(D.merv){const f=CHX[me.id==='merv'?'thorn':'merv'];A.push({ch:f,attr:tAttr(f,T.ovr),stick:aiStick(f)})}if(D.mate){const f=CHX[me.id==='june'?'erin':'june'];A.push({ch:f,attr:tAttr(f,8),stick:aiStick(f)})}if(D.foes){const P=shuffle(pool(os,[]));for(let i=0;i<D.foes;i++){const c=P.pop();B.push({ch:c,attr:tAttr(c,T.ovr),stick:aiStick(c),celly:0})}}gl=[null,D.goalie?goalieFor(os,[]):null]}
 else if(o.mode==='so'||o.mode==='fs'){gl=[null,goalieFor(os,[])]}
 else{for(const id of(o.mates||[]))A.push({ch:CHX[id],attr:tAttr(CHX[id],T.ovr*.5+hmLv(id)*2),stick:aiStick(CHX[id])});
  const ov=(o.crew!==undefined?CREWS[o.crew].ovr:o.lad!==undefined?LADOVR[o.lad]:T.ovr+(o.cup!==undefined?o.cup*3:0))+DF[3];let cap=o.cap?CHX[o.cap]:o.lad!==undefined?CHX[LADDER[S.side][o.lad]]:(me.opp&&CHX[me.opp]&&!CHX[me.opp].cut?CHX[me.opp]:null);
  const P=shuffle(pool(os,cap?[cap.id]:[]));if(o.foes)for(const id of o.foes.slice().reverse())P.push(CHX[id]);if(!cap)cap=P.pop();B.push({ch:cap,attr:tAttr(cap,ov+2),stick:aiStick(cap),celly:hashS(cap.id+'c')%CELLYS.length});
  while(B.length<md.size){const c=P.pop();B.push({ch:c,attr:tAttr(c,ov),stick:aiStick(c),celly:hashS(c.id+'c')%CELLYS.length})}
  gl=[goalieFor(S.side,A.map(s=>s.ch.id)),goalieFor(os,B.map(s=>s.ch.id))];
  /* v0.41 one spare a side, over the boards by the gate, in 3-on-3 */
  if(md.size>=3&&A.length>=3&&o.mode!=='hub'){const on=A.concat(B).map(s=>s.ch.id),sa=shuffle(pool(S.side,on.concat([gl[0]]))).pop(),sb=P.filter(c=>c.id!==gl[1]&&!on.includes(c.id)&&(!sa||c.id!==sa.id)).pop();
   o.spares=[sa?{ch:sa,attr:tAttr(sa,T.ovr*.5+hmLv(sa.id)*2),stick:aiStick(sa)}:null,sb?{ch:sb,attr:tAttr(sb,ov),stick:aiStick(sb),celly:hashS(sb.id+'c')%CELLYS.length}:null]}}
 closeAll();SCR='match';scrT=0;CALLS.length=0;BOOTHQ=null;LASTCFG=o;
 startMatch({mode:o.mode,tier:o.tier||0,teams:[A,B],goalies:gl,spares:o.spares,bet:o.bet||0,lad:o.lad,cup:o.cup,pc:o.pc,diff:o.diff,drill:o.drill,mates:o.mates,pond:o.pond,crew:o.crew,back:o.back});if(o.crew!==undefined)GM.ai=CREWS[o.crew].ai;GM.ai*=DF[1];GM.pay=DF[2];if(o.foes||(md.half&&B[0]))GM.names=[(S.name||me.n).slice(0,10),B[0].ch.n.slice(0,10)];save();netWhere('game')}
let LASTCFG=null;
function ladderMenu(){const L=LADDER[S.side],i=Math.min(S.ladder,5),done=S.ladder>=6;
 openMenu({title:'THE LADDER',sub:'One on one, and the goalies. First to 3, win by 2.',rows:L.map((id,k)=>({t:(k+1)+'. '+CHX[id].n,r:k<S.ladder?'BEATEN':k===i&&!done?'NEXT':'',dis:k>i,rc:k<S.ladder?'#58d078':'#ffd94d',d:CHX[id].tag,why:'BEAT THE RUNG BELOW FIRST',on:()=>{closeAll();startGame({mode:'l1',tier:Math.min(3,(k/2)|0),lad:k})}})),sel:i})}
/* ---------------- locker room, shop, board ---------------- */
function lockerMenu(){openMenu({title:'LOCKER ROOM',sub:()=>(S.name||myCh().n)+' · '+ovrOf(myAttr())+' OVR · '+S.hc+' HC',rows:()=>{const a=myAttr(),mp=mpOn(),cp=mp&&mpCaps(S.mp),ba=mp&&mpAttr();return ATTR.map(k=>{const l=S.up[k],c=upCost(l),mx=l>=10;
   return{t:ATTRN[k]+' '+a[k]+(mp?a[k]-ba[k]>0?'  GEAR +'+(a[k]-ba[k]):'':l?'  +'+l*3:''),d:perkText(k,l)+(mp?' '+ba[k]+' of a ceiling of '+cp[k]+'. Step '+l+' of 10.':mx?'':' Now +'+l*3+' of +30.'),r:mx?mp?'CEILING':'MAXED':mp?'STEP '+(l+1)+' · '+c+' HC':'+3 · '+c+' HC',dis:!mx&&S.hc<c,why:'NOT ENOUGH HC',rc:mx?'#8d84a8':'#58d078',on:()=>{if(mx){sfx('no');return}S.hc-=c;S.up[k]++;sfx('buy');save();{const i=PERKL.indexOf(S.up[k]);if(i>=0)toast(ATTRN[k]+' PERK: '+BADGE[PERKS[k][i]].n+' +1','#9ff5ff')}homeTrophies()}}}).concat([{sep:1},
  {t:mpOn()?'MY SKATER':'BUILD YOUR SKATER',col:'#ffd94d',r:mpOn()?mpName(S.mp):'NEW',d:mpOn()?'Your build, your ceilings, and starting over.':'Height, weight, type, a signature, where you came from. HC, Respect and gear all stay.',on:()=>{closeMenu();mySkater()}},
  {t:'STICK',r:ITEM[S.stick].n,adj:1,on:d=>{const O=STICKS.filter(s=>S.owned.includes(s.id));S.stick=O[(O.findIndex(s=>s.id===S.stick)+d+O.length)%O.length].id;save();refreshMe()},d:buffTxt(ITEM[S.stick])},
  {t:'CELLYS AND EMOTES',col:'#f078a8',r:S.owned.filter(i=>i.startsWith('ce')).length+' + '+emoMine().length,d:'Every animation there is, with a look at each. Buy some, earn the rest.',on:movesOwnMenu},
  {t:'TITLE',col:'#e8e4f5',r:myTitle(),d:'The line under your name.',on:titlesMenu},
  {t:'CELLY',r:ITEM[S.celly].n,adj:1,on:d=>{const O=CELLYS.filter(s=>S.owned.includes(s.id));S.celly=O[(O.findIndex(s=>s.id===S.celly)+d+O.length)%O.length].id;save();refreshMe();const y=GM.P[0];y.st='celeb';y.t=0;setTimeout(()=>{if(y.st==='celeb')y.st='skate'},1300)}},
  {t:'PERSONALITY',col:'#ffd94d',r:S.pers&&PERSNX[S.pers]?PERSNX[S.pers].n:'NONE',d:'Who you are out there. From GOT NEXT, ON TWO and the fighter. Free to change.',on:persMenu},
  {t:'ICE INSTINCTS',col:'#9ff5e8',r:(()=>{gearS();return S.ins.eq.length+' / '+insSlots()+' ON'})(),d:'The cast each play to one. Learn theirs and put on up to two (three at CERTIFIED).',on:insMenu},
  {t:'MASTERY',col:'#c08aff',r:(()=>{const t=typeOf(myCh());return STYLES[t][0]+' '+mstLv(t)+' / 10'})(),d:'Ten steps for each type of skater. You climb by playing like one.',on:mastMenu},
  {t:'RINK SMARTS',col:'#9ff5ff',r:(()=>{smartsInit();const n=Object.values(S.bp).reduce((a,b)=>a+b,0);return n?n+' PTS TO SPEND':Object.values(S.bd).filter(Boolean).length+' BADGES'})(),d:'Badges, from GOT NEXT. Games earn XP in Finishing, Hands, Playmaking and Defense; points buy tiers.',on:badgesMenu},
  {t:'CHANGE PLAYER',d:'Your HC, Respect and upgrades stay with you.',on:()=>whoMenu()},{t:'RENAME',on:()=>askName(refreshMe)}])}})}
function refreshMe(){if(SCR==='hub'&&GM){const y=GM.P[0];y.stick=S.stick;y.celly=Math.max(0,CELLYS.findIndex(c=>c.id===S.celly));y.name=S.name||y.ch.n;y.attr=myAttr()}}
const buffTxt=s=>{const b=Object.keys(s.buff||{});if(s.pl)return PLTXT[s.pl].join(' ').replace(/\.$/,'');return b.length?b.map(k=>'+'+s.buff[k]+' '+ATTRN[k]).join(', '):'No frills.'};
function shopMenu(){const rk=()=>rankOf(S.rep),row=it=>{const own=S.owned.includes(it.id),lock=!own&&(it.need&&!S.ach[it.need]||it.road||it.rank>rk());return{t:it.n,r:own?'OWNED':it.need&&!S.ach[it.need]?it.needT:it.road?'ROAD '+it.road:lock?RANKS[it.rank][0]:price(it)+' HC',rc:own?'#8d84a8':lock?'#e84a5f':'#58d078',dis:own||lock||S.hc<price(it),why:own?'YOU OWN IT':it.need&&!S.ach[it.need]?it.needT+' FIRST':it.road?'STEP '+it.road+' ON THE ROAD':lock?'RANK UP FIRST':'NOT ENOUGH HC',
   d:it.buff?buffTxt(it):'A celebration. Use it in the Locker Room.',on:()=>{S.hc-=price(it);S.owned.push(it.id);if(it.buff)S.stick=it.id;else S.celly=it.id;sfx('buy');save();refreshMe();toast('BOUGHT '+it.n,'#58d078')}}};
 openMenu({title:'PRO SHOP',sub:()=>(dayEv().shop?'30% OFF TODAY':'VERN: "TWO STARS."')+' · YOU HAVE '+S.hc+' HC',rows:()=>[{sep:1,t:'STICKS'}].concat(STICKS.slice(1).map(row),handsRows(),earnRows(),keeperRows(),gearRows(),[{sep:1,t:'CELLYS'}],CELLYS.slice(1).map(row)),sel:1})}
function ensureDaily(){const k=dayKey();if(S.daily&&S.daily.k===k)return;const ids=[];let h=hashS('d'+k);while(ids.length<3){h=Math.imul(h,1103515245)+12345>>>0;const i=(h>>>8)%CONTRACTS.length;if(!ids.includes(i))ids.push(i)}
 const base={};for(const i of ids)base[CONTRACTS[i][1]]=S.life[CONTRACTS[i][1]]||0;S.daily={k,ids,base,done:[0,0,0]};save()}
function checkDaily(){const out=[];if(!S.daily)return out;S.daily.ids.forEach((ci,j)=>{const c=CONTRACTS[ci];if(!S.daily.done[j]&&(S.life[c[1]]||0)-(S.daily.base[c[1]]||0)>=c[2]){S.daily.done[j]=1;S.hc+=c[3];out.push(c)}});return out.concat(weekCheck())}
function checkAch(){achFix();homeCount();const out=[];for(const a of ACH)if(!S.ach[a.id]&&(S.life[a.k]||0)>=a.t){S.ach[a.id]=1;S.hc+=a.hc;out.push(a)}return out.concat(earnCheck())}
function boardMenu(){ensureDaily();openMenu({title:'THE BOARD',sub:()=>pct()+'% OF EVERYTHING DONE',rows:()=>{const R=[{sep:1,t:pct()+' PERCENT'}];for(const p of pctParts())R.push({t:p[0],r:p[1]+' / '+p[2],rc:p[1]>=p[2]?'#58d078':'#ffd94d',d:'Worth '+p[3]+' of the 100.'});{const e=dayEv();R.push({sep:1,t:'TODAY'},{t:e.n,d:e.d,col:'#7de3ff',r:'ALL DAY'})}R.push({sep:1,t:"TODAY'S CONTRACTS"});
  S.daily.ids.forEach((ci,j)=>{const c=CONTRACTS[ci],v=Math.min(c[2],(S.life[c[1]]||0)-(S.daily.base[c[1]]||0));R.push({t:c[0],r:S.daily.done[j]?'PAID':v+'/'+c[2]+' · '+c[3]+' HC',rc:S.daily.done[j]?'#58d078':'#ffd94d'})});
  R.push(...weekRows());const n=ACH.filter(a=>S.ach[a.id]).length;R.push({sep:1,t:'TROPHIES '+n+' / '+ACH.length});
  for(const a of ACH)R.push({t:a.n,r:S.ach[a.id]?'DONE':Math.min(a.t,S.life[a.k]||0)+'/'+a.t,rc:S.ach[a.id]?'#58d078':'#8d84a8',d:a.d+' Pays '+a.hc+' HC.',col:S.ach[a.id]?'#ffd94d':undefined});
  R.push({sep:1,t:'YOUR NUMBERS'});for(const k of[['games','GAMES'],['wins','WINS'],['goals','GOALS'],['ast','ASSISTS'],['hits','CHECKS'],['stl','TAKEAWAYS'],['scraps','SCRAPS WON'],['cups','CUPS'],['classics','POND CLASSICS'],['bestG','MOST GOALS, ONE GAME'],['soBest','SHOOTOUT BEST']])R.push({t:k[1],r:String(S.life[k[0]]||0)});
  R.push({t:'RESPECT',r:S.rep+' · '+RANKS[rankOf(S.rep)][0]});return R},sel:1})}
function optionsMenu(){const CAMN=['FOLLOW YOU','TV (SIDE ON)','HIGH UP-ICE','CLOSE FOLLOW'];openMenu({title:'OPTIONS',rows:()=>[
 {t:'SOUND',r:String(S.set.sfx),adj:1,on:d=>{S.set.sfx=clamp(S.set.sfx+d,0,10);save()}},{t:'MUSIC',r:String(S.set.music),adj:1,on:d=>{S.set.music=clamp(S.set.music+d,0,10);save()}},
 IN.touch?{t:'CONTROLS',r:S.set.tctl===1?'BIG BUTTONS':'SKILL STICK',adj:1,on:()=>{S.set.tctl=S.set.tctl===1?0:1;save()},d:S.set.tctl===1?'SHOOT, PASS, TURBO and SUPER buttons; swipe across SHOOT for dekes.':'Two sticks, like NHL on a pad. Left skates. Right is your stick: flick up to shoot, down then up to slap, side then back for a toe drag (twice for a double), flick at somebody to hit them. DEKE: tap it to arm the moves, hold it to protect the puck, hold it and pull back to skate backwards with it. No puck, hold STANCE to square up.'}:{t:'CONTROLS',r:S.set.ctl===1?'BUTTONS':'TWO STICKS',adj:1,on:()=>{S.set.ctl=S.set.ctl===1?0:1;save()},d:S.set.ctl===1?'SHOOT, PASS and DEKE buttons.':'The right stick is your stick: flick up to shoot, pull back then push up for a slapper, side then back for a toe drag, flick at somebody to hit them. On a phone there is no DEKE button: it is all on the sticks, like NHL.'},
 {t:'LINE CONTROL',r:S.set.line===1?'THE LINE':'YOUR PLAYER',adj:1,on:()=>{S.set.line=S.set.line===1?0:1;save()},d:S.set.line===1?"You're the whole line: you take over whoever gets your pass, and on defense whoever is nearest the puck. PASS without the puck, or tap a teammate, to switch. Your pay and records still follow your own skater.":'You play your own skater all game. Your linemates are the computer.'},
 {t:'CAMERA',r:CAMN[S.set.cam],adj:1,on:d=>{S.set.cam=(S.set.cam+d+4)%4;save()},d:'FOLLOW YOU: behind your skater, looking up the ice at their net. CLOSE FOLLOW: the same, pulled in tight to see the moves. TV and HIGH are the old ones.'},
 {t:'GRAPHICS',r:S.set.gfx===1?'RETRO 240':S.set.gfx===2?'SHARP':'NEXT-GEN',adj:1,on:()=>{S.set.gfx=S.set.gfx===0?2:S.set.gfx===2?1:0;RS=1;NG.lvl=2;layout();save()},d:'NEXT-GEN: real shadows, bloom, film grade and FXAA; it sheds them by itself on a slow phone. SHARP: full resolution, no post. RETRO 240: the old console look.'},{t:'ICE REFLECTIONS',r:S.set.refl!==0?'ON':'OFF',adj:1,on:()=>{S.set.refl=S.set.refl!==0?0:1;save()}},
 {t:'OFFSIDE',r:S.set.offs===0?'OFF':'ON',adj:1,on:()=>{S.set.offs=S.set.offs===0?1:0;save()},d:'Team games: the puck has to cross the blue line before your skaters do. Off for pond rules.'},{t:'TEAM SWEATERS',r:S.set.tsw===0?'OFF':'ON',adj:1,on:()=>{S.set.tsw=S.set.tsw===0?1:0;save()},d:'In team games, if you wear a sweater from the closet your line wears it too, and the other side wears theirs.'},{t:'SCREEN SHAKE',r:S.set.shake?'ON':'OFF',adj:1,on:()=>{S.set.shake^=1;save()}},{t:'FEEL',r:S.set.feel===0?'OFF':'ON',adj:1,on:()=>{S.set.feel=S.set.feel===0?1:0;save();if(S.set.feel)feel('ihit',.8)},d:'Hits on you, hits you land, the post and goals: a flash at the edge of the screen, a buzz on a phone, rumble on a pad.'},{t:'GOAL REPLAYS',r:S.set.rp!==0?'ON':'OFF',adj:1,on:()=>{S.set.rp=S.set.rp!==0?0:1;save()},d:'After a goal, the last few seconds again, slow. Tap to skip. Not online.'},{t:'PLAYTEST HUD',r:S.set.pt?'ON':'OFF',adj:1,on:()=>{S.set.pt^=1;save()},d:'For testing on a phone: frame rate, what both sticks read, DEKE, and the last shot or move the game heard.'},{t:'HAL OUT LOUD',r:S.set.voice?'ON':'OFF',adj:1,on:()=>{S.set.voice^=1;save()},d:"The booth, in your device's own voice."},
 {t:'HICCUPS',r:String((S.errs||[]).reduce((a,e)=>a+(e.n||1),0)),d:(S.errs&&S.errs.length)?'Last: '+S.errs[S.errs.length-1].m+' · '+S.errs[S.errs.length-1].at+' · v'+S.errs[S.errs.length-1].v+'. Press to clear. Tell the developer what it says.':'Nothing has broken. Good.',on:()=>{S.errs=[];save();toast('CLEARED','#58d078')}},{sep:1},{t:'SAVE CODE',d:'Your whole save as text. Keep it somewhere.',on:()=>codeMenu()},{t:'HOW TO PLAY',on:howMenu},
 {t:'START OVER',col:'#e84a5f',on:()=>confirmMenu('START OVER?','Everything goes. HC, Respect, the lot.','WIPE IT',()=>{S=newSave();save();closeAll();SCR='title';scrT=0})}]})}
function codeMenu(){const c=saveCode();openMenu({title:'SAVE CODE',sub:c.length+' characters. Copy it, or paste one in to load.',rows:[
 {t:'COPY MY CODE',on:()=>{try{navigator.clipboard.writeText(c).then(()=>toast('COPIED','#58d078'),()=>toast('COPY BLOCKED HERE','#e84a5f'))}catch(e){toast('COPY BLOCKED HERE','#e84a5f')}}},
 {t:'LOAD A CODE',d:'Paste it in the box, then press Enter.',on:()=>{const el=document.getElementById('nameIn');el.value='';el.maxLength=99999;el.placeholder='PASTE CODE';el.style.display='block';el.style.textTransform='none';try{el.focus()}catch(e){}
   const fin=()=>{el.style.display='none';el.maxLength=10;el.style.textTransform='';el.onkeydown=null};el.onkeydown=e=>{if(e.key==='Enter'){const ok=loadCode(el.value);fin();toast(ok?'SAVE LOADED':'THAT CODE IS NO GOOD',ok?'#58d078':'#e84a5f');if(ok){closeAll();enterHub()}}else if(e.key==='Escape')fin()}}}]})}
function howMenu(){if(PAD()&&twoStick()){movesMenu();return}const B=[['MOVE','LEFT STICK · WASD'],['TURBO (HOLD)','TURBO · SHIFT'],['TOP SHELF','SKATE AT THE NET AS YOU SHOOT'],['ALONG THE ICE','SKATE AWAY AS YOU SHOOT'],['PASS / CALL FOR IT','PASS · K'],['SUPER, WHEN IT GLOWS','SUPER · I'],['CALL A PLAY FOR YOUR LINE','TAP PLAY · 1 2 3'],['DROP TO BLOCK (HOLD)','HOLD POKE · LB + RB · B'],['TIP IT IN','ON THEIR CREASE, HOLD SHOOT']];
 if(twoStick()&&IN.touch)infoMenu('HOW TO PLAY · SKILL STICK',B.slice(0,1).concat([['TURBO / PASS / SUPER','THE BUTTONS'],['THE RIGHT STICK IS YOUR STICK','WHEREVER YOUR THUMB LANDS'],['  STICKHANDLE','HOLD IT LEFT / RIGHT'],['  DEKE','FLICK TO A SIDE'],['  OUT WIDE · PULL ACROSS','HOLD IT TO A SIDE · LET GO'],['  DANGLE','SIDE TO SIDE, FAST'],['  TOE DRAG','SIDE, THEN DOWN'],['  DOUBLE TOE DRAG','DO IT AGAIN STRAIGHT AWAY'],['  SPIN-O-RAMA','SIDE, DOWN, ROUND'],['  SNAP · WRIST · SLAP','▲ · ◀ ROUND TO ▲ · ▼ THEN ▲'],['  HARDER WRISTER','HOLD IT AT THE SIDE FIRST'],['  FAKE','▼, THEN LET GO'],['DEKE BUTTON, TAPPED','ARMS THE MOVES'],['  BETWEEN THE LEGS · LACROSSE','◀▶ · ◀▲▶'],['  CHIP · PULL BACK','▲ · ▼'],['  CUT','FLICK THE LEFT STICK SIDEWAYS'],['DEKE HELD','PROTECT THE PUCK'],['DEKE HELD + PULL BACK','SKATE BACKWARDS WITH IT'],['  LET GO AT SPEED','OPEN UP AND DRIVE'],['NO PUCK','RIGHT STICK FLICK: CHECK'],['  POKE','POKE BUTTON'],['  STANCE (HOLD)','SQUARE UP, PIVOT, SHUFFLE'],['ONE-TIMER','HOLD ▼ OR ▲ BEFORE THE PASS'],['BIG BUTTONS INSTEAD','OPTIONS > CONTROLS']]));
 else if(twoStick())infoMenu('HOW TO PLAY · TWO STICKS',B.concat([['THE RIGHT STICK IS YOUR STICK','ARROW KEYS'],['  STICKHANDLE','HOLD IT LEFT / RIGHT'],['  SNAP SHOT','FLICK UP'],['  WRIST SHOT','A SIDE, ROUND TO UP'],['  SLAP SHOT','DOWN, THEN STRAIGHT UP'],['  FAKE IT','DOWN, LET GO'],['DEKE MOVES','HOLD DEKE (L / LB) OR TAP IT'],['  DEKE / TOE DRAG','SIDE / SIDE THEN DOWN'],['  BETWEEN THE LEGS','SIDE TO SIDE'],['  SPIN / LACROSSE','ROUND THE BOTTOM / TOP'],['  ALL OF THEM','DRILLS > THE MOVES'],['  ONE-TIMER','HOLD DOWN OR UP BEFORE THE PASS'],
   ['  BODY CHECK','FLICK AT THEM'],['  POKE CHECK','POKE BUTTON · J'],['  WIN THE DRAW','PULL BACK AS IT LANDS'],['AIM','LEFT STICK AT A CORNER'],['BUTTONS INSTEAD','OPTIONS > CONTROLS']]));
 else if(phone())infoMenu('HOW TO PLAY · PHONE',B.concat([['SNAP SHOT','TAP SHOOT'],['WRIST / SLAP SHOT','HOLD SHOOT, LET GO'],['DEKE','SWIPE SHOOT ◀ OR ▶'],['TOE DRAG','SWIPE SHOOT ▼'],['FAKE SHOT','HOLD SHOOT, SWIPE ▼'],['SPIN-O-RAMA','TURBO + SWIPE ◀▶'],['PASS TO ANYONE','TAP THEM'],['SAUCER PASS','HOLD PASS'],['BODY CHECK (NO PUCK)','CHECK'],['POKE CHECK (NO PUCK)','POKE'],['ONE-TIMER','HOLD SHOOT BEFORE THE PASS'],['WIN THE DRAW','SHOOT AS IT LANDS'],['AIM','PUSH THE STICK AT A CORNER'],['ALL THE MOVES','DRILLS > THE MOVES']]));
 else infoMenu('HOW TO PLAY · BUTTONS',B.concat([['SHOOT: HOLD, LET GO','SHOOT · J'],['DEKE','DEKE · L'],['MORE MOVES','DRILLS > THE MOVES'],['POKE CHECK (NO PUCK)','SHOOT · J'],['BODY CHECK (NO PUCK)','DEKE · L'],['ONE-TIMER','HOLD SHOOT BEFORE THE PASS'],['WIN THE DRAW','SHOOT AS IT LANDS'],['AIM','PUSH THE STICK AT A CORNER'],['TWO STICKS INSTEAD','OPTIONS > CONTROLS']]))}

/* ---------------- in the game ---------------- */
const CALLS=[];let BOOTHQ=null,evSeen=0;
function playEv(o){if(o.k==='s')sfx(o.s);else if(o.k==='c'){CALLS.push({a:o.a,b:o.b,c:o.c,g:o.g,t:0});if(CALLS.length>2)CALLS.shift()}
 else if(o.k==='b'){BOOTHQ={a:o.a,b:o.b,t:0};say(o.a)}else if(o.k==='y'){const p=GM.P[o.i];if(p){p.sayS=o.s;p.sayT=2.2}}else if(o.k==='w'){POPS.push({s:o.s,x:o.x,y:o.y,z:o.z,c:o.c,t:0});if(POPS.length>4)POPS.shift()}}
const POPS=[];
/* POW! the comic-book word over a big hit, the way Knockout does it */
function drawPops(dt){for(let i=POPS.length-1;i>=0;i--){const o=POPS[i];o.t+=dt;if(o.t>.85){POPS.splice(i,1);continue}const q=project(o.x,o.y+o.t*10,o.z);if(!q)continue;hx.globalAlpha=Math.min(1,(.85-o.t)*4);const sz=o.t<.08?4:3;ctext(o.s,q.y-8,sz,o.c,undefined,clamp(q.x,40,VW-40));hx.globalAlpha=1}}
function padLabels(){const L=padLabels,y=GM&&GM.P[GM.you];let a='PASS',b='SHOOT',sp='DEKE',hot=false;
 const F=GM&&GM.fight;if(F&&y&&(y.i===F.a||y.i===F.b)){a='BIG ONE';b='JAB';sp='BLOCK'}else if(SCR==='hub'&&HUBN)a='GO';else if(SCR==='hub'&&y&&y.land){a=FSH.on?'REEL':SHORE.near?'TALK':'PASS';b=SHORE.inCrib?'SHOOT':'THROW'}else if(y&&GM.puck.own!==y){a='CALL';b='POKE';sp=IN.touch&&twoStick()?'STANCE':'CHECK';if(phone()&&SCR==='match')b=GM.puck.own&&GM.puck.own.team===y.team?'SHOOT':'CHECK'}if(y)hot=y.juice>=100;
 const ph=phone()&&SCR==='match'&&!(F&&y&&(y.i===F.a||y.i===F.b)),bh=ph&&y&&GM.puck.own===y?'◀ DEKE ▶  ▼ TOE':'';
 const two=twoStick(),su=(two||ph&&!(y&&canScrap(y)))&&y&&SCR!=='hub'&&GM.puck.own!==y?(F&&(y.i===F.a||y.i===F.b)?'SPECIAL':'POKE'):F&&(y.i===F.a||y.i===F.b)?(F.mt&&F.mt[F.a===y.i?0:1]>=100?'SUPER':'SPECIAL'):'SUPER',rh=two?stickHint():'';document.body.classList.toggle('twostick',two);document.body.classList.toggle('phone',phone());document.body.classList.toggle('fightme',!!(F&&y&&(y.i===F.a||y.i===F.b)));
 const dk=two&&y&&SCR==='match'&&GM.puck.own===y&&dekeMod();const k=a+b+sp+hot+su+rh+dk+bh;if(k===L.k)return;L.k=k;const q=n=>document.querySelector('.tb[data-b='+n+']');q('sp').classList.toggle('hot',!!dk);q('a').textContent=a;q('b').textContent=b;q('b').dataset.h=bh;q('sp').textContent=sp;q('sup').textContent=su;q('sup').classList.toggle('hot',hot&&su==='SUPER');document.getElementById('rhint').textContent=rh}
function drawMatchHud(dt){const G=GM,y=G.P[G.you],md=G.md,pk=G.puck;if(G.phase==='replay'){rpHud();return}playChip();bordHud();
 /* the bug */
 if(!G.so&&!G.dr&&G.cfg.mode!=='fs'){const w=150,x=(VW-w)/2;panel(x,5,w,20,'rgba(29,21,48,.9)');const s0=G.P.find(p=>p.team===0),s1=G.P.find(p=>p.team===1),/* v0.71 the board matches the rings: your side blue, theirs red */mine0=!y||y.team===0,c0=mine0?'#6cb4ff':'#ff6a5e',c1=mine0?'#ff6a5e':'#6cb4ff';
  r(c0,x,5,3,20);r(c1,x+w-3,5,3,20);fitText(G.names?G.names[0]:(s0&&s0.ch.side==='MB'?'BAY':'LANTERN'),x+7,10,1,44,c0);rtext(G.names?G.names[1]:(s1&&s1.ch.side==='PL'?'LANTERN':'BAY'),x+w-7,10,1,c1,null);
  ctext(G.score[0]+' - '+G.score[1],7,3,'#fff');{const pp=G.phase!=='over'&&(ppOf(0)||ppOf(1)),pt=ppOf(0)?0:1;if(pp){const c=pt?c1:c0;panel(x+18,25,w-36,10,'rgba(29,21,48,.85)');ctext('POWER PLAY '+(G.names?G.names[pt]:pt?(s1&&s1.ch.side==='PL'?'LANTERN':'BAY'):(s0&&s0.ch.side==='MB'?'BAY':'LANTERN'))+' · 0:'+String(Math.ceil(pp.t)).padStart(2,'0'),27,1,(GM.t*3|0)%2?c:'#fff')}else ctext(md.n+' · FIRST TO '+G.to,27,1,'rgba(232,228,245,.7)')}}
 else if(G.dr)drillHud();else if(G.so){ctext('SHOT '+Math.min(5,G.so.n+1)+' OF 5 · '+G.so.goals+' IN',7,2,'#fff');if(G.phase==='live')ctext(Math.max(0,G.so.t).toFixed(1),22,3,G.so.t<2?'#e84a5f':'#ffd94d')}
 else ctext('FREE SKATE',7,2,'#fff');
 if(G.half&&G.phase==='live'&&y){const o=pk.own,mine=o===y,need=o&&!o.goalie&&o.team!==G.hoff;if(need)ctext(G.cfg.duo?(o.lp?'P2':'P1')+': TAKE IT BACK ◂ PAST THE BLUE LINE':mine?'TAKE IT BACK ◂ PAST THE BLUE LINE':'HE HAS TO TAKE IT BACK',portrait?62:40,1,G.cfg.duo?(o.lp?'#58d8ff':'#ffd94d'):mine?'#ffd94d':'#a8c8ff');else if(G.hoff===y.team&&mine)ctext('CLEARED · GO',portrait?62:40,1,'#58d078')}
 /* your meters */
 if(y&&!G.fight&&!(G.dr&&G.dr.D.id==='school')){const bx=6,by=VH-(IN.touch&&!portrait?0:0)-22;if(!portrait||true){const my=VW<420?36:6;text('LEGS',bx,my,1,'#d8d4e6');bar(bx+30,my+2,56,5,y.stam/100,y.lock?'#e84a5f':'#e8e4f5');text('SUPER',bx,my+10,1,y.juice>=100?'#ffd94d':'#d8d4e6');bar(bx+30,my+12,56,5,y.juice/100,y.juice>=100?(Math.sin(time*14)>0?'#fff':'#ffd94d'):'#e88020');if(couchOn())duoHud(bx,my+24)}
  if(y.st==='wind'){const p=project(y.x,26,y.z);if(p){bar(p.x-14,p.y-4,28,4,y.chg,y.chg>.9?'#e84a5f':'#58d078')}}
  if(y.box>0){ctext('IN THE BOX  '+Math.ceil(y.box),VH*.4,3,'#e84a5f')}}
 /* passing: a chevron over who PASS goes to; tap any teammate to pass straight to them (vision passing) */
 if(y&&pk.own===y&&G.phase==='live'&&!G.fight&&!y.land){const tg=passPick(y);for(const m of mates(y)){const h=26*SKS*(FM[m.ch.id]?FM[m.ch.id].s:1),q=project(m.x,h*.5,m.z);if(!q)continue;
   hit(q.x-26,q.y-40,52,64,()=>{const Y=GM&&GM.P[GM.you];if(Y&&GM.puck.own===Y)Y.passTo=m});if(m===tg)tag('▲',m.x,h+12,m.z,'#6cb4ff',1)}}
 if(y&&pk.own!==y&&lineOn()&&G.phase==='live'&&!G.fight){for(const m of mates(y)){const h=26*SKS*(FM[m.ch.id]?FM[m.ch.id].s:1),q=project(m.x,h*.5,m.z);if(q)hit(q.x-26,q.y-40,52,64,()=>switchTo(m))}}
 /* a pass on its way to you: the ring closes as it comes. Be on the shot as it shrinks to nothing */
 if(y&&pk.to===y&&!pk.own&&pk.last&&pk.last.team===y.team&&G.phase==='live'){const sp=hyp(pk.vx,pk.vz)||1,tta=hyp(pk.x-y.x,pk.z-y.z)/sp,q=project(y.x,1,y.z);
   if(q&&tta<1.3){const rr=5+tta*46,ok=y.in.bHeld&&GM.t-(y.bhT||GM.t)<.3;hx.strokeStyle=tta<.4?(ok?'#ffd94d':'#9ff5e8'):'rgba(232,228,245,.75)';hx.lineWidth=2;hx.beginPath();hx.arc(q.x,q.y,rr,0,6.283);hx.stroke();hx.lineWidth=1}}
 /* a tired keeper */
 for(const g of G.G)if(g&&g.gassed&&Math.sin(time*6)>-.2)tag('GASSED',g.x,30,g.z,'#e88020',1);
 /* names */
 for(const p of G.P){if(p.box>0||(G.fight&&p.i!==G.fight.a&&p.i!==G.fight.b))continue;const me=p.i===G.you,h=26*SKS*(FM[p.ch.id]?FM[p.ch.id].s:1);
  if(me&&p.mvShowT>0){const a=Math.min(1,p.mvShowT*3);hx.globalAlpha=a;tag(p.mvName,p.x,h+10+(1-p.mvShowT)*6,p.z,'#7de3ff',2);hx.globalAlpha=1}
  if(me&&!G.fight&&p.hitBy&&G.t-p.hitT<4&&G.t-p.hitT>.4&&G.net!=='guest'&&canScrap(p)&&Math.sin(time*10)>-.3)tag((IN.touch?'SUPER':PAD()?'Y':'I')+': DROP THE GLOVES',p.x,h+16,p.z,'#e84a5f',1);
  /* v0.68 names sit down by the ring, in the side's colour: blue is yours, red is theirs. Over the head: only your own arrow, and a puck mark on whoever has it */
  {const c3=sideCol3(p),col='rgb('+c3.map(v=>Math.round(Math.min(1,v*.75+.3)*255)).join(',')+')',has=G.puck.own===p&&G.phase==='live';
   if(me)tag('▼',p.x,h+4,p.z,'#ffd94d',1);else if(has&&G.cfg.mode!=='hub')tag('●',p.x,h+4,p.z,'#ffffff',1);
   const nm=me?(couchOn()?'P1':'YOU'):p.lp&&couchOn()?'P'+(p.lp+1):G.cfg.mode!=='hub'?p.name:'';if(nm)tagLow(nm,p.x,p.z,col,me?0:has?1:p.team===(y?y.team:0)?2:3)}
  if(p.sayT>0){const q=project(p.x,h+10,p.z);if(q){hx.globalAlpha=Math.min(1,p.sayT*4);bubble(p.sayS,q);hx.globalAlpha=1}}}
 lowFlush();
 for(const p of G.P)if(p.box>0&&p.team===(y?y.team:0)&&!(p.i===G.you))rtext(p.name+' BOX '+Math.ceil(p.box),VW-6,30,1,'#e84a5f');
 drawPops(dt);
 /* puck off the picture: point at it */
 const pp=project(pk.x,2,pk.z);if(pp&&(pp.x<4||pp.x>VW-4||pp.y<4||pp.y>VH-4)){text('●',clamp(pp.x,6,VW-14),clamp(pp.y,30,VH-16),2,'#ffd94d')}
 if(G.phase==='intro'&&G.cfg.mode!=='hub'&&!G.so&&!G.dr&&G.cfg.mode!=='fs'){const k=clamp(G.pt/.3,0,1);r('rgba(7,5,14,'+(.6*k)+')',0,VH*.3,VW,VH*.4);const A=G.P.filter(p=>p.team===0),B=G.P.filter(p=>p.team===1),ps=Math.min(34,(VW/2-30)/Math.max(1,A.length));
  A.forEach((p,i)=>portraitAt(p.ch.id,VW/2-26-(i+1)*(ps+3),VH*.5-ps/2,ps));B.forEach((p,i)=>portraitAt(p.ch.id,VW/2+26+i*(ps+3)+3,VH*.5-ps/2,ps));ctext('VS',VH*.5-11,4,'#ffd94d');ctext(G.tier.n,VH*.3+5,2,'#fff');ctext(md.n,VH*.7-15,1,'#a8a0c0');if(y&&!couchOn())ctext((S.name||y.name)+' · '+myTitle(),VH*.7-27,1,'#ffd94d',undefined,VW/2)}
 if(G.phase==='faceoff'&&!G.so&&!G.dr&&!G.fl){ctext(G.pt>1.2?'DROP!':'FACE OFF',VH*.36,4,G.pt>1.2?'#ffd94d':'#fff');if(y&&y.slot===0)ctext(twoStick()?(IN.touch?'PULL THE RIGHT STICK BACK AS IT LANDS':KP('DOWN ARROW AS IT LANDS','RIGHT STICK ▼ AS IT LANDS')):(IN.touch?'HIT SHOOT AS IT LANDS':KP('J AS IT LANDS','X AS IT LANDS')),VH*.36+24,1,'#e8e4f5')}
 if(G.fight)drawFightHud();coachHint(G,y);if(S.set.pt)ptHud(G,y);
 /* calls */
 for(let i=CALLS.length-1;i>=0;i--){const c=CALLS[i];c.t+=dt;if(c.t>2.2){CALLS.splice(i,1);continue}const a=c.t<.15?c.t/.15:c.t>1.8?(2.2-c.t)/.4:1;hx.globalAlpha=a;const yy=VH*.24+i*30;if(c.g)logoText(c.a,VW/2,yy-6,Math.min(30,VW/(c.a.length*.62+2)),c.c,'#c86010');else{const sz=tw(c.a,4)>VW-16?3:4;ctext(c.a,yy,sz,c.c)}if(c.b)ctext(c.b,yy+(c.g?26:22),1,'#fff');hx.globalAlpha=1}
 if(BOOTHQ){const b=BOOTHQ;b.t+=dt;if(b.t>4.2)BOOTHQ=null;else{const a=b.t<.2?b.t/.2:b.t>3.8?(4.2-b.t)/.4:1,w=Math.min(VW-12,320),x=(VW-w)/2,yy=VH-(portrait?34:30);hx.globalAlpha=a;panel(x,yy,w,26,'rgba(12,8,20,.86)','#3a2a68');
   fitText('HAL: '+b.a,x+6,yy+3,1,w-12,'#c8d0e0');if(b.t>1.1)fitText('NIGEL: '+b.b,x+6,yy+14,1,w-12,'#e0a070');hx.globalAlpha=1}}
 if(!MENUS.length&&!IN.touch){panel(VW-50,5,45,16,'#3a2a68','#ffd94d');ctext('MENU',8.5,1,'#fff',null,VW-27.5);hit(VW-56,0,56,26,pauseMenu)}
 if(G.net==='guest'&&NET.lag>2.5)ctext('WAITING FOR THE HOST...',VH*.5,2,'#e84a5f')}
function pauseMenu(){const on=!!GM.net;openMenu({title:on?'MENU (THE GAME GOES ON)':'PAUSED',rows:[{t:'BACK TO IT',on:closeMenu},{t:'OPTIONS',on:optionsMenu},{t:'HOW TO PLAY',on:howMenu},
 {t:GM.cfg.mode==='fs'?'BACK TO THE POND':'WALK OUT',col:'#e84a5f',d:GM.cfg.mode==='fs'||GM.so?'':'Forfeit. No pay, and Brick keeps the bet.',on:()=>{closeAll();netLeave();enterHub()}}]})}
/* ---------------- the final horn: pay, Respect, trophies ---------------- */
/* the rivalry series: you against your opposite, kept forever */
function rivalLine(G,y,win,L){const r=rivOf(y);if(!r)return;S.rv=S.rv||{};const k=r.ch.id,s=S.rv[k]=S.rv[k]||[0,0];s[win?0:1]++;if(win)life('rivW');
 const pl=(n,w)=>n+' '+w+(n>1?'S':''),extra=(y.stats.rg?' · '+pl(y.stats.rg,'GOAL')+' ON '+r.name:'')+(y.stats.rh?' · '+pl(y.stats.rh,'HIT')+' ON '+r.name:'');
 L.push(['RIVALRY vs '+r.name+': '+s[0]+'-'+s[1]+extra,win?'BRAGGING RIGHTS':r.name+' WON\'T SHUT UP',win?'#f878a8':'#a8a0c0'])}
function matchDone(){const G=GM,y=G.P[G.me>=0&&G.me!==undefined?G.me:G.you];if(!y){enterHub();return}const st=y.stats,cfg=G.cfg,md=G.md,T=G.tier,L=[];let hc=0,rep=0,title='';
 const oldRank=rankOf(S.rep);
 const EV=dayEv();if(G.dr){const r=drillResult(G,L);hc=r.hc;rep=r.rep;title=r.title}else if(G.so){hc=G.so.goals*20*(EV.so||1);rep=G.so.goals*3;{const m=G.so.goals>=5?['GOLD',150]:G.so.goals>=4?['SILVER',75]:G.so.goals>=3?['BRONZE',30]:null;if(m){hc+=m[1];L.push([m[0]+' MEDAL','+'+m[1],'#ffd94d']);lifeMax('soMedal',m[1])}}life('soGoals',G.so.goals);lifeMax('soBest',G.so.goals);if(G.so.goals>S.soBest)S.soBest=G.so.goals;title=G.so.goals+' FOR 5';L.unshift(['GOALS',G.so.goals+' x '+20*(EV.so||1)+' HC'])}
 else{const win=G.over.win===y.team,ms=G.score[y.team],ts=G.score[1-y.team];title=(cfg.duo&&cfg.duo.vs?(win?'P1 WINS  ':'P2 WINS  '):win?'YOU WIN  ':'YOU LOSE  ')+ms+' - '+ts;
  hc=Math.round(((win?70:30)*T.mult+st.g*12+st.a*8+st.h*4+st.stl*5+st.sup*10)*(md.pay||1)*(G.pay||1)*(EV.hc||1)*(G.ruckus&&EV.ruck?EV.ruck:1));rep=Math.round((EV.rep||1)*(win?(G.pay||1):1)*((win?45:12)*T.mult+st.g*3+st.a*2+st.h+st.stl+(win&&ts===0?40:0)));if(G.pay&&G.pay!==1)L.push([DIFFS[cfg.diff][0]+' PAY','x'+G.pay,'#a8a0c0']);if(EV.hc||EV.rep||(EV.ruck&&G.ruckus))L.push(['TODAY: '+EV.n,'','#7de3ff']);
  L.push([win?'THE WIN':'SHOWING UP',Math.round((win?70:30)*T.mult)+' HC'],['GOALS '+st.g+' · ASSISTS '+st.a,'+'+(st.g*12+st.a*8)],['CHECKS '+st.h+' · TAKEAWAYS '+st.stl,'+'+(st.h*4+st.stl*5)]);
  if(cfg.bet){if(win){const w=Math.round(cfg.bet*(BETX[cfg.bet]+(S.pers==='roll'?.5:0)));hc+=w;life('betsWon');L.push(['BRICK PAYS UP x'+BETX[cfg.bet],'+'+w,'#58d078'])}else L.push(['BRICK KEEPS IT','-'+cfg.bet,'#e84a5f'])}
  if(cfg.lad!==undefined&&win){if(cfg.lad>=S.ladder){S.ladder=cfg.lad+1;hc+=100*(cfg.lad+1);L.push(['RUNG '+(cfg.lad+1)+' CLEARED','+'+100*(cfg.lad+1),'#58d078'])}lifeMax('ladderWins',S.ladder)}
  hc+=gradeLine(G,y,win,L);if(!G.net){hc+=homieUp(cfg,win,L);if(S.pers==='day1')for(const id of cfg.mates||[])if(CHX[id])S.hm[id]=(S.hm[id]|0)+1}if(!G.net&&!G.dr&&!G.so){S.wst=win?(S.wst|0)+1:0;if(S.pers==='stay'&&S.wst>=2)L.push(['WINNERS STAY · '+S.wst+' IN A ROW','+3 NEXT GAME','#ffd94d']);const e=edgeWear();if(e[0]>=50&&e[1]<50)L.push(['YOUR EDGES ARE DULL','SHARPEN AT THE PRO SHOP','#e84a5f'])}smartsEarn(st,win,L);mstEarn(G,win,L);if(st.bw)L.push(['BOARD BATTLES WON '+st.bw,'','#9ff5e8']);rivalLine(G,y,win,L);if(cfg.pond&&CHX[cfg.pond]){S.pr=S.pr||{};const r=S.pr[cfg.pond]=S.pr[cfg.pond]||[0,0];r[win?0:1]++;if(win)life('pondW');L.push(['ON THE POND vs '+CHX[cfg.pond].n+': '+r[0]+'-'+r[1],win?'THEY\'LL BE BACK':'THEY\'RE TELLING EVERYONE',win?'#58d078':'#a8a0c0'])}life('games');if(win){life('wins');if(ts===0)life('shutouts');if(G.ruckus)life('ruckWins')}life('goals',st.g);life('ast',st.a);life('hits',st.h);life('stl',st.stl);life('supers',st.sup);life('onet',st.onet);life('pens',st.pen);life('scraps',st.fw|0);life('blk',st.blk|0);life('ppg',st.ppg|0);life('brkg',st.brkg|0);life('shg',st.shg|0);life('dirtyG',(st.rebg|0)+(st.tipg|0));if(st.blk>=3)L.push(['SHOTS BLOCKED '+st.blk,'THE SHINS WILL REMEMBER','#9ff5e8']);if(st.fw){const w=40*st.fw*(EV.scrap||1);hc+=w;L.push(['SCRAPS WON '+st.fw,'+'+w,'#58d078'])}if(cfg.cup!==undefined)hc+=cupResult(cfg,win,L);if(cfg.pc!==undefined)hc+=pcResult(cfg,win,G,L);lifeMax('bestG',st.g);if(G.net)life('online')}
 if(!G.dr&&!G.so&&!G.net){if(cribHas('cr_flag')&&hc>0){const w=Math.round(hc*.1);hc+=w;L.push(['THE FLAG ON YOUR ROOF','+'+w,'#58d078'])}if(cribHas('cr_records')&&rep>0){const w=Math.round(rep*.1);rep+=w;L.push(['THE RECORD PLAYER','+'+w+' RESPECT','#7de3ff'])}}
 {/* (win up there is out of reach from here, and there's a function called win that isn't) */const w=!!G.over&&G.over.win===y.team;hc+=starsEarn(G,st,w,L);duoLine(G,w,L);{const c=crewEarn(G,w,L);hc+=c[0];rep+=c[1]}if(!G.net&&mpOrg().rep)rep=Math.round(rep*mpOrg().rep);hc+=dropRoll(G,w,L)}const rep0=S.rep;S.hc+=hc;S.rep+=rep;L.push(['TOTAL','+'+hc+' HC · +'+rep+' RESPECT','#ffd94d']);
 for(const a of checkAch())L.push([(a.id?'TROPHY: ':'')+a.n,'+'+a.hc+' HC','#58d078']);for(const c of checkDaily())L.push(['CONTRACT: '+c[0],'+'+c[3]+' HC','#58d078']);
 roadLine(rep0,L);const nr=rankOf(S.rep);if(nr>oldRank){L.push(['RANK UP: '+RANKS[nr][0],'','#7de3ff']);sfx('rank');S.seenRank=nr;const nt=TIERS.filter(t=>t.rank<=nr&&t.rank>oldRank);for(const t of nt)L.push(['NEW RINK: '+t.n,'','#7de3ff'])}
 const hasBox=!G.so&&!G.dr;if(hasBox)boxScore(G,L);save();netLeave();SCR='results';
 const again=LASTCFG&&!G.net&&LASTCFG.crew===undefined&&LASTCFG.lad===undefined&&LASTCFG.cup===undefined&&LASTCFG.pc===undefined;
 openMenu({title,sub:md.n+' · '+T.n,back:null,rows:L.map(l=>({t:l[0],r:l[1],col:l[2],rc:l[2]})).concat([{sep:1}],G.cfg.duo?duoAgain():again?[{t:'RUN IT BACK',col:'#58d078',on:()=>{const o=Object.assign({},LASTCFG,{bet:0,boost:-1});closeAll();startGame(o)}}]:[],hasBox?[{t:'BOX SCORE',on:()=>infoMenu('BOX SCORE',BOX)}]:[],cfg.crew!==undefined?[{t:'TAKE THE COAST',col:'#ffd94d',on:()=>{closeAll();enterHub();coastMenu()}}]:[],[{t:'BACK TO THE POND',on:()=>{closeAll();enterHub()}}]),sel:L.length+1,foot:null})}

/* ---------------- title ---------------- */
/* HOME: the Pond at night. The regulars are out skating, the fire is going, the booths are lit,
   and your player is standing at centre ice waiting for you. Tiles to go straight anywhere. */
let HSEL=0;const HZ=6;
const hasSave=()=>!!(S.ch&&(S.ch==='custom'||CHX[S.ch]));
const HOME=[{t:'HIT THE POND',d:'SKATE AROUND. EVERYBODY IS A DOOR.',c:'#1e6a3a',e:'#58d078',go:()=>{closeAll();enterHub()}},
 {t:'QUICK GAME',d:'PICK-UP 3 ON 3, RIGHT NOW.',c:'#1d3e72',e:'#58a8f8',go:quickGame},
 {t:'MORE',d:'OPTIONS, HOW TO PLAY, NEW PLAYER.',c:'#3a2a68',e:'#8a78d8',go:titleMenu}];
function quickGame(){closeAll();enterHub();const m=shuffle(pool(S.side,[myCh().id])).slice(0,2).map(c=>c.id);startGame({mode:'s3',tier:S.tier||0,mates:m,bet:0,boost:-1})}
function homeGo(i){if(MENUS.length)return;HSEL=i;sfx('ok');music('menu');HOME[i].go()}
function homeInput(){if(MENUS.length)return;if(!hasSave()){if(IN.pr.a||IN.pr.start||IN.pr.b)titleGo();return}
 const d=IN.rp||(IN.pr.left?'left':IN.pr.right?'right':IN.pr.up?'up':IN.pr.down?'down':'');
 if(d==='left'||d==='up'){HSEL=(HSEL+HOME.length-1)%HOME.length;sfx('move')}else if(d==='right'||d==='down'){HSEL=(HSEL+1)%HOME.length;sfx('move')}
 if(IN.pr.a||IN.pr.start||IN.pr.b)homeGo(HSEL)}
function homeRefl(){SKALE=SKS;const me=hasSave()?myCh():null;if(me)drawSkater({id:'home',ch:skCh(me,S.stick),x:0,z:HZ,yaw:Math.sin(time*.5)*.5,st:'stand',t:time,spd:0,nowpn:1},{noshadow:1});
 for(let i=0;i<LAPS.length;i++){const c=CHX[regOf(i).id];if(!c)continue;const q=lapsOf(i);drawSkater({id:'reg'+i,ch:skCh(c,'st'+(i%6)),x:q.x,z:q.z,yaw:q.yaw,st:'skate',t:time,spd:q.spd},{noshadow:1})}SKALE=1}
function drawTitle3D(){if(VEN!==VENUE.pond)useVenue('pond');const a=time*.11,P=portrait;
 const ex=Math.sin(a)*(P?26:60),ey=(P?74:58)+Math.sin(a*.7)*5,ez=P?150:140;
 setCam([ex,ey,ez],[ex*.3,P?2:10,P?-34:-28],P?.98:.7);frameBegin();drawRink({refl:homeRefl});SKALE=SKS;
 draw(wm2().back);
 for(const s of STN){if(s.z>0)continue;const hc=CHX[s.host];mPush();mT(s.x,.3,s.z);mS(11,1,11);draw(MESH.ring,{c:hex(s.c),unlit:true});mPop();
  drawSkater({id:'st'+s.id,ch:skCh(hc,'st0'),x:s.x,z:s.z,yaw:Math.atan2(-s.x*.2,ez-s.z),st:'stand',t:time,spd:0,nowpn:1});sprite(s.x,3,s.z,22,hex(s.c),.25,true)}
 drawRegulars();
 if(hasSave()){const me=myCh();mPush();mT(0,.3,HZ);mS(9,1,9);draw(MESH.ring,{c:[1,.85,.3],unlit:true});mPop();
  drawSkater({id:'home',ch:skCh(me,S.stick),x:0,z:HZ,yaw:Math.sin(time*.5)*.5,st:'stand',t:time,spd:0,nowpn:1});sprite(0,3,HZ,26,[1,.85,.3],.3,true)}
 if(time>(drawTitle3D.fw||0)){drawTitle3D.fw=time+rnd(5,9);fireworks(Math.random()<.3?2:1)}
 mPush();mT(8,.2,HZ+6);draw(RK.puck);mPop();SKALE=1;frameEnd()}
function drawTitle(){const sv=hasSave(),px=Math.min(sv?52:64,VW/(sv?7.6:7.2)),ly=VH*(sv?(portrait?.05:.04):.16);
 logoText('FIVE HOLE',VW/2,ly,px);ctext('POCKET LANTERN VS MISTAKE BAY · ON ICE',ly+px+6,1,'#cfe8ff');
 if(!sv){if(Math.sin(time*4)>-.3)ctext(IN.touch?'TAP TO LACE UP':KP('PRESS ENTER OR TAP','PRESS A'),VH*.74,2,'#ffd94d');ctext('v'+VERSION+' · NORTH COAST STUDIOS',VH-14,1,'rgba(232,228,245,.5)');hit(0,0,VW,VH,titleGo);return}
 homeHud()}
function homeHud(){const P=portrait,me=myCh(),rk=rankOf(S.rep),nx=RANKS[rk+1],e=dayEv(),W=Math.min(VW-16,P?290:620),x0=(VW-W)/2,n=HOME.length;
 let ch,cw,cy,tx,ty,tw_,th;
 if(P){ch=44;th=34;cw=W;const tot=ch+8+n*(th+6);cy=VH-tot-20;tx=x0;ty=cy+ch+8;tw_=W}else{ch=58;th=58;cw=Math.min(190,W*.31);cy=VH-ch-30;tx=x0+cw+8;ty=cy;tw_=W-cw-8}
 /* your card */
 panel(x0,cy,cw,ch,'rgba(20,14,34,.92)',sideCol(S.side));const ps=ch-8;portraitAt(me.id,x0+4,cy+4,ps);const cx=x0+ps+10,cm=cw-ps-14;
 fitText(S.name||me.n,cx,cy+5,2,cm,'#fff');fitText(RANKS[rk][0]+' · '+S.hc+' HC',cx,cy+18,1,cm,'#ffd94d');fitText('TODAY: '+e.n,cx,cy+28,1,cm,'#7de3ff');
 if(ch>50)bar(cx,cy+42,cm,4,nx?(S.rep-RANKS[rk][1])/(nx[1]-RANKS[rk][1]):1,'#7de3ff');
 /* the tiles */
 const ws=[.42,.33,.25];let xx=tx;
 HOME.forEach((h,i)=>{let x,y,w,hh;if(P){x=tx;y=ty+i*(th+6);w=tw_;hh=th}else{w=(tw_-(n-1)*6)*ws[i];x=xx;xx+=w+6;y=ty;hh=th}
  const on=i===HSEL,pu=on?.5+.5*Math.sin(time*5):0;
  if(on){hx.globalAlpha=.35+.35*pu;r(h.e,x-3,y-3,w+6,hh+6);hx.globalAlpha=1}
  panel(x,y,w,hh,h.c,on?'#ffffff':h.e);r('rgba(255,255,255,.08)',x,y,w,hh*.45);
  if(P){fitText(h.t,x+10,y+5,2,w-20,'#fff');fitText(h.d,x+10,y+20,1,w-20,'#d8d4e6')}
  else{fitText(h.t,x+w/2,y+hh*.28,i===0?3:2,w-12,'#fff','center');fitText(h.d,x+w/2,y+hh*.66,1,w-10,'#d8d4e6','center')}
  if(i===0){const k=(time*1.4)%1;hx.globalAlpha=.25*(1-k);r('#ffffff',x+w*k*.9,y,w*.1,hh);hx.globalAlpha=1}
  hit(x,y,w,hh,()=>homeGo(i))});
 /* tonight on the Pond: the regulars talk */
 const ks=Object.keys(HOSTSAY),k=ks[Math.floor(time/4.5)%ks.length],tA=(time%4.5),al=Math.min(1,tA*3,(4.5-tA)*3);
 hx.globalAlpha=al;fitText(CHX[k].n+': '+HOSTSAY[k],VW/2,VH-(P?16:22),1,VW-20,'#ffe9a0','center');hx.globalAlpha=1;
 if(!P)ctext('v'+VERSION+' · NORTH COAST STUDIOS',VH-11,1,'rgba(232,228,245,.4)')}
function titleGo(){if(MENUS.length)return;sfx('ok');music('menu');if(hasSave())titleMenu();else{SCR='who';whoMenu(true)}}
/* when the previewed animation last changed, so each one starts from the top */
function showT(W){const k=JSON.stringify(W.anim);if(W.k!==k){W.k=k;W.t0=time}return W.t0}
function drawShow3D(){useVenue('pond');const tr=tryRow()||SHOW&&SHOW.drip&&{slot:DRIPX[SHOW.drip].slot,id:SHOW.drip},id=SHOW?SHOW.id:tr?myCh().id:null;let old;if(tr){shoreSave();old=S.drip[tr.slot];S.drip[tr.slot]=tr.id}{const cd=MENUS.some(m=>m.card),z=portrait?(cd?165:104):(cd?98:78);setCam([portrait?0:16,portrait?16:20,z],[portrait?0:16,portrait?(cd?6:3):(cd?7:10),0],.6)};frameBegin();const sk=o=>{if(id&&CHX[id])drawSkater({id:'show',ch:skCh(CHX[id],S.stick),x:0,z:0,yaw:Math.sin(time*.8)*.7,...(SHOW&&SHOW.anim?{st:SHOW.anim.st,em:SHOW.anim.em,celly:SHOW.anim.celly,t:(time-(showT(SHOW)))%4.2}:SHOW&&SHOW.sk?{st:'skate',t:time,spd:64,vx:0,vz:0,look:0}:{st:'stand',t:time}),...(SHOW&&SHOW.sk?{}:{spd:0})},o)};drawRink({plain:true,cast:()=>sk({noshadow:1})});
 sk();frameEnd();if(tr)S.drip[tr.slot]=old}
