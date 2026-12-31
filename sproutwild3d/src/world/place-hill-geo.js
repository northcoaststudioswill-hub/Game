/* What stands on the hill behind the house (place-hill.js): pumpkins, the tub, the outhouse, the boards. Shapes only. */
import {THREE,part,merge,box,cyl,cone,ball,tor,rng} from '../core/kit.js';import {letters} from '../home/life-things-models.js';import {rough} from '../home/home-kit.js';
const {sin,cos,abs,max,min,atan2,hypot,PI}=Math,C=new THREE.Color(),C2=new THREE.Color();
const mix=(a,b,k)=>C.set(a).lerp(C2.set(b),max(0,min(1,k))),lit=(h,k)=>C.set(h).multiplyScalar(k);
const WOOD='#a8743f',DARK='#6e4524',PALE='#d8a868',STRAW='#e8bf55',ZN='#b4c1cb',ZND='#8596a3',ZNL='#e4edf2';
/* seven ribs, a dent on top, a crooked stem. Radius 1, about .8 tall */
export function pumpkin(o){const g=new THREE.SphereGeometry(1,14,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=hypot(x,z),k=1-.13*(.5-.5*cos(7*atan2(x,z)))*min(1,r*1.6);p.setXYZ(i,x*k,y*.8-Math.sign(y)*.2*Math.exp(-r*r*9),z*k)}g.computeVertexNormals();
 const body=part(g,(x,y,z)=>{const q=.5+.5*cos(7*atan2(x,z));return mix(mix('#c9500f','#ff9a2e',q*.85+.1).getStyle(),'#ffc25a',max(0,y-.2)*.5)},{}),stem=[part(cyl(.08,.17,.34,5),'#55762f',{p:[.02,.74,0],r:[0,0,-.18]}),part(cyl(.055,.08,.2,5),'#6d8f3c',{p:[.1,.95,0],r:[0,0,-.75]})];
 const G=merge([body,...stem]);return o?part2(G,o):G}
/* a ready coloured piece, placed */
export function part2(g,{p=[0,0,0],r=[0,0,0],s=1}={}){const m=new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r,'YXZ')),Array.isArray(s)?new THREE.Vector3(...s):new THREE.Vector3(s,s,s)),q=g.clone();q.applyMatrix4(m);return q}
/* the washtub: open, ribbed, two rope handles, and a duck that has seen it all. Feet at 0, front +z */
export const TUB={r:.8,h:.56,floor:.09};
export function tub(duck=1){const N=duck?16:11,wall=(r0,r1,y0,y1,n=N)=>{const g=new THREE.CylinderGeometry(r1,r0,y1-y0,n,1,true);g.translate(0,(y0+y1)/2,0);return g},inside=g=>{const i=g.index.array;for(let k=0;k<i.length;k+=3){const a=i[k];i[k]=i[k+1];i[k+1]=a}const n=g.attributes.normal;for(let k=0;k<n.count;k++)n.setXYZ(k,-n.getX(k),-n.getY(k),-n.getZ(k));return g};
 const L=[part(wall(.62,.7,0,.2),(x,y)=>mix(ZND,ZN,y*4)),part(wall(.7,.78,.2,.54),(x,y,z)=>mix(ZN,ZNL,(y-.2)*1.5+.15*sin(atan2(x,z)*3))),part(inside(wall(.57,.73,.09,.54)),(x,y)=>mix('#64737f','#9cabb6',y*1.8)),part(cyl(.6,.6,.03,N),'#6f7f8b',{p:[0,.075,0]}),part(cyl(.62,.62,.03,N),ZND,{p:[0,.015,0]})];
 for(const[y,r,t]of[[.2,.71,.026],[.37,.75,.022],[.55,.77,.045]])L.push(part(new THREE.TorusGeometry(r,t,duck?4:3,N),y>.5?ZNL:ZND,{p:[0,y,0],r:[PI/2,0,0]}));
 for(const s of[-1,1]){L.push(part(new THREE.TorusGeometry(.13,.028,4,7,PI),'#c9a05c',{p:[s*.8,.4,0],r:[0,PI/2,s*.5]}));for(const z of[-.13,.13])L.push(part(ball(.045,0),ZND,{p:[s*.78,.42,z]}))}
 /* red paint: somebody has given it a number and run out of room */L.push(part(letters('1',.24,{seed:2,w:.26}),'#d8362c',{p:[0,.38,.775],r:[-.2,0,0]}));
 if(duck){const D=[0,.62,.74];L.push(part(ball(.1,1),'#ffd32e',{p:[D[0],D[1]+.05,D[2]],s:[.9,.72,1.15]}),part(ball(.07,1),'#ffd93f',{p:[D[0],D[1]+.17,D[2]+.05]}),part(cone(.032,.07,5),'#ff8a2a',{p:[D[0],D[1]+.165,D[2]+.135],r:[PI/2,0,0]}),part(cone(.045,.09,4),'#ffd32e',{p:[D[0],D[1]+.09,D[2]-.13],r:[-1.1,0,0]}));for(const s of[-1,1])L.push(part(ball(.014,0),'#241a14',{p:[D[0]+s*.05,D[1]+.19,D[2]+.09]}))}
 return merge(L)}
/* the outhouse, base at 0, door side +z, 1.5 wide, 2.35 to the eaves. The door is apart, hinged on its left (x -.42) */
export const HUT={w:1.5,d:1.45,h:2.2,hx:-.43};
export function hut(){const L=[],r=rng(5),{w,d,h}=HUT,pl=(x,y,z,W,Hh,D,c,ry=0,rz=0)=>L.push(part(rough(W,Hh,D,.018,1+(r()*99|0)),(a,b)=>lit(c,.9+r()*.2),{p:[x,y,z],r:[0,ry,rz]}));
 pl(0,.02,0,w+.12,.3,d+.12,DARK);const n=5,q=w/n,qd=d/n;
 for(let i=0;i<n;i++){const u=(i+.5)*q-w/2,v=(i+.5)*qd-d/2;pl(u,h/2+.1,-d/2,q*.95,h+(r()-.5)*.1,.09,i%2?WOOD:'#b8834a');for(const s of[-1,1])pl(s*w/2,h/2+.1,v,qd*.95,h+(r()-.5)*.08,.09,i%2?'#a06c3a':'#b27e46',PI/2)}
 /* the doorway */for(const s of[-1,1])pl(s*(w/2-.13),h/2+.1,d/2,.24,h,.12,'#8a5a30');pl(0,h-.08,d/2,w,.36,.12,'#8a5a30');for(const y of[.55,1.75])pl(0,y,-d/2-.07,w,.13,.05,DARK);
 /* dark inside, so that nobody is plainly nobody */const I=(g,o)=>L.push(part(g,(x,y,z,nx,ny)=>mix('#4a3020','#8a5c36',.3+ny*.3+y*.12),o));I(box(w-.12,.04,d-.12),{p:[0,.2,0]});I(box(w-.1,h-.1,.03),{p:[0,h/2+.1,-d/2+.07]});for(const s of[-1,1])I(box(.03,h-.1,d-.12),{p:[s*(w/2-.07),h/2+.1,0]});I(box(w-.1,.03,d-.1),{p:[0,h+.08,0]});
 L.push(part(rough(w-.14,.5,.56,.01,3),'#b98048',{p:[0,.45,-d/2+.37]}),part(rough(w-.12,.08,.66,.01,4),'#f0c07c',{p:[0,.74,-d/2+.4]}),part(cyl(.2,.2,.02,14),'#120b08',{p:[0,.79,-d/2+.42]}),part(new THREE.TorusGeometry(.225,.06,5,14),'#fff6e4',{p:[0,.80,-d/2+.42],r:[PI/2,0,0]}));
 /* roof: two slopes of shingles, and a stovepipe with a hat */for(const s of[-1,1])for(let k=0;k<3;k++)for(let i=0;i<4;i++)L.push(part(rough(.46,.08,.44,.02,i+k*4+(s>0?9:1)),(x,y)=>lit(['#c4513f','#a84232','#d8634a'][(i*2+k+(s>0?1:0))%3],.92+r()*.16),{p:[s*(.17+k*.34),h+.66-k*.235,(i-1.5)*.45],r:[0,0,-s*.6]}));
 for(const s of[-1,1])L.push(part(tri(w,.56),'#9a6636',{p:[0,h+.06,s*(d/2-.02)]}));pl(0,h+.72,0,.16,.1,d+.45,DARK);
 L.push(part(cyl(.07,.07,.8,7),'#5e6670',{p:[.46,h+.72,-.35]}),part(cone(.16,.14,7),'#4c545e',{p:[.46,h+1.17,-.35]}));
 /* moss, and the moon at the back too */L.push(part(moon(.17),'#1c120c',{p:[0,1.72,-d/2-.055],r:[0,PI,0]}));for(const[x,z]of[[-.7,.7],[.72,-.66],[.75,.5]])L.push(part(ball(.17,0),'#6f9c45',{p:[x,.05,z],s:[1.3,.7,1]}));return merge(L)}
const tri=(w,h)=>{const g=new THREE.BufferGeometry(),a=w/2+.02,P=[[-a,0,.04],[a,0,.04],[0,h,.04],[a,0,-.04],[-a,0,-.04],[0,h,-.04]].flat();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
export function moon(r){const s=new THREE.Shape(),N=10;for(let i=0;i<=N;i++){const a=-1.95+i/N*3.9+PI;s[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}for(let i=0;i<=N;i++){const a=1.35-i/N*2.7+PI;s.lineTo(cos(a)*r*.86+r*.42,sin(a)*r*.96)}return new THREE.ShapeGeometry(s)}
/* hinged at x 0, reaching to +x, face +z */
export function door(){const L=[],w=.88;for(let i=0;i<4;i++)L.push(part(rough(w/4*.95,1.72,.07,.012,i+2),i%2?'#4f9a9a':'#5aa8a4',{p:[(i+.5)*w/4,.95,0]}));for(const y of[.5,1.42])for(const s of[-1,1])L.push(part(rough(w,.13,.05,.01,7),'#3a7a80',{p:[w/2,y,s*.05]}));L.push(part(moon(.16),'#1c120c',{p:[w/2+.02,1.62,.045]}),part(moon(.16),'#1c120c',{p:[w/2+.02,1.62,-.045],r:[0,PI,0]}),part(ball(.055,1),'#ffd24a',{p:[w-.1,.98,.08]}));for(const y of[.45,1.5])L.push(part(box(.16,.07,.03),'#3a3f48',{p:[.06,y,.06]}));return merge(L)}
/* what somebody hung up instead: a flowered bed sheet on a string */
export function curtain(){const g=new THREE.PlaneGeometry(.92,1.62,12,5),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.05*sin(p.getX(i)*24)*(1.05-p.getY(i)*.35));g.translate(.46,1.08,0);g.computeVertexNormals();const b=g.clone(),ix=b.index.array;for(let k=0;k<ix.length;k+=3){const a=ix[k];ix[k]=ix[k+1];ix[k+1]=a}b.computeVertexNormals();b.translate(0,0,-.012);
 const L=[part(g,(x,y,z)=>mix('#ff8fb4','#ffd0de',.5+z*9)),part(b,'#f08fb0'),part(cyl(.018,.018,1.02,5),'#c9a05c',{p:[.46,1.9,.01],r:[0,0,PI/2-.03]})];const r=rng(11);for(let i=0;i<11;i++){const x=.1+r()*.72,y=.4+r()*1.35;L.push(part(new THREE.CircleGeometry(.075+r()*.035,6),['#fff6d8','#ffd94d','#ffffff'][i%3],{p:[x,y,.05*sin((x-.46)*24)+.05]}))}return merge(L)}
/* a roll of paper on its string, hanging from 0 */
export function paper(){const r=new THREE.CylinderGeometry(.1,.1,.16,10);return merge([part(cyl(.008,.008,.5,4),'#c9a05c',{p:[0,-.25,0]}),part(r,'#fffaf0',{p:[0,-.52,0],r:[0,0,PI/2]}),part(cyl(.035,.035,.17,7),'#b08a58',{p:[0,-.52,0],r:[0,0,PI/2]}),part(box(.14,.42,.012),(x,y)=>y>0?'#fffaf0':'#f0e6d2',{p:[0,-.74,.1],r:[.12,0,0]})])}
/* a straw bale */
export const bale=(o={})=>{const w=o.w||1.15,h=o.h||.62,d=o.d||.68,r=rng(o.seed||3);return[part2(merge([part(new THREE.BoxGeometry(w,h,d,3,2,2),(x,y,z)=>lit(STRAW,.86+.22*abs(sin(x*31+y*17+z*23))+y*.12)),...[-1,1].map(s=>part(box(.045,h+.03,d+.03),'#b0563a',{p:[s*w*.27,0,0]})),...[0,1,2,3,4].map(i=>part(box(.02,.02,.3),'#f4d67c',{p:[(r()-.5)*w,(r()-.3)*h*.8,(i%2?1:-1)*d*.5],r:[r()*2,r()*2,0]}))]),o)]};
/* a kicker of boards with straw under its lip. ys: heights at the back, the middle and the lip, minus y0. Runs along +z */
export function ramp(w,d,ys,o={}){const L=[],n=4,a=ys.length-1;for(let k=0;k<a;k++){const z0=-d/2+d*k/a,z1=z0+d/a,y0=ys[k],y1=ys[k+1],len=hypot(z1-z0,y1-y0),t=atan2(y1-y0,z1-z0);for(let i=0;i<n;i++)L.push(part(rough(w/n*.95,.09,len*1.03,.012,i+k*4+3),(i===0||i===n-1)?(k%2?'#fff2dc':'#dc4a36'):(i%2?PALE:'#c8935a'),{p:[(i+.5)*w/n-w/2,(y0+y1)/2-.05,(z0+z1)/2],r:[-t,0,0]}))}return merge(L)}
/* a post with a board: up to four words */
export function sign(text,o={}){const L=[part(rough(.13,1.7,.13,.02,3),DARK,{p:[0,.7,0]}),part(rough(1.5,.62,.09,.025,6),'#f4ead0',{p:[0,1.32,.08],r:[0,0,.05]}),part(rough(1.62,.08,.12,.02,8),DARK,{p:[0,1.65,.08],r:[0,0,.05]})];for(const f of[1,-1])L.push(part(letters(text,.24,{seed:4,fit:1.28,w:.2}),'#3a2c3c',{p:[0,1.32,f>0?.137:.022],r:[0,f>0?0:PI,.05]}));return merge(L)}
export {part2 as place};
