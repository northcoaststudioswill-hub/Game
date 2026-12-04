/* =====================================================================
   OUTDOOR CAT — HUD and menus (drawn crisp on the 2D canvas over the 3D)
   No explainer screens: the game teaches with prompts where you stand.
   ===================================================================== */
'use strict';
const FSZ=[0,9,12,16,22,34];
const FONT=s=>'900 '+s+'px "Arial Black","Avenir Next","Futura","Trebuchet MS","Helvetica Neue",Arial,sans-serif';
/* text widths are measured once per font (the HUD asks for the same words every frame) */
const TWC=new Map();
function tw(s,sz){const f=FONT(FSZ[sz]),k=f+'|'+s;let w=TWC.get(k);if(w===undefined){hx.font=f;w=hx.measureText(s).width;if(TWC.size>4000)TWC.clear();TWC.set(k,w)}return w}
function text(s,x,y,sz,col,ol,al){hx.font=FONT(FSZ[sz]);hx.textBaseline='top';hx.textAlign=al||'left';
 if(ol!==null){hx.lineWidth=Math.max(2,FSZ[sz]*.3);hx.strokeStyle=ol||'#120a18';hx.lineJoin='round';hx.strokeText(s,x,y)}
 hx.fillStyle=col;hx.fillText(s,x,y)}
function ctext(s,y,sz,col,ol,cx){text(s,cx===undefined?VW/2:cx,y,sz,col,ol,'center')}
function rtext(s,x,y,sz,col,ol){text(s,x,y,sz,col,ol,'right')}
function r(c,x,y,w,h){hx.fillStyle=c;hx.fillRect(x,y,w,h)}
function wrapPx(s,maxW,sz){const out=[];let l='';for(const w of String(s).split(' ')){const t=l?l+' '+w:w;if(l&&tw(t,sz)>maxW){out.push(l);l=w}else l=t}if(l)out.push(l);return out}
function banner(msg,y,col){const big=tw(msg,2)<=VW-24,sz=big?2:1,L=big?[msg]:wrapPx(msg,VW-28,1).slice(0,3),lh=big?18:12,w=Math.max(...L.map(l=>tw(l,sz)))+20;
 r('rgba(10,12,20,.82)',VW/2-w/2,y-4,w,L.length*lh+6);L.forEach((l,i)=>ctext(l,y+i*lh,sz,col||'#a8f080',null))}
function panel(x,y,w,h,c,edge){r('rgba(6,8,14,.55)',x+2,y+3,w,h);r(edge||'#0c0814',x-1,y-1,w+2,h+2);r(c||'#16202c',x,y,w,h);r('rgba(255,255,255,.07)',x,y,w,1)}
function logoText(s,cx,y,px){hx.font=FONT(px);hx.textAlign='center';hx.textBaseline='top';hx.lineJoin='round';
 hx.lineWidth=px*.3;hx.strokeStyle='#1a0e06';hx.strokeText(s,cx,y+px*.07);hx.lineWidth=px*.16;hx.strokeStyle='#5a3208';hx.strokeText(s,cx,y);
 const g=hx.createLinearGradient(0,y,0,y+px);g.addColorStop(0,'#fff6b8');g.addColorStop(.45,'#ffd94d');g.addColorStop(.55,'#f0a020');g.addColorStop(1,'#c86010');hx.fillStyle=g;hx.fillText(s,cx,y)}
function bar(x,y,w,h,f,c,bg){r('#0c0814',x-1,y-1,w+2,h+2);r(bg||'#2a2434',x,y,w,h);r(c,x,y,Math.max(0,w*clamp(f,0,1)),h)}
function hitbox(x,y,w,h,sel,set){HIT.push({x,y,w,h,sel,set})}
/* what to call a button on whatever the player is holding */
const BNAME={a:['CLAW','A','Z'],b:['HISS','B','X'],sp:['TRAP','X','C'],sup:['SNEAK','Y','V'],dash:['POUNCE','RB','SHIFT'],start:['START','START','ENTER']};
/* on a touch screen the buttons rename themselves to what they do right now, and ones you have not earned stay hidden */
const PADEL={};let padKey='';
function padLabels(){if(!touchSeen)return;const menu=state==='cat'||state==='tree'||state==='stash'||state==='decor'||state==='deploy'||state==='pause',raid=state==='raid';
 const L={a:state==='title'?'':state==='talk'?'NEXT':menu?'OK':state==='place'?'PLACE':raid?(RUN.search?'SEARCH':PROMPT&&!RUN.foes.some(e=>!e.dead&&e.al&&Math.hypot(e.x-C.x,e.y-C.y)<60)?(PROMPT.k==='bowl'?'EAT':'SEARCH'):'CLAW'):state==='home'?(PROMPT?(PROMPT.k==='npc'?'TALK':PROMPT.k==='gate'?'GO':'OPEN'):'MEOW'):'OK',
  b:state==='cat'&&catFirst?'':state==='talk'||menu?'BACK':state==='place'?'CANCEL':raid?(has('hiss')?'HISS':'YOWL'):'',sp:raid?(has('trap')?'TRAP/SNIFF':'SNIFF'):'',sup:raid||state==='home'?'SNEAK':'',dash:raid?(C.up?'JUMP':treeNear(RUN.M,C.x,C.y,17)?'CLIMB':perchNear(RUN.M,C)?'JUMP UP':'POUNCE'):'',start:state==='title'||state==='over'||state==='win'?'':'START'};
 const k=JSON.stringify(L);if(k===padKey)return;padKey=k;for(const b in L){const el=PADEL[b]||(PADEL[b]=document.querySelector('[data-b='+b+']'));if(!el)continue;el.textContent=L[b];el.style.visibility=L[b]?'visible':'hidden'}}
const KB2N={a:',',b:'.',sp:'M',sup:'N',dash:'/',start:'BKSP'};let HUDDEV=null;
function bn(b){if(HUDDEV){const d=HUDDEV;return d.id==='kb2'?KB2N[b]||BNAME[b][2]:d.id==='touch'?BNAME[b][0]:d.id==='kb1'?BNAME[b][2]:BNAME[b][1]}let pad=false;for(const id in DEV)if(id.startsWith('gp')&&DEV[id].live)pad=true;return BNAME[b][touchSeen?0:pad?1:2]}
function backRow(y){const w=70,x=PX+300-w-10;hitbox(x,y-3,w,18,false,()=>{state='home'});r('#2a2434',x,y-3,w,18);ctext('BACK',y,1,'#c8c0d8',null,x+w/2)}
let PX=0;
function shell(title,sub){r('rgba(8,12,20,.86)',0,0,VW,VH);PX=(VW-300)/2;panel(PX,8,300,VH-16,'#121a26','#ffd94d');text(title,PX+12,14,3,'#ffd94d','#403010');if(sub)rtext(sub,PX+288,18,1,'#a8f080',null)}

/* ---------- title ---------- */
function hudTitle(){const g=hx.createLinearGradient(0,0,0,VH);g.addColorStop(0,'rgba(30,14,8,.55)');g.addColorStop(.45,'rgba(30,14,8,0)');g.addColorStop(1,'rgba(20,10,8,.72)');hx.fillStyle=g;hx.fillRect(0,0,VW,VH);
 const lk=Math.min(1,VW/400),px=44*lk,y=VH*.1+Math.sin(time*1.4)*1.5;hx.font=FONT(px);const w=hx.measureText('OUTDOOR CAT').width,ow=hx.measureText('O').width,x0=VW/2-w/2;
 /* cat ears on the O */for(const[ex,dir]of[[x0+ow*.18,-1],[x0+ow*.82,1]]){const ey=y+px*.1;hx.fillStyle='#3a1c0c';hx.beginPath();hx.moveTo(ex-px*.17,ey+2);hx.lineTo(ex+dir*px*.05,ey-px*.34);hx.lineTo(ex+px*.17,ey+2);hx.closePath();hx.fill();
  hx.fillStyle='#ffc050';hx.beginPath();hx.moveTo(ex-px*.12,ey);hx.lineTo(ex+dir*px*.05,ey-px*.27);hx.lineTo(ex+px*.12,ey);hx.closePath();hx.fill();hx.fillStyle='#f08aa0';hx.beginPath();hx.moveTo(ex-px*.05,ey-1);hx.lineTo(ex+dir*px*.04,ey-px*.17);hx.lineTo(ex+px*.06,ey-1);hx.closePath();hx.fill()}
 logoText('OUTDOOR CAT',VW/2,y,px);
 /* a paw print after the T */{const pxp=x0+w+px*.28,pyp=y+px*.55,s=px*.11;hx.fillStyle='#ffc050';hx.strokeStyle='#3a1c0c';hx.lineWidth=2;for(const[dx,dy,r]of[[0,0,s*1.25],[-s*1.4,-s*1.3,s*.55],[-s*.5,-s*2,s*.55],[s*.5,-s*2,s*.55],[s*1.4,-s*1.3,s*.55]]){hx.beginPath();hx.arc(pxp+dx,pyp+dy,r,0,6.283);hx.fill();hx.stroke()}}
 ctext("WILL  AND  ERIN'S  CAT  ·  OUT  THE  GATE,  HOME  BY  DARK",VH*.1+56*lk,1,'#ffe9c8','#120a18');
 if(SV.cat)ctext(SV.cat.name,VH*.1+70*lk,3,'#ffffff','#120a18');
 if(SV.stats.trips)ctext('LEVEL '+SV.lvl+'  ·  TRIPS '+SV.stats.trips+'  ·  MADE IT HOME '+SV.stats.home,VH-62,1,'#e8d8c0','#120a18');
 hx.globalAlpha=.55+.45*Math.sin(time*3.2);ctext(touchSeen?'TAP  TO  START':'PRESS  '+bn('a'),VH-46,3,'#ffffff');hx.globalAlpha=1}

/* ---------- at home ---------- */
function mark(x,y,z,s,col){const p=project(x,y,z);if(p)ctext(s,p.y-10,3,col,'#120a18',p.x)}
function hudLevel(){panel(6,6,112,30,'rgba(10,14,22,.78)');text((SV.cat?SV.cat.name+' · ':'')+'LV '+SV.lvl,12,9,SV.cat&&SV.cat.name.length>7?1:2,'#ffd94d');bar(12,26,100,4,SV.xp/xpFor(SV.lvl),'#58c8f8');
 const p=ptsLeft();if(p>0)text(p+' SKILL POINT'+(p>1?'S':''),124,12,1,'#ffd94d')}
function hudHome(){hudLevel();
 for(const who in WHO){const m=mis(who);if(!m)continue;const p=who==='LOUIE'?LOU:HOMEPT[who],x=p.sx||p.x,y=p.sy||p.y,h=who==='LOUIE'?20:who==='CROW'?30:who==='OPIE'?14:32;
  if(misReady(who))mark(x,h,y,'!','#a8f080');else if(!SV.m[who].given)mark(x,h,y,m.fav?'+':'!',m.fav?'#9ad8ff':'#ffd94d')}
 if(state==='place'){banner(touchSeen?'PUT IT WHERE?':'PUT IT WHERE? '+bn('a')+' PLACE · '+bn('b')+' CANCEL',VH-40,placeOK()?'#a8f080':'#ff8a7a');return}
 if(PROMPT){const t=(touchSeen?'':bn('a')+'  ')+(PROMPT.k==='npc'?'TALK TO '+PROMPT.n:PROMPT.n);banner(t,VH-40,'#ffffff')}}
function hudTalk(){const W0=Math.min(VW-16,380),x=(VW-W0)/2,y=VH-78,who=WHO[talkWho];panel(x,y,W0,68,'rgba(12,16,26,.92)',who.c);
 r(who.c,x+8,y-9,tw(who.n,2)+14,16);text(who.n,x+15,y-8,2,'#120a18',null);
 wrapPx(talkPages[talkIx]||'',W0-24,2).slice(0,3).forEach((l,i)=>text(l,x+12,y+14+i*16,2,'#f0f0f8',null));
 {hx.globalAlpha=.55+.45*Math.sin(time*5);rtext(touchSeen?(talkIx<talkPages.length-1?'TAP >':'TAP'):talkIx<talkPages.length-1?bn('a')+' >':bn('a')+' OK',x+W0-10,y+54,1,'#ffd94d',null);hx.globalAlpha=1}}
function hudTree(){shell('SCRATCHING POST',ptsLeft()+' POINT'+(ptsLeft()===1?'':'S'));const cw=94,x0=PX+9,y0=42,rh=26;
 TREE.forEach((br,ci)=>{const x=x0+ci*cw;ctext(br.id,y0-6,2,br.c,null,x+cw/2-2);
  br.nodes.forEach((n,ri)=>{const y=y0+12+ri*rh,own=has(n.id),why=treeCan(n,br,ri),on=ci===treeC&&ri===treeR;
   hitbox(x,y,cw-4,rh-4,on,()=>{treeC=ci;treeR=ri});
   r(on?'#ffd94d':'#0c0814',x-1,y-1,cw-2,rh-2);r(own?shadeCss(br.c,.55):why==='LOCKED'?'#1a1e28':'#2a3242',x,y,cw-4,rh-4);
   const L=wrapPx(n.n,cw-10,1);L.slice(0,2).forEach((l,i)=>ctext(l,y+(L.length>1?2:7)+i*10,1,own?'#ffffff':why==='LOCKED'?'#5a6274':'#d8e0f0',null,x+cw/2-2));
   if(ri<4)r(has(n.id)?br.c:'#2a3242',x+cw/2-3,y+rh-4,2,4)})});
 const n=TREE[treeC].nodes[treeR],why=treeCan(n,TREE[treeC],treeR),py=y0+12+5*rh+2;panel(PX+8,py,284,VH-py-34,'#0c121c');
 text(n.n,PX+14,py+4,2,TREE[treeC].c,null);rtext(why||(n.cost+' POINT'+(n.cost>1?'S':'')+(n.need?' + '+n.need[1]+' '+ITEMS[n.need[0]].n:'')+' · '+(touchSeen?'TAP AGAIN TO LEARN':bn('a')+' LEARN')),PX+286,py+6,1,why==='OWNED'?'#a8f080':why?'#ff8a7a':'#ffd94d',null);
 wrapPx(n.d+(n.need&&!has(n.id)?' Needs '+n.need[1]+' '+ITEMS[n.need[0]].n+' from the stash (you have '+stashN(n.need[0])+').':''),272,1).slice(0,4).forEach((l,i)=>text(l,PX+14,py+22+i*11,1,'#c8d0e0',null));
 backRow(VH-28)}
function shadeCss(c,k){const a=shade(c,k);return'rgb('+(a[0]*255|0)+','+(a[1]*255|0)+','+(a[2]*255|0)+')'}
function stashTabs(){['STASH','NOTES','TREASURES','FINDS'].forEach((t,i)=>{const x=PX+8+i*71,on=i===stashPage;hitbox(x,12,68,20,false,()=>{stashPage=i});r(on?'#ffd94d':'#1a2230',x,12,68,20);ctext(t,17,1,on?'#120a18':'#c8d0e0',null,x+34)})}
function hudNotes(){shell('','');stashTabs();hitbox(0,0,VW,VH,true,null);const met=SV.stats.met||{},K=SV.stats.kills||{},rows=Object.keys(NOTES);
 rows.forEach((k,i)=>{const y=40+i*24,F=FOES[k],seen=met[k]||K[k];r(seen?'#1e2836':'#141a24',PX+8,y,284,22);
  text(seen?F.n:'? ? ?',PX+14,y+2,1,seen?(F.boss?'#ffd94d':'#f0f0f8'):'#5a6274',null);rtext(K[k]?'BEATEN '+K[k]:seen?'MET':'',PX+286,y+2,1,K[k]?'#a8f080':'#8d94a8',null);
  if(seen)text(NOTES[k],PX+14,y+12,1,'#8d94a8',null)});
 const FD=SV.stats.found||{},tot=Object.values(FD).reduce((a,b)=>a+b,0);ctext('THINGS BROUGHT HOME '+tot+' · BEST HAUL '+(SV.stats.best||0)+' XP',VH-42,1,'#8d94a8',null);backRow(VH-28)}
function hudStash(){if(stashPage===1)return hudNotes();if(stashPage===2)return hudTreasure();if(stashPage===3)return hudFinds();shell('','');stashTabs();hitbox(0,0,VW,VH,true,null);
 FKINDS.forEach(([k,n,c],i)=>{const x=PX+8+i*48;r('#0c0814',x,36,46,14);r(c,x+1,37,3,12);text(n+' '+fPts(k),x+7,39,1,'#e8e4f5',null)});
 const ids=Object.keys(SV.stash).filter(id=>SV.stash[id]>0&&fListed(id)).sort((a,b)=>FKINDS.findIndex(f=>f[0]===fCat(a))-FKINDS.findIndex(f=>f[0]===fCat(b))||ITEMS[b].v-ITEMS[a].v);
 const cols=2,rh=13,rows=Math.max(1,Math.floor((VH-112)/rh)),pages=Math.max(1,Math.ceil(ids.length/cols)-rows+1);stScroll=Math.min(stScroll,pages-1);
 if(!ids.length)ctext('NOTHING HOME YET. GO FIND SOME THINGS.',80,1,'#8d94a8',null);
 ids.slice(stScroll*cols,(stScroll+rows)*cols).forEach((id,i)=>{const I=ITEMS[id],x=PX+10+(i%cols)*142,y=56+((i/cols)|0)*rh;r('#1e2836',x,y,136,rh-2);r(I.c,x+3,y+2,7,7);r((FKINDS.find(f=>f[0]===fCat(id))||[])[2]||'#888',x,y,2,rh-2);
  text(I.n,x+13,y+1,1,'#f0f0f8',null);rtext('x'+SV.stash[id],x+132,y+1,1,'#ffd94d',null)});
 if(pages>1)rtext((stScroll+1)+'/'+pages+' UP/DOWN',PX+290,VH-56,1,'#8d94a8',null);
 ctext('LEVEL '+SV.lvl+' · TRIPS '+SV.stats.trips+' · HOME '+SV.stats.home+' · KNOCKED OUT '+SV.stats.ko,VH-42,1,'#8d94a8',null);backRow(VH-28)}
function hudDecor(){shell('THE TOY BOX','FOR THE YARD');const rows=DECOR.length+1,vis=9,top=clamp(uiSel-4,0,rows-vis),step=21;
 for(let i=top;i<Math.min(rows,top+vis);i++){const y=44+(i-top)*step,on=i===uiSel;hitbox(PX+8,y-2,284,step-2,on,()=>{uiSel=i});r(on?'#ffd94d':'#0c0814',PX+7,y-3,286,step);r(on?'#2a3242':'#1a2230',PX+8,y-2,284,step-2);
  if(i===DECOR.length){text('PUT EVERYTHING AWAY',PX+14,y+2,1,'#ff8a7a',null);continue}
  const d=DECOR[i],st=decoState(d),out=SV.deco.placed.some(p=>p.id===d.id);
  text(st==='lock'?'? ? ?':d.n,PX+14,y+2,1,st==='own'?'#ffffff':st==='make'?'#a8f080':'#6a7284',null);
  rtext(st==='own'?(out?'IN THE YARD · MOVE':'PLACE'):st==='lock'?'SOMEBODY AT HOME HAS THIS':d.cost.map(c=>c[1]+' '+ITEMS[c[0]].n).join(' + '),PX+286,y+2,1,st==='own'?'#ffd94d':st==='make'?'#a8f080':'#6a7284',null)}
 ctext(SV.deco.placed.length+' OUT IN THE YARD · COMFORT +'+comfort()+' HEALTH · '+Object.keys(SV.deco.owned).length+'/'+DECOR.length+' OWNED',VH-42,1,'#8d94a8',null);backRow(VH-28)}
function misRows(x,y,w){const L=misList();if(!L.length){const ls=wrapPx('Nobody has asked for anything yet. Anyone at home with a ! over them has something to ask: walk up and talk.',w,1);ls.forEach((l,i)=>text(l,x,y+i*11,1,'#8d94a8',null));return y+ls.length*11+3}
 for(const m of L.slice(0,7)){r(WHO[m.who].c,x,y+1,3,20);text(m.n,x+8,y,1,m.ok?'#a8f080':'#ffffff',null);rtext(m.ok?'DONE - GO TELL '+WHO[m.who].n:m.p,x+w,y,1,m.ok?'#a8f080':'#ffd94d',null);text(WHO[m.who].n+': '+m.hint,x+8,y+11,1,'#8d94a8',null);y+=26}return y}
function hudDeploy(){shell('OUT THE GATE',DAYS[TODAY].n);const s=catStats();let y=44;
 if(DAYS[TODAY].d){for(const l of wrapPx(DAYS[TODAY].d,272,1).slice(0,3)){text(l,PX+14,y,1,'#ffd94d',null);y+=11}y+=4}
 text('MOUTH AND COLLAR HOLD '+s.pack+' THINGS',PX+14,y,1,'#f0f0f8',null);y+=13;text('THE STREET SEES YOU AS: '+repName()+' ('+Math.round(SV.rep||0)+')',PX+14,y,1,'#a8f080',null);y+=13;
 if(SV.strikes){text('ANIMAL CONTROL RECORD: '+SV.strikes+'/3 STRIKES. '+(3-(SV.clean||0))+' CLEAN TRIPS HOME CLEARS ONE',PX+14,y,1,SV.strikes>=2?'#ff5a4a':'#ffb060',null);y+=13}
 if(s.trapCap)text('SNARES: '+trapsToBring()+' / '+s.trapCap+(stashN('rope')<s.trapCap?'  (1 ROPE EACH - STASH HAS '+stashN('rope')+')':''),PX+14,y,1,'#c8a060',null);y+=16;
 if(crowTrusts()){const it=crowPay();text(SV.tipToday?'THE CROW KNOWS SOMETHING. HE WILL TELL YOU OUT THERE.':it?bn('sp')+': THE CROW\'S TIP, FOR 1 '+ITEMS[it].n:'THE CROW WANTS SOMETHING SHINY FOR A TIP (KEY, SPOON, TAG, RING)',PX+14,y,1,'#b8b8d0',null);y+=14;
  if(it&&!SV.tipToday){hitbox(PX+200,VH-46,80,22,false,()=>{const g=crowBuy();if(g)say('THE CROW TAKES THE '+ITEMS[g].n,3,'#b8b8d0')});r('#3a3a50',PX+200,VH-46,80,22);ctext('TIP',VH-41,2,'#d8d8f0',null,PX+240)}}
 y=misRows(PX+14,y,270);
 const gx=PX+60,gy=VH-46;hitbox(gx,gy,110,22,true,null);r('#a8f080',gx,gy,110,22);ctext(touchSeen?'GO':bn('a')+'  GO',gy+5,2,'#0c1810',null,gx+55);
 hitbox(gx+120,gy,70,22,false,()=>{state='home'});r('#2a2434',gx+120,gy,70,22);ctext('STAY',gy+5,2,'#c8c0d8',null,gx+155)}

/* ---------- outside ---------- */
/* the map in the corner (and bigger on the pause screen), drawn once from the same data as the ground */
let MINI=null;
function miniBuild(){const M=CITY,k=MAPW/M.w,W=MAPW,H=Math.ceil(M.h*k),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const rnd=seeded(31);x.fillStyle='#8cb866';x.fillRect(0,0,W,H);for(let i=0;i<W*H/60;i++){x.fillStyle=rnd()<.5?'rgba(255,255,220,.07)':'rgba(20,60,20,.07)';x.fillRect(rnd()*W,rnd()*H,1+rnd()*3,1+rnd()*2)}
 const S=MCELL*k,GR=groundRects(M),fill=(n,col,pad)=>{x.fillStyle=col;const L=GR[n];for(let i=0;i<L.length;i+=4)x.fillRect(L[i]*S-(pad||0),L[i+1]*S-(pad||0),L[i+2]*S+.5+(pad||0)*2,L[i+3]*S+.5+(pad||0)*2)};
 fill('park','#7cc860');fill('wood','#4f8a44');fill('court','#6aa890');fill('dirt','#c8a878');fill('trail','#e0cfa0');
 fill('water','#3a6a98',1.2);fill('water','#6ab0e0');x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=.8;{const L=GR.water;for(let i=0;i<L.length;i+=4){if(rnd()>.25)continue;const px=L[i]*S+rnd()*L[i+2]*S,py=L[i+1]*S+rnd()*L[i+3]*S;x.beginPath();x.moveTo(px-2,py);x.quadraticCurveTo(px,py-1.4,px+2,py);x.stroke()}}
 /* streets by kind: the main road orange and wide-cased, avenues yellow, side streets cream (a road atlas's colours) */
 const road=(kd,col,pad)=>{x.fillStyle=col;const L=GR.road,K=GR.roadk;for(let i=0;i<L.length;i+=4){if(kd>=0&&K[i/4]!==kd)continue;x.fillRect(L[i]*S-(pad||0),L[i+1]*S-(pad||0),L[i+2]*S+.5+(pad||0)*2,L[i+3]*S+.5+(pad||0)*2)}};
 fill('lot','#4a4448',1);road(-1,'#3a3640',1.3);road(3,'#5a3018',2);road(4,'#5a3018',2);fill('walk','#d8d0bc');fill('lot','#cfc8b8');
 road(-1,'#f8f0dc');road(2,'#fbe38a');road(3,'#f6a84a');road(4,'#e88a3a');
 /* trees: the real ones */for(const t of M.trees){const px=t.x*k,py=t.y*k,r=(t.pine?1.7:2.2)*(t.s||1);x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.arc(px+.8,py+.8,r,0,6.283);x.fill();x.fillStyle=t.pine?'#2f6a3a':'#3f8a3a';x.beginPath();x.arc(px,py,r,0,6.283);x.fill();x.fillStyle=t.pine?'#4a8a50':'#6ab850';x.beginPath();x.arc(px-r*.3,py-r*.3,r*.5,0,6.283);x.fill()}
 /* buildings: a shadow, a roof */const ROOF=['#c8705a','#b86048','#d88a68','#a85a50','#c07850','#8a6a70'];
 /* a house in its own roof colour; shops and big buildings flat grey roofs */
 for(const B of M.blds){const bx=B.x*k,by=B.y*k,bw=Math.max(1.6,B.w*k),bh=Math.max(1.6,B.h*k);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(bx+1,by+1,bw,bh);x.fillStyle=B.roof?shade(B.roof,1.35):B.w*B.h>2600?'#a8a4a0':ROOF[(hh(B.x,B.y)*ROOF.length)|0];x.fillRect(bx,by,bw,bh);x.fillStyle='rgba(255,255,255,.22)';x.fillRect(bx,by,bw,Math.max(.6,bh*.35));x.strokeStyle='rgba(40,20,20,.55)';x.lineWidth=.5;x.strokeRect(bx+.25,by+.25,bw-.5,bh-.5)}
 /* street names along the streets, and the shops marked */
 if(typeof STREETMAP!=='undefined'){const best={},U=MU*k;for(const e of STREETMAP.edges){if(e[6]<0)continue;const p=e[3];for(let j=2;j<p.length;j+=2){const L=Math.hypot(p[j]-p[j-2],p[j+1]-p[j-1])*U;const nm=STREETMAP.names[e[6]];(best[nm]||(best[nm]=[])).push([L,p[j-2]*U,p[j-1]*U,p[j]*U,p[j+1]*U,e[5]])}}
  x.textAlign='center';x.textBaseline='middle';for(const nm in best){const L=best[nm].sort((a,b)=>b[0]-a[0]),put=[];
   for(const g of L){if(put.length>=3)break;const[len,ax,ay,bx,by,kd]=g,mx=(ax+bx)/2,my=(ay+by)/2;x.font='bold '+(kd===3?9:7)+'px sans-serif';const tw=x.measureText(nm).width;if(len<tw+6||put.some(q=>Math.hypot(q[0]-mx,q[1]-my)<260))continue;put.push([mx,my]);
    let a=Math.atan2(by-ay,bx-ax);if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;x.save();x.translate(mx,my);x.rotate(a);x.lineWidth=2.4;x.strokeStyle='rgba(255,250,235,.9)';x.strokeText(nm,0,.5);x.fillStyle=kd===3?'#6a2a10':'#4a3a2a';x.fillText(nm,0,.5);x.restore()}}}
 if(M.shops){x.textAlign='center';x.textBaseline='middle';for(const s of M.shops){const L=SHOPLOOK[s.kind]||SHOPLOOK.office,px=s.x*k,py=s.y*k;x.fillStyle=L[1];x.beginPath();x.arc(px,py,5.2,0,6.283);x.fill();x.strokeStyle='#fff8e8';x.lineWidth=1.2;x.stroke();
  x.font='6px sans-serif';x.fillStyle='#fff';x.fillText(L[2],px,py+.4)}}
 /* past the town limit (north of the shops on the north side of the main road): blank parchment, and a dashed line */
 if(typeof MAPNORTH!=='undefined'&&M.limY){const lim=()=>{x.beginPath();x.moveTo(0,0);for(let px=0;px<=M.w;px+=24)x.lineTo(px*k,M.limY(px)*k);x.lineTo(W,0);x.closePath()};
  x.fillStyle='#e8dcbc';lim();x.fill();x.save();lim();x.clip();x.strokeStyle='rgba(120,90,50,.16)';x.lineWidth=1;for(let i=-H;i<W;i+=9){x.beginPath();x.moveTo(i,0);x.lineTo(i+H,H);x.stroke()}x.restore();
  x.strokeStyle='#7a5a38';x.lineWidth=2;x.setLineDash([6,4]);x.beginPath();for(let px=0;px<=M.w;px+=24){const py=M.limY(px)*k;px?x.lineTo(px*k,py):x.moveTo(0,py)}x.stroke();x.setLineDash([]);
  x.font='bold 13px serif';x.fillStyle='#7a5a38';x.textAlign='center';x.fillText('TOWN LIMIT',W*.3,M.limY(M.w*.3)*k-14)}
 const R=M.homeRect;x.strokeStyle='#30c8b0';x.lineWidth=2;x.strokeRect(R.x*k-2,R.y*k-2,R.w*k+4,R.h*k+4);
 /* a frame and a compass rose */x.strokeStyle='#5a4028';x.lineWidth=3;x.strokeRect(1.5,1.5,W-3,H-3);x.strokeStyle='#e8d8b0';x.lineWidth=1;x.strokeRect(5,5,W-10,H-10);
 {const cx=W-46,cy=46;x.fillStyle='rgba(250,240,210,.85)';x.beginPath();x.arc(cx,cy,30,0,6.283);x.fill();x.strokeStyle='#5a4028';x.lineWidth=1.5;x.stroke();
  for(let i=0;i<4;i++){const a=i*Math.PI/2-Math.PI/2;x.fillStyle=i===0?'#c84a3a':'#5a4028';x.beginPath();x.moveTo(cx+Math.cos(a)*24,cy+Math.sin(a)*24);x.lineTo(cx+Math.cos(a+.35)*7,cy+Math.sin(a+.35)*7);x.lineTo(cx+Math.cos(a-.35)*7,cy+Math.sin(a-.35)*7);x.fill()}
  x.fillStyle='#5a4028';x.font='bold 11px sans-serif';x.textAlign='center';x.fillText('N',cx,cy-29)}
 MINI=c}
/* the corner map: a window on the town around the cat (the whole town is on the pause screen) */
function miniWin(x,y,S){const k=S/2600;hx.save();r('#0c0814',x-1,y-1,S+2,S+2);hx.beginPath();hx.rect(x,y,S,S);hx.clip();miniDraw(x+S/2-C.x*k,y+S/2-C.y*k,k,false);hx.restore();hx.strokeStyle='#0c0814';hx.lineWidth=1;hx.strokeRect(x-.5,y-.5,S+1,S+1)}
function miniDraw(mx,my,k,big){const M=CITY,mw=M.w*k,mh=M.h*k,d=big?3:2;r('#0c0814',mx-1,my-1,mw+2,mh+2);hx.globalAlpha=big?1:.88;hx.drawImage(MINI,mx,my,mw,mh);hx.globalAlpha=1;if(typeof fogDraw==='function')fogDraw(mx,my,k);
 for(const x of M.ext){r('#0c0814',mx+x.x*k-d-1,my+x.y*k-d-1,d*2+2,d*2+2);r('#a8f080',mx+x.x*k-d,my+x.y*k-d,d*2,d*2)}
 for(const q of RUN.drops)if(q.q)r('#f070a8',mx+q.x*k-d,my+q.y*k-d,d*2,d*2);
 if(RUN.vehs)for(const v of RUN.vehs){const c=v.kind==='police'?(((time*6)|0)%2?'#ff3030':'#3060ff'):v.kind==='van'?'#ffa020':v.kind==='garbage'?'#3ac050':v.kind==='bus'?'#ffe040':v.wreck?'#ff8a20':'#c8c8d0';r(c,mx+v.x*k-1.5,my+v.y*k-1.5,big||v.kind!=='car'?3:2,big||v.kind!=='car'?3:2)}
 for(const e of RUN.foes)if(!e.dead&&(e.al||FOES[e.kind].boss||e.kind==='dog'))r(e.al?'#ff6a5a':'#c88a40',mx+e.x*k-1.5,my+e.y*k-1.5,3,3);
 nbMini(mx,my,k);lostMini(mx,my,k);tipMini(mx,my,k);teamMini(mx,my,k);southMini(mx,my,k);heistMini(mx,my,k);wwMini(mx,my,k);
 if(RUN.heatSeen&&heatLv()>=1&&RUN.heatUnseen>.5){hx.strokeStyle=((time*3)|0)%2?'#ff5a4a':'#ffb0a0';hx.lineWidth=1;hx.beginPath();hx.arc(mx+RUN.heatSeen.x*k,my+RUN.heatSeen.y*k,Math.max(4,(240+heatLv()*60)*k),0,6.283);hx.stroke()}
 if(coop())for(const p of PARTY)if(!p.out&&p.c!==C){r('#120a18',mx+p.c.x*k-d,my+p.c.y*k-d,d*2,d*2);r(p.c.col,mx+p.c.x*k-d+.5,my+p.c.y*k-d+.5,d*2-1,d*2-1)}
 r('#120a18',mx+C.x*k-d-1,my+C.y*k-d-1,d*2+2,d*2+2);r(((time*4)|0)%2?'#ffd94d':'#ffffff',mx+C.x*k-d,my+C.y*k-d,d*2,d*2);return[mw,mh]}
function hudRaid(){const s=catStats(),M=RUN.M;
 /* floating numbers and marks, pinned to the world */
 for(const e of RUN.foes){if(e.dead||!seen(e.x,e.y))continue;const F=FOES[e.kind],p=project(e.x,(e.z||0)+13*F.sc+6,e.y);if(!p)continue;
  if(e.hp<e.max&&!F.boss){bar(p.x-13,p.y,26,3,e.hp/e.max,'#f85858')}
  if(F.boss&&e.al){bar(VW/2-80,VH-10,160,6,e.hp/e.max,'#f85858');rtext(F.n,VW/2-88,VH-12,1,'#ffd94d','#120a18')}
  if(e.al&&!(e.hp<e.max))ctext('!',p.y-14,3,'#ff6a5a','#120a18',p.x);else if(!e.al&&e.aw>.15)ctext('?',p.y-14,3,'#ffd94d','#120a18',p.x)}
 for(const q of RUN.txt){const p=project(q.x,q.z,q.y);if(p)ctext(q.s,p.y,isNaN(+q.s)&&q.s[0]!=='-'&&q.s[0]!=='+'?1:2,q.c,'#120a18',p.x)}
 for(const x of(C.exts||M.ext)){if(Math.hypot(x.x-C.x,x.y-C.y)>300)continue;const p=project(x.x,30,x.y);if(p&&p.x>0&&p.x<VW&&p.y>0&&p.y<VH)ctext(x.n,p.y,1,'#a8f080','#120a18',p.x)}
 /* health, what you carry, and the three moves' cooldowns: one panel, top left */
 panel(6,6,128,52,'rgba(10,14,22,.78)');bar(12,11,116,8,C.hp/s.hp,C.hp<s.hp*.3?'#f85858':'#58d078');text(Math.max(0,Math.ceil(C.hp))+'',14,9,1,'#ffffff','#120a18');
 for(let i=0;i<s.pack;i++){const it=RUN.pack[i],x=12+i*(s.pack>9?10.5:12.6);r('#0c0814',x,24,10,10);r(it?ITEMS[it].c:'#2a3242',x+1,25,8,8)}
 text(RUN.pack.length>=s.pack?'FULL':RUN.pack.length+'/'+s.pack,12,36,1,RUN.pack.length>=s.pack?'#ff8a7a':'#8d94a8','#120a18');
 if(has('trap'))rtext('SNARES '+(RUN.trapN+RUN.pack.filter(i=>i==='rope').length),128,36,1,'#e0c080','#120a18');
 {const cd=[['POUNCE'+(s.charges>1?' '+C.charges:''),C.charges>0?1:1-C.dashCd/s.pounceCd,C.charges>0?'#3a6ac0':'#2a3a5a'],['YOWL',C.yowlCd>0?1-C.yowlCd/20:C.bHold>0?C.bHold/.7:1,C.yowlCd>0?'#5a3a2a':'#c86a30']];
  if(has('hiss'))cd.push(['HISS',1-C.hissCd/CATBASE.hissCd,C.hissCd>0?'#2a5a3a':'#3a9a50']);
  const w=(116-(cd.length-1)*3)/cd.length;cd.forEach(([l,f,c],i)=>{const x=12+i*(w+3);r('#0c0814',x-1,45,w+2,10);r('#1a2230',x,46,w,8);r(c,x,46,w*clamp(f,0,1),8);ctext(l,46,1,f>=1?'#ffffff':'#c8d0e0',null,x+w/2)})}
 /* what is going on with you: a short column under it, down the left edge */
 {let y=64;const chip=lbl=>c=>{const w=tw(lbl,1)+10;r('#0c0814',6,y-1,w+2,14);r(c,7,y,w,12);text(lbl,12,y+1,1,'#ffffff','#120a18');y+=16},st=[];
  if(C.mouth)st.push(['CARRYING '+ITEMS[C.mouth].n,'#8a6a30']);if(C.up&&C.up.perch)st.push(['ON THE '+(C.up.perch==='dump'?'DUMPSTER':C.up.perch.toUpperCase()),'#3a7a3a']);else if(C.up)st.push(['UP A TREE','#3a7a3a']);
  if(C.sneak)st.push([hideSpot(M,C.x,C.y)&&!(C.stink>0)?(underCar(M,C.x,C.y)?'UNDER A CAR':'HIDDEN'):'SNEAKING','#5a4a8a']);if(C.sniff)st.push(['SNIFFING','#6a4a9a']);
  if(C.wet>0)st.push(['WET','#3a7aa8']);if(C.stink>0)st.push(['STINKY','#6a8a30']);for(const[l,c]of st)chip(l)(c)}
 /* the map, the sky */
 let mx,my=8,mw,mh;if(RUN.inside){mw=110;mh=22;mx=VW-mw-8;panel(mx,my,mw,mh,'#16202c','#ffe9c8');ctext('INSIDE',my+7,1,'#ffe9c8',null,mx+mw/2)}else{if(!MINI)miniBuild();mw=mh=touchSeen?66:110;mx=VW-mw-8;miniWin(mx,my,mw)}
 {const t=RUN.t,y=my+mh+5,ph=t<RAID.dusk?0:t<RAID.night?1:2;bar(mx,y,mw,5,t/RAID.night,['#ffd94d','#ff9a50','#6a7ae0'][ph],'#1a1e30');r('#ff9a50',mx+mw*RAID.dusk/RAID.night-1,y-1,2,7);
  rtext(['DAY','DUSK','NIGHT'][ph],VW-8,y+8,1,['#ffe9a0','#ffb070','#9ab0ff'][ph],'#120a18');ctext(RUN.inside?RUN.inside.n:areaName(M,C.x,C.y),7,1,'#ffffff','#120a18')}
 heatHud();nbHud();
 /* which way is home */
 {let b=null,bd=1e9;for(const x of(RUN.inside?RUN.inside.exitList:(C.exts||M.ext))){const d=Math.hypot(x.x-C.x,x.y-C.y);if(d<bd){bd=d;b=x}}const p=project(b.x,4,b.y),homeX=!RUN.inside&&M===CITY&&(coop()&&C.homeX!==undefined?Math.hypot(b.x-C.homeX,b.y-C.homeY)<120:Math.hypot(b.x-CITY.home.x,b.y-CITY.home.y)<120);if(!homeX)
  if(!p||p.x<20||p.x>VW-20||p.y<20||p.y>VH-20){const a=Math.atan2(b.y-C.y,b.x-C.x),rx=VW*.36,ry=VH*.34,ax=VW/2+Math.cos(a)*rx,ay=VH/2+Math.sin(a)*ry;
   hx.save();hx.translate(ax,ay);hx.rotate(a);hx.fillStyle='#a8f080';hx.strokeStyle='#120a18';hx.lineWidth=2;hx.beginPath();hx.moveTo(9,0);hx.lineTo(-5,-6);hx.lineTo(-5,6);hx.closePath();hx.stroke();hx.fill();hx.restore();
   ctext(b.n,ay+9,1,'#a8f080','#120a18',clamp(ax,40,VW-40))}}
 /* what the A button does here */
 if(RUN.search){const K=CONT[RUN.search.c.kind];bar(VW/2-50,VH-24,100,7,RUN.search.t/(K.t*s.search),'#ffd94d');ctext('SEARCHING '+K.n,VH-40,1,'#ffffff','#120a18')}
 else if(RUN.ext&&RUN.leftHome&&!C.down){bar(VW/2-60,VH-24,120,8,RUN.extT/RAID.extractT,'#a8f080');ctext(RUN.extT>0?'GOING HOME...':'HOLD STILL TO GO HOME',VH-40,1,'#a8f080','#120a18')}
 else if(PROMPT&&!C.down&&!RUN.nbTalk)banner(PROMPT.k==='npc'||PROMPT.k==='door'||PROMPT.k==='board'||PROMPT.k==='valve'?(touchSeen?'TAP A - ':bn('a')+'  ')+PROMPT.n:touchSeen?PROMPT.n.replace('SEARCH ','')+' - HOLD '+(PROMPT.k==='bowl'?'EAT':'SEARCH'):(PROMPT.k==='bowl'?'':'HOLD ')+bn('a')+'  '+PROMPT.n,VH-34,PROMPT.k==='npc'?PROMPT.nb.B.c:PROMPT.k==='door'?(PROMPT.shut?'#ff8a7a':'#ffe9c8'):'#ffffff');
 if(C.hp<s.hp*.3&&!C.down){const g=hx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.36,VW/2,VH/2,Math.hypot(VW,VH)*.55),al=.32+.14*Math.sin(time*6);g.addColorStop(0,'rgba(200,30,30,0)');g.addColorStop(1,'rgba(200,30,30,'+al+')');hx.fillStyle=g;hx.fillRect(0,0,VW,VH)}}
/* the heat: five paws, top middle. Solid while someone sees you, blinking while they search */
function paw(x,y,s,c){hx.fillStyle=c;hx.beginPath();hx.ellipse(x,y+s*.25,s*.42,s*.34,0,0,6.283);hx.fill();for(const [a,b] of[[-.42,-.2],[-.15,-.42],[.15,-.42],[.42,-.2]]){hx.beginPath();hx.arc(x+a*s,y+b*s,s*.16,0,6.283);hx.fill()}}
function heatHud(){const lv=heatLv();if(!lv&&!(RUN.heat>.05))return;const s=10,x0=VW/2-2*(s+5),y=24,hunt=RUN.heatUnseen>.5,blink=hunt&&((time*3)|0)%2;
 for(let i=0;i<5;i++){const x=x0+i*(s+5);paw(x,y,s+2,'#120a18');paw(x,y,s,i<lv?(blink?'#ffb0a0':'#ff4a3a'):i===lv&&RUN.heat%1>.05?'rgba(255,74,58,'+(.25+.5*(RUN.heat%1))+')':'rgba(60,64,80,.8)')}
 if(lv)ctext((hunt?HEATN[lv]+' - SEARCHING':HEATN[lv])+(SV.strikes?'  ·  RECORD '+SV.strikes+'/3':''),34,1,hunt?'#ffb0a0':'#ff6a5a','#120a18')}
function hudPause(){shell('PAUSED',pauseFrom==='raid'?areaName(CITY,C.x,C.y)||'OUTSIDE':'HOME');
 if(pauseFrom==='raid'){if(!MINI)miniBuild();const k=178/CITY.h,mw=CITY.w*k;miniDraw(PX+10,36,k,true);
  let y=40;const x=PX+18+mw,w=300-28-mw;if(!misList().length)y=misRows(x,y,w);for(const m of misList()){wrapPx(m.n,w,1).slice(0,2).forEach(l=>{text(l,x,y,1,m.ok?'#a8f080':'#ffffff',null);y+=10});text(m.ok?'DONE':m.p,x,y,1,m.ok?'#a8f080':'#ffd94d',null);y+=15}
  text('CARRYING '+RUN.pack.length+'/'+catStats().pack+(heatLv()?' · HEAT '+heatLv():''),x,VH-24-pauseItems().length*21,1,'#c8d0e0',null)}
 else misRows(PX+14,44,270);
 const LB={go:'KEEP GOING',map:'THE TOWN MAP',tut:'SKIP THE TIPS',mus:'MUSIC: '+(SV.mus===0?'OFF':'ON'),cat:'YOUR CAT',quit:pauseFrom==='home'?'QUIT TO TITLE':(pauseSure?'SURE? YOU LOSE WHAT YOU CARRY':'GIVE UP AND GO HOME')},ids=pauseItems(),it=ids.map(k=>LB[k]);
 /* out on a trip the buttons sit in the right-hand column, clear of the map */
 const rc=pauseFrom==='raid',mw=CITY.w*178/CITY.h,bx=rc?PX+18+mw:PX+50,bw=rc?300-28-mw:200;
 it.forEach((s,i)=>{const yy=VH-12-ids.length*21+i*21,on=i===uiSel;hitbox(bx,yy-3,bw,18,on,()=>{uiSel=i;pauseSure=false});r(on?'#ffd94d':'#0c0814',bx-1,yy-4,bw+2,20);r(on?'#2a3242':'#1a2230',bx,yy-3,bw,18);if(on)text('>',bx+5,yy,1,'#ffd94d',null);ctext(s.length>24&&bw<190?s.replace('SURE? YOU LOSE WHAT YOU CARRY','SURE? LOSE WHAT YOU CARRY'):s,yy,1,ids[i]==='quit'?'#ff8a7a':'#ffffff',null,bx+bw/2)})}
function hudEnd(win){const R0=RUN.result||{};r(win?'rgba(14,26,14,.86)':'rgba(30,10,12,.86)',0,0,VW,VH);
 const rv=R0.cause&&VNAME[R0.cause]&&R0.cause!=='bike';ctext(win?'HOME':R0.putdown?'THREE STRIKES':R0.caught?(R0.strike?'STRIKE '+R0.strike:'CAUGHT'):rv?'RUN OVER':'KNOCKED OUT',22,5,win?'#a8f080':'#ff6a5a','#120a18');
 let y=82;const line=(a,b,c)=>{text(a,VW/2-110,y,2,'#c8d0e0','#120a18');rtext(b,VW/2+110,y,2,c||'#ffffff','#120a18');y+=18};
 if(win){ctext(R0.n?'You drop it all on the porch. Erin screams a little.':'You come home with nothing, and that is fine.',62,1,'#e0f0d8','#120a18');
  for(const t of R0.trNew||[])line('ON THE SHELF',ITEMS[t].n,ITEMS[t].c);
  const ids=Object.keys(R0.got||{});ids.slice(0,6-(R0.trNew||[]).length).forEach(id=>line((RUN.fNew&&RUN.fNew.includes(id)?'NEW! ':'')+ITEMS[id].n,'x'+R0.got[id],ITEMS[id].c));if(ids.length>6)line('...and more','+'+(ids.length-6));
  line('WORTH','+'+(R0.val||0)+' XP','#58c8f8');if(R0.hb)line('MOST WANTED','+'+R0.hb+' XP','#ff6a5a')}
 else{ctext(R0.standing?'Animal control knows you. The whole street vouched for you. Just a warning (good standing used up).':R0.putdown?'Animal control kept '+((SV.cat&&SV.cat.name)||'the cat')+' this time. For good.':R0.strike===2?'Final warning. Will paid the fine: half of the stash. One more and they keep you.':R0.strike===1?'It is on your record now. Will picked you up. Three strikes and they keep you.':R0.caught?'Animal control. Will picked you up from the shelter. Just a warning this time.':rv?VNAME[R0.cause].replace(/^THE /,'The ').replace(/^A /,'A ').toLowerCase().replace(/^./,c=>c.toUpperCase())+' never saw you. Will rushed you to the emergency vet.':R0.cause==='bike'?'A bike. You never heard it coming. Erin carried you home.':R0.cause==='broom'||R0.cause==='shoe'?'Somebody had had enough of you. Erin found you under a hedge.':R0.cause==='dog'?'A dog on a leash. Louie would never.':'You wake up in the yard. Louie is licking your face.',62,1,'#f0d8d8','#120a18');if(R0.putdown){line('WILL AND ERIN','DID EVERYTHING','#c8c8d0');line('THE YARD','REMEMBERS','#c8c8d0')}else{line('LEFT OUT THERE',R0.lost?R0.lost+' THING'+(R0.lost===1?'':'S'):'NOTHING',R0.lost?'#ff8a7a':'#c8d0e0');if(R0.fine)line('THE FINE','-'+R0.fine+' FROM THE STASH','#ff8a7a');if(R0.caught)line('RECORD',(SV.strikes||0)+'/3 STRIKES',(SV.strikes||0)>=2?'#ff5a4a':'#ffb060')}if(R0.kept&&R0.kept.length)line('KEPT (PACK RAT)',String(R0.kept.length),'#a8f080')}
 line('CHASED OFF',String(R0.kills||0));line('TIME OUT',((R0.t||0)/60|0)+':'+String((R0.t||0)%60|0).padStart(2,'0'));if(R0.lvl)line('LEVEL UP','LEVEL '+SV.lvl,'#ffd94d');
 if(win&&RUN.cleared)line('RECORD','ONE STRIKE OFF','#a8f080');
 if(RUN.repGain&&Math.abs(RUN.repGain)>=1)line('GOOD CAT',(RUN.repGain>0?'+':'')+Math.round(RUN.repGain)+' ('+repName()+')',RUN.repGain>0?'#a8f080':'#ff8a7a');
 if(RUN.endT>.6){hx.globalAlpha=Math.min(1,(RUN.endT-.6)*3)*(.6+.4*Math.sin(time*4));ctext(touchSeen?'TAP TO GO ON':bn('a')+'  GO ON',VH-36,3,'#ffffff');hx.globalAlpha=1}}

/* the cat screen. The name is a real text box laid over the canvas, so a phone shows its own keyboard */
let NB=null;
function nameBox(show,focus){if(!NB){NB=document.createElement('input');NB.id='catname';NB.maxLength=12;NB.autocomplete='off';NB.spellcheck=false;NB.setAttribute('autocapitalize','characters');NB.placeholder='TYPE A NAME';
  NB.style.cssText='position:absolute;z-index:5;border:2px solid #ffd94d;border-radius:4px;background:#0c121c;color:#ffffff;font:900 16px "Arial Black",Arial,sans-serif;padding:2px 8px;text-transform:uppercase;outline:none';
  NB.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape')NB.blur()});NB.addEventListener('keyup',e=>e.stopPropagation());
  NB.addEventListener('input',()=>{if(CT)CT.name=NB.value.toUpperCase()});NB.addEventListener('focus',()=>{uiSel=0});document.body.appendChild(NB)}
 if(!show){NB.style.display='none';if(document.activeElement===NB)NB.blur();return}
 if(NB.style.display!=='block'){NB.value=CT?CT.name:'';NB.style.display='block'}if(focus)NB.focus()}
function hudCat(){const tall=VH>VW*.9,W0=tall?VW-16:Math.min(250,VW*.62),x=tall?8:VW-W0-10,y0=tall?Math.round(VH*.4):14,H0=tall?VH-y0-8:VH-28;panel(x,y0,W0,H0,'rgba(12,16,26,.9)','#ffd94d');
 text(catFirst?'WHO IS THIS?':'YOUR CAT',x+12,y0+8,3,'#ffd94d','#403010');
 const rows=[['NAME',CT.name||'...'],['COAT',COATS[CT.coat].n],['COLLAR',COLLARS[CT.collar][0]],['IS A',CT.girl?'GIRL':'BOY'],['',catFirst?"THAT'S MY CAT":'DONE']],rh=Math.min(34,(H0-62)/5);
 rows.forEach((rw,i)=>{const y=y0+36+i*rh,on=i===uiSel;hitbox(x+8,y,W0-16,rh-4,on,()=>{uiSel=i});
  if(i===4){r(on?'#ffd94d':'#a8f080',x+30,y+2,W0-60,rh-8);ctext(rw[1],y+rh/2-8,2,'#0c1810',null,x+W0/2);return}
  r(on?'#2a3242':'#161e2a',x+8,y,W0-16,rh-4);if(on)r('#ffd94d',x+8,y,3,rh-4);text(rw[0],x+16,y+3,1,'#8d94a8',null);
  if(i===0)return;
  const vx=x+W0/2+20,big=tw(rw[1],2)<W0/2-56;ctext(rw[1],y+(big?12:14),big?2:1,'#ffffff',null,vx);
  /* arrows: tap to change */
  hitbox(x+W0/2-58,y,30,rh-4,false,()=>{uiSel=i;if(i===1)CT.coat=(CT.coat+COATS.length-1)%COATS.length;else if(i===2)CT.collar=(CT.collar+COLLARS.length-1)%COLLARS.length;else CT.girl=!CT.girl});
  hitbox(x+W0-42,y,30,rh-4,false,()=>{uiSel=i;if(i===1)CT.coat=(CT.coat+1)%COATS.length;else if(i===2)CT.collar=(CT.collar+1)%COLLARS.length;else CT.girl=!CT.girl});
  text('<',x+W0/2-48,y+10,2,'#ffd94d',null);text('>',x+W0-32,y+10,2,'#ffd94d',null)});
 /* lay the text box over the NAME row */
 const rc=stage.getBoundingClientRect(),k=rc.width/VW;nameBox(true);NB.style.left=(rc.left+(x+60)*k)+'px';NB.style.top=(rc.top+(y0+38)*k)+'px';NB.style.width=((W0-76)*k)+'px';NB.style.height=((rh-8)*k)+'px';NB.style.fontSize=Math.max(14,Math.round(12*k))+'px';
 if(!catFirst&&!touchSeen)ctext(bn('b')+' TO GO BACK',y0+H0-16,1,'#8d94a8',null,x+W0/2)}
function drawHud(){HIT=[];padLabels();if(state!=='cat'&&NB&&NB.style.display==='block')nameBox(false);hx.setTransform(hudS,0,0,hudS,0,0);hx.clearRect(0,0,VW,VH);
 if(state==='splash')hudSplash();else if(state==='title')hudTitle();else if(state==='menu')hudMenu();else if(state==='settings')hudSettings();else if(state==='keys')hudKeys();else if(state==='credits')hudCredits();else if(state==='lobby')hudLobby();else if(state==='pend')hudPartyEnd();
 else if(state==='cat')hudCat();
 else if(state==='home'||state==='place')hudHome();else if(state==='house')hudHouse();
 else if(state==='talk'){hudLevel();hudTalk()}
 else if(state==='tree')hudTree();else if(state==='stash')hudStash();else if(state==='decor')hudDecor();else if(state==='deploy')hudDeploy();
 else if(state==='raid'){if(coop())partyHud();else hudRaid()}
 else if(state==='pause'){if(pauseFrom==='raid'){if(coop())partyHud();else hudRaid()}hudPause()}
 else if(state==='over')hudEnd(false);else if(state==='win')hudEnd(true);
 if(banT>0&&(state==='raid'||state==='home'||state==='place'))banner(banMsg,state==='raid'?(coop()?VH*.7:heatLv()?48:36):46,banCol)}
