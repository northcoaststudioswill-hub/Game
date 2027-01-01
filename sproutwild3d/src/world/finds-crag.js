/* The Lookout: one real climbing rock on the Meadow's west side, because the Meadow had nothing steep enough for a CLIMB buddy.
   It is a true hill as far as G.world.heightAt is concerned, so feet, cameras and sprouts all stand on it. Too steep to walk up on every side:
   each step out from the top falls at 1.42 metres per metre or more (1.28 is the most anybody can walk). */
import {THREE,noise,shade,blend,Mark} from './terrain-parts.js';
export const CRAG={x:-73,z:8,r:11,h:18};
const N=30,T=Math.PI*2,LV=[2.5,1.1,2.9,1.2,2.6,1.3,2.5,1.2,2.6],K=LV.length+1,wide=v=>Math.max(0,Math.min(1,(v-.5)*1.9+.5));
export function createCrag(land){let y0=1e9;for(let i=0;i<24;i++){const a=i/24*T;y0=Math.min(y0,land(CRAG.x+Math.sin(a)*12,CRAG.z+Math.cos(a)*12))}y0-=1.6;const top=y0+LV.reduce((a,b)=>a+b,0);
 /* radius and height of every corner, ring by ring from the top: a sheer band, then a sloping shelf, and so on down. Shelves are wide on one
    side and thin on another, so the steps wander up the rock instead of ringing it like a cake */
 const RR=[],YY=[];for(let i=0;i<N;i++){const a=i/N*T,sx=Math.sin(a),cz=Math.cos(a);let r=2.6+noise(sx*1.5+20,cz*1.5)*1.5,y=top-.3*noise(sx*2,cz*2+5);const R=[0,r],Y=[top+.15,y];
  for(let k=0;k<K-1;k++){const n=wide(noise(sx*1.7+k*4.3,cz*1.7+k*2.7)),m=noise(sx*4+k*2.2,cz*4),shelf=k%2===1,d=shelf?LV[k]*(.45+1.35*n):LV[k]*(1.18-.36*wide(noise(sx*1.7+(k-1)*4.3,cz*1.7+(k-1)*2.7)));r+=d/(shelf?1.42+.2*m:3.6+3*m);y-=d;if(k===K-2){const e=Math.max(0,y-y0);r+=e/3.2;y=y0}R.push(r);Y.push(y)}RR.push(R);YY.push(Y)}
 RR.push(RR[0]);YY.push(YY[0]);
 const at=(x,z)=>{const dx=x-CRAG.x,dz=z-CRAG.z,r=Math.sqrt(dx*dx+dz*dz);if(r>13)return-1e9;const a=((Math.atan2(dx,dz)/T+1)%1)*N,i=Math.min(N-1,Math.floor(a)),f=a-i,A=RR[i],B=RR[i+1],C=YY[i],D=YY[i+1];let r0=0,h0=C[0];
  for(let k=1;k<=K;k++){const r1=A[k]+(B[k]-A[k])*f,h1=C[k]+(D[k]-C[k])*f;if(r<=r1)return h0+(h1-h0)*(r-r0)/(r1-r0);r0=r1;h0=h1}return-1e9};
 const heightAt=(x,z)=>{const h=land(x,z);if(x<CRAG.x-13||x>CRAG.x+13||z<CRAG.z-13||z>CRAG.z+13)return h;const c=at(x,z);return c>h?c:h};
 return{heightAt,at,y0,RR,YY,draw(G,W){const M=Mark(G,W,'lookout'),pos=[],pt=(i,k)=>{const a=(i%N)/N*T,r=RR[i][k];return[Math.sin(a)*r,YY[i][k],Math.cos(a)*r]};
  for(let k=0;k<K;k++)for(let i=0;i<N;i++){const a=pt(i,k),b=pt(i+1,k),c=pt(i,k+1),d=pt(i+1,k+1);if((i+k)%2){if(k)pos.push(...a,...c,...b);pos.push(...b,...c,...d)}else{pos.push(...a,...c,...d);if(k)pos.push(...a,...d,...b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  /* stone facets are lit a little by hand, so the big shapes read in shade as well as in sun */
  M.rock(g,(x,y,z,nx,ny,nz)=>{const e=noise(x*1.1+2,z*1.1+y*.4),lit=.8+.26*Math.max(0,nx*.45+ny*.6+nz*.62);if(ny>.8)return shade('#8cc858',.9+.18*e);if(ny>.5&&noise(x*.35+6,z*.35+y*.2)>.3)return shade('#86bc56',.86+.24*e);const v=noise(x*.5+4,y*.32+z*.5);return blend('#8a857e','#d9cfb8',.1+v*.6+e*.25).multiplyScalar(lit)},{p:[CRAG.x,0,CRAG.z]});
  /* fallen pieces round its foot, on the far side from the trail */
  for(const[a,d,r]of[[3.5,12.2,1.7],[3.8,14,1],[4.6,12,1.3],[5.5,12.6,.9],[.2,13.4,1.1]])M.boulder(CRAG.x+Math.sin(a)*d,CRAG.z+Math.cos(a)*d,r,{c:'#cfc4aa',c2:'#8d8578',cap:'#84b458'});
  M.done();return M}}}
