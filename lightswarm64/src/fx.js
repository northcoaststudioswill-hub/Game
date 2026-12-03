/* =====================================================================
   LIGHTSWARM 64 - weapon trails (from Rootdeep 64's fx.js; anim.js
   calls these). Lightswarm's keepers carry no blades, so these rarely draw.
   ===================================================================== */
'use strict';
function wpt(x,y,z){const m=GL3.m;return[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]}
function trailSample(S,len){const now=time;S.tips=S.tips||[];S.tips.push({a:wpt(0,0,1.5),b:wpt(0,0,len),t:now});while(S.tips.length&&now-S.tips[0].t>.16)S.tips.shift()}
function trailDraw(S,col){const T=S.tips;if(!T||T.length<2)return;const c=hex(col),now=time;
 for(let i=1;i<T.length;i++){const p=T[i-1],q=T[i],fa=clamp(1-(now-p.t)/.16,0,1),fb=clamp(1-(now-q.t)/.16,0,1);if(fa<=0&&fb<=0)continue;
  const ca=[c[0]*fa,c[1]*fa,c[2]*fa],cb=[c[0]*fb,c[1]*fb,c[2]*fb];ribbon(p.a,p.b,q.b,q.a,ca,ca,cb,cb)}
 if(now-T[T.length-1].t>.16)T.length=0}
let time=0;
