/* Collision and walkable tops, on an 8 m hash grid so thousands of colliders stay cheap.
   Circles {x,z,r,top?}, turned boxes {x,z,w,d,yaw,y0,y1} and decks (bridges, ramps, stairs) whose height follows a line of samples. */
const CELL=8,N=140,OFF=N/2,STEP=.55; /* STEP: how high a ledge you walk up without jumping */
export function createSpace(heightAt){
 const grid=new Map(),key=(i,j)=>(i+OFF)*N+(j+OFF),ci=v=>Math.max(-OFF,Math.min(OFF-1,Math.floor(v/CELL)));
 let stamp=0,sealed=false;
 const put=(o,rx,rz)=>{o.mark=!sealed;o._c=[];o._s=0;for(let i=ci(o.x-rx);i<=ci(o.x+rx);i++)for(let j=ci(o.z-rz);j<=ci(o.z+rz);j++){const k=key(i,j);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(o);o._c.push(k)}
  return()=>{if(!o._c)return;for(const k of o._c){const a=grid.get(k),n=a.indexOf(o);if(n>=0)a.splice(n,1)}o._c=null}};
 const turned=(o,kind)=>{const b=Object.assign({},o,{kind,c:Math.cos(o.yaw||0),s:Math.sin(o.yaw||0),hw:o.w/2,hd:o.d/2}),ac=Math.abs(b.c),as=Math.abs(b.s);return put(b,b.hw*ac+b.hd*as+1.5,b.hw*as+b.hd*ac+1.5)};
 const S={
  addCollider(o){return put(Object.assign({},o,{kind:0}),o.r+1.5,o.r+1.5)},
  addBox(o){return turned(Object.assign({y0:-99,y1:99},o),1)},
  /* deck: d runs along local z (yaw as everywhere: forward = sin,cos). ys = heights from the back end to the front end */
  addDeck(o){return turned(o,2)},
  collide(pos,rad=.35){const y=pos.y||0;
   for(let pass=0;pass<2;pass++){let hit=false;stamp++;const i0=ci(pos.x-rad),i1=ci(pos.x+rad),j0=ci(pos.z-rad),j1=ci(pos.z+rad);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=grid.get(key(i,j));if(!a)continue;for(let n=0;n<a.length;n++){const o=a[n];if(o._s===stamp)continue;o._s=stamp;const dx=pos.x-o.x,dz=pos.z-o.z;
     if(o.kind===0){if(o.top!==undefined&&y>=o.top-STEP)continue;const r=o.r+rad,q=dx*dx+dz*dz;if(q<r*r){const d=Math.sqrt(q);if(d>1e-4){pos.x=o.x+dx/d*r;pos.z=o.z+dz/d*r}else pos.x=o.x+r;hit=true}}
     else if(o.kind===1){if(y>=o.y1-STEP||y+1.5<=o.y0)continue;const lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c,px=o.hw+rad-Math.abs(lx),pz=o.hd+rad-Math.abs(lz);if(px>0&&pz>0){let nx=lx,nz=lz;
       const ex=Math.abs(lx)-o.hw,ez=Math.abs(lz)-o.hd;
       if(ex>0&&ez>0){const q=Math.hypot(ex,ez);if(q>=rad)continue;const k=rad/(q||1e-4);nx=Math.sign(lx)*(o.hw+ex*k);nz=Math.sign(lz)*(o.hd+ez*k)}
       else if(px<pz)nx=(lx<0?-1:1)*(o.hw+rad);else nz=(lz<0?-1:1)*(o.hd+rad);
       pos.x=o.x+nx*o.c+nz*o.s;pos.z=o.z-nx*o.s+nz*o.c;hit=true}}}}
    if(!hit)break}
   /* the edge of the world: mountains on three sides, deep sea in the west. Insides lie outside it (home/inside.js) */
   if(pos.x>1000)return pos;if(pos.x<-478)pos.x=-478;else if(pos.x>478)pos.x=478;if(pos.z<-478)pos.z=-478;else if(pos.z>478)pos.z=478;return pos},
  /* highest thing you can stand on that is not above your knees */
  topAt(x,z,lim){let g=-1e9;const a=grid.get(key(ci(x),ci(z)));if(a)for(let n=0;n<a.length;n++){const o=a[n],dx=x-o.x,dz=z-o.z;
    if(o.kind===0){if(o.top!==undefined&&o.top<=lim&&o.top>g&&dx*dx+dz*dz<o.r*o.r)g=o.top}
    else{const lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;if(Math.abs(lx)<=o.hw&&Math.abs(lz)<=o.hd){let h=o.y1;if(o.kind===2){const u=(lz+o.hd)/o.d*(o.ys.length-1),i=Math.min(o.ys.length-2,Math.floor(u));h=o.ys[i]+(o.ys[i+1]-o.ys[i])*(u-i)}if(h<=lim&&h>g)g=h}}}return g},
  groundAt(x,z,y){const g=heightAt(x,z),t=S.topAt(x,z,(y===undefined||y===null?1e9:y)+STEP);return t>g?t:g},
  /* is there room for something of radius r here? used to keep plants and wild buddies out of walls */
  free(x,z,r=0,marks){for(let i=ci(x-r);i<=ci(x+r);i++)for(let j=ci(z-r);j<=ci(z+r);j++){const a=grid.get(key(i,j));if(a)for(const o of a){if(marks&&!o.mark)continue;const dx=x-o.x,dz=z-o.z;if(o.kind===0){if(Math.hypot(dx,dz)<o.r+r)return false}else{const lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;if(Math.abs(lx)<o.hw+r&&Math.abs(lz)<o.hd+r)return false}}}return true}};
 S.solidMark=(x,z,r)=>!S.free(x,z,r,true);S.seal=()=>{sealed=true}; /* everything added before seal() is a landmark */
 return S}
