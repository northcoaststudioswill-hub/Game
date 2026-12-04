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
