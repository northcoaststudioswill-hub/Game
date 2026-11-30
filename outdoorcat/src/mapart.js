/* =====================================================================
   OUTDOOR CAT — THE MAP, DRAWN
   The town map is drawn like a storybook map now, five times sharper:
   cream streets inked in, warm roofs with a shadow, every real tree a
   little tree, rippled water, a compass rose and a frame.
   EXPLORING  The parts of town you have never walked through are under
   parchment, on the big map and the corner map, and clear as you go (it
   is kept for good). The legend says how much of Fairlook Grove you have
   seen. Found wild places are little drawings.
   ===================================================================== */
'use strict';
const MAPW=1100;
miniBuild=function(){const M=CITY,k=MAPW/M.w,W=MAPW,H=Math.ceil(M.h*k),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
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
 MINI=c};
/* ---------------- exploring: what you have seen ---------------- */
const FOGS=80;let FOG=null,FOGC=null,FOGDIRTY=true;
function fogInit(){if(FOG&&FOG.sv===SV)return;const gw=Math.ceil(CITY.w/FOGS),gh=Math.ceil(CITY.h/FOGS);FOG={gw,gh,a:new Uint8Array(gw*gh),sv:SV};FOGDIRTY=true;
 if(SV.fog&&SV.fogN===gw*gh){try{const b=atob(SV.fog);for(let i=0;i<FOG.a.length&&i<b.length*8;i++)FOG.a[i]=(b.charCodeAt(i>>3)>>(i&7))&1}catch(e){}}}
function fogSave(){if(!FOG)return;let s='';for(let i=0;i<FOG.a.length;i+=8){let v=0;for(let j=0;j<8;j++)if(FOG.a[i+j])v|=1<<j;s+=String.fromCharCode(v)}SV.fog=btoa(s);SV.fogN=FOG.a.length}
function fogSee(x,y,r){fogInit();const g=FOG,c0=Math.max(0,((x-r)/FOGS)|0),c1=Math.min(g.gw-1,((x+r)/FOGS)|0),r0=Math.max(0,((y-r)/FOGS)|0),r1=Math.min(g.gh-1,((y+r)/FOGS)|0);
 for(let rr=r0;rr<=r1;rr++)for(let cc=c0;cc<=c1;cc++){const i=rr*g.gw+cc;if(!g.a[i]&&Math.hypot((cc+.5)*FOGS-x,(rr+.5)*FOGS-y)<r){g.a[i]=1;FOGDIRTY=true}}}
function fogPct(){fogInit();let n=0;for(const v of FOG.a)n+=v;return Math.round(100*n/FOG.a.length)}
function fogCanvas(){fogInit();if(FOGC&&!FOGDIRTY)return FOGC;const g=FOG;if(!FOGC){FOGC=document.createElement('canvas');FOGC.width=g.gw;FOGC.height=g.gh}
 const x=FOGC.getContext('2d'),im=x.createImageData(g.gw,g.gh);for(let i=0;i<g.a.length;i++){const o=i*4;im.data[o]=236;im.data[o+1]=224;im.data[o+2]=196;im.data[o+3]=g.a[i]?0:200}x.putImageData(im,0,0);FOGDIRTY=false;return FOGC}
function fogDraw(mx,my,k){const c=fogCanvas();hx.save();hx.imageSmoothingEnabled=true;hx.drawImage(c,mx,my,c.width*FOGS*k,c.height*FOGS*k);hx.restore()}
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);if(!RUN||RUN.M!==CITY||RUN.inside)return;if(coop()){for(const p of PARTY)if(!p.out)fogSee(p.c.x,p.c.y,300)}else fogSee(C.x,C.y,300)}})();
(()=>{const ss=svSave;svSave=function(){fogSave();return ss.apply(this,arguments)}})();
(()=>{const ml=mapLegend;mapLegend=function(){const L=ml();L.unshift(['explore','EXPLORED: '+fogPct()+'% OF FAIRLOOK GROVE','#e8dcc0']);return L}})();
(()=>{const lg=legendGlyph;legendGlyph=function(k,x,y,c){if(k==='explore'){r('#5a4028',x-4,y-4,8,8);r(c,x-3,y-3,6,6);return}return lg.apply(this,arguments)}})();
/* found wild places as little drawings */
const WICON={colony:'🐈',orchard:'🍎',garden:'🥕',fort:'🛖',junk:'🚗',oak:'🌳',pond:'🦆',camp:'⛺',meadow:'🌼',ruins:'🏚',birdtree:'🪺',rockpile:'🪨'};
function wildIcon(id,x,y,s){hx.save();hx.font=Math.round(s)+'px sans-serif';hx.textAlign='center';hx.textBaseline='middle';hx.fillStyle='rgba(250,240,210,.9)';hx.beginPath();hx.arc(x,y,s*.62,0,6.283);hx.fill();hx.strokeStyle='#5a4028';hx.lineWidth=1;hx.stroke();hx.fillStyle='#000';hx.fillText(WICON[id]||'?',x,y+1);hx.restore()}
/* a new or loaded save starts its own exploring */
(()=>{const sl=svLoad;svLoad=function(){FOG=null;FOGDIRTY=true;return sl.apply(this,arguments)}})();
/* the legend says which street is which, and what the round marks are */
(()=>{const ml=mapLegend;mapLegend=function(){const L=ml();if(typeof STREETMAP==='undefined')return L;const i=L.findIndex(e=>e[0]==='find');
 L.splice(i<0?L.length:i,0,['roads','MAIN ROAD, AVENUE, SIDE STREET','#f6a84a'],['shop','SHOPS AND PLACES','#d8382a']);return L}})();
(()=>{const lg=legendGlyph;legendGlyph=function(k,x,y,c){if(k==='roads'){r('#3a3640',x-6,y-6,12,13);r('#f6a84a',x-5,y-5,10,3);r('#fbe38a',x-5,y-1,10,3);r('#f8f0dc',x-5,y+3,10,3);return}
 if(k==='shop'){gDot(x,y,c,'',3.5);return}return lg.apply(this,arguments)}})();
