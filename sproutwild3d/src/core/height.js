/* The shape of the valley: pure functions, no three.js. 1 unit = 1 metre. +x east, +z south. World is 1000 x 1000, centre 0,0. */
export const WORLD=500,SEA=0;
const h2=(x,y)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return(h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let k=0;k<o;k++){s+=a*(noise(x*f+k*17.3,y*f-k*9.1)-.5);a*=.5;f*=2.03}return s};
export const sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
/* region centres, radius, ground level, roughness */
export const REGIONS=[
 {id:'BASE',x:0,z:-40,r:62,y:14,rough:1.2,n:'SUNKEEP'},
 {id:'MEADOW',x:0,z:105,r:100,y:9,rough:7,n:'VERDANT MEADOW'},
 {id:'TOWN',x:-185,z:85,r:56,y:12,rough:1.5,n:'LANTERN TOWN'},
 {id:'SQUIRE',x:25,z:300,r:100,y:15,rough:9,n:"SQUIRE'S WOODS"},
 {id:'HOLLOW',x:205,z:140,r:92,y:5,rough:12,n:'CROOKED HOLLOW'},
 {id:'WASTES',x:330,z:-70,r:112,y:24,rough:15,n:'EMBER WASTES'},
 {id:'SHORE',x:-345,z:-55,r:125,y:3,rough:4,n:'DEWMIST SHORE'},
 {id:'GLOOM',x:195,z:-285,r:98,y:17,rough:11,n:'GLOOM HOLLOW'},
 {id:'PEAK',x:-55,z:-335,r:118,y:58,rough:26,n:'ZEPHYR PEAK'}];
export const regionById=id=>REGIONS.find(r=>r.id===id);
/* weights of the regions at a point; the strongest is the biome */
/* beyond x 1000 there is no valley: a flat floor for every inside (home/inside.js) */
export function regionAt(x,z){if(x>1000)return REGIONS[z<200?0:1];let b=REGIONS[0],bd=1e9;for(const r of REGIONS){const d=Math.hypot(x-r.x,z-r.z)/r.r;if(d<bd){bd=d;b=r}}return b}
/* dirt roads: polylines in x,z */
export const ROADS=[[[0,-20],[0,30],[-8,70],[4,120],[-4,175],[10,225],[25,268],[25,318]],[[-8,75],[-60,92],[-120,80],[-185,85]],[[4,120],[70,118],[130,140],[205,140]],
 [[205,140],[250,70],[290,0],[330,-70]],[[-185,85],[-240,30],[-300,-20],[-345,-55]],[[330,-70],[300,-170],[250,-240],[195,-285]],[[195,-285],[110,-300],[30,-320],[-55,-335]],[[0,-60],[40,-62],[90,-40],[180,-50],[250,-62],[330,-70]]];
export function roadDist(x,z){let m=1e9;for(const R of ROADS)for(let i=1;i<R.length;i++){const[ax,az]=R[i-1],[bx,bz]=R[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<m)m=d}return m}
/* flat pads for places that need level ground: x, z, inner radius, outer radius, height */
export const PADS=[[0,-40,46,66,14],[-185,85,40,62,12],[25,330,30,44,20],[205,165,22,34,4],[345,-95,24,36,27],[195,-300,26,40,18],[-55,-350,24,40,86],[-345,-40,18,30,3.5],[-20,-300,5,14,88.5],/* level ground under Bottie's tower */[-55,-389,17,34,88]];
/* the ROCKY RIVER, from the Peak's foot past Sunkeep to the sea: x,z and water level */
export const RIVER=[[-60,-225,26],[-95,-160,18],[-90,-80,12],[-105,0,9],[-150,30,7],[-235,75,4],[-330,95,1],[-420,110,0]];
export function riverAt(x,z){let m=1e9,y=0;for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<m){m=d;y=a[2]+(b[2]-a[2])*t}}return{d:m,y}}
/* places laid over the regions, never mixed into the land. riverside: where river buddies live, the whole way to the sea. placeAt: whose name comes up here */
export const PLACES=[{id:'RIVER',n:'ROCKY RIVER',x:-93,z:-94}];
export const riverside=(x,z)=>z>-140&&x>-400&&riverAt(x,z).d<26;
export const placeAt=(x,z)=>x<1000&&z>-138&&z<-50&&riverAt(x,z).d<32?PLACES[0]:regionAt(x,z);
/* still water: x, z, radius, level */
export const LAKES=[[60,95,17,7.6],[205,105,20,2.6],[35,250,13,13]];
/* the land before roads and water touch it */
function wildAt(x,z){
 let w=0,y=0,ro=0;for(const r of REGIONS){const d=Math.hypot(x-r.x,z-r.z)/r.r,k=1/(.02+d*d*d*d);w+=k;y+=r.y*k;ro+=r.rough*k}y/=w;ro/=w;
 y+=fbm(x*.011,z*.011,5)*ro*2.2+fbm(x*.045,z*.045,2)*1.2;
 {const d=Math.hypot(x+55,z+350);y+=62*Math.pow(Math.max(0,1-d/150),1.7)} /* the Peak */
 {const e=Math.max(Math.abs(x),Math.abs(z));if(x>-400||Math.abs(z)>150)y+=sm(415,485,e)*55*(x<-250?0:1)} /* mountains round the edge, open to the sea in the west */
 {const s=sm(-395,-470,x);y=y*(1-s)+(-9)*s} /* the sea */
 return y}
const padAt=(x,z,y)=>{for(const[px,pz,a,b,h]of PADS){const d=Math.hypot(x-px,z-pz);if(d<b){const k=1-sm(a,b,d);y=y*(1-k)+h*k}}return y};
/* every road gets its own height line, sampled each 2 m and never steeper than GRADE; the land is cut or banked to meet it */
const GRADE=.36,LINES=[];
for(const R of ROADS){const P=[];let s=0;for(let i=1;i<R.length;i++){const[ax,az]=R[i-1],[bx,bz]=R[i],l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/2);for(let k=i>1?1:0;k<=n;k++)P.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n,s+l*k/n]);s+=l}
 const near=p=>{for(const L of LINES)for(const q of L.P)if(Math.hypot(q[0]-p[0],q[1]-p[1])<2.2)return q[3];return null},h=P.map(p=>padAt(p[0],p[1],wildAt(p[0],p[1]))),n=P.length,fix=P.map(p=>PADS.some(([a,b,r])=>Math.hypot(p[0]-a,p[1]-b)<r)),h0=near(P[0])??h[0],h1=near(P[n-1])??h[n-1];
 let y=P.map((p,i)=>{let lo=1e9,hi=-1e9;for(let j=0;j<n;j++){const d=GRADE*Math.abs(P[j][2]-p[2]);lo=Math.min(lo,h[j]+d);hi=Math.max(hi,h[j]-d)}const a=GRADE*p[2],b=GRADE*(s-p[2]);let u=Math.min(h0+a,h1+b),v=Math.max(h0-a,h1-b);for(let j=0;j<n;j++)if(fix[j]){const d=GRADE*Math.abs(P[j][2]-p[2]);u=Math.min(u,h[j]+d);v=Math.max(v,h[j]-d)}return Math.max(v,Math.min(u,(lo+hi)/2))});
 for(let k=0;k<6;k++)y=y.map((v,i)=>i&&i<n-1?(y[i-1]+v*2+y[i+1])/4:v);P.forEach((p,i)=>p.push(y[i]));
 LINES.push({P,x0:Math.min(...R.map(p=>p[0]))-40,x1:Math.max(...R.map(p=>p[0]))+40,z0:Math.min(...R.map(p=>p[1]))-40,z1:Math.max(...R.map(p=>p[1]))+40})}
function graded(x,z,y){for(const L of LINES){if(x<L.x0||x>L.x1||z<L.z0||z>L.z1)continue;const P=L.P;let m=1e9,j=0;for(let i=0;i<P.length;i+=6){const q=(P[i][0]-x)**2+(P[i][1]-z)**2;if(q<m){m=q;j=i}}if(m>2300)continue;m=1e9;let h=0;
  for(let i=Math.max(1,j-6),e=Math.min(P.length-1,j+7);i<=e;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<m){m=d;h=a[3]+(b[3]-a[3])*t}}
  const far=Math.min(34,9+Math.abs(h-y)*1.5);if(m<far){const k=1-sm(3.2,far,m);y=y*(1-k)+(h-.12*(1-sm(2,5,m)))*k}}return y}
export function heightAt(x,z){if(x>1000)return 14;let y=padAt(x,z,graded(x,z,wildAt(x,z)));
 {const R=riverAt(x,z);if(R.d<27){const k=1-sm(5,22,R.d);y=y*(1-k)+(R.y-2.6)*k;if(x>-345)y=Math.max(y,R.y+.45-Math.pow((R.d-17.5)/6,2)*1.6)}} /* banks always hold the water */
 for(const[lx,lz,lr,ly]of LAKES){const d=Math.hypot(x-lx,z-lz);if(d<lr*2.2){const k=1-sm(lr*.55,lr*1.7,d);y=y*(1-k)+(ly-3)*k;y=Math.max(y,ly+.5-Math.pow((d-lr*1.5)/(lr*.34),2)*1.4)}}
 return y}
/* water surface level here, or null when dry */
export function waterAt(x,z){if(x>1000)return null;const g=heightAt(x,z);const R=riverAt(x,z);if(R.d<16&&g<R.y&&R.y>SEA)return R.y;if(g<SEA&&x<-250)return SEA;for(const[lx,lz,lr,ly]of LAKES)if(Math.hypot(x-lx,z-lz)<lr*1.5&&g<ly)return ly;return null}
