/* THE PILE beside the Lantern (6.1,-44.9). A count of its own, saved as save.d.home.pile {berry:n,...}; Will's pocket is `res` and has nothing to do with it.
   n(k) how many · room(k) how many more go in · cap() of each kind · add(k,n) -> how many it took · take(k,n) -> how many you got · all() -> {k:n} · total() · spot [x,z] where things are put down and picked up
   Every change says so with the event pile{k,n} (n below 0: taken). draw(at) puts what lies there into the instanced goods of home.js, near(x,z,r) for whoever steers round it. */
export const KINDS=['berry','wood','stone','ingot','ore','fiber','petal','heart'],SPOT=[6.1,-44.35],MID=[6.15,-45.2];
/* most that are drawn of each. Above six it is a heap: each piece stands for more */
const MOST={wood:10,stone:9,ingot:8,berry:5,ore:5,fiber:5,petal:3};
export function createPile(G){const d=()=>G.save.d.home,box=()=>{const h=d();if(!h.pile||typeof h.pile!=='object'||Array.isArray(h.pile))h.pile={};return h.pile};
 const n=k=>{const v=Math.floor(+box()[k]);return v>0?v:0},cap=()=>40+20*(d().lv||1),room=k=>KINDS.includes(k)?Math.max(0,cap()-n(k)):0;let v=0,off=null;
 const set=(k,q)=>{const b=box();if(q>0)b[k]=q;else delete b[k];v++};
 const P={n,cap,room,spot:SPOT,mid:MID,get v(){return v},
  add(k,q=1){const t=Math.min(Math.floor(q),room(k));if(!(t>0))return 0;set(k,n(k)+t);G.emit('pile',{k,n:t});return t},
  take(k,q=1){const t=Math.min(Math.floor(q),n(k));if(!(t>0))return 0;set(k,n(k)-t);G.emit('pile',{k,n:-t});return t},
  all(){const o={};for(const k of KINDS)if(n(k))o[k]=n(k);return o},total(){let s=0;for(const k of KINDS)s+=n(k);return s},
  /* the share of its room that is full, for the rack of level 4 */
  get full(){let s=0;for(const k of['berry','wood','stone','ingot'])s+=n(k);return s/cap()/4},
  near:(x,z,r=1.5)=>Math.hypot(x-MID[0],z-MID[1])<r,
  shown:k=>{const q=n(k),m=MOST[k]||0,c=cap();return q<1?0:Math.min(m,q<=3?q:Math.min(q,3+Math.ceil(Math.sqrt((q-3)/(c-3))*(m-3))))},
  /* put(mesh name,x,y,z,yaw,size,tint) for every piece. Y is the ground, a little higher once there is a floor under it */
  draw(put){const Y=G.world.heightAt(MID[0],MID[1])+(d().lv>=4?.09:.08),X=MID[0],Z=MID[1];
   for(let i=0,m=P.shown('wood');i<m;i++){const r=i<4?0:i<7?1:i<9?2:3,k=i-[0,4,7,9][r];put('wood',X-1.12+(k-(3-r)/2)*.32,Y+.16+r*.27,Z+.02,0,.92)}
   for(let i=0,m=P.shown('stone');i<m;i++){const r=i<5?0:i<8?1:2,a=i*1.257+r*.6,q=r===2?0:r?.17:.3;put('stone',X-.12+Math.sin(a)*q,Y+.17+r*.29,Z+Math.cos(a)*q,i*1.7,.95)}
   for(let i=0,m=P.shown('ingot');i<m;i++){const l=i/3|0,c=(i%3-1)*.25;put('ingot',X+.72+(l%2?0:c),Y+.09+l*.17,Z-.1+(l%2?c:0),l%2?1.571:0,.95)}
   for(let i=0,m=P.shown('berry');i<m;i++){const a=i*1.257;put('berry',X+1.28+Math.sin(a)*(i>2?.03:.09),Y-.1+(i>2?.13:0),Z+.1+Math.cos(a)*(i>2?.03:.09),i*2.1+a,.68)}
   for(let i=0,m=P.shown('ore');i<m;i++)put('stone',X+.3+(i%3)*.27,Y+.13+(i>2?.22:0),Z+.62+(i%2)*.1,i,.72,'#e2a452');
   for(let i=0,m=P.shown('fiber');i<m;i++)put('wood',X-.62+(i%3)*.2+(i>2?.1:0),Y+.1+(i>2?.15:0),Z+.72,1.571+(i%2)*.2,.5,'#d8f068');
   for(let i=0,m=P.shown('petal');i<m;i++)put('stone',X+1.3+(i%2)*.2,Y+.08,Z+.7+(i>1?.18:0),i*2,.42,'#ff9ad0')},
  /* solid while there is a heap and no rack yet, low enough to jump on */
  solid(){const on=P.total()>5&&d().lv<4;if(on&&!off)off=[G.world.addCollider({x:MID[0]-1.05,z:MID[1],r:.6,top:G.world.heightAt(...MID)+.6}),G.world.addCollider({x:MID[0]+.2,z:MID[1],r:.62,top:G.world.heightAt(...MID)+.6})];else if(!on&&off){for(const f of off)f();off=null}}};
 return P}
