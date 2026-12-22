/* SHELVED from Brick's Wet World (Will, Dec 12: "Get rid of any car that doesn't have a cast member in it ... Don't delete the
   assets just put the code outside the build maybe it can be re used later").
   Not loaded by index.html. To bring any of it back, paste it back where the comment says and re-add the call.

   1. parkedCar(): the generic parked car (stand-on-able, collider, baked). It sat in index.html under "forecourts", after CARCOL.
      Called from: forecourt() (shop fronts), the BACK lots (behind shops), and bigLot() (Casino, Mall, Gutter Lanes).
      Also needs: let carK=0;  (colour index into CARCOL; CARCOL stays in the build because the townies' own cars use it)
   2. Traffic: makeCar(), trRoute(), along(), the route/spawn block (ring both ways, outer road both ways, bayfront boulevard) and
      updTraffic(dt). It sat right after `const TRAF={cars:[],routes:[]};`. The main loop called updTraffic(dt) after updReed(dt),
      and window.__bww exported updTraffic. TRAF stays in the build (empty): the van, Trish and LIFE's cars check it.
*/
let carK=0;

function parkedCar(x,z,ry,col){const b=supportAt(x,z)[0],g=new THREE.Group();g.position.set(x,b,z);g.rotation.y=ry;world.add(g);const[c1,c2]=col||CARCOL[(carK++)%CARCOL.length];
 const body=vinyl(c1,{roughness:.35,clearcoat:.8}),dark=vinyl(c2,{roughness:.3,clearcoat:.6}),tire=vinyl('#18181c',{roughness:.8});
 add(RBOX(1.9,.75,4.1,.25),body,g,[0,.68,0]);add(RBOX(1.72,.62,2.1,.22),dark,g,[0,1.32,-.25]);add(RBOX(1.6,.08,1.9,.04),body,g,[0,1.66,-.25]);
 for(const sx of[-1,1])for(const sz of[-1.3,1.3])add(CYL(.38,.38,.28,LQ(14)),tire,g,[sx*.9,.38,sz],[0,0,Math.PI/2]);
 for(const sx of[-.6,.6]){add(RBOX(.34,.16,.06,.04),new THREE.MeshBasicMaterial({color:'#fff6d0'}),g,[sx,.78,2.06]);add(RBOX(.34,.14,.06,.04),new THREE.MeshBasicMaterial({color:'#e02828'}),g,[sx,.8,-2.06])}
 colBox(x,z,.95,2.05,b,b+1.7,ry);BAKE.push(g.children.slice());return g}

  const used=new Set();for(let k=0;k<(o.cars??Math.min(2,Math.floor(n/2)));k++){let i;do i=Math.floor(Math.random()*n);while(used.has(i)&&used.size<n);used.add(i);const[x,,z]=toWorld(fg,cars[i],0,d0+dl/2+.2);if(spotFree(x,z))parkedCar(x,z,ry+Math.PI)}


 const used=new Set();let parked=0;for(let k=0;k<(o.cars??2)*3&&parked<(o.cars??2);k++){const i=Math.floor(Math.random()*n);if(used.has(i))continue;used.add(i);
  const[x,,z]=toWorld(fg,cars[i],0,-(D/2+.3+bd/2+.2));if(spotFree(x,z)&&roadD(x,z)>RW/2+2.2){parkedCar(x,z,ry);parked++}}


/* bigLot(): inside the stall loop, after the wheel stop */
   if(k!==0&&Math.random()<fill&&spotFree(tx,zc)){parkedCar(tx,zc,(k===0?-1:1)*sx*Math.PI/2);n++}

/* ---- traffic ---- */
function makeCar(col){const g=new THREE.Group(),[c1,c2]=col,body=vinyl(c1,{roughness:.35,clearcoat:.8}),dark=vinyl(c2,{roughness:.3,clearcoat:.6}),tire=vinyl('#18181c',{roughness:.8});
 add(RBOX(1.9,.75,4.1,.25),body,g,[0,.68,0]);add(RBOX(1.72,.62,2.1,.22),dark,g,[0,1.32,-.25]);add(RBOX(1.6,.08,1.9,.04),body,g,[0,1.66,-.25]);
 const wh=[];for(const sx of[-1,1])for(const sz of[-1.3,1.3]){const w=add(CYL(.38,.38,.28,LQ(12)),tire,g,[sx*.9,.38,sz],[0,0,Math.PI/2]);wh.push(w)}
 for(const sx of[-.6,.6]){add(RBOX(.34,.16,.06,.04),new THREE.MeshBasicMaterial({color:'#fff6d0'}),g,[sx,.78,2.06]);add(RBOX(.34,.14,.06,.04),new THREE.MeshBasicMaterial({color:'#e02828'}),g,[sx,.8,-2.06])}
 world.add(g);return{g,wh}}
function trRoute(pts,lane){const P=[];const n=pts.length;for(let i=0;i<n;i++){const a=pts[(i-1+n)%n],b=pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;P.push([pts[i][0]-dz/l*lane,pts[i][1]+dx/l*lane])}
 const cum=[0];for(let i=1;i<=n;i++){const a=P[i-1],b=P[i%n];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const R={P,cum,L:cum[n]};TRAF.routes.push(R);return R}
function along(R,s){s=((s%R.L)+R.L)%R.L;let i=0;while(R.cum[i+1]<s)i++;const a=R.P[i],b=R.P[(i+1)%R.P.length],t=(s-R.cum[i])/(R.cum[i+1]-R.cum[i]||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])]}
{const ring=[];for(let i=0;i<48;i++){const a=i/48*TAU;ring.push([Math.cos(a)*RING,Math.sin(a)*RING])}
 const outer=[];for(let i=0;i<=56;i++){const a=R2B+i/56*(TAU-(R2B-R2A));outer.push([Math.cos(a)*RING2,Math.sin(a)*RING2])}outer.push(CUL);
 const bx=[-240,-180,-120,-60,0,60,120,180,240],bl=bx.map(x=>[x,zbv(x)]),boul=bl.concat(bl.slice(1,-1).reverse());
 const plan=[[ring,1.15,3],[ring.slice().reverse(),1.15,2],[outer,1.15,2],[outer.slice().reverse(),1.15,1],[boul,1.15,LITE?1:3]];
 let ci=0;for(const[pts,lane,n]of plan){const R=trRoute(pts,lane);for(let k=0;k<(LITE?Math.min(n,1):n);k++){const c=makeCar(CARCOL[(ci++)%CARCOL.length]);
  const car={...c,R,s:R.L*k/n+Math.random()*8,v:0,vmax:rnd(7,10),y:0,honk:0};const[x,z]=along(R,car.s);car.y=terrainH(x,z);car.col=colBox(x,z,.95,2.05,car.y,car.y+1.7,0);TRAF.cars.push(car)}}}
function updTraffic(dt){if(INDOOR)return;for(const c of TRAF.cars){const[x,z,ry]=along(c.R,c.s),fx=Math.sin(ry),fz=Math.cos(ry);let stop=false;
  const block=(ox,oz,r)=>{const dx=ox-x,dz=oz-z,ah=dx*fx+dz*fz,lat=Math.abs(dx*fz-dz*fx);return(ah>-1&&ah<4.2+r&&lat<1.6+r*.3)||Math.hypot(dx,dz)<2.6};
  if(block(P.x,P.z,1.6)&&Math.abs(P.y-c.y)<4){stop=true;if(c.honk<=0&&c.v>2){c.honk=6;tone(392,380,.22,'square',.06);tone(330,320,.22,'square',.05,.12)}}
  if(!stop&&Math.hypot(VS.x-x,VS.z-z)<12&&block(VS.x,VS.z,2.2))stop=true;
  if(!stop)for(const o of TRAF.cars)if(o!==c&&o.R===c.R){let d=o.s-c.s;d=((d%c.R.L)+c.R.L)%c.R.L;if(d<7.5){stop=true;break}}
  /* the townies' cars and the people crossing to them (a car that has waited too long goes) */
  if(!stop&&typeof LIFE!=='undefined'&&!(c.ghost>0)){let w=false;for(const o of LIFE.cars)if(o.on){const dx=o.x-x,dz=o.z-z,ah=dx*fx+dz*fz,lat=Math.abs(dx*fz-dz*fx);if(ah>0&&ah<7.5&&lat<1.9&&(o.st==='wait'||Math.sin(o.ry)*fx+Math.cos(o.ry)*fz>.4)){w=true;break}}
   if(!w)for(const n of LIFE.folk)if(n.ai.cross&&!n.seat&&block(n.x,n.z,.6)){w=true;break}if(w){stop=true;c.stopT=(c.stopT||0)+dt;if(c.stopT>4){c.ghost=2.5;c.stopT=0}}else c.stopT=0}
  c.ghost=(c.ghost||0)-dt;
  c.honk-=dt;c.v=stop?Math.max(0,c.v-dt*14):Math.min(c.vmax,c.v+dt*4);c.s+=c.v*dt;
  const s2=supportAt(x,z,c.y+.9)[0],ty=Math.max(terrainH(x,z),s2);c.y+=(ty-c.y)*Math.min(1,dt*8);
  c.g.position.set(x,c.y,z);let d=ry-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.g.rotation.y+=d*Math.min(1,dt*8);
  for(const w of c.wh)w.rotation.x+=c.v*dt/.38;
  const k=c.col;k.x=x;k.z=z;k.y0=c.y;k.y1=c.y+1.7;k.ry=c.g.rotation.y;k.cs=Math.cos(k.ry);k.sn=Math.sin(k.ry)}}
