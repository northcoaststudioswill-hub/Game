/* Building blocks for landmarks. Everything is placed straight in world coordinates and merged, one mesh per landmark. */
import {THREE,part,merge,box,cyl,cone,rng} from '../core/kit.js';import {heightAt,noise,roadDist,PADS} from '../core/height.js';import {GUARDIANS,BOTTIE,POSTS,SPOTS} from '../core/data.js';import {ROCK,BRICK,LAMP} from './terrain-paint.js';
const C=new THREE.Color(),C2=new THREE.Color();
export const shade=(hex,k)=>C.set(hex).multiplyScalar(k);
export const blend=(a,b,k)=>C.set(a).lerp(C2.set(b),Math.max(0,Math.min(1,k)));
const ARENAS=GUARDIANS.concat(BOTTIE),PTS=POSTS.concat(Object.values(SPOTS).map(p=>({x:p[0],z:p[1]})));
/* may something solid of radius r stand here? keeps roads, arenas, Lantern posts and people's spots open */
export const open=(x,z,r,road=2.9)=>roadDist(x,z)-r>road&&ARENAS.every(a=>Math.hypot(x-a.x,z-a.z)-r>a.r+.3)&&PTS.every(p=>Math.hypot(x-p.x,z-p.z)-r>3.2);
const flat=g=>{const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();return q};
export const FAR=230;const SMALL=.9;
export function Mark(G,W,name){const rock=[],brick=[],glow=[],M={name,skipped:0,solid(x,z,r,top){W.addCollider(top===undefined?{x,z,r}:{x,z,r,top})},
  rock(g,c,o){rock.push(part(g,c,o));return M},brick(g,c,o){brick.push(part(g,c,o));return M},glow(g,c,o){glow.push(part(g,c,o));return M},
  /* a lumpy boulder sunk a little into the ground. o: {y, sx, sy, sz, seed, c(top colour), c2, solid, force} */
  boulder(x,z,r,o={}){const w=r*Math.max(o.sx||1,o.sz||1);if(!o.force&&!open(x,z,w*.95)){M.skipped++;return false}const sd=o.seed||x*7.1+z*3.3,g=new THREE.IcosahedronGeometry(1,r>2.2?2:1),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.72+.55*noise(a*1.6+sd,b*1.6+c*1.9+sd*.3);p.setXYZ(i,a*k,b*k,c*k)}
   const y=(o.y??heightAt(x,z))+r*(o.sy||1)*(o.sink??.3),c=o.c||'#a39c90',c2=o.c2||'#7f796e',cap=o.cap;
   rock.push(part(flat(g),(px,py,pz,nx,ny)=>cap&&ny>.72?shade(cap,.92+.16*noise(px*9+sd,pz*9)):blend(c2,c,.5+ny*.6+(noise(px*4+sd,py*4+pz*3)-.5)*.5),{p:[x,y,z],r:[0,sd%6.28,0],s:[r*(o.sx||1),r*(o.sy||1),r*(o.sz||1)]}));
   if(o.solid!==false)M.solid(x,z,w*.86,y+r*(o.sy||1)*.8);return true},
  /* a stack of ragged rings: mesas, sea stacks, hoodoos. prof: [[height 0..1, radius 0..1],...] */
  stack(x,z,r,h,o={}){const sd=o.seed||x+z*2,n=o.n||14,prof=o.prof||[[0,1.15],[.1,1],[.32,.86],[.36,.95],[.6,.8],[.64,.9],[.86,.78],[.9,.92],[1,.86]],y0=(o.y??heightAt(x,z))-(o.sink??3),H=h+(o.sink??3),pos=[],R=(a,v)=>r*(.78+.44*noise(Math.cos(a)*1.5+sd,Math.sin(a)*1.5+v*2.2+sd))*(o.sq?1+o.sq*Math.cos(2*(a-(o.yaw||0))):1);
   const lean=o.lean||[0,0],pt=(i,j)=>{const a=(i%n)/n*6.28319,q=prof[j],rr=R(a,q[0])*q[1];return[Math.cos(a)*rr+lean[0]*q[0]*q[0],q[0]*H,Math.sin(a)*rr+lean[1]*q[0]*q[0]]};
   for(let j=0;j<prof.length-1;j++)for(let i=0;i<n;i++){const a=pt(i,j),b=pt(i+1,j),c=pt(i,j+1),d=pt(i+1,j+1);pos.push(...a,...c,...b,...b,...c,...d)}const top=prof.length-1,m=[lean[0],H*(1+(o.dome||.03)),lean[1]];for(let i=0;i<n;i++)pos.push(...pt(i,top),...m,...pt(i+1,top));
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
   rock.push(part(g,o.col||((px,py,pz,nx,ny)=>ny>.6?shade(o.cap||o.c||'#a39c90',.95+.1*noise(px,pz)):blend(o.c2||'#7f796e',o.c||'#a39c90',noise(px*.3+sd,py*.3)*.9+.2)),{p:[x,y0,z]}));if(o.solid!==false)M.solid(x,z,r*(o.cr||.98));return M},
  /* a bent tapering tube through points: roots, arches, pipes, cables. Solid wherever it is low enough to bump into */
  tube(pts,r0,r1,col,o={}){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n=o.n||24,k=o.k||8,L=cv.getSpacedPoints(n),pos=[],ring=[],T=new THREE.Vector3(),N=new THREE.Vector3(0,1,0),B=new THREE.Vector3(),sd=o.seed||pts[0][0];
   T.subVectors(L[1],L[0]).normalize();if(Math.abs(T.y)>.8)N.set(1,0,0);
   for(let i=0;i<=n;i++){T.subVectors(L[Math.min(n,i+1)],L[Math.max(0,i-1)]).normalize();B.crossVectors(T,N).normalize();N.crossVectors(B,T).normalize();const u=i/n,r=(o.rad?o.rad(u):r0+(r1-r0)*u),a=[];for(let j=0;j<k;j++){const q=j/k*6.28319,rr=r*(1+(noise(j*1.7+sd,u*n*.45+sd)-.5)*(o.rough??.35)),c=Math.cos(q)*rr,s=Math.sin(q)*rr;a.push([L[i].x+N.x*c+B.x*s,L[i].y+N.y*c+B.y*s,L[i].z+N.z*c+B.z*s])}ring.push(a);
    if(o.solid!==false&&r>.25){const g=heightAt(L[i].x,L[i].z);if(L[i].y-r<g+1.9&&L[i].y+r>g+.3){const top=L[i].y+r*.85;if(o.force||open(L[i].x,L[i].z,r,2.4))M.solid(L[i].x,L[i].z,r*.95,top);else M.skipped++}}}
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=ring[i][j],b=ring[i][(j+1)%k],c=ring[i+1][j],d=ring[i+1][(j+1)%k];pos.push(...a,...b,...c,...b,...d,...c)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();(o.glow?glow:rock).push(part(g,col));return M},
  done(){const out=[];for(const[a,m]of[[rock,ROCK],[brick,BRICK],[glow,LAMP]])if(a.length){/* the big pieces first: from FAR metres on only those are drawn, the small ones would be a pixel or two */const R=new Map();for(const g of a){g.computeBoundingSphere();R.set(g,g.boundingSphere.radius)}a.sort((x,y)=>R.get(y)-R.get(x));let big=0;for(const g of a)if(R.get(g)>=SMALL)big+=g.attributes.position.count;
   const q=new THREE.Mesh(merge(a),m);q.userData.big=m===LAMP?0:big;q.name=name;q.castShadow=q.receiveShadow=m!==LAMP;q.matrixAutoUpdate=false;G.scene.add(q);out.push(q)}rock.length=brick.length=glow.length=0;return M.meshes=out}};return M}
export {THREE,part,box,cyl,cone,rng,heightAt,noise,roadDist,PADS};
