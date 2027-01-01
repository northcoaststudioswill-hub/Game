/* The hall with its own weather (place-shed.js): its shapes. Own frame: +x runs out of the big west door, y up from the floor, +z the north wall.
   Two skins: the outer one is only seen from outside, the inner one only from inside, so the camera may stand in the wall. */
import {THREE,part,merge,box,cyl,rng} from '../core/kit.js';import {noise} from '../core/height.js';import {letters} from '../home/life-things-models.js';
const {sin,cos,PI,abs,max,min,pow,sign,hypot}=Math,C=new THREE.Color(),C2=new THREE.Color();const mix=(a,b,k)=>C.set(a).lerp(C2.set(b),max(0,min(1,k)));
export const HX=21,HW=14,HH=18.5,DX=8,CAT=12,PLANK=25.5,GRATE=1.7;
export const GRATES=[[-12.5,-6.6],[-12.5,6.6],[11.5,-6.6],[11.5,6.6]];
const tap=x=>1-.05*(x/HX)**2;
/* height of the roof over z, and how wide the hall is at height y */
export const roofY=(z,x=0)=>{const c=pow(min(1,abs(z)/(HW*tap(x))),1.25);return HH*tap(x)*pow(max(0,1-c*c),.425)};
export const wideAt=(y,x=0)=>{const s=pow(max(0,min(1,y/(HH*tap(x)))),1/.85);return HW*tap(x)*pow(max(0,1-s*s),.4)};
const at=(x,t,d=0)=>{const c=cos(t),s=sin(t),W=HW*tap(x)-d,H=HH*tap(x)-d;return[x,H*pow(max(0,s),.85),W*sign(c)*pow(abs(c),.8)]};
const peel=(e,f,w,d=0)=>{const r=pow(cos(e),.8);return[w*(HX+(DX-d)*r*sin(f)),(HH*.95-d)*pow(sin(e),.85),(HW*.95-d)*r*cos(f)]};
function sheet(P,nu,nv,col,flip){const p=[],n=[],c=[],a=new THREE.Vector3(),b=new THREE.Vector3(),o=new THREE.Vector3();for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=[P(i/nu,j/nv),P((i+1)/nu,j/nv),P((i+1)/nu,(j+1)/nv),P(i/nu,(j+1)/nv)];if(flip)q.reverse();a.set(...q[2]).sub(o.set(...q[0]));b.set(...q[3]).sub(new THREE.Vector3(...q[1]));a.cross(b).normalize();C.set(col(i,j,q));for(const k of[0,1,2,0,2,3]){p.push(...q[k]);n.push(a.x,a.y,a.z);c.push(C.r,C.g,C.b)}}
 const g=new THREE.BufferGeometry(),f=x=>new THREE.Float32BufferAttribute(x,3);g.setAttribute('position',f(p));g.setAttribute('normal',f(n));g.setAttribute('color',f(c));return g}
const rust=(c,x,y,k=.62)=>mix(c,'#a8663e',(noise(x*.7+3,y*.16+x)-k)*2.4),CREAM='#f4efe0',TEAL='#4fb0b4',YEL='#f2b632',YED='#d8922a';
/* door leaves: [which end, from, to] round the end of the hall */
export const LEAVES=[[1,0,.62],[1,PI-.62,PI],[-1,0,PI/2-.3],[-1,PI-.5,PI]];
export function outer(){const L=[],nx=14,nt=16;L.push(sheet((u,v)=>at(-HX+u*2*HX,v*PI),nx,nt,(i,j,q)=>{const top=j>6&&j<9;return top&&i%2?'#bfe3ea':rust(i%2?CREAM:TEAL,q[0][0]+i,q[0][1]).getHex()},false));
 for(const[w,a,b]of LEAVES)L.push(sheet((u,v)=>peel(v*PI/2*.995,a+(b-a)*u,w),max(2,Math.round((b-a)*3.4)),8,(i,j,q)=>rust(i%2?YEL:YED,q[0][2],q[0][1],.66).getHex(),w<0));
 /* the lip where the hall ends */for(const w of[-1,1])for(let i=0;i<16;i++){const p=at(w*HX,(i+.5)/16*PI),q0=at(w*HX,i/16*PI),q1=at(w*HX,(i+1)/16*PI),l=hypot(q1[1]-q0[1],q1[2]-q0[2]);L.push(part(box(i%2?.7:.64,i%2?.5:.46,l*1.04),i%2?'#e2673c':'#fff4dc',{p:[p[0],(q0[1]+q1[1])/2,(q0[2]+q1[2])/2],r:[Math.atan2(-(q1[1]-q0[1]),q1[2]-q0[2]),0,0]}))}
 /* a gutter pipe down the south side. It is running, whatever the sky says */L.push(part(cyl(.22,.22,3.2,7),'#8e98a4',{p:[-6,2.2,-HW-.35]}),part(cyl(.24,.24,.9,7),'#8e98a4',{p:[-6,.7,-HW-.6],r:[.9,0,0]}));
 return merge(L)}
export function inside(low){const L=[],add=(g,c,o)=>L.push(part(g,c,o));
 /* skin, and its ribs */
 L.push(sheet((u,v)=>at(-HX+u*2*HX,v*PI,.35),7,16,(i,j)=>j>6&&j<9?'#d9f1f2':mix('#5f7f94','#9cc0c4',j/16*(1-j/16)*3.4+(i%2)*.12).getHex(),true));
 for(const[w,a,b]of LEAVES)L.push(sheet((u,v)=>peel(v*PI/2*.995,a+(b-a)*u,w,.3),max(2,Math.round((b-a)*3)),7,(i,j)=>i%2?'#c98a34':'#a86f2c',w>0));
 for(let k=0;k<7;k++){const x=-18+k*6;for(let i=0;i<14;i++){const q0=at(x,i/14*PI,.7),q1=at(x,(i+1)/14*PI,.7),l=hypot(q1[1]-q0[1],q1[2]-q0[2]);add(box(.42,.55,l*1.05),k%2?'#e07a44':'#c9603a',{p:[x,(q0[1]+q1[1])/2,(q0[2]+q1[2])/2],r:[Math.atan2(-(q1[1]-q0[1]),q1[2]-q0[2]),0,0]})}}
 /* floor: slabs, drains, the bays, puddles. Under it the wall it stands on */
 const slab=(x,z,w,d,c)=>add(box(w,.3,d),(X,y,Z)=>y>0?c:'#7a7068',{p:[x,-.15,z]});for(let i=0;i<7;i++)for(let j=0;j<4;j++)slab(-18+i*6,-10.2+j*6.8,5.96,6.76,(i+j)%2?'#c8c0ae':'#bcb4a2');
 add(box(HX*2+.6,low,HW*2+.5),(x,y,z)=>mix('#8a7f74','#b0a494',(noise(x*.6+z*.5,y)+.1)),{p:[0,-.3-low/2,0]});
 const line=(x,z,w,d)=>add(box(w,.02,d),'#fff6dc',{p:[x,.012,z]});for(const z of[-3.6,3.6])line(15.2,z,8.6,.16);line(10.9,0,.16,7.36);
 const pud=(x,z,r,s)=>{const g=new THREE.CircleGeometry(r,11),p=g.attributes.position;for(let i=1;i<p.count;i++){const k=.75+.5*noise(p.getX(i)*1.3+x,p.getY(i)*1.3+z);p.setXY(i,p.getX(i)*k,p.getY(i)*k*s)}add(g,(X,Y)=>mix('#9fdcec','#5aa6c8',hypot(X,Y)/r),{p:[x,.016,z],r:[-PI/2,0,0]})};pud(-1.5,1.2,3.6,.8);pud(3.8,-2.6,2,.9);pud(-5,-3,1.6,.7);pud(1.5,4.8,1.3,1);
 /* gratings: a dark hole with bars over it, and a lip painted for people who do not look */
 for(const[x,z]of GRATES){add(box(3.5,.02,3.5),'#17131c',{p:[x,.02,z]});for(let i=0;i<7;i++)add(box(.1,.07,3.4),'#6c7480',{p:[x-1.5+i*.5,.045,z]});add(box(3.4,.05,.09),'#565e6a',{p:[x,.04,z]});for(const s of[-1,1])for(let i=0;i<6;i++){add(box(.62,.06,.22),i%2?'#2b2430':'#ffd23c',{p:[x-1.55+i*.62,.04,z+s*1.82]});add(box(.22,.06,.62),i%2?'#ffd23c':'#2b2430',{p:[x+s*1.82,.04,z-1.55+i*.62]})}}
 /* the rafters. One can walk on them, and out at the end */
 for(let k=0;k<5;k++){const x=-15+k*7.5,w=wideAt(CAT,x)-.5;add(box(.62,.32,w*2+.4),'#8a5a34',{p:[x,CAT-.2,0]});for(const s of[-1,1])add(box(.22,.22,3.8),'#a8713f',{p:[x,CAT+1.12,s*(w-3.3)],r:[s*-.86,0,0]})}
 for(let i=0;i<20;i++){const x=-19.5+i*2.05;add(box(1.98,.16,3.1),i%3?'#c08a52':'#d49c60',{p:[x,CAT-.08+(i*7%3)*.012,0],r:[0,(i%4-1.5)*.012,0]})}
 for(let i=0;i<4;i++)add(box(1.2,.14,2.8-.08*i),i%2?'#fff4dc':'#e2503c',{p:[HX+.4+i*1.2,CAT-.07,0]});for(const s of[-1,1])add(box(5.4,.2,.22),'#8a5a34',{p:[HX+1.6,CAT-.24,s*.8]});
 for(const s of[-1,1])for(let i=0;i<11;i++)add(box(.09,.95,.09),'#7a5233',{p:[-19.6+i*3.85,CAT+.45,s*1.62]});for(const s of[-1,1])add(box(39,.09,.09),'#e8d9b0',{p:[-.4,CAT+.9,s*1.62]});
 /* the sign, one at each door */
 for(const[x,z,y]of[[-17.6,-3.2,-PI/2+.3],[17.2,-10.4,PI/2-.25]]){const m=new THREE.Matrix4().makeRotationY(y).setPosition(x,0,z);for(const s of[-1,1]){const T=new THREE.Matrix4().makeRotationX(-s*.2).setPosition(0,.02,s*.34),q=[part(box(1.15,1.7,.07),(X,Y)=>Y<-.5?'#2b2430':'#ffcf2e',{p:[0,.85,0]}),part(letters('WET',.42,{seed:4,w:.2}),'#2b2430',{p:[0,1.28,.04],r:[0,0,0]}),part(letters('FLOOR',.42,{seed:9,w:.2,fit:.98}),'#2b2430',{p:[0,.78,.04]})];for(const g of q){if(s<0)g.applyMatrix4(new THREE.Matrix4().makeRotationY(PI));g.applyMatrix4(T);g.applyMatrix4(m);L.push(g)}}}
 /* and things left standing about */const cr=(x,y,z,s,a,c)=>add(box(s,s,s),(X,Y)=>mix(c,'#6e4a2c',.3-Y/s*.5),{p:[x,y+s/2,z],r:[0,a,0]});cr(-17,0,10.2,1.5,.2,'#c89450');cr(-15.4,0,10.9,1.1,.6,'#b8834a');cr(-16.9,1.5,10.3,.95,.9,'#d8a860');for(const[x,z]of[[18.4,10],[17,11]]){add(cyl(.55,.55,1.35,10),'#4f8fb8',{p:[x,.68,z]});add(cyl(.58,.58,.08,10),'#dfe8ea',{p:[x,.5,z]})}
 return merge(L)}
/* white; what it is up to tints it */
export function cloud(){const r=rng(12),L=[],B=[[0,.3,0,3.3],[-3.4,0,.8,2.6],[3.5,.1,-.7,2.7],[-6,-.3,-.9,1.8],[6.1,-.2,.6,1.9],[-1.4,.2,2.9,2.1],[1.8,.1,-3,2.2],[1.2,.9,1.4,2.3],[-2.3,.8,-1.9,2]];for(const[x,y,z,s]of B){const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,d=r()*9;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.9+.24*noise(a*2+d,b*2+c*2+d);p.setXYZ(i,a*k,max(-.62,b*k),c*k)}g.computeVertexNormals();L.push(part(g,(a,b)=>mix('#8f9fc0','#ffffff',.5+b*.85),{p:[x,y,z],s:[s,s*.62,s]}))}return merge(L)}
/* one of the balloon pups that hang under the roof: ears, a tail end, a string with its bag of sand. Origin in its middle, nose +z */
export function pup(){const L=[],Y='#f8cc36',e=new THREE.SphereGeometry(1,8,5);L.push(part(e.clone(),(x,y)=>mix('#dc9c1e','#ffe884',.5+y*.55),{s:[.62,.6,.72]}),part(e.clone(),(x,y,z)=>mix(Y,'#fff2b8',.2+z*.4),{p:[0,.02,.36],s:[.46,.44,.44]}),part(new THREE.IcosahedronGeometry(.1,0),'#4a2c28',{p:[0,-.02,.82]}),part(new THREE.CylinderGeometry(.16,.05,.18,7),'#c98a22',{p:[0,.02,-.82],r:[-PI/2,0,0]}));
 for(const s of[-1,1]){L.push(part(new THREE.CylinderGeometry(.05,.13,.66,5),(x,y)=>y>.2?'#a83c1c':'#ee6c3a',{p:[s*.55,.42,.2],r:[0,0,-s*1.05]}),part(box(.2,.045,.05),'#3a2018',{p:[s*.19,.13,.75],r:[.2,s*.35,s*.12]}));for(const z of[-.3,.3])L.push(part(new THREE.IcosahedronGeometry(.13,0),Y,{p:[s*.32,-.5,z],s:[1,1.3,1]}))}
 L.push(part(cyl(.022,.022,.95,3),'#b89468',{p:[0,-1.02,0]}),part(new THREE.IcosahedronGeometry(.24,0),'#c9a878',{p:[0,-1.62,0],s:[1,1.15,1]}));return merge(L)}
export function rainbow(){const L=[],K=['#ff4f5e','#ff9a3c','#ffe14d','#5fd46a','#4aa8ff','#9a6bff'];K.forEach((c,i)=>{const r=9.6-i*.42,g=new THREE.RingGeometry(r-.42,r,30,1,0,PI);const b=g.clone(),x=b.index.array;for(let k=0;k<x.length;k+=3){const a=x[k];x[k]=x[k+1];x[k+1]=a}L.push(part(g,c),part(b,c))});return merge(L)}
