/* A stone bridge wherever a road meets water. Worked out from the land itself, so it follows any change to height.js. */
import {THREE,box,heightAt,noise,shade,blend,Mark} from './terrain-parts.js';import {ROADS} from '../core/height.js';
export function findCrossings(waterAt){const X=[];ROADS.forEach((R,ri)=>{const P=[];for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l);for(let k=i>1?1:0;k<=n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,(b[0]-a[0])/l,(b[1]-a[1])/l])}
  let s=-1,e=-1;const wet=p=>{for(const o of[0,-2.4,2.4]){const w=waterAt(p[0]-p[3]*o,p[1]+p[2]*o);if(w!==null)return w}return null};
  const lanes=p=>Math.min(heightAt(p[0],p[1]),heightAt(p[0]-p[3]*2.6,p[1]+p[2]*2.6),heightAt(p[0]+p[3]*2.6,p[1]-p[2]*2.6));
  const flush=()=>{if(s<0)return;const m=P[(s+e)>>1],w=wet(m)??wet(P[s]);
   /* start back from the bank, where every lane of the road is dry and the ground is easy */
   const good=(i,q)=>{const p=P[i],o=P[Math.max(0,Math.min(P.length-1,i+q*3))];return lanes(p)>w+.5&&Math.abs(lanes(p)-lanes(o))<1.1},i0=s,i1=e;for(let q=0;q<16&&s>0&&(i0-s<3||!good(s,-1));q++)s--;for(let q=0;q<16&&e<P.length-1&&(e-i1<3||!good(e,1));q++)e++;const A=P[s],B=P[e];X.push({road:ri,a:[A[0],A[1]],b:[B[0],B[1]],water:w});s=-1};
  for(let i=0;i<P.length;i++){if(wet(P[i])!==null){if(s<0)s=i;e=i}else if(s>=0&&i-e>8)flush()}flush()});return X}
const LANE=3.1;/* half the walking width */
/* one mesh for each bridge, so the far ones can be left out (terrain-marks.js) */
export function createBridges(G,W){const out=[];
 for(const x of findCrossings(W.waterAt)){const M=Mark(G,W,'bridges'),[ax,az]=x.a,[bx,bz]=x.b,L=Math.hypot(bx-ax,bz-az),yaw=Math.atan2(bx-ax,bz-az),n=24,wd=7,ys=[],end=(x,z)=>{let h=1e9;for(const o of[-LANE,-1.5,0,1.5,LANE])h=Math.min(h,heightAt(x+Math.cos(yaw)*o,z-Math.sin(yaw)*o));return h-.12},ha=end(ax,az),hb=end(bx,bz);
  const need=x.water+1.5-(ha+hb)/2,rise=Math.max(.9,Math.min(L*.11,need));for(let i=0;i<=n;i++){const u=i/n;ys.push(ha+(hb-ha)*u+rise*Math.pow(Math.sin(u*Math.PI),1.15))}
  const at=v=>{const u=Math.max(0,Math.min(1,v/L))*n,i=Math.min(n-1,Math.floor(u));return ys[i]+(ys[i+1]-ys[i])*(u-i)};
  const mid=[(ax+bx)/2,(az+bz)/2],fx=Math.sin(yaw),fz=Math.cos(yaw),low=Math.min(ha,hb,x.water-3)-3;
  /* side view drawn once, with round arches cut out, then given its width */
  const side=(over,cut)=>{const s=new THREE.Shape();s.moveTo(0,cut?low:at(0)-.4);for(let i=0;i<=n;i++)s.lineTo(L*i/n,ys[i]+over);s.lineTo(L,cut?low:at(L)-.4);if(!cut)for(let i=n;i>=0;i--)s.lineTo(L*i/n,ys[i]-.4);
   if(cut){const k=Math.max(1,Math.round(L/11)),pier=1.5,aw=(L-4-pier*(k-1))/k;for(let q=0;q<k;q++){const c=2+aw/2+q*(aw+pier),top=Math.min(at(c-aw*.3),at(c+aw*.3),at(c))-.75,r=aw/2,sp=Math.max(low+.6,top-r*.85),hole=new THREE.Path();hole.moveTo(c-r,low+.2);hole.lineTo(c-r,sp);for(let i=1;i<=10;i++){const a=Math.PI*(1-i/10);hole.lineTo(c+Math.cos(a)*r,sp+Math.sin(a)*(top-sp))}hole.lineTo(c+r,low+.2);s.holes.push(hole)}}return s};
  const put=(shape,w,off,col)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false});g.translate(-L/2,0,off-w/2);g.rotateY(yaw-Math.PI/2);M.brick(g,col,{p:[mid[0],0,mid[1]]})};
  const stone=(px,py,pz,nx,ny)=>ny>.6?shade('#d2b98c',.92+.16*noise(px*1.3+ax,pz*1.3)):blend('#8f8a80','#beb5a2',(py-low)/(ha-low+3)+(noise(px*.6+ax,py)-.5)*.4);
  put(side(0,true),wd,0,stone);for(const sgn of[-1,1]){const off=sgn*(wd/2+.05);put(side(.95,false),.5,off,(px,py,pz,nx,ny)=>ny>.6?shade('#ddd3bd',1):blend('#a39b8c','#c6bca8',.5+noise(px+ax,pz)*.5));
   /* +off on the shape's z axis lands on this side in the world */
   const sx=Math.sin(yaw-Math.PI/2)*off,sz=Math.cos(yaw-Math.PI/2)*off;
   for(let i=0;i<4;i++){const v=(i+.5)/4,cx=ax+(bx-ax)*v+sx,cz=az+(bz-az)*v+sz,y=Math.max(at(L*(v-.125)),at(L*(v+.125)));W.addBox({x:cx,z:cz,w:.5,d:L/4+.1,yaw,y0:at(L*v)-1.2,y1:y+.95})}
   for(const v of[0,L]){const cx=ax+fx*v+sx,cz=az+fz*v+sz,y=at(v);M.brick(box(1,2.6,1),'#b9ae98',{p:[cx,y+.3,cz],r:[0,yaw,0]});M.brick(box(1.25,.3,1.25),'#ddd3bd',{p:[cx,y+1.7,cz],r:[0,yaw,0]});M.solid(cx,cz,.55,y+1.7)}}
  W.addDeck({x:mid[0],z:mid[1],w:wd,d:L,yaw,ys,y1:Math.max(...ys)});M.done();out.push(Object.assign(x,{L,yaw,ys,at,mark:M}))}
 return out}
