/* Where everything grows: pure functions of the seed and the land, no three.js, so it can be tested in node.
   planNodes() -> trees, rocks, bushes, reeds, ore (all eager). planPatches() -> tall grass. planUnder(i,j) -> small plants of one 25 m cell (made when needed). */
import {heightAt,waterAt,regionAt,roadDist,riverAt,noise,PADS,RIVER,LAKES,ROADS,REGIONS,SEA} from '../core/height.js';import {GUARDIANS,BOTTIE,POSTS,SPOTS} from '../core/data.js';import {GIANTS} from './flora-big.js';
export const CELL=25,HALF=20,SEED=3000;
export const rand=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mixSeed=(a,b,c)=>Math.imul(a+7919|0,374761393)^Math.imul(b+104729|0,668265263)^Math.imul(c|0,1274126177);
const sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
/* regions run into each other a little instead of meeting on a line */
export const regionSoft=(x,z)=>regionAt(x+(noise(x*.05+31,z*.05)-.5)*30,z+(noise(x*.05,z*.05+77)-.5)*30).id;
export const slopeAt=(x,z,h=heightAt(x,z))=>Math.hypot(heightAt(x+1.1,z)-h,heightAt(x,z+1.1)-h)/1.1;
/* the walk from the Meadow post to the first buddy you ever light (wild.js stages it there) is under open sky, and so is the place itself */
const OPEN=[-6,62,17.5,17.7,24.9,6.5];
export const openSky=(x,z)=>{const dx=x-OPEN[0],dz=z-OPEN[1],t=Math.max(0,Math.min(1,(dx*OPEN[2]+dz*OPEN[3])/(OPEN[4]*OPEN[4])));return Math.hypot(dx-OPEN[2]*t,dz-OPEN[3]*t)<OPEN[5]};
/* same answer as waterAt, given the ground height already worked out */
const wet=(x,z,h)=>{if(h<SEA&&x<-250)return true;const R=riverAt(x,z);if(R.d<16&&h<R.y)return true;for(const[lx,lz,lr,ly]of LAKES)if(h<ly&&Math.hypot(x-lx,z-lz)<lr*1.5)return true;return false};
const spots=POSTS.map(p=>[p.x,p.z,6]).concat(Object.values(SPOTS).map(p=>[p[0],p[1],5.5]));
/* pad: space kept from the level places, road: metres from the middle of a road, slope: steepest ground (rise per metre), lawn: small flowers may stand on the level ground of the town and of Sunkeep */
export function clear(x,z,{road=4,pad=0,slope=.75,spot=0,dry=0,base=46,h=null,lawn=false}={}){
 if(Math.max(Math.abs(x),Math.abs(z))>474||x<-430)return false;if(!lawn&&Math.hypot(x,z+40)<base+pad)return false;
 for(const[px,pz,r]of PADS)if(!(px===0&&pz===-40)&&!(lawn&&px===-185)&&Math.hypot(x-px,z-pz)<r+pad)return false;
 for(const g of GUARDIANS)if(Math.hypot(x-g.x,z-g.z)<g.r+pad)return false;if(Math.hypot(x-BOTTIE.x,z-BOTTIE.z)<BOTTIE.r+pad)return false;
 for(const[px,pz,r]of spots)if(Math.hypot(x-px,z-pz)<r+spot)return false;
 if(roadDist(x,z)<road)return false;if(h===null)h=heightAt(x,z);if(wet(x,z,h))return false;if(x<-240&&h<SEA+.35+dry)return false;
 if(dry){const R=riverAt(x,z);if(R.d<20&&h<R.y+.25+dry*.3)return false;for(const[lx,lz,lr,ly]of LAKES)if(Math.hypot(x-lx,z-lz)<lr*1.6&&h<ly+.2+dry*.3)return false}
 return slopeAt(x,z,h)<slope}
/* tree: [shape, weight, smallest, largest]; den: chance per 36 m2 cell in a clearing -> in a grove; tint: leaf colour range as [r,g,b] multipliers */
const W=1;
export const R={
 BASE:{den:[.05,.3],tree:[['fruit',5,.9,1.15],['round',2,.7,.9],['blossom',2,.85,1.05]],rock:.02,bush:.05,ore:0},
 MEADOW:{den:[.02,.5],tree:[['round',6,.85,1.25],['tall',3,.85,1.2],['blossom',1.3,.9,1.15]],rock:.03,bush:.06,ore:0},
 TOWN:{den:[.05,.35],tree:[['round',3,.75,1],['blossom',3,.85,1.05],['fruit',2,.9,1.1],['tall',1,.8,1]],rock:.02,bush:.05,ore:0},
 SQUIRE:{den:[.3,.82],tree:[['oak',4,.8,1.15],['pine',5,.8,1.2],['sapling',2.5,.7,1.3]],rock:.035,bush:.05,ore:0},
 HOLLOW:{den:[.12,.66],tree:[['twist',4,.85,1.35],['hook',4,.85,1.3]],rock:.045,bush:.05,ore:.013},
 WASTES:{den:[.06,.32],tree:[['char',4,.75,1.25],['snag',2.4,.8,1.25]],rock:.08,bush:.025,ore:.03,cactus:.05},
 SHORE:{den:[.09,.42],tree:[['palm',4,.85,1.2],['lean',4,.85,1.2]],rock:.03,bush:.045,ore:0},
 GLOOM:{den:[.1,.55],tree:[['gloom',4,.85,1.3],['bigshroom',3,.7,1.35]],rock:.045,bush:.045,ore:.006},
 PEAK:{den:[.12,.62],tree:[['fir',5,.8,1.25],['firlet',3,.7,1.3]],rock:.055,bush:.03,ore:.028}};
/* stone colour by region: [body] ; tops take it too, so greens read as moss, white as snow */
export const ROCKT={BASE:[.98,1,.92],MEADOW:[.95,1,.86],TOWN:[1,.98,.88],SQUIRE:[.8,.95,.78],HOLLOW:[.72,.86,.68],WASTES:[1.22,.62,.42],SHORE:[1.12,1.04,.88],GLOOM:[.72,.6,1.02],PEAK:[.95,1.02,1.12]};
export const BUSHT={BASE:[1,1,1],MEADOW:[1.05,1.02,.9],TOWN:[1.05,1.02,.9],SQUIRE:[.8,.95,.85],HOLLOW:[.85,1.02,.95],WASTES:[1.5,.8,.6],SHORE:[1,1.05,1.05],GLOOM:[1.25,.72,1.7],PEAK:[.85,.98,1.1]};
const pick=(L,u)=>{let t=0;for(const l of L)t+=l[1];u*=t;for(const l of L)if((u-=l[1])<0)return l;return L[0]};
export function planPatches(){const P=[],r=rand(SEED+5),rim=(x,z,q)=>{for(let k=0;k<8;k++){const a=k*.785,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(!clear(X,Z,{road:3.6,slope:.8,pad:.5,base:48,dry:.2}))return false}return clear(x,z,{road:4,slope:.8})};
 const add=(x,z,q,gap)=>{for(const p of P)if(Math.hypot(p.x-x,p.z-z)<p.r+q+gap)return false;if(!rim(x,z,q))return false;const id=regionSoft(x,z);if(id==='BASE'&&Math.hypot(x,z+40)<54)return false;P.push({x,z,r:q,sx:.8+r()*.5,a:r()*3.14,ph:r()*6.28,region:id,y:heightAt(x,z)});return true};
 /* beside the roads, first one side and then the other */
 for(const L of ROADS)for(let i=1,left=14,side=1;i<L.length;i++){const[ax,az]=L[i-1],[bx,bz]=L[i],l=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/l,dz=(bz-az)/l;for(let t=left;t<l;t+=24){for(let k=0;k<4;k++){const q=3.4+r()*1.9,o=(k&1?-side:side)*(q+4.6+r()*4);if(add(ax+dx*t-dz*o,az+dz*t+dx*o,q,4)){side=-side;break}}}}
 /* and out in the wild */
 for(const g of REGIONS){if(g.id==='BASE'||g.id==='TOWN')continue;let n=0;for(let k=0;k<700&&n<34;k++){const a=r()*6.28,d=Math.sqrt(r())*g.r*1.12,x=g.x+Math.cos(a)*d,z=g.z+Math.sin(a)*d,q=3.6+r()*3.6;if(regionSoft(x,z)===g.id&&add(x,z,q,5))n++}}return P}
/* 0 at the rim or outside, 1 well inside. Soft lobed outline */
export function patchAt(p,x,z){const dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>p.r*p.r*2.1)return 0;const c=Math.cos(p.a),s=Math.sin(p.a),u=(dx*c+dz*s)/p.sx,v=(-dx*s+dz*c)*p.sx,t=Math.atan2(v,u),e=p.r*(1+.1*Math.sin(t*3+p.ph)+.06*Math.sin(t*5+p.ph*2)),d=Math.hypot(u,v)/e;return d>=1?0:Math.min(1,(1-d)*3.2)}
export function planNodes(patches){const N=[],G=6,n=Math.floor(948/G),bin=new Map(),bk=(x,z)=>(Math.floor(x/12)+99)*999+Math.floor(z/12)+99;
 const near=(x,z,q)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=bin.get(bk(x+i*12,z+j*12));if(a)for(const o of a)if(Math.hypot(o.x-x,o.z-z)<q+o.gap)return true}return false};
 const put=(kind,shape,x,z,s,yaw,tint,region,gap)=>{if(near(x,z,gap))return false;const k=bk(x,z);let a=bin.get(k);if(!a)bin.set(k,a=[]);const o={kind,shape,x,z,y:heightAt(x,z),s,yaw,tint,region,gap};a.push(o);N.push(o);return true};
 const pb=new Map();for(const p of patches)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=bk(p.x+i*12,p.z+j*12);let a=pb.get(k);if(!a)pb.set(k,a=[]);a.push(p)}
 const inPatch=(x,z)=>{const a=pb.get(bk(x,z));if(a)for(const p of a)if(patchAt(p,x,z)>.05)return true;return false};
 const leafTint=(r,id)=>{const v=.88+r()*.24,w=(r()-.5)*.24;return id==='WASTES'||id==='GLOOM'?[v+w*.4,v,v-w*.3]:[v+w,v+.02,v-Math.abs(w)*.5]};
 const rockTint=(r,id)=>{const v=.9+r()*.2;return ROCKT[id].map(q=>q*v)},bushTint=(r,id)=>{const v=.92+r()*.16;return BUSHT[id].map(q=>q*v)};
 /* the ten big ones first: everything else keeps away from them (flora-big.js) */
 GIANTS.forEach((g,i)=>{put(g.kind,g.shape,g.x,g.z,g.s,g.yaw,g.tint,regionSoft(g.x,g.z),8.5);N[N.length-1].big=i+1});
 /* the few trees at the edge of Sunkeep, outside its wall (that stands at 43.5) */
 {const r=rand(SEED+1);for(const a of[.55,1.02,2.05,2.6,3.5,3.95,4.45,5.15,5.8]){const d=46.3+r()*3,x=Math.cos(a)*d,z=-40+Math.sin(a)*d;const s=.9+r()*.25,y=r()*6.28,t=leafTint(r,'BASE');if(roadDist(x,z)>6&&waterAt(x,z)===null)put('tree','fruit',x,z,s,y,t,'BASE',2.6)}}
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const r=rand(mixSeed(i,j,SEED)),x=-474+(i+.08+r()*.84)*G,z=-474+(j+.08+r()*.84)*G,u=r(),v=r(),s=r(),yaw=r()*6.283;if(x<-430)continue;const id=regionSoft(x,z),D=R[id],g=sm(.38,.66,noise(x*.024+9,z*.024)*.75+noise(x*.075,z*.075+3)*.25);
  let pT=D.den[0]+(D.den[1]-D.den[0])*g,q=pT;const h=heightAt(x,z);if(id==='PEAK')q=pT*=1-sm(88,112,h)*.92;if(id==='SHORE'&&h<1.2)q=pT*=.15;
  /* the outer mountains: trees thin out with height */
  const edge=Math.max(Math.abs(x),Math.abs(z));if(edge>430)q=pT*=.5;
  const p=inPatch(x,z);
  if(u<q){if(p&&v<.8||openSky(x,z))continue;const T=pick(D.tree,v),big=T[0]==='oak'?1.6:T[0]==='sapling'||T[0]==='firlet'?.4:1,sc=T[2]+(T[3]-T[2])*s,road=T[0]==='oak'?6.5:5;if(clear(x,z,{road,pad:1.5,slope:id==='PEAK'||edge>400?1.25:.8,spot:2,dry:id==='SHORE'?.8:.5})){/* one in five is a young one, nearly one in two round Sunkeep: sprouts can do those */const kid=T[0]==='sapling'||T[0]==='firlet',young=kid||(yaw*97.3)%1<(id==='BASE'?.45:.2);if(put('tree',T[0],x,z,young&&!kid?sc*.56:sc,yaw,leafTint(r,id),id,1.5+big*.9)&&young)N[N.length-1].young=1}continue}
  if(u<(q+=D.rock)){if(!p&&clear(x,z,{road:5,pad:1.5,slope:1.1,dry:.2}))put('rock',id==='PEAK'||id==='WASTES'||id==='SHORE'||id==='GLOOM'?(v<.7?'rockC':'rockB'):v<.55?'rockA':'rockB',x,z,.65+s*s*1.1,yaw,rockTint(r,id),id,1.6);continue}
  if(u<(q+=D.ore)){if(!p&&clear(x,z,{road:5,pad:1.5,slope:1.2,dry:.2}))put('ore','ore',x,z,.95+s*.4,yaw,id==='WASTES'?[1.15,.85,.75]:id==='PEAK'?[1.05,1.1,1.2]:[1,1,1],id,1.6);continue}
  if(u<(q+=D.bush)){if(clear(x,z,{road:4.8,pad:1,slope:.8,dry:.2}))put('bush','bush',x,z,.95+s*.45,yaw,bushTint(r,id),id,1.3);continue}
  if(D.cactus&&u<(q+=D.cactus)){if(!p&&clear(x,z,{road:5,pad:1.5,slope:.8}))put('cactus','cactus',x,z,.7+s*.55,yaw,[1,1,1],id,1.6)}}
 /* reeds along every bank */
 {const r=rand(SEED+2),reed=(x,z)=>{if(clear(x,z,{road:4.2,slope:1.3,pad:.5})){const id=regionSoft(x,z);put('reed','reed',x,z,.85+r()*.35,r()*6.28,id==='WASTES'?[1.3,.85,.6]:id==='GLOOM'?[1.05,.75,1.5]:[1,1,1],id,.85);return true}return false};
  const bank=(x,z,dx,dz,a,b)=>{let wet=false;for(let q=a;q<b;q+=.5){const X=x+dx*q,Z=z+dz*q,w=waterAt(X,Z)!==null;if(wet&&!w){const o=.5+r()*.9;return reed(X+dx*o,Z+dz*o)}wet=w}};
  for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;for(let t=0;t<l;t+=2.3){const c=noise((a[0]+dx*t)*.09,(a[1]+dz*t)*.09+5);for(const s of[1,-1])if(r()<(c>.5?.75:.14))bank(a[0]+dx*t,a[1]+dz*t,-dz*s,dx*s,1,18)}}
  for(const[lx,lz,lr]of LAKES)for(let a=0;a<6.28;a+=2.1/lr)if(noise(Math.cos(a)*2+lx,Math.sin(a)*2)>.42)bank(lx,lz,Math.cos(a),Math.sin(a),lr*.4,lr*1.55);
  for(let z=-330;z<240;z+=2.4)if(noise(z*.05,4)>.52){let x=-420;while(x<-250&&heightAt(x,z)<.45)x+=1;reed(x+r()*3,z+r()*2)}
  /* fiber plants away from water, so no region is without */
  for(const g of REGIONS){if(g.id==='BASE')continue;let n=0;for(let k=0;k<200&&n<8;k++){const a=r()*6.28,d=Math.sqrt(r())*g.r,x=g.x+Math.cos(a)*d,z=g.z+Math.sin(a)*d;if(reed(x,z)){n++;for(let q=0;q<2;q++)reed(x+(r()-.5)*4,z+(r()-.5)*4)}}}}
 return N}
/* two lines of bare ground that are only paint and planting, the land under them is as it was. TROD: feet from Sunkeep's back gate up the hill. DRYBED: where the Meadow pond once ran out under the bridge */
const lineAt=L=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of L){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}return(x,z)=>{if(x<x0-9||x>x1+9||z<z0-9||z>z1+9)return 99;let m=99;for(let i=1;i<L.length;i++){const[ax,az]=L[i-1],dx=L[i][0]-ax,dz=L[i][1]-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-ax-dx*t,z-az-dz*t))}return m}};
export const TROD=[[0,-82],[.6,-87],[1.9,-93],[2,-99],[.7,-106],[-1.3,-114],[-1.2,-122],[.9,-130],[1.5,-138],[.2,-146],[-.6,-153],[.4,-160]],DRYBED=[[58,119],[55.5,125],[56.5,131],[60.5,136.5],[61,143],[58,149]];
export const trodAt=lineAt(TROD),bedAt=(b=>(x,z)=>{const d=b(x,z);return d>20?d:d+(noise(x*.5+3,z*.5)-.5)*1.6})(lineAt(DRYBED));
/* small plants: [shape, share, how patchy its drifts are (noise scale), smallest, largest] */
const U={
 BASE:[['daisy',.5,.09,.9,1.2],['pinkies',.4,.1,.9,1.2],['bell',.25,.1,.9,1.1]],
 MEADOW:[['daisy',.6,.075,.8,1.15],['poppy',.55,.07,.8,1.15],['bell',.5,.08,.9,1.3],['pinkies',.4,.09,1,1.4],['pebbles',.12,.2,.8,1.3]],
 TOWN:[['daisy',.5,.09,.9,1.3],['pinkies',.6,.08,.9,1.4],['bell',.35,.09,.9,1.2]],
 SQUIRE:[['fern',1.15,.06,.8,1.5],['shrooms',.32,.12,.9,1.6],['browncaps',.35,.12,.9,1.5],['bell',.45,.07,.9,1.3],['log',.055,.3,.9,1.3],['pebbles',.1,.2,.9,1.5]],
 HOLLOW:[['giantleaf',.62,.06,.75,1.3],['curl',.6,.08,.8,1.5],['fern',.6,.07,.8,1.4],['browncaps',.25,.12,.9,1.7],['log',.05,.3,.9,1.2]],
 WASTES:[['emberflower',.85,.075,1,1.5],['drytuft',1,.06,.8,1.4],['agave',.4,.09,.7,1.3],['embers',.2,.13,.8,1.3],['pebbles',.35,.15,.9,1.8]],
 SHORE:[['dune',1.15,.06,.8,1.3],['sealily',.8,.08,.8,1.15],['pinkies',.35,.1,.9,1.3],['pebbles',.12,.15,.8,1.4],['drift',.05,.3,.8,1.3]],
 SAND:[['shells',.5,.1,.9,1.4],['star',.22,.14,.9,1.4],['drift',.09,.3,.8,1.4],['pebbles',.2,.12,.8,1.4],['dune',.3,.06,.8,1.2]],
 GLOOM:[['glowcaps',.55,.08,.9,1.7],['violetfern',.9,.06,.8,1.4],['duskbloom',.55,.08,.9,1.3],['pebbles',.1,.2,.9,1.5]],
 PEAK:[['alpine',.75,.07,.9,1.4],['heather',.7,.07,.9,1.4],['pebbles',.3,.12,.9,1.8]],
 SNOW:[['snowrock',.24,.12,.7,1.4],['pebbles',.12,.12,.9,1.4]]};
/* lawns: the ground between the houses of the town, and Sunkeep's west and north until you build there (half as many). Houses, streets, beds and buildings keep theirs clear (clearArea).
   TREAD: the paving in town-models.js that has no clearing of its own: half width, then its points */
const TREAD=[[1.7,-197,99.5,-206.4,97.6],[1.5,-174.6,104.6,-167.5,107],[1.6,-175.4,97.6,-162,95],[2.2,-185,84.6,-193,77],[2.7,-184.5,85.2,-185.4,92],[.9,-184.6,78.4,-184.55,82.1],[.9,-173.4,76.6,-172.6,82],[.9,-162.3,77,-162,81.4],[.9,-151.2,77.4,-151,80.6],[.9,-176.6,118.4,-178.2,114.6,-180.4,111.6],[.9,-190.6,119.6,-190.4,113],[.9,-201.3,113.6,-201.4,108.6,-198,105]];
const trodden=(x,z)=>TREAD.some(L=>{for(let i=3;i<L.length;i+=2){const a=L[i-2],b=L[i-1],dx=L[i]-a,dz=L[i+1]-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a-dx*t,z-b-dz*t)<L[0]+.25)return true}return false});
const lawnAt=(x,z,id,k)=>{if(id==='TOWN')return Math.hypot(x+185,z-85)<40.2&&!trodden(x,z);if(id!=='BASE')return false;const d=Math.hypot(x,z+40);return d<38.5&&(x<-9||z<-66)&&(k*7.31)%1<.5};
const FLOWERY=new Set(['daisy','poppy','bell','pinkies','emberflower','duskbloom','alpine','sealily']);
export function planUnder(ci,cj,taken){const r=rand(mixSeed(ci,cj,SEED+77)),O=[],S=2.1,n=Math.floor(CELL/S),x0=(ci-HALF)*CELL,z0=(cj-HALF)*CELL;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=x0+(i+r())*CELL/n,z=z0+(j+r())*CELL/n,u=r(),sc=r(),yaw=r()*6.283,tv=r();let id=regionSoft(x,z),h=null;if(id==='SHORE'||id==='PEAK')h=heightAt(x,z);if(id==='SHORE'&&h<2.1+noise(x*.1,z*.1)*1.4&&x<-255)id='SAND';if(id==='PEAK'&&h>76+noise(x*.05,z*.05)*14)id='SNOW';
  if(trodAt(x,z)<1.25||bedAt(x,z)<2.6)continue;
  /* the verge: loose stones along the edge of every road, closer in than anything else may stand */
  if(u<.42){const rd=roadDist(x,z);if(rd>2.9&&rd<4.05){if(h===null)h=heightAt(x,z);if(clear(x,z,{h,road:2.9,pad:.2,slope:.95,spot:-1})&&!(taken&&taken(x,z))){const v=.98+sc*.16;O.push({shape:'pebbles',x,z,y:h,s:.55+sc*.55,yaw,flower:false,tint:ROCKT[id==='SAND'?'SHORE':id==='SNOW'?'PEAK':id].map(q=>q*v)})}continue}}
  const L=U[id];let best=null,bv=.0;for(let k=0;k<L.length;k++){const l=L[k],f=(noise(x*l[2]+k*13.7,z*l[2]-k*7.3)-.62+l[1]*.22+(tv-.5)*.12);if(f>bv){bv=f;best=l}}
  if(!best||u>Math.min(.78,.16+bv*3.2)*(best[1]<.1?.12:1))continue;if(h===null)h=heightAt(x,z);if(!clear(x,z,{h,lawn:lawnAt(x,z,id,sc),road:best[0]==='log'||best[0]==='giantleaf'?5.2:4.05,pad:.2,slope:.95,spot:-1}))continue;if(taken&&taken(x,z))continue;
  const v=.92+sc*.16;O.push({shape:best[0],x,z,y:h,s:best[3]+(best[4]-best[3])*sc,yaw,flower:FLOWERY.has(best[0]),tint:best[0]==='pebbles'?ROCKT[id==='SAND'?'SHORE':id==='SNOW'?'PEAK':id].map(q=>q*v):[v,v,v]})}
 /* the near bank of the rocky river is a little garden: drifts at the edge of the wet, and ferns where a boulder keeps the sun off. Added to what grows there, in place of nothing */
 if(ci>=16&&ci<=17&&cj>=14&&cj<=17){const q=rand(mixSeed(ci,cj,SEED+901));for(let k=0;k<58;k++){const x=x0+q()*CELL,z=z0+q()*CELL,u=q(),yaw=q()*6.283,t=q(),h=heightAt(x,z),R=riverAt(x,z),up=h-R.y;if(R.d>30||z<-126||z>-48||up<.3||up>2.6||noise(x*.16+4,z*.16)<.36+up*.06)continue;const n=noise(x*.09+40,z*.09),s=u<.2?'fern':n<.4?'pinkies':n<.58?'bell':'daisy';if(!clear(x,z,{h,pad:.2,slope:.95,spot:-1})||taken&&taken(x,z))continue;const v=.94+t*.14;O.push({shape:s,x,z,y:h,s:.95+t*.4,yaw,flower:s!=='fern',tint:[v,v,v]})}}
 /* the old bed south of the Meadow bridge: flat stones where the water was, ferns and bells along what were its banks */
 if((ci===21||ci===22||ci===23)&&(cj===24||cj===25)){const q=rand(mixSeed(ci,cj,SEED+902));for(let k=0;k<420;k++){const x=x0+q()*CELL,z=z0+q()*CELL,u=q(),yaw=q()*6.283,t=q(),d=bedAt(x,z);if(d>4.9)continue;const mid=d<2.1,s=mid?'pebbles':u<.52?'fern':u<.86?'bell':'giantleaf';if(!mid&&d<2.7||mid&&u>.62)continue;const h=heightAt(x,z);if(!clear(x,z,{h,road:3.4,pad:.2,slope:.95,spot:-1})||taken&&taken(x,z))continue;const v=.94+t*.14;O.push({shape:s,x,z,y:h,s:mid?.8+t*t*1.9:s==='giantleaf'?.5+t*.25:.85+t*.5,yaw,flower:s==='bell',tint:mid?[1.08*v,1.02*v,.9*v]:[v,v,v]})}}
 return O}
