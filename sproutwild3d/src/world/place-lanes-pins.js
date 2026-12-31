/* TEN PINS THAT FALL. Real little bodies: each pin has a weight, a spin, a flat foot, a belly and a head, and they knock each other about.
   Lane coordinates: x across, y up from the boards, z along the lane towards the pins. No drawing in here, so it can be tried out in node.
   const R=createRack({x,z,end,half,wall,pit,hit(k,pin,by)})     x the middle of its lane, z the first pin, end where the boards stop, half and wall how wide the boards and the box are, pit how deep behind
     R.pins[10] {p[3],q[4],up asleep and standing, down, charm 0..1 will not fall, gone}     R.balls: whatever is heavy and moves: {x,y,z,vx,vy,vz,r,m}: pushed into pins, and pushed back by them
     R.step(dt,balls)  R.set() all ten stand  R.awake()  R.standing() -> [pins]  R.kick(pin,vx,vy,vz,spin) */
const {hypot,sqrt,abs,max,min}=Math;
export const PIN={h:.86,com:.33,r:.155,gap:.57};
/* how thick a pin is, from its foot up (metres, metres) */
export const PROFILE=[[0,.082],[.05,.098],[.18,.145],[.29,.155],[.40,.138],[.52,.085],[.60,.066],[.66,.076],[.75,.093],[.82,.075],[.86,.028]];
const thick=y=>{for(let i=1;i<PROFILE.length;i++)if(y<=PROFILE[i][0]){const a=PROFILE[i-1],b=PROFILE[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}return .03};
const C=PIN.com,LO=.12-C,HI=.76-C,G=13.5,IM=1/.055,IA=1/.011; /* one over the weight of turning: end over end, and about itself */
/* what of it can touch the floor: the rim of its foot, the belly, the head */
const SPOTS=[];for(let i=0;i<6;i++){const a=i*Math.PI/3;SPOTS.push([Math.sin(a)*.082,-C,Math.cos(a)*.082,0])}SPOTS.push([0,.29-C,0,.152],[0,.75-C,0,.092],[0,.12-C,0,.118]);
export function createRack({x:X,z:Z,end,half,wall,back,pit=.35,gutter=.13,hit=()=>{}}){
 const pins=[];for(let r=0,n=0;r<4;r++)for(let i=0;i<=r;i++,n++)pins.push({n,hx:X+(i-r/2)*PIN.gap,hz:Z+r*PIN.gap*.866,p:[0,0,0],q:[0,0,0,1],v:[0,0,0],w:[0,0,0],up:true,down:false,sleep:true,still:0,charm:0,ax:[0,1,0],T:0});
 const stand=p=>{p.p[0]=p.hx;p.p[1]=C;p.p[2]=p.hz;p.q[0]=p.q[1]=p.q[2]=0;p.q[3]=1;p.v.fill(0);p.w.fill(0);p.up=p.sleep=true;p.down=false;p.still=0;p.charm=0;p.T=0;p.ax[0]=p.ax[2]=0;p.ax[1]=1};
 const set=()=>{for(const p of pins)stand(p)};set();
 const axis=p=>{const[x,y,z,w]=p.q;p.ax[0]=2*(x*y-w*z);p.ax[1]=1-2*(x*x+z*z);p.ax[2]=2*(y*z+w*x)};
 /* one over the inertia, along direction t */
 const spinBy=(p,tx,ty,tz)=>{const a=p.ax,d=(tx*a[0]+ty*a[1]+tz*a[2])*(IA-IM);p.w[0]+=tx*IM+a[0]*d;p.w[1]+=ty*IM+a[1]*d;p.w[2]+=tz*IM+a[2]*d};
 const soft=(p,rx,ry,rz,nx,ny,nz)=>{const cx=ry*nz-rz*ny,cy=rz*nx-rx*nz,cz=rx*ny-ry*nx,a=p.ax,d=(cx*a[0]+cy*a[1]+cz*a[2])*(IA-IM),ix=cx*IM+a[0]*d,iy=cy*IM+a[1]*d,iz=cz*IM+a[2]*d;return 1+(iy*rz-iz*ry)*nx+(iz*rx-ix*rz)*ny+(ix*ry-iy*rx)*nz};
 const push=(p,rx,ry,rz,jx,jy,jz)=>{const k=p.charm?.45:1;p.v[0]+=jx*k;p.v[1]+=jy*k;p.v[2]+=jz*k;spinBy(p,(ry*jz-rz*jy)*k,(rz*jx-rx*jz)*k,(rx*jy-ry*jx)*k)};
 const wake=p=>{if(p.sleep){p.sleep=false;p.still=0}};
 const o={vx:0,vy:0,vz:0};const velAt=(p,rx,ry,rz)=>{const v=p.v,w=p.w;o.vx=v[0]+w[1]*rz-w[2]*ry;o.vy=v[1]+w[2]*rx-w[0]*rz;o.vz=v[2]+w[0]*ry-w[1]*rx;return o};
 /* a pin against something that does not give way: normal n, how deep, bounce and rub */
 function fixed(p,rx,ry,rz,nx,ny,nz,deep,e,mu){const u=velAt(p,rx,ry,rz),vn=u.vx*nx+u.vy*ny+u.vz*nz;p.p[0]+=nx*deep*.35;p.p[1]+=ny*deep*.35;p.p[2]+=nz*deep*.35;if(vn>0)return;const j=-(1+(vn<-.7?e:0))*vn/soft(p,rx,ry,rz,nx,ny,nz);if(vn<-1.6)hit(-vn,p,null);
  let tx=u.vx-vn*nx,ty=u.vy-vn*ny,tz=u.vz-vn*nz;const t=hypot(tx,ty,tz);if(t>1e-4){tx/=t;ty/=t;tz/=t;const jt=min(mu*j,t/soft(p,rx,ry,rz,tx,ty,tz));push(p,rx,ry,rz,nx*j-tx*jt,ny*j-ty*jt,nz*j-tz*jt)}else push(p,rx,ry,rz,nx*j,ny*j,nz*j)}
 const floorAt=(x,z)=>z>end?-pit:abs(x-X)>half&&z>Z-9?-gutter:0;
 function room(p){const[x,y,z,w]=p.q;for(let i=0;i<SPOTS.length;i++){const s=SPOTS[i],a=s[0],b=s[1],c=s[2],R=s[3];const tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a),rx=a+w*tx+y*tz-z*ty,ry=b+w*ty+z*tx-x*tz,rz=c+w*tz+x*ty-y*tx,px=p.p[0]+rx,py=p.p[1]+ry-R,pz=p.p[2]+rz,f=floorAt(px,pz);
   if(py<f){const deep=f-py;if(pz>end&&pz<end+.12&&p.p[2]<end&&deep>.1)continue;fixed(p,rx,ry-R,rz,0,1,0,min(deep,.12),.28,.42)}
   if(R||i<6){const W=wall-R;if(px-X>W)fixed(p,rx+R,ry,rz,-1,0,0,px-X-W,.45,.2);else if(px-X<-W)fixed(p,rx-R,ry,rz,1,0,0,-W-px+X,.45,.2);if(pz>back-R)fixed(p,rx,ry,rz+R,0,0,-1,pz-back+R,.22,.3)}}}
 /* two pins: the nearest points of two sticks */
 function pair(a,b){const dx=a.p[0]-b.p[0],dy=a.p[1]-b.p[1],dz=a.p[2]-b.p[2];if(dx*dx+dy*dy+dz*dz>1)return;const A=a.ax,B=b.ax,ab=A[0]*B[0]+A[1]*B[1]+A[2]*B[2],da=A[0]*dx+A[1]*dy+A[2]*dz,db=B[0]*dx+B[1]*dy+B[2]*dz,D=1-ab*ab;let s=D>1e-5?(ab*db-da)/D:0;s=max(LO,min(HI,s));let t=ab*s+db;if(t<LO||t>HI){t=max(LO,min(HI,t));s=max(LO,min(HI,ab*t-da))}
  /* standing side by side they touch at the belly */if(D<.02){s=t=.29-C}
  const ax=A[0]*s,ay=A[1]*s,az=A[2]*s,bx=B[0]*t,by=B[1]*t,bz=B[2]*t;let nx=dx+ax-bx,ny=dy+ay-by,nz=dz+az-bz;const d=hypot(nx,ny,nz)||1e-4,ra=thick(s+C),rb=thick(t+C),deep=ra+rb-d;if(deep<=0)return;nx/=d;ny/=d;nz/=d;const Rx=ax-nx*ra,Ry=ay-ny*ra,Rz=az-nz*ra,Sx=bx+nx*rb,Sy=by+ny*rb,Sz=bz+nz*rb;
  let u=velAt(a,Rx,Ry,Rz),ux=u.vx,uy=u.vy,uz=u.vz;u=velAt(b,Sx,Sy,Sz);ux-=u.vx;uy-=u.vy;uz-=u.vz;const vn=ux*nx+uy*ny+uz*nz;if(vn<-.05||deep>.004){wake(a);wake(b)}const c=deep*.3;a.p[0]+=nx*c;a.p[1]+=ny*c;a.p[2]+=nz*c;b.p[0]-=nx*c;b.p[1]-=ny*c;b.p[2]-=nz*c;if(vn>=0)return;
  const j=-(1+(vn<-.5?.5:0))*vn/(soft(a,Rx,Ry,Rz,nx,ny,nz)+soft(b,Sx,Sy,Sz,nx,ny,nz));push(a,Rx,Ry,Rz,nx*j,ny*j,nz*j);push(b,Sx,Sy,Sz,-nx*j,-ny*j,-nz*j);if(vn<-1)hit(-vn,a,b)}
 /* something heavy and round that comes through */
 function ball(a,b){const dx=b.x-a.p[0],dy=b.y-a.p[1],dz=b.z-a.p[2];if(dx*dx+dy*dy+dz*dz>1.6)return;const A=a.ax,s=max(LO-.1,min(HI,A[0]*dx+A[1]*dy+A[2]*dz)),ax=A[0]*s,ay=A[1]*s,az=A[2]*s;let nx=ax-dx,ny=ay-dy,nz=az-dz;const d=hypot(nx,ny,nz)||1e-4,ra=thick(s+C),deep=ra+b.r-d;if(deep<=0)return;nx/=d;ny/=d;nz/=d;const Rx=ax-nx*ra,Ry=ay-ny*ra,Rz=az-nz*ra;
  wake(a);a.p[0]+=nx*deep*.6;a.p[1]+=max(0,ny)*deep*.6;a.p[2]+=nz*deep*.6;const u=velAt(a,Rx,Ry,Rz),vn=(u.vx-b.vx)*nx+(u.vy-(b.vy||0))*ny+(u.vz-b.vz)*nz;if(vn>=0)return;const j=-1.45*vn/(soft(a,Rx,Ry,Rz,nx,ny,nz)+1/b.m);push(a,Rx,Ry,Rz,nx*j,ny*j,nz*j);b.vx-=nx*j/b.m;b.vz-=nz*j/b.m;b.hits=(b.hits||0)+1;hit(-vn*1.3,a,b)}
 function move(p,h){const v=p.v,w=p.w,q=p.q;v[1]-=G*h;const s=1-.25*h,k=1-.9*h;v[0]*=s;v[2]*=s;w[0]*=k;w[1]*=k;w[2]*=k;const sp=hypot(w[0],w[1],w[2]);if(sp>26){const m=26/sp;w[0]*=m;w[1]*=m;w[2]*=m}
  /* one that has been told to stay: it leans right over, goes round and round, and comes back up */if(p.charm){spinBy(p,-p.ax[2]*-1*-.62*h*30*p.charm,0,-p.ax[0]*.62*h*30*p.charm);v[0]+=(p.hx-p.p[0])*30*h-v[0]*2.5*h;v[2]+=(p.hz-p.p[2])*30*h-v[2]*2.5*h}
  p.p[0]+=v[0]*h;p.p[1]+=v[1]*h;p.p[2]+=v[2]*h;const x=q[0],y=q[1],z=q[2],W=q[3],a=w[0]*h*.5,b=w[1]*h*.5,c=w[2]*h*.5;q[0]=x+a*W+b*z-c*y;q[1]=y+b*W+c*x-a*z;q[2]=z+c*W+a*y-b*x;q[3]=W-a*x-b*y-c*z;const l=1/sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3]);q[0]*=l;q[1]*=l;q[2]*=l;q[3]*=l;axis(p)}
 const R={pins,set,x:X,z:Z,stand,kick(p,vx,vy,vz,sx=0,sz=0){wake(p);p.v[0]+=vx;p.v[1]+=vy;p.v[2]+=vz;p.w[0]+=sx;p.w[2]+=sz},wake,awake:()=>pins.some(p=>!p.sleep),standing:()=>pins.filter(p=>!p.down),
  step(dt,balls=[]){let on=false;for(const p of pins)if(!p.sleep)on=true;if(!on&&!balls.length)return;const n=max(1,Math.ceil(dt*240)),h=dt/n;
   for(let i=0;i<n;i++){for(const b of balls){b.x+=b.vx*h;b.z+=b.vz*h;if(b.fly){b.vy-=b.fly*h;b.y+=b.vy*h}}
    for(const p of pins){if(p.sleep){for(const b of balls)ball(p,b);continue}move(p,h);for(const b of balls)ball(p,b);room(p)}
    for(let a=0;a<9;a++)for(let b=a+1;b<10;b++)if(!pins[a].sleep||!pins[b].sleep)pair(pins[a],pins[b])}
   for(const p of pins){if(p.sleep)continue;p.T+=dt;const v=hypot(p.v[0],p.v[1],p.v[2]),w=hypot(p.w[0],p.w[1],p.w[2]);p.up=p.ax[1]>.9&&p.p[1]>.2;if(!p.charm&&(p.ax[1]<.6||p.p[1]<.12))p.down=true;p.still=v<.16&&w<.55?p.still+dt:0;
    if(p.still>.28&&(p.down||p.ax[1]>.985)||p.T>7&&p.down){p.sleep=true;p.v.fill(0);p.w.fill(0);if(!p.down){/* it stands where it ended up */p.q[0]=p.q[2]=0;const l=hypot(p.q[1],p.q[3])||1;p.q[1]/=l;p.q[3]/=l;p.p[1]=C;axis(p)}}else if(p.T>9){p.sleep=true}}}};
 return R}
