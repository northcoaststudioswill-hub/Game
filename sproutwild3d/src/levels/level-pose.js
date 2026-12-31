/* What a body does in the air. The valley knows one pose for it; here you are in the air half the time, so rising, the top, falling and gliding
   each get their own. It is laid over the creature's own movement after its update, by the names of its bones. Nothing is allocated per frame. */
import {THREE,damp,clamp} from '../core/kit.js';
const q=new THREE.Quaternion(),q2=new THREE.Quaternion(),e=new THREE.Euler(),v=(x,y,z)=>new THREE.Vector3(x,y,z).normalize();
/* an arm folded like a fist, opened out into a wing */
const OPEN=[1,-1].map(s=>new THREE.Quaternion().setFromUnitVectors(v(-.07*s,.08,.12),v(.104*s,-.05,-.02)));
export function airPose(c){const B={};for(const b of c.mesh.skeleton.bones)B[b.name]=b;const quad=!!B.legFL,wings=!quad&&B.armL&&B.foreL;let up=0,down=0,gl=0,t=0,fl=0;
 const add=(b,x,y,z)=>{if(b){b.quaternion.multiply(q.setFromEuler(e.set(x,y,z)))}};
 return{flap(){fl=1},update(dt,air,vy,glide,boost){t+=dt;fl=Math.max(0,fl-dt*3.2);up=damp(up,air?clamp(vy/7,0,1):0,16,dt);down=damp(down,air&&!glide?clamp(-vy/8,0,1):0,14,dt);gl=damp(gl,air&&glide?1:0,16,dt);const ch=damp(0,1,1,1)*0+(boost?1:0);
  if(quad){/* spring off the back legs, tuck, then reach for the ground */
   const u=Math.max(up,ch*.9),d=down*(1-ch);for(const s of['L','R']){const o=s==='L'?.12:-.10;add(B['legF'+s],-1.05*u-.75*d+o*(u+d),0,0);add(B['shinF'+s],1.0*u*(1-ch)+.15*d,0,0);add(B['legB'+s],1.15*u-.35*d-o*u,0,0);add(B['shinB'+s],-.55*u+.35*d,0,0)}
   add(B.tail1,-.5*u+.75*d,0,0);add(B.neck,-.12*u+.22*d,0,0);add(B.head,.08*u+.10*d,0,0)}
  else{const w=Math.sin(t*9)*.10,f=fl>0?Math.sin(fl*Math.PI*2)*1.05*fl:0,k=clamp(gl+up*.55+fl,0,1);
   if(wings)for(let i=0;i<2;i++){const s=i?-1:1,a=B[i?'armR':'armL'],r=B[i?'foreR':'foreL'];q2.setFromEuler(e.set(.15*gl,-.25*s*gl,s*(.78*gl+.95*up-.35*down*(1-gl)+(w*gl+f))));a.quaternion.slerp(q2,k);r.quaternion.slerp(OPEN[i],k);const g=1+.42*k;r.scale.set(g,g,g)}
   else{add(B.armL,0,0,.9*k+f);add(B.armR,0,0,-.9*k-f)}
   /* legs trail behind while it flies, and come forward to land */
   for(const s of['L','R']){add(B['leg'+s],.95*gl+.45*up-.55*down,0,0);add(B['shin'+s],.35*gl+.2*down,0,0)}
   add(B.tail1,-.55*gl+.35*down,0,0);add(B.head,-.18*gl+.16*down,0,0)}}}}
