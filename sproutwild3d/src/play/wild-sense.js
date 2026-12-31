/* What a wild buddy can see and hear, and where one may live. Pure helpers: no drawing, no state of their own. */
import {WILDS,GUARDIANS,BOTTIE,POSTS,SPOTS} from '../core/data.js';import {roadDist} from '../core/height.js';import {angDiff} from '../core/kit.js';
export const SWIMMERS={DRIZZLET:1,TIDEBUD:1,TIDESTAG:1,BESSLING:1,BESSIE:1};
/* hours a species is out; everyone else is out always and sleeps at night */
export const isNightHour=h=>h<5.5||h>20,isDuskHour=h=>h>=16.5&&h<=21||h>=4.5&&h<=7;
export const NOCTURNAL={LANTERNWISP:1};
export const isOut=(id,h)=>id==='LANTERNWISP'?isNightHour(h):id==='AURICORN'?isDuskHour(h):true;
export const SIGHT=18,HEAR=14,CONE=1.05,SIDE=1.9;
/* awareness gained per second. d: metres, off: radians off its nose, p: {noise,sneaking,hidden,cloak}, w: {sleep,eat}, night
   Hidden in grass a player is only seen inside 4 m, and careful feet are only heard inside 4 m, so 6 m can always be reached. */
export function senseRate(d,off,p,w,night){let see=0,hear=0;
 if(!w.sleep){const side=off<CONE?1:off<SIDE?.42:0;let R=SIGHT*side*(night?.68:1)*(p.sneaking?.64:1)*(p.cloak?.75:1)*(w.eat?.4:1);if(p.hidden)R=Math.min(R*.3,4);if(d<R)see=.42+1.5*(1-d/R)}
 let H=HEAR*Math.min(1,p.noise)*(w.sleep?.55:1)*(w.eat?.6:1);if(p.sneaking||p.hidden)H=Math.min(H,4);if(d<H)hear=(.3+.9*(1-d/H))*(p.noise>.6?2:1);
 return Math.max(see,hear)}
export const offNose=(w,p)=>Math.abs(angDiff(w.yaw,Math.atan2(p.x-w.pos.x,p.z-w.pos.z)));
/* land between the two: three samples are enough for hills */
export function landBetween(G,a,ah,b,bh){for(let i=1;i<4;i++){const k=i/4,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;if(G.world.heightAt(x,z)>a.y+ah+(b.y+bh-a.y-ah)*k+.3)return true}return false}
export const inArena=(x,z,pad=4)=>{for(const g of GUARDIANS)if(Math.hypot(x-g.x,z-g.z)<g.r+pad)return true;return Math.hypot(x-BOTTIE.x,z-BOTTIE.z)<BOTTIE.r+pad};
export const nearHome=(x,z)=>Math.hypot(x,z+40)<58||Math.hypot(x+185,z-85)<48;
export const steep=(G,x,z)=>{const e=1.2,h=G.world.heightAt;return Math.hypot(h(x+e,z)-h(x-e,z),h(x,z+e)-h(x,z-e))/(2*e)};
/* the reason a place will not do, or null when it is fine */
export function badSpot(G,x,z,id){if(Math.abs(x)>440||Math.abs(z)>440)return'edge';if(nearHome(x,z))return'home';if(inArena(x,z))return'arena';if(roadDist(x,z)<5)return'road';
 for(const p of POSTS)if(Math.hypot(x-p.x,z-p.z)<11)return'post';for(const k in SPOTS)if(Math.hypot(x-SPOTS[k][0],z-SPOTS[k][1])<9)return'person';
 const w=G.world.waterAt(x,z);if(w!==null&&!(SWIMMERS[id]&&w-G.world.heightAt(x,z)<2.4))return'water';if(steep(G,x,z)>.75)return'steep';return null}
export function pickSpecies(region,hour,R){const W=WILDS[region];if(!W)return null;let s=0;for(const[id,k]of W.t)if(isOut(id,hour))s+=k;let r=R()*s;for(const[id,k]of W.t)if(isOut(id,hour)&&(r-=k)<=0)return id;return null}
