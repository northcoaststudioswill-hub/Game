/* =====================================================================
   LIGHTSWARM 64 - the rig: buddies that move
   Every buddy is one mesh. This looks at the shapes each one was built
   from, works out which are legs, arms (and whatever the hand holds),
   wings, rotors, tails and stubby feet, and tells the shader where each
   hangs. The pose then comes from what the buddy is doing: a stride that
   follows the ground it covers, a swing when it reaches you, a rear-up
   before a charge, a flinch when it is hit.
   It also lifts the darkest models a little, so they do not read as holes.
   ===================================================================== */
'use strict';
const J_LEG=1,J_ARM=2,J_WING=3,J_ROT=4,J_TAIL=5,J_FOOT=6;
/* on treads or wheels: they shake along instead of stepping */
const TREADS=new Set(['CLANKER','PLATED','LOADER','HARDCASE','DRILLER','HARVESTER','ROT67','BUZZPHONE','PENCIL','PEN','RULER','MUG','SCRAPER','GERALD']);
/* shapes at their sides that are not arms: stripes, masts, eyes, spikes */
const NOARMS=new Set(['MELONKIN','PATCHER','CARRIER','GLASSLING','BRUTE','PUFFCAP','DRIZZLET','SHARKINI','BEAVERINO','DUCKOPTERO','CROCODILLO','MAGMOSS','DUMPSTERKING','THORNBACK','FIRSTKEEPER']);
const STIFFWING=new Set(['DART']);
const ROLLS={BBALL:5};
function rigMesh(m,id){const S=m.src;if(!S||!S.parts.length||m.rig)return;const v=S.v,P=[];let X=0,H=0,z0=1e9,z1=-1e9;
 for(const [s,e,k] of S.parts){const p={s,e,k,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};
  for(let i=s*11;i<e*11;i+=11){const x=v[i],y=v[i+1],z=v[i+2];if(x<p.x0)p.x0=x;if(x>p.x1)p.x1=x;if(y<p.y0)p.y0=y;if(y>p.y1)p.y1=y;if(z<p.z0)p.z0=z;if(z>p.z1)p.z1=z}
  p.cx=(p.x0+p.x1)/2;p.cy=(p.y0+p.y1)/2;p.cz=(p.z0+p.z1)/2;p.w=p.x1-p.x0;p.h=p.y1-p.y0;p.d=p.z1-p.z0;P.push(p);X=Math.max(X,p.x1,-p.x0);H=Math.max(H,p.y1);z0=Math.min(z0,p.z0);z1=Math.max(z1,p.z1)}
 const D=z1-z0,J=new Float32Array(m.n*4),rig={legs:0,quad:false,arms:0,wings:0,leg:H*.3,roll:ROLLS[id]||0,tread:TREADS.has(id)};let any=false;
 const set=(p,x,y,z,k)=>{p.j=k;any=true;for(let i=p.s*4;i<p.e*4;i+=4){J[i]=x;J[i+1]=y;J[i+2]=z;J[i+3]=k}};
 /* legs and feet */
 if(!rig.tread&&id!=='THEHAND'){const L=P.filter(p=>p.k!=='quad'&&p.y0<H*.08&&p.h<H*.6&&p.w<X*1.15&&Math.abs(p.cx)>X*.1&&(p.x0>-.3*p.w||p.x1<.3*p.w)&&p.d<Math.max(p.h*2.6,p.w*2.6));
  /* long arms that reach the floor are still arms */
  if(id==='TALLONE')for(let i=L.length;i--;)if(Math.abs(L[i].cx)>X*.4)L.splice(i,1);
  if(L.some(p=>p.cx>0)&&L.some(p=>p.cx<0)){const f=L.some(p=>p.cz>D*.1),b=L.some(p=>p.cz<-D*.1);rig.quad=f&&b&&L.length>=4;rig.legs=L.length;let hh=0;
   for(const p of L){const sd=(rig.quad&&p.cz<0?-1:1)*(p.cx<0?-1:1);hh+=p.h;if(p.h<p.d*.72&&p.h<H*.2)set(p,sd,p.h,0,J_FOOT);else set(p,sd,p.y1,p.cz,J_LEG)}rig.leg=Math.max(2,hh/L.length)}}
 /* the Hand walks on its fingers */
 if(id==='THEHAND'){let n=0;for(const p of P)if(p.cz>8)set(p,(n++)%2?-1:1,p.cy,Math.min(p.z0,8),J_LEG);rig.legs=4;rig.leg=8}
 /* arms, and what they carry */
 if(!rig.quad&&!rig.tread&&!NOARMS.has(id))for(const sd of[-1,1]){let a=null;for(const p of P){if(p.j||p.k==='quad'||p.cx*sd<X*.28||(p.y0<H*.08&&id!=='TALLONE')||p.y1>H*.9||p.h<p.w*1.15||p.w>X*.6)continue;if(!a||p.w*p.h*p.d>a.w*a.h*a.d)a=p}
  if(!a)continue;rig.arms++;const ay=a.y1-a.w*.3,az=a.cz,lim=Math.abs(a.cx)*.85;for(const p of P)if(!p.j&&p.k!=='quad'&&p.cx*sd>=lim&&(p.y0<a.y1&&p.w<X*1.1||Math.abs(p.cx-a.cx)<a.w*.35&&p.cz<a.cz+a.w*3))set(p,sd,ay,az,J_ARM)}
 /* wings, rotors, tail */
 if(!STIFFWING.has(id))for(const p of P)if(!p.j&&p.k==='quad'&&Math.abs(p.cx)>X*.1&&p.w>X*.2){const sd=p.cx<0?-1:1,px=sd>0?p.x0:p.x1;let y=0,n=0;for(let i=p.s*11;i<p.e*11;i+=11)if(Math.abs(v[i]-px)<.05){y+=v[i+1];n++}set(p,px||sd*.01,n?y/n:p.cy,0,J_WING);rig.wings++}
 for(const p of P)if(!p.j&&p.k!=='quad'&&p.h<.6&&p.w>2.4&&p.y0>H*.6&&Math.abs(p.cx)>X*.2)set(p,p.cx,0,p.cz,J_ROT);
 if(rig.quad)for(const p of P)if(!p.j&&Math.abs(p.cx)<.6&&p.cz<z0+D*.3&&p.z1<z0+D*.42)set(p,0,0,p.z1,J_TAIL);
 m.rig=rig;if(any){m.jb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.jb);gl.bufferData(gl.ARRAY_BUFFER,J,gl.STATIC_DRAW)}
 /* lift the dark ones: keep the hue, raise the floor */
 let lum=0;for(let i=0;i<v.length;i+=11)lum+=v[i+6]*.3+v[i+7]*.55+v[i+8]*.15;lum/=m.n;m.lum=lum;
 if(lum<.36){const k=1+(.36-lum)*1.9,a=(.36-lum)*.3;for(let i=0;i<v.length;i+=11){v[i+6]=Math.min(1,v[i+6]*k+a);v[i+7]=Math.min(1,v[i+7]*k+a);v[i+8]=Math.min(1,v[i+8]*k+a*1.25)}gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW)}}
function rigAll(){for(const id in BUDDY)rigMesh(BUDDY[id],id);for(const id in BIGM)rigMesh(BIGM[id],id);rigMesh(MESH.squire,'STONESQUIRE');rigMesh(MESH.prime,'BOTTIEPRIME');
 for(const m of MESHES)m.src=null;MESHES.length=0}
/* ---------- the pose ---------- */
const POSE={an:[0,0,0,0],lean:0,roll:0,spin:0,y:0,w:1,h:1};
function foePose(e,m,dt,P){const o=POSE,R_=m&&m.rig,D=e.D;o.lean=o.roll=o.spin=o.y=0;o.w=o.h=1;o.an[0]=o.an[1]=o.an[2]=0;o.an[3]=GT*(R_&&R_.wings?15:12)+(e.sd===undefined?e.sd=e.a:e.sd);if(!R_)return o;
 if(e._x===undefined){e._x=e.x;e._y=e.y;e._sp=0;e._ph=e.a*3;e._st=0;e._hr=0}
 let mv=Math.hypot(e.x-e._x,e.y-e._y);e._x=e.x;e._y=e.y;if(mv>14)mv=0;
 if(dt>0){e._sp+=(mv/dt-e._sp)*Math.min(1,dt*10);if(e.fl>.045)e._hr=1;else e._hr=Math.max(0,e._hr-dt*5)}
 const sz=D.boss?3:1,go=e.stun>0?0:Math.min(1,e._sp/20),big=D.elite||D.boss;
 e._ph+=Math.min(mv/(R_.leg*(BIGM[e.id]&&D.boss?BIGS[e.id]||1:D.boss?3:BSCALE[e.id]||1))*1.25,dt*20);
 const near=Math.hypot(P.x-e.x,P.y-e.y)<D.r+30&&!(e.stun>0);if(dt>0)e._st+=((near?1:0)-e._st)*Math.min(1,dt*7);
 let st=e._st*(.5-.5*Math.cos(GT*(big?7:10)+e.sd));
 if(D.ai==='charge'){if(e.ph===1){st=1;o.lean-=.26;o.roll+=Math.sin(GT*50)*.04}else if(e.ph===2){st=.5;o.lean+=.34}}
 if(D.spit&&e.sx!==undefined&&!(e.stun>0)){if(e.sx<.4)st=Math.max(st,1-e.sx/.4);else if(e.sx>4.25)o.lean-=.2}
 if(D.boss){if(e.ph===1||e.ph===3||e.ph===4)st=Math.max(st,Math.min(1,1.1-(e.pt||0)));if(e.ph===2)o.lean+=.2;if(e.ph===1)o.lean-=.12}
 o.an[0]=e._ph;o.an[1]=go*(R_.quad?.7:.8);o.an[2]=st;
 if(R_.roll){o.spin=e._ph*R_.leg/1.25/R_.roll;o.y=Math.abs(Math.sin(e.a*8))*7*go}
 else if(R_.legs){o.y=Math.abs(Math.cos(e._ph))*R_.leg*.09*go;o.roll+=Math.sin(e._ph)*(R_.quad?.03:.06)*go;o.lean+=.09*go}
 else if(R_.wings){o.y=2+Math.sin(GT*4+e.sd)*1.6;o.lean+=.12*go}
 else if(R_.tread){o.y=Math.abs(Math.sin(GT*22+e.sd))*.35*go;o.roll+=Math.sin(GT*9+e.sd)*.02*go}
 else{const h=e.stun>0?0:Math.abs(Math.sin(e.a*5.5));o.y=h*(big?3:3.2)*(.35+.65*go);const q=(h-.35)*.2*(.4+.6*go);o.h=1+q;o.w=1-q*.6}
 if(R_.wings&&R_.legs){o.y+=1.2+Math.sin(GT*4+e.sd)*1.2}
 if(st>0&&!R_.arms)o.lean+=st*.3;
 if(e.stun>0)o.roll+=Math.sin(GT*9+e.sd)*.13;
 if(e._hr>0){const k=e._hr*e._hr*(D.boss?.12:D.elite?.35:1);o.lean-=.5*k;o.h*=1-.16*k;o.w*=1+.14*k}
 return o}
/* the same pose for something that is not in a fight: friends and the Collection */
function walkPose(m,o,ph,go,st){const R_=m&&m.rig;o.an=[ph,go*.75,st||0,GT*12];if(R_&&!R_.legs&&!R_.tread&&!R_.roll)o.y=(o.y||0)+(R_.wings?2+Math.sin(GT*4)*1.5:Math.abs(Math.sin(ph*.5))*2*go);return o}
