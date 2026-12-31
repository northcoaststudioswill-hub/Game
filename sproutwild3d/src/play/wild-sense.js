/* What a wild buddy can see and hear, what light does to it, and where one may live. Pure helpers: no drawing, no state of their own. */
import {livesIn,WILDS,GUARDIANS,BOTTIE,POSTS,SPOTS,EVO} from '../core/data.js';import {roadDist,RIVER,riverAt,riverside} from '../core/height.js';import {angDiff} from '../core/kit.js';
export const SWIMMERS={DRIZZLET:1,TIDEBUD:1,LILYTIDE:1,TIDESTAG:1,BESSLING:1,BESSIE:1,CODPIECE:1,DUNKLUMP:1,RIVETROUT:1,HAGWASH:1,DANGIT:1,DAMNIT:1};
/* hours a species is out; everyone else is out always and sleeps at night */
export const isNightHour=h=>h<5.5||h>20,isWispHour=h=>h<5.5||h>=17.5,/* from dusk: an evening walk is enough to meet one */isDuskHour=h=>h>=16.5&&h<=21||h>=4.5&&h<=7;
export const NOCTURNAL={LANTERNWISP:1,NEIGHSAYER:1,HAGWASH:1,SOURPUFF:1};
/* the storm hag comes up with the evening; the buzzard chick is a morning person, to the minute */
export const HOURS={LANTERNWISP:isWispHour,AURICORN:isDuskHour,NEIGHSAYER:isNightHour,HAGWASH:h=>h>=16.5||h<6,RETCHLING:h=>h>=5.5&&h<13};
export const isOut=(id,h)=>HOURS[id]?HOURS[id](h):true;
export const SIGHT=18,HEAR=14,CONE=1.05,SIDE=1.9;
/* awareness gained per second. d: metres, off: radians off its nose, p: {noise,sneaking,hidden,cloak}, w: {sleep,eat}, night
   Hidden in grass a player is only seen inside 4 m, and careful feet are only heard inside 4 m, so 6 m can always be reached. */
export function senseRate(d,off,p,w,night){let see=0,hear=0;
 if(!w.sleep){const side=off<CONE?1:off<SIDE?.42:0;let R=SIGHT*side*(night?.68:1)*(p.sneaking?.64:1)*(p.cloak?.75:1)*(w.eat?.4:1);if(p.hidden)R=Math.min(R*.3,4);if(d<R)see=.42+1.5*(1-d/R)}
 let H=HEAR*Math.min(1,p.noise)*(w.sleep?.55:1)*(w.eat?.6:1);if(p.sneaking||p.hidden)H=Math.min(H,4);if(d<H)hear=(.3+.9*(1-d/H))*(p.noise>.6?2:1);
 return Math.max(see,hear)}
export const offNose=(w,p)=>Math.abs(angDiff(w.yaw,Math.atan2(p.x-w.pos.x,p.z-w.pos.z)));
/* ---- light ----
   One hit is base x STATE x ANGLE x soft. STATE is the highest one only: it never saw you, it sleeps, it eats. caught: the first two hits after it
   spots you, while it is still startled. ANGLE: the throw started behind it. base: 1, 2 for its own kind, x1.5 for a flower-stage sprout. */
export const LIGHT={plain:1,unseen:2.5,asleep:3,eating:3,caught:1.6,behind:1.4,soft:1.6},CAUGHT=2,SLIDES=.25;
export const need=lv=>6+lv*.9;
export const points=(base,state,behind,caught,soft)=>base*LIGHT[state]*(state==='plain'&&caught?LIGHT.caught:1)*(behind?LIGHT.behind:1)*(soft?LIGHT.soft:1);
/* how awake one quiet hit makes it */
export const stir=(aw,state,behind)=>Math.min(1,(state==='asleep'?Math.max(aw,.2):aw)+(state==='eating'?.24:behind?.2:.36));
/* small and grown are one family: the first of its line */
const UP={};for(const a in EVO)UP[EVO[a]]=a;
export const family=id=>{while(UP[id])id=UP[id];return id};
/* how much light a lit Guardian leaves in the wild buddies of its land */
export const landLight=(region,sigils)=>{for(const g of GUARDIANS)if(g.region===region)return sigils.includes(g.sigil)?region==='GLOOM'?.2:.35:0;return 0};
/* land between the two: three samples are enough for hills */
export function landBetween(G,a,ah,b,bh){for(let i=1;i<4;i++){const k=i/4,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;if(G.world.heightAt(x,z)>a.y+ah+(b.y+bh-a.y-ah)*k+.3)return true}return false}
export const inArena=(x,z,pad=4)=>{for(const g of GUARDIANS)if(Math.hypot(x-g.x,z-g.z)<g.r+pad)return true;return Math.hypot(x-BOTTIE.x,z-BOTTIE.z)<BOTTIE.r+pad};
export const nearHome=(x,z)=>Math.hypot(x,z+40)<58||Math.hypot(x+185,z-85)<48;
export const steep=(G,x,z)=>{const e=1.2,h=G.world.heightAt;return Math.hypot(h(x+e,z)-h(x-e,z),h(x,z+e)-h(x,z-e))/(2*e)};
/* the reason a place will not do, or null when it is fine */
export function badSpot(G,x,z,id){if(Math.abs(x)>440||Math.abs(z)>440)return'edge';if(nearHome(x,z))return'home';if(inArena(x,z))return'arena';if(roadDist(x,z)<(id==='TOADHOLE'?2.2:5))return'road';/* a pothole may live nearer to one than anybody else */
 for(const p of POSTS)if(Math.hypot(x-p.x,z-p.z)<11)return'post';for(const k in SPOTS)if(Math.hypot(x-SPOTS[k][0],z-SPOTS[k][1])<9)return'person';
 const w=G.world.waterAt(x,z);if(w!==null&&!(SWIMMERS[id]&&w-G.world.heightAt(x,z)<2.4))return'water';if(steep(G,x,z)>.75)return'steep';return null}
/* o: {best: the level of your best buddy, seen: kinds you have met}. A kind you have never seen is a little more likely, so there is always somebody new to meet */
const wide=o=>o&&o.best||99,may=(q,hour,o)=>isOut(q[0],hour)&&!(q[2]&&wide(o)<q[2]-1),weigh=(q,o)=>q[1]*(o&&o.seen&&!o.seen[q[0]]?1.4:1);
const draw=(L,hour,R,o)=>{let s=0;for(const q of L)if(may(q,hour,o))s+=weigh(q,o);let r=R()*s;for(const q of L)if(may(q,hour,o)&&(r-=weigh(q,o))<=0)return q[0];return null};
const HERE={};for(const k in WILDS)HERE[k]=livesIn(k);
export const pickSpecies=(region,hour,R,o)=>HERE[region]?draw(HERE[region],hour,R,o):null;
/* the levels one of them has here: a kind with a `from` never comes below it */
export const levelsOf=(region,id)=>{const W=WILDS[region],q=HERE[region]&&HERE[region].find(q=>q[0]===id);return W?[Math.max(W.lv[0],q&&q[2]||0),W.lv[1]]:[2,5]};
/* ---- those who want water. [least, most] metres deep where they stand; under 0 is the bank beside it. most: this many of them out at once */
export const WATER={CODPIECE:[-1,.6],RIVETROUT:[.18,.55],HAGWASH:[.1,.55]},MOST={CODPIECE:3,RIVETROUT:2,HAGWASH:2,HONKOLITH:1,NEIGHSAYER:2,OOMPAPAW:2};
/* the nearest place to x,z that suits one of them, or null */
export function shore(G,x,z,id,R,far=24){const D=WATER[id],W=G.world;if(!D)return{x,z};const deep=(X,Z)=>{const w=W.waterAt(X,Z);return w===null?null:w-W.heightAt(X,Z)},a0=R()*6.283;let b=null,m=far;
 for(let i=0;i<8;i++){const a=a0+i*.785,sn=Math.sin(a),cs=Math.cos(a);let was=null;for(let d=0;d<m;d+=1.4){const q=deep(x+sn*d,z+cs*d);if(q!==null&&q>=Math.max(0,D[0])&&q<=D[1]){/* the first step onto the bank does as well, for those who may */const e=D[0]<0&&d>1.4&&was===null&&R()<.5?d-1.8:d;m=d;b={x:x+sn*e,z:z+cs*e};break}was=q}}return b}
/* places along the Rocky River, one every few metres where its buddies live, a random one between near and far of p. side: how far from the middle */
const ALONG=[];for(let i=1;i<RIVER.length;i++){const[ax,az]=RIVER[i-1],[bx,bz]=RIVER[i],l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/6);for(let k=0;k<n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;if(riverside(x,z))ALONG.push([x,z,(bz-az)/l,-(bx-ax)/l])}}
export function pickRiver(R,p,near,far){let n=0,q=null;for(const o of ALONG){const d=Math.hypot(o[0]-p.x,o[1]-p.z);if(d>near-14&&d<far&&R()*++n<1)q=o}if(!q)return null;const s=(R()<.5?-1:1)*(11+R()*14);return{x:q[0]+q[2]*s,z:q[1]+q[3]*s}}
/* which way is upstream, as a yaw. Away from the river there is no such thing, and it goes by its nose */
export function upstream(x,z){if(riverAt(x,z).d>24)return null;let m=1e9,a=0;for(let i=1;i<RIVER.length;i++){const[ax,az]=RIVER[i-1],[bx,bz]=RIVER[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<m){m=d;a=Math.atan2(-dx,-dz)}}return a}
