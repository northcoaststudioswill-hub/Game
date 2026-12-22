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
