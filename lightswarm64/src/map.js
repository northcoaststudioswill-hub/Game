/* =====================================================================
   LIGHTSWARM 64 - the world map
   Will's ask: a giant map you clear however you see fit. Every place is a
   node on one map, grouped by the game it comes from, joined by paths.
   Any open place can be played in any order; lit places glow gold.
   Stick or arrows move to the nearest place in that direction, the camera
   follows. On a phone, tap a place to pick it, tap it again to go.
   ===================================================================== */
'use strict';
const RGC={'POCKET LANTERN':'#f8e060','OUTDOOR CAT':'#c08040','SPROUTWILD':'#7ac74f','ROOTDEEP':'#b83848','CLANKAWATCH':'#40a0ff','ZEPHYR':'#c8d8f0',
 'GUTTERCROWN':'#7a1c22','SECOND CHANCE':'#b8b8c8','STARHAVEN':'#a080ff','SOOTBORN':'#ff6a3d','THE QUIET BETWEEN':'#d9a441','DRAWERBOUND':'#c8a070','GOT NEXT':'#ff2d78','DREAMSTATE':'#b8202e'};
const mxy=p=>MAPXY[p.id]||[0,0];
function mapNav(i,op){if(!op.length)return 0;i=Math.min(i,op.length-1);const c=mxy(op[i]);
 for(const [k,dx,dy] of [['up',0,-1],['down',0,1],['left',-1,0],['right',1,0]]){if(!pressed(k))continue;let best=-1,bs=1e9;
  op.forEach((p,j)=>{if(j===i)return;const q=mxy(p),vx=q[0]-c[0],vy=q[1]-c[1],d=Math.hypot(vx,vy)||1,cs=(vx*dx+vy*dy)/d;if(cs<.3)return;const sc=d*(2.2-cs*1.2);if(sc<bs){bs=sc;best=j}});
  if(best>=0){snd(520,.04);return best}}
 return i}
function menuPlace(){const op=PLACES.filter(placeOpen),lit=PLACES.filter(p=>SV.stat.winsAt&&SV.stat.winsAt[p.id]).length;
 const W=HW,wide=HW>HH*1.3,top=22,bot=HH-(wide?74:96),K=.56,cx=120,cy=(top+bot)/2,sel=op[Math.min(G.li||0,op.length-1)]||PLACES[0],t=mxy(sel);
 if(G.mcx===undefined){G.mcx=t[0];G.mcy=t[1]}G.mcx+=(t[0]-G.mcx)*.15;G.mcy+=(t[1]-G.mcy)*.15;
 const P=id=>{const q=MAPXY[id]||[0,0];return[cx+(q[0]-G.mcx)*K,cy+(q[1]-G.mcy)*K]};
 r('#0a0814',-MX,0,W,HH);
 /* faint grid, like a map table */
 hx.globalAlpha=.08;for(let gx=-400;gx<=400;gx+=40){const x=cx+(gx-G.mcx)*K;r('#a8a0d0',x,top,1,bot-top)}for(let gy=-300;gy<=350;gy+=40){const y=cy+(gy-G.mcy)*K;if(y>top&&y<bot)r('#a8a0d0',-MX,y,W,1)}hx.globalAlpha=1;
 hx.save();hx.beginPath();hx.rect(-MX,top,W,bot-top);hx.clip();
 /* regions */
 const rg={};for(const p of PLACES){const g=REGION[p.id]||'?';(rg[g]=rg[g]||[]).push(P(p.id))}
 for(const g in rg){const L=rg[g],x=L.reduce((a,q)=>a+q[0],0)/L.length,y=L.reduce((a,q)=>a+q[1],0)/L.length;let rr=26;for(const q of L)rr=Math.max(rr,Math.hypot(q[0]-x,q[1]-y)+22);
  hx.globalAlpha=.13;hx.fillStyle=RGC[g]||'#ffffff';hx.beginPath();hx.arc(x,y,rr,0,7);hx.fill();const ly=y-rr+3,lw=tw(g,1)/2+4,hit=PLACES.some(p=>{const q=P(p.id);return Math.abs(q[0]-x)<lw+22&&ly>q[1]-12&&ly<q[1]+16});if(!hit){hx.globalAlpha=.4;text(g,x-tw(g,1)/2,ly,1,RGC[g]||'#ffffff',null)}hx.globalAlpha=1}
 /* paths */
 hx.lineWidth=1.4;for(const [a,b] of MAPEDGE){const pa=PLACES.find(p=>p.id===a),pb=PLACES.find(p=>p.id===b);if(!pa||!pb)continue;const A=P(a),B=P(b),la=SV.stat.winsAt[a]&&SV.stat.winsAt[b];
  hx.strokeStyle=la?'#f8e060':placeOpen(pa)&&placeOpen(pb)?'#6a5a90':'#2a2640';hx.setLineDash(la?[]:[3,3]);hx.beginPath();hx.moveTo(A[0],A[1]);hx.lineTo(B[0],B[1]);hx.stroke()}hx.setLineDash([]);
 /* places */
 for(const p of PLACES){const [x,y]=P(p.id),i=op.indexOf(p),open=i>=0,on=p===sel,w=SV.stat.winsAt&&SV.stat.winsAt[p.id];
  if(w){hx.globalAlpha=.25+.1*Math.sin(GT*3);hx.fillStyle='#f8e060';hx.beginPath();hx.arc(x,y,12,0,7);hx.fill();hx.globalAlpha=1}
  hx.fillStyle=!open?'#2a2640':w?'#f8e060':'#e8e0f8';hx.beginPath();hx.arc(x,y,on?6:4.5,0,7);hx.fill();
  hx.strokeStyle=RGC[REGION[p.id]]||'#ffffff';hx.lineWidth=1.5;hx.beginPath();hx.arc(x,y,on?7.5:5.5,0,7);hx.stroke();
  if(on){hx.strokeStyle='#ffffff';hx.lineWidth=1;hx.beginPath();hx.arc(x,y,10+Math.sin(GT*6)*2,0,7);hx.stroke()}
  const nm=open?p.n:'???';text(nm,x-tw(nm,1)/2,y+9,1,on?'#ffffff':open?(w?'#f8e060':'#a8a0c0'):'#4a4660','#0a0814');
  if(open)hb(x-12,y-10,24,24,on,()=>{G.li=i})}
 hx.restore();
 head('THE MAP',lit+' / '+PLACES.length+' LIT');
 /* the chosen place */
 let y=bot+4;r('rgba(8,6,24,.92)',-MX,bot,W,HH-bot);r(RGC[REGION[sel.id]]||'#f8e060',-MX,bot,W,1);
 text(sel.n,8,y,2,'#f8e060');const w=SV.stat.winsAt&&SV.stat.winsAt[sel.id];if(w)text('LIT',232-tw('LIT',1),y+3,1,'#a8f080',null);y+=15;
 text('FROM '+(REGION[sel.id]||''),8,y,1,RGC[REGION[sel.id]]||'#ffffff',null);const g='GUARDIAN: '+(EN[sel.g].n||sel.g);text(g,232-tw(g,1),y,1,'#ff8aa0',null);y+=11;
 wrap(sel.d,wide?Math.min(W-16,400):224,1).slice(0,wide?2:3).forEach(l=>{text(l,8,y,1,'#c8c0e0',null);y+=10});
 hint(bn('a')+': GO    '+bn('b')+': BACK    STICK: MOVE')}
